-- callsecret_01 · تغيير سر المكالمات من غير ما الماكرو يقف: القديم والجديد (call_secret_next) شغالين مع بعض.
-- السر الجديد بيتولّد جوه القاعدة. صاحب المحل يقراه من SQL Editor:
--   select value from public.bp_hooks where key = 'call_secret_next';
-- ومين لسه بيبعت بالقديم:
--   select key, value from public.bp_hooks where key like 'seen\_%' order by key;
insert into public.bp_hooks(key, value)
values ('call_secret_next', substr(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 1, 48))
on conflict (key) do nothing;

create or replace function public.bp_call_secret_ok() returns boolean
language sql stable security definer set search_path to 'public' as
$$ select exists(select 1 from public.bp_hooks where key in ('call_secret','call_secret_next') and length(value)>=20
     and value = nullif(current_setting('request.headers', true),'')::json->>'x-call-secret') $$;

-- يسجّل آخر مرة كل نوع ماكرو بعت بالقديم أو الجديد؛ أي خطأ فيه ما يوقفش تسجيل المكالمة
create or replace function bp_private.call_seen() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v text; k text;
begin
  v := nullif(current_setting('request.headers', true), '')::json ->> 'x-call-secret';
  if v is null then return null; end if;
  select h.key into k from public.bp_hooks h where h.key in ('call_secret','call_secret_next') and h.value = v;
  if k is not null then
    insert into public.bp_hooks(key, value)
    values ('seen_' || case when k = 'call_secret' then 'old' else 'new' end || ':' || coalesce(new.status, '?')
            || case when new.duration_sec is not null then '+durata' else '' end, now()::text)
    on conflict (key) do update set value = excluded.value;
  end if;
  return null;
exception when others then return null;
end $$;
revoke all on function bp_private.call_seen() from public, anon, authenticated;
drop trigger if exists bp_call_seen on public.incoming_calls;
create trigger bp_call_seen after insert on public.incoming_calls for each row execute function bp_private.call_seen();
