/* ===== SOLO CARNE (kebab): NON e' un extra. E' solo "tutto barrato tranne la carne" (+ pomodoro/mozzarella base sulle pizze) ===== */
var BP_MEAT_RE = /kebab|kebap|carne|d[oö]ner|pollo|vitello|manzo|agnello/i;
function bpIsKebabName(n){ return /kebab|kebap|d[oö]ner/i.test(String(n || "")); }
function bpQkind(name, kind){ return bpIsKebabName(name) ? "kebab:" + kind : kind; }
function bpIsMeat(x){ return BP_MEAT_RE.test(x) && !/salsa|sugo|maionese|insalat|spezie|condiment|ketchup|yogurt/i.test(x); }
function bpSoloPlanLegacy(name, base){ /* vecchia regola (ordini gia' salvati): pomodoro/mozzarella restano tutti */
 var prod = [];
 try{ var pr = bpRcFindProd(String(name || "")); if(pr) prod = parseIngredients(pr.description); }catch(e){ bpWarn(e); }
 var arr = ingUnique(prod.concat(base || []));
 var pizza = /pizz/i.test(String(name || "")), ess = pizza ? ingUnique(prod.length ? prod : (base || [])).slice(0, 2).map(ingNorm) : [];
 return arr.filter(function(x){ var k = ingNorm(x); return !bpIsMeat(x) && ess.indexOf(k) < 0 && !(pizza && /^(pomodor|mozzarell)/.test(k)); });
}
function bpSoloPlan(name, base){ /* v95: ingredienti da barrare con SOLO. Sulle pizze restano solo salsa base + mozzarella: il Pomodoro fresco del kebab si toglie */
 var prod = [];
 try{ var pr = bpRcFindProd(String(name || "")); if(pr) prod = parseIngredients(pr.description); }catch(e){ bpWarn(e); }
 var arr = ingUnique(prod.concat(base || []));
 var pizza = /pizz/i.test(String(name || "")), LS = pizza ? bpLogoSplit(arr) : {t: -1, m: -1};
 return arr.filter(function(x, idx){ return !bpIsMeat(x) && !(pizza && (idx === LS.t || idx === LS.m)); });
}
/* v96: SOLO CARNE puo' avere ECCEZIONI: se il cliente toglie il solo e rimette 1-2 ingredienti (es. insalata) resta "SOLO CARNE E INSALATA".
   Regola: tutto barrato tranne la carne, con al massimo 2 ingredienti rimasti e meno ingredienti rimasti che barrati. Ritorna null = non e' solo, [] = solo puro, [..] = solo + eccezioni */
function bpSoloKeepIn(plan, rn){
  var kept = plan.filter(function(x){ return rn.indexOf(ingNorm(x)) < 0; });
  var removed = plan.length - kept.length;
  if(!plan.length || !removed) return null;
  if(!kept.length) return [];
  if(kept.length <= 2 && removed > kept.length) return kept;
  return null;
}
function bpSoloText(keep){ return "SOLO CARNE" + (keep && keep.length ? " E " + keep.join(" E ").toUpperCase() : ""); }
function bpSoloKeepNow(name, base, removed){
  var rn = []; removed.forEach(function(r){ rn.push(ingNorm(r)); });
  return bpSoloKeepIn(bpSoloPlan(name, base), rn);
}
function bpSoloActive(name, base, removed){ return bpSoloKeepNow(name, base, removed) !== null; }
function bpSoloToggle(name, base, removed){
  var plan = bpSoloPlan(name, base), pn = plan.map(ingNorm);
  if(bpSoloActive(name, base, removed)){
    Array.from(removed).forEach(function(r){ if(pn.indexOf(ingNorm(r)) >= 0) removed.delete(r); });
    return;
  }
  var rn = []; removed.forEach(function(r){ rn.push(ingNorm(r)); });
  plan.forEach(function(x){ if(rn.indexOf(ingNorm(x)) < 0) removed.add(x); });
}
function bpSoloKeepOf(parsed){ /* null = non e' solo carne; [] = solo puro; [ing..] = solo carne + ingredienti rimessi */
  try{
    if(!parsed || !bpIsKebabName(parsed.baseName)) return null;
    var mods = parsed.mods || [];
    var rem = mods.filter(function(m){ return /^senza\b/i.test(m); }).map(function(m){ return ingNorm(m.replace(/^senza\s+/i, "")); });
    var best = null;
    [bpSoloPlan(parsed.baseName, []), bpSoloPlanLegacy(parsed.baseName, [])].forEach(function(plan){
      var k = bpSoloKeepIn(plan, rem); if(k && (best === null || k.length < best.length)) best = k;
    });
    if(best === null && mods.some(function(m){ return /^\+?\s*solo\b/i.test(m); })) return [];
    return best;
  }catch(e){ return null; }
}
function bpSoloOf(parsed){ return bpSoloKeepOf(parsed) !== null; }
function bpSoloBtnHtml(on, keep){
 return '<button type="button" class="pk-solo' + (on ? " on" : "") + '" data-solo="1"><span class="pk-solo-ico">' + (window.bpKebabIcon ? bpKebabIcon() : "🥩") + '</span><span class="pk-solo-t"><b>SOLO</b> CARNE' + (on && keep && keep.length ? " e " + esc(keep.join(" e ")) : "") + '<small>' + (on ? "Attivo · tocca per togliere" : "Tutto barrato tranne la carne") + '</small></span><span class="pk-solo-sw"><i></i></span></button>';
}
/* ===== v103: finestra Personalizza ridisegnata — «Extra pizza» modificabile + categorie a piastrella che si aprono ===== */
function ssExclGroups(){ return [["doppia mozzarella","poco mozzarella","poca mozzarella"],["poco piccante","doppio piccante"],["poco pomodoro","doppio pomodoro"],["ben cotta","poca cotta"]]; }
function ssExclApply(set, name){
 var n = String(name || "").toLowerCase().trim();
 if(/integrale/.test(n)) Array.from(set).forEach(function(x){ if(/glutin|gluten/i.test(String(x))) set.delete(x); });
 else if(/glutin|gluten/.test(n)) Array.from(set).forEach(function(x){ if(/integrale/i.test(String(x))) set.delete(x); });
 ssExclGroups().forEach(function(g){
  if(g.indexOf(n) < 0) return;
  Array.from(set).forEach(function(x){ var k = String(x).toLowerCase().trim(); if(k !== n && g.indexOf(k) >= 0) set.delete(x); });
 });
}
function ssDrawCust(b, i){
 var c = ssCtx(); if(!c){ b.innerHTML = ""; return; }
 var kind = getProductKind(c.prod), isKebab = bpIsKebabName(c.name), qkind = bpQkind(c.name, kind), q = ss.q;
 var qk = []; try{ qk = bpQuickGet(qkind); }catch(e){ bpWarn(e); }
 var known = ingUnique(getAllKnownIngredients()), useSpec = (kind === "pizza"), dough = [], lat = [];
 var SPEC_RX = /integrale|glutin|gluten|lattosio|lactose/i, DOUGH_RX = /integrale|glutin|gluten/i;
 if(useSpec){
  dough = known.filter(function(x){ return DOUGH_RX.test(x); });
  lat = known.filter(function(x){ return /lattosio|lactose/i.test(x) && !DOUGH_RX.test(x); });
  if(!dough.some(function(x){ return /integrale/i.test(x); })) dough.unshift("Integrale");
  if(!dough.some(function(x){ return /glutin|gluten/i.test(x); })) dough.push("Senza glutine");
  if(!lat.length) lat.push("Mozzarella senza lattosio");
 }
 var secs = ingSections(kind, useSpec ? known.filter(function(x){ return !SPEC_RX.test(x); }) : known);
 /* per le pizze la lista «Extra pizza» sostituisce la scheda Note (erano la stessa lista) */
 var hasQuickCard = isKebab || kind === "pizza";
 if(kind !== "pizza") secs = [{key: "__note", short: "📝 Note · ملاحظات", items: bpNoteList(kind).map(function(x){ return x[0]; })}].concat(secs);
 if(!ss.sec) ss.sec = "-";
 if(ss.sec !== "-" && !secs.some(function(s){ return s.key === ss.sec; })) ss.sec = "-";
 var h = ssSearchBox(i, "🔍 Ingrediente · مكوّن (بدون بصل، زيادة جبنة)", false);
 /* ---- Senza ---- */
 var base = ingUnique(c.base).filter(function(x){ return ssIngQMatch(x, q); });
 if(base.length) h += '<div class="ss-lb">🚫 Senza · بدون</div><div class="ss-g">' + base.map(function(x){ var salsa = window.bpSalsaFirst ? bpSalsaFirst(ingUnique(c.base), kind === "pizza" || /pizza|calzone/i.test(String(c.name || ""))) : null; return '<button type="button" class="ss-ch rm ss-tl' + (c.removed.has(x) ? " on" : "") + '" data-r="' + esc(x) + '"><span class="ti">' + ((salsa !== null && x === salsa) ? bpSalsaHtml : (window.bpPh ? bpPh(x) : ingIcon(x))) + '</span><span class="nm">' + esc(x) + '</span></button>'; }).join("") + '</div>';
 /* ---- Formato + quantità ---- */
 h += '<div class="ss-card">';
 if(!c.noFmt){ /* b38.344: la meta' di una pizza a gusti non ha formato/quantita' (si scelgono nella finestra gusti) */
 h += '<div class="ss-lb0">📏 Formato · الحجم والكمية</div><div class="ss-fmtrow">';
 c.sizes.forEach(function(s){ h += '<button type="button" class="ss-ch sz' + (s[0] === c.size ? " on" : "") + '" data-sz="' + esc(s[0]) + '">' + esc(s[0]) + ' <small>' + euro(s[1]) + '</small></button>'; });
 h += '<span class="ss-qty"><button type="button" data-q="-1">−</button><b style="font-size:18px">' + c.qty + '</b><button type="button" data-q="1">＋</button></span></div>';
 }
 if(useSpec){
  h += '<div class="ss-lb0" style="margin-top:10px">🌾 Impasto · العجينة</div><div class="ss-dough">' + dough.map(function(x){
   var on = c.added.has(x), isI = /integrale/i.test(x), pr = ingPrice(x);
   return '<button type="button" class="ss-ch sz dough dtl' + (on ? " on" : "") + '" data-e="' + esc(x) + '"><span class="dgp">' + (window.bpDoughImg ? bpDoughImg(isI ? "i" : "g") : (isI ? "🌾" : "🚫🌾")) + '</span><span class="dnm">' + esc(x) + '</span>' + (pr > 0 ? '<small>+' + euro(pr) + '</small>' : '') + '</button>';
  }).join("") + lat.map(function(x){
   var on = c.added.has(x), pr = ingPrice(x);
   return '<button type="button" class="ss-ch sz dough dtl' + (on ? " on" : "") + '" data-e="' + esc(x) + '"><span class="dgp">' + (window.bpPh ? bpPh(x, "🥛") : "🥛") + '</span><span class="dnm">' + esc(x) + '</span>' + (pr > 0 ? '<small>+' + euro(pr) + '</small>' : '') + '</button>';
  }).join("") + '</div>';
 }
 h += '</div>';
 /* ---- scelti: pillole toccabili per togliere ---- */
 var soloOn = isKebab && bpSoloActive(c.name, c.base, c.removed), pills = "", np = 0;
 if(soloOn){ pills += '<span class="ss-pill solo" data-solo="1">' + (window.bpKebabIcon ? bpKebabIcon() : "🥩") + ' ' + esc(bpSoloText(bpSoloKeepNow(c.name, c.base, c.removed))) + ' ✕</span>'; np++; }
 var soloPlan = soloOn ? bpSoloPlan(c.name, c.base).map(ingNorm) : [];
 c.added.forEach(function(a){ var pr = ingPrice(a); pills += '<span class="ss-pill ex" data-pe="' + esc(a) + '">' + ((window.bpDietIco && bpDietIco(a)) || '➕') + ' ' + esc(a) + (pr > 0 ? ' <small>+' + euro(pr) + '</small>' : "") + ' ✕</span>'; np++; });
 c.removed.forEach(function(a){ if(soloOn && soloPlan.indexOf(ingNorm(a)) >= 0) return; pills += '<span class="ss-pill rm" data-pr="' + esc(a) + '">' + (bpIsPrepNote(a) ? '📝 ' : '🚫 ') + esc(a) + ' ✕</span>'; np++; });
 if(pills) h += '<div class="ss-sel"><span class="ss-sel-t">✅ Scelti (' + np + ')</span>' + pills + '</div>';
 /* ---- SOLO CARNE (kebab) ---- */
 if(isKebab) h += bpSoloBtnHtml(soloOn, bpSoloKeepNow(c.name, c.base, c.removed));
 /* ---- Extra kebab / Extra pizza (modificabile) ---- */
 if(hasQuickCard){
  var qkShow = qk.filter(function(x){ return !q || ssIngQMatch(x[0], q); });
  if(!q || qkShow.length){
   var qn = 0; qk.forEach(function(x){ if(c.added.has(x[0])) qn++; });
   var qt = isKebab ? "Extra kebab" : "Extra pizza";
   h += '<div class="ss-star"><div class="ss-sthd"><b>⭐ ' + qt + '</b>' + (qn ? '<i>' + qn + '</i>' : "") + '<button type="button" class="ss-ch" data-qedit="' + (isKebab ? "kebab" : "pizza") + '">✏️ Modifica lista</button></div>' +
   (qkShow.length ? '<div class="ss-qg">' + qkShow.map(function(x){ var pr = ingPrice(x[0]); return '<button type="button" class="ss-qx' + (c.added.has(x[0]) ? " on" : "") + '" data-e="' + esc(x[0]) + '"><span class="ti">' + (window.bpPh ? bpPh(x[0], esc(x[1] || "➕")) : esc(x[1] || "➕")) + '</span><span class="nm">' + esc(x[0]) + '</span><small>' + (pr > 0 ? "+" + euro(pr) : "gratis") + '</small></button>'; }).join("") + '</div>' : '<div class="ss-empty">Nessun extra · premi ✏️ per aggiungere</div>') + '</div>';
  }
 }
 /* ---- Extra: categorie a piastrella, quella aperta si espande con le sue piastrelle ---- */
 function itemTile(x, d){ var pr = ingPrice(x); return '<button type="button" class="ss-ch ex ss-tl' + (c.added.has(x) ? " on" : "") + '" style="--d:' + d + 'ms" data-e="' + esc(x) + '"><span class="ti">' + (window.bpPh ? bpPh(x) : ingIcon(x)) + '</span><span class="nm">' + esc(x) + '</span><small>' + (pr > 0 ? "+" + euro(pr) : "gratis") + '</small></button>'; }
 if(q){
  var items = [];
  if(useSpec) dough.concat(lat).forEach(function(x){ if(ssIngQMatch(x, q) && items.indexOf(x) < 0) items.push(x); });
  secs.forEach(function(s){ s.items.forEach(function(x){ if(ssIngQMatch(x, q) && items.indexOf(x) < 0) items.push(x); }); });
  h += '<div class="ss-lb">➕ Extra · إضافات</div><div class="ss-g">' + items.map(function(x, k){ return itemTile(x, Math.min(k, 12) * 18); }).join("");
  if(!items.length && !AR_RX.test(q)) h += '<button type="button" class="ss-ch ex ss-tl" data-e="' + esc(q) + '"><span class="ti">＋</span><span class="nm">' + esc(q) + '</span></button>';
  h += '</div>';
 } else if(secs.length){
  h += '<div class="ss-lb">➕ Extra · إضافات <small style="font-weight:700;opacity:.7">tocca una categoria · اختر القسم</small> <button type="button" class="ss-ch" data-phtoggle style="margin:0 0 0 4px;padding:4px 10px;font-size:12px">' + (window.bpPhOn && bpPhOn() ? "📷 Foto ✓" : "📷 Foto ✗") + '</button>' + (typeof BP_ROLE !== "undefined" && BP_ROLE === "manager" ? ' <button type="button" class="ss-ch" data-phlib style="margin:0;padding:4px 10px;font-size:12px">📚</button>' : "") + '</div><div class="ss-cats">';
  secs.forEach(function(s){
   var n = 0; s.items.forEach(function(x){ if(c.added.has(x)) n++; });
   var sp = String(s.short).indexOf(" "), ic = sp > 0 ? s.short.slice(0, sp) : "➕", lab = sp > 0 ? s.short.slice(sp + 1) : s.short, open = s.key === ss.sec;
   h += '<button type="button" class="ss-cat' + (open ? " on" : "") + (n ? " has" : "") + '" data-s="' + esc(s.key) + '"><span class="ci">' + ic + '</span><span class="cn">' + esc(lab) + '</span>' + (n ? '<i>' + n + '</i>' : "") + '<em>' + (open ? "▴" : "▾") + '</em></button>';
   if(open){
    var qe = s.key === "__note" ? 'data-qedit="' + esc(kind) + '"' : 'data-xedit="' + esc(s.key) + '"';
    h += '<div class="ss-pop"><div class="ss-pophd"><span>Tocca per <b>AGGIUNGERE</b> · ' + (s.key === "Salse" ? '<b>Salse gratis</b>' : (s.key === "__note" ? "note" : '<b>+ ' + euro(2) + '</b> ciascuno')) + '</span><button type="button" class="ss-ch" ' + qe + ' data-xkind="' + esc(kind) + '">✏️ Modifica lista · تعديل القائمة</button></div><div class="ss-g">' + s.items.map(function(x, k){ return itemTile(x, Math.min(k, 14) * 22); }).join("") + '</div></div>';
   }
  });
  h += '</div>';
 }
 b.innerHTML = h; ssBindSearch(b, i, "cust"); ssStatus();
 try{ b.classList.toggle("phon", !!(window.bpPhOn && bpPhOn())); if(window.bpPhHydrate) bpPhHydrate(b); }catch(er){ bpWarn(er); }
 b.onclick = function(e){
  var t, cc = ssCtx(); if(!cc) return;
  if(e.target.closest("[data-phtoggle]")){ bpPhToggle(); ssRedrawTop(); return; }
  if(e.target.closest("[data-phlib]")){ bpPhLibOpen(); return; }
  if((t = e.target.closest("[data-solo]"))){ bpSoloToggle(cc.name, cc.base, cc.removed); cc.sync(); ssRedrawTop(); return; }
  if((t = e.target.closest("[data-pe]"))){ cc.added.delete(t.getAttribute("data-pe")); cc.sync(); ssRedrawTop(); return; }
  if((t = e.target.closest("[data-pr]"))){ cc.removed.delete(t.getAttribute("data-pr")); cc.sync(); ssRedrawTop(); return; }
  if((t = e.target.closest("[data-sz]"))){ cc.setSize(t.getAttribute("data-sz")); cc.sync(); ssRedrawTop(); return; }
  if((t = e.target.closest("[data-q]"))){ cc.setQty(Number(t.getAttribute("data-q"))); cc.sync(); ssRedrawTop(); return; }
  if((t = e.target.closest("[data-r]"))){ var r = t.getAttribute("data-r"); if(cc.removed.has(r)) cc.removed.delete(r); else cc.removed.add(r); cc.sync(); ssRedrawTop(); return; }
  if((t = e.target.closest("[data-e]"))){ var x = t.getAttribute("data-e"); if(cc.added.has(x)) cc.added.delete(x); else { cc.added.add(x); ssExclApply(cc.added, x); } try{ if(navigator.vibrate) navigator.vibrate(8); }catch(er){} cc.sync(); ssRedrawTop(); return; }
  if((t = e.target.closest("[data-s]"))){ var k = t.getAttribute("data-s"); ss.sec = (ss.sec === k) ? "-" : k; ssRedrawTop(); setTimeout(function(){ try{ var o = document.querySelector(".ss-bd .ss-cat.on"); if(o) o.scrollIntoView({block: "nearest", behavior: "smooth"}); }catch(er){} }, 40); }
 };
}
function ssBar(){
 var b = el("ssBar"); if(!b) return; var n = 0; cart.forEach(function(it){ n += it.qty; });
 if(ss.stack[ss.stack.length - 1] === "cust"){
 var c = ssCtx();
 b.innerHTML = '<div class="sum"><small>Totale · الإجمالي</small>' + euro(c ? c.total() : 0) + '</div><button type="button" class="green" id="ssOk">' + (c ? c.label : "OK") + '</button>';
 el("ssOk").onclick = function(){ var cc = ssCtx(); if(cc) cc.ok(); };
 } else {
 b.innerHTML = '<div class="sum"><small>🛒 ' + n + ' pz nel carrello</small>' + euro(getGrandTotal()) + '</div><button type="button" class="green" id="ssDone">✅ Fatto</button>';
 el("ssDone").onclick = ssClose;
 }
}
/* ===== VOICE EVERYWHERE: admin menu, modals, selects ===== */
var IT_NUM = {zero:0,uno:1,una:1,due:2,tre:3,quattro:4,cinque:5,sei:6,sette:7,otto:8,nove:9,dieci:10,undici:11,dodici:12,quindici:15,venti:20,trenta:30,quaranta:40,cinquanta:50,sessanta:60,settanta:70,ottanta:80,novanta:90};
var AR_TENS = {"عشرين":20,"تلاتين":30,"ثلاثين":30,"اربعين":40,"خمسين":50,"ستين":60,"سبعين":70,"تمانين":80,"ثمانين":80,"تسعين":90,"احداشر":11,"اتناشر":12,"تلتاشر":13,"اربعتاشر":14,"خمستاشر":15};
var AR_LAT = {"ا":"a","ب":"b","ت":"t","ث":"s","ج":"g","ح":"h","خ":"k","د":"d","ذ":"z","ر":"r","ز":"z","س":"s","ش":"sh","ص":"s","ض":"d","ط":"t","ظ":"z","ع":"a","غ":"g","ف":"f","ق":"k","ك":"k","ل":"l","م":"m","ن":"n","ه":"h","و":"u","ي":"i","ء":"","ئ":"i","ؤ":"u","پ":"p","ڤ":"v","گ":"g"};
var AR_GENLAT = {"بيتزا":"pizza","بيتزه":"pizza","بانيني":"panino","ساندوتش":"panino","سندوتش":"panino","بياديني":"piadina","بيادينا":"piadina"};
function bpFlash(msg, bad){
 var f = el("bpFlash"); if(!f){ f = document.createElement("div"); f.id = "bpFlash"; f.className = "no-print"; document.body.appendChild(f); }
 f.textContent = msg; f.className = "no-print" + (bad ? " bad" : ""); f.style.display = "block"; clearTimeout(bpFlash._t); bpFlash._t = setTimeout(function(){ f.style.display = "none"; }, 3500);
}
function bpTitle(s){ return String(s).replace(/\S+/g, function(w){ return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); }); }
function bpParseNum(t){
 var tk = arNorm(String(t).toLowerCase().replace(/(\d)[.,](\d)/g, "$1§$2")).replace(/§/g, ".").split(" ").reduce(function(a, w){ if(w.length > 1 && w.charAt(0) === "و" && (AR_NUM[w.slice(1)] != null || AR_TENS[w.slice(1)] != null || /^(نص|ربع)$/.test(w.slice(1)))){ a.push("و", w.slice(1)); } else a.push(w); return a; }, []), ints = [], half = false, quarter = false, marker = false, prevNum = false, prevAnd = false;
 tk.forEach(function(w){
 var v = null; if(/^\d+(\.\d+)?$/.test(w)) v = parseFloat(w); else if(AR_NUM[w] != null) v = AR_NUM[w]; else if(AR_TENS[w] != null) v = AR_TENS[w]; else if(IT_NUM[w] != null) v = IT_NUM[w];
 if(v != null){
 var last = ints.length - 1;
 if(last >= 0 && prevAnd && ints[last] < 10 && v >= 20 && v % 10 === 0 && !marker){ ints[last] += v; }
 else if(last >= 0 && prevNum && ints[last] >= 20 && ints[last] % 10 === 0 && v < 10){ ints[last] += v; }
 else ints.push(v);
 prevNum = true; prevAnd = false; return;
 }
 if(/^و?نص$|^mezzo$|^mezza$/.test(w)) half = true; else if(/^و?ربع$|^quarto$/.test(w)) quarter = true;
 else if(/^(فاصله|virgola|e|ed|و)$/.test(w)){ prevAnd = true; if(ints.length === 1 && w !== "و") marker = true; if(w === "e" || w === "فاصله" || w === "virgola") marker = true; prevNum = false; return; }
 prevNum = false; prevAnd = false;
 });
 if(!ints.length) return null;
 var n = ints[0]; if(half) n += 0.5; else if(quarter) n += 0.25; else if(marker && ints.length > 1 && ints[1] > 0) n += ints[1] >= 10 ? ints[1] / 100 : ints[1] / 10;
 return Math.round(n * 100) / 100;
}
function arTranslit(w){
 w = arNorm(w); if(w.length > 4 && w.indexOf("ال") === 0) w = w.slice(2);
 var o = "", i; for(i = 0; i < w.length; i++){ var c = AR_LAT[w[i]]; if(w[i] === "ه" && i < w.length - 1) c = "h"; else if(w[i] === "ه") c = "a"; o += c == null ? w[i] : c; }
 if(w.length >= 3 && AR_LAT[w[0]] && !/[ايو]/.test(w[0] + w[1]) && !/[ايو]/.test(w[1])) o = o.charAt(0) + "e" + o.slice(1);
 return o;
}
function bpBestPool(skPhrase, pool){
 var best = null; pool.forEach(function(x){ arKeys(x, 2).forEach(function(k){ if(skOk(skPhrase, k)){ var sc = k.length - lev(skPhrase, k) * 2; if(!best || sc > best.sc) best = {v: x, sc: sc}; } }); });
 return best ? best.v : null;
}
function bpCanon(text, pool, lower){
 var t = String(text || "").trim(); if(!t) return "";
 var fix = function(s){ return lower ? s.toLowerCase() : bpTitle(s); };
 var toks = arTok(t.toLowerCase()), sk = toks.map(tokSkel).join("");
 if(sk){ var hit = bpBestPool(sk, pool); if(hit) return hit; }
 if(!AR_RX.test(t)) return fix(t);
 return fix(toks.filter(function(w){ return w !== "و"; }).map(function(w){ return AR_GENLAT[w] || arTranslit(w); }).join(" "));
}
function bpSplitIngs(text){
 var toks = arTok(String(text).toLowerCase()), pool = ingUnique(getAllKnownIngredients()), out = [];
 for(var i = 0; i < toks.length; i++){
 var w = toks[i]; if(w === "و" || w === "e" || w === "ed" || AR_GENERIC[w]) continue;
 var g = arFindIng(toks, i, pool);
 if(g){ if(out.indexOf(g.ing) < 0) out.push(g.ing); i += g.len - 1; continue; }
 var v = AR_RX.test(w) ? (AR_ALIAS[w] || arTranslit(w)) : w; if(v && out.indexOf(v) < 0) out.push(v);
 }
 return out;
}
function bpPools(){ return {p: allMenu.map(function(x){ return x.name; }), c: Object.keys(allMenu.reduce(function(a, x){ if(x.category) a[x.category] = 1; return a; }, {}))}; }
function bpMicApply(id, kind, t, inp){
 var pl = bpPools(), v = t;
 if(kind === "phone") v = bpArDigits(t).toLowerCase().replace(/[a-z]+/g, function(w){ return PK_DIG[w] != null ? PK_DIG[w] : w; }).replace(/[^\d+]/g, "");
 else if(kind === "name") v = AR_RX.test(t) ? t : bpTitle(t);
 else if(kind === "pname") v = bpCanon(t, pl.p, false);
 else if(kind === "cat") v = bpCanon(t, pl.c, false);
 else if(kind === "ing1") v = bpSplitIngs(t).join(" ");
 else if(kind === "ings") v = bpSplitIngs(t).join(", ");
 else if(kind === "price"){ var n = bpParseNum(t); v = n == null ? "" : String(n); }
 return v;
}
function bpAfterSet(id, kind, v, inp){
 inp.dispatchEvent(new Event("input", {bubbles: true}));
 if(id === "prodCat"){ var s = el("prodCatSelect"); if(s) for(var i = 0; i < s.options.length; i++){ if(s.options[i].value === v){ s.value = v; break; } } }
 if(id === "newIngInput" && v){ addModalIng(); }
}
function attachMic(id, kind, inline){
 var inp = el(id); if(!inp || inp.getAttribute("data-bpmic")) return;
 if(!inline && !inp.closest(".field") && inp.type !== "password") return; /* b38.439: ci pensa il microfono dentro il campo (405) */
 if(inp.getAttribute("data-mic")){ var ff = inp.closest(".field") || inp.parentNode; ff.querySelectorAll(".mic-btn").forEach(function(x){ x.remove(); }); inp.classList.remove("has-mic"); }
 if(window.bpMicAll) bpMicAll.off(inp); inp.setAttribute("data-bpmic", "1"); kind = ((typeof BP_KIND !== "undefined" && BP_KIND) ? BP_KIND[id] : 0) || kind || "text";
 var b = document.createElement("button"); b.type = "button"; b.className = "mic-btn" + (inline ? " inline" : ""); b.textContent = "🎤"; b.title = "Dettatura vocale · إملاء صوتي (اضغط مطولاً لتغيير اللغة)";
 var x = document.createElement("button"); x.type = "button"; x.className = "mic-btn clr" + (inline ? " inline" : ""); x.textContent = "✖"; x.title = "Cancella · مسح";
 if(inline){ inp.parentNode.insertBefore(b, inp.nextSibling); inp.parentNode.insertBefore(x, b.nextSibling); }
 else { var f = inp.closest(".field") || inp.parentNode; f.appendChild(b); f.appendChild(x); inp.classList.add("has-mic2"); }
 var rec = null, baseTxt = "", lp = null, long = false;
 b.onpointerdown = function(){ long = false; lp = setTimeout(function(){ long = true; bpVoiceToggle(); bpFlash("🎤 " + (bpVoiceLang() === "ar-EG" ? "العربية" : "Italiano")); }, 650); };
 b.onpointerup = b.onpointerleave = function(){ clearTimeout(lp); };
 x.onclick = function(){ if(rec){ try{ rec.abort(); }catch(e){ bpWarn(e); } } inp.value = ""; inp.dispatchEvent(new Event("input", {bubbles: true})); bpFlash("🧹"); };
 b.onclick = function(){
 if(long){ long = false; return; }
 if(rec){ try{ rec.stop(); }catch(e){ bpWarn(e); } return; }
 baseTxt = kind === "notes" ? (inp.value ? inp.value + " " : "") : "";
 rec = pkListen(function(t, fin){
 if(!fin){ if(kind !== "price" && kind !== "phone") inp.value = baseTxt + t; return; }
 var v = bpMicApply(id, kind, t, inp), ar = AR_RX.test(t);
 inp.value = baseTxt + v; bpAfterSet(id, kind, v, inp);
 if(v !== t && v !== "") bpFlash("🎙️ «" + t + "» → " + v + (ar && /pname|cat|ing/.test(kind) ? " ✎" : "")); else if(v === "" && kind === "price") bpFlash("❌ «" + t + "»", true);
 }, function(on){ b.classList.toggle("on", on); if(!on) rec = null; });
 };
}
var BP_KIND = {prodName: "pname", newCatFirstProd: "pname", prodCat: "cat", newCatName: "cat", renameCatInput: "cat", newIngInput: "ings", newCatDesc: "ings", customExtraInput: "ing1", prodPriceNorm: "price", prodPriceMaxi: "price", newCatPrice: "price", adminSearch: "search"};
function bpPickOption(sel, t){
 var s = arNorm(String(t).toLowerCase()), vals = [].map.call(sel.options, function(o){ return o.value; });
 if(sel.id === "adminStatusFilter"){ if(/مخفي|منتهي|خلص|غير متاح|esaur|nascost|non /.test(s)) return "inactive"; if(/نشط|متاح|attiv|active/.test(s)) return "active"; if(/كل|tutti/.test(s)) return "all"; }
 if(sel.id === "catActionType"){ if(/تسميه|غير|rinom/.test(s)) return vals[1]; if(/جديد|nuova|crea/.test(s)) return vals[0]; }
 var toks = arTok(s), sk = toks.map(tokSkel).filter(Boolean), best = null;
 [].forEach.call(sel.options, function(o){
 if(!o.value) return; var lab = ingNorm(o.textContent.replace(/\(\d+\)/g, "").replace(/[^\p{L}\s]/gu, " ")), sc = 0;
 if(!AR_RX.test(s) && (lab.indexOf(ingNorm(s)) >= 0 || (lab.length > 2 && ingNorm(s).indexOf(lab) >= 0))) sc = 5;
 toks.forEach(function(w){ if(AR_CATQ[w] && new RegExp(AR_CATQ[w]).test(lab)) sc = Math.max(sc, 4); });
 if(!sc && sk.length){ var ks = arKeys(lab, 2); if(sk.every(function(q){ return ks.some(function(k){ return skOk(q, k) || (q.length >= 3 && k.indexOf(q) === 0); }); })) sc = 3; }
 if(sc && (!best || sc > best.sc)) best = {v: o.value, sc: sc};
 });
 return best ? best.v : null;
}
function bpAttachSelect(id){
 var sel = el(id); if(!sel || sel.getAttribute("data-bpmic")) return; sel.setAttribute("data-bpmic", "1");
 var w = document.createElement("div"); w.style.cssText = "display:flex;gap:6px;align-items:center"; sel.parentNode.insertBefore(w, sel); w.appendChild(sel); sel.style.flex = "1";
 var b = document.createElement("button"); b.type = "button"; b.className = "mic-btn inline"; b.textContent = "🎤"; b.title = "Scegli a voce · اختيار بالصوت"; w.appendChild(b);
 var rec = null;
 b.onclick = function(){
 if(rec){ try{ rec.stop(); }catch(e){ bpWarn(e); } return; }
 rec = pkListen(function(t, fin){ if(!fin) return; var v = bpPickOption(sel, t); if(v == null){ bpFlash("❌ «" + t + "»", true); return; } sel.value = v; sel.dispatchEvent(new Event("change", {bubbles: true})); bpFlash("🎙️ «" + t + "» ✓"); }, function(on){ b.classList.toggle("on", on); if(!on) rec = null; });
 };
}
function bpAdminSetSearch(t){ var i = el("adminSearch"); i.value = t; renderAdminMenu(); bpFlash("🔍 «" + t + "»"); }
function bpAdminCmd(t){
 var s = arNorm(String(t).toLowerCase()), m;
 if(/منتج جديد|اضافه منتج|ضيف منتج|nuovo prodotto|aggiungi prodotto/.test(s)){ openProductModal(null); return; }
 if(/فئه جديده|قسم جديد|nuova categoria|categoria nuova/.test(s)){ openCategoryModal(); return; }
 if(/^(تحديث|ricarica|aggiorna)/.test(s)){ loadMenu(); return; }
 if(/^(مسح|امسح|تصفير|azzera|reset|pulisci)/.test(s)){ el("adminSearch").value = ""; el("adminStatusFilter").value = "all"; adminCategory = "Tutti"; renderAdminMenu(); bpFlash("🧹"); return; }
 if((m = s.match(/^(?:الفئه|فئه|القسم|قسم|categoria)\s+(.+)$/))){ var v = bpPickOption(el("adminCategorySelect"), m[1]); if(v != null){ el("adminCategorySelect").value = v; onAdminCategoryDropdownChange(v); bpFlash("📂 " + v); return; } }
 if(/غير متاح|منتهي|esauriti|nascosti/.test(s)){ el("adminStatusFilter").value = "inactive"; renderAdminMenu(); return; }
 if(/^(المتاح|نشط|attivi|solo attivi)/.test(s)){ el("adminStatusFilter").value = "active"; renderAdminMenu(); return; }
 if((m = s.match(/^(?:ابحث عن|ابحث|اعرض|cerca|trova|mostra)\s+(.+)$/))){ bpAdminSetSearch(m[1]); return; }
 bpAdminSetSearch(String(t).trim());
}
var BP_MKW = {name: /^(الاسم|اسم|nome)$/, cat: /^(الفئه|فئه|القسم|قسم|categoria)$/, price: /^(السعر|سعر|prezzo)$/, maxi: /^(ماكسي|maxi)$/, ings: /^(المكونات|مكونات|ingredienti|ingrediente)$/, save: /^(احفظ|حفظ|salva)$/, cancel: /^(الغاء|annulla)$/};
function bpModalVoice(t){
 var tk = arNorm(String(t).toLowerCase()).split(" "), segs = [], cur = null, act = [], pl = bpPools(), done = [];
 tk.forEach(function(w){
 var key = null; for(var k in BP_MKW) if(BP_MKW[k].test(w)) key = k;
 if(key === "save" || key === "cancel"){ act.push(key); return; }
 if(key){ cur = {k: key, w: []}; segs.push(cur); return; }
 if(cur) cur.w.push(w);
 });
 if(/غير متاح|esaurito|nascosto/.test(tk.join(" "))){ el("prodActive").checked = false; done.push("🚫"); } else if(/(^| )(متاح|disponibile)( |$)/.test(tk.join(" "))){ el("prodActive").checked = true; done.push("✅"); }
 segs.forEach(function(sg){
 var txt = sg.w.join(" ").trim(); if(!txt) return;
 if(sg.k === "name"){ el("prodName").value = bpCanon(txt, pl.p, false); done.push("📝 " + el("prodName").value); }
 else if(sg.k === "cat"){ var c = bpCanon(txt, pl.c, false); el("prodCat").value = c; bpAfterSet("prodCat", "cat", c, el("prodCat")); done.push("📂 " + c); }
 else if(sg.k === "price" || sg.k === "maxi"){ var n = bpParseNum(txt); if(n != null){ el(sg.k === "price" ? "prodPriceNorm" : "prodPriceMaxi").value = String(n); done.push((sg.k === "maxi" ? "Maxi " : "€ ") + n); } }
 else if(sg.k === "ings"){ bpSplitIngs(txt).forEach(function(g){ if(!modalIngArray.includes(g)) modalIngArray.push(g); }); renderModalIngChips(); done.push("🧂 " + bpSplitIngs(txt).length); }
 });
 bpFlash(done.length ? "✅ " + done.join(" · ") : "❌ «" + t + "»", !done.length);
 if(act.indexOf("save") >= 0 && done.length) setTimeout(function(){ el("saveProductBtn").click(); }, 400); else if(act.indexOf("cancel") >= 0) closeProductModal();
}
function bpMiniMic(btn, onFinal){
 var rec = null; btn.onclick = function(){ if(rec){ try{ rec.stop(); }catch(e){ bpWarn(e); } return; } rec = pkListen(function(t, fin){ if(fin) onFinal(t); else bpFlash("🎙️ " + t); }, function(on){ btn.classList.toggle("on", on); if(!on) rec = null; }); };
}
function bpVoiceInit(){
 try{
 ["customer","phone","address","notes","adminSearch","customExtraInput","newIngInput","prodName","prodCat","prodPriceNorm","prodPriceMaxi","newCatName","newCatFirstProd","newCatPrice","newCatDesc","renameCatInput"].forEach(function(id){ var k = id === "customer" ? "name" : id === "phone" ? "phone" : id === "notes" ? "notes" : "text"; attachMic(id, k, id === "customExtraInput" || id === "newIngInput"); });
 ["adminCategorySelect","adminStatusFilter","prodCatSelect","modalIngDropdown","catActionType","oldCatSelect"].forEach(bpAttachSelect);
 var tl = document.querySelector("#menuTab .topline > div");
 if(tl && !el("bpAdminMic")){
 var m = document.createElement("button"); m.type = "button"; m.id = "bpAdminMic"; m.className = "purple"; m.textContent = "🎙️ أمر صوتي"; m.title = "منتج جديد · فئة جديدة · ابحث عن… · الفئة… · مسح";
 var g = document.createElement("button"); g.type = "button"; g.className = "secondary bp-vl"; g.onclick = bpVoiceToggle;
 tl.insertBefore(g, tl.firstChild); tl.insertBefore(m, tl.firstChild); bpMiniMic(m, bpAdminCmd); bpVoicePills();
 }
 var pm = document.querySelector("#productModal .modal h3");
 if(pm && !el("bpMvMic")){
 var bar = document.createElement("div"); bar.className = "bp-mv";
 bar.innerHTML = '<button type="button" id="bpMvMic" class="purple">🎙️ إملاء المنتج بالصوت</button><button type="button" class="secondary bp-vl" onclick="bpVoiceToggle()"></button><small>«الاسم كباب، الفئة ساندوتشات، السعر ستة ونص، ماكسي ثمانية، المكونات لحمة بصل صلصة، احفظ»</small>';
 pm.parentNode.insertBefore(bar, pm.nextSibling); bpMiniMic(el("bpMvMic"), bpModalVoice); bpVoicePills();
 }
 }catch(e){ console.error("bpVoiceInit", e); }
}
bpVoiceInit(); setInterval(bpVoiceInit, 2500);
function bpAdminMatch(x, q){
 if(!q) return true; if((x.name + " " + (x.description || "") + " " + (x.category || "")).toLowerCase().indexOf(q) >= 0) return true;
 return AR_RX.test(q) ? arMatchProduct(x, q) : (q.length >= 3 && ssScoreQ(x, q) > 0);
}
function openProductPicker(){ ssOpen("menu"); }
var _cartModalLegacy = openCartIngModal;
openCartIngModal = function(key){
 var it = cart.get(key); if(!it) return;
 activeCartKey = key; tempRemovedIngs = new Set(it.removedIngs || []); tempAddedIngs = new Set(it.addedIngs || []);
 ssOpen("cart");
};

/* ===== GESTIONE AGGIUNTE (extra): prezzo, gruppo, rinomina, drag&drop ===== */
(function(){
 if(window.__bpExtras)return;window.__bpExtras=1;
 var KEY='bp_extras_cfg_v1',C={ov:{},groups:{},gp:{},custom:[]},PP0=Object.assign({},PK_PRICE),sel=new Set();
 try{var r=JSON.parse(localStorage.getItem(KEY)||'null');if(r)C=Object.assign(C,r);}catch(e){}
 var _ig=ingGroup,_ip=ingPrice;
 var appG=[];
 function apply(){
 appG.forEach(function(g){if(!C.groups[g]){delete PKG_LABEL[g];Object.keys(PKG_ORDER).forEach(function(k){PKG_ORDER[k]=PKG_ORDER[k].filter(function(x){return x!==g;});});}});appG=Object.keys(C.groups);
 Object.keys(C.groups).forEach(function(g){PKG_LABEL[g]=C.groups[g];Object.keys(PKG_ORDER).forEach(function(k){var a=PKG_ORDER[k];if(a.indexOf(g)<0)a.splice(Math.max(0,a.indexOf('Altro')),0,g);});});
 Object.keys(PKG_LABEL).forEach(function(g){PK_PRICE[g]=C.gp[g]!=null?C.gp[g]:(PP0[g]||0);});
 }
 function save(){if(BP_ROLE!=='manager')return;try{localStorage.setItem(KEY,JSON.stringify(C));}catch(e){}apply();push();}
 ingGroup=function(i){var o=C.ov[ingNorm(i)];return o&&o.g&&PKG_LABEL[o.g]?o.g:_ig(i);};
 ingPrice=function(i){var o=C.ov[ingNorm(i)];return o&&o.p!=null?o.p:_ip(i);};
 if(typeof bpAddKnownIngLayer==='function')bpAddKnownIngLayer(10,function(next){var l=next(),sn=new Set(l.map(ingNorm));C.custom.forEach(function(n){if(!sn.has(ingNorm(n))){sn.add(ingNorm(n));l.push(n);}});return l;});
 else console.error('[bp] bpAddKnownIngLayer mancante: ingredienti personalizzati non attivi');
 apply();

 var remote='unknown',SQL="create table if not exists extras_config (id int primary key, data jsonb not null default '{}', updated_at timestamptz default now());\nalter table extras_config enable row level security;\ndrop policy if exists \"extras_all\" on extras_config;\ncreate policy \"extras_read\" on extras_config for select using (true);\ncreate policy \"extras_write\" on extras_config for all to authenticated using (exists (select 1 from staff_profiles s where lower(s.email)=lower(auth.jwt()->>'email') and s.role='manager')) with check (exists (select 1 from staff_profiles s where lower(s.email)=lower(auth.jwt()->>'email') and s.role='manager'));\nalter publication supabase_realtime add table extras_config;";
 function st(){var e=document.getElementById('bpXst');if(!e)return;
 e.innerHTML=(function(){var ps=window.bpPhSyncState?bpPhSyncState():'unknown';return ps==='off'?'<div style="color:#b42318">📷 Foto: solo su questo dispositivo <button type="button" class="blue btn-sm" id="bpXphsql">📋 Copia SQL foto</button></div>':ps==='on'?'<div>📷 Foto sincronizzate con tutti i dispositivi</div>':'';})()+(remote==='on'?'☁️ Sincronizzato con tutti i dispositivi':remote==='unknown'?'⏳ Connessione...':'⚠️ Solo su questo dispositivo — crea la tabella su Supabase per sincronizzare <button type="button" class="blue btn-sm" id="bpXsql">📋 Copia SQL</button>');var pb=document.getElementById('bpXphsql');if(pb)pb.onclick=function(){bpPhSqlCopy();pb.textContent='✅ Copiato: incollalo in Supabase › SQL Editor';};
 var b=document.getElementById('bpXsql');if(b)b.onclick=function(){try{navigator.clipboard.writeText(SQL);b.textContent='✅ Copiato';}catch(x){prompt('Copia ed esegui in Supabase > SQL Editor:',SQL);}};}
 async function push(){if(BP_ROLE!=='manager'||remote!=='on'||typeof sb==='undefined'||!sb)return;
 try{var r=await sb.from('extras_config').upsert({id:1,data:C,updated_at:new Date().toISOString()});remote=r.error?'err':'on';}catch(e){remote='err';}st();}
 async function pull(){if(typeof sb==='undefined'||!sb)return;
 try{var r=await sb.from('extras_config').select('data').eq('id',1).maybeSingle();
 if(r.error){remote='off';st();return;}
 remote='on';var d=r.data&&r.data.data;
 if(d&&Object.keys(d).length){
 var nc=Object.assign({ov:{},groups:{},gp:{},custom:[]},d);
 if(JSON.stringify(nc)!==JSON.stringify(C)){C=nc;try{localStorage.setItem(KEY,JSON.stringify(C));}catch(e){}apply();
 var m=document.getElementById('bpXModal');if(m&&!m.classList.contains('hidden'))render();try{renderAdminMenu();populateProductDropdown();}catch(e){}}
 }else if(C.custom.length||Object.keys(C.ov).length||Object.keys(C.gp).length||Object.keys(C.groups).length)await push();
 }catch(e){remote='off';}st();}
 var iv=setInterval(function(){if(typeof sb!=='undefined'&&sb){clearInterval(iv);pull();try{sb.channel('bp-extras').on('postgres_changes',{event:'*',schema:'public',table:'extras_config'},pull).subscribe();}catch(e){}}},1000);
 document.addEventListener('visibilitychange',function(){if(!document.hidden)pull();});
 var X=function(id){return document.getElementById(id);};
 function G(){return PKG_ORDER.altro.slice();}
 function gOpts(sv){return G().map(function(g){return '<option value="'+esc(g)+'"'+(g===sv?' selected':'')+'>'+esc(PKG_LABEL[g]||g)+'</option>';}).join('');}
 function usage(k){return allMenu.filter(function(p){return parseIngredients(p.description).some(function(x){return ingNorm(x)===k;});});}
 window.bpXOpen=function(){
 if(BP_ROLE!=='manager'){alert('Solo il responsabile può modificare le aggiunte.');return;}
 if(!X('bpXModal')){
 var d=document.createElement('div');d.id='bpXModal';d.className='modal-backdrop hidden no-print';
 d.innerHTML='<div class="modal" style="max-width:980px;width:96vw;max-height:92vh;overflow:auto"><div class="bpx-top"><div style="display:flex;gap:8px;align-items:center"><h3 style="margin:0;flex:1">➕ Gestione Aggiunte (Extra)</h3><button type="button" class="secondary" id="bpXNg">📁 + Gruppo</button><button type="button" class="secondary" onclick="X_close()">✖</button></div>'+
 '<div class="muted" style="margin-top:4px">Cambia prezzo direttamente nella riga · cambia gruppo dal menu a tendina, trascinando o con la selezione multipla. Il prezzo del gruppo vale per tutte le aggiunte senza prezzo proprio (in arancione).</div>'+
 '<div id="bpXst" class="muted" style="margin-top:6px;font-weight:700"></div><input id="bpXq" placeholder="🔍 Cerca aggiunta..." style="margin-top:8px"><div class="bpx-add"><input id="bpXn" placeholder="＋ Nuova aggiunta (es. Bacon)"><select id="bpXg"></select><input id="bpXp" type="number" step="0.10" min="0" placeholder="€ gruppo"><button type="button" class="green" id="bpXa">Aggiungi</button></div>'+
 '<div class="bpx-bulk hidden" id="bpXb"><b>✔ <span id="bpXc">0</span></b><select id="bpXbg"></select><button type="button" class="blue" id="bpXbm">📂 Sposta</button><input id="bpXbp" type="number" step="0.10" min="0" placeholder="€"><button type="button" class="purple" id="bpXbs">💶 Imposta prezzo</button><button type="button" id="bpXbr">↺ Ripristina</button><button type="button" class="secondary" id="bpXbx">Deseleziona</button></div></div><div id="bpXl"></div></div>';
 document.body.appendChild(d);wire();
 }
 X('bpXModal').classList.remove('hidden');render();
 };
 window.X_close=function(){X('bpXModal').classList.add('hidden');try{renderAdminMenu();populateProductDropdown();}catch(e){}};
 function render(){
 st();var q=ingNorm(X('bpXq').value||''),b={},all=ingUnique(getAllKnownIngredients());
 X('bpXg').innerHTML=gOpts('Altro');X('bpXbg').innerHTML=gOpts('Altro');
 all.forEach(function(n){if(q&&ingNorm(n).indexOf(q)<0)return;var g=ingGroup(n);(b[g]=b[g]||[]).push(n);});
 var h='';
 G().forEach(function(g){
 var arr=b[g]||[];if(q&&!arr.length)return;
 arr.sort(function(x,y){return x.localeCompare(y,'it');});
 var cust=!!C.groups[g];
 h+='<div class="bpx-sec" data-g="'+esc(g)+'"><div class="bpx-gh"><input type="checkbox" class="adm-sel" data-gsel title="Seleziona gruppo"><span>'+esc(PKG_LABEL[g]||g)+'</span><small class="muted">'+arr.length+'</small>'+
 (cust?'<button type="button" data-gren>✏️</button><button type="button" data-gdel>🗑️</button>':'')+
 '<span class="gp">Prezzo gruppo € <input type="number" step="0.10" min="0" data-gp value="'+(PK_PRICE[g]!=null?PK_PRICE[g]:0)+'"></span></div>';
 h+=arr.length?arr.map(function(n){
 var k=ingNorm(n),o=C.ov[k],isC=C.custom.some(function(c){return ingNorm(c)===k;}),u=usage(k).length;
 return '<div class="bpx-row'+(sel.has(k)?' sel':'')+'" draggable="true" data-k="'+esc(k)+'" data-n="'+esc(n)+'"><input type="checkbox" class="adm-sel" data-s '+(sel.has(k)?'checked':'')+'><div class="bpx-nm"><span class="bpx-ph">'+(window.bpPh?bpPh(n):'')+'</span><span><b>'+esc(n)+'</b><small>'+(u?u+' prodotti':'solo extra')+'</small></span></div>'+
 '<input type="number" step="0.10" min="0" data-p class="'+(o&&o.p!=null?'pr-ov':'')+'" placeholder="'+(PK_PRICE[g]||0)+'" value="'+(o&&o.p!=null?o.p:'')+'">'+
 '<select data-g>'+gOpts(g)+'</select><div style="display:flex;gap:4px;flex-wrap:wrap"><label class="bpx-pb" title="Scatta foto · صوّر بالكاميرا">📷<input type="file" accept="image/*" capture="environment" data-phf hidden></label><label class="bpx-pb" title="Dalla galleria · من المعرض">🖼️<input type="file" accept="image/*" data-phf hidden></label>'+(window.bpPhIsCustom&&bpPhIsCustom(n)?'<button type="button" data-phdel title="Togli foto">🚫</button>':'')+'<button type="button" data-ren title="Rinomina">✏️</button>'+(o?'<button type="button" data-rs title="Ripristina">↺</button>':'')+(isC?'<button type="button" data-del title="Elimina">🗑️</button>':'')+'</div></div>';
 }).join(''):'<div class="bpx-empty">Trascina qui un\'aggiunta</div>';
 h+='</div>';
 });
 X('bpXl').innerHTML=h||'<div class="bpx-empty">Nessuna aggiunta trovata.</div>';
 X('bpXb').classList.toggle('hidden',!sel.size);X('bpXc').textContent=sel.size;
 try{if(window.bpPhHydrate)bpPhHydrate(X('bpXl'));}catch(e){}
 }
 function setO(k,f){var o=C.ov[k]||(C.ov[k]={});f(o);if(o.g==null&&o.p==null)delete C.ov[k];}
 function move(keys,g){keys.forEach(function(k){setO(k,function(o){o.g=g;});});save();render();}
 async function rename(k,old){
 var nn=prompt('Nuovo nome (se esiste già, verranno unite):',old);if(!nn||!nn.trim()||nn.trim()===old)return;nn=nn.trim();var nk=ingNorm(nn),us=usage(k);
 if(us.length&&!confirm('Rinominare "'+old+'" in "'+nn+'" in '+us.length+' prodotti?'))return;
 for(var i=0;i<us.length;i++){var p=us[i],l=parseIngredients(p.description).map(function(x){return ingNorm(x)===k?nn:x;});
 var r=await sb.from('menu').update({description:formatIngredients(ingUnique(l))}).eq('id',p.id);if(r.error){alert('Errore: '+r.error.message);return;}}
 var ci=C.custom.findIndex(function(c){return ingNorm(c)===k;});if(ci>=0)C.custom[ci]=nn;
 if(C.ov[k]){C.ov[nk]=Object.assign({},C.ov[k],C.ov[nk]||{});delete C.ov[k];}
 save();if(us.length)await loadMenu();render();
 }
 function wire(){
 var L=X('bpXl');X('bpXq').oninput=render;
 X('bpXa').onclick=function(){var n=X('bpXn').value.trim();if(!n)return;var k=ingNorm(n);
 if(getAllKnownIngredients().some(function(x){return ingNorm(x)===k;})){alert('Esiste già.');return;}
 C.custom.push(n);var g=X('bpXg').value,p=X('bpXp').value;if(g&&g!==_ig(n))setO(k,function(o){o.g=g;});
 if(p!=='')setO(k,function(o){o.p=Number(p);});save();X('bpXn').value='';X('bpXp').value='';render();};
 X('bpXn').onkeydown=function(e){if(e.key==='Enter')X('bpXa').click();};
 X('bpXNg').onclick=function(){var n=prompt('Nome nuovo gruppo (puoi aggiungere un emoji, es. 🍳 Uova):');if(!n||!n.trim())return;n=n.trim();if(PKG_LABEL[n]){alert('Esiste già.');return;}C.groups[n]=n;save();render();};
 X('bpXbm').onclick=function(){move([...sel],X('bpXbg').value);};
 X('bpXbs').onclick=function(){var v=X('bpXbp').value;if(v==='')return;sel.forEach(function(k){setO(k,function(o){o.p=Number(v);});});save();render();};
 X('bpXbr').onclick=function(){sel.forEach(function(k){delete C.ov[k];});save();render();};
 X('bpXbx').onclick=function(){sel.clear();render();};
 L.onchange=function(e){var t=e.target,row=t.closest('.bpx-row'),sec=t.closest('.bpx-sec');
 if(t.hasAttribute&&t.hasAttribute('data-phf')){var f=t.files&&t.files[0];if(!f||!row)return;var nm=row.dataset.n;
 bpPhSet(nm,f).then(function(stt){render();try{if(typeof ssRedrawTop==='function'&&document.querySelector('.ss-bd'))ssRedrawTop();}catch(x){}
 if(stt==='off')alert('📷 Foto salvata solo su questo dispositivo.\nPer vederla su tutti i dispositivi: premi «Copia SQL foto» in alto ed eseguilo in Supabase › SQL Editor.');}).catch(function(){alert('Foto non valida, riprova.');});return;}
 if(t.hasAttribute('data-gsel')){sec.querySelectorAll('.bpx-row').forEach(function(r){t.checked?sel.add(r.dataset.k):sel.delete(r.dataset.k);});render();return;}
 if(t.hasAttribute('data-gp')){var gv=t.value;if(gv==='')delete C.gp[sec.dataset.g];else C.gp[sec.dataset.g]=Number(gv);save();render();return;}
 if(!row)return;var k=row.dataset.k;
 if(t.hasAttribute('data-s')){t.checked?sel.add(k):sel.delete(k);render();}
 else if(t.hasAttribute('data-p')){setO(k,function(o){if(t.value==='')delete o.p;else o.p=Number(t.value);});save();render();}
 else if(t.hasAttribute('data-g')){setO(k,function(o){if(t.value===_ig(row.dataset.n))delete o.g;else o.g=t.value;});save();render();}};
 L.onclick=function(e){var t=e.target.closest('button');if(!t)return;var row=t.closest('.bpx-row'),sec=t.closest('.bpx-sec');
 if(t.hasAttribute('data-phdel')){bpPhDel(row.dataset.n).then(function(){render();try{if(typeof ssRedrawTop==='function'&&document.querySelector('.ss-bd'))ssRedrawTop();}catch(x){}});}
 else if(t.hasAttribute('data-ren'))rename(row.dataset.k,row.dataset.n);
 else if(t.hasAttribute('data-rs')){delete C.ov[row.dataset.k];save();render();}
 else if(t.hasAttribute('data-del')){if(!confirm('Eliminare "'+row.dataset.n+'"?'))return;C.custom=C.custom.filter(function(c){return ingNorm(c)!==row.dataset.k;});delete C.ov[row.dataset.k];sel.delete(row.dataset.k);save();render();}
 else if(t.hasAttribute('data-gren')){var g=sec.dataset.g,n=prompt('Nuovo nome gruppo:',PKG_LABEL[g]);if(n&&n.trim()){C.groups[g]=n.trim();save();render();}}
 else if(t.hasAttribute('data-gdel')){var gg=sec.dataset.g;if(!confirm('Eliminare il gruppo? Le aggiunte tornano al gruppo automatico.'))return;delete C.groups[gg];delete C.gp[gg];Object.keys(C.ov).forEach(function(k){if(C.ov[k].g===gg){delete C.ov[k].g;if(C.ov[k].p==null)delete C.ov[k];}});Object.keys(PKG_ORDER).forEach(function(kd){PKG_ORDER[kd]=PKG_ORDER[kd].filter(function(x){return x!==gg;});});delete PKG_LABEL[gg];save();render();}};
 L.ondragstart=function(e){var row=e.target.closest('.bpx-row');if(!row)return;if(!sel.has(row.dataset.k)){sel.clear();sel.add(row.dataset.k);}e.dataTransfer.setData('text/plain','x');};
 L.ondragover=function(e){var s=e.target.closest('.bpx-sec');if(!s)return;e.preventDefault();L.querySelectorAll('.over').forEach(function(x){x.classList.remove('over');});s.classList.add('over');};
 L.ondrop=function(e){var s=e.target.closest('.bpx-sec');if(!s)return;e.preventDefault();var ks=[...sel];sel.clear();move(ks,s.dataset.g);};
 L.ondragend=function(){L.querySelectorAll('.over').forEach(function(x){x.classList.remove('over');});};
 }
})();

