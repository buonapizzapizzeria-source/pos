
/* v55: «due diavola senza lattosio» / «una margherita senza glutine» nella STESSA frase: l'extra va sulla pizza detta subito prima */
(function(){
  if(window.__bp55) return; window.__bp55 = 1;
  try{
    if(typeof bpAddArParseLayer === 'function') bpAddArParseLayer(30, function(t, next){
      var txt = String(t == null ? "" : t);
      if(!window.bpDietSrc || (typeof bpFeat === "function" && !bpFeat("chefCtx"))) return next(txt);
      var src = "(?:" + window.bpDietSrc.lat + "|" + window.bpDietSrc.glu + ")";
      if(!new RegExp(src, "i").test(txt)) return next(txt);
      var rx = new RegExp(src, "gi"), parts = [], marks = [], last = 0, m;
      while((m = rx.exec(txt))){ parts.push(txt.slice(last, m.index)); marks.push(m[0]); last = m.index + m[0].length; if(m[0].length === 0) rx.lastIndex++; }
      parts.push(txt.slice(last));
      var cum = "", tg = [], i;
      for(i = 0; i < marks.length; i++){
        cum += " " + parts[i];
        var pre = next(cum.trim());
        tg.push({idx: (pre ? pre.length : 0) - 1, kind: /lattos|lactos|لاكتوز|لاتوز|لاكتوس/i.test(marks[i]) ? "lat" : "glu"});
      }
      cum += " " + parts[marks.length];
      var res = next(cum.trim());
      tg.forEach(function(x){
        var it = res && res[x.idx];
        if(!it || it.choice || it.half || !it.p || !/pizz/i.test(String(it.p.category || it.p.name || ""))) return;
        var nm = window.bpSpecialName ? window.bpSpecialName(x.kind) : (x.kind === "lat" ? "Mozzarella senza lattosio" : "Senza glutine");
        it.add = (it.add || []).filter(function(a){ return x.kind !== "glu" || !/integrale/i.test(a); });
        if(it.add.map(function(a){ return String(a).toLowerCase(); }).indexOf(nm.toLowerCase()) < 0) it.add.push(nm);
      });
      return res;
    });
    else console.error('[bp] bpAddArParseLayer mancante: lattosio/glutine nella stessa frase non attivi');
  }catch(e){ try{ bpWarn(e); }catch(_){} }
})();
