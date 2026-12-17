-- أوردرات الأيام اللي فاتت (مرحلة 6) · الرجوع: past_01_rollback.sql · بعد perms_01.sql
-- من غير صلاحية «past»: يوم العمل الحالي + الحجوزات الجاية + المفتوح + غير المدفوع.
-- الافتراضي: المدير والمحاسب يشوفوا · الكاشير والمطبخ والسواق لأ · المالك دايمًا.

insert into bp_private.fn_backup(fn, def)
select x, pg_get_functiondef(x::regprocedure) from unnest(array['public.bp_my_perms()','public.bp_vault_perms_set(text,jsonb)']) x
on conflict (fn) do nothing;

-- بداية اليوم: 05:00 بتوقيت روما، أو آخر تقفيل خزنة بعدها
create or replace function public.bp_day_cut() returns timestamptz
language sql stable security definer set search_path = '' as $$
  with b as (select (date_trunc('day', (now() at time zone 'Europe/Rome') - interval '5 hours') + interval '5 hours') at time zone 'Europe/Rome' as t)
  select greatest(b.t, coalesce((
    select max(least((c.data->'closed'->>'at')::timestamptz, now())) from public.cash_days c
    where c.day::text >= to_char(b.t at time zone 'Europe/Rome','YYYY-MM-DD') and jsonb_typeof(c.data->'closed') = 'object'), b.t))
  from b
$$;

create or replace function public.bp_sees_past() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.bp_perm('past','view'), public.bp_role() in ('manager','viewer'), false)
$$;

create or replace function public.bp_last_handover() returns bigint
language sql stable security definer set search_path = '' as $$
  select h.id from public.shift_handovers h
  where h.voids_id is null and not exists(select 1 from public.shift_handovers v where v.voids_id = h.id)
  order by h.created_at desc limit 1
$$;

-- أوردر يتسجل متأخر (أوفلاين) يفضل ظاهر للي سجله: ختم وقت الوصول
create or replace function bp_private.past_stamp() returns trigger
language plpgsql set search_path = '' as $$ begin new.updated_at := now(); return new; end $$;
create trigger bp_past_stamp before insert on public.orders for each row execute function bp_private.past_stamp();

create policy bpd_past on public.orders as restrictive for select to authenticated using (
  (select public.bp_sees_past())
  or created_at >= (select public.bp_day_cut())
  or updated_at >= (select public.bp_day_cut())
  or paid_at >= (select public.bp_day_cut())
  or (is_scheduled and scheduled_at >= (select public.bp_day_cut()))
  or coalesce(status,'') not in ('Completato','Annullato')
  or (payment_method = 'Da pagare' and coalesce(status,'') <> 'Annullato')
);
create policy bpd_past on public.order_items as restrictive for select to authenticated
  using ((select public.bp_sees_past()) or exists(select 1 from public.orders o where o.id = order_items.order_id));
create policy bpd_past on public.order_events as restrictive for select to authenticated
  using ((select public.bp_sees_past()) or exists(select 1 from public.orders o where o.id = order_events.order_id));
create policy bpd_past on public.shift_handovers as restrictive for select to authenticated using (
  (select public.bp_sees_past()) or created_at >= (select public.bp_day_cut())
  or id = (select public.bp_last_handover()) or voids_id is not null);

-- تاريخ الزبون: بالرقم الكامل، آخر N أوردرات (3)، من غير أي إجمالي للمحل، وبيتسجل في السجل
create or replace function public.bp_customer_history(p_phone text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare k text := public.bp_phone_key(p_phone); n int; r jsonb;
begin
  if coalesce(public.bp_role(),'') not in ('manager','cashier') or public.bp_perm('orders','view') is false then
    raise exception 'NOT_ALLOWED' using errcode = '42501'; end if;
  if length(k) < 8 then return '[]'::jsonb; end if;
  n := coalesce((select (perms->'hist'->>'n')::int from bp_private.perms where email = lower(auth.jwt()->>'email')), 3);
  n := greatest(0, least(n, 20));
  select coalesce(jsonb_agg(x.j order by x.created_at desc), '[]'::jsonb) into r from (
    select o.created_at, jsonb_build_object('order', to_jsonb(o) - 'track_token',
      'items', coalesce((select jsonb_agg(to_jsonb(i) order by i.id) from public.order_items i where i.order_id = o.id), '[]'::jsonb)) j
    from public.orders o where public.bp_phone_key(o.phone) = k and coalesce(o.status,'') <> 'Annullato'
    order by o.created_at desc limit n) x;
  if r <> '[]'::jsonb and not public.bp_sees_past() then
    insert into bp_private.audit(email, session_id, tbl, op, row_key, label)
    values (lower(auth.jwt()->>'email'), auth.jwt()->>'session_id', 'orders', 'HIST', k, '…' || right(k, 4));
  end if;
  return r;
end $$;

-- ترقيم أوردرات اليوم: أرقام وأوقات بس، علشان الرقم ما يتكررش بعد التقفيل
create or replace function public.bp_day_rank(p_from timestamptz, p_to timestamptz)
returns table(id bigint, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select o.id::bigint, o.created_at from public.orders o
  where public.bp_is_staff() and p_to - p_from <= interval '2 days' and o.created_at >= greatest(p_from, now() - interval '3 days') and o.created_at < p_to
  order by o.created_at, o.id limit 2000
$$;

create or replace function public.bp_my_perms() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('owner', public.bp_is_owner(),
    'totals', coalesce(public.bp_perm('totals','view'), false),
    'past', public.bp_sees_past(), 'cut', public.bp_day_cut(),
    'perms', coalesce((select perms from bp_private.perms where email = lower(auth.jwt()->>'email')), '{}'::jsonb))
$$;

-- المفاتيح الجديدة: past (الأيام اللي فاتت) · hist (عدد تاريخ الزبون) · blind (عد أعمى)
do $$
declare d text;
begin
  d := pg_get_functiondef('public.bp_vault_perms_set(text,jsonb)'::regprocedure);
  if position($s$'settings','totals')$s$ in d) = 0 then raise exception 'perms_set changed'; end if;
  execute replace(d, $s$'settings','totals')$s$, $s$'settings','totals','past','hist','blind')$s$);
end $$;

revoke all on function public.bp_day_cut(), public.bp_sees_past(), public.bp_last_handover(), public.bp_customer_history(text), public.bp_day_rank(timestamptz,timestamptz) from public, anon;
grant execute on function public.bp_day_cut(), public.bp_sees_past(), public.bp_last_handover(), public.bp_customer_history(text), public.bp_day_rank(timestamptz,timestamptz) to authenticated;
