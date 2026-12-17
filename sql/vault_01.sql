-- Cassaforte del titolare + registro attività + storico dispositivi (fasi 1-2).
-- Solo aggiunte: non cambia nessuna policy e non blocca nessun account.
-- Il titolare si collega con un comando a parte, eseguito a mano (non sta nel repository).
create schema if not exists bp_private;
revoke all on schema bp_private from public, anon, authenticated;

create table if not exists bp_private.owner(id int primary key check (id = 1), user_id uuid not null);
create table if not exists bp_private.vault(id int primary key check (id = 1), pass_hash text, fails int not null default 0, locked_until timestamptz);
create table if not exists bp_private.unlocks(session_id text primary key, expires_at timestamptz not null);
create table if not exists bp_private.sessions(session_id text primary key, device_id text not null, email text not null, first_seen timestamptz not null default now(), last_seen timestamptz not null default now());
create table if not exists bp_private.audit(
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  email text, session_id text, tbl text not null, op text not null, row_key text, label text, before jsonb, after jsonb);
create index if not exists audit_at on bp_private.audit(at desc);
create index if not exists audit_who on bp_private.audit(email, id desc);

create or replace function public.bp_is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from bp_private.owner where user_id = auth.uid())
$$;

create or replace function bp_private.need_open() returns void
language plpgsql security definer set search_path = '' as $$
declare s text := auth.jwt()->>'session_id';
begin
  if not public.bp_is_owner() then raise exception 'FORBIDDEN'; end if;
  update bp_private.unlocks set expires_at = now() + interval '5 minutes' where session_id = s and expires_at > now();
  if not found then raise exception 'LOCKED'; end if;
end $$;

create or replace function public.bp_vault_status() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v bp_private.vault%rowtype; e timestamptz;
begin
  if not public.bp_is_owner() then return jsonb_build_object('owner', false); end if;
  select * into v from bp_private.vault where id = 1;
  select expires_at into e from bp_private.unlocks where session_id = auth.jwt()->>'session_id';
  return jsonb_build_object('owner', true, 'has_pass', v.pass_hash is not null,
    'open', coalesce(e > now(), false),
    'locked', greatest(0, coalesce(extract(epoch from v.locked_until - now())::int, 0)));
end $$;

-- controlla la password e conta gli errori (mai raise: il conteggio deve restare)
create or replace function bp_private.check_pass(p text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v bp_private.vault%rowtype;
begin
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

create or replace function public.bp_vault_open(p_pass text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r jsonb; s text := auth.jwt()->>'session_id';
begin
  if not public.bp_is_owner() or s is null then raise exception 'FORBIDDEN'; end if;
  r := bp_private.check_pass(p_pass);
  if (r->>'ok')::boolean then
    delete from bp_private.unlocks where expires_at < now();
    insert into bp_private.unlocks values (s, now() + interval '5 minutes')
      on conflict (session_id) do update set expires_at = excluded.expires_at;
    delete from bp_private.audit where at < now() - interval '180 days';
  end if;
  return r;
end $$;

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
  end if;
  update bp_private.vault set pass_hash = extensions.crypt(p_new, extensions.gen_salt('bf', 10)), fails = 0, locked_until = null where id = 1;
  delete from bp_private.unlocks where session_id is not null; -- safeupdate عبر الـAPI بيرفض delete من غير where
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.bp_vault_close() returns void
language sql security definer set search_path = '' as $$
  delete from bp_private.unlocks where session_id = auth.jwt()->>'session_id'
$$;

create or replace function public.bp_vault_accounts() returns table(email text, role text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
begin
  perform bp_private.need_open();
  return query select lower(p.email), p.role from public.staff_profiles p order by 2, 1;
end $$;

create or replace function public.bp_vault_log(p_email text default null, p_tbl text default null, p_since timestamptz default null, p_before bigint default null)
returns table(id bigint, at timestamptz, email text, tbl text, op text, label text, before jsonb, after jsonb, device text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
begin
  perform bp_private.need_open();
  return query
    select a.id, a.at, a.email, a.tbl, a.op, a.label, a.before, a.after,
      coalesce(d.name, nullif(concat_ws(' · ', d.os, d.browser), ''))
    from bp_private.audit a
    left join bp_private.sessions s on s.session_id = a.session_id
    left join public.staff_devices d on d.device_id = s.device_id
    where (p_email is null or a.email = lower(p_email)) and (p_tbl is null or a.tbl = p_tbl)
      and (p_since is null or a.at >= p_since) and (p_before is null or a.id < p_before)
    order by a.id desc limit 60;
end $$;

create or replace function public.bp_vault_devices()
returns table(email text, role text, device_id text, name text, dev_type text, os text, browser text, first_seen timestamptz, last_seen timestamptz, online boolean, logins bigint)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
begin
  perform bp_private.need_open();
  return query
    with h as (
      select s.email, s.device_id, min(s.first_seen) f, max(s.last_seen) l, count(*) n from bp_private.sessions s group by 1, 2
      union all
      select d.email, d.device_id, d.since, d.last_seen, 0 from public.staff_devices d
        where not exists (select 1 from bp_private.sessions s where s.device_id = d.device_id and s.email = d.email)
    )
    select h.email, p.role, h.device_id, d.name, d.dev_type, d.os, d.browser, h.f, h.l,
      coalesce(d.email = h.email and d.last_seen > now() - interval '150 seconds', false), h.n
    from h left join public.staff_devices d on d.device_id = h.device_id
    left join public.staff_profiles p on lower(p.email) = h.email
    where h.l > now() - interval '60 days'
    order by 1, 9 desc;
end $$;

-- stessa firma di prima: in più annota quale sessione sta su quale dispositivo
create or replace function public.bp_device_ping(p_id text, p_type text, p_os text, p_browser text, p_screen text, p_build text)
returns void language plpgsql security definer set search_path to 'public' as $function$
declare v_email text := lower(coalesce(auth.jwt()->>'email',''));
begin
  if not exists(select 1 from staff_profiles where lower(email) = v_email) then raise exception 'FORBIDDEN'; end if;
  if length(coalesce(p_id,'')) not between 8 and 64 then raise exception 'BAD_ID'; end if;
  insert into staff_devices as d(device_id,email,dev_type,os,browser,screen,build)
  values(p_id, v_email, left(p_type,20), left(p_os,30), left(p_browser,30), left(p_screen,40), left(p_build,60))
  on conflict (device_id) do update set
    since = case when d.last_seen < now() - interval '3 minutes' or d.email <> excluded.email then now() else d.since end,
    email = excluded.email, dev_type = excluded.dev_type, os = excluded.os, browser = excluded.browser,
    screen = excluded.screen, build = excluded.build, last_seen = now();
  begin
    if auth.jwt()->>'session_id' is not null then
      insert into bp_private.sessions(session_id, device_id, email) values (auth.jwt()->>'session_id', p_id, v_email)
      on conflict (session_id) do update set device_id = excluded.device_id, last_seen = now();
    end if;
  exception when others then null;
  end;
end $function$;

-- valori troppo grandi (foto, loghi) non entrano nel registro
create or replace function bp_private.short(j jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(k, case when length(v::text) > 400 then to_jsonb('…'::text) else v end), '{}'::jsonb)
  from jsonb_each(j) as t(k, v)
$$;

create or replace function bp_private.log_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare o jsonb; n jsonb; f jsonb; k text; bo jsonb := '{}'; an jsonb := '{}'; a jsonb; b jsonb; s text;
  skip text[] := array['updated_at','updated_by','updated_by_email','pz_done','k_done','route_pos','track_token','orders_count','last_order_id','last_seen'];
begin
  begin
    if tg_op <> 'INSERT' then o := to_jsonb(old); end if;
    if tg_op <> 'DELETE' then n := to_jsonb(new); end if;
    f := coalesce(n, o);
    if tg_table_name = 'bp36_data' and f->>'key' not in ('cfg','auto_settings','shop_cfg','quick_extras','giri_cfg','menu_order') then return null; end if;
    if tg_op = 'UPDATE' then
      for k in select jsonb_object_keys(n) loop
        if k = any(skip) or (o->k) is not distinct from (n->k) then continue; end if;
        a := o->k; b := n->k;
        if jsonb_typeof(a) = 'object' and jsonb_typeof(b) = 'object' then
          for s in select jsonb_object_keys(a || b) loop
            if (a->s) is distinct from (b->s) then bo := bo || jsonb_build_object(k||'.'||s, a->s); an := an || jsonb_build_object(k||'.'||s, b->s); end if;
          end loop;
        else
          bo := bo || jsonb_build_object(k, a); an := an || jsonb_build_object(k, b);
        end if;
      end loop;
      if an = '{}'::jsonb then return null; end if;
    elsif tg_op = 'INSERT' then an := jsonb_strip_nulls(n);
    else bo := jsonb_strip_nulls(o);
    end if;
    insert into bp_private.audit(email, session_id, tbl, op, row_key, label, before, after)
    values (lower(auth.jwt()->>'email'), auth.jwt()->>'session_id', tg_table_name, tg_op,
      coalesce(f->>'id', f->>'email', f->>'phone_key', f->>'name', f->>'key', f->>'day'),
      left(case tg_table_name
        when 'orders' then concat_ws(' ', '#' || coalesce(f->>'order_number', f->>'id'), f->>'customer_name')
        when 'staff_ledger' then concat_ws(' · ', f->>'worker', f->>'day')
        when 'customers' then coalesce(f->>'name', f->>'phone')
        else coalesce(f->>'name', f->>'item_name', f->>'code', f->>'email', f->>'day', f->>'key', f->>'id') end, 80),
      bp_private.short(bo), bp_private.short(an));
  exception when others then null; -- il registro non deve mai fermare il lavoro
  end;
  return null;
end $$;

do $$
declare t text;
begin
  foreach t in array array['orders','menu','cash_days','staff_ledger','staff_workers','staff_profiles','staff_access','customers','shop_settings','purchases','vouchers','voucher_settings','bp36_data','extras_config'] loop
    execute format('drop trigger if exists zz_bp_audit on public.%I', t);
    execute format('create trigger zz_bp_audit after insert or update or delete on public.%I for each row execute function bp_private.log_change()', t);
  end loop;
end $$;

do $$
declare f text;
begin
  foreach f in array array['bp_is_owner()','bp_vault_status()','bp_vault_open(text)','bp_vault_set_password(text,text)','bp_vault_close()','bp_vault_accounts()','bp_vault_log(text,text,timestamptz,bigint)','bp_vault_devices()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
revoke all on all functions in schema bp_private from public, anon, authenticated;
