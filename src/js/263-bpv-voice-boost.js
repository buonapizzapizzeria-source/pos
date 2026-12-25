
/* bpv-voice-boost: upgrade incrementale del lettore vocale (it-IT)
   1) Tavolo / Ritiro al banco (numeri parlati -> cifre, nome cliente dopo "al banco")
   2) normalizzazione italiana leggera (accenti, doppie) + aggancio al nome ufficiale del menu
   3) punteggio delle 5 alternative del riconoscimento (usato da pickAlts)
   4) mappa di auto-correzione persistente in localStorage (impara dalle modifiche manuali alla trascrizione)
   Nessuna libreria esterna; tutto sopra le funzioni esistenti (wrapper), niente riscritture. */
(function(){
  if(window.__bpvBoost) return; window.__bpvBoost = 1;
  var CORR_KEY = 'bp_voice_corr_v1';
  var S = {machine: '', dirty: false};

  function g(id){ return document.getElementById(id); }
  function warn(e){ try{ bpWarn(e); }catch(_){ try{ console.warn('[bpv]', e); }catch(__){} } }
  function fire(el, name){ try{ el.dispatchEvent(new Event(name, {bubbles: true})); }catch(_){} }
  function notify(msg, isErr){
    try{ if(typeof setVoiceMsg === 'function'){ setVoiceMsg(msg, isErr ? 'error' : 'success'); return; } }catch(e){}
    try{ if(typeof ssToast === 'function') ssToast(msg, !!isErr); }catch(e){}
  }

  /* ---------- normalizzazione italiana leggera ---------- */
  function key(s){
    s = String(s == null ? '' : s).toLowerCase();
    try{ s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }catch(e){}
    return s.replace(/[’'`´]/g, ' ').replace(/[^a-z0-9\u0600-\u06ff\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function ck(s){ return key(s).replace(/([a-z])\1+/g, '$1'); } /* tollera le doppie: margherita = margerita = margheritta */
  function lev(a, b, max){
    if(a === b) return 0;
    var m = a.length, n = b.length;
    if(Math.abs(m - n) > max) return max + 1;
    var prev = [], cur, i, j, best;
    for(j = 0; j <= n; j++) prev[j] = j;
    for(i = 1; i <= m; i++){
      cur = [i]; best = i;
      for(j = 1; j <= n; j++){
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1));
        if(cur[j] < best) best = cur[j];
      }
      if(best > max) return max + 1;
      prev = cur;
    }
    return prev[n];
  }
  var WORD_CH = 'A-Za-z\u00C0-\u00FF0-9\u0600-\u06FF';
  var EDGE = new RegExp('^([^' + WORD_CH + ']*)([\\s\\S]*?)([^' + WORD_CH + ']*)$');
  function tokenize(text){
    var toks = [], re = /(\S+)(\s*)/g, m, e;
    text = String(text == null ? '' : text);
    toks.lead0 = (text.match(/^\s*/) || [''])[0];
    while((m = re.exec(text))){ e = EDGE.exec(m[1]); toks.push({lead: e[1], core: e[2], trail: e[3], sp: m[2], k: ck(e[2])}); }
    return toks;
  }
  function joinToks(out, toks){ return (toks.lead0 || '') + out.join(''); }

  /* ---------- numeri parlati -> cifre ---------- */
  var NUMW = (function(){
    var o = {zero: 0, uno: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10, undici: 11, dodici: 12, tredici: 13, quattordici: 14, quindici: 15, sedici: 16, diciassette: 17, diciotto: 18, diciannove: 19, venti: 20, trenta: 30, quaranta: 40, cinquanta: 50, sessanta: 60, settanta: 70, ottanta: 80, novanta: 90};
    var tens = {venti: 20, trenta: 30, quaranta: 40, cinquanta: 50, sessanta: 60, settanta: 70, ottanta: 80, novanta: 90}, units = {uno: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9};
    Object.keys(tens).forEach(function(t){ var stem = t.slice(0, -1); Object.keys(units).forEach(function(u){ o[t + u] = tens[t] + units[u]; o[stem + u] = tens[t] + units[u]; }); }); /* ventidue, ventuno, ventotto... */
    return o;
  })();
  /* "una" resta fuori di proposito: "tavolo, una margherita" non e' il tavolo 1 */
  function numTok(w){
    var k = key(w), n;
    if(/^\d{1,2}$/.test(k)){ n = parseInt(k, 10); return n >= 1 ? n : null; }
    if(Object.prototype.hasOwnProperty.call(NUMW, k)){ n = NUMW[k]; return n >= 1 ? n : null; }
    return null;
  }

  /* ---------- indice del menu (prodotti + ingredienti) ---------- */
  var IDX = {sig: '', ents: [], vocab: {}};
  function buildIndex(){
    var menu = [], ing = [];
    try{ menu = getActiveMenu() || []; }catch(e){}
    try{ ing = getAllKnownIngredients() || []; }catch(e){}
    var sig = menu.length + ':' + ing.length + ':' + (menu[0] && menu[0].name) + ':' + (menu[menu.length - 1] && menu[menu.length - 1].name);
    if(IDX.sig === sig && IDX.ents.length) return IDX;
    var ents = [], vocab = {}, seen = {};
    function addEnt(official, kind){
      var name = String(official == null ? '' : official).trim(); if(!name) return;
      var k = ck(name).replace(/ /g, ''); if(k.length < 5) return; /* troppo corto = troppo rischioso */
      var id = kind + '|' + k; if(seen[id]) return; seen[id] = 1;
      ents.push({k: k, off: name, kind: kind, w: key(name).split(' ').length});
    }
    function addVocab(s){ key(s).split(' ').forEach(function(w){ if(w.length > 2) vocab[ck(w)] = 1; }); }
    menu.forEach(function(p){
      var nm = String(p && p.name || '').trim(); if(!nm) return;
      addEnt(nm, 'p');
      var s2 = nm.replace(/^(pizza|panino|piadina|calzone)\s+/i, '').trim(); if(s2 !== nm) addEnt(s2, 'p');
      addVocab(nm);
    });
    ing.forEach(function(x){ addEnt(x, 'i'); addVocab(x); });
    IDX = {sig: sig, ents: ents, vocab: vocab};
    return IDX;
  }

  /* ---------- aggancio al nome ufficiale (accenti, doppie, errori fonetici lievi) ---------- */
  var PROTECT = {};
  ('senza piu extra con per tra fra alle ore mezza mezzo quarto uno una due tre quattro cinque sei sette otto nove dieci maxi baby normale famiglia grande piccola pizza pizze panino panini piadina piadine contanti carta bancomat telefono numero consegna domicilio asporto ritiro tavolo banco cliente nome via viale piazza corso largo vicolo strada').split(' ').forEach(function(w){ PROTECT[ck(w)] = 1; });
  var CTX = {via: 1, viale: 1, piazza: 1, piazzale: 1, corso: 1, vicolo: 1, largo: 1, strada: 1, nome: 1, cliente: 1, chiamo: 1, sono: 1, signor: 1, signora: 1};

  function matchWindow(win, idx){
    /* ritorna {off, exact, kind, d} oppure null */
    if(win.some(function(x){ return !x.k; })) return null;
    var cand = win.map(function(x){ return x.k; }).join('').replace(/ /g, '');
    if(cand.length < 5) return null;
    if(win.length === 1 && PROTECT[win[0].k]) return null;
    var i, e;
    for(i = 0; i < idx.ents.length; i++){ e = idx.ents[i]; if(e.k === cand) return {off: e.off, exact: true, kind: e.kind, d: 0}; }
    var lim = cand.length >= 10 ? 2 : (cand.length >= 6 ? 1 : 0);
    if(!lim) return null;
    if(win.length === 1 && idx.vocab[win[0].k]) return null; /* e' gia' una parola valida del menu */
    if(win.some(function(x){ return x.k.length < 3 || PROTECT[x.k]; })) return null; /* mai inghiottire "e", "con", "senza"... in un aggancio approssimativo */
    var best = null, bd = 99, tie = false, d;
    for(i = 0; i < idx.ents.length; i++){
      e = idx.ents[i];
      if(e.w !== win.length || e.k.charAt(0) !== cand.charAt(0) || Math.abs(e.k.length - cand.length) > lim) continue;
      d = lev(e.k, cand, lim);
      if(d <= lim){
        if(d < bd){ best = e; bd = d; tie = false; }
        else if(d === bd && e.off !== best.off) tie = true;
      }
    }
    return (best && !tie) ? {off: best.off, exact: false, kind: best.kind, d: bd} : null;
  }
  function snap(text){
    var idx = buildIndex(), src = String(text == null ? '' : text);
    if(!idx.ents.length || !src) return src;
    var toks = tokenize(src), out = [], i = 0, ctx = 0, n, hit, win, lit;
    while(i < toks.length){
      var t0 = toks[i];
      if(CTX[key(t0.core)]){ out.push(t0.lead + t0.core + t0.trail + t0.sp); ctx = 2; i++; continue; }
      if(ctx > 0){ ctx--; out.push(t0.lead + t0.core + t0.trail + t0.sp); i++; continue; }
      hit = null;
      for(n = Math.min(4, toks.length - i); n >= 1 && !hit; n--){
        win = toks.slice(i, i + n);
        var m = matchWindow(win, idx);
        if(m){ hit = {n: n, m: m}; }
      }
      if(hit){
        win = toks.slice(i, i + hit.n); lit = win.map(function(x){ return x.core; }).join(' ');
        if(lit.toLowerCase() === hit.m.off.toLowerCase()){ win.forEach(function(x){ out.push(x.lead + x.core + x.trail + x.sp); }); }
        else{ out.push(win[0].lead + hit.m.off + win[win.length - 1].trail + win[win.length - 1].sp); }
        i += hit.n; continue;
      }
      out.push(t0.lead + t0.core + t0.trail + t0.sp); i++;
    }
    return joinToks(out, toks);
  }

  /* ---------- tavolo / ritiro al banco ---------- */
  var NAMESTOP = {};
  ('il la lo le i gli un una uno dei delle degli del della di da a al alla alle ai con senza per tra fra su in e ed o ma poi anche ancora vorrei voglio vuole prendo prendiamo dammi darmi metti mettimi ordino ordine ordina ordinare grazie prego ok okay allora buongiorno buonasera salve ciao scusi subito presto adesso ora oggi stasera domani mezzogiorno mezza mezzo quarto ore minuti minuto pizza pizze panino panini piadina piadine kebab calzone calzoni menu maxi baby famiglia grande piccola normale extra piu patatine birra birre coca cola acqua fanta sprite bibita bibite lattina carta contanti bancomat pos pago pagato paga telefono tel numero cliente nome via viale piazza corso asporto sporto ritiro tavolo banco consegna domicilio sono signor signora sig').split(' ').forEach(function(w){ NAMESTOP[w] = 1; });
  function cap(w){ return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); }
  function nameOk(w){
    var k = key(w); if(!k || k.length < 2) return false;
    if(NAMESTOP[k] || numTok(k) !== null || /^\d+$/.test(k)) return false;
    try{ if(typeof BP_ORDER_STOP !== 'undefined' && BP_ORDER_STOP[k]) return false; }catch(e){}
    if(buildIndex().vocab[ck(k)]) return false; /* e' un prodotto/ingrediente, non un nome */
    return true;
  }
  var TAV = /\b(?:al\s+)?(?:tavol[oa]|tabol[oa])\b(?:\s+(?:numero|nr|num|n)\.?[°º]?(?=[\s\d]))?(?:\s*(\d{1,2})\b|\s+([A-Za-z\u00C0-\u00FF]+)\b)?/i;
  var BN = /\b(?:(?:cliente|ritiro)\s+)*(?:al|el)\s+banc[oa]\b|\britiro\b|\b(?:(?:da|per)\s+)?a?sporto\b/i;
  var CONS = /\b(?:consegna|domicilio|portare|portate|mandare|a\s+casa)\b/i;
  var NAMERX = /^(\s*[,:]?\s*(?:(?:per|a\s+nome\s+di|a\s+nome|di|da|sono|signor[ae]?|sig\.?)\s+)?([A-Za-z\u00C0-\u00FF'’]{2,}))(?:\s+([A-Za-z\u00C0-\u00FF'’]{2,}))?/i;
  function squeeze(s){ return s.replace(/\s{2,}/g, ' ').trim(); }
  /* b38.7: dizionario italiano (pronomi + coniugazioni) per tavolo / consegna / ritiro e pagamento */
  var QQ = '(?:qui|qua|kui|cui|kwi|qwi|cu[ií]|kuì|kwì)', PRN = '(?:io|tu|lui|lei|noi|voi|loro)';
  var TAVPH = new RegExp('\\b(?:(?:' + PRN + '\\s+)?(?:(?:me|te|ce|ve|se|mi|ti|ci|vi|si)\\s+)?(?:l[oaie]\\s+)?(?:mangi(?:o|a|amo|ate|ano|are)?|mangiarl[oaie]|consum(?:o|a|iamo|ate|ano|are))\\s+(?:' + PRN + '\\s+)?' + QQ
    + '|(?:mi|si|ci|vi)\\s+sied(?:o|e|iamo|ete|ono)\\s+' + QQ + '|sed(?:iamo|ete)\\s+' + QQ + '|sedut[ieoa]\\s+' + QQ
    + '|(?:rest(?:o|a|iamo|ate|ano)|st(?:o|a|iamo|ate|anno))\\s+' + QQ
    + '|(?:per|da\\s+mangiare)\\s+' + QQ + '|' + QQ + '(?=\\s*[.!]?\\s*$)' /* b38.9: «una margherita qui», «per qui», «da mangiare qui» */
    + ')(?![a-zà-ù])', 'i');
  var RIT = new RegExp('\\b(?:(?:pass(?:o|a|iamo|ate|ano)|veng(?:o|ono)|viene|veniamo|venite|arriv(?:o|a|iamo|ate|ano))\\s+(?:' + PRN + '\\b|a\\s+(?:prender|ritirar|pigliar)\\w*|dopo\\b|pi[uù]\\s+tardi\\b)'
    + '|(?:l[oaie]\\s+)?prend(?:o|e|iamo|ete|ono)\\s+' + PRN + '\\b'
    + '|(?:l[oaie]\\s+)?ritir(?:o|ò|a|iamo|ate|ano|are)(?![a-zà-ù])(?:\\s+' + PRN + '\\b)?|da\\s+ritirare\\b'
    + '|(?:da\\s+)?(?:l[oaie]\\s+)?port(?:o|a|iamo|ate|ano|are)\\s+via(?=\\s*(?:$|[,.;!?]|' + PRN + '\\b|alle\\b|per\\b|e\\b|tra\\b|fra\\b|dopo\\b|subito\\b))'
    + '|al\\s+bancone\\b)', 'i');
  var CONSPH = /\b(?:consegn(?:a|o|iamo|ate|ano|are)\b(?!\s+al\s+banco)(?:\s+a\s+(?:casa|domicilio)\b)?|da\s+consegnare\b|(?:(?:me|ce|te)\s+)?(?:l[oaie]\s+)?(?:port(?:o|a|i|iamo|ate|ano|are)|mand(?:o|a|i|iamo|ate|ano|are))\s+(?:(?:voi|lei|lui|loro)\s+)?a\s+casa\b(?:\s+(?:mia|nostra|loro|sua|tua)\b)?|(?:me|ce|te)\s+(?:l[oaie]\s+)?(?:portate|portiamo|porta|portano|mandate|manda|mandano)\b(?:\s+voi\b)?|l[oaie]\s+(?:portate|mandate)\s+voi\b|a\s+domicilio\b|porta\s+a\s+porta\b|(?:via\s+)?casa\s+per\s+casa\b|a\s+casa\s+(?:mia|nostra|loro|sua|tua)\b)/i;
  var PAYAPP = /\b(?:(?:pag\w*\s+)?con\s+l['’]\s*app\b|app\b|online\b|(?:(?:ho|ha|abbiamo|hanno|avete)\s+)?gi[aà]\s+pagat[oaie]\b)/i;
  var PAYCARD = /\b(?:(?:pag(?:o|a|hiamo|ate|ano|are)\s+)?(?:con\s+(?:il\s+|la\s+|col\s+)?|col\s+|in\s+)?(?:carta|bancomat|pos)\b)/i;
  var PAYCASH = /\b(?:(?:pag(?:o|a|hiamo|ate|ano|are)\s+)?(?:in\s+)?(?:contanti|cash)\b|(?:pag(?:o|a|hiamo|ate|ano|are)\s+)?alla\s+consegna\b)/i;
  function payOf(t){ t = String(t || ''); return PAYAPP.test(t) ? 'Altro' : (PAYCARD.test(t) ? 'Carta' : (PAYCASH.test(t) ? 'Contanti' : '')); }
  function stripAll(t, re){ var f = re.flags.indexOf('g') >= 0 ? re.flags : re.flags + 'g'; return t.replace(new RegExp(re.source, f), ' '); }
  /* toglie dal testo dei prodotti tutto quello che NON è un prodotto: tavolo/consegna/ritiro, pagamento, interno/scala/piano/citofono, nome dopo il civico */
  function stripNonItem(t){
    var x = String(t == null ? '' : t);
    try{
      x = stripAll(x, TAVPH); x = stripAll(x, RIT); x = stripAll(x, CONSPH); x = stripAll(x, PAYAPP); x = stripAll(x, PAYCARD); x = stripAll(x, PAYCASH);
      x = x.replace(/\b(?:interno|int\.|scala|piano)\s+[A-Za-z0-9]{1,4}\b/gi, ' ').replace(/\b(?:citofono|campanello)\s+[A-Za-zÀ-ù'’]{2,}\b/gi, ' ');
      x = x.replace(/(\b(?:via|viale|piazza|piazzale|corso|largo|vicolo|strada)\s+(?:[A-Za-zÀ-ù'’.]+\s+){1,4}?\d{1,4}[A-Za-z]?)\s*,?\s+[A-Za-zÀ-ù'’]{4,}(?=\s+(?:per\s+le|per\s+l['’]|alle|ore)\b|\s*[.!]?\s*$)/gi, '$1');
      x = x.replace(/(\bper\s+le\s+\w+(?:[:.]\d{2})?)\s+[A-Za-zÀ-ù'’]{4,}(?=\s+(?:via|viale|piazza|piazzale|corso|largo|vicolo|strada)\b)/gi, '$1');
    }catch(e){ warn(e); }
    return squeeze(x);
  }

  function extractRoute(text){
    var t = String(text == null ? '' : text), out = {type: '', table: '', name: '', banco: false, cleaned: t}, m, n;
    if((m = TAV.exec(t))){
      n = m[1] ? numTok(m[1]) : (m[2] ? numTok(m[2]) : null);
      out.type = 'Tavolo';
      if(n){ out.table = String(n); out.cleaned = squeeze(t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length)); }
      else out.cleaned = squeeze(t.replace(/\b(?:al\s+)?(?:tavol[oa]|tabol[oa])\b/i, ' '));
      return out;
    }
    if((m = BN.exec(t))){
      var strong = /banc/i.test(m[0]);
      if(!strong && CONS.test(t)) return out; /* "a domicilio ... ritiro": decidono i livelli esistenti */
      out.type = 'Asporto'; out.banco = strong;
      var end = m.index + m[0].length, tm = NAMERX.exec(t.slice(end)), used = 0;
      if(tm && nameOk(tm[2])){
        var ok2 = tm[3] && nameOk(tm[3]);
        out.name = cap(tm[2]) + (ok2 ? ' ' + cap(tm[3]) : '');
        used = ok2 ? tm[0].length : tm[1].length;
      }
      out.cleaned = squeeze(t.slice(0, m.index) + ' ' + t.slice(end + used));
      return out;
    }
    /* b38.7: frasi del dizionario (dopo "tavolo N" e "al banco", che restano più forti) */
    if((m = TAVPH.exec(t))){ out.type = 'Tavolo'; out.strong = true; out.cleaned = squeeze(stripAll(t, TAVPH)); return out; }
    if((m = RIT.exec(t))){
      if(CONSPH.test(t)) return out; /* "ritiro" + "a casa": decidono i livelli esistenti */
      out.type = 'Asporto'; out.banco = /bancone/i.test(m[0]); out.cleaned = squeeze(stripAll(t, RIT)); return out;
    }
    if((m = CONSPH.exec(t))){ out.type = 'Consegna'; out.cleaned = squeeze(stripAll(t, CONSPH)); return out; }
    return out;
  }
  var FILLER = {}; ('per il la lo le un una uno ok okay grazie prego allora ecco vorrei voglio prenotare prenoto siamo e ed di da a al alla cliente nome signor signora sig ritiro banco asporto tavolo numero n nr').split(' ').forEach(function(w){ FILLER[w] = 1; });
  function isRouteOnly(cleaned){
    var tk = key(cleaned).split(' ').filter(Boolean);
    return tk.every(function(w){ return !!FILLER[w]; });
  }

  function applyRoute(r){
    if(!r || !r.type) return false;
    var ty = g('type'); if(!ty) return false;
    var tn = g('tableNo');
    if(r.type === 'Tavolo'){
      ty.value = 'Tavolo'; try{ toggleAddress(); }catch(e){ warn(e); } fire(ty, 'change');
      var ad = g('address'); if(ad) ad.value = '';
      if(tn && r.table){ tn.value = String(r.table); fire(tn, 'input'); fire(tn, 'change'); } /* i listener esistenti ridisegnano la mappa tavoli */
      var why = null;
      try{ why = (window.OpsEngine && OpsEngine._t && OpsEngine._t.saveBlockReason) ? OpsEngine._t.saveBlockReason() : null; }catch(e){ warn(e); }
      if(why) notify(why, true);
      else notify(r.table ? '🍽️ Tavolo ' + r.table + ' selezionato' : '🍽️ Tavolo: dì o scegli il numero', false);
      return true;
    }
    if(r.type === 'Consegna'){ /* b38.7 */
      ty.value = 'Consegna'; try{ toggleAddress(); }catch(e){ warn(e); } fire(ty, 'change');
      if(tn && tn.value){ tn.value = ''; fire(tn, 'input'); }
      notify('🛵 Consegna a domicilio', false);
      return true;
    }
    ty.value = 'Asporto'; try{ toggleAddress(); }catch(e){ warn(e); } fire(ty, 'change');
    if(tn && tn.value){ tn.value = ''; fire(tn, 'input'); }
    var cu = g('customer');
    if(r.name && cu){ cu.value = r.name; try{ checkAndShowLastOrderBanner(); }catch(e){} }
    notify('🛍️ Ritiro' + (r.banco ? ' al banco' : '') + (r.name ? ' · 👤 ' + r.name : ''), false);
    return true;
  }

  /* ---------- punteggio delle alternative (usato da pickAlts) ---------- */
  function altBonus(text){
    var score = 0;
    try{
      var r = extractRoute(text);
      if(r.type === 'Tavolo') score += r.table ? 3 : 1;
      else if(r.type === 'Asporto') score += (r.banco ? 3 : 1.5) + (r.name ? 1 : 0);
      var idx = buildIndex(), toks = tokenize(r.type ? r.cleaned : text), i = 0, n, win, m;
      while(i < toks.length){
        var hit = null;
        for(n = Math.min(4, toks.length - i); n >= 1 && !hit; n--){
          win = toks.slice(i, i + n); m = matchWindow(win, idx);
          if(m) hit = {n: n, m: m};
        }
        if(hit){ score += hit.m.kind === 'p' ? (hit.m.exact ? 3 : 1.2) : (hit.m.exact ? 1 : 0.4); i += hit.n; } else i++;
      }
    }catch(e){ warn(e); }
    return score;
  }

  /* ---------- correzioni persistenti (localStorage) ---------- */
  function corrLoad(){ try{ var o = JSON.parse(localStorage.getItem(CORR_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
  function corrSave(o){
    try{
      var ks = Object.keys(o);
      if(ks.length > 300){ ks.sort(function(a, b){ return (o[a].t || 0) - (o[b].t || 0); }).slice(0, ks.length - 300).forEach(function(k){ delete o[k]; }); }
      localStorage.setItem(CORR_KEY, JSON.stringify(o));
    }catch(e){ warn(e); }
  }
  function corrApply(text){
    var src = String(text == null ? '' : text), map = corrLoad(), ks = Object.keys(map);
    if(!ks.length || !src) return src;
    var maxN = 1; ks.forEach(function(k){ maxN = Math.max(maxN, k.split(' ').length); });
    var toks = tokenize(src), out = [], i = 0, n, hit, kk, first, last;
    while(i < toks.length){
      hit = null;
      if(toks[i].k){
        for(n = Math.min(maxN, toks.length - i); n >= 1 && !hit; n--){
          kk = toks.slice(i, i + n).map(function(x){ return x.k; }).join(' ');
          if(map[kk] && map[kk].to) hit = {n: n, to: map[kk].to};
        }
      }
      if(hit){ first = toks[i]; last = toks[i + hit.n - 1]; out.push(first.lead + hit.to + last.trail + last.sp); i += hit.n; }
      else{ out.push(toks[i].lead + toks[i].core + toks[i].trail + toks[i].sp); i++; }
    }
    return joinToks(out, toks);
  }
  function cleanEdge(w){ return String(w).replace(/^[^A-Za-z\u00C0-\u00FF0-9\u0600-\u06FF]+|[^A-Za-z\u00C0-\u00FF0-9\u0600-\u06FF]+$/g, ''); }
  function considerPair(sa, sb){
    if(!sa.length || !sb.length || sa.length > 3 || sb.length > 3) return null; /* una vera correzione di parola, non una frase riscritta */
    var A = sa.map(ck).join(' '), B = sb.map(ck).join(' '), A2 = A.replace(/ /g, ''), B2 = B.replace(/ /g, '');
    if(A2.length < 4 || B2.length < 2) return null;
    if(/^\d+$/.test(A2) || /^\d+$/.test(B2) || numTok(sa.join('')) !== null || numTok(sb.join('')) !== null) return null; /* cambio di numero = scelta, non errore di ascolto */
    if(sa.some(function(w){ return NAMESTOP[key(w)] || FILLER[key(w)]; })) return null; /* mai trasformare parole comuni */
    var vocab = buildIndex().vocab;
    if(sa.some(function(w){ return vocab[ck(w)]; })) return null; /* l'originale era gia' una parola valida del menu: ha cambiato idea */
    var d = lev(A2, B2, 99), lim = Math.max(2, Math.floor(Math.max(A2.length, B2.length) * 0.5));
    if(d > lim) return null; /* troppo diversa: non e' una svista fonetica */
    var to = sb.join(' ');
    if(sa.join(' ').toLowerCase() === to.toLowerCase()) return null;
    var map = corrLoad(), prev = map[A];
    map[A] = {to: to, n: (prev && prev.to === to) ? (prev.n || 1) + 1 : 1, t: Date.now()};
    corrSave(map);
    return {from: sa.join(' '), to: to};
  }
  function learnFromEdit(orig, edited){
    var a = String(orig || '').trim().split(/\s+/).filter(Boolean), b = String(edited || '').trim().split(/\s+/).filter(Boolean), res = [], r;
    if(!a.length || !b.length) return res;
    var la = a.map(function(w){ return cleanEdge(w).toLowerCase(); }), lb = b.map(function(w){ return cleanEdge(w).toLowerCase(); });
    if(a.length === b.length){ /* stesso numero di parole: confronto parola per parola (anche piu' correzioni insieme) */
      for(var i = 0; i < a.length; i++){ if(la[i] !== lb[i]){ r = considerPair([cleanEdge(a[i])].filter(Boolean), [cleanEdge(b[i])].filter(Boolean)); if(r) res.push(r); } }
      return res;
    }
    var p = 0, s = 0; /* parole unite o spezzate: una sola zona modificata */
    while(p < a.length && p < b.length && la[p] === lb[p]) p++;
    while(s < a.length - p && s < b.length - p && la[a.length - 1 - s] === lb[b.length - 1 - s]) s++;
    r = considerPair(a.slice(p, a.length - s).map(cleanEdge).filter(Boolean), b.slice(p, b.length - s).map(cleanEdge).filter(Boolean));
    if(r) res.push(r);
    return res;
  }

  /* hook sulla trascrizione: capisce quando ritocchi a mano quello che ha scritto il microfono */
  var VDESC = null;
  function learn(){
    var ta = g('voiceSmartInput'); if(!ta || !VDESC) return;
    var cur = VDESC.get.call(ta);
    if(S.dirty && S.machine && cur !== S.machine){
      var rs = learnFromEdit(S.machine, cur);
      if(rs.length){ try{ if(typeof ssToast === 'function') ssToast('🧠 Imparato: ' + rs.map(function(r){ return '«' + r.from + '» → «' + r.to + '»'; }).join(' · ')); }catch(e){} }
    }
    S.machine = cur; S.dirty = false;
  }
  function hookTA(){
    var ta = g('voiceSmartInput'); if(!ta || ta.__bpvHook) return;
    try{ VDESC = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value'); }catch(e){}
    if(!VDESC || !VDESC.set) return;
    ta.__bpvHook = 1;
    Object.defineProperty(ta, 'value', {configurable: true, enumerable: true,
      get: function(){ return VDESC.get.call(this); },
      set: function(v){
        var nv = v;
        try{ if(typeof nv === 'string' && nv) nv = corrApply(nv); }catch(e){ warn(e); } /* correzioni gia' imparate: applicate al testo del microfono */
        VDESC.set.call(this, nv);
        S.machine = String(nv == null ? '' : nv); S.dirty = false;
      }});
    ta.addEventListener('input', function(){ S.dirty = true; });
    ta.addEventListener('change', learn);
    ta.addEventListener('blur', learn);
    S.machine = VDESC.get.call(ta); S.dirty = false;
  }
  hookTA();
  try{ if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookTA); }catch(e){}
  setInterval(function(){ try{ hookTA(); }catch(e){} }, 2500);

  /* ---------- wrapper sopra le funzioni esistenti ---------- */
  function prep(t){
    var s = String(t == null ? '' : t);
    try{ s = custApply(s); }catch(e){ warn(e); } /* b38.8: parole personalizzate dalle impostazioni */
    try{ s = corrApply(s); }catch(e){ warn(e); }
    try{ var r = extractRoute(s); if(r.type) s = r.cleaned; }catch(e){ warn(e); } /* "tavolo tre" / "al banco per Marco" non devono diventare quantita' o prodotti */
    try{ s = stripNonItem(s); }catch(e){ warn(e); } /* b38.7: "mangiamo qui", "pago con carta", "interno 2"... non sono prodotti */
    try{ s = snap(s); }catch(e){ warn(e); }
    return s;
  }

  /* ---------- b38.8: parole personalizzate (Impostazioni → Dizionario vocale), salvate in TemplateConfig voice.custom ---------- */
  var CUST = {sig: null, rules: [], prods: []};
  var CUST_TO = {tavolo: 'mangiamo qui', asporto: 'passo io', consegna: 'consegna a domicilio'};
  var CUST_PAY = {Contanti: 'contanti', Carta: 'carta', Satispay: 'carta', Altro: 'app'}; /* una parola: «pago con satispay» → «pago con carta» */
  function custList(){ try{ var l = window.TemplateConfig && TemplateConfig.get ? TemplateConfig.get('voice.custom', []) : []; return Array.isArray(l) ? l : []; }catch(e){ return []; } }
  function custVariants(ph){ return String(ph || '').split(/[,;\n|]+/).map(function(x){ return x.replace(/\s+/g, ' ').trim(); }).filter(function(x){ return x.length >= 2; }); }
  function custRx(v){
    var src = v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+');
    return new RegExp('(?<![A-Za-z\\u00C0-\\u00FF0-9\\u0600-\\u06FF])' + src + '(?![A-Za-z\\u00C0-\\u00FF0-9\\u0600-\\u06FF])', 'gi');
  }
  function custProd(val, menu){
    var k = (typeof bpProdKey === 'function') ? bpProdKey(val) : String(val || '').toLowerCase();
    for(var i = 0; i < menu.length; i++){ if(String(menu[i].id) === String(val) || ((typeof bpProdKey === 'function') ? bpProdKey(menu[i].name) : String(menu[i].name).toLowerCase()) === k) return menu[i]; }
    return null;
  }
  function custTo(e, menu){
    var v = String(e.value || '').trim();
    if(CUST_TO[e.kind]) return CUST_TO[e.kind];
    if(e.kind === 'pay') return CUST_PAY[v] || null;
    if(e.kind === 'product'){ var p = custProd(v, menu); return p ? p.name : null; }
    if(e.kind === 'extra' || e.kind === 'note') return v || null;
    return null;
  }
  function custBuild(){
    var list = custList(), menu = [];
    try{ menu = getActiveMenu() || []; }catch(e){}
    var sig = JSON.stringify(list) + '|' + menu.length + ':' + (menu[0] && menu[0].name);
    if(sig === CUST.sig) return CUST;
    var rules = [], prods = [];
    list.forEach(function(e){
      if(!e || !e.kind) return;
      var to = custTo(e, menu); if(!to) return;
      custVariants(e.phrase).forEach(function(v){
        try{ rules.push({len: v.length, re: custRx(v), to: to, kind: e.kind, from: v}); }catch(x){ warn(x); }
        if(e.kind === 'product') prods.push({k: gemNormSafe(v), val: e.value});
      });
    });
    rules.sort(function(a, b){ return b.len - a.len; }); /* prima le frasi più lunghe */
    CUST = {sig: sig, rules: rules, prods: prods};
    return CUST;
  }
  function gemNormSafe(x){ try{ return (typeof gemNorm === 'function') ? gemNorm(x) : String(x || '').toLowerCase().trim(); }catch(e){ return String(x || '').toLowerCase().trim(); } }
  function custApply(t){
    var x = String(t == null ? '' : t);
    if(!x) return x;
    var C = custBuild();
    C.rules.forEach(function(r){ x = x.replace(r.re, function(){ return r.to; }); });
    return x;
  }
  window.bpVoiceCustomApply = custApply;
  /* nome di prodotto detto dall'AI (Gemini) = parola personalizzata? */
  window.bpVoiceCustomProduct = function(name, menu){
    var n = gemNormSafe(name), C = custBuild();
    for(var i = 0; i < C.prods.length; i++){ if(C.prods[i].k === n){ var p = custProd(C.prods[i].val, menu || getActiveMenu()); if(p) return p; } }
    return null;
  };
  /* v-asr1: varianti dettate dal riconoscimento vocale -> nome corretto del menu */
  /* v-asr2: tabella واحدة لتصحيح الكلام (كل قاعدة لها مصدر). التطبيق بيمشي عليها بالترتيب. */
  window.BP_ASR_RULES = [
    {id: "speck-brie-variants", re: /\b(?:speck|spec|spek|speak|speek|spech|spak)\s+(?:(?:e|ed|con|col|al|di)\s+(?:il\s+|la\s+)?)?(?:brie|bree|bri|brì|bry|bre|brie')(?![a-zà-ù])/gi, to: function(){ var n = 'Speck Brie'; try{ getActiveMenu().some(function(p){ if(bpProdKey(p.name) === 'speck brie'){ n = p.name; return true; } return false; }); }catch(e){} return n; }, src: "b38.8: speck brie / spec bri / speak brie / speck e bree = il prodotto Speck (e) Brie del menu"},
    {id: "wurstel-variants", re: /\b(io\s+sto\s+al|yo\s+sto\s+al|fuster|wurstal|wustel|wurstell|vurstel)\b/gi, to: "wurstel", src: "لوج 00:14 و00:47 وإملاء المستخدم"},
    {id: "wurstel-e-patatine", re: /\bwurstel\s+(?:e\s+)?patatin[iea]\b/gi, to: "Wurstel e Patatine", src: "قايمة المنيو وإملاء المستخدم"},
    {id: "taxi-maxi", re: /\btaxi\b|\btacsi\b|\bmaksi\b/gi, to: "maxi", src: "الموبايل: maxi اتسمعت taxi"},
    {id: "da-tre-3", re: /\bda\s+tre\b/gi, to: "da 3", src: "الموبايل: \"da 3\" اتسمعت \"da tre\""},
    {id: "da-nove-9", re: /\bda\s+nove\b/gi, to: "da 9", src: "الموبايل: \"da 9\" اتسمعت \"da nove\""},
    {id: "di-avola-diavola", re: /\b(?:di|d['’])\s*avola\b/gi, to: "Diavola", src: "b38.7: «metà di Avola» = metà Diavola"},
    {id: "famiglia-maxi", re: /\bfamiglia\s+(?=maxi)/gi, to: "", cust: true, src: "b38.7: «famiglia maximità» = maxi metà"},
    {id: "famiglia-a-meta", re: /\bfamiglia\s+(?:a|in)\s+(?=met[aà](?![a-zà-ù]))/gi, to: "maxi ", cust: true, src: "b38.517: «famiglia a metà»"},
    {id: "brief-brie", re: /\bbrief\b/gi, to: "brie", src: "لوج 24/12 20:36 (gamberetti brief)"},
    {id: "mezzo-litro", re: /\bmezz(?:o|a)\s+(?:litr\w*|elettr\w*)\b/gi, to: "piccola", src: "لوج 16/12 19:12 (acqua naturale mezzo elettro)"},
    {id: "litro-e-mezzo", re: /\b(?:(?:da|di)\s+)?(?:un\s+)?litro\s+e\s+mezz[oa]\b/gi, to: "litro", src: "b38.517: 1.5L"},
    {id: "acqua-grande", re: /\b(acqua(?:\s+(?:naturale|frizzante|gas(?:ata|sata)?))?)\s+grande\b/gi, to: "$1 litro", src: "b38.517: «acqua grande» non aggiunge la Coca grande"},
    {id: "col-menu", re: /\b(panino|piadina)((?:\s+(?!col\b|con\b|al\b|e\b|un\b|una\b)[a-zà-ù]+){0,2}?)\s+(?:col|con\s+il|con|al)\s+men[uù](?![a-zà-ù])/gi, to: function(m, a, b){ return "menù " + a + (b || " kebab"); }, src: "لوج 24/12 20:38 (un panino col menù)"},
    {id: "famiglia-meta", re: /\bfamiglia\s+(?=met[aà](?![a-zà-ù])|mezz[ae]\b)/gi, to: "maxi ", cust: true, src: "b38.7: «una famiglia metà …» = maxi metà (non è un nome)"},
    {id: "mona-una", re: /\bmona\s+(?=(?:pizza|margherit|marinar|diavol|capriccios|quattro|tonno|wurstel|patatos|napoli|bufal|kebab|panin|piadin|calzon|men[uù]|maxi|regina|ortolan|prosciutt|funghi|bianca|zola)\w*\b)/gi, to: "una ", cust: true, src: "b38.7: «Mona Margherita» = una Margherita"},
    {id: "mia-mi-miami", re: /\b(?:mia\s*mi|miami|maiami|mai\s*ami|ma\s*ami|my\s*ami|meiami)\b(?:\s+(?:beach|bich|bic|bitch|bech|biche|beech))?(?![a-zà-ù])/gi, to: "Miami Beach", src: "b38.7: «una mia mi» = Miami Beach; b38.77: «mia mi beach» / «miami bich» non lasciano «beach» (che diventava Bacio)"},
    {id: "piu-isola-zola", re: /\b(pi[uù]|con|e)\s+isol[ae]\b/gi, to: "$1 gorgonzola", src: "b38.7: «più isola» = più Zola"},
    {id: "una-zona-zola", re: /\b(una|la)\s+zona\b/gi, to: "$1 Zola", src: "b38.7: «una zona» = una Zola"},
    {id: "pennino-panino", re: /\bpennin([oi])\b/gi, to: "panin$1", src: "b38.7: «un pennino kebab» = un panino kebab"},
    {id: "avola-diavola", re: /\bd?['’ ]?avola\b/gi, to: "Diavola", src: "الموبايل: Diavola اتسمعت d'Avola"},
    {id: "mangia-qui-variants", re: /\bmangia\s+(?:qui|kui|cui|kwi|qwi|cu[ií]|kuì|kwì)\b/gi, to: "tavolo", src: "الموبايل: mangia qui اتسمعت بحروف مختلفة"},
    {id: "mangia-qui-tavolo", re: /\bmangia\s+qui\b/gi, to: "tavolo", src: "لوج 15:37:00 (Pineta mangia qui)"},
    /* b38.190 · log 15/12: frasi capite male (vanno PRIMA di patatini-solo) */
    {id: "companion-panino", re: /\bcompanion\b/gi, to: "un panino", src: "لوج 15/12 (Companion kebab = un panino kebab)"},
    {id: "no-senza", re: /\bno\s+(?=(?:salsa\s+)?(?:piccante|cipoll[ae]|insalat[ae]|pomodoro|mozzarella|maionese|ketchup|salsa\s+bianca)\b)/gi, to: "senza ", src: "لوج 15/12 (no piccante)"},
    {id: "persone-porzioni", re: /\bperson[ei]\s+(?=(?:di\s+)?patatin)/gi, to: "porzioni di ", src: "لوج 15/12 (due persone patatine)"},
    {id: "porzione-patatine", re: /\b(?:(?:e\s+)?dopo\s+)?(un[ao]?\s+|due\s+|tre\s+|quattro\s+|cinque\s+|\d+\s+)?porzion[ei]\s+(?:di\s+)?patatin[aei](?:\s+fritt[aeio])?(?![a-zà-ù])/gi, to: function(m, n){ return "e " + (n || "una ") + "Patatine Fritte"; }, src: "لوج 15/12 (porzione patatine = صنف لوحده، مش إضافة على البيتزا)"},
    {id: "meta-patatine", re: /\b(met[aà]|mezz[ao])\s+(?:pizza\s+)?patatin[ei](?:\s+fritt[aeio])?(?![a-zà-ù])/gi, to: function(m, h){ var z = false; try{ z = getActiveMenu().some(function(p){ return /^\s*patatosa\s*$/i.test(String(p.name || '')); }); }catch(e){} return z ? h + " Patatosa" : m; }, src: "لوج 15/12 (metà parmigiana metà patatine)"},
    {id: "tonno-zola", re: /\btonno\s+(?:gorgonzola|zola)\b/gi, to: "tonno più gorgonzola", src: "لوج 15/12 (una tonno Zola = بيتزا واحدة تونة + زولا)"},
    {id: "o-bevanda-e", re: /\bo\s+(?:un\s*['’]\s*|un\s+|una\s+|la\s+|le\s+)?(coca|coche|acqua|fanta|sprite)(?![a-zà-ù])/gi, to: function(m, d){ return "e " + (/^acqua$/i.test(d) ? "un'acqua" : "una " + d); }, src: "لوج 15/12: «o la coca» / «o un'acqua» / «o una coca» = «e una coca» (الاتنين سقطوا والكاشير ضافهم بإيده، Coca هي أكتر صنف بيتضاف يدوي)"},
    {id: "abbraccio-bacio", re: /\b(un|uno)\s+abbraccio\b/gi, to: "una Bacio", src: "لوج 6/12 (un abbraccio con salame piccante = Bacio)"},
    {id: "patatine-da-3", re: /\bpatatin[iea](?:\s+fritt[aeio])?\s+da\s*(?:€\s*)?3(?:[.,]00)?(?:\s*(?:€|euro))?(?![\d])/gi, to: "Patatine Fritte", src: "لوج 19:11:05 (patatine da €3)"},
    {id: "patatine-da-9", re: /\bpatatin[iea]\s+da\s+9(?:\s*(?:€|euro))?\b/gi, to: "Tonno patatine", src: "سعر 9€ = Tonno patatine في المنيو"},
    {id: "patatini-solo", re: /(?<!\bwurstel\s+(?:e\s+)?|\btonno\s+(?:e\s+)?)\bpatatin[ie]\b(?!\s+da\s+[39]\b)(?!\s+fritt)/gi, to: "Patatine Fritte", src: "إملاء المستخدم: بطاطيني لوحدها = 3€ = Patatine Fritte"},
    {id: "patatine-plural", re: /\bpatatin[ia]\b/gi, to: "patatine", src: "لوج 00:14 و19:11"},
    {id: "sesta-sei-stagioni", re: /\bsest[ae]\s+stagion[ei]\b/gi, to: "Sei Stagioni", src: "لوج 27/11 20:27 (sesta stagione)"},
    {id: "napoletana-napoli", re: /\b(?:pizza\s+)?napoletana\b/gi, to: "Napoli", src: "لوج 25/11 18:43 (pizza napoletana → Bismark)"},
    {id: "minuto-menu", re: /\b(un|uno)\s+minuto\s+(?=panin|piadin|pizz|kebab)/gi, to: "un menù ", src: "لوج 26/11 19:10 (un minuto panino kebab)"},
    {id: "maximita", re: /\bmaxi\s*mi?t[aà](?![a-zà-ù])/gi, to: "maxi metà", src: "لوج 28/11 18:26 و19:02 (maximità)"},
    {id: "meta-zola", re: /\bmet[aà]\s+(?:gorgonzola|zola|isola)\b/gi, to: function(){ var z = false; try{ z = getActiveMenu().some(function(p){ return /^\s*(?:pizza\s+)?zola\s*$/i.test(String(p.name || '')); }); }catch(e){} return z ? "metà Zola" : "metà Margherita più gorgonzola"; }, /* b38.7: se nel menu c'è la pizza Zola, metà Zola = mezza Zola */ src: "لوج 28/11 19:02-19:12 (metà Zola)"},
    {id: "atollo-tonno", re: /\b(?:un\s+)?atoll[oi]\b/gi, to: "una tonno", src: "لوج 28/11 13:05 (un atollo cipolle)"},
    {id: "pineta-patatine", re: /\bcon\s+pinet[ae]\b/gi, to: "con patatine", src: "لوج 25/11 15:37 و20:34 (con Pineta)"},
    {id: "beccati-piccante", re: /\bsenza\s+(?:beccat[ie]|piccanti)\b/gi, to: "senza piccante", src: "لوج 27/11 12:38 (senza beccati)"},
    {id: "senza-pieta-piccante", re: /\bsenza\s+piet[aà](?![a-zà-ù])/gi, to: "senza piccante", src: "b38.62 · لوج 4/12 18:35 (senza pietà)"},
    {id: "attorno-a-tonno-e", re: /\battorno\s+a\b/gi, to: "tonno e", src: "b38.62 · لوج 3/12 00:33 (una pizza attorno a cipolla = tonno e cipolla)"},
    {id: "pizza-max-maxi", re: /\b(pizza)\s+max(?![a-zà-ù])|\b(una|un|due|tre|quattro)\s+max(?=\s+(?:in\s+)?met[aà](?![a-zà-ù]))/gi, to: function(m, a1, a2){ return (a1 || a2) + " maxi"; }, src: "b38.62 · لوج 5/12 18:14 (una pizza Max metà …)"},
    {id: "cifra-quattro-formaggi", re: /\b4\s+formaggi\b/gi, to: "Quattro Formaggi", src: "b38.62 · لوج 3/12 00:33 («4 formaggi» اتقرت كمية 4)"},
    {id: "cifra-quattro-stagioni", re: /\b4\s+stagion[ei]\b/gi, to: "Quattro Stagioni", src: "b38.62 · نفس القاعدة لـ«4 stagioni»"}
  ];
  /* b38.517: «un quarto X un quarto Y metà Z» = بيتزا واحدة بأربع أرباع (مش «alle otto e un quarto») */
  function quarters(x){
    var q = (x.match(/(?:^|[^e]\s)\b(?:un|1)\s+quarto\s+(?=(?:di\s+)?[a-zà-ù]{4,})/gi) || []).length; if(q < 2 && !(q && /\b(?:tre\s+quarti|met[aà])(?![a-zà-ù])/i.test(x))) return x;
    return x.replace(/\b(?:un|1)\s+quarto\s+(?:di\s+)?(?=[a-zà-ù]{4,})/gi, '1/4 ').replace(/\btre\s+quarti\s+(?:di\s+)?/gi, '3/4 ').replace(/\bmet[aà]\s+(?=[a-zà-ù])/gi, '2/4 ');
  }
  /* b38.190: «metà senza pomodoro con X e metà con Y» (nessuna pizza nominata) = due metà su base Margherita */
  function halfBase(x){
    var all = x.match(/\bmet[aà](?![a-zà-ù])/gi) || [], bare = /\b(met[aà])\s+(?=(?:senza|con)\b)/gi;
    if(all.length !== 2 || (x.match(bare) || []).length !== 2) return x;
    if(!/(?:^|\b(?:una|un|due)\s+(?:pizza\s+)?|\bpizza\s+)(?:(?:maxi|max)\s+)?(?:in\s+)?met[aà]\s+(?:senza|con)\b/i.test(x)) return x; /* «diavola metà senza … metà con …»: la base è la pizza nominata */
    return x.replace(/\bin\s+(?=met[aà])/i, '').replace(bare, '$1 Margherita ').replace(/\bsenza\s+(?:al|il)\s+/gi, 'senza ');
  }
  window.bpAsrAliases = function(t){
    var x = String(t || '');
    try{ x = custApply(x); }catch(e){ warn(e); } /* b38.8 */
    (window.BP_ASR_RULES || []).forEach(function(r){ x = x.replace(r.re, r.to); });
    try{ x = halfBase(quarters(x)); }catch(e){ warn(e); }
    return x;
  };
  try{
    if(typeof bpAddArParseLayer === 'function') bpAddArParseLayer(40, function(t, next){ window.__arOriginal = String(t || ''); t = window.bpAsrAliases ? window.bpAsrAliases(t) : t; window.__arRawSpoken = String(t || ''); return next(prep(t)); });
    else console.error('[bp] bpAddArParseLayer mancante: correzioni apprese (lettore locale) non attive');
    if(typeof bpAddSpokenLayer === 'function') bpAddSpokenLayer(100, function(t, isAuto, next){ return next(prep(t), isAuto); });
    else console.error('[bp] bpAddSpokenLayer mancante: correzioni apprese (voce) non attive');
    if(typeof bpAddExtractCustomerLayer === 'function') bpAddExtractCustomerLayer(40, function(raw, next){
        var t = corrApply(custApply(String(raw == null ? '' : raw))), r = null, res; /* b38.8: + parole personalizzate */
        try{ (window.BP_ASR_RULES || []).forEach(function(x){ if(x.cust) t = t.replace(x.re, x.to); }); }catch(e){ warn(e); } /* b38.7: solo le correzioni sicure per nome/cliente */
        try{ if(window.bpOrderDefaults) window.bpOrderDefaults.applyIfFresh(); }catch(e){ warn(e); } /* b38.7: ordine nuovo = tipo/pagamento di default, poi le parole dette vincono */
        try{ r = extractRoute(t); }catch(e){ warn(e); }
        res = next((r && r.type) ? r.cleaned : t);
        try{ if(r && r.type) applyRoute(r); }catch(e){ warn(e); } /* dopo i livelli esistenti: l'ultima parola e' la sala/banco */
        try{ var pv = payOf(t), pe = g('payment'); if(pv && pe && pe.value !== pv && !(pv === 'Altro' && /\bresto\b/i.test(t))){ pe.value = pv; try{ onPaymentMethodChange(); }catch(_e){} } }catch(e){ warn(e); } /* b38.7: pagamento detto (pago con carta / in contanti / con l'app) */
        return res;
      });
    else console.error('[bp] bpAddExtractCustomerLayer mancante: percorso tavolo/banco (testo) non attivo');
    if(typeof bpVoiceIsFullOrder === 'function'){
      var _fo = bpVoiceIsFullOrder;
      bpVoiceIsFullOrder = function(t){ if(_fo.apply(this, arguments)) return true; return /\b(?:al|el)\s+banc[oa]\b/i.test(String(t || '')); };
      window.bpVoiceIsFullOrder = bpVoiceIsFullOrder;
    }
    if(typeof analyzeMediaOrTextWithGemini === 'function'){
      var _az = analyzeMediaOrTextWithGemini;
      analyzeMediaOrTextWithGemini = function(payload, apiKey){
        try{ if(payload && payload.type === 'text' && payload.text) payload = Object.assign({}, payload, {text: corrApply(custApply(payload.text))}); }catch(e){ warn(e); }
        return _az.call(this, payload, apiKey);
      };
    }
      if(typeof bpAddExtractLayer === 'function') bpAddExtractLayer(60, async function(useAi, next){
        try{ learn(); }catch(e){ warn(e); }
        try{
          var ta = g('voiceSmartInput'), raw = ta ? ta.value : '';
          if(raw && raw.trim()){
            var r = extractRoute(corrApply(raw));
            if(r.type && isRouteOnly(r.cleaned)){ applyRoute(r); return; } /* solo "tavolo 3" / "al banco per Marco": niente lettore prodotti, niente chiamata Gemini */
          }
        }catch(e){ warn(e); }
        return next(useAi);
      });
      else console.error('[bp] bpAddExtractLayer mancante: solo percorso tavolo/banco non attivo');
  }catch(e){ warn(e); }

  /* ---------- b38.7: tipo e pagamento di default per un ordine nuovo (da config: ops.defaultOrderType / ops.defaultPayment) ---------- */
  (function(){
    var snapT = null, snapP = null, lastN = -1;
    function cfg(k, d){ try{ var v = (typeof bpTplGet === 'function') ? bpTplGet(k, d) : d; return v == null ? d : v; }catch(e){ return d; } }
    function snapNow(){ var ty = g('type'), pe = g('payment'); snapT = ty ? ty.value : null; snapP = pe ? pe.value : null; }
    try{ if(typeof bpCartAfter === 'function') bpCartAfter(function(){ var n = 0; try{ n = cart.size; }catch(e){} if(n === 0 && lastN !== 0) snapNow(); lastN = n; }); }catch(e){ warn(e); }
    function fresh(){
      try{ if(typeof editingOrderId !== 'undefined' && editingOrderId) return false; }catch(e){}
      try{ if(cart.size) return false; }catch(e){ return false; }
      var ids = ['customer', 'phone', 'address'];
      for(var i = 0; i < ids.length; i++){ var e = g(ids[i]); if(e && String(e.value || '').trim()) return false; }
      return true;
    }
    function defType(hasAddr){ var d = String(cfg('ops.defaultOrderType', '') || 'auto').toLowerCase(); if(d === 'consegna') return 'Consegna'; if(d === 'asporto' || d === 'ritiro') return 'Asporto'; if(d === 'tavolo') return 'Tavolo'; /* b38.8 */ if(d === 'auto') return hasAddr ? 'Consegna' : 'Asporto'; return ''; /* 'none' = non toccare */ }
    function defPay(){ var d = String(cfg('ops.defaultPayment', '') || 'Contanti'); if(d === 'Satispay') d = 'Carta'; /* b38.8: Satispay = Carta/POS finché non c'è un metodo Satispay nel database */ return ['Contanti', 'Carta', 'Altro', 'Da pagare'].indexOf(d) >= 0 ? d : ''; /* 'none' = non toccare */ }
    window.bpOrderDefaults = {
      fresh: fresh, defType: defType, defPay: defPay,
      /* tocca solo i campi che il cassiere non ha cambiato dall'ultimo ordine (snapshot quando il carrello si svuota) */
      untouched: function(){ var ty = g('type'), pe = g('payment'); return {type: !!ty && (snapT === null || ty.value === snapT), pay: !!pe && (snapP === null || pe.value === snapP)}; },
      applyIfFresh: function(){
        if(!fresh()) return false;
        var u = this.untouched(), ty = g('type'), pe = g('payment'), dt = defType(false), dp = defPay(), did = false;
        if(u.type && dt && ty && ty.value !== dt){ ty.value = dt; try{ toggleAddress(); }catch(e){ warn(e); } fire(ty, 'change'); var tn = g('tableNo'); if(dt !== 'Tavolo' && tn && tn.value){ tn.value = ''; fire(tn, 'input'); } did = true; }
        if(u.pay && dp && pe && pe.value !== dp){ pe.value = dp; try{ onPaymentMethodChange(); }catch(e){ warn(e); } did = true; }
        snapNow(); /* applicato una volta: d'ora in poi vince quello che si dice o si tocca */
        return did;
      },
      snap: snapNow
    };
  })();


  /* b38.8: dizionario base (sola lettura) per la schermata Impostazioni → Dizionario vocale */
  window.bpVoiceDict = {
    groups: [
      {id: 'tavolo', icon: '🍽️', title: 'Tavolo · طاولة', res: [TAV, TAVPH], ex: ['tavolo 3 · al tavolo cinque · tavola 2', 'mangio / mangia / mangiamo / mangiate / mangiano + qui / qua', 'ce lo mangiamo qui · me la mangio qua · lo consumiamo qui', 'ci sediamo qui · siamo seduti qui · restiamo qui · stiamo qua', 'varianti dell\'ascolto: qui = kui / cui / kwi / qwi']},
      {id: 'asporto', icon: '🛍️', title: 'Asporto / ritiro · تيك أواي', res: [BN, RIT], ex: ['al banco · cliente al banco · ritiro al banco · al bancone', 'ritiro · da ritirare · lo ritiro io · asporto · da asporto', 'passo io · vengo io · arrivo dopo · passo a prendere · vengo a ritirarla', 'lo prendo io · porto via · da portare via']},
      {id: 'consegna', icon: '🛵', title: 'Consegna · توصيل', res: [CONS, CONSPH], ex: ['consegna · a domicilio · da consegnare · consegnate a casa', 'me lo portate · la portate voi · portatela a casa mia', 'mandate a casa · ce la mandate']},
      {id: 'pay', icon: '💳', title: 'Pagamento · الدفع', res: [PAYCARD, PAYCASH, PAYAPP], ex: ['Carta/POS: pago con carta · col bancomat · con il POS · carta', 'Contanti: in contanti · pago in contanti · cash · alla consegna', 'App: con l\'app · online · già pagato']}
    ],
    asr: function(){ return (window.BP_ASR_RULES || []).map(function(r){ return {id: r.id, re: String(r.re), to: typeof r.to === 'function' ? '(dal menu)' : r.to, src: r.src || ''}; }); },
    test: function(t){
      var raw = String(t || ''), c = custApply(raw), r = {}; try{ r = extractRoute(c); }catch(e){}
      return {text: c, type: r.type || '', table: r.table || '', pay: payOf(c), items: stripNonItem(r.type ? r.cleaned : c)};
    },
    custApply: custApply,
    rebuild: function(){ CUST.sig = null; return custBuild().rules.length; }
  };
  /* ---------- API ---------- */
  window.bpvPayOf = payOf;
  window.bpvStripNonItem = stripNonItem;
  window.bpvExtractRoute = extractRoute;
  window.bpvApplyRoute = applyRoute;
  window.bpvAltBonus = altBonus;
  window.bpvSnap = snap;
  window.bpVoiceCorr = {
    list: function(){ var m = corrLoad(); return Object.keys(m).map(function(k){ return {from: k, to: m[k].to, n: m[k].n || 1}; }); },
    add: function(from, to){ var A = tokenize(from).map(function(x){ return x.k; }).filter(Boolean).join(' '); if(!A || !to) return false; var m = corrLoad(); m[A] = {to: String(to).trim(), n: 1, t: Date.now()}; corrSave(m); return true; },
    del: function(from){ var m = corrLoad(), A = tokenize(from).map(function(x){ return x.k; }).filter(Boolean).join(' '); if(m[A]){ delete m[A]; corrSave(m); return true; } return false; },
    clear: function(){ try{ localStorage.removeItem(CORR_KEY); }catch(e){} },
    apply: corrApply,
    learn: learnFromEdit
  };
})();

