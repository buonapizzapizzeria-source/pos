/* v120: finestra a pulsanti (stessa grafica di bpShowChoice) per scegliere la metà dubbia */
window.bpShowHalfChoice = function(o){
  var old = document.getElementById("bpChoice"); if(old) old.remove();
  var d = document.createElement("div"); d.id = "bpChoice";
  d.style.cssText = "position:fixed;inset:0;z-index:2147483600;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;padding:12px";
  var box = document.createElement("div");
  box.style.cssText = "background:#fff;color:#101828;border-radius:18px;padding:14px;width:min(560px,100%);max-height:80vh;overflow:auto;box-sizing:border-box";
  var h = document.createElement("div"); h.style.cssText = "font-weight:900;font-size:17px;margin-bottom:4px"; h.textContent = o.title; box.appendChild(h);
  if(o.sub){ var s = document.createElement("div"); s.style.cssText = "font-size:13px;color:#667085;margin-bottom:8px"; s.textContent = o.sub; box.appendChild(s); }
  o.opts.forEach(function(p){
    var b = document.createElement("button"); b.type = "button";
    b.style.cssText = "display:flex;justify-content:space-between;align-items:center;width:100%;min-height:56px;margin:6px 0;padding:10px 14px;border-radius:14px;border:2px solid #d92d20;background:#fff;color:#101828;font-weight:800;font-size:16px";
    var pr = ""; try{ pr = pkSizePrice(p, o.size || "Normale"); }catch(e){}
    b.innerHTML = "<span></span><span></span>"; b.firstChild.textContent = p.name; b.lastChild.textContent = pr !== "" ? euro(pr) : "";
    b.onclick = function(){ d.remove(); o.onPick(p); }; box.appendChild(b);
  });
  var c = document.createElement("button"); c.type = "button";
  c.style.cssText = "width:100%;min-height:48px;margin-top:6px;border-radius:14px;border:0;background:#eef0f4;color:#344054;font-weight:800";
  c.textContent = "Annulla"; c.onclick = function(){ d.remove(); if(o.onCancel) o.onCancel(); };
  box.appendChild(c); d.appendChild(box);
  d.onclick = function(e){ if(e.target === d){ d.remove(); if(o.onCancel) o.onCancel(); } };
  document.body.appendChild(d);
};
/* v120: chiede (a tocchi) le metà dubbie, poi aggiunge la pizza al carrello */
window.bpHalfAsk = function(it){
  var parts = it.parts, idx = [];
  parts.forEach(function(x, i){ if(x.unres) idx.push(i); });
  var has = function(p, ing){ var k = ingNorm(ing); return parseIngredients((p && p.description) || "").some(function(g){ return ingNorm(g) === k; }); };
  var finish = function(){
    parts.forEach(function(x){ if(x.dupOf != null && parts[x.dupOf] && !parts[x.dupOf].unres){ x.p = parts[x.dupOf].p; x.rem = (parts[x.dupOf].rem || []).slice(); } });
    var ok = false; try{ ok = window.bpSplitAdd(parts, it.qty, it.size); }catch(e){ bpWarn(e); }
    if(!ok) window.bpSplitFallback(parts, it.qty, it.size);
    renderCart();
    try{ ssToast("✅ " + it.qty + "× Pizza " + (parts.length === 2 ? "metà metà" : parts.length + " gusti") + ": " + parts.map(function(x){ return "½ " + x.p.name; }).join(" / ") + (it.size === "Maxi" ? " Maxi" : "")); }catch(e){}
  };
  var step = function(k){
    if(k >= idx.length){ finish(); return; }
    var i = idx[k], x = parts[i], others = parts.filter(function(y){ return y !== x && !y.unres; }).map(function(y){ return y.p.name; }).filter(function(n, q, a){ return a.indexOf(n) === q; }).join(", ");
    window.bpShowHalfChoice({
      title: (parts.length === 2 ? (i === 0 ? "Prima metà" : "Seconda metà") : ["Primo", "Secondo", "Terzo", "Quarto"][i] + " gusto") + " — «" + x.unres.q + "» quale?",
      sub: others ? (parts.length === 2 ? "L'altra metà: " : "Gli altri gusti: ") + others : "", opts: x.unres.opts, size: it.size,
      onPick: function(p){ x.p = p; x.rem = (x.pendRem || []).filter(function(g){ return has(p, g); }); delete x.unres; step(k + 1); },
      onCancel: function(){ try{ ssToast("❎ Pizza metà metà annullata"); }catch(e){} }
    });
  };
  step(0);
};
/* b31: arParseOrder = punto d'ingresso + livelli ordinati (bpAddArParseLayer, sync, su bpLayerRun):
   40 correzioni apprese (__arOriginal, alias ASR, __arRawSpoken, prep), 30 lattosio/glutine nella stessa frase (richiama next piu' volte), 20 alias appresi (gemAliasRewrite),
   10 pulizia testo + note cottura/solo/extra kebab/piu', sopra bpArParseBase. Un livello e' function(text, next): next(text2) esegue i livelli piu' interni e la base; ritorna l'array items (con .unparsed).
   Esecuzione dal valore `at` piu' alto (esterno) al piu' basso, poi la base. I livelli si registrano al caricamento, nello stesso ordine delle vecchie 4 avvolgenti. */
var bpArParseLayers = [];
function bpAddArParseLayer(at, fn){ bpLayerAdd(bpArParseLayers, at, fn); }
function arParseOrder(text){ return bpLayerRun(bpArParseLayers, bpArParseBase, text); }
function bpArParseBase(text){
 var __rawToks = String(window.__arRawSpoken || text || "").toLowerCase().replace(/[.,;:!?'"]/g, " ").split(/\s+/).filter(Boolean);
 var pendSz = null, pendBaby = false, __hh = [], toks = window.bpHalfPre(arTok(text).filter(function(w){ return w !== "e" && w !== "ed" && w !== "اي"; }), __hh), items = [], cur = null, mode = null, pq = null, last = -1, solo = false, pendMenu = false, all = ingUnique(getAllKnownIngredients()); AR_HINT = null;
 for(var i = 0; i < toks.length; i++){
 var w = toks[i];
 if(w.indexOf("§hh") === 0){ var __hp = __hh[Number(w.slice(3))]; items.push({half: true, screen: !!__hp.screen, parts: __hp, qty: pq || 1, explicit: true, size: __hp.size || (pendSz === "Maxi" ? "Maxi" : "Normale"), rem: [], add: [], menu: false, p: {name: "Pizza " + (__hp.length === 2 ? "metà metà" : __hp.length + " gusti") + ": " + window.bpGroupGusti(__hp.map(function(x){ return x.p.name + (x.add && x.add.length ? " +" + x.add.join(" +") : ""); }), __hp.length), category: "Pizza"}}); if((__hp.baby || pendBaby) && !__hp.screen) __hp.extraNote = "BABY"; if(__hp.screen){ items[items.length - 1].p.name = "Pizza " + (__hp.length === 2 ? "metà metà" : __hp.length + " gusti") + " · scegli i gusti"; } pq = null; pendSz = null; pendBaby = false; cur = null; mode = null; pendMenu = false; last = -1; continue; }
 if(window.bpMenuWordRx.test(w)){ var __nx = arFindProduct(toks, i + 1); if(!(__nx && /^menu\b/.test(ingNorm(__nx.p.name)))){ pendMenu = true; continue; } }
 if(AR_GEN_MAP[w]){ AR_HINT = AR_GEN_MAP[w]; continue; }
 if(AR_LAT_GEN[w]) AR_HINT = AR_LAT_GEN[w];
 if(arIsSenza(w)){ mode = "r"; continue; }
 if(AR_EXTRA[w]){ mode = "e"; continue; }
 if(cur && !cur.half && (w === "con" || w === "col" || w === "aggiungi" || w === "aggiunta" || w === "aggiunte")){ mode = "c"; continue; } /* b38.10: «con» = aggiunte sul prodotto appena detto (il menu le confronta dopo) */
 if(w === "و") continue;
 if(AR_SOLO[w]){ solo = true; continue; }
 var itn = AR_IT_NUM[w] != null ? AR_IT_NUM[w] : null;
 if(itn != null && toks[i + 1]){ var nsk = tokSkel(toks[i + 1]); if(nsk && getActiveMenu().some(function(p){ var nw = ingNorm(p.name).split(" "), k = nw.indexOf(AR_IT_AR[w] || w); return k >= 0 && k + 1 < nw.length && skOk(nsk, latSkel(nw[k + 1])); })) itn = null; } /* "quattro stagioni", "tre formaggi" = nome prodotto, non quantità */
 if(/^\d+$/.test(w) && Number(w) > 30){ continue; } /* v95-fix1: 371, 8399, 43... = telefono/civico, non quantità */
 if(AR_NUM[w] != null || /^\d+$/.test(w) || itn != null){
 var nv = Math.max(1, Math.min(50, Number(itn != null ? itn : (/^\d+$/.test(w) ? w : AR_NUM[w])))), ahead = false;
 for(var a = 1; a <= 2; a++){ if(i + a < toks.length && toks[i + a] !== "و" && arFindProduct(toks, i + a)) ahead = true; }
 var __nx1 = toks[i + 1] || "";
 if(cur && !cur.half && cur.qty > nv && (__nx1 === "con" || __nx1 === "col" || arIsSenza(__nx1))){ cur.qty -= nv; cur = {p: cur.p, qty: nv, explicit: true, size: cur.size, baby: cur.baby, rem: [], add: [], menu: cur.menu}; items.push(cur); pq = null; mode = null; last = i + 1; continue; } /* b38.10: «tre margherite, una con funghi» = 2 + 1 */
 if(!ahead && cur && !mode && last === i && !cur.explicit){ cur.qty = nv; cur.explicit = true; pq = null; } else pq = nv; /* b38.10: «due margherita una …» non riscrive il 2 */
 mode = null; continue;
 }
 if(AR_MAXI[w]){ if(cur && pq == null){ cur.size = "Maxi"; last = i + 1; } else pendSz = "Maxi"; continue; }
 if(AR_BABY[w]){ if(cur && pq == null){ cur.baby = true; last = i + 1; } else pendBaby = true; continue; }
 if(AR_NORM[w]){ if(cur){ cur.size = "Normale"; last = i + 1; } continue; } if(typeof BP_SIZE_WORD !== "undefined" && BP_SIZE_WORD[w]){ if(cur) last = i + 1; continue; } /* v96-fix3: "piccola"/"lattina" non sono ingredienti */
 if(mode && cur){
 var __pool = mode === "r" ? ingUnique(parseIngredients(cur.p.description)) : all, g = arFindIng(toks, i, __pool, mode === "r");
 if(g && g.len > 1 && ingNorm(g.ing).split(" ").map(bpWStem).indexOf(bpWStem(ingNorm(toks[i + 1] || ""))) < 1){ /* b38.517: «funghi porcini» = واحد */ var __g1 = arFindIng(toks.slice(0, i + 1), i, __pool, mode === "r"), __g2 = arFindIng(toks, i + 1, __pool, mode === "r"); if(__g1 && __g2 && (__g1.ing === g.ing || bpWStem(ingNorm(__g1.ing)) === bpWStem(toks[i]))) g = __g1; } /* b38.11: «peperoni tonno» = Peperoni + Tonno (non «Peperoncino») */ /* b38.10: «speck brie» = Speck + Brie (non «Speck» che mangia «brie») */
 if(g){ var set = mode === "r" ? cur.rem : cur.add; if(set.indexOf(g.ing) < 0 && !(mode === "c" && arBaseHas(cur.p, g.ing))) set.push(g.ing); /* b38.10: «con X» e X c'e' gia' nel prodotto: niente da aggiungere */ i += g.len - 1; last = i + 1; continue; }
 if(!g && mode === "r" && !cur.half && arIsSenza(toks[i - 1] || "") && (bpIngWord(w) || (/^[a-zà-ù]{4,}$/.test(w) && __bpIY[bpWStem(ingNorm(w))] && !BP_ORDER_STOP[w]))){ var __mn = toks[i + 1] || "", __m2 = __mn && all.filter(function(x){ return ingNorm(x) === ingNorm(w + " " + __mn); })[0]; (cur.miss = cur.miss || []).push(__m2 || bpIngWord(w) || w); if(__m2) i++; last = i + 1; continue; } /* b38.547: «senza» حاجة مش جوّه الصنف: بتتقال للكاشير، وما تشيلش غيرها */
 }
 var f = arFindProduct(toks, i);
 if(f && cur && cur.built && pq == null && (f.len === 1 || bpIngWord(w)) && arFindIng([w], 0, all)) f = null; /* b38.517: بيتزا بالمكونات: الكلمة الجاية مكوّن كمان */
 if(f && f.len === 1 && !AR_HINT && tokSkel(toks[i]) === "kb"){ var __ms = pendMenu || window.bpMenuWordRx.test(toks[i - 1] || ""), __kp = getActiveMenu().filter(function(p){ return /\bke[bp]ab\b/.test(ingNorm(p.name)) && /^men[uù]\b/i.test(p.name) === !!__ms; }); if(__kp.length > 1){ items.push({choice: true, noRem: true, title: __ms ? "Quale menu kebab?" : "Quale kebab?", ing: "Kebab", qty: pq || 1, opts: __kp}); cur = null; pq = null; pendMenu = false; pendSz = null; pendBaby = false; mode = null; last = i + 1; continue; } } /* «kebab» da solo: più prodotti kebab → scegli con i bottoni (mai una pizza a caso) */
 if(AR_IT_GEN[toks[i]] && (!f || f.len === 1 || (ingNorm(f.p.name).indexOf(toks[i]) !== 0 && ingNorm(f.p.name).indexOf(bpWStem(toks[i])) !== 0))) continue; /* b38.10: «piadine tonno» = Piadina Tonno */ /* parola generica ("pizza") non è un prodotto: evita falso match con "Pazza" */
 if(f && cur && !solo && !AR_HINT && !pendMenu && f.len === 1 && arIsPizza(f.p) && ingNorm(f.p.name).split(" ").length > 1){ /* parola singola che è anche un ingrediente ("patatine") dopo una pizza = EXTRA, non un'altra pizza (es. "Wurstel e Patatine") */
 var ihp = arFindIng(toks, i, all); if(ihp && ihp.len >= f.len) f = null;
 }
 if(f && cur && !arIsPizza(f.p) && pq == null && !AR_HINT && !pendMenu && !(/\b(acqua|coca|fanta|sprite|birra|red bull|monster|te pesca|te limone)\b/.test(ingNorm(f.p.name)) && ingNorm(f.p.name).split(" ").indexOf(w) >= 0)){ var ihx = arFindIng(toks, i, all); if(ihx && ihx.len >= f.len) f = null; } /* v96-fix3: con un numero davanti ("una patatine", "un menu piadina kebab") o una bibita, è un NUOVO articolo, non un extra */
 if(f){
 if(cur && cur.p === f.p && last === i && pq == null){ i += f.len - 1; last = i + 1; continue; }
 var soloRem = [];
 if(solo){ try{ var ihs = arFindIng(toks, i, ingUnique(parseIngredients(f.p.description))); if(ihs) soloRem = window.arAutoRem(f.p, ihs.ing); }catch(e){ bpWarn(e); } solo = false; }
 var __tw = (pendMenu && !arIsPizza(f.p)) ? window.bpMenuTwin(getActiveMenu(), f.p) : null; /* b38.332: le pizze restano col flag +Menù */ if(__tw){ try{ var __tk = parseIngredients(__tw.description).map(ingNorm); if(!parseIngredients(f.p.description).every(function(g){ var n = ingNorm(g); return __tk.indexOf(n) >= 0 || __tk.indexOf(ingNorm(f.p.name)) >= 0 && ingNorm(f.p.name).split(" ").indexOf(n) >= 0; })) __tw = null; /* b38.517: «Piadina Falafel» جوه المنيو = Falafel موجودة */ }catch(_e){ __tw = null; } } /* b38.332: il gemello si usa solo se il suo listino contiene gli ingredienti del prodotto (così senza/solo/extra restano applicabili) */ cur = {p: __tw || f.p, qty: pq || 1, explicit: pq != null, size: pendSz || "Normale", baby: pendBaby, rem: soloRem, add: [], menu: !__tw && pendMenu && arIsPizza(f.p) && !pendSz && !pendBaby}; pendMenu = false; pendSz = null; pendBaby = false; items.push(cur); pq = null; mode = null; AR_HINT = null; i += f.len - 1; last = i + 1;
 }else if(!mode && !(typeof BP_ORDER_STOP !== "undefined" && BP_ORDER_STOP[w]) && w.length >= 3){ /* v96-fix3: parole d'ordine/articoli non sono ingredienti */
 var ih = arFindIng(toks, i, all);
 if(ih){
 var qn = pq || 1, __dq = pq != null && /^(integrale|senza glutine)$/i.test(ih.ing) && bpIngWord(w); pq = null;
 if(cur && !__dq){
 if(!arBaseHas(cur.p, ih.ing) && cur.add.indexOf(ih.ing) < 0) cur.add.push(ih.ing);
 }else{
 /* b38.517: مكوّنين ورا بعض من غير اسم بيتزا («una pizza ricotta uovo salame»)، أو عجينة لوحدها («una integrale») = Margherita + المكونات، والقاعدة بتاعة «نفس مكونات بيتزا تانية» بتحوّلها لو موجودة */
 var __mg = (bpIngWord(toks[i + ih.len]) || /^(integrale|senza glutine)$/i.test(ih.ing)) && bpIngWord(w) ? getActiveMenu().filter(function(p){ return ingNorm(p.name).replace(/^pizza /, "") === "margherita"; })[0] : null;
 if(__mg){ cur = {p: __mg, qty: qn, explicit: true, size: pendSz || "Normale", baby: pendBaby, rem: [], add: [ih.ing], menu: false, built: true}; pendSz = null; pendBaby = false; items.push(cur); i += ih.len - 1; last = i + 1; continue; }
 var cands = arPizzasWith(ih.ing);
 if(cands.length === 1){ cur = {p: cands[0], qty: qn, size: "Normale", rem: arAutoRem(cands[0], ih.ing), add: []}; items.push(cur); }
 else if(cands.length > 1){ items.push({choice: true, ing: ih.ing, qty: qn, opts: cands}); cur = null; }
 }
 i += ih.len - 1; last = i + 1;
 }
 }
 }
 AR_HINT = null;
 /* v-unk1: parole non riconosciute non devono sparire in silenzio */
 try{ items.unparsed = window.bpUnparsedWords(__rawToks); }catch(e){ items.unparsed = []; }
 return items;
}
/* b38.10: livello 45 (il piu' esterno, dopo correzioni/lattosio/alias/più-extra): prima il menu. «margherita con tonno» = Tonno, «margherita con speck e brie» = Speck Brie,
   «margherita con prosciutto e funghi» = Regina (stessi ingredienti, prezzo del listino). Se nel menu non c'e', restano le aggiunte. */
if(typeof bpAddArParseLayer === 'function') bpAddArParseLayer(45, function(text, next){
 var items = next(text);
 try{ (items || []).forEach(function(it){ if(!it || it.choice || it.half || it.menu || it.baby || !it.p || !it.add || !it.add.length || (it.rem && it.rem.length)) return; var m = window.bpMenuComposeEx(it.p, it.add, it.size); if(m){ it.composed = {from: it.p.name, add: it.add.slice(), fuzzy: !!m.fuzzy}; it.p = m.p; it.add = []; if(m.rem && m.rem.length) it.rem = m.rem.slice(); } }); }catch(e){ bpWarn(e); }
 return items;
});
else console.error('[bp] bpAddArParseLayer mancante: «prima il menu» non attivo');
/* v-unk1: vocabolario = nomi prodotti + descrizioni + ingredienti + parole d'ordine; il resto (>=4 lettere) e' sconosciuto */
/* v-log12: كل تنبيه كلمة غير متعرّفة + قرار الكاشير (تأكيد/إلغاء) يتسجل محلياً */
window.bpLogUnk = function(spoken, unknown, confirmed){
 try{
  var k = "bp_voice_unk_log", a = [];
  try{ a = JSON.parse(localStorage.getItem(k) || "[]") || []; }catch(e){ a = []; }
  a.push({ts: new Date().toISOString(), spoken: String(spoken || ""), unknown: (unknown || []).slice(), decision: confirmed ? "confirmed" : "cancelled"});
  if(a.length > 500) a = a.slice(a.length - 500);
  localStorage.setItem(k, JSON.stringify(a));
 }catch(e){}
};
window.bpUnparsedWords = function(toks){
 var WORDS_OK = {solo:1,soltanto:1,"menù":1,baby:1,bebe:1,maxi:1,normale:1,porzione:1,porzioni:1,grazie:1,favore:1,prego:1,buongiorno:1,buonasera:1,ciao:1,scusi:1,subito:1,adesso:1,presto:1,dopo:1,minuti:1,ore:1,euro:1,sono:1,siamo:1,voglio:1,vorrei:1,avere:1,aggiungi:1,aggiunto:1,metti:1,togli:1,numero:1,telefono:1,cliente:1,indirizzo:1,questo:1,quella:1,quello:1,resto:1,gusti:1,gusto:1,quarto:1,quarti:1,"metà":1,meta:1,divisa:1,diviso:1,pizza:1,pizze:1,tavolo:1,asporto:1,consegna:1,ritiro:1,domicilio:1,senza:1,contanti:1,carta:1,sono:1,vorrei:1,voglio:1,anche:1,poi:1,stesso:1,altro:1,altra:1,mangia:1,qui:1,Pineta:0};
 var V = {}, add = function(x){ String(x || "").toLowerCase().split(/[^a-zà-ùa-z0-9]+/).forEach(function(w){ if(w) V[w] = 1; }); };
 try{ getActiveMenu().forEach(function(p){ add(p.name); add(p.description); }); }catch(e){}
 try{ getAllKnownIngredients().forEach(add); }catch(e){}
 var out = [];
 (toks || []).forEach(function(w){
  w = String(w || "");
  if(!w || w.indexOf("§") === 0 || w.length < 4 || /^\d+$/.test(w) || V[w]) return;
  if(typeof BP_ORDER_STOP !== "undefined" && BP_ORDER_STOP[w]) return;
  if(WORDS_OK[w]) return;
  /* variante vicina di una parola del menu/ingredienti (es. patatina -> patatine, fritta -> fritte): non e' sconosciuta */
  var near = false; if(w.length >= 5){ for(var v in V){ if(v.length >= 5 && Math.abs(v.length - w.length) <= 2 && lev(w, v) <= 2){ near = true; break; } } }
  if(near) return;
  if(out.indexOf(w) < 0) out.push(w);
 });
 return out;
};
/* v-mic1: UN SOLO cervello per 🎤 piccolo (accanto a ⌨️) e 🎙️ rosso: frase d'ordine completa -> estrazione completa; solo prodotti con numero/menu/senza/extra -> aggiunge subito; altrimenti cerca */
function bpVoiceIsFullOrder(text){
 var t = String(text || ""); try{ t = bpArDigits(t); }catch(e){}
 var l = t.toLowerCase(), NW = "uno|una|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici|mezzanotte";
 if(/\d(?:[\s.\-]?\d){8,11}/.test(l)) return true;
 if(/\b(?:via|viale|piazza|piazzale|corso|largo|strada|vico)\s+\S+/.test(l)) return true;
 if(/\b(?:tavolo|asporto|ritiro|consegna|domicilio|glovo|deliveroo|just\s?eat|justeat)\b/.test(l)) return true;
 if(new RegExp("\\b(?:per\\s+le|per\\s+l'|alle|entro\\s+le|verso\\s+le)\\s*(?:\\d|(?:" + NW + ")\\b)").test(l)) return true;
 if(/\b(?:paga|pago|pagato|pagare|pagher\w*|contanti|bancomat|resto)\b/.test(l)) return true;
 if(/\b(?:totale|sconto)\b/.test(l)) return true;
 if(/(?:توصيل|ديليفري|دليفري|ترابيزه|ترابيزة|طاوله|طاولة|عنوان|تليفون|رقم التليفون)/.test(l)) return true;
 return false;
}
window.bpVoiceIsFullOrder = bpVoiceIsFullOrder;
/* b26: bpVoiceSmartFinal = punto d'ingresso + livelli ordinati (bpAddVoiceLayer, sync): 50 risposta vocale, 40 riserva Gemini ("search" -> "order"),
   30 comandi di correzione (cmd, taglia), 20 registro voicelog, 10 percorso tavolo/asporto/consegna (taglia) sopra bpVoiceSmartFinalBase.
   Un livello e' function(text, next): chiama `return next(text)` (una sola volta) per passare al livello piu' interno, oppure ritorna senza chiamarlo.
   Il valore di ritorno resta "order" | "add" | "search". Esecuzione dal valore `at` piu' alto (esterno) al piu' basso, poi la base. */
var bpVoiceLayers = [];
function bpAddVoiceLayer(at, fn){
  var i = 0; while(i < bpVoiceLayers.length && bpVoiceLayers[i].at <= at) i++;
  bpVoiceLayers.splice(i, 0, {at: at, fn: fn});
}
function bpVoiceRun(text){
  var ls = bpVoiceLayers.slice().reverse(), k = 0;
  function next(t2){
   if(k < ls.length){ var l = ls[k++]; return l.fn(t2, next); }
   return bpVoiceSmartFinalBase(t2);
  }
  return next(text);
}
function bpVoiceSmartFinal(text){ return bpVoiceRun(text); }
function bpVoiceSmartFinalBase(text){
 /* ritorna: "order" | "add" | "search" */
 text = String(text || "").trim(); if(!text) return "search";
 if(bpVoiceIsFullOrder(text)){
  try{ var ta = document.getElementById("voiceSmartInput"); if(ta) ta.value = text; }catch(e){ bpWarn(e); }
  try{
   Promise.resolve(runFullOrderExtraction(false)).then(function(){
    try{
     var g = function(id){ var x = document.getElementById(id); return x ? String(x.value || "").trim() : ""; }, n = 0;
     try{ cart.forEach(function(it){ n += it.qty; }); }catch(e){}
     var parts = [g("customer"), g("address"), g("phone")].filter(Boolean); if(n) parts.push(n + " pz");
     if(parts.length) ssToast("✅ " + parts.join(" · "));
    }catch(e){ bpWarn(e); }
   });
  }catch(e){ bpWarn(e); }
  return "order";
 }
 var added = false; try{ added = bpmVoiceAdd(text); }catch(e){ bpWarn(e); }
 return added ? "add" : "search";
}
window.bpVoiceSmartFinal = bpVoiceSmartFinal;
function bpmVoiceAdd(text){
 var items = arParseOrder(text);
 if(!items.length) return false;
 var go = items.some(function(it){
  if(it.choice) return it.qty > 1;
  return !!(it.menu || it.explicit || it.qty > 1 || it.rem.length || it.add.length || it.size === "Maxi" || it.baby);
 });
 if(!go) return false;
 return arProcess(text, false);
}
/* b32: arProcess = punto d'ingresso + livelli ordinati (bpAddArProcessLayer, sync, runner a 2 argomenti bpArProcessRun) sopra bpArProcessBase:
   30 registro "miss" (bpLog) se il risultato e' false, 20 snapshot "indietro" (snap prima, pop se false), 10 protezione errori (try/catch -> console.error + toast + false).
   Un livello e' function(text, auto, next): chiama `next(text2, auto2)` una volta e ritorna il suo risultato (true/false). Ogni next ricorda la sua posizione (from(k)).
   Esecuzione dal valore `at` piu' alto (esterno) al piu' basso, poi la base. I livelli si registrano al caricamento, nello stesso ordine delle vecchie 3 avvolgenti. */
var bpArProcessLayers = [];
function bpAddArProcessLayer(at, fn){ bpLayerAdd(bpArProcessLayers, at, fn); }
function bpArProcessRun(text, auto){
 var ls = bpArProcessLayers.slice();
 function from(k){ return function(t2, a2){ return k < 0 ? bpArProcessBase(t2, a2) : ls[k].fn(t2, a2, from(k - 1)); }; }
 return from(ls.length - 1)(text, auto);
}
function arProcess(text, auto){ return bpArProcessRun(text, auto); }
function bpArProcessBase(text, auto){
 var items = arParseOrder(text), ar = bpVoiceLang() === "ar-EG", msg;
 /* v-unk2: parole non riconosciute -> il Cassiere deve confermare, altrimenti l'ordine NON viene aggiunto */
 if(items.unparsed && items.unparsed.length && items.length){
  var __unk = items.unparsed.join(", "), __ok2 = false;
  try{ __ok2 = window.confirm("⚠️ Non riconosciuto: " + __unk + "\n\nAggiungere comunque l'ordine?"); }catch(e){ __ok2 = false; }
  try{ window.bpLogUnk(window.__arOriginal || text, items.unparsed, __ok2); }catch(e){}
  if(!__ok2){
   var __m2 = "⚠️ Ordine non aggiunto. Non riconosciuto: " + __unk + " — ripeti o correggi.";
   try{ ssToast(__m2, true); }catch(e){}
   try{ setVoiceMsg(__m2, "error"); }catch(e){ bpWarn(e); }
   return false;
  }
 }
 var choices = items.filter(function(it){ return it.choice; }); items = items.filter(function(it){ return !it.choice; });
 if(!items.length && !choices.length){ msg = (ar ? "❌ ما فهمتش أي منتج في: «" : "❌ Nessun prodotto riconosciuto in «") + text + "»"; ssToast(msg, true); try{ setVoiceMsg(msg, "error"); }catch(e){ bpWarn(e); } return false; }
 /* v98 → b38.339: le bibite dette insieme ai Menu sono la bibita del menu (già nel prezzo, mai in cassa).
   Prima la categoria era «Bevande» e il filtro cercava «bibit»: non scattava mai e la lattina finiva a pagamento.
   Ora: Coca = default (niente), Sprite / Fanta / Coca Zero = «+ Sprite» sul menu (riga bibita + magazzino giusti).
   Con 2 menu e «una fanta»: il menu si divide (1 con Fanta, 1 normale). Acqua, birra, Coca Grande restano righe a parte. */
 try{
  var __mn = 0; items.forEach(function(it){ if(!it.half && /^men[uù]\b/i.test(it.p.name)) __mn += it.qty; });
  if(__mn > 0){
   var __DRN = /^(coca zero|coca|fanta|sprite)\s+lattina/i, __dq = [];
   items = items.filter(function(it){
    if(it.half || !/bibit|bevand/i.test(String(it.p.category || "")) || it.add.length || it.rem.length) return true;
    var mm = __DRN.exec(String(it.p.name)); if(!mm) return true;
    var ab = Math.min(it.qty, __mn); if(ab <= 0) return true;
    __mn -= ab; it.qty -= ab; for(var q = 0; q < ab; q++) __dq.push(mm[1].toLowerCase());
    return it.qty > 0;
   });
   var __out = [];
   items.forEach(function(it){
    __out.push(it);
    if(it.half || !/^men[uù]\b/i.test(it.p.name) || !__dq.length) return;
    var take = []; while(take.length < it.qty && __dq.length) take.push(__dq.shift());
    var cnt = {}; take.forEach(function(d){ if(d !== "coca") cnt[d] = (cnt[d] || 0) + 1; });
    Object.keys(cnt).forEach(function(d){
     var nm = d.replace(/\b\w/g, function(c){ return c.toUpperCase(); });
     __out.push(Object.assign({}, it, {qty: cnt[d], add: it.add.concat([nm]), rem: it.rem.slice()}));
     it.qty -= cnt[d];
    });
   });
   items = __out.filter(function(it){ return it.qty > 0; });
  }
 }catch(e){ bpWarn(e); }
 items.forEach(function(it){ if(it.half && it.screen){ try{ window.bpGustiScreen(it.parts.length); }catch(e){ bpWarn(e); } return; } if(it.half && it.parts.some(function(x){ return x.unres; })){ try{ window.bpHalfAsk(it); }catch(e){ bpWarn(e); } return; } if(it.half){ var __ok = false; try{ __ok = window.bpSplitAdd(it.parts, it.qty, it.size); }catch(e){ bpWarn(e); } if(!__ok) window.bpSplitFallback(it.parts, it.qty, it.size); } else bpSsAddItem(it); });
 renderCart();
 choices.forEach(function(c){ window.__bpChoiceTitle = c.title || ""; bpShowChoice(c.ing, c.opts, function(p){ var rem = c.noRem ? [] : arAutoRem(p, c.ing); ssCartAdd(p, "Normale", c.qty, rem, []); var ek = p.id + "-Normale-" + (rem.length ? rem.join("_") : "base"); var en = cart.get(ek); if(en){ en.removedIngs = rem.slice(); } renderCart(); try{ ssToast(c.noRem ? p.name : (p.name + (rem.length ? " · senza " + rem.join(", ") : " · nessuna rimozione (" + (p.description || "descrizione vuota") + ")"))); }catch(x){} }); });
 msg = "✅ " + items.map(function(it){ return it.qty + "× " + (it.menu ? "🍟🥤 Menu " : "") + it.p.name + (it.composed ? " (= " + it.composed.from + " + " + it.composed.add.join(", ") + ")" : "") + (it.size === "Maxi" ? (Number(it.p.price_maxi) > 0 ? " Maxi" : " ⚠️ Maxi non a listino (aggiunta Normale)") : "") + (it.baby ? " (baby)" : "") + (it.rem.length ? " · 🚫 " + it.rem.join(", ") : "") + (it.add.length ? " · ➕ " + it.add.join(", ") : ""); }).join(" | ");
 ssToast(msg); try{ setVoiceMsg(msg, ""); }catch(e){ bpWarn(e); }
 return true;
}

/* v95-fix1: toglie dal testo degli ARTICOLI tutto ciò che è dato d'ordine (telefono, indirizzo, orario, tipo, pagamento, totale/sconto, piattaforma, nome cliente) */
var BP_NW = "uno|una|un|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici|tredici|quattordici|quindici|sedici|diciassette|diciotto|diciannove|venti|ventuno|ventidue|ventitre|trenta|quaranta|cinquanta";
window.bpCleanOrderText = function(raw){
  var t = " " + String(raw == null ? "" : raw) + " ";
  var ar = /[\u0600-\u06FF]/.test(t); if(ar) return String(raw);
  var R = function(rx){ t = t.replace(rx, " "); };
  /* telefono: 9+ cifre anche separate da spazi/punti/trattini, con eventuale etichetta */
  R(/\b(?:numero\s+di\s+telefono|numero\s+telefonico|telefono|tel\.?|cell(?:ulare)?|n\.?\s*tel)\s*[:\-]?\s*\+?\d[\d\s.\-]{6,}\d/gi);
  R(/\+?\b\d(?:[\s.\-]?\d){8,11}\b/g);
  R(/\b(?:numero\s+di\s+telefono|numero\s+telefonico|telefono)\b/gi);
  /* v96: "il prima possibile" / "il più possibile" / "al più presto" / "appena possibile" = subito */
  R(/\b(?:il\s+)?(?:più|piu|prima)\s+(?:presto\s+)?possibile\b|\bal\s+più\s+presto\b|\bal\s+piu\s+presto\b|\bappena\s+possibile\b|\bil\s+prima\s+possibile\b/gi);
  /* orario */
  R(new RegExp("\\b(?:per\\s+le|per\\s+l'|alle(?:\\s+ore)?|ore|entro\\s+le|verso\\s+le)\\s*(?:\\d{1,2}(?:[:.]\\d{2})?|(?:" + BP_NW + "))(?:\\s+e\\s+(?:mezza|mezzo|un\\s+quarto|\\d{1,2}|(?:" + BP_NW + ")))?", "gi"));
  R(/\b(?:tra|fra)\s+\w+\s+minut[io]\b/gi);
  R(/\b\d{1,2}:\d{2}\b/g);
  /* indirizzo: via/viale/piazza... + fino a 4 parole + civico; senza civico, fino a 3 parole */
  R(/\b(?:via|viale|piazza|piazzale|corso|largo|vico|strada)\s+(?:\d{1,2}\s+(?=[a-zà-ùA-ZÀ-Ù]))?(?:[a-zà-ùA-ZÀ-Ù'’.]+\s+){0,4}?\d{1,4}\s?[a-zA-Z]?\b/gi);
  R(/\b(?:via|viale|piazza|piazzale|corso|largo|vico|strada)\s+(?:[a-zà-ùA-ZÀ-Ù'’.]+\s*){1,3}/gi);
  /* totale / sconto / prezzi detti ("da 3 euro") */
  R(new RegExp("\\b(?:il\\s+)?(?:totale|sconto)\\s+(?:di\\s+|da\\s+)?(?:€\\s*)?(?:\\d+(?:[.,]\\d+)?|(?:" + BP_NW + "))(?:\\s+e\\s+(?:" + BP_NW + "|\\d+))?(?:\\s*(?:€|euro|eur))?", "gi"));
  R(new RegExp("\\bda\\s+(?:€\\s*)?(?:\\d+(?:[.,]\\d+)?|(?:" + BP_NW + "))\\s*(?:€|euro|eur)\\b", "gi"));
  R(/(?:€\s*\d+(?:[.,]\d+)?|\b\d+(?:[.,]\d+)?\s*(?:€|euro|eur)\b)/gi);
  /* tipo ordine */
  R(new RegExp("\\btavolo\\s*(?:n(?:umero|\\.)?\\s*)?(?:\\d+|(?:" + BP_NW + "))?\\b", "gi"));
  R(/\b(?:da\s+|d')?\s*(?:asporto|sporto|porto|ritiro|consegna|domicilio)\b/gi);
  /* pagamento */
  R(/\b(?:già|gia)\s+pagat[oa]\b|\bprepagat[oa]\b|\bpagat[oa]\b|\bda\s+pagare\b/gi);
  R(/\bpaga(?:\s+(?:alla\s+consegna|con|col))?(?:\s+(?:il|la|lo|l'))?\s*(?:carta|pos|poss|contanti|bancomat|app)\b/gi);
  R(/\b(?:con\s+(?:la\s+)?carta|contanti|bancomat|\bpos\b)\b/gi);
  /* piattaforme e nome cliente */
  var __mw = {}; try{ getActiveMenu().forEach(function(p){ String(p.name || "").toLowerCase().split(/[^a-zà-ù']+/).forEach(function(w){ if(w) __mw[w] = 1; }); }); }catch(e){}
  var __nm = "[A-ZÀ-Ý][A-Za-zÀ-ÿ'’]{2,}(?:\\s+[A-ZÀ-Ý][A-Za-zÀ-ÿ'’]{2,})?", __plat = "(?:si\\s+)?(?:[Gg]lovo|[Dd]eliveroo|[Dd]eliver[oò]\\w*|[Jj]ust\\s?[Ee]at|[Jj]ust[Ee]at)";
  var __dropName = function(m, nm){ var ok = String(nm).toLowerCase().split(/\s+/).every(function(w){ return !__mw[w]; }); return ok ? " " + m.replace(nm, " ") + " " : m; };
  t = t.replace(new RegExp("(" + __nm + ")\\s*,?\\s+" + __plat, "g"), function(m, nm){ return __dropName(m, nm); });
  t = t.replace(new RegExp(__plat + "\\s*,?\\s+(" + __nm + ")", "gi"), function(m, nm){ return /^[A-ZÀ-Ý]/.test(nm) ? __dropName(m, nm) : m; });
  R(/\b(?:si\s+)?deliver[oò]\w*|\bglovo\b|\bjust\s?eat\b|\bjusteat\b/gi);
  R(/\b(?:il\s+)?cliente\s+[A-Za-zÀ-ÿ'’]+/gi);
  try{ var cn = (document.getElementById('customer') || {}).value; if(cn && cn.trim().length >= 3){ t = t.split(new RegExp(cn.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")).join(" "); } }catch(e){}
  return t.replace(/\s*,\s*(?:,\s*)+/g, ", ").replace(/\s+/g, " ").trim();
};
if(typeof bpAddSpokenLayer === 'function') bpAddSpokenLayer(10, function(t, isAuto, next){ var tt = String(t || ""); try{ tt = window.bpCleanOrderText(tt) || tt; }catch(e){ bpWarn(e); } var hit = false; try{ hit = AR_RX.test(tt) || arParseOrder(tt).length > 0; }catch(e){ hit = AR_RX.test(tt); } return hit ? arProcess(tt, isAuto) : next(tt, isAuto); });
else console.error('[bp] bpAddSpokenLayer mancante: lettore arabo / pulizia testo non attivi');
/* v-route: voce -> tipo ordine. "tavolo" senza numero = primo tavolo libero; "asporto" = ritiro; "consegna" = domicilio + apre la scheda Cliente. Funziona anche con le parole in lettere arabe (تافولو / داسبورتو / كونسينيا) */
var BP_ROUTE_NUMS = {uno:1, una:1, un:1, due:2, tre:3, quattro:4, cinque:5, sei:6, sette:7, otto:8, nove:9, dieci:10, undici:11, dodici:12, "واحد":1, "اتنين":2, "اثنين":2, "تلاتة":3, "ثلاثة":3, "اربعة":4, "أربعة":4, "خمسة":5, "ستة":6, "سبعة":7, "تمانية":8, "ثمانية":8, "تسعة":9, "عشرة":10};
var BP_ROUTE_FILL = {}; ("per il la lo le un una uno ok okay grazie prego allora ecco vorrei voglio e ed di da a al alla numero n nr num سلام شكرا لو سمحت") .split(" ").forEach(function(w){ BP_ROUTE_FILL[w] = 1; });
window.bpVoiceRoute = function(raw){
 var s = String(raw == null ? "" : raw); try{ s = bpArDigits(s); }catch(e){}
 try{ if(window.bpVoiceCustomApply) s = window.bpVoiceCustomApply(s); }catch(e){ bpWarn(e); } /* b38.9: parole personalizzate (Impostazioni → Dizionario vocale) anche per il microfono */
 var l = " " + s.toLowerCase().replace(/[،,.;!?؟]/g, " ").replace(/\s+/g, " ") + " ";
 l = l.replace(/\bpag\w*\s+(?:alla\s+)?consegna\b/g, " "); /* "paga alla consegna" = pagamento, non tipo ordine */
 var RX = {
  Tavolo: /(?:^|\s)(?:al\s+)?(?:tavol[oa]|tabol[oa]|تافولو|تافولا|تابولو|تابولا|طاولة|طاوله|ترابيزة|ترابيزه)(?=\s|$)/,
  Asporto: /(?:^|\s)(?:(?:da|per)\s+|d')?a?sporto(?=\s|$)|(?:^|\s)ritiro(?=\s|$)|(?:^|\s)(?:داسبورتو|دا\s+اسبورتو|اسبورتو|أسبورتو|ريتيرو)(?=\s|$)/,
  Consegna: /(?:^|\s)(?:consegna|domicilio)(?=\s|$)|(?:^|\s)(?:كونسينيا|كونسينا|كونسيغنا|كونسنيا|دوميتشيليو|دوميسيليو|توصيل|ديليفري|دليفري)(?=\s|$)/
 }, best = null;
 ["Tavolo", "Consegna", "Asporto"].forEach(function(k){ var m = RX[k].exec(l); if(m && (!best || m.index < best.m.index)) best = {type: k, m: m}; });
 if(!best){
  /* b38.9: dizionario b38.7 (mangia/mangiamo qui, ce lo portate, passo io, da portare via...) anche per il microfono «Parla» */
  try{ if(window.bpvExtractRoute){ var r2 = window.bpvExtractRoute(s); if(r2 && r2.type) return {type: r2.type, table: r2.table || "", rest: String(r2.cleaned || "").replace(/\s+/g, " ").trim(), dict: true}; } }catch(e){ bpWarn(e); }
  return null;
 }
 var end = best.m.index + best.m[0].length, before = l.slice(0, best.m.index), after = l.slice(end), table = "";
 if(best.type === "Tavolo"){
  var mm = /^\s*(?:(?:numero|num|nr|n)\.?°?\s*)?(\d{1,2})(?=\s|$)/.exec(after);
  if(mm){ table = String(Number(mm[1])); after = after.slice(mm[0].length); }
  else {
   var wm = /^\s*(?:(numero|num|nr|n)\.?°?\s*)?(\S+)(?=\s|$)/.exec(after);
   if(wm && BP_ROUTE_NUMS[wm[2]] != null && (wm[1] || !after.slice(wm[0].length).trim())){ table = String(BP_ROUTE_NUMS[wm[2]]); after = after.slice(wm[0].length); } /* "tavolo due" solo se detto in fondo o con "numero": altrimenti "tavolo due menu..." sono 2 menu */
  }
 }
 var rest = (before + " " + after).replace(/\s+/g, " ").trim();
 return {type: best.type, table: table, rest: rest};
};
window.bpVoiceApplyRoute = function(r){
 var $ = function(id){ return document.getElementById(id); };
 if(r.type === "Tavolo"){
  var n = r.table, auto = false;
  if(!n){ try{ var T = window.OpsEngine._t, occ = T.occupiedTables(), cnt = T.tableCount(); for(var k = 1; k <= cnt; k++){ if(!occ[String(k)]){ n = String(k); auto = true; break; } } }catch(e){ bpWarn(e); } }
  try{ if(window.bpvApplyRoute) window.bpvApplyRoute({type: "Tavolo", table: n || ""}); else { $("type").value = "Tavolo"; try{ toggleAddress(); }catch(e){} if(n && $("tableNo")) $("tableNo").value = n; } }catch(e){ bpWarn(e); }
  try{ ssToast(n ? ("🍽️ Tavolo " + n + (auto ? " (primo libero)" : "")) : "🍽️ Tavolo: tutti occupati, scegli il numero", !n); }catch(e){}
  return;
 }
 if(r.type === "Asporto"){ try{ if(window.bpvApplyRoute) window.bpvApplyRoute({type: "Asporto"}); else { $("type").value = "Asporto"; try{ toggleAddress(); }catch(e){} } }catch(e){ bpWarn(e); } return; }
 /* Consegna: tipo = domicilio, poi apre la scheda Cliente per inserire nome / telefono / indirizzo */
 try{ var ty = $("type"); if(ty){ ty.value = "Consegna"; try{ toggleAddress(); }catch(e){} ty.dispatchEvent(new Event("change", {bubbles: true})); var tn = $("tableNo"); if(tn && tn.value){ tn.value = ""; tn.dispatchEvent(new Event("input", {bubbles: true})); } } }catch(e){ bpWarn(e); }
 try{ ssToast("🛵 Consegna: inserisci i dati del cliente"); }catch(e){}
 setTimeout(function(){
  try{
   var cb = $("p64CartBar"), tk = document.querySelector(".p64-ticket");
   if(cb && !tk && cb.offsetParent !== null) cb.click();
   setTimeout(function(){
    var b = document.querySelector('#p64Bar [data-w="cust"]'), w = $("p64Win");
    if(b){ if(!(w && w.getAttribute("data-open") === "cust")) b.click(); }
    else { var c = $("customer"); if(c){ try{ c.scrollIntoView({block: "center"}); }catch(e){} c.focus(); } }
   }, cb && !tk ? 250 : 0);
  }catch(e){ bpWarn(e); }
 }, 350);
};
window.bpVoiceRouteFlow = function(text){
 var r = window.bpVoiceRoute(text); if(!r) return false;
 try{ /* b38.9: pagamento detto nella stessa frase («mangiamo qui, pago con carta») */
  var tp = window.bpVoiceCustomApply ? window.bpVoiceCustomApply(String(text || "")) : String(text || ""), pv = window.bpvPayOf ? window.bpvPayOf(tp) : "", pe = document.getElementById("payment");
  if(pv && pe && pe.value !== pv){ pe.value = pv; try{ onPaymentMethodChange(); }catch(e){} }
  if(pv && window.bpvStripNonItem) r.rest = window.bpvStripNonItem(r.rest);
 }catch(e){ bpWarn(e); }
 if(bpVoiceIsFullOrder(r.rest)) return false; /* ha anche telefono/indirizzo/orario...: resta il percorso ordine completo */
 var words = r.rest.split(" ").filter(function(w){ return w && !BP_ROUTE_FILL[w]; });
 if(r.type !== "Consegna") window.bpVoiceApplyRoute(r);
 if(words.length){ var cl = r.rest; try{ cl = window.bpCleanOrderText(r.rest) || r.rest; }catch(e){ bpWarn(e); } try{ arProcess(cl, false); }catch(e){ bpWarn(e); } }
 if(r.type === "Consegna") window.bpVoiceApplyRoute(r);
 return true;
};
if(typeof bpAddVoiceLayer === 'function') bpAddVoiceLayer(10, function(text, next){ try{ if(window.bpOrderDefaults) window.bpOrderDefaults.applyIfFresh(); }catch(e){ bpWarn(e); } /* b38.9: ordine nuovo dal microfono = tipo/pagamento predefiniti, poi vince quello che si dice */ try{ if(window.bpVoiceRouteFlow(text)) return "add"; }catch(e){ bpWarn(e); } return next(text); });
else console.error('[bp] bpAddVoiceLayer mancante: percorso voce (microfono menu) tavolo/asporto/consegna non attivo');
if(typeof bpAddSpokenLayer === 'function') bpAddSpokenLayer(20, function(t, isAuto, next){ try{ if(window.bpVoiceRouteFlow(t)) return true; }catch(e){ bpWarn(e); } return next(t, isAuto); });
else console.error('[bp] bpAddSpokenLayer mancante: percorso voce tavolo/asporto/consegna non attivo');

function ssParseTime(t){
 var s = bpArDigits(t).toLowerCase();
 if(/دلوقتي|حالا|الان|فورا|بسرعه|subito|adesso|prima possibile/.test(s)) return "asap";
 var IT = {uno:1,una:1,due:2,tre:3,quattro:4,cinque:5,sei:6,sette:7,otto:8,nove:9,dieci:10,undici:11,dodici:12}, h = null, m = 0, x;
 s = s.replace(/[a-z]+/g, function(w){ return IT[w] != null ? String(IT[w]) : w; });
 if((x = s.match(/(\d{1,2})\s*[:.]\s*(\d{2})/)) || (x = s.match(/(\d{1,2})\s+(\d{2})\b/))){ h = Number(x[1]); m = Number(x[2]); }
 else if((x = s.match(/\d{1,2}/))){ h = Number(x[0]); if(/ونص|mezza|mezzo/.test(s)) m = 30; else if(/ربع|quarto/.test(s)){ if(/الا ربع|meno/.test(s)){ h -= 1; m = 45; } else m = 15; } else if(/ثلث/.test(s)) m = 20; }
 if(h == null || h < 0 || h > 24) return null;
 if(h <= 10) h += 12; if(h > 23){ h = 23; m = 45; }
 m = Math.min(45, Math.round(m / 15) * 15);
 return pad2(h) + ":" + pad2(m);
}
function ssTimeMic(){
 var head = document.querySelector("#pkRoot .pk-head"); if(!head || head.querySelector(".bp-tmic")) return;
 var b = document.createElement("button"); b.type = "button"; b.className = "secondary bp-tmic"; b.textContent = "🎙️ بالصوت / a voce"; b.style.cssText = "margin-inline-start:auto;margin-inline-end:6px";
 var lg = document.createElement("button"); lg.type = "button"; lg.className = "secondary bp-vl"; lg.onclick = bpVoiceToggle;
 head.insertBefore(lg, el("pkClose")); head.insertBefore(b, lg); bpVoicePills();
 var rec = null;
 b.onclick = function(){
 if(rec){ try{ rec.stop(); }catch(e){ bpWarn(e); } return; }
 rec = pkListen(function(t, fin){
 if(!fin){ pkMsg("🎙️ " + t); return; }
 var r = ssParseTime(t); if(!r){ pkMsg("❌ «" + t + "»", true); return; }
 if(r === "asap"){ el("deliveryHour").value = "Prima possibile"; onTimeHourChange(); }
 else { el("deliveryHour").value = r.slice(0, 2); onTimeHourChange(); el("deliveryMinute").value = r.slice(3, 5); }
 refreshTimeBtn(); pkClose();
 }, function(on){ b.classList.toggle("on", on); if(!on) rec = null; });
 };
}
(function(){ var o = window.openTimePicker; if(typeof o !== "function") return; window.openTimePicker = function(){ o.apply(this, arguments); try{ ssTimeMic(); }catch(e){ bpWarn(e); } }; })();

/* ===== STACKED SHEETS ===== */
var ss = {stack: [], cat: null, q: "", pid: null, sec: null, mode: "menu", rec: null, alts: [], altQ: "", live: "", count: 0};
function ssEl(){
 var d = el("ssRoot"); if(d) return d;
 d = document.createElement("div"); d.id = "ssRoot"; d.className = "ss hidden no-print";
 d.innerHTML = '<div id="ssStack"></div><div class="ss-toast hidden" id="ssToast"></div><div class="ss-bar" id="ssBar"></div>';
 document.body.appendChild(d);
 d.onclick = function(e){ if(e.target === d) ssClose(); };
 return d;
}
function ssToast(msg, bad){ var t = el("ssToast"), r = el("ssRoot"); if(!t || !r || r.classList.contains("hidden")) return; t.textContent = msg; t.classList.toggle("bad", !!bad); t.classList.remove("hidden"); clearTimeout(ssToast._t); ssToast._t = setTimeout(function(){ t.classList.add("hidden"); }, 4500); }
function ssOpen(mode){ ss.mode = mode === "cart" ? "cart" : (mode === "half" ? "half" : "menu"); ss.stack = [ss.mode === "menu" ? "cats" : "cust"]; /* b38.344: «half» = personalizza una META' di pizza a gusti con la stessa finestra */ ss.cat = null; ss.q = ""; ss.sec = null; ssEl().classList.remove("hidden"); document.body.style.overflow = "hidden"; ssBuild(); }
function ssClose(){ ssStopRec(); ss.q = ""; var d = el("ssRoot"); if(d) d.classList.add("hidden"); document.body.style.overflow = ""; try{ refreshProductButton(); }catch(e){ bpWarn(e); } }
function ssPush(l){ ss.stack.push(l); ssBuild(); }
function ssTo(i){ ss.stack.length = i + 1; ss.q = ""; ssBuild(); }
function ssMenu(){ return getActiveMenu(); }
function ssCats(){ var c = []; ssMenu().forEach(function(p){ var k = p.category || "Menu"; if(c.indexOf(k) < 0) c.push(k); }); return c.sort(function(a, b){ return window.bpCatCmp ? window.bpCatCmp(a, b) : (catRank(a) - catRank(b) || a.localeCompare(b, "it")); }); }
function ssBuild(){
 ssStopRec();
 var st = el("ssStack"), n = ss.stack.length, h = "";
 ss.stack.forEach(function(l, i){
 var c = ssCtx(), t = l === "prods" ? (ss.q ? "🔍 Risultati" : catIcon(ss.cat) + " " + esc(ss.cat)) : l === "cust" ? "⚙️ " + esc(c ? c.name : "") : "🍽️ Menu", last = i === n - 1;
 h += '<div class="ss-sh' + (last ? "" : " dim") + '" style="top:' + (12 + i * 40) + 'px;' + (last ? "" : "animation:none") + '"><div class="ss-hd" data-h="' + i + '"><b>' + t + '</b>' + (i ? "<small>‹ indietro</small>" : "") + '<button type="button" class="ss-x" data-x="1">✖</button></div><div class="ss-bd" id="ssBd' + i + '"></div></div>';
 });
 st.innerHTML = h;
 st.onclick = function(e){
 if(e.target.closest("[data-x]")){ ssClose(); return; }
 var hd = e.target.closest("[data-h]"); if(hd){ var i = Number(hd.getAttribute("data-h")); if(i < ss.stack.length - 1) ssTo(i); else if(i > 0) ssTo(i - 1); }
 };
 ss.stack.forEach(function(l, i){ ssDraw(l, i); });
 ssBar(); bpVoicePills();
}
function ssDraw(l, i){ var b = el("ssBd" + i); if(!b) return; if(l === "cats") ssDrawCats(b, i); else if(l === "prods") ssDrawProds(b, i); else ssDrawCust(b, i); }
function ssRedrawTop(focusId){
 var i = ss.stack.length - 1, b = el("ssBd" + i), s = b ? b.scrollTop : 0; ssDraw(ss.stack[i], i); b = el("ssBd" + i); if(b) b.scrollTop = s; ssBar(); ssMicPaint();
 if(focusId){ var f = el(focusId); if(f){ f.focus(); var L = f.value.length; try{ f.setSelectionRange(L, L); }catch(e){ bpWarn(e); } } }
}
function ssQtyCat(c){ var n = 0; ssMenu().forEach(function(p){ if((p.category || "Menu") === c) n += qtyInCart(p); }); return n; }
function ssRow(p){
 var n = qtyInCart(p), ings = parseIngredients(p.description).join(", ");
 var maxi = (p.price_maxi != null && Number(p.price_maxi) > 0) ? '<button type="button" class="add" data-a="Maxi"><small>Maxi</small>＋ ' + euro(p.price_maxi) + '</button>' : "";
 var bg = window.bpProdBg ? window.bpProdBg(p) : "";
 return '<div class="ss-row' + (bg ? ' bpc' : '') + '" data-id="' + esc(p.id) + '"' + (bg ? window.bpBgStyle(bg) : '') + '><span style="font-size:24px">' + prodIcon(p) + '</span><div class="in"><div class="nm">' + esc(window.bpDN ? window.bpDN(p.name) : p.name) + (n ? "<em>×" + n + "</em>" : "") + '</div>' + (ings ? '<div class="sb">' + esc(ings) + '</div>' : "") + '</div>' +
 (n ? '<button type="button" data-m="1">−</button>' : "") + '<button type="button" class="add" data-a="Normale"><small>' + (maxi ? "Norm." : "Aggiungi") + '</small>＋ ' + euro(p.price_normal) + '</button>' + maxi + '<button type="button" class="secondary" data-c="1" title="Personalizza">⚙️</button></div>';
}
var AR_CATQ = {"بيتزا":"pizz","بيتزه":"pizz","مشروبات":"bibit|bevand","مشروب":"bibit|bevand","بانيني":"panin","ساندوتشات":"panin","ساندوتش":"panin","سندوتش":"panin","بياديني":"piadin","بيادينا":"piadin","حلويات":"dolc","سلطات":"insal","مقبلات":"antip|fritt"};
var ssKCc = {};
function ssKC(p){
 var sig = p.name + "|" + p.category + "|" + p.description, c = ssKCc[p.id]; if(c && c.sig === sig) return c;
 c = {sig: sig, nameTxt: ingNorm(p.name), cat: ingNorm(p.category || ""), dsc: ingNorm(p.description || ""), n: arKeys(p.name, 2), i: parseIngredients(p.description).reduce(function(a, g){ return a.concat(arKeys(g, 2)); }, []), c: arKeys(p.category || "", 3)};
 ssKCc[p.id] = c; return c;
}
function ssBest(s, keys, w){ var b = 0; keys.forEach(function(k){ if(k === s) b = Math.max(b, w + 0.2); else if(s.length >= 3 && k.indexOf(s) === 0) b = Math.max(b, w); else if(skOk(s, k)) b = Math.max(b, w - 0.4); }); return b; }
function ssScoreQ(p, q){
 var kc = ssKC(p), toks = arTok(String(q).toLowerCase()), sum = 0, cnt = 0, miss = 0;
 toks.forEach(function(w){
 if(w === "و" || AR_NUM[w] != null || /^\d+$/.test(w) || AR_SENZA[w] || AR_EXTRA[w] || AR_MAXI[w] || AR_BABY[w] || AR_NORM[w]) return;
 var sc = 0, raw = AR_RX.test(w) ? "" : ingNorm(w), s = tokSkel(w);
 if(AR_CATQ[w]){ if(new RegExp(AR_CATQ[w]).test(kc.cat)) sc = 2.5; cnt++; if(!sc) miss++; sum += sc; return; }
 if(AR_GENERIC[w]) return;
 if(raw.length >= 2){ if(kc.nameTxt.split(" ").some(function(x){ return x.indexOf(raw) === 0; })) sc = 3; else if(kc.nameTxt.indexOf(raw) >= 0) sc = 2.6; else if(kc.cat.indexOf(raw) >= 0) sc = 2.2; else if(kc.dsc.indexOf(raw) >= 0) sc = 1.8; }
 if(!sc && s){ sc = ssBest(s, kc.n, 2.6); if(!sc) sc = ssBest(s, kc.i, 1.8); if(!sc) sc = ssBest(s, kc.c, 1.5); }
 if(!s && !raw) return;
 cnt++; if(!sc) miss++; sum += sc;
 });
 if(!cnt) return 1; if(miss > Math.floor(cnt / 3)) return 0; return sum;
}
/* v102: ricerca per ingredienti — prima la pizza che ha SOLO quegli ingredienti (base pomodoro/mozzarella gratis), poi le piu' vicine */
var SS_BASE_RX = /^(pomodoro|passata( di pomodoro)?|salsa( di pomodoro)?|sugo( di pomodoro)?|mozzarella|fior ?di ?latte|fiordilatte|basilico|olio( evo| d'oliva| extravergine)?|origano)$/;
var SS_SKIPW = {e:1, ed:1, con:1, di:1, del:1, della:1, al:1, alla:1, e_:1};
function ssIngTerms(q){
 var toks = arTok(String(q).toLowerCase()), terms = [], base = false;
 toks.forEach(function(w){
  if(!w || w === "و" || SS_SKIPW[w] === 1) return;
  if(AR_NUM[w] != null || /^\d+$/.test(w) || arIsSenza(w) || AR_EXTRA[w] || AR_MAXI[w] || AR_BABY[w] || AR_NORM[w] || AR_GENERIC[w] || AR_SOLO[w] || AR_CATQ[w] || AR_IT_GEN[w]) return;
  var raw = AR_RX.test(w) ? "" : ingNorm(w), s = tokSkel(w);
  if(!raw && !s) return;
  if(raw === "margherita" || (s && skOk(s, latSkel("margherita")))){ base = true; return; }
  terms.push({raw: raw, s: s});
 });
 return terms.length ? {terms: terms, base: base} : null;
}
function ssIngHit(g, t){
 if(t.raw && t.raw.length >= 3 && g.txt.split(" ").some(function(x){ return x.indexOf(t.raw) === 0; })) return true;
 if(t.raw && t.raw.length < 3 && g.txt === t.raw) return true;
 return !!(t.s && ssBest(t.s, g.keys, 1.8) > 0);
}
function ssIngSearch(list, q){
 var m = ssIngTerms(q); if(!m) return null;
 var rows = list.map(function(p){
  var gs = parseIngredients(p.description).map(function(x){ return {txt: ingNorm(x), keys: arKeys(x, 2)}; });
  return {p: p, gs: gs};
 });
 /* ogni termine deve corrispondere ad almeno un ingrediente del menu, altrimenti e' un nome/categoria: logica vecchia */
 var known = m.terms.every(function(t){ return rows.some(function(r){ return r.gs.some(function(g){ return ssIngHit(g, t); }); }); });
 if(!known) return null;
 var out = [];
 rows.forEach(function(r){
  var cov = 0, extra = 0, hasBase = false;
  m.terms.forEach(function(t){ if(r.gs.some(function(g){ return ssIngHit(g, t); })) cov++; });
  if(!cov) return;
  r.gs.forEach(function(g){
   var isBase = SS_BASE_RX.test(g.txt); if(isBase) hasBase = true;
   if(m.terms.some(function(t){ return ssIngHit(g, t); })) return;
   if(!isBase) extra++;
  });
  var kind = getProductKind(r.p);
  if(m.base && kind === "pizza" && !hasBase) extra += 0.5;
  out.push({p: r.p, cov: cov, extra: extra, pz: kind === "pizza" ? 0 : 1});
 });
 out.sort(function(a, b){ return (b.cov - a.cov) || (a.extra - b.extra) || (a.pz - b.pz) || a.p.name.localeCompare(b.p.name, "it"); });
 return out.map(function(x){ return x.p; });
}
function ssSearchBase(list, q){
 var __ing = ssIngSearch(list, q); if(__ing) return __ing;
 var qs = [q]; if(ss.altQ === q) qs = qs.concat(ss.alts || []), out = [];
 var out = [];
 list.forEach(function(p){ var b = 0; qs.forEach(function(x){ b = Math.max(b, ssScoreQ(p, x)); }); if(b > 0) out.push([b, p]); });
 out.sort(function(a, b){ return b[0] - a[0] || a[1].name.localeCompare(b[1].name, "it"); });
 return out.map(function(x){ return x[1]; });
}
/* v103: prima i prodotti il cui NOME corrisponde a tutta la ricerca (es. "pizza kebab" -> Menu Pizza Kebab, "patatosa" -> Patatosa), poi il resto */
function ssNameMatch(list, q, fuzzy){
  var toks = arTok(String(q).toLowerCase()), need = [];
  for(var t = 0; t < toks.length; t++){
    var w = toks[t];
    if(!w || w === "و" || AR_NUM[w] != null || /^\d+$/.test(w) || AR_SENZA[w] || AR_EXTRA[w] || AR_MAXI[w] || AR_BABY[w] || AR_NORM[w] || AR_SOLO[w] || SS_SKIPW[w] === 1) continue;
    var lat = AR_ALIAS[w] ? AR_ALIAS[w] : (AR_RX.test(w) ? null : w);
    if(lat == null) return null;
    lat = ingNorm(lat);
    if(lat.length < 2) continue;
    need.push({raw: lat, s: tokSkel(w)});
  }
  if(!need.length) return null;
  var qn = ingNorm(String(q)), hits = [];
  list.forEach(function(p){
    var kc = ssKC(p), words = kc.nameTxt.split(" ");
    var ok = need.every(function(t){
      if(words.some(function(x){ return x.indexOf(t.raw) === 0; })) return true;
      return !!(fuzzy && t.raw.length >= 4 && t.s && ssBest(t.s, kc.n, 1) > 0);
    });
    if(ok) hits.push({p: p, exact: kc.nameTxt === qn ? 0 : 1});
  });
  hits.sort(function(a, b){ return (a.exact - b.exact) || a.p.name.localeCompare(b.p.name, "it"); });
  return hits.map(function(h){ return h.p; });
}
function ssSearch(list, q){
  var __mi = window.bpMenuSplit(q);
  if(__mi.menu){ var __a = ssSearch0(list, q); if(__a.length && /^menu\b/i.test(__a[0].name)) return __a; var __b = ssSearch0(list, __mi.q), __t = __b.length ? window.bpMenuTwin(list, __b[0]) : null; return __t ? [__t].concat(__b.filter(function(x){ return x !== __t && x !== __b[0]; })) : __b; }
  return ssSearch0(list, q);
}
function ssSearch0(list, q){
  var nm = ssNameMatch(list, q, false);
  if(!nm || !nm.length) nm = ssNameMatch(list, q, true);
  var rest = ssSearchBase(list, q);
  if(!nm || !nm.length) return rest;
  var seen = {};
  nm.forEach(function(p){ seen[p.id] = 1; });
  return nm.concat(rest.filter(function(p){ return !seen[p.id]; }));
}
function ssHistGet(){ try{ return JSON.parse(localStorage.getItem("bp_ss_hist") || "[]"); }catch(e){ return []; } }
function ssHistAdd(t){ t = String(t || "").trim(); if(!t) return; var h = ssHistGet().filter(function(x){ return x !== t; }); h.unshift(t); try{ localStorage.setItem("bp_ss_hist", JSON.stringify(h.slice(0, 6))); }catch(e){ bpWarn(e); } }
function ssRows(list, hl){ return list.length ? list.map(function(p, k){ return ssRow(p).replace(/class="ss-row( bpc)?"/, function(m, b){ return 'class="ss-row' + (b || "") + (hl && !k ? " best" : "") + '"'; }); }).join("") : '<p class="muted">Nessun prodotto trovato · لا توجد نتائج</p>'; }
function ssSearchBox(i, ph, withAdd){
 return '<div class="ss-search"><input id="ssQ' + i + '" placeholder="' + ph + '" value="' + esc(ss.q) + '" autocomplete="off"><button type="button" class="secondary" id="ssMic' + i + '" data-k="s" title="Cerca a voce · بحث بالصوت">🎤</button>' + (withAdd ? '<button type="button" class="secondary" id="ssAdd' + i + '" data-k="a" title="Aggiungi a voce · إضافة بالصوت">🎙️＋</button>' : "") + (withAdd ? '<button type="button" class="secondary" id="ssFast' + i + '" title="Microfono continuo (prova) · ميكروفون مستمر (تجريبي)" style="padding:0 8px;min-width:44px">⚡</button>' : "") + '<button type="button" class="ss-rst" id="ssR' + i + '" title="Azzera ricerca · تصفير البحث" style="display:none">🧹</button><button type="button" class="secondary bp-vl" onclick="bpVoiceToggle()"></button></div><div class="ss-st" id="ssSt' + i + '" style="display:none"></div>';
}
function ssMicPaint(){ document.querySelectorAll("#ssRoot [data-k]").forEach(function(b){ b.classList.toggle("on", !!ss.rec && ss.rec.k === b.getAttribute("data-k")); }); }
function ssStatus(msg){
 var i = ss.stack.length - 1, e = el("ssSt" + i); if(!e) return; var ar = bpVoiceLang() === "ar-EG";
 if(msg === undefined){
 if(ss.rec) msg = (ss.rec.fast ? "⚡ " : "🎙️ ") + (ar ? "جاري الاستماع…" : "In ascolto…") + (ss.live ? " «" + ss.live + "»" : "");
 else if(ss.q) msg = "🔍 «" + ss.q + "»" + (ss.stack[i] === "cust" ? "" : " · " + ss.count + (ar ? " نتيجة" : " risultati"));
 else msg = "";
 }
 e.textContent = msg; e.style.display = msg ? "" : "none";
 var r = el("ssR" + i); if(r) r.style.display = (ss.q || ss.rec) ? "" : "none";
}
function ssStopRec(){ if(ss.rec){ ss.rec.stop = true; try{ ss.rec.r.abort(); }catch(e){ bpWarn(e); } ss.rec = null; } ss.live = ""; ssMicPaint(); ssStatus(); }
/* b38.214 · ميكروفون مستمر تجريبي (⚡): جلسة واحدة طويلة بدل دورات متقطعة، فمفيش فجوة بتضيع فيها كلمات الزبون. مقفول افتراضيًا (bp_voice_cont).
   وكمان بنسجّل في لوج الصوت: الفجوة بين الدورات (gap/gmax)، عدد الدورات (n)، انتظار Chrome بين آخر كلمة والنتيجة النهائية (lat)، زمن معالجة البرنامج (proc). */
function ssFastOn(){ try{ return localStorage.getItem("bp_voice_cont") === "1"; }catch(e){ return false; } }
function ssStartRec(k, cont, onI, onF){
 if(ss.rec && ss.rec.k === k){ ssStopRec(); return; }
 ssStopRec();
 var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
 if(!SR){ alert("Il riconoscimento vocale non è supportato da questo browser · المتصفح لا يدعم التعرف على الصوت"); return; }
 var fast = !!cont && ssFastOn();
 var h = {k: k, stop: false, r: null, fast: fast, done: 0, lastK: "", lastT: 0};
 var st = {m: fast ? "cont" : "std", t0: Date.now(), gaps: [], gmax: 0, restarts: 0, lastEnd: 0, tI: 0};
 function commit(alts){
  var txt = alts[0]; if(!txt) return;
  var nk = String(txt).toLowerCase().replace(/\s+/g, " ").trim(), now = Date.now();
  if(fast && nk === h.lastK && now - h.lastT < 2500) return; /* Chrome أندرويد في الوضع المستمر ساعات بيكرر نفس النتيجة */
  h.lastK = nk; h.lastT = now;
  try{ window.__bpMicStat = {m: st.m, gap: st.gaps.length ? st.gaps[st.gaps.length - 1] : 0, gmax: st.gmax, n: st.restarts, lat: st.tI ? now - st.tI : null, at: now - st.t0}; }catch(e){}
  st.tI = 0; ss.live = "";
  try{ onF(txt, alts); } finally{ window.__bpMicStat = null; }
  try{ if(window.bpVoiceLogMic) window.bpVoiceLogMic({proc: Date.now() - now}); }catch(e){}
 }
 function go(){
 var r = new SR(); h.r = r; h.done = 0; st.restarts++; r.lang = bpVoiceLang(); r.interimResults = true; r.continuous = fast; r.maxAlternatives = 5;
 r.onstart = function(){ if(st.lastEnd){ var g = Date.now() - st.lastEnd; st.gaps.push(g); if(g > st.gmax) st.gmax = g; st.lastEnd = 0; } };
 r.onresult = function(e){
  if(fast){
   for(var i = e.resultIndex; i < e.results.length; i++){
    var rs = e.results[i], al = []; for(var q = 0; q < rs.length; q++) al.push(rs[q].transcript.trim());
    if(rs.isFinal){ if(i < h.done) continue; h.done = i + 1; commit(al); }
    else if(i === e.results.length - 1){ ss.live = al[0]; st.tI = Date.now(); onI(al[0]); ssStatus(); }
   }
   return;
  }
  var res = e.results[e.results.length - 1], alts = []; for(var j = 0; j < res.length; j++) alts.push(res[j].transcript.trim());
  if(res.isFinal) commit(alts); else { ss.live = alts[0]; st.tI = Date.now(); onI(alts[0]); ssStatus(); }
 };
 r.onend = function(){ st.lastEnd = Date.now(); if(h.stop || ss.rec !== h) return; if(cont){ try{ go(); }catch(e){ ssStopRec(); } } else ssStopRec(); };
 r.onerror = function(ev){ if(ev.error === "not-allowed" || ev.error === "service-not-allowed"){ ssToast("🎤 permesso negato · الميكروفون مرفوض", true); ssStopRec(); } };
 r.start();
 }
 ss.rec = h; try{ go(); }catch(e){ ss.rec = null; bpWarn(e); return; }
 ssMicPaint(); ssStatus();
}
function ssResetSearch(){
 ssStopRec(); ss.q = ""; ss.alts = []; ss.altQ = ""; ss.live = ""; ss.sec = null;
 var t = el("ssToast"); if(t) t.classList.add("hidden");
 var i = ss.stack.length - 1;
 if(ss.stack[i] === "cust") ssRedrawTop(); else { var q = el("ssQ" + i); if(q){ q.value = ""; q.focus(); } ssFillList(i); }
}
function ssCmd(t){
 var s = arNorm(String(t).toLowerCase()), ar = bpVoiceLang() === "ar-EG", m;
 if(/^(azzera|cancella|reset|pulisci|ripristina|clear|امسح|مسح|تصفير|صفر البحث|ابدا من جديد)/.test(s)){ ssResetSearch(); ssToast(ar ? "🧹 تم تصفير البحث" : "🧹 Ricerca azzerata"); return true; }
 if(/^(indietro|torna indietro|رجوع|ارجع)/.test(s)){ ssStopRec(); if(ss.stack.length > 1) ssTo(ss.stack.length - 2); return true; }
 if(/^(fatto|chiudi|basta|تم|خلاص|اقفل|اغلق)/.test(s)){ ssClose(); return true; }
 if((m = s.match(/^(aggiungi|metti aggiungi|ضيف|اضف|اضافه|هات|زود)\s*(.*)$/)) && !m[2].trim()){
 var top = ss.q ? ssSearch(ssMenu(), ss.q)[0] : null;
 if(top){ addQuick(top, "Normale"); ssToast("✅ 1× " + top.name); ssFillList(ss.stack.length - 1); ssBar(); } else ssToast(ar ? "❌ ابحث عن منتج الأول" : "❌ Cerca prima un prodotto", true);
 return true;
 }
 return false;
}
/* v-qty: se nella ricerca vocale si sente un numero (due/دو/تري/2) o senza/سنسا, aggiunge subito al carrello */
function ssVoiceDirect(cands){
 for(var c = 0; c < cands.length; c++){
  try{
   var its = arParseOrder(cands[c]).filter(function(x){ return !x.choice; });
   if(its.some(function(x){ return x.qty > 1 || x.rem.length || x.add.length || x.size === "Maxi" || x.baby; })){ arProcess(cands[c], false); return true; }
  }catch(e){ bpWarn(e); }
 }
 return false;
}
function ssBindSearch(b, i, kind){
 var q = el("ssQ" + i); if(!q) return;
 q.oninput = function(e){ ss.q = this.value.trim(); ss.alts = []; clearTimeout(ssBindSearch._t); var go = function(){ if(kind === "cust") ssRedrawTop("ssQ" + i); else ssFillList(i); }; if(!ss.q){ go(); return; } ssBindSearch._t = setTimeout(go, (e && /^delete/.test(e.inputType || "")) ? 320 : 180); }; /* b38.10: niente ridisegno a ogni lettera */
 el("ssR" + i).onclick = ssResetSearch;
 el("ssMic" + i).onclick = function(){
 ssStartRec("s", false, function(t){ ss.q = t; q.value = t; if(kind !== "cust") ssFillList(i); },
 function(t, alts){ ss.live = ""; if(ssCmd(t)) return; if(kind === "cust"){ ssCustVoice(t); return; } if(ssVoiceDirect([t].concat(alts || []))){ ss.q = ""; ss.alts = []; q.value = ""; ssFillList(i); ssBar(); return; } ss.q = t; ss.alts = alts.slice(1); ss.altQ = t; ssHistAdd(t); q.value = t; ssFillList(i); });
 };
 var fb = el("ssFast" + i);
 if(fb){
  var paintF = function(){ var on = ssFastOn(); fb.style.background = on ? "#f79009" : ""; fb.style.color = on ? "#fff" : ""; fb.textContent = on ? "⚡ON" : "⚡"; };
  paintF();
  fb.onclick = function(){ try{ localStorage.setItem("bp_voice_cont", ssFastOn() ? "0" : "1"); }catch(e){ bpWarn(e); } paintF(); ssToast(ssFastOn() ? "⚡ ميكروفون مستمر (تجريبي): شغّال · Microfono continuo ON" : "⚡ مقفول · OFF"); if(ss.rec && ss.rec.k === "a") ssStopRec(); };
 }
 var a = el("ssAdd" + i);
 if(a) a.onclick = function(){
 ssStartRec("a", true, function(t){ ssToast("🎙️ " + t); },
 function(t){ if(ssCmd(t)) return; processSpokenOrder(t, false); var tp = ss.stack.length - 1; if(ss.stack[tp] !== "cust") ssFillList(tp); ssBar(); });
 };
}
function ssRowClick(e, i){
 var row = e.target.closest("[data-id]"); if(!row) return;
 var id = row.getAttribute("data-id"), p = ssMenu().filter(function(x){ return String(x.id) === id; })[0]; if(!p) return;
 var a = e.target.closest("[data-a]");
 if(a){ addQuick(p, a.getAttribute("data-a")); ssFillList(i); ssBar(); return; }
 if(e.target.closest("[data-m]")){ minusQuick(p); ssFillList(i); ssBar(); return; }
 if(e.target.closest("[data-c]")){ ss.pid = id; selectProduct(id); ss.sec = null; ss.q = ""; ssPush("cust"); }
}
var SS_PH = "🔍 Cerca · ابحث (diav, keb, ديافولا, كباب)";
function ssFillList(i){
 var L = el("ssL" + i); if(!L) return;
 var l = ss.stack[i], q = ss.q, h = "", list;
 if(!q){ var H = ssHistGet(); if(H.length) h += '<div class="ss-hist">' + H.map(function(x){ return '<span class="ss-hc" data-hq="' + esc(x) + '">🕘 ' + esc(x) + ' <b class="ss-hx" data-hx="' + esc(x) + '" title="مسح · Elimina">✕</b></span>'; }).join("") + '<span class="ss-hc ss-hall" data-hxall="1">🗑 مسح الكل · Svuota</span></div>'; }
 if(l === "cats" && !q){
 h += '<div class="ss-grid">' + ssCats().map(function(c){
 var cnt = ssMenu().filter(function(p){ return (p.category || "Menu") === c; }).length, n = ssQtyCat(c);
 var cc = window.bpCatColor ? window.bpCatColor(c) : ""; return '<button type="button" class="ss-tile' + (cc ? ' bpc' : '') + '" data-cat="' + esc(c) + '"' + (cc ? window.bpBgStyle(cc) : '') + '>' + (n ? "<i>" + n + "</i>" : "") + '<span>' + catIcon(c) + '</span>' + esc(window.bpCN ? window.bpCN(c) : c) + '<small>' + cnt + ' prodotti</small></button>';
 }).join("") + '</div>'; ss.count = 0;
 } else {
 list = q ? ssSearch(ssMenu(), q) : ssMenu().filter(function(p){ return (p.category || "Menu") === ss.cat; });
 ss.count = list.length; h += ssRows(list, !!q);
 }
 L.innerHTML = h;
 L.onclick = function(e){
 var t;
 if((t = e.target.closest("[data-hxall]"))){ try{ localStorage.removeItem("bp_ss_hist"); }catch(x){ bpWarn(x); } ssFillList(i); return; }
 if((t = e.target.closest("[data-hx]"))){ var hx = t.getAttribute("data-hx"); try{ localStorage.setItem("bp_ss_hist", JSON.stringify(ssHistGet().filter(function(z){ return z !== hx; }))); }catch(x){ bpWarn(x); } ssFillList(i); return; }
 if((t = e.target.closest("[data-hq]"))){ ss.q = t.getAttribute("data-hq"); ss.alts = []; var inp = el("ssQ" + i); if(inp) inp.value = ss.q; ssFillList(i); return; }
 if((t = e.target.closest("[data-cat]"))){ ss.cat = t.getAttribute("data-cat"); ss.q = ""; ssPush("prods"); return; }
 ssRowClick(e, i);
 };
 ssStatus();
}
function ssDrawCats(b, i){ b.innerHTML = ssSearchBox(i, SS_PH, true) + '<div id="ssL' + i + '"></div>'; ssBindSearch(b, i, "list"); ssFillList(i); }
function ssDrawProds(b, i){ ssDrawCats(b, i); }
function ssProd(){ return ss.pid ? ssMenu().filter(function(x){ return String(x.id) === String(ss.pid); })[0] : null; }
function ssTotal(){ var p = ssProd(); if(!p) return 0; return (pkSizePrice(p, el("ddSizeSelect").value) + Number(el("ddExtraPriceSelect").value || 0)) * Number(el("ddQtySelect").value || 1); }
function ssSumExtra(set){ var s = 0; set.forEach(function(a){ s += ingPrice(a); }); return Math.round(s * 100) / 100; }
function ssCtx(){
 if(ss.mode === "half") return ss.halfCtx ? ss.halfCtx() : null;
 if(ss.mode === "cart"){
 var it = cart.get(activeCartKey); if(!it) return null;
 return {name: it.name, prod: {name: it.name, category: it.category, description: it.baseDesc}, base: parseIngredients(it.baseDesc), added: tempAddedIngs, removed: tempRemovedIngs, sizes: [[it.size, it.basePrice]], size: it.size, qty: it.qty, setSize: function(){}, setQty: function(d){ it.qty = Math.max(1, Math.min(50, it.qty + d)); }, total: function(){ return (it.basePrice + ssSumExtra(tempAddedIngs)) * it.qty; }, sync: function(){}, label: "✅ Conferma modifiche",
 ok: function(){ it.removedIngs = [...tempRemovedIngs]; it.addedIngs = [...tempAddedIngs]; it.extraPrice = ssSumExtra(tempAddedIngs); it.price = Math.round((it.basePrice + it.extraPrice) * 100) / 100; renderCart(); ssClose(); }};
 }
 var p = ssProd(), sel = el("ddSizeSelect"); if(!p || !sel) return null;
 var sizes = []; for(var k = 0; k < sel.options.length; k++) sizes.push([sel.options[k].value, pkSizePrice(p, sel.options[k].value)]);
 return {name: p.name, prod: p, base: parseIngredients(p.description), added: ddAddedIngs, removed: ddRemovedIngs, sizes: sizes, size: sel.value, qty: Number(el("ddQtySelect").value || 1), setSize: function(v){ sel.value = v; }, setQty: function(d){ var q = el("ddQtySelect"); q.value = String(Math.min(10, Math.max(1, Number(q.value) + d))); }, total: ssTotal, label: "🛒 Aggiungi",
 sync: function(){ renderDropdownBuilderMods(); syncExtraPrice(ddAddedIngs, "ddExtraPriceSelect"); updateDropdownBuilderPrice(); },
 ok: function(){ addFromDropdownBuilderToCart(); ssTo(ss.stack.length - 2); }};
}
function ssCustVoice(t){
 var c = ssCtx(); if(!c) return;
 var toks = arTok(t), mode = null, all = ingUnique(getAllKnownIngredients()), done = [], search = [];
 if(!AR_RX.test(t)){ ss.q = t; ssRedrawTop(); return; }
 for(var i = 0; i < toks.length; i++){
 var w = toks[i];
 if(arIsSenza(w)){ mode = "r"; continue; } if(AR_EXTRA[w]){ mode = "e"; continue; } if(w === "و") continue;
 if(AR_MAXI[w]){ c.sizes.forEach(function(s){ if(s[0] === "Maxi"){ c.setSize("Maxi"); done.push("Maxi"); } }); continue; }
 if(AR_NORM[w]){ c.setSize("Normale"); continue; }
 if(AR_NUM[w] != null || /^\d+$/.test(w)){ var n = /^\d+$/.test(w) ? Number(w) : AR_NUM[w]; c.setQty(n - c.qty); done.push("×" + n); mode = null; continue; }
 var g = arFindIng(toks, i, mode === "r" ? ingUnique(c.base) : all, mode === "r");
 if(g){ var set = mode === "r" ? c.removed : c.added; if(mode === "r" || mode === "e"){ if(set.has(g.ing)) set.delete(g.ing); else set.add(g.ing); done.push((mode === "r" ? "🚫 " : "➕ ") + g.ing); } else { search.push(g.ing); } i += g.len - 1; }
 }
 if(search.length && !done.length){ ss.q = t; } else ss.q = "";
 c.sync(); ssRedrawTop(); ssToast(done.length ? "✅ " + done.join(" · ") : (search.length ? "🔍 " + search.join(", ") : "❌ «" + t + "»"), !done.length && !search.length);
}
