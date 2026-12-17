-- رجوع security_01: يشيل المراقبات والدوال، ويرجّع check_pass من غير شرط التحقق بخطوتين.
drop trigger if exists bp_sec_session on auth.sessions;
drop trigger if exists bp_sec_device on bp_private.sessions;
drop trigger if exists bp_sec_vault on bp_private.vault;
drop trigger if exists bp_sec_password on auth.users;
drop trigger if exists bp_sec_roles on public.staff_profiles;
drop trigger if exists bp_sec_roles on public.staff_access;
drop trigger if exists bp_sec_roles on bp_private.perms;
drop trigger if exists bp_sec_roles on bp_private.dev_limit;
drop function if exists public.bp_vault_sec_get(text), public.bp_vault_sec_set(text, boolean), public.bp_vault_sec_device(text, boolean);
drop function if exists bp_private.sec_on_session(), bp_private.sec_on_device(), bp_private.sec_on_vault(), bp_private.sec_on_password(), bp_private.sec_on_roles(), bp_private.sec_send(text, text, text), bp_private.ua_key(text);
drop table if exists bp_private.sec_cfg, bp_private.sec_push, bp_private.sec_seen;
create or replace function bp_private.check_pass(p text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v bp_private.vault%rowtype;
begin
  select * into v from bp_private.vault where id = 1 for update;
  if v.pass_hash is null then return jsonb_build_object('ok', false, 'reason', 'nopass'); end if;
  if v.locked_until > now() then return jsonb_build_object('ok', false, 'reason', 'locked', 'locked', extract(epoch from v.locked_until - now())::int); end if;
  if extensions.crypt(coalesce(p,''), v.pass_hash) = v.pass_hash then
    update bp_private.vault set fails = 0, locked_until = null where id = 1;
    return jsonb_build_object('ok', true);
  end if;
  if v.fails + 1 >= 5 then
    update bp_private.vault set fails = 0, locked_until = now() + interval '15 minutes' where id = 1;
    return jsonb_build_object('ok', false, 'reason', 'locked', 'locked', 900);
  end if;
  update bp_private.vault set fails = v.fails + 1 where id = 1;
  return jsonb_build_object('ok', false, 'reason', 'wrong', 'left', 4 - v.fails);
end $$;
