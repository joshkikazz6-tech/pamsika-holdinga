-- =====================================================================
-- Pa_mSiKa Holdings: secure backend foundation
-- Principles: default deny, least privilege, RLS forced on every table,
-- no direct client writes to sensitive tables, tamper-evident audit log.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- 0. Hardening: new objects are NOT exposed to API roles by default
-- ---------------------------------------------------------------------
alter default privileges in schema public revoke all on tables    from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- 1. Types and helpers
-- ---------------------------------------------------------------------
create type public.app_role as enum ('member', 'admin');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 2. profiles (one row per auth user)
-- ---------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  role         public.app_role not null default 'member',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Role helpers (SECURITY DEFINER so policies can read profiles safely)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

-- Admin AND signed in with a second factor (AAL2). Used for all admin access.
create or replace function public.is_admin_aal2()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin()
     and coalesce((select auth.jwt()) ->> 'aal', '') = 'aal2';
$$;

grant execute on function public.is_admin(), public.is_admin_aal2() to authenticated;

-- Auto-create a profile when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
begin
  v_name := nullif(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), '');
  if v_name is null then
    v_name := split_part(coalesce(new.email, 'member'), '@', 1);
  end if;
  v_name := left(coalesce(nullif(v_name, ''), 'member'), 80);

  insert into public.profiles (id, display_name) values (new.id, v_name);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- 3. Audit log: append-only and hash-chained (tamper evident)
-- ---------------------------------------------------------------------
create table public.audit_log (
  id         bigint generated always as identity primary key,
  at         timestamptz not null default now(),
  actor      uuid,
  action     text not null,
  entity     text not null,
  entity_id  text,
  details    jsonb not null default '{}'::jsonb,
  prev_hash  text,
  row_hash   text not null default ''
);

create or replace function public.audit_log_chain()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_prev text;
begin
  -- serialise writers so the chain has a single, well-defined order
  perform pg_advisory_xact_lock(hashtextextended('public.audit_log', 0));

  select a.row_hash into v_prev from public.audit_log a order by a.id desc limit 1;

  new.prev_hash := v_prev;
  new.row_hash := encode(
    extensions.digest(
      coalesce(v_prev, '') || '|' || new.id::text || '|' || new.at::text || '|' ||
      coalesce(new.actor::text, '') || '|' || new.action || '|' || new.entity || '|' ||
      coalesce(new.entity_id, '') || '|' || new.details::text,
      'sha256'
    ),
    'hex'
  );
  return new;
end;
$$;

create trigger audit_log_chain_trg
  before insert on public.audit_log
  for each row execute function public.audit_log_chain();

create or replace function public.audit_log_immutable()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'audit_log is append-only';
end;
$$;

create trigger audit_log_no_update
  before update or delete on public.audit_log
  for each row execute function public.audit_log_immutable();

create trigger audit_log_no_truncate
  before truncate on public.audit_log
  for each statement execute function public.audit_log_immutable();

-- Internal writer (not callable by API roles)
create or replace function public.write_audit(
  p_action text, p_entity text, p_entity_id text, p_details jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.audit_log (actor, action, entity, entity_id, details)
  values ((select auth.uid()), p_action, p_entity, p_entity_id, coalesce(p_details, '{}'::jsonb));
end;
$$;

-- Verify the chain; returns the id of the first broken row, or null if intact
create or replace function public.verify_audit_chain()
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  v_prev text := null;
  v_expected text;
begin
  -- Allowed: admins signed in with 2FA, the server-side service role, or a direct
  -- SQL session (SQL editor). API requests connect as 'authenticator', so
  -- session_user cannot be spoofed through the API. (current_user must NOT be
  -- used here: inside SECURITY DEFINER it is the function owner.)
  if not (public.is_admin_aal2()
          or coalesce((select auth.role()), '') = 'service_role'
          or session_user in ('postgres', 'supabase_admin')) then
    raise exception 'not allowed';
  end if;

  for r in select * from public.audit_log order by id loop
    v_expected := encode(
      extensions.digest(
        coalesce(v_prev, '') || '|' || r.id::text || '|' || r.at::text || '|' ||
        coalesce(r.actor::text, '') || '|' || r.action || '|' || r.entity || '|' ||
        coalesce(r.entity_id, '') || '|' || r.details::text,
        'sha256'
      ), 'hex');
    if r.prev_hash is distinct from v_prev or r.row_hash <> v_expected then
      return r.id;
    end if;
    v_prev := r.row_hash;
  end loop;
  return null;
end;
$$;

grant execute on function public.verify_audit_chain() to authenticated;

-- ---------------------------------------------------------------------
-- 4. contact_inquiries (written ONLY by the submit-inquiry Edge Function)
-- ---------------------------------------------------------------------
create table public.contact_inquiries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users (id) on delete set null,
  name        text not null check (char_length(name) between 2 and 120),
  email       text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  department  text not null check (department in (
                'Executive Partnerships', 'Investor Relations', 'Enterprise Apps', 'Press & Media')),
  message     text not null check (char_length(message) between 10 and 4000),
  ip_hash     text,
  status      text not null default 'new' check (status in ('new', 'read', 'closed')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index contact_inquiries_user_idx    on public.contact_inquiries (user_id);
create index contact_inquiries_created_idx on public.contact_inquiries (created_at desc);

create trigger contact_inquiries_set_updated_at
  before update on public.contact_inquiries
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 5. rate_limits (fixed window counters, service role only)
-- ---------------------------------------------------------------------
create table public.rate_limits (
  bucket       text not null,
  key_hash     text not null,
  window_start timestamptz not null,
  hits         integer not null default 0,
  primary key (bucket, key_hash, window_start)
);

create or replace function public.check_rate_limit(
  p_bucket text, p_key_hash text, p_max integer, p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_start timestamptz;
  v_hits integer;
begin
  if p_max < 1 or p_window_seconds < 1 then
    raise exception 'invalid rate limit parameters';
  end if;

  v_start := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);

  insert into public.rate_limits as rl (bucket, key_hash, window_start, hits)
  values (p_bucket, p_key_hash, v_start, 1)
  on conflict (bucket, key_hash, window_start)
  do update set hits = rl.hits + 1
  returning rl.hits into v_hits;

  -- opportunistic cleanup of old windows
  if random() < 0.02 then
    delete from public.rate_limits where window_start < now() - interval '2 days';
  end if;

  return v_hits <= p_max;
end;
$$;

-- ---------------------------------------------------------------------
-- 6. Audit triggers on sensitive tables
-- ---------------------------------------------------------------------
create or replace function public.audit_profiles_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role then
    perform public.write_audit('profile.role_changed', 'profiles', new.id::text,
      jsonb_build_object('from', old.role, 'to', new.role));
  end if;
  return new;
end;
$$;

create trigger profiles_audit
  after update on public.profiles
  for each row execute function public.audit_profiles_change();

create or replace function public.audit_inquiry_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    perform public.write_audit('inquiry.created', 'contact_inquiries', new.id::text,
      jsonb_build_object('department', new.department, 'authenticated', new.user_id is not null));
  elsif new.status is distinct from old.status then
    perform public.write_audit('inquiry.status_changed', 'contact_inquiries', new.id::text,
      jsonb_build_object('from', old.status, 'to', new.status));
  end if;
  return new;
end;
$$;

create trigger contact_inquiries_audit
  after insert or update on public.contact_inquiries
  for each row execute function public.audit_inquiry_change();

-- ---------------------------------------------------------------------
-- 7. Privileges: revoke everything from API roles, then grant the minimum
-- ---------------------------------------------------------------------
revoke all on public.profiles, public.audit_log, public.contact_inquiries, public.rate_limits
  from anon, authenticated;

-- the server-side role (Edge Functions) keeps full access
grant all on public.profiles, public.audit_log, public.contact_inquiries, public.rate_limits
  to service_role;
grant usage, select on all sequences in schema public to service_role;

-- profiles: members read their own row and may change ONLY display_name
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

-- contact_inquiries: read own rows (never ip_hash); admins change status only
grant select (id, user_id, name, email, department, message, status, created_at)
  on public.contact_inquiries to authenticated;
grant update (status) on public.contact_inquiries to authenticated;

-- audit_log: readable (via RLS, admin + AAL2 only) but never writable by clients
grant select on public.audit_log to authenticated;

-- internal functions: nobody except the owner / service role
revoke execute on function
  public.write_audit(text, text, text, jsonb),
  public.check_rate_limit(text, text, integer, integer),
  public.handle_new_user(),
  public.audit_log_chain(),
  public.audit_profiles_change(),
  public.audit_inquiry_change()
  from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, text, integer, integer) to service_role;

-- ---------------------------------------------------------------------
-- 8. Row Level Security (enabled AND forced; default deny)
-- ---------------------------------------------------------------------
alter table public.profiles          enable row level security;
alter table public.profiles          force  row level security;
alter table public.contact_inquiries enable row level security;
alter table public.contact_inquiries force  row level security;
alter table public.audit_log         enable row level security;
alter table public.audit_log         force  row level security;
alter table public.rate_limits       enable row level security;
alter table public.rate_limits       force  row level security;
-- rate_limits: no policies at all => no access for API roles

-- profiles
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

create policy profiles_select_admin on public.profiles
  for select to authenticated
  using ((select public.is_admin_aal2()));

create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- contact_inquiries (no INSERT policy: inserts go through the Edge Function)
create policy inquiries_select_own on public.contact_inquiries
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy inquiries_select_admin on public.contact_inquiries
  for select to authenticated
  using ((select public.is_admin_aal2()));

create policy inquiries_update_admin on public.contact_inquiries
  for update to authenticated
  using ((select public.is_admin_aal2()))
  with check ((select public.is_admin_aal2()));

-- audit_log
create policy audit_select_admin on public.audit_log
  for select to authenticated
  using ((select public.is_admin_aal2()));
