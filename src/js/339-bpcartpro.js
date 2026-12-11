/* b38.136 · Carrello PRO: classe html.bpcp (interruttore Pro/Classico), chip Sconto + Pagamento che aprono fogli. Non tocca salvataggio/stampa/hook. */
(function(){
 if(window.__bpcp) return; window.__bpcp=1;
 var H=document.documentElement;
 function on(){ try{ return localStorage.getItem('bp_cartpro')!=='0'; }catch(e){ return true; } }
 function apply(){ H.classList.toggle('bpcp', on()); var t=document.getElementById('bpCpTog'); if(t) t.classList.toggle('off', !on()); if(!on()) close(); }
 function close(){ H.classList.remove('bpcp-vou','bpcp-paid'); }
 function open(k){ var c='bpcp-'+k; var was=H.classList.contains(c); close(); if(!was){ H.classList.add(c); if(k==='vou'){ setTimeout(function(){ var i=document.getElementById('bpCartCode'); if(i) try{i.focus()}catch(e){} },60); } } }
 function mkBar(){
  var bar=document.getElementById('p64Bar'); if(!bar) return;
  if(!bar.querySelector('[data-bpcp=vou]')){
   var a=document.createElement('button'); a.type='button'; a.setAttribute('data-bpcp','vou'); a.innerHTML='<span>🎟️</span><b>Sconto</b>';
   var b=document.createElement('button'); b.type='button'; b.setAttribute('data-bpcp','paid'); b.innerHTML='<span>💳</span><b>Pagato</b>';
   bar.appendChild(a); bar.appendChild(b);
  }
  if(!document.getElementById('bpcpBk')){
   var k=document.createElement('div'); k.id='bpcpBk'; k.setAttribute('data-bpclose','1'); document.body.appendChild(k);
  }
 }
 function mkTog(){
  var u=document.getElementById('userBar'); if(!u||document.getElementById('bpCpTog')) return;
  var b=document.createElement('button'); b.type='button'; b.id='bpCpTog'; b.title='Carrello Pro / Classico';
  b.onclick=function(){ try{ localStorage.setItem('bp_cartpro', on()?'0':'1'); }catch(e){} apply(); };
  u.appendChild(b); apply();
 }
 document.addEventListener('click',function(e){
  var t=e.target&&e.target.closest?e.target.closest('[data-bpcp],#bpcpBk,#bpCartPaid button,#bpCartVou [data-bpv=cartcode]'):null; if(!t) return;
  if(t.id==='bpcpBk'){ close(); return; }
  if(t.hasAttribute&&t.hasAttribute('data-bpcp')){ open(t.getAttribute('data-bpcp')); return; }
  setTimeout(close,350);
 },true);

 /* ===== scorri a sinistra = elimina (con Annulla) ===== */
 var undo=null, undoT=0, swiped=0;
 function toast(msg){
  var t=document.getElementById('bpcpUndo');
  if(!t){ t=document.createElement('div'); t.id='bpcpUndo'; t.innerHTML='<span></span><button type="button">Annulla</button>'; document.body.appendChild(t);
   t.querySelector('button').onclick=function(){ if(!undo) return; var u=undo; undo=null; try{ var ents=Array.from(cart.entries()); ents.splice(Math.min(u.i,ents.length),0,[u.k,u.v]); cart.clear(); ents.forEach(function(e){cart.set(e[0],e[1]);}); renderCart(); }catch(e){} t.classList.remove('on'); }; }
  t.firstChild.textContent=msg; var f=document.getElementById('p64Foot'); t.style.bottom=(f?Math.max(12,innerHeight-f.getBoundingClientRect().top+8):92)+'px'; t.classList.add('on'); clearTimeout(undoT); undoT=setTimeout(function(){ t.classList.remove('on'); undo=null; },6000);
 }
 function rowsOf(){ return Array.from(document.querySelectorAll('#cart > .cartrow')); }
 var sx=0, sy=0, row=null, dx=0, lock=0;
 document.addEventListener('touchstart',function(e){
  if(!H.classList.contains('bpcp')) return;
  var r=e.target.closest&&e.target.closest('#cart > .cartrow'); if(!r||e.target.closest('button')||e.touches.length!==1){ row=null; return; }
  row=r; sx=e.touches[0].clientX; sy=e.touches[0].clientY; dx=0; lock=0;
 },{passive:true});
 document.addEventListener('touchmove',function(e){
  if(!row) return; var x=e.touches[0].clientX-sx, y=e.touches[0].clientY-sy;
  if(!lock){ if(Math.abs(x)>10&&Math.abs(x)>Math.abs(y)*1.4) lock=1; else if(Math.abs(y)>10){ row=null; return; } else return; row.classList.add('bpcp-drag'); }
  dx=Math.min(0,x); row.style.transform='translateX('+dx+'px)';
 },{passive:true});
 function endSwipe(){
  if(!row) return; var r=row; row=null; r.classList.remove('bpcp-drag');
  if(lock&&dx<-90){
   swiped=Date.now();
   var rows=rowsOf(), i=rows.indexOf(r), keys=Array.from(cart.keys());
   if(rows.length===keys.length&&i>=0){ var k=keys[i], v=cart.get(k); r.classList.add('bpcp-out'); setTimeout(function(){ undo={k:k,v:v,i:i}; cart.delete(k); renderCart(); toast('🗑️ '+(v.name||'Articolo')+' eliminato'); },170); return; }
  }
  r.style.transform=''; if(lock) swiped=Date.now();
 }
 document.addEventListener('touchend',endSwipe,{passive:true});
 document.addEventListener('touchcancel',endSwipe,{passive:true});
 document.addEventListener('click',function(e){ if(Date.now()-swiped<350&&e.target.closest&&e.target.closest('#cart')){ e.stopPropagation(); e.preventDefault(); } },true);
 function tick(){ mkBar(); mkTog(); }
 apply();
 var n=0, iv=setInterval(function(){ tick(); if(++n>60) clearInterval(iv); },500);
 try{ new MutationObserver(function(){ var b=document.getElementById('p64Bar'); if(b&&!b.querySelector('[data-bpcp=vou]')) mkBar(); }).observe(document.body,{childList:true,subtree:true}); }catch(e){}
})();
