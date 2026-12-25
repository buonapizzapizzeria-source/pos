
/* TABLET: blocca lo zoom a due dita / doppio tocco (un piccolo zoom accidentale taglia i bordi: barra a sinistra, totale a destra, tasti in basso).
   Telefoni: lo zoom resta libero. Per riattivarlo sul tablet: localStorage.bp_allow_zoom='1'.
   تابلت: قفل الزووم بالإصبعين عشان الشاشة متطلعش من الأطراف. */
(function(){
 var KEY='bp_allow_zoom';
 var LOCK='width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
 var FREE='width=device-width,initial-scale=1,minimum-scale=0.5,maximum-scale=5,user-scalable=yes,viewport-fit=cover';
 function isTablet(){
  try{ if(localStorage.getItem(KEY)==='1') return false; }catch(e){}
  try{ return Math.min(screen.width,screen.height)>=600; }catch(e){ return false; }
 }
 /* b38.531: الكيبورد بيقصّر الشاشة على التابلت، فكان بيتحسب «تليفون بالعرض» والخانة تختفي والكيبورد يقفل ويفتح. القياس بقى بمقاس الجهاز نفسه */
 window.bpTabDev=function(){ try{ return Math.min(screen.width,screen.height)>=600; }catch(e){ return false; } };
 window.bpVpNormal=function(){ return isTablet()?LOCK:FREE; };
 function meta(){ return document.querySelector('meta[name="viewport"]'); }
 function put(){ var m=meta(); if(m && m.getAttribute('content')!==window.bpVpNormal()) m.setAttribute('content',window.bpVpNormal()); }
 put();
 /* se la pagina e' gia' zoomata (impostazione "forza zoom" di Chrome), la rimette a 100% */
 var t=0;
 function unzoom(){
  try{
   var vv=window.visualViewport; if(!vv || !isTablet() || vv.scale<=1.02 || t) return;
   var m=meta(); if(!m) return;
   window.__bpVpHold=true;
   m.setAttribute('content','width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no');
   t=setTimeout(function(){ t=0; window.__bpVpHold=false; put(); },250);
  }catch(e){}
 }
 try{ if(window.visualViewport) window.visualViewport.addEventListener('resize',unzoom); }catch(e){}
 window.addEventListener('orientationchange',function(){ setTimeout(unzoom,350); });
 window.addEventListener('pageshow',function(){ put(); setTimeout(unzoom,200); });
})();
