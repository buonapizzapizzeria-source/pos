/* ===== b38.441 · Nuovo: la schermata ordine nuova =====
   Una regola sola: l'ultima cosa toccata e' «in mano», ogni pulsante vale per lei. Il prodotto entra nel carrello al primo tocco.
   Aggiunge e modifica con le stesse funzioni di sempre (ssCartAdd, bpSsAddItem, bpHalfAdd): stesse chiavi, nomi, prezzi, stampa e cucina.
   La griglia vecchia (#bpMenu) resta nel documento, nascosta: voce, Smart e gli altri strumenti la usano ancora. */
(function(){
 'use strict';
 if(window.bpNuovo) return;
 var D = document, H = D.documentElement, HP = [[0.0,346.12,-93.87],[0.03,294.63,-42.38],[0.07,252.97,-0.72],[0.1,221.78,30.47],[0.13,202.08,50.17],[0.17,197.46,57.94],[0.2,203.12,67.94],[0.23,204.4,79.4],[0.27,198.45,90.33],[0.3,186.03,97.96],[0.33,170.94,101.37],[0.37,156.34,102.14],[0.4,142.35,102.1],[0.43,127.58,101.06],[0.47,112.64,97.01],[0.5,101.07,88.71],[0.53,96.36,77.49],[0.57,98.61,66.18],[0.6,104.63,56.46],[0.63,111.56,47.78],[0.67,119.66,39.15],[0.7,131.14,31.42],[0.73,146.47,27.31],[0.77,162.78,28.8],[0.8,176.29,35.13],[0.83,185.78,43.58],[0.87,192.62,49.51],[0.9,211.87,30.27],[0.93,248.29,-6.16],[0.97,298.73,-56.6],[1.0,361.66,-119.53]], CX = 150.5, CY = 85;
 function id(i){ return D.getElementById(i); }
 function L(a, b){ return window.bpL ? bpL(a, b) : a; }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
 function eu(n){ return Number(n || 0).toFixed(2).replace('.', ',') + ' €'; }
 function buzz(p){ try{ if(localStorage.getItem('bp_cart_buzz') !== '0' && navigator.vibrate) navigator.vibrate(p); }catch(e){} }
 function nz(s){ return ingNorm(s); }
 function wide(){ return H.classList.contains('bp-cx-w'); }
 function bd(s){ return '<bdi>' + esc(s) + '</bdi>'; }
 function low(){ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches || localStorage.getItem('bp_nv_anim') === '0'; }catch(e){ return false; } }
 var S = {cat: '', q: '', az: '', key: '', side: 0, need: 0, got: [], all: false, note: false, more: false, open: true, lastTap: 0, dr: null, or: '', ch: 0, ret: 0}, SP = new Map(), root = null, scene = null, busy = false;

 /* ---------- menu ---------- */
 function menu(){ try{ var l = getActiveMenu() || [], sh = window.__salaOnly && window.bpSalaShort ? bpSalaShort() : []; /* b38.522: «منيو الوضع» بدوسة، والبحث بيلاقي الكل */ return sh.length && !S.q ? l.filter(function(p){ return sh.indexOf(p.id) >= 0; }) : l; }catch(e){ return []; } }
 function byId(i){ return menu().filter(function(p){ return String(p.id) === String(i); })[0] || (allMenu || []).filter(function(p){ return String(p.id) === String(i); })[0] || null; }
 function kind(p){ var c = String(p.category || ''), n = String(p.name || ''); if(/^men[uù]\b/i.test(c) || /^men[uù]\b/i.test(n)) return 'menu'; if(/nutella|primo amore|baklava|dolc/i.test(c + ' ' + n)) return 'dolce'; if(/bibit|bevand|drink|birr/i.test(c)) return 'bibita'; if(/fritt|snack|contorn/i.test(c)) return 'fritto'; if(/bustin|sals/i.test(c)) return 'altro'; if(/calzon/i.test(c + ' ' + n)) return 'calzone'; var k = ''; try{ k = getProductKind(p); }catch(e){} return k === 'pizza' ? 'pizza' : 'panino'; }
 function pzOk(p){ return !!p && /pizz/i.test(String(p.category || p.name || '')) && kind(p) === 'pizza'; }
 function round(p){ return pzOk(p) && !/focacc/i.test(p.name); }
 function maxi(p){ return p.price_maxi != null && Number(p.price_maxi) > 0; }
 function base(p){ try{ return ingUnique(parseIngredients(p.description || '')); }catch(e){ return []; } }
 function cats(){ var c = []; menu().forEach(function(p){ var k = p.category || 'Menu'; if(c.indexOf(k) < 0) c.push(k); }); return c.sort(function(a, b){ return window.bpCatCmp ? window.bpCatCmp(a, b) : a.localeCompare(b, 'it'); }); }
 function off(p){ try{ return !!(window.bpProdIsOff && window.bpProdIsOff(p.name)); }catch(e){ return false; } }
 function ingOff(x){ try{ return !!(window.bpIngIsOff && window.bpIngIsOff(x)); }catch(e){ return false; } }
 function top(){ try{ if(window.bpTopList) return window.bpTopList(); }catch(e){} return menu().slice(0, 30); }
 function photo(p){ try{ return (window.bpPhotoSrc && window.bpPhotoSrc(p)) || ''; }catch(e){ return ''; } }

 /* ---------- immagini degli ingredienti ---------- */
 var P1 = 'salame piccante|prosciutto cotto|speck|bresaola|salsiccia|wurstel|kebab|pollo|tonno|acciughe|funghi|porcini|carciofi|olive|capperi|cipolla|peperoni|melanzane|zucchine|asparagi'.split('|'), P2 = 'rucola|spinaci|friarielli|trevisana|insalata|pomodorini|peperoncino|basilico|aglio|noci|gorgonzola|grana|brie|scamorza|bufala|patatine|gamberetti|salmone|uova|frutti di mare'.split('|'), PC = {}, KC = null;
 P1.forEach(function(n, i){ PC[n] = [i % 5, i / 5 | 0]; }); P2.forEach(function(n, i){ PC[n] = [5 + i % 5, i / 5 | 0]; });
 var SZ = {'salame piccante': 33, 'prosciutto cotto': 43, speck: 40, bresaola: 40, salsiccia: 25, wurstel: 24, kebab: 33, pollo: 35, tonno: 27, acciughe: 35, funghi: 29, porcini: 30, carciofi: 28, olive: 18, capperi: 11, cipolla: 30, peperoni: 32, melanzane: 36, zucchine: 29, asparagi: 32, rucola: 31, spinaci: 29, friarielli: 30, trevisana: 30, insalata: 32, pomodorini: 23, peperoncino: 15, basilico: 14, aglio: 15, noci: 20, gorgonzola: 22, grana: 27, brie: 31, scamorza: 34, bufala: 35, patatine: 34, gamberetti: 28, salmone: 35, uova: 62, 'frutti di mare': 27};
 var RX = [[/pomodorin|cilieg|pomodoro fresc|pomodori/, 'pomodorini'], [/crudo/, 'speck'], [/salame|salamin|diavol|'nduja|nduja/, 'salame piccante'], [/prosciutt|\bcotto\b/, 'prosciutto cotto'], [/^carne|kebab|kebap/, 'kebab'], [/porcin/, 'porcini'], [/fung|champign/, 'funghi'], [/trevis|radicc/, 'trevisana'], [/origano|basilic/, 'basilico'], [/friariel|broccol/, 'friarielli'], [/bufala/, 'bufala'], [/insalat|lattug/, 'insalata'], [/cozz|vongol|frutti di mare/, 'frutti di mare'], [/gamber/, 'gamberetti'], [/patat/, 'patatine'], [/\buov/, 'uova'], [/grana|parmig|scagl/, 'grana'], [/gorgonz|\bzola\b/, 'gorgonzola'], [/pancett/, 'speck'], [/\bnoc[ie]\b/, 'noci'], [/zucch/, 'zucchine'], [/melanz/, 'melanzane'], [/peperonc/, 'peperoncino'], [/peperon/, 'peperoni'], [/scamorz|provol/, 'scamorza'], [/acciug|alici/, 'acciughe'], [/cippol|cipoll/, 'cipolla'], [/w[uü]rst/, 'wurstel']];
 function sauce(x){ return /^(pom|pomodoro|salsa di pomodoro|passata)$/.test(nz(x)); }
 function mozz(x){ return /^(mozz|mozzarella|fior di latte|mozzarella senza lattosio)$/.test(nz(x)); }
 function prep1(n){ return /^(poc[oa]|doppi[oa]|ben|carne ben|bordo|rossa|bianca|non|a|tagliat[ao]|tostato|solo) ?|a parte$|fuori cottura$/.test(n); }
 function piece(x){ var n = nz(x), i; if(prep1(n)) return ''; if(PC[n]) return n; if(/salsa|senza|integral|cotta|tagliat/.test(n)) return ''; for(i = 0; i < RX.length; i++) if(RX[i][0].test(n)) return RX[i][1]; for(i in PC) if(n.indexOf(i) === 0) return i; return ''; }
 function icPos(x){ var n = nz(x), m = null; if(/trevis|radicc/.test(n)) m = [12, 0]; else if(/falaf/.test(n)) m = [12, 1]; else if(/burger|hamburg/.test(n)) m = [12, 2]; else if(/^olio$|olio d/.test(n)) m = [12, 3]; else if(/^panna/.test(n)) m = [12, 4]; else if(/glutin/.test(n)) m = [13, 0]; else if(/^carne/.test(n)) m = [1, 3]; else { var k = null; try{ k = window.bpRealIngKey && window.bpRealIngKey(x); }catch(e){} if(k){ k = k.split('-'); m = [({M: 0, V: 4, T: 8})[k[0]] + Number(k[2]), Number(k[1])]; } } return m; }
 function icon(x, s){ if(nz(x) === 'cheddar') return '<span class="nv-ic" style="width:' + s + 'px;height:' + s + 'px;background:url(img/mg/cheddar.webp) center/contain no-repeat;mix-blend-mode:multiply"></span>'; var p = icPos(x); return p ? '<span class="nv-ic" style="width:' + s + 'px;height:' + s + 'px;background-position:' + (p[0] / 13 * 100).toFixed(3) + '% ' + (p[1] / 4 * 100) + '%"></span>' : '<span class="nv-ic no" style="height:' + s + 'px;width:' + s + 'px"></span>'; }

 /* ---------- impasti ---------- */
 var DG = [['i', /integrale/i, 'Integrale'], ['g', /glutin|gluten/i, 'Senza glutine'], ['l', /lattosio|lactose/i, 'Mozzarella senza lattosio']], KN = {t: 0, l: []};
 function known(){ var n = Date.now(); if(n - KN.t > 4000){ try{ KN.l = ingUnique(getAllKnownIngredients()); }catch(e){} KN.t = n; } return KN.l; }
 function dgName(d){ var k = known().filter(function(x){ return d[1].test(x) && (d[0] !== 'l' || !/integrale|glutin/i.test(x)); }); return k[0] || d[2]; }
 function isDg(x){ return DG.some(function(d){ return d[1].test(x); }); }

 /* ---------- «in mano»: lettura e scrittura della riga del carrello ---------- */
 function cp(s){ return {parts: s.parts.map(function(x){ return {p: x.p, rem: x.rem.slice(), add: x.add.slice()}; }), size: s.size, menu: s.menu, qty: s.qty, note: s.note, drink: s.drink || '', from: s.from || null}; }
 function sig(it){ return [it.name, it.size, (it.removedIngs || []).join(), (it.addedIngs || []).join(), it.menu ? 1 : 0, it.drink || ''].join('|'); }
 function gust(nm){ var g = typeof bpGustiInfo === 'function' ? bpGustiInfo(nm) : null; if(!g || !g.parts || g.parts.length < 2) return null;
  var l = menu(), ok = true, ps = g.parts.map(function(n1, i){ var p = l.filter(function(x){ return nz(x.name) === nz(n1); })[0]; if(!p) ok = false; var r = [], a = []; ((g.mods && g.mods[i]) || []).forEach(function(t){ if(/^senza\s+/i.test(t) && !/^senza (glutine|lattosio)$/i.test(t)) r.push(t.replace(/^senza\s+/i, '').trim()); else a.push(t.replace(/^\+\s*/, '').trim()); }); return {p: p, rem: r, add: a}; }); return ok ? ps : null; }
 /* b38.471: الصنف المفتوح مسودة برّه السلة (S.dr). S.or = سطر السلة اللي بيتعدل. ينزل السلة من save() بس */
 function ln(k){ return S.dr && S.dr.k === k ? S.dr.it : cart.get(k); }
 function spec(key){
  var it = ln(key); if(!it) return null; var m = SP.get(key), s;
  if(m && m.sig === sig(it)){ s = cp(m.s); s.qty = it.qty; s.note = it.itemNote || ''; s.drink = it.drink || ''; return s; }
  if(it.menu_id != null){ var p = byId(it.menu_id); if(p) return {parts: [{p: p, rem: (it.removedIngs || []).slice(), add: (it.addedIngs || []).slice()}], size: it.size || 'Normale', menu: !!it.menu, qty: it.qty, note: it.itemNote || '', drink: it.drink || '', from: null}; }
  try{ var ps = gust(it.name); if(ps) return {parts: ps, size: it.size || 'Normale', menu: !!it.menu, qty: it.qty, note: it.itemNote || '', drink: it.drink || '', from: null}; }catch(e){}
  return null;
 }
 /* b38.449: «come l'ultima volta»: l'ultimo ordine del cliente rientra nel carrello con un tocco, ai prezzi di oggi */
 var RE = {k: '', id: '', o: null, its: null, rows: null, hide: {}, used: null, hist: {}};
 function dayN(d){ var a = new Date(d), b = new Date(); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 864e5); }
 function ago(d){ var n = dayN(d); return n < 1 ? L('oggi', 'النهارده') : n === 1 ? L('ieri', 'امبارح') : n < 15 ? L(n + ' giorni fa', 'من ' + n + (n > 10 ? ' يوم' : ' أيام')) : new Date(d).toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit'}); }
 function fld(i){ var e = id(i); return e ? String(e.value || '').trim() : ''; }
 function street(a){ return nz(String(a || '').split(',')[0]).replace(/[^a-z0-9]+/g, ' ').trim(); }
 function clean(l){ return (l || []).filter(function(i){ return !bpIsSvc(i.product_name) && !/regalo (promo|fedelt)/i.test(i.product_name); }); }
 function lastOf(n, p, a){
  var pk = normalizePhoneKey(p), nk = nz(n), ak = street(a), byP = pk.length >= 6, i, o, l;
  for(i = 0; i < orders.length; i++){ o = orders[i]; if(normStatus(o.status) === 'Annullato') continue;
   if(byP ? normalizePhoneKey(o.phone) !== pk : !(nk.length >= 3 && nz(o.customer_name) === nk && (ak.length < 6 || street(o.address) === ak)) && !(nk.length < 3 && ak.length >= 6 && /\d/.test(ak) && street(o.address) === ak)) continue;
   l = clean(itemsByOrder.get(o.id)); if(l.length) return {order: o, items: l}; }
  if(!byP || !window.bpHistLast || typeof sb === 'undefined' || !sb) return null; var h = RE.hist[pk];
  if(h === undefined){ RE.hist[pk] = null; Promise.resolve().then(function(){ return bpHistLast(p); }).then(function(r){ if(r && r.order){ l = clean(r.items); if(l.length){ RE.hist[pk] = {order: r.order, items: l}; RE.k = ''; again(); } } }, function(){}); return null; }
  return h;
 }
 /* riga salvata («Diavola (Senza Cipolla, + Bufala, Nota: …)») -> stessa scelta di Nuovo */
 function fromLine(i){
  var x = splitProductAndMods(i.product_name), nm = x.baseName; try{ nm = window.bpON ? bpON(nm) : nm; }catch(e){}
  var s = {parts: [], size: i.size || 'Normale', menu: false, qty: Math.max(1, Number(i.quantity) || 1), note: '', drink: '', from: null}, rem = [], add = [], bib = false, pat = false, l = menu(), p;
  x.mods.forEach(function(m){ var a = m.replace(/^\+\s*/, '').trim(); if(/^nota:/i.test(m)) s.note = m.replace(/^nota:\s*/i, '').trim(); else if(/^baby$/i.test(m)) s.size = 'Baby'; else if(/^senza\s+/i.test(m) && !/^senza (glutine|lattosio)$/i.test(m)) rem.push(m.replace(/^senza\s+/i, '').trim()); else if(/^bibita$/i.test(a)) bib = true; else if(/^patatine$/i.test(a)) pat = true; else add.push(a); });
  if(!/^(Normale|Maxi|Baby)$/.test(s.size)) s.size = 'Normale';
  p = l.filter(function(q){ return nz(q.name) === nz(nm); })[0];
  if(p) s.parts = [{p: p, rem: rem, add: add}]; else { var g = gust(nm); if(!g) return null; s.parts = g; add.forEach(function(a){ if(isDg(a)) g.forEach(function(q){ if(!q.add.some(function(y){ return nz(y) === nz(a); })) q.add.push(a); }); }); }
  if(bib && pat && s.size === 'Normale' && s.parts.every(function(q){ return pzOk(q.p); })) s.menu = true; else if(p){ if(bib) add.push('Bibita'); if(pat) add.push('Patatine'); }
  if(p && window.bpMenuLike && (s.menu || bpMenuLike({name: p.name, addedIngs: add, removedIngs: rem})) && window.bpDrinkIs) s.parts[0].add = add.filter(function(a){ if(!s.drink && bpDrinkIs(a)){ s.drink = a; return false; } return true; });
  return s;
 }
 function prep(l){ return l.map(function(i){ var s = null, e = null; try{ s = fromLine(i); e = s && build(s); }catch(x){} var of = s ? s.parts.some(function(q){ return off(q.p); }) : false; return {i: i, s: s, e: e, off: of, n: splitProductAndMods(i.product_name).baseName, q: Math.max(1, Number(i.quantity) || 1)}; }); }
 function again(){
  if(!root) return; var u = RE.used, h = '', k, f;
  if(u && (Date.now() - u.t > 9000 || csig() !== u.after)) u = RE.used = null;
  if(u) h = '<div class="nv-rb ok"><i>✓</i><span><b>' + L('Messo nell’ordine', 'اتحط في الأوردر') + '</b><small>' + (u.miss.length ? '⛔ ' + L('esaurito: ', 'خلصان: ') + bd(u.miss.join(', ')) : L('controlla con il cliente', 'راجعه مع الزبون')) + '</small></span></div><button type="button" class="nv-rx" data-re="undo">' + L('Annulla', 'تراجع') + '</button>';
  else if(!cart.size && !(typeof editingOrderId !== 'undefined' && editingOrderId)){
   var n = fld('customer'), p = fld('phone'), a = fld('address'); k = [n, p, a, orders.length, orders[0] && orders[0].id, last].join('|');
   if(k !== RE.k){ RE.k = k; f = n || p || a ? lastOf(n, p, a) : null; RE.o = f && f.order; RE.rows = f ? prep(f.items) : null; }
   if(RE.o && !RE.hide[RE.o.id]){ var r = RE.rows.filter(function(x){ return !x.off; }), t = r.reduce(function(z, x){ return z + (x.e ? x.e[1].price : Number(x.i.unit_price || 0)) * x.q; }, 0);
    if(r.length) h = '<button type="button" class="nv-rb" data-re="add"><i>🔁</i><span><b>' + L('Come l’ultima volta', 'زي آخر مرة') + '</b><small>' + bd(RE.rows.map(function(x){ return x.q + '× ' + x.n.replace(/^Pizza\s+(metà metà|\d\s*gusti):\s*/i, '').replace(/\s*\[[^\]]*\]/g, ''); }).join(', ')) + '</small></span><em>' + eu(t) + '<small>' + ago(RE.o.created_at) + '</small></em></button><button type="button" class="nv-rx" data-re="x" aria-label="' + L('Nascondi', 'اخفي') + '">✕</button>'; }
  }
  put('.nv-re', h); var b = $1('.nv-re'); if(b.hidden !== !h) b.hidden = !h;
 }
 function reAdd(){
  var o = RE.o, rows = RE.rows, before = Array.from(cart.entries()), old = [], lk = ''; if(!o || !rows) return; buzz([14, 40, 22]); busy = true;
  try{ rows.forEach(function(x){ if(x.off) return; var e = null; try{ e = x.s && build(x.s); }catch(z){} if(!e){ old.push(x.i); return; } var ex = cart.get(e[0]); if(ex) ex.qty += e[1].qty; else cart.set(e[0], e[1]); remember(e[0], x.s); lk = e[0]; });
   if(old.length) repeatOrderIntoCart(o, old, false); renderCart(); }finally{ busy = false; }
  cs = csig(); shut();
  RE.used = {t: Date.now(), after: cs, before: before, miss: rows.filter(function(x){ return x.off; }).map(function(x){ return x.n; })}; draw({still: true});
 }
 function reUndo(){ var u = RE.used; if(!u) return; buzz(12); busy = true; try{ cart.clear(); u.before.forEach(function(e){ cart.set(e[0], e[1]); }); renderCart(); }finally{ busy = false; } cs = csig(); RE.used = null; S.key = ''; draw({still: true}); }

 /* costruisce la riga con le funzioni di sempre su un carrello vuoto, poi rimette tutto com'era */
 function build(s, pref){
  var keep = Array.from(cart.entries()), np = window.__noPref, bz = busy, e = null; busy = true; window.__noPref = pref ? 0 : 1;
  try{
   cart.clear(); var x = s.parts[0], baby = s.size === 'Baby';
   if(s.parts.length > 1) window.bpHalfAdd(s.parts, 1, baby ? 'Normale' : s.size);
   else if(baby) bpSsAddItem({p: x.p, size: 'Normale', qty: 1, rem: x.rem, add: x.add, baby: true}); else ssCartAdd(x.p, s.size, 1, x.rem, x.add, false);
   e = Array.from(cart.entries())[0] || null;
  }catch(er){ try{ console.warn('[nuovo]', er); }catch(_){} }
  finally{ cart.clear(); keep.forEach(function(k){ window.__noPref = 1; cart.set(k[0], k[1]); }); window.__noPref = np; busy = bz; }
  if(!e) return null; var k = e[0], it = e[1];
  if(s.parts.length > 1 && baby){ it.size = 'Baby'; k += '~baby'; }
  if(s.menu && !baby && it.size === 'Normale' && s.parts.every(function(y){ return pzOk(y.p); })){ var M = Number(window.bpMenuPrice || 3); it.menu = true; it.basePrice = Math.round((it.basePrice + M) * 100) / 100; it.price = Math.round((it.basePrice + (it.extraPrice || 0)) * 100) / 100; }
  if(s.note){ it.itemNote = s.note; k += '~n' + nz(s.note).replace(/[^a-z0-9]/g, ''); }
  if(s.drink && window.bpMenuLike && bpMenuLike(it)){ it.drink = s.drink; k += '~d' + s.drink.toLowerCase().replace(/[^a-z0-9]/g, ''); }
  if(it.menu) k += '~m'; /* sempre in fondo: 117 lo cerca li' */
  it.qty = s.qty; return [k, it];
 }
 function remember(k, s){ var it = ln(k); if(!it) return; var c = cp(s); if(s.parts.length === 1 && String(it.menu_id) !== String(s.parts[0].p.id)){ var p = byId(it.menu_id); if(p) c.parts = [{p: p, rem: (it.removedIngs || []).slice(), add: (it.addedIngs || []).slice()}]; } SP.set(k, {s: c, sig: sig(it)}); if(SP.size > 80) SP.delete(SP.keys().next().value); }
 function commit(key, s){ var e = build(s); if(!e) return key; S.dr = {k: e[0], it: e[1]}; S.key = e[0]; S.ch = 1; remember(e[0], s); return e[0]; }
 function shut(){ S.dr = null; S.or = ''; S.key = ''; S.side = 0; S.need = 0; S.pend = null; S.swap = null; S.sh = ''; S.note = false; S.all = false; S.ch = 0; S.done = true; }
 function snapC(){ return Array.from(cart.entries()).map(function(e){ return [e[0], Object.assign({}, e[1])]; }); }
 /* «تراجع»: 8 ثواني بعد أي إضافة / حفظ / حذف / إلغاء */
 var U = null, uT = 0;
 function offer(u){ U = u; u.t = Date.now(); clearTimeout(uT); uT = setTimeout(function(){ U = null; if(root){ bar(); homeV(); } }, 8000); if(u.before) setTimeout(function(){ if(U === u) u.after = csig(); }, 80); }
 function undoOk(){ if(U && U.before && U.after && U.after !== csig()) U = null; return U; }
 function undo(){
  var u = undoOk(); if(!u) return; U = null; buzz(12);
  if(u.st){ Object.keys(u.st).forEach(function(k){ S[k] = u.st[k]; }); S.done = false; return draw({still: true}); }
  var np = window.__noPref; busy = true; window.__noPref = 1; try{ cart.clear(); u.before.forEach(function(e){ cart.set(e[0], e[1]); }); renderCart(); }finally{ busy = false; window.__noPref = np; } cs = csig(); draw({still: true});
 }
 function put2(fn){ var np = window.__noPref; busy = true; window.__noPref = 1; try{ fn(); renderCart(); }finally{ busy = false; window.__noPref = np; } cs = csig(); }
 function save(){
  var d = S.dr; if(!d || S.need || S.swap != null) return; var b4 = snapC(), or = S.or && cart.has(S.or) ? S.or : '', ret = S.ret, from = $1('.nv-stw'), a = from && from.getBoundingClientRect(), im = scene && scene.el && scene.el.querySelector('.nv-ph img'), p = byId(d.it.menu_id), src = (im && im.src) || (p && photo(p)) || '';
  put2(function(){
   if(!or){ var x = cart.get(d.k); if(x) x.qty += d.it.qty; else cart.set(d.k, d.it); return; }
   if(d.k === or){ Object.assign(cart.get(or), d.it); return; }
   var all = Array.from(cart.entries()), ex = cart.get(d.k); if(ex) d.it.qty += ex.qty; cart.clear(); all.forEach(function(e){ if(e[0] === or) cart.set(d.k, d.it); else if(e[0] !== d.k) cart.set(e[0], e[1]); });
  });
  buzz([14, 40, 22]); shut(); offer({before: b4, m: (or ? L('Salvato: ', 'اتحفظ: ') : L('Aggiunto: ', 'اتضاف: ')), n: d.it.name}); draw({still: true}); fly(a, src, d.it.name); back2(ret);
 }
 function del(){ var or = S.or, it = or && cart.get(or), b4 = snapC(), ret = S.ret; if(!it) return; put2(function(){ cart.delete(or); }); buzz([30, 30, 30]); shut(); offer({before: b4, m: L('Tolto: ', 'اتشال: '), n: it.name}); draw({still: true}); back2(ret); }
 function cancel(){ if(!S.dr) return; var ch = S.ch, ret = S.ret, st = {dr: S.dr, or: S.or, key: S.key, side: S.side, ch: S.ch, ret: S.ret}, n = S.dr.it.name; buzz(10); shut(); if(ch) offer({st: st, m: L('Annullato: ', 'اتلغى: '), n: n}); draw({still: true}); back2(ret); }
 function back2(ret){ S.ret = 0; if(ret && !wide() && cart.size) setTimeout(function(){ old('p64CartBar'); }, 60); }
 /* إضافة على طول من ＋ (وللمشروبات والباكيتات) */
 function quick(p, el){
  if(!p) return; if(off(p)) return offMsg(p); var b4 = snapC(), ex = plain(p), img = el && el.querySelector('.i'), a = img && img.getBoundingClientRect(), e = null;
  if(!ex){ e = build({parts: [{p: p, rem: [], add: []}], size: 'Normale', menu: false, qty: 1, note: ''}, true); if(!e) return; }
  put2(function(){ var k = ex || e[0], x = cart.get(k); if(x) x.qty++; else cart.set(k, e[1]); }); buzz(14); if(S.or && !cart.has(S.or)) shut();
  offer({before: b4, m: L('Aggiunto: ', 'اتضاف: '), n: p.name}); draw({still: true}); fly(a, photo(p), p.name);
 }
 function offMsg(p){ buzz([60, 40, 60]); try{ bpFlash('⛔ ' + p.name + L(' esaurito', ' خلصان')); }catch(e){} }
 function openRow(k){ var it = cart.get(k); if(!it || !spec(k)) return false; shut(); S.done = false; S.dr = {k: k, it: Object.assign({}, it)}; S.or = k; S.key = k; return true; }
 function edit(f, o){ var s = spec(S.key); if(!s) return; var r = f(s); if(r === false) return; buzz(8); commit(S.key, s); draw(o || {}); }
 function plain(p){ var h = ''; cart.forEach(function(v, k){ if(!h && v.menu_id != null && String(v.menu_id) === String(p.id) && v.size === 'Normale' && !v.menu && !v.drink && !v.itemNote && !(v.removedIngs || []).length && !(v.addedIngs || []).length) h = k; }); return h; }

 function tap(p){
  if(!p) return; if(TY && TY.last && TY.last.alts.some(function(x){ return String(x.id) === String(p.id); })) return tySwap(TY.rows.indexOf(TY.last), p.id); /* وانت بتكتب: البلاطة بتختار، مش بتمسح اللي كتبته */ S.done = false; var now = Date.now(), fast = now - S.lastTap < 1100; S.lastTap = now;
  if(off(p)) return offMsg(p);
  buzz(12);
  if(S.need && pzOk(p)){
   var s = spec(S.key); if(s && s.parts.length < S.need){ s.parts.push({p: p, rem: [], add: s.parts[0].add.filter(isDg)}); s.menu = false;
    if(s.size === 'Maxi' && !s.parts.every(function(x){ return maxi(x.p); })) s.size = 'Normale';
    if(s.parts.length < S.need){ S.got = s.parts; SP.set(S.key, {s: cp(s), sig: sig(ln(S.key))}); S.pend = cp(s); clearQ(); draw({}); return; }
    S.need = 0; S.pend = null; S.side = s.parts.length - 1; S.q = ''; commit(S.key, s); draw({fresh: true, fast: fast}); return; }
  }
  if(S.swap != null && pzOk(p)){ var w = S.swap; S.swap = null; S.side = w; clearQ(); S.q = ''; edit(function(z){ z.parts[w] = {p: p, rem: [], add: z.parts[w].add.filter(isDg)}; if(z.size === 'Maxi' && !z.parts.every(function(y){ return maxi(y.p); })) z.size = 'Normale'; }, {fresh: true}); return; }
  var od = S.dr && S.ch ? {dr: S.dr, or: S.or, key: S.key, side: S.side, ch: S.ch, ret: S.ret} : null, e = build({parts: [{p: p, rem: [], add: []}], size: 'Normale', menu: false, qty: 1, note: ''}, true); if(!e) return;
  shut(); S.done = false; S.dr = {k: e[0], it: e[1]}; S.key = e[0]; remember(e[0], {parts: [{p: p, rem: (e[1].removedIngs || []).slice(), add: (e[1].addedIngs || []).slice()}], size: 'Normale', menu: false, qty: 1, note: ''});
  if(od) offer({st: od, m: L('Lasciato: ', 'اتساب: '), n: od.dr.it.name}); clearQ(); draw({fresh: true, fast: fast});
 }
 /* ---------- b38.549 · «2 mar 1 dia maxi»: الأوردر كله من خانة البحث (القراية في 502) ---------- */
 var TY = null, TO = {}, TP = {};
 function tyRow(r){ var s = {parts: [{p: r.p, rem: r.rem, add: r.add}], size: r.size === 'Maxi' && !maxi(r.p) ? 'Normale' : r.size === 'Baby' && !pzOk(r.p) ? 'Normale' : r.size, menu: r.menu, qty: r.qty, note: ''}; return s; }
 function tyPrice(r){ var k = JSON.stringify([r.p.id, r.size, r.menu, r.rem, r.add]); if(TP[k] == null){ var e = null; try{ e = build(tyRow(r), true); }catch(x){} TP[k] = e ? Number(e[1].price) || 0 : 0; } return TP[k] * r.qty; }
 function typed(){
  var o = null; if(S.q && !AR && !S.need && S.swap == null && window.bpCorto) try{ o = bpCorto.parse(S.q, TO); }catch(e){ console.warn('[scrivi]', e); } TY = o && o.multi ? o : null; var h = '';
  if(TY){ var t = 0, n = 0; h = '<div class="c">' + TY.rows.map(function(r, i){ var of = off(r.p); if(!of){ t += tyPrice(r); n += r.qty; } var sz = tyRow(r).size, m = r.rem.map(function(x){ return '− ' + x; }).concat(r.add.map(function(x){ return '+ ' + x; })); return '<button type="button" class="r' + (of ? ' of' : r.sure ? '' : ' q') + '" data-ty="' + i + '"><span><b>' + r.qty + '×</b> <bdi>' + esc(r.p.name) + (sz !== 'Normale' ? ' ' + sz : '') + (r.menu ? ' + Menù' : '') + '</bdi>' + (m.length || r.miss.length ? '<small><bdi>' + esc(m.join(' ')) + '</bdi>' + r.miss.map(function(x){ return ' ⚠️ ' + bd(x) + L(' non c’è', ' مش فيها'); }).join('') + '</small>' : '') + '</span>' + (r.alts.length > 1 && !r.sure ? '<i>⇄</i>' : '') + '</button>'; }).join('') + TY.unk.map(function(x){ return '<span class="u"><bdi>' + esc(x) + '</bdi>&nbsp;؟</span>'; }).join('').replace(/؟/g, L('?', '؟')) + '</div>' + (n ? '<button type="button" class="ok" data-ty="ok">＋ ' + L('Aggiungi', 'ضيف') + ' ' + n + '<small>' + eu(t) + '</small></button>' : ''); }
  put('.nv-ty', h); $1('.nv-ty').hidden = !h; var sc = h && $1('.nv-ty .c'); if(sc) sc.scrollTop = 9999; var q0 = $1('.nv-q'), dr = /[a-z]/i.test(S.q) ? 'ltr' : ''; if(q0 && (q0.getAttribute('dir') || '') !== dr){ if(dr) q0.setAttribute('dir', dr); else q0.removeAttribute('dir'); } return TY;
 }
 function tyAdd(){
  if(!TY) return false; var b4 = snapC(), n = 0, bad = [], u = TY.unk.slice(), rows = TY.rows; rows.forEach(function(r){ if(off(r.p)) bad.push(r.p.name); }); if(rows.length === bad.length){ offMsg(rows[0].p); return true; }
  put2(function(){ rows.forEach(function(r){ if(off(r.p)) return; var s = tyRow(r), e = build(s, true); if(!e) return; var x = cart.get(e[0]); if(x) x.qty += r.qty; else { cart.set(e[0], e[1]); remember(e[0], s); } n += r.qty; if(TO[r.key] != null) bpCorto.learn(r.key, r.p.id); }); });
  TY = null; TO = {}; buzz([14, 40, 22]); if(S.or && !cart.has(S.or)) shut(); var i = $1('.nv-q'); S.q = u.join(' '); if(i) i.value = S.q; offer({before: b4, m: L('Aggiunti: ', 'اتضافوا: '), n: n + ' ' + L('pezzi', 'حاجة') + (bad.length ? ' · ⛔ ' + bad.join(', ') : '')}); draw({still: true}); return true;
 }
 function tySwap(i, id){ var r = TY && TY.rows[i]; if(!r) return; var a = r.alts, k = a.map(function(p){ return String(p.id); }).indexOf(String(r.p.id)); TO[r.key] = id != null ? id : a[(k + 1) % a.length].id; buzz(8); wall(); }
 function clearQ(){ TO = {}; if(S.q){ S.q = ''; var i = $1('.nv-q'); if(i) i.value = ''; } }
 function $1(s){ return root ? root.querySelector(s) : null; }

 /* ---------- scena: la pizza si prepara ---------- */
 var PTS = (function(){ var a = 20261, r = function(){ a = (a * 16807) % 2147483647; return a / 2147483647; }, O = [], i, k; for(i = 0; i < 60; i++){ var b = null, bd = -1; for(k = 0; k < 160; k++){ var q = Math.sqrt(r()) * .86, t = r() * 6.2832, x = q * Math.cos(t), y = q * Math.sin(t), d = 9; O.forEach(function(p, j){ var e = Math.hypot(p[0] - x, p[1] - y); d = Math.min(d, j % 6 === i % 6 ? e * .5 : e); }); d = Math.min(d, (.98 - q) * 2.2); if(d > bd){ bd = d; b = [x, y, r(), r()]; } } O.push(b); } return O; })();
 function near(x, y){ var b = HP[10], bd = 1e9; HP.forEach(function(p){ if(p[0] < .16 || p[0] > .86) return; var d = Math.hypot(p[1] - x, (p[2] + 17 - y) * 1.4); if(d < bd){ bd = d; b = p; } }); return b; }
 function sector(n, i){ if(n < 2) return ''; if(n === 2) return 'clip-path:inset(0 ' + (i ? 0 : 298 - CX + .4) + 'px 0 ' + (i ? CX + .4 : 0) + 'px);'; var a0 = -90 + i * 360 / n, a1 = a0 + 360 / n, p = [CX + 'px ' + CY + 'px'], a; for(a = a0; a <= a1 + .1; a += 15) p.push((CX + 320 * Math.cos(a * Math.PI / 180)).toFixed(0) + 'px ' + (CY + 230 * Math.sin(a * Math.PI / 180)).toFixed(0) + 'px'); return 'clip-path:polygon(' + p.join(',') + ');'; }
 function inSec(n, i, x, y, m){ if(n < 2) return true; if(n === 2) return i ? x > CX + m : x < CX - m; var a = (Math.atan2((y - CY) * 1.4, x - CX) * 180 / Math.PI + 450) % 360, w = 360 / n, r = Math.hypot(x - CX, (y - CY) * 1.4) || 1, g = Math.asin(Math.min(.99, m / r)) * 180 / Math.PI; return a > i * w + g && a < (i + 1) * w - g; }
 function spot(x, y, t, d, on, cls, R, i){ var pc = piece(t), sz = pc ? SZ[pc] : 26, p = near(x, y), st = 'left:' + (x - sz / 2).toFixed(1) + 'px;top:' + (y - sz / 2).toFixed(1) + 'px;width:' + sz + 'px;height:' + sz + 'px;--r:' + (pc === 'uova' ? 0 : Math.round(R * 360)) + 'deg;'; if(d != null) st += '--x:' + ((p[1] - x) * .55).toFixed(1) + 'px;--y:' + (p[2] - y - 2).toFixed(1) + 'px;animation:nvD .2s ' + (d + p[0] * .85).toFixed(2) + 's cubic-bezier(.45,.05,.85,.6) backwards;';
  if(pc) st += 'background-position:' + (PC[pc][0] / 9 * 100).toFixed(3) + '% ' + (PC[pc][1] / 3 * 100).toFixed(3) + '%'; else { var c = icPos(t); if(!c) return ''; st += 'background-position:' + (c[0] / 13 * 100).toFixed(3) + '% ' + (c[1] / 4 * 100) + '%'; }
  return '<i class="nv-p ' + (pc ? 'nv-pz' : 'nv-ic') + (on ? '' : ' out') + '" data-k="' + cls + '" style="' + st + '"></i>'; }
 function lot(n, i, t, cls, mode, d, on){ /* mode: numero di classi di punti */
  var pc = piece(t), sz = pc ? SZ[pc] : 26, h = '', used = []; if(pc === 'uova') return spot(n < 2 ? CX : CX + (i ? 40 : -40), n > 2 ? CY - 20 : CY, t, d, on, cls, 0);
  PTS.forEach(function(p, j){ if(mode.indexOf(j % 6) < 0) return; var x = CX + p[0] * 85, y = CY + p[1] * 60; if(!inSec(n, i, x, y, sz * .42)) return; if(used.some(function(o){ return Math.hypot(o[0] - x, (o[1] - y) * 1.25) < sz * .8; })) return; used.push([x, y]); h += spot(x, y, t, d, on, cls, p[3]); }); return h; }
 function key(i, x){ return i + ':' + nz(x).replace(/[^a-z0-9]/g, ''); }
 function drawScene(s, o){
  var box = $1('.nv-stage'); if(!box) return; var round0 = s && s.parts.every(function(x){ return round(x.p); }), id0 = s ? s.parts.map(function(x){ return x.p.id; }).join('+') : '', anim = !!o.fresh && !low() && !(o.fast), n = s ? s.parts.length : 0;
  if(!scene || scene.id !== id0 || scene.el.parentNode !== box || o.fresh){
   var h = ''; scene = {id: id0, adds: {}};
   if(!s) h = '<div class="nv-empty">' + L('Tocca un prodotto', 'دوس على أي صنف') + '</div>';
   else if(round0){
    var B = s.parts.map(function(x){ return base(x.p); }), red = B.map(function(b){ return b.some(sauce); }), mz = B.map(function(b){ return b.some(mozz); }), gone = function(i, f){ return s.parts[i].rem.some(f); }, aR = red.some(function(v, i){ return v && !gone(i, sauce); }), aM = mz.some(function(v, i){ return v && !gone(i, mozz); }), T1 = aR ? .62 : 0, T2 = T1 + (aM ? .44 : 0), tops = B.some(function(b){ return b.some(function(x){ return !sauce(x) && !mozz(x) && (piece(x) || icPos(x)); }); }), TB = T2 + (tops ? .72 : .1);
    h = '<div class="nv-pan"><div class="nv-l nvl-pasta"></div>';
    B.forEach(function(b, i){ var c = sector(n, i); if(red[i]) h += '<div class="nv-l nvl-salsa' + (anim ? ' nv-sp' : '') + '" data-l="s' + i + '" style="' + c + '"></div>'; if(red[i] && mz[i]) h += '<div class="nv-l nvl-bianca out" data-l="b' + i + '" style="' + c + '"></div>'; if(mz[i]) h += '<div class="nv-l nvl-' + (red[i] ? 'mozz' : 'bianca') + (anim ? ' nv-cm' : '') + '" data-l="m' + i + '" style="' + c + (anim ? 'animation-delay:' + (T1 + .1) + 's' : '') + '"></div>'; });
    /* b38.444: senza pomodoro = nessun rosso, neanche sul bordo (crosta e formaggio bianchi) */
    B.forEach(function(b, i){ var c = sector(n, i) + (anim ? ';animation:nvO .5s ' + TB + 's ease-in-out backwards' : ''); if(red[i]) h += '<div class="nv-l nvl-crosta" data-l="c' + i + '" style="' + c + '"></div>'; h += '<div class="nv-l nvl-crostab' + (red[i] ? ' out' : '') + '"' + (red[i] ? ' data-l="d' + i + '"' : '') + ' style="' + c + '"></div>'; });
    B.forEach(function(b, i){ var T = b.filter(function(x){ return !sauce(x) && !mozz(x) && (piece(x) || icPos(x)); }); T.forEach(function(x, k){ h += lot(n, i, x, key(i, x), T.length <= 1 ? [0, 3] : T.length <= 3 ? [k, k + 3] : [k % 6], anim ? T2 : null, true); }); });
    h += '</div>'; if(n > 1){ for(var z = 0; z < n; z++) h += '<button type="button" class="nv-sec" data-side="' + z + '" aria-label="' + esc(s.parts[z].p.name) + '" style="' + sector(n, z) + '"></button>'; }
    h += '<div class="nv-hands">' + (anim ? (aR ? '<span class="nv-hand b" style="animation:nvM .76s linear both"></span>' : '') + (aM ? '<span class="nv-hand a" style="animation:nvH .66s ' + T1 + 's linear both"></span>' : '') + (tops ? '<span class="nv-hand a" style="animation:nvH .85s ' + T2 + 's linear both"></span>' : '') : '') + '</div>';
   } else { var u = photo(s.parts[0].p); h = '<div class="nv-ph">' + (u ? '<img alt="" src="' + esc(u) + '">' : '') + '</div><div class="nv-pan nv-over"></div><div class="nv-hands"></div>'; }
   box.innerHTML = '<div class="nv-sc">' + h + '</div>'; scene.el = box.firstChild; var me = scene; if(anim) setTimeout(function(){ if(scene === me){ var hh = me.el.querySelector('.nv-hands'); if(hh) hh.innerHTML = ''; } }, 2600);
  }
  if(!s) return; var pan = scene.el.querySelector('.nv-pan'), A = {}, dn = s.parts[0].add;
  scene.el.className = 'nv-sc nv-s' + s.size + (dn.some(function(x){ return DG[0][1].test(x); }) ? ' nv-int' : '') + (dn.some(function(x){ return DG[1][1].test(x); }) ? ' nv-sg' : '');
  [].forEach.call(scene.el.querySelectorAll('.nv-sec'), function(b, i){ b.classList.toggle('on', i === S.side); });
  s.parts.forEach(function(x, i){
   var r = {}; x.rem.forEach(function(y){ r[key(i, y)] = 1; }); var bs = base(x.p);
   var ly = function(k, off){ var e = pan && pan.querySelector('[data-l="' + k + i + '"]'); if(e) e.classList.toggle('out', !!off); }, nr = bs.some(function(y){ return sauce(y) && r[key(i, y)]; }), nm = bs.some(function(y){ return mozz(y) && r[key(i, y)]; }), rs = bs.some(sauce);
   ly('s', nr); ly('c', nr); ly('d', !nr); ly('b', !nr || nm); ly('m', nm || (rs && nr));
   if(pan) bs.forEach(function(y){ var k = key(i, y); [].forEach.call(pan.querySelectorAll('[data-k="' + k + '"]'), function(e){ e.classList.toggle('out', !!r[k]); }); });
   x.add.forEach(function(y, k){ if(isDg(y)) return; var kk = 'x' + key(i, y); A[kk] = 1; if(scene.adds[kk]) return; scene.adds[kk] = 1; var an = !o.fresh && !o.still && !low(), h = round0 ? lot(n, i, y, kk, [(5 - k % 6 + 6) % 6], an ? .04 : null, true) : [0, 6, 12, 18].map(function(j){ var p = PTS[j + k % 6]; return spot(CX + p[0] * 78, 100 + p[1] * 42, y, an ? .04 : null, true, kk, p[3]); }).join('');
    if(h && pan){ pan.insertAdjacentHTML('beforeend', h); if(an){ var hh = scene.el.querySelector('.nv-hands'); hh.innerHTML = '<span class="nv-hand a" style="animation:nvH .78s linear both"></span>'; } } });
  });
  Object.keys(scene.adds).forEach(function(k){ if(A[k]) return; delete scene.adds[k]; [].forEach.call(pan.querySelectorAll('[data-k="' + k + '"]'), function(e){ e.classList.add('out'); setTimeout(function(){ e.remove(); }, 260); }); });
 }

 /* ---------- disegno ---------- */
 function put(sel, h){ var e = $1(sel); if(e && e.__h !== h){ e.__h = h; e.innerHTML = h; } }
 var AZ = null;
 function groups(list){ var m = {}; list.forEach(function(p){ var c = nz(p.name).charAt(0).toUpperCase(); m[c] = (m[c] || 0) + 1; }); var ks = Object.keys(m).filter(function(c){ return /[A-Z]/.test(c); }).sort(), o = [], cap = Math.max(4, Math.ceil(list.length / 12)), g = '', c = 0; ks.forEach(function(k){ if(g && c + m[k] > cap){ o.push(g); g = ''; c = 0; } g += k; c += m[k]; }); if(g) o.push(g); return o; }
 function offCat(c){ var n = Date.now(); if(n - OC.t > 1500){ OC.t = n; OC.m = {}; try{ bpLayoutApi.cats().forEach(function(x){ if(x.off) OC.m[x.n] = 1; }); }catch(e){} } return !!OC.m[c]; } var OC = {t: 0, m: {}};
 function search(q){ var n = nz(q), l = menu().concat((window.bpLayoutApi && bpLayoutApi.cats ? (allMenu || []).filter(function(p){ return p.active !== false && offCat(p.category || 'Menu'); }) : [])), a = [], b = [], c = []; l.forEach(function(p){ var x = nz(p.name); if(x.split(' ').some(function(w){ return w.indexOf(n) === 0; }) || x.indexOf(n) === 0) a.push(p); else if(x.indexOf(n) > 0) b.push(p); else { try{ if(arMatchProduct(p, q)) c.push(p); }catch(e){} } }); return a.concat(b, c).slice(0, 60); }
 function qtyMap(){ var m = {}; cart.forEach(function(v, k){ var ps = v.menu_id != null ? [v.menu_id] : ((SP.get(k) || {s: {parts: []}}).s.parts.map(function(x){ return x.p.id; })); ps.forEach(function(i){ m[i] = (m[i] || 0) + v.qty; }); }); return m; }
 /* b38.444: il nome si legge sempre intero: la misura del carattere si adatta, mai una parola spezzata */
 var FW = {}, CT = null, FN = 0;
 function wd(t){ if(FW[t] == null){ if(!CT) CT = D.createElement('canvas').getContext('2d'); CT.font = "700 100px NvC,'Roboto Condensed',system-ui,sans-serif"; FW[t] = CT.measureText(t).width / 100; } return FW[t]; }
 function lines(ws, f, w){ var n = 1, c = 0, sp = wd(' ') * f; for(var i = 0; i < ws.length; i++){ var x = wd(ws[i]) * f; if(x > w) return 99; if(c && c + sp + x > w){ n++; c = x; } else c += (c ? sp : 0) + x; } return n; }
 function fit(){ fit1('.nv-g'); fit1('.nv-f'); }
 var FZ = [14, 15.5, 18.5, 21];
 function fit1(q){
  var g = $1(q), x = g && g.querySelector('.nv-t .x'); if(!x) return; var w = x.clientWidth - 3; if(w < 30) return;
  if(!FN){ FN = 1; try{ D.fonts.load('700 15px NvC').then(function(){ FW = {}; fit(); }); }catch(e){} }
  [].forEach.call(g.querySelectorAll('.nv-t b'), function(b){ var ws = b.textContent.trim().split(/\s+/), f = FZ[Z], n; for(; f > 9.5; f -= .5){ n = lines(ws, f, w); if(n <= 2 || (n === 3 && f <= FZ[Z] - 2.5)) break; } var v = f + 'px'; if(b.style.getPropertyValue('font-size') !== v) b.style.setProperty('font-size', v, 'important'); });
 }
 /* لون لكل قسم */
 var CL = [[/calzon/i, '#c2410c', '🥟'], [/pizz|focacc/i, '#a93226', '🍕'], [/burger/i, '#7c4a12', '🍔'], [/panin/i, '#a15c00', '🥪'], [/piadin/i, '#7a6500', '🌯'], [/men[uù]/i, '#6b21a8', '🍱'], [/vaschet|box|kebab/i, '#0f6b63', '🥡'], [/fritt/i, '#b45309', '🍟'], [/bevand|bibit|birr/i, '#1f5f8b', '🥤'], [/dolc/i, '#9d2b6b', '🍰'], [/snack/i, '#8a6d00', '🥨'], [/bustin|sals/i, '#4d6b1f', '🥫']];
 /* b38.562: صورة القسم (511): أول قاعدة تمشي عليه */
 var FK = [[/calzon/i, 'cal'], [/pizz|focacc/i, 'piz'], [/burger/i, 'bur'], [/panin/i, 'pan'], [/piadin/i, 'pia'], [/men[uù]/i, 'men'], [/vaschet|box|kebab/i, 'box'], [/fritt/i, 'fri'], [/bevand|bibit|birr/i, 'bev'], [/dolc/i, 'dol'], [/snack/i, 'sna'], [/bustin|sals/i, 'sal'], [/insal/i, 'ins']];
 function fk(c){ if(c === '*') return '*'; for(var i = 0; i < FK.length; i++) if(FK[i][0].test(c || '')) return FK[i][1]; return 'tut'; }
 function cl(c){ for(var i = 0; i < CL.length; i++) if(CL[i][0].test(c || '')) return CL[i]; return ['', '#5b4522', '⭐']; }
 function tile(p, m, on, sm){ var of = off(p), miss = !of && base(p).filter(ingOff)[0], u = photo(p), C = cl(p.category); return '<button type="button" class="nv-t' + (of ? ' off' : '') + (on ? ' on' : '') + (m[p.id] ? ' has' : '') + (kind(p) === 'bibita' ? ' bv' : '') + '" style="--cc:' + C[1] + '" data-p="' + esc(p.id) + '"><span class="i">' + (u ? '<img alt="" decoding="async" loading="lazy" src="' + esc(u) + '">' : '<u>' + C[2] + '</u>') + (of || miss ? '<span class="ms' + (of ? ' of' : '') + '">' + (of ? L('Esaurito', 'خلصان') : L('senza ', 'مفيش ') + bd(miss)) + '</span>' : '') + (of || AR ? '' : '<span class="qa" data-qa="1" aria-label="' + L('Aggiungi subito', 'ضيف على طول') + '">＋</span>') + '</span><span class="x"><b' + (p.name.length > 22 ? ' class="s"' : /\S{9,}/.test(p.name) ? ' class="w"' : '') + '>' + esc(sm || p.name) + '</b><small>' + (window.bpSalaPr && bpSalaPr(p) != null ? '<b class="nv-sp">' + eu(bpSalaPr(p)) + '</b>' : eu(p.price_normal)) + '</small></span>' + (m[p.id] ? '<em><bdi dir="ltr">×' + m[p.id] + '</bdi></em>' : '') + '</button>'; }
 /* b38.453: ordine dei prodotti trascinando le piastrelle, nascondi, e grandezza (anche con due dita). L'ordine vale su tutti i dispositivi; la grandezza solo su questo */
 var AR = null, Z = 1; try{ var z0 = localStorage.getItem('bp_nv_z'); if(z0 != null) Z = Math.max(0, Math.min(3, Number(z0) || 0)); }catch(e){}
 function setZ(z){ z = Math.max(0, Math.min(3, z)); if(z === Z) return; Z = z; try{ localStorage.setItem('bp_nv_z', String(Z)); }catch(e){} buzz(12); last = ''; if(AR) arBar(); wall(); }
 function manual(c){ try{ return !!(window.bpLayoutApi && bpLayoutApi.prodManual && bpLayoutApi.prodManual(c)); }catch(e){ return false; } }
 function arOpen(){
  var A = window.bpLayoutApi; if(!A || !A.prods) return; if(!A.can()){ try{ bpFlash(L('Solo il responsabile può farlo', 'المدير بس اللي يقدر يغيّرها'), true); }catch(e){} return; }
  if(S.key && !wide()){ S.done = true; S.key = ''; } S.need = 0; S.pend = null; S.swap = null; S.sh = ''; S.q = ''; clearQ(); S.az = ''; if(!S.cat || S.cat === '*') S.cat = cats()[0];
  AR = {cat: S.cat, l: arList(S.cat), sel: '', dirty: false}; draw({still: true});
 }
 function arList(c){ var l = bpLayoutApi.prods(c); if(!manual(c) && l.filter(function(x){ return !x.off; }).length > 24) l.sort(function(a, b){ return a.p.name.localeCompare(b.p.name, 'it'); }); return l; }
 function arSave(){ if(!AR || !AR.dirty) return; AR.dirty = false; bpLayoutApi.setProds(AR.cat, AR.l.map(function(x){ return String(x.p.id); }), AR.l.filter(function(x){ return x.off; }).map(function(x){ return String(x.p.id); })); last = ''; }
 function arClose(){ arSave(); AR = null; draw({still: true}); }
 function arBar(){
  var x = AR && AR.sel && AR.l.filter(function(y){ return String(y.p.id) === AR.sel; })[0], h = '';
  if(AR) h = '<div class="r1"><b>' + (x ? bd(x.p.name) : L('Tieni premuto e trascina', 'دوسة طويلة على الصنف واسحبه')) + '</b><button type="button" class="go" data-ar="ok">✓ ' + L('Fatto', 'تمام') + '</button></div><div class="r2">' +
   (x ? '<button type="button" data-ar="top">⤒ ' + L('In cima', 'الأول') + '</button><button type="button" data-ar="eye">' + (x.off ? '👁️ ' + L('Mostra', 'اظهره') : '🚫 ' + L('Nascondi', 'اخفيه')) + '</button><button type="button" data-ar="no">✕</button>' :
   '<button type="button" data-ar="z-"' + (Z < 1 ? ' disabled' : '') + ' aria-label="' + L('Più piccole', 'أصغر') + '">A−</button><button type="button" data-ar="z+"' + (Z > 2 ? ' disabled' : '') + ' aria-label="' + L('Più grandi', 'أكبر') + '" class="bg"><bdi dir="ltr">A+</bdi></button><button type="button" data-ar="az"' + (manual(AR.cat) || AR.dirty ? '' : ' disabled') + '>↺ ' + L('Ordine originale', 'الترتيب الأصلي') + '</button>') + '</div>';
  put('.nv-ar', h); var b = $1('.nv-ar'); if(b.hidden !== !AR) b.hidden = !AR; root.classList.toggle('arr', !!AR);
 }
 function arClick(k){
  var i = AR.l.findIndex(function(y){ return String(y.p.id) === AR.sel; }), x; buzz(10);
  if(k === 'ok') return arClose(); if(k === 'z-') return setZ(Z - 1); if(k === 'z+') return setZ(Z + 1); if(k === 'no') AR.sel = '';
  else if(k === 'az'){ AR.dirty = false; bpLayoutApi.setProds(AR.cat, null, []); last = ''; AR.l = arList(AR.cat); AR.sel = ''; }
  else if(i >= 0){ if(k === 'top'){ x = AR.l.splice(i, 1)[0]; AR.l.unshift(x); $1('.nv-g').scrollTop = 0; } else if(k === 'eye') AR.l[i].off = !AR.l[i].off; AR.dirty = true; arSave(); }
  wall();
 }
 function arDrag(g){ /* presa con pressione breve: prima di quella il dito scorre la lista */
  var t = 0, el = null, x0 = 0, y0 = 0, x = 0, y = 0, on = false, gx = 0, gy = 0, raf = 0;
  function nat(){ el.style.transform = 'none'; var r = el.getBoundingClientRect(); return r; }
  function place(){ var r = nat(); el.style.transform = 'translate(' + (x - gx - r.left) + 'px,' + (y - gy - r.top) + 'px) scale(1.06)'; }
  function step(){ if(!on) return; var b = g.getBoundingClientRect(), v = y < b.top + 56 ? -9 : y > b.bottom - 56 ? 9 : 0; if(v){ g.scrollTop += v; hit(); place(); } raf = requestAnimationFrame(step); }
  function hit(){ el.style.pointerEvents = 'none'; var o = D.elementFromPoint(x, y), q = o && o.closest && o.closest('.nv-g .nv-t'); el.style.pointerEvents = ''; if(!q || q === el) return; var k = [].slice.call(g.children), a = k.indexOf(el), b = k.indexOf(q), G = g.getBoundingClientRect(), mv = k.slice(Math.min(a, b), Math.max(a, b) + 1).filter(function(n){ return n !== el; }), old = mv.map(function(n){ return n.getBoundingClientRect(); });
   g.insertBefore(el, a < b ? q.nextSibling : q); buzz(5); if(!low()) mv.forEach(function(n, i){ var r = n.getBoundingClientRect(); if(r.bottom < G.top || r.top > G.bottom || !n.animate) return; n.animate([{transform: 'translate(' + (old[i].left - r.left) + 'px,' + (old[i].top - r.top) + 'px)'}, {transform: 'none'}], {duration: 170, easing: 'ease-out'}); }); }
  function start(){ on = true; var r = el.getBoundingClientRect(); gx = x - r.left; gy = y - r.top; el.classList.add('mv'); buzz(22); place(); raf = requestAnimationFrame(step); }
  function end(){ clearTimeout(t); t = 0; cancelAnimationFrame(raf); if(on){ on = false; el.classList.remove('mv'); el.style.transform = ''; var by = {}; AR.l.forEach(function(q){ by[q.p.id] = q; }); AR.l = [].map.call(g.children, function(n){ return by[n.dataset.p]; }).filter(Boolean); AR.dirty = true; AR.sel = ''; AR.skip = Date.now(); arSave(); g.__h = ''; wall(); } el = null; }
  g.addEventListener('touchstart', function(e){ if(e.touches.length > 1){ if(!on) clearTimeout(t); return; } if(!AR) return; el = e.target.closest('.nv-t'); if(!el) return; x = x0 = e.touches[0].clientX; y = y0 = e.touches[0].clientY; clearTimeout(t); t = setTimeout(start, 230); }, {passive: true});
  g.addEventListener('touchmove', function(e){ if(!el) return; x = e.touches[0].clientX; y = e.touches[0].clientY; if(on){ e.preventDefault(); hit(); place(); } else if(Math.abs(x - x0) + Math.abs(y - y0) > 10){ clearTimeout(t); el = null; } }, {passive: false});
  g.addEventListener('touchend', end); g.addEventListener('touchcancel', end); g.addEventListener('contextmenu', function(e){ if(AR) e.preventDefault(); });
  /* mouse (PC) */
  g.addEventListener('pointerdown', function(e){ if(!AR || e.pointerType !== 'mouse') return; el = e.target.closest('.nv-t'); if(!el) return; x = x0 = e.clientX; y = y0 = e.clientY; var m = function(v){ x = v.clientX; y = v.clientY; if(!on && Math.abs(x - x0) + Math.abs(y - y0) > 8) start(); if(on){ hit(); place(); } }, u = function(){ D.removeEventListener('pointermove', m); D.removeEventListener('pointerup', u); end(); }; D.addEventListener('pointermove', m); D.addEventListener('pointerup', u); });
  /* due dita = piu' grandi / piu' piccole */
  var p0 = 0, ds = function(e){ return Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); };
  g.addEventListener('touchstart', function(e){ p0 = e.touches.length === 2 ? ds(e) : 0; }, {passive: true});
  g.addEventListener('touchmove', function(e){ if(!p0 || e.touches.length !== 2) return; e.preventDefault(); var d = ds(e) / p0; if(d > 1.28){ p0 = ds(e); setZ(Z + 1); } else if(d < .78){ p0 = ds(e); setZ(Z - 1); } }, {passive: false});
 }
 function wall(){
  arBar(); root.className = root.className.replace(/\s*\bz[0-3]\b/g, '') + ' z' + Z;
  var cs = cats(), m = qtyMap(), it = ln(S.key), ids = it ? (it.menu_id != null ? [String(it.menu_id)] : ((SP.get(S.key) || {s: {parts: []}}).s.parts.map(function(x){ return String(x.p.id); }))) : [];
  if(cs.length && (!S.cat || (S.cat !== '*' && cs.indexOf(S.cat) < 0))) S.cat = cs.filter(function(c){ return /pizz/i.test(c); })[0] || '*';
  put('.nv-cats', [['*', L('Top', 'الأكتر')]].concat(cs.map(function(c){ return [c, window.bpCN ? window.bpCN(c) : c]; })).map(function(c){ return '<button type="button" data-c="' + esc(c[0]) + '" data-f="' + fk(c[0]) + '" style="--cc:' + cl(c[0])[1] + '" class="' + (!S.q && S.cat === c[0] ? 'on' : '') + '"><i>' + cl(c[0])[2] + '</i>' + bd(c[1]) + '</button>'; }).join(''));
  var ty = typed(), man = manual(S.cat), l = AR ? AR.l.map(function(x){ return x.p; }) : ty ? (ty.last ? ty.last.alts : []) : S.q ? search(S.q) : S.cat === '*' ? top() : menu().filter(function(p){ return (p.category || 'Menu') === S.cat; }), big = !AR && !man && !S.q && S.cat !== '*' && l.length > 24;
  if(man && !AR && !S.q && S.cat !== '*'){ var ix = {}; try{ bpLayoutApi.prods(S.cat).forEach(function(x, i){ ix[x.p.id] = i + 1; }); }catch(e){} l = l.map(function(p, i){ return [p, ix[p.id] || 1e4 + i]; }).sort(function(a, b){ return a[1] - b[1]; }).map(function(a){ return a[0]; }); }
 
  if(big) l = l.slice().sort(function(a, b){ return a.name.localeCompare(b.name, 'it'); }); AZ = big && wide() ? groups(l) : []; if(S.az && AZ.indexOf(S.az) < 0) S.az = ''; if(S.az) l = l.filter(function(p){ return S.az.indexOf(nz(p.name).charAt(0).toUpperCase()) >= 0; });
  put('.nv-az', AZ.map(function(g){ return '<button type="button" data-az="' + g + '" class="' + (S.az === g ? 'on' : '') + '">' + (g.length > 2 ? g.charAt(0) + '-' + g.charAt(g.length - 1) : g.split('').join('·')) + '</button>'; }).join('')); var az = $1('.nv-az'); az.style.display = AZ.length ? '' : 'none';
  var long = l.length && l.filter(function(p){ return p.name.length > 17; }).length > l.length * .3; $1('.nv-g').classList.toggle('lg', !!long); $1('.nv-g').classList.toggle('few', !AR && l.length > 0 && (l.length < 13 || l.every(function(p){ return kind(p) === 'bibita'; }))); root.style.setProperty('--wc', S.q ? '#5b4522' : cl(S.cat)[1]);
  var hd0 = {}; if(AR) AR.l.forEach(function(x){ if(x.off) hd0[x.p.id] = 1; });
  put('.nv-g', l.map(function(p){ return AR ? tile(p, {}, String(p.id) === AR.sel).replace('class="nv-t', 'class="nv-t' + (hd0[p.id] ? ' hid' : '')) : tile(p, m, ids.indexOf(String(p.id)) >= 0); }).join('') || '<div class="nv-none">' + L('Niente con «', 'مفيش حاجة بـ«') + esc(S.q) + '»</div>');
  var f = fast(); put('.nv-f', f.map(function(p){ return tile(p, m, false, short(p.name)); }).join('')); fit();
 }
 function short(n){ return n.replace(/\s*(lattina|bottiglia|bottigl\w*)/i, '').replace(/\s*\d+([.,]\d+)?\s*(cl|l|lt|ml)\b/i, '').replace(/\s+(fritte|naturale)$/i, '').trim() || n; }
 var FC = {t: 0, l: []};
 function fast(){ if(Date.now() - FC.t < 60000 && FC.l.length && FC.l.every(function(p){ return byId(p.id); })) return FC.l; var l = menu().filter(function(p){ var k = kind(p); return k === 'bibita' || k === 'fritto'; }), t = top(), W = [/^coca(?!.*(zero|grande|1[.,]5))/i, /patatine/i, /coca.*zero/i, /fanta/i, /acqua.*nat|^acqua/i, /birra/i, /sprite/i], sc = function(p){ var i = t.map(function(x){ return x.id; }).indexOf(p.id), w = W.map(function(r){ return r.test(p.name); }).indexOf(true); return (w >= 0 ? w : 20) + (i >= 0 ? i / 100 : .9); }, seen = {}; l = l.sort(function(a, b){ return sc(a) - sc(b); }).filter(function(p){ var s = nz(short(p.name)); if(seen[s]) return false; seen[s] = 1; return true; }); FC = {t: Date.now(), l: l.slice(0, wide() ? 6 : 6)}; return FC.l; }
 var PR = [/^mozzarella di bufala$|^bufala$/, /^funghi$/, /^salame piccante$/, /^patatine$/, /^cipolla$/, /^wurstel$/, /^prosciutto cotto$|^prosciutto$/, /^olive$/, /^rucola$/, /^grana$/, /^tonno$/, /^gorgonzola$/, /^peperoni$/, /^salsiccia$/, /^uova$/, /^speck$/], PK = [/^patatine$/, /^mozzarella$/, /^salsa bianca$/, /^salsa piccante$/, /^maionese$/, /^ketchup$/, /^kebab$/, /yogurt/, /barbecue|bbq/, /^olive$/, /^funghi$/, /^peperoni$/, /^cipolla$/, /^insalata$/];
 function learn(x){ try{ var j = JSON.parse(localStorage.getItem('bp_nv_x') || '{}'), n = nz(x); j[n] = Math.min(999, (j[n] || 0) + 1); localStorage.setItem('bp_nv_x', JSON.stringify(j)); }catch(e){} }
 function extras(x, all){ var bs = {}, j = {}; base(x.p).forEach(function(y){ bs[nz(y)] = 1; var q = piece(y); if(q) bs['#' + q] = 1; }); try{ j = JSON.parse(localStorage.getItem('bp_nv_x') || '{}'); }catch(e){} var R = pzOk(x.p) || kind(x.p) === 'calzone' ? PR : PK, sc = function(y){ var n = nz(y), i = R.map(function(r){ return r.test(n); }).indexOf(true); return (i < 0 ? 40 : i) - Math.min(12, (j[n] || 0) / 4); }, l = known().filter(function(y){ return !bs[nz(y)] && !bs['#' + piece(y)] && !isDg(y) && !/(^| )cotta( |$)|^(non )?tagliata( a metà)?$|a metà$|forno/i.test(y); }), seen = {}; l = l.filter(function(y){ var k = piece(y) || nz(y); if(!all && seen[k]) return false; seen[k] = 1; return true; }).map(function(y, i){ return [sc(y), i, y]; }).sort(function(a, b){ return a[0] - b[0] || a[1] - b[1]; }).map(function(a){ return a[2]; }); if(all) return l; var n = 7, sh = l.slice(0, n); x.add.filter(function(a){ return !isDg(a); }).forEach(function(a){ if(!sh.some(function(y){ return nz(y) === nz(a); })) sh = [a].concat(sh).slice(0, Math.max(n, x.add.length)); }); return sh; }
 function twin(p, back){ if(back) return menu().filter(function(q){ if(kind(q) === 'menu') return false; var t = null; try{ t = window.bpMenuTwin(menu(), q); }catch(e){} return t && String(t.id) === String(p.id); })[0] || null; if(kind(p) !== 'panino') return null; try{ return window.bpMenuTwin(menu(), p); }catch(e){ return null; } }
 function b(cls, at, tx, on){ return '<button type="button" class="' + cls + (on ? ' on' : '') + '" ' + at + ' aria-pressed="' + !!on + '">' + tx + '</button>'; }
 function chip(x, on, at, ex){ return '<button type="button" class="nv-c ' + (ex ? 'e' : 'd') + (on ? ' on' : '') + (ingOff(x) ? ' so' : '') + '" ' + at + '="' + esc(x) + '" aria-pressed="' + !!on + '">' + icon(x, 36) + '<span>' + esc(x.replace(/^mozzarella di bufala$/i, 'Bufala').replace(/^salame piccante$/i, 'S. piccante').replace(/^prosciutto cotto$/i, 'Cotto').replace(/^pomodoro fresco$/i, 'Pom. fresco').replace(/^salsa /i, 'S. ')) + '</span></button>'; }
 /* b38.452: pochi tasti grandi; ognuno apre il suo foglio con le foto (Senza / Poco / Doppio / Aggiungi / Dopo il forno / Cottura) */
 function qlist(p){ try{ return bpNoteList(bpQkind(p.name, getProductKind(p))) || []; }catch(e){ return []; } }
 function hasN(l, v){ v = nz(v); return l.some(function(y){ return nz(y) === v; }); }
 function dropN(l, v){ v = nz(v); return l.filter(function(y){ return nz(y) !== v; }); }
 function addX(x, v){ var n = nz(v); try{ ssExclGroups().forEach(function(g){ if(g.map(nz).indexOf(n) >= 0) x.add = x.add.filter(function(y){ return g.map(nz).indexOf(nz(y)) < 0; }); }); }catch(e){} if(!hasN(x.add, v)) x.add.push(v); }
 /* «poco/poca/pochi/poche» concordati col nome */
 var GEN = {grana: 'o', gorgonzola: 'o', zola: 'o', uova: 'e', olive: 'e', patatine: 'e', acciughe: 'e', cipolle: 'e', zucchine: 'e', melanzane: 'e', verdure: 'e', noci: 'e', cozze: 'e', vongole: 'e', carne: 'a', maionese: 'a', bbq: 'a', salsa: 'a'};
 function qual(m, y){ var w = nz(y).split(' ')[0], g = GEN[w] || (/a$/.test(w) ? 'a' : /i$/.test(w) ? 'i' : 'o'), r = String(y).trim(); r = r.charAt(0).toLowerCase() + r.slice(1); return (m === 'p' ? {o: 'Poco ', a: 'Poca ', i: 'Pochi ', e: 'Poche '} : {o: 'Doppio ', a: 'Doppia ', i: 'Doppi ', e: 'Doppie '})[g] + r; }
 function kindOf(y, x){ var n = nz(y); if(/^(poco|ben) cott/.test(n) || /impasto|bordo/.test(n)) return 'c'; if(/ fuori cottura$/.test(n)) return 'f'; if(/ in cottura$/.test(n)) return 'b'; if(/ a parte$/.test(n)) return 'o'; if(/^poc(o|a|hi|he) /.test(n)) return 'p'; if(/^doppi[oaei]? /.test(n)) return 'd'; return qlist(x.p).some(function(q){ return nz(q[0]) === n; }) ? 'c' : 'a'; }
 /* doppio di un ingrediente = il prezzo di quell'extra (se la lista rapida non dice altro) */
 try{ var _ipr = ingPrice; ingPrice = function(i){ var v = _ipr.apply(this, arguments), m, l; if(v || !(m = /^\s*doppi[oaei]?\s+(.+)$/i.exec(String(i)))) return v; try{ l = [].concat(bpNoteList('pizza'), bpNoteList('kebab:panino'), bpNoteList('piadina')); if(l.some(function(q){ return nz(q[0]) === nz(i); })) return v; }catch(e){} return _ipr.call(this, m[1]); }; }catch(e){}
 function sauces(x){ return base(x.p).filter(function(y){ return /salsa|maionese|ketchup|yogurt|harissa|barbecue|bbq|^piccante$/i.test(y) && !sauce(y); }); }
 function qOn(x, v){ var n = nz(v), sc; if(n === 'senza salse'){ sc = sauces(x); return sc.length > 0 && sc.every(function(y){ return hasN(x.rem, y); }); } if(n === 'solo carne e 2 salse') return x.rem.length > 0 && base(x.p).every(function(y){ return hasN(x.rem, y) !== (/carne|kebab|falafel|pollo|burger/i.test(y) || sauces(x).slice(0, 2).indexOf(y) >= 0); }); return hasN(x.add, v); }
 function qTap(x, v){
  var n = nz(v), on = qOn(x, v), sc = sauces(x);
  if(n === 'senza salse'){ x.rem = x.rem.filter(function(y){ return !hasN(sc, y); }); if(!on){ x.rem = x.rem.concat(sc); x.add = x.add.filter(function(y){ return !/^(poca|doppia) sals|sals[ae].* a parte$/i.test(y); }); } return; }
  if(n === 'solo carne e 2 salse'){ x.rem = on ? [] : base(x.p).filter(function(y){ return !/carne|kebab|falafel|pollo|burger/i.test(y) && sc.slice(0, 2).indexOf(y) < 0; }); return; }
  if(on) x.add = dropN(x.add, v); else addX(x, v);
 }
 var VB = {s: ['🚫', 'Senza', 'من غير'], p: ['🤏', 'Poco', 'قليل'], d: ['✌️', 'Doppio', 'دوبل'], a: ['➕', 'Aggiungi', 'زوّد'], f: ['🌿', 'Dopo forno', 'بعد الفرن'], b: ['🔥', 'Prima forno', 'قبل الفرن'], o: ['🥣', 'A parte', 'على جنب'], c: ['🔥', 'Cottura', 'التسوية']};
 var WHOLE = /^(tagliata|non tagliata|a quadretti|bordo sottile)$/;
 function vbs(x){ var k = kind(x.p), b0 = base(x.p).length, pz = pzOk(x.p) || k === 'calzone'; return k === 'bibita' ? [] : ['s', 'o', 'p', 'd', 'a'].filter(function(v){ return v === 'a' || b0; }).concat(pz ? ['b', 'f'] : [], qlist(x.p).length ? ['c'] : []); }
 function vn(v, x){ return v === 'c' && !(pzOk(x.p) || kind(x.p) === 'calzone') ? L('Opzioni', 'اختيارات') : L(VB[v][1], VB[v][1] === 'Dopo forno' || v === 'c' || v === 'a' ? VB[v][2] : VB[v][1]); }
 function cnt(x, v){ return v === 's' ? x.rem.length : x.add.filter(function(y){ return !isDg(y) && kindOf(y, x) === v; }).length; }
  function verbs(x, s){ var l = vbs(x).filter(function(v){ return v !== 'f' && v !== 'b'; }); if(!l.length) return ''; return '<button type="button" class="nv-cus" data-vb="a"><i>➕</i><b>' + L('Aggiungi', 'زوّد') + '</b><small>' + L('Formaggi, salumi, cottura, salse…', 'جبن، سالومي، تسوية، صوص…') + '</small></button><div class="nv-vb">' + l.filter(function(v){ return v !== 'a'; }).map(function(v){ var n = cnt(x, v) + (v === 'c' ? cnt(x, 'f') + cnt(x, 'b') : 0); return '<button type="button" class="k-' + v + (n ? ' has' : '') + '" data-vb="' + v + '"><i>' + VB[v][0] + '</i><b>' + vn(v, x) + '</b>' + (n ? '<u>' + n + '</u>' : '') + '</button>'; }).join('') + '<button type="button" class="k-n' + (s.note ? ' has' : '') + '" data-nota="1"><i>✎</i><b>' + L('Nota', 'ملاحظة') + '</b></button></div>'; }
 function sum(x){ var r = x.rem.map(function(y){ return '<button type="button" class="s" data-un="r" data-v="' + esc(y) + '">' + bd('Senza ' + y) + '<i>✕</i></button>'; }), a = x.add.filter(function(y){ return !isDg(y) || !(pzOk(x.p) || kind(x.p) === 'calzone'); }).map(function(y){ var k = kindOf(y, x); return '<button type="button" class="' + k + '" data-un="a" data-v="' + esc(y) + '">' + bd((k === 'a' ? '+ ' : '') + y) + '<i>✕</i></button>'; }); return r.length + a.length ? '<div class="nv-su">' + r.concat(a).join('') + '</div>' : ''; }
 /* b38.456: la finestra «Personalizza» di sempre (categorie Formaggi / Salumi / Verdure…) aperta sul prodotto di Nuovo.
    Ogni tocco vale subito sulla riga; in una pizza a gusti vale per il gusto scelto. Stesso aggancio «half» dei gusti (ss.halfCtx). */
 function classic(){
  var s0 = spec(S.key); if(!s0 || S.pend || typeof ssOpen !== 'function') return; var z = Math.min(S.side, s0.parts.length - 1), n = s0.parts.length, P0 = s0.parts[z].p, A = new Set(s0.parts[z].add), R = new Set(s0.parts[z].rem), sr;
  function fill(t, l){ t.clear(); l.forEach(function(y){ t.add(y); }); }
  function price(y){ try{ return ingPrice(y) || 0; }catch(e){ return 0; } }
  function sizes(){ var l = [['Normale', Number(P0.price_normal) || 0]]; if(n < 2 && pzOk(P0) && maxi(P0)) l.push(['Maxi', Number(P0.price_maxi)]); return l; }
  function put1(f){ edit(f, {still: true}); var s = spec(S.key); if(!s || !s.parts[z]) return; P0 = s.parts[z].p; fill(A, s.parts[z].add); fill(R, s.parts[z].rem); }
  function size(v){ var s = spec(S.key); if(!s || s.size === v) return; put1(function(q){ q.size = v; if(v !== 'Normale') q.menu = false; }); }
  function sync(){
   if(n < 2 && pzOk(P0)){ var s = spec(S.key), b = !!ss.baby; if(s && b !== (s.size === 'Baby')) size(b ? 'Baby' : 'Normale'); }
   put1(function(q){ var x = q.parts[z], a = Array.from(A), all = function(y){ return isDg(y) || WHOLE.test(nz(y)); };
    a.forEach(function(y){ if(kindOf(y, x) === 'a' && !isDg(y) && !hasN(x.add, y)) learn(y); }); x.add = a; x.rem = Array.from(R);
    if(n > 1) q.parts.forEach(function(w){ if(w !== x) w.add = w.add.filter(function(y){ return !all(y); }).concat(a.filter(all)); }); });
  }
  S.sh = ''; S.note = false; hand({}); buzz(10); ss.menu = false;
  ss.halfCtx = function(){ var it = ln(S.key), s = spec(S.key); if(!it || !s) return null;
   return {name: P0.name, prod: P0, base: parseIngredients(P0.description || ''), added: A, removed: R, sizes: n > 1 ? [] : sizes(), size: s.size === 'Maxi' ? 'Maxi' : 'Normale', qty: it.qty, noFmt: n > 1, setSize: size, setQty: function(d){ var i = ln(S.key); if(!i) return; i.qty = Math.max(1, Math.min(50, i.qty + d)); S.ch = 1; draw({still: true}); }, total: function(){ var i = ln(S.key); return i ? i.price * i.qty : 0; }, sync: sync, label: '✅ ' + L('Fatto', 'تمام') + (n > 1 ? ' · ' + ({2: '½ ', 3: '⅓ ', 4: '¼ '}[n] || '') + P0.name : ''), ok: function(){ ssClose(); }}; };
  ssOpen('half'); if(s0.size === 'Baby'){ ss.baby = true; ssBuild(); }
  /* subito sulle categorie: senza e impasto restano sopra, basta scorrere */
  var go = function(){ var c = D.querySelector('#ssRoot .ss-bd .ss-cats'), bx = c && c.closest('.ss-bd'), l = c && c.previousElementSibling; if(bx) bx.scrollTop += (l || c).getBoundingClientRect().top - bx.getBoundingClientRect().top - 10; return bx; }, bx0 = go(), mv = 0; if(bx0){ ['pointerdown', 'wheel'].forEach(function(n){ bx0.addEventListener(n, function(){ mv = 1; }, {once: true, passive: true}); }); [90, 300].forEach(function(z){ setTimeout(function(){ if(!mv && ss.mode === 'half') go(); }, z); }); }
  sr = id('ssRoot'); sr.classList.add('bp-nvc'); sr.style.zIndex = '2147481600';
  var ob = new MutationObserver(function(){ if(!sr.classList.contains('hidden')) return; ob.disconnect(); sr.style.zIndex = ''; sr.classList.remove('bp-nvc'); ss.halfCtx = null; ss.mode = 'menu'; ss.baby = false; ss.menu = false; draw({still: true}); }); ob.observe(sr, {attributes: true, attributeFilter: ['class']});
 }
 /* gli extra in sezioni, nello stesso ordine di «Personalizza» */
 /* b38.458: stessa identica lista di «Personalizza» (stesso filtro di ssDrawCust): niente piu' ingredienti che mancano da una parte sola */
 function ph0(y){ var h = ''; try{ h = window.bpPh ? bpPh(y) : ''; }catch(e){} return h ? '<span class="nv-px">' + h + '</span>' : icon(y, 52); }
 function secs(x){ var k = getProductKind(x.p), l = known(); if(k === 'pizza') l = l.filter(function(y){ return !/integrale|glutin|gluten|lattosio|lactose/i.test(y); }); try{ return ingSections(k, l); }catch(e){ return [{key: 'x', short: '', items: l}]; } }
 function every(x){ var o = []; secs(x).forEach(function(c){ c.items.forEach(function(y){ if(!hasN(o, y)) o.push(y); }); }); return o; }
 function exs(x, all){ return all ? every(x) : extras(x, all).filter(function(y){ return kindOf(y, x) === 'a'; }); }
 /* ===== b38.461 · «Aggiungi Pro Max»: UN solo foglio al posto di «Aggiungi» + «Personalizza».
    Sopra il modo (Aggiungi / Senza / Poco / Doppio / Dopo forno), poi come la vuole (cottura, impasto, salse… con foto), quello che c'e' dentro, i piu' usati e tutte le sezioni.
    Stessi dati e stesse regole di sempre: rem / add con «Poca …», «Doppia …», «… fuori cottura». */
 var GREENS = /insalata|pomodor|cipoll|cetriol|carot|cavol|verdur|mais|peperon|zucchin|melanzan|rucola/i;
 function stat(x, y){ if(hasN(x.rem, y)) return 's'; if(hasN(x.add, qual('d', y))) return 'd'; if(hasN(x.add, qual('p', y))) return 'p'; if(hasN(x.add, y + ' fuori cottura')) return 'f'; if(hasN(x.add, y + ' in cottura')) return 'b'; if(hasN(x.add, y + ' a parte')) return 'o'; return hasN(x.add, y) ? 'a' : ''; }
 function wipe(x, y){ x.rem = dropN(x.rem, y); x.add = dropN(dropN(dropN(dropN(dropN(x.add, qual('d', y)), qual('p', y)), y + ' fuori cottura'), y + ' in cottura'), y + ' a parte'); }
 function greens(x){ return base(x.p).filter(function(y){ return GREENS.test(y); }); }
 /* foto delle opzioni: la tua se l'hai messa, poi la pizza stessa (piu' scura = ben cotta…), poi l'ingrediente, poi il simbolo */
 var PLT = null;
 function optPic(q, x){
  var n = nz(q[0]), h = '', u = photo(x.p), src = function(t){ return (/src="([^"]+)"/.exec(t || '') || [])[1] || ''; }; try{ h = window.bpPh ? bpPh(q[0]) : ''; if(PLT === null) PLT = src(bpPh('zzqqx')); }catch(e){} if(q[3] && /<img/i.test(h)) return '<span class="op nv-px">' + h + '</span>';
  var m = {completo: 'nt', completa: 'nt', tostato: 'bc', 'tagliato a meta': 'tm', 'tagliata a meta': 'tm', 'solo carne': '', 'ben cotta': 'bc', 'poco cotta': 'pc', 'bordo sottile': 'bs', 'doppio impasto': 'di', tagliata: 'tg', 'a quadretti': 'qd', 'non tagliata': 'nt', bianca: 'bi', rossa: 'ro'}[n];
  if(u && m) return '<span class="op ' + m + '"><img alt="" src="' + esc(u) + '"></span>';
  if(/<img/i.test(h) && src(h) !== PLT) return '<span class="op nv-px">' + h + '</span>';
  var g = n.replace(/^(poc[oahie]+|doppi[oaie]?|senza|solo) /, '').replace(/ a parte$| ben cott[ao]$/, ''), y = base(x.p).concat(known()).filter(function(k){ return nz(k) === g; })[0] || (/sals/.test(n) ? sauces(x)[0] : /carne|kebab/.test(n) ? 'Carne' : /verdure/.test(n) ? 'Insalata' : ''), v = /^(poc)/.test(n) ? ' lo' : /^doppi/.test(n) ? ' hi' : /^senza/.test(n) ? ' no' : '';
  if(y && icPos(y)) return '<span class="op' + v + '">' + icon(y, 52) + '</span>'; return '<i>' + (q[1] || '✨') + '</i>';
 }
 function opts(x, s){
  var ing = base(x.p), l = qlist(x.p).filter(function(q){ return !/^(fuori cottura|senza salse)$/.test(nz(q[0])) && (!/2 salse$/.test(nz(q[0])) || sauces(x).length > 1); }), k = kind(x.p), out = [], meat = ing.some(function(y){ return /carne|kebab|falafel|pollo/i.test(y); });
  if(meat && !pzOk(x.p)){ out.push([/piadin|vaschett|pizz/i.test(x.p.name || '') ? 'Completa' : 'Completo', '🥙']); if(greens(x).length) out.push(['Senza verdure', '🥬']); }
  if(sauces(x).length) out.push(['Senza salse', '🥫']);
  /* b38.531: كل صوص جوّاها ليه «a parte» جاهز، حتى على البيتزا */
  var sc9 = sauces(x), hs = function(v){ return l.concat(out).some(function(q){ return nz(q[0]) === nz(v); }); }; sc9.forEach(function(y){ if(!hs(y + ' a parte')) out.push([y + ' a parte', /picc/i.test(y) ? '🌶️' : '🥛']); }); if(sc9.length > 1 && !hs('Salse a parte')) out.push(['Salse a parte', '🥫']);
  return out.concat(l);
 }
 function optOn(x, s, v){ var n = nz(v); if(/^complet[oa]$/.test(n)) return !x.rem.length && !x.add.some(function(y){ return /^(poc|doppi)/.test(nz(y)); }); if(n === 'senza verdure'){ var g = greens(x); return g.length > 0 && g.every(function(y){ return hasN(x.rem, y); }); } if(n === 'solo carne' && !hasN(x.add, v)){ var o = base(x.p).filter(function(y){ return !/carne|kebab|falafel|pollo|burger/i.test(y); }); return o.length > 0 && o.every(function(y){ return hasN(x.rem, y); }); } return WHOLE.test(n) ? s.parts.every(function(y){ return hasN(y.add, v); }) : qOn(x, v); }
 function optTap(y){
  buzz(10); edit(function(s){ var x = s.parts[S.side], n = nz(y), on = optOn(x, s, y);
   if(/^complet[oa]$/.test(n)){ x.rem = []; x.add = x.add.filter(function(z){ return !/^(poc|doppi)/.test(nz(z)); }); return; }
   if(n === 'senza verdure'){ var g = greens(x); x.rem = x.rem.filter(function(z){ return !hasN(g, z); }); if(!on){ g.forEach(function(z){ wipe(x, z); }); x.rem = x.rem.concat(g); } return; }
   if(n === 'solo carne'){ x.add = dropN(x.add, y); x.rem = on ? [] : base(x.p).filter(function(z){ return !/carne|kebab|falafel|pollo|burger/i.test(z) && !(kind(x.p) === 'menu' && /^(bibita|patatine)$/i.test(z)); }); return; }
   if(WHOLE.test(n)){ s.parts.forEach(function(z){ if(on) z.add = dropN(z.add, y); else addX(z, y); }); return; }
   if(!on){ if(n === 'ben cotta') s.parts.length === 1 && (x.add = dropN(x.add, 'Poco cotta')); if(n === 'poco cotta') s.parts.length === 1 && (x.add = dropN(x.add, 'Ben cotta')); }
   if(!on && / a parte$/.test(n)){ var z0 = y.replace(/ a parte$/i, ''), w0 = n === 'salse a parte' ? sauces(x) : base(x.p).filter(function(q){ return nz(q) === nz(z0); }); w0.forEach(function(q){ wipe(x, q); }); if(!hasN(x.add, y)) addX(x, y); return; }
   qTap(x, y);
  }, {still: true});
 }
 var MD = [['a', '＋', 'Aggiungi', 'زوّد'], ['s', '✕', 'Senza', 'Senza'], ['o', '🥣', 'A parte', 'على جنب'], ['p', '−', 'Poco', 'Poco'], ['d', '×2', 'Doppio', 'Doppio'], ['b', '🔥', 'Prima forno', 'قبل الفرن'], ['f', '🌿', 'Dopo forno', 'بعد الفرن']];
 function sheet(s){
  var b0 = $1('.nv-sht'), v = S.sh, was = b0.hidden; if(v && (!s || S.need || S.swap != null)) v = S.sh = ''; if(!v){ if(!was){ b0.hidden = true; b0.innerHTML = ''; b0.__h = ''; S.shf = false; S.shq = ''; } return; }
  if(S.side >= s.parts.length) S.side = 0; var x = s.parts[S.side], n = s.parts.length, fr = {2: '½ ', 3: '⅓ ', 4: '¼ '}[n] || '', V = vbs(x), jump = -1; if(!V.length){ b0.hidden = true; S.sh = ''; return; }
  if(v === 'c'){ v = S.sh = 'a'; jump = 0; } if(V.indexOf(v) < 0) v = S.sh = 'a'; var it = ln(S.key), pz = pzOk(x.p) || kind(x.p) === 'calzone';
  if(was){ b0.hidden = false; b0.innerHTML = '<div class="bk" data-shx="1"></div><div class="bx" role="dialog"><i class="gr"></i><div class="h1"></div><div class="tb"></div><div class="cg"></div><div class="sq" hidden><label class="nv-sr">' + sv('s') + '<input class="nv-shq" type="search" autocomplete="off" placeholder="' + L('Cerca, scrivi o detta: «senza olive, più bufala»', 'دوّر أو اكتب أو قول: «senza olive, più bufala»') + '"></label></div><div class="gd"></div><div class="ft"></div></div>'; spy($1('.nv-sht .gd')); }
  var ing = base(x.p).filter(function(y){ return !(kind(x.p) === 'menu' && (/^bibita$/i.test(y) || nz(x.p.name) === 'menu ' + nz(y))); }), P = function(y){ try{ return ingPrice(y) || 0; }catch(e){ return 0; } }, qn = {}, PBI = function(y){ try{ return pz && window.bpPB && bpPB.is(y) && stat(x, y) !== 'b' ? '<em>🌿</em>' : ''; }catch(e){ return ''; } }; qlist(x.p).forEach(function(q){ qn[nz(q[0])] = 1; });
  var T = function(y){ var st = stat(x, y), inb = hasN(ing, y), pr = inb ? 0 : P(y); return '<button type="button" class="nv-ti' + (st ? ' on k-' + st : '') + (inb ? ' in' : '') + (ingOff(y) ? ' so' : '') + '" data-ti="' + esc(y) + '" aria-pressed="' + !!st + '">' + (icPos(y) ? icon(y, 52) : ph0(y)) + PBI(y) + '<b>' + bd(y) + '</b>' + (pr ? '<small>+' + String(pr).replace('.', ',') + ' €</small>' : '') + '</button>'; };
  var h = '', SC = secs(x), q0 = nz(S.shq || ''), jb = [], HD = function(k, t, sub, ed){ jb.push(t); return '<h5 data-ch="' + k + '"><span>' + t + '</span>' + (sub ? '<small>' + sub + '</small>' : '') + (ed || '') + '</h5>'; }, mg = window.BP_ROLE === 'manager', pen = function(a){ return mg ? '<button type="button" class="pn" ' + a + ' aria-label="' + L('Modifica lista', 'عدّل القائمة') + '">✏️</button>' : ''; };
  if(q0){
   var hit = every(x).concat(ing).filter(function(y, i, a){ return a.map(nz).indexOf(nz(y)) === i && (nz(y).indexOf(q0) >= 0 || (typeof ssIngQMatch === 'function' && ssIngQMatch(y, S.shq))); }), ho = opts(x, s).filter(function(q){ return nz(q[0]).indexOf(q0) >= 0; });
   h = ho.map(function(q){ return OT(q); }).join('') + hit.map(T).join('') + (hit.some(function(y){ return nz(y) === q0; }) ? '' : '<button type="button" class="nv-ti fr" data-free="1"><i>✏️</i><b>' + L('Scrivi così: ', 'اكتبها كده: ') + bd(S.shq) + '</b></button>');
  } else {
   var O = opts(x, s), k = 0, act = {a: L('un tocco = senza', 'دوسة = من غير'), s: L('un tocco = senza', 'دوسة = من غير'), p: L('un tocco = poco', 'دوسة = قليل'), d: L('un tocco = doppio', 'دوسة = دوبل'), f: L('un tocco = dopo il forno', 'دوسة = بعد الفرن'), b: L('un tocco = dentro il forno', 'دوسة = تدخل الفرن'), o: L('un tocco = a parte, non dentro', 'دوسة = على جنب، مش جوّاها')}[v];
   h += HD(k++, pz ? '🔥 ' + L('Cottura', 'التسوية') : '🥙 ' + L('Come lo vuole', 'عايزه إزاي'), '', pen('data-qedit="' + esc(/kebab|carne/i.test(x.p.name) ? 'kebab' : getProductKind(x.p) === 'piadina' ? 'piadina' : 'pizza') + '"')) + O.map(OT).join('');
   if(pz && round(x.p)) h += DG.map(function(d){ var on = s.parts[0].add.some(function(y){ return d[1].test(y); }), nm = {i: 'Integrale', g: 'Senza glutine', l: 'Senza lattosio'}[d[0]], u = photo(x.p); return '<button type="button" class="nv-ti op1' + (on ? ' on k-c' : '') + '" data-dg="' + d[0] + '" aria-pressed="' + on + '">' + (u ? '<span class="op dg' + d[0] + '"><img alt="" src="' + esc(u) + '"></span>' : '<i>🌾</i>') + '<b>' + nm + '</b></button>'; }).join('');
   if(ing.length) h += HD(k++, '📋 ' + L('Dentro', 'جوّاها'), act) + ing.map(T).join('');
   var tp = extras(x).filter(function(y){ return kindOf(y, x) === 'a'; }).slice(0, 8); if(tp.length) h += HD(k++, '⭐ ' + L('Più usati', 'الأكتر طلبًا')) + tp.map(T).join('');
   SC.forEach(function(c){ var l = c.items.filter(function(y){ return !qn[nz(y)]; }); if(l.length) h += HD(k++, esc(c.short || c.key), '', pen('data-xedit="' + esc(c.key) + '" data-xkind="' + esc(getProductKind(x.p)) + '"')) + l.map(T).join(''); });
  }
  function OT(q){ var on = optOn(x, s, q[0]), pr = P(q[0]); return '<button type="button" class="nv-ti op1' + (on && !/^complet[oa]$/.test(nz(q[0])) ? ' on k-c' : on ? ' ok1' : '') + '" data-tq="' + esc(q[0]) + '" aria-pressed="' + on + '">' + optPic(q, x) + '<b>' + bd(q[0]) + '</b>' + (pr ? '<small>+' + String(pr).replace('.', ',') + ' €</small>' : '') + '</button>'; }
  var u0 = photo(x.p), ch = sum(x).replace('nv-su', 'nv-su cz');
  put('.nv-sht .h1', (u0 ? '<img alt="" src="' + esc(u0) + '">' : '') + '<div><b>' + bd(fr + x.p.name) + '</b><span>' + (x.rem.length + x.add.length ? bd(x.rem.map(function(y){ return 'Senza ' + y; }).concat(x.add).join(' · ')) : bd(ing.join(', '))) + '</span></div><strong>' + eu(it ? it.price * it.qty : 0) + '</strong>' +
   (n > 1 ? '<div class="pt n' + n + '">' + s.parts.map(function(y, i){ return '<button type="button" data-side="' + i + '" class="' + (i === S.side ? 'on' : '') + '">' + fr + bd(y.p.name) + '</button>'; }).join('') + '</div>' : ''));
  put('.nv-sht .tb', MD.filter(function(z){ return V.indexOf(z[0]) >= 0; }).map(function(z){ return '<button type="button" data-vb="' + z[0] + '" class="k-' + z[0] + (z[0] === v ? ' on' : '') + '"><i>' + z[1] + '</i>' + L(z[2], z[3]) + '</button>'; }).join(''));
  put('.nv-sht .cg', '<button type="button" class="z" data-shf="1" aria-label="' + L('Cerca o detta', 'دوّر أو قول') + '">🔍</button>' + jb.map(function(t, i){ return '<button type="button" data-cg="' + i + '">' + t + '</button>'; }).join('')); $1('.nv-sht .cg').classList.toggle('q', !!q0);
  $1('.nv-sht .sq').hidden = !S.shf; var gd = $1('.nv-sht .gd'), y0 = gd.scrollTop, hh = gd.__h !== h; put('.nv-sht .gd', h); if(hh && !was) gd.scrollTop = y0;
  put('.nv-sht .ft', ch + '<div class="go"><button type="button" data-q="-1" aria-label="−"' + (it && it.qty > 1 ? '' : ' disabled') + '>−</button><b>' + (it ? it.qty : 1) + '</b><button type="button" data-q="1" aria-label="+">+</button><button type="button" class="ok" data-shx="1"><span>✓ ' + L('Fatto', 'تمام') + '</span><span>' + eu(it ? it.price * it.qty : 0) + '</span></button></div>');
  try{ if(window.bpPhHydrate && hh) bpPhHydrate(gd); }catch(e){} if(jump >= 0) gd.scrollTop = 0; mark9();
 }
 var J9 = 0, spyT = 0; /* la sezione visibile si accende da sola */
 function mark9(fx){ if(fx == null && Date.now() < J9) return; var g = $1('.nv-sht .gd'), c = $1('.nv-sht .cg'); if(!g || !c) return; var y = g.getBoundingClientRect().top + 60, n = 0; [].forEach.call(g.querySelectorAll('h5'), function(e){ if(e.getBoundingClientRect().top < y) n = Number(e.dataset.ch); }); if(fx != null) n = fx; var b1 = c.querySelector('[data-cg="' + n + '"]'); if(!b1 || b1.classList.contains('on')) return; [].forEach.call(c.querySelectorAll('.on'), function(e){ e.classList.remove('on'); }); b1.classList.add('on'); c.scrollLeft = b1.offsetLeft - 70; }
 function spy(g){ g.addEventListener('scroll', function(){ if(spyT) return; spyT = requestAnimationFrame(function(){ spyT = 0; mark9(); }); }, {passive: true}); }
 function shTap(y){
  var v = S.sh, s0 = spec(S.key), x0 = s0 && s0.parts[S.side]; if(!x0) return; var inb = hasN(base(x0.p), y); if(v !== 's' && !inb && !stat(x0, y)) learn(y);
  if(v === 's' && !inb && !stat(x0, y)){ buzz([30, 40, 30]); try{ bpFlash(L('Non c’è già dentro', 'مش موجود فيها أصلًا'), true); }catch(e){} return; }
  edit(function(s){ var x = s.parts[S.side], st = stat(x, y), on = hasN(x.add, y);
   if(v === 'a' || v === 's'){ var m = inb ? 's' : 'a'; wipe(x, y); x.add = dropN(x.add, y); if(!st && !(v === 's' && !inb)) (m === 's' ? x.rem : x.add).push(y); else if(v === 's' && inb && st !== 's') x.rem.push(y); return; }
   wipe(x, y); if(!inb && !on) x.add.push(y); if(st === v) return; if(v === 'f') x.add.push(y + ' fuori cottura'); else if(v === 'b') x.add.push(y + ' in cottura'); else if(v === 'o') x.add.push(y + ' a parte'); else addX(x, qual(v, y));
  });
 }
 /* testo libero o voce: «senza olive, più bufala, poca cipolla» si divide da solo; il resto resta scritto cosi' com'e' */
 function freeAdd(){
  var t = String(S.shq || '').trim(); if(!t) return; var K = null; S.shq = ''; S.shf = false; var i9 = $1('.nv-shq'); if(i9){ i9.value = ''; i9.blur(); }
  edit(function(s){ var x = s.parts[S.side], all = every(x).concat(base(x.p)), find = function(w){ var n = nz(w); return all.filter(function(y){ return nz(y) === n; })[0] || all.filter(function(y){ return typeof ssIngQMatch === 'function' && ssIngQMatch(y, w); })[0]; };
   t.split(/\s*[,;،]\s*|\s+(?=(?:senza|pi[uù]|con|poc[oahi]+e?|doppi[oaie]?|extra)\s)/i).forEach(function(w){ w = w.replace(/^e\s+/i, '').trim(); if(!w) return; var pa = /^(?:con\s+)?(.+?)\s+a\s*parte$/i.exec(w); if(pa){ var y9 = base(x.p).filter(function(z){ return nz(z) === nz(pa[1]) || (nz(pa[1]) === 'piccante' && nz(z) === 'salsa piccante'); })[0] || find(pa[1]) || pa[1]; wipe(x, y9); addX(x, y9.charAt(0).toUpperCase() + y9.slice(1) + ' a parte'); return; } var m = /^(senza|no|pi[uù]|con|extra|\+|poc[oahi]+e?|doppi[oaie]?)\s+(.+)$/i.exec(w), y = find(m ? m[2] : w), c = m ? m[1].toLowerCase() : '';
    if(/^(senza|no)$/.test(c)){ var yb = base(x.p).filter(function(z){ return nz(z) === nz(y || m[2]) || (typeof ssIngQMatch === 'function' && ssIngQMatch(z, m[2])); })[0]; if(yb){ wipe(x, yb); x.rem.push(yb); return; } x.add.push(w.charAt(0).toUpperCase() + w.slice(1)); return; }
    if(y && /^(poc|doppi)/.test(c)){ wipe(x, y); if(!hasN(base(x.p), y) && !hasN(x.add, y)) x.add.push(y); addX(x, qual(c[0] === 'p' ? 'p' : 'd', y)); return; }
    var z = y || (m && !/^(poc|doppi)/.test(c) ? m[2] : w); z = z.charAt(0).toUpperCase() + z.slice(1); if(hasN(base(x.p), z)) wipe(x, z); else if(!hasN(x.add, z)) addX(x, z); }); });
 }
 /* metà e metà = schermo suo, diviso in due: ogni metà ha tasti, riepilogo e ingredienti suoi */
 function half(s, z){
  var x = s.parts[z], bs = base(x.p);
  return '<div class="nv-hf" data-sd="' + z + '"><div class="nv-hh"><b>½ ' + bd(x.p.name) + '</b><button type="button" class="nv-sw" data-sw="' + z + '">⇄ ' + L('Cambia', 'غيّر') + '</button></div>' + verbs(x, s) + sum(x) +
   (bs.length ? '<small class="nv-st">' + L('Dentro: tocca = senza', 'جوّاها: دوسة = من غير') + '</small><div class="nv-ch2">' + bs.map(function(y){ return chip(y, !hasN(x.rem, y), 'data-in', false); }).join('') + '</div>' : '') + '</div>';
 }
 function hand(o){
  var it = S.dr ? S.dr.it : null; root.classList.toggle('item', !!it); root.classList.toggle('ed', !!S.or); if(!it) homeV();
  var s = it ? (S.pend ? cp(S.pend) : spec(S.key)) : null, box = $1('.nv-hand0'); box.classList.toggle('none', !it); root.classList.toggle('empty', !it); if(S.swap != null && (!s || s.parts.length < 2)) S.swap = null; root.classList.toggle('pick', !!(it && (S.need || S.swap != null))); /* b38.449: mentre si scelgono i gusti il pannello si fa piccolo */
  if(!it) root.classList.remove('two'); if(!it){ S.swap = null; S.sh = ''; sheet(null); put('.nv-hd', '<h2>' + L('Tocca un prodotto', 'دوس على أي صنف') + '</h2>'); put('.nv-act', ''); put('.nv-opt', ''); put('.nv-big', ''); put('.nv-dk', ''); put('.nv-sz', ''); scene && (scene.id = null); drawScene(null, {}); put('.nv-q3', ''); return; }
  if(!s){ shut(); return hand(o); }
  var n = s.parts.length; if(S.side >= n) S.side = 0; var x = s.parts[S.side], pz = s.parts.every(function(y){ return pzOk(y.p); }), k0 = kind(x.p), bs = base(x.p), fr = {2: '½ ', 3: '⅓ ', 4: '¼ '}[n] || '';
  put('.nv-hd', '<h2' + (n > 1 ? ' class="s"' : '') + '>' + s.parts.map(function(y){ return bd(fr + y.p.name); }).join(' + ') + '</h2><strong>' + eu(it.price * it.qty) + '</strong>'); qtyBtn(it); drawScene(s, o); act(it);
  var h = '', hz = '';
  if(S.need){ var fq = {2: '½', 3: '⅓', 4: '¼'}, sl = ''; for(var qi = 0; qi < S.need; qi++) sl += s.parts[qi] ? '<span class="on">' + fq[S.need] + ' ' + bd(s.parts[qi].p.name) + '</span>' : '<span' + (qi === s.parts.length ? ' class="nx"' : '') + '>' + fq[S.need] + ' ?</span>';
   h += '<div class="nv-ask"><div class="nv-sl n' + S.need + '">' + sl + '</div><b>' + L('Tocca il gusto ', 'دوس على الطعم ') + (s.parts.length + 1) + L(' di ', ' من ') + S.need + '</b><div class="nv-fq">' + [2, 3, 4].map(function(z){ return b('nv-sg', 'data-need="' + z + '"', fq[z], S.need === z); }).join('') + '<button type="button" class="nv-sg nv-no" data-half="1" aria-label="' + L('Annulla', 'إلغاء') + '">✕</button></div></div>'; }
  if(pz){ var mx = s.parts.every(function(y){ return maxi(y.p); }); hz = '<div class="nv-r3">' + ['Normale', 'Maxi', 'Baby'].map(function(z){ return '<button type="button" class="nv-sg' + (s.size === z ? ' on' : '') + '" data-size="' + z + '" aria-pressed="' + (s.size === z) + '"' + (z === 'Maxi' && !mx ? ' disabled' : '') + '>' + z + '</button>'; }).join('') + '</div>'; }
  if(S.swap != null) h += '<div class="nv-ask"><b>' + L('Tocca il gusto al posto di ', 'دوس على الطعم الجديد بدل ') + bd(s.parts[S.swap].p.name) + '</b><button type="button" class="nv-sg nv-no" data-sw="x" aria-label="' + L('Annulla', 'إلغاء') + '">✕</button></div>';
  var two = n === 2 && !S.need && S.swap == null && !S.all && pz; root.classList.toggle('two', two);
  if(two) h += '<div class="nv-2c">' + half(s, 0) + half(s, 1) + '</div>';
  if(n > 1 && !two) h += '<div class="nv-pt n' + n + '">' + s.parts.map(function(y, i){ return '<button type="button" class="' + (i === S.side ? 'on' : '') + '" data-side="' + i + '" aria-pressed="' + (i === S.side) + '">' + fr + bd(y.p.name) + (y.rem.length + y.add.length ? '<u>' + (y.rem.length + y.add.length) + '</u>' : '') + '</button>'; }).join('') + '<button type="button" class="nv-sw" data-sw="' + S.side + '">⇄ ' + L('Cambia', 'غيّره') + '</button></div>';
  if(!S.all && !two) h += sum(x);
  if(!S.all && !two && !bs.length) h += verbs(x, s);
  if(bs.length && k0 !== 'bibita' && !two){
   if(!S.all) h += '<div class="nv-lb"><span>' + L('Dentro: tocca = senza', 'جوّاها: دوسة = من غير') + '</span>' + (n > 1 ? '<span>' + L('solo ', 'بس ') + bd(fr + x.p.name) + '</span>' : '') + '</div>' + '<div class="nv-ch">' + bs.filter(function(y){ return !(k0 === 'menu' && (/^bibita$/i.test(y) || nz(x.p.name) === 'menu ' + nz(y))); }).map(function(y){ var nn = nz(y); return chip(y, !x.rem.some(function(r){ return nz(r) === nn; }), 'data-in', false); }).join('') + '</div>';
   var ex = exs(x, S.all); h += '<div class="nv-lb"><span>' + L('Extra: tocca = aggiungi', 'زيادة: دوسة = ضيف') + '</span>' + (S.all ? '<button type="button" class="nv-lk" data-all="0">' + L('Chiudi', 'اقفل') + '</button>' : '') + '</div><div class="nv-ch' + (S.all ? ' all' : '') + '">' + ex.map(function(y){ var nn = nz(y); return chip(y, x.add.some(function(r){ return nz(r) === nn; }), 'data-ex', true); }).join('') + (S.all ? '' : '<button type="button" class="nv-c m" data-all="1"><span>' + L('Tutti…', 'الكل…') + '</span></button><button type="button" class="nv-c m nv-pn" data-nota="1"><span>' + L('Nota', 'ملاحظة') + '</span></button>') + '</div>';
  }
  if(!S.all && !two && bs.length) h += verbs(x, s);
  if(!S.all && (pz || k0 === 'calzone')) h += '<div class="nv-r3">' + DG.map(function(d){ return b('nv-sg', 'data-dg="' + d[0] + '"', {i: 'Integrale', g: 'Senza glutine', l: 'Senza lattosio'}[d[0]], s.parts[0].add.some(function(y){ return d[1].test(y); })); }).join('') + '</div>';
  h += S.note ? '<label class="nv-nt"><input data-note="1" maxlength="90" placeholder="' + L('Nota per la cucina', 'ملاحظة للمطبخ') + '" value="' + esc(s.note) + '"></label>' : '<button type="button" class="nv-lk nb" data-nota="1">' + (s.note ? '✎ ' + esc(s.note) : L('+ Nota', '+ ملاحظة')) + '</button>';
  put('.nv-sz', hz); put('.nv-opt', h); var tw = k0 === 'panino' ? twin(x.p) : null, isM = k0 === 'menu' ? twin(x.p, true) : null, meat = bs.some(function(y){ return /carne|kebab|falafel|pollo/i.test(y); }), M = Number(window.bpMenuPrice || 3), g = '';
  if(pz && round(x.p)) g += b('nv-b h', 'data-half="1"', n > 1 ? '½ ✕<span class="l"> ' + L('Togli metà', 'شيل النص') + '</span>' : '½<span class="l"> ' + L('Metà e metà', 'نص ونص') + '</span>', n > 1 || S.need); else if(meat && k0 !== 'pizza') g += b('nv-b h', 'data-solo="1"', L('Solo carne', 'لحمة بس'));
  if(pz) g += '<button type="button" class="nv-b m' + (s.menu ? ' on' : '') + '" data-menu="1"' + (s.size !== 'Normale' ? ' disabled' : '') + '>' + (s.menu ? 'Menu ✓' : '<span class="l">' + L('Fai ', 'خليها ') + '</span>Menu<span class="l"> +' + String(M).replace('.', ',') + ' €</span>') + '</button>'; else if(tw) g += b('nv-b m', 'data-menu="t"', L('Fai Menu', 'خليها Menu') + ' ' + eu(tw.price_normal)); else if(isM) g += b('nv-b m', 'data-menu="b"', 'Menu ✓', true);
  put('.nv-big', g);
  /* b38.445: la bibita del menu, un tocco per cambiarla */
  var dl = !S.need && window.bpMenuLike && bpMenuLike(it), di = dl ? bpDrinkInfo(it.drink) : null;
  put('.nv-dk', dl ? '<button type="button" class="nv-dkb' + (it.drink && it.drink !== 'Coca' ? ' ch' : '') + '" data-dk="1">' + (di.src ? '<img alt="" src="' + esc(di.src) + '">' : '<u>🥤</u>') + '<b>' + bd(di.v) + '</b><i>' + L('Cambia', 'كامبيا') + '</i></button>' : '');
  sheet(S.pend ? null : s);
 }
 function act(it){ var pk = S.need || S.swap != null, t = eu(it.price * it.qty); put('.nv-act', pk ? '' : S.or ? '<button type="button" class="no" data-act="no">↩ ' + L('Com’era', 'زي ما كان') + '</button><button type="button" class="dl" data-act="del" aria-label="' + L('Togli dall’ordine', 'شيله من الأوردر') + '">🗑</button><button type="button" class="go" data-act="ok"><span>✓ ' + L('Salva', 'احفظ') + '</span><b>' + t + '</b></button>' : '<button type="button" class="no" data-act="no">✕ ' + L('Annulla', 'إلغاء') + '</button><button type="button" class="go" data-act="ok"><span>✓ ' + L('Aggiungi', 'ضيف') + '</span><b>' + t + '</b></button>'); }
 function unH(){ var u = undoOk(); return u ? '<button type="button" class="nv-un" data-act="undo"><span>' + u.m + bd(u.n) + '</span><b>↶ ' + (u.st ? L('Riprendi', 'رجّعه') : L('Annulla', 'تراجع')) + '</b></button>' : ''; }
 /* تابلت: مفيش صنف مفتوح = الأكتر طلبًا بدل لوحة فاضية */
 function homeV(){ if(!wide() || S.dr) return put('.nv-hm', ''); put('.nv-hm', unH() + '<small>⭐ ' + L('I più richiesti', 'الأكتر طلبًا') + '</small><div>' + top().filter(function(p){ return !off(p); }).slice(0, 8).map(function(p){ return tile(p, {}, false); }).join('') + '</div>'); }
 function qtyBtn(it){ put('.nv-q3', '<button type="button" data-q="-1"' + (it.qty > 1 ? '' : ' disabled') + ' aria-label="' + L('Uno in meno', 'شيل واحدة') + '">−</button><b>' + it.qty + '</b><button type="button" data-q="1" aria-label="' + L('Uno in più', 'زوّد واحدة') + '">+</button>'); }
 /* الصورة بتطير للسلة */
 function fly(a, src, nm){
  var c = wide() ? id('cart') : $1('.nv-cart'), z = c && c.getBoundingClientRect(), land = function(){ if(wide() || !c) return; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); };
  if(!src || !a || !a.width || !z || !z.width || low() || !D.body.animate) return land();
  var f = D.createElement('img'), w = 104, x0 = a.left + a.width / 2 - w / 2, y0 = a.top + a.height / 2 - w / 2, x1 = z.left + z.width / 2 - w / 2, y1 = z.top + Math.min(z.height, 120) / 2 - w / 2; f.src = src; f.alt = ''; f.className = 'nv-fly no-print'; f.style.cssText = 'left:0;top:0;width:' + w + 'px;height:' + w + 'px'; D.body.appendChild(f);
  var an = f.animate([{transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(1.1)', opacity: 1}, {transform: 'translate(' + ((x0 + x1) / 2) + 'px,' + (Math.min(y0, y1) - 46) + 'px) scale(.85)', opacity: 1, offset: .45}, {transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(.2)', opacity: .5}], {duration: 380, easing: 'cubic-bezier(.45,.05,.55,1)'}); an.onfinish = function(){ f.remove(); land(); }; setTimeout(function(){ f.remove(); }, 900);
 }
 function bar(){ var n = 0; cart.forEach(function(v){ n += Number(v.qty || 0); }); var t = 0; try{ t = cart.size ? getGrandTotal() : 0; }catch(e){} put('.nv-cart', '<span><i class="nv-bk">🛒 </i><i class="nv-lo">' + L('Ordine', 'الأوردر') + ' · </i>' + n + '<i class="nv-lo"> ' + L('pz', 'قطعة') + '</i></span><b>' + eu(t) + '</b>'); $1('.nv-cart').disabled = !n; var h = wide() ? '' : unH(); put('.nv-ub', h); root.classList.toggle('nil', !n && !h);
  /* b38.498: السلة الفاضية ليها زرار صغير (تكتب الزبون الأول)، وأول ما تضيف بيرجع الشريط الكبير */
  var z = $1('.nv-c0'); if(!z){ z = D.createElement('button'); z.type = 'button'; z.className = 'nv-c0'; z.setAttribute('data-act', 'cart'); root.appendChild(z); } var zh = '<i>🛒</i><b>' + L('Carrello', 'السلة') + '</b>'; if(z.__h !== zh){ z.__h = zh; z.innerHTML = zh; } z.hidden = wide() || !!n || !!h; }
 function draw(o){ if(!ensure()) return; try{ root.dir = L('ltr', 'rtl'); wall(); hand(o || {}); bar(); again(); }catch(e){ try{ console.warn('[nuovo]', e); }catch(_){} } }

 /* ---------- struttura ---------- */
 var ICN = {mic: '<path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M6 11a6 6 0 0 0 12 0M12 17v4"/>', s: '<path d="M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16.500 16.500L21 21"/>', d: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>', a: '<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM18.500 16l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z"/>'};
 function sv(k){ return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">' + ICN[k] + '</svg>'; }
 function ensure(){
  var P = D.querySelector('#newTab>.grid>section.panel:first-child'); if(!P) return false; if(root && root.parentNode === P) return true;
  root = D.createElement('div'); root.id = 'bpNv'; root.setAttribute('data-noar', '1');
  root.innerHTML = '<div class="nv-w"><div class="nv-top"><label class="nv-sr">' + sv('s') + '<input class="nv-q" type="search" data-nomic="1" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + L('Cerca o scrivi: 2 mar 1 dia maxi', 'دوّر أو اكتب الأوردر…') + '"></label><button type="button" class="nv-mic" data-act="mic">' + sv('mic') + '<span>' + L('Parla', 'اتكلم') + '</span></button><button type="button" class="nv-sm" data-act="smart">' + sv('a') + '<span>Smart</span></button><button type="button" class="nv-mo" data-act="more" aria-label="' + L('Altro', 'المزيد') + '">' + sv('d') + '</button></div><div class="nv-vo" hidden></div><div class="nv-ar" hidden></div><div class="nv-re" hidden></div><div class="nv-ty" hidden></div><div class="nv-cats"></div><div class="nv-m"><div class="nv-g"></div><div class="nv-az"></div></div><div class="nv-f"></div></div><section class="nv-hand0" aria-label="' + L('In mano', 'في إيدك') + '"><div class="nv-hd"></div><div class="nv-stw"><div class="nv-stage"></div><div class="nv-q3"></div></div><div class="nv-row"><div class="nv-sz"></div><div class="nv-big"></div></div><div class="nv-dk"></div><div class="nv-opt"></div><div class="nv-act"></div><div class="nv-hm"></div><div class="nv-ub" aria-live="polite"></div><button type="button" class="nv-cart" data-act="cart"></button></section><div class="nv-pop" hidden></div><div class="nv-sht" hidden></div>';
  P.insertBefore(root, P.firstChild); root.addEventListener('click', click); root.addEventListener('input', input); root.addEventListener('keydown', function(e){ if(e.key === 'Enter' && e.target.classList.contains('nv-q')){ typed(); if(TY){ e.preventDefault(); tyAdd(); return; } var p = S.q && search(S.q)[0]; if(p) tap(p); } if(e.key === 'Enter' && e.target.dataset.note) e.target.blur(); }); root.addEventListener('focusout', function(e){ if(e.target.dataset && e.target.dataset.note){ var v = e.target.value.trim(); S.note = false; edit(function(s){ if(v && s.parts.length > 1 && v !== s.note && !s.parts.some(function(y){ return nz(v).indexOf(nz(y.p.name)) === 0; })) v = s.parts[S.side].p.name + ': ' + v; s.note = v; }); } });
  arDrag($1('.nv-g')); scene = null; return true;
 }
 function input(e){ if(e.target.classList.contains('nv-shq')){ S.shq = e.target.value.trim(); return sheet(spec(S.key)); } if(e.target.classList.contains('nv-q')){ S.q = e.target.value.trim(); S.az = ''; wall(); $1('.nv-g').scrollTop = 0; } }
 function old(i){ var e = id(i); if(e) e.click(); }
 function flip(l, x){ var n = nz(x), h = l.filter(function(y){ return nz(y) !== n; }); if(h.length === l.length) h.push(x); return h; }
 function click(e){
  var t = e.target.closest('button,.bk'); if(!t || !root.contains(t)) return; e.stopPropagation(); if(t.dataset.ty) return t.dataset.ty === 'ok' ? void tyAdd() : tySwap(Number(t.dataset.ty)); if(t.dataset.p != null && TY && TY.last && !t.closest('.nv-f') && TY.last.alts.some(function(x){ return String(x.id) === t.dataset.p; })) return tySwap(TY.rows.indexOf(TY.last), t.dataset.p); if(t.dataset.p != null && !AR && !S.need && S.swap == null && (e.target.closest('[data-qa]') || t.closest('.nv-f') || /^(bibita|altro)$/.test(kind(byId(t.dataset.p) || {})))) return quick(byId(t.dataset.p), t); var d = t.dataset, sd = t.closest('[data-sd]'); if(sd){ S.side = Number(sd.dataset.sd); }
  if(d.pz && localStorage.getItem('bp_nv_old') === '1'){ var hf = t.closest('.nv-hf'); if(hf) S.side = Number(hf.dataset.sd) || 0; return classic(); }
  if(d.cg){ var gdc = $1('.nv-sht .gd'), hc = gdc && gdc.querySelector('[data-ch="' + d.cg + '"]'); buzz(8); J9 = Date.now() + 900; mark9(Number(d.cg)); if(hc) gdc.scrollTo({top: gdc.scrollTop + hc.getBoundingClientRect().top - gdc.getBoundingClientRect().top - 4, behavior: low() ? 'auto' : 'smooth'}); return; }
  if(d.tq != null) return optTap(d.tq); if(d.free) return freeAdd(); if(d.shf){ S.shf = !S.shf; S.shq = ''; var q9 = $1('.nv-shq'); q9.value = ''; buzz(8); hand({}); if(S.shf) q9.focus(); return; }
  if(d.vb && !$1('.nv-sht').hidden){ buzz(8); S.sh = d.vb; return hand({}); }
  if(d.vb){ var hf9 = t.closest('.nv-hf'); if(hf9) S.side = Number(hf9.dataset.sd) || 0; buzz(10); S.sh = d.vb; S.shf = false; S.shq = ''; S.note = false; var qi0 = $1('.nv-shq'); if(qi0) qi0.value = ''; hand({}); var gd = $1('.nv-sht .gd'); if(gd) gd.scrollTop = 0; return; }
  if(d.shx){ buzz(8); S.sh = ''; return hand({}); }
  if(d.ti != null) return shTap(d.ti);
  if(d.un) return edit(function(s){ var x = s.parts[S.side]; if(d.un === 'r') x.rem = dropN(x.rem, d.v); else x.add = dropN(x.add, d.v); });
  if(d.re){ if(d.re === 'add') return reAdd(); if(d.re === 'undo') return reUndo(); if(RE.o) RE.hide[RE.o.id] = 1; buzz(6); return again(); }
  if(d.ar) return arClick(d.ar);
  if(AR && d.p != null){ if(Date.now() - (AR.skip || 0) < 400) return; AR.sel = AR.sel === d.p ? '' : d.p; buzz(8); return wall(); }
  if(d.p != null) return tap(byId(d.p));
  if(d.c != null){ if(AR){ if(d.c === '*') return; arSave(); AR = {cat: d.c, l: arList(d.c), sel: ''}; }
   S.cat = d.c; S.az = ''; clearQ(); S.q = ''; buzz(6); wall(); $1('.nv-g').scrollTop = 0; return; }
  if(d.az){ S.az = S.az === d.az ? '' : d.az; buzz(6); wall(); $1('.nv-g').scrollTop = 0; return; }
  if(d.q){ var it = ln(S.key); if(!it) return; buzz(8); it.qty = Math.max(1, Math.min(99, it.qty + Number(d.q))); S.ch = 1; return draw({still: true}); }
  if(d.side){ S.side = Number(d.side); buzz(6); return hand({}); }
  if(d.sw){ S.swap = d.sw === 'x' ? null : Number(d.sw); S.need = 0; S.pend = null; buzz(8); if(S.swap != null){ if(!S.cat || !/pizz/i.test(S.cat)) S.cat = cats().filter(function(c){ return /pizz/i.test(c); })[0] || S.cat; clearQ(); S.q = ''; } return draw({still: true}); }
  if(d.size) return edit(function(s){ s.size = d.size; if(d.size !== 'Normale') s.menu = false; });
  if(d.dg) return edit(function(s){ var g = DG.filter(function(x){ return x[0] === d.dg; })[0], on = s.parts[0].add.some(function(y){ return g[1].test(y); }); s.parts.forEach(function(x){ x.add = x.add.filter(function(y){ return !g[1].test(y) && !(!on && d.dg !== 'l' && (DG[0][1].test(y) || DG[1][1].test(y))); }); if(!on) x.add.push(dgName(g)); }); });
  if(d['in'] != null) return edit(function(s){ var x = s.parts[S.side]; x.rem = flip(x.rem, d['in']); });
  if(d.ex != null) return edit(function(s){ var x = s.parts[S.side], n = x.add.length; x.add = flip(x.add, d.ex); if(x.add.length > n) learn(d.ex); });
  if(d.all){ S.all = d.all === '1'; return hand({}); }
  if(d.need){ S.need = Number(d.need); if(S.pend && S.pend.parts.length >= S.need) S.pend.parts.length = S.need - 1; return hand({}); }
  if(d.half){ if(S.need){ S.need = 0; S.pend = null; return draw({}); } var s0 = spec(S.key); if(s0 && s0.parts.length > 1) return edit(function(s){ s.parts = [s.parts[S.side]]; S.side = 0; }, {still: true}); S.need = 2; S.pend = null; if(!S.cat || !/pizz/i.test(S.cat)){ S.cat = cats().filter(function(c){ return /pizz/i.test(c); })[0] || S.cat; } clearQ(); S.q = ''; return draw({}); }
  if(d.solo) return edit(function(s){ var x = s.parts[0]; x.rem = base(x.p).filter(function(y){ return !/carne|kebab|falafel|pollo|burger/i.test(y) && !(kind(x.p) === 'menu' && /^(bibita|patatine)$/i.test(y)); }); });
  if(d.menu) return edit(function(s){ var x = s.parts[0]; if(d.menu === '1'){ s.menu = !s.menu; return; } var q = twin(x.p, d.menu === 'b'); if(!q) return false; x.p = q; var B = base(q).map(nz); x.rem = x.rem.filter(function(y){ return !B.length || B.indexOf(nz(y)) >= 0; }); }, {still: true});
  if(d.dk){ var dt = ln(S.key); if(!dt || !window.bpDrinkPick) return; return bpDrinkPick(dt.drink || 'Coca', function(v){ buzz(12); edit(function(s){ s.drink = v; }, {still: true}); }, {qty: 1, name: (dt.menu ? 'Menu ' : '') + dt.name}); }
  if(d.nota){ S.note = true; hand({}); var i = $1('[data-note]'); if(i) i.focus(); return; }
  if(d.old){ pop(false); return old(d.old); }
  if(d.act === 'ok') return save(); if(d.act === 'no') return cancel(); if(d.act === 'del') return del(); if(d.act === 'undo') return undo();
  if(d.act === 'mic'){ buzz(12); return old('bpmMic'); } if(d.act === 'smart') return old('p64Voice'); if(d.act === 'cart') return old('p64CartBar'); 
  if(d.ur){ pop(false); var ub = D.querySelector('#bpUR [data-' + d.ur + ']'); if(ub) ub.click(); return; }
  if(d.act === 'prods'){ pop(false); return arOpen(); }
  if(d.act === 'cats'){ pop(false); return catSheet(); }
  if(d.act === 'more') return pop($1('.nv-pop').hidden); if(d.act === 'x') return pop(false);
 }
 /* b38.444: annulla/sospendi stanno dentro «…» (la linguetta laterale copriva i tasti) */
 function held(){ var i = D.querySelector('#bpUR [data-l] i'), b = i && i.parentNode; return b && b.style.display !== 'none' ? parseInt(i.textContent, 10) || 0 : 0; }
 /* b38.450: categorie: trascina per l'ordine, occhio per nascondere; vale su tutti i dispositivi (bp36 cfg) */
 function catSheet(){
  var A = window.bpLayoutApi; if(!A || !A.cats) return; if(!A.can()){ try{ bpFlash(L('Solo il responsabile può farlo', 'المدير بس اللي يقدر يغيّرها'), true); }catch(e){} return; }
  var l = A.cats(), w = D.createElement('div'), box, y0 = 0, dr = null; w.id = 'nvCat'; w.className = 'no-print'; w.setAttribute('data-noar', '1'); w.dir = L('ltr', 'rtl');
  function shut(){ w.remove(); }
  function save(){ if(A.setCats(l)){ buzz(10); S.az = ''; last = ''; draw({still: true}); } }
  function rows(){ box.innerHTML = l.map(function(c, i){ return '<div class="r' + (c.off ? ' off' : '') + '" data-i="' + i + '"><span class="g" aria-hidden="true">⠿</span><b>' + bd(window.bpCN ? bpCN(c.n) : c.n) + '<small>' + (c.off ? L('nascosta', 'مخفي') : c.q + ' ' + L('prodotti', 'صنف')) + '</small></b><button type="button" data-m="-1"' + (i ? '' : ' disabled') + ' aria-label="' + L('Su', 'لفوق') + '">↑</button><button type="button" data-m="1"' + (i < l.length - 1 ? '' : ' disabled') + ' aria-label="' + L('Giù', 'لتحت') + '">↓</button><button type="button" class="e" data-e="1" aria-pressed="' + !c.off + '" aria-label="' + L('Mostra o nascondi', 'اظهر أو اخفي') + '">' + (c.off ? '🚫' : '👁️') + '</button></div>'; }).join(''); }
  w.innerHTML = '<div class="s"><div class="h"><b>' + L('Categorie', 'الأقسام') + '</b><button type="button" data-ok="1">✓ ' + L('Fatto', 'تمام') + '</button></div><p>' + L('Trascina per cambiare l’ordine. L’occhio nasconde.', 'اسحب عشان ترتّب، والعين بتخفي وتظهر.') + '</p><div class="l"></div><button type="button" class="z" data-z="1">↺ ' + L('Ordine originale', 'الترتيب الأصلي') + '</button></div>';
  box = w.querySelector('.l'); rows(); D.body.appendChild(w);
  w.addEventListener('click', function(e){ var t = e.target.closest('button'), r = e.target.closest('.r'), i = r && Number(r.dataset.i), x; e.stopPropagation(); if(e.target === w || t && t.dataset.ok) return shut(); if(!t) return;
   if(t.dataset.z){ if(A.resetCats()){ l = A.cats(); rows(); last = ''; draw({still: true}); } return; }
   if(t.dataset.e){ if(!l[i].off && l.filter(function(c){ return !c.off; }).length < 2) return; l[i].off = !l[i].off; rows(); return save(); }
   if(t.dataset.m){ x = l.splice(i, 1)[0]; l.splice(i + Number(t.dataset.m), 0, x); rows(); save(); } });
  box.addEventListener('pointerdown', function(e){ var g = e.target.closest('.g'); if(!g) return; dr = g.parentNode; y0 = e.clientY; e.preventDefault(); try{ box.setPointerCapture(e.pointerId); }catch(x){} dr.classList.add('mv'); buzz(12); });
  box.addEventListener('pointermove', function(e){ if(!dr) return; var h = dr.offsetHeight + 6, i = Number(dr.dataset.i), d = Math.round((e.clientY - y0) / h), j = Math.max(0, Math.min(l.length - 1, i + d));
   if(j !== i){ var x = l.splice(i, 1)[0]; l.splice(j, 0, x); rows(); dr = box.children[j]; dr.classList.add('mv'); y0 += (j - i) * h; buzz(6); } dr.style.transform = 'translateY(' + (e.clientY - y0) + 'px)';
   var b = box.getBoundingClientRect(); if(e.clientY > b.bottom - 40) box.scrollTop += 8, y0 -= 8; else if(e.clientY < b.top + 40 && box.scrollTop > 0) box.scrollTop -= 8, y0 += 8; });
  function up(){ if(!dr) return; dr = null; rows(); save(); } box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
 }
 function pop(on){ var p = $1('.nv-pop'); p.hidden = !on; if(!on) return; var A = [['bpIngBtn', 'Esauriti', 'الخلصان'], ['bpmLogBtn', 'Chiamate', 'المكالمات'], ['bpQlBtn', 'Ordine veloce', 'أوردر سريع'], ['bpmPbBtn', 'Dopo forno', 'بعد الفرن'], ['bpmPreFoBtn', 'Prima forno', 'قبل الفرن'], ['bpmLang', 'Lingua voce', 'لغة الصوت'], ['bpCtr', 'Modo cliente', 'وضع الزبون'], ['bpVsBtn', 'Opzioni voce', 'خيارات الصوت']]; var U = D.getElementById('bpUR'), ur = U ? [['u', '↶ ' + L('Annulla', 'تراجع')], ['r', '↷ ' + L('Rifai', 'إعادة')], ['h', '⏸ ' + L('Sospendi', 'علّق الأوردر')], ['l', '📋 ' + L('Sospesi', 'المعلّقة') + ' ' + (held() || '')]].filter(function(a){ var b = U.querySelector('[data-' + a[0] + ']'); return b && !b.disabled && (a[0] !== 'l' || held()); }).map(function(a){ return '<button type="button" class="u" data-ur="' + a[0] + '">' + a[1] + '</button>'; }).join('') : '';
  p.innerHTML = ur + '<button type="button" data-act="cats">' + L('Ordina categorie', 'ترتيب الأقسام') + '</button><button type="button" data-act="prods">' + L('Ordina prodotti e grandezza', 'ترتيب الأصناف والحجم') + '</button>' + A.filter(function(a){ return id(a[0]); }).map(function(a){ return '<button type="button" data-old="' + a[0] + '">' + L(a[1], a[2]) + '</button>'; }).join('') + '<button type="button" class="x" data-act="x">' + L('Chiudi', 'اقفل') + '</button>'; }
 D.addEventListener('click', function(e){ var p = root && $1('.nv-pop'); if(p && !p.hidden && !root.contains(e.target)) p.hidden = true; }, true);

 /* ---------- voce: il microfono e' quello di sempre, qui si vede il testo ---------- */
 var vt = 0; function voice(){ var m = id('bpmMic'), on = !!m && m.classList.contains('on'), q = id('bpmQ'), v = $1('.nv-vo'); if(!v) return; var b0 = $1('.nv-mic'); if(b0.classList.contains('on') !== on) b0.classList.toggle('on', on); if(on){ var tx = (q && q.value || '').trim(), h = '<i></i><i></i><i></i><i></i><i></i><b>' + (tx ? esc(tx) : L('Ti ascolto…', 'سامعك…')) + '</b>'; if(v.__h !== h){ if(v.querySelector('b') && v.__h) v.querySelector('b').textContent = tx || L('Ti ascolto…', 'سامعك…'); else v.innerHTML = h; v.__h = h; } } else v.__h = ''; if(v.hidden === on) v.hidden = !on; }

 /* ---------- agganci ---------- */
 function vis(){ var t = id('newTab'); return !!t && !t.classList.contains('hidden') && !!root && root.getClientRects().length > 0; }
 function stamp(){ var o = ''; try{ o = (allMenu || []).length + '|' + (allMenu || []).map(function(p){ return p.id + (p.active === false ? 'x' : '') + p.price_normal + (off(p) ? 'o' : '') + p.name; }).join(); }catch(e){} return o + L('i', 'a') + wide() + (window.__salaOnly ? 's' : '') + (window.bpSala && bpSala.mode() ? JSON.stringify((bpSala.now() || {}).m) + ((bpSala.cfg().modes || []).length) : ''); }
 var last = '', cs = '';
 function csig(){ var o = ''; cart.forEach(function(v, k){ o += ';' + k + '|' + v.qty + v.price + (v.menu ? 'm' : '') + ';'; }); return o; }
 function guard(e){ e.stopPropagation(); e.preventDefault(); buzz([40, 40, 40]); var a = $1('.nv-act'); if(a){ a.classList.remove('sk'); void a.offsetWidth; a.classList.add('sk'); } try{ bpFlash(S.or ? L('Prima salva o annulla la modifica', 'احفظ التعديل الأول أو الغيه') : L('Prima aggiungi o annulla «' + S.dr.it.name + '»', '«' + S.dr.it.name + '» لسه ما اتضافش: ضيفه أو الغيه'), true); }catch(x){} return true; }
 function start(){
  if(!D.querySelector('#newTab>.grid>section.panel:first-child') || typeof cart === 'undefined' || !D.getElementById('bpMenu')) return setTimeout(start, 120);
  H.classList.add('bp-nv');
  bpCartAfter(function(){ if(busy){ cs = csig(); return; } if(S.dr && S.or && !cart.has(S.or)) shut(); cs = csig(); setTimeout(function(){ if(root) draw({still: true}); }, 0); });
  setInterval(function(){ if(!vis()) return; voice(); if(++vt % 5) return; try{ again(); }catch(e){} var mo = root && $1('.nv-mo'), hn = String(held() || ''); if(mo && (mo.getAttribute('data-n') || '') !== hn) mo.setAttribute('data-n', hn); var s = stamp(); if(s !== last && !AR){ last = s; KN.t = 0; FC.t = 0; if(root && root.dir !== L('ltr', 'rtl')){ root.remove(); root = null; } draw({still: true}); } }, 200);
  /* tenere premuta una categoria = ordina / nascondi */
  var lp = 0; D.addEventListener('pointerdown', function(e){ clearTimeout(lp); if(!e.target.closest || !e.target.closest('#bpNv .nv-cats button')) return; lp = setTimeout(function(){ buzz(25); catSheet(); }, 600); }, {passive: true}); ['pointerup', 'pointercancel', 'pointermove'].forEach(function(n){ D.addEventListener(n, function(e){ if(n !== 'pointermove' || Math.abs(e.movementX || 0) > 4) clearTimeout(lp); }, {passive: true}); });
  D.addEventListener('contextmenu', function(e){ if(e.target.closest && e.target.closest('#bpNv .nv-cats')) e.preventDefault(); });
  addEventListener('resize', function(){ setTimeout(function(){ last = ''; draw({still: true}); }, 80); });
  /* toccare una riga del carrello = la riprende «in mano» com'era (b38.450: anche dal telefono e dalle pizze a piu' gusti) */
  window.addEventListener('click', function(e){
   var r = e.target.closest && e.target.closest('#cart .cx-row'); if(!r || !r.__k || e.target.closest('button,input,select,.qty') || !cart.has(r.__k) || e.target.closest('img,.cx-ph,[data-cx]')) return;
   if(!wide() && !e.target.closest('.cx-a')) return; if(S.dr && S.ch) { if(guard(e)) return; } if(!spec(r.__k)) return;
   e.stopPropagation(); e.preventDefault(); openRow(r.__k); buzz(8);
   if(!wide()){ S.ret = 1; if(H.classList.contains('p64-ticket') || D.body.classList.contains('p64-ticket')) old('p64Back'); setTimeout(function(){ draw({still: true}); }, 60); }
   draw({still: true});
  }, true);
  /* صنف مفتوح وما اتضافش: الحفظ وتبديل الأوردر يستنوا، عشان ما يتنسيش */
  window.addEventListener('click', function(e){ if(!S.dr || !vis() || !e.isTrusted || !e.target.closest || !e.target.closest('[data-cx="save"],[data-cx="print"],#saveOrder,#savePrintOrderBtn,#bpPar .par-t,#bpPar .par-add')) return; guard(e); }, true);
  window.__bpBack && window.__bpBack.push(function(){ if(!vis() || !S.dr || S.sh || AR || D.getElementById('nvCat')) return false; if(S.need || S.swap != null){ S.need = 0; S.pend = null; S.swap = null; buzz(8); draw({still: true}); } else cancel(); return true; });
  window.__bpBack && window.__bpBack.push(function(){ if(!vis() || !(S.sh || AR || D.getElementById('nvCat'))) return false; if(AR && !S.sh && !D.getElementById('nvCat')){ arClose(); try{ history.pushState({rd: 1}, ''); }catch(e){} return true; } if(D.getElementById('nvCat')) D.getElementById('nvCat').remove(); else { S.sh = ''; hand({}); } try{ history.pushState({rd: 1}, ''); }catch(e){} return true; });
  /* il foglio si chiude trascinandolo giù */
  var sY = null; D.addEventListener('touchstart', function(e){ var t = e.target; sY = t.closest && t.closest('#bpNv .nv-sht .bx') && (!t.closest('.gd') || $1('.nv-sht .gd').scrollTop <= 0) ? e.touches[0].clientY : null; }, {passive: true}); D.addEventListener('touchend', function(e){ if(sY != null && e.changedTouches[0].clientY - sY > 90){ S.sh = ''; hand({}); } sY = null; }, {passive: true});
  draw({still: true}); setTimeout(function(){ ['pasta.jpg', 'salsa.webp', 'mozz.webp', 'crosta.webp', 'macchia.webp', 'mano.webp', 'mestolo.webp', 'pezzi.webp', 'ingr.webp', 'bianca.webp', 'crostab.webp'].forEach(function(f){ var i = new Image(); i.src = 'img/nv/' + f; if(i.decode) i.decode().catch(function(){}); }); }, 1500);
 }
 window.bpNuovo = {icon: icon, state: S, spec: spec, draw: draw, tap: tap, save: save, cancel: cancel, undo: undo};
 start();
})();
