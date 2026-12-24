
/* b38.189 · «لوحدي»: (1) تسجيل المكالمة بيتشارك من سامسونج للبرنامج ويستنى كمسودة
   (2) وضع لوحدي: ميعاد تقديري للزبون، أقرب أوردر، تنبيه صوتي قبل الميعاد، طباعة تلقائية */
(function(){
 'use strict';
 if(window.__bpSolo) return; window.__bpSolo = 1;
 var KEY = 'bp_solo_day', PREV = 'bp_solo_prev_auto', DONE = 'bp_solo_alerted', SC = 'bp-share';
 var OPEN = [], REC = [], busy = false, lock = null, lastPoll = 0, audio = null;
 function L(i, a){ try{ return window.bpL ? bpL(i, a) : i; }catch(e){ return i; } }
 function $(i){ return document.getElementById(i); }
 function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); if(v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); }catch(e){ return null; } }
 function flash(m, bad){ try{ bpFlash(m, bad); }catch(e){} }
 function bday(){ return toLocalDateStr(new Date(Date.now() - 6 * 3600000)); }
 function hhmm(d){ return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
 function staff(){ var r = document.body.getAttribute('data-role') || ''; var app = $('app'); return !!app && !app.classList.contains('hidden') && /^(manager|cashier)$/.test(r); }
 function isOn(){ return ls(KEY) === bday(); }

 /* ---------- التسجيلات المشاركة ---------- */
 async function recList(){ try{ if(!window.caches) return []; var c = await caches.open(SC); return (await c.keys()).sort(function(a, b){ return a.url < b.url ? -1 : 1; }); }catch(e){ return []; } }
 async function recDrop(req){ try{ var c = await caches.open(SC); await c.delete(req); }catch(e){} }
 async function recRun(){
  if(busy) return;
  var req = REC[0]; if(!req) return;
  if(typeof cart !== 'undefined' && cart.size > 0){ flash(L('📞 Prima salva l’ordine nel carrello', '📞 احفظ الأوردر اللي في السلة الأول'), true); return; }
  if(typeof window.handleAudioFileUpload !== 'function') return;
  busy = true; paintRec();
  try{
   var c = await caches.open(SC), res = await c.match(req); if(!res){ return; }
   var name = 'call.m4a'; try{ name = decodeURIComponent(res.headers.get('x-name') || name); }catch(e){}
   var file = new File([await res.blob()], name, {type:res.headers.get('content-type') || 'audio/mp4'});
   try{ switchTab('new'); }catch(e){}
   await window.handleAudioFileUpload({files:[file], value:''});
   if(typeof cart !== 'undefined' && cart.size > 0){ await recDrop(req); flash(L('📞 Controlla l’ordine e salvalo', '📞 راجع الأوردر واحفظه')); }
   else flash(L('📞 La registrazione è ancora in attesa · riprova o toglila', '📞 التسجيل لسه مستني · اضغط عليه تاني أو امسحه'), true);
  }catch(e){ flash(L('⚠️ Registrazione non leggibile: ', '⚠️ ما قدرتش أقرا التسجيل: ') + (e.message || e), true); }
  finally{ busy = false; recPoll(); }
 }
 function paintRec(){
  var p = $('bpRecPill');
  if(!REC.length || !staff()){ if(p) p.remove(); return; }
  if(!p){
   p = document.createElement('div'); p.id = 'bpRecPill'; p.setAttribute('data-noar', '1'); p.setAttribute('dir', L('ltr', 'rtl'));
   p.addEventListener('click', function(e){
    if(e.target.closest('[data-x]')){ if(confirm(L('Togliere la registrazione più vecchia dalla lista? (L’originale resta sul telefono)', 'تمسح أقدم تسجيل من القايمة؟ (التسجيل الأصلي في سامسونج بيفضل)'))) recDrop(REC[0]).then(recPoll); }
    else recRun();
   });
   document.body.appendChild(p);
  }
  var h = '<button type="button" data-go>' + (busy ? L('⏳ Analisi in corso…', '⏳ بيتحلل…') : L('📞 Registrazione in attesa', '📞 تسجيل مستني') + (REC.length > 1 ? ' (' + REC.length + ')' : '') + L(' · tocca', ' · اضغط')) + '</button><button type="button" data-x>✕</button>';
  if(p.innerHTML !== h) p.innerHTML = h;
 }
 async function recPoll(){ REC = await recList(); paintRec(); }

 /* ---------- الأوردرات المفتوحة ---------- */
 function target(o){
  var t = ''; try{ t = splitTimeAndNotes(o.notes).time || ''; }catch(e){}
  var base = null; try{ base = new Date(bpEffTs(o)); }catch(e){}
  if(!base || isNaN(base)) base = new Date(o.created_at);
  var m = String(t).match(/(\d{1,2}):(\d{2})/);
  if(m){ var d = new Date(base); d.setHours(+m[1], +m[2], 0, 0); return d; }
  return new Date(new Date(o.created_at).getTime() + 30 * 60000);
 }
 function isCons(o){ return /consegna|domicilio/i.test(String(o.order_type || '')); }
 function units(o){
  var u = 0;
  (o.order_items || []).forEach(function(i){
   var k = ''; try{ k = bpWorkCat(i).k; }catch(e){}
   var q = Number(i.quantity || 1);
   if(k === 'pizza' || k === 'panino') u += q; else if(k === 'fritto') u += q * 0.5;
  });
  return u;
 }
 async function ordPoll(){
  lastPoll = Date.now();
  try{
   var from = new Date(Date.now() - 12 * 3600000).toISOString();
   var r = await sb.from('orders').select('*,order_items(product_name,quantity,size)').or('created_at.gte.' + from + ',is_scheduled.eq.true').order('created_at', {ascending:false}).limit(200);
   if(r.error) throw r.error;
   var lo = Date.now() - 3 * 3600000, hi = Date.now() + 12 * 3600000;
   OPEN = (r.data || []).filter(function(o){
    var s = normStatus(o.status); if(s === 'Completato' || s === 'Annullato') return false;
    var t = target(o).getTime(); return t > lo && t < hi;
   }).sort(function(a, b){ return target(a) - target(b); });
  }catch(e){ /* من غير نت: نسيب آخر قايمة */ }
 }
 function estimate(cons){
  var soon = Date.now() + 45 * 60000, load = 0, runs = 0;
  OPEN.forEach(function(o){ if(normStatus(o.status) === 'Pronto' || target(o).getTime() > soon) return; load += units(o); if(isCons(o)) runs++; });
  var min = 15 + load * 2.5 + (cons ? 15 + runs * 6 : 0);
  min = Math.ceil(min / 5) * 5;
  var t0 = Date.now(), shut = !!window.bpAperto && !bpAperto.at(t0); if(shut) t0 = bpAperto.next(t0); /* b38.505 */
  var d = new Date(t0 + min * 60000); d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
  var at = d.getHours() < 5 ? '23:45' : d.getHours() < 11 ? '11:00' : hhmm(d); /* قايمة الوقت في الكاسا من 11 لـ 23 */
  return {min:Math.round((d - Date.now()) / 60000), at:at, shut:shut};
 }
 function num(o){ var s = ''; try{ s = String(window.bpShop.seq(o) || ''); }catch(e){} var n = parseInt(s.replace(/\D+/g, ''), 10); return n || o.id; }

 /* ---------- التنبيه ---------- */
 function beep(){
  try{
   audio = audio || new (window.AudioContext || window.webkitAudioContext)();
   if(audio.state === 'suspended') audio.resume();
   [0, 0.25, 0.5].forEach(function(t){ var o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 1040; g.gain.value = 0.5; o.connect(g); g.connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + 0.15); });
  }catch(e){}
  try{ navigator.vibrate && navigator.vibrate([300, 150, 300]); }catch(e){}
 }
 function say(txt){ try{ if(!window.speechSynthesis) return; var u = new SpeechSynthesisUtterance(txt); u.lang = 'it-IT'; setTimeout(function(){ speechSynthesis.speak(u); }, 900); }catch(e){} }
 function alerts(){
  var seen = {}; try{ seen = JSON.parse(ls(DONE) || '{}') || {}; }catch(e){}
  if(seen.day !== bday()) seen = {day:bday()};
  var due = OPEN.filter(function(o){
   if(normStatus(o.status) === 'Pronto' || seen[o.id]) return false;
   var m = (target(o) - Date.now()) / 60000; return m <= (isCons(o) ? 20 : 10) && m > -15;
  });
  if(!due.length) return;
  var o = due[0], m = Math.max(0, Math.round((target(o) - Date.now()) / 60000));
  seen[o.id] = 1; ls(DONE, JSON.stringify(seen));
  var lv = window.bpAv ? bpAv.m('due') : 3; if(!lv) return; if(lv >= 2) beep();
  if(lv >= 3) say('Ordine numero ' + num(o) + (isCons(o) ? ', consegna' : '') + (m ? ', tra ' + m + ' minuti' : ', adesso'));
  flash(L('⏰ N. ', '⏰ رقم ') + num(o) + (isCons(o) ? L(' consegna', ' توصيل') : '') + ' · ' + (m ? L('mancano ' + m + ' minuti', 'فاضل ' + m + ' دقيقة') : L('è ora', 'ميعاده دلوقتي')), true);
 }

 /* ---------- الوضع ---------- */
 async function wake(){ try{ if(isOn() && navigator.wakeLock && !lock && !document.hidden){ lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', function(){ lock = null; }); } }catch(e){} }
 function turnOff(){
  var prev = ls(PREV); if(prev !== null) ls('bp_auto_print', prev);
  ls(PREV, null); ls(KEY, null);
  try{ lock && lock.release(); }catch(e){} lock = null;
 }
 function toggle(){
  if(isOn()){ turnOff(); flash(L('🧍 Modalità «da solo» spenta', '🧍 وضع لوحدي اتقفل')); }
  else{
   ls(PREV, ls('bp_auto_print') || '0'); ls('bp_auto_print', '1'); ls(KEY, bday());
   beep(); wake(); flash(L('🧍 Modalità «da solo» attiva · stampa automatica e avviso prima dell’orario', '🧍 وضع لوحدي شغال · طباعة تلقائية وتنبيه قبل الميعاد'));
   ordPoll().then(paintBar);
  }
  paintBar();
 }
 function paintBar(){
  var anchor = $('rdAccTime') || $('pkTimeBtn'), b = $('bpSoloBar'); /* برّه قسم الوقت المقفول عشان يبان على طول */
  if(!anchor || !staff()){ if(b) b.remove(); return; }
  if(!b){
   b = document.createElement('div'); b.id = 'bpSoloBar'; b.setAttribute('data-noar', '1'); b.setAttribute('dir', L('ltr', 'rtl'));
   b.addEventListener('click', function(e){
    if(e.target.closest('[data-t]')) toggle();
    else{ var u = e.target.closest('[data-at]'); if(u){ try{ setDeliveryTimeDropdown(u.getAttribute('data-at')); refreshTimeBtn(); }catch(err){} } }
   });
   anchor.parentNode.insertBefore(b, anchor);
  }
  var on = isOn(), h = '<button type="button" data-t class="' + (on ? 'on' : '') + '">🧍 ' + L('Da solo: ', 'لوحدي: ') + (on ? L('attivo', 'شغال') : L('spento', 'مطفي')) + '</button>';
  if(on){
   var cons = ($('type') || {}).value === 'Consegna', est = estimate(cons);
   h += '<button type="button" data-at="' + est.at + '">🗣️ ' + L('Di’ al cliente', 'قول للزبون') + ' <b>' + est.at + '</b> <small>(' + (est.shut ? L('ora è chiuso', 'المحل مقفول دلوقتي') : L('circa ' + est.min + ' min', 'حوالي ' + est.min + ' د')) + ') · ' + L('tocca per usarlo', 'اضغط تحطه') + '</small></button>';
   var next = OPEN.filter(function(o){ return normStatus(o.status) !== 'Pronto'; })[0];
   if(next){
    var m = Math.round((target(next) - Date.now()) / 60000), n = OPEN.filter(function(o){ return normStatus(o.status) !== 'Pronto'; }).length;
    h += '<div>👉 ' + L('Prima: <b>n. ', 'الأول: <b>رقم ') + num(next) + '</b>' + (isCons(next) ? ' 🛵' : '') + ' · ' + (m >= 0 ? L('tra ' + m + ' min', 'بعد ' + m + ' د') : L('in ritardo di ' + (-m) + ' min', 'متأخر ' + (-m) + ' د')) + ' · ' + L('aperti ', 'مفتوح ') + n + '</div>';
   }
  }
  if(b.innerHTML !== h) b.innerHTML = h;
 }

 var st = document.createElement('style');
 st.textContent = '#bpSoloBar{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}' +
  '#bpSoloBar button{margin:0;width:auto;min-height:44px;border-radius:12px;border:1.5px solid #d0d5dd;background:#fff;color:#1b2440;font-weight:800;padding:6px 12px;box-shadow:none}' +
  '#bpSoloBar button.on{background:#1b2440;border-color:#1b2440;color:#fff}#bpSoloBar button[data-at]{flex:1;background:#fff7e6;border-color:#f0b429}#bpSoloBar button[data-at] b{font-size:20px}' +
  '#bpSoloBar small{font-weight:700;color:#6b7280}#bpSoloBar div{width:100%;font-weight:800;font-size:15px}' +
  '#bpRecPill{position:fixed;left:10px;right:10px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:2147482000;display:flex;gap:6px;justify-content:center;pointer-events:none}' +
  '#bpRecPill button{pointer-events:auto;margin:0;width:auto;min-height:50px;border:0;border-radius:999px;background:#1e7f4f;color:#fff;font-weight:900;font-size:16px;padding:0 18px;box-shadow:0 6px 18px rgba(0,0,0,.35)}' +
  '#bpRecPill button[data-x]{background:#4b5563;padding:0 16px}';
 document.head.appendChild(st);

 var shared = /[?&]shared=1/.test(location.search);
 async function tick(){
  try{
   if(ls(PREV) !== null && !isOn()) turnOff(); /* يوم جديد: نرجّع إعداد الطباعة */
   if(!staff()){ paintRec(); paintBar(); return; }
   await recPoll();
   if(shared && REC.length){ shared = false; try{ history.replaceState(null, '', location.pathname); }catch(e){} if(typeof cart === 'undefined' || !cart.size) setTimeout(recRun, 2500); }
   if(isOn()){ if(Date.now() - lastPoll > 30000) await ordPoll(); alerts(); wake(); }
   paintBar();
  }catch(e){ console.warn('[solo]', e); }
 }
 document.addEventListener('visibilitychange', function(){ if(!document.hidden){ lastPoll = 0; tick(); } });
 setInterval(tick, 3000);
})();
