
/* Barra categorie (.bpm-cats): trascinamento col mouse + rotellina su PC */
(function(){
 var drag=null, moved=false;
 function bar(t){ return t && t.closest ? t.closest('.bpm-cats') : null; }
 var st=document.createElement('style');
 st.textContent='.bpm-cats{cursor:grab}.bpm-cats.bp-dragging{cursor:grabbing;user-select:none;-webkit-user-select:none}.bpm-cats.bp-dragging *{pointer-events:none}';
 document.head.appendChild(st);
 document.addEventListener('mousedown',function(e){
 if(e.button!==0) return; var b=bar(e.target); if(!b) return;
 drag={b:b,x:e.clientX,l:b.scrollLeft}; moved=false;
 });
 document.addEventListener('mousemove',function(e){
 if(!drag) return; var dx=e.clientX-drag.x;
 if(!moved && Math.abs(dx)<5) return;
 moved=true; drag.b.classList.add('bp-dragging'); drag.b.scrollLeft=drag.l-dx; e.preventDefault();
 });
 function end(){ if(!drag) return; drag.b.classList.remove('bp-dragging'); drag=null; }
 document.addEventListener('mouseup',end);
 window.addEventListener('blur',end);
 document.addEventListener('click',function(e){
 if(moved && bar(e.target)){ e.stopPropagation(); e.preventDefault(); }
 moved=false;
 },true);
 document.addEventListener('wheel',function(e){
 var b=bar(e.target); if(!b || b.scrollWidth<=b.clientWidth) return;
 if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){ b.scrollLeft+=e.deltaY; e.preventDefault(); }
 },{passive:false});
})();
