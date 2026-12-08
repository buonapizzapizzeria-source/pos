-- رجوع sala_01. بيشيل المضاف بس (أرقام النداء بتضيع، الطلبات نفسها زي ما هي).
begin;
drop trigger if exists trg_bp_sala_assign on public.orders;
drop trigger if exists trg_bp_sala_called on public.orders;
drop function if exists public.bp_sala_assign();
drop function if exists public.bp_sala_called();
drop function if exists public.bp_sala_board();
drop function if exists public.bp_sala_track(text);
drop function if exists public.bp_sala_set_max(integer);
drop table if exists public.bp_sala_counter;
alter table public.orders drop column if exists call_no, drop column if exists called_at, drop column if exists call_count, drop column if exists sala_group;
commit;
