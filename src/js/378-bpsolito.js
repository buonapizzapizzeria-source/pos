/* ===== b38.312 · «Il solito» =====
   Quando nel form c'e' un telefono di un cliente con ordini precedenti compare un bottone grande: ripete l'ordine che ha fatto piu' volte
   (o l'ultimo se non ce n'e' uno ripetuto). Usa repeatOrderIntoCart esistente (salta gli esauriti, rispetta tutti i livelli). Non scrive nel database. */
(function(){
 'use strict';
 if(window.__bpSolito) return; window.__bpSolito = 1;
 function K(p){ return String(p || '').replace(/\D/g, '').slice(-9); }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
 function pick(){
  var ph = document.getElementById('phone'), k = K(ph && ph.value); if(k.length < 9) return null;
  var groups = {}, n = 0;
  (orders || []).forEach(function(o){
   if(!o || K(o.phone || o.customer_phone) !== k || (typeof normStatus === 'function' && normStatus(o.status) === 'Annullato')) return;
   var items = (itemsByOrder.get(o.id) || []).filter(function(i){ return !(typeof bpIsSvc === 'function' && bpIsSvc(i.product_name)); });
   if(!items.length) return; n++;
   var sig = items.map(function(i){ return String(i.product_name) + '|' + (i.size || 'Normale') + '|' + (i.quantity || 1); }).sort().join(';');
   var g = groups[sig] || (groups[sig] = {c: 0, o: o, items: items}); g.c++;
   if(String(o.created_at) > String(g.o.created_at)) { g.o = o; g.items = items; }
  });
  if(!n) return null;
  var best = null; Object.keys(groups).forEach(function(s){ var g = groups[s]; if(!best || g.c > best.c || (g.c === best.c && String(g.o.created_at) > String(best.o.created_at))) best = g; });
  return best;
 }
 function paint(){
  var host = document.getElementById('bpSolito'), anchor = document.getElementById('b52Time') || document.getElementById('customerLastOrderBanner') || null;
  var cartN = 0; try{ cartN = cart && cart.size || 0; }catch(e){}
  var b = null; try{ if(!cartN && !(typeof editingOrderId !== 'undefined' && editingOrderId)) b = pick(); }catch(e){}
  if(!b){ if(host) host.remove(); return; }
  var txt = b.items.map(function(i){ return (i.quantity || 1) + '× ' + i.product_name + ((i.size && i.size !== 'Normale') ? ' (' + i.size + ')' : ''); }).join(' · ');
  var label = b.c >= 2 ? '⭐ Il solito' : '🔁 Come l’ultima volta', sub = b.c >= 2 ? ' · ' + b.c + ' volte' : '';
  var sig = label + sub + txt;
  if(host && host.__sig === sig) return;
  if(!host){
   if(!anchor || !anchor.parentNode) return;
   host = document.createElement('div'); host.id = 'bpSolito'; host.className = 'no-print'; anchor.parentNode.insertBefore(host, anchor);
   host.addEventListener('click', function(e){ if(!e.target.closest('button')) return; var x = pick(); if(!x) return; try{ repeatOrderIntoCart(x.o, x.items, false); }catch(er){ try{ bpWarn(er); }catch(_){} } });
  }
  host.__sig = sig;
  host.innerHTML = '<button type="button"><b>' + label + sub + '</b><span>' + E(txt) + '</span></button>';
 }
 setInterval(function(){ try{ paint(); }catch(e){} }, 1500);
 var st = document.createElement('style');
 st.textContent = '#bpSolito{margin:6px 0}#bpSolito button{width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 14px;border:3px solid #f79009;border-radius:14px;background:#fff7e6;color:#7a2e0e;text-align:start;font-size:14px;line-height:1.25}#bpSolito b{font-size:17px;font-weight:900}#bpSolito span{font-weight:700;color:#344054}';
 document.head.appendChild(st);
})();
