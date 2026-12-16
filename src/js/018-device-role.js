
/* ---- device-role.js (inlined) ---- */
/* =========================================================
 * device-role.js — دور الجهاز (طابعة / متابعة)
 *  - جهاز "طابعة": الطباعة التلقائية حسب زر الشريط العلوي (السلوك الافتراضي).
 *  - جهاز "متابعة": الطباعة التلقائية مقفولة دائماً، ويظل متاحاً له الطباعة اليدوية.
 * الدور محفوظ على هذا الجهاز فقط (localStorage) ولا يُزامَن مع السحابة.
 * المصدر الوحيد للطباعة التلقائية هو الإعداد bp_auto_print، فنضبطه على '0' لجهاز المتابعة.
 * ========================================================= */
(function (global) {
  'use strict';
  if (global.DeviceRole) return;
  var doc = global.document;
  var ROLE_KEY = 'bp_device_role';
  var AUTO_KEY = 'bp_auto_print';
  var ROLES = {
    printer: 'طابعة: يطبع تلقائياً',
    view: 'متابعة: بدون طباعة تلقائية'
  };

  function storage() { try { return global.localStorage; } catch (e) { return null; } }

  function get() {
    var s = storage(), r = s ? s.getItem(ROLE_KEY) : null;
    return ROLES[r] ? r : 'printer';
  }

  function enforce() {
    if (get() !== 'view') return;
    var s = storage();
    if (s && s.getItem(AUTO_KEY) !== '0') s.setItem(AUTO_KEY, '0');
    syncButton();
  }

  function toast(msg) {
    if (typeof global.ssToast === 'function') { try { global.ssToast(msg); return; } catch (e) { /* fall through */ } }
    if (typeof global.alert === 'function') global.alert(msg);
  }

  function syncButton() {
    var b = doc && doc.getElementById('autoPrintToggleBtn');
    if (!b) return;
    b.title = get() === 'view' ? 'الطباعة التلقائية متوقفة على جهاز المتابعة' : 'Stampa automatica';
  }

  function set(role) {
    if (!ROLES[role]) return false;
    var s = storage();
    if (!s) return false;
    s.setItem(ROLE_KEY, role);
    enforce();
    syncButton();
    return true;
  }

  // يمنع تشغيل زر الطباعة التلقائية من جهاز المتابعة قبل أن يصل الحدث للزر
  function guardClick(e) {
    if (get() !== 'view') return;
    var t = e.target;
    var btn = t && t.closest ? t.closest('#autoPrintToggleBtn') : null;
    if (!btn) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    toast('هذا الجهاز للمتابعة فقط. الطباعة التلقائية تعمل من جهاز الطابعة.');
  }

  function card() {
    var box = doc.createElement('div');
    box.id = 'bpDeviceRoleCard';
    box.className = 'bp-set-card';
    var h3 = doc.createElement('h3');
    h3.textContent = '🖥️ دور هذا الجهاز';
    box.appendChild(h3);
    var note = doc.createElement('p');
    note.textContent = 'اختر "طابعة" على الجهاز المتصل بالطابعة فقط. الأجهزة الأخرى اختر لها "متابعة" حتى لا تطبع الفواتير مرتين أو تُطبع في جهاز بلا طابعة.';
    box.appendChild(note);
    var sel = doc.createElement('select');
    Object.keys(ROLES).forEach(function (k) {
      var o = doc.createElement('option');
      o.value = k;
      o.textContent = ROLES[k];
      sel.appendChild(o);
    });
    sel.value = get();
    sel.onchange = function () { set(sel.value); status.textContent = '✅ تم حفظ دور الجهاز'; };
    var row = doc.createElement('label');
    row.className = 'bp-set-row';
    var span = doc.createElement('span');
    span.textContent = 'دور هذا الجهاز';
    row.appendChild(span);
    row.appendChild(sel);
    box.appendChild(row);
    var status = doc.createElement('div');
    status.className = 'bp-set-status';
    box.appendChild(status);
    return box;
  }

  var mounted = false;
  function mount() {
    if (mounted || !doc) return;
    var tab = doc.getElementById('settingsTab');
    if (!tab || doc.getElementById('bpDeviceRoleCard')) return;
    mounted = true;
    var grid = tab.querySelector('.bp-set-grid') || tab;
    grid.appendChild(card());
  }

  var inited = false;
  function init() {
    if (inited || !doc || !doc.documentElement) return;
    inited = true;
    doc.addEventListener('click', guardClick, true);
    enforce();
    syncButton();
    mount();
    global.setInterval(function () { enforce(); mount(); }, 3000);
  }

  global.DeviceRole = {
    init: init,
    get: get,
    set: set,
    _t: { ROLES: ROLES, ROLE_KEY: ROLE_KEY, AUTO_KEY: AUTO_KEY, enforce: enforce }
  };

  if (doc && doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);

