-- sala_05: إضافة أوردر محفوظ لأوردرات المناسبة (رقم نداء) من جوه الأوردر. إضافة دالة فقط، لا يمسح ولا يعدّل بيانات وقت التنفيذ.
-- **لسه ما اتنفّذش: محتاج موافقة صاحب المحل.** الرجوع: drop function public.bp_sala_join(bigint);
create or replace function public.bp_sala_join(p_id bigint) returns integer
language plpgsql security definer set search_path = public as $$
declare c record; o record; n integer; i integer;
begin
  if not coalesce(public.bp_is_staff(), false) then raise exception 'solo staff'; end if;
  if p_id = 0 then return 0; end if;  -- فحص وجود الدالة من الكاشير
  select * into c from bp_sala_counter where id = 1 for update;
  select id, call_no into o from orders where id = p_id for update;
  if not found then return null; end if;
  if o.call_no is not null then return o.call_no; end if;
  n := c.last_no;
  for i in 1..c.max_no loop
    n := case when n >= c.max_no then 1 else n + 1 end;
    exit when not exists (select 1 from orders x where x.call_no = n
      and coalesce(x.status,'') not in ('Completato','Annullato') and x.created_at > now() - interval '18 hours');
  end loop;
  update bp_sala_counter set last_no = n where id = 1;
  update orders set call_no = n, notes = btrim(coalesce(notes,'') || ' [SALA]') where id = p_id;
  return n;
end $$;
revoke all on function public.bp_sala_join(bigint) from public, anon;
grant execute on function public.bp_sala_join(bigint) to authenticated;
