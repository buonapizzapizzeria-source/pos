-- رجوع onlineeta_01
begin;
drop function if exists public.get_online_eta();
delete from public.bp36_data where key = 'prt_eta';
commit;
