/* ===== b38.552 · 🎙️ «بصوتك»: نداء الفرن بصوت صاحب المحل =====
   25 كلمة بيتسجّلوا مرة واحدة من جوه البرنامج، وبيتركّبوا مع أسماء المنيو الطلياني (sounds/forno): «بيتسايولو! طلّع اتنين Margherita و Diavola من الفرن».
   التخزين: صف prt_voce (كل كلمة ملف صغير base64)، وكل أجهزة المطبخ بتاخده لوحدها. لو كلمة ناقصة: الصوت العادي زي الأول.
   compose(t) بتتنادى من 403، وclip('my:…') من 488. */
(function(){
 'use strict';
 var W = window, D = document, KEY = 'prt_voce', LS = 'bp_voce_mia', X = {w: {}, on: 1, t: 0}, BF = {}, at = 0, wq = Promise.resolve(); if(W.bpVoceMia) return;
 var WD = [['piz', 'بيتسايولو!', 'Pizzaiolo!', 1], ['keb', 'كبابّارو!', 'Kebabbaro!', 1], ['talla', 'طلّع', 'Tira fuori', 1], ['elhaq', 'الحق', 'Corri', 1], ['shuf', 'شوف', 'Guarda', 1], ['forn', 'من الفرن!', 'dal forno', 1], ['zeit', 'من الزيت!', 'dall’olio', 1], ['time', 'الوقت خلص!', 'tempo finito', 1], ['w', 'و', 'e', 1],
  ['n2', 'اتنين', 'due', 1], ['n3', 'تلاتة', 'tre', 1], ['n4', 'أربعة', 'quattro', 1], ['n5', 'خمسة', 'cinque', 1], ['n6', 'ستة', 'sei', 1], ['n7', 'سبعة', 'sette', 0], ['n8', 'تمانية', 'otto', 0], ['n9', 'تسعة', 'nove', 0], ['n10', 'عشرة', 'dieci', 0],
  ['patatine', 'البطاطس', 'le patatine', 0], ['panino', 'البانينو', 'il panino', 0], ['piadina', 'البيادينا', 'la piadina', 0], ['pizza', 'البيتزا', 'la pizza', 0], ['calzone', 'الكالسوني', 'il calzone', 0], ['ord', 'أوردر جديد!', 'Nuovo ordine!', 0], ['brava', 'تسلم إيدك!', 'Bravo!', 0]];
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
 function mgr(){ return W.BP_ROLE === 'manager'; }
 try{ X = Object.assign(X, JSON.parse(localStorage.getItem(LS) || '{}')); }catch(e){}
 function keep(){ try{ localStorage.setItem(LS, JSON.stringify(X)); }catch(e){} }
 function db(){ return typeof sb !== 'undefined' && sb && navigator.onLine !== false; }
 async function pull(){ if(!db() || Date.now() - at < 60000) return; at = Date.now(); try{ var h = await sb.from('bp36_data').select('updated_at').eq('key', KEY).maybeSingle(), u = h.data && h.data.updated_at; if(h.error || !u || u === X.u) return; var r = await sb.from('bp36_data').select('data,updated_at').eq('key', KEY).maybeSingle(); if(r.error || !r.data) return; var d = r.data.data || {}; X = {w: d.w || {}, on: d.on == null ? 1 : d.on, f: d.f || 0, o: d.o == null ? 1 : d.o, u: r.data.updated_at}; BF = {}; keep(); }catch(e){} }
 function push(fn){ return wq = wq.then(async function(){ if(!db()) throw new Error('offline'); var r = await sb.from('bp36_data').select('data').eq('key', KEY).maybeSingle(); if(r.error) throw r.error; var d = (r.data && r.data.data) || {}; d.w = d.w || {}; fn(d); var u = new Date().toISOString(); r = await sb.from('bp36_data').upsert({key: KEY, data: d, updated_at: u}); if(r.error) throw r.error; X = {w: d.w, on: d.on == null ? 1 : d.on, f: d.f || 0, o: d.o == null ? 1 : d.o, u: ''}; keep(); return true; }).catch(function(e){ console.warn('[voce mia]', e && e.message || e); return false; }); }
 function has(k){ return !!(X.w && X.w[k]); }
 function full(){ return WD.every(function(w){ return !w[3] || has(w[0]); }); }
 /* b38.555: f = إجباري على كل الأجهزة (المدير). من غيره الجهاز يقدر يقفله (bp_voce_dev) */
 function force(){ return !!X.on && !!X.f && full(); } function on(){ return !!X.on && full() && (!!X.f || localStorage.getItem('bp_voce_dev') !== '0'); }
 function order(sp){ if(!on() || X.o === 0 || !has('ord') || !(sp || X.f)) return 0; play(['my:ord']); return 1500; }
 function ab(k){ var b = atob(X.w[k].d), u = new Uint8Array(b.length); for(var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; }
 /* فك الملف + قص السكوت من أوله وآخره عشان الكلام يلزق في بعضه */
 async function buf(k, ac){
  if(BF[k]) return BF[k]; var b = await new Promise(function(ok, no){ var p = ac.decodeAudioData(ab(k), ok, no); if(p && p.catch) p.catch(no); }), d = b.getChannelData(0), n = d.length, w = Math.floor(b.sampleRate * .01), mx = 0, i, j, e = []; for(i = 0; i + w <= n; i += w){ var s = 0; for(j = 0; j < w; j++) s += d[i + j] * d[i + j]; s = Math.sqrt(s / w); e.push(s); mx = Math.max(mx, s); }
  var th = Math.max(.006, mx * .09), a = e.findIndex(function(x){ return x > th; }), z = e.length - 1; while(z > a && e[z] <= th) z--; if(a < 0){ a = 0; z = e.length - 1; } a = Math.max(0, a - 3); z = Math.min(e.length - 1, z + 6); var len = Math.max(w, (z - a + 1) * w), o = ac.createBuffer(1, len, b.sampleRate), q = o.getChannelData(0); for(i = 0; i < len; i++) q[i] = d[a * w + i] || 0; var f = Math.min(len >> 2, Math.floor(b.sampleRate * .008)); for(i = 0; i < f; i++){ q[i] *= i / f; q[len - 1 - i] *= i / f; } return BF[k] = o;
 }
 /* جملة التايمر من الكلمات المسجّلة. بترجّع null لو أي حاجة ناقصة */
 function own(n){ n = String(n || '').toLowerCase(); return /patatin/.test(n) && has('patatine') ? 'patatine' : /^panino( kebab)?$/.test(n) && has('panino') ? 'panino' : /^piadina( kebab)?$/.test(n) && has('piadina') ? 'piadina' : /^pizza$/.test(n) && has('pizza') ? 'pizza' : /^calzone$/.test(n) && has('calzone') ? 'calzone' : ''; }
 function compose(o){ /* {who: 'p'|'k'|'', g: 'fri'|'keb'|…, ls: [[اسم, عدد]…]} */
  if(!on() || !W.bpSuono || !o.ls.length) return null; var c = [], ok = true; if(o.who === 'p') c.push('my:piz'); else if(o.who === 'k') c.push('my:keb'); c.push(o.g === 'keb' ? 'my:shuf' : o.who ? 'my:talla' : 'my:elhaq');
  o.ls.forEach(function(x, i){ if(i && i === o.ls.length - 1) c.push('my:w'); if(x[1] > 1){ if(!has('n' + x[1])) ok = false; c.push('my:n' + x[1]); } var m = own(x[0]); if(m) c.push('my:' + m); else if(bpSuono.has(x[0])) c.push(bpSuono.slug(x[0])); else ok = false; }); c.push(o.g === 'fri' ? 'my:zeit' : o.g === 'keb' ? 'my:time' : 'my:forn'); return ok ? c : null;
 }

 /* ---------- شاشة التسجيل: كلمة كلمة ---------- */
 var box = null, ix = 0, st = '', rec = null, strm = null, an = null, raf = 0, last = null, msg = '';
 function need(){ return WD.findIndex(function(w){ return !has(w[0]); }); }
 function ac(){ return bpForno.ctx(); }
 async function play(l){ var c = ac(); bpSuono.use(c); bpSuono.stop(); try{ await bpSuono.prep([{c: l, it: ''}], c); bpSuono.talk([{c: l, it: ''}], c); }catch(e){} }
 function draw(){
  if(!box) return; var w = WD[ix], n = WD.filter(function(x){ return has(x[0]); }).length, req = WD.filter(function(x){ return x[3] && !has(x[0]); }).length; box.dir = L('ltr', 'rtl');
  box.innerHTML = '<div class="dm-h"><button type="button" data-vm="x" aria-label="✕">✕</button><div><i style="transform:scaleX(' + n / WD.length + ')"></i></div><button type="button" data-vm="t" aria-label="' + L('Ascolta una frase', 'اسمع جملة') + '"' + (req ? ' disabled' : '') + '>🔊</button></div>' +
   '<div class="dm-b"><p>' + L('Di’ questa parola', 'قول الكلمة دي') + ' <bdi>' + (ix + 1) + '/' + WD.length + '</bdi></p><h2 dir="rtl">' + E(w[1]) + '</h2><small dir="ltr">' + E(w[2]) + (w[3] ? '' : ' · ' + L('facoltativa', 'اختيارية')) + '</small><button type="button" class="vm-r ' + st + '" data-vm="r" aria-label="' + L('Registra', 'سجّل') + '"><i></i>' + (st === 'go' ? L('Parla…', 'اتكلم…') : has(w[0]) ? L('Rifai', 'سجّلها تاني') : L('Registra', 'سجّل')) + '</button>' + (has(w[0]) && st !== 'go' ? '<button type="button" class="vm-p" data-vm="p">▶ ' + L('Riascolta', 'اسمعها') + '</button>' : '') + '<p class="vm-m">' + (msg || (req ? L('Mancano ' + req + ' parole', 'فاضل ' + req + ' كلمة عشان يشتغل') : '✅ ' + (X.on ? L('Pronta: tutti i dispositivi di cucina chiamano con la tua voce', 'جاهز: كل أجهزة المطبخ بتنادي بصوتك') : L('Pronta ma spenta', 'جاهز بس مقفول')))) + '</p></div>' +
   '<div class="vm-l">' + WD.map(function(x, i){ return '<button type="button" data-vm="g" data-v="' + i + '" class="' + (i === ix ? 'on' : '') + (has(x[0]) ? ' ok' : '') + '">' + (has(x[0]) ? '✓ ' : '') + E(x[1].replace('!', '')) + '</button>'; }).join('') + '</div>' +
   '<div class="dm-f"><button type="button" data-vm="o">' + (X.on ? '🔊 ' + L('Accesa ovunque', 'شغال على الكل') : '🔇 ' + L('Spenta ovunque', 'مقفول على الكل')) + '</button><button type="button" class="ok" data-vm="n">' + (ix < WD.length - 1 ? L('Avanti', 'اللي بعدها') : L('Finito', 'خلصت')) + '</button></div>';
  var a = box.querySelector('.vm-l .on'); if(a) a.scrollIntoView({block: 'nearest', inline: 'center'});
 }
 function shut(){ cancelAnimationFrame(raf); if(rec && rec.state !== 'inactive') try{ rec.stop(); }catch(e){} }
 /* بيقف لوحده لما تسكت (0.6 ث)، أو بعد 3.5 ث */
 async function start(){
  if(st === 'go') return shut(); msg = ''; try{ bpSuono.stop(); strm = strm && strm.active ? strm : await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: false, noiseSuppression: true, autoGainControl: true}}); }catch(e){ msg = '⚠️ ' + L('Microfono non disponibile', 'المايك مش متاح'); return draw(); }
  var k = WD[ix][0], mt = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].filter(function(m){ try{ return MediaRecorder.isTypeSupported(m); }catch(e){ return false; } })[0], ch = [], c = ac(), src = c.createMediaStreamSource(strm); an = c.createAnalyser(); an.fftSize = 1024; src.connect(an); try{ rec = new MediaRecorder(strm, mt ? {mimeType: mt, audioBitsPerSecond: 32000} : {}); }catch(e){ msg = '⚠️ ' + L('Registrazione non supportata', 'التسجيل مش مدعوم هنا'); return draw(); }
  rec.ondataavailable = function(e){ if(e.data && e.data.size) ch.push(e.data); }; var t0 = Date.now(), v = 0, vo = 0, f = new Float32Array(1024), pk = 0;
  rec.onstop = async function(){ cancelAnimationFrame(raf); try{ src.disconnect(); }catch(e){} st = ''; rec = null; if(!box) return; if(vo < 4 || pk < .012){ msg = '🤔 ' + L('Non ho sentito: più vicino e più forte', 'ما سمعتش: قرّب وعلّي صوتك'); return draw(); } var b = new Blob(ch, {type: mt || 'audio/webm'}); if(b.size > 60000){ msg = '⚠️ ' + L('Troppo lunga: di’ solo la parola', 'طويلة: قول الكلمة بس'); return draw(); }
   var d = await new Promise(function(ok){ var r = new FileReader(); r.onload = function(){ ok(String(r.result).split(',')[1]); }; r.readAsDataURL(b); }); X.w = X.w || {}; X.w[k] = {d: d, m: mt || ''}; delete BF[k]; bpSuono.forget && bpSuono.forget('my:' + k); keep(); try{ navigator.vibrate && navigator.vibrate([14, 40, 22]); }catch(e){} draw(); await play(['my:' + k]); push(function(o){ o.w[k] = {d: d, m: mt || ''}; if(o.on == null) o.on = 1; }).then(function(ok){ if(!ok && box){ msg = '📶 ' + L('Salvata qui, non online: rifalla con la rete', 'اتحفظت هنا بس: عيدها لما النت يرجع'); draw(); } });
   if(ix < WD.length - 1) setTimeout(function(){ if(box && !st && WD[ix][0] === k){ ix++; draw(); } }, 1500); };
  st = 'go'; draw(); rec.start(); (function lp(){ if(!rec || rec.state === 'inactive') return; an.getFloatTimeDomainData(f); var s = 0; for(var i = 0; i < f.length; i++) s += f[i] * f[i]; s = Math.sqrt(s / f.length); pk = Math.max(pk, s); var r = box && box.querySelector('.vm-r'); if(r) r.style.setProperty('--v', Math.min(1, s * 8).toFixed(2)); if(s > Math.max(.015, pk * .18)){ v = Date.now(); vo++; } if((v && vo > 3 && Date.now() - v > 600) || Date.now() - t0 > 3500) return shut(); raf = requestAnimationFrame(lp); })();
 }
 function demo(){ return compose({who: 'p', g: 'for', ls: [['Margherita', 2], ['Diavola', 1]]}); }
 function open(){ if(box || !mgr()) return; pull(); var n = need(); ix = n < 0 ? 0 : n; st = ''; msg = ''; bpSuono.idx(); box = D.createElement('div'); box.id = 'bpDmd'; box.className = 'no-print vm'; box.setAttribute('data-noar', '1'); D.body.appendChild(box);
  box.addEventListener('click', function(e){ e.stopPropagation(); var b = e.target.closest('[data-vm]'); if(!b) return; var a = b.getAttribute('data-vm'); if(a === 'x') close(); else if(a === 'r') start(); else if(a === 'p') play(['my:' + WD[ix][0]]); else if(a === 'g'){ shut(); ix = +b.getAttribute('data-v'); msg = ''; draw(); } else if(a === 'n'){ if(ix < WD.length - 1){ ix++; msg = ''; draw(); } else close(); } else if(a === 'o'){ var v = X.on ? 0 : 1; X.on = v; keep(); push(function(o){ o.on = v; }); draw(); } else if(a === 't'){ var d = demo(); if(d) play(d); } }); draw(); }
 function close(){ shut(); if(strm) strm.getTracks().forEach(function(t){ t.stop(); }); strm = null; if(box) box.remove(); box = null; st = ''; }
 W.__bpBack && W.__bpBack.push(function(){ if(!box) return false; close(); return true; });
 setInterval(function(){ if(!D.hidden && /^(manager|cashier|kitchen|pizzaiolo)$/.test(W.BP_ROLE || '')) pull(); }, 120000); setTimeout(function(){ if(/^(manager|cashier|kitchen|pizzaiolo)$/.test(W.BP_ROLE || '')) pull(); }, 15000);
 function btn(){ var u = D.getElementById('userBar'); if(!u || D.getElementById('bpVmBtn') || !mgr()) return; var b = D.createElement('button'); b.type = 'button'; b.id = 'bpVmBtn'; b.className = 'secondary'; b.setAttribute('data-noar', '1'); b.textContent = '🎙️ ' + L('La mia voce', 'النداء بصوتي'); b.onclick = function(){ W.bpVoceCfg ? bpVoceCfg.open() : open(); }; u.appendChild(b); } setInterval(btn, 2000);
 W.bpVoceMia = {force: force, full: full, order: order, demo: function(){ var d = compose({who: 'p', g: 'for', ls: [['Margherita', 2], ['Diavola', 1]]}); if(d) play(d); else try{ ssToast(L('Spenta o incompleta', 'مقفول أو ناقص كلمات'), true); }catch(e){} }, cfg: function(){ return {on: X.on ? 1 : 0, f: X.f ? 1 : 0, o: X.o === 0 ? 0 : 1}; }, save: function(p){ return push(function(d){ Object.assign(d, p); }); }, open: open, compose: compose, buf: buf, has: has, on: on, words: WD, pull: function(){ at = 0; return pull(); }, need: need};
})();
