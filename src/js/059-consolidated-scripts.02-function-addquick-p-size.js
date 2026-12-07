function addQuick(p, size){
 var isMaxi = size === "Maxi" && p.price_maxi != null && Number(p.price_maxi) > 0;
 var sz = isMaxi ? "Maxi" : "Normale", price = pkSizePrice(p, sz), key = p.id + "-" + sz + "-base", ex = cart.get(key);
 if(ex) ex.qty += 1;
 else cart.set(key, {menu_id: p.id, name: p.name, category: p.category || "", baseDesc: p.description || "", size: sz, basePrice: price, extraPrice: 0, price: price, qty: 1, removedIngs: [], addedIngs: [], itemNote: ""});
 renderCart();
}
function minusQuick(p){
 var found = null;
 cart.forEach(function(it, k){ if(!found && String(it.menu_id) === String(p.id) && !it.menu && !it.removedIngs.length && !it.addedIngs.length && !it.extraPrice) found = k; });
 if(!found) cart.forEach(function(it, k){ if(!found && String(it.menu_id) === String(p.id) && !it.removedIngs.length && !it.addedIngs.length && !it.extraPrice) found = k; });
 if(!found) return;
 var it = cart.get(found); it.qty -= 1; if(it.qty <= 0) cart.delete(found);
 renderCart();
}
function qtyInCart(p){ var n = 0; cart.forEach(function(it){ if(String(it.menu_id) === String(p.id)) n += it.qty; }); return n; }
function selectProduct(id){
 category = "Tutti"; el("categorySelect").value = "Tutti"; el("ddQuickFilterInput").value = "";
 populateProductDropdown();
 el("productDropdownSelect").value = String(id);
 onProductDropdownChange();
}
function pkCartSummary(){
 var n = 0; cart.forEach(function(it){ n += it.qty; });
 el("pkSum").innerHTML = '🛒 <b>' + n + '</b> pz &nbsp; <span class="pk-totl">Totale</span> <span class="pk-price big blue">' + euro(getGrandTotal()) + '</span>';
}
function openProductPickerLegacy(){
 pkOpen();
 el("pkTitle").textContent = "🍕 Menu · tocca + per aggiungere";
 var menu = getActiveMenu(), q = "", cats = [];
 menu.forEach(function(p){ var c = p.category || "Menu"; if(cats.indexOf(c) < 0) cats.push(c); });
 cats.sort(function(a, b){ return window.bpCatCmp ? window.bpCatCmp(a, b) : (catRank(a) - catRank(b) || a.localeCompare(b, "it")); });
 var cat = cats[0] || "";
 var chipsOpen = true;
 el("pkTop").className = "pk-top";
 el("pkTop").onclick = null;
 el("pkTop").innerHTML = '<div class="pk-searchrow"><input id="pkSearch" class="pk-search" placeholder="🔍 Cerca (es. diav, keb, coca)..."><button type="button" class="pk-mic" id="pkMicSearch">🎤 Cerca a voce</button><button type="button" class="pk-mic add" id="pkMicAdd">🎙️ Aggiungi a voce</button></div><button type="button" class="pk-chip on pk-catbar" id="pkCatBar"></button><div class="pk-curtain" id="pkCurtain"><div class="pk-chips" id="pkChips"></div></div>';
 function count(c){ return menu.filter(function(p){ return (p.category || "Menu") === c; }).length; }
 function applyCurtain(){
 var bar = el("pkCatBar"), cur = el("pkCurtain"); if(!bar || !cur) return;
 cur.classList.toggle("closed", !chipsOpen);
 bar.innerHTML = chipsOpen
 ? "📂 Scegli categoria <span class='pk-cchg'>chiudi ▴</span>"
 : catIcon(cat) + " " + esc(cat) + " <i class='pk-bdg'>" + count(cat) + "</i><span class='pk-cchg'>cambia ▾</span>";
 }
 function drawChips(){
 el("pkChips").innerHTML = cats.map(function(c){
 return '<button type="button" class="pk-chip' + (c === cat ? " on" : "") + '" data-c="' + esc(c) + '">' + catIcon(c) + " " + esc(c) + ' <i class="pk-bdg">' + count(c) + '</i></button>';
 }).join("");
 applyCurtain();
 }
 function prow(p){
 var ings = parseIngredients(p.description).join(", "), n = qtyInCart(p);
 var maxi = (p.price_maxi != null && Number(p.price_maxi) > 0) ? '<button type="button" class="pk-add maxi" data-add="Maxi"><small>＋ Maxi</small><span class="pk-price">' + euro(p.price_maxi) + '</span></button>' : '';
 return '<div class="pk-row' + (n ? " has" : "") + '" data-id="' + esc(p.id) + '"><div class="pk-rinfo"><div class="pk-rname"><span class="pk-ico">' + prodIcon(p) + '</span><span>' + esc(p.name) + '</span>' + (n ? '<span class="pk-qty">×' + n + '</span>' : '') + '</div>' + (ings ? '<div class="pk-sub">' + esc(ings) + '</div>' : '') + '</div><div class="pk-ract">' + (n ? '<button type="button" class="secondary pk-minus" data-minus>−</button>' : '') + '<button type="button" class="pk-add" data-add="Normale"><small>＋ Normale</small><span class="pk-price">' + euro(p.price_normal) + '</span></button>' + maxi + '<button type="button" class="secondary pk-cust" data-cust title="Personalizza ingredienti">⚙️</button></div></div>';
 }
 function drawList(keep){
 var b = el("pkBody"), st = keep ? b.scrollTop : 0, groups = {}, order = [];
 menu.filter(function(p){
 if(!q && (p.category || "Menu") !== cat) return false;
 return !q || (p.name + " " + (p.description || "")).toLowerCase().indexOf(q) >= 0;
 }).forEach(function(p){ var g = p.category || "Menu"; if(!groups[g]){ groups[g] = []; order.push(g); } groups[g].push(p); });
 order.sort(function(x, y){ return window.bpCatCmp ? window.bpCatCmp(x, y) : (catRank(x) - catRank(y) || x.localeCompare(y, "it")); });
 b.innerHTML = order.length ? order.map(function(g){ return (q ? '<div class="pk-group">' + esc(g) + '</div>' : '') + groups[g].map(prow).join(""); }).join("") : '<p class="muted">Nessun prodotto trovato.</p>';
 b.scrollTop = st;
 }
 el("pkCatBar").onclick = function(){ chipsOpen = !chipsOpen; applyCurtain(); };
 el("pkChips").onclick = function(e){
 var c = e.target.closest("[data-c]"); if(!c) return;
 cat = c.getAttribute("data-c"); chipsOpen = false; q = ""; el("pkSearch").value = "";
 drawChips(); drawList(false); b_top();
 };
 function b_top(){ try{ el("pkBody").scrollTop = 0; }catch(e){ bpWarn(e); } }
 el("pkSearch").oninput = function(){ q = this.value.toLowerCase().trim(); if(q){ chipsOpen = true; } applyCurtain(); drawList(false); };
 var recS = null, recA = null;
 el("pkMicSearch").onclick = function(){
 var bt = this; if(recS){ try{ recS.stop(); }catch(e){ bpWarn(e); } return; }
 recS = pkListen(function(t){ el("pkSearch").value = t; q = t.toLowerCase().trim(); drawList(false); }, function(on){ bt.classList.toggle("on", on); if(!on) recS = null; });
 };
 el("pkMicAdd").onclick = function(){
 var bt = this; if(recA){ try{ recA.stop(); }catch(e){ bpWarn(e); } return; }
 recA = pkListen(function(t, fin){
 if(!fin){ pkMsg("🎙️ " + t); return; }
 var n0 = 0, n1 = 0; cart.forEach(function(it){ n0 += it.qty; });
 processSpokenOrder(t, false);
 cart.forEach(function(it){ n1 += it.qty; });
 pkMsg(n1 > n0 ? "✅ Aggiunti " + (n1 - n0) + " pz · «" + t + "»" : "❌ Nessun prodotto riconosciuto in «" + t + "»", true);
 drawList(true); pkCartSummary();
 }, function(on){ bt.classList.toggle("on", on); if(!on) recA = null; });
 };
 el("pkBody").onclick = function(e){
 var row = e.target.closest("[data-id]"); if(!row) return;
 var id = row.getAttribute("data-id"), p = menu.filter(function(x){ return String(x.id) === id; })[0];
 if(!p) return;
 var a = e.target.closest("[data-add]");
 if(a){ addQuick(p, a.getAttribute("data-add")); drawList(true); pkCartSummary(); return; }
 if(e.target.closest("[data-minus]")){ minusQuick(p); drawList(true); pkCartSummary(); return; }
 if(e.target.closest("[data-cust]")){ selectProduct(id); pkClose(); pkDd("senza"); }
 };
 drawChips(); drawList(false); pkCartSummary();
}
function refreshProductButton(){
 try{ refreshComposer(); }catch(e){ bpWarn(e); }
 var b = el("pkProductBtn"); if(!b) return;
 var p = getSelectedDropdownProduct();
 b.innerHTML = p ? '<span class="pk-bico">' + prodIcon(p) + '</span><span class="pk-btxt"><b>' + esc(p.name) + '</b><small>' + esc(p.category || "") + ' · tocca per aprire il menu</small></span><span class="pk-bprice">' + euro(p.price_normal) + '</span>' : '<span class="pk-bico">🍕</span><span class="pk-btxt"><b>Apri il menu…</b></span>';
}
function pkDd(tab){
 var p = getSelectedDropdownProduct();
 if(!p){ alert("Scegli prima un prodotto"); return; }
 openIngPicker({tab: tab, product: p, baseIngs: parseIngredients(p.description), added: ddAddedIngs, removed: ddRemovedIngs, controls: true, confirmText: "🛒 Aggiungi al carrello",
 totalFn: function(){ return (pkSizePrice(p, el("ddSizeSelect").value) + Number(el("ddExtraPriceSelect").value || 0)) * Number(el("ddQtySelect").value || 1); },
 onChange: function(){ renderDropdownBuilderMods(); syncExtraPrice(ddAddedIngs, "ddExtraPriceSelect"); updateDropdownBuilderPrice(); },
 onConfirm: function(){ addFromDropdownBuilderToCart(); }});
}
function pkCart(tab){
 var it = cart.get(activeCartKey); if(!it) return;
 openIngPicker({tab: tab, product: it, baseIngs: parseIngredients(it.baseDesc), added: tempAddedIngs, removed: tempRemovedIngs, sizeLabel: it.size, confirmText: "✅ Conferma modifiche",
 totalFn: function(){ return (it.basePrice + Number(el("cartExtraPrice").value || 0)) * it.qty; },
 onChange: function(){ renderCartIngModalContent(it); syncExtraPrice(tempAddedIngs, "cartExtraPrice"); },
 onConfirm: function(){ saveCartIngCustomization(); }});
}
function pkMsg(t, auto){
 var m = el("pkMsg"); if(!m) return;
 m.textContent = t; m.classList.remove("hidden");
 if(auto){ clearTimeout(pkMsg._t); pkMsg._t = setTimeout(function(){ m.classList.add("hidden"); }, 5000); }
}
var PK_DIG = {zero:"0",uno:"1",una:"1",due:"2",tre:"3",quattro:"4",cinque:"5",sei:"6",sette:"7",otto:"8",nove:"9"};
function pkListen(onText, onState, opt){
 var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
 if(!SR){ alert("Il riconoscimento vocale non è supportato da questo browser. Usa il microfono 🎤 della tastiera."); return null; }
 var r = new SR(); r.lang = bpVoiceLang(); r.interimResults = true; r.continuous = false; r.maxAlternatives = 5;
 if(opt && opt.silence) r.bpSilenceMs = opt.silence; /* b38.10: resta in ascolto nelle pause brevi (vedi bp-v85-voice) */
 r.onresult = function(e){ var t = ""; for(var i = 0; i < e.results.length; i++){ var x = String(e.results[i][0].transcript || "").trim(); if(x) t += (t ? " " : "") + x; } onText(t, e.results[e.results.length - 1].isFinal); }; /* b38.10: frasi separate da uno spazio («diavola» + «due coche») */
 r.onend = function(){ onState(false); }; r.onerror = function(){ onState(false); };
 try{ r.start(); onState(true); }catch(err){ onState(false); return null; }
 return r;
}
/* b38.10: «🗑️ Cancella tutto»: un tocco, subito. Ferma il microfono, svuota il testo dell'ordine e la ricerca del menu (senza ridisegni lettera per lettera).
   Carrello, cliente e log voce restano come sono. */
function bpClearAll(){
 try{ if(typeof isListeningOrder !== "undefined" && isListeningOrder && voiceRec){ try{ voiceRec.onend = voiceRec.onerror = null; voiceRec.abort(); }catch(e){} isListeningOrder = false; var vb = el("voiceOrderBox"), vbt = el("voiceOrderBtn"); if(vb) vb.classList.remove("listening"); if(vbt){ vbt.classList.remove("listening"); vbt.textContent = "🎙️ Parla Ora"; } } }catch(e){ bpWarn(e); }
 try{ if(window.bpVoice && window.bpVoice.cancel) window.bpVoice.cancel(); }catch(e){ bpWarn(e); }
 var ta = el("voiceSmartInput"); if(ta){ ta.value = ""; try{ ta.dispatchEvent(new Event("input", {bubbles: true})); }catch(e){} }
 try{ el("voiceTranscriptBar").classList.add("hidden"); }catch(e){}
 var q = el("bpmQ"); if(q && q.value){ q.value = ""; try{ q.dispatchEvent(new Event("input", {bubbles: true})); }catch(e){} }
 try{ setVoiceMsg("🗑️ Testo cancellato · اتمسح", ""); }catch(e){}
 if(ta){ try{ ta.focus(); }catch(e){} }
}
window.bpClearAll = bpClearAll;
function attachMic(id, kind, inline){
 var inp = el(id); if(!inp || inp.getAttribute("data-mic")) return;
 inp.setAttribute("data-mic", "1");
 var b = document.createElement("button"); b.type = "button"; b.className = "mic-btn" + (inline ? " inline" : ""); b.textContent = "🎤"; b.title = "Dettatura vocale";
 if(inline){ inp.parentNode.insertBefore(b, inp.nextSibling); }
 else { var f = inp.closest(".field") || inp.parentNode; f.appendChild(b); inp.classList.add("has-mic"); }
 var rec = null, baseTxt = "";
 b.onclick = function(){
 if(rec){ try{ rec.stop(); }catch(e){ bpWarn(e); } return; }
 baseTxt = kind === "notes" ? (inp.value ? inp.value + " " : "") : "";
 rec = pkListen(function(t){
 var v = t;
 if(kind === "phone") v = bpArDigits(t).toLowerCase().replace(/[a-z]+/g, function(w){ return PK_DIG[w] != null ? PK_DIG[w] : w; }).replace(/[^\d+]/g, "");
 else if(kind === "name") v = t.replace(/\b\w/g, function(c){ return c.toUpperCase(); });
 inp.value = baseTxt + v;
 inp.dispatchEvent(new Event("input", {bubbles: true}));
 }, function(on){ b.classList.toggle("on", on); if(!on) rec = null; });
 };
}
function pad2(n){ return (n < 10 ? "0" : "") + n; }
function refreshTimeBtn(){
 var b = el("pkTimeBtn"); if(!b) return;
 var t = getSelectedDeliveryTime(), main, sub;
 if(t === "Prima possibile"){ main = "⚡ Subito"; sub = "Prima possibile · tocca per cambiare"; }
 else {
 var m = t.match(/^(\d{2}):(\d{2})$/), d = new Date();
 var diff = m ? (Number(m[1]) * 60 + Number(m[2])) - (d.getHours() * 60 + d.getMinutes()) : 0;
 main = t; sub = (diff >= 0 ? "tra " + diff + " min" : "orario già passato") + " · tocca per cambiare";
 }
 b.innerHTML = '<span class="pk-bico">⏰</span><span class="pk-btxt"><b>' + main + '</b><small>' + sub + '</small></span>';
}
function openTimePicker(){
 pkOpen();
 el("pkRoot").classList.add("pk-tm");
 el("pkTitle").textContent = "⏰ Orario di consegna / ritiro · المواعيد";
 el("pkTop").className = "pk-top pk-timetop"; el("pkTop").onclick = null;
 
 // Setup Future Date Strip in pkStrip
 var strip = el("pkStrip");
 if(strip){
  strip.classList.remove("hidden");
  var __tn = new Date(), todayStr = __tn.getFullYear() + '-' + pad2(__tn.getMonth() + 1) + '-' + pad2(__tn.getDate());
  var curDate = (el("orderScheduledDate") && el("orderScheduledDate").value) ? el("orderScheduledDate").value : todayStr;
  var curSched = (el("orderIsScheduled") && el("orderIsScheduled").checked) ? true : false;
  
  strip.innerHTML = '<div style="display:flex;align-items:center;gap:8px;width:100%;font-size:12.5px;font-weight:800;flex-wrap:wrap">' +
   '<span class="pk-dlab">📅 تاريخ الاستلام</span>' +
   '<input id="pkScheduledDate" type="date" value="' + curDate + '" style="padding:4px 8px;border-radius:6px;border:1px solid #cbd5e1;font-weight:700" onchange="syncPkSchedule()">' +
   '<label style="display:flex;align-items:center;gap:4px;cursor:pointer;margin-inline-start:auto">' +
   '<input id="pkIsPreOrder" type="checkbox" ' + (curSched ? 'checked' : '') + ' style="width:16px;height:16px" onchange="syncPkSchedule()">' +
   '<span style="color:#b42318">حجز مسبق (Pre-Order)</span>' +
   '</label>' +
   '</div>';
 }
 var cur = getSelectedDeliveryTime();
 var hour = /^\d{2}:/.test(cur) ? cur.slice(0, 2) : pad2(Math.min(23, Math.max(11, new Date().getHours())));
 function plus(n){
 var d = new Date(Date.now() + n * 60000), h = d.getHours(), m = Math.ceil(d.getMinutes() / 15) * 15;
 if(m === 60){ h++; m = 0; }
 if(h < 11){ h = 11; m = 0; }
 if(h > 23 || (h === 23 && m > 45)){ h = 23; m = 45; }
 return pad2(h) + ":" + pad2(m);
 }
 function apply(t){
 if(t === "asap"){ el("deliveryHour").value = "Prima possibile"; onTimeHourChange(); }
 else { el("deliveryHour").value = t.slice(0, 2); onTimeHourChange(); var __ms = el("deliveryMinute"), __mm = t.slice(3, 5);
  if(!Array.prototype.some.call(__ms.options, function(o){ return o.value === __mm; })){ var __op = document.createElement("option"); __op.value = __mm; __op.textContent = ":" + __mm; __ms.appendChild(__op); }
  __ms.value = __mm; }
 refreshTimeBtn(); pkClose();
 }
 var Q = [["15", 15], ["30", 30], ["45", 45], ["1h", 60], ["1h30", 90]];
 function parseCustom(v){ v = String(v || "").trim(); var m, h, mm;
  if((m = /^(\d{1,2})[:.,h](\d{1,2})$/.exec(v))){ h = +m[1]; mm = +m[2]; }
  else if(/^\d{3,4}$/.test(v)){ h = +v.slice(0, v.length - 2); mm = +v.slice(-2); }
  else if(/^\d{1,2}$/.test(v)){ h = +hour; mm = +v; }
  else return null;
  if(mm > 59) return null; if(h >= 1 && h <= 10) h += 12; if(h < 11 || h > 23) return null;
  return pad2(h) + ":" + pad2(mm); }
 function draw(){
 cur = getSelectedDeliveryTime();
 var h = '<div class="pk-chips pk-qrow"><button type="button" class="pk-chip q' + (cur === "Prima possibile" ? " on" : "") + '" data-t="asap">⚡ Subito</button>';
 Q.forEach(function(x){ var t = plus(x[1]); h += '<button type="button" class="pk-chip q" data-t="' + t + '">+' + x[0] + ' <b>' + t + '</b></button>'; });
 h += '</div><div class="pk-tabs pk-hours">';
 for(var i = 11; i <= 23; i++){ var hh = pad2(i); h += '<button type="button" class="pk-tab' + (hh === hour ? " on" : "") + '" data-h="' + hh + '">' + hh + '</button>'; }
 h += '</div>';
 el("pkTop").innerHTML = h;
 var on = el("pkTop").querySelector(".pk-hours .on"); if(on && on.scrollIntoView) on.scrollIntoView({inline: "center", block: "nearest"});
 var now = new Date(), nowM = now.getHours() * 60 + now.getMinutes(), nh = Number(hour);
 var labs = [["00", "in punto", ""], ["15", "e un quarto", ""], ["30", "e mezza", ""], ["45", "meno un quarto", ""]];
 el("pkBody").innerHTML = '<div class="pk-hint">Ore <b>' + hour + '</b> — scegli i minuti</div><div class="pk-grid pk-times">' + labs.map(function(l){
 var t = hour + ":" + l[0], past = (nh * 60 + Number(l[0])) < nowM;
 return '<button type="button" class="pk-tile tm' + (t === cur ? " sel" : "") + (past ? " past" : "") + '" data-t="' + t + '"><span class="pk-time">' + t + '</span><span class="pk-sub2">' + l[1] + '</span><span class="pk-sub2 ar">' + l[2] + '</span></button>';
 }).join("") + '</div>' +
  '<div class="pk-hint pk-hint2">Altri minuti · دقائق أخرى</div><div class="pk-minrow">' + ["05","10","20","25","35","40","50","55"].map(function(m){ var t = hour + ":" + m, past = (nh * 60 + Number(m)) < nowM; return '<button type="button" class="pk-chip pk-mchip' + (t === cur ? " on" : "") + (past ? " past" : "") + '" data-t="' + t + '">:' + m + '</button>'; }).join("") + '</div>' +
  '<div class="pk-custom"><input id="pkMinIn" type="text" inputmode="numeric" autocomplete="off" placeholder="Scrivi: 50  ·  1:10  ·  1250"><button type="button" id="pkMinOk" disabled>OK</button></div><div class="pk-mprev" id="pkMinPrev">Scrivi i minuti (es. 50) oppure l ora intera (es. 1:10)</div>';
 el("pkSum").innerHTML = '⏰ <b>' + (cur === "Prima possibile" ? "Subito" : cur) + '</b>';
 }
 el("pkTop").onclick = function(e){
 var q = e.target.closest("[data-t]"); if(q){ apply(q.getAttribute("data-t")); return; }
 var hb = e.target.closest("[data-h]"); if(hb){ hour = hb.getAttribute("data-h"); draw(); }
 };
 el("pkBody").onclick = function(e){ var t = e.target.closest("[data-t]"); if(t) apply(t.getAttribute("data-t")); };
 el("pkBody").oninput = function(e){ if(e.target.id !== "pkMinIn") return; var t = parseCustom(e.target.value), ok = el("pkMinOk"), pv = el("pkMinPrev");
  if(t){ ok.disabled = false; ok.setAttribute("data-t", t); pv.innerHTML = '→ <b>' + t + '</b>'; } else { ok.disabled = true; ok.removeAttribute("data-t"); pv.textContent = e.target.value ? "Orario non valido (11–23)" : "Scrivi i minuti (es. 50) oppure l ora intera (es. 1:10)"; } };
 el("pkBody").onkeydown = function(e){ if(e.key === "Enter" && e.target.id === "pkMinIn"){ var ok = el("pkMinOk"); if(ok && !ok.disabled) apply(ok.getAttribute("data-t")); } };
 draw();
}
function enhancePosExtras(){
 try{
 var mv = document.querySelector('meta[name="viewport"]');
 if(mv) mv.setAttribute("content", window.bpVpNormal ? window.bpVpNormal() : "width=device-width,initial-scale=1,minimum-scale=0.5,maximum-scale=5,user-scalable=yes,viewport-fit=cover");
 var ui = Number(localStorage.getItem("bp_ui") || 1) || 1;
 var setUi = function(v){ ui = Math.max(0.8, Math.min(1.5, Math.round(v * 10) / 10)); document.documentElement.style.setProperty("--ui", String(ui)); try{ localStorage.setItem("bp_ui", String(ui)); }catch(e){ bpWarn(e); } };
 setUi(ui);
 var ub = el("userBar");
 if(ub && !el("pkUiMinus")){
 var mi = document.createElement("button"); mi.type = "button"; mi.id = "pkUiMinus"; mi.className = "secondary btn-sm"; mi.textContent = "A−"; mi.onclick = function(){ setUi(ui - 0.1); };
 var pl = document.createElement("button"); pl.type = "button"; pl.id = "pkUiPlus"; pl.className = "secondary btn-sm"; pl.textContent = "A+"; pl.onclick = function(){ setUi(ui + 0.1); };
 ub.insertBefore(pl, ub.firstChild); ub.insertBefore(mi, ub.firstChild);
 }
 var tw = el("deliveryHour").closest(".time-two-cols");
 if(tw && !el("pkTimeBtn")){
 var tb = document.createElement("button"); tb.type = "button"; tb.id = "pkTimeBtn"; tb.className = "pk-bigbtn pk-timebtn"; tb.onclick = function(){ openTimePicker(); };
 tw.parentNode.insertBefore(tb, tw); tw.classList.add("hidden");
 var lb = tw.parentNode.querySelector("label"); if(lb) lb.textContent = "⏰ Orario richiesto";
 refreshTimeBtn(); bpEvery(refreshTimeBtn, 1000);
 }
 attachMic("customer", "name"); attachMic("phone", "phone"); attachMic("address", "text"); attachMic("notes", "notes");
 attachMic("adminSearch", "text"); attachMic("customExtraInput", "text", true); attachMic("newIngInput", "text", true);
 enhanceRedesign();
 enhanceNav();
 enhanceTimers();
 }catch(e){ console.error("enhancePosExtras", e); }
}
function rdTry(fn){ try{ fn(); }catch(e){ console.error("redesign", e); } }
function refreshComposer(){
 var chips = el("pkIngChips"); if(!chips) return;
 var p = getSelectedDropdownProduct(), sSel = el("ddSizeSelect"), qSel = el("ddQtySelect");
 if(!p){ var sm0 = el("rdAccIngSum"); if(sm0) sm0.textContent = ""; chips.innerHTML = ""; el("pkSizeSeg").innerHTML = ""; el("pkQtyStep").innerHTML = ""; return; }
 var ings = parseIngredients(p.description);
 var sm = el("rdAccIngSum"); if(sm) sm.textContent = ings.join(", ");
 chips.innerHTML = ings.length ? ings.map(function(i){ return '<span class="rd-chip">' + ingIcon(i) + ' ' + esc(i) + '</span>'; }).join("") : '<span class="rd-chip mute">Nessun ingrediente registrato</span>';
 var seg = "";
 for(var i = 0; i < sSel.options.length; i++){
 var v = sSel.options[i].value;
 seg += '<button type="button" class="rd-seg' + (v === sSel.value ? " on" : "") + '" data-size="' + esc(v) + '"><span>' + esc(v) + '</span><b>' + euro(pkSizePrice(p, v)) + '</b></button>';
 }
 el("pkSizeSeg").innerHTML = seg;
 var qty = Number(qSel.value || 1);
 el("pkQtyStep").innerHTML = '<button type="button" data-q="-1">−</button><b>' + qty + '</b><button type="button" data-q="1">＋</button>';
 var tot = (pkSizePrice(p, sSel.value) + Number(el("ddExtraPriceSelect").value || 0)) * qty;
 var ab = el("pkAddCartBtn"); if(ab) ab.innerHTML = '<span>＋ Aggiungi</span><b>' + euro(tot) + '</b>';
}
function refreshFeeSeg(){
 var fs = el("deliveryFeeSelect"), sg = el("pkFeeSeg"); if(!fs || !sg) return;
 var h = "";
 for(var i = 0; i < fs.options.length; i++){
 var v = fs.options[i].value;
 h += '<button type="button" class="rd-fee' + (v === fs.value ? " on" : "") + '" data-fee="' + esc(v) + '">' + (Number(v) === 0 ? "Gratis" : euro(Number(v))) + '</button>';
 }
 if(sg.getAttribute("data-h") !== h){ sg.innerHTML = h; sg.setAttribute("data-h", h); }
}
function rdAcc(id, titleHtml, nodes, opts){
 opts = opts || {};
 var d = document.createElement("details"); d.className = "rd-acc" + (opts.cls ? " " + opts.cls : ""); d.id = id;
 var st = null; try{ st = localStorage.getItem("bp_acc_" + id); }catch(e){ bpWarn(e); }
 if(st === "1") d.open = true;
 var s = document.createElement("summary");
 s.innerHTML = titleHtml + (opts.noSum ? "" : '<span class="rd-acc-sum" id="' + id + 'Sum"></span>');
 var b = document.createElement("div"); b.className = "rd-acc-body";
 d.appendChild(s); d.appendChild(b);
 d.addEventListener("toggle", function(){ try{ localStorage.setItem("bp_acc_" + id, d.open ? "1" : "0"); }catch(e){ bpWarn(e); } });
 (nodes || []).forEach(function(n){ if(n) b.appendChild(n); });
 return d;
}
function rdAccRefresh(){
 var set = function(id, t){ var s = el(id); if(s && s.textContent !== t) s.textContent = t; };
 var v = function(id){ var e = el(id); return e ? String(e.value || "").trim() : ""; };
 set("rdAccCustSum", [v("customer"), v("phone"), v("address")].filter(Boolean).join(" · ") || "Nome, telefono, via");
 set("rdAccModeSum", v("type") + " · " + v("payment"));
 var tt = getSelectedDeliveryTime(); set("rdAccTimeSum", tt === "Prima possibile" ? "Subito" : tt);
 set("rdAccNoteSum", v("notes").slice(0, 60) || "Nessuna nota");
 var tot = getGrandTotal(), cash = bpCashGiven(tot);
 set("rdAccPaySum", cash > 0 ? (cash >= tot ? "Dà " + euro(cash) + " · Resto " + euro(cash - tot) : "Mancano " + euro(tot - cash)) : "Importo esatto");
 var sz = el("ddSizeSelect"), qt = el("ddQtySelect");
 if(sz && qt) set("rdAccSizeSum", (sz.value || "") + " · ×" + (qt.value || 1));
 set("rdAccModsSum", (ddAddedIngs.size || ddRemovedIngs.size) ? "➕ " + ddAddedIngs.size + " · 🚫 " + ddRemovedIngs.size : "Nessuna modifica");
 var pa = el("rdAccPay"); if(pa) pa.classList.toggle("hidden", v("payment") !== "Contanti");
}
function enhanceRedesign(){
 if(el("pkIngChips")) return;
 var panels = document.querySelectorAll("#newTab .grid > section.panel");
 rdTry(function(){
 var vb = el("voiceOrderBox"), vtop = vb.querySelector(".voice-top");
 var ta = el("voiceSmartInput");
 if(ta) ta.placeholder = "Es. Marco, via Roma 10, tel 333 1234567, per le 20:30 — 2 Margherita, 1 Kebab senza cipolla, pago con 50 €";
 var nodes = [vtop.querySelector(".voice-actions-bar"), el("aiKeyBox"), el("imagePreviewBar"), vb.querySelector(".voice-input-row"), el("voiceTranscriptBar")];
 var acc = rdAcc("rdAccVoice", '<span class="rd-ico">✨</span><span class="rd-acc-t"><b>Inserisci qui l\'ordine</b><small>Testo, foto o voce — compila tutto da solo</small></span>', nodes, {cls: "rd-voiceacc", noSum: true});
 vtop.classList.add("hidden");
 vb.insertBefore(acc, vtop);
 var mo = new MutationObserver(function(){
 if(vb.classList.contains("listening") || !el("voiceTranscriptBar").classList.contains("hidden") || !el("imagePreviewBar").classList.contains("hidden")){ if(!acc.open) acc.open = true; }
 });
 [vb, el("voiceTranscriptBar"), el("imagePreviewBar")].forEach(function(n){ if(n) mo.observe(n, {attributes: true, attributeFilter: ["class"]}); });
 });
 rdTry(function(){
 if(!panels[0]) return;
 var h2 = panels[0].querySelector(".topline h2"); if(h2) h2.innerHTML = '<span class="rd-step">1</span> Prodotto';
 var mu = panels[0].querySelector(".topline .muted"); if(mu) mu.classList.add("hidden");
 });
 rdTry(function(){
 if(!panels[1]) return;
 var h2 = panels[1].querySelector(".topline h2"); if(h2) h2.innerHTML = '<span class="rd-step">2</span> Cliente &amp; consegna';
 var ch = panels[1].querySelector(":scope > h2");
 if(ch) ch.innerHTML = '<span class="rd-step">3</span> Carrello <span class="rd-count zero" id="rdCartCount">0</span>';
 var ce = el("cart");
 var upd = function(){ var n = 0; ce.querySelectorAll(".qty strong").forEach(function(s){ n += Number(s.textContent) || 0; }); var c = el("rdCartCount"); if(c){ c.textContent = n; c.classList.toggle("zero", !n); } };
 new MutationObserver(upd).observe(ce, {childList: true, subtree: true}); upd();
 });
 rdTry(function(){
 var box = document.querySelector(".dropdown-pos-box"), pb = el("pkProductBtn");
 if(!box || !pb) return;
 var ib = el("ddBaseIngredientsBar"); if(ib) ib.classList.add("hidden");
 var chips = document.createElement("div"); chips.id = "pkIngChips"; chips.className = "rd-chips";
 var aI = rdAcc("rdAccIng", "<span>🧾 Ingredienti</span>", [chips], {});
 pb.parentNode.insertBefore(aI, pb.nextSibling);
 var row3 = el("ddSizeSelect").closest(".dd-row-3");
 var rw = document.createElement("div"); rw.className = "rd-row";
 rw.innerHTML = '<div class="rd-seglist" id="pkSizeSeg"></div><div class="rd-qty" id="pkQtyStep"></div>';
 var aS = rdAcc("rdAccSize", "<span>📏 Formato &amp; quantità</span>", [rw], {});
 row3.parentNode.insertBefore(aS, row3);
 var ef = el("ddExtraPriceSelect").closest(".field");
 var det = document.createElement("details"); det.className = "rd-acc";
 det.innerHTML = '<summary>💶 Supplemento manuale</summary><div class="rd-acc-body"></div>';
 det.querySelector(".rd-acc-body").appendChild(ef); box.appendChild(det);
 row3.classList.add("hidden");
 el("pkSizeSeg").onclick = function(e){ var b = e.target.closest("[data-size]"); if(!b) return; el("ddSizeSelect").value = b.getAttribute("data-size"); updateDropdownBuilderPrice(); };
 el("pkQtyStep").onclick = function(e){
 var b = e.target.closest("[data-q]"); if(!b) return;
 var qs = el("ddQtySelect"); qs.value = String(Math.min(10, Math.max(1, Number(qs.value) + Number(b.getAttribute("data-q")))));
 updateDropdownBuilderPrice();
 };
 var ab = box.querySelector('button[onclick*="addFromDropdownBuilderToCart"]'); if(ab) ab.id = "pkAddCartBtn";
 var rb = box.querySelector('button[onclick*="resetDropdownBuilderMods"]'); if(rb){ rb.id = "pkResetBtn"; rb.textContent = "↺"; rb.title = "Azzera modifiche"; }
 var foot = el("ddSelectedModsBox").parentNode; foot.classList.add("rd-foot");
 var aX = rdAcc("rdAccMods", "<span>🍕 Extra &amp; Senza</span>", [box.querySelector(".pk-btnrow"), el("ddSelectedModsBox")], {});
 box.insertBefore(aX, foot);
 refreshComposer();
 });
 rdTry(function(){
 var fs = el("deliveryFeeSelect"), row = el("deliveryFeeRow");
 var cart = el("cart"), parent = cart.parentNode;
 var sg = document.createElement("div"); sg.id = "pkFeeSeg"; sg.className = "rd-feeseg";
 fs.classList.add("hidden"); row.appendChild(sg);
 var lb = row.querySelector("label"); if(lb) lb.textContent = "🛵 Consegna";
 row.classList.add("rd-feerow");
 sg.onclick = function(e){ var b = e.target.closest("[data-fee]"); if(!b) return; fs.value = b.getAttribute("data-fee"); onDeliveryFeeChange(); refreshFeeSeg(); };
 var calc = parent.querySelector(".calc-box"), sub = el("subtotalsBox"), tot = parent.querySelector(".total"), act = parent.querySelector(".actions");
 parent.insertBefore(row, sub);
 var aP = rdAcc("rdAccPay", "<span>💶 Contanti &amp; resto</span>", [calc], {});
 parent.insertBefore(aP, act);
 if(tot) tot.classList.add("rd-total");
 calc.classList.add("rd-pay");
 var cl = calc.querySelector("#cashCalcArea label"); if(cl) cl.textContent = "💶 Contanti ricevuti";
 refreshFeeSeg(); bpEvery(refreshFeeSeg, 800);
 });
 rdTry(function(){
 var p1 = panels[1]; if(!p1) return;
 var fields = p1.querySelector(".fields"); if(!fields) return;
 var grid = function(nodes){ var f = document.createElement("div"); f.className = "fields rd-grid"; nodes.forEach(function(n){ if(n) f.appendChild(n); }); return f; };
 var fC = el("customer").closest(".field"), fP = el("phone").closest(".field"), fA = el("addressField"), fTb = el("tableSelector"), fT = el("type").closest(".field"), fY = el("payment").closest(".field"), fO = el("deliveryHour").closest(".field"), fN = el("notes").closest(".field");
 var aC = rdAcc("rdAccCust", "<span>👤 Cliente</span>", [el("customerLastOrderBanner"), grid([fC, fP, fTb, fA])], {});
 var aM = rdAcc("rdAccMode", "<span>🛵 Consegna &amp; pagamento</span>", [grid([fT, fY])], {});
 var aO = rdAcc("rdAccTime", "<span>⏰ Orario</span>", [grid([fO])], {});
 var aN = rdAcc("rdAccNote", "<span>📝 Note</span>", [grid([fN])], {});
 [aC, aM, aO, aN].forEach(function(a){ fields.parentNode.insertBefore(a, fields); });
 fields.classList.add("hidden");
 var cb = p1.querySelector(".crm-bar"); if(cb) cb.classList.add("hidden");
 var sv = el("saveOrder");
 if(sv) sv.addEventListener("click", function(){
 if(el("type").value === "Consegna" && !el("address").value.trim() && cart.size){ aC.open = true; setTimeout(function(){ el("address").focus(); }, 50); }
 }, true);
 });
 rdTry(function(){ rdAccRefresh(); bpEvery(rdAccRefresh, 700); });
}
var rdAllowExit = false, rdFresh = true;
function rdToast(t, s){
 rdTry(function(){
 el("toastTitle").textContent = t; el("toastSub").textContent = s || "";
 var b = el("liveOrderToast"); b.classList.remove("hidden");
 clearTimeout(rdToast._t); rdToast._t = setTimeout(function(){ b.classList.add("hidden"); }, 3500);
 });
}
function rdExitApp(){
 if(!confirm("Vuoi uscire dal programma?")) return;
 rdAllowExit = true;
 try{ ; }catch(e){ bpWarn(e); }
 setTimeout(function(){ location.replace("about:blank"); }, 350);
}
function enhanceNav(){
 rdTry(function(){
 if(window.__rdNav) return; window.__rdNav = true;
 try{ history.replaceState({rd: 0}, ""); history.pushState({rd: 1}, ""); }catch(e){ bpWarn(e); }
 window.addEventListener("popstate", function(){
 if(rdAllowExit) return;
 try{ history.pushState({rd: 1}, ""); rdFresh = true; }catch(e){ bpWarn(e); }
 var pk = el("pkRoot");
 if(pk && !pk.classList.contains("hidden")){ pkClose(); return; }
 var ms = ["cartIngModal", "productModal", "categoryModal", "detailsModal"];
 for(var i = 0; i < ms.length; i++){ var m = el(ms[i]); if(m && !m.classList.contains("hidden")){ m.classList.add("hidden"); return; } }
 var act = document.querySelector("[data-tab].active"), tb = act ? act.getAttribute("data-tab") : "new";
 if(tb !== "new" && !el("app").classList.contains("hidden")){ switchTab("new"); return; }
 if(window.__bpSkipToast){ window.__bpSkipToast = 0; return; }
 });
 document.addEventListener("pointerdown", function(){ if(rdFresh){ rdFresh = false; try{ history.pushState({rd: 1}, ""); }catch(e){ bpWarn(e); } } }, true);
 var ub = el("userBar"), lo = ub && ub.querySelector('button[onclick*="doLogout"]');
 if(lo) lo.textContent = "Disconnetti";
 if(ub && !el("pkExitBtn")){
 var x = document.createElement("button"); x.type = "button"; x.id = "pkExitBtn"; x.className = "rd-exit"; x.textContent = "🚪 Esci dal programma"; x.onclick = rdExitApp;
 ub.appendChild(x);
 }
 });
}
function rdFmt(ms){
 var s = Math.floor(Math.abs(ms) / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), c = s % 60;
 return (h ? h + ":" + pad2(m) : pad2(m)) + ":" + pad2(c);
}
function rdTimerInfo(o){
 var pt = splitTimeAndNotes(o.notes), t = pt.time || "Prima possibile", now = Date.now();
 var deliv = /consegna|domicilio/i.test(o.order_type || ""), isTav = !deliv && (/tavolo/i.test(o.order_type || "") || !!(function(){ try{ return bpTableNo(o); }catch(e){ return ""; } })()), lbl = deliv ? "consegna" : (isTav ? "tavolo" : "ritiro"), pre = deliv ? "alla consegna" : (isTav ? "al tavolo" : "al ritiro (banco)");
 var created = o.created_at ? new Date(o.created_at).getTime() : now;
 var m = /^(\d{1,2}):(\d{2})$/.exec(t);
 if(m){
 var d = new Date(created); d.setHours(Number(m[1]), Number(m[2]), 0, 0);
 if(o.is_scheduled && o.scheduled_at){ var sd = new Date(o.scheduled_at); if(!isNaN(sd.getTime())) d = sd; }
 var diff = d.getTime() - now;
 if(diff > 600000) return {cls: "ok", main: "⏳ " + rdFmt(diff), sub: pre + " · ore " + t};
 if(diff > 0) return {cls: "warn", main: "🔥 " + rdFmt(diff), sub: pre + " · ore " + t};
 return {cls: "late", main: "🚨 +" + rdFmt(diff), sub: "IN RITARDO · " + lbl + " ore " + t};
 }
 var el_ = now - created;
 return {cls: el_ > 1500000 ? "late" : (el_ > 900000 ? "warn" : "ok"), main: "⏱ " + rdFmt(el_), sub: "dall'inserimento · " + lbl + " subito"};
}
function rdTickTimers(){
 var list = (typeof orders !== "undefined" && orders) ? orders : [];
 document.querySelectorAll(".rd-timer").forEach(function(t){
 var id = t.getAttribute("data-id"), o = list.filter(function(x){ return String(x.id) === id; })[0];
 if(!o) return;
 var info = rdTimerInfo(o), cls = "rd-timer " + info.cls;
 var html = '<span class="rd-t-main">' + info.main + '</span><span class="rd-t-sub">' + info.sub + '</span>';
 if(t.className !== cls) t.className = cls;
 if(t.__rdh !== html){ t.__rdh = html; t.innerHTML = html; }
 });
}
function rdDecorateOrders(){
 var box = el("openOrders"); if(!box) return;
 box.querySelectorAll(".order").forEach(function(card){
 if(card.querySelector(".rd-timer")) return;
 var h3 = card.querySelector("h3"); if(!h3) return;
 var mm = /#(\d+)/.exec(h3.textContent); if(!mm) return;
 var t = document.createElement("div"); t.className = "rd-timer ok"; t.setAttribute("data-id", mm[1]);
 h3.parentNode.insertBefore(t, h3.nextSibling);
 });
 rdTickTimers();
}
function enhanceTimers(){
 rdTry(function(){
 var box = el("openOrders"); if(!box || window.__rdTim) return; window.__rdTim = true;
 new MutationObserver(rdDecorateOrders).observe(box, {childList: true});
 bpEvery(rdTickTimers, 1000);
 rdDecorateOrders();
 });
}
function enhancePosUI(){
 try{
 var catSel = el("categorySelect"), row = catSel.closest(".dd-row-2");
 el("ddQuickFilterInput").closest(".field").classList.add("hidden");
 row.classList.add("hidden");
 var pb = document.createElement("button"); pb.type = "button"; pb.id = "pkProductBtn"; pb.className = "pk-bigbtn"; pb.onclick = function(){ openProductPicker(); };
 row.parentNode.insertBefore(pb, row);
 var r2 = el("ddRemoveIngSelect").closest(".dd-row-2"); r2.classList.add("hidden");
 var br = document.createElement("div"); br.className = "pk-btnrow";
 br.innerHTML = '<button type="button" class="green" id="pkAddBtn">➕ Aggiungi Extra</button><button type="button" id="pkRemBtn">🚫 Togli (Senza)</button>';
 r2.parentNode.insertBefore(br, r2);
 el("pkAddBtn").onclick = function(){ pkDd("extra"); }; el("pkRemBtn").onclick = function(){ pkDd("senza"); };
 var cr = el("modalCartRemoveSelect"), ce = el("modalCartExtraSelect");
 [cr, ce].forEach(function(s){ s.classList.add("hidden"); var lb = s.previousElementSibling; if(lb) lb.classList.add("hidden"); });
 var mf = cr.closest(".fields"), b2 = document.createElement("div");
 b2.className = "pk-btnrow"; b2.style.gridColumn = "1 / -1";
 b2.innerHTML = '<button type="button" class="green" id="pkCartAdd">➕ Extra</button><button type="button" id="pkCartRem">🚫 Senza</button>';
 mf.insertBefore(b2, mf.firstChild);
 el("pkCartAdd").onclick = function(){ pkCart("extra"); }; el("pkCartRem").onclick = function(){ pkCart("senza"); };
 refreshProductButton();
 enhancePosExtras();
 }catch(e){ console.error("enhancePosUI", e); }
}
var __ddQT = null;
function bpDdQuickDebounced(){ clearTimeout(__ddQT); __ddQT = setTimeout(function(){ populateProductDropdown(); }, 150); }
function populateProductDropdown(){
 let activeMenu = getActiveMenu();
 let q = (el('ddQuickFilterInput')?.value || '').toLowerCase().trim();
 let filtered = activeMenu.filter(x => {
 if(category !== 'Tutti' && x.category !== category) return false;
 if(!q) return true;
 return (`${x.name} ${x.description||''} ${x.category||''}`).toLowerCase().includes(q);
 });

 let prodSel = el('productDropdownSelect');
 if(!prodSel) return;

 if(!filtered.length){
 prodSel.innerHTML = `<option value="">Nessun prodotto trovato</option>`;
 onProductDropdownChange();
 return;
 }

 prodSel.innerHTML = filtered.map(p => {
 let pNorm = p.price_normal != null ? euro(p.price_normal) : '';
 let pMaxi = (p.price_maxi != null && Number(p.price_maxi) > 0) ? ` · Maxi ${euro(p.price_maxi)}` : '';
 let catPrefix = category === 'Tutti' ? `[${p.category||'Menu'}] ` : '';
 return `<option value="${p.id}">${esc(catPrefix + p.name)} — ${pNorm}${pMaxi}</option>`;
 }).join('');

 onProductDropdownChange();
}

function getSelectedDropdownProduct(){
 let idVal = el('productDropdownSelect')?.value;
 if(!idVal) return null;
 return getActiveMenu().find(p => String(p.id) === String(idVal)) || null;
}

function onProductDropdownChange(){
 ddRemovedIngs.clear();
 ddAddedIngs.clear();
 if(el('ddQtySelect')) el('ddQtySelect').value = '1';
 if(el('ddExtraPriceSelect')) el('ddExtraPriceSelect').value = '0';

 let p = getSelectedDropdownProduct();
 let sizeSel = el('ddSizeSelect');
 let remSel = el('ddRemoveIngSelect');
 let addSel = el('ddAddIngSelect');
 let baseText = el('ddBaseIngText');

 if(!p){
 if(sizeSel) sizeSel.innerHTML = `<option value="Normale">Normale</option>`;
 if(remSel) remSel.innerHTML = `<option value="">🚫 Nessun ingrediente</option>`;
 if(addSel) addSel.innerHTML = `<option value="">➕ Scegli extra...</option>`;
 if(baseText) baseText.textContent = 'Seleziona un prodotto dal menu a tendina...';
 renderDropdownBuilderMods();
 updateDropdownBuilderPrice();
 return;
 }

 let baseIngs = parseIngredients(p.description);
 if(baseText){
 baseText.textContent = baseIngs.length ? baseIngs.join(', ') : 'Nessun ingrediente base registrato';
 }

 let sizeHtml = '';
 if(p.price_normal != null){
 sizeHtml += `<option value="Normale">Normale (${euro(p.price_normal)})</option>`;
 }
 if(p.price_maxi != null && Number(p.price_maxi) > 0){
 sizeHtml += `<option value="Maxi">Maxi Famiglia (${euro(p.price_maxi)})</option>`;
 }
 if(sizeSel) sizeSel.innerHTML = sizeHtml || `<option value="Normale">Normale</option>`;

 let removePool = baseIngs.length ? baseIngs : getAllKnownIngredients();
 if(remSel){
 remSel.innerHTML = `<option value="">🚫 Togli ingrediente (Senza)... (${baseIngs.length ? 'del prodotto' : 'lista'})</option>` +
 removePool.map(ing => `<option value="${esc(ing)}">🚫 Senza ${esc(ing)}</option>`).join('');
 }

 let allExtras = getAllKnownIngredients();
 if(addSel){
 addSel.innerHTML = `<option value="">➕ Aggiungi ingrediente Extra...</option>` +
 buildExtrasOptionsHtml(p, baseIngs);
 }

 renderDropdownBuilderMods();
 updateDropdownBuilderPrice();
}

function onSelectRemoveIngDropdown(sel){
 let val = sel.value.trim();
 if(!val) return;
 ddRemovedIngs.add(val);
 sel.value = '';
 renderDropdownBuilderMods();
}

function onSelectAddIngDropdown(sel){
 let val = sel.value.trim();
 if(!val) return;
 ddAddedIngs.add(val);
 sel.value = '';
 renderDropdownBuilderMods();
}

function resetDropdownBuilderMods(){
 ddRemovedIngs.clear();
 ddAddedIngs.clear();
 if(el('ddExtraPriceSelect')) el('ddExtraPriceSelect').value = '0';
 renderDropdownBuilderMods();
 updateDropdownBuilderPrice();
}

function renderDropdownBuilderMods(){
 let box = el('ddSelectedModsBox');
 if(!box) return;
 if(!ddRemovedIngs.size && !ddAddedIngs.size){
 box.innerHTML = `<span class="muted" style="font-size:12.5px">Nessuna modifica ingrediente (prodotto standard).</span>`;
 return;
 }
 let html = '';
 ddRemovedIngs.forEach(r => {
 html += `<span class="ing-chip senza">🚫 Senza ${esc(r)} <button type="button" data-dd-rem="${esc(r)}">×</button></span>`;
 });
 ddAddedIngs.forEach(a => {
 html += `<span class="ing-chip extra">${(window.bpDietIco&&bpDietIco(a))||'➕'} Extra ${esc(a)} <button type="button" data-dd-add="${esc(a)}">×</button></span>`;
 });
 box.innerHTML = html;

 box.querySelectorAll('[data-dd-rem]').forEach(btn => {
 btn.onclick = () => {
 ddRemovedIngs.delete(btn.getAttribute('data-dd-rem'));
 renderDropdownBuilderMods();
 };
 });
 box.querySelectorAll('[data-dd-add]').forEach(btn => {
 btn.onclick = () => {
 ddAddedIngs.delete(btn.getAttribute('data-dd-add'));
 renderDropdownBuilderMods();
 };
 });
}

function updateDropdownBuilderPrice(){
 try{ refreshProductButton(); }catch(e){ bpWarn(e); }
 let p = getSelectedDropdownProduct();
 let badge = el('ddPricePreviewBadge');
 if(!badge) return;
 if(!p){
 badge.textContent = '€ 0,00';
 return;
 }
 let size = el('ddSizeSelect')?.value || 'Normale';
 let qty = Number(el('ddQtySelect')?.value || 1);
 let extraP = Number(el('ddExtraPriceSelect')?.value || 0);
 let baseP = (size === 'Maxi' && p.price_maxi != null && Number(p.price_maxi) > 0)
 ? Number(p.price_maxi)
 : Number(p.price_normal || 0);
 let unit = baseP + extraP;
 badge.textContent = `${qty} × ${euro(unit)} = ${euro(unit * qty)}`;
}

function addFromDropdownBuilderToCart(){
 let p = getSelectedDropdownProduct();
 if(!p){
 alert('Seleziona un prodotto dal menu a tendina!');
 return;
 }
 let size = el('ddSizeSelect')?.value || 'Normale';
 let qty = Number(el('ddQtySelect')?.value || 1);
 let extraPrice = Number(el('ddExtraPriceSelect')?.value || 0);
 let basePrice = (size === 'Maxi' && p.price_maxi != null && Number(p.price_maxi) > 0)
 ? Number(p.price_maxi)
 : Number(p.price_normal || 0);
 let finalUnitPrice = basePrice + extraPrice;

 let remArr = [...ddRemovedIngs];
 let addArr = [...ddAddedIngs];
 let modSig = [...remArr, ...addArr, extraPrice > 0 ? `ext${extraPrice}` : ''].filter(Boolean).join('_') || 'base';
 let key = `${p.id}-${size}-${modSig}`;

 let existing = cart.get(key);
 if(existing){
 existing.qty += qty;
 }else{
 cart.set(key, {
 menu_id: p.id,
 name: p.name,
 category: p.category || '',
 baseDesc: p.description || '',
 size,
 basePrice,
 extraPrice,
 price: finalUnitPrice,
 qty,
 removedIngs: remArr,
 addedIngs: addArr,
 itemNote: ''
 });
 }

 resetDropdownBuilderMods();
 el('ddQtySelect').value = '1';
 updateDropdownBuilderPrice();
 renderCart();
}
 /* ================= ESTRAZIONE ORDINI DA IMMAGINE / FOTO (OCR + AI VISION) & TESTO ================= */
document.addEventListener('paste', async (e) => {
 if(el('loginScreen') && !el('loginScreen').classList.contains('hidden')) return;
 const items = e.clipboardData?.items;
 if(!items) return;
 for(let item of items){
 if(item.type && item.type.startsWith('image/')){
 e.preventDefault();
 let blob = item.getAsFile();
 if(blob) await processUploadedOrderImage(blob);
 return;
 }
 }
});

async function handleImageOrderUpload(input){
 let file = input.files && input.files[0];
 if(!file) return;
 await processUploadedOrderImage(file);
 input.value = '';
}

function compressImageToBase64(file, maxSide=2000){
 return new Promise((resolve, reject) => {
 const reader = new FileReader();
 reader.onload = (ev) => {
 const img = new Image();
 img.onload = () => {
 let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
 const longest = Math.max(w, h);
 if(longest > maxSide){
 const k = maxSide / longest;
 w = Math.round(w * k);
 h = Math.round(h * k);
 }
 const canvas = document.createElement('canvas');
 canvas.width = w;
 canvas.height = h;
 const ctx = canvas.getContext('2d');
 ctx.fillStyle = '#ffffff';
 ctx.fillRect(0, 0, w, h);
 ctx.drawImage(img, 0, 0, w, h);
 const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
 resolve({
 dataUrl,
 base64: dataUrl.split(',')[1],
 mimeType: 'image/jpeg'
 });
 };
 img.onerror = () => reject(new Error('Immagine non leggibile'));
 img.src = ev.target.result;
 };
 reader.onerror = reject;
 reader.readAsDataURL(file);
 });
}

async function processUploadedOrderImage(file){
 let apiKey = (el('geminiApiKey')?.value || localStorage.getItem('bp_gemini_key') || '').trim();
 let compressed;
 try{ compressed = await compressImageToBase64(file); }
 catch(e){ el('orderImgStatus').textContent = '❌ Immagine non leggibile: ' + e.message; return; }

 el('orderImgThumb').src = compressed.dataUrl;
 el('imagePreviewBar').classList.remove('hidden');

 if(!apiKey){
 el('aiKeyBox').classList.remove('hidden');
 el('geminiApiKey').focus();
 el('orderImgStatus').textContent = '🔑 Inserisci la tua Gemini API Key qui sopra per leggere la foto!';
 setVoiceMsg('🔑 Per leggere gli ordini da una <strong>Foto / Immagine</strong>, incolla la tua <strong>Gemini API Key</strong> nella casella ⚙️ AI qui sopra e ricarica la foto!', 'error');
 return;
 }

 el('orderImgStatus').textContent = '⏳ Lettura immagine e compilazione campi in corso...';
 await analyzeMediaOrTextWithGemini({
 type: 'image',
 base64: compressed.base64,
 mimeType: compressed.mimeType
 }, apiKey);
}

