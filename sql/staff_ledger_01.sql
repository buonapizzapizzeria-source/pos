-- b38.179: يوميات الموظفين (للمدير بس) — شاشة «صمّم تقريرك». اتطبّقت على الإنتاج 13/12/2026. بيانات الموظفين في القاعدة بس، مش في الريبو.
create table public.staff_workers(name text primary key, rate numeric not null default 0, aliases text not null default '', active boolean not null default true, sort int not null default 0);
create table public.staff_ledger(day date not null, worker text not null references public.staff_workers(name) on update cascade, earned numeric not null default 0, withdrawn numeric not null default 0, paid numeric not null default 0, note text, updated_at timestamptz not null default now(), primary key(day, worker));
alter table public.staff_workers enable row level security;
alter table public.staff_ledger enable row level security;
revoke all on public.staff_workers, public.staff_ledger from anon;
grant select, insert, update, delete on public.staff_workers, public.staff_ledger to authenticated;
create policy staff_workers_mgr on public.staff_workers for all to authenticated using (public.bp_is_manager()) with check (public.bp_is_manager());
create policy staff_ledger_mgr on public.staff_ledger for all to authenticated using (public.bp_is_manager()) with check (public.bp_is_manager());
-- إعداد اختياري: bp36_data key 'report_cfg' = {"cutoff":"YYYY-MM-DD"} (من التاريخ ده السحب بيتاخد من حركات الدرج), "start" (أول يوم).
