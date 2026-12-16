
/* ---- ops-engine.js (inlined) ---- */
/* =========================================================
 * ops-engine.js — المرحلة 4
 * طبقة تشغيل فوق الشاشات الحالية (بدون إعادة كتابة أي دالة):
 *  - فلترة الطلبات المفتوحة: الكل / توصيل / استلام / طاولة
 *  - ترتيب: الافتراضي (كما كان) / حسب الموعد / حسب اسم الشارع
 *  - خريطة الطاولات: مشغولة (طلب مفتوح) أو متاحة، والنقر على المشغولة يفتح طلبها
 *  - قفل الحجز المزدوج: يمنع حفظ طلب جديد على طاولة مشغولة (إلا بوضع التعديل)
 * الدوال الأصلية تُستبدل بمغلِّفات (wrappers) تستدعي الأصل، فلا يتغير السلوك الافتراضي.
 * ========================================================= */
(function (global) {
  'use strict';
  if (global.OpsEngine) return;
  var doc = global.document;

  var OPS = { filter: 'all', sort: 'default', rendering: false, inited: false };
  var FILTERS = { all: null, delivery: 'Consegna', pickup: 'Asporto', table: 'Tavolo' };
  var SORTS = ['default', 'due', 'street'];
  var CLOSED = ['Completato', 'Annullato'];
  var FL = [['all', 'Tutti'], ['delivery', '🛵 Consegna'], ['pickup', '🛍️ Asporto'], ['table', '🍽️ Tavolo']];
  var SL = [['default', 'Standard'], ['due', '⏰ Orario'], ['street', '🛣️ Via']];

  function cfg(p, fb) { return global.TemplateConfig ? global.TemplateConfig.get(p, fb) : fb; }
  function allOrders() { return (typeof orders !== 'undefined' && Array.isArray(orders)) ? orders : []; }
  function itemsOf(o) {
    return (typeof itemsByOrder !== 'undefined' && itemsByOrder && typeof itemsByOrder.get === 'function') ? (itemsByOrder.get(o.id) || []) : [];
  }
  function statusOf(o) { return typeof normStatus === 'function' ? normStatus(o.status) : o.status; }
  function isOpen(o) { return CLOSED.indexOf(statusOf(o)) < 0; }
  function timeOf(o) {
    try { return (typeof splitTimeAndNotes === 'function' && splitTimeAndNotes(o.notes).time) || ''; } catch (e) { return ''; }
  }
  function cartSize() { return (typeof cart !== 'undefined' && cart && cart.size) ? cart.size : 0; }

  /* ---------- منطق الفرز والفلترة (نقي، قابل للاختبار) ---------- */
  function streetOf(o) {
    var a = String(o.address || '').split(',')[0].trim().toLowerCase().replace(/\s+/g, ' ');
    a = a.replace(/\s+\d+[a-z]?$/, '');
    return a || '~';
  }
  function dueKey(o) {
    var t = timeOf(o);
    return /^\d{1,2}:\d{2}$/.test(t) ? (t.length === 4 ? '0' + t : t) : '99:99';
  }
  function cmpDue(a, b) {
    var ka = dueKey(a), kb = dueKey(b);
    if (ka !== kb) return ka < kb ? -1 : 1;
    var ca = String(a.created_at || ''), cb = String(b.created_at || '');
    return ca === cb ? 0 : (ca < cb ? -1 : 1);
  }
  function cmpStreet(a, b) {
    var sa = streetOf(a), sb = streetOf(b);
    if (sa !== sb) {
      if (sa === '~') return 1;
      if (sb === '~') return -1;
      return sa < sb ? -1 : 1;
    }
    return cmpDue(a, b);
  }
  function passFilter(o) {
    var want = FILTERS[OPS.filter];
    return !want || o.order_type === want;
  }

  /* ---------- المغلِّفات ---------- */
  function wrapSort() {
    var orig = global.sortOpenOrdersList;
    if (typeof orig !== 'function' || orig.__ops) return;
    var wrapped = function (list) {
      if (!OPS.rendering) return orig.apply(this, arguments); // الاستدعاءات الأخرى تبقى كما هي
      var arr = (list || []).filter(passFilter);
      if (OPS.sort === 'street') return arr.slice().sort(cmpStreet);
      if (OPS.sort === 'due') return arr.slice().sort(cmpDue);
      return orig.call(this, arr);
    };
    wrapped.__ops = true;
    global.sortOpenOrdersList = wrapped;
  }

  function wrapRender() {
    var orig = global.renderOrders;
    if (typeof orig !== 'function' || orig.__ops) return;
    var wrapped = function () {
      OPS.rendering = true;
      try { return orig.apply(this, arguments); }
      finally { OPS.rendering = false; renderChips(); renderTableMap(); }
    };
    wrapped.__ops = true;
    global.renderOrders = wrapped;
  }

  /* ---------- قفل الحجز المزدوج ---------- */
  function occupiedTables() {
    var map = {};
    allOrders().forEach(function (o) {
      if (o.order_type !== 'Tavolo' || !isOpen(o)) return;
      var t = String(o.table_no || '').trim();
      if (t) map[t] = o;
    });
    return map;
  }
  function isEditing() {
    var b = doc && doc.getElementById('editingOrderBanner');
    if (b && !b.classList.contains('hidden')) return true;
    return typeof editingOrderId !== 'undefined' && !!editingOrderId;
  }
  function saveBlockReason() {
    var type = doc.getElementById('type'), tn = doc.getElementById('tableNo');
    if (!type || type.value !== 'Tavolo' || isEditing()) return null;
    var t = tn ? String(tn.value || '').trim() : '';
    if (!t) return null;
    return occupiedTables()[t]
      ? '⛔ الطاولة #' + t + ' مشغولة بطلب مفتوح. افتحها من الخريطة لإضافة أصناف أو إغلاق حسابها.'
      : null;
  }
  function wrapSave() {
    if (OPS.saveLayer) return;
    if (typeof global.bpAddSaveLayer !== 'function') { console.error('[bp] bpAddSaveLayer mancante: blocco tavolo occupato non attivo'); return; }
    OPS.saveLayer = true;
    global.bpAddSaveLayer(80, function (next) {
      var reason = saveBlockReason();
      if (reason) { global.alert(reason); return; }
      return next();
    });
  }

  /* ---------- شريط الفلترة والترتيب ---------- */
  function setFilter(f) {
    if (!Object.prototype.hasOwnProperty.call(FILTERS, f)) return false;
    OPS.filter = f;
    if (typeof global.renderOrders === 'function') global.renderOrders();
    return true;
  }
  function setSort(s) {
    if (SORTS.indexOf(s) < 0) return false;
    OPS.sort = s;
    if (typeof global.renderOrders === 'function') global.renderOrders();
    return true;
  }
  function chipButton(label, active, onclick) {
    var b = doc.createElement('button');
    b.type = 'button';
    b.className = 'ops-chip' + (active ? ' on' : '');
    b.textContent = label;
    b.onclick = onclick;
    return b;
  }
  function renderChips() {
    var anchor = doc && doc.getElementById('openOrders');
    if (!anchor || !anchor.parentNode) return;
    var bar = doc.getElementById('opsChips');
    if (!bar) {
      bar = doc.createElement('div');
      bar.id = 'opsChips';
      bar.className = 'ops-chips';
      anchor.parentNode.insertBefore(bar, anchor);
    }
    bar.textContent = '';
    FL.forEach(function (f) { bar.appendChild(chipButton(f[1], OPS.filter === f[0], function () { setFilter(f[0]); })); });
    SL.forEach(function (s) { bar.appendChild(chipButton(s[1], OPS.sort === s[0], function () { setSort(s[0]); })); });
  }

  /* ---------- خريطة الطاولات ---------- */
  function tableCount() {
    var n = Number(cfg('ops.tables', 10));
    n = (n >= 1 && n <= 99) ? Math.floor(n) : 10;
    /* b38: طاولة مفتوحة برقم أكبر من الإعداد (مثلاً من QR صفحة الطلب) تفضل ظاهرة */
    try { Object.keys(occupiedTables()).forEach(function (k) { var t = parseInt(k, 10); if (t > n && t <= 99) n = t; }); } catch (e) {}
    return n;
  }
  function onTable(t, o) {
    var input = doc.getElementById('tableNo');
    if (o) {
      if (cartSize() > 0 && !global.confirm('يوجد طلب جديد غير محفوظ، فتح طاولة #' + t + ' سيستبدله. متابعة؟')) return;
      if (typeof global.startEditOrder === 'function') global.startEditOrder(o);
      return;
    }
    if (input) {
      input.value = String(t);
      input.dispatchEvent(new global.Event('input', { bubbles: true }));
    }
  }
  function renderTableMap() {
    var sel = doc && doc.getElementById('tableSelector');
    if (!sel) return;
    var box = doc.getElementById('opsTableMap');
    if (!box) {
      box = doc.createElement('div');
      box.id = 'opsTableMap';
      box.className = 'ops-tmap';
      sel.appendChild(box);
    }
    var show = sel.style.display === 'block';
    box.style.display = show ? 'grid' : 'none';
    box.textContent = '';
    if (!show) return;
    var occ = occupiedTables(), n = tableCount(), now = Date.now();
    for (var t = 1; t <= n; t++) {
      var o = occ[String(t)];
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'ops-tbl ' + (o ? 'occ' : 'free');
      if (o) {
        var mins = Math.max(0, Math.round((now - new Date(o.created_at).getTime()) / 60000));
        b.textContent = '#' + t + ' · ' + itemsOf(o).length + ' · ' + mins + "'";
      } else {
        b.textContent = '#' + t;
      }
      b.onclick = (function (tt, oo) { return function () { onTable(tt, oo); }; })(t, o);
      box.appendChild(b);
    }
  }

  /* ---------- التشغيل ---------- */
  var CSS_ID = 'ops-engine-css';
  var CSS = [
    '.ops-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}',
    '.ops-chip{border:1px solid #cbd5e1;background:#f8fafc;color:#1f2937;border-radius:999px;padding:6px 12px;font-size:13px;font-weight:700;cursor:pointer}',
    '.ops-chip.on{background:#c62828;border-color:#c62828;color:#fff}',
    '.ops-tmap{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:6px;margin-top:8px}',
    '.ops-tbl{border-radius:12px;padding:10px 4px;font-weight:800;font-size:13px;border:1px solid #cbd5e1;cursor:pointer}',
    '.ops-tbl.free{background:#ecfdf3;border-color:#86efac;color:#166534}',
    '.ops-tbl.occ{background:#fef2f2;border-color:#fca5a5;color:#991b1b}'
  ].join('\n');

  function injectCss() {
    if (doc.getElementById(CSS_ID)) return;
    var s = doc.createElement('style');
    s.id = CSS_ID;
    s.textContent = CSS;
    doc.head.appendChild(s);
  }

  function init() {
    if (OPS.inited || !doc || !doc.documentElement) return;
    OPS.inited = true;
    injectCss();
    wrapSort();
    wrapRender();
    wrapSave();
    doc.addEventListener('change', function (e) { if (e.target && e.target.id === 'type') renderTableMap(); });
    doc.addEventListener('input', function (e) { if (e.target && e.target.id === 'tableNo') renderTableMap(); });
    renderChips();
    renderTableMap();
  }

  global.OpsEngine = {
    init: init,
    setFilter: setFilter,
    setSort: setSort,
    status: function () {
      return { filter: OPS.filter, sort: OPS.sort, occupied: Object.keys(occupiedTables()) };
    },
    _t: { streetOf: streetOf, cmpStreet: cmpStreet, cmpDue: cmpDue, passFilter: passFilter,
          occupiedTables: occupiedTables, saveBlockReason: saveBlockReason, tableCount: tableCount }
  };

  if (doc && doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);

