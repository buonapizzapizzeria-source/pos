-- b38.177: أجهزة الموظفين المتوصلة (كل جهاز بيبعت نبضة كل دقيقة، والمدير بس بيشوف القايمة)
create table if not exists public.staff_devices(
  device_id  text primary key,
  email      text not null,
  name       text,
  dev_type   text, os text, browser text, screen text, build text,
  since      timestamptz not null default now(),
  last_seen  timestamptz not null default now()
);
alter table public.staff_devices enable row level security;
revoke all on public.staff_devices from anon, authenticated;

create or replace function public.bp_device_ping(p_id text, p_type text, p_os text, p_browser text, p_screen text, p_build text)
returns void language plpgsql security definer set search_path = public as $$
declare v_email text := lower(coalesce(auth.jwt()->>'email',''));
begin
  if not exists(select 1 from staff_profiles where lower(email) = v_email) then raise exception 'FORBIDDEN'; end if;
  if length(coalesce(p_id,'')) not between 8 and 64 then raise exception 'BAD_ID'; end if;
  insert into staff_devices as d(device_id,email,dev_type,os,browser,screen,build)
  values(p_id, v_email, left(p_type,20), left(p_os,30), left(p_browser,30), left(p_screen,40), left(p_build,60))
  on conflict (device_id) do update set
    since = case when d.last_seen < now() - interval '3 minutes' or d.email <> excluded.email then now() else d.since end,
    email = excluded.email, dev_type = excluded.dev_type, os = excluded.os, browser = excluded.browser,
    screen = excluded.screen, build = excluded.build, last_seen = now();
end $$;

create or replace function public.bp_is_manager()
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from staff_profiles where lower(email) = lower(coalesce(auth.jwt()->>'email','')) and role = 'manager')
$$;

create or replace function public.bp_devices_list()
returns table(device_id text, email text, role text, name text, dev_type text, os text, browser text, screen text, build text,
              since timestamptz, last_seen timestamptz, online boolean)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not bp_is_manager() then raise exception 'FORBIDDEN'; end if;
  return query
    select d.device_id, d.email, p.role, d.name, d.dev_type, d.os, d.browser, d.screen, d.build, d.since, d.last_seen,
           d.last_seen > now() - interval '150 seconds'
    from staff_devices d left join staff_profiles p on lower(p.email) = d.email
    where d.last_seen > now() - interval '30 days'
    order by (d.last_seen > now() - interval '150 seconds') desc, d.last_seen desc;
end $$;

create or replace function public.bp_device_rename(p_id text, p_name text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not bp_is_manager() then raise exception 'FORBIDDEN'; end if;
  update staff_devices set name = nullif(left(trim(p_name),40),'') where device_id = p_id;
end $$;

revoke all on function public.bp_device_ping(text,text,text,text,text,text), public.bp_is_manager(), public.bp_devices_list(), public.bp_device_rename(text,text) from public, anon;
grant execute on function public.bp_device_ping(text,text,text,text,text,text), public.bp_devices_list(), public.bp_device_rename(text,text) to authenticated;
