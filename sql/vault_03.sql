-- خروج من كل الأجهزة، سجل تغيير كلمة السر، ونسخة مشفّرة (بكلمة سر الخزنة) تتعرض للمالك. b38.239
create table if not exists bp_private.pw(email text primary key, enc bytea not null, set_at timestamptz not null default now());
revoke all on bp_private.pw from public, anon, authenticated;

create or replace function bp_private.note(p_op text, p_email text) returns void
language sql security definer set search_path = '' as $$
  insert into bp_private.audit(email, session_id, tbl, op, row_key, label, before, after)
  values (lower(auth.jwt()->>'email'), auth.jwt()->>'session_id', 'accounts', p_op, p_email, p_email, '{}', '{}')
$$;

-- تتأكد من كلمة سر الخزنة (الغلط بيتعدّ في القفل)
create or replace function public.bp_vault_check(p_pass text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform bp_private.need_open();
  return bp_private.check_pass(p_pass);
end $$;

create or replace function public.bp_vault_pw_note(p_email text, p_password text, p_vault text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r jsonb;
begin
  perform bp_private.need_open();
  perform bp_private.note('PASS', lower(p_email));
  r := bp_private.check_pass(p_vault);
  if not (r->>'ok')::boolean then
    delete from bp_private.pw where email = lower(p_email);
    return r;
  end if;
  insert into bp_private.pw(email, enc) values (lower(p_email), extensions.pgp_sym_encrypt(p_password, p_vault))
    on conflict (email) do update set enc = excluded.enc, set_at = now();
  return r;
end $$;

create or replace function public.bp_vault_pw_show(p_email text, p_vault text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r jsonb; x bp_private.pw%rowtype;
begin
  perform bp_private.need_open();
  r := bp_private.check_pass(p_vault);
  if not (r->>'ok')::boolean then return r; end if;
  select * into x from bp_private.pw where email = lower(p_email);
  if not found then return jsonb_build_object('ok', false, 'reason', 'none'); end if;
  perform bp_private.note('VIEW', x.email);
  return jsonb_build_object('ok', true, 'password', extensions.pgp_sym_decrypt(x.enc, p_vault), 'set_at', x.set_at);
end $$;

create or replace function public.bp_vault_signout(p_email text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid; n int;
begin
  perform bp_private.need_open();
  select id into u from auth.users where lower(email) = lower(p_email) limit 1;
  if u is null then return jsonb_build_object('ok', false, 'reason', 'none'); end if;
  delete from auth.sessions where user_id = u and id::text is distinct from (auth.jwt()->>'session_id');
  get diagnostics n = row_count;
  perform bp_private.note('SIGNOUT', lower(p_email));
  return jsonb_build_object('ok', true, 'sessions', n);
end $$;

-- الجهاز بيسأل كل دقيقة: الجلسة بتاعتي لسه موجودة؟
create or replace function public.bp_session_alive() returns boolean
language sql stable security definer set search_path = '' as $$
  select case when auth.jwt()->>'session_id' is null then true
    else exists(select 1 from auth.sessions where id::text = auth.jwt()->>'session_id') end
$$;

-- تغيير كلمة سر الخزنة لازم يعيد تشفير النسخ
create or replace function public.bp_vault_set_password(p_new text, p_old text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r jsonb; h text;
begin
  if not public.bp_is_owner() then raise exception 'FORBIDDEN'; end if;
  if length(coalesce(p_new,'')) < 8 then return jsonb_build_object('ok', false, 'reason', 'short'); end if;
  insert into bp_private.vault(id) values (1) on conflict do nothing;
  select pass_hash into h from bp_private.vault where id = 1 for update;
  if h is not null then
    r := bp_private.check_pass(p_old);
    if not (r->>'ok')::boolean then return r; end if;
    update bp_private.pw set enc = extensions.pgp_sym_encrypt(extensions.pgp_sym_decrypt(enc, p_old), p_new) where email is not null;
  end if;
  update bp_private.vault set pass_hash = extensions.crypt(p_new, extensions.gen_salt('bf', 10)), fails = 0, locked_until = null where id = 1;
  delete from bp_private.unlocks where session_id is not null;
  return jsonb_build_object('ok', true);
end $$;

do $$
declare f text;
begin
  foreach f in array array['bp_vault_check(text)','bp_vault_pw_note(text,text,text)','bp_vault_pw_show(text,text)','bp_vault_signout(text)','bp_session_alive()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
revoke all on all functions in schema bp_private from public, anon, authenticated;
