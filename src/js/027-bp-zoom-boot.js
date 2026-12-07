
(function(){
 var K='bp_zoom_v1', DEF=0.7, MIN=0.5, MAX=1.2;
 function get(){ var v=NaN; try{ v=parseFloat(localStorage.getItem(K)); }catch(e){} return (isFinite(v)&&v>=MIN&&v<=MAX)?v:DEF; }
 function apply(v, fire){
 var r=document.documentElement; r.style.setProperty('--bpz',String(v)); r.classList.toggle('bpz-detail', v<=0.85);
 var l=document.getElementById('bpmZv'); if(l) l.textContent=Math.round(v*100)+'%';
 if(fire){ try{ window.dispatchEvent(new Event('resize')); }catch(e){} }
 }
 function set(v){ v=Math.max(MIN,Math.min(MAX,Math.round(v*20)/20)); try{ localStorage.setItem(K,String(v)); }catch(e){} apply(v,true); return v; }
 var ok=false; try{ ok=!!(window.CSS&&CSS.supports&&CSS.supports('zoom','1')); }catch(e){}
 window.bpZoom={get:get,set:set,supported:ok,step:function(d){ return set(get()+d*0.05); },reset:function(){ return set(DEF); },sync:function(){ apply(get(),false); }};
 apply(get(),false);
})();
