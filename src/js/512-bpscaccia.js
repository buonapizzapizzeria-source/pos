/* ===== b38.567 · سحب الإشعارات وترصيصها =====
   أي شريط أو إشعار: زقّة بالصباع يمين أو شمال تمشّيه (من أي حتة فيه، حتى من على زرار)، ومن غير ما أي زرار فيه يتنفّذ. نقرة سريعة صغيرة كفاية.
   ومفيش اتنين فوق بعض: الجديد بيقف فوق القديم، والقديم ما بيتحركش من مكانه تحت الصباع.
   الأزرار العايمة (🚗 🎧 السلة) مش من القايمة. */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpScaccia) return;
 function none(t){ t.style.display = 'none'; } function rem(t){ t.remove(); }
 /* كل شريط وطريقة قفله: قفل بس، من غير فعل */
 var OFF = {bpFlash: none, bpQuietNote: none, bpGqToast: none, bpcpUndo: function(t){ t.classList.remove('on'); }, bpCcChip: function(t){ var b = t.querySelector('[data-cc=chipx]'); if(b) b.click(); t.hidden = true; },
  bpSqP: function(t){ if(W.bpSqHide) bpSqHide(); else rem(t); }, liveOrderToast: function(t){ t.classList.add('hidden'); }, bpCcToast: rem, bpVToast: rem, pzToast: rem, bpPs: rem, bpNumQ: rem, bpApF: rem, bpwToast: none};
 var IDS = Object.keys(OFF), SEL = IDS.map(function(i){ return '#' + i; }).join(',') + ',#auStack .au-t,.bp-mt,#bpTl .tl-u>div';
 function shut(t){
  if(t.matches('.tl-u>div')){ if(W.bpTlUoff) bpTlUoff(); else t.remove(); }
  else if(OFF[t.id]) OFF[t.id](t);
  else { var b = t.querySelectorAll('button'); if(b.length) b[b.length - 1].click(); if(t.isConnected) t.remove(); }
 }
 var g = null, eat = 0;
 function put(q, x){ q.t.style.setProperty('translate', x + 'px ' + (q.t.__up || 0) + 'px'); q.t.style.opacity = Math.max(.2, 1 - Math.abs(x) / (q.w * .9)); }
 function back(q){ var t = q.t, x = q.dx; rest(t); if(t.animate && x) t.animate([{translate: x + 'px ' + (t.__up || 0) + 'px'}, {translate: '0px ' + (t.__up || 0) + 'px'}], {duration: 130, easing: 'ease-out'}); }
 function rest(t){ t.style.opacity = ''; if(t.__up) t.style.setProperty('translate', '0px ' + t.__up + 'px'); else t.style.removeProperty('translate'); }
 D.addEventListener('pointerdown', function(e){ var t = e.isPrimary !== false && e.target.closest && e.target.closest(SEL); g = t ? {t: t, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, at: e.timeStamp, w: t.offsetWidth || 300, on: 0, b: !!e.target.closest('button,a,input,.q')} : null; }, {capture: true, passive: true});
 D.addEventListener('pointermove', function(e){
  if(!g || e.pointerId !== g.id) return; var dx = e.clientX - g.x, dy = e.clientY - g.y;
  if(!g.on){ if(Math.abs(dx) < 4) return void(Math.abs(dy) > 14 && (g = null)); if(Math.abs(dy) > Math.abs(dx) * 1.2) return void(g = null); g.on = 1; g.t.style.transition = 'none'; }
  g.dx = dx; if(!g.f){ var q = g; q.f = requestAnimationFrame(function(){ q.f = 0; if(g === q) put(q, q.dx); }); }
 }, {capture: true, passive: true});
 function up(e){
  if(!g || e.pointerId !== g.id) return; var q = g; g = null; if(q.f) cancelAnimationFrame(q.f);
  if(!q.on){ if(e.type === 'pointerup' && !q.b && Math.abs(e.clientX - q.x) + Math.abs(e.clientY - q.y) < 8) tap(q.t); return; }
  eat = e.timeStamp; var v = Math.abs(q.dx) / Math.max(1, e.timeStamp - q.at), go = Math.abs(q.dx) > Math.min(56, q.w * .2) || (Math.abs(q.dx) > 12 && v > .22); q.t.style.transition = '';
  if(!go || e.type === 'pointercancel' && Math.abs(q.dx) < 40) return back(q);
  var t = q.t, y = t.__up || 0, end = function(){ if(!t.__go) return; t.__go = 0; shut(t); if(a) a.cancel(); rest(t); }; t.__go = 1; put(q, q.dx);
  var a = t.animate && t.animate([{translate: q.dx + 'px ' + y + 'px'}, {translate: (q.dx > 0 ? 1 : -1) * (W.innerWidth) + 'px ' + y + 'px', opacity: 0}], {duration: 80, easing: 'linear', fill: 'forwards'}); if(a) a.onfinish = end; setTimeout(end, a ? 110 : 0);
 }
 D.addEventListener('pointerup', up, true); D.addEventListener('pointercancel', up, true);
 /* بعد السحب: الدوسة اللي المتصفح بيبعتها ما توصلش لأي زرار */
 D.addEventListener('click', function(e){ if(eat && e.isTrusted && e.timeStamp - eat < 350){ e.stopImmediatePropagation(); e.preventDefault(); } eat = 0; }, true);
 function tap(t){ if(t.id === 'liveOrderToast'){ shut(t); try{ switchTab('orders'); }catch(x){} } else if(t.matches('.au-t,.bp-mt')) t.classList.toggle('op'); }

 /* ---------- الترصيص: بترتيب الوصول، والجديد فوق ---------- */
 var L = [], BAR = '#auStack,#bpTl .tl-u>div,.bp-mt,' + IDS.map(function(i){ return '#' + i; }).join(','), mo = null, seen = new WeakSet(), q1 = 0;
 function vis(e){ if(!e.isConnected || !e.offsetWidth || !e.offsetHeight) return false; var c = getComputedStyle(e); return c.position === 'fixed' && c.visibility !== 'hidden'; }
 function lay(){
  q1 = 0; var all = [].slice.call(D.querySelectorAll(BAR)); all.forEach(function(e){ if(!seen.has(e)){ seen.add(e); mo.observe(e, {attributes: true, attributeFilter: ['class', 'style', 'hidden'], childList: true}); } });
  var now = all.filter(vis); all.forEach(function(e){ if(now.indexOf(e) < 0){ e.__at = 0; if(e.__up){ e.__up = 0; e.style.removeProperty('translate'); } } });
  L = L.filter(function(e){ return now.indexOf(e) >= 0; }); now.forEach(function(e){ if(L.indexOf(e) < 0) L.push(e); }); if(L.length < 2 && !(L[0] && L[0].__up)) return; if(g && g.on) return;
  var done = []; L.forEach(function(e){
   if(e.__go) return; var r = e.getBoundingClientRect(), u = e.__up || 0, a = r.top - u, h = r.height, top = a + h / 2 < W.innerHeight / 2, n = u && done.length ? u : 0, hit = function(k){ return done.filter(function(d){ return a + k < d.b + 6 && a + k + h > d.t - 6 && r.left < d.r && r.right > d.l; })[0]; }, d, i = 0;
   if(e.__at && !hit(u)) n = u; else while((d = hit(n)) && i++ < 9) n = top ? d.b + 8 - a : d.t - 8 - h - a;
   if(n !== u){ e.__up = n; rest(e); } e.__at = 1; done.push({t: a + n, b: a + n + h, l: r.left, r: r.right});
  });
 }
 function ask(){ if(!q1){ q1 = 1; Promise.resolve().then(lay); } }
 /* b38.571: بنقيس بس لما شريط فعلاً يظهر، مش مع كل حاجة بتتزوّد في الصفحة، ومش وقت الفتح */
 var ours = null; function mine(l){ for(var i = 0; i < l.length; i++){ var m = l[i]; if(m.target !== D.body) return true; for(var k = 0; k < m.addedNodes.length; k++){ var n = m.addedNodes[k]; if(n.nodeType === 1 && (OFF[n.id] || n.id === 'auStack' || n.classList.contains('bp-mt'))) return true; } } return false; }
 function boot(){ if(D.documentElement.classList.contains('bp-curtain')) return void setTimeout(boot, 400); mo = new MutationObserver(function(l){ if(mine(l)) ask(); }); mo.observe(D.body, {childList: true}); var w = setInterval(function(){ var u = D.querySelector('#bpTl .tl-u'); if(u){ clearInterval(w); mo.observe(u, {childList: true}); } }, 1500); ask(); }
 if(D.body) boot(); else D.addEventListener('DOMContentLoaded', boot);
 W.bpScaccia = {sel: SEL, lay: lay};
})();
