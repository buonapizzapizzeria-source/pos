# STATE — Buona Pizza POS

آخر تحديث: الخميس 3 ديسمبر 2026، 18:30

> التاريخ التفصيلي في `DECISIONS.md`. الملف ده للحالة الحالية بس.

## قاعدة العمل على قاعدة البيانات (طلبك، 3/12)
القراءة والكتابة مسموحين، لكن **أي تعديل أو حذف أو migration على قاعدة المحل لازم يتعرض بوضوح وتتاخد موافقة صريحة قبل التنفيذ**.

## اللي اتنفّذ على المحل (3/12، كله بموافقتك)
| التغيير | اللي عمله | الرجوع |
|---|---|---|
| `drop_broken_bp36_cnt_trigger` | شال `bp36_cnt_t` (كان بيفشّل كل UPDATE على `bp36_data`). ✅ `cfg` و`menu_order` و`qs_learn2` اتحفظوا 17:44 | `create trigger bp36_cnt_t after update on public.bp36_data for each row execute function public.bp36_cnt();` (بيرجّع العطل) |
| `revoke_create_order_execute` | سحب تشغيل `create_order` من public/anon/authenticated ✅ | `grant execute on function public.create_order(jsonb,jsonb) to anon, authenticated;` |
| `add_get_track_settings` | دالة قراءة لإعدادات التتبّع (`fx, loy, phr, pack, quiz`) ✅ مستني نظرة على صفحة التتبّع | `drop function public.get_track_settings();` |
| `add_call_secret_store_and_check` | جدول `bp_hooks` (RLS، من غير سياسات) وسر `call_secret` ودالة `bp_call_secret_ok` (anon) | الأول رجّع السياسة (الصف اللي تحت)، وبعدين `drop function public.bp_call_secret_ok(); drop table public.bp_hooks;` |
| `incoming_calls_require_call_secret` | `calls_insert_anon`: anon بالسر بس. `calls_insert_staff`: authenticated بشرط `bp_is_staff()`. ✅ مكالمتين من MacroDroid بعد التفعيل رجّعوا 201 (18:10) | `drop policy calls_insert_anon on public.incoming_calls; drop policy calls_insert_staff on public.incoming_calls; create policy calls_insert_anon on public.incoming_calls for insert to anon, authenticated with check (true);` |
| نشر `order-notify` (18:21) | بتقرا `VAPID_SUBJECT`، `VAPID_PUBLIC_KEY`، `VAPID_PRIVATE_KEY`، `WEBHOOK_SECRET` من Edge Secrets. Verify JWT OFF. اشتغلت (boot) وردّت 401 من غير سر. **مستني طلب تجربة وإشعار** | إعادة نشر v14 (نفس الكود بالقيم مكتوبة جوه، `notify-order.ts`) |

**يتراقب:** استهلاك Realtime (D32: نزل بعد 30/11، نفس وقت آخر UPDATE ناجح؛ العلاقة مش مثبتة).

## مستني
1. طلب تجربة والتأكد إن الإشعار وصل (`order-notify`).
2. **D66:** ترفع `DECISIONS.md` المحدّث (اتبعت في الشات) مكان القديم، وبعدها يتمسح `claude/DECISIONS_D66.md`.
3. نظرة على صفحة التتبّع.
4. بعدها: مسودة القالب على مشروع Supabase تجريبي (`claude/WHITE_LABEL_PLAN.md`).

## الحالة الحالية (`main`)
| البند | القيمة |
|---|---|
| البيلد | `voice-v2026-12-03-b38.15` · commit `3e6e701`؛ بعده PR #538 (README بس) |
| الاعتماد | ✅ على الموبايل 3/12/2026 |
| الكاش | `sw.js` = `bp-pos-v287` · `sw-order.js` = `bp-order-v23` |
| نسخة الرجوع | b38.15 |
| المصدر | GitHub `buonapizzapizzeria-source/pos` |
| القاعدة | Supabase `jfgizazsjjgzyhqfngnl` |

## طريقة العمل (الكود)
- فرع (`b…`، `docs-…`، `fix/…`، `dev/…`، `feature/…`) وPR على `main`. **الدمج تلقائي** (D64)؛ للإيقاف: PR مسودة أو `no-auto-merge` أو `AUTO_MERGE_DISABLED=true`.
- تعديل واجهة أو كود أو `config/`: رقم كاش جديد في `sw.js` و`sw-order.js`.
- ترتيب النشر: SQL، `images.js`، `config/`، الصفحات، الـService Workers. الرجوع: Revert + رقم كاش جديد. بعد النشر افتح الكاشير مرتين.

## الملفات (`main`)
- الجذر: `index.html`، `order.html`، `track.html`، `register.html`، `rate.html`، `check.html`، `sw.js`، `sw-order.js`، `manifest.json`، `manifest-order.json`، `images.js`، `foto-menu.js`، الأيقونات وصور الـWallet، `README.md`.
- `config/`: `template.config.js` (v4)، `tenant.sample.js`، `tenant.js`، `brand/`. `sql/`: `b38.8_shop_settings.sql`.
- `logo.png` و`favicon.png` في الجذر شكلهم مكررين من `config/brand/` (اتأكد قبل المسح).

## مفتوح
- كارتا الولاء (Q20): رقم جديد وجهاز بتوكن، `WALLET_DEBUG`، الأدوار الأربعة. `get_loyalty_status` مفتوحة لـanon من غير حد طلبات.
- `smooth-api`: دالة مثال، مش بتظهر في الصفحات.
- مزامنة `shop_settings` بين جهازين ما اتبلّغتش.
- S4 (Q1)، `guessName` (Q13)، Satispay (Q23)، TTS فصحى، بحث Storico و`ui-engine` (Q21).
- تعليق أول `sw.js` ناقصه سطر v287. «Guida · دليل» مزدوج. «con speck e brie» و«due margherita e una coca»: تأكيد بالصوت.
- ملف مفتاح Google ممنوع يترفع في مكان عام.

## مفاتيح التحكم
- `BP_TIMER_ON` = `{s13_badge, s16_wake, s19_probe, s19_sync}` كلها true، و`s19_sync` لازم يفضل. `BP_TIMER_SLOW` = 3.
- `localStorage`: `bpPerf`، `bp_lang`، `bp_ar_extra`، `bp_guide_lang`، `bp_tpl_config_v1`، `bp_tpl_tenant_rev`، `bp_tpl_sync_pending`، `bp_auto_print`.
- `BP_PERF.itClean = 0`، `ops.printOnSave`، `ops.addressAutoFormat`. `supabase-js` = `2.119.2`.
