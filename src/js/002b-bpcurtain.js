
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
  if (g('bp_curtain') === '0') return;
  var MAX = Math.max(600, Math.min(15000, parseInt(g('bp_curtain_max'), 10) || 3500)), QUIET = 160;
  var now = function(){ return (window.performance && performance.now) ? performance.now() : Date.now(); };
  var done = false, lastMut = now(), mo = null, dcl = 0;
  if (g('bp_dark_mode') === '1') d.classList.add('bp-dark-pre');
  d.style.setProperty('--bp-curtain-max', Math.max(0, (MAX - now()) / 1000).toFixed(2) + 's');
  d.classList.add('bp-curtain');
  function log(why, ms){
    try {
      var a = JSON.parse(g('bp_curtain_log') || '[]'); if (!Array.isArray(a)) a = [];
      a.push({t: new Date().toISOString().slice(5, 16), ms: Math.round(ms), dcl: Math.round(dcl), why: why, w: window.innerWidth, h: window.innerHeight});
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
    try {
      var a = JSON.parse(g('bp_curtain_log') || '[]'), b = document.createElement('div');
      b.style.cssText = 'position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:2147483646;background:#111;color:#fff;font:600 12px/1.45 monospace;padding:8px 10px;border-radius:10px;opacity:.92;white-space:pre-wrap';
      b.textContent = 'Sipario · ستارة (ms)\n' + a.slice(-5).reverse().map(function(x){ return x.t + '  ' + x.ms + '  dcl ' + x.dcl + '  ' + x.why + '  ' + x.w + 'x' + x.h; }).join('\n');
      b.onclick = function(){ b.remove(); };
      document.body.appendChild(b); setTimeout(function(){ try { b.remove(); } catch(e){} }, 10000);
    } catch(e){}
  }
  window.bpCurtainLift = lift;
  setTimeout(function(){ lift('max'); }, Math.max(0, MAX - now()));
  function shown(id){ var e = document.getElementById(id); return !!(e && !e.classList.contains('hidden')); }
  function watch(){
    dcl = now(); lastMut = dcl;
    try {
      /* b38.144: بنعدّ بس التغيير اللي ممكن يبان: قيمة اتغيرت فعلاً، في عنصر أبوه ظاهر.
         الكتابة بنفس القيمة (نفس النص/الكلاس) أو جوه شاشة مقفولة ما بتأخرش الشيل.
         bp_curtain_strict='1' = السلوك القديم (أي تغيير). */
      var strict = g('bp_curtain_strict') === '1';
      var vis = function(n){ try { return !!n && (n === document.body || n === d || (n.isConnected && n.getClientRects().length > 0)); } catch(e){ return true; } };
      var same = function(a, b){
        if (a.length !== b.length || !a.length) return false;
        for (var i = 0; i < a.length; i++){
          var x = a[i], y = b[i]; if (x.nodeType !== y.nodeType || x.nodeName !== y.nodeName) return false;
          if (x.nodeType === 3 ? x.data !== y.data : (x.nodeType === 1 && x.outerHTML !== y.outerHTML)) return false;
        }
        return true;
      };
      var real = function(r){
        if (r.type === 'attributes'){
          if (r.oldValue === r.target.getAttribute(r.attributeName)) return false;
          return vis(r.target.parentElement || r.target);
        }
        if (same(r.removedNodes, r.addedNodes)) return false;
        return vis(r.target);
      };
      mo = new MutationObserver(function(rs){
        if (strict) { lastMut = now(); return; }
        for (var i = 0; i < rs.length; i++){ if (real(rs[i])) { lastMut = now(); window.__bpCurtainLast = rs[i]; return; } }
      });
      mo.observe(document.body, {subtree: true, childList: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'style', 'hidden']});
    } catch(e){ return lift('nomo'); }
    (function tick(){
      if (done) return;
      var t = now();
      if (t - lastMut >= QUIET && (shown('app') || shown('loginScreen'))) return lift(shown('app') ? 'quiet' : 'login');
      setTimeout(tick, 40);
    })();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();
