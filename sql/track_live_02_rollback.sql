-- ROLLBACK لـ track_live_02 (يرجّع نسخة b38.277) · الزبون يشوف السواق/المدير + عنوانه على الخريطة. يضيف حقلين للـ RPC العامة فقط.
-- 'dest'    = عنوان الطلب (لصاحب الرابط بس، وبس لما الطلب «In consegna»)
-- 'live_on' = مفتاح تشغيل/إيقاف (shop_settings.data.features.live_track، الافتراضي شغال)
create or replace function public.get_order_tracking(p_token text)
returns json language sql security definer set search_path to 'public' as $f$
select json_build_object(
 'id', o.id, 'status', o.status, 'order_type', o.order_type,
 'first_name', split_part(coalesce(o.customer_name,''), ' ', 1),
 'created_at', o.created_at, 'updated_at', to_jsonb(o)->>'updated_at',
 'pickup_time', substring(coalesce(o.notes,'') from '\[⏰ ([0-2][0-9]:[0-5][0-9])\]'),
 'total', o.total,
 'pending', coalesce((to_jsonb(o)->>'online_pending')::boolean, false),
 'items', coalesce((select json_agg(json_build_object('name', i.product_name,'qty', i.quantity,'size', i.size) order by i.id) from order_items i where i.order_id = o.id), '[]'::json),
 'live_on', coalesce((select (s.data->'features'->>'live_track')::boolean from shop_settings s where s.id='main'), true),
 'dest', case when o.status='In consegna' then nullif(o.address,'') end,
 'driver', (
   select json_build_object('lat', d.lat, 'lng', d.lng, 'at', d.updated_at)
   from driver_locations d
   where o.status='In consegna' and d.active and d.lat is not null and d.lng is not null
     and d.updated_at > now() - interval '3 minutes'
     and ( lower(d.email) = lower(coalesce((select e.by_email from order_events e where e.order_id=o.id and e.to_status='In consegna' order by e.at desc limit 1),''))
        or (select count(*) from driver_locations x where x.active and x.updated_at > now() - interval '3 minutes') = 1 )
   limit 1)
) from orders o where o.track_token = p_token and length(p_token) >= 12 limit 1;
$f$;
