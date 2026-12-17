-- b38.235: dispositivi per account. NON ancora eseguito sul database del locale (serve l'ok del titolare).
alter table public.staff_profiles add column if not exists single_device boolean not null default false;

create table if not exists public.staff_devices (
  email      text not null,
  device_id  text not null,
  session_id text,
  label      text,
  login_at   timestamptz not null default now(),
  last_seen  timestamptz not null default now(),
  signed_out boolean not null default false,
  primary key (email, device_id)
);
alter table public.staff_devices enable row level security;
revoke all on public.staff_devices from anon;
drop policy if exists sd_manager on public.staff_devices;
create policy sd_manager on public.staff_devices for all to authenticated using (public.bp_is_manager()) with check (public.bp_is_manager());

-- chiamata da ogni dispositivo: ritorna 'ok' oppure 'out' (deve uscire)
create or replace function public.bp_device_ping(p_device text, p_label text)
returns text language plpgsql security definer set search_path to 'public' as $$
declare
  v_email text := lower(coalesce(auth.jwt()->>'email',''));
  v_sess  text := auth.jwt()->>'session_id';
  v_login timestamptz;
  v_single boolean;
  r public.staff_devices%rowtype;
begin
  select single_device into v_single from public.staff_profiles where lower(email) = v_email;
  if not found or coalesce(p_device,'') = '' then return 'ok'; end if;
  select created_at into v_login from auth.sessions where id::text = v_sess;
  v_login := coalesce(v_login, now());
  select * into r from public.staff_devices where email = v_email and device_id = left(p_device,64);
  if found and r.signed_out and r.session_id is not distinct from v_sess then return 'out'; end if;
  insert into public.staff_devices(email, device_id, session_id, label, login_at, last_seen, signed_out)
    values (v_email, left(p_device,64), v_sess, left(p_label,60), v_login, now(), false)
  on conflict (email, device_id) do update
    set session_id = excluded.session_id, label = excluded.label, login_at = excluded.login_at, last_seen = now(), signed_out = false;
  -- un solo dispositivo: vince l'accesso piu' recente
  if v_single and exists (select 1 from public.staff_devices d where d.email = v_email and d.device_id <> left(p_device,64) and not d.signed_out and d.login_at > v_login) then
    update public.staff_devices set signed_out = true where email = v_email and device_id = left(p_device,64);
    return 'out';
  end if;
  return 'ok';
end $$;
revoke all on function public.bp_device_ping(text, text) from public, anon;
grant execute on function public.bp_device_ping(text, text) to authenticated;
