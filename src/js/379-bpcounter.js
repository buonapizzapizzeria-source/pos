/* ===== b38.313 · «وضع الزبون» (🎧) =====
   زر صغير باهت (للمدير بس). ضغطة = يبدأ تسجيل الحوار عند الكاونتر، ضغطة تانية = يقفل ويبعت التسجيل لدالة call-draft (x-counter:1)،
   فيطلع الأوردر كمسودة في «مسودات المكالمات» (تأكيد بالسحب الأخضر). ما بيلمسش المايك الصوتي ولا السلة. الصوت بيتسجّل في «لوج الصوت». */
(function(){
 'use strict';
 if(window.__bpCounter) return; window.__bpCounter = 1;
 var MAXS = 300, rec = null, chunks = [], stream = null, t0 = 0, tick = null, btn = null, lastBlob = null, busy = false;
 function W(e){ try{ bpWarn(e); }catch(x){ try{ console.warn('[bp counter]', e); }catch(y){} } }
 function toast(m, bad){ try{ ssToast(m, bad); }catch(e){ try{ bpFlash(m, bad); }catch(x){} } }
 function role(){ try{ return document.body.getAttribute('data-role') || (typeof BP_ROLE !== 'undefined' ? BP_ROLE : ''); }catch(e){ return ''; } }
 function isMgr(){ var r = role(); return r === 'manager' || r === 'cashier'; }
 function gkey(){ try{ var k = (localStorage.getItem('bp_gemini_key') || '').trim(); return k.length > 20 && k !== 'proxy' ? k : ''; }catch(e){ return ''; } }
 var lastSig = '', seen = false;
 function paint(){
  if(!btn) return;
  var r0 = role(), on = !!rec, show = isMgr() || on || !!lastBlob || busy || (!r0 && seen); if(show && r0) seen = true; /* b38.432: ما يختفيش أبداً وسط الشغل */
  var s = on ? Math.floor((Date.now() - t0) / 1000) : 0;
  var html = busy ? '⏳' : (on ? '<b>' + Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2) + '</b>' : (lastBlob ? '↻' : '🎧'));
  var cls = 'no-print' + (on ? ' on' : '') + (busy ? ' busy' : ''), sig = (show ? 1 : 0) + '|' + cls + '|' + html;
  if(sig === lastSig && btn.isConnected && btn.style.display === (show ? 'flex' : 'none')) return; lastSig = sig; if(!btn.isConnected) document.body.appendChild(btn);
  btn.style.display = show ? 'flex' : 'none'; btn.className = cls; btn.innerHTML = html;
  btn.title = on ? 'Ferma e crea la bozza · اقفل واعمل مسودة' : 'Registra il banco · سجّل الحوار';
 }
 function wavFrom(ab){
  var ch = ab.getChannelData(0), n = ch.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), i;
  function ws(o, t){ for(var k = 0; k < t.length; k++) v.setUint8(o + k, t.charCodeAt(k)); }
  ws(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); ws(8, 'WAVE'); ws(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); ws(36, 'data'); v.setUint32(40, n * 2, true);
  for(i = 0; i < n; i++){ var x = Math.max(-1, Math.min(1, ch[i])); v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true); }
  return new Blob([buf], {type: 'audio/wav'});
 }
 async function toWav(blob){
  var AC = window.AudioContext || window.webkitAudioContext, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  var ctx = new AC(), raw = await blob.arrayBuffer(), dec = await new Promise(function(ok, no){ var p = ctx.decodeAudioData(raw, ok, no); if(p && p.then) p.then(ok, no); });
  try{ ctx.close(); }catch(e){}
  var off = new OAC(1, Math.max(1, Math.ceil(dec.duration * 16000)), 16000), src = off.createBufferSource(); src.buffer = dec; src.connect(off.destination); src.start(0);
  var out = await new Promise(function(ok){ var p = off.startRendering(); if(p && p.then) p.then(ok); else off.oncomplete = function(e){ ok(e.renderedBuffer); }; });
  return {blob: wavFrom(out), dur: dec.duration};
 }
 async function start(){
  try{
   stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}});
  }catch(e){ toast('🎧 المايك مش متاح · Microfono non disponibile', true); return; }
  chunks = []; lastBlob = null;
  var mt = ''; ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].some(function(m){ try{ if(window.MediaRecorder && MediaRecorder.isTypeSupported(m)){ mt = m; return true; } }catch(e){} return false; });
  try{ rec = mt ? new MediaRecorder(stream, {mimeType: mt}) : new MediaRecorder(stream); }catch(e){ W(e); stopTracks(); toast('🎧 التسجيل مش مدعوم هنا', true); return; }
  rec.ondataavailable = function(e){ if(e.data && e.data.size) chunks.push(e.data); };
  rec.onstop = function(){ var b = new Blob(chunks, {type: rec.mimeType || mt || 'audio/webm'}); rec = null; stopTracks(); clearInterval(tick); lastBlob = b; paint(); send(b, (Date.now() - t0) / 1000); };
  rec.start(1000); t0 = Date.now(); clearInterval(tick); tick = setInterval(function(){ paint(); if(rec && Date.now() - t0 > MAXS * 1000){ toast('🎧 وصل 5 دقايق — اتقفل وهيتبعت'); stop(); } }, 1000);
  try{ if(navigator.vibrate) navigator.vibrate(30); }catch(e){}
  paint();
 }
 function stopTracks(){ try{ if(stream) stream.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} stream = null; }
 function stop(){ try{ if(rec && rec.state !== 'inactive') rec.stop(); }catch(e){ W(e); } }
 var busyAt = 0;
 async function send(blob, durSec){
  if(durSec < 3){ toast('🎧 التسجيل قصير جدًا · troppo breve', true); lastBlob = null; paint(); return; }
  busy = true; busyAt = Date.now(); paint();
  try{
   var up = blob, ext = /mp4/.test(blob.type) ? 'm4a' : 'webm', ct = blob.type || 'audio/webm';
   try{ var w = await Promise.race([toWav(blob), new Promise(function(_, no){ setTimeout(function(){ no(new Error('wav timeout')); }, 12000); })]); up = w.blob; ext = 'wav'; ct = 'audio/wav'; }catch(e){ W(e); }
   if(role() === 'cashier' && !gkey()){ busy = false; paint(); toast('🎧 حط مفتاح جيميناي بتاع الجهاز ده في الإعدادات الأول (كل جهاز بمفتاحه) — دوس ↻ بعدها', true); return; }
   var ses = await sb.auth.getSession(), tok = ses && ses.data && ses.data.session && ses.data.session.access_token;
   if(!tok) throw new Error('no session');
   var name = 'banco-' + new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14) + '-' + Math.random().toString(36).slice(2, 6) + '.' + ext;
   var hd = {'Authorization': 'Bearer ' + tok, 'apikey': sb.supabaseKey, 'x-counter': '1', 'x-file-name': name, 'Content-Type': ct}; if(gkey()) hd['x-gemini-key'] = gkey(); try{ var dv = localStorage.getItem('bp_device_id'); if(dv) hd['x-device-id'] = dv; }catch(e){}
   var ac = window.AbortController ? new AbortController() : null, to = setTimeout(function(){ try{ if(ac) ac.abort(); }catch(e){} }, 60000), r;
   try{ r = await fetch(String(sb.supabaseUrl).replace(/\/$/, '') + '/functions/v1/call-draft', {method: 'POST', headers: hd, body: up, signal: ac ? ac.signal : undefined}); } finally { clearTimeout(to); }
   var j = null; try{ j = await r.json(); }catch(e){}
   if(r.status === 403 && j && j.error === 'no_key'){ busy = false; paint(); toast('🎧 الجهاز ده محتاج مفتاح جيميناي في الإعدادات', true); return; }
   if(!r.ok || !j || !j.id) throw new Error('HTTP ' + r.status + ' ' + (j && j.error || ''));
   try{ var mk = JSON.parse(localStorage.getItem('bp_ctr_mine') || '[]'); if(!Array.isArray(mk)) mk = []; mk.push(j.id); localStorage.setItem('bp_ctr_mine', JSON.stringify(mk.slice(-200))); }catch(e){}
   try{ if(window.__bpCdApi) window.__bpCdApi.load(); }catch(e){}
   lastBlob = null; busy = false; paint();
   toast('🎧 اتبعت — الأوردر هيظهر في المسودات خلال ثواني');
   watch(j.id, durSec, up.size);
  }catch(e){ W(e); busy = false; paint(); toast('🎧 فشل الإرسال — دوس ↻ تعيد المحاولة', true); }
 }
 async function watch(id, durSec, bytes){
  var t1 = Date.now();
  for(var i = 0; i < 70; i++){
   await new Promise(function(r){ setTimeout(r, i < 30 ? 1000 : 3000); }); /* b38.454: primo mezzo minuto ogni secondo */
   try{
    var q = await sb.from('call_drafts').select('status,draft,transcript,confidence').eq('id', id).maybeSingle();
    var d = q && q.data; if(!d) continue;
    if(d.status === 'error'){ toast('🎧 التحليل فشل — افتح المسودات وادوس «حلّل تاني»', true); return; }
    if(d.draft){
     var items = (d.draft.items || []).length;
     try{ window.bpVoiceLogExternal(d.transcript || '(vuoto)', 'banco', {m: 'banco', dur: Math.round(durSec), bytes: bytes, draft_id: id, n: items, conf: d.confidence, proc: Date.now() - t1}, {items: (d.draft.items || []).map(function(x){ return {name: x.name, qty: x.qty, size: x.size}; })}); }catch(e){}
     try{ if(window.__bpCdApi) await window.__bpCdApi.load(); }catch(e){}
     if(d.status === 'dismissed' || d.draft.is_order === false){ toast('🎧 مفيش أوردر في التسجيل ده', true); return; }
     toast('🎧 الأوردر جاهز (' + items + ' أصناف) — افتح المسودات');
     try{ if(window.__bpCdApi && window.__bpCdApi.sheet) window.__bpCdApi.sheet(); }catch(e){}
     return;
    }
   }catch(e){ W(e); }
  }
  toast('🎧 التحليل أخد وقت — شوف المسودات بعد شوية', true);
 }
 function mount(){
  if(btn || !document.body) return;
  var st = document.createElement('style');
  st.textContent = '#bpCtr{position:fixed;left:6px;top:4px;z-index:9000;box-sizing:border-box;width:44px;height:44px;min-width:44px;min-height:0;max-height:44px;line-height:1;margin:0;border-radius:50%;border:2px solid rgba(255,255,255,.9);background:rgba(15,23,42,.72);color:#fff;font-size:22px;display:none;align-items:center;justify-content:center;opacity:.85;box-shadow:0 1px 4px rgba(0,0,0,.35);padding:0;touch-action:manipulation}#bpCtr.on{opacity:1;background:#dc2626;width:auto;min-width:72px;border-radius:22px;padding:0 12px;animation:bpCtrP 1.2s infinite}#bpCtr.busy{opacity:.8}#bpCtr b{font-size:18px}@media (min-width:700px){#bpCtr{width:46px;height:46px;min-width:46px;max-height:46px;font-size:24px;left:12px;top:6px}#bpCtr.on{min-width:80px;border-radius:23px;padding:0 12px}#bpCtr b{font-size:20px}}@keyframes bpCtrP{50%{box-shadow:0 0 0 6px rgba(220,38,38,.25)}}';
  document.head.appendChild(st);
  btn = document.createElement('button'); btn.id = 'bpCtr'; btn.type = 'button';
  btn.onclick = function(){
   if(busy && Date.now() - busyAt < 45000){ toast('🎧 لسه بيتبعت… استنى شوية · invio in corso'); return; }
   busy = false;
   if(rec) stop(); else if(lastBlob) send(lastBlob, Math.max(4, (Date.now() - t0) / 1000)); else start();
  };
  document.body.appendChild(btn); paint(); setInterval(paint, 2000);
 }
 if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
