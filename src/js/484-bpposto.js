/* ===== b38.531 · «سيبني في مكاني» =====
   التحديث والرجوع يرجّعوك لنفس القسم ولنفس المكان في الصفحة (مش لأول الصفحة)، ولنفس صفحة الإعدادات اللي كانت مفتوحة.
   حفظ القسم نفسه = 177 (bp_last_tab)، والرجوع = 416. هنا المكان بس. الدوس على قسم من الشريط بيفتحه من الأول زي ما هو. */
(function(){
 'use strict';
 var D = document, W = window, K = 'bp_posto', M = {}, hold = 0, job = 0, sv = 0; if(W.bpPosto) return;
 try{ M = JSON.parse(sessionStorage.getItem(K) || '{}') || {}; }catch(e){}
 function tab(){ var a = D.querySelector('.tabs button.active[data-tab]'); return a ? a.getAttribute('data-tab') : ''; }
 function root(){ return D.scrollingElement || D.documentElement; }
 function sel(e){ return e.id ? '#' + CSS.escape(e.id) : [].slice.call(e.classList).slice(0, 1).map(function(c){ return '.' + CSS.escape(c); }).join(''); }
 function keep(){ clearTimeout(sv); sv = setTimeout(function(){ try{ sessionStorage.setItem(K, JSON.stringify(M)); }catch(e){} }, 250); }
 function sec(){ try{ return bpSetHub.now(); }catch(e){ return ''; } }
 function box(t){ return D.getElementById({'new': 'newTab'}[t] || t + 'Tab') || D.getElementById('app'); }
 D.addEventListener('scroll', function(e){
  if(hold) return; var t = tab(), x = e.target, z; if(!t || (D.documentElement.style.overflow === 'hidden')) return; z = M[t] = M[t] || {};
  if(x === D || x === root()) z.y = Math.round(root().scrollTop); else { var b = box(t); if(!b || !b.contains(x) || x.scrollHeight - x.clientHeight < 60) return; var s = sel(x); if(!s) return; z.s = s; z.t = Math.round(x.scrollTop); }
  if(t === 'settings') z.q = sec(); z.a = Date.now(); keep();
 }, {capture: true, passive: true});
 function stop(){ if(!hold) return; hold = 0; clearInterval(job); }
 ['pointerdown', 'wheel', 'keydown'].forEach(function(n){ D.addEventListener(n, function(e){ if(hold && e.isTrusted) stop(); }, {capture: true, passive: true}); });
 function back(t, ms){
  var z = M[t]; if(!z || (!z.y && !z.t && !z.q)) return; hold = 1; clearInterval(job); var t0 = Date.now(), ok = 0, op = 0;
  job = setInterval(function(){
   if(Date.now() - t0 > ms) return stop(); if(tab() !== t) return; if(z.q && t === 'settings' && !op){ op = 1; try{ bpSetHub.openBy(z.q); }catch(e){} return; }
   var r = root(), done = 1; if(z.y){ if(r.scrollHeight - innerHeight >= z.y - 40){ if(Math.abs(r.scrollTop - z.y) > 3){ W.scrollTo(0, z.y); done = 0; } } else done = 0; }
   if(z.t){ var b = box(t), e = b && b.querySelector(z.s); if(e && e.scrollHeight - e.clientHeight >= z.t - 40){ if(Math.abs(e.scrollTop - z.t) > 3){ e.scrollTop = z.t; done = 0; } } else done = 0; }
   if(done && ++ok > 4) stop(); else if(!done) ok = 0;
  }, 160);
 }
 /* بعد التحديث: القسم المحفوظ بيتفتح لوحده (177)، وإحنا نستناه */
 var t9 = ''; try{ t9 = sessionStorage.getItem('bp_last_tab') || ''; }catch(e){} var nav = 0; try{ nav = performance.getEntriesByType('navigation')[0].type === 'reload'; }catch(e){}
 if(t9 && nav && M[t9] && Date.now() - (M[t9].a || 0) < 36e5) back(t9, 14000);
 /* الرجوع للقسم اللي قبله = لنفس المكان */
 var b0 = W.bpTabBack; if(typeof b0 === 'function') W.bpTabBack = function(){ hold = 1; var r; try{ r = b0.apply(this, arguments); }finally{ hold = 0; } back(tab(), 2500); return r; };
 var fb = D.getElementById('bpFab'); if(fb) fb.onclick = function(){ W.bpTabBack(); };
 W.bpPosto = {map: function(){ return M; }, back: back};
})();
