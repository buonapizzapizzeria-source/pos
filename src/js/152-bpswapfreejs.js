
/* ===== b38.54 · Cambio ingrediente gratis: se un ingrediente ESAURITO viene tolto e al suo posto ne viene messo un altro, l'extra non si paga (stesso prezzo della pizza) ===== */
(function(){
 'use strict';
 function norm(){
  try{
   var off = window.bpIngIsOff; if(typeof off !== 'function') return;
   cart.forEach(function(it){
    if(!it) return;
    var rem = Array.isArray(it.removedIngs) ? it.removedIngs : [], add = Array.isArray(it.addedIngs) ? it.addedIngs : [];
    var outs = rem.filter(function(n){ try{ return off(n); }catch(e){ return false; } });
    var n = Math.min(outs.length, add.length), free = 0, k;
    if(it.__pfEx !== undefined) n = 0; /* regola extra-gratis kebab gia' attiva: non sovrapporre */
    var pri = (it.__swapIns || []).filter(function(a){ return add.indexOf(a) >= 0; }), ord = pri.concat(add.filter(function(a){ return pri.indexOf(a) < 0; }));
    for(k = 0; k < n; k++) free += Number(ingPrice(ord[k])) || 0;
    free = Math.round(free * 100) / 100;
    if(free <= 0){ if(it.__swEx !== undefined){ delete it.__swEx; delete it.__swFree; } return; }
    var ex = Number(it.extraPrice) || 0;
    if(it.__swEx !== undefined && Math.abs(ex - it.__swEx) < 0.001) return; /* gia' scontato */
    if(ex + 0.001 < free) return;
    it.extraPrice = Math.round((ex - free) * 100) / 100;
    it.price = Math.round(((Number(it.basePrice) || 0) + it.extraPrice) * 100) / 100;
    it.__swEx = it.extraPrice; it.__swFree = free;
   });
  }catch(e){ try{ console.warn('[bp] cambio ingrediente gratis', e); }catch(_){} }
 }
 window.bpSwapFreeNormalize = norm;
 bpCartBefore(function(){ norm(); });
 try{ norm(); }catch(e){}
})();
