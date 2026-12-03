-- Buona Pizza · الشكاوى · المرحلة 2 (دوال فقط: لا جداول ولا أعمدة ولا تعديل بيانات). آمن لو اتشغّل تاني.
begin;
set local lock_timeout = '5s';

-- 1) ملخص العميل + آخر 10 شكاوى بتواريخها وحالاتها (نفس الحقول القديمة كما هي)
create or replace function public.bp_complaint_summary(p_phone text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare k text := public.bp_phone_key(p_phone); n_orders int; r jsonb;
begin
  if coalesce(public.bp_role(),'') not in ('manager','cashier') then
    raise exception 'NOT_ALLOWED' using errcode = '42501';
  end if;
  if length(k) < 6 then return jsonb_build_object('found', false); end if;
  select count(*) into n_orders from public.orders o
   where public.bp_phone_key(o.phone) = k
     and coalesce(o.status,'') !~* 'annull' and not coalesce(o.online_pending,false);
  with c as (
    select cc.id, cc.created_at, cc.order_id, cc.status, cc.note, cc.source,
           cc.comp_type, cc.comp_value, cc.comp_order_id,
           cr.code as reason_code, cr.label_it, cr.label_ar, cr.emoji
      from public.customer_complaints cc join public.complaint_reasons cr on cr.id = cc.reason_id
     where cc.phone_key = k
  )
  select jsonb_build_object(
    'found', true,
    'phone_key', k,
    'orders_count', n_orders,
    'complaints_count', count(*) filter (where status <> 'rejected_abuse'),
    'rejected_count', count(*) filter (where status = 'rejected_abuse'),
    'ratio_pct', case when n_orders > 0 then least(100, round(100.0 * count(*) / n_orders, 1)) end,
    'priority_30d', coalesce(bool_or(status <> 'rejected_abuse' and created_at > now() - interval '30 days'), false),
    'last_complaint', (select to_jsonb(x) from c x where x.status <> 'rejected_abuse' order by x.created_at desc, x.id desc limit 1),
    'last_open',      (select to_jsonb(x) from c x where x.status = 'open' order by x.created_at desc, x.id desc limit 1),
    'pending_comps',  coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at) from c x where x.status = 'compensated_pending'), '[]'::jsonb),
    'history',        coalesce((select jsonb_agg(to_jsonb(h) order by h.created_at desc, h.id desc)
                                  from (select * from c order by created_at desc, id desc limit 10) h), '[]'::jsonb)
  ) into r from c;
  return r;
end $$;

-- 2) أرقام الطلبات الجارية لعملاء الأولوية فقط (بدون هاتف أو سبب) للمطبخ والسائق
create or replace function public.bp_priority_orders()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(o.id order by o.id), '[]'::jsonb)
    from public.orders o
   where coalesce(public.bp_role(),'') in ('manager','cashier','kitchen','driver','pizzaiolo')
     and o.created_at > now() - interval '14 days'
     and coalesce(o.status,'') !~* '(completat|annull)'
     and exists (select 1 from public.customer_complaints c
                  where c.phone_key = nullif(public.bp_phone_key(coalesce(nullif(o.phone,''), o.customer_phone)),'')
                    and c.status <> 'rejected_abuse' and c.created_at > now() - interval '30 days');
$$;

-- 3) صفحة التتبع: هل يظهر زر الشكوى، وبأي أسباب
create or replace function public.get_track_complaint(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare o record; t0 timestamptz; due timestamptz; done_at timestamptz; hm text;
        done boolean; late boolean; sent int; ok boolean;
begin
  if length(coalesce(p_token,'')) < 12 then return jsonb_build_object('show', false); end if;
  select * into o from public.orders where track_token = p_token limit 1;
  if not found or coalesce(o.status,'') ~* 'annull' then return jsonb_build_object('show', false); end if;

  select min(at) filter (where event = 'created'), max(at) filter (where to_status = 'Completato')
    into t0, done_at from public.order_events where order_id = o.id;
  hm := substring(coalesce(o.notes,'') from '\[⏰ ([01]?[0-9]:[0-5][0-9]|2[0-3]:[0-5][0-9])\]');
  -- موعد الطلب: المجدول، وإلا ساعة [⏰]، وإلا وقت إنشاء الطلب
  due := coalesce(o.scheduled_at,
                  case when hm is not null and t0 is not null
                       then ((t0 at time zone 'Europe/Rome')::date + hm::time) at time zone 'Europe/Rome' end,
                  t0);
  if due < t0 then due := t0; end if;

  done := coalesce(o.status,'') = 'Completato';
  if done then done_at := coalesce(done_at, o.updated_at, t0); end if;
  late := due is not null and now() > due + interval '45 minutes';
  ok := case when done then done_at > now() - interval '24 hours'
             else late and due > now() - interval '24 hours' end;
  if not coalesce(ok,false) then return jsonb_build_object('show', false); end if;

  select count(*) into sent from public.customer_complaints where order_id = o.id and source = 'track_online';
  return jsonb_build_object(
    'show', true, 'done', done, 'sent', sent, 'can_send', sent < 2,
    'reasons', coalesce((select jsonb_agg(jsonb_build_object('code', code, 'label', label_it, 'emoji', emoji) order by sort_order, id)
                           from public.complaint_reasons
                          where active and show_online and (done or code = 'late')), '[]'::jsonb));
end $$;

-- 4) استقبال شكوى الزبون (رمز تتبع صالح، حد أقصى شكويان للطلب، 300 حرف)
create or replace function public.submit_track_complaint(p_token text, p_reason text, p_note text default null)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare info jsonb; oid int; rid bigint;
begin
  select id into oid from public.orders where track_token = p_token and length(coalesce(p_token,'')) >= 12 limit 1;
  if oid is null then return jsonb_build_object('ok', false, 'error', 'BAD_TOKEN'); end if;
  perform pg_advisory_xact_lock(hashtext('bp_track_cc'), oid);
  info := public.get_track_complaint(p_token);
  if not (info->>'show')::boolean then return jsonb_build_object('ok', false, 'error', 'NOT_AVAILABLE'); end if;
  if not exists (select 1 from jsonb_array_elements(info->'reasons') e where e->>'code' = p_reason) then
    return jsonb_build_object('ok', false, 'error', 'BAD_REASON');
  end if;
  select id into rid from public.complaint_reasons where code = p_reason;
  -- نفس السبب مسجّل بالفعل على الطلب: نعتبرها وصلت
  if exists (select 1 from public.customer_complaints where order_id = oid and reason_id = rid and status <> 'rejected_abuse') then
    return jsonb_build_object('ok', true, 'dup', true);
  end if;
  if not (info->>'can_send')::boolean then return jsonb_build_object('ok', false, 'error', 'LIMIT'); end if;
  begin
    insert into public.customer_complaints (order_id, reason_id, source, note, status)
    values (oid, rid, 'track_online', nullif(left(trim(coalesce(p_note,'')), 300), ''), 'open');
  exception when unique_violation then
    return jsonb_build_object('ok', true, 'dup', true);
  end;
  return jsonb_build_object('ok', true);
end $$;

-- 5) المنطقة: مطابقة أسماء البلدات، وإلا Lodi Vecchio
create or replace function public.bp_cc_zone(p_address text)
returns text language sql immutable set search_path = public as $$
  with a as (
    -- «Via Lodi 3» اسم شارع وليس بلدة
    select regexp_replace(
             replace(lower(coalesce(p_address,'')), 'lodivecchio', 'lodi vecchio'),
             '\m(via|viale|piazza|corso|strada)\s+(per\s+)?(lodi vecchio|lodi|salerano|tavazzano|sordio|paullo|melegnano)\M', ' ', 'g') s
  )
  select coalesce(
    (select initcap(t) from a, unnest(array['lodi vecchio','borgo san giovanni','pieve fissiraga','cornegliano','villavesco',
        'salerano','sordio','casalmaiocco','tavazzano','massalengo','mulazzano','cervignano','paullo','melegnano',
        'san zenone','casaletto','lodi']) with ordinality u(t,i)
      where a.s ~ ('\m' || t || '\M') order by i limit 1),
    'Lodi Vecchio');
$$;

create or replace function public.bp_cc_before()
returns trigger language plpgsql security definer set search_path = public as $$
declare o record; t timestamptz;
begin
  if tg_op = 'INSERT' or new.order_id is distinct from old.order_id then
    if new.order_id is not null then
      select * into o from public.orders where id = new.order_id;
      if found then
        new.phone := coalesce(nullif(trim(new.phone),''), nullif(o.phone,''), nullif(o.customer_phone,''));
        new.order_type := o.order_type;
        select min(at) into t from public.order_events where order_id = o.id and event = 'created';
        t := coalesce(t, o.created_at);
        new.order_hour := extract(hour   from t at time zone 'Europe/Rome');
        new.order_dow  := extract(isodow from t at time zone 'Europe/Rome');
        if new.delivery_zone is null and o.order_type ~* 'consegna' then
          new.delivery_zone := public.bp_cc_zone(o.address);
        end if;
        select prep, deliv, driver into new.prep_minutes, new.delivery_minutes, new.driver_email
          from public.bp_cc_timing(new.order_id);
      end if;
    end if;
  end if;
  new.phone_key := nullif(public.bp_phone_key(new.phone), '');
  new.note := nullif(trim(new.note), '');
  if new.comp_order_id is not null and new.status = 'compensated_pending'
     and exists (select 1 from public.orders where id = new.comp_order_id and status = 'Completato') then
    new.status := 'resolved';
  end if;
  new.resolved_at := case when new.status in ('resolved','rejected_abuse') then coalesce(new.resolved_at, now()) end;
  new.updated_at := now();
  return new;
end $$;

-- 6) الصلاحيات
revoke all on function public.bp_priority_orders(), public.get_track_complaint(text),
  public.submit_track_complaint(text,text,text), public.bp_cc_zone(text), public.bp_cc_before()
  from public, anon, authenticated;
grant execute on function public.bp_priority_orders() to authenticated;
grant execute on function public.get_track_complaint(text), public.submit_track_complaint(text,text,text) to anon, authenticated;

commit;

-- الرجوع: drop function public.bp_priority_orders(), public.get_track_complaint(text), public.submit_track_complaint(text,text,text);
--         ثم أعد تشغيل تعريفي bp_complaint_summary و bp_cc_before من complaints_01.sql
