-- صلاحيات كل حساب من خزنة المالك (b38.240). الرجوع: perms_01_rollback.sql
-- من غير اختيار من المالك = السلوك الحالي، ما عدا «totals» (الإجماليات): مقفولة على الكل غير المالك.
-- السياسات القديمة ما بتتغيرش: بنزود سياسات bpp_* فوقها (منح صريح + منع صريح).
create table if not exists bp_private.perms(email text primary key, perms jsonb not null default '{}', updated_at timestamptz not null default now());
create table if not exists bp_private.fn_backup(fn text primary key, def text not null);
revoke all on bp_private.perms, bp_private.fn_backup from public, anon, authenticated;

-- null = افتراضي الدور · true = مسموح · false = ممنوع. المالك دايمًا true.
create or replace function public.bp_perm(p_item text, p_act text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case when public.bp_is_owner() then true else
    (select (x.perms->p_item->>p_act)::boolean from bp_private.perms x
      join public.staff_profiles s on lower(s.email) = x.email
      where x.email = lower(auth.jwt()->>'email') limit 1) end
$$;

create or replace function public.bp_my_perms() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('owner', public.bp_is_owner(),
    'totals', coalesce(public.bp_perm('totals','view'), false),
    'perms', coalesce((select perms from bp_private.perms where email = lower(auth.jwt()->>'email')), '{}'::jsonb))
$$;

create or replace function public.bp_vault_perms_get(p_email text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform bp_private.need_open();
  return coalesce((select perms from bp_private.perms where email = lower(p_email)), '{}'::jsonb);
end $$;

create or replace function public.bp_vault_perms_set(p_email text, p_perms jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare e text := lower(p_email); old jsonb; k text;
begin
  perform bp_private.need_open();
  if exists(select 1 from bp_private.owner o join auth.users u on u.id = o.user_id where lower(u.email) = e) then
    return jsonb_build_object('ok', false, 'reason', 'owner'); end if;
  if not exists(select 1 from public.staff_profiles where lower(email) = e) then
    return jsonb_build_object('ok', false, 'reason', 'none'); end if;
  p_perms := coalesce(p_perms, '{}'::jsonb);
  if jsonb_typeof(p_perms) <> 'object' then raise exception 'BAD_PERMS'; end if;
  for k in select jsonb_object_keys(p_perms) loop
    if k not in ('orders','cash','staff','menu','purchases','vouchers','complaints','access','customers','settings','totals') then raise exception 'BAD_KEY %', k; end if;
    -- التعديل يستلزم الرؤية
    if p_perms->k->>'edit' = 'true' and k not in ('menu','settings') then p_perms := jsonb_set(p_perms, array[k,'view'], 'true'); end if;
  end loop;
  select perms into old from bp_private.perms where email = e;
  if p_perms = '{}'::jsonb then delete from bp_private.perms where email = e;
  else insert into bp_private.perms(email, perms) values (e, p_perms)
    on conflict (email) do update set perms = excluded.perms, updated_at = now(); end if;
  insert into bp_private.audit(email, session_id, tbl, op, row_key, label, before, after)
  values (lower(auth.jwt()->>'email'), auth.jwt()->>'session_id', 'accounts', 'PERMS', e, e, coalesce(old,'{}'), p_perms);
  return jsonb_build_object('ok', true, 'perms', p_perms);
end $$;

-- سياسات الجداول
do $$
declare r record; v text; e text; c text;
begin
  for r in select * from (values
    ('cash_days','cash','true',true,true), ('staff_workers','staff','true',true,true), ('staff_ledger','staff','true',true,true),
    ('menu','menu','true',false,true), ('extras_config','menu','true',false,true),
    ('bp36_data','menu',$c$(key in ('quick_extras','menu_order') or key like 'ph:%')$c$,false,true),
    ('bp36_data','settings',$c$(key in ('cfg','shop_cfg','auto_settings','giri_cfg'))$c$,false,true),
    ('shop_settings','settings','true',false,true),
    ('purchases','purchases','true',true,true), ('stock_counts','purchases','true',true,true),
    ('recipe_overrides','purchases','true',false,true), ('container_rules','purchases','true',false,true), ('inventory_items','purchases','true',false,true),
    ('vouchers','vouchers','true',true,true), ('voucher_settings','vouchers','true',true,true),
    ('customer_complaints','complaints','true',true,true), ('complaint_reasons','complaints','true',true,true),
    ('staff_access','access','true',false,true),
    ('customers','customers','true',true,false), ('orders','orders','true',true,false)
  ) as t(tbl, item, cond, see, edit) loop
    v := format('(select public.bp_perm(%L,''view''))', r.item);
    e := format('(select public.bp_perm(%L,''edit''))', r.item);
    if r.see then
      execute format('create policy %I on public.%I for select to authenticated using (%s and %s is true)', 'bpp_see_'||r.item, r.tbl, r.cond, v);
      execute format('create policy %I on public.%I as restrictive for select to authenticated using (not %s or coalesce(%s, true))', 'bpp_hide_'||r.item, r.tbl, r.cond, v);
    end if;
    if r.edit then
      c := format('(%s and %s is true)', r.cond, e);
      execute format('create policy %I on public.%I for insert to authenticated with check %s', 'bpp_gi_'||r.item, r.tbl, c);
      execute format('create policy %I on public.%I for update to authenticated using %s with check %s', 'bpp_gu_'||r.item, r.tbl, c, c);
      execute format('create policy %I on public.%I for delete to authenticated using %s', 'bpp_gd_'||r.item, r.tbl, c);
      c := format('(not %s or coalesce(%s, true))', r.cond, e);
      execute format('create policy %I on public.%I as restrictive for insert to authenticated with check %s', 'bpp_ni_'||r.item, r.tbl, c);
      execute format('create policy %I on public.%I as restrictive for update to authenticated using %s with check %s', 'bpp_nu_'||r.item, r.tbl, c, c);
      execute format('create policy %I on public.%I as restrictive for delete to authenticated using %s', 'bpp_nd_'||r.item, r.tbl, c);
    end if;
  end loop;
end $$;

-- الأوردرات: إضافة ومسح (التعديل والإلغاء في trigger تحت)
create policy bpp_gi_orders on public.orders for insert to authenticated with check ((select public.bp_perm('orders','add')) is true);
create policy bpp_ni_orders on public.orders as restrictive for insert to authenticated with check (coalesce((select public.bp_perm('orders','add')), true));
create policy bpp_gd_orders on public.orders for delete to authenticated using ((select public.bp_perm('orders','delete')) is true);
create policy bpp_nd_orders on public.orders as restrictive for delete to authenticated using (coalesce((select public.bp_perm('orders','delete')), true));
create policy bpp_hide_orders on public.order_items as restrictive for select to authenticated using (coalesce((select public.bp_perm('orders','view')), true));
create policy bpp_see_orders on public.order_items for select to authenticated using ((select public.bp_perm('orders','view')) is true);
create policy bpp_ni_orders on public.order_items as restrictive for insert to authenticated
  with check (coalesce((select public.bp_perm('orders','add')), true) or coalesce((select public.bp_perm('orders','edit')), true));
create policy bpp_nu_orders on public.order_items as restrictive for update to authenticated using (coalesce((select public.bp_perm('orders','edit')), true));
create policy bpp_nd_orders on public.order_items as restrictive for delete to authenticated
  using (coalesce((select public.bp_perm('orders','edit')), true) or (select public.bp_perm('orders','delete')) is true);

-- الإجازات: كل حساب لازم يشوف صفه هو (شاشة الإجازة)، حتى لو «يشوف» مقفولة
create policy bpp_hide_access on public.staff_access as restrictive for select to authenticated
  using (coalesce((select public.bp_perm('access','view')), true) or lower(email) = lower(auth.jwt()->>'email'));

create or replace function bp_private.perm_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare ok text[] := array['status','payment_method','paid_at','route_driver','route_pos','table_no','updated_at','updated_by_email','k_done','pz_done','call_no','called_at','call_count','sala_group','online_pending','loy_eur'];
begin
  if new.status is distinct from old.status and (new.status = 'Annullato' or old.status = 'Annullato')
     and public.bp_perm('orders','cancel') is false then raise exception 'PERM_NO_CANCEL' using errcode = '42501'; end if;
  if public.bp_perm('orders','edit') is false and (to_jsonb(new) - ok) is distinct from (to_jsonb(old) - ok) then
    raise exception 'PERM_NO_EDIT' using errcode = '42501'; end if;
  return new;
end $$;
create trigger bp_perm_guard before update on public.orders for each row execute function bp_private.perm_guard();

-- دوال بتعدّي من السياسات: نحط الفحص في أولها (والأصل محفوظ للرجوع)
do $$
declare r record; d text; n text;
begin
  for r in select * from (values
    ('public.bp_dashboard(timestamptz,timestamptz)', $c$if not coalesce(public.bp_perm('totals','view'), false) then raise exception 'PERM_NO_TOTALS' using errcode = '42501'; end if;$c$),
    ('public.bp_complaint_summary(text)', $c$if public.bp_perm('complaints','view') is false then raise exception 'NOT_ALLOWED' using errcode = '42501'; end if;$c$),
    ('public.admin_change_order_date(bigint,timestamptz,text)', $c$if public.bp_perm('orders','edit') is false then raise exception 'PERM_NO_EDIT' using errcode = '42501'; end if;$c$)
  ) as t(fn, chk) loop
    d := pg_get_functiondef(r.fn::regprocedure);
    n := regexp_replace(d, '(\n[ \t]*begin)([ \t]*\n)', '\1' || E'\n  ' || r.chk || '\2', 'i');
    if n = d then raise exception 'ما عرفتش أضيف الفحص في %', r.fn; end if;
    insert into bp_private.fn_backup values (r.fn, d) on conflict do nothing;
    execute n;
  end loop;
end $$;

do $$
declare f text;
begin
  foreach f in array array['bp_perm(text,text)','bp_my_perms()','bp_vault_perms_get(text)','bp_vault_perms_set(text,jsonb)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
revoke all on all functions in schema bp_private from public, anon, authenticated;
