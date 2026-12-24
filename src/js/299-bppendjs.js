
(function(){
 'use strict';
 var OPEN={'Nuovo':1,'In preparazione':1,'Pronto':1,'In consegna':1};
 function e(i){return document.getElementById(i)}
 function eur(n){try{return euro(n)}catch(x){return '€ '+Number(n).toFixed(2).replace('.',',')}}
 function isDel(o){var t=String(o.order_type||'').toLowerCase();return /consegna|domicilio/.test(t)}
 function pend(list){
  var r={n:0,tot:0,dn:0,dt:0,on:0,ot:0,rows:[]};
  (list||[]).forEach(function(o){
   var st; try{st=normStatus(o.status)}catch(x){st=o.status}
   if(!OPEN[st]) return;
   if(!String(o.payment_method||'').toLowerCase().includes('contanti')) return;
   if(BP_PAID_RE.test(String(o.notes||''))) return; /* b38.33: già PAGATO = incassato */
   var t=bpNet(o); if(!t) return; r.n++; r.tot+=t;
   if(isDel(o)){r.dn++;r.dt+=t}else{r.on++;r.ot+=t}
   r.rows.push({o:o,t:t,d:isDel(o),st:st});
  });
  r.tot=Math.round(r.tot*100)/100;r.dt=Math.round(r.dt*100)/100;r.ot=Math.round(r.ot*100)/100;
  return r;
 }
 function chips(r){
  if(!r.rows.length) return '';
  return '<div class="chips">'+r.rows.slice(0,12).map(function(x){
   var tm=''; try{tm=splitTimeAndNotes(x.o.notes).time||''}catch(z){}
   return '<span class="chip'+(x.d?' d':'')+'">'+(x.d?'🛵':'🛍️')+' #'+x.o.id+' · '+eur(x.t)+(tm?' · '+tm:'')+' · '+x.st+'</span>';
  }).join('')+'</div>';
 }
 function body(r,expected){
  var h='<div class="r"><span>⏳ <b>Contanti non ancora incassati</b><div class="sub">ordini in contanti non Completato e senza «PAGATO» (non è ancora entrata la cassa)</div></span><b class="n">'+eur(r.tot)+'</b></div>';
  h+='<div class="r sub"><span>🛵 Consegne: '+r.dn+' · '+eur(r.dt)+'</span><span>🛍️ Altri: '+r.on+' · '+eur(r.ot)+'</span></div>';
  if(expected!=null) h+='<div class="r real"><span>💵 Atteso nel cassetto (questi non sono contati)</span><span>'+eur(expected)+'</span></div>';
  return h+chips(r);
 }
 /* ---- Cassa ---- */
 window.bpCsPend=function(expected){
  var hero=document.querySelector('#csClosePanel .ux-hero'); if(!hero) return;
  var b=e('csPendBox'); if(!b){b=document.createElement('div');b.id='csPendBox';b.className='bp-pend';hero.parentNode.insertBefore(b,hero.nextSibling)}
  var r=pend(typeof cassaDayOrders!=='undefined'?cassaDayOrders:[]);
  b.classList.toggle('zero',!r.n);
  b.innerHTML=r.n?body(r,expected):'✅ Nessun contante in sospeso: tutti gli ordini in contanti risultano incassati.';
 };
 /* ---- Storico ---- */
 function storico(){
  var tab=e('allTab'); if(!tab||tab.classList.contains('hidden')) return;
  var b=e('bpPendStrip'); if(!b){var top=tab.querySelector('.topline'); if(!top) return; b=document.createElement('div');b.id='bpPendStrip';b.className='bp-pend';top.parentNode.insertBefore(b,top.nextSibling)}
  var r=pend(typeof orders!=='undefined'?orders:[]);
  var sig=r.n+'|'+r.tot+'|'+r.rows.map(function(x){return x.o.id+x.st}).join(',');
  if(b.__sig===sig) return; b.__sig=sig;
  b.classList.toggle('zero',!r.n);
  b.innerHTML=r.n?body(r,null):'✅ Nessun contante in sospeso.';
 }
 setInterval(function(){try{storico()}catch(x){}},2000);
})();
