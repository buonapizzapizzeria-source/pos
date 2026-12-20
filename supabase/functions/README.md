# Edge Functions (Supabase)

> لقطة **كما هي منشورة** على مشروع الفرع الأصلي بتاريخ 20/12/2026 (قراءة بس). **تعديلين شكليين بس** علشان فحص الأسرار في الـCI: رقم مثال في تعليق `wallet-sync` اتبدّل بـ`<digits>`، وسلسلة الـPEM في `wallet-issue`/`wallet-sync` اتكتبت `(?:BEGIN|END)` (نفس المعنى بالظبط). مفيش أسرار هنا: كلها بتتقرا من **Secrets** في لوحة Supabase ← Edge Functions. اتفحصت: مفيش مفاتيح/إيميلات/أرقام.

| الدالة | JWT مطلوب | بتعمل إيه | Secrets لازم تتحط |
|---|---|---|---|
| `call-draft` | لا | يستقبل تسجيل مكالمة من MacroDroid، يفرّغه بـGemini ويحفظ مسودة أوردر (header: x-call-secret) | `GEMINI_API_KEY` |
| `cc-photo` | لا | صورة يرفقها الزبون مع شكوى من صفحة التتبع (≤200KB، بتوكن الأوردر) | — |
| `cust-notify` | لا | إشعار لتليفون الزبون لما أوردره في الصالة يبقى جاهز (يناديه trigger في الداتابيز، header: x-webhook-secret) | `VAPID_PRIVATE_KEY`, `VAPID_PUBLIC_KEY`, `VAPID_SUBJECT` |
| `gemini-proxy` | نعم | بروكسي لـGemini من السيرفر (JWT مطلوب) | `GEMINI_API_KEY` |
| `order-notify` | لا | إشعار Push لتليفون الموظفين عند كل أوردر جديد (trigger notify_new_order) | `VAPID_PRIVATE_KEY`, `VAPID_PUBLIC_KEY`, `VAPID_SUBJECT` |
| `security-notify` | لا | تنبيهات أمان لتليفون المالك بس (triggers bp_private.sec_*) | `VAPID_PRIVATE_KEY`, `VAPID_PUBLIC_KEY`, `VAPID_SUBJECT` |
| `shift-notify` | نعم | Push لأجهزة «اللي شغالين النهاردة» بس | `VAPID_PRIVATE_KEY`, `VAPID_PUBLIC_KEY`, `VAPID_SUBJECT` |
| `traccar-ingest` | لا | استقبال مواقع السواقين من تطبيق Traccar إلى driver_locations | `DRIVER_EMAILS`, `TRACCAR_SECRET` |
| `tts-eg` | نعم | صوت مصري (Azure) + أسماء إيطالية بصوت إيطالي | `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` |
| `vault-admin` | نعم | خزنة المالك: تغيير كلمة سر حساب (للمالك بس والخزنة مفتوحة) | — |
| `wallet-issue` | لا | يولّد رابط «Add to Google Wallet» لكارتا الولاء (Service Account) | `GOOGLE_WALLET_ISSUER_ID`, `GOOGLE_WALLET_SA_JSON`, `WALLET_ASSET_BASE`, `WALLET_BG_COLOR`, `WALLET_CLASS_SUFFIX`, `WALLET_DEBUG`, `WALLET_ISSUER_NAME` |
| `wallet-sync` | لا | يحدّث كروت Google Wallet المحفوظة بالنقاط الحالية (trigger على orders) | `GOOGLE_WALLET_SA_JSON`, `WALLET_ASSET_BASE`, `WALLET_SYNC_SECRET` |

`SUPABASE_URL` و`SUPABASE_ANON_KEY` و`SUPABASE_SERVICE_ROLE_KEY` بيتحطوا تلقائيًا من Supabase.

## النشر على مشروع جديد
```
supabase link --project-ref <ref-الجديد>
supabase functions deploy <اسم-الدالة>            # الدوال اللي «JWT مطلوب = نعم»
supabase functions deploy <اسم-الدالة> --no-verify-jwt   # الدوال اللي «لا»
supabase secrets set GEMINI_API_KEY=... VAPID_PRIVATE_KEY=... (باقي الـSecrets من الجدول)
```
الدوال اللي «JWT = لا» بتتحقق بنفسها من سر في `bp_hooks` (`webhook_secret` / `call_secret`) أو بتوكن الأوردر. املأ `bp_hooks` بعد `sql/schema_base.sql`.

## لازم تتعدّل لفرع جديد (مكتوبة جوه الكود)
- `gemini-proxy`: `Access-Control-Allow-Origin` عليه رابط GitHub Pages بتاع الفرع الأصلي. غيّره لرابط الفرع الجديد، وإلا المتصفح هيرفض.
- `wallet-issue`: قيم افتراضية باسم Buona Pizza (`WALLET_CLASS_SUFFIX`، `WALLET_ISSUER_NAME`) وفيه placeholder رابط `tuosito.it`. حدّد الـSecrets بتاعتك أو عدّل الافتراضيات.
- `call-draft`: الـprompt مكتوب لبيتزيريا إيطالية بمنيو كباب/بانيني (راجعه لو النشاط مختلف).
- مفاتيح VAPID (Push): ولّد زوج جديد للفرع. ومفتاحه العام لازم يتحط في `tenant.js` (`push.vapidPublicKey`).

## مش متأكد منه
- ما اتجرّبش نشر على مشروع جديد. النسخة المنشورة ممكن تكون اتغيّرت بعد اللقطة دي لو حد عدّل من لوحة Supabase.
