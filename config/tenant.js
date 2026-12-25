/* =========================================================
 * config/tenant.js — حزمة فرع Buona Pizza (Lodi Vecchio)
 * خاص بالفرع ده بس، ومش جزء من القالب العام. أي فرع تاني ينسخ
 * config/tenant.sample.js باسم config/tenant.js ويملاه.
 *
 * بيتحمّل بعد config/template.config.js:
 *  - صفحات الزبون (data-mode="public"): القيم دي هي المصدر.
 *  - index.html (وضع app): بتملا الحقول الفاضية بس، والحقول اللي في enforce
 *    بتتفرض مرة واحدة لكل rev (ارفع rev لما تغيّر قيمة منهم وعايزها توصل للكاشير).
 *
 * supabaseAnonKey هنا مفتاح anon العام (معمول يتشاف في المتصفح)؛
 * الحماية الفعلية بسياسات RLS (SUPABASE.md). ممنوع أي service_role
 * أو مفتاح Gemini/Maps أو PIN في الملف ده: دول بيتحطّوا من الإعدادات
 * على الجهاز ويتحفظوا محليًا بس.
 * ========================================================= */
(function () {
  var PACK = {
    setupDone: true,
    rev: 1,
    // الكاشير (index.html): بتتفرض مرة لكل rev. ops.tables = نفس عدد صفحة الطلب (كان 10 في الكاشير و30 في order.html)
    enforce: ['ops.tables', 'features', 'backend.supabaseUrl', 'backend.supabaseAnonKey'],
    push: { vapidPublicKey: "BL8fomYxaOFaIEZDQNk4_wFvz1CNlody1eJhWhZIroymNhTqs8Ol2vC05JYtBqbp0faBBbe2af5rStAQJl4dd_U" },
    restaurant: {
      name: "Buona Pizza",
      shortName: "Buona Pizza",
      logoUrl: "config/brand/logo.png",
      faviconUrl: "config/brand/favicon.png",
      walletLogoUrl: "wallet-logo.png",
      phoneExample: "Es. 333 000 0000",
      phone: "0371 464035",
      address: "Via Libertà 29, 26855 Lodi Vecchio (LO)",
      whatsapp: "+39 375 590 9081",
      vatNumber: "13032300967",
      hours: "10:30 - 22:00 · 7 giorni su 7",
      siteUrl: "https://buonapizzapizzeria-source.github.io/pos/",
      originAddress: "Pizzeria Buona Pizza, Lodi Vecchio LO, Italia",
      reviewUrl: "https://search.google.com/local/writereview?placeid=ChIJDQv27rAsgUcRLVWzwXo5kzY",
      homeQuery: "Via Libertà 29, 26855 Lodi Vecchio LO, Italia",
      city: "Lodi Vecchio",
      province: "LO",
      postalCode: "26855",
      addressSuffix: "Lodi Vecchio LO, Italia",
      lat: 45.3144,
      lng: 9.4989,
      shopLat: 45.30006,
      shopLng: 9.41906
    },
    locale: { currency: "€", language: "it", timezone: "Europe/Rome" },
    backend: {
      supabaseUrl: "https://jfgizazsjjgzyhqfngnl.supabase.co",
      supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmZ2l6YXpzampnenlocWZuZ25sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE3ODI0ODEsImV4cCI6MjEwNzM1ODQ4MX0.Tp_bFfR-G55OaK5i3A0fi5gF6g7pc-a3LO_IDCpsuhE"
    },
    ops: {
      printerLineK: 1.45,          // b38.447: طابعة المحل بتقدّم الورق أقل من المطلوب
      printerIp: '192.168.1.99',   // b38.432: الطابعة على شبكة المحل (تطبيق أندرويد)
      forno: '{"cap":8,"q1":15,"q2":20,"two":{"days":[5,6,0],"from":"18:00","to":""}}', // b38.493: الفرن التاني جمعة وسبت وحد من 18:00 لآخر الوردية (كلام أحمد 24/12)
      staff: '{"all":[{"n":"Zio Ahmed","r":["pizza","forno"],"from":"10:00","to":"15:00","from2":"18:00","to2":"23:00","sub":"Ahmed"},{"n":"Ahmed","r":["kebab","cassa","consegne"]},{"n":"Omar","r":["cassa"],"from":"18:00"}],"5,6,0":[{"n":"Zio Ahmed","r":["pizza","forno"],"from":"10:00","to":"15:00","from2":"18:00","to2":"23:00","sub":"Ahmed"},{"n":"Ahmed","r":["kebab","cassa","consegne"]},{"n":"Khaled","r":["forno"],"from":"18:00"},{"n":"Omar","r":["cassa"],"from":"18:00"}]}', // b38.517: مين شغال وبيعمل إيه (كلام أحمد 25/12). بيتاخد لحد ما الجدول يتعدّل من إعدادات الخطة. أقصى طول 500 حرف
      drvSettledUntil: '2026-12-24T14:20:00+01:00', // b38.485: كاش السواقين لحد هنا اتورّد كله
      tables: 30,                 // الكاشير وorder.html نفس الرقم (enforce فوق)
      reservationDurationMin: 60,
      reservationDaysAhead: 14,
      menuAddonPrice: 3,
      splitSurcharge: 1,
      prepMinutes: 20,
      localDeliveryFee: 2,        // الكاشير: توصيل جوه Lodi Vecchio أقل من 10 € = 2 €
      localFreeFrom: 10,          // ومن 10 € التوصيل مجاني
      defaultOrderType: 'auto',   // b38.7: طلب جديد من غير نوع: 'auto'/'' = Asporto (وConsegna لو فيه عنوان) · 'Asporto' · 'Consegna' · 'none' = سيبه
      defaultPayment: 'Contanti',  // b38.7: طلب جديد من غير دفع: 'Contanti'/'' = Contanti · 'Carta' · 'none' = سيبه
      streets: [
 'Via Libertà, Lodi Vecchio',
 'Via Roma, Lodi Vecchio',
 'Via IV Novembre, Lodi Vecchio',
 'Via Alessandro Manzoni, Lodi Vecchio',
 'Via Giuseppe Garibaldi, Lodi Vecchio',
 'Via Giuseppe Mazzini, Lodi Vecchio',
 'Via Dante Alighieri, Lodi Vecchio',
 'Via Giacomo Matteotti, Lodi Vecchio',
 'Via San Bassiano, Lodi Vecchio',
 'Via Guglielmo Marconi, Lodi Vecchio',
 'Via Enrico Fermi, Lodi Vecchio',
 'Via Leonardo da Vinci, Lodi Vecchio',
 'Via Sandro Pertini, Lodi Vecchio',
 'Via Aldo Moro, Lodi Vecchio',
 'Via Fratelli Cervi, Lodi Vecchio',
 'Via Papa Giovanni XXIII, Lodi Vecchio',
 'Via Alcide De Gasperi, Lodi Vecchio',
 'Via Vittorio Veneto, Lodi Vecchio',
 'Via Piave, Lodi Vecchio',
 'Via Monte Grappa, Lodi Vecchio',
 'Via Verdi, Lodi Vecchio',
 'Via Cavour, Lodi Vecchio',
 'Piazza Vittorio Emanuele II, Lodi Vecchio',
 'Piazza Santa Maria, Lodi Vecchio',
 'Viale Europa, Lodi Vecchio',
 'Via Lodi, Lodi Vecchio',
 'Via Pandina, Lodi Vecchio'
      ]
    },
    ui: { themeColor: "#c8102e" },
    loyalty: {
      programName: "Carta Buona Fedeltà",
      eurPerSlice: 5,
      slicesPerGift: 5,
      onDelivery: false,
      welcomeItem: "una lattina di Coca Cola",
      welcomeMinOrder: 10
    },
    engage: { phrases: true, facts: true, quiz: true },
    features: {
      onlineOrdering: true, tableQR: true, tableReservation: true, splitPizza: true,
      menuAddon: true, loyaltyCard: true, googleWallet: true, promotions: true,
      voiceExtraction: true, multiStopRouting: true, kitchenDisplay: true,
      voiceAnnouncements: true, dayCash: true, purchases: true, translation: true, salaQueue: true
    }
  };
  window.TEMPLATE_TENANT = {
    push: PACK.push, // b38.506: مفتاح الإشعارات العام للكاشير كمان
  /* index.html: البلاد القريبة (رسوم توصيل أعلى) — مصدر RegExp، وكلمة «lodi» من غير «vecchio» */
  geo: {
    outerTownsRe: "tavazzano|salerano|borgo\\s*san\\s*giovanni|pieve|cornegliano|casalmaiocco|sordio|melegnano|mulazzano|cervignano|zelo|senna|ospedaletto|lodi\\b(?!\\s*vecchio)",
    outerMinFee: 2,
    /* بلاد ممكن تيجي بعد رقم البيت في النص (الاستخراج من الواتساب/الصوت) */
    addrTownsRe: "lodi\\s*vecchio|lodi|tavazzano|salerano|borgo\\s*san\\s*giovanni|pieve|cornegliano|casalmaiocco|sordio|senna|zelo|mulazzano",
    /* أسماء بلاد لو موجودة في العنوان ما بيتضافش addressSuffix قبل خرائط Google */
    knownCities: ["lodi", "tavazzano", "salerano", "borgo san giovanni", "pieve fissiraga", "cornegliano", "casalmaiocco", "sordio", "melegnano", "mulazzano", "cervignano", "zelo", "senna"]
  },
  streetDb: [
  { official: "Via Felice Alchieri", aliases: ["alchieri", "felice alchieri", "f alchieri", "f. alchieri", "f.alchieri"] },
  { official: "Via Vittorio Fregoni", aliases: ["fregoni", "frigoni", "vittorio fregoni", "vittorio frigoni", "v fregoni"] },
  { official: "Via Martiri di Cefalonia", aliases: ["cefalonia", "cifalonia", "de cefalonia", "martiri cefalonia", "martiri di cefalonia"] },
  { official: "Via SS. Naborre e Felice", aliases: ["naborre", "san naborre", "felice", "naborre e felice", "ss naborre", "santi naborre", "santenavour", "santa navour", "sant naborre", "sant naporre", "naporre", "santenavour e felici", "naborre e felici"] },
  { official: "Via Libertà", aliases: ["liberta", "libertà", "via liberta"] },
  { official: "Via Roma", aliases: ["roma", "via roma"] },
  { official: "Via Giuseppe Garibaldi", aliases: ["garibaldi", "giuseppe garibaldi", "g garibaldi"] },
  { official: "Via San Rocco", aliases: ["san rocco", "s rocco", "s. rocco", "rocco"] },
  { official: "Viale Europa", aliases: ["europa", "viale europa"] },
  { official: "Via Giuseppe Verdi", aliases: ["verdi", "giuseppe verdi", "g verdi"] },
  { official: "Via Dante Alighieri", aliases: ["dante", "dante alighieri", "alighieri"] },
  { official: "Via Alessandro Manzoni", aliases: ["manzoni", "alessandro manzoni"] },
  { official: "Via Giacomo Matteotti", aliases: ["matteotti", "giacomo matteotti"] },
  { official: "Via Sandro Pertini", aliases: ["pertini", "sandro pertini"] },
  { official: "Via Papa Giovanni XXIII", aliases: ["papa giovanni", "giovanni xxiii", "papa giovanni xxiii"] },
  { official: "Via XXV Aprile", aliases: ["25 aprile", "xxv aprile", "aprile"] },
  { official: "Via IV Novembre", aliases: ["4 novembre", "iv novembre", "novembre"] },
  { official: "Via I Maggio", aliases: ["1 maggio", "primo maggio", "i maggio", "maggio"] },
  { official: "Via II Giugno", aliases: ["2 giugno", "ii giugno", "giugno"] },
  { official: "Via Grazia Deledda", aliases: ["deledda", "grazia deledda"] },
  { official: "Via Fratelli Cervi", aliases: ["cervi", "fratelli cervi"] },
  { official: "Via Rodolfo Morandi", aliases: ["morandi", "rodolfo morandi"] },
  { official: "Via Achinti", aliases: ["achinti", "via achinti"] },
  { official: "Via Martin Luther King", aliases: ["king", "martin luther king", "ml king"] },
  { official: "Via Cascina Santa Maria", aliases: ["santa maria", "cascina santa maria", "s maria"] },
  { official: "Via Cascina San Lorenzo", aliases: ["san lorenzo", "cascina san lorenzo", "s lorenzo"] },
  { official: "Piazza Santa Maria", aliases: ["piazza santa maria", "pza santa maria"] },
  { official: "Piazza Vittorio Emanuele", aliases: ["vittorio emanuele", "piazza vittorio"] }
] };
  if (window.TemplateConfig && window.TemplateConfig.seed) window.TemplateConfig.seed(PACK);
})();
