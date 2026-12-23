/* b38.284 · «Pizzaiolo Zen»: schermata nuova, calma e leggibile, per chi ha le mani in pasta.
   Radar del lavoro + impasto + coda ordini (chiusi di default). Non sostituisce la schermata vecchia (bpPZ): ci si passa con un pulsante.
   «Pronto» = come il pizzaiolo vecchio: segna le sue pizze e, se in cucina non c'è lavoro (kebab…), l'ordine diventa Pronto per la cassa. */
(function(){ try{
 if(window.__bpZen) return; window.__bpZen = 1;
 var toolsOpen = false, classicWanted = false;
 var ID = 'bpZen', K_T = 'bp_zen_theme', K_F = 'bp_zen_fs', K_OFF = 'bp_zen_off';
 var zen = null, tick = 0, sig = '', seen = null, openSet = {}, undo = null, undoT = 0, wake = null, newIds = {};
 function $(s, r){ return (r || document).querySelector(s); }
 function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){ return null; } }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
 function PZ(){ return window.__pz || null; }
 function H(){ return PZ() && PZ().h; }
 function pad(n){ return (n < 10 ? '0' : '') + n; }
 function hhmm(ms){ var d = new Date(ms); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
 function isSvc(i){ try{ return bpIsSvc(i.product_name); }catch(e){ return false; } }
 function qty(i){ return Number(i.quantity || 1) || 1; }

 /* ---------- dati ---------- */
 function startOf(o){ var tg = H().targetMs(o); return isNaN(tg.ms) ? (o.created_at ? new Date(o.created_at).getTime() : Date.now()) : tg.ms; }
 function list(){
  var h = H(), z = PZ(), out = []; if(!h) return out;
  h.allOrders().forEach(function(o){
   var s = h.stOf(o); if(s !== 'Nuovo' && s !== 'In preparazione') return;
   try{ if(getOrderUrgencyMeta(o).type === 'future') return; }catch(e){}
   if(!z.reqKeys(o).length || z.allDone(o)) return;
   out.push(o);
  });
  out.sort(function(a, b){ return startOf(a) - startOf(b); });
  return out;
 }
 function cls(i){
  try{
   var nm = String(i.product_name || ''), wc = bpWorkCat(i);
   if(wc.k === 'servizio' || wc.k === 'bustina' || wc.k === 'bevanda' || wc.k === 'dolce') return null;
   if(/calzon/i.test(nm)) return 'calz';
   if(wc.k === 'pizza') return /maxi/i.test(String(i.size || '')) ? 'fam' : 'piz';
   if(wc.panz || /panzerott/i.test(nm)) return 'panz';
   if(wc.k === 'panino' && !wc.box) return /piadin/i.test(nm) ? 'pia' : 'pan';
  }catch(e){}
  return null;
 }
 function dt(i){ /* نوع العجينة: int / sg / nor */
  var t = String(i.product_name || '') + ' ' + String(i.notes || '') + ' ' + String(i.note || '');
  try{ ['addedIngs', 'added', 'mods', 'extras'].forEach(function(k){ var v = i[k]; if(v) t += ' ' + (Array.isArray(v) ? v.map(function(x){ return typeof x === 'string' ? x : (x && x.name) || ''; }).join(' ') : String(v)); }); }catch(e){}
  if(/glutin|gluten|celiac/i.test(t)) return 'sg'; if(/integrale/i.test(t)) return 'int'; return 'nor';
 }
 function countsOf(o){
  var c = {piz: 0, fam: 0, calz: 0, pan: 0, pia: 0, panz: 0, pat: 0, frx: 0, d: {piz: {nor: 0, int: 0, sg: 0}, fam: {nor: 0, int: 0, sg: 0}, calz: {nor: 0, int: 0, sg: 0}}}, its = H().itemsOf(o.id).filter(function(i){ return !isSvc(i); });
  its.forEach(function(i){ var k = cls(i); if(k){ c[k] += qty(i); if(c.d[k]) c.d[k][dt(i)] += qty(i); } });
  try{
   var t = bpFryDrink(its), oth = 0;
   Object.keys(t.friN || {}).forEach(function(n){ if(/panzerott/i.test(n)) return; if(!/patatin/i.test(n)) oth += t.friN[n]; });
   c.frx = oth; c.pat = Math.max(0, (t.fri || 0) - oth - sumRe(t.friN, /panzerott/i));
  }catch(e){}
  return c;
 }
 function sumRe(m, re){ var n = 0; Object.keys(m || {}).forEach(function(k){ if(re.test(k)) n += m[k]; }); return n; }
 function radar(ords){
  var t = {piz: 0, fam: 0, calz: 0, pan: 0, pia: 0, panz: 0, pat: 0, frx: 0, d: {piz: {nor: 0, int: 0, sg: 0}, fam: {nor: 0, int: 0, sg: 0}, calz: {nor: 0, int: 0, sg: 0}}};
  ords.forEach(function(o){ var c = countsOf(o); Object.keys(t).forEach(function(k){ if(k !== 'd') t[k] += c[k]; }); ['piz', 'fam', 'calz'].forEach(function(k){ ['nor', 'int', 'sg'].forEach(function(y){ t.d[k][y] += c.d[k][y]; }); }); });
  return t;
 }
 function needsOf(r){ var n = {nor: 0, int: 0, sg: 0}; ['piz', 'fam', 'calz'].forEach(function(k){ var m = k === 'fam' ? 3 : 1; ['nor', 'int', 'sg'].forEach(function(y){ n[y] += r.d[k][y] * m; }); }); return n; }
 function dough(needs){
  var inv = []; try{ inv = window.bpInvApi ? window.bpInvApi.list() : []; }catch(e){}
  return inv.filter(function(i){ return /^impasto\b/i.test(String(i.name || '')); }).map(function(i){
   var nm = String(i.name || ''), ty = /glutin|gluten|senza/i.test(nm) ? 'sg' : (/integrale/i.test(nm) ? 'int' : (/pizza/i.test(nm) ? 'nor' : null));
   var stock = Math.round((Number(i.stock) || 0) * 10) / 10, isPz = !!ty, n = ty ? needs[ty] : 0;
   return {name: nm, stock: stock, need: n, left: Math.round((stock - n) * 10) / 10, min: Number(i.min_alert) || 0, isPz: isPz};
  });
 }

 /* ---------- HTML ---------- */
 function subOf(d){ if(!d || (!d.int && !d.sg)) return ''; return '<em class="zn-sub">' + (d.nor ? '<u>' + d.nor + ' normali</u>' : '') + (d.int ? '<u class="i">🌾 ' + d.int + ' integrale</u>' : '') + (d.sg ? '<u class="g">🚫 ' + d.sg + ' senza glutine</u>' : '') + '</em>'; }
 function tile(k, n, ico, lab, cls2, d){ return '<div class="zn-tile ' + cls2 + (n ? '' : ' zero') + '"><i>' + ico + '</i><b>' + n + '</b><span>' + lab + '</span>' + subOf(d) + '</div>'; }
 function sideHtml(ords){
  var r = radar(ords), d = dough(needsOf(r)), h = '';
  h += '<div class="zn-sec">Radar</div><div class="zn-rad">' + tile('piz', r.piz, '🍕', 'Pizze', 'c-piz', r.d.piz) + tile('fam', r.fam, '🍕🍕', 'Famiglia · Maxi', 'c-fam', r.d.fam) + tile('calz', r.calz, '🥟', 'Calzoni', 'c-calz', r.d.calz) + '</div>';
  h += '<div class="zn-rad two">' + tile('pat', r.pat, '🍟', 'Patatine', 'c-pat') + tile('panz', r.panz, '🫓', 'Panzerotti', 'c-panz') + '</div>';
  var sm = []; if(r.pan) sm.push('🥪 ' + r.pan + ' panini'); if(r.pia) sm.push('🫓 ' + r.pia + ' piadine'); if(r.frx) sm.push('🍗 ' + r.frx + ' altri fritti');
  h += '<div class="zn-small">' + (sm.length ? sm.join(' · ') : 'Panini · piadine · altri fritti: niente') + '</div>';
  return h;
 }
 function doughHtml(ords){
  var r = radar(ords), d = dough(needsOf(r)), h = '';
  h += '<div class="zn-sec">Impasto</div><div class="zn-dough">';
  if(!d.length) h += '<div class="zn-note">Nessun articolo «Impasto» in magazzino.</div>';
  d.forEach(function(x){
   var st = x.isPz ? (x.left < 0 ? 'bad' : (x.left <= Math.max(3, x.min) ? 'warn' : 'ok')) : (x.min && x.stock <= x.min ? 'warn' : 'ok');
   h += '<div class="zn-d ' + st + '"><div class="n">' + E(x.name) + '</div><div class="v"><b>' + x.stock + '</b><small>ne hai</small></div>' +
    (x.isPz ? '<div class="v"><b>' + x.need + '</b><small>servono ora</small></div><div class="v"><b>' + x.left + '</b><small>restano</small></div>' : '') + '</div>';
  });
  return h + '</div>';
 }
 function destChip(o){ var d = H().dest(o); return '<span class="zn-dst">' + d.ico + ' ' + E(d.lab) + '</span>'; }
 function sumChips(c){
  var a = []; [['piz', '🍕'], ['fam', '🍕🍕'], ['calz', '🥟'], ['panz', '🫓'], ['pan', '🥪'], ['pia', '🫓']].forEach(function(p){ if(c[p[0]]) a.push('<span class="zn-ch">' + c[p[0]] + ' ' + p[1] + '</span>'); });
  try{ var ti = 0, tg = 0; ['piz', 'fam', 'calz'].forEach(function(k){ ti += c.d[k].int; tg += c.d[k].sg; }); if(ti) a.push('<span class="zn-ch zn-ci">🌾 ' + ti + '</span>'); if(tg) a.push('<span class="zn-ch zn-cg">🚫 ' + tg + ' SG</span>'); }catch(e){}
  return a.join('');
 }
 function linesHtml(o){
  return H().itemsOf(o.id).filter(function(i){ return !isSvc(i); }).map(function(i){
   var pa = {baseName: i.product_name, mods: []}; try{ pa = splitProductAndMods(i.product_name); }catch(e){}
   var sz = String(i.size || '').toLowerCase() === 'maxi' ? ' <em>MAXI</em>' : (String(i.size || '').toLowerCase() === 'baby' ? ' <em>BABY</em>' : '');
   var mods = (pa.mods || []).length ? '<div class="m">' + (pa.mods || []).map(E).join(' · ') + '</div>' : '';
   return '<div class="zn-l"><b>' + qty(i) + '×</b><div><div class="t">' + E(pa.baseName || i.product_name) + sz + '</div>' + mods + '</div></div>';
  }).join('');
 }
 function noteOf(o){ try{ return String(splitTimeAndNotes(o.notes).cleanNotes || '').trim(); }catch(e){ return ''; } }
 function cardHtml(o, idx){
  var c = countsOf(o), tg = H().targetMs(o), op = !!openSet[o.id], cu = String(o.customer_name || '').trim(), note = noteOf(o);
  var names = H().itemsOf(o.id).filter(function(i){ return !isSvc(i) && cls(i); }).map(function(i){ var pa = {baseName: i.product_name}; try{ pa = splitProductAndMods(i.product_name); }catch(e){} return (qty(i) > 1 ? qty(i) + '× ' : '') + String(pa.baseName || ''); }).slice(0, 4).join(' · ');
  return '<div class="zn-o' + (idx === 0 ? ' first' : '') + (op ? ' open' : '') + (newIds[o.id] && Date.now() - newIds[o.id] < 9000 ? ' fresh' : '') + '" data-o="' + E(o.id) + '">' +
   '<div class="zn-hd" data-a="tg" data-o="' + E(o.id) + '"><div class="r1"><b class="id">#' + E(o.id) + '</b>' + destChip(o) + '<span class="tm">' + E(tg.lab || hhmm(startOf(o))) + '</span>' + (cu && cu !== 'Cliente' ? '<span class="cu">' + E(cu.split(' ')[0]) + '</span>' : '') + '</div>' +
   '<div class="r2">' + sumChips(c) + '<span class="nm">' + E(names) + '</span></div>' +
   '<div class="r3"><span class="hint">' + (op ? 'Tocca per chiudere' : 'Tocca per i dettagli') + '</span><button type="button" class="zn-ok" data-a="ok" data-o="' + E(o.id) + '">✓ Pronto</button></div></div>' +
   '<div class="zn-b">' + linesHtml(o) + (note ? '<div class="zn-nt">📝 ' + E(note) + '</div>' : '') + '</div></div>';
 }
 function paint(){
  if(!zen) return;
  var ords = list(), sc = $('.zn-scroll', zen) ? $('.zn-scroll', zen).scrollTop : 0, th = ls(K_T) || 'auto';
  zen.setAttribute('data-th', th); zen.style.setProperty('--zf', ls(K_F) || '1');
  var tb = '<button data-a="th" data-v="light" class="' + (th === 'light' ? 'on' : '') + '" aria-label="Chiaro">☀️</button><button data-a="th" data-v="dark" class="' + (th === 'dark' ? 'on' : '') + '" aria-label="Scuro">🌙</button><button data-a="th" data-v="auto" class="' + (th === 'auto' ? 'on' : '') + '" aria-label="Auto">🌓</button>' +
   '<span class="sp"></span><button data-a="fm" aria-label="Testo più piccolo">A−</button><button data-a="fp" aria-label="Testo più grande">A+</button><span class="sp"></span><button data-a="fs" aria-label="Schermo intero">⛶</button><button data-a="old" aria-label="Schermata classica">↩︎ Classica</button>';
  zen.innerHTML = '<div class="zn-top"><div class="zn-ti">🍕 Pizzaiolo</div><div class="zn-ck" id="znClock">' + hhmm(Date.now()) + '</div><button type="button" class="zn-gear zn-lgb" data-noar="1" data-a="lang">' + lgLab() + '</button><button type="button" class="zn-gear" data-a="gear" aria-label="Impostazioni">⚙︎</button><button type="button" class="zn-gear zn-xx" data-a="x" aria-label="Chiudi">✕</button>' + (toolsOpen ? '<div class="zn-tools">' + tb + '</div>' : '') + '</div>' +
   '<div class="zn-scroll"><div class="zn-main"><aside class="zn-side">' + sideHtml(ords) + '</aside><section class="zn-q"><div class="zn-sec">In coda · ' + ords.length + '</div>' +
   (ords.length ? ords.map(cardHtml).join('') : '<div class="zn-empty">✅ Tutto fatto<br><small>Nuovi ordini appaiono qui da soli</small></div>') + '</section><aside class="zn-dg">' + doughHtml(ords) + '</aside></div></div>' +
   (undo ? '<div class="zn-toast"><span>✓ #' + E(undo.id) + ' segnato pronto</span><button type="button" data-a="undo">↩︎ Annulla</button></div>' : '');
  var s2 = $('.zn-scroll', zen); if(s2) s2.scrollTop = sc;
 }
 function signature(){
  var h = H(); if(!h) return '';
  return h.allOrders().map(function(o){ return o.id + '|' + o.status + '|' + (Array.isArray(o.pz_done) ? o.pz_done.join('.') : '') + '|' + (o.k_done ? 1 : 0) + '|' + h.itemsOf(o.id).length; }).join(',') + '#' + (undo ? undo.id : '') + openKeys();
 }
 function openKeys(){ return Object.keys(openSet).filter(function(k){ return openSet[k]; }).join('.'); }
 function beep(){ try{ var C = window.AudioContext || window.webkitAudioContext, a = new C(), o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.type = 'sine'; o.frequency.value = 880; g.gain.setValueAtTime(.18, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .6); o.start(); o.stop(a.currentTime + .6); }catch(e){} }
 function checkNew(){ var ids = {}, fresh = false; list().forEach(function(o){ ids[o.id] = 1; if(seen && !seen[o.id]){ fresh = true; newIds[o.id] = Date.now(); } }); seen = ids; if(fresh) beep(); }

 /* ---------- azioni ---------- */
 async function ready(id){
  var o = H().findOrder(id); if(!o) return;
  var prev = Array.isArray(o.pz_done) ? o.pz_done.slice() : null;
  try{ await PZ().doneAll(o); await PZ().finalize(o); }catch(e){ console.warn('[zen] ready', e); alert('Errore: ' + (e && e.message || e)); return; }
  undo = {id: o.id, prev: prev}; clearTimeout(undoT); undoT = setTimeout(function(){ undo = null; paint(); }, 9000);
  try{ if(typeof loadOrders === 'function') await loadOrders(); }catch(e){}
  sig = ''; paint();
 }
 async function doUndo(){
  if(!undo) return; var u = undo, o = H().findOrder(u.id); undo = null; clearTimeout(undoT);
  if(o){ try{ await PZ().undoDone(o, u.prev); await PZ().finalize(o); if(typeof loadOrders === 'function') await loadOrders(); }catch(e){ console.warn('[zen] undo', e); } }
  sig = ''; paint();
 }
 function onClick(e){
  var b = e.target.closest('[data-a]'); if(!b || !zen) return; var a = b.getAttribute('data-a');
  if(a === 'ok'){ e.stopPropagation(); b.disabled = true; ready(b.getAttribute('data-o')); return; }
  if(a === 'tg'){ var id = b.getAttribute('data-o'); openSet[id] = !openSet[id]; paint(); return; }
  if(a === 'undo'){ doUndo(); return; }
  if(a === 'th'){ ls(K_T, b.getAttribute('data-v')); paint(); return; }
  if(a === 'fm' || a === 'fp'){ var f = Math.max(.85, Math.min(1.9, (parseFloat(ls(K_F)) || 1) + (a === 'fp' ? .1 : -.1))); ls(K_F, f.toFixed(2)); paint(); return; }
  if(a === 'fs'){ try{ if(document.fullscreenElement) document.exitFullscreen(); else zen.requestFullscreen(); }catch(x){} return; }
  if(a === 'x'){ classicWanted = true; closeZen(); var px = document.querySelector('#bpPZ .pz-x'); if(px) px.click(); return; }
  if(a === 'lang'){ lgDo(); return; }
  if(a === 'gear'){ toolsOpen = !toolsOpen; sig = ''; paint(); return; }
  if(a === 'old'){ classicWanted = true; closeZen(); try{ if(window.bpOpenPizzaioloScreen) window.bpOpenPizzaioloScreen(); }catch(x){} return; }
 }
 try{ if(!ls('bp_pz_def2')){ ls('bp_pz_set', '0'); ls('bp_pz_def2', '1'); } }catch(e){}
 function cover(){ try{ var cl = document.getElementById('bpPZ'); if(!cl){ classicWanted = false; if(window.bpBanco) bpBanco.pzGone(); return; } if(!zen && window.bpBanco && bpBanco.want('pizza')){ if(!bpBanco.isOpen() && getComputedStyle(cl).display !== 'none' && window.BP_ROLE !== 'driver') bpBanco.open('pizza'); return; } if(!zen && !classicWanted && getComputedStyle(cl).display !== 'none' && !(window.BP_ROLE === 'driver')) openZen(); }catch(e){} }
 setInterval(cover, 250);
 function lgLab(){ try{ return (window.BPAR && BPAR.isOn()) ? '🇮🇹 Italiano' : '🇪🇬 عربي'; }catch(e){ return '🇪🇬 عربي'; } }
 function lgDo(){ try{ if(window.BPAR) BPAR.toggle(); }catch(e){} setTimeout(function(){ sig = ''; if(zen) paint(); [].forEach.call(document.querySelectorAll('.zn-lgb'), function(b){ b.textContent = lgLab(); }); }, 80); }
 function mkLg(cls){ var b = document.createElement('button'); b.type = 'button'; b.className = cls + ' zn-lgb'; b.setAttribute('data-noar', '1'); b.textContent = lgLab(); b.onclick = function(ev){ ev.stopPropagation(); lgDo(); }; return b; }
 function openZen(){
  if(zen || !document.body) return;
  if(window.bpBanco && bpBanco.want('pizza')){ bpBanco.open('pizza'); return; } /* b38.435: la schermata nuova; questa resta in ⚙️ */
  try{ if(window.BP_ROLE === 'driver') return; }catch(e){}
  zen = document.createElement('div'); zen.id = ID; zen.className = 'no-print';
  document.body.appendChild(zen); document.documentElement.classList.add('bp-zen-on');
  zen.addEventListener('click', onClick);
  seen = null; sig = ''; paint(); checkNew();
  tick = setInterval(function(){
   var c = $('#znClock', zen); if(c) c.textContent = hhmm(Date.now());
   var s = signature(); if(s !== sig){ sig = s; checkNew(); paint(); }
  }, 1000);
  try{ if(navigator.wakeLock) navigator.wakeLock.request('screen').then(function(w){ wake = w; }).catch(function(){}); }catch(e){}
 }
 function closeZen(){
  if(!zen) return; clearInterval(tick); try{ if(document.fullscreenElement) document.exitFullscreen(); }catch(e){}
  try{ if(wake) wake.release(); }catch(e){} wake = null; zen.remove(); zen = null; document.documentElement.classList.remove('bp-zen-on');
 }
 window.bpOpenZen = function(){ classicWanted = false; openZen(); };
 window.bpCloseZen = closeZen;

 /* ---------- ingressi: pulsante accanto a «Schermo pizzaiolo», nella schermata vecchia, e apertura automatica per il ruolo pizzaiolo ---------- */
 var autoDone = false;
 setInterval(function(){
  try{
   if(!document.body) return;
   ['#kitchenTab .topline', '#ordersTab .topline'].forEach(function(sel){
    var tl = $(sel); if(!tl || $('.zn-open', tl)) return; var b = document.createElement('button'); b.type = 'button'; b.className = 'blue zn-open'; b.textContent = '✨ Pizzaiolo Zen'; b.onclick = function(){ window.bpOpenZen(); }; (tl.querySelector('.pz-open') || tl.lastChild || tl).after ? (tl.querySelector('.pz-open') ? tl.querySelector('.pz-open').after(b) : tl.appendChild(b)) : tl.appendChild(b);
   });
   var pt = $('#bpPZ .pz-tools'); if(pt && !$('.zn-open', pt)){ var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'pz-btn zn-open'; b2.textContent = '✨ Schermata Zen'; b2.setAttribute('data-noar', '1'); b2.onclick = function(ev){ ev.stopPropagation(); window.bpOpenZen(); }; pt.appendChild(b2); }
   var ph = $('#bpPZ .pz-head'); if(ph && !$('.zn-hd2', ph)){ var x = $('.pz-x', ph), b3 = document.createElement('button'); b3.type = 'button'; b3.className = 'pz-btn zn-hd2'; b3.textContent = '✨ Zen'; b3.setAttribute('data-noar', '1'); b3.style.cssText = 'background:#7c6cf0;color:#fff;font-weight:800;border-radius:12px;padding:8px 14px'; b3.onclick = function(ev){ ev.stopPropagation(); window.bpOpenZen(); }; if(x) x.before(b3); else ph.appendChild(b3); }
   var ph2 = $('#bpPZ .pz-head'); if(ph2 && !$('.zn-lgb', ph2)){ var xx = $('.pz-x', ph2); var lb = mkLg('pz-btn'); lb.style.cssText = 'border-radius:12px;padding:8px 12px;font-weight:800'; if(xx) xx.before(lb); else ph2.appendChild(lb); }
   ['#kitchenTab .topline', '#ordersTab .topline'].forEach(function(sel){ var tl = $(sel); if(tl && !$('.zn-lgb', tl)){ tl.appendChild(mkLg('secondary')); } });
   [].forEach.call(document.querySelectorAll('.zn-lgb'), function(b){ var t = lgLab(); if(b.textContent !== t) b.textContent = t; });
   var role = document.body.getAttribute('data-role');
   if(role === 'pizzaiolo' && !autoDone && PZ()){ autoDone = true; setTimeout(openZen, 900); }
   if(role !== 'pizzaiolo') autoDone = false;
  }catch(e){}
 }, 1500);
}catch(e){ console.error('zen', e); } })();
