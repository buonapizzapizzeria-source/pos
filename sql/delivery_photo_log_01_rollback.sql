-- rollback لـdelivery_photo_log_01.sql. الصور نفسها بتتمسح من Dashboard ← Storage ← delivery-photos (SQL مش بيمسح الملفات الفعلية).
begin;
drop policy if exists dpl_select on public.delivery_photo_log;
drop policy if exists dpl_insert on public.delivery_photo_log;
drop policy if exists dpl_update on public.delivery_photo_log;
drop policy if exists dpl_delete on public.delivery_photo_log;
drop table if exists public.delivery_photo_log;
drop policy if exists delivery_photos_select on storage.objects;
drop policy if exists delivery_photos_insert on storage.objects;
drop policy if exists delivery_photos_delete on storage.objects;
commit;
