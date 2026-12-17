-- رجوع perms_01: يشيل المضاف ويرجّع الدوال الأصلية.
do $$
declare r record;
begin
  for r in select schemaname, tablename, policyname from pg_policies where schemaname = 'public' and policyname like 'bpp\_%' loop
    execute format('drop policy %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
  for r in select def from bp_private.fn_backup loop execute r.def; end loop;
end $$;
drop trigger if exists bp_perm_guard on public.orders;
drop function if exists bp_private.perm_guard();
drop function if exists public.bp_vault_perms_set(text,jsonb), public.bp_vault_perms_get(text), public.bp_my_perms(), public.bp_perm(text,text);
drop table if exists bp_private.perms, bp_private.fn_backup;
