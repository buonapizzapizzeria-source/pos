
(function(){
 var sig='', lastT=null;
 function ensure(){
  var s=el('bpRestoStrip'); if(s) return s;
  var tot=document.querySelector('#newTab .rd-total'); if(!tot) return null;
  s=document.createElement('div'); s.id='bpRestoStrip'; s.hidden=true;
  tot.parentNode.insertBefore(s, tot.nextSibling);
  s.addEventListener('click',function(e){
   var b=e.target.closest('button'); if(!b) return;
   var i=el('cashGivenInput'); i.value=b.getAttribute('data-v'); renderCart();
   i.dispatchEvent(new Event('input',{bubbles:true}));
  });
  return s;
 }
 function paint(){
  var s=ensure(); if(!s) return;
  var t=cart.size?getGrandTotal():0, raw=bpCashRaw();
  /* il totale è salito oltre il taglio scelto: torna alla proposta automatica */
  if(t!==lastT){ lastT=t; if(Number(raw)>0 && t>0 && Number(raw)<t-0.001){ el('cashGivenInput').value=''; raw=''; renderCart(); } }
  var win=el('p64Win'), inWin=win && win.getAttribute('data-open')==='cash' && document.documentElement.classList.contains('pos64');
  var show=t>0 && el('payment').value==='Contanti' && !inWin;
  if(s.hidden===show) s.hidden=!show;
  if(!show) return;
  var cur=bpCashGiven(t), opts=bpRestoShow(t);
  if(cur>=t && cur>0 && raw!=='0' && opts.indexOf(cur)<0){ opts.push(cur); opts.sort(function(a,b){return a-b;}); }
  var h='<button type="button" data-v="0" class="'+(raw==='0'?'on':'')+'"><b>✔ Giusto</b><small>'+euro(t)+'</small></button>';
  opts.forEach(function(v){ h+='<button type="button" data-v="'+v+'" class="'+(raw!=='0'&&cur===v?'on':'')+'"><b>'+v+' €</b><small>resto '+euro(Math.round((v-t)*100)/100)+'</small></button>'; });
  if(h!==sig){ sig=h; s.innerHTML=h; }
 }
 try{ var rc=renderCart; bpCartAfter(function(){  try{paint();}catch(e){console.warn('[resto]',e);} }); }catch(e){ console.warn('[resto]',e); }
 setInterval(function(){ try{paint();}catch(e){console.warn('[resto]',e);} },400);
})();
