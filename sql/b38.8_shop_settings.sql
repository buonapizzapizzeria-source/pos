-- =========================================================
-- b38.8 · shop_settings: إعدادات المحل المشتركة بين الأجهزة
-- نفّذه كله مرة واحدة في: Supabase → SQL Editor → Run (آمن لو اتنفّذ تاني)
--
-- القواعد (نفس نهج SUPABASE.md):
--   • القراءة: anon و authenticated (صف 'main' بس). مفيش أسرار في الجدول:
--     backend و secrets (مفاتيح Gemini/Maps والـPIN) عمرها ما بتترفع.
--   • الكتابة (insert/update): الموظف الداخل بس، عن طريق public.bp_is_staff().
--   • مفيش delete لحد، ومفيش أي كتابة لـanon.
-- =========================================================

-- 0) فحص: الدالة لازم تكون موجودة (D35: DEFINER و search_path ثابت). لو الاستعلام ده رجّع صفر صفوف، وقّف وقولّي.
-- select proname, prosecdef from pg_proc where proname = 'bp_is_staff' and pronamespace = 'public'::regnamespace;

create table if not exists public.shop_settings (
  id          text primary key default 'main' check (id = 'main'),
  data        jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  updated_at  timestamptz not null default now(),
  updated_by  uuid default auth.uid()
);

-- لو الجدول كان موجود من النسخة القديمة من غير العمود ده
alter table public.shop_settings add column if not exists updated_by uuid default auth.uid();

create or replace function public.shop_settings_touch()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

drop trigger if exists trg_shop_settings_touch on public.shop_settings;
create trigger trg_shop_settings_touch
  before insert or update on public.shop_settings
  for each row execute function public.shop_settings_touch();

insert into public.shop_settings (id, data)
values ('main', '{}'::jsonb)
on conflict (id) do nothing;

alter table public.shop_settings enable row level security;

-- شيل أي سياسات قديمة (منها نسخة القالب القديمة اللي كانت بتسمح لـanon يكتب)
drop policy if exists "shop_settings_select" on public.shop_settings;
drop policy if exists "shop_settings_insert" on public.shop_settings;
drop policy if exists "shop_settings_update" on public.shop_settings;
drop policy if exists "shop_settings_read"   on public.shop_settings;
drop policy if exists "shop_settings_staff_insert" on public.shop_settings;
drop policy if exists "shop_settings_staff_update" on public.shop_settings;

create policy "shop_settings_read" on public.shop_settings
  for select to anon, authenticated
  using (id = 'main');

create policy "shop_settings_staff_insert" on public.shop_settings
  for insert to authenticated
  with check (id = 'main' and public.bp_is_staff());

create policy "shop_settings_staff_update" on public.shop_settings
  for update to authenticated
  using (id = 'main' and public.bp_is_staff())
  with check (id = 'main' and public.bp_is_staff());

revoke all on public.shop_settings from anon, authenticated;
grant select on public.shop_settings to anon;
grant select, insert, update on public.shop_settings to authenticated;

-- تحقق بعد التنفيذ:
-- 1) صف واحد:            select id, updated_at, updated_by from public.shop_settings;
-- 2) السياسات التلاتة:     select policyname, roles, cmd, permissive from pg_policies where tablename = 'shop_settings';
-- 3) anon ما يكتبش:       الكاشير من غير دخول → «⚠️ محفوظ على الجهاز بس»، وبعد الدخول → «☁️ اتزامن».
