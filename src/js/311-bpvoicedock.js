
(function(){
 var MK='bp_vd_min', d=document.createElement('div'); d.id='bpVD'; d.hidden=true;
 var x=document.createElement('button'); x.type='button'; x.className='vd-x';
 var min=false; try{ min=localStorage.getItem(MK)==='1'; }catch(e){}
 x.onclick=function(e){ e.stopPropagation(); min=!min; try{ localStorage.setItem(MK,min?'1':'0'); }catch(er){} tick(); };
 d.appendChild(x); document.body.appendChild(d);
 function vis(e){ try{ return !!e && e.getClientRects().length>0 && getComputedStyle(e).visibility!=='hidden'; }catch(er){ return false; } }
 var ORDER=['bpAnnCfgBtn','bpLtFab','bpAnnFab'];
 function tick(){
  var any=false, want=[];
  ORDER.forEach(function(id){ var b=document.getElementById(id); if(b){ want.push(b); if(!b.hidden) any=true; } });
  want.forEach(function(b,i){ if(d.children[i]!==b) d.insertBefore(b, d.children[i]||x); });
  var full=vis(document.getElementById('bpPn'))||vis(document.getElementById('bpPZ'))||vis(document.getElementById('bp35KDS'));
  bpW.prop(d,'hidden',!any); bpW.cls(d,'full',full); bpW.cls(d,'min',min);
  bpW.cls(document.documentElement,'bp-vd-on', any && !min);
  bpW.txt(x,min?'🔊':'⌄'); bpW.prop(x,'title',min?'Mostra barra voce · إظهار شريط الصوت':'Riduci · تصغير');
 }
 setInterval(tick,400); tick();
})();
