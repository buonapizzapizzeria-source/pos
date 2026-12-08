-- sala_02: إعدادات الصالة المشتركة بين الأجهزة (زرار وضع المناسبة الموحّد، ولاحقًا منيو المناسبة). إضافة فقط.
-- كمان: دوال الشاشة والتتبع بترجّع رقم الترابيزة، والمتقدّم ([SERVITO]) بيختفي من التلفزيون.
-- الرجوع: drop function bp_sala_cfg(); drop function bp_sala_set_cfg(jsonb); alter table bp_sala_counter drop column cfg;
alter table public.bp_sala_counter add column if not exists cfg jsonb not null default '{}'::jsonb;

-- القراءة مفتوحة (التلفزيون من غير دخول): مفيهاش بيانات زباين.
create or replace function public.bp_sala_cfg() returns jsonb
language sql stable security definer set search_path = public as $$
  select cfg from bp_sala_counter where id = 1
$$;

-- التعديل للموظفين بس. وقت التشغيل بيتسجّل من السيرفر.
create or replace function public.bp_sala_set_cfg(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  if not coalesce(public.bp_is_staff(), false) then raise exception 'solo staff'; end if;
  if jsonb_typeof(p) is distinct from 'object' or length(p::text) > 20000 then raise exception 'cfg non valida'; end if;
  update bp_sala_counter set cfg = cfg || p || case when p ? 'on' then jsonb_build_object('at', now()) else '{}'::jsonb end
   where id = 1 returning cfg into r;
  return r;
end $$;

revoke all on function public.bp_sala_set_cfg(jsonb) from public, anon;
grant execute on function public.bp_sala_set_cfg(jsonb) to authenticated;
grant execute on function public.bp_sala_cfg() to anon, authenticated;

create or replace function public.bp_sala_board() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(x order by x.id), '[]'::json) from (
    select o.id,
      coalesce(o.call_no::text, substring(o.notes from '\[SALA ([A-Z][0-9]+)\]')) as n,
      o.table_no as tbl, o.status as st, o.call_count as calls,
      case when o.called_at is null then null else floor(extract(epoch from now() - o.called_at))::int end as ago,
      o.sala_group as grp,
      (select coalesce(json_agg(json_build_object('q', i.quantity, 'n', i.product_name, 's', i.size) order by i.id), '[]'::json)
         from order_items i where i.order_id = o.id and coalesce(i.size,'') <> 'Servizio') as items
    from orders o
    where (o.call_no is not null or o.notes ~ '\[SALA [A-Z][0-9]+\]')
      and o.created_at > now() - interval '18 hours'
      and coalesce(o.status,'') not in ('Completato','Annullato')
      and coalesce(o.notes,'') not like '%[SERVITO]%'
  ) x
$$;

create or replace function public.bp_sala_track(p_token text) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('n', coalesce(o.call_no::text, substring(o.notes from '\[SALA ([A-Z][0-9]+)\]')),
                           'tbl', o.table_no, 'paid', coalesce(o.notes,'') like '%PAGATO]%')
  from orders o
  where o.track_token = p_token and length(p_token) >= 12
    and (o.call_no is not null or o.notes ~ '\[SALA [A-Z][0-9]+\]')
  limit 1
$$;
