
(function(){
 function unlock(openAdv){
  try{
   var h=document.documentElement,l=document.getElementById('loginScreen');
   if(!l||l.classList.contains('hidden')) return;
   ['bp35-kds-on','p64-ticket','p64-voice'].forEach(function(c){ if(h.classList.contains(c)) h.classList.remove(c); });
   var k=document.getElementById('bp35KDS'); if(k) k.remove();
   if(openAdv){ var a=document.getElementById('advancedLoginBox'); if(a&&a.classList.contains('hidden')) a.classList.remove('hidden'); }
   window.scrollTo(0,0);
  }catch(e){}
 }
 var _dl=window.doLogout;
 if(typeof _dl==='function'){window.doLogout=function(){var r=_dl.apply(this,arguments);setTimeout(function(){unlock(true)},0);setTimeout(function(){unlock(false)},300);return r;};}
})();
