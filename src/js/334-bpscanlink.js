
/* b38.87: collegamento diretto allo scanner dei buoni: index.html?scan=1 (o #scan). Serve per l'icona nella Home di Android e iPhone.
   Dopo l'accesso apre «Scansiona il QR». Se la pagina viene aggiunta alla Home, nome e icona sono quelli dello scanner. */
(function(){
 try{
  var on=/(^|[?&])scan=1(&|$)/.test(location.search||'')||location.hash==='#scan';
  if(!on)return;
  try{
   document.title='Scan Buoni';
   var m=document.querySelector('meta[name="apple-mobile-web-app-title"]');if(m)m.setAttribute('content','Scan Buoni');
   var ic=document.querySelector('link[rel="apple-touch-icon"]');if(ic)ic.setAttribute('href','icon-scan-180.png');
  }catch(e){}
  var done=false;
  if(typeof window.bpOnShowApp!=='function')return;
  window.bpOnShowApp(function(){
   if(done)return;done=true;
   var n=0;(function go(){
    if(window.bpVoucher&&typeof window.bpVoucher.open==='function')window.bpVoucher.open('scan');
    else if(++n<25)setTimeout(go,400);
   })();
  },2600);
 }catch(e){}
})();
