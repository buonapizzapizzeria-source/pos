/* nessun ridisegno mentre il dito tocca/scorre: la lista resta ferma */
(function(){
 function h(ms){ var t=Date.now()+ms; if(t>(window.__bpHoldRender||0)) window.__bpHoldRender=t; }
 document.addEventListener('touchmove',function(){ h(900); },{passive:true,capture:true});
 document.addEventListener('scroll',function(){ h(700); },{passive:true,capture:true});
 document.addEventListener('touchstart',function(e){ if(e.target.closest&&e.target.closest('#openOrders,#allOrders,#routeBuilderBox')) h(450); },{passive:true,capture:true});
 var st=document.createElement('style'); st.textContent='#openOrders,#allOrders{overflow-anchor:auto}#openOrders .order{overflow-anchor:none}#openOrders{overflow-anchor:auto}';
 document.head.appendChild(st);
})();
