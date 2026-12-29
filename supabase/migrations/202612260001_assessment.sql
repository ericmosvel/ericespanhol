create schema if not exists assessment;
revoke all on schema assessment from public, anon, authenticated;
create table assessment.sessions (
  id text primary key, revision integer not null, request uuid not null,
  state jsonb not null, updated_at timestamptz not null default now()
);
create table assessment.limits (
  bucket text primary key, minute timestamptz not null, hits integer not null
);
create table assessment.mail_queue (
  session_id text primary key references assessment.sessions on delete cascade,
  requested_at timestamptz not null default now(), sent_at timestamptz
);
alter table assessment.sessions enable row level security;
alter table assessment.limits enable row level security;
alter table assessment.mail_queue enable row level security;

create function public.assessment_limit(bucket text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare allowed boolean;
begin
  insert into assessment.limits as l values ($1,date_trunc('minute',now()),1)
  on conflict on constraint limits_pkey do update
    set minute=excluded.minute, hits=case when l.minute=excluded.minute then l.hits+1 else 1 end
  returning hits <= 120 into allowed;
  if random() < 0.01 then
    delete from assessment.limits where minute < now()-interval '1 hour';
  end if;
  return allowed;
end $$;

create function public.assessment_load(sid text) returns jsonb
language sql security definer set search_path = '' as $$
  select to_jsonb(s) from assessment.sessions s where id=sid
$$;

create function public.assessment_commit(payload jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  sid text := payload->>'id';
  rev integer := (payload->>'revision')::integer;
  req uuid := (payload->>'request')::uuid;
  data jsonb := payload->'state';
begin
  if rev = 1 then
    insert into assessment.sessions(id,revision,request,state) values(sid,rev,req,data)
    on conflict do nothing;
  else
    update assessment.sessions set revision=rev, request=req, state=data, updated_at=now()
    where id=sid and revision=rev-1;
  end if;
  if not found then return false; end if;
  if data #>> '{events,-1,data,button_id}' = 'BTN-EMAIL' and data ? 'consentAt' then
    insert into assessment.mail_queue(session_id) values(sid) on conflict do nothing;
  end if;
  return true;
end $$;

revoke execute on function public.assessment_limit(text), public.assessment_load(text),
  public.assessment_commit(jsonb) from public, anon, authenticated;
grant execute on function public.assessment_limit(text), public.assessment_load(text),
  public.assessment_commit(jsonb) to service_role;
