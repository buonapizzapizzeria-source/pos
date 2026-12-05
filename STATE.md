# STATE — Buona Pizza POS

آخر تحديث: السبت 5 ديسمبر 2026 (b38.29 في PR مسودة، مستني «ادمج»)

> التاريخ التفصيلي في `DECISIONS.md`. الملف ده للحالة الحالية بس.

## الشغل الحالي: نظام الشكاوى (D67 وD68)
| الجزء | الحالة |
|---|---|
| القاعدة (`complaints_01.sql`) | ✅ منفّذ على المحل 3/12 (فحص قراءة 4/12: 7 أسباب، 6 سياسات، trigger، صفر شكاوى). الملف في PR #545 |
| b38.16 وb38.17 (PR #545 و#547) | ✅ اتدمجوا واتنشروا 4/12 (00:26). لسه ما اتأكدوش على الموبايل والطابعة |
| القاعدة (`complaints_02.sql`) | ✅ منفّذ على المحل 4/12 (دوال فقط، اتطابقت مع الملف المختبَر) |
| b38.18 (PR #548) | ✅ اتدمج واتنشر 4/12 (00:37). أول شكوى حقيقية اتسجلت على طلب #1145 |
| b38.19 (PR #549) | ✅ اتدمج واتنشر 4/12. لسه ما اتأكدش على الموبايل |

## طي وفرد كروت Ordini (D83، b38.29)
- ⏳ PR مسودة، لسه ما اتدمجش. واجهة فقط. الكاش `bp-pos-v304` و`bp-order-v40`.
- الكارت المطوي 3 أسطر، ويفتح لوحده قبل الموعد بـ30 دقيقة. Storico من غير تغيير.
- للمدير والكاشير بس. المطبخ والسواق بيشوفوا الكروت كاملة.
- اتختبر في متصفح بطلبات وهمية بس.

## البحث الصوتي في الدليل (D82، b38.28)
- ✅ PR #561 اتدمج بموافقتك 5/12. واجهة فقط. الكاش `bp-pos-v303` و`bp-order-v39`.
- زر 🎤 جنب خانة البحث: بالاسم أو العنوان أو الرقم (إيطالي).
- اتختبر بمحرك صوت وهمي بس. مستني تجربة ميكروفون حقيقي على الموبايل.
- وكمان في «Pizza a gusti»: البحث بيعرض الاسم المطابق الأول، وبعده اللي فيه المكوّن، والقائمة بترجع لأولها.
- وزر الإضافة تحت في «Pizza a gusti» ما بقاش بيتقص على الشاشات الضيقة (النص بينزل سطرين).

## إعدادات الدليل (D81، b38.27، PR #560)
- ✅ اتدمج واتنشر 5/12 بموافقتك. **مستني تجربة الموبايل.** **واجهة فقط، مفيش تغيير في القاعدة.** الكاش `bp-pos-v302` و`bp-order-v38`.
- زر ⚙️ في الدليل: ملخص، فحص شامل، المكررة، الناقصة، الخاصة، السجل، وإظهار/إخفاء التنبيهات.
- اتختبر في متصفح بقاعدة وهمية بس.

## نشر b38.26 (5/12 صباحًا)
**مستني تجربة الموبايل للميزتين.**

### صور الأكواد بتصميم المحل (D80، PR #559)
- ✅ اتدمج بموافقتك. تبويب «🖼️ Grafiche» في Buoni e regali: Sconto % وGift Card (`config/brand/voucher-*`).
- الجملة الافتراضية على الصورة: `Valido per ordini tramite la nostra App Delivery` (تتعدل أو تتمسح).
- ⚠️ صفحة `order.html` مفيهاش خانة كود، والنظام مش بيقصر الكود على طلبات التطبيق. التطبيق من الكاشير.
- اتختبر في متصفح بقاعدة وهمية بس: مفيش واتساب ولا مسح باركود بكاميرا حقيقية.

### حماية دليل الهاتف (D79، PR #558)
- ✅ `sql/customers_01.sql` اتنفّذ على المحل 5/12 بموافقتك: جدولين بـRLS، 4 سياسات، anon ممنوع، الدوال مطابقة للملف، و228 عميل من غير أي تغيير. وPR #558 اتدمج.
- تجربة حفظ وتعارض وحالة خاصة وحذف اتعملت على القاعدة واتلغت بالكامل.
- عند التنفيذ: 21 رقم فيه تعارض أسماء و22 تعارض عناوين مستنيين المراجعة من فلاتر الدليل.
- لسه ما اتأكدش على الموبايل ولا مع حفظ طلب حقيقي.


## تنبيه الطلبات المتوازية غير المكتملة (D78، b38.24، PR #557)
- ✅ اتدمج 5/12 بطلبك. **مستني تجربة الموبايل.** مفيش تغيير في القاعدة. الكاش `bp-pos-v299` و`bp-order-v35`.
- اتختبر في متصفح على مقاسات موبايل وتابلت بس، مش على جهاز حقيقي ولا مع حفظ طلب حقيقي.

## أكواد الخصم والهدايا (D77، b38.23، PR #556)
- ✅ `sql/vouchers_01.sql` اتنفّذ على المحل 5/12 بموافقتك (فحص: 3 جداول، RLS، 7 سياسات، anon ممنوع، الدوال مطابقة للملف). وPR #556 اتدمج. **مستني تجربة الموبايل.**
- الكاش `bp-pos-v298` و`bp-order-v34`.
- اتختبر بقاعدة محلية ومتصفح بقاعدة وهمية بس. مفيش تجربة موبايل ولا كاميرا حقيقية ولا طباعة.
- تواريخ المناسبات المحلية (غير سان باسيانو 19/1) لازم تتأكد منك.

## صورة الشكوى (D76، b38.22)
- ✅ `sql/complaints_03_photo.sql` اتنفّذ على المحل 4/12 بموافقتك، وPR #554 اتدمج واتنشر. **مستني تجربة الموبايل.**
- اتختبر محليًا (قاعدة تجريبية + متصفح بقاعدة وهمية)، ولسه ما اتجربش على موبايل حقيقي.

## سجل المكالمات الذكي (D73)
| المرحلة | الحالة |
|---|---|
| 1 (PR #550، b38.20) | ✅ اتدمج واتنشر 4/12 |
| 2: ملخص اليوم، الوقت المنقضي، إعدادات، مدة المكالمة (b38.21، `bp-pos-v295`، `bp-order-v31`) | ✅ على `main`. لسه ما اتأكدش على الموبايل. مفيش تغيير في القاعدة |
| MacroDroid | ⏳ ماكرو «المدة» لسه ما اتعملش على الموبايل؛ **يتعمل بعد نشر b38.21** |

- `incoming_calls.duration_sec` فاضي لحد ما ماكرو المدة يتعمل.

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

## المشروع التجريبي للقالب (3/12) — ▶️ رجع يشتغل بطلبك 4/12 (المرحلة 3)
`Pizzeria Nuova Project` على منظمة Free منفصلة. **قاعدة المحل ما اتلمستش.** التسجيل الجديد والمجهول مقفولين.
- ✅ القاعدة اتعملت من المسودة على دفعات: 33 جدول (كلهم RLS)، 88 سياسة، 49 دالة (البصمات مطابقة للنسخة المحلية)، Realtime على 7 جداول، مفيش `create_order`، صلاحيات anon هي المتوقعة بس.
- ✅ المدير متضاف ومستخدمه مؤكد. `bp_hooks` فيه `notify_url` و`notify_secret` و`call_secret` (اتولّدوا جوه القاعدة).
- ✅ دوال Edge الست منشورة (`gemini-proxy` و`tts-eg` بـJWT، الباقي من غيره). **لسه ما اتجرّبتش، ومفيش أي Secrets متحطّة.**
- ✅ `get_online_menu` بقت تقرا `fee` و`free_from` من `bp_branch` (المسودة والتجريبي بس؛ قاعدة المحل زي ما هي). `free_from=0` معناها مفيش رسوم توصيل خالص.
- ⚠️ كمان ثابت في القالب: هدية الترحيب وحدها الأدنى في `wallet_welcome_status`، و`Europe/Rome` في `bp_customer_stats` وافتراضي `orders.created_at`.

## مستني
1. المرحلة 3: ✅ الواجهة المحايدة على `Pizzeria-Nuova/pos-demo`، ✅ الشكاوى على التجريبي (D75).
   - مستنيك: Settings ثم Pages ثم `main` (root)، وبعدين دخول المدير ومنيو وطلب وطباعة وorder/track.
   - الإشعارات مقفولة في التجريبي لحد b39 (مفتاح VAPID من `config`).
2. نظرة على صفحة التتبّع.

## الحالة الحالية (`main`)
| البند | القيمة |
|---|---|
| البيلد | `voice-v2026-12-05-b38.28` · PR #561 |
| الاعتماد | ⏳ b38.20: الشكل على الموبايل تمام (تأكيدك 4/12)؛ آخر معتمد كامل b38.15 |
| الكاش | `sw.js` = `bp-pos-v303` · `sw-order.js` = `bp-order-v39` |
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
- `config/`: `template.config.js` (v4)، `tenant.sample.js`، `tenant.js`، `brand/`. `sql/`: `b38.8_shop_settings.sql`، `complaints_01.sql`، `complaints_02.sql`، `complaints_03_photo.sql`، `vouchers_01.sql`، `customers_01.sql`.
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
