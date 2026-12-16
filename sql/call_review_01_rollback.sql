alter publication supabase_realtime drop table public.call_drafts;
drop trigger if exists bp_call_review_close on public.call_drafts;
drop function if exists public.bp_call_review_close();
drop table if exists public.call_review;
