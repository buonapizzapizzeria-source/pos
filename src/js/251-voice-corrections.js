
/* v122: comandi vocali di CORREZIONE (IT + AR) sul carrello.
   annulla · togli l'ultima · togli X · cambia X in Y · metti Y al posto di X · cambia X a due / ne voglio due / una in più ·
   togli la cipolla dalla diavola · senza cipolla (ultima riga) · aggiungi funghi alla diavola · più funghi (ultima riga)
   «annulla» ripristina il carrello com'era prima dell'ultimo comando vocale. Ciò che non è un comando passa al lettore d'ordini di sempre. */
(function(){
  if(window.__bpVC) return; window.__bpVC = 1;
  var snaps = [];
  var FILL = {il: 1, lo: 1, la: 1, le: 1, i: 1, gli: 1, l: 1, del: 1, della: 1, dello: 1, dei: 1, delle: 1, pizza: 1, pizze: 1, di: 1, e: 1, ed: 1, po: 1, quantita: 1, riga: 1, prodotto: 1, "و": 1, "ال": 1, "بيتزا": 1, "بيتسا": 1, "بيتزه": 1, "حته": 1, "حاجه": 1};
  var CONN_IT = {"in": 1, "con": 1, "a": 1, "su": 1}, PREP_FROM = {dalla: 1, dal: 1, dallo: 1, dalle: 1, dai: 1, dagli: 1, sulla: 1, sul: 1, sullo: 1, sulle: 1, alla: 1, al: 1, allo: 1, a: 1, "من": 1, "علي": 1, "في": 1};
  function isAr(t){ try{ return AR_RX.test(t); }catch(e){ return false; } }
  function say(t, msg, bad){
    try{ ssToast(msg, !!bad); }catch(e){}
    try{ setVoiceMsg(msg, bad ? "error" : ""); }catch(e){}
    try{ if(typeof bpFlash === "function") bpFlash(msg, !!bad); }catch(e){}
  }
  function M(t, it, ar){ return isAr(t) ? ar : it; }
  function snap(){ try{ var a = []; cart.forEach(function(v, k){ a.push([k, JSON.parse(JSON.stringify(v))]); }); snaps.push(a); if(snaps.length > 15) snaps.shift(); }catch(e){} }
  function restore(a){ cart.clear(); a.forEach(function(x){ cart.set(x[0], x[1]); }); renderCart(); }
  function norm(t){
    var s = arNorm(String(t == null ? "" : t).toLowerCase()).replace(/['’`]/g, " ").replace(/\s+/g, " ").trim();
    var rx = /^(?:ok|okay|allora|senti|scusa|scusami|aspetta|anzi|no|ehi|dai|cioe|cioè|per favore|يا|طب|لو سمحت|بقولك|استني|ايوه|لا)\s+/, g = 0;
    while(g++ < 3 && rx.test(s)) s = s.replace(rx, "");
    return s.replace(/\s+(?:per favore|grazie|dai|ok|لو سمحت|من فضلك)$/, "").trim();
  }
  function toks(r){ return arTok(r).filter(function(w){ return w && !FILL[w]; }); }
  function numOf(w){ if(/^\d+$/.test(w)) return Number(w); if(AR_IT_NUM[w] != null) return AR_IT_NUM[w]; if(AR_NUM[w] != null) return AR_NUM[w]; return null; }
  function allNum(tk){ if(!tk.length) return null; var n = null; for(var i = 0; i < tk.length; i++){ var x = numOf(tk[i]); if(x == null) return null; n = x; } return n; }
  function fkOf(name){ return latSkel(String(name || "").replace(/^\s*pizza\s+/i, "")); }
  function okKey(j, fk){ return !!j && !!fk && (skOk(j, fk) || (j.length >= 3 && fk.indexOf(j) === 0)); }
  function joined(tk){ return tk.map(tokSkel).join(""); }
  /* riga del carrello che corrisponde al nome detto (l'ultima in caso di parità) */
  function findLine(tk){
    var j = joined(tk); if(!j) return null; var best = null;
    cart.forEach(function(it, key){ if(it.menu_id == null) return; var fk = fkOf(it.name); if(!okKey(j, fk)) return; var d = lev(j, fk); if(!best || d <= best.d) best = {key: key, it: it, d: d}; });
    return best;
  }
  function lastLine(){ var k = null; cart.forEach(function(it, key){ k = key; }); return k == null ? null : {key: k, it: cart.get(k)}; }
  /* prodotto di listino per nome (per «cambia X in Y») */
  function findProd(tk){
    var j = joined(tk), best = null; if(!j) return null;
    getActiveMenu().forEach(function(p){ var fk = fkOf(p.name); if(!okKey(j, fk)) return; var d = lev(j, fk) * 100 + String(p.name).length; if(!best || d < best.d) best = {p: p, d: d}; });
    if(best) return best.p;
    for(var i = 0; i < tk.length; i++){ var h = arFindProduct(tk, i); if(h && !/^men[uù]\b/i.test(h.p.name)) return h.p; }
    return null;
  }
  function prodOf(it){ return getActiveMenu().filter(function(p){ return String(p.id) === String(it.menu_id); })[0] || null; }
  function names(it){ return it.name; }
  /* prova tutte le divisioni «A [connettore] B» finché A e B si riconoscono */
  function splitFind(tk, isConn, fa, fb){
    for(var k = 1; k < tk.length; k++){
      var L = tk.slice(0, k), R = tk.slice(k); if(R.length && isConn(R[0])) R = R.slice(1); if(!R.length) continue;
      var a = fa(L); if(!a) continue;
      var b = fb(R); if(!b && AR_RX.test(R[0]) && R[0].length > 3 && /^[بل]/.test(R[0])){ var R2 = R.slice(); R2[0] = R2[0].slice(1); b = fb(R2); }
      if(b) return {a: a, b: b};
    }
    return null;
  }
  /* ricostruisce la riga (nuovo prodotto/ingredienti) mantenendo posizione, nota e Menu */
  function rebuild(key, p, rem, add, qty){
    var old = cart.get(key); if(!old) return null;
    var entries = []; cart.forEach(function(v, k){ entries.push([k, v]); });
    var idx = -1; entries.forEach(function(e, i){ if(e[0] === key) idx = i; });
    var baby = /~baby$/.test(key), size = (old.size === "Maxi" && Number(p.price_maxi) > 0) ? "Maxi" : "Normale";
    cart.delete(key); var before = {}; cart.forEach(function(v, k){ before[k] = 1; });
    var q = qty != null ? qty : old.qty;
    if(baby) bpSsAddItem({p: p, size: "Normale", qty: q, rem: rem, add: add, menu: false, baby: true}); else ssCartAdd(p, size, q, rem, add, false);
    var nk = []; cart.forEach(function(v, k){ if(!before[k]) nk.push(k); });
    if(nk.length === 1){
      var nw = cart.get(nk[0]); if(old.itemNote && !nw.itemNote) nw.itemNote = old.itemNote;
      if(old.menu && !nw.menu && typeof window.bpToggleMenu === "function"){ try{ window.bpToggleMenu(nk[0]); }catch(e){} }
      var cur = []; cart.forEach(function(v, k){ cur.push([k, v]); });
      var mv = cur.filter(function(e){ return e[0] === nk[0]; })[0], rest = cur.filter(function(e){ return e[0] !== nk[0]; });
      rest.splice(Math.min(idx, rest.length), 0, mv); cart.clear(); rest.forEach(function(e){ cart.set(e[0], e[1]); });
    }
    return nk[0] || null;
  }
  function ingList(p){ return ingUnique(parseIngredients((p && p.description) || "")); }
  function findIngs(tk, pool, strict){
    var out = [], i = 0, bad = 0;
    while(i < tk.length){ var g = arFindIng(tk, i, pool, strict); if(g){ if(out.indexOf(g.ing) < 0) out.push(g.ing); i += g.len; } else { i++; bad++; } }
    return {list: out, bad: bad};
  }
  function editIngs(t, ln, tk, mode){
    var p = prodOf(ln.it); if(!p){ say(t, M(t, "❌ Questa riga non si modifica a voce", "❌ السطر ده مينفعش يتعدل بالصوت"), true); return true; }
    var res = findIngs(tk, mode === "r" ? ingList(p) : ingUnique(getAllKnownIngredients()), mode === "r");
    if(!res.list.length){ say(t, mode === "r" ? M(t, "❌ Nessun ingrediente da togliere trovato in " + ln.it.name, "❌ لا يوجد مكوّن بهذا الاسم في " + ln.it.name) : M(t, "❌ Ingrediente non riconosciuto", "❌ مش فاهم المكوّن"), true); return true; }
    snap();
    var rem = (ln.it.removedIngs || []).slice(), add = (ln.it.addedIngs || []).slice();
    res.list.forEach(function(g){
      var k = ingNorm(g);
      if(mode === "r"){ var ai = add.map(ingNorm).indexOf(k); if(ai >= 0) add.splice(ai, 1); else if(rem.map(ingNorm).indexOf(k) < 0) rem.push(g); }
      else { var ri = rem.map(ingNorm).indexOf(k); if(ri >= 0) rem.splice(ri, 1); else if(add.map(ingNorm).indexOf(k) < 0) add.push(g); }
    });
    rebuild(ln.key, p, rem, add); renderCart();
    say(t, "✅ " + ln.it.name + (mode === "r" ? " · 🚫 " : " · ➕ ") + res.list.join(", "));
    return true;
  }
  function setQty(t, ln, n, rel){
    var q = rel ? ln.it.qty + rel : n;
    if(q < 1){ snap(); cart.delete(ln.key); renderCart(); say(t, M(t, "🗑️ Tolta: " + ln.it.name, "🗑️ اتشالت: " + ln.it.name)); return true; }
    snap(); ln.it.qty = q; renderCart(); say(t, "✅ " + q + "× " + ln.it.name); return true;
  }
  function removeLine(t, ln){ snap(); cart.delete(ln.key); renderCart(); say(t, M(t, "🗑️ Tolta: ", "🗑️ اتشالت: ") + ln.it.name); return true; }
  function swap(t, ln, p, nq){
    var q = nq != null ? nq : ln.it.qty, oldName = ln.it.name; snap();
    var rem = (ln.it.removedIngs || []).filter(function(g){ return ingList(p).map(ingNorm).indexOf(ingNorm(g)) >= 0; });
    rebuild(ln.key, p, rem, (ln.it.addedIngs || []).slice(), q); renderCart();
    say(t, "🔁 " + q + "× " + oldName + " → " + p.name); return true;
  }
  function pickLine(tk){ return tk.length ? findLine(tk) : lastLine(); }
  var LASTW = /^(?:ultim[aoei]|اخر|اخير|الاخير|الاخيره|الاخره|اخيره|اخره|الاخيرين)$/;
  /* ---- v55: helper contesto chef ---- */
  var REP_RX = /(?:^| )(?:uguali|uguale|identic[aoei]|idem|come prima|stess[aoei]|stessa cosa|la stessa cosa|lo stesso|la stessa|come l ultim[ao]|come la precedente|come quell[ao] di prima|come quell[ao])$/;
  var REP_FILL = {uguali: 1, uguale: 1, identiche: 1, identici: 1, stesse: 1, stessi: 1, pizze: 1, pizza: 1};
  function repN(s){
    var body = s, has = false;
    if(REP_RX.test(body)){ has = true; body = body.replace(REP_RX, "").trim(); }
    if(!body) return has ? 1 : null;
    var m = body.match(/^(?:altre|altri|ancora)\s+(\S+)$/);
    if(m){ var n = numOf(m[1]); return n != null ? n : null; }
    if(!has) return null;
    if(/^(?:un altra|un altro|ancora un[ao]?|ancora|altra|altro|ne voglio un[ao]?|ne voglio un altra)$/.test(body)) return 1;
    m = body.match(/^(\S+)$/);
    if(m){ var n2 = numOf(m[1]); if(n2 != null) return n2; }
    return null;
  }
  var DIET_LAT = /(?:(?:mozzarella|formaggio)\s+)?(?:senza|no|zero|privo di)\s+lattosio|lactose free|(?:بدون|من غير|بلا)\s*(?:لاكتوز\w*|لاتوز\w*|لاكتوس\w*)/g;
  var DIET_GLU = /(?:impasto\s+|pasta\s+|base\s+)?(?:senza|no|zero|privo di)\s+glutin[ei]|gluten[\s-]?free|glutin[ei]?[\s-]?free|per celiac[oi]|celiac[oai]|(?:بدون|من غير|بلا)\s*(?:جلوتين\w*|غلوتين\w*|جلوتن\w*)/g;
  var DIET_INT = /(?:impasto\s+|pasta\s+|base\s+)?integrale/g;
  var DIET_ALL = new RegExp(DIET_LAT.source + "|" + DIET_GLU.source + "|" + DIET_INT.source, "g");
  var DIET_FILL = {e: 1, anche: 1, pure: 1, con: 1, metti: 1, mettila: 1, mettilo: 1, mettici: 1, falla: 1, fallo: 1, fai: 1, solo: 1, impasto: 1, pasta: 1, base: 1, di: 1, grazie: 1, "و": 1, خلي: 1, خليها: 1, كمان: 1, ضيف: 1, حط: 1};
  var DIET_PREP = {su: 1, sulla: 1, sul: 1, sullo: 1, alla: 1, al: 1, nella: 1, nel: 1, per: 1, "على": 1, "علي": 1, "في": 1, "ل": 1};
  function dietOf(s){
    var out = [], tk = [];
    try{ tk = arTok(s); }catch(e){}
    if(new RegExp(DIET_LAT.source).test(s)) out.push("lat");
    if(new RegExp(DIET_GLU.source).test(s)) out.push("glu");
    if(/\bintegrale\b/.test(s) || tk.some(function(w){ return AR_RX.test(w) && w.length >= 5 && skOk(tokSkel(w), latSkel("integrale")); })) out.push("int");
    return out;
  }
  function specialName(kind){
    var all = []; try{ all = ingUnique(getAllKnownIngredients()); }catch(e){}
    var rx = kind === "lat" ? /lattosio|lactose/i : kind === "glu" ? /glutin|gluten/i : /integrale/i, dough = /integrale|glutin|gluten/i;
    var f = all.filter(function(x){ return rx.test(x) && (kind !== "lat" || !dough.test(x)); })[0];
    return f || (kind === "lat" ? "Mozzarella senza lattosio" : kind === "glu" ? "Senza glutine" : "Integrale");
  }
  function addSpecial(t, ln, kinds){
    var p = prodOf(ln.it);
    if(!p || !/pizz/i.test(String(p.category || p.name || ""))){ say(t, M(t, "❌ Solo per le pizze", "❌ ده للبيتزا بس"), true); return true; }
    snap();
    var rem = (ln.it.removedIngs || []).slice(), add = (ln.it.addedIngs || []).slice(), done = [];
    kinds.forEach(function(k){
      var nm = specialName(k);
      if(k === "int") add = add.filter(function(x){ return !/glutin|gluten/i.test(x); });
      if(k === "glu") add = add.filter(function(x){ return !/integrale/i.test(x); });
      if(add.map(ingNorm).indexOf(ingNorm(nm)) < 0) add.push(nm);
      done.push(nm);
    });
    rebuild(ln.key, p, rem, add); renderCart();
    say(t, "✅ " + ln.it.name + " · ➕ " + done.join(", "));
    return true;
  }
  function cmd(text){
    var t = String(text == null ? "" : text), s = norm(t);
    if(typeof bpFeat === "function" && !bpFeat("voiceCmds")) return false;
    if(s && cart && !cart.size && /^(?:togli|elimina|cancella|rimuovi|leva|شيل|امسح|احذف|ازل)\s+(?:la |il |lo |l )?(?:ultim|ال?اخر|ال?اخير)/.test(s)){ say(t, M(t, "❌ Il carrello è vuoto", "❌ الطلب فاضي"), true); return true; }
    /* b38.11: «cancellare tutto», «cancella tutto», «svuota tutto», «svuota (il) carrello»: via solo i prodotti, il cliente resta (nome, telefono, indirizzo) */
    var __cs = String(s || "").replace(/[.,;:!?…]+/g, " ").replace(/\s+/g, " ").trim();
    if(__cs && /^(?:(?:cancell|svuot|elimin|togli|rimuov|azzer|resett)[a-z]*|leva|امسح|شيل|احذف|فضي)(?:\s+(?:tutto|tutti|tutte|il|i|l|lo|la|le|del|dal|carrello|ordine|prodotti|articoli|الكل|كله|كل|حاجه|الطلب|السله|المنتجات))+$/.test(__cs) && /\b(?:tutto|tutti|tutte|carrello|ordine|prodotti|articoli)\b|الكل|كله|الطلب|السله|المنتجات/.test(__cs) || /^(?:svuota|svuotare|svuotalo)$/.test(__cs)){
      if(!cart || !cart.size){ say(t, M(t, "🗑️ Il carrello è già vuoto", "🗑️ الطلب فاضي أصلاً"), true); return true; }
      var __n = 0; cart.forEach(function(x){ __n += Number(x && x.qty) || 1; });
      snap(); cart.clear(); renderCart();
      say(t, M(t, "🗑️ Carrello svuotato (" + __n + " prodotti) · cliente invariato", "🗑️ اتمسحت المنتجات (" + __n + ") · بيانات العميل زي ما هي")); return true;
    }
    if(!s || !cart || !cart.size && !/^(?:annulla|undo|تراجع|الغي|الغ|الغاء)/.test(s)) return false;
    var m, r, tk, ln;
    /* ---- annulla ultimo comando ---- */
    if(/^(?:annulla|annullalo|annulla comando|annulla operazione|annulla ultimo comando|undo|ripristina|تراجع|الغي|الغ|الغاء|ارجع خطوه|رجع)$/.test(s)){
      if(!snaps.length){ say(t, M(t, "❌ Niente da annullare", "❌ لا يوجد ما يمكن التراجع عنه"), true); return true; }
      restore(snaps.pop()); say(t, M(t, "↩️ Annullato l'ultimo comando", "↩️ اتراجعت عن آخر أمر")); return true;
    }
    /* ---- v55: contesto dello chef: «come prima», «uguale», «altre due», «due uguali», AR: زيها / اتنين كمان ---- */
    var __cc = (typeof bpFeat !== "function" || bpFeat("chefCtx")); var nRep = __cc ? repN(s) : null;
    if(nRep != null){ ln = lastLine(); if(ln) return setQty(t, ln, 0, nRep); }
    if(__cc && (m = s.match(/^(?:altre|altri|ancora)\s+(\S+)\s+(.+)$/)) && numOf(m[1]) != null){
      var nA = numOf(m[1]), rA = toks(m[2]).filter(function(w){ return !REP_FILL[w]; });
      if(rA.length){
        ln = findLine(rA); if(ln) return setQty(t, ln, 0, nA);
        var pA = findProd(rA);
        if(pA){ snap(); ssCartAdd(pA, "Normale", nA, [], [], false); renderCart(); say(t, "✅ " + nA + "× " + pA.name); return true; }
      }
    }
    if(__cc && ((m = s.match(/^(?:(\S+)\s+)?(?:زيها|زيهم|نفسها|نفسهم|زي اللي فات|زي اللي قبلها|زي الاولي|زي كده|نفس الحاجه|زيه)$/)) || (m = s.match(/^(\S+)\s+كمان$/)))){
      var nR = m[1] ? numOf(m[1]) : 1;
      if(nR != null){ ln = lastLine(); if(ln) return setQty(t, ln, 0, nR); }
    }
    /* ---- v55: impasto/varianti sulla pizza PRECEDENTE: «senza lattosio», «integrale», «senza glutine» ---- */
    var dk = __cc ? dietOf(s) : [];
    if(dk.length){
      var rest = s.replace(DIET_ALL, " ").replace(/\s+/g, " ").trim(), rt = toks(rest).filter(function(w){ return !DIET_FILL[w] && !(AR_RX.test(w) && w.length >= 5 && skOk(tokSkel(w), latSkel("integrale"))); });
      if(!rt.length) ln = lastLine();
      else if(DIET_PREP[rt[0]] && rt.length > 1) ln = findLine(rt.slice(1));
      else ln = null;
      if(ln) return addSpecial(t, ln, dk);
    }
    /* ---- togli / elimina / شيل ---- */
    if((m = s.match(/^(?:togli|toglimi|toglila|toglilo|toglile|elimina|cancella|rimuovi|leva|levami|annulla|شيل|شيلي|امسح|احذف|الغي|الغ|ازل|لغي)\s+(.+)$/))){
      r = m[1];
      /* «togli X e metti Y» = sostituzione */
      var sm = r.match(/^(.+?)\s+(?:e |و )?(?:metti|mettici|aggiungi|fai|ضيف|حط|هات)\s+(.+)$/);
      if(sm){ tk = toks(sm[1]); ln = pickLine(tk); var pp = findProd(toks(sm[2])); if(ln && pp) return swap(t, ln, pp); }
      if(/^(?:la |il |lo |l )?ultim|^(?:ال)?(?:اخر|اخير)/.test(r) && toks(r).length && LASTW.test(toks(r)[0]) && toks(r).length <= 2){ ln = lastLine(); if(!ln) return false; return removeLine(t, ln); }
      /* ingrediente da un prodotto: «togli la cipolla dalla diavola» */
      var tt = arTok(r), sp = splitFind(tt.filter(function(w){ return !FILL[w]; }), function(w){ return !!PREP_FROM[w]; },
        function(L){ var g = findIngs(L, ingUnique(getAllKnownIngredients()), false); return (g.list.length && g.bad === 0) ? L : null; }, function(R){ return findLine(R); });
      if(sp) return editIngs(t, sp.b, sp.a, "r");
      tk = toks(r); ln = findLine(tk);
      if(ln) return removeLine(t, ln);
      ln = lastLine(); if(ln){ var p0 = prodOf(ln.it); if(p0 && findIngs(tk, ingList(p0), true).list.length) return editIngs(t, ln, tk, "r"); }
      say(t, M(t, "❌ Non trovo «" + r + "» nel carrello", "❌ مش لاقي «" + r + "» في الطلب"), true); return true;
    }
    /* ---- cambia / sostituisci / غير ---- */
    if((m = s.match(/^(?:cambia|cambiami|sostituisci|modifica|trasforma|غير|بدل|استبدل)\s+(.+)$/))){
      r = m[1]; tk = toks(r);
      var lw = tk.length && LASTW.test(tk[0]);
      var sp2 = splitFind(lw ? tk : tk, function(w){ return !!CONN_IT[w] || w === "الي" || w === "ل" || w === "ب" || w === "مع"; },
        function(L){ if(lw && L.length === 1) return lastLine(); if(lw) return null; return findLine(L); },
        function(R){ var n = allNum(R); if(n != null) return {n: n}; var p = findProd(R); return p ? {p: p} : null; });
      if(sp2){ if(sp2.b.n != null) return setQty(t, sp2.a, sp2.b.n); return swap(t, sp2.a, sp2.b.p); }
      say(t, M(t, "❌ Non ho capito cosa cambiare", "❌ لم أفهم ما المطلوب تغييره"), true); return true;
    }
    /* ---- «al posto della X metti Y» / «invece della X Y» ---- */
    if((m = s.match(/^(?:al posto (?:della|del|dello|di|dei)|invece (?:della|del|dello|di|dei)|مكان|بدل)\s+(.+)$/))){
      tk = toks(m[1]);
      var sp3 = splitFind(tk, function(w){ return /^(?:metti|mettici|fai|voglio|dammi|prendo|حط|هات|خلي)$/.test(w); }, function(L){ return findLine(L); }, function(R){ return findProd(R); });
      if(sp3) return swap(t, sp3.a, sp3.b);
    }
    /* ---- «metti Y al posto della X» ---- */
    if((m = s.match(/^(?:metti|mettici|fai|dammi|voglio|prendo)\s+(.+?)\s+(?:al posto|invece)\s+(?:della|del|dello|di|dei|delle)\s+(.+)$/))){
      var nq = allNum(toks(m[1]).slice(0, 1)), tkY = toks(m[1]); if(nq != null) tkY = tkY.slice(1);
      var lnX = findLine(toks(m[2])), pY = findProd(tkY);
      if(lnX && pY && nq != null && String(pY.id) === String(lnX.it.menu_id)) return setQty(t, lnX, nq);
      if(lnX && pY) return swap(t, lnX, pY, nq);
      if(lnX && nq != null && !tkY.length) return setQty(t, lnX, nq);
      if(nq != null && !tkY.length){ ln = lastLine(); if(ln) return setQty(t, ln, nq); }
      if(nq != null && tkY.length){ var l2 = findLine(tkY); if(l2) return setQty(t, l2, nq); }
    }
    /* ---- quantità ---- */
    if((m = s.match(/^(?:metti|mettine|fanne|facciamo|fai|portala a|portale a|portali a|diventano|diventa)\s+(.+?)\s+(?:invece di|al posto di|anziche)\s+.+$/))){
      tk = toks(m[1]); var nn = numOf(tk[0]); if(nn != null){ ln = pickLine(tk.slice(1)); if(ln) return setQty(t, ln, nn); }
    }
    if((m = s.match(/^(?:mettine|fanne|facciamo|portala a|portale a|portali a|diventano|diventa)\s+(.+)$/))){
      tk = toks(m[1]); var n2 = numOf(tk[0]); if(n2 != null){ ln = pickLine(tk.slice(1)); if(ln) return setQty(t, ln, n2); }
    }
    if((m = s.match(/^(?:ne\s+)(?:voglio|vorrei|servono|servon[oe]|prendo|metti)\s+(.+)$/)) || (m = s.match(/^(?:fai|metti)\s+(.+?)\s+(?:in totale|totale)$/))){
      tk = toks(m[1]); var n3 = allNum(tk.slice(0, 1)); if(n3 != null && tk.length === 1){ ln = lastLine(); if(ln) return setQty(t, ln, n3); }
    }
    if((m = s.match(/^(.+?)\s+(?:fanne|mettine|fai|facciamo|diventano|diventa|sono|portala a|portale a|portali a)\s+(.+)$/))){
      var n4 = allNum(toks(m[2])); if(n4 != null){ ln = findLine(toks(m[1])); if(ln) return setQty(t, ln, n4); }
    }
    if((m = s.match(/^(?:fai|fanne|facciamo)\s+(.+)$/))){
      tk = toks(m[1]); var n5 = numOf(tk[0]); if(n5 != null && tk.length > 1){ ln = findLine(tk.slice(1)); if(ln) return setQty(t, ln, n5); }
    }
    if((m = s.match(/^(.+?)\s+in\s+(più|piu|meno)$/))){
      tk = toks(m[1]); var n6 = numOf(tk[0]); if(n6 != null){ ln = pickLine(tk.slice(1)); if(ln) return setQty(t, ln, 0, (/meno/.test(m[2]) ? -1 : 1) * n6); }
    }
    if((m = s.match(/^(?:ancora|un altra|altra)(?:\s+(.*))?$/))){
      tk = toks(m[1] || ""); ln = pickLine(tk); if(ln && (!tk.length || findLine(tk))) return setQty(t, ln, 0, 1);
    }
    /* arabo: خليها / خلي المارجريتا اتنين */
    if((m = s.match(/^(?:خليها|خليهم|خليهن|خليه|خلي|خلى|اجعلها|اجعل)\s*(.*)$/))){
      tk = toks(m[1]); var n7 = tk.length ? numOf(tk[tk.length - 1]) : null;
      if(n7 != null){ ln = pickLine(tk.slice(0, -1)); if(ln) return setQty(t, ln, n7); }
    }
    if((m = s.match(/^(?:(?:زود|زوّد|كمان|حط|ضيف)\s+(?:واحده|واحد)|(?:واحده|واحد)\s+(?:كمان|زياده|زيادة))$/))){ ln = lastLine(); if(ln) return setQty(t, ln, 0, 1); }
    if((m = s.match(/^(?:(?:نقص|شيل)\s+(?:واحده|واحد)|(?:واحده|واحد)\s+(?:اقل|ناقص))$/))){ ln = lastLine(); if(ln) return setQty(t, ln, 0, -1); }
    /* ---- ingredienti: «aggiungi funghi alla diavola», «metti senza X sulla Y», AR: ضيف X علي Y ---- */
    if((m = s.match(/^(?:aggiungi|aggiungici|metti|mettici|extra|più|piu|ضيف|زود|اضف|حط)\s+(.+)$/))){
      var tkA = arTok(m[1]).filter(function(w){ return !FILL[w]; });
      var spA = splitFind(tkA, function(w){ return !!PREP_FROM[w]; },
        function(L){ var g = findIngs(L, ingUnique(getAllKnownIngredients()), false); return (g.list.length && g.bad === 0) ? L : null; }, function(R){ return findLine(R); });
      if(spA) return editIngs(t, spA.b, spA.a, "e");
      if(/^(?:extra|più|piu)\s/.test(s) || (typeof bpIngWord === "function" && tkA.length && tkA.every(function(w){ return bpIngWord(w) && !/^patat/.test(w); }))){ /* b38.517: «aggiungi brie [e rucola]» = على آخر صنف */ ln = lastLine(); if(ln){ var gA = findIngs(tkA, ingUnique(getAllKnownIngredients()), false); if(gA.list.length && gA.bad === 0) return editIngs(t, ln, tkA, "e"); } }
    }
    if((m = s.match(/^(?:senza|niente|بدون)\s+(.+)$/))){
      tk = toks(m[1]); ln = lastLine();
      if(ln){ var pB = prodOf(ln.it); if(pB){ var gB = findIngs(tk, ingList(pB), true); if(gB.list.length && gB.bad === 0) return editIngs(t, ln, tk, "r"); } }
    }
    return false;
  }
  window.bpVoiceCmd = cmd;
  window.bpSpecialName = specialName;
  window.bpDietSrc = {lat: DIET_LAT.source, glu: DIET_GLU.source};
  window.bpVoiceSnap = snap;
  /* ---- aggancio ai punti d'ingresso (il comando passa PRIMA del lettore d'ordini) ---- */
  try{
    if(typeof bpAddArProcessLayer === 'function') bpAddArProcessLayer(20, function(text, auto, next){ var n0 = snaps.length; try{ snap(); }catch(e){} var r = next(text, auto); if(r === false && snaps.length > n0) snaps.pop(); return r; });
    else console.error('[bp] bpAddArProcessLayer mancante: snapshot indietro (lettore ordini) non attivo');
    if(typeof bpAddSpokenLayer === 'function') bpAddSpokenLayer(70, function(t, isAuto, next){ var h = false; try{ h = cmd(t); }catch(e){ try{ bpWarn(e); }catch(_){} } if(h) return true; return next(t, isAuto); });
    else console.error('[bp] bpAddSpokenLayer mancante: comandi vocali di correzione non attivi');
    if(typeof bpAddVoiceLayer === 'function') bpAddVoiceLayer(30, function(text, next){ var h = false; try{ h = cmd(text); }catch(e){ try{ bpWarn(e); }catch(_){} } if(h) return "add"; return next(text); });
    else console.error('[bp] bpAddVoiceLayer mancante: comandi vocali di correzione (microfono menu) non attivi');
  }catch(e){ try{ bpWarn(e); }catch(_){} }
})();
