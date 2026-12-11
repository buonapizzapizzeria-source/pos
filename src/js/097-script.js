
(function(){
 if(window.__bpPenSmart) return; window.__bpPenSmart = 1;
 function warn(e){ try{ console.warn('[bp-pen]', e); }catch(_){} }

 /* =====================================================================
    A) فهم الإضافات تلقائياً: "Margherita senza lattosio" => + Mozzarella senza lattosio
    ===================================================================== */
 var STOP = {di:1,del:1,della:1,con:1,e:1,il:1,la:1,lo:1,le:1,i:1,un:1,una:1,al:1,alla:1,in:1,per:1,a:1};
 function N(s){ try{ return ingNorm(s); }catch(e){ return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim(); } }
 function canon(t){
  t = ' ' + N(t) + ' ';
  t = t.replace(/\b(?:no|zero|privo di|priva di|sin)\s+(lattosio|lactosa|glutine|glutin)\b/g, ' senza $1 ')
       .replace(/\b(lattosio|glutine)\s+free\b/g, ' senza $1 ')
       .replace(/\blactose[\s-]*free\b|\bsenza\s+lactose\b|\bsenza\s+lactosa\b/g, ' senza lattosio ')
       .replace(/\bgluten[\s-]*free\b|\bsenza\s+gluten\b|\bcelia\w*/g, ' senza glutine ')
       .replace(/(?:بدون|من غير|بلا|بدونش)\s*(?:لاكتوز\w*|لاتوز\w*|لاكتوس\w*|لاكتوزيو|لاتوزيو)/g, ' senza lattosio ')
       .replace(/(?:بدون|من غير|بلا)\s*(?:جلوتين\w*|غلوتين\w*|جلوتن)/g, ' senza glutine ');
  return t.replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
 }
 function lev(a,b){
  if(a===b) return 0; var m=a.length,n=b.length; if(Math.abs(m-n)>2) return 3;
  var p=[],i,j; for(j=0;j<=n;j++) p[j]=j;
  for(i=1;i<=m;i++){ var prev=p[0]; p[0]=i; for(j=1;j<=n;j++){ var t=p[j]; p[j]=Math.min(p[j]+1,p[j-1]+1,prev+(a[i-1]===b[j-1]?0:1)); prev=t; } }
  return p[n];
 }
 function tokEq(a,b){
  if(a===b) return true;
  var L=Math.min(a.length,b.length); if(L<4) return false;
  if(L>=5 && (a.indexOf(b)===0 || b.indexOf(a)===0)) return true;
  var d=lev(a,b); return L>=7 ? d<=2 : (L>=5 ? d<=1 : false);
 }
 /* يدور على عبارة (قائمة كلمات) متتالية داخل الجملة، ويرجع مكان البداية أو -1 */
 function findPhrase(ph, st, used){
  for(var i=0;i+ph.length<=st.length;i++){
   var ok=true; for(var j=0;j<ph.length;j++){ if(used[i+j] || !tokEq(ph[j], st[i+j])){ ok=false; break; } }
   if(ok) return i;
  }
  return -1;
 }
 function toks(s){ return canon(s).split(' ').filter(function(w){ return w && !STOP[w]; }); }
 function prodBaseTokens(prod){
  var set = {};
  try{ if(prod){ (typeof parseIngredients==='function' ? parseIngredients(prod.description||'') : []).forEach(function(x){ toks(x).forEach(function(w){ set[w]=1; }); }); } }catch(e){}
  return set;
 }
 function menuVocab(){
  var v = {};
  try{ (typeof COMMON_INGREDIENTS!=='undefined' ? COMMON_INGREDIENTS : []).forEach(function(x){ v[N(x)]=1; }); }catch(e){}
  try{ (typeof allMenu!=='undefined' ? allMenu : []).forEach(function(p){ parseIngredients(p.description).forEach(function(x){ v[N(x)]=1; }); }); }catch(e){}
  return v;
 }
 window.bpSmartExtras = function(segText, prod, removed, added){
  removed = (removed||[]).slice(); added = (added||[]).slice();
  try{
   var seg = canon(segText), st = seg.split(' ').filter(Boolean); if(!st.length) return {removed:removed, added:added};
   var known = (typeof getAllKnownIngredients==='function') ? getAllKnownIngredients() : [];
   var base = prodBaseTokens(prod), hasBase = Object.keys(base).length > 0, vocab = menuVocab();
   var have = {}; added.forEach(function(a){ have[N(a)]=1; });
   var cands = [];
   known.forEach(function(K){
    var kn = N(K); if(!kn || have[kn]) return;
    var kt = toks(K); if(!kt.length) return;
    var si = kt.indexOf('senza');
    if(kt.length === 1){
     /* إضافة من كلمة واحدة: تتطابق بس لو هي إضافة مخصصة (مش مكون عادي) ومش مسبوقة بـ senza */
     if(vocab[kn]) return;
     var at = findPhrase(kt, st, []); if(at < 0) return;
     if(at > 0 && (st[at-1]==='senza' || st[at-1]==='no')) return;
     cands.push({K:K, at:at, len:1, score:1}); return;
    }
    /* 1) تطابق كامل للعبارة */
    var at2 = findPhrase(kt, st, []);
    if(at2 >= 0){ cands.push({K:K, at:at2, len:kt.length, score:kt.length+1}); return; }
    /* 2) "senza X" / "doppia" ... والمكوّن الأساسي (mozzarella) مفهوم ضمنياً من المنتج */
    var q = null;
    if(si > 0){ q = kt.slice(si); var head = kt.slice(0, si);
     var headOk = head.every(function(w){ return base[w] || findPhrase([w], st, []) >= 0; }) || !hasBase;
     if(!headOk) return;
    } else if(si === 0){ q = kt; }
    else {
     var rem = kt.filter(function(w){ return !base[w]; });
     if(!rem.length || rem.length === kt.length) return;
     if(!/^(doppia|doppio|extra|poca|poco|ben)$/.test(rem[0])) return;
     q = rem;
    }
    var at3 = findPhrase(q, st, []);
    if(at3 >= 0) cands.push({K:K, at:at3, len:q.length, score:q.length});
   });
   cands.sort(function(a,b){ return b.score - a.score; });
   var used = []; 
   cands.forEach(function(c){
    for(var i=c.at;i<c.at+c.len;i++){ if(used[i]) return; }
    for(var j=c.at;j<c.at+c.len;j++) used[j]=1;
    var already = added.some(function(a){ return N(a)===N(c.K); });
    if(!already) added.push(c.K);
    var span = st.slice(c.at, c.at+c.len);
    /* شيل من "senza" أي مكوّن اتفهم على إنه جزء من الإضافة (lattosio / glutine) */
    removed = removed.filter(function(r){
     var rt = toks(r).filter(function(w){ return w!=='senza'; }); if(!rt.length) return false;
     return !rt.every(function(w){ return span.some(function(s2){ return tokEq(w, s2); }); });
    });
   });
  }catch(e){ warn(e); }
  return {removed:removed, added:added};
 };

 /* =====================================================================
    B) زر "الشاشة الكاملة للكتابة" + لوحة الكتابة بالقلم S Pen
    ===================================================================== */
 var LS = 'bp_pen_cfg_v1', DEF = {v:2, w:3.2, touch:false, penOnly:false, max:false, auto:true, delay:650, pressure:1, predict:true, predictMs:28, smooth:0.2, color:'#101828', lines:true, fs:0, lang:'auto', model:'auto', nl:false, closeAfter:false, imgMax:1024, quality:0.72, scale:'auto', raw:true, palm:true, bar:'d', size:'m', ghost:true}, cfg = Object.assign({}, DEF);
 try{ Object.assign(cfg, JSON.parse(localStorage.getItem(LS)||'{}')); }catch(e){}
 if(!cfg.v || cfg.v < 2){ cfg.v = 2; if(cfg.delay === 800) cfg.delay = 650; }
 if(/^gemini-2/.test(String(cfg.model||''))) cfg.model = 'auto'; /* gemini-2.x spenti da Google */
 function saveCfg(){ try{ localStorage.setItem(LS, JSON.stringify(cfg)); }catch(e){} }
 var root = document.documentElement;
 function applyMax(){ root.classList.toggle('bp-max', !!cfg.max); var b=document.getElementById('bpMaxBtn'); if(b) b.textContent = cfg.max ? '▾ Menu' : '⛶ Max'; }
 function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

 /* ---------- أيقونات SVG (واضحة على كل الأجهزة بدل الإيموجي) ---------- */
 var IC = {
  grip:'<circle cx="9" cy="5" r="1.6"/><circle cx="15" cy="5" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="19" r="1.6"/><circle cx="15" cy="19" r="1.6"/>',
  close:'<path d="M6 6l12 12M18 6L6 18"/>',
  dock:'<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M3.5 13h17"/><path d="M12 15.5v2.5m-1.6-1l1.6 1.6 1.6-1.6" />',
  full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h9.5a6.5 6.5 0 010 13H11"/>',
  redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9h-9.5a6.5 6.5 0 000 13H13"/>',
  erase:'<path d="M7 21h11"/><path d="M5.2 14.3l7.5-7.5a2 2 0 012.8 0l3 3a2 2 0 010 2.8L11.3 19H8.2l-3-3a2 2 0 010-1.7z"/><path d="M9.5 10.5l5 5"/>',
  touch:'<path d="M9 11V5.5a1.9 1.9 0 013.8 0V11"/><path d="M12.8 10.5a1.9 1.9 0 013.8 .4V12a1.9 1.9 0 013.4 1.2v2.6a6 6 0 01-6 6h-1.6a6 6 0 01-4.7-2.3L4.6 15a1.9 1.9 0 013-2.3L9 14"/>',
  bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
  bs:'<path d="M21 5H9l-6 7 6 7h12z"/><path d="M16 9.5l-5 5M11 9.5l5 5"/>',
  nl:'<path d="M20 4v7a4 4 0 01-4 4H4"/><path d="M8 11l-4 4 4 4"/>',
  trash:'<path d="M3.5 6h17M9 6V4h6v2M6 6l1 14h10l1-14M10 10.5v6M14 10.5v6"/>'
 };
 function ic(n){ return '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>'; }
 function ib(a, icn, title, cls){ return '<button type="button" class="ib' + (cls ? ' ' + cls : '') + '" data-a="' + a + '" title="' + title + '" aria-label="' + title + '">' + ic(icn) + '</button>'; }
 function tb(t, icn, title){ return '<button type="button" class="tb" data-t="' + t + '" title="' + title + '" aria-label="' + title + '">' + ic(icn) + '</button>'; }
 var PAL = ['#101828','#1d4ed8','#dc2626','#15803d','#7c3aed','#ea580c','#0891b2','#be185d'], QCOL = PAL.slice(0, 4), QW = [1.6, 3.2, 5, 7.5];

 /* ---------- الحالة ---------- */
 var ov, cv, cv2, ctx, c2, wrap, hintEl, msgEl, txRow, txBox, latEl, sp, goBtn;
 var strokes = [], hist = [], redoS = [], cur = null, activeId = null, erasing = false, eraserTool = false, eraseBuf = [];
 var penSeen = false, penNear = false, lastPen = 0;
 var dpr = 1, baseW = 0, cssW = 0, cssH = 0, rect = {left:0, top:0}, paper = null;
 var predBox = null, pend = null, pendT = 0, ringBox = null, rafR = 0;
 var autoT = 0, recBusy = 0, msgT = 0, tabNow = 'pen', pvc = null, pvS = [], pvAct = null, diagT = 0;
 var diag = {type:'—', press:0, tilt:0, hz:0, ms:0, n:0, t0:0, tl:0, desync:false};
 var stats = {n:0, sum:0, last:0, fail:0, model:''};
 var RAWOK = ('onpointerrawupdate' in window) && window.isSecureContext !== false;
 function useRaw(){ return !!cfg.raw && RAWOK; }

 /* ---------- البناء ---------- */
 function build(){
  if(ov) return;
  ov = document.createElement('div'); ov.id = 'bpInk'; ov.className = 'no-print'; ov.setAttribute('dir', 'ltr');
  ov.innerHTML = '<div class="ink-bar">' +
   '<button type="button" class="ib grip" data-a="grip" title="Trascina · اسحب لتحريك اللوحة" aria-label="move">' + ic('grip') + '</button>' +
   ib('close', 'close', 'Chiudi · إغلاق') + ib('bottom', 'dock', 'In basso · انزل لأسفل الشاشة') + ib('full', 'full', 'Schermo intero · ملء الشاشة') +
   '<span class="vsep"></span>' +
   ib('undo', 'undo', 'Annulla · تراجع') + ib('redo', 'redo', 'Ripeti · إعادة') + ib('erase', 'erase', 'Gomma · ممحاة') +
   '<span class="vsep"></span>' +
   '<button type="button" class="ib" data-a="width" title="Spessore · سمك الخط" aria-label="width"><span class="wdot"></span></button>' +
   '<button type="button" class="ib" data-a="color" title="Colore · لون الحبر" aria-label="color"><span class="cdot"></span></button>' +
   '<span class="vsep"></span>' +
   ib('touch', 'touch', 'Dito · الكتابة بالإصبع') + ib('auto', 'bolt', 'Conversione automatica · تحويل تلقائي لنص') + ib('set', 'sliders', 'Impostazioni · الإعدادات') + ib('clear', 'trash', 'Cancella tutto · مسح الكل') +
   '</div>' +
   '<div class="ink-txt"><div class="pg"></div><div class="tx ph"></div><span class="lat" hidden></span>' + tb('bs', 'bs', 'Cancella ultima parola · امسح آخر كلمة') + tb('nl', 'nl', 'A capo · سطر جديد') + tb('cl', 'trash', 'Pulisci testo · امسح النص') + '</div>' +
   '<div class="ink-wrap"><canvas class="base"></canvas><canvas class="live"></canvas>' +
   '<div class="ink-hint">✍️ Scrivi qui con la penna come su carta<br>اكتب الطلب هنا بالقلم</div><div class="ink-msg"></div>' +
   '<div class="rz rz-tl" data-rz="tl"></div><div class="rz rz-br" data-rz="br"></div><div class="ink-set"></div></div>' +
   '<div class="ink-footer">' +
   '<button type="button" class="ftr-btn ftr-ai" data-a="send-ai"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 1 0 20A10 10 0 0 1 12 2z"/><path d="M8 12h8M12 8v8"/></svg><span>استخراج بالذكاء الاصطناعي</span></button>' +
   '<button type="button" class="ftr-btn ftr-fast" data-a="send-fast"><svg viewBox="0 0 24 24"><polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg><span>استخراج سريع</span></button>' +
   '</div>';
  document.body.appendChild(ov);
  wrap = ov.querySelector('.ink-wrap'); cv = ov.querySelector('canvas.base'); cv2 = ov.querySelector('canvas.live');
  hintEl = ov.querySelector('.ink-hint'); msgEl = ov.querySelector('.ink-msg'); txRow = ov.querySelector('.ink-txt'); txBox = txRow.querySelector('.tx'); latEl = txRow.querySelector('.lat'); sp = ov.querySelector('.ink-set'); goBtn = ov.querySelector('.go');
  /* الطبقة الأساسية معتمة (أسرع)، وطبقة الحبر الحي شفافة + desynchronized = أقل تأخير ممكن */
  ctx = cv.getContext('2d', {alpha:false}) || cv.getContext('2d');
  c2 = cv2.getContext('2d', {alpha:true, desynchronized:true}) || cv2.getContext('2d');
  try{ diag.desync = !!(c2.getContextAttributes && c2.getContextAttributes().desynchronized); }catch(_){}
  applyCls(); buildSheet();
  ov.querySelector('.ink-txt').addEventListener('click', onTxt);
  ov.querySelector('.ink-bar').addEventListener('click', onBar);
  ov.querySelector('.ink-footer').addEventListener('click', onBar);
  var __ta = ta(); if(__ta) __ta.addEventListener('input', paintTxt);
  wireWin();
  try{ new ResizeObserver(function(){ if(ov.classList.contains('on')) fit(true); }).observe(wrap); }catch(_){}
  cv.addEventListener('pointerdown', down, {passive:false}); cv.addEventListener('pointermove', move, {passive:false}); cv.addEventListener('pointerrawupdate', move, {passive:false});
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
  ov.addEventListener('pointerover', function(e){ if(e.pointerType === 'pen'){ penNear = true; penSeen = true; lastPen = performance.now(); } }, {passive:true});
  ov.addEventListener('pointerleave', function(e){ if(e.pointerType === 'pen') penNear = false; }, {passive:true});
  ['contextmenu','selectstart','dragstart','gesturestart'].forEach(function(t){ ov.addEventListener(t, function(e){ e.preventDefault(); }); });
  window.addEventListener('resize', function(){ if(ov.classList.contains('on')){ applyWin(); fit(true); } });
  window.addEventListener('orientationchange', function(){ setTimeout(function(){ if(ov.classList.contains('on')){ applyWin(); fit(true); } }, 250); });
  document.addEventListener('keydown', function(e){
   if(!ov.classList.contains('on')) return;
   if(e.key === 'Escape'){ if(sp.classList.contains('on')) closeSet(); else closeInk(); return; }
   var tg = e.target && e.target.tagName; if(tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
   if((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')){ e.preventDefault(); if(e.shiftKey) doRedo(); else doUndo(); }
   else if((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')){ e.preventDefault(); doRedo(); }
  });
 }
 function applyCls(){
  if(!ov) return;
  ov.classList.toggle('th-l', cfg.bar === 'l');
  ov.classList.toggle('sz-s', cfg.size === 's'); ov.classList.toggle('sz-l', cfg.size === 'l');
 }
 function msg(t){ if(!msgEl) return; msgEl.textContent = t; msgEl.style.display = 'block'; clearTimeout(msgT); msgT = setTimeout(function(){ msgEl.style.display = 'none'; }, 2400); }

 /* ---------- الرسم ---------- */
 function buildPaper(){
  if(!cv || !cv.width) return;
  paper = document.createElement('canvas'); paper.width = cv.width; paper.height = cv.height;
  var pc = paper.getContext('2d'); pc.fillStyle = '#ffffff'; pc.fillRect(0, 0, paper.width, paper.height);
  if(cfg.lines !== false){
   pc.strokeStyle = '#cfdcf7'; pc.lineWidth = Math.max(1, dpr * .9); pc.beginPath();
   for(var ly = 56; ly < cssH; ly += 56){ var yy = Math.round(ly * dpr) + .5; pc.moveTo(0, yy); pc.lineTo(paper.width, yy); }
   pc.stroke();
  }
 }
 function fit(keep){
  if(!wrap) return;
  var w = wrap.clientWidth, h = wrap.clientHeight; if(!w || !h) return;
  var cap = cfg.scale === 'auto' ? 3 : (parseFloat(cfg.scale) || 2);
  dpr = Math.min(cap, window.devicePixelRatio || 1);
  if(keep && baseW && baseW !== w){ var k = w / baseW; strokes.forEach(function(s){ s.pts.forEach(function(p){ p[0] *= k; p[1] *= k; p[2] *= k; }); s.bb = null; }); }
  baseW = w; cssW = w; cssH = h;
  var W = Math.round(w * dpr), H = Math.round(h * dpr);
  if(cv.width !== W || cv.height !== H){ cv.width = W; cv.height = H; cv2.width = W; cv2.height = H; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); c2.setTransform(dpr, 0, 0, dpr, 0, 0);
  c2.lineCap = c2.lineJoin = 'round'; predBox = null; ringBox = null;
  rect = cv.getBoundingClientRect(); buildPaper(); redraw();
 }
 function drawStroke(c, s, ox, oy, sc, forceColor){
  var pts = s.pts; if(!pts.length) return;
  c.strokeStyle = c.fillStyle = forceColor || s.c; c.lineCap = 'round'; c.lineJoin = 'round';
  if(pts.length === 1){ c.beginPath(); c.arc((pts[0][0]-ox)*sc, (pts[0][1]-oy)*sc, Math.max(0.6, pts[0][2]*sc/2), 0, 6.2832); c.fill(); return; }
  for(var i=1;i<pts.length;i++){
   var a = pts[i-1], b = pts[i], pa = pts[i-2] || a;
   var m0x = (pa[0]+a[0])/2, m0y = (pa[1]+a[1])/2, m1x = (a[0]+b[0])/2, m1y = (a[1]+b[1])/2;
   c.lineWidth = Math.max(0.6, (a[2]+b[2])/2*sc);
   c.beginPath(); c.moveTo(((i===1?a[0]:m0x)-ox)*sc, ((i===1?a[1]:m0y)-oy)*sc);
   c.quadraticCurveTo((a[0]-ox)*sc, (a[1]-oy)*sc, (m1x-ox)*sc, (m1y-oy)*sc);
   c.stroke();
   if(i === pts.length-1){ c.beginPath(); c.moveTo((m1x-ox)*sc, (m1y-oy)*sc); c.lineTo((b[0]-ox)*sc, (b[1]-oy)*sc); c.stroke(); }
  }
 }
 /* قطعة واحدة جديدة من الخط الحي (نفس معادلة drawStroke بالظبط) */
 function seg(c, pts, i){
  var b = pts[i], a = pts[i-1], pa = pts[i-2] || a;
  c.lineWidth = Math.max(0.6, (a[2]+b[2])/2);
  c.beginPath(); c.moveTo((pa[0]+a[0])/2, (pa[1]+a[1])/2);
  c.quadraticCurveTo(a[0], a[1], (a[0]+b[0])/2, (a[1]+b[1])/2); c.stroke();
 }
 function inkColor(s){ return s.bad ? '#dc2626' : (s.sent && cfg.ghost !== false ? '#7b8db4' : s.c); }
 function redraw(){
  if(!ctx || !cv.width) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if(paper) ctx.drawImage(paper, 0, 0, cssW, cssH); else { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cssW, cssH); }
  for(var i=0;i<strokes.length;i++) drawStroke(ctx, strokes[i], 0, 0, 1, inkColor(strokes[i]));
  hintEl.classList.toggle('hide', strokes.length > 0 || !!cur);
 }
 function scheduleRedraw(){ if(rafR) return; rafR = requestAnimationFrame(function(){ rafR = 0; redraw(); }); }
 function bbOf(s){
  if(s.bb) return s.bb;
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  s.pts.forEach(function(p){ var r = p[2]/2; if(p[0]-r < x0) x0 = p[0]-r; if(p[1]-r < y0) y0 = p[1]-r; if(p[0]+r > x1) x1 = p[0]+r; if(p[1]+r > y1) y1 = p[1]+r; });
  return (s.bb = [x0, y0, x1, y1]);
 }
 function widthFor(e){
  var pr = e.pressure; if(!(pr > 0)) pr = 0.5;
  var f = 1;
  if(e.pointerType === 'pen'){ f = 1 + ((0.35 + Math.pow(pr, 0.8) * 1.5) - 1) * (cfg.pressure == null ? 1 : cfg.pressure); if(f < 0.25) f = 0.25; }
  var w = cfg.w * f;
  if(e.pointerType === 'pen' && e.tiltX != null){ var tl = Math.min(1, Math.hypot(e.tiltX||0, e.tiltY||0)/90); w *= (1 + tl*0.4); }
  return w;
 }
 function P(e){ return [e.clientX - rect.left, e.clientY - rect.top, widthFor(e), e.timeStamp]; }
 function allowed(e){
  var now = performance.now();
  if(e.pointerType === 'pen'){ penSeen = true; lastPen = now; return true; }
  if(e.pointerType === 'mouse') return true;
  if(cfg.touch) return true;
  if(cfg.penOnly) return false;
  if(cfg.palm === false) return true;
  if((e.width > 34 || e.height > 34) && e.pointerType === 'touch') return false; /* كف اليد = مساحة لمس كبيرة */
  if(penNear && now - lastPen < 4000) return false;
  if(penSeen && now - lastPen < 30000) return false; /* palm rejection بعد استخدام القلم */
  return true;
 }
 function segDist(px, py, a, b){
  var dx = b[0]-a[0], dy = b[1]-a[1], l2 = dx*dx + dy*dy, t = l2 ? ((px-a[0])*dx + (py-a[1])*dy)/l2 : 0; t = t < 0 ? 0 : (t > 1 ? 1 : t);
  return Math.hypot(px - (a[0]+t*dx), py - (a[1]+t*dy));
 }
 function eraseAt(x, y){
  var R = 16, hit = false;
  for(var i = strokes.length-1; i >= 0; i--){
   var s = strokes[i], bb = bbOf(s);
   if(x < bb[0]-R || x > bb[2]+R || y < bb[1]-R || y > bb[3]+R) continue;
   var pts = s.pts, h = false;
   if(pts.length === 1) h = Math.hypot(pts[0][0]-x, pts[0][1]-y) < R;
   else for(var j = 1; j < pts.length; j++){ if(segDist(x, y, pts[j-1], pts[j]) < R){ h = true; break; } }
   if(h){ strokes.splice(i, 1); eraseBuf.push({s:s, i:i}); hit = true; }
  }
  if(hit) scheduleRedraw();
 }
 function ring(x, y){
  if(ringBox) c2.clearRect(ringBox[0], ringBox[1], ringBox[2], ringBox[3]);
  c2.save(); c2.strokeStyle = '#64748b'; c2.lineWidth = 1.5; c2.setLineDash([4, 3]); c2.beginPath(); c2.arc(x, y, 16, 0, 6.2832); c2.stroke(); c2.restore();
  ringBox = [Math.floor(x-20), Math.floor(y-20), 40, 40];
 }
 function clearRing(){ if(ringBox){ c2.clearRect(ringBox[0], ringBox[1], ringBox[2], ringBox[3]); ringBox = null; } }
 function flushLive(){
  pendT = 0; if(!pend) return; var b = pend; pend = null;
  c2.clearRect(b[0], b[1], b[2]-b[0], b[3]-b[1]);
 }
 function down(e){
  if(!allowed(e)) return;
  if(activeId !== null) return;
  e.preventDefault();
  if(pend) flushLive();
  clearTimeout(autoT);
  rect = cv.getBoundingClientRect();
  activeId = e.pointerId; try{ cv.setPointerCapture(e.pointerId); }catch(_){}
  diag.type = e.pointerType; diag.n = 0; diag.t0 = e.timeStamp; diag.tl = e.timeStamp;
  erasing = eraserTool || !!(e.buttons & 32) || e.button === 5 || (e.pointerType === 'pen' && (e.buttons & 2));
  var p = P(e);
  if(erasing){ cur = null; eraseBuf = []; eraseAt(p[0], p[1]); ring(p[0], p[1]); return; }
  cur = {c:cfg.color || '#101828', pts:[p], bb:[p[0]-p[2], p[1]-p[2], p[0]+p[2], p[1]+p[2]]};
  strokes.push(cur); redoS.length = 0;
  c2.strokeStyle = c2.fillStyle = cur.c; c2.lineCap = c2.lineJoin = 'round';
  c2.beginPath(); c2.arc(p[0], p[1], Math.max(0.6, p[2]/2), 0, 6.2832); c2.fill();
  hintEl.classList.add('hide');
 }
 function move(e){
  if(e.pointerId !== activeId) return;
  if((e.type === 'pointerrawupdate') !== useRaw()) return;
  var t0 = performance.now();
  var evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || []; if(!evs.length) evs = [e];
  var i, p;
  if(e.pointerType === 'pen'){ if(e.pressure > 0 && e.pressure !== 0.5) diag.press = 1; if(e.tiltX || e.tiltY) diag.tilt = 1; }
  diag.n += evs.length; diag.tl = e.timeStamp;
  if(erasing){ for(i = 0; i < evs.length; i++){ p = P(evs[i]); eraseAt(p[0], p[1]); } ring(p[0], p[1]); return; }
  if(!cur) return;
  restorePred();
  var pts = cur.pts, sm = cfg.smooth == null ? 0.45 : cfg.smooth;
  for(i = 0; i < evs.length; i++){
   p = P(evs[i]); var last = pts[pts.length-1];
   if(Math.abs(p[0]-last[0]) + Math.abs(p[1]-last[1]) < 0.1) continue;
   p[2] = last[2]*sm + p[2]*(1-sm); /* تنعيم السمك */
   pts.push(p);
   var bb = cur.bb, r = p[2]; if(p[0]-r < bb[0]) bb[0] = p[0]-r; if(p[1]-r < bb[1]) bb[1] = p[1]-r; if(p[0]+r > bb[2]) bb[2] = p[0]+r; if(p[1]+r > bb[3]) bb[3] = p[1]+r;
   seg(c2, pts, pts.length-1);
  }
  tail(e);
  diag.ms = diag.ms * 0.8 + (performance.now() - t0) * 0.2;
 }
 /* التوقّع: ذيل صغير قدّام القلم، بيتمسح ويترسم تاني في مربع صغير بس (مش الشاشة كلها) */
 function tail(e){
  if(cfg.predict === false) return;
  try{
   var pts = cur.pts, n = pts.length, b = pts[n-1], a = pts[n-2] || b, lim = cfg.predictMs || 16, pp = [], i;
   var pe = (e.getPredictedEvents && e.getPredictedEvents()) || [];
   for(i = 0; i < pe.length && pp.length < 6; i++){ if(pe[i].timeStamp - e.timeStamp > lim) break; var q = P(pe[i]); q[2] = b[2]; pp.push(q); }
   if(!pp.length && n >= 2){
    var dt = b[3] - a[3];
    if(dt > 0.5 && dt < 60){
     var k = Math.min(lim, 40) / dt * 0.6, dx = (b[0]-a[0]) * k, dy = (b[1]-a[1]) * k, L = Math.hypot(dx, dy);
     if(L > 40){ dx *= 40/L; dy *= 40/L; }
     if(L > 0.5) pp.push([b[0]+dx, b[1]+dy, b[2]]);
    }
   }
   var mx = (a[0]+b[0])/2, my = (a[1]+b[1])/2, x0 = Math.min(mx, b[0]), y0 = Math.min(my, b[1]), x1 = Math.max(mx, b[0]), y1 = Math.max(my, b[1]);
   c2.lineWidth = Math.max(0.6, b[2]); c2.beginPath(); c2.moveTo(mx, my); c2.lineTo(b[0], b[1]);
   for(i = 0; i < pp.length; i++){ c2.lineTo(pp[i][0], pp[i][1]); if(pp[i][0] < x0) x0 = pp[i][0]; if(pp[i][1] < y0) y0 = pp[i][1]; if(pp[i][0] > x1) x1 = pp[i][0]; if(pp[i][1] > y1) y1 = pp[i][1]; }
   c2.stroke();
   var pad = b[2] + 3;
   predBox = [Math.floor(x0-pad), Math.floor(y0-pad), Math.ceil(x1+pad), Math.ceil(y1+pad)];
  }catch(_){ predBox = null; }
 }
 function restorePred(){
  if(!predBox || !cur){ predBox = null; return; }
  var B = predBox, w = B[2]-B[0], h = B[3]-B[1]; predBox = null;
  c2.save(); c2.beginPath(); c2.rect(B[0], B[1], w, h); c2.clip(); c2.clearRect(B[0], B[1], w, h);
  var pts = cur.pts, n = pts.length;
  if(n === 1){ c2.beginPath(); c2.arc(pts[0][0], pts[0][1], Math.max(0.6, pts[0][2]/2), 0, 6.2832); c2.fill(); }
  else for(var i = Math.max(1, n-16); i < n; i++) seg(c2, pts, i);
  c2.restore();
 }
 function up(e){
  if(e.pointerId !== activeId) return;
  activeId = null; try{ cv.releasePointerCapture(e.pointerId); }catch(_){}
  var dur = diag.tl - diag.t0; if(dur > 100) diag.hz = Math.round(diag.n / (dur/1000));
  if(erasing){
   clearRing(); erasing = false;
   if(eraseBuf.length){ pushOp({t:'del', items:eraseBuf}); eraseBuf = []; }
   hintEl.classList.toggle('hide', strokes.length > 0);
   return;
  }
  var s = cur; cur = null; predBox = null;
  if(s){
   /* تثبيت الخط على الطبقة الأساسية ثم مسح الطبقة الحية بعد إطارين (بدون وميض) */
   drawStroke(ctx, s, 0, 0, 1, s.c);
   pushOp({t:'add', s:s});
   var bb = s.bb, m = 10; pend = [Math.floor(bb[0]-m), Math.floor(bb[1]-m), Math.ceil(bb[2]+m), Math.ceil(bb[3]+m)];
   if(!pendT) pendT = requestAnimationFrame(function(){ pendT = requestAnimationFrame(flushLive); });
   if(cfg.auto) scheduleAuto();
  }
  if(tabNow === 'diag' && sp.classList.contains('on')) updDiag();
 }

 /* ---------- تراجع / إعادة ---------- */
 function pushOp(op){ hist.push(op); if(hist.length > 200) hist.shift(); redoS.length = 0; syncBar(); }
 function doUndo(){
  var op = hist.pop(); if(!op) return;
  if(op.t === 'add'){ var i = strokes.indexOf(op.s); if(i >= 0) strokes.splice(i, 1); }
  else op.items.slice().reverse().forEach(function(it){ strokes.splice(Math.min(it.i, strokes.length), 0, it.s); });
  redoS.push(op); scheduleRedraw(); syncBar();
 }
 function doRedo(){
  var op = redoS.pop(); if(!op) return;
  if(op.t === 'add') strokes.push(op.s);
  else op.items.forEach(function(it){ var i = strokes.indexOf(it.s); if(i >= 0) strokes.splice(i, 1); });
  hist.push(op); scheduleRedraw(); syncBar();
  if(cfg.auto) scheduleAuto();
 }
 function dropStrokes(list){
  var set = new Set(list);
  strokes = strokes.filter(function(s){ return !set.has(s); });
  hist = hist.filter(function(op){ return !(op.t === 'add' && set.has(op.s)); });
  redoS = redoS.filter(function(op){ return !(op.t === 'add' && set.has(op.s)); });
 }

 /* ---------- شريط الأدوات ---------- */
 var lastGo = '';
 function syncBar(){
  if(!ov) return;
  ov.querySelectorAll('.ink-bar [data-a]').forEach(function(x){
   var a = x.getAttribute('data-a');
   if(a === 'erase') x.classList.toggle('act', eraserTool);
   else if(a === 'auto') x.classList.toggle('act', !!cfg.auto);
   else if(a === 'touch'){ x.classList.toggle('act', !!cfg.touch); x.title = cfg.touch ? 'Dito: ON · الإصبع شغال' : 'Dito: auto (solo penna) · القلم فقط'; }
   else if(a === 'undo') x.disabled = !hist.length;
   else if(a === 'redo') x.disabled = !redoS.length;
   else if(a === 'set') x.classList.toggle('act', sp.classList.contains('on'));
   else if(a === 'width'){ var d = x.querySelector('.wdot'), sz = Math.round(Math.max(4, Math.min(22, 3 + cfg.w * 2.2))); d.style.width = d.style.height = sz + 'px'; }
   else if(a === 'color') x.querySelector('.cdot').style.background = cfg.color || '#101828';
  });
  /* زر go أُزيل من الشريط — الأزرار الآن في ink-footer */
 }
 function onBar(e){
  var b = e.target.closest('button'); if(!b) return; var a = b.getAttribute('data-a');
  if(a === 'close') closeInk();
  else if(a === 'undo') doUndo();
  else if(a === 'redo') doRedo();
  else if(a === 'clear'){ if(!strokes.length || confirm('Cancellare tutto? · مسح كل الكتابة؟')){ strokes = []; hist = []; redoS = []; scheduleRedraw(); syncBar(); } }
  else if(a === 'erase'){ eraserTool = !eraserTool; syncBar(); msg(eraserTool ? '🧽 Gomma ON · الممحاة شغالة' : '✍️ Penna'); }
  else if(a === 'width'){ var nx = QW.filter(function(v){ return v > cfg.w + 0.05; })[0]; cfg.w = nx || QW[0]; saveCfg(); syncBar(); syncSet(); msg('Spessore · السمك ' + cfg.w.toFixed(1)); }
  else if(a === 'color'){ var ci = QCOL.indexOf(cfg.color); cfg.color = QCOL[(ci + 1) % QCOL.length]; saveCfg(); syncBar(); syncSet(); }
  else if(a === 'touch'){ cfg.touch = !cfg.touch; if(cfg.touch) cfg.penOnly = false; saveCfg(); syncBar(); syncSet(); msg(cfg.touch ? '☝️ Dito attivo · الإصبع شغال' : '🖊️ Solo penna (anti-palmo) · القلم فقط'); }
  else if(a === 'set'){ if(sp.classList.contains('on')) closeSet(); else openSet(); }
  else if(a === 'auto'){ cfg.auto = !cfg.auto; saveCfg(); syncBar(); syncSet(); msg(cfg.auto ? '⚡ Auto: la scrittura diventa testo · التحويل التلقائي شغال' : '✍️ Auto OFF'); if(cfg.auto) scheduleAuto(); }
  else if(a === 'send'){ if(cfg.auto) extractNow(); else sendInk(); }
  else if(a === 'send-fast'){ sendInk(); }
  else if(a === 'send-ai'){ extractNow(); }
  else if(a === 'bottom'){ var W = innerWidth, H = innerHeight, w = cfg.win || {}; var hh = Math.min(H-40, Math.max(160, w.h || Math.round(H*.85))); cfg.win = {x:0, w:W, h:hh, y:H-hh}; saveCfg(); applyWin(); }
  else if(a === 'full'){ var W2 = innerWidth, H2 = innerHeight, c = cfg.win || {}; if(c.full){ cfg.win = Object.assign({}, c.prev || {x:0, w:W2, h:Math.round(H2*.55), y:H2-Math.round(H2*.55)}); } else { cfg.win = {x:0, y:0, w:W2, h:H2, full:1, prev:{x:c.x, y:c.y, w:c.w, h:c.h}}; } saveCfg(); applyWin(); }
 }

 /* =====================================================================
    شاشة الإعدادات v2: Bottom sheet بأربع تبويبات + إعدادات جاهزة + لوحة تجربة + تشخيص
    ===================================================================== */
 var FMT = {
  w:function(v){ return (+v).toFixed(1); }, pressure:function(v){ return +v === 0 ? 'ثابت' : (+v).toFixed(1) + '×'; },
  smooth:function(v){ return Math.round(v*100) + '%'; }, delay:function(v){ return v + ' ms'; }, predictMs:function(v){ return v + ' ms'; },
  fs:function(v){ return +v === 0 ? 'تلقائي' : v + 'px'; }, imgMax:function(v){ return v + 'px'; }, quality:function(v){ return Math.round(v*100) + '%'; }
 };
 var GET = {
  mode:function(){ return String(!!cfg.auto); },
  touchMode:function(){ return cfg.touch ? 'touch' : (cfg.penOnly ? 'pen' : 'auto'); }
 };
 function getK(k){ return GET[k] ? GET[k]() : cfg[k]; }
 var PRE = [
  {id:'fast', n:'⚡ أسرع', v:{delay:450, model:'gemini-flash-lite-latest', imgMax:800, quality:0.65, predict:true, predictMs:20}},
  {id:'bal', n:'⚖️ متوازن', v:{delay:650, model:'auto', imgMax:1024, quality:0.72, predict:true, predictMs:16}},
  {id:'acc', n:'🎯 أدق', v:{delay:1000, model:'gemini-flash-latest', imgMax:1400, quality:0.85, predict:true, predictMs:12}},
  {id:'spen', n:'🖊️ S Pen', v:{penOnly:true, touch:false, palm:true, pressure:1.2, smooth:0.4, w:3.2}},
  {id:'fing', n:'☝️ إصبع', v:{touch:true, penOnly:false, pressure:0, smooth:0.5, w:4}}
 ];
 function swr(k, l, h){ return '<div class="st"><div class="lb">' + l + (h ? '<small>' + h + '</small>' : '') + '</div><label class="sw"><input type="checkbox" data-k="' + k + '"><i></i></label></div>'; }
 function rgr(k, l, mn, mx, st, h){ return '<div class="st"><div class="lb">' + l + (h ? '<small>' + h + '</small>' : '') + '</div><div class="rg"><button type="button" data-step="-1" data-for="' + k + '">−</button><input type="range" data-k="' + k + '" min="' + mn + '" max="' + mx + '" step="' + st + '"><button type="button" data-step="1" data-for="' + k + '">+</button><b data-o="' + k + '"></b></div></div>'; }
 function sgr(k, l, o, h){ return '<div class="st col"><div class="lb">' + l + (h ? '<small>' + h + '</small>' : '') + '</div><div class="sg" data-k="' + k + '">' + o.map(function(x){ return '<button type="button" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>'; }
 function tabPen(){
  return '<div class="pv"><span>✍️ جرّب هنا</span><button type="button" data-sa="pvclear" aria-label="clear">↺</button><canvas></canvas></div>' +
   '<div class="sec">🖊️ الخط</div>' +
   rgr('w', 'سمك الخط', 1.2, 10, 0.2) +
   rgr('pressure', 'حساسية الضغط', 0, 2, 0.1, 'صفر = سمك ثابت بغض النظر عن الضغط') +
   rgr('smooth', 'تنعيم السمك', 0, 0.8, 0.05, 'أعلى = خط أنعم، أقل = أسرع في الاستجابة للضغط') +
   '<div class="st col"><div class="lb">🎨 لون الحبر</div><div class="cs">' + PAL.map(function(c){ return '<button type="button" data-c="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>'; }).join('') + '<input type="color" data-k="color" aria-label="custom color"></div></div>' +
   swr('lines', '📏 سطور الورقة') +
   '<div class="sec">⚡ الاستجابة</div>' +
   swr('predict', 'توقّع الحركة', 'بيرسم ذيل صغير قدّام القلم فيقلّل إحساس التأخير') +
   rgr('predictMs', 'مدى التوقّع', 4, 40, 2, 'أعلى = أسرع في الظاهر، بس ممكن ينحرف في المنحنيات') +
   swr('raw', 'الأحداث الخام (Raw)', RAWOK ? 'أقل تأخير ممكن، وبيعتمد على توقّع خاص بالتطبيق' : 'مش مدعومة في المتصفح ده');
 }
 function tabAi(){
  return sgr('mode', '🧠 طريقة الشغل', [['true', '⚡ نص تلقائي'], ['false', '🖼️ صورة (Leggi)']]) +
   rgr('delay', '⏱️ مهلة التحويل بعد رفع القلم', 300, 2500, 50, 'أقل = أسرع، بس ممكن يقطع الكلمة في النص') +
   sgr('lang', '🌐 لغة الكتابة', [['auto', 'تلقائي'], ['it', 'Italiano'], ['ar', 'العربية']]) +
   sgr('model', '🤖 نموذج القراءة', [['auto', 'تلقائي (الأسرع)'], ['gemini-flash-lite-latest', 'Flash-Lite ⚡'], ['gemini-flash-latest', 'Flash 🎯']]) +
   swr('nl', '↵ سطر جديد بعد كل تحويل', 'بدل المسافة بين الكلمات') +
   swr('ghost', '👻 لون باهت للخط أثناء القراءة', 'لتعرف ما أُرسل إلى جوجل') +
   '<div class="sec">📦 حجم الصورة المبعوتة</div>' +
   rgr('imgMax', 'أكبر بُعد', 600, 1800, 100, 'أصغر = رفع أسرع للإنترنت') +
   rgr('quality', 'جودة JPEG', 0.4, 0.95, 0.05) +
   '<button type="button" class="btn2" data-sa="test">🔌 اختبر الاتصال وقِس السرعة</button><div class="tout" id="bpTestOut"></div>';
 }
 function tabUi(){
  return sgr('touchMode', '☝️ اللمس بالإيد', [['auto', 'تلقائي'], ['pen', 'القلم فقط'], ['touch', 'القلم + إصبع']], 'التلقائي بيتجاهل الكف بعد استخدام القلم') +
   swr('palm', '🖐️ منع الكف (Palm rejection)', 'بيتجاهل اللمسات الكبيرة والقريبة من القلم') +
   '<div class="sec">🪟 الشكل</div>' +
   sgr('bar', 'شكل شريط الأدوات', [['d', '🌙 غامق'], ['l', '☀️ فاتح']]) +
   sgr('size', 'حجم الأزرار', [['s', 'صغير'], ['m', 'عادي'], ['l', 'كبير']]) +
   rgr('fs', '🔠 حجم نص الشريط', 0, 40, 2) +
   sgr('scale', 'دقة الرسم', [['auto', 'عالية'], ['2', 'متوسطة'], ['1.5', 'سريعة'], ['1', 'أخف']], 'دقة أقل = رسم أسرع على الأجهزة الضعيفة') +
   swr('closeAfter', '✖ اقفل اللوحة بعد الاستخراج') +
   '<div class="sec">🪟 مكان اللوحة</div><div class="sg"><button type="button" data-sa="dockb">⬇ أسفل الشاشة</button><button type="button" data-sa="fullw">⤢ ملء الشاشة</button><button type="button" data-sa="pos">↺ الوضع الافتراضي</button></div>';
 }
 function tabDiag(){
  var cells = [['type', 'نوع الإدخال'], ['press', 'حساسية الضغط'], ['tilt', 'ميل القلم'], ['hz', 'معدل العيّنات'], ['ms', 'زمن الرسم / حدث'], ['pred', 'توقّع المتصفح'], ['desync', 'رسم منخفض التأخير'], ['rawsup', 'أحداث خام'], ['dpr', 'دقة الرسم'], ['conv', 'عدد التحويلات'], ['avg', 'متوسط زمن التحويل'], ['model', 'آخر نموذج'], ['key', 'مفتاح Gemini']];
  return '<div class="st col"><div class="lb">📊 اكتب أي خط بالقلم وهتتحدّث القياسات<small>تساعدك هذه الأرقام على معرفة ما يبطّئ الاستجابة</small></div></div><div class="dg">' +
   cells.map(function(c){ return '<div class="dc"><small>' + c[1] + '</small><b data-d="' + c[0] + '">—</b></div>'; }).join('') + '</div>' +
   '<button type="button" class="btn2" data-sa="test">🔌 اختبر الاتصال وقِس السرعة</button><div class="tout" id="bpTestOut"></div>';
 }
 var TABS = [['pen', '✍️ القلم', tabPen], ['ai', '⚡ التحويل', tabAi], ['ui', '🪟 الشكل', tabUi], ['diag', '📊 تشخيص', tabDiag]];
 function buildSheet(){
  sp.innerHTML = '<div class="sh"><div class="sh-hd"><h3>⚙️ إعدادات لوحة القلم</h3><button type="button" class="x" data-sa="done" aria-label="close">✕</button></div>' +
   '<div class="sh-pre">' + PRE.map(function(p){ return '<button type="button" data-pre="' + p.id + '">' + p.n + '</button>'; }).join('') + '</div>' +
   '<div class="sh-tabs">' + TABS.map(function(t){ return '<button type="button" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
   '<div class="sh-bd"></div>' +
   '<div class="sh-ft"><button type="button" data-sa="reset">↺ رجّع الإعدادات</button><button type="button" class="pri" data-sa="done">✔ تمام</button></div></div>';
  sp.addEventListener('input', onSetInput);
  sp.addEventListener('click', onSetClick);
 }
 function renderTab(){
  var bd = sp.querySelector('.sh-bd'), t = TABS.filter(function(x){ return x[0] === tabNow; })[0] || TABS[0];
  stopDiag(); pvc = null; pvS = [];
  bd.innerHTML = t[2](); bd.scrollTop = 0;
  sp.querySelectorAll('.sh-tabs button').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-tab') === t[0]); });
  syncSet();
  if(t[0] === 'pen') initPv();
  if(t[0] === 'diag'){ updDiag(); diagT = setInterval(updDiag, 800); }
 }
 function stopDiag(){ if(diagT){ clearInterval(diagT); diagT = 0; } }
 function openSet(){ sp.classList.add('on'); renderTab(); syncBar(); }
 function closeSet(){ sp.classList.remove('on'); stopDiag(); syncBar(); }
 function syncSet(){
  if(!sp) return;
  sp.querySelectorAll('input[data-k]').forEach(function(x){
   var k = x.getAttribute('data-k'), v = getK(k);
   if(x.type === 'checkbox') x.checked = !!v; else x.value = v;
  });
  sp.querySelectorAll('.sg[data-k]').forEach(function(g){
   var v = String(getK(g.getAttribute('data-k')));
   g.querySelectorAll('button[data-v]').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-v') === v); });
  });
  sp.querySelectorAll('b[data-o]').forEach(function(b){ var k = b.getAttribute('data-o'); b.textContent = (FMT[k] || String)(cfg[k]); });
  sp.querySelectorAll('.cs button[data-c]').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-c').toLowerCase() === String(cfg.color).toLowerCase()); });
  sp.querySelectorAll('.sh-pre button').forEach(function(b){
   var p = PRE.filter(function(x){ return x.id === b.getAttribute('data-pre'); })[0];
   b.classList.toggle('on', !!p && Object.keys(p.v).every(function(k){ return cfg[k] === p.v[k]; }));
  });
 }
 function setKey(k, v){
  if(k === 'mode'){ cfg.auto = (v === 'true' || v === true); if(cfg.auto) scheduleAuto(); }
  else if(k === 'touchMode'){ cfg.touch = v === 'touch'; cfg.penOnly = v === 'pen'; }
  else cfg[k] = v;
  saveCfg();
  if(k === 'lines'){ buildPaper(); scheduleRedraw(); }
  else if(k === 'fs') paintTxt();
  else if(k === 'scale') fit(false);
  else if(k === 'bar' || k === 'size') applyCls();
  if(k === 'color' || k === 'w' || k === 'pressure' || k === 'smooth') drawPv();
  syncSet(); syncBar();
 }
 function onSetInput(e){
  var x = e.target.closest('input[data-k]'); if(!x) return; var k = x.getAttribute('data-k');
  if(x.type === 'checkbox') setKey(k, x.checked); else if(x.type === 'range') setKey(k, Number(x.value)); else setKey(k, x.value);
 }
 function decimals(st){ var s = String(st), i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; }
 function onSetClick(e){
  if(e.target === sp){ closeSet(); return; }
  var b;
  if((b = e.target.closest('[data-tab]'))){ tabNow = b.getAttribute('data-tab'); renderTab(); return; }
  if((b = e.target.closest('[data-pre]'))){ var p = PRE.filter(function(x){ return x.id === b.getAttribute('data-pre'); })[0]; if(p){ Object.keys(p.v).forEach(function(k){ cfg[k] = p.v[k]; }); saveCfg(); applyCls(); drawPv(); paintTxt(); syncSet(); syncBar(); msg('✔ ' + p.n); } return; }
  if((b = e.target.closest('.sg button[data-v]'))){ var g = b.closest('.sg'); if(g && g.getAttribute('data-k')) setKey(g.getAttribute('data-k'), b.getAttribute('data-v')); return; }
  if((b = e.target.closest('.cs button[data-c]'))){ setKey('color', b.getAttribute('data-c')); return; }
  if((b = e.target.closest('[data-step]'))){
   var k = b.getAttribute('data-for'), r = sp.querySelector('input[type=range][data-k="' + k + '"]'); if(!r) return;
   var st = parseFloat(r.step) || 1, nv = Number(r.value) + (b.getAttribute('data-step') === '1' ? st : -st);
   nv = Math.min(Number(r.max), Math.max(Number(r.min), nv)); setKey(k, Number(nv.toFixed(decimals(r.step)))); return;
  }
  if((b = e.target.closest('[data-sa]'))){
   var a = b.getAttribute('data-sa');
   if(a === 'done') closeSet();
   else if(a === 'pos'){ cfg.win = null; saveCfg(); applyWin(); }
   else if(a === 'dockb'){ var bt = ov.querySelector('[data-a="bottom"]'); if(bt) bt.click(); }
   else if(a === 'fullw'){ var fb = ov.querySelector('[data-a="full"]'); if(fb) fb.click(); }
   else if(a === 'reset'){ var w = cfg.win; cfg = Object.assign({}, DEF, {win:w}); saveCfg(); applyCls(); buildPaper(); scheduleRedraw(); paintTxt(); syncSet(); syncBar(); drawPv(); }
   else if(a === 'pvclear'){ pvS = []; drawPv(); }
   else if(a === 'test') testConn();
  }
 }
 /* لوحة تجربة صغيرة جوه الإعدادات: بتتأثر فوراً بالسمك والضغط واللون */
 function initPv(){
  var c = sp.querySelector('.pv canvas'); if(!c) return; pvc = c;
  var d = Math.min(2, window.devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight; c.width = Math.round(W*d); c.height = Math.round(H*d);
  function pt(e, r){ return [e.clientX - r.left, e.clientY - r.top, widthFor(e), e.timeStamp]; }
  c.addEventListener('pointerdown', function(e){
   e.preventDefault(); if(pvAct !== null) return; pvAct = e.pointerId; try{ c.setPointerCapture(e.pointerId); }catch(_){}
   var r = c.getBoundingClientRect(); pvS.push({c:cfg.color, pts:[pt(e, r)]}); drawPv();
  });
  c.addEventListener('pointermove', function(e){
   if(e.pointerId !== pvAct) return; var r = c.getBoundingClientRect(), s = pvS[pvS.length-1], evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [e]; if(!evs.length) evs = [e];
   evs.forEach(function(ev){ var p = pt(ev, r), l = s.pts[s.pts.length-1]; if(Math.abs(p[0]-l[0]) + Math.abs(p[1]-l[1]) < 0.4) return; p[2] = l[2]*cfg.smooth + p[2]*(1-cfg.smooth); s.pts.push(p); });
   drawPv();
  });
  var end = function(e){ if(e.pointerId === pvAct) pvAct = null; };
  c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  drawPv();
 }
 function drawPv(){
  if(!pvc || !pvc.isConnected) return;
  var c = pvc.getContext('2d'), d = pvc.width / (pvc.clientWidth || 1), W = pvc.clientWidth, H = pvc.clientHeight;
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
  var pts = [], i, t, pr, f;
  for(i = 0; i <= 60; i++){ t = i / 60; pr = Math.sin(t * Math.PI); f = Math.max(0.25, 1 + ((0.35 + Math.pow(pr, 0.8) * 1.5) - 1) * cfg.pressure); pts.push([14 + t * (W - 28), H * 0.5 + Math.sin(t * Math.PI * 3) * H * 0.2, cfg.w * f]); }
  drawStroke(c, {pts:pts, c:cfg.color}, 0, 0, 1);
  pvS.forEach(function(s){ drawStroke(c, s, 0, 0, 1); });
 }
 function updDiag(){
  if(!sp || !sp.classList.contains('on') || tabNow !== 'diag') return;
  var ki = keyInfo(), avg = stats.n ? Math.round(stats.sum / stats.n) : 0;
  var v = {
   type:[diag.type, ''], press:[diag.press ? 'مدعوم' : 'لسه ما اتقاسش', diag.press ? 'ok' : ''], tilt:[diag.tilt ? 'مدعوم' : 'لسه ما اتقاسش', diag.tilt ? 'ok' : ''],
   hz:[diag.hz ? diag.hz + ' Hz' : '—', diag.hz >= 120 ? 'ok' : ''], ms:[diag.ms ? diag.ms.toFixed(2) + ' ms' : '—', diag.ms && diag.ms < 4 ? 'ok' : ''],
   pred:[('getPredictedEvents' in PointerEvent.prototype) ? 'مدعوم' : 'لا (توقّع داخلي)', ('getPredictedEvents' in PointerEvent.prototype) ? 'ok' : ''],
   desync:[diag.desync ? 'شغّال' : 'مش مدعوم', diag.desync ? 'ok' : 'no'], rawsup:[RAWOK ? (cfg.raw ? 'شغّال' : 'مدعوم') : 'لا', RAWOK ? 'ok' : 'no'],
   dpr:[dpr.toFixed(2) + '× · ' + (cv ? cv.width + '×' + cv.height : ''), ''],
   conv:[stats.n + (stats.fail ? ' · فشل ' + stats.fail : ''), stats.fail ? 'no' : ''], avg:[avg ? avg + ' ms (آخر ' + Math.round(stats.last) + ')' : '—', avg && avg < 1500 ? 'ok' : ''],
   model:[stats.model || '—', ''], key:[ki.ok ? 'موجود' : 'ناقص', ki.ok ? 'ok' : 'no']
  };
  sp.querySelectorAll('b[data-d]').forEach(function(b){ var r = v[b.getAttribute('data-d')]; if(!r) return; b.textContent = r[0]; b.className = r[1] || ''; });
 }
 async function testConn(){
  var out = sp.querySelector('#bpTestOut'); if(!out) return; out.textContent = '⏳ ...';
  try{
   var c = document.createElement('canvas'); c.width = 360; c.height = 120; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 360, 120); x.fillStyle = '#000'; x.font = 'bold 64px sans-serif'; x.textBaseline = 'middle'; x.fillText('20:30', 24, 64);
   var t0 = performance.now(), r = await recognize(c.toDataURL('image/jpeg', 0.8).split(',')[1]), ms = Math.round(performance.now() - t0);
   out.innerHTML = '✅ ' + ms + ' ms · "' + esc(r) + '" · ' + esc(stats.model || '');
  }catch(er){ out.textContent = (er && er.message === 'nokey') ? '🔑 لا يوجد مفتاح Gemini (افتح ⚙️ AI وأدخل المفتاح)' : '❌ ' + (er && er.message || 'error'); }
  updDiag();
 }

 /* =====================================================================
    تحويل الكتابة لنص (Gemini): نموذج سريع أولاً + طلب احتياطي متوازي (hedge) لو اتأخر
    ===================================================================== */
 var PROMPT0 = 'Transcribe the handwritten text in this image exactly as written. Languages: Italian, Arabic, numbers, times (e.g. 20:30), phone numbers. Output ONLY the transcribed text with line breaks preserved. No quotes, no explanations, no markdown. If nothing is readable output nothing.';
 function prompt(){ var l = cfg.lang === 'it' ? ' The text is in Italian.' : (cfg.lang === 'ar' ? ' The text is in Arabic.' : ''); return PROMPT0 + l; }
 function ta(){ return document.getElementById('voiceSmartInput'); }
 function paintTxt(){
  if(!ov || !txBox) return; var t = ta(), v = t ? t.value : '';
  txBox.classList.toggle('ph', !v); txRow.classList.toggle('busy', !!recBusy);
  txBox.style.fontSize = cfg.fs ? cfg.fs + 'px' : '';
  txBox.textContent = v ? v.slice(-160) : '… il testo appare qui · النص هيظهر هنا';
 }
 function setTxt(v){ var t = ta(); if(!t) return; t.value = v; try{ t.dispatchEvent(new Event('input', {bubbles:true})); }catch(_){} paintTxt(); }
 function onTxt(e){
  var b = e.target.closest('button'); if(!b) return; var k = b.getAttribute('data-t'), t = ta(); if(!t) return;
  if(k === 'bs'){ var s0 = t.value.replace(/\s+$/,'').replace(/\S+$/,'').replace(/\s+$/,''); setTxt(s0 ? s0 + ' ' : ''); }
  else if(k === 'nl') setTxt(t.value.replace(/[ \t]+$/,'') + '\n');
  else if(k === 'cl'){ if(!t.value || confirm('Pulire il testo? · مسح النص؟')) setTxt(''); }
 }
 function keyInfo(){
  var k = ''; try{ k = ((document.getElementById('geminiApiKey')||{}).value || localStorage.getItem('bp_gemini_key') || '').trim(); }catch(_){}
  var proxy = false; try{ proxy = localStorage.getItem('bp_gemini_proxy') === '1'; }catch(_){}
  return {key:k, ok: !!k || proxy};
 }
 var dead = {}, mc = null, warmedAt = 0, HEDGE_MS = 2200;
 function mkErr(m, s){ var e = new Error(m); e.status = s; return e; }
 function isAuthErr(er){ return /api key|API_KEY|permission|unauth|forbidden/i.test(String(er && er.message || er)) || (er && (er.status === 401 || er.status === 403)); }
 function pickModels(key){
  if(cfg.model && cfg.model !== 'auto') return Promise.resolve([cfg.model]);
  if(mc && Date.now() - mc.t < 600000) return Promise.resolve(mc.list.filter(function(m){ return !dead[m]; }));
  var p0 = Promise.resolve([]);
  try{ if(typeof getAvailableGeminiModels === 'function') p0 = Promise.resolve(getAvailableGeminiModels(key)).catch(function(){ return []; }); }catch(_){}
  return p0.then(function(list){
   list = Array.isArray(list) ? list : [];
   var ok = ''; try{ ok = localStorage.getItem('bp_pen_model2') || ''; }catch(_){}
   var out = []; function add(m){ if(m && !dead[m] && out.indexOf(m) < 0) out.push(m); }
   add(ok);
   list.filter(function(m){ return /flash-lite/.test(m); }).forEach(add); add('gemini-flash-lite-latest');
   list.filter(function(m){ return /flash/.test(m) && !/lite/.test(m); }).forEach(add); add('gemini-flash-latest');
   if(!out.length){ dead = {}; add('gemini-flash-lite-latest'); add('gemini-flash-latest'); }
   out = out.slice(0, 3); mc = {t:Date.now(), list:out}; return out;
  });
 }
 function callModel(model, data, key, ms){
  var ctl = new AbortController(), timer, to = new Promise(function(_, rej){ timer = setTimeout(function(){ try{ ctl.abort(); }catch(_){} rej(mkErr('timeout', 408)); }, ms); });
  var body = {contents:[{role:'user', parts:[{inline_data:{mime_type:'image/jpeg', data:data}}, {text:prompt()}]}], generationConfig:{temperature:0, maxOutputTokens:256}};
  var p = fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + encodeURIComponent(key), {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body), signal:ctl.signal})
   .then(function(r){ return r.json().then(function(j){ if(j && j.error) throw mkErr(j.error.message || 'err', j.error.code || r.status); if(!r.ok) throw mkErr('http ' + r.status, r.status); return j; }); });
  var pr = Promise.race([p, to]).then(function(j){
   clearTimeout(timer);
   var parts = (j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
   return parts.filter(function(x){ return !x.thought && typeof x.text === 'string'; }).map(function(x){ return x.text; }).join('').replace(/^```\w*|```$/g, '').trim();
  }, function(er){ clearTimeout(timer); throw er; });
  return {p:pr, abort:function(){ try{ ctl.abort(); }catch(_){} }};
 }
 function recognize(data){
  var ki = keyInfo(); if(!ki.ok) return Promise.reject(new Error('nokey'));
  return pickModels(ki.key).then(function(models){
   return new Promise(function(resolve, reject){
    var launched = 0, fails = 0, done = false, timers = [], hs = [], last = null;
    function finish(fn, v){ if(done) return; done = true; timers.forEach(clearTimeout); hs.forEach(function(h){ h.abort(); }); fn(v); }
    function launch(){
     if(done || launched >= models.length) return;
     timers.forEach(clearTimeout); timers = [];
     var m = models[launched++], h = callModel(m, data, ki.key, 7000); hs.push(h);
     h.p.then(function(t){
      if(done) return; stats.model = m;
      if(cfg.model === 'auto'){ try{ localStorage.setItem('bp_pen_model2', m); }catch(_){} }
      finish(resolve, t);
     }, function(er){
      if(done) return; last = er; fails++;
      if(isAuthErr(er)){ finish(reject, er); return; }
      if(er && (er.status === 404 || /not found|no longer|deprecated|not supported/i.test(String(er.message)))){ dead[m] = 1; mc = null; }
      if(launched < models.length) launch(); else if(fails >= launched) finish(reject, last);
     });
     if(launched < models.length) timers.push(setTimeout(launch, HEDGE_MS));
    }
    launch();
   });
  });
 }
 function warm(){
  if(Date.now() - warmedAt < 300000) return; warmedAt = Date.now();
  try{ var l = document.createElement('link'); l.rel = 'preconnect'; l.href = 'https://generativelanguage.googleapis.com'; l.crossOrigin = ''; document.head.appendChild(l); }catch(_){}
  var ki = keyInfo(); if(ki.ok) pickModels(ki.key).catch(function(){});
 }
 function scheduleAuto(){ clearTimeout(autoT); autoT = setTimeout(convertNow, cfg.delay || 650); }
 async function convertNow(){
  if(!ov || !cfg.auto) return;
  if(recBusy){ scheduleAuto(); return; }
  var batch = strokes.filter(function(s){ return !s.bad && !s.sent; }); if(!batch.length) return;
  recBusy = 1; batch.forEach(function(s){ s.sent = 1; }); scheduleRedraw(); paintTxt();
  var t0 = performance.now();
  try{
   var txt = await recognize(exportB64(batch));
   stats.n++; stats.last = performance.now() - t0; stats.sum += stats.last;
   latEl.hidden = false; latEl.textContent = (stats.last/1000).toFixed(1) + 's';
   if(txt){
    var t = ta(), cur0 = t ? t.value : '', sep = (!cur0 || /\s$/.test(cur0)) ? '' : ' ';
    setTxt(cur0.replace(/[ \t]+$/,'') + (cur0 ? (cfg.nl ? '\n' : sep) : '') + txt.replace(/\s+$/,'') + (cfg.nl ? '\n' : ' '));
   }
   dropStrokes(batch); scheduleRedraw(); syncBar();
  }catch(er){
   stats.fail++; batch.forEach(function(s){ s.sent = 0; s.bad = 1; }); scheduleRedraw();
   msg(er && er.message === 'nokey' ? '🔑 Serve la Gemini API Key (⚙️ AI) · محتاج مفتاح Gemini' : '⚠️ Lettura non riuscita · ما اتقراش — اضغط ⚡ علشان تعيد');
   if(er && er.message === 'nokey'){ cfg.auto = false; saveCfg(); syncBar(); try{ var kb = document.getElementById('aiKeyBox'); if(kb) kb.classList.remove('hidden'); }catch(_){} }
  }finally{ recBusy = 0; paintTxt(); if(strokes.some(function(s){ return !s.bad && !s.sent; })) scheduleAuto(); }
 }
 async function extractNow(){
  clearTimeout(autoT);
  strokes.forEach(function(s){ if(s.bad) s.bad = 0; }); /* ⚡ = إعادة محاولة للخطوط اللي فشلت */
  var guard = 0; while((recBusy || strokes.some(function(s){ return !s.bad && !s.sent; })) && guard++ < 40){ if(!recBusy) await convertNow(); else await new Promise(function(r){ setTimeout(r, 120); }); }
  var t = ta(); if(!t || !t.value.trim()){ msg('✍️ Scrivi qualcosa prima · اكتب حاجة الأول'); return; }
  try{ if(typeof runFullOrderExtraction === 'function') runFullOrderExtraction(false); else if(window.runFullOrderExtraction) window.runFullOrderExtraction(false); }catch(er){ warn(er); }
  msg('✅ Estratto · اتعمل'); if(cfg.closeAfter) closeInk();
 }

 /* ---------- النافذة (سحب / تحجيم) ---------- */
 function applyWin(){
  var W = innerWidth, H = innerHeight, w = cfg.win || {};
  var ww = Math.min(W, Math.max(260, w.w || W)), hh = Math.min(H, Math.max(170, w.h || Math.round(H*.85)));
  var x = Math.min(Math.max(0, w.x == null ? 0 : w.x), W - ww), y = Math.min(Math.max(0, w.y == null ? H - hh : w.y), H - hh);
  ov.style.left = x+'px'; ov.style.top = y+'px'; ov.style.width = ww+'px'; ov.style.height = hh+'px';
  ov.style.borderRadius = (ww>=W && hh>=H) ? '0' : '16px';
  cfg.win = {x:x, y:y, w:ww, h:hh, full:w.full, prev:w.prev};
  if(cv && ov.classList.contains('on')) rect = cv.getBoundingClientRect();
 }
 function wireWin(){
  var grip = ov.querySelector('.grip'), drag = null;
  grip.addEventListener('pointerdown', function(e){
   e.preventDefault(); var w = cfg.win; drag = {id:e.pointerId, sx:e.clientX, sy:e.clientY, x:w.x, y:w.y};
   try{ grip.setPointerCapture(e.pointerId); }catch(_){}
  });
  grip.addEventListener('pointermove', function(e){ if(!drag || e.pointerId !== drag.id) return; cfg.win.x = drag.x + e.clientX - drag.sx; cfg.win.y = drag.y + e.clientY - drag.sy; cfg.win.full = 0; applyWin(); });
  function end(e){ if(drag && e.pointerId === drag.id){ drag = null; saveCfg(); } }
  grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
  ov.querySelectorAll('.rz').forEach(function(h){
   var d = null, kind = h.getAttribute('data-rz');
   h.addEventListener('pointerdown', function(e){ e.preventDefault(); e.stopPropagation(); var w = cfg.win; d = {id:e.pointerId, sx:e.clientX, sy:e.clientY, x:w.x, w:w.w, h:w.h}; try{ h.setPointerCapture(e.pointerId); }catch(_){} });
   h.addEventListener('pointermove', function(e){
    if(!d || e.pointerId !== d.id) return; var dx = e.clientX-d.sx, dy = e.clientY-d.sy, w = cfg.win; w.full = 0;
    if(kind === 'br'){ w.w = d.w+dx; w.h = d.h+dy; }
    else { w.w = d.w-dx; w.x = d.x+dx; w.h = d.h+dy; if(w.w < 260){ w.x -= 260-w.w; w.w = 260; } }
    applyWin();
   });
   function e2(e){ if(d && e.pointerId === d.id){ d = null; saveCfg(); } }
   h.addEventListener('pointerup', e2); h.addEventListener('pointercancel', e2);
  });
 }
 function openInk(){
  build(); ov.classList.add('on'); applyWin(); paintTxt(); syncBar(); warm();
  requestAnimationFrame(function(){ fit(true); });
 }
 function closeInk(){ if(!ov) return; closeSet(); ov.classList.remove('on'); }

 /* ---------- تصدير الصورة للتحويل (أصغر = أسرع) ---------- */
 function exportCanvas(SS){
  var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  SS.forEach(function(s){ s.pts.forEach(function(p){ minX = Math.min(minX, p[0]-p[2]); minY = Math.min(minY, p[1]-p[2]); maxX = Math.max(maxX, p[0]+p[2]); maxY = Math.max(maxY, p[1]+p[2]); }); });
  var pad = 28; minX = Math.max(0, minX-pad); minY = Math.max(0, minY-pad); maxX += pad; maxY += pad;
  var w = maxX-minX, h = maxY-minY, sc = Math.min(2, (cfg.imgMax || 1024) / Math.max(w, h));
  var c = document.createElement('canvas'); c.width = Math.max(32, Math.round(w*sc)); c.height = Math.max(32, Math.round(h*sc));
  var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  SS.forEach(function(s){ drawStroke(x, s, minX, minY, sc, '#000'); });
  return c;
 }
 function exportB64(list){ return exportCanvas(list || strokes).toDataURL('image/jpeg', cfg.quality || 0.72).split(',')[1]; }
 function exportBlob(cb, list){ exportCanvas(list || strokes).toBlob(function(b){ cb(b); }, 'image/jpeg', 0.85); }
 function sendInk(){
  if(!strokes.length){ msg('✍️ Scrivi qualcosa prima · اكتب حاجة الأول'); return; }
  exportBlob(function(blob){
   if(!blob){ msg('❌ Errore immagine'); return; }
   var f; try{ f = new File([blob], 'penna-' + Date.now() + '.jpg', {type:'image/jpeg'}); }catch(_){ f = blob; }
   closeInk();
   try{
    if(typeof processUploadedOrderImage === 'function') processUploadedOrderImage(f);
    else if(window.processUploadedOrderImage) window.processUploadedOrderImage(f);
   }catch(er){ warn(er); }
  });
 }
 window.bpInkOpen = openInk;

 /* --- تركيب الأزرار في شريط الأدوات + تحسين حقل الكتابة للقلم --- */
 function mount(){
  try{
   var bar = document.querySelector('#voiceOrderBox .voice-actions-bar');
   if(bar && !document.getElementById('bpInkBtn')){
    var anchor = document.getElementById('bpCamBtn');
    var b = document.createElement('button'); b.type = 'button'; b.id = 'bpInkBtn'; b.className = 'voice-btn bp-keep';
    b.textContent = '✍️ Penna'; b.title = 'Scrivi a schermo intero con la S Pen · اكتب بالقلم على شاشة كاملة';
    b.style.cssText = 'background:linear-gradient(135deg,#0f766e,#115e59)!important;color:#fff';
    b.onclick = openInk;
    if(anchor && anchor.parentNode === bar) bar.insertBefore(b, anchor); else bar.appendChild(b);
    var m = document.createElement('button'); m.type = 'button'; m.id = 'bpMaxBtn'; m.className = 'secondary bp-keep';
    m.title = 'Nascondi i pulsanti · إخفاء الأزرار لتكبير الكتابة';
    m.onclick = function(){ cfg.max = !cfg.max; saveCfg(); applyMax(); };
    bar.appendChild(m); applyMax();
   }
   var back = document.getElementById('bpSmartBack'); if(back) bpW.cls(back, 'bp-keep', true);
   var t = document.getElementById('voiceSmartInput');
   if(t && !t.__bpPen){
    t.__bpPen = 1;
    t.setAttribute('spellcheck','false'); t.setAttribute('autocorrect','off'); t.setAttribute('autocapitalize','sentences');
    t.setAttribute('inputmode','text'); t.setAttribute('enterkeyhint','send'); t.setAttribute('lang','it');
    /* القلم فوق الحقل = ركّز عليه فوراً علشان الكتابة اليدوية (Samsung) تشتغل من أول لمسة */
    t.addEventListener('pointerdown', function(e){ if(e.pointerType==='pen' && document.activeElement!==t){ try{ t.focus({preventScroll:true}); }catch(_){ t.focus(); } } }, {passive:true});
    t.addEventListener('pointerenter', function(e){ if(e.pointerType==='pen' && document.activeElement!==t){ try{ t.focus({preventScroll:true}); }catch(_){} } }, {passive:true});
   }
  }catch(e){ warn(e); }
 }
 mount(); setInterval(mount, 700);
})();
