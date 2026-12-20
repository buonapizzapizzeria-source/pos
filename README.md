# POS Pizzeria — قالب أبيض (White-label)

نظام كاشير ومطبخ وطلب أونلاين لأي بيتسرية أو مطعم. بيشتغل من الموبايل والتابلت ببرامج مجانية:

- **الاستضافة:** GitHub Pages.
- **قاعدة البيانات واللحظي والدخول:** Supabase.
- **الصوت:** التعرف على الكلام في المتصفح.
- **الذكاء الاصطناعي:** Gemini، ومش لازم يكون شغال.

الفرع الحالي «Buona Pizza» إعداداته في `config/tenant.js` و`config/brand/`. **القالب لسه مش نضيف بالكامل:** فيه اسم ثابت في بعض المطبوعات والتقارير، وملفات الـmanifest والصور والأيقونات في الجذر تخص الفرع الحالي، ومفيش SQL تأسيسي لفرع جديد.

[![📖 الدليل التفصيلي خطوة بخطوة · Guida passo passo](https://img.shields.io/badge/%F0%9F%93%96-%D8%A7%D9%84%D8%AF%D9%84%D9%8A%D9%84%20%D8%A7%D9%84%D8%AA%D9%81%D8%B5%D9%8A%D9%84%D9%8A%20%C2%B7%20Guida%20passo%20passo-c8281e?style=for-the-badge)](https://buonapizzapizzeria-source.github.io/pos/docs/guide/)

الدليل بالعربي والإيطالي، وبيشرح كل شاشة وميزة بخطوات، ومناسب لأي موظف جديد. نفس المحتوى جوه البرنامج من زر «📖».

> آخر بيلد: **b38.91** (`index.html`، متبني من `src/`) · كاش `sw.js` = `bp-pos-v378` · كاش `sw-order.js` = `bp-order-v114`.
> ✅ **b38.15 معتمد على الموبايل (3/12/2026)** ونسخة الرجوع القديمة (commit `3e6e701`). Ibrido 2 (الإيصال) معتمد 7/12.
> الحالة الحالية في `STATE.md`، والقرارات في `DECISIONS.md` (من D341) و`DECISIONS_ARCHIVE.md` (D1–D68) و`DECISIONS_ARCHIVE_2.md` (D69–D340).

---

## 0. Semplicità — الملخص السريع (اقراه الأول)

### للكاشير وقت الزحمة

| عايز تعمل | اعمل كده |
|---|---|
| تملي أوردر بسرعة | دوس 🎤 في المنيو واتكلم عادي، ممكن تقف ثانية بين الأصناف. المايك بيقفل لوحده بعد حوالي 1.7 ثانية سكوت، أو دوس 🎤 تاني. |
| أوردر طويل أو مكالمة | «🎙️ Parla Ora»: بيفضل يسمع لحد ما تدوس Stop وبعدين «✨ Estrai Ordine». |
| تمسح النص اللي كتبته أو اتقال | «🗑️ Cancella tutto · مسح الكل»: ضغطة واحدة، والسلة والعميل ما بيتلمسوش. |
| تفضي السلة وتسيب العميل | قول أو اكتب «cancellare tutto» أو «cancella tutto» أو «svuota tutto» أو «svuota il carrello» أو «امسح الكل». |
| تشيل صنف واحد | «togli la diavola» / «cancella la margherita» / «شيل الديافولا». |
| ترجع في آخر أمر | «annulla». |
| صنف زي اللي قبله | «uguale» / «altre due» / «زيها». |
| طاولة / تيك أواي / توصيل | «mangia qui» أو «tavolo 5» = Tavolo · «da portare via» أو «passo io» = Asporto · «me la portate» أو عنوان = Consegna. |
| الدفع | «pago con carta» / «bancomat» = Carta · «contanti» = Contanti · «satispay» = Carta/POS. |

### قواعد يومية

1. **بعد أي تحديث:** افتح الكاشير **مرتين**، التانية هي اللي بتشغّل النسخة الجديدة. اتأكد من رقم البيلد في العنوان، مثلًا `POS Pro v94 · b38.82`.
2. **السلة** بتتمسح بالأمر أو بـ🧹. **النص** بيتمسح بـ🗑️ Cancella tutto. **لوج الصوت** بيتمسح بـ«❌ Svuota log voce»، وده في صندوق منفصل تحت.
3. **المحلل بيدوّر في المنيو الأول.** «margherita con tonno» = **Tonno** بسعر المنيو، و«margherita con zucchine, melanzane e peperoni» = **Ortolana**. لو مفيش صنف قريب، الحاجات اللي بعد «con» بتبقى إضافات.
4. **الافتراضيات** (النوع، الدفع، الطباعة عند الحفظ) بتتظبط من الإعدادات ← «⚙️ Predefiniti». أي كلمة صريحة في الكلام بتغلب الافتراضي.
5. **لو المحلل غلط في كلمة:** صححها من شاشة المراجعة أو ضيفها من الإعدادات ← «📖 Dizionario vocale» ← Personalizzate.
6. **من غير إنترنت:** الكاشير بيفتح من الكاش والأوردرات بتتحفظ على الجهاز وبتترفع لما النت يرجع. الإعدادات اللي اتعدلت من غير دخول بتترفع بعد دخول الموظف.

---

## 1. خريطة الملفات والمسارات (مستودع GitHub، فرع `main`)

| المسار | المحتوى | ملاحظات |
|---|---|---|
| `index.html` | (متبني من `src/` بـ`python3 tools/bpsrc.py build`، شوف `src/README.md`) الكاشير كله: Ordine rapido، المنيو، السلة، الصوت، الطلبات، Storico، المطبخ KDS، Pizzaiolo، Giro Consegne، DayCash، Acquisti، الإعدادات، الطباعة | ملف واحد كبير (حوالي 4.5 MB، 169 وسم script). المحرك والهوية من `config/`. |
| `order.html` | طلب الزبون أونلاين، و`?tavolo=N` لطلب الطاولة بالـQR | بيقرا `config/` بوضع public، يعني من غير كتابة في localStorage. |
| `track.html` | تتبع الطلب للزبون | وقت التحضير من `bp36_data.prep_settings`. |
| `register.html` | تسجيل كارتا الولاء (Google Wallet) | بيستخدم `wallet_register`. الرقم المسجّل قبل كده ما بيرجعش بياناته. |
| `rate.html` | تقييم، و5 نجوم بتوديك لـGoogle | الرابط من `restaurant.reviewUrl`. |
| `sw.js` | Service Worker الكاشير | **في الجذر بس.** الاسم `bp-pos-vNNN`. |
| `sw-order.js` | Service Worker صفحة الطلب، scope `./order.html` | **في الجذر بس.** الاسم `bp-order-vNN`. |
| `icon-scan-180/192/512.png` | أيقونة اختصار ماسح الأكواد (b38.87) | |
| `manifest.json` / `manifest-order.json` | تثبيت التطبيق | **في الجذر بس.** الأيقونات في الجذر. |
| `images.js` + `img/` | فهرس صور المنيو (162)؛ الصور نفسها ملفات في `img/` باسم بصمة المحتوى (من b38.38) | ارفعه **قبل** `index.html` لو اتغيّر. |
| `img/foto-menu.js` | صور صفحة الطلب (2.8 MB base64 جوه الملف) | اتنقل لـ`img/` في b38.83 مع باقي الصور. |
| `STATE.md` / `STATE_ARCHIVE.md` | الحالة الحالية / القديم | |
| `DECISIONS.md` / `DECISIONS_ARCHIVE.md` / `DECISIONS_ARCHIVE_2.md` | القرارات من D341 / D1–D68 / D69–D340 | |
| `check.html` | فحص ومقارنة بيلدين | `check.html?f=index.html`. |
| `config/template.config.js` | **المحرك الموحد** TemplateConfig v4 | قالب عام. مفتاح التخزين `bp_tpl_config_v1`، وفيه FeatureFlags ووضع public والمزامنة. |
| `config/tenant.sample.js` | حزمة فرع فاضية ومحايدة | انسخها `tenant.js` لأي فرع جديد. |
| `config/tenant.js` | بيانات الفرع الحالي | الاسم والشوارع والطاولات والرسوم ورابط Supabase ومفتاح **anon** العام. |
| `config/brand/logo.png`, `favicon.png` | هوية الفرع | |
| `sql/*.sql` | سكريبتات القاعدة | مثلًا `sql/b38.8_shop_settings.sql`. اتنفّذ من SQL Editor. |
| `src/` + `tools/bpsrc.py` | أجزاء `index.html` وأداة البناء (شوف `src/README.md`) | عدّل الأجزاء ثم `build` |
| `docs/guide/index.html` | الدليل التفصيلي (متولّد من بيانات دليل البرنامج بـ`python3 tools/build_guide.py`) | عربي وإيطالي |
| `.github/workflows/` | `auto-merge`، `check-build`، `build-index` | |
| `README.md` | الملف ده | |

**ممنوع:**
- أي مفتاح سري في الملفات العامة: `service_role`، أو مفتاح حساب خدمة Google (ملف JSON)، أو Gemini، أو Maps، أو PIN.
- مفاتيح Gemini وMaps والـPIN بتتحط من شاشة الإعدادات على الجهاز، وعمرها ما بتترفع.
- مفتاح Google Wallet مكانه أسرار Edge Function بس.
- `sw.js` و`manifest-order.json` عمرهم ما يتحطوا جوه `claude/` أو أي فولدر.

**ترتيب التحميل في `index.html`:**
1. `config/template.config.js`
2. `config/tenant.js` (بيملا الفاضي بس، والحقول اللي في `enforce` بتتفرض مرة لكل `rev`)
3. `bpTplBoot`: لو `config/` ما اتحمّلش، بيقرا الإعدادات المحفوظة على الجهاز.
4. باقي الكود.

---

## 2. الكاشير (`index.html`)

### الشاشات

- **Ordine (pos64):**
  - صف «Piano orari · 🧹 · ▾»، وأزرار Domicilio / Ritiro / Tavolo.
  - بيانات العميل: الاسم والتليفون والعنوان والملاحظات.
  - المنيو بالبحث والكيبورد الخاص والـ🎤، والسلة، والحفظ.
- **Ordine rapido:** أيقونات: Parla، Scrivi، Foto، Chiamata (ملف مكالمة مسجّلة)، وغيرهم.
- **Strumenti / voiceOrderBox:**
  - خانة النص، وأزرار «✨ Estrai Ordine» و«🤖 Estrai con AI» و«🗑️ Cancella tutto».
  - تحتهم صندوق «🗂️ Registro voce»: Log voce، ☁️ استرجاع، 📋 SQL، ❌ Svuota log voce.
- **الطلبات / Storico / KDS / Pizzaiolo / Giro Consegne:**
  - في Giro كل محطة فيها 📞 تليفون و📍 خرائط.
- **DayCash / Acquisti / الإعدادات / الترجمة.**

### الطباعة

| الطبقة (`bpAddPrintReceiptLayer`) | الوظيفة |
|---|---|
| 30 | رقم الطلب وسؤال «COPIA؟» لو اتطبع قبل كده. «Annulla» = ما يطبعش. |
| 25 | **طابور الطباعة (b38.43):** كل طباعة 80mm (يدوي، Salva+Stampa، تلقائي، إعادة) بتدخل طابور وظيفة واحدة في المرة + 300ms راحة. ضغطتين على نفس الإيصال = طباعة واحدة. بيرجّع الإيصال زي ما كان وقت الضغطة لو طباعة تانية سبقته. |
| 20 | ESC/POS مباشر لـ80mm. لو فشل بيروح لطباعة المتصفح على طول، من غير طباعة حرارية تانية. |
| 10 | RawBT. |
| الأساس | `window.print()`، وبعدها الطلب Nuovo بيبقى «In preparazione». |

**شكل الإيصال (`ops.receiptStyle`، من الإعدادات «Stile ricevuta»):** `compact` (الافتراضي) · `ibrido1` · `ibrido2` (معتمد 7/12) · `legacy` (الكلاسيكو: المسار الأصلي بدون طابور ولا تقطيع). أي خطأ في ibrido بيرجّع compact. مفتاح `localStorage.bp_ibr1_pen='0'` بيقفل خط القلم في Ibrido 1، و`bp_marks='ascii'` بيرجّع علامات النص بدل الرموز المعرّفة.

**الإرسال للطابعة (b38.43):**
- كل البايتات (RawBT وUSB وBLE وSerial وجسر WiFi) بتعدّي من الطابور نفسه، فمستحيل بايتات طباعتين تتخلط.
- RawBT والجسر بيتبعتوا على دفعات **512 بايت كل 30ms**. لو حصلت مشكلة بعد ما جزء راح، **ما بنعيدش** الإرسال بالـintent (عشان ما تتضاعفش الورقة)؛ بيظهر تنبيه والسجل بيسجّل الفشل.
- مفاتيح الطوارئ (localStorage): `bp_print_chunk` = حجم الدفعة (`0` = إرسال واحد زي زمان)، `bp_print_delay` = الانتظار بالمللي ثانية.
- **سجل آخر 20 طباعة:** `localStorage.pos_print_logs` و`window._printLogs` (أو `bpPrintLogs()` في الكونسول): الوقت، رقم الطلب، المسار (RawBT-WS / RawBT-Intent / USB / BLE / Serial / Relay-WiFi-WS)، الحجم، عدد الدفعات، النتيجة.
- `sanitizeEscPosText` و`encodeEscPosText(s, cp)`: يشيلوا الإيموجي وحروف التحكم، و€ = 0xD5 في CP858. وكل ticket بيبدأ بـ`ESC @` ثم `ESC t 19`.

**الطباعة عند الحفظ (`ops.printOnSave`):**
- بتشتغل على طلب **جديد** بس، عن طريق طبقة `bpAddSaveLayer(5)`.
- ما بتشتغلش مع «Salva + Stampa»، ولا لو 🖨️ Auto شغال، ولا على جهاز «متابعة».

### الأوفلاين

- `sw.js` بيخزّن: `index.html`، `images.js`، `config/`، الأيقونات، و`supabase-js@2.119.2`.
- الحفظ من غير نت بيتعمل بطبقة الحفظ 10، والطلب بيترفع لما النت يرجع.

---

## 2.5 الميزات الجديدة بإيجاز (b38.16 → b38.90)

كل بند له شرح تفصيلي خطوة بخطوة في [الدليل](https://buonapizzapizzeria-source.github.io/pos/docs/guide/):

| الميزة | باختصار | شرح تفصيلي |
|---|---|---|
| 🎟️ الأكواد والهدايا | إنشاء كود خصم أو Gift Card بصورة وQR، مسحه عند الكاشير، حذفه للمدير | [📖](https://buonapizzapizzeria-source.github.io/pos/docs/guide/#buoni) |
| ⚠️ الشكاوى | تسجيل شكوى بصورة وأولوية، الطلب يتلوّن بالأحمر | [📖](https://buonapizzapizzeria-source.github.io/pos/docs/guide/#reclami) |
| 📞 سجل المكالمات | مين اتصل، المتأخر، مكالمات بلا طلب | [📖](https://buonapizzapizzeria-source.github.io/pos/docs/guide/#chiamate) |
| 📒 دليل العملاء المحمي | بيانات الاسم والعنوان ما بتتكتبش فوقها، دمج المكرر، بحث صوتي | [📖](https://buonapizzapizzeria-source.github.io/pos/docs/guide/#rubrica) |
| 🤝 تسليم الوردية وPAGATO | عدّ الدرج، تسليم، البطاقة المحصّلة وغير المدفوع | [📖](https://buonapizzapizzeria-source.github.io/pos/docs/guide/#turni) |
| 🖨️ الطباعة وأشكال الإيصال | Compatto / Ibrido 1 / Ibrido 2 / Classico، طابور الإرسال | [📖](https://buonapizzapizzeria-source.github.io/pos/docs/guide/#stampa) |
| 🍕 Baby والمكوّن النافد | Baby، Sostituisci مجاني، وصفة مطابقة، طلبات متوازية | [📖](https://buonapizzapizzeria-source.github.io/pos/docs/guide/#ordineplus) |
| 📲 اختصار الشاشة الرئيسية | فتح الماسح بلمسة (أندرويد/آيفون) والجزيرة | [📖](https://buonapizzapizzeria-source.github.io/pos/docs/guide/#home) |
| 🔄 التحديث ورقم البيلد | ليه نفتح مرتين وإزاي أتأكد من الإصدار | [📖](https://buonapizzapizzeria-source.github.io/pos/docs/guide/#aggiorna) |
| 🏗️ فرع جديد | خطوات استخدام القالب لمطعم آخر | [📖](https://buonapizzapizzeria-source.github.io/pos/docs/guide/#nuovolocale) |

---

## 3. المنيو والسلة

- **مصدر المنيو:** Supabase (`loadMenu` ← `allMenu`). اللي بيستخدمه المحلل هو `getActiveMenu()`، يعني الأصناف المفعّلة بس.
- **المقاس:** Normale أو Maxi. Maxi موجود بس للأصناف اللي ليها `price_maxi`.
- **الإضافات:** سعرها واحد على Normale وMaxi. شيل مكوّن ما بيقلّلش السعر.
- **البحث في المنيو** (خانة `bpmQ` والكيبورد الخاص):
  - بيرسم النتايج بعد **180 ms** من آخر حرف، و**320 ms** وانت بتمسح.
  - المسح الكامل بيرسم على طول.
  - قبل كده كان بيعيد رسم الشبكة كلها مع كل حرف، وده كان سبب بطء المسح.
- **أزرار المسح:**
  - ✕ في خانة البحث: بيمسح البحث بس.
  - 🗑️ Cancella tutto: بيمسح النص والبحث.
  - 🧹: بيمسح الخانات.
  - «cancellare tutto» بالكلام: بيفضي السلة بس.
- **hooks السلة:**
  - `bpCartBefore` و`bpCartAfter` حوالين `renderCart`.
  - من b38.7: لما السلة تفضى بيتاخد snapshot عشان الافتراضيات تتطبق على الطلب الجاي.

---

## 4. الصوت ومحلل الطلبات (Parser)

### 4.1 الميكروفونات

| الميكروفون | السلوك |
|---|---|
| 🎤 في المنيو (`bpmMic`) | `interimResults`: النص بيظهر وانت بتتكلم. **مهلة سكوت حوالي 1.7 ث** (`bpSilenceMs`): الوقفة القصيرة ما بتقفلش المايك. لو مفيش صوت خالص 8 ث بيقفل، وأقصى مدة 60 ث. الأوردر **بيتقري مرة واحدة** في الآخر أو لما تدوس 🎤 تاني. |
| 🎙️ Parla Ora (`toggleVoiceOrder`) | `continuous`: بيسمع لحد ما تدوس Stop، والنص بيتكتب في الخانة. ما بيقفلش بالسكوت عشان الأوردر ما يتقريش مرتين. |
| مايكات الخانات (`attachMic`) | إملاء لخانة واحدة: اسم، عنوان، تليفون. |

- **الغلاف:** `SpeechRecognition` متغلّف في `bp-v85-voice`. الـ`continuous` معمول بإعادة التشغيل، والمهلة بتشتغل بس لو الميكروفون طلب `bpSilenceMs`.
- **iOS / Safari:** فيه بديل بيسجّل ويبعت لـGemini، والمهلة فيه 1.8 ث.
- **نتايج الجلسات:** بتتلزق بمسافة، فـ«…diavola» + «due coche» ما بيلزقوش في بعض.

### 4.2 السرعة

- المحلل المحلي بياخد ملّي ثواني، والاستخراج الكامل حوالي 20–60 ms على الديسكتوب.
- **الـAI (Gemini)** بيتنادى بس:
  - لو المحلل المحلي ما فهمش (طبقة الصوت 40).
  - أو لو دوست «🤖 Estrai con AI».
  - أو مع المكالمات والصور.
- «🗑️ Cancella tutto» (`bpClearAll`): بيوقف المايك ويمسح النص والبحث في ضغطة.

### 4.3 كلمات النوع والجمع

- **الكلمات:** pizza/pizze، panino/panini، piadina/piadine، bibita/bibite، bevanda/bevande.
- **وظيفتها:**
  - بتحدد **الفئة**، والصنف من نفس الفئة بياخد أولوية.
  - مع رقم بتحدد **الكمية**.
  - ما بتتحسبش اسم صنف.
- أمثلة:
  - «una pizza margherita» = Margherita
  - «due pizze speck brie» = 2× Speck Brie
  - «due piadine tonno» = 2× **Piadina** Tonno
  - «due bibite coca» = 2× Coca
  - «due focacce» = 2× Focaccia (Focaccia اسم صنف)

### 4.4 المنيو الأول (Menu-First Matching)

طبقة arParse رقم **45**، وهي الأبعد. بتشتغل بعد كل الطبقات، فدايمًا بتشوف النتيجة النهائية.

1. **تطابق كامل:** مكوّنات الصنف + الإضافات = صنف تاني في **نفس الفئة** بنفس المكوّنات بالظبط ← الصنف ده بسعره.
   - «margherita con tonno» = Tonno
   - «con speck e brie» = Speck Brie
   - «con prosciutto e funghi» = Regina
   - «con salame piccante» = Diavola
   - «maxi con prosciutto» = Prosciutto Maxi
2. **أقرب صنف (b38.11)** لو قلت **إضافتين أو أكتر**:
   - كل إضافة قلتها لازم تكون في الصنف. كلمة «verdure» أو «verdure grigliate» في وصف المنيو بتغطي zucchine وmelanzane وpeperoni.
   - مكوّنات الصنف الأصلي لازم تكون موجودة كلها.
   - مسموح **مكوّن واحد زيادة** في المنيو، وده بيتعلّم «senza».
   - سعر صنف المنيو ما يزيدش عن الصنف الأصلي + 2 € لكل إضافة.
   - الأقرب يكسب، وبعده الأرخص.
   - أمثلة:
     - «margherita con zucchine melanzane peperoni» = **Ortolana** (7 € بدل 11 €).
     - «margherita con zucchine e melanzane» = Ortolana senza peperoni.
     - «margherita con prosciutto, funghi e olive» = Quattro Stagioni senza carciofi.
3. **مكوّنات ما بتتحسبش:** origano وolio وpeperoncino وbasilico وsale وpepe، لأنها مجانية.
4. **مكوّنات بتتعامل كأنها واحد:** patate = patatine، uovo = uova، prosciutto = prosciutto cotto.
5. **ما بيطبقش على:** المنيو كومبو، والبيتزا نص ونص، والبيبي، والأصناف اللي فيها «senza».
6. **لو مفيش صنف قريب**، الإضافات بتفضل: «diavola con cipolla e peperoni» = Diavola + cipolla + peperoni.
7. **رسالة النتيجة** بتوضح اللي حصل، مثلًا «1× Ortolana (= Margherita + zucchine, melanzane, peperoni)».

### 4.5 «con» والإضافات

- «con» أو «col» بعد صنف = **إضافات على الصنف ده**.
- لو المكوّن موجود أصلًا في الصنف، ما بيتضافش تاني.
- «speck e brie» إضافتين، و«peperoni e tonno» إضافتين (مش Peperoncino).
- «con una coca» = صنف جديد، لأن الرقم بيقفل وضع الإضافات.
- «più X» أو «extra X» إضافة برضه.
- «senza X» شيل.

### 4.6 فصل الأصناف في الجملة الواحدة

- **أي واحد من دول بيبدأ سطر جديد:**
  - رقم: una، due، tre، 2.
  - «poi».
  - فاصلة.
  - اسم صنف كامل.
- **الرقم اللي في النص بيقطع الاسم:** «una margherita due coca zero» = سطرين.
- **الكمية الصريحة ما بتتغيرش:** «due margherita una coca» = 2 Margherita + 1 Coca.
- **التقسيم:** «tre margherite una con funghi» = 2 Margherita + 1 Funghi.
- **الاسم الكامل بيكسب المطابقة الصوتية التقريبية:** coca، coche، coca zero، tonno e cipolla.
- **اسم الصنف الحقيقي بيكسب الاسم المتعلّم** في «Appresi»، شوف القسم 6.

### 4.7 أوامر السلة بالكلام (طبقة الصوت 30 / طبقة النص 70)

| الأمر | النتيجة |
|---|---|
| «cancellare tutto» / «cancella tutto» / «svuota tutto» / «svuota il carrello» / «cancella tutto l'ordine» / «امسح الكل» | **بيفضي المنتجات بس**. الاسم والتليفون والعنوان زي ما هم. ما بيدوّرش على «tutto» كصنف. تقدر ترجع بـ«annulla». |
| «togli / cancella / elimina X» | بيشيل السطر X. لو X مكوّن في آخر صنف، بيشيل المكوّن. |
| «togli la cipolla dalla diavola» | بيشيل مكوّن من صنف محدد. |
| «cambia X con Y» / «cambia X in 3» | بيبدّل الصنف أو بيغيّر الكمية. |
| «annulla» | بيرجع في آخر أمر، لحد 15 خطوة. |
| «uguale» / «altre due» / «زيها» | بيكرر آخر صنف. |
| «senza lattosio» / «integrale» / «senza glutine» | بيطبق على آخر بيتزا. |

### 4.8 النوع والدفع (قاموس b38.7 + كلماتك)

- **Tavolo:**
  - mangio / mangiamo / mangia qui، ce lo mangiamo qua.
  - «qui» في آخر الجملة، per qui، da mangiare qui.
  - tavolo N.
  - لو ما قلتش رقم، بياخد أول طاولة فاضية.
- **Asporto:** da portare via، passo io، vengo a prenderla، al bancone.
- **Consegna:** a domicilio، me lo portate، عنوان.
- **الدفع:**
  - Contanti: contanti، cash.
  - Carta: carta، bancomat، pos، satispay.
  - Altro: con l'app، già pagato.
- **ترتيب الأولوية:** الكلمات المخصصة، وبعدها القاموس، وبعدها الافتراضي.
- **الافتراضي** بيتطبق على **طلب جديد بس**، وعلى الخانة اللي الكاشير ما غيّرهاش.

### 4.9 الطبقات (للمطور: ما تتشالش ولا يتغيّر ترتيبها)

| الـregistry | الطبقات (من برّا لجوّا) |
|---|---|
| `bpAddVoiceLayer` (المايك ← `bpVoiceSmartFinal`) | 50 الرد الصوتي · 40 Gemini احتياطي · 30 أوامر السلة · 20 voicelog · 10 النوع والطاولة والدفع |
| `bpAddSpokenLayer` (`processSpokenOrder`) | 100 تصحيحات · 90 stripAr · 80 أسماء متعلّمة · 70 أوامر · 60 سجل · 50 خصم · 40 snapshot · 30 تحذير · 20 مسار · 10 تنظيف و`arProcess` |
| `bpAddArParseLayer` (`arParseOrder`) | **45 المنيو الأول** · 40 تصحيحات · 30 lattosio/glutine · 20 `gemAliasRewrite` · 10 تنظيف وملاحظات وpiù/extra |
| `bpAddArProcessLayer` | 30 miss · 20 لقطة رجوع · 10 حماية أخطاء |
| `bpAddExtractLayer` (`runFullOrderExtraction`) | 70 العميل · 60 مسار · 50 رد · 40 noteSaid · 30 voicelog ai · 20 snapshot · 10 guessName |
| `bpAddExtractCustomerLayer` | 40 المسار · 30 بيانات الجملة · 20 تليفون/دفع/ملاحظات · 10 طاولة/منصة/اسم |
| `bpAddSaveLayer` (`doSaveOrder`) | 90 عميل ناقص · 80 طاولة مشغولة · 70 تأكيد · 60 حجوزات · 50 خالص · 40 غير متاح · 30 تنظيف · 20 أمس · 10 أوفلاين · **5 طباعة عند الحفظ** |
| `bpAddPrintReceiptLayer` | 30 COPIA · **25 طابور الطباعة** · 20 ESC/POS · 10 RawBT |
| `bpAddStatusLayer` | 30 pizzaiolo · 20 واتساب · 10 أوفلاين |
| `bpAddTabLayer` (`switchTab`) | 130 Piano ... 10 Storico (13 طبقة) |
| `bpAddKnownIngLayer` / `bpAddDirectEnterLayer` / `bpAddGustiLayer` / `bpAddGustiPrintLayer` / `bpAddOrdersFilter` | شوف `STATE.md` |

**Hooks:** `bpCartBefore/After`، `bpOnShowApp`، `bpOrderListAfter`، `bpLoadMenuAfter`، `bpLoadOrdersAfter`.

**القاعدة:** أي تعديل جديد يبقى طبقة جديدة أو تعديل جوه دالة طبقة، من غير ما الترتيب يتغيّر. وعدد التسجيلات بيتعدّ في كل بيلد.

---

## 5. الإعدادات والافتراضيات

**كارت «⚙️ Predefiniti e comportamento ordine»** أول الإعدادات:

| الإعداد | المفتاح | التأثير |
|---|---|---|
| نوع الطلب | `ops.defaultOrderType` | Auto (= Asporto، أو Consegna لو فيه عنوان) / Asporto / Tavolo / Consegna / سيبه |
| الدفع | `ops.defaultPayment` | Contanti / Carta / Satispay (= Carta/POS) / سيبه |
| وقت التحضير | `ops.prepMinutes` | بيتكتب كمان في `bp36_data.prep_settings`، و`track.html` بيقراه |
| رسوم التوصيل جوه البلد ومجاني من | `ops.localDeliveryFee` / `ops.localFreeFrom` | بيتطبق على طول (مثال: +2 € تحت 10 €) |
| طباعة عند الحفظ | `ops.printOnSave` | شوف القسم 2 |

**مصدر القيم بالترتيب:**
1. TemplateConfig (الجهاز أو السحابة).
2. لو فاضي: `config/tenant.js`.

السطر اللي تحت الكارت بيوضح حالة المزامنة: «☁️ Sincronizzato» أو «⚠️ محفوظ على الجهاز بس»، وفيه زرار «☁️ Invia ora».

---

## 6. القاموس الصوتي («📖 Dizionario vocale»)

| التبويب | المحتوى |
|---|---|
| **Base** | القاموس المدمج حسب الفئة (Tavolo / Asporto / Consegna / الدفع) + تصحيحات الصوت `BP_ASR_RULES` (metà di Avola = Diavola، una mia mi = Miami Beach...). للعرض بس. |
| **Personalizzate** | كلماتك (`voice.custom`). الكلمة أو النطق، وممكن أكتر من نطق بفاصلة، بتتربط بـ: نوع طلب، أو دفع، أو صنف، أو إضافة، أو نص. فيه تعديل وحذف وتصدير واستيراد JSON. بتشتغل على طول في الصوت والنص والـAI. |
| **Appresi** | الأسماء اللي النظام اتعلّمها (`menu_aliases`، مشتركة بين الأجهزة) وتصحيحات الميكروفون. فيه حذف، و⚠️ جنب أي اسم بيغطي على صنف حقيقي. |
| **Prova** | اكتب جملة وشوف النص والنوع والدفع والأصناف من غير ما تلمس السلة. |

- **اسم الصنف الحقيقي بيكسب الاسم المتعلّم.** مثلًا لو اتعلّم «speck brie → Margherita» بالغلط، «speck brie» هتفضل Speck Brie.
- النظام **ما بيتعلّمش** اسم صنف حقيقي على إنه صنف تاني.
- امسح أي سطر عليه ⚠️.

---

## 6.1 الترجمة العربية (BPAR، من b38.12)

- **لغة واحدة على الشاشة:** بالعربي يظهر العربي بس، وبالإيطالي يظهر الإيطالي بس. النصوص المكتوبة «Italiano · عربي» في الكود بتتقسم لوحدها (النص والـtitle والـplaceholder والتنبيهات).
- **مفيش ترجمة كلمة بكلمة:** لو الجملة كاملة مش في القاموس، بتفضل إيطالي كاملة بدل نص مخلوط.
- **مستوى اللغة:** عربية فصحى مبسطة موحّدة. المصطلحات: طلب، السلة، العميل، استلام من المحل، توصيل، طاولة، نقدًا، بطاقة / POS، الإيصال، الصندوق، السائق، الموظف، المنيو، البيتزايولو.
- **بتفضل إيطالي دايمًا:** أسماء الأصناف والفئات والمكوّنات والمقاسات (Normale / Maxi، pizza، panino، senza…)، والجمل اللي الكاشير بيقولها للمايك، والرسايل اللي رايحة للعميل (واتساب، الإيصال، التتبّع).
- **أماكن القاموس** (جوه `index.html`، سكريبت `bpArModule`): `D` و`NEW` و`MORE` و`MORE2` و`EGX` و`EG2` و`EG3`، وبعدهم `B3812` (إيطالي ← عربي) و`B3812A` (نص عربي في الكود ← [عربي فصحى، إيطالي]) و`RXFIX` للنصوص اللي فيها تاريخ أو رقم. `MENUX_KEYS` = كلمات المنيو اللي ممنوع تتترجم.
- **مفتاح إيقاف:** `BP_PERF.itClean = 0` بيقفل تنظيف الوضع الإيطالي (لو حصل بطء).
- **الدفعة 1 (b38.12):** الكاشير والسلة والصوت والصندوق والتقارير والإعدادات والقاموس الصوتي (`B3812`).
- **الدفعة 2 (b38.13):** الطلبات المفتوحة وStorico والتوصيل والسائقين وGiro والخطة (Piano) والمكالمات والمطبخ والبيتزايولو وKDS (`B3813`). لوحة Giri عليها `data-noar` فبتكتب النص بلغة واحدة بنفسها بـ`L(it, ar)`. الإعلانات الصوتية (TTS) ما اتلمستش.
- **الدفعة 3 (b38.14):** المشتريات والمخزون والموردين، ومحاسبة الأصناف، والولاء والعروض والهدايا، وإدارة المنيو والإضافات، والحسابات الآجلة، والدخول، والوظائف الصوتية (`B3814` + `B3814A` + قواعد لسطر ملخص العرض وعدد المنتجات). لوحة «🧮 محاسبة الأصناف» بتكتب بلغة واحدة بنفسها بـ`L(it, ar)` زي Giri. عدّادات الملخصات (عدد المنتجات/الطلبات في الأكورديون) بتتكتب مترجمة عشان المؤقت (700 ms) ما يرجّعهاش إيطالي. أسماء الأصناف والفئات ومجموعات الإضافات (Formaggi، Salumi…) والمقاسات، وأسطر الطلب المحفوظة («Sconto manuale»، «Regalo fedeltà»)، ورسائل العميل فضلت إيطالي.
- **الدفعة 4 (b38.15):** الدليل (`BP_GUIDE_DATA` اتحوّل كله فصحى مبسطة، ولغته تتبع لغة التطبيق لو ما اخترتش لغة)، وشروح Readme الإعدادات، ورسائل النظام والتنبيهات (`B3815` + قواعد `RULES`)، ورسائل الطباعة على الشاشة؛ و`bpL(it, ar)` دالة عامة بتختار لغة واحدة. **الإيصالات وتذاكر المطبخ المطبوعة بتفضل إيطالي** والإعلانات الصوتية (TTS) ما اتلمستش.
- **الباقي:** الإعلانات الصوتية (TTS) لو اتقرر تبقى فصحى.

---

## 7. Supabase

- **الاتصال:** `backend.supabaseUrl` و`supabaseAnonKey` في `config/tenant.js`. ده **مفتاح anon العام بس**.
- **Realtime:** بيسمع للجداول اللي في الـpublication، زي الطلبات والمنيو.
- **منع حلقات المزامنة:**
  - التعلّم (`qs_learn`) والأسماء المتعلّمة ما بيعيدوش كتابة نفسهم.
  - السحب من السحابة ما بيكتبش فوق تعديلات محلية لسه ما اترفعتش (`bp_tpl_sync_pending`).

### `shop_settings` (b38.8 — `sql/b38.8_shop_settings.sql`)

- **الجدول:** صف واحد `id = 'main'` وعمود `data jsonb`، و`updated_at` و`updated_by` بيتملوا بـtrigger.
- **RLS:**
  - القراءة لـ`anon` و`authenticated`.
  - insert وupdate لـ`authenticated` بس بشرط `public.bp_is_staff()`.
  - مفيش delete، ومفيش كتابة لـanon.
- **اللي بيترفع:** `ops` و`voice` وباقي الإعدادات العامة.
- **اللي عمره ما بيترفع:** `backend` و`secrets` (Gemini وMaps والـPIN).
- **جلسة الموظف:**
  - الكتابة بتوكن الموظف (`TemplateConfig.setAuthProvider` ← `sb.auth.getSession()`).
  - من غير دخول: التعديل بيتحفظ على الجهاز و`bp_tpl_sync_pending = 1`.
  - بعد الدخول بيترفع كل 20 ث، ولما ترجع للصفحة، ومع «☁️ Invia ora».
- **التنفيذ:**
  1. شغّل السكريبت كله في SQL Editor. مفيش مشكلة لو اتشغّل تاني.
  2. اتأكد من `bp_is_staff`.
  3. افحص السياسات التلاتة في `pg_policies`.

### الأمان (ملخص)

- RLS مفعّلة على كل الجداول.
- الدوال الـDEFINER ليها `search_path` ثابت.
- الـviews ما بيوصلهاش anon.
- `wallet_register` ما بيرجّعش بيانات رقم مسجّل قبل كده.
- التفاصيل والبنود المفتوحة قبل إطلاق الكارتا للزباين في `STATE.md` (Q20).

---

## 8. صفحات العميل

| الصفحة | بتقرا | ملاحظات |
|---|---|---|
| `order.html` | `config/` بوضع public | الطاولات (`ops.tables`)، الحجز، Menu، البيتزا نص ونص، الولاء. `?tavolo=N` من QR الطاولة. `create_online_order` على السيرفر. |
| `track.html` | `config/` + `bp36_data.prep_settings` | حالة الطلب ووقت التحضير، وكارتا الولاء. |
| `register.html` | `config/` + `wallet_register` | تسجيل الكارتا. الرقم المسجّل بيطلع رسالة بس. |
| `rate.html` | `restaurant.reviewUrl` | لو فاضي مفيش زرار Google. |

**تثبيت `supabase-js`:** على `@2.119.2` في كل الصفحات، زي الكاشير.

**عقد الكاشير مع صفحات العميل:**
- نفس جدول الطلبات ونفس الحالات.
- `online_pending` للطلبات الجاية أونلاين.
- نفس `phone_key`.
- أي تغيير في واحد لازم يتجرب على التاني.

---

## 9. Service Workers والكاش

| الملف | الكاش | الـscope | بيخزّن |
|---|---|---|---|
| `sw.js` | `bp-pos-vNNN` | الفولدر كله | `index.html`، `images.js?v=b13`، `manifest.json`، الأيقونات، `config/` كلها، supabase-js 2.119.2 |
| `sw-order.js` | `bp-order-vNN` | `./order.html` بس | `order.html`، `img/foto-menu.js`، `manifest-order.json`، `config/`، الأيقونات |

**قواعد الشبكة:**
- الصفحة بتستنى الشبكة 6 ث، والملفات 4 ث، وبعدها بتستخدم المتخزن. الشبكة بتكمّل وبتحدّث الكاش.
- الـ404 والـ500 ما بيتخزنوش.
- صفحة مش متخزنة ومفيش نت بتطلع صفحة «📴 Nessuna connessione».
- Supabase وGemini والـAPI ما بيعدّوش على الكاش أبدًا.

**مع أي تعديل في الواجهة أو الكود أو `config/`:**
- **زوّد** `CACHE` في `sw.js` و`V` في `sw-order.js` واكتب سطر في أول الملف.
- عند التفعيل بيتمسح الكاش القديم بنفس البادئة بس: `bp-pos-*` أو `bp-order-*`.
- الإشعارات (push) بتاعة الطلبات الجديدة جوه `sw.js`.

---

## 10. النشر والرجوع الآمن

1. **branch جديد** باسم البيلد، مثلًا `b38.11-…`، و**Pull Request على `main`**. الـPR بيوضح الملفات وأرقام الكاش وخطوات التجربة.
2. **ترتيب الرفع** لو أكتر من ملف:
   1. `images.js` (لو اتغيّر).
   2. `config/template.config.js`.
   3. `config/tenant.js` و`config/brand/`.
   4. SQL (لو فيه) في Supabase **قبل** الـmerge.
   5. `index.html` وصفحات العميل.
   6. `sw.js` و`sw-order.js`.
3. بعد الـmerge استنى حوالي دقيقة لحد ما GitHub Pages ينشر، وبعدين افتح الصفحة مرتين.
4. **الرجوع:**
   - هات النسخة السابقة من تاريخ GitHub: Revert للـPR أو للـcommit.
   - **وزوّد رقم الكاش تاني**، عشان الأجهزة تسيب النسخة الغلط.
   - آخر نسخة معتمدة على الموبايل: **b38.15** (commit `3e6e701`).
5. **ملفات المشروع (Contesto):** حدّث `STATE.md` و`DECISIONS.md` في مكانهم، واستبدل الملفات القديمة، من غير نسخ مكررة.

---

## 11. الاختبار

### قبل الـPR (للمطور)

- **الصياغة:** كل السكريبتات الـinline في `index.html` و`sw.js` و`sw-order.js` لازم تعدّي `node --check`.
- **عدد الطبقات:** عدّ `bpAdd*Layer(` قبل وبعد. أي فرق لازم يكون مقصود ومكتوب.
- **متصفح headless:**
  - بـSupabase بديل وبالليستينو الكامل.
  - جمل الاختبار (70 جملة + جمل البيلد) القديم ↔ الجديد، وأي فرق لازم يتشرح.
  - صفر `pageerror`.
- **`check.html`:** مقارنة البيلد القديم بالجديد. لازم 0 عاجل، والفروق متوقعة.

### على الموبايل (للكاشير بعد كل تحديث)

1. افتح الكاشير مرتين وشوف رقم البيلد.
2. 🎤 في المنيو: «una margherita … (وقفة) … una diavola … due coche» ← 3 أصناف بالكميات الصح.
3. «una margherita con zucchine melanzane peperoni» ← Ortolana.
4. «una margherita con tonno» ← Tonno.
5. «una diavola con cipolla» ← Diavola + cipolla.
6. املا اسم وتليفون وعنوان وحط أصناف، وبعدين قول «cancellare tutto» ← السلة فاضية والعميل زي ما هو. «annulla» ترجّع.
7. «una margherita mangia qui» ← Tavolo برقم. «da portare via» ← Asporto.
8. اكتب في بحث المنيو وامسح بسرعة، المفروض مفيش تقطيع. جرّب «🗑️ Cancella tutto».
9. احفظ طلب واطبعه: RawBT أو ESC/POS، وجرّب «COPIA؟».
10. اقفل النت وافتح الكاشير تاني، المفروض يفتح من الكاش.

---

## 12. مفاتيح على الجهاز (localStorage)

| المفتاح | المعنى |
|---|---|
| `bp_tpl_config_v1` | إعدادات TemplateConfig على الجهاز |
| `bp_tpl_tenant_rev` | آخر `rev` اتفرض من `tenant.js`. امسحه عشان `enforce` يتفرض تاني على الجهاز ده. |
| `bp_tpl_sync_pending` | `1` = فيه إعدادات لسه ما اترفعتش لـ`shop_settings` |
| `bp_auto_print` | 🖨️ Auto (طباعة الطلبات الجديدة) |
| `bpPerf` | مفاتيح سرعة قديمة (fit, kitchen, touch) |
| `BP_TIMER_ON` / `BP_TIMER_SLOW` | مؤقتات الخلفية. `s19_sync` لازم يفضل شغال. |

---

## 13. آخر البيلدات

| البيلد | الخلاصة |
|---|---|
| b38.88 | زرار «Aggiungi lo scanner alla Home» في الماسح وإعدادات الأكواد |
| b38.91 | الدليل التفصيلي: 10 أقسام جديدة في دليل البرنامج + صفحة `docs/guide/` عربي/إيطالي + زرار في README |
| b38.90 | مراجعة الترجمة العربية للميزات الجديدة (b38.16–b38.88) |
| b38.89 | `index.html` اتقسّم لأجزاء صغيرة في `src/` + سكريبت بناء `tools/bpsrc.py` + فحص CI (نفس السلوك، الكاش +1) |
| b38.88 | زرار «Aggiungi lo scanner alla Home» في الماسح وإعدادات الأكواد |
| b38.87 | اختصار ماسح الأكواد على الشاشة الرئيسية (أندرويد وآيفون): `?scan=1` |
| b38.86 | iPhone: حارس الجزيرة بينزّل الشاشات اللي محتواها تحت الـDynamic Island (وضع التطبيق بس) |
| b38.85 | Gift Card: السطر تحت الكود (`Valido fino al…`) قابل للتعديل من «Le mie grafiche» |
| b38.84 | `logo.png` و`favicon.png` اتمسحوا من الجذر، وزرار حذف الأكواد اشتغل (سياسة `v_delete`) |
| b38.83 | `foto-menu.js` اتنقل لـ`img/` (order.html وsw-order.js اتحدّثوا) |
| b38.82 | `BP_BUILD` والعنوان بقوا يطابقوا البيلد الفعلي |
| b38.81 | تصميم جديد لنافذة «منتج جديد»، صورة Pane Vuoto، توحيد Pomodoro/Mozzarella في المنيو |
| b38.80 | زرار توحيد المكونات في إدارة المنتجات |
| b38.75–b38.79 | مطابقة الوصفة (Prosciutto + Wurstel = Miami Beach) في الكارت والصوت |
| b38.62–b38.74 | Baby في كل الشاشات، تصحيحات الصوت، Ibrido 1 وحد 14500 بايت للإيصال |
| b38.52–b38.61 | دفتر العملاء في البوني، الإملاء العائم، تبديل المكوّن الخلصان، Just Eat، أزرار البوني |
| b38.43–b38.51 | الطباعة الحرارية: طابور وإرسال بدفعات، أشكال الإيصال (compact / Ibrido) |
| b38.38–b38.42 | الصور في `img/`، ماسح QR، سرعة وسلاسة، البلاطات هي الواجهة الوحيدة |
| b38.16–b38.37 | الشكاوى، الأكواد، الدليل، تسليم الورديات، Cassa، الجيرو (التفاصيل في DECISIONS) |
| b38.15 ✅ | الترجمة العربية (الدفعة 4): الدليل وشروح الإعدادات ورسائل النظام والتنبيهات |
| b38.14 | الترجمة العربية (الدفعة 3): المشتريات والمخزون ومحاسبة الأصناف والولاء والعروض وإدارة المنيو والحسابات الآجلة |
| b38.13 | الترجمة العربية (الدفعة 2): الطلبات وStorico والتوصيل وGiro والخطة والمكالمات والمطبخ/البيتزايولو |
| b38.12 | الترجمة العربية (الدفعة 1): فصحى مبسطة موحّدة، لغة واحدة على الشاشة، مفيش ترجمة كلمة بكلمة، أسماء المنيو إيطالي |
| b38.11 | «cancellare tutto» بيفضي المنتجات بس والعميل بيفضل · أقرب صنف في المنيو حتى لو مش متطابق 100% (Ortolana) · «peperoni e tonno» = إضافتين |
| b38.10 | السرعة: المايك بيسمع وانت بتتكلم وبيستنى 1.7 ث سكوت، والبحث بيستنى بدل ما يرسم مع كل حرف، و🗑️ Cancella tutto · كلمات النوع والجمع · المنيو الأول · فصل الأصناف |
| b38.9 | قاموس النوع على مايك Parla (mangia qui = Tavolo) · فصل «Pulisci» عن لوج الصوت |
| b38.8 | الافتراضيات · القاموس بتبويباته · `shop_settings` بجلسة الموظف · الطباعة عند الحفظ |
| b38.7 | قاموس إيطالي للنوع والدفع · الافتراضي من إعدادات الفرع · تصحيحات الصوت |
| b38 – b38.6 | القالب الأبيض (`config/`) · العناوين · Giro · المكالمات المسجّلة · البيتزا نص ونص |
