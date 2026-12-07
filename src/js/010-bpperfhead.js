
/* perf: i timer periodici si saltano mentre si scorre / تخطي المؤقتات أثناء السحب */
(function(){var si=window.setInterval,busy=0,t=0;
function mark(){busy=1;clearTimeout(t);t=setTimeout(function(){busy=0;},180);}
['scroll','touchmove','wheel'].forEach(function(e){window.addEventListener(e,mark,{capture:true,passive:true});});
window.__bpSB=function(){return busy;};
window.setInterval=function(fn,d){
 if(typeof fn!=='function'||!(d>=250))return si.apply(window,arguments);
 var a=[].slice.call(arguments,2),skipped=0;
 if(d<1000)d=1000; /* v30.5: i timer di montaggio UI da 300-800ms passano a 1s: meno CPU, scorrimento piu' fluido */
 return si.call(window,function(){if(document.hidden)return;if(busy&&skipped<6){skipped++;return;}skipped=0;return fn.apply(this,a);},d);
};})();
