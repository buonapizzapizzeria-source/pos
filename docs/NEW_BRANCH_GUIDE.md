# الدليل الفني: تركيب نسخة جديدة (بتسرية/مطعم) من القالب الأبيض
آخر تحديث: 22/12/2026 · أساسه: `WHITE_LABEL_HANDOVER.md` + `sql/schema_base.sql` + `supabase/functions/README.md` + ما اتنفّذ فعلاً على نوفا.

> **تنبيه صريح:** نشر `schema_base.sql` على مشروع جديد فاضي **ما اتجرّبش على Supabase حقيقي** (اتجرّب على Postgres 16 محلي، 0 أخطاء). التمرين ده هو أول تجربة حقيقية، فسجّل أي خطأ يظهر ونصلّحه في الدليل.

---
## 0) فكرة التمرين (تدريب على نفس البتسرية)
هنركّب نسخة **مستقلة تماماً** باسم تجريبي (مثلاً «Buona Pizza TRAINING») بنفس بيانات المحل، من غير ما نلمس:
- مشروع Supabase الأصلي للمحل،
- مستودع `buonapizzapizzeria-source/pos`،
- ديمو نوفا (`Pizzeria-Nuova/pos-demo` وقاعدته).

| المكوّن | الأصلي (ممنوع نلمسه) | التدريب (جديد) |
|---|---|---|
| GitHub | `buonapizzapizzeria-source/pos` | ريبو جديد مثلاً `<حسابك>/pos-training` |
| Supabase | مشروع المحل | **مشروع جديد فاضي** `bp-training` |
| رابط الصفحة | github.io الحالي | `https://<حسابك>.github.io/pos-training/` |
| الأجهزة | التابلت/الموبايلات الشغالة | متصفح منفصل أو Chrome Profile جديد، **مش نفس PWA** |

**قواعد أمان التمرين:** (1) ما تفتحش رابط التدريب من PWA المحل المثبّت. (2) ما تحطّش مفاتيح المحل (Gemini/Maps/VAPID/Traccar/Mapbox/Wallet) في التدريب؛ مفاتيح جديدة أو سيبها فاضية. (3) ما ترفعش حاجة على ريبو المحل. (4) رقم تليفون/عناوين الزبائن الحقيقية ما تدخلش التدريب.

---
## 1) المتطلبات والتجهيز (30 دقيقة)
1. حساب GitHub (أو Organization) للنسخة الجديدة.
2. حساب Supabase، وتأكد إن عندك مكان لمشروع جديد (الخطة المجانية بتسمح بمشروعين نشطين؛ لو ممتلئة اسأل قبل ما تدفع، **مفيش دفع من غير موافقتك**).
3. أدوات (للخطوة 5): `git`، `node` (لـnpx)، `supabase` CLI. من الموبايل ممكن من GitHub Codespaces.
4. جهّز: اسم النشاط، مختصره، التليفون، العنوان، P.IVA، المواعيد، الإحداثيات (lat/lng)، الشعار 180×180، الأيقونة 64×64، لون أساسي.

---
## 2) المستودع (GitHub)
1. من ريبو القالب اعمل **Fork** أو «Use this template» لحسابك باسم `pos-training` (public لازم علشان Pages المجاني).
2. Settings → Pages → Source: `Deploy from a branch` → `main` / root.
3. **امسح من النسخة** كل حاجة خاصة بالفرع القديم: ملفات `config/brand/` ما عدا `logo.png` و`favicon.png`، `wallet-hero*.jpg` و`wallet-logo.png` (بدّلهم بصور محايدة)، `config/tenant.js` (هتستبدله).
4. تأكد إن `config/maps.js` توكنه فاضي، ومفيش أي مفتاح في الملفات (`grep -rn "pk\.\|AIza\|eyJ" .` لازم يرجع فاضي ما عدا مفتاح anon العام لو اتحط).
5. أي تعديل على ملفات الواجهة بعد النشر لازم يرفع رقم الكاش في `sw.js` و`sw-order.js`.

---
## 3) مشروع Supabase الجديد
1. Supabase → New project → اسم `bp-training`، Region قريب (Frankfurt/Milan)، كلمة سر قوية **تحفظها أنت في مدير كلمات، ما تبعتهاش لي**.
2. Authentication → Settings:
   - **أغلق التسجيل الذاتي** (Disable sign ups) و**Anonymous sign-ins مقفولة** (شرط أمان لأي فرع).
   - Email+Password، وأغلق «Confirm email» لو هتعمل المستخدمين يدوي.
3. Project Settings → API: انسخ **Project URL** و**anon public key** (ده بس اللي بيتحط في `tenant.js`). ممنوع `service_role` في أي ملف أو شات.

---
## 4) تنفيذ قاعدة البيانات (الأهم)
> كل خطوة داتابيز: **أنا أعرض عليك الـSQL + الرجوع، وأستنى «نفّذ»**. القراءة حرة.

### 4.1) `sql/schema_base.sql`
- قبل التشغيل استبدل `__SUPABASE_URL__` (مرتين: `order-notify` و`cust-notify`) بـ`https://<ref>.supabase.co`.
- الملف ~650KB: لو محرر SQL تقل، قسّمه على الأقسام اللي بتبدأ بـ`-- =====` وشغّل بالترتيب.
- يعمل: ~50 جدول + 12 في `bp_private`، الـRLS، ~117 دالة، triggers، views، grants، Realtime، buckets، وصفوف إعداد فاضية.
- **لا تشغّل أي ملف من `sql/*.sql` القديم** (مشمول فيه) ما عدا الاستثناءات في 4.2.

### 4.2) ملفات اتعملت **بعد** توليد `schema_base.sql` (20/12) ومش مشمولة فيه
شغّلها بالترتيب بعد 4.1 (كلها اتنفّذت على المحل):
1. `online_swap_01.sql` — بدائل مجانية في `get_online_menu` / `create_online_order`
2. `online_alias_01.sql` — الأسماء المتعلّمة في `get_online_menu`
3. `online_hh_swap_01.sql` — بدائل «Pizza a gusti» في `create_online_order`
4. `dest_coords_01.sql` — أعمدة `orders.dest_lat/dest_lng`
5. `dest_coords_02.sql` — `get_order_tracking` (حقول `dest_ll` و`mb`)
6. `dest_coords_03.sql` — `set_order_dest` (زرار «Sono qui»)
7. `map_usage_01.sql` — عدّاد استهلاك الخرائط

**لا تشغّل:** `extras_hide_01.sql` (خاص بالمحل)، أي `*_rollback.sql`. أي ملف SQL جديد يتعمل بعد 22/12 لازم يتضاف هنا (أو يُعاد توليد `schema_base.sql`).
> قبل التنفيذ أقرأ كل ملف وأتأكد إنه مايعتمدش على حاجة ناقصة، وبعدها نقارن دوال المشروع الجديد بالمحل (قراءة بس) علشان مفيش ملف يفوتنا.

### 4.3) `sql/b38.8_shop_settings.sql`
- أتحقق بقراءة `pg_policies` إنه مشمول في `schema_base`، وإلا يتشغّل. `shop_settings` يقبل `id='main'` بس، والكتابة للـmanager/cashier.

### 4.4) الأسرار داخل قاعدة البيانات (من الـDashboard بس)
- جدول `public.bp_hooks`، 3 صفوف:
  - `call_secret` = نص عشوائي 20+ حرف
  - `webhook_secret` = نص عشوائي 20+ حرف (غير الأول)
  - `functions_url` = `https://<ref>.supabase.co/functions/v1`
- **بإيدك من لوحة Supabase، مش من الشات ولا الريبو.** توليد: `openssl rand -hex 16`.

### 4.5) حساب المالك
1. Authentication → Users → Add user (إيميل + كلمة سر تكتبها أنت).
2. سجّله في `bp_private.owner(id, user_id)`: أعرض الـINSERT وأستنى «نفّذ».
3. دور `manager`: أقرأ هيكل الأدوار المستخدم في `bp_role()` وأقولك الصف بالظبط.

### 4.6) فحص بعد التنفيذ (قراءة)
- عدد الجداول/الدوال/السياسات يطابق المتوقع، RLS مفعّل على كل جدول، `bp_hooks` فيه 3 صفوف مليانة، الـbuckets الأربعة موجودة (`call-recordings`, `delivery-photos`, `reclami-photos`, `sala-music`).
- Advisors (Security): متوقع إن `create_online_order*` و`get_order_tracking` و`set_order_dest` و`bump_map_usage` قابلة للتنفيذ من anon عمداً.

---
## 5) دوال Edge
المصدر: `supabase/functions/` (12 دالة، الجدول الكامل في `supabase/functions/README.md`).

### 5.1) تعديل قبل النشر
1. `gemini-proxy`: `Access-Control-Allow-Origin` = رابط Pages الجديد.
2. `wallet-issue`: القيم الافتراضية باسم Buona Pizza (`WALLET_CLASS_SUFFIX`, `WALLET_ISSUER_NAME`) ورابط placeholder.
3. `call-draft`: الـprompt مكتوب لبيتزيريا إيطالية بمنيو كباب/بانيني.
4. VAPID: زوج جديد للفرع (5.3).
> `traccar-ingest` موجود في المجلد وغير مذكور في جدول README القديم؛ للتدريب اتركه، أو انشره بـ`DRIVER_EMAILS` و`TRACCAR_SECRET` جدد (ما تستخدمش سر المحل).

### 5.2) النشر
```
supabase login
supabase link --project-ref <ref-التدريب>
# JWT مطلوب = نعم
supabase functions deploy gemini-proxy
supabase functions deploy shift-notify
supabase functions deploy tts-eg
supabase functions deploy vault-admin
# JWT = لا (بتتحقق بسرّها من bp_hooks أو بتوكن الأوردر)
supabase functions deploy call-draft --no-verify-jwt
supabase functions deploy cc-photo --no-verify-jwt
supabase functions deploy cust-notify --no-verify-jwt
supabase functions deploy order-notify --no-verify-jwt
supabase functions deploy security-notify --no-verify-jwt
supabase functions deploy traccar-ingest --no-verify-jwt
supabase functions deploy wallet-issue --no-verify-jwt
supabase functions deploy wallet-sync --no-verify-jwt
```

### 5.3) الأسرار (Secrets) — بإيدك
- VAPID: `npx web-push generate-vapid-keys` (زوج جديد). العام في `tenant.js`، والخاص Secret.
- `supabase secrets set VAPID_PRIVATE_KEY=... VAPID_PUBLIC_KEY=... VAPID_SUBJECT=mailto:<إيميلك>`
- `GEMINI_API_KEY` (خاص بالتدريب، أو سيبه لو مش هتجرب الصوت/المكالمات).
- اختياري: `AZURE_SPEECH_KEY/REGION` (tts-eg)، `GOOGLE_WALLET_*`، `WALLET_SYNC_SECRET`.
- **ما تكتبش القيم في الشات.** اكتبها في الـTerminal/Dashboard.
- مسودات المكالمات (MacroDroid): تفضل مقفولة (`features.callDrafts=false`).

---
## 6) هوية الفرع `config/tenant.js`
- **بالمعالج:** الكاشير (نسخة التدريب) → الإعدادات → 🧭 إعادة تشغيل المعالج → املأ البيانات → ⬇️ تنزيل حزمة الفرع.
- **يدوي:** انسخ `config/tenant.sample.js` باسم `config/tenant.js` واملأ:
  - `restaurant` (الاسم، التليفون، العنوان، P.IVA، `siteUrl` بينتهي بـ`/`، lat/lng)
  - `backend.supabaseUrl` و`backend.supabaseAnonKey` (anon بس)
  - `push.vapidPublicKey`
  - `ops` (طاولات، رسوم التوصيل، `voucherPrefix` بادئة القسايم 2–4 حروف)
  - `features` (للتدريب: `callDrafts:false`)
  - `locale` (اللغة والمنطقة الزمنية)
  - `setupDone:true`، و`rev` يرتفع مع أي تغيير مفروض (`enforce`)
- الشعار والأيقونة: `config/brand/logo.png` (180×180) و`favicon.png` (64×64). أيقونات PWA (`icon-192/512`, `icon-maskable-512`, `apple-touch-icon`) بصور الفرع.
- `manifest.json` و`manifest-order.json`: الاسم والألوان.

**معروف:** لسه حوالي 10 أماكن باسم «BUONA PIZZA» ثابت في الكود (إيصال/شعار/رسائل). راجعها بـ`grep -rni "buona pizza" src config *.html`؛ بعضها بيتغيّر من `restaurant.name` وبعضها ثابت (بند مش متحل 100%).

ارفع على `main` فيتنشر على Pages (انتظر دقيقة، Refresh).

---
## 7) المنيو والإعدادات الأولية
- الأصناف والمكونات: من الكاشير أو استيراد عيّنة. للتدريب ننقل **منيو المحل فقط** (قراءة من المحل → إدخال في التدريب، من غير عملاء/طلبات/موظفين).
- `shop_settings` (id=main) بيتملأ من TemplateConfig بعد أول حفظ للإعدادات.
- الطاولات، فتحات الفرن، رسوم التوصيل، ساعات العمل من الإعدادات.

---
## 8) المستخدمون والأجهزة
1. Authentication → Users: حساب لكل موظف (مدير/كاشير/مطبخ/بيتزايولو/سواق) مع دوره (أعرض الصفوف وأستنى «نفّذ»).
2. على كل جهاز: افتح الرابط، سجّل دخول، **PIN**، مفتاح Gemini (`bp_gemini_key`، لكل جهاز بمفتاحه)، مفتاح Mapbox/Maps من الإعدادات.
3. ثبّت PWA على جهاز تجريبي منفصل.
4. Push: اسمح بالإشعارات وسجّل الجهاز كجهاز موظف.

---
## 9) الخرائط والسواقين (اختياري للتدريب)
- Mapbox: توكن `pk.` عام جديد (حساب مجاني، **من غير بطاقة**) من الإعدادات ← `maps.mapboxToken`.
- Traccar: سائق + `DRIVER_EMAILS`/`TRACCAR_SECRET` جدد وتوكن رابط جديد (ما تنسخش رابط المحل).

---
## 10) اختبار القبول
1. [ ] `index.html` بدون أخطاء، دخول، PIN.
2. [ ] أوردر Asporto + دفع + حفظ، يظهر في Ordini/Cucina/Pizzaiolo.
3. [ ] أوردر Tavolo ومشتريات واليومية (DayCash).
4. [ ] طباعة إيصال (RawBT / ESC-POS) أو معاينة.
5. [ ] `order.html`: طلب أونلاين كامل (Asporto + Consegna) يظهر في الكاشير مع إشعار.
6. [ ] `track.html`: تتبّع بالتوكن، الخريطة، «Sono qui».
7. [ ] `register.html`: تسجيل عميل + كارتا الولاء.
8. [ ] مزامنة بين جهازين (Realtime) وأوفلاين → أونلاين.
9. [ ] Push حقيقي على موبايل.
10. [ ] السواق: Giro + Autisti (لو Traccar مفعّل).
11. [ ] RLS: دخول بحساب غير مسجّل = مفيش بيانات (جرّب بـanon).
12. [ ] `shop_settings` بيتزامن بين جهازين.

---
## 11) التسليم لبتسرية حقيقية (بعد التمرين)
نفس الخطوات 2–10 بحسابات GitHub وSupabase **بتوع صاحب البتسرية**، ببياناته ومفاتيحه، ودومين مخصّص لو عايز (Pages → Custom domain). لا نحتفظ بأي مفتاح عنده، والتحديثات بتتنقل بالدمج الثلاثي من آخر بيلد متزامن.

## 12) التراجع
التدريب معزول: التراجع = مسح المشروع الجديد (Supabase → Settings → Delete project) + مسح الريبو. المحل مش بيتأثر.

## 13) أخطاء متوقعة
| العَرَض | السبب المحتمل | الحل |
|---|---|---|
| صفحة بيضاء/خطأ اتصال | `tenant.js` ناقص URL/anon | راجع `backend` والكاش |
| «permission denied» | مستخدم من غير دور | أضف الدور (4.5/8) |
| الطلب الأونلاين مش بيدخل | ملفات 4.2 ما اتشغّلتش أو `bp_hooks` فاضي | شغّلها / املأ `bp_hooks` |
| مفيش إشعارات | VAPID غير مطابق بين `tenant.js` والـSecrets | زوج واحد في الاتنين |
| gemini-proxy بيرفض من المتصفح | CORS برابط المحل | عدّل الرابط وأعد النشر |
| التحديث مش بيظهر | كاش | ارفع رقم `sw.js`/`sw-order.js` وRefresh |

## 14) مين بيعمل إيه
- **كلود:** يقرأ/يراجع كل SQL ويعرضه مع الرجوع، يجهّز `tenant.js` وقائمة الـSecrets (بالأسماء من غير قيم)، يراجع diff الدوال، يفحص الاسم الثابت في الكود، يصلّح القالب.
- **صاحب المشروع:** ينشئ الحسابات (GitHub/Supabase)، يكتب كلمات السر والأسرار بإيده، يقول «نفّذ» لكل خطوة داتابيز، ويجرّب على الأجهزة.
