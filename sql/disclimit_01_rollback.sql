-- رجوع disclimit_01: كل حاجة ترجع زي ما كانت، والحدود المكتوبة بتتشال
begin;
drop trigger if exists bp_disc_guard on public.order_items;
drop function if exists bp_private.disc_guard();
drop function if exists bp_private.disc_counts(text,numeric,bigint);
drop function if exists bp_private.disc_max();
do $$ declare d text; begin
  select def into d from bp_private.fn_backup where fn = 'bp_vault_perms_set@disclimit';
  if d is not null then execute d; delete from bp_private.fn_backup where fn = 'bp_vault_perms_set@disclimit'; end if;
end $$;
update bp_private.perms set perms = perms - 'disc' where perms ? 'disc';
delete from bp_private.perms where perms = '{}'::jsonb;
commit;
