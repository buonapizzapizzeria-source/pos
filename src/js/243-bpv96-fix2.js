
/* v96-fix2: telefono a gruppi ("300 000 0000"), "sporto"=asporto, Tavolo (+numero), "maxi"/"normale" latini, nome cliente */
(function(){
  try{ AR_MAXI["maxi"] = 1; AR_MAXI["maxy"] = 1; AR_NORM["normale"] = 1; }catch(e){ bpWarn && bpWarn(e); }
  var NAME_STOP = {};
  ("e ed il lo la le i gli un una uno di del della da per con senza alle alla ore a al in su si no ha paga pago pagato prepagato carta contanti pos totale sconto telefono tel numero cell cellulare via viale piazza corso tavolo tavola asporto sporto consegna domicilio ritiro glovo deliveroo just eat subito maxi normale piccola grande lattina menu pizza pizze kebab piadina panino patatine acqua sprite coca cola fanta birra cliente nome ordine sono mi chiamo cinque sei sette otto nove dieci una due tre quattro")
    .split(" ").forEach(function(w){ NAME_STOP[w] = 1; });
  function okName(w){
    var n = String(w || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if(n.length < 3 || NAME_STOP[n] || /\d/.test(n)) return false;
    try{ if(getActiveMenu().some(function(p){ return ingNorm(p.name).split(" ").indexOf(n) >= 0; })) return false; }catch(e){}
    return true;
  }
  function cleanTail(s){ var a = String(s || "").trim().split(/\s+/); while(a.length && !okName(a[a.length - 1]) ) a.pop(); while(a.length && !okName(a[0])) a.shift(); return a.join(" "); }
  function findName(t){
    var C = "[A-ZÀ-Ù][a-zà-ù'’]{2,}", m, plat = "(?:[Gg]lovo|[Dd]eliveroo|[Jj]ust\\s*-?\\s*[Ee]at)";
    if((m = t.match(new RegExp("\\b(?:a\\s+nome|il\\s+cliente|cliente|mi\\s+chiamo|sono)\\s+(" + C.replace("[A-ZÀ-Ù]", "[A-Za-zÀ-Ùà-ù]") + "(?:\\s+" + C + ")?)", "i")))) { var c1 = cleanTail(m[1]); if(c1) return c1; }
    if((m = t.match(new RegExp("\\b" + plat + "[,\\s]+(" + C + "(?:\\s+" + C + ")?)")))){ var c2 = cleanTail(m[1]); if(c2 && okName(c2.split(" ")[0])) return c2; }
    if((m = t.match(new RegExp("\\b(" + C + "(?:\\s+" + C + ")?)[,\\s]+" + plat + "\\b")))){ var c3 = cleanTail(m[1]); if(c3) return c3; }
    if((m = t.match(new RegExp("\\bper\\s+(" + C + ")(?=[\\s,.]*(?:numero|telefono|tel\\b|cell|\\d))")))){ if(okName(m[1])) return m[1]; }
    if((m = t.match(/\bper\s+([a-zà-ù'’]{3,})(?=\s*,?\s*(?:numero\b|telefono\b|tel\b|cell|via\b|viale\b|piazza\b|corso\b|\d{6,}))/i))){ if(okName(m[1])) return m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase(); }
    if((m = t.match(new RegExp("\\btavol[oa](?:\\s+\\d+)?[,\\s]+(" + C + ")\\b")))){ if(okName(m[1])) return m[1]; }
    if((m = t.match(new RegExp("\\b(" + C + ")[,\\s]+(?:via|viale|piazza|piazzale|corso)\\b")))){ if(okName(m[1])) return m[1]; }
    return "";
  }
  if(typeof bpAddExtractCustomerLayer === 'function') bpAddExtractCustomerLayer(10, function(raw, next){
    var t = String(raw == null ? "" : raw), pre = t;
    /* telefono a gruppi: 300 000 0000 / 300 000 00 00 -> 3000000000 */
    pre = pre.replace(/(?:\+?39[\s.\-]*)?\b3\d{2}(?:[\s.\-]\d{2,4}){2,4}\b/g, function(m){ var d = m.replace(/\D/g, ""); if(d.slice(0,2) === "39" && d.length > 10) d = d.slice(2); return (d.length >= 9 && d.length <= 10) ? d : m; });
    /* "da sporto" (errore di trascrizione di "da asporto") */
    pre = pre.replace(/\b(?:a)?sport[oa]\b/gi, "asporto");
    var res = next(pre);
    try{
      var hasTable = /\btavol[oa]\b/i.test(t);
      var tn = t.match(/\btavol[oa]\s+(?:numero\s+|n\.?\s*)?(\d{1,2})\b/i);
      if(hasTable){
        document.getElementById("type").value = "Tavolo"; try{ toggleAddress(); }catch(e){}
        if(tn && document.getElementById("tableNo")) document.getElementById("tableNo").value = tn[1];
        var ad = document.getElementById("address"); if(ad) ad.value = "";
      }
      if(/\b(?:glovo|deliveroo|just\s*-?\s*eat)\b/i.test(t)){ var ty = document.getElementById("type"); if(ty && ty.value !== "Asporto"){ ty.value = "Asporto"; try{ toggleAddress(); }catch(e){} } }
      var nm = findName(pre);
      var cu = document.getElementById("customer");
      if(cu){ var cur = cleanTail(cu.value); if(nm && (!cur || cur.split(" ").length < nm.split(" ").length || !okName(cur.split(" ")[0]))) cu.value = nm; else if(cur !== cu.value) cu.value = cur; }
    }catch(e){ try{ bpWarn(e); }catch(_){} }
    return res;
  });
  else console.error('[bp] bpAddExtractCustomerLayer mancante: telefono/tavolo/nome (v96-fix2) non attivo');
})();
