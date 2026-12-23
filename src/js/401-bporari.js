/* ===== b38.436 · المواعيد والفرن في شاشة واحدة =====
   فوق: «قول للزبون» أقرب ميعاد فاضي بخط كبير. تحت: كل ربع ساعة كام بيتزا فيه وفاضي كام، والدوسة تورّي الأوردرات اللي جواه.
   الحساب من 242 (__ov) والحفظ في نفس خانات الوقت الأصلية. الشاشة القديمة: localStorage.bp_or_old='1'. */
(function(){
 'use strict';
 if(window.bpOrari) return;
 var D = document, sh = null, pick = true, day = 0, cur = null, tick = 0, more = false, rec = null, SL = 15 * 6e4;
 function L(a, b){ return window.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function id(i){ return D.getElementById(i); }
 function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){} return null; }
 function pad(n){ return (n < 10 ? '0' : '') + n; } function hm(t){ var d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
 function ymd(t){ var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
 function d0(t){ var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); } function plusD(n){ var d = new Date(d0(Date.now())); d.setDate(d.getDate() + n); return d.getTime(); }
 function buzz(p){ try{ navigator.vibrate && navigator.vibrate(p); }catch(e){} }
 function O(){ return window.__ov; } function Z(){ return window.__pz && window.__pz.h; }
 function lead(){ return pick && O().isDom() ? 10 * 6e4 : 0; }
 /* كل اللي في الفرن والمطبخ في اليوم ده، بالربع ساعة */
 function data(){
  var now = Date.now(), ex = pick ? O().editingId() : null, m = {}, map = O().load(day, ex);
  Z().allOrders().forEach(function(o){ if(ex != null && String(o.id) === String(ex)) return; var s = Z().stOf(o); if(s !== 'Nuovo' && s !== 'In preparazione') return; var t = O().ovenMs(o, now); if(d0(t) !== day) return; var k = O().slotOf(t); (m[k] = m[k] || []).push(o); });
  return {now: now, map: map, all: m, n: pick ? O().cartPizzas() : 0, cap: O().cap(), today: day === d0(now)};
 }
 function cell(v, t){ var s = O().slotOf(t - lead()), b = v.map[s] ? v.map[s].n : 0, fr = v.cap - b, fits = b + v.n <= v.cap && fr > 0; return {t: t, s: s, b: b, free: Math.max(0, fr), fits: fits, ords: v.all[s] || [], c: !fits ? 'full' : (b + v.n >= v.cap * .75 ? 'mid' : 'free')}; }
 function cells(v){ var a = [], t = day + 11 * 36e5, end = day + 24 * 36e5, min = v.today ? Math.ceil((v.now + lead()) / SL) * SL : 0; for(; t < end; t += SL) if(t >= min) a.push(cell(v, t)); return a; }
 function asap(v){ return v.today ? cell(v, v.now + lead()) : null; }
 function mins(t){ var m = Math.max(0, Math.round((t - Date.now()) / 6e4)); return m < 90 ? m + '′' : Math.floor(m / 60) + 'h ' + pad(m % 60) + '′'; }
 function items(o){ var its = (Z().itemsOf(o.id) || []).filter(function(i){ try{ return !bpIsSvc(i.product_name); }catch(e){ return true; } }); return its.map(function(i){ var n = i.product_name; try{ n = splitProductAndMods(i.product_name).baseName; }catch(e){} return i.quantity + '× ' + n; }).join(', '); }
 function detail(v, c){
  var h = c.ords.map(function(o){ var d = Z().dest(o), t = Z().targetMs(o); return '<div class="or-o"><i>' + d.ico + '</i><span><b>' + E(String(o.customer_name || d.lab)) + '</b> <small>#' + E(o.id) + '</small><em>' + E(items(o)) + '</em></span><u>' + E(t.lab) + '</u></div>'; }).join('');
  var fine = pick ? '<div class="or-fine">' + [0, 5, 10].map(function(m){ var t = c.t + m * 6e4; return '<button type="button" data-or="fine" data-v="' + t + '" class="' + (cur && cur.fine === t ? 'on' : '') + '">' + hm(t) + '</button>'; }).join('') + '</div>' : '';
  return '<div class="or-dt ' + c.c + '"><div class="or-dh"><b>' + hm(c.t) + '</b><span>' + (c.b ? c.b + ' 🍕 ' + L('già dentro', 'جواه') : L('Forno libero', 'الفرن فاضي')) + ' · ' + (c.free ? L('posto per ', 'فاضي لـ ') + c.free : L('PIENO', 'مليان')) + '</span></div>' + fine + (h || '<p>' + L('Nessun ordine a quest’ora', 'مفيش أوردرات في الميعاد ده') + '</p>') + '</div>';
 }
 function paint(){
  if(!sh) return; var v = data(), C = cells(v), A = asap(v), dom = pick && O().isDom(), free = C.filter(function(c){ return c.fits; }), sub = A && A.fits, sc = sh.querySelector('.or-b'), y = sc ? sc.scrollTop : 0, now0 = d0(Date.now());
  var best = sub ? null : free[0], alt = free.filter(function(c){ return c !== best; }).slice(0, 3), kn = v.n ? '🍕 ' + v.n + ' ' + L('in questo ordine', 'في الأوردر ده') : '', q = v.map.__queue || 0;
  var hero = v.today && sub ? '<button type="button" class="or-hero" data-or="asap"><small>' + L('Di’ al cliente', 'قول للزبون') + '</small><b>⚡ ' + L('Subito', 'حالاً') + '</b><span>' + L('Il forno ha posto per ', 'الفرن فاضي لـ ') + A.free + ' 🍕' + '</span></button>' : (best ? '<button type="button" class="or-hero" data-or="use" data-v="' + best.t + '"><small>' + L('Di’ al cliente: dalle', 'قول للزبون: من الساعة') + '</small><b>' + hm(best.t) + '</b><span>' + (v.today ? L('tra ', 'بعد ') + mins(best.t) + ' · ' : '') + L('posto per ', 'فاضي لـ ') + best.free + ' 🍕</span></button>' : '<div class="or-hero no"><b>' + L('Tutto pieno', 'كله مليان') + '</b><span>' + L('Prova un altro giorno', 'جرّب يوم تاني') + '</span></div>');
  var hs = {}, hk = []; C.forEach(function(c){ var k = pad(new Date(c.t).getHours()); if(!hs[k]){ hs[k] = []; hk.push(k); } hs[k].push(c); });
  var rows = hk.map(function(k){ var a = hs[k], tot = a.reduce(function(n, c){ return n + c.b; }, 0), pre = 4 - a.length, op = cur && a.filter(function(c){ return c.t === cur.t; })[0];
   return '<div class="or-r"><div class="or-hh"><b>' + k + '</b><small>' + (tot ? tot + '🍕' : '') + '</small></div>' + new Array(pre + 1).join('<span></span>') + a.map(function(c){ var w = Math.min(100, c.b * 100 / v.cap), me = Math.min(100 - w, v.n * 100 / v.cap); return '<button type="button" class="or-c ' + c.c + (cur && cur.t === c.t ? ' on' : '') + (best && best.t === c.t ? ' best' : '') + '" data-or="c" data-v="' + c.t + '"><i style="height:' + w + '%"></i><s style="bottom:' + w + '%;height:' + (c.fits && c.b ? me : 0) + '%"></s><b>' + hm(c.t) + '</b><small>' + (c.b ? c.b + '/' + v.cap : L('libero', 'فاضي')) + '</small></button>'; }).join('') + '</div>' + (op ? detail(v, op) : ''); }).join('');
  var dl = [[0, L('Oggi', 'النهاردة')], [1, L('Domani', 'بكرة')], [2, new Date(plusD(2)).toLocaleDateString(L('it-IT', 'ar-EG'), {weekday: 'long'})]], other = dl.every(function(x){ return plusD(x[0]) !== day; });
  sh.dir = L('ltr', 'rtl'); var st = cur ? cur.fine || cur.t : null, sl = pick && day === O().selDay() ? O().selTime() : 'Prima possibile';
  sh.innerHTML = '<div class="or-box" role="dialog" aria-modal="true"><div class="or-h"><b>⏰ ' + (pick ? L('Per quando?', 'الميعاد إمتى؟') : L('Orari e forno', 'المواعيد والفرن')) + '</b><span>' + [dom ? '🛵 +10′' : '', kn, q ? L('coda ', 'في الدور ') + q + '🍕' : ''].filter(Boolean).join(' · ') + '</span><button type="button" data-or="x" aria-label="✕">✕</button></div>' +
   '<div class="or-ds">' + dl.map(function(x){ var t = plusD(x[0]); return '<button type="button" data-or="d" data-v="' + t + '" class="' + (t === day ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '<label class="' + (other ? 'on' : '') + '">📅 ' + (other ? new Date(day).toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit'}) : '') + '<input type="date" min="' + ymd(now0) + '" value="' + ymd(day) + '"></label></div>' +
   '<div class="or-b">' + hero + (alt.length ? '<div class="or-alt"><span>' + L('oppure', 'أو') + '</span>' + alt.map(function(c){ return '<button type="button" data-or="use" data-v="' + c.t + '"><b>' + hm(c.t) + '</b>' + (v.today ? '<small>' + L('tra ', 'بعد ') + mins(c.t) + '</small>' : '') + '</button>'; }).join('') + '</div>' : '') +
   '<div class="or-g">' + rows + '</div><div class="or-lg"><span class="free">' + L('libero', 'فاضي') + '</span><span class="mid">' + L('quasi pieno', 'قرب يتملي') + '</span><span class="full">' + L('non entra', 'ما يساعش') + '</span></div>' +
   (more ? '<div class="or-mo"><label>' + L('Pizze nel forno ogni 15 minuti', 'الفرن يساع كام بيتزا كل ربع ساعة') + '</label><p><button type="button" data-or="cap" data-v="-1">−</button><b>' + v.cap + '</b><button type="button" data-or="cap" data-v="1">+</button></p>' + (pick ? '<button type="button" class="ol" data-or="old">↩ ' + L('Schermata di prima', 'الشاشة القديمة') + '</button>' : '') + '</div>' : '') + '</div>' +
   '<div class="or-f">' + (pick ? '<button type="button" class="mc' + (rec ? ' on' : '') + '" data-or="mic" aria-label="' + L('Voce', 'صوت') + '">🎤</button><input inputmode="numeric" autocomplete="off" data-nomic placeholder="' + L('es. 2015', 'مثلاً 2015') + '" aria-label="' + L('Scrivi l’ora', 'اكتب الساعة') + '"><button type="button" class="ok" data-or="ok"' + (st || sl !== 'Prima possibile' ? '' : ' disabled') + '>' + (st ? '✓ ' + hm(st) + (day !== now0 ? ' <small>' + new Date(day).toLocaleDateString('it-IT', {weekday: 'short', day: 'numeric', month: 'short'}) + '</small>' : '') : (sl !== 'Prima possibile' ? L('Tieni ', 'سيبها ') + sl : L('Scegli', 'اختار'))) + '</button>' : '<button type="button" class="ok" data-or="x">' + L('Chiudi', 'اقفل') + '</button>') + '<button type="button" class="mc" data-or="more" aria-label="⚙️">⚙️</button></div></div>';
  sh.querySelector('.or-b').scrollTop = y;
 }
 function setSched(){ var c = id('orderIsScheduled'), d = id('orderScheduledDate'), fut = day !== d0(Date.now()); if(d) d.value = fut ? ymd(day) : ''; if(c) c.checked = fut; [c, d].forEach(function(x){ if(x) x.dispatchEvent(new Event('change', {bubbles: true})); }); }
 function use(t){ var d = new Date(t), h = id('deliveryHour'), m = id('deliveryMinute'), mm = pad(d.getMinutes()); if(!h || !m) return; setSched(); h.value = pad(d.getHours()); try{ onTimeHourChange(); }catch(e){} if(![].some.call(m.options, function(o){ return o.value === mm; })){ var o = D.createElement('option'); o.value = mm; o.textContent = ':' + mm; m.appendChild(o); } m.value = mm; done(); }
 function done(){ try{ refreshTimeBtn(); }catch(e){} ['deliveryHour', 'deliveryMinute'].forEach(function(i){ var e = id(i); if(e) e.dispatchEvent(new Event('change', {bubbles: true})); }); buzz([12, 40, 12]); close(); try{ bpCartX.paint(); }catch(e){} }
 function parse(x){ x = String(x || '').trim(); var m, h, n; if((m = /^(\d{1,2})[:.,h ](\d{1,2})$/.exec(x))){ h = +m[1]; n = +m[2]; } else if(/^\d{3,4}$/.test(x)){ h = +x.slice(0, -2); n = +x.slice(-2); } else if(/^\d{1,2}$/.test(x)){ h = +x; n = 0; } else return null; if(h >= 1 && h <= 10) h += 12; return n > 59 || h < 11 || h > 23 ? null : day + h * 36e5 + n * 6e4; }
 function goTo(t){ cur = {t: Math.floor(t / SL) * SL, fine: t}; paint(); var e = sh.querySelector('.or-dt'); if(e) e.scrollIntoView({block: 'center', behavior: 'smooth'}); }
 function mic(){
  if(rec){ try{ rec.stop(); }catch(e){} return; } var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if(!SR) return; var r = new SR(); r.lang = typeof bpVoiceLang === 'function' ? bpVoiceLang() : 'it-IT'; r.maxAlternatives = 4;
  r.onresult = function(e){ var a = e.results[0], i, t, s; for(i = 0; i < a.length; i++){ s = a[i].transcript; if(/subito|adesso|حالا|دلوقتي/i.test(s)){ rec = null; act('asap'); return; } t = parseSpokenTimeSlot(s) || parseSpokenTimeSlot((/^ar/.test(r.lang) ? 'الساعة ' : 'alle ') + s); if(/^\d/.test(t || '')){ rec = null; goTo(day + (+t.slice(0, 2)) * 36e5 + (+t.slice(3)) * 6e4); buzz(15); return; } } }; r.onend = r.onerror = function(){ rec = null; paint(); }; try{ r.start(); rec = r; buzz(12); }catch(e){} paint();
 }
 function act(a, v){
  if(a === 'x') close(); else if(a === 'asap'){ if(!pick){ return; } setSched(); O().setAsap(); done(); } else if(a === 'use'){ if(pick) use(Number(v)); else goTo(Number(v)); }
  else if(a === 'c'){ v = Number(v); buzz(8); if(cur && cur.t === v){ if(pick) use(cur.fine || v); else { cur = null; paint(); } } else { cur = {t: v}; paint(); } } else if(a === 'fine'){ cur.fine = Number(v); buzz(8); paint(); }
  else if(a === 'd'){ day = Number(v); cur = null; buzz(8); paint(); sh.querySelector('.or-b').scrollTop = 0; } else if(a === 'ok'){ if(cur) use(cur.fine || cur.t); else close(); } else if(a === 'mic') mic();
  else if(a === 'more'){ more = !more; paint(); var m = sh.querySelector('.or-mo'); if(m) m.scrollIntoView({block: 'center', behavior: 'smooth'}); } else if(a === 'cap'){ Z().ls('bp_pz_cap', String(Math.max(1, Math.min(99, O().cap() + Number(v))))); paint(); } else if(a === 'old'){ ls('bp_or_old', '1'); close(); openTimePicker(); }
 }
 function open(p){
  if(sh || !O() || !Z()) return; pick = p !== false; var n = d0(Date.now()), sd = pick ? O().selDay() : n, s = pick ? O().selTime() : ''; day = sd >= n ? sd : n; cur = null; more = false; if(/^\d\d:\d\d$/.test(s)){ var t = day + (+s.slice(0, 2)) * 36e5 + (+s.slice(3)) * 6e4; if(t > Date.now()) cur = {t: Math.floor(t / SL) * SL, fine: t}; }
  sh = D.createElement('div'); sh.id = 'bpOr'; sh.className = 'no-print'; sh.setAttribute('data-noar', '1'); D.body.appendChild(sh); D.documentElement.classList.add('bp-or-on'); paint(); requestAnimationFrame(function(){ if(sh) sh.classList.add('in'); }); buzz(6); if(cur) setTimeout(function(){ var e = sh && sh.querySelector('.or-c.on'); if(e) e.scrollIntoView({block: 'center'}); }, 30);
  sh.addEventListener('click', function(e){ if(e.target === sh){ close(); return; } var b = e.target.closest('[data-or]'); if(b){ e.stopPropagation(); act(b.getAttribute('data-or'), b.getAttribute('data-v')); } });
  sh.addEventListener('change', function(e){ if(e.target.type === 'date' && e.target.value){ var x = e.target.value.split('-'); day = Math.max(n, new Date(+x[0], x[1] - 1, +x[2]).getTime()); cur = null; paint(); } });
  sh.addEventListener('input', function(e){ if(e.target.type === 'date') return; var t = parse(e.target.value), k = sh.querySelector('.ok'); if(t && /^\D*\d{3,4}\D*$|[:., ]/.test(e.target.value)){ cur = {t: Math.floor(t / SL) * SL, fine: t}; k.disabled = false; k.textContent = '✓ ' + hm(t); } });
  sh.addEventListener('keydown', function(e){ if(e.key === 'Enter' && e.target.type !== 'date'){ var t = parse(e.target.value); if(t) use(t); } });
  tick = setInterval(function(){ if(!sh || D.hidden || rec || /INPUT/.test((D.activeElement || {}).tagName) && sh.contains(D.activeElement)) return; paint(); }, 15000);
 }
 function close(){ if(!sh) return; clearInterval(tick); if(rec) try{ rec.abort(); }catch(e){} rec = null; var s = sh; sh = null; s.classList.remove('in'); D.documentElement.classList.remove('bp-or-on'); setTimeout(function(){ s.remove(); }, 190); }
 window.__bpBack && window.__bpBack.push(function(){ if(!sh) return false; close(); try{ history.pushState({rd: 1}, ''); }catch(e){} return true; });
 function want(){ return ls('bp_or_old') !== '1'; }
 function wrap(){ var o = window.openTimePicker; if(typeof o !== 'function' || o.__or) return; var w = function(){ if(want() && O() && Z()){ open(true); return; } var r = o.apply(this, arguments); try{ var h = id('pkRoot'), b = id('bpOrNew'); if(h && !b){ b = D.createElement('button'); b.type = 'button'; b.id = 'bpOrNew'; b.textContent = '✨ ' + L('Torna alla schermata nuova', 'ارجع للشاشة الجديدة'); b.onclick = function(){ ls('bp_or_old', '0'); b.remove(); pkClose(); open(true); }; var t = id('pkTop'); t.parentNode.insertBefore(b, t); } }catch(e){} return r; }; w.__or = 1; window.openTimePicker = w; try{ openTimePicker = w; }catch(e){} }
 wrap(); setTimeout(wrap, 1500); setInterval(function(){ var b = id('bpOrNew'), r = id('pkRoot'); if(b && r && !r.classList.contains('pk-tm')) b.remove(); }, 1500);
 window.bpOrari = {open: open, close: close, want: want};
})();
