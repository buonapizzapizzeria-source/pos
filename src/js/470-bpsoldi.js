
/* ===== b38.516 · لوحة مبلغ واحدة بدل prompt =====
   bpSoldi({t: عنوان, s: سطر صغير, v: المبلغ المقترح}) ← Promise(رقم أو null) */
(function(){
 'use strict';
 var D = document, W = window, box = null, end = null;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function n2(n){ return (Number(n) || 0).toFixed(2).replace('.', ','); }
 function shut(v){ if(!box) return false; box.remove(); box = null; var f = end; end = null; f && f(v == null ? null : v); return true; }
 W.bpSoldi = function(o){
  shut(null); var pre = Math.round((Number(o.v) || 0) * 100) / 100, s = '', b = D.createElement('div'); box = b; b.id = 'bpSo'; b.className = 'no-print'; b.setAttribute('data-noar', '1');
  function val(){ return s === '' ? pre : Math.round((parseFloat(s.replace(',', '.')) || 0) * 100) / 100; }
  function draw(){ b.innerHTML = '<div class="bx" role="dialog" aria-modal="true" dir="' + L('ltr', 'rtl') + '"><div class="h"><div><b>' + E(o.t) + '</b>' + (o.s ? '<small>' + E(o.s) + '</small>' : '') + '</div><button type="button" data-k="x" aria-label="' + L('Chiudi', 'اقفل') + '">✕</button></div><div class="v' + (s === '' ? ' p' : '') + '" dir="ltr">' + (s === '' ? n2(pre) : E(s)) + ' €</div><div class="g" dir="ltr">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'].map(function(k){ return '<button type="button" data-k="' + k + '"' + (k === '⌫' ? ' aria-label="' + L('Cancella', 'امسح') + '"' : '') + '>' + k + '</button>'; }).join('') + '</div><button type="button" class="ok" data-k="ok"' + (val() > 0 ? '' : ' disabled') + '>' + L('Conferma ', 'تأكيد ') + '<bdi dir="ltr">' + n2(val()) + ' €</bdi></button></div>'; }
  function key(k){ if(k === 'x') return shut(null); if(k === 'ok'){ if(val() > 0) shut(val()); return; } if(k === '⌫') s = s.slice(0, -1); else if(k === ','){ if(s.indexOf(',') < 0) s = (s || '0') + ','; } else if(!/,\d\d$/.test(s) && s.length < 8) s = (s === '0' ? '' : s) + k; draw(); }
  b.addEventListener('click', function(e){ e.stopPropagation(); if(e.target === b) return shut(null); var t = e.target.closest('[data-k]'); if(!t) return; try{ navigator.vibrate && navigator.vibrate(8); }catch(x){} key(t.getAttribute('data-k')); });
  draw(); D.body.appendChild(b); return new Promise(function(r){ end = r; b.__key = key; });
 };
 /* b38.524: سطر كتابة بنفس الشكل بدل prompt. bpScrivi({t, s, v, tel, min}) ← Promise(نص أو null) */
 W.bpScrivi = function(o){
  shut(null); var b = D.createElement('div'); box = b; b.id = 'bpSo'; b.className = 'no-print'; b.setAttribute('data-noar', '1');
  b.innerHTML = '<form class="bx" role="dialog" aria-modal="true" dir="' + L('ltr', 'rtl') + '"><div class="h"><div><b>' + E(o.t) + '</b>' + (o.s ? '<small>' + E(o.s) + '</small>' : '') + '</div><button type="button" data-k="x" aria-label="' + L('Chiudi', 'اقفل') + '">✕</button></div><input class="tx" aria-label="' + E(o.t) + '" autocomplete="off" maxlength="' + (o.max || 60) + '"' + (o.tel ? ' type="tel" inputmode="tel" dir="ltr"' : ' type="text" dir="auto"') + '><button type="submit" class="ok">' + L('Salva', 'احفظ') + '</button></form>';
  var i = b.querySelector('input'), k = b.querySelector('.ok'), g = function(){ k.disabled = i.value.trim().length < (o.min || 0); }; i.value = o.v || ''; g(); i.addEventListener('input', g);
  b.addEventListener('click', function(e){ e.stopPropagation(); if(e.target === b || e.target.closest('[data-k]')) shut(null); });
  b.firstChild.addEventListener('submit', function(e){ e.preventDefault(); e.stopPropagation(); if(!k.disabled) shut(i.value.trim()); });
  D.body.appendChild(b); i.focus(); try{ i.setSelectionRange(i.value.length, i.value.length); }catch(e){} return new Promise(function(r){ end = r; });
 };
 D.addEventListener('keydown', function(e){ if(!box) return; if(!box.__key){ if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); shut(null); } return; } var k = e.key === '.' ? ',' : e.key === 'Backspace' ? '⌫' : e.key === 'Enter' ? 'ok' : e.key === 'Escape' ? 'x' : e.key; if(/^[0-9,]$/.test(k) || k === '⌫' || k === 'ok' || k === 'x'){ e.preventDefault(); e.stopPropagation(); box.__key(k); } }, true);
 W.__bpBack && W.__bpBack.push(function(){ return shut(null); });
})();
