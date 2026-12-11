
/* v30.1: on touch screens drop :hover rules (sticky hover after a tap) */
(function(){
 if(!window.BP_PERF||!BP_PERF.touch)return;
 var mq=window.matchMedia&&matchMedia('(hover:none)');if(!mq||!mq.matches)return;
 var done=new WeakMap();
 function clean(){
  try{for(var i=0;i<document.styleSheets.length;i++){var sh=document.styleSheets[i],rules;
   try{rules=sh.cssRules}catch(e){continue}
   if(!rules)continue;var n=rules.length;if(done.get(sh)===n)continue;
   for(var j=n-1;j>=0;j--){var r=rules[j];
    if(r.type===1&&r.selectorText&&r.selectorText.indexOf(':hover')>-1){try{sh.deleteRule(j)}catch(e){}}}
   done.set(sh,sh.cssRules.length);}}catch(e){}
 }
 /* b38.153: المسح ده بيلف على كل قواعد الـCSS (~1.2MB) ويعمل إعادة حساب للشكل كله، وكان بيحصل والستارة لسه مستنية.
    دلوقتي بيستنى الستارة تترفع وبعدين وقت فراغ، أو أول لمسة (قبل ما أي hover يلزق). رجوع: localStorage.bp_hover_now='1'. */
 var now=false;try{now=localStorage.getItem('bp_hover_now')==='1'}catch(e){}
 if(now){window.addEventListener('load',function(){clean();setTimeout(clean,2500)});return}
 var ran=false;function go(){if(ran)return;ran=true;clean();setTimeout(clean,2500)}
 document.addEventListener('pointerdown',go,{capture:true,passive:true,once:true});
 window.addEventListener('load',function(){var t0=Date.now();(function w(){if(ran)return;if(window.__bpCurtain||Date.now()-t0>6000){var ri=window.requestIdleCallback||function(f){return setTimeout(f,200)};ri(go,{timeout:1500});return}setTimeout(w,100)})()});
})();
