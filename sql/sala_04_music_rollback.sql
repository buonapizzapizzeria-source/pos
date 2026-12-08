-- رجوع sala_04. امسح الأغاني من الكاشير أو من لوحة Supabase الأول، وبعدين المساحة.
begin;
drop policy if exists sala_music_select on storage.objects;
drop policy if exists sala_music_insert on storage.objects;
drop policy if exists sala_music_delete on storage.objects;
commit;
-- المساحة نفسها (sala-music) تتمسح من لوحة Supabase: Storage ثم Delete bucket.
