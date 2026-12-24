
/* ===== bp-mobile-js-fixes ===== */
try{
(function(){
 /* 1. حساب المسافة الآمنة للنوتش (Dynamic Island) على الآيفون وتحديث موقع #newTab تلقائياً */
 function updateSafeAreasAndOffsets(){
 var ua = navigator.userAgent || '';
 var isIPhone = /iPhone|iPod/i.test(ua);
 var isStandalone = (window.navigator.standalone === true) ||
 (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
 var isPortrait = window.innerHeight >= window.innerWidth;
 var screenMax = Math.max(window.screen.width || 0, window.screen.height || 0);

 // إذا كان آيفون بشاشة نوتش أو Dynamic Island في وضع ملء الشاشة الطولي، نضمن حد أدنى 56px حتى لو صفر المتصفح env(safe-area-inset-top)
 var safeTop = (isIPhone && isPortrait && screenMax >= 812 && isStandalone) ? 56 : 0;
 document.documentElement.style.setProperty('--bp-safe-top', safeTop + 'px');

 var hdr = document.querySelector('header');
 if(hdr){
 var rect = hdr.getBoundingClientRect();
 var h = Math.ceil(rect.bottom > 0 ? rect.bottom : rect.height);
 if(h > 0){
 document.documentElement.style.setProperty('--p64-top', h + 'px');
 document.documentElement.style.setProperty('--bp-hdr', h + 'px');
 }
 }
 var nav = document.getElementById('bpNav');
 if(nav && window.innerWidth < 900 && !nav.classList.contains('hidden')){
 var nh = Math.ceil(nav.getBoundingClientRect().height);
 if(nh > 0) document.documentElement.style.setProperty('--p64-bot', nh + 'px');
 }
 }

 window.addEventListener('load', updateSafeAreasAndOffsets);
 window.addEventListener('resize', updateSafeAreasAndOffsets);
 window.addEventListener('orientationchange', function(){
 setTimeout(updateSafeAreasAndOffsets, 120);
 setTimeout(updateSafeAreasAndOffsets, 400);
 });
 if(typeof ResizeObserver !== 'undefined'){
 try{
 var ro = new ResizeObserver(updateSafeAreasAndOffsets);
 var hdrEl = document.querySelector('header');
 var navEl = document.getElementById('bpNav');
 if(hdrEl) ro.observe(hdrEl);
 if(navEl) ro.observe(navEl);
 }catch(_){}
 }
 setTimeout(updateSafeAreasAndOffsets, 80);
 setTimeout(updateSafeAreasAndOffsets, 500);

 /* b38.133: traccia le finestre a schermo intero aggiunte al body dopo l'avvio */
 (function(){
 var list=[];
 function ok(el){
 try{ if(!el||!el.isConnected||el.nodeType!==1) return false; var cs=getComputedStyle(el); if(cs.position!=='fixed'||cs.display==='none'||cs.visibility==='hidden') return false;
 var z=parseInt(cs.zIndex,10)||0; if(z<1000) return false; var r=el.getBoundingClientRect(); return r.width>=innerWidth*0.9&&r.height>=innerHeight*0.5; }catch(_){ return false; }
 }
 window.__bpDynTop=function(){ for(var i=list.length-1;i>=0;i--){ if(ok(list[i])) return list[i]; if(!list[i].isConnected) list.splice(i,1); } return null; };
 try{ new MutationObserver(function(ms){ ms.forEach(function(m){ m.addedNodes.forEach(function(n){ if(n.nodeType!==1||/^(SCRIPT|STYLE|LINK)$/.test(n.tagName)) return; setTimeout(function(){ if(ok(n)&&list.indexOf(n)<0) list.push(n); },60); }); }); }).observe(document.body,{childList:true}); }catch(_){}
 })();

 /* 2. إصلاح زر الرجوع (Back) في الأندرويد والآيفون لإغلاق شاشة السلة والنوافذ الفرعية */
 window.addEventListener('popstate', window.__bpBackOld = function(e){
 /* il history.back() fatto dalla chiusura automatica del pannello 🤖 NON deve chiudere la finestra di controllo ordine né altre finestre */
 if(window.__bpSelfBack){ window.__bpSelfBack = 0; return; }
 if(document.documentElement.classList.contains('p64-ticket')){
 document.documentElement.classList.remove('p64-ticket');
 e.stopImmediatePropagation();
 try{ history.pushState({rd: 1}, ''); }catch(_){}
 return;
 }
 if(document.documentElement.classList.contains('p64-voice')){
 document.documentElement.classList.remove('p64-voice');
 e.stopImmediatePropagation();
 try{ history.pushState({rd: 1}, ''); }catch(_){}
 return;
 }
 var gemRev = document.getElementById('gemReviewBack');
 if(gemRev){
 gemRev.remove();
 e.stopImmediatePropagation();
 try{ history.pushState({rd: 1}, ''); }catch(_){}
 return;
 }
 /* b38.133: finestre create al volo (Automazioni, Campagna recensioni, QR, Sala...): Indietro chiude solo l'ultima aperta */
 var dyn = window.__bpDynTop && window.__bpDynTop();
 if(dyn){
 var cb = dyn.querySelector('#auClose,[data-a=close],.rv-x,[data-k=x],[data-bpclose]');
 try{ if(cb) cb.click(); else dyn.remove(); }catch(_){ try{ dyn.remove(); }catch(__){} }
 e.stopImmediatePropagation();
 try{ history.pushState({rd: 1}, ''); }catch(_){}
 return;
 }
 var extraModals = ['bpMore', 'bpXModal', 'bp35KDS'];
 for(var i = 0; i < extraModals.length; i++){
 var m = document.getElementById(extraModals[i]);
 if(m && !m.classList.contains('hidden')){
 m.classList.add('hidden');
 document.documentElement.classList.remove('bp35-kds-on');
 e.stopImmediatePropagation();
 try{ history.pushState({rd: 1}, ''); }catch(_){}
 return;
 }
 }
 var openOv = document.querySelector('.bp36-ov:not(.hidden), .ss:not(.hidden)');
 if(openOv){
 openOv.classList.add('hidden');
 e.stopImmediatePropagation();
 try{ history.pushState({rd: 1}, ''); }catch(_){}
 }
 }, true);

 /* 3. استبدال دالة toggleCallRecorder بنسخة متوافقة مع الآيفون والأندرويد بدون تعارض الميكروفون */
 window.toggleCallRecorder = async function toggleCallRecorder(){
 var btn = el('recCallBtn');
 if(isRecordingCall && mediaRecorder){
 try{ mediaRecorder.stop(); }catch(e){ bpWarn(e); }
 if(voiceRec) try{ voiceRec.stop(); }catch(e){ bpWarn(e); }
 return;
 }
 try{
 var stream = await navigator.mediaDevices.getUserMedia({audio: {channelCount: 1, echoCancellation: true, noiseSuppression: true}});
 recordedChunks = [];
 var prefMime = '';
 if(typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported){
 var types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/aac'];
 for(var t = 0; t < types.length; t++){
 if(MediaRecorder.isTypeSupported(types[t])){ prefMime = types[t]; break; }
 }
 }
 try{
 mediaRecorder = prefMime ? new MediaRecorder(stream, {mimeType: prefMime, audioBitsPerSecond: 32000}) : new MediaRecorder(stream, {audioBitsPerSecond: 32000});
 }catch(e){
 mediaRecorder = new MediaRecorder(stream);
 }
 mediaRecorder.ondataavailable = function(e){ if(e.data && e.data.size > 0) recordedChunks.push(e.data); };
 mediaRecorder.onstop = async function(){
 isRecordingCall = false;
 if(btn){
 btn.classList.remove('recording');
 btn.textContent = '🔴 Registra';
 }
 stream.getTracks().forEach(function(tr){ tr.stop(); });
 var finalMime = (mediaRecorder && mediaRecorder.mimeType) || prefMime || 'audio/mp4';
 var audioBlob = new Blob(recordedChunks, {type: finalMime});
 var apiKey = ((el('geminiApiKey') && el('geminiApiKey').value) || localStorage.getItem('bp_gemini_key') || '').trim();
 if(apiKey){
 var b64 = await blobToBase64(audioBlob);
 await analyzeMediaOrTextWithGemini({type: 'audio', base64: b64, mimeType: finalMime}, apiKey);
 }else if(el('voiceSmartInput') && el('voiceSmartInput').value.trim()){
 await runFullOrderExtraction(false);
 }else{
 setVoiceMsg('💡 Registrazione completata! Inserisci la Gemini API Key (⚙️ AI) o usa il pulsante 🎙️ Parla Ora.', '');
 if(el('aiKeyBox')) el('aiKeyBox').classList.remove('hidden');
 }
 };

 mediaRecorder.start();
 try{
 var AC = window.AudioContext || window.webkitAudioContext;
 if(AC){
 var ac = new AC();
 if(ac.state === 'suspended'){ try{ ac.resume(); }catch(_){} }
 var src = ac.createMediaStreamSource(stream), an = ac.createAnalyser();
 an.fftSize = 1024; src.connect(an);
 var buf = new Uint8Array(an.fftSize), t0 = Date.now();
 var floor = 0, nCal = 0, thr = 0.02, spoke = false, quietSince = 0;
 var iv = setInterval(function(){
 an.getByteTimeDomainData(buf);
 var sum = 0; for(var i = 0; i < buf.length; i++){ var v = (buf[i] - 128) / 128; sum += v * v; }
 var rms = Math.sqrt(sum / buf.length), el0 = Date.now() - t0;
 if(el0 < 700){ floor += rms; nCal++; if(el0 >= 600 && nCal){ thr = Math.max(0.02, (floor / nCal) * 2.5); } return; }
 if(rms > thr){ spoke = true; quietSince = 0; }
 else if(spoke){
 if(!quietSince) quietSince = Date.now();
 if(Date.now() - quietSince > 2200){ clearInterval(iv); try{ if(mediaRecorder && mediaRecorder.state === 'recording') window.toggleCallRecorder(); }catch(e){ bpWarn(e); } }
 }
 if(el0 > 120000){ clearInterval(iv); try{ if(mediaRecorder && mediaRecorder.state === 'recording') window.toggleCallRecorder(); }catch(e){ bpWarn(e); } }
 }, 150);
 mediaRecorder.addEventListener('stop', function(){ clearInterval(iv); try{ ac.close(); }catch(_){} });
 }
 }catch(e){ bpWarn(e); }

 isRecordingCall = true;
 if(btn){
 btn.classList.add('recording');
 btn.textContent = '⏹️ Stop & Estrai';
 }
 setVoiceMsg('🔴 Registrazione audio in corso... Parla pure e premi <strong>Stop & Estrai</strong> quando hai finito.', '');

 // لا نشغل SpeechRecognition بالتوازي مع MediaRecorder على الموبايل لتجنب قفل الميكروفون
 var isMobileDevice = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '');
 var hasApiKey = !!((el('geminiApiKey') && el('geminiApiKey').value) || localStorage.getItem('bp_gemini_key') || '').trim();
 var SR = getSpeechRecognition();
 if(SR && (!isMobileDevice || !hasApiKey)){
 try{
 voiceRec = new SR();
 voiceRec.lang = typeof bpVoiceLang === 'function' ? bpVoiceLang() : 'it-IT';
 voiceRec.continuous = true;
 voiceRec.interimResults = true;
  voiceRec.maxAlternatives = 5;
 voiceRec.onresult = function(ev){
 var txt = '';
 for(var i = 0; i < ev.results.length; i++) txt += ev.results[i][0].transcript + ' ';
 if(el('voiceSmartInput')) el('voiceSmartInput').value = txt.trim();
 };
 voiceRec.start();
 }catch(e){ bpWarn(e); }
 }
 }catch(err){
 setVoiceMsg('❌ Impossibile accedere al microfono: ' + esc(err.message), 'error');
 }
 };
})();
}catch(e){console.error("[bp] bp-mobile-js-fixes",e)}

/* ===== pos-tile-search-script ===== */
try{
(function(){
 document.addEventListener('DOMContentLoaded', () => {
 const searchInput = document.querySelector('.bpm-search input');
 const searchContainer = document.querySelector('.bpm-search');
 if(searchInput && searchContainer) {
 searchInput.addEventListener('focus', () => searchContainer.classList.add('expanded'));
 searchInput.addEventListener('blur', () => {
 if(!searchInput.value.trim()) searchContainer.classList.remove('expanded');
 });
 }
 enableDragAndDropAddons();
 });

 function enableDragAndDropAddons() {
 let draggedItem = null;
 document.addEventListener('dragstart', (e) => {
 if(e.target.closest('.pk-tile') || e.target.closest('.ss-ch')) {
 draggedItem = e.target.closest('.pk-tile') || e.target.closest('.ss-ch');
 draggedItem.classList.add('dragging-item');
 }
 });
 document.addEventListener('dragend', (e) => {
 if(draggedItem) {
 draggedItem.classList.remove('dragging-item');
 draggedItem = null;
 }
 });
 document.addEventListener('dragover', (e) => {
 e.preventDefault();
 const container = e.target.closest('.pk-grid') || e.target.closest('.pk-selbar');
 if(!container) return;
 const afterElement = getDragAfterElement(container, e.clientY);
 if(draggedItem) {
 if(afterElement == null) {
 container.appendChild(draggedItem);
 } else {
 container.insertBefore(draggedItem, afterElement);
 }
 }
 });
 }

 function getDragAfterElement(container, y) {
 const draggableElements = [...container.querySelectorAll('.pk-tile:not(.dragging-item), .ss-ch:not(.dragging-item)')];
 return draggableElements.reduce((closest, child) => {
 const box = child.getBoundingClientRect();
 const offset = y - box.top - box.height / 2;
 if(offset < 0 && offset > closest.offset) {
 return { offset: offset, element: child };
 } else {
 return closest;
 }
 }, { offset: Number.NEGATIVE_INFINITY }).element;
 }
})();
}catch(e){console.error("[bp] pos-tile-search-script",e)}

/* ===== bp-v77-picker-sort ===== */
try{
(function(){
 var P = null, D = null, hinted = false;
 function vib(){ try{ if(navigator.vibrate) navigator.vibrate(15); }catch(e){} }
 /* يحدد العنصر القابل للسحب + مفتاح القسم + الحاوية */
 function isMgr(){ try{ return BP_ROLE === 'manager'; }catch(e){ return false; } }
 function target(e){
 if(!isMgr()) return null;
 var t = e.target && e.target.closest ? e.target : null; if(!t) return null;
 var c = t.closest('#pkBody .pk-tile:not(.rem):not(.tm)');
 if(c){
 var tab = document.querySelector('#pkTop .pk-tab.on'), key = tab ? tab.getAttribute('data-t') : '';
 if(!key || key === 'senza') return null;
 return {el: c, key: key, scroller: document.getElementById('pkBody'), sel: '.pk-tile:not(.rem):not(.tm)', attr: 'data-ing'};
 }
 c = t.closest('.ss-bd .ss-ch.ex[data-e]');
 if(c){
 if(typeof ss === 'undefined' || !ss.sec || ss.q) return null;
 return {el: c, key: ss.sec, scroller: c.closest('.ss-bd'), sel: '.ss-ch.ex[data-e]', attr: 'data-e'};
 }
 return null;
 }
 function cancelPending(){ if(P && P.wait) clearTimeout(P.wait); P = null; }
 var TM = null; function stopTouch(e){ if(D && e.cancelable) e.preventDefault(); }
 function unbind(){ if(TM){ TM.removeEventListener('touchmove', stopTouch); TM = null; } document.removeEventListener('pointermove', onMove, true); document.removeEventListener('pointerup', onUp, true); document.removeEventListener('pointercancel', onUp, true); }
 function begin(){
 if(!P) return; var p = P; if(p.wait) clearTimeout(p.wait); P = null;
 var t = p.tg, el = t.el; if(!el.isConnected) return;
 var parent = el.parentNode, nodes = [].slice.call(parent.querySelectorAll(t.sel)).filter(function(n){ return n.parentNode === parent; });
 var map = {}, arr = [];
 nodes.forEach(function(n){ var id = n.getAttribute(t.attr); map[id] = n; arr.push(id); });
 var last = nodes[nodes.length - 1], r = el.getBoundingClientRect();
 var ghost = el.cloneNode(true); ghost.classList.add('bp-ghost2');
 ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px'; ghost.style.left = r.left + 'px'; ghost.style.top = r.top + 'px';
 var layer = document.getElementById('bpDragLayer2');
 if(!layer){ layer = document.createElement('div'); layer.id = 'bpDragLayer2'; document.body.appendChild(layer); }
 layer.innerHTML = ''; layer.appendChild(ghost);
 el.classList.add('bp-src2');
 D = {tg: t, el: el, id: el.getAttribute(t.attr), arr: arr, start: arr.slice(), map: map, parent: parent, end: last.nextSibling, ghost: ghost, offX: p.x - r.left, offY: p.y - r.top, x: p.x, y: p.y, raf: 0};
 showTrash(); vib(); loop();
 }
 /* نحرّك العناصر التانية حوالين العنصر المسحوب (هو نفسه ما بيتحركش من الـ DOM) */
 function relayout(){
 var d = D, idx = d.arr.indexOf(d.id), i;
 for(i = 0; i < idx; i++) d.parent.insertBefore(d.map[d.arr[i]], d.el);
 for(i = idx + 1; i < d.arr.length; i++) d.parent.insertBefore(d.map[d.arr[i]], d.end);
 }
 function move(){
 var d = D; if(!d) return;
 d.ghost.style.left = (d.x - d.offX) + 'px'; d.ghost.style.top = (d.y - d.offY) + 'px';
 d.trash = overTrash(d.x, d.y); if(d.trash) return;
 var e = document.elementFromPoint(d.x, d.y), h = (e && e.closest) ? e.closest(d.tg.sel) : null;
 if(h && h !== d.el && h.parentNode === d.parent){
 var ti = d.arr.indexOf(h.getAttribute(d.tg.attr)), di = d.arr.indexOf(d.id);
 if(ti > -1 && di > -1 && ti !== di){ d.arr.splice(di, 1); d.arr.splice(ti, 0, d.id); relayout(); }
 }
 }
 function loop(){
 var d = D; if(!d) return;
 var sc = d.tg.scroller;
 if(sc){
 var r = sc.getBoundingClientRect(), edge = 56, v = 0;
 if(d.y < r.top + edge) v = -Math.ceil((r.top + edge - d.y) / 4); else if(d.y > r.bottom - edge) v = Math.ceil((d.y - (r.bottom - edge)) / 4);
 if(v){ sc.scrollTop += Math.max(-22, Math.min(22, v)); move(); }
 }
 d.raf = requestAnimationFrame(loop);
 }
 function end(){
 var d = D; if(!d) return; D = null; cancelAnimationFrame(d.raf);
 try{
 d.el.classList.remove('bp-src2');
 if(d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
 hideTrash();
 if(d.trash){ askDelete(d); }
 else if(d.arr.join('|') !== d.start.join('|') && window.bpIngOrderSet){
 var names = [].slice.call(d.parent.querySelectorAll(d.tg.sel)).map(function(n){ return n.getAttribute(d.tg.attr); });
 var ok = window.bpIngOrderSet(d.tg.key, names);
 try{ bpFlash(ok ? (window.bpLayoutApi.status() === 'on' ? '☁️ تم حفظ الترتيب لكل الأجهزة · Salvato per tutti' : '⚠️ اتحفظ على الجهاز ده بس · Solo su questo dispositivo') : '❌ من حساب المدير فقط', !ok); }catch(x){}
 }
 }catch(err){ console.warn('[bp-sort2]', err); }
 /* نمنع الضغطة اللي بتيجي بعد الإفلات من إنها تختار/تلغي الإضافة */
 var block = function(ev){ ev.stopPropagation(); ev.preventDefault(); };
 document.addEventListener('click', block, true);
 setTimeout(function(){ document.removeEventListener('click', block, true); }, 400);
 }
 function showTrash(){
 var z = document.getElementById('bpTrash');
 if(!z){ z = document.createElement('div'); z.id = 'bpTrash'; document.body.appendChild(z); }
 z.className = ''; z.textContent = '🗑️ اسحب هنا لحذف الإضافة · Trascina qui per eliminare'; z.style.display = 'flex';
 }
 function hideTrash(){ var z = document.getElementById('bpTrash'); if(z) z.style.display = 'none'; }
 function overTrash(x, y){
 var z = document.getElementById('bpTrash'); if(!z) return false;
 var r = z.getBoundingClientRect(), on = x >= r.left && x <= r.right && y >= r.top - 12 && y <= r.bottom;
 z.classList.toggle('hot', on); return on;
 }
 function redraw2(){
 try{ var r = document.getElementById('ssRoot'); if(r && !r.classList.contains('hidden') && typeof ssRedrawTop === 'function') ssRedrawTop(); }catch(e){}
 try{ if(window.__pkRedrawAll) window.__pkRedrawAll(); }catch(e){}
 }
 function askDelete(d){
 var name = d.el.getAttribute(d.tg.attr) || '';
 setTimeout(function(){
 if(name && confirm('Eliminare «' + name + '» dalle aggiunte?\nحذف «' + name + '» من الإضافات؟ (بيتحذف من كل الأجهزة)')){
 var ok = window.bpLayoutApi && window.bpLayoutApi.hideIng(window.bpIngOrig ? window.bpIngOrig(name) : name);
 try{ bpFlash(ok ? '🗑️ اتحذفت · Eliminata' : '❌ الحذف من حساب المدير فقط', !ok); }catch(x){}
 }
 redraw2();
 }, 30);
 }
 function onDown(e){
 if(e.pointerType === 'mouse' && e.button !== 0) return;
 if(D) return;
 var tg = target(e); if(!tg) return;
 cancelPending(); unbind();
 P = {tg: tg, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, touch: e.pointerType !== 'mouse', wait: null};
 document.addEventListener('pointermove', onMove, true); document.addEventListener('pointerup', onUp, true); document.addEventListener('pointercancel', onUp, true);
 if(P.touch){ TM = tg.el; TM.addEventListener('touchmove', stopTouch, {passive: false}); P.wait = setTimeout(begin, 380); }
 }
 function onMove(e){
 if(D){ D.x = e.clientX; D.y = e.clientY; move(); if(e.cancelable) e.preventDefault(); return; }
 if(!P) return;
 P.x = e.clientX; P.y = e.clientY;
 var dist = Math.hypot(P.x - P.x0, P.y - P.y0);
 if(!P.touch && dist > 6){ begin(); return; }
 if(P.touch && dist > 9) cancelPending();
 }
 function onUp(){ if(D) end(); cancelPending(); unbind(); }
 document.addEventListener('pointerdown', onDown, true);
 /* b38.106: niente touchmove bloccante su tutto il documento (lo scorrimento aspettava il programma): si aggancia solo all'elemento toccato, in onDown */
 document.addEventListener('contextmenu', function(e){ if(D || P){ e.preventDefault(); } }, true);
 /* تلميح مرة واحدة */
 document.addEventListener('click', function(e){
 if(hinted || !isMgr()) return; if(!e.target.closest || !e.target.closest('#pkBody .pk-tile,.ss-bd .ss-ch.ex')) return;
 hinted = true; try{ if(localStorage.getItem('bp_sort_hint2')) return; localStorage.setItem('bp_sort_hint2', '1'); }catch(x){}
 try{ bpFlash('💡 اضغط مطولاً على الإضافة واسحبها لتغيير الترتيب · Tieni premuto e trascina'); }catch(x){}
 }, true);
})();
}catch(e){console.error("[bp] bp-v77-picker-sort",e)}

/* ===== bp-v78-menu-in-order ===== */
try{
(function(){
 var MP = window.bpMenuPrice || 3;
 function rnd(n){ return Math.round(n * 100) / 100; }
 function isPizza(c){ return !!(c && c.prod && /pizz/i.test(c.prod.category || c.prod.name || '') && /normale/i.test(c.size || 'Normale')); }
 function curItem(){ try{ return cart.get(activeCartKey) || null; }catch(e){ return null; } }
 var _open = ssOpen;
 ssOpen = function(mode){
 var r = _open.apply(this, arguments);
 var it = mode === 'cart' ? curItem() : null;
 ss.menu = !!(it && it.menu);
 return r;
 };
 var _ctx = ssCtx;
 ssCtx = function(){
 var c = _ctx.apply(this, arguments);
 if(!c || !isPizza(c)) return c;
 var t0 = c.total, ok0 = c.ok, cartMode = ss.mode === 'cart';
 c.total = function(){
 var base = t0.apply(this, arguments), it = cartMode ? curItem() : null;
 if(cartMode){ if(it && !!ss.menu !== !!it.menu) base += (ss.menu ? MP : -MP) * it.qty; }
 else if(ss.menu) base += MP * c.qty;
 return base;
 };
 c.ok = function(){
 var on = !!ss.menu, r;
 if(cartMode){
 var it = curItem();
 if(it && !!it.menu !== on){ it.basePrice = rnd(it.basePrice + (on ? MP : -MP)); it.menu = on; it.price = rnd(it.basePrice + (it.extraPrice || 0)); }
 try{ return ok0.apply(this, arguments); } finally { ss.menu = false; try{ if(window.bpNormalizeMenuKeys) bpNormalizeMenuKeys(); }catch(x){} } /* auto-reset: isMenu = false */
 }
 var before = {}; cart.forEach(function(v, k){ before[k] = v.qty; });
 try{ r = ok0.apply(this, arguments); }catch(err){ ss.menu = false; throw err; }
 if(on && window.bpToggleMenu){
 var jobs = [];
 cart.forEach(function(v, k){ var d = v.qty - (before[k] || 0); if(d > 0 && !v.menu) jobs.push([k, d]); });
 jobs.forEach(function(j){ for(var n = 0; n < j[1]; n++) window.bpToggleMenu(j[0]); });
 }
 ss.menu = false;
 return r;
 };
 return c;
 };
 var _dc = ssDrawCust;
 ssDrawCust = function(b, i){
 _dc.apply(this, arguments);
 try{
 var c = ssCtx(); if(!c || !isPizza(c)) return;
 var q = b.querySelector('.ss-qty'); if(!q) return;
 var on = !!ss.menu, bt = document.createElement('button');
 bt.type = 'button'; bt.className = 'ss-ch ex menu78' + (on ? ' on' : '');
 bt.style.cssText = 'display:block;width:100%;margin:10px 0 0;text-align:center;font-size:15px;padding:12px 14px';
 bt.innerHTML = (on ? '✅ Menu · togli' : '🍟🥤 Menu · patatine + bibita') + ' <small>+' + MP + ' €</small>';
 bt.onclick = function(ev){ ev.stopPropagation(); ss.menu = !ss.menu; try{ if(navigator.vibrate) navigator.vibrate(12); }catch(x){} ssRedrawTop(); };
 q.after(bt);
 }catch(e){ console.warn('[bp-menu78]', e); }
 };
})();
}catch(e){console.error("[bp] bp-v78-menu-in-order",e)}

/* ===== bp-v79-camera ===== */
try{
(function(){
 var stream = null;
 function mobile(){ return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (navigator.maxTouchPoints > 1 && /Mac/i.test(navigator.platform || '')); }
 function stop(){ try{ if(stream) stream.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} stream = null; var o = document.getElementById('bpCamOv'); if(o) o.remove(); }
 function viaInput(){ var i = document.getElementById('imageCamInput'); if(i) i.click(); }
 window.bpOpenCamera = async function(){
 /* الموبايل: كاميرا النظام مباشرة (أوضح جودة وبتدعم الفلاش والتركيز) */
 if(mobile() || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ viaInput(); return; }
 stop();
 var ov = document.createElement('div'); ov.id = 'bpCamOv';
 ov.innerHTML = '<div class="msg">📸 وجّه الكاميرا إلى ورقة الطلب · Inquadra il foglio</div><video autoplay playsinline muted></video><div class="bar"><button type="button" data-x>✖ Annulla</button><button type="button" class="shot" data-s aria-label="Scatta">●</button><button type="button" data-g>🖼️ Galleria</button></div>';
 document.body.appendChild(ov);
 ov.onclick = function(e){
 if(e.target.closest('[data-x]')) stop();
 else if(e.target.closest('[data-g]')){ stop(); var g = document.getElementById('imageOrderInput'); if(g) g.click(); }
 else if(e.target.closest('[data-s]')) snap();
 };
 try{
 stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: 'environment'}, width: {ideal: 1920}, height: {ideal: 1080}}, audio: false});
 var v = ov.querySelector('video'); v.srcObject = stream; v.play && v.play().catch(function(){});
 }catch(err){ stop(); viaInput(); }
 };
 function snap(){
 var v = document.querySelector('#bpCamOv video'); if(!v || !v.videoWidth) return;
 var c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
 c.getContext('2d').drawImage(v, 0, 0);
 c.toBlob(function(b){
 stop(); if(!b) return;
 var f = new File([b], 'ordine-' + Date.now() + '.jpg', {type: 'image/jpeg'});
 try{ processUploadedOrderImage(f); }catch(e){ console.warn(e); }
 }, 'image/jpeg', 0.92);
 }
 document.addEventListener('keydown', function(e){ if(e.key === 'Escape') stop(); });
})();
}catch(e){console.error("[bp] bp-v79-camera",e)}

/* ===== bp-v80-fit ===== */
try{
(function(){
 var SEL = 'button,select,input:not([type=hidden]),textarea,[role=button]', busy = false, t = 0, lastH = 0;
 function inScroller(el){
 for(var p = el.parentElement; p && p !== document.documentElement; p = p.parentElement){
 var cs = getComputedStyle(p), o = cs.overflowX;
 if((o === 'auto' || o === 'scroll') && p.scrollWidth > p.clientWidth + 1) return true;
 }
 return false;
 }
 function flag(el){
 el.classList.add('bpfit-item');
 var p = el.parentElement, n = 0;
 while(p && n < 4){
 var d = getComputedStyle(p).display;
 if(d.indexOf('flex') >= 0){ p.classList.add('bpfit-wrap'); return; }
 if(d.indexOf('grid') >= 0){ p.classList.add('bpfit-grid'); return; }
 p = p.parentElement; n++;
 }
 }
 function fit(){
 t = 0; if(document.hidden) return; busy = true;
 try{
 var W = document.documentElement.clientWidth, list = document.querySelectorAll(SEL);
 for(var i = 0; i < list.length; i++){
 var el = list[i];
 if(el.closest('.hidden,[hidden],#bpDragLayer,#bpDragLayer2,#bpCamOv,.bp-ghost')) continue;
 var r = el.getBoundingClientRect();
 if(!r.width || !r.height) continue;
 if(r.right <= W + 1 && r.left >= -1) continue;
 if(r.left >= W || r.right <= 0) continue; /* خارج الشاشة بالكامل = درج مقفول */
 if(inScroller(el)) continue;
 flag(el);
 }
 var h = document.querySelector('header');
 if(h){ var hh = Math.round(h.getBoundingClientRect().height); if(hh !== lastH){ lastH = hh; try{ window.dispatchEvent(new Event('resize')); }catch(e){} } }
 }catch(e){ console.warn('[bp-fit]', e); }
 busy = false;
 }
 function sched(){ if(t) return; t = setTimeout(function(){ requestAnimationFrame(fit); }, 250); }
 window.addEventListener('resize', function(){ if(!busy) sched(); });
 window.addEventListener('orientationchange', sched);
 window.addEventListener('load', sched);
 if(window.BP_PERF&&BP_PERF.fit===0){
 try{ new MutationObserver(function(){ if(!busy) sched(); }).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden']}); }catch(e){}
 setInterval(function(){ if(!busy) sched(); }, 3000);
 }else{
 /* v30.1: run on tab change (once, after paint) instead of on every DOM mutation + every 3s */
 try{ if(typeof bpAddTabLayer==='function') bpAddTabLayer(70,function(name,next){ var r=next(name); if(!busy) sched(); return r; }); else console.error('[bp] bpAddTabLayer mancante: fit al cambio tab non attivo'); }catch(e){}
 document.addEventListener('visibilitychange',function(){ if(!document.hidden&&!busy) sched(); });
 }
 sched();
})();
}catch(e){console.error("[bp] bp-v80-fit",e)}

/* ===== bp-v81-mgr ===== */
try{
(function(){
 function tick(){
 var m = false; try{ m = BP_ROLE === 'manager'; }catch(e){}
 var r = document.documentElement; if(r.classList.contains('bp-mgr') !== m) r.classList.toggle('bp-mgr', m);
 if(!m && r.classList.contains('bp-sorting')) r.classList.remove('bp-sorting');
 }
 setInterval(tick, 1000); tick();
})();
}catch(e){console.error("[bp] bp-v81-mgr",e)}

/* ===== bp-v82-del ===== */
try{
(function(){
 function mgr(){ try{ return BP_ROLE === 'manager'; }catch(e){ return false; } }
 function list(){ try{ return window.bpLayoutApi ? window.bpLayoutApi.hiddenIng() : []; }catch(e){ return []; } }
 function openRestore(){
 var old = document.getElementById('bpRestoreOv'); if(old) old.remove();
 var ov = document.createElement('div'); ov.id = 'bpRestoreOv';
 function draw(){
 var l = list();
 ov.innerHTML = '<div class="sh"><b style="font-size:17px">♻️ الإضافات المحذوفة · Aggiunte eliminate</b><p style="font-size:13px;color:#667085">اضغط على أي واحدة لإرجاعها لكل الأجهزة</p>' +
 (l.length ? l.map(function(x){ return '<button type="button" data-k="' + String(x.k).replace(/"/g, '&quot;') + '">↩️ ' + String(x.n).replace(/[&<>]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;'}[c]; }) + '</button>'; }).join('') : '<p>لا يوجد · Nessuna</p>') +
 '<div style="margin-top:8px"><button type="button" data-x style="background:#101828;color:#fff;border-color:#101828">Chiudi · إغلاق</button></div></div>';
 }
 draw(); document.body.appendChild(ov);
 ov.onclick = function(e){
 if(e.target === ov || e.target.closest('[data-x]')){ ov.remove(); return; }
 var b = e.target.closest('[data-k]'); if(!b) return;
 if(window.bpLayoutApi.restoreIng(b.getAttribute('data-k'))){
 draw(); try{ ssRedrawTop(); }catch(x){} try{ if(window.__pkRedrawAll) window.__pkRedrawAll(); }catch(x){}
 }
 };
 }
 var _dc = ssDrawCust;
 ssDrawCust = function(b, i){
 _dc.apply(this, arguments);
 try{
 if(!mgr()) return; var n = list().length; if(!n) return;
 var d = document.createElement('div'); d.className = 'ss-lb';
 d.innerHTML = '<button type="button" class="ss-ch" data-restore>♻️ إضافات محذوفة (' + n + ') · Eliminate</button>';
 d.firstChild.onclick = function(ev){ ev.stopPropagation(); openRestore(); };
 b.appendChild(d);
 }catch(e){ console.warn('[bp-del]', e); }
 };
})();
}catch(e){console.error("[bp] bp-v82-del",e)}

/* ===== bp-v84-acc ===== */
try{
(function(){
 function api(){ return window.bp36 || null; }
 /* b38.14: testi in una sola lingua (IT/AR) */
 function L(it, ar){ try{ return (window.BPAR && BPAR.isOn && BPAR.isOn()) ? ar : it; }catch(e){ return it; } }
 function inv(){ try{ return window.bpInvApi ? window.bpInvApi.list() : []; }catch(e){ return []; } }
 function invById(id){ id = String(id); return inv().filter(function(x){ return String(x.id) === id; })[0] || null; }
 function mgr(){ try{ return BP_ROLE === 'manager'; }catch(e){ return false; } }
 function num(v){ var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) ? 0 : n; }
 function r2(x){ return Math.round(x * 100) / 100; }
 function eur(n){ try{ return euro(n); }catch(e){ return (Math.round(n * 100) / 100).toFixed(2) + ' €'; } }
 function E(s){ return esc(s); }
 function uk(u){
 u = String(u || '').toLowerCase().replace(/\./g, '').trim();
 if(/^(kg|kilo|chili)/.test(u)) return 'kg'; if(u === 'g' || /^gr/.test(u)) return 'g';
 if(/^(l|lt|litri|litro)$/.test(u)) return 'l'; if(/^(pz|pezzi|pezzo|n)$/.test(u)) return 'pz'; return u;
 }
 function compat(a, b){ a = uk(a); b = uk(b); return a === b || (a === 'kg' && b === 'g') || (a === 'g' && b === 'kg'); }
 function toks(s){ return ingNorm(s).split(' ').filter(function(w){ return w.length > 2; }); }
 function score(a, b){
 var ta = toks(a), tb = toks(b); if(!ta.length || !tb.length) return 0; var hit = 0;
 ta.forEach(function(w){ if(tb.some(function(v){ return v === w || v.indexOf(w) === 0 || w.indexOf(v) === 0; })) hit++; });
 return hit / Math.max(ta.length, tb.length);
 }
 var SYN = [[/^salsa bianca$/, 'salsa yogurt'], [/^(insalata|lattuga)$/, 'insalate'], [/^carne( kebab)?$/, 'kebab'], [/^uovo$/, 'uova'], [/^pomodoro fresco$/, 'pomodorini'], [/^melanzana$/, 'melanzane'], [/^pepsi\b/, 'coca grande'], [/^red ?bull/, 'red bull']];
 function best(name){
 var k = ingNorm(name), b = null, s = 0; SYN.some(function(r){ if(r[0].test(k)){ name = r[1]; return true; } return false; });
 k = ingNorm(name); inv().forEach(function(x){ if(!b && ingNorm(x.name) === k){ b = x; s = 9; } });
 if(s === 9) return b;
 inv().forEach(function(x){ var c = score(name, x.name); if(c > s){ s = c; b = x; } });
 return s > 0.5 ? b : null; /* b38.269: «Prosciutto crudo» non si abbina più a «Prosciutto cotto» */
 }
 function invOptions(sel){
 return '<option value="">' + L('— scegli articolo —', '— اختر صنفًا —') + '</option>' + inv().slice().sort(function(a, b){ return String(a.name).localeCompare(String(b.name), 'it'); }).map(function(x){
 return '<option value="' + E(String(x.id)) + '"' + (sel && String(sel.id) === String(x.id) ? ' selected' : '') + '>' + (sel && String(sel.id) === String(x.id) ? '⭐ ' : '') + E(x.name) + ' (' + E(x.unit) + ')</option>';
 }).join('');
 }
 var S = {tab: 'names', q: '', lim: 25};

 /* ---------- 1) riconciliazione nomi ---------- */
 function unlinkedPurchases(){
 var a = api(), g = {};
 a.purLive().forEach(function(p){ (p.lines || []).forEach(function(l){
 var k = ingNorm(l.n); if(!k || (a.isIva && a.isIva(l))) return;
 if(l.inv != null && l.inv !== '' && invById(l.inv)) return;
 var r = g[k] || (g[k] = {k: k, n: l.n, c: 0, t: 0, u: l.u, d: ''}); r.c++; r.t += a.lineTot(l); if(p.date > r.d){ r.d = p.date; r.u = l.u; }
 }); });
 return Object.keys(g).map(function(k){ return g[k]; }).sort(function(x, y){ return y.t - x.t; });
 }
 function unmappedIngredients(){
 var a = api(), out = [], seen = {}, ign = {}; try{ ((a.cfg && a.cfg().ignoreIng) || []).forEach(function(k){ ign[k] = 1; }); }catch(e){}
 var names = []; try{ names = ingUnique(getAllKnownIngredients()); }catch(e){}
 names.forEach(function(n){
 var k = ingNorm(n); if(!k || seen[k] || ign[k]) return; seen[k] = 1;
 if(a.invMatch(n)) return; out.push({k: k, n: n});
 });
 return out;
 }
 function mismatches(){
 var a = api(), g = {};
 a.purLive().forEach(function(p){ (p.lines || []).forEach(function(l){
 if(l.inv == null || l.inv === '' || (a.isIva && a.isIva(l))) return; var i = invById(l.inv); if(!i) return;
 if(compat(l.u, i.unit)) return; if(num(l.invq) > 0) return;
 var k = ingNorm(l.n); if(a.conv()[k]) return;
 var r = g[k] || (g[k] = {k: k, n: l.n, c: 0, u: l.u, inv: i}); r.c++;
 }); });
 return Object.keys(g).map(function(k){ return g[k]; });
 }
 function relink(k, id){
 var a = api(), all = a.purAll(), ch = 0;
 all.forEach(function(p){ var m = false; (p.lines || []).forEach(function(l){ if(ingNorm(l.n) === k && String(l.inv == null ? '' : l.inv) !== String(id)){ l.inv = id; m = true; ch++; } }); if(m) p._u = Date.now(); });
 if(ch) a.purSave(all);
 return ch;
 }
 function dupes(){
 var L = inv(), out = [];
 for(var i = 0; i < L.length; i++) for(var j = i + 1; j < L.length; j++){
 var a = ingNorm(L[i].name), b = ingNorm(L[j].name); if(!a || !b) continue;
 if(a === b || (a.length >= 4 && b.length >= 4 && (a.indexOf(b) >= 0 || b.indexOf(a) >= 0)) || score(L[i].name, L[j].name) >= 0.99) out.push([L[i], L[j]]);
 }
 return out;
 }
 function drawNames(){
 var a = api(), h = '', up = unlinkedPurchases(), ig = unmappedIngredients(), mm = mismatches(), al = a.aliases();
 h += '<div class="kpi"><div>' + L('Acquisti non collegati', 'مشتريات غير مربوطة') + '<b class="' + (up.length ? 'warn' : 'good') + '">' + up.length + '</b></div><div>' + L('Ingredienti senza articolo', 'مكوّنات بدون صنف') + '<b class="' + (ig.length ? 'warn' : 'good') + '">' + ig.length + '</b></div><div>' + L('Unità da convertire', 'وحدات تحتاج إلى تحويل') + '<b class="' + (mm.length ? 'bad' : 'good') + '">' + mm.length + '</b></div><div>' + L('Nomi nel dizionario', 'أسماء في القاموس') + '<b>' + Object.keys(al).length + '</b></div></div>';
 h += '<p class="sm">' + L('Il dizionario collega qualsiasi nome (italiano / arabo / abbreviazione) a un solo articolo di magazzino, così lo stesso articolo si conta una volta sola in acquisti, magazzino, ricette e costi. Le fatture vecchie si collegano solo per il costo e non aumentano di nuovo la giacenza.', 'يربط القاموس أي اسم (إيطالي / عربي / اختصار) بصنف واحد في المخزون، فيُحتسب الصنف نفسه مرة واحدة في المشتريات والمخزون والوصفات والتكلفة. تُربط الفواتير القديمة للتكلفة فقط ولا تزيد المخزون مرة أخرى.') + '</p>';
 if(mm.length){
 h += '<h4>' + L('⚖️ Unità da convertire', '⚖️ وحدات مختلفة تحتاج إلى تحويل') + '</h4>';
 mm.forEach(function(r){
 h += '<div class="card" data-row="' + E(r.k) + '"><b>' + E(r.n) + '</b><span class="sm">' + r.c + L(' righe · acquisto in «', ' سطر · الشراء بوحدة «') + E(r.u) + L('» ma magazzino in «', '» والمخزون بوحدة «') + E(r.inv.unit) + '» (' + E(r.inv.name) + ')</span>' +
 '<input type="number" step="any" inputmode="decimal" data-f placeholder="1 ' + E(r.u) + ' = ? ' + E(r.inv.unit) + ' (' + L('es.', 'مثلًا') + ' 10)"><div class="row"><button type="button" class="ok" data-act="conv" data-k="' + E(r.k) + '" data-n="' + E(r.n) + '">' + L('💾 Salva fattore', '💾 حفظ المعامل') + '</button></div></div>';
 });
 }
 var sugAll = up.filter(function(r){ var bb = best(r.n); return bb && compat(r.u, bb.unit); });
 if(sugAll.length) h += '<button type="button" class="ok" data-act="link-all" style="width:100%;min-height:52px;font-size:16px">' + L('✨ Collega tutti i suggeriti (', '✨ اربط كل المقترحات (') + sugAll.length + ')</button><p class="sm">' + L('Ti mostro l’elenco prima di confermare.', 'هتشوف القائمة قبل التأكيد.') + '</p>';
 h += '<h4>' + L('🧾 Acquisti non collegati', '🧾 أسماء مشتريات غير مربوطة') + '</h4>';
 if(!up.length) h += '<p class="good">' + L('✅ Tutte le righe d\'acquisto sono collegate', '✅ كل أسطر المشتريات مربوطة') + '</p>';
 up.slice(0, S.lim).forEach(function(r){
 var b = best(r.n);
 h += '<div class="card" data-row="' + E(r.k) + '"><b>' + E(r.n) + '</b><span class="sm">' + r.c + '× · ' + eur(r.t) + ' · ' + E(r.u || '') + '</span><select data-inv>' + invOptions(b) + '</select>' +
 '<div class="row"><button type="button" class="ok" data-act="link-pur" data-k="' + E(r.k) + '" data-n="' + E(r.n) + '">' + L('🔗 Collega', '🔗 ربط') + '</button><button type="button" data-act="new-pur" data-k="' + E(r.k) + '" data-n="' + E(r.n) + '" data-u="' + E(uk(r.u) === 'l' ? 'lt' : (uk(r.u) || 'pz')) + '">' + L('➕ Nuovo articolo', '➕ صنف جديد') + '</button></div></div>';
 });
 if(up.length > S.lim) h += '<button type="button" data-act="more">' + L('Mostra altri (', 'عرض المزيد (') + (up.length - S.lim) + ')</button>';
 h += '<h4>' + L('🥬 Ingredienti del menu senza articolo', '🥬 مكوّنات المنيو بدون صنف') + '</h4>';
 var q = ingNorm(S.q || '');
 h += '<input data-q placeholder="' + L('🔍 Cerca', '🔍 بحث') + '" value="' + E(S.q) + '">';
 var sugIg = ig.filter(function(r){ return best(r.n); });
 if(sugIg.length) h += '<button type="button" class="ok" data-act="link-all-ing" style="width:100%;min-height:52px;font-size:16px">' + L('✨ Collega tutti i suggeriti (', '✨ اربط كل المقترحات (') + sugIg.length + ')</button>';
 var igf = ig.filter(function(r){ return !q || r.k.indexOf(q) >= 0; });
 if(!igf.length) h += '<p class="good">' + L('✅ Nessuno', '✅ لا يوجد') + '</p>';
 igf.slice(0, S.lim).forEach(function(r){
 var b = best(r.n);
 h += '<div class="card" data-row="' + E(r.k) + '"><b>' + E(r.n) + '</b><select data-inv>' + invOptions(b) + '</select>' +
 '<div class="row"><button type="button" class="ok" data-act="link-ing" data-k="' + E(r.k) + '" data-n="' + E(r.n) + '">' + L('🔗 Collega', '🔗 ربط') + '</button>' +
 '<button type="button" data-act="ign-ing" data-k="' + E(r.k) + '">' + L('🚫 Non lo uso', '🚫 مش بستخدمه') + '</button><select data-un style="margin-top:0"><option>kg</option><option>g</option><option>lt</option><option>pz</option></select><button type="button" data-act="new-ing" data-k="' + E(r.k) + '" data-n="' + E(r.n) + '">' + L('➕ Nuovo articolo', '➕ صنف جديد') + '</button></div></div>';
 });
 var igl = (a.cfg().ignoreIng || []);
 if(igl.length) h += '<details class="card"><summary>' + L('🚫 Ignorati (', '🚫 المتجاهلة (') + igl.length + ')</summary>' + igl.map(function(k){ return '<div class="row" style="align-items:center;margin-top:2px"><span style="flex:1 1 60%">' + E(k) + '</span><button type="button" data-act="unign" data-k="' + E(k) + '">' + L('↩️ Ripristina', '↩️ استرجاع') + '</button></div>'; }).join('') + '</details>';
 var ak = Object.keys(al);
 if(ak.length){
 h += '<h4>' + L('📖 Dizionario', '📖 القاموس') + '</h4><div class="card">' + ak.slice(0, 80).map(function(k){ var i = invById(al[k]); return '<div class="row" style="align-items:center;margin-top:2px"><span style="flex:1 1 60%">' + E(k) + ' → <b>' + (i ? E(i.name) : '⚠️ ?') + '</b></span><button type="button" data-act="unalias" data-k="' + E(k) + '" style="flex:0 0 auto">✕</button></div>'; }).join('') + '</div>';
 }
 return h;
 }

 /* ---------- 2) costi e valore magazzino ---------- */
 var ADJK = 'bp_inv_adj_v1';
 function adjLog(){ try{ var v = JSON.parse(localStorage.getItem(ADJK) || '[]'); return Array.isArray(v) ? v : []; }catch(e){ return []; } }
 function lastCosts(){
 var a = api(), res = {};
 a.purLive().sort(function(x, y){ return String(x.date).localeCompare(String(y.date)); }).forEach(function(p){ (p.lines || []).forEach(function(l){
 if(l.inv == null || l.inv === '' || (a.isIva && a.isIva(l))) return; var i = invById(l.inv); if(!i) return;
 var d = a.invDelta(l, i), t = a.lineTot(l); if(d > 0 && t > 0) res[String(l.inv)] = {cost: t / d, date: p.date};
 }); });
 return res;
 }
 function valuation(){
 var a = api(), uc = {}; try{ uc = a.unitCosts(toLocalDateStr(new Date())); }catch(e){}
 var lc = lastCosts(), rows = [], tot = 0, noCost = 0;
 inv().forEach(function(i){
 var c = uc[String(i.id)], l = lc[String(i.id)], st = Number(i.stock) || 0, v = c ? st * c.cost : 0;
 if(!c) noCost++; tot += v;
 rows.push({i: i, st: st, avg: c ? c.cost : null, src: c ? c.src : '', last: l ? l.cost : null, v: v, low: st <= Number(i.min_alert)});
 });
 return {rows: rows.sort(function(x, y){ return y.v - x.v; }), tot: r2(tot), noCost: noCost};
 }
 function drawCosts(){
 var V = valuation(), h = '', log = adjLog(), cut = Date.now() - 30 * 864e5, adj = 0;
 log.forEach(function(x){ if(x.t >= cut) adj += x.v || 0; });
 h += '<div class="kpi"><div>' + L('Valore magazzino', 'قيمة المخزون') + '<b>' + eur(V.tot) + '</b></div><div>' + L('Articoli', 'الأصناف') + '<b>' + V.rows.length + '</b></div><div>' + L('Senza costo', 'بدون تكلفة') + '<b class="' + (V.noCost ? 'warn' : 'good') + '">' + V.noCost + '</b></div><div>' + L('Rettifiche 30 gg', 'التسويات (30 يومًا)') + '<b class="' + (adj < 0 ? 'bad' : '') + '">' + eur(adj) + '</b></div></div>';
 h += '<p class="sm">' + L('Costo = media ponderata degli acquisti degli ultimi 90 giorni (totale pagato ÷ quantità nell\'unità di magazzino); Valore = giacenza × costo. «Ultimo» mostra l\'andamento. L\'inventario registra la differenza di quantità con il suo valore come ammanco/eccedenza.', 'التكلفة = المتوسط المرجّح لمشتريات آخر 90 يومًا (إجمالي المدفوع ÷ الكمية بوحدة المخزون)، والقيمة = الرصيد × التكلفة. يوضّح «الأخير» اتجاه السعر. يسجّل الجرد فرق الكمية بقيمته كعجز أو زيادة.') + '</p>';
 h += '<div class="row"><button type="button" data-act="csv">' + L('📋 Copia come CSV', '📋 نسخ بصيغة CSV') + '</button></div>';
 h += '<div style="overflow-x:auto"><table><thead><tr><th>' + L('Articolo', 'الصنف') + '</th><th class="n">' + L('Giac.', 'الرصيد') + '</th><th class="n">' + L('Costo medio', 'متوسط التكلفة') + '</th><th class="n">' + L('Ultimo', 'الأخير') + '</th><th class="n">' + L('Valore', 'القيمة') + '</th><th></th></tr></thead><tbody>';
 V.rows.forEach(function(r){
 var dv = (r.avg && r.last) ? (r.last / r.avg - 1) * 100 : null;
 h += '<tr><td>' + E(r.i.name) + (r.low ? ' <span class="bad">⚠️</span>' : '') + '</td><td class="n">' + (Math.round(r.st * 1000) / 1000) + ' ' + E(r.i.unit) + '</td><td class="n">' + (r.avg != null ? eur(r.avg) + '<span class="sm">' + E(r.src) + '</span>' : '<span class="warn">—</span>') + '</td><td class="n">' + (r.last != null ? eur(r.last) + (dv != null && Math.abs(dv) >= 5 ? '<span class="sm ' + (dv > 0 ? 'bad' : 'good') + '">' + (dv > 0 ? '+' : '') + dv.toFixed(0) + '%</span>' : '') : '—') + '</td><td class="n"><b>' + eur(r.v) + '</b></td><td><button type="button" data-act="count" data-id="' + E(String(r.i.id)) + '">' + L('✏️ Conta', '✏️ جرد') + '</button></td></tr>';
 });
 h += '</tbody></table></div>';
 if(log.length){
 h += '<h4>' + L('🧮 Ultime rettifiche', '🧮 آخر التسويات') + '</h4>' + log.slice(-8).reverse().map(function(x){ return '<div class="sm">' + E(new Date(x.t).toLocaleDateString('it-IT')) + ' · ' + E(x.n) + ' · ' + (x.d > 0 ? '+' : '') + x.d + ' · ' + eur(x.v || 0) + '</div>'; }).join('');
 }
 return h;
 }

 /* ---------- 3) controlli ---------- */
 function drawChecks(){
 var a = api(), h = '', d = dupes(), C = (a.cfg && a.cfg()) || {}, R = C.recipes || {}, miss = [], noRecipe = 0;
 Object.keys(R).forEach(function(k){ ((R[k] || {}).lines || []).forEach(function(l){ if(l.inv != null && !invById(l.inv)) miss.push(k); }); });
 var odd = inv().filter(function(i){ return ['kg', 'g', 'l', 'pz', 'ml', 'cl'].indexOf(uk(i.unit)) < 0; });
 var uc = {}; try{ uc = a.unitCosts(toLocalDateStr(new Date())); }catch(e){}
 var nc = inv().filter(function(i){ return !uc[String(i.id)]; });
 function sec(t, arr, fn, ok){ return '<h4>' + t + '</h4>' + (arr.length ? '<div class="card">' + arr.slice(0, 40).map(fn).join('') + '</div>' : '<p class="good">✅ ' + ok + '</p>'); }
 h += sec(L('👯 Articoli doppi in magazzino', '👯 أصناف مكررة في المخزون'), d, function(p){ return '<div>' + E(p[0].name) + ' ⟷ ' + E(p[1].name) + '</div>'; }, L('Nessun articolo simile', 'لا توجد أصناف متشابهة'));
 h += '<p class="sm">' + L('Se ci sono due articoli per la stessa materia prima, usane uno ed elimina l\'altro dalla scheda Magazzino dopo averne spostato la giacenza.', 'إذا وُجد صنفان للمادة الخام نفسها، فاستخدم أحدهما واحذف الآخر من تبويب المخزون بعد نقل الرصيد.') + '</p>';
 h += sec(L('📦 Articoli senza costo (nessun acquisto collegato)', '📦 أصناف بدون تكلفة (لا توجد مشتريات مربوطة)'), nc, function(i){ return '<div>' + E(i.name) + ' <span class="sm">' + E(i.unit) + '</span></div>'; }, L('Tutti gli articoli hanno un costo', 'كل الأصناف لها تكلفة'));
 h += sec(L('📏 Unità sconosciute', '📏 وحدات غير معروفة'), odd, function(i){ return '<div>' + E(i.name) + ' — «' + E(i.unit) + '»</div>'; }, L('Unità corrette', 'الوحدات سليمة'));
 h += sec(L('🍕 Ricette che puntano a un articolo eliminato', '🍕 وصفات تشير إلى صنف محذوف'), miss, function(k){ return '<div>' + E(k) + '</div>'; }, L('Ricette corrette', 'الوصفات سليمة'));
 return h;
 }

 /* ---------- overlay ---------- */
 function paint(){
 var o = document.getElementById('bpAccOv'); if(!o) return;
 var b = o.querySelector('.bd'), st = b.scrollTop, h = '';
 try{ h = S.tab === 'names' ? drawNames() : S.tab === 'costs' ? drawCosts() : drawChecks(); }catch(e){ h = '<p class="bad">' + E(e.message) + '</p>'; console.warn('[bp-acc]', e); }
 b.innerHTML = h; b.scrollTop = st;
 [].forEach.call(o.querySelectorAll('.tb button'), function(t){ t.classList.toggle('on', t.getAttribute('data-t') === S.tab); });
 }
 function toast(m, bad){ try{ bpFlash(m, bad); }catch(e){ alert(m); } }
 function open(tab){
 if(typeof tab === 'string') S.tab = tab;
 if(!mgr()){ toast(L('❌ Solo il responsabile', '❌ من حساب المسؤول فقط'), true); return; }
 if(!api()){ toast(L('⏳ L\'app si sta ancora caricando', '⏳ التطبيق ما زال قيد التحميل'), true); return; }
 try{ window.bpInvApi && window.bpInvApi.reload(); }catch(e){}
 var old = document.getElementById('bpAccOv'); if(old) old.remove();
 var o = document.createElement('div'); o.id = 'bpAccOv'; o.className = 'no-print';
 o.innerHTML = '<div class="sh"><div class="hd"><span>' + L('🧮 Contabilità articoli', '🧮 محاسبة الأصناف') + '</span><button type="button" data-x>✕</button></div><div class="tb"><button type="button" data-t="names">' + L('🔗 Nomi', '🔗 الأسماء') + '</button><button type="button" data-t="costs">' + L('💶 Costi e valore', '💶 التكلفة والقيمة') + '</button><button type="button" data-t="checks">' + L('✅ Controlli', '✅ الفحوصات') + '</button></div><div class="bd"></div></div>';
 document.body.appendChild(o); S.lim = 25; paint();
 o.addEventListener('click', onClick);
 o.addEventListener('input', function(e){ if(e.target.hasAttribute('data-q')){ S.q = e.target.value; var p = e.target.selectionStart; paint(); var q = o.querySelector('[data-q]'); if(q){ q.focus(); try{ q.setSelectionRange(p, p); }catch(x){} } } });
 }
 async function onClick(e){
 var o = document.getElementById('bpAccOv'); if(!o) return;
 if(e.target === o || e.target.closest('[data-x]')){ o.remove(); return; }
 var t = e.target.closest('[data-t]'); if(t){ S.tab = t.getAttribute('data-t'); S.lim = 25; paint(); return; }
 var b = e.target.closest('[data-act]'); if(!b) return;
 var act = b.getAttribute('data-act'), k = b.getAttribute('data-k'), n = b.getAttribute('data-n'), row = b.closest('[data-row]'), a = api();
 if(act === 'more'){ S.lim += 40; paint(); return; }
 if(act === 'ign-ing'){ var cg = a.cfg(); cg.ignoreIng = cg.ignoreIng || []; if(cg.ignoreIng.indexOf(k) < 0) cg.ignoreIng.push(k); if(!a.saveCfg()){ toast(L('❌ Solo il responsabile può salvare', '❌ الحفظ من حساب المسؤول فقط'), true); return; } toast(L('🚫 Nascosto', '🚫 اتخفى')); paint(); return; }
 if(act === 'unign'){ var cg2 = a.cfg(); cg2.ignoreIng = (cg2.ignoreIng || []).filter(function(x){ return x !== k; }); a.saveCfg(); paint(); return; }
 if(act === 'link-all-ing'){
 var sg2 = unmappedIngredients().map(function(r){ return {r: r, b: best(r.n)}; }).filter(function(x){ return x.b; });
 if(!sg2.length){ toast(L('Nessun suggerimento', 'مفيش مقترحات'), true); return; }
 if(!confirm(L('Collego ', 'هربط ') + sg2.length + L(' ingredienti:', ' مكوّن:') + '\n\n' + sg2.slice(0, 16).map(function(x){ return x.r.n + '  →  ' + x.b.name; }).join('\n') + (sg2.length > 16 ? '\n…' : ''))) return;
 var ok2 = 0; sg2.forEach(function(x){ if(a.setAlias(x.r.n, x.b.id)) ok2++; });
 if(!ok2){ toast(L('❌ Solo il responsabile può salvare', '❌ الحفظ من حساب المسؤول فقط'), true); return; }
 toast(L('🔗 Collegati ', '🔗 تم ربط ') + ok2); paint(); return;
 }
 if(act === 'link-all'){
 var sg = unlinkedPurchases().map(function(r){ return {r: r, b: best(r.n)}; }).filter(function(x){ return x.b && compat(x.r.u, x.b.unit); });
 if(!sg.length){ toast(L('Nessun suggerimento', 'مفيش مقترحات'), true); return; }
 if(!confirm(L('Collego ', 'هربط ') + sg.length + L(' nomi:', ' اسم:') + '\n\n' + sg.slice(0, 14).map(function(x){ return x.r.n + '  →  ' + x.b.name; }).join('\n') + (sg.length > 14 ? '\n…' : ''))) return;
 var okn = 0, chn = 0; sg.forEach(function(x){ if(a.setAlias(x.r.n, x.b.id)){ okn++; chn += relink(x.r.k, x.b.id); } });
 if(!okn){ toast(L('❌ Solo il responsabile può salvare', '❌ الحفظ من حساب المسؤول فقط'), true); return; }
 toast(L('🔗 Collegati ', '🔗 تم ربط ') + okn + ' · ' + chn + L(' righe', ' سطر')); paint(); return;
 }
 if(act === 'unalias'){ if(a.delAlias(k)) paint(); return; }
 if(act === 'link-pur' || act === 'link-ing'){
 var sel = row && row.querySelector('[data-inv]'), id = sel && sel.value; if(!id){ toast(L('Scegli prima un articolo', 'اختر الصنف أولًا'), true); return; }
 if(!a.setAlias(n, id)){ toast(L('❌ Solo il responsabile può salvare', '❌ الحفظ من حساب المسؤول فقط'), true); return; }
 var ch = act === 'link-pur' ? relink(k, id) : 0;
 toast(L('🔗 Collegato', '🔗 تم الربط') + (ch ? ' · ' + ch + L(' righe', ' سطر') : '')); paint(); return;
 }
 if(act === 'new-pur' || act === 'new-ing'){
 var un = act === 'new-ing' ? ((row.querySelector('[data-un]') || {}).value || 'kg') : (b.getAttribute('data-u') || 'pz');
 if(!window.bpInvApi){ toast(L('Magazzino non disponibile', 'المخزون غير متاح'), true); return; }
 var nid = await window.bpInvApi.create(n, un, 0, 5); if(!nid){ toast(L('❌ Impossibile creare l\'articolo', '❌ تعذّر إنشاء الصنف'), true); return; }
 a.setAlias(n, nid); var c2 = act === 'new-pur' ? relink(k, nid) : 0;
 toast(L('➕ Creato l\'articolo «', '➕ تم إنشاء الصنف «') + n + '»' + (c2 ? ' · ' + c2 + L(' righe', ' سطر') : '')); paint(); return;
 }
 if(act === 'conv'){
 var f = num((row.querySelector('[data-f]') || {}).value); if(!(f > 0)){ toast(L('Scrivi un numero maggiore di zero', 'اكتب رقمًا أكبر من الصفر'), true); return; }
 if(a.setConv(n, f)){ toast(L('⚖️ Fattore di conversione salvato', '⚖️ تم حفظ معامل التحويل')); paint(); } return;
 }
 if(act === 'count'){
 var id2 = b.getAttribute('data-id'), it = invById(id2); if(!it) return;
 var v = prompt(L('Conteggio reale di «', 'الجرد الفعلي لـ «') + it.name + '» (' + it.unit + ')\n' + L('Giacenza attuale: ', 'الرصيد الحالي: ') + it.stock, String(it.stock)); if(v == null) return;
 var cnt = num(v); if(v.trim() === '' || cnt < 0) return;
 var diff = Math.round((cnt - Number(it.stock || 0)) * 1000) / 1000; if(!diff){ toast(L('Nessuna differenza', 'لا يوجد فرق')); return; }
 var uc = {}; try{ uc = a.unitCosts(toLocalDateStr(new Date())); }catch(x){}
 var cost = uc[String(it.id)] ? uc[String(it.id)].cost : 0;
 if(!confirm(L('Rettifica ', 'تسوية ') + it.name + ': ' + (diff > 0 ? '+' : '') + diff + ' ' + it.unit + (cost ? ' ≈ ' + eur(diff * cost) : '') + L('?', '؟'))) return;
 var okk = await window.bpInvApi.adjust(it.id, diff);
 if(okk){ var lg = adjLog(); lg.push({t: Date.now(), id: it.id, n: it.name, d: diff, v: r2(diff * cost)}); try{ localStorage.setItem(ADJK, JSON.stringify(lg.slice(-300))); }catch(x){} try{ await window.bpInvApi.reload(); }catch(x){} toast(L('✅ Rettifica registrata', '✅ تمت التسوية')); paint(); }
 else toast(L('❌ Rettifica non riuscita', '❌ فشلت التسوية'), true);
 return;
 }
 if(act === 'csv'){
 var V = valuation(), csv = 'Articolo;Unita;Giacenza;Costo medio;Ultimo costo;Valore\n' + V.rows.map(function(r){ return [r.i.name, r.i.unit, r.st, r.avg != null ? r2(r.avg) : '', r.last != null ? r2(r.last) : '', r2(r.v)].join(';'); }).join('\n');
 try{ await navigator.clipboard.writeText(csv); toast(L('📋 Copiato', '📋 تم النسخ')); }catch(x){ prompt(L('Copia:', 'انسخ:'), csv); }
 }
 }
 window.bpAcc = {open: open, counts: function(){ try{ return {pur: unlinkedPurchases().length, ing: unmappedIngredients().length}; }catch(e){ return {pur: 0, ing: 0}; } }};
 /* pulsante d'ingresso nelle schede Acquisti e Magazzino (solo responsabile) */
 function bpAccIns(){
 if(!mgr()) return;
 ['purchasesTab', 'inventoryTab'].forEach(function(id){
 var t = document.getElementById(id); if(!t || t.classList.contains('hidden')) return; var ob = t.querySelector('#bpAccBtn'); if(ob){ var tx = L('🧮 Contabilità articoli', '🧮 محاسبة الأصناف'); if(ob.textContent !== tx) ob.textContent = tx; return; }
 var b = document.createElement('button'); b.type = 'button'; b.id = 'bpAccBtn'; b.className = 'secondary'; b.textContent = L('🧮 Contabilità articoli', '🧮 محاسبة الأصناف');
 b.onclick = open; t.insertBefore(b, t.firstChild);
 });
 
 ['purchasesTab', 'inventoryTab'].forEach(function(id){ var t = document.getElementById(id); if(t && !t._bpAccObs){ t._bpAccObs = new MutationObserver(bpAccIns); t._bpAccObs.observe(t, {childList: true}); } });
 }
 setInterval(bpAccIns, 1500);
})();
}catch(e){console.error("[bp] bp-v84-acc",e)}

