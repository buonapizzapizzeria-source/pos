# STATE — Buona Pizza POS

آخر تحديث: الأربعاء 16 ديسمبر 2026 · التفاصيل التاريخية في `DECISIONS.md` (من D69) و`DECISIONS_ARCHIVE.md` (D1–D68) · الأقسام القديمة من الملف ده في `STATE_ARCHIVE.md`.

## الحالة الحالية (`main`)
| البند | القيمة |
|---|---|
| البيلد | `voice-v2026-12-16-b38.230` (في شاشة سحب اليومية: «سجّل اليومية بس» لما المبلغ صفر · قبلها b38.229 اسم العميل في مسودات المكالمات بيتحدث لوحده من سجل العملاء · قبلها b38.228 إصلاح قراءة صورة الأوردر: موديلات جوجل اللي بترفض thinking «minimal» ما بقتش تتشطب · قبلها b38.227 «تالياتا/بن كوتا/بوكو…» بتتكتب ملاحظة من غير Senza ولا +، ورقم اليومية ظاهر على كارت الأوردر في Ordini وStorico · قبلها b38.226 تعليقات التاريخ من رأس الصفحة اتنقلت لـdocs · قبلها b38.225 شيل CSS ميت · قبلها b38.224 مسودة المكالمة بتظهر أسرع + تقفيل المسودة اللي اتراجعت بالأوردر · قبلها b38.223 شيل كود ميت · قبلها b38.222: أسماء مفهومة لملفات src/ · قبلها b38.221: بلاطة «الإصدار» جوه Strumenti: رقم البيلد + الكاش، أخضر/برتقالي · قبلها b38.220 (مراجعة الكاسة: ملخص اليوم + الأونلاين اللي ما اتأكدش · نسخة الجهاز إعدادات فقط · قبلها b38.219 (جرس الأونلاين أعلى + نطق «Ordine online!» مرتين · قبلها b38.218 (جرس الأونلاين: فتح الصوت من أول لمسة + احتياطي <audio> + تجاهل الكتم · قبلها b38.217 (📦 نسخة الجهاز: تصدير/استيراد إعدادات localStorage في ملف JSON · قبلها b38.216 (تنبيه قوي للأوردر الأونلاين: جرس مزدوج + اهتزاز + لافتة ثابتة تتكرر · قبلها b38.215 (خيارين تجريبيين جوه «🎙️ Funzioni vocali» بيشتغلوا على 🎤 صفحة Nuovo: ⏱️ كتابة أسرع + ⚡ ميكروفون مستمر · قبلها b38.214 (ميكروفون مستمر تجريبي ⚡ (مقفول افتراضيًا) + لوج بيسجّل الفجوة والتأخير · قبلها b38.213 قاعدة صوت: «o la coca» = «e una coca» · قبلها b38.212 الأزرار العايمة على الحافة بتدخل جوّه وبيبان شريط صغير، أول لمسة بتطلّعها والتانية بتنفّذ · قبلها b38.211 زرار «رجّع كمسودة» بيظهر كمان للمسودة المخفية/المقفولة بطلب · قبلها b38.210 شاشة مسودات المكالمات عايمة: بتتسحب وتتصغّر ومش بتقفل الشغل، والرقم من اسم ملف التسجيل · قبلها b38.209 مكالمة=مسودة مستقلة) |
| الكاش | `sw.js` = `bp-pos-v517` · `sw-order.js` = `bp-order-v253` (صور: `bpimg-v1`) |
| نسخة الرجوع المعتمدة القديمة | b38.15 (`3e6e701`) |
| المصدر | GitHub `buonapizzapizzeria-source/pos` (**عام**) |
| القاعدة | Supabase `jfgizazsjjgzyhqfngnl` |
| الاعتماد على الأجهزة | b38.20 (الشكل) وb38.38 (الصور والكود والـQR والطباعة) معتمدين. Ibrido 2 معتمد 7/12 (D118). **من b38.39 لحد b38.81 لسه ما اتأكدش على الموبايل والطابعة** (ما عدا اللي اتذكر في DECISIONS) |

## مستني منك
- **الطباعة (b38.182):** اطبع أوردر فيه Menu و senza/extra وشوف حجم كلمة MENU وسطور القلم على الطابعة.
- **order.html (b38.173):** تجربة على الموبايل: (1) افتح الصفحة، غيّر سعر أو وقّف صنف من الكاشير، وشوف إنه اتحدّث خلال نص دقيقة. (2) وهو في السلة غيّر السعر واضغط إرسال على طول: المفروض يقف ويطلب تأكيد تاني. (3) أوردر عادي ونص ونص يتبعتوا من غير رسالة.
- **الفتح والستارة (b38.142 ← b38.164):** لسه محتاج: تفتح `?curtainlog` 3–5 مرات وتبعت الأرقام، وبعدها نقرر نشيل الستارة (D213). التفاصيل في `STATE_ARCHIVE.md`.
- **تلفزيون TCL (b38.102):** Refresh، «Avvia schermo»، شوف الـQR و سلاسة الحركة، ونادي أوردر واسمع القراءة، وجرّب «Richiama» (الوقت ما يرجعش صفر). افتح الكاشير مرتين الأول.
- **صور مطلوبة منك:** Zola، Salsiccia e Scamorza، Speck Rucola Grana، Chips.
0. **تجربة وضع الصالة (b38.97)** على التابلت والموبايلات والتلفزيونين قبل أي مناسبة: الرقم، ورقة الطباعة والـQR، التسليم والتحصيل، صوت التلفزيون، مكان زرار 📣.
1. تجربة الأجهزة: سكرول Storico (b38.42)، البلاطات والكتابة السريعة (b38.41)، طابور الطباعة وشكل الإيصال (b38.43 وما بعده)، أوامر Baby والصوت (b38.52 إلى b38.81).
2. ✅ `sql/vouchers_02_delete.sql` اتنفّذ على القاعدة 7/12 بموافقتك (سياسة `v_delete` للمدير بس، متحقق منها في `pg_policies`). جرّب زرار 🗑️ حذف الأكواد.
3. المشروع التجريبي للقالب: Settings ثم Pages ثم `main` على `Pizzeria-Nuova/pos-demo`، وبعدين تجربة المدير والمنيو والطلب والطباعة وorder/track. الإشعارات مقفولة فيه لحد b39.
4. نظرة على صفحة التتبّع (`get_track_settings`).
5. كروت Storico المطوية (مقترح D96): من غير رد.

## قاعدة العمل على قاعدة البيانات (طلبك 3/12)
القراءة والكتابة مسموحين، لكن **أي تعديل أو حذف أو migration على قاعدة المحل لازم يتعرض بوضوح وتتاخد موافقة صريحة قبل التنفيذ**.
آخر تعديل بيانات: 7/12 توحيد مكوّنات 86 صنف (Pomodoro ثم Mozzarella)، ونسخة احتياطية `menu_desc_backup_20261207` (D135). جداول SQL المنفّذة وتاريخها في `STATE_ARCHIVE.md` وDECISIONS.

## طريقة العمل (الكود)
- فرع (`b…`، `docs-…`، `fix/…`، `dev/…`، `feature/…`) وPR على `main`. **الدمج تلقائي** (D64) للـPR غير المسودة؛ للإيقاف: PR مسودة أو `no-auto-merge` أو `AUTO_MERGE_DISABLED=true`.
- **من b38.147 الدمج بيستنى كل الفحوصات تنجح** (`check-build` + `predeploy`: static وsmoke). لو فحص فشل الـPR بيفضل مفتوح لحد الإصلاح. قبل الـpush: `python3 tools/predeploy/static_checks.py` و`python3 tools/predeploy/smoke.py` (D195). شيل طبقة مقصود = label `allow-layer-removal`.
- تعديل واجهة أو كود أو `config/`: رقم كاش جديد في `sw.js` و`sw-order.js`، وتحديث `BP_BUILD` والعنوان في `index.html`.
- ترتيب النشر: SQL، `images.js`، `config/`، الصفحات، الـService Workers. الرجوع: Revert + رقم كاش جديد. بعد النشر افتح الكاشير مرتين.
- المستودع عام: مفيش أرقام زباين ولا أسرار في ملفات التوثيق.

## الملفات (`main`)
- الجذر: `index.html`، `order.html`، `track.html`، `register.html`، `rate.html`، `check.html`، `sw.js`، `sw-order.js`، `sw-track.js`، `manifest.json`، `manifest-order.json`، `images.js`، `img/foto-menu.js` (2.8MB، اتنقل في b38.83)، `img/`، الأيقونات وصور الـWallet، `README.md`، `DECISIONS.md`، `DECISIONS_ARCHIVE.md`، `STATE.md`، `STATE_ARCHIVE.md`.
- `config/`: `template.config.js` (v4)، `tenant.sample.js`، `tenant.js`، `brand/` (شعار، أيقونة، أكواد الخصم). `sql/`: `b38.8_shop_settings`، `complaints_01..03`، `vouchers_01..02`، `customers_01`، `turni_01`، `sala_01..06`، `complaints_04_3days`. `supabase/functions/cust-notify` (إشعار الزبون)، `supabase/functions/cc-photo` (صورة شكوى الزبون، اتنشرت 9/12).
- `logo.png` و`favicon.png` اتمسحوا من الجذر في b38.84 (النسخة الوحيدة في `config/brand/`). اتفحصت دوال Edge (`wallet-issue` و`wallet-sync` و`order-notify`) ومفيش حد بيستخدمهم، و`wallet-logo.png` ملف تاني بيفضل.

## مفتوح
- القالب الأبيض: المرحلة 4 (b39): VAPID من `config/`، إزالة «BUONA PIZZA» الثابتة (حوالي 12 مكان في `index.html` ثم `manifest*.json`)، وmanifest وصور لكل فرع. خطة كاملة في `claude/WHITE_LABEL_PLAN.md`.
- كارتا الولاء (Q20): رقم جديد وجهاز بتوكن، `WALLET_DEBUG`، الأدوار الأربعة. `get_loyalty_status` مفتوحة لـanon من غير حد طلبات.
- `smooth-api`: دالة مثال مش بتظهر في الصفحات. مزامنة `shop_settings` بين جهازين ما اتبلّغتش.
- S4 (Q1)، `guessName` (Q13)، Satispay (Q23)، TTS فصحى، بحث Storico و`ui-engine` (Q21).
- «Guida · دليل» مزدوج. «con speck e brie» و«due margherita e una coca»: تأكيد بالصوت. ملف مفتاح Google ممنوع يترفع في مكان عام.
- الأداء: `index.html` 4.5MB و169 سكريبت و164 `setInterval`.

## مفاتيح التحكم
- `BP_TIMER_ON` = `{s13_badge, s16_wake, s19_probe, s19_sync}` كلها true، و`s19_sync` لازم يفضل. `BP_TIMER_SLOW` = 3.
- `localStorage`: `bp_grid_early` ('0' = الشبكة تستنى حدث تاني زي قبل b38.161)، `bp_top_cache` ('0' = Top يستنى الأوردرات زي قبل b38.160)، `bp_dp_early` ('0' = زرار الطباعة يستنى 1.5 ث)، `bp_nav_obs` ('0' = الشريط السفلي يستنى المؤقت زي قبل b38.157)، `bp_grid_same` ('0' = الشبكة تتبني من جديد كل مرة)، `bp_bg_inline` ('0' = خلفية البلاطة تتضاف بعد البناء زي قبل b38.155)، `bp_cc_inline` ('0' = لون البلاطة يتكتب بعد البناء زي قبل b38.154)، `bp_ing_lazy` ('0' = تقطيع صور المكونات كلها عند الفتح زي قبل b38.148)، `bp_tick_first` ('0' = مؤقتات الواجهة تستنى أول دورة كاملة زي قبل b38.148)، `bp_tick_load` ('0' = المؤقتات تشتغل وقت تحميل الصفحة زي قبل b38.149)، `bp_hover_now` ('1' = مسح hover عند load زي قبل b38.153)، `bpPerf`، `bp_lang`، `bp_ar_extra`، `bp_guide_lang`، `bp_tpl_config_v1`، `bp_tpl_tenant_rev`، `bp_tpl_sync_pending`، `bp_auto_print`، `bp_print_chunk`، `bp_print_delay`، `bp_curtain`، `bp_curtain_max`، `bp_css_early`، `bp_curtain_strict`، `bp_wguard`، `bp_early_ui`، `bp_ibr1_pen`، `bp_marks`، `bp_wa_chips`، `bp_sala_bar_min`.
- `BP_PERF.itClean = 0`، `ops.printOnSave`، `ops.addressAutoFormat`، `ops.receiptStyle` (compact / ibrido1 / ibrido2 / legacy). `supabase-js` = `2.119.2`.

## سجل البيلدات
القديم (b38.43 ← b38.164) في `STATE_ARCHIVE.md`، والقرارات من D214 لآخر واحد في `DECISIONS.md`.
