-- voucher_fix_01 · 25/12/2026 · كود الخصم على أوردر موجود (voucher_apply)
-- المشكلة: voucher_apply بتشتغل من غير search_path، والـtrigger القديم bp_guard_due بينده staff_profiles من غير اسم المخطط، فالعملية بتترفض كلها.
-- الحل: مسار ثابت للدالة القديمة. مفيش بيانات بتتغيّر ولا منطق. الرجوع: voucher_fix_01_rollback.sql
alter function public.bp_guard_due() set search_path to 'public';
