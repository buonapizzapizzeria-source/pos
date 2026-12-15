/* b38.208 · «👥 مين شغال النهاردة» (مدير بس) + إشعار «خرج بتوصيلة» لأجهزة اللي شغالين بس
   - الشاشة بتقرا/تكتب push_subscriptions (person, role, on_shift) — السياسة push_sub_staff موجودة.
   - الإرسال: دالة shift-notify (للموظفين بس) بتبعت لأجهزة on_shift=true ما عدا جهاز اللي عمل الحدث. محتوى الإشعار من غير أسماء/عناوين/أرقام. */
(function(){
 'use strict';
 if(window.__bpShift) return; window.__bpShift = 1;
 function $(i){ return document.getElementById(i); }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function role(){ return document.body.getAttribute('data-role') || ''; }
 function mgr(){ var app = $('app'); return !!app && !app.classList.contains('hidden') && role() === 'manager'; }
 async function myEndpoint(){ try{ if(!('serviceWorker' in navigator)) return ''; var reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); return sub ? sub.endpoint : ''; }catch(e){ return ''; } }
 function dev(ua){ ua = String(ua || ''); return /iPhone/.test(ua) ? '📱 iPhone' : /iPad/.test(ua) ? '📱 iPad' : /Android/.test(ua) ? (/Mobile/.test(ua) ? '📱 Android' : '🖥️ Android') : /Windows|Macintosh/.test(ua) ? '💻 كمبيوتر' : '📟 جهاز'; }

 /* ---------- الشاشة ---------- */
 var rows = [], me = '';
 async function load(){
  try{
   me = await myEndpoint();
   var r = await sb.from('push_subscriptions').select('id,endpoint,person,role,on_shift,user_agent,created_at').order('id'); rows = r.data || [];
  }catch(e){ rows = []; }
 }
 function html(){
  var on = rows.filter(function(x){ return x.on_shift; }).length;
  return '<div class="sh-box"><div class="sh-h"><b>👥 مين شغال النهاردة</b><button type="button" data-a="x">✕</button></div>' +
   '<div class="sh-n">الإشعار بيروح بس للأجهزة اللي عليها ✅ (ما عدا جهاز اللي عمل الحدث). شغّال دلوقتي: ' + on + ' من ' + rows.length + '</div><div class="sh-l">' +
   (rows.map(function(x){
     var mine = x.endpoint === me, nm = x.person || 'من غير اسم';
     return '<div class="sh-r' + (x.on_shift ? ' on' : '') + '" data-id="' + x.id + '"><div class="sh-i"><b dir="auto">' + esc(nm) + (mine ? ' · <em>الجهاز ده</em>' : '') + '</b><small>' + dev(x.user_agent) + (x.role ? ' · ' + esc(x.role) : '') + '</small></div>' +
      '<button type="button" class="sh-e" data-a="name">✎</button><button type="button" class="sh-t" data-a="tog">' + (x.on_shift ? '✅ شغال' : '⬜ مش شغال') + '</button></div>';
    }).join('') || '<div class="sh-n">مفيش أجهزة مسجّلة. افتح التطبيق على الجهاز وفعّل 📲 Notifiche.</div>') +
   '</div><div class="sh-f"><button type="button" data-a="alloff">⬜ قفّل الكل</button></div></div>';
 }
 async function show(){
  var m = $('bpShift'); if(!m){ m = document.createElement('div'); m.id = 'bpShift'; m.className = 'no-print'; m.setAttribute('data-noar', '1'); m.setAttribute('dir', 'rtl'); m.addEventListener('click', onClick); document.body.appendChild(m); }
  m.innerHTML = '<div class="sh-box"><div class="sh-n">⏳</div></div>'; await load(); m.innerHTML = html();
 }
 async function onClick(e){
  var el = e.target.closest('[data-a]'); if(!el) { if(e.target.id === 'bpShift') e.target.remove(); return; }
  var a = el.getAttribute('data-a'), m = $('bpShift'); if(a === 'x') return m && m.remove();
  var row = el.closest('.sh-r'), id = row ? Number(row.getAttribute('data-id')) : 0, r0 = rows.find(function(x){ return x.id === id; });
  try{
   if(a === 'tog' && r0){ var v = !r0.on_shift; var r = await sb.from('push_subscriptions').update({on_shift:v, shift_set_at:new Date().toISOString()}).eq('id', id); if(r.error) throw r.error; r0.on_shift = v; }
   else if(a === 'name' && r0){ var n = prompt('اسم صاحب الجهاز (مثلاً: Ahmed أو Negozio):', r0.person || ''); if(n === null) return; n = String(n).trim().slice(0, 40); var r2 = await sb.from('push_subscriptions').update({person:n || null}).eq('id', id); if(r2.error) throw r2.error; r0.person = n || null; }
   else if(a === 'alloff'){ var r3 = await sb.from('push_subscriptions').update({on_shift:false, shift_set_at:new Date().toISOString()}).eq('on_shift', true); if(r3.error) throw r3.error; rows.forEach(function(x){ x.on_shift = false; }); }
  }catch(err){ alert('ما اتحفظش: ' + (err && err.message || err)); }
  if(m) m.innerHTML = html();
 }
 function paint(){
  var b = $('bpShiftBtn');
  if(!mgr()){ if(b) b.remove(); return; }
  if(!b){ b = document.createElement('button'); b.id = 'bpShiftBtn'; b.type = 'button'; b.className = 'no-print'; b.setAttribute('data-noar', '1'); b.textContent = '👥'; b.title = 'مين شغال النهاردة'; b.onclick = show; document.body.appendChild(b); }
 }

 /* ---------- الإرسال لما توصيلة تتحوّل «In consegna» من الجهاز ده ---------- */
 var lastSent = 0;
 async function notifyOut(){
  if(Date.now() - lastSent < 20000) return; lastSent = Date.now();
  try{
   var n = 0; try{ n = (orders || []).filter(function(o){ return String(o.status) === 'In consegna'; }).length; }catch(e){}
   await sb.functions.invoke('shift-notify', {body:{title:'🛵 خرج بتوصيلة', body:'Consegna partita' + (n > 1 ? ' · in giro: ' + n : ''), tag:'giro-out', except_endpoint: await myEndpoint()}});
  }catch(e){ console.warn('[shift]', e); }
 }
 /* طبقة حالة (bpAddStatusLayer) بدل تغليف الدالة: بتشتغل لكل مسارات تغيير الحالة. at=5: داخلية، بعد ما الحالة تتحفظ */
 function hook(){
  if(window.__bpShiftHook || typeof bpAddStatusLayer !== 'function') return; window.__bpShiftHook = 1;
  bpAddStatusLayer(5, async function(id, st, next){
   var was = ''; try{ var o = (orders || []).find(function(x){ return String(x.id) === String(id); }); was = o ? String(o.status) : ''; }catch(e){}
   await next();
   try{ if(st === 'In consegna' && was !== 'In consegna') notifyOut(); }catch(e){}
  });
 }
 var s = document.createElement('style');
 s.textContent = '#bpShiftBtn{position:fixed;left:0;bottom:calc(366px + env(safe-area-inset-bottom));z-index:2147481000;width:40px;min-height:40px;margin:0;padding:0;border:0;border-radius:0 14px 14px 0;background:#1d2939;color:#fff;font-size:18px;box-shadow:0 4px 12px rgba(0,0,0,.3)}' +
  '#bpShift{position:fixed;inset:0;z-index:2147482500;background:rgba(16,24,40,.6);display:flex;align-items:flex-end;justify-content:center}' +
  '#bpShift .sh-box{width:100%;max-width:560px;max-height:85vh;display:flex;flex-direction:column;background:#fff;color:#101828;border-radius:20px 20px 0 0;padding:14px}#bpShift button{margin:0;width:auto;min-height:44px;border-radius:12px;border:2px solid #d0d5dd;background:#fff;color:#101828;font-weight:900;font-size:15px;padding:0 12px}' +
  '#bpShift .sh-h{display:flex;justify-content:space-between;align-items:center;font-size:19px;margin-bottom:6px}#bpShift .sh-n{font-size:13px;color:#475467;margin:4px 0 8px;font-weight:700}#bpShift .sh-l{overflow:auto;flex:1}' +
  '#bpShift .sh-r{display:flex;align-items:center;gap:8px;padding:8px;border:2px solid #eaecf0;border-radius:14px;margin-bottom:8px}#bpShift .sh-r.on{border-color:#12b76a;background:#ecfdf3}#bpShift .sh-i{flex:1;display:flex;flex-direction:column;min-width:0}#bpShift .sh-i small{color:#667085}#bpShift .sh-i em{font-style:normal;color:#175cd3;font-size:12px}' +
  '#bpShift .sh-t{min-width:104px}#bpShift .sh-r.on .sh-t{background:#12b76a;color:#fff;border-color:#12b76a}#bpShift .sh-f{margin-top:6px;display:flex}#bpShift .sh-f button{flex:1}';
 document.head.appendChild(s);
 setInterval(function(){ try{ paint(); hook(); }catch(e){} }, 2500);
 window.__bpShiftApi = {show:show, notifyOut:notifyOut};
})();
