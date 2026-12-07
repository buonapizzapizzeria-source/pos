
(function(){
  var t0=setInterval(function(){
    var bar=document.getElementById('bpUR'); if(!bar) return; clearInterval(t0);
    var h=document.createElement('button'); h.type='button'; h.className='bpURt'; h.textContent='›'; h.setAttribute('aria-label','Annulla / Sospendi');
    bar.insertBefore(h,bar.firstChild);
    var tm=null;
    function setOpen(o){ bar.classList.toggle('open',o); h.textContent=o?'‹':'›'; clearTimeout(tm); if(o) tm=setTimeout(function(){setOpen(false);},5000); }
    h.addEventListener('click',function(e){ e.stopPropagation(); setOpen(!bar.classList.contains('open')); });
    bar.addEventListener('click',function(e){ if(e.target!==h && bar.classList.contains('open')) setOpen(true); }); /* azione eseguita: resta aperta altri 5s */
    document.addEventListener('click',function(e){ if(!bar.contains(e.target)) setOpen(false); });
  },500);
})();
