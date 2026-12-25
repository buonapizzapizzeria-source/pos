/* ===== b38.306 · Personalizza UNIFICATA =====
   Una sola schermata (⚙️) per pizze, panini/kebab e piadine: foto → ingredienti → SOLO CARNE → opzioni rapide a foto grande → extra.
   Si aggancia SOPRA le funzioni esistenti (ssDrawCust / ingPrice / bpIsPrepNote / bpQS): non toglie niente.
   Le opzioni rapide sono le «Extra rapidi» gia' esistenti (bpQuickGet): stesse liste, modificabili dal responsabile, sincronizzate e pubblicate online.
   Il vecchio apprendimento (bp_qs_learn_v1) NON si tocca: qui l'ordine dei tasti si adatta solo localmente (bp_sug_rank_v1, mai sincronizzato). */
(function(){
 'use strict';
 if(window.__bpUnified) return; window.__bpUnified = 1;
 function N(s){ return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim(); }
 function E(s){ return typeof esc === 'function' ? esc(s) : String(s).replace(/[&<>"']/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
 function W(e){ try{ (window.bpWarn || console.warn)(e); }catch(x){} }
 var IMG = window.BP_SUG_IMG || {}, INGI = window.BP_ING_IMG || {};

 /* ---------- 1) foto per 5 ingredienti nuovi (Olio, Pollo, Falafel, Trevisana, Tagliata) ---------- */
 var ING_KEYS = {'olio': 'olio', 'olio evo': 'olio', 'pollo': 'pollo', 'falafel': 'falafel', 'trevisana': 'trevisana', 'radicchio trevisana': 'trevisana', 'tagliata': 'tagliata', 'tagliata di manzo': 'tagliata'};
 function ingHtml(name){ var k = ING_KEYS[N(name)], u = k && INGI[k]; return u ? '<img class="ing-real" alt="" decoding="async" loading="lazy" src="' + u + '">' : null; }
 ['ingIcon', 'bpPh', 'bpQIcon', 'bpRealIngImg'].forEach(function(fn){
  var o = window[fn]; if(typeof o !== 'function') return;
  window[fn] = function(name){ return ingHtml(name) || o.apply(this, arguments); };
 });

 /* ---------- 2) alias: «Salsa yogurt» = «Salsa bianca» (solo a livello codice, il database non cambia) ---------- */
 function aliasIng(x){ return /^\s*salsa\s+yogurt\s*$/i.test(String(x)) ? 'Salsa bianca' : x; }
 try{
  if(typeof parseIngredients === 'function'){
   var _pi = parseIngredients;
   parseIngredients = function(){ var r = _pi.apply(this, arguments); return Array.isArray(r) ? (typeof ingUnique === 'function' ? ingUnique(r.map(aliasIng)) : r.map(aliasIng)) : r; };
  }
  if(typeof bpAddKnownIngLayer === 'function') bpAddKnownIngLayer(90, function(next){
   var l = next(), out = [], seen = {};
   l.forEach(function(x){ var y = aliasIng(x), k = N(y); if(!seen[k]){ seen[k] = 1; out.push(y); } });
   return out;
  });
 }catch(e){ W(e); }

 /* ---------- 3) prezzi e «note di preparazione» delle opzioni rapide ---------- */
 var QK = 'bp_item_quick_v1', cache = {raw: null, price: {}, note: {}};
 var ACT = {'solo carne': 'solo', 'solo carne e 2 salse': 'solo2', 'senza salse': 'nosauce', 'fuori cottura': 'fuori'};
 function qmaps(){
  var raw = null; try{ raw = localStorage.getItem(QK); }catch(e){}
  if(raw === cache.raw && cache.price) return cache;
  cache.raw = raw; cache.price = {}; cache.note = {};
   ['pizza', 'kebab', 'piadina'].forEach(function(k){
   var L = []; try{ L = bpQuickGet(k); }catch(e){}
   L.forEach(function(x){ var n = N(x[0]), p = Number(x[2]) || 0; if(ACT[n]) return; if(p > 0) cache.price[n] = p; else cache.note[n] = 1; });
  });
  return cache;
 }
 var _ip = ingPrice;
 ingPrice = function(i){ var v = _ip.apply(this, arguments); if(v) return v; try{ return qmaps().price[N(i)] || 0; }catch(e){ return 0; } };
 var _pn = window.bpIsPrepNote;
 window.bpIsPrepNote = function(x){
  if(_pn && _pn(x)) return true;
  try{ var n = N(x); return !!(qmaps().note[n] || / (?:(?:fuori|in) cottura|a parte)$/.test(n)); }catch(e){ return false; }
 };
 /* esclusioni: scegliere una toglie l'altra */
 var _eg = ssExclGroups;
 ssExclGroups = function(){
  return _eg().concat([
   ['ben cotta', 'poco cotta'], ['poca mozzarella', 'doppia mozzarella'], ['poco pomodoro', 'doppio pomodoro', 'bianca'], ['bianca', 'rossa'],
   ['tagliata', 'non tagliata', 'a quadretti'], ['bordo sottile', 'doppio impasto'],
   ['poca carne', 'doppia carne'], ['doppia salsa bianca', 'poca salsa bianca', 'salsa bianca a parte', 'salse a parte'],
   ['doppia salsa piccante', 'poca salsa piccante', 'salsa piccante a parte', 'salse a parte'],
   ['doppia salsa', 'salsa a parte']
  ]);
 };

 /* ---------- 4) helpers prodotto ---------- */
 /* b38.341: Pizza Kebab = lista pizza + salse/insalata/carne del kebab (bpQuickGet 'kebab:pizza'); la chiave resta 'pizza' per foto/ordinamento */
 function sugListKey(key, isKebab){ return (key === 'pizza' && isKebab) ? 'kebab:pizza' : key; }
 function sugKey(kind, isKebab){ if(kind === 'piadina') return 'piadina'; if(kind === 'pizza') return 'pizza'; if(kind === 'panino' || isKebab) return 'kebab'; return null; }
 function isSauce(x){ var s = String(x); return /salsa|maionese|ketchup|yogurt|harissa|barbecue|bbq|^piccante$/i.test(s) && !/salam|salsicc|diavol|peperon|nduja/i.test(s); }
 function has(set, name){ var k = N(name), r = false; set.forEach(function(x){ if(N(x) === k) r = true; }); return r; }
 function del(set, name){ var k = N(name); Array.from(set).forEach(function(x){ if(N(x) === k) set.delete(x); }); }
 function menuProd(name){ try{ var n = N(name); return (getActiveMenu() || []).filter(function(p){ return N(p.name) === n; })[0] || null; }catch(e){ return null; } }
 function pic(p){
  try{
   if(!p) return '';
   var t = document.querySelector('#bpmGrid .bpm-tile[data-id="' + p.id + '"] .bpm-bg img'); if(t && t.src) return t.src; try{ var ph = window.bpPhotoSrc && bpPhotoSrc(p); if(ph) return ph; }catch(e){}
   var u = window.BP_EMB && window.BP_EMB[N(p.name)]; return u || p.image_url || '';
  }catch(e){ return ''; }
 }
 function rankGet(){ try{ return JSON.parse(localStorage.getItem('bp_sug_rank_v1') || '{}') || {}; }catch(e){ return {}; } }
 function rankHit(key, names){
  try{ var r = rankGet(), o = r[key] = r[key] || {}; names.forEach(function(n){ o[n] = Math.min(9999, (o[n] || 0) + 1); }); localStorage.setItem('bp_sug_rank_v1', JSON.stringify(r)); }catch(e){}
 }

 /* ---------- 5) stato «attivo» delle opzioni ---------- */
 function tileOn(c, name, isKebab){
  var a = ACT[N(name)];
  if(a === 'solo' || a === 'solo2'){
   var k = null; try{ k = bpSoloKeepNow(c.name, c.base, c.removed); }catch(e){}
   if(k === null) return false;
   return a === 'solo' ? k.length === 0 : (k.length > 0 && k.every(isSauce));
  }
  if(a === 'nosauce'){ var sc = ingUnique(c.base).filter(isSauce); return sc.length > 0 && sc.every(function(x){ return has(c.removed, x); }); }
  if(a === 'fuori'){ var f = false; c.added.forEach(function(x){ if(/ fuori cottura$/i.test(String(x))) f = true; }); return f; }
  return has(c.added, name);
 }
 function toast(m, bad){ try{ ssToast(m, bad); }catch(e){ try{ bpFlash(m, bad); }catch(x){} } }
 function fuoriPick(c){
  var base = ingUnique(c.base); if(!base.length){ toast('Nessun ingrediente · مفيش مكونات', true); return; }
  var d = document.getElementById('bpuFuori'); if(d) d.remove();
  d = document.createElement('div'); d.id = 'bpuFuori'; d.className = 'no-print';
  d.innerHTML = '<div class="bpu-fb"></div><div class="bpu-fs"><div class="bpu-fh"><b>🌿 Fuori cottura · بعد الخبز</b><small>Quale ingrediente va aggiunto dopo la cottura? · أنهي مكوّن يتحط بعد الفرن؟</small></div><div class="bpu-fg">' +
   base.map(function(x){ return '<button type="button" data-fx="' + E(x) + '"><span class="bpu-fi">' + (window.bpPh ? bpPh(x) : '') + '</span><span>' + E(x) + '</span></button>'; }).join('') + '</div><button type="button" class="bpu-fc" data-fx="">✖ Annulla · إلغاء</button></div>';
  document.body.appendChild(d);
  try{ if(window.bpPhHydrate) bpPhHydrate(d); }catch(e){}
  d.onclick = function(e){
   var b = e.target.closest('[data-fx]');
   if(!b && !e.target.classList.contains('bpu-fb')) return;
   var v = b ? b.getAttribute('data-fx') : '';
   d.remove();
   if(v){ var cc = ssCtx(); if(cc){ cc.added.add(v + ' fuori cottura'); cc.sync(); ssRedrawTop(); } }
  };
 }
 function tapTile(c, name){
  var a = ACT[N(name)];
  if(a === 'solo'){ bpSoloToggle(c.name, c.base, c.removed); }
  else if(a === 'solo2'){
   var on = tileOn(c, name);
   if(bpSoloActive(c.name, c.base, c.removed)) bpSoloToggle(c.name, c.base, c.removed);
   if(!on){
    bpSoloToggle(c.name, c.base, c.removed);
    ingUnique(c.base).filter(isSauce).slice(0, 2).forEach(function(s){ del(c.removed, s); });
   }
  }
  else if(a === 'nosauce'){
   var sc = ingUnique(c.base).filter(isSauce); if(!sc.length){ toast('Nessuna salsa · مفيش صلصات', true); return; }
   if(tileOn(c, name)) sc.forEach(function(s){ del(c.removed, s); }); else sc.forEach(function(s){ if(!has(c.removed, s)) c.removed.add(s); });
  }
  else if(a === 'fuori'){
   if(tileOn(c, name)){ Array.from(c.added).forEach(function(x){ if(/ fuori cottura$/i.test(String(x))) c.added.delete(x); }); }
   else { fuoriPick(c); return false; }
  }
  else {
   if(has(c.added, name)) del(c.added, name); else { c.added.add(name); ssExclApply(c.added, name); }
  }
  return true;
 }

 /* ---------- 6) disegno ---------- */
 function sugTilesHtml(c, key, isKebab){
  var L = []; try{ L = bpQuickGet(sugListKey(key, isKebab)); }catch(e){ W(e); }
  if(!L.length) return '';
  var rk = (rankGet()[key]) || {}, idx = {};
  L.forEach(function(x, i){ idx[N(x[0])] = i; });
  var ord = L.slice().sort(function(a, b){ var d = (rk[N(b[0])] || 0) - (rk[N(a[0])] || 0); return d || idx[N(a[0])] - idx[N(b[0])]; });
  var mgr = false; try{ mgr = typeof BP_ROLE !== 'undefined' && BP_ROLE === 'manager'; }catch(e){}
  var n = 0; ord.forEach(function(x){ if(tileOn(c, x[0], isKebab)) n++; });
  var h = '<div class="bpu-sg"><div class="bpu-sgh"><b>⚡ Opzioni rapide · اختيارات سريعة</b>' + (n ? '<i>' + n + '</i>' : '') + (mgr ? '<button type="button" class="ss-ch" data-qedit="' + key + '">✏️ Modifica lista</button>' : '') + '</div><div class="bpu-grid">';
  ord.forEach(function(x){
   var nm = x[0], on = tileOn(c, nm, isKebab), pr = Number(ingPrice(nm)) || 0, u = x[3] || IMG[key + ':' + N(nm)] || IMG['kebab:' + N(nm)] || IMG['piadina:' + N(nm)] || '';
   h += '<button type="button" class="bpu-t' + (on ? ' on' : '') + '" data-sg="' + E(nm) + '"><span class="bpu-i">' + (u ? '<img alt="" decoding="async" loading="lazy" src="' + E(u) + '">' : '<em>' + E(x[1] || '➕') + '</em>') + '</span><span class="bpu-n">' + E(nm) + '</span>' + (pr > 0 ? '<small>+' + euro(pr) + '</small>' : '') + '</button>';
  });
  return h + '</div></div>';
 }
 /* b38.312 · «Preset veloci» per kebab/panino/piadina: una pressione = piu' scelte insieme (dai moduli piu' richiesti nelle telefonate) */
 var PRE = [['Senza cipolla', 'بدون بصل', ['cipoll'], 'rm'], ['Senza piccante', 'بدون حار', ['piccante'], 'rm'], ['Senza cipolla e piccante', 'بدون بصل وحار', ['cipoll', 'piccante'], 'rm'], ['Senza pomodoro', 'بدون طماطم', ['pomodor'], 'rm'], ['Senza insalata', 'بدون سلطة', ['insalat'], 'rm'], ['Tostato + tagliato', 'محمّص ومقطوع', ['tostat', 'tagliat'], 'add']];
 function preTargets(c, d, key){
  var rx = d[2].map(function(w){ return new RegExp(w, 'i'); });
  if(d[3] === 'rm'){ var out = []; ingUnique(c.base).forEach(function(x){ if(rx.some(function(r){ return r.test(N(x)); })) out.push(x); }); return rx.every(function(r){ return out.some(function(x){ return r.test(N(x)); }); }) ? out : []; }
  var L = []; try{ L = bpQuickGet(key); }catch(e){}
  var names = []; rx.forEach(function(r){ var m = L.filter(function(x){ return r.test(N(x[0])); })[0]; if(m) names.push(m[0]); });
  return names.length === rx.length ? names : [];
 }
 function preOn(c, d, t){ return t.length > 0 && t.every(function(x){ return d[3] === 'rm' ? has(c.removed, x) : has(c.added, x); }); }
 function presetHtml(c, key){
  if(key !== 'kebab') return '';
  var h = ''; PRE.forEach(function(d, i){ var t = preTargets(c, d, key); if(!t.length) return; h += '<button type="button" class="bpu-pre' + (preOn(c, d, t) ? ' on' : '') + '" data-pre="' + i + '"><b>' + E(d[0]) + '</b><small>' + E(d[1]) + '</small></button>'; });
  return h ? '<div class="bpu-presets"><div class="bpu-sgh"><b>⚡ Preset veloci · جاهز بضغطة</b></div><div class="bpu-prow">' + h + '</div></div>' : '';
 }
 function doughHtml(c, known){
  var DR = /integrale|glutin|gluten/i;
  var nI = known.filter(function(x){ return /integrale/i.test(x); })[0] || 'Integrale';
  var nG = known.filter(function(x){ return /glutin|gluten/i.test(x); })[0] || 'Senza glutine';
  var nL = known.filter(function(x){ return /lattosio|lactose/i.test(x) && !DR.test(x); })[0] || 'Mozzarella senza lattosio';
  var oI = has(c.added, nI), oG = has(c.added, nG), oL = has(c.added, nL);
  function t(cls, d, ic, lab, pr, on){ return '<button type="button" class="bpu-t bpu-d' + (on ? ' on' : '') + '" data-dough="' + d + '"><span class="bpu-i">' + ic + '</span><span class="bpu-n">' + lab + '</span>' + (pr > 0 ? '<small>+' + euro(pr) + '</small>' : '<small>&nbsp;</small>') + '</button>'; }
  var imgI = window.bpDoughImg ? bpDoughImg('i') : '<em>🌾</em>', imgG = window.bpDoughImg ? bpDoughImg('g') : '<em>🚫🌾</em>', imgL = window.bpPh ? bpPh(nL, '<em>🥛</em>') : '<em>🥛</em>';
  return {names: [nI, nG, nL], html: '<div class="bpu-grid bpu-dg">' + t('', 'n', '<em>🍕</em>', 'Normale', 0, !oI && !oG) + t('', 'i', imgI, 'Integrale', ingPrice(nI), oI) + t('', 'g', imgG, 'Senza Glutine<br><small class="bpu-x">' + (window.bpL ? bpL('solo Normale', 'العادي بس') : 'solo Normale') + '</small>', ingPrice(nG), oG) + t('', 'l', imgL, 'Senza Lattosio', ingPrice(nL), oL) + '</div>'};
 }
 function famHtml(c, p){
  try{
   if(ss.mode === 'cart' || ss.mode === 'half' || !p || p.id == null) return '';
   var all = getActiveMenu() || [], kb = /kebab|kebap|d[oö]ner|berlinese|bidone/i;
   var L = kb.test(p.name + ' ' + (p.category || '')) ? all.filter(function(x){ return kb.test(x.name + ' ' + (x.category || '')); }) : all.filter(function(x){ return x.category === p.category; });
   if(L.length < 2) return '';
   return '<div class="bpu-fam" id="bpuFam">' + L.slice(0, 80).map(function(x){ var u = pic(x); return '<button type="button" class="bpu-f' + (String(x.id) === String(p.id) ? ' on' : '') + '" data-fam="' + E(String(x.id)) + '"><span class="bpu-fi">' + (u ? '<img alt="" loading="lazy" decoding="async" src="' + E(u) + '">' : '<em>🍽️</em>') + '</span><small>' + E(x.name) + '</small></button>'; }).join('') + '</div>';
  }catch(e){ W(e); return ''; }
 }
 function enhance(b, i){
  var c = ssCtx(); if(!c || ss.q) return;
  var kind = getProductKind(c.prod), isKebab = bpIsKebabName(c.name), key = sugKey(kind, isKebab);
  var p = ss.mode === 'cart' ? menuProd(c.name) : c.prod;
  var known = []; try{ known = ingUnique(getAllKnownIngredients()); }catch(e){}
  /* 6a) via la vecchia lista «Extra pizza/kebab» e il vecchio bottone SOLO: ora sono tra le opzioni rapide */
  var star = b.querySelector('.ss-star'); if(star && key) star.remove();
  if(key === 'kebab'){ var sb = b.querySelector('.pk-solo[data-solo]'); if(sb) sb.remove(); }
  /* 6b) formato: se c'e' un solo formato non si mostra */
  try{ if(c.sizes.length <= 1){ var fr = b.querySelector('.ss-fmtrow'); if(fr) Array.prototype.forEach.call(fr.querySelectorAll('.ss-ch.sz'), function(x){ x.style.display = 'none'; }); } }catch(e){}
  /* 6c) impasto a piastrelle (pizze) */
  var dg = null, dw = b.querySelector('.ss-dough');
  if(dw && kind === 'pizza'){ dg = doughHtml(c, known); dw.outerHTML = dg.html; }
  var glut = dg ? has(c.added, dg.names[1]) : false;
  if(glut){ Array.prototype.forEach.call(b.querySelectorAll('.ss-fmtrow .ss-ch.sz'), function(x){ if(x.getAttribute('data-sz') && x.getAttribute('data-sz') !== 'Normale') x.classList.add('bpu-lock'); }); }
  /* 6d) foto + striscia famiglia in cima */
  var u0 = pic(p), top = document.createElement('div');
  top.innerHTML = '<div class="bpu-hero">' + (u0 ? '<img alt="" decoding="async" src="' + E(u0) + '">' : '<span class="bpu-he">' + (typeof prodIcon === 'function' && p ? prodIcon(p) : '🍽️') + '</span>') + '<div class="bpu-ht"><b>' + E(c.name) + '</b></div></div>' + famHtml(c, p);
  var sbx = b.querySelector('.ss-search, .ss-sb, input[type=search], input'); var anchor = sbx ? (sbx.closest('.ss-srch, .ss-sbx, .ss-search') || sbx.parentNode) : null;
  var holder = document.createDocumentFragment(); while(top.firstChild) holder.appendChild(top.firstChild);
  if(anchor && anchor.parentNode === b) b.insertBefore(holder, anchor.nextSibling); else b.insertBefore(holder, b.firstChild);
  /* 6e) Piu' gusti (solo pizze, dal menu) */
  var extraBefore = '';
  if(ss.mode !== 'cart' && ss.mode !== 'half' && kind === 'pizza' && !/calzon|focacc/i.test((c.prod.category || '') + ' ' + c.name) && window.bp36 && bp36.startGusti){
   extraBefore += '<div class="bpu-g1"><span>🍕 Più gusti · أكتر من طعم</span><button type="button" data-g1="mm">🌓 Metà</button><button type="button" data-g1="g3"><b>⅓</b> 3 gusti</button><button type="button" data-g1="g4"><b>¼</b> 4 gusti</button></div>';
  }
  /* 6f) opzioni rapide */
  var sg = key ? presetHtml(c, key) + sugTilesHtml(c, key, isKebab) : '';
  var ex = b.querySelector('.ss-cats'); var exl = ex ? ex.previousElementSibling : null;
  if(extraBefore){
   var w1 = document.createElement('div'); w1.className = 'bpu-blk'; w1.innerHTML = extraBefore;
   if(exl && exl.classList.contains('ss-lb')) b.insertBefore(w1, exl); else if(ex) b.insertBefore(w1, ex); else b.appendChild(w1);
  }
  /* b38.307: Extra sopra, suggerimenti SOTTO le categorie Extra */
  if(sg){
   var w2 = document.createElement('div'); w2.className = 'bpu-blk bpu-sgblk'; w2.innerHTML = sg;
   if(ex) b.insertBefore(w2, ex.nextSibling); else b.appendChild(w2);
  }
  /* 6g) click: prima di quelli originali */
  if(!b.__bpu){
   b.__bpu = 1;
   b.addEventListener('click', function(e){
    var t, cc = ssCtx(); if(!cc) return;
    if((t = e.target.closest('[data-sg]'))){
     e.stopPropagation(); e.preventDefault();
     var done = tapTile(cc, t.getAttribute('data-sg'));
     if(done !== false){ try{ if(navigator.vibrate) navigator.vibrate(8); }catch(x){} cc.sync(); ssRedrawTop(); }
     return;
    }
    if((t = e.target.closest('[data-pre]'))){
     e.stopPropagation(); e.preventDefault();
     var pd = PRE[+t.getAttribute('data-pre')], pk = sugKey(getProductKind(cc.prod), bpIsKebabName(cc.name)), pt = pd ? preTargets(cc, pd, pk) : [];
     if(pd && pt.length){
      var on0 = preOn(cc, pd, pt);
      pt.forEach(function(x){ if(pd[3] === 'rm'){ if(on0) del(cc.removed, x); else if(!has(cc.removed, x)) cc.removed.add(x); } else { if(on0) del(cc.added, x); else { cc.added.add(x); ssExclApply(cc.added, x); } } });
      try{ if(navigator.vibrate) navigator.vibrate(8); }catch(x){} cc.sync(); ssRedrawTop();
     }
     return;
    }
    if((t = e.target.closest('[data-dough]'))){
     e.stopPropagation(); e.preventDefault();
     var kn = []; try{ kn = ingUnique(getAllKnownIngredients()); }catch(x){}
     var nm = doughHtml(cc, kn).names, d = t.getAttribute('data-dough');
     if(d === 'n'){ del(cc.added, nm[0]); del(cc.added, nm[1]); }
     else if(d === 'i'){ if(has(cc.added, nm[0])) del(cc.added, nm[0]); else { cc.added.add(nm[0]); del(cc.added, nm[1]); } }
     else if(d === 'g'){ if(has(cc.added, nm[1])) del(cc.added, nm[1]); else { cc.added.add(nm[1]); del(cc.added, nm[0]); try{ if(cc.size !== 'Normale') cc.setSize('Normale'); }catch(x){} } }
     else if(d === 'l'){ if(has(cc.added, nm[2])) del(cc.added, nm[2]); else cc.added.add(nm[2]); }
     try{ if(navigator.vibrate) navigator.vibrate(8); }catch(x){}
     cc.sync(); ssRedrawTop(); return;
    }
    if((t = e.target.closest('[data-g1]'))){
     e.stopPropagation(); e.preventDefault();
     var gp = cc.prod, gz = cc.size, ga = Array.from(cc.added), gr = Array.from(cc.removed), gm = t.getAttribute('data-g1');
     ssClose(); try{ bp36.startGusti(gp, gm, gz, ga, gr); }catch(x){ W(x); } return;
    }
    if((t = e.target.closest('[data-fam]'))){
     e.stopPropagation(); e.preventDefault();
     var id = t.getAttribute('data-fam'); ss.stack = ['cust']; ss.pid = id; selectProduct(id); ss.sec = null; ss.q = ''; ssBuild(); return;
    }
    /* formato bloccato dal Senza Glutine */
    if((t = e.target.closest('.ss-fmtrow [data-sz]'))){
     var kn2 = []; try{ kn2 = ingUnique(getAllKnownIngredients()); }catch(x){}
     var gname = doughHtml(cc, kn2).names[1];
     if(getProductKind(cc.prod) === 'pizza' && has(cc.added, gname) && t.getAttribute('data-sz') !== 'Normale'){
      e.stopPropagation(); e.preventDefault(); toast('Senza Glutine = solo formato Normale · الجلوتين: حجم عادي بس', true); return;
     }
    }
    /* scelta manuale di «Senza glutine» dagli extra: formato Normale + niente Integrale */
    if((t = e.target.closest('[data-e]'))){
     var en = t.getAttribute('data-e');
     if(/glutin|gluten/i.test(en) && !has(cc.added, en)){ try{ if(cc.size !== 'Normale') cc.setSize('Normale'); }catch(x){} }
    }
   }, true);
  }
  /* foto della famiglia: porta la scheda attuale al centro */
  try{ var fm = b.querySelector('#bpuFam .bpu-f.on'), fw = b.querySelector('#bpuFam'); if(fm && fw && !fw.__done){ fw.__done = 1; fw.scrollLeft = Math.max(0, fm.offsetLeft - fw.clientWidth / 2 + fm.offsetWidth / 2); } }catch(e){}
  try{ if(window.bpPhHydrate) bpPhHydrate(b); }catch(e){}
 }
 var _draw = ssDrawCust;
 ssDrawCust = function(b, i){ _draw(b, i); try{ enhance(b, i); }catch(e){ W(e); } };

 /* ---------- 7) apprendimento che SOLO riordina: si registra quando si conferma ---------- */
 document.addEventListener('click', function(e){
  try{
   if(!e.target.closest || !e.target.closest('#ssOk')) return;
   var c = ssCtx(); if(!c) return;
   var kind = getProductKind(c.prod), key = sugKey(kind, bpIsKebabName(c.name)); if(!key) return;
   var names = []; bpQuickGet(sugListKey(key, bpIsKebabName(c.name))).forEach(function(x){ if(tileOn(c, x[0], false)) names.push(N(x[0])); });
   if(names.length) rankHit(key, names);
  }catch(x){ W(x); }
 }, true);

 /* ---------- 8) pressione lunga / modifica riga carrello = la stessa schermata ---------- */
 function hookQS(){
  var Q = window.bpQS; if(!Q || Q.__u) return false;
  Q.__u = 1; Q._open = Q.open; Q._edit = Q.edit;
  Q.open = function(p){
   try{ if(!p || p.id == null) return Q._open.apply(this, arguments); ssOpen('menu'); ss.stack = ['cust']; ss.pid = p.id; selectProduct(p.id); ss.sec = null; ss.q = ''; ssBuild(); return; }
   catch(e){ W(e); return Q._open.apply(this, arguments); }
  };
  Q.edit = function(key){
   try{
    var it = cart.get(key); if(!it) return false;
    var p = (getActiveMenu() || []).filter(function(x){ return String(x.id) === String(it.menu_id); })[0]; if(!p) return false;
    var has1 = (parseIngredients(p.description).length > 0) || ((bpNoteList(bpQkind(p.name, getProductKind(p))) || []).length > 0);
    if(!has1) return false;
    openCartIngModal(key); return true;
   }catch(e){ W(e); return Q._edit.apply(this, arguments); }
  };
  return true;
 }
 if(!hookQS()){ var tries = 0, iv = setInterval(function(){ if(hookQS() || ++tries > 40) clearInterval(iv); }, 500); }

 /* ---------- 9) cambio formato dentro la modifica di una riga del carrello ---------- */
 var _ctx = ssCtx;
 ssCtx = function(){
  var c = _ctx.apply(this, arguments);
  try{
   if(c && ss.mode === 'cart'){
    var it = cart.get(activeCartKey), p = it && (getActiveMenu() || []).filter(function(x){ return String(x.id) === String(it.menu_id); })[0];
    if(p && p.price_maxi != null && Number(p.price_maxi) > 0 && !/baby/i.test(String(it.size || ''))){
     c.sizes = [['Normale', pkSizePrice(p, 'Normale')], ['Maxi', pkSizePrice(p, 'Maxi')]];
     c.size = it.size === 'Maxi' ? 'Maxi' : 'Normale';
     c.setSize = function(v){ if(v !== 'Maxi' && v !== 'Normale') return; it.size = v; it.basePrice = pkSizePrice(p, v); };
    }
   }
  }catch(e){ W(e); }
  return c;
 };
})();
