
(function(){ try{
 function $(s,r){ return (r||document).querySelector(s); }
 var MAXN=30;
 function busyMap(){
  var m={};
  try{
   var list=(typeof orders!=='undefined'&&Array.isArray(orders))?orders:[];
   list.forEach(function(o){
    if(!o||o.order_type!=='Tavolo') return;
    var st=(typeof normStatus==='function')?normStatus(o.status):o.status;
    if(st==='Completato'||st==='Annullato') return;
    var t=String(o.table_no||'').trim(); if(t) m[t]=1;
   });
  }catch(e){}
  return m;
 }
 function curNo(){ var t=$('#tableNo'); return t?String(t.value||'').trim():''; }
 function setNo(v){
  var t=$('#tableNo'); if(!t) return;
  t.value=v;
  ['input','change'].forEach(function(ev){ t.dispatchEvent(new Event(ev,{bubbles:true})); });
  label();
 }
 function ensure(){
  var s=$('#bptSheet'); if(s) return s;
  s=document.createElement('div'); s.id='bptSheet';
  s.innerHTML='<div class="bpt-back"></div><div class="bpt-panel"><div class="bpt-head"><b>🍽️ Tavolo · رقم الطاولة</b><button type="button" class="bpt-x">✕</button></div><div class="bpt-leg">🟢 Libero · فاضية &nbsp; 🔴 Occupato · مشغولة</div><div class="bpt-grid" id="bptGrid"></div><div class="bpt-row"><input id="bptIn" type="number" inputmode="numeric" min="1" max="99" placeholder="Altro n°"><button type="button" class="bpt-ok" id="bptOk">OK</button><button type="button" class="bpt-clr" id="bptClr">Senza</button></div></div>';
  document.body.appendChild(s);
  s.querySelector('.bpt-back').onclick=close; s.querySelector('.bpt-x').onclick=close;
  s.addEventListener('click',function(e){
   var b=e.target.closest&&e.target.closest('.bpt-n'); if(!b) return;
   setNo(b.getAttribute('data-n')); close();
  });
  $('#bptOk',s).onclick=function(){ var v=String($('#bptIn',s).value||'').trim(); if(v){ setNo(v); close(); } };
  $('#bptIn',s).addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); $('#bptOk',s).click(); } });
  $('#bptClr',s).onclick=function(){ setNo(''); close(); };
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); });
  return s;
 }
 function open(){
  var s=ensure(), busy=busyMap(), cur=curNo(), h='';
  for(var i=1;i<=MAXN;i++){ var k=String(i); h+='<button type="button" class="bpt-n'+(busy[k]?' busy':'')+(cur===k?' cur':'')+'" data-n="'+k+'">'+k+'</button>'; }
  $('#bptGrid',s).innerHTML=h; $('#bptIn',s).value=(cur&&Number(cur)>MAXN)?cur:'';
  s.classList.add('open'); $('#bptGrid',s).scrollTop=0;
 }
 function close(){ var s=$('#bptSheet'); if(s) s.classList.remove('open'); }
 /* يكتب "Tavolo 5" على الزر بعد الاختيار */
 function label(){
  var b=$('#bpOrder [data-v="Tavolo"] b'), t=$('#type'); if(!b) return;
  var n=curNo(), want=(t&&t.value==='Tavolo'&&n)?('Tavolo '+n):'Tavolo';
  if(b.textContent!==want) b.textContent=want;
 }
 /* دوسة على Tavolo: بعد ما التطبيق يختار النوع، تفتح النافذة (لو الأوردر مش بيتعدّل) */
 document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('#bpOrder [data-v="Tavolo"]'); if(!b) return;
  setTimeout(function(){ var t=$('#type'); if(t&&t.value==='Tavolo') open(); },0);
 });
 setInterval(label,700);
}catch(err){ console.error('[bp] tblpick',err); } })();
