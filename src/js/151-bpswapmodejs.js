
/* ===== b38.59 · «Sostituisci» usa la stessa finestra Personalizza (foto, filtri, ricerca): l'ingrediente esaurito e' gia' tolto, i nuovi non si pagano ===== */
(function(){
 'use strict';
 var _ip = ingPrice, _ctx = ssCtx, _cl = ssClose;
 function mode(){ return window.__bpSwapMode || null; }
 ingPrice = function(a){
  var m = mode();
  if(m){ try{ if(!m.orig[ingNorm(a)] && !m.orig[String(a).toLowerCase()]) return 0; }catch(e){} }
  return _ip.apply(this, arguments);
 };
 ssCtx = function(){
  var c = _ctx.apply(this, arguments), m = mode();
  if(!c || !m || ss.mode !== 'cart') return c;
  var it = cart.get(activeCartKey); if(!it) return c;
  var okf = c.ok;
  c.total = function(){ return (Number(it.basePrice) || 0) * (Number(it.qty) || 1); };
  c.ok = function(){
   try{
    var prev = {}; (it.addedIngs || []).forEach(function(n){ prev[String(n)] = 1; });
    it.__swapIns = Array.from(tempAddedIngs).filter(function(n){ return !prev[String(n)]; });
   }catch(e){}
   window.__bpSwapMode = null; /* da qui i prezzi tornano veri: il «gratis» lo applica bpSwapFree (solo quanti sono gli esauriti tolti) */
   okf();
  };
  return c;
 };
 ssClose = function(){ window.__bpSwapMode = null; return _cl.apply(this, arguments); };
})();
