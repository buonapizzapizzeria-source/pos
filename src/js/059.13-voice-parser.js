(function(){
 if(window.__darkModeEnhanced) return;
 window.__darkModeEnhanced = true;

 // 1. حقن زر تبديل الوضع الليلي في الشريط العلوي بجوار عنوان المطعم أو الـ Topline
 var topline = document.querySelector('.topline') || document.querySelector('header') || document.body;
 if(topline && !el('darkToggleBtn')){
 var darkBtn = document.createElement('button');
 darkBtn.type = 'button';
 darkBtn.id = 'darkToggleBtn';
 darkBtn.className = 'secondary btn-sm';
 darkBtn.style.cssText = 'font-weight:900;margin-left:auto;display:flex;align-items:center;gap:6px;cursor:pointer';
 darkBtn.innerHTML = '🌙 Modalità notte';
 
 darkBtn.onclick = function(){
 toggleDarkMode();
 };

 // إدراج الزر في أول شريط الـ topline أو الصفحة
 if(topline.firstElementChild){
 topline.insertBefore(darkBtn, topline.firstElementChild);
 } else {
 topline.appendChild(darkBtn);
 }
 }

 // 2. حقن ستايل الألوان الداكنة المتكاملة (CSS Dark Theme)
 var darkStyle = document.createElement('style');
 darkStyle.id = 'bpDarkModeStyles';
 darkStyle.innerHTML = `
 body.dark-mode {
 background-color: #0f172a !important;
 color: #f8fafc !important;
 }
 body.dark-mode .panel,
 body.dark-mode .menu-admin-row,
 body.dark-mode .order,
 body.dark-mode .modal-content,
 body.dark-mode .stats-bar > div,
 body.dark-mode .stat-box {
 background-color: #1e293b !important;
 color: #f8fafc !important;
 border-color: #334155 !important;
 }
 body.dark-mode input, 
 body.dark-mode select, 
 body.dark-mode textarea {
 background-color: #0f172a !important;
 color: #f8fafc !important;
 border-color: #475569 !important;
 }
 body.dark-mode .muted {
 color: #94a3b8 !important;
 }
 body.dark-mode h1, 
 body.dark-mode h2, 
 body.dark-mode h3 {
 color: #f8fafc !important;
 }
 `;
 document.head.appendChild(darkStyle);

 // 3. وظيفة التبديل والحفظ في الذاكرة
 window.toggleDarkMode = function(){
 var isDark = document.body.classList.toggle('dark-mode');
 var btn = el('darkToggleBtn');
 if(btn){
 btn.innerHTML = isDark ? '☀️ Modalità giorno' : '🌙 Modalità notte';
 btn.style.background = isDark ? '#334155' : '';
 btn.style.color = isDark ? '#f8fafc' : '';
 }
 try{
 localStorage.setItem('bp_dark_mode', isDark ? '1' : '0');
 }catch(e){ bpWarn(e); }
 };

 // 4. استرجاع الحالة عند فتح السيستم
 try{
 if(localStorage.getItem('bp_dark_mode') === '1'){
 document.body.classList.add('dark-mode');
 var btn = el('darkToggleBtn');
 if(btn){
 btn.innerHTML = '☀️ Modalità giorno';
 btn.style.background = '#334155';
 btn.style.color = '#f8fafc';
 }
 }
 }catch(e){ bpWarn(e); }
})();

 // --- نظام صوت التنبيه التلقائي للأوردات الجديدة (Audio Alert v31) ---
(function(){
 if(window.__audioAlertEnhanced) return;
 window.__audioAlertEnhanced = true;

 // دالة لتوليد صوت تنبيه لطيف عبر المتصفح (بدون الحاجة لملفات خارجية معقدة)
 window.playNotificationBeep = function(){
 try {
 var audioCtx = new (window.AudioContext || window.webkitAudioContext)();
 var osc = audioCtx.createOscillator();
 var gain = audioCtx.createGain();
 
 osc.type = 'sine';
 osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // نغمة رقيقة (D5)
 osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.15); // نغمة ثانية (A5)
 
 gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
 gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.4);
 
 osc.connect(gain);
 gain.connect(audioCtx.destination);
 
 osc.start();
 osc.stop(audioCtx.currentTime + 0.4);
 } catch(e){
 // تجاهل الخطأ لو متصفح الموبايل منع التشغيل التلقائي قبل أول تفاعل
 }
 };

 // زر اختباري صغير في أعلى الشاشة لتجربة الصوت والتأكد أنه يعمل
 var topline = document.querySelector('.topline') || document.querySelector('header') || document.body;
 if(topline && !el('testBeepBtn')){
 var beepBtn = document.createElement('button');
 beepBtn.type = 'button';
 beepBtn.id = 'testBeepBtn';
 beepBtn.className = 'secondary btn-sm';
 beepBtn.style.cssText = 'font-weight:900;margin-left:6px;cursor:pointer';
 beepBtn.innerHTML = '🔔 Suono';
 beepBtn.title = 'Prova il suono di avviso';
 
 beepBtn.onclick = function(){
 playNotificationBeep();
 };

 topline.appendChild(beepBtn);
 }

 // مراقبة الأوردات الجديدة وتنبيه المطبخ والكاشير فور إضافة أوردر جديد
 // (rimosso v33) il suono dei nuovi ordini e' gia' gestito da triggerNewOrderNotification -> playOrderChime
})();

 // --- نظام الطباعة التلقائية للمطبخ عند حفظ الأوردر (Auto Print KDS v31) ---
(function(){
 if(window.__autoPrintEnhanced) return;
 window.__autoPrintEnhanced = true;

 // 1. إضافة زر تفعيل/تعطيل الطباعة التلقائية في الشريط العلوي (ليكون تحت تحكمك)
 var topline = document.querySelector('.topline') || document.querySelector('header') || document.body;
 if(topline && !el('autoPrintToggleBtn')){
 var printToggleBtn = document.createElement('button');
 printToggleBtn.type = 'button';
 printToggleBtn.id = 'autoPrintToggleBtn';
 printToggleBtn.className = 'secondary btn-sm';
 printToggleBtn.style.cssText = 'font-weight:900;margin-left:6px;cursor:pointer';
 
 // قراءة الحالة المخزنة مسبقاً (مفعلة افتراضياً أو لا)
 var isAutoPrintOn = localStorage.getItem('bp_auto_print') === '1';
 printToggleBtn.textContent = '';
 printToggleBtn.title = 'Stampa automatica';
 printToggleBtn.classList.add(isAutoPrintOn ? 'ap-on' : 'ap-off');
 printToggleBtn.style.setProperty('background', isAutoPrintOn ? '#16794b' : '#b42318', 'important');

 printToggleBtn.onclick = function(){
 var current = localStorage.getItem('bp_auto_print') === '1';
 var next = !current;
 localStorage.setItem('bp_auto_print', next ? '1' : '0');
 printToggleBtn.classList.toggle('ap-on', next);
 printToggleBtn.classList.toggle('ap-off', !next);
 printToggleBtn.style.setProperty('background', next ? '#16794b' : '#b42318', 'important');
 };

 topline.appendChild(printToggleBtn);
 }

 // 2. Stampa ticket cucina (v33: usa itemsByOrder, campi reali del DB, tutto escapato)
 // v34: reparto di un articolo: pizza (pizza, calzone, panzerotto, menu pizza) / bevande / cucina (kebab, fritti, tutto il resto)
 window.bpStation3 = function(rawName){
 try{
 var pa = splitPMR(rawName), raw = String(pa.baseName || '').trim();
 var pr = bpRcFindProd(raw.replace(/^men[uù]\s+/i, '')) || bpRcFindProd(raw);
 var cat = String((pr && pr.category) || ''), low = (cat + ' ' + raw).toLowerCase();
 var rawL = raw.toLowerCase();
 if(/pizz|calzon|panzerot|focacc|margherita|diavola|marinara/.test(rawL)) return 'pizza';
 if(pr && /pizz|calzon|focacc/i.test(cat)) return 'pizza'; /* v95: es. "Wurstel e Patatine" (categoria Pizze) e' una PIZZA, non un panino */
 if(/kebab|kebap|falafel|shawarma|d[oö]ner|durum|panin|piadin|burger|wrap|patatin|fries|fritt|hot\s*dog|hotdog/.test(rawL)) return 'cucina'; /* il nome batte la categoria */
 if(/pizz|calzon|panzerot|focacc|margherita|diavola|marinara/.test(low)) return 'pizza';
 var kind = ''; try{ kind = pr ? getProductKind(pr) : ''; }catch(e){}
 if(kind === 'pizza') return 'pizza';
 if(/panin|kebab|kebap|piadin|burger|durum|wrap|fritt/.test(low)) return 'cucina';
 if(bpRcIsDrink(raw, cat)) return 'bevande';
 }catch(e){}
 return 'cucina';
 };

 // v39: porzioni di patatine su una pizza (x quantita'): normale = 1; maxi intera = 2; maxi con patatine solo su una meta' = 1
 window.bpPizzaFries = function(it){
 try{
 /* MENU (pizza+patatine+bibita): le patatine del menu stanno in 'patatine dei menu', ma se la PIZZA stessa ha le patatine sopra
 (es. Menu Wurstel e Patatine) vanno contate ANCHE come patatine sopra la pizza. Si guarda solo la pizza base (senza "Menu" e senza flag +Bibita/+Patatine). */
 var isMenuItem = false; try{ isMenuItem = (typeof bpMenuUnits === 'function' && bpMenuUnits(it) > 0); }catch(e){}
 var q = Number(it.quantity || 1), maxi = String(it.size || '').toLowerCase() === 'maxi';
 var pa = splitPMR(it.product_name), FR = /patatin|\bpatat[ea]\b|fritt|chips/i, NO = /^\s*(senza|no)\b/i;
 if(isMenuItem){
 pa = {baseName: String(pa.baseName || '').replace(/^men[uù]\s+/i, '').trim(), mods: (pa.mods || []).filter(function(m){ return !/^\+\s*(bibita|patatine)$/i.test(String(m).trim()); })};
 }
 function hasFr(nm, mods){
 var pr = bpRcFindProd(String(nm || '').replace(/^men[uù]\s+/i, '')) || bpRcFindProd(nm);
 if((mods || []).some(function(m){ return NO.test(m) && FR.test(m); })) return false; /* "Senza patatine" */
 var blob = String(nm || '') + ' ' + String((pr && pr.description) || '') + ' ' + (mods || []).filter(function(m){ return !NO.test(m); }).join(' ');
 return FR.test(blob);
 }
 var wholeMods = pa.mods || [], g = null;
 try{ g = bpGustiInfo(pa.baseName); }catch(e){}
 var per = 0;
 if(g){
 var k = 0;
 g.parts.forEach(function(nm, i){ if(hasFr(nm, g.mods[i])) k++; });
 if(wholeMods.some(function(m){ return !NO.test(m) && FR.test(m); })) k = g.parts.length;
 if(k > 0) per = maxi ? (k === g.parts.length ? 2 : 1) : 1;
 } else if(hasFr(pa.baseName, wholeMods)){
 per = maxi ? 2 : 1;
 }
 return per * q;
 }catch(e){ return 0; }
 };
 // v38: categoria di lavoro di un articolo: pizza | panino (kebab, panini, piadine, altro) | dolce | fritto | bevanda | servizio
 window.bpWorkCat = function(it){
 var r = {k: 'panino', kebabPizza: false, friesPizza: false, fries: 0, menu: 0};
 try{
 var name = String(it.product_name || '');
 if(bpIsSvc(name) || String(it.size || '').toLowerCase() === 'servizio'){ r.k = 'servizio'; return r; }
 var st = bpStation3(name), fdr = bpItemFD(it);
 var pa = splitPMR(name), raw = String(pa.baseName || ''), pr = bpRcFindProd(raw.replace(/^men[uù]\s+/i, '')) || bpRcFindProd(raw);
 var low = (String((pr && pr.category) || '') + ' ' + raw).toLowerCase();
 r.menu = fdr.menu || 0;
 if(!fdr.menu && /^(bustin[ae]\s+)?(ketchup|maionese|mayonese|senape)$/i.test(raw.trim())){ r.k = 'bustina'; return r; }
 if(!fdr.menu && /panzerott/i.test(raw)){ r.k = 'fritto'; r.panz = true; return r; }
 if(st === 'pizza'){
 r.k = 'pizza';
 var mods = (pa.mods || []).filter(function(m){ return !/^\s*(senza|no)\b/i.test(m); }).join(' ');
 var blob = (raw + ' ' + String((pr && pr.description) || '') + ' ' + mods).toLowerCase();
 r.kebabPizza = /kebab|kebap|d[oö]ner/.test(blob);
 r.fries = bpPizzaFries(it); r.friesPizza = r.fries > 0;
 } else if(!fdr.menu && fdr.f > 0){ r.k = 'fritto'; }
 else if(!fdr.menu && (fdr.d > 0 || st === 'bevande')){ r.k = 'bevanda'; }
 else if(/dolc|dessert|tiramis|cannol|gelat|nutell|torta|panna cotta|cheesecake|baklava/.test(low)){ r.k = 'dolce'; }
 if(r.k === 'panino' && /vaschett|\bbox\b/.test(low)){ r.box = true; r.boxNm = /\bbox\b/.test(raw.toLowerCase()) ? 'box' : 'vaschetta'; }
 }catch(e){}
 return r;
 };

 window.printKitchenTicketAuto = function(ord, attempt){
 if(!ord) return;
 attempt = attempt || 0;
 var items = (typeof itemsByOrder !== 'undefined' && itemsByOrder.get(ord.id)) || [];
 items = items.filter(function(i){ return !bpIsSvc(i.product_name); });
 // le righe ordine arrivano con una seconda query: riprova per qualche secondo
 if(!items.length && attempt < 6){
 setTimeout(function(){ window.printKitchenTicketAuto(ord, attempt + 1); }, 1500);
 return;
 }
 var E = (typeof esc === 'function') ? esc : function(x){ return String(x == null ? '' : x); };
 var parsedNotes = (typeof splitTimeAndNotes === 'function') ? splitTimeAndNotes(ord.notes) : {time:'Subito', cleanNotes: ord.notes || ''};
 var pTime = parsedNotes.time, cleanNotes = parsedNotes.cleanNotes;

 function itemHtml(it){
 var p = (typeof splitProductAndMods === 'function') ? splitProductAndMods(it.product_name) : {baseName: it.product_name, mods: []};
 var mods = (p.mods && p.mods.length) ? '<div style="font-size:13px;font-weight:700;margin-left:18px">' + p.mods.map(E).join(', ') + '</div>' : '';
 return '<div style="font-size:16px;font-weight:900;margin:6px 0;border-bottom:1px dashed #000;padding-bottom:4px">' +
 '<div style="display:flex;justify-content:space-between"><span>' + E(it.quantity || 1) + 'x ' + (typeof bpGustiInfo === 'function' && bpGustiInfo(p.baseName) ? '</span><span style="flex:1;margin-left:6px">' + bpGustiPrintHtml(bpGustiInfo(p.baseName)) : E(p.baseName) + (bpCompletoLabel(it) ? ' <b>(' + bpCompletoLabel(it) + ')</b>' : '')) + '</span><span>' + E(it.size || '') + '</span></div>' + mods + '</div>';
 }
 // v38: comanda KEBAB + CUCINA. Chiaro: panini/piadine/kebab, fritti, patatine menu. Piccolo: pizze (con avviso se kebab/patatine sopra), bevande, dolci.
 var G = {pizza: [], panino: [], dolce: [], fritto: [], bevanda: []}, kebabPz = [], friesPz = [], menuPz = [], pzFries = 0;
 items.forEach(function(it){
 var w = {k: 'panino'}; try{ w = bpWorkCat(it); }catch(e){}
 if(w.k === 'servizio') return;
 (G[w.k] || G.panino).push(it);
 if(w.k === 'pizza'){ if(w.kebabPizza) kebabPz.push(it); var tf = krTopFries(it); if(tf > 0){ friesPz.push({it: it, n: tf}); pzFries += tf; } if(bpMenuUnits(it) > 0) menuPz.push(it); }
 });
 var fd0 = {fri: 0, bib: 0, menu: 0};
 try{ fd0 = bpFryDrink(items); }catch(e){}
 function qtyOf(arr){ return arr.reduce(function(n, it){ return n + Number(it.quantity || 1); }, 0); }
 function nmOf(it){ return splitProductAndMods(it.product_name).baseName; }
 function kebabTop(it){ /* ingredienti da mettere sopra: lista del prodotto - base pizza (pomodoro/mozzarella) - "senza" + extra */
 try{
 var pp = splitPMR(it.product_name), pr = bpRcFindProd(pp.baseName), list = pr ? parseIngredients(pr.description) : [];
 while(list.length && /^(pom|pomodoro|mozz|mozzarella)/i.test(String(list[0]).trim())) list.shift();
 var rem = [], add = [];
 (pp.mods || []).forEach(function(m){ if(/^senza\b/i.test(m)) rem.push(m.replace(/^senza\s+/i, '').trim().toLowerCase()); else if(m.charAt(0) === '+' && !/^\+\s*(bibita|patatine)$/i.test(m.trim())) add.push(m.replace(/^\+\s*/, '').trim()); });
 list = list.filter(function(x){ return rem.indexOf(String(x).trim().toLowerCase()) < 0; }).concat(add);
 return list.length ? '<div style="font-size:14px;font-weight:800;margin:2px 0 0 18px">' + list.map(E).join(' · ') + '</div>' : '';
 }catch(e){ return ''; }
 }
 function bigTag(it, tag, extra){ return '<div style="font-size:16px;font-weight:900;margin:6px 0;border-bottom:1px dashed #000;padding-bottom:4px">' + E(it.quantity || 1) + 'x ' + E(nmOf(it)) + (extra ? ' ' + extra : '') + ' <span style="font-size:14px">(' + tag + ')</span></div>'; }
 function small(it, tag){
 var pp = splitProductAndMods(it.product_name), mods = (pp.mods && pp.mods.length) ? ' (' + pp.mods.map(E).join(', ') + ')' : '';
 return '<div style="font-size:11px;font-weight:400;margin:1px 0">' + E(it.quantity || 1) + 'x ' + E(pp.baseName) + mods + (tag ? ' <b style="font-size:12px">' + tag + '</b>' : '') + '</div>';
 }
 var hCss = 'margin:12px 0 4px;background:#000;color:#fff;padding:4px 8px;font-size:15px;font-weight:900;letter-spacing:1.5px;-webkit-print-color-adjust:exact;print-color-adjust:exact';
 var boxCss = 'font-size:16px;font-weight:900;margin:6px 0;border:2px solid #000;border-radius:6px;padding:4px 6px;text-align:center';
 var secs = [];
 if(G.panino.length || kebabPz.length){
 secs.push('<div><div style="' + hCss + '">KEBAB (' + (qtyOf(G.panino) + qtyOf(kebabPz)) + ')</div>' +
 G.panino.map(itemHtml).join('') + kebabPz.map(function(it){ return bigTag(it, 'KEBAB SU PIZZA', bpCompletoLabel(it) ? '(' + bpCompletoLabel(it) + ')' : '').replace(/<\/div>$/, kebabTop(it) + '</div>'); }).join('') + '</div>');
 }
 var singleN = 0, singlePr = ''; items.forEach(function(it){ if(krIsSingleFries(it)){ singleN += Number(it.quantity || 1); if(!singlePr) singlePr = krSinglePrice(it); } });
 if(G.fritto.length || friesPz.length || menuPz.length || fd0.fri || pzFries){
 secs.push('<div><div style="' + hCss + '">CUCINA</div>' +
 G.fritto.map(itemHtml).join('') + friesPz.map(function(e){ return bigTag(e.it, 'PATATINE SU PIZZA: ' + e.n); }).join('') + menuPz.map(function(it){ return bigTag(it, 'MENU: PATATINE + BIBITA'); }).join('') +
 (singleN ? '<div style="' + boxCss + ';background:#000;color:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact">PATATINE SINGOLE' + (singlePr ? ' (' + E(singlePr) + ')' : '') + ': ' + singleN + '</div>' : '') +
 (fd0.menu ? '<div style="' + boxCss + ';border-style:dashed">PATATINE MENU: ' + fd0.menu + '</div>' : '') +
 (pzFries ? '<div style="' + boxCss + '">PATATINE SU PIZZA: ' + pzFries + '</div>' : '') +
 ((fd0.fri + pzFries) ? '<div style="' + boxCss + '">FRITTI TOTALI: ' + (fd0.fri + pzFries) + '</div>' : '') + '</div>');
 }
 var nBib = Math.max(fd0.bib || 0, qtyOf(G.bevanda) + (fd0.menu || 0));
 if(G.bevanda.length || G.dolce.length || fd0.menu){
 secs.push('<div style="margin-top:8px;border-top:1px dotted #000;padding-top:3px;font-size:11px">' +
 (nBib ? '<div><b>BEVANDE (' + nBib + ')</b>' + (G.bevanda.length ? ': ' + G.bevanda.map(function(it){ return E(it.quantity || 1) + 'x ' + E(nmOf(it)); }).join(', ') : '') + (fd0.menu ? ' + ' + fd0.menu + ' nei menu' : '') + '</div>' : '') +
 (G.dolce.length ? '<div><b>DOLCI (' + qtyOf(G.dolce) + ')</b>: ' + G.dolce.map(function(it){ return E(it.quantity || 1) + 'x ' + E(nmOf(it)); }).join(', ') + '</div>' : '') + '</div>');
 }
 if(!secs.length) return;
 var shownSet = []; [G.panino, G.fritto, G.dolce, G.bevanda, kebabPz, menuPz, friesPz.map(function(e){ return e.it; })].forEach(function(arr){ arr.forEach(function(it){ if(shownSet.indexOf(it) < 0) shownSet.push(it); }); });
 var total = qtyOf(shownSet);
 var typeTxt = String(ord.order_type || 'Asporto');
 var nowTxt = ''; try{ nowTxt = new Date().toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}); }catch(e){}
 var ticketsHtml =
 '<div style="background:#000;color:#fff;text-align:center;padding:6px 4px;-webkit-print-color-adjust:exact;print-color-adjust:exact">' +
 '<div style="font-size:12px;font-weight:700;letter-spacing:3px">' + esc(bpBrandUp()) + '</div>' +
 '<div style="font-size:21px;font-weight:900;letter-spacing:1px">COMANDA CUCINA</div></div>' +
 '<div style="display:flex;border:2px solid #000;border-top:0">' +
 '<div style="flex:1;text-align:center;padding:4px 2px;border-right:2px solid #000"><div style="font-size:10px;font-weight:700;letter-spacing:1.5px">ORDINE</div><div style="font-size:34px;font-weight:900;line-height:1.05">#' + E(ord.id) + '</div></div>' +
 '<div style="flex:1;text-align:center;padding:4px 2px"><div style="font-size:10px;font-weight:700;letter-spacing:1.5px">ORARIO</div><div style="font-size:24px;font-weight:900;line-height:1.3">' + E(pTime) + '</div></div>' +
 '</div>' +
 '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;border:2px solid #000;border-top:0;padding:4px 6px;font-size:14px">' +
 '<b style="border:2px solid #000;border-radius:5px;padding:1px 8px;text-transform:uppercase">' + E(typeTxt) + '</b>' +
 '<span>Cliente: <b>' + E(ord.customer_name || 'Asporto') + '</b></span></div>' +
 (cleanNotes ? '<div style="margin:6px 0;border:2px dashed #000;border-radius:5px;padding:6px;font-weight:900;font-size:14px">NOTE: ' + E(cleanNotes) + '</div>' : '') +
  (bpPromoNames(items).length ? '<div style="margin:6px 0;border:2px solid #000;border-radius:5px;padding:4px 6px;font-weight:900;font-size:13px">PROMO: ' + E(bpPromoNames(items).join(' + ')) + '</div>' : '') +
 secs.join('') +
 '<div style="background:#000;color:#fff;margin-top:12px;padding:6px 8px;font-size:15px;font-weight:900;display:flex;justify-content:space-between;-webkit-print-color-adjust:exact;print-color-adjust:exact"><span>TOTALE PRODOTTI</span><span style="font-size:20px">' + total + '</span></div>' +
 '<div style="text-align:center;font-size:10px;margin-top:4px">Stampato ' + nowTxt + '</div>';

 var printWin = window.open('', '_blank', 'width=400,height=600');
 if(!printWin) return;
 printWin.document.write(
 '<html><head><meta charset="utf-8"><title>Ordine #' + E(ord.id) + '</title><style>' +
 'body{font-family:Arial,Helvetica,sans-serif;padding:6px;color:#000;width:80mm;margin:0 auto}' +
 '*{-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
 '@page{size:80mm auto;margin:0}</style></head>' +
 '<body onload="window.print();">' + ticketsHtml + '</body></html>');
 printWin.document.close();
 };

 /* ===== STAMPA AUTO: ricevuta principale + comanda cucina nello stesso lavoro di stampa =====
 Stesso percorso della stampa manuale (showDetails + printReceiptWindow '80mm'):
 pagina 1 = ricevuta, pagina 2 (page-break) = comanda cucina, solo se ci sono prodotti per la cucina.
 Coda: un ordine alla volta, così due ordini ravvicinati non si sovrascrivono. */
 window.bpAutoPrintOrder = (function(){
 var queue = [], busy = false;
 function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
 async function loadItems(o){
 for(var a = 0; a < 7; a++){ /* le righe ordine arrivano con una seconda query */
 var items = (typeof itemsByOrder !== 'undefined' && itemsByOrder.get(o.id)) || [];
 if(!items.length){
 try{
 var r = await sb.from('order_items').select('*').eq('order_id', o.id);
 if(r && r.data && r.data.length){ itemsByOrder.set(o.id, r.data); items = r.data; }
 }catch(e){}
 }
 if(items.some(function(i){ return !bpIsSvc(i.product_name); })) return items;
 await wait(1500);
 }
 return [];
 }
 async function run(o){
 var items = await loadItems(o);
 if(!items.length) return;
 /* v47: stampa diretta ESC/POS: nessun rendering a video, solo byte alla stampante (leggero) */
 if(window.bpDirectPrint && window.bpDirectPrint.active && window.bpDirectPrint.active()){
 try{
 await window.bpDirectPrint.printOrder(o, items);
 await wait(1200);
 try{ window.__bpPrinting = false; }catch(e){}
 return;
 }catch(e){ console.warn('[bp] auto-print diretta, uso il metodo normale', e); }
 }
 await showDetails(o, true); /* costruisce ricevuta + (se serve) comanda cucina */
 currentPrintedOrder = null; /* stampa auto: NON cambia lo stato dell'ordine (come prima) */
 await wait(350);
 /* v42: con RawBT l'intent porta via la pagina, quindi l'afterprint non arriva mai.
 Timeout corto + risoluzione anche al hidden, cosi' la coda non si blocca. */
 var done = new Promise(function(res){
 var t = setTimeout(res, 6000);
 window.addEventListener('afterprint', function h(){ window.removeEventListener('afterprint', h); clearTimeout(t); res(); });
 });
 printReceiptWindow('80mm');
 await done;
 try{ window.__bpPrinting = false; }catch(e){}
 try{ closeDetailsModal(); }catch(e){}
 await wait(800);
 }
 async function pump(){
 if(busy) return; busy = true;
 while(queue.length){
 var o = queue.shift();
 try{ await run(o); }catch(e){ console.warn('[bp] auto-print', e); }
 }
 busy = false;
 }
 return function(o){ if(!o) return; queue.push(o); pump(); };
 })();

 // 3. Rileva SOLO ordini davvero nuovi (per id, non per lunghezza lista) e stampa
 var knownIds = null, lastRef = null, lastLen = -1;
 var BOOT_TS = Date.now(); /* v123: la stampa/comanda automatica vale SOLO per ordini creati dopo l'apertura della pagina: niente comande all'avvio o al ricaricamento */
 setInterval(function(){
 try {
 /* v42: non controllare nuovi ordini mentre la pagina e' nascosta (stampa RawBT in corso):
 evita di accodare ordini che non verranno mai stampati. */
 if(document.hidden) return;
 var list = (typeof orders !== 'undefined' && Array.isArray(orders)) ? orders : [];
 if(!list.length) return;
 if(list === lastRef && list.length === lastLen) return; // nessun cambiamento: niente lavoro
 lastRef = list; lastLen = list.length;
 if(knownIds === null){ knownIds = new Set(list.map(function(o){ return o.id; })); return; }
 var fresh = list.filter(function(o){ return !knownIds.has(o.id); });
 fresh.forEach(function(o){ knownIds.add(o.id); });
 if(localStorage.getItem('bp_auto_print') !== '1') return;
 fresh.forEach(function(o){
 var age = o.created_at ? (Date.now() - new Date(o.created_at).getTime()) : 0;
 if(age > 10 * 60 * 1000) return; // ignora ordini vecchi comparsi cambiando filtro/data
 if(o.created_at && new Date(o.created_at).getTime() < BOOT_TS - 3000) return; // v123: creato prima dell'apertura della pagina → non stampare/aprire
 window.bpAutoPrintOrder(o); /* ricevuta + comanda cucina insieme */
 });
 } catch(e){ console.warn('[bp] auto-print', e); }
 }, 4000);
})();

 // التحديث السريع والآمن لترقية السيستم

 // (rimosso v33) patch QR v32 duplicata, con QR disegnato a mano non leggibile

 

/* --- script --- */

/* ===== VOICE LANGUAGE (IT / AR) + ARABIC ORDER PARSER ===== */
function bpVoiceLang(){ return "it-IT"; }
function bpVoiceToggle(){ bpVoicePills(); }
function bpVoicePills(){ var t = "🎤 Italiano"; document.querySelectorAll(".bp-vl").forEach(function(b){ b.textContent = t; }); }
/* v95-fix1: parole del "contorno" dell'ordine (tipo, pagamento, orario, piattaforme...) non sono MAI prodotti né ingredienti.
   Senza questo, lo scheletro fonetico di "sporto" coincide con "Sprite", "per le sei" diventava 6 pizze, ecc. */
var BP_ORDER_STOP = (function(){ var o = {}; ("possibile presto prima adesso da per con alle ore tra entro subito asporto sporto sporta porto consegna domicilio ritiro tavolo tavola paga pagare pagato pagata prepagato prepagata gia già carta carte contanti contante pos poss bancomat app numero telefono tel cell cellulare cliente clienti via viale piazza piazzale corso largo vico strada totale sconto euro eur glovo deliveroo justeat just eat delivero deliverò minuti minuto mezza mezzo quarto normale ok ordine ordina ordinare vorrei prendo dammi").split(" ").forEach(function(w){ if(w) o[w] = 1; }); return o; })();
var BP_SIZE_WORD = {"piccola":1,"piccolo":1,"lattina":1,"lattine":1,"bottiglia":1,"bottiglietta":1,"poco":1,"poca":1,"pochi":1,"poche":1,"molto":1,"molta":1,"tanto":1,"tanta":1,"meno":1,"doppio":1,"doppia":1,"extra":1}; /* v96: poco/molto/doppio = modificatori, mai prodotti */
var AR_RX = /[\u0600-\u06FF]/;
var AR_NUM = {"una":1,"un":1,"uno":1,"اونو":1,"اونا":1,"اون":1,"اينو":1,"صفر":0,"واحد":1,"واحده":1,"اتنين":2,"اثنين":2,"تنين":2,"اثنان":2,"تلاته":3,"ثلاثه":3,"تلات":3,"ثلاث":3,"اربعه":4,"اربع":4,"خمسه":5,"خمس":5,"سته":6,"ست":6,"سبعه":7,"سبع":7,"تمانيه":8,"ثمانيه":8,"تمان":8,"ثمان":8,"تسعه":9,"تسع":9,"عشره":10,"عشر":10};
var AR_ALIAS = {"مياه":"acqua","ماء":"acqua","مايه":"acqua","ميه":"acqua","مويه":"acqua","كولا":"coca cola","كوكا":"coca cola","بيره":"birra","عصير":"succo","بطاطس":"patatine","بطاطا":"patatine","سلطه":"insalata","برجر":"hamburger","همبرجر":"hamburger","كباب":"kebab","كيباب":"kebab","شاورما":"kebab","مشروم":"funghi","فطر":"funghi","زيتون":"olive","بصل":"cipolla","فلفل":"peperoni","لحمه":"carne","لحم":"carne","دجاج":"pollo","فراخ":"pollo","تونه":"tonno","جمبري":"gamberi","بيض":"uovo","سلامي":"salame","نقانق":"wurstel","ذره":"mais","اناناس":"ananas","طماطم":"pomodoro","صلصه":"salsa","مايونيز":"maionese","كاتشب":"ketchup","جبنه":"formaggio","جبن":"formaggio","مقدد":"bacon","ثوم":"aglio","سمك":"pesce","خس":"lattuga","حار":"piccante"};
var AR_GENERIC = {"بيتزا":1,"بانيني":1,"ساندوتش":1,"سندوتش":1,"بياديني":1,"بيادينا":1,"طلب":1,"عايز":1,"عاوز":1,"اديني":1,"هات":1,"لو":1,"سمحت":1,"من":1,"في":1,"ب":1};
var AR_IT_NUM = {"due":2,"tre":3,"quattro":4,"cinque":5,"sei":6,"sette":7,"otto":8,"nove":9,"dieci":10,"undici":11,"dodici":12};
var AR_IT_AR = {"دو":"due","دوي":"due","دووي":"due","تري":"tre","تره":"tre","تراي":"tre","كواترو":"quattro","كوارترو":"quattro","كواتر":"quattro","تشينكوي":"cinque","تشنكوي":"cinque","تشينكوه":"cinque","سيتي":"sette","سيتيه":"sette","اوتو":"otto","نوفي":"nove","ديتشي":"dieci","دييتشي":"dieci"};
(function(){ for(var k in AR_IT_AR) AR_IT_NUM[k] = AR_IT_NUM[AR_IT_AR[k]]; })();
var AR_GEN_MAP = {"بيتزا":"pizz","بيتزه":"pizz","بانيني":"panin","بانينو":"panin","ساندوتش":"panin","سندوتش":"panin","بياديني":"piadin","بيادينا":"piadin","بيدينا":"piadin","بيديني":"piadin","بيدينه":"piadin","بيادينه":"piadin","بنينو":"panin","بانينه":"panin"}, AR_HINT = null;
var AR_LAT_GEN = {"pizza":"pizz","pizze":"pizz","pizzetta":"pizz","panino":"panin","panini":"panin","piadina":"piadin","piadine":"piadin","bibita":"bibit","bibite":"bibit","bevanda":"bibit","bevande":"bibit"}; /* b38.10: anche bibita/bibite */
var AR_IT_GEN = {"pizza":1,"pizze":1,"pizzetta":1,"panino":1,"panini":1,"piadina":1,"piadine":1,"bibita":1,"bibite":1,"bevanda":1,"bevande":1};
var AR_SOLO = {"solo":1,"soltanto":1,"بس":1,"فقط":1};
var AR_SENZA = {"بدون":1,"سنسا":1,"سينسا":1,"سنزا":1,"سينزا":1,"senza":1}, AR_EXTRA = {"كون":1,"بيو":1,"piu":1,"più":1,"زياده":1,"زود":1,"زوده":1,"اضافه":1,"ضيف":1,"مع":1}, AR_MAXI = {"ماكسي":1,"كبيره":1,"كبير":1,"ميجا":1,"جامبو":1}, AR_NORM = {"عادي":1,"عاديه":1,"صغيره":1,"صغير":1,"نورمال":1,"وسط":1};
var AR_BABY = {"baby":1,"bebe":1,"bebè":1,"بيبي":1,"بيبى":1,"بيبيه":1,"بيبه":1,"بابي":1};
function arNorm(s){
 return String(s == null ? "" : s).toLowerCase().replace(/[٠-٩]/g, function(d){ return d.charCodeAt(0) - 1632; }).replace(/[۰-۹]/g, function(d){ return d.charCodeAt(0) - 1776; })
 .replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
 .replace(/من غير|من دون|مفيش|بلا /g, "بدون ").replace(/[،,;.؟?!]/g, " ").replace(/\s+/g, " ").trim();
}
function bpArDigits(t){ return arNorm(t).split(" ").map(function(w){ return AR_NUM[w] != null ? String(AR_NUM[w]) : w; }).join(" "); }
function arTok(text){
 var out = [];
 arNorm(text).split(" ").forEach(function(w){
 if(!w) return;
 if(w.charAt(0) === "و" && w.length > 3 && AR_NUM[w] == null && !AR_ALIAS[w] && !AR_SENZA[w] && !AR_EXTRA[w] && !AR_MAXI[w] && !AR_NORM[w]){ out.push("و"); w = w.slice(1); }
 out.push(w);
 });
 return out;
}
var LAT_MAP = {b:"b",p:"b",c:"k",k:"k",q:"k",d:"d",f:"f",v:"f",g:"g",j:"g",l:"l",m:"m",n:"n",r:"r",s:"s",z:"s",t:"t"};
var AR_MAP = {"ب":"b","پ":"b","ت":"t","ط":"t","ث":"s","س":"s","ص":"s","ز":"s","ذ":"s","ظ":"s","ش":"s","ج":"g","خ":"k","غ":"k","ق":"k","ك":"k","گ":"k","د":"d","ض":"d","ر":"r","ف":"f","ڤ":"f","ل":"l","م":"m","ن":"n"};
function skCollapse(a){ var o = ""; for(var i = 0; i < a.length; i++){ if(a[i] && o.charAt(o.length - 1) !== a[i]) o += a[i]; } return o; }
function latSkel(s){
 s = ingNorm(s).replace(/[^a-z]/g, "").replace(/ch|gh|ph|qu|sc(?=[ei])/g, function(m){ return {ch:"k",gh:"g",ph:"f",qu:"k",sc:"s"}[m]; }).replace(/x/g, "ks");
 var o = []; for(var i = 0; i < s.length; i++) o.push(LAT_MAP[s[i]] || ""); return skCollapse(o);
}
function arSenzaSk(w){ if(!AR_RX.test(w)) return latSkel(w); var o = []; for(var i = 0; i < w.length; i++) o.push(AR_MAP[w[i]] || ""); return skCollapse(o); }
function arIsSenza(w){ return !!AR_SENZA[w] || (w.length >= 3 && arSenzaSk(w) === "sns"); } /* tutte le varianti: senza, sensa, \u0633\u0646\u0633\u0647 \u0633\u064a\u0646\u0633\u0647 \u0633\u0646\u0632\u0647 ecc. */
function tokSkel(w){
 if(w === "و" || AR_NUM[w] != null || /^\d+$/.test(w) || arIsSenza(w) || AR_EXTRA[w] || AR_MAXI[w] || AR_BABY[w] || AR_NORM[w] || AR_GENERIC[w] || AR_SOLO[w] || BP_ORDER_STOP[w]) return "";
 if(AR_ALIAS[w]) return latSkel(AR_ALIAS[w]);
 if(!AR_RX.test(w)) return latSkel(w);
 if(w.length > 4 && w.indexOf("ال") === 0) w = w.slice(2);
 var o = []; for(var i = 0; i < w.length; i++) o.push(AR_MAP[w[i]] || ""); return skCollapse(o);
}
function lev(a, b){
 var m = a.length, n = b.length, d = [], i, j; for(i = 0; i <= m; i++){ d[i] = [i]; } for(j = 1; j <= n; j++) d[0][j] = j;
 for(i = 1; i <= m; i++) for(j = 1; j <= n; j++) d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
 return d[m][n];
}
function skOk(a, b){ if(!a || !b) return false; var m = Math.max(a.length, b.length), d = lev(a, b); if(m <= 3) return d === 0 || (m === 3 && d === 1 && a[0] === b[0] && Math.min(a.length, b.length) === 3); return d <= (m <= 6 ? 1 : 2); }
function arKeys(text, minWord){ var ks = [latSkel(text)]; var __pm = String(text).match(/^(.+?)\s*\((.*)\)\s*$/); if(__pm){ var __bk = latSkel(__pm[1]); if(__bk && ks.indexOf(__bk) < 0) ks.push(__bk); if(/\S\s+\S/.test(__pm[2].trim())){ var __ik = latSkel(__pm[2]); if(__ik && ks.indexOf(__ik) < 0) ks.push(__ik); } } ingNorm(text).split(" ").forEach(function(w){ var k = latSkel(w); if(k.length >= (minWord || 3) && ks.indexOf(k) < 0) ks.push(k); }); if(/\bke[bp]ab\b/.test(ingNorm(text)) && ks.indexOf("kb") < 0) ks.push("kb"); return ks.filter(Boolean); }
function arWin(toks, i, maxLen){ var res = []; for(var len = maxLen; len >= 1; len--){ if(i + len > toks.length) continue; var sk = toks.slice(i, i + len).map(tokSkel); if(sk.some(function(x){ return !x; })) continue; res.push({len: len, s: sk.join("")}); } return res; }
function bpTyStem(s){ var m = /(calzon|panin|piadin|pizz)/.exec(s); return m ? m[1] : ""; }
/* v-fix: tipo detto (panino/piadina/pizza/calzone) contro tipo del prodotto; calzone solo se detto; a parita' vince il nome piu' corto (mai "il primo del menu") */
function bpTyAdj(p, w, i, toks){
 var spk = "", calz = false;
 for(var k = 0; k < w.len; k++){ var t = toks[i + k]; if(AR_GEN_MAP[t]) spk = AR_GEN_MAP[t]; else if(AR_LAT_GEN[t]) spk = AR_LAT_GEN[t]; if(tokSkel(t) === "klsn") calz = true; }
 var __ex = !!(spk || calz);
 if(!spk && !calz && AR_HINT) spk = AR_HINT;
 if(calz) spk = "calzon";
 var nm = ingNorm(p.name), ps = bpTyStem(nm), adj = 0;
 if(__ex && ps && ps !== spk) return -1000; /* "menu panino kebab" non puo' essere "Menu Piadina Kebab" (scheletri simili) */
 if(ps === "calzon" && spk !== "calzon") adj -= (spk ? 30 : 4);
 else if(spk && ps && ps !== spk) adj -= 12;
 return adj - nm.length * 0.01;
}
/* b38.517: كلمة هي بالحرف مكوّن معروف (brie, rucola, ricotta, integrale) ما تتلزقش في صنف تاني مالوش دعوة بيها.
   قبلها كانت المقارنة بالصوت بس: «gamberetti brie» = Gamberetti والـbrie تضيع، «tonno brie» = Chicken Tender، «brie» = Birra، «integrale» = Acqua Naturale. */
var __bpIX = null, __bpIXm = 0, __bpIY = {}, __bpNW = null;
function bpIngWord(w){
 var M = Date.now(); if(!__bpIX || M - __bpIXm > 5000 || M < __bpIXm){ __bpIX = {}; __bpIY = {uov: 1}; __bpNW = new Map(); __bpIXm = M; /* بتتجدد كل 5 ثواني مش مع كل كلمة */ try{ getAllKnownIngredients().forEach(function(g){ var k = ingNorm(g); k.split(/[^a-z]+/).forEach(function(x){ if(x.length >= 4) __bpIY[bpWStem(x)] = 1; }); if(k.length >= 4 && /^[a-z]+$/.test(k)) __bpIX[bpWStem(k)] = g; }); __bpIX.uov = __bpIX.uov || "Uova"; }catch(e){ bpWarn(e); } }
 w = String(w || ""); return /^[a-zàèéìòù]{4,}$/.test(w) && !BP_SIZE_WORD[w] && !BP_ORDER_STOP[w] ? (__bpIX[bpWStem(ingNorm(w))] || null) : null;
}
function bpIngClash(toks, i, len, p){
 for(var k = 0; k < len; k++){ var w = toks[i + k]; if(!bpIngWord(w)) continue; var nw = __bpNW.get(p); if(!nw){ nw = {}; ingNorm(p.name + " " + (p.description || "")).split(/[^a-z]+/).forEach(function(x){ if(x) nw[bpWStem(x)] = 1; }); __bpNW.set(p, nw); } if(!nw[bpWStem(ingNorm(w))] && !(w.length > 6 && Object.keys(nw).some(function(x){ return x.slice(0, 7) === ingNorm(w).slice(0, 7); }))) return true; }
 return false;
}
/* b38.330: «acqua naturale/frizzante» senza formato = 0.5L (prima prendeva la 1.5L, la prima nel menu); con 1.5 / litro / grande resta la grande */
function bpWaterPick(best, toks, i){
 if(!best || !best.p) return best;
 var rx05 = /(^|\D)0[.,]?5\s*l/, nm = String(best.p.name || "").toLowerCase();
 if(!/^acqua/.test(nm) || rx05.test(nm)) return best;
 var said = (toks || []).slice(i, i + (best.len || 1) + 3);
 if(!said.some(function(w){ return /^(mezzo|mezza|mezz['’]?|piccola|piccolo|bottiglietta)$/.test(String(w)); })) /* b38.517: «mezzo litro» = 0.5L */
 if(said.some(function(w){ return /^(1|1[.,]5|uno|litro|litri|grande|maxi|grossa|1,5l|1\.5l|لتر)$/.test(String(w)); })) return best;
 var strip = function(x){ return String(x || "").toLowerCase().replace(/\d+[.,]?\d*\s*l\b/g, "").replace(/\s+/g, " ").trim(); }, base = strip(nm);
 var alt = null; getActiveMenu().forEach(function(q){ if(!alt && q !== best.p && rx05.test(String(q.name || "").toLowerCase()) && strip(q.name) === base) alt = q; });
 return alt ? {p: alt, len: best.len, sc: best.sc} : best;
}
function arFindProduct(toks, i){
 var best = null, menuSaid = toks.some(function(w){ return window.bpMenuWordRx.test(w); });
 arWin(toks, i, 6).forEach(function(w){ if(w.len === 1 && BP_SIZE_WORD[toks[i]]) return; if(w.len > 1 && window.bpMenuWordRx.test(toks[i + w.len - 1])) return; /* "menu" in coda appartiene all'articolo dopo */ /* v53: finestra fino a 6 parole, cosi' una pizza dedicata a nome lungo vince sulla pizza base + modifiche */
 getActiveMenu().forEach(function(p){ if(bpIngClash(toks, i, w.len, p)) return; var lt = toks[i + w.len - 1]; if(w.len > 1){ for(var __k = 0; __k < w.len; __k++){ var __t = toks[i + __k]; if(BP_SIZE_WORD[__t] && (__k === 0 || ingNorm(p.name).indexOf(__t) < 0)) return; } } /* v95-fix1: piccola/lattina = modificatore, non parte del nome */ if(w.len > 1 && AR_IT_NUM[lt] != null && ingNorm(p.name).split(" ").indexOf(AR_IT_AR[lt] || lt) < 0) return; if(w.len > 1){ for(var __n = 1; __n < w.len; __n++){ var __tn = toks[i + __n]; if((AR_IT_NUM[__tn] != null || AR_NUM[__tn] != null) && ingNorm(p.name).split(" ").indexOf(AR_IT_AR[__tn] || __tn) < 0) return; } } /* b38.10: «margherita due coca»: il numero in mezzo apre un altro articolo */ var __adj = bpTyAdj(p, w, i, toks); if(__adj <= -500) return; arKeys(p.name).forEach(function(k){ if(skOk(w.s, k)){ var sc = w.len * 10 + k.length - lev(w.s, k) + __adj + ((AR_HINT && (menuSaid || !/^menu\b/.test(ingNorm(p.name)))) ? (ingNorm(p.name).indexOf(AR_HINT) >= 0 ? 15 : (ingNorm(p.category || "").indexOf(AR_HINT) >= 0 ? 6 : 0)) : 0) - (!menuSaid && /^menu\b/.test(ingNorm(p.name)) ? 6 : 0) ; if(!best || sc > best.sc) best = {p: p, len: w.len, sc: sc}; } }); });
 });
 try{ var __dp = bpDirectProduct(toks, i); if(__dp && (!best || (__dp.full && __dp.len >= best.len && __dp.p !== best.p))) best = __dp; }catch(e){ bpWarn(e); } /* b38.10: nome detto per intero (coca, coca zero, coche) batte lo scheletro fonetico approssimato */
 try{ best = bpWaterPick(best, toks, i); }catch(e){ bpWarn(e); }
 return best;
}
/* b38.10: prodotto del menu con esattamente gli ingredienti di p + aggiunte (stessa categoria). Origano/olio/peperoncino (gratis) non contano;
   patate = patatine, uovo = uova, prosciutto cotto = prosciutto. Maxi solo se il prodotto ha il prezzo Maxi. Nessun match = null (restano le aggiunte). */
window.bpMenuComposeEx = function(p, add, size){
 /* b38.11: oltre al match esatto (b38.10) anche il piu' vicino, se hai detto almeno 2 aggiunte:
    - tutte le aggiunte dette devono esserci nel prodotto del menu ("verdure"/"verdure grigliate" nel menu copre zucchine, melanzane, peperoni);
    - la base del prodotto detto deve esserci tutta (origano, olio, peperoncino, basilico non contano) e al massimo 1 ingrediente in piu' nel menu, che va «senza»;
    - il prezzo del menu non supera prodotto + 2 € per aggiunta. Vince il piu' vicino, poi il meno caro. */
 var FREE = {}, VEG = {zucchin: 1, melanzan: 1, peperon: 1}; /* "verdure (grigliate)" nel menu = zucchine/melanzane/peperoni */
 var canon = function(x){ var k = ingNorm(x).replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim(); if(/^patat/.test(k)) return "patat"; if(/^uov[ao]$/.test(k)) return "uov"; if(k === "prosciutto cotto" || k === "cotto" || k === "prosciutto") return "prosciutt"; if(/^melanzan/.test(k)) return "melanzan"; if(/^peperon[ie]$/.test(k)) return "peperon"; if(/^pomodorin/.test(k)) return "pomodorin"; if(/^verdur/.test(k)) return "verdur"; if(/^zucchin/.test(k)) return "zucchin"; if(/^fungh/.test(k) && k.indexOf("porcin") < 0) return "fungh"; if(/^carciof/.test(k)) return "carciof"; if(/^cipoll/.test(k)) return "cipoll"; if(/^oliv[ae]$/.test(k)) return "oliv"; return k.split(" ").map(function(w){ return w.length > 4 ? w.replace(/[aeio]$/, "") : w; }).join(" "); };
 ["origano", "olio", "peperoncino", "basilico", "sale", "pepe"].forEach(function(w){ FREE[canon(w)] = 1; }); /* gratis: non contano (b38.11: confronto sulla forma normalizzata) */
 var setOf = function(list){ var o = {}; list.forEach(function(x){ var k = canon(x); if(k && !FREE[k]) o[k] = x; }); return o; };
 var base = setOf(parseIngredients(p.description || "")), want = {}, adds = {}, n = 0, k;
 if(!Object.keys(base).length) return null;
 for(k in base) want[k] = 1;
 var plus = 0; (add || []).forEach(function(a){ var c = canon(a); if(c && !FREE[c] && !want[c]){ want[c] = 1; adds[c] = 1; plus++; } });
 if(!plus) return null;
 for(k in want) n++;
 var price = function(q){ return Number(size === "Maxi" ? q.price_maxi : q.price_normal) || 0; };
 var cat = String(p.category || ""), best = null, cap = price(p) + 2 * plus + 0.001;
 getActiveMenu().forEach(function(q){
  if(q === p || String(q.category || "") !== cat || /^\s*men[uù]\b/i.test(q.name)) return;
  if(size === "Maxi" && !(Number(q.price_maxi) > 0)) return;
  var qs = setOf(parseIngredients(q.description || "")), x, m = 0, exact = true;
  for(x in qs){ m++; if(!want[x]) exact = false; }
  if(exact && m === n){ var e = {p: q, rem: [], fuzzy: false, d: -1}; if(!best || best.d > -1 || String(q.name).length < String(best.p.name).length) best = e; return; }
  if(plus < 2 || (best && best.d === -1)) return;
  var veg = !!qs.verdur, nveg = 0, lost = 0, extra = [];
  for(x in adds){ if(qs[x]) continue; if(veg && VEG[x]){ nveg++; continue; } return; } /* ogni aggiunta detta deve esserci */
  if(veg && !qs.zucchin && !qs.melanzan && !qs.peperon && nveg < 2) return;        /* «verdure» solo con almeno 2 verdure dette */
  for(x in base){ if(!qs[x]) lost++; }                                 /* la base del prodotto detto deve esserci tutta (gratis esclusi) */
  for(x in qs){ if(!want[x] && !(x === "verdur" && veg)) extra.push(qs[x]); } /* ingredienti del menu non detti: max 1, va «senza» */
  if(lost > 0 || extra.length > 1 || price(q) > cap) return;
  var d = lost + extra.length;
  if(!best || d < best.d || (d === best.d && price(q) < price(best.p))) best = {p: q, rem: extra, fuzzy: true, d: d};
 });
 return best;
};
window.bpMenuCompose = function(p, add, size){ var r = window.bpMenuComposeEx(p, add, size); return r ? r.p : null; };
/* b38.10: match per parole intere del nome (singolare/plurale: coca/coche, pizza/pizze), quando lo scheletro fonetico non basta.
   Parole del nome che sono numeri o misure (33, cl, 0,5, l) non contano; vince chi copre piu' parole, poi la categoria detta (AR_HINT), poi il nome piu' corto. */
function bpWStem(w){ return String(w || "").replace(/h?[aeiou]$/, ""); }
function bpDirectProduct(toks, i){
 var t0 = toks[i]; if(!t0 || AR_RX.test(t0) || t0.length < 3 || AR_NUM[t0] != null || AR_IT_NUM[t0] != null || BP_ORDER_STOP[t0] || AR_IT_GEN[t0] || BP_SIZE_WORD[t0]) return null;
 var best = null;
 getActiveMenu().forEach(function(p){
  var nw = ingNorm(p.name).split(/[^a-z0-9]+/).filter(function(x){ return x && !/^\d/.test(x) && !/^(cl|ml|l|lt|e|ed)$/.test(x); });
  if(!nw.length || nw[0].length < 3) return;
  var k = 0; while(k < nw.length && i + k < toks.length && (toks[i + k] === nw[k] || (nw[k].length >= 4 && bpWStem(toks[i + k]) === bpWStem(nw[k])))) k++;
  if(!k) return;
  var sc = k * 10 - (nw.length - k) * 0.5 - ingNorm(p.name).length * 0.01 + (AR_HINT && (ingNorm(p.name).indexOf(AR_HINT) >= 0 || ingNorm(p.category || "").indexOf(AR_HINT) >= 0) ? 5 : 0) - (/^menu\b/.test(ingNorm(p.name)) ? 6 : 0);
  if(!best || sc > best.sc) best = {p: p, len: k, sc: sc, full: k === nw.length};
 });
 return best;
}
/* abbreviazioni nel menu: "Pom" = Pomodoro. Se lo scheletro del nome nel menu è l'inizio di quello detto a voce, è un match */
function arAbbr(s, k){ return !!s && !!k && k.length >= 2 && k.length < s.length && k.length >= s.length * 0.4 && s.indexOf(k) === 0; }
function arFindIng(toks, i, pool, strict){
 var best = null;
 /* b38.547: كلمة معروفة إنها مكوّن ما تتقراش مكوّن تاني شبهها («senza peperoni» كانت بتشيل Funghi porcini) */
 var kw = bpIngWord(toks[i]) ? bpWStem(ingNorm(toks[i])) : ''; if(kw) pool = pool.filter(function(g){ var n = ingNorm(g), ws = n.split(/[^a-z]+/).map(bpWStem); if(ws.indexOf(kw) >= 0) return true; var sk = tokSkel(toks[i]); return !ws.some(function(x){ return __bpIY[x]; }) || arKeys(g, 2).indexOf(sk) >= 0; });
 arWin(toks, i, 2).forEach(function(w){ if(w.len === 1 && BP_SIZE_WORD[toks[i]]) return;
 pool.forEach(function(ing){ arKeys(ing, 2).forEach(function(k){ var ab = arAbbr(w.s, k); if((strict && Math.max(w.s.length, k.length) <= 3 ? w.s === k : skOk(w.s, k)) || ab){ var sc = w.len * 10 + k.length - (ab ? 3 : lev(w.s, k)); if(!best || sc > best.sc) best = {ing: ing, len: w.len, sc: sc}; } }); });
 });
 /* b38.517: «uovo salame»، «brie rucola» = مكوّنين ورا بعض، مش واحد بياكل التاني */
 if(best && best.len === 2 && bpIngWord(toks[i])){ var bw = ingNorm(best.ing).split(" ").map(bpWStem), t2 = bpWStem(ingNorm(toks[i + 1] || "")); if(!(bw.indexOf(bpWStem(ingNorm(toks[i]))) >= 0 && bw.indexOf(t2) >= 0) && __bpIY[t2]){ var one = arFindIng([toks[i]], 0, pool, strict); if(one) best = one; } }
 return best;
}
function arMatchProduct(p, q){
 var toks = arTok(q), sk = toks.map(tokSkel).filter(Boolean); if(!sk.length) return true;
 var keys = arKeys(p.name).concat(parseIngredients(p.description).reduce(function(a, g){ return a.concat(arKeys(g, 2)); }, []));
 return sk.every(function(s){ return keys.some(function(k){ return skOk(s, k) || (s.length >= 3 && k.indexOf(s) === 0); }); });
}
function arMatchIng(ing, q){ var sk = arTok(q).map(tokSkel).filter(Boolean); if(!sk.length) return true; var ks = arKeys(ing, 2); return sk.every(function(s){ return ks.some(function(k){ return skOk(s, k) || arAbbr(s, k) || (s.length >= 3 && k.indexOf(s) === 0); }); }); }
function ssIngQMatch(ing, q){ if(!q) return true; return ingNorm(ing).indexOf(ingNorm(q)) >= 0 || arMatchIng(ing, q); }
function ssUniqNorm(a){ var seen = {}, o = []; (a || []).forEach(function(x){ var k = ingNorm(x); if(k && !seen[k]){ seen[k] = 1; o.push(x); } }); return o; }
var __famW = ["famiglia","famiglie","family","فاميلي","فاميليا","فاميلى","فاميليه","فاميلية"]; try{ __famW.forEach(function(w){ AR_MAXI[w] = 1; }); }catch(e){}
/* v-mic2: Baby = stesso prezzo/ingredienti del Normale, riga separata con nota "Baby" (mostrata come (baby)) */
function bpSsAddItem(it){
 if(!it.baby){ ssCartAdd(it.p, it.size, it.qty, it.rem, it.add, it.menu); return; }
 var before = new Map(); cart.forEach(function(v, k){ before.set(k, v.qty); });
 ssCartAdd(it.p, "Normale", it.qty, it.rem, it.add, false);
 var key = null; cart.forEach(function(v, k){ if(key === null && (!before.has(k) || v.qty > before.get(k))) key = k; });
 if(key === null) return;
 var it0 = cart.get(key), bk = key + "~baby", ex = cart.get(bk), moved = Math.min(it.qty, it0.qty);
 if(ex) ex.qty += moved; else { var c = JSON.parse(JSON.stringify(it0)); c.qty = moved; c.size = "Baby"; c.itemNote = ""; cart.set(bk, c); }
 if(moved >= it0.qty) cart.delete(key); else it0.qty -= moved;
}
/* b38.75: se Senza/Extra rendono la pizza IDENTICA (stessi ingredienti) a un'altra pizza a listino -> usa quella pizza e il suo prezzo, senza extra (Prosciutto + Wurstel = Miami Beach) */
window.bpRecipeSwap = function(p, size, rem, add){
 try{
  if(!p || !((rem && rem.length) || (add && add.length))) return null;
  var isPz = function(x){ try{ return window.arIsPizza ? !!window.arIsPizza(x) : getProductKind(x) === 'pizza'; }catch(e){ return /pizz/i.test(String((x && x.category) || '')); } };
  var skip = function(x){ return /calzon|focacc|^men[uù]\b/i.test(String(x.category || '') + ' ' + String(x.name || '')); };
  if(skip(p) || !isPz(p)) return null;
  /* b38.79: forma canonica come nel listino reale (Pom/mozz = Pomodoro/Mozzarella, prosciutto cotto = prosciutto, würstel = wurstel; origano/olio/basilico... non contano) */
  var FREE = {origano: 1, olio: 1, peperoncino: 1, basilico: 1, sale: 1, pepe: 1};
  var canon = function(x){
   var k = ingNorm(x).replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
   if(/^pom(odoro)?$|^salsa di pomodoro$|^passata$/.test(k)) return 'pomodoro';
   if(/^mozz(arella)?$|^fior ?di ?latte$/.test(k)) return 'mozzarella';
   if(/^prosciutto( cotto)?$|^cotto$/.test(k)) return 'prosciutto';
   if(/^w[uü]rstel$|^wurstel$|^wuerstel$/.test(k)) return 'wurstel';
   if(/^patat/.test(k)) return 'patatine';
   if(/^funghi$|^fungo$|^champignon$/.test(k)) return 'funghi';
   if(/^peperon[ie]$/.test(k)) return 'peperoni';
   if(/^melanzan[ae]$/.test(k)) return 'melanzane';
   if(/^olive( nere| verdi)?$/.test(k)) return 'olive';
   if(/^uov[ao]$/.test(k)) return 'uova';
   return k;
  };
  var setOf = function(list){ var o = {}; (list || []).forEach(function(x){ var c = canon(x); if(c && !FREE[c]) o[c] = 1; }); return o; };
  var set = setOf(parseIngredients(p.description));
  (rem || []).forEach(function(x){ delete set[canon(x)]; });
  (add || []).forEach(function(x){ var c = canon(x); if(c && !FREE[c]) set[c] = 1; });
  var want = Object.keys(set).sort().join('|'), maxi = (size === 'Maxi'), hit = null;
  if(!want) return null;
  (getActiveMenu() || []).forEach(function(q){
   if(hit || !q || String(q.id) === String(p.id) || skip(q) || !isPz(q)) return;
   if(maxi && !(q.price_maxi != null && Number(q.price_maxi) > 0)) return;
   var qs = Object.keys(setOf(parseIngredients(q.description))).sort().join('|');
   if(qs && qs === want) hit = q;
  });
  return hit;
 }catch(e){ return null; }
};
/* b38.493 · القاعدة الواحدة: بيتزا + زيادات = أقرب بيتزا في المنيو + الباقي (Prosciutto + Funghi + Brie = Regina + Brie). بتمشي على السلة والصوت والذكاء والمكالمات (155 على السلة كلها)، ونفسها في order.html (recipeSwap): أي تعديل هنا يتعمل هناك.
   ما بتضيّعش حاجة: الملاحظات والدوبل و«senza» اللي لسه ليها معنى بيفضلوا، ومكوّن أساسي ما بيتحوّلش لزيادة مدفوعة. */
window.bpRecipeFit = function(p, size, rem, add){
 try{
  if(!p || !((rem && rem.length) || (add && add.length))) return null;
  var isPz = function(x){ try{ return window.arIsPizza ? !!window.arIsPizza(x) : getProductKind(x) === 'pizza'; }catch(e){ return /pizz/i.test(String((x && x.category) || '')); } };
  var skip = function(x){ return /calzon|focacc|^men[uù]\b/i.test(String(x.category || '') + ' ' + String(x.name || '')); };
  if(skip(p) || !isPz(p)) return null;
  /* b38.79: forma canonica come nel listino reale (Pom/mozz = Pomodoro/Mozzarella, prosciutto cotto = prosciutto, würstel = wurstel; origano/olio/basilico... non contano) */
  var FREE = {origano: 1, olio: 1, peperoncino: 1, basilico: 1, sale: 1, pepe: 1};
  var canon = function(x){
   var k = ingNorm(x).replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
   if(/^pom(odoro)?$|^salsa di pomodoro$|^passata$/.test(k)) return 'pomodoro';
   if(/^mozz(arella)?$|^fior ?di ?latte$/.test(k)) return 'mozzarella';
   if(/^prosciutto( cotto)?$|^cotto$/.test(k)) return 'prosciutto';
   if(/^w[uü]rstel$|^wurstel$|^wuerstel$/.test(k)) return 'wurstel';
   if(/^patat/.test(k)) return 'patatine';
   if(/^funghi$|^fungo$|^champignon$/.test(k)) return 'funghi';
   if(/^peperon[ie]$/.test(k)) return 'peperoni';
   if(/^melanzan[ae]$/.test(k)) return 'melanzane';
   if(/^olive( nere| verdi)?$/.test(k)) return 'olive';
   if(/^uov[ao]$/.test(k)) return 'uova';
   return k;
  };
  var setOf = function(list){ var o = {}; (list || []).forEach(function(x){ var c = canon(x); if(c && !FREE[c]) o[c] = 1; }); return o; };
  var P0 = setOf(parseIngredients(p.description)), R = {}, A = {}, W = {}, maxi = size === 'Maxi', best = null; if(!Object.keys(P0).length) return null;
  (rem || []).forEach(function(x){ R[canon(x)] = x; }); (add || []).forEach(function(x){ var c = canon(x); if(c && !FREE[c] && !P0[c]) A[c] = x; });
  Object.keys(P0).forEach(function(k){ if(!R[k]) W[k] = 1; }); Object.keys(A).forEach(function(k){ W[k] = 1; });
  var n0 = Object.keys(A).length + Object.keys(P0).filter(function(k){ return R[k]; }).length; if(!n0) return null;
  (getActiveMenu() || []).forEach(function(q){
   if(!q || String(q.id) === String(p.id) || skip(q) || !isPz(q) || (maxi && !(Number(q.price_maxi) > 0))) return;
   var Q = setOf(parseIngredients(q.description)), k; if(!Object.keys(Q).length) return;
   for(k in P0) if(!R[k] && !Q[k]) return; /* لازم فيها كل اللي باقي من البيتزا الأصلية */
   var miss = Object.keys(Q).filter(function(x){ return !W[x]; }); if(miss.some(function(x){ return !R[x]; })) return;
   var left = Object.keys(A).filter(function(x){ return !Q[x]; }), n = miss.length + left.length; if(n >= n0) return;
   var pr = Number(maxi ? q.price_maxi : q.price_normal) || 0; if(!best || n < best.n || (n === best.n && pr < best.pr)) best = {p: q, n: n, pr: pr, Q: Q};
  });
  if(!best) return null;
  return {p: best.p, rem: (rem || []).filter(function(x){ var c = canon(x); return best.Q[c] || !P0[c]; }), add: (add || []).filter(function(x){ var c = canon(x); return P0[c] || !best.Q[c]; })};
 }catch(e){ return null; }
};
function ssCartAdd(p, size, qty, rem, add, menu){
 rem = ssUniqNorm(rem); add = ssUniqNorm(add);
 try{ var __rs = window.bpRecipeFit(p, size, rem, add); if(__rs){ p = __rs.p; rem = __rs.rem; add = __rs.add; try{ bpFlash('✨ ' + p.name); }catch(e0){} } }catch(e1){}
 var isM = size === "Maxi" && p.price_maxi != null && Number(p.price_maxi) > 0, sz = isM ? "Maxi" : "Normale", base = pkSizePrice(p, sz), ex = 0;
 add.forEach(function(a){ ex += ingPrice(a); }); ex = Math.round(ex * 100) / 100;
 var sig = [].concat(rem, add, ex > 0 ? "ext" + ex : "").filter(Boolean).join("_") || "base", key = p.id + "-" + sz + "-" + sig, e = cart.get(key);
 if(e) e.qty += qty; else cart.set(key, {menu_id: p.id, name: p.name, category: p.category || "", baseDesc: p.description || "", size: sz, basePrice: base, extraPrice: ex, price: Math.round((base + ex) * 100) / 100, qty: qty, removedIngs: rem.slice(), addedIngs: add.slice(), itemNote: ""});
 if(menu && sz === "Normale" && /pizz/i.test(p.category || p.name || "") && window.bpToggleMenu){ for(var mi = 0; mi < qty; mi++){ var ci = cart.get(key); if(ci && !ci.menu) window.bpToggleMenu(key); } }
}
/* v7: parola "menu" detta/scritta (menù, menu, منيو, مينو, منو, ميني) = Menu +3 EUR (bibita + patatine) */
window.bpMenuWordRx = /^(men[uù]|منيو|مينو|منو|ميني)$/i;
/* prodotto-menu a listino gemello (es. "Panino Kebab" -> "Menu Kebab", "Pizza Kebab" -> "Menu Pizza Kebab", "Margherita" -> "Menu Margherita") */
window.bpMenuTwin = function(list, p){
  if(!p || /^men[uù]\b/i.test(p.name)) return null;
  var gen = /^(pizza|pizze|pizzetta|panino|panini|piadina|piadine)$/, nz = function(x){ return ingNorm(x).split(' ').filter(Boolean); };
  var pw = nz(p.name), pcore = pw.filter(function(w){ return !gen.test(w); }).join(' '), pPz = pw.some(function(w){ return /^pizz/.test(w); }), full = ['menu'].concat(pw).join(' '), hit = null, cand = [];
  (list || []).forEach(function(m){ var mw = nz(m.name); if(mw[0] !== 'menu') return; if(mw.join(' ') === full){ hit = m; return; } var mc = mw.slice(1).filter(function(w){ return !gen.test(w); }).join(' '), mPz = mw.some(function(w){ return /^pizz/.test(w); }); if(mc && mc === pcore && mPz === pPz) cand.push(m); });
  return hit || cand[0] || null;
};
window.bpMenuSplit = function(q){
  var t = String(q == null ? '' : q).trim().split(/\s+/), keep = [], menu = false;
  t.forEach(function(w){ if(w && window.bpMenuWordRx.test(w)) menu = true; else if(w) keep.push(w); });
  return (menu && keep.length) ? {menu: true, q: keep.join(' ')} : {menu: false, q: String(q == null ? '' : q).trim()};
};
/* v120: pizza metà metà a voce/testo (IT + AR). Formule: «metà metà A B», «metà A e metà B», «mezza A mezza B», «una metà e metà A B»,
   «نص A ونص B», «ميتا ميتا A B». Per ogni metà: senza / più / +ingrediente. Maxi/famiglia ovunque nella frase.
   Nome dubbio (più pizze vicine) = la metà resta «da scegliere»: window.bpHalfAsk apre i pulsanti da toccare. */
/* v122: pizza a gusti da voce/AI. Una sola pizza «N gusti» / «metà metà» (mai quantità N): ogni quarto = pizza del menu oppure «personalizzato» (ingredienti dettati) su base Margherita + nota. */
window.bpSplitNote = function(parts, force){
  var n = parts.length, order = [], map = {}, any = parts.some(function(x){ return x.custom; }), out = "";
  var cap = function(t){ return String(t).split(/\s+/).map(function(w, i){ return (i && /^(e|ed|di|con)$/i.test(w)) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1); }).join(" "); }; /* v124: «Würstel e Patatine», non «Wurstel E Patatine» */
  if(any || force){
    parts.forEach(function(x){
      var __cw = x.words || [], label = x.custom ? cap(((x.add && x.add.length && x.add.length === __cw.length) ? x.add : __cw).join(" e ")) : String((x.p && x.p.name) || "?");
      if(force){ if(x.add && x.add.length && !x.custom) label += " +" + x.add.join(" +"); if(x.rem && x.rem.length) label += " senza " + x.rem.join(", "); }
      var k = (x.custom ? "c:" : "p:") + label;
      if(!map[k]){ map[k] = {l: label, n: 0}; order.push(k); }
      map[k].n++;
    });
    out = order.map(function(k){ return map[k].n + "/" + n + " " + map[k].l; }).join(", ");
  }
  if(parts.extraNote) out = out ? out + " · " + parts.extraNote : parts.extraNote;
  return out;
};
/* aggiunge UNA riga: prodotto «Quattro Gusti» a listino (se esiste) con la nota dei quarti, altrimenti la riga composta «Pizza N gusti: ¼ A / ¼ B…» */
window.bpSplitAdd = function(parts, qty, size){
  var n = parts.length, qg = null;
  if(n === 4){ getActiveMenu().forEach(function(p){ if(!qg && /^(pizza\s+)?(quattro|4)\s+gusti$/.test(ingNorm(p.name))) qg = p; }); }
  if(qg){
    var sz = (size === "Maxi" && Number(qg.price_maxi) > 0) ? "Maxi" : "Normale", before = {};
    cart.forEach(function(v, k){ before[k] = v.qty; });
    ssCartAdd(qg, sz, qty || 1, [], [], false);
    var note = window.bpSplitNote(parts, true);
    cart.forEach(function(v, k){ if(String(v.menu_id) === String(qg.id) && (!(k in before) || v.qty > before[k]) && note){ v.itemNote = (v.itemNote && v.itemNote !== note) ? v.itemNote + " | " + note : note; } });
    return true;
  }
  return window.bpHalfAdd && window.bpHalfAdd(parts, qty, size);
};
/* «quattro gusti» senza nessun gusto detto: apre la schermata Pizza a gusti già sul tipo giusto */
window.bpGustiScreen = function(n){
  try{ if(window.bp36 && window.bp36.openGusti) window.bp36.openGusti(); }catch(e){ bpWarn(e); }
  try{ var btn = document.querySelector('#bp36G [data-gm="' + (n === 2 ? "mm" : "g" + n) + '"]'); if(btn) btn.click(); }catch(e){ bpWarn(e); }
  try{ ssToast("🍕 Scegli i " + n + " gusti"); }catch(e){}
};
/* Gemini: riga «Pizza N gusti» con l'elenco dei quarti (it.gusti) → una sola pizza nel carrello */
window.bpGustiFromAI = function(it){
  var N = Math.min(Math.max(Number(it.gustiN) || 4, 2), 4), size = it.size === "Maxi" ? "Maxi" : "Normale", qty = Math.min(Math.max(parseInt(it.quantity, 10) || 1, 1), 50);
  var pizzas = getActiveMenu().filter(function(p){ return arIsPizza(p) && !/^\s*men[uù]\b/i.test(p.name); });
  var base = null; pizzas.forEach(function(p){ if(!base && ingNorm(String(p.name).replace(/^\s*pizza\s+/i, "")) === "margherita") base = p; });
  var parts = [], gs = Array.isArray(it.gusti) ? it.gusti : [], total = 0;
  var cp = function(x){ return {p: x.p, rem: x.rem, add: x.add, pendRem: x.pendRem, exact: x.exact, custom: x.custom, words: x.words}; };
  if(!gs.length && it.gustiText){ /* il modello non ha dato i quarti: provo con il parser locale */
    try{ var hh = []; window.bpHalfPre(arTok(String(it.gustiText)).filter(function(w){ return w !== "e" && w !== "ed"; }), hh); if(hh.length) parts = hh[0]; }catch(e){ bpWarn(e); }
  }else{
    var known = ingUnique(getAllKnownIngredients());
    gs.forEach(function(g){
      var n = Math.min(Math.max(parseInt(g.quarti, 10) || 1, 1), N - total); if(n <= 0) return;
      var nm = String(g.nome || "").trim(), mods = {add: [], rem: []};
      try{ mods = gemParseMods(String(g.modifiche || "")); }catch(e){}
      var mi = (g.nel_menu === false || /^false$/i.test(String(g.nel_menu))) ? {prod: null} : gemMatchInfo(nm, pizzas), part;
      if(mi.prod){ part = {p: mi.prod, rem: (mods.rem || []).slice(), add: (mods.add || []).slice(), pendRem: [], exact: !!mi.sure}; }
      else{
        var words = nm.split(/\s+(?:e|ed|con)\s+|\s*[,+]\s*/i).map(function(w){ return w.trim(); }).filter(Boolean), ings = [];
        words.forEach(function(w){ var k = ingNorm(w), hit = known.filter(function(x){ return ingNorm(x) === k; })[0]; if(hit && ings.indexOf(hit) < 0) ings.push(hit); });
        part = {p: base, rem: [], add: ings.concat(mods.add || []), pendRem: [], custom: true, words: words.length ? words : [nm]};
      }
      parts.push(part); for(var q = 1; q < n; q++) parts.push(cp(part));
      total += n;
    });
    while(parts.length && parts.length < N) parts.push(cp(parts[parts.length - 1])); /* «il resto» */
    var fb = base || (parts.filter(function(x){ return x.p; })[0] || {}).p;
    parts.forEach(function(x){ if(!x.p) x.p = fb; });
    if(parts.some(function(x){ return !x.p; })) parts = [];
  }
  if(!parts.length || parts.screen){ window.bpGustiScreen(N); return; }
  parts.size = size;
  if(it.size === "Baby") parts.extraNote = "BABY"; if(it.note) parts.extraNote = [parts.extraNote, it.note].filter(Boolean).join(", "); /* b38.493 */
  var item = {half: true, parts: parts, qty: qty, size: size};
  if(parts.some(function(x){ return x.unres; })){ window.bpHalfAsk(item); return; }
  var ok = false; try{ ok = window.bpSplitAdd(parts, qty, size); }catch(e){ bpWarn(e); }
  if(!ok) window.bpSplitFallback(parts, qty, size);
  renderCart();
  try{ ssToast("✅ " + qty + "× Pizza " + (N === 2 ? "metà metà" : N + " gusti") + ": " + window.bpSplitNote(parts, true)); }catch(e){}
};
/* v124: se la riga unica non si può comporre (prezzo/menu), la pizza resta UNA sola riga «Pizza N gusti: ¼ A / ¼ B» con la nota dei quarti: mai una pizza per gusto */
window.bpSplitFallback = function(parts, qty, size){
  var n = parts.length, fr = {2: "½", 3: "⅓", 4: "¼"}[n] || "", sz = size === "Maxi" ? "Maxi" : "Normale", q = Math.max(parseInt(qty, 10) || 1, 1);
  var vals = parts.map(function(x){ try{ return Number(pkSizePrice(x.p, sz)) || 0; }catch(e){ return 0; } });
  var price = Math.max.apply(null, vals.concat([0]));
  var name = "Pizza " + (n === 2 ? "metà metà" : n + " gusti") + ": " + window.bpGroupGusti(parts.map(function(x){ return String((x.p && x.p.name) || "?"); }), n);
  var note = ""; try{ note = window.bpSplitNote(parts, true); }catch(e){}
  var key = ["gf", n, sz, name, note].join("|"), ex = cart.get(key);
  if(ex) ex.qty += q;
  else cart.set(key, {menu_id: null, name: name, category: (parts[0] && parts[0].p && parts[0].p.category) || "Pizza", baseDesc: "", size: sz, basePrice: price, extraPrice: 0, price: price, qty: q, removedIngs: [], addedIngs: [], itemNote: note});
  return true;
};
window.bpHalfPre = function(toks, store){
  var HW = function(w){ return /^(met[àa]['’]?|mezz[aoe]|half|ميتا|ميتاه|نص|نصف|ونص|ونصف|النص|النصف|والنص|والنصف)$/.test(w || ""); };
  var FILL = {quarti: 1, io: 1, sto: 1, al: 1, alla: 1, allo: 1, a: 1, "ايل": 1, "ال": 1, "اللي": 1, primo: 1, prima: 1, secondo: 1, seconda: 1, la: 1, il: 1, lo: 1, l: 1, di: 1, gusto: 1, gusti: 1, poi: 1, pizza: 1, pizze: 1, e: 1, ed: 1, "و": 1, "ثم": 1, "بعدين": 1, "وبعدين": 1, "بيتزا": 1, "بيتسا": 1, "بيتزه": 1, "بيتسه": 1, "اول": 1, "الاول": 1, una: 1, un: 1, uno: 1, gli: 1, terzo: 1, terza: 1, quarto: 1, quarta: 1, stesso: 1, "الثالث": 1, "الثالثه": 1, "التالت": 1, "التالته": 1, "تالت": 1, "ثالث": 1, "الرابع": 1, "الرابعه": 1, "رابع": 1, primo: 1, secondo: 1, altro: 1, altra: 1, altri: 1, altre: 1, resto: 1, restante: 1, rimanente: 1, "البريمو": 1, "بريمو": 1, "البريما": 1, "بريما": 1, "السكوندو": 1, "سكوندو": 1, "السكوندا": 1, "سكوندا": 1, "الاخر": 1, "الاخري": 1, "الاخره": 1, "اخر": 1, "اخري": 1, "الباقي": 1, "الباقيه": 1, "باقي": 1, "الاولي": 1, "تاني": 1, "التاني": 1, "التانيه": 1, "ثاني": 1, "الثاني": 1, "الثانيه": 1};
  var isMaxi = function(w){ return !!AR_MAXI[w] || /^(maxi|maxy|xl|gigante|grande)$/.test(w || ""); };
  /* v124: «divisa a metà X e Y» = «metà metà X Y»; «diviso in quattro / in 4» = «4 gusti»; la parola «divisa» non è un prodotto (prima veniva letta come «Diavola» = pizza in più) */
  (function(){
    var o = [], DV = /^(divisa|diviso|divisi|divise|spezzata|spezzato|spaccata|spaccato|tagliata|tagliato)$/, NUMW = {due: 2, tre: 3, quattro: 4}, k, j, n;
    for(k = 0; k < toks.length; k++){
      if(!DV.test(toks[k])){ o.push(toks[k]); continue; }
      j = k + 1; if(/^(a|in|per)$/.test(toks[j] || "")) j++;
      if(HW(toks[j])){ o.push(toks[j], toks[j]); k = j; continue; }
      n = NUMW[toks[j]] || (/^[2-4]$/.test(toks[j] || "") ? Number(toks[j]) : 0);
      if(n){ o.push(String(n)); if(!/^(gusti|gusto)$/.test(toks[j + 1] || "")) o.push("gusti"); k = j; continue; }
      if(j > k + 1) k = j - 1; /* «divisa a» senza altro: butto la parola «divisa» e l'eventuale «a» */
    }
    toks = o;
  })();
  var pizzas = function(){ return getActiveMenu().filter(function(p){ return arIsPizza(p) && !/^\s*men[uù]\b/i.test(p.name); }); };
  var skOf = function(a){ return a.map(tokSkel).join(""); };
  var fullKey = function(p){ return latSkel(String(p.name).replace(/^\s*pizza\s+/i, "")); };
  var all = ingUnique(getAllKnownIngredients());
  /* pizze il cui nome (o un ingrediente, se loose) assomiglia a quanto detto, dalla più vicina */
  var cand = function(s, loose){
    var out = [];
    pizzas().forEach(function(p){
      var best = 99;
      arKeys(p.name).forEach(function(k){ var d = lev(s, k); if(skOk(s, k) || (s.length >= 3 && k.indexOf(s) === 0) || (loose && s.length >= 4 && d <= 2)){ if(d < best) best = d; } });
      if(loose && s.length >= 3){ parseIngredients(p.description).forEach(function(g){ arKeys(g, 2).forEach(function(k){ if(arAbbr(s, k) || skOk(s, k) || (s.length >= 4 && k.indexOf(s) === 0)){ if(best > 2) best = 2; } }); }); }
      if(best < 99) out.push({p: p, d: best});
    });
    out.sort(function(a, b){ return a.d - b.d || String(a.p.name).length - String(b.p.name).length; });
    return out.map(function(x){ return x.p; });
  };
  var resolveName = function(s){
    var ex = pizzas().filter(function(p){ return fullKey(p) === s || latSkel(p.name) === s; });
    if(ex.length === 1) return {p: ex[0], exact: true};
    var c = ex.length > 1 ? ex : cand(s, false);
    if(c.length === 1) return {p: c[0]};
    if(c.length > 1) return {opts: c.slice(0, 6)};
    return null;
  };
  var PH = function(){ return {name: "❓", category: "Pizza"}; };
  var prodAt = function(j){ var lim = toks.length; for(var k = j + 1; k < toks.length; k++){ if(HW(toks[k]) || isMaxi(toks[k])){ lim = k; break; } } return arFindProduct(toks.slice(0, lim), j); }; /* il nome non può scavalcare il prossimo «metà» */
  var ingAt = function(j, pool, strict){ var lim = toks.length; for(var k = j + 1; k < toks.length; k++){ if(HW(toks[k]) || isMaxi(toks[k])){ lim = k; break; } } var g = arFindIng(toks.slice(0, lim), j, pool, strict);
    if(g && g.len > 1){ var nx = prodAt(j + 1); if(nx && arIsPizza(nx.p)) g = arFindIng(toks.slice(0, j + 1), j, pool, strict); } /* «senza origano diavola»: «diavola» è la pizza, non parte dell'ingrediente */
    return g; };
  var cntTok = function(w){ if(!w) return 0; var m = /^([1-4])\/4$/.exec(w); if(m) return Number(m[1]); if(/^[1-4]$/.test(w)) return Number(w); var n = AR_NUM[w]; if(n == null) n = AR_IT_NUM[w]; return (n >= 1 && n <= 4) ? n : 0; };
  var REST = /^(resto|restante|restanti|rimanente|rimanenti|altri|altre|tutti|tutte|tutto|الباقي|الباقيه|باقي|الباقين|الكل|كلهم|الريستو|ريستو|الرستو|رستو|الريستا|ريستا|الريستانتي|ريستانتي|توتي|التوتي)$/, PFX = /^(l|un|d|dell|all|nell)['’]/;
  var tryGroup = function(start, N, gus){
    N = N || 2;
    var j = start, parts = [], pc = null, mode = null, size = null, end = start, hw = gus ? 2 : 0, afterHW = false, seen = {}, restF = false, pend = 0, cust = null, restDone = false, fresh = true;
    while(j < toks.length){
      var w = toks[j];
      /* v-maxi1: «maxi» dopo la frase di metà/gusti (anche quando le parti sono già complete) e' la dimensione */
      if(!gus && parts.length >= N && isMaxi(w) && !HW(w)){ size = "Maxi"; j++; end = j - 1; continue; }
      if(HW(w)){ if(gus && parts.length < N){ if(restDone) break; pend = Math.min(2, N - parts.length); fresh = true; cust = null; mode = null; j++; end = j - 1; continue; } if(gus || parts.length >= N) break; hw++; afterHW = true; mode = null; j++; end = j - 1; continue; }
      if(pc && !seen[j] && (w.charAt(0) === "+" || w.charAt(0) === "-") && w.length > 1){ seen[j] = 1; mode = w.charAt(0) === "+" ? "e" : "r"; continue; }
      if(pc && arIsSenza(w)){ mode = "r"; j++; end = j - 1; continue; }
      if(pc && (AR_EXTRA[w] || w === "extra" || w === "con") && ingAt(j + 1, all, false)){ mode = "e"; j++; end = j - 1; continue; }
      if(mode && pc){
        var pool = (mode === "r" && !pc.unres) ? ingUnique(parseIngredients(pc.p.description)) : all;
        var g = ingAt(j, pool, mode === "r");
        if(!g && mode === "r" && !pc.unres){ var g2 = ingAt(j, all, true); if(g2){ j += g2.len; end = j - 1; continue; } } /* «senza X» ma la pizza non ha X: niente da togliere */
        if(g){ var set = mode === "e" ? pc.add : (pc.unres ? pc.pendRem : pc.rem); if(set.indexOf(g.ing) < 0) set.push(g.ing); j += g.len; end = j - 1; continue; }
        mode = null;
      }
      if(isMaxi(w)){ size = "Maxi"; mode = null; j++; end = j - 1; continue; }
      if(AR_BABY[w] || AR_NORM[w]){ if(AR_BABY[w]) parts.baby = true; mode = null; j++; end = j - 1; continue; }
      if(gus && parts.length < N){ var __cn = cntTok(w); if(__cn){ if(restDone) break; pend = Math.min(__cn, N - parts.length); fresh = true; cust = null; mode = null; j++; end = j - 1; continue; } } /* «uno X», «due Y», «1/4 X», «2/4 Y», «un quarto X»: quanti quarti */
      if(gus && parts.length < N && REST.test(w.replace(PFX, ""))){ restF = true; fresh = true; mode = null; j++; continue; } /* «il resto X» / «gli altri X» / «tutti X» */
      if(FILL[w] || FILL[w.replace(PFX, "")]){ if(parts.length >= N) break; mode = null; j++; continue; } /* anche «l'altro», «un'altra» */
      if(parts.length >= N) break;
      var f = prodAt(j);
      if(f && f.len > 1){ var __k2 = resolveName(skOf(toks.slice(j, j + f.len))); if(!(__k2 && __k2.exact)){ var __s1 = resolveName(skOf([w])); if(__s1 && __s1.exact) f = {p: __s1.p, len: 1}; } } /* v124 */
      /* v-wur1: il nome intero di una pizza a 2 parole (es. «Wurstel e Patatine», la «e» e' gia' tolta) ha la precedenza sulla prima parola */
      if(f && f.len === 1 && j + 1 < toks.length){ var __k3 = resolveName(skOf(toks.slice(j, j + 2))); if(__k3 && __k3.exact && __k3.p && arIsPizza(__k3.p) && /\s/.test(String(__k3.p.name).trim())) f = {p: __k3.p, len: 2}; }
      if(f && (!arIsPizza(f.p) || /^\s*men[uù]\b/i.test(f.p.name))) f = null;
      if(f && gus && restDone) break;
      /* b38.517: «metà prosciutto funghi metà tonno»: لسه فيه «metà» جاية، يبقى دي زيادة على النص الأول مش نص تاني */
      if(!gus && N === 2 && hw === 1 && parts.length === 1 && !afterHW && pc && !pc.unres && bpIngWord(w) && (function(){ for(var q = j + 1; q < toks.length; q++){ if(HW(toks[q])) return true; if(isMaxi(toks[q]) || cntTok(toks[q])) return false; } return false; })()){ var __gz = bpIngWord(w); if(!arBaseHas(pc.p, __gz) && pc.add.indexOf(__gz) < 0) pc.add.push(__gz); j++; end = j - 1; mode = null; continue; }
      if(f){
        var r = resolveName(skOf(toks.slice(j, j + f.len))) || {p: f.p};
        pc = {p: r.p || PH(), rem: [], add: [], pendRem: [], exact: !!r.exact};
        if(r.opts) pc.unres = {q: toks.slice(j, j + f.len).join(" "), opts: r.opts};
        parts.push(pc); if(gus && pend > 1){ var __pi = parts.length - 1, __cc = Math.min(pend, N - parts.length + 1); for(var __q = 1; __q < __cc; __q++){ var __cp = {p: pc.p, rem: pc.rem, add: pc.add, pendRem: pc.pendRem, exact: pc.exact}; if(pc.unres) __cp.dupOf = __pi; parts.push(__cp); } } pend = 0; cust = null; fresh = false; if(restF) restDone = true;
        j += f.len; end = j - 1; mode = null; afterHW = false; continue;
      }
      if(gus && parts.length <= N && tokSkel(w) && AR_NUM[w] == null && !/^\d+$/.test(w)){ /* «uno würstel e patatine»: gli ingredienti dettati sono UN quarto personalizzato (base Margherita); un ingrediente dopo una pizza la completa */
        var __gi = arFindIng(toks.slice(0, j + 1), j, all, false); /* una sola parola alla volta */
        if(__gi && !arKeys(__gi.ing, 2).some(function(k){ return lev(tokSkel(w), k) <= (w.length >= 6 ? 2 : 1); })) __gi = null;
        if(__gi){
          if(cust && !fresh){ if(cust.add.indexOf(__gi.ing) < 0) cust.add.push(__gi.ing); cust.words.push(w); }
          else if(fresh && parts.length < N){
            if(restDone) break;
            var __ci = parts.length; cust = {p: null, rem: [], add: [__gi.ing], pendRem: [], custom: true, words: [w]}; parts.push(cust);
            var __cc2 = Math.min(pend || 1, N - __ci); for(var __q2 = 1; __q2 < __cc2; __q2++) parts.push({p: null, rem: cust.rem, add: cust.add, pendRem: cust.pendRem, custom: true, words: cust.words, twin: __ci});
            pend = 0; fresh = false; if(restF) restDone = true;
          }
          else if(pc && !pc.custom && !restDone){ if(pc.add.indexOf(__gi.ing) < 0 && pc.pendRem.indexOf(__gi.ing) < 0) pc.add.push(__gi.ing); }
          else break;
          j++; end = j - 1; mode = null; continue;
        }
      }
      /* nome non riconosciuto: solo dentro una frase di metà → proposte da toccare */
      if(hw >= 2 && tokSkel(w) && AR_NUM[w] == null && !/^\d+$/.test(w)){
        var cs = cand(tokSkel(w), true);
        if(cs.length){ pc = {p: PH(), rem: [], add: [], pendRem: [], unres: {q: w, opts: cs.slice(0, 6)}}; parts.push(pc); j++; end = j - 1; mode = null; afterHW = false; continue; }
          if(gus && pend && parts.length < N && !restDone){ var __ci2 = parts.length; cust = {p: null, rem: [], add: [], pendRem: [], custom: true, words: [w]}; parts.push(cust); var __cc3 = Math.min(pend, N - __ci2); for(var __q3 = 1; __q3 < __cc3; __q3++) parts.push({p: null, rem: cust.rem, add: cust.add, pendRem: cust.pendRem, custom: true, words: cust.words, twin: __ci2}); pend = 0; fresh = false; if(restF) restDone = true; j++; end = j - 1; mode = null; continue; }
      }
      break;
    }
    var __cus = parts.filter(function(x){ return x.custom; });
    if(__cus.length){
      var baseP = null; pizzas().forEach(function(p){ if(!baseP && latSkel(String(p.name).replace(/^\s*pizza\s+/i, "")) === latSkel("margherita")) baseP = p; });
      if(!baseP){ var __fp = parts.filter(function(x){ return !x.custom && x.p && x.p.name !== "❓"; })[0]; if(__fp) baseP = __fp.p; }
      parts.forEach(function(x, xi){ if(!x.custom) return; if(baseP){ x.p = baseP; return; } x.p = PH(); if(x.twin != null) x.dupOf = x.twin; else x.unres = {q: x.words.join(" "), opts: pizzas().slice(0, 6)}; });
    }
    while(restF && parts.length >= 1 && parts.length < N){ var lp = parts[parts.length - 1], cp = {p: lp.p, rem: lp.rem.slice(), add: lp.add.slice(), pendRem: lp.pendRem.slice(), exact: lp.exact}; if(lp.custom){ cp.custom = true; cp.words = lp.words; } if(lp.unres || lp.dupOf != null) cp.dupOf = (lp.dupOf != null ? lp.dupOf : parts.length - 1); parts.push(cp); }
    if(gus && parts.length === 0){ var __sp = []; for(var __kk = 0; __kk < N; __kk++) __sp.push({p: PH(), rem: [], add: [], pendRem: []}); __sp.screen = true; __sp.size = size; return {parts: __sp, end: start - 1}; } /* «quattro gusti» da solo: mai quantità 4 */
    if(gus && parts.length < N){ var __ch = []; parts.forEach(function(x){ if(x.p && x.p.name !== "❓" && __ch.indexOf(x.p) < 0) __ch.push(x.p); }); while(parts.length < N) parts.push({p: PH(), rem: [], add: [], pendRem: [], unres: {q: "?", opts: (__ch.length ? __ch : pizzas()).slice(0, 6)}}); } /* quarti non detti: li chiedo a pulsanti */
    if(parts.length !== N) return null;
    if(hw < 2 && parts.some(function(x){ return !x.exact; })) return null; /* un solo «mezza/metà»: solo con nomi esatti (evita «mezza porzione di patatine») */
    parts.size = size;
    return {parts: parts, end: end};
  };
  var out = [], i = 0;
  var GN = function(w){ var n = /^\d+$/.test(w || "") ? Number(w) : (AR_IT_NUM[w] != null ? AR_IT_NUM[w] : (AR_NUM[w] != null ? AR_NUM[w] : 0)); return (n >= 2 && n <= 4) ? n : 0; };
  var GW = function(w){ return /^(gusti|gusto|اصناف|نكهات|اذواق|طعم|نكهه|جوستي|جوستو|جوسته|غوستي|غوستو|قوستي|كوستي|جوستى)$/.test(w || ""); };
  while(i < toks.length){
    var gn = GN(toks[i]);
    if(gn && GW(toks[i + 1])){ /* v121: «3 gusti» / «4 gusti»: primo/secondo/terzo…, «il resto X» */
      var g3 = tryGroup(i + 2, gn, true);
      if(g3){ if(out.length && isMaxi(out[out.length - 1])){ g3.parts.size = "Maxi"; out.pop(); } store.push(g3.parts); out.push("§hh" + (store.length - 1)); i = Math.max(g3.end, i + 1) + 1; continue; }
    }
    if(/^[1-3]\/4$/.test(toks[i] || "")){ /* «1/4 X, 1/4 Y, 2/4 Z» senza dire «quattro gusti»: è comunque una sola pizza a 4 gusti */
      var g4 = tryGroup(i, 4, true);
      if(g4 && !g4.parts.screen){ if(out.length && isMaxi(out[out.length - 1])){ g4.parts.size = "Maxi"; out.pop(); } store.push(g4.parts); out.push("§hh" + (store.length - 1)); i = Math.max(g4.end, i) + 1; continue; }
    }
    if(HW(toks[i])){
      var gr = tryGroup(i);
      if(gr){
        if(out.length && isMaxi(out[out.length - 1])){ gr.parts.size = "Maxi"; out.pop(); } /* «una maxi metà…» */
        store.push(gr.parts); out.push("§hh" + (store.length - 1)); i = Math.max(gr.end, i) + 1; continue; }
    }
    out.push(toks[i]); i++;
  }
  return out;
};
