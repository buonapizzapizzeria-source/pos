
(function(){
  var H=document.documentElement;
  function $(s,r){return (r||document).querySelector(s);}
  function off(){ if(H.classList.contains('bpTopUp')){ H.classList.remove('bpTopUp'); var par=$('#bpPar'); if(par) par.style.width=''; var g=$('#newTab>.grid'); if(g&&g.children[1]) g.children[1].style.marginTop=''; } }
  function fit(){
    try{
      var nt=$('#newTab'), par=$('#bpPar'), g=nt&&nt.querySelector(':scope>.grid');
      if(!nt||!par||!g||!par.offsetParent||!g.children[1]) return off();
      var p1=g.children[0], p2=g.children[1];
      var r1=p1.getBoundingClientRect(), r2=p2.getBoundingClientRect(), rp=par.getBoundingClientRect(), rg=g.getBoundingClientRect();
      if(!(r2.left-r1.left>250 && r1.width>0 && rp.height>0)) return off();
      var s=par.offsetHeight?rp.height/par.offsetHeight:1, BAR=140;
      par.style.width=Math.max(160,(r2.left-rp.left-8-BAR)/s)+'px';
      p2.style.marginTop=(-(rg.top-rp.top)/s)+'px';
      H.style.setProperty('--bpur-left',(r2.left-6-BAR)+'px');
      H.style.setProperty('--bpur-top',(rp.top+(rp.height-30)/2)+'px');
      H.classList.add('bpTopUp');
    }catch(e){}
  }
  var raf=0; function sched(){ cancelAnimationFrame(raf); raf=requestAnimationFrame(fit); }
  window.addEventListener('resize',sched); setInterval(fit,1200);
  var t=setInterval(function(){ var nt=$('#newTab'); if(!nt) return; clearInterval(t); try{ new ResizeObserver(sched).observe(nt); }catch(e){} sched(); },400);
})();
