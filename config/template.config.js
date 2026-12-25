/* =========================================================
 * config/template.config.js — القالب الأبيض (v4، الدفعة 2)
 * محرك الإعدادات المركزي TemplateConfig (مستخرج من index.html v2 ومُوسَّع).
 * مشترك بين index.html و order.html و track.html و register.html.
 *
 * وضعين:
 *  - app (الافتراضي، index.html): الإعدادات في localStorage (bp_tpl_config_v1)،
 *    وحزمة الفرع بتملا الحقول الفاضية بس، والمزامنة مع shop_settings والمعالج شغّالين.
 *    v4: الحزمة تقدر تفرض حقول محددة (pack.enforce) مرة واحدة لكل مراجعة (pack.rev)؛
 *    بعدها أي تعديل من شاشة الإعدادات على الجهاز بيفضل لحد ما الفرع يرفع rev.
 *  - public (صفحات الزبون): <script src="config/template.config.js" data-mode="public">
 *    مفيش قراءة ولا كتابة في localStorage، وحزمة الفرع (config/tenant.js) هي المصدر
 *    دايمًا (بتكتب فوق الافتراضي)، ومفيش مزامنة ولا معالج.
 *
 * الأسرار (backend و secrets) عمرها ما بتتصدّر في JSON ولا بتتزامن.
 * القيم اللي القاعدة بتحسبها (نقاط الولاء، رسوم التوصيل، هدية الترحيب) القاعدة هي اللي
 * بتكسب؛ القيم هنا افتراضي للعرض بس لو القاعدة ما ردّتش.
 * ========================================================= */
(function (global) {
  'use strict';
  if (global.TemplateConfig) return;

  var CS = (typeof document !== 'undefined' && document.currentScript) || null;
  var MODE = (CS && CS.getAttribute('data-mode')) || global.TEMPLATE_MODE || 'app';
  var PUBLIC = MODE === 'public';

  var LS_KEY = 'bp_tpl_config_v1';
  var REV_KEY = 'bp_tpl_tenant_rev';   // v4: آخر مراجعة اتفرضت من حزمة الفرع (وضع app بس)
  // أقسام تُزامن مع جدول shop_settings في Supabase
  var SYNC = ['restaurant', 'locale', 'receipt', 'ops', 'ui', 'loyalty', 'engage', 'features', 'voice', 'maps', 'drivers', 'learn'];
  // backend و secrets تبقى على الجهاز فقط ولا تُرسل إلى السحابة أبداً
  // b38.8: الكتابة في shop_settings بجلسة الموظف (setAuthProvider من index.html)، مش بالمفتاح العام.
  //        لو مفيش جلسة: الإعدادات بتتحفظ على الجهاز وبتتعلّم «مستنية رفع» وبتترفع أول ما الموظف يدخل.
  var PENDING_KEY = 'bp_tpl_sync_pending';
  var authProvider = null;
  // قوايم عناصرها objects (مش نصوص): المسار ← الحقول المسموحة وطولها
  // b38.447: عناصر طويلة (JSON تصميم الوصل): كانت بتتقص على 120 حرف بعد إعادة الفتح فيرجع الشكل الكلاسيك
  var LONG_LISTS = { 'ops.receiptDesign': 30000, 'ops.receiptSaved': 30000, 'ops.receiptUno': 3000, 'ops.timers': 9000 };
  var OBJ_LISTS = { 'voice.custom': { id: 40, phrase: 200, kind: 20, value: 120, note: 200 } };

  var DEFAULTS = {
    v: 1,
    setupDone: false,
    learn: { prepJson: '' },     // b38.409: معادلة زمن التحضير المتعلَّمة {t,n,a,b} كـJSON — مشتركة لكل الأجهزة (بتتجدد أسبوعيًا من جهاز المدير)
    drivers: { namesJson: '' },   // b38.407: أسماء السواقين المشتركة {email: اسم} كـJSON نصي — بتتزامن مع shop_settings لكل الأجهزة
    maps: { mapboxToken: '', googleMapsKey: '', customerProvider: '' },   // b38.390: توكن Mapbox العام (pk.) — بيتزامن مع shop_settings ويوصل لكل الأجهزة وصفحة الزبون
    restaurant: {
      name: '', logoUrl: '', address: '', phone: '',
      originAddress: '', reviewUrl: '', city: '', addressSuffix: '', homeQuery: '',
      lat: 0, lng: 0, shopLat: 0, shopLng: 0, shopPhotoUrl: '',
      // v3
      shortName: '', postalCode: '', faviconUrl: '', walletLogoUrl: '', phoneExample: '',
      // v4 (index.html): المحافظة (اختصار)، واتساب، رقم ضريبي، المواعيد، رابط الموقع العام
      province: '', whatsapp: '', vatNumber: '', hours: '', siteUrl: ''
    },
    locale: { currency: '€', language: 'it', timezone: '' },
    receipt: {
      paperWidth: 80, showIngredients: true, compactFooter: true,
      kitchenOnlyPrint: false, showBabyBadge: true
    },
    ops: {
      tables: 10, ovenPerSlot: 12, slotMinutes: 15,
      deliveryFee: 0, vatRate: 0, streets: [],
      // v3
      deliveryFreeFrom: 0,          // عرض بس: القيمة الفعلية من get_online_menu
      reservationDurationMin: 60,   // مدة حجز الطاولة
      reservationDaysAhead: 14,     // أقصى أيام للحجز المسبق
      menuAddonPrice: 3,            // سعر إضافة Menu (مشروب + بطاطس)
      splitSurcharge: 1,            // زيادة البيتزا المقسومة فوق متوسط الأسعار
      prepMinutes: 20,              // وقت التحضير الافتراضي لو القاعدة ما ردّتش
      // v4 (index.html): قاعدة التوصيل جوه البلد في الكاشير. 0 = القاعدة الأوتوماتيك مقفولة
      localDeliveryFee: 0,          // رسوم التوصيل لو الطلب أقل من localFreeFrom
      localFreeFrom: 0,             // من المبلغ ده التوصيل مجاني
      defaultOrderType: '',         // b38.7: نوع الطلب الجديد لو ما اتقالش: '' = auto (Asporto، وConsegna لو فيه عنوان) · 'Asporto' · 'Tavolo' (b38.8) · 'Consegna' · 'none' = سيبه زي ما هو
      defaultPayment: '',           // b38.7: الدفع للطلب الجديد لو ما اتقالش: '' = Contanti · 'Carta' · 'Satispay' (b38.8، بيتسجّل Carta/POS) · 'none' = سيبه زي ما هو
      receiptQr: true,              // b38.43: QR خرائط جوه إيصال التوصيل (false = بدون)
      receiptStyle: 'compact',      // b38.43: شكل إيصال الكاشير/السواق: 'compact' (مدمج، الافتراضي) · 'ibrido1' (هجين نص) · 'ibrido2' (هجين بخط القلم) · 'legacy' (القديم)
      receiptDesign: [],            // b38.432: تصميم الوصل الشخصي (receiptStyle: 'custom'): عنصر واحد = JSON من «مصمّم الوصل»
      timers: [],                   // b38.532: أسماء ودقايق تايمر المطبخ (عنصر واحد = JSON)
      receiptUno: [],               // b38.512: خيارات الإيصال الجديد (receiptStyle: 'uno'): عنصر واحد = JSON من شاشة «الإيصال الجديد»
      receiptSaved: [],             // b38.432: تصميمات محفوظة بالاسم (كل عنصر JSON)
      forno: '',                    // b38.493: أفران الفرع (JSON): {cap: بيتزا في الفرن، q1/q2: بيتزا في الربع ساعة بفرن/بفرنين، two: {days:[0..6], from:'18:00', to:''}}، فاضي = الافتراضي
      staff: '',                    // b38.517: ناس الفرع (JSON): {all:[{n:'Mario', r:['pizza','forno','kebab','cassa','consegne'], from:'10:00', to:'15:00', from2:'18:00', to2:'23:00', sub:'Luca', days:[5,6,0]}]} (0 = الأحد)، فاضي = الافتراضي
      drvSettledUntil: '',          // b38.485: كاش السواقين قبل الوقت ده محسوب متورّد (ISO)، فاضي = من غير
      printerLineK: 0,              // 0 = عادي · b38.447: لو السطور بتطلع راكبة على بعض في الطباعة المباشرة: 1.6
      printDef: '',                 // b38.493: الطباعة الافتراضية للمحل (JSON، بتتكتب من مصمّم الوصل)
      printerIp: '',                // b38.432: IP الطابعة على شبكة المحل (تطبيق أندرويد يطبع عليها مباشرة، منفذ 9100)
      printOnSave: false            // b38.8: طباعة الإيصال لوحدها بعد حفظ طلب جديد (على الجهاز اللي حفظ، ومش جهاز «متابعة»)
    },
    // b38.8: قاموس الكلام المخصص (شاشة «قاموس الكلمات» في الإعدادات)
    // custom = [{id, phrase: 'speck bri, spek brie', kind: 'tavolo|asporto|consegna|pay|product|extra|note', value, note}]
    voice: { custom: [] },
    ui: {
      tileSize: 'standard', threeColumnDesktop: true,
      keyboardShortcuts: true, accent: '#c62828',
      // v3: فاضي = ألوان الصفحة زي ما هي
      themeColor: '', colors: { primary: '', primaryDark: '' }
    },
    // v3: الولاء والتفاعل والميزات
    loyalty: {
      programName: '',        // فاضي = «Carta fedeltà»
      eurPerSlice: 5,         // عرض بس لو القاعدة ما ردّتش (promo_settings هي المصدر)
      slicesPerGift: 5,
      onDelivery: false,      // لازم يطابق قاعدة السيرفر (GIFT_NOT_ALLOWED)
      welcomeItem: '',        // فاضي = مفيش نص هدية ترحيب
      welcomeMinOrder: 10     // لازم يطابق wallet_welcome_status
    },
    engage: { phrases: true, facts: true, quiz: true },
    push: { vapidPublicKey: '' }, /* chiave PUBBLICA delle notifiche (track.html «Avvisami»); la privata sta solo nel server */
    features: {
      onlineOrdering: true, tableQR: true, tableReservation: true, splitPizza: true,
      menuAddon: true, loyaltyCard: true, googleWallet: true, promotions: true,
      voiceExtraction: true, multiStopRouting: true, kitchenDisplay: true,
      voiceAnnouncements: true, dayCash: true, purchases: true, translation: true, salaQueue: true, live_track: true
    },
    backend: { supabaseUrl: '', supabaseAnonKey: '' },
    secrets: { geminiKey: '', mapsKey: '', pin: '' }
  };

  var state = null;
  var pushTimer = null;
  var wz = { open: false, step: 0, draft: {}, errors: {}, status: '', busy: false, syncFailed: false };

  /* ---------- أدوات مساعدة ---------- */
  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function errText(e) { return String((e && e.message) || e).slice(0, 200); }

  function storageGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function storageSet(k, v) {
    try { localStorage.setItem(k, v); return true; } catch (e) { console.warn('[TemplateConfig]', e); return false; }
  }
  function emit(name, detail) {
    try { global.dispatchEvent(new CustomEvent(name, { detail: detail || {} })); } catch (e) { /* ignore */ }
  }

  // b38.8: قايمة objects بحقول محددة بس (نصوص مقصوصة)، أقصى 500 عنصر
  function cleanObjList(list, spec) {
    if (!Array.isArray(list)) return [];
    return list.filter(isObj).slice(0, 500).map(function (o) {
      var r = {};
      Object.keys(spec).forEach(function (f) {
        var v = o[f];
        if (v === undefined || v === null) return;
        if (typeof v === 'number' || typeof v === 'boolean') v = String(v);
        if (typeof v === 'string') r[f] = v.slice(0, spec[f]);
      });
      return r;
    });
  }

  // ينسخ فقط المفاتيح الموجودة في الشكل الافتراضي ويطابق النوع (يمنع الحقول الغريبة)
  function mergeInto(target, src, base) {
    if (!isObj(src)) return target;
    Object.keys(target).forEach(function (k) {
      var sv = src[k], tv = target[k], path = base ? base + '.' + k : k;
      if (sv === undefined) return;
      if (isObj(tv)) {
        if (isObj(sv)) mergeInto(tv, sv, path);
      } else if (Array.isArray(tv) && OBJ_LISTS[path]) {
        if (Array.isArray(sv)) target[k] = cleanObjList(sv, OBJ_LISTS[path]);
      } else if (Array.isArray(tv)) {
        if (Array.isArray(sv)) {
          target[k] = sv.filter(function (x) { return typeof x === 'string'; })
                        .slice(0, 500).map(function (x) { return x.slice(0, LONG_LISTS[path] || 120); });
        }
      } else if (typeof sv === typeof tv) {
        target[k] = sv;
      }
    });
    return target;
  }

  /* ---------- التخزين المحلي والتهجير من النسخة القديمة ---------- */
  function save() {
    if (!PUBLIC) storageSet(LS_KEY, JSON.stringify(state));
    emit('tpl:change');
  }

  function migrateLegacy() {
    var url = storageGet('bp_sb_url'), key = storageGet('bp_sb_key');
    var gem = storageGet('bp_gemini_key'), fee = storageGet('bp_deliv_fee');
    if (url) state.backend.supabaseUrl = url;
    if (key) state.backend.supabaseAnonKey = key;
    if (gem) state.secrets.geminiKey = gem;
    if (fee !== null && isFinite(Number(fee))) state.ops.deliveryFee = Number(fee);
    // تثبيت قديم موجود: لا نُجبر المستخدم على المعالج
    if (url || gem) state.setupDone = true;
  }

  function load() {
    if (PUBLIC) { state = state || clone(DEFAULTS); return state; }
    var raw = storageGet(LS_KEY), parsed = null;
    try { parsed = raw ? JSON.parse(raw) : null; } catch (e) { parsed = null; }
    state = mergeInto(clone(DEFAULTS), parsed);
    if (!parsed) {
      migrateLegacy();
      save();
    }
    return state;
  }

  function all() { if (!state) load(); return clone(state); }

  /* ---------- القراءة والكتابة بالمسار (مثال: 'ops.tables') ---------- */
  function get(path, fb) {
    if (!state) load();
    var cur = state, parts = String(path).split('.');
    for (var i = 0; i < parts.length; i++) {
      if (!isObj(cur) || !(parts[i] in cur)) return fb;
      cur = cur[parts[i]];
    }
    return cur === undefined ? fb : cur;
  }

  function coerce(v, dv) {
    if (typeof dv === 'number') {
      var n = Number(v);
      return (v !== '' && v !== null && v !== undefined && isFinite(n)) ? n : undefined;
    }
    if (typeof dv === 'boolean') return !!v;
    if (typeof dv === 'string') return v == null ? '' : String(v).trim().slice(0, 500);
    if (Array.isArray(dv)) {
      return Array.isArray(v)
        ? v.filter(function (x) { return typeof x === 'string'; }).slice(0, 500)
        : undefined;
    }
    return undefined;
  }

  function set(path, value) {
    if (!state) load();
    var parts = String(path).split('.'), def = DEFAULTS, cur = state;
    for (var i = 0; i < parts.length - 1; i++) {
      if (!isObj(def[parts[i]]) || !isObj(cur[parts[i]])) return false;
      def = def[parts[i]];
      cur = cur[parts[i]];
    }
    var last = parts[parts.length - 1];
    if (!isObj(def) || !(last in def)) return false;
    var v = coerce(value, def[last]);
    if (v === undefined) return false;
    cur[last] = v;
    save();
    if (SYNC.indexOf(parts[0]) > -1) schedulePush();
    return true;
  }

  /* b38.8: قايمة objects (زي voice.custom) — set() العادي بيقبل نصوص بس */
  function setList(path, list) {
    if (!state) load();
    var spec = OBJ_LISTS[path];
    if (!spec || !Array.isArray(list)) return false;
    var parts = String(path).split('.'), cur = state;
    for (var i = 0; i < parts.length - 1; i++) { if (!isObj(cur[parts[i]])) return false; cur = cur[parts[i]]; }
    cur[parts[parts.length - 1]] = cleanObjList(list, spec);
    save();
    if (SYNC.indexOf(parts[0]) > -1) schedulePush();
    return true;
  }

  /* ---------- المزامنة مع Supabase (REST بدون SDK) ---------- */
  // token = جلسة الموظف (authenticated). من غيره الطلب بيمشي بالمفتاح العام (قراءة بس حسب RLS).
  function rest(base, key, method, path, body, prefer, token) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;
    var headers = { apikey: key, Authorization: 'Bearer ' + (token || key), 'Content-Type': 'application/json' };
    if (prefer) headers.Prefer = prefer;
    return fetch(String(base).replace(/\/+$/, '') + path, {
      method: method,
      headers: headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl ? ctrl.signal : undefined
    }).finally(function () { if (timer) clearTimeout(timer); });
  }

  // b38.8: index.html بيدّينا دالة بترجّع access_token بتاع الموظف الداخل (أو null)
  function setAuthProvider(fn) { authProvider = typeof fn === 'function' ? fn : null; }
  function staffToken() {
    if (!authProvider) return Promise.resolve(null);
    try { return Promise.resolve(authProvider()).then(function (t) { return t ? String(t) : null; }, function () { return null; }); }
    catch (e) { return Promise.resolve(null); }
  }
  function setPending(on) {
    if (PUBLIC) return;
    try { if (on) localStorage.setItem(PENDING_KEY, '1'); else localStorage.removeItem(PENDING_KEY); } catch (e) { /* ignore */ }
  }
  function isPending() { return !PUBLIC && storageGet(PENDING_KEY) === '1'; }

  function syncPayload() {
    var p = {};
    SYNC.forEach(function (s) { p[s] = clone(state[s]); });
    return p;
  }

  function schedulePush() {
    if (PUBLIC) return;
    setPending(true);
    if (!get('backend.supabaseUrl', '')) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(function () { push(); }, 1200);
  }

  function push() {
    clearTimeout(pushTimer);
    if (PUBLIC) return Promise.resolve({ ok: false, reason: 'public' });
    var url = get('backend.supabaseUrl', ''), key = get('backend.supabaseAnonKey', '');
    if (!url || !key) return Promise.resolve({ ok: false, reason: 'local' });
    setPending(true);
    return staffToken().then(function (token) {
      if (!token) {
        emit('tpl:sync', { ok: false, reason: 'auth' });
        return { ok: false, reason: 'auth' };
      }
      var body = [{ id: 'main', data: syncPayload(), updated_at: new Date().toISOString() }];
      return rest(url, key, 'POST', '/rest/v1/shop_settings?on_conflict=id', body,
                  'resolution=merge-duplicates,return=minimal', token)
        .then(function (res) {
          if (!res.ok) return res.text().then(function (t) { throw new Error('HTTP ' + res.status + ' ' + t); });
          setPending(false);
          emit('tpl:sync', { ok: true });
          return { ok: true };
        });
    }).catch(function (e) {
      emit('tpl:sync', { ok: false, error: errText(e) });
      return { ok: false, error: errText(e) };
    });
  }

  function applySynced(data) {
    SYNC.forEach(function (s) { if (isObj(data[s])) mergeInto(state[s], data[s], s); });
  }

  // القاعدة: السحابة تفوز عند السحب (pull). b38.8: لو فيه تعديلات على الجهاز لسه ما اترفعتش، ما بنسحبش فوقها.
  function pull() {
    if (PUBLIC) return Promise.resolve({ ok: false, reason: 'public' });
    if (isPending()) return Promise.resolve({ ok: false, reason: 'pending' });
    var url = get('backend.supabaseUrl', ''), key = get('backend.supabaseAnonKey', '');
    if (!url || !key) return Promise.resolve({ ok: false, reason: 'local' });
    return staffToken().then(function (token) {
      return rest(url, key, 'GET', '/rest/v1/shop_settings?id=eq.main&select=data', null, null, token);
    })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (rows) {
        var row = rows && rows[0];
        if (row && isObj(row.data) && !isPending()) {
          applySynced(row.data);
          save();
        }
        return { ok: true, found: !!row };
      })
      .catch(function (e) { return { ok: false, error: errText(e) }; });
  }

  // b38.8: بعد ما الموظف يدخل: لو فيه رفع مستني ارفع، وإلا اسحب آخر نسخة من السحابة
  function sync() {
    if (PUBLIC) return Promise.resolve({ ok: false, reason: 'public' });
    return isPending() ? push() : pull();
  }

  function testConnection(url, key) {
    if (!url || !key) return Promise.resolve({ ok: false, message: 'أدخل الرابط والمفتاح أولاً' });
    return rest(url, key, 'GET', '/rest/v1/shop_settings?select=id&limit=1')
      .then(function (res) {
        if (res.ok) return { ok: true, message: '✅ الاتصال ناجح والجدول موجود' };
        if (res.status === 401 || res.status === 403) return { ok: false, message: '❌ المفتاح غير صحيح أو بلا صلاحية' };
        if (res.status === 404 || res.status === 400) return { ok: false, message: '❌ الجدول shop_settings غير موجود: نفّذ ملف SQL أولاً' };
        return { ok: false, message: '❌ خطأ HTTP ' + res.status };
      })
      .catch(function (e) { return { ok: false, message: '❌ تعذر الاتصال: ' + errText(e) }; });
  }

  /* ---------- تصدير واستيراد (بدون أي أسرار) ---------- */
  function exportJSON() {
    if (!state) load();
    var p = { schema: 'pos-template', v: 4 };
    SYNC.forEach(function (s) { p[s] = clone(state[s]); });
    if (p.maps) delete p.maps.googleMapsKey;   // b38.418: المفتاح ما بيطلعش في ملف التصدير
    return JSON.stringify(p, null, 2);
  }

  function importJSON(text) {
    if (!state) load();
    var obj = typeof text === 'string' ? JSON.parse(text) : text;
    if (!isObj(obj)) throw new Error('ملف غير صالح');
    applySynced(obj);
    save();
    schedulePush();
    return true;
  }

  /* ---------- معالج الإعداد الأولي ---------- */
  var STEPS = [
    { id: 'restaurant', title: 'بيانات المطعم', fields: [
      { path: 'restaurant.name', label: 'اسم المطعم *', type: 'text', required: true },
      { path: 'restaurant.phone', label: 'الهاتف', type: 'text' },
      { path: 'restaurant.address', label: 'العنوان على الفاتورة', type: 'text' },
      { path: 'restaurant.originAddress', label: 'عنوان الانطلاق لحساب التوصيل (Google Maps)', type: 'text' },
      { path: 'restaurant.reviewUrl', label: 'رابط تقييم Google (اختياري)', type: 'url' },
      { path: 'locale.currency', label: 'رمز العملة', type: 'text' }
    ] },
    { id: 'brand', title: 'الهوية والألوان والتفاصيل', fields: [
      { path: 'restaurant.shortName', label: 'الاسم المختصر (للشعار والرسائل)', type: 'text' },
      { path: 'ui.colors.primary', label: 'اللون الأساسي (hex مثل #c62828، فاضي = الافتراضي)', type: 'color' },
      { path: 'ui.colors.primaryDark', label: 'اللون الأساسي الغامق (hex، اختياري)', type: 'color' },
      { path: 'restaurant.city', label: 'المدينة', type: 'text' },
      { path: 'restaurant.province', label: 'اختصار المحافظة (مثال: MI)', type: 'text' },
      { path: 'restaurant.postalCode', label: 'الرمز البريدي', type: 'text' },
      { path: 'restaurant.hours', label: 'المواعيد على الإيصال', type: 'text' },
      { path: 'restaurant.whatsapp', label: 'رقم واتساب', type: 'text' },
      { path: 'restaurant.vatNumber', label: 'P.IVA (الرقم الضريبي)', type: 'text' },
      { path: 'restaurant.siteUrl', label: 'رابط الموقع العام (ينتهي بـ /)', type: 'url' }
    ] },
    { id: 'features', title: 'الميزات المفعّلة', fields: [
      { path: 'features.onlineOrdering', label: 'الطلب أونلاين (order.html)', type: 'checkbox' },
      { path: 'features.tableQR', label: 'QR الطاولات', type: 'checkbox' },
      { path: 'features.tableReservation', label: 'حجز الطاولات', type: 'checkbox' },
      { path: 'features.splitPizza', label: 'بيتزا نصف/نصف', type: 'checkbox' },
      { path: 'features.menuAddon', label: 'إضافة Menu (مشروب + بطاطس)', type: 'checkbox' },
      { path: 'features.loyaltyCard', label: 'كارتا الولاء', type: 'checkbox' },
      { path: 'features.googleWallet', label: 'Google Wallet', type: 'checkbox' },
      { path: 'features.promotions', label: 'العروض', type: 'checkbox' },
      { path: 'features.voiceExtraction', label: 'الإدخال الصوتي/الصور', type: 'checkbox' },
      { path: 'features.multiStopRouting', label: 'توجيه التوصيل متعدد النقاط', type: 'checkbox' },
      { path: 'features.kitchenDisplay', label: 'شاشة المطبخ', type: 'checkbox' },
      { path: 'features.voiceAnnouncements', label: 'إعلانات صوتية', type: 'checkbox' },
      { path: 'features.dayCash', label: 'صندوق اليوم', type: 'checkbox' },
      { path: 'features.purchases', label: 'المشتريات', type: 'checkbox' },
      { path: 'features.translation', label: 'الترجمة', type: 'checkbox' },
      { path: 'features.salaQueue', label: 'طابور الصالة', type: 'checkbox' }
    ] },
    { id: 'backend', title: 'قاعدة البيانات (Supabase)', test: true, fields: [
      { path: 'backend.supabaseUrl', label: 'Supabase URL (اختياري للعمل المحلي)', type: 'url' },
      { path: 'backend.supabaseAnonKey', label: 'Supabase anon key', type: 'password' }
    ] },
    { id: 'ops', title: 'قواعد التشغيل', fields: [
      { path: 'ops.tables', label: 'عدد الطاولات *', type: 'number', min: 1, max: 99, required: true },
      { path: 'ops.ovenPerSlot', label: 'سعة الفرن لكل فترة (بيتزا) *', type: 'number', min: 1, max: 500, required: true },
      { path: 'ops.slotMinutes', label: 'طول الفترة بالدقائق', type: 'select', options: ['5', '10', '15', '20', '30'] },
      { path: 'ops.deliveryFee', label: 'رسوم التوصيل', type: 'number', min: 0, max: 1000 },
      { path: 'secrets.pin', label: 'رمز PIN للإعدادات (4 إلى 6 أرقام، اختياري)', type: 'password', pin: true }
    ] },
    { id: 'ai', title: 'الذكاء الاصطناعي والخرائط (اختياري)', fields: [
      { path: 'secrets.geminiKey', label: 'Gemini API key', type: 'password' },
      { path: 'secrets.mapsKey', label: 'Google Maps API key', type: 'password' }
    ] },
    { id: 'finish', title: 'مراجعة وحفظ', finish: true }
  ];

  var CSS =
    '.tpl-ov{position:fixed;inset:0;background:rgba(15,23,42,.6);z-index:999999;display:flex;align-items:center;justify-content:center;padding:12px;font-family:system-ui,Tahoma,sans-serif}' +
    '.tpl-box{background:#fff;color:#111;width:min(520px,100%);max-height:92vh;overflow:auto;border-radius:16px;padding:18px;box-shadow:0 20px 60px rgba(0,0,0,.35);box-sizing:border-box}' +
    '.tpl-top{display:flex;justify-content:space-between;align-items:center;font-size:16px}' +
    '.tpl-x{border:0;background:#eee;border-radius:8px;width:34px;height:34px;cursor:pointer;font-size:16px}' +
    '.tpl-prog{display:flex;gap:6px;margin:12px 0}' +
    '.tpl-dot{flex:1;height:6px;border-radius:4px;background:#e5e7eb}' +
    '.tpl-dot.on{background:#c62828}' +
    '.tpl-box h3{margin:6px 0 12px;font-size:18px}' +
    '.tpl-f{display:block;margin-bottom:10px}' +
    '.tpl-f>span{display:block;font-size:13px;color:#374151;margin-bottom:4px}' +
    '.tpl-f input,.tpl-f select{width:100%;box-sizing:border-box;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:15px;background:#fff;color:#111}' +
    '.tpl-chk{display:flex;align-items:center;gap:10px}.tpl-chk>span{margin:0!important;font-size:15px!important}.tpl-chk input{width:22px!important;height:22px;flex:none}' +
    '.tpl-err{color:#b42318;font-size:12px;margin-top:3px}' +
    '.tpl-nav{display:flex;gap:8px;margin-top:14px}' +
    '.tpl-btn{flex:1;padding:12px;border:1px solid #cbd5e1;background:#f8fafc;color:#111;border-radius:12px;font-size:15px;cursor:pointer;margin-top:6px}' +
    '.tpl-btn.tpl-pri{background:#c62828;color:#fff;border-color:#c62828}' +
    '.tpl-btn:disabled{opacity:.6;cursor:wait}' +
    '.tpl-status{font-size:14px;margin:10px 0;padding:8px;border-radius:8px;background:#f1f5f9}' +
    '.tpl-sum{background:#f8fafc;border-radius:10px;padding:10px;font-size:14px;line-height:1.9}';

  function h(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') n.textContent = String(v);
      else if (k.indexOf('on') === 0 && typeof v === 'function') n[k] = v;
      else if (k === 'disabled') n.disabled = !!v;
      else n.setAttribute(k, String(v));
    });
    (kids || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return n;
  }

  function fid(path) { return 'tpl_' + path.replace(/\./g, '_'); }
  function draftOr(p) { return wz.draft[p] !== undefined ? wz.draft[p] : get(p, ''); }

  function isUrl(s) {
    try { var u = new URL(s); return u.protocol === 'https:' || u.protocol === 'http:'; } catch (e) { return false; }
  }

  function collect() {
    var step = STEPS[wz.step];
    if (!step || !step.fields) return;
    step.fields.forEach(function (f) {
      var inp = document.getElementById(fid(f.path));
      if (inp) wz.draft[f.path] = inp.type === 'checkbox' ? inp.checked : inp.value;
    });
  }

  function validateStep(step) {
    var ok = true;
    wz.errors = {};
    step.fields.forEach(function (f) {
      var v = wz.draft[f.path];
      if (f.type === 'checkbox') return;
      v = v == null ? '' : String(v).trim();
      if (f.required && !v) { wz.errors[f.path] = 'هذا الحقل مطلوب'; ok = false; return; }
      if (!v) return;
      if (f.type === 'url' && !isUrl(v)) { wz.errors[f.path] = 'رابط غير صالح'; ok = false; }
      if (f.type === 'color' && !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) { wz.errors[f.path] = 'لون hex مثل #c62828'; ok = false; }
      if (f.type === 'number') {
        var n = Number(v);
        if (!isFinite(n) || n < f.min || n > f.max) { wz.errors[f.path] = 'قيمة بين ' + f.min + ' و ' + f.max; ok = false; }
      }
      if (f.pin && !/^\d{4,6}$/.test(v)) { wz.errors[f.path] = 'PIN يجب أن يكون من 4 إلى 6 أرقام'; ok = false; }
    });
    return ok;
  }

  function renderFields(box, step) {
    step.fields.forEach(function (f) {
      var cur = draftOr(f.path), input;
      if (f.type === 'checkbox') {
        input = h('input', { id: fid(f.path), type: 'checkbox' });
        input.checked = !!cur;
        box.appendChild(h('label', { class: 'tpl-f tpl-chk' }, [input, h('span', { text: f.label })]));
        return;
      }
      if (f.type === 'select') {
        input = h('select', { id: fid(f.path) }, f.options.map(function (o) {
          return h('option', { value: o, text: o });
        }));
        input.value = String(cur);
      } else {
        var ltr = f.type === 'url' || f.type === 'password' || f.type === 'number' || f.type === 'color';
        input = h('input', {
          id: fid(f.path),
          type: f.type === 'password' ? 'password' : (f.type === 'number' ? 'number' : (f.type === 'url' ? 'url' : 'text')),
          dir: ltr ? 'ltr' : 'rtl',
          autocomplete: 'off',
          min: f.min,
          max: f.max
        });
        input.value = cur == null ? '' : String(cur);
      }
      box.appendChild(h('label', { class: 'tpl-f' }, [
        h('span', { text: f.label }),
        input,
        wz.errors[f.path] ? h('div', { class: 'tpl-err', text: wz.errors[f.path] }) : null
      ]));
    });

    if (step.test) {
      box.appendChild(h('button', {
        class: 'tpl-btn', text: 'اختبار الاتصال',
        onclick: function () {
          collect();
          var u = String(wz.draft['backend.supabaseUrl'] || '').trim();
          var k = String(wz.draft['backend.supabaseAnonKey'] || '').trim();
          wz.status = '⏳ جارٍ الاختبار...';
          render();
          testConnection(u, k).then(function (r) { wz.status = r.message; render(); });
        }
      }));
    }
  }

  /* b38.340: حزمة الفرع الجاهزة (config/tenant.js). من غير أسرار: بدون PIN ولا مفاتيح Gemini/Maps، ومفتاح Supabase لازم يكون anon العام */
  function snapshot() {
    if (!state) load();
    var s = clone(state);
    Object.keys(wz.draft).forEach(function (p) {
      var parts = p.split('.'), def = DEFAULTS, cur = s, i;
      for (i = 0; i < parts.length - 1; i++) {
        def = def[parts[i]]; cur = cur[parts[i]];
        if (!isObj(def) || !isObj(cur)) return;
      }
      var last = parts[parts.length - 1];
      if (!(last in def)) return;
      var v = coerce(wz.draft[p], def[last]);
      if (v !== undefined) cur[last] = v;
    });
    return s;
  }
  function badAnonKey(k) {
    k = String(k || '').trim();
    if (!k) return '';
    if (/^sb_secret_/i.test(k)) return 'المفتاح ده سري (secret). لازم مفتاح anon/publishable العام.';
    var seg = k.split('.');
    if (seg.length === 3) {
      try {
        var pl = JSON.parse(atob(seg[1].replace(/-/g, '+').replace(/_/g, '/')));
        if (pl && pl.role && pl.role !== 'anon') return 'المفتاح ده role=' + pl.role + '. لازم مفتاح anon العام بس (ممنوع service_role).';
      } catch (e) { /* مش JWT معروف: نكمّل */ }
    }
    return '';
  }
  function tenantText(s) {
    var bad = badAnonKey(s.backend && s.backend.supabaseAnonKey);
    if (bad) throw new Error(bad);
    var pack = {
      setupDone: true, rev: 1, enforce: ['ops.tables', 'features'],
      push: { vapidPublicKey: (s.push && s.push.vapidPublicKey) || '' },
      restaurant: s.restaurant, locale: s.locale,
      backend: { supabaseUrl: s.backend.supabaseUrl, supabaseAnonKey: s.backend.supabaseAnonKey },
      ops: s.ops, ui: { themeColor: s.ui.themeColor, colors: s.ui.colors },
      loyalty: s.loyalty, engage: s.engage, voice: { custom: [] }, features: s.features
    };
    return '/* config/tenant.js — حزمة فرع «' + String(pack.restaurant.name || '').replace(/\*\//g, '') + '» (اتولّدت من معالج الإعداد). من غير أسرار: PIN ومفاتيح Gemini/Maps بتتحط من الإعدادات على كل جهاز. */\n' +
      '(function () {\n  var PACK = ' + JSON.stringify(pack, null, 2).replace(/\n/g, '\n  ') + ';\n' +
      '  window.TEMPLATE_TENANT = {\n    push: PACK.push,\n    geo: { outerTownsRe: "", outerMinFee: 0, knownCities: [], addrTownsRe: "" },\n    streetDb: []\n  };\n' +
      '  if (window.TemplateConfig && window.TemplateConfig.seed) window.TemplateConfig.seed(PACK);\n})();\n';
  }
  function downloadTenant() {
    try {
      var txt = tenantText(snapshot());
      var a = h('a', { href: URL.createObjectURL(new Blob([txt], { type: 'text/javascript' })), download: 'tenant.js' });
      document.body.appendChild(a); a.click(); a.remove();
      wz.status = '✅ اتنزّل tenant.js. حطّه في config/tenant.js في نسخة الفرع، واللوجو في config/brand/logo.png والأيقونة في config/brand/favicon.png.';
    } catch (e) { wz.status = '❌ ' + errText(e); }
    render();
  }

  function renderFinish(box) {
    var rows = [
      ['المطعم', draftOr('restaurant.name') || '—'],
      ['العملة', draftOr('locale.currency')],
      ['الطاولات', draftOr('ops.tables')],
      ['سعة الفرن / فترة', draftOr('ops.ovenPerSlot')],
      ['السحابة', draftOr('backend.supabaseUrl') ? 'متصل (مزامنة سحابية)' : 'محلي فقط'],
      ['PIN', draftOr('secrets.pin') ? 'مفعّل' : 'غير مفعّل'],
      ['Gemini / Maps', (draftOr('secrets.geminiKey') ? 'Gemini ✔' : 'Gemini ✖') + ' · ' + (draftOr('secrets.mapsKey') ? 'Maps ✔' : 'Maps ✖')]
    ];
    box.appendChild(h('div', { class: 'tpl-sum' }, rows.map(function (r) {
      return h('div', {}, [h('b', { text: r[0] + ': ' }), String(r[1])]);
    })));
    var btn = h('button', { class: 'tpl-btn tpl-pri', text: wz.busy ? 'جارٍ الحفظ...' : 'حفظ وتشغيل', onclick: finishSetup });
    if (wz.busy) btn.disabled = true;
    box.appendChild(btn);
    box.appendChild(h('button', { class: 'tpl-btn', text: '⬇️ تنزيل حزمة الفرع (tenant.js) لنسخة جديدة', onclick: function () { collect(); downloadTenant(); } }));
    if (wz.syncFailed) {
      box.appendChild(h('button', { class: 'tpl-btn', text: 'متابعة بدون مزامنة', onclick: finishReady }));
    }
  }

  function render() {
    var box = document.getElementById('tpl-box');
    if (!box) return;
    var step = STEPS[wz.step];
    box.textContent = '';
    box.appendChild(h('div', { class: 'tpl-top' }, [
      h('strong', { text: 'معالج الإعداد الأولي' }),
      h('button', { class: 'tpl-x', text: '✕', title: 'إغلاق بدون حفظ', onclick: closeWizard })
    ]));
    var bar = h('div', { class: 'tpl-prog' });
    STEPS.forEach(function (s, i) {
      bar.appendChild(h('span', { class: 'tpl-dot' + (i <= wz.step ? ' on' : '') }));
    });
    box.appendChild(bar);
    box.appendChild(h('h3', { text: (wz.step + 1) + ' / ' + STEPS.length + ' — ' + step.title }));
    if (step.finish) renderFinish(box); else renderFields(box, step);
    if (wz.status) box.appendChild(h('p', { class: 'tpl-status', text: wz.status }));
    var nav = h('div', { class: 'tpl-nav' });
    if (wz.step > 0) nav.appendChild(h('button', { class: 'tpl-btn', text: 'السابق', onclick: prev }));
    if (!step.finish) nav.appendChild(h('button', { class: 'tpl-btn tpl-pri', text: 'التالي', onclick: next }));
    box.appendChild(nav);
  }

  function next() {
    collect();
    if (!validateStep(STEPS[wz.step])) { render(); return; }
    wz.step++;
    wz.status = '';
    render();
  }

  function prev() {
    collect();
    wz.step = Math.max(0, wz.step - 1);
    wz.status = '';
    wz.errors = {};
    render();
  }

  function commit() {
    STEPS.forEach(function (s) {
      if (!s.fields) return;
      s.fields.forEach(function (f) {
        var v = wz.draft[f.path];
        if (v !== undefined) set(f.path, v);
      });
    });
  }

  function finishReady() {
    closeWizard();
    emit('tpl:ready', { synced: false });
  }

  function finishSetup() {
    if (wz.busy) return;
    commit();
    set('setupDone', true);
    wz.busy = true;
    wz.syncFailed = false;
    wz.status = '⏳ جارٍ الحفظ...';
    render();
    push().then(function (r) {
      wz.busy = false;
      if (r.ok || r.reason === 'local' || r.reason === 'auth') {
        wz.status = '';
        closeWizard();
        emit('tpl:ready', { synced: !!r.ok });
        return;
      }
      wz.syncFailed = true;
      wz.status = '⚠️ تم الحفظ محلياً لكن المزامنة فشلت: ' + r.error;
      render();
    });
  }

  function injectCss() {
    if (document.getElementById('tpl-css')) return;
    var s = h('style', { id: 'tpl-css' });
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function openWizard() {
    if (PUBLIC) return;
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', openWizard, { once: true });
      return;
    }
    if (wz.open) return;
    if (!state) load();
    wz.open = true;
    wz.step = 0;
    wz.draft = {};
    wz.errors = {};
    wz.status = '';
    wz.busy = false;
    wz.syncFailed = false;
    injectCss();
    document.body.appendChild(h('div', { id: 'tpl-wizard', class: 'tpl-ov', role: 'dialog', 'aria-modal': 'true' }, [
      h('div', { id: 'tpl-box', class: 'tpl-box', dir: 'rtl' })
    ]));
    render();
  }

  function closeWizard() {
    var ov = document.getElementById('tpl-wizard');
    if (ov) ov.remove();
    wz.open = false;
  }

  /* ---------- تعبئة من حزمة المطعم (Tenant Pack): الحقول الفارغة فقط ---------- */
  function fillEmpty(target, src, base) {
    Object.keys(src).forEach(function (k) {
      if (!(k in target)) return;
      var sv = src[k], tv = target[k], path = base ? base + '.' + k : k;
      if (isObj(tv) && isObj(sv)) { fillEmpty(tv, sv, path); return; }
      if (isObj(tv)) return;
      var empty = tv === '' || tv === 0 || tv === null || (Array.isArray(tv) && tv.length === 0);
      if (!empty) return;
      if (OBJ_LISTS[path]) { if (Array.isArray(sv)) target[k] = cleanObjList(sv, OBJ_LISTS[path]); return; }
      var v = coerce(sv, tv);
      if (v !== undefined) target[k] = v;
    });
    return target;
  }

  var SEED = ['restaurant', 'locale', 'ops', 'ui', 'backend', 'loyalty', 'engage', 'features', 'voice', 'push'];

  /* v4: فرض حقول من الحزمة على جهاز الكاشير (وضع app) مرة واحدة لكل pack.rev.
     pack.enforce = ['ops.tables', 'features', 'backend.supabaseUrl', ...] (أقسام SEED بس).
     القيمة لازم تكون موجودة في الحزمة؛ اللي مش موجود بيتساب زي ما هو. */
  function enforce(pack) {
    var list = Array.isArray(pack.enforce) ? pack.enforce : [];
    var rev = pack.rev == null ? '' : String(pack.rev);
    if (!list.length || !rev) return false;
    if (storageGet(REV_KEY) === rev) return false;
    var done = 0;
    list.forEach(function (path) {
      var parts = String(path).split('.');
      if (SEED.indexOf(parts[0]) < 0) return;
      var src = pack, dst = state, def = DEFAULTS;
      for (var i = 0; i < parts.length; i++) {
        var k = parts[i];
        if (!isObj(src) || !(k in src) || !isObj(def) || !(k in def) || !isObj(dst)) return;
        if (i < parts.length - 1) { src = src[k]; dst = dst[k]; def = def[k]; continue; }
        if (isObj(def[k])) { if (isObj(src[k])) { mergeInto(dst[k], src[k], parts.slice(0, i + 1).join('.')); done++; } return; }
        var v = coerce(src[k], def[k]);
        if (v !== undefined) { dst[k] = v; done++; }
      }
    });
    storageSet(REV_KEY, rev);
    return done > 0;
  }

  function seed(pack) {
    if (!state) load();
    if (!isObj(pack)) return false;
    SEED.forEach(function (s) {
      if (!isObj(pack[s]) || !isObj(state[s])) return;
      // public: حزمة الفرع هي المصدر. app: تملا الفاضي بس (ما تكتبش فوق إعدادات الجهاز)
      if (PUBLIC) mergeInto(state[s], pack[s], s); else fillEmpty(state[s], pack[s], s);
    });
    if (!PUBLIC) enforce(pack);
    if (pack.setupDone === true) state.setupDone = true;
    save();
    return true;
  }

  /* ---------- نقطة الدخول ---------- */
  function init(opts) {
    opts = opts || {};
    load();
    if (opts.autoPull && get('backend.supabaseUrl', '')) pull();
    if (opts.autoWizard && !get('setupDone', false)) openWizard();
    return state;
  }

  /* ---------- v3: أدوات للصفحات ---------- */
  function feature(name) { return get('features.' + name, true) !== false; }

  function fmt(t, o) {
    return String(t == null ? '' : t).replace(/\{(\w+)\}/g, function (m, k) {
      return o && o[k] != null ? String(o[k]) : m;
    });
  }

  function brand(fb) {
    var n = String(get('restaurant.name', '') || '').trim();
    return n || (fb == null ? '' : fb);
  }

  // عميل Supabase من الإعدادات؛ لو ناقصة بيرجّع بديل آمن بيرد {data:null,error:NO_BACKEND}
  var sbClient = null;
  function stubClient() {
    var res = { data: null, error: { message: 'NO_BACKEND', code: 'NO_BACKEND' } };
    var stub;
    var handler = {
      get: function (t, p) {
        if (typeof p === 'symbol') return undefined;
        if (p === 'then') return function (ok, ko) { return Promise.resolve(res).then(ok, ko); };
        if (p === 'catch') return function () { return Promise.resolve(res); };
        if (p === 'finally') return function (f) { return Promise.resolve(res).finally(f); };
        return stub;
      },
      apply: function () { return stub; }
    };
    stub = new Proxy(function () {}, handler);
    return stub;
  }
  function supabase() {
    if (sbClient) return sbClient;
    var url = String(get('backend.supabaseUrl', '') || '').trim();
    var key = String(get('backend.supabaseAnonKey', '') || '').trim();
    var lib = global.supabase;
    if (url && key && lib && typeof lib.createClient === 'function') {
      try { sbClient = lib.createClient(url, key); return sbClient; }
      catch (e) { console.warn('[TemplateConfig] createClient:', errText(e)); }
    } else {
      console.warn('[TemplateConfig] Supabase ' + (url && key ? 'library not loaded' : 'not configured (config/tenant.js)'));
    }
    sbClient = stubClient();
    return sbClient;
  }

  // ربط HTML ثابت: data-tpl (نص)، data-tpl-src (صورة، تتخفى لو فاضي)، data-tpl-alt
  function bind(root) {
    if (typeof document === 'undefined') return;
    root = root || document;
    var q = function (s) { return root.querySelectorAll ? root.querySelectorAll(s) : []; };
    Array.prototype.forEach.call(q('[data-tpl]'), function (el) {
      var v = get(el.getAttribute('data-tpl'), '');
      if (v !== '' && v != null) el.textContent = String(v);
    });
    Array.prototype.forEach.call(q('[data-tpl-src]'), function (el) {
      var v = String(get(el.getAttribute('data-tpl-src'), '') || '');
      if (v) el.setAttribute('src', v); else if (!el.getAttribute('src')) el.style.display = 'none';
    });
    Array.prototype.forEach.call(q('[data-tpl-alt]'), function (el) {
      var v = get(el.getAttribute('data-tpl-alt'), '');
      if (v) el.setAttribute('alt', String(v));
    });
  }

  // العنوان ولون الشريط ومتغيرات CSS (لو فاضية ما بيتغيّرش حاجة)
  function applyBranding(opts) {
    if (typeof document === 'undefined') return;
    opts = opts || {};
    var n = brand('');
    if (opts.title) document.title = n ? opts.title + ' · ' + n : opts.title;
    var tc = String(get('ui.themeColor', '') || '');
    if (tc) {
      var m = document.querySelector('meta[name="theme-color"]');
      if (m) m.setAttribute('content', tc);
    }
    var fav = String(get('restaurant.faviconUrl', '') || ''), logo = String(get('restaurant.logoUrl', '') || '');
    if (fav) { var li = document.querySelector('link[rel="icon"]'); if (li) li.setAttribute('href', fav); }
    if (logo) { var la = document.querySelector('link[rel="apple-touch-icon"]'); if (la) la.setAttribute('href', logo); }
    var vars = opts.cssVars || {}, root = document.documentElement;
    Object.keys(vars).forEach(function (cssVar) {
      var v = String(get(vars[cssVar], '') || '');
      if (v) root.style.setProperty(cssVar, v);
    });
    var run = function () { bind(document); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
    else run();
  }

  global.TemplateConfig = {
    version: 4,
    mode: MODE,
    feature: feature,
    fmt: fmt,
    brand: brand,
    supabase: supabase,
    bind: bind,
    applyBranding: applyBranding,
    init: init,
    load: load,
    get: get,
    set: set,
    all: all,
    isSetup: function () { return !!get('setupDone', false); },
    tenantRev: function () { return PUBLIC ? '' : (storageGet(REV_KEY) || ''); },
    openWizard: openWizard,
    closeWizard: closeWizard,
    pull: pull,
    push: push,
    testConnection: testConnection,
    exportJSON: exportJSON,
    tenantText: function () { if (!state) load(); return tenantText(wz.open ? snapshot() : clone(state)); },
    importJSON: importJSON,
    seed: seed,
    setList: setList,
    setAuthProvider: setAuthProvider,
    sync: sync,
    syncPending: isPending,
    onChange: function (fn) { global.addEventListener('tpl:change', fn); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
