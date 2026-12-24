
/* v5: (1) frecce + trascinamento per la barra categorie su PC  (2) colonne ridimensionabili in "Nuovo ordine" */
(function(){
 var LS=null; try{ LS=window.localStorage; }catch(e){}
 function lsGet(k){ try{ var v=parseFloat(LS.getItem(k)); return isFinite(v)?v:NaN; }catch(e){ return NaN; } }
 function lsSet(k,v){ try{ LS.setItem(k,String(v)); }catch(e){} }
 function lsDel(k){ try{ LS.removeItem(k); }catch(e){} }
 var st=document.createElement('style');
 st.textContent=
 '.bp-split{position:absolute;top:0;bottom:0;width:22px;margin-left:-11px;cursor:col-resize;z-index:60;touch-action:none;display:none;-webkit-tap-highlight-color:transparent;outline:0}'+
'@media(pointer:coarse){.bp-split{width:36px;margin-left:-18px}}'+
'@media(min-width:900px){.bp-split.on{display:block}}'+
'.bp-split::after{content:"";position:absolute;top:50%;left:50%;width:5px;height:64px;margin:-32px 0 0 -2.5px;border-radius:5px;background:rgba(120,100,80,.38);transition:background .15s,height .15s}'+
'.bp-split:hover::after,.bp-split:focus-visible::after,.bp-split.drag::after{background:#c8281e;height:104px}'+
'.bp-split.drag::before{content:attr(data-pct);position:absolute;top:calc(50% - 76px);left:50%;transform:translateX(-50%);direction:ltr;unicode-bidi:isolate;white-space:nowrap;background:#1d2939;color:#fff;font:800 12px/1 system-ui,sans-serif;padding:6px 9px;border-radius:99px;box-shadow:0 4px 14px rgba(0,0,0,.3);pointer-events:none}'+
 'html.bp-resizing,html.bp-resizing *{cursor:col-resize!important;user-select:none!important;-webkit-user-select:none!important}'+
 '.bp-catarr{position:absolute;z-index:6;width:36px;border:0;border-radius:99px;background:rgba(255,253,248,.95);box-shadow:0 2px 10px rgba(0,0,0,.28);font-size:26px;font-weight:900;line-height:1;color:#7a2a1a;cursor:pointer;display:none;padding:0}'+
 '.bp-catarr:hover{background:#c8281e;color:#fff}'+
 '@media(hover:none){.bp-catarr{display:none!important}}';
 document.head.appendChild(st);

 /* ---------- frecce barra categorie ---------- */
 function catArrows(){
  var bar=document.getElementById('bpmCats'); if(!bar||!bar.parentNode) return; if(window.bpNuovo&&localStorage.getItem('bp_old_grid')!=='1') return; /* b38.495: شريط الواجهة القديمة مش ظاهر */
  var p=bar.parentNode;
  if(!bar.__arr){
   bar.__arr=1;
   if(getComputedStyle(p).position==='static') p.style.position='relative';
   var mkb=function(dir){
    var b=document.createElement('button'); b.type='button'; b.className='bp-catarr';
    b.textContent=dir<0?'‹':'›'; b.title=dir<0?'Indietro · للخلف':'Avanti · للأمام';
    b.addEventListener('click',function(e){ e.stopPropagation(); e.preventDefault(); bar.scrollBy({left:dir*Math.max(220,bar.clientWidth*0.6),behavior:'smooth'}); });
    p.appendChild(b); return b;
   };
   bar.__l=mkb(-1); bar.__r=mkb(1);
  }
  var over=bar.scrollWidth>bar.clientWidth+4, vis=bar.offsetParent!==null;
  var top=bar.offsetTop+2, h=Math.max(30,bar.offsetHeight-8);
  var l=bar.__l, r=bar.__r;
  [l,r].forEach(function(b){ b.style.top=top+'px'; b.style.height=h+'px'; });
  l.style.left=(bar.offsetLeft+2)+'px';
  r.style.left=(bar.offsetLeft+bar.offsetWidth-38)+'px';
  l.style.display=(over&&vis&&bar.scrollLeft>4)?'block':'none';
  r.style.display=(over&&vis&&bar.scrollLeft<bar.scrollWidth-bar.clientWidth-4)?'block':'none';
 }

 /* ---------- colonne ridimensionabili (v7: a prova di zoom ≠ 100% e di arabo/RTL) ---------- */
 var dragging=null, splits=[], lastTap=0;
 function q(sel){ return document.querySelector(sel); }
 /* px visivi per ogni px locale: con CSS zoom il puntatore e getBoundingClientRect sono in px visivi, il layout in px locali */
 function kOf(el){ var w=el.offsetWidth, r=el.getBoundingClientRect().width; return (w>0&&r>0)?(r/w):1; }
 function cw(g){ var cs=g.cs; return g.C.clientWidth-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0); }
 function mkSplit(id,key,hostFn,contFn,leftFn,rightFn,minL,minR){
  var h=document.createElement('div'); h.className='bp-split'; h.id=id;
  h.setAttribute('role','separator'); h.setAttribute('aria-orientation','vertical'); h.tabIndex=0;
  h.title='Trascina per ridimensionare · doppio clic = reset · اسحب لتغيير الحجم';
  var c={id:id,key:key,h:h,host:hostFn,cont:contFn,left:leftFn,right:rightFn,minL:minL,minR:minR,moved:false,sx:0};
  function geom(){
   var C=c.cont(); if(!C) return null;
   var cs=getComputedStyle(C), rtl=cs.direction==='rtl';
   var pad=parseFloat(rtl?cs.paddingRight:cs.paddingLeft)||0, bor=parseFloat(rtl?cs.borderRightWidth:cs.borderLeftWidth)||0;
   return {C:C,cs:cs,rtl:rtl,off:pad+bor,gap:parseFloat(cs.columnGap)||0};
  }
  function setW(px,snap){
   var g=geom(); if(!g) return;
   var tot=cw(g); if(!tot) return;
   px=Math.max(c.minL,Math.min(tot-c.minR-g.gap,px));
   var half=(tot-g.gap)/2;
   if(snap && Math.abs(px-half)<10){ if(Math.abs(px-half)>1 && navigator.vibrate){ try{ navigator.vibrate(8); }catch(_){} } px=half; }
   lsSet(c.key,px/tot);
   g.C.style.setProperty('grid-template-columns',px+'px minmax(0,1fr)','important');
   var pc=Math.round(px/(tot-g.gap)*100); h.setAttribute('data-pct',pc+'% · '+(100-pc)+'%');
  }
  function reset(){ var C=c.cont(); lsDel(c.key); if(C) C.style.removeProperty('grid-template-columns'); tick(); }
  h.addEventListener('pointerdown',function(e){
   e.preventDefault(); try{ h.setPointerCapture(e.pointerId); }catch(_){}
   c.moved=false; c.sx=e.clientX;
   dragging=c; h.classList.add('drag'); document.documentElement.classList.add('bp-resizing');
  });
  h.addEventListener('pointermove',function(e){
   if(dragging!==c) return; var g=geom(); if(!g) return;
   if(Math.abs(e.clientX-c.sx)>6) c.moved=true;
   var cr=g.C.getBoundingClientRect(), k=kOf(g.C);
   /* x in px locali dal bordo iniziale del contenitore (destro in RTL) */
   var x=(g.rtl?(cr.right-e.clientX):(e.clientX-cr.left))/k;
   setW(x-g.off-g.gap/2,true);
   tick();
  });
  function end(e){
   if(dragging!==c) return; dragging=null; h.classList.remove('drag'); document.documentElement.classList.remove('bp-resizing');
   if(e && e.type==='pointerup' && e.pointerType!=='mouse' && !c.moved){
    var n=Date.now(); if(n-lastTap<320){ lastTap=0; reset(); } else lastTap=n;
   }
  }
  h.addEventListener('pointerup',end); h.addEventListener('pointercancel',end);
  h.addEventListener('dblclick',reset);
  h.addEventListener('keydown',function(e){
   var d=e.key==='ArrowRight'?1:(e.key==='ArrowLeft'?-1:0); if(!d) return;
   var g=geom(), L=c.left(); if(!g||!L) return; e.preventDefault();
   setW(L.offsetWidth+(g.rtl?-d:d)*(e.shiftKey?60:24)); tick();
  });
  c.geom=geom; c.setW=setW; splits.push(c); return c;
 }
 function gridEl(){ return q('#newTab > .grid'); }
 mkSplit('bpSplit1','bp_split_main',gridEl,gridEl,
  function(){ return q('#newTab > .grid > section.panel:nth-child(1)'); },
  function(){ return q('#newTab > .grid > section.panel:nth-child(2)'); },260,300);
 mkSplit('bpSplit2','bp_split_cart',gridEl,
  function(){ return q('#newTab > .grid > section.panel:nth-child(2)'); },
  function(){ return q('#newTab > .grid > section.panel:nth-child(2) .bp-col-mid'); },
  function(){ return q('#newTab > .grid > section.panel:nth-child(2) .bp-col-cart'); },240,260);

 function tick(){
  try{ catArrows(); }catch(e){}
  var host=gridEl();
  splits.forEach(function(c){
   var h=c.h, C=c.cont(), L=c.left(), R=c.right();
   var ok=false;
   if(host && C && L && R && window.innerWidth>=900){
    var cs=getComputedStyle(C);
    ok=cs.display==='grid' && cs.gridTemplateColumns.trim().split(/\s+/).length>=2 &&
       getComputedStyle(L).display!=='none' && getComputedStyle(R).display!=='none' && L.offsetWidth>0 && R.offsetWidth>0;
   }
   if(!ok){ bpW.cls(h,'on',false); if(C && window.innerWidth<900) C.style.removeProperty('grid-template-columns'); return; }
   if(h.parentNode!==host){ if(getComputedStyle(host).position==='static') host.style.position='relative'; host.appendChild(h); }
   var saved=lsGet(c.key);
   if(dragging!==c && isFinite(saved) && saved>0.1 && saved<0.9){
    var g=c.geom(), tot=cw(g);
    var px=Math.max(c.minL,Math.min(tot-c.minR-g.gap,saved*tot));
    if(Math.abs(L.offsetWidth-px)>2){
      C.style.setProperty('grid-template-columns',px+'px minmax(0,1fr)','important');
    }
   }
   /* posizione della maniglia: centro del vuoto tra i due pannelli, in px locali (indipendente da zoom e da RTL) */
   var hr=host.getBoundingClientRect(), k=kOf(host), lr=L.getBoundingClientRect(), rr=R.getBoundingClientRect();
   var a=Math.min(lr.right,rr.right), b=Math.max(lr.left,rr.left);
   h.style.left=((((a+b)/2)-hr.left)/k-host.clientLeft+host.scrollLeft)+'px';
   bpW.cls(h,'on',true);
  });
 }
 var raf=0; function sched(){ if(raf) return; raf=requestAnimationFrame(function(){ raf=0; tick(); }); }
 window.addEventListener('resize',sched); window.addEventListener('orientationchange',sched);
 try{ new MutationObserver(sched).observe(document.documentElement,{attributes:true,attributeFilter:['dir','class','style','lang']}); }catch(e){}
 try{ new MutationObserver(sched).observe(document.body,{attributes:true,attributeFilter:['dir','class','lang']}); }catch(e){}
 try{ if(window.ResizeObserver){ var ro=new ResizeObserver(sched); ro.observe(document.documentElement); } }catch(e){}
 setInterval(tick,600);
 document.addEventListener('DOMContentLoaded',tick);
})();
