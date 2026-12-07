
(function(){
  var root=document.documentElement;
  function sync(){
    var nt=document.getElementById('newTab');
    root.classList.toggle('bp-nt-on', !!(nt && !nt.classList.contains('hidden')));
  }
  function start(){
    sync();
    var nt=document.getElementById('newTab');
    if(nt) new MutationObserver(sync).observe(nt,{attributes:true,attributeFilter:['class']});
    setInterval(sync,1000);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();
