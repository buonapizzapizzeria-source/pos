/* ===== b38.438 · «⏲️ الفرن»: مؤقت للعيش والخضار المشوي =====
   دوسة تبدأ العد (5 دقايق افتراضي، بيفتكر آخر وقت لكل صنف). لما يخلص: شاشة حمرا + سرينة + هزّ + صوت، وما يسكتش غير بـ«✓ طلّعته».
   بيرن حتى مع عدم الإزعاج (__bpRaw)، والسرينة بتتجدول في الصوت نفسه من الأول عشان ما تتأخرش لو المتصفح هدّى التايمرات. */
(function(){
 'use strict';
 if(window.bpForno) return;
 var D = document, KEY = 'bp_ft_run', KD = 'bp_ft_def', T = [], pan = null, al = null, ac = null, sch = {}, tick = 0, vt = 0, wake = null, said = 0;
 var P = [['pane', '🥖', 'Pane', 'العيش'], ['mel', '🍆', 'Melanzane', 'الميلانساني'], ['zuc', '🥒', 'Zucchine', 'الزوكيني'], ['pep', '🫑', 'Peperoni', 'البيبروني'], ['ver', '🥘', 'Verdure miste', 'الخضار'], ['alt', '🔥', 'Altro', 'حاجة تانية']];
 function L(a, b){ return window.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
 function js(k, d){ try{ return JSON.parse(localStorage.getItem(k) || '') || d; }catch(e){ return d; } } function sv(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
 function mute(){ return !!(window.bpDnd && bpDnd.ex && !bpDnd.ex('forno')); } /* b38.487: شالها من الاستثناءات */
 function vib(p){ if(mute() && p) return; try{ ((window.__bpRaw || {}).vibrate || navigator.vibrate.bind(navigator))(p); }catch(e){} }
 function def(k){ return Number(js(KD, {})[k]) || 5; } function inf(k){ return P.filter(function(p){ return p[0] === k; })[0] || P[5]; }
 function mmss(ms){ var s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
 function name(t){ return t.nm || L(inf(t.k)[2], inf(t.k)[3]); }

 /* ---------- صوت ---------- */
 function ctx(){ try{ if(!ac){ ac = new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(); g.gain.value = .0004; o.frequency.value = 40; o.connect(g); out(g); o.start(); } if(ac.state !== 'running') ac.resume(); }catch(e){} return ac; }
 function out(n){ var R = window.__bpRaw; if(R && R.out && !mute()) R.out(n, ac); else n.connect(ac.destination); }
 function siren(at, sec){ var c = ctx(); if(!c) return null; var g = c.createGain(), k = c.createDynamicsCompressor(), t0 = c.currentTime + Math.max(.02, at), N = []; k.threshold.value = -10; k.ratio.value = 12; g.connect(k); out(k); g.gain.value = 1; [0, 1].forEach(function(v){ var o = c.createOscillator(), e = c.createGain(); o.type = v ? 'square' : 'sawtooth'; for(var i = 0; i < sec; i += .5){ o.frequency.setValueAtTime((v ? 1 : 1.5) * (i % 1 ? 1320 : 1980), t0 + i); e.gain.setValueAtTime(.0001, t0 + i); e.gain.linearRampToValueAtTime(.55, t0 + i + .02); e.gain.setValueAtTime(.55, t0 + i + .36); e.gain.linearRampToValueAtTime(.0001, t0 + i + .44); } o.connect(e); e.connect(g); o.start(t0); o.stop(t0 + sec); N.push(o); }); return {stop: function(){ try{ g.gain.value = 0; }catch(e){} N.forEach(function(o){ try{ o.stop(); }catch(e){} }); }}; }
 function plan(t){ unplan(t.id); if(t.end > Date.now()) sch[t.id] = siren((t.end - Date.now()) / 1000, 90); } function unplan(i){ if(sch[i]) sch[i].stop(); delete sch[i]; }
 function speak(t){ if(mute()) return; try{ var ar = false; try{ ar = bpLettura.cfg.lang === 'ar'; }catch(e){} var i = inf(t.k), u = new SpeechSynthesisUtterance(ar ? 'طلّع ' + (t.nm || i[3]) + ' من الفرن! بسرعة!' : 'Attenzione! Togli ' + (t.nm || i[2]) + ' dal forno!'); u.lang = ar ? 'ar-EG' : 'it-IT'; u.volume = 1; speechSynthesis.cancel(); ((window.__bpRaw || {}).speak || speechSynthesis.speak.bind(speechSynthesis))(u); }catch(e){} }

 /* ---------- شغل ---------- */
 function app(){ if(window.bpApp && bpApp.v >= 103) bpApp.send({t: 'oven', lang: L('it', 'ar'), list: T.map(function(t){ return {id: t.id, end: t.end, name: name(t), icon: inf(t.k)[1]}; })}); } /* b38.455: l'app suona anche con lo schermo bloccato */
 window.__bpOven = function(ev){ var c = 0; ev.forEach(function(e){ var t = T.filter(function(x){ return x.id === e.id; })[0]; if(!t) return; c = 1; if(!e.end){ unplan(t.id); T = T.filter(function(x){ return x !== t; }); } else { t.end = e.end; t.rung = 0; plan(t); } }); if(c){ T.sort(function(a, b){ return a.end - b.end; }); vib(0); try{ speechSynthesis.cancel(); }catch(e){} keep(); ring(); } else app(); };
 function keep(){ sv(KEY, T); app(); lock(); loop(); strip(); draw(); }
 function start(k, nm, sec){ var m = sec ? sec / 60 : def(k), t = {id: Date.now() + '' + Math.floor(Math.random() * 99), k: k, nm: nm || '', min: m, end: Date.now() + m * 6e4}; T.push(t); T.sort(function(a, b){ return a.end - b.end; }); vib(20); ctx(); plan(t); try{ if(window.Notification && Notification.permission === 'default') Notification.requestPermission(); }catch(e){} keep(); }
 function mod(i, m){ var t = T.filter(function(x){ return x.id === i; })[0]; if(!t) return; t.end = Math.max(Date.now() + 5000, Math.max(t.end, Date.now()) + m * 6e4); t.rung = 0; T.sort(function(a, b){ return a.end - b.end; }); plan(t); vib(10); keep(); ring(); }
 function done(i){ unplan(i); T = T.filter(function(x){ return x.id !== i; }); vib(0); vib(15); try{ speechSynthesis.cancel(); }catch(e){} keep(); ring(); }
 function lock(){ if(T.length && !wake && !D.hidden) try{ navigator.wakeLock.request('screen').then(function(w){ wake = w; w.addEventListener('release', function(){ wake = null; }); if(!T.length) w.release(); }).catch(function(){}); }catch(e){} else if(!T.length && wake){ try{ wake.release(); }catch(e){} wake = null; } }
 D.addEventListener('visibilitychange', function(){ if(!D.hidden){ lock(); step(); } });
 function loop(){ if(T.length && !tick) tick = setInterval(step, 500); else if(!T.length && tick){ clearInterval(tick); tick = 0; } }
 function step(){
  var now = Date.now(), r = false; T.forEach(function(t){ if(t.end <= now && !t.rung){ t.rung = now; r = true; note(t); } }); if(r){ sv(KEY, T); ring(); }
  if(al){ if(now - vt > 1900){ vt = now; vib([500, 120, 500, 120, 500]); } if(now - said > 6500){ said = now; speak(T[0]); } T.forEach(function(t){ if(t.rung && !(sch[t.id] && now - t.end < 88000)){ unplan(t.id); sch[t.id] = siren(0, 90); t.end = now; } }); var n = al.querySelector('.ft-late'); if(n) n.textContent = '+' + mmss(now - T[0].rung); }
  [].forEach.call(D.querySelectorAll('[data-tftt]'), function(e){ var t = T.filter(function(x){ return x.id === e.getAttribute('data-tftt'); })[0]; if(!t) return; var x = mmss(t.end - now); if(e.textContent !== x) e.textContent = x; var p = e.closest('.ft-r,.ft-s'); if(p){ p.style.setProperty('--p', Math.max(0, Math.min(1, (t.end - now) / (t.min * 6e4)))); p.classList.toggle('hot', t.end - now < 45000); } });
 }
 function note(t){ try{ if(D.hidden && window.Notification && Notification.permission === 'granted' && navigator.serviceWorker) navigator.serviceWorker.ready.then(function(r){ r.showNotification('🔥 ' + L('Togli dal forno: ', 'طلّع من الفرن: ') + name(t), {tag: 'bpforno', renotify: true, requireInteraction: true, vibrate: [600, 150, 600, 150, 600, 150, 900]}); }); }catch(e){} }
 function ring(){
  var a = T.filter(function(t){ return t.rung; }); if(!a.length){ if(al){ al.remove(); al = null; vib(0); } return; } if(!al){ al = D.createElement('div'); al.id = 'bpFtAl'; al.className = 'no-print'; al.setAttribute('data-noar', '1'); D.body.appendChild(al); al.addEventListener('click', onClick); said = 0; vt = 0; }
  al.dir = L('ltr', 'rtl'); al.innerHTML = '<div><i>' + inf(a[0].k)[1] + '</i><h2>' + L('Togli dal forno!', 'طلّعه من الفرن!') + '</h2><b>' + E(name(a[0])) + '</b><span class="ft-late"></span>' + (a.length > 1 ? '<small>+ ' + a.slice(1).map(function(t){ return E(name(t)); }).join(', ') + '</small>' : '') + '<button type="button" class="ok" data-tfo="ok" data-i="' + a[0].id + '">✓ ' + L('L’ho tolto', 'طلّعته') + '</button><p><button type="button" data-tfo="mod" data-i="' + a[0].id + '" data-v="1">+1 ' + L('min', 'دقيقة') + '</button><button type="button" data-tfo="mod" data-i="' + a[0].id + '" data-v="2">+2 ' + L('min', 'دقايق') + '</button></p></div>'; step();
 }
 function strip(){ var s = D.querySelector('#bpBk .bk-tm'); if(!s) return; var h = T.map(function(t){ return '<button type="button" class="ft-s" data-tfo="open"><i>' + inf(t.k)[1] + '</i><b data-tftt="' + t.id + '"></b><span>' + E(name(t)) + '</span></button>'; }).join(''); if(s.__h !== h || (h && !s.innerHTML)){ s.__h = h; s.innerHTML = h; } step0(); }
 function step0(){ if(T.length) step(); }
 function draw(){
  if(!pan) return; pan.dir = L('ltr', 'rtl'); pan.innerHTML = '<div class="ft-b"><div class="ft-h"><b>⏲️ ' + L('In forno', 'في الفرن') + '</b><button type="button" data-tfo="x">✕</button></div>' + T.map(function(t){ return '<div class="ft-r"><i>' + inf(t.k)[1] + '</i><span><small>' + E(name(t)) + '</small><b data-tftt="' + t.id + '"></b></span><button type="button" data-tfo="mod" data-i="' + t.id + '" data-v="-1">−1</button><button type="button" data-tfo="mod" data-i="' + t.id + '" data-v="1">+1</button><button type="button" class="ok" data-tfo="ok" data-i="' + t.id + '">✓</button></div>'; }).join('') +
   '<h4>' + L('Cosa metti in forno?', 'هتدخّل إيه؟') + '</h4><div class="ft-g">' + P.map(function(p){ return '<div class="ft-p"><button type="button" class="go" data-tfo="go" data-v="' + p[0] + '"><i>' + p[1] + '</i><b>' + L(p[2], p[3]) + '</b><em>▶ ' + def(p[0]) + '′</em></button><p><button type="button" data-tfo="def" data-i="' + p[0] + '" data-v="-1">−</button><u>' + def(p[0]) + ' ' + L('min', 'د') + '</u><button type="button" data-tfo="def" data-i="' + p[0] + '" data-v="1">+</button></p></div>'; }).join('') + '</div><button type="button" class="ft-t" data-tfo="test">🔔 ' + L('Prova la sirena', 'جرّب المنبه') + '</button></div>'; step0();
 }
 function onClick(e){
  if(e.target === pan){ close(); return; } var b = e.target.closest('[data-tfo]'); if(!b) return; e.stopPropagation(); var a = b.getAttribute('data-tfo'), i = b.getAttribute('data-i'), v = b.getAttribute('data-v');
  if(a === 'x') close(); else if(a === 'go'){ var nm = ''; if(v === 'alt'){ nm = prompt(L('Cosa c’è in forno?', 'إيه اللي في الفرن؟'), ''); if(nm === null) return; } start(v, String(nm || '').trim().slice(0, 30)); } else if(a === 'def'){ var d = js(KD, {}); d[i] = Math.max(1, Math.min(60, def(i) + Number(v))); sv(KD, d); vib(8); draw(); } else if(a === 'mod') mod(i, Number(v)); else if(a === 'ok') done(i); else if(a === 'test'){ var s = siren(0, 2); vib([400, 100, 400]); } else if(a === 'open') open();
 }
 function open(){ if(pan) return; ctx(); pan = D.createElement('div'); pan.id = 'bpFt'; pan.className = 'no-print'; pan.setAttribute('data-noar', '1'); D.body.appendChild(pan); pan.addEventListener('click', onClick); draw(); } function close(){ if(pan) pan.remove(); pan = null; }
 D.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('.ft-s')) open(); });
 window.__bpBack && window.__bpBack.push(function(){ if(!pan) return false; close(); try{ history.pushState({rd: 1}, ''); }catch(e){} return true; });
 T = js(KEY, []).filter(function(t){ return t && t.end && Date.now() - t.end < 36e5; }); if(T.length){ loop(); D.addEventListener('pointerdown', function f(){ D.removeEventListener('pointerdown', f, true); ctx(); T.forEach(function(t){ if(!t.rung) plan(t); }); }, true); setTimeout(ring, 1500); }
 if(window.bpApp && bpApp.v >= 103) bpApp.send({t: 'ovenev'});
 window.bpForno = {open: open, close: close, start: start, strip: strip, count: function(){ return T.length; }, list: function(){ return T; }};
})();
