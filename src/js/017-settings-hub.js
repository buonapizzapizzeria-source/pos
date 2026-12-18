
/* ---- settings-hub.js (inlined) ---- */
/* =========================================================
 * settings-hub.js — المرحلة 5: بطاقات الإعدادات الجديدة
 *  - إعدادات مُطبّقة فعلياً فقط (لا حقول وهمية)
 *  - تصدير / استيراد JSON للإعدادات (بدون أي مفاتيح أو أسرار)
 *  - نسخ كود SQL التأسيسي كاملاً
 *  - إعادة تشغيل معالج الإعداد
 *  - تقفيل الدرج اليومي عبر DayCash
 * ========================================================= */
(function (global) {
  'use strict';
  if (global.SettingsHub) return;
  var doc = global.document;
  var SQL = "-- =========================================================\n-- b38.8 · shop_settings: إعدادات المحل المشتركة بين الأجهزة\n-- نفّذه كله مرة واحدة في: Supabase → SQL Editor → Run (آمن لو اتنفّذ تاني)\n--\n-- القواعد (نفس نهج SUPABASE.md):\n--   • القراءة: anon و authenticated (صف 'main' بس). مفيش أسرار في الجدول:\n--     backend و secrets (مفاتيح Gemini/Maps والـPIN) عمرها ما بتترفع.\n--   • الكتابة (insert/update): الموظف الداخل بس، عن طريق public.bp_is_staff().\n--   • مفيش delete لحد، ومفيش أي كتابة لـanon.\n-- =========================================================\n\n-- 0) فحص: الدالة لازم تكون موجودة (D35: DEFINER و search_path ثابت). لو الاستعلام ده رجّع صفر صفوف، وقّف وقولّي.\n-- select proname, prosecdef from pg_proc where proname = 'bp_is_staff' and pronamespace = 'public'::regnamespace;\n\ncreate table if not exists public.shop_settings (\n  id          text primary key default 'main' check (id = 'main'),\n  data        jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),\n  updated_at  timestamptz not null default now(),\n  updated_by  uuid default auth.uid()\n);\n\n-- لو الجدول كان موجود من النسخة القديمة من غير العمود ده\nalter table public.shop_settings add column if not exists updated_by uuid default auth.uid();\n\ncreate or replace function public.shop_settings_touch()\nreturns trigger\nlanguage plpgsql\nset search_path = public\nas $$\nbegin\n  new.updated_at := now();\n  new.updated_by := auth.uid();\n  return new;\nend;\n$$;\n\ndrop trigger if exists trg_shop_settings_touch on public.shop_settings;\ncreate trigger trg_shop_settings_touch\n  before insert or update on public.shop_settings\n  for each row execute function public.shop_settings_touch();\n\ninsert into public.shop_settings (id, data)\nvalues ('main', '{}'::jsonb)\non conflict (id) do nothing;\n\nalter table public.shop_settings enable row level security;\n\n-- شيل أي سياسات قديمة (منها نسخة القالب القديمة اللي كانت بتسمح لـanon يكتب)\ndrop policy if exists \"shop_settings_select\" on public.shop_settings;\ndrop policy if exists \"shop_settings_insert\" on public.shop_settings;\ndrop policy if exists \"shop_settings_update\" on public.shop_settings;\ndrop policy if exists \"shop_settings_read\"   on public.shop_settings;\ndrop policy if exists \"shop_settings_staff_insert\" on public.shop_settings;\ndrop policy if exists \"shop_settings_staff_update\" on public.shop_settings;\n\ncreate policy \"shop_settings_read\" on public.shop_settings\n  for select to anon, authenticated\n  using (id = 'main');\n\ncreate policy \"shop_settings_staff_insert\" on public.shop_settings\n  for insert to authenticated\n  with check (id = 'main' and public.bp_is_staff());\n\ncreate policy \"shop_settings_staff_update\" on public.shop_settings\n  for update to authenticated\n  using (id = 'main' and public.bp_is_staff())\n  with check (id = 'main' and public.bp_is_staff());\n\nrevoke all on public.shop_settings from anon, authenticated;\ngrant select on public.shop_settings to anon;\ngrant select, insert, update on public.shop_settings to authenticated;\n\n-- تحقق بعد التنفيذ:\n-- 1) صف واحد:            select id, updated_at, updated_by from public.shop_settings;\n-- 2) السياسات التلاتة:     select policyname, roles, cmd, permissive from pg_policies where tablename = 'shop_settings';\n-- 3) anon ما يكتبش:       الكاشير من غير دخول → «⚠️ محفوظ على الجهاز بس»، وبعد الدخول → «☁️ اتزامن».\n"; /* b38.8: = sql/b38.8_shop_settings.sql (scrittura solo staff, niente anon) */

  // الإعدادات المعروضة: فقط ما يُقرأ فعلياً من الكود الحالي
  var FIELDS = [
    { group: 'التشغيل', path: 'ops.tables', label: 'عدد الطاولات', type: 'number', min: 1, max: 99, live: true },
    { group: 'الواجهة', path: 'ui.tileSize', label: 'حجم البلاطات', type: 'select', options: ['compact', 'standard', 'large'], live: true },
    { group: 'الواجهة', path: 'ui.threeColumnDesktop', label: 'تخطيط 3 أعمدة على الشاشات العريضة', type: 'bool', live: true },
    { group: 'الواجهة', path: 'ui.keyboardShortcuts', label: 'اختصارات الكيبورد', type: 'bool', live: true },
    { group: 'التوصيل', path: 'features.live_track', label: '🛵 خريطة التتبع الحية للزبون (مكاني وأنا جاي)', type: 'bool', live: true },
    { group: 'التوصيل', path: 'engage.nearMsg', label: '💬 رسالة «السواق قرّب» للزبون (فاضي = الافتراضية)', type: 'text', live: true },
    { group: 'التوصيل', path: 'engage.arrivedMsg', label: '💬 رسالة «السواق وصل» للزبون (فاضي = الافتراضية)', type: 'text', live: true },
    { group: 'المطعم', path: 'restaurant.originAddress', label: 'عنوان الانطلاق (خرائط التوصيل)', type: 'text', live: false },
    { group: 'المطعم', path: 'restaurant.reviewUrl', label: 'رابط تقييم Google (QR)', type: 'url', live: false }
  ];

  function h(tag, attrs, kids) {
    var n = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') n.textContent = String(v);
      else if (k.indexOf('on') === 0 && typeof v === 'function') n[k] = v;
      else n.setAttribute(k, String(v));
    });
    (kids || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
    });
    return n;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function isUrl(s) {
    try { var u = new URL(s); return u.protocol === 'https:' || u.protocol === 'http:'; } catch (e) { return false; }
  }

  /* ---------- الإعدادات ---------- */
  function validate(f, raw) {
    if (f.type === 'bool') return { ok: true, value: raw === true || raw === 'true' };
    var s = String(raw === null || raw === undefined ? '' : raw).trim();
    if (f.type === 'number') {
      var n = Number(s);
      if (s === '' || !isFinite(n) || n < f.min || n > f.max) return { ok: false, msg: 'قيمة بين ' + f.min + ' و ' + f.max };
      return { ok: true, value: n };
    }
    if (f.type === 'select') {
      if (f.options.indexOf(s) < 0) return { ok: false, msg: 'اختيار غير صالح' };
      return { ok: true, value: s };
    }
    if (f.type === 'url' && s && !isUrl(s)) return { ok: false, msg: 'رابط غير صالح' };
    return { ok: true, value: s };
  }
  function setField(f, raw) {
    var v = validate(f, raw);
    if (!v.ok) return v;
    if (!global.TemplateConfig || !global.TemplateConfig.set(f.path, v.value)) return { ok: false, msg: 'تعذر الحفظ' };
    if (f.path.indexOf('ui.') === 0 && global.UIEngine) global.UIEngine.apply();
    return { ok: true, msg: f.live ? 'تم الحفظ' : 'تم الحفظ — يُطبَّق بعد إعادة التحميل' };
  }

  /* ---------- استيراد / تصدير / SQL ---------- */
  function importText(text) {
    try {
      global.TemplateConfig.importJSON(text);
      return { ok: true, msg: 'تم استيراد الإعدادات' };
    } catch (e) {
      return { ok: false, msg: 'ملف غير صالح: ' + ((e && e.message) || e) };
    }
  }
  function exportFile() {
    var text = global.TemplateConfig.exportJSON();
    var blob = new global.Blob([text], { type: 'application/json' });
    var url = global.URL.createObjectURL(blob);
    var a = doc.createElement('a');
    a.href = url;
    a.download = 'pos-template-' + todayStr() + '.json';
    doc.body.appendChild(a);
    a.click();
    a.remove();
    global.setTimeout(function () { global.URL.revokeObjectURL(url); }, 1000);
  }
  function copySql(cb) {
    var nav = global.navigator;
    if (nav && nav.clipboard && nav.clipboard.writeText) {
      return nav.clipboard.writeText(SQL).then(function () { cb(true); }, function () { cb(false); });
    }
    var ta = doc.createElement('textarea');
    ta.value = SQL;
    doc.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    cb(ok);
  }

  /* ---------- بطاقة الدرج اليومي ---------- */
  function dayCard() {
    var card = h('div', { class: 'bp-set-card', id: 'bpDayCashCard' });
    var date = todayStr();
    var status = h('div', { class: 'bp-set-status' });
    var summaryBox = h('div', { class: 'bp-set-summary' });
    var listBox = h('div', {});
    function say(ok, msg) { status.textContent = (ok ? '✅ ' : '❌ ') + msg; }
    function money(x) { return x === null ? '—' : Number(x).toFixed(2) + ' €'; }

    function refresh() {
      var s = global.DayCash.summary(date);
      summaryBox.textContent = '';
      [
        ['الرصيد الافتتاحي', money(s.opening)],
        ['مبيعات نقدية', money(s.cashSales)],
        ['المصروفات', money(s.expenses)],
        ['المتوقع في الدرج', money(s.expected)],
        ['النقد المعدود', money(s.counted)],
        ['الفرق', s.difference === null ? '—' : (s.difference >= 0 ? '+' : '') + s.difference.toFixed(2) + ' €']
      ].forEach(function (r) {
        summaryBox.appendChild(h('div', {}, [h('b', { text: r[0] + ': ' }), r[1]]));
      });
      listBox.textContent = '';
      global.DayCash.get(date).expenses.forEach(function (e) {
        listBox.appendChild(h('div', { class: 'bp-set-row' }, [
          h('span', { text: e.label + ' — ' + money(e.amount) }),
          h('button', { type: 'button', text: 'حذف', onclick: function () { global.DayCash.removeExpense(date, e.id); refresh(); } })
        ]));
      });
    }

    function numInput(value, onchange) {
      var i = h('input', { type: 'number', min: 0, step: '0.01', dir: 'ltr' });
      i.value = value === null || value === undefined ? '' : String(value);
      i.onchange = function () { onchange(i.value); refresh(); };
      return i;
    }
    var cur = global.DayCash.get(date);
    var labelIn = h('input', { type: 'text', placeholder: 'وصف المصروف' });
    var amountIn = h('input', { type: 'number', min: 0, step: '0.01', placeholder: '0.00', dir: 'ltr' });

    card.appendChild(h('h3', { text: '💵 تقفيل الدرج اليومي — ' + date }));
    card.appendChild(h('label', { class: 'bp-set-row' }, [h('span', { text: 'الرصيد الافتتاحي' }),
      numInput(cur.opening, function (v) { say(global.DayCash.setOpening(date, v), 'تم حفظ الرصيد الافتتاحي'); })]));
    card.appendChild(h('label', { class: 'bp-set-row' }, [h('span', { text: 'مبيعات نقدية اليوم (أدخلها من الكاشير)' }),
      numInput(cur.cashSales, function (v) { say(global.DayCash.setCashSales(date, v), 'تم حفظ المبيعات النقدية'); })]));
    card.appendChild(h('label', { class: 'bp-set-row' }, [h('span', { text: 'النقد المعدود فعلياً في الدرج' }),
      numInput(cur.counted, function (v) { say(global.DayCash.setCounted(date, v), 'تم حفظ النقد المعدود'); })]));
    card.appendChild(h('div', { class: 'bp-set-row' }, [labelIn, amountIn,
      h('button', { type: 'button', text: '+ مصروف', onclick: function () {
        var ok = global.DayCash.addExpense(date, labelIn.value, amountIn.value);
        if (ok) { labelIn.value = ''; amountIn.value = ''; }
        say(ok, ok ? 'تم تسجيل المصروف' : 'أدخل وصفاً ومبلغاً صحيحاً');
        refresh();
      } })]));
    card.appendChild(listBox);
    card.appendChild(summaryBox);
    card.appendChild(status);
    refresh();
    return card;
  }

  /* ---------- بطاقة القالب ---------- */
  function templateCard() {
    var card = h('div', { class: 'bp-set-card', id: 'bpTemplateCard' });
    var status = h('div', { class: 'bp-set-status' });
    function say(r) { status.textContent = (r.ok ? '✅ ' : '❌ ') + r.msg; }
    var fileIn = h('input', { type: 'file', accept: 'application/json,.json', class: 'hidden' });
    fileIn.onchange = function () {
      var f = fileIn.files && fileIn.files[0];
      if (!f) return;
      var reader = new global.FileReader();
      reader.onload = function () { say(importText(String(reader.result || ''))); };
      reader.readAsText(f);
    };

    card.appendChild(h('h3', { text: '🧩 إعدادات القالب' }));
    FIELDS.forEach(function (f) {
      var cur = global.TemplateConfig.get(f.path, f.path === 'features.live_track' ? true : '');
      var input;
      if (f.type === 'bool') {
        input = h('input', { type: 'checkbox' });
        input.checked = !!cur;
        input.onchange = function () { say(setField(f, input.checked)); };
      } else if (f.type === 'select') {
        input = h('select', {}, f.options.map(function (o) { return h('option', { value: o, text: o }); }));
        input.value = String(cur);
        input.onchange = function () { say(setField(f, input.value)); };
      } else {
        input = h('input', { type: f.type === 'number' ? 'number' : (f.type === 'url' ? 'url' : 'text'), dir: f.type === 'text' ? 'rtl' : 'ltr' });
        input.value = String(cur === null || cur === undefined ? '' : cur);
        input.onchange = function () { say(setField(f, input.value)); };
      }
      card.appendChild(h('label', { class: 'bp-set-row' }, [
        h('span', { text: f.label + (f.live ? '' : ' (بعد إعادة التحميل)') }), input
      ]));
    });

    card.appendChild(h('div', { class: 'bp-set-row' }, [
      h('button', { type: 'button', text: '⬇ تصدير JSON', onclick: exportFile }),
      h('button', { type: 'button', text: '⬆ استيراد JSON', onclick: function () { fileIn.click(); } }),
      h('button', { type: 'button', text: '📋 نسخ SQL (shop_settings آمن)', onclick: function () {
        copySql(function (ok) { say({ ok: ok, msg: ok ? 'تم نسخ كود SQL — الصقه في Supabase → SQL Editor' : 'تعذر النسخ تلقائياً' }); });
      } }),
      h('button', { type: 'button', text: '🧭 إعادة تشغيل المعالج', onclick: function () { global.TemplateConfig.openWizard(); } })
    ]));
    card.appendChild(fileIn);
    card.appendChild(h('p', { class: 'muted', text: 'التصدير لا يتضمن مفاتيح API ولا رمز PIN.' }));
    card.appendChild(status);
    return card;
  }

  var inited = false;
  function init() {
    if (inited || !doc) return;
    var tab = doc.getElementById('settingsTab');
    if (!tab || doc.getElementById('bpTemplateCard')) return;
    inited = true;
    var grid = tab.querySelector('.bp-set-grid') || tab;
    grid.appendChild(templateCard());
    grid.appendChild(dayCard());
  }

  global.SettingsHub = {
    init: init,
    _t: { validate: validate, setField: setField, importText: importText, FIELDS: FIELDS, SQL: SQL }
  };

  if (doc && doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);

