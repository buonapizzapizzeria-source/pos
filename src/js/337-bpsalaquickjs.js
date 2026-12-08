
/* ===== b38.95 · cassa rapida della sala + «modi» salvati (menu, prezzi, TV). Dati condivisi in bp_sala_counter.cfg ===== */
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
 function priceOf(md, p){ var v = md.pr[p.id]; return v != null && v !== '' ? Number(v) : Number(p.price_normal || 0); }
 function photo(p){ var n = String(p.name || '').toLowerCase().replace(/\s+/g, ' ').trim(); return (window.BP_PHOTOS && window.BP_PHOTOS[n]) || p.image_url || ''; }
 var photosAsked = false;
 function loadPhotos(cb){
  if(window.BP_PHOTOS || photosAsked) return;
  photosAsked = true; var s = document.createElement('script'); s.src = 'img/foto-menu.js?v=b38.83'; s.onload = cb; s.onerror = function(){ photosAsked = false; }; document.head.appendChild(s);
 }

 var css = document.createElement('style');
 css.textContent = '.bpsq{position:fixed;inset:0;z-index:100000;background:#f6f4ef;color:#1f2328;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}'
  + '.bpsq button{border:0;border-radius:12px;font-weight:900;cursor:pointer;background:#eaecf0;color:#1f2328;font-size:15px;padding:10px 12px}'
  + '.bpsq .g{background:#067647;color:#fff}.bpsq .b{background:#175cd3;color:#fff}.bpsq .o{background:#e8590c;color:#fff}'
  + '.bpsq-h,.bpsq-r{display:flex;gap:6px;overflow-x:auto;padding:8px;flex:none;align-items:center}.bpsq-r button,.bpsq-h button{white-space:nowrap;flex:none}'
  + '.bpsq-g{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(105px,1fr));gap:8px;padding:8px;align-content:start}'
  + '.bpsq-g button{position:relative;padding:0 0 6px;background:#fff;border:2px solid #e4e7ec;overflow:hidden;display:flex;flex-direction:column;align-items:center;font-size:13px;line-height:1.2}'
  + '.bpsq-g button.on{border-color:#e8590c;background:#fff4ed}.bpsq-g img,.bpsq-g .ph{width:100%;height:78px;object-fit:cover;display:grid;place-items:center;font-size:36px;margin-bottom:4px}'
  + '.bpsq-g .q{position:absolute;top:4px;right:4px;background:#e8590c;color:#fff;border-radius:999px;min-width:28px;padding:3px 6px;font-size:16px}'
  + '.bpsq-f{flex:none;background:#fff;border-top:2px solid #e4e7ec;padding:6px 8px calc(8px + env(safe-area-inset-bottom))}.bpsq-c{max-height:84px;overflow:auto;display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px}'
  + '.bpsq-c button{font-size:13px;padding:6px 9px;background:#fff4ed}.bpsq-p{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}.bpsq-p button{padding:15px 4px;font-size:16px}'
  + '.bpsq-l{flex:1;overflow:auto;padding:8px}.bpsq-l label{display:flex;gap:8px;align-items:center;background:#fff;border-radius:10px;padding:8px;margin-bottom:5px;font-weight:700}.bpsq-l label span{flex:1}'
  + '.bpsq-l input[type=checkbox]{width:22px;height:22px}.bpsq-l input[type=number]{width:76px;padding:7px;border:1px solid #d0d5dd;border-radius:8px;font-size:15px}.bpsq-l input[type=text]{width:100%;box-sizing:border-box;padding:10px;border:1px solid #d0d5dd;border-radius:10px;font-size:16px;margin-bottom:6px}';
 document.head.appendChild(css);

 /* ================= CASSA RAPIDA ================= */
 var cat = '', table = '', saving = false;
 window.bpSalaQuick = function(){
  var old = document.getElementById('bpsQuick'); if(old) old.remove();
  var w = document.createElement('div'); w.id = 'bpsQuick'; w.className = 'bpsq'; w.setAttribute('data-noar', '1'); document.body.appendChild(w);
  var md = active();
  function items(){ var l = menu(); if(md.items.length){ var ok = {}; md.items.forEach(function(i){ ok[i] = 1; }); l = l.filter(function(p){ return ok[p.id]; }); } return l; }
  function busyTables(){ var b = {}; (orders || []).forEach(function(o){ var s = normStatus(o.status); if(o.table_no && s !== 'Completato' && s !== 'Annullato') b[o.table_no] = 1; }); return b; }
  function paint(){
   var all = items(), cats = []; all.forEach(function(p){ var c = p.category || '—'; if(cats.indexOf(c) < 0) cats.push(c); });
   if(cat && cats.indexOf(cat) < 0) cat = '';
   var g = w.querySelector('.bpsq-g'), y = g ? g.scrollTop : 0, busy = busyTables(), n = 30;
   try{ n = Math.min(99, Number(window.TemplateConfig.get('ops.tables', 30)) || 30); }catch(e){}
   var tabs = '<button data-t=""' + (table === '' ? ' class="o"' : '') + '>🛍️ ' + L('Al banco', 'على الكاشير') + '</button>';
   for(var i = 1; i <= n; i++) tabs += '<button data-t="' + i + '"' + (String(table) === String(i) ? ' class="o"' : '') + (busy[i] ? ' disabled style="opacity:.35"' : '') + '>T' + i + '</button>';
   var cartH = []; cart.forEach(function(it, k){ cartH.push('<button data-rm="' + esc(k) + '">' + esc(it.qty) + '× ' + esc(it.name) + ' ✖</button>'); });
   w.innerHTML = '<div class="bpsq-h"><button data-a="close">✖</button><button data-a="mode">📋 ' + esc(md.n) + '</button><button data-a="more">✏️ ' + L('Modifiche', 'تعديلات') + '</button>'
    + '<button data-c=""' + (!cat ? ' class="b"' : '') + '>' + L('Tutto', 'الكل') + '</button>' + cats.map(function(c){ return '<button data-c="' + esc(c) + '"' + (c === cat ? ' class="b"' : '') + '>' + esc(c) + '</button>'; }).join('') + '</div>'
    + '<div class="bpsq-g">' + all.filter(function(p){ return !cat || (p.category || '—') === cat; }).map(function(p){
       var q = qtyInCart(p), u = photo(p);
       return '<button data-p="' + esc(p.id) + '"' + (q ? ' class="on"' : '') + '>' + (u ? '<img loading="lazy" alt="" src="' + esc(u) + '">' : '<span class="ph">🍕</span>') + '<span>' + esc(p.name) + '</span><b>' + euro(priceOf(md, p)) + '</b>' + (q ? '<span class="q">' + q + '</span>' : '') + '</button>';
      }).join('') + '</div>'
    + '<div class="bpsq-f"><div class="bpsq-r" style="padding:0 0 6px">' + tabs + '</div><div class="bpsq-c">' + cartH.join('') + '</div>'
    + '<div style="font-weight:950;font-size:20px;text-align:center;margin-bottom:5px">' + euro(getGrandTotal()) + '</div>'
    + '<div class="bpsq-p"><button class="g" data-pay="Contanti">✅ 💶 ' + L('Contanti', 'كاش') + '</button><button class="b" data-pay="Carta">✅ 💳 POS</button><button data-pay="' + (table ? 'later' : 'ex') + '">⏳ ' + L('Dopo', 'بعدين') + '</button></div></div>';
   w.querySelector('.bpsq-g').scrollTop = y;
  }
  function add(p){
   addQuick(p, 'Normale');
   var it = cart.get(p.id + '-Normale-base'), sp = md.pr[p.id];
   if(it && sp != null && sp !== ''){ it.basePrice = Number(sp); it.price = Number(sp) + Number(it.extraPrice || 0); renderCart(); }
  }
  async function save(k){
   if(saving || !cart.size) return;
   if(k === 'ex'){ var nm = (prompt(L('Nome del cliente (paga al ritiro)', 'اسم الزبون (يدفع وقت الاستلام)')) || '').trim(); if(nm.length < 2) return; el('customer').value = nm; }
   saving = true;
   try{
    if(!S().mode()){ S().say(L('Prima accendi l\'evento in 📣 Sala.', 'شغّل المناسبة الأول من 📣.')); return; }
    el('address').value = ''; el('type').value = table ? 'Tavolo' : 'Asporto'; toggleAddress(); if(el('tableNo')) el('tableNo').value = table || '';
    if(k === 'ex' || k === 'later') el('cashGivenInput').value = String(getGrandTotal()); /* paga dopo: niente «resto» proposto */
    window.__bpSalaPay = k; window.__cfBusy = true; /* un tocco = salvato: niente schermata di conferma */
    var id = await doSaveOrder();
    if(id){ table = ''; w.remove(); }
    else paint();
   } finally{ saving = false; window.__cfBusy = false; window.__bpSalaPay = null; }
  }
  w.onclick = function(e){
   var b = e.target.closest('button'); if(!b || b.disabled) return;
   if(b.hasAttribute('data-p')){ var p = menu().filter(function(x){ return String(x.id) === b.getAttribute('data-p'); })[0]; if(p){ add(p); paint(); } }
   else if(b.hasAttribute('data-rm')){ var k = b.getAttribute('data-rm'), it = cart.get(k) || cart.get(Number(k)); if(it){ it.qty -= 1; if(it.qty <= 0){ cart.delete(k); cart.delete(Number(k)); } renderCart(); paint(); } }
   else if(b.hasAttribute('data-c')){ cat = b.getAttribute('data-c'); paint(); }
   else if(b.hasAttribute('data-t')){ table = b.getAttribute('data-t'); paint(); }
   else if(b.hasAttribute('data-pay')) save(b.getAttribute('data-pay'));
   else if(b.getAttribute('data-a') === 'close') w.remove();
   else if(b.getAttribute('data-a') === 'more'){ w.remove(); var bd = document.getElementById('bpSalaBoard'); if(bd) bd.querySelector('[data-a="close"]').click(); try{ switchTab('new'); }catch(x){} }
   else if(b.getAttribute('data-a') === 'mode') window.bpSalaModes();
  };
  loadPhotos(function(){ if(w.isConnected) paint(); });
  paint();
 };

 /* ================= MODI: scegli menu, prezzi, cosa mostra la TV ================= */
 window.bpSalaModes = function(){
  var list = modes(), cur = active().id, find = '';
  var w = document.createElement('div'); w.className = 'bpsq'; w.style.zIndex = 100002; w.setAttribute('data-noar', '1'); document.body.appendChild(w);
  function M(){ return list.filter(function(x){ return x.id === cur; })[0] || list[0]; }
  function rows(){
   var md = M(), sel = {}; md.items.forEach(function(i){ sel[i] = 1; });
   var f = find.toLowerCase(), last = null, h = '';
   menu().slice().sort(function(a, b){ return String(a.category).localeCompare(String(b.category)); }).forEach(function(p){
    if(f && (p.name + ' ' + p.category).toLowerCase().indexOf(f) < 0) return;
    if(p.category !== last){ last = p.category; h += '<div style="display:flex;justify-content:space-between;align-items:center;margin:8px 2px 4px"><b>' + esc(last || '—') + '</b><button data-cat="' + esc(last || '') + '">✔ ' + L('categoria', 'القسم') + '</button></div>'; }
    h += '<label><input type="checkbox" data-i="' + esc(p.id) + '"' + (sel[p.id] ? ' checked' : '') + '><span>' + esc(p.name) + '</span><input type="number" step="0.5" min="0" inputmode="decimal" data-pr="' + esc(p.id) + '" placeholder="' + Number(p.price_normal || 0) + '" value="' + (md.pr[p.id] != null ? md.pr[p.id] : '') + '"></label>';
   });
   return h;
  }
  function count(){ var c = w.querySelector('[data-count]'); if(c) c.textContent = M().items.length ? M().items.length + ' ' + L('scelti', 'مختار') : L('TUTTO il menu', 'المنيو كلها'); }
  function paint(){
   var md = M();
   w.innerHTML = '<div class="bpsq-h"><button data-a="close">✖</button>' + list.map(function(x){ return '<button data-m="' + esc(x.id) + '"' + (x.id === md.id ? ' class="o"' : '') + '>' + esc(x.n) + '</button>'; }).join('') + '<button data-a="new">➕</button></div>'
    + '<div class="bpsq-h" style="padding-top:0"><button data-a="name">✏️ ' + L('Nome', 'الاسم') + '</button><button data-a="all">' + L('Tutto il menu', 'المنيو كلها') + '</button><button data-a="tvm"' + (md.tv.menu ? ' class="b"' : '') + '>📺 Menu</button><button data-a="tvf"' + (md.tv.fun ? ' class="b"' : '') + '>📺 ' + L('Giochi', 'تسلية') + '</button><button data-a="del">🗑️</button></div>'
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
   else if(b.hasAttribute('data-cat')){ var c = b.getAttribute('data-cat'), ids = menu().filter(function(p){ return String(p.category || '') === c; }).map(function(p){ return p.id; });
     var every = ids.every(function(i){ return md.items.indexOf(i) >= 0; });
     ids.forEach(function(i){ var at = md.items.indexOf(i); if(every){ if(at >= 0) md.items.splice(at, 1); } else if(at < 0) md.items.push(i); }); }
   else if(a === 'new'){ var n = (prompt(L('Nome del modo', 'اسم الوضع')) || '').trim(); if(!n) return; cur = 'm' + Date.now().toString(36); list.push({id: cur, n: n.slice(0, 30), items: [], pr: {}, tv: {menu: 1, fun: 1}}); }
   else if(a === 'name'){ var nn = (prompt(L('Nome del modo', 'اسم الوضع'), md.n) || '').trim(); if(nn) md.n = nn.slice(0, 30); }
   else if(a === 'all') md.items = [];
   else if(a === 'tvm') md.tv.menu = md.tv.menu ? 0 : 1;
   else if(a === 'tvf') md.tv.fun = md.tv.fun ? 0 : 1;
   else if(a === 'del'){ if(list.length < 2 || !confirm(L('Eliminare il modo', 'تمسح الوضع') + ' «' + md.n + '»?')) return; list.splice(list.indexOf(md), 1); cur = list[0].id; }
   else if(a === 'save'){
    try{ await S().setCfg({modes: list, active: md.id}); }catch(x){ S().say('Errore: ' + (x.message || x)); return; }
    w.remove(); if(document.getElementById('bpsQuick')) window.bpSalaQuick(); return;
   } else return;
   var sc = w.querySelector('.bpsq-l'), y = sc ? sc.scrollTop : 0; paint(); w.querySelector('.bpsq-l').scrollTop = b.hasAttribute('data-cat') ? y : 0;
  });
  paint();
 };
})();
