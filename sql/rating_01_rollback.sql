-- رجوع rating_01: الصفحة بترجع لوحدها للطريقة القديمة. عمود areas بيفضل عشان ما نضيّعش تقييمات اتسجلت.
begin;
drop function if exists public.submit_feedback_areas(text,integer,text,jsonb);
drop function if exists public.get_rate_page(text);
commit;
notify pgrst, 'reload schema';
-- لو عايز تمسح العمود كمان (بيمسح تفاصيل الأقسام نهائي):  alter table public.feedback drop column if exists areas;
