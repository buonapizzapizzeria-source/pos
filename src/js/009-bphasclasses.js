
/* b38.39: al posto dei selettori CSS «:has(...)» piu' costosi (ogni piccola modifica ricalcolava lo stile di tutta la pagina).
   Qui le stesse condizioni diventano classi, aggiornate subito (prima del disegno) quando il DOM cambia. */
(function(){
 if(!window.MutationObserver)return;
 var H=document.documentElement,TILE='.ss-tl,.ss-qx,.pk-tile,.ss-ch,.qs-sp .ic';
 var IDS={newTab:1,ordersTab:1,allTab:1,loginScreen:1,p64Win:1,editingOrderBanner:1,aiKeyBox:1,adminSearch:1};
 function set(el,c,on){if(el&&el.classList.contains(c)!==!!on)el.classList.toggle(c,!!on)}
 function $(i){return document.getElementById(i)}
 function shown(i){var e=$(i);return !!e&&!e.classList.contains('hidden')}
 function state(){
  set(H,'bph-new',shown('newTab'));set(H,'bph-ord',shown('ordersTab'));set(H,'bph-all',shown('allTab'));set(H,'bph-login',shown('loginScreen'));
  var w=$('p64Win');set(H,'bph-p64w',!!w&&w.hasAttribute('data-open'));
  set($('newTab'),'bph-edit',shown('editingOrderBanner'));set($('voiceOrderBox'),'bph-aik',shown('aiKeyBox'));
  var a=$('adminSearch');for(var p=a&&a.parentElement;p;p=p.parentElement)if(p.classList.contains('panel'))set(p,'bph-adm',true);
 }
 function modal(){set(document.body,'bph-modal',!!document.querySelector('.modal-backdrop:not(.hidden)'))}
 function tile(t){
  var ir=!!t.querySelector('.ing-real'),ph=!!t.querySelector('.ph.has');
  set(t,'bph-ir',ir);set(t,'bph-ph',ph);set(t,'bph-pi',ir||ph);set(t,'bph-bd',!!t.querySelector('.bp-badge'));set(t,'bph-sm',!!t.querySelector('small'));
 }
 new MutationObserver(function(list){
  var st=false,md=false,tiles=new Set();
  function near(n){var t=n&&n.closest&&n.closest(TILE);if(t)tiles.add(t)}
  function look(n,added){
   if(n.nodeType!==1)return;
   if(IDS[n.id])st=true;
   if(n.classList.contains('modal-backdrop'))md=true;
   if(!n.firstElementChild){if(added&&n.matches(TILE))tiles.add(n);return}
   if(n.querySelector('#newTab,#ordersTab,#allTab,#loginScreen,#p64Win,#editingOrderBanner,#aiKeyBox,#adminSearch'))st=true;
   if(n.querySelector('.modal-backdrop'))md=true;
   if(added){if(n.matches(TILE))tiles.add(n);var q=n.querySelectorAll(TILE);for(var i=0;i<q.length;i++)tiles.add(q[i])}
  }
  for(var i=0;i<list.length;i++){
   var r=list[i],x=r.target;
   if(r.type==='attributes'){
    if(IDS[x.id]||x===H||x.id==='voiceOrderBox')st=true;
    if(x===document.body||x.classList.contains('modal-backdrop'))md=true;
    if(x.classList.contains('ph')||x.classList.contains('ing-real')||x.classList.contains('bp-badge'))near(x.parentElement);
    if(x.matches(TILE))tiles.add(x);
   }else{
    if(r.addedNodes.length||r.removedNodes.length)near(x);
    for(var a=0;a<r.addedNodes.length;a++)look(r.addedNodes[a],true);
    for(var d=0;d<r.removedNodes.length;d++)look(r.removedNodes[d],false);
   }
  }
  if(st)state();
  if(md&&document.body)modal();
  tiles.forEach(tile);
 }).observe(H,{subtree:true,childList:true,attributes:true,attributeFilter:['class','data-open']});
})();
