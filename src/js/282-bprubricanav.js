
try{(function(){
 if(window.__bpRbNav)return;window.__bpRbNav=1;
 function ok(){return window.BP_ROLE==='manager'||window.BP_ROLE==='cashier'}
 function tick(){
  try{
   var nav=document.getElementById('bpNav'),btn=document.getElementById('bpRbNav'),wide=window.matchMedia('(min-width:900px)').matches;
   if(nav&&!nav.classList.contains('hidden')&&wide&&ok()){
    if(!btn){btn=document.createElement('button');btn.type='button';btn.id='bpRbNav';btn.className='bpn-item sec';btn.title='Rubrica clienti';
     btn.innerHTML='<span class="i">📒</span><span class="l">Rubrica</span>';
     btn.onclick=function(){if(window.bpRubrica)window.bpRubrica()};nav.appendChild(btn)}
   }else if(btn){btn.remove()}
   var rm=document.getElementById('rbMore');if(rm)rm.style.display=ok()?'':'none';
   var rc=document.getElementById('rbCust');if(rc)rc.style.display=ok()?'':'none';
   try{['manager','cashier'].forEach(function(r){if(BP_TABS[r]&&BP_TABS[r].indexOf('calls')<0)BP_TABS[r].push('calls')})}catch(e){}
   var cb=document.querySelector('.tabs [data-tab="calls"]');if(cb)cb.classList.toggle('hidden',!ok());
  }catch(e){}
 }
 setInterval(tick,800);window.addEventListener('resize',tick);
 /* b38.148: تاب «Chiamate» يبان قبل أول رسم لشريط التنقل */
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);else tick();
})()}catch(e){console.error('[rb-nav]',e)}
