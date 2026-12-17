-- callsecret_02 · يتنفذ بعد ما كل الماكرو يبعت بالجديد (بموافقة صاحب المحل): الجديد يبقى الأساسي والقديم يبطل.
update public.bp_hooks set value = (select value from public.bp_hooks where key = 'call_secret_next')
 where key = 'call_secret' and exists (select 1 from public.bp_hooks where key = 'call_secret_next' and length(value) >= 20);
drop trigger if exists bp_call_seen on public.incoming_calls;
drop function if exists bp_private.call_seen();
create or replace function public.bp_call_secret_ok() returns boolean
language sql stable security definer set search_path to 'public' as
$$ select exists(select 1 from public.bp_hooks where key='call_secret' and length(value)>=20
     and value = nullif(current_setting('request.headers', true),'')::json->>'x-call-secret') $$;
delete from public.bp_hooks where key = 'call_secret_next' or key like 'seen\_%';
