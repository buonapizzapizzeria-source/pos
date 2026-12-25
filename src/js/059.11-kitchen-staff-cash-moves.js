/* v27-operator: show who registered each order (created_by_email) + current user in header */
(function(){
 if(window.__bp27op) return; window.__bp27op = true;
 var st = document.createElement('style');
 st.textContent = '#userBar #userEmail{display:inline-block!important;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px!important;font-weight:800;background:#eff8ff;color:#175cd3;border:1px solid #b2ddff;border-radius:99px;padding:4px 10px}';
 document.head.appendChild(st);
 // (operatore sullo scontrino: ora nella funzione principale buildReceiptHtml)
})();
}catch(e){ console.error("[bp] sezione non caricata: v27 ULTRA SPEED & OFFLINE FIX PATCH", e); }

/* ---------- SEZIONE 22: blocco 21 ---------- */
try{
/* v28-login: one account per employee (visible email field, remembered emails, switch user) */
(function(){
 if(window.__bp28login) return; window.__bp28login = true;
 var pin = el('staffPin'); if(!pin) return;
 var wrap = pin.closest('.field'); if(!wrap) return;
 var KEY = 'bp_staff_emails';
 function list(){ try{ var a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
 function remember(e){
 e = (e || '').trim().toLowerCase(); if(!e) return;
 var a = list().filter(function(x){ return x !== e; }); a.unshift(e);
 try{ localStorage.setItem(KEY, JSON.stringify(a.slice(0, 8))); }catch(err){ bpWarn(err); }
 }
 var f = document.createElement('div'); f.className = 'field'; f.style.margin = '0 0 10px';
 f.innerHTML = '<label>👤 Email dipendente</label><input id="staffEmail" type="email" inputmode="email" autocomplete="off" list="staffEmailList" placeholder="nome@pizzeria.app"><datalist id="staffEmailList"></datalist>';
 wrap.parentNode.insertBefore(f, wrap);
 var inp = f.querySelector('input'), dl = f.querySelector('datalist');
 function fill(){ dl.innerHTML = list().map(function(e){ return '<option value="' + e + '">'; }).join(''); }
 fill();
 inp.value = localStorage.getItem('bp_staff_email') || list()[0] || '';
 function mirror(){ var m = el('email'); if(m) m.value = inp.value.trim(); }
 inp.addEventListener('input', mirror); mirror();
 if(typeof bpAddDirectEnterLayer !== 'function') console.error('[bp] bpAddDirectEnterLayer mancante: email dipendente non memorizzata');
 else bpAddDirectEnterLayer(30, async function(next){
 mirror();
 var r = await next();
 try{ if(!el('app').classList.contains('hidden')){ remember(inp.value); fill(); } }catch(e){ bpWarn(e); }
 return r;
 });
 var lo = document.querySelector('#userBar button[onclick*="doLogout"]');
 if(lo) lo.textContent = '🔄 Cambia utente';
 var ol = doLogout;
 doLogout = function(){ try{ el('staffPin').value = ''; }catch(e){ bpWarn(e); } return ol.apply(this, arguments); };
})();
}catch(e){ console.error("[bp] sezione non caricata: blocco 21", e); }

/* ---------- SEZIONE 24: ruoli, storia ordine, schermata cucina (v31) ---------- */
try{
var BP_ROLE = 'cashier';
var BP_TABS = {manager:['new','orders','kitchen','pizzaiolo','menu','all','turni','cassa','credit','drivers','purchases','settings'], cashier:['new','orders','kitchen','pizzaiolo','all','turni','credit','drivers'], kitchen:['kitchen','pizzaiolo','orders'], driver:['orders'], viewer:['orders','kitchen','pizzaiolo','all']};
var BP_HOME = {manager:'new', cashier:'new', kitchen:'kitchen', driver:'orders', viewer:'orders'};
function bpApplyRole(role){
 if(!BP_TABS[role]) role = 'cashier';
 BP_ROLE = role; document.body.setAttribute('data-role', role);
 try{ if(window.bpW) bpW.cls(document.documentElement, 'bp-mgr', role === 'manager'); }catch(e){} /* b38.146: نفس شرط bp-v81-mgr بس فوراً بدل التك الجاي */
 /* b38.178: chi cucina vede solo la sua schermata (account pizzaiolo* = Pizzaiolo, altri cucina = Cucina) */
 var solo = (role === 'kitchen' || role === 'pizzaiolo') ? ((role === 'pizzaiolo' || /^pizzaiolo/.test(window.BP_EMAIL || '')) ? 'pz' : 'k') : '', tabs = solo ? ['kitchen'] : BP_TABS[role];
 if(!solo && window.bpPermTabs) tabs = window.bpPermTabs(role, tabs); /* b38.240 */
 var cl = document.documentElement.classList; cl.toggle('bp-solo', !!solo); cl.toggle('bp-solo-k', solo === 'k'); cl.toggle('bp-solo-pz', solo === 'pz');
 document.querySelectorAll('.tabs [data-tab]').forEach(function(b){ b.classList.toggle('hidden', tabs.indexOf(b.getAttribute('data-tab')) < 0); });
 var u = el('userEmail'); if(u){ var base = u.getAttribute('data-base'); if(base !== null) u.textContent = base + ' · ' + role; }
 try{
 var h1 = document.querySelector('#allTab .topline h1'); if(h1){ if(!h1.hasAttribute('data-orig')) h1.setAttribute('data-orig', h1.textContent); h1.textContent = role === 'viewer' ? '👁️ Ordini di oggi · sola lettura' : h1.getAttribute('data-orig'); }
 }catch(e){ bpWarn(e); }
 var act = document.querySelector('.tabs [data-tab].active'), cur = act ? act.getAttribute('data-tab') : 'new';
 if(tabs.indexOf(cur) < 0 || (!window.__bpHomed && (role === 'kitchen' || role === 'driver' || role === 'viewer'))){ window.__bpHomed = true; switchTab(tabs.indexOf(BP_HOME[role]) < 0 && tabs.length ? tabs[0] : BP_HOME[role]); }
}
function bpAfterLogin(user){
 var email = ((user && user.email) || '').toLowerCase(), u = el('userEmail');
 if(u) u.setAttribute('data-base', u.textContent);
 window.BP_EMAIL = email;
 if(window.bpPermsLoad) window.bpPermsLoad(email); /* b38.240 */
 var ck = 'bp_role_' + email, cached = null; try{ cached = localStorage.getItem(ck); }catch(e){ bpWarn(e); }
 bpApplyRole(cached || 'cashier');
 if(!sb || !email) return;
 Promise.resolve(sb.from('staff_profiles').select('role').ilike('email', email).limit(1)).then(function(r){
 if(!r || r.error){ console.warn('[bp] ruolo non letto da staff_profiles (controlla le policy RLS):', r && r.error); return; }
 var d = r.data; if(Array.isArray(d)) d = d[0];
 var role = (d && d.role) || cached || 'cashier'; /* riga non letta (RLS/rete): mantieni il ruolo già salvato, non declassare a cassiere */ if(d && d.role){ try{ localStorage.setItem(ck, role); }catch(e){ bpWarn(e); } }
 bpApplyRole(role);
 }).catch(function(){});
}
async function bpOpenHistory(id){
 pkOpen(); el('pkTitle').textContent = '🕘 Storia ordine #' + id;
 el('pkTop').className = 'pk-top'; el('pkTop').innerHTML = ''; el('pkTop').onclick = null; el('pkBody').onclick = null; el('pkSum').innerHTML = '';
 var b = el('pkBody'); b.innerHTML = '<p class="muted">Caricamento…</p>';
 var r; try{ r = await sb.from('order_events').select('*').eq('order_id', id).order('at', {ascending: true}); }catch(e){ r = {error: e}; }
 if(!r || r.error || !r.data){ b.innerHTML = '<p class="muted">Storia non disponibile (offline o tabella mancante).</p>'; return; }
 if(!r.data.length){ b.innerHTML = '<p class="muted">Nessun evento registrato per questo ordine.</p>'; return; }
 var prev = null;
 b.innerHTML = r.data.map(function(ev){
 var t = new Date(ev.at), hh = t.toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}), d = t.toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit'});
 var lbl = ev.event === 'created' ? '🆕 Creato' : (ev.event === 'status' ? '🔁 ' + esc(ev.from_status || '?') + ' → <b>' + esc(ev.to_status || '?') + '</b>' : '✏️ Modificato');
 var delta = prev ? ' <span class="muted">(+' + Math.max(0, Math.round((t - prev) / 60000)) + ' min)</span>' : ''; prev = t;
 return '<div class="order-item-line"><span>' + lbl + delta + '<br><span class="muted">👤 ' + esc(ev.by_email || '—') + '</span></span><strong>' + hh + ' <span class="muted">' + d + '</span></strong></div>';
 }).join('');
}
function bpDecorate(){
 ['openOrders', 'allOrders'].forEach(function(bid){
 var box = el(bid); if(!box) return;
 box.querySelectorAll('.order').forEach(function(card){
 if(card.querySelector('.bp-hist-btn')) return;
 var h3 = card.querySelector('h3'), rb = card.querySelector('.order-right'), m = h3 && /#(\d+)/.exec(h3.textContent);
 if(!m || !rb) return;
 var b = document.createElement('button'); b.type = 'button'; b.className = 'secondary btn-sm bp-hist-btn'; b.setAttribute('data-oid', m[1]); b.textContent = '🕘 Storia'; rb.appendChild(b);
 });
 });
}
['openOrders', 'allOrders'].forEach(function(bid){ var box = el(bid); if(box) new MutationObserver(bpDecorate).observe(box, {childList: true}); });
document.addEventListener('click', function(e){ var b = e.target.closest('.bp-hist-btn'); if(b) bpOpenHistory(Number(b.getAttribute('data-oid'))); });
bpDecorate();

/* === CUCINA: logica unica per TUTTI gli ordini (consegna, tavolo, ritiro/locale, online) === */
function bpKitchenMeta(o){
 var t = String(o.order_type || ''), tb = ''; try{ tb = bpTableNo(o); }catch(e){}
 var onl = !!o.online_pending || /online|web|sito/i.test(t + ' ' + String(o.source || o.channel || ''));
 var deliv = /consegna|domicilio/i.test(t) && !tb, ico, lab;
 if(tb){ ico = '🍽️'; lab = 'TAVOLO ' + tb; }
 else if(deliv){ ico = '🛵'; lab = 'CONSEGNA'; }
 else if(/tavolo|sala|locale|negozio|in\s*loco/i.test(t)){ ico = '🍽️'; lab = 'IN SALA'; }
 else { ico = '🛍️'; lab = 'RITIRO'; }
 return {deliv: deliv, table: tb, online: onl, pending: !!o.online_pending, ico: ico, lab: (onl ? '🌐 ' : '') + lab};
}
function bpKitchenNext(o, st){ /* stessa catena di stati per ogni tipo di ordine */
 if(st === 'Nuovo') return {next: 'In preparazione', lbl: '▶ INIZIA', cls: 'a'};
 if(st === 'In preparazione') return {next: 'Pronto', lbl: '✅ PRONTO', cls: 'b'};
 return bpKitchenMeta(o).deliv ? {next: 'In consegna', lbl: '🛵 IN CONSEGNA', cls: 'c'} : {next: 'Completato', lbl: '🏁 CONSEGNATO', cls: 'c'};
}
var __bpKLoaded = {};
function bpKitchenLoadItems(o){ /* righe ordine non ancora arrivate: le scarico una volta e ridisegno */
 if(__bpKLoaded[o.id] || !/^\d+$/.test(String(o.id))) return; __bpKLoaded[o.id] = 1;
 try{ sb.from('order_items').select('*').eq('order_id', o.id).then(function(r){ if(r && r.data){ itemsByOrder.set(o.id, r.data); try{ (window.renderKitchen||renderKitchen)(); }catch(e){} } }); }catch(e){}
}
var BP_STATION = 'all';
function bpStationOf(name){
 var base = splitPMR(name).baseName.toLowerCase();
 var p = allMenu.find(function(x){ return x.name.toLowerCase() === base; });
 var k = p ? getProductKind(p) : (/pizz|calzon|margherita|diavola|marinara/.test(base) ? 'pizza' : (/panin|kebab|piadin/.test(base) ? 'panino' : 'altro'));
 return k === 'pizza' ? 'forno' : ((k === 'panino' || k === 'piadina') ? 'panini' : 'altro');
}
function renderKitchen(){
 var tab = el('kitchenTab'); if(!tab) return;
 var act = orders.filter(function(o){ var s = normStatus(o.status); return (s === 'Nuovo' || s === 'In preparazione' || s === 'Pronto') && getOrderUrgencyMeta(o).type !== 'future'; }); /* tutti i tipi: consegna, tavolo, ritiro, online */
 var bd = el('kitchenCountBadge'); if(bd) bd.textContent = act.filter(function(o){ return normStatus(o.status) !== 'Pronto' && bpCucinaPlan((itemsByOrder.get(o.id) || []).filter(function(i){ return !bpIsSvc(i.product_name); })).has; }).length;
 if(tab.classList.contains('hidden')) return;
 var ST = []; /* niente filtri di postazione: la Cucina mostra solo la comanda cucina */
 el('kitchenChips').innerHTML = ST.map(function(s){ return '<button type="button" class="kt-chip' + (BP_STATION === s[0] ? ' on' : '') + '" data-st="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '<button type="button" class="kt-chip" data-fs="1">⛶</button><span class="kt-chip" style="pointer-events:none;opacity:.7">v95 · 3 blocchi</span>';
 act.sort(function(a, b){ return getOrderUrgencyMeta(a).sortMinutes - getOrderUrgencyMeta(b).sortMinutes; });
 
 /* === Contenuto = comanda cucina (motore unico bpKitchenSplit / bpKitchenHtml). Colonne per stato. === */
 function kCard(o, isNew, stName){
 var raw = itemsByOrder.get(o.id) || [];
 var items = raw.filter(function(i){ return !bpIsSvc(i.product_name); });
 var m = bpKitchenMeta(o), pt = splitTimeAndNotes(o.notes), lines;
 if(!raw.length){ bpKitchenLoadItems(o); lines = '<div class="k35-it" style="opacity:.6">Articoli in caricamento…</div>'; }
 else{
 var plan = bpCucinaPlan(items);
 if(!plan.has) return ''; /* niente kebab ne' fritti: niente da fare per la cucina (vale per ogni tipo di ordine) */
 lines = bpCucinaHtml(plan, 'tab', items, m.deliv);
 }
 var nx = bpKitchenNext(o, stName);
 var btn = m.pending
 ? '<div class="k35-note">🌐 Ordine online da confermare (scheda Ordini)</div>'
 : '<button type="button" class="k35-go ' + nx.cls + '" data-oid="' + o.id + '" data-next="' + nx.next + '">' + nx.lbl + '</button>';
 return '<div class="k35-t' + (isNew ? ' new' : '') + '"><div class="k35-th"><b>#' + o.id + '</b><span class="k35-when">' + esc(pt.time === 'Prima possibile' ? 'SUBITO' : pt.time) + '</span><span style="margin-inline-start:auto">' + m.ico + ' ' + esc(m.lab) + '</span></div>' +
 (o.customer_name && o.customer_name !== 'Cliente' ? '<div class="k35-cu">👤 ' + esc(o.customer_name) + '</div>' : '') +
 '<div class="rd-timer ok" data-id="' + o.id + '"></div>' + lines + (pt.cleanNotes ? '<div class="k35-note">📝 ' + esc(pt.cleanNotes) + '</div>' : '') + (bpPromoNames(raw).length ? '<div class="k35-note">🏷️ Promo: ' + esc(bpPromoNames(raw).join(' · ')) + '</div>' : '') + btn + '</div>';
 }
 function kCol(title, status, isNew){
 var cards = act.filter(function(o){ return normStatus(o.status) === status; }).map(function(o){ return kCard(o, isNew, status); }).filter(Boolean);
 return '<div class="k35-col"><h2>' + title + '<span>' + cards.length + '</span></h2><div class="k35-list">' + (cards.join('') || '<p class="k35-empty">Nessun ordine</p>') + '</div></div>';
 }
 var html = kCol('🔵 DA INIZIARE', 'Nuovo', true) + kCol('<img class="bp-chef" alt="" src="'+BP_IMG.chef+'"> IN PREPARAZIONE', 'In preparazione', false) + kCol('✅ PRONTI', 'Pronto', false);
 el('kitchenCols').innerHTML = html;
 if(typeof rdTickTimers === 'function') rdTickTimers();
}
el('kitchenTab').addEventListener('click', function(e){
 var c = e.target.closest('[data-st]'); if(c){ BP_STATION = c.getAttribute('data-st'); renderKitchen(); return; }
 if(e.target.closest('[data-fs]')){ try{ if(document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); }catch(err){ bpWarn(err); } return; }
 var g = e.target.closest('.kt-go, .k35-go');
 if(g){
 var oid = g.getAttribute('data-oid'); oid = /^\d+$/.test(oid) ? Number(oid) : oid;
 g.disabled = true; g.textContent = '⏳';
 Promise.resolve(updateOrderStatus(oid, g.getAttribute('data-next'))).then(function(){ try{ renderKitchen(); }catch(err){ bpWarn(err); } }, function(err){ bpWarn(err); try{ renderKitchen(); }catch(e2){} });
 }
});
}catch(e){ console.error("[bp] sezione non caricata: ruoli/storia/cucina", e); }

// --- تفعيل وضع السائق السريع وتحديث العهدة النقدية (Driver Mode Pro) ---
(function(){
 if(window.__driverModeEnhanced) return;
 window.__driverModeEnhanced = true;

 var _origApplyRole = window.bpApplyRole;
 window.bpApplyRole = function(role){
 if(typeof _origApplyRole === 'function') _origApplyRole(role);
 if(role === 'driver'){
 setTimeout(function(){
 switchTab('orders');
 // تفعيل شاشة Giro Consegna تلقائياً للسائق
 var routeBox = el('routeBuilderBox');
 if(routeBox) routeBox.classList.remove('hidden');
 
 // تعديل العنوان ليشعر السائق أنه في وضع التوصيل
 var brandTitle = document.querySelector('.brand span:nth-child(2)');
 if(brandTitle) brandTitle.innerHTML = bpBrandHtml() + ' <span class="muted">· 🛵 Modalità Autista</span>';
 }, 300);
 }
 };

 // حقن زر "تم التوصيل بلمسة واحدة" مباشرة في كروت الأوردات عند فتح الحساب كسايق
 __renderOrdersHooks.push(function(){
 if(typeof BP_ROLE !== 'undefined' && BP_ROLE === 'driver'){
 document.querySelectorAll('#openOrders .order').forEach(function(card){
 var h3 = card.querySelector('h3');
 if(!h3) return;
 var m = /#(\d+)/.exec(h3.textContent);
 if(!m) return;
 var ordId = Number(m[1]);
 var rightBox = card.querySelector('.order-right');
 if(rightBox && !card.querySelector('.driver-done-btn')){
 var doneBtn = document.createElement('button');
 doneBtn.type = 'button';
 doneBtn.className = 'green btn-sm driver-done-btn';
 doneBtn.style.cssText = 'width:100%;margin-top:6px;font-weight:900;background:linear-gradient(135deg,#16794b,#0f5132);padding:10px';
 doneBtn.innerHTML = '✅ Consegnato & Incassato';
 doneBtn.onclick = async function(){
 doneBtn.disabled = true;
 doneBtn.textContent = '⏳ Aggiornamento...';
 if(await updateOrderStatus(ordId, 'Completato') === false){ doneBtn.disabled = false; doneBtn.textContent = '✅ Consegnato & Incassato'; return; }
 // إزالة التقمص من التوصيل وتحديث الجدول
 selectedRouteOrderIds = selectedRouteOrderIds.filter(function(id){ return id !== ordId; });
 await loadOrders();
 };
 rightBox.insertBefore(doneBtn, rightBox.firstChild);
 }
 });
 }
 });
})();

// --- Cassa PRO v2 (v35): cassetto, movimenti, conteggio, POS, chiusura giornata, storico, Report Z ---
(function(){
 if(window.__cassaV2) return;
 window.__cassaV2 = true;

 var KEY = 'bp_cassa_days_v1';
 var BANKNOTES = [500, 200, 100, 50, 20, 10, 5];
 var COINS = [2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01];
 var MOVE = {
 spesa: { label: 'Spesa / uscita', icon: '🧾', sign: -1, color: '#b42318' },
 prelievo: { label: 'Prelievo', icon: '🏦', sign: -1, color: '#b54708' },
 versamento: { label: 'Versamento / entrata', icon: '➕', sign: 1, color: '#16794b' }
 };
 var CS = { date: '', D: null, st: null, seq: 0, cloud: null, pulled: {}, timer: null, timerDate: '' };

 /* ---------- CSS ---------- */
 var css = document.createElement('style');
 css.id = 'bpCassaV2Styles';
 css.textContent = `
 .cs-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:14px;margin-bottom:14px;align-items:start}
 .cs-grid>.panel{margin:0;min-width:0}
 .cs-banner{border-radius:14px;padding:12px 16px;margin-bottom:14px;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;font-weight:750;font-size:14px;border:2px solid}
 .cs-banner.open{background:#eff8ff;border-color:#84caff;color:#175cd3}
 .cs-banner.late{background:#fffaeb;border-color:#fdb022;color:#93370d}
 .cs-banner.ok{background:#ecfdf3;border-color:#6ce9a6;color:#16794b}
 .cs-warn{width:100%;background:#fef3f2;border:1px solid #fecdca;color:#b42318;border-radius:9px;padding:7px 10px;font-size:13px;font-weight:700}
 .cs-cloud{font-size:12px;font-weight:800;opacity:.9}
 .cs-line{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #e4e7ec;font-size:14px;font-weight:650}
 .cs-line:last-child{border-bottom:0}
 .cs-line input{width:140px;text-align:right;font-weight:900;padding:8px 10px}
 .cs-line .plus{color:#16794b;font-weight:900}.cs-line .minus{color:#b42318;font-weight:900}
 .cs-line.total{border-top:2px solid #101828;border-bottom:0;font-size:16px;font-weight:900;margin-top:4px;padding-top:10px}
 .cs-result{border-radius:12px;padding:12px 14px;margin-top:10px;font-weight:900;font-size:16px;text-align:center;border:2px solid #d0d5dd;background:#f8f9fb;color:#475467}
 .cs-result.ok{background:#ecfdf3;border-color:#6ce9a6;color:#16794b}
 .cs-result.over{background:#eff8ff;border-color:#84caff;color:#175cd3}
 .cs-result.short{background:#fef3f2;border-color:#fda29b;color:#b42318}
 .cs-sub{font-size:12px;color:#667085;font-weight:650;margin-top:2px}
 .cs-denoms{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;margin:6px 0 12px}
 .cs-den{background:#f8f9fb;border:1px solid #eaecf0;border-radius:10px;padding:7px 8px}
 .cs-den b{display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px}
 .cs-den b span{color:#667085;font-weight:700;font-size:11.5px}
 .cs-den input{padding:6px 8px;font-weight:800;text-align:center}
 .cs-mvform{display:grid;grid-template-columns:1fr 130px;gap:8px;margin-bottom:8px}
 .cs-mvform .full{grid-column:1/-1}
 .cs-mv{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:8px 0;border-bottom:1px dashed #e4e7ec;font-size:13.5px}
 .cs-mv:last-child{border-bottom:0}
 .cs-mv small{display:block;color:#667085;font-weight:600}
 .cs-mv button{padding:5px 9px;font-size:12px;background:#fee4e2;color:#b42318}
 .cs-table{width:100%;border-collapse:collapse;font-size:13.5px}
 .cs-table th{text-align:left;font-size:12px;color:#667085;text-transform:uppercase;padding:8px 10px;border-bottom:2px solid #e1e4e8;white-space:nowrap}
 .cs-table td{padding:8px 10px;border-bottom:1px solid #f2f4f7;white-space:nowrap}
 .cs-table .num{text-align:right;font-variant-numeric:tabular-nums}
 .cs-table tr.cur td{background:#fff5f5}
 .cs-wrap{overflow-x:auto;max-width:100%}
 .cs-chip{display:inline-block;border-radius:99px;padding:2px 10px;font-size:12px;font-weight:850}
 .cs-chip.ok{background:#ecfdf3;color:#16794b}.cs-chip.over{background:#eff8ff;color:#175cd3}.cs-chip.short{background:#fef3f2;color:#b42318}
 #csFloatHint .cs-usef{min-height:38px;padding:4px 13px;margin-inline-start:4px;border:0;border-radius:12px;background:#21140a;color:#fffdf6;font-size:14px;font-weight:800}#csFloatHint .cs-yo{margin-top:6px;color:#a32015;font-weight:800}
 .cs-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
 .cs-actions button{flex:1;min-width:150px;padding:13px 14px;font-size:15px}
 .cs-locked input,.cs-locked textarea,.cs-locked select{background:#f2f4f7!important;pointer-events:none}
 body.dark-mode .cs-line,body.dark-mode .cs-mv{border-color:#334155}
 body.dark-mode .cs-den,body.dark-mode .cs-result{background:#0f172a;border-color:#334155}
 body.dark-mode .cs-table td,body.dark-mode .cs-table th{border-color:#334155}
 body.dark-mode .cs-line.total{border-top-color:#94a3b8}
 body.dark-mode .cs-locked input,body.dark-mode .cs-locked textarea{background:#1e293b!important}
 body.dark-mode .cassa-card{background:#1e293b!important;border-color:#334155!important}
 body.dark-mode .cassa-card .c-val{color:#f8fafc!important}
 @media (max-width:640px){.cs-grid{grid-template-columns:1fr}.cs-line input{width:120px}}
 `;
 document.head.appendChild(css);

 /* ---------- utilita' ---------- */
 function warn(e){ try{ if(typeof bpWarn === 'function') bpWarn(e); }catch(x){} }
 function num(v){ var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) ? 0 : n; }
 function r2(x){ return Math.round(x * 100) / 100; }
 function d0(s){ return new Date(s + 'T00:00:00'); }
 function fmtDay(s){ return d0(s).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
 function fmtShort(s){ return d0(s).toLocaleDateString('it-IT', { weekday: 'short', day: '2-digit', month: '2-digit' }); }
 function fmtTime(iso){ return new Date(iso).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); }
 function emptyDay(){ return { float: null, moves: [], counts: {}, counted: null, pos: null, tomorrow: null, notes: '', closed: null, log: [], _u: 0 }; }
 function allDays(){ try{ return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; }catch(e){ return {}; } }
 function proposedFloat(date){
 var a = allDays(), best = null;
 Object.keys(a).forEach(function(k){
 if(k < date && a[k].closed && a[k].tomorrow != null && (!best || k > best.k)) best = { k: k, v: a[k].tomorrow };
 });
 return best;
 }
 function getDay(date){
 var raw = allDays()[date], D = raw ? Object.assign(emptyDay(), raw) : emptyDay();
 if(D.counted == null){ // migrazione dal vecchio campo "contanti reali"
 try{ var old = localStorage.getItem('bp_counted_cash_' + date); if(old !== null && old !== '') D.counted = num(old); }catch(e){}
 }
 /* b38.493: فكة البداية = فكة آخر قفلة، وبتتحدّث لوحدها لو القفلة وصلت متأخر من جهاز تاني. لو اتكتبت بالإيد (floatFrom فاضي) ما حدش يلمسها */
 if(!D.closed && (D.float == null || D.floatFrom)){ var p = proposedFloat(date); if(p){ D.float = p.v; D.floatFrom = p.k; } }
 return D;
 }
 async function who(){
 try{ var r = await sb.auth.getUser(); var u = r && r.data && r.data.user; if(u && u.email) return u.email; }catch(e){}
 var t = el('userEmail'); var s = t && t.textContent.trim();
 if(s) return s;
 try{ return localStorage.getItem('bp_staff_email') || '—'; }catch(e){ return '—'; }
 }

 /* ---------- salvataggio (locale + cloud opzionale) ---------- */
 function setCloud(v){
 CS.cloud = v;
 var c = el('csCloud');
 if(c) c.textContent = v === true ? '☁️ Sincronizzato' : (v === false ? '💾 Salvato solo su questo dispositivo' : '');
 }
 /* b38.493: جهازين فاتحين نفس اليوم. قبل الحفظ بنقرا اللي على السحابة، ولو جهاز تاني كتب بعد آخر مرة قرينا بندمج: الحركات كلها بتفضل، وكل خانة بتاخد آخر حد غيّرها. (كان آخر جهاز بيمسح شغل التاني) */
 var BK = 'bp_cash_base', QP = {}, FLD = ['float', 'floatFrom', 'counts', 'counted', 'pos', 'tomorrow', 'notes', 'closed'];
 function bases(){ try{ return JSON.parse(localStorage.getItem(BK) || '{}') || {}; }catch(e){ return {}; } }
 function setBase(date, D){ var b = bases(); b[date] = D; Object.keys(b).sort().slice(0, -4).forEach(function(k){ if(k !== date) delete b[k]; }); try{ localStorage.setItem(BK, JSON.stringify(b)); }catch(e){} }
 function same(a, b){ return JSON.stringify(a == null ? null : a) === JSON.stringify(b == null ? null : b); }
 function merge3(B, M, R){
 var o = Object.assign(emptyDay(), R); B = Object.assign(emptyDay(), B || {});
 FLD.forEach(function(k){ if(!same(M[k], B[k]) || (R[k] == null && B[k] == null)) o[k] = M[k] == null ? null : M[k]; });
 var by = function(l){ var m = {}; (l || []).forEach(function(x){ m[x.id] = x; }); return m; }, b = by(B.moves), m = by(M.moves), r = by(R.moves);
 o.moves = (R.moves || []).filter(function(x){ return m[x.id] || !b[x.id]; }).map(function(x){ return m[x.id] && b[x.id] && !same(m[x.id], b[x.id]) ? m[x.id] : x; }).concat((M.moves || []).filter(function(x){ return !r[x.id] && !b[x.id]; }));
 var seen = {}; o.log = (R.log || []).concat(M.log || []).filter(function(x){ var k = x.at + x.what; return seen[k] ? false : (seen[k] = 1); }).sort(function(x, y){ return x.at < y.at ? -1 : 1; });
 o._u = Math.max(M._u || 0, R._u || 0) + 1; return o;
 }
 function put(date, D){ var a = allDays(); a[date] = D; try{ localStorage.setItem(KEY, JSON.stringify(a)); }catch(e){ warn(e); } }
 function pushRemote(date){ return (QP[date] = (QP[date] || Promise.resolve()).then(function(){ return push1(date); })); }
 async function push1(date){
 try{
 if(typeof sb === 'undefined' || !sb) throw new Error('no-db');
 var D = allDays()[date]; if(!D) return;
 var q = await sb.from('cash_days').select('data').eq('day', date).maybeSingle(); if(q.error) throw q.error;
 var R = q.data && q.data.data, B = bases()[date]; D = allDays()[date] || D;
 if(R && (R._u || 0) !== ((B && B._u) || 0) && (R._u || 0) !== (D._u || 0)){
 var M0 = D; D = merge3(B, M0, R); put(date, D); adopt(date, M0, D);
 }
 var r = await sb.from('cash_days').upsert({ day: date, data: D, updated_at: new Date().toISOString() });
 if(r.error) throw r.error;
 setBase(date, D); setCloud(true);
 }catch(e){ setCloud(false); }
 }
 /* اليوم المفتوح قدامك ياخد نتيجة الدمج من غير ما يضيّع اللي بتكتبه دلوقتي */
 function adopt(date, M0, N){
 if(CS.date !== date || !CS.D) return; var u = CS.D._u, live = merge3(M0, CS.D, N), f = document.activeElement; if(!CS.timer) live._u = N._u; else live._u = Math.max(u || 0, N._u);
 Object.keys(live).forEach(function(k){ CS.D[k] = live[k]; });
 [['csFloat', 'float'], ['csCounted', 'counted'], ['csTomorrow', 'tomorrow'], ['csPos', 'pos'], ['csNotes', 'notes']].forEach(function(x){ var i = el(x[0]); if(i && i !== f) i.value = CS.D[x[1]] == null ? '' : CS.D[x[1]]; });
 if(CS.st) paint(false);
 }
 function busyIn(){ var a = document.activeElement, sh = el('csShell'); return !!(a && sh && sh.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName)); }
 function save(date, D){
 D._u = Date.now();
 var a = allDays(); a[date] = D;
 try{ localStorage.setItem(KEY, JSON.stringify(a)); }catch(e){ warn(e); alert('⚠️ Impossibile salvare i dati della cassa su questo dispositivo (memoria piena?).'); }
 pushRemote(date);
 }
 function schedule(){
 clearTimeout(CS.timer);
 var date = CS.date, D = CS.D;
 CS.timerDate = date;
 CS.timer = setTimeout(function(){ CS.timer = null; save(date, D); }, 500);
 }
 function flush(){
 if(CS.timer){ clearTimeout(CS.timer); CS.timer = null; if(CS.D && CS.timerDate) save(CS.timerDate, CS.D); }
 }
 async function pullRemote(date){
 /* b38.493: كانت مرة واحدة في اليوم، فالجهاز المفتوح من امبارح ما كانش بيشوف قفلة جهاز تاني. دلوقتي كل ما الكاسا تتفتح أو البرنامج يرجع قدامك */
 if(Date.now() - (CS.pulled[date] || 0) < 8000) return;
 CS.pulled[date] = Date.now();
 try{
 if(typeof sb === 'undefined' || !sb) throw new Error('no-db');
 var r = await sb.from('cash_days').select('day,data').order('day', { ascending: false }).limit(90);
 if(r.error) throw r.error;
 var a = allDays(), curChanged = false;
 (r.data || []).forEach(function(row){
 var rd = row.data || {}, ld = a[row.day];
 var cur = row.day === CS.date; if(cur && CS.timer) return; /* بيكتب دلوقتي: الدمج وقت الحفظ */
 if(!ld || (rd._u || 0) > (ld._u || 0)){ a[row.day] = rd; if(cur){ if(busyIn()){ a[row.day] = ld; CS.pulled[date] = 0; return; } curChanged = true; setBase(row.day, rd); } }
 else if(cur && (rd._u || 0) === (ld._u || 0)) setBase(row.day, rd);
 });
 try{ localStorage.setItem(KEY, JSON.stringify(a)); }catch(e){ warn(e); }
 setCloud(true);
 if(CS.D && !CS.timer && !CS.D.closed && !curChanged && (CS.D.float == null || CS.D.floatFrom)){ var nf = proposedFloat(CS.date); if(nf && (nf.v !== CS.D.float || nf.k !== CS.D.floatFrom)) curChanged = true; } /* قفلة امبارح وصلت دلوقتي */
 if(curChanged && !CS.timer){ if(busyIn()) CS.pulled[date] = 0; else { CS.D = getDay(CS.date); paint(true); } } else renderHistory();
 }catch(e){ setCloud(false); }
 }

 /* ---------- calcoli ---------- */
 function sums(D){
 var o = { in: 0, spesa: 0, prel: 0 };
 (D.moves || []).forEach(function(m){
 if(m.type === 'versamento') o.in += m.amount; else if(m.type === 'prelievo') o.prel += m.amount; else o.spesa += m.amount;
 });
 return o;
 }
 /* b38.33: carta non ancora incassata = non Completato e senza [✅ PAGATO] (stesso filtro «carta» di computeDayStats) */
 function cardOpen(st){
 var rows = (st.validOrders || []).filter(function(o){
  var pm = String(o.payment_method || '').toLowerCase();
  return !pm.includes('contanti') && !pm.includes('altro') && !pm.includes('da pagare') && normStatus(o.status) !== 'Completato' && !BP_PAID_RE.test(String(o.notes || ''));
 });
 return { rows: rows, n: rows.length, tot: r2(rows.reduce(function(a, o){ return a + bpNet(o); }, 0)) };
 }
 function cashOpen(st){
 var rows = (st.validOrders || []).filter(function(o){
  return String(o.payment_method || '').toLowerCase().includes('contanti') && normStatus(o.status) !== 'Completato' && !BP_PAID_RE.test(String(o.notes || ''));
 });
 return { rows: rows, n: rows.length, tot: r2(rows.reduce(function(a, o){ return a + bpNet(o); }, 0)) };
 }
 function cardOpenBox(c){
 var host = el('csPosExp'); if(!host) return;
 var row = host.closest('.ux-row'), b = el('csCardPend');
 if(!b){ b = document.createElement('div'); b.id = 'csCardPend'; b.className = 'bp-pend'; row.parentNode.insertBefore(b, row.nextSibling); }
 var r = c.posOpen;
 b.classList.toggle('zero', !r.n);
 if(!r.n){ b.innerHTML = '✅ Nessuna carta in sospeso: tutti gli ordini carta risultano incassati.'; return; }
 var esc = function(x){ return String(x).replace(/[&<>"]/g, function(ch){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]; }); };
 b.innerHTML = '<div class="r"><span>⏳ <b>Carta non ancora incassata</b><div class="sub">non Completato e senza «PAGATO»: non è nel totale qui sopra</div></span><b class="n">' + euro(r.tot) + '</b></div><div class="chips">' +
  r.rows.slice(0, 20).map(function(o){
   var tm = ''; try{ tm = splitTimeAndNotes(o.notes).time || ''; }catch(e){}
   var when = o.is_scheduled && o.scheduled_at ? new Date(o.scheduled_at) : null;
   if(when) tm = ('0' + when.getHours()).slice(-2) + ':' + ('0' + when.getMinutes()).slice(-2);
   else if(/^\d{1,2}:\d{2}$/.test(tm)){ var p = tm.split(':'); when = new Date(o.created_at); when.setHours(+p[0], +p[1], 0, 0); }
   var later = when && when.getTime() > Date.now();
   return '<span class="chip">💳 #' + esc(o.id) + ' · ' + euro(o.total) + (tm ? ' · ' + esc(tm) : '') + ' · ' + esc(normStatus(o.status)) + (later ? ' · 🕒 non ancora l’ora' : '') + '</span>';
  }).join('') + (r.n > 20 ? '<span class="chip">+' + (r.n - 20) + '</span>' : '') + '</div>';
 }
 function calc(){
 var D = CS.D, st = CS.st, mv = sums(D);
 var fl = D.float != null ? D.float : 0;
 var co = cashOpen(st), cashIn = r2(st.cashTotal - co.tot); /* b38.34: nel cassetto solo Completato o PAGATO */
 var expected = r2(fl + cashIn + mv.in - mv.spesa - mv.prel);
 var diff = D.counted != null ? r2(D.counted - expected) : null;
 var tom = D.tomorrow != null ? D.tomorrow : fl;
 return { fl: fl, mv: mv, cashIn: cashIn, cashOpen: co, expected: expected, diff: diff, tom: tom,
 deposit: D.counted != null ? r2(D.counted - tom) : null,
 posExp: r2(st.cardTotal - cardOpen(st).tot), posOpen: cardOpen(st), posDiff: D.pos != null ? r2(D.pos - r2(st.cardTotal - cardOpen(st).tot)) : null,
 rev: st.totalRevenue };
 }
 function diffInfo(d){
 if(d == null) return { cls: '', txt: '—' };
 if(Math.abs(d) < 0.005) return { cls: 'ok', txt: '✅ Cassa perfetta (0,00 €)' };
 return d > 0 ? { cls: 'over', txt: '📈 Eccedenza + ' + euro(d) } : { cls: 'short', txt: '📉 Ammanco ' + euro(d) };
 }

 /* ---------- struttura della pagina ---------- */
 function buildShell(){
 var uv = el('cassaUnlockedView');
 if(!uv || el('csShell')) return;
 var cur = (el('cassaDate') && el('cassaDate').value) || toLocalDateStr(new Date());
 var denomHtml = function(list){
 return '<div class="cs-denoms">' + list.map(function(d){
 var lbl = d >= 5 ? '€' + d : (d >= 1 ? '€' + d : (d * 100) + ' cent');
 return '<div class="cs-den"><b>' + lbl + ' <span id="csDenSub_' + d + '">0,00</span></b><input type="number" min="0" step="1" inputmode="numeric" id="csDen_' + d + '" placeholder="0" oninput="csCountChange()"></div>';
 }).join('') + '</div>';
 };
 uv.innerHTML = `
 <div id="csShell">
 <div class="topline">
 <h1>💰 Cassa &amp; Chiusura Giornata</h1>
 <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
 <button type="button" class="secondary btn-sm" onclick="csShiftDay(-1)" title="Giorno precedente">‹</button>
 <input type="date" id="cassaDate" value="${cur}" onchange="renderCassaReport()" style="width:auto;padding:8px 12px;font-weight:700">
 <button type="button" class="secondary btn-sm" onclick="csShiftDay(1)" title="Giorno successivo">›</button>
 <button type="button" onclick="setCassaToday()" class="secondary btn-sm">📅 Oggi</button>
 <button type="button" onclick="printCassaSummary()" class="green btn-sm">🖨️ Report Z</button>
 <button type="button" onclick="lockCassaView()" class="secondary btn-sm">🙈 Nascondi</button>
 </div>
 </div>
 <div id="csBanner"></div>
 <div id="uxKpis" class="ux-kpis"></div>

 <div class="ux-steps">
 <section class="panel ux-step s1" id="csDrawer">
 <div class="ux-sh"><span class="ux-n">1</span><div><h2>Apertura e incassi</h2><small>Fondo iniziale e contanti incassati</small></div></div>
 <div class="ux-row"><label for="csFloat">🏁 Fondo cassa iniziale<div class="cs-sub" id="csFloatHint"></div></label><input type="number" step="0.01" inputmode="decimal" id="csFloat" oninput="csRecalc()" placeholder="0,00"></div>
 <div class="ux-row"><span>💵 Incassi in contanti<div class="cs-sub" id="csCashSub"></div></span><b class="ux-plus" id="csCashSales">—</b></div>
 <div class="ux-row"><span>➕ Entrate registrate</span><b class="ux-plus" id="csIn">—</b></div>
 </section>

 <section class="panel ux-step s2" id="csMovesPanel" data-mt="spesa">
 <div class="ux-sh"><span class="ux-n">2</span><div><h2>Entrate e uscite</h2><small>Tocca il tipo, scrivi l'importo, scegli il motivo</small></div></div>
 <div class="ux-seg" id="uxMvSeg">
 <button type="button" class="in" data-t="versamento" onclick="uxMvType('versamento')">➕ Entrata</button>
 <button type="button" class="out on" data-t="spesa" onclick="uxMvType('spesa')">🧾 Spesa</button>
 <button type="button" class="wd" data-t="prelievo" onclick="uxMvType('prelievo')">🏦 Prelievo</button>
 </div>
 <select id="csMvType" style="display:none">${Object.keys(MOVE).map(function(k){ return '<option value="' + k + '"' + (k === 'spesa' ? ' selected' : '') + '>' + MOVE[k].icon + ' ' + MOVE[k].label + '</option>'; }).join('')}</select>
 <input class="ux-amt" type="number" step="0.01" min="0" inputmode="decimal" id="csMvAmt" autocomplete="off" placeholder="Importo €">
 <div class="ux-chips" id="uxMvChips">
 <button type="button" data-r="Fornitore" onclick="uxMvReason('Fornitore')">🚚 Fornitore</button>
 <button type="button" data-r="Ingredienti / materie prime" onclick="uxMvReason('Ingredienti / materie prime')">🧀 Ingredienti</button>
 <button type="button" data-r="Carburante" onclick="uxMvReason('Carburante')">⛽ Carburante</button>
 <button type="button" data-r="Collaboratori / stipendi" onclick="uxMvReason('Collaboratori / stipendi')">👷 Stipendi</button>
 <button type="button" data-r="Manutenzione" onclick="uxMvReason('Manutenzione')">🔧 Manutenzione</button>
 <button type="button" data-r="Imballaggi" onclick="uxMvReason('Imballaggi')">📦 Imballaggi</button>
 <button type="button" data-r="Versamento in banca" onclick="uxMvReason('Versamento in banca')">🏦 Banca</button>
 <button type="button" data-r="Fondo aggiuntivo" onclick="uxMvReason('Fondo aggiuntivo')">💰 Fondo</button>
 <button type="button" data-r="__other__" onclick="uxMvReason('__other__')">✏️ Altro</button>
 </div>
 <select id="csMvReasonSel" style="display:none"><option value="">—</option><option value="Fornitore">Fornitore</option><option value="Ingredienti / materie prime">Ingredienti / materie prime</option><option value="Carburante">Carburante</option><option value="Collaboratori / stipendi">Collaboratori / stipendi</option><option value="Manutenzione">Manutenzione</option><option value="Imballaggi">Imballaggi</option><option value="Versamento in banca">Versamento in banca</option><option value="Fondo aggiuntivo">Fondo aggiuntivo</option><option value="__other__">Altro</option></select>
 <input class="ux-inp" type="text" id="csMvReason" autocomplete="off" placeholder="Scrivi il motivo…" style="display:none">
 <input class="ux-inp" type="text" id="csMvNote" autocomplete="off" placeholder="Nota (facoltativa)">
 <button type="button" class="ux-add" onclick="csAddMove()">✔ Registra</button>
 <div class="ux-tot"><span class="o">🧾 Spese <b id="csSpesa">—</b></span><span class="w">🏦 Prelievi <b id="csPrel">—</b></span></div>
 <div id="csMovesList" style="margin-top:8px"></div>
 </section>

 <section class="panel ux-step s3" id="csClosePanel">
 <div class="ux-sh"><span class="ux-n">3</span><div><h2>Conteggio e chiusura</h2><small>Conta i contanti, controlla la differenza e chiudi</small></div></div>
 <div class="ux-hero"><small>Contanti attesi nel cassetto</small><b id="csExpected">—</b></div>
 <div class="ux-row"><label for="csCounted">🪙 Contanti contati (reali)</label><input type="number" step="0.01" inputmode="decimal" id="csCounted" oninput="csRecalc()" placeholder="0,00"></div>
 <div class="cs-result" id="csDiff">—</div>
 <div class="ux-row"><label for="csTomorrow">📅 Fondo per domani<div class="cs-sub">Resta nel cassetto</div></label><input type="number" step="0.01" inputmode="decimal" id="csTomorrow" oninput="csRecalc()" placeholder="0,00"></div>
 <div class="ux-row dep"><span>💼 Da versare in banca / cassaforte</span><b id="csDeposit">—</b></div>
 <div class="ux-sep">💳 Carta / POS</div>
 <div class="ux-row"><span>Carta incassata (sistema)</span><b id="csPosExp">—</b></div>
 <div class="ux-row"><label for="csPos">Totale terminale POS<div class="cs-sub">Scontrino di chiusura del POS</div></label><input type="number" step="0.01" inputmode="decimal" id="csPos" oninput="csRecalc()" placeholder="0,00"></div>
 <div class="cs-result" id="csPosDiff">—</div>
 <div class="field" style="margin-top:10px"><label>📝 Note di chiusura</label><textarea id="csNotes" oninput="csRecalc()" placeholder="Es. ammanco per resto errato…"></textarea></div>
 <div class="cs-actions" id="csActions"></div>
 <div class="cs-sub" id="csLog" style="margin-top:8px"></div>
 </section>
 </div>

 <button type="button" class="bp-rep-only" data-noar="1" onclick="bpReportOpen()" style="width:100%;margin:12px 0;background:#1e7f4f;color:#fff;font-weight:900;min-height:52px">📊 Report Excel · صمّم تقريرك</button>
 <details class="ux-more">
 <summary>📊 Statistiche del giorno e storico chiusure</summary>
 <div id="cassaCards" class="cassa-grid" style="margin:10px 0"></div>
 <div class="grid">
 <section class="panel"><h2>🏆 Prodotti più venduti nella giornata</h2><div id="cassaTopProducts"></div></section>
 <section class="panel"><h2>📊 Dettaglio per stato</h2><div id="cassaBreakdown"></div></section>
 </div>
 <div class="cs-grid" style="margin-top:14px">
 <section class="panel"><h2>💳 Incassi per metodo di pagamento</h2><div id="csPays"></div></section>
 <section class="panel"><h2>👤 Incassi per operatore</h2><div id="csOps"></div></section>
 </div>
 <section class="panel" style="margin-top:14px">
 <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px"><h2 style="margin:0">📚 Storico chiusure</h2><button type="button" class="secondary btn-sm" onclick="csHistoryCsv()">⬇️ Esporta CSV</button></div>
 <div id="csHistory"></div>
 </section>
 </details>
 </div>`;
 }

 /* ---------- rendering ---------- */
 function card(cls, label, val, sub, color){
 return '<div class="cassa-card ' + cls + '"><div class="c-label">' + label + '</div><div class="c-val"' + (color ? ' style="color:' + color + '"' : '') + '>' + val + '</div><div class="c-sub">' + sub + '</div></div>';
 }
 function rows(map, total, color){
 var keys = Object.keys(map).sort(function(a, b){ return map[b].v - map[a].v; });
 if(!keys.length) return '<p class="muted">Nessun incasso.</p>';
 return keys.map(function(k){
 var g = map[k], p = total > 0 ? g.v / total * 100 : 0;
 return '<div style="padding:7px 0;border-bottom:1px dashed #e4e7ec"><div style="display:flex;justify-content:space-between;gap:8px"><strong>' + esc(k) + '</strong><span><b>' + euro(g.v) + '</b> <span class="muted">· ' + g.n + ' ord. · ' + p.toFixed(1).replace('.', ',') + '%</span></span></div>' +
 '<div style="height:6px;background:#f2f4f7;border-radius:99px;margin-top:4px;overflow:hidden"><div style="height:100%;width:' + p.toFixed(1) + '%;background:' + color + '"></div></div></div>';
 }).join('');
 }
 function renderBanner(){
 var D = CS.D, c = calc(), today = toLocalDateStr(new Date()), b = el('csBanner');
 if(!b) return;
 var cloud = '<span class="cs-cloud" id="csCloud">' + (CS.cloud === true ? '☁️ Sincronizzato' : (CS.cloud === false ? '💾 Salvato solo su questo dispositivo' : '')) + '</span>';
 if(D.closed){
 var drift = Math.abs(c.rev - (D.closed.snap ? D.closed.snap.rev : c.rev)) > 0.005;
 b.innerHTML = '<div class="cs-banner ok"><span>🔒 Giornata <b>chiusa</b> il ' + fmtTime(D.closed.at) + ' da <b>' + esc(D.closed.by) + '</b></span>' + cloud +
 (drift ? '<div class="cs-warn">⚠️ Dopo la chiusura gli incassi sono cambiati: ' + euro(D.closed.snap.rev) + ' alla chiusura → ' + euro(c.rev) + ' adesso. Riapri la giornata per aggiornare la chiusura.</div>' : '') + '</div>';
 } else if(CS.date < today){
 b.innerHTML = '<div class="cs-banner late"><span>⚠️ Questa giornata <b>non è stata chiusa</b>. Completa il conteggio e chiudila.</span>' + cloud + '</div>';
 } else {
 b.innerHTML = '<div class="cs-banner open"><span>🟢 Giornata <b>aperta</b> — i totali si aggiornano con gli ordini.</span>' + cloud + '</div>';
 }
 }
 function renderCards(){
 var st = CS.st, c = calc();
 var kp = el('uxKpis');
 if(kp) kp.innerHTML =
 '<div class="ux-k tot"><small>💰 Incasso netto</small><b>' + euro(st.totalRevenue) + '</b><i>' + st.validCount + ' ordini</i></div>' +
 '<div class="ux-k cash"><small>💵 Contanti incassati</small><b>' + euro(c.cashIn) + '</b><i>' + (st.cashCount - c.cashOpen.n) + ' ordini' + (c.cashOpen.n ? ' · ⏳ ' + euro(c.cashOpen.tot) : '') + '</i></div>' +
 '<div class="ux-k card"><small>💳 Carta incassata</small><b>' + euro(c.posExp) + '</b><i>' + (st.cardCount - c.posOpen.n) + ' ordini' + (c.posOpen.n ? ' · ⏳ ' + euro(c.posOpen.tot) : '') + '</i></div>' +
 '<div class="ux-k app"><small>📲 App</small><b>' + euro(st.appTotal) + '</b><i>' + st.appCount + ' ordini</i></div>' +
 (st.dueCount ? '<div class="ux-k due"><small>🕓 Da pagare</small><b>' + euro(st.dueTotal) + '</b><i>' + st.dueCount + ' ordini</i></div>' : '');
 var avg = st.validCount ? st.totalRevenue / st.validCount : 0;
 var cancV = cassaDayOrders.filter(function(o){ return normStatus(o.status) === 'Annullato'; }).reduce(function(s, o){ return s + Number(o.total || 0); }, 0);
 el('cassaCards').innerHTML =
 card('tot', '💰 TOTALE INCASSO NETTO', euro(st.totalRevenue), '✅ ' + st.validCount + ' ordini validi') +
 card('cash', '💵 CONTANTI', euro(c.cashIn), '🧾 ' + (st.cashCount - c.cashOpen.n) + ' incassati' + (c.cashOpen.n ? ' · ⏳ ' + euro(c.cashOpen.tot) + ' da incassare' : ''), 'var(--green)') +
 card('card', '💳 CARTA / POS', euro(c.posExp), '🧾 ' + (st.cardCount - c.posOpen.n) + ' incassati' + (c.posOpen.n ? ' · ⏳ ' + euro(c.posOpen.tot) + ' da incassare' : ''), 'var(--blue)') +
 card('app', '📲 APP DELIVERY', euro(st.appTotal), '🧾 ' + st.appCount + ' ordini', '#f79009') +
 card('deliv', '🛵 CONSEGNE', euro(st.delivTotal), st.delivCount + ' consegne', 'var(--purple)') +
 card('asp', '🛍️ ASPORTO / BANCO', euro(st.aspTotal), st.aspCount + ' ordini', 'var(--orange)') +
 card('', '🎯 SCONTRINO MEDIO', euro(avg), 'su ' + st.validCount + ' ordini') +
 card('', '❌ ANNULLATI', st.cancelledCount, st.cancelledCount ? 'Valore non incassato ' + euro(cancV) : 'Nessun annullamento', st.cancelledCount ? 'var(--red)' : 'var(--green)') +
 card('', '🧮 CASSETTO ATTESO', euro(c.expected), 'Fondo ' + euro(c.fl) + ' + contanti − uscite');
 }
 function renderMoves(){
 var D = CS.D, list = el('csMovesList');
 if(!list) return;
 var mv = (D.moves || []).slice().sort(function(a, b){ return b.id - a.id; });
 list.innerHTML = mv.length ? '<div class="mvx-hd"><span>Movimenti di oggi</span><em>' + mv.length + '</em></div>' + mv.map(function(m){
 var t = MOVE[m.type] || MOVE.spesa, who = String(m.by || '').split('@')[0];
 return '<div class="mvx" style="--c:' + t.color + '"><div class="mvx-ic">' + t.icon + '</div><div class="mvx-main"><b class="mvx-title" dir="auto">' + esc(m.reason) + '</b>' +
 '<div class="mvx-meta"><span class="mvx-tag">' + t.label + '</span><span>' + fmtTime(m.ts) + '</span>' + (who ? '<span>' + esc(who) + '</span>' : '') + '</div>' +
 '</div>' +
 '<div class="mvx-amt">' + (t.sign > 0 ? '+' : '\u2212') + euro(m.amount) + '</div>' + ((m.ref && window.bp36 && bp36.cashNote && bp36.cashNote(m.ref)) || m.note ? '<div class="mvx-note" dir="auto" onclick="this.classList.toggle(\'open\')"><span>' + esc((m.ref && window.bp36 && bp36.cashNote && bp36.cashNote(m.ref)) || m.note) + '</span></div>' : '') + (D.closed ? '' : '<button type="button" class="mvx-del" onclick="csDelMove(' + m.id + ')">\ud83d\uddd1 Elimina</button>') + '</div>';
 }).join('') : '<div class="mvx-empty">Nessun movimento registrato.<br>Registra qui spese, prelievi e versamenti: entrano nel calcolo del cassetto.</div>';
 }
 function renderLists(){
 var st = CS.st;
 // prodotti
 var prod = new Map();
 st.validOrders.forEach(function(o){
 (cassaDayItems.get(o.id) || []).forEach(function(i){
 if(bpIsSvc(i.product_name)) return;
 var base = splitProductAndMods(i.product_name).baseName, key = base + ' (' + (i.size || 'Normale') + ')';
 var cur = prod.get(key) || { qty: 0, tot: 0 };
 cur.qty += Number(i.quantity || 1); cur.tot += Number(i.line_total || 0); prod.set(key, cur);
 });
 });
 var top = Array.from(prod.entries()).sort(function(a, b){ return b[1].qty - a[1].qty; }).slice(0, 12);
 el('cassaTopProducts').innerHTML = top.length ? top.map(function(e, i){
 return '<div class="order-item-line" style="padding:7px 0"><span><strong>#' + (i + 1) + ' · ' + esc(e[0]) + '</strong></span><span><span class="pill">' + e[1].qty + ' pz</span> <strong>' + euro(e[1].tot) + '</strong></span></div>';
 }).join('') : '<p class="muted">Nessun prodotto venduto in questa data.</p>';
 // stati
 el('cassaBreakdown').innerHTML = ALL_STATUSES.map(function(s){
 var l = cassaDayOrders.filter(function(o){ return normStatus(o.status) === s; });
 return '<div class="order-item-line" style="padding:7px 0"><span><strong>' + esc(s) + '</strong></span><span>' + l.length + ' ordini · <strong>' + euro(l.reduce(function(a, o){ return a + Number(o.total || 0); }, 0)) + '</strong></span></div>';
 }).join('');
 // pagamenti & operatori
 var pays = {}, ops = {};
 st.validOrders.forEach(function(o){
 var t = Number(o.total || 0), p = o.payment_method || 'Contanti', u = o.created_by_email || 'Non indicato', bn = bpBn(o);
 if(bn){ (pays['Buoni pasto'] = pays['Buoni pasto'] || { n: 0, v: 0 }).n++; pays['Buoni pasto'].v += bn.tot; }
 if(!bn || bpNet(o) > 0){ (pays[p] = pays[p] || { n: 0, v: 0 }).n++; pays[p].v += bpNet(o); }
 (ops[u] = ops[u] || { n: 0, v: 0 }).n++; ops[u].v += t;
 });
 el('csPays').innerHTML = rows(pays, st.totalRevenue, 'var(--blue)');
 el('csOps').innerHTML = rows(ops, st.totalRevenue, 'var(--purple)');
 }
 function renderHistory(){
 var box = el('csHistory');
 if(!box) return;
 var a = allDays(), keys = Object.keys(a).filter(function(k){ return a[k].closed && a[k].closed.snap; }).sort().reverse().slice(0, 60);
 if(!keys.length){ box.innerHTML = '<p class="muted">Ancora nessuna giornata chiusa. Le chiusure compariranno qui.</p>'; return; }
 var tot = 0, totDiff = 0, n = 0;
 keys.slice(0, 30).forEach(function(k){ var s = a[k].closed.snap; tot += s.rev; if(s.diff != null) totDiff += s.diff; n++; });
 var di = diffInfo(r2(totDiff));
 box.innerHTML = '<div class="cs-sub" style="margin-bottom:8px">Ultime ' + n + ' chiusure: incasso totale <b>' + euro(tot) + '</b> · medio <b>' + euro(tot / n) + '</b> · saldo differenze <span class="cs-chip ' + di.cls + '">' + euro(r2(totDiff)) + '</span></div>' +
 '<div class="cs-wrap"><table class="cs-table"><thead><tr><th>Data</th><th class="num">Incasso</th><th class="num">Contanti</th><th class="num">Carta</th><th class="num">Uscite</th><th class="num">Differenza</th><th>Chiusa da</th><th></th></tr></thead><tbody>' +
 keys.map(function(k){
 var s = a[k].closed.snap, d = diffInfo(s.diff);
 return '<tr class="' + (k === CS.date ? 'cur' : '') + '"><td><b>' + fmtShort(k) + '</b></td><td class="num">' + euro(s.rev) + '</td><td class="num">' + euro(s.cash) + '</td><td class="num">' + euro(s.card) + '</td><td class="num">' + euro(s.out) + '</td><td class="num">' + (s.diff == null ? '—' : '<span class="cs-chip ' + d.cls + '">' + euro(s.diff) + '</span>') + '</td><td>' + esc(a[k].closed.by || '') + '</td><td><button type="button" class="secondary btn-sm" onclick="csOpenDay(\'' + k + '\')">Apri</button></td></tr>';
 }).join('') + '</tbody></table></div>';
 }

 function paint(resetInputs){
 var D = CS.D, active = document.activeElement, shell = el('csShell');
 var typing = !!(active && shell && shell.contains(active) && /INPUT|TEXTAREA|SELECT/.test(active.tagName));
 if(resetInputs || !typing){
 el('csFloat').value = D.float == null ? '' : D.float;
 el('csCounted').value = D.counted == null ? '' : D.counted;
 el('csTomorrow').value = D.tomorrow == null ? '' : D.tomorrow;
 el('csPos').value = D.pos == null ? '' : D.pos;
 el('csNotes').value = D.notes || '';
 BANKNOTES.concat(COINS).forEach(function(d){ var i = el('csDen_' + d); if(i) i.value = D.counts && D.counts[d] ? D.counts[d] : ''; });
 }
 var p = proposedFloat(CS.date);
 var T = function(i, a){ try{ return bpL(i, a); }catch(e){ return i; } }, fh = el('csFloatHint'), pc = p && allDays()[p.k], yd = d0(CS.date); yd.setDate(yd.getDate() - 1); yd = toLocalDateStr(yd); var yo = allDays()[yd];
 fh.setAttribute('data-noar', '1');
 fh.innerHTML = !p ? T('Contanti presenti all’apertura', 'الكاش اللي في الدرج أول اليوم') : T('Dalla chiusura di ', 'من قفلة ') + '<bdi>' + fmtShort(p.k) + ' ' + (pc.closed.at ? new Date(pc.closed.at).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}) : '') + '</bdi> · ' + esc(String(pc.closed.by || '').split('@')[0]) + ': <b><bdi>' + euro(p.v) + '</bdi></b>'
 + (!D.closed && D.float != null && Math.abs(D.float - p.v) > .005 ? ' <button type="button" class="cs-usef" onclick="csUseFloat()">' + T('Usa questo', 'استعمله') + '</button>' : '')
 + (!D.closed && yo && !yo.closed && (yo.counted != null || (yo.moves || []).length) ? '<div class="cs-yo">⚠️ ' + T('Ieri non è stato chiuso', 'يوم امبارح لسه ما اتقفلش') + ' <button type="button" class="cs-usef" onclick="csOpenDay(\'' + yd + '\')">' + T('Aprilo', 'افتحه') + '</button></div>' : '');
 el('csLog').innerHTML = (D.log || []).slice(-3).map(function(l){ return '↻ ' + fmtTime(l.at) + ' · ' + esc(l.by) + ' · ' + esc(l.what); }).join('<br>');
 var lock = !!D.closed;
 ['csDrawer', 'csMovesPanel', 'csCountPanel', 'csClosePanel'].forEach(function(id){ var n = el(id); if(n) n.classList.toggle('cs-locked', lock); });
 el('csActions').innerHTML = lock
 ? '<button type="button" class="orange" onclick="csReopen()">🔓 Riapri giornata</button><button type="button" class="green" onclick="printCassaSummary()">🖨️ Stampa Report Z</button>'
 : '<button type="button" class="green" onclick="csClose()">🔒 Chiudi giornata</button><button type="button" class="secondary" onclick="printCassaSummary()">🖨️ Report provvisorio</button>';
 renderCards(); renderMoves(); renderLists(); renderHistory();
 countSubtotals();
 recalc(false);
 }

 function countSubtotals(){
 if(!el('csCountTotal')) return 0;
 var tot = 0;
 BANKNOTES.concat(COINS).forEach(function(d){
 var q = Math.max(0, Math.floor(num(el('csDen_' + d).value)));
 tot += q * d;
 var s = el('csDenSub_' + d); if(s) s.textContent = euro(q * d).replace('\u00a0', ' ');
 });
 el('csCountTotal').textContent = euro(r2(tot));
 return r2(tot);
 }

 /* b38.165: mentre si scrive si salva solo il valore; i totali si ridisegnano una volta, alla pausa */
 function readInputs(){
 var D = CS.D;
 if(!D || D.closed) return;
 var v = function(id){ var s = el(id).value; return s === '' ? null : num(s); };
 var f0 = v('csFloat'); if(f0 !== D.float) D.floatFrom = null; D.float = f0; D.counted = v('csCounted'); D.tomorrow = v('csTomorrow'); D.pos = v('csPos'); D.notes = el('csNotes').value;
 }
 function recalc(doSave){
 var D = CS.D, st = CS.st;
 clearTimeout(CS.paintT);
 if(!D || !st || !el('csFloat')) return;
 readInputs();
 var c = calc(), d = diffInfo(c.diff), pd = diffInfo(c.posDiff);
 var put = function(id, html){ var n = el(id); if(n) n.innerHTML = html; };
 put('csCashSales', euro(c.cashIn)); put('csCashSub', (st.cashCount - c.cashOpen.n) + ' ordini incassati in contanti' + (c.cashOpen.n ? ' · ⏳ ' + euro(c.cashOpen.tot) + ' non incassati' : ''));
 put('csIn', euro(c.mv.in)); put('csSpesa', euro(c.mv.spesa)); put('csPrel', euro(c.mv.prel));
 put('csExpected', euro(c.expected)); try{ if(window.bpCsPend) window.bpCsPend(c.expected); }catch(e){}
 var r = el('csDiff'); r.className = 'cs-result ' + d.cls; r.textContent = d.txt;
 put('csDeposit', c.deposit == null ? '—' : (c.deposit < 0 ? '<span style="color:var(--red)">' + euro(c.deposit) + ' (cassetto sotto il fondo)</span>' : euro(c.deposit)));
 put('csPosExp', euro(c.posExp)); try{ cardOpenBox(c); }catch(e){ warn(e); }
 var pr = el('csPosDiff'); pr.className = 'cs-result ' + pd.cls; pr.textContent = c.posDiff == null ? '—' : (Math.abs(c.posDiff) < 0.005 ? '✅ POS allineato (0,00 €)' : (c.posDiff > 0 ? '📈 POS superiore al sistema + ' + euro(c.posDiff) : '📉 POS inferiore al sistema ' + euro(c.posDiff)));
 renderBanner();
 var cards = el('cassaCards'); if(cards && cards.lastElementChild) cards.lastElementChild.querySelector('.c-val').textContent = euro(c.expected);
 if(doSave && !D.closed) schedule();
 try{ if(window.bpCsHook) bpCsHook(); }catch(e){ warn(e); } /* b38.479: 426-bpcassa2.js */
 }
 window.csRecalc = function(){
 if(!CS.D || !CS.st || !el('csFloat')) return;
 readInputs();
 if(!CS.D.closed) schedule();
 clearTimeout(CS.paintT);
 CS.paintT = setTimeout(function(){ recalc(false); }, 350);
 };
 /* ---- UX: tipo movimento + motivo a un tocco ---- */
 function uxSync(){
 var t = (el('csMvType') || {}).value, r = (el('csMvReasonSel') || {}).value, p = el('csMovesPanel');
 if(p && t && p.getAttribute('data-mt') !== t) p.setAttribute('data-mt', t);
 Array.prototype.forEach.call(document.querySelectorAll('#uxMvSeg [data-t]'), function(b){ b.classList.toggle('on', b.getAttribute('data-t') === t); });
 Array.prototype.forEach.call(document.querySelectorAll('#uxMvChips [data-r]'), function(b){ b.classList.toggle('on', !!r && b.getAttribute('data-r') === r); });
 }
 window.uxMvType = function(t){ var s = el('csMvType'); if(s) s.value = t; uxSync(); };
 window.uxMvReason = function(v){ var s = el('csMvReasonSel'); if(!s) return; s.value = (s.value === v ? '' : v); s.dispatchEvent(new Event('change', { bubbles: true })); uxSync(); };
 setInterval(function(){ if(document.hidden) return; try{ uxSync(); }catch(e){} }, 500);

 /* ---------- azioni ---------- */
 window.csCountChange = function(){
 if(CS.D.closed || !el('csDen_500')) return;
 var counts = {};
 BANKNOTES.concat(COINS).forEach(function(d){ var q = Math.max(0, Math.floor(num(el('csDen_' + d).value))); if(q) counts[d] = q; });
 CS.D.counts = counts;
 var tot = countSubtotals();
 el('csCounted').value = tot > 0 ? tot.toFixed(2) : '';
 recalc(true);
 };
 /* v36: integrazione Acquisti -> uscita di cassa (upsert per riferimento) */
 window.bpCassaSpesa = function(date, ref, amount, reason, note, type){ /* b38.489: type = 'versamento' لتحصيل حساب قديم (174) */
 var D, live = (CS.date === date && CS.D);
 D = live ? CS.D : (allDays()[date] ? Object.assign(emptyDay(), allDays()[date]) : emptyDay());
 if(D.closed) return 'closed';
 D.moves = (D.moves || []).filter(function(m){ return m.ref !== ref; });
 if(amount > 0) D.moves.push({ id: Date.now() + Math.floor(Math.random() * 1000), ref: ref, type: type || 'spesa', amount: r2(amount), reason: reason || 'Acquisti', note: note || '', ts: new Date().toISOString(), by: type ? String((el('userEmail') || {}).textContent || '').trim() || '—' : 'Acquisti' });
 if(live){ try{ renderMoves(); recalc(false); }catch(e){ warn(e); } clearTimeout(CS.timer); CS.timer = null; }
 save(date, D);
 return 'ok';
 };
 window.csCurDrawer = function(){ return CS.D && !CS.D.closed ? {day: CS.date, moves: (CS.D.moves || []).slice()} : null; }; /* b38.187 */
 window.csAddMove = async function(){
 if(CS.adding) return; /* b38.180: doppio tocco = un solo movimento */
 CS.adding = true;
 try{
 var D = CS.D; if(D.closed) return;
 var type = el('csMvType').value, amt = num(el('csMvAmt').value), reason = el('csMvReason').value.trim();
 if(!(amt > 0)){ alert('Inserisci un importo valido.'); return; }
 if(!reason){ alert('Indica il motivo del movimento.'); return; }
 var note = el('csMvNote').value.trim();
 var L = function(it, ar){ try{ return bpL(it, ar); }catch(e){ return it; } };
 var twin = (D.moves || []).some(function(m){ return m.type === type && Math.round(m.amount * 100) === Math.round(amt * 100) && m.reason === reason && String(m.note || '').trim().toLowerCase() === note.toLowerCase(); });
 var twinOk = window.bpTwinOk; window.bpTwinOk = 0;
 if(twin && !twinOk && !confirm(L('Già registrato oggi: ', 'ده متسجل قبل كده في اليوم ده: ') + reason + ' ' + note + ' ' + euro(amt) + L('\nRegistrarlo di nuovo?', '\nتسجله تاني؟'))) return;
 var day = new Date(Date.now() - 6 * 3600000);
 if(CS.date < toLocalDateStr(day) && !confirm(L('Attenzione: stai registrando nel giorno ', 'خد بالك: انت بتسجل في يوم قديم ') + fmtDay(CS.date) + '. OK?')) return;
 var by = await who();
 D.moves.push({ id: Date.now(), type: type, amount: r2(amt), reason: reason, note: note, ts: new Date().toISOString(), by: by });
 el('csMvAmt').value = ''; el('csMvReason').value = ''; el('csMvNote').value = '';
 renderMoves(); recalc(false); clearTimeout(CS.timer); CS.timer = null; save(CS.date, D);
 }finally{ CS.adding = false; }
 };
 /* b38.487: شيل حركة من غير سؤال (التعديل من 434 بيسجّل الجديدة الأول) */
 window.csDropMove = function(id){ var D = CS.D; if(!D || D.closed) return; D.moves = D.moves.filter(function(x){ return x.id !== id; }); renderMoves(); recalc(false); clearTimeout(CS.timer); CS.timer = null; save(CS.date, D); };
 window.csDelMove = function(id){
 var D = CS.D; if(D.closed) return;
 var m = D.moves.filter(function(x){ return x.id === id; })[0];
 if(!m || !confirm(bpL('Eliminare «', 'تمسح «') + m.reason + '» ' + euro(m.amount) + bpL('?', '؟'))) return;
 D.moves = D.moves.filter(function(x){ return x.id !== id; });
 renderMoves(); recalc(false); clearTimeout(CS.timer); CS.timer = null; save(CS.date, D);
 };
 function snapshot(){
 var c = calc(), st = CS.st;
 return { rev: st.totalRevenue, cash: st.cashTotal, card: st.cardTotal, app: st.appTotal, bn: st.bnTotal, deliv: st.delivTotal, asp: st.aspTotal, n: st.validCount, canc: st.cancelledCount,
 float: c.fl, in: c.mv.in, out: r2(c.mv.spesa + c.mv.prel), spesa: c.mv.spesa, prel: c.mv.prel, expected: c.expected, counted: CS.D.counted, diff: c.diff,
 tomorrow: c.tom, deposit: c.deposit, pos: CS.D.pos, posDiff: c.posDiff };
 }
 window.csClose = async function(){
 var D = CS.D; if(D.closed) return;
 recalc(false);
 var c = calc(), openN = cassaDayOrders.filter(function(o){ return ['Completato', 'Annullato'].indexOf(normStatus(o.status)) < 0; }).length, msgs = [];
 if(D.counted == null) msgs.push('⚠️ Non hai inserito i contanti contati.');
 else if(c.diff != null && Math.abs(c.diff) >= 0.005 && !(window.bpBlind && bpBlind())) msgs.push('⚠️ Differenza di cassa: ' + euro(c.diff));
 if(openN) msgs.push('⚠️ Ci sono ' + openN + ' ordini non ancora completati.');
 if(!confirm('Chiudere la giornata del ' + fmtDay(CS.date) + '?\n\n' + (msgs.length ? msgs.join('\n') : '✅ Tutto in ordine.') + '\n\nDopo la chiusura i dati saranno bloccati (puoi riaprirla se serve).')) return;
 var by = await who();
 D.closed = { at: new Date().toISOString(), by: by, snap: snapshot() };
 (D.log = D.log || []).push({ at: D.closed.at, by: by, what: 'Chiusura giornata' });
 clearTimeout(CS.timer); CS.timer = null; save(CS.date, D);
 paint(true);
 };
 window.csReopen = async function(){
 var D = CS.D; if(!D.closed) return;
 if(!confirm('Riaprire la giornata del ' + fmtDay(CS.date) + '? La chiusura precedente verrà annullata.')) return;
 var by = await who();
 (D.log = D.log || []).push({ at: new Date().toISOString(), by: by, what: 'Riapertura giornata' });
 D.closed = null;
 save(CS.date, D);
 paint(true);
 };
 window.csUseFloat = function(){ var p = proposedFloat(CS.date); if(!p || !CS.D || CS.D.closed) return; CS.D.float = p.v; CS.D.floatFrom = p.k; el('csFloat').value = p.v; recalc(true); paint(true); };
 window.csShiftDay = function(dir){
 var i = el('cassaDate'), d = d0(i.value || toLocalDateStr(new Date()));
 d.setDate(d.getDate() + dir); i.value = toLocalDateStr(d); renderCassaReport();
 };
 window.csOpenDay = function(k){ el('cassaDate').value = k; renderCassaReport(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
 window.csHistoryCsv = function(){
 var a = allDays(), keys = Object.keys(a).filter(function(k){ return a[k].closed && a[k].closed.snap; }).sort();
 if(!keys.length){ alert('Nessuna chiusura da esportare.'); return; }
 var f = function(x){ return x == null ? '' : Number(x).toFixed(2).replace('.', ','); };
 var rows = [['Data', 'Ordini', 'Incasso', 'Contanti', 'Carta', 'Consegne', 'Asporto', 'Fondo', 'Versamenti', 'Spese', 'Prelievi', 'Atteso', 'Contato', 'Differenza', 'Fondo domani', 'Da versare', 'POS terminale', 'Diff POS', 'Chiusa da', 'Chiusa il', 'Note']];
 keys.forEach(function(k){
 var s = a[k].closed.snap;
 rows.push([k, s.n, f(s.rev), f(s.cash), f(s.card), f(s.deliv), f(s.asp), f(s.float), f(s.in), f(s.spesa), f(s.prel), f(s.expected), f(s.counted), f(s.diff), f(s.tomorrow), f(s.deposit), f(s.pos), f(s.posDiff), a[k].closed.by || '', a[k].closed.at, a[k].notes || '']);
 });
 var csv = '\ufeff' + rows.map(function(r){ return r.map(function(c){ return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(';'); }).join('\r\n');
 var l = document.createElement('a');
 l.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
 l.download = 'chiusure_cassa.csv';
 document.body.appendChild(l); l.click();
 setTimeout(function(){ URL.revokeObjectURL(l.href); l.remove(); }, 500);
 };

 /* ---------- Report Z (scontrino di chiusura) ---------- */
 window.printCassaSummary = function(){
 if(!CS.D || !CS.st) return;
 recalc(false);
 var D = CS.D, st = CS.st, c = calc(), d = diffInfo(c.diff), pd = c.posDiff;
 var L = function(label, val, strong){ var t = strong ? 'strong' : 'span'; return '<div class="rc-item"><div class="rc-item-top"><span>' + label + '</span><' + t + '>' + val + '</' + t + '></div></div>'; };
 var H = function(t){ return '<div class="rc-item" style="background:#f2f4f7;font-weight:900;text-align:center;letter-spacing:.5px">' + t + '</div>'; };
 var moves = (D.moves || []).map(function(m){ var t = MOVE[m.type] || MOVE.spesa; return L(t.icon + ' ' + esc(m.reason), (t.sign > 0 ? '+' : '−') + euro(m.amount)); }).join('');
 var html = '<div class="receipt-card"><div class="rc-header"><div class="rc-brand">' + esc(bpBrandUp()) + '</div><div class="rc-sub">REPORT Z · CHIUSURA CASSA</div></div>' +
 '<div class="rc-customer-box"><div><strong>Data:</strong> ' + esc(fmtDay(CS.date)) + '</div>' +
 '<div><strong>Stato:</strong> ' + (D.closed ? 'CHIUSA il ' + fmtTime(D.closed.at) + ' · ' + esc(D.closed.by) : 'PROVVISORIO (non chiusa)') + '</div>' +
 '<div><strong>Ordini validi:</strong> ' + st.validCount + ' (annullati: ' + st.cancelledCount + ')</div></div>' +
 '<div class="rc-items-section">' +
 H('INCASSI') + L('💵 Contanti (' + st.cashCount + ')', euro(st.cashTotal)) + L('💳 Carta (' + st.cardCount + ')', euro(st.cardTotal)) + L('📲 App Delivery (' + st.appCount + ')', euro(st.appTotal)) + (st.bnCount ? L('🎫 Buoni pasto (' + st.bnPz + ')', euro(st.bnTotal)) : '') +
 L('🛵 Consegne (' + st.delivCount + ')', euro(st.delivTotal)) + L('🛍️ Asporto (' + st.aspCount + ')', euro(st.aspTotal)) +
 H('CASSETTO CONTANTI') + L('Fondo iniziale', euro(c.fl)) + L('＋ Incassi contanti', euro(c.cashIn)) + L('＋ Versamenti', euro(c.mv.in)) +
 L('－ Spese', euro(c.mv.spesa)) + L('－ Prelievi', euro(c.mv.prel)) + L('= Atteso nel cassetto', euro(c.expected), true) + (c.cashOpen.n ? L('Contanti da incassare (' + c.cashOpen.n + ')', euro(c.cashOpen.tot)) : '') +
 L('Contato reale', D.counted == null ? 'n.d.' : euro(D.counted), true) + L('Differenza', c.diff == null ? 'n.d.' : euro(c.diff) + ' ' + (c.diff === 0 ? '✔' : (c.diff > 0 ? '(eccedenza)' : '(ammanco)')), true) +
 L('Fondo per domani', euro(c.tom)) + L('Da versare in banca', c.deposit == null ? 'n.d.' : euro(c.deposit), true) +
 (moves ? H('MOVIMENTI') + moves : '') +
 H('CARTA / POS') + L('Incassata (sistema)', euro(c.posExp)) + (c.posOpen.n ? L('Da incassare (' + c.posOpen.n + ')', euro(c.posOpen.tot)) : '') + L('Terminale POS', D.pos == null ? 'n.d.' : euro(D.pos)) + L('Differenza POS', pd == null ? 'n.d.' : euro(pd)) +
 '</div>' +
 '<div class="rc-total-bar"><span class="rc-tot-label">TOTALE GIORNATA</span><span class="rc-tot-val">' + euro(st.totalRevenue) + '</span></div>' +
 (D.notes ? '<div class="rc-customer-box"><strong>Note:</strong> ' + esc(D.notes) + '</div>' : '') +
 '<div class="rc-customer-box" style="margin-top:14px"><div>Firma responsabile: ______________________</div></div>' +
 '<div class="rc-footer">Stampato il ' + new Date().toLocaleString('it-IT') + '</div></div>';
 el('receiptContainer').innerHTML = html;
 el('detailsModal').classList.remove('hidden');
 };

 window.bpCsDays = allDays;
 window.bpCsState = function(){ return CS.D && CS.st ? { date: CS.date, D: CS.D, c: calc(), st: CS.st, orders: cassaDayOrders, items: cassaDayItems, cloud: CS.cloud } : null; };

 /* ---------- render principale (sostituisce quello base) ---------- */
 /* b38.107: niente ridisegno se i dati sono gli stessi, e mai mentre il dito sta scorrendo */
 var lastScroll = 0; window.addEventListener('scroll', function(){ lastScroll = Date.now(); }, {passive: true, capture: true});
 function still(){ return new Promise(function(ok){ (function wait(n){ if(n > 20 || Date.now() - lastScroll > 400) ok(); else setTimeout(function(){ wait(n + 1); }, 300); })(0); }); }
 function sigNow(date){ var it = []; try{ cassaDayItems.forEach(function(l, id){ it.push(id + ':' + l.map(function(i){ return i.product_name + '*' + i.quantity + '@' + i.price; }).join(',')); }); }catch(e){} return date + JSON.stringify(CS.D) + JSON.stringify(cassaDayOrders) + it.sort().join(';'); }
 window.renderCassaReport = async function(){
 var uv = el('cassaUnlockedView');
 if(!uv || uv.classList.contains('hidden')) return;
 buildShell();
 var inp = el('cassaDate');
 if(!inp.value) inp.value = toLocalDateStr(new Date());
 var date = inp.value, seq = ++CS.seq;
 if(CS.date && CS.date !== date) flush();
 await fetchCassaDay(date);
 if(seq !== CS.seq) return;
 var changed = CS.date !== date || !CS.D;
 CS.date = date;
 if(changed) CS.D = getDay(date);
 var sig = sigNow(date);
 if(!changed && sig === CS.sig && Date.now() - CS.paintedAt < 60000) return;
 if(!changed){ await still(); if(seq !== CS.seq) return; }
 CS.st = computeDayStats(cassaDayOrders);
 paint(changed);
 CS.sig = sigNow(date); CS.paintedAt = Date.now();
 pullRemote(date);
 };
 window.addEventListener('beforeunload', flush);
 document.addEventListener('visibilitychange', function(){ if(document.hidden) flush(); else fresh(); });
 /* الكاسا مفتوحة قدامك = تتحدّث كل دقيقة */
 function fresh(){ var uv = el('cassaUnlockedView'); if(CS.date && CS.D && uv && uv.offsetHeight && !document.hidden) pullRemote(CS.date); }
 setInterval(fresh, 60000);
})();

// (avviso ordine duplicato: ora bpConfirmDuplicateOrder(), chiamata da doSaveOrder)

 // --- زر Esaurito السريع لتخفيض أو إخفاء الأصناف النافدة بلمسة واحدة (v31) ---
(function(){
 if(window.__esauritoEnhanced) return;
 window.__esauritoEnhanced = true;

 // حقن زر Esaurito السريع بجوار اسم المنتج في لوحة إدارة المنيو وتعديل اللون
 var _origRenderAdminMenu = window.renderAdminMenu;
 if(typeof _origRenderAdminMenu === 'function'){
 window.renderAdminMenu = function(){
 _origRenderAdminMenu.apply(this, arguments);
 
 document.querySelectorAll('#adminMenuList .menu-admin-row').forEach(function(row){
 var actDiv = row.querySelector('.admin-actions');
 if(!actDiv || row.querySelector('.quick-esaurito-btn')) return;

 var toggleBtn = actDiv.querySelector('[data-toggle]');
 if(!toggleBtn) return;

 var esauritoQuickBtn = document.createElement('button');
 esauritoQuickBtn.type = 'button';
 esauritoQuickBtn.className = 'secondary btn-sm quick-esaurito-btn';
 esauritoQuickBtn.style.cssText = 'background:#fee4e2;color:var(--red);border:1px solid #fecdca;font-weight:900';
 esauritoQuickBtn.textContent = '🚫 Nascondi';
 
 esauritoQuickBtn.onclick = async function(){
 // استخراج معرف المنتج أو الضغط مباشرة على زر التفعيل/التعطيل الأصلي بوضع active = false
 toggleBtn.click();
 };

 actDiv.insertBefore(esauritoQuickBtn, toggleBtn);
 });
 };
 }

 // تمييز الأصناف غير المتوفرة (Esaurito) في قائمة اختيار المنتجات أو المنيو بوضع علامة واضحة
 var _origPopulateDropdown = window.populateProductDropdown;
 if(typeof _origPopulateDropdown === 'function'){
 window.populateProductDropdown = function(){
 _origPopulateDropdown.apply(this, arguments);
 var prodSel = el('productDropdownSelect');
 if(!prodSel) return;
 
 // إضافة علامة مميزة للأصناف غير النشطة أو النافدة في القائمة المنسدلة
 let activeMenu = allMenu; // يشمل الكل لتمييز النافد
 var q = (el('ddQuickFilterInput')?.value || '').toLowerCase().trim();
 var filtered = activeMenu.filter(x => {
 if(typeof category !== 'undefined' && category !== 'Tutti' && x.category !== category) return false;
 if(!q) return true;
 return (`${x.name} ${x.description||''} ${x.category||''}`).toLowerCase().includes(q);
 });

 if(filtered.length && prodSel.options.length === filtered.length){
 filtered.forEach(function(p, idx){
 if(p.active === false && prodSel.options[idx]){
 prodSel.options[idx].textContent = '🚫 [NASCOSTO] ' + prodSel.options[idx].textContent;
 prodSel.options[idx].style.color = '#b42318';
 }
 });
 }
 };
 }
})();

// (QR recensione Google: ora nella funzione principale buildReceiptHtml)

 // --- رسائل واتساب الجاهزة لكل حالة (WhatsApp Quick Actions v31) ---
(function(){
 if(window.__whatsappActionsEnhanced) return;
 window.__whatsappActionsEnhanced = true;

 __renderOrdersHooks.push(function(){
 
 document.querySelectorAll('#openOrders .order').forEach(function(card){
 var h3 = card.querySelector('h3');
 if(!h3) return;
 var m = /#(\d+)/.exec(h3.textContent);
 if(!m) return;
 var ordId = Number(m[1]);
 var ord = orders.find(function(x){ return x.id === ordId; });
 if(!ord || !ord.phone) return;

 var rightBox = card.querySelector('.order-right');
 if(rightBox && !card.querySelector('.bp-wa-menu-btn')){
 var waMenuBtn = document.createElement('button');
 waMenuBtn.type = 'button';
 waMenuBtn.className = 'green btn-sm bp-wa-menu-btn';
 waMenuBtn.style.cssText = 'background:#16a34a;color:#fff;font-weight:900;width:100%;margin-top:6px';
 waMenuBtn.innerHTML = '💬 WhatsApp Rapido';
 
 waMenuBtn.onclick = function(){
 var cleanPh = String(ord.phone).replace(/\D+/g, '');
 if(cleanPh.length === 10 && cleanPh.charAt(0) === '3') cleanPh = '39' + cleanPh;
 
 var pTime = splitTimeAndNotes(ord.notes).time;
 var st = normStatus(ord.status);
 
 var msg = `Ciao ${ord.customer_name || 'Gentile Cliente'}! 🍕\n` +
 `Ti scriviamo da *${bpBrandName()}*${bpCityTag()} per il tuo ordine *#${ord.id}*:\n` +
 `• Orario: *${pTime}*\n` +
 `• Totale: *${euro(ord.total)}*\n` +
 `• Stato attuale: *${st}*\n\n` +
 `Grazie per aver scelto la nostra pizzeria! Buon appetito! 😋`;

 window.open('https://wa.me/' + cleanPh + '?text=' + encodeURIComponent(msg), '_blank');
 };

 rightBox.appendChild(waMenuBtn);
 }
 });
 });
})();

 // --- Magazzino condiviso (Inventory v34: tabella Supabase «inventory_items» + realtime, fallback locale) ---
