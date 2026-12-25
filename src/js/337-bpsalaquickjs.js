
/* ===== b38.96 · cassa rapida della sala + «modi» salvati (menu, prezzi, TV). Dati condivisi in bp_sala_counter.cfg ===== */
(function(){
 'use strict';
 var DEF = [{id: 'we', n: 'Weekend'}, {id: 'nb', n: 'Notte Bianca'}, {id: 'sc', n: 'Uscita scuole'}];
 function S(){ return window.bpSala; }
 function L(a, b){ return S().L(a, b); }
 function modes(){
  var c = S().cfg(), m = Array.isArray(c.modes) && c.modes.length ? c.modes : DEF;
  return JSON.parse(JSON.stringify(m)).map(function(x){ x.items = x.items || []; x.pr = x.pr || {}; x.tv = x.tv || {menu: 1, fun: 1}; return x; });
 }
 function active(){ var m = modes(), id = S().cfg().active; return m.filter(function(x){ return x.id === id; })[0] || m[0]; }
 function menu(){ return (allMenu || []).filter(function(p){ return p.active !== false; }); }
 var css = document.createElement('style');
 css.textContent = '.bpsq{position:fixed;inset:0;z-index:100000;background:#f6f4ef;color:#1f2328;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}'
  + '.bpsq button{border:0;border-radius:12px;font-weight:900;cursor:pointer;background:#eaecf0;color:#1f2328;font-size:15px;padding:10px 12px}'
  + '.bpsq .g{background:#067647;color:#fff}.bpsq .b{background:#175cd3;color:#fff}.bpsq .o{background:#e8590c;color:#fff}'
  + '.bpsq-h,.bpsq-r{display:flex;gap:6px;overflow-x:auto;padding:8px;flex:none;align-items:center}.bpsq-r button,.bpsq-h button{white-space:nowrap;flex:none}'
  + '.bpsq-f{flex:none;background:#fff;border-top:2px solid #e4e7ec;padding:6px 8px calc(8px + env(safe-area-inset-bottom))}.bpsq-c{max-height:84px;overflow:auto;display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px}'
  + '#bpSalaBar{flex:0 0 auto;background:#fff4ed;border:2px solid #e8590c;border-radius:16px;padding:6px;margin-top:6px;color:#1f2328}'
  + '#bpSalaBar.fx{position:fixed;left:6px;right:6px;bottom:calc(70px + env(safe-area-inset-bottom));z-index:8000;max-width:560px;margin:0 auto}'
  + '#bpSalaBar.mn{background:none;border:0;padding:0;align-self:flex-start}#bpSalaBar.fx.mn{right:auto}#bpSalaBar.mn button{min-height:36px;font-size:13px}'
  + '#bpSalaBar .r{display:flex;gap:6px}#bpSalaBar .r+.r{margin-top:6px}'
  + '#bpSalaBar button,#bpSalaBar select{border:0;border-radius:10px;font-weight:900;font-size:14px;min-height:40px;padding:0 10px;background:#fff;color:#1f2328;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  + '#bpSalaBar select{flex:1;min-width:0}#bpSalaBar .p button{flex:1;min-height:48px;font-size:16px}'
  + '#bpSalaBar .g{background:#067647;color:#fff}#bpSalaBar .b{background:#175cd3;color:#fff}#bpSalaBar .o{background:#e8590c;color:#fff}'
  /* sul telefono la pagina scorre e «Ordine ›» resta incollato in basso: la barra sta sopra di lui */
  + '@media (orientation:portrait) and (max-width:899px),(orientation:landscape) and (max-height:560px) and (max-width:899px) and (max-device-height:599px),(orientation:landscape) and (max-height:560px) and (max-width:899px) and (max-device-width:599px){html.pos64:not(.p64-ticket) body #bpSalaBar:not(.fx){position:sticky!important;bottom:58px;z-index:7;margin-left:14px}}'
  + '.bpsq-l{flex:1;overflow:auto;padding:8px}.bpsq-l label{display:flex;gap:8px;align-items:center;background:#fff;border-radius:10px;padding:8px;margin-bottom:5px;font-weight:700}.bpsq-l label span{flex:1}'
  + '.bpsq-l input[type=checkbox]{width:22px;height:22px}.bpsq-l input[type=number]{width:76px;padding:7px;border:1px solid #d0d5dd;border-radius:8px;font-size:15px}.bpsq-l input[type=text]{width:100%;box-sizing:border-box;padding:10px;border:1px solid #d0d5dd;border-radius:10px;font-size:16px;margin-bottom:6px}';
 document.head.appendChild(css);

 /* ================= CASSA RAPIDA: la schermata d'ordine di sempre + una barra per tavolo e pagamento ================= */
 var showAll = false, saving = false;
 /* b38.118: la barra si può chiudere (scelta salvata sul dispositivo) */
 function small(){ try{ return localStorage.getItem('bp_sala_bar_min') === '1'; }catch(e){ return false; } }
 function on(){ return !!(S() && S().can() && S().mode()); }
 function editing(){ try{ return !!editingOrderId; }catch(e){ return false; } }

 /* prezzo speciale del modo: solo su articoli al prezzo di listino (non su Maxi, metà/metà, menu) */
 if(typeof bpCartBefore === 'function') bpCartBefore(function(){
  try{
   if(!on() || editing()) return;
   var md = active();
   cart.forEach(function(it){
    var sp = md.pr[it.menu_id]; if(sp == null || sp === '' || it.size !== 'Normale' || it.menu) return;
    var p = menu().filter(function(x){ return String(x.id) === String(it.menu_id); })[0];
    if(!p || Number(it.basePrice) !== Number(p.price_normal)) return;
    it.basePrice = Number(sp); it.price = Number(sp) + Number(it.extraPrice || 0);
   });
  }catch(e){ console.warn('[bpSala] prezzo', e); }
 });

 /* sulle schede del menu: mostra solo i prodotti del modo (la ricerca trova sempre tutto) e il prezzo speciale */
 function decorate(){
  var g = document.getElementById('bpmGrid'); if(!g) return;
  var live = on(), md = live ? active() : null, q = document.getElementById('bpmQ'), only = live && md.items.length && !showAll && !(q && q.value.trim()), ok = {};
  if(only) md.items.forEach(function(i){ ok[i] = 1; });
  [].forEach.call(g.querySelectorAll('.bpm-tile[data-id]'), function(t){
   var id = t.getAttribute('data-id'), d = only && !ok[id] ? 'none' : '';
   if(t.style.display !== d) t.style.display = d;
   var i = t.querySelector('.bpm-main > i'); if(!i) return;
   var sp = live ? md.pr[id] : null;
   if(sp != null && sp !== ''){ if(!i.hasAttribute('data-o')) i.setAttribute('data-o', i.textContent); var v = euro(Number(sp)); if(i.textContent !== v) i.textContent = v; }
   else if(i.hasAttribute('data-o')){ i.textContent = i.getAttribute('data-o'); i.removeAttribute('data-o'); }
  });
 }
 var watched = null;
 function watch(){ var g = document.getElementById('bpmGrid'); if(g && g !== watched){ watched = g; new MutationObserver(decorate).observe(g, {childList: true}); } }

 function tables(){ var n = 30; try{ n = Math.min(99, Number(window.TemplateConfig.get('ops.tables', 30)) || 30); }catch(e){} return n; }
 function busyTables(){ var b = {}; try{ (orders || []).forEach(function(o){ var s = normStatus(o.status); if(o.table_no && s !== 'Completato' && s !== 'Annullato') b[o.table_no] = 1; }); }catch(e){} return b; }
 function bar(){
  var w = document.getElementById('bpSalaBar'), tab = document.getElementById('newTab'), app = document.getElementById('app');
  var show = on() && !S().easy() && !editing() && tab && !tab.classList.contains('hidden') && app && !app.classList.contains('hidden')
   && !document.documentElement.classList.contains('p64-ticket') && !(el('address') && el('address').value.trim());
  if(!show){ if(w) w.remove(); return; }
  if(!w){
   w = document.createElement('div'); w.id = 'bpSalaBar'; w.setAttribute('data-noar', '1');
   w.addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    var a = b.getAttribute('data-a');
    if(a === 'min' || a === 'max'){ try{ localStorage.setItem('bp_sala_bar_min', a === 'min' ? '1' : '0'); }catch(x){} bar(); }
    else if(a === 'board') S().open();
    else if(a === 'mode') window.bpSalaModes();
    else if(a === 'all'){ showAll = !showAll; decorate(); bar(); }
    else if(b.hasAttribute('data-pay')) save(b.getAttribute('data-pay'));
   });
   w.addEventListener('change', function(e){
    var v = e.target.value;
    el('type').value = v ? 'Tavolo' : 'Asporto'; toggleAddress(); if(el('tableNo')) el('tableNo').value = v;
   });
  }
  var anchor = document.getElementById('p64CartBar'), inFlow = anchor && anchor.offsetParent;
  if(inFlow){ if(w.nextSibling !== anchor) anchor.parentNode.insertBefore(w, anchor); }
  else if(w.parentNode !== document.body) document.body.appendChild(w);
  var mn = small(), cl = (inFlow ? '' : 'fx') + (mn ? ' mn' : '');
  if(w.className !== cl) w.className = cl;
  var md = active(), cur = el('type').value === 'Tavolo' && el('tableNo') ? el('tableNo').value : '', busy = busyTables(), n = S().count();
  var key = JSON.stringify([md.n, md.items.length, showAll, cur, Object.keys(busy), n, cart.size > 0, L('i', 'a'), mn]);
  if(w.getAttribute('data-key') === key || document.activeElement && document.activeElement.parentNode && w.contains(document.activeElement) && document.activeElement.tagName === 'SELECT') return;
  w.setAttribute('data-key', key);
  if(mn){ w.innerHTML = '<button type="button" class="o" data-a="max">🎪 ' + esc(md.n) + ' ▲</button>'; return; }
  var opt = '<option value="">🛍️ ' + L('Al banco', 'على الكاشير') + '</option>';
  for(var i = 1; i <= tables(); i++) opt += '<option value="' + i + '"' + (String(cur) === String(i) ? ' selected' : '') + (busy[i] ? ' disabled' : '') + '>🍽️ ' + L('Tavolo', 'ترابيزة') + ' ' + i + (busy[i] ? ' •' : '') + '</option>';
  w.innerHTML = '<div class="r"><select aria-label="Tavolo">' + opt + '</select><button type="button" class="o" data-a="board">📣' + (n ? ' ' + n : '') + '</button><button type="button" data-a="mode">📋 ' + esc(md.n) + '</button>'
   + (md.items.length ? '<button type="button" data-a="all">' + (showAll ? '👁️ ' + L('Tutto', 'الكل') : '⭐ ' + md.items.length) + '</button>' : '') + '<button type="button" data-a="min" aria-label="Nascondi">▼</button></div>'
   + (cart.size ? '<div class="r p"><button type="button" class="g" data-pay="Contanti">💶 ' + L('Contanti', 'كاش') + '</button><button type="button" class="b" data-pay="Carta">💳 POS</button><button type="button" data-pay="dopo">⏳ ' + L('Dopo', 'بعدين') + '</button></div>' : '');
 }
 async function save(k){
  if(saving || !cart.size) return;
  var tbl = el('type').value === 'Tavolo' && el('tableNo') && el('tableNo').value.trim();
  if(k === 'dopo') k = tbl ? 'later' : 'ex';
  if(k === 'ex' && !(el('customer').value.trim().length >= 2)){ var nm = (await bpScrivi({t: L('Nome del cliente', 'اسم الزبون'), s: L('paga al ritiro', 'يدفع وقت الاستلام'), min: 2})) || ''; if(nm.length < 2) return; el('customer').value = nm; }
  saving = true;
  try{
   if(!tbl){ el('type').value = 'Asporto'; toggleAddress(); }
   if(k === 'ex' || k === 'later') el('cashGivenInput').value = String(getGrandTotal()); /* paga dopo: niente «resto» proposto */
   else el('payment').value = k;
   window.__bpSalaPay = k; window.__cfBusy = true; /* un tocco = salvato: niente schermata di conferma */
   var id = await doSaveOrder();
   if(id){ el('type').value = 'Asporto'; toggleAddress(); if(el('tableNo')) el('tableNo').value = ''; }
  } finally{ saving = false; window.__cfBusy = false; window.__bpSalaPay = null; bar(); }
 }
 window.bpSalaQuick = function(){
  if(!S().mode()){ S().say(L('Prima accendi l\'evento in 📣 Sala.', 'شغّل المناسبة الأول من 📣.')); return; }
  S().closeBoard();
  try{ switchTab('new'); }catch(e){}
  document.documentElement.classList.remove('p64-ticket');
  showAll = false; watch();
  if(active().items.length){ var all = document.querySelector('#bpmCats [data-cat="__all"]'); if(all) all.click(); }
  decorate(); bar();
 };
 /* b38.522: سعر الوضع والمنيو المختصرة في «جديد» الجديدة (406) */
 window.bpSalaPr = function(p){ try{ if(!on() || editing()) return null; var v = active().pr[p.id]; return v == null || v === '' ? null : Number(v); }catch(e){ return null; } };
 window.bpSalaShort = function(){ try{ return on() ? active().items : []; }catch(e){ return []; } };
 window.bpSalaModeList = modes;
 setInterval(function(){
  if(document.hidden || !S()) return;
  try{
   /* b38.98: fuori da «Nuovo» non si fa nessun lavoro */
   var tab = document.getElementById('newTab');
   if(!tab || tab.classList.contains('hidden')){
    var b = document.getElementById('bpSalaBar'); if(b) b.remove();
    var h = document.getElementById('allTab'), f = document.getElementById('bpSalaFab'); var k = document.getElementById('cassaTab'); if(f && ((h && !h.classList.contains('hidden')) || (k && !k.classList.contains('hidden')))) f.remove();
    return;
   }
   watch(); decorate(); bar();
   var fb = document.getElementById('bpSalaFab'), br = document.getElementById('bpSalaBar'); if(fb && br && br.offsetParent) fb.remove(); /* la barra ha già il suo 📣 */
  }catch(e){ console.warn('[bpSala] barra', e); }
 }, 700);
 if(typeof bpCartAfter === 'function') bpCartAfter(function(){ try{ if(S()) bar(); }catch(e){} });

 /* ================= MODI: scegli menu, prezzi, cosa mostra la TV ================= */
 window.bpSalaModes = function(){
  var list = modes(), cur = active().id, find = '', onlyCat = '';
  /* nell'editor la scelta è sempre esplicita: «tutto il menu» = tutte le caselle spuntate */
  function allIds(){ return menu().map(function(p){ return p.id; }); }
  list.forEach(function(x){ if(!x.items.length) x.items = allIds(); });
  var w = document.createElement('div'); w.className = 'bpsq'; w.style.zIndex = 100002; w.setAttribute('data-noar', '1'); document.body.appendChild(w);
  function M(){ return list.filter(function(x){ return x.id === cur; })[0] || list[0]; }
  function rows(){
   var md = M(), sel = {}; md.items.forEach(function(i){ sel[i] = 1; });
   var f = find.toLowerCase(), last = null, h = '';
   menu().slice().sort(function(a, b){ return String(a.category).localeCompare(String(b.category)); }).forEach(function(p){
    if(f && (p.name + ' ' + p.category).toLowerCase().indexOf(f) < 0) return;
    if(!f && onlyCat && String(p.category || '') !== onlyCat) return;
    if(p.category !== last){ last = p.category; h += '<div style="display:flex;justify-content:space-between;align-items:center;margin:8px 2px 4px"><b>' + esc(last || '—') + '</b><button data-cat="' + esc(last || '') + '">✔ / ✖ ' + L('categoria', 'القسم') + '</button></div>'; }
    h += '<label><input type="checkbox" data-i="' + esc(p.id) + '"' + (sel[p.id] ? ' checked' : '') + '><span>' + esc(p.name) + '</span><input type="number" step="0.5" min="0" inputmode="decimal" data-pr="' + esc(p.id) + '" placeholder="' + Number(p.price_normal || 0) + '" value="' + (md.pr[p.id] != null ? md.pr[p.id] : '') + '"></label>';
   });
   return h;
  }
  function chosen(md){ var s = {}; md.items.forEach(function(i){ s[i] = 1; }); return allIds().filter(function(i){ return s[i]; }).length; }
  function count(){ var c = w.querySelector('[data-count]'); if(!c) return; var n = chosen(M()), t = allIds().length; c.textContent = n === t ? L('TUTTO il menu', 'المنيو كلها') + ' (' + t + ')' : n + ' / ' + t + ' ' + L('scelti', 'مختار'); }
  function cats(){ var l = []; menu().forEach(function(p){ var c = String(p.category || ''); if(l.indexOf(c) < 0) l.push(c); }); return l.sort(); }
  function paint(){
   var md = M();
   w.innerHTML = '<div class="bpsq-h"><button data-a="close">✖</button>' + list.map(function(x){ return '<button data-m="' + esc(x.id) + '"' + (x.id === md.id ? ' class="o"' : '') + '>' + esc(x.n) + '</button>'; }).join('') + '<button data-a="new">➕</button></div>'
    + '<div class="bpsq-h" style="padding-top:0;flex-wrap:wrap"><button data-a="name">✏️ ' + L('Nome', 'الاسم') + '</button><button data-a="tvm"' + (md.tv.menu ? ' class="b"' : '') + '>📺 Menu</button><button data-a="tvz"' + (md.tv.music !== 0 ? ' class="b"' : '') + '>🎵 ' + L('Musica', 'مزيكا') + '</button><button data-a="tvi"' + (md.tv.ing !== 0 ? ' class="b"' : '') + '>🧾 ' + L('Ingredienti', 'المكونات') + '</button><button data-a="tvf"' + (md.tv.fun ? ' class="b"' : '') + '>📺 ' + L('Giochi', 'تسلية') + '</button><button data-a="del">🗑️</button></div>'
    + '<div class="bpsq-h" style="padding-top:0"><button class="g" data-a="all" style="flex:1">✔ ' + L('Tutto il menu', 'المنيو كلها') + '</button><button data-a="none" style="flex:1">✖ ' + L('Nessuno', 'شيل الكل') + '</button></div>'
    + '<div class="bpsq-h" style="padding-top:0"><button data-f=""' + (!onlyCat ? ' class="o"' : '') + '>' + L('Tutte', 'كل الأقسام') + '</button>' + cats().map(function(c){ return '<button data-f="' + esc(c) + '"' + (onlyCat === c ? ' class="o"' : '') + '>' + esc(c || '—') + '</button>'; }).join('') + '</div>'
    + '<div class="bpsq-l"><input type="text" data-find placeholder="🔎 ' + L('Cerca', 'دوّر') + '" value="' + esc(find) + '"><p style="margin:0 2px 4px;font-weight:900" data-count></p><p style="margin:0 2px 8px;font-size:12px">' + L('Spunta i prodotti del modo. Prezzo vuoto = prezzo del menu.', 'علّم أصناف الوضع. السعر الفاضي = سعر المنيو.') + '</p><div data-rows>' + rows() + '</div></div>'
    + '<div class="bpsq-f"><button class="g" data-a="save" style="width:100%;padding:15px">✅ ' + L('Salva e usa', 'احفظ واستخدم') + ' «' + esc(md.n) + '»</button></div>';
   count();
  }
  w.addEventListener('input', function(e){
   var t = e.target, md = M();
   if(t.hasAttribute('data-find')){ find = t.value; w.querySelector('[data-rows]').innerHTML = rows(); }
   else if(t.hasAttribute('data-pr')){ var id = t.getAttribute('data-pr'); if(t.value === '') delete md.pr[id]; else md.pr[id] = Number(t.value); }
   else if(t.hasAttribute('data-i')){ var i = Number(t.getAttribute('data-i')) || t.getAttribute('data-i'), at = md.items.indexOf(i); if(t.checked && at < 0) md.items.push(i); if(!t.checked && at >= 0) md.items.splice(at, 1); count(); }
  });
  w.addEventListener('click', async function(e){
   var b = e.target.closest('button'); if(!b) return;
   var a = b.getAttribute('data-a'), md = M();
   if(a === 'close'){ w.remove(); return; }
   if(b.hasAttribute('data-m')) cur = b.getAttribute('data-m');
   else if(b.hasAttribute('data-f')){ onlyCat = b.getAttribute('data-f'); find = ''; }
   else if(b.hasAttribute('data-cat')){ var c = b.getAttribute('data-cat'), ids = menu().filter(function(p){ return String(p.category || '') === c; }).map(function(p){ return p.id; });
     var every = ids.every(function(i){ return md.items.indexOf(i) >= 0; });
     ids.forEach(function(i){ var at = md.items.indexOf(i); if(every){ if(at >= 0) md.items.splice(at, 1); } else if(at < 0) md.items.push(i); }); }
   else if(a === 'new'){ var n = (await bpScrivi({t: L('Nome del modo', 'اسم الوضع'), min: 1, max: 30})) || ''; if(!n) return; cur = 'm' + Date.now().toString(36); list.push({id: cur, n: n.slice(0, 30), items: allIds(), pr: {}, tv: {menu: 1, fun: 1}}); }
   else if(a === 'name'){ var nn = (await bpScrivi({t: L('Nome del modo', 'اسم الوضع'), v: md.n, min: 1, max: 30})) || ''; if(nn) md.n = nn.slice(0, 30); }
   else if(a === 'all') md.items = allIds();
   else if(a === 'none') md.items = [];
   else if(a === 'tvm') md.tv.menu = md.tv.menu ? 0 : 1;
   else if(a === 'tvf') md.tv.fun = md.tv.fun ? 0 : 1;
   else if(a === 'tvz') md.tv.music = md.tv.music === 0 ? 1 : 0;
   else if(a === 'tvi') md.tv.ing = md.tv.ing === 0 ? 1 : 0;
   else if(a === 'del'){ if(list.length < 2 || !confirm(L('Eliminare il modo', 'تمسح الوضع') + ' «' + md.n + '»?')) return; list.splice(list.indexOf(md), 1); cur = list[0].id; }
   else if(a === 'save'){
    if(!chosen(md)){ S().say(L('Scegli almeno un prodotto, oppure «Tutto il menu».', 'اختار صنف واحد على الأقل، أو «المنيو كلها».')); return; }
    /* tutto spuntato = lista vuota: così i prodotti nuovi entrano da soli */
    var out = list.map(function(x){ var n = chosen(x); return Object.assign({}, x, {items: !n || n === allIds().length ? [] : x.items}); });
    try{ await S().setCfg({modes: out, active: md.id}); }catch(x){ S().say('Errore: ' + (x.message || x)); return; }
    w.remove(); showAll = false; try{ renderCart(); decorate(); bar(); }catch(x){} return;
   } else return;
   var sc = w.querySelector('.bpsq-l'), y = sc ? sc.scrollTop : 0, hx = [].map.call(w.querySelectorAll('.bpsq-h'), function(h){ return h.scrollLeft; }); paint(); w.querySelector('.bpsq-l').scrollTop = b.hasAttribute('data-cat') ? y : 0;
   [].forEach.call(w.querySelectorAll('.bpsq-h'), function(h, i){ h.scrollLeft = hx[i] || 0; });
  });
  paint();
 };
})();
