
/* b38.86: iPhone con Dynamic Island / notch in modalita' app (icona nella Home): se una schermata a tutto schermo ha testi o pulsanti
   sotto la fascia dell'isola, la abbassa di quel poco. Le schermate gia' a posto non si toccano. Solo iPhone in verticale, solo app dalla Home.
   Spegnere: localStorage.bp_island='0' · provare anche da Safari: localStorage.bp_island_force='1'. */
(function(){
 try{
  if(!/iPhone|iPod/i.test(navigator.userAgent||''))return;
  var ls=function(k){try{return localStorage.getItem(k)}catch(e){return null}};
  if(ls('bp_island')==='0')return;
  var app=(window.navigator.standalone===true)||(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches);
  if(!app&&ls('bp_island_force')!=='1')return;
  var probe=null,timer=0,SKIP={SCRIPT:1,STYLE:1,LINK:1,META:1,NOSCRIPT:1};
  function band(){
   if(window.innerWidth>window.innerHeight)return 0;      /* in orizzontale l'isola sta di lato */
   if(!probe||!probe.isConnected){probe=document.createElement('div');probe.id='bpIslandProbe';probe.setAttribute('aria-hidden','true');probe.style.cssText='position:fixed;top:0;left:0;width:1px;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none';document.documentElement.appendChild(probe)}
   var h=probe.getBoundingClientRect().height||0;
   return Math.max(56,Math.ceil(h));
  }
  function shows(n){
   var t=n.tagName;
   if(t==='BUTTON'||t==='A'||t==='INPUT'||t==='SELECT'||t==='TEXTAREA'||t==='IMG'||t==='svg'||t==='CANVAS'||t==='VIDEO')return true;
   for(var c=n.firstChild;c;c=c.nextSibling){if(c.nodeType===3&&c.nodeValue.trim())return true}
   return false;
  }
  function topmost(el,st){
   var all=el.querySelectorAll('*'),best=null,n=Math.min(all.length,900);
   for(var i=0;i<n;i++){
    var d=all[i];if(!shows(d))continue;
    var r=d.getBoundingClientRect();
    if(r.height<6||r.width<6||r.bottom<=3||r.top>=st-1)continue;       /* non tocca la fascia */
    var cs=getComputedStyle(d);if(cs.visibility==='hidden'||cs.display==='none'||cs.opacity==='0')continue;
    if(!best||r.top<best.top)best={top:r.top,node:d};
   }
   return best;
  }
  function pad(el){return parseFloat(getComputedStyle(el).paddingTop)||0}
  function fix(el,st){
   if(el.scrollTop>0)return;                                           /* contenuto che scorre sotto la barra: normale */
   var b=topmost(el,st);if(!b)return;
   var delta=Math.ceil(st-b.top);if(delta<=0)return;
   el.style.setProperty('box-sizing','border-box','important');
   el.style.setProperty('padding-top',(pad(el)+delta)+'px','important');
   el.setAttribute('data-bp-isl',String(delta));
   var b2=topmost(el,st);                                              /* elementi assoluti/fissi non si spostano col padding */
   if(b2&&b2.node!==el){
    var d2=Math.ceil(st-b2.top),cs=getComputedStyle(b2.node);
    if(d2>0&&(cs.position==='absolute'||cs.position==='fixed')&&cs.top!=='auto'){b2.node.style.setProperty('top',((parseFloat(cs.top)||0)+d2)+'px','important');b2.node.setAttribute('data-bp-isl2',String(d2))}
   }
  }
  function scan(){
   timer=0;
   try{
    if(document.hidden||!document.body)return;
    var st=band();if(!st)return;
    var kids=document.body.children;
    for(var i=0;i<kids.length;i++){
     var el=kids[i];if(SKIP[el.tagName]||el.id==='bpIslandProbe'||el.hasAttribute('data-bp-isl'))continue;
     var cs=getComputedStyle(el);
     if(cs.position!=='fixed'||cs.display==='none'||cs.visibility==='hidden')continue;
     var r=el.getBoundingClientRect();
     if(r.top>2||r.height<window.innerHeight*0.5||r.width<window.innerWidth*0.9)continue;   /* solo schermate grandi ancorate in alto */
     fix(el,st);
    }
   }catch(e){}
  }
  function later(ms){if(!timer)timer=setTimeout(scan,ms||250)}
  window.bpIslandScan=scan;
  var start=function(){
   try{new MutationObserver(function(){later(200)}).observe(document.body,{childList:true})}catch(e){}
   setInterval(function(){if(!document.hidden)later(50)},1500);
   document.addEventListener('click',function(){later(120);setTimeout(scan,500)},true);
   window.addEventListener('orientationchange',function(){setTimeout(scan,400)});
   setTimeout(scan,800);
  };
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
 }catch(e){}
})();
