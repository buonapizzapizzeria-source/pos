-- sala_04: أغاني تلفزيون الصالة (ترفعها من الموبايل). إضافة فقط: لا يمسح ولا يعدّل أي بيانات.
-- القوايم نفسها بتتحفظ في bp_sala_counter.cfg بالدوال الموجودة. الرجوع: sql/sala_04_music_rollback.sql
begin;

-- مساحة ملفات للصوت بس، أقصى 15MB للملف. «public» = التلفزيون (من غير دخول) يشغّل الملف برابطه.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sala-music', 'sala-music', true, 15728640, array['audio/mpeg','audio/mp4','audio/x-m4a','audio/aac','audio/ogg'])
on conflict (id) do nothing;

-- الرفع والعرض والمسح للموظفين بس.
create policy sala_music_select on storage.objects for select to authenticated
  using (bucket_id = 'sala-music' and public.bp_is_staff());
create policy sala_music_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'sala-music' and public.bp_is_staff());
create policy sala_music_delete on storage.objects for delete to authenticated
  using (bucket_id = 'sala-music' and public.bp_is_staff());

commit;
