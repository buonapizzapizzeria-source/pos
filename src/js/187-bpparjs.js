
(function(){
 'use strict';
 function E(id){return document.getElementById(id);}
 function $(s,r){return (r||document).querySelector(s);}
 function clone(v){try{return structuredClone(v);}catch(e){return JSON.parse(JSON.stringify(v));}}
 function flash(m,bad){try{bpFlash(m,bad);}catch(e){}}
 function vib(n){try{navigator.vibrate&&navigator.vibrate(n||12);}catch(e){}}
 function lsGet(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}}
 function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}

 /* =================== 1) ORDINI PARALLELI =================== */
 var KEY='bp_par_v1',COLORS=['#1570ef','#f79009','#7a5af8','#16a34a'],MAXL=4;
 var FIELDS=['customer','phone','address','notes','type','payment','cashGivenInput','deliveryHour','deliveryMinute','tableNo','extraAmountInput','discountAmountInput','orderScheduledDate'];
 var S={n:2,a:0,s:[null,null,null,null]},DEF={},bar=null,lastSig='',inited=false;

 function liveHas(){
  try{if(cart.size)return true;}catch(e){}
  return !!((E('customer')&&E('customer').value.trim())||(E('phone')&&E('phone').value.trim())||(E('address')&&E('address').value.trim())||(E('notes')&&E('notes').value.trim()));
 }
 function capture(){
  var f={};FIELDS.forEach(function(id){var x=E(id);if(x)f[id]=x.value;});
  var sc=E('orderIsScheduled');f.__sched=!!(sc&&sc.checked);
  var c=[],n=0,tot=0;try{cart.forEach(function(v,k){c.push([k,clone(v)]);n+=Number(v.qty||0);});}catch(e){}
  try{tot=getGrandTotal();}catch(e){}
  return {f:f,c:c,n:n,tot:tot,t:Date.now(),label:(f.customer||'').trim()||(f.phone||'').trim()||''};
 }
 function blank(){
  window.__noPref=1;
  try{cart.clear();}catch(e){}
  FIELDS.forEach(function(id){var x=E(id);if(!x)return;x.value=(id in DEF)?DEF[id]:'';});
  ['voiceSmartInput'].forEach(function(id){var x=E(id);if(x)x.value='';});
  try{var b=E('customerLastOrderBanner');if(b)b.classList.add('hidden');}catch(e){}
  try{toggleAddress();}catch(e){}try{onPaymentMethodChange();}catch(e){}
  try{var d=E('deliveryHour');if(d)d.value='Prima possibile';onTimeHourChange();}catch(e){}
  try{bpResetSchedule();}catch(e){}
  try{renderCart();}catch(e){console.warn(e);}
  window.__noPref=0;
 }
 function restore(h){
  window.__noPref=1;
  try{cart.clear();}catch(e){}
  try{renderCart();}catch(e){}
  FIELDS.forEach(function(id){var x=E(id);if(x&&id in h.f&&id!=='deliveryMinute'&&id!=='orderScheduledDate')x.value=h.f[id];});
  try{toggleAddress();}catch(e){}try{onPaymentMethodChange();}catch(e){}
  try{onTimeHourChange();var m=E('deliveryMinute');if(m&&h.f.deliveryMinute){if(!Array.prototype.some.call(m.options,function(o){return o.value===h.f.deliveryMinute;})){var op=document.createElement('option');op.value=h.f.deliveryMinute;op.textContent=':'+h.f.deliveryMinute;m.appendChild(op);}m.value=h.f.deliveryMinute;}}catch(e){}
  try{var sc=E('orderIsScheduled'),sd=E('orderScheduledDate');if(sd&&h.f.orderScheduledDate)sd.value=h.f.orderScheduledDate;if(sc){sc.checked=!!h.f.__sched;try{sc.dispatchEvent(new Event('change',{bubbles:true}));}catch(e){}}}catch(e){}
  try{h.c.forEach(function(e){cart.set(e[0],clone(e[1]));});}catch(e){}
  try{renderCart();}catch(e){console.warn(e);}
  window.__noPref=0;
 }
 function editing(){try{return !!editingOrderId;}catch(e){return false;}}
 function persist(){
  var s=S.s.map(function(x,i){return i===S.a?(liveHas()?capture():null):x;});
  lsSet(KEY,{n:S.n,a:S.a,s:s,ts:Date.now()});
 }
 function switchTo(i){
  if(i<0||i>=S.n||i===S.a)return;
  if(editing()){flash('⚠️ Finisci prima la modifica · خلّص التعديل الأول',true);return;}
  S.s[S.a]=liveHas()?capture():null;
  var t=S.s[i];S.a=i;S.s[i]=null;
  if(t)restore(t);else blank();
  persist();draw(true);vib(18);
  flash('① ② ③ ④'.split(' ')[i]+' Ordine '+(i+1)+' · طلب '+(i+1));
 }
 function addLine(){
  if(S.n>=MAXL){flash('Massimo '+MAXL+' ordini · الحد الأقصى '+MAXL,true);return;}
  S.n++;switchTo(S.n-1);
 }
 function ico(t){t=String(t||'').toLowerCase();return /consegn|delivery|domic/.test(t)?' 🛵':/asporto|ritiro|take/.test(t)?' 🥡':/tavol|sala|table/.test(t)?' 🍽️':'';}
 function euroS(v){try{return euro(v);}catch(e){return '€ '+Number(v||0).toFixed(2);}}
 function info(i){
  var live=(i===S.a),d=live?(liveHas()?capture():null):S.s[i];
  if(!d)return {full:false,b:'Nuovo',s:'vuoto · فاضي'};
  var name=d.label||('Ordine '+(i+1));
  return {full:true,b:name+ico(d.f.type),s:(d.n?d.n+' pz · '+euroS(d.tot):'solo dati cliente')};
 }
 function esc2(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
 function draw(force){
  if(!bar)return;
  /* ritira l'ultima linea se vuota e non attiva */
  while(S.n>2&&S.a!==S.n-1&&!S.s[S.n-1])S.n--;
  var h='',inf=[];
  for(var i=0;i<S.n;i++){var f=info(i);inf.push(f);
   h+='<button type="button" class="par-t'+(i===S.a?' on':'')+(f.full?' full':'')+'" data-i="'+i+'" style="--pc:'+COLORS[i]+'" title="Ordine '+(i+1)+'"><span class="par-no">'+(i+1)+'</span><span class="par-tx"><b>'+esc2(f.b)+'</b><small>'+esc2(f.s)+'</small></span></button>';}
  if(S.n<MAXL)h+='<button type="button" class="par-add" data-add title="Nuovo ordine in parallelo · طلب جديد بالتوازي">＋</button>';
  var sig=h+'|'+editing();
  bar.classList.toggle('lock',editing());
  if(force||sig!==lastSig){bar.innerHTML=h;lastSig=sig;}
  try{window.bpPendPaint&&window.bpPendPaint();}catch(e){}
 }
 function build(){
  if(bar&&bar.isConnected)return true;
  var nt=E('newTab');if(!nt)return false;
  var g=$('.grid',nt);if(!g)return false;
  bar=document.createElement('div');bar.id='bpPar';
  bar.addEventListener('click',function(e){
   var t=e.target.closest('.par-t');if(t){switchTo(Number(t.getAttribute('data-i')));return;}
   if(e.target.closest('[data-add]'))addLine();
  });
  nt.insertBefore(bar,g);
  /* memorizza i valori predefiniti del modulo (vuoto) */
  if(!inited){
   inited=true;
   FIELDS.forEach(function(id){var x=E(id);if(x&&x.tagName==='SELECT')DEF[id]=x.value;});
   DEF.deliveryHour='Prima possibile';
   var st=lsGet(KEY,null);
   if(st&&st.ts&&Date.now()-st.ts<12*3600*1000&&Array.isArray(st.s)){
    S.n=Math.max(2,Math.min(MAXL,st.n||2));S.a=Math.min(S.n-1,st.a||0);
    for(var i=0;i<MAXL;i++)S.s[i]=(i!==S.a&&st.s[i]&&st.s[i].f)?st.s[i]:null;
    if(!liveHas()&&st.s[S.a]&&st.s[S.a].f){try{restore(st.s[S.a]);}catch(e){console.warn(e);}}
   }
  }
  draw(true);return true;
 }
 document.addEventListener('keydown',function(e){
  if(!e.altKey||e.ctrlKey||e.metaKey)return;
  var n=parseInt(e.key,10);if(n>=1&&n<=S.n){e.preventDefault();switchTo(n-1);}
 });
 setInterval(function(){try{if(build()){draw();persist();}}catch(e){console.warn(e);}},900);
 /* b38.24: lettura dei tab per il promemoria (bpPendJs) */
 window.bpPar={build:build,free:function(){ /* b38.243: passa a un ordine vuoto (o ne apre uno) senza toccare quello aperto */
   if(!build()||editing())return false;
   if(!liveHas())return true;
   for(var i=0;i<S.n;i++){if(i!==S.a&&!S.s[i]){switchTo(i);return true;}}
   if(S.n>=MAXL)return false;
   addLine();return true;
  },go:switchTo,list:function(){var o=[];if(!inited)return o;for(var i=0;i<S.n;i++){var live=i===S.a;o.push({i:i,active:live,data:live?(liveHas()?capture():null):S.s[i]});}return o;}};

 /* =================== 2) TRASCINA NEL CARRELLO =================== */
 var P=null,D=null,dz=null,swallow=0;
 function kOf(layer){try{var pr=document.createElement('div');pr.style.cssText='position:fixed;left:100px;top:100px;width:100px;height:10px;visibility:hidden;pointer-events:none';layer.appendChild(pr);var w=pr.getBoundingClientRect().width;layer.removeChild(pr);return(w>10&&w<1000)?w/100:1;}catch(e){return 1;}}
 function cartPanel(){return $('#newTab .grid>section.panel:nth-child(2)');}
 function enabled(){
  if(!document.documentElement.classList.contains('pos64'))return false;
  if(document.documentElement.classList.contains('bp-sorting'))return false;
  var R=cartPanel(),g=E('bpmGrid');if(!R||!g)return false;
  var a=R.getBoundingClientRect(),b=g.getBoundingClientRect();
  if(a.width<150||b.width<150||R.offsetParent===null)return false;
  return a.left>=b.right-4||a.right<=b.left+4;   /* affiancati: menu e carrello visibili insieme */
 }
 function syncFlag(){if(document.documentElement.classList.contains('bp-curtain'))return;document.documentElement.classList.toggle('bpd-ok',enabled());}
 setInterval(syncFlag,800);window.addEventListener('resize',syncFlag);window.addEventListener('orientationchange',function(){setTimeout(syncFlag,300);});

 function ensureDz(){
  if(dz&&dz.isConnected)return dz;
  dz=document.createElement('div');dz.id='bpDz';
  dz.innerHTML='<div class="dz-n">⬇ Aggiungi all\'ordine · أضف إلى الطلب</div><div class="dz-x">XL · Maxi</div>';
  ($('#newTab')||document.body).appendChild(dz);return dz;
 }
 function onDown(e){
  if(e.pointerType==='mouse'&&e.button!==0)return;
  if(D||!enabled())return;
  var t=e.target.closest?e.target.closest('#bpmGrid .bpm-tile'):null;if(!t)return;
  if(e.target.closest('.bpm-grip'))return;           /* la maniglia resta per il riordino (manager) */
  P={t:t,x0:e.clientX,y0:e.clientY,touch:e.pointerType!=='mouse',id:e.pointerId};
  document.addEventListener('pointermove',onMove,true);
  document.addEventListener('pointerup',onUp,true);
  document.addEventListener('pointercancel',onCancel,true);
 }
 function unbind(){document.removeEventListener('pointermove',onMove,true);document.removeEventListener('pointerup',onUp,true);document.removeEventListener('pointercancel',onCancel,true);}
 function startDrag(x,y){
  var t=P.t;if(!t.isConnected){P=null;return;}
  var R=cartPanel(),r=t.getBoundingClientRect(),layer=$('#newTab')||document.body,z=kOf(layer);
  var gh=t.cloneNode(true);gh.classList.remove('pop','has');gh.classList.add('bpd-ghost');
  Array.prototype.forEach.call(gh.querySelectorAll('.bpm-n,.bpm-act,.bpm-grip'),function(n){n.remove();});
  gh.style.width=(r.width/z)+'px';gh.style.height=(r.height/z)+'px';gh.style.minHeight='0';
  layer.appendChild(gh);
  var pid=t.getAttribute('data-id'),hasX=!!t.querySelector('[data-a="Maxi"]');
  D={t:t,pid:pid,hasX:hasX,gh:gh,z:z,offX:x-r.left,offY:y-r.top,x:x,y:y,tgt:null};
  t.classList.add('bpd-src');t.addEventListener('touchmove',stopTouch,{passive:false});
  var d=ensureDz(),rr=R.getBoundingClientRect();
  d.style.left=(rr.left/z)+'px';d.style.top=(rr.top/z)+'px';d.style.width=(rr.width/z)+'px';d.style.height=(rr.height/z)+'px';
  d.querySelector('.dz-x').classList.toggle('no',!hasX);
  d.classList.add('on');
  document.documentElement.classList.add('bpd-drag');
  vib(15);paintDrag();
 }
 function hit(){
  var d=D;if(!d)return null;
  var el=document.elementFromPoint(d.x,d.y);
  var tab=el&&el.closest?el.closest('#bpPar .par-t'):null;
  if(tab)return {k:'tab',i:Number(tab.getAttribute('data-i')),el:tab};
  var R=cartPanel();if(!R)return null;var r=R.getBoundingClientRect();
  if(d.x>=r.left&&d.x<=r.right&&d.y>=r.top&&d.y<=r.bottom){
   var x=d.hasX&&d.y>r.top+r.height*0.5;return {k:'cart',size:x?'Maxi':'Normale'};
  }
  return null;
 }
 function paintDrag(){
  var d=D;if(!d)return;
  d.gh.style.left=((d.x-d.offX)/d.z)+'px';d.gh.style.top=((d.y-d.offY)/d.z)+'px';
  var h=hit();d.tgt=h;d.gh.classList.toggle('over',!!h);
  Array.prototype.forEach.call(document.querySelectorAll('#bpPar .par-t.drop'),function(n){n.classList.remove('drop');});
  var n=dz.querySelector('.dz-n'),x=dz.querySelector('.dz-x');
  n.classList.toggle('hot',!!h&&h.k==='cart'&&h.size==='Normale');
  x.classList.toggle('hot',!!h&&h.k==='cart'&&h.size==='Maxi');
  if(h&&h.k==='tab')h.el.classList.add('drop');
 }
 function onMove(e){
  if(D){D.x=e.clientX;D.y=e.clientY;paintDrag();if(e.cancelable)e.preventDefault();return;}
  if(!P)return;
  var dx=e.clientX-P.x0,dy=e.clientY-P.y0,dist=Math.hypot(dx,dy);
  if(!P.touch){if(dist>6)startDrag(e.clientX,e.clientY);return;}
  if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)*1.1){cancelP();return;}   /* sta scorrendo la lista */
  var R=cartPanel(),rr=R?R.getBoundingClientRect():null,tr=P.t.getBoundingClientRect();
  var sign=rr&&(rr.left+rr.width/2)<(tr.left+tr.width/2)?-1:1;
  if(dx*sign>=10&&Math.abs(dx)>=Math.abs(dy)*0.8)startDrag(e.clientX,e.clientY);
 }
 function stopTouch(e){if(D&&e.cancelable)e.preventDefault();}
 function cancelP(){P=null;unbind();}
 function cleanup(){
  if(D){D.t.removeEventListener('touchmove',stopTouch);try{D.gh.remove();}catch(e){}D.t.classList.remove('bpd-src');}
  if(dz)dz.classList.remove('on');
  Array.prototype.forEach.call(document.querySelectorAll('#bpPar .par-t.drop'),function(n){n.classList.remove('drop');});
  document.documentElement.classList.remove('bpd-drag');
  D=null;P=null;unbind();
 }
 function onCancel(){cleanup();}
 function onUp(){
  if(!D){cancelP();return;}
  var d=D,h=d.tgt;swallow=Date.now()+450;
  cleanup();
  if(!h){vib(8);return;}
  try{
   var p=getActiveMenu().filter(function(x){return String(x.id)===String(d.pid);})[0];if(!p)return;
   if(h.k==='tab'&&h.i!==S.a)switchTo(h.i);
   var size=(h.k==='cart')?h.size:'Normale';
   addQuick(p,size);vib(25);
   var R=cartPanel();if(R){R.classList.remove('bpd-pulse');void R.offsetWidth;R.classList.add('bpd-pulse');setTimeout(function(){R.classList.remove('bpd-pulse');},600);}
   flash('✅ '+p.name+(size==='Maxi'?' XL':'')+' → Ordine '+(S.a+1));
  }catch(e){console.warn(e);}
 }
 document.addEventListener('pointerdown',onDown,true);
 /* b38.106: il blocco dello scorrimento si aggancia solo alla piastrella trascinata (startDrag) e si toglie in cleanup */
 document.addEventListener('click',function(e){if(Date.now()<swallow&&e.target.closest&&e.target.closest('.bpm-tile')){e.stopPropagation();e.preventDefault();}},true);
 document.addEventListener('contextmenu',function(e){if(D||P)e.preventDefault();});
})();
