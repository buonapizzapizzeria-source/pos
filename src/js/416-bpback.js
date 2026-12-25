/* ===== b38.468 · زرار الرجوع: متحكم واحد =====
   رجوع = يقفل الشاشة اللي فوق بس ← وبعدها التاب اللي قبله ← والخروج بدوستين وتأكيد.
   الفكرة: كذا خطوة محجوزة في سجل المتصفح بتتجدد مع كل لمسة، فمفيش رجوع بيخرج من البرنامج بالغلط (كروم بيتخطى أي خطوة اتعملت من غير لمسة).
   الأماكن القديمة اللي بتكتب في السجل (rd / bpTab / bpVoice) بقت من غير تأثير: المتحكم ده لوحده صاحب السجل. */
(function(){
 'use strict';
 var D = document, W = window; if(W.__bpBk || !W.__bpBack || !W.history || !history.pushState) return; W.__bpBk = 1;
 var outAt = 0, H = history, P = H.pushState.bind(H), R = H.replaceState.bind(H), MAX = 14, cur = 0, out = 0, warn = 0, dlg = null;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function mine(s){ return s && typeof s === 'object' && ('rd' in s || 'bpTab' in s || 'bpVoice' in s); }
 H.pushState = function(s, t, u){ if(mine(s) && u == null) return; return P(s, t, u); };
 H.replaceState = function(s, t, u){ if(mine(s) && u == null) return; return R(u != null && !s ? {bpD: cur} : s, t, u); };
 function fill(){ if(out) return; var s = H.state; if(s && s.bpD != null) cur = s.bpD; try{ while(cur < MAX) P({bpD: ++cur}, ''); }catch(e){} }
 try{ if(H.state && H.state.bpD != null) cur = H.state.bpD; else R({bpD: 0}, ''); }catch(e){} fill();
 ['click', 'touchend', 'keydown'].forEach(function(n){ D.addEventListener(n, function(){ var s = H.state; if(!s || s.bpD == null || s.bpD < MAX - 3) setTimeout(fill, 0); }, {capture: true, passive: true}); });

 /* ---------- الشاشة اللي فوق ---------- */
 var SKIP = {bpNav: 1, bpBell: 1, bpCarBtn: 1, bpCeB: 1, bpCtr: 1, bpDndBar: 1, bpOut: 1, bpOutT: 1, liveOrderToast: 1};
 function top(){
  var seen = null; [[.5, .5], [.5, .3], [.5, .8]].some(function(p){
   var e = D.elementFromPoint(innerWidth * p[0], innerHeight * p[1]), f = null; while(e && e !== D.body && e !== D.documentElement){ if(e.id === 'app') return false; if(getComputedStyle(e).position === 'fixed') f = e; e = e.parentElement; }
   if(!f || SKIP[f.id]) return false; var r = f.getBoundingClientRect(); if(r.width < innerWidth * .6 || r.height < innerHeight * .35) return false; seen = f; return true;
  }); return seen;
 }
 var XT = /^(✕|✖|✖️|×|x|❌|←|✕?\s*(chiudi|annulla|indietro|esci)|✕?\s*(إغلاق|اغلاق|اقفل|قفل|إلغاء|رجوع))$/i;
 function closeBtn(o){
  var l = [].slice.call(o.querySelectorAll('button,a,[role=button],[data-a=x],[data-a=close]')).filter(function(b){ return b.offsetParent !== null || getComputedStyle(b).position === 'fixed'; });
  return l.filter(function(b){ return b.matches('[data-a=x],[data-a=close],[data-k=x],[data-bpclose],[data-close],#auClose,.rv-x'); })[0] || l.filter(function(b){ var t = b.textContent.replace(/\s+/g, ' ').trim(); return XT.test(t) || /^(chiudi|close|اقفل|إغلاق)/i.test(b.getAttribute('aria-label') || '') || (!t && /close|chiudi/i.test(b.className + b.id)); })[0];
 }
 function vis(id){ var m = D.getElementById(id); return m && !m.classList.contains('hidden') ? m : null; }
 /* ترجّع true لو قفلت حاجة */
 function one(){ for(var i = W.__bpBack.length - 1; i > 0; i--) try{ if(W.__bpBack[i]()) return true; }catch(e){ console.warn('[back]', e); } return rest(); }
 function rest(){
  var hit = 0; W.__bpSelfBack = 0; try{ W.__bpBackOld && W.__bpBackOld({stopImmediatePropagation: function(){ hit = 1; }, state: null}); }catch(e){} if(hit) return true;
  if(vis('pkRoot')){ try{ pkClose(); }catch(e){} return true; }
  var m = ['cartIngModal', 'productModal', 'categoryModal', 'detailsModal'].map(vis).filter(Boolean)[0]; if(m){ m.classList.add('hidden'); return true; }
  var o = top(); if(o){ var b = closeBtn(o); if(b) b.click(); else o.dispatchEvent(new MouseEvent('click', {bubbles: false})); return true; }
  var app = D.getElementById('app'); if(app && !app.classList.contains('hidden') && W.bpTabHist && bpTabHist() > 0){ bpTabBack(); return true; }
  return false;
 }
 /* ---------- الخروج ---------- */
 function css(){ if(D.getElementById('bpOutCss')) return; var s = D.createElement('style'); s.id = 'bpOutCss'; s.textContent =
  '#bpOutT{position:fixed;left:50%;bottom:calc(120px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483640;background:#21140a;color:#fffdf6;border-radius:99px;padding:14px 24px;font-size:17px;font-weight:750;white-space:nowrap;box-shadow:0 8px 26px rgba(40,20,5,.35);pointer-events:none}' +
  '#bpOut{position:fixed;inset:0;z-index:2147483645;background:rgba(33,20,10,.55);display:flex;align-items:flex-end;justify-content:center}#bpOut>div{width:min(100%,520px);box-sizing:border-box;background:#fffdf6;color:#21140a;border-radius:28px 28px 0 0;padding:24px 18px calc(20px + env(safe-area-inset-bottom,0px));text-align:center}#bpOut i{font-style:normal;font-size:46px;line-height:1.1}#bpOut b{display:block;font-size:23px;font-weight:800;margin:6px 0 4px}#bpOut p{margin:0 0 16px;font-size:16px;font-weight:650;color:#6b5232}' +
  'html body #bpOut button:not(#_){display:block;width:100%;min-height:58px;margin:0 0 9px;border:0!important;border-radius:20px!important;font-size:19px!important;font-weight:800;background:#1c7a3e!important;color:#fff!important;box-shadow:none!important}html body #bpOut button.go:not(#_){background:#f0e6cd!important;color:#9c2018!important;margin:0}@media (min-width:700px){#bpOut{align-items:center}#bpOut>div{border-radius:28px}}' +
  'html.bp-ovr body :is(#bpBell,#bpCarBtn,#bpCtr,#bpCdPill,#bpCtPill,#bpShiftBtn,#bpCeB):not(#_){visibility:hidden!important}'; D.head.appendChild(s); }
 function tip(t){ var x = D.getElementById('bpOutT'); if(x) x.remove(); x = D.createElement('div'); x.id = 'bpOutT'; x.className = 'no-print'; x.dir = 'auto'; x.setAttribute('data-noar', '1'); x.textContent = t; D.body.appendChild(x); setTimeout(function(){ x.remove(); }, 2600); }
 function stay(){ if(dlg) dlg.remove(); dlg = null; warn = 0; }
 function ask(){
  var n = 0; try{ n = cart.size; }catch(e){} dlg = D.createElement('div'); dlg.id = 'bpOut'; dlg.className = 'no-print'; dlg.dir = L('ltr', 'rtl'); dlg.setAttribute('data-noar', '1');
  dlg.innerHTML = '<div role="dialog" aria-modal="true"><i>🚪</i><b>' + L('Vuoi uscire dal programma?', 'عايز تخرج من البرنامج؟') + '</b><p>' + (n ? '⚠️ ' + L('C’è un ordine aperto non salvato.', 'فيه أوردر مفتوح لسه ما اتحفظش.') : L('Gli avvisi non suonano quando è chiuso.', 'وهو مقفول التنبيهات مش هترن.')) + '</p><button type="button">' + L('Resto qui', 'خليني هنا') + '</button><button type="button" class="go">' + L('Esci', 'اخرج') + '</button></div>';
  dlg.addEventListener('click', function(e){ var b = e.target.closest('button'); if(b && b.classList.contains('go')) leave(); else if(b || e.target === dlg) stay(); }); D.body.appendChild(dlg);
 }
 function leave(){ stay(); out = 1; outAt = Date.now(); drop(); if(W.bpApp && bpApp.v >= 105){ bpApp.send({t: 'exit'}); setTimeout(function(){ out = 0; }, 1500); return; } try{ W.close(); }catch(e){} setTimeout(function(){ var s = H.state, n = s && s.bpD || 0; if(n > 0) H.go(-n); cur = 0; tip(L('Premi ancora indietro per chiudere', 'دوس رجوع مرة كمان وهيقفل')); }, 200); setTimeout(function(){ out = 0; if(!D.hidden) guard(); }, 7000); }
 function none(){ try{ navigator.vibrate && navigator.vibrate(20); }catch(e){} if(Date.now() - warn < 2600){ warn = 0; ask(); } else { warn = Date.now(); tip(L('Premi ancora per uscire', 'دوس رجوع تاني لو عايز تخرج')); } }
 /* أول مستمع popstate في الصفحة (001) بيمشي على __bpBack من الآخر للأول: إحنا أول واحد = آخر حد يتسأل، ودايماً بنرد «تمام» فمفيش مستمع قديم بيشتغل بعدنا */
 function here(){ var s = H.state; return s && s.bpD != null ? s.bpD : null; }
 W.__bpBack.push(function(){ if(!dlg) return false; stay(); return true; });
 W.__bpBack.unshift(function(){ if(out) return true; var o = cur, d = here(); if(d == null){ R({bpD: 0}, ''); d = 0; } cur = d; if(d > o) return true; if(!rest()) none(); if(cur < 2) fill(); mark(); return true; });
 /* العايم (الجرس، العربية، 🎧) ما يغطيش عنوان أي شاشة مفتوحة */
 function mark(){ try{ D.documentElement.classList.toggle('bp-ovr', !!top()); }catch(e){} }
 css(); setInterval(function(){ if(!D.hidden) mark(); }, 700); D.addEventListener('click', function(){ setTimeout(mark, 60); setTimeout(mark, 350); }, true);
 W.bpBack = function(){ if(!one()) none(); mark(); };
 /* b38.531: كروم بيتجاهل كل الخطوات المحجوزة لو الصفحة لسه مفتوحة أو اتحدّثت وما اتلمستش، فأول رجوع كان بيخرج على طول.
    CloseWatcher بيمسك زرار الرجوع نفسه ومن غير لمسة. أندرويد بس (على الكمبيوتر بيتعلق بزرار Esc). تليفون قديم = الطريقة الأولى زي ما هي */
 var cw = null, AND = /android/i.test(navigator.userAgent) || (navigator.userAgentData && /android/i.test(navigator.userAgentData.platform || ''));
 function drop(){ if(cw){ var x = cw; cw = null; try{ x.destroy(); }catch(e){} } }
 function guard(){ if(cw || out || !AND || typeof W.CloseWatcher !== 'function') return; try{ var x = new CloseWatcher(); cw = x; x.onclose = function(){ if(cw !== x) return; cw = null; if(out) return; guard(); W.bpBack(); }; }catch(e){ cw = null; } }
 guard(); D.addEventListener('visibilitychange', function(){ if(!D.hidden){ if(out && Date.now() - outAt > 1500) out = 0; guard(); if(!out) setTimeout(fill, 0); } }); setInterval(guard, 3000);
 W.bpBackGuard = function(){ return !!cw; };
})();
