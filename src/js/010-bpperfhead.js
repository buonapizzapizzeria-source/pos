
/* perf: i timer periodici si saltano mentre si scorre / تخطي المؤقتات أثناء السحب */
(function(){var si=window.setInterval,busy=0,t=0;
function mark(){busy=1;clearTimeout(t);t=setTimeout(function(){busy=0;},180);}
['scroll','touchmove','wheel'].forEach(function(e){window.addEventListener(e,mark,{capture:true,passive:true});});
window.__bpSB=function(){return busy;};
/* b38.148: «أول دورة فوراً». مؤقتات الواجهة (≤1 ث) بتركّب أزرار/شرائط، وأول دورة كانت بتيجي بعد ثانية كاملة من إنشائها،
   فالأزرار كانت بتظهر بعد ما الشاشة تبان. دلوقتي كل مؤقت منهم بيشتغل مرة زيادة: بعد DOMContentLoaded (لو اتعمل وقت التحميل)
   أو فوراً بعد إنشائه، وبعدين يكمّل بنفس الإيقاع البطيء. رجوع: localStorage.bp_tick_first='0'. */
var first=true;try{first=localStorage.getItem('bp_tick_first')!=='0';}catch(e){}
var Q=[],dclDone=document.readyState!=='loading';
/* b38.149: «سكوت وقت التحميل». الصفحة بتتقري في ثواني على الموبايل، والمؤقتات كانت بتشتغل في النص وتأخّر جاهزية الصفحة.
   دلوقتي أي دورة وقت التحميل بتتأجل لمرة واحدة بعد DOMContentLoaded. رجوع: localStorage.bp_tick_load='0'. */
var lq=true;try{lq=localStorage.getItem('bp_tick_load')!=='0';}catch(e){}
function runQ(){var q=Q;Q=[];q.forEach(function(x){if(document.hidden||x.dead)return;try{x.fn.apply(window,x.a);}catch(e){try{console.error(e);}catch(_){}}});}
if(!dclDone)document.addEventListener('DOMContentLoaded',function(){dclDone=true;setTimeout(runQ,0);});
window.__bpTickQ=function(){return Q.length;};
/* للمؤقتات الأبطأ (bpSlow): دورة أولى بدري بنفس الطريقة */
window.__bpFirstTick=function(fn,id){if(!first||typeof fn!=='function')return;Q.push({fn:fn,a:[],id:id,dead:false});if(dclDone&&Q.length===1)setTimeout(runQ,0);};
/* b38.460 · batteria: tutti i timer periodici (250 ms – 5 s) vanno insieme in UN solo battito al secondo, invece di ~200 sveglie sparse.
   Schermo fermo (nessun tocco e nessuna novita' da 20 s): i timer dell'interfaccia girano ogni 4 s; al primo tocco o alla prima novita' tornano subito.
   Orologi e conti alla rovescia (esattamente 1 s) e tutto quello oltre 1,5 s restano identici. Spegnere: localStorage.bp_eco='0'. */
var eco=true;try{eco=localStorage.getItem('bp_eco')!=='0';}catch(e){}
var J=[],nid=1500000000,seen=Date.now(),beat=0,run=0,BUD=7,IDLE=20000;
function awake(e){var n=Date.now(),was=n-seen>IDLE;seen=n;if(was&&beat)setTimeout(function(){pulse(true);},e?60:0);}
['pointerdown','touchstart','keydown','wheel','input','focus'].forEach(function(e){window.addEventListener(e,awake,{capture:true,passive:true});});
document.addEventListener('visibilitychange',function(){if(!document.hidden)awake();});
window.__bpWake=function(){awake();};
window.__bpEco=function(){return {timer:J.length,fermo:Date.now()-seen>IDLE,eco:eco};};
function call(j){j.skip=0;try{j.fn.apply(window,j.a);}catch(e){setTimeout(function(){throw e;},0);}}
function pulse(all){
 if(document.hidden||run)return;if(lq&&!dclDone)return;var n=Date.now(),idle=eco&&n-seen>IDLE,L=[],i,j;
 for(i=0;i<J.length;i++){j=J[i];if(!all&&n<j.at-120)continue;if(idle&&j.ui&&n<j.last+4000-120){continue;}if(busy&&j.skip<6){j.skip++;continue;}j.at=n+j.d;j.last=n;L.push(j);}
 if(!L.length)return;run=1;i=0;
 (function go(){var t=performance.now();while(i<L.length){j=L[i++];if(!j.dead)call(j);if(performance.now()-t>BUD&&i<L.length){setTimeout(go,4);return;}}run=0;})();
}
window.setInterval=function(fn,d){
 d=+d;if(typeof fn!=='function'||!(d>=250))return si.apply(window,arguments);
 var a=[].slice.call(arguments,2),first1=first&&d<=1000;
 if(!eco||d>5000){if(d<1000)d=1000;var s0=0,id0=si.call(window,function(){if(document.hidden)return;if(lq&&!dclDone)return;if(busy&&s0<6){s0++;return;}s0=0;return fn.apply(this,a);},d);if(first1){Q.push({fn:fn,a:a,id:id0,dead:false});if(dclDone&&Q.length===1)setTimeout(runQ,0);}return id0;}
 var ui=d!==1000&&d<=1500;if(d<1000)d=1000; /* v30.5: i timer di montaggio UI da 300-800ms passano a 1s */
 var n=Date.now(),j={fn:fn,a:a,d:d,ui:ui,at:n+d,last:n,skip:0,id:nid++,dead:false};J.push(j);
 if(!beat)beat=si.call(window,pulse,1000);
 if(first1){Q.push(j);if(dclDone&&Q.length===1)setTimeout(runQ,0);}
 return j.id;
};
var ci=window.clearInterval,ct=window.clearTimeout;
function drop(id){for(var i=0;i<J.length;i++)if(J[i].id===id){J[i].dead=true;J.splice(i,1);break;}for(i=0;i<Q.length;i++)if(Q[i].id===id)Q[i].dead=true;}
window.clearInterval=function(id){drop(id);if(!(id>=1500000000))return ci.apply(window,arguments);};
window.clearTimeout=function(id){if(id>=1500000000){drop(id);return;}return ct.apply(window,arguments);};
})();
