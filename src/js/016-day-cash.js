
/* ---- day-cash.js (inlined) ---- */
/* =========================================================
 * day-cash.js — المرحلة 5: تقفيل الدرج اليومي
 * الرصيد المتوقع = الرصيد الافتتاحي + مبيعات نقدية − المصروفات
 * الفرق = النقد المعدود − المتوقع  (موجب = زيادة، سالب = عجز)
 * البيانات محلية لكل تاريخ (localStorage)، ولا تُرسل إلى السحابة.
 * ========================================================= */
(function (global) {
  'use strict';
  if (global.DayCash) return;
  var KEY = 'bp_daycash_v1';

  function read() {
    try { return JSON.parse(global.localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function write(all) {
    try { global.localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* ignore */ }
  }
  function blank() { return { opening: 0, cashSales: 0, expenses: [], counted: null }; }
  function money(v) { return Math.round(Number(v) * 100) / 100; }
  function parseAmount(v) {
    if (v === '' || v === null || v === undefined) return NaN;
    var n = money(v);
    return isFinite(n) && n >= 0 ? n : NaN;
  }
  function update(date, fn) {
    var all = read();
    var d = all[date] || blank();
    fn(d);
    all[date] = d;
    write(all);
    return d;
  }

  function get(date) {
    var d = read()[date];
    return d ? JSON.parse(JSON.stringify(d)) : blank();
  }

  function setOpening(date, v) {
    var n = parseAmount(v); if (isNaN(n)) return false;
    update(date, function (d) { d.opening = n; });
    return true;
  }
  function setCashSales(date, v) {
    var n = parseAmount(v); if (isNaN(n)) return false;
    update(date, function (d) { d.cashSales = n; });
    return true;
  }
  function setCounted(date, v) {
    if (v === '' || v === null || v === undefined) {
      update(date, function (d) { d.counted = null; });
      return true;
    }
    var n = parseAmount(v); if (isNaN(n)) return false;
    update(date, function (d) { d.counted = n; });
    return true;
  }
  function addExpense(date, label, amount) {
    var text = String(label || '').trim().slice(0, 80);
    var n = parseAmount(amount);
    if (!text || isNaN(n) || n <= 0) return false;
    update(date, function (d) {
      d.expenses.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        label: text, amount: n, ts: new Date().toISOString()
      });
    });
    return true;
  }
  function removeExpense(date, id) {
    update(date, function (d) { d.expenses = d.expenses.filter(function (e) { return e.id !== id; }); });
    return true;
  }

  function summary(date) {
    var d = get(date);
    var spent = money(d.expenses.reduce(function (s, e) { return s + e.amount; }, 0));
    var expected = money(d.opening + d.cashSales - spent);
    return {
      date: date,
      opening: d.opening,
      cashSales: d.cashSales,
      expenses: spent,
      expected: expected,
      counted: d.counted,
      difference: d.counted === null ? null : money(d.counted - expected)
    };
  }

  global.DayCash = {
    get: get, setOpening: setOpening, setCashSales: setCashSales, setCounted: setCounted,
    addExpense: addExpense, removeExpense: removeExpense, summary: summary
  };
})(typeof window !== 'undefined' ? window : globalThis);

