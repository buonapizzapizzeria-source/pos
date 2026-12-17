-- رجوع past_01.sql · مفيش داتا بتتمسح
drop policy if exists bpd_past on public.orders;
drop policy if exists bpd_past on public.order_items;
drop policy if exists bpd_past on public.order_events;
drop policy if exists bpd_past on public.shift_handovers;
drop trigger if exists bp_past_stamp on public.orders;
drop function if exists bp_private.past_stamp();
do $$
declare r record;
begin
  for r in select def from bp_private.fn_backup where fn in ('public.bp_my_perms()','public.bp_vault_perms_set(text,jsonb)') loop execute r.def; end loop;
end $$;
delete from bp_private.fn_backup where fn in ('public.bp_my_perms()','public.bp_vault_perms_set(text,jsonb)');
drop function if exists public.bp_customer_history(text);
drop function if exists public.bp_day_rank(timestamptz,timestamptz);
drop function if exists public.bp_last_handover();
drop function if exists public.bp_sees_past();
drop function if exists public.bp_day_cut();
