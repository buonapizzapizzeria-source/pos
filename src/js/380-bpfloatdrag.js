/* b38.327 · الأزرار العايمة (مكالمة / مسودة / مكالمات من غير طلب / وردية / صوت / عربية):
   - تتسحب وتتحط في أي مكان. الزرار الأخضر العايم بالسحب على طول؛ الباقي بضغطة مطوّلة (نص ثانية تقريباً) وبعدين سحب (السحبة السريعة لليسار لسه بتركّن زي ما هي).
   - لو سبتها على الحافة تتطوي على الجنب، وتفضل تتحرك زي أي زرار.
   - بتفتكر مكانها على الجهاز. وفوق كده بتمنع التراكب: أي زرار ما اتحطش بإيدك بيطلع فوق اللي تحته.
   الطبقات القديمة ما اتلمستش: ده فوقها. */
(function(){
 if(window.__bpFd) return; window.__bpFd = 1;
 var KEY = 'bp_fd_v1', IDS = ['bpCallDot', 'bpCdPill', 'bpCtPill', 'bpShiftBtn', 'bpShopVoiceBtn', 'bpCarBtn', 'bpQk', 'bpCtr'], FREE = {bpQk: 1, bpCtr: 1, bpCarBtn: 1, bpCdPill: 1}, OBST = IDS.concat(['bpLtFab', 'bpGuideFab']);
 var LAND = '(orientation:landscape) and (min-width:1100px)', SEL = '#' + IDS.join(',#');
 function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){} return null; }
 function K(){ var m = ''; try{ m = localStorage.getItem('bp_drv_me') || ''; }catch(e){} return m ? KEY + ':' + m : KEY; } /* b38.431: ogni account ricorda le sue posizioni */
 function rd(k){ try{ return JSON.parse(ls(k) || '{}') || {}; }catch(e){ return {}; } }
 function all(){ var k = K(); return k === KEY ? rd(KEY) : Object.assign(rd(KEY), rd(k)); } /* b38.432: الجهاز الأول وفوقه مكان صاحب الحساب: المكان ما يضيعش قبل الدخول أو بعده */
 function land(){ try{ return matchMedia(LAND).matches; }catch(e){ return false; } }
 function vis(el){ return !!el && !el.hidden && el.offsetWidth > 0 && el.offsetHeight > 0; }
 function S(el, k, v){ el.style.setProperty(k, v, 'important'); }
 function sel(suf){ return IDS.map(function(i){ return 'html body #' + i + suf; }).join(','); }
 var css = document.createElement('style');
 css.textContent = sel('') + '{touch-action:none!important;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
  sel('[data-fd]') + '{right:auto!important;bottom:auto!important;inset-inline-end:auto!important;margin:0!important;transition:none}' +
  sel('[data-fd="F"]') + '{transform:none!important;opacity:1!important}' +
  'html body #bpCdPill[data-fd="F"],html body #bpCtPill[data-fd="F"]{border-radius:999px!important;animation:none!important}' +
  sel('[data-fd="L"]') + '{left:0!important;transform:translateX(calc(-100% + var(--fdv,16px)))!important;transition:transform .18s ease!important}' +
  sel('[data-fd="R"]') + '{left:auto!important;right:0!important;transform:translateX(calc(100% - var(--fdv,16px)))!important;transition:transform .18s ease!important}' +
  sel('[data-fd="L"].bpEdgeOut') + ',' + sel('[data-fd="R"].bpEdgeOut') + '{transform:none!important}' +
  'html body #bpCdPill[data-fd="L"],html body #bpCtPill[data-fd="L"]{border-radius:0 999px 999px 0!important}' +
  'html body #bpCdPill[data-fd="R"],html body #bpCtPill[data-fd="R"]{border-radius:999px 0 0 999px!important}' +
  'html body #bpCallDot[data-fd="L"],html body #bpCallDot[data-fd="R"]{--fdv:26px}' +
  'html body #bpQk[data-fd="L"],html body #bpQk[data-fd="R"],html body #bpCtr[data-fd="L"],html body #bpCtr[data-fd="R"]{--fdv:20px;opacity:.92}html body #bpCtr[data-fd="L"],html body #bpCtr[data-fd="R"],html body #bpCarBtn[data-fd="L"],html body #bpCarBtn[data-fd="R"]{--fdv:30px;opacity:1}html body #bpCtr[data-fd]:not(.on),html body #bpCarBtn[data-fd]{width:56px!important;height:56px!important;min-height:56px!important;max-height:56px!important;border-radius:50%!important}html body #bpCarBtn[data-fd="L"]{text-align:end;padding-inline:4px}' +
  'html body #bpCtr.on[data-fd]{transform:none!important}' +
  '#bpQk[data-fd="L"]::after,#bpQk[data-fd="R"]::after,#bpCtr[data-fd="L"]::after,#bpCtr[data-fd="R"]::after,#bpCarBtn[data-fd="L"]::after,#bpCarBtn[data-fd="R"]::after{content:"";position:absolute;inset:-6px -14px}' +
  sel('.bpFdDrag') + '{transform:scale(1.1)!important;box-shadow:0 12px 30px rgba(0,0,0,.5)!important;opacity:.95!important;transition:none!important;animation:none!important}';
 document.head.appendChild(css);

 function clear(el){
  ['left', 'top', 'right', 'bottom', 'inset-inline-end', 'margin'].forEach(function(k){ if(el.__fdSet) el.style.removeProperty(k); });
  el.removeAttribute('data-fd'); el.__fdSet = 0;
 }
 function place(el, m, x, y){
  var vw = window.innerWidth, vh = window.innerHeight, w = el.offsetWidth || 56, h = el.offsetHeight || 56;
  x = Math.max(0, Math.min(vw - w, x)); y = Math.max(0, Math.min(vh - h, y));
  el.__fdSet = 1; el.setAttribute('data-fd', m);
  S(el, 'top', y + 'px'); S(el, 'bottom', 'auto'); S(el, 'inset-inline-end', 'auto');
  if(m === 'F'){ S(el, 'left', x + 'px'); S(el, 'right', 'auto'); }
  else if(m === 'L'){ S(el, 'left', '0px'); S(el, 'right', 'auto'); }
  else { S(el, 'left', 'auto'); S(el, 'right', '0px'); }
 }
 /* b38.451: una volta sola: 🎧 e 🚗 ripartono dal posto nuovo, ben visibili; ai bordi vanno solo se ce li metti tu */
 try{ if(ls('bp_fd_451') !== '1'){ for(var zi = localStorage.length - 1; zi >= 0; zi--){ var zk = localStorage.key(zi); if(zk && zk.indexOf(KEY) === 0){ var zo = rd(zk); delete zo.bpCtr; delete zo.bpCarBtn; ls(zk, JSON.stringify(zo)); } } ls('bp_fd_451', '1'); } if(ls('bp_fd_454') !== '1'){ for(var zj = localStorage.length - 1; zj >= 0; zj--){ var zq = localStorage.key(zj); if(zq && zq.indexOf(KEY) === 0){ var zp = rd(zq); delete zp.bpCdPill; ls(zq, JSON.stringify(zp)); } } ls('bp_fd_454', '1'); } }catch(e){}
 function apply(el){
  var p = all()[el.id], H = document.documentElement.classList;
  if(el.id === 'bpCtr' && H.contains('bp-cx-on') && !H.contains('bp-cx-w')){ /* b38.434: في السلة دايماً مطوي على الحرف، بين الصف اللي فوق والرصيف */
   var m0 = p ? (p.m === 'F' ? (p.x > .5 ? 'R' : 'L') : p.m) : 'R', H0 = window.innerHeight, y0 = Math.max(H0 * .2, Math.min(H0 * .74, p ? p.y * H0 : H0 * .6)); if(!el.classList.contains('bpEdgeOut') || !el.hasAttribute('data-fd')) place(el, m0, 0, y0); return;
  }
  if(!p){ if(el.__fdSet) clear(el); return; }
  var vw = window.innerWidth, vh = window.innerHeight, w = el.offsetWidth || 56, h = el.offsetHeight || 56;
  place(el, p.m, (vw - w) * (p.x || 0), (vh - h) * (p.y || 0));
 }
 function saveFor(el, m, fx, fy){
  var vw = window.innerWidth, vh = window.innerHeight, w = el.offsetWidth || 56, h = el.offsetHeight || 56, r = el.getBoundingClientRect();
  var x = m === 'R' ? vw - w : (m === 'L' ? 0 : fx), y = fy;
  var o = all(); o[el.id] = {m: m, x: (vw - w) > 0 ? Math.max(0, Math.min(1, x / (vw - w))) : 0, y: (vh - h) > 0 ? Math.max(0, Math.min(1, y / (vh - h))) : 0}; ls(K(), JSON.stringify(o)); if(K() !== KEY){ var g = rd(KEY); g[el.id] = o[el.id]; ls(KEY, JSON.stringify(g)); }
 }

 /* ---------- السحب ---------- */
 var D = null, swallow = 0;
 function vib(){ try{ navigator.vibrate && navigator.vibrate(15); }catch(e){} }
 function begin(){
  if(!D || D.on) return; D.on = true; var el = D.el, r = el.getBoundingClientRect();
  D.dx = D.x0 - r.left; D.dy = D.y0 - r.top; D.w = r.width; D.h = r.height;
  el.classList.add('bpFdDrag'); el.classList.remove('bpEdgeOut'); el.__tk = 0;
  place(el, 'F', r.left, r.top); vib();
 }
 function mv(e){
  if(!D || e.pointerId !== D.id) return;
  var d = Math.abs(e.clientX - D.x0) + Math.abs(e.clientY - D.y0);
  if(!D.on){
   if(D.imm && d > 10) begin();
   else if(!D.imm && d > 12){ cancel(); return; } /* اتحرك قبل الضغطة المطوّلة: سحبة عادية (ركن) */
  }
  if(D.on){ place(D.el, 'F', e.clientX - D.dx, e.clientY - D.dy); try{ e.preventDefault(); }catch(_){} }
 }
 function cancel(){ if(D){ clearTimeout(D.t); } D = null; unbind(); }
 function up(e){
  if(!D || e.pointerId !== D.id) return;
  var d = D; clearTimeout(d.t); D = null; unbind();
  if(!d.on) return;
  var el = d.el; el.classList.remove('bpFdDrag'); swallow = Date.now();
  var x = parseFloat(el.style.left) || 0, y = parseFloat(el.style.top) || 0, w = el.offsetWidth || 56, vw = window.innerWidth, m = 'F';
  if(FREE[el.id] && (x <= 5 || x + w >= vw - 5)) m = x <= 5 ? 'L' : 'R'; /* b38.432: عند الحرف = يتطوي وتفضل حتة صغيرة */
  else if(FREE[el.id]){ x = Math.max(8, Math.min(vw - w - 8, x)); y = Math.max(8, y); }
  else if(x < 20) m = 'L'; else if(x + w > vw - 20) m = 'R';
  place(el, m, x, y); saveFor(el, m, x, y); untangle(); setTimeout(apart, 220);
 }
 function tm(e){ if(D && D.on){ try{ e.preventDefault(); }catch(_){} } }
 function bind(){ document.addEventListener('pointermove', mv, true); document.addEventListener('pointerup', up, true); document.addEventListener('pointercancel', up, true); document.addEventListener('touchmove', tm, {passive:false, capture:true}); }
 function unbind(){ document.removeEventListener('pointermove', mv, true); document.removeEventListener('pointerup', up, true); document.removeEventListener('pointercancel', up, true); document.removeEventListener('touchmove', tm, {passive:false, capture:true}); }
 document.addEventListener('dragstart', function(e){ if(D) e.preventDefault(); }, true);
 document.addEventListener('pointerdown', function(e){
  var el = e.target && e.target.closest ? e.target.closest(SEL) : null; if(!el || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if(D) cancel();
  D = {el: el, id: e.pointerId, x0: e.clientX, y0: e.clientY, on: false, imm: el.id === 'bpCallDot' || !!FREE[el.id]};
  if(!D.imm){ D.t = setTimeout(begin, 450); }
  bind();
 }, true);
 document.addEventListener('click', function(e){
  if(Date.now() - swallow < 450 && e.target && e.target.closest && e.target.closest(SEL)){ e.stopPropagation(); e.preventDefault(); }
 }, true);

 /* ---------- منع التراكب ---------- */
 function rectOf(el){ var r = el.getBoundingClientRect(); return {l: r.left, r: r.right, t: r.top, b: r.bottom}; }
 function hit(a, b){ return a.l < b.r - 2 && a.r > b.l + 2 && a.t < b.b + 6 && a.b > b.t - 6; }
 var busy = false;
 function untangle(){
  if(document.documentElement.classList.contains('bp-curtain') || busy || D || land()) return; busy = true;
  try{
   var mov = [], placed = [], vh = window.innerHeight;
   OBST.forEach(function(id){
    var el = document.getElementById(id); if(!el) return;
    if(el.__fdB){ el.style.removeProperty('bottom'); el.__fdB = 0; }
    if(!vis(el)) return;
    if(IDS.indexOf(id) >= 0 && !el.hasAttribute('data-fd') && getComputedStyle(el).bottom !== 'auto') mov.push(el); else placed.push(rectOf(el));
   });
   mov.sort(function(a, b){ return b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom; });
   mov.forEach(function(el){
    var r = rectOf(el), n = 0, bot = parseFloat(getComputedStyle(el).bottom) || 0, k;
    while(n++ < 14 && (k = placed.filter(function(p){ return hit(r, p); })[0])){
     var up = (r.b - k.t) + 8; bot += up; el.__fdB = 1; S(el, 'bottom', bot + 'px'); r = rectOf(el);
     if(r.t < 8) break;
    }
    placed.push(r);
   });
  }catch(e){ console.warn('[floatdrag]', e); }
  busy = false;
 }
 /* b38.432: 🎧 و➕ ما يركبوش على بعض، و🎧 لازم يفضل يتداس: لو اتغطى أو طلع برّه يتحرك لوحده */
 function apart(){
  if(D) return; var q = document.getElementById('bpQk'), c = document.getElementById('bpCtr'); if(!vis(c)) return; var a = rectOf(c), vw = window.innerWidth, vh = window.innerHeight, w = a.r - a.l, h = a.b - a.t;
  var b = vis(q) ? rectOf(q) : null, tk = c.getAttribute('data-fd');
  if(b && a.l < b.r - 4 && a.r > b.l + 4 && a.t < b.b - 4 && a.b > b.t + 4){ var y = b.t - h - 12; if(y < 60) y = b.b + 12; if(y + h > vh - 70) y = Math.max(60, b.t - h - 12); place(c, tk || 'F', tk === 'R' ? vw - w : Math.max(0, a.l), y); saveFor(c, tk || 'F', Math.max(0, a.l), y); }
  else if(a.b < 20 || a.t > vh - 20 || a.r < 12 || a.l > vw - 12){ place(c, 'F', vw - w - 12, vh * .55); saveFor(c, 'F', vw - w - 12, vh * .55); }
 }
 function sweep(){
  IDS.forEach(function(id){ var el = document.getElementById(id); if(el && !D) apply(el); });
  untangle(); apart();
 }
 var tmr = 0; function soon(){ clearTimeout(tmr); tmr = setTimeout(sweep, 120); }
 try{ new MutationObserver(soon).observe(document.body, {childList: true}); }catch(e){}
 window.addEventListener('resize', soon); window.addEventListener('orientationchange', soon);
 setInterval(sweep, 2000); setTimeout(sweep, 600);
 /* b38.431: un tocco e i pulsanti liberi passano all'altra mano */
 function flip(to){ var o = all(); Object.keys(FREE).forEach(function(id){ var el = document.getElementById(id); if(!vis(el)) return; var r = el.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight; place(el, 'F', to === 'L' ? 12 : vw - r.width - 12, r.top); saveFor(el, 'F', to === 'L' ? 12 : vw - r.width - 12, r.top); }); sweep(); }
 window.__bpFd = {reset: function(){ ls(K(), '{}'); ls(KEY, '{}'); sweep(); }, sweep: sweep, flip: flip};
})();
