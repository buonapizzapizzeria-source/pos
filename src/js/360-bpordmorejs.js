/* b38.256 · Ordini: زرار «⋯ Altro» بيضم (Giro / Reclami / Schermo pizzaiolo / Forno / Buoni / Giri suggeriti).
   الأزرار نفسها وhandlers بتاعتها ما اتغيّرتش؛ CSS بس بيخفيها لحد ما تفتح الزرار. الحالة محفوظة على الجهاز.
   مفاتيح الرجوع: bp_ord_compact='0' (الشكل القديم كله) · bp_ios_cv='0' (إصلاح الآيفون). */
(function(){
 if(window.__bpOrdMore) return; window.__bpOrdMore = 1;
 var root = document.documentElement, LS = 'bp_ord_more';
 function ls(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
 if(ls('bp_ord_compact') === '0') root.classList.add('bp-ord-compact-off');
 if(ls('bp_ios_cv') === '0') root.classList.add('bp-ios-cv-old');
 if(ls(LS) === '1') root.classList.add('bp-om-open');
 function paint(b){
  var open = root.classList.contains('bp-om-open'), t = open ? '✕ Chiudi' : '⋯ Altro';
  if(b.textContent !== t) b.textContent = t;
  var a = open ? 'true' : 'false'; if(b.getAttribute('aria-expanded') !== a) b.setAttribute('aria-expanded', a);
 }
 function toggle(){
  root.classList.toggle('bp-om-open');
  try{ localStorage.setItem(LS, root.classList.contains('bp-om-open') ? '1' : '0'); }catch(e){}
  var b = document.getElementById('bpOrdMoreBtn'); if(b) paint(b);
 }
 function ensure(){
  var t = document.getElementById('ordersTab'); if(!t) return;
  var tl = t.querySelector('.topline'); if(!tl) return;
  var b = document.getElementById('bpOrdMoreBtn');
  if(!b){
   var ref = tl.querySelector('button[onclick="loadOrders()"]'); if(!ref || !ref.parentNode) return;
   b = document.createElement('button'); b.type = 'button'; b.id = 'bpOrdMoreBtn'; b.className = 'secondary btn-sm';
   b.setAttribute('data-noar', '1'); b.addEventListener('click', toggle);
   ref.parentNode.insertBefore(b, ref.nextSibling);
  }
  paint(b);
 }
 function start(){
  ensure();
  var tl = document.querySelector('#ordersTab .topline');
  if(tl && window.MutationObserver) new MutationObserver(ensure).observe(tl, {childList: true, subtree: true});
 }
 if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
