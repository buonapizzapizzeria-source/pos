-- b38.261: قائمة أرقام العملاء الموافقين على التسويق (wallet_cards.marketing) للمدير بس.
-- بترجّع phone_key + consent_at فقط (من غير اسم/إيميل). اتنفّذ على المحل 18/12 بموافقة «نفّذ».
create or replace function public.bp_marketing_optin()
returns table(phone_key text, consent_at timestamptz)
language sql stable security definer
set search_path to 'public'
as $$
  select w.phone_key, w.consent_at
  from public.wallet_cards w
  where w.marketing = true
    and public.bp_role() = 'manager'
$$;
revoke all on function public.bp_marketing_optin() from public, anon;
grant execute on function public.bp_marketing_optin() to authenticated;
