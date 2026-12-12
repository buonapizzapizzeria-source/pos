/* b38.170: versione nuova senza chiudere l'app. version.json (GitHub Pages, niente Supabase) si legge quando si torna dallo sfondo:
 * se non c'e' lavoro aperto ricarica da sola (una volta per versione), altrimenti mostra la barra "Aggiorna". */
(function(){
 var KEY = 'bp_upd_tried', hiddenAt = 0, last = 0;
 function num(v){ var m = /b(\d+)\.(\d+)/.exec(String(v || '')); return m ? Number(m[1]) * 100000 + Number(m[2]) : 0; }
 function shown(e){ var s = getComputedStyle(e); if(s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return null; return s; }
 function busy(){
  try{
   var a = document.activeElement;
   if(a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) return true;
   if(typeof cart !== 'undefined' && cart && cart.size) return true;
   if(typeof editingOrderId !== 'undefined' && editingOrderId) return true;
   if(typeof isRecordingCall !== 'undefined' && isRecordingCall) return true;
   if(['phone', 'address', 'notes', 'name', 'voiceSmartInput'].some(function(id){ var e = document.getElementById(id); return e && String(e.value || '').trim(); })) return true;
   if(Array.prototype.some.call(document.querySelectorAll('.modal-backdrop:not(.hidden)'), shown)) return true;
   return Array.prototype.some.call(document.body.children, function(e){
    var s = shown(e); if(!s || s.position !== 'fixed' || s.pointerEvents === 'none') return false;
    var r = e.getBoundingClientRect(); return r.width > innerWidth * 0.5 && r.height > innerHeight * 0.5;
   });
  }catch(e){ return true; }
 }
 function apply(v){ try{ localStorage.setItem(KEY, v); }catch(e){} location.reload(); }
 /* b38.171: l'app si apre dalla copia salvata, quindi prima si scarica la versione nuova (in sottofondo) */
 function ready(){
  if(!navigator.serviceWorker) return Promise.resolve(true);
  return navigator.serviceWorker.getRegistration().then(function(reg){
   if(!reg) return true;
   return reg.update().then(function(){
    var w = reg.installing || reg.waiting; if(!w) return true;
    return new Promise(function(ok){
     function st(){ if(w.state === 'activated') ok(true); else if(w.state === 'redundant') ok(false); }
     w.addEventListener('statechange', st); st();
    });
   });
  }).catch(function(){ return false; });
 }
 function bar(v){
  if(document.getElementById('bpUpd')) return;
  var b = document.createElement('button'); b.type = 'button'; b.id = 'bpUpd'; b.className = 'no-print';
  b.textContent = '🔄 Aggiornamento pronto · فيه تحديث، اضغط';
  b.style.cssText = 'position:fixed;top:calc(6px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:2147483000;width:auto;max-width:94vw;margin:0;padding:10px 16px;border:0;border-radius:999px;background:#1d4ed8;color:#fff;font:700 14px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.35)';
  b.onclick = function(){ apply(v); };
  document.body.appendChild(b);
 }
 function check(back){
  if(document.hidden || navigator.onLine === false || Date.now() - last < 15000) return;
  last = Date.now();
  fetch('version.json?t=' + Date.now(), {cache: 'no-store'}).then(function(r){ return r.ok ? r.json() : null; }).then(function(j){
   if(!j || num(j.b) <= num(window.BP_BUILD)) return;
   return ready().then(function(ok){
    if(!ok) return;
    var tried = ''; try{ tried = localStorage.getItem(KEY) || ''; }catch(e){}
    if(back && tried !== j.b && !busy() && !document.hidden) apply(j.b); else bar(j.b);
   });
  }).catch(function(){});
 }
 /* "tornato dallo sfondo" = nascosto da almeno 60 s (non il selettore file, la fotocamera veloce o la stampa) */
 document.addEventListener('visibilitychange', function(){
  if(document.hidden){ hiddenAt = Date.now(); return; }
  var back = hiddenAt && Date.now() - hiddenAt > 60000; hiddenAt = 0; check(!!back);
 });
 window.addEventListener('pageshow', function(e){ if(e.persisted) check(true); });
 setInterval(function(){ check(false); }, 600000); /* tablet sempre acceso: solo la barra */
 setTimeout(function(){ check(false); }, 20000);
})();
