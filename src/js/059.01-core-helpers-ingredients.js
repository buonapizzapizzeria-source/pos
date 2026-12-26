
/* ===== صور مشتركة (b8): كل صورة مرة واحدة بدل ما تتكرر في الملف ===== */
window.BP_IMG = {chef: (window.__BPI[144]||""), pizzaiolo: (window.__BPI[145]||"")};
try{ [].forEach.call(document.querySelectorAll('img[data-bpimg]'), function(i){ i.src = window.BP_IMG[i.getAttribute('data-bpimg')]; }); }catch(e){}
/* ===== مفاتيح تشغيل المؤقتات (v-timers1) =====
   true = شغّال (الافتراضي)، false = متوقف. لو وقفت مؤقت، الميزة المرتبطة بيه بتقف. */
window.BP_TIMER_ON = window.BP_TIMER_ON || {s13_badge: true, s16_wake: true, s19_probe: true, s19_sync: true};
/* ===== تبطيء المؤقتات التجميلية (b7) =====
   BP_TIMER_SLOW = معامل التبطيء. 3 = أبطأ 3 مرات، 1 = زي b6 بالظبط (للرجوع غيّر 3 لـ 1). */
window.BP_TIMER_SLOW = window.BP_TIMER_SLOW || 3;
window.bpSlowMs = function(ms, w){ var k = +window.BP_TIMER_SLOW; if(!(k >= 1)) k = 1; if(w) k = 1 + (k - 1) * w; return ms * k; };
window.bpSlow = function(fn, ms, w){ var d = window.bpSlowMs(ms, w), id = setInterval(fn, d); if(d > 1000 && ms <= 2000 && window.__bpFirstTick) window.__bpFirstTick(fn, id); return id; }; /* b38.148: أول دورة بدري (المؤقتات ≤1 ث بتاخدها من 010 أصلاً) */
window.bpSlow2 = function(fn, ms){ return window.bpSlow(fn, ms, 0.5); }; /* الدفعة التانية: نص التبطيء (3 => x2) */
window.bpTimerFor = function(k){ return (window.BP_TIMER_ON && window.BP_TIMER_ON[k] === false) ? function(){ return 0; } : setInterval; };

 /* --- bp-app --- */

/* =====================================================================
 * BUONA PIZZA POS v30 (codice unificato: 1 <style> + 1 <script>)
 * Sezione 1 : applicazione base (funzioni originali)
 * Sezioni 2-23: estensioni, ognuna isolata in try/catch (un errore non ferma le altre)
 * Funzioni ancora "avvolte" da piu sezioni (debito tecnico, da fondere):
 * buildReceiptHtml <- (v33: unificata in un'unica definizione)
 * doDirectEnter <- b34: entry point + bpAddDirectEnterLayer (10 PIN, 20 offline, 30 email staff) + base bpDoDirectEnterBase
 * doLogout <- blocco 21
 * doSaveOrder <- b23: entry point + livelli bpAddSaveLayer (10 offline, 20 ieri, 30 pulizia box, 40 non disponibili, 50 esauriti, 60 tavoli, 70 conferma, 80 Ops, 90 cliente) sopra bpDoSaveOrderBase
 * getGrandTotal <- (v33: unificata)
 * getItemsSubtotal <- (v33: unificata)
 * getOrderUrgencyMeta <- (v33: unificata)
 * loadMenu <- v26-offline: work without internet (cache + local order queue + auto sync)
 * loadOrders <- (v33: base + debounce unificati) + v26-offline
 * getAllKnownIngredients <- b33: entry point + bpAddKnownIngLayer (10 custom, 20 layout, 30 dedupe) + base bpGetAllKnownIngredientsBase
 * printReceiptWindow <- b35: entry point + bpAddPrintReceiptLayer (10 RawBT, 20 ESC/POS, 30 numero/COPIA) + base bpPrintReceiptWindowBase
 * renderCart <- 1. شريط الأصناف السريعة بضغطة واحدة (Quick Tap Top 12)
 * renderOrderList <- blocco 2
 * renderOrders <- b21: entry point (bpAddOrdersFilter: accesso -> autista -> viewer) + core bpRenderOrdersCore (+ __renderOrdersHooks); wrapper esterni: stabilita, Ops, freeze, Giri
 * showApp <- v25-customers: shared customer book from the database (optional table)
 * switchTab <- (v33: unificata) + blocco 2 (Storico)
 * triggerNewOrderNotification <- (v33: unificata)
 * updateOrderStatus <- b22: entry point + livelli bpAddStatusLayer (10 offline, 20 WhatsApp, 30 pizzaiolo) sopra bpUpdateOrderStatusBase (= _updateOrderStatusCore + Storico)
 * ===================================================================== */

function el(id){return document.getElementById(id);}

/* Esegue fn a intervalli, ma salta i giri quando la pagina e' in background o l'utente non e' loggato (meno CPU/batteria) */
function bpEvery(fn, ms){
 var app = null;
 return setInterval(function(){
 if(document.hidden) return;
 if(!app || !app.isConnected) app = document.getElementById('app');
 if(app && app.classList.contains('hidden')) return;
 fn();
 }, ms);
}

/* Registra gli errori ignorati nella console (una sola volta per messaggio, cosi' non la inonda) */
var __bpWarned = {};
function bpWarn(e){
 try{
 var k = String((e && e.message) || e).slice(0, 120);
 if(__bpWarned[k] || Object.keys(__bpWarned).length > 60) return;
 __bpWarned[k] = 1;
 console.warn('[bp] errore ignorato:', e);
 }catch(_){}
}

/* ---- Template settings: المصدر TemplateConfig (لا قيم ثابتة للمطعم هنا) ---- */
const TPL_CFG = window.TemplateConfig || { get: function (p, fb) { return fb; } };
const FALLBACK_URL = TPL_CFG.get('backend.supabaseUrl', '');
const FALLBACK_KEY = TPL_CFG.get('backend.supabaseAnonKey', '');
const PIZZERIA_ORIGIN = TPL_CFG.get('restaurant.originAddress', '');
const GOOGLE_REVIEW_URL = TPL_CFG.get('restaurant.reviewUrl', '');
const TPL_CITY = String(TPL_CFG.get('restaurant.city', '') || '').trim();
const TPL_ADDR_SUFFIX = TPL_CFG.get('restaurant.addressSuffix', '') || '';
const TPL_CITY_RE = new RegExp(TPL_CITY ? TPL_CITY.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*') : '(?!)', 'i');
const TPL_CENTER = { lat: Number(TPL_CFG.get('restaurant.shopLat', 0)) || Number(TPL_CFG.get('restaurant.lat', 0)) || 0, lng: Number(TPL_CFG.get('restaurant.shopLng', 0)) || Number(TPL_CFG.get('restaurant.lng', 0)) || 0 };

const COMMON_INGREDIENTS = [
 'Pomodoro','Mozzarella','Mozzarella di Bufala','Salame piccante','Prosciutto cotto','Prosciutto crudo',
 'Funghi','Carciofi','Olive','Cipolla','Tonno','Acciughe','Kebab','Patatine','Wurstel',
 'Gorgonzola','Rucola','Grana','Peperoni','Salsiccia','Origano','Nutella',
 'Insalata','Salsa piccante','Salsa yogurt','Maionese','Ketchup','Uova','Pollo','Pancetta','Melanzane','Zucchine','Bresaola','Gamberetti','Salmone','Panna','Scamorza','Brie','Speck','Ben cotta','Tagliata'
];

const DEFAULT_LODI_VECCHIO_STREETS = (TPL_CFG.get('ops.streets', []) || []).slice();

/* b38.172: l'impasto integrale è un TIPO di pizza (scritto accanto al formato), il prezzo resta l'aggiunta «+ Integrale» */
window.bpIsInt = function(s){ return /\+\s*(?:impasto\s+)?integrale\b/i.test(String(s || '')); };
window.bpNoInt = function(mods){ return (mods || []).filter(function(m){ return !/^\+\s*(?:impasto\s+)?integrale$/i.test(String(m).trim()); }); };
window.bpIntWord = function(size){ var s = String(size || '').toLowerCase(); return (s === 'maxi' ? 'MAXI ' : (s === 'baby' ? 'BABY ' : 'NORMALE ')) + 'INTEGRALE'; };
window.bpIntTag = function(size){ return '<span class="rc-size-tag maxi bp-int-tag">' + window.bpIntWord(size) + '</span>'; };
let sb=null, allMenu=[], cart=new Map(), category='Tutti', adminCategory='Tutti', orders=[], itemsByOrder=new Map(), statusFilter='Tutti';
let openOrdersSortMode = 'time';
let alertedUrgentOrderIds = new Set();
let urgencyInterval = null;

/* STATO MODIFICA ORDINE ESISTENTE (EDIT ORDER MODE) */
let editingOrderId = null;

/* STATO DEL COSTRUTTORE RAPIDO A MENU A TENDINA (DROPDOWN BUILDER) */
let ddRemovedIngs = new Set();
let ddAddedIngs = new Set();

let modalIngArray = [];
let activeCartKey = null, tempRemovedIngs = new Set(), tempAddedIngs = new Set();
let selectedRouteOrderIds = [];
let soundEnabled = localStorage.getItem('bp_sound_off') === '0';
let knownOrderIds = new Set();
let firstOrdersLoadDone = false;
let audioCtx = null;
let voiceRec = null, isListeningOrder = false;
let mediaRecorder = null, recordedChunks = [], isRecordingCall = false;

let customerDirectory = [];
let knownStreets = new Set(DEFAULT_LODI_VECCHIO_STREETS);

const ALL_STATUSES=['Nuovo','In preparazione','Pronto','In consegna','Completato','Annullato'];
/* Nomi degli stati per tipo di ordine: nel database resta sempre lo stato originale (tracking, online, statistiche invariati).
   Asporto: Pronto -> Pronto da ritirare, Completato -> Ritirato, In consegna nascosto.
   Tavolo: In consegna -> Servito (sta mangiando, non ha pagato), Completato -> Chiuso (ha pagato). */
function bpOrderKind(o){
 var t = String((o && o.order_type) || '').toLowerCase(), tb = '';
 try{ tb = bpTableNo(o); }catch(e){}
 if(/consegna|domicilio/.test(t) && !tb) return 'consegna';
 if(tb || /tavol/.test(t)) return 'tavolo';
 return 'asporto';
}
function bpStLabel(o, s){
 var k = bpOrderKind(o);
 var ico = {'Nuovo':'🔵','In preparazione':'👨‍🍳','Pronto':'✅','In consegna':'🛵','Completato':'🏁','Annullato':'❌'}[s] || '', lab = s, hide = false;
 if(k === 'asporto'){
  if(s === 'Pronto') lab = 'Pronto da ritirare';
  else if(s === 'Completato'){ ico = '🛍️'; lab = 'Ritirato'; }
  else if(s === 'In consegna') hide = true;
 } else if(k === 'tavolo'){
  if(s === 'In consegna'){ ico = '🍽️'; lab = 'Servito'; }
  else if(s === 'Completato'){ ico = '💶'; lab = 'Chiuso'; }
 }
 return {ico: ico, lab: lab, hide: hide};
}
const __bpEurF=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'});const euro=n=>__bpEurF.format(Number(n||0)); /* b38.151: منسّق واحد بدل واحد جديد مع كل سعر (نفس النتيجة) */

function toLocalDateStr(d){
 let dt = d ? new Date(d) : new Date();
 let y = dt.getFullYear();
 let m = String(dt.getMonth()+1).padStart(2,'0');
 let day = String(dt.getDate()).padStart(2,'0');
 return `${y}-${m}-${day}`;
}

/* ================= FUNZIONE MODIFICA ORDINE APERTO / ESISTENTE (EDIT MODE v11) ================= */
function bpMapOrderType(o){
 var t = String((o && o.order_type) || '');
 if(/tavolo/i.test(t)) return 'Tavolo';
 if(/consegna|domicilio/i.test(t)) return 'Consegna';
 if(/asporto|ritiro/i.test(t)) return 'Asporto';
 try{ if(bpTableNo(o)) return 'Tavolo'; }catch(e){}
 return (o && o.address) ? 'Consegna' : 'Asporto';
}
function bpTypeToSave(){
 var cur = el('type').value;
 if(typeof editingOrderId !== 'undefined' && editingOrderId && window.__bpEditOrigType){
 try{ if(bpMapOrderType({order_type: window.__bpEditOrigType}) === cur) return window.__bpEditOrigType; }catch(e){}
 }
 return cur;
}
async function startEditOrder(o){
 if(!o) return;
 let items = itemsByOrder.get(o.id);
 if(!items || !items.length){
 let {data} = await sb.from('order_items').select('*').eq('order_id', o.id);
 items = data || [];
 itemsByOrder.set(o.id, items);
 }

 editingOrderId = o.id;
 el('editingOrderIdLbl').textContent = o.id;
 el('editingOrderBanner').classList.remove('hidden');
 el('cancelEditBtn').classList.remove('hidden');
 el('saveOrder').textContent = `💾 Aggiorna Ordine #${o.id}`;
 el('saveOrder').className = 'orange';
 el('tabBtnNew').innerHTML = `✏️ Modifica #${o.id}`;

 el('customer').value = o.customer_name || '';
 el('phone').value = o.phone || '';
 window.__bpEditOrigType = o.order_type || '';
 el('type').value = bpMapOrderType(o);
 toggleAddress();
 el('address').value = o.address || '';
 if(el('tableNo')) el('tableNo').value = (function(){ try{ return bpTableNo(o) || ''; }catch(e){ return ''; } })();
 el('payment').value = (o.payment_method && ['Contanti','Carta','Altro','Da pagare'].includes(o.payment_method)) ? o.payment_method : 'Contanti';
 onPaymentMethodChange();

 let parsedNotes = splitTimeAndNotes(o.notes);
 setDeliveryTimeDropdown(parsedNotes.time || 'Prima possibile');
 el('notes').value = (parsedNotes.cleanNotes || '') + (parsedNotes.salaTag ? ' ' + parsedNotes.salaTag : '') + (parsedNotes.buoni ? ' ' + parsedNotes.buoni : '') + (parsedNotes.paid ? ' [✅ PAGATO]' : ''); /* b38.35 */
 window.__bpEditPaidId = null;
 bpFillSchedule(o);

 el('cashGivenInput').value = '';
 if(parsedNotes.cashInfo){
 let cm = parsedNotes.cashInfo.match(/Paga con\s*[^\d]*(\d+(?:[.,]\d+)?)/i);
 if(cm) el('cashGivenInput').value = cm[1].replace(',','.');
 else if(/^Giusto/i.test(parsedNotes.cashInfo)) el('cashGivenInput').value = '0';
 }

 cart.clear();
 { let _ex = items.find(i => /^Aggiunta manuale/.test(String(i.product_name || ''))), _dx = items.find(i => /^Sconto manuale/.test(String(i.product_name || ''))),
 _xa = el('extraAmountInput'), _xr = el('extraReasonInput'), _da = el('discountAmountInput'), _dr = el('discountReasonInput');
 if(_xa) _xa.value = _ex ? String(Number(_ex.unit_price || 0)) : '';
 if(_xr) _xr.value = _ex ? String(_ex.product_name).replace(/^Aggiunta manuale:?\s*/i, '') : '';
 if(_da) _da.value = _dx ? String(Math.abs(Number(_dx.unit_price || 0))) : '';
 if(_dr) _dr.value = _dx ? String(_dx.product_name).replace(/^Sconto manuale:?\s*/i, '') : ''; }
 let delivServiceItem = items.find(i => i.product_name === 'Supplemento Consegna');
 if(el('deliveryFeeSelect')){
 let feeVal = delivServiceItem ? String(Number(delivServiceItem.unit_price || 0)) : '0';
 if([...el('deliveryFeeSelect').options].some(opt => opt.value === feeVal)){
 el('deliveryFeeSelect').value = feeVal;
 }
 window.__bpEditFee = el('deliveryFeeSelect').value;
 }
 try{
 let _b = 0; items.filter(i => !bpIsSvc(i.product_name)).forEach(i => { _b += Math.round(Number(i.line_total != null ? i.line_total : (Number(i.unit_price||0) * Number(i.quantity||1))) * 100); });
 let _ex2 = items.find(i => /^Aggiunta manuale/.test(String(i.product_name || ''))), _dx2 = items.find(i => /^Sconto manuale/.test(String(i.product_name || '')));
 if(_ex2) _b += Math.round(Number(_ex2.unit_price || 0) * 100);
 if(_dx2) _b -= Math.round(Math.abs(Number(_dx2.unit_price || 0)) * 100);
 window.__bpEditBase = _b / 100;
 }catch(e){ window.__bpEditBase = null; }
 if(typeof window.__bpFeeResetManual === 'function') window.__bpFeeResetManual();

 let foodItems = items.filter(i => !bpIsSvc(i.product_name));
 let activeMenu = getActiveMenu();

 foodItems.forEach((i, idx) => {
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
 let basePrice = (size === 'Maxi' && matchedProd.price_maxi != null && Number(matchedProd.price_maxi)>0)
 ? Number(matchedProd.price_maxi)
 : Number(matchedProd.price_normal || unitPrice);
 let extraPrice = Math.max(0, unitPrice - basePrice);
 let modSig = [...removedArr, ...addedArr, extraPrice > 0 ? `ext${extraPrice}` : ''].filter(Boolean).join('_') || 'base';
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
 let key = `edit-${idx}-${Date.now()}`;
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
 switchTab('new');
 window.scrollTo({top: 0, behavior: 'smooth'});
 setMsg('orderMsg', `✏️ Stai modificando l'Ordine #${o.id}. Aggiungi o cambia i prodotti e premi "💾 Aggiorna Ordine #${o.id}".`, '');
}

function cancelEditOrderMode(){
 editingOrderId = null;
 el('editingOrderBanner').classList.add('hidden');
 el('cancelEditBtn').classList.add('hidden');
 el('saveOrder').textContent = '💾 Salva ordine';
 el('saveOrder').className = '';
 el('tabBtnNew').innerHTML = '＋ Nuovo ordine';
 bpResetSchedule();
 cart.clear();
 el('cashGivenInput').value = '';
 ['customer','phone','address','notes','voiceSmartInput'].forEach(id=>{if(el(id))el(id).value='';});
 el('deliveryHour').value = 'Prima possibile';
 onTimeHourChange();
 el('customerLastOrderBanner').classList.add('hidden');
 renderCart();
 setMsg('orderMsg', 'Modifica annullata. Pronto per un nuovo ordine.', '');
}

/* ================= COSTRUTTORE PRODOTTI E INGREDIENTI ESCLUSIVO A MENU A TENDINA ================= */
var ING_GROUP_RULES = [
 ["Salse", /salsa|maionese|ketchup|panna|yogurt|senape|harissa|bbq|barbecue|pesto/],
 ["Formaggi", /mozzarella|gorgonzola|grana|scamorza|brie|provola|parmigiano|formaggio|ricotta|philadelphia|fontina|taleggio|emmental|cheddar/],
 ["Carne e Salumi", /salame|prosciutto|wurstel|salsiccia|pancetta|speck|bresaola|kebab|pollo|tagliata|hamburger|mortadella|porchetta|cotoletta|carne/],
 ["Pesce", /tonno|acciugh|gamberett|salmone|pesce|vongole|cozze/],
 ["Verdure", /pomodor|funghi|carciof|oliv|cipoll|rucola|peperon|melanzan|zucchin|insalata|lattuga|spinaci|mais|basilico|aglio|capperi|radicchio|cetriol/],
 ["Contorni", /patatin|fritt|uov/],
 ["Altro", /./]
];
var ING_GROUP_LABEL = {"Salse":"🥫 Salse","Formaggi":"🧀 Formaggi","Carne e Salumi":"🥓 Carne e Salumi","Pesce":"🐟 Pesce","Verdure":"🥬 Verdure","Contorni":"🍟 Contorni","Altro":"✨ Altro"};
var ING_ORDER = {
 pizza:["Formaggi","Carne e Salumi","Verdure","Pesce","Salse","Contorni","Altro"],
 piadina:["Formaggi","Carne e Salumi","Verdure","Salse","Pesce","Contorni","Altro"],
 panino:["Salse","Verdure","Carne e Salumi","Formaggi","Contorni","Pesce","Altro"],
 altro:["Salse","Formaggi","Carne e Salumi","Verdure","Pesce","Contorni","Altro"]
};
var ING_SUGGEST = {
 pizza:["Mozzarella","Salame piccante","Prosciutto cotto","Funghi","Olive","Gorgonzola","Wurstel","Cipolla"],
 piadina:["Prosciutto crudo","Rucola","Scamorza","Pomodoro","Salsiccia","Salsa piccante"],
 panino:["Salsa piccante","Salsa yogurt","Maionese","Patatine","Cipolla","Insalata","Pomodoro","Kebab"],
 altro:[]
};
var ING_KIND_LABEL = {pizza:"Pizza",piadina:"Piadina",panino:"Panino / Kebab",altro:"questo prodotto"};
function getProductKind(p){
 var cat = String((p && p.category) || "").toLowerCase();
 var nm = String((p && p.name) || "").toLowerCase();
 var tests = [["piadina",/piadin/],["pizza",/pizz|calzon|focacc/],["panino",/panin|kebab|kebap|burger|tramezz|toast|wrap|durum/]];
 for(var i=0;i<tests.length;i++){ if(tests[i][1].test(cat)) return tests[i][0]; }
 for(var j=0;j<tests.length;j++){ if(tests[j][1].test(nm)) return tests[j][0]; }
 return "altro";
}
function buildExtrasOptionsHtml(p, baseIngs){
 var kind = getProductKind(p);
 var base = (baseIngs || []).map(function(x){ return String(x).toLowerCase(); });
 var all = getAllKnownIngredients();
 function opt(ing){
 var dbl = base.indexOf(ing.toLowerCase()) >= 0;
 return "<option value=\"" + esc(ing) + "\">" + esc("➕ " + ing + (dbl ? " (doppio)" : "")) + "</option>";
 }
 var html = "";
 var sug = (ING_SUGGEST[kind] || []).map(function(n){ return all.find(function(a){ return a.toLowerCase() === n.toLowerCase(); }); }).filter(Boolean);
 if(sug.length) html += "<optgroup label=\"⭐ Più richiesti per " + ING_KIND_LABEL[kind] + "\">" + sug.map(opt).join("") + "</optgroup>";
 var buckets = {};
 all.forEach(function(ing){
 for(var i=0;i<ING_GROUP_RULES.length;i++){
 if(ING_GROUP_RULES[i][1].test(ing.toLowerCase())){ (buckets[ING_GROUP_RULES[i][0]] = buckets[ING_GROUP_RULES[i][0]] || []).push(ing); return; }
 }
 });
 (ING_ORDER[kind] || ING_ORDER.altro).forEach(function(g){
 var arr = buckets[g]; if(!arr || !arr.length) return;
 arr.sort(function(a,b){ return a.localeCompare(b, "it"); });
 html += "<optgroup label=\"" + ING_GROUP_LABEL[g] + "\">" + arr.map(opt).join("") + "</optgroup>";
 });
 return html;
}
/* b33: getAllKnownIngredients = punto d'ingresso + livelli ordinati (bpAddKnownIngLayer, sync, runner senza argomenti bpKnownIngRun) sopra bpGetAllKnownIngredientsBase:
   30 niente doppioni (dedupe, dentro S()), 20 aggiunte del layout (L.add), 10 ingredienti personalizzati (Gestione Aggiunte, C.custom).
   Un livello e' function(next): chiama `next()` una volta e ritorna la lista. Ogni next ricorda la sua posizione (from(k)).
   Esecuzione dal valore `at` piu' alto (esterno) al piu' basso, poi la base (che ritorna sempre un array nuovo). I livelli si registrano al caricamento, nello stesso ordine delle vecchie 3 avvolgenti. */
var bpKnownIngLayers = [];
function bpAddKnownIngLayer(at, fn){ bpLayerAdd(bpKnownIngLayers, at, fn); }
function bpKnownIngRun(){
 var ls = bpKnownIngLayers.slice();
 function from(k){ return function(){ return k < 0 ? bpGetAllKnownIngredientsBase() : ls[k].fn(from(k - 1)); }; }
 return from(ls.length - 1)();
}
/* b38.569: نفس القايمة كانت بتتحسب مئات المرات في اللفة الواحدة. بتتحفظ لحد آخر اللفة بس، وكل واحد بياخد نسخته */
var __kiC = null;
function getAllKnownIngredients(){ if(!__kiC){ __kiC = bpKnownIngRun(); Promise.resolve().then(function(){ __kiC = null; }); } return __kiC.slice(); }
function bpGetAllKnownIngredientsBase(){
 let set = new Set(COMMON_INGREDIENTS);
 allMenu.forEach(p => {
 parseIngredients(p.description).forEach(ing => set.add(ing));
 });
 /* speciali sempre presenti (prezzo modificabile da Gestione Aggiunte): impasto + senza lattosio */
 [[/integrale/i, "Integrale"], [/glutin|gluten/i, "Senza glutine"], [/lattosio|lactose/i, "Mozzarella senza lattosio"]].forEach(function(d){
  if(![...set].some(function(x){ return d[0].test(String(x)); })) set.add(d[1]);
 });
 return [...set];
}

var PK_ICONS = [[/salsa|senape|harissa/,"🥫"],[/mozzarella|bufala|scamorza|provola|brie|formaggio|grana|parmigiano|gorgonzola|philadelphia/,"🧀"],[/salame|diavol|piccante/,"🌶️"],[/prosciutto|speck|pancetta/,"🥓"],[/bresaola|tagliata|carne/,"🥩"],[/wurstel|salsiccia/,"🌭"],[/kebab/,"🥙"],[/pollo|cotoletta/,"🍗"],[/funghi/,"🍄"],[/oliv/,"🫒"],[/cipoll/,"🧅"],[/rucola|insalata|lattuga|spinaci|radicchio/,"🥬"],[/peperon/,"🫑"],[/melanzan/,"🍆"],[/zucchin|cetriol/,"🥒"],[/patatin|fritt/,"🍟"],[/uov/,"🥚"],[/tonno|acciugh|pesce/,"🐟"],[/gamberett/,"🦐"],[/salmone/,"🍣"],[/maionese|panna|yogurt/,"🥛"],[/ketchup|pomodor/,"🍅"],[/nutella/,"🍫"],[/origano|basilico|rosmarino|carciof/,"🌿"],[/ben cotta/,"🔥"],[/aglio/,"🧄"],[/mais/,"🌽"]];
function ingEmoji(n){ n = String(n).toLowerCase(); for(var i=0;i<PK_ICONS.length;i++){ if(PK_ICONS[i][0].test(n)) return PK_ICONS[i][1]; } return "🍽️"; }
/* v71: icone 3D (Microsoft Fluent Emoji 3D, licenza MIT) via jsDelivr; se non carica → emoji di prima */
var ING3D_BASES = ["https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/","https://cdn.statically.io/gh/microsoft/fluentui-emoji/main/assets/","https://rawcdn.githack.com/microsoft/fluentui-emoji/main/assets/","https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/"];
/*ING3D_DATA_START*/var ING3D_DATA = {"Canned food": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ff7a6b%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23b3261e%22/%3E%3C/radialGradient%3E%3ClinearGradient%20id=%22m%22%20x1=%220%22%20y1=%220%22%20x2=%220%22%20y2=%221%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23f2f4f7%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%238d97a3%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Crect%20x=%2214%22%20y=%2214%22%20width=%2236%22%20height=%2242%22%20rx=%226%22%20fill=%22url(%23m)%22/%3E%3Crect%20x=%2214%22%20y=%2222%22%20width=%2236%22%20height=%2226%22%20fill=%22url(%23a)%22/%3E%3Ccircle%20cx=%2232%22%20cy=%2235%22%20r=%227%22%20fill=%22%23ffd54f%22/%3E%3Cellipse%20cx=%2232%22%20cy=%2214%22%20rx=%2218%22%20ry=%225%22%20fill=%22%23cfd5dc%22/%3E%3Cellipse%20cx=%2222%22%20cy=%2230%22%20rx=%223%22%20ry=%229%22%20fill=%22%23fff%22%20opacity=%220.4%22%20transform=%22rotate(0%2022%2030)%22/%3E%3C/svg%3E", "Cheese wedge": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id=%22a%22%20x1=%220%22%20y1=%220%22%20x2=%220%22%20y2=%221%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ffe27a%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23f5b301%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M8%2040%20L50%2016%20Q58%2014%2058%2024%20L58%2046%20Q58%2052%2052%2052%20L12%2052%20Q6%2052%208%2040Z%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M8%2040%20L58%2040%20L58%2046%20Q58%2052%2052%2052%20L12%2052%20Q6%2052%208%2040Z%22%20fill=%22%23e8a200%22/%3E%3Ccircle%20cx=%2234%22%20cy=%2230%22%20r=%224%22%20fill=%22%23e8a200%22/%3E%3Ccircle%20cx=%2246%22%20cy=%2232%22%20r=%223%22%20fill=%22%23e8a200%22/%3E%3Ccircle%20cx=%2224%22%20cy=%2246%22%20r=%223%22%20fill=%22%23c98a00%22/%3E%3Cellipse%20cx=%2226%22%20cy=%2232%22%20rx=%2210%22%20ry=%222.5%22%20fill=%22%23fff%22%20opacity=%220.55%22%20transform=%22rotate(-28%2026%2032)%22/%3E%3C/svg%3E", "Hot pepper": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ff6a5a%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23b3100a%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M40%2014%20Q44%208%2050%208%22%20stroke=%22%233b8f3b%22%20stroke-width=%225%22%20fill=%22none%22%20stroke-linecap=%22round%22/%3E%3Cpath%20d=%22M36%2014%20Q54%2018%2050%2036%20Q44%2054%2014%2056%20Q10%2056%2016%2050%20Q28%2040%2026%2024%20Q26%2014%2036%2014Z%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M34%2012%20Q42%2010%2044%2018%20Q38%2020%2034%2012Z%22%20fill=%22%233b8f3b%22/%3E%3Cellipse%20cx=%2234%22%20cy=%2224%22%20rx=%222.5%22%20ry=%229%22%20fill=%22%23fff%22%20opacity=%220.55%22%20transform=%22rotate(20%2034%2024)%22/%3E%3C/svg%3E", "Bacon": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id=%22a%22%20x1=%220%22%20y1=%220%22%20x2=%220%22%20y2=%221%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ff9d8f%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23d6453a%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M8%2022%20Q20%2012%2032%2022%20T56%2022%20L56%2042%20Q44%2052%2032%2042%20T8%2042Z%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M8%2030%20Q20%2020%2032%2030%20T56%2030%22%20stroke=%22%23ffe3dc%22%20stroke-width=%224%22%20fill=%22none%22/%3E%3Cpath%20d=%22M8%2038%20Q20%2028%2032%2038%20T56%2038%22%20stroke=%22%23ffe3dc%22%20stroke-width=%223%22%20fill=%22none%22%20opacity=%22.8%22/%3E%3C/svg%3E", "Cut of meat": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ff8a80%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23a81f1f%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M12%2030%20Q10%2014%2030%2012%20Q54%2012%2054%2032%20Q54%2052%2032%2052%20Q14%2052%2012%2030Z%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M20%2030%20Q24%2022%2034%2026%20Q42%2030%2036%2038%20Q28%2042%2022%2036Z%22%20fill=%22%23ffe0dc%22%20opacity=%22.85%22/%3E%3Ccircle%20cx=%2244%22%20cy=%2240%22%20r=%224%22%20fill=%22%23f7e6d0%22/%3E%3Cellipse%20cx=%2224%22%20cy=%2220%22%20rx=%228%22%20ry=%222.5%22%20fill=%22%23fff%22%20opacity=%220.55%22%20transform=%22rotate(-20%2024%2020)%22/%3E%3C/svg%3E", "Hot dog": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id=%22b%22%20x1=%220%22%20y1=%220%22%20x2=%220%22%20y2=%221%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23f4c77d%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23c98a3b%22/%3E%3C/linearGradient%3E%3ClinearGradient%20id=%22s%22%20x1=%220%22%20y1=%220%22%20x2=%220%22%20y2=%221%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ff8a65%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23c2412c%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Crect%20x=%226%22%20y=%2224%22%20width=%2252%22%20height=%2220%22%20rx=%2210%22%20fill=%22url(%23b)%22%20transform=%22rotate(-20%2032%2034)%22/%3E%3Crect%20x=%2210%22%20y=%2228%22%20width=%2250%22%20height=%2210%22%20rx=%225%22%20fill=%22url(%23s)%22%20transform=%22rotate(-20%2032%2034)%22/%3E%3Cpath%20d=%22M18%2036%20q4%20-4%208%200%20t8%200%20t8%200%20t8%200%22%20stroke=%22%23ffd54f%22%20stroke-width=%222.5%22%20fill=%22none%22%20transform=%22rotate(-20%2032%2034)%22/%3E%3C/svg%3E", "Stuffed flatbread": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id=%22b%22%20x1=%220%22%20y1=%220%22%20x2=%220%22%20y2=%221%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23f6d9a0%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23d9a65a%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M8%2028%20Q32%208%2056%2028%20L50%2054%20Q32%2058%2014%2054Z%22%20fill=%22url(%23b)%22/%3E%3Cpath%20d=%22M14%2028%20Q32%2014%2050%2028%20Q32%2034%2014%2028Z%22%20fill=%22%236bbf59%22/%3E%3Ccircle%20cx=%2226%22%20cy=%2230%22%20r=%224%22%20fill=%22%23e53935%22/%3E%3Ccircle%20cx=%2238%22%20cy=%2231%22%20r=%224%22%20fill=%22%23e53935%22/%3E%3Cpath%20d=%22M12%2044%20Q32%2052%2052%2044%20L50%2054%20Q32%2058%2014%2054Z%22%20fill=%22%23c98f45%22/%3E%3C/svg%3E", "Poultry leg": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23f0a64f%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23a5581a%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Crect%20x=%2236%22%20y=%2234%22%20width=%228%22%20height=%2222%22%20rx=%224%22%20fill=%22%23f7efe1%22%20transform=%22rotate(-40%2040%2045)%22/%3E%3Ccircle%20cx=%2248%22%20cy=%2252%22%20r=%224%22%20fill=%22%23f7efe1%22/%3E%3Ccircle%20cx=%2226%22%20cy=%2226%22%20r=%2218%22%20fill=%22url(%23a)%22/%3E%3Cellipse%20cx=%2219%22%20cy=%2218%22%20rx=%226%22%20ry=%223%22%20fill=%22%23fff%22%20opacity=%220.6%22%20transform=%22rotate(-40%2019%2018)%22/%3E%3C/svg%3E", "Mushroom": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23d98b6a%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%238d4a35%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M24%2034%20L40%2034%20L42%2054%20Q32%2058%2022%2054Z%22%20fill=%22%23f5e9d8%22/%3E%3Cpath%20d=%22M6%2034%20Q6%2010%2032%2010%20Q58%2010%2058%2034Z%22%20fill=%22url(%23a)%22/%3E%3Ccircle%20cx=%2222%22%20cy=%2222%22%20r=%224%22%20fill=%22%23f5e9d8%22%20opacity=%22.9%22/%3E%3Ccircle%20cx=%2238%22%20cy=%2218%22%20r=%223%22%20fill=%22%23f5e9d8%22%20opacity=%22.9%22/%3E%3Ccircle%20cx=%2246%22%20cy=%2228%22%20r=%223%22%20fill=%22%23f5e9d8%22%20opacity=%22.9%22/%3E%3Cellipse%20cx=%2220%22%20cy=%2216%22%20rx=%227%22%20ry=%222.5%22%20fill=%22%23fff%22%20opacity=%220.55%22%20transform=%22rotate(-25%2020%2016)%22/%3E%3C/svg%3E", "Olive": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%239bbf5a%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%233c5a14%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cellipse%20cx=%2232%22%20cy=%2234%22%20rx=%2220%22%20ry=%2217%22%20fill=%22url(%23a)%22/%3E%3Cellipse%20cx=%2232%22%20cy=%2234%22%20rx=%226%22%20ry=%225%22%20fill=%22%23d8453a%22/%3E%3Cpath%20d=%22M46%2014%20Q56%2012%2056%206%22%20stroke=%22%236b8e23%22%20stroke-width=%223%22%20fill=%22none%22/%3E%3Cellipse%20cx=%2222%22%20cy=%2226%22%20rx=%226%22%20ry=%223%22%20fill=%22%23fff%22%20opacity=%220.6%22%20transform=%22rotate(-30%2022%2026)%22/%3E%3C/svg%3E", "Onion": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23f6d9ec%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23b45c9e%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M32%206%20Q36%2014%2034%2018%22%20stroke=%22%238cc152%22%20stroke-width=%224%22%20fill=%22none%22%20stroke-linecap=%22round%22/%3E%3Cpath%20d=%22M32%2016%20Q58%2022%2054%2040%20Q50%2056%2032%2056%20Q14%2056%2010%2040%20Q6%2022%2032%2016Z%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M32%2018%20Q24%2036%2032%2056%20M32%2018%20Q42%2036%2032%2056%22%20stroke=%22%23fff%22%20stroke-width=%221.5%22%20fill=%22none%22%20opacity=%22.55%22/%3E%3C/svg%3E", "Leafy green": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23a5e06a%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%232e8b2e%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M32%2056%20Q4%2050%208%2026%20Q14%208%2032%2012%20Q50%208%2056%2026%20Q60%2050%2032%2056Z%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M32%2054%20L32%2018%20M32%2040%20L20%2028%20M32%2034%20L44%2024%20M32%2046%20L22%2040%20M32%2046%20L44%2038%22%20stroke=%22%23d6f5b0%22%20stroke-width=%222%22%20fill=%22none%22%20stroke-linecap=%22round%22/%3E%3C/svg%3E", "Bell pepper": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ffd24a%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23d98a00%22/%3E%3C/radialGradient%3E%3CradialGradient%20id=%22r%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ff6a5a%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23b3100a%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M32%2014%20Q40%206%2046%208%22%20stroke=%22%233b8f3b%22%20stroke-width=%224%22%20fill=%22none%22%20stroke-linecap=%22round%22/%3E%3Cpath%20d=%22M32%2016%20Q22%2010%2014%2022%20Q6%2036%2016%2050%20Q24%2058%2032%2052%20Q40%2058%2048%2050%20Q58%2036%2050%2022%20Q42%2010%2032%2016Z%22%20fill=%22url(%23r)%22/%3E%3Cellipse%20cx=%2220%22%20cy=%2228%22%20rx=%223%22%20ry=%229%22%20fill=%22%23fff%22%20opacity=%220.5%22%20transform=%22rotate(10%2020%2028)%22/%3E%3C/svg%3E", "Eggplant": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%239a5cc9%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%233f1a66%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M20%2020%20Q50%2014%2054%2034%20Q56%2052%2038%2056%20Q18%2058%2012%2044%20Q8%2030%2020%2020Z%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M14%2018%20Q22%2010%2032%2016%20L28%2026%20Q18%2024%2014%2018Z%22%20fill=%22%234caf50%22/%3E%3Cpath%20d=%22M24%2012%20Q26%206%2032%206%22%20stroke=%22%233b8f3b%22%20stroke-width=%224%22%20fill=%22none%22%20stroke-linecap=%22round%22/%3E%3Cellipse%20cx=%2226%22%20cy=%2234%22%20rx=%223%22%20ry=%229%22%20fill=%22%23fff%22%20opacity=%220.45%22%20transform=%22rotate(30%2026%2034)%22/%3E%3C/svg%3E", "Cucumber": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id=%22a%22%20x1=%220%22%20y1=%220%22%20x2=%220%22%20y2=%221%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%238bd35a%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%232e7d32%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Crect%20x=%226%22%20y=%2222%22%20width=%2252%22%20height=%2220%22%20rx=%2210%22%20fill=%22url(%23a)%22%20transform=%22rotate(-25%2032%2032)%22/%3E%3Cg%20fill=%22%23d8f5b0%22%20opacity=%22.8%22%20transform=%22rotate(-25%2032%2032)%22%3E%3Ccircle%20cx=%2218%22%20cy=%2230%22%20r=%221.5%22/%3E%3Ccircle%20cx=%2228%22%20cy=%2234%22%20r=%221.5%22/%3E%3Ccircle%20cx=%2238%22%20cy=%2230%22%20r=%221.5%22/%3E%3Ccircle%20cx=%2246%22%20cy=%2234%22%20r=%221.5%22/%3E%3C/g%3E%3C/svg%3E", "French fries": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id=%22r%22%20x1=%220%22%20y1=%220%22%20x2=%220%22%20y2=%221%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ff6a5a%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23b3100a%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cg%20fill=%22%23ffd54f%22%20stroke=%22%23e0a800%22%20stroke-width=%221%22%3E%3Crect%20x=%2214%22%20y=%228%22%20width=%226%22%20height=%2226%22%20rx=%222%22%20transform=%22rotate(-12%2017%2021)%22/%3E%3Crect%20x=%2222%22%20y=%224%22%20width=%226%22%20height=%2230%22%20rx=%222%22%20transform=%22rotate(-4%2025%2019)%22/%3E%3Crect%20x=%2230%22%20y=%226%22%20width=%226%22%20height=%2228%22%20rx=%222%22%20transform=%22rotate(4%2033%2020)%22/%3E%3Crect%20x=%2238%22%20y=%228%22%20width=%226%22%20height=%2226%22%20rx=%222%22%20transform=%22rotate(12%2041%2021)%22/%3E%3C/g%3E%3Cpath%20d=%22M12%2030%20L52%2030%20L47%2056%20L17%2056Z%22%20fill=%22url(%23r)%22/%3E%3Cpath%20d=%22M12%2030%20L52%2030%20L51%2036%20L13%2036Z%22%20fill=%22%23fff%22%20opacity=%22.35%22/%3E%3C/svg%3E", "Egg": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23fffdf6%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23e8d9b8%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M32%206%20Q52%2010%2052%2036%20Q52%2056%2032%2056%20Q12%2056%2012%2036%20Q12%2010%2032%206Z%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M32%206%20Q52%2010%2052%2036%20Q52%2056%2032%2056%20Q12%2056%2012%2036%20Q12%2010%2032%206Z%22%20fill=%22none%22%20stroke=%22%23d9c9a3%22%20stroke-width=%221.5%22/%3E%3Cellipse%20cx=%2224%22%20cy=%2222%22%20rx=%224%22%20ry=%229%22%20fill=%22%23fff%22%20opacity=%220.7%22%20transform=%22rotate(15%2024%2022)%22/%3E%3C/svg%3E", "Fish": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%238fd3ff%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%232a6fb0%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M50%2032%20L62%2020%20L62%2044Z%22%20fill=%22%232a6fb0%22/%3E%3Cpath%20d=%22M6%2032%20Q22%2012%2046%2032%20Q22%2052%206%2032Z%22%20fill=%22url(%23a)%22/%3E%3Ccircle%20cx=%2216%22%20cy=%2229%22%20r=%222.5%22%20fill=%22%23fff%22/%3E%3Ccircle%20cx=%2216%22%20cy=%2229%22%20r=%221.2%22%20fill=%22%23111%22/%3E%3Cpath%20d=%22M28%2024%20Q32%2032%2028%2040%22%20stroke=%22%23fff%22%20stroke-width=%221.5%22%20fill=%22none%22%20opacity=%22.6%22/%3E%3C/svg%3E", "Shrimp": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ffa07a%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23d9482a%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M44%2010%20Q60%2022%2048%2040%20Q38%2054%2018%2052%20Q10%2052%2014%2046%20Q30%2046%2036%2034%20Q42%2022%2034%2014%20Q38%208%2044%2010Z%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M40%2020%20L48%2022%20M38%2028%20L46%2032%20M32%2038%20L38%2044%22%20stroke=%22%23fff%22%20stroke-width=%222%22%20opacity=%22.6%22%20stroke-linecap=%22round%22/%3E%3Cpath%20d=%22M42%2010%20Q50%202%2058%206%22%20stroke=%22%23d9482a%22%20stroke-width=%222%22%20fill=%22none%22/%3E%3Ccircle%20cx=%2240%22%20cy=%2214%22%20r=%221.8%22%20fill=%22%23111%22/%3E%3C/svg%3E", "Sushi": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ff8a75%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23e0482f%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cellipse%20cx=%2232%22%20cy=%2240%22%20rx=%2222%22%20ry=%2214%22%20fill=%22%23fff%22/%3E%3Cellipse%20cx=%2232%22%20cy=%2236%22%20rx=%2222%22%20ry=%2214%22%20fill=%22%23f4f4f0%22/%3E%3Cpath%20d=%22M10%2032%20Q32%2014%2054%2032%20Q32%2044%2010%2032Z%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M22%2028%20Q32%2024%2042%2028%20M20%2033%20Q32%2028%2044%2033%22%20stroke=%22%23ffd0c4%22%20stroke-width=%222%22%20fill=%22none%22/%3E%3Crect%20x=%2228%22%20y=%2222%22%20width=%228%22%20height=%2222%22%20fill=%22%231f2a1f%22%20opacity=%22.85%22%20rx=%222%22/%3E%3C/svg%3E", "Glass of milk": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id=%22g%22%20x1=%220%22%20y1=%220%22%20x2=%220%22%20y2=%221%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ffffff%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23dfe8f0%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M16%2010%20L48%2010%20L44%2056%20Q32%2058%2020%2056Z%22%20fill=%22%23e3f0fa%22%20opacity=%22.9%22/%3E%3Cpath%20d=%22M17%2022%20L47%2022%20L44%2056%20Q32%2058%2020%2056Z%22%20fill=%22url(%23g)%22/%3E%3Cpath%20d=%22M17%2022%20L47%2022%22%20stroke=%22%23cfe0ee%22%20stroke-width=%222%22/%3E%3Cpath%20d=%22M20%2012%20L22%2050%22%20stroke=%22%23fff%22%20stroke-width=%223%22%20opacity=%22.8%22%20stroke-linecap=%22round%22/%3E%3C/svg%3E", "Tomato": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ff7a6b%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23b3100a%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Ccircle%20cx=%2232%22%20cy=%2235%22%20r=%2222%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M32%2014%20L26%208%20M32%2014%20L38%208%20M32%2014%20L20%2014%20M32%2014%20L44%2014%20M32%2014%20L24%2020%20M32%2014%20L40%2020%22%20stroke=%22%233b9a3b%22%20stroke-width=%224%22%20stroke-linecap=%22round%22/%3E%3Cellipse%20cx=%2222%22%20cy=%2228%22%20rx=%226%22%20ry=%223%22%20fill=%22%23fff%22%20opacity=%220.6%22%20transform=%22rotate(-40%2022%2028)%22/%3E%3C/svg%3E", "Chocolate bar": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id=%22a%22%20x1=%220%22%20y1=%220%22%20x2=%220%22%20y2=%221%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%238d5a3c%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%233e2214%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Crect%20x=%2212%22%20y=%228%22%20width=%2240%22%20height=%2248%22%20rx=%225%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M12%2024%20H52%20M12%2040%20H52%20M25%208%20V56%20M38%208%20V56%22%20stroke=%22%232b160c%22%20stroke-width=%222%22/%3E%3Crect%20x=%2210%22%20y=%2244%22%20width=%2244%22%20height=%2214%22%20rx=%223%22%20fill=%22%23e53935%22%20opacity=%22.0%22/%3E%3Cellipse%20cx=%2220%22%20cy=%2216%22%20rx=%224%22%20ry=%222%22%20fill=%22%23fff%22%20opacity=%220.35%22%20transform=%22rotate(0%2020%2016)%22/%3E%3C/svg%3E", "Herb": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id=%22a%22%20x1=%220%22%20y1=%220%22%20x2=%220%22%20y2=%221%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23a5e06a%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%232e8b2e%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M32%2058%20L32%2024%22%20stroke=%22%232e7d32%22%20stroke-width=%223%22%20stroke-linecap=%22round%22/%3E%3Cpath%20d=%22M32%2030%20Q14%2028%2014%2012%20Q30%2012%2032%2030Z%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M32%2030%20Q50%2028%2050%2012%20Q34%2012%2032%2030Z%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M32%2046%20Q16%2046%2012%2032%20Q28%2030%2032%2046Z%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M32%2046%20Q48%2046%2052%2032%20Q36%2030%2032%2046Z%22%20fill=%22url(%23a)%22/%3E%3C/svg%3E", "Fire": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.5%22%20cy=%220.8%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ffd54f%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23ff6d00%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M32%204%20Q36%2018%2048%2026%20Q58%2036%2050%2048%20Q42%2058%2032%2058%20Q20%2058%2014%2048%20Q8%2038%2018%2028%20Q22%2036%2026%2036%20Q22%2020%2032%204Z%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M32%2030%20Q40%2038%2040%2046%20Q40%2054%2032%2054%20Q24%2054%2024%2046%20Q24%2038%2032%2030Z%22%20fill=%22%23fff3b0%22/%3E%3C/svg%3E", "Garlic": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ffffff%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23d9cfe0%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M32%204%20Q34%2012%2032%2018%22%20stroke=%22%23c8b89a%22%20stroke-width=%224%22%20fill=%22none%22%20stroke-linecap=%22round%22/%3E%3Cpath%20d=%22M32%2016%20Q56%2024%2054%2042%20Q50%2058%2032%2058%20Q14%2058%2010%2042%20Q8%2024%2032%2016Z%22%20fill=%22url(%23a)%22/%3E%3Cpath%20d=%22M32%2018%20Q22%2038%2032%2058%20M32%2018%20Q44%2038%2032%2058%22%20stroke=%22%23c9bcd6%22%20stroke-width=%221.8%22%20fill=%22none%22/%3E%3C/svg%3E", "Ear of corn": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id=%22a%22%20x1=%220%22%20y1=%220%22%20x2=%220%22%20y2=%221%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ffe36b%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23e0a800%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Cpath%20d=%22M32%206%20Q48%2010%2046%2034%20Q44%2052%2032%2054%20Q20%2052%2018%2034%20Q16%2010%2032%206Z%22%20fill=%22url(%23a)%22/%3E%3Cg%20fill=%22%23ffb300%22%20opacity=%22.55%22%3E%3Ccircle%20cx=%2226%22%20cy=%2218%22%20r=%222.5%22/%3E%3Ccircle%20cx=%2234%22%20cy=%2218%22%20r=%222.5%22/%3E%3Ccircle%20cx=%2224%22%20cy=%2228%22%20r=%222.5%22/%3E%3Ccircle%20cx=%2232%22%20cy=%2228%22%20r=%222.5%22/%3E%3Ccircle%20cx=%2240%22%20cy=%2228%22%20r=%222.5%22/%3E%3Ccircle%20cx=%2226%22%20cy=%2238%22%20r=%222.5%22/%3E%3Ccircle%20cx=%2234%22%20cy=%2238%22%20r=%222.5%22/%3E%3C/g%3E%3Cpath%20d=%22M32%2058%20Q10%2048%2014%2024%20Q22%2040%2032%2044%20Q42%2040%2050%2024%20Q54%2048%2032%2058Z%22%20fill=%22%236bbf59%22/%3E%3C/svg%3E", "Fork and knife with plate": "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Cdefs%3E%3CradialGradient%20id=%22a%22%20cx=%220.35%22%20cy=%220.3%22%20r=%220.8%22%3E%3Cstop%20offset=%220%22%20stop-color=%22%23ffffff%22/%3E%3Cstop%20offset=%221%22%20stop-color=%22%23cfd6de%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse%20cx=%2232%22%20cy=%2258%22%20rx=%2218%22%20ry=%223%22%20fill=%22%23000%22%20opacity=%22.18%22/%3E%3Ccircle%20cx=%2232%22%20cy=%2234%22%20r=%2222%22%20fill=%22url(%23a)%22%20stroke=%22%23b8c1cc%22%20stroke-width=%221.5%22/%3E%3Ccircle%20cx=%2232%22%20cy=%2234%22%20r=%2214%22%20fill=%22%23eef2f6%22%20stroke=%22%23cfd6de%22/%3E%3Cpath%20d=%22M26%2022%20V46%20M26%2022%20V30%20M22%2022%20V30%20M30%2022%20V30%20M26%2030%20Q26%2032%2026%2032%22%20stroke=%22%236b7684%22%20stroke-width=%222.2%22%20stroke-linecap=%22round%22%20fill=%22none%22/%3E%3Cpath%20d=%22M40%2022%20Q46%2030%2040%2036%20V46%22%20stroke=%22%236b7684%22%20stroke-width=%222.6%22%20stroke-linecap=%22round%22%20fill=%22none%22/%3E%3C/svg%3E"};/*ING3D_DATA_END*/
var ING3D_K = 0, ING3D_OFF = false, ING3D_FAILS = 0;
try{ var _k = parseInt(localStorage.getItem("bp_ing3d_k"),10); if(_k >= 0 && _k < ING3D_BASES.length) ING3D_K = _k; }catch(e){}
var ING3D_NAMES = {"🥫":"Canned food","🧀":"Cheese wedge","🌶️":"Hot pepper","🥓":"Bacon","🥩":"Cut of meat","🌭":"Hot dog","🥙":"Stuffed flatbread","🍗":"Poultry leg","🍄":"Mushroom","🫒":"Olive","🧅":"Onion","🥬":"Leafy green","🫑":"Bell pepper","🍆":"Eggplant","🥒":"Cucumber","🍟":"French fries","🥚":"Egg","🐟":"Fish","🦐":"Shrimp","🍣":"Sushi","🥛":"Glass of milk","🍅":"Tomato","🍫":"Chocolate bar","🌿":"Herb","🔥":"Fire","🧄":"Garlic","🌽":"Ear of corn","🍽️":"Fork and knife with plate"};
function bpIngUrl(nm, k){ return ING3D_BASES[k] + encodeURIComponent(nm) + '/3D/' + nm.toLowerCase().replace(/ /g,"_") + '_3d.png'; }
function bpIngOk(img){ var k = +img.getAttribute("data-k") || 0; ING3D_FAILS = 0; if(k !== ING3D_K){ ING3D_K = k; try{ localStorage.setItem("bp_ing3d_k", String(k)); }catch(e){} } }
function bpIngFb(img){
 try{
 var tried = (+img.getAttribute("data-t") || 0) + 1, k = ((+img.getAttribute("data-k") || 0) + 1) % ING3D_BASES.length;
 if(tried < ING3D_BASES.length){ img.setAttribute("data-t", tried); img.setAttribute("data-k", k); img.src = bpIngUrl(img.getAttribute("data-n"), k); return; }
 if(++ING3D_FAILS >= 3) ING3D_OFF = true; /* nessuna sorgente raggiungibile: niente più tentativi, solo emoji */
 img.replaceWith(document.createTextNode(img.getAttribute("data-e") || "🍽️"));
 }catch(e){}
}
function ingIcon(n){
 var em = ingEmoji(n), nm = ING3D_NAMES[em];
 if(!nm) return em;
 var d = ING3D_DATA[nm];
 if(d) return '<img class="ing3d" alt="" data-e="' + em + '" onerror="this.replaceWith(document.createTextNode(this.getAttribute(\'data-e\')))" src="' + d + '">';
 if(ING3D_OFF) return em;
 return '<img class="ing3d" alt="" referrerpolicy="no-referrer" loading="lazy" decoding="async" data-e="' + em + '" data-n="' + nm + '" data-k="' + ING3D_K + '" data-t="0" onload="bpIngOk(this)" onerror="bpIngFb(this)" src="' + bpIngUrl(nm, ING3D_K) + '">';
}
function prodIcon(p){
 var s = ((p.category||"") + " " + (p.name||"")).toLowerCase();
 if(/bibit|coca|acqua|birra|fanta|drink|cola|vino/.test(s)) return "🥤";
 if(/dolc|tiramis|dessert/.test(s)) return "🍰";
 if(/fritt|patatin|crocchett/.test(s)) return "🍟";
 var k = getProductKind(p);
 return k==="pizza" ? "🍕" : (k==="piadina" ? "🫓" : (k==="panino" ? "🥙" : "🍽️"));
}
var PK_PRICE = {"Salse":0,"Formaggi":2,"Salumi":2,"Carne":2,"Pesce":2,"Verdure":2,"Contorni":2,"Altro":2};
var PKG_RULES = [
 ["Salse", /salsa|maionese|ketchup|panna|yogurt|senape|harissa|bbq|barbecue|pesto|tahina|aioli|curry|olio|crema di/],
 ["Formaggi", /mozzarella|fiordilatte|fior di latte|bufala|burrata|stracciatella|gorgonzola|grana|parmigiano|pecorino|scamorza|provol|brie|camembert|ricotta|mascarpone|fontina|taleggio|stracchino|philadelphia|emmental|cheddar|caprino|formagg|gouda|edam|asiago|montasio/],
 ["Salumi", /salame|spianata|nduja|prosciutto|speck|pancetta|guanciale|mortadella|bresaola|salsiccia|wurstel|wuerstel|porchetta|coppa|capocollo|cotechino/],
 ["Carne", /kebab|kebap|pollo|hamburger|burger|tagliata|cotoletta|carne|manzo|vitello|agnello|tacchino|fesa|arrosto|polpett/],
 ["Pesce", /tonno|acciug|alici|gamber|salmone|pesce|vongol|cozze|calamar|frutti di mare|polpo|merluzzo|baccala|surimi/],
 ["Verdure", /pomodor|datterini|pachino|funghi|fungo|champignon|porcini|carciof|oliv|cipoll|rucola|peperon|peperoncino|melanzan|zucchin|insalata|lattuga|spinaci|mais|basilico|aglio|capperi|radicchio|cetriol|patate|patata|broccol|friarielli|cime di rapa|asparag|verdur|rosmarino|prezzemolo|zucca|carote|sedano|finocch|origano/],
 ["Contorni", /patatin|fritt|uov|nutella|crocchett/],
 ["Altro", /./]
];
var PKG_LABEL = {"Formaggi":"🧀 Formaggi","Salumi":"🥓 Salumi","Carne":"🥩 Carne","Verdure":"🥬 Verdure","Pesce":"🐟 Pesce","Salse":"🥫 Salse","Contorni":"🍟 Contorni","Altro":"✨ Altro"};
var PKG_ORDER = {
 pizza: ["Formaggi","Salumi","Verdure","Carne","Pesce","Salse","Contorni","Altro"],
 piadina: ["Formaggi","Salumi","Verdure","Carne","Salse","Pesce","Contorni","Altro"],
 panino: ["Carne","Salse","Verdure","Formaggi","Salumi","Contorni","Pesce","Altro"],
 altro: ["Formaggi","Salumi","Carne","Verdure","Pesce","Salse","Contorni","Altro"]
};
var PKG_POP = {
 pizza: ["Mozzarella","Salame piccante","Prosciutto cotto","Funghi","Olive","Gorgonzola","Wurstel","Cipolla"],
 piadina: ["Prosciutto crudo","Rucola","Scamorza","Pomodoro","Salsiccia","Salsa piccante"],
 panino: ["Kebab","Salsa piccante","Salsa yogurt","Maionese","Patatine","Cipolla","Insalata","Pomodoro"],
 altro: []
};
function ingGroup(ing){ var l = ingNorm(ing); for(var i=0;i<PKG_RULES.length;i++){ if(PKG_RULES[i][1].test(l)) return PKG_RULES[i][0]; } return "Altro"; }
/* b38.542: ordine senza nome = si chiama per numero (numero del giorno, poi quello del programma). customer_name non si tocca. */
window.bpNm = function(o, full){ var n = String(o && o.customer_name || '').trim(), q = ''; if(n && !/^(cliente|cliente al banco|زبون)$/i.test(n)) return n; try{ q = bpShop.seq(o); }catch(e){} return q ? 'N° ' + q + (full ? ' · ' + (full === 'p' ? '' : '‎') + '#' + o.id : '') : '#' + (o && o.id); };
function ingNorm(s){ return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim(); }
function ingUnique(list){
 var seen = {}, out = [];
 (list || []).forEach(function(x){
 var t = String(x).trim(); if(!t) return;
 var k = ingNorm(t); if(seen[k]) return;
 seen[k] = 1; out.push(t.charAt(0).toUpperCase() + t.slice(1));
 });
 return out;
}
function catRank(c){
 var s = String(c || "").toLowerCase();
 var R = [/pizz/, /calzon/, /panin|kebab|burger/, /piadin/, /^\s*men[uù]/, /fritt|antipast|patatin/, /insalat/, /dolc|dessert/, /bibit|bevand|drink|birra|vin/];
 var rk = [0, 1, 2, 3, 4, 5, 6, 8, 9];
 for(var i=0;i<R.length;i++){ if(R[i].test(s)) return rk[i]; }
 return 7;
}
function bpSortCats(a){ return a.slice().sort(function(x, y){ return window.bpCatCmp ? window.bpCatCmp(x, y) : (catRank(x) - catRank(y) || String(x).localeCompare(String(y), 'it')); }); }
function catIcon(c){ return ["🍕","🥟","🥙","🫓","🍱","🍟","🥗","🍽️","🍰","🥤"][catRank(c)]; }
/* b38.227: «تالياتا / بن كوتا / بوكو …» ملاحظات تحضير، مش إضافة ولا حذف: تتكتب لوحدها من غير Senza ولا + */
window.bpIsPrepNote = function(x){ return /^\s*(?:pizza\s+)?(?:(?:non\s+)?(?:(?:molto\s+)?ben\s+cott[aeio](?![a-zà-ù])|tagliat[aeio](?:\s*$|\s+(?:a|in)\s))|poc(?:o|a|hi|he)(?![a-zà-ù]))/i.test(String(x || '')); };
window.bpModLabel = function(prefix, x){ return window.bpIsPrepNote(x) ? String(x) : prefix + x; };
/* أوردرات قديمة محفوظة «(Senza Tagliata)»: تتنضف وقت العرض بس */
window.bpCleanNotes = function(name){ return String(name || '').replace(/([(\[,]\s*)(?:senza\s+|\+\s*)([^,()\[\]]+)/gi, function(m, sep, x){ return window.bpIsPrepNote(x) ? sep + x : m; }); };
function ingPrice(ing){
 var l = ingNorm(ing);
 if(/glutin|gluten/.test(l)) return 5; /* impasto senza glutine: +5 € (modificabile in Gestione Aggiunte) */
 if(/integrale/.test(l)) return 2; /* impasto integrale: +2 € (modificabile in Gestione Aggiunte) */
 if(/doppia mozzarella/.test(l)) return 2;
 if(window.bpIsPrepNote(ing) || /ben cotta|poco mozzarella|tagliata|origano/.test(l)) return 0;
 var known = getAllKnownIngredients().map(ingNorm);
 if(known.indexOf(l) < 0) return 0;
 return PK_PRICE[ingGroup(ing)] || 0;
}
function ingSections(kind, all){
 var pop = (PKG_POP[kind] || PKG_POP.altro).map(ingNorm), b = {}, out = [];
 ingUnique(all).forEach(function(ing){ var g = ingGroup(ing); (b[g] = b[g] || []).push(ing); });
 (PKG_ORDER[kind] || PKG_ORDER.altro).forEach(function(g){
 var arr = b[g]; if(!arr || !arr.length) return;
 arr.sort(function(x, y){
 var px = pop.indexOf(ingNorm(x)), py = pop.indexOf(ingNorm(y));
 if(px < 0 && py < 0) return x.localeCompare(y, "it");
 if(px < 0) return 1; if(py < 0) return -1; return px - py;
 });
 out.push({key: g, short: PKG_LABEL[g], items: arr});
 });
 return out;
}
function syncExtraPrice(set, selId){
 var sel = el(selId); if(!sel) return;
 var sum = 0; set.forEach(function(a){ sum += ingPrice(a); });
 sum = Math.round(sum*100)/100;
 var v = String(sum), has = false;
 for(var i=0;i<sel.options.length;i++){ if(sel.options[i].value === v) has = true; }
 if(!has){ var o = document.createElement("option"); o.value = v; o.textContent = "+ " + euro(sum); sel.appendChild(o); }
 sel.value = v;
}
function pkEnsure(){
 var d = el("pkRoot"); if(d) return d;
 d = document.createElement("div"); d.id = "pkRoot"; d.className = "pk hidden no-print";
 d.innerHTML = '<div class="pk-sheet"><div class="pk-left"><div class="pk-head"><div class="pk-title" id="pkTitle"></div><button type="button" class="secondary" id="pkClose">✖</button></div><div class="pk-strip hidden" id="pkStrip"></div><div class="pk-quick hidden" id="pkQuick"></div><div class="pk-selbar hidden" id="pkSel"></div><div class="pk-foot"><span class="pk-sum" id="pkSum"></span><button type="button" class="green" id="pkOk">✅ Fatto</button></div></div><div class="pk-right"><div class="pk-top" id="pkTop"></div><div class="pk-msg hidden" id="pkMsg"></div><div class="pk-body" id="pkBody"></div></div></div>';
 document.body.appendChild(d);
 el("pkClose").onclick = pkClose;
 d.onclick = function(e){ if(e.target === d) pkClose(); };
 return d;
}
function pkOpen(){ pkEnsure().classList.remove("hidden"); pkEnsure().classList.remove("pk-tm"); document.body.style.overflow = "hidden"; el("pkStrip").classList.add("hidden"); el("pkSel").classList.add("hidden"); el("pkQuick").classList.add("hidden"); el("pkMsg").classList.add("hidden"); el("pkOk").textContent = "✅ Fatto"; el("pkOk").onclick = pkClose; }
function pkClose(){ var d = el("pkRoot"); if(d) d.classList.add("hidden"); document.body.style.overflow = ""; }
function pkSizePrice(p, size){ return (size === "Maxi" && p.price_maxi != null && Number(p.price_maxi) > 0) ? Number(p.price_maxi) : Number(p.price_normal || 0); }

function bpNoteList(kind){
 try{ if(window.bpQuickGet) return window.bpQuickGet(kind); }catch(e){}
 return kind === "pizza" ? [["Ben cotta","🔥",0],["Doppia mozzarella","🧀",2],["Poco mozzarella","🧀",0]] : [];
}
function openIngPicker(cfg){
 var all = ingUnique(getAllKnownIngredients()), kind = getProductKind(cfg.product), secs = ingSections(kind, all);
 var qkind = bpQkind(cfg.product && cfg.product.name, kind);
 var hasBase = !!(cfg.baseIngs && cfg.baseIngs.length);
 var firstExtra = bpNoteList(qkind).length ? "__note" : (secs.length ? secs[0].key : "senza");
 var tab = (cfg.tab === "extra") ? firstExtra : ((hasBase || !secs.length) ? "senza" : firstExtra);
 var base = (cfg.baseIngs || []).map(ingNorm);
 var acc = {strip: false, sel: false};
 try{ acc.strip = localStorage.getItem("bp_pkacc_strip") === "1"; acc.sel = localStorage.getItem("bp_pkacc_sel") === "1"; }catch(e){ bpWarn(e); }
 function accSave(k){ try{ localStorage.setItem("bp_pkacc_" + k, acc[k] ? "1" : "0"); }catch(e){ bpWarn(e); } }
 pkOpen();
 el("pkTitle").textContent = "⚙️ Personalizza";
 el("pkTop").className = "pk-top pk-tabs";
 el("pkOk").textContent = cfg.confirmText || "✅ Fatto";
 el("pkOk").onclick = function(){ pkClose(); if(cfg.onConfirm) cfg.onConfirm(); };
 function drawStrip(){
 var st = el("pkStrip"); st.classList.remove("hidden");
 var h = '<div class="pk-sname">' + prodIcon(cfg.product) + ' ' + esc(cfg.product.name) + '</div>';
 if(cfg.controls){
 var sel = el("ddSizeSelect"), cur = sel.value, qty = Number(el("ddQtySelect").value || 1), seg = "";
 for(var i=0;i<sel.options.length;i++){
 var v = sel.options[i].value;
 seg += '<button type="button" class="pk-seg' + (v === cur ? " on" : "") + '" data-size="' + esc(v) + '">' + esc(v) + ' <span class="pk-price blue">' + euro(pkSizePrice(cfg.product, v)) + '</span></button>';
 }
 h += '<button type="button" class="pk-acch" data-acc="strip"><span>📏 Formato &amp; quantità</span><span class="pk-accs">' + esc(cur) + ' · ×' + qty + '</span><i>' + (acc.strip ? "▴" : "▾") + '</i></button>';
 if(acc.strip) h += '<div class="pk-ctrl pk-accb">' + seg + '<div class="pk-qtyc"><button type="button" data-q="-1">−</button><b>' + qty + '</b><button type="button" data-q="1">＋</button></div></div>';
 } else if(cfg.sizeLabel){
 h += '<div class="pk-ctrl"><span class="pk-seg on">' + esc(cfg.sizeLabel) + '</span></div>';
 }
 st.innerHTML = h;
 }
 el("pkStrip").onclick = function(e){
 if(!cfg.controls) return;
 var ac = e.target.closest("[data-acc]"); if(ac){ acc.strip = !acc.strip; accSave("strip"); drawStrip(); return; }
 var s = e.target.closest("[data-size]");
 if(s){ el("ddSizeSelect").value = s.getAttribute("data-size"); updateDropdownBuilderPrice(); drawStrip(); drawSum(); return; }
 var q = e.target.closest("[data-q]");
 if(q){ var qs = el("ddQtySelect"); qs.value = String(Math.min(10, Math.max(1, Number(qs.value) + Number(q.getAttribute("data-q"))))); updateDropdownBuilderPrice(); drawStrip(); drawSum(); }
 };
 var _tabOpen = true;
 try{ _tabOpen = localStorage.getItem('bp_pk_tabopen') !== '0'; }catch(e){}
 function drawTabs(){
 secs = ingSections(kind, ingUnique(getAllKnownIngredients()));
 var totalSel = cfg.added.size + cfg.removed.size;
 var curLabel = tab === 'senza' ? '🚫 Senza' : tab === '__note' ? '📝 Note' : (secs.filter(function(s){ return s.key === tab; })[0] || {short: tab}).short;
 var badge = totalSel ? ' <i class="pk-bdg" style="background:#b42318;color:#fff">' + totalSel + '</i>' : '';
 var h = '<button type="button" class="pk-tacc" id="pkTaccBtn"><span>' + curLabel + badge + '</span><i>' + (_tabOpen ? '▴' : '▾') + '</i></button>';
 h += '<div class="pk-tacc-body' + (_tabOpen ? '' : ' hidden') + '" id="pkTaccBody">';
 h += '<button type="button" class="pk-tab rem' + (tab === "senza" ? " on" : "") + '" data-t="senza">🚫 Senza' + (cfg.removed.size ? '<i class="pk-bdg">' + cfg.removed.size + '</i>' : '') + '</button>';
 var nl = bpNoteList(qkind), nn = 0; nl.forEach(function(x){ if(cfg.added.has(x[0])) nn++; });
 h += '<button type="button" class="pk-tab note' + (tab === "__note" ? " on" : "") + '" data-t="__note">📝 Note · ملاحظات' + (nn ? '<i class="pk-bdg">' + nn + '</i>' : '') + '</button>';
 secs.forEach(function(s){
 var n = 0; s.items.forEach(function(i){ if(cfg.added.has(i)) n++; });
 h += '<button type="button" class="pk-tab' + (tab === s.key ? " on" : "") + '" data-t="' + esc(s.key) + '">' + s.short + (n ? '<i class="pk-bdg">' + n + '</i>' : '') + '</button>';
 });
 h += '</div>';
 el("pkTop").innerHTML = h;
 var taccBtn = document.getElementById('pkTaccBtn');
 if(taccBtn) taccBtn.onclick = function(e){
 e.stopPropagation();
 _tabOpen = !_tabOpen;
 try{ localStorage.setItem('bp_pk_tabopen', _tabOpen ? '1' : '0'); }catch(ex){}
 drawTabs();
 };
 }
 function toggleNote(n){
 if(cfg.added.has(n)) cfg.added.delete(n);
 else { cfg.added.add(n); if(n === "Doppia mozzarella") cfg.added.delete("Poco mozzarella"); if(n === "Poco mozzarella") cfg.added.delete("Doppia mozzarella"); if(n === "Poco piccante") cfg.added.delete("Doppio piccante"); if(n === "Doppio piccante") cfg.added.delete("Poco piccante"); }
 }
 function noteTile(x){
 var pr = ingPrice(x[0]);
 return '<button type="button" class="pk-tile note' + (cfg.added.has(x[0]) ? " sel" : "") + '" data-note="' + esc(x[0]) + '"><span class="pk-ico">' + esc(x[1] || "📝") + '</span><span class="pk-name">' + esc(x[0]) + '</span>' + (pr > 0 ? '<span class="pk-price">+ ' + euro(pr) + '</span>' : '<span class="pk-price free">GRATIS</span>') + '</button>';
 }
 var QUICK = kind === "pizza" ? [["Ben cotta","🔥",0],["Doppia mozzarella","🧀",2],["Poco mozzarella","🧀",0]] : [];
 var isKeb = bpIsKebabName(cfg.product && cfg.product.name);
 function soloBtn(){ return isKeb ? bpSoloBtnHtml(bpSoloActive(cfg.product.name, cfg.baseIngs, cfg.removed), bpSoloKeepNow(cfg.product.name, cfg.baseIngs, cfg.removed)) : ""; }
 var _qOpen = false;
 try{ _qOpen = localStorage.getItem('bp_pk_qopen') === '1'; }catch(e){}
 function drawQuick(){
 window.__pkQuickRedraw = function(){ drawQuick(); drawTabs(); if(tab === "__note") drawBody(true); };
 var qb = el("pkQuick");
 if(window.bpQuickGet) QUICK = window.bpQuickGet(qkind);
 qb.classList.remove("hidden");
 var activeQ = QUICK.filter(function(x){ return cfg.added.has(x[0]); });
 var badge = activeQ.length ? ' <i class="pk-bdg" style="background:#b54708;color:#fff">' + activeQ.length + '</i>' : '';
 var soloTop = soloBtn(), bodyH = QUICK.map(function(x){ var qp = isKeb ? ingPrice(x[0]) : x[2]; return '<button type="button" class="pk-qk' + (cfg.added.has(x[0]) ? " on" : "") + '" data-q="' + esc(x[0]) + '">' + ((window.bpQkPicHtml && bpQkPicHtml(x, 'pk-qk-img')) || x[1]) + ' ' + esc(x[0]) + (qp ? ' <span class="pk-price">+ ' + euro(qp) + '</span>' : '') + '</button>'; }).join("") + '<button type="button" class="pk-qk" data-qedit="' + qkind + '" title="Modifica extra rapidi" style="opacity:.85">✏️</button>';
 qb.innerHTML = soloTop + '<button type="button" class="pk-qacc" id="pkQaccBtn">⚡ Rapidi' + badge + '<i>' + (_qOpen ? '▴' : '▾') + '</i></button>' +
 '<div class="pk-qacc-body' + (_qOpen ? '' : ' hidden') + '" id="pkQaccBody">' + bodyH + '</div>';
 var qaccBtn = document.getElementById('pkQaccBtn');
 if(qaccBtn) qaccBtn.onclick = function(e){
 e.stopPropagation();
 _qOpen = !_qOpen;
 try{ localStorage.setItem('bp_pk_qopen', _qOpen ? '1' : '0'); }catch(ex){}
 drawQuick();
 };
 }
 function tile(ing, mode){
 var set = mode === "extra" ? cfg.added : cfg.removed, nm = esc(ing), chip;
 if(mode === "extra"){
 var pr = ingPrice(ing);
 chip = pr > 0 ? '<span class="pk-price">+ ' + euro(pr) + '</span>' : '<span class="pk-price free">GRATIS</span>';
 if(base.indexOf(ingNorm(ing)) >= 0) nm += ' <small>(doppio)</small>';
 } else chip = '<span class="pk-price red">SENZA</span>';
 return '<button type="button" class="pk-tile' + (set.has(ing) ? " sel" : "") + (mode === "senza" ? " rem" : "") + '" data-ing="' + esc(ing) + '"><span class="pk-ico">' + ingIcon(ing) + '</span><span class="pk-name">' + nm + '</span>' + chip + '</button>';
 }
 function drawBody(keep){
 var b = el("pkBody"), st = keep ? b.scrollTop : 0, html = "";
 if(tab === "__note"){
 var nl = bpNoteList(qkind);
 html = '<div class="pk-hint"><button type="button" class="pk-qk" data-qedit="' + esc(qkind) + '" style="margin-inline-end:8px">✏️ Modifica note · تعديل الملاحظات</button>Tocca per <b>AGGIUNGERE / TOGLIERE</b> · اضغط للإضافة أو الإزالة</div>' + (nl.length ? '<div class="pk-grid">' + nl.map(noteTile).join("") + '</div>' : '<p class="muted" style="padding:14px">Nessuna nota rapida · لا توجد ملاحظات، اضغط ✏️ للإضافة</p>');
 } else if(tab === "senza"){
 var pool = (cfg.baseIngs && cfg.baseIngs.length) ? ingUnique(cfg.baseIngs) : all;
 html = '<div class="pk-hint">Tocca ciò che va <b>TOLTO</b> (Senza)</div><div class="pk-grid">' + pool.map(function(i){ return tile(i, "senza"); }).join("") + '</div>';
 } else {
 var s = secs.filter(function(x){ return x.key === tab; })[0] || secs[0];
 html = '<div class="pk-hint"><button type="button" class="pk-qk" data-xedit="' + esc(s ? s.key : tab) + '" data-xkind="' + esc(kind) + '" style="margin-inline-end:8px">✏️ Modifica lista</button>Tocca per <b>AGGIUNGERE</b> · ' + (tab === "Salse" ? '<b>Salse gratis</b>' : '<b>+ ' + euro(2) + '</b> ciascuno') + '</div><div class="pk-grid">' + (s ? s.items.map(function(i){ return tile(i, "extra"); }).join("") : "") + '</div>';
 }
 b.innerHTML = html; b.scrollTop = st;
 }
 function drawSel(){
 var bar = el("pkSel"), h = "";
 cfg.added.forEach(function(a){ h += '<span class="pk-sc ex" data-rm="e" data-v="' + esc(a) + '">➕ ' + esc(a) + ' ✕</span>'; });
 cfg.removed.forEach(function(a){ h += '<span class="pk-sc rm" data-rm="r" data-v="' + esc(a) + '">' + (bpIsPrepNote(a) ? '📝 ' : '🚫 ') + esc(a) + ' ✕</span>'; });
 var n = cfg.added.size + cfg.removed.size;
 bar.innerHTML = h ? '<button type="button" class="pk-acch" data-acc="sel"><span>✅ Scelti (' + n + ')</span><i>' + (acc.sel ? "▴" : "▾") + '</i></button>' + (acc.sel ? '<div class="pk-selchips">' + h + '</div>' : "") : "";
 bar.classList.toggle("hidden", !h);
 }
 function drawSum(){
 var sum = 0; cfg.added.forEach(function(a){ sum += ingPrice(a); });
 var tot = cfg.totalFn ? cfg.totalFn() : null;
 el("pkSum").innerHTML = (tot != null ? '<span class="pk-totl">Totale</span> <span class="pk-price big">' + euro(tot) + '</span>' : '') + ' <span class="pk-mini">➕ ' + cfg.added.size + (sum > 0 ? ' (+ ' + euro(sum) + ')' : '') + ' · 🚫 ' + cfg.removed.size + '</span>';
 }
 function drawAll(keep){ window.__pkRedrawAll = function(){ drawAll(true); }; drawTabs(); drawQuick(); drawBody(keep); drawSel(); drawSum(); }
 el("pkTop").onclick = function(e){ var c = e.target.closest("[data-t]"); if(!c) return; tab = c.getAttribute("data-t"); drawTabs(); drawBody(false); };
 el("pkBody").onclick = function(e){
 var t = e.target.closest(".pk-tile"); if(!t) return;
 var nt = t.getAttribute("data-note");
 if(nt != null){ toggleNote(nt); cfg.onChange(); drawAll(true); return; }
 var ing = t.getAttribute("data-ing"), set = tab === "senza" ? cfg.removed : cfg.added;
 if(set.has(ing)) set.delete(ing); else set.add(ing);
 cfg.onChange(); drawAll(true);
 };
 el("pkSel").onclick = function(e){
 var ac = e.target.closest("[data-acc]"); if(ac){ acc.sel = !acc.sel; accSave("sel"); drawSel(); return; }
 var c = e.target.closest("[data-rm]"); if(!c) return;
 (c.getAttribute("data-rm") === "e" ? cfg.added : cfg.removed).delete(c.getAttribute("data-v"));
 cfg.onChange(); drawAll(true);
 };
 el("pkQuick").onclick = function(e){
 if(e.target.closest("[data-solo]")){ bpSoloToggle(cfg.product.name, cfg.baseIngs, cfg.removed); cfg.onChange(); drawAll(true); return; }
 var c = e.target.closest("[data-q]"); if(!c) return;
 var n = c.getAttribute("data-q");
 if(cfg.added.has(n)) cfg.added.delete(n);
 else { cfg.added.add(n); if(n === "Doppia mozzarella") cfg.added.delete("Poco mozzarella"); if(n === "Poco mozzarella") cfg.added.delete("Doppia mozzarella"); if(n === "Poco piccante") cfg.added.delete("Doppio piccante"); if(n === "Doppio piccante") cfg.added.delete("Poco piccante"); }
 cfg.onChange(); drawAll(true);
 };
 drawStrip(); drawAll(false);
}

