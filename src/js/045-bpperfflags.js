
/* v30.1 perf toggles. Disable from console: localStorage.bpPerf='{"fit":0,"kitchen":0,"touch":0}' then reload. */
(function(){var d={touch:1,kitchen:1,fit:1,trans:1,obs:1},u={};try{u=JSON.parse(localStorage.getItem('bpPerf')||'{}')||{}}catch(e){}
window.BP_PERF={};for(var k in d)window.BP_PERF[k]=(k in u)?+u[k]:d[k];})();
