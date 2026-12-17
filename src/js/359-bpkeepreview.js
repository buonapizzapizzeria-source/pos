/* b38.245 · مراجعة أوردر الصورة/الصوت محفوظة: لو البرنامج اتقفل أو اتحدّث قبل «Conferma» ترجع زي ما هي من غير تحليل تاني */
(function(){
 var KEY = 'bp_review_keep', MAX = 3 * 3600000;
 if(typeof window.gemShowReview !== 'function') return;
 function $(id){ return document.getElementById(id); }
 function read(){
  try{ var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if(s && Date.now() - s.t < MAX && s.parsed && s.rows) return s; if(s) localStorage.removeItem(KEY); }catch(e){}
  return null;
 }
 function drop(){ try{ localStorage.removeItem(KEY); }catch(e){} paint(); }
 function snap(base){
  var back = $('gemReviewBack'); if(!back) return;
  var v = function(id){ var x = back.querySelector('#' + id); return x ? x.value : ''; };
  var p = Object.assign({}, base, {customerName: v('gemF_name'), phone: v('gemF_phone'), address: v('gemF_addr'), notes: v('gemF_notes'), platform: v('gemF_plat'), platformTotal: parseFloat(String(v('gemF_ptot')).replace(',', '.')) || 0});
  delete p.transcript;
  var rows = Array.prototype.map.call(back.querySelectorAll('.gem-row'), function(d){
   var q = function(s){ return d.querySelector(s); }, m = gemParseMods(q('.gm').value);
   return {pid: q('.gp').value, lvl: d.dataset.lvl, kind: d.dataset.kind, fz: d.dataset.fz, cf: d.dataset.cf || '', auto: d.dataset.auto, p0: d.dataset.p0,
    it: {name: d.dataset.ai, size: q('.gs').value, quantity: q('.gq').value, removed: m.rem, added: m.add, menu: q('.gmn').checked,
     __rem0: JSON.parse(d.dataset.rem0 || '[]'), __add0: JSON.parse(d.dataset.add0 || '[]')}};
  });
  try{ localStorage.setItem(KEY, JSON.stringify({t: Date.now(), parsed: p, rows: rows})); }catch(e){}
 }
 var show0 = window.gemShowReview;
 window.gemShowReview = function(parsed, rows, menu){
  var r = show0.apply(this, arguments);
  try{
   var back = $('gemReviewBack'); if(!back) return r;
   var later = function(){ setTimeout(function(){ if(back.isConnected) snap(parsed); }, 30); };
   back.addEventListener('input', later); back.addEventListener('change', later); back.addEventListener('click', later);
   var no = back.querySelector('#gemCancel'); if(no) no.addEventListener('click', drop); /* إلغاء صريح = تتمسح */
   var ok = back.querySelector('#gemOk'); if(ok) ok.addEventListener('click', function(){ if(!back.isConnected) drop(); }); /* اتضاف فعلًا */
   snap(parsed); paint();
  }catch(e){ console.warn('[keepreview]', e); }
  return r;
 };
 function reopen(){
  var s = read(); if(!s || $('gemReviewBack')) return false;
  var menu; try{ menu = getActiveMenu(); }catch(e){ return false; }
  if(!menu || !menu.length) return false;
  var rows = s.rows.map(function(x){
   return {it: x.it, prod: menu.find(function(p){ return String(p.id) === String(x.pid); }) || null, fuzzy: x.lvl === 'warn' && x.fz === '1', low: x.lvl === 'warn' && x.kind === 'match' && x.fz !== '1'};
  });
  try{ switchTab('new'); }catch(e){}
  window.gemShowReview(s.parsed, rows, menu);
  var back = $('gemReviewBack'); if(!back) return false;
  Array.prototype.forEach.call(back.querySelectorAll('.gem-row'), function(d, i){ /* للتعلّم: نفتكر اختيار الـAI الأصلي */
   var x = s.rows[i]; if(!x) return; if(x.auto !== undefined) d.dataset.auto = x.auto; if(x.p0 !== undefined) d.dataset.p0 = x.p0; if(x.cf) d.dataset.cf = x.cf;
  });
  snap(s.parsed);
  return true;
 }
 function paint(){
  var has = read() && !$('gemReviewBack'), b = $('bpKeepRev');
  if(!has){ if(b) b.remove(); return; }
  if(b) return;
  b = document.createElement('div'); b.id = 'bpKeepRev'; b.className = 'no-print'; b.setAttribute('data-noar', '1'); b.setAttribute('dir', 'rtl');
  b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(150px + env(safe-area-inset-bottom));z-index:2147481200;display:flex;gap:6px;align-items:center;max-width:94vw';
  b.innerHTML = '<button type="button" data-k="open" style="min-height:54px;padding:0 16px;border:0;border-radius:999px;background:#175cd3;color:#fff;font-weight:900;font-size:16px;box-shadow:0 6px 18px rgba(0,0,0,.35)">📝 أوردر لسه متأكدش · كمّله</button>' +
   '<button type="button" data-k="del" aria-label="امسح" style="width:46px;min-height:46px;padding:0;border:0;border-radius:50%;background:#475467;color:#fff;font-weight:900">✕</button>';
  b.addEventListener('click', function(e){
   var t = e.target.closest('[data-k]'); if(!t) return;
   if(t.getAttribute('data-k') === 'open') reopen(); else if(confirm('تمسح الأوردر المحفوظ؟')) drop();
  });
  document.body.appendChild(b);
 }
 var auto = !!read(); /* بعد إعادة التشغيل: تتفتح لوحدها مرة */
 setInterval(function(){
  try{
   var app = $('app'); if(!app || !app.offsetParent) return;
   if(auto && reopen()) auto = false;
   paint();
  }catch(e){ console.warn('[keepreview]', e); }
 }, 1500);
 window.__bpKeepRev = {reopen: reopen, read: read};
})();
