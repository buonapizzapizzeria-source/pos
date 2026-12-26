
/* Annunci vocali (Piano): Pizzaiolo, Kebab/fritti e Consegna. Ogni dispositivo ha i suoi interruttori e le sue impostazioni (⚙️):
   ripetizione, soglia di ritardo e cosa viene detto. */
(function(){
 if(window.__bpAnn) return; window.__bpAnn = 1;
 var KON = 'bp_ann_on', KDONE = 'bp_ann_done', KCFG = 'bp_ann_cfg', on = false, lock = null, ST = {p: false, k: false, c: false}, LAST = {};
 var DEF = {rep: 2, from: 2, sNew: 1, sPrep: 0, nP: 'Pizzaiolo', nK: 'Kebab', nC: 'Consegna', num: 1, tipo: 1, nome: 1, righe: 1, fries: 1, late: 1, addr: 1};
 var CFG = Object.assign({}, DEF);
 try{
  on = localStorage.getItem(KON) === '1'; ST.p = localStorage.getItem('bp_ann_p') === '1'; ST.k = localStorage.getItem('bp_ann_k') === '1'; ST.c = localStorage.getItem('bp_ann_c') === '1';
  var c0 = JSON.parse(localStorage.getItem(KCFG) || 'null'); if(c0) Object.keys(DEF).forEach(function(k){ if(c0[k] !== undefined) CFG[k] = c0[k]; });
 }catch(e){}
 function nameOf(x){ var v = String(CFG['n' + x.toUpperCase()] || '').replace(/[<>]/g, '').trim(); return v || {p: 'Pizzaiolo', k: 'Kebab', c: 'Consegna'}[x]; }
 function saveCfg(){ try{ localStorage.setItem(KCFG, JSON.stringify(CFG)); }catch(e){} }
 function anyOn(){ return on || ST.p || ST.k || ST.c; }
 function wants(x){ return x === 'c' ? ST.c : (on || ST[x]); }
 function today(){ var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
 function done(){ try{ var o = JSON.parse(localStorage.getItem(KDONE) || '{}'); return o.d === today() ? o : {d: today(), k: {}}; }catch(e){ return {d: today(), k: {}}; } }
 function mark(D, k){ D.k[k] = 1; try{ localStorage.setItem(KDONE, JSON.stringify(D)); }catch(e){} }
 function chime(){ try{ var a = new (window.AudioContext || window.webkitAudioContext)(); [0, .18, .36].forEach(function(t, i){ var o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = [880, 1175, 1568][i]; g.gain.value = .25; o.start(a.currentTime + t); o.stop(a.currentTime + t + .15); }); setTimeout(function(){ try{ a.close(); }catch(e){} }, 1200); }catch(e){} }
 function voiceFor(l){ try{ var vs = speechSynthesis.getVoices() || [], re = l === 'ar' ? /^ar/i : /^it/i, v = null;
   if(l === 'ar') v = vs.filter(function(x){ return /^ar[-_]EG/i.test(x.lang); })[0]; if(!v) v = vs.filter(function(x){ return re.test(x.lang); })[0]; return v || null; }catch(e){ return null; } }
 function say(txt){
  try{
   if(window.bpDnd && bpDnd.pass) bpDnd.pass('ann', 15000);
   var segs = Array.isArray(txt) ? txt : [{l: 'it', t: txt}];
   if(window.bpLettura && window.bpLettura.cfg.src === 'az' && window.bpVoce){ window.bpVoce.play(segs, .95, device); return; }
   device(segs);
  }catch(e){ console.warn('[annunci]', e); }
 }
 function device(segs){
  try{
   if(!window.speechSynthesis) return;
   segs.forEach(function(g){
    if(!g || !String(g.t || '').trim()) return;
    var u = new SpeechSynthesisUtterance(String(g.t)), v = voiceFor(g.l);
    u.lang = v ? v.lang : (g.l === 'ar' ? 'ar-EG' : 'it-IT'); u.rate = .95; u.volume = 1; if(v) u.voice = v;
    speechSynthesis.speak(u);
   });
  }catch(e){ console.warn('[annunci]', e); }
 }
 function itemsOf(o){ try{ return (itemsByOrder.get(o.id) || []).filter(function(i){ return !bpIsSvc(i.product_name); }); }catch(e){ return []; } }
 function line(i){
  if(i && i.__fries) return i.__fries + ' patatine fritte';
  var q = Number(i.quantity || 1), p = {baseName: i.product_name, mods: []};
  try{ p = splitProductAndMods(i.product_name); }catch(e){}
  var nm = String(p.baseName || '').replace(/[½¼⅓]/g, ' ').replace(/\s+/g, ' ').trim();
  var sz = String(i.size || '').toLowerCase() === 'maxi' ? ' maxi' : '';
  var md = (p.mods || []).filter(function(m){ return /^\s*(senza|no|-)/i.test(m); }).map(function(m){ return String(m).replace(/^\s*-\s*/, 'senza '); });
  return q + ' ' + nm + sz + (md.length ? ', ' + md.join(', ') : '');
 }
 function station(i){ var w = {k: 'panino'}; try{ w = bpWorkCat(i); }catch(e){} if(w.k === 'pizza') return 'p'; if(w.k === 'panino' || w.k === 'fritto') return 'k'; return ''; }
 function tipo(o){ try{ var k = bpOrderKind(o); if(k === 'tavolo'){ var t = ''; try{ t = bpTableNo(o); }catch(e){} return 'tavolo' + (t ? ' ' + t : ''); } return k; }catch(e){ return ''; } }
 function isAr(t){ return /[\u0600-\u06FF]/.test(String(t || '')); }
 function tipoAr(t){ t = String(t || '').toLowerCase(); if(/^tavolo/.test(t)) return 'طاولة' + t.replace(/^tavolo/, ''); if(/consegna|domicilio/.test(t)) return 'توصيل'; if(/ritiro|asporto/.test(t)) return 'استلام'; return ''; }
 /* costruisce la frase in base alle impostazioni. ctx: {id, late, rep, prep, tipo, nome, items[], fn}. Se il nome chiamato e' in arabo, la cornice e' in arabo (voce araba), i nomi dei piatti restano in italiano */
 function egMode(who){ return isAr(who) || !!(window.bpLettura && window.bpLettura.cfg.lang === 'ar'); }
 function lineEg(x){
  var parts = String(x).split(/,\s*/), m = /^(\d+)\s+(.*)$/.exec(parts[0]), n = m ? +m[1] : 0, nm = m ? m[2] : parts[0], out = [];
  var NUM = ['صفر', 'واحد', 'اتنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة', 'عشرة'], mx = / maxi$/i.test(nm);
  if(n) out.push({l: 'ar', t: NUM[n] || String(n)});
  out.push({l: 'it', t: nm.replace(/ maxi$/i, '') + '.'}); if(mx) out.push({l: 'ar', t: 'ماكسي'});
  parts.slice(1).forEach(function(p){ var s = /^senza\s+(.*)$/i.exec(p); if(s) out.push({l: 'ar', t: 'من غير'}); out.push({l: 'it', t: (s ? s[1] : p) + '.'}); });
  return out;
 }
 function build(who, ctx){
  var segs = [], lines = (ctx.items || []).slice(); if(ctx.fn) lines.push(ctx.fn + ' patatine fritte');
  if(egMode(who)){
   var n = CFG.num ? ' رقم ' + ctx.id : '', t;
   if(ctx.prep) t = 'أوردر' + n + ' شغّال' + (CFG.late ? ' ومتأخر ' + ctx.late + ' دقيقة' : '') + '، جهّزه دلوقتي';
   else if(ctx.rep) t = 'أوردر' + n + (CFG.late ? ' متأخر ' + ctx.late + ' دقيقة' : ' لسه ما بدأش') + '، ابدأ دلوقتي';
   else t = 'ابدأ أوردر' + n + (CFG.late && ctx.late >= 2 ? '، متأخر ' + ctx.late + ' دقيقة' : '');
   var ta = CFG.tipo ? tipoAr(ctx.tipo) : '';
   if(!isAr(who)) segs.push({l: 'it', t: who + '!'});
   segs.push({l: 'ar', t: (isAr(who) ? who + '! ' : '') + t + (ta ? '، ' + ta : '')});
   if(CFG.nome && ctx.nome){ segs.push({l: 'ar', t: 'للعميل'}); segs.push({l: 'it', t: ctx.nome}); }
   (ctx.items || []).forEach(function(x){ segs = segs.concat(lineEg(x)); });
   if(ctx.fn) segs.push({l: 'ar', t: 'وبطاطس عدد ' + ctx.fn});
   return segs;
  }
  var num = CFG.num ? ' ' + ctx.id : '', t2;
  if(ctx.prep) t2 = 'Ordine' + num + ' in preparazione' + (CFG.late ? ', in ritardo di ' + ctx.late + ' minuti' : '') + '. Preparare subito';
  else if(ctx.rep) t2 = 'Ordine' + num + (CFG.late ? ' in ritardo di ' + ctx.late + ' minuti' : ' ancora da iniziare') + '. Inizia subito';
  else t2 = 'Inizia ordine' + num + (CFG.late && ctx.late >= 2 ? ', in ritardo di ' + ctx.late + ' minuti' : '');
  var ex = []; if(CFG.tipo && ctx.tipo) ex.push(ctx.tipo); if(CFG.nome && ctx.nome) ex.push('per ' + ctx.nome);
  return [{l: 'it', t: who + '! ' + t2 + (ex.length ? ', ' + ex.join(', ') : '') + (lines.length ? '. ' + lines.join('. ') : '') + '.'}];
 }
 function buildC(o, rep){
  var who = nameOf('c');
  if(egMode(who)){
   var segs = [{l: 'ar', t: (isAr(who) ? who + '! ' : '') + 'أوردر' + (CFG.num ? ' رقم ' + o.id : '') + (rep ? ' جاهز ومستني يتوصّل' : ' جاهز للتوصيل')}];
   if(!isAr(who)) segs.unshift({l: 'it', t: who + '!'});
   if(CFG.nome && o.customer_name){ segs.push({l: 'ar', t: 'للعميل'}); segs.push({l: 'it', t: String(o.customer_name)}); }
   if(CFG.addr && o.address) segs.push({l: 'it', t: String(o.address)});
   return segs;
  }
  var p = [rep ? 'Ordine' + (CFG.num ? ' ' + o.id : '') + ' ancora pronto, aspetta di partire' : 'Ordine' + (CFG.num ? ' ' + o.id : '') + ' pronto da consegnare'];
  if(CFG.nome && o.customer_name) p.push('per ' + o.customer_name);
  if(CFG.addr && o.address) p.push(String(o.address));
  return [{l: 'it', t: who + '! ' + p.join(', ') + '.'}];
 }
 function check(first, only){
  if(!(on || ST.p || ST.k) || !window.bpPiano) return;
  var P; try{ P = window.bpPiano.plan(); }catch(e){ return; }
  var D = done(), skipped = 0;
  P.rows.forEach(function(r){
   var prep = r.s === 'In preparazione';
   if(r.s === 'Nuovo' ? !CFG.sNew : (prep ? !CFG.sPrep : true)) return;
   var its = itemsOf(r.o), pz = its.filter(function(i){ return station(i) === 'p'; }), kb = its.filter(function(i){ return station(i) === 'k'; });
   var fn = 0; its.forEach(function(i){ try{ if(station(i) !== 'p') return; var w = bpWorkCat(i), fd = bpItemFD(i); fn += (fd && fd.menu ? (Number(fd.f) || 0) : 0) + (Number(w.fries) || 0); }catch(e){} });
   if(fn > 0) kb = kb.concat([{__fries: fn}]);
   [['p', prep ? r.start : r.benchStart, pz, 'Pizzaiolo'], ['k', prep ? r.start : r.stStart, kb, 'Kebab']].forEach(function(x){
    var key = x[0] + r.id; if(!wants(x[0]) || (only && only !== x[0]) || x[1] == null || !x[2].length || x[1] > P.now) return;
    var late = Math.round(P.now - x[1]), lines = [];
    if(prep && late < (+CFG.from || 1)) return;
    var fnn = 0;
    x[2].forEach(function(i){ if(i.__fries) fnn = i.__fries; else if(CFG.righe) lines.push(line(i)); });
    var ctx = {id: r.id, late: late, prep: prep, rep: false, tipo: tipo(r.o), nome: r.o.customer_name || '', items: lines, fn: CFG.fries ? fnn : 0};
    /* già annunciato ma ancora "Nuovo": ripete secondo le impostazioni finché non lo inizi */
    if(D.k[key]){
     if(first || !(+CFG.rep > 0) || late < (+CFG.from || 1)) return;
     var tn = Date.now(); if(LAST[key] && tn - LAST[key] < CFG.rep * 60000) return; LAST[key] = tn;
     ctx.rep = true; chime();
     var m2 = build(nameOf(x[0]), ctx);
     setTimeout(function(){ say(m2); }, 650);
     try{ if(typeof bpFlash === 'function') bpFlash('⏰ ' + nameOf(x[0]) + ' · #' + r.id + ' +' + late + "'"); }catch(e){}
     return;
    }
    mark(D, key); LAST[key] = Date.now();
    if(first){ skipped++; return; }
    chime();
    var msg = build(nameOf(x[0]), ctx);
    setTimeout(function(){ say(msg); }, 650);
    try{ if(typeof bpFlash === 'function') bpFlash('🔊 ' + nameOf(x[0]) + ' · #' + r.id); }catch(e){}
   });
  });
  if(first) say(egMode('') ? [{l: 'ar', t: skipped ? 'الإعلانات اشتغلت. فيه ' + skipped + ' تحضيرات لازم تبدأ، بصّوا على الخطة.' : 'الإعلانات الصوتية اشتغلت.'}] : (skipped ? 'Annunci attivi. Ci sono ' + skipped + ' preparazioni già da iniziare: guardate il Piano.' : 'Annunci vocali attivi.'));
 }
 /* Consegna: ordini a domicilio "Pronto" non ancora partiti ("In consegna"). Ripete finché cambiano stato */
 function stOf(o){ try{ return normStatus(o.status); }catch(e){ return String(o.status || ''); } }
 function checkC(first){
  if(!ST.c) return;
  var D = done(), t = Date.now(), n = 0, cut = t - 18 * 3600000, list = [];
  try{ list = (typeof orders !== 'undefined' && orders) ? orders : []; }catch(e){}
  list.forEach(function(o){
   if(!/consegna|domicilio/i.test(String(o.order_type || '')) || stOf(o) !== 'Pronto') return;
   var ca = o.created_at ? +new Date(o.created_at) : t; if(ca < cut) return;
   var key = 'c' + o.id, seen = !!D.k[key], rep = false;
   if(first){ n++; if(!seen) mark(D, key); LAST[key] = t; return; }
   if(seen){ if(!(+CFG.rep > 0)) return; if(LAST[key] && t - LAST[key] < CFG.rep * 60000) return; rep = true; }
   else mark(D, key);
   LAST[key] = t; chime();
   var m = buildC(o, rep);
   setTimeout(function(){ say(m); }, 650);
   try{ if(typeof bpFlash === 'function') bpFlash('🛵 Consegna · #' + o.id); }catch(e){}
  });
  if(first) say(egMode('') ? [{l: 'ar', t: n ? 'إعلانات التوصيل اشتغلت. فيه ' + n + ' أوردرات جاهزة للتوصيل.' : 'إعلانات التوصيل اشتغلت.'}] : (n ? 'Annunci consegna attivi. Ci sono ' + n + ' ordini pronti da consegnare.' : 'Annunci consegna attivi.'));
 }
 async function wake(){ try{ if(anyOn() && navigator.wakeLock && !lock){ lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', function(){ lock = null; }); } }catch(e){} }
 document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'visible') wake(); });
 function setOn(v){
  on = v; try{ localStorage.setItem(KON, v ? '1' : '0'); }catch(e){}
  if(v){ check(true); wake(); } else stopAll();
  paintBtn(); paintFab();
 }
 function stopAll(){ if(anyOn()) return; try{ window.bpVoce.stop(); }catch(e){} try{ speechSynthesis.cancel(); }catch(e){} try{ if(lock) lock.release(); }catch(e){} lock = null; }
 function setSt(x, v){
  ST[x] = v; try{ localStorage.setItem('bp_ann_' + x, v ? '1' : '0'); }catch(e){}
  if(v){ if(x === 'c') checkC(true); else check(true, x); wake(); } else stopAll();
  paintFab();
 }
 function vis(e){ try{ return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.classList.contains('hidden'); }catch(er){ return false; } }
 function curSt(){
  if(vis(document.getElementById('bpPZ'))) return 'p';
  if(vis(document.getElementById('kitchenTab'))) return 'k';
  try{ if(document.body.getAttribute('data-role') === 'driver') return 'c'; }catch(e){}
  return '';
 }
 var NAMES = {p: 'Annunci Pizza', k: 'Annunci Kebab', c: 'Annunci Consegna'};
 function paintFab(){
  if(document.documentElement.classList.contains('bp-curtain')) return;
  var x = curSt(), f = document.getElementById('bpAnnFab'), g = document.getElementById('bpAnnCfgBtn');
  if(!x){ if(f) f.hidden = true; if(g) g.hidden = true; return; }
  if(!f){ f = document.createElement('button'); f.type = 'button'; f.id = 'bpAnnFab';
   f.onclick = function(e){ e.stopPropagation(); var s2 = f.getAttribute('data-st'); if(s2) setSt(s2, !ST[s2]); };
   document.body.appendChild(f); }
  if(!g){ g = document.createElement('button'); g.type = 'button'; g.id = 'bpAnnCfgBtn'; g.textContent = '⚙️'; g.title = 'Impostazioni annunci · إعدادات الإعلان';
   g.style.cssText = 'position:fixed;inset-inline-start:12px;bottom:calc(172px + env(safe-area-inset-bottom,0px));z-index:2147483100;width:46px;height:46px;border-radius:50%;border:3px solid #fff;background:#344054;color:#fff;font-size:22px;box-shadow:0 6px 18px rgba(0,0,0,.35);cursor:pointer';
   g.onclick = function(e){ e.stopPropagation(); openCfg(); };
   document.body.appendChild(g); }
  f.hidden = false; g.hidden = false; f.setAttribute('data-st', x); f.classList.toggle('on', !!ST[x]);
  f.textContent = (ST[x] ? '🔊 ' : '🔇 ') + NAMES[x] + (ST[x] ? ' · ON' : ' · OFF');
 }
 setInterval(paintFab, 800);
 document.addEventListener('pointerdown', function unl(){ if(!anyOn()) return; try{ var u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }catch(e){} wake(); document.removeEventListener('pointerdown', unl, true); }, true);
 function paintBtn(){
  var top = document.querySelector('#bpPn .pn-top'); if(!top) return;
  var b = document.getElementById('bpAnnBtn');
  if(!b){ b = document.createElement('button'); b.type = 'button'; b.id = 'bpAnnBtn'; b.className = 'pn-ann'; b.title = 'Annunci vocali · إعلان بالصوت';
   b.onclick = function(e){ e.stopPropagation(); setOn(!on); };
   var x = top.querySelector('.pn-x'); top.insertBefore(b, x || null); }
  b.classList.toggle('on', on); b.textContent = on ? '🔊 ON' : '🔇 OFF';
  if(!document.getElementById('bpAnnCfgTop')){
   var g = document.createElement('button'); g.type = 'button'; g.id = 'bpAnnCfgTop'; g.className = 'pn-ann'; g.textContent = '⚙️'; g.title = 'Impostazioni annunci · إعدادات الإعلان';
   g.onclick = function(e){ e.stopPropagation(); openCfg(); };
   top.insertBefore(g, b.nextSibling);
  }
 }
 setInterval(paintBtn, 700);
 /* pulsanti in ⚙️ Impostazioni -> Audio & Notifiche */
 function setSw(b, v){ if(!b) return; bpW.txt(b, v ? '🔊 ON' : '🔇 OFF'); b.style.background = v ? '#16794b' : '#b42318'; b.style.color = '#fff'; }
 function paintSet(){
  setSw(document.getElementById('setVoiceReplyBtn'), !!(window.bpFeat && bpFeat('voiceReply')));
  setSw(document.getElementById('setAnnOnBtn'), on);
  setSw(document.getElementById('setAnnCBtn'), ST.c);
 }
 (function(){
  var a = document.getElementById('setVoiceReplyBtn'), b = document.getElementById('setAnnOnBtn'), c = document.getElementById('setAnnCBtn'), g = document.getElementById('setAnnCfgBtn');
  if(a) a.onclick = function(){ try{ bpFeatSet('voiceReply', !bpFeat('voiceReply')); }catch(e){} paintSet(); };
  if(b) b.onclick = function(){ setOn(!on); paintSet(); };
  if(c) c.onclick = function(){ setSt('c', !ST.c); paintSet(); };
  if(g) g.onclick = function(){ openCfg(); };
  paintSet(); setInterval(paintSet, 700);
 })();
 /* ---------- impostazioni (⚙️) ---------- */
 function openCfg(){
  var old = document.getElementById('bpAnnCfg'); if(old){ old.remove(); return; }
  if(!document.getElementById('bpAnnCfgCss')){ var cs = document.createElement('style'); cs.id = 'bpAnnCfgCss';
   cs.textContent = `
§{position:fixed;inset:0;z-index:2147483300;background:rgba(15,23,42,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:10px;zoom:1;font-family:inherit}
§ *{box-sizing:border-box}
§ .bx{width:min(96vw,620px);max-height:94vh;display:flex;flex-direction:column;background:#f4f5fb;color:#101828;border-radius:22px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.45)}
§ .hd{display:flex;align-items:center;gap:10px;padding:14px 16px;background:linear-gradient(135deg,#1e1b4b,#6d28d9 60%,#db2777);color:#fff}
§ .hd div{flex:1;display:flex;flex-direction:column;gap:2px}§ .hd b{font-size:18px}§ .hd small{font-size:13px;opacity:.85}
§ .hd .x{width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.2);color:#fff;font-size:18px;cursor:pointer;flex:none}
§ .bd{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px;-webkit-overflow-scrolling:touch}
§ .cd{background:#fff;border-radius:16px;padding:10px 12px 8px;border-inline-start:5px solid var(--ac);box-shadow:0 2px 8px rgba(16,24,40,.06)}
§ .cd h4{margin:0 0 4px;font-size:14px;color:var(--ac);display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}§ .cd h4 small{font-size:12px;color:#667085;font-weight:600}
§ .c1{--ac:#2563eb}§ .c2{--ac:#7c3aed}§ .c3{--ac:#f79009}§ .c4{--ac:#0891b2}§ .c5{--ac:#16a34a}§ .c6{--ac:#db2777}§ .ltb{width:100%;min-height:42px;border:0;border-radius:12px;background:#db2777;color:#fff;font:inherit;font-weight:900;margin:4px 0;cursor:pointer}
§ .rw{display:flex;align-items:center;gap:10px;padding:8px 2px;border-top:1px solid #eef0f4;cursor:pointer;margin:0}
§ .cd > .rw:first-of-type{border-top:0}
§ .gr2 .rw{border:1px solid #eef0f4;border-radius:12px;padding:8px 10px;background:#fafbfe}
§ .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}§ .tx b{font-size:14px;font-weight:800;line-height:1.25}§ .tx small{font-size:12px;color:#667085;line-height:1.3;font-weight:600}
§ .ic{width:34px;height:34px;border-radius:10px;background:#eef2ff;display:flex;align-items:center;justify-content:center;font-size:18px;flex:none}
§ .sw{-webkit-appearance:none;appearance:none;width:46px;height:26px;border-radius:13px;background:#cfd4dc;position:relative;flex:none;cursor:pointer;transition:background .2s;margin:0;border:0;padding:0}
§ .sw::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.35);transition:inset-inline-start .2s}
§ .sw:checked{background:var(--ac,#16a34a)}§ .sw:checked::after{inset-inline-start:23px}
§ .gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:6px}
§ .gr2{display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:8px;margin-top:6px}
§ .fv{display:flex;flex-direction:column;gap:4px;margin:0}§ .fv span{font-size:13px;font-weight:800}§ .fv span small{font-size:11px;color:#667085;font-weight:600}
§ .fv input,§ .fv select{width:100%;font:inherit;font-size:15px;padding:9px 10px;border-radius:10px;border:1.5px solid #d0d5dd;background:#fff;color:#101828;min-height:42px;margin:0}
§ .fv input:focus,§ .fv select:focus{outline:0;border-color:var(--ac);box-shadow:0 0 0 3px rgba(124,58,237,.15)}
§ .hn{font-size:12px;color:#667085;line-height:1.5;margin:8px 2px 4px}
§ .ft{display:flex;gap:10px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));background:#fff;border-top:1px solid #e4e7ec}
§ .ft button{flex:1;min-height:46px;border:0;border-radius:14px;font:inherit;font-size:15px;font-weight:900;cursor:pointer;color:#fff}
§ .ft .pr{background:#344054}§ .ft .ok{background:linear-gradient(135deg,#16a34a,#15803d)}`.replace(/§/g, '#bpAnnCfg');
   document.head.appendChild(cs); }
  var w = document.createElement('div'); w.id = 'bpAnnCfg';
  function L(it, ar){ return '<span class="tx"><b>' + it + '</b><small>' + ar + '</small></span>'; }
  function sw(attr, k, v){ return '<input type="checkbox" class="sw" ' + attr + '="' + k + '"' + (v ? ' checked' : '') + '>'; }
  function chk(k, it, ar){ return '<label class="rw">' + L(it, ar) + sw('data-c', k, CFG[k]) + '</label>'; }
  function dev(k, ic, it, ar){ return '<label class="rw"><span class="ic">' + ic + '</span>' + L(it, ar) + sw('data-s', k, ST[k]) + '</label>'; }
  function txt(k, lab){ return '<label class="fv"><span>' + lab + '</span><input type="text" data-t="' + k + '" value="' + String(CFG[k] || '').replace(/"/g, '&quot;') + '" maxlength="30" autocomplete="off"></label>'; }
  function sel(k, lab, opts){ return '<label class="fv"><span>' + lab + '</span><select data-n="' + k + '">' + opts.map(function(o){ return '<option value="' + o[0] + '"' + (+CFG[k] === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; }
  function ltch(k, it, ar){ return '<label class="rw">' + L(it, ar) + sw('data-l', k, window.bpLettura.cfg[k]) + '</label>'; }
  function ltsel(k, lab, opts){ return '<label class="fv"><span>' + lab + '</span><select data-ls="' + k + '">' + opts.map(function(o){ return '<option value="' + o[0] + '"' + (String(window.bpLettura.cfg[k]) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; }
  function card(c, it, ar, body){ return '<section class="cd ' + c + '"><h4>' + it + ' <small>' + ar + '</small></h4>' + body + '</section>'; }
  w.innerHTML = '<div class="bx">' +
   '<div class="hd"><div><b>🔊 Annunci e lettura</b><small>إعدادات الإعلان والقراءة بالصوت</small></div><button type="button" class="x" data-a="close">✕</button></div>' +
   '<div class="bd">' +
   card('c1', 'Questo dispositivo annuncia', 'الجهاز ده بينده على', dev('p', '🍕', 'Pizzaiolo', 'البيتزايولو') + dev('k', '🥙', 'Kebab + fritti', 'الكباب والمقليات') + dev('c', '🛵', 'Consegna', 'التوصيل')) +
   (window.bpLettura ? card('c6', '🗣️ Lettura al tocco', 'تلمس الصنف أو الأوردر فيقراه', ltch('onP', '🍕 Schermo pizzaiolo', 'شاشة البيتزايولو') + ltch('onK', '🥙 Schermo cucina / kebab', 'شاشة الكباب والمطبخ') + '<div class="gr" style="grid-template-columns:minmax(0,1fr)">' + ltsel('one', 'Tocco su un prodotto · صنف واحد', [['ing', 'Con ingredienti · بالمكونات'], ['name', 'Solo nome · الاسم بس']]) + ltsel('ord', 'Tocco su un ordine · أوردر كامل', [['ing', 'Con ingredienti · بالمكونات'], ['name', 'Solo nomi · الأسماء بس']]) + ltsel('lang', 'الكلام (الأصناف والمكونات دايماً إيطالي)', [['ar', 'عربي مصري'], ['it', 'Italiano']]) + ltsel('src', 'Voce · الصوت منين', [['dev', 'صوت الجهاز'], ['az', 'مصري أونلاين (Azure)']]) + ltsel('voce', 'الصوت المصري', [['ar-EG-ShakirNeural', 'شاكر (راجل)'], ['ar-EG-SalmaNeural', 'سلمى (ست)']]) + ltsel('rate', 'Velocità · السرعة', [[0.9, 'Normale · عادي'], [0.7, 'Lenta · بطيء'], [1.1, 'Veloce · سريع']]) + '</div>' + ltch('senza', 'Di\u2019 i «senza»', 'ينطق اللي من غير') + ltch('extra', 'Di\u2019 le aggiunte', 'ينطق الإضافات') + ltch('note', 'Di\u2019 le note', 'ينطق الملاحظات') + '<div class="hn">Nella schermata pizzaiolo il quadratino segna «fatto», il resto della riga legge.<br>في شاشة البيتزايولو المربع بيعلّم «خلصت»، وباقي السطر بيقرا. أي لمسة بتوقف الصوت.</div><button type="button" class="ltb" data-a="lttest">▶ Prova lettura · جرّب القراءة</button>') : '') +
   card('c2', 'Nome chiamato', 'الاسم اللي يتنادى بيه', '<div class="gr">' + txt('nP', '🍕 Pizzaiolo') + txt('nK', '🥙 Kebab') + txt('nC', '🛵 Consegna') + '</div><div class="hn">Nome italiano: scrivilo come si pronuncia (es. «Maamud»). Nome arabo (es. «يا عم أحمد»): frase in arabo con voce araba, piatti in italiano.<br>اكتب الاسم عربي أو إيطالي، وهيتقال الأول.</div>') +
   card('c3', 'Stati da controllare', 'الحالات اللي ينبّه فيها', chk('sNew', 'Nuovo', 'لسه ما بدأش') + chk('sPrep', 'In preparazione', 'شغّال بس متأخر (لو الكاشير ما ضغطش)')) +
   card('c4', 'Ritardo e ripetizione', 'التأخير والتكرار', '<div class="gr">' + sel('rep', 'Ripeti · التكرار', [[0, 'Mai · بدون'], [1, 'Ogni 1 min · كل دقيقة'], [2, 'Ogni 2 min · كل 2'], [3, 'Ogni 3 min · كل 3'], [5, 'Ogni 5 min · كل 5']]) + sel('from', 'Dopo · بعد', [[1, '1 min di ritardo'], [2, '2 min di ritardo'], [3, '3 min di ritardo'], [5, '5 min di ritardo']]) + '</div>') +
   card('c5', 'Cosa dire', 'يقول إيه', '<div class="gr2">' + chk('num', 'Numero ordine', 'رقم الأوردر') + chk('tipo', 'Tipo (consegna/tavolo)', 'النوع') + chk('nome', 'Nome cliente', 'اسم العميل') + chk('righe', 'Cosa preparare', 'الأصناف') + chk('fries', 'Patatine per il kebab', 'البطاطس للكباب') + chk('late', 'Minuti di ritardo', 'دقايق التأخير') + chk('addr', 'Indirizzo (Consegna)', 'العنوان') + '</div>') +
   '</div><div class="ft"><button type="button" class="pr" data-a="test">▶ Prova · جرّب</button><button type="button" class="ok" data-a="close">Salva · تمام</button></div></div>';
  document.documentElement.appendChild(w);
  w.addEventListener('input', function(e){ var t = e.target; if(t && t.hasAttribute && t.hasAttribute('data-t')){ CFG[t.getAttribute('data-t')] = String(t.value || '').slice(0, 30); saveCfg(); } });
  w.addEventListener('change', function(e){
   var t = e.target; if(!t || !t.getAttribute) return;
   if(t.hasAttribute('data-l')){ window.bpLettura.set(t.getAttribute('data-l'), t.checked ? 1 : 0); }
   else if(t.hasAttribute('data-ls')){ var lk = t.getAttribute('data-ls'); window.bpLettura.set(lk, lk === 'rate' ? +t.value : t.value); }
   else if(t.hasAttribute('data-c')){ CFG[t.getAttribute('data-c')] = t.checked ? 1 : 0; saveCfg(); }
   else if(t.hasAttribute('data-n')){ CFG[t.getAttribute('data-n')] = +t.value; saveCfg(); }
   else if(t.hasAttribute('data-t')){ CFG[t.getAttribute('data-t')] = String(t.value || '').slice(0, 30); saveCfg(); }
   else if(t.hasAttribute('data-s')){ setSt(t.getAttribute('data-s'), t.checked); }
  });
  w.addEventListener('click', function(e){
   if(e.target === w){ w.remove(); return; }
   var a = e.target && e.target.getAttribute && e.target.getAttribute('data-a');
   if(a === 'close') w.remove(); else if(a === 'test') testAnn(); else if(a === 'lttest') window.bpLettura.test();
  });
 }
 function testAnn(){
  chime();
  var c1 = {id: 1007, late: 6, rep: false, tipo: 'consegna', nome: 'Subito', items: CFG.righe ? ['2 Margherita', '1 Diavola, senza cipolla'] : [], fn: CFG.fries ? 2 : 0};
  var c2 = Object.assign({}, c1, {rep: true, late: 9});
  setTimeout(function(){ say(build(nameOf('p'), c1)); say(build(nameOf('k'), c2)); say(buildC({id: 1007, customer_name: 'Subito', address: 'Via Roma 5'}, false)); }, 650);
 }
 setInterval(function(){ try{ check(false); checkC(false); }catch(e){ console.warn('[annunci]', e); } }, 10000);
 if(anyOn()) setTimeout(function(){ check(true); if(ST.c) checkC(true); wake(); }, 4000);
 window.bpAnnunci = {isOn: function(){ return !!on; }, on: function(){ setOn(true); }, off: function(){ setOn(false); }, test: testAnn, cfg: openCfg};
})();
