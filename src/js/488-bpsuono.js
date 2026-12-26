/* ===== b38.536 · صوت التايمر: كلام أعلى من الجرس، نغمات، ومضخم =====
   الجرس كله بيعدّي من مفتاح واحد (bus) بيوطى وقت الكلام. الكلام: ملفات طلياني جاهزة (sounds/forno، بصوت Piper paola CC0) أو الصوت المصري الأونلاين (bpVoce)، وبيعدّوا على مضخم.
   لو الجملة مالهاش ملف أو النت واقع: صوت الجهاز بأعلى درجة، والجرس يوطى له برضه (المتصفح ما بيسمحش بتضخيم صوت الجهاز).
   الإعدادات على الجهاز ده بس (bp_snd): v الكلام، b الجرس، x المضخم 1..3، t النغمة لكل قسم، s: 'app' أو 'dev'. */
(function(){
 'use strict';
 if(window.bpSuono) return;
 var KEY = 'bp_snd', C = {v: 100, b: 75, x: 2, t: {}, s: 'app'}, ac = null, bus = null, vin = null, vg = null, pre = null, BUF = {}, TB = {}, IDX = null, idxP = null, AZ = {}, bad = 0, act = [], tok = 0, dt = 0;
 try{ var c0 = JSON.parse(localStorage.getItem(KEY) || 'null'); if(c0) C = Object.assign(C, c0, {t: c0.t || {}}); }catch(e){}
 function save(){ try{ localStorage.setItem(KEY, JSON.stringify(C)); }catch(e){} }
 function lv(n){ n = Math.max(0, Math.min(100, Number(n) || 0)) / 100; return n * n; }
 function raw(n){ var R = window.__bpRaw, m = !!(window.bpDnd && bpDnd.ex && !bpDnd.ex('forno')); if(R && R.out && !m) R.out(n, ac); else n.connect(ac.destination); }
 /* bus الجرس، ومضخم الكلام: كبس ثم رفع ثم حد ناعم (tanh) عشان يعلى من غير تكسير */
 function use(c){ if(!c || (ac === c && bus)) return; ac = c; bus = c.createGain(); bus.gain.value = lv(C.b); raw(bus);
  vin = c.createDynamicsCompressor(); vin.threshold.value = -28; vin.knee.value = 8; vin.ratio.value = 10; vin.attack.value = .003; vin.release.value = .12; pre = c.createGain(); pre.gain.value = boost(); var w = c.createWaveShaper(), k = new Float32Array(2049); for(var i = 0; i < 2049; i++) k[i] = Math.tanh(1.15 * (i / 1024 - 1)) / Math.tanh(1.15); w.curve = k; w.oversample = '2x'; vg = c.createGain(); vg.gain.value = lv(C.v) * .82; vin.connect(pre); pre.connect(w); w.connect(vg); raw(vg); }
 function boost(){ return [1, 1, 2.2, 4][C.x] || 2.2; }
 function duck(on, sec){ if(!ac || !bus) return; var g = bus.gain, t = ac.currentTime; clearTimeout(dt); g.cancelScheduledValues(t); g.setTargetAtTime(on ? Math.min(lv(C.b), .035) : lv(C.b), t, on ? .03 : .12); if(on) dt = setTimeout(function(){ duck(false); }, (sec || 6) * 1000); }

 /* ---------- النغمات: ثانيتين بيتعادوا ---------- */
 var TN = [['sir', '🚨', 'Sirena', 'سرينة'], ['cam', '🔔', 'Campana', 'جرس'], ['din', '🛎️', 'Din don', 'دينج دونج'], ['ban', '🍽️', 'Banco', 'جرس المطبخ'], ['dig', '⏰', 'Sveglia', 'منبه'], ['tel', '☎️', 'Telefono', 'تليفون'], ['mar', '🎵', 'Melodia', 'لحن'], ['cla', '📢', 'Clacson', 'كلاكس']];
 function mk(n){ var sr = ac.sampleRate, N = sr * 2, b = ac.createBuffer(1, N, sr), d = b.getChannelData(0), P = 2 * Math.PI, i;
  function add(at, len, fn){ var a = Math.floor(at * sr), m = Math.min(N - a, Math.floor(len * sr)); for(var j = 0; j < m; j++){ var t = j / sr, e = Math.min(1, t / .004, (len - t) / .02); d[a + j] += fn(t) * Math.max(0, e); } }
  function sq(f, t){ return Math.sin(P * f * t) + .45 * Math.sin(P * 3 * f * t) + .22 * Math.sin(P * 5 * f * t); } function bell(f, dc){ return function(t){ return (Math.sin(P * f * t) + .6 * Math.sin(P * 2.01 * f * t) + .45 * Math.sin(P * 2.76 * f * t) + .25 * Math.sin(P * 5.4 * f * t)) * Math.exp(-t * dc); }; }
  if(n === 'cam'){ add(0, 1, bell(880, 3)); add(1, 1, bell(880, 3)); } else if(n === 'din'){ add(0, .7, bell(1318, 4)); add(.55, 1.1, bell(1047, 3)); } else if(n === 'ban'){ [0, .22, .44, 1, 1.22, 1.44].forEach(function(t){ add(t, .5, bell(2090, 9)); }); }
  else if(n === 'dig'){ [0, .13, .26, .39, 1, 1.13, 1.26, 1.39].forEach(function(t){ add(t, .085, function(x){ return sq(2048, x); }); }); } else if(n === 'tel'){ [0, 1].forEach(function(t){ add(t, .72, function(x){ return Math.floor(x * 24) % 2 ? sq(1180, x) : sq(1480, x); }); }); }
  else if(n === 'mar'){ [1047, 1319, 1568, 2093, 1568, 2093].forEach(function(f, j){ add(j * .16, .5, bell(f, 7)); add(1.05 + j * .13, .3, bell(f, 9)); }); } else if(n === 'cla'){ [0, .42, 1.1].forEach(function(t, j){ add(t, j === 2 ? .7 : .3, function(x){ return sq(415, x) + sq(523, x); }); }); }
  else for(i = 0; i < 4; i++) add(i * .5, .44, (function(f){ return function(t){ return sq(f, t) + .5 * sq(f * 1.5, t); }; })(i % 2 ? 1320 : 1980));
  var s = 0, m = 0; for(i = 0; i < N; i++){ s += d[i] * d[i]; m = Math.max(m, Math.abs(d[i])); } var g = Math.min(.3 / Math.sqrt(s / N), 2.2 / m); for(i = 0; i < N; i++) d[i] = Math.tanh(d[i] * g) * .95; return b; }
 function toneOf(g){ return C.t[g] || C.t.all || 'sir'; }
 function bellAt(c, at, sec, g, name){ use(c); var n = name || toneOf(g); if(!TB[n + ac.sampleRate]) TB[n + ac.sampleRate] = mk(n); var s = c.createBufferSource(), v = c.createGain(), t0 = c.currentTime + Math.max(.02, at); s.buffer = TB[n + ac.sampleRate]; s.loop = true; s.connect(v); v.connect(bus); s.start(t0); s.stop(t0 + sec); return {stop: function(){ try{ v.gain.value = 0; s.stop(); v.disconnect(); }catch(e){} }}; }

 /* ---------- الكلام ---------- */
 function norm(b){ var d = b.getChannelData(0), s = 0, n = 0; for(var i = 0; i < d.length; i += 3) if(Math.abs(d[i]) > .01){ s += d[i] * d[i]; n++; } b.__g = n ? Math.min(6, .24 / Math.sqrt(s / n)) : 1; return b; }
 function dec(ab){ return new Promise(function(ok, no){ var p = ac.decodeAudioData(ab, ok, no); if(p && p.catch) p.catch(no); }).then(norm); }
 function idx(){ return idxP || (idxP = fetch('sounds/forno/index.json').then(function(r){ if(!r.ok) throw 1; return r.json(); }).then(function(l){ IDX = {}; l.forEach(function(k){ IDX[k] = 1; }); }).catch(function(){ idxP = null; })); }
 function clip(k){ if(/^my:/.test(k) && !BUF[k]) BUF[k] = bpVoceMia.buf(k.slice(3), ac).then(norm).then(function(b){ BUF[k] = {b: b}; return b; }).catch(function(e){ delete BUF[k]; throw e; }); /* b38.552: كلمة بصوت صاحب المحل */ if(!BUF[k]) BUF[k] = fetch('sounds/forno/' + k + '.mp3').then(function(r){ if(!r.ok) throw new Error(k + ' ' + r.status); return r.arrayBuffer(); }).then(dec).then(function(b){ BUF[k] = {b: b}; return b; }).catch(function(e){ delete BUF[k]; throw e; }); return BUF[k].b ? Promise.resolve(BUF[k].b) : BUF[k]; }
 function slug(n){ return String(n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
 function has(n){ return !!(IDX && IDX[slug(n)]); }
 function az(u){ var k = JSON.stringify(u.ar); if(AZ[k]) return AZ[k].b ? Promise.resolve(AZ[k].b) : AZ[k]; if(!window.bpVoce || !bpVoce.get || Date.now() - bad < 6e5) return Promise.reject(new Error('no')); var c = (window.bpLettura && bpLettura.cfg) || {}; AZ[k] = bpVoce.get(JSON.stringify({segs: u.ar.map(function(x){ return {l: x[0], t: x[1]}; }), voice: c.voce, rate: 1})).then(function(b){ return b.arrayBuffer(); }).then(dec).then(function(b){ AZ[k] = {b: b}; return b; }).catch(function(e){ delete AZ[k]; bad = Date.now(); console.warn('[suono] ar', e && e.message || e); throw e; }); return AZ[k]; }
 /* وحدة كلام: {ar: [[لغة، نص]…] أو null، it: نص، c: [ملفات]} */
 function ready(u){ if(C.s !== 'app') return null; if(u.ar){ var a = AZ[JSON.stringify(u.ar)]; return a && a.b ? [a.b] : null; } if(!u.c || !IDX) return null; var o = []; for(var i = 0; i < u.c.length; i++){ var x = BUF[u.c[i]]; if(!x || !x.b) return null; o.push(x.b); } return o; }
 function prep(l, c){ use(c); if(!ac || C.s !== 'app') return Promise.resolve(); return idx().then(function(){ return Promise.all(l.map(function(u){ return u.ar ? az(u) : u.c && u.c.every(function(k){ return /^my:/.test(k) || (IDX && IDX[k]); }) ? Promise.all(u.c.map(clip)) : 0; }).map(function(p){ return Promise.resolve(p).catch(function(){}); })); }); }
 function stop(){ tok++; act.forEach(function(s){ try{ s.stop(); }catch(e){} }); act = []; try{ speechSynthesis.cancel(); }catch(e){} duck(false); }
 function dev(l, my){ var a = []; l.forEach(function(u){ (u.ar || u.ar2 || [['it', u.it]]).forEach(function(x){ a.push(x); }); }); if(!a.length) return; try{ var S = (window.__bpRaw || {}).speak || speechSynthesis.speak.bind(speechSynthesis), n = 0, len = a.reduce(function(s, x){ return s + x[1].length; }, 0); duck(true, 2.5 + len * .11); a.forEach(function(x){ var u = new SpeechSynthesisUtterance(x[1]); u.lang = x[0] === 'ar' ? 'ar-EG' : 'it-IT'; u.volume = Math.max(.05, C.v / 100); u.onend = u.onerror = function(){ if(++n >= a.length && my === tok) duck(false); }; S(u); }); }catch(e){ duck(false); } }
 /* بيرجّع مدة الكلام بالثواني لو طالع من ملفات، أو 0 لو صوت الجهاز */
 function talk(l, c){ use(c); stop(); if(!l.length || !C.v) return 0; var my = tok, r = l.map(ready); if(!ac || r.some(function(x){ return !x; })){ if(ac) prep(l, ac); dev(l, my); return 0; } var t = ac.currentTime + .06; r.forEach(function(p, j){ if(j) t += .18; p.forEach(function(b){ var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = b.__g; s.connect(g); g.connect(vin); s.start(t); act.push(s); t += b.duration + .015; }); }); var d = t - ac.currentTime; duck(true, d + .1); return d; }
 function set(k, v){ if(k === 'tone'){ if(v[0] === 'all') C.t = {}; C.t[v[0]] = v[1]; } else C[k] = v; save(); if(ac){ if(k === 'b') bus.gain.setTargetAtTime(lv(C.b), ac.currentTime, .03); if(k === 'v') vg.gain.setTargetAtTime(lv(C.v) * .82, ac.currentTime, .03); if(k === 'x') pre.gain.setTargetAtTime(boost(), ac.currentTime, .03); } }
 window.bpSuono = {cfg: C, set: set, tones: TN, toneOf: toneOf, bell: bellAt, talk: talk, prep: prep, forget: function(k){ delete BUF[k]; }, stop: stop, has: has, slug: slug, idx: idx, use: use, bus: function(c){ use(c); return bus; }, az: function(){ return {bad: bad, n: Object.keys(AZ).length}; }, dbg: function(){ return {bus: bus && bus.gain.value, buf: Object.keys(BUF).filter(function(k){ return BUF[k].b; })}; }};
 if(C.s === 'app') setTimeout(function(){ if(/^(manager|cashier|kitchen|pizzaiolo)$/.test(window.BP_ROLE || '')) idx(); }, 12000);
})();
