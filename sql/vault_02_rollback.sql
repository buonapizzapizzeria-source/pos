alter policy sp_write on public.staff_profiles to public using (bp_is_manager()) with check (bp_is_manager());
do $mig$
declare f text;
begin
  foreach f in array array['public.bp_devices_list()','public.bp_device_rename(text,text)','public.bp_accounts_unassigned()'] loop
    execute replace(pg_get_functiondef(f::regprocedure), 'public.bp_is_owner()', 'public.bp_is_manager()');
  end loop;
end $mig$;
