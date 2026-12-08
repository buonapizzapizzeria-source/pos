-- sala_02: إعدادات الصالة المشتركة بين الأجهزة (زرار وضع المناسبة الموحّد، ولاحقًا منيو المناسبة). إضافة فقط.
-- الرجوع: drop function bp_sala_cfg(); drop function bp_sala_set_cfg(jsonb); alter table bp_sala_counter drop column cfg;
alter table public.bp_sala_counter add column if not exists cfg jsonb not null default '{}'::jsonb;

-- القراءة مفتوحة (التلفزيون من غير دخول): مفيهاش بيانات زباين.
create or replace function public.bp_sala_cfg() returns jsonb
language sql stable security definer set search_path = public as $$
  select cfg from bp_sala_counter where id = 1
$$;

-- التعديل للموظفين بس. وقت التشغيل بيتسجّل من السيرفر.
create or replace function public.bp_sala_set_cfg(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  if not coalesce(public.bp_is_staff(), false) then raise exception 'solo staff'; end if;
  if jsonb_typeof(p) is distinct from 'object' or length(p::text) > 20000 then raise exception 'cfg non valida'; end if;
  update bp_sala_counter set cfg = cfg || p || case when p ? 'on' then jsonb_build_object('at', now()) else '{}'::jsonb end
   where id = 1 returning cfg into r;
  return r;
end $$;

revoke all on function public.bp_sala_set_cfg(jsonb) from public, anon;
grant execute on function public.bp_sala_set_cfg(jsonb) to authenticated;
grant execute on function public.bp_sala_cfg() to anon, authenticated;
