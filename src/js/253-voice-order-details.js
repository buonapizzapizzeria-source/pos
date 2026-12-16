
/* v54: dati dell'ordine dalla STESSA frase (nome, indirizzo, orario, pagamento, consegna/ritiro) - italiano + arabo */
(function(){
  if(window.__bp5) return; window.__bp5 = 1;
  var IT_N = {dieci:10, quindici:15, venti:20, trenta:30, quaranta:40, cinquanta:50, sessanta:60, settanta:70, ottanta:80, novanta:90, cento:100, duecento:200};
  var AR_N = {"عشره":10, "عشرة":10, "خمستاشر":15, "عشرين":20, "تلاتين":30, "ثلاثين":30, "اربعين":40, "خمسين":50, "ستين":60, "سبعين":70, "تمانين":80, "ثمانين":80, "تسعين":90, "ميه":100, "مية":100, "مائه":100, "ميتين":200};
  var AR_STOP = {"توصيل":1, "استلام":1, "شارع":1, "فيا":1, "فيالي":1, "بيازا":1, "الساعه":1, "كاش":1, "كارت":1, "كارتا":1, "و":1, "عنوان":1, "تليفون":1, "رقم":1, "اسم":1, "ديليفري":1, "دليفري":1, "هيدفع":1, "يدفع":1, "باقي":1, "من":1, "في":1};
  var IT_H = {una:13, due:14, tre:15, quattro:16, cinque:17, sei:18, sette:19, otto:20, nove:21, dieci:22, undici:11, dodici:12, tredici:13, quattordici:14, quindici:15, sedici:16, diciassette:17, diciotto:18, diciannove:19, venti:20, ventuno:21, ventidue:22, ventitre:23};
  var IT_M = {cinque:5, dieci:10, quindici:15, venti:20, venticinque:25, trenta:30, trentacinque:35, quaranta:40, quarantacinque:45, cinquanta:50, mezza:30, mezzo:30, "un quarto":15};
  var AR_TYPE_VIA = {"فيا":1, "شارع":1, "فيالي":1, "بيازا":1};
  function $i(id){ return document.getElementById(id); }
  function val(id){ var e = $i(id); return e ? String(e.value || "").trim() : ""; }
  function setv(id, v){ var e = $i(id); if(e) e.value = v; }
  function hasAr(t){ return /[\u0600-\u06FF]/.test(t); }
  function dbList(){ try{ return (typeof LODI_VECCHIO_STREETS_DB !== "undefined" && LODI_VECCHIO_STREETS_DB) || []; }catch(e){ return []; } }
  /* strada araba (trascritta) -> strada ufficiale del dizionario locale, per somiglianza fonetica */
  function streetFromAr(words){
    var best = null, bd = 99, bl = 0;
    for(var len = Math.min(3, words.length); len >= 1; len--){
      var sk = words.slice(0, len).map(tokSkel).filter(Boolean).join("");
      if(!sk) continue;
      dbList().forEach(function(e){
        var names = e.aliases.concat([String(e.official).replace(/^(via|viale|vicolo|piazza)\s+/i, "")]);
        names.forEach(function(a){ var k = latSkel(a); if(k && skOk(sk, k)){ var d = lev(sk, k); if(d < bd || (d === bd && len > bl)){ bd = d; bl = len; best = e; } } });
      });
      if(best) break;
    }
    return best;
  }
  /* indirizzo italiano gia' estratto: toglie preposizioni finali e lo aggancia alla via ufficiale */
  function fixItAddress(){
    var a = val("address"); if(!a || hasAr(a)) return;
    a = a.replace(/\s+(?:a|in|di|da|al|alla|e|ed|per)$/i, "").replace(/\s+/g, " ").trim();
    /* b38.3: la lettera del civico deve essere isolata ("12 F", "10B", "10/A"): "10 Lodi" non diventa più "10L, odi" */
    var m = a.match(/^((?:via|viale|vicolo|piazza|piazzale|corso)\s+.+?)\s+(\d{1,4}(?:\s?\/\s?[a-zA-Z0-9]{1,3}|\s?[a-zA-Z](?![a-zA-Zà-ùÀ-Ù'’]))?)(?:\s*,?\s*(.*))?$/i);
    if(m && typeof resolveLodiVecchioStreets === "function"){
      var r = resolveLodiVecchioStreets(m[1] + " " + m[2], 1)[0];
      var civ = m[2].replace(/\s+/g, "").replace(/[a-z]$/, function(c){ return c.toUpperCase(); });
      var rest = String(m[3] || "").trim();
      if(rest && rest === rest.toLowerCase()) rest = rest.replace(/(^|\s)([a-zà-ù])/g, function(x, sp, c){ return sp + c.toUpperCase(); });
      if(r && r.score >= 0.85){ a = r.officialStreet + " " + civ + (rest ? ", " + rest : ""); }
      else if(m[3] != null && rest){ a = m[1] + " " + civ + ", " + rest; }
    }
    setv("address", a);
  }
  function fillIt(text){
    var l = text.toLowerCase(), m;
    /* orario "alle 20 e 30" / "alle 20 30" */
    m = l.match(/\b(?:alle\s+ore|alle|per\s+le|verso\s+le|entro\s+le|ore)\s+(\d{1,2})\s*(?:e|:|\.|,)?\s*(\d{2})\b/);
    if(m){ var hh = Number(m[1]), mm = Number(m[2]); if(hh >= 1 && hh <= 10) hh += 12; if(hh <= 23 && mm <= 59){ try{ setDeliveryTimeDropdown(("0" + hh).slice(-2) + ":" + ("0" + mm).slice(-2)); }catch(e){} } }
    /* orario a parole con minuti: "alle venti e quindici" */
    m = l.match(/\b(?:alle\s+ore|alle|per\s+le|verso\s+le|entro\s+le)\s+(una|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici|tredici|quattordici|quindici|sedici|diciassette|diciotto|diciannove|venti|ventuno|ventidue|ventitre)\s+e\s+(cinque|dieci|quindici|venti|venticinque|trenta|trentacinque|quaranta|quarantacinque|cinquanta|un\s+quarto)\b/);
    if(m && IT_H[m[1]] != null && IT_M[m[2].replace(/\s+/g, " ")] != null){ try{ setDeliveryTimeDropdown(("0" + IT_H[m[1]]).slice(-2) + ":" + ("0" + IT_M[m[2].replace(/\s+/g, " ")]).slice(-2)); }catch(e){} }
    /* resto/contanti a parole: "con cinquanta euro" */
    if(!val("cashGivenInput") && !/\b(carta|bancomat|pos)\b/.test(l)){
      m = l.match(/\b(?:resto\s+(?:di|da)|pago\s+con|paga\s+con|banconota\s+da|con|da)\s+([a-zà-ù]+)\s*(?:euro|€)/);
      if(m && IT_N[m[1]]){ try{ setv("payment", "Contanti"); onPaymentMethodChange(); setv("cashGivenInput", IT_N[m[1]]); }catch(e){} }
    }
    fixItAddress();
  }
  function fillAr(text){
    var T = bpArDigits(text), ty = null, m;
    var street = null, civic = "", sw = "";
    /* indirizzo: شارع/فيا/فيالي/بيازا + nome + civico */
    m = T.match(/(?:^| )(فيا|شارع|فيالي|بيازا)\s+((?:[^\s\d]+\s+){0,3}?[^\s\d]+)\s+(\d{1,3}[a-zA-Z]?)(?= |$)/);
    if(m){
      sw = m[1]; civic = m[3];
      var words = m[2].split(" ").filter(function(w){ return w && !AR_STOP[w]; });
      var hit = words.length ? streetFromAr(words) : null;
      var addr = hit ? hit.official + " " + civic : ((sw === "فيالي" ? "Viale " : sw === "بيازا" ? "Piazza " : "Via ") + m[2] + " " + civic);
      if(!val("address") || hasAr(val("address"))){ setv("address", addr); street = hit ? "ok" : "unk"; }
      ty = "Consegna";
    }
    /* consegna / ritiro */
    if(/(?:^| )(?:توصيل|ديليفري|دليفري|دليفرى|ديلفري|دلفري|يوصلوا|يوصل)(?= |$)/.test(T)) ty = "Consegna";
    else if(!ty && /(?:^| )(?:استلام|هستلم|هاستلم|هاجي اخد|هاجي استلم|هاخد|بستلم|ساستلم)(?= |$)/.test(T)) ty = "Asporto";
    if(ty){ setv("type", ty); try{ toggleAddress(); }catch(e){} }
    /* pagamento */
    if(/(?:^| )(?:كارت|كارتا|كارته|بطاقه|فيزا|بانكومات|ماستر)(?= |$)/.test(T)){ setv("payment", "Carta"); try{ onPaymentMethodChange(); }catch(e){} }
    else if(/(?:^| )(?:كاش|نقدي|نقدا|كونتانتي|كونتانتى)(?= |$)/.test(T)){ setv("payment", "Contanti"); try{ onPaymentMethodChange(); }catch(e){} }
    /* con quanto paga */
    m = T.match(/(?:هيدفع|يدفع|هدفع|بيدفع|معاه|معايا|الباقي من|باقي من|باقي|ببقي من)\s*(?:ب|من )?\s*(\d{1,3}|[^\s\d]+)/);
    if(m){
      var cv = /^\d+$/.test(m[1]) ? Number(m[1]) : (AR_N[m[1].replace(/^ب/, "")] || 0);
      if(cv > 0){ try{ setv("payment", "Contanti"); onPaymentMethodChange(); setv("cashGivenInput", cv); }catch(e){} }
    }
    /* nome cliente */
    m = T.match(/(?:^| )(?:باسم|اسمي|الاسم|على اسم|علي اسم|بإسم|بأسم|باسمي)\s+([^\s\d]+)(?:\s+([^\s\d]+))?/);
    if(m && !val("customer")){
      var nm = [m[1]]; if(m[2] && !AR_STOP[m[2]] && !/^(?:الساعه|توصيل|استلام)$/.test(m[2])) nm.push(m[2]);
      if(!AR_STOP[m[1]]) setv("customer", nm.join(" "));
    }
    try{ enrichFieldsFromCustomerDirectory(); }catch(e){}
    try{ checkAndShowLastOrderBanner(); }catch(e){}
    if(street === "unk"){ try{ ssToast("⚠️ راجع العنوان: الشارع مش في القايمة", true); }catch(e){} }
  }
  /* toglie dal testo degli ARTICOLI le frasi-dati arabe, così non diventano prodotti */
  function stripAr(text){
    var t = String(text || ""); if(!hasAr(t)) return t;
    var R = function(rx){ t = t.replace(rx, " "); };
    R(/(?:باسم|اسمي|الاسم|على اسم|علي اسم|بإسم|بأسم)\s+[^\s\d]+(?:\s+[^\s\d]+)?/g);
    R(/(?:فيا|شارع|فيالي|بيازا)\s+(?:[^\s\d]+\s+){0,3}?[^\s\d]+\s+\d{1,3}[a-zA-Z]?/g);
    R(/(?:هيدفع|يدفع|هدفع|بيدفع|معاه|معايا|الباقي من|باقي من|باقي)\s*(?:ب|من )?\s*(?:\d{1,3}|[^\s\d]+)(?:\s+(?:يورو|اورو))?/g);
    R(/(?:^|\s)(?:كارت|كارتا|كارته|بطاقه|بطاقة|فيزا|بانكومات|كاش|نقدي|نقدا|كونتانتي|توصيل|ديليفري|دليفري|استلام)(?=\s|$)/g);
    R(/(?:الساعه|الساعة)\s*\d{1,2}(?::\d{2})?/g);
    return t.replace(/\s+/g, " ").trim() || t;
  }
  try{
    if(typeof bpAddExtractCustomerLayer === 'function') bpAddExtractCustomerLayer(30, function(raw, next){
      var r = next(raw), t = String(raw == null ? "" : raw);
      try{ if(typeof bpFeat !== "function" || bpFeat("sameSentence")){ if(hasAr(t)) fillAr(t); else fillIt(t); } }catch(e){ try{ bpWarn(e); }catch(_){} }
      return r;
    });
    else console.error('[bp] bpAddExtractCustomerLayer mancante: dati dalla stessa frase (v54) non attivo');
    var _fo = bpVoiceIsFullOrder;
    bpVoiceIsFullOrder = function(t){
      if(_fo.apply(this, arguments)) return true;
      var s = String(t || "");
      if(typeof bpFeat === "function" && !bpFeat("sameSentence")) return false;
      return /(?:باسم|اسمي|على اسم|علي اسم|كارت|كاش|الساعة|الساعه|استلام|شارع|فيا\s)/.test(s) || /\b(?:a\s+nome|mi\s+chiamo|sono\s+[A-Z])/.test(s);
    };
    window.bpVoiceIsFullOrder = bpVoiceIsFullOrder;
    if(typeof bpAddSpokenLayer === 'function') bpAddSpokenLayer(90, function(t, isAuto, next){ return next((typeof bpFeat !== "function" || bpFeat("sameSentence")) ? stripAr(t) : t, isAuto); });
    else console.error('[bp] bpAddSpokenLayer mancante: dati arabi stessa frase non attivi');
  }catch(e){ try{ bpWarn(e); }catch(_){} }
})();
