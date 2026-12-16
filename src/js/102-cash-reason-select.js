
/* Motivo movimento di cassa: menu a tendina + "Altro" */
(function(){
 if(window.__bpReasonSel) return; window.__bpReasonSel = 1;
 function g(id){ return document.getElementById(id); }
 document.addEventListener('change', function(e){
  if(!e.target || e.target.id !== 'csMvReasonSel') return;
  var i = g('csMvReason'); if(!i) return;
  if(e.target.value === '__other__'){ i.value = ''; i.style.display = ''; try{ i.focus(); }catch(_){} }
  else { i.value = e.target.value; i.style.display = 'none'; }
 });
 var orig = window.csAddMove;
 if(typeof orig === 'function'){
  window.csAddMove = async function(){
   var r = await orig.apply(this, arguments);
   var sel = g('csMvReasonSel'), i = g('csMvReason');
   if(sel && i && !i.value){ sel.value = ''; i.style.display = 'none'; }
   return r;
  };
 }
})();
