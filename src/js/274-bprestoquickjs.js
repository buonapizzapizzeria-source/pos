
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

/* b38.427: «🥤 X ▸ cambia» del menu = finestrella con le foto delle bibite fino a 2 € */
(function(){
 var MAX=2;
 function T(it,ar){return window.bpL?bpL(it,ar):it}
 /* nome salvato sull'ordine: le 4 storiche restano corte, le altre col nome del listino */
 function val(n){var m=/^(coca zero|coca|fanta|sprite)\b(?!.*grande)/i.exec(String(n).trim());
  return m?m[1].replace(/\b\w/g,function(c){return c.toUpperCase()}):String(n).replace(/[(),+]/g,' ').replace(/\s+/g,' ').trim()}
 function list(){
  var seen={},out=[];
  getActiveMenu().forEach(function(p){var v=Number(p.price_normal);if(!/bevand|bibit|drink/i.test(p.category||'')||!(v>0&&v<=MAX+0.001))return;var k=val(p.name);if(!seen[k]){seen[k]=1;out.push({v:k,p:p})}});
  var r=function(x){var i=['Coca','Coca Zero','Fanta','Sprite'].indexOf(x.v);return i<0?9:i};
  out.sort(function(a,b){return r(a)-r(b)||a.v.localeCompare(b.v,'it')});
  if(!out.length)['Coca','Coca Zero','Fanta','Sprite'].forEach(function(n){out.push({v:n,p:{name:n}})});
  return out;
 }
 function close(){var w=el('bpDrinkPick');if(w)w.remove()}
 window.bpDrinkPick=function(cur,done){
  close();
  var w=document.createElement('div');w.id='bpDrinkPick';w.className='no-print';w.setAttribute('data-noar','1');w.dir=T('ltr','rtl');
  w.innerHTML='<div class="dp-box" role="dialog"><div class="dp-h"><b>'+T('Scegli la bibita','اختار المشروب')+'</b><button type="button" class="dp-x" aria-label="chiudi">✕</button></div><div class="dp-g"></div></div>';
  var g=w.querySelector('.dp-g');
  list().forEach(function(x){
   var b=document.createElement('button');b.type='button';b.className='dp-i'+(x.v===(cur||'Coca')?' on':'');
   var ph='';try{ph=window.bpPhotoSrc?bpPhotoSrc(x.p):''}catch(e){}
   var f=document.createElement('span');f.className='dp-f';
   if(ph){var im=document.createElement('img');im.alt='';im.src=ph;im.onerror=function(){f.textContent='🥤'};f.appendChild(im)}else f.textContent='🥤';
   var n=document.createElement('span');n.className='dp-n';n.textContent=String(x.p.name).replace(/\s*lattina\s*33\s*cl/i,'').replace(/\s+/g,' ');
   b.appendChild(f);b.appendChild(n);b.onclick=function(){close();done(x.v)};g.appendChild(b);
  });
  w.onclick=function(e){if(e.target===w||e.target.closest('.dp-x'))close()};
  document.body.appendChild(w);
 };
})();
