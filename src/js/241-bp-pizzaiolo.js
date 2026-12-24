
(function(){
if(window.__bpPZ) return; window.__bpPZ = 1;
var K_LOCAL='bp_pz_local', K_ENF='bp_pz_enforce', K_CAP='bp_pz_cap', K_FS='bp_pz_f', K_VIEW='bp_pz_view';
var BAKE_WINDOW_MIN = 15, PER_PIZZA_MIN = 1.2, DELIVERY_MIN = 10;
var PAL = [['#1f7a9e','#fff'],['#e0a21a','#1b1500'],['#c2457c','#fff'],['#3c9a5f','#fff'],['#7b5cc9','#fff'],['#d9622b','#fff'],['#2e8f8f','#fff'],['#a8a23a','#1b1500']];
var hasDoc = (typeof document !== 'undefined' && document && document.body);
var colMissing = false, pz = null, tick = 0, sig = '', force = 0, seen = null, chain = Promise.resolve(), wake = null;

function $(s, r){ return (r || document).querySelector(s); }
function $$(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){ return null; } }
function E(s){ s = String(s == null ? '' : s); return s.replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function allOrders(){ try{ return (typeof orders !== 'undefined' && Array.isArray(orders)) ? orders : []; }catch(e){ return []; } }
function itemsOf(id){ try{ return itemsByOrder.get(id) || []; }catch(e){ return []; } }
function findOrder(id){ var s = String(id), a = allOrders(); for(var i = 0; i < a.length; i++){ if(String(a[i].id) === s) return a[i]; } return null; }
function stOf(o){ try{ return normStatus(o.status); }catch(e){ return String(o.status || 'Nuovo'); } }
function isSvc(i){ try{ return bpIsSvc(i.product_name); }catch(e){ return false; } }
function roleNow(){ try{ return BP_ROLE; }catch(e){ return window.BP_ROLE || ''; } }
function canHand(){ var r = roleNow(); return r === 'manager' || r === 'cashier' || r === 'pizzaiolo'; }
function enforceOn(){ return ls(K_ENF) !== '0'; }
function pad2(n){ return (n < 10 ? '0' : '') + n; }
function hhmm(ms){ var d = new Date(ms); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }

/* ---------- dati: righe del pizzaiolo ---------- */
function pzLines(o){ return itemsOf(o.id).filter(function(i){ if(isSvc(i)) return false; try{ return bpStation3(i.product_name) === 'pizza'; }catch(e){ return false; } }); }
function lineKey(i, n){ return 'i' + (i.id != null ? i.id : 'n' + n); }
function breadUnits(o){ try{ var r = bpBreadCount(itemsOf(o.id).filter(function(i){ return !isSvc(i); })); return (r.pan || 0) + (r.pia || 0); }catch(e){ return 0; } }
function breadTxt(o){ try{ var r = bpBreadCount(itemsOf(o.id).filter(function(i){ return !isSvc(i); })), t = []; if(r.pan) t.push('Panini ×' + r.pan); if(r.pia) t.push('Piadine ×' + r.pia); return t.join(' · '); }catch(e){ return ''; } }
function reqKeys(o){ var k = pzLines(o).map(lineKey); if(breadUnits(o) > 0) k.push('pane'); return k; }
function hasKitchen(o){ try{ return !!bpCucinaPlan(itemsOf(o.id).filter(function(i){ return !isSvc(i); })).has; }catch(e){ return false; } }

/* ---------- stato condiviso (colonne orders.pz_done / orders.k_done) ---------- */
function lmap(){ try{ return JSON.parse(ls(K_LOCAL) || '{}'); }catch(e){ return {}; } }
function lset(k, v){ var m = lmap(); m[k] = v; ls(K_LOCAL, JSON.stringify(m)); }
function doneArr(o){ if(Array.isArray(o.pz_done)) return o.pz_done.map(String); var m = lmap()['p' + o.id]; return Array.isArray(m) ? m : []; }
function kDone(o){ return o.k_done === true || lmap()['k' + o.id] === true; }
function allDone(o){ var rk = reqKeys(o); if(!rk.length) return false; var d = doneArr(o); return rk.every(function(k){ return d.indexOf(k) >= 0; }); }
function colErr(r){ return !!(r && r.error && /pz_done|k_done|column|schema cache/i.test(String(r.error.message || ''))); }

var origUpdate = null;
async function setStatus(id, st){ if(origUpdate) return origUpdate(id, st); }
async function setKDone(o, val){
  o.k_done = val; lset('k' + o.id, val);
  try{ var r = await sb.from('orders').update({k_done: val}).eq('id', o.id); if(colErr(r)) colMissing = true; }catch(e){ console.warn('[pz] k_done', e); }
}
async function doneAll(o){
  var rk = reqKeys(o); o.pz_done = rk; lset('p' + o.id, rk);
  try{ var r = await sb.from('orders').update({pz_done: rk}).eq('id', o.id); if(colErr(r)) colMissing = true; }catch(e){ console.warn('[pz] doneAll', e); }
}
async function undoDone(o, prev){ var a = Array.isArray(prev) ? prev : []; o.pz_done = a; lset('p' + o.id, a); try{ var r = await sb.from('orders').update({pz_done: a}).eq('id', o.id); if(colErr(r)) colMissing = true; }catch(e){ console.warn('[pz] undo', e); } } /* b38.284: usata da Pizzaiolo Zen */
async function finalize(o){
  var st = stOf(o);
  if(st === 'Completato' || st === 'Annullato' || st === 'In consegna') return;
  var d = doneArr(o);
  if(allDone(o)){
    if(!hasKitchen(o) || kDone(o)){ if(st !== 'Pronto') await setStatus(o.id, 'Pronto'); }
    else if(st === 'Nuovo') await setStatus(o.id, 'In preparazione');
  } else if(st === 'Pronto'){ await setStatus(o.id, 'In preparazione'); }
  else if(st === 'Nuovo' && d.length){ await setStatus(o.id, 'In preparazione'); }
}
function toggle(oid, key){
  chain = chain.then(async function(){
    var o = findOrder(oid); if(!o) return;
    var cur = doneArr(o).slice(), ix = cur.indexOf(key);
    if(ix >= 0) cur.splice(ix, 1); else cur.push(key);
    o.pz_done = cur; lset('p' + o.id, cur);
    paint();
    try{ var r = await sb.from('orders').update({pz_done: cur}).eq('id', o.id); if(colErr(r)){ colMissing = true; } else if(r && r.error){ alert('Errore salvataggio pizzaiolo: ' + r.error.message); } }catch(e){ console.warn('[pz] toggle', e); }
    try{ await finalize(o); }catch(e){ console.warn('[pz] finalize', e); }
    try{ if(typeof loadOrders === 'function') await loadOrders(); }catch(e){}
    paint();
  }).catch(function(e){ console.warn('[pz] chain', e); });
  return chain;
}

/* ---------- destinazione e orari ---------- */
function dest(o){
  var t = String(o.order_type || ''), tb = ''; try{ tb = bpTableNo(o) || ''; }catch(e){}
  var blob = String(o.customer_name || '') + ' ' + String(o.notes || '') + ' ' + String(o.piattaforma || '');
  var pl = /deliveroo/i.test(blob) ? 'Deliveroo' : (/glovo/i.test(blob) ? 'Glovo' : (/just\s*-?\s*eat/i.test(blob) ? 'Just Eat' : ''));
  if(pl) return {k: 'plat', ico: '📲', lab: pl, go: 'Completato', btn: '📲 Consegnato al rider ' + pl};
  if(tb) return {k: 'tav', ico: '🍽️', lab: 'Tavolo ' + tb, go: 'Completato', btn: '🍽️ Portato al tavolo ' + tb};
  if(/consegna|domicilio/i.test(t)) return {k: 'dom', ico: '🛵', lab: 'Domicilio', go: 'In consegna', btn: '🛵 Passa alla consegna'};
  return {k: 'rit', ico: '🛍️', lab: 'Ritiro', go: 'Completato', btn: '🛍️ Consegnato al cliente (banco)'};
}
function targetMs(o){
  try{
    var m = getOrderUrgencyMeta(o), x = /^(\d{1,2}):(\d{2})$/.exec(String(m.timeLabel || '')); if(!x) return {ms: NaN, lab: 'Subito'};
    var base = (o.is_scheduled && o.scheduled_at) ? new Date(o.scheduled_at) : new Date(o.created_at || Date.now());
    var d = new Date(base); d.setHours(Number(x[1]), Number(x[2]), 0, 0);
    return {ms: d.getTime(), lab: m.timeLabel};
  }catch(e){ return {ms: NaN, lab: '—'}; }
}
function colorOf(o){ var n = Number(String(o.id).replace(/\D/g, '')) || 0; return PAL[n % PAL.length]; }
function modsHtml(i){
  var p; try{ p = splitProductAndMods(i.product_name); }catch(e){ return ''; }
  var out = [];
  (p.mods || []).forEach(function(m){
    if(/^\+?\s*solo\b/i.test(m)) return;
    if(/^senza\s+/i.test(m)) out.push('<span class="m-no">🚫 ' + E(m.replace(/^senza\s+/i, '').toUpperCase()) + '</span>');
    else if(/^nota:/i.test(m) || bpIsPrepNote(m)) out.push('<span class="m-nt">📝 ' + E(m.replace(/^nota:\s*/i, '')) + '</span>');
    else out.push('<span class="m-ex">➕ ' + E(m.replace(/^\+\s*/, '').toUpperCase()) + '</span>');
  });
  return out.join(' ');
}
function baseName(i){ try{ var p = splitProductAndMods(i.product_name), n = String(p.baseName || ''); return n.replace(/^men[uù]\s+/i, '').trim() || n; }catch(e){ return String(i.product_name || ''); } }
function sizeTag(i){ var s = String(i.size || '').toLowerCase(); if(window.bpIsInt && bpIsInt(i.product_name)) return bpIntWord(s); return s === 'maxi' ? 'MAXI' : (s === 'baby' ? 'BABY' : ''); }

/* ---------- modello ---------- */
function model(){
  var now = Date.now(), list = [];
  allOrders().forEach(function(o){
    var s = stOf(o); if(s !== 'Nuovo' && s !== 'In preparazione' && s !== 'Pronto') return;
    var rk = reqKeys(o); if(!rk.length) return;
    try{ if(getOrderUrgencyMeta(o).type === 'future') return; }catch(e){}
    var lines = pzLines(o), d = doneArr(o), units = 0, dn = 0;
    lines.forEach(function(i, n){ var q = Number(i.quantity || 1); units += q; if(d.indexOf(lineKey(i, n)) >= 0) dn += q; });
    var ds = dest(o), tg = targetMs(o), created = o.created_at ? new Date(o.created_at).getTime() : now;
    var lead = Math.floor(units * PER_PIZZA_MIN) + (ds.k === 'dom' ? DELIVERY_MIN : 0);
    var start = isNaN(tg.ms) ? created : tg.ms - lead * 60000;
    list.push({o: o, st: s, lines: lines, rk: rk, d: d, units: units, done: dn, ds: ds, tg: tg, start: start, all: allDone(o), kit: hasKitchen(o), kd: kDone(o), bread: breadUnits(o) > 0, col: colorOf(o)});
  });
  list.sort(function(a, b){ return (a.st === 'Pronto') - (b.st === 'Pronto') || a.start - b.start; });
  return list;
}
function badge(x, now){
  if(x.st === 'Pronto' || (x.all && (!x.kit || x.kd))) return '<span class="pz-bd g">✅ PRONTO</span>';
  if(x.all) return '<span class="pz-bd w">⏳ attende cucina</span>';
  if(x.start <= now) return '<span class="pz-bd r">INIZIA ORA</span>';
  return '<span class="pz-bd ' + (x.start - now <= 10 * 60000 ? 'y' : 'g') + '">Inizia ' + hhmm(x.start) + '</span>';
}

/* ---------- HTML (stile schermo cucina: scroll unico, colori con significato) ---------- */
var newIds = {};
var DST_COL = {rit: '#fb923c', dom: '#22d3ee', tav: '#2dd4bf', plat: '#f472b6'};
var RANK = {late: 0, now: 1, soon: 2, later: 3};
function isFresh(id){ var t = newIds[id]; return !!(t && Date.now() - t < 9000); }
function fm(n){ n = Math.abs(n); return n >= 60 ? Math.floor(n / 60) + 'h' + pad2(n % 60) : n + '′'; }
function etaMin(x, now){ return isNaN(x.tg.ms) ? null : Math.round((x.tg.ms - now) / 60000); }
function urg(x, now){
  if(x.st === 'Pronto' || (x.all && (!x.kit || x.kd))) return 'done';
  if(x.all) return 'wait';
  var e = etaMin(x, now);
  if(e !== null && e < -2) return 'late';
  if(x.start <= now) return 'now';
  if(x.start - now <= 10 * 60000) return 'soon';
  return 'later';
}
function badge(x, now){
  var u = urg(x, now), e = etaMin(x, now);
  if(u === 'done') return '<span class="pz-bd g">✅ PRONTO</span>';
  if(u === 'wait') return '<span class="pz-bd w">⏳ attende cucina</span>';
  if(u === 'late') return '<span class="pz-bd r">⚠️ RITARDO ' + fm(e) + '</span>';
  if(u === 'now') return '<span class="pz-bd r">🔥 INIZIA ORA</span>';
  return '<span class="pz-bd ' + (u === 'soon' ? 'y' : 'b') + '">Inizia ' + hhmm(x.start) + '</span>';
}
function custOf(o){ var c = String(o.customer_name || '').trim(); return (c && c !== 'Cliente') ? c : ''; }
function noteOf(o){ try{ return String(splitTimeAndNotes(o.notes).cleanNotes || '').trim(); }catch(e){ return ''; } }
function nameHtml(n){ try{ return bpNameHtml(n); }catch(e){ return E(n); } }
function dstChip(ds){ return '<span class="dst" style="--dc:' + (DST_COL[ds.k] || '#94a3b8') + '">' + ds.ico + ' ' + E(ds.lab) + '</span>'; }
function szHtml(i){ var s = sizeTag(i); return s ? '<i class="sz' + (s === 'BABY' ? ' b' : '') + '">' + s + '</i>' : ''; }
function etaHtml(x, now){
  var e = etaMin(x, now); if(e === null) return '';
  if(x.st === 'Pronto' || x.all) return '';
  return e < -2 ? '<span class="eta late">⚠️ ritardo ' + fm(e) + '</span>' : '<span class="eta' + (e <= 10 ? ' soon' : '') + '">⏰ tra ' + fm(Math.max(e, 0)) + '</span>';
}
/* riga = una pizza di un ordine (si tocca per segnarla fatta) */
function rowHtml(x, i, n, key, now){
  var done = x.d.indexOf(key) >= 0, mods = modsHtml(i), cu = custOf(x.o), nt = noteOf(x.o);
  return '<button type="button" class="pz-row' + (done ? ' done' : '') + (isFresh(x.o.id) ? ' new' : '') + '" data-a="t" data-o="' + E(x.o.id) + '" data-k="' + E(key) + '" style="--oc:' + x.col[0] + ';--of:' + x.col[1] + '">' +
    '<span class="pz-pill">#' + E(x.o.id) + '</span><span class="pz-rb">' +
    '<span class="pz-r1"><b class="q">×' + E(i.quantity || 1) + '</b>' + dstChip(x.ds) + szHtml(i) + (cu ? '<span class="cu">👤 ' + E(cu) + '</span>' : '') + '</span>' +
    '<span class="pz-r2"><span class="tm">⏰ ' + E(x.tg.lab) + '</span>' + (done ? '' : etaHtml(x, now)) + '</span>' +
    (mods ? '<span class="pz-r3">' + mods + '</span>' : '') + (nt ? '<span class="pz-r3"><span class="m-nt">📝 ' + E(nt) + '</span></span>' : '') +
    '</span><span class="pz-box"></span></button>';
}
function breadRow(x, now){
  var dn = x.d.indexOf('pane') >= 0, cu = custOf(x.o), nt = noteOf(x.o);
  return '<button type="button" class="pz-row' + (dn ? ' done' : '') + (isFresh(x.o.id) ? ' new' : '') + '" data-a="t" data-o="' + E(x.o.id) + '" data-k="pane" style="--oc:' + x.col[0] + ';--of:' + x.col[1] + '">' +
    '<span class="pz-pill">#' + E(x.o.id) + '</span><span class="pz-rb"><span class="pz-r1"><b class="q" style="font-size:1.05em">' + E(breadTxt(x.o)) + '</b>' + dstChip(x.ds) + (cu ? '<span class="cu">👤 ' + E(cu) + '</span>' : '') + '</span>' +
    '<span class="pz-r2"><span class="tm">⏰ ' + E(x.tg.lab) + '</span>' + (dn ? '' : etaHtml(x, now)) + '</span>' + (nt ? '<span class="pz-r3"><span class="m-nt">📝 ' + E(nt) + '</span></span>' : '') + '</span><span class="pz-box"></span></button>';
}
/* riga dentro la scheda ordine */
function lineHtml(x, i, n){
  var key = lineKey(i, n), done = x.d.indexOf(key) >= 0, mods = modsHtml(i);
  return '<button type="button" class="pz-ln' + (done ? ' done' : '') + '" data-a="t" data-o="' + E(x.o.id) + '" data-k="' + E(key) + '" style="--oc:#fbbf24"><span class="l"><b>' + E(i.quantity || 1) + '× ' + nameHtml(baseName(i)) + ' ' + szHtml(i) + '</b>' + (mods ? '<small>' + mods + '</small>' : '') + '</span><span class="pz-box"></span></button>';
}
function breadLn(x){
  var done = x.d.indexOf('pane') >= 0;
  return '<button type="button" class="pz-ln' + (done ? ' done' : '') + '" data-a="t" data-o="' + E(x.o.id) + '" data-k="pane" style="--oc:#fbbf24"><span class="l"><b>🥖 PANE · ' + E(breadTxt(x.o)) + '</b><small>da preparare per la cucina</small></span><span class="pz-box"></span></button>';
}
function kitLine(x){
  if(!x.kit) return '';
  return '<span class="pz-kc' + (x.kd ? ' ok' : '') + '">🍳 Cucina: ' + (x.kd ? 'finita ✓' : 'in corso') + '</span>';
}
function goBtn(x){
  if(x.st !== 'Pronto' && canHand() && x.st !== 'Completato' && x.st !== 'Annullato' && x.st !== 'In consegna') return '<button type="button" class="pz-go pz-fin" data-a="fin" data-o="' + E(x.o.id) + '">✅ FINITO · PRONTO</button>';
  if(x.st !== 'Pronto' || !canHand()) return '';
  return '<button type="button" class="pz-go" data-a="go" data-o="' + E(x.o.id) + '" data-n="' + E(x.ds.go) + '">' + E(x.ds.btn) + '</button>';
}
function cardHtml(x, expanded, now){
  var u = urg(x, now), pct = x.units ? Math.round(x.done * 100 / x.units) : (x.all ? 100 : 0), cu = custOf(x.o), nt = noteOf(x.o);
  var h = '<div class="pz-card u-' + u + (isFresh(x.o.id) ? ' new' : '') + '">' +
    '<div class="pz-ch"><span class="pz-pill" style="--oc:' + x.col[0] + ';--of:' + x.col[1] + '">#' + E(x.o.id) + '</span>' + dstChip(x.ds) + '<span class="pz-tm">' + E(x.tg.lab) + '</span></div>' +
    (cu ? '<div class="cu">👤 ' + E(cu) + '</div>' : '') +
    '<div class="pz-bar"><i style="width:' + pct + '%"></i></div>';
  if(expanded){
    h += x.lines.map(function(i, n){ return lineHtml(x, i, n); }).join('');
    if(x.bread) h += breadLn(x);
  }
  if(nt) h += '<div class="pz-nt">📝 ' + E(nt) + '</div>';
  h += '<div class="pz-cf"><span>🍕 ' + x.done + '/' + x.units + (x.bread ? ' · 🥖' : '') + '</span>' + etaHtml(x, now) + kitLine(x) + badge(x, now) + '</div>' + goBtn(x) + '</div>';
  return h;
}
function groupsHtml(list, now){
  var map = {}, order = [];
  list.forEach(function(x){
    if(urg(x, now) === 'done') return;
    var u = urg(x, now);
    x.lines.forEach(function(i, n){
      var nm = baseName(i), g = map[nm];
      if(!g){ g = map[nm] = {name: nm, html: nameHtml(nm), rows: [], pend: 0, start: Infinity, rank: 9}; order.push(g); }
      var key = lineKey(i, n), done = x.d.indexOf(key) >= 0;
      g.rows.push(rowHtml(x, i, n, key, now));
      if(!done){ g.pend += Number(i.quantity || 1); g.start = Math.min(g.start, x.start); g.rank = Math.min(g.rank, RANK[u] === undefined ? 3 : RANK[u]); }
    });
    if(x.bread){
      var g2 = map['🥖 PANE'] || (map['🥖 PANE'] = {name: '🥖 PANE', html: '🥖 PANE · panini/piadine', rows: [], pend: 0, start: Infinity, rank: 9}); if(order.indexOf(g2) < 0) order.push(g2);
      var dn = x.d.indexOf('pane') >= 0;
      g2.rows.push(breadRow(x, now));
      if(!dn){ g2.pend += 1; g2.start = Math.min(g2.start, x.start); g2.rank = Math.min(g2.rank, RANK[u] === undefined ? 3 : RANK[u]); }
    }
  });
  order.sort(function(a, b){ return (a.pend === 0) - (b.pend === 0) || a.rank - b.rank || a.start - b.start; });
  var names = ['late', 'now', 'soon', 'later'];
  return order.map(function(g){
    var u = g.pend ? names[g.rank] || 'later' : 'fin';
    var tag = g.pend && (u === 'late' || u === 'now') ? '<span class="pz-tag">' + (u === 'late' ? '⚠️ IN RITARDO' : '🔥 PARTI ORA') + '</span>' : (g.pend && u === 'soon' ? '<span class="pz-tag">⏰ tra poco</span>' : '');
    return '<div class="pz-g u-' + u + (g.pend ? '' : ' fin') + '"><div class="pz-gh"><div class="pz-qty">×' + g.pend + '</div><div class="pz-gn"><b>' + g.html + '</b>' + tag + '</div></div><div class="pz-rows">' + g.rows.join('') + '</div></div>';
  }).join('');
}
function legendHtml(){
  function s(c, t){ return '<span><i style="--k:' + c + '"></i>' + t + '</span>'; }
  var open = ls('bp_pz_leg') === '1';
  var h = '<button type="button" class="pz-legh" data-a="lg" aria-expanded="' + open + '"><span>🎨 Guida ai colori dello chef</span><span class="dots"><i style="--k:#ef4444"></i><i style="--k:#f59e0b"></i><i style="--k:#3b82f6"></i><i style="--k:#8b5cf6"></i><i style="--k:#22c55e"></i></span><em>' + (open ? '▾' : '▸') + '</em></button>';
  if(!open) return '<div class="pz-legw">' + h + '</div>';
  return '<div class="pz-legw">' + h + '<div class="pz-leg">' +
    '<div class="pz-lg">' + s('#ef4444', 'Rosso: inizia ora / in ritardo') + s('#f59e0b', 'Giallo: tra poco (≤10′)') + s('#3b82f6', 'Blu: più tardi') + s('#8b5cf6', 'Viola: attende la cucina') + s('#22c55e', 'Verde: fatto / pronto') + '</div>' + '<div class="pz-lg">' + s('#22c55e', 'Fascia forno: libera') + s('#f59e0b', 'Fascia forno: ≥60% piena') + s('#ef4444', 'Fascia forno: piena / oltre') + '</div>' +
    '<div class="pz-lg">' + s('#fb923c', '🛍️ Ritiro') + s('#22d3ee', '🛵 Domicilio') + s('#2dd4bf', '🍽️ Tavolo') + s('#f472b6', '📲 Piattaforma') + '</div>' +
    '<div class="pz-lg"><span style="color:#fca5a5">🚫 SENZA</span><span style="color:#86efac">➕ EXTRA</span><span style="color:#fde68a">📝 NOTA</span><span><i style="--k:#7c3aed"></i>MAXI</span><span><i style="--k:#0e7490"></i>BABY</span></div>' +
    '<div class="pz-foot">Il colore del numero #ordine è solo per riconoscere lo stesso ordine fra le pizze.</div></div></div>';
}

/* ---------- guida forno: fasce da 15' (solo informativa, non cambia nessun orario) ---------- */
function guideHtml(now){
  var OV = window.__ov; if(!OV || !OV.load) return '';
  var open = ls('bp_pz_guide') !== '0', SL = 15 * 60000, cap = OV.cap(now);
  var d0 = new Date(now); d0.setHours(0, 0, 0, 0); var day = d0.getTime(), map = OV.load(day);
  var cur = Math.floor(now / SL) * SL, last = cur + 8 * SL, k;
  for(k in map){ if(k !== '__queue' && Number(k) > last && Number(k) < day + 864e5) last = Number(k); }
  last = Math.min(last, cur + 16 * SL);
  var head = '<div class="pz-sh blu" data-a="gd" style="cursor:pointer"><span>🕒 GUIDA FORNO · fasce da 15′</span><em>' + (open ? '▾' : '▸') + ' ' + (map.__queue || 0) + ' pizze</em></div>';
  if(!open) return head;
  var rows = '';
  for(var s = cur; s <= last; s += SL){
    cap = OV.cap(s); var e = map[s], n = e ? e.n : 0, free = Math.max(0, Math.floor(cap - n)), pct = Math.min(100, Math.round(n * 100 / Math.max(cap, 1)));
    var cls = n > cap ? 'bad' : (n >= cap ? 'full' : (n >= cap * .6 ? 'mid' : 'low'));
    var chips = e ? e.list.map(function(x){ return '<span class="gc">#' + E(x.o.id) + ' ×' + x.u + '</span>'; }).join('') : '';
    rows += '<div class="pz-gs ' + cls + (s === cur ? ' cur' : '') + '"><div class="gt">' + (s === cur ? '<b>ORA</b>' : hhmm(s)) + '<small>' + hhmm(s) + '–' + hhmm(s + SL) + '</small></div>' +
      '<div class="gm"><div class="gb"><i style="width:' + pct + '%"></i></div><div class="gx2">' + (chips || '<span class="ge">libera</span>') + '</div></div>' +
      '<div class="gn"><b>' + n + '/' + cap + '</b><small>' + (n > cap ? '+' + (n - cap) + ' oltre' : free + ' liberi') + '</small></div></div>';
  }
  return head + '<div class="pz-gd">' + rows + '</div>';
}
function nextChip(now, cap){
  try{
    var OV = window.__ov; if(!OV || !OV.load) return '';
    var SL = 900000, d0 = new Date(now); d0.setHours(0, 0, 0, 0); var m = OV.load(d0.getTime()), s = Math.floor(now / SL) * SL + SL, b = (m[s] && m[s].n) || 0; cap = OV.cap(s);
    return '<div class="pz-chip2 ' + (b > cap ? 'bad' : (b >= cap * .6 ? 'warn' : 'ok')) + '">⏭ ' + hhmm(s) + ' · ' + b + '/' + cap + (b >= cap ? ' PIENA' : ' · ' + Math.floor(cap - b) + ' liberi') + '</div>';
  }catch(e){ return ''; }
}
function secHead(cls, t, n){ return '<div class="pz-sh ' + cls + '"><span>' + t + '</span><em>' + n + '</em></div>'; }
function buildHtml(){
  var now = Date.now(), list = model(), view = ls(K_VIEW) === 'ord' ? 'ord' : 'piz';
  var pend = 0, forno = 0, cap = Number(ls(K_CAP)) || 12, late = 0, ready = 0;
  var ovc = null; try{ ovc = window.__ov ? window.__ov.current() : null; }catch(e){}
  list.forEach(function(x){
    var u = urg(x, now); if(u === 'late') late++; if(u === 'done'){ ready++; return; }
    x.lines.forEach(function(i, n){ if(x.d.indexOf(lineKey(i, n)) < 0){ var q = Number(i.quantity || 1); pend += q; if(x.start <= now + BAKE_WINDOW_MIN * 60000) forno += q; } });
  });
  if(ovc){ forno = ovc.n; cap = ovc.cap; }
  var fcls = forno > cap ? 'bad' : (forno > cap - 2 ? 'warn' : 'ok');
  var head = '<div class="pz-h1"><div class="pz-clock" id="pzClock">' + hhmm(now) + '</div>' +
    '<div class="pz-chip2 todo">🍕 Da fare ' + pend + '</div>' +
    (ready ? '<div class="pz-chip2 ok">✅ Pronti ' + ready + '</div>' : '') +
    (late ? '<div class="pz-chip2 late">🚨 ' + late + ' in ritardo</div>' : '') +
    nextChip(now, cap) + '<div class="pz-sp"></div><button type="button" class="pz-x" data-a="x">✕</button></div>' +
    '<div class="pz-seg"><button type="button" class="' + (view === 'piz' ? 'on' : '') + '" data-a="v" data-v="piz">🍕 Per pizza</button><button type="button" class="' + (view === 'ord' ? 'on' : '') + '" data-a="v" data-v="ord">📋 Per ordine</button><button type="button" class="pz-set' + (ls('bp_pz_set') === '1' ? ' on' : '') + '" data-a="set" aria-label="Impostazioni schermo" aria-expanded="' + (ls('bp_pz_set') === '1') + '">⚙️</button></div>';
  var tools = '<button type="button" class="pz-btn" data-a="cap" title="Capacità forno">🔥 Forno ' + forno + '/' + cap + '</button>' +
    (roleNow() === 'manager' ? '<button type="button" class="pz-btn" data-a="enf" title="Collega pizzaiolo e cucina">🔗 ' + (enforceOn() ? 'Cucina ON' : 'Cucina OFF') + '</button>' : '') +
    '<button type="button" class="pz-btn" data-a="m">A− Testo</button><button type="button" class="pz-btn" data-a="p">A+ Testo</button>' +
    '<button type="button" class="pz-btn" data-a="fs">⛶ Schermo intero</button>' +
    '<button type="button" class="pz-btn" data-a="out" title="Cambia utente">🔄 Cambia utente</button>';
  var warn = colMissing ? '<div class="pz-warn">⚠️ Colonne pz_done / k_done mancanti: esegui pizzaiolo.sql in Supabase. Per ora i segni valgono solo su questo dispositivo e il collegamento con la cucina non è condiviso.</div>' : '';
  var oven = '<div class="pz-oven ' + fcls + '"><span>🔥 Forno</span><div class="bar"><i style="width:' + Math.min(100, Math.round(forno * 100 / Math.max(cap, 1))) + '%"></i></div><b>' + forno + '/' + cap + '</b><small>prossimi ' + BAKE_WINDOW_MIN + '′</small></div>';
  var work = list.filter(function(x){ return urg(x, now) !== 'done'; }), done = list.filter(function(x){ return urg(x, now) === 'done'; });
  var readyHtml = done.length ? secHead('grn', '✅ PRONTI · DA CONSEGNARE', done.length) + done.map(function(x){ return cardHtml(x, false, now); }).join('') : '';
  var body; oven += guideHtml(now);
  if(!list.length){ body = oven + '<div class="pz-empty">🍕 Nessuna pizza da preparare</div>'; }
  else if(view === 'piz'){
    body = oven + '<div class="pz-cols two"><div class="pz-col">' + secHead('red', '🍕 PIZZE DA FARE', pend) + (groupsHtml(list, now) || '<div class="pz-empty">✅ Tutto fatto</div>') + '</div>' +
      '<div class="pz-col">' + (work.length ? secHead('blu', '📋 ORDINI IN LAVORAZIONE', work.length) + work.map(function(x){ return cardHtml(x, false, now); }).join('') : '') + readyHtml + '</div></div>' +
      '<div class="pz-foot">Tocca la riga (o il quadratino) per segnare la pizza fatta. L\'ordine diventa «Pronto» solo quando il pizzaiolo e la cucina hanno finito entrambi.</div>';
  } else {
    body = oven + (work.length ? secHead('blu', '📋 ORDINI IN LAVORAZIONE', work.length) + '<div class="pz-grid">' + work.map(function(x){ return cardHtml(x, true, now); }).join('') + '</div>' : '') +
      (done.length ? secHead('grn', '✅ PRONTI · DA CONSEGNARE', done.length) + '<div class="pz-grid">' + done.map(function(x){ return cardHtml(x, false, now); }).join('') + '</div>' : '');
  }
  body += legendHtml();
  return {head: head, tools: tools, warn: warn, body: body, view: view};
}

/* ---------- schermata ---------- */
function paint(){
  if(!pz) return;
  var m; try{ m = buildHtml(); }catch(e){ console.warn('[pz] render', e); return; }
  var sc = pz.scrollTop;
  $('.pz-head', pz).innerHTML = m.head; $('.pz-tools', pz).innerHTML = m.tools; $('.pz-tools', pz).classList.toggle('open', ls('bp_pz_set') === '1'); $('.pz-wn', pz).innerHTML = m.warn;
  $('.pz-body', pz).innerHTML = m.body;
  pz.scrollTop = sc;
}
function signature(){
  return allOrders().map(function(o){ return o.id + '|' + o.status + '|' + (Array.isArray(o.pz_done) ? o.pz_done.join('.') : '') + '|' + (o.k_done ? 1 : 0) + '|' + itemsOf(o.id).length; }).join(',') + '|' + Object.keys(lmap()).length;
}
function beep(){ try{ var C = window.AudioContext || window.webkitAudioContext, a = new C(), o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 880; g.gain.value = .15; o.start(); setTimeout(function(){ try{ o.stop(); a.close(); }catch(e){} }, 350); }catch(e){} }
function checkNew(){
  var ids = {}, fresh = false; model().forEach(function(x){ ids[x.o.id] = 1; if(seen && !seen[x.o.id] && x.st !== 'Pronto'){ fresh = true; newIds[x.o.id] = Date.now(); } });
  seen = ids; if(fresh) beep();
}
function toastMsg(t){ if(!hasDoc) return; var d = $('#pzToast') || document.createElement('div'); d.id = 'pzToast'; d.textContent = t; document.body.appendChild(d); clearTimeout(d._t); d._t = setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 3500); }
function openPZ(){
  if(window.BP_ROLE==='driver'){ try{ bpFlash(window.bpL?window.bpL('Non hai il permesso di aprire questa schermata.','مالكش صلاحية الدخول على الشاشة دي.'):'Non hai il permesso di aprire questa schermata.', true); }catch(e){} return; } /* b38.184 */
  if(pz || !hasDoc) return;
  pz = document.createElement('div'); pz.id = 'bpPZ'; pz.className = 'no-print';
  pz.style.setProperty('--pzf', ls(K_FS) || '1');
  pz.innerHTML = '<div class="pz-head"></div><div class="pz-tools"></div><div class="pz-wn"></div><div class="pz-body"></div>';
  document.body.appendChild(pz); document.documentElement.classList.add('bp-pz-on');
  seen = null; sig = ''; paint(); checkNew();
  tick = setInterval(function(){
    var c = $('#pzClock', pz); if(c) c.textContent = hhmm(Date.now());
    var s = signature(); force++;
    if(s !== sig || force >= 15){ sig = s; force = 0; checkNew(); paint(); }
  }, 1000);
  
  try{ if(navigator.wakeLock) navigator.wakeLock.request('screen').then(function(w){ wake = w; }).catch(function(){}); }catch(e){}
}
function closePZ(){
  if(!pz) return; clearInterval(tick); try{ if(document.fullscreenElement) document.exitFullscreen(); }catch(e){}
  try{ if(wake) wake.release(); }catch(e){} wake = null;
  pz.remove(); pz = null; document.documentElement.classList.remove('bp-pz-on');
  if(roleNow() === 'pizzaiolo'){ try{ switchTab('orders'); }catch(e){} }
}
/* tocchi sulla schermata pizzaiolo: gestiti sulla finestra in fase di cattura (prima di qualsiasi altro script) e su pointerup,
   così nessun altro handler/overlay/ridisegno può "mangiarsi" il tocco */
var pdn = null, lastTap = 0;
window.addEventListener('pointerdown', function(e){ pdn = (pz && pz.contains(e.target)) ? {x: e.clientX, y: e.clientY, t: e.target} : null; }, true);
window.addEventListener('pointerup', function(e){
  if(!pz || !pdn) return; var t = pdn.t, d = Math.hypot(e.clientX - pdn.x, e.clientY - pdn.y); pdn = null;
  if(d > 12) return; lastTap = Date.now();
  try{ onClick({target: t}); }catch(x){ console.warn('[pz] tap', x); }
}, true);
window.addEventListener('click', function(e){
  if(!pz || !pz.contains(e.target)) return;
  if(Date.now() - lastTap < 700) return; /* già gestito da pointerup */
  try{ onClick(e); }catch(x){ console.warn('[pz] click', x); }
}, true);
function onClick(e){
  try{ if(window.bpLettura && window.bpLettura.tapPZ(e.target)) return; }catch(x){ console.warn('[lettura]', x); }
  var b = e.target.closest('[data-a]'); if(!b) return; var a = b.getAttribute('data-a');
  if(a === 't'){ var oid = b.getAttribute('data-o'), o = findOrder(oid); toggle(o ? o.id : oid, b.getAttribute('data-k')); return; }
  if(a === 'go'){ b.disabled = true; var id = b.getAttribute('data-o'), o2 = findOrder(id); setStatus(o2 ? o2.id : id, b.getAttribute('data-n')).then(function(){ paint(); }, function(){ paint(); }); return; }
  if(a === 'fin'){ b.disabled = true; var fid = b.getAttribute('data-o'), fo = findOrder(fid);
    if(fo){ chain = chain.then(async function(){ try{ await doneAll(fo); await window.updateOrderStatus(fo.id, 'Pronto'); }catch(x){ console.warn('[pz] fin', x); alert('Errore: ' + (x && x.message || x)); } try{ if(typeof loadOrders === 'function') await loadOrders(); }catch(x){} paint(); toastMsg('✅ #' + fo.id + ' pronto — avvisato il responsabile'); }); } return; }
  if(a === 'v'){ ls(K_VIEW, b.getAttribute('data-v')); paint(); return; }
  if(a === 'gd'){ ls('bp_pz_guide', ls('bp_pz_guide') === '0' ? '1' : '0'); paint(); return; }
  if(a === 'x'){ closePZ(); return; }
  if(a === 'set'){ ls('bp_pz_set', ls('bp_pz_set') === '1' ? '0' : '1'); paint(); return; }
  if(a === 'lg'){ ls('bp_pz_leg', ls('bp_pz_leg') === '1' ? '0' : '1'); paint(); return; }
  if(a === 'out'){ closePZ(); try{ doLogout(); }catch(x){} return; }
  if(a === 'fs'){ try{ if(document.fullscreenElement) document.exitFullscreen(); else pz.requestFullscreen(); }catch(x){} return; }
  if(a === 'm' || a === 'p'){ var f = Math.max(.8, Math.min(1.8, (parseFloat(ls(K_FS)) || 1) + (a === 'p' ? .1 : -.1))); ls(K_FS, f.toFixed(1)); pz.style.setProperty('--pzf', f.toFixed(1)); return; }
  if(a === 'cap'){ if(window.__ov){ window.__ov.open(); return; } var v = prompt('Capacità del forno (pizze insieme):', String(Number(ls(K_CAP)) || 12)); if(v && Number(v) > 0){ ls(K_CAP, String(Math.round(Number(v)))); paint(); } return; }
  if(a === 'enf'){ ls(K_ENF, enforceOn() ? '0' : '1'); toastMsg(enforceOn() ? '🔗 Collegamento pizzaiolo ↔ cucina ATTIVO (su questo dispositivo)' : '🔗 Collegamento DISATTIVATO su questo dispositivo'); paint(); return; }
}

/* ---------- collegamento con la cucina: "PRONTO" aspetta il pizzaiolo ---------- */
function installWrapper(){
  if(typeof bpAddStatusLayer !== 'function' || typeof bpStatusRun !== 'function'){ console.error('[bp] bpAddStatusLayer mancante: collegamento pizzaiolo non attivo'); return; }
  origUpdate = function(id, st){ return bpStatusRun(30, id, st); }; /* b22: livelli interni (WhatsApp, offline, base); setStatus salta questo livello come prima */
  bpAddStatusLayer(30, async function(id, st, next){
    try{
      if(st === 'Pronto' && enforceOn()){
        var o = findOrder(id);
        if(o && roleNow() === 'pizzaiolo' && reqKeys(o).length && !allDone(o)){ await doneAll(o); } /* il pizzaiolo che preme PRONTO ha finito: segna tutte le sue pizze */
        if(o && reqKeys(o).length && stOf(o) !== 'Pronto'){
          if(!allDone(o)){
            var r = roleNow(), forceIt = false;
            if(r === 'manager' || r === 'cashier'){
              forceIt = confirm('🍕 Il pizzaiolo non ha ancora finito l\'ordine #' + o.id + '.\n\nOK = segna PRONTO comunque\nAnnulla = segna solo «cucina finita» e aspetta il pizzaiolo');
            }
            if(hasKitchen(o)) await setKDone(o, true);
            if(!forceIt){ toastMsg('⏳ Cucina finita · #' + o.id + ' aspetta il pizzaiolo'); try{ if(typeof loadOrders === 'function') await loadOrders(); }catch(x){} paint(); return; }
          } else if(hasKitchen(o) && !kDone(o)){ await setKDone(o, true); }
        }
      }
    }catch(e){ console.warn('[pz] wrapper', e); }
    return next();
  });
}

/* ---------- ruolo "pizzaiolo" + pulsante di apertura + etichette nella cucina ---------- */
function installRole(){
  try{ if(typeof BP_TABS !== 'undefined'){ BP_TABS.pizzaiolo = ['orders', 'kitchen', 'pizzaiolo']; BP_HOME.pizzaiolo = 'orders'; } }catch(e){ console.warn('[pz] roles', e); }
  var prev = window.bpApplyRole;
  if(typeof prev === 'function'){
    var nw = function(role){ var r = prev.apply(this, arguments); if(role === 'pizzaiolo') setTimeout(openPZ, 400); return r; };
    try{ bpApplyRole = nw; }catch(e){} window.bpApplyRole = nw;
  }
}
function mountBtn(){
  if(!hasDoc || roleNow() === 'driver') return;
  ['#kitchenTab .topline', '#ordersTab .topline'].forEach(function(sel){
    var tl = $(sel); if(!tl || $('.pz-open', tl)) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'blue pz-open'; b.innerHTML = '<img class="bp-chef" alt="" src="'+BP_IMG.pizzaiolo+'"> Schermo pizzaiolo'; b.addEventListener('click', openPZ); tl.appendChild(b);
  });
}
function decorKds(){
  var k = $('#bp35KDS'); if(!k) return;
  $$('.k35-t', k).forEach(function(t){
    var b = $('.k35-th b', t); if(!b) return;
    var o = findOrder(String(b.textContent).replace('#', '').trim()); if(!o) return;
    var rk = reqKeys(o); if(!rk.length) return;
    var ok = allDone(o), d = doneArr(o), n = pzLines(o).length + (breadUnits(o) > 0 ? 1 : 0), dn = rk.filter(function(x){ return d.indexOf(x) >= 0; }).length;
    var tg = $('.pz-tg', t); if(!tg){ tg = document.createElement('div'); tg.className = 'pz-tg'; t.insertBefore(tg, t.children[1] || null); }
    tg.className = 'pz-tg' + (ok ? ' ok' : ''); tg.innerHTML = ok ? '<img class="bp-chef" alt="" src="'+BP_IMG.pizzaiolo+'"> Pizzaiolo: finito ✓' : '<img class="bp-chef" alt="" src="'+BP_IMG.pizzaiolo+'"> Pizzaiolo: ' + dn + '/' + n + (kDone(o) ? ' · cucina ✓ in attesa' : '');
    t.classList.toggle('pz-wait', kDone(o) && !ok);
  });
}
function init(){
  installWrapper(); installRole();
  if(hasDoc){ setInterval(function(){ try{ mountBtn(); decorKds(); }catch(e){} }, 1500); }
  window.bpOpenPizzaioloScreen = openPZ;
  /* apre da solo la schermata quando l'utente è pizzaiolo (la funzione bpApplyRole interna non è agganciabile da qui) */
  if(hasDoc){ try{ var opened = false, chk = function(){ if(document.body && document.body.getAttribute('data-role') === 'pizzaiolo' && !opened){ opened = true; setTimeout(openPZ, 300); } else if(document.body && document.body.getAttribute('data-role') !== 'pizzaiolo'){ opened = false; } };
    new MutationObserver(chk).observe(document.body, {attributes: true, attributeFilter: ['data-role']}); chk(); }catch(e){ console.warn('[pz] role watch', e); } }
}
window.__pz = {setKDone: setKDone, kDone: kDone, hasKitchen: hasKitchen, doneAll: doneAll, finalize: finalize, undoDone: undoDone, h: {pzLines: pzLines, lineKey: lineKey, doneArr: doneArr, targetMs: targetMs, dest: dest, stOf: stOf, allOrders: allOrders, itemsOf: itemsOf, hhmm: hhmm, E: E, ls: ls, findOrder: findOrder, toast: toastMsg}, model: model, buildHtml: buildHtml, toggle: toggle, doneArr: doneArr, allDone: allDone, reqKeys: reqKeys, dest: dest, init: init, flags: function(){ return {colMissing: colMissing}; }};
/* conteggi per la barra in basso: pezzi ancora da fare */
window.bpPzPending = function(){ var now = Date.now(), n = 0; model().forEach(function(x){ if(urg(x, now) === 'done') return; x.lines.forEach(function(i, k){ if(x.d.indexOf(lineKey(i, k)) < 0) n += Number(i.quantity || 1); }); }); return n; };
window.bpKPending = function(){ var n = 0; allOrders().forEach(function(o){
  var s = stOf(o); if((s !== 'Nuovo' && s !== 'In preparazione') || kDone(o)) return;
  try{ if(getOrderUrgencyMeta(o).type === 'future') return; }catch(e){}
  var its = itemsOf(o.id); if(!its.length){ try{ bpKitchenLoadItems(o); }catch(e){} return; }
  var p = bpCucinaPlan(its.filter(function(i){ return !isSvc(i); })); if(!p.has) return;
  var seen = [];
  ['kebabPz', 'panino', 'menuFr', 'pzFr', 'single', 'otherFr'].forEach(function(g){ (p[g] || []).forEach(function(i){ if(seen.indexOf(i) < 0){ seen.push(i); n += Number(i.quantity || 1); } }); });
}); return n; };
init();
})();
