
 /* v-fast: alleggerisce i timer di interfaccia (UI ticks).
 - tick < 800ms (>=250ms) -> 800ms
 - tick <= 1000ms: saltati quando la pagina e' nascosta (tab/app in background)
 Timer lunghi (sync, allarme ordini in ritardo, polling) restano invariati. */
 (function(){
 if(window.__bpFastTimers) return; window.__bpFastTimers = 1;
 var _si = window.setInterval.bind(window);
 window.setInterval = function(fn, ms){
 var rest = Array.prototype.slice.call(arguments, 2);
 if(typeof fn !== 'function' || typeof ms !== 'number' || ms > 1000 || ms < 250){
 return _si.apply(null, arguments);
 }
 var d = ms < 800 ? 800 : ms;
 return _si(function(){
 if(document.hidden) return;
 return fn.apply(this, rest);
 }, d);
 };
 })();
 