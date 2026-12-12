-- b38.173 · order.html: بصمة المنيو (بدل تنزيله كل 6 ثواني) وحماية السعر وقت الإرسال.
-- إضافة فقط: create_online_order و get_online_menu زي ما هما.

create or replace function public.get_menu_version()
returns text language sql security definer set search_path to 'public' as $$
  select md5((public.get_online_menu()::jsonb - 'now')::text
             || coalesce((select (data->'notes')::text from extras_config where id = 4), ''));
$$;

-- غلاف حوالين create_online_order: لو الإجمالي اللي السيرفر حسبه أكبر من اللي الزبون شافه،
-- يرمي PRICE_CHANGED فالأوردر كله يترجع (نفس الـtransaction، والإشعارات كمان).
create or replace function public.create_online_order_checked(
  p_name text, p_phone text, p_type text, p_address text, p_time text, p_notes text, p_items jsonb, p_total numeric)
returns json language plpgsql security definer set search_path to 'public' as $$
declare r json; t numeric;
begin
  r := public.create_online_order(p_name, p_phone, p_type, p_address, p_time, p_notes, p_items);
  select total into t from orders where id = (r->>'id')::bigint;
  if p_total is null or t > p_total + 0.01 then
    raise exception 'PRICE_CHANGED';
  end if;
  return r;
end $$;

revoke all on function public.get_menu_version() from public;
revoke all on function public.create_online_order_checked(text,text,text,text,text,text,jsonb,numeric) from public;
grant execute on function public.get_menu_version() to anon, authenticated, service_role;
grant execute on function public.create_online_order_checked(text,text,text,text,text,text,jsonb,numeric) to anon, authenticated, service_role;
