
/* Fix Menu (bibita + patatine): ogni riga del carrello con Menu ha la sua chiave "…~m", quindi una pizza normale aggiunta dopo
   NON si fonde più con la riga Menu (prima condividevano la stessa chiave e la nuova diventava Menu). Ogni pizza = oggetto separato. */
(function(){
 if(window.__bpMenuFix) return; window.__bpMenuFix = 1;
 var SKIP = /^(edit-|custom-)/;
 function normalizeMenuKeys(){
  if(typeof cart === 'undefined' || !cart || !cart.size) return false;
  var out = new Map(), changed = false, newActive = null;
  Array.from(cart.entries()).forEach(function(e){
   var k = e[0], it = e[1], base = String(k).replace(/~m$/, ''), want = k;
   if(it && !SKIP.test(base)) want = it.menu ? base + '~m' : base; /* chiave coerente con lo stato Menu della riga */
   if(want !== k){ changed = true; try{ if(typeof activeCartKey !== 'undefined' && activeCartKey === k) newActive = want; }catch(x){} }
   var ex = out.get(want);
   if(ex && ex !== it){ ex.qty = (Number(ex.qty) || 0) + (Number(it.qty) || 0); changed = true; } /* stessa pizza + stesso stato Menu → una sola riga */
   else out.set(want, it);
  });
  if(!changed) return false;
  cart.clear(); out.forEach(function(v, k){ cart.set(k, v); });
  if(newActive){ try{ activeCartKey = newActive; }catch(x){} }
  return true;
 }
 window.bpNormalizeMenuKeys = normalizeMenuKeys;
 var _rc = window.renderCart || (typeof renderCart === 'function' ? renderCart : null);
 if(_rc){ bpCartBefore(function(){ try{ normalizeMenuKeys(); }catch(e){ console.error('[bp] menu keys', e); }  }); }
 /* chiudendo il pannello ordine, lo stato Menu torna sempre spento (anche il pulsante) */
 var _sc = (typeof ssClose === 'function') ? ssClose : null;
 if(_sc){ window.ssClose = ssClose = function(){ var r = _sc.apply(this, arguments); try{ ss.menu = false; }catch(e){} return r; }; }
 try{ normalizeMenuKeys(); }catch(e){}
})();
