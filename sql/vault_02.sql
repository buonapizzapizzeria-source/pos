-- تغيير الوظايف وقايمة/تسمية الأجهزة للمالك بس. اتنفذ على المحل 17/12 (migration vault_02_owner_only_roles_devices).
alter policy sp_write on public.staff_profiles to authenticated using (public.bp_is_owner()) with check (public.bp_is_owner());
do $mig$
declare f text; d text;
begin
  foreach f in array array['public.bp_devices_list()','public.bp_device_rename(text,text)','public.bp_accounts_unassigned()'] loop
    d := pg_get_functiondef(f::regprocedure);
    d := replace(d, 'public.bp_is_manager()', 'public.bp_is_owner()');
    d := replace(d, 'not bp_is_manager()', 'not public.bp_is_owner()');
    execute d;
  end loop;
end $mig$;
