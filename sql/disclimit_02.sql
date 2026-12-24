-- حد الخصم: العروض التلقائية (Sconto promo) مش محسوبة على حد الكاشير. الرجوع: disclimit_02_rollback.sql
create or replace function bp_private.disc_counts(p_name text, p_tot numeric, p_order bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(p_tot, 0) < 0
    and p_name not ilike 'Sconto promo%'
    and not (p_name like 'Sconto manuale: Voucher %' and exists(select 1 from public.vouchers v where v.code = upper(trim(substr(p_name, 25)))))
    and not (p_name ~* '^Sconto manuale: Allineato a ' and exists(select 1 from public.orders o where o.id = p_order and o.payment_method ~* 'altro|glovo|deliveroo|just ?eat'))
$$;
