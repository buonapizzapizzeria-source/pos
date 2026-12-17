-- الحساب على جهاز واحد أو أكتر (مرحلة 7) · الرجوع: devlimit_01_rollback.sql · بعد vault_03.sql
-- من غير اختيار = من غير حد (زي دلوقتي). آخر دخول هو اللي يفضل. المالك مستثنى دايمًا.
create table if not exists bp_private.dev_limit(email text primary key, n int not null check (n between 1 and 5), updated_at timestamptz not null default now());
revoke all on bp_private.dev_limit from public, anon, authenticated;

-- تسيب أحدث p_keep جلسات للحساب (p_new دايمًا تفضل) وتخرّج الباقي
create or replace function bp_private.trim_sessions(p_user uuid, p_keep int, p_new uuid default null) returns int
language plpgsql security definer set search_path = '' as $$
declare c int;
begin
  if exists(select 1 from bp_private.owner o where o.user_id = p_user) then return 0; end if;
  delete from auth.sessions where user_id = p_user and id in (
    select s.id from auth.sessions s where s.user_id = p_user
    order by (s.id is not distinct from p_new) desc, greatest(coalesce(s.refreshed_at at time zone 'UTC', s.created_at), s.created_at) desc, s.id
    offset p_keep);
  get diagnostics c = row_count;
  return c;
end $$;

-- دخول جديد: لو الحساب له حد، الأقدم يخرج. أي غلطة هنا ما توقفش الدخول.
create or replace function bp_private.session_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare k int; e text; c int;
begin
  begin
    select l.n, l.email into k, e from bp_private.dev_limit l join auth.users u on lower(u.email) = l.email where u.id = new.user_id;
    if k is not null then
      c := bp_private.trim_sessions(new.user_id, k, new.id);
      if c > 0 then
        insert into bp_private.audit(email, session_id, tbl, op, row_key, label, before, after)
        values (e, new.id::text, 'accounts', 'DEVOUT', e, e, '{}', jsonb_build_object('out', c, 'max', k));
      end if;
    end if;
  exception when others then raise warning 'bp session_limit: %', sqlerrm;
  end;
  return null;
end $$;
create trigger bp_session_limit after insert on auth.sessions for each row execute function bp_private.session_limit();

create or replace function public.bp_vault_devlimit_get(p_email text) returns int
language plpgsql security definer set search_path = '' as $$
begin
  perform bp_private.need_open();
  return coalesce((select n from bp_private.dev_limit where email = lower(p_email)), 0);
end $$;

-- 0 = من غير حد
create or replace function public.bp_vault_devlimit_set(p_email text, p_n int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare e text := lower(p_email); u uuid; old int; c int := 0;
begin
  perform bp_private.need_open();
  select id into u from auth.users where lower(email) = e limit 1;
  if u is null then return jsonb_build_object('ok', false, 'reason', 'none'); end if;
  if exists(select 1 from bp_private.owner o where o.user_id = u) then return jsonb_build_object('ok', false, 'reason', 'owner'); end if;
  if p_n is null or p_n < 0 or p_n > 5 then return jsonb_build_object('ok', false, 'reason', 'range'); end if;
  select n into old from bp_private.dev_limit where email = e;
  if p_n = 0 then delete from bp_private.dev_limit where email = e;
  else
    insert into bp_private.dev_limit(email, n) values (e, p_n) on conflict (email) do update set n = excluded.n, updated_at = now();
    c := bp_private.trim_sessions(u, p_n);
  end if;
  insert into bp_private.audit(email, session_id, tbl, op, row_key, label, before, after)
  values (lower(auth.jwt()->>'email'), auth.jwt()->>'session_id', 'accounts', 'DEVLIM', e, e, jsonb_build_object('max', coalesce(old,0)), jsonb_build_object('max', p_n, 'out', c));
  return jsonb_build_object('ok', true, 'out', c);
end $$;

revoke all on function bp_private.trim_sessions(uuid,int,uuid), bp_private.session_limit() from public, anon, authenticated;
revoke all on function public.bp_vault_devlimit_get(text), public.bp_vault_devlimit_set(text,int) from public, anon;
grant execute on function public.bp_vault_devlimit_get(text), public.bp_vault_devlimit_set(text,int) to authenticated;
