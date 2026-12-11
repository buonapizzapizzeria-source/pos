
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
window.setInterval=function(fn,d){
 if(typeof fn!=='function'||!(d>=250))return si.apply(window,arguments);
 var a=[].slice.call(arguments,2),skipped=0,ui=d<=1000;
 if(d<1000)d=1000; /* v30.5: i timer di montaggio UI da 300-800ms passano a 1s: meno CPU, scorrimento piu' fluido */
 var x={fn:fn,a:a,dead:false};
 var id=si.call(window,function(){if(document.hidden)return;if(lq&&!dclDone){if(!x.inQ){x.inQ=1;x.id=id;Q.push(x);}return;}if(busy&&skipped<6){skipped++;return;}skipped=0;return fn.apply(this,a);},d);
 if(first&&ui){x.id=id;x.inQ=1;Q.push(x);if(dclDone&&Q.length===1)setTimeout(runQ,0);}
 return id;
};
var ci=window.clearInterval;window.clearInterval=function(id){for(var i=0;i<Q.length;i++)if(Q[i].id===id)Q[i].dead=true;return ci.apply(window,arguments);};
})();
