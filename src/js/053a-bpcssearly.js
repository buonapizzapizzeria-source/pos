/* b38.143 · CSS in testa al <body> (passo 3 «ثبات الواجهة»).
   Tutti i blocchi <style> che prima stavano DOPO #app ora sono qui, nello stesso ordine:
   la cascata finale è identica, ma lo stile vale già dal primo disegno.
   Interruttore di ritorno: localStorage.bp_css_early='0' → gli stili restano spenti
   fino a DOMContentLoaded (come prima, quando arrivavano a fine pagina). */
(function(){
 try{
  if(localStorage.getItem('bp_css_early')!=='0') return;
  var list=[].slice.call(document.body.querySelectorAll('style'));
  list.forEach(function(s){s.disabled=true});
  document.addEventListener('DOMContentLoaded',function(){list.forEach(function(s){s.disabled=false})});
  window.__bpCssEarly={off:true,n:list.length};
 }catch(e){}
})();
