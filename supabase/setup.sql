-- H S Power Systems: empty project, six-table upgrade, or repeat run on the four-table schema.
-- Back up first. The six-table upgrade retires the old tables after moving their data.
begin;
set local search_path = pg_catalog, public;
set local lock_timeout = '10s';

do $install$
declare
  t text;
  present integer;
  upgrade boolean;
begin
  select count(*) into present from pg_catalog.pg_tables where schemaname='public'
    and tablename in ('user_profiles','admin_users','guests','solar_sessions','solar_accounts','solar_attempts');
  upgrade := present=6;
  if present=0 then
    -- 1. Registered customers. Each profile has its own sign-in credentials.
    create table public.user_profiles (
      id uuid primary key,
      full_name text,
      contact_email text,
      phone text,
      -- Latest reported client. Null means unavailable.
      device_type text check (device_type in ('mobile','tablet','desktop','other')),
      device_model text,
      os_name text,
      os_version text,
      browser_name text,
      browser_version text,
      -- Reported location. Do not infer the installation address from this.
      location_city text,
      location_state text,
      location_country text,
      location_source text check (location_source in ('self_reported','browser','approximate_ip')),
      location_recorded_at timestamptz,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now(),
      last_seen_at timestamptz,
      last_login_at timestamptz,
      -- Each request holds its own UUID, dates, status and customer-visible follow_ups.
      requests jsonb not null default '[]'::jsonb check (jsonb_typeof(requests) = 'array')
    );

    -- 2. Administrators. Only trusted operators can add or activate an administrator.
    create table public.admin_users (
      id uuid primary key,
      active boolean not null default true,
      full_name text,
      contact_email text,
      phone text,
      -- Latest reported client. Null means unavailable.
      device_type text check (device_type in ('mobile','tablet','desktop','other')),
      device_model text,
      os_name text,
      os_version text,
      browser_name text,
      browser_version text,
      -- Reported location. Do not infer the installation address from this.
      location_city text,
      location_state text,
      location_country text,
      location_source text check (location_source in ('self_reported','browser','approximate_ip')),
      location_recorded_at timestamptz,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now(),
      last_seen_at timestamptz,
      last_login_at timestamptz
    );

    -- 3. Visitors without an account. Use a fresh UUID for each unverified submission.
    create table public.guests (
      id uuid primary key default gen_random_uuid(),
      full_name text,
      contact_email text,
      phone text,
      -- Latest reported client. Null means unavailable.
      device_type text check (device_type in ('mobile','tablet','desktop','other')),
      device_model text,
      os_name text,
      os_version text,
      browser_name text,
      browser_version text,
      -- Reported location. Do not infer the installation address from this.
      location_city text,
      location_state text,
      location_country text,
      location_source text check (location_source in ('self_reported','browser','approximate_ip')),
      location_recorded_at timestamptz,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now(),
      last_seen_at timestamptz,
      -- Each request holds its own UUID, dates, status and customer-visible follow_ups.
      requests jsonb not null default '[]'::jsonb check (jsonb_typeof(requests) = 'array'),
      check (nullif(trim(full_name),'') is not null),
      check (nullif(trim(contact_email),'') is not null),
      check (nullif(trim(phone),'') is not null)
    );

    alter table public.user_profiles add column signup_mobile text, add column signup_device jsonb;
    create unique index solar_unique_mobile on public.user_profiles(signup_mobile) where signup_mobile is not null;

      foreach t in array array['user_profiles','admin_users','guests'] loop
        execute format('alter table public.%I
          add column latitude double precision check (latitude between -90 and 90),
          add column longitude double precision check (longitude between -180 and 180),
          add column location_accuracy double precision check (location_accuracy >= 0 and location_accuracy < ''Infinity''::float8),
          add constraint complete_coordinates check (num_nonnulls(latitude,longitude,location_accuracy) in (0,3))',t);
      end loop;
  elsif upgrade then
    lock table public.user_profiles, public.admin_users, public.guests,
      public.solar_accounts, public.solar_sessions, public.solar_attempts in access exclusive mode;
  elsif present<>4 or to_regclass('public.solar_accounts') is not null
      or to_regclass('public.solar_attempts') is not null
      or not exists(select from information_schema.columns where table_schema='public'
        and table_name='solar_sessions' and column_name='admin_id') then
    raise exception 'Unexpected H S Power Systems schema. No changes applied.';
  end if;

  if present=0 or upgrade then
    -- Identity fields are separate from mutable contact details.
    alter table public.user_profiles
      add column role text generated always as ('user'::text) stored,
      add column email text unique check(email=lower(trim(email))),
      add column password_hash text;
    alter table public.admin_users
      add column role text generated always as ('admin'::text) stored,
      add column email text unique check(email=lower(trim(email))),
      add column password_hash text;
    alter table public.guests add column role text generated always as ('guest'::text) stored;
  end if;
  if upgrade then
    update public.user_profiles p set email=a.email,password_hash=a.password_hash
    from public.solar_accounts a where a.id=p.id;
    update public.admin_users m set email=a.email,password_hash=a.password_hash
    from public.solar_accounts a where a.id=m.id;
      if exists(select from public.solar_accounts a left join public.user_profiles p on p.id=a.id
        where p.email is distinct from a.email or p.password_hash is distinct from a.password_hash)
        or exists(select from public.admin_users m left join public.solar_accounts a on a.id=m.id
        where a.id is null or m.email is distinct from a.email or m.password_hash is distinct from a.password_hash)
      then raise exception 'Account transfer incomplete. No changes saved.'; end if;

    alter table public.admin_users drop constraint if exists admin_users_profile_fkey;
    alter table public.solar_sessions rename to solar_sessions_old;
  end if;
  if present=0 or upgrade then
    alter table public.admin_users alter column id set default gen_random_uuid();
    -- A throttle row has no identity and cannot be used as a session.
    create table public.solar_sessions (
      token_hash text constraint solar_sessions_key primary key,
      user_id uuid references public.user_profiles(id) on delete cascade,
      admin_id uuid references public.admin_users(id) on delete cascade,
      expires_at timestamptz not null,
      attempts integer not null default 0,
      check ((attempts=0 and num_nonnulls(user_id,admin_id)=1 and token_hash ~ '^[0-9a-f]{64}$')
        or (attempts>0 and num_nonnulls(user_id,admin_id)=0 and token_hash like 'limit:%'))
    );
  end if;
  if upgrade then
    insert into public.solar_sessions(token_hash,user_id,admin_id,expires_at)
    select s.token_hash,case when not s.admin_login then s.account_id end,
      case when s.admin_login then s.account_id end,s.expires_at
    from public.solar_sessions_old s
    where s.expires_at>now() and (not s.admin_login or exists(
      select from public.admin_users m where m.id=s.account_id and m.active));
    insert into public.solar_sessions(token_hash,attempts,expires_at)
    select 'limit:'||bucket,attempts,until_at from public.solar_attempts where until_at>now();
    drop table public.solar_sessions_old;
    drop table public.solar_attempts;
    drop table public.solar_accounts;
  end if;
  if present=0 or upgrade then
    create index solar_session_expiry on public.solar_sessions(expires_at);
    create index solar_session_user_idx on public.solar_sessions(user_id);
    create index solar_session_admin_idx on public.solar_sessions(admin_id);
  end if;

  foreach t in array array['user_profiles','admin_users','guests','solar_sessions'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from public,anon,authenticated,service_role',t);
  end loop;
end $install$;

grant select,insert,update on public.user_profiles,public.guests to service_role;
grant select,update on public.admin_users to service_role;
grant select,insert,update,delete on public.solar_sessions to service_role;

create or replace function public.solar_touch_row() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.created_at := old.created_at;
  new.updated_at := clock_timestamp();
  return new;
end;
$$;
revoke all on function public.solar_touch_row() from public,anon,authenticated;
do $$
declare t text;
begin
  foreach t in array array['user_profiles','admin_users','guests'] loop
    execute format('drop trigger if exists %I on public.%I','touch_'||t,t);
    execute format('create trigger %I before update on public.%I for each row execute function public.solar_touch_row()','touch_'||t,t);
  end loop;
end $$;

create or replace function public.solar_attempt(bucket_key text) returns boolean
language plpgsql security invoker set search_path='' as $$
declare n int;
begin
  delete from public.solar_sessions where expires_at<=now();
  insert into public.solar_sessions as s(token_hash,attempts,expires_at)
  values('limit:'||bucket_key,1,now()+interval '10 minutes')
  on conflict(token_hash) do update set attempts=s.attempts+1 returning attempts into n;
  return n<=12;
end;
$$;

create or replace function public.solar_session_user(session_key text) returns jsonb
language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('id',coalesce(u.id,m.id),'email',coalesce(u.email,m.email),'admin',m.id is not null)
  from public.solar_sessions s
  left join public.user_profiles u on u.id=s.user_id
  left join public.admin_users m on m.id=s.admin_id and m.active
  where s.token_hash=session_key and s.expires_at>now() and s.attempts=0
    and (u.id is not null or m.id is not null);
$$;
create or replace function public.solar_register(login_email text,mobile text,password_digest text,device jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare uid uuid:=gen_random_uuid(); email_used boolean; phone_used boolean;
begin
  if mobile is null or mobile !~ '^[6-9][0-9]{9}$' or password_digest is null then raise invalid_parameter_value; end if;
  begin
    insert into public.user_profiles(id,email,password_hash,contact_email,signup_mobile,phone,signup_device,
      device_type,device_model,os_name,os_version,browser_name,browser_version,last_seen_at,last_login_at)
    values(uid,lower(trim(login_email)),password_digest,lower(trim(login_email)),mobile,mobile,device,device->>'device_type',device->>'device_model',
      device->>'os_name',device->>'os_version',device->>'browser_name',device->>'browser_version',now(),now());
    return jsonb_build_object('id',uid);
  exception when unique_violation then
    select exists(select from public.user_profiles where email=lower(trim(login_email))) into email_used;
    select exists(select from public.user_profiles where signup_mobile=mobile) into phone_used;
    if not email_used and not phone_used then raise; end if;
    return jsonb_build_object('email',email_used,'phone',phone_used);
  end;
end;
$$;
revoke all on function public.solar_attempt(text),public.solar_session_user(text),public.solar_register(text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.solar_attempt(text),public.solar_session_user(text),public.solar_register(text,text,text,jsonb) to service_role;

-- Keep existing profile details when submitting a request for another contact.
create or replace function public.solar_submit(owner_id uuid, payload jsonb, device jsonb)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  ref uuid := gen_random_uuid();
  site jsonb := payload->'location';
  lat float8 := (site->>'latitude')::float8;
  lng float8 := (site->>'longitude')::float8;
  accuracy float8 := (site->>'location_accuracy')::float8;
  source text := case when lat is null then 'self_reported' else 'browser' end;
  entry jsonb := jsonb_build_array(payload || jsonb_build_object('id',ref,'status','new',
    'created_at',now(),'updated_at',now(),'first_contact_due_at',now()+interval '24 hours','follow_ups','[]'::jsonb));
begin
  if owner_id is null then
    insert into public.guests(full_name,contact_email,phone,requests,
      device_type,device_model,os_name,os_version,browser_name,browser_version,
      location_city,location_source,location_recorded_at,latitude,longitude,location_accuracy,last_seen_at)
    values(payload->>'name',payload->>'email',payload->>'phone',entry,
      device->>'device_type',device->>'device_model',device->>'os_name',device->>'os_version',
      device->>'browser_name',device->>'browser_version',payload->>'city',source,now(),lat,lng,accuracy,now());
  else
    update public.user_profiles set full_name=coalesce(nullif(trim(full_name),''),payload->>'name'),phone=coalesce(nullif(trim(phone),''),payload->>'phone'),
      requests=requests || entry, device_type=device->>'device_type',device_model=device->>'device_model',
      os_name=device->>'os_name',os_version=device->>'os_version',browser_name=device->>'browser_name',
      browser_version=device->>'browser_version',location_city=payload->>'city',location_state=null,location_country=null,
      location_source=source,location_recorded_at=now(),latitude=lat,longitude=lng,location_accuracy=accuracy,last_seen_at=now()
    where id=owner_id;
    if not found then raise exception 'Missing profile'; end if;
  end if;
  return ref;
end;
$$;
revoke all on function public.solar_submit(uuid,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.solar_submit(uuid,jsonb,jsonb) to service_role;


-- Serialize changes to a request array with new submissions and other edits.
create or replace function public.solar_set_status(
  actor_id uuid, source_table text, owner_id uuid, request_id uuid, previous_status text, next_status text
) returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  entries jsonb;
  idx integer;
begin
  if not exists(select from public.admin_users where id=actor_id and active) then
    raise insufficient_privilege;
  end if;
  if next_status is null or next_status not in
    ('new','contacted','survey_scheduled','quoted','approved','installing','completed','cancelled') then
    raise invalid_parameter_value;
  end if;
  if source_table = 'user_profiles' then
    select requests into entries from public.user_profiles where id=owner_id for update;
  elsif source_table = 'guests' then
    select requests into entries from public.guests where id=owner_id for update;
  else
    raise invalid_parameter_value;
  end if;
  select ord-1 into idx from jsonb_array_elements(entries) with ordinality as items(item,ord)
    where item->>'id'=request_id::text and item->>'status'=previous_status;
  if idx is null then return false; end if;
  entries := jsonb_set(entries,array[idx::text],(entries->idx) ||
    jsonb_build_object('status',next_status,'updated_at',clock_timestamp()));
  if source_table='user_profiles' then
    update public.user_profiles set requests=entries where id=owner_id;
  else
    update public.guests set requests=entries where id=owner_id;
  end if;
  return true;
end;
$$;
revoke all on function public.solar_set_status(uuid,text,uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.solar_set_status(uuid,text,uuid,uuid,text,text) to service_role;
do $$
declare t text;
begin
  if not exists (select from pg_publication where pubname='supabase_realtime') then
    create publication supabase_realtime;
  end if;
  foreach t in array array['user_profiles','guests','admin_users'] loop
    if not exists (select from pg_publication_tables where pubname='supabase_realtime'
      and schemaname='public' and tablename=t) then
      execute format('alter publication supabase_realtime add table public.%I',t);
    end if;
  end loop;
end $$;
notify pgrst, 'reload schema';
commit;
