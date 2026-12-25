-- b38.519 · أول ميعاد حقيقي لصفحة الأوردر الأونلاين
-- الكاشير بيكتب الميعاد في bp36_data (مفتاح prt_eta، بالصلاحية الموجودة). الدالة دي بتقرا الوقت بس، ومن غير أي بيانات أوردرات أو زباين.
-- لو الكاشير مقفول أو الميعاد أقدم من 10 دقايق بترجع null والصفحة تشتغل زي دلوقتي.
begin;
create or replace function public.get_online_eta() returns json
language sql stable security definer set search_path to 'public' as $$
  select json_build_object('pickup', data->>'pickup', 'delivery', data->>'delivery', 'full', coalesce(data->'full', '[]'::jsonb))
  from public.bp36_data
  where key = 'prt_eta' and updated_at > now() - interval '10 minutes' and updated_at < now() + interval '2 minutes'
  limit 1
$$;
revoke all on function public.get_online_eta() from public;
grant execute on function public.get_online_eta() to anon, authenticated;
commit;
