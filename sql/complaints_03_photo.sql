-- الشكاوى · المرحلة 3: صورة الشكوى (b38.22). على مشروع المحل، من SQL Editor: الصق الملف كله ثم Run.
-- كله داخل transaction وآمن لو اتشغّل تاني. مفيش أي مسح أو تعديل على بيانات موجودة.
begin;
set local lock_timeout = '5s';

-- 1) مسار الصورة داخل الـbucket، أو رابط https خارجي
alter table public.customer_complaints add column if not exists photo_url text
  check (photo_url is null or (char_length(photo_url) <= 600
         and (photo_url ~ '^c/[a-z0-9-]+\.(webp|jpg)$' or photo_url ~ '^https://')));

-- 2) bucket خاص (مش عام)، حد أقصى 200KB للملف، WebP/JPEG بس
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('reclami-photos', 'reclami-photos', false, 204800, array['image/webp','image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = 204800,
  allowed_mime_types = array['image/webp','image/jpeg'];

-- 3) الصور: المدير والكاشير بس (رفع، عرض، مسح). مفيش anon ومفيش تعديل ملف.
drop policy if exists reclami_photos_select on storage.objects;
drop policy if exists reclami_photos_insert on storage.objects;
drop policy if exists reclami_photos_delete on storage.objects;
create policy reclami_photos_select on storage.objects for select to authenticated
  using (bucket_id = 'reclami-photos' and public.bp_role() in ('manager','cashier'));
create policy reclami_photos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'reclami-photos' and public.bp_role() in ('manager','cashier'));
create policy reclami_photos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'reclami-photos' and public.bp_role() in ('manager','cashier'));

-- 4) جديد: حذف الشكوى نفسها للمدير فقط (قبل كده مكانش مسموح لحد)
grant delete on public.customer_complaints to authenticated;
drop policy if exists cc_delete on public.customer_complaints;
create policy cc_delete on public.customer_complaints for delete to authenticated
  using (public.bp_role() = 'manager');

commit;

-- تحقق (المتوقع: col=1 · bucket_private=true · storage_policies=3 · delete_policy=1)
select (select count(*) from information_schema.columns where table_schema='public' and table_name='customer_complaints' and column_name='photo_url') as col,
       (select not public from storage.buckets where id='reclami-photos') as bucket_private,
       (select count(*) from pg_policies where schemaname='storage' and policyname like 'reclami_photos_%') as storage_policies,
       (select count(*) from pg_policies where schemaname='public' and tablename='customer_complaints' and policyname='cc_delete') as delete_policy;

-- الرجوع (لو احتجت):
-- begin;
-- drop policy if exists cc_delete on public.customer_complaints;
-- revoke delete on public.customer_complaints from authenticated;
-- drop policy if exists reclami_photos_select on storage.objects;
-- drop policy if exists reclami_photos_insert on storage.objects;
-- drop policy if exists reclami_photos_delete on storage.objects;
-- alter table public.customer_complaints drop column if exists photo_url;
-- commit;
-- (الـbucket وملفاته يتمسحوا من Dashboard ← Storage.)
