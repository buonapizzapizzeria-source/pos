/* =========================================================
 * config/tenant.sample.js — نموذج حزمة فرع (جزء من القالب العام)
 * انسخه باسم config/tenant.js في نشر الفرع واملاه. كل الحقول اختيارية:
 * اللي يفضل فاضي بياخد الافتراضي من template.config.js والصفحات بتشتغل
 * من غيره (عميل Supabase بديل آمن لو الاتصال ناقص، ورسالة في الكونسول warn).
 *
 * الأسرار: supabaseAnonKey بس (مفتاح anon العام). ممنوع service_role.
 * geminiKey و mapsKey و pin بيتحطّوا من شاشة الإعدادات على الجهاز.
 *
 * الكاشير (index.html، وضع app): الحزمة بتملا الحقول الفاضية بس. الحقول اللي في
 * enforce بتتفرض مرة واحدة لكل rev؛ ارفع rev عشان تغيير منهم يوصل للأجهزة.
 * ========================================================= */
(function () {
  var PACK = {
    setupDone: false,             // true = index.html ما يفتحش معالج الإعداد أول مرة
    rev: 1,
    enforce: ['ops.tables', 'features'],   // مثال: نفس عدد الطاولات والميزات في الكاشير وصفحة الطلب
    push: { vapidPublicKey: "" },   // المفتاح العام للإشعارات (رنة الزبون)؛ فاضي = من غير إشعار من السيرفر
    restaurant: {
      name: "",                   // اسم النشاط (العنوان، الشعار، الرسائل)
      shortName: "",
      logoUrl: "",                // مثال: "config/brand/logo.png" (180×180)
      faviconUrl: "",             // مثال: "config/brand/favicon.png" (64×64)
      walletLogoUrl: "",          // شعار كارتا الولاء وصفحة التسجيل
      phoneExample: "",           // placeholder خانة التليفون، مثال: "Es. 333 123 4567"
      phone: "",
      address: "",                // العنوان على الفاتورة
      whatsapp: "",               // رقم واتساب على الإيصال
      vatNumber: "",              // P.IVA على الإيصال
      hours: "",                  // المواعيد على الإيصال، مثال: "18:00 - 23:00 · chiuso lunedì"
      siteUrl: "",                // رابط الموقع العام (فيه order.html)، بينتهي بـ/
      originAddress: "",          // نقطة انطلاق التوصيل (Google Maps)
      homeQuery: "",
      reviewUrl: "",              // رابط تقييم Google؛ فاضي = الزرار مش بيظهر
      city: "",
      province: "",               // اختصار المحافظة، مثال: "MI"
      postalCode: "",
      addressSuffix: "",          // بيتضاف لعناوين التوصيل، مثال: "Città PR, Italia"
      lat: 0,
      lng: 0
    },
    locale: { currency: "€", language: "it", timezone: "" },   // timezone فاضي = توقيت الجهاز
    backend: { supabaseUrl: "", supabaseAnonKey: "" },
    ops: {
      tables: 10,
      ovenPerSlot: 12,
      slotMinutes: 15,
      deliveryFee: 0,
      reservationDurationMin: 60,
      reservationDaysAhead: 14,
      menuAddonPrice: 3,
      splitSurcharge: 1,
      prepMinutes: 20,
      localDeliveryFee: 0,        // الكاشير: رسوم التوصيل جوه البلد تحت localFreeFrom (0 = مقفول)
      defaultOrderType: '',   // b38.7: طلب جديد من غير نوع: 'auto'/'' = Asporto (وConsegna لو فيه عنوان) · 'Asporto' · 'Tavolo' · 'Consegna' · 'none' = سيبه
      defaultPayment: '',  // b38.7: طلب جديد من غير دفع: 'Contanti'/'' = Contanti · 'Carta' · 'Satispay' (= Carta/POS) · 'none' = سيبه
      receiptQr: true,           // QR الخريطة في إيصال التوصيل
      receiptStyle: 'compact',   // 'compact' | 'ibrido1' | 'ibrido2' | 'legacy'
      printOnSave: false,  // b38.8: طباعة الإيصال لوحدها بعد حفظ طلب جديد
      localFreeFrom: 0,
      streets: []                 // "Via Roma, Città"
    },
    ui: { themeColor: "", colors: { primary: "", primaryDark: "" } },
    loyalty: {
      programName: "",
      eurPerSlice: 5,             // عرض بس؛ القاعدة (promo_settings) هي المصدر
      slicesPerGift: 5,
      onDelivery: false,          // لازم يطابق قاعدة السيرفر
      welcomeItem: "",            // فاضي = مفيش هدية ترحيب في register.html
      welcomeMinOrder: 10
    },
    engage: { phrases: true, facts: true, quiz: true },
    // b38.8: كلمات مخصصة للتعرّف الصوتي (بتتعدّل من الإعدادات): [{phrase: 'spek bri', kind: 'product', value: 'Speck Brie'}]
    voice: { custom: [] },
    features: {
      onlineOrdering: true, tableQR: true, tableReservation: true, splitPizza: true,
      menuAddon: true, loyaltyCard: true, googleWallet: true, promotions: true,
      voiceExtraction: true, multiStopRouting: true, kitchenDisplay: true,
      voiceAnnouncements: true, dayCash: true, purchases: true, translation: true, salaQueue: true
    }
  };
  window.TEMPLATE_TENANT = {
    push: PACK.push, // b38.506: مفتاح الإشعارات العام للكاشير كمان
    // index.html: البلاد القريبة ورسومها، وأسماء البلاد في العناوين (فاضي = القاعدة مقفولة)
    // outerTownsRe: مصدر RegExp بأسماء البلاد، مثال: "paese1|paese2|altro\\s*paese"
    geo: { outerTownsRe: "", outerMinFee: 0, knownCities: [], addrTownsRe: "" },
    // قاموس الشوارع للتعرّف الصوتي: [{ official: "Via Roma", aliases: ["roma"] }]
    streetDb: []
  };
  if (window.TemplateConfig && window.TemplateConfig.seed) window.TemplateConfig.seed(PACK);
})();
