
/* ---- ui-engine.js (inlined) ---- */
/* =========================================================
 * ui-engine.js — المرحلة 3
 * محرك واجهة الكمبيوتر والتابلت:
 *  - أحجام البلاطات (compact / standard / large) من TemplateConfig.ui.tileSize
 *  - تخطيط 3 أعمدة على الشاشات ≥1400px (منيو | تحكم | سلة) بنقل العقد نفسها
 *    دون استنساخ، فتبقى كل المعالجات الحالية تعمل. لا يعمل في وضع pos64.
 *  - ردّ فعل اللمس (وميض + اهتزاز) على البلاطات
 *  - اختصارات الكيبورد: F1 بحث، Alt+C العميل، F3 الوقت، F4 نوع الطلب، F8 حفظ
 *    (F2 و F9 و Ctrl+Enter تبقى لمعالجاتها الحالية)
 * عند القيم الافتراضية لا يتغير شيء في الشاشة إلا التخطيط الجانبي على الشاشات العريضة.
 * ========================================================= */
(function (global) {
  'use strict';
  if (global.UIEngine) return;
  var doc = global.document;

  var TILE = {
    compact:  { min: '56px', font: '12px', cols: 7 },
    standard: { min: '72px', font: '14px', cols: 6 },
    large:    { min: '96px', font: '16px', cols: 5 }
  };
  var WIDE_QUERY = '(min-width: 1400px)';

  var CSS = [
    '.bp-hit{animation:bp-hit .32s ease-out}',
    '@keyframes bp-hit{0%{transform:scale(.93);box-shadow:0 0 0 0 rgba(22,163,74,.7)}60%{transform:scale(1.03);box-shadow:0 0 0 10px rgba(22,163,74,0)}100%{transform:none;box-shadow:none}}',
    'html.bp-tile-compact .pk-tile,html.bp-tile-compact #bpmGrid .bpm-tile{min-height:var(--bp-tile-min)}',
    'html.bp-tile-large .pk-tile,html.bp-tile-large #bpmGrid .bpm-tile{min-height:var(--bp-tile-min);font-size:var(--bp-tile-font)}',
    '@media (min-width:1400px){',
    'html.bp-3col #newTab>.grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}',
    'html.bp-3col #newTab>.grid>section.panel:nth-child(2){display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:14px;align-items:start;max-height:none!important;overflow:visible!important}',
    'html.bp-3col .bp-col-cart{position:sticky;top:calc(var(--bp-hdr,60px) + 14px);min-width:0}',
    'html.bp-3col .bp-col-mid{min-width:0}',
    'html.bp-3col #bpmGrid{grid-template-columns:repeat(var(--bp-cols,6),minmax(0,1fr))!important}',
    '}',
    '@media (prefers-reduced-motion:reduce){.bp-hit{animation:none}}'
  ].join('\n');

  function cfg(path, fb) {
    var c = global.TemplateConfig;
    return c ? c.get(path, fb) : fb;
  }
  function byId(id) { return doc.getElementById(id); }
  function q(sel) { return doc.querySelector(sel); }
  function html() { return doc.documentElement; }
  function isPos64() { return html().classList.contains('pos64'); }
  function isWide() {
    if (global.matchMedia) return global.matchMedia(WIDE_QUERY).matches;
    return (global.innerWidth || 0) >= 1400;
  }

  function injectCss() {
    if (byId('bp-ui-engine-css')) return;
    var s = doc.createElement('style');
    s.id = 'bp-ui-engine-css';
    s.textContent = CSS;
    doc.head.appendChild(s);
  }

  /* ---------- أحجام البلاطات ---------- */
  function applyTiles() {
    var size = cfg('ui.tileSize', 'standard');
    if (!TILE[size]) size = 'standard';
    var h = html();
    Object.keys(TILE).forEach(function (s) {
      var on = s === size;
      if (h.classList.contains('bp-tile-' + s) !== on) h.classList.toggle('bp-tile-' + s, on);
    });
    h.style.setProperty('--bp-tile-min', TILE[size].min);
    h.style.setProperty('--bp-tile-font', TILE[size].font);
    h.style.setProperty('--bp-cols', String(TILE[size].cols));
  }

  /* ---------- التخطيط ثلاثي الأعمدة (نقل العقد دون استنساخ) ---------- */
  var split = null; // { p2, kids, mid, cartCol }

  function splitPanel() {
    if (split) return true;
    var p2 = q('#newTab > .grid > section.panel:nth-child(2)');
    var cart = byId('cart'), save = byId('saveOrder');
    if (!p2 || !cart || !save || !p2.contains(cart) || !p2.contains(save)) return false;
    var kids = Array.prototype.slice.call(p2.children);
    var idx = -1;
    for (var i = 0; i < kids.length; i++) {
      if (kids[i] === cart || kids[i].contains(cart)) { idx = i; break; }
    }
    if (idx < 1) return false;
    var mid = doc.createElement('div'); mid.className = 'bp-col-mid';
    var cartCol = doc.createElement('div'); cartCol.className = 'bp-col-cart';
    kids.forEach(function (k, n) { (n < idx ? mid : cartCol).appendChild(k); });
    p2.appendChild(mid);
    p2.appendChild(cartCol);
    if (!cartCol.contains(save)) {
      // أمان: إن لم يقع زر الحفظ داخل عمود السلة نتراجع فوراً
      kids.forEach(function (k) { p2.appendChild(k); });
      mid.remove(); cartCol.remove();
      return false;
    }
    split = { p2: p2, kids: kids, mid: mid, cartCol: cartCol };
    return true;
  }

  function unsplitPanel() {
    if (!split) return;
    split.kids.forEach(function (k) { split.p2.appendChild(k); });
    split.mid.remove();
    split.cartCol.remove();
    split = null;
  }

  function applyLayout() {
    var want = !!cfg('ui.threeColumnDesktop', true) && isWide() && !isPos64();
    var h = html();
    if (want && splitPanel()) {
      if (!h.classList.contains('bp-3col')) h.classList.add('bp-3col');
    } else {
      unsplitPanel();
      if (h.classList.contains('bp-3col')) h.classList.remove('bp-3col');
    }
  }

  /* ---------- ردّ فعل اللمس ---------- */
  function onPointerDown(e) {
    var t = e.target && e.target.closest ? e.target.closest('.bpm-tile, .pk-tile') : null;
    if (!t) return;
    t.classList.remove('bp-hit');
    void t.offsetWidth; // إعادة تشغيل الحركة
    t.classList.add('bp-hit');
    if (global.navigator && typeof global.navigator.vibrate === 'function') global.navigator.vibrate(10);
  }
  function onAnimEnd(e) {
    if (e.target && e.target.classList) e.target.classList.remove('bp-hit');
  }

  /* ---------- اختصارات الكيبورد ---------- */
  function focusId(id) {
    var el = byId(id);
    if (!el) return false;
    el.focus();
    if (el.tagName === 'INPUT' && typeof el.select === 'function') el.select();
    return true;
  }

  function cycleType() {
    var sel = byId('type');
    if (!sel || !sel.options || !sel.options.length) return false;
    sel.selectedIndex = (sel.selectedIndex + 1) % sel.options.length;
    sel.dispatchEvent(new global.Event('change', { bubbles: true }));
    return true;
  }

  function onKey(e) {
    if (!cfg('ui.keyboardShortcuts', true)) return;
    var nt = byId('newTab');
    if (!nt || nt.classList.contains('hidden')) return;
    var k = e.key, handled = false;
    if (k === 'F1') handled = focusId('ddQuickFilterInput');
    else if (e.altKey && (e.code === 'KeyC' || k === 'c' || k === 'C')) handled = focusId('customer');
    else if (k === 'F3') handled = focusId('deliveryHour');
    else if (k === 'F4') handled = cycleType();
    else if (k === 'F8') {
      var s = byId('saveOrder');
      if (s && !s.disabled) { s.click(); handled = true; }
    }
    if (handled) e.preventDefault();
  }

  /* ---------- الواجهة العامة ---------- */
  function apply() { applyTiles(); applyLayout(); }

  function set(key, value) {
    var c = global.TemplateConfig;
    if (!c) return false;
    if (key === 'tileSize' && !TILE[value]) return false;
    var ok = c.set('ui.' + key, value);
    apply();
    return ok;
  }

  var inited = false;
  function init() {
    if (inited || !doc || !doc.documentElement) return;
    inited = true;
    injectCss();
    apply();
    doc.addEventListener('pointerdown', onPointerDown, { passive: true });
    doc.addEventListener('animationend', onAnimEnd);
    doc.addEventListener('keydown', onKey);
    global.addEventListener('tpl:change', apply);
    if (global.matchMedia) {
      var mq = global.matchMedia(WIDE_QUERY);
      if (mq && mq.addEventListener) mq.addEventListener('change', applyLayout);
    }
    var timer = null;
    global.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(applyLayout, 150);
    });
    if (global.MutationObserver) {
      new global.MutationObserver(applyLayout).observe(html(), { attributes: true, attributeFilter: ['class'] });
    }
  }

  global.UIEngine = {
    init: init,
    apply: apply,
    set: set,
    get: function (k) { return cfg('ui.' + k); },
    status: function () {
      return {
        tileSize: cfg('ui.tileSize', 'standard'),
        threeCol: html().classList.contains('bp-3col'),
        shortcuts: !!cfg('ui.keyboardShortcuts', true)
      };
    }
  };

  /* b38.146 (خطوة 5): مقاس البلاطات (كلاس + متغيرات على <html>) بيتطبّق فوراً من الإعدادات المحفوظة، مش عند DOMContentLoaded.
     applyLayout (اللي بينقل عناصر) لسه بيستنى init. رجوع: bp_early_ui='0'. */
  var early = true; try { early = global.localStorage.getItem('bp_early_ui') !== '0'; } catch (e) {}
  if (early && doc && doc.readyState === 'loading') { try { injectCss(); applyTiles(); } catch (e) {} }
  if (doc && doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);

