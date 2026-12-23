/* b38.256 · Ordini: زرار «⋯ Altro» بيضم (Giro / Reclami / Schermo pizzaiolo / Forno / Buoni / Giri suggeriti).
   الأزرار نفسها وhandlers بتاعتها ما اتغيّرتش؛ CSS بس بيخفيها لحد ما تفتح الزرار. الحالة محفوظة على الجهاز.
   مفاتيح الرجوع: bp_ord_compact='0' (الشكل القديم كله) · bp_ios_cv='0' (إصلاح الآيفون). */
(function(){
 if(window.__bpOrdMore) return; window.__bpOrdMore = 1;
 var root = document.documentElement, LS = 'bp_ord_more';
 function ls(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
 if(ls('bp_ord_compact') === '0') root.classList.add('bp-ord-compact-off');
 if(ls('bp_ios_cv') === '0') root.classList.add('bp-ios-cv-old');
 if(ls(LS) === '1' && !(window.matchMedia && matchMedia('(max-width:820px)').matches && ls('bp_ord_ui') !== '0')) root.classList.add('bp-om-open');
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

/* b38.257 · آيفون: «كل ما أدوس يطلعني لفوق». الشبكة بتتبنى من جديد بعد أي لمسة (عدّادات السلة) والبلاطات الجديدة بتبدأ أقصر
   لحد ما صورها تتحمّل، فـSafari بيقصّ السكرول لفوق ومبيرجعش. بنحفظ آخر مكان سكرول للي حاوي الشبكة، ولو نزل فجأة بعد إعادة البناء
   (من غير ما صاحب الجهاز يسحب) بنرجّعه كذا مرة لحد ما الصور تستقر. iOS بس. إيقاف: bp_ios_scroll='0'. تجربة في غير iOS: bp_ios_scroll='1'. */
(function(){
 function ls(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
 var ios = false; try{ ios = !!(window.CSS && CSS.supports && CSS.supports('-webkit-touch-callout', 'none')); }catch(e){}
 var f = ls('bp_ios_scroll'); if(f === '0' || (!ios && f !== '1')) return;
 var saved = null, until = 0, moved = false;
 function grid(){ return document.getElementById('bpmGrid'); }
 document.addEventListener('scroll', function(e){
  var el = e.target, g = grid(); if(!el || !g) return;
  if(Date.now() < until){ return; }
  if(el.nodeType === 9){ saved = {win: true, top: window.pageYOffset || document.documentElement.scrollTop || 0}; return; } /* b38.265: su iPhone scorre la pagina intera */
  if(el.nodeType === 1 && (el === g || el.contains(g))) saved = {el: el, top: el.scrollTop};
 }, true);
 ['touchmove', 'wheel'].forEach(function(n){ document.addEventListener(n, function(){ if(Date.now() < until) moved = true; }, {capture: true, passive: true}); });
 function restore(){
  if(moved || !saved || saved.top < 40) return;
  if(saved.win){ var y = window.pageYOffset || document.documentElement.scrollTop || 0; if(y < saved.top - 40) window.scrollTo(0, saved.top); return; }
  if(!saved.el.isConnected) return;
  if(saved.el.scrollTop < saved.top - 40) saved.el.scrollTop = saved.top;
 }
 function hit(){
  moved = false; until = Date.now() + 1500; restore();
  requestAnimationFrame(restore); [120, 400, 900, 1400].forEach(function(t){ setTimeout(restore, t); });
 }
 function start(){
  var root2 = document.getElementById('newTab') || document.body;
  new MutationObserver(function(ml){
   for(var i = 0; i < ml.length; i++){ var t = ml[i].target; if(t && t.id === 'bpmGrid'){ hit(); return; } }
  }).observe(root2, {childList: true, subtree: true});
  root2.addEventListener('load', function(e){ if(Date.now() < until && e.target && e.target.tagName === 'IMG') restore(); }, true);
 }
 if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
