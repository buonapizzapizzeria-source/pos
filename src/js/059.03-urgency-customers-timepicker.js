/* ================= CALCOLO URGENZA & ORDINAMENTO AUTOMATICO PER ORARIO DI CONSEGNA ================= */
function __fmMin(n){ n = Math.abs(n); return n >= 60 ? Math.floor(n / 60) + 'h ' + (n % 60) + 'min' : n + ' min'; }
/* b38.531: أوردر محجوز ليوم تاني = {g:'SABATO', d:'26/12'}، وإلا null. الورق والجيرو بيسألوا هنا */
window.bpDayTag = function(o){
 try{
  if(!o || !o.is_scheduled || !o.scheduled_at) return null; var d = new Date(o.scheduled_at), n = new Date(); if(isNaN(d.getTime()) || d.toDateString() === n.toDateString() || d.getTime() - n.getTime() < 6 * 36e5) return null;
  return {g: ['DOMENICA', 'LUNEDÌ', 'MARTEDÌ', 'MERCOLEDÌ', 'GIOVEDÌ', 'VENERDÌ', 'SABATO'][d.getDay()], ar: ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'][d.getDay()], d: bpPad2(d.getDate()) + '/' + bpPad2(d.getMonth() + 1)};
 }catch(e){ return null; }
};
function getOrderUrgencyMeta(o){
 var parsed = splitTimeAndNotes(o.notes), tStr = parsed.time || 'Prima possibile';
 var st = normStatus(o.status), isDone = ['Completato','Annullato'].indexOf(st) >= 0;
 var now = Date.now(), created = o.created_at ? new Date(o.created_at).getTime() : now;
 var m = /^(\d{1,2}):(\d{2})$/.exec(tStr);
 var schedTs = (o.is_scheduled && o.scheduled_at) ? new Date(o.scheduled_at).getTime() : NaN;
 if(!isNaN(schedTs)){ var sdt = new Date(schedTs); tStr = bpPad2(sdt.getHours()) + ':' + bpPad2(sdt.getMinutes()); m = /^(\d{1,2}):(\d{2})$/.exec(tStr); }
 if(!m){
 if(!isDone && st !== 'In consegna' && window.bpShiftHidesAsap && window.bpShiftHidesAsap(created)) return {type:'future', shiftHidden:true, timeLabel:'Subito', sortMinutes:created/60000, diffMinutes:0, isUrgent:false, isOverdue:false, cardClass:'', badgeClass:'urg-badge-scheduled', badgeText: window.bpShiftBadgeAsap(created)};
 var wait = Math.max(0, Math.round((now - created) / 60000));
 var late = !isDone && st !== 'In consegna' && wait >= 25;
 return {type:'asap', timeLabel:'Prima possibile', sortMinutes: now / 60000 - 5 - Math.min(wait, 60), diffMinutes:0, waitMins:wait,
 isUrgent:true, isOverdue:late, cardClass: late ? 'urg-overdue' : 'urg-soon', badgeClass: late ? 'urg-badge-overdue' : 'urg-badge-asap',
 badgeText: late ? '🚨 SUBITO (attesa ' + wait + ' min)' : '⚡ SUBITO (' + wait + ' min fa)'};
 }
 var d = new Date(created); d.setHours(Number(m[1]), Number(m[2]), 0, 0);
 var tgt = isNaN(schedTs) ? d.getTime() : schedTs, diff = Math.round((tgt - now) / 60000), tm = tgt / 60000;
 if(!isNaN(schedTs) && !isDone && diff > 0 && new Date(schedTs).toDateString() !== new Date(now).toDateString()){
  var __d0 = new Date(now); __d0.setHours(0,0,0,0); var __d1 = new Date(schedTs); __d1.setHours(0,0,0,0);
  var __days = Math.round((__d1.getTime() - __d0.getTime()) / 86400000);
  return {type:'future', timeLabel:tStr, sortMinutes:tm, diffMinutes:diff, isUrgent:false, isOverdue:false, cardClass:'', badgeClass:'urg-badge-scheduled', badgeText:'⏳ tra ' + __days + (__days === 1 ? ' giorno' : ' giorni')};
 }
 if(!isDone && st !== 'In consegna' && window.bpShiftHides && window.bpShiftHides(tgt, diff)) return {type:'future', shiftHidden:true, timeLabel:tStr, sortMinutes:tm, diffMinutes:diff, isUrgent:false, isOverdue:false, cardClass:'', badgeClass:'urg-badge-scheduled', badgeText: window.bpShiftBadge(tgt, diff, tStr)};
 if(isDone) return {type:'done', timeLabel:tStr, sortMinutes:tm, diffMinutes:diff, isUrgent:false, isOverdue:false, cardClass:'', badgeClass:'time-badge', badgeText:'⏰ ' + tStr};
 if(diff < 0) return {type:'overdue', timeLabel:tStr, sortMinutes: tm - 1000000, diffMinutes:diff, isUrgent:true, isOverdue:true,
 cardClass:'urg-overdue', badgeClass:'urg-badge-overdue', badgeText:'🚨 ' + tStr + ' · IN RITARDO DI ' + __fmMin(diff)};
 if(diff <= 25) return {type:'soon', timeLabel:tStr, sortMinutes:tm, diffMinutes:diff, isUrgent:true, isOverdue:false,
 cardClass:'urg-soon', badgeClass:'urg-badge-soon', badgeText: diff === 0 ? '🔥 ' + tStr + ' · ADESSO!' : '🔥 ' + tStr + ' · tra ' + diff + ' min'};
 return {type:'scheduled', timeLabel:tStr, sortMinutes:tm, diffMinutes:diff, isUrgent:false, isOverdue:false,
 cardClass:'', badgeClass:'urg-badge-scheduled', badgeText:'⏰ ' + tStr + ' (tra ' + __fmMin(diff) + ')'};
}

function sortOpenOrdersList(list){
 let copy = [...list];
 if(openOrdersSortMode === 'created'){
 return copy.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
 }
 return copy.sort((a,b) => {
 let ua = getOrderUrgencyMeta(a);
 let ub = getOrderUrgencyMeta(b);
 if(ua.sortMinutes !== ub.sortMinutes) return ua.sortMinutes - ub.sortMinutes;
 return new Date(a.created_at) - new Date(b.created_at);
 });
}

function setOpenOrdersSort(mode){
 openOrdersSortMode = mode;
 el('sortTimeBtn').classList.toggle('active', mode === 'time');
 el('sortCreatedBtn').classList.toggle('active', mode === 'created');
 renderOrders();
}

function checkUrgentOrdersAlert(openList){
 var s = loadSettings();
 if(!s.ui.showUrgencyBanner){
  var banner = el('urgencyRadarBanner');
  if(banner) banner.classList.add('hidden');
  return;
 }
 var banner = el('urgencyRadarBanner');
 if(!banner) return;
 if(!banner) return;

 let overdueList = [];
 let soonList = [];

 openList.forEach(o => {
 let st = normStatus(o.status);
 if(st === 'In consegna') return;
 let u = getOrderUrgencyMeta(o);
 if(u.isOverdue) overdueList.push({order: o, meta: u});
 else if(u.type === 'soon' && u.diffMinutes <= 20) soonList.push({order: o, meta: u});
 });

 var __todayStr = new Date().toDateString();
 let bookToday = openList.filter(o => o.is_scheduled && o.scheduled_at && new Date(o.scheduled_at).toDateString() === __todayStr && normStatus(o.status) === 'Nuovo');
 if(!overdueList.length && !soonList.length && !bookToday.length){
 banner.classList.add('hidden');
 return;
 }

 banner.classList.remove('hidden');
 banner.classList.toggle('critical', overdueList.length > 0);

 let parts = [];
 if(overdueList.length){
 parts.push(`🚨 ${overdueList.length} in ritardo (${overdueList.map(x=>`#${x.order.id} ore ${x.meta.timeLabel}`).join(', ')})`);
 }
 if(soonList.length){
 parts.push(`🔥 ${soonList.length} in consegna entro 20 min (${soonList.map(x=>`#${x.order.id} ore ${x.meta.timeLabel}`).join(', ')})`);
 }

 el('urgencyBannerTitle').textContent = overdueList.length
 ? `🚨 ATTENZIONE: ${overdueList.length} ordini hanno superato l'orario richiesto!`
 : soonList.length ? `🔥 Hai ${soonList.length} ordini in scadenza nei prossimi 20 minuti!` : `📅 Hai ${bookToday.length} prenotazioni per oggi!`;
 if(bookToday.length) parts.push(`📅 ${bookToday.length} prenotazioni di oggi (${bookToday.map(x=>`#${x.id} ore ${bpPad2(new Date(x.scheduled_at).getHours())}:${bpPad2(new Date(x.scheduled_at).getMinutes())}`).join(', ')})`);
 el('urgencyBannerSub').textContent = parts.join(' · ');

 let newlyCritical = [...overdueList, ...soonList.filter(x=>x.meta.diffMinutes <= 15)]
 .filter(x => !alertedUrgentOrderIds.has(x.order.id));

 if(newlyCritical.length){
 newlyCritical.forEach(x => alertedUrgentOrderIds.add(x.order.id));
 playOrderChime(false);
 let first = newlyCritical[0];
 el('toastTitle').textContent = `⏰ Ordine #${first.order.id} in scadenza (${first.meta.timeLabel})!`;
 el('toastSub').textContent = `${bpNm(first.order)} · ${first.meta.badgeText}`;
 el('liveOrderToast').classList.remove('hidden');
 setTimeout(()=>{el('liveOrderToast').classList.add('hidden');}, 8000);
 }

 window.__bpBookAlerted = window.__bpBookAlerted || {};
 let newBook = bookToday.filter(o => { let k = o.id + '|' + __todayStr; if(window.__bpBookAlerted[k]) return false; window.__bpBookAlerted[k] = 1; return true; });
 if(newBook.length && !newlyCritical.length){
 playOrderChime(false);
 let fb = newBook[0], fbt = new Date(fb.scheduled_at);
 el('toastTitle').textContent = `📅 Prenotazione di oggi: ordine #${fb.id} (${bpPad2(fbt.getHours())}:${bpPad2(fbt.getMinutes())})`;
 el('toastSub').textContent = `${bpNm(fb)} · da avviare`;
 el('liveOrderToast').classList.remove('hidden');
 setTimeout(()=>{el('liveOrderToast').classList.add('hidden');}, 8000);
 }
}

/* ================= RUBRICA AUTOMATICA CLIENTI, TELEFONI, VIE & ULTIMO ORDINE ================= */
function loadSavedCustomerDirectory(){
 try{
 let raw = localStorage.getItem('bp_crm_customers_v7');
 if(raw){
 let arr = JSON.parse(raw);
 if(Array.isArray(arr)) customerDirectory = arr;
 }
 let rawStreets = localStorage.getItem('bp_crm_streets_v7');
 if(rawStreets){
 let sArr = JSON.parse(rawStreets);
 if(Array.isArray(sArr)) sArr.forEach(s => knownStreets.add(s));
 }
 }catch(e){ bpWarn(e); }
 updateCrmCountBadge();
}

function saveCustomerDirectoryToStorage(){
 try{
 localStorage.setItem('bp_crm_customers_v7', JSON.stringify(customerDirectory.slice(0, 5000)));
 localStorage.setItem('bp_crm_streets_v7', JSON.stringify([...knownStreets].slice(0, 400)));
 }catch(e){ bpWarn(e); }
 updateCrmCountBadge();
}

function updateCrmCountBadge(){
 let b = el('crmCountBadge');
 if(b) b.textContent = customerDirectory.length;
}

/* b38.576: il numero sullo scontrino delle app (Just Eat 02 9475 7275) e' del centralino, uguale per tutti: non e' un cliente. Resta sull'ordine per chiamare, ma non cerca, non completa e non salva nessuno in rubrica */
var BP_PLAT_TAG = /(?:\(|🛵\s*)(?:Deliveroo|Glovo|Just Eat)\)?\s*$/i;
window.bpPlatPhone = function(p, learn){
 var k = String(p||'').replace(/\D+/g,'').replace(/^(?:00)?39(\d{9,10})$/,'$1'); if(k.length < 6) return false; if(k === '0294757275') return true;
 var a = []; try{ a = JSON.parse(localStorage.getItem('bp_plat_ph') || '[]'); }catch(e){} if(a.indexOf(k) >= 0) return true;
 if(learn && /^[08]/.test(k)){ a.push(k); try{ localStorage.setItem('bp_plat_ph', JSON.stringify(a.slice(-20))); }catch(e){} return true; } return false;
};
function normalizePhoneKey(p){
 if(window.bpPlatPhone && bpPlatPhone(p)) return '';
 return String(p||'').replace(/\D+/g,'').replace(/^39(\d{9,10})$/,'$1');
}

function extractStreetBaseName(addr){
 let s = String(addr||'').trim();
 let m = s.match(/^((?:via|viale|piazza|corso|vicolo|cascina|frazione|strada)\s+[a-zA-ZàèéìòùÀÈÉÌÒÙ'\s]+?)(?:\s+\d+|\s*,|$)/i);
 return m ? m[1].trim() : '';
}

function upsertCustomerProfile(name, phone, address, incrementCount=false, lastOrderId=null){
 let cName = String(name||'').trim();
 let cPhone = String(phone||'').trim();
 let cAddr = String(address||'').trim();

 if(!cName && !cPhone && !cAddr) return;
 if(cName.toLowerCase() === 'cliente' || cName.toLowerCase() === 'cliente al banco') cName = '';

 if(cAddr.length > 4){
 knownStreets.add(cAddr);
 let baseSt = extractStreetBaseName(cAddr);
 if(baseSt.length > 5) knownStreets.add(baseSt + ', ' + TPL_CITY);
 }

 if(BP_PLAT_TAG.test(cName) || (cPhone && bpPlatPhone(cPhone))) return; /* ordine di un'app: la via si impara, il cliente no */
 let phoneKey = normalizePhoneKey(cPhone);
 let nameKey = cName.toLowerCase();
 let addrKey = cAddr.toLowerCase();

 let strict = false; try{ strict = localStorage.getItem('bp_cust_v2') === '1'; }catch(e){}
 let existing = customerDirectory.find(c => {
 if(phoneKey && phoneKey.length >= 6 && normalizePhoneKey(c.phone) === phoneKey) return true;
 if(strict && phoneKey && phoneKey.length >= 6) return false;
 if(nameKey && addrKey && c.name.toLowerCase() === nameKey && c.address.toLowerCase() === addrKey) return true;
 if(nameKey && nameKey.length >= 3 && c.name.toLowerCase() === nameKey && (!phoneKey || !c.phone)) return true;
 if(addrKey && addrKey.length >= 6 && c.address.toLowerCase() === addrKey && (!nameKey || !c.name)) return true;
 return false;
 });

 if(existing){
 if(cName && (!existing.name || (!strict && cName.length >= existing.name.length))) existing.name = cName;
 if(cPhone && (!existing.phone || (!strict && cPhone.length >= existing.phone.length))) existing.phone = cPhone;
 if(cAddr && (!existing.address || (!strict && cAddr.length >= existing.address.length))) existing.address = cAddr;
 if(incrementCount) existing.ordersCount = (existing.ordersCount ?? 0) + 1;
 if(lastOrderId) existing.lastOrderId = lastOrderId;
 existing.lastSeen = Date.now();
 }else if(!cName && cPhone){
 /* b38.338: رقم من غير اسم مش بيتحط في دليل العملاء (الرقم بيتسجّل في ملاحظة الأوردر) */
 }else{
 customerDirectory.unshift({
 name: cName,
 phone: cPhone,
 address: cAddr,
 ordersCount: 1,
 lastOrderId: lastOrderId,
 lastSeen: Date.now()
 });
 }
}

function rebuildCustomerDirectoryFromOrders(ordersList){
 for(let i = customerDirectory.length - 1; i >= 0; i--){ const c = customerDirectory[i]; if(c && (BP_PLAT_TAG.test(String(c.name||'').trim()) || (c.phone && bpPlatPhone(c.phone)))) customerDirectory.splice(i, 1); }
 customerDirectory.forEach(function(c){c.ordersCount = 0;});
 let chronological = [...(ordersList||[])].reverse();
 chronological.forEach(o => {
 upsertCustomerProfile(o.customer_name, o.phone, o.address, true, o.id);
 });
 customerDirectory.sort((a,b) => (b.lastSeen||0) - (a.lastSeen||0));
 saveCustomerDirectoryToStorage();
}

/* ================= TROVA E RIPETI ULTIMO ORDINE DEL CLIENTE ================= */
function findLastOrderForCustomer(name, phone, address){
 let pKey = normalizePhoneKey(phone);
 let nKey = String(name||'').trim().toLowerCase();
 let aKey = String(address||'').trim().toLowerCase();

 for(let o of orders){
 if(normStatus(o.status) === 'Annullato') continue;
 if(editingOrderId && o.id === editingOrderId) continue;
 let items = (itemsByOrder.get(o.id) || []).filter(i => !bpIsSvc(i.product_name));
 if(!items.length) continue;

 let oPhone = normalizePhoneKey(o.phone);
 let oName = String(o.customer_name||'').trim().toLowerCase();
 let oAddr = String(o.address||'').trim().toLowerCase();

 if(pKey && pKey.length >= 6 && oPhone === pKey) return { order: o, items };
 if(nKey && nKey.length >= 3 && oName === nKey) return { order: o, items };
 if(aKey && aKey.length >= 6 && oAddr === aKey) return { order: o, items };
 }
 return null;
}

function checkAndShowLastOrderBanner(){
 if(editingOrderId){
 el('customerLastOrderBanner')?.classList.add('hidden');
 return;
 }
 let name = el('customer').value;
 let phone = el('phone').value;
 let addr = el('address').value;
 let banner = el('customerLastOrderBanner');
 if(!banner) return;

 let found = findLastOrderForCustomer(name, phone, addr);
 if(!found){
 banner.classList.add('hidden');
 return;
 }

 let { order, items } = found;
 let dateStr = new Date(order.created_at).toLocaleDateString('it-IT',{day:'2-digit',month:'2-digit'});
 el('lastOrderDateLbl').textContent = `#${order.id} del ${dateStr}`;
 el('lastOrderItemsPreview').innerHTML = items.map(i => `🍕 <strong>${i.quantity}× ${esc(i.product_name)}</strong> <span class="muted">(${esc(i.size||'Normale')})</span>`).join(' &nbsp;·&nbsp; ');
 el('repeatLastOrderBtn').onclick = () => repeatOrderIntoCart(order, items, false);
 banner.classList.remove('hidden');
}

function repeatOrderIntoCart(order, items, alsoFillCustomer=false){
 if(alsoFillCustomer){
 cancelEditOrderMode();
 if(order){
 if(order.customer_name) el('customer').value = order.customer_name;
 if(order.phone) el('phone').value = order.phone;
 if(order.order_type && ['Consegna','Asporto'].includes(order.order_type)){
 el('type').value = order.order_type;
 toggleAddress();
 }
 if(order.address){
 el('type').value = 'Consegna';
 toggleAddress();
 el('address').value = order.address;
 }
 if(order.payment_method && ['Contanti','Carta','Altro','Da pagare'].includes(order.payment_method)){
 el('payment').value = order.payment_method;
 onPaymentMethodChange();
 }
 }
 }

 let foodItems = (items || []).filter(i => !bpIsSvc(i.product_name));
 if(!foodItems.length){
 alert('Nessun articolo trovato in questo ordine.');
 return;
 }

 let activeMenu = getActiveMenu();
 foodItems.forEach(i => {
 let parsed = splitProductAndMods(i.product_name);
 let baseLow = parsed.baseName.toLowerCase();
 let matchedProd = activeMenu.find(p => p.name.toLowerCase() === baseLow);

 let removedArr = [];
 let addedArr = [];
 let noteTxt = '';
 parsed.mods.forEach(m => {
 if(/^nota:\s*/i.test(m)) noteTxt = m.replace(/^nota:\s*/i,'').trim();
 else if(/^senza\s+/i.test(m)) removedArr.push(m.replace(/^senza\s+/i,'').trim());
 else if(/^\+\s*/.test(m)) addedArr.push(m.replace(/^\+\s*/,'').trim());
 else addedArr.push(m.trim());
 });

 let size = i.size || 'Normale';
 let qty = Number(i.quantity || 1);
 let unitPrice = Number(i.unit_price || 0);

 if(matchedProd){
 let basePrice = size === 'Maxi' && matchedProd.price_maxi != null ? Number(matchedProd.price_maxi) : Number(matchedProd.price_normal || unitPrice);
 let extraPrice = Math.max(0, unitPrice - basePrice);
 let modSig = [...removedArr, ...addedArr].join('_') || 'base';
 let key = `${matchedProd.id}-${size}-${modSig}`;
 let existing = cart.get(key);
 if(existing){
 existing.qty += qty;
 }else{
 cart.set(key, {
 menu_id: matchedProd.id,
 name: matchedProd.name,
 category: matchedProd.category || '',
 baseDesc: matchedProd.description || '',
 size,
 basePrice,
 extraPrice,
 price: (/^regalo (promo|fedelt)/i.test(noteTxt) ? 0 : (unitPrice || basePrice)),
 qty,
 removedIngs: removedArr,
 addedIngs: addedArr,
 itemNote: noteTxt
 });
 }
 }else{
 let key = `custom-${parsed.baseName}-${size}-${Date.now()}-${Math.random()}`;
 cart.set(key, {
 menu_id: null,
 name: parsed.baseName,
 category: 'Menu',
 baseDesc: '',
 size,
 basePrice: unitPrice,
 extraPrice: 0,
 price: unitPrice,
 qty,
 removedIngs: removedArr,
 addedIngs: addedArr,
 itemNote: noteTxt
 });
 }
 });

 renderCart();
 playOrderChime(true);
 if(alsoFillCustomer){
 switchTab('new');
 checkAndShowLastOrderBanner();
 }
 setMsg('orderMsg', `🔄 Articoli dell'ordine #${order.id} caricati nel carrello!`, 'success');
}

function hideAllAutoSuggest(){
 ['suggestCustomer','suggestPhone','suggestAddress'].forEach(id=>{
 let box = el(id);
 if(box) box.classList.add('hidden');
 });
}

function applyCustomerSuggestion(profile){
 if(profile.name) el('customer').value = profile.name;
 if(profile.phone) el('phone').value = profile.phone;
 if(profile.address){
 el('address').value = profile.address;
 el('type').value = 'Consegna';
 toggleAddress();
 }
 hideAllAutoSuggest();
 checkAndShowLastOrderBanner();
}

function applyStreetOnlySuggestion(streetStr){
 el('address').value = streetStr;
 el('type').value = 'Consegna';
 toggleAddress();
 hideAllAutoSuggest();
 el('address').focus();
}

function clearCustomerFields(){
 /* scopa: azzera TUTTO il nuovo ordine e torna ai valori predefiniti (carrello, cliente, note, extra, sconto, orario, tipo, pagamento) */
 try{ if(typeof cart !== 'undefined' && cart.size && !confirm('Azzerare tutto l\'ordine? (carrello, cliente, note, extra, orario)')) return; }catch(e){}
 try{ if(typeof editingOrderId !== 'undefined' && editingOrderId != null) cancelEditOrderMode(); }catch(e){ bpWarn(e); }
 try{ window.__bpEditPaidId = null; }catch(e){}
 try{ cart.clear(); }catch(e){}
 ['customer','phone','address','notes','voiceSmartInput','cashGivenInput','extraAmountInput','extraReasonInput','discountAmountInput','discountReasonInput','tableNo'].forEach(function(id){ var x = el(id); if(x) x.value = ''; });
 try{ el('customerLastOrderBanner').classList.add('hidden'); }catch(e){}
 try{ hideAllAutoSuggest(); }catch(e){}
 try{ var t = el('type'); if(t){ t.value = 'Consegna'; t.dispatchEvent(new Event('change', {bubbles: true})); } }catch(e){ bpWarn(e); }
 try{ var pm = el('payment'); if(pm){ pm.value = 'Contanti'; pm.dispatchEvent(new Event('change', {bubbles: true})); } }catch(e){ bpWarn(e); }
 try{ bpResetSchedule(); }catch(e){}
 try{ var dh = el('deliveryHour'); if(dh){ dh.value = 'Prima possibile'; } onTimeHourChange(); }catch(e){ bpWarn(e); }
 try{ renderCart(); }catch(e){ bpWarn(e); }
 try{ setMsg('orderMsg', 'Ordine azzerato.', ''); }catch(e){}
}

function onCustomerFieldInput(sourceField){
 hideAllAutoSuggest();
 checkAndShowLastOrderBanner();

 let qName = el('customer').value.trim().toLowerCase();
 let qPhone = normalizePhoneKey(el('phone').value);
 let qAddr = el('address').value.trim().toLowerCase();

 let targetBoxId = sourceField === 'name' ? 'suggestCustomer' : (sourceField === 'phone' ? 'suggestPhone' : 'suggestAddress');
 let box = el(targetBoxId);
 if(!box) return;

 let query = sourceField === 'name' ? qName : (sourceField === 'phone' ? qPhone : qAddr);
 if(!query || query.length < 1){
 box.classList.add('hidden');
 return;
 }

 let matchedProfiles = customerDirectory.filter(c => {
 let nMatch = c.name && c.name.toLowerCase().includes(query);
 let pMatch = c.phone && (normalizePhoneKey(c.phone).includes(query) || c.phone.toLowerCase().includes(query));
 let aMatch = c.address && c.address.toLowerCase().includes(query);
 if(sourceField === 'phone') return pMatch || nMatch;
 if(sourceField === 'address') return aMatch || nMatch || pMatch;
 return nMatch || aMatch || pMatch;
 }).slice(0, 7);

 let streetSuggestions = [];
 if(sourceField === 'address'){
 streetSuggestions = [...knownStreets]
 .filter(st => st.toLowerCase().includes(query) && !matchedProfiles.some(p => (p.address||'').toLowerCase() === st.toLowerCase()))
 .slice(0, 5);
 }

 if(!matchedProfiles.length && !streetSuggestions.length){
 box.classList.add('hidden');
 return;
 }

 let html = '';
 matchedProfiles.forEach((p, idx) => {
 let lastOrd = findLastOrderForCustomer(p.name, p.phone, p.address);
 let lastItemsStr = lastOrd
 ? lastOrd.items.slice(0,3).map(i => `${i.quantity}× ${splitProductAndMods(i.product_name).baseName}`).join(', ')
 : '';
 html += `
 <div class="auto-item" data-profile-idx="${idx}">
 <div class="auto-item-top">
 <span>👤 ${esc(p.name || 'Cliente salvato')} ${p.phone ? `<span class="muted">· 📞 ${esc(p.phone)}</span>` : ''}</span>
 <span class="auto-tag">✓ Compila Tutto</span>
 </div>
 <div class="auto-item-sub">
 ${p.address ? `<span>📍 <strong>${esc(p.address)}</strong></span>` : '<span class="muted">Nessun indirizzo</span>'}
 ${lastItemsStr ? `<span style="color:#5925dc">· 🍕 Ultimo: ${esc(lastItemsStr)}</span>` : ''}
 </div>
 </div>
 `;
 });

 streetSuggestions.forEach((st, idx) => {
 html += `
 <div class="auto-item" data-street-idx="${idx}">
 <div class="auto-item-top">
 <span>🛣️ ${esc(st)}</span>
 <span class="auto-tag street">📍 Usa Via</span>
 </div>
 <div class="auto-item-sub">
 <span class="muted">Tocca per inserire la via e aggiungere il numero civico</span>
 </div>
 </div>
 `;
 });

 box.innerHTML = html;
 box.classList.remove('hidden');

 box.querySelectorAll('[data-profile-idx]').forEach(itemEl => {
 itemEl.onmousedown = (e) => {
 e.preventDefault();
 let p = matchedProfiles[Number(itemEl.getAttribute('data-profile-idx'))];
 if(p) applyCustomerSuggestion(p);
 };
 });

 box.querySelectorAll('[data-street-idx]').forEach(itemEl => {
 itemEl.onmousedown = (e) => {
 e.preventDefault();
 let st = streetSuggestions[Number(itemEl.getAttribute('data-street-idx'))];
 if(st) applyStreetOnlySuggestion(st);
 };
 });
}

document.addEventListener('click', (e) => {
 if(!e.target.closest('.field')) hideAllAutoSuggest();
});

function enrichFieldsFromCustomerDirectory(){
 if(BP_PLAT_TAG.test(el('customer').value.trim()) || bpPlatPhone(el('phone').value)) return;
 let curName = el('customer').value.trim();
 let curPhone = normalizePhoneKey(el('phone').value);
 let curAddr = el('address').value.trim();

 if(curPhone.length >= 6){
 let foundByPhone = customerDirectory.find(c => normalizePhoneKey(c.phone) === curPhone);
 if(foundByPhone){
 if(!curName && foundByPhone.name) el('customer').value = foundByPhone.name;
 if(!curAddr && foundByPhone.address){
 el('address').value = foundByPhone.address;
 el('type').value = 'Consegna';
 toggleAddress();
 }
 checkAndShowLastOrderBanner();
 return;
 }
 }

 if(curAddr.length >= 5){
 let foundByAddr = customerDirectory.find(c => c.address && c.address.toLowerCase() === curAddr.toLowerCase());
 if(foundByAddr){
 if(!curName && foundByAddr.name) el('customer').value = foundByAddr.name;
 if(!curPhone && foundByAddr.phone) el('phone').value = foundByAddr.phone;
 checkAndShowLastOrderBanner();
 return;
 }
 }

 if(curName.length >= 3){
 let foundByName = customerDirectory.find(c => c.name && c.name.toLowerCase() === curName.toLowerCase());
 if(foundByName){
 if(!curPhone && foundByName.phone) el('phone').value = foundByName.phone;
 if(!curAddr && foundByName.address){
 el('address').value = foundByName.address;
 el('type').value = 'Consegna';
 toggleAddress();
 }
 checkAndShowLastOrderBanner();
 }
 }
}

/* ================= SELETTORE ORARIO SU 2 COLONNE (11:00 AM -> 11:00 PM) ================= */
function populateDeliveryTimeSlots(){
 const hSel = el('deliveryHour');
 if(!hSel) return;
 let html = `<option value="Prima possibile">⚡ Prima possibile (Subito)</option>`;
 for(let h = 11; h <= 23; h++){
 let hPad = String(h).padStart(2,'0');
 let ampm = h < 12 ? `${h}:00 AM` : (h === 12 ? `12:00 PM` : `${h-12}:00 PM`);
 html += `<option value="${hPad}">🕒 Ore ${hPad}:00 (${ampm})</option>`;
 }
 hSel.innerHTML = html;
 onTimeHourChange();
}

function onTimeHourChange(){
 let hVal = el('deliveryHour').value;
 let mSel = el('deliveryMinute');
 let mWrap = el('deliveryMinuteWrap');
 if(!mSel || !mWrap) return;
 if(hVal === 'Prima possibile'){
 mSel.disabled = true;
 mWrap.style.opacity = '0.45';
 }else{
 mSel.disabled = false;
 mWrap.style.opacity = '1';
 }
}

function getSelectedDeliveryTime(){
 let hVal = el('deliveryHour')?.value || 'Prima possibile';
 if(hVal === 'Prima possibile') return 'Prima possibile';
 let mVal = el('deliveryMinute')?.value || '00';
 return `${hVal}:${mVal}`;
}

function setDeliveryTimeDropdown(timeStr){
 if(!timeStr) return;
 let hSel = el('deliveryHour');
 let mSel = el('deliveryMinute');
 if(!hSel || !mSel) return;
 let clean = String(timeStr).trim();
 if(/subito|prima possibile|adesso|ora/i.test(clean)){
 hSel.value = 'Prima possibile';
 onTimeHourChange();
 return;
 }
 let m = clean.match(/(\d{1,2})(?:[:.](\d{2}))?/);
 if(m){
 let hh = Number(m[1]);
 let mm = m[2] ? Number(m[2]) : 0;
 if(hh >= 1 && hh <= 10) hh += 12;
 if(hh < 11) hh = 11;
 if(hh > 23) hh = 23;

 let bestQ = Math.min(55, Math.round(mm / 5) * 5);
 hSel.value = String(hh).padStart(2,'0');
 onTimeHourChange();
 mSel.value = String(bestQ).padStart(2,'0');
 }
}

function parseSpokenTimeSlot(text){
 let s = String(text||'').toLowerCase();
 if(/\b(subito|prima possibile|il prima possibile|adesso|اسرع وقت|حالا)\b/i.test(s)){
 return 'Prima possibile';
 }
 const wordHours = {
 'undici':11,'dodici':12,'una':13,'due':14,'tre':15,'quattro':16,'cinque':17,'sei':18,'sette':19,'otto':20,'nove':21,'dieci':22,
 'tredici':13,'quattordici':14,'quindici':15,'sedici':16,'diciassette':17,'diciotto':18,'diciannove':19,'venti':20,'ventuno':21,'ventidue':22,'ventitre':23,
 'حداشر':11,'اتناشر':12,'واحده':13,'واحدة':13,'سبعه':19,'سبعة':19,'ثمانيه':20,'ثمانية':20,'تمانيه':20,'تسعه':21,'تسعة':21,'عشره':22,'عشرة':22
 };
 for(let [w, hVal] of Object.entries(wordHours)){
 let rx = new RegExp(`(?:per\\s+le|alle\\s+ore|alle|entro\\s+le|verso\\s+le|orario|الساعة|ساعة)\\s*${w}(?:\\s+(?:e\\s+mezza|e\\s+mezzo|e\\s+un\\s+quarto|e\\s+tre\\s+quarti|meno\\s+un\\s+quarto|in\\s+punto|esatte|esatta|ونص|وربع|الا\\s+ربع|بالضبط|\\d{1,2}))?`, 'i');
 let m = s.match(rx);
 if(m){
 let fullMatch = m[0].toLowerCase();
 let hh = hVal;
 let mins = '00';
 if(fullMatch.includes('meno un quarto') || fullMatch.includes('الا ربع')){
 hh = Math.max(11, hh - 1);
 mins = '45';
 }else if(fullMatch.includes('mezz') || fullMatch.includes('ونص')) mins = '30';
 else if(fullMatch.includes('tre quarti')) mins = '45';
 else if(fullMatch.includes('quarto') || fullMatch.includes('وربع')) mins = '15';
 return `${String(hh).padStart(2,'0')}:${mins}`;
 }
 }

 let numRx = /(?:per\s+le|alle\s+ore|alle|entro\s+le|verso\s+le|orario|ore|الساعة|ساعة)\s*(\d{1,2})(?:[:.\s](\d{2}))?(?:\s*(e\s*mezza|e\s*mezzo|e\s*un\s*quarto|e\s*tre\s*quarti|meno\s*un\s*quarto|ونص|وربع|الا\s*ربع|بالضبط))?/i;
 let nm = s.match(numRx);
 if(nm){
 let hh = Number(nm[1]);
 if(hh >= 1 && hh <= 10) hh += 12;
 let mm = nm[2] ? nm[2] : '00';
 let tail = (nm[3]||'').toLowerCase();
 if(tail.includes('meno un quarto') || tail.includes('الا ربع')){
 hh = Math.max(11, hh - 1);
 mm = '45';
 }else if(tail.includes('mezz') || tail.includes('ونص')) mm = '30';
 else if(tail.includes('tre quarti')) mm = '45';
 else if(tail.includes('quarto') || tail.includes('وربع')) mm = '15';
 if(hh >= 11 && hh <= 23){
 return `${String(hh).padStart(2,'0')}:${mm}`;
 }
 }
 return null;
}

/* PAGATO: marcatore [✅ PAGATO] nelle note = il cliente ha già pagato, non chiedere i soldi */
const BP_PAID_RE = /\s*\[✅\s*PAGATO\]/i;
function splitTimeAndNotes(rawNotes){
 let str = String(rawNotes||'').trim();
 let paid = BP_PAID_RE.test(str);
 if(paid) str = str.replace(BP_PAID_RE, '').trim();
 let buoni = (str.match(BP_BN_RE) || [''])[0].trim(); if(buoni) str = str.replace(BP_BN_RE, '').trim(); /* b38.486 */
 let time = 'Prima possibile';
 let m = str.match(/^\[⏰\s*([^\]]+)\]\s*(.*)$/);
 if(m){
 time = m[1].trim();
 str = m[2].trim();
 }
 let cashInfo = null;
 let cm = str.match(/\[💶\s*([^\]]+)\]\s*(.*)$/);
 if(cm){
 cashInfo = cm[1].trim();
 str = cm[2].trim();
 }
 let salaTag = (String(rawNotes||'').match(/\[(?:SALA(?: [A-Z]\d+)?|SERVITO)\]/g) || []).join(' '); /* b38.93 */
 str = str.replace(/\s*\[(?:SALA(?: [A-Z]\d+)?|SERVITO)\]/g, '').trim();
 return { time, cashInfo, cleanNotes: str, paid, salaTag, buoni };
}

/* b38.36: «PAGATO» (💰) è l'unico segno di pagamento. 💳 è solo il promemoria «paga col POS» (metodo Carta, NON pagato). */
function bpPosDue(o){ var st = ''; try{ st = normStatus(o.status); }catch(e){} return !!o && bpPayKind(o.payment_method) === 'card' && bpNet(o) > 0 && !BP_PAID_RE.test(String(o.notes || '')) && st !== 'Completato' && st !== 'Annullato'; }
function bpPaidPillHtml(o){
 if(BP_PAID_RE.test(String(o.notes || ''))) return '<span class="pill" data-paid-pill="1" style="background:#067647;color:#fff;font-weight:900">✅ PAGATO</span>';
 if(bpPosDue(o)) return '<span class="pill" data-paid-pill="1" style="background:#b54708;color:#fff;font-weight:900">💳 PORTA IL POS</span>';
 return '';
}
/* Giro consegne: il fattorino vede subito se è già pagato, se serve il POS o se deve incassare */
function bpFetchT(url, opt, ms){ /* risposta completa entro 8 secondi, altrimenti errore */
 var ctl = window.AbortController ? new AbortController() : null, to;
 var limit = new Promise(function(_, rej){ to = setTimeout(function(){ try{ ctl && ctl.abort(); }catch(e){} rej(new Error('timeout: Google Maps non risponde')); }, ms || 8000); });
 var job = fetch(url, Object.assign({}, opt || {}, ctl ? {signal: ctl.signal} : {})).then(function(r){ return r.text().then(function(t){ r.bpText = t; return r; }); });
 return Promise.race([job, limit]).finally(function(){ clearTimeout(to); });
}
function bpGiroPay(o, short){
 if(!o) return '';
 var paid = BP_PAID_RE.test(String(o.notes || '')), k = bpPayKind(o.payment_method), bn = bpBn(o), t = euro(bpNet(o)), x;
 if(k === 'app') x = ['#6941c6', '📲 PAGATO IN APP · non incassare'];
 else if(paid) x = ['#067647', '✅ GIÀ PAGATO · non incassare'];
 else if(normStatus(o.status) === 'Completato') return '';
 else if(bn && !(bpNet(o) > 0)) x = ['#7a3e9d', '🎫 BUONI PASTO · ritira ' + bpBnTx(bn)];
 else if(k === 'card') x = ['#b54708', '💳 PAGA CON POS · porta il POS · ' + t];
 else if(k === 'due') x = ['#475467', '🕓 Da pagare (credito) · ' + t];
 else x = ['#b42318', '💶 INCASSA CONTANTI · ' + t];
 if(bn && !paid && bpNet(o) > 0 && (k === 'cash' || k === 'card')) x[1] += ' + 🎫 ' + bpBnTx(bn);
 if(short) x[1] = x[1].replace(' · non incassare', '').replace(' · porta il POS', '').replace('PAGA CON POS', 'PORTA POS').replace('INCASSA CONTANTI', 'INCASSA');
 return '<span class="bp-giro-pay" style="display:inline-block;margin-top:4px;padding:3px 10px;border-radius:999px;background:' + x[0] + ';color:#fff;font-weight:900;font-size:13px">' + x[1] + '</span>' + (k !== 'app' && !paid && k !== 'card' && k !== 'due' && window.bpResto && bpResto(o) ? ' <span class="bp-rt">· ' + bpRestoTx(o, bpRestoL()) + '</span>' : '');
}
function bpPaidBtnsSync(card, o){
 var paid = BP_PAID_RE.test(String(o.notes || '')), pos = bpPayKind(o.payment_method) === 'card';
 var c = card.querySelector('[data-paga]'), p = card.querySelector('[data-paga-pos]');
 if(c){ c.classList.toggle('bp-is-paid', paid); c.classList.toggle('bp-unpaid', !paid); c.innerHTML = paid ? '✅' : '💰'; c.title = paid ? 'PAGATO (tocca per annullare)' : 'NON pagato (tocca per segnare pagato)'; }
 if(p){ p.classList.toggle('bp-pos-on', pos && !paid); p.classList.toggle('bp-pos-hide', paid); p.title = pos ? 'Paga col POS (tocca per tornare ai contanti)' : 'Segna: paga col POS (porta il POS)'; }
}
/* b38.505 · وقت الدفع (orders.paid_at): بيتسجل مع «مدفوع»، أو لما الحساب المؤجل يتدفع، أو لما الأوردر يخلص وهو كاش/كارت. بيرجع فاضي لو اترجع في الدفع */
function bpPayAt(){ return new Date().toISOString(); }
async function bpTogglePaid(o, btn, mode){
 if(!o || o.__paidBusy) return;
 o.__paidBusy = true;
 var prev = String(o.notes || ''), wasPaid = BP_PAID_RE.test(prev), next = prev, pm = o.payment_method;
 if(mode === 'card'){
  if(wasPaid){ o.__paidBusy = false; return; } /* il promemoria POS non tocca mai un ordine pagato */
  if(bpPayKind(pm) === 'card') pm = 'Contanti';
  else { pm = 'Carta'; next = prev.replace(/\s*\[💶[^\]]*\]/, '').trim(); }
 } else {
  next = wasPaid ? prev.replace(BP_PAID_RE, '').trim() : (prev.trim() + ' [✅ PAGATO]').trim();
 }
 window.__bpHoldRender = Date.now() + 1500;
 try{
  var client = (typeof sb !== 'undefined' && sb) ? sb : window.sb;
  if(!client) throw new Error('no-db');
  var upd = {notes: next}; if(mode !== 'card') upd.paid_at = wasPaid ? null : bpPayAt(); if(pm !== o.payment_method) upd.payment_method = pm;
  var r = await client.from('orders').update(upd).eq('id', o.id);
  if(r && r.error) throw r.error;
  o.notes = next; o.payment_method = pm; if('paid_at' in upd) o.paid_at = upd.paid_at;
  try{ if(navigator.vibrate) navigator.vibrate(30); }catch(_){}
  var card = btn && btn.closest('.order'), h3 = card && card.querySelector('h3');
  if(h3){
   var pill = h3.querySelector('[data-paid-pill]'); if(pill) pill.remove();
   var tmp = document.createElement('span'); tmp.innerHTML = bpPaidPillHtml(o); if(tmp.firstChild){ var first = h3.querySelector('.pill'); if(first && first.nextSibling) h3.insertBefore(tmp.firstChild, first.nextSibling); else h3.appendChild(tmp.firstChild); }
  }
  if(card) bpPaidBtnsSync(card, o);
  setTimeout(function(){ try{ loadOrders(); }catch(_){} }, 1600);
 }catch(err){
  console.error('[bp] segna pagato fallito', err);
  alert('Non salvato: controlla la connessione e riprova.');
 }
 o.__paidBusy = false;
}

/* ================= v37: righe di servizio, aggiunta manuale, pizza a gusti ================= */
function bpIsSvc(n){ n = String(n || ''); return n === 'Supplemento Consegna' || /^(Aggiunta|Sconto) manuale/.test(n) || /^Sconto promo/i.test(n); }
function bpPR(){ try{ return window.bpPromoRows ? window.bpPromoRows() : []; }catch(e){ return []; } }
function bpPD(){ try{ return window.bpPromoDisc ? window.bpPromoDisc() : 0; }catch(e){ return 0; } }
function bpIsExtraRow(n){ return /^(Aggiunta|Sconto) manuale/.test(String(n || '')) || /^Sconto promo/i.test(String(n || '')); }
function bpPromoNames(items){ var out=[]; try{ (items||[]).forEach(function(i){ var n=String((i&&i.product_name)||''); if(/^Sconto promo/i.test(n)){ var k=n.replace(/^Sconto promo:?\s*/i,'').trim()||'Promo'; if(out.indexOf(k)<0) out.push(k); } }); }catch(e){} return out; }
function getExtraAmount(){
 var e = el('extraAmountInput'); if(!e) return 0;
 var v = parseFloat(String(e.value || '').replace(',', '.'));
 return (isNaN(v) || v <= 0) ? 0 : Math.round(v * 100) / 100;
}
function getExtraReason(){ var e = el('extraReasonInput'); return e ? String(e.value || '').replace(/[()]/g, '').trim() : ''; }
function extraRowFor(amount, reason){
 if(!(amount > 0)) return null;
 return {product_name: 'Aggiunta manuale' + (reason ? ': ' + reason : ''), size: 'Servizio', quantity: 1, unit_price: amount, line_total: amount};
}
function getDiscountAmount(){
 var e = el('discountAmountInput'); if(!e) return 0;
 var v = parseFloat(String(e.value || '').replace(',', '.'));
 if(isNaN(v) || v <= 0) return 0;
 var base = Math.round(getItemsSubtotal() * 100) + Math.round(Number(getActiveDeliveryFee() || 0) * 100) + Math.round(getExtraAmount() * 100);
 return Math.min(Math.round(v * 100), base) / 100;
}
function getDiscountReason(){ var e = el('discountReasonInput'); return e ? String(e.value || '').replace(/[()]/g, '').trim() : ''; }
function discountRowFor(amount, reason){
 amount = Number(amount || 0); if(!(amount > 0)) return null;
 return {product_name: 'Sconto manuale' + (reason ? ': ' + reason : ''), size: 'Servizio', quantity: 1, unit_price: -amount, line_total: -amount};
}
function bpAddDiscount(d){
 var e = el('discountAmountInput'); if(!e) return;
 var cur = parseFloat(String(e.value || '').replace(',', '.')); if(isNaN(cur)) cur = 0;
 e.value = d === 0 ? '' : String(Math.round((cur + d) * 100) / 100);
 renderCart();
}
function bpAddExtra(d){
 var e = el('extraAmountInput'); if(!e) return;
 e.value = d === 0 ? '' : String(Math.round((getExtraAmount() + d) * 100) / 100);
 renderCart();
}
/* v-fix: quarti uguali si raggruppano nel nome: 2 quarti Margherita = "½ Margherita", 3 = "¾ Margherita" (mai "¼ Margherita / ¼ Margherita") */
window.bpGroupGusti = function(texts, n){
 var order = [], cnt = {};
 texts.forEach(function(t){ if(cnt[t] == null){ cnt[t] = 0; order.push(t); } cnt[t]++; });
 var F = {2: {1: "½"}, 3: {1: "⅓", 2: "⅔"}, 4: {1: "¼", 2: "½", 3: "¾"}};
 if(order.length < 2) return texts.map(function(t){ return ((F[n] && F[n][1]) || "") + " " + t; }).join(" / ");
 return order.map(function(t){ var k = cnt[t]; return (k >= n ? "" : (((F[n] && F[n][k]) || (k + "/" + n)) + " ")) + t; }).join(" / ");
};
/* v-fix: legge anche i nomi raggruppati: "¾ Margherita / ¼ Wurstel" = 3 quarti + 1 quarto */
window.bpExpandGusti = function(raw, N){
 var m = String(raw).match(/^([½⅓¼⅔¾])\s*/), v = m ? {"¼": .25, "⅓": 1 / 3, "½": .5, "⅔": 2 / 3, "¾": .75}[m[1]] : 0;
 return v ? Math.max(1, Math.round(v * N)) : 1;
};
/* pizza a gusti: "Pizza metà metà: ½ Margherita / ½ Diavola" (vecchio formato con " + " ancora letto) */
function bpGustiInfo(baseName){
 var m = String(baseName || '').match(/^Pizza\s+(metà metà|\d\s*gusti):\s*(.+)$/i);
 if(!m) return null;
 var __N = /metà/i.test(m[1]) ? 2 : (parseInt(m[1], 10) || 4), parts = [];
 m[2].split(/\s+\/\s+|\s+\+\s+/).forEach(function(x){ var k = window.bpExpandGusti(x, __N), t = x.replace(/^[½⅓¼⅔¾]\s*/, '').trim(); if(t) for(var q = 0; q < k; q++) parts.push(t); });
 if(parts.length < 2) return null;
 return {label: m[1].toUpperCase(), parts: parts, unit: /metà/i.test(m[1]) ? 'METÀ' : 'GUSTO'};
}
function bpGustiPie(n){
 var cols = ['#fbbf24', '#f97316', '#ef4444', '#84cc16'], a = 360 / n, st = [];
 for(var i = 0; i < n; i++){ st.push(cols[i % 4] + ' ' + (i * a) + 'deg ' + ((i + 1) * a - 4) + 'deg', '#111 ' + ((i + 1) * a - 4) + 'deg ' + ((i + 1) * a) + 'deg'); }
 return 'conic-gradient(' + st.join(',') + ')';
}
/* logo 🍅/🧀 davanti agli ingredienti della pizza: pomodoro+mozzarella = 2 logo, solo uno dei due = 1 logo */
function bpIngKind(b){
 var l = String(b || "").toLowerCase().replace(/[.\s]+$/, "").trim();
 if(/^(pom|pomodor[oi]|salsa( di)? pomodor[oi]|passata( di pomodoro)?|sugo( di pomodoro)?)$/.test(l)) return "t";
 if(/^(mozz|mozzarella|fior ?di ?latte|fiordilatte)$/.test(l)) return "m";
 return "";
}
function bpLogoSplit(list){
 var t = -1, m = -1;
 (list || []).forEach(function(b, i){ var k = bpIngKind(b); if(k === "t" && t < 0) t = i; if(k === "m" && m < 0) m = i; });
 return {t: t, m: m, rest: (list || []).filter(function(b, i){ return i !== t && i !== m; })};
}
function bpGustiIngInner(name){
 try{
 var low = String(name).toLowerCase(), p = allMenu.find(function(x){ return String(x.name).toLowerCase() === low; });
 if(!p) return "";
 var L = bpLogoSplit(parseIngredients(p.description)), lg = (L.t >= 0 ? "🍅" : "") + (L.m >= 0 ? "🧀" : "");
 return (lg ? '<span class="gx-ico">' + lg + '</span> ' : "") + esc(L.rest.join(", "));
 }catch(e){ return ""; }
}
function bpGustiIng(name){
 try{
 var low = String(name).toLowerCase(), p = allMenu.find(function(x){ return String(x.name).toLowerCase() === low; });
 return p ? parseIngredients(p.description).join(', ') : '';
 }catch(e){ return ''; }
}
/* b27: bpGustiHtml / bpGustiPrintHtml = punti d'ingresso + livelli ordinati (bpAddGustiLayer / bpAddGustiPrintLayer, sync): 30 gusti uguali raggruppati,
   20 patatine, 10 logo ingredienti (solo schermo e stampa, stessi numeri) sopra le basi bpGustiHtmlBase / bpGustiPrintHtmlBase (ex v45).
   Un livello e' function(g, next): next(g2) esegue i livelli piu' interni e la base; si puo' chiamare PIU' VOLTE (il livello 30 lo fa se il conteggio non torna).
   Esecuzione dal valore `at` piu' alto (esterno) al piu' basso, poi la base. */
var bpGustiLayers = [], bpGustiPrintLayers = [];
function bpLayerAdd(list, at, fn){
 var i = 0; while(i < list.length && list[i].at <= at) i++;
 list.splice(i, 0, {at: at, fn: fn});
}
function bpLayerRun(list, base, g){
 var ls = list.slice();
 function from(k){ return function(g2){ return k < 0 ? base(g2) : ls[k].fn(g2, from(k - 1)); }; } /* ogni next ricorda la sua posizione: richiamarlo non salta livelli */
 return from(ls.length - 1)(g);
}
function bpAddGustiLayer(at, fn){ bpLayerAdd(bpGustiLayers, at, fn); }
function bpAddGustiPrintLayer(at, fn){ bpLayerAdd(bpGustiPrintLayers, at, fn); }
function bpGustiHtml(g){ return bpLayerRun(bpGustiLayers, bpGustiHtmlBase, g); }
function bpGustiPrintHtml(g){ return bpLayerRun(bpGustiPrintLayers, bpGustiPrintHtmlBase, g); }
 function bpGustiModHtml(t){
 var l = t.toLowerCase();
 if(l.indexOf('senza') === 0) return '<span class="gx-m rm">🚫 SENZA ' + esc(t.replace(/^senza\s+/i, '').toUpperCase()) + '</span>';
 if(t.charAt(0) === '+') return '<span class="gx-m ex">➕ EXTRA ' + esc(t.replace(/^\+\s*/, '').toUpperCase()) + '</span>';
 return '<span class="gx-m">📝 ' + esc(t) + '</span>';
 }
 function bpGustiHtmlBase(g){
 var fr = {2: '½', 3: '⅓', 4: '¼'}[g.parts.length] || '';
 var h = '<div class="gx"><div class="gx-h"><span class="gx-pie" style="background:' + bpGustiPie(g.parts.length) + '"></span>' + esc(g.label) + '</div>';
 g.parts.forEach(function(nm, i){
 var ing = bpGustiIng(nm), md = (g.mods && g.mods[i]) || [];
 if(i) h += '<div class="gx-sep"><i></i></div>';
 h += '<div class="gx-p"><span class="gx-f">' + fr + '</span><div><div class="gx-n"><em>' + g.unit + ' ' + (i + 1) + '</em>' + esc(nm.toUpperCase()) + '</div>' +
 (ing ? '<small>' + esc(ing) + '</small>' : '') + md.map(bpGustiModHtml).join('') + '</div></div>';
 });
 return h + '</div>';
 }
 function bpGustiPrintHtmlBase(g){
 var fr = {2: '½', 3: '⅓', 4: '¼'}[g.parts.length] || '';
 var circ = 'display:inline-block;flex:none;width:19px;height:19px;line-height:17px;border:1.5px solid #000;border-radius:50%;text-align:center;font-size:12px;font-weight:900';
 var h = '<div style="font-size:11px;font-weight:900;letter-spacing:.08em;margin:2px 0 2px;border-left:3px solid #000;padding-left:6px">🍕 ' + esc(g.label) + '</div>';
 g.parts.forEach(function(nm, i){
 if(i) h += '<div style="border-top:1px dashed #000;margin:2px 0 2px 28px"></div>';
 var ing = bpGustiIng(nm), md = (g.mods && g.mods[i]) || [];
 h += '<div style="display:flex;align-items:flex-start;gap:6px;border-left:3px solid #000;padding-left:6px"><span style="' + circ + '">' + fr + '</span><div><div style="font-size:15px;font-weight:900;line-height:1.15">' + esc(nm.toUpperCase()) + '</div>' +
 (ing ? '<div style="font-size:10.5px;font-weight:700;line-height:1.15">' + esc(ing) + '</div>' : '') +
 md.map(function(t){ var l = t.toLowerCase(); return '<div style="font-size:12px;font-weight:900;line-height:1.2">' + (l.indexOf('senza') === 0 ? '🚫 SENZA ' + esc(t.replace(/^senza\s+/i, '').toUpperCase()) : t.charAt(0) === '+' ? '➕ EXTRA ' + esc(t.replace(/^\+\s*/, '').toUpperCase()) : '📝 ' + esc(t)) + '</div>'; }).join('') + '</div></div>';
 });
 return h;
 }
function bpNameHtml(baseName){ var g = bpGustiInfo(baseName); return g ? bpGustiHtml(g) : esc(baseName); }

