/* stabilita: lista ordini ferma, niente tremolio */
(function(){
 if(window.__bpStableRender || typeof renderOrders!=='function') return; window.__bpStableRender=1;
 var orig=renderOrders,last='',pending=0;
 function scrollers(){var a=[],n=document.getElementById('openOrders');while(n&&n!==document.documentElement){try{var cs=getComputedStyle(n);if(/(auto|scroll)/.test(cs.overflowY)&&n.scrollHeight>n.clientHeight)a.push([n,n.scrollTop]);}catch(e){}n=n.parentElement;}return a;}
 function sig(){try{return JSON.stringify([orders,Array.from(itemsByOrder.entries()),statusFilter,Math.floor(Date.now()/60000),(document.getElementById('openOrders')||{}).childElementCount,(window.bpShift?bpShift.view()+'|'+JSON.stringify(bpShift.cfg()):''),(function(){var t=document.getElementById('ordersTab');return !!(t&&t.classList.contains('hidden'));})()]);}catch(e){return String(Math.random());}}
 function restore(sc,sy){try{sc.forEach(function(x){x[0].scrollTop=x[1];});window.scrollTo(0,sy);}catch(e){}}
 renderOrders=function(){
  var s=sig(); if(s===last) return;
  var hold=window.__bpHoldRender||0;
  if(Date.now()<hold){ if(!pending){pending=1;setTimeout(function(){pending=0;renderOrders();},hold-Date.now()+60);} return; }
  var sy=window.scrollY||0,sc=scrollers();
  var r=orig.apply(this,arguments);
  last=sig(); restore(sc,sy); requestAnimationFrame(function(){ if(!document.documentElement.classList.contains('bp-still')) restore(sc,sy); });
  return r;
 };
})();
