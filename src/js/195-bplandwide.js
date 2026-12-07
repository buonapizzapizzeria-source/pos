
/* telefono in orizzontale (app installata/PWA): usa lo stesso layout largo del browser (menu + ordine affiancati, barra a sinistra).
   Per disattivare: localStorage.bp_land_wide='0'.  تليفون أفقي: نفس تخطيط المتصفح (المنيو + الأوردر جنب بعض). */
(function(){
 var W=1100, busy=0, KEY='bp_land_wide';
 var NORMAL0='width=device-width,initial-scale=1,minimum-scale=0.5,maximum-scale=5,user-scalable=yes,viewport-fit=cover';
 function NORMALV(){ return window.bpVpNormal ? window.bpVpNormal() : NORMAL0; }
 var WIDE='width='+W+',minimum-scale=0.3,maximum-scale=5,user-scalable=yes,viewport-fit=cover';
 function wanted(){
  try{ if(localStorage.getItem(KEY)==='0') return false; }catch(e){}
  try{
   var mn=Math.min(screen.width,screen.height), mx=Math.max(screen.width,screen.height);
   return window.matchMedia('(orientation:landscape)').matches && mn<600 && mx<1000;
  }catch(e){ return false; }
 }
 function meta(){
  var m=document.querySelector('meta[name="viewport"]');
  if(!m){ m=document.createElement('meta'); m.setAttribute('name','viewport'); document.head.appendChild(m); }
  return m;
 }
 function apply(){
  if(busy || window.__bpVpHold) return;
  var m=meta(), want=wanted()?WIDE:NORMALV();
  if(m.getAttribute('content')!==want){
   busy=1; m.setAttribute('content',want);
   setTimeout(function(){ busy=0; try{ window.dispatchEvent(new Event('resize')); }catch(e){} },80);
  }
 }
 try{ new MutationObserver(function(){ if(!busy) apply(); }).observe(meta(),{attributes:true,attributeFilter:['content']}); }catch(e){}
 window.addEventListener('orientationchange',function(){ setTimeout(apply,60); setTimeout(apply,400); });
 window.addEventListener('resize',function(){ if(!busy) apply(); });
 window.addEventListener('load',function(){ apply(); setTimeout(apply,600); setTimeout(apply,2000); });
 apply();
})();
