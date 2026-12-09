# STATE — Buona Pizza POS

آخر تحديث: الأربعاء 9 ديسمبر 2026 · التفاصيل التاريخية في `DECISIONS.md` (من D69) و`DECISIONS_ARCHIVE.md` (D1–D68) · الأقسام القديمة من الملف ده في `STATE_ARCHIVE.md`.

## الحالة الحالية (`main`)
| البند | القيمة |
|---|---|
| البيلد | `voice-v2026-12-09-b38.126` («Esauriti»: سكرول اتصلّح + اختيار صنف أو مكوّن باللمس) |
| الكاش | `sw.js` = `bp-pos-v413` · `sw-order.js` = `bp-order-v149` (صور: `bpimg-v1`) |
| نسخة الرجوع المعتمدة القديمة | b38.15 (`3e6e701`) |
| المصدر | GitHub `buonapizzapizzeria-source/pos` (**عام**) |
| القاعدة | Supabase `jfgizazsjjgzyhqfngnl` |
| الاعتماد على الأجهزة | b38.20 (الشكل) وb38.38 (الصور والكود والـQR والطباعة) معتمدين. Ibrido 2 معتمد 7/12 (D118). **من b38.39 لحد b38.81 لسه ما اتأكدش على الموبايل والطابعة** (ما عدا اللي اتذكر في DECISIONS) |

## مستني منك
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
- `localStorage`: `bpPerf`، `bp_lang`، `bp_ar_extra`، `bp_guide_lang`، `bp_tpl_config_v1`، `bp_tpl_tenant_rev`، `bp_tpl_sync_pending`، `bp_auto_print`، `bp_print_chunk`، `bp_print_delay`، `bp_ibr1_pen`، `bp_marks`، `bp_wa_chips`، `bp_sala_bar_min`.
- `BP_PERF.itClean = 0`، `ops.printOnSave`، `ops.addressAutoFormat`، `ops.receiptStyle` (compact / ibrido1 / ibrido2 / legacy). `supabase-js` = `2.119.2`.

## سجل آخر البيلدات (الأحدث تحت)
- b38.43 خطوة 2: ops.receiptStyle (compact افتراضي / legacy) في ESC/POS · كاش sw v319 · sw-order v55 · PR #579
- b38.43 خطوة 2 (تكملة): compact في HTML + مفتاح في الإعدادات · كاش sw v320 · sw-order v56 · PR #580
- b38.43 خطوة 2 (تذكرة المطبخ compact) · كاش sw v321 · sw-order v57 · PR #580
- b38.43 ملاحظات التجربة · كاش sw v322 · sw-order v58
- b38.43 Sintesi/Forno/Borsa · كاش sw v323 · sw-order v59
- b38.43 ritocchi visivi · cache sw v324 · sw-order v60
- b38.43 رموز التعديلات الكبيرة · كاش sw v325 · sw-order v61
- b38.43 reverse padding / BORSA / INCASSA · كاش sw v326 · sw-order v62
- b38.43b انتظام الإرسال + حساسية مصغرة · كاش sw v327 · sw-order v63
- b38.43c الخط + SENZA · كاش sw v328 · sw-order v64
- b38.43d أصناف كبيرة + INCASSA سطرين · كاش sw v329 · sw-order v65
- b38.43e أقسام الأصناف · كاش sw v330 · sw-order v66
- b38.43f Classico معزول عن الجديد (إرسال قديم) · كاش sw v331 · sw-order v67
- b38.44 تنسيق معاينة الإيصال على الشاشة · كاش sw v332 · sw-order v68
- b38.45 إيصال Ibrido 1 (نص) وIbrido 2 (خط القلم صورة واحدة) + اختيار الافتراضي من الإعدادات · كاش sw v333 · sw-order v69
- b38.46 Ibrido 2 إرسال بطيء 512B/60ms · كاش sw v334 · sw-order v70
- b38.47 أثلاث البيتزا بخط كبير في Ibrido 1/2 · كاش sw v335 · sw-order v71
- b38.48 Ibrido 2 شرائح كوظائف منفصلة · كاش sw v336 · sw-order v72
- b38.49 Ibrido 2 جديد (نص، قريب من الكلاسيكو، علامات كبيرة) وإلغاء نسخة القلم · كاش sw v337 · sw-order v73
- b38.50 تحسين Ibrido 2 (تباعد، CLIENTE، أليرجي سطر، وصف صغير) · كاش sw v338 · sw-order v74
- b38.51 علامات حقيقية (مثلث خطر ودايرة منع) · كاش sw v339 · sw-order v75
- b38.52 زرار دفتر العملاء في البوني + إملاء صوتي لكل خانات الكتابة · كاش sw v341 · sw-order v77
- b38.54 تبديل مكوّن خلصان بمكوّن آخر بدون زيادة سعر · كاش sw v342 · sw-order v78
- b38.55 زرار Baby في الكارت + SOLO CARNE فوق وفي سطر · كاش sw v343 · sw-order v79
- b38.56 Just Eat: Completo + استثناءات + رقم الدعم في التليفون + كود التحقق · كاش sw v344 · sw-order v80
- b38.57 البوني: أزرار جاهزة + كرّر الأخير + حذف المدير (SQL مؤجل) · كاش sw v345 · sw-order v81
- b38.58 زرار Sostituisci للمكوّن الخلصان (مجاني) · كاش sw v346 · sw-order v82
- b38.59 Sostituisci بنافذة Personalizza نفسها (بدون سعر) · كاش sw v347 · sw-order v83
- b38.60 إصلاح المايك العائم (الضغط + المكان) · كاش sw v348 · sw-order v84
- b38.61 Baby في نافذة Personalizza (خيار ثالث جنب Normale/Maxi، نفس السعر، مكونات قابلة للتعديل) · كاش sw v349 · sw-order v85
- b38.62 أمر Baby الصوتي في Personalizza + تصحيحات من لوج الصوت 3-7/12 · كاش sw v350 · sw-order v86
- b38.63 Ibrido 1 جديد = Ibrido 2 + Senza/Extra/Note بخط القلم (Ibrido 2 معتمد) · كاش sw v351 · sw-order v87
- b38.65 «baby» ما بقتش كلمة مجهولة في الصوت · كاش sw v352 · sw-order v88
- b38.66 Ibrido 1: BORSA بالقلم في إطار + Senza/Extra أكبر · كاش sw v353 · sw-order v89
- b38.67 Ibrido 1: شرائط الأقسام والعدد أكبر · كاش sw v354 · sw-order v90
- b38.68 Ibrido 1: BORSA نص كبير في إطار + القلم لـSenza/Extra بحجم وسط وبحد بايت (بعد شخبطة b38.66) · كاش sw v355 · sw-order v91
- b38.69 Ibrido 1: PRIMA/DOPO FORNO وglutine/allergie بخط القلم · كاش sw v356 · sw-order v92
- b38.70 Ibrido 1: قلم أصغر + ميزانية بايتات (حل شخبطة الإيصال الطويل) · كاش sw v357 · sw-order v93
- b38.71 Ibrido 1: ميزانية القلم 1800/2600 بايت · كاش sw v358 · sw-order v94
- b38.72 Baby في الشاشة السريعة وفي Metà/Gusti · كاش sw v359 · sw-order v95
- b38.73 Ibrido 1: القلم للإضافات فقط، الميزانية 7000، fallback صغير · كاش sw v360 · sw-order v96
- b38.74 حد 14500 بايت للإيصال+الكوموندا مع تقليل القلم تلقائيًا · كاش sw v361 · sw-order v97
- b38.75 مطابقة الوصفة (Prosciutto+Wurstel=Miami Beach) + قلم كله/مفيش · كاش sw v362 · sw-order v98
- b38.76 مطابقة الوصفة في الكارت والصوت · كاش sw v363 · sw-order v99
- b38.77 دمج وصفة بالميكروفون + قاعدة Miami Beach · كاش sw v364 · sw-order v100
- b38.78 قارئ الصوت: prosciutto wurstel = Miami Beach، beach مش Bacio · كاش sw v365 · sw-order v101
- b38.79 مقارنة المكونات بالشكل القانوني (حل Prosciutto+Wurstel بالصوت) · كاش sw v366 · sw-order v102
- b38.80 زرار توحيد المكونات (Pom/mozz) في إدارة المنتجات · كاش sw v367 · sw-order v103
- b38.81 إعادة تصميم نافذة «منتج جديد» (حقل+✖+🎤 على نفس السطر، بطاقات ملونة، أزرار حفظ ثابتة) + صورة «Pane Vuoto» (img/7c47b036ef.webp) + توحيد Pomodoro/Mozzarella في قاعدة البيانات (86 صنف، نسخة احتياطية menu_desc_backup_20261207) · كاش sw v368 · sw-order v104
- b38.83 نقل `foto-menu.js` (2.8MB) من الجذر لـ`img/foto-menu.js` · مرجعه في `order.html` و`SHELL` بتاع `sw-order.js` بـ`?v=b38.83` · كاش sw v370 · sw-order v106
- b38.84 مسح `logo.png` و`favicon.png` من الجذر · تنفيذ `vouchers_02_delete.sql` على القاعدة (بدون تغيير كود) · كاش sw v371 · sw-order v107
- b38.85 Gift Card: خانة «السطر تحت الكود» قابلة للتعديل في «Le mie grafiche» (فاضية = أوتوماتيك) · كاش sw v372 · sw-order v108
- b38.86 iPhone: حارس الجزيرة (Dynamic Island) للشاشات العائمة، بيشتغل في وضع التطبيق من الشاشة الرئيسية بس · كاش sw v373 · sw-order v109
- b38.87 اختصار الماسح: `index.html?scan=1` بيفتح «Scansiona il QR» بعد الدخول + shortcut في `manifest.json` (ضغطة مطوّلة على أيقونة التطبيق في أندرويد) + أيقونة `icon-scan-*.png` · كاش sw v374 · sw-order v110
- b38.88 زرار «📲 Aggiungi lo scanner alla Home» في شاشة الماسح وفي إعدادات الأكواد (شيت بخطوات حسب الجهاز + نسخ الرابط + Condividi/Installa) · كاش sw v375 · sw-order v111
- b38.89 تقسيم index.html لأجزاء في src/ (336 جزء، أكبر جزء كود 143KB بدل 1.5MB) + tools/bpsrc.py + فحص CI · كاش sw v376 · sw-order v112
- b38.90 مراجعة الترجمة العربية: فحص 487 زوج L(it,ar) (سليمة) + إضافة 14 مفتاح ناقص وقاعدة (دليل العملاء، الكاش غير المحصّل، تبديل المكوّن، POS…) · كاش sw v377 · sw-order v113
- b38.91 الدليل: 10 أقسام جديدة (أكواد، شكاوى، مكالمات، دليل العملاء، تسليم، طباعة، Baby، اختصار، تحديث، فرع جديد) في دليل البرنامج v2.3 + صفحة `docs/guide/` (tools/build_guide.py) + زرار في README · كاش sw v378 · sw-order v114
- b38.82 BP_BUILD والعنوان يطابقوا البيلد الفعلي (كان b38.43 وb38.15) · كاش sw v369 · sw-order v105 · PR #628
- b38.92 الدليل: أيقونات مخطط «البداية» (المنتجات ← المخزون ← … ← التقارير) بقت روابط بتفتح القسم مباشرة (حقل `go` في عناصر `flow`)، وفي صفحة `docs/guide/` كمان · كاش sw v379 · sw-order v115
- b38.93 وضع الصالة / المناسبة (أرقام نداء، دفع مقدم، `sala.html`) · `sql/sala_01.sql` متنفّذ 8/12 · كاش sw v380 · sw-order v116
- b38.94 زرار وضع المناسبة موحّد لكل الأجهزة (`sql/sala_02.sql` اتنفّذ 8/12) · كاش sw v381 · sw-order v117
- b38.95 أوضاع الصالة وأسعار خاصة، Cassa rapida، «Tavolo N» بالصوت ودفع بعد الأكل، منيو ومراحل البيتزا وكويز على `sala.html`، وزرار 📣 اختياري · كاش sw v382 · sw-order v118
- b38.96 Cassa rapida على شاشة الطلب العادية بشريط دفع وترابيزة، وفك ربط الأرقام · كاش sw v383 · sw-order v119
- b38.97 شاشة الأوضاع: المنيو كلها / شيل الكل / فلتر أقسام · `sala.html` ملء الشاشة · كاش sw v384 · sw-order v120 · أصناف الأوردر تحت الرقم · `sql/sala_03.sql` اتنفّذ 8/12 بموافقتك (دفع/ما دفعش على التلفزيون)
- b38.98 الصالة ساكتة في Storico علشان السكرول (**محتاج تأكيدك على الموبايل**) · كاش sw v385 · sw-order v121
- b38.99 صوت مسجّل (sounds/it) على sala.html + إخفاء الأصناف الصفرية من منيو التلفزيون · كاش sw v386 · sw-order v122
- b38.100 قراءة الأوردر بصوت أبطأ، وقت ثابت من أول نداء، صور كبيرة على التلفزيون · كاش sw v387 · sw-order v123
- b38.101 عروض الانتظار: بيتزا الزبون بمكوناتها، خمّن البيتزا، بيتزا في الضوء، شريط الأرقام، احتفال النداء · كاش sw v388 · sw-order v124 (**محتاج تجربة سلاسة الحركة على TCL**)
- b38.102 مزيكا أصلية، مشهد الحلو، QR تقييم Google · كاش sw v389 · sw-order v125
- b38.103 QR التقييم بقى صورة (كان أبيض على TCL، **محتاج تأكيدك**) · كاش sw v390 · sw-order v126
- b38.104 رفع أغاني التلفزيون من الكاشير (`sql/sala_04_music.sql` اتنفّذ 8/12 بموافقتك) وشيل اللحن المولّد · كاش sw v391 · sw-order v127 (الرفع والتوطية وقت النداء اتأكدوا منك 8/12)
- b38.105 زرار «🧾 المكونات» في الوضع، وزرار «📱 QR» على كارت الأوردر في الصالة · كاش sw v392 · sw-order v128 (**محتاج تجربتك**)
- b38.106 خط القلم في Ibrido 1 بصور أخف (وملاحظة الأوردر بالقلم)، ومستمعات السحب ما بتعطلش السكرول · كاش sw v393 · sw-order v129 (**محتاج تجربة طباعة وسكرول وسحب**)
- b38.107 سكرول Cassa: إعادة الرسم لما حاجة تتغيّر بس ومش وقت السكرول، من غير ظلال، والصالة ساكتة هناك · كاش sw v394 · sw-order v130 (**محتاج تأكيدك على الموبايل**)
- b38.108 رسالة الواتساب: «cosa scrivere» بتتحفظ على الموبايل (`bp_wa_chips`)، وأوردرات النهارده بس · كاش sw v395 · sw-order v131 (**محتاج تجربتك**)
- b38.109 الإيصال: قص قبل ورقة الزبون وتعليمات 3 خطوات، شريط MAXI/BABY، Senza/Extra/Note مختلفين عن الصنف، «ASPORTO (المناسبة)» · كاش sw v396 · sw-order v132 (**محتاج تجربة طباعة**)
- b38.110 Ordini وStorico: أوردر المناسبة بشريط «🎪 اسم الوضع · N.» وإطار بنفسجي، والعادي زي ما هو · كاش sw v397 · sw-order v133 (**محتاج تأكيدك**)
- b38.111 زرار في كارت الأوردر المفتوح «خليه أوردر عادي»؛ والعكس «ضيفه للمناسبة» مخفي لحد تنفيذ `sql/sala_05_join.sql` (**مستني موافقتك**) · كاش sw v398 · sw-order v134
- b38.112 `sql/sala_05_join.sql` اتنفّذ 8/12 بموافقتك («ضيفه للمناسبة» شغال)، ورقة الزبون مضغوطة، «AVVISAMI» في track.html (رنة وهزة وإشعار، `sw-track.js`)، وإصلاح كارت رقم الزبون اللي ما كانش بيظهر · كاش sw v399 · sw-order v135 (**محتاج تجربة على أندرويد وآيفون والشاشة مقفولة**)
- b38.113 إشعار حقيقي للزبون عند Pronto/Richiama: `sql/sala_06_push.sql` ودالة `cust-notify` اتنفّذوا 8/12 بموافقتك؛ المفتاح العام في `config/tenant.js` (`push.vapidPublicKey`) · كاش sw v400 · sw-order v136 (**محتاج تجربة والموبايل في الخلفية**)
- b38.114 Ordini: أوردر المناسبة لما يبقى Pronto عليه زرار «📣 Richiama N.» (تلفزيون + إشعار الزبون) · كاش sw v401 · sw-order v137 (**محتاج تجربتك**)
- b38.115 الإشعار في الخلفية اتأكد منك 9/12؛ دلوقتي كل Richiama بيعمل إشعار جديد ويشغّل الرنة الطويلة تاني · كاش sw v402 · sw-order v138 (**محتاج تأكيدك**)
- b38.116 كل Pronto/Richiama = 4 إشعارات كل 3 ثواني (دالة `cust-notify` اتحدّثت)، الرنة الطويلة بتكمّل لو الإشعار وقّفها، «Richiama» تحت في كارت Ordini، وعلامات المناسبة بترجع لو الكارت اترسم من جديد · كاش sw v403 · sw-order v139 (**محتاج تأكيدك**)
- b38.117 Ordini: أوردر المناسبة المفتوح عليه دايمًا زرار نداء: «Pronto: chiama» (يخليه جاهز وينادي) أو «Richiama» · كاش sw v404 · sw-order v140 (**محتاج تجربتك**)
- b38.118 الإشعار في الخلفية ورنة Richiama اتأكدوا منك 9/12. الكارت المقفول في Ordini ما بقاش فيه تداخل، وأوردر المناسبة تحته QR و«مش جاهز» و«اتسلّم/اتقدّم/حصّل»، وشريط المناسبة في Nuovo بيتقفل بـ▼ · كاش sw v405 · sw-order v141 (**محتاج تجربتك**)
- b38.119 Ordini: «اربط/فك» على كارت المناسبة، وتحت القايمة أرقام اللي اتسلّموا من أقل من ساعة للرجوع. شاشة الصالة زي ما هي · كاش sw v406 · sw-order v142 (**محتاج تجربتك**)
- b38.120 صفحة الزبون: تعليمات للكل «سيب الصفحة مفتوحة أو افتحها كل شوية، وبص على التلفزيون». الإشعار والرنة في الخلفية على أندرويد اتأكدوا منك · كاش sw v407 · sw-order v143 (**الآيفون لسه ما اتجربش**)
- b38.121 شريط «RECLAMO» في Ordini/Storico زرار بيفتح شكوى الأوردر. رفع صورة من صفحة الزبون (دالة `cc-photo`) · كاش sw v408 · sw-order v144
- b38.122 تنبيه الشكوى الأونلاين في الكاشير 3 أيام. مهلة زرار 🆘 بقت 3 أيام (`sql/complaints_04_3days.sql`) ودالة `cc-photo` اتنشرت 9/12 بموافقتك (**محتاج تجربة رفع صورة من موبايل**) · كاش sw v409 · sw-order v145
- b38.123 «📣 Campagna recensioni» (⚙️ Automazioni): اختيار الزبائن واليوم والنوع، رسالة جاهزة، «Ora» = طابور بضغطة لكل زبون، أو «Programma» = رنّة وطابور في الساعة المختارة. `rate.html`: نجوم + شكوى + صورة. مفيش SQL · كاش sw v410 · sw-order v146 (**محتاج تجربة على الموبايل**)
- b38.124 قالب «😍🙂😕 ٣ وجوه» في حملة التقييمات: الزبون يضغط وجه فيتسجّل التقييم فورًا (`rate.html?t=..&r=5|4|2`)، وصفحة التقييم بقت ملوّنة بتتغيّر مع التقييم وفيها كونفيتي. كاش v411 / v147 (**محتاج تجربة موبايل**)
- b38.125 «Esauriti» فيها تبويبين: 🧂 Ingredienti و🍟🥤 Prodotti e altro (أصناف المنيو بالتصنيف + إضافة أي اسم حر زي «Calamari»). لو أوردر فيه صنف خلصان يطلع تنبيه: «العميل يقبل» أو «شيل الصنف». كاش v412 / v148 (**محتاج تجربة موبايل**)
- b38.126 «Esauriti»: الشاشة كلها بتتسكرول بالإصبع دلوقتي (كان الاختيار بيتقفل على الموبايل). ولمس أي صنف فيه مكونات بيفتح اختيار: «الصنف كله خلصان» أو مكوّن واحد منه (باللمس من غير كتابة، والكتابة موجودة). كاش v413 / v149 (**محتاج تجربة موبايل**)
