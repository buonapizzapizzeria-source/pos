
/* ===== ORDINI · filtri comprimibili con riga riepilogo ===== */
try{(function(){
 if(window.__bpFold) return; window.__bpFold = true;
 var SEL = {
  sort:'#ordersTab .sort-toggle-bar button', type:'#ordersTab .bpf-bar .bpf-chip', shift:'#bpShiftBar button',
  status:'#statusFilters button', ops:'#opsChips .ops-chip'
 };
 var ALL = [SEL.sort,SEL.type,SEL.shift,SEL.status,SEL.ops].join(',');
 var folded = true, last = '';
 function isOn(b){ return b.classList.contains('on') || b.classList.contains('active') || b.getAttribute('aria-pressed') === 'true'; }
 function txt(b){ var c = b.cloneNode(true); c.querySelectorAll('.bpf-n,small,.badge-count,.uxi').forEach(function(x){ x.remove(); }); return c.textContent.replace(/\s+/g,' ').trim(); }
 function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
 function parts(){
  var out = [];
  function add(sel, cls, skipRe){ document.querySelectorAll(sel).forEach(function(b){ if(!isOn(b)) return; var t = txt(b); if(t && !(skipRe && skipRe.test(t))) out.push([t, cls]); }); }
  add(SEL.shift, 'dark');
  add(SEL.type, '', /^tutti/i);
  var st = document.querySelector('#ordersTab .bpf-street'); if(st && st.value.trim()) out.push(['🔎 ' + st.value.trim(), '']);
  add(SEL.status, '', /^tutti/i);
  add(SEL.ops, '', /^(tutti|standard)/i);
  add(SEL.sort, 'alt');
  if(!out.length) out.push(['Tutti gli ordini', 'alt']);
  return out;
 }
 function render(){
  var h = document.getElementById('bpFiltHead'); if(!h) return;
  var html = parts().map(function(p){ return '<span class="fh-pill ' + p[1] + '">' + esc(p[0]) + '</span>'; }).join('');
  if(html !== last){ last = html; h.querySelector('.fh-sum').innerHTML = html; }
 }
 function apply(){ bpW.cls(document.body, 'bp-filt-fold', folded); var h = document.getElementById('bpFiltHead'); if(h) bpW.attr(h, 'data-open', folded ? '0' : '1'); }
 function ensure(){
  var tab = document.getElementById('ordersTab'); if(!tab) return;
  var anchor = tab.querySelector('.sort-toggle-bar') || tab.querySelector('.bpf-bar') || document.getElementById('bpShiftBar');
  if(!anchor || !anchor.parentNode) return;
  var h = document.getElementById('bpFiltHead');
  if(!h){
   h = document.createElement('div'); h.id = 'bpFiltHead';
   h.innerHTML = '<button type="button" class="fh-btn"><span style="font-size:13px">🎚️</span><span class="fh-sum"></span><span class="fh-arr">▾</span></button>';
   h.querySelector('.fh-btn').addEventListener('click', function(){ folded = !folded; apply(); });
  }
  if(h.nextElementSibling !== anchor) anchor.parentNode.insertBefore(h, anchor);
  apply(); render();
 }
 document.addEventListener('click', function(e){
  var t = e.target; if(!t || !t.closest || t.closest('#bpFiltHead')) return;
  if(t.closest(ALL)) setTimeout(function(){ folded = true; apply(); render(); }, 350);
 }, true);
 setInterval(ensure, 600); ensure();
 /* b38.164: الكلاس bp-filt-fold + رأس الفلاتر بيتركّبوا أول ما تاب Ordini يجهز (مش على دورة المؤقت) */
 try{ if(localStorage.getItem('bp_fold_early') !== '0'){
  var __ot = document.getElementById('ordersTab'), __mo = null, __q = false;
  var __go = function(){ if(__q) return; __q = true; Promise.resolve().then(function(){ __q = false; try{ ensure(); if(document.getElementById('bpFiltHead') && __mo){ __mo.disconnect(); __mo = null; } }catch(e){} }); };
  if(__ot && !document.getElementById('bpFiltHead')){ __mo = new MutationObserver(__go); __mo.observe(__ot, {childList: true, subtree: true}); }
  document.addEventListener('DOMContentLoaded', function(){ try{ ensure(); }catch(e){} });
 }}catch(e){}
})();}catch(e){ console.error('[bp] filtri comprimibili', e); }
