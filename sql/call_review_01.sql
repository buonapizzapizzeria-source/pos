-- اتنفذ على Buona 16/12/2026 (migration call_review_01).
-- سجل مراجعة مسودات المكالمات (بيفضل بعد مسح المسودات بعد 7 أيام). من غير رقم تليفون ولا اسم ولا عنوان ولا نص المكالمة.
-- الرجوع: sql/call_review_01_rollback.sql
create table if not exists public.call_review (
  draft_id    bigint primary key,           -- من غير foreign key: المسودة بتتمسح والسجل يفضل
  created_at  timestamptz not null default now(),
  model       text,
  analyze_ms  integer,
  bytes       integer,
  dur_sec     numeric,
  tries       text,                         -- أخطاء الموديلات اللي فشلت
  confidence  numeric,
  outcome     text,                         -- confirmed / dismissed / error
  order_id    bigint,
  draft_items jsonb,                        -- اللي الذكاء الاصطناعي فهمه
  final_items jsonb,                        -- اللي اتحفظ فعلاً في الأوردر
  closed_at   timestamptz
);
alter table public.call_review enable row level security;
revoke all on public.call_review from anon, authenticated;
grant select on public.call_review to authenticated;
drop policy if exists call_review_manager_select on public.call_review;
create policy call_review_manager_select on public.call_review for select to authenticated using (bp_role() = 'manager');

create or replace function public.bp_call_review_close() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status in ('confirmed','dismissed') and new.status is distinct from old.status then
    begin
      insert into call_review (draft_id, outcome, order_id, final_items, closed_at)
      values (new.id, new.status, new.order_id,
        (select jsonb_agg(jsonb_build_object('name', coalesce(i.item_name, i.product_name), 'qty', i.quantity, 'size', i.size, 'add', i.additions, 'note', i.special_requests) order by i.id)
           from order_items i where i.order_id = new.order_id),
        now())
      on conflict (draft_id) do update set outcome = excluded.outcome, order_id = excluded.order_id, final_items = excluded.final_items, closed_at = excluded.closed_at;
    exception when others then null;  -- السجل ما يوقفش تأكيد المسودة أبداً
    end;
  end if;
  return new;
end $$;
revoke all on function public.bp_call_review_close() from public, anon, authenticated;
drop trigger if exists bp_call_review_close on public.call_drafts;
create trigger bp_call_review_close after update of status on public.call_drafts for each row execute function public.bp_call_review_close();

-- علشان المسودة تظهر في البرنامج فوراً (RLS شغال على Realtime)
alter publication supabase_realtime add table public.call_drafts;
