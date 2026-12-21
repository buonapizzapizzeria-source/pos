-- dest_coords_03 (بانتظار «نفّذ»): الزبون يحدد بيته بنفسه من صفحة التتبع (زي إرسال الموقع في واتساب)
-- ROLLBACK:  drop function if exists public.set_order_dest(text, double precision, double precision);
create or replace function public.set_order_dest(p_token text, p_lat double precision, p_lng double precision)
returns boolean language plpgsql security definer set search_path to 'public' as $f$
declare n int;
begin
  if p_token is null or length(p_token) < 12 then return false; end if;
  if p_lat is null or p_lng is null or p_lat not between -90 and 90 or p_lng not between -180 and 180 then return false; end if;
  update orders set dest_lat = p_lat, dest_lng = p_lng
   where track_token = p_token and status in ('Nuovo','In preparazione','Pronto','In consegna');
  get diagnostics n = row_count;
  return n > 0;
end $f$;
grant execute on function public.set_order_dest(text, double precision, double precision) to anon, authenticated;
