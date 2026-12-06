-- =====================================================================
-- Flagship Apps store: apps, their downloads, and the media bucket.
-- Everyone can read PUBLISHED apps. Only an admin with a 2FA session
-- (AAL2) can create, edit, publish or delete. Every change is audited.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------
create table public.apps (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  name             text not null check (char_length(name) between 1 and 80),
  tagline          text not null check (char_length(tagline) between 1 and 140),
  category         text not null check (char_length(category) between 1 and 40),
  developer        text not null default 'Pa_mSiKa Holdings Ltd.' check (char_length(developer) between 1 and 80),
  description      text not null check (char_length(description) between 1 and 4000),
  version          text check (char_length(version) <= 30),
  whats_new        text check (char_length(whats_new) <= 2000),
  icon_path        text check (char_length(icon_path) <= 300),
  screenshot_paths text[] not null default '{}' check (cardinality(screenshot_paths) <= 8),
  featured         boolean not null default false,
  published        boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create trigger apps_set_updated_at
  before update on public.apps
  for each row execute function public.set_updated_at();

create table public.app_downloads (
  id         uuid primary key default gen_random_uuid(),
  app_id     uuid not null references public.apps (id) on delete cascade,
  platform   text not null check (platform in ('Android', 'iOS', 'Web', 'Windows', 'macOS', 'Linux')),
  kind       text not null check (kind in ('file', 'link')),
  file_path  text check (char_length(file_path) <= 300),
  url        text check (url ~ '^https://' and char_length(url) <= 600),
  size_bytes bigint check (size_bytes >= 0),
  sha256     text check (sha256 ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  unique (app_id, platform),
  check (
    (kind = 'file' and file_path is not null and url is null) or
    (kind = 'link' and url is not null and file_path is null)
  )
);

-- ---------------------------------------------------------------------
-- 2. Audit triggers (who published what, with the file checksum)
-- ---------------------------------------------------------------------
create or replace function public.audit_apps_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    perform public.write_audit('app.created', 'apps', new.id::text,
      jsonb_build_object('name', new.name, 'published', new.published));
  elsif tg_op = 'UPDATE' then
    if new.published is distinct from old.published then
      perform public.write_audit(
        case when new.published then 'app.published' else 'app.unpublished' end,
        'apps', new.id::text, jsonb_build_object('name', new.name, 'version', new.version));
    else
      perform public.write_audit('app.updated', 'apps', new.id::text,
        jsonb_build_object('name', new.name, 'version', new.version));
    end if;
  else
    perform public.write_audit('app.deleted', 'apps', old.id::text,
      jsonb_build_object('name', old.name));
    return old;
  end if;
  return new;
end;
$$;

create trigger apps_audit
  after insert or update or delete on public.apps
  for each row execute function public.audit_apps_change();

create or replace function public.audit_app_downloads_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform public.write_audit('app.download_removed', 'app_downloads', old.id::text,
      jsonb_build_object('app_id', old.app_id, 'platform', old.platform));
    return old;
  end if;
  perform public.write_audit('app.download_set', 'app_downloads', new.id::text,
    jsonb_build_object('app_id', new.app_id, 'platform', new.platform, 'kind', new.kind,
                       'sha256', new.sha256, 'url', new.url));
  return new;
end;
$$;

create trigger app_downloads_audit
  after insert or update or delete on public.app_downloads
  for each row execute function public.audit_app_downloads_change();

-- ---------------------------------------------------------------------
-- 3. Privileges
-- ---------------------------------------------------------------------
revoke all on public.apps, public.app_downloads from anon, authenticated;
grant all on public.apps, public.app_downloads to service_role;

grant select on public.apps, public.app_downloads to anon, authenticated;
-- writes are further restricted to admin + AAL2 by the policies below
grant insert, update, delete on public.apps, public.app_downloads to authenticated;

revoke execute on function
  public.audit_apps_change(),
  public.audit_app_downloads_change()
  from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- 4. Row Level Security
-- ---------------------------------------------------------------------
alter table public.apps          enable row level security;
alter table public.apps          force  row level security;
alter table public.app_downloads enable row level security;
alter table public.app_downloads force  row level security;

-- apps: the public sees published apps; admins (2FA) see everything
create policy apps_select_public on public.apps
  for select to anon
  using (published);

create policy apps_select_authenticated on public.apps
  for select to authenticated
  using (published or (select public.is_admin_aal2()));

create policy apps_insert_admin on public.apps
  for insert to authenticated
  with check ((select public.is_admin_aal2()));

create policy apps_update_admin on public.apps
  for update to authenticated
  using ((select public.is_admin_aal2()))
  with check ((select public.is_admin_aal2()));

create policy apps_delete_admin on public.apps
  for delete to authenticated
  using ((select public.is_admin_aal2()));

-- app_downloads: visible whenever the parent app is visible (RLS on apps applies inside)
create policy downloads_select_public on public.app_downloads
  for select to anon
  using (exists (select 1 from public.apps a where a.id = app_id));

create policy downloads_select_authenticated on public.app_downloads
  for select to authenticated
  using (exists (select 1 from public.apps a where a.id = app_id));

create policy downloads_insert_admin on public.app_downloads
  for insert to authenticated
  with check ((select public.is_admin_aal2()));

create policy downloads_update_admin on public.app_downloads
  for update to authenticated
  using ((select public.is_admin_aal2()))
  with check ((select public.is_admin_aal2()));

create policy downloads_delete_admin on public.app_downloads
  for delete to authenticated
  using ((select public.is_admin_aal2()));

-- ---------------------------------------------------------------------
-- 5. Storage bucket for icons, screenshots and APK files
--    Public read (files are downloaded by anyone); admin + AAL2 write.
--    50 MB per file is the Supabase Free plan limit.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'app-media', 'app-media', true, 52428800,
  array['image/png', 'image/jpeg', 'image/webp', 'application/vnd.android.package-archive']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy app_media_select_admin on storage.objects
  for select to authenticated
  using (bucket_id = 'app-media' and (select public.is_admin_aal2()));

create policy app_media_insert_admin on storage.objects
  for insert to authenticated
  with check (bucket_id = 'app-media' and (select public.is_admin_aal2()));

create policy app_media_update_admin on storage.objects
  for update to authenticated
  using (bucket_id = 'app-media' and (select public.is_admin_aal2()))
  with check (bucket_id = 'app-media' and (select public.is_admin_aal2()));

create policy app_media_delete_admin on storage.objects
  for delete to authenticated
  using (bucket_id = 'app-media' and (select public.is_admin_aal2()));