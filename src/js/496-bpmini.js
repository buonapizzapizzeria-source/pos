/* ===== b38.542 · تنبيهات صغيرة =====
   كل اللي كان بيغطي الشاشة (أوردر جديد، اقتراحات الواتساب، الجيرو المشترك) بقى شريط رفيع تحت فوق القايمة: دوسة تفتح، سحبة تمشّيه. نفس العناصر الأصلية، الشكل بس اتغيّر.
   جوه شاشات المطبخ ما بيظهرش منها حاجة (التايمر و«رن على حد» بس). إعداد على الجهاز (bp_mini): a طول اليوم · h وقت الشغل (11:30–15 و18–23) · n ولا حاجة. الأوردر الأونلاين بيظهر دايماً. */
(function(){
 'use strict';
 var D = document, W = window, R = D.documentElement; if(W.bpMini) return; var KEY = 'bp_mini', SL = '#liveOrderToast,#auStack .au-t,.bp-mt';
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function md(v){ try{ if(v) localStorage.setItem(KEY, v); return localStorage.getItem(KEY) || 'a'; }catch(e){ return 'a'; } }
 function work(d){ d = d || new Date(); var m = d.getHours() * 60 + d.getMinutes(); return (m >= 690 && m < 900) || (m >= 1080 && m < 1380); }
 function kit(){ var b = D.getElementById('bpBk'), a = D.getElementById('bpAd'); return !!(b && b.offsetWidth) || !!(a && a.offsetWidth) || /^(kitchen|pizzaiolo)$/.test(W.BP_ROLE || ''); }
 function cls(c, v){ if(R.classList.contains(c) !== v) R.classList.toggle(c, v); }
 function tick(){ var m = md(); cls('bp-mk', kit()); cls('bp-mo', m === 'n' || (m === 'h' && !work())); place(); }
 /* فوق أي شريط ثابت تحت (القايمة، السلة، زرار الحفظ) عشان ما يغطيش حاجة بتتداس */
 var pb = 0; function place(){ var H = W.innerHeight, t = H; ['bpNav', 'p64CartBar', 'p64Foot', 'bpAdB'].concat([].slice.call(D.querySelectorAll('#bpBk [class*=now],#bpAd .ad-p'))).forEach(function(x){ var e = typeof x === 'string' ? D.getElementById(x) : x; if(!e || !e.offsetWidth) return; var r = e.getBoundingClientRect(); if(r.bottom > H - 60 && r.top > H * .45 && r.height) t = Math.min(t, r.top); }); var b = Math.round(H - t) + 8; if(b !== pb){ pb = b; R.style.setProperty('--mnb', b + 'px'); } }
 cls('bp-mini', true); tick(); setInterval(tick, 700);
 function shut(t){ t.style.transition = t.style.transform = t.style.opacity = ''; if(t.id === 'liveOrderToast') t.classList.add('hidden'); else { var b = t.querySelectorAll('button'); if(b.length) b[b.length - 1].click(); if(t.isConnected) t.remove(); } }
 /* سحبة لأي ناحية = امشي. دوسة على شريط الأوردر = روح للأوردرات */
 var g = null; D.addEventListener('pointerdown', function(e){ var t = e.target.closest && e.target.closest(SL); g = t && !e.target.closest('button') ? {t: t, x: e.clientX, y: e.clientY, dx: 0, dy: 0} : null; }, true);
 D.addEventListener('pointermove', function(e){ if(!g) return; g.dx = e.clientX - g.x; g.dy = Math.max(0, e.clientY - g.y); g.t.style.transition = 'none'; g.t.style.transform = 'translate(' + g.dx + 'px,' + g.dy + 'px)'; g.t.style.opacity = Math.max(.25, 1 - (Math.abs(g.dx) + g.dy) / 220); }, true);
 function up(e){ if(!g) return; var q = g; g = null; if(Math.abs(q.dx) > 60 || q.dy > 26) return shut(q.t); q.t.style.transition = q.t.style.transform = q.t.style.opacity = ''; if(e.type === 'pointerup' && Math.abs(q.dx) + Math.abs(q.dy) < 8){ if(q.t.id === 'liveOrderToast'){ shut(q.t); try{ switchTab('orders'); }catch(x){} } else q.t.classList.toggle('op'); } }
 D.addEventListener('pointerup', up, true); D.addEventListener('pointercancel', up, true);
 function html(){ var m = md(); return '<div class="av-c"><b>💊 ' + L('Avvisi piccoli in basso', 'الشريط الصغير تحت') + '</b><div class="av-s">' + [['a', '🕐', L('Tutto il giorno', 'طول اليوم')], ['h', '👨‍🍳', L('Ore di lavoro', 'وقت الشغل')], ['n', '🔔', L('Solo nella campana', 'في الجرس بس')]].map(function(x){ return '<button type="button" data-os-a="mini" data-v="' + x[0] + '" class="' + (m === x[0] ? 'on' : '') + '"><i>' + x[1] + '</i>' + x[2] + '</button>'; }).join('') + '</div><p class="mu">' + (m === 'h' ? '<bdi dir="ltr">11:30–15:00 · 18:00–23:00</bdi><br>' : '') + L('In cucina non compaiono mai. Gli ordini online si vedono sempre in cassa.', 'في المطبخ ما بتظهرش خالص. الأوردر الأونلاين بيظهر دايماً عند الكاشير.') + '</p></div>'; }
 W.bpMini = {html: html, set: function(v){ md(v); tick(); }, work: work, tick: tick};
})();
