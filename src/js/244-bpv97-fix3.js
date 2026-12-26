
/* v97-fix3: ora/pagamento/PAGATO/sconto/piattaforme (Glovo, Deliveroo, Just Eat) + differenza sul totale, note cottura multiple */
(function(){
  function g(id){ return document.getElementById(id); }
  function num(s){ var v = parseFloat(String(s).replace(",", ".")); return isNaN(v) ? 0 : v; }
  function fire(e){ try{ e.dispatchEvent(new Event("input", {bubbles:true})); }catch(_e){} }
  function platOf(t){ if(/\bglovo\b/i.test(t)) return "Glovo"; if(/\bdeliver[oò]\w*/i.test(t)) return "Deliveroo"; if(/\bjust\s*-?\s*eat\b|\bjusteat\b/i.test(t)) return "Just Eat"; return ""; }

  /* nome cliente in arabo ("cliente لوكوتو") dentro una frase italiana: non deve spegnere la pulizia del testo */
  var __bpc = window.bpCleanOrderText;
  window.bpCleanOrderText = function(raw){
    var t = String(raw == null ? "" : raw);
    if(/[\u0600-\u06FF]/.test(t) && /[A-Za-z]{3,}/.test(t)){
      var t2 = t.replace(/(?:\b(?:il\s+)?(?:cliente|nome|a\s+nome|signor[ae]?|famiglia)|اسم|العميل|باسم)\s+[\u0600-\u06FF]+(?:\s+[\u0600-\u06FF]+)?/gi, " ");
      if(!/[\u0600-\u06FF]/.test(t2)) return __bpc.call(this, t2);
    }
    return __bpc.apply(this, arguments);
  };

  /* nomi arabi -> lettere latine (il campo cliente è sempre in latino) */
  var AR2L = {"ا":"a","أ":"a","إ":"i","آ":"a","ب":"b","ت":"t","ث":"th","ج":"g","ح":"h","خ":"kh","د":"d","ذ":"d","ر":"r","ز":"z","س":"s","ش":"sh","ص":"s","ض":"d","ط":"t","ظ":"z","ع":"","غ":"gh","ف":"f","ق":"q","ك":"c","ل":"l","م":"m","ن":"n","ه":"h","ة":"a","ى":"a","ء":"","ئ":"","ؤ":"","گ":"g","پ":"p","چ":"ch","ڤ":"v"};
  function ar2lat(str){
    var out = "", prev = "";
    String(str).replace(/[\u064B-\u065F\u0670\u0640]/g, "").split("").forEach(function(ch, i, arr){
      var o;
      if(ch === "و") o = (i === 0 || prev === "ا" || prev === " ") ? "w" : "o";
      else if(ch === "ي") o = (i === 0 || prev === " ") ? "y" : "i";
      else if(AR2L.hasOwnProperty(ch)) o = AR2L[ch];
      else o = ch;
      out += o; prev = ch;
    });
    return out.replace(/\b([a-z])/g, function(m){ return m.toUpperCase(); });
  }
  var NAMES = {"احمد":"Ahmed","أحمد":"Ahmed","محمد":"Mohamed","علي":"Ali","علی":"Ali","خالد":"Khaled","يوسف":"Youssef","وليد":"Walid","رؤوف":"Raouf","رءوف":"Raouf","عمر":"Omar","حسن":"Hassan","حسين":"Hussein","مصطفى":"Mustafa","محمود":"Mahmoud","كريم":"Karim","سامي":"Sami","طارق":"Tarek","ابراهيم":"Ibrahim","إبراهيم":"Ibrahim","سعيد":"Said","ياسر":"Yasser","هاني":"Hani","نادر":"Nader","رامي":"Rami","سمير":"Samir","ماجد":"Majid","فادي":"Fadi","امير":"Amir","أمير":"Amir","جمال":"Gamal","عبدالله":"Abdullah","عبد":"Abdel","سلمى":"Salma","مريم":"Mariam","فاطمة":"Fatima","سارة":"Sara","نور":"Nour","ايمان":"Iman","منى":"Mona","هدى":"Huda","دمشق":"Damasco"};
  var __a2l = ar2lat;
  ar2lat = function(str){
    return String(str).trim().split(/\s+/).map(function(w){
      if(NAMES[w]) return NAMES[w];
      var l = __a2l(w);
      /* nomi non in elenco: due consonanti di fila -> inserisco una "a" per renderli leggibili */
      return l.replace(/([bcdfghjklmnpqrstvwxyz])(?=[bcdfghjklmnpqrstvwxyz])(?!h)/gi, function(m, c, off, all){ var nx = all[off + 1]; if(/^(?:s|k|t|g|d)$/i.test(c) && /h/i.test(nx || "")) return c; return c + "a"; });
    }).join(" ");
  };
  window.bpAr2Lat = ar2lat;
  var PAID_TAG = "[✅ PAGATO]";

  /* ---- extra/rimozioni: niente ingredienti inventati dal fuzzy matching; "ben cotta/tagliata/doppio piccante" = note gratuite; "solo X e Y"; "più A, B e C" ---- */
  function lev1(a, b){ if(a === b) return 0; if(Math.abs(a.length - b.length) > 1) return 2; var d = [], i, j; for(i = 0; i <= a.length; i++){ d[i] = [i]; } for(j = 1; j <= b.length; j++) d[0][j] = j;
    for(i = 1; i <= a.length; i++) for(j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1)); return d[a.length][b.length]; }
  function words(s){ return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/[^a-z0-9]+/).filter(Boolean); }
  function supported(ing, tw){
    if(/^prosciutto cotto$/i.test(String(ing).trim()) && tw.indexOf("prosciutto") >= 0 && tw.indexOf("crudo") < 0) return true; if(/^uov[ao]$/i.test(String(ing).trim())) return tw.some(function(w){ return /^uov[ao]$/.test(w); }); if(/^salame piccante$/i.test(String(ing).trim()) && tw.indexOf("salame") >= 0) return true; /* b38.517: «con uovo» / «con salame» si perdevano */ /* b38.10: «con prosciutto» = cotto (come nel listino) */
    var need = words(ing).filter(function(w){ return w.length >= 3; });
    return need.length > 0 && need.every(function(n){ return tw.some(function(w){ return w === n || (n.length >= 5 && lev1(w, n) <= 1) || (n.length >= 4 && w.length >= 4 && (n.indexOf(w) === 0 || w.indexOf(n) === 0)); }); });
  }
  var CHIPS = [[/\bdoppio\s+piccante\b/i, "Doppio piccante"], [/\bnon\s+tagliat[ae]\b/i, "Non tagliata"], [/\b(?<!non\s)tagliat[ae]\b/i, "Tagliata"], [/\bben\s+cott[ae]\b/i, "Ben cotta"]];
  var QP = [
        [/\bsalsa\s+bianca\s+a\s+parte\b/i, "Salsa bianca a parte"], [/\bsalsa\s+piccante\s+a\s+parte\b/i, "Salsa piccante a parte"], [/\bsalse\s+a\s+parte\b/i, "Salse a parte"], [/\bolio\s+piccante\s+a\s+parte\b/i, "Olio piccante a parte"], [/\bsalsa\s+a\s+parte\b/i, "Salsa a parte"],
        [/\bdoppia\s+salsa\s+bianca\b/i, "Doppia salsa bianca"], [/\bdoppia\s+salsa\s+piccante\b/i, "Doppia salsa piccante"], [/\bpoca\s+salsa\s+bianca\b/i, "Poca salsa bianca"], [/\bpoca\s+salsa\s+piccante\b/i, "Poca salsa piccante"],
        [/\bcarne\s+ben\s+cott[ae]\b/i, "Carne ben cotta"], [/\bpoca\s+carne\b/i, "Poca carne"], [/\bdoppia\s+carne\b/i, "Doppia carne"],
        [/\bpoco\s+cott[aoe]\b/i, "Poco cotta"], [/\bbordo\s+sottile\b/i, "Bordo sottile"], [/\bdoppio\s+impasto\b/i, "Doppio impasto"],
        [/\bpoc[ao]\s+mozzarella\b/i, "Poca mozzarella"], [/\bdoppia\s+mozzarella\b/i, "Doppia mozzarella"], [/\bpoco\s+pomodoro\b/i, "Poco pomodoro"], [/\bdoppio\s+pomodoro\b/i, "Doppio pomodoro"],
        [/\ba\s+quadretti\b/i, "A quadretti"], [/\btostat[oa]\b/i, "Tostato"], [/\btagliat[oa]\s+a\s+met[aà]/i, "@meta"],
        [/\bsenza\s+salse\b/i, "@nosauce"], [/(?<!salsa\s)(?<!e\s)(?<!\b(?:una|pizza|maxi)\s)\bbianca\b/i, "@bianca"], [/\brossa\b/i, "@rossa"],
        [/\b([a-zàèéìòù]{4,})\s+fuori\s+cottura\b/i, "@fuori"],
        [/(?!)/, "@qta"]
      ];
  /* b38.548: «doppio porcini», «poca zola», «doppie patatine»: أي مكوّن معروف، مش القايمة الثابتة بس */
  function qnm(q, g){ var w = words(g)[0] || '', e = /^(?:cipoll|mozzarell|rucol|insalat|pann|ricott|provol|scamorz|trevisan|maiones|nutell)/.test(w) ? 'a' : /^(?:oliv|melanzan|zucchin|patatin|patat|acciug|cozz|vongol)/.test(w) ? 'e' : /i$/.test(w) ? 'i' : /a$/.test(w) && !/^(?:zola|grana|gorgonzola)$/.test(w) ? 'a' : 'o'; return (/^d/i.test(q) ? {o: 'Doppio ', a: 'Doppia ', i: 'Doppi ', e: 'Doppie '} : {o: 'Poco ', a: 'Poca ', i: 'Pochi ', e: 'Poche '})[e] + g.toLowerCase(); }
  window.bpQtaName = qnm;
  function qta(text){
    var kn = null; return text.replace(/(^|[^a-zà-ù])(doppi[oaie]?|poc(?:o|a|hi|he))\s+(?:di\s+)?([a-zàèéìòù]{4,})(?:\s+([a-zàèéìòù]{4,}))?(?![a-zà-ù])/gi, function(all, pre, q, a, b){
      if(/^(?:cott|carn|kebab|pollo|sals[ae](?![a-z])|piccant|impast|sale|porzion|hamburg|burger|condit|tostat|maxi|baby)/i.test(a)) return all;
      if(!kn) try{ kn = ingUnique(getAllKnownIngredients()); }catch(e){ kn = []; } var S = function(x){ return words(x).map(bpWStem); }, sa = S(a)[0], sb = b ? S(b)[0] : '', g = b && kn.filter(function(k){ return S(k).join(' ') === sa + ' ' + sb; })[0], two = !!g;
      if(!g) g = kn.filter(function(k){ return S(k).join(' ') === sa; })[0]; if(!g){ var c = kn.filter(function(k){ return S(k).indexOf(sa) >= 0; }); if(c.length === 1) g = c[0]; } if(!g) return all;
      var nm = qnm(q, g);
      window.__bpQPcap.push([all, nm]); return pre + ' qxq' + (QP.length - 1) + 'n' + (window.__bpQPcap.length - 1) + 'z ' + (b && !two ? b : '');
    });
  }
  /* b38.309: livello esterno (50): protegge le opzioni rapide («poco pomodoro», «ben cotta»...) dalle correzioni apprese (es. «prosciutto poco» -> «prosciutto cotto») sostituendole con un gettone */
  if(typeof bpAddArParseLayer === 'function') bpAddArParseLayer(50, function(text, next){
    text = String(text == null ? "" : text); window.__bpQPcap = window.__bpQPcap || [];
    QP.forEach(function(q, qi){
      var rx = new RegExp(q[0].source, "gi");
      text = text.replace(rx, function(){ var m = Array.prototype.slice.call(arguments, 0, -2); window.__bpQPcap.push(m); return " qxq" + qi + "n" + (window.__bpQPcap.length - 1) + "z "; });
    });
    try{ text = qta(text); }catch(_e){}
    return next(text);
  });
  if(typeof bpAddArParseLayer === 'function') bpAddArParseLayer(10, function(text, next){
    /* "una porzione di patatine" = "una patatine": la parola "porzione" non deve combaciare con Prosciutto */
    text = String(text == null ? "" : text).replace(/\b(?:porzion[ei]|piatto|piatti)\s+(?:di\s+|d')?/gi, " ");
    if(/kebab/i.test(text)) text = text.replace(/\b(?:salsa\s+(?:di\s+)?pomodoro|salsa\s+rossa|sugo(?:\s+di\s+pomodoro)?|passata|pomodoro\s+(?:base|sulla\s+base))\b/gi, "pom"); /* b38.331: sul kebab «pomodoro» = fresco; la salsa base si dice «salsa di pomodoro»/«sugo»/«base» → «pom» del listino */
    text = text.replace(/\bpi[uù]\s*s?ca\s*mor[sz]a\b/gi, "più scamorza"); /* dettatura: «piusca morsa» = «più scamorza» */
    /* v98: «solo carne [e X]» riferito a OGNI prodotto: lo tolgo dal testo (la lettura base lo confondeva) e lo riapplico al prodotto giusto per posizione */
    var __orig = text.toLowerCase(), __solos = [];
    text = text.replace(/\bsolo\s+(?:la\s+)?([^,.;]+?)(?=\s*(?:,|\.|;|$|\bmet[aà](?![a-zà-ù])|\bmezz[ao]\b|\bpi[uù]\b|\bcon\b|\bsenza\b|\bqxq\d+n\d+z\b|\btostat[oa]\b|\btagliat[oa]\s+a\s+met|\bdoppi[ao]\b|\bpoc[ao]\b|\bben\s+cott|\bbordo\b|\ba\s+parte\b|\b[a-zàèéìòù]{4,}\s+fuori\b|(?:e\s+)?\b(?:patatin[ei]|maionese|ketchup)\b|\b(?:tavolo|asporto|consegna|ritiro|al\s+banco|portare\s+via|da\s+portare)\b|\be\s+(?!(?:2|due)\s+salse\b)(?:un|una|uno|due|tre|quattro|cinque|sei|\d+|men[uù]|panin\w*|piadin\w*|pizz\w*|coca|fanta|sprite|acqua|birra)\b))/gi, function(m, g, off){ __solos.push({idx: off, txt: g}); return " "; });
    /* b38.309: opzioni rapide a voce (stesse della schermata unificata): «poca mozzarella», «ben cotta», «doppia carne», «senza salse»...
       Si leggono PRIMA e si cancellano dal testo (stessa lunghezza) cosi' la lettura base non le scambia per ingredienti. */
    text = text.replace(/\b(pi[uù]|extra|con|aggiungi)\s+zola\b/gi, "$1 gorgonzola");
    var __plus = [];
    try{
      var __kn = ingUnique(getAllKnownIngredients()), __al = {zola: "Gorgonzola"};
      var rxPl = /\b(?:pi[uù]|extra|aggiungi)\s+([a-zàèéìòù]+(?:\s+[a-zàèéìòù]+)?)/gi, pl;
      while((pl = rxPl.exec(text)) !== null){
        var ws2 = words(pl[1]), cn2 = null, used = 0;
        for(var n2 = Math.min(2, ws2.length); n2 >= 1 && !cn2; n2--){
          var tn2 = ws2.slice(0, n2).join(" ");
          if(__al[tn2]) cn2 = __al[tn2]; else cn2 = __kn.filter(function(k){ return words(k).join(" ") === tn2; })[0] || null;
          if(cn2) used = n2;
        }
        if(!cn2) continue;
        var endIdx = pl.index + pl[0].length;
        if(used === 1 && ws2.length === 2){ var sp = pl[0].search(/\s+[a-zàèéìòù]+$/); endIdx = pl.index + sp; }
        __plus.push({idx: pl.index, name: cn2});
        text = text.slice(0, pl.index) + " ".repeat(endIdx - pl.index) + text.slice(endIdx);
        rxPl.lastIndex = endIdx;
      }
    }catch(_e){}
    var __qp = [];
    (function(){
      var rxT = /\bqxq(\d+)n(\d+)z\b/g, tm;
      while((tm = rxT.exec(text)) !== null){
        var qq = QP[+tm[1]], mm = (window.__bpQPcap || [])[+tm[2]] || [qq[1]];
        __qp.push({idx: tm.index, name: qq[1], m: mm});
        text = text.slice(0, tm.index) + " ".repeat(tm[0].length) + text.slice(tm.index + tm[0].length);
      }
      QP.forEach(function(q){
        var rx = new RegExp(q[0].source, "gi"), m;
        while((m = rx.exec(text)) !== null){
          __qp.push({idx: m.index, name: q[1], m: m});
          text = text.slice(0, m.index) + " ".repeat(m[0].length) + text.slice(m.index + m[0].length);
          rx.lastIndex = m.index + m[0].length;
          if(m[0].length === 0) rx.lastIndex++;
        }
      });
    })();
    var items = next(text);
    try{
      var tx = String(text || ""), low = tx.toLowerCase(), tw = words(tx), foods = items.filter(function(it){ return it && !it.choice && it.p; });
      if(!foods.length) return items;
      function keyOf(it){ var nw = words(it.half ? it.parts[0].p.name : it.p.name), w = nw.filter(function(x){ return x.length >= 4 && !/^(?:menu|pizza|piadina|panino|burger|calzone)$/.test(x); })[0] || nw.filter(function(x){ return x.length >= 3; })[0] || nw[0] || ""; return w ? w.slice(0, Math.max(3, w.length - 2)) : ""; }
      /* posizione di ogni prodotto nel testo: due prodotti uguali = 1ª e 2ª occorrenza */
      function posAll(lw){ var cnt = {}; return foods.map(function(it){ var pre = keyOf(it); if(!pre) return -1; var n = cnt[pre] || 0; cnt[pre] = n + 1; var rxs = [new RegExp("\\b" + pre, "g")]; if(pre.length > 3) rxs.push(new RegExp("\\b" + pre.split("").join("\\s?"), "g")); for(var q = 0; q < rxs.length; q++){ var m, k = 0, hit = -1; while((m = rxs[q].exec(lw))){ if(k++ === n){ hit = m.index; break; } if(m.index === rxs[q].lastIndex) rxs[q].lastIndex++; } if(hit >= 0) return hit; } return -1; }); }
      var PL = posAll(low), PO = posAll(__orig);
      function ownerIn(pos, P){ var best = null, bp = -1; foods.forEach(function(it, i){ var p = P[i]; if(p >= 0 && p <= pos && p >= bp){ best = it; bp = p; } }); return best || foods[0]; }
      function owner(pos){ return ownerIn(pos, PL); }
      var known = []; try{ known = ingUnique(getAllKnownIngredients()); }catch(_e){}
      foods.forEach(function(it){
        var keepRaw = it.add.slice();
        it.add = it.add.filter(function(a){ return /^(?:doppio piccante|ben cotta|tagliata|non tagliata)$/i.test(a) || supported(a, tw); });
      });
      /* note a costo zero (cottura / taglio / doppio piccante) */
      CHIPS.forEach(function(c){ var m = c[0].exec(tx); if(!m) return; var it = owner(m.index), nm = c[1];
        it.add = it.add.filter(function(a){ return !(nm === "Doppio piccante" && /piccante/i.test(a) && a !== nm) && !(a.toLowerCase() === "non tagliata" && nm === "Tagliata"); });
        if(!it.add.some(function(a){ return a.toLowerCase() === nm.toLowerCase(); })) it.add.push(nm); });
      __plus.forEach(function(q){ var it = owner(q.idx); if(it && !it.choice && it.add && !it.add.some(function(a){ return words(a).join(" ") === words(q.name).join(" "); })) it.add.push(q.name); });
      /* b38.309: applica le opzioni rapide lette sopra al prodotto giusto per posizione */
      __qp.forEach(function(q){
        var it = owner(q.idx); if(!it || it.choice || !it.p) return;
        var pn = String(it.p.name || ""), cat = String(it.p.category || ""), isPia = /piadin/i.test(pn + " " + cat), isPizza = /pizz/i.test(cat) && !isPia, isKeb = /kebab|panin|burger/i.test(pn + " " + cat);
        var nm = q.name, SAUCE = /salsa|maionese|ketchup|yogurt|senape|harissa|bbq|barbecue|pesto/i;
        it.add = it.add || []; it.rem = it.rem || [];
        if(nm === "@meta"){ nm = isPia ? "Tagliata a metà" : "Tagliato a metà"; }
        else if(nm === "@qta"){ nm = q.m[1]; }
        else if(nm === "@bianca"){ if(!isPizza) return; nm = "Bianca"; }
        else if(nm === "@rossa"){ if(!isPizza) return; nm = "Rossa"; }
        else if(nm === "@nosauce"){
          var bs = []; try{ bs = ingUnique(parseIngredients(it.p.description || "")); }catch(_e){}
          bs.forEach(function(b){ if(SAUCE.test(ingNorm(b)) && it.rem.indexOf(b) < 0) it.rem.push(b); });
          it.add = it.add.filter(function(a){ return !SAUCE.test(String(a)); });
          return;
        }
        else if(nm === "@fuori"){
          var w0 = q.m[1], bs2 = []; try{ bs2 = ingUnique(parseIngredients(it.p.description || "")).concat(known); }catch(_e){}
          var w0n = words(w0).join(""), cand = bs2.filter(function(b){ return words(b).some(function(w){ return w.length >= 4 && (w === w0n || lev1(w, w0n) <= 1); }); })[0];
          if(!cand) return; nm = cand + " fuori cottura";
        }
        else if(/^poca carne|^doppia carne|^carne ben cotta/i.test(nm) && isPizza && !isKeb) return;
        /* le coppie opposte si escludono */
        var OPP = {"poca mozzarella": "doppia mozzarella", "doppia mozzarella": "poca mozzarella", "poco pomodoro": "doppio pomodoro", "doppio pomodoro": "poco pomodoro", "poca carne": "doppia carne", "doppia carne": "poca carne", "ben cotta": "poco cotta", "poco cotta": "ben cotta"};
        var op = OPP[nm.toLowerCase()];
        if(op) it.add = it.add.filter(function(a){ return String(a).toLowerCase() !== op; });
        if(!it.add.some(function(a){ return String(a).toLowerCase() === nm.toLowerCase(); })) it.add.push(nm);
      });
      /* "solo carne" / "solo carne e pomodoro" = tieni solo quelli, togli il resto (per ogni prodotto) */
      __solos.forEach(function(sm){
        var it2 = ownerIn(sm.idx, PO), hp = null; if(it2.half){ hp = (it2.parts || []).filter(function(x){ return x.p && bpIsKebabName(x.p.name); })[0]; if(!hp) return; it2 = {p: hp.p, rem: hp.rem, add: hp.add}; } /* b38.517: نص كباب «solo carne» */
        var keep = sm.txt.split(/\s+e\s+|\s+ed\s+/i).map(function(x){ return words(x).join(" "); }).filter(Boolean);
        keep = keep.reduce(function(a, x){ var m2 = /^(carne|kebab|pollo)\s+(.+)$/.exec(x); if(m2){ a.push(m2[1], m2[2]); } else a.push(x); return a; }, []); /* b38.62: «solo carne salsa bianca» senza «e» = carne + salsa bianca */
        /* b38.309: «solo carne e 2 salse» = carne + le salse; «solo carne e cipolla pomodoro» = ogni parola e' un ingrediente da tenere */
        var __keepSauces = keep.some(function(k){ return /^(?:2|due)\s+salse$/.test(k); });
        keep = keep.filter(function(k){ return !/^(?:2|due)\s+salse$/.test(k); });
        keep = keep.reduce(function(a, k){ var ws = k.split(" ").filter(Boolean); if(ws.length < 2 || /^salsa\s+\w+$/.test(k)) { a.push(k); return a; }
          var j = 0; while(j < ws.length){ if(ws[j] === "salsa" && ws[j + 1]){ a.push("salsa " + ws[j + 1]); j += 2; } else { a.push(ws[j]); j++; } } return a; }, []);
        var isMenu = /^men[uù]/i.test(String(it2.p.category || "")) || /^men[uù]\b/i.test(it2.p.name);
        var comps = /^(?:patatine|bibita|piadina|panino|pizza|burger|calzone)\b/i;
        var base = []; try{ base = ingUnique(parseIngredients(it2.p.description || "")); }catch(_e){}
        if(/^pizz/i.test(String(it2.p.category || ""))) base = base.filter(function(b){ return !/^(?:pom|pomodoro|mozz|mozzarella)$/i.test(String(b).trim()); }); /* b38.331: anche le sigle del listino «pom»/«mozz» */ /* b38.190: «solo carne» su una pizza = la base (pomodoro + mozzarella) resta */
        var hit = function(ing){ try{ if(typeof bpIsMeat === "function" && bpIsMeat(ing)) return true; }catch(_m){} /* b38.331: «solo carne» tiene sempre la carne (Kebab/Carne), anche se nel listino si chiama «kebab» */ var iw = words(ing); return keep.some(function(k){ var kws0 = words(k); if(kws0.length > 1) return kws0.every(function(kw){ return iw.some(function(w){ return w.length >= 3 && (kw === w || kw.indexOf(w) === 0 || (w.indexOf(kw) === 0 && kw.length >= 4)); }); }); return iw.some(function(w){ return w.length >= 3 && words(k).some(function(kw){ return kw === w || kw.indexOf(w) === 0 || w.indexOf(kw) === 0 && kw.length >= 4; }); }); }); };
        it2.add = it2.add.filter(function(a){ return /^(?:poca|doppia|carne ben|tostato|tagliat)/i.test(a) || !hit(a); });
        base.forEach(function(b){ if(hit(b) || (__keepSauces && /salsa|maionese|ketchup|yogurt/i.test(ingNorm(b))) || (isMenu && comps.test(ingNorm(b)))) return; if(it2.rem.indexOf(b) < 0) it2.rem.push(b); }); if(hp) hp.add = it2.add;
      });
      /* extra rapidi sul kebab detti di seguito (patatine, maionese, ketchup, poco piccante) */
      var rxQ = /\b(patatin[ei]|patatine|maionese|ketchup|poco\s+piccante)\b/gi, qm;
      while((qm = rxQ.exec(tx)) !== null){
        var itq = owner(qm.index); if(!itq || itq.half || !bpIsKebabName(itq.p.name)) continue;
        var qn = /^patat/i.test(qm[1]) ? "Patatine" : /^maion/i.test(qm[1]) ? "Maionese" : /^ketc/i.test(qm[1]) ? "Ketchup" : "Poco piccante";
        if(!itq.add.some(function(a){ return a.toLowerCase() === qn.toLowerCase(); })) itq.add.push(qn);
      }
      /* "più/extra/aggiungi A, B e C": ingredienti noti nominati esattamente */
      var rxP = /\b(?:pi[uù]|extra|aggiungi|aggiunta\s+di)\s+([^.;]+)/gi, pm;
      while((pm = rxP.exec(tx)) !== null){
        var it3 = owner(pm.index);
        pm[1].split(/\s*,\s*|\s+e\s+|\s+ed\s+/i).forEach(function(term){
          var tn = words(term).join(" "); if(!tn) return;
          var cn = known.filter(function(k){ return words(k).join(" ") === tn; })[0];
          if(!cn){ try{ var pr = getActiveMenu().filter(function(p){ return /salse|fritti|snack/i.test(p.category || "") && words(p.name).join(" ") === tn; })[0]; if(pr) cn = pr.name.charAt(0).toUpperCase() + pr.name.slice(1).toLowerCase(); }catch(_e){} }
          if(cn && !it3.add.some(function(a){ return words(a).join(" ") === tn; })) it3.add.push(cn);
        });
      }
      /* b38.190: «più patatine» aggiungeva sia «Patatine» sia «Patatine fritte»: ne resta una */
      items.forEach(function(it){ if(it && it.add && it.add.some(function(a){ return /^patatine$/i.test(a); })) it.add = it.add.filter(function(a){ return !/^patatine fritte$/i.test(a); }); });
    }catch(e){ try{ bpWarn(e); }catch(_){} }
    return items;
  });
  else console.error('[bp] bpAddArParseLayer mancante: note cottura / solo / extra kebab / piu non attivi');
  /* in un Menu le patatine/bibita sono già incluse: non si pagano due volte */
  var __ssc = ssCartAdd;
  ssCartAdd = function(p, size, qty, rem, add, menu){
    var r = __ssc.apply(this, arguments);
    try{
      if(p && /^men[uù]/i.test(String(p.category || "") + " " + String(p.name || ""))){
        var base = ingUnique(parseIngredients(p.description || "")).map(function(b){ return words(b).join(" "); });
        cart.forEach(function(e){ if(e.menu_id !== p.id || !e.addedIngs) return;
          var ex = 0; e.addedIngs.forEach(function(a){ if(base.indexOf(words(a).join(" ")) < 0) ex += Number(ingPrice(a) || 0); });
          ex = Math.round(ex * 100) / 100; e.extraPrice = ex; e.price = Math.round((Number(e.basePrice || 0) + ex) * 100) / 100; });
      }
    }catch(e){ try{ bpWarn(e); }catch(_){} }
    return r;
  };

  if(typeof bpAddExtractCustomerLayer === 'function') bpAddExtractCustomerLayer(20, function(raw, next){
    var t = String(raw == null ? "" : raw);
    /* telefono a gruppi qualsiasi ("3000 000 000"): lo unisco prima del parser base */
    var tPh = t.replace(/(?:\+?39[\s.\-]*)?\b3\d{2,3}(?:[\s.\-]\d{2,4}){1,3}\b/g, function(m){ var d = m.replace(/\D/g, ""); if(d.slice(0,2) === "39" && d.length > 10) d = d.slice(2); return (d.length >= 9 && d.length <= 10 && d[0] === "3") ? d : m; });
    var res = next(tPh);
    try{
      var plat = platOf(t), pay = g("payment"), notes = g("notes");
      var cash = /\b(?:contanti|cash)\b/i.test(t), card = /\b(?:carta|bancomat|pos|elettronico)\b/i.test(t);
      /* pagamento */
      if(pay){
        if(plat && !cash && !card) pay.value = "Altro";
        else if(!cash && !card && /\bda\s+pagare\b|\ba\s+credito\b/i.test(t)) pay.value = "Da pagare";
        try{ onPaymentMethodChange(); }catch(_e){}
      }
      /* PAGATO (non per le app: il metodo "App Delivery" dice già che è pagato) */
      /* b38.31: «non pagato», «non ancora pagata», «non è stato pagato»… NON segnano PAGATO */
      var tp = t.replace(/\b(?:non|mai)(?:[\s'’]+(?:è|e|ha|hanno|ho|abbiamo|stat[oaie]|ancora|già|gia|mai|sono|viene|risulta|lo|la|l|del|tutto))*[\s'’]+(?:pre)?pagat[oaie](?![a-z])/gi, " ");
      var paid = /\bpagat[oa]\b/i.test(tp) || (!plat && /\bprepagat[oa]\b/i.test(tp));
      if(notes){
        var cur = String(notes.value || "");
        /* note cottura: tutte, non solo la prima */
        var cook = t.match(/\b(?:non\s+tagliat[ae]|ben\s+cott[ae]|tagliat[ae])\b/gi) || [];
        if(cook.length){
          var seen = {}, parts = [];
          cook.forEach(function(c){ var k = c.toLowerCase().replace(/\s+/g, " "); if(!seen[k]){ seen[k] = 1; parts.push("🔥 " + k); } });
          cur = cur.replace(/🔥[^·]*/g, "").replace(/(^|\s)·\s*(?=·|$)/g, "$1").replace(/^[\s·]+|[\s·]+$/g, "");
          cur = (cur ? cur + " · " : "") + parts.join(" · ");
        }
        if(plat && cur.indexOf(plat) < 0) cur = (cur ? cur + " · " : "") + "📲 " + plat;
        if(paid && cur.indexOf("PAGATO") < 0) cur = (cur ? cur + " " : "") + PAID_TAG;
        notes.value = cur;
      }
      /* civico con lettera ("12/F"): il parser base tiene solo il numero */
      var ad = g("address");
      if(ad && ad.value){
        var am = t.match(/\b((?:via|viale|piazza|piazzale|corso|largo|vicolo|strada)\s+(?:[A-Za-zÀ-ùà-ù'’.]+\s+){0,4}?\d{1,4})\s*\/\s*([A-Za-z])\b/i);
        if(!am && /\d$/.test(ad.value)){ var sm = t.match(/\b((?:via|viale|piazza|piazzale|corso|largo|vicolo|strada)\s+(?:[A-Za-zÀ-ùà-ù'’.]+\s+){0,4}?\d{1,4})\s+([A-DF-Hb-df-h]|E)\b(?!['’]?\s*[a-zà-ù])/i) || t.match(/\b((?:via|viale|piazza|piazzale|corso|largo|vicolo|strada)\s+(?:[A-Za-zÀ-ùà-ù'’.]+\s+){0,4}?\d{1,4})\s+([A-DF-Hb-df-h]|E)\b(?=\s+(?:a|al|alla|da|per|alle|ore|tel|telefono|citofono|interno|int|scala|piano)\b)/i); if(sm){ ad.value = sm[1].replace(/^./, function(c){ return c.toUpperCase(); }) + " " + sm[2].toUpperCase(); } }
        if(am && ad.value.indexOf("/") < 0){ var base = am[1].replace(/^./, function(c){ return c.toUpperCase(); }); ad.value = base + "/" + am[2].toUpperCase(); }
      }
      /* nome in fondo alla frase ("... per le 7 Amicasto") */
      var cuI = g("customer");
      if(cuI && !String(cuI.value || "").trim()){
        var STOPN = /^(?:via|viale|piazza|corso|per|le|alle|ore|con|senza|una|uno|due|tre|tavolo|asporto|consegna|contanti|carta|pagato|totale|sconto|telefono|numero|grazie|ciao|subito|domicilio|ritiro|cliente|nome|glovo|deliveroo|pos|app)$/i;
        var nmT = null, mm = t.match(/(?:\d{1,2}(?:[:.]\d{2})?|\d{4,})\s*[,.]?\s+([A-ZÀ-Ù][a-zà-ù'’]{2,})\s*[.!]?\s*$/) || t.match(/\bper\s+le\s+\w+(?:[:.]\d{2})?\s+([A-Za-zÀ-ùà-ù'’]{3,})\s*[.!]?\s*$/i);
        var el2 = t.match(/\bper\s+(?:il\s+|la\s+)?([ldsm])['’]\s*([A-Za-zÀ-ùà-ù]{2,})\b/i);
        if(!mm && el2 && !/^(?:una|uno|ora|orario|otto|undici|dodici|ordine|asporto|unica|domicilio|amico|amica|cliente|clienti)$/i.test(el2[2])){ mm = [el2[0], el2[1] + el2[2]]; }
        if(!mm) mm = t.match(/\bclient[ei]\s+([A-Za-zÀ-ùà-ù'’]{3,})\b/i);
        /* b38.3: "... via X 12 F a Nicastro" = nome in fondo dopo il civico (non se è un paese della zona) */
        if(!mm){ var am3 = t.match(/\d[A-Za-z]?\s+(?:[A-Za-z]\s+)?(?:a|per)\s+(?:nome\s+(?:di\s+)?)?([A-ZÀ-Ù][a-zà-ù'’]{2,})\s*[.!]?\s*$/); if(am3 && !((window.BP_OUTER_RE && window.BP_OUTER_RE.test(am3[1])) || (window.BP_LOCAL_RE && window.BP_LOCAL_RE.test(am3[1])))) mm = am3; }
        /* b38.7: nome (anche minuscolo) subito dopo il civico: "via Perosi 15 ghiglietti per le 8" / "per le otto ghiglietti via Perosi 15" */
        if(!mm){
          var am4 = t.match(/\b(?:via|viale|piazza|piazzale|corso|largo|vicolo|strada)\s+(?:[A-Za-zÀ-ù'’.]+\s+){1,4}?\d{1,4}[A-Za-z]?\s*,?\s+([A-Za-zÀ-ù'’]{4,})(?=\s+(?:per\s+le|per\s+l['’]|alle|ore)\b|\s*[.!]?\s*$)/i)
                 || t.match(/\bper\s+le\s+\w+(?:[:.]\d{2})?\s+([A-Za-zÀ-ù'’]{4,})\s+(?=(?:via|viale|piazza|piazzale|corso|largo|vicolo|strada)\b)/i);
          if(am4 && !/^(?:interno|scala|piano|citofono|campanello|lodi|vecchio|tavolo|consegna|ritiro|domicilio|grazie|subito|prima|possibile|stasera|domani|oggi|adesso|pizza|pizze|margherit\w*|maxi|normale|baby|menu|menù|contanti|carta|bancomat|pagato|pagata)$/i.test(am4[1]) && !((window.BP_OUTER_RE && window.BP_OUTER_RE.test(am4[1])) || (window.BP_LOCAL_RE && window.BP_LOCAL_RE.test(am4[1])))) mm = am4;
        }
        if(!mm) mm = t.match(/\bper\s+([A-ZÀ-Ù][a-zà-ù'’]{2,})\b(?=\s*,?\s*(?:alle|per\s+le|ore|via|viale|piazza|corso|numero|telefono|tel\b|\d|[.,]|$))/);
        if(mm) nmT = mm[1];
        if(nmT && !STOPN.test(nmT)){
          var inMenu = false; try{ inMenu = getActiveMenu().some(function(p){ return words(p.name).indexOf(words(nmT)[0]) >= 0; }); }catch(_e){}
          if(!inMenu) cuI.value = nmT.charAt(0).toUpperCase() + (nmT.slice(1) === nmT.slice(1).toUpperCase() ? nmT.slice(1).toLowerCase() : nmT.slice(1));
        }
      }
      /* nome cliente: sempre in latino */
      if(g("customer") && /[\u0600-\u06FF]/.test(g("customer").value)) g("customer").value = ar2lat(g("customer").value);
      /* etichetta piattaforma sul nome cliente */
      if(plat && g("customer")){
        var nm = String(g("customer").value || "").replace(/\s*\((?:Deliveroo|Glovo|Just Eat)\)\s*$/i, "").trim();
        g("customer").value = (nm ? nm + " " : "") + "(" + plat + ")";
      }
    }catch(e){ try{ bpWarn(e); }catch(_){} }
    return res;
  });
  else console.error('[bp] bpAddExtractCustomerLayer mancante: pagamento/PAGATO/note/civico/nome in fondo (v97-fix3) non attivo');
  /* totale detto per le piattaforme: la differenza col listino diventa "Differenza <piattaforma>" (o sconto se è più basso) */
  if(typeof bpAddSpokenLayer === 'function') bpAddSpokenLayer(50, function(t, isAuto, next){
    var r = next(t, isAuto);
    try{
      var tx = String(t || ""), plat = platOf(tx), m = tx.match(/\btotale\s+(?:di\s+|è\s+)?(\d+(?:[.,]\d{1,2})?)/i);
      /* sconto (applicato a carrello pieno: renderCart lo azzera se il carrello è vuoto): vale l'ultimo detto */
      var dm, lastD = null, rxD = /\bsconto\s+(?:di\s+|da\s+)?(\d+(?:[.,]\d+)?)(?!\s*(?:%|per\s*cento))/gi;
      while((dm = rxD.exec(tx)) !== null) lastD = dm[1];
      if(r && lastD !== null && num(lastD) > 0 && g("discountAmountInput") && !(plat && m)){
        g("discountAmountInput").value = String(num(lastD));
        if(g("discountReasonInput") && !g("discountReasonInput").value) g("discountReasonInput").value = "Sconto";
        fire(g("discountAmountInput")); try{ renderCart(); }catch(_e){}
      }
      if(r && plat && m && g("extraAmountInput")){
        var tot = num(m[1]), ex = g("extraAmountInput"), dd = g("discountAmountInput");
        ex.value = ""; if(dd) dd.value = "";
        var base = getGrandTotal(), diff = Math.round((tot - base) * 100) / 100;
        if(diff > 0.004){ ex.value = String(diff); if(g("extraReasonInput")) g("extraReasonInput").value = "Differenza " + plat; fire(ex); }
        else if(diff < -0.004 && dd){ dd.value = String(Math.abs(diff)); if(g("discountReasonInput")) g("discountReasonInput").value = "Allineato a " + plat; fire(dd); }
        try{ renderCart(); }catch(_e){}
      }
    }catch(e){ try{ bpWarn(e); }catch(_){} }
    return r;
  });
  else console.error('[bp] bpAddSpokenLayer mancante: sconto/totale piattaforma (voce) non attivi');
})();
