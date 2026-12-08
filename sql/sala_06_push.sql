-- sala_06: إشعار حقيقي لتليفون الزبون لما أوردره يبقى Pronto (أو Richiama). إضافة فقط. اتنفّذ 8/12 بموافقة صاحب المحل.
-- مفيش أسرار في الملف: سر الـwebhook بيتقري من دالة notify_new_order الموجودة وقت التنفيذ.
-- الرجوع: drop trigger trg_bp_cust_push on public.orders; drop function public.bp_cust_push_notify(); drop function public.bp_push_sub(text,text,text,text); drop table public.bp_cust_push;
create table if not exists public.bp_cust_push(
  order_id integer not null references public.orders(id) on delete cascade,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  primary key (order_id, endpoint)
);
alter table public.bp_cust_push enable row level security;  -- من غير سياسات: الدوال والسيرفر بس
revoke all on public.bp_cust_push from anon, authenticated;

create or replace function public.bp_push_sub(p_token text, p_endpoint text, p_p256dh text, p_auth text) returns boolean
language plpgsql security definer set search_path = public as $$
declare oid_ integer;
begin
  if p_token is null or length(p_token) < 12 then return false; end if;
  -- عناوين خدمات الإشعارات المعروفة بس
  if coalesce(p_endpoint,'') !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/'
     or length(p_endpoint) > 1000 or length(coalesce(p_p256dh,'')) not between 20 and 200 or length(coalesce(p_auth,'')) not between 8 and 100 then return false; end if;
  select id into oid_ from orders where track_token = p_token
    and (call_no is not null or notes ~ '\[SALA( [^\]]*)?\]')
    and created_at > now() - interval '18 hours' and coalesce(status,'') not in ('Completato','Annullato') limit 1;
  if oid_ is null then return false; end if;
  delete from bp_cust_push where created_at < now() - interval '1 day';
  if (select count(*) from bp_cust_push where order_id = oid_ and endpoint <> p_endpoint) >= 5 then return false; end if;
  insert into bp_cust_push(order_id, endpoint, p256dh, auth) values (oid_, p_endpoint, p_p256dh, p_auth)
    on conflict (order_id, endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, created_at = now();
  return true;
end $$;
revoke all on function public.bp_push_sub(text,text,text,text) from public;
grant execute on function public.bp_push_sub(text,text,text,text) to anon, authenticated;

do $do$
declare s text;
begin
  s := substring(pg_get_functiondef('public.notify_new_order()'::regprocedure) from '''x-webhook-secret'',''([^'']+)''');
  if s is null then raise exception 'webhook secret not found'; end if;
  execute format($f$
    create or replace function public.bp_cust_push_notify() returns trigger
    language plpgsql security definer set search_path = public, extensions as $b$
    begin
      if exists (select 1 from bp_cust_push where order_id = new.id) then
        perform net.http_post(
          url := 'https://jfgizazsjjgzyhqfngnl.supabase.co/functions/v1/cust-notify',
          headers := jsonb_build_object('Content-Type','application/json','x-webhook-secret', %L),
          body := jsonb_build_object('id', new.id));
      end if;
      return new;
    exception when others then
      return new;  -- عمره ما يوقف حفظ الأوردر
    end $b$
  $f$, s);
end $do$;
revoke all on function public.bp_cust_push_notify() from public, anon, authenticated;

drop trigger if exists trg_bp_cust_push on public.orders;
create trigger trg_bp_cust_push after update on public.orders
  for each row when (new.status = 'Pronto' and (old.status is distinct from 'Pronto' or new.call_count is distinct from old.call_count))
  execute function public.bp_cust_push_notify();
