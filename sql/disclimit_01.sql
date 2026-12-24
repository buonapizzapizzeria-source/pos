-- حد الخصم اليدوي لكل حساب (HUB_PLAN 2د). الرجوع: disclimit_01_rollback.sql
-- الحد في الخزنة ← صلاحيات الحساب: perms.disc.max باليورو. من غير قيمة = زي النهارده بالظبط (مفيش حد). المالك مالوش حد أبدًا.
-- مش محسوب: كود خصم حقيقي (voucher)، وفرق سعر التطبيقات (Glovo/Deliveroo) على أوردر مدفوع من التطبيق.
begin;

create or replace function bp_private.disc_max() returns numeric
language sql stable security definer set search_path = '' as $$
  select case when auth.jwt()->>'email' is null or public.bp_is_owner() then null else
    (select (x.perms->'disc'->>'max')::numeric from bp_private.perms x
      join public.staff_profiles s on lower(s.email) = x.email
      where x.email = lower(auth.jwt()->>'email') limit 1) end
$$;

-- الخصم اليدوي اللي محسوب على الحد
create or replace function bp_private.disc_counts(p_name text, p_tot numeric, p_order bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(p_tot, 0) < 0
    and not (p_name like 'Sconto manuale: Voucher %' and exists(select 1 from public.vouchers v where v.code = upper(trim(substr(p_name, 25)))))
    and not (p_name ~* '^Sconto manuale: Allineato a ' and exists(select 1 from public.orders o where o.id = p_order and o.payment_method ~* 'altro|glovo|deliveroo|just ?eat'))
$$;

create or replace function bp_private.disc_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare m numeric; had numeric := 0; own numeric; tot numeric; ph text;
begin
  -- تعديل أوردر بيمسح السطور ويكتبها تاني: بنفتكر الخصم القديم جوه نفس العملية عشان الكاشير يقدر يعدّل أوردر المدير خصم فيه أكتر
  if tg_op = 'DELETE' then
    if bp_private.disc_counts(old.product_name, old.line_total, old.order_id) then
      begin had := coalesce(nullif(current_setting('bp.disc_' || old.order_id, true), '')::numeric, 0); exception when others then had := 0; end;
      perform set_config('bp.disc_' || old.order_id, (had - old.line_total)::text, true);
    end if;
    return old;
  end if;
  if coalesce(new.line_total, 0) >= 0 then return new; end if;
  m := bp_private.disc_max();
  if m is null or not bp_private.disc_counts(new.product_name, new.line_total, new.order_id) then return new; end if;
  begin had := coalesce(nullif(current_setting('bp.disc_' || new.order_id, true), '')::numeric, 0); exception when others then had := 0; end;
  if tg_op = 'UPDATE' and old.order_id = new.order_id and old.line_total < 0 then had := had - old.line_total; end if;
  select right(regexp_replace(coalesce(o.phone, ''), '\D', '', 'g'), 9) into ph from public.orders o where o.id = new.order_id;
  -- الأوردر ده لوحده: مسموح لو ما زادش عن اللي كان فيه (تعديل من غير زيادة خصم)
  select coalesce(-sum(i.line_total), 0) into own from public.order_items i
   where i.order_id = new.order_id and i.line_total < 0 and i.id is distinct from new.id and bp_private.disc_counts(i.product_name, i.line_total, i.order_id);
  own := own - new.line_total;
  if own <= had + 0.004 then return new; end if;
  -- أوردرات نفس الرقم في آخر 12 ساعة (عشان الحد «لكل زبون»)
  if length(ph) >= 9 then
    select coalesce(-sum(i.line_total), 0) into tot from public.order_items i join public.orders o on o.id = i.order_id
     where i.line_total < 0 and i.order_id <> new.order_id and o.status is distinct from 'Annullato' and o.created_at > now() - interval '12 hours'
       and right(regexp_replace(coalesce(o.phone, ''), '\D', '', 'g'), 9) = ph and bp_private.disc_counts(i.product_name, i.line_total, i.order_id);
  end if;
  if own + coalesce(tot, 0) > m + 0.004 then
    raise exception 'DISC_LIMIT %', m using errcode = '42501', hint = 'Sconto oltre il limite: chiedi al responsabile';
  end if;
  return new;
end $$;

create trigger bp_disc_guard before insert or update or delete on public.order_items for each row execute function bp_private.disc_guard();

-- الخزنة تقبل المفتاح الجديد
do $$
declare d text; n text;
begin
  d := pg_get_functiondef('public.bp_vault_perms_set(text,jsonb)'::regprocedure);
  n := replace(d, '''blind'',''drafts'')', '''blind'',''drafts'',''disc'')');
  if n = d then raise exception 'ما لقيتش قايمة المفاتيح في bp_vault_perms_set'; end if;
  insert into bp_private.fn_backup values ('bp_vault_perms_set@disclimit', d) on conflict do nothing;
  execute n;
end $$;

revoke all on function bp_private.disc_max(), bp_private.disc_counts(text,numeric,bigint), bp_private.disc_guard() from public, anon, authenticated;
commit;
