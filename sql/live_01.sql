-- live_01 · المحل · محتاج «نفّذ» من أحمد. مفيش أي بيانات بتتمسح ولا بتتغير.
begin;
-- 1) Esauriti: كل العاملين يشوفوا القايمة، والمدير والكاشير يعدّلوها (قبل كده المدير بس، قراية وكتابة)
create policy bp_ingoff_read on public.bp36_data for select to authenticated
  using (key = 'ing_off' and (select public.bp_role()) is not null);
create policy bp_ingoff_write on public.bp36_data for all to authenticated
  using (key = 'ing_off' and (select public.bp_role()) in ('manager','cashier'))
  with check (key = 'ing_off' and (select public.bp_role()) in ('manager','cashier'));
-- 2) خريطة الزبون: مكان السواق اللي ماسك الأوردر (route_driver)، ولو مش متحدد يبقى آخر واحد داس In consegna زي الأول
do $$
declare d text; a text := $q$coalesce((select e.by_email from order_events e where e.order_id=o.id and e.to_status='In consegna' order by e.at desc limit 1),'')$q$;
begin
  d := pg_get_functiondef('public.get_order_tracking(text)'::regprocedure);
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'get_order_tracking: testo inatteso, niente modificato'; end if;
  execute replace(d, a, $q$coalesce(nullif(o.route_driver,''),(select e.by_email from order_events e where e.order_id=o.id and e.to_status='In consegna' order by e.at desc limit 1),'')$q$);
end $$;
commit;
