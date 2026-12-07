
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
 window.addEventListener('load',function(){clean();setTimeout(clean,2500)});
})();
