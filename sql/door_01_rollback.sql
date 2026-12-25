-- رجوع door_01: يمسح الجدول والدوال الجديدة ويرجّع bp_push_sub زي ما كانت
begin;
create or replace function public.bp_push_sub(p_token text, p_endpoint text, p_p256dh text, p_auth text) returns boolean
language plpgsql security definer set search_path to 'public' as $$
declare oid_ integer;
begin
  if p_token is null or length(p_token) < 12 then return false; end if;
  if coalesce(p_endpoint,'') !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/'
     or length(p_endpoint) > 1000 or length(coalesce(p_p256dh,'')) not between 20 and 200 or length(coalesce(p_auth,'')) not between 8 and 100 then return false; end if;
  select id into oid_ from orders where track_token = p_token
    and (call_no is not null or notes ~ '\[SALA( [^\]]*)?\]')
    and created_at > now() - interval '18 hours' and coalesce(status,'') not in ('Completato','Annullato') limit 1;
  if oid_ is null then return false; end if;
  delete from bp_cust_push where created_at < now() - interval '1 day';
  if (select count(*) from bp_cust_push where order_id = oid_ and endpoint <> p_endpoint) >= 5 then return false; end if;
  insert into bp_cust_push(order_id, endpoint, p256dh, auth) values (oid_, p_endpoint, p_p256dh, p_auth)
    on conflict (order_id, endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, created_at = now();
  return true;
end $$;

drop function if exists public.bp_door_call(integer), public.bp_door_track(text), public.bp_door_reply(text, text);
drop table if exists public.order_door;
commit;
