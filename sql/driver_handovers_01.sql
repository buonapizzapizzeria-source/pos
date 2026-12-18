-- b38.264: سجل دفعات الكاش اللي السواقين بيسلّموها (Resa conti autisti). اتنفّذ على المحل 18/12 بموافقة «نفّذ».
-- للمدير بس: قراءة + إضافة + مسح (مفيش تعديل). المطلوب من كل سواق بيتحسب من orders، والجدول ده للمستلَم بس.
create table public.driver_handovers (
  id bigint generated always as identity primary key,
  day date not null,
  driver text not null,
  amount numeric(10,2) not null check (amount > 0),
  note text,
  created_at timestamptz not null default now(),
  created_by text default lower(auth.jwt()->>'email')
);
create index driver_handovers_day_idx on public.driver_handovers (day, driver);
alter table public.driver_handovers enable row level security;
create policy dh_mgr_select on public.driver_handovers for select to authenticated using (public.bp_role() = 'manager');
create policy dh_mgr_insert on public.driver_handovers for insert to authenticated with check (public.bp_role() = 'manager');
create policy dh_mgr_delete on public.driver_handovers for delete to authenticated using (public.bp_role() = 'manager');
revoke all on public.driver_handovers from anon, public;
revoke update, truncate, references, trigger on public.driver_handovers from authenticated;
grant select, insert, delete on public.driver_handovers to authenticated;
