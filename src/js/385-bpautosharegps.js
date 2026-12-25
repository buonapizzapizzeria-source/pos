/* b38.342 · «In consegna» -> la posizione dell'autista viene condivisa da sola (cosi' il cliente vede la mappa su track.html). Avvolge updateOrderStatus e markRouteInConsegna senza toccarli. */
(function(){
 function hook(name, isOk){
  try{
   var f = window[name]; if(typeof f !== 'function' || f.__bpAuto) return;
   var w = async function(){
    var r = await f.apply(this, arguments);
    try{ if(isOk(arguments, r) && window.bpDriverShareAuto) window.bpDriverShareAuto(name==='updateOrderStatus'?arguments[0]:null); }catch(e){}
    return r;
   };
   w.__bpAuto = true; window[name] = w;
  }catch(e){ console.warn('[bp] autoshare', e); }
 }
 hook('updateOrderStatus', function(a, r){ return a[1] === 'In consegna' && r !== false; });
 hook('markRouteInConsegna', function(){ return true; });
})();
