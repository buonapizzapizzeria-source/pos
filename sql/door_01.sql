-- b38.522 · «أنا تحت»: السواق ينادي زبون التوصيل، والزبون يرد بدوسة
-- جدول جديد لوحده + 3 دوال + توسيع bp_push_sub للتوصيل. جدول orders ما بيتلمسش.
-- الترتيب: دالة cust-notify الجديدة تتنشر الأول، وبعدها الملف ده.
begin;
create table if not exists public.order_door(
  order_id integer primary key references public.orders(id) on delete cascade,
  calls integer not null default 1,
  called_at timestamptz not null default now(),
  by_email text,
  reply text check (reply in ('scendo','due','suona')),
  reply_at timestamptz
);
alter table public.order_door enable row level security;
revoke all on public.order_door from anon, authenticated;
grant select on public.order_door to authenticated;
drop policy if exists od_staff_select on public.order_door;
create policy od_staff_select on public.order_door for select to authenticated
  using ((select public.bp_role()) = any (array['manager','cashier','driver']));

-- السواق (أو الكاشير) ينادي: التوصيل اللي في الطريق بس، مرة كل 10 ثواني، 8 مرات بالكتير
create or replace function public.bp_door_call(p_id integer) returns jsonb
language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare d order_door; s text; sub boolean;
begin
  if coalesce(bp_role(), '') not in ('manager','cashier','driver') then raise exception 'NOT_ALLOWED' using errcode = '42501'; end if;
  if not exists (select 1 from orders where id = p_id and status = 'In consegna' and order_type = 'Consegna') then return jsonb_build_object('ok', false, 'error', 'NOT_OUT'); end if;
  insert into order_door(order_id, by_email) values (p_id, auth.jwt()->>'email')
    on conflict (order_id) do update set calls = order_door.calls + 1, called_at = now(), by_email = excluded.by_email, reply = null, reply_at = null
    where order_door.called_at < now() - interval '10 seconds' and order_door.calls < 8
    returning * into d;
  if d.order_id is null then return jsonb_build_object('ok', false, 'error', 'WAIT'); end if;
  sub := exists (select 1 from bp_cust_push where order_id = p_id);
  if sub then
    begin
      select value into s from bp_hooks where key = 'webhook_secret';
      perform net.http_post(url := 'https://jfgizazsjjgzyhqfngnl.supabase.co/functions/v1/cust-notify',
        headers := jsonb_build_object('Content-Type','application/json','x-webhook-secret', s),
        body := jsonb_build_object('id', p_id, 'kind', 'door'));
    exception when others then null; -- الإشعار عمره ما يوقف النداء
    end;
  end if;
  return jsonb_build_object('ok', true, 'calls', d.calls, 'called_at', d.called_at, 'push', sub);
end $$;

-- صفحة الزبون: بكود التتبّع بتاع أوردره بس
create or replace function public.bp_door_track(p_token text) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('calls', d.calls, 'ago', greatest(0, extract(epoch from now() - d.called_at))::int, 'reply', d.reply)
  from orders o join order_door d on d.order_id = o.id
  where o.track_token = p_token and length(p_token) >= 12 and o.status = 'In consegna' limit 1
$$;

create or replace function public.bp_door_reply(p_token text, p_reply text) returns boolean
language plpgsql security definer set search_path to 'public' as $$
begin
  if p_token is null or length(p_token) < 12 or coalesce(p_reply, '') not in ('scendo','due','suona') then return false; end if;
  update order_door d set reply = p_reply, reply_at = now() from orders o
   where o.id = d.order_id and o.track_token = p_token and o.status = 'In consegna' and d.called_at > now() - interval '30 minutes';
  return found;
end $$;

-- زي الموجودة بالظبط، وزاد عليها شرط واحد: أوردر التوصيل كمان
create or replace function public.bp_push_sub(p_token text, p_endpoint text, p_p256dh text, p_auth text) returns boolean
language plpgsql security definer set search_path to 'public' as $$
declare oid_ integer;
begin
  if p_token is null or length(p_token) < 12 then return false; end if;
  if coalesce(p_endpoint,'') !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/'
     or length(p_endpoint) > 1000 or length(coalesce(p_p256dh,'')) not between 20 and 200 or length(coalesce(p_auth,'')) not between 8 and 100 then return false; end if;
  select id into oid_ from orders where track_token = p_token
    and (call_no is not null or notes ~ '\[SALA( [^\]]*)?\]' or order_type = 'Consegna')
    and created_at > now() - interval '18 hours' and coalesce(status,'') not in ('Completato','Annullato') limit 1;
  if oid_ is null then return false; end if;
  delete from bp_cust_push where created_at < now() - interval '1 day';
  if (select count(*) from bp_cust_push where order_id = oid_ and endpoint <> p_endpoint) >= 5 then return false; end if;
  insert into bp_cust_push(order_id, endpoint, p256dh, auth) values (oid_, p_endpoint, p_p256dh, p_auth)
    on conflict (order_id, endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, created_at = now();
  return true;
end $$;

revoke all on function public.bp_door_call(integer), public.bp_door_track(text), public.bp_door_reply(text, text) from public, anon, authenticated;
grant execute on function public.bp_door_call(integer) to authenticated;
grant execute on function public.bp_door_track(text), public.bp_door_reply(text, text) to anon, authenticated;
commit;
