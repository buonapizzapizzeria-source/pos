/* b38.221 · «Versione» dentro Strumenti: numero build + cache (es. b38.221 · v508). Verde = sei sull'ultima; arancione = esiste una versione piu' nuova (tocca per aggiornare). */
(function(){
 if(window.__bpVerChip) return; window.__bpVerChip = 1;
 var latest = '', cacheV = '', lastChk = 0;
 function num(v){ var m = /b(\d+)\.(\d+)/.exec(String(v || '')); return m ? Number(m[1]) * 100000 + Number(m[2]) : 0; }
 function short(v){ var m = /b\d+\.\d+/.exec(String(v || '')); return m ? m[0] : String(v || '?'); }
 function readCache(){
  try{ if(window.caches && caches.keys) caches.keys().then(function(ks){ var c = ks.filter(function(k){ return /^bp-pos-v\d+$/.test(k); }).sort(function(a, b){ return Number(a.slice(8)) - Number(b.slice(8)); }).pop(); if(c) cacheV = 'v' + c.slice(8); paint(); }).catch(function(){}); }catch(e){}
 }
 function check(){
  if(document.hidden || navigator.onLine === false || Date.now() - lastChk < 45000) return; lastChk = Date.now();
  try{ fetch('version.json?t=' + Date.now(), {cache: 'no-store'}).then(function(r){ return r.ok ? r.json() : null; }).then(function(j){ if(j && j.b){ latest = j.b; paint(); } }).catch(function(){}); }catch(e){}
 }
 function paint(){
  var b = document.getElementById('bpVerBtn'); if(!b) return;
  var cur = String(window.BP_BUILD || ''), newer = latest && num(latest) > num(cur);
  var t = short(cur) + (newer ? ' ↑' : '');
  var land = window.matchMedia && matchMedia('(orientation:landscape)').matches; /* b38.243: الأفقي أيقونة بدل الرقم */
  var key = land + '|' + t + '|' + cacheV + '|' + (newer ? 1 : 0); if(b.__k === key) return; b.__k = key; /* بدون تغيير = بدون لمس الـDOM */
  if(b.textContent !== t) b.textContent = t;
  b.style.setProperty('font-size', land ? '0px' : '17px', 'important'); b.style.setProperty('font-weight', '800', 'important');
  b.style.setProperty('background', newer ? '#f79009' : '#12b76a', 'important'); b.style.setProperty('color', '#fff', 'important');
  b.title = newer ? 'Nuova versione!' : (cacheV ? cacheV + ' ✓' : 'Versione ✓'); b.setAttribute('aria-label', newer ? 'Versione più nuova disponibile ' + short(latest) + (window.bpL ? bpL(' · tocca per aggiornare', ' · فيه نسخة أحدث، دوس تحدّث') : ' · tocca per aggiornare') : (window.bpL ? bpL('Sei sull\'ultima versione', 'إنت على آخر نسخة') : 'Sei sull\'ultima versione'));
 }
 function mount(){
  var ub = document.getElementById('userBar'); if(!ub || document.getElementById('bpVerBtn')) return;
  var b = document.createElement('button'); b.type = 'button'; b.id = 'bpVerBtn'; b.setAttribute('data-noar', '1');
  b.addEventListener('click', function(){
   var cur = String(window.BP_BUILD || ''), newer = latest && num(latest) > num(cur);
   if(!newer){ try{ bpFlash('✅ ' + short(cur) + (cacheV ? ' · ' + cacheV : '') + (window.bpL ? bpL(' — ultima versione', ' · آخر نسخة') : ' — ultima versione')); }catch(e){} lastChk = 0; check(); return; }
   var busy = false; try{ busy = !!(typeof cart !== 'undefined' && cart && cart.size); }catch(e){}
   if(busy && !confirm((window.bpL ? bpL('C\'è un ordine aperto: aggiornare lo stesso?', 'فيه أوردر مفتوح، تحدّث برضه؟') : 'C\'è un ordine aperto: aggiornare lo stesso?'))) return;
   try{ localStorage.setItem('bp_upd_tried', latest); }catch(e){}
   var go = function(){ location.reload(); };
   try{ navigator.serviceWorker.getRegistration().then(function(r){ return r ? r.update() : null; }).then(go, go); }catch(e){ go(); }
  });
  ub.appendChild(b); paint(); readCache(); check();
 }
 setInterval(function(){ try{ mount(); paint(); check(); }catch(e){} }, 1500);
})();
