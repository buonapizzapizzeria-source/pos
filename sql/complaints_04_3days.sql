-- الشكاوى · المرحلة 4: مهلة زرار 🆘 في صفحة الزبون 3 أيام بدل 24 ساعة (b38.122).
-- بيغيّر المهلتين جوه get_track_complaint بس. مفيش تغيير في الجداول ولا البيانات. آمن لو اتشغّل تاني.
do $do$
declare d text := pg_get_functiondef('public.get_track_complaint(text)'::regprocedure);
begin
  if position('interval ''24 hours''' in d) = 0 then raise notice 'مفيش حاجة تتغيّر'; return; end if;
  execute replace(d, 'interval ''24 hours''', 'interval ''3 days''');
end $do$;

-- الرجوع: نفس الكتلة مع تبديل 'interval ''3 days''' و'interval ''24 hours'''.
