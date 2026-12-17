-- 2026-12-17 · إشعارات الأمان للمالك + تحقق بخطوتين للخزنة (بموافقة «نفّذ»). إضافة فقط؛ الدخول العادي مش بيتأثر.
-- محلي لكل محل: insert into public.bp_hooks(key,value) values ('functions_url','https://<ref>.supabase.co/functions/v1');
create table if not exists bp_private.sec_cfg(id int primary key check (id = 1), new_device boolean not null default true, vault_fail boolean not null default true, password boolean not null default true, roles boolean not null default true);
insert into bp_private.sec_cfg(id) values (1) on conflict do nothing;
create table if not exists bp_private.sec_push(endpoint text primary key, user_id uuid not null, added_at timestamptz not null default now());
create table if not exists bp_private.sec_seen(user_id uuid not null, ua text not null, primary key(user_id, ua));
revoke all on bp_private.sec_cfg, bp_private.sec_push, bp_private.sec_seen from public, anon, authenticated;

create or replace function bp_private.ua_key(p text) returns text language sql immutable set search_path = '' as $$
  select pg_catalog.regexp_replace(coalesce(p,''), '[0-9]+([._][0-9]+)*', '', 'g')
$$;
-- الأجهزة المعروفة دلوقتي ما تتحسبش «جديدة»
insert into bp_private.sec_seen select user_id, bp_private.ua_key(user_agent) from auth.sessions on conflict do nothing;

create or replace function bp_private.sec_send(p_title text, p_body text, p_tag text) returns void
language plpgsql security definer set search_path = '' as $$
declare subs jsonb; u text; s text;
begin
  select jsonb_agg(jsonb_build_object('endpoint', p.endpoint, 'p256dh', p.p256dh, 'auth', p.auth)) into subs
    from bp_private.sec_push x join public.push_subscriptions p on p.endpoint = x.endpoint
    join bp_private.owner o on o.user_id = x.user_id;
  if subs is null then return; end if;
  select value into u from public.bp_hooks where key = 'functions_url';
  select value into s from public.bp_hooks where key = 'webhook_secret';
  if u is null or s is null then return; end if;
  perform net.http_post(url := u || '/security-notify',
    headers := jsonb_build_object('Content-Type','application/json','x-webhook-secret', s),
    body := jsonb_build_object('title', p_title, 'body', p_body, 'tag', p_tag, 'subs', subs));
end $$;

-- المراقبات: أي خطأ جواها بيتبلع، عشان الدخول والشغل ما يقفوش أبدًا
create or replace function bp_private.sec_on_session() returns trigger
language plpgsql security definer set search_path = '' as $$
declare e text; n int;
begin
  begin
    insert into bp_private.sec_seen values (new.user_id, bp_private.ua_key(new.user_agent)) on conflict do nothing;
    get diagnostics n = row_count;
    if n > 0 and (select new_device from bp_private.sec_cfg where id = 1) then
      select email into e from auth.users where id = new.user_id;
      perform bp_private.sec_send('🛡️ دخول من جهاز جديد', coalesce(e,'?') || ' · ' || left(coalesce(new.user_agent,''), 80), 'sec-dev-' || new.user_id);
    end if;
  exception when others then null; end;
  return new;
end $$;
create or replace function bp_private.sec_on_device() returns trigger
language plpgsql security definer set search_path = '' as $$
declare u uuid;
begin
  begin
    if (select new_device from bp_private.sec_cfg where id = 1)
       and not exists (select 1 from bp_private.sessions where email = new.email and device_id = new.device_id and session_id <> new.session_id) then
      select id into u from auth.users where lower(email) = lower(new.email);
      perform bp_private.sec_send('🛡️ دخول من جهاز جديد', new.email, 'sec-dev-' || coalesce(u::text, new.email));
    end if;
  exception when others then null; end;
  return new;
end $$;
create or replace function bp_private.sec_on_vault() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  begin
    if (select vault_fail from bp_private.sec_cfg where id = 1) then
      if new.locked_until is not null and new.locked_until is distinct from old.locked_until then
        perform bp_private.sec_send('🛡️ الخزنة اتقفلت', 'محاولات كلمة سر غلط كتير، مقفولة 15 دقيقة', 'sec-vault');
      elsif new.fails > old.fails and new.fails >= 2 then
        perform bp_private.sec_send('🛡️ كلمة سر خزنة غلط', new.fails || ' محاولات غلط ورا بعض', 'sec-vault');
      end if;
    end if;
  exception when others then null; end;
  return new;
end $$;
create or replace function bp_private.sec_on_password() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  begin
    if new.encrypted_password is distinct from old.encrypted_password and (select password from bp_private.sec_cfg where id = 1) then
      perform bp_private.sec_send('🛡️ كلمة سر اتغيّرت', coalesce(new.email,'?'), 'sec-pw-' || new.id);
    end if;
  exception when others then null; end;
  return new;
end $$;
create or replace function bp_private.sec_on_roles() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r jsonb; what text;
begin
  begin
    if (select roles from bp_private.sec_cfg where id = 1) then
      r := to_jsonb(case when tg_op = 'DELETE' then old else new end);
      if tg_op = 'UPDATE' and (to_jsonb(new) - 'updated_at') = (to_jsonb(old) - 'updated_at') then return null; end if;
      what := case tg_table_name when 'staff_profiles' then 'الدور' when 'staff_access' then 'المواعيد/الإجازة' when 'perms' then 'الصلاحيات' else 'عدد الأجهزة' end;
      perform bp_private.sec_send('🛡️ اتغيّر: ' || what, coalesce(r->>'email','?') || case when tg_op = 'DELETE' then ' (اتمسح)' else '' end, 'sec-role-' || tg_table_name);
    end if;
  exception when others then null; end;
  return null;
end $$;

drop trigger if exists bp_sec_session on auth.sessions;
create trigger bp_sec_session after insert on auth.sessions for each row execute function bp_private.sec_on_session();
drop trigger if exists bp_sec_device on bp_private.sessions;
create trigger bp_sec_device after insert on bp_private.sessions for each row execute function bp_private.sec_on_device();
drop trigger if exists bp_sec_vault on bp_private.vault;
create trigger bp_sec_vault after update on bp_private.vault for each row execute function bp_private.sec_on_vault();
drop trigger if exists bp_sec_password on auth.users;
create trigger bp_sec_password after update of encrypted_password on auth.users for each row execute function bp_private.sec_on_password();
drop trigger if exists bp_sec_roles on public.staff_profiles;
create trigger bp_sec_roles after insert or update or delete on public.staff_profiles for each row execute function bp_private.sec_on_roles();
drop trigger if exists bp_sec_roles on public.staff_access;
create trigger bp_sec_roles after insert or update or delete on public.staff_access for each row execute function bp_private.sec_on_roles();
drop trigger if exists bp_sec_roles on bp_private.perms;
create trigger bp_sec_roles after insert or update or delete on bp_private.perms for each row execute function bp_private.sec_on_roles();
drop trigger if exists bp_sec_roles on bp_private.dev_limit;
create trigger bp_sec_roles after insert or update or delete on bp_private.dev_limit for each row execute function bp_private.sec_on_roles();

create or replace function public.bp_vault_sec_get(p_endpoint text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform bp_private.need_open();
  return (select to_jsonb(c) - 'id' from bp_private.sec_cfg c where id = 1)
    || jsonb_build_object('here', exists(select 1 from bp_private.sec_push where endpoint = p_endpoint and user_id = auth.uid()),
                          'devices', (select count(*) from bp_private.sec_push x join public.push_subscriptions p using (endpoint)));
end $$;
create or replace function public.bp_vault_sec_set(p_key text, p_on boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform bp_private.need_open();
  if p_on is null then raise exception 'BAD'; end if;
  if p_key = 'new_device' then update bp_private.sec_cfg set new_device = p_on where id = 1;
  elsif p_key = 'vault_fail' then update bp_private.sec_cfg set vault_fail = p_on where id = 1;
  elsif p_key = 'password' then update bp_private.sec_cfg set password = p_on where id = 1;
  elsif p_key = 'roles' then update bp_private.sec_cfg set roles = p_on where id = 1;
  else raise exception 'BAD'; end if;
end $$;
create or replace function public.bp_vault_sec_device(p_endpoint text, p_on boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform bp_private.need_open();
  if p_on then
    if not exists (select 1 from public.push_subscriptions where endpoint = p_endpoint) then return jsonb_build_object('ok', false); end if;
    insert into bp_private.sec_push(endpoint, user_id) values (p_endpoint, auth.uid()) on conflict (endpoint) do update set user_id = excluded.user_id;
    perform bp_private.sec_send('🛡️ إشعارات الأمان شغالة', 'الجهاز ده هيستقبل تنبيهات المالك', 'sec-test');
  else
    delete from bp_private.sec_push where endpoint = p_endpoint;
  end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.bp_vault_sec_get(text), public.bp_vault_sec_set(text, boolean), public.bp_vault_sec_device(text, boolean) from public, anon;
grant execute on function public.bp_vault_sec_get(text), public.bp_vault_sec_set(text, boolean), public.bp_vault_sec_device(text, boolean) to authenticated;
revoke all on function bp_private.sec_send(text, text, text) from public, anon, authenticated;

-- تحقق بخطوتين: لو المالك مفعّل TOTP، كلمة سر الخزنة ما تتقبلش غير من جلسة aal2
create or replace function bp_private.check_pass(p text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v bp_private.vault%rowtype;
begin
  if coalesce(auth.jwt()->>'aal','') <> 'aal2'
     and exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status::text = 'verified') then
    return jsonb_build_object('ok', false, 'reason', 'mfa');
  end if;
  select * into v from bp_private.vault where id = 1 for update;
  if v.pass_hash is null then return jsonb_build_object('ok', false, 'reason', 'nopass'); end if;
  if v.locked_until > now() then return jsonb_build_object('ok', false, 'reason', 'locked', 'locked', extract(epoch from v.locked_until - now())::int); end if;
  if extensions.crypt(coalesce(p,''), v.pass_hash) = v.pass_hash then
    update bp_private.vault set fails = 0, locked_until = null where id = 1;
    return jsonb_build_object('ok', true);
  end if;
  if v.fails + 1 >= 5 then
    update bp_private.vault set fails = 0, locked_until = now() + interval '15 minutes' where id = 1;
    return jsonb_build_object('ok', false, 'reason', 'locked', 'locked', 900);
  end if;
  update bp_private.vault set fails = v.fails + 1 where id = 1;
  return jsonb_build_object('ok', false, 'reason', 'wrong', 'left', 4 - v.fails);
end $$;
