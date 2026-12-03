# STATE — Buona Pizza POS

آخر تحديث: الجمعة 4 ديسمبر 2026، 00:45

> التاريخ التفصيلي في `DECISIONS.md`. الملف ده للحالة الحالية بس.

## الشغل الحالي: نظام الشكاوى (D67 وD68)
| الجزء | الحالة |
|---|---|
| القاعدة (`complaints_01.sql`) | ✅ منفّذ على المحل 3/12 (فحص قراءة 4/12: 7 أسباب، 6 سياسات، trigger، صفر شكاوى). الملف في PR #545 |
| الكاشير والطباعة (b38.16، `bp-pos-v290`، `bp-order-v26`) | PR #545 **مسودة، ما اتدمجش**، وما اتجرّبش على الموبايل. فيه كمان إصلاح `rate.html` (D69). هتدمجه صباح 4/12 |
| القاعدة (`complaints_02.sql`) | ✅ منفّذ على المحل 4/12 (دوال فقط، اتطابقت مع الملف المختبَر) |
| b38.17 (`bp-pos-v291`، `bp-order-v27`): السجل، تنبيه المطبخ/البيتزايولو/السواق، `track.html`، تنبيه الأونلاين، قسم الإدارة | PR **مسودة** فوق #545؛ يتدمج **بعد** تجربة #545. اتجرّب آليًا بقاعدة وهمية بس، مش على الموبايل |

## قاعدة العمل على قاعدة البيانات (طلبك، 3/12)
القراءة والكتابة مسموحين، لكن **أي تعديل أو حذف أو migration على قاعدة المحل لازم يتعرض بوضوح وتتاخد موافقة صريحة قبل التنفيذ**.

## اللي اتنفّذ على المحل (3/12، كله بموافقتك)
| التغيير | اللي عمله | الرجوع |
|---|---|---|
| `drop_broken_bp36_cnt_trigger` | شال `bp36_cnt_t` (كان بيفشّل كل UPDATE على `bp36_data`). ✅ `cfg` و`menu_order` و`qs_learn2` اتحفظوا 17:44 | `create trigger bp36_cnt_t after update on public.bp36_data for each row execute function public.bp36_cnt();` (بيرجّع العطل) |
| `revoke_create_order_execute` | سحب تشغيل `create_order` من public/anon/authenticated ✅ | `grant execute on function public.create_order(jsonb,jsonb) to anon, authenticated;` |
| `add_get_track_settings` | دالة قراءة لإعدادات التتبّع (`fx, loy, phr, pack, quiz`) ✅ مستني نظرة على صفحة التتبّع | `drop function public.get_track_settings();` |
| `add_call_secret_store_and_check` | جدول `bp_hooks` (RLS، من غير سياسات) وسر `call_secret` ودالة `bp_call_secret_ok` (anon) | الأول رجّع السياسة (الصف اللي تحت)، وبعدين `drop function public.bp_call_secret_ok(); drop table public.bp_hooks;` |
| `incoming_calls_require_call_secret` | `calls_insert_anon`: anon بالسر بس. `calls_insert_staff`: authenticated بشرط `bp_is_staff()`. ✅ مكالمتين من MacroDroid بعد التفعيل رجّعوا 201 | `drop policy calls_insert_anon on public.incoming_calls; drop policy calls_insert_staff on public.incoming_calls; create policy calls_insert_anon on public.incoming_calls for insert to anon, authenticated with check (true);` |
| نشر `order-notify` | بتقرا أسرارها الأربعة من Edge Secrets. Verify JWT OFF. ✅ **الإشعار وصل على الموبايل، وكارت Google Wallet اتحدّث في طلب التجربة** (تأكيدك 3/12) | إعادة نشر v14 (نفس الكود بالقيم مكتوبة جوه، `notify-order.ts`) |

**يتراقب:** استهلاك Realtime (D32: نزل بعد 30/11، نفس وقت آخر UPDATE ناجح؛ العلاقة مش مثبتة).

## المشروع التجريبي للقالب (3/12) — ⏸️ متوقف مؤقتًا من 4/12 (D68)
`Pizzeria Nuova Project` على منظمة Free منفصلة. **قاعدة المحل ما اتلمستش.** التسجيل الجديد والمجهول مقفولين.
- ✅ القاعدة اتعملت من المسودة على دفعات: 33 جدول (كلهم RLS)، 88 سياسة، 49 دالة (البصمات مطابقة للنسخة المحلية)، Realtime على 7 جداول، مفيش `create_order`، صلاحيات anon هي المتوقعة بس.
- ✅ المدير متضاف ومستخدمه مؤكد. `bp_hooks` فيه `notify_url` و`notify_secret` و`call_secret` (اتولّدوا جوه القاعدة).
- ✅ دوال Edge الست منشورة (`gemini-proxy` و`tts-eg` بـJWT، الباقي من غيره). **لسه ما اتجرّبتش، ومفيش أي Secrets متحطّة.**
- ✅ `get_online_menu` بقت تقرا `fee` و`free_from` من `bp_branch` (المسودة والتجريبي بس؛ قاعدة المحل زي ما هي). `free_from=0` معناها مفيش رسوم توصيل خالص.
- ⚠️ كمان ثابت في القالب: هدية الترحيب وحدها الأدنى في `wallet_welcome_status`، و`Europe/Rome` في `bp_customer_stats` وافتراضي `orders.created_at`.

## مستني
1. (متوقف) المرحلة 3 للقالب: واجهة تجريبية محايدة في مستودع منفصل (D66)؛ الإشعارات محتاجة مفتاح VAPID من `config` (b39).
   - شرط: الواجهة التجريبية لازم تتنشر على **عنوان مختلف** (منظمة GitHub مجانية جديدة)، لأن مستودع تاني على نفس الحساب بيشارك `localStorage` وCache Storage مع كاشير المحل.
2. نظرة على صفحة التتبّع.

## الحالة الحالية (`main`)
| البند | القيمة |
|---|---|
| البيلد | `voice-v2026-12-03-b38.15` · commit `3e6e701`؛ بعده PRs توثيق، وتغيير رقم المثال في `config/tenant.js` |
| الاعتماد | ✅ على الموبايل 3/12/2026 |
| الكاش | `sw.js` = `bp-pos-v288` · `sw-order.js` = `bp-order-v24` |
| نسخة الرجوع | b38.15 |
| المصدر | GitHub `buonapizzapizzeria-source/pos` (**عام**) |
| القاعدة | Supabase `jfgizazsjjgzyhqfngnl` |

## طريقة العمل (الكود)
- فرع (`b…`، `docs-…`، `fix/…`، `dev/…`، `feature/…`) وPR على `main`. **الدمج تلقائي** (D64)؛ للإيقاف: PR مسودة أو `no-auto-merge` أو `AUTO_MERGE_DISABLED=true`.
- تعديل واجهة أو كود أو `config/`: رقم كاش جديد في `sw.js` و`sw-order.js`.
- ترتيب النشر: SQL، `images.js`، `config/`، الصفحات، الـService Workers. الرجوع: Revert + رقم كاش جديد. بعد النشر افتح الكاشير مرتين.
- المستودع عام: مفيش أرقام زباين ولا أسرار في ملفات التوثيق.

## الملفات (`main`)
- الجذر: `index.html`، `order.html`، `track.html`، `register.html`، `rate.html`، `check.html`، `sw.js`، `sw-order.js`، `manifest.json`، `manifest-order.json`، `images.js`، `foto-menu.js`، الأيقونات وصور الـWallet، `README.md`، `DECISIONS.md`، `STATE.md`.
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
