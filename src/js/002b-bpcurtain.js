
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
  var done = false, lastMut = now(), mo = null, dcl = 0, nReal = 0, lastAt = 0, lastWho = '';
  /* b38.152: مين آخر تغيير ظاهر أخّر الشيل (للتشخيص في ?curtainlog) */
  function who(r){ try { var e = r.target && r.target.nodeType === 1 ? r.target : (r.target && r.target.parentElement); var x = (r.addedNodes && r.addedNodes[0] && r.addedNodes[0].nodeType === 1) ? r.addedNodes[0] : null;
    function nm(n){ if (!n) return ''; var c = (typeof n.className === 'string' && n.className) ? '.' + n.className.trim().split(/\s+/).slice(0, 2).join('.') : ''; return (n.id ? '#' + n.id : n.tagName.toLowerCase() + c); }
    return (r.type === 'attributes' ? '@' + r.attributeName + ' ' : (x ? '+' : '~')) + nm(e) + (x ? '>' + nm(x) : ''); } catch(e){ return '?'; } }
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
        /* b38.164: إضافة عناصر مخفية بس (شاشات مقفولة زي Piano) مش تغيير ظاهر */
        if (!r.removedNodes.length && r.addedNodes.length && g('bp_curtain_strict') !== '1'){
          var anyVis = false;
          for (var k = 0; k < r.addedNodes.length; k++){ var an = r.addedNodes[k]; if (an.nodeType === 3 ? (an.data.trim() && vis(r.target)) : (an.nodeType === 1 && an.tagName !== 'STYLE' && an.tagName !== 'SCRIPT' && an.tagName !== 'LINK' && vis(an))) { anyVis = true; break; } }
          if (!anyVis) return false;
        }
        return vis(r.target);
      };
      mo = new MutationObserver(function(rs){
        if (strict) { lastMut = now(); return; }
        for (var i = 0; i < rs.length; i++){ if (real(rs[i])) { lastMut = now(); nReal++; lastAt = lastMut; lastWho = who(rs[i]); window.__bpCurtainLast = rs[i]; return; } }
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
