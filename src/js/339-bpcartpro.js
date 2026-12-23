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
   var g=document.createElement('button'); g.type='button'; g.id='bpcpGear'; g.innerHTML='<span>🎛️</span><b>Vista</b>';
   var rp=document.createElement('button'); rp.type='button'; rp.setAttribute('data-bpcp','rep'); rp.innerHTML='<span>🔁</span><b>Ripeti</b>';
   bar.appendChild(rp); bar.appendChild(a); bar.appendChild(b); bar.appendChild(g); applyCfg();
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
  if(t.hasAttribute&&t.hasAttribute('data-bpcp')){ if(t.getAttribute('data-bpcp')==='rep'){ close(); repSheet(); return; } open(t.getAttribute('data-bpcp')); return; }
  setTimeout(close,350);
 },true);


 /* ===== Personalizza il carrello (densità, testo, cosa mostrare, ordine chip, modo di eliminare) ===== */
 var CHIPS=[['cust','👤 Cliente'],['rep','🔁 Ripeti'],['time','⏰ Orario'],['note','📝 Note'],['extra','➕ Extra'],['cash','💵 Resto'],['vou','🎟️ Sconto'],['paid','💳 Pagato']];
 var DEF={dens:'c',fs:'m',unit:1,menu:1,size:1,del:'swipe',grp:'a',chips:['cust','rep','time','note','extra','cash','vou','paid'],hide:[],more:['rep','note','extra','vou']};
 var CFG=load();
 function load(){ var c={}; try{ c=JSON.parse(localStorage.getItem('bp_cp_cfg')||'{}')||{}; }catch(e){} var o={}; for(var k in DEF) o[k]=(c[k]!==undefined?c[k]:DEF[k]); if(!Array.isArray(o.chips)||o.chips.length!==DEF.chips.length) o.chips=DEF.chips.slice(); if(!Array.isArray(o.hide)) o.hide=[]; if(!Array.isArray(o.more)) o.more=DEF.more.slice(); return o; }
 function save(){ try{ localStorage.setItem('bp_cp_cfg',JSON.stringify(CFG)); }catch(e){} applyCfg(); }
 function chipEl(k){ var b=document.getElementById('p64Bar'); if(!b) return null; return b.querySelector(k==='vou'||k==='paid'||k==='rep'?'[data-bpcp='+k+']':'[data-w='+k+']'); }
 function applyCfg(){
  var c=H.classList; c.toggle('bpcp-compact',CFG.dens==='k'); c.toggle('bpcp-fs-s',CFG.fs==='s'); c.toggle('bpcp-fs-l',CFG.fs==='l');
  c.toggle('bpcp-no-unit',!CFG.unit); c.toggle('bpcp-no-menu',!CFG.menu); c.toggle('bpcp-no-size',!CFG.size);
  c.toggle('bpcp-del-swipe',CFG.del==='swipe'); c.toggle('bpcp-del-btn',CFG.del!=='swipe');
  var bar=document.getElementById('p64Bar'); if(bar && !document.getElementById('bpcpMore')){ var mb=document.createElement('button'); mb.type='button'; mb.id='bpcpMore'; mb.innerHTML='<span>⋯</span><b>Altro</b>'; bar.appendChild(mb); }
  var nm=0; CFG.chips.forEach(function(k,i){ var e=chipEl(k); if(e){ var m=CFG.more.indexOf(k)>=0&&CFG.hide.indexOf(k)<0; if(m) nm++; e.classList.toggle('bpcp-m',m); e.style.order=String(m?100+i:i); e.style.display=CFG.hide.indexOf(k)>=0?'none':''; } });
  var mo=document.getElementById('bpcpMore'); if(mo){ mo.style.order='98'; mo.style.display=nm?'':'none'; } if(!nm) c.remove('bpcp-mo');
  var g=document.getElementById('bpcpGear'); if(g) g.style.order='99'; c.add('bpcp-row');
 }
 function addX(){
  rowsOf().forEach(function(r){ if(r.querySelector('.bpcp-x')) return; var b=document.createElement('button'); b.type='button'; b.className='bpcp-x'; b.setAttribute('aria-label','Elimina'); b.textContent='✕'; r.appendChild(b); });
 }
 document.addEventListener('click',function(e){ var x=e.target.closest&&e.target.closest('.bpcp-x'); if(!x) return; e.stopPropagation(); e.preventDefault(); delRow(x.closest('.cartrow')); },true);
 function sheet(){
  var o=document.getElementById('bpcpSet'); if(o){ o.remove(); }
  o=document.createElement('div'); o.id='bpcpSet'; o.setAttribute('data-bpclose','1');
  function seg(key,opts){ return '<div class="sg">'+opts.map(function(p){ return '<button type="button" data-k="'+key+'" data-v="'+p[0]+'" class="'+(String(CFG[key])===String(p[0])?'on':'')+'">'+p[1]+'</button>'; }).join('')+'</div>'; }
  function tg(key,label){ return '<label class="tg"><span>'+label+'</span><input type="checkbox" data-t="'+key+'" '+(CFG[key]?'checked':'')+'><i></i></label>'; }
  var rows=CFG.chips.map(function(k,i){ var lab=(CHIPS.filter(function(c){return c[0]===k})[0]||[k,k])[1]; return '<div class="cr"><label><input type="checkbox" data-c="'+k+'" '+(CFG.hide.indexOf(k)<0?'checked':'')+'><span>'+lab+'</span></label><button type="button" data-pin="'+k+'" class="'+(CFG.more.indexOf(k)<0?'on':'')+'">'+(CFG.more.indexOf(k)<0?'📌 Fisso':'⋯ Altro')+'</button><button type="button" data-mv="'+k+'" data-d="-1" '+(i?'':'disabled')+'>↑</button><button type="button" data-mv="'+k+'" data-d="1" '+(i<CFG.chips.length-1?'':'disabled')+'>↓</button></div>'; }).join('');
  o.innerHTML='<div class="sh"><div class="hd"><b>🎛️ Personalizza il carrello</b><button type="button" class="fine" data-bpclose="1">✓ Fatto</button></div>'
   +'<div class="sc"><div class="lb">Densità</div>'+seg('dens',[['c','Comoda'],['k','Compatta']])
   +'<div class="lb">Dimensione del testo</div>'+seg('fs',[['s','Piccolo'],['m','Medio'],['l','Grande']])
   +'<div class="lb">Cosa mostrare sugli articoli</div>'+tg('unit','Prezzo unitario')+tg('menu','Pulsante «Menu +3 €»')+tg('size','Etichetta taglia (Normale / Maxi / Baby)')
   +'<div class="lb">Raggruppa per categoria</div>'+seg('grp',[['0','No'],['a','Auto (da 5 articoli)'],['1','Sempre']])
   +'<div class="lb">Come eliminare un articolo</div>'+seg('del',[['swipe','Scorri'],['btn','Pulsante ✕']])
   +'<div class="lb">Barra rapida (mostra e ordina)</div><div class="cl">'+rows+'</div>'
   +'<button type="button" class="rs" data-reset="1">↺ Ripristina predefiniti</button></div></div>';
  document.body.appendChild(o);
 }
 document.addEventListener('click',function(e){
  var t=e.target; if(!t.closest) return;
  if(t.closest('#bpcpMore')){ e.stopPropagation(); H.classList.toggle('bpcp-mo'); return; }
  if(t.closest('#bpcpGear')){ e.stopPropagation(); sheet(); return; }
  var o=document.getElementById('bpcpSet'); if(!o||!o.contains(t)) return;
  if(t===o||t.closest('.fine')){ o.remove(); return; }
  var b=t.closest('[data-k]'); if(b){ var v=b.getAttribute('data-v'); CFG[b.getAttribute('data-k')]=(v==='1'||v==='0')?+v:v; save(); sheet(); return; }
  var m=t.closest('[data-mv]'); if(m){ var k=m.getAttribute('data-mv'), d=+m.getAttribute('data-d'), i=CFG.chips.indexOf(k), j=i+d; if(j>=0&&j<CFG.chips.length){ CFG.chips.splice(i,1); CFG.chips.splice(j,0,k); save(); sheet(); } return; }
  var pn=t.closest('[data-pin]'); if(pn){ var pk=pn.getAttribute('data-pin'), pi=CFG.more.indexOf(pk); if(pi>=0) CFG.more.splice(pi,1); else CFG.more.push(pk); save(); sheet(); return; }
  if(t.closest('[data-reset]')){ CFG=JSON.parse(JSON.stringify(DEF)); save(); sheet(); return; }
 },true);
 document.addEventListener('change',function(e){
  var t=e.target; if(!t||!t.getAttribute) return;
  if(t.hasAttribute('data-t')){ CFG[t.getAttribute('data-t')]=t.checked?1:0; save(); }
  else if(t.hasAttribute('data-c')){ var k=t.getAttribute('data-c'), i=CFG.hide.indexOf(k); if(t.checked&&i>=0) CFG.hide.splice(i,1); if(!t.checked&&i<0) CFG.hide.push(k); save(); }
 },true);
 if(typeof bpCartAfter==='function') bpCartAfter(addX);

 /* ===== Ripeti un ordine recente ===== */
 function hm(t){ try{ var d=new Date(t); return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); }catch(e){ return ''; } }
 function eur(n){ try{ return (typeof euro==='function')?euro(n):(Number(n||0).toFixed(2).replace('.',',')+' €'); }catch(e){ return ''; } }
 function recent(){
  var out=[]; try{
   var arr=(typeof orders!=='undefined'&&orders)?orders.slice():[];
   arr.sort(function(a,b){ return new Date(b.created_at)-new Date(a.created_at); });
   for(var i=0;i<arr.length&&out.length<8;i++){ var o=arr[i]; if(/annull/i.test(String(o.status||''))) continue;
    var its=(typeof itemsByOrder!=='undefined'&&itemsByOrder.get(o.id)||[]).filter(function(x){ return !(typeof bpIsSvc==='function'&&bpIsSvc(x.product_name)); });
    if(its.length) out.push({o:o,items:its}); }
  }catch(e){} return out;
 }
 function repSheet(){
  var o=document.getElementById('bpcpRep'); if(o) o.remove();
  var list=recent();
  o=document.createElement('div'); o.id='bpcpRep'; o.setAttribute('data-bpclose','1');
  var rows=list.length?list.map(function(r,i){
   var od=r.o, sum=r.items.map(function(x){ return (x.quantity||1)+'× '+(x.product_name||'')+((x.size&&x.size!=='Normale')?' ('+x.size+')':''); }).join(' · ');
   return '<button type="button" class="rr" data-i="'+i+'"><b>#'+od.id+' · '+hm(od.created_at)+' · '+(od.customer_name?String(od.customer_name).replace(/</g,'&lt;'):(od.order_type||'Banco'))+'</b><i>'+eur(od.total)+'</i><span>'+sum.replace(/</g,'&lt;')+'</span></button>';
  }).join(''):'<div class="em">Nessun ordine recente da ripetere.</div>';
  o.innerHTML='<div class="sh"><div class="hd"><b>🔁 Ripeti un ordine</b><button type="button" class="fine" data-bpclose="1">Chiudi</button></div><div class="sc">'+rows+'</div></div>';
  document.body.appendChild(o);
  o._list=list;
 }
 document.addEventListener('click',function(e){
  var o=document.getElementById('bpcpRep'); if(!o||!o.contains(e.target)) return;
  var t=e.target; if(t===o||t.closest('.fine')){ o.remove(); return; }
  var b=t.closest('.rr'); if(!b) return; var r=o._list[+b.getAttribute('data-i')]; if(!r) return;
  try{ repeatOrderIntoCart(r.o,r.items,false); toast('🔁 Ordine #'+r.o.id+' aggiunto'); }catch(er){ console.warn('[bpcp]',er); }
  o.remove();
 },true);
 /* ===== Raggruppa per categoria ===== */
 var COLL={};
 function group(){
  var box=document.getElementById('cart'); if(!box) return;
  box.querySelectorAll('.bpcp-gh').forEach(function(h){ h.remove(); });
  var rows=rowsOf(), keys=Array.from(cart.keys());
  rows.forEach(function(r,i){ r.setAttribute('data-bpk',i); r.classList.remove('bpcp-hide'); });
  var on=H.classList.contains('bpcp')&&(CFG.grp==='1'||(CFG.grp==='a'&&rows.length>=5));
  if(!on||rows.length!==keys.length) return;
  var order=[], g={};
  rows.forEach(function(r,i){ var it=cart.get(keys[i])||{}; var c=it.category||'Altro'; if(!g[c]){ g[c]=[]; order.push(c); } g[c].push([r,it]); });
  if(order.length<2) return;
  order.forEach(function(c){
   var n=0,sum=0; g[c].forEach(function(p){ n+=p[1].qty||1; sum+=(p[1].price||0)*(p[1].qty||1); });
   var h=document.createElement('button'); h.type='button'; h.className='bpcp-gh'+(COLL[c]?' off':''); h.setAttribute('data-c',c);
   h.innerHTML='<span class="ch">'+(COLL[c]?'▸':'▾')+'</span><b>'+String(c).replace(/</g,'&lt;')+'</b><em>'+n+'</em><i>'+eur(sum)+'</i>';
   box.appendChild(h);
   g[c].forEach(function(p){ p[0].classList.toggle('bpcp-hide',!!COLL[c]); box.appendChild(p[0]); });
  });
 }
 document.addEventListener('click',function(e){ var h=e.target.closest&&e.target.closest('.bpcp-gh'); if(!h) return; e.stopPropagation(); var c=h.getAttribute('data-c'); COLL[c]=!COLL[c]; group(); },true);
 if(typeof bpCartAfter==='function') bpCartAfter(group);
 /* ===== scorri a sinistra = elimina (con Annulla) ===== */
 var undo=null, undoT=0, swiped=0;
 function toast(msg){
  var t=document.getElementById('bpcpUndo');
  if(!t){ t=document.createElement('div'); t.id='bpcpUndo'; t.innerHTML='<span></span><button type="button">Annulla</button>'; document.body.appendChild(t);
   t.querySelector('button').onclick=function(){ if(!undo) return; var u=undo; undo=null; try{ var ents=Array.from(cart.entries()); ents.splice(Math.min(u.i,ents.length),0,[u.k,u.v]); cart.clear(); ents.forEach(function(e){cart.set(e[0],e[1]);}); renderCart(); }catch(e){} t.classList.remove('on'); }; }
  t.firstChild.textContent=msg; var f=document.getElementById('p64Foot'); t.style.bottom=(f?Math.max(12,innerHeight-f.getBoundingClientRect().top+8):92)+'px'; t.classList.add('on'); clearTimeout(undoT); undoT=setTimeout(function(){ t.classList.remove('on'); undo=null; },6000);
 }
 function rowsOf(){ return Array.from(document.querySelectorAll('#cart > .cartrow')); }
 function delRow(r){
  var rows=rowsOf(), i=r.hasAttribute('data-bpk')?+r.getAttribute('data-bpk'):rows.indexOf(r), keys=Array.from(cart.keys());
  if(rows.length!==keys.length||i<0||i>=keys.length) return false;
  var k=keys[i], v=cart.get(k); r.classList.add('bpcp-out');
  setTimeout(function(){ undo={k:k,v:v,i:i}; cart.delete(k); renderCart(); toast('🗑️ '+(v.name||'Articolo')+' eliminato'); },170);
  return true;
 }
 window.bpCpDel=function(r){ if(!delRow(r)) throw 0; };
 var sx=0, sy=0, row=null, dx=0, lock=0;
 document.addEventListener('touchstart',function(e){
  if(!H.classList.contains('bpcp')||CFG.del==='btn') return;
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
   if(delRow(r)) return;
  }
  r.style.transform=''; if(lock) swiped=Date.now();
 }
 document.addEventListener('touchend',endSwipe,{passive:true});
 document.addEventListener('touchcancel',endSwipe,{passive:true});
 document.addEventListener('click',function(e){ if(Date.now()-swiped<350&&e.target.closest&&e.target.closest('#cart')){ e.stopPropagation(); e.preventDefault(); } },true);
 /* orizzontale: il pannello cassa deve stare dentro lo schermo (testa e piede sempre visibili) */
 function fit(){
  try{
   var p=document.querySelector('#newTab>.grid>section.panel:nth-child(2)'); if(!p) return;
   var vh=(window.visualViewport&&visualViewport.height)||innerHeight;
   var land=innerWidth>innerHeight&&innerWidth>=560;
   if(!land||!H.classList.contains('bpcp')){ ['--bpcp-h','--bpcp-up','--bpcp-z'].forEach(function(k){ p.style.removeProperty(k); }); return; }
   if(!p.getClientRects().length) return;
   var up=parseFloat(p.style.getPropertyValue('--bpcp-up'))||0, z=parseFloat(p.style.getPropertyValue('--bpcp-z'))||1;
   var r=p.getBoundingClientRect();
   /* il programma ha uno zoom interfaccia (70%/90%): le misure CSS vanno divise per lo zoom */
   var ch=p.offsetHeight; var nz=(ch>40&&r.height>40)?(r.height/ch):z; if(!(nz>0.3&&nz<3)) nz=1; nz=Math.round(nz*1000)/1000;
   var natTop=r.top+up*nz;                                      /* posizione naturale (senza spostamento) */
   var hd=document.querySelector('header'), hb=hd?hd.getBoundingClientRect().bottom:0; if(hb<0) hb=0;
   var tgt=Math.round(hb+4);
   var newUp=(r.left>innerWidth*0.45&&natTop>tgt)?Math.round((natTop-tgt)/nz):0;   /* sale fino sotto la barra rossa */
   var top=natTop-newUp*nz, h=Math.max(200,Math.floor((vh-top-6)/nz));
   if(p.style.getPropertyValue('--bpcp-z')!==String(nz)) p.style.setProperty('--bpcp-z',String(nz));
   if(p.style.getPropertyValue('--bpcp-up')!==newUp+'px') p.style.setProperty('--bpcp-up',newUp+'px');
   if(p.style.getPropertyValue('--bpcp-h')!==h+'px') p.style.setProperty('--bpcp-h',h+'px');
  }catch(e){}
 }
 window.addEventListener('resize',fit); window.addEventListener('orientationchange',function(){ setTimeout(fit,250); });
 setInterval(fit,1200); setTimeout(fit,600);
 function tick(){ mkBar(); mkTog(); addX(); }
 apply();
 /* b38.144: أول تركيب فوراً وعند DOMContentLoaded بدل ما يستنى أول نبضة 500ms */
 try{ tick(); }catch(e){} document.addEventListener('DOMContentLoaded',function(){ try{ tick(); fit(); }catch(e){} });
 var n=0, iv=setInterval(function(){ tick(); if(++n>60) clearInterval(iv); },500);
 try{ new MutationObserver(function(){ var b=document.getElementById('p64Bar'); if(b&&!b.querySelector('[data-bpcp=vou]')) mkBar(); }).observe(document.body,{childList:true,subtree:true}); }catch(e){}
})();
