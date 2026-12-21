-- dest_coords_01 (اتنفّذ): أعمدة orders.dest_lat/dest_lng + 'dest_ll' في get_order_tracking. الرجوع: dest_coords_01_rollback.sql
alter table public.orders add column if not exists dest_lat double precision, add column if not exists dest_lng double precision;
-- + create or replace get_order_tracking (الدالة الكاملة في قاعدة البيانات)
