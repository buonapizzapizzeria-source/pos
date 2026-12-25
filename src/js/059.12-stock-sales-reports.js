(function(){
 if(window.__inventoryEnhanced) return;
 window.__inventoryEnhanced = true;

 var TABLE = 'inventory_items', LS_KEY = 'bp_inventory_db_v1';
 var cache = [], sharedOk = null;

 var tabsBar = document.querySelector('.tabs');
 if(tabsBar && !el('tabBtnInventory')){
 var invBtn = document.createElement('button');
 invBtn.type = 'button';
 invBtn.id = 'tabBtnInventory';
 invBtn.setAttribute('data-tab', 'inventory');
 invBtn.onclick = function(){ switchTab('inventory'); };
 invBtn.innerHTML = '📦 Magazzino <span id="invAlertBadge" class="badge-count" style="background:var(--red);color:#fff">0</span>';
 tabsBar.appendChild(invBtn);
 }

 var appMain = el('app');
 if(appMain && !el('inventoryTab')){
 var invTab = document.createElement('div');
 invTab.id = 'inventoryTab';
 invTab.className = 'hidden';
 invTab.innerHTML = `
 <div class="topline">
 <h1>📦 Gestione magazzino &amp; materie prime</h1>
 <div style="display:flex;gap:8px;flex-wrap:wrap">
 <button type="button" onclick="openInventoryModal()" class="green">＋ Aggiungi materia prima</button>
 <button type="button" onclick="loadInventoryData(true)" class="secondary">🔄 Aggiorna</button>
 </div>
 </div>
 <div id="invNote" class="muted" style="margin:4px 0 10px"></div>
 <div id="inventoryStatsBar" class="stats-bar"></div>
 <div id="inventoryListContainer" class="menu-admin-list"></div>
 `;
 appMain.appendChild(invTab);
 if(typeof BP_TABS !== 'undefined'){
 if(BP_TABS.manager && BP_TABS.manager.indexOf('inventory') < 0) BP_TABS.manager.push('inventory');
 if(BP_TABS.cashier && BP_TABS.cashier.indexOf('inventory') < 0) BP_TABS.cashier.push('inventory');
 }
 }

 var DEFAULT_INVENTORY = [
 {id: 1, name: 'Farina', unit: 'Kg', stock: 45, min_alert: 10},
 {id: 2, name: 'Mozzarella', unit: 'Kg', stock: 12, min_alert: 5},
 {id: 3, name: 'Pomodoro (passata)', unit: 'Litri', stock: 25, min_alert: 8},
 {id: 4, name: 'Carne Kebab', unit: 'Kg', stock: 8, min_alert: 3},
 {id: 5, name: 'Scatole Pizza', unit: 'Pz', stock: 120, min_alert: 30},
 {id: 6, name: 'Bibite in lattina', unit: 'Pz', stock: 48, min_alert: 12}
 ];

 // ---- modalità locale (solo se la tabella condivisa non esiste) ----
 function localRead(){ try{ var a = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); return Array.isArray(a) ? a : null; }catch(e){ return null; } }
 function localWrite(items){ try{ localStorage.setItem(LS_KEY, JSON.stringify(items)); }catch(e){ alert('Impossibile salvare il magazzino su questo dispositivo.'); } }

 function setNote(){
 var n = el('invNote'); if(!n) return;
 n.textContent = sharedOk
 ? '🔗 Magazzino condiviso: le modifiche sono visibili subito su tutti i dispositivi.'
 : '⚠️ Modalità locale: la tabella «inventory_items» non è stata trovata, i dati restano solo su questo dispositivo.';
 }

 async function fetchShared(){
 if(typeof sb === 'undefined' || !sb) return null;
 var r = await sb.from(TABLE).select('*').order('name');
 if(r.error){ console.warn('[bp] magazzino condiviso non disponibile:', r.error.message); return null; }
 return r.data || [];
 }

 function subscribeRealtime(){
 if(window.__invRt || typeof sb === 'undefined' || !sb || !sb.channel) return;
 try{
 window.__invRt = sb.channel('bp-inventory')
 .on('postgres_changes', {event: '*', schema: 'public', table: TABLE}, function(){
 clearTimeout(window.__invT);
 window.__invT = setTimeout(function(){ loadInventoryData(false); }, 400);
 }).subscribe();
 }catch(e){ console.warn('[bp] realtime magazzino', e); }
 }

 window.loadInventoryData = async function(askImport){
 var rows = null;
 try{ rows = await fetchShared(); }catch(e){ console.warn('[bp] magazzino', e); }
 if(rows){
 sharedOk = true;
 if(!rows.length && askImport === true && !window.__invImportAsked){
 window.__invImportAsked = true;
 var loc = localRead();
 if(loc && loc.length && confirm('Il magazzino condiviso è vuoto.\nImportare le ' + loc.length + ' scorte salvate su questo dispositivo?')){
 var ins = await sb.from(TABLE).insert(loc.map(function(x){
 return {name: x.name, unit: x.unit || 'Pz', stock: Number(x.stock) || 0, min_alert: Number(x.min_alert) || 0};
 }));
 if(ins.error) alert('Importazione non riuscita: ' + ins.error.message);
 else rows = (await fetchShared()) || [];
 }
 }
 cache = rows;
 subscribeRealtime();
 } else {
 sharedOk = false;
 cache = localRead() || DEFAULT_INVENTORY.map(function(x){ return Object.assign({}, x); });
 }
 setNote();
 renderInventoryUI(cache);
 };

 window.renderInventoryUI = function(items){
 var listContainer = el('inventoryListContainer');
 var statsBar = el('inventoryStatsBar');
 var badge = el('invAlertBadge');
 if(!listContainer) return;

 var lowStockCount = items.filter(function(i){ return Number(i.stock) <= Number(i.min_alert); }).length;
 if(badge) badge.textContent = lowStockCount;

 if(statsBar){
 statsBar.innerHTML = `
 <div class="stat-box"><span>Totale articoli</span><strong>${items.length}</strong></div>
 <div class="stat-box"><span>Scorte basse / esaurite</span><strong style="color:${lowStockCount > 0 ? 'var(--red)' : 'var(--green)'}">${lowStockCount}</strong></div>
 `;
 }

 if(!items.length){
 listContainer.innerHTML = '<div class="panel" style="text-align:center;padding:24px"><p class="muted">Nessun articolo in magazzino. Premi «Aggiungi materia prima».</p></div>';
 return;
 }

 var openSet = window.__bpInvOpen = window.__bpInvOpen || {};
 listContainer.onclick = function(e){ var sm = e.target.closest && e.target.closest('summary'); if(sm){ var d = sm.parentNode, k = d.getAttribute('data-id'); setTimeout(function(){ if(d.open) openSet[k] = 1; else delete openSet[k]; }, 0); } };
 listContainer.innerHTML = items.map(function(item){
 var id = Number(item.id);
 var isLow = Number(item.stock) <= Number(item.min_alert);
 var stk = Math.round((Number(item.stock) || 0) * 1000) / 1000;
 return `
 <details class="inv-d ${isLow ? 'low' : ''}" data-id="${id}" ${openSet[id] ? 'open' : ''}>
 <summary><span class="inv-n">${isLow ? '⚠️ ' : ''}${esc(item.name)}</span><span class="inv-q">${esc(stk)} <small>${esc(item.unit)}</small></span><span class="inv-m">soglia ${esc(item.min_alert)}</span></summary>
 <div class="inv-b">
 <div class="price-inputs">
 <div class="mini-field" style="width:120px">
 <span>Giacenza attuale</span>
 <input type="number" step="any" value="${esc(item.stock)}" onchange="updateStockValue(${id}, this.value)">
 </div>
 <span style="font-weight:800;color:#475467">${esc(item.unit)}</span>
 </div>
 <div class="admin-actions">
 <button type="button" class="secondary btn-sm" onclick="adjustStock(${id}, 10)">＋10</button>
 <button type="button" class="secondary btn-sm" onclick="adjustStock(${id}, -5)">−5</button>
 <button type="button" class="secondary btn-sm" onclick="editInventoryItem(${id})" title="Modifica">✏️</button>
 <button type="button" class="secondary btn-sm" style="color:var(--red)" onclick="deleteInventoryItem(${id})">🗑️</button>
 </div>
 </div>
 </details>
 `;
 }).join('');
 };

 function fail(err){ alert('Operazione non riuscita: ' + (err && err.message ? err.message : err)); }

 /* b38.463: رقم معدود بالإيد = جرد: count_at بيمنع الأوردرات الأقدم من إنها تغيّره. لو العمود مش موجود في القاعدة يتحفظ من غيره. */
 async function setCounted(id, n){
 var now = new Date().toISOString(), r = await sb.from(TABLE).update({stock: n, count_at: now, updated_at: now}).eq('id', id).select('id');
 if(r.error && /count_at/.test(String(r.error.message || ''))) r = await sb.from(TABLE).update({stock: n, updated_at: now}).eq('id', id).select('id');
 if(!r.error && (r.data || []).length) cache.forEach(function(x){ if(Number(x.id) === Number(id)){ x.stock = n; x.count_at = now; } });
 return r;
 }
 window.updateStockValue = async function(id, val){
 var n = Number(val); n = isNaN(n) ? 0 : Math.max(0, n);
 if(sharedOk){
 var r = await setCounted(id, n);
 if(r.error) fail(r.error);
 } else {
 var items = localRead() || cache;
 items.forEach(function(x){ if(Number(x.id) === id) x.stock = n; });
 localWrite(items);
 }
 loadInventoryData(false);
 };

 window.adjustStock = async function(id, delta){
 if(sharedOk){
 // variazione atomica sul server: due dispositivi insieme non si sovrascrivono
 var r = await sb.rpc('inventory_adjust', {p_id: id, p_delta: delta});
 if(r.error){
 var cur = cache.filter(function(x){ return Number(x.id) === id; })[0];
 if(cur){
 var r2 = await sb.from(TABLE).update({stock: Math.max(0, Number(cur.stock || 0) + delta), updated_at: new Date().toISOString()}).eq('id', id);
 if(r2.error) fail(r2.error);
 }
 }
 } else {
 var items = localRead() || cache;
 items.forEach(function(x){ if(Number(x.id) === id) x.stock = Math.max(0, Number(x.stock || 0) + delta); });
 localWrite(items);
 }
 loadInventoryData(false);
 };

 window.deleteInventoryItem = async function(id){
 if(!confirm('Eliminare questo articolo dal magazzino?')) return;
 if(sharedOk){
 var r = await sb.from(TABLE).delete().eq('id', id);
 if(r.error) fail(r.error);
 } else {
 localWrite((localRead() || cache).filter(function(x){ return Number(x.id) !== id; }));
 }
 loadInventoryData(false);
 };

 window.openInventoryModal = async function(){
 var name, unit, stock, minAlert;
 if(window.bpItemSheet){ var sh = await window.bpItemSheet({title: '➕ Nuovo articolo', name: '', unit: 'Kg', stock: 0, min: 5, askStock: true}); if(!sh) return; name = sh.name; unit = sh.unit; stock = sh.stock; minAlert = sh.min; }
 else {
 name = prompt('Nome della nuova materia prima (es. Pomodori, Formaggio, Scatole):');
 if(!name || !name.trim()) return;
 unit = (prompt('Unità di misura (Kg, Litri, Pz):', 'Kg') || 'Kg').trim();
 stock = Number(prompt('Giacenza attuale:', '20')); if(isNaN(stock)) stock = 0;
 minAlert = Number(prompt('Soglia minima di allarme:', '5')); if(isNaN(minAlert)) minAlert = 5;
 }
 if(sharedOk){
 var r = await sb.from(TABLE).insert({name: name.trim(), unit: unit, stock: Math.max(0, stock), min_alert: minAlert});
 if(r.error) fail(r.error);
 } else {
 var items = localRead() || cache;
 items.push({id: Date.now(), name: name.trim(), unit: unit, stock: stock, min_alert: minAlert});
 localWrite(items);
 }
 loadInventoryData(false);
 };

 window.editInventoryItem = async function(id){
 var cur = cache.filter(function(x){ return Number(x.id) === id; })[0];
 if(!cur) return;
 var name, unit, minAlert;
 if(window.bpItemSheet){ var sh2 = await window.bpItemSheet({title: '✏️ Modifica articolo', name: cur.name, unit: cur.unit || 'Pz', min: cur.min_alert, askStock: false}); if(!sh2) return; name = sh2.name; unit = sh2.unit; minAlert = sh2.min; }
 else {
 name = prompt('Nome materia prima:', cur.name);
 if(name === null) return; // Annulla = nessuna modifica
 name = name.trim();
 if(!name){ alert('Il nome non può essere vuoto.'); return; }
 unit = prompt('Unità di misura (Kg, Litri, Pz):', cur.unit || 'Pz');
 if(unit === null) return;
 unit = unit.trim() || cur.unit || 'Pz';
 var minRaw = prompt('Soglia minima di allarme:', cur.min_alert);
 if(minRaw === null) return;
 minAlert = Number(String(minRaw).replace(',', '.'));
 if(isNaN(minAlert) || minAlert < 0){ alert('Soglia non valida.'); return; }
 }

 if(sharedOk){
 var r = await sb.from(TABLE).update({name: name, unit: unit, min_alert: minAlert, updated_at: new Date().toISOString()}).eq('id', id);
 if(r.error) fail(r.error);
 } else {
 var items = localRead() || cache;
 items.forEach(function(x){ if(Number(x.id) === id){ x.name = name; x.unit = unit; x.min_alert = minAlert; } });
 localWrite(items);
 }
 loadInventoryData(false);
 };

 /* v37: API usata dagli Acquisti per caricare/scaricare le scorte */
 function r3(x){ return Math.round(x * 1000) / 1000; }
 async function adjQuiet(id, delta){
 id = Number(id); delta = r3(Number(delta) || 0); if(!delta) return true;
 if(sharedOk){
 var r = await sb.rpc('inventory_adjust', {p_id: id, p_delta: delta});
 if(r.error){
 var cur = cache.filter(function(x){ return Number(x.id) === id; })[0]; if(!cur) return false;
 var r2 = await sb.from(TABLE).update({stock: Math.max(0, r3(Number(cur.stock || 0) + delta)), updated_at: new Date().toISOString()}).eq('id', id);
 if(r2.error) return false;
 }
 return true;
 }
 var items = localRead() || cache, ok = false;
 items.forEach(function(x){ if(Number(x.id) === id){ x.stock = Math.max(0, r3(Number(x.stock || 0) + delta)); ok = true; } });
 localWrite(items); return ok;
 }
 window.bpInvApi = {
 list: function(){ return cache.slice(); },
 adjust: adjQuiet,
 count: async function(id, n){ if(!sharedOk) return false; var r = await setCounted(id, Math.max(0, r3(Number(n) || 0))); if(r.error){ console.warn('[bp] conta', r.error.message); return false; } var okC = (r.data || []).length > 0; if(okC) try{ var ic = cache.filter(function(x){ return Number(x.id) === Number(id); })[0]; if(ic && bpScorte.kindOf(ic.name)){ var mc = {}; mc[id] = Number(n) || 0; await bpScorte.set(mc, true); } }catch(e){ console.warn('[scorte]', e); } return okC; },
 reload: function(){ return loadInventoryData(false); },
 create: async function(name, unit, stock, minAlert){
 name = String(name || '').trim(); if(!name) return null;
 unit = String(unit || 'Pz').trim() || 'Pz';
 if(sharedOk){
 var r = await sb.from(TABLE).insert({name: name, unit: unit, stock: Math.max(0, Number(stock) || 0), min_alert: Number(minAlert) || 0}).select().single();
 if(r.error){ fail(r.error); return null; }
 await loadInventoryData(false); return r.data.id;
 }
 var items = localRead() || cache, id = Date.now();
 items.push({id: id, name: name, unit: unit, stock: Math.max(0, Number(stock) || 0), min_alert: Number(minAlert) || 0});
 localWrite(items); await loadInventoryData(false); return id;
 }
 };

 setInterval(function(){
 var app = el('app');
 if(!(window.bpIsPeak && window.bpIsPeak())) return;
 if(app && !app.classList.contains('hidden') && typeof sb !== 'undefined' && sb) loadInventoryData(false);
 }, 300000);
})();

 // --- Programma fedeltà clienti (Loyalty v33, tradotto + dati dal database) ---
(function(){
 if(window.__loyaltyEnhanced) return;
 window.__loyaltyEnhanced = true;

 var tabsBar = document.querySelector('.tabs');
 if(tabsBar && !el('tabBtnLoyalty')){
 var loyBtn = document.createElement('button');
 loyBtn.type = 'button';
 loyBtn.id = 'tabBtnLoyalty';
 loyBtn.setAttribute('data-tab', 'loyalty');
 loyBtn.onclick = function(){ switchTab('loyalty'); };
 loyBtn.innerHTML = '👑 Fedeltà';
 tabsBar.appendChild(loyBtn);
 }

 var appMain = el('app');
 if(appMain && !el('loyaltyTab')){
 var loyTab = document.createElement('div');
 loyTab.id = 'loyaltyTab';
 loyTab.className = 'hidden';
 loyTab.innerHTML = `
 <div class="topline">
 <h1>👑 Fedeltà clienti &amp; punti</h1>
 <div style="display:flex;gap:8px;flex-wrap:wrap">
 <button type="button" onclick="loadLoyaltyData()" class="green">🔄 Aggiorna clienti</button>
 </div>
 </div>
 <div id="loyaltyMsg" class="muted" style="margin:4px 0"></div>
 <div id="loyaltyStatsBar" class="stats-bar"></div>
 <div style="margin-top:14px;position:relative">
 <input id="bpLoySearch" type="search" autocomplete="off" placeholder="🔍 Cerca per nome, telefono o via…" style="width:100%;box-sizing:border-box;padding:14px 16px;font-size:17px;font-weight:800;border:2px solid #d9c9a8;border-radius:14px;background:#fff">
 <div id="bpLoyCount" class="muted" style="margin:6px 4px 0;font-size:13px;font-weight:800"></div>
 </div>
 <div id="loyaltyListContainer" class="menu-admin-list" style="margin-top:10px"></div>
 `;
 appMain.appendChild(loyTab);
 if(typeof BP_TABS !== 'undefined'){
 if(BP_TABS.manager && BP_TABS.manager.indexOf('loyalty') < 0) BP_TABS.manager.push('loyalty');
 if(BP_TABS.cashier && BP_TABS.cashier.indexOf('loyalty') < 0) BP_TABS.cashier.push('loyalty');
 }
 }

 // ================= Dati clienti: ordini, modifica ed eliminazione (v35) =================
 var LOY = {byKey: {}, current: null, order: null, items: {}};
 function nkey(p){ return (typeof normalizePhoneKey === 'function') ? normalizePhoneKey(p) : String(p || '').replace(/\D+/g, ''); }
 function isCancelled(o){ return typeof normStatus === 'function' && normStatus(o.status) === 'Annullato'; }
 function fmtDate(d){ return d ? new Date(d).toLocaleString('it-IT', {dateStyle: 'short', timeStyle: 'short'}) : '—'; }
 function chunks(arr, n){ var out = []; for(var i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); return out; }
 function flash(msg){ var m = el('loyaltyMsg'); if(m) m.textContent = msg || ''; }

 // tutti gli ordini con telefono, a pagine da 1000 (il server limita le righe per richiesta)
 async function fetchAllOrders(){
 try{
 if(typeof sb === 'undefined' || !sb) return null;
 var cols = 'id,customer_name,phone,address,total,created_at,status,order_type,payment_method';
 var all = [];
 for(var from = 0; from < 20000; from += 1000){
 var r = await sb.from('orders').select(cols).not('phone', 'is', null)
 .order('created_at', {ascending: false}).order('id', {ascending: false}).range(from, from + 999);
 if(!r || r.error || !Array.isArray(r.data)){ if(from === 0) return null; break; }
 all = all.concat(r.data);
 if(r.data.length < 1000) break;
 }
 return all;
 }catch(e){ bpWarn(e); return null; }
 }

 // raggruppa gli ordini per telefono normalizzato (anche gli annullati, per modifica/eliminazione)
 function buildClients(allOrders){
 var groups = {};
 allOrders.forEach(function(o){
 var key = nkey(o.phone);
 if(!key || key.length < 6) return;
 (groups[key] = groups[key] || []).push(o);
 });
 var out = [];
 Object.keys(groups).forEach(function(key){
 var list = groups[key].slice().sort(function(a, b){ return String(b.created_at || '').localeCompare(String(a.created_at || '')); });
 var valid = list.filter(function(o){ return !isCancelled(o); });
 if(!valid.length) return;
 var last = valid[0];
 var addr = ''; for(var i = 0; i < valid.length; i++){ if(valid[i].address){ addr = valid[i].address; break; } }
 out.push({
 key: key, name: last.customer_name || 'Cliente senza nome', phone: last.phone, address: addr,
 totalOrders: valid.length, totalSpent: valid.reduce(function(t, o){ return t + Number(o.total || 0); }, 0),
 lastOrderDate: last.created_at || '', orders: list
 });
 });
 out.sort(function(a, b){ return b.totalOrders - a.totalOrders; });
 return out;
 }

 // ---- operazioni (senza interfaccia, testabili) ----
 // fn(part) deve restituire la risposta di Supabase; con expectAll si controlla che TUTTE le righe siano state toccate
 // (senza permessi RLS Supabase non da' errore: semplicemente non tocca nessuna riga)
 async function eachChunk(ids, size, fn, expectAll){
 for(var i = 0; i < ids.length; i += size){
 var part = ids.slice(i, i + size);
 var r = await fn(part);
 if(r && r.error) return r.error;
 if(expectAll && !(r && Array.isArray(r.data) && r.data.length === part.length))
 return {message: 'permessi insufficienti (RLS): ' + ((r && r.data) ? r.data.length : 0) + ' righe su ' + part.length + ' modificate'};
 }
 return null;
 }
 function isFkError(e){ return !!e && (e.code === '23503' || /foreign key/i.test(e.message || '')); }
 function cleanupLocal(c, patch, removeIds){
 try{
 if(typeof customerDirectory !== 'undefined'){
 if(patch){
 customerDirectory.forEach(function(x){
 if(nkey(x.phone) === c.key){
 if(patch.customer_name !== undefined) x.name = patch.customer_name;
 if(patch.phone !== undefined) x.phone = patch.phone;
 if(patch.address !== undefined) x.address = patch.address;
 }
 });
 } else {
 for(var i = customerDirectory.length - 1; i >= 0; i--){ if(nkey(customerDirectory[i].phone) === c.key) customerDirectory.splice(i, 1); }
 }
 if(typeof saveCustomerDirectoryToStorage === 'function') saveCustomerDirectoryToStorage();
 }
 if(typeof orders !== 'undefined' && Array.isArray(orders)){
 var idset = {}; c.orders.forEach(function(o){ idset[o.id] = 1; });
 if(removeIds){ for(var j = orders.length - 1; j >= 0; j--){ if(idset[orders[j].id]) orders.splice(j, 1); } }
 else if(patch){ orders.forEach(function(o){ if(idset[o.id]) Object.assign(o, patch); }); }
 }
 }catch(e){ bpWarn(e); }
 }
 async function touchSharedBook(c, patch){ // tabella opzionale «customers» (se esiste)
 try{
 var raw = [c.phone, c.key].filter(Boolean);
 for(var i = 0; i < raw.length; i++){
 var q = sb.from('customers');
 if(patch) await q.update({name: patch.customer_name, phone: patch.phone, address: patch.address}).eq('phone', raw[i]);
 else await q.delete().eq('phone', raw[i]);
 }
 }catch(e){ bpWarn(e); }
 }
 var ops = {
 // patch: solo i campi cambiati {customer_name, phone, address}
 async edit(c, patch){
 var ids = c.orders.map(function(o){ return o.id; });
 var err = await eachChunk(ids, 150, function(part){ return sb.from('orders').update(patch).in('id', part).select('id'); }, true);
 if(err) return {ok: false, error: err.message || String(err)};
 cleanupLocal(c, patch, false);
 var mapped = {name: patch.customer_name, phone: patch.phone, address: patch.address};
 await touchSharedBook(c, {customer_name: mapped.name !== undefined ? mapped.name : c.name, phone: mapped.phone !== undefined ? mapped.phone : c.phone, address: mapped.address !== undefined ? mapped.address : c.address});
 return {ok: true, updated: ids.length};
 },
 // elimina i dati personali ma conserva gli ordini (incassi e report restano corretti)
 async removeAnonymize(c){
 var patch = {customer_name: 'Cliente', phone: '', address: ''};
 var ids = c.orders.map(function(o){ return o.id; });
 var err = await eachChunk(ids, 150, function(part){ return sb.from('orders').update(patch).in('id', part).select('id'); }, true);
 if(err) return {ok: false, error: err.message || String(err)};
 cleanupLocal(c, null, false);
 var idset = {}; ids.forEach(function(i){ idset[i] = 1; });
 try{ if(typeof orders !== 'undefined') orders.forEach(function(o){ if(idset[o.id]) Object.assign(o, patch); }); }catch(e){ bpWarn(e); }
 await touchSharedBook(c, null);
 return {ok: true, anonymized: ids.length};
 },
 // elimina il cliente E tutti i suoi ordini (irreversibile)
 async removeEverything(c){
 var ids = c.orders.map(function(o){ return o.id; });
 function delOrders(){ return eachChunk(ids, 100, function(part){ return sb.from('orders').delete().in('id', part).select('id'); }, false); }
 function delChildren(){
 return eachChunk(ids, 100, function(part){ return sb.from('order_items').delete().in('order_id', part); }, false)
 .then(function(e){ return sb.from('order_events').delete().in('order_id', ids.slice(0, 100)).then(function(){ return e; }, function(){ return e; }); });
 }
 // 1) prima gli ordini: se i permessi mancano non tocchiamo le righe ordine
 var err = await delOrders();
 if(err && isFkError(err)){ // le righe collegate bloccano la cancellazione: tolgo prima quelle
 err = await delChildren();
 if(err) return {ok: false, error: 'righe ordine: ' + (err.message || err)};
 err = await delOrders();
 }
 if(err) return {ok: false, error: 'ordini: ' + (err.message || err)};
 // 2) verifica: nessun ordine deve essere rimasto
 var left = 0;
 for(var i = 0; i < ids.length; i += 100){
 var r = await sb.from('orders').select('id').in('id', ids.slice(i, i + 100));
 left += (r && r.data) ? r.data.length : 0;
 }
 if(left > 0) return {ok: false, error: 'permessi insufficienti (RLS): ' + left + ' ordini non eliminati'};
 try{ await delChildren(); }catch(e){ bpWarn(e); } // pulizia di eventuali righe orfane
 cleanupLocal(c, null, true);
 await touchSharedBook(c, null);
 return {ok: true, deleted: ids.length};
 }
 };
 window.__bpCustomerOps = ops; // esposto per i test

 // ---- interfaccia ----
 function ensureModal(){
 var m = el('bpCustModal');
 if(m) return m;
 var st = document.createElement('style');
 st.textContent = 'body.dark-mode #bpCustSheet{background:#1e293b;color:#f8fafc}#bpCustSheet input{width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;margin:2px 0 10px}.bpc-ord{border:1px solid var(--line);border-radius:12px;padding:10px;margin-bottom:8px}body.dark-mode .bpc-ord{border-color:#334155}.bpc-ord:active{background:#eef2f6}body.dark-mode .bpc-ord:active{background:#334155}#bpCustSheet .bpc-act{width:100%;margin-top:8px;padding:14px;font-size:15px}';
 document.head.appendChild(st);
 m = document.createElement('div');
 m.id = 'bpCustModal';
 m.style.cssText = 'position:fixed;inset:0;background:rgba(16,24,40,.55);z-index:9999;display:none;align-items:flex-end;justify-content:center';
 m.innerHTML = '<div id="bpCustSheet" style="background:#fff;width:100%;max-width:640px;max-height:92vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px"></div>';
 m.addEventListener('click', function(ev){ if(ev.target === m) closeCustomerModal(); });
 m.firstChild.addEventListener('click', onSheetClick);
 document.body.appendChild(m);
 return m;
 }
 window.closeCustomerModal = function(){
 var m = el('bpCustModal'); if(m) m.style.display = 'none';
 document.body.style.overflow = ''; LOY.current = null;
 };
 function headHtml(c){
 return '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">' +
 '<div><div style="font-size:18px;font-weight:900">👤 ' + esc(c.name) + '</div>' +
 '<div class="muted">📞 ' + esc(c.phone) + (c.address ? ' · 📍 ' + esc(c.address) : '') + '</div>' +
 '<div class="muted">' + c.totalOrders + ' ordini · ' + euro(c.totalSpent) + ' totale</div></div>' +
 '<button type="button" class="secondary btn-sm" data-bpc="close">✕</button></div>';
 }
 function renderSheet(c, mode){
 var sh = el('bpCustSheet'); if(!sh) return;
 LOY.current = c;
 var html = headHtml(c);
 if(mode === 'edit'){
 html += '<h3 style="margin:14px 0 6px">✏️ Modifica dati cliente</h3>' +
 '<label>Nome</label><input id="bpcName" value="' + esc(c.name) + '">' +
 '<label>Telefono</label><input id="bpcPhone" inputmode="tel" value="' + esc(c.phone) + '">' +
 '<label>Indirizzo</label><input id="bpcAddr" value="' + esc(c.address || '') + '">' +
 '<div class="muted" style="margin-bottom:10px">I nuovi dati verranno applicati a tutti i ' + c.orders.length + ' ordini di questo cliente.</div>' +
 '<div style="display:flex;gap:8px"><button type="button" class="green" data-bpc="save">💾 Salva</button>' +
 '<button type="button" class="secondary" data-bpc="back">Annulla</button></div>';
 } else if(mode === 'delete'){
 html += '<h3 style="margin:14px 0 6px;color:var(--red)">🗑️ Elimina cliente</h3>' +
 '<div class="panel" style="margin-bottom:10px"><b>Consigliato: elimina i dati, tieni gli ordini</b>' +
 '<div class="muted" style="margin:4px 0 8px">Nome, telefono e indirizzo vengono cancellati da tutti gli ordini. Gli incassi e i report restano corretti.</div>' +
 '<button type="button" data-bpc="del-anon">Elimina cliente (ordini anonimi)</button></div>' +
 '<div class="panel" style="margin-bottom:10px;border-color:var(--red)"><b>Elimina anche tutti gli ordini</b>' +
 '<div class="muted" style="margin:4px 0 8px">Cancella per sempre ' + c.orders.length + ' ordini e le loro righe. Gli incassi di questi ordini spariranno dai report. Non si può annullare.</div>' +
 '<button type="button" data-bpc="del-all">Elimina cliente e tutti gli ordini</button></div>' +
 '<button type="button" class="secondary" data-bpc="back">Annulla</button>';
 } else if(mode === 'order'){
 var oo = LOY.order || {};
 var its = (LOY.items && LOY.items[oo.id]) || [];
 var lines = its.filter(function(it){ return !bpIsSvc(it.product_name); }).map(function(it){
 var p = (typeof splitProductAndMods === 'function') ? splitProductAndMods(it.product_name) : {baseName: it.product_name, mods: []};
 return '<div>' + esc((it.quantity || 1) + '× ' + (window.bpIsMenu&&bpIsMenu(p)?'Menu ':'') + p.baseName + (it.size && it.size !== 'normale' ? ' (' + it.size + ')' : '')) +
 ((p.mods && p.mods.length) ? ' <span class="muted">' + esc(p.mods.join(', ')) + '</span>' : '') + '</div>';
 }).join('') || '<div class="muted">—</div>';
 html += '<button type="button" class="secondary btn-sm" data-bpc="back" style="margin-top:12px">← Torna agli ordini</button>' +
 '<div class="bpc-ord" style="margin-top:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><strong>' + bpOrd(oo.id) + ' · ' + esc(fmtDate(oo.created_at)) + '</strong><b style="color:var(--green)">' + euro(oo.total) + '</b></div>' +
 '<div class="muted">' + esc(oo.order_type || '') + ' · ' + esc(oo.payment_method || '') + '</div><div style="margin-top:6px;font-size:14px">' + lines + '</div></div>' +
 '<button type="button" class="green bpc-act" data-bpc="copy">📋 Copia nel carrello (con i dati del cliente)</button>' +
 '<button type="button" class="orange bpc-act" data-bpc="copy-send">⚡ Copia e invia subito in cucina</button>' +
 '<button type="button" class="blue bpc-act" data-bpc="receipt">🧾 Vedi scontrino</button>';
 } else {
 html += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0">' +
 '<button type="button" class="blue btn-sm" data-bpc="edit">✏️ Modifica dati</button>' +
 '<button type="button" class="secondary btn-sm" data-bpc="wa">💬 WhatsApp</button>' +
 '<button type="button" class="blue btn-sm" data-bpc="menu">📲 Invia menu online</button>' +
 '<button type="button" class="btn-sm" data-bpc="delete">🗑️ Elimina cliente</button></div>' +
 '<h3 style="margin:8px 0">📋 Ordini del cliente</h3><div id="bpcOrders" class="muted">Caricamento…</div>';
 }
 sh.innerHTML = html;
 if(!mode || mode === 'view') fillOrders(c);
 }
 async function fillOrders(c){
 var list = c.orders.slice(0, 40), by = {};
 try{
 if(typeof sb !== 'undefined' && sb){
 var ids = list.map(function(o){ return o.id; });
 for(var i = 0; i < ids.length; i += 100){
 var r = await sb.from('order_items').select('order_id,product_name,quantity,size').in('order_id', ids.slice(i, i + 100));
 ((r && r.data) || []).forEach(function(it){ (by[it.order_id] = by[it.order_id] || []).push(it); });
 }
 }
 }catch(e){ bpWarn(e); }
 var box = el('bpcOrders');
 if(!box || LOY.current !== c) return; // finestra chiusa o cambiata nel frattempo
 LOY.items = by;
 box.className = '';
 box.innerHTML = '<div class="muted" style="margin-bottom:6px">👆 Tocca un ordine per copiarlo, reinviarlo in cucina o vederne lo scontrino</div>' + list.map(function(o){
 var items = (by[o.id] || []).filter(function(it){ return !bpIsSvc(it.product_name); }).map(function(it){
 var p = (typeof splitProductAndMods === 'function') ? splitProductAndMods(it.product_name) : {baseName: it.product_name};
 return esc((it.quantity || 1) + '× ' + (window.bpIsMenu&&bpIsMenu(p)?'Menu ':'') + p.baseName + (it.size && it.size !== 'normale' ? ' (' + it.size + ')' : ''));
 }).join('; ') || '—';
 return '<div class="bpc-ord" data-bpc="order" data-oid="' + esc(o.id) + '" style="cursor:pointer"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><strong>#' + esc(o.id) + ' · ' + esc(fmtDate(o.created_at)) + '</strong><b style="color:var(--green)">' + euro(o.total) + '</b></div>' +
 '<div class="muted">' + esc(o.order_type || '') + ' · ' + esc(o.payment_method || '') + ' · <span class="pill">' + esc(normStatus(o.status)) + '</span></div>' +
 '<div style="margin-top:4px;font-size:13px">' + items + '</div></div>';
 }).join('') + (c.orders.length > 40 ? '<div class="muted">… e altri ' + (c.orders.length - 40) + ' ordini più vecchi</div>' : '');
 }
 window.openCustomerModal = function(key){
 var c = LOY.byKey[key]; if(!c) return;
 ensureModal().style.display = 'flex';
 document.body.style.overflow = 'hidden';
 renderSheet(c, 'view');
 };

 // ordine completo (con note e righe) dal database; se offline, dalla memoria
 async function loadFullOrder(id){
 var o = null, items = null;
 try{
 if(typeof sb !== 'undefined' && sb && navigator.onLine){
 var r = await sb.from('orders').select('*').eq('id', id).maybeSingle();
 if(r && !r.error && r.data) o = r.data;
 var ri = await sb.from('order_items').select('*').eq('order_id', id);
 if(ri && !ri.error && Array.isArray(ri.data)) items = ri.data;
 }
 }catch(e){ bpWarn(e); }
 if(!o && typeof orders !== 'undefined') o = orders.filter(function(x){ return x.id === id; })[0] || null;
 if(!items && typeof itemsByOrder !== 'undefined') items = itemsByOrder.get(id) || null;
 return (o && items) ? {order: o, items: items} : null;
 }

 // carica l'ordine nel carrello con i dati del cliente; sendNow = salva subito (va in cucina come "Nuovo")
 async function copyOrder(full, sendNow){
 var o = full.order, items = full.items;
 var food = items.filter(function(i){ return !bpIsSvc(i.product_name); });
 if(!food.length){ alert('Nessun articolo trovato in questo ordine.'); return false; }
 if(typeof cart !== 'undefined' && cart.size && !confirm('Il carrello contiene già degli articoli: verranno sostituiti da quelli di questo ordine. Continuare?')) return false;
 if(typeof editingOrderId !== 'undefined' && editingOrderId && !confirm('Stai modificando un ordine: la modifica verrà annullata. Continuare?')) return false;
 if(sendNow && !confirm('Salvare subito e inviare in cucina?\n\n' + (o.customer_name || 'Cliente') + ' · ' + (o.order_type || '') + ' · ' + (o.payment_method || '') +
 '\n' + food.reduce(function(n, i){ return n + Number(i.quantity || 1); }, 0) + ' articoli · totale ' + euro(o.total))) return false;

 closeCustomerModal();
 repeatOrderIntoCart(o, items, true); // svuota il modulo, compila il cliente, carica gli articoli, apre «Nuovo ordine»
 try{
 var feeItem = items.filter(function(i){ return i.product_name === 'Supplemento Consegna'; })[0];
 var fee = el('deliveryFeeSelect');
 if(feeItem && fee){
 var fv = String(Number(feeItem.unit_price || 0));
 if([].some.call(fee.options, function(op){ return op.value === fv; })) fee.value = fv;
 }
 var pn = (typeof splitTimeAndNotes === 'function') ? splitTimeAndNotes(o.notes) : {cleanNotes: ''};
 if(pn.cleanNotes) el('notes').value = pn.cleanNotes; // note utili (citofono, «ben cotta»); orario e resto non si copiano
 renderCart();
 }catch(e){ bpWarn(e); }

 if(!sendNow) return true;
 var id = await doSaveOrder();
 if(id){
 var offline = String(id).indexOf('OFF-') === 0;
 setMsg('orderMsg', offline ? '📴 Ordine salvato offline: andrà in cucina appena torna la connessione.' : '✅ Ordine #' + id + ' inviato in cucina.', 'success');
 return true;
 }
 return false; // controlli non superati (es. manca l'indirizzo): il carrello resta compilato per correggere
 }
 window.__bpCopyOrder = copyOrder;

 async function afterChange(msg){
 closeCustomerModal();
 flash(msg);
 try{ await loadOrders(); }catch(e){ bpWarn(e); }
 await loadLoyaltyData();
 flash(msg);
 }
 async function onSheetClick(ev){
 var b = ev.target.closest && ev.target.closest('[data-bpc]'); if(!b) return;
 var act = b.dataset.bpc, c = LOY.current; if(!c && act !== 'close') return;
 if(act === 'close') return closeCustomerModal();
 if(act === 'back') return renderSheet(c, 'view');
 if(act === 'edit') return renderSheet(c, 'edit');
 if(act === 'wa') return sendLoyaltyWhatsapp(c.phone, c.name, c.totalOrders);
 if(act === 'menu') return window.sendMenuLink && window.sendMenuLink(c.phone, c.name);
 if(act === 'order'){
 var oid = b.dataset.oid, ord = c.orders.filter(function(x){ return String(x.id) === oid; })[0];
 if(!ord) return;
 LOY.order = ord; return renderSheet(c, 'order');
 }
 if(act === 'copy' || act === 'copy-send' || act === 'receipt'){
 var cur = LOY.order; if(!cur) return;
 b.disabled = true;
 var full = await loadFullOrder(cur.id);
 b.disabled = false;
 if(!full){ alert('Impossibile leggere questo ordine (sei offline?).'); return; }
 if(act === 'receipt'){
 if(typeof itemsByOrder !== 'undefined') itemsByOrder.set(full.order.id, full.items);
 closeCustomerModal();
 return showDetails(full.order);
 }
 return copyOrder(full, act === 'copy-send');
 }
 if(act === 'delete'){
 if(typeof BP_ROLE === 'undefined' || BP_ROLE !== 'manager'){ alert('Solo il responsabile può eliminare un cliente.'); return; }
 return renderSheet(c, 'delete');
 }
 if(!navigator.onLine){ alert('Sei offline: questa operazione richiede la connessione.'); return; }
 if(act === 'save'){
 var name = el('bpcName').value.trim(), phone = el('bpcPhone').value.trim(), addr = el('bpcAddr').value.trim();
 if(!name){ alert('Inserisci il nome del cliente.'); return; }
 if(nkey(phone).length < 6){ alert('Inserisci un numero di telefono valido.'); return; }
 var patch = {};
 if(name !== c.name) patch.customer_name = name;
 if(phone !== c.phone) patch.phone = phone;
 if(addr !== (c.address || '')) patch.address = addr;
 if(!Object.keys(patch).length) return renderSheet(c, 'view');
 var nk = nkey(phone);
 if(nk !== c.key && LOY.byKey[nk] && !confirm('Questo numero appartiene già a «' + LOY.byKey[nk].name + '». I due clienti verranno uniti. Continuare?')) return;
 if(!confirm('Aggiornare i dati su ' + c.orders.length + ' ordini?')) return;
 b.disabled = true;
 var r = await ops.edit(c, patch);
 if(!r.ok){ b.disabled = false; alert('Modifica non riuscita: ' + r.error); return; }
 return afterChange('✅ Cliente aggiornato (' + r.updated + ' ordini).');
 }
 if(act === 'del-anon'){
 if(!confirm('Eliminare i dati di «' + c.name + '» da ' + c.orders.length + ' ordini? Gli ordini restano come «Cliente».')) return;
 b.disabled = true;
 var r1 = await ops.removeAnonymize(c);
 if(!r1.ok){ b.disabled = false; alert('Eliminazione non riuscita: ' + r1.error); return; }
 return afterChange('✅ Cliente eliminato (ordini conservati in forma anonima).');
 }
 if(act === 'del-all'){
 var typed = prompt('ATTENZIONE: verranno cancellati per sempre ' + c.orders.length + ' ordini di «' + c.name + '».\nScrivi ELIMINA per confermare:');
 if(typed === null || typed.trim().toUpperCase() !== 'ELIMINA') return;
 b.disabled = true;
 var r2 = await ops.removeEverything(c);
 if(!r2.ok){
 b.disabled = false;
 alert('Eliminazione non riuscita: ' + r2.error + '\n\nSe il messaggio parla di permessi (RLS), esegui lo script loyalty_delete_policies.sql in Supabase.');
 return;
 }
 return afterChange('✅ Cliente e ' + r2.deleted + ' ordini eliminati definitivamente.');
 }
 }

 // ---- elenco ----
 window.loadLoyaltyData = async function(){
 var listContainer = el('loyaltyListContainer');
 var statsBar = el('loyaltyStatsBar');
 if(!listContainer) return;
 listContainer.innerHTML = '<div class="panel" style="text-align:center;padding:20px"><p class="muted">⏳ Caricamento clienti…</p></div>';

 var allOrders = await fetchAllOrders(); // storico completo dal database
 if(!allOrders || !allOrders.length){ // alternativa: ordini in memoria / cache
 try{ allOrders = (typeof orders !== 'undefined' && orders.length) ? orders : JSON.parse(localStorage.getItem('bp_orders_v1') || '[]'); }
 catch(e){ bpWarn(e); allOrders = []; }
 }
 var clientsArr = buildClients(allOrders);
 LOY.byKey = {}; clientsArr.forEach(function(c){ LOY.byKey[c.key] = c; });

 if(statsBar){
 statsBar.innerHTML = `
 <div class="stat-box"><span>Clienti registrati</span><strong>${clientsArr.length}</strong></div>
 <div class="stat-box"><span>Clienti fedeli (3+ ordini)</span><strong style="color:var(--green)">${clientsArr.filter(function(c){ return c.totalOrders >= 3; }).length}</strong></div>
 <div class="stat-box"><span>Clienti VIP (5+ ordini)</span><strong style="color:#b45309">${clientsArr.filter(function(c){ return c.totalOrders >= 5; }).length}</strong></div>
 `;
 }

 if(!clientsArr.length){
 listContainer.innerHTML = '<div class="panel" style="text-align:center;padding:30px"><p class="muted">Non ci sono ancora abbastanza ordini con numero di telefono per creare l\'archivio fedeltà. Continua a registrare ordini: i clienti verranno raccolti automaticamente.</p></div>';
 return;
 }

 function bpLoyNorm(t){ return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
 clientsArr.forEach(function(c){
 var addrs = {}; (c.orders || []).forEach(function(o){ if(o && o.address) addrs[o.address] = 1; });
 if(c.address) addrs[c.address] = 1;
 c._txt = bpLoyNorm([c.name, c.phone].concat(Object.keys(addrs)).join(' '));
 c._dig = String(c.phone || '').replace(/[^0-9]/g, '');
 });
 var bpDraw = function(){
 var qEl = el('bpLoySearch'), cEl = el('bpLoyCount');
 var terms = bpLoyNorm(qEl ? qEl.value : '').split(/\s+/).filter(Boolean);
 var shown = !terms.length ? clientsArr : clientsArr.filter(function(c){
 return terms.every(function(t){ var d = t.replace(/[^0-9]/g, ''); return c._txt.indexOf(t) >= 0 || (d.length >= 2 && d === t.replace(/^\+/, '') && c._dig.indexOf(d) >= 0); });
 });
 if(cEl) cEl.textContent = terms.length ? (shown.length + ' / ' + clientsArr.length + ' clienti') : '';
 if(!shown.length){ listContainer.innerHTML = '<div class="panel" style="text-align:center;padding:24px"><p class="muted">Nessun cliente trovato.</p></div>'; return; }
 listContainer.innerHTML = shown.map(function(c){
 var isVip = c.totalOrders >= 5;
 var isRegular = c.totalOrders >= 3 && !isVip;
 return `
 <div class="menu-admin-row" style="${isVip ? 'border-left:6px solid #f59e0b;background:linear-gradient(135deg,#fffbeb 0%,#fff 100%)' : ''}">
 <div>
 <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
 <strong style="font-size:16px">👤 ${esc(c.name)}</strong>
 ${isVip ? '<span class="pill" style="background:#fef3c7;color:#b45309;font-weight:900">⭐ Cliente VIP (5+ ordini)</span>' : ''}
 ${isRegular ? '<span class="pill" style="background:#e0f2fe;color:#0369a1;font-weight:900">🥈 Cliente fedele</span>' : ''}
 </div>
 <div class="muted" style="margin-top:4px">📞 ${esc(c.phone)} | Ultimo ordine: ${esc(fmtDate(c.lastOrderDate))}</div>
 </div>
 <div style="text-align:right">
 <div style="font-weight:900;font-size:15px;color:var(--green)">${c.totalOrders} ${c.totalOrders === 1 ? 'ordine' : 'ordini'}</div>
 <div class="muted" style="font-size:13px">Totale speso: ${euro(c.totalSpent)}</div>
 </div>
 <div class="admin-actions">
 <button type="button" class="blue btn-sm" data-loy-open="${esc(c.key)}">📋 Ordini e dati</button>
 <button type="button" class="secondary btn-sm" data-wa-phone="${esc(c.phone)}" data-wa-name="${esc(c.name)}" data-wa-count="${c.totalOrders}">💬 WhatsApp</button>
 </div>
 </div>
 `;
 }).join('');
 };
 var bpSi = el('bpLoySearch'); if(bpSi) bpSi.oninput = bpDraw;
 bpDraw();

 listContainer.onclick = function(ev){
 var open = ev.target.closest && ev.target.closest('[data-loy-open]');
 if(open){ openCustomerModal(open.dataset.loyOpen); return; }
 var btn = ev.target.closest && ev.target.closest('[data-wa-phone]');
 if(btn) window.sendLoyaltyWhatsapp(btn.dataset.waPhone, btn.dataset.waName, Number(btn.dataset.waCount));
 };
 };

 window.sendLoyaltyWhatsapp = function(phone, name, count){
 var cleanPh = String(phone).replace(/\D+/g, '');
 if(cleanPh.length === 10 && cleanPh.charAt(0) === '3') cleanPh = '39' + cleanPh;
 var msg = 'Ciao ' + name + '! 🍕 Siamo *' + bpBrandName() + '*' + bpCityTag() + '.\n' +
 'Abbiamo notato che sei un cliente speciale: hai già fatto ' + count + ' ordini con noi!\n' +
 'Grazie per la fiducia: nel tuo prossimo ordine ti aspetta uno sconto speciale o una pizza in omaggio, basta citare questo messaggio! ❤️';
 window.open('https://wa.me/' + cleanPh + '?text=' + encodeURIComponent(msg), '_blank');
 };

})();

 // --- Report & statistiche PRO (v34): giorno / settimana / mese scelti dal calendario ---
(function(){
 if(window.__analyticsEnhanced) return;
 window.__analyticsEnhanced = true;

 var RP = { mode: 'day', date: '', seq: 0, view: null };
 var MODE_LABEL = { day: 'Giornaliero', week: 'Settimanale', month: 'Mensile' };
 var PREV_LABEL = { day: 'giorno prec.', week: 'settimana prec.', month: 'mese prec.' };
 var STATUS_COLOR = { 'Nuovo': '#175cd3', 'In preparazione': '#b54708', 'Pronto': '#5925dc', 'In consegna': '#0e9384', 'Completato': '#16794b', 'Annullato': '#b42318' };

 /* ---------- CSS (usato anche nella finestra di stampa) ---------- */
 var RP_CSS = `
 .rp-controls{display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:14px;padding:12px 14px}
 .rp-seg{display:inline-flex;background:#eceff3;border-radius:12px;padding:4px;gap:4px}
 .rp-seg button{background:transparent;color:#344054;padding:8px 18px;border-radius:9px;font-weight:800}
 .rp-seg button.active{background:var(--red);color:#fff;box-shadow:0 2px 6px #b4231840}
 .rp-nav{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
 .rp-nav input{width:auto;font-weight:800;padding:8px 12px}
 .rp-nav button.rp-arrow{padding:8px 14px;font-size:18px;line-height:1}
 .rp-range{display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:2px 2px 12px}
 .rp-range h2{margin:0;font-size:22px}
 .rp-tag{display:inline-block;background:#fef3f2;color:#b42318;border:1px solid #fecdca;border-radius:99px;padding:3px 12px;font-size:12px;font-weight:850}
 .rp-note{background:#fffaeb;border:1px solid #fedf89;color:#93370d;border-radius:10px;padding:8px 12px;font-size:13px;font-weight:650;margin-bottom:12px}
 .rp-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin-bottom:14px}
 .rp-kpi{background:#fff;border:1px solid #e1e4e8;border-radius:14px;padding:14px 16px;box-shadow:0 2px 8px #10182808;border-top:4px solid var(--kc,#b42318)}
 .rp-kpi>span{font-size:12px;color:#667085;font-weight:800;display:block;text-transform:uppercase;letter-spacing:.3px}
 .rp-kpi>strong{font-size:26px;display:block;margin:4px 0 2px;color:#101828}
 .rp-kpi-sub{font-size:12px;color:#667085;font-weight:650;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
 .rp-delta{font-weight:850;font-size:12px;border-radius:99px;padding:1px 8px}
 .rp-delta.up{background:#ecfdf3;color:#16794b}.rp-delta.down{background:#fef3f2;color:#b42318}.rp-delta.flat{background:#f2f4f7;color:#667085}
 .rp-panel{background:#fff;border:1px solid #e1e4e8;border-radius:16px;padding:16px;box-shadow:0 2px 8px #10182808;margin-bottom:14px;min-width:0}
 .rp-panel h3{margin:0 0 12px;font-size:16px;display:flex;align-items:center;gap:8px}
 .rp-muted{color:#667085;font-size:13px}
 .rp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:14px;align-items:start}
 .rp-grid>.rp-panel{margin-bottom:0}
 .rp-insights{list-style:none;margin:0;padding:0;display:grid;gap:8px}
 .rp-insights li{background:#f8f9fb;border:1px solid #eaecf0;border-radius:10px;padding:9px 12px;font-size:14px;font-weight:650;line-height:1.45}
 .rp-chart{display:flex;align-items:stretch;gap:4px;height:240px}
 .rp-col{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;cursor:default}
 .rp-val{font-size:10.5px;font-weight:800;color:#475467;text-align:center;height:16px;white-space:nowrap;overflow:visible}
 .rp-barwrap{flex:1;display:flex;align-items:flex-end;justify-content:center}
 .rp-bar{width:78%;max-width:46px;background:#fda29b;border-radius:6px 6px 0 0;min-height:0;transition:.2s}
 .rp-bar.best{background:var(--red)}
 .rp-col:hover .rp-bar{filter:brightness(.92)}
 .rp-lbl{font-size:10.5px;color:#667085;text-align:center;font-weight:750;height:18px;line-height:18px;overflow:hidden;white-space:nowrap}
 .rp-row{padding:7px 0;border-bottom:1px solid #f2f4f7}.rp-row:last-child{border-bottom:0}
 .rp-row-top{display:flex;justify-content:space-between;gap:10px;align-items:baseline;font-size:14px}
 .rp-row-top>span{text-align:right;white-space:nowrap}
 .rp-track{height:7px;background:#f2f4f7;border-radius:99px;margin-top:5px;overflow:hidden}
 .rp-fill{height:100%;border-radius:99px;background:var(--red)}
 .rp-rank{display:inline-block;min-width:24px;color:#98a2b3;font-weight:850}
 .rp-tablewrap{overflow-x:auto;max-width:100%}
 .rp-table{width:100%;border-collapse:collapse;font-size:13.5px}
 .rp-table th{text-align:left;font-size:12px;color:#667085;text-transform:uppercase;letter-spacing:.3px;padding:8px 10px;border-bottom:2px solid #e1e4e8;white-space:nowrap}
 .rp-table td{padding:8px 10px;border-bottom:1px solid #f2f4f7;white-space:nowrap}
 .rp-table .num{text-align:right;font-variant-numeric:tabular-nums}
 .rp-table tr.best td{background:#ecfdf3;font-weight:800}
 .rp-table tr.zero td{color:#98a2b3}
 .rp-table tr.cancelled td{color:#98a2b3;text-decoration:line-through}
 .rp-table tfoot td{font-weight:900;border-top:2px solid #101828;border-bottom:0;background:#f8f9fb}
 .rp-pill{display:inline-block;border-radius:99px;padding:2px 9px;font-size:11.5px;font-weight:800;color:#fff}
 .rp-loading{text-align:center;padding:40px;font-weight:800;color:#667085}
 .rp-details>summary{cursor:pointer;font-weight:850;font-size:16px;list-style:none;display:flex;align-items:center;gap:8px}
 .rp-details>summary::-webkit-details-marker{display:none}
 .rp-details[open]>summary{margin-bottom:12px}
 body.dark-mode .rp-kpi,body.dark-mode .rp-panel{background:#1e293b!important;border-color:#334155!important;color:#f8fafc!important}
 body.dark-mode .rp-kpi>strong,body.dark-mode .rp-panel h3{color:#f8fafc!important}
 body.dark-mode .rp-seg{background:#0f172a}body.dark-mode .rp-seg button{color:#cbd5e1}body.dark-mode .rp-seg button.active{color:#fff}
 body.dark-mode .rp-insights li{background:#0f172a;border-color:#334155}
 body.dark-mode .rp-track{background:#0f172a}
 body.dark-mode .rp-row,body.dark-mode .rp-table td{border-color:#334155}
 body.dark-mode .rp-table th{border-color:#475569}
 body.dark-mode .rp-table tfoot td{background:#0f172a;border-color:#94a3b8}
 body.dark-mode .rp-table tr.best td{background:#052e1c}
 body.dark-mode .rp-val,body.dark-mode .rp-lbl,body.dark-mode .rp-muted,body.dark-mode .rp-kpi>span,body.dark-mode .rp-kpi-sub{color:#94a3b8}
 body.dark-mode .rp-bar{background:#7a2e28}body.dark-mode .rp-bar.best{background:#f04438}
 @media (max-width:640px){.rp-grid{grid-template-columns:1fr}.rp-range h2{font-size:18px}.rp-kpi>strong{font-size:22px}}
 `;

 /* ---------- tab + pulsante ---------- */
 var tabsBar = document.querySelector('.tabs');
 if(tabsBar && !el('tabBtnAnalytics')){
 var anBtn = document.createElement('button');
 anBtn.type = 'button';
 anBtn.id = 'tabBtnAnalytics';
 anBtn.setAttribute('data-tab', 'analytics');
 anBtn.onclick = function(){ switchTab('analytics'); };
 anBtn.innerHTML = '📊 Report';
 tabsBar.appendChild(anBtn);
 }

 var rpStyle = document.createElement('style');
 rpStyle.id = 'bpReportStyles';
 rpStyle.textContent = RP_CSS;
 document.head.appendChild(rpStyle);

 var appMain = el('app');
 if(appMain && !el('analyticsTab')){
 var anTab = document.createElement('div');
 anTab.id = 'analyticsTab';
 anTab.className = 'hidden';
 anTab.innerHTML = `
 <div class="topline">
 <h1>📊 Report vendite &amp; prestazioni</h1>
 <div style="display:flex;gap:8px;flex-wrap:wrap">
 <button type="button" onclick="rpPrint()" class="blue btn-sm">🖨️ Stampa report</button>
 <button type="button" onclick="rpCsv()" class="purple btn-sm">⬇️ Esporta CSV</button>
 <button type="button" onclick="loadAnalyticsData()" class="green btn-sm">🔄 Aggiorna</button>
 </div>
 </div>
 <div class="rp-panel rp-controls">
 <div class="rp-seg" id="rpSeg">
 <button type="button" data-rp-mode="day" onclick="rpSetMode('day')">📆 Giorno</button>
 <button type="button" data-rp-mode="week" onclick="rpSetMode('week')">🗓️ Settimana</button>
 <button type="button" data-rp-mode="month" onclick="rpSetMode('month')">📅 Mese</button>
 </div>
 <div class="rp-nav">
 <button type="button" class="secondary rp-arrow" onclick="rpShift(-1)" title="Periodo precedente">‹</button>
 <input type="date" id="rpDate" onchange="rpPick(this.value)">
 <button type="button" class="secondary rp-arrow" onclick="rpShift(1)" title="Periodo successivo">›</button>
 <button type="button" class="secondary btn-sm" onclick="rpToday()">📅 Oggi</button>
 </div>
 </div>
 <div id="rpBody"></div>
 `;
 appMain.appendChild(anTab);
 if(typeof BP_TABS !== 'undefined'){
 if(BP_TABS.manager && BP_TABS.manager.indexOf('analytics') < 0) BP_TABS.manager.push('analytics');
 }
 }

 /* ---------- utilita' date ---------- */
 function d0(str){ return new Date(str + 'T00:00:00'); }
 function addDays(d, n){ var x = new Date(d); x.setDate(x.getDate() + n); return x; }
 function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
 function rangeOf(mode, dateStr){
 var d = d0(dateStr), s, e;
 if(mode === 'day'){ s = d; e = addDays(d, 1); }
 else if(mode === 'week'){ s = addDays(d, -((d.getDay() + 6) % 7)); e = addDays(s, 7); }
 else { s = new Date(d.getFullYear(), d.getMonth(), 1); e = new Date(d.getFullYear(), d.getMonth() + 1, 1); }
 return { start: s, end: e };
 }
 function prevRangeOf(mode, r){
 if(mode === 'day') return { start: addDays(r.start, -1), end: r.start };
 if(mode === 'week') return { start: addDays(r.start, -7), end: r.start };
 return { start: new Date(r.start.getFullYear(), r.start.getMonth() - 1, 1), end: r.start };
 }
 function shiftDate(mode, dateStr, dir){
 var d = d0(dateStr);
 if(mode === 'day') d = addDays(d, dir);
 else if(mode === 'week') d = addDays(d, 7 * dir);
 else d = new Date(d.getFullYear(), d.getMonth() + dir, 1);
 return toLocalDateStr(d);
 }
 function rangeLabel(mode, r){
 if(mode === 'day') return cap(r.start.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
 if(mode === 'week'){
 var last = addDays(r.end, -1);
 return 'Settimana ' + r.start.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) + ' – ' + last.toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });
 }
 return cap(r.start.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' }));
 }

 /* ---------- dati ---------- */
 async function fetchOrders(start, end){
 var all = [], from = 0, step = 1000;
 while(true){
 var r = await bpOrdersInRange('*', '*', start, end, {asc: true, range: [from, from + step - 1]});
 if(r.error) throw r.error;
 var d = r.data || [];
 all = all.concat(d);
 if(d.length < step || from > 20000) break;
 from += step;
 }
 return all;
 }
 async function fetchItems(ids){
 var map = new Map(), jobs = [];
 for(var i = 0; i < ids.length; i += 150){
 jobs.push(sb.from('order_items').select('*').in('order_id', ids.slice(i, i + 150)));
 }
 var res = await Promise.all(jobs);
 res.forEach(function(r){
 if(r.error) throw r.error;
 (r.data || []).forEach(function(it){
 if(!map.has(it.order_id)) map.set(it.order_id, []);
 map.get(it.order_id).push(it);
 });
 });
 return map;
 }

 /* ---------- calcolo statistiche ---------- */
 function isDeliv(o){ var t = String(o.order_type || '').toLowerCase(); return t.indexOf('consegna') >= 0 || t.indexOf('domicilio') >= 0; }
 function isCash(o){ return String(o.payment_method || 'Contanti').toLowerCase().indexOf('contanti') >= 0; }
 function bump(map, key, v){ var g = map[key] || (map[key] = { n: 0, v: 0 }); g.n++; g.v += v; return g; }

 function compute(list, items, range){
 var catOf = {};
 try{ (allMenu || []).forEach(function(m){ catOf[String(m.name || '').trim().toLowerCase()] = m.category || 'Altro'; }); }catch(e){}
 var S = { total: list.length, n: 0, canc: 0, cancV: 0, rev: 0,
 cash: { n: 0, v: 0 }, card: { n: 0, v: 0 }, app: { n: 0, v: 0 }, due: { n: 0, v: 0 }, bn: { n: 0, v: 0, pz: 0 }, deliv: { n: 0, v: 0 }, asp: { n: 0, v: 0 },
 fees: 0, pieces: 0, types: {}, pays: {}, status: {}, hours: [], days: {}, prods: {}, cats: {}, sizes: {}, ops: {}, cust: {}, streets: {} };
 var h, d;
 for(h = 0; h < 24; h++) S.hours.push({ n: 0, v: 0 });
 for(d = new Date(range.start); d < range.end; d = addDays(d, 1)) S.days[toLocalDateStr(d)] = { n: 0, v: 0, cash: 0, card: 0, app: 0, canc: 0 };

 list.forEach(function(o){
 var st = normStatus(o.status), tot = Number(o.total || 0), dt = new Date(bpEffTs(o)), key = toLocalDateStr(dt);
 bump(S.status, st, tot);
 var day = S.days[key] || (S.days[key] = { n: 0, v: 0, cash: 0, card: 0, app: 0, canc: 0 });
 if(st === 'Annullato'){ S.canc++; S.cancV += tot; day.canc++; return; }

 S.n++; S.rev += tot;
 day.n++; day.v += tot;
 var cash = isCash(o), bn = bpBn(o), net = bpNet(o); if(bn){ S.bn.n++; S.bn.v += bn.tot; S.bn.pz += bn.n; day.bn = (day.bn || 0) + bn.tot; bump(S.pays, 'Buoni pasto', bn.tot); }
 if(cash){ S.cash.n++; S.cash.v += net; day.cash += net; } else if(bpIsApp(o)){ S.app.n++; S.app.v += tot; day.app += tot; } else if(bpIsDue(o)){ S.due.n++; S.due.v += tot; } else { S.card.n++; S.card.v += net; day.card += net; }
 var dl = isDeliv(o);
 if(dl){ S.deliv.n++; S.deliv.v += tot; } else { S.asp.n++; S.asp.v += tot; }
 bump(S.types, o.order_type || 'Altro', tot);
 if(!bn || net > 0) bump(S.pays, o.payment_method || 'Contanti', net);
 bump(S.ops, o.created_by_email || 'Non indicato', tot);
 var hr = dt.getHours(); S.hours[hr].n++; S.hours[hr].v += tot;

 var cname = String(o.customer_name || '').trim(), cph = String(o.phone || '').trim();
 if(cname || cph){
 var ck = cph || cname.toLowerCase();
 var c = S.cust[ck] || (S.cust[ck] = { name: cname || '—', phone: cph, n: 0, v: 0 });
 c.n++; c.v += tot; if(cname && c.name === '—') c.name = cname;
 }
 if(dl && o.address){
 var street = String(o.address).replace(/[\d/].*$/, '').replace(/[,\s]+$/, '').trim();
 if(street) bump(S.streets, street, tot);
 }

 (items.get(o.id) || []).forEach(function(it){
 if(bpIsExtraRow(it.product_name)) return; if(it.product_name === 'Supplemento Consegna'){ S.fees += Number(it.line_total || 0); return; }
 var base = (typeof splitProductAndMods === 'function') ? splitProductAndMods(it.product_name).baseName : it.product_name;
 var q = Number(it.quantity || 1), lt = Number(it.line_total || 0);
 var p = S.prods[base] || (S.prods[base] = { qty: 0, v: 0 });
 p.qty += q; p.v += lt; S.pieces += q;
 var cat = catOf[String(base).trim().toLowerCase()] || 'Altro';
 var cg = S.cats[cat] || (S.cats[cat] = { qty: 0, v: 0 });
 cg.qty += q; cg.v += lt;
 var sz = it.size || 'Normale';
 S.sizes[sz] = (S.sizes[sz] || 0) + q;
 });
 });
 S.avg = S.n ? S.rev / S.n : 0;
 S.cancRate = S.total ? S.canc / S.total * 100 : 0;
 return S;
 }

 /* ---------- helpers di rendering ---------- */
 function pct(a, b){ return b > 0 ? a / b * 100 : 0; }
 function fmtPct(x){ return x.toFixed(1).replace('.', ',') + '%'; }
 function shortEuro(v){ return v >= 1000 ? (v / 1000).toFixed(1).replace('.', ',') + 'k' : Math.round(v) + '€'; }
 function sortedKeys(map, field){ return Object.keys(map).sort(function(a, b){ return map[b][field] - map[a][field]; }); }

 function chip(cur, prev, inverse){
 if(!prev) return '<span class="rp-delta flat">—</span>';
 var p = (cur - prev) / prev * 100;
 if(Math.abs(p) < 0.05) return '<span class="rp-delta flat">= 0%</span>';
 var up = p > 0, good = inverse ? !up : up;
 return '<span class="rp-delta ' + (good ? 'up' : 'down') + '">' + (up ? '▲ +' : '▼ −') + Math.abs(p).toFixed(1).replace('.', ',') + '%</span>';
 }
 function kpi(label, value, color, sub){
 return '<div class="rp-kpi" style="--kc:' + color + '"><span>' + label + '</span><strong>' + value + '</strong><div class="rp-kpi-sub">' + sub + '</div></div>';
 }
 function panel(title, icon, body){
 return '<div class="rp-panel"><h3>' + icon + ' ' + title + '</h3>' + body + '</div>';
 }
 function rowBar(label, right, sub, percent, color){
 return '<div class="rp-row"><div class="rp-row-top"><strong>' + label + '</strong><span><b>' + right + '</b> <span class="rp-muted">' + sub + '</span></span></div>' +
 '<div class="rp-track"><div class="rp-fill" style="width:' + Math.max(0, Math.min(100, percent)).toFixed(1) + '%;background:' + (color || 'var(--red)') + '"></div></div></div>';
 }
 function groupPanel(title, icon, map, total, color){
 var keys = sortedKeys(map, 'v');
 if(!keys.length) return '';
 return panel(title, icon, keys.map(function(k){
 var g = map[k];
 return rowBar(esc(k), euro(g.v), '· ' + g.n + ' ord. · ' + fmtPct(pct(g.v, total)), pct(g.v, total), color);
 }).join(''));
 }
 function barChart(points, showVal){
 var max = 0, best = -1;
 points.forEach(function(p, i){ if(p.v > max){ max = p.v; best = i; } });
 return '<div class="rp-chart">' + points.map(function(p, i){
 var h = max > 0 ? p.v / max * 100 : 0;
 return '<div class="rp-col" title="' + esc(p.title) + '"><div class="rp-val">' + (showVal && p.v > 0 ? shortEuro(p.v) : '') + '</div>' +
 '<div class="rp-barwrap"><div class="rp-bar' + (i === best ? ' best' : '') + '" style="height:' + h.toFixed(1) + '%;' + (p.v > 0 ? 'min-height:3px' : '') + '"></div></div>' +
 '<div class="rp-lbl">' + esc(p.label) + '</div></div>';
 }).join('') + '</div>';
 }

 /* ---------- insight automatici ---------- */
 function buildInsights(mode, S, P){
 var out = [];
 if(!S.n) return out;
 if(P && P.rev > 0){
 var dv = (S.rev - P.rev) / P.rev * 100;
 out.push((dv >= 0 ? '📈' : '📉') + ' Incasso ' + (dv >= 0 ? 'in crescita' : 'in calo') + ' del <b>' + fmtPct(Math.abs(dv)) + '</b> rispetto ' + ({ day: 'al giorno precedente', week: 'alla settimana precedente', month: 'al mese precedente' })[mode] + ' (' + euro(P.rev) + ' → ' + euro(S.rev) + ').');
 }
 var bh = -1; S.hours.forEach(function(x, i){ if(x.v > 0 && (bh < 0 || x.v > S.hours[bh].v)) bh = i; });
 if(bh >= 0) out.push('⏰ Ora di punta: <b>' + String(bh).padStart(2, '0') + ':00 – ' + String((bh + 1) % 24).padStart(2, '0') + ':00</b> con ' + S.hours[bh].n + ' ordini e ' + euro(S.hours[bh].v) + '.');
 if(mode !== 'day'){
 var bd = null; Object.keys(S.days).forEach(function(k){ if(S.days[k].v > 0 && (!bd || S.days[k].v > S.days[bd].v)) bd = k; });
 if(bd) out.push('🏅 Giorno migliore: <b>' + cap(d0(bd).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })) + '</b> con ' + euro(S.days[bd].v) + ' (' + S.days[bd].n + ' ordini).');
 var active = Object.keys(S.days).filter(function(k){ return S.days[k].n > 0; }).length;
 if(active) out.push('📊 Media per giorno lavorativo: <b>' + euro(S.rev / active) + '</b> e ' + (S.n / active).toFixed(1).replace('.', ',') + ' ordini (su ' + active + ' giorni con vendite).');
 }
 var tp = sortedKeys(S.prods, 'qty')[0];
 if(tp) out.push('🍕 Prodotto più venduto: <b>' + esc(tp) + '</b> (' + S.prods[tp].qty + ' pz · ' + euro(S.prods[tp].v) + ').');
 out.push('🛵 Le consegne valgono il <b>' + fmtPct(pct(S.deliv.v, S.rev)) + '</b> dell\'incasso (' + S.deliv.n + ' ordini), l\'asporto il <b>' + fmtPct(pct(S.asp.v, S.rev)) + '</b> (' + S.asp.n + ' ordini).');
 out.push('💳 Pagamenti: contanti <b>' + fmtPct(pct(S.cash.v, S.rev)) + '</b> · carta <b>' + fmtPct(pct(S.card.v, S.rev)) + '</b>' + (S.app.n ? ' · app delivery <b>' + fmtPct(pct(S.app.v, S.rev)) + '</b>' : '') + '.');
 if(S.canc) out.push('❌ Ordini annullati: <b>' + S.canc + '</b> (' + fmtPct(S.cancRate) + ' del totale) per un valore di ' + euro(S.cancV) + '.');
 return out;
 }

 /* ---------- rendering principale ---------- */
 function render(v){
 var S = v.S, P = v.P, mode = v.mode, body = el('rpBody');
 if(!body) return;
 var head = '<div class="rp-range"><h2>' + esc(v.label) + '</h2><span class="rp-tag">Report ' + MODE_LABEL[mode] + '</span></div>' +
 (v.local ? '<div class="rp-note">⚠️ Database non raggiungibile: i dati mostrati provengono solo dagli ordini presenti su questo dispositivo e potrebbero essere incompleti.</div>' : '');

 if(!S.total){
 body.innerHTML = head + '<div class="rp-panel rp-loading">📭 Nessun ordine registrato in questo periodo.<br><span class="rp-muted">Scegli un\'altra data dal calendario.</span></div>';
 return;
 }

 var cmp = ' <span>' + PREV_LABEL[mode] + ': ';
 var kpis = '<div class="rp-kpis">' +
 kpi('💰 Incasso netto', euro(S.rev), '#16794b', chip(S.rev, P.rev) + cmp + euro(P.rev) + '</span>') +
 kpi('🧾 Ordini validi', S.n, '#175cd3', chip(S.n, P.n) + cmp + P.n + '</span>') +
 kpi('🎯 Scontrino medio', euro(S.avg), '#5925dc', chip(S.avg, P.avg) + cmp + euro(P.avg) + '</span>') +
 kpi('🍕 Pezzi venduti', S.pieces, '#b54708', '<span>' + (S.n ? (S.pieces / S.n).toFixed(1).replace('.', ',') : '0') + ' pz per ordine</span>') +
 kpi('🛵 Consegne', S.deliv.n, '#0e9384', '<span>Incasso ' + euro(S.deliv.v) + ' · suppl. ' + euro(S.fees) + '</span>') +
 kpi('❌ Annullati', S.canc, S.canc ? '#b42318' : '#16794b', '<span>' + (S.canc ? 'Valore perso ' + euro(S.cancV) + ' · ' + fmtPct(S.cancRate) : 'Nessun annullamento') + '</span>') +
 '</div>';

 var ins = buildInsights(mode, S, P);
 var insHtml = ins.length ? panel('Riepilogo intelligente', '💡', '<ul class="rp-insights">' + ins.map(function(t){ return '<li>' + t + '</li>'; }).join('') + '</ul>') : '';

 /* grafico principale */
 var chartHtml = '';
 var hrs = [];
 S.hours.forEach(function(x, i){ if(x.n) hrs.push(i); });
 var h1 = Math.min.apply(null, hrs.concat([24])), h2 = Math.max.apply(null, hrs.concat([-1]));
 if(h2 - h1 < 5){ h1 = Math.max(0, h1 - 1); h2 = Math.min(23, h1 + 6); }
 var hourPts = [];
 for(var h = h1; h <= h2; h++) hourPts.push({ label: String(h).padStart(2, '0'), v: S.hours[h].v, title: String(h).padStart(2, '0') + ':00 · ' + S.hours[h].n + ' ordini · ' + euro(S.hours[h].v) });
 if(mode === 'day'){
 chartHtml = panel('Andamento orario dell\'incasso', '⏰', barChart(hourPts, hourPts.length <= 14));
 } else {
 var dayPts = Object.keys(S.days).sort().map(function(k){
 var g = S.days[k], dd = d0(k);
 return { label: mode === 'week' ? cap(dd.toLocaleDateString('it-IT', { weekday: 'short' })) + ' ' + dd.getDate() : String(dd.getDate()), v: g.v,
 title: cap(dd.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })) + ' · ' + g.n + ' ordini · ' + euro(g.v) };
 });
 chartHtml = panel('Andamento giornaliero dell\'incasso', '📈', barChart(dayPts, dayPts.length <= 8)) +
 panel('Fasce orarie (somma del periodo)', '⏰', barChart(hourPts, false));
 }

 /* classifiche */
 var prodKeys = sortedKeys(S.prods, 'qty').slice(0, 15), pmax = prodKeys.length ? S.prods[prodKeys[0]].qty : 1;
 var prodHtml = prodKeys.length ? panel('Prodotti più venduti', '🏆', prodKeys.map(function(k, i){
 return rowBar('<span class="rp-rank">' + (i + 1) + '</span>' + esc(k), S.prods[k].qty + ' pz', '· ' + euro(S.prods[k].v), pct(S.prods[k].qty, pmax), '#175cd3');
 }).join('')) : '';

 var catKeys = sortedKeys(S.cats, 'v'), catTot = catKeys.reduce(function(s, k){ return s + S.cats[k].v; }, 0);
 var catHtml = catKeys.length ? panel('Vendite per categoria', '🍽️', catKeys.map(function(k){
 return rowBar(esc(window.bpCN?window.bpCN(k):k), euro(S.cats[k].v), '· ' + S.cats[k].qty + ' pz · ' + fmtPct(pct(S.cats[k].v, catTot)), pct(S.cats[k].v, catTot), '#b54708');
 }).join('')) : '';

 var szKeys = Object.keys(S.sizes).sort(function(a, b){ return S.sizes[b] - S.sizes[a]; }), szTot = szKeys.reduce(function(s, k){ return s + S.sizes[k]; }, 0);
 var szHtml = szKeys.length ? panel('Formato / taglia', '📏', szKeys.map(function(k){
 return rowBar(esc(k), S.sizes[k] + ' pz', '· ' + fmtPct(pct(S.sizes[k], szTot)), pct(S.sizes[k], szTot), '#5925dc');
 }).join('')) : '';

 var stMap = {}; ALL_STATUSES.forEach(function(s){ if(S.status[s]) stMap[s] = S.status[s]; });
 var stTot = Object.keys(stMap).reduce(function(s, k){ return s + stMap[k].n; }, 0);
 var stHtml = panel('Stato degli ordini', '🚦', Object.keys(stMap).map(function(k){
 return rowBar(esc(k), stMap[k].n + ' ordini', '· ' + euro(stMap[k].v), pct(stMap[k].n, stTot), STATUS_COLOR[k]);
 }).join(''));

 var custKeys = Object.keys(S.cust).sort(function(a, b){ return S.cust[b].v - S.cust[a].v; }).slice(0, 8);
 var custHtml = custKeys.length ? panel('Migliori clienti', '⭐', custKeys.map(function(k, i){
 var c = S.cust[k];
 return '<div class="rp-row"><div class="rp-row-top"><strong><span class="rp-rank">' + (i + 1) + '</span>' + esc(c.name) + '</strong><span><b>' + euro(c.v) + '</b> <span class="rp-muted">· ' + c.n + ' ord.</span></span></div>' +
 (c.phone ? '<div class="rp-muted" style="margin-left:24px">📞 ' + esc(c.phone) + '</div>' : '') + '</div>';
 }).join('')) : '';

 var stKeys = sortedKeys(S.streets, 'n').slice(0, 8), smax = stKeys.length ? S.streets[stKeys[0]].n : 1;
 var streetHtml = stKeys.length ? panel('Zone / vie più servite (consegne)', '📍', stKeys.map(function(k){
 return rowBar(esc(k), S.streets[k].n + ' cons.', '· ' + euro(S.streets[k].v), pct(S.streets[k].n, smax), '#0e9384');
 }).join('')) : '';

 /* tabella giorni (settimana / mese) */
 var dayTable = '';
 if(mode !== 'day'){
 var dkeys = Object.keys(S.days).sort(), bestK = null;
 dkeys.forEach(function(k){ if(S.days[k].v > 0 && (!bestK || S.days[k].v > S.days[bestK].v)) bestK = k; });
 var tc = 0, tcard = 0, tapp = 0;
 dayTable = '<div class="rp-panel"><h3>🗓️ Dettaglio giorno per giorno</h3><div class="rp-tablewrap"><table class="rp-table"><thead><tr><th>Giorno</th><th class="num">Ordini</th><th class="num">Incasso</th><th class="num">Scontrino medio</th><th class="num">Contanti</th><th class="num">Carta</th><th class="num">App Delivery</th><th class="num">Annullati</th></tr></thead><tbody>' +
 dkeys.map(function(k){
 var g = S.days[k]; tc += g.cash; tcard += g.card; tapp += g.app || 0;
 return '<tr class="' + (k === bestK ? 'best' : (g.n ? '' : 'zero')) + '"><td>' + (k === bestK ? '🏅 ' : '') + cap(d0(k).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })) + '</td><td class="num">' + g.n + '</td><td class="num">' + euro(g.v) + '</td><td class="num">' + (g.n ? euro(g.v / g.n) : '—') + '</td><td class="num">' + euro(g.cash) + '</td><td class="num">' + euro(g.card) + '</td><td class="num">' + euro(g.app || 0) + '</td><td class="num">' + g.canc + '</td></tr>';
 }).join('') +
 '</tbody><tfoot><tr><td>TOTALE</td><td class="num">' + S.n + '</td><td class="num">' + euro(S.rev) + '</td><td class="num">' + euro(S.avg) + '</td><td class="num">' + euro(tc) + '</td><td class="num">' + euro(tcard) + '</td><td class="num">' + euro(tapp) + '</td><td class="num">' + S.canc + '</td></tr></tfoot></table></div></div>';
 }

 /* elenco ordini */
 var rows = v.orders.slice(0, 600).map(function(o){
 var st = normStatus(o.status), dt = new Date(bpEffTs(o));
 var when = mode === 'day' ? dt.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : dt.toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
 return '<tr class="' + (st === 'Annullato' ? 'cancelled' : '') + '"><td>' + when + '</td><td>#' + esc(o.id) + '</td><td>' + esc(o.customer_name || '—') + '</td><td>' + esc(o.order_type || '') + '</td><td>' + esc(bpBn(o) ? bpPayTx(o) : bpPayLabel(o.payment_method || '')) + '</td><td><span class="rp-pill" style="background:' + STATUS_COLOR[st] + '">' + esc(st) + '</span></td><td>' + esc(o.created_by_email || '') + '</td><td class="num"><b>' + euro(o.total) + '</b></td></tr>';
 }).join('');
 var listHtml = '<div class="rp-panel"><details class="rp-details"' + (mode === 'day' ? ' open' : '') + '><summary>🧾 Elenco ordini del periodo (' + v.orders.length + ')</summary><div class="rp-tablewrap"><table class="rp-table"><thead><tr><th>' + (mode === 'day' ? 'Ora' : 'Data e ora') + '</th><th>N°</th><th>Cliente</th><th>Tipo</th><th>Pagamento</th><th>Stato</th><th>Operatore</th><th class="num">Totale</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
 (v.orders.length > 600 ? '<div class="rp-muted" style="margin-top:8px">Mostrati i primi 600 ordini. Usa «Esporta CSV» per l\'elenco completo.</div>' : '') + '</details></div>';

 body.innerHTML = head + kpis + insHtml + chartHtml + dayTable +
 '<div class="rp-grid">' +
 groupPanel('Metodo di pagamento', '💳', S.pays, S.rev, '#175cd3') +
 groupPanel('Tipo di ordine', '🛵', S.types, S.rev, '#0e9384') +
 stHtml + prodHtml + catHtml + szHtml +
 groupPanel('Operatori (chi ha registrato gli ordini)', '👤', S.ops, S.rev, '#5925dc') +
 custHtml + streetHtml +
 '</div><div style="height:14px"></div>' + listHtml;
 try{ if(window.bpV38) window.bpV38.report(v, body); }catch(e){ bpWarn(e); }
 }

 /* ---------- controlli ---------- */
 function syncControls(){
 document.querySelectorAll('#rpSeg [data-rp-mode]').forEach(function(b){ b.classList.toggle('active', b.getAttribute('data-rp-mode') === RP.mode); });
 var inp = el('rpDate');
 if(inp){
 var wantType = RP.mode === 'month' ? 'month' : 'date';
 if(inp.type !== wantType) inp.type = wantType;
 inp.value = RP.mode === 'month' ? RP.date.slice(0, 7) : RP.date;
 }
 }
 window.rpSetMode = function(m){ RP.mode = m; loadAnalyticsData(); };
 window.rpShift = function(dir){ RP.date = shiftDate(RP.mode, RP.date || toLocalDateStr(new Date()), dir); loadAnalyticsData(); };
 window.rpToday = function(){ RP.date = toLocalDateStr(new Date()); loadAnalyticsData(); };
 window.rpPick = function(val){
 if(!val) return;
 RP.date = RP.mode === 'month' ? val + '-01' : val;
 loadAnalyticsData();
 };

 /* ---------- caricamento ---------- */
 window.loadAnalyticsData = async function(){
 var body = el('rpBody');
 if(!body) return;
 if(!RP.date) RP.date = toLocalDateStr(new Date());
 syncControls();
 var seq = ++RP.seq;
 var range = rangeOf(RP.mode, RP.date), prev = prevRangeOf(RP.mode, range);
 try{ if(window.bpRpHook) bpRpHook('load', {mode: RP.mode, date: RP.date, range: range}); }catch(e){} /* b38.474: 421-bpreport2.js */
 body.innerHTML = '<div class="rp-panel rp-loading">⏳ Caricamento del report…</div>';

 var list = [], prevList = [], items = new Map(), local = false;
 try{
 if(typeof sb === 'undefined' || !sb) throw new Error('no-db');
 var res = await Promise.all([fetchOrders(range.start, range.end), fetchOrders(prev.start, prev.end)]);
 list = res[0]; prevList = res[1];
 items = await fetchItems(list.map(function(o){ return o.id; }));
 }catch(err){
 try{ if(typeof bpWarn === 'function') bpWarn(err); }catch(e){}
 local = true;
 var src = [];
 try{ src = (typeof orders !== 'undefined' && orders.length) ? orders : JSON.parse(localStorage.getItem('bp_orders_v1') || '[]'); }catch(e){ src = []; }
 var inR = function(r){ return function(o){ var t = new Date(bpEffTs(o)); return t >= r.start && t < r.end; }; };
 list = src.filter(inR(range)); prevList = src.filter(inR(prev));
 items = (typeof itemsByOrder !== 'undefined') ? itemsByOrder : new Map();
 }
 if(seq !== RP.seq) return;

 RP.view = { mode: RP.mode, date: RP.date, range: range, label: rangeLabel(RP.mode, range), orders: list, items: items, local: local,
 S: compute(list, items, range), P: compute(prevList, new Map(), prev), prevList: prevList, prev: prev };
 render(RP.view);
 try{ if(window.bpRpHook) bpRpHook('view', RP.view); }catch(e){ bpWarn(e); }
 };

 window.bpRpApi = {st: RP, compute: compute, rangeOf: rangeOf, isDeliv: isDeliv, isCash: isCash}; /* b38.474: نفس الحساب للشاشة الجديدة */

 /* ---------- stampa & CSV ---------- */
 window.rpPrint = function(){
 var body = el('rpBody');
 if(!body || !RP.view) return;
 var w = window.open('', '_blank');
 if(!w){ alert('Il browser ha bloccato la finestra di stampa. Consenti i pop-up e riprova.'); return; }
 var printCss = ':root{--red:#b42318;--green:#16794b;--blue:#175cd3;--orange:#b54708;--purple:#5925dc;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#202124}' +
 '*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:18px;background:#fff}' +
 '.ph{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #b42318;padding-bottom:8px;margin-bottom:14px}.ph b{font-size:24px;color:#b42318}' +
 '.rp-panel,.rp-kpi{box-shadow:none;break-inside:avoid}.rp-controls{display:none}.rp-details>summary{font-size:15px}@page{size:A4;margin:12mm}' +
 '.rp-chart{height:190px}.rp-grid{grid-template-columns:1fr 1fr}';
 w.document.write('<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Report ' + esc(RP.view.label) + '</title><style>' + RP_CSS + printCss + '</style></head><body>' +
 '<div class="ph"><div><b>' + esc(bpBrandUp()) + '</b><div>Report ' + MODE_LABEL[RP.view.mode].toLowerCase() + ' · ' + esc(RP.view.label) + '</div></div><div class="rp-muted">Stampato il ' + new Date().toLocaleString('it-IT') + '</div></div>' +
 body.innerHTML.replace(/<details/g, '<details open') + '</body></html>');
 w.document.close(); w.focus();
 setTimeout(function(){ try{ w.print(); }catch(e){} }, 400);
 };

 window.rpCsv = function(){
 var v = RP.view;
 if(!v || !v.orders.length){ alert('Nessun ordine da esportare per questo periodo.'); return; }
 var rows = [['ID', 'Data', 'Ora', 'Cliente', 'Telefono', 'Tipo', 'Indirizzo', 'Pagamento', 'Stato', 'Totale', 'Operatore']];
 v.orders.forEach(function(o){
 var d = new Date(bpEffTs(o));
 rows.push([o.id, toLocalDateStr(d), d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }), o.customer_name || '', o.phone || '', o.order_type || '', o.address || '', o.payment_method || '', normStatus(o.status), Number(o.total || 0).toFixed(2).replace('.', ','), o.created_by_email || '']);
 });
 var csv = '\ufeff' + rows.map(function(r){ return r.map(function(c){ return '"' + String(c).replace(/"/g, '""') + '"'; }).join(';'); }).join('\r\n');
 var a = document.createElement('a');
 a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
 a.download = 'report_' + v.mode + '_' + v.date + '.csv';
 document.body.appendChild(a); a.click();
 setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
 };

})();

 // --- زر الوضع الليلي المريح للعين (Dark Mode v31) ---
