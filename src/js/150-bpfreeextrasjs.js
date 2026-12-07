
/* ===== Extra GRATIS automatici: "Patatine" nel Panino Kebab / Piadina Kebab (sulla pizza resta a pagamento) =====
   Per aggiungere altre regole gratuite basta aggiungere una riga a BP_FREE_EXTRAS:
   {kinds: [tipi di prodotto: 'panino' | 'piadina' | 'pizza' | 'altro'], name: /parte del nome/i, ings: /parte dell'ingrediente/} */
(function(){
 'use strict';
 var BP_FREE_EXTRAS = window.BP_FREE_EXTRAS = window.BP_FREE_EXTRAS || [
  {kinds: ['panino', 'piadina'], name: /kebab|kebap|d[o\u00f6]ner/i, ings: /^patat/}
 ];
 function kindOf(it){ try{ return getProductKind({name: it.name, category: it.category}); }catch(e){ return ''; } }
 function norm(){
  try{
   cart.forEach(function(it){
    var rule = null;
    BP_FREE_EXTRAS.forEach(function(r){ if(r.kinds.indexOf(kindOf(it)) >= 0 && r.name.test(String(it.name || ''))) rule = r; });
    if(!rule || !Array.isArray(it.addedIngs)){ if(it.__pfEx !== undefined) delete it.__pfEx; return; }
    var free = 0;
    it.addedIngs.forEach(function(a){ if(rule.ings.test(ingNorm(a))) free += Number(ingPrice(a)) || 0; });
    if(free <= 0){ if(it.__pfEx !== undefined) delete it.__pfEx; return; }
    var ex = Number(it.extraPrice) || 0;
    if(it.__pfEx !== undefined && Math.abs(ex - it.__pfEx) < 0.001) return; /* gia' scontato */
    if(ex + 0.001 < free) return;
    it.extraPrice = Math.round((ex - free) * 100) / 100;
    it.price = Math.round(((Number(it.basePrice) || 0) + it.extraPrice) * 100) / 100;
    it.__pfEx = it.extraPrice;
   });
  }catch(e){ try{ console.warn('[bp] extra gratis', e); }catch(_){} }
 }
 window.bpFreeExtrasNormalize = norm;
 
 bpCartBefore(function(){ norm();  });
 try{ norm(); }catch(e){}
})();
