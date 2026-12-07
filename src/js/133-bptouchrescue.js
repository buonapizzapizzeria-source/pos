
/* touch-rescue: يفك قفل اللمس/التمرير لو علق بعد إغلاق نافذة · sblocca scroll e tocco se restano bloccati */
(function(){
  var OV=['.pk','.ss','.bp36-ov','.b38-ov','.b52-ov','.bp58-ov','.au-ov','.modal-backdrop','.tpl-ov','#bpMore','#bp35KDS','#bpCamOv','#bpRestoreOv','#bpAccOv','#rbOv','#resPanel','#bpInk','#bpDpModal','#bpXe','#bpActSheet','#bpQkSheet','#bp38R','#bpXModal'].join(',');
  function vis(el){
    if(el.classList.contains('hidden')) return false;
    var cs=getComputedStyle(el); if(cs.display==='none'||cs.visibility==='hidden') return false;
    var r=el.getBoundingClientRect();
    return r.width>=innerWidth*0.5 && r.height>=innerHeight*0.3;
  }
  function anyOverlay(){
    var n=document.querySelectorAll(OV);
    for(var i=0;i<n.length;i++){ try{ if(vis(n[i])) return true; }catch(e){} }
    return false;
  }
  function stuck(){
    var b=document.body, h=document.documentElement, g=document.getElementById('bpDragLayer'), t=document.getElementById('bpTrash');
    return b.style.overflow==='hidden'||h.style.overflow==='hidden'||b.style.position==='fixed'||h.classList.contains('bp35-kds-on')||!!(g&&g.childNodes.length)||!!(t&&t.style.display==='flex');
  }
  function rescue(){
    try{
      if(!stuck()) return;
      var open=anyOverlay(), b=document.body, h=document.documentElement;
      if(!open){
        if(b.style.overflow==='hidden') b.style.overflow='';
        if(h.style.overflow==='hidden') h.style.overflow='';
        if(b.style.position==='fixed'){ b.style.position=''; b.style.top=''; }
        if(h.classList.contains('bp35-kds-on') && !document.getElementById('bp35KDS')) h.classList.remove('bp35-kds-on');
        var g=document.getElementById('bpDragLayer'); if(g&&g.childNodes.length&&!document.querySelector('.bp-src,.bp-src2')) g.innerHTML='';
        var t=document.getElementById('bpTrash'); if(t&&t.style.display==='flex'&&!document.querySelector('.bp-src,.bp-src2')) t.style.display='none';
      }
    }catch(e){}
  }
  setInterval(rescue,1000);
  ['touchstart','pointerdown'].forEach(function(ev){ document.addEventListener(ev,rescue,{capture:true,passive:true}); });
  document.addEventListener('visibilitychange',rescue);
})();
