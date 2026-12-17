-- حسابات Auth اللي لسه من غير وظيفة (للمدير بس). اتنفذ على المحل 17/12 (migration roles_unassigned_01).
create or replace function public.bp_accounts_unassigned()
returns table(email text, created_at timestamptz, confirmed boolean)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
begin
  if not coalesce(public.bp_is_manager(), false) then raise exception 'FORBIDDEN'; end if;
  return query
    select lower(u.email)::text, u.created_at, u.email_confirmed_at is not null
    from auth.users u
    where u.email is not null
      and not exists (select 1 from public.staff_profiles p where lower(p.email) = lower(u.email))
    order by u.created_at desc limit 50;
end $$;
revoke all on function public.bp_accounts_unassigned() from public, anon;
grant execute on function public.bp_accounts_unassigned() to authenticated;
