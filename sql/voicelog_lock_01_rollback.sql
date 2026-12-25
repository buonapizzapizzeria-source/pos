-- رجوع voicelog_lock_01: كل مدير وكاشير يشوف كل السجل زي الأول
begin;
drop policy if exists vl_own on public.voice_log;
drop policy if exists vl_staff on public.voice_log;
create policy vl_staff on public.voice_log for all to authenticated
  using ((select public.bp_role()) = any (array['manager','cashier']))
  with check ((select public.bp_role()) = any (array['manager','cashier']));
commit;
