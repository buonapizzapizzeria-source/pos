
/* b38.191 · «ولا أوردر يتنسي»: كل مكالمة من غير طلب تفضل كارت مفتوح لحد ما تقرر (طلب / سؤال بس / هكلمه) */
(function(){
 'use strict';
 if(window.__bpCallTodo) return; window.__bpCallTodo = 1;
 var SND = 'bp_ct_sound', SNZ = 'bp_ct_snooze', MUTE = 'bp_ct_mute';
 var ROWS = [], ORD = [], OPEN = [], SOFT = [], loading = false, lastLoad = 0, lastAlert = 0, audio = null, chan = null;
 function $(i){ return document.getElementById(i); }
 function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); if(v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); }catch(e){ return null; } }
 /* ركن العائمات على الجنب: سحبة لليسار أو زرار «ركّن» = تتصغر لتبويبة على الحافة. بتتفتح بالضغط، وبتتفتح لوحدها لما الموضوع يتأخر */
 var PKK = 'bp_park';
 function pkAll(){ try{ return JSON.parse(ls(PKK) || '{}') || {}; }catch(e){ return {}; } }
 window.__bpPark = window.__bpPark || {
  is:function(id){ return !!pkAll()[id]; },
  set:function(id, v){ var o = pkAll(); if(v) o[id] = 1; else delete o[id]; ls(PKK, JSON.stringify(o)); },
  bind:function(el, id, after){
   el.addEventListener('pointerdown', function(e){
    var x0 = e.clientX, y0 = e.clientY, done = false;
    function mv(ev){ if(done || window.__bpPark.is(id)) return; if(ev.clientX - x0 < -40 && Math.abs(ev.clientY - y0) < 36){ done = true; el.__sw = Date.now(); window.__bpPark.set(id, true); try{ after(); }catch(_){} } }
    function up(){ el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); }
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
   }, {passive:true});
  }
 };
 var PK = window.__bpPark;
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function core(){ return window.__bpClCore; }
 function staff(){ var r = document.body.getAttribute('data-role') || '', app = $('app'); return !!app && !app.classList.contains('hidden') && /^(manager|cashier)$/.test(r); }
 function dayStart(){ var d = new Date(Date.now() - 6 * 3600000); d.setHours(6, 0, 0, 0); return d; }
 function snoozed(){ try{ return JSON.parse(ls(SNZ) || '{}') || {}; }catch(e){ return {}; } }
 function T(a, b){ return window.bpL ? bpL(a, b) : b; }
 function age(t){ return Math.max(0, Math.floor((Date.now() - t) / 60000)); }

 async function load(){
  if(loading || !core() || !staff()) return; loading = true; lastLoad = Date.now();
  try{
   var since = dayStart();
   var a = await sb.from('incoming_calls').select('*').gte('called_at', since.toISOString()).order('called_at', {ascending:false}).limit(500);
   var o = await sb.from('orders').select('id,phone,customer_name,created_at,status').gte('created_at', new Date(since.getTime() - 3 * 3600000).toISOString()).order('created_at', {ascending:false}).limit(1000);
   if(!a.error && !o.error){ ROWS = a.data || []; ORD = o.data || []; }
  }catch(e){ /* من غير نت: نسيب آخر قايمة */ }
  finally{ loading = false; compute(); paint(); }
 }

 /* مكالمة واحدة لكل رقم (الأحدث): OPEN = من غير طلب أو فايتة · SOFT = عنده طلب قبلها واتصل تاني */
 function compute(){
  var C = core(); if(!C) return;
  var seenId = {}, ords = [];
  try{ (orders || []).forEach(function(x){ seenId[x.id] = 1; ords.push(x); }); }catch(e){}
  ORD.forEach(function(x){ if(!seenId[x.id]) ords.push(x); });
  var rows = C.merged(ROWS).filter(function(r){ return r.status === 'answered' || r.status === 'missed'; }).sort(function(x, y){ return new Date(y.called_at) - new Date(x.called_at); });
  var ctx = {ord:C.byKey(ords, function(x){ return x.phone; }), kv:C.kv(), answered:rows.filter(function(r){ return r.status === 'answered'; })};
  var seen = {}, open = [], soft = [], min = C.cfg().minSec, cut = dayStart().getTime();
  rows.forEach(function(r){
   var k = C.key(r.phone), t = new Date(r.called_at).getTime(); if(k.length < 6 || seen[k] || t < cut) return; seen[k] = 1;
   var x = C.stateOf(r, ctx), name = (x.lk && x.lk.o.customer_name) || C.nameOf(r.phone) || '';
   var it = {k:k, id:String(r.id), ph:r.phone, t:t, name:name};
   if(x.st === 'todo'){ it.type = 'todo'; open.push(it); }
   else if(x.st === 'callback'){ it.type = 'missed'; open.push(it); }
   else if(x.st === 'order' && x.lk.prior && r.status === 'answered' && !(r.duration_sec != null && r.duration_sec < min) && !(ctx.kv.inq && ctx.kv.inq[k] >= t)){ it.type = 'again'; it.order = x.lk.o.id; soft.push(it); }
  });
  open.sort(function(x, y){ return x.t - y.t; }); soft.sort(function(x, y){ return x.t - y.t; }); /* الأقدم الأول */
  OPEN = open; SOFT = soft;
 }

 /* b38.467: ogni tipo di avviso ha il suo livello (414): 0 solo campanella, 1 schermo, 2 suono, 3 voce */
 function kd(x){ return x.type === 'missed' ? 'miss' : 'todo'; }
 function lv(x){ return window.bpAv ? bpAv.m(kd(x)) : ls(SND) === '0' ? 1 : 3; }
 function due(){
  var C = core(); if(!C) return [];
  var wait = C.cfg().wait * 60000, z = snoozed(), now = Date.now();
  return OPEN.filter(function(x){ if(window.__bpCdHas && window.__bpCdHas(x.k)) return false; var s = z[x.id]; return s ? now >= s : now - x.t >= wait; });
 }

 /* ---------- الصوت ---------- */
 function ctxAudio(){ try{ audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if(audio.state === 'suspended') audio.resume(); }catch(e){} return audio; }
 document.addEventListener('pointerdown', function(){ if(staff()) ctxAudio(); }, {capture:true, passive:true});
 function beep(n){
  var a = ctxAudio();
  try{ for(var i = 0; a && i < n; i++){ var o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.value = i % 2 ? 880 : 1180; g.gain.value = 0.35; o.connect(g); g.connect(a.destination); o.start(a.currentTime + i * 0.28); o.stop(a.currentTime + i * 0.28 + 0.18); } }catch(e){}
  try{ ls('bp_ct_vib') !== '0' && navigator.vibrate && navigator.vibrate([400, 150, 400]); }catch(e){}
 }
 function say(txt){ try{ if(!window.speechSynthesis) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(txt); u.lang = 'it-IT'; setTimeout(function(){ speechSynthesis.speak(u); }, 1500); }catch(e){} }
 var rang = {};
 function alerts(){
  if(Date.now() < +(ls(MUTE) || 0)) return;
  var d = due().filter(function(x){ return lv(x) >= 2 && Date.now() - (rang[x.id] || 0) >= (rang[x.id] ? (window.bpAv ? bpAv.rep(kd(x)) || 1e6 : 2) * 60000 : 0); }); if(!d.length) return;
  if(Date.now() - lastAlert < 20000) return; lastAlert = Date.now(); d.forEach(function(x){ rang[x.id] = Date.now(); });
  var old = age(d[0].t); beep(3);
  var f = d[0];
  if(lv(f) >= 3) say('Attenzione. ' + (d.length > 1 ? d.length + ' chiamate senza ordine. La prima' : 'Chiamata senza ordine') + (f.name ? ', ' + f.name : '') + ', ' + old + ' minuti fa.');
 }

 /* ---------- الشاشة ---------- */
 function paint(){
  var vis = function(x){ return lv(x) >= 1; }, p = $('bpCtPill'), n = OPEN.filter(vis).length, s = SOFT.filter(vis).length;
  if(!staff() || (!n && !s)){ if(p) p.remove(); if(!staff() || !(OPEN.length + SOFT.length)) close(); else if($('bpCtSheet')) sheet(); if(window.bpChiamate) bpChiamate.draw(); return; }
  if(!p){ p = document.createElement('button'); p.id = 'bpCtPill'; p.type = 'button'; p.className = 'no-print'; p.setAttribute('data-noar', '1'); p.setAttribute('dir', 'rtl'); p.onclick = function(){ if(p.__sw && Date.now() - p.__sw < 500) return; if(PK.is('ct')){ PK.set('ct', false); paint(); return; } openSheet(); }; PK.bind(p, 'ct', paint); document.body.appendChild(p); }
  var dd = due().filter(vis), late = dd.length, cls = late ? 'late' : n ? 'warn' : 'soft';
  if(PK.is('ct') && late && dd.some(function(x){ return lv(x) >= 2; }) && age(dd[0].t) >= 10) PK.set('ct', false); /* اتأخر 10 دقايق: يتفتح لوحده */
  var park = PK.is('ct'); p.setAttribute('data-ic', '📞'); p.setAttribute('data-n', String(n || s)); p.setAttribute('data-open', String(n));
  var h = n ? '📞 ' + n + ' ' + T('senza ordine', 'من غير طلب') : '📞 ' + s + ' ' + T('hanno richiamato', 'اتصلوا تاني');
  var cn = 'no-print bpPk ' + cls + (park ? ' parked' + (late ? ' hot' : '') : ''); if(p.className !== cn) p.className = cn;
  if(p.textContent !== h) p.textContent = h;
  if($('bpCtSheet')) sheet();
 }
 function cardHtml(x){
  var a = age(x.t), who = x.name || x.ph, d = new Date(x.t), hm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  var tag = x.type === 'missed' ? '🔴 فايتة' : x.type === 'again' ? '↩ عنده طلب #' + esc(x.order) + ' · زيادة؟' : '⏳ من غير طلب';
  var z = snoozed()[x.id], zz = z && z > Date.now() ? ' · 🕒 هفكرك بعد ' + Math.ceil((z - Date.now()) / 60000) + ' د' : '';
  return '<div class="ct-c ' + x.type + '" data-id="' + esc(x.id) + '" data-ph="' + esc(x.ph) + '"><div class="ct-t"><b dir="auto">' + esc(who) + '</b><span>' + hm + ' · من ' + a + ' د</span></div><div class="ct-s">' + tag + zz + (x.name ? ' · <bdi>' + esc(x.ph) + '</bdi>' : '') + '</div>' +
   '<button type="button" class="ct-new" data-a="new">＋ اعمل الطلب</button><div class="ct-b"><button type="button" data-a="info">✓ سؤال بس</button><button type="button" data-a="later">🕒 هكلمه</button><a href="tel:' + esc(x.ph) + '">📞 اتصل</a></div></div>';
 }
 var lastHtml = '';
 function sheet(){
  var m = $('bpCtSheet'); if(!m) return;
  var on = ls(SND) !== '0', muted = Date.now() < +(ls(MUTE) || 0);
  var h = '<div class="ct-box"><div class="ct-h"><b>📞 مكالمات مستنية قرارك</b><span><button type="button" data-a="park">📌 ركّن</button> <button type="button" data-a="x">✕</button></span></div><div class="ct-l">' +
   (OPEN.map(cardHtml).join('') || '<div class="ct-ok">👍 مفيش مكالمة من غير طلب</div>') + (SOFT.length ? '<div class="ct-sep">اتصلوا تاني بعد الطلب</div>' + SOFT.map(cardHtml).join('') : '') +
   '</div><div class="ct-f"><button type="button" data-a="vib">' + (ls('bp_ct_vib') === '0' ? '📴 الاهتزاز مقفول' : '📳 الاهتزاز شغال') + '</button>' + (window.bpAv ? '<button type="button" data-a="av">⚙️ إيه يرن وإيه يسكت</button></div></div>' : '<button type="button" data-a="snd">' + (on ? '🔔 الصوت شغال على الجهاز ده' : '🔕 الصوت مقفول على الجهاز ده') + '</button>' + (on ? '<button type="button" data-a="mute">' + (muted ? 'ساكت · رجّع الصوت' : 'اسكت 10 دقايق') + '</button>' : '') + '</div></div>');
  if(h !== lastHtml){ lastHtml = h; var l = m.querySelector('.ct-l'), y = l ? l.scrollTop : 0; m.innerHTML = h; m.querySelector('.ct-l').scrollTop = y; }
 }
 function close(){ var m = $('bpCtSheet'); if(m) m.remove(); lastHtml = ''; }
 function openSheet(){
  close(); ctxAudio(); if(window.bpChiamate && bpChiamate.open()){ load(); return; } /* b38.494 */
  var m = document.createElement('div'); m.id = 'bpCtSheet'; m.className = 'no-print'; m.setAttribute('data-noar', '1'); m.setAttribute('dir', 'rtl');
  m.addEventListener('click', onClick); document.body.appendChild(m); sheet(); load();
 }
 async function onClick(e){
  if(e.target.id === 'bpCtSheet') return close();
  var b = e.target.closest('button[data-a]'); if(!b) return;
  var a = b.getAttribute('data-a'), card = b.closest('.ct-c');
  if(a === 'x') return close();
  if(a === 'park'){ PK.set('ct', true); close(); return paint(); }
  if(a === 'av'){ close(); return bpAv.conf(); }
  if(a === 'vib'){ ls('bp_ct_vib', ls('bp_ct_vib') === '0' ? '1' : '0'); return sheet(); }
  if(a === 'snd'){ ls(SND, ls(SND) === '0' ? '1' : '0'); return sheet(); }
  if(a === 'mute'){ ls(MUTE, Date.now() < +(ls(MUTE) || 0) ? null : String(Date.now() + 600000)); try{ speechSynthesis.cancel(); }catch(_){} return sheet(); }
  if(!card) return;
  var id = card.getAttribute('data-id'), ph = card.getAttribute('data-ph');
  /* «اعمل الطلب»: الكارت يفضل لحد ما الطلب يتحفظ فعلاً؛ التنبيه بيسكت دقيقتين */
  if(a === 'new'){ snooze(id, 2); close(); try{ core().newOrder(ph); }catch(err){ console.warn('[calltodo]', err); } return; }
  if(a === 'later'){ snooze(id, 10); compute(); return paint(); }
  if(a === 'info'){
   b.disabled = true;
   var ok = false; try{ ok = await core().inq(ph); }catch(err){}
   if(!ok){ b.disabled = false; alert('ما اتحفظش: اتأكد من النت'); return; }
   compute(); paint(); core().refresh();
  }
 }
 function snooze(id, min){ var z = snoozed(), now = Date.now(); Object.keys(z).forEach(function(k){ if(z[k] < now - 86400000) delete z[k]; }); z[id] = now + min * 60000; ls(SNZ, JSON.stringify(z)); }

 /* ---------- حارس تقفيل اليوم ---------- */
 function guard(){
  var orig = window.csClose; if(typeof orig !== 'function' || orig.__ct) return;
  var w = async function(){
   await load();
   if(OPEN.length && !confirm(T('⚠️ Ci sono ' + OPEN.length + ' chiamate senza ordine.\nChiudere lo stesso la giornata?', '⚠️ فيه ' + OPEN.length + ' مكالمة من غير طلب.\nتقفل اليوم برضو؟'))){ openSheet(); return; }
   return orig.apply(this, arguments);
  };
  w.__ct = 1; window.csClose = w;
 }

 window.__bpCtOpen = function(){ openSheet(); };
 var st = document.createElement('style');
 st.textContent = '.bpPk.parked{left:0!important;width:46px!important;min-height:46px!important;padding:0!important;border-radius:0 14px 14px 0!important;font-size:0!important;display:flex!important;align-items:center;justify-content:center;opacity:.92;animation:none!important}.bpPk.parked::after{content:attr(data-ic) " " attr(data-n);font-size:14px;font-weight:900;white-space:nowrap}.bpPk.parked.hot{animation:ctP 1s infinite alternate!important;background:#d92d20!important}' +
  '#bpCtPill{position:fixed;left:26px;bottom:calc(134px + env(safe-area-inset-bottom));z-index:2147481000;width:auto;margin:0;min-height:52px;padding:0 18px;border:0;border-radius:999px;font-weight:900;font-size:17px;color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.35)}' +
  '#bpCtPill.warn{background:#b45309}#bpCtPill.soft{background:#475467;min-height:40px;font-size:14px}#bpCtPill.late{background:#d92d20;animation:ctP 1s infinite alternate}@keyframes ctP{to{transform:scale(1.07)}}' +
  '#bpCtSheet{position:fixed;inset:0;z-index:2147482500;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}' +
  '#bpCtSheet .ct-box{background:#f2f4f7;color:#101828;border-radius:18px 18px 0 0;width:min(560px,100%);max-height:88vh;display:flex;flex-direction:column;padding:12px;box-sizing:border-box}' +
  '#bpCtSheet button,#bpCtSheet a{margin:0;width:auto;box-shadow:none;min-height:52px;border-radius:12px;border:1.5px solid #d0d5dd;background:#fff;color:#101828;font-weight:900;font-size:15px;display:flex;align-items:center;justify-content:center;text-decoration:none;padding:0 12px}' +
  '#bpCtSheet .ct-h{display:flex;justify-content:space-between;align-items:center;font-size:18px;margin-bottom:8px}#bpCtSheet .ct-l{overflow:auto;flex:1 1 auto;min-height:0}' +
  '#bpCtSheet .ct-c{background:#fff;border-radius:14px;padding:10px;margin-bottom:8px;border-right:7px solid #b45309}#bpCtSheet .ct-c.missed{border-color:#d92d20}#bpCtSheet .ct-c.again{border-color:#98a2b3}' +
  '#bpCtSheet .ct-t{display:flex;justify-content:space-between;gap:8px;font-size:18px}#bpCtSheet .ct-t span{font-size:13px;color:#667085;white-space:nowrap}#bpCtSheet .ct-s{font-size:13px;color:#475467;margin:2px 0 8px;font-weight:700}' +
  '#bpCtSheet .ct-new{width:100%;min-height:60px;font-size:19px;background:#1e7f4f;border-color:#1e7f4f;color:#fff}#bpCtSheet .ct-b{display:flex;gap:6px;margin-top:6px}#bpCtSheet .ct-b>*{flex:1}' +
  '#bpCtSheet .ct-sep{font-weight:900;color:#475467;margin:10px 4px 6px}#bpCtSheet .ct-ok{text-align:center;font-weight:900;padding:24px}#bpCtSheet .ct-f{display:flex;gap:6px;margin-top:8px}#bpCtSheet .ct-f button{flex:1;font-size:13px}';
 document.head.appendChild(st);

 function tick(){
  try{
   if(!staff() || !core()){ paint(); return; }
   guard();
   if(!chan){ try{ chan = sb.channel('bp-calls-todo').on('postgres_changes', {event:'INSERT', schema:'public', table:'incoming_calls'}, function(){ setTimeout(load, 500); }).subscribe(); }catch(e){} }
   if(Date.now() - lastLoad > 20000) load();
   else { compute(); paint(); }
   alerts();
  }catch(e){ console.warn('[calltodo]', e); }
 }
 document.addEventListener('visibilitychange', function(){ if(!document.hidden){ lastLoad = 0; tick(); } });
 window.__bpCt = {list: function(){ return OPEN.filter(function(x){ return !(window.__bpCdHas && window.__bpCdHas(x.k)); }).concat(SOFT); }, open: openSheet, data: function(){ return {open: OPEN, soft: SOFT}; }, snoozed: snoozed, snooze: function(id, m){ snooze(id, m); compute(); paint(); }, refresh: function(){ compute(); paint(); }, beep: function(t){ beep(2); if(t) say(t); }};
 setInterval(tick, 3000);
})();
