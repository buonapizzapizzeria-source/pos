-- رجوع trip_01: بيشيل الأرقام والأوقات اللي اتسجلت بعده بس
begin;
drop trigger if exists trg_zz_bp_trip on public.orders;
drop function if exists public.bp_trip_stamp();
drop index if exists public.orders_trip_no_idx;
alter table public.orders drop column if exists trip_no, drop column if exists out_at, drop column if exists done_at;
drop sequence if exists public.bp_trip_seq;
commit;
