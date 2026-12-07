-- b38.57: permesso di ELIMINARE i buoni (solo manager). NON eseguito automaticamente.
-- ESEGUITO il 07/12/2026 su richiesta del titolare (progetto Buona Pizza). Policy v_delete verificata in pg_policies.
-- Esegui in Supabase > SQL Editor SOLO dopo conferma del titolare.
-- Nota: voucher_redemptions ha cascade sul voucher, quindi lo storico usi del buono sparisce con lui.
drop policy if exists v_delete on public.vouchers;
create policy v_delete on public.vouchers for delete to authenticated using (public.bp_role() = 'manager');
-- Rollback:
--   drop policy v_delete on public.vouchers;
