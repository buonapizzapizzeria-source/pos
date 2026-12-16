
/* promemoria: testo a capo, altezza = logo, tutti i nomi visibili (font adattato) */
(function(){
 function fit(el){
 try{
 var t = el.firstElementChild; if(!t || !el.clientHeight) return;
 var hi = 16, lo = 6, best = lo;
 while(hi - lo > .25){
 var mid = (hi + lo) / 2; t.style.setProperty('--fs', mid + 'px');
 if(t.scrollHeight <= el.clientHeight + 1 && t.scrollWidth <= el.clientWidth + 1){ best = mid; lo = mid; } else hi = mid;
 }
 t.style.setProperty('--fs', best + 'px');
 }catch(e){}
 }
 var ro = (typeof ResizeObserver !== 'undefined') ? new ResizeObserver(function(es){ es.forEach(function(e){ fit(e.target); }); }) : null;
 function scan(root){
 (root.querySelectorAll ? root.querySelectorAll('.rc-menu-fit:not([data-fit])') : []).forEach(function(el){
 el.setAttribute('data-fit', '1'); fit(el); if(ro) ro.observe(el);
 });
 }
 var pend = new Set(), raf = 0;
 function flush(){ raf = 0; var arr = Array.from(pend); pend.clear(); arr.forEach(function(n){ if(n.isConnected) scan(n); }); }
 new MutationObserver(function(ms){
 for(var i = 0; i < ms.length; i++){ var an = ms[i].addedNodes; for(var j = 0; j < an.length; j++){ var n = an[j]; if(n.nodeType === 1 && n.childElementCount + (n.matches && n.matches('.rc-menu-fit') ? 1 : 0) > 0) pend.add(n.matches && n.matches('.rc-menu-fit') && n.parentNode ? n.parentNode : n); } }
 if(pend.size && !raf) raf = requestAnimationFrame(flush);
 }).observe(document.documentElement, {childList: true, subtree: true});
 function all(){ document.querySelectorAll('.rc-menu-fit').forEach(fit); }
 window.addEventListener('beforeprint', all); window.addEventListener('afterprint', all);
 document.addEventListener('DOMContentLoaded', function(){ scan(document); });
})();
