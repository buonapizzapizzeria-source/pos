# DECISIONS

> D1–D68 في `DECISIONS_ARCHIVE.md`، وD69–D340 في `DECISIONS_ARCHIVE_2.md`. الملف ده من D341 وبعده.

## أسئلة لسه مفتوحة
| # | السؤال | الخيارات | أنا شايف |
|---|---|---|---|
| Q1 | S4 (شريط الأصناف السريعة Top 12): مستخدم؟ | يفضل / يتمسح | معلّق لحد ما تقولّي |
| Q3 | كل مؤقت: يفضل / يتبطّأ / يتقفل (الجدول في `TIMERS.md`) | | `s19_sync` يفضل أكيد |
| Q5 | ميزات «(؟)» في `FEATURES.md` ما اتأكدتش منها | | راجعها |
| Q20 | قبل إطلاق الكارتا للزباين: (1) الخطوة 4 (سحب EXECUTE من anon على الدوال الـDEFINER بعد `grep` في `order.html`)، (2) `incoming_calls` INSERT لـanon: نقيّد الأعمدة أو نعدّي على Edge Function، (3) مراجعة `wallet-issue` و`wallet-sync` (توكن عشوائي، سر للـsync، CORS، حد طلبات) | نفّذ الكل قبل الإطلاق / إطلاق تجريبي صغير بعد (1) و(3) | **مفتوحة** (D36 وD37): (1) اتقفلت جزئيًا: `admin_change_order_date` و`bp_promo_apply` اتسحبوا من anon، و`promo_preview` تفضل، و`wallet_welcome_status` تفضل للتجريبي؛ لسه `grep` على `order.html` وتأكيد `create_online_order`. (3) بيستنى كود `wallet-issue` و`verify_jwt`. (2) بعد الإطلاق التجريبي. **تحديث (D42):** فحوصات التوكن والصفوف و`bp_loyalty_calc` اتعملت وسليمة؛ الإصلاح اتنفّذ واتجرّب من الصفحة على رقم متسجّل (D43 وD44)، وبيستنى رقم جديد و`WALLET_DEBUG` والأدوار، وبعدها التجريبي |
| Q21 | `index.html` المرفوع مش b36 المعتمد: فيه TemplateConfig v2 ومعالج و`ui-engine` ومزامنة `shop_settings` (مش في جرد SUPABASE.md) وحزمة الفرع مدمجة بمفتاح anon بـatob، و146 سكريبت بدل 142، وتعليق البيلد b37 بينما `BP_BUILD` b36. مين عمل الطبقات دي واتجرّبت؟ | توثيقها كبيلد / الرجوع لـb36 | اتقرّر نكمّل عليه (D46). **تحديث (D47، b38):** الحزمة والمفتاح المدمجين اتشالوا والمحرك بقى من `config/`، و`BP_BUILD` بقى b38 وتعليق البيلد فيه b38 فوق b37، والطاولات اتوحّدت (30). **تحديث (D57، b38.8):** مزامنة `shop_settings` اتراجعت: الجدول ما كانش موجود (PGRST205)، وSQL القالب القديم كان بيدّي anon كتابة؛ بقت بجلسة الموظف و`sql/b38.8_shop_settings.sql`. لسه: شغل b37 (بحث Storico) و`ui-engine` ما اتجرّبوش ولا اتوثّقوا، و`shop_settings` محتاج يتسجّل في SUPABASE.md بعد تنفيذ الـSQL |
| Q23 | Satispay كميثود دفع حقيقي (مش Carta/POS)؟ | يفضل Carta/POS / ميثود جديد بعد فحص عمود الدفع والتقارير وDayCash | بيلد لوحده لو بتسجّل Satispay منفصل في الحسابات (D57) |

## D341 · b38.284 — «Pizzaiolo Zen» (شاشة بيتزايولو جديدة، المرحلة 1)
- SQL `sql/track_live_02.sql` اتنفّذ بموافقة المستخدم (`live_msgs` في get_order_tracking).
- `370-bpzen.js/css`: شاشة بجانب القديمة (bpPZ). رادار: 🍕 بيتزا / 🍕🍕 فاميليا-ماكسي / 🥟 كالزوني / 🍟 بطاطس / 🫓 بانزيروتو بكبير؛ بانيني/بيادين/فرايد تانية بصغير. العجين من المخزن (بنود «Impasto»). الطلبات مطوية؛ زرار «✓ Pronto» = doneAll + finalize (نفس منطق القديمة): Pronto للكاشير لو مفيش شغل مطبخ، وإلا «بيتزايولو خلّص» وبيستنى المطبخ. تراجع 9 ثواني (`undoDone`). ثيم فاتح/غامق/تلقائي + حجم الخط. بيفتح تلقائي لحساب pizzaiolo؛ بزرار «✨ Pizzaiolo Zen» للباقي؛ «↩︎ Classica» يرجّع القديمة.
- `241`: تصدير `doneAll/finalize/undoDone` في `__pz` فقط (مفيش تغيير في سلوكه).

## D342 · b38.285 — كاميرا الفاتورة مباشرة + تعلّم العجين أسبوعياً
- `367`: زرار «📷 صوّر الفاتورة» بيفتح الكاميرا الخلفية مباشرة (`capture=environment`) والرفع/القراءة فوراً زي الأوردرات.
- `365`: توقع عجين بكرة = متوسط نفس يوم الأسبوع في آخر 6 أسابيع (لو ≥2 عيّنات، وإلا متوسط آخر 7 أيام)، وسطر ملخص الأسبوع (اثنين→أحد): معجون/مستهلك + الأسبوع اللي فات. مفيش تغيير في بنية closings.

## D343 · b38.286 — تنبيه التأخير مطوي افتراضياً
- `371-bpurgfold.js/css`: `#urgencyRadarBanner` بقى شريط صغير (سطرين كحد أقصى، من غير الوصف والأزرار)، وزر ▾ أو لمس الشريط يفتحه/يطويه، والاختيار محفوظ (`bp_ub_open`). مفيش تغيير في منطق التنبيه والصوت.

## D344 · b38.287 — زرار «✨ Zen» ظاهر دايماً في رأس شاشة البيتزايولو القديمة (جنب ✕)
- المدير مكانش بيلاقي الزرار (كان مدفون في الإعدادات ⚙︎). `370`: حقن الزرار في `.pz-head` كل 1.5 ث. مفيش تغيير تاني.

## D345 · b38.288 — Zen هي الافتراضية لكل الأدوار
- أي فتح لشاشة البيتزايولو (زرار «Schermo pizzaiolo» أو الدور) بيطلّع Zen فوقها؛ «↩︎ Classica» بترجّع القديمة للجلسة الحالية بس. أدوات Zen (ثيم/خط/ملء الشاشة/كلاسيك) مطوية ورا ⚙︎. أدوات الكلاسيك مطوية افتراضياً (مرة واحدة `bp_pz_def2`).

## D346 · b38.289 — إصلاح: Zen مكانتش بتغطي الكلاسيك
- السبب: الشرط كان `offsetParent !== null` و`#bpPZ` عنصر fixed فـ offsetParent بيرجع null دايماً. اتبدّل بـ getComputedStyle().display + فحص كل 250ms.

## D347 · b38.290 — السبب الحقيقي: Zen كانت بتفتح *ورا* الكلاسيك
- `#bpPZ` z-index 2147483645 وZen كانت 2147483600. اتغيّرت لـ 2147483646. الاختبار السابق كان بيتأكد من وجود العنصر بس، فاتضاف تحقق بـ elementFromPoint.

## D348 · b38.291 — Zen: العجين آخر حاجة
- الترتيب على الموبايل: رادار ← الطلبات ← العجين. على الشاشة العريضة: رادار فوق يمين والعجين تحته والطلبات في العمود التاني.

## D349 · b38.292 — زرار تبديل اللغة (إيطالي ⇄ عربي) للبيتزايولو والمطبخ
- نفس تبديل اللغة العام `BPAR.toggle()` (`bp_lang`)، بزرار في: Zen (فوق)، رأس شاشة البيتزايولو الكلاسيك، وشريط المطبخ/الأوردرات. الزرار بيعرض اللغة اللي هتتحول ليها ومحمي من الترجمة (`data-noar`).

## D350 · b38.293 — مسح الفاتورة: كاميرا + معرض
- b38.285 كان شال المعرض (capture إجباري). دلوقتي لمسة الزرار بتفتح ورقة اختيار: «📷 صوّر» (capture=environment) أو «🖼️ من المعرض/الواتساب» (input عادي)، وإلغاء. باقي مسار القراءة/الرفع زي ما هو.

## D351 · b38.294 — مسح الفاتورة أسرع وأضمن
- `367`: بدل تجربة الموديلات واحد ورا التاني، بقى سباق: موديلين فوراً وتلاتة تانيين بعد 1.2/2.5/4 ث، أول نتيجة صالحة تكسب وتلغي الباقي (خطأ 401 بيوقف على طول). الصورة 1400px/0.8، thinking مقفول للـ2.5/flash-latest، والـ prompt اتعلّم صيغة «Cad X Pz. N» (qty = N والإجمالي من اليمين) وتاريخ GG-MM-AAAA. اختُبر بردّ Gemini مُحاكى على فاتورة Lidl (8 بنود): الأول 503 والتاني نجح في ~1 ث.

## D352 · b38.295 — Zen: فصل العد حسب نوع العجينة
- `370`: كل بلاطة (بيتزا/فاميليا/كالزوني) بتحت منها «N normali · 🌾 N integrale · 🚫 N senza glutine» (لو فيه خاص)، وكارت الطلب فيه شيبس 🌾/🚫 SG، وحساب العجين لكل نوع (impasto pizza / integrale / senza glutine) بيتطابق على اسم صنف المخزن. النوع بيتعرف من اسم الصنف/الإضافات (`dt()`). مفيش تغيير في الشاشة القديمة.

## D353 · b38.296 — استيراد أوردر (Gemini): نوع العجينة
- `059.04`: قاعدة جديدة في الـ prompt: «Pizza X integrale» أو سطر «Integrale» تحت البيتزا => `+integrale` في modifiche والاسم الأساسي بس؛ وكذلك `+senza glutine`.
- `059.05`: قائمة الحجم في نموذج المراجعة فيها دلوقتي Normale / Maxi / Baby / 🌾 Integrale / 🚫 Senza glutine (الأخيرتين للبيتزا والكالزوني بس). لو الـ AI رجّع +integrale بيتحوّل لاختيار في القائمة، وعند التأكيد بيتحط كإضافة «Integrale»/«Senza glutine» بحجم Normale (زي الإدخال اليدوي). Maxi/Baby بتفضل زي ما هي.
- ملاحظة: D352 (b38.295) = فصل عدّ Zen حسب العجينة (اتدمج #857).

## D354 · b38.297 — مرحلة ضبط رد Gemini (البرنامج هو اللي يسيطر)
- `372-bpgempost.js`: wrapper حول `applyExtractedOrderObject` بيعيد تصنيف `parsed.items` قبل المراجعة/التأكيد التلقائي: (1) عجينة من الاسم (Pizza X integrale)، (2) «Con X»→إضافة و«Senza X»→حذف و«Integrale/Senza glutine»→عجينة، (3) صف لوحده «Integrale» بيندمج في البيتزا اللي قبله، (4) تضارب Con/Senza لنفس المكوّن → شيل الحذف + الصف «للمراجعة» بتحذير، (5) تنضيف وتكرار. حتمي، بيتسجّل في `parsed.__post` وconsole. مفيش تعديل في 059.05 (فقط D353 قبلها).
- لإضافة قاعدة جديدة بعدين: عدّل `fixItem`/`fixParsed` هناك.

## D355 · b38.298 — ضبط رد Gemini على وصفة المنتج
- `372`: بعد التصنيف، لو المنتج اتطابق وليه وصفة (`parseIngredients(prod.description)`): «Con X» لمكوّن في الوصفة = لا شيء، و«Senza X» لمكوّن مش في الوصفة = لا شيء، والمكوّنات المتطابقة بتترجّع بإملاء الوصفة (Pomodoro مش «il pomodoro»)، مع مرادفات (yogurt=bianca، insalate=insalata، peperoncino=piccante). ده بيمنع «Senza piccante» الغلط وتكرار «Insalata/insalate» لما المنصة بتسرد كل المكوّنات. منطق «SOLO CARNE…» الموجود (059.15) ما اتغيرش.

## D356 · b38.299 — مجموعات الوصفة في ضبط رد Gemini
- في DB وصفة البانينو/البيادينا «Carne, insalate, salse» (مجموعتين). `372` بقى بيفرد «insalate» = Pomodoro + Insalata + Cipolla و«salse» = Salsa bianca + Salsa piccante قبل المقارنة، فـ«Con X» لأي منهم = لا شيء و«Senza X» = حذف صح. كشف التضارب (Con+Senza لنفس المكوّن) بيحصل *قبل* مقارنة الوصفة عشان ما يضيعش. لا تغيير في DB.

## D357 · b38.300 · لون كارت الأوردر حسب النوع
القرار: كلاس `bp-ty-cons/asp/tav` على الكارت + CSS في `373-bporderkindcss.css` يلوّن الخلفية فقط (تينت + شريط علوي 7px). لا يلمس الحد الجانبي (حالة)، ولا box-shadow (شكوى)، ولا خلفية `.bp-online` (بنفسجي). ألوان: Consegna #1d6fd8 · Asporto #0d9488 · Tavolo #64748b؛ تجنّبنا البنفسجي/الأحمر/الوردي/الأخضر/البرتقالي لأنها محجوزة. كاش: sw v587 · sw-order v323.

## D358 · b38.301 · إصلاح تينت النوع في الوضع الغامق
السبب: كروت الأوردر في التطبيق فاتحة دايماً بخط غامق؛ التينت الغامق (prefers-color-scheme) خلّى الخط مش باين. القرار: حذف قاعدة الوضع الغامق من 373. كاش: sw v588 · sw-order v324.

## D359 · b38.302 · ربط صور المشروبات بعد إعادة التسمية
الصور المدمجة BP_EMB مفاتيحها أسماء المنتجات (lowercase). بعد تسمية المشروبات (Coca Lattina 33cl…) ضاع الربط. الحل: `374-bpembalias.js` يضيف مفاتيح بديلة (لا يكتب فوق مفتاح موجود). 5 مشروبات + Pantera Rosa. بيتزات بدون صورة أصلاً: Salsiccia، Salsiccia e Scamorza، Speck Rucola Grana، Zola. كاش: sw v589 · sw-order v325.

## D360 · b38.303 · علامة الشنطة مشتركة
DB (اتنفّذ بموافقة المستخدم): `alter table public.orders add column if not exists bag_ok_at timestamptz;` — rollback: `alter table public.orders drop column if exists bag_ok_at;`. الكود: `351-bpbagcheck.js` — ok(id) = تعديل معلّق محلي (PEND) وإلا orders[].bag_ok_at؛ set() يحدّث الذاكرة + كل عناصر DOM (`[data-bag]`,`[data-bagchip]`) + حدث `bp-bag-change` (الـ🚗 بيسمعه) + يكتب في DB مع إعادة محاولة لو أوفلاين. bp_bagok القديم بيتنقل مرة واحدة. مفيش اسم للي علّم (عمود واحد بس). كاش: sw v590 · sw-order v326.

## D361 · b38.304 · صور 3 بيتزات
الصور اتولّدت على Canva وراجعها المستخدم. ملفات: `img/17b94ac7b0.jpg` (Speck Rucola Grana) · `img/98584e42f4.jpg` (Salsiccia e Scamorza) · `img/25d8d7cb7a.jpg` (Salsiccia) 900px للكاشير عبر `374-bpembalias.js` (BP_EMB بمسار ملف)، ومصغّرات 480px في `img/foto-extra.js` لـorder.html (`BP_PHOTOS_X`). لسه بدون صورة: Zola. كاش: sw v591 · sw-order v327.

## D362 · b38.305 · صورة Zola
ملفات `img/0847a161fb.jpg` (900px للكاشير عبر 374) و`img/41f2397098.jpg` (480px في foto-extra.js للأونلاين). المنيو كله بقى عنده صور. كاش: sw v592 · sw-order v328.

## D363 · b38.306 · شاشة تعديل موحدة (بيتزا / كباب / بيادينا) في الكاشير والأونلاين
شاشة ⚙️ واحدة لكل المسارات (⚙️، ضغطة طويلة، تعديل سطر السلة، metà/gusti، order.html): صورة، مكونات للحذف، بلاطات اقتراحات بصور (قايمة مسطحة 16 بيتزا / 15 كباب / 8 بيادينا)، Extra، وشريط العيلة. Impasto: Normale / Integrale +2 / Senza Glutine +5 (Normale بس) / Senza Lattosio +2 (يبدّل الموتزاريلا فقط). أفعال: Solo carne، Solo carne e 2 salse، Senza salse، Fuori cottura (بيسأل أنهي مكوّن). Salsa yogurt = Salsa bianca (alias في الكود بدون تغيير داتابيز). القوائم قابلة للتعديل من الإعدادات (`bp_item_quick_v1` v2، ترحيل تلقائي على جهاز المدير) وبتتنشر في `extras_config` id=4 (بما فيها piadina)؛ التعلّم يعيد الترتيب محليًا فقط (`bp_sug_rank_v1`) بدون مزامنة. السعر المدفوع (>0) يروح `add` والمجاني `nt`، السيرفر بدون تغيير. صور: 44 webp جديدة + `img/sug-photos.js`. كاش: sw v593 · sw-order v329. أي تغيير في الداتابيز: لا.

## D364 · b38.307 · كارت الأوردر الأونلاين
قاعدة `prefers-color-scheme:dark` كانت بتخلّي خلفية الكارت كحلي والكتابة غامقة (مش مقروء) لأن البرنامج ملوش ثيم غامق. اتشالت، والكارت دايمًا فاتح بكتابة غامقة (مطوي ومفتوح). كاش: sw v594 · sw-order v330. داتابيز: لا.

## D365 · b38.308 · بلاطات أصغر + Extra فوق
بلاطات الاقتراحات والـImpasto في شاشة الكاشير بقت نص الحجم (6 أعمدة على الموبايل). الترتيب: مكونات ← Extra (الفئات) ← الاقتراحات. «Più gusti» فضلت فوق. كاش: sw v595 · sw-order v331. داتابيز: لا.

## D366 · b38.309 · الصوت مربوط بالشاشة الموحدة + المايك + مسودات المكالمات
- الصوت: «poca/doppia mozzarella، poco/doppio pomodoro، ben/poco cotta، bordo sottile، doppio impasto، bianca/rossa، doppia/poca carne، carne ben cotta، doppia/poca salsa، salsa a parte، tostato، tagliato a metà، senza salse، X fuori cottura، solo carne e 2 salse» بتتسجل كخيارات (نفس أسماء الشاشة الموحدة). طبقة 50 (جديدة) بتحميها من التصحيحات المتعلّمة (مثلاً «prosciutto poco»→cotto) بتوكن؛ «solo carne e cipolla pomodoro» بقت تحتفظ بكل كلمة.
- المايك: الوضع المستمر بقى يقفل لوحده بعد 25 ث من غير كلام (أو 3 د)، والمايك السريع بيستنى أكتر لو الجملة واقفة على «una/due/senza/solo/poco...»، وبيتجاهل نفس الجملة مرتين خلال 20 ث، والمايك المستمر بيقفل بعد 20 ث صمت أو لو الصفحة اتخبّت.
- مسودات المكالمات: الفشل كان 429 (حصة جوجل) و503 (زحمة). الجهاز المدير دلوقتي بيعيد التحليل تلقائي (25 ث ← 90 ث ← 4 د ← 10 د) بمطالبة ذرية. كمان order.html: Extra قبل الاقتراحات وبلاطات أصغر. كاش: sw v596 · sw-order v332. داتابيز: لا.

## D367 (b38.310) — piastrelle Opzioni rapide piu' grandi
- Telefono: 4 colonne (prima 6), font nome 12px; tablet 6, desktop 8. Stessa cosa in order.html (`.pkg.sg`). Extra resta sopra i suggerimenti.
- `call-draft` edge function v14 (nessun file nel repo): se tutti i modelli rispondono 429/503 riprova il giro dopo 6 s e 20 s. Rollback = v13 (backup fuori repo).

## D368 (b38.311) — «رجّع كمسودة» لمسودة قديمة
- السبب: `load()` في 347 بيقرا المسودات من آخر 12 ساعة بس، فمسودة أقدم (مثلاً مكالمة أمس) بترجع `new` في الداتابيز لكن ما بتظهرش في الكاشير. الحل: `load()` بيجيب كمان الـ ids المرجَّعة (`bp_cd_force`) مهما كان عمرها؛ والـ force بقى يعيش 7 أيام (كان 24 ساعة).


## D369 (b38.312) — مسودات المكالمات الذكية + preset كباب + il solito + صوت + صور
- 347: المكالمات اللي مفيهاش أصناف بتتنقل لقسم «مكالمات مش أوردر» (مش بتتحسب في العداد ولا الجرس). badge «عنده أوردر #N» لو الرقم عنده أوردر مفتوح آخر 4 ساعات.
- عنوان الـConsegna بيتعبّى من customers/آخر أوردر لو العميل ما قالش عنوان (أصفر: راجعه). صنف خلصان (active=false) في المسودة = أحمر ⛔.
- زر «📲 ابعت لينك التتبع» بعد التأكيد الأخضر (واتساب لازم لمسة؛ بيتقفل بـ localStorage bp_cd_trk='0'). مش مربوط بمسار المراجعة اليدوي.
- 377: preset كباب (بدون بصل/حار/طماطم/سلطة، محمّص+مقطوع) بتستخدم cc.added/cc.removed. 378: زر «il solito» (الأوردر الأكتر تكرارًا أو الأخير) عبر repeatOrderIntoCart؛ مفيش كتابة في الداتابيز.
- 251: regex الجلوتين اتوسّع (glutini / glutine free). 220: صور زوكيني (V-1-3) وثوم (V-2-0) كـoverride قبل 221.
- Rollback: ارجع للـPR السابق (b38.311)؛ مفيش تغيير داتابيز.


## D370 (b38.313) — «وضع الزبون» 🎧 (تسجيل حوار الكاونتر)
- `379-bpcounter.js`: زر 🎧 صغير باهت (30px، شفاف 28%) للمدير بس، يسار الشاشة تحت الأزرار العايمة. ضغطة = تسجيل (MediaRecorder، مع عدّاد أحمر)، ضغطة تانية = يقفل ويحوّل لـWAV 16kHz mono ويبعت لـ`call-draft` بـheader `x-counter:1` + جلسة المستخدم. حد أقصى 5 دقايق (يقفل ويبعت لوحده). لو الإرسال فشل: زر ↻ يعيد.
- `call-draft` v15 (إضافة فقط): `x-counter` يسمح لأي staff (`bp_is_staff`) بدل سر التليفون؛ اسم الملف `banco-*`؛ من غير مطابقة incoming_calls ولا رقم؛ البرومبت بيتنبّه إنها محادثة كاونتر (يتجاهل الكلام العادي، Asporto افتراضي). Rollback = v14 (`/home/claude/work/call-draft.v14.ts`). داتابيز: لا تغيير.
- المسودة تظهر في «مسودات المكالمات» (تأكيد بالسحب الأخضر زي المكالمات). بعد التحليل `bpVoiceLogExternal` (248) يكتب سجل مستقل في لوج الصوت (`src:'banco'`, mic:{dur,bytes,draft_id,n,conf,proc}) من غير ما يلمس الأوردر الحالي. `call_review` بيسجّل الموديل والزمن زي المكالمات.


## D371 (b38.314) — زر 🎧 اتنقل
- كان تحت شمال وشريط «Ordine» غطّى عليه وشفافيته 28%. بقى `top:6px; left:8px (26px، فوق شمال جنب Strumenti)`، حدّ أبيض وشفافية 60%، z-index 9000. مفيش تغيير تاني.


## D372 (b38.315) — وضع الزبون للكاشير + رقم/طاولة/دفع + مفتاح كل جهاز
- زر 🎧 يظهر للمدير والكاشير. الكاشير يشوف مسودات `banco-*` بس (فلتر `caller_label like 'banco-%'` على كل الاستعلامات)؛ مسودات المكالمات والأرقام للمدير. «حلّل تاني» وإعادة المحاولة التلقائية: المدير بس لمسودات المكالمات، والكاشير لمسودات banco-* عبر الدالة.
- call-draft v16 (إضافة فقط؛ rollback = v15 `/home/claude/work/call-draft.v15.ts`): (1) schema + `phone` و`table`؛ (2) قواعد الكاونتر: mangio qui/al tavolo → Tavolo (+رقم الطاولة لو اتقال)، porto via/asporto/banco/مفيش كلام → Asporto، consegna → Consegna + اسم/عنوان/رقم؛ الدفع فاضي لو «بعدين»؛ الرقم من الصوت بيتحفظ في call_drafts.phone بس لو 8-13 رقم؛ (3) **مفتاح Gemini بتاع الجهاز** في header `x-gemini-key` (بيُستخدم للطلب ده بس، مش بيتخزّن ولا بيتسجّل)، الكاشير من غير مفتاح = 403 no_key؛ المدير من غير مفتاح = مفتاح السيرفر.
- الكاشير: طاولة فاضية تلقائي (`OpsEngine._t.occupiedTables/tableCount`) لو Tavolo من غير رقم؛ رقم مشغول = أصفر.
- الصوت (059.04): `mangio/mangiamo qui|qua|dentro`, `sul posto` → Tavolo؛ `porto via`, `portare via`, `d'asporto`, `sporto` → Asporto.


## D373 (b38.316) — زر 🎧 أكبر + الكاشير يشوف مسودات جهازه بس (فلتر واجهة)
- شاشة ≥700px: الزر 46px (والعدّاد 80px). الكاشير: استعلامات call_drafts محصورة في ids اللي اتسجّلت من الجهاز ده (`localStorage bp_ctr_mine`، آخر 200) + `banco-%`. ده فلتر واجهة، مش حماية؛ الحماية الحقيقية = سياسات RLS (مقترحة، مستنية «نفّذ»: جدول draft_access + دالة نطاق + ختم -u<uid8> في اسم الملف من الدالة).

## D374 (b38.317) — حماية المسودات حقيقية (RLS) + صلاحية drafts من خزنة المالك
- migration `drafts_01_scope_perms`: `bp_drafts_scope()` (owner/perm drafts → all، مدير/كاشير → own، غيره none). كاشير يشوف ملفات `banco-…-u<uid8>` بتاعته بس؛ تسجيلات call-recordings وcall_review مقفولة بنفس المنطق. المدير العادي ما بيشوفش المسودات إلا بصلاحية من الخزنة (`drafts`:view).
- call-draft v17 بيختم الملف باسم الحساب ويكتب `src{email,device}`؛ الكاشير بيبعت `x-device-id`؛ كارت المسودة بيعرض «🎧 من: جهاز · حساب».
- rollback: work/sql/drafts_01_rollback.sql. كاش v604 / v340.

## D375 (b38.318) — خريطة التتبع: حركة مستمرة + تختفي عند الإقفال + نافذة 15 دقيقة
- track.html: الموتوسيكل بينزلق بسرعة ثابتة لحد النقطة الجاية (بدل ease 2.5ث)، polling 1.8ث وقت الخريطة، زر ☀️/🌙 محفوظ في `bp_lm_theme`، فلتر الغامق أوضح. السبب في «الخريطة فضلت بعد الإقفال»: `liveMap` كان بيتخطى لو busy، والـpolling بيتوقف عند Completato -> دلوقتي `lmHide()` فوري.
- 177-driver-live-location.js: إرسال الموقع كل 4ث (كان 8)، وشاشة السواقين تحدّث كل 2.5ث والمؤشر بينزلق.
- DB migration `track_01_driver_15min_window`: `get_order_tracking` ما بترجّعش `driver` للأوردر اللي ليه ميعاد `[⏰ HH:MM]` قبل الميعاد بـ15 د. rollback: work/sql/track_01_rollback.sql. كاش v605 / v341.
- أيضًا في b38.318: رسالة واتساب لينك التتبع (059.08) ما بقاش فيها «Ordina anche online» (الأوردر الأونلاين لسه مفتوحش). باقي الرسائل بتتحكم فيها خانة «Aggiungi il link Ordina online» في الأتمتة.

## D376 (b38.319) — نص صرف الكاسة للمشتريات + زيوت المخزن
- `cassaSync` (059.18): أصناف الفاتورة في حركة الكاسة 600 حرف (كانت 120 فتتقطع).
- بيانات: 3 صفوف في `inventory_items` (ids 111-113): Olio di oliva / Olio di mais / Olio per friggere، وحدة L، كمية 0. للرجوع: `delete from inventory_items where id in (111,112,113)`.
- موجود من قبل في نموذج الشراء: خيار «＋ Crea nuova voce in magazzino…» في اختيار المخزن لكل سطر. كاش v606 / v342.
- b38.319 (تكملة): حركة الكاسة للمشتريات بتعرض الفاتورة سطر سطر (كمية × صنف — سعر) عند الضغط (white-space:pre-line، 2000 حرف). نموذج الشراء: لو السطر مش مربوط بالمخزن، 3 اقتراحات «💡 Forse» بضغطة واحدة (`invSuggest` بالكلمات/البادئات).

## D377 (b38.320) — إعادة تحليل مسودة موجودة
- قائمة «مسودات المكالمات (7 أيام)»: زرار 🔁 حلّل تاني على كل صف ليه تسجيل (مش بس الفاشلة). بيستخدم نفس `x-redo-id` (call-draft v17): نفس الصف ونفس الـid بيتحدّث، فمفيش مسودة زيادة. السيرفر بيمسح التحليل القديم أول ما يبدأ، فلو جوجل فشل بتبقى «فاشلة» وتعيد المحاولة. كاش v607 / v343.

## D378 (b38.321) — تفاصيل الفاتورة للمصاريف القديمة
- `bp36.cashNote(ref)` بيبني النص من سجل المشتريات؛ `renderMoves` (059.11) بيستخدمه لما `m.ref` يطابق مشتريات، وإلا بيرجع لـ`m.note`. مفيش تعديل بيانات. كاش v608 / v344.

## D379 (b38.322) — 🎧 ما يعلقش
- 379-bpcounter.js: `toWav` بحد 12ث (وبعدها بيبعت الملف الأصلي)، fetch بحد 60ث (AbortController)، والضغط على الزرار وهو busy أكتر من 45ث بيفك القفل. السبب المحتمل لـ«ما بيعملش حاجة»: `busy` فاضل true لو التحويل أو الإرسال اتعلق، والكليك بيتجاهل بصمت. اللوج: آخر رفع من التابلت 17:31 (مسودتين فاضيتين is_order=false) وبعده مفيش طلبات للدالة. كاش v609 / v345.

## D380 (b38.323) — رسالة In arrivo بالمبلغ والعدد
- 348-bpcarmode.js: `orderBrief(o)` تضيف للرسالة «Il suo ordine: 2 pizze + …» + «Totale da pagare: X» (أو «già pagato» للأونلاين/المدفوع) + «Se qualcosa non torna…». رسالة «Sono qui» ما اتغيرتش. CSS: chip الساعة 21px والمبلغ 30px. كاش v610 / v346.
- تكملة b38.323: قناة الرسالة افتراضيًا WhatsApp (wa.me) وبتفاصيل الأوردر كاملة («2 Margherita + 1 Siciliana») + المبلغ؛ زرار «💬 WhatsApp / ✉️ SMS» في هيدر وضع العربية بيبدّل (`bp_car_msg_ch`) وفي SMS الرسالة مختصرة بالعدد (2 pizze + …). «Sono qui» بنفس القناة.
- تنسيق واتساب: رسالة منسّقة (*bold*، قايمة «• 2 × Margherita»، 💶 الإجمالي، ✅ Già pagato، 📍 لينك التتبع، تواصل)؛ SMS نص عادي مختصر.

## D381 (b38.324) — شريط المتصل لتليفون من غير ماكرو ringing
- السبب: 277-bpcallerjs.js كان بيعرض الشريط لـ`status='ringing'` بس. تليفون بونافيتسا بيبعت `answered` (رقم 10 خانات من غير +39) ومفيش `ringing`، فالشريط ما كانش بيظهر. دلوقتي `answered` طازة (أقل من 75ث، من غير duration، ومفيش ringing/ظهور لنفس الرقم في آخر 3 د) بتفتح الشريط. الأفضل برضه تضيف ماكرو «ringing» على التليفون ده. كاش v611 / v347.

## D382 (b38.325) — هيدر وضع العربية
- بعد إضافة زرار 💬/✉️ الهيدر ضاق: العنوان العربي اتكسر حرف حرف والـ✕ خرج برا الشاشة. دلوقتي: صف أول (العنوان + ✕ 56px)، وصف تاني للأدوات (قناة/لغة/صوت) بتتقسم بالتساوي. نفس `data-a` فمفيش تغيير في المعالجات. كاش v612 / v348.

## D383 (b38.326) — تم التسليم من الجيرو
- 059.07: زرار ✅ أخضر صغير (46px) جنب 🧭 و📞 في كل محطة في الجيرو. بيسأل تأكيد حسب الدفع: 💶 كاش «حصّلت X؟» / 💳 POS / ✅ مدفوع، وبعدين `updateOrderStatus(id,'Completato')` ويشيل المحطة من الجيرو. وضع العربية ما اتغيرش. كاش v613 / v349.

## D384 — b38.327: ✅ التسليم في الجيرو بنفس شاشة العربية + الزراير العايمة بتتسحب
- ✅ الصغيرة في الجيرو: كاش/كارت بتفتح نفس شاشة «الزبون دفع إزاي؟» بتاعة وضع العربية (طبقة 25 في updateOrderStatus) بدل confirm المتصفح الأسود؛ المدفوع أونلاين بس بيسأل تأكيد بسيط. الإلغاء من الشاشة بيسيب الأوردر في الجيرو.
- ملف جديد `380-bpfloatdrag.js` (فوق الطبقات القديمة، مفيش حاجة اتحذفت): زراير 📞 العايم، 🎙️ المسودات، 📞 من غير طلب، الوردية، الصوت، العربية بتتسحب وتتحط في أي مكان (الأخضر العايم بسحبة؛ الباقي بضغطة مطوّلة 0.45 ثانية). على الحافة (20px) بتتطوي وتفضل تتحرك. المكان محفوظ في `bp_fd_v1`، و`__bpFd.reset()` بيرجعها.
- منع التراكب: أي زرار ما اتحطش بإيد المستخدم بيطلع فوق اللي تحته (بره التابلت الأفقي).
- كاش v614 / v350.

## D385 — b38.328: «مراجعة الكيس» بالعربي: الرقم جنب الصنف
سطر CONTROLLO BORSA في كارت الأوردر وفي الجيرو بقى dir=ltr معزول (unicode-bidi:isolate) فـ«3 Pizze + 1 Piadina» ثابتة في الوضع العربي. كاش v615 / v351.

## D386 — b38.329
- «مراجعة الكيس» جوه تفاصيل الأوردر (.bp-card-go-b) بقى LTR معزول زي الجيرو.
- الزراير الجانبية (وردية/صوت/عربية/مسودات): touch-action:none!important عشان المتصفح ما يلغيش السحب بعد الضغطة المطوّلة. اتجرب بلمس حقيقي (CDP). كاش v616 / v352.

## D387 — b38.330 + call-draft v18 (تحليل voice_log 20/12)
- المحلل المحلي: «acqua naturale/frizzante» من غير حجم = 0.5L (قبل كده كان بيختار 1.5L لأنها الأولى في المنيو)؛ مع 1.5 / litro / grande بتفضل الكبيرة (059.13 bpWaterPick).
- call-draft v18 (سيرفر، بدون SQL): فراغ/هلوسة («...»، 00:00) = مش أوردر وtranscript فاضي؛ في وضع العداد جملة قصيرة فيها صنف («Vorrei una coca») = أوردر. رجوع: v17 (/home/claude/work/live17.ts).
- «tre gusti» + نكهة واحدة: مش عيب، بيفتح شاشة اختيار الأذواق الباقية (المسجّل «parsed» فاضي قبل ما تختار)، فمالمسناهوش.
- كاش v617 / v353.

## D388 — تنضيف الملفات (توثيق بس، من غير تغيير كود)
- نقل D69–D340 من `DECISIONS.md` إلى `DECISIONS_ARCHIVE_2.md` بنفس النص حرفيًا. الأسئلة المفتوحة فضلت في `DECISIONS.md`.
- ما اتمسحش أي ملف كود أو أصل. `img/sug-photos.js` نسخة من `src/js/375-bpsugphotos.js` بس `order.html` وsw-order بيحمّلوه مستقل، فيفضل. `wallet-hero*.jpg` مفيش مرجع ليها في المستودع، لكن ممكن Google Wallet يعتمد على روابطها، فاتسابت لحد تأكيدك.
- مفيش بيلد ولا كاش اتزوّدوا (التعديل docs بس).

## D389 — b38.331: توحيد مكونات الكباب + إصلاح «Solo carne» + لوج الصوت
- **الداتابيز (اتنفّذ بعد كلمة «نفّذ»):** `menu_items` ids 40 و65 و90 و97 و102 (Pizza/Calzone/Panino/Piadina/Vaschetta Kebab). كل واحد فيه دلوقتي `insalata, pomodoro fresco, cipolla` بالترتيب ده. `pom` (قبل `mozz`) = صلصة البيتزا، و`pomodoro fresco` = الطماطم الفريسكو (مكوّن مستقل، ما بيتدمجش مع الصلصة). Piadina Kebab Champignon (id 101) ما اتلمستش. صفوف المنيو ما اتعدّلتش: بتاخد من المنتج الأساسي.
- **rollback:** `update menu_items set ingredients='pom, mozz, kebab, insalate' where id=40; ... ='pom, mozz, kebab, insalate, salse' where id=65; ... ='Carne, insalate, salse' where id in (90,97); ... ='Piccola / Grande - carne, insalate, salse' where id=102;`
- **الكود:** «solo carne [e X]» على Pizza/Calzone Kebab كان بيشيل الكباب والـpom/mozz (الداتابيز بتكتبهم مختصرين). دلوقتي الكباب والصلصة والموتزاريلا بيفضلوا. على المنتجات اللي فيها kebab: «salsa di pomodoro» / «sugo» / «passata» / «base» = `pom`، و«pomodoro» لوحدها = fresco.
- **لوج الصوت:** `ok` ما بيعتبرش تحويل Asporto→Consegna خطأ لو العنوان اتكتب.
- **لسه مفتوح (مش اتعدّل):** كلمة «menù» مع panino/piadina kebab بتضيع في الصوت، لأن `bpMenuTwin` في 369-bpmenuswap.js بيستبدل نسخة 059.13 باسم وتوقيع مختلفين (وصف المنيو `Panino Kebab + Patatine + Bibita` ما فيهوش مكونات الكباب). محتاج قرار قبل التعديل.

## D390 — b38.332: المنيو بمكونات الكباب (حل 1)
- **الداتابيز (اتنفّذ):** `menu_items` id 68 و69 و70 (MENÙ PIZZA/PANINO/PIADINA KEBAB) بقوا فيهم مكونات الكباب + `Patatine + Bibita` (البيتزا: `+ Bibita` بس).
- **rollback:** `update menu_items set ingredients='Pizza Kebab + Bibita' where id=68; update menu_items set ingredients='Panino Kebab + Patatine + Bibita' where id=69; update menu_items set ingredients='Piadina Kebab + Patatine + Bibita' where id=70;`
- **الكود:** `369-bpmenuswap.js` كان بيستبدل `window.bpMenuTwin` (بحث بـ(list, p) في 059.13) بدالة تانية (it)، فـ«menù» كانت بتضيع في الصوت. اتسمّت `bpMenuTwinOf`. و059.14 بيستخدم الغريم MENÙ بس لو وصفه فيه مكونات المنتج (الفلافل وHot Dog زي ما كانوا). البيتزا فاضلة بعلامة +Menù.
- المخزون ما اتأثرش: وصفة Menu Combo من المنتج الأساسي + بطاطس + Coca lattina.
- **التالي:** D391 سطر المشروب (مش Coca) لوحده، ثم D392 لوج صور التوصيل (7 أيام).

## D391 — تصحيح: الكاشير بيقرا جدول `menu` مش `menu_items`
- D389 وD390 اتكتبوا على إنهم عدّلوا `menu_items`. **الغلط:** الكاشير بيقرا جدول `menu` (عمود `description`)، و`menu_items` ما فيش كود بيقراه. التعديلات دي ما أثّرتش على أي حاجة، واتعملها rollback بالكامل (ids 40,65,90,97,102,68,69,70 رجعوا لأصلهم).
- **التعديل الصح (اتنفّذ في `menu`):** ids 38 و65 و83 و86 و103 (Pizza/Calzone/Panino/Piadina/Vaschetta Grande Kebab) و96 و97 و98 (Menu Pizza/Panino/Piadina Kebab). الترتيب الثابت: `Insalata, Pomodoro fresco, Cipolla` بعد الكباب، وبعدها الصلصتين. وصفوف المنيو فيها نفس أسماء مكونات المنتج الأساسي (Carne, Insalata, ...) عشان `bpMenuTwin` يطابقهم.
- **rollback (الأصل بالظبط):** `update menu set description = case id when 38 then 'Pomodoro, Mozzarella, Carne, Insalata, Cipolla, salsa bianca, Salsa piccante' when 65 then 'Pomodoro, Mozzarella, kebab, insalate, salsa bianca, salsa piccante, Cipolla' when 83 then 'Pomodoro, Carne, insalate, Cipolla, salsa bianca, Salsa piccante' when 86 then 'Pomodoro, Carne, insalate, cipolla, salsa bianca, salsa piccante' when 103 then 'Pomodoro, Carne, insalate, Cipolla, salsa bianca, Salsa piccante' when 96 then 'Pomodoro, Pizza Kebab, Bibita, Patatine, Insalata, Cipolla, salsa bianca, Salsa piccante' when 97 then 'Pomodoro, Panino Kebab, Patatine, Bibita, Insalata, Cipolla, salsa bianca, Salsa piccante' when 98 then 'Pomodoro, Piadina Kebab, Patatine, Bibita, Insalata, Cipolla, salsa bianca, Salsa piccante' end where id in (38,65,83,86,103,96,97,98);`
- **درس:** أي اختبار لازم يتعمل على بيانات جدول `menu` الحقيقي، وأي SQL على المنيو يتكتب على `menu`.
- Vaschetta Piccola (id 102) وPiadina Kebab Champignon (id 90) ما اتلمسوش.

## D392 — b38.333: سطر المشروب في المنيو
- المشروب الافتراضي Coca ما بيتكتبش. لو الزبون اختار Sprite أو Fanta أو Coca Zero بيظهر **سطر صغير لوحده** (🥤 على الشاشة والمطبخ، `BIBITA:` على الحراري) بدل ما يتكتب جوه الإضافات (`+ Bibita: Sprite`).
- **التخزين ما اتغيّرش:** `+ Sprite` فاضل في اسم الصنف، لأن خصم المخزون (059.19) بيقراه من هناك ويخصم Sprite بدل Coca lattina.
- المنيو بس (علامة +Menù أو منتج Menu Combo). صنف عادي زي `Pizza (+ Sprite)` فاضل إضافة عادية.
- الكود: `window.bpDrinkOf` (059.08) + 059.07 (الأوردرات) و059.08 (الإيصال) و059.09 (المطبخ/KDS) و086 (الحراري، 3 أنماط).
- **لسه:** D393 لوج صور تطبيقات التوصيل (7 أيام).

## D393 — b38.334: لوج صور تطبيقات التوصيل
- لما الكاشير يصوّر طلب Deliveroo/Just Eat/Glovo، `src/js/381-bpdeliveryphotolog.js` بيحفظ نسخة WebP صغيرة (≤ ~380KB) في bucket خاص `delivery-photos` + صف في `delivery_photo_log` فيه `ai_result` (قراءة الذكاء). وعند «Salva» بيضيف `final` (اللي الكاشير حفظه).
- المقارنة بين `ai_result` و`final` هي اللي هنحسّن بيها القراءة مع الوقت (زي voice_log).
- المدة: 7 أيام (`expires_at`)، والمسح من التطبيق (أي جهاز، كل 12 ساعة) لأن SQL مش بيمسح ملفات الـstorage الفعلية.
- الصلاحيات: المالك يشوف الكل، وكل واحد يشوف بتوعه (زي مسودات المكالمات). الرفع للمدير والكاشير بس.
- **الداتابيز (محتاجة «نفّذ»):** `sql/delivery_photo_log_01.sql` + rollback `sql/delivery_photo_log_01_rollback.sql`. الكود بيشتغل بعد التنفيذ بس ومفيش تأثير على الطلب لو الجدول مش موجود.
- مش بنحفظ غير صور التوصيل (لما `parsed.platform` موجود).

## D394 — b38.335: ملاحظة كل صنف تنزل تحت صنفه
- ملاحظة الأوردر بتتقسم **وقت الطباعة بس** (مفيش تعديل في الأوردر المحفوظ): الجملة اللي بتبدأ باسم صنف في الأوردر (`Margherita ben cotta` / `Piadina kebab: poca insalata...`) بتنزل تحت الصنف ده كسطر NOTE، والباقي يفضل في صندوق NOTE فوق.
- الكود: `src/js/382-bpitemnotes.js` (`window.bpItemNotes.apply(o, items)` بيرجّع نسخ). بيتنادى في `orderDoc` (086 حراري) و`buildCompactKitchenHtml` (059.09) و`buildCompactReceiptHtml` (059.08). `itemInfo` بيضيف `i._bpNote` على `notes`.
- أي جملة فيها حساسية/glutine/lattosio بتفضل فوق دايمًا. جملة من غير صنف معروف بتفضل فوق. التطابق على بداية الجملة (الأطول يكسب).
- مش مغطّى: نمط الإيصال القديم `legacy` (HTML القديم).
- **لوج صور التوصيل (D393) اتنفّذ SQL بتاعه** (جدول + bucket خاص + 4 سياسات).
- Rollback: شيل استدعاءات `bpItemNotes` الثلاثة (الملاحظة ترجع كلها فوق).

## D395 — b38.336: صلصات وإنسالاتا Poca/Doppia في الكباب كله
- قايمة «Opzioni rapide» لـPizza Kebab كانت بتاخد قايمة البيتزا بس. دلوقتي `bpQuickGet('kebab:pizza')` = قايمة البيتزا + (Poca/Doppia) salsa وinsalata وcarne من قايمة الكباب.
- قايمتا الكباب (panino) والبيادينا اتضاف فيهم لو ناقصين بالاسم: Poca/Doppia salsa bianca، Poca/Doppia salsa piccante، **Poca insalata** (الإنسالاتا Poca بس، مفيش Doppia). مرة واحدة (علامة `_k3` في `bp_item_quick_v1`)، ومفيش حاجة اتمسحت أو اتغيّرت من تعديلات المدير.
- الأسماء نفس اللي الصوت بيفهمها. السعر 0 (حسب «Gestione Aggiunte»).
- Rollback: رجّع `059.20` (القوائم المضافة تتشال بالحذف 🗑️ من «Extra rapidi»).

## D396 — b38.337: بيبسي/كوكا من الصوت
- الاختبار على المنيو الحقيقي لقى: «coca cola» → Olive cipolle، «coca zero» → Cheddar Fries، «una coca» / «coca in lattina» → Coca Grande 1.5L (تطابق صوتي غلط).
- `src/js/383-bpvoicedrinks.js` (طبقة parser خارجية at=60): قبل الـparser بيحوّل النص لأسماء الليستينو بالظبط: coca / coca cola / coca in lattina = Coca Lattina 33cl، coca zero = Coca Zero Lattina 33cl، coca grande / 1,5 / litro e mezzo = Coca Grande 1.5L. وكمان «kebab piadina/panino» = «piadina/panino kebab».
- Sprite وFanta وAcqua وBirra كانوا شغالين. مش متغيّر: المشروب مع المنيو (بيتعامل في حوار المنيو v98).
- **لسه:** سطر اقتراح «تضيف مشروب/بطاطس؟» للأوردر الناقص.
- Rollback: شيل 383 من `manifest.json`.

## D397 — b38.338: رقم من غير اسم + ملاحظات الصنف في كارت الأوردر
- **الرقم من غير اسم:** وقت حفظ الأوردر (059.06) لو في رقم (7 أرقام فأكتر) والاسم فاضي (أو «Cliente»)، بيتضاف `📞 الرقم` لملاحظات الأوردر (لو مش مكتوب فيها). وفي `upsertCustomerProfile` (059.03) رقم من غير اسم **ما بيتعملّوش سجل جديد** في الدليل. السجل الموجود بالفعل (بنفس الرقم) بيتحدّث عادي.
- الرقم فاضل كمان في عمود `phone` بتاع الأوردر (التتبع والرجوع)؛ الجديد الملاحظة + عدم تلويث الدليل. بينطبق على أي أوردر (صوت أو يدوي).
- **كارت الأوردر:** `bpItemNotes.apply` (D394) اتطبّق كمان على عرض الكارت (059.07): ملاحظة كل صنف تحت صنفه، والباقي في الصندوق. عرض بس، مفيش تعديل في الأوردر.
- مش متغيّر: سجلات الدليل القديمة من غير اسم (محتاجة تنضيف منفصل لو عايز).
- Rollback: شيل التعديلات الثلاثة (059.03 وفرع else-if، 059.06 كتلة try، 059.07 سطرين).

## D398 — b38.339: اقتراح مشروب/بطاطس + مشروب المنيو من الصوت
- **شريط الاقتراح** (`src/js/384-bpordersuggest.js`، على `bpCartAfter`): لو السلة فيها أكل رئيسي (بيتزا/بانينو/بيادينا) من غير مشروب أو بطاطس، بيظهر تحت السلة «🥤 + Coca 33cl» و«🍟 + Patatine». كبسة تضيف (Coca Lattina 33cl / Patatine Fritte من المنيو)، و✕ تخفيه لحد ما السلة تفضى. الـMenu بيحسب مشروب+بطاطس. مش بيظهر وإنت بتعدّل أوردر قديم. مش بيمنع الحفظ ومفيش داتابيز.
- **مشروب المنيو من الصوت** (059.14): الفلتر القديم (v98) كان بيدوّر على فئة «bibit» والفئة الحقيقية «Bevande»، فمكانش بيشتغل أبدًا والكانز كانت بتتحسب على حدة. دلوقتي «menù panino kebab e una sprite» = Menu مع 🥤 SPRITE بنفس السعر. Coca = الافتراضي (مفيش حاجة)، Sprite/Fanta/Coca Zero على المنيو. لو معاك menu×2 و«una fanta» المنيو بيتقسم. Acqua/birra/Coca Grande بتفضل أصناف لوحدها.
- **«e patatine»** (383): «margherita e patatine fritte» كانت بتطلع Patatosa و«coca e patatine» كانت بتحط Patatine إضافة على الكوكا؛ دلوقتي صنف Patatine Fritte لوحده. «wurstel e patatine» و«tonno patatine» (منتجات) و«con patatine» ما اتغيّروش.
- Rollback: شيل 384 من `manifest.json`، ورجّع كتلة v98 في 059.14، وشيل سطر «e patatine» من 383.

## D399 — b38.340: معالج الفرع الجديد
- المعالج الموجود (`TemplateConfig.openWizard`، 4 خطوات) اتوسّع لـ7: بيانات المطعم ← **الهوية والألوان والتفاصيل** (اسم مختصر، لونين hex بتحقق، مدينة/محافظة/CAP، مواعيد، واتساب، P.IVA، رابط الموقع) ← **الميزات** (16 مفتاح checkbox) ← Supabase ← التشغيل ← AI ← مراجعة.
- في المراجعة زرار **⬇️ تنزيل حزمة الفرع (tenant.js)**: ملف جاهز بصيغة `tenant.sample.js` (`setupDone:true`, `rev:1`, `enforce`). **من غير أسرار**: بدون PIN/Gemini/Maps، ويرفض مفتاح `service_role` أو `sb_secret_`. بيقرا من المسودة الحالية (حتى قبل الحفظ). متاح كمان `TemplateConfig.tenantText()`.
- `WHITE_LABEL_HANDOVER.md`: خطوات تسليم فرع. **مش مؤتمت لسه:** schema Supabase الأساسي (مفيش سكربت واحد). ده البيلد الجاي ومحتاج «نفّذ».
- التغيير في `config/template.config.js` بس (مفيش تغيير في سلوك الفرع الحالي؛ المعالج بيفتح بس لو `setupDone` false أو من الإعدادات).
- Rollback: رجّع `config/template.config.js` وامسح `WHITE_LABEL_HANDOVER.md`.

## D400 — `sql/schema_base.sql`: الـschema الأساسي للفروع الجديدة
- اتولّد **بالقراءة بس** (`pg_get_*` من الكتالوج) من مشروع الفرع: 50 جدول public + 12 في `bp_private`، 275 policy، 117 دالة، 42 trigger، 95 index، 2 view، grants، Realtime، 4 buckets + policies الـstorage، وبذور فاضية (`shop_settings`، `bp_hooks` بقيم فاضية، `sec_cfg`). **مفيش بيانات ولا أسرار** (اتفحص: مفيش إيميلات/أرقام/مفاتيح). استثنيت `menu_desc_backup_20261207` (نسخة احتياطية قديمة).
- رابط المشروع اتشال من دالتين (`order-notify`/`cust-notify`) واتحط `__SUPABASE_URL__`.
- **اتجرّب** على Postgres 16 محلي بـstubs لـauth/storage: قاعدة فاضية = 0 أخطاء، تشغيل تاني = 0 أخطاء، والأعداد بتطابق الأصل (الجداول والـpolicies والدوال والـtriggers والـindexes).
- لقيت وصلحت أثناء الاختبار: أعمدة identity (21)، العمود المحسوب `shift_handovers.difference`، الـindexes اللي بتنادي دوال (اتنقلت بعد الدوال)، وتكرار الـPK (idempotent).
- **مش مجرّب:** تشغيله على مشروع Supabase حقيقي جديد، ولا نشر Edge Functions (كودها مش في المستودع). مفيش أي تغيير على مشروع الفرع الحالي.

## D401 — كود الـEdge Functions في المستودع (`supabase/functions/`)
- اتقرا **بالقراءة بس** من مشروع الفرع ونزل **كما هو منشور** (12 دالة). كان في المستودع 6 منهم (call-draft، cc-photo، cust-notify، order-notify، security-notify، vault-admin)، اتحدّث منهم call-draft وvault-admin، واتضاف 6: gemini-proxy، shift-notify، traccar-ingest، tts-eg، wallet-issue، wallet-sync. تعديلين شكليين بس لفحص الأسرار في الـCI (رقم مثال في تعليق wallet-sync، وسلسلة PEM بـ`(?:BEGIN|END)`)؛ نفس السلوك. مفيش إعادة نشر على المشروع.
- **قرار المالك (20/12):** رفع الناقص + التحديثات بعد ما auto mode نبّه إن ده كود سيرفر في ريبو عام. فحصي المحلي فاته رقم تليفون في تعليق wallet-sync، والـCI (`static_checks`) لقطه واتشال؛ مفيش مفاتيح/إيميلات (الأسرار `Deno.env` أو `bp_hooks`).
- `supabase/functions/README.md`: جدول الـSecrets لكل دالة، JWT مطلوب ولا لا، أوامر النشر، و4 حاجات لازم تتعدّل لفرع جديد (CORS بتاع gemini-proxy، افتراضيات wallet-issue، prompt الـcall-draft، مفاتيح VAPID).
- **مش مجرّب:** نشرها على مشروع جديد. لو حد عدّل دالة من لوحة Supabase بعد اللقطة دي، النسخة هنا أقدم.
- docs فقط: مفيش تغيير في الكاشير (مفيش بيلد/كاش جديد).

## D402 — b38.341: صلصات Pizza Kebab + أزرار السلة
- **المشكلة 1:** شاشة Personalizza لـ«Pizza Kebab» كانت بتقرا قائمة `pizza` بس (`sugKey` بيرجّع `pizza` للـkind=pizza قبل ما يشوف الكباب)، فإضافات b38.336 (Poca/Doppia salsa، Poca insalata) ما بتظهرش.
- **الحل:** `377-bpunifiedcust.js` → `sugListKey`: Pizza Kebab بتقرا `bpQuickGet('kebab:pizza')` (قائمة البيتزا + صلصات/سلطة/لحمة الكباب). مفتاح الصور والترتيب فاضل `pizza` (مع رجوع لصور الكباب/البيادينا للأزرار الجديدة). زرار «Modifica lista» لسه بيفتح تبويب Pizze؛ الصلصات في تبويب Kebab.
- **المشكلة 2:** في Carrello Pro كل `.cart-mod-btn` كان بيتكتب عليه `✏️ Personalizza` بـCSS، فزرار «🥤 Fanta ▸ cambia» و«↩️ Solo …» كانوا مخفيين. الفانتا كانت متحفوظة وبتتطبع.
- **الحل:** CSS في `376-bpunifiedcss.css` يخلي `.b73drink` و`.bp-swap` يعرضوا نصهم.
- Rollback: شيل سطرين `sugListKey` في 377 وآخر كتلة CSS في 376. كاش sw v628 / sw-order v364.
- **صور:** 5 صور جديدة (poca/doppia salsa bianca وpiccante وpoca insalata) في `img/` ومربوطة في `375-bpsugphotos.js` بمفاتيح `kebab:` و`piadina:`.

## D403 — b38.342: مشاركة الموقع أوتوماتيك عند In consegna
- السبب: خريطة الزبون بتحتاج حالة «In consegna» + موقع السواق أحدث من 3 دقايق. الحالة كانت بتتحوّل، لكن المشاركة زرار يدوي (📡) فالموقع كان واقف من الصبح (أوردر 1758).
- الحل: layer جديد `385-bpautosharegps.js` بيلف `updateOrderStatus` و`markRouteInConsegna` وبعد ما الحالة تبقى In consegna بينادي `bpDriverShareAuto()` (جديدة في 177): لو الدور driver أو manager والتطبيق مفتوح والإذن مش مرفوض يبدأ المشاركة. الزرار اليدوي لسه شغال.
- لازم الشاشة تفضل مفتوحة (المتصفح بيوقف GPS في الخلفية).
- Rollback: شيل 385 من manifest وكتلة `bpDriverShareAuto` من 177. كاش sw v629 / sw-order v365.

## D404 — b38.343: Personalizza بتتمرر كلها
- المشكلة (بيتزا ميتا-ميتا / أي Personalizza على الموبايل): الاسم + SOLO CARNE + Rapidi + أزرار الأقسام كانت ثابتة وبتاخد نص الشاشة، والمكونات بتتمرر في مساحة صغيرة تحتها.
- الحل: CSS في `376-bpunifiedcss.css` (بس خارج وضع الأفقي القصير): `.pk-sheet` هو اللي بيتمرر، و`.pk-body` مش بيتمرر لوحده؛ العنوان فوق و«Fatto» تحت ثابتين (sticky). شريط «Scelti» بقى في آخر التمرير (العدّاد ➕/🚫 لسه ثابت في الفوتر).
- Rollback: شيل كتلة b38.343 من آخر 376. كاش sw v630 / sw-order v366.

## D405 — b38.344: نص البيتزا بنفس نافذة Personalizza
- gOpenMod يفتح ssOpen("half") (ctx بدون formato/qty) بدل pk-sheet القديم؛ G.mods وgModTxt والطباعة كما هي (كانت تقرأ [senza…, +…] لكل نص). Fallback للقديم عند أي خطأ.
- Rollback: رجّع النداء لـ openIngPicker في gOpenMod. sw v631 / sw-order v367.

## D406 — b38.345: 📞 سجل المكالمات مكان 🗂️
- شيل زرار 🗂️ من 147 وأضاف 📞 في 347 يفتح openOld (المدير: الكل، الكاشير: «banco» بتاعه بس). مكالمات MacroDroid بلا بصمة جهاز فمش مفصولة.
- Rollback: رجّع حقن 🗂️ في 147 وشيل mountLog. sw v632 / sw-order v368.

## D407 — b38.346: ضغطة طويلة على بيتزا في شاشة الجوستي
- 059.17: pointerdown 480ms على [data-gp] = يحط البيتزا في الشريحة النشطة (gChoose) ويفتح gOpenMod (نافذة Personalizza الموحدة ssOpen half). النقرة القصيرة زي ما هي.
- Rollback: شيل كتلة b38.346 قبل listener input في 059.17. sw v633 / sw-order v369.

## D408 — b38.347: حد نص الشكوى 800
- rate.html: maxlength وslice من 300 إلى 800. القاعدة (بإذنه الصريح): migration `complaint_note_limit_800` غيّرت `left(...,300)` إلى 800 في `submit_track_complaint`. Rollback: نفس الدالة بـ 300. sw v634 / sw-order v370.

## D409 — b38.348: اهتمام أكبر بالأوردر اللي عليه شكوى
- السبب: تينت «Consegna» (373) كان بيغطي الوردي فالأوردر يطلع أزرق. الحل: CSS في آخر 376 بخصوصية أعلى: خلفية وردي قوي + شريط علوي + حد أحمر 3px + نبض (للمفتوحة بس)، والمقفولة هادية. 321: عدّاد الشكاوى المفتوحة ×N في الشريط.
- Rollback: شيل كتلة b38.348 من آخر 376 وسطر cnt/label في 321. sw v635 / sw-order v371.

## D410 — b38.349: عجينة/لاكتوز للبيتزا نص-نص كلها
- 059.17: صف أزرار data-gd تحت Normale/Baby/Maxi. بيكتب الإضافة على كل نص ([+Integrale] في الاسم فالطباعة تقرأه) والسعر مرة واحدة (dedupe في gModPrice). Senza glutine معطّل مع Maxi. G.dough بيتصفّر في resetG.
- Rollback: شيل كتلة b38.349 من 059.17. sw v636 / sw-order v372.

## D411 — b38.350: Baby بتخصم 85% من وصفة Normale
- طلبك: «بيبي بتاخد تقريباً 85% من النورمالي». `usageFor` (خصم المخزون) وحساب تكلفة تقرير الربح كانوا بيدوّروا على وصفة `Baby` ومفيش، فالبيبي ما كانتش بتخصم ولا بتتحسب تكلفتها.
- دلوقتي: Baby = وصفة Normale × 0.85 للمكونات بس. سطور العلب/الفاسكيت (`pk`) والمشروب والبطاطس (`g`) ما بتتقسمش. النسبة قابلة للتغيير من `cfg.babyRatio` (الافتراضي 0.85). بيشتغل مع نص-نص (النسبة بعد القسمة على الأنصاف).
- المخزون الحالي مولّد تلقائي وما اتظبطش (قرارك 20/12): الأرصدة الصفرية مش حقيقية؛ ما اتغيّرتش أي بيانات.
- `menu_items` (112 صف): مش مستخدم في أي كود. القرار: يفضل في القاعدة كأرشيف من غير حذف ولا تعديل؛ لو عايز نحذفه بعدين يتعرض مع Rollback الأول.
- الرجوع: شيل `isBaby/rsz/lf/babyRatio` من 059.19. sw v637 / sw-order v373.

## D412 — b38.351: عجينة/لاكتوز لنص-نص في order.html (توحيد الأونلاين مع الكاشير، دفعة 1)
- القياس: `order.html` له محرك تعديل لوحده (`openCustom`/`hhView`) مش `ssOpen`. الفرق الأول: الزبون ما يقدرش يختار عجينة لنص-نص. الباقي (Baby، مطابقة الوصفة) محتاج دالة السيرفر، مؤجل.
- الحل: صف «🥖 Impasto» في تاب metà e metà / 3-4 gusti (Normale / Integrale / Senza glutine / Senza lattosio) بقواعد D410: Integrale وSenza glutine بيلغوا بعض، وSenza glutine معطّل مع Maxi.
- التسعير: السيرفر (`create_online_order`) بيجمع سعر كل إضافة في كل جزء، فالعجينة بتتكتب على **الجزء الأول بس** عشان تتدفع مرة واحدة (زي الكاشير)، وملاحظة «Impasto … su tutta la pizza» بتتضاف للصنف عشان المطبخ يفهمها لكل البيتزا. خصم المخزون في الكاشير (`usageFor`) بيقرا العجينة من الاسم كله فبيحسبها صح.
- ما اتغيّرتش القاعدة ولا العقد. Baby أونلاين: السيرفر بيحوّل أي حجم مش Maxi لـNormale، فمحتاج تعديل `create_online_order` (موافقة صريحة + Rollback).
- Rollback: Revert للـPR (order.html بس). sw v638 / sw-order v374.

## D413 — b38.352: Baby أونلاين (order.html + create_online_order)
- القياس: الكاشير فيه Baby (نفس سعر Normale، وبيخصم 85% من المخزون) والأونلاين ما كانش فيه.
- الدالة: `create_online_order` بقت تقبل `size:'Baby'` للبيتزا بس (غير كده `BAD_ITEM`)، بنفس سعر Normale، وبتسجل السطر `size='Baby'` في `order_items` (فالمخزون بيخصم 85% من D411). Baby مع Menu مرفوض. اتنفذت بعد موافقة «نفّذ»، والـRollback في `sql/online_baby_01_rollback.sql`.
- الصفحة: زرار «👶 Baby» جنب Normale/Maxi للبيتزا العادية بس (مش في نص-نص). مع Senza glutine أو Menu بيتلغي، والبروموهات بتعتبره Normale زي السيرفر.
- Rollback: Revert للـPR، والدالة القديمة من ملف الـRollback.

## D414 — b38.353: تنسيق شاشة Pizza a gusti أضغط وأفخم
- الطلب: الشاشة سايبة مساحة صغيرة للبيتزات. الحل CSS بس (في آخر `226-bpgustibright.css`): هيدر أنحف، المودات والأحجام والعجينة في 3 صفوف بأعمدة متساوية بدل التقسيم المتكسّر، شرايح 100px بدل 134، زرار «Riempi» وخانة البحث والفوتر أقصر، وشريط الأكثر مبيعاً أصغر.
- إصلاح: z-index خانة البحث 30 عشان أسعار البيتزات ما تطلعش فوقها.
- القواعد معزولة على الموبايل الطولي (`max-width:819px` + portrait)، فالتابلت والأفقي زي ما هم. ما اتغيّرش أي JS ولا أي سلوك.
- Rollback: Revert للـPR. sw v640 / sw-order v376.

## D415 — b38.354: تبديل الوصفة أونلاين (Miami Beach)
- القياس: الكاشير (`bpRecipeSwap`) لو الزبون شال/زوّد مكونات وطلعت نفس مكونات بيتزا تانية في القايمة، بيحوّلها للبيتزا دي بسعرها بدل ما يحاسب إضافات. الأونلاين كان بيحاسب الإضافات (+2 لكل واحدة).
- الحل في `order.html` بس (`recipeSwap`، نفس تطبيع الأسماء بتاع الكاشير): عند «Aggiungi» لبيتزا عادية بتتبعت id البيتزا المطابقة بدون Senza/Extra، فالسيرفر بيسعّرها من القايمة. من غير تغيير في الدالة ولا القاعدة. العجينة (Integrale/Senza glutine/Senza lattosio) بتفضل إضافة مدفوعة على البيتزا الجديدة.
- بتتخطى: Baby، نص-نص/3-4 gusti، calzone/focaccia/Menu. الـMenu (Bibita + Patatine) مسموح.
- Rollback: Revert للـPR (order.html بس). sw v641 / sw-order v377.

## D416 — b38.355: المكونات الخلصانة أونلاين + بدّل مجاناً
- الدوال (اتنفذت بعد «نفّذ»، ملفات `sql/online_swap_01*.sql`): `get_online_menu` بترجع `off` (أسماء الخلصان من `ing_off` من غير المنتجات `p:`)، و`create_online_order` بتقبل `sw:[{o,i}]` على البيتزا العادية: `o` لازم يكون خلصان وفي وصف البيتزا وفي Senza، و`i` مش خلصان وفي Extra، وساعتها `i` بيتحسب بصفر. غير كده بيتحاسب عادي.
- الصفحة: مكوّن خلصان = ⛔ معطّل في Extra، وفي البيتزا اللي أساسها فيه خلصان بيظهر شريط «Sostituisci gratis» وبيفتح اختيار البديل. البديل مجاني في السعر والسلة وإعادة التسعير. نص-نص ما فيهوش تبديل.
- Rollback: الدوال من `sql/online_swap_01_rollback.sql`، والصفحة Revert للـPR. sw v642 / sw-order v378.

## D417 — b38.356: بحث الزبون بالكتابة والصوت الإيطالي (order.html)
- خانة بحث + زرار 🎤 فوق التصنيفات (جوه الشريط الثابت). الصوت بـ Web Speech API في المتصفح بلغة `it-IT`، والزرار بيختفي لو المتصفح ما بيدعمهوش. من غير أي مفاتيح ولا سيرفر ولا تغيير في القاعدة.
- البحث: كل كلمة لازم تظهر في الاسم أو الوصف أو التصنيف، مع تساهل في المفرد/الجمع وتجاهل كلمات الجملة («vorrei una pizza con…»). بيعرض نتايج من كل التصنيفات، والضغط على أي تصنيف بيمسح البحث. بطاقة «Prenota» فضلت فوق الشريط.
- Rollback: Revert للـPR (order.html فقط). sw v643 / sw-order v379.

## D418 — b38.357: الخلصان ما يتقبلش + تنقّل أسهل في الأونلاين
- أي بيتزا/منتج أساسه فيه مكوّن خلصان (M.off) ما بيتضافش للسلة من غير ما الزبون يبدّله (بيتزا عادية) أو يشيله «Senza»: ضغطة + السريعة بتفتح شاشة التعديل بتحذير، و«Aggiungi» بيرجّع تحذير أحمر ويرفض، ونص-نص كمان. في الملخص لو سطر فيه خلصان بيظهر تحذير و«Invia» بيرفض بعد تحديث القايمة. البدايل الخلصانة بتظهر معطّلة ⛔ في قايمة التبديل.
- إصلاح: لون نص شريط الخلصان كان مش مقروء على الخلفية الداكنة.
- الملخص: هيدر ثابت فيه «‹ Menu» + زرار «➕ Aggiungi altro dal menu». زرار الرجوع في الموبايل بقى يقفل النافذة المفتوحة (الملخص/التخصيص/الدليل/الحجز) بدل ما يطلّع الزبون من الصفحة (History API، بدون تغيير في السيرفر).
- Rollback: Revert للـPR (order.html فقط). sw v644 / sw-order v380.

## D419 — b38.358: صوت الأونلاين أذكى (نسخ تعلّم الكاشير)
- التعلّم في الكاشير (`menu_aliases`) متخزن في قاعدة المحل للستاف بس. الأونلاين ما بيقراش الجدول ده مباشرة. المقترح (`sql/online_alias_01.sql`، لسه ما اتنفذش): `get_online_menu` ترجّع `al` = [{k, n}] للأسماء المتعلّمة لمنتجات نشطة أو مكونات بس، من غير النصوص الحرة `txt:`. لو اتنفذ الصفحة بتستخدمه تلقائياً، ولو لأ بتتجاهله.
- من غير SQL، الصفحة اتحسّنت: تصحيح أخطاء التعرف على الصوت (مسافة Levenshtein للكلمات الشبه، ودمج الكلمات المقسومة «mar gherita»)، وذاكرة محلية على موبايل الزبون نفسه (`bp_sq_learn`، آخر 60): البيتزا اللي بيضيفها بعد بحث صوتي بتطلع أول نتيجة المرة الجاية. مفيش أي كتابة في القاعدة، فمفيش حلقات مزامنة.
- Rollback: Revert للـPR (order.html). الـSQL لو اتنفذ: `sql/online_alias_01_rollback.sql`. sw v645 / sw-order v381.

## D420 — b38.359: «Ordina di nuovo» أونلاين
- بعد إرسال طلب ناجح، الصفحة تحفظ آخر طلب على موبايل الزبون فقط (`bp_last_order`، حتى 12 سطر، صالح 90 يوم). مفيش كتابة في القاعدة ولا بيانات شخصية.
- لما السلة فاضية والطلب مفتوح، يظهر كارت «Ordina di nuovo». الضغط يعيد الأسطر بأسعار القايمة الحالية (`linePrice`)، ويتخطى أي سطر منتجه/إضافته اتشال (`lineGone`) أو فيه مكوّن خلصان (`lineOff`) ويقول للزبون. بعدها يفتح ملخص الطلب.
- السعر النهائي يتحسب في السيرفر زي أي طلب (`create_online_order_checked`). Rollback: Revert للـPR. sw v646 / sw-order v382.

## D421 — b38.360: ترتيب نتائج بحث الأونلاين بالوصفة الأقرب
- قبل كده كل المنتجات اللي فيها الكلمات كانت بترتب بالاسم أبجدياً، فـ«prosciutto funghi» كانت بتجيب Regina في الآخر.
- دلوقتي (`sqMatch`): الوصفة اللي مكوناتها (من غير Pomodoro/Mozzarella) بالظبط اللي قاله الزبون تاخد +50 فتطلع الأول، والباقي بالأقل مكونات زيادة. التعلّم المحلي (`bp_sq_learn`) لسه بيتقدم على الكل. صفحة فقط، مفيش DB. Rollback: Revert للـPR. sw v647 / sw-order v383.

## D422 — b38.361: سهم الإضافات + شرح الكونسينيا
- شريط تبويبات الإضافات في شاشة Personalizza (أونلاين) بقى فيه سهم › متحرك (`pktHint`) طول ما فيه تبويبات لسه ما اتشافتش، ويختفي في الآخر، والضغط عليه يسكرول. وموضع الشريط بيتحفظ عند اختيار تبويب، والتبويب النشط بيظهر.
- الكونسينيا (€2 تحت €10) كانت أصلاً بتظهر في ملخص الطلب بس، مش في الشريط السفلي. دلوقتي الملخص بيشرح السبب: «Per ordini sotto €10 … ti mancano €X … il ritiro è gratuito».
- صفحة فقط. Rollback: Revert للـPR. sw v648 / sw-order v384.

## D423 — b38.362: شفافية الأسعار + حماية الرجوع (أونلاين)
- ملخص الطلب (`brkHtml`): كل سطر بيوضّح سعر البيتزا الأساسي (Normale/Maxi/Baby)، وكل إضافة بسعرها جنبها (+ €2)، و«Senza» والاستبدال المجاني «gratis»، والمنيو +3. نفس الحسابات (`xp`) اللي بيستخدمها السعر، فمفيش فرق. أسطر نص ونص (hhd) لسه بتتعرض بالشكل القديم.
- حماية زرار الرجوع: في الصفحة الرئيسية بدون نافذة مفتوحة، أول ضغطتين بيعملوا تنبيه وبيفضلوا في الصفحة (`pushState` حارس)، والتالتة بتطلّع. النوافذ (ملخص، تخصيص...) لسه بتتقفل بالرجوع زي b38.357. التصفير بعد 6 ثواني.
- صفحة فقط. Rollback: Revert للـPR. sw v649 / sw-order v385.

## D424 — b38.363: Metà e metà أونلاين: بحث + إخلاص + تثبيت
- البحث (كتابة/صوت) داخل تبويب «Metà e metà» بقى بيفلتر ويرتب «Pizze disponibili» بنفس محرك `searchRes` (alias/ASR/الوصفة الأقرب)، والتعلم المحلي بيتسجل عند اختيار البيتزا بعد بحث صوتي.
- المكوّن الخلصان: شارة ⛔ على البيتزا في القايمة، وعلى مكوّنات المربع، وتنبيه عند الاختيار؛ والإضافة لسه بتتمنع لحد ما يعمل «Senza». الاستبدال المجاني داخل نص ونص محتاج تعديل في `create_online_order` (حقل `sw` في كل جزء) وما اتعملش لسه.
- المربعين (`.hh-slots`) `position:sticky` تحت شريط البحث/الأقسام (`--stkh`)، فيها صورة البيتزا، والمكونات تحتها. صفحة فقط. Rollback: Revert للـPR. sw v650 / sw-order v386.

## D425 — b38.364: بحث «Pizza a gusti» في الكاشير = بحث الأونلاين
- قبل كده البحث كان يدوّر على العبارة كلها كـsubstring («prosciutto funghi» ما تلاقيش «prosciutto, funghi») فيطلع «Nessuna pizza trovata». دلوقتي `gSearch` في `059.17`: كل كلمة لوحدها (أي ترتيب، جذع الكلمة)، تصحيح الأخطاء الصوتية (Levenshtein + دمج كلمات مقطوعة)، الأسماء المتعلّمة (`gemAliasLoad`، منتجات فقط) تطلع أول، والوصفة المطابقة (من غير Pomodoro/Mozzarella) تاخد +50 فتطلع أول، والباقي بأقل مكونات زيادة. نفس القاعدة في `gMatches` (بتستخدمها الصوتي).
- التعلّم: لو الكاشير بحث بالصوت واختار بيتزا غير النتيجة الأولى، يتسجل alias بـ`gemAliasSet` الموجودة (بحماية «مش اسم منتج حقيقي»، ومزامنتها الحالية، من غير حلقة جديدة).
- Rollback: Revert للـPR. sw v651 / sw-order v387.

## D426 — b38.365: صوت الجوستي في الفتحة الصح + مربعات أوضح + قاعدة التوحيد
- `gVoiceMulti` كان بيملى من الفتحة 1 دايماً (فـ«una prosciutto e wurstel» كانت بتتحط في الأولى). دلوقتي بيبدأ من `G.pick`؛ ولو العدد أكبر من الباقي بيملى الفتحات الفاضية بس ومبيمسحش اللي اتختار. `gBestMatch` بقى بيرجع الوصفة المطابقة/الاسم المتعلّم/تصحيح الصوت (نفس `gSearch`)، والتطابق التام بيتختار تلقائي في الفتحة الحالية.
- مربعات الفتحات بالصورة: كان `filter:brightness(1.35)` على المربع كله بيفتّح الكلام. اتشال، والتغطية الغامقة أقوى، والمكونات (من غير Pomodoro/Mozzarella) مكتوبة جوه المربع.
- **قاعدة شغل (طلب المالك):** أي قاعدة بحث/صوت/تعلّم/عرض مكونات/تنبيه خلصان بتتعمل في الكاشير تتطبّق نفسها في الأوردر الأونلاين، والعكس، من غير ما يتطلب كل مرة.
- Rollback: Revert للـPR. sw v652 / sw-order v388.

## D427 — b38.366: ingrediente esaurito = UNA sostituzione gratis (1:1) nelle metà/gusti
- السبب: في الكاشير تنبيه «⛔ Bresaola esaurito — Decidi» كان يفضل حتى بعد «Senza»/البديل على نص من «metà metà»، لأن `partsOf` كان يقرأ التعديلات من اسم الجزء فقط بينما طبقات الجوستي بتفصلها في `g.mods[i]`. اتصلّح: `partsOf` بيقرأ `g.mods[i]` كمان.
- `gSwapFix(i)` في `059.17`: لو النص فيه إضافات وفي مكوّن ناقص من قاعدة البيتزا ومش متشال، بيتشال تلقائياً («senza X» في الاسم)، وأول N إضافات (N = عدد الناقص المتشال) مجانية، والباقي بسعره. يعني بيتزا بديل واحد مجاني، أي إضافة زيادة مدفوعة.
- المطابقة للأونلاين: السيرفر أصلاً 1:1 للبيتزا العادية؛ نص-نص أونلاين لسه بيمنع لحد «Senza» (محتاج SQL `sw` لكل نص — مؤجل لحد «نفّذ»).
- Rollback: Revert للـPR. sw v653 / sw-order v389.

## D428 — إخفاء Prosciutto crudo وPancetta من الإضافات (DB فقط، بدون بيلد)
- اتنفّذ `sql/extras_hide_01.sql` على `extras_config` id=2 بعد موافقة المالك: اتشالوا من قوائم Salumi في altro/pizza/panino/piadina (5547 → 5379 حرف). الكاشير والأونلاين بيقروا من نفس الجدول.
- Rollback: `sql/extras_hide_01_rollback.sql` (استرجاع حرفي للنسخة القديمة). يظهر بعد Refresh/إعادة فتح الصفحات.

## D429 — b38.367: صوت «Metà e metà» أونلاين زي الكاشير
- `hhVoicePlace` في order.html: بعد انتهاء الميكروفون في شاشة metà metà، لو النتيجة وحيدة أو مطابقة للوصفة (`hhExactTop`) تتحط في الجزء النشط (`H.act`) وبعدها في أول جزء فاضي؛ «una X e una Y» و«due X» بيملوا أكتر من جزء. لو مش مضبوطة بتفضل قايمة البحث للاختيار باللمس. تنبيه ⛔ للناقص زي التاتش. مفيش كتابة DB (تعلّم محلي بس).
- فكرة مؤجلة: شاشة الزبون (claude/IDEAS_BACKLOG.md).
- Rollback: Revert للـPR. sw v654 / sw-order v390.

## D430 — b38.368: استبدال مجاني 1:1 لكل جزء في metà metà / 3-4 gusti أونلاين
- SQL `sql/online_hh_swap_01.sql` اتنفّذ بموافقة المالك: `create_online_order` بيقبل `sw:[{o,i}]` داخل كل جزء من `hh`؛ نفس شروط البيتزا العادية (o ناقص في الداتابيز، i مش ناقص، o في وصفة الجزء ومتشال Senza، i مضاف، ومرة واحدة لكل بديل). باقي الدالة زي ما هو، و`anon` من غير execute. Rollback: `sql/online_hh_swap_01_rollback.sql`.
- الصفحة: `smOf` فيه `sw` لكل جزء، زر «Sostituisci gratis» في ⚙️ الجزء، الأسعار (`hhBase`/`hhPriceH`/`hhView`/`linePrice`) بتستعمل `xsumS`، و`hd[i].sw=swList(m)` بيتبعت للسيرفر. بديل واحد مجاني لكل ناقص؛ الإضافة التانية بسعرها.
- sw v655 / sw-order v391.

## D431 — b38.369: شاشة الزبون (Customer Display)
- صفحة جديدة `display.html` (جذر المستودع، public mode، من غير كتابة) بتستقبل من الكاشير عن طريق Supabase Realtime **broadcast** على قناة `bp-cd-<كود>`؛ مفيش جدول ولا بيانات زبون محفوظة (أسطر وأسعار وإجمالي واسم أول فقط في شاشة التأكيد؛ لا تليفون ولا عنوان).
- الكاشير: `src/js/386-bpcustomerdisplay.js` (طبقة مستقلة): بترسل بعد `renderCart` (hook `bpCartAfter`)، وبتراقب `#bpCf` (شاشة التأكيد قبل الحفظ، طبقة 70) فتعرضها للزبون بخط كبير، وبتلف `doSaveOrder` عشان تبعت «شكراً» بعد الحفظ. الإعدادات (لون/ثيم/حجم/خط/شعار/عرض التعديلات/رسالة الشكر/نصوص الراحة/ملاحظة ثابتة) في كارت «Schermo cliente» جوه ⚙️ وتتخزن محلياً `bp_cd_cfg`.
- الربط بكود عشوائي 8 حروف (زرار «Nuovo codice» بيغيّره). sw v656 / sw-order v392. Rollback: Revert للـPR.

## D432 — b38.370: تخصيص موسّع لشاشة الزبون
- الستايل الافتراضي «Crema» على شكل شاشة التأكيد في الكاشير (خلفية صفرا، الكمية كبسولة سودا، SENZA أحمر وExtra أخضر كـ chips، بانر النوع بلون: Asporto أزرق / Consegna برتقالي / Tavolo أخضر). 6 ستايلات جاهزة + كل لون/حجم/شكل قابل للتعديل (كمية، سعر، senza، extra، ملاحظات، خطوط، زوايا، فواصل).
- أنيميشن: سطر جديد (pop/flash/slide)، الإجمالي (pulse/glow)، اللوجو، جملة «Confermiamo!»؛ وأشكال متحركة بالخلفية (تطلع/تنزلق/تنبض/تدور) بإيموجي من اختياره، بعدد وشفافية وسرعة. معاينة حية (iframe) داخل الإعدادات.
- كله عرض فقط؛ الإعدادات في `bp_cd_cfg` محلياً وبتتبعت مع كل رسالة broadcast. sw v657 / sw-order v393. Rollback: Revert للـPR.

## D433 — b38.371: ملء الشاشة لشاشة الزبون
- `display.html`: زرار ⛶ (بيختفي بعد 4 ثواني ويرجع باللمس) + دبل-تاب، وللأجهزة اللي مش بتدعم Fullscreen API (iPhone) رسالة تشرح «Aggiungi alla schermata Home». manifest ديناميكي (Blob) بـ`display: fullscreen` و`start_url` فيه كود الربط، فالأيقونة المثبتة تفتح ملء الشاشة متوصلة. sw v658 / sw-order v394.

## D434 — b38.372: خريطة التتبع موحّدة (track.html + تاب الأوتيستي)
- نفس الشغل في الجهتين: موتوسيكل SVG من فوق بنور أمامي، بيلف باتجاه الحركة المحسوب من آخر نقطتين (أو GPS heading)؛ الخريطة بتتبعه بـpanBy داخل صندوق أمان 30% (كانت zoomstart البرمجي بيفك التتبع فيختفي السواق)؛ تحريك الخريطة باليد يوقف التتبع ويرجع تلقائياً بعد 12 ثانية.
- وضوح أسماء الشوارع: تايلات OSM بحجم 512 من zoom+1 (حروف أكبر وأحدّ) بدون مزوّد جديد؛ مفتاح الثيم `bp_lm_theme` مشترك؛ زراير «Mappa scura/chiara» و«Ricentra» برا الخريطة تحتها. sw v659 / sw-order v395.

## D435 — b38.373: خريطة vector + أسماء السواقين + إصلاح overflow شاشة الزبون
- الخرائط (track.html + تاب الأوتيستي): `L.maplibreGL` بـstyle `liberty` من OpenFreeMap (مجاني بلا مفتاح) = حروف vector حادة بدل صور مبكسلة؛ أسماء الشوارع بلون غامق وهالة بيضا 2.2؛ لو WebGL أو التحميل فشل يرجع تلقائياً للتايلات 512 (الشغل السابق). الثيم الغامق بنفس فلتر invert.
- أسماء السواقين: زرار ✏️ جنب كل سواق في تاب Autisti، مخزّن في localStorage `bp_drv_names` (على الجهاز، بلا SQL)؛ بيظهر في بطاقة الخريطة والقايمة والإحصائيات بدل الإيميل. لمشاركته بين الأجهزة نحتاج مفتاح في bp36_data (SQL بموافقة).
- display.html: `minmax(0,1fr)`، wrap للنصوص، `min(…vmin, …vw)` للتوتال، flex-wrap للبانر، تمرير للقايمة والملخص، فبعد تكبير الخط مفيش حاجة بتخرج عن الشاشة. sw v660 / sw-order v396.

## D436 — b38.374: صورة البيتزارية على الخريطة
- `bpShopMarker` في track.html وتاب الأوتيستي: دايرة بصورة + اسم المحل، موقعها من `restaurant.lat/lng` أو geocode لـ`homeQuery` مرة واحدة (cache `bp_shop_ll`). الصورة `restaurant.shopPhotoUrl` أو الافتراضي `config/brand/shop.jpg`، ولو مش موجودة بيظهر اللوجو. sw v661 / sw-order v397.

## D437 — b38.375: إصلاح علامات الخريطة + ثيم vector + صورة المحل
- السبب الجذري لاختفاء الموتوسيكل/اسم السواق/صورة المحل في تاب الأوتيستي: قاعدة عامة `:where(main,.pk,.modal-backdrop) :where(div,…){max-width:100%}` بتخلي عناصر Leaflet (داخل panes عرضها 0) عرضها 0. اتحلت بـ`#drMap … {max-width:none}` + `width:max-content` للتولتيب واللابل.
- الخريطة الـvector: ثيم غامق مرسوم بـsetPaintProperty (أرضية/ماء/حدائق/مباني/طرق/حروف) بدل CSS filter على WebGL؛ `bpVecGuard` لو ما رسمتش (idle) خلال 9 ثواني أو WebGL فشل بترجع لتايلات الصور تلقائياً.
- `config/brand/shop.jpg` (قص مربع 480px لواجهة المحل) تظهر على الخريطة، و`shop-inside.jpg` للاستخدام لاحقاً. sw v662 / sw-order v398.

## D438 — b38.376: Refresh على نفس التاب + موقع المحل + تشخيص الخريطة
- `bpAddTabLayer(5)` بيحفظ آخر تاب في sessionStorage (`bp_last_tab`) وبعد الـReload (لما #app يظهر والـnav يتبني) بيرجع `switchTab(saved)` — بس للـreload/نفس الجلسة، مش لفتح جديد.
- `restaurant.shopLat/shopLng` (45.30045, 9.41813 = Via Libertà، Lodi Vecchio، من OSM؛ رقم 29 مش موجود فالنقطة تقريبية على الشارع) للعلامة على الخريطة. ملحوظة: `restaurant.lat/lng` (45.3144, 9.4989) بتشاور على Lodi وليس Lodi Vecchio، وبيستخدمها giro-engine وTPL_CENTER — محتاج قرار منه قبل التغيير.
- `#drDiag`: «mappa vettoriale attiva» أو «mappa a immagini (السبب)». مهلة الـvector 15 ثانية، و`load` بيعدّ نجاح. sw v663 / sw-order v399.

## D439 — b38.377: خريطة 3D
- ملف مستقل `map3d.js` (API: BPMap3D.open/update/recenter/theme/close) فوق نفس مكان خريطة Leaflet: MapLibre GL 4.7.1 + style liberty (OpenFreeMap) بمباني fill-extrusion، pitch 62، bearing = اتجاه الموتوسيكل، markers مسطحة على الأرض (rotationAlignment/pitchAlignment=map) + اسم + صورة المحل (+ بيت ومسار الزبون). Ricentra والثيم والـ2D بنفس أزرار تحت الخريطة. لو WebGL مش موجود بيظهر سبب في سطر التشخيص ويفضل 2D.
- مفيش SQL ولا مفاتيح. الخريطة 2D فضلت كما هي. sw v664 (map3d.js + shop.jpg في الـprecache) / sw-order v400.

## D440 — b38.378: إصلاح SW + مكتبات الخرايط محلية
- باج في sw.js: لما طلب لمكتبة من cdn.jsdelivr.net يتأخر عن ASSET_TIMEOUT (4s) أو يفشل ومفيش نسخة، كان بيرجّع نسخة supabase-js (CDN) لأي مكتبة → maplibregl undefined → «librerie lente» وفشل 3D. دلوقتي الـfallback ده بس لـsupabase-js.
- MapLibre 4.7.1 (BSD-3) + plugin leaflet-maplibre-gl 0.1.4 اتنسخوا في `lib/` ومحمّلين من نفس الموقع وفي precache الكاشير (ASSETS). `map3d.js` وtrack.html والأوتيستي بيحمّلوا منها.
- `restaurant.shopLat/shopLng` = 45.30006, 9.41906 (فك Plus Code 8C29+2J من رابط جوجل مابس الخاص بالمحل). `restaurant.lat/lng` القديمة لسه على Lodi (غير ملموسة، بتأثر على giro-engine — بانتظار قراره). sw v665 / sw-order v401.

## D441 — تتبع حي أسلس (b38.379)
الإرسال كل ~1.8ث مع heartbeat 3ث، إعادة تشغيل الـGPS عند العودة للواجهة، glide بمدة الفجوة الفعلية، استطلاع الكاشير 1.5ث. حد معروف: الويب لا يرسل GPS والتطبيق في الخلفية؛ التطبيق لازم يفضل أمامي عند السواق.

## D442 — أونلاين: الصوت في المربع المحدد + شيل البيتزا + شبكة الأقسام (b38.380)
أول جملة صوتية تدخل في المربع النشط حتى لو مليان (استبدال)، والباقي في الفارغ التالي. زرار ✕ على كل مربع. زرار ☰ Tutte بجانب الأقسام يفتح Bottom sheet بكل الأقسام. لسه: نفس ✕/الصوت في كاشير «Pizza a gusti» للتوحيد (D426).

## D443 — تتبع حي من الجذر (b38.381)
سبب «الموتوسيكل جوه البيوت»: GPS داخلي غير دقيق بدون ربط بالشارع. الحل: Kalman + OSRM nearest عند المُرسِل (إحداثية واحدة مشتركة لكل المشاهدين). سبب التقطيع: وصول غير منتظم؛ الحل: buffer + interpolation بتأخير 2.3ث (bpLive) في الكاشير وtrack.html، و BPMap3D.frame() لكاميرا/ماركر 3D بدون easeTo متكرر. مهلة تحميل المكتبات 40ث. معلّق: عرض الخريطة للزبون يحتاج driver_locations.updated_at أقل من 3 دقايق (RPC) واتصال السواق مفتوح.

## D444 — محرك حركة v2 (b38.382)
شكوى: تأخير + زيغ يمين/شمال + تقطيع. بدل buffer ثابت 2.3ث: الماركر يلاحق هدفًا متوقعًا (موقع + سرعة×عمر) بنابض τ≈0.45ث، فلتر alpha-beta على الفيكسات، تخفيف المركّبة الجانبية (×0.25) عند اتجاه ثابت، اتجاه مفلتر، استطلاع الكاشير/الزبون 1ث. لم يُجرَّب على جهاز حقيقي. مؤجَّل: Supabase Realtime، Map Matching، Mapbox A/B، وتعديل v20 لدالة traccar-ingest (نقطة قديمة → كانت تُتجاهل).

## D445 — تقليل التأخير (b38.383)
شكوى: الموتوسيكل يبدأ يتحرك بعد 5–7ث. السبب الأساسي في دالة traccar-ingest v19: «تثبيت وهو واقف» (يبقى مكانه لحد حركة >10م) + Kalman بمعامل ~0.2 (فلتر ثانٍ فوق فلتر الكاشير). لوجات السيرفر أثبتت إن Traccar يرسل كل 1ث والرد 0.15–0.2ث. في الكود: تقدّم 0.8ث فوق التنبؤ عند السرعة >1.2م/ث، نابض 0.3ث، alpha .6/beta .3، وstop() في الكاشير لا يعطّل صف يتحدّث من Traccar. تعديل الدالة (v20: بلا تثبيت ولا Kalman، توقيت الـfix، سبب التخطي في اللوج) يحتاج «نفّذ». لا Realtime حالياً (الجدول مش في publication).

## D446 — Mapbox كمزوّد خريطة اختياري (b38.384)
خريطة 3D (map3d.js) بتستخدم mapbox-gl الرسمي (ToS Mapbox بيطلب SDK بتاعهم) بستايل navigation-night/day لو في توكن عام pk. في config/maps.js (أو localStorage bp_mapbox_token)؛ وإلا OpenFreeMap/MapLibre. زرار «Mapbox ⇄ Gratis» في الكاشير للمقارنة (bp_map_provider). فشل 401/403/429 أو 12ث بدون ستايل ⇒ رجوع تلقائي للمجانية. التوكن العام مش سر لكنه غير مقيّد (حساب بلا كارت = حد ثابت بدون فاتورة). traccar-ingest v20 اتنشرت (D445). لسه: توحيد 2D على نفس المحرك، حركة على مسار الطريق، Realtime.

## D447 — توكن Mapbox خارج الريبو (b38.385)
GitHub push-protection رفض ملف فيه توكن Mapbox (حتى pk.)، وده متوافق مع قاعدة «لا مفاتيح في الريبو». الحل: زرار «Mapbox ⇄ Gratis» في الكاشير بيطلب اللصق مرة ويحفظه في localStorage (bp_mapbox_token). صفحة الزبون تفضل على الخريطة المجانية لحد ما يتخزّن التوكن في Supabase (يحتاج «نفّذ»).

قرار إضافي b38.385: واجهة الخريطة 3D فقط (فتح تلقائي في الكاشير وصفحة الزبون، زرار 2D/3D مخفي)؛ Leaflet يظل تحت كاحتياطي لو WebGL فشل.

## D448 — موتوسيكل فخم + كلاكس (b38.386)
أيقونة 3D مرسومة SVG (منظر علوي، مضيئة الأمام والخلف، هالة نابضة) داخل map3d.js. الكلاكس في track.html: نغمتين 420/520Hz مرتين (WebAudio مولَّد، بدون ملف) + اهتزاز عند أقل من 120م من الوجهة، مرة لكل اقتراب. المتصفح لا يسمح بالصوت قبل أول لمسة من الزبون على الصفحة، فلو ما لمسش الصفحة الكلاكس يطلع اهتزاز بس.

## D449 — خريطة أكبر + شاشة كاملة (b38.387)
ولا أزرار فوق الخريطة. زرار تبديل المزوّد وزرار «Schermo intero» في شريط الأدوات تحت الخريطة. الشاشة الكاملة: الخريطة fixed والشريط ثابت تحتها. الزبون: نفس الفكرة على #bpLive. التوكن اتحط على جهاز الكاشير وMapbox اشتغل (تأكيد من صورة الشاشة).

## D450 — وجهة وطريق صفحة الزبون (b38.388)
شكوى: السواق بيمشي بجوجل مابس بطريق غير المرسوم، وعنوان Nominatim ممكن يبعد عن الباب. الحل بدون DB: (1) إعادة حساب OSRM كل 8ث/25م من موضع السواق الفعلي فالخط دايماً يبدأ من الموتوسيكل، (2) «📍 Sono qui»: الزبون يثبّت الوجهة من GPS موبايله (محلي فقط). مقترح لاحق (يحتاج DB بموافقة): تخزين إحداثيات الوجهة الصحيحة في الأوردر من الكاشير/السواق، وتجنّب الطرق ذات الاتجاه الواحد عبر Mapbox Directions/Map Matching بدل OSRM العام.

## D451 — إحداثيات الوجهة المخزّنة (b38.389)
المشكلة: Nominatim تقريبي والسواق بيستخدم جوجل مابس. الحل: عمودان orders.dest_lat/dest_lng (migration dest_coords_01 اتنفّذت بموافقة المالك، Rollback في sql/dest_coords_01_rollback.sql) + dest_ll في get_order_tracking. الكاشير: 📌 لصق إحداثيات أو رابط جوجل الطويل (الرابط القصير مستحيل يتحلّل من المتصفح)، وتلقائي Mapbox Geocoding (relevance≥0.7) عند In consegna لو التوكن متخزّن على الجهاز. الزبون: dest_ll لها أولوية على Nominatim، و«Sono qui» أعلى منها. البطارية: أغلب الاستهلاك من Traccar (دقة Massima + كل ثانية + CPU awake) — ينصح بتخفيفه خارج التوصيل.

## D452 — توكن Mapbox مركزي (b38.390)
shop_settings بيقبل صف 'main' بس (check)، والمزامنة بتكتب data كاملة، فالتوكن بقى قسم maps.mapboxToken في TemplateConfig (SYNC). الكاشير اللي عنده التوكن في localStorage بيرفعه تلقائياً (seedTok). get_order_tracking بيرجّع 'mb' (migration dest_coords_02 اتنفّذت بموافقة المالك، Rollback: sql/dest_coords_02_rollback.sql). مفيش توكن في الريبو (GitHub push protection).

## D453 — 📣 كلاكس عن بُعد (b38.391)
الكاشير يبعت broadcast على قناة honk:<track_token> (supabase Realtime، بلا جداول)، وصفحة الزبون مشتركة فيها وتشغّل كلاكس WebAudio (نغمتين، وقفة، نغمتين، مع compressor وصوت أعلى) + اهتزاز + شريط «الفattorino هنا». قيد المتصفح: الصوت محتاج لمسة واحدة من الزبون على الصفحة قبلها وإلا يهتز بس. القناة عامة وخطرها بسيط (لازم تعرف التوكن). مؤجّل: إصلاح منعطفات الحركة (اتوقف بطلب المالك).

## D454 — خريطة ثابتة التتبع (b38.392)
الزبون: زووم/ميل/دوران ما بيوقفوش التتبع (الكاميرا بتحدّث المركز بس وتحافظ على الزووم)، والسحب بس يحرّر 3.5ث. بعد Refresh: أول jumpTo فوري على موقع السواق + إظهار الخريطة بعد idle (fade) فمفيش موتوسيكل برّه الصفحة. المنعطفات: لو اتجاه القطعة اتغيّر >28° صفر تنبؤ 1.8ث. لم يُجرَّب على جهاز.

## D455 — «Sono qui» يرسل الموقع للمحل (b38.393)
الزبون يضغط زرار كبير فتتحدد الوجهة من GPS موبايله فورًا (محليًا) وبتتبعت للمحل عبر RPC set_order_dest(p_token,p_lat,p_lng) فتظهر 📌✅ في الكاشير وزرار 🧭 يفتح جوجل مابس على الإحداثيات. الـRPC مش متنفّذة لسه (SQL في sql/dest_coords_03.sql بانتظار «نفّذ»)، والصفحة تشتغل محليًا بدونها.

## D456 — رسائل الزبون تطلب «Sono qui» (b38.394)
set_order_dest اتنفّذت بموافقة المالك (Rollback: drop function). الرسائل (059.08 واتساب الأوردر، 059.22 إشعار In consegna، 348 وضع العربية واتساب وSMS) بتضيف سطر يطلب الضغط على «Sono qui». الزرار نفسه في كارت التتبع وفي شريط أدوات الخريطة.

## D457 — توحيد شريط التوصيل (b38.395)
مصدر واحد للرسائل والمنطق: دوال وضع العربية (348) متعرّضة في window.bpCarX، وملف 389-bpdelbar.js بيبني شريط أزرار (way/here/honk/pin/done) + بلوك الشنطة + كارت توصيل، ومعالج click واحد. مستخدم في: كارت الجيرو (059.07)، تاب Autisti (قسم «توصيلات جارية»، 177)، ووضع العربية (زرار 📣 اتضاف). «way» بيطلب تأكيد الشنطة ويحوّل الأوردر In consegna زي وضع العربية بالظبط. كارت 327 (ocf) لسه ما اتحطش فيه الشريط. لم يُجرَّب على موبايل.

## D458 — تنضيف المكرر + ETA (b38.396)
الجيرو: شلنا 📌/📣 القدام ورقم التليفون (موجودين في الشريط الموحد وزرار 📞) وشلنا ✅ من الشريط داخل الجيرو (موجود فوق). تراكنج العميل: شلنا زرار «Sono qui» من صف الأدوات (البانر الأصفر كفاية). ETA في track.html = max(OSRM*1.7, المسافة/6.1 م/ث) عشان يقارب جوجل في المدينة (1.1 كم = 3 دقايق بدل 1). لم يُجرَّب على موبايل.

## D459 — ETA بينزل مع الوقت (b38.397)
track.html: الوقت المتبقي بيتحسب عند كل إعادة حساب للمسار (max(OSRM*1.7, مسافة/6.1)) وبعدين بيتنقص كل ثانية؛ لو التقدير الجديد أكبر بيزيد بحد أقصى 15 ث في المرة؛ أقل من 40 م = 20 ث (يعرض 1). لم يُجرَّب على موبايل.

## D460 — Sono qui أمتن (b38.398)
الزرار كان بيرجع لنصه القديم بصمت لو الـGPS فشل. دلوقتي: ⏳ فورًا، رسالة واضحة لو الإذن مرفوض/الموقع مش لاقي، محاولة ثانية بدقة أقل، ومنع الضغط المزدوج لـ25 ث، وclick بالتفويض على #lvHereBtn. لم يُجرَّب على موبايل.

## D461 — وصول «Sono qui» للكاشير (b38.399)
المشكلة: الـrealtime/التحديث ما كانش بيرسم dest_lat الجديد. الحل: watcher كل 3 ث في 387 يقرأ dest_lat/dest_lng لأوردرات In consegna فقط (استعلام صغير، التطبيق ظاهر) ويحدّث الأوردر المحلي ويعيد الرسم + إشعار واهتزاز. الكلاكس التلقائي عند 120 م كما هو. لم يُجرَّب على موبايل.

## D462 — تنبيه تغيير موقع الزبون + كلاكس تلقائي أمتن + نطق (b38.400)
(1) 387: watcher كل 2 ث؛ لما dest يتغير من الزبون: اهتزاز + 3 بيبات عالية + نطق (عربي للمدير/إيطالي للسواق). (2) track.html: الكلاكس التلقائي كان بيتعلّم «تم» حتى لو الصوت متبلوك (لا لمسة/ctx suspended) ولا يتسلّح إلا بعد 400 م؛ دلوقتي يتسلّح من 200 م ويعيد المحاولة لحد ما يشتغل، + بانر ظاهر. (3) 348: say() كان بيعمل cancel ثم speak فورًا (يفشل في كروم أندرويد)؛ دلوقتي تأخير 150ms + اختيار صوت إيطالي + resume، و«اقرا اللي جاي» بيتجاوز مفتاح الصوت. البث (broadcast) اتجرّب من Node وشغال. لم يُجرَّب على موبايل.

## D463 — تنبيه Sono qui بدون الاعتماد على كائن الأوردر (b38.401)
السبب: turbo-sync (167) بيعيد جلب الأوردر عند UPDATE ويستبدل الكائن بالإحداثيات الجديدة، فالـwatcher كان يلاقيها متساوية فلا ينبّه. دلوقتي المقارنة بخريطة window.__bpDestSeen (آخر قيمة شافها لكل أوردر؛ أول مرة صامتة)، وsave() بيحدّثها عشان تثبيتك أنت ما يطلعش تنبيه. التنبيه عام (مش مرتبط بوضع العربية). لم يُجرَّب على موبايل.

## D464 — كلاكس مرة واحدة + «TOCCA QUI» كبير (b38.402)
b38.400 خلّت الكلاكس يعيد المحاولة كل poll لو الصوت مش running فطلع 6-7 مرات؛ دلوقتي أدنى فاصل 60 ث وحد أقصى 3 محاولات وبانر واحد. زرار Sono qui: خط 21px، padding أكبر، نبض، وصياغة «TOCCA QUI per dirci dove ti trovi». لم يُجرَّب على موبايل.

## D465 — Mapbox Directions + عدّاد الاستهلاك (b38.403)
صفحة الزبون: Directions (driving-traffic) كل 30 ث كحد أدنى بدل OSRM الديمو؛ عند 401/403/429 أو فشل -> OSRM. معامل ETA 1.25 لمابوكس (1.7 لـOSRM). كل Directions وكل فتح خريطة Mapbox بيزوّد عدّاد map_usage عبر RPC bump_map_usage (لو الدالة مش موجودة بيسكت). الكاشير بيقرا get_map_usage كل 5 د وينبّه عند 70% و90% (حدود: 5000 فتحة، 10000 Directions). قرار: Realtime لموقع السواق مؤجّل (Traccar 1Hz أصلًا)؛ Google مؤجّل (كارت+مفتاح). لم يُجرَّب على موبايل.

## D466 — توحيد كارت ocf (b38.404)
327: شلنا زراري 📌/📣 الفردية من سطر العنوان وحطينا bpDelBar(o,{nodone:1}) تحت السطر للأوردرات التوصيل غير المكتملة (✅ تم والشنطة موجودين في صف l3 زي ما هم). دلوقتي الكارت الأربعة (ocf، الجيرو، وضع العربية، Autisti) بنفس الأزرار والرسائل. لم يُجرَّب على موبايل.

## D467 — ETA للمسافات الطويلة (b38.405)
الحد الأدنى dist/6.1 م/ث (22 كم/س) كان بيطلّع 25 كم = 64 د مقابل 30 د في جوجل. دلوقتي: <2.5 كم: max(مدة×1.25 [Mapbox] أو ×1.7 [OSRM], مسافة/6.1)؛ ≥2.5 كم: مدة×1.1 [Mapbox] أو ×1.3 [OSRM] بدون حد أدنى. لم يُجرَّب على موبايل.

## D468 — جهة البيت يمين/شمال (b38.406)
391-bpside.js: كل 2 ث (والتطبيق ظاهر) يقرا صف driver_locations الخاص ببريد المستخدم الداخل بس (مش سواق تاني) ويحسب زاوية البيت بالنسبة للاتجاه (heading لو السرعة >1 م/ث وإلا اتجاه الحركة بين نقطتين). ≤120 م: بانر + نطق مرة لكل أوردر/جهة. الدقة بتتوقف على دقة dest_lat/dest_lng (Sono qui أدق من geocode التلقائي). بدون تغيير DB. لم يُجرَّب على موبايل.

## D469 — أسماء السواقين مشتركة (b38.407)
كانت محلية (bp_drv_names، D435). دلوقتي: قسم `drivers` جديد في TemplateConfig (`namesJson` نص JSON) داخل SYNC فبيتزامن في shop_settings.main.data (كتابة الموظفين بس، قراءة عامة؛ مفيش إيميلات في الصفحات العامة لأن صفحة الزبون ما بتقراش الأسماء). dnMap = محلي ← مشترك (المشترك يكسب)؛ dnSet بيكتب في الاتنين؛ ترحيل لمرة من المحلي. بدون SQL. «Piano learning»: لسه ما اتحدّدش معناه.

## D470 — Piano learning (b38.408)
البيانات: order_events فيه 5650 حدث من 16/10 (وسيط Nuovo→Pronto: 1 صنف ≈7 د، 2 ≈12.6، 3-4 ≈16، 5+ ≈20؛ ~31% من الأوردرات >60 د بسبب حالات اتنسيت أو حجوزات فبتتشال). 347: plLearn كل ساعة بيجيب order_events (Nuovo/Pronto) + order_items لآخر 30 يوم، يشيل ما بين 2 و60 د بس، انحدار خطي a+b×بيتزا (a 2..10، b 1..5، أدنى 25 أوردر) محلي bp_prep_learn. etaInfo: min = a + b×بيتزا الأوردر + 0.5×b×بيتزا اللي قدام؛ من غير بيانات كفاية بيرجع للصيغة القديمة. عرض «🧠» صغير على كارت المسودة. بدون DB. لم يُجرَّب على موبايل.

## D471 — Piano learning أسبوعي ومشترك (b38.409)
النتيجة {t,n,a,b} بتتخزّن في TemplateConfig `learn.prepJson` (داخل SYNC → shop_settings.main.data، كتابة موظفين، من غير SQL) فكل الأجهزة تستخدم نفس المعادلة. التحديث من جهاز دوره manager بس، مرة كل 7 أيام (أو فورًا لو مفيش نتيجة). لو العيّنة <25 أوردر بيعيد المحاولة بعد يوم. الأوردرات اللي نُسي ضغط «Pronto» فيها (>60 د) أو <2 د مستبعدة من الحساب فمبتبوّظش المعادلة. لم يُجرَّب على موبايل.

## D472 — b38.410: زرار 🎧 أكبر + إقفال D426
- زرار «وضع الزبون» في الموبايل 26→44px (والتسجيل 72px) عشان يتداس بسهولة والزبون واقف. الديسكتوب زي ما هو.
- مراجعة D426: كاشير «Pizza a gusti» فيه ✕ (`data-gclr`) والصوت بيدخل الفتحة النشطة (`gVoiceMulti` من `G.pick`)، والأونلاين فيه ✕ (D442) وصوت `hhVoicePlace` في المربع النشط (b38.367) → متوحّد، مفيش كود جديد.
- Rollback: Revert للـPR. sw v697 / sw-order v433

## D473 — b38.411: التعلّم من التابلت + ETA قريب
- `plLearn()` للمدير أو الكاشير (`mgr()`); أول جهاز يفتح بعد 7 أيام يحسب ويكتب `learn.prepJson` (سياسة shop_settings تسمح manager+cashier). لو الكتابة اتمنعت يفضل محلي.
- `track.html`: لو المسافة المستقيمة للبيت <300م، ETA ≤ 15ث + مسافة/3.5م/ث (المشكلة: الموتورينو جنب البيت والصفحة كاتبة دقيقتين بسبب مسار الشوارع/الزحمة).
- Rollback: Revert للـPR. sw v698 / sw-order v434

## b38.412 (2026-12-22) · مسار صفحة الزبون
الخط يبدأ من مكان السواق، ولو بعد أكتر من 40 م عنه يتحسب من جديد (Mapbox مرة كل 10 ث كحد أقصى وقتها). شرط ظهور الخريطة قبل الميعاد بربع ساعة **يفضل** بطلب المالك.

## b38.413 (2026-12-22) · اتجاه المسار
طلب المسار (Mapbox/OSRM) بياخد اتجاه حركة السواق (±60°) عشان ما يقترحش الرجوع من نفس الطريق.

## b38.414 (2026-12-22) · الحركة والعنوان
- التنبؤ بالحركة ما بيتراجعش: لو البيانات اتأخرت بيهدى ويقف (كان بيرجع لآخر نقطة = قفزات لورا، ظاهرة في فيديوهين من المالك).
- الدبوس التلقائي: نفس الـCAP ومسافة ≤ `maps.maxKm` (15) من المحل. اليدوي 📌 بدون قيد.

## b38.415 (2026-12-22) · تحذير العنوان البعيد
طلب المالك: تنبيه وقت كتابة العنوان لو أبعد من 4 كم عن المحل (`maps.warnKm`). تنبيه بس، مش بيمنع الحفظ. المسافة خط مستقيم.

## b38.416 (2026-12-22) · Google Geocoding
المفتاح سر في Supabase (مش في البرنامج). الدالة للموظفين بس وبترجّع lat/lng فقط (شروط EEA: الإحداثيات مسموحة مع خريطة غير جوجل). شروط التخزين المؤقت لإحداثيات جوجل (30 يوم) لسه محتاجة مراجعة.

## b38.417 (2026-12-22)
تحذير مسافة واحد بحد 4 كم (maps.warnKm).

## b38.418 (2026-12-22)
خريطة جوجل كاختيار تالت.
- Google Maps = خيار تالت (2D، الشمال فوق) في map3d.js. المفتاح في shop_settings `maps.googleMapsKey` (مش في الريبو ولا في التصدير) واختيار الزبون `maps.customerProvider`. على خريطة جوجل المسار من OSRM بس (مش Mapbox) وعليه "Routing provided by OSRM". صفحة الزبون محتاجة `sql/gmaps_01.sql` (رجوع: gmaps_01_rollback.sql) — اتنفّذ على المحل 2026-12-22. ما اتجرّبش بمفتاح حقيقي.

## b38.419 (2026-12-22)
الخريطة بتتبع بنفس التكبير وترجع بعد ثانية ونص.

## b38.420 (2026-12-22)
البلد بيتضاف لوحده للعنوان.

## b38.421 (2026-12-22)
l ora sulle schede compresse: gialla, rossa se in ritardo (solo CSS).
- Mappa cliente: 3 pulsanti (Google/Mapbox/Gratis) con quella attiva e conferma di salvataggio; pulsanti della mappa autisti in arabo egiziano.

## b38.422 (2026-12-22)
nel messaggio WhatsApp compare «Già pagato» quando l ordine è segnato pagato.

## b38.423 (2026-12-22)
tasto ⛔ «Non disturbare»: nessun suono, voce o vibrazione finché è acceso (unisce la vecchia modalità silenziosa).

## b38.424 (2026-12-22)
navigazione: un'unica destinazione (punto credibile o via + paese), punti sospetti scartati, distanza sulla scheda; Non disturbare con durate e orari.

## b38.425 (2026-12-22)
tasto «Aggiungi fino a 2 €» accanto al resto: finestra con bevande e piccole cose, un tocco e si chiude.

## b38.426 (2026-12-22)
tasto «fino a 2 €» con qualsiasi pagamento; punto lontano ricontrollato su OpenStreetMap; Via Felice Alchieri.

## b38.427 (2026-12-22)
«🥤 ▸ cambia» del menu apre una finestrella con le foto delle bibite fino a 2 €; tolto il tasto in basso.

## b38.428 (2026-12-22)
«Intendevi…?» con il nome via di Google; «Non disturbare» in alto a destra, piccolo.

## b38.429 (2026-12-22)
marker che cammina sulla strada del percorso, invio posizione immediato, mappa che gira + bussola (anche Google vettoriale), eta' dell'ultima posizione.

## b38.430 (2026-12-22)
lingua scritte/voce per ogni account (destra/sinistra, cliente spostato), sezione «Le mie consegne» in Autisti anche per il gestore, ponte per l'app Android.

## b38.431 (2026-12-22)
Ordini su telefono: due righe + pannello Filtri, ricerca nome/via/numero, giri solo con consegne; pulsante unico e 🎧 spostabili (posizione per account).

## b38.432 (2026-12-22)
مصمّم الوصل + طباعة مباشرة من التطبيق (LAN/بلوتوث/USB) + 60 خط · إعدادات بقايمة أيقونات · الأزرار تفتكر مكانها وتتطوي على الحرف · 🎧 ما يختفيش.

## b38.433 (2026-12-22)
سلة جديدة على الموبايل: صف واحد فوق، أصناف كبيرة بالصور، رصيف للحفظ والطباعة، اختيارات سريعة، شاشة للزبون.

## b38.434 (2026-12-22)
لوحة الزبون الجديدة (398) + السلة على التابلت بالطول والعرض (397) + نقطة عدم الإزعاج + حركة (399).

## b38.435 (2026-12-22)
الشاشة الجديدة للبيتسايولو والكباب والفريتي (400-bpbanco): مواعيد، بالينات، قبل/بعد الفرن، تأكيد الحساسية، صوت.

## b38.436 (2026-12-22)
شاشة المواعيد والفرن الجديدة (401-bporari).

## b38.437 (2026-12-22)
عجين النهاردة وتشيك الصبح والليل (402-bpcheck) + إصلاح خانات رد جيميناي.

## b38.438 (2026-12-22)
مؤقت الفرن بالمنبه العالي (403-bpfornotimer).

## b38.439 (2026-12-22)
الأوردر الذكي الجديد بالأسئلة، ميكروفون في كل خانة كتابة، والشاشات الجديدة بتفتح على طول.

## b38.440 (2026-12-22)
إصلاح: الأوردر الذكي كان بيفتح ويقفل لوحده.

## b38.441 (2026-12-22)
صفحة Nuovo الجديدة: صنف في الإيد، البيتزا بتتعمل قدامك، metà metà وsenza/extra من غير نوافذ.

## b38.442 (2026-12-22)
Nuovo: شغل أقل والشاشة ساكنة.

## b38.443 (2026-12-22)
قالب طباعة «بخط الإيد»، وصور المكونات والإيد بجودة عالية.

## b38.444 (2026-12-22)
قراءة الصور أسرع لما جوجل يبقى زحمة، البيتزا من غير طماطم من غير أي أحمر، ومفيش حاجة بتغطي على حاجة في Nuovo.

## b38.445 (2026-12-22)
مشروب المنيو: دوسة تغيّره بالصور، في Nuovo وفي السلة.

## b38.446 (2026-12-22)
تطبيق أندرويد 1.2: إشعارات الأوردرات والمسودات حتى والشاشة مقفولة.

## b38.447 (2026-12-22)
Nuovo: زرار «تمام»، والطباعة: التصميم المحفوظ ما بيضيعش، السطور مش لازقة، وعلامة اليورو صح.

## b38.448 (2026-12-22)
الوصل: المعاينة في Storico بالتصميم المختار، والطباعة من التطبيق كلها بخط الإيد سطر بسطر.

## b38.449 (2026-12-22)
Nuovo: البيتزات باينة وقت النص ونص، وزي آخر مرة؛ الوصل: مربعات الشنطة والمسافات.

## b38.450 (2026-12-22)
Nuovo: من غير/قليل/دوبل والملاحظات قدامك، تعديل الأطعم من السلة، ترتيب وإخفاء الأقسام.

## b38.451 (2026-12-22)
الزراير العايمة: وضع الزبون والعربية ظاهرين، وحتة على قد الصباع لو ركنتهم.

## b38.452 (2026-12-22)
Nuovo: شاشات من غير/قليل/دوبل/زوّد، الميتا مقسومة نصين، والسلة منسقة.

## b38.453 (2026-12-22)
Nuovo: ترتيب الأصناف بالسحب، حجم البلاطات، وصورة Siciliana.

## b38.454 (2026-12-22)
المكالمات: مسودات وسجل بشكل جديد، والأوردر في السلة بدوسة.

## b38.455 (2026-12-22)
ترتيب خط التوصيل بيشتغل والمفتاح مقيّد؛ والبرنامج جاهز لتطبيق الكاشير 1.3 (إملاء، منبه الفرن، قفل الشاشة، تنزيل الملفات).

## b38.456 (2026-12-22)
Nuovo: زرار تخصيص بالأقسام القديمة (Formaggi وSalumi وVerdure…) في كل صنف، والإضافات مترتبة أقسام.

## b38.457 (2026-12-22)
ترتيب الخط: بياخد مكان الأوردر المحفوظ وطرق جوجل بالمفتاح المقيّد، وطرق حقيقية حتى لو جوجل رفض.

## b38.458 (2026-12-22)
Nuovo: زوّد فيها كل مكونات التخصيص، بنفس الترتيب وبالصور.

## b38.459 (2026-12-22)
مصمّم الوصل أسهل ولحظي، شكل عمر، ورقم الأوردر يفتح في Storico.

## b38.460 (2026-12-22)
البطارية أهدى: مؤقتات في نبضة واحدة، والخريطة بترتاح وانت واقف، ولفّة أنعم في الروتوندا.

## b38.461 (2026-12-22)
Aggiungi Pro Max بالصور، ووضع الزبون بيحلل وهو بيسمع، والموبايل بالعرض.

## b38.462 (2026-12-24)
وقف لفة المخزون: الجهاز اللي مش شايف الأوردرات القديمة ما بيرجّعش مكوناتها، والأوردر الأقدم من الجرد (count_at) ما بيغيّرش الصنف.

## b38.463 (2026-12-24)
شاشة جرد المخزن (409): صنف صنف، كل صنف بيتحفظ لوحده بـcount_at وسطر في stock_counts، كيلو أو جرام، جمع أكتر من مكان، وتصليح آخر واحد.

## b38.464 (2026-12-24)
صفحة طلبات جديدة وشاشة لكل أوردر، بحث في كل حاجة، قبل الفرن، وIVA في الفاتورة.

## b38.465 (2026-12-24)
كود خصم بدوسة واحدة، قراية الـQR على الأوردر، والمخزون جاهز لمحرك السيرفر.

## b38.466 (2026-12-24)
المخزون والمشتريات في مكان واحد، شاشة لكل صنف، ولستة مشتريات.

## b38.467 (2026-12-24)
تنبيهات: جرس واحد وتختار إيه يرن وإيه يسكت · الزباين ودفتر التليفون بقوا دفتر واحد.

## b38.468 (2026-12-24)
الدفعة: علّم الأوردرات والبرنامج يقولك تقول إيه لكل واحد · الرجوع يقفل الشاشة بس · خريطة السائقين جوجل على طول.

## b38.469 (2026-12-24)
المعايدة في كل رسايل الزباين، كارت الأعياد، والأوردر بالأسعار على الواتساب.

## b38.470 (2026-12-24)
صور المنتجات الحقيقية في المخزون والجرد وشاشة الأوردر والدفعة، والجرس و🎧 ما بيغطوش المحتوى.

## b38.471 (2026-12-24)
جديد: صور أكبر ولون لكل قسم وشاشة صنف بإلغاء/ضيف وتراجع؛ 13 صورة جديدة للمخزون؛ السلة بتفتح والتليفون بالعرض.

## b38.472 (2026-12-24)
الطلبات: صفحة جديدة وكارت مضغوط والخطوة الجاية بدوسة وتراجع؛ والباقي محسوب لكل كونسينيا ولكل واحد بيوصّل، من مكان واحد.

## b38.473 (2026-12-24)
الشكاوى صف مضغوط والتفاصيل بدوسة، ومربوطة بالأوردر وملف الزبون.

## b38.474 (2026-12-24)
التقارير: شريط فترة واحد، بتحمّل لوحدها، وكل رقم يفتح الأوردرات بتاعته، ومقارنة بنفس الوقت.

## b38.475 (2026-12-24)
ملخص «دلوقتي» العايم للبيتزايولو والكوتشينا، والأصناف أبجدي إلا اللي اترتب بالإيد، و🎧 في الهيدر.

## b38.476 (2026-12-24)
صلاحيات الحسابات: صف لكل موظف، وملفه فيه الأيام والساعات والإجازة، والحفظ لكل واحد لوحده.

## b38.477 (2026-12-24)
السواقين: صف لكل سواق وملفه فيه اللي معاه وحسابه ورقمه، وأزرار الخريطة أيقونات عليها، وكله طلياني وعربي.

## b38.478 (2026-12-24)
المنيو: البحث والأصناف الأول، وملف الصنف فيه السعر والمكونات والخلصان والوصفة والمكسب والمخزون والاسم الصوتي.

## b38.479 (2026-12-24)
الكاسا بخمس خطوات: افتتاح، دخل، مصاريف، عدّ، قفل، وكل رقم يفتح أوردراته.

## b38.480 (2026-12-24)
صفحة الخطة من الأول: ابدأ دلوقتي، التوصيل، والفرن.

## b38.481 (2026-12-24)
الأدوات للشغل بس، والباقي في الإعدادات من غير تكرار، والقوايم كلها عربي وطلياني.

## b38.482 (2026-12-24)
وضع العربية: كارت واحد «اعمل ده دلوقتي»، والمسودة الواضحة تروح المحل بدوسة.

## b38.483 (2026-12-24)
حد خصم لكل حساب من الخزنة، والكاشير بيتسأل قبل الحفظ.

## b38.484 (2026-12-24)
الصوت: يقولك لو عدم الإزعاج شغال، والطلياني هو الافتراضي، وصفحة تقييم جديدة.

## b38.485 (2026-12-24)
اللغة كاملة، آراء الزباين بالأقسام، خزنة المالك، وحساب السواقين لوحده.

## b38.486 (2026-12-24)
دفع بالـ Buoni pasto، واستثناءات عدم الإزعاج.

## b38.487 (2026-12-24)
الكاسا: صفحة المصاريف الجديدة، وإعدادات الخطة الجديدة.

## b38.488 (2026-12-24)
كل صفحات الإعدادات بشكل واحد.

## b38.489 (2026-12-24)
سجل المكالمات والحسابات وتسليم الوردية والتقارير والخزنة بشكل جديد.

## b38.490 (2026-12-24)
العروض والأتمتة: كل حاجة بتتختار بدوسة وبنفس الشكل.

## b38.491 (2026-12-24)
أوردر الواتساب: منيو بلينك والأوردر بيتقري بالظبط.

## b38.492 (2026-12-24)
بحث واحد من أي مكان.

## b38.493 (2026-12-24)
فكة بكرة ما بترجعش لورا وجهازين على نفس اليوم ما بيمسحوش بعض، كارت المطبخ بالمكونات و(COMPLETO)، نص ونص والملاحظات من المكالمات، قاعدة الوصفات الواحدة، الأفران بالأيام، الطباعة الافتراضية والطباعة وقت البداية.

## b38.494 (2026-12-24)
شاشة مكالمات مستنية قرارك الجديدة: الزبون وآخر أوردر وحسابه والمنيو والتذكير والسبب؛ وتنبيه كروم في شاشة الطباعة.

## b38.495 (2026-12-24)
الفتح على الواجهة الجديدة على طول والقديمة ما بتترسمش؛ مفيش اتصال ويب بالطابعة؛ الحروف والملاحظات المكررة.

## b38.496 (2026-12-24)
الرادار عند البيتزايولو والكباب: اللي جاي النهارده بالأرقام، نهار وليل لوحدهم.

## b38.497 (2026-12-24)
الجيرو: المدير يختار التوصيلات ويوزّعها بإيده، ترتيب بجوجل وفتح على مابس؛ وكل قسم بيفتح على شكله الجديد على طول.

## b38.498 (2026-12-24)
زرار السلة الصغير على التليفون والسلة فاضية.

## b38.499 (2026-12-24)
قفل الشنطة وخروج السواقين وتأكيد الزبون من شاشته.

## b38.500 (2026-12-24)
الحساسية: تأكيد المحل واختيار الزبون وتنبيه المطبخ.

## b38.501 (2026-12-24)
الدفعة واحدة على كل الأجهزة.

## b38.502 (2026-12-24)
أوامر بالصوت في وضع العربية.

## b38.503 (2026-12-24)
الدليل على الشكل الجديد.

## b38.504 (2026-12-24)
المخزون: المنيو بيخصم الصنف والمشروب والبطاطس.

## b38.505 (2026-12-24)
«حالاً» مربوطة بمواعيد الفتح (bpAperto في 293)، وقت الدفع paid_at بيتسجل، زراير الكارت ووضع لوحدي بلغة الواجهة، و🚗 و❓ ما بيغطوش زراير.

## b38.506 (2026-12-24)
القالب الأبيض: اسم المحل في الورق والتقارير (bpBrandUp) ومفتاح الإشعارات من config، و«Stipendi rapidi» من staff_workers بدل أسماء في الكود.

## b38.507 (2026-12-24)
صفحة الأوردر الأونلاين الجديدة: المنيو من أول شاشة، الصنف بالدوس، والتأكيد من غير فورم؛ الدفع بالكارت بيوصل للكاشير.

## b38.508 (2026-12-24)
ربح كل صنف كامل، والنص ونص بالنسبة الحقيقية، والعمال ويوميتهم.

## b38.509 (2026-12-24)
الإضافات بتتخصم من المخزون، تقرير البونات الشهري، وتنبيه التقييم الواطي.

## b38.510 (2026-12-24)
الأونلاين: موتزاريلا عادية أو senza lattosio لوحدها جنب العجينة.

## b38.511 (2026-12-24)
الباقي من 5 لـ100 ورقم حر، واختيار أكتر من مشكلة في التقييم.

## b38.512 (2026-12-24)
الإيصال الجديد: ورقة أو 2 أو 3 لكل يوم، المقليات بأساميها، والقواعد من الأول.

## b38.513 (2026-12-24)
صمّم الوصل: من ورقة لـ4، وكل ورقة تختار أقسامها وترتيبها وخطها، والمشاريب في قسم لوحدها.

## b38.514 (2026-12-24)
دليل تليفون جديد بلوحة أرقام وملف كامل للزبون، وشكل جديد لأخرى والكاسا المقفولة واللي خلص.

## b38.515 (2026-12-24)
باقي الشاشات القديمة بالشكل الجديد، والباقي يبان وقت قفل الأوردر الكاش.

## b38.516 (2026-12-24)
حساب السواقين بلوحة أرقام، وقراية الفاتورة أوضح، والقلم والصالة بالشكل الجديد.

## b38.517 (2026-12-25)
الخطة بتحسب صح: دفعات الفرن، والشغل اللي بدأ، ومين موجود ومين خرج، و«مين شغال» جديدة، وإعدادات الخطة بحفظ واحد في الآخر. الجيرو بيفصل اللي في الطريق. صورة المنصة ما بتتخلطش مع أوردر مفتوح. والصوت بيمسك المكوّنات صح.

## b38.518 (2026-12-25)
اليوميات من الأول: باليوم أو بالساعة ومن جوه قفلة الكاسا، والعجين جنبها. «قول للزبون» بميعاد حقيقي في السلة، ورسالة جاهزة للأوردر المتأخر. ولكل واحد وقتين في اليوم وشغله يروح لمين.

## b38.519 (2026-12-25)
صفحة الأونلاين بتعرض أول ميعاد حقيقي من الخطة والمواعيد المليانة، ورحلات النهارده برقم كل خروجة ووقتها. أيام الأسبوع لكل موظف، والفرن التاني بيشتغل مع اللي ماسكه، والمواعيد الصباحية الغلط بتتظبط لوحدها. SQL: trip_01 وonlineeta_01 (اتنفذوا على المحل 25/12).

## b38.520 (2026-12-25)
شاشة «سمع إيه واتحفظ إيه» للصوت والصور: تصليح بدوسة بيتحفظ على طول في الأسماء المتعلمة، سؤال أو تعلّم تلقائي بعد التكرار والتجربة، القواعد بتوصل لأجهزة الكاشير (prt_alias)، وإصلاح تأخير وهمي في الخطة والفرن مقفول.

## b38.521 (2026-12-25)
«أنا تحت»: تليفون زبون التوصيل بيرن من صفحة التتبع والإشعار، والرد (نازل / دقيقتين / رن الجرس) يوصل للسواق، ومن غير رد رسالة أو اتصال. وسجل الصوت كل موظف يشوف بتاعه والمالك يشوف الكل. SQL: door_01 وvoicelog_lock_01 ودالة cust-notify v6 (اتنفذوا على المحل 25/12 بموافقة نفذ كله).

## b38.522 (2026-12-25)
الصالة: أيام ومواعيد أسبوعية أو ليلة واحدة، وضع خفيف من غير أسئلة، نداء من فوق الأصناف في «جديد»، كارت رقم وQR صغير وعلى شاشة الزبون، ولوحة صالة جديدة. التلفزيون بـ3 أشكال، والأرقام ظاهرة طول الوقت جنب العروض، ووقت الانتظار من الخطة. من غير SQL.

## b38.523 (2026-12-25)
خريطة الزبون أخف: مع جوجل ما بيتحملش غير جوجل (الاحتياطية بس لو جوجل ما ردش)، وبتتجهز من قبل ما السواق يخرج، والسواق بيتحرك على طبقة لوحده من غير إعادة حساب الصفحة. الخريطة فوق زرار «نبّهني».

## b38.524 (2026-12-25)
«المواعيد والسرعة» في التقارير (481): كام توصيلة وصلت في ميعادها، أصعب ساعة ويوم، المتأخرين واحد واحد، زمن الطريق، الخروجات، وانتظار الاستلام والصالة، مع مقارنة بالفترة اللي قبلها، من غير SQL. تذكير في الجرس الاتنين والتلات بأرقام الأسبوع اللي فات. bpScrivi بدل نافذة الكتابة القديمة في السائقين والصالة. الدليل اتحدّث.

## voucher_fix_01 (2026-12-25)
كود الخصم على أوردر محفوظ كان بيترفض: `bp_guard_due` بقى له `search_path` ثابت. اتنفذ على المحل 25/12 بموافقة «نفذ يلا على المحل» (الرجوع `sql/voucher_fix_01_rollback.sql`). مفيش تغيير في الصفحات ولا الكاش.

## b38.525 (2026-12-25)
مصمّم الوصل (465): اسم الصنف بحجمه وسُمكه (عادي / تقيل / زي العناوين) ومايل وتوسيع الحروف لكل ورقة، وعناوين الأقسام أبيض على أسود واضحة، ومعاينة جنب الأزرار. «Esce dal forno» من حساب الخطة (bpPiano.oven في 293) بدل ربع ساعة ثابتة، واختيار للاستلام.

## b38.526 (2026-12-25)
الوصل: 7 أشكال للمكوّنات بحجمها وخطها لكل ورقة (الأساسي مربعات صغيرة)، والاستلام والتافولو ورقة واحدة باختيار لكل نوع أوردر، وورقة واحدة بتاخد شكل باقي الورق لوحدها. اتصلح: المكوّن المشال كان بيفضل مكتوب، واللي في DOPO كان بيتكرر.

## b38.527 (2026-12-25)
صفحة الطباعة الجديدة (482) بدل نافذة الوصل: الورق الحقيقي، ورقة واحدة أو مقسّم للأوردر ده بس، أطبع إيه (كله / بيتزا / مطبخ / زبون)، المكوّنات والأسعار والنسخ، وتثبيت الاختيار لنوع الأوردر. الأوردر الكبير يتقسم لوحده (اختيار، مقفول). وعنوان CLIENTE وعدد الحاجات على الوصل، وكل قسم له عنوان وعدد وشكل لوحده (أسود / برواز / خط).

## b38.528 (2026-12-25)
المكونات بقت تظهر في قسم CARNE SULLA PIZZA (ورقة المطبخ) زي البيتزا، وبيتحكم فيها مفتاح «في المطبخ». رقم البرنامج (#) تحت أكبر وله تحكم `iz`. أوردرات التطبيقات (Altro) بتتكتب PAGATO NELL’APP بدل DA INCASSARE.

## b38.529 (2026-12-25)
أوردر التطبيق كاش لو الورقة بتقول هيدفع هنا وإلا App. اسم زبون التطبيق ما بيتبدّلش من الدفتر (كلمة Deliveroo كانت بتطابق). باقي الأوردر بخط صغير على كل ورقة (anc).

## b38.530 (2026-12-25)
رتّب المشوار بجوجل أو بالبرنامج في كل الشاشات (483-bprotta.js) ومن مكان السواق، مفتاح لكل حساب، الجيرو على واتساب، نقل الجيرو بدوستين مع رجوع، «مين موجود»، وخريطة بتتابع سواق أو الكل من غير نطّ. من غير SQL.

## b38.531 (2026-12-25)
تاريخ ويوم الحجز على كل ورقة، الصوص على جنب، «Annulla modifica»، الكيبورد على التابلت ما بيقفلش لوحده، زرار الرجوع محمي بعد التحديث (CloseWatcher) ويرجّع لنفس المكان، «أنا تحت» يرن أو يقول السبب ومايفتحش واتساب لوحده. مصدر APK 1.5: الرجوع بيسأل البرنامج (لسه ما اتبناش)

## b38.532 (2026-12-25)
تايمر المطبخ بأقسام وصور (مقليات من المنيو، فرن، عيش، بيتزا، كباب)، دوسة واحدة، كذا تايمر مع بعض والشاشة تتقسم، نطق باسم الصنف، تعديل الاسم والدقايق والصورة (ops.timers)؛ الصوت بعد مراجعة 615 تسجيل: الإضافات والجمل المكمّلة و«domani alle»؛ سجل الصوت بيسجّل التصليح بالإيد؛ يوم الحجز على زرار الميعاد

## b38.533 (2026-12-25)
ترتيب جوجل: السبب بالظبط من رد جوجل وزرار يفتح صفحة الحل، وأرقام المحطات بقت باينة

## b38.534 (2026-12-25)
مؤقت ▶ جنب كل صنف (نفس التايمر): بدأ = In preparazione، ✓ Fatto = يعلّمه. «كله في الفرن» للأوردر. افتراضي: بيتزا ومقليات 3، بانينو وبيادينا 2. نداء للبيتسايولو والكبابارو، رسمة الفاسكيتا، Completo/Completa

## b38.535 (2026-12-25)
كله يطلع مع بعض (نداء المحطة التانية)، عدّاد البالينات الحي وقفل البيتزا أونلاين، وتذكير زيت القلّاية

## b38.536 (2026-12-25)
الكلام أعلى من الجرس وتحكم منفصل و8 نغمات ومضخم، و«جاهز وبيبرد» على الأوردر الجاهز

## b38.537 (2026-12-25)
حرارة التلاجات بدوسة وسجل شهري، وملصقات اتفتح/يخلص مع تنبيه

## b38.538 (2026-12-25)
صورة قبل قفل الشنطة للأوردرات من 40 €، محفوظة مع الأوردر 30 يوم

## b38.539 (2026-12-25)
صورة قبل القفل بقت للأوردرات من 80 €

## b38.540 (2026-12-25)
الخريطة ملء الشاشة متظبطة على التليفون والتابلت؛ جديد «تجهيز»: يبقى جاهز كام النهاردة

## b38.541 (2026-12-25)
تليفون الزبون بيرن بدوسة واحدة؛ المكان ما بيتقفلش؛ «Ritirato» بيتأكد الأول؛ أوضاع الصالة بشكل جديد

## b38.542 (2026-12-25)
رن على حد من الشغالين، التايمر بينده بالأسماء وبيرن والشاشة مقفولة، تنبيهات صغيرة، قائمة الخصم وأرقام الكاسا بشكل جديد، والرقم بدل «زبون»

## b38.543 (2026-12-25)
تجهيزات بكل مكونات المنيو بالأقسام، ملصقات بمددها جاهزة، ودليل HACCP جوه التجهيز

## b38.544 (2026-12-25)
السمع اللايف تجربة، الخط الأصفر في الرجوع، روح لأي عنوان، وإشعار واحد للزبون

## b38.545 (2026-12-25)
التقارير: اتصلّح خطأ ملف Excel، وشاشة جديدة في ٣ خطوات، و«شوف» الأرقام على الشاشة على طول

## b38.546 (2026-12-25)
السمع اللايف: الكلام مكتوب وهو بيتقال في وضع الزبون كمان، وجاهز لمفتاح السيرفر، والتجارب بتتسجل

## b38.547 (2026-12-25)
الصوت: «senza peperoni» ما بتشيلش حاجة غيرها، و«piccante a parte» في وضع الزبون والمكالمات، واللايف بيقفل الجملة أسرع

## b38.548 (2026-12-25)
وضع الزبون أسرع (بيبعت الكلام مكتوب بدل الصوت)، والكارت مقفول على الجنب، و«margherita bianca» = من غير بومودورو

## b38.549 (2026-12-25)
الكتابة المختصرة في «جديد»: «2 mar 1 dia maxi senza cip» وبعدها Enter

## b38.550 (2026-12-25)
الخريطة: «الشارع ده غلط»، والخط الأصفر بيلف بعيد عن الاتجاه الواحد والمقفول عند كل السواقين

## b38.551 (2026-12-25)
الوضع السهل للمحطة: أوردر واحد بخط كبير، والتجهيز والتشيك سؤال بسؤال

## b38.552 (2026-12-25)
نداء الفرن بصوتك، ورسايل أكتر في «رن على حد» ورسالة تكتبها بنفسك

## b38.553 (2026-12-25)
نداء الفرن بصوتك على كل أجهزة المطبخ، وزرار التجربة اتصلّح

## b38.554 (2026-12-25)
الحساسية اتملت، قراية الملصقات، ملف التفتيش HACCP، و«senza glutine» بالصوت

## b38.555 (2026-12-25)
النداء بصوتي في الإعدادات، والريفرش يفتح شاشتك على طول، ورسمة لكل زرار

## b38.556 (2026-12-25)
الأدوات ودليل التليفون: الجديد على طول، من غير أي لمحة من القديم

## b38.557 (2026-12-25)
تايمر للأوردر كله أو كذا أوردر، النداء بصوتك، الجو للسواق، والشاشة ثابتة

## b38.558 (2026-12-25)
التطبيق 1.6: ويدجتس، تنبيه المطر، والتوقيع

## b38.559 (2026-12-25)
اسم البرنامج بقى فورنيسيمو (الفرن على أصوله)

## b38.560 (2026-12-25)
مساحة أكبر للشغل، و«لحمة بس» من غير القايمة

## b38.561 (2026-12-25)
كل بيتزا مرة واحدة، والويدجتس بصور

## b38.562 (2026-12-25)
الزراير بصور: الشريط وAltro والأدوات والأوردر الذكي والمنيو والإعدادات والتقارير، وصفحة الرأي والأونلاين، وصور 4 أصناف بمكوناتها الصح

## b38.563 (2026-12-25)
صور فاتحة على خلفية بيضا والمختار أصفر؛ رن على حد والطلبات بصور؛ وصور الأربع أصناف في المنيو كمان

## b38.564 (2026-12-25)
الأدوات كلها في شاشة واحدة، وتحت كارت باسم المحل والحساب واسم البرنامج والتوقيع

## b38.565 (2026-12-25)
الطباعة: الأوردر كله مرة واحدة، والأجهزة تستنى الطابعة، ومفيش ورق برموز

## b38.566 (2026-12-25)
الطباعة أسرع من غير استنى طويل، CONSEGNA والساعة كبار، والصورة والكلام جوه المربعات

## b38.567 (2026-12-25)
أي إشعار تزقّه بصباعك يمين أو شمال يمشي، ومفيش اتنين يركبوا على بعض

## b38.568 (2026-12-25)
الطباعة: رجعت لطريقتها القديمة، ومعاها حماية من ورق الرموز لو الورقة اتقطعت في النص

## b38.569 (2026-12-25)
سرعة: المطبخ والبيتزايولو بيفتحوا أسرع، وصفحة المنيو المقفولة ما بقتش بتتقّل البرنامج

## b38.570 (2026-12-25)
تطبيق 1.8: الطباعة ماشية بخطوة الطابعة، والمكالمات من غير MacroDroid، والورقة أخف بنفس الشكل

## b38.571 (2026-12-25)
الورقة: الرقم والميعاد في مربعين منفصلين والطباعة ماشية ورا بعض، والبرنامج بيفتح أسرع، وتطبيق 1.9

## b38.572 (2026-12-25)
الطباعة: رجعت للسرعة المجرّبة، ولو الطابعة وقفت بتهدّي لوحدها

## b38.573 (2026-12-25)
الطباعة: شيلنا التبطيء الأوتوماتيك اللي كان بيفضل محفوظ

## b38.574 (2026-12-25)
المكالمات: لو الميعاد فضي، بيتقري من الكلام نفسه (per le sette = 19:00)

## b38.575 (2026-12-25)
الطباعة: 4 سرعات تجرّبهم من شاشة الطباعة، ووقت آخر طباعة ظاهر فيها

## b38.576 (2026-12-25)
المنصات: كل أوردر برقمه وعنوانه من وصله، ومفيش خلط بين الزباين، و«مش مدفوع» = هيدفع هنا
