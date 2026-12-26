
/* b38.19: (1) la scheda che stai guardando resta ferma quando la lista si aggiorna;
   (2) prima di chiamare o aprire la mappa, conferma grande con nome e numero (guida). */
try{(function(){
 if(window.__bpStill)return; window.__bpStill=1;
 var SEL='.order,.route-stop-item', anchors=[], release=0, touching=false, queued=0;
 function tab(){var a=['ordersTab','allTab'];for(var i=document.documentElement.classList.contains('bp-tl')?1:0;i<a.length;i++){var t=document.getElementById(a[i]);if(t&&!t.classList.contains('hidden')&&t.offsetHeight)return t}return null}
 function keyOf(el){var h=el.querySelector('h3')||el,m=/#(\d+)/.exec(h.textContent||'');return m?(el.classList.contains('route-stop-item')?'r':'o')+m[1]:null}
 function scroller(el){var n=el.parentElement;while(n&&n!==document.body&&n!==document.documentElement){var o=getComputedStyle(n).overflowY;if((o==='auto'||o==='scroll')&&n.scrollHeight>n.clientHeight+2)return n;n=n.parentElement}return null}
 function topLine(){var h=document.querySelector('header'),b=h?h.getBoundingClientRect().bottom:0;return Math.max(0,Math.min(b,innerHeight/2))+4}
 var cache=null;
 function cards(t){if(!cache||cache.t!==t)cache={t:t,a:t.querySelectorAll(SEL)};return cache.a}
 function find(t,k){var a=cards(t);for(var i=0;i<a.length;i++)if(a[i].offsetHeight&&keyOf(a[i])===k)return a[i];return null}
 function snap(){
  var t=tab();anchors=[];document.documentElement.classList.toggle('bp-still',!!t);
  if(!t)return;var line=topLine(),a=cards(t);
  for(var i=0;i<a.length&&anchors.length<4;i++){var r=a[i].getBoundingClientRect();if(!r.height||r.bottom<=line+20||r.top>=innerHeight)continue;var k=keyOf(a[i]);if(k)anchors.push({k:k,el:a[i],top:r.top,tab:t.id})}
 }
 function hold(){
  var t=tab();
  if(t&&(touching||Date.now()<release))return later();
  if(!t||!anchors.length||anchors[0].tab!==t.id)return snap();
  var ds=[];
  for(var i=0;i<anchors.length;i++){
   var a=anchors[i],el=a.el&&a.el.isConnected&&a.el.offsetHeight&&keyOf(a.el)===a.k?a.el:find(t,a.k);
   if(el)ds.push({el:el,d:el.getBoundingClientRect().top-a.top});
  }
  /* si tiene ferma la maggioranza: se una sola scheda cambia posto, non la si insegue */
  var best=null,bn=0;
  ds.forEach(function(x){var n=ds.filter(function(y){return Math.abs(y.d-x.d)<=2}).length;if(n>bn||(n===bn&&Math.abs(x.d)<Math.abs(best.d))){best=x;bn=n}});
  if(best&&Math.abs(best.d)>1){var s=scroller(best.el);if(s)s.scrollTop+=best.d;else window.scrollBy({top:best.d,behavior:'instant'})}
  snap();
 }
 /* scorrimento o tocco dell'utente: comanda lui, poi si riprende l'ancora */
 /* b38.42: mentre la lista scorre non si misura niente (ogni fotogramma costava); l'ancora si riprende una volta, a scorrimento fermo */
 function later(){anchors=[];if(queued)clearTimeout(queued);queued=setTimeout(function(){queued=0;snap()},160)}
 document.addEventListener('touchstart',function(){touching=true},{passive:true,capture:true});
 ['touchend','touchcancel'].forEach(function(n){document.addEventListener(n,function(){touching=false;release=Math.max(release,Date.now()+250);later()},{passive:true,capture:true})});
 document.addEventListener('touchmove',function(){release=Date.now()+900;later()},{passive:true,capture:true});
 document.addEventListener('wheel',function(){release=Date.now()+400;later()},{passive:true,capture:true});
 document.addEventListener('scrollend',later,{passive:true,capture:true});
 window.bpStillPause=function(ms){release=Date.now()+ms};
 document.addEventListener('scroll',function(){if(Date.now()<release)release=Date.now()+300;later()},{passive:true,capture:true});
 /* un clic puo' voler spostare la pagina (aprire, cambiare scheda): non contrastarlo */
 document.addEventListener('click',function(){release=Date.now()+700;later()},true);
 var holding=false;
 new MutationObserver(function(list){for(var i=0;i<list.length;i++)if(list[i].type==='childList'&&(list[i].addedNodes.length>1||list[i].removedNodes.length||(list[i].addedNodes[0]&&list[i].addedNodes[0].nodeType===1))){cache=null;break}if(holding)return;holding=true;requestAnimationFrame(function(){holding=false;try{hold()}catch(e){console.warn('[still]',e)}})}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden','open']});
 setInterval(function(){if(!document.hidden&&!queued&&!touching&&!anchors.length)snap()},1000);

 /* ---------- conferma prima di chiamare / aprire la mappa ---------- */
 var L=function(it,ar){return window.bpL?window.bpL(it,ar):it};
 function close(){var m=document.getElementById('bpTap');if(m)m.remove()}
 function who(a){
  var c=a.closest('.order,.route-stop-item,#detailsModal,.cl-row');if(!c)return '';
  var h=c.querySelector('h3')||c.querySelector('strong')||c.querySelector('.cl-l1 b');if(!h)return '';
  var own=[].filter.call(h.childNodes,function(n){return n.nodeType===3}).map(function(n){return n.textContent}).join(' ').replace(/\s+/g,' ').trim();
  return /#\d+/.test(own)?own:h.textContent.replace(/\s+/g,' ').trim().slice(0,60);
 }
 function ask(a,isTel){
  close();
  var m=document.createElement('div');m.id='bpTap';m.setAttribute('data-noar','1');m.className='no-print';
  var box=document.createElement('div');box.className='in';
  var w=document.createElement('div');w.className='who';w.textContent=who(a);
  var v=document.createElement('div');v.className='what';v.dir='ltr';
  var href=a.getAttribute('href'),q='';
  if(isTel)v.textContent=href.slice(4);else{try{var u=new URL(href,location.href);q=u.searchParams.get('query')||u.searchParams.get('q')||u.searchParams.get('destination')||''}catch(e){}v.textContent=q||a.textContent.trim()}
  var go=document.createElement('a');go.href=href;if(!isTel){go.target='_blank';go.rel='noopener';go.className='map'}
  go.textContent=isTel?'📞 '+L('Chiama','اتصل'):'📍 '+L('Apri la mappa','افتح الخريطة');
  var no=document.createElement('button');no.type='button';no.textContent='✖ '+L('Annulla','إلغاء');
  box.appendChild(w);box.appendChild(v);box.appendChild(go);box.appendChild(no);m.appendChild(box);document.body.appendChild(m);
  var born=Date.now();
  m.addEventListener('click',function(e){
   e.stopPropagation();
   /* un secondo tocco "di rimbalzo" non deve partire */
   if(Date.now()-born<350){e.preventDefault();return}
   if(e.target===go)return setTimeout(close,300);
   if(e.target===no||e.target===m)close();
  });
 }
 window.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.closest('#bpTap')||a.hasAttribute('data-cv'))return; /* data-cv: chiesto a voce in modalità auto, non è un tocco per sbaglio */
  var h=a.getAttribute('href')||'',isTel=/^tel:/i.test(h),isMap=/google\.[a-z.]+\/maps|maps\.google\./i.test(h);
  if(!isTel&&!isMap)return;
  if(!(window.matchMedia&&matchMedia('(pointer: coarse)').matches))return;
  e.preventDefault();e.stopImmediatePropagation();ask(a,isTel);
 },true);
})()}catch(e){console.error('[still]',e)}
