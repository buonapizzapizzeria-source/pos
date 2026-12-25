/* === إيصال المطبخ: شغل المطبخ + البيتزا اللي عليها بطاطس فقط === */
/* v96: helper comanda · parte di pizza a gusti con patatine + tipo di menu */
function bpGustiPartHasFries(nm, mods){
 try{
 var FR = /patatin|\bpatat[ea]\b|fritt|chips/i, NO = /^\s*(senza|no)\b/i;
 if((mods || []).some(function(m){ return NO.test(m) && FR.test(m); })) return false;
 var pr = bpRcFindProd(String(nm || ''));
 var blob = String(nm || '') + ' ' + String((pr && pr.description) || '') + ' ' + (mods || []).filter(function(m){ return !NO.test(m); }).join(' ');
 return FR.test(blob);
 }catch(e){ return false; }
}
function bpMenuKindInfo(i){
 var r = {kind: 'ALTRO', ico: '🍽️', name: ''};
 try{
 var pa = splitPMR(i.product_name), nm = String(pa.baseName || '').replace(/^men[uù]\s+/i, '').trim();
 r.name = nm;
 var g = null; try{ g = bpGustiInfo(nm); }catch(e){}
 if(g){ r.name = 'Pizza ' + g.label + ': ' + g.parts.join(' / '); }
 var pr = bpRcFindProd(nm), k = '';
 try{ k = g ? 'pizza' : (pr ? getProductKind(pr) : ''); }catch(e){}
 if(!k || k === 'altro'){
 var low = nm.toLowerCase();
 if(/piadin/.test(low)) k = 'piadina';
 else if(/pizz|calzon|focacc/.test(low)) k = 'pizza';
 else if(/panin|kebab|kebap|burger|hot\s*dog|hotdog|durum|falafel|shawarma|wrap|toast/.test(low)) k = 'panino';
 }
 if((!k || k === 'altro')){ try{ if(bpWorkCat(i).k === 'pizza') k = 'pizza'; }catch(e){} }
 if(k === 'pizza'){ r.kind = 'PIZZA'; r.ico = '🍕'; }
 else if(k === 'panino'){ r.kind = 'PANINO'; r.ico = '🥙'; }
 else if(k === 'piadina'){ r.kind = 'PIADINA'; r.ico = '🫓'; }
 }catch(e){}
 return r;
}
function buildCompactKitchenHtml(o, items){
 try{ var __bn = window.bpItemNotes && window.bpItemNotes.apply(o, items); if(__bn){ o = __bn.o; items = __bn.items; } }catch(e){} /* b38.335 */
 var DP = window.bpDirectPrint; if(!DP || typeof DP.itemInfo !== 'function') return '';
 var pn = splitTimeAndNotes(o.notes), tblNo = ''; try{ tblNo = bpTableNo(o); }catch(e){}
 var isCons = String(o.order_type || '').toLowerCase().indexOf('consegna') >= 0;
 var food = items.filter(function(i){ return !bpIsSvc(i.product_name); });
 var KS = bpKitchenSplit(food), FP = {total: 0}; try{ FP = bpFriedPlan(items); }catch(e){}
 var C = 'text-align:center;color:#000;', P = 'padding:0 6px;color:#000;';
 var q = function(a){ return (a || []).reduce(function(n, i){ return n + Number(i.quantity || 1); }, 0); };
 var SEP = '<div style="border-top:2px solid #000;margin:4px 0"></div>';
 var h = '<div class="receipt-card" id="printableKitchenCard" data-rcstyle="compact">';
 try{ if(window.bpCc && window.bpCc.isPrio(o)) h += '<div data-noar="1" style="background:#000;color:#fff;text-align:center;font-weight:950;font-size:18px;padding:3px;margin:2px 0;-webkit-print-color-adjust:exact;print-color-adjust:exact">* PRIORIT\u00c0 / ATTENZIONE *</div>'; }catch(e){}
 h += '<div style="' + C + 'font-size:12px;font-weight:800">COMANDA CUCINA</div>';
 try{ if(window.bpIsOnlineOrder && bpIsOnlineOrder(o)) h += '<div style="' + C + 'font-size:20px;font-weight:950">&gt;&gt;&gt; ONLINE &lt;&lt;&lt;</div>'; }catch(e){}
 h += '<div style="' + C + 'font-size:32px;font-weight:950;line-height:1.1">' + (isCons ? 'CONSEGNA' : (tblNo ? 'TAVOLO ' + esc(tblNo) : (/tavolo/i.test(String(o.order_type || '')) ? 'TAVOLO' : 'RITIRO'))) + '</div>';
 var t0 = String(pn.time || '').trim();
 if(t0){ var tt = /^\d/.test(t0) ? 'ORE ' + t0 : t0.toUpperCase(); h += '<div style="' + C + 'font-size:' + (tt.length > 10 ? 30 : 46) + 'px;font-weight:950;line-height:1.1">' + esc(tt) + '</div>'; }
 var sq = ''; try{ sq = window.bpShop.seq(o); }catch(e){}
 h += '<div style="' + C + 'font-size:30px;font-weight:950">' + (sq ? esc(sq) + ' · ' : '') + '#' + esc(o.id) + '</div>';
 try{ var pr = bpPromoNames(items); if(pr.length) h += '<div style="' + C + 'font-size:15px;font-weight:900">PROMO: ' + esc(pr.join(' + ')) + '</div>'; }catch(e){}
 try{
  var ALG = bpAllergyScan(items, pn.cleanNotes);
  if(ALG.any) h += bpAllergyHtmlCompact(ALG);
 }catch(e){}
 if(pn.cleanNotes) h += '<div style="' + P + 'font-size:19px;font-weight:950">! ' + esc(pn.cleanNotes) + '</div>';
 h += SEP;
 var mod = function(sg, t){ return '<div style="margin-left:4ch;font-size:19px;font-weight:950;line-height:1.5">' + '<span style="font-size:2em;font-weight:950;line-height:.8;vertical-align:-.12em">' + (sg === '-' ? '\u2212' : sg) + '</span> ' + (sg === '-' ? 'SENZA ' : '') + esc(t) + '</div>'; };
 var FRX = /patatin|fritt|chips/i;
 var noFry = function(inf){ if(!(FP.total > 0)) return inf; var f = function(a){ return a.filter(function(x){ return !FRX.test(x); }); }; return Object.assign({}, inf, {add: f(inf.add), notes: f(inf.notes), other: f(inf.other)}); };
 var sec = function(title, arr){
  if(!arr.length) return;
  h += '<div style="' + P + 'font-size:14px;font-weight:950;text-decoration:underline">' + title + ' ×' + q(arr) + '</div>';
  arr.forEach(function(i){
   var inf = DP.itemInfo(i), lab = ''; try{ lab = bpCompletoLabel(i) || ''; }catch(e){}
   var head = [inf.title, lab ? '(' + lab + ')' : '', inf.tag, inf.vol].filter(Boolean).join(' ');
   if(!bpFryIn(i)) inf = noFry(inf); h += '<div style="' + P + 'font-size:24px;font-weight:950;line-height:1.1;margin-top:4px">' + inf.qty + '× ' + esc(head) + '</div>';
   try{ var ki = bpKebInfo(i); if(ki && ki.ing.length) h += '<div style="' + P + 'margin-left:4ch;font-size:14px;font-weight:700;line-height:1.25">' + esc(ki.ing.join(', ')) + '</div>'; }catch(e){}
   if(inf.gusti) inf.gusti.parts.forEach(function(pt){ h += mod('·', '1/' + inf.gusti.parts.length + ' ' + String(pt.name).toUpperCase()); (pt.mods || []).forEach(function(t){ t = String(t); h += mod(/^senza\s+/i.test(t) ? '-' : (t.charAt(0) === '+' ? '+' : '!'), t.replace(/^senza\s+/i, '').replace(/^\+\s*/, '')); }); });
   if(inf.solo){ var st = 'SOLO'; try{ st = bpSoloText(inf.soloKeep); }catch(e){} h += mod('!', st); }
   if(!inf.solo) inf.rem.forEach(function(x){ h += mod('-', x); });
   inf.add.forEach(function(x){ h += mod('+', x); });
   inf.notes.forEach(function(x){ h += mod('!', x); });
   inf.other.forEach(function(x){ h += mod('!', x); });
  });
  h += SEP;
 };
 var hold = function(label, G){ try{ if(!G.length) return; h += '<div style="background:#000;color:#fff;text-align:center;font-size:20px;font-weight:950;letter-spacing:1px;padding:2px 0;margin:2px 0;-webkit-print-color-adjust:exact;print-color-adjust:exact">' + label + '</div>'; G.forEach(function(g){ h += '<div style="' + P + 'font-size:18px;font-weight:950;line-height:1.15">' + esc(g.n.map(function(x){ return x.q + '× ' + x.n; }).join(', ') + ': ' + g.l.join(', ')) + '</div>'; }); h += SEP; }catch(e){} };
 hold('PRIMA FORNO', window.bpPreFo ? bpPreFo.groups(food) : []);
 sec('PANINI &amp; PIADINE', KS.panino);
 sec('PIZZA KEBAB', KS.kebabPz);
 if(FP.total){
  h += '<div style="' + P + 'font-size:14px;font-weight:950;text-decoration:underline">FRITTI ×' + FP.total + '</div>';
  [['PATATINE SINGOLE', FP.single], ['PATATINE MENU', FP.menu], ['PATATINE SU PIZZA', FP.pizza], ['PATATINE DENTRO', FP.dentro], ['ALTRI FRITTI', FP.other]].forEach(function(x){
   if(!x[1] || !x[1].n) return;
   h += '<div style="' + P + 'font-size:20px;font-weight:950">' + x[0] + ' ×' + x[1].n + '</div>';
   (x[1].rows || []).forEach(function(r){ h += mod('-', r.label + (r.n > 1 ? ' ×' + r.n : '')); });
  });
  h += SEP;
 }
 sec('DOLCI', KS.dolce);
 hold('DOPO FORNO', window.bpPB ? bpPB.groups(food) : []);
 h += '<div style="' + P + 'text-align:right;font-size:16px;font-weight:950">TOT ' + (q(KS.panino) + q(KS.kebabPz) + q(KS.dolce) + (FP.total || 0)) + ' pz</div>';
 return h + '</div>';
}
function buildKitchenReceiptHtml(o, items){
 let when = new Date(o.created_at).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'});
 let minsAgo = Math.max(0, Math.round((Date.now()-new Date(o.created_at).getTime())/60000));
 let urg = getOrderUrgencyMeta(o);
 let isConsegna = String(o.order_type||'').toLowerCase().includes('consegna');
 let typeLabel = isConsegna ? '🛵 CONSEGNA' : (/tavolo/i.test(String(o.order_type||'')) ? '🍽️ TAVOLO' : '🛍️ RITIRO');
 let parsedNotes = splitTimeAndNotes(o.notes);

 let foodItems = items.filter(i=>!bpIsSvc(i.product_name));
 /* المطبخ يشوف البيتزا اللي عليها بطاطس فقط */
 const KS = bpKitchenSplit(foodItems); /* motore unico cucina */
 let kebabPzItems = KS.kebabPz;
 /* pizza kebab: SEMPRE in cucina (carne + salse da aggiungere sopra la pizza) */
 let pizzaItems = KS.pzFries.concat(KS.menuPz);
 const krTag = i => {
 if(krIsSingleFries(i)) return `<span class="kr-fries kr-fill">🍟 SINGOLE</span>`;
 try{ if(bpMenuUnits(i) > 0) return '<span class="kr-fries kr-menu">🍟🥤 MENU ' + bpMenuKindInfo(i).kind + '</span>'; }catch(e){}
 if(krIsFried(i)) return '<span class="kr-fries">🍤 DA FRIGGERE</span>';
 return '';
 };
 let kitchenItems = KS.panino.concat(KS.dolce, KS.fritto, KS.bevanda);

 const bpRenderRcItem = (i, isSmall)=>{
 let parsed = splitProductAndMods(i.product_name);
 let isService = bpIsSvc(i.product_name) || String(i.size||'').toLowerCase() === 'servizio';
 let isMaxi = String(i.size||'').toLowerCase()==='maxi';
 let isDrink = false, volTxt = '', volMl = 0, pr0 = null;
 if(!isService){ try{ pr0 = bpRcFindProd(parsed.baseName); isDrink = bpRcIsDrink(parsed.baseName, pr0 ? pr0.category : ''); }catch(e){} }
 if(isDrink){
 let desc = [];
 try{ if(pr0) desc = ingUnique(parseIngredients(pr0.description)); }catch(e){}
 let rest = [], extra = [];
 parsed.mods.forEach(function(m){ if(bpVolMl(m) > 0) extra.push(String(m).replace(/\s+/g, '')); else rest.push(m); });
 let all = desc.map(function(x){ return String(x).trim(); }).filter(Boolean);
 extra.forEach(function(x){ if(all.indexOf(x) < 0) all.push(x); });
 volTxt = all.join(' · ');
 all.forEach(function(x){ volMl = Math.max(volMl, bpVolMl(x.replace(/\s+/g, ''))); });
 parsed = {baseName: parsed.baseName, mods: rest};
 }
 let bigDrink = !isService && !isMaxi && (bpRcBigDrink(parsed.baseName) || (isDrink && volMl >= 1000));
 let sizeTag = isService ? '' : (isMaxi ? `<span class="rc-size-tag maxi">MAXI</span>` : (bigDrink ? `<span class="rc-size-tag maxi">XL</span>` : (isDrink ? '' : `<span class="rc-size-tag normale">${String(i.size||"").toLowerCase()==="baby" ? "Baby" : "Normale"}</span>`)));
 let volHtml = volTxt ? `<span class="rc-vol">${esc(volTxt)}</span>` : '';
 if(!isService && bpIsInt(i.product_name)){ sizeTag = bpIntTag(i.size); parsed = {baseName: parsed.baseName, mods: bpNoInt(parsed.mods)}; }
 let modsLines = bpRcModsHtml(parsed, isService, isDrink);
 
 let itemClass = isSmall ? 'rc-item rc-item-small' : 'rc-item';
 let qtyClass = isSmall ? 'rc-qty-badge' : 'rc-qty-badge';
 let nameClass = isSmall ? 'rc-item-name' : 'rc-item-name';
 
 return `
 <div class="${itemClass}">
 <div class="rc-item-top${isDrink ? ' rc-dl' : ''}">
 <div class="${isDrink ? 'rc-dl-main' : ''}">
 <span class="${qtyClass}">${i.quantity}×</span>
 <span class="${nameClass}${window.bpToneCls ? bpToneCls(parsed.baseName) : ''}" ${isSmall ? 'style="font-size:0.85em"' : ''}>${bpNameHtml((window.bpIsMenu&&bpIsMenu(parsed)?'Menu ':'')+parsed.baseName)}</span>${bpCompletoLabel(i) ? '<span class="kr-completo" style="font-weight:900;margin-inline-start:6px;white-space:nowrap">(' + bpCompletoLabel(i) + ')</span>' : ''}
 ${sizeTag}${volHtml}${krTag(i)}
 </div>
 </div>
 ${modsLines}
 </div>
 `;
 };
 

 const qtyOf = arr => arr.reduce((n, i)=>n + Number(i.quantity||1), 0);
 const sec = (ico, title, arr, small)=>`<div class="kr-sec${small?' kr-small':''}"><div class="kr-sec-h kr-inv"><span>${ico} ${title}</span><em>${qtyOf(arr)}</em></div><div class="kr-sec-b">${arr.map(i => bpRenderRcItem(i, false)).join('')}</div></div>`;

 let itemsHtml = ''; /* FASE 4: stazioni = panini/piadine, pizza kebab, fritti (con patatine), dolci. Sezione vuota = non stampata */
 /* بيتزا بالبطاطس: سطر مختصر (الكمية + الاسم + عدد البطاطس) */
 let pizzaHtml = '';
 if(pizzaItems.length){
 const line = i => {
 let parsed = splitProductAndMods(i.product_name);
 let top = krTopFries(i), mu = 0; try{ mu = bpMenuUnits(i); }catch(e){}
 let maxi = String(i.size||'').toLowerCase()==='maxi' ? '<span class="rc-size-tag maxi">MAXI</span>' : (String(i.size||'').toLowerCase()==='baby' ? '<span class=\"rc-size-tag normale\">BABY</span>' : '');
 if(bpIsInt(i.product_name)) maxi = bpIntTag(i.size);
 return `<div class="kr-pz"><span class="rc-qty-badge">${i.quantity}×</span><span class="rc-item-name${window.bpToneCls ? bpToneCls(parsed.baseName) : ''}">${bpNameHtml(parsed.baseName)}</span>${maxi}${top ? `<span class="kr-fries">🍟 SU PIZZA ×${top}</span>` : ''}${mu ? '<span class="kr-fries kr-menu">🍟🥤 MENU ' + bpMenuKindInfo(i).kind + '</span>' : ''}</div>`;
 };
 pizzaHtml = `<div class="kr-sec kr-small"><div class="kr-sec-h kr-inv"><span>🍕 PIZZE CON PATATINE</span><em>${qtyOf(pizzaItems)}</em></div><div class="kr-sec-b">${pizzaItems.map(line).join('')}</div></div>`;
 }

 /* sezione PIZZA KEBAB: ingredienti completi (carne, insalata, salse...) come per il panino */
 let kebabPzHtml = '';
 if(kebabPzItems.length){
 const kpzLine = i => {
 let h = bpRenderRcItem(i, false);
 let t = ''; try{ let tf = krTopFries(i); if(tf > 0) t = '<div><span class="kr-fries">🍟 SU PIZZA ×' + tf + '</span></div>'; }catch(e){}
 return t ? h.replace(/<\/div>\s*$/, t + '</div>') : h;
 };
 kebabPzHtml = `<div class="kr-sec"><div class="kr-sec-h kr-inv"><span>🍕 PIZZA KEBAB · DA COMPLETARE</span><em>${qtyOf(kebabPzItems)}</em></div><div class="kr-sec-b">${kebabPzItems.map(kpzLine).join('')}</div></div>`;
 }

 let FPk = {total: 0}; try{ FPk = bpFriedPlan(items); }catch(e){}
 let totalQty = qtyOf(KS.panino) + qtyOf(KS.kebabPz) + qtyOf(KS.dolce) + (FPk.total || 0);
 itemsHtml = (KS.panino.length ? sec('🥙', 'PANINI & PIADINE', KS.panino) : '') + kebabPzHtml + (FPk.total ? bpFriedHtml(items, true) : '') + (KS.dolce.length ? sec('🍰', 'DOLCI', KS.dolce) : '');
 const tblK = (function(){ try{ return bpTableNo(o); }catch(e){ return ''; } })();
 const typeBig = isConsegna ? '🛵 CONSEGNA' : (tblK ? '🍽️ TAVOLO ' + esc(tblK) : (/tavolo/i.test(String(o.order_type||'')) ? '🍽️ TAVOLO' : '🛍️ RITIRO'));
 const ALGk = bpAllergyScan(items, parsedNotes && parsedNotes.cleanNotes);

 return `
 <div class="receipt-card kr" id="kitchenReceiptCard">
 ${window.bpShop ? window.bpShop.bannerHtml(o) : ''}
 ${window.bpCc ? window.bpCc.html(o) : ''}
 <div class="kr-head kr-inv">
 <div class="kr-brand">${esc(window.bpShop ? (window.bpShop.cfg().name || bpBrandName()).toUpperCase() : bpBrandName().toUpperCase())}</div>
 <div class="kr-dest"><img class="bp-chef" alt="" src="${BP_IMG.chef}"> COMANDA CUCINA</div>
 </div>

 <div class="kr-hero ${urg.isOverdue ? 'urg' : ''}">
 <div><small>TIPO</small><b>${typeBig}</b></div>
 <div><small>⏰ CONSEGNA / RITIRO ORE</small><b>${esc(/^\d/.test(urg.timeLabel) ? urg.timeLabel : 'SUBITO')}</b>${urg.isOverdue ? '<small style="font-size:10px;display:block;margin-top:2px">IN RITARDO</small>' : ''}</div>
 </div>

 ${bpAllergyBoxHtml(ALGk)}

 <div class="kr-info">
 <span>#${o.id}</span>
 <span>👤 ${esc(o.customer_name||'Cliente')}</span>
 <span>${when}</span>
 </div>

 ${parsedNotes.cleanNotes ? `<div class="kr-note">📝 ${esc(parsedNotes.cleanNotes)}</div>` : ''}${bpPromoNames(items).length ? `<div class="kr-note">🏷️ PROMO: ${esc(bpPromoNames(items).join(' · '))}</div>` : ''}

 

 ${window.bpPreFo ? bpPreFo.ticket(foodItems) : ''}${itemsHtml}${window.bpPB ? bpPB.ticket(foodItems) : ''}

 

 <div class="kr-foot kr-inv"><span>LISTA CUCINA</span><span>TOTALE: <b>${totalQty}</b> pz</span></div>
 </div>
 `;
}

/* === Helper: أنواع البطاطس (سينجل 3€ / مينو / فوق البيتزا) === */
function krIsSingleFries(i){
 try{
 if(!i || bpIsSvc(i.product_name) || isPizzaItem(i) || bpMenuUnits(i) > 0) return false;
 var b = splitPMR(i.product_name).baseName;
 return /patatin/i.test(b) && (bpItemFD(i).f > 0);
 }catch(e){ return false; }
}
function krTopFries(i){ /* بطاطس فوق البيتزا (من غير بطاطس المينو) */
 try{
 var p = splitPMR(i.product_name);
 if(bpIsMenu(p)){
 p = bpMenuStrip(p);
 var nm = p.baseName + (p.mods.length ? ' (' + p.mods.join(', ') + ')' : '');
 return bpPizzaFries(Object.assign({}, i, {product_name: nm})) || 0;
 }
 return bpPizzaFries(i) || 0;
 }catch(e){ return 0; }
}
function krIsFried(i){ try{ return bpWorkCat(i).k === 'fritto'; }catch(e){ return false; } }
/* "(Completo)": panino/piadina/falafel/kebab (anche Menu) e pizza kebab con TUTTI gli ingredienti, nessun "senza" */
function bpCompletoLabel(i){ /* '' | 'Completo' (m.: panino, falafel) | 'Completa' (f.: pizza, piadina) */
 try{
 if(!i || bpIsSvc(i.product_name)) return false;
 var pa = splitProductAndMods(i.product_name), raw = String(pa.baseName || '').trim();
 var w = bpWorkCat(i);
 var pr = null;
 try{ var rl = raw.toLowerCase(); pr = allMenu.find(function(x){ return String(x.name).toLowerCase() === rl; }) || bpRcFindProd(raw); }catch(e){}
 var low = (String((pr && pr.category) || '') + ' ' + raw).toLowerCase();
 var okType = (w.k === 'pizza') ? !!w.kebabPizza : /panin|piadin|falafel|kebab|kebap|shawarma|durum|vaschett|donner|doner|\bbox\b/.test(low);
 if(!okType) return false;
 if(!pr || !parseIngredients(pr.description).length) return false;
 var mods = pa.mods || [];
 /* v96: Completo/Completa SOLO se non manca NESSUN ingrediente: qualsiasi "senza/no/niente/meno/poco/solo" (anche dentro una Nota) lo toglie */
 if(mods.some(function(m){ var t = String(m || '').replace(/^\s*\+\s*/, '').replace(/^\s*nota\s*:\s*/i, '').trim(); return /^(senza|no|non|niente|meno|poc[oaie]|pochi|poche|sin|togli|tolto|tolta|zero|solo)\b/i.test(t) || /\bsenza\b|\bniente\b|\bsolo\b|بدون|من غير|بلا/i.test(t) || /(^|\s)[-−–]\s*[a-zà-ùA-Z]/.test(t); })) return false;
 try{ if(bpSoloOf(pa)) return false; }catch(e){}
 var fem = /pizz|piadin|vaschett/.test(raw.toLowerCase()) || (!/calzon|panin|box|burger|durum/.test(raw.toLowerCase()) && (w.k === 'pizza' || /pizz|piadin/.test(low))); /* b38.534: الكالزوني مذكر */
 return fem ? 'Completa' : 'Completo';
 }catch(e){ return ''; }
}
/* b38.493 · صنف مطبخ (كباب، فلافل، بانينو، بيادينا، فاسكيتا، وبيتزا الكباب): مكوناته اللي هتتحط فعلًا + (Completo/Completa). مصدر واحد للشاشة و«دلوقتي» و«الدفعة» والورقة.
   «senza piccante» بتشيل Salsa piccante، و«senza salse» بتشيل الاتنين (كانت بتفضل مكتوبة في المكونات) */
function bpKebInfo(i){
 try{
 var w = bpWorkCat(i), kp = false; try{ kp = isPizzaItem(i) && bpIsKebabPz(i); }catch(e){} if(w.k !== 'panino' && !kp) return null;
 var pp = splitPMR(i.product_name); try{ if(bpIsMenu(pp)) pp = bpMenuStrip(pp); }catch(e){}
 var pr = bpRcFindProd(pp.baseName) || bpRcFindProd('Menu ' + pp.baseName), l = pr ? parseIngredients(pr.description).map(function(x){ return String(x).trim(); }) : [], mn = /^men[uù]\b/i.test(String(pr && pr.name || ''));
 var N = function(x){ return ingNorm(x).replace(/\b(la|il|le|lo|gli|i|di|del|della)\b/g, ' ').replace(/\s+/g, ' ').trim(); };
 l = l.filter(function(x){ var k = N(x); return k && !/^(bibita|bevanda)$/.test(k) && !(mn && /^patat/.test(k)) && !/^(panino|piadina|pizza|vaschetta)\b/.test(k); });
 if(kp) while(l.length && /^(pom|pomodoro|mozz|mozzarella)$/i.test(l[0])) l.shift();
 l = l.filter(function(x){ return /^(carne|kebab|falafel|pollo|burger)\b/i.test(x); }).concat(l.filter(function(x){ return !/^(carne|kebab|falafel|pollo|burger)\b/i.test(x); }));
 var solo = false; try{ solo = !!bpSoloOf(pp); }catch(e){}
 var rem = (pp.mods || []).filter(function(m){ return /^senza\b/i.test(m); }).map(function(m){ return N(m.replace(/^senza\s+/i, '')); }), all = l.map(N);
 var gone = function(x){ var k = N(x); return rem.some(function(r){ if(r === k) return true; if(/^sals[ae]$/.test(r)) return /^sals/.test(k); if(/yogurt|bianca/.test(r)) return /yogurt|bianca/.test(k) && /sals|yogurt/.test(k); if(/^insalat/.test(r)) return /^(insalat|lattuga)/.test(k); if(/^cipoll/.test(r)) return /^cipoll/.test(k); if(/^pomodor/.test(r)) return /^pomodor/.test(k) && (kp ? /fresc/.test(k) === (/fresc/.test(r) || all.indexOf('pomodoro') < 0) : true); return k.split(' ').indexOf(r) >= 0; }); };
 return {ing: solo ? [] : l.filter(function(x){ return !gone(x); }), cp: String(bpCompletoLabel(i) || '').toUpperCase(), kp: kp, solo: solo};
 }catch(e){ return null; }
}
/* gruppo cucina: UNICA fonte per la comanda cucina e per la schermata Cucina */
function krGroupOf(i){
 var base = splitPMR(i.product_name).baseName.toLowerCase();
 if(krIsFried(i) || /patatine|chips|fritti/.test(base)) return 'fritto';
 if(/panin|piadin|kebab|shawarma|falafel|durum|hot\s*dog|hotdog|salsiccia/.test(base)) return 'panino';
 if(/dolc|dolce/.test(base)) return 'dolce';
 try{ var wk = bpWorkCat(i).k; if(wk === 'dolce') return 'dolce'; if(wk === 'panino') return 'panino'; }catch(e){}
 return 'bevanda';
}
/* ingredienti da mettere sulla pizza kebab (senza base pomodoro/mozzarella, senza "senza", + extra) */
function bpKebabTopList(it){
 try{
 var pp = splitPMR(it.product_name), pr = bpRcFindProd(pp.baseName), list = pr ? parseIngredients(pr.description) : [];
 while(list.length && /^(pom|pomodoro|mozz|mozzarella)/i.test(String(list[0]).trim())) list.shift();
 var rem = [], add = [];
 (pp.mods || []).forEach(function(m){ if(/^senza\b/i.test(m)) rem.push(m.replace(/^senza\s+/i, '').trim().toLowerCase()); else if(m.charAt(0) === '+' && !/^\+\s*(bibita|patatine)$/i.test(m.trim())) add.push(m.replace(/^\+\s*/, '').trim()); });
 return list.filter(function(x){ return rem.indexOf(String(x).trim().toLowerCase()) < 0; }).concat(add);
 }catch(e){ return []; }
}
/* ============================================================
 MOTORE UNICO "COMANDA CUCINA"
 Una sola definizione di: cosa va in cucina, come si raggruppa e come si scrive una riga.
 Usato da: comanda cucina (ricevuta), schermata Cucina, schermo cucina grande.
 Per cambiare una regola (anche in futuro) basta modificare QUI.
 ============================================================ */
var BP_KITCHEN_SECTIONS = [
 ['pizza', '🍕', 'PIZZA'],
 ['panino', '🥙', 'PANINI & PIADINE'],
 ['fritto', '🍟', 'FRITTI'],
 ['dolce', '🍰', 'DOLCI'],
 ['bevanda', '🥤', 'BEVANDE']
];
function bpKitchenSplit(items){
 var out = {kebabPz: [], panino: [], dolce: [], fritto: [], bevanda: [], pzFries: [], menuPz: [], all: []};
 (items || []).forEach(function(i){
 try{
 if(!i || bpIsSvc(i.product_name)) return;
 if(isPizzaItem(i)){
 var w = bpWorkCat(i);
 if(w.kebabPizza) out.kebabPz.push(i); else if(w.fries > 0) out.pzFries.push(i); else if(bpMenuUnits(i) > 0) out.menuPz.push(i);
 } else if(krIsKitchenLine(i)){
 (out[krGroupOf(i)] || out.bevanda).push(i);
 }
 }catch(e){}
 });
 BP_KITCHEN_SECTIONS.forEach(function(sc){ out.all = out.all.concat(out[sc[0]] || []); });
 return out;
}
function bpKitchenEnsureCss(){
 if(document.getElementById('ktSecCss')) return;
 var cs = document.createElement('style'); cs.id = 'ktSecCss';
 cs.textContent = '.kt-sec{display:flex;justify-content:space-between;align-items:center;margin:8px 0 3px;padding:3px 9px;border-radius:8px;background:#2a3753;color:#fff;font-weight:900;font-size:.82em;letter-spacing:.4px}.kt-sec em{font-style:normal;background:#fff;color:#111;border-radius:6px;padding:0 7px}.kt-tag{display:inline-block;margin-inline-start:6px;padding:1px 7px;border-radius:7px;background:#fde68a;color:#7c2d12;font-weight:900;font-size:.72em;white-space:nowrap}.kt-completo{font-weight:900;white-space:nowrap}.kt-top{display:block;font-weight:800;opacity:.95;margin:1px 0 3px 22px;font-size:.9em}';
 document.head.appendChild(cs);
}
/* HTML delle righe cucina per schermate (mode: 'tab' = tab Cucina, 'kds' = schermo grande) */
function bpKitchenHtml(plan, mode, sections){
 bpKitchenEnsureCss();
 var kds = mode === 'kds', ci = kds ? 'k35-it' : 'kt-item', cm = kds ? 'k35-mod' : 'kt-mod';
 function line(i, sec){
 var p = splitPMR(i.product_name), isF = false;
 try{ isF = bpIsMenu(p); if(isF) p = bpMenuStrip(p); }catch(e){}
 var __dk = ''; if(isF){ try{ var __ds = bpDrinkOf(p.mods); __dk = __ds.drink; p = {baseName: p.baseName, mods: __ds.mods}; }catch(e){} }
 var disp = isF ? 'Menu ' + p.baseName : p.baseName.replace(/^men[uù]\s+/i, '');
 var sk = null; try{ sk = bpSoloKeepOf(p); }catch(e){} var so = sk !== null;
 var mods = (so ? '<div class="' + cm + ' solo">🥩 ' + esc(bpSoloText(sk)) + '</div>' : '') + p.mods.map(function(m){
 if(/^\+?\s*solo\b/i.test(m)) return '';
 var no = /^senza\s+/i.test(m); if(no && so) return '';
 return '<div class="' + cm + ' ' + (no ? 'no' : 'ex') + '">' + (no ? '🚫 SENZA ' : /^nota:/i.test(m) || bpIsPrepNote(m) ? '📝 ' : '➕ EXTRA ') + esc(m.replace(/^senza\s+|^\+\s*|^nota:\s*/i, '').toUpperCase()) + '</div>';
 }).join('') + (__dk ? '<div class="' + cm + ' drink" style="font-size:.85em;font-weight:800">🥤 ' + esc(__dk.toUpperCase()) + '</div>' : '');
 var extra = '', top = '';
 try{ var lb = bpCompletoLabel(i); if(lb) extra += ' <span class="kt-completo">(' + lb + ')</span>'; }catch(e){}
 try{
 if(krIsSingleFries(i)) extra += '<span class="kt-tag">🍟 SINGOLE</span>';
 else{
 if(isPizzaItem(i) && krTopFries(i) > 0) extra += '<span class="kt-tag">🍟 SU PIZZA ×' + krTopFries(i) + '</span>';
 if(bpMenuUnits(i) > 0) extra += '<span class="kt-tag">🍟🥤 MENU</span>';
 }
 }catch(e){}
 try{ var __ki = bpKebInfo(i); if(__ki && __ki.ing.length) top = '<span class="kt-top">' + __ki.ing.map(esc).join(' · ') + '</span>'; }catch(e){}
 var q = kds ? '<b class="bp-qty">' + esc(i.quantity) + '×</b> ' : '<span class="kt-q">' + i.quantity + '×</span> ';
 var maxi = String(i.size).toLowerCase() === 'maxi' ? (kds ? ' <em>MAXI</em>' : ' <span class="kt-maxi">MAXI</span>') : (String(i.size).toLowerCase() === 'baby' ? (kds ? ' <em>BABY</em>' : ' <span class="kt-maxi">BABY</span>') : '');
 var lt = ''; try{ if(window.bpLtReg) lt = ' data-lt="' + window.bpLtReg(i) + '" data-lt-s="' + (sec || '') + '"'; }catch(e){}
 if(bpIsInt(i.product_name)) maxi = kds ? ' <em>' + bpIntWord(i.size) + '</em>' : ' <span class="kt-maxi">' + bpIntWord(i.size) + '</span>';
 return '<div class="' + ci + '"' + lt + '>' + q + bpNameHtml(disp) + maxi + extra + top + mods + '</div>';
 }
 var qty = function(a){ return a.reduce(function(n, i){ return n + Number(i.quantity || 1); }, 0); };
 return (sections || BP_KITCHEN_SECTIONS).map(function(sc){
 var a = plan[sc[0]]; if(!a || !a.length) return '';
 return '<div class="kt-sec"><span>' + sc[1] + ' ' + sc[2] + '</span><em>' + qty(a) + '</em></div>' + a.map(function(i){ return line(i, sc[0]); }).join('');
 }).join('');
}

/* ============================================================
 CUCINA a 3 blocchi: 🥙 KEBAB · 🍟 FRITTI · 🔔 PROMEMORIA (dolci + bibite)
 Stessa logica per consegna / tavolo / ritiro / online.
 ============================================================ */
function bpIsKebabPz(it){ /* pizza con kebab o carne */
 try{
 if(bpWorkCat(it).kebabPizza) return true;
 var pa = splitPMR(it.product_name), base = String(pa.baseName || ''), pr = bpRcFindProd(base.replace(/^men[uù]\s+/i, '')) || bpRcFindProd(base);
 var mods = (pa.mods || []).filter(function(m){ return !/^\s*(senza|no)\b/i.test(m); }).join(' ');
 return /kebab|kebap|d[oö]ner|shawarma|\bcarne\b/i.test(base + ' ' + String((pr && pr.description) || '') + ' ' + mods);
 }catch(e){ return false; }
}
function bpCucinaPlan(items){
 var P = {kebabPz: [], panino: [], menuFr: [], pzFr: [], single: [], otherFr: [], dolce: [], has: false};
 (items || []).forEach(function(i){
 try{
 if(!i || bpIsSvc(i.product_name)) return;
 var mu = 0; try{ mu = bpMenuUnits(i); }catch(e){}
 if(isPizzaItem(i)){
 if(bpIsKebabPz(i)) P.kebabPz.push(i);
 if(krTopFries(i) > 0) P.pzFr.push(i);
 if(mu > 0) P.menuFr.push(i);
 return;
 }
 if(krIsSingleFries(i)){ P.single.push(i); return; }
 if(krIsFried(i) && !(mu > 0)){ P.otherFr.push(i); return; }
 if(krIsKitchenLine(i)){
 var g = krGroupOf(i);
 if(g === 'panino'){ P.panino.push(i); if(mu > 0) P.menuFr.push(i); }
 else if(g === 'dolce') P.dolce.push(i);
 else if(mu > 0) P.menuFr.push(i);
 } else {
 try{ if(bpWorkCat(i).k === 'dolce') P.dolce.push(i); }catch(e){}
 }
 }catch(e){}
 });
 P.has = !!(P.kebabPz.length || P.panino.length || P.menuFr.length || P.pzFr.length || P.single.length || P.otherFr.length);
 return P;
}
function bpCucinaHtml(plan, mode, items, deliv){
 var KEB = [['kebabPz', '🍕', 'PIZZA KEBAB / CARNE'], ['panino', '🥙', 'PANINI & PIADINE']];
 var FR = [['menuFr', '🍟🥤', 'PATATINE MENU'], ['pzFr', '🍟', 'PATATINE SU PIZZA'], ['single', '🍟', 'PATATINE SINGOLE'], ['otherFr', '🍤', 'ALTRI FRITTI']];
 function grp(t){ return '<div style="display:flex;justify-content:space-between;margin:12px 0 2px;padding:5px 10px;border-radius:8px;background:#000;color:#fff;font-weight:950;letter-spacing:1px;font-size:.95em">' + t + '</div>'; }
 var out = '', k = bpKitchenHtml(plan, mode, KEB), f = bpKitchenHtml(plan, mode, FR);
 if(k) out += grp('🥙 KEBAB') + k;
 if(f) out += grp('🍟 FRITTI') + f;
 var rem = '';
 if(plan.dolce.length){
 rem += '<div class="kt-note" style="background:#fde7f3;border:2px solid #d444a3;font-weight:800">🍰 ' + plan.dolce.reduce(function(n, i){ return n + Number(i.quantity || 1); }, 0) + '× DOLCI <small>(' +
 plan.dolce.map(function(i){ return (Number(i.quantity || 1) > 1 ? i.quantity + '× ' : '') + esc(splitProductAndMods(i.product_name).baseName); }).join(' · ') + ')</small></div>';
 }
 try{ rem += bpDrinkRemind(items || [], deliv); }catch(e){}
 if(rem) out += grp('🔔 PROMEMORIA · DOLCI &amp; BEVANDE') + rem;
 return out;
}
function krIsKitchenLine(i){
 try{
 if(!i || bpIsSvc(i.product_name) || isPizzaItem(i)) return false;
 if(bpIsKitchenItem(i.product_name) || krIsFried(i)) return true; /* include Crocchette, American Fries, ecc. */
 /* v95: qualsiasi altro prodotto di cucina (falafel, gyros, nomi non in elenco...) entra comunque; le bibite no */
 var w = bpWorkCat(i);
 if(w.k !== 'panino' && w.k !== 'dolce') return false;
 return bpStation3(i.product_name) !== 'bevande';
 }catch(e){ return false; }
}
function krSinglePrice(i){ try{ var v = Number(i.unit_price); return isFinite(v) && v > 0 ? euro(v) : ''; }catch(e){ return ''; } }

/* === Helper: تحديد نوع العنصر للمطبخ === */
function bpIsKitchenItem(productName){
 let base = splitPMR(productName).baseName.toLowerCase();
 return /^men[uù]\s+(kebab|shawarma|panin|piadin|dolc|dolce|hot\s*dog)/.test(base) ||
 /kebab|shawarma|falafel|durum|panin|piadin|dolc|dolce|patatine|fritti|chips|hot\s*dog|hotdog|salsiccia/.test(base) ||
 /^fritti$|^patatine$|^chips$|^dolci$|^hot\s*dog$|^hotdog$/.test(base);
}

function isPizzaItem(i){
 try{ return bpWorkCat(i).k === 'pizza'; }catch(e){ return false; }
}

/* FASE 4: la comanda cucina si stampa solo se c'e' davvero qualcosa per la cucina (panini, piadine, pizza kebab, fritti/patatine, dolci). Solo pizze senza patatine o solo bevande = niente comanda. */
function bpHasKitchenItems(items){
 try{
 var K = bpKitchenSplit((items || []).filter(function(i){ return !bpIsSvc(i.product_name); }));
 if(K.kebabPz.length || K.panino.length || K.dolce.length || K.fritto.length || K.pzFries.length || K.menuPz.length) return true;
 var P = bpFriedPlan(items); return !!(P && P.total > 0);
 }catch(e){ return false; }
}
function bpAllergyBoxHtml(ALG){
 if(!ALG || !ALG.any) return '';
 return '<div class="rc-alg" style="margin:5px 6px;border:3px double #000;padding:4px 6px;text-align:center;color:#000">' +
 '<div style="font-size:15px;font-weight:950">*** ALLERGIE / SENZA GLUTINE ***</div>' +
 ALG.rows.map(function(r){ return '<div style="font-size:19px;font-weight:950;line-height:1.2">' + r.q + '× ' + esc(r.name) + ' <span style="border:2px solid #000;padding:0 4px">' + esc(r.tags.join(' · ')) + '</span></div>'; }).join('') +
 (ALG.note ? '<div style="font-size:17px;font-weight:950;line-height:1.2;margin-top:2px">NOTE: ' + esc(ALG.note) + '</div>' : '') +
 '<div style="font-size:15px;font-weight:950">*** ATTENZIONE ***</div></div>';
}

async function showDetails(o, quiet){
 currentPrintedOrder = o;
 let items=itemsByOrder.get(o.id);
 if(!items||!items.length){
 let {data,error}=await sb.from('order_items').select('*').eq('order_id',o.id);
 if(error){alert(error.message);return;}
 items=data||[];
 itemsByOrder.set(o.id,items);
 }
 
 /* === تحديد إذا كان في شغل مطبخ === */
 let hasKitchen = bpHasKitchenItems(items);
 
 try{ if(window.bpCc) await window.bpCc.load(o); }catch(e){}
 let html = buildReceiptHtml(o, items);
 /* ricevuta principale sempre; comanda cucina SOLO se ci sono prodotti per la cucina */
 if(hasKitchen){
 html += (window.bpShop ? window.bpShop.cutLineHtml() : '') + '<div class="bp-cut-sep" style="page-break-after:always;break-after:page;height:0;margin:0;padding:0;border:0;overflow:hidden"></div>' + buildKitchenReceiptHtml(o, items);
 }
 
 el('receiptContainer').innerHTML = html;
 if(!quiet) el('detailsModal').classList.remove('hidden');
}

/* ================= STAMPA DIRETTA SENZA PAGINA BIANCA (80mm & A4) ================= */
var currentPrintedOrder = null;
/* b35: printReceiptWindow = punto d'ingresso + livelli ordinati (bpAddPrintReceiptLayer) sopra bpPrintReceiptWindowBase.
   Un livello e' function(format, next). Dall'esterno all'interno: 30 numero/copia (COPIA?; se rifiuti NON chiama next),
   20 stampa diretta ESC/POS (se attiva NON chiama next; se fallisce richiama la base direttamente, non next),
   10 termica RawBT (se attiva e non occupata; se fallisce richiama la base). La base e' window.print(). */
var bpPrintReceiptLayers = [];
function bpAddPrintReceiptLayer(at, fn){ bpLayerAdd(bpPrintReceiptLayers, at, fn); }
/* b38.43: anteprima a schermo = ricevuta colorata classica; al momento della stampa (layer 40, il piu' esterno) si sostituisce con la versione COMPATTA bianco/nero e poi si ripristina */
bpAddPrintReceiptLayer(40, function(format, next){
 var rc = null, saved = null, restore = function(){ try{ if(rc && saved !== null) rc.innerHTML = saved; }catch(e){} };
 try{
  if(bpReceiptStyle() === 'legacy' || format !== '80mm') return next(format); /* b38.45: compatto, Ibrido 1 e 2 usano l'HTML compatto per la stampa a immagine */
  var po = currentPrintedOrder, its = po ? itemsByOrder.get(po.id) : null;
  rc = document.getElementById('receiptContainer');
  if(!po || !its || !rc) return next(format);
  var h = buildCompactReceiptHtml(po, its);
  if(!h) return next(format);
  if(bpHasKitchenItems(its)){ var k = buildCompactKitchenHtml(po, its); if(k) h += (window.bpShop ? window.bpShop.cutLineHtml() : '') + '<div class="bp-cut-sep" style="page-break-after:always;break-after:page;height:0;margin:0;padding:0;border:0;overflow:hidden"></div>' + k; }
  saved = rc.innerHTML; rc.innerHTML = h;
 }catch(e){ try{ bpWarn(e); }catch(e2){} restore(); saved = null; return next(format); }
 var r; try{ r = next(format); }catch(e){ restore(); throw e; }
 return Promise.resolve(r).then(function(v){ restore(); return v; }, function(e){ restore(); throw e; });
});
/* b38.44: l'anteprima a schermo ha il suo stile (#bpPvCss); durante QUALSIASI stampa (layer 50 = il piu' esterno) lo stile si spegne e la stampa resta identica a prima */
bpAddPrintReceiptLayer(50, function(format, next){
 var rc = null, off = function(){ try{ if(rc) rc.classList.remove('bp-pv-off'); }catch(e){} };
 try{ rc = document.getElementById('receiptContainer'); if(rc) rc.classList.add('bp-pv-off'); }catch(e){}
 var r; try{ r = next(format); }catch(e){ off(); throw e; }
 return Promise.resolve(r).then(function(v){ off(); return v; }, function(e){ off(); throw e; });
});
try{ window.addEventListener('afterprint', function(){ var rc = document.getElementById('receiptContainer'); if(rc && !window.__bpPrinting) setTimeout(function(){ try{ rc.classList.remove('bp-pv-off'); }catch(e){} }, 400); }); }catch(e){}
function bpPrintReceiptWindowRun(format){
var ls = bpPrintReceiptLayers.slice();
function from(k){ return function(f){ return k < 0 ? bpPrintReceiptWindowBase(f) : ls[k].fn(f, from(k - 1)); }; }
return from(ls.length - 1)(format);
}
function printReceiptWindow(format){ return bpPrintReceiptWindowRun(format); }
function bpPrintReceiptWindowBase(format){
 // formato pagina (ex v25-print)
 var st = document.getElementById('bpPageStyle');
 if(!st){ st = document.createElement('style'); st.id = 'bpPageStyle'; document.head.appendChild(st); }
 st.textContent = format === '80mm' ? '@page{size:80mm auto;margin:2mm}' : '@page{size:A4;margin:10mm}';
 let container = el('receiptContainer');
 if(format === '80mm'){
 container.style.maxWidth = '76mm';
 } else {
 container.style.maxWidth = '100%';
 }
 window.print();
 // dopo la stampa un ordine "Nuovo" passa a "In preparazione"
 if(currentPrintedOrder && /^\d+$/.test(String(currentPrintedOrder.id)) && normStatus(currentPrintedOrder.status) === 'Nuovo' && !bpDayTag(currentPrintedOrder)){ /* b38.531: محجوز ليوم تاني يفضل «Nuovo» لحد يومه */
 updateOrderStatus(currentPrintedOrder.id, 'In preparazione');
 }
}

function closeDetailsModal(){el('detailsModal').classList.add('hidden');}

function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

(async()=>{
 if(connect()){
 try{
 let {data}=await sb.auth.getSession();
 if(data?.session)showApp(data.session.user);
 }catch(e){ bpWarn(e); }
 }
})();

/* ===== v18 START ===== */
(function(){
 if(window.__rdV18) return; window.__rdV18 = true;
 var pb = document.querySelector(".dropdown-pos-box"); if(pb) pb.id = "pkProdBox";
 function wrap(elId, accId, title, sumFn){
 try{
 var n = el(elId); if(!n || n.closest(".rd-acc")) return;
 var par = n.parentNode, ref = n.nextSibling;
 var acc = rdAcc(accId, title, [n], {});
 par.insertBefore(acc, ref);
 var s = el(accId + "Sum");
 if(s) bpEvery(function(){ try{ var t = sumFn(); try{ if(t && window.BPAR && BPAR.isOn && BPAR.isOn()) t = BPAR.tr(t); }catch(e){} /* b38.14: già tradotto, niente ping-pong IT/AR */ if(s.textContent !== t) s.textContent = t; }catch(e){ bpWarn(e); } }, 700);
 }catch(e){ console.error("v18", e); }
 }
 var pcs = function(){ var n = 0; cart.forEach(function(i){ n += i.qty; }); return n; };
 /* لإضافة أو حذف قسم عدّل هذه القائمة: [id العنصر، id القسم، العنوان، دالة الملخص] */
 var LIST = [
 ["pkProdBox", "bpAccProd", "<span>🍕 Menu prodotti</span>", function(){ var p = getSelectedDropdownProduct(); return p ? p.name + " · " + euro(p.price_normal) : "Scegli prodotto"; }],
 ["cart", "bpAccCart", "<span>🛒 Articoli nel carrello</span>", function(){ return pcs() ? pcs() + " pz · " + euro(getGrandTotal()) : "Vuoto"; }],
 ["allOrders", "bpAccAll", "<span>🕒 Elenco ordini</span>", function(){ return (window.__storDayCount != null ? window.__storDayCount : orders.length) + " ordini"; }],
 ["menuStats", "bpAccStats", "<span>📊 Statistiche menu</span>", function(){ return allMenu.length + " prodotti"; }],
 ["adminMenuList", "bpAccList", "<span>🍕 Lista prodotti</span>", function(){ return allMenu.length + " prodotti"; }],
 ["cassaTopProducts", "bpAccTop", "<span>🏆 Più venduti</span>", function(){ return ""; }],
 ["cassaBreakdown", "bpAccBrk", "<span>📊 Stato &amp; pagamento</span>", function(){ return ""; }]
 ];
 LIST.forEach(function(x){ wrap(x[0], x[1], x[2], x[3]); });
})();
/* ===== v18 END ===== */

/* ===== v19 START ===== */
(function(){
 if(window.__rdV19) return; window.__rdV19 = true;
 var css = [
 "#ordersTab .topline{flex-wrap:wrap!important}",
 "html:not(.x) body #ordersTab .topline button{white-space:normal!important}",
 ".sort-toggle-bar{display:flex!important;width:100%}",
 "html:not(.x) body .sort-toggle-bar button{flex:1 1 0;white-space:normal;line-height:1.2;padding:6px 8px}",
 "html:not(.x) body .status-filters button{flex:1 1 auto;white-space:normal;padding:6px 10px;line-height:1.2}",
 "html:not(.x) body .status-bar{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px;overflow:visible!important;flex-wrap:wrap!important}",
 "html:not(.x) body .status-btn{flex:none;white-space:normal;line-height:1.2;padding:6px 8px;font-size:calc(var(--fs)*.78)!important;min-height:40px}",
 ".order-right{flex-wrap:wrap!important}",
 ".order-right>*{flex:1 1 150px;min-width:0}",
 "html:not(.x) body .order-right button{white-space:normal;line-height:1.2}",
 ".route-select-btn{white-space:normal;text-align:center}",
 ".urgency-radar-banner>div:last-child{flex-wrap:wrap}",
 "html:not(.x) body .urgency-radar-banner button,html:not(.x) body .route-builder button{white-space:normal;line-height:1.2}",
 ".mobile-cart-bar{touch-action:none;-webkit-user-select:none;user-select:none}",
 "#bpCartHide{min-height:0!important;width:34px;height:34px;padding:0!important;border-radius:50%;background:#ffffff2e;color:#fff;font-size:16px!important;flex:0 0 auto;margin-inline-start:8px}",
 "#bpCartBubble{display:none;font-weight:900}",
 ".mobile-cart-bar.bp-moved:not(.bp-mini){width:min(94vw,460px)}",
 ".mobile-cart-bar.bp-mini{right:auto!important;width:auto!important;padding:10px 16px!important;border-radius:99px}",
 ".mobile-cart-bar.bp-mini>*:not(#bpCartBubble){display:none!important}",
 ".mobile-cart-bar.bp-mini #bpCartBubble{display:inline}"
 ].join("");
 var st = document.createElement("style"); st.id = "bpV19css"; st.textContent = css; document.head.appendChild(st);
 var b = el("mobileCartBar"); if(!b) return;
 var KEY = "bp_cartbar", cfg = {x: null, y: null, mini: false};
 try{ var r = JSON.parse(localStorage.getItem(KEY) || "null"); if(r) cfg = r; }catch(e){ bpWarn(e); }
 function save(){ try{ localStorage.setItem(KEY, JSON.stringify(cfg)); }catch(e){ bpWarn(e); } }
 var hide = document.createElement("button"); hide.type = "button"; hide.id = "bpCartHide"; hide.textContent = "✕"; hide.title = "Nascondi";
 var bub = document.createElement("span"); bub.id = "bpCartBubble"; bub.innerHTML = '🛒 <b id="bpCartCnt">0</b>';
 b.appendChild(hide); b.appendChild(bub);
 function place(){
 var moved = cfg.x != null && cfg.y != null;
 b.classList.toggle("bp-mini", !!cfg.mini);
 b.classList.toggle("bp-moved", moved);
 if(!moved){ b.style.left = ""; b.style.top = ""; b.style.right = ""; b.style.bottom = ""; return; }
 var w = b.offsetWidth || 200, h = b.offsetHeight || 50;
 var x = Math.min(Math.max(0, cfg.x), Math.max(0, window.innerWidth - w));
 var y = Math.min(Math.max(0, cfg.y), Math.max(0, window.innerHeight - h));
 b.style.left = x + "px"; b.style.top = y + "px"; b.style.right = "auto"; b.style.bottom = "auto";
 }
 var sx, sy, ox, oy, drag = false, moved = false;
 b.addEventListener("pointerdown", function(e){
 if(e.target === hide) return;
 var r = b.getBoundingClientRect();
 sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top; moved = false; drag = true;
 try{ b.setPointerCapture(e.pointerId); }catch(_){ bpWarn(_); }
 });
 b.addEventListener("pointermove", function(e){
 if(!drag) return;
 var dx = e.clientX - sx, dy = e.clientY - sy;
 if(!moved && Math.abs(dx) + Math.abs(dy) < 8) return;
 moved = true; cfg.x = ox + dx; cfg.y = oy + dy; place(); e.preventDefault();
 });
 function end(){ if(!drag) return; drag = false; if(moved){ save(); window.__bpDragAt = Date.now(); } }
 b.addEventListener("pointerup", end); b.addEventListener("pointercancel", end);
 b.addEventListener("click", function(e){
 if(e.target === hide){ e.stopImmediatePropagation(); e.preventDefault(); cfg.mini = true; save(); place(); return; }
 if(Date.now() - (window.__bpDragAt || 0) < 350){ e.stopImmediatePropagation(); e.preventDefault(); return; }
 if(cfg.mini){ e.stopImmediatePropagation(); e.preventDefault(); cfg.mini = false; save(); place(); return; }
 var a = el("bpAccCart"); if(a) a.open = true;
 }, true);
 window.addEventListener("resize", place);
 bpEvery(function(){ var n = 0; try{ cart.forEach(function(i){ n += i.qty; }); }catch(e){ bpWarn(e); } var c = el("bpCartCnt"); if(c && c.textContent !== String(n)) c.textContent = n; }, 700);
 place();
})();
