/* b38.208 · مراجعة الشنطة + ملاحظة الزبون — مشتركة بين شاشة الجيرو وشاشة 🚗
   علامة «الشنطة اتراجعت» بتتحفظ محلي على الجهاز (bp_bagok: id → وقت) وبتتنضّف بعد 36 ساعة. مفيش قاعدة بيانات. */
(function(){
 'use strict';
 if(window.bpBag) return;
 var K = 'bp_bagok';
 function map(){ try{ return JSON.parse(localStorage.getItem(K) || '{}') || {}; }catch(e){ return {}; } }
 function save(m){ try{ localStorage.setItem(K, JSON.stringify(m)); }catch(e){} }
 function ok(id){ return !!map()[String(id)]; }
 function set(id, v){
  var m = map(), now = Date.now();
  Object.keys(m).forEach(function(k){ if(now - m[k] > 36 * 3600000) delete m[k]; });
  if(v) m[String(id)] = now; else delete m[String(id)];
  save(m); return !!v;
 }
 function toggle(id){ return set(id, !ok(id)); }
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
