/* ===================== v39 · Elimina ordini annullati · Inserimento «come su carta» ===================== */
(function(){
 if(window.__bpV39) return; window.__bpV39 = 1;
 function warn(e){ try{ bpWarn(e); }catch(_){ console.warn('[v39]', e); } }
 function canDelete(){ return typeof BP_ROLE !== 'undefined' && BP_ROLE === 'manager'; } /* b38.183: eliminazione definitiva solo responsabile (la cassa annulla) */
 var RLS_HELP = '\n\nL\'eliminazione definitiva è consentita solo al Responsabile.';

 async function chunked(ids, fn){
 for(var i = 0; i < ids.length; i += 100){
 var r = await fn(ids.slice(i, i + 100));
 if(r && r.error) return r.error;
 }
 return null;
 }
 async function deleteCancelled(ids){
 var delOrders = function(){ return chunked(ids, function(p){ return sb.from('orders').delete().in('id', p).select('id'); }); };
 var err = await delOrders();
 if(err && (err.code === '23503' || /foreign key/i.test(err.message || ''))){
 err = await chunked(ids, function(p){ return sb.from('order_items').delete().in('order_id', p); });
 if(!err){ try{ await chunked(ids, function(p){ return sb.from('order_events').delete().in('order_id', p); }); }catch(e){ warn(e); } err = await delOrders(); }
 }
 if(err) return {ok: false, error: err.message || String(err)};
 var left = 0;
 for(var i = 0; i < ids.length; i += 100){
 var r = await sb.from('orders').select('id').in('id', ids.slice(i, i + 100));
 left += (r && r.data) ? r.data.length : 0;
 }
 if(left > 0) return {ok: false, error: 'permessi insufficienti: ' + left + ' ordini non eliminati'};
 try{ await chunked(ids, function(p){ return sb.from('order_items').delete().in('order_id', p); }); }catch(e){ warn(e); }
 var set = {}; ids.forEach(function(i){ set[i] = 1; });
 for(var j = orders.length - 1; j >= 0; j--){ if(set[orders[j].id]){ itemsByOrder.delete(orders[j].id); orders.splice(j, 1); } }
 return {ok: true, n: ids.length};
 }
 async function run(ids, msg){
 if(!ids.length || !canDelete()) return;
 if(!confirm(msg)) return;
 var r = await deleteCancelled(ids);
 if(!r.ok){ alert('❌ Eliminazione non riuscita: ' + r.error + RLS_HELP); return; }
 try{ renderOrders(); }catch(e){ warn(e); }
 try{ renderCassaReport(); }catch(e){ warn(e); }
 try{ loadOrders(); }catch(e){ warn(e); }
 }
 function cancelledList(){ return orders.filter(function(o){ return normStatus(o.status) === 'Annullato'; }); }

 /* pulsante 🗑️ su ogni ordine annullato dello Storico */
 window.bpOrderListAfter = window.bpOrderListAfter || [];
 window.bpOrderListAfter.push(function(id, list, isOpenTab){
 try{
 if(id === 'allOrders' && canDelete()){
 var box = el(id);
 list.forEach(function(o, i){
 var card = box.children[i]; if(!card || normStatus(o.status) !== 'Annullato') return;
 var right = card.querySelector('.order-right'); if(!right || right.querySelector('[data-del-canc]')) return;
 var b = document.createElement('button'); b.type = 'button'; b.className = 'btn-sm'; b.setAttribute('data-del-canc', '1');
 b.style.cssText = 'background:#b42318;color:#fff;font-weight:850;width:100%';
 b.textContent = '🗑️ Elimina · احذف الطلب';
 b.onclick = function(){ run([o.id], 'Eliminare definitivamente l’ordine annullato #' + o.id + ' (' + (o.customer_name || 'Cliente') + ')?\nNon si può annullare.'); };
 right.appendChild(b);
 });
 }
 }catch(e){ warn(e); }
 });

 /* pulsante «Elimina tutti gli annullati» nello Storico */
 function paintBulk(){
 try{
 var tab = el('allTab'); if(!tab) return;
 var top = tab.querySelector('.topline'), n = cancelledList().length, b = el('bpDelAllCanc');
 if(!b){
 b = document.createElement('button'); b.type = 'button'; b.id = 'bpDelAllCanc'; b.className = 'secondary';
 b.style.cssText = 'color:#b42318;border:1.5px solid #b42318;font-weight:850;margin-inline-start:8px';
 b.onclick = function(){ var l = cancelledList(); run(l.map(function(o){ return o.id; }), 'Eliminare definitivamente TUTTI i ' + l.length + ' ordini annullati?\n\nScompariranno anche dal conteggio «Annullati» dei report. Non si può annullare.'); };
 top.appendChild(b);
 }
 b.style.display = (n && canDelete()) ? '' : 'none';
 b.textContent = '🗑️ امسح كل الملغي (' + n + ')';
 }catch(e){ warn(e); }
 }
 __renderOrdersHooks.push(paintBulk);

 /* ---- inserimento veloce ---- */
 var box = function(){ return el('voiceSmartInput'); };
 function focusBox(){ var t = box(); if(t && !t.closest('.hidden')){ try{ t.focus(); }catch(e){} } }
 try{ box().placeholder = '✍️ Scrivi come su carta: nome via telefono ore 20:30 · 2 margherita 1 diavola senza cipolla\nInvio = Estrai · Ctrl+Invio = Salva · F2 = qui'; }catch(e){ warn(e); }
 document.addEventListener('keydown', function(e){
 try{
 var t = e.target;
 if(t && t.id === 'voiceSmartInput' && e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey){ e.preventDefault(); runFullOrderExtraction(false); return; }
 if(e.key === 'Enter' && (e.ctrlKey || e.metaKey)){ var nt = el('newTab'); if(nt && !nt.classList.contains('hidden')){ e.preventDefault(); doSaveOrder(); } return; }
 if(e.key === 'F2'){ var nt2 = el('newTab'); if(nt2 && !nt2.classList.contains('hidden')){ e.preventDefault(); focusBox(); } }
 }catch(er){ warn(er); }
 });
 if(typeof bpAddTabLayer === 'function') bpAddTabLayer(30, function(name, next){ var r = next(name); if(name === 'new') setTimeout(focusBox, 80); return r; });
 else console.error('[bp] bpAddTabLayer mancante: focus riquadro ordine non attivo');
 if(typeof bpAddSaveLayer === 'function') bpAddSaveLayer(30, async function(next){
 var r = await next();
 if(r){ try{ box().value = ''; el('voiceTranscriptBar').classList.add('hidden'); }catch(e){} setTimeout(focusBox, 250); }
 return r;
 });
 else console.error('[bp] bpAddSaveLayer mancante: pulizia box inserimento non attiva');
 setTimeout(paintBulk, 1500);
})();

}catch(e){ console.error("[bp] v39", e); }

/* --- script --- */

try{
/* ===================== v42 · barra con trasparenza e bolla, extra rapidi modificabili: Top-8, tendine chiuse, barra Estrai/Salva, nome dalla riga ===================== */
(function(){
 if(window.__bpV40) return; window.__bpV40 = 1;
 function warn(e){ try{ bpWarn(e); }catch(_){ console.warn('[v40]', e); } }
 var css = document.createElement('style');
 css.textContent =
 '#bpQuick{margin:6px 0 12px}' +
 '#bpQuick .bpq-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}' +
 '@media(min-width:700px){#bpQuick .bpq-grid{grid-template-columns:repeat(4,1fr)}}' +
 '#bpQuick .bpq{position:relative;display:flex;align-items:stretch;border:1.5px solid var(--line);border-radius:14px;background:#fff;overflow:hidden;min-height:60px}' +
 '#bpQuick .bpq-main{flex:1;text-align:start;padding:8px 10px;border:0;background:transparent;color:inherit;font-weight:850;font-size:14.5px;line-height:1.2;touch-action:manipulation}' +
 '#bpQuick .bpq-main small{display:block;font-weight:700;opacity:.65;margin-top:2px}' +
 '#bpQuick .bpq-side{display:flex;flex-direction:column;border-inline-start:1px solid var(--line)}' +
 '#bpQuick .bpq-side button{flex:1;min-width:44px;border:0;background:#f2f4f7;color:#101828;font-weight:900;font-size:15px;touch-action:manipulation}' +
 '#bpQuick .bpq-side button+button{border-top:1px solid var(--line)}' +
 '#bpQuick .bpq.on{border-color:#16794b;background:#ecfdf3}' +
 '#bpQuick .bpq em{position:absolute;top:4px;inset-inline-end:52px;background:#16794b;color:#fff;border-radius:99px;font-style:normal;font-size:12px;font-weight:900;padding:1px 7px}' +
 '#bpLast{display:none;margin-top:8px;padding:8px 10px;border-radius:12px;background:#eef4ff;border:1px solid #b2ccff;align-items:center;gap:6px;flex-wrap:wrap;font-weight:800}' +
 '#bpLast.show{display:flex}#bpLast .t{flex:1;min-width:120px}#bpLast button{padding:10px 12px;font-size:14px;touch-action:manipulation}' +
 '#bpDdToggle{margin-inline-start:8px}' +
 '#bpAct{display:none;position:fixed;left:10px;right:10px;z-index:16;gap:8px;align-items:stretch;bottom:calc(84px + env(safe-area-inset-bottom))}' +
 '#bpAct.show{display:flex}' +
 '#bpAct button{border:0;border-radius:14px;padding:14px 12px;font-weight:900;font-size:15px;touch-action:manipulation;box-shadow:0 8px 24px #10182860}' +
 '#bpAct .cart{flex:1;background:#101828;color:#fff;text-align:start}' +
 '#bpAct .ext{background:#175cd3;color:#fff}#bpAct .sv{background:#16794b;color:#fff}' +
 'body.bp-v40 .mobile-cart-bar{display:none!important}' +
 '@media(min-width:900px){#bpAct{display:none!important}body.bp-v40 .mobile-cart-bar{display:none!important}}' +
 '@media(max-width:899px) and (max-height:500px) and (max-device-height:599px),(max-width:899px) and (max-height:500px) and (max-device-width:599px){#bpAct{bottom:calc(52px + env(safe-area-inset-bottom))}}' +
 'body.dark-mode #bpQuick .bpq{background:#1e293b;border-color:#334155}body.dark-mode #bpQuick .bpq.on{background:#12372a}' +
 'body.dark-mode #bpQuick .bpq-side button{background:#334155;color:#f8fafc}body.dark-mode #bpLast{background:#1e293b;border-color:#334155}';
 document.head.appendChild(css);
 document.body.classList.add('bp-v40');

 /* ---------- 1) Top-8 ---------- */
 var topCache = {sig: '', list: []};
 function topProducts(){
 var menu = getActiveMenu(), sig = menu.length + '|' + orders.length + '|' + itemsByOrder.size;
 if(topCache.sig === sig && topCache.list.length) return topCache.list;
 var byName = {}; menu.forEach(function(p){ byName[String(p.name).trim().toLowerCase()] = p; });
 var valid = {}; orders.forEach(function(o){ if(normStatus(o.status) !== 'Annullato') valid[o.id] = 1; });
 var cnt = {};
 itemsByOrder.forEach(function(rows, oid){
 if(!valid[oid]) return;
 rows.forEach(function(r){
 var p = null;
 if(r.menu_id != null) p = menu.find(function(x){ return String(x.id) === String(r.menu_id); });
 if(!p){ try{ p = byName[String(splitPMR(r.product_name).baseName).trim().toLowerCase()]; }catch(e){} }
 if(p) cnt[p.id] = (cnt[p.id] || 0) + Number(r.quantity || 1);
 });
 });
 var list = menu.filter(function(p){ return cnt[p.id]; }).sort(function(a, b){ return cnt[b.id] - cnt[a.id]; }).slice(0, 8);
 if(list.length < 8){
 menu.slice().sort(function(a, b){ return catRank(a.category || '') - catRank(b.category || ''); }).forEach(function(p){
 if(list.length < 8 && list.indexOf(p) < 0) list.push(p);
 });
 }
 topCache = {sig: sig, list: list}; return list;
 }
 var lastKey = null;
 function drawQuick(){
 var host = el('bpQuick'); if(!host) return;
 var list = topProducts(), g = host.querySelector('.bpq-grid'); if(!g) return;
 g.innerHTML = list.map(function(p){
 var n = qtyInCart(p), maxi = (p.price_maxi != null && Number(p.price_maxi) > 0);
 return '<div class="bpq' + (n ? ' on' : '') + '" data-id="' + esc(p.id) + '">' +
 '<button type="button" class="bpq-main" data-a="Normale">' + esc(p.name) + '<small>' + euro(p.price_normal) + '</small></button>' +
 (n ? '<em>×' + n + '</em>' : '') +
 '<div class="bpq-side">' + (maxi ? '<button type="button" data-a="Maxi" title="Maxi">M</button>' : '') + (n ? '<button type="button" data-m="1">−</button>' : '') + '</div></div>';
 }).join('');
 var lb = el('bpLast'), it = lastKey && cart.get(lastKey);
 if(lb){
 if(it){
 lb.classList.add('show');
 lb.querySelector('.t').textContent = '✅ ' + it.qty + '× ' + it.name + (it.size === 'Maxi' ? ' (Maxi)' : '');
 }else lb.classList.remove('show');
 }
 }
 function mountQuick(){
 if(el('bpQuick')) return true;
 var dd = document.querySelector('#newTab .dropdown-pos-box'); if(!dd) return false;
 var head = dd.previousElementSibling; if(!head || !head.parentNode) return false;
 var host = document.createElement('div'); host.id = 'bpQuick';
 host.innerHTML = '<div class="bpq-grid"></div><div id="bpLast"><span class="t"></span>' +
 '<button type="button" class="secondary" data-l="m">−</button><button type="button" class="green" data-l="p">＋</button>' +
 '<button type="button" class="purple" data-l="c">🚫➕ Senza / Extra</button></div>';
 head.parentNode.insertBefore(host, head);
 host.addEventListener('click', function(e){
 var t = e.target.closest('button'); if(!t) return;
 var l = t.getAttribute('data-l');
 if(l){
 var it = lastKey && cart.get(lastKey); if(!it) return;
 if(l === 'p'){ it.qty += 1; renderCart(); }
 else if(l === 'm'){ it.qty -= 1; if(it.qty <= 0){ cart.delete(lastKey); lastKey = null; } renderCart(); }
 else if(l === 'c'){ openCartIngModal(lastKey); }
 return;
 }
 var card = t.closest('.bpq'); if(!card) return;
 var p = getActiveMenu().find(function(x){ return String(x.id) === card.getAttribute('data-id'); }); if(!p) return;
 if(t.hasAttribute('data-m')){ minusQuick(p); drawQuick(); return; }
 var size = t.getAttribute('data-a') || 'Normale';
 addQuick(p, size);
 var sz = (size === 'Maxi' && Number(p.price_maxi) > 0) ? 'Maxi' : 'Normale';
 lastKey = p.id + '-' + sz + '-base'; drawQuick();
 try{ if(navigator.vibrate) navigator.vibrate(15); }catch(er){}
 });
 /* ---------- 2) tendine chiuse di default ---------- */
 var open = false; try{ open = localStorage.getItem('bp_dd_open') === '1'; }catch(e){}
 var tg = document.createElement('button'); tg.type = 'button'; tg.id = 'bpDdToggle'; tg.className = 'secondary btn-sm';
 function paint(){ dd.style.display = open ? '' : 'none'; tg.textContent = open ? '🔼 Nascondi menu a tendina' : '🔽 Menu a tendina (avanzato)'; }
 tg.onclick = function(){ open = !open; try{ localStorage.setItem('bp_dd_open', open ? '1' : '0'); }catch(e){} paint(); };
 head.appendChild(tg); paint();
 drawQuick(); return true;
 }

 /* ---------- 3) barra azioni personalizzabile ---------- */
 var ACT_KEY = 'bp_act_cfg_v1';
 function focusBoxA(){ var t = el('voiceSmartInput'); if(t){ t.scrollIntoView({behavior: 'smooth', block: 'center'}); try{ t.focus(); }catch(e){} } }
 function toggleNote(txt){
 var n = el('notes'); if(!n) return; var cur = n.value.trim();
 if(cur.indexOf(txt) >= 0) n.value = cur.replace(txt, '').replace(/\s*·\s*·\s*/g, ' · ').replace(/^\s*·\s*|\s*·\s*$/g, '').trim();
 else n.value = cur ? cur + ' · ' + txt : txt;
 n.dispatchEvent(new Event('input', {bubbles: true}));
 }
 var ACT = {
 cart: {ico: '🛒', lab: 'Carrello', dyn: 1, fn: function(){ el('cart').scrollIntoView({behavior: 'smooth'}); }},
 ext: {ico: '⚡', lab: 'Estrai', fn: function(){ runFullOrderExtraction(false); }},
 save: {ico: '💾', lab: 'Salva', cls: 'sv', fn: function(){ doSaveOrder(); }},
 clear: {ico: '🧹', lab: 'Svuota', fn: function(){ if(confirm('Svuotare il carrello?')) doClearCart(); }},
 mic: {ico: '🎙️', lab: 'Parla', fn: function(){ toggleVoiceOrder(); }},
 top: {ico: '✍️', lab: 'Scrivi', fn: focusBoxA},
 asap: {ico: '⏰', lab: 'Subito', fn: function(){ el('deliveryHour').value = 'Prima possibile'; onTimeHourChange(); }},
 type: {ico: '🛵', lab: 'Consegna/Asporto', dyn: 1, fn: function(){ el('type').value = el('type').value === 'Consegna' ? 'Asporto' : 'Consegna'; toggleAddress(); paintAct(); }},
 pay: {ico: '💵', lab: 'Pagamento', dyn: 1, fn: function(){ var o = ['Contanti', 'Carta', 'Altro', 'Da pagare'], p = el('payment'); p.value = o[(o.indexOf(p.value) + 1) % 4]; onPaymentMethodChange(); paintAct(); }},
 open: {ico: '📋', lab: 'Aperti', fn: function(){ switchTab('orders'); }}
 };
 var ACT_DEFAULT = {items: [{id: 'cart', on: 1}, {id: 'ext', on: 1}, {id: 'save', on: 1}, {id: 'clear', on: 0}, {id: 'mic', on: 0}, {id: 'top', on: 0}, {id: 'asap', on: 0}, {id: 'type', on: 0}, {id: 'pay', on: 0}, {id: 'open', on: 0}], compact: 0, op: 1, min: 0, side: 'r', y: 55};
 function actLoad(){
 var c = null; try{ c = JSON.parse(localStorage.getItem(ACT_KEY) || 'null'); }catch(e){}
 if(!c || !Array.isArray(c.items)) c = JSON.parse(JSON.stringify(ACT_DEFAULT));
 if(c.op == null) c.op = 1; if(!c.side) c.side = 'r'; if(c.y == null) c.y = 55; c.min = c.min ? 1 : 0;
 Object.keys(ACT).forEach(function(k){ if(!c.items.some(function(i){ return i.id === k; })) c.items.push({id: k, on: 0}); });
 c.items = c.items.filter(function(i){ return ACT[i.id] || i.note; });
 return c;
 }
 var cfgA = actLoad();
 function actSave(){ try{ localStorage.setItem(ACT_KEY, JSON.stringify(cfgA)); }catch(e){} }
 function actText(it, full){
 if(it.note){ return it.txt || it.note; }
 var d = ACT[it.id];
 if(d.dyn && !it.txt){
 if(it.id === 'type') return el('type') && el('type').value === 'Asporto' ? '🛍️ Asporto' : '🛵 Consegna';
 if(it.id === 'pay'){ var v = el('payment') ? el('payment').value : 'Contanti'; return (v === 'Carta' ? '💳 ' : v === 'Altro' ? '💰 ' : v === 'Da pagare' ? '🕓 ' : '💵 ') + v; }
 }
 return it.txt || (d.ico + ' ' + d.lab);
 }
 function applyPos(d){
 d.style.setProperty('--bpa-o', cfgA.op);
 if(cfgA.min){
 d.classList.add('min');
 d.style.top = Math.round(window.innerHeight * cfgA.y / 100) + 'px'; d.style.bottom = 'auto';
 if(cfgA.side === 'l'){ d.style.left = '6px'; d.style.right = 'auto'; } else { d.style.right = '6px'; d.style.left = 'auto'; }
 }else{
 d.classList.remove('min'); d.style.top = d.style.bottom = d.style.left = d.style.right = '';
 }
 }
 function actDraw(){
 var d = el('bpAct'); if(!d) return;
 var n = 0; cart.forEach(function(x){ n += x.qty; });
 if(cfgA.min){ d.innerHTML = '<button type="button" class="bpa-bubble" data-b="__bub">🛒 ' + n + '</button>'; applyPos(d); return; }
 var h = '<div class="bpa-row">';
 cfgA.items.forEach(function(it){
 if(!it.on) return;
 var cls = 'bpa-b ' + (it.id === 'save' ? 'sv' : it.id === 'ext' ? 'ext' : it.id === 'cart' ? 'cart' : it.note ? 'nt' : 'ot');
 var txt = it.id === 'cart' ? '🛒 ' + n + ' pz · ' + euro(getGrandTotal()) : actText(it);
 if(cfgA.compact && it.id !== 'cart'){ var m = txt.match(/^\S+/); txt = m ? m[0] : txt; }
 h += '<button type="button" class="' + cls + '" data-b="' + esc(it.id) + '">' + esc(txt) + '</button>';
 });
 h += '</div><button type="button" class="bpa-gear" data-b="__min" title="Riduci a bolla">⇥</button><button type="button" class="bpa-gear" data-b="__cfg" title="Personalizza barra">⚙️</button>';
 d.innerHTML = h; applyPos(d);
 }
 var dragS = null, dragMoved = false;
 document.addEventListener('pointerdown', function(e){
 var b = e.target.closest && e.target.closest('.bpa-bubble'); if(!b) return;
 var d = el('bpAct'); dragS = {x: e.clientX, y: e.clientY, r: d.getBoundingClientRect()}; dragMoved = false;
 try{ b.setPointerCapture(e.pointerId); }catch(x){}
 });
 document.addEventListener('pointermove', function(e){
 if(!dragS) return; var dx = e.clientX - dragS.x, dy = e.clientY - dragS.y;
 if(!dragMoved && Math.abs(dx) + Math.abs(dy) < 8) return; dragMoved = true;
 var d = el('bpAct'); d.style.left = (dragS.r.left + dx) + 'px'; d.style.right = 'auto'; d.style.top = (dragS.r.top + dy) + 'px'; d.style.bottom = 'auto';
 });
 function dragEnd(){
 if(!dragS) return; var d = el('bpAct');
 if(dragMoved){
 var r = d.getBoundingClientRect();
 cfgA.side = (r.left + r.width / 2) < window.innerWidth / 2 ? 'l' : 'r';
 cfgA.y = Math.round(Math.max(70, Math.min(window.innerHeight - 120, r.top)) * 100 / window.innerHeight);
 actSave(); applyPos(d); setTimeout(function(){ dragMoved = false; }, 80);
 }
 dragS = null;
 }
 document.addEventListener('pointerup', dragEnd); document.addEventListener('pointercancel', dragEnd);
 window.addEventListener('resize', function(){ var d = el('bpAct'); if(d) applyPos(d); });

 function mountAct(){
 return; /* barra fluttuante rimossa */
 if(el('bpAct')) return;
 var d = document.createElement('div'); d.id = 'bpAct'; d.className = 'no-print';
 d.addEventListener('click', function(e){
 var b = e.target.closest('button'); if(!b) return; var k = b.getAttribute('data-b');
 if(k === '__cfg'){ openActSheet(); return; }
 if(k === '__min'){ cfgA.min = 1; actSave(); paintAct(); return; }
 if(k === '__bub'){ if(dragMoved) return; cfgA.min = 0; actSave(); paintAct(); return; }
 var it = cfgA.items.filter(function(i){ return i.id === k; })[0]; if(!it) return;
 try{ if(it.note) toggleNote(it.note); else ACT[k].fn(); }catch(er){ warn(er); }
 try{ if(navigator.vibrate) navigator.vibrate(12); }catch(er){}
 });
 document.body.appendChild(d); actDraw();
 }
 function paintAct(){
 try{
 var d = el('bpAct'); if(!d) return;
 var onNew = !el('newTab').classList.contains('hidden') && !el('app').classList.contains('hidden');
 actDraw(); d.classList.toggle('show', onNew);
 }catch(e){ warn(e); }
 }
 var cssA = document.createElement('style');
 cssA.textContent =
 '#bpAct{--bpa-o:1}#bpAct .bpa-b,#bpAct .bpa-gear,#bpAct .bpa-bubble{opacity:var(--bpa-o)}' +
 '#bpAct.show.min{display:block;left:auto;right:auto;width:auto}#bpAct .bpa-bubble{background:#101828;color:#fff;border-radius:99px;padding:12px 15px;touch-action:none;-webkit-user-select:none;user-select:none;font-weight:900}' +
 '#bpAct .bpa-row{flex:1;display:flex;gap:8px;overflow-x:auto;min-width:0;padding-bottom:2px;-webkit-overflow-scrolling:touch}' +
 '#bpAct .bpa-row::-webkit-scrollbar{display:none}' +
 '#bpAct .bpa-b{flex:0 0 auto;white-space:nowrap}#bpAct .bpa-b.cart{flex:1 0 auto;min-width:120px;background:#101828;color:#fff;text-align:start}' +
 '#bpAct .bpa-b.ext{background:#175cd3;color:#fff}#bpAct .bpa-b.sv{background:#16794b;color:#fff}' +
 '#bpAct .bpa-b.ot{background:#fff;color:#101828;border:1.5px solid #d0d5dd}#bpAct .bpa-b.nt{background:#fff7e6;color:#93370d;border:1.5px solid #f79009}' +
 '#bpAct .bpa-gear{flex:0 0 auto;background:#475467;color:#fff;padding:14px 12px}' +
 '#bpActSheet{position:fixed;inset:0;z-index:9998;background:rgba(16,24,40,.55);display:none;align-items:flex-end;justify-content:center}' +
 '#bpActSheet.show{display:flex}#bpActSheet .sh{background:#fff;color:#101828;width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:18px 18px 0 0;padding:14px}' +
 '#bpActSheet .r{display:flex;align-items:center;gap:6px;padding:8px 0;border-bottom:1px solid #eaecf0}' +
 '#bpActSheet .r .n{flex:1;font-weight:800;min-width:0;overflow:hidden;text-overflow:ellipsis}' +
 '#bpActSheet .r button{padding:8px 11px;font-size:15px;touch-action:manipulation}' +
 '#bpActSheet .r input[type=checkbox]{width:26px;height:26px}' +
 'body.dark-mode #bpActSheet .sh{background:#1e293b;color:#f8fafc}body.dark-mode #bpActSheet .r{border-color:#334155}' +
 'body.dark-mode #bpAct .bpa-b.ot{background:#1e293b;color:#f8fafc;border-color:#334155}';
 document.head.appendChild(cssA);

 function openActSheet(){
 var s = el('bpActSheet');
 if(!s){ s = document.createElement('div'); s.id = 'bpActSheet'; s.className = 'no-print'; document.body.appendChild(s);
 s.addEventListener('click', function(e){
 if(e.target === s){ s.classList.remove('show'); return; }
 var b = e.target.closest('[data-x]'); if(!b) return;
 var x = b.getAttribute('data-x'), i = Number(b.getAttribute('data-i')), it = cfgA.items[i];
 if(x === 'close'){ s.classList.remove('show'); return; }
 if(x === 'on'){ it.on = b.checked ? 1 : 0; }
 else if(x === 'up' && i > 0){ cfgA.items.splice(i - 1, 0, cfgA.items.splice(i, 1)[0]); }
 else if(x === 'dn' && i < cfgA.items.length - 1){ cfgA.items.splice(i + 1, 0, cfgA.items.splice(i, 1)[0]); }
 else if(x === 'ren'){ var v = prompt('Testo del bottone (puoi mettere emoji):', actText(it)); if(v !== null && v.trim()){ it.txt = v.trim(); if(it.note) it.note = v.trim(); } }
 else if(x === 'del'){ if(confirm('Eliminare il bottone?')) cfgA.items.splice(i, 1); }
 else if(x === 'add'){ var t = prompt('Testo della nota (es. 🔥 Ben cotta):'); if(t && t.trim()) cfgA.items.push({id: 'c_' + Date.now(), note: t.trim(), txt: t.trim(), on: 1}); }
 else if(x === 'min'){ cfgA.min = 1; actSave(); paintAct(); s.classList.remove('show'); return; }
 else if(x === 'cmp'){ cfgA.compact = b.checked ? 1 : 0; }
 else if(x === 'rst'){ if(confirm('Ripristinare la barra predefinita?')) cfgA = JSON.parse(JSON.stringify(ACT_DEFAULT)); }
 actSave(); actDraw(); drawSheet();
 });
 }
 if(!s.getAttribute('data-inp')){ s.setAttribute('data-inp', '1'); s.addEventListener('input', function(e){
 if(e.target && e.target.id === 'bpaOp'){ cfgA.op = Number(e.target.value) / 100; var v = el('bpaOpV'); if(v) v.textContent = e.target.value + '%'; actSave(); applyPos(el('bpAct')); }
 }); }
 drawSheet(); s.classList.add('show');
 }
 function drawSheet(){
 var s = el('bpActSheet'); if(!s) return;
 var h = '<div class="sh"><div style="display:flex;align-items:center;gap:8px"><b style="flex:1;font-size:17px">⚙️ Barra rapida · تخصيص الشريط</b><button type="button" data-x="close" data-i="0" class="secondary">✖</button></div>' +
 '<div class="muted" style="margin:4px 0 8px">✅ إظهار/إخفاء · ↑↓ ترتيب · ✏️ تعديل الاسم · ＋ إضافة زر ملاحظة</div>';
 cfgA.items.forEach(function(it, i){
 var d = ACT[it.id], editable = !(d && d.dyn && !it.txt);
 h += '<div class="r"><input type="checkbox" data-x="on" data-i="' + i + '"' + (it.on ? ' checked' : '') + '><span class="n">' + esc(it.id === 'cart' ? '🛒 Carrello · totale' : actText(it)) + (it.note ? ' <small>(nota)</small>' : '') + '</span>' +
 (it.id !== 'cart' && (it.note || editable) ? '<button type="button" class="secondary" data-x="ren" data-i="' + i + '">✏️</button>' : '') +
 '<button type="button" class="secondary" data-x="up" data-i="' + i + '">↑</button><button type="button" class="secondary" data-x="dn" data-i="' + i + '">↓</button>' +
 (it.note ? '<button type="button" class="secondary" style="color:#b42318" data-x="del" data-i="' + i + '">🗑️</button>' : '') + '</div>';
 });
 h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center"><button type="button" class="green" data-x="add" data-i="0">＋ Bottone nota</button>' +
 '<label style="display:flex;align-items:center;gap:6px;font-weight:700"><input type="checkbox" data-x="cmp" data-i="0"' + (cfgA.compact ? ' checked' : '') + '> Solo icone</label>' +
 '<button type="button" class="secondary" data-x="rst" data-i="0">↺ Ripristina</button></div>' +
 '<div style="margin-top:14px"><label style="font-weight:800">🔆 Trasparenza · الشفافية: <b id="bpaOpV">' + Math.round(cfgA.op * 100) + '%</b></label><input type="range" id="bpaOp" min="25" max="100" value="' + Math.round(cfgA.op * 100) + '" style="width:100%"></div>' +
 '<button type="button" class="secondary" data-x="min" data-i="0" style="margin-top:10px;width:100%">⇥ Riduci a bolla laterale · ضم في جنب الشاشة</button></div>';
 s.innerHTML = h;
 }
 var _umc = updateMobileCartBar;
 updateMobileCartBar = function(){ var r = _umc.apply(this, arguments); paintAct(); return r; };
 
 bpCartAfter(function(){  try{ drawQuick(); paintAct(); }catch(e){ warn(e); } });
 document.addEventListener('change', function(e){ if(e.target && (e.target.id === 'type' || e.target.id === 'payment')) paintAct(); });

 /* ---------- note rapide modificabili ---------- */
 var NK = 'bp_note_chips_v1', noteEdit = false, noteList = null;
 function noteInit(){
 var wrap = el('bp22NoteChips'); if(!wrap) return false;
 if(wrap.getAttribute('data-v41')) return true; wrap.setAttribute('data-v41', '1');
 var orig = Array.prototype.map.call(wrap.querySelectorAll('[data-nt]'), function(b){ return b.getAttribute('data-nt'); });
 try{ noteList = JSON.parse(localStorage.getItem(NK) || 'null'); }catch(e){}
 if(!Array.isArray(noteList)) noteList = orig.slice();
 var tools = document.createElement('div'); tools.id = 'bpNoteTools'; tools.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 6px';
 wrap.parentNode.insertBefore(tools, wrap.nextSibling);
 function sync(){ var n = el('notes'), v = n ? n.value : ''; wrap.querySelectorAll('[data-nt]').forEach(function(b){ b.classList.toggle('on', v.indexOf(b.getAttribute('data-nt')) >= 0); }); }
 function draw(){
 wrap.innerHTML = noteList.map(function(t, i){
 return '<span style="display:inline-flex;align-items:center;gap:2px"><button type="button" class="bp22-nchip" data-nt="' + esc(t) + '">' + esc(t) + '</button>' + (noteEdit ? '<span data-rm="' + i + '" style="background:#b42318;color:#fff;border-radius:99px;min-width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;font-weight:900">✕</span>' : '') + '</span>';
 }).join('');
 tools.innerHTML = noteEdit
 ? '<input id="bpNoteNew" placeholder="Nuova nota · ملاحظة جديدة" style="flex:1;min-width:150px;padding:9px;border:1px solid var(--line);border-radius:10px"><button type="button" class="green btn-sm" data-t="add">＋ Aggiungi</button><button type="button" class="secondary btn-sm" data-t="rst">↺ Ripristina</button><button type="button" class="blue btn-sm" data-t="done">✔ Fine</button>'
 : '<button type="button" class="secondary btn-sm" data-t="edit">✏️ Modifica note rapide</button>';
 sync();
 }
 function save(){ try{ localStorage.setItem(NK, JSON.stringify(noteList)); }catch(e){} draw(); }
 wrap.addEventListener('click', function(e){ var x = e.target.closest('[data-rm]'); if(!x) return; noteList.splice(Number(x.getAttribute('data-rm')), 1); save(); });
 tools.addEventListener('click', function(e){
 var b = e.target.closest('[data-t]'); if(!b) return; var k = b.getAttribute('data-t');
 if(k === 'edit'){ noteEdit = true; draw(); }
 else if(k === 'done'){ noteEdit = false; draw(); }
 else if(k === 'add'){ var i = el('bpNoteNew'), v = i ? i.value.trim() : ''; if(v && noteList.indexOf(v) < 0){ noteList.push(v); save(); var j = el('bpNoteNew'); if(j) j.focus(); } }
 else if(k === 'rst'){ if(confirm('Ripristinare le note predefinite?')){ noteList = orig.slice(); save(); } }
 });
 el('notes').addEventListener('input', sync);
 draw(); return true;
 }

 /* ---------- 4) nome dalla riga libera + telefono → cliente ---------- */
 /* b29 (Q11): parole d'ordine/pagamento e parole d'indirizzo non sono nomi. Le parole d'ordine in testa o in coda si tolgono (consegna Marco via Roma 10 -> Marco); se non resta nulla, nessun nome. Una parola d'indirizzo come PRIMA parola scarta tutto (via Roma 10); come seconda no (cognomi tipo Corso). */
 var BP_NAME_ORD = '(?:consegna|asporto|oggi|adesso|subito|carta|pos|pagato|da\\s+pagare|citofono|campanello|numero|civico)';
 var BP_NAME_ORD_LEAD = new RegExp('^(?:' + BP_NAME_ORD + '\\s+)+', 'i');
 var BP_NAME_ORD_TAIL = new RegExp('(?:\\s+' + BP_NAME_ORD + ')+$', 'i');
 var BP_NAME_ORD_ALL = new RegExp('^' + BP_NAME_ORD + '$', 'i');
 var BP_NAME_ADDR = /^(?:via|viale|piazza|corso|vicolo|cascina|strada)$/i;
 function guessName(text){
 try{
 if(el('customer').value.trim()) return;
 var stop = {}; getActiveMenu().forEach(function(p){ String(p.name).toLowerCase().split(/\s+/).forEach(function(w){ if(w.length >= 3) stop[w] = 1; }); });
 var m = String(text).trim().match(/^([A-Za-zÀ-ÿ\u0600-\u06FF'’]{2,}(?:\s+[A-Za-zÀ-ÿ\u0600-\u06FF'’]{2,})?)(?=\s*[,;\n]|\s+\d|\s+(?:via|viale|piazza|corso|vicolo|cascina|strada|tel|ore|alle|per|asporto|consegna)\b)/i);
 if(!m) return;
 var cand = m[1].trim().replace(BP_NAME_ORD_LEAD, '').replace(BP_NAME_ORD_TAIL, '');
 if(!cand || BP_NAME_ORD_ALL.test(cand) || BP_NAME_ADDR.test(cand.split(/\s+/)[0])) return;
 var name = cand, ok = name.toLowerCase().split(/\s+/).every(function(w){
 return !stop[w] && !/^(un|una|uno|due|tre|quattro|cinque|sei|pizza|pizze|ordine|ciao|buonasera|buongiorno|vorrei|volevo)$/.test(w);
 });
 if(!ok) return;
 el('customer').value = name.replace(/\b\w/g, function(c){ return c.toUpperCase(); });
 enrichFieldsFromCustomerDirectory();
 }catch(e){ warn(e); }
 }
 if(typeof bpAddExtractLayer === 'function') bpAddExtractLayer(10, async function(useAi, next){
 var text = ''; try{ text = el('voiceSmartInput').value; }catch(e){}
 var r = await next(useAi);
 guessName(text);
 try{ renderCart(); }catch(e){ warn(e); }
 return r;
 });
 else console.error('[bp] bpAddExtractLayer mancante: nome dal testo + renderCart non attivo');
 document.addEventListener('input', function(e){
 if(e.target && e.target.id === 'phone'){
 try{ if(normalizePhoneKey(e.target.value).length >= 9) enrichFieldsFromCustomerDirectory(); }catch(er){ warn(er); }
 }
 });

 /* ---------- extra rapidi dell'articolo (Ben cotta, Doppia mozzarella...) modificabili ---------- */
 var QK = 'bp_item_quick_v1';
 var QSV = 2; /* b38.306: elenchi unificati (foto grandi in Personalizza). Versione < 2 = si sostituiscono con quelli nuovi, tenendo le foto proprie per nome */
 var QDEF = {
  pizza: [['Ben cotta','🔥',0],['Poco cotta','🥖',0],['Bordo sottile','🍕',0],['Doppio impasto','🍞',2],['Poca mozzarella','🧀',0],['Doppia mozzarella','🧀',2],['Poco pomodoro','🍅',0],['Doppio pomodoro','🍅',0],['Bianca','⚪',0],['Rossa','🔴',0],['Fuori cottura','🌿',0],['Olio piccante a parte','🌶️',0],['Salsa a parte','🥫',0],['Tagliata','🔪',0],['Non tagliata','🍕',0],['A quadretti','▦',0]],
  kebab: [['Poca carne','🥩',0],['Doppia carne','🥩',2],['Carne ben cotta','🔥',0],['Solo carne','🥩',0],['Solo carne e 2 salse','🥩',0],['Doppia salsa bianca','🥛',0],['Doppia salsa piccante','🌶️',0],['Poca salsa bianca','🥛',0],['Poca salsa piccante','🌶️',0],['Senza salse','🚫',0],['Tostato','♨️',0],['Tagliato a metà','🔪',0],['Salsa bianca a parte','🥛',0],['Salsa piccante a parte','🌶️',0],['Salse a parte','🥫',0]],
  piadina: [['Ben cotta','🔥',0],['Poco cotta','🥖',0],['Poca carne','🥩',0],['Doppia carne','🥩',2],['Tagliata a metà','🔪',0],['Senza salse','🚫',0],['Doppia salsa','🥫',0],['Salsa a parte','🥫',0]],
  altro: []};
 function qClone(o){ return JSON.parse(JSON.stringify(o)); }
 function qLoad(){
  var c = null; try{ c = JSON.parse(localStorage.getItem(QK) || 'null'); }catch(e){}
  if(!c || !Array.isArray(c.pizza) || !Array.isArray(c.altro)) c = qClone(QDEF);
  if((c._sv || 0) < QSV){
   var old = c; c = {altro: Array.isArray(old.altro) ? old.altro : [], _sv: QSV, _u: old._u || 0};
   ['pizza', 'kebab', 'piadina'].forEach(function(k){
    var ph = {}; (Array.isArray(old[k]) ? old[k] : []).forEach(function(x){ if(x && x[3]) ph[String(x[0]).toLowerCase()] = x[3]; });
    c[k] = qClone(QDEF[k]).map(function(x){ var f = ph[String(x[0]).toLowerCase()]; if(f) x[3] = f; return x; });
   });
   try{ if(qkIsMgr()){ c._u = Date.now(); localStorage.setItem(QK, JSON.stringify(c)); if(window.bpQkPush) window.bpQkPush(); } }catch(e){}
  }
  if(!Array.isArray(c.kebab)) c.kebab = qClone(QDEF.kebab);
  if(!Array.isArray(c.piadina)) c.piadina = qClone(QDEF.piadina);
  /* b38.336: salse/insalata Poca-Doppia per tutto il kebab. Aggiunge SOLO quelle mancanti (per nome), non tocca le modifiche del responsabile; una volta sola (flag _k3). Insalata: solo «Poca» (la doppia non si ordina) */
  if(!c._k3){
   var KADD = [['Poca salsa bianca','🥛',0],['Doppia salsa bianca','🥛',0],['Poca salsa piccante','🌶️',0],['Doppia salsa piccante','🌶️',0],['Poca insalata','🥬',0]];
   ['kebab', 'piadina'].forEach(function(k){
    var have = {}; c[k].forEach(function(x){ have[String(x[0]).toLowerCase()] = 1; });
    KADD.forEach(function(x){ if(!have[x[0].toLowerCase()]) c[k].push(x.slice()); });
   });
   c._k3 = 1;
   try{ if(qkIsMgr()){ c._u = Date.now(); localStorage.setItem(QK, JSON.stringify(c)); if(window.bpQkPush) window.bpQkPush(); } }catch(e){}
  }
  return c;
 }
 function qSave(c){ try{ c._u = Date.now(); c._sv = QSV; localStorage.setItem(QK, JSON.stringify(c)); }catch(e){} try{ if(window.bpQkPush) window.bpQkPush(); }catch(e){} }
 window.bpQuickGet = function(kind){
 var c = qLoad(), k = String(kind || ''), L;
 if(k === 'kebab:piadina' || k === 'piadina') L = c.piadina;
 else if(k === 'kebab:pizza'){ /* b38.336: Pizza Kebab = opzioni pizza + salse/insalata/carne del kebab */
  var __nm = {}; L = c.pizza.slice(); L.forEach(function(x){ __nm[String(x[0]).toLowerCase()] = 1; });
  c.kebab.forEach(function(x){ var n = String(x[0]); if(/^(poca|poco|doppia|doppio)\s+(salsa|insalata|carne)/i.test(n) && !__nm[n.toLowerCase()]){ __nm[n.toLowerCase()] = 1; L.push(x); } });
 }
 else if(k === 'pizza') L = c.pizza;
 else if(k.indexOf('kebab') === 0 || k === 'panino') L = c.kebab;
 else L = c.altro;
 return L.map(function(x){ return [x[0], x[1] || '➕', x[2] || 0, x[3] || '']; });
 };
 var qTab = 'pizza';
 function qDraw(){
 var s = el('bpQkSheet'); if(!s) return; var c = qLoad(), L = c[qTab], canE = qkIsMgr();
 var h = '<div class="sh"><div style="display:flex;gap:8px;align-items:center"><b style="flex:1;font-size:17px">✏️ Extra rapidi · إضافات سريعة</b><button type="button" class="secondary" data-q="close">✖</button></div>' +
 '<div style="display:flex;gap:6px;margin:10px 0"><button type="button" class="' + (qTab === 'pizza' ? 'blue' : 'secondary') + '" data-q="tab" data-v="pizza">🍕 Pizze</button><button type="button" class="' + (qTab === 'kebab' ? 'blue' : 'secondary') + '" data-q="tab" data-v="kebab">🥙 Kebab</button><button type="button" class="' + (qTab === 'piadina' ? 'blue' : 'secondary') + '" data-q="tab" data-v="piadina">🫓 Piadine</button><button type="button" class="' + (qTab === 'altro' ? 'blue' : 'secondary') + '" data-q="tab" data-v="altro">🥙 Altri prodotti</button></div>' +
 '<div class="muted" style="margin-bottom:6px">Il prezzo segue «Gestione Aggiunte». · السعر حسب إعدادات الإضافات</div>';
 if(!L.length) h += '<p class="muted">Nessun extra rapido.</p>';
 L.forEach(function(x, i){
 var pic = qkPicHtml(x, 'phi qk-ph'), phH = !!pic; var tile = '<span class="qk-tile' + (phH ? ' has' : '') + '">' + (pic || '<span class="qk-em">' + esc(x[1] || '➕') + '</span>') + '<b class="qk-nm">' + esc(x[0]) + '</b></span>';
  h += '<div class="qk-item"><div class="r"><span class="n">' + tile + (x[2] ? ' <small>+' + euro(x[2]) + '</small>' : '') + '</span>' +
 (canE ? '<button type="button" class="secondary" data-q="up" data-i="' + i + '">↑</button><button type="button" class="secondary" data-q="dn" data-i="' + i + '">↓</button>' +
 '<button type="button" class="secondary" data-q="ren" data-i="' + i + '">✏️</button><button type="button" class="secondary" data-q="price" data-i="' + i + '" title="Prezzo · السعر">💶</button><button type="button" class="secondary" style="color:#b42318" data-q="del" data-i="' + i + '">🗑️</button>' : '') + '</div>' + qkActs(x, i, canE) + '</div>';
 });
 h += (canE ? '<div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="green" data-q="add">＋ Aggiungi</button><button type="button" class="secondary" data-q="rst">↺ Ripristina</button></div>' : '') + '</div>';
 s.innerHTML = h; try{ if(window.bpPhHydrate) bpPhHydrate(s); }catch(e){}
 }
 function qParse(t){ var m = String(t).trim().match(/^(\p{Extended_Pictographic}\S*)\s+(.+)$/u); return m ? [m[2].trim(), m[1], 0] : [String(t).trim(), '➕', 0]; }
 function qRedraw(){ try{ if(window.__pkQuickRedraw) window.__pkQuickRedraw(); }catch(e){ warn(e); } try{ if(typeof ssRedrawTop === 'function' && el('ssBar') && ss.stack[ss.stack.length - 1] === 'cust') ssRedrawTop(); }catch(e){ warn(e); } }
 function pickPhoto(idx){
  var inp = document.getElementById('bpQkPhoto');
  if(!inp){
   inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.id = 'bpQkPhoto';
   inp.style.display = 'none'; document.body.appendChild(inp);
   inp.addEventListener('change', function(){
    var f = inp.files && inp.files[0]; inp.value = ''; if(!f) return;
    var at = Number(inp.getAttribute('data-i'));
    var r = new FileReader();
    r.onload = function(){
     var im = new Image();
     im.onload = function(){
      var S = 160, cv = document.createElement('canvas'); cv.width = S; cv.height = S;
      var m = Math.min(im.width, im.height), g = cv.getContext('2d');
      g.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, S, S);
      var cc = qLoad(), LL = cc[qTab];
      if(LL && LL[at]){ LL[at][3] = cv.toDataURL('image/jpeg', 0.8); qSave(cc); qDraw(); qRedraw(); }
     };
     im.src = r.result;
    };
    r.readAsDataURL(f);
   });
  }
  inp.setAttribute('data-i', idx); inp.click();
}
(function(){
 var st2 = document.createElement('style');
 st2.textContent = '#bpQkSheet .r .n{display:flex;align-items:center;gap:6px}' +
  '#bpQkSheet .qk-tile{position:relative;display:flex;align-items:center;flex:1;min-width:0;min-height:58px;border-radius:12px;overflow:hidden;background:#f2f4f7;padding:0 12px;cursor:pointer}' +
  '#bpQkSheet .qk-ph{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;z-index:0}' +
  '#bpQkSheet .qk-tile.has::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.7),rgba(0,0,0,.1));z-index:1}' +
  '#bpQkSheet .qk-em{position:relative;z-index:2;font-size:22px;margin-inline-end:8px}' +
  '#bpQkSheet .qk-nm{position:relative;z-index:2;font-weight:900;font-size:17px;line-height:1.1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
  '#bpQkSheet .qk-tile.has .qk-nm{color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.85)}' +
  '#bpQkSheet .qk-x{position:absolute;top:5px;inset-inline-end:5px;z-index:3;width:28px;height:28px;padding:0;border:0;border-radius:50%;background:rgba(0,0,0,.6);color:#fff;font-size:12px}' +
  'body.dark-mode #bpQkSheet .qk-tile{background:#334155}' +
  '.pk-qk-img{width:24px;height:24px;border-radius:6px;object-fit:cover;vertical-align:middle;display:inline-block;margin-inline-end:4px}';
 document.head.appendChild(st2);
})();
/* ---------- مزامنة الإضافات السريعة + ترتيبها مع كل الأجهزة (bp36_data · quick_extras) ---------- */
  var QK_LAYOUT = 'bp_ext_layout_v1', QK_REMOTE = 'quick_extras', qkPushT = 0;
  function qkPicHtml(x, cls){
    try{ if(window.bpPhIsCustom && window.bpPh && bpPhIsCustom(x[0])){ var p = bpPh(x[0], ''); if(p) return p; } }catch(e){}
    return x[3] ? '<img class="' + cls + '" alt="" src="' + x[3] + '">' : '';
  }
  window.bpQkPicHtml = qkPicHtml;
  function qkActs(x, i, canE){
    if(!canE) return '';
    var nm = esc(x[0]), has = !!qkPicHtml(x, 'x');
    return '<div class="qk-acts">' +
     '<label title="Scatta foto · صوّر بالكاميرا">📷<input type="file" accept="image/*" capture="environment" data-qkf="' + nm + '" hidden></label>' +
     '<label title="Dalla galleria · من المعرض">🖼️<input type="file" accept="image/*" data-qkf="' + nm + '" hidden></label>' +
     (has ? '<button type="button" data-q="nophoto" data-i="' + i + '" title="Togli foto">🚫</button>' : '') +
     '</div>';
  }
  document.addEventListener('change', function(e){
    var f = e.target;
    if(!f || !f.getAttribute || f.getAttribute('data-qkf') === null) return;
    var file = f.files && f.files[0], nm = f.getAttribute('data-qkf');
    f.value = '';
    if(!file || !qkIsMgr() || !window.bpPhSet) return;
    window.bpPhSet(nm, file).then(function(){
      var cc = qLoad(), LL = cc[qTab] || [], changed = false;
      LL.forEach(function(x){ if(String(x[0]) === nm && x[3]){ delete x[3]; changed = true; } });
      if(changed) qSave(cc);
      qDraw(); qRedraw();
    }).catch(function(){ alert('Foto non valida, riprova.'); });
  });
  (function(){
   var st3 = document.createElement('style');
   st3.textContent = '#bpQkSheet .qk-item{border-bottom:1px solid #eaecf0;padding:4px 0 8px}' +
    '#bpQkSheet .qk-item .r{border-bottom:0}' +
    '#bpQkSheet .qk-acts{display:flex;gap:6px;padding:4px 0 0 0}' +
    '#bpQkSheet .qk-acts>*{padding:7px 12px;border-radius:10px;border:0;background:#eef1f5;cursor:pointer;font-size:16px;line-height:1;display:inline-flex;align-items:center}' +
    '#bpQkSheet .qk-acts input{display:none}' +
    '#bpQkSheet .qk-tile .ph{position:absolute;inset:0;z-index:0;display:block;width:100%;height:100%;padding:0;margin:0;border:0;background:none}' +
    '#bpQkSheet .qk-tile .phi{width:100%;height:100%;object-fit:cover;display:block}' +
    '.pk-qk .ph{display:inline-block;width:24px;height:24px;vertical-align:middle;margin-inline-end:4px;padding:0;border:0}' +
    '.pk-qk .phi{width:24px;height:24px;border-radius:6px;object-fit:cover;display:inline-block}';
   document.head.appendChild(st3);
  })();
  function qkIsMgr(){ try{ var r = window.BP_ROLE; if(r === undefined) r = BP_ROLE; return r === 'manager'; }catch(e){ return false; } }
  window.bpIsMgrRole = qkIsMgr;
  function qkLayout(){ try{ return JSON.parse(localStorage.getItem(QK_LAYOUT) || 'null'); }catch(e){ return null; } }
  function qkStamp(){ return Math.max((qLoad()._u || 0), ((qkLayout() || {})._u || 0)); }
  function qkDoPush(){
   try{
    if(typeof sb === 'undefined' || !sb) return;
    if(!qkIsMgr()) return;
    var row = {quick: qLoad(), layout: qkLayout(), _u: qkStamp()};
    sb.from('bp36_data').upsert({key: QK_REMOTE, data: row, updated_at: new Date().toISOString()})
      .then(function(r){ if(r && r.error) warn(r.error); }, warn);
   }catch(e){ warn(e); }
  }
  window.bpQkPush = function(){ clearTimeout(qkPushT); qkPushT = setTimeout(qkDoPush, 800); };
  function qkPull(){
   try{
    if(typeof sb === 'undefined' || !sb) return;
    sb.from('bp36_data').select('data').eq('key', QK_REMOTE).maybeSingle().then(function(r){
     if(!r || r.error) return;
     var d = r.data && r.data.data;
     if(!d){ qkDoPush(); return; }
     var remote = d._u || 0, local = qkStamp();
     if(remote > local){
      try{ if(d.quick) localStorage.setItem(QK, JSON.stringify(d.quick)); }catch(e){}
      try{ if(d.layout){ localStorage.setItem(QK_LAYOUT, JSON.stringify(d.layout)); if(window.bpLayoutReload) window.bpLayoutReload(); } }catch(e){}
      try{ var s = el('bpQkSheet'); if(s && s.classList.contains('show')) qDraw(); }catch(e){}
      qRedraw();
     } else if(local > remote) qkDoPush();
    }, warn);
   }catch(e){ warn(e); }
  }
  (function(){
   var iv = setInterval(function(){
    if(typeof sb === 'undefined' || !sb) return;
    clearInterval(iv); qkPull();
    try{ sb.channel('bp-qk').on('postgres_changes', {event: '*', schema: 'public', table: 'bp36_data', filter: 'key=eq.' + QK_REMOTE}, function(){ qkPull(); }).subscribe(); }catch(e){}
   }, 1000);
   document.addEventListener('visibilitychange', function(){ if(!document.hidden) qkPull(); });
  })();
  window.bpQuickEdit = function(kind){
 qTab = kind === 'pizza' ? 'pizza' : ((kind === 'piadina' || kind === 'kebab:piadina') ? 'piadina' : (String(kind).indexOf('kebab') === 0 || kind === 'panino' ? 'kebab' : 'altro'));
 var s = el('bpQkSheet');
 if(!s){
 s = document.createElement('div'); s.id = 'bpQkSheet'; s.className = 'no-print'; document.body.appendChild(s);
 s.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(16,24,40,.55);display:none;align-items:flex-end;justify-content:center';
 var st = document.createElement('style');
 st.textContent = '#bpQkSheet.show{display:flex!important}#bpQkSheet .sh{background:#fff;color:#101828;width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:18px 18px 0 0;padding:14px}#bpQkSheet .r{display:flex;align-items:center;gap:6px;padding:8px 0;border-bottom:1px solid #eaecf0}#bpQkSheet .r .n{flex:1;font-weight:800;min-width:0}#bpQkSheet button{padding:9px 12px;touch-action:manipulation}body.dark-mode #bpQkSheet .sh{background:#1e293b;color:#f8fafc}';
 document.head.appendChild(st);
 s.addEventListener('click', function(e){
 if(e.target === s){ s.classList.remove('show'); qRedraw(); return; }
 var b = e.target.closest('[data-q]'); if(!b) return;
 var k = b.getAttribute('data-q'), i = Number(b.getAttribute('data-i')), c = qLoad(), L = c[qTab];
 if(k === 'close'){ s.classList.remove('show'); qRedraw(); return; }
 if(k === 'tab'){ qTab = b.getAttribute('data-v'); qDraw(); return; }
 if(!qkIsMgr()) return;
  if(k === 'up' && i > 0) L.splice(i - 1, 0, L.splice(i, 1)[0]);
 else if(k === 'dn' && i < L.length - 1) L.splice(i + 1, 0, L.splice(i, 1)[0]);
 else if(k === 'photo'){ pickPhoto(i); return; }
  else if(k === 'nophoto'){ if(!confirm('Rimuovere la foto?')) return; var nmx = L[i][0]; delete L[i][3]; if(window.bpPhDel){ bpPhDel(nmx).then(function(){ qSave(c); qDraw(); qRedraw(); }); return; } }
  else if(k === 'del'){ if(!confirm('Eliminare?')) return; L.splice(i, 1); }
 else if(k === 'ren'){ var v = prompt('Emoji + nome (es. 🔥 Ben cotta):', (L[i][1] || '') + ' ' + L[i][0]); if(v && v.trim()){ var p = qParse(v); L[i] = [p[0], p[1], L[i][2] || 0, L[i][3] || '']; } }
 else if(k === 'price'){ var pv = prompt('Prezzo extra in € (0 = gratis) · السعر:', String(L[i][2] || 0)); if(pv === null) return; var pn = Number(String(pv).replace(',', '.')); if(isFinite(pn) && pn >= 0) L[i] = [L[i][0], L[i][1], Math.round(pn * 100) / 100, L[i][3] || '']; }
 else if(k === 'add'){ var t = prompt('Nome extra rapido (es. 🌶️ Salsa piccante):'); if(t && t.trim()) L.push(qParse(t)); }
 else if(k === 'rst'){ if(!confirm('Ripristinare gli extra rapidi predefiniti?')) return; c = JSON.parse(JSON.stringify(QDEF)); }
 qSave(c); qDraw(); qRedraw();
 });
 }
 qDraw(); s.classList.add('show');
 };
 document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-qedit]'); if(b){ e.preventDefault(); window.bpQuickEdit(b.getAttribute('data-qedit')); } });

 function init(){ try{ mountQuick(); mountAct(); noteInit(); paintAct(); }catch(e){ warn(e); } }
 init();
 var tries = 0, iv = setInterval(function(){ init(); drawQuick(); if(++tries > 20) clearInterval(iv); }, 1500);
 __renderOrdersHooks.push(function(){ try{ drawQuick(); }catch(e){ warn(e); } });
})();

}catch(e){ console.error("[bp] v42", e); }

/* --- script --- */

try{
