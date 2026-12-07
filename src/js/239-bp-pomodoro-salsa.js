
/* Pomodoro (base pizza) = salsa di pomodoro in bowl d'acciaio con mestolo. Pomodorini / secchi invariati. */
(function(){
 var SRC=(window.__BPI[159]||"");
 function nrm(s){ return String(s==null?"":s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim(); }
 var RX=/^(salsa (di )?)?(pomodoro|pomodori)( pelati?| san marzano)?$|^passata( di pomodoro)?$/;
 function isSalsa(n){ var k=nrm(n); if(!k) return false; if(/pomodorin|ciliegin|datterin|secch|essicc|cherry/.test(k)) return false; return RX.test(k); }
 var HTML='<img class="ing-real" alt="Salsa di pomodoro" decoding="async" src="'+SRC+'">';
 function wrap(fn){
  var o=window[fn]; if(typeof o!=="function") return;
  window[fn]=function(n){ if(isSalsa(n)) return HTML; return o.apply(this,arguments); };
 }
 /* niente override globale: la salsa vale solo per il 1° ingrediente di una pizza (prima della mozzarella) */
 window.bpPomodoroSalsaImg=SRC; window.bpSalsaHtml=HTML; window.bpIsSalsa=isSalsa;
 window.bpSalsaFirst=function(list, isPizza){ try{ var a=(list||[]).slice(); return (isPizza && a.length && isSalsa(a[0])) ? a[0] : null; }catch(e){ return null; } };
})();
