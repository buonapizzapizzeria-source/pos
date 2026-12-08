-- sala_03: شاشة الزباين تعرف الأوردر اتدفع ولا لأ (قيمة true/false بس، من غير مبلغ). تعديل دالة العرض، من غير تغيير بيانات.
-- الرجوع: إعادة تنفيذ تعريف bp_sala_board من sala_02.sql
create or replace function public.bp_sala_board() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(x order by x.id), '[]'::json) from (
    select o.id,
      coalesce(o.call_no::text, substring(o.notes from '\[SALA ([A-Z][0-9]+)\]')) as n,
      o.table_no as tbl, o.status as st, o.call_count as calls,
      case when o.called_at is null then null else floor(extract(epoch from now() - o.called_at))::int end as ago,
      o.sala_group as grp,
      coalesce(o.notes,'') like '%PAGATO]%' as paid,
      (select coalesce(json_agg(json_build_object('q', i.quantity, 'n', i.product_name, 's', i.size) order by i.id), '[]'::json)
         from order_items i where i.order_id = o.id and coalesce(i.size,'') <> 'Servizio') as items
    from orders o
    where (o.call_no is not null or o.notes ~ '\[SALA [A-Z][0-9]+\]')
      and o.created_at > now() - interval '18 hours'
      and coalesce(o.status,'') not in ('Completato','Annullato')
      and coalesce(o.notes,'') not like '%[SERVITO]%'
  ) x
$$;
