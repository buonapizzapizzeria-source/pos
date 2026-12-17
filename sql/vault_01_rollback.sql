-- Annulla vault_01.sql (il registro e la password si cancellano).
do $$ declare t text; begin
  foreach t in array array['orders','menu','cash_days','staff_ledger','staff_workers','staff_profiles','staff_access','customers','shop_settings','purchases','vouchers','voucher_settings','bp36_data','extras_config'] loop
    execute format('drop trigger if exists zz_bp_audit on public.%I', t);
  end loop;
end $$;
create or replace function public.bp_device_ping(p_id text, p_type text, p_os text, p_browser text, p_screen text, p_build text)
returns void language plpgsql security definer set search_path to 'public' as $function$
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
end $function$;
drop function if exists public.bp_vault_status(), public.bp_vault_open(text), public.bp_vault_set_password(text,text), public.bp_vault_close(),
  public.bp_vault_accounts(), public.bp_vault_log(text,text,timestamptz,bigint), public.bp_vault_devices(), public.bp_is_owner();
drop schema if exists bp_private cascade;
