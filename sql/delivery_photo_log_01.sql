-- لوج صور تطبيقات التوصيل (Deliveroo / Just Eat / Glovo) · b38.334. من SQL Editor: الصق الملف كله ثم Run.
-- كله داخل transaction وآمن لو اتشغّل تاني. مفيش أي مسح أو تعديل على بيانات موجودة.
begin;
set local lock_timeout = '5s';

create table if not exists public.delivery_photo_log (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  device text not null default '',
  user_email text not null default '',
  platform text not null default '',
  platform_order_no text not null default '',
  platform_total numeric,
  image_path text check (image_path is null or (char_length(image_path) <= 200 and image_path ~ '^d/[a-z0-9-]+\.(webp|jpg)$')),
  ai_result jsonb,
  final jsonb,
  order_id text,
  status text not null default 'analyzed',
  expires_at timestamptz not null default (now() + interval '7 days')
);
create index if not exists delivery_photo_log_created_idx on public.delivery_photo_log (created_at desc);
alter table public.delivery_photo_log enable row level security;

-- المالك يشوف الكل، وكل واحد يشوف بتوعه بس
drop policy if exists dpl_select on public.delivery_photo_log;
drop policy if exists dpl_insert on public.delivery_photo_log;
drop policy if exists dpl_update on public.delivery_photo_log;
drop policy if exists dpl_delete on public.delivery_photo_log;
create policy dpl_select on public.delivery_photo_log for select to authenticated
  using ((select public.bp_is_owner()) or created_by = (select auth.uid()));
create policy dpl_insert on public.delivery_photo_log for insert to authenticated
  with check ((select public.bp_role()) in ('manager','cashier') and created_by = (select auth.uid()));
create policy dpl_update on public.delivery_photo_log for update to authenticated
  using ((select public.bp_is_owner()) or created_by = (select auth.uid()))
  with check ((select public.bp_is_owner()) or created_by = (select auth.uid()));
create policy dpl_delete on public.delivery_photo_log for delete to authenticated
  using ((select public.bp_is_owner()) or created_by = (select auth.uid()));

-- bucket خاص، حد أقصى 400KB للملف، WebP/JPEG بس
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('delivery-photos', 'delivery-photos', false, 409600, array['image/webp','image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = 409600, allowed_mime_types = array['image/webp','image/jpeg'];

drop policy if exists delivery_photos_select on storage.objects;
drop policy if exists delivery_photos_insert on storage.objects;
drop policy if exists delivery_photos_delete on storage.objects;
create policy delivery_photos_select on storage.objects for select to authenticated
  using (bucket_id = 'delivery-photos' and ((select public.bp_is_owner()) or owner = (select auth.uid())));
create policy delivery_photos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'delivery-photos' and (select public.bp_role()) in ('manager','cashier'));
create policy delivery_photos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'delivery-photos' and ((select public.bp_is_owner()) or owner = (select auth.uid())));
commit;
