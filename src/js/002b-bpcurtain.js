
/* b38.142 · ستارة الفتح (bpCurtain)
   بتغطّي الصفحة من أول لحظة بلون الخلفية والشعار، وبتتشال لما كل السكريبتات تخلص (DOMContentLoaded)
   والواجهة تهدى (مفيش تغيير في الشكل لمدة QUIET ms)، أو بعد MAX ms مهما حصل (مهلة أمان).
   المهلة كمان في CSS (animation) علشان تشتغل حتى لو المعالج مشغول.
   مفاتيح localStorage: bp_curtain='0' = إيقاف · bp_curtain_max = المهلة (ms، افتراضي 3500) · bp_curtain_log = آخر 10 فتحات · bp_curtain_strict='1' = عدّ أي تغيير (قبل b38.144).
   ما بيلمسش body ولا أي طبقة؛ بيحط كلاس على <html> بس. */
(function(){
  var d = document.documentElement, ls = null;
  try { ls = window.localStorage; } catch(e){}
  function g(k){ try { return ls ? ls.getItem(k) : null; } catch(e){ return null; } }
  /* b38.555: الشاشات القديمة ما بتفتحش غير بمفتاح «الشاشات القديمة» في الإعدادات. أي علامة قديمة على الجهاز بتتمسح قبل ما أي حاجة ترسم */
  if (g('bp_old_ui') === '1') d.classList.add('bp-old-ui'); else try { ['bp_old_grid', 'bp_nv_old', 'bp_or_old', 'bp_bk_old', 'bp_lp_legacy'].forEach(function(k){ if(ls.getItem(k) != null) ls.removeItem(k); }); if(ls.getItem('bp_cartpro') === '0') ls.removeItem('bp_cartpro'); } catch(e){}
  if (g('bp_curtain') === '0') return;
  var MAX = Math.max(600, Math.min(30000, parseInt(g('bp_curtain_max'), 10) || 30000)), QUIET = 220;
  var now = function(){ return (window.performance && performance.now) ? performance.now() : Date.now(); };
  var done = false, lastMut = now(), mo = null, dcl = 0, nReal = 0, lastAt = 0, lastWho = '';
  if (g('bp_dark_mode') === '1') d.classList.add('bp-dark-pre');
  d.style.setProperty('--bp-curtain-max', Math.max(0, (MAX - now()) / 1000).toFixed(2) + 's');
  d.classList.add('bp-curtain');
  function log(why, ms){
    try {
      var a = JSON.parse(g('bp_curtain_log') || '[]'); if (!Array.isArray(a)) a = [];
      a.push({t: new Date().toISOString().slice(5, 16), ms: Math.round(ms), dcl: Math.round(dcl), why: why, w: window.innerWidth, h: window.innerHeight, n: nReal, lt: lastAt ? Math.round(lastAt - dcl) : 0, lw: lastWho, gw: window.__bpGridWhy || '', g2: window.__bpGridWhy2 || '', nw: window.__bpNavWhy || ''});
      ls.setItem('bp_curtain_log', JSON.stringify(a.slice(-10)));
    } catch(e){}
  }
  function lift(why){
    if (done) return; done = true;
    try { if (mo) mo.disconnect(); } catch(e){}
    var ms = now();
    window.__bpCurtain = {why: why || 'manual', ms: Math.round(ms), dcl: Math.round(dcl)};
    log(why || 'manual', ms);
    d.classList.add('bp-curtain-off');
    setTimeout(function(){ d.classList.remove('bp-curtain', 'bp-curtain-off', 'bp-dark-pre'); d.style.removeProperty('--bp-curtain-max'); }, 200);
    if (/[?&#]curtainlog\b/.test(location.search + location.hash)) setTimeout(showLog, 300);
  }
  /* index.html?curtainlog : شريط صغير 10 ثواني بآخر أوقات الستارة (للتجربة على الموبايل) */
  function showLog(){
    /* b38.150: الشريط جوه Shadow DOM علشان الترجمة وCSS الصفحة ما يقصّوش الأرقام (كان بيظهر «Sipario 360x759» بس). */
    try {
      var a = JSON.parse(g('bp_curtain_log') || '[]'); if (!Array.isArray(a)) a = [];
      var last = a.slice(-5).reverse(), n = 0, sm = 0, sd = 0;
      last.forEach(function(x){ if (x && x.ms > 0){ n++; sm += x.ms; sd += (x.dcl || 0); } });
      var lines = ['SIPARIO / ستارة  (ms)'];
      if (n) lines.push('media ' + Math.round(sm / n) + '  ·  dcl ' + Math.round(sd / n) + '  ·  n=' + n);
      last.forEach(function(x){ lines.push((x.t || '').slice(6) + '   ' + x.ms + '   dcl ' + x.dcl + '   ' + x.why); if (x.lw) lines.push('   ↳ +' + x.lt + 'ms  n=' + x.n + '  ' + String(x.lw).slice(0, 44)); if (x.gw) lines.push('   ▦ ' + String(x.gw).slice(0, 44)); if (x.g2) { lines.push('   ' + String(x.g2).slice(0, 46)); lines.push('   ' + String(x.g2).slice(46, 92)); } if (x.nw) { lines.push('   ' + String(x.nw).slice(0, 46)); lines.push('   ' + String(x.nw).slice(46, 92)); } });
      lines.push((window.BP_BUILD || '').replace('voice-v2026-12-11-', '') + '  ' + window.innerWidth + 'x' + window.innerHeight + '  · tocca per chiudere');
      var host = document.createElement('div');
      host.setAttribute('translate', 'no'); host.className = 'notranslate';
      host.style.cssText = 'all:initial;position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:2147483647';
      var root = host.attachShadow ? host.attachShadow({mode: 'open'}) : host;
      var box = document.createElement('pre');
      box.style.cssText = 'margin:0;background:#111;color:#fff;font:700 13px/1.5 ui-monospace,Menlo,monospace;padding:10px 12px;border-radius:12px;opacity:.95;white-space:pre;overflow-x:auto;max-height:none;height:auto;box-shadow:0 6px 24px rgba(0,0,0,.4)';
      box.textContent = lines.join('\n');
      root.appendChild(box);
      host.onclick = function(){ host.remove(); };
      d.appendChild(host); setTimeout(function(){ try { host.remove(); } catch(e){} }, 20000);
    } catch(e){}
  }
  window.bpCurtainLift = lift;
  setTimeout(function(){ lift('max'); }, Math.max(0, MAX - now()));
  function shown(id){ var e = document.getElementById(id); return !!(e && !e.classList.contains('hidden')); }
  /* b38.495: الستارة ما بتتشالش غير لما الواجهة الجديدة تكون مرسومة فعلاً (كانت بتتشال بعد 3.5 ث على أي حال، فالقديمة كانت بتبان لحظة على الموبايل).
     صفحة «جديد»: البلاطات الجديدة + شريط الأوردرات + السلة الجديدة على الشاشة العريضة. باقي التابات والدخول زي ما هي. */
  var okAt = 0, kAt = 0;
  function ready(){
    if (!shown('app')) return shown('loginScreen');
    if (window.__bpTabPend) return false; /* b38.555: لسه هيروح لشاشته */
    if (shown('kitchenTab') && window.bpBanco && !bpBanco.isOpen()) { if (!kAt) kAt = now(); if (now() - kAt < 2500) return false; }
    var t = document.getElementById('newTab'); if (!t || t.classList.contains('hidden')) return true;
    if (!window.bpNuovo) return dcl > 0; /* لو الموديول مش موجود ما نستناش */
    try { if (window.bpPar && bpPar.build) bpPar.build(); if (window.bpCartX && !d.classList.contains('bp-cx-on') && d.classList.contains('bp-cx-w')) bpCartX.mode(); } catch(e){}
    if (!document.querySelector('#bpNv [data-p],#bpNv .nv-t') || !document.getElementById('bpPar')) return false;
    return !d.classList.contains('bp-cx-w') || (d.classList.contains('bp-cx-on') && !!document.getElementById('cxAdd'));
  }
  function watch(){
    dcl = now(); lastMut = dcl;
    /* b38.495: الجاهزية بقت من ready() مش من مراقبة كل تغيير في الصفحة (المراقبة نفسها كانت بتاخد حوالي ربع وقت الفتح). bp_curtain_strict مبقاش له تأثير */
    (function tick(){
      if (done) return;
      var t = now();
      if (ready()) { if (!okAt) okAt = t; if (t - okAt >= QUIET) return lift(shown('app') ? 'ready' : 'login'); } else okAt = 0;
      setTimeout(tick, 60);
    })();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();
