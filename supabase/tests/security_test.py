# Security tests for supabase/migrations. Needs a local Postgres 15+; local_stub.sql fakes the Supabase auth schema and roles.
# Setup: createdb t; psql -d t -f local_stub.sql -f ../migrations/*.sql; create an "authenticator" login role (password pw) granted anon, authenticated, service_role.
# Run:   python3 security_test.py
import psycopg2, json, uuid
adm = psycopg2.connect("dbname=t user=postgres host=/var/run/postgresql"); adm.autocommit = True
acur = adm.cursor()
api = psycopg2.connect("dbname=t user=authenticator password=pw host=127.0.0.1"); api.autocommit = True
cur = api.cursor()
results=[]
def check(name, ok): results.append((name, ok)); print(("PASS " if ok else "FAIL ")+name)

def as_role(role, sub=None, aal=None):
    cur.execute("reset role"); cur.execute("reset all")
    claims={'role':role}
    if sub: claims['sub']=sub
    if aal: claims['aal']=aal
    cur.execute("select set_config('request.jwt.claims', %s, false), set_config('request.jwt.claim.sub', %s, false), set_config('request.jwt.claim.role', %s, false)", (json.dumps(claims), sub or '', role))
    cur.execute(f"set role {role}")
    cur.execute("select current_user, session_user"); assert cur.fetchone()==(role,'authenticator')

def q(sql, params=None):
    cur.execute(sql, params)
    if cur.description is None: return cur.rowcount
    return cur.fetchall()

def denied(sql, params=None):
    try: cur.execute(sql, params); return False, None
    except psycopg2.Error as e: return True, str(e).splitlines()[0]

# --- setup as superuser
A=str(uuid.uuid4()); B=str(uuid.uuid4())
acur.execute("insert into auth.users(id,email,raw_user_meta_data) values (%s,'a@x.com','{\"display_name\":\"Alice\"}'),(%s,'b@x.com','{}')",(A,B))
acur.execute("select id::text, display_name from public.profiles"); rows=dict(acur.fetchall())
check("profile auto-created from signup metadata", rows.get(A)=="Alice")
check("profile name falls back to email prefix", rows.get(B)=="b")

# service role inserts inquiries (as the edge function would)
as_role('service_role')
cur.execute("insert into public.contact_inquiries(user_id,name,email,department,message,ip_hash) values (%s,'Alice A','a@x.com','Investor Relations','hello there, this is a message','hash1')",(A,))
cur.execute("insert into public.contact_inquiries(user_id,name,email,department,message,ip_hash) values (%s,'Bob B','b@x.com','Press & Media','hello there, this is another','hash2')",(B,))
cur.execute("insert into public.contact_inquiries(name,email,department,message,ip_hash) values ('Anon Z','z@x.com','Enterprise Apps','anonymous message body','hash3')")
check("service role can insert inquiries", True)
bad,_=denied("insert into public.contact_inquiries(name,email,department,message) values ('X','not-an-email','Press & Media','short')")
check("DB constraints reject invalid inquiry (even for service role)", bad)

# --- anon
as_role('anon')
for t in ['profiles','contact_inquiries','audit_log','rate_limits']:
    bad,_=denied(f"select * from public.{t}"); check(f"anon cannot read {t}", bad)
bad,_=denied("insert into public.contact_inquiries(name,email,department,message) values ('Anon Z','z@x.com','Enterprise Apps','anonymous message body')")
check("anon cannot insert inquiries directly", bad)

# --- member A
as_role('authenticated', A, 'aal1')
check("member sees only own profile", [r[0] for r in q("select id::text from public.profiles")]==[A])
check("member sees only own inquiries", [r[0] for r in q("select name from public.contact_inquiries")]==['Alice A'])
q("update public.profiles set display_name='Alice Updated' where id=%s",(A,))
check("member can update own display_name", q("select display_name from public.profiles where id=%s",(A,))[0][0]=='Alice Updated')
n=q("update public.profiles set display_name='Hacked' where id=%s",(B,))
check("member cannot update someone else's profile (0 rows) got=%r"%n, n==0)
bad,_=denied("update public.profiles set role='admin' where id=%s",(A,)); check("member cannot self-promote to admin", bad)
bad,_=denied("update public.profiles set id=%s where id=%s",(str(uuid.uuid4()),A)); check("member cannot change profile id", bad)
bad,_=denied("select ip_hash from public.contact_inquiries"); check("ip_hash is not readable by members", bad)
bad,_=denied("insert into public.contact_inquiries(name,email,department,message) values ('Alice A','a@x.com','Press & Media','direct insert attempt!')"); check("member cannot insert inquiries directly", bad)
bad,_=denied("update public.contact_inquiries set status='closed'"); 
check("member cannot change inquiry status (denied or 0 rows)", bad or q("select count(*) from public.contact_inquiries where status='closed'")[0][0]==0)
bad,_=denied("select * from public.audit_log"); check("member cannot read audit log (denied or empty)", bad or q("select count(*) from public.audit_log")[0][0]==0)
bad,_=denied("select * from public.rate_limits"); check("member cannot read rate_limits", bad)
bad,_=denied("select public.check_rate_limit('x','y',1,60)"); check("member cannot call check_rate_limit", bad)
bad,_=denied("select public.write_audit('a','b','c','{}')"); check("member cannot call write_audit", bad)
bad,_=denied("insert into public.audit_log(action,entity) values ('forged','x')"); check("member cannot forge audit entries", bad)
bad,_=denied("delete from public.profiles where id=%s",(A,)); check("member cannot delete profile", bad)

# --- promote A to admin (superuser / SQL editor only)
acur.execute("update public.profiles set role='admin' where id=%s",(A,))
as_role('authenticated', A, 'aal1')
check("admin WITHOUT 2FA (aal1) still sees only own rows", len(q("select id from public.profiles"))==1 and len(q("select id from public.contact_inquiries"))==1)
check("admin without 2FA cannot read audit log", q("select count(*) from public.audit_log")[0][0]==0)
n=q("update public.contact_inquiries set status='read' where name='Bob B'"); check("admin without 2FA cannot update other users' inquiries got=%r"%n, n==0)
as_role('authenticated', A, 'aal2')
check("admin WITH 2FA (aal2) sees all profiles", len(q("select id from public.profiles"))==2)
check("admin WITH 2FA sees all inquiries", len(q("select id from public.contact_inquiries"))==3)
check("admin WITH 2FA can read audit log", q("select count(*) from public.audit_log")[0][0]>=4)
n=q("update public.contact_inquiries set status='read' where name='Bob B'"); check("admin WITH 2FA can update inquiry status got=%r"%n, n==1)
bad,_=denied("update public.contact_inquiries set message='tampered message!!' where name='Bob B'"); check("admin cannot edit inquiry content", bad)
bad,_=denied("update public.profiles set role='admin' where id=%s",(B,)); check("even admin cannot change roles via API", bad)
check("verify_audit_chain intact for admin+2FA", q("select public.verify_audit_chain()")[0][0] is None)
as_role('authenticated', B, 'aal2')
bad,_=denied("select public.verify_audit_chain()"); check("non-admin cannot run verify_audit_chain", bad)

# --- audit immutability (superuser connection)
cur=acur
bad,msg=denied("update public.audit_log set action='x' where id=1"); check("audit_log UPDATE blocked even for superuser (trigger)", bad and 'append-only' in (msg or ''))
bad,msg=denied("delete from public.audit_log"); check("audit_log DELETE blocked", bad and 'append-only' in (msg or ''))
bad,msg=denied("truncate public.audit_log"); check("audit_log TRUNCATE blocked", bad and 'append-only' in (msg or ''))
actions=[r[0] for r in q("select action from public.audit_log order by id")]
check("audit captured role change + inquiry events", 'profile.role_changed' in actions and actions.count('inquiry.created')==3 and 'inquiry.status_changed' in actions)
# tamper simulation (superuser disables trigger)
cur.execute("alter table public.audit_log disable trigger audit_log_no_update")
cur.execute("update public.audit_log set details = '{\"x\":1}'::jsonb where id=2")
cur.execute("alter table public.audit_log enable trigger audit_log_no_update")
broken=q("select public.verify_audit_chain()")[0][0]
check("hash chain detects tampering (reports row 2)", broken==2)

# --- rate limit
cur=api.cursor()
as_role('service_role')
r=[q("select public.check_rate_limit('contact','k1',2,3600)")[0][0] for _ in range(3)]
check("rate limiter allows 2 then blocks 3rd", r==[True,True,False])
check("rate limiter keys are independent", q("select public.check_rate_limit('contact','k2',2,3600)")[0][0] is True)

# --- RLS forced on every table
cur=acur
rows=q("select relname, relrowsecurity, relforcerowsecurity from pg_class where relnamespace='public'::regnamespace and relkind='r'")
check("RLS enabled+forced on all public tables: "+str(rows), all(r[1] and r[2] for r in rows))
print("\n%d/%d passed"%(sum(1 for _,o in results if o),len(results)))
