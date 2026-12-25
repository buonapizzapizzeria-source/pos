begin;
drop policy if exists bp_ingoff_read on public.bp36_data;
drop policy if exists bp_ingoff_write on public.bp36_data;
do $$
declare d text; b text := $q$coalesce(nullif(o.route_driver,''),(select e.by_email$q$;
begin
  d := pg_get_functiondef('public.get_order_tracking(text)'::regprocedure);
  if position(b in d) > 0 then execute replace(d, b, $q$coalesce((select e.by_email$q$); end if;
end $$;
commit;
