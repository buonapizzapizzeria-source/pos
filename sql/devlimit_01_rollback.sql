-- رجوع devlimit_01.sql · الحدود المحفوظة بس هي اللي بتتمسح
drop trigger if exists bp_session_limit on auth.sessions;
drop function if exists public.bp_vault_devlimit_set(text,int);
drop function if exists public.bp_vault_devlimit_get(text);
drop function if exists bp_private.session_limit();
drop function if exists bp_private.trim_sessions(uuid,int,uuid);
drop table if exists bp_private.dev_limit;
