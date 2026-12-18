/* b38.208 · مراجعة الشنطة + ملاحظة الزبون — مشتركة بين شاشة الجيرو وشاشة 🚗
   علامة «الشنطة اتراجعت» بتتحفظ محلي على الجهاز (bp_bagok: id → وقت) وبتتنضّف بعد 36 ساعة. مفيش قاعدة بيانات. */
(function(){
 'use strict';
 if(window.bpBag) return;
 /* b38.303: العلامة بقت مشتركة بين كل الأجهزة — بتتحفظ في orders.bag_ok_at (والـRealtime بيوصّلها للكل).
    PEND = تعديلات لسه ما اتكتبتش في الداتابيز (أوفلاين/في الطريق) وبتتحفظ محلياً وبتتبعت لما النت يرجع.
    bp_bagok القديمة (محلية فقط) بتتنقل مرة واحدة للداتابيز. */
 var K = 'bp_bagok', KP = 'bp_bagpend';
 function lsGet(k){ try{ return JSON.parse(localStorage.getItem(k) || '{}') || {}; }catch(e){ return {}; } }
 function lsSet(k, m){ try{ localStorage.setItem(k, JSON.stringify(m)); }catch(e){} }
 var PEND = lsGet(KP);
 function ordFind(id){ try{ var L = (typeof orders !== 'undefined' && orders) ? orders : []; for(var i = 0; i < L.length; i++){ if(String(L[i].id) === String(id)) return L[i]; } }catch(e){} return null; }
 function ok(id){
  var k = String(id);
  if(Object.prototype.hasOwnProperty.call(PEND, k)) return !!PEND[k];
  var o = ordFind(id); return !!(o && o.bag_ok_at);
 }
 function paint(id){
  try{
   var v = ok(id), sid = String(id).replace(/"/g, '');
   Array.prototype.forEach.call(document.querySelectorAll('[data-bag="' + sid + '"]'), function(b){ b.classList.toggle('bag-ok', v); var g = b.querySelector('.rs-gk'); if(g) g.textContent = v ? '✅' : '☐'; });
   Array.prototype.forEach.call(document.querySelectorAll('[data-bagchip="' + sid + '"]'), function(b){ b.classList.toggle('ok', v); b.textContent = b.textContent.replace(/[✅☐]\s*$/, v ? '✅' : '☐'); });
  }catch(e){}
  try{ window.dispatchEvent(new CustomEvent('bp-bag-change', {detail: {id: id}})); }catch(e){}
 }
 var busy = false;
 async function flush(){
  if(busy) return; var c = null; try{ c = (typeof sb !== 'undefined') ? sb : null; }catch(e){} if(!c) return;
  busy = true;
  try{
   /* نقل مرة واحدة من التخزين المحلي القديم */
   var old = lsGet(K), now = Date.now(), moved = false;
   Object.keys(old).forEach(function(id){ if(now - old[id] < 36 * 3600000 && !Object.prototype.hasOwnProperty.call(PEND, id) && !ordSrv(id)) PEND[id] = true; moved = true; });
   if(moved){ try{ localStorage.removeItem(K); }catch(e){} lsSet(KP, PEND); }
   var ids = Object.keys(PEND);
   for(var i = 0; i < ids.length; i++){
    var id = ids[i], v = PEND[id];
    var r = await c.from('orders').update({bag_ok_at: v ? new Date().toISOString() : null}).eq('id', /^\d+$/.test(id) ? Number(id) : id);
    if(r && r.error) continue;
    if(PEND[id] === v){ delete PEND[id]; lsSet(KP, PEND); var o = ordFind(id); if(o) o.bag_ok_at = v ? new Date().toISOString() : null; }
   }
  }catch(e){}
  busy = false;
 }
 function ordSrv(id){ var o = ordFind(id); return !!(o && o.bag_ok_at); }
 function set(id, v){
  var k = String(id); PEND[k] = !!v; lsSet(KP, PEND);
  var o = ordFind(id); if(o) o.bag_ok_at = v ? new Date().toISOString() : null;
  paint(id); flush();
  return !!v;
 }
 function toggle(id){ return set(id, !ok(id)); }
 setInterval(function(){ if(Object.keys(PEND).length || Object.keys(lsGet(K)).length) flush(); }, 15000);
 window.addEventListener('online', function(){ flush(); });
 setTimeout(flush, 6000);
 /* ملاحظة الزبون من غير الوقت ولا وسوم الدفع */
 function note(o){
  try{ var n = String((splitTimeAndNotes(o.notes) || {}).cleanNotes || ''); return n.replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 220); }catch(e){ return ''; }
 }
 window.bpBag = {ok:ok, set:set, toggle:toggle, note:note};
 var st = document.createElement('style');
 st.textContent = '.route-stop-item .rs-go.bag-ok{background:#12b76a;color:#fff;border-color:#067647}.route-stop-item .rs-go .rs-gk{margin-inline-start:auto;font-size:15px}' +
  '.route-stop-item .rs-note{margin:4px 0;padding:4px 8px;border-radius:8px;background:#fef0c7;border:1.5px solid #f79009;color:#7a2e0e;font-weight:900;font-size:13px}';
 document.head.appendChild(st);
})();
