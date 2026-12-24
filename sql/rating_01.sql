-- rating_01 · تقييم بالأقسام (بيتزا، بطاطس، توصيل…) من صفحة rate.html
-- بيضيف: عمود feedback.areas + دالتين للزبون. ما بيغيّرش ولا دالة موجودة ولا أي تقييم قديم.
begin;
alter table public.feedback add column if not exists areas jsonb;

-- الأوردر بتاع اللينك + أوردرات نفس الزبون (نفس الرقم ونفس الاسم الأول) المكتملة آخر 60 يوم، حد أقصى 5.
-- الأوردرات التانية بترجع بعلامة «لينك~رقم» مش بلينكها الأصلي، ومن غير عنوان ولا رقم تليفون ولا مبلغ.
create or replace function public.get_rate_page(p_token text) returns jsonb
language sql stable security definer set search_path to 'public' as $$
with me as (
  select id, phone, lower(split_part(trim(coalesce(customer_name,'')),' ',1)) nm, split_part(trim(coalesce(customer_name,'')),' ',1) fn
  from orders where track_token = p_token and length(coalesce(p_token,'')) >= 12 limit 1
), l as (
  select o.id, o.created_at, o.order_type, true mine from orders o join me on o.id = me.id
  union all
  (select o.id, o.created_at, o.order_type, false from orders o join me on o.id <> me.id
    where length(bp_phone_key(me.phone)) >= 8 and me.nm <> '' and bp_phone_key(o.phone) = bp_phone_key(me.phone)
      and lower(split_part(trim(coalesce(o.customer_name,'')),' ',1)) = me.nm
      and o.status = 'Completato' and o.created_at > now() - interval '60 days'
    order by o.created_at desc limit 4)
)
select case when exists (select 1 from me) then jsonb_build_object('first_name', (select fn from me), 'orders', (
  select jsonb_agg(jsonb_build_object(
    't', case when l.mine then p_token else p_token || '~' || l.id end, 'at', l.created_at, 'type', l.order_type,
    'items', coalesce((select jsonb_agg(jsonb_build_object('name', i.product_name, 'qty', i.quantity, 'size', i.size,
        'cat', (select m.category from menu m where lower(trim(m.name)) = lower(trim(regexp_replace(i.product_name, '\s*\(.*$', ''))) limit 1)) order by i.id)
      from order_items i where i.order_id = l.id), '[]'::jsonb),
    'rating', f.rating, 'comment', f.comment, 'areas', f.areas) order by l.created_at desc)
  from l left join feedback f on f.order_id = l.id)) end
$$;

create or replace function public.submit_feedback_areas(p_token text, p_rating integer, p_comment text, p_areas jsonb) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare base text := split_part(coalesce(p_token,''), '~', 1); oid text := split_part(coalesce(p_token,''), '~', 2); me record; o record; a jsonb := '{}'::jsonb; k text; v jsonb; r numeric; t jsonb;
begin
  if length(base) < 12 then raise exception 'BAD_TOKEN'; end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then raise exception 'BAD_RATING'; end if;
  select id, customer_name, phone into me from orders where track_token = base limit 1;
  if not found then raise exception 'BAD_TOKEN'; end if;
  if oid = '' then o := me;
  else
    if oid !~ '^\d{1,9}$' or length(bp_phone_key(me.phone)) < 8 or trim(coalesce(me.customer_name,'')) = '' then raise exception 'BAD_TOKEN'; end if;
    select id, customer_name, phone into o from orders where id = oid::int and bp_phone_key(phone) = bp_phone_key(me.phone)
      and lower(split_part(trim(coalesce(customer_name,'')),' ',1)) = lower(split_part(trim(me.customer_name),' ',1))
      and status = 'Completato' and created_at > now() - interval '61 days';
    if not found then raise exception 'BAD_TOKEN'; end if;
  end if;
  -- الأقسام المعروفة بس، ودرجة صحيحة بس، وكلام قصير بس
  if jsonb_typeof(p_areas) = 'object' then
    foreach k in array array['pizza','maxi','calzoni','kebab','fritti','dolci','bibite','consegna','servizio','menu','prezzo','nps'] loop
      v := p_areas->k;
      if jsonb_typeof(v) = 'object' and jsonb_typeof(v->'r') = 'number' then
        r := (v->>'r')::numeric;
        if r = trunc(r) and r between (case when k = 'nps' then 0 else 1 end) and (case when k = 'nps' then 10 else 5 end) then
          t := '[]'::jsonb;
          if k <> 'nps' and jsonb_typeof(v->'t') = 'array' then
            select coalesce(jsonb_agg(left(x #>> '{}', 60)), '[]'::jsonb) into t from (select x from jsonb_array_elements(v->'t') x where jsonb_typeof(x) = 'string' limit 8) z;
          end if;
          a := a || jsonb_build_object(k, jsonb_build_object('r', r::int, 't', t));
        end if;
      end if;
    end loop;
  end if;
  insert into feedback (order_id, rating, comment, customer_name, phone, areas)
  values (o.id, p_rating, left(trim(coalesce(p_comment,'')), 500), o.customer_name, o.phone, a)
  on conflict (order_id) do update set rating = excluded.rating, comment = excluded.comment, areas = excluded.areas,
    handled = coalesce(feedback.handled, false) and feedback.rating = excluded.rating and coalesce(feedback.comment,'') = excluded.comment and coalesce(feedback.areas,'{}'::jsonb) = excluded.areas;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.get_rate_page(text) from public;
revoke all on function public.submit_feedback_areas(text,integer,text,jsonb) from public;
grant execute on function public.get_rate_page(text) to anon, authenticated, service_role;
grant execute on function public.submit_feedback_areas(text,integer,text,jsonb) to anon, authenticated, service_role;
commit;
notify pgrst, 'reload schema';
