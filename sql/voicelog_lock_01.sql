-- b38.521 · سجل الصوت: المالك يشوف الكل، وكل موظف يشوف سطوره بس (زي الصور والمكالمات)
-- صلاحيات بس. مفيش سطر بيتعدّل أو يتمسح. user_email = «البريد · الدور» زي ما البرنامج بيكتبه.
begin;
drop policy if exists vl_staff on public.voice_log;
drop policy if exists vl_own on public.voice_log;
create policy vl_own on public.voice_log for all to authenticated
  using ((select public.bp_role()) = any (array['manager','cashier'])
    and ((select public.bp_is_owner()) or lower(split_part(coalesce(user_email, ''), ' ', 1)) = lower((select auth.jwt()->>'email'))))
  with check ((select public.bp_role()) = any (array['manager','cashier'])
    and ((select public.bp_is_owner()) or lower(split_part(coalesce(user_email, ''), ' ', 1)) = lower((select auth.jwt()->>'email'))));
commit;
