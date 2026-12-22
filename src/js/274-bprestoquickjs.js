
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

/* b38.425: dal resto, un tocco sulle cose piccole (fino a 2 €): si aggiunge e la finestra si chiude */
(function(){
 var MAX=2;
 function T(it,ar){return window.bpL?bpL(it,ar):it}
 function list(){
  var rank=function(p){return /bevand/i.test(p.category||'')?0:/snack|dolc/i.test(p.category||'')?1:2};
  return getActiveMenu().filter(function(p){var v=Number(p.price_normal);return v>0&&v<=MAX+0.001})
   .sort(function(a,b){return rank(a)-rank(b)||Number(a.price_normal)-Number(b.price_normal)||String(a.name).localeCompare(String(b.name),'it')});
 }
 function close(){var w=el('bpSmall');if(w)w.remove()}
 function open(){
  close();
  var l=list(),w=document.createElement('div');w.id='bpSmall';w.className='no-print';w.setAttribute('data-noar','1');w.dir=T('ltr','rtl');
  w.innerHTML='<div class="sm-box"><div class="sm-h"><b>🥤 '+T('Fino a 2 €','لحد 2 €')+'</b><button type="button" class="sm-x" aria-label="chiudi">✕</button></div><div class="sm-g"></div></div>';
  var g=w.querySelector('.sm-g');
  l.forEach(function(p){var b=document.createElement('button');b.type='button';b.className='sm-i';var n=document.createElement('span');n.textContent=p.name;var pr=document.createElement('b');pr.textContent=euro(p.price_normal);b.appendChild(n);b.appendChild(pr);
   b.onclick=function(){close();try{ssCartAdd(p,'Normale',1,[],[]);renderCart();bpFlash('✅ '+p.name)}catch(e){console.warn('[small]',e)}};g.appendChild(b)});
  if(!l.length)g.textContent=T('Nessun prodotto fino a 2 €','مفيش حاجة بـ 2 € أو أقل');
  w.onclick=function(e){if(e.target===w||e.target.closest('.sm-x'))close()};
  document.body.appendChild(w);
 }
 window.bpSmallItems=open;
 function button(id,after){
  var b=el(id);
  if(!b&&after){b=document.createElement('button');b.type='button';b.id=id;b.className='bp-smallbtn no-print';b.setAttribute('data-noar','1');b.onclick=function(e){e.preventDefault();open()};after.parentNode.insertBefore(b,after.nextSibling)}
  return b;
 }
 function paint(){
  var t=cart.size?getGrandTotal():0,show=t>0&&el('payment').value==='Contanti';
  /* sotto i tagli del totale e anche nella finestra del resto */
  [['bpSmallBtn',el('bpRestoStrip')],['bpSmallBtn2',el('bpCashNote')]].forEach(function(x){
   var b=button(x[0],x[1]);if(!b)return;var hide=!show||(x[0]==='bpSmallBtn'&&el('bpRestoStrip').hidden);
   if(b.hidden!==hide)b.hidden=hide;var tx='🥤 '+T('Aggiungi fino a 2 €','زوّد حاجة لحد 2 €');if(b.textContent!==tx)b.textContent=tx;
  });
 }
 setInterval(function(){try{paint()}catch(e){console.warn('[small]',e)}},400);
})();

