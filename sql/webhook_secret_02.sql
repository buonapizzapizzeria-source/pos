-- 2026-12-17 · تدوير سر الـwebhook. السر بيتولّد جوه القاعدة ومحدش بينسخه. order-notify و cust-notify بيقروه من bp_hooks.
insert into public.bp_hooks(key,value) select 'webhook_secret_old', value from public.bp_hooks where key='webhook_secret' on conflict (key) do nothing;
update public.bp_hooks set value = encode(extensions.gen_random_bytes(32),'hex') where key='webhook_secret' and exists (select 1 from public.bp_hooks where key='webhook_secret_old');
-- الرجوع: update public.bp_hooks set value=(select value from public.bp_hooks where key='webhook_secret_old') where key='webhook_secret';
-- بعد نجاح التجربة: delete from public.bp_hooks where key='webhook_secret_old'; وشيل قبول WEBHOOK_SECRET من الدالتين.
