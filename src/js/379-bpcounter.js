/* ===== b38.313 · «وضع الزبون» (🎧) =====
   زر صغير باهت (للمدير بس). ضغطة = يبدأ تسجيل الحوار عند الكاونتر، ضغطة تانية = يقفل ويبعت التسجيل لدالة call-draft (x-counter:1)،
   فيطلع الأوردر كمسودة في «مسودات المكالمات» (تأكيد بالسحب الأخضر). ما بيلمسش المايك الصوتي ولا السلة. الصوت بيتسجّل في «لوج الصوت». */
(function(){
 'use strict';
 if(window.__bpCounter) return; window.__bpCounter = 1;
 var MAXS = 300, rec = null, chunks = [], stream = null, t0 = 0, tick = null, btn = null, lastBlob = null, busy = false;
 function W(e){ try{ bpWarn(e); }catch(x){ try{ console.warn('[bp counter]', e); }catch(y){} } }
 function toast(m, bad){ try{ ssToast(m, bad); }catch(e){ try{ bpFlash(m, bad); }catch(x){} } }
 function role(){ try{ return document.body.getAttribute('data-role') || (typeof BP_ROLE !== 'undefined' ? BP_ROLE : ''); }catch(e){ return ''; } }
 function isMgr(){ var r = role(); return r === 'manager' || r === 'cashier'; }
 function gkey(){ try{ var k = (localStorage.getItem('bp_gemini_key') || '').trim(); return k.length > 20 && k !== 'proxy' ? k : ''; }catch(e){ return ''; } }
 var lastSig = '', seen = false;
 function paint(){
  if(!btn) return;
  var r0 = role(), on = !!rec, show = isMgr() || on || !!lastBlob || busy || (!r0 && seen); if(show && r0) seen = true; /* b38.432: ما يختفيش أبداً وسط الشغل */
  var s = on ? Math.floor((Date.now() - t0) / 1000) : 0;
  var html = busy ? '⏳' : (on ? '<b>' + Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2) + '</b>' : (lastBlob ? '↻' : '🎧'));
  var cls = 'no-print' + (on ? ' on' : '') + (busy ? ' busy' : ''), sig = (show ? 1 : 0) + '|' + cls + '|' + html;
  if(sig === lastSig && btn.isConnected && btn.style.display === (show ? 'flex' : 'none')) return; lastSig = sig; if(!btn.isConnected) document.body.appendChild(btn);
  btn.style.display = show ? 'flex' : 'none'; btn.className = cls; btn.innerHTML = html;
  btn.title = on ? 'Ferma e crea la bozza · اقفل واعمل مسودة' : 'Registra il banco · سجّل الحوار';
 }
 function wavFrom(ab){
  var ch = ab.getChannelData(0), n = ch.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), i;
  function ws(o, t){ for(var k = 0; k < t.length; k++) v.setUint8(o + k, t.charCodeAt(k)); }
  ws(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); ws(8, 'WAVE'); ws(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); ws(36, 'data'); v.setUint32(40, n * 2, true);
  for(i = 0; i < n; i++){ var x = Math.max(-1, Math.min(1, ch[i])); v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true); }
  return new Blob([buf], {type: 'audio/wav'});
 }
 async function toWav(blob){
  var AC = window.AudioContext || window.webkitAudioContext, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  var ctx = new AC(), raw = await blob.arrayBuffer(), dec = await new Promise(function(ok, no){ var p = ctx.decodeAudioData(raw, ok, no); if(p && p.then) p.then(ok, no); });
  try{ ctx.close(); }catch(e){}
  var off = new OAC(1, Math.max(1, Math.ceil(dec.duration * 16000)), 16000), src = off.createBufferSource(); src.buffer = dec; src.connect(off.destination); src.start(0);
  var out = await new Promise(function(ok){ var p = off.startRendering(); if(p && p.then) p.then(ok); else off.oncomplete = function(e){ ok(e.renderedBuffer); }; });
  return {blob: wavFrom(out), dur: dec.duration};
 }
 /* ===== b38.461 · التحليل وانت بتسجّل =====
    الصوت بيتجمع PCM 16k على طول (من غير تحويل في الآخر). مع كل سكتة بيتبعت اللي اتقال لحد دلوقتي لجيميناي، والأصناف بتظهر قدامك.
    لما تقفل: لو مفيش كلام جديد بعد آخر تحليل النتيجة جاهزة فورًا، غير كده تحليل أخير بموديلين مع بعض والأسرع يكسب.
    التسجيل بيترفع في الخلفية للسجل زي الأول. رجوع للقديم: localStorage.bp_ctr_live='0' */
 var FAST = ['gemini-3.5-flash', 'gemini-flash-latest', 'gemini-flash-lite-latest'], LV = null, hand = null;
 function liveOn(){ try{ return localStorage.getItem('bp_ctr_live') !== '0'; }catch(e){ return true; } }
 function L(a, b){ return window.bpL ? bpL(a, b) : b; }
 function esc(x){ return String(x == null ? '' : x).replace(/[&<>"']/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
 var SCH = {type: 'OBJECT', properties: {is_order: {type: 'BOOLEAN'}, transcript: {type: 'STRING'}, customer: {type: 'STRING'}, phone: {type: 'STRING'}, table: {type: 'INTEGER'}, address: {type: 'STRING'}, type: {type: 'STRING'}, time: {type: 'STRING'}, payment: {type: 'STRING'}, notes: {type: 'STRING'}, items: {type: 'ARRAY', items: {type: 'OBJECT', properties: {name: {type: 'STRING'}, qty: {type: 'INTEGER'}, size: {type: 'STRING'}, removed: {type: 'ARRAY', items: {type: 'STRING'}}, added: {type: 'ARRAY', items: {type: 'STRING'}}, note: {type: 'STRING'}, gusti: {type: 'ARRAY', items: {type: 'OBJECT', properties: {name: {type: 'STRING'}, removed: {type: 'ARRAY', items: {type: 'STRING'}}, added: {type: 'ARRAY', items: {type: 'STRING'}}}, required: ['name']}}}, required: ['name', 'qty']}}, uncertain: {type: 'ARRAY', items: {type: 'STRING'}}, confidence: {type: 'NUMBER'}}, required: ['is_order', 'transcript', 'items', 'confidence']};
 /* b38.548: نفس القواعد، بس على الكلام المكتوب لايف بدل الصوت: مفيش رفع تسجيل، والرد من غير ما يعيد كتابة الكلام */
 var SCT = null; function schT(){ if(!SCT){ SCT = JSON.parse(JSON.stringify(SCH)); delete SCT.properties.transcript; SCT.required = ['is_order', 'items', 'confidence']; } return SCT; }
 function promptT(part){ return prompt0(part).replace('Ascolta la conversazione', 'Leggi la TRASCRIZIONE AUTOMATICA della conversazione').replace(/1\) "transcript" = [^\n]*/, '1) La trascrizione puo\' avere parole sentite male: correggile con i nomi del menu piu\' simili. Non e\' indicato chi parla.').replace(/ Se non si sente parlato[^\n]*/, '') + '\n\nTRASCRIZIONE:\n'; }
 function prompt0(part){
  var m = []; try{ m = getActiveMenu() || []; }catch(e){} if(!m.length) try{ m = allMenu || []; }catch(e){}
  return 'Sei l\'assistente di una pizzeria italiana (pizza, kebab, panini, piadine, fritti, bibite). Ascolta la conversazione AL BANCONE tra operatore e cliente (piu\' voci, rumore, accenti stranieri) e ricava l\'ordine FINALE. Usa SOLO nomi del menu quando possibile.\nMENU: ' + m.slice(0, 400).map(function(x){ return x.name + ' [' + (x.category || '') + ']'; }).join('; ') +
   '\n\nREGOLE:\n1) "transcript" = quello che si sente, completo.\n2) Elenca OGNI articolo ordinato, senza saltarne nessuno. Lo stesso articolo ripetuto = UNA riga con la quantita\' giusta. Se l\'operatore ripete per conferma NON contare due volte.\n3) Aggiunte ("con", "piu\'") in "added", cose tolte ("senza", "no", risposte a "completo?" o "cipolla, piccante?") in "removed" dell\'articolo giusto, anche se dette dopo. Extra che e\' anche un prodotto (pizza con patatine) = "added". Salsa o piccante "a parte" (anche "senza piccante, con il piccante a parte") = in "added" scrivi "Salsa piccante a parte" (o "Salsa bianca a parte", "Salse a parte"), NON in "removed" e NON e\' un dubbio. Pizza + "bianca" ("margherita bianca", "bianca margherita", "diavola bianca") = QUELLA pizza con "removed": ["Pomodoro"], NON la pizza "Bianca" del menu; solo "una bianca" da sola e\' la pizza Bianca.\n4) Ripensamenti e correzioni: vale l\'ultima versione. Totale detto che non torna = "uncertain".\n5) "type": "mangio qui", "al tavolo", "dentro" = Tavolo (numero in "table" se detto); "da portare via", "asporto" o niente = Asporto; consegna a domicilio = Consegna con address, customer, phone. "time" = HH:MM finale solo se detto.\n6) "size" = SOLO la parola Normale, Maxi o Baby. Impasto "senza glutine" o "integrale" = in "added" scrivi "Senza glutine" o "Integrale" (allergia: mai dimenticarlo); "una pizza maxi senza glutine, margherita" = una Margherita Maxi senza glutine. Pizza meta\' e meta\' (o piu\' gusti) = UN solo articolo con name "Pizza metà metà" e "gusti" = un elemento per ogni gusto, ognuno con i suoi "removed" e "added". Prosciutto e funghi = UNA pizza. Non inventare: ogni dubbio va in "uncertain" (frase breve).\n7) "phone" SOLO cifre dette chiaramente, altrimenti vuoto. "payment" = Contanti o Carta SOLO se dice come paga adesso.\n8) Frase breve come "vorrei una coca" = ordine valido. is_order=false solo se non c\'e\' nessun articolo. Se non si sente parlato, "transcript" vuoto e items vuoto.\n9) "confidence" 0-1: 0.9 o piu\' solo se tutto e\' chiaro.' + (part ? '\n10) La conversazione e\' ANCORA IN CORSO: riporta quello che c\'e\' finora.' : '');
 }
 function b64(blob){ return new Promise(function(ok, no){ var f = new FileReader(); f.onload = function(){ ok(String(f.result).split(',')[1]); }; f.onerror = no; f.readAsDataURL(blob); }); }
 async function ask(model, audio, part, sig){
  var tx = audio && audio.tx;
  var direct = role() === 'cashier' ? gkey() : '', body = {contents: [{parts: tx ? [{text: promptT(part) + tx}] : [{text: prompt0(part)}, {inline_data: {mime_type: 'audio/wav', data: audio}}]}], generationConfig: {responseMimeType: 'application/json', responseSchema: tx ? schT() : SCH, temperature: .1, thinkingConfig: {thinkingLevel: 'low'}}}, r, t;
  for(var k = 0; k < 2; k++){
   if(direct) r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {method: 'POST', signal: sig, headers: {'Content-Type': 'application/json', 'x-goog-api-key': direct}, body: JSON.stringify(body)});
   else { var ss = await sb.auth.getSession(), tk = ss && ss.data && ss.data.session && ss.data.session.access_token; if(!tk) throw new Error('no session'); r = await fetch(String(sb.supabaseUrl).replace(/\/$/, '') + '/functions/v1/gemini-proxy', {method: 'POST', signal: sig, headers: {'Content-Type': 'application/json', apikey: sb.supabaseKey, Authorization: 'Bearer ' + tk}, body: JSON.stringify({model: model, body: body})}); }
   t = await r.text(); if(!k && r.status === 400 && /thinking/i.test(t)){ delete body.generationConfig.thinkingConfig; continue; } break;
  }
  if(!r.ok) throw new Error(r.status + ' ' + t.slice(0, 120));
  var x = ((((JSON.parse(t).candidates || [])[0] || {}).content || {}).parts || []).map(function(p){ return p.text || ''; }).join(''); x = JSON.parse(x); if(tx) x.transcript = tx; var raw = JSON.stringify(x.items || []).slice(0, 3000); x = clean(x); x.__raw = raw; return x;
 }
 function clean(o){
  if(window.bpAliasFix) bpAliasFix(o); if(window.bpAParte) bpAParte(o, o.transcript); if(window.bpBiancaFix) bpBiancaFix(o, o.transcript); if(window.bpImpFix) bpImpFix(o, o.transcript);
  var a = [], u = (o.uncertain || []).filter(function(x){ return String(x || '').trim(); }), c = Math.max(0, Math.min(1, Number(o.confidence) || 0));
  (o.items || []).forEach(function(i){ var n = String(i && i.name || '').trim(); if(!n) return; var q = Math.max(1, Math.min(50, Math.round(Number(i.qty) || 1))), k = JSON.stringify([n.toLowerCase(), i.size || 'Normale', (i.removed || []).slice().sort(), (i.added || []).slice().sort(), i.note || '', i.gusti || 0]), e = a.filter(function(y){ return y.k === k; })[0]; if(e) e.v.qty += q; else a.push({k: k, v: Object.assign({}, i, {name: n, qty: q})}); });
  o.items = a.map(function(y){ return y.v; }); if(String(o.transcript || '').replace(/[^A-Za-zÀ-ÿ\u0600-\u06ff]/g, '').length < 3){ o.transcript = ''; o.items = []; } o.is_order = o.items.length > 0;
  if(!o.items.length) c = Math.min(c, .3); if(u.length) c = Math.min(c, u.length > 2 ? .5 : .7); if(o.type === 'Consegna' && !String(o.address || '').trim()){ c = Math.min(c, .6); u.push(L('manca l’indirizzo', 'العنوان ناقص')); } o.uncertain = u; o.confidence = c; return o;
 }
 /* الأول اللي يرد صح يكسب: موديلين مع بعض، والتالت بعد ثانية ونص أو أول ما واحد يفشل */
 function race(audio, part, n){
  return new Promise(function(ok, no){ var i = 0, run = 0, done = 0, ac = window.AbortController ? new AbortController() : null, tm = 0, er = [];
   function go(){ if(done || i >= FAST.length) return; var m = FAST[i++]; run++; ask(m, audio, part, ac && ac.signal).then(function(o){ if(done) return; done = 1; clearTimeout(tm); if(ac) ac.abort(); o.__m = m; ok(o); }, function(e){ run--; if(done) return; er.push(m + ' ' + (e && e.message)); if(i < FAST.length) go(); else if(!run){ done = 1; no(new Error(er.join(' | '))); } }); }
   go(); if(n > 1) go(); if(!part) tm = setTimeout(go, 1500); setTimeout(function(){ if(!done){ done = 1; if(ac) ac.abort(); no(new Error('timeout')); } }, part ? 9000 : 14000); });
 }
 function wav16(P, n){ var o = new Float32Array(n), k = 0; for(var i = 0; i < P.length && k < n; i++){ o.set(P[i].length > n - k ? P[i].subarray(0, n - k) : P[i], k); k += P[i].length; } return wavFrom({getChannelData: function(){ return o; }}); }
 async function tap(){
  var AC = window.AudioContext || window.webkitAudioContext; if(!AC || !window.AudioWorkletNode) return null; var cx; try{ cx = new AC({sampleRate: 16000}); }catch(e){ cx = new AC(); }
  var u = URL.createObjectURL(new Blob(["registerProcessor('bpc',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0}process(i){var c=i[0]&&i[0][0];if(c)for(var k=0;k<c.length;k++){this.b[this.n++]=c[k];if(this.n===2048){this.port.postMessage(this.b.slice(0));this.n=0}}return true}})"], {type: 'text/javascript'}));
  try{ await cx.audioWorklet.addModule(u); }finally{ URL.revokeObjectURL(u); } if(cx.state === 'suspended') try{ await cx.resume(); }catch(e){}
  var z = {cx: cx, P: [], n: 0, floor: .01, voice: 0, vAt: 0, lastV: 0, sent: 0, sentV: 0, res: null, resV: -1, fly: null, calls: 0, lvl: 0, rate: cx.sampleRate / 16000, pos: 0, prev: 0}, s = cx.createMediaStreamSource(stream), w = new AudioWorkletNode(cx, 'bpc', {numberOfOutputs: 0});
  w.port.onmessage = function(e){ var a = e.data; if(z.rate > 1.01){ var m = Math.floor(a.length / z.rate), d = new Float32Array(m); for(var i = 0; i < m; i++){ var f = Math.floor(i * z.rate), g = Math.max(f + 1, Math.floor((i + 1) * z.rate)), q = 0; for(var j = f; j < g; j++) q += a[j]; d[i] = q / (g - f); } a = d; } hear(z, a); };
  if(window.bpLiveMic && bpLiveMic.feed && bpLiveMic.on() && bpLiveMic.can()) z.fd = bpLiveMic.feed(function(t, i){ z.said = [t, i]; z.txtV = z.voice; said(); ghost(z); if(z === LV) snapT(z); }); /* b38.546: الكلام مكتوب قدامك وهو بيتقال */
  s.connect(w); z.stop = function(){ try{ s.disconnect(); w.port.onmessage = null; cx.close(); }catch(e){} }; return z;
 }
 function hear(z, a){
  var q = 0, i; for(i = 0; i < a.length; i++) q += a[i] * a[i]; q = Math.sqrt(q / a.length); z.P.push(a); z.n += a.length; if(z.fd) z.fd.push(a); z.lvl = z.lvl * .6 + Math.min(1, q * 9) * .4; if(card) card.style.setProperty('--v', z.lvl.toFixed(2));
  z.floor = q < z.floor ? z.floor * .8 + q * .2 : Math.min(.05, z.floor * 1.004 + 1e-6); var ms = a.length / 16;
  if(q > Math.max(.006, z.floor * 2.6)){ z.voice += ms; z.lastV = z.n; }
  var quiet = (z.n - z.lastV) / 16, nu = z.voice - z.sentV; if(txtOk(z)){ if(quiet > 350) snapT(z); return; } if(!z.fly && z.calls < 14 && ((nu > 700 && quiet > 750) || (nu > 5000 && z.n - z.sent > 16000 * 9))) snap(z);
 }
 /* ---------- b38.548 · السرعة: اللي بيتبعت كلام مكتوب مش صوت ----------
    لو اللايف وقع، أو فيه كلام اتقال وما اتكتبش (أكتر من 2.5 ث)، بنرجع للصوت زي الأول. رجوع يدوي: localStorage.bp_ctr_txt='0' */
 function nt(t){ return String(t || '').toLowerCase().replace(/[^a-z0-9à-ù\u0600-\u06ff]+/g, ' ').trim(); }
 function txtOk(z){ var on = true; try{ on = localStorage.getItem('bp_ctr_txt') !== '0'; }catch(e){} return !!(on && z.fd && z.fd.ok() && nt(z.fd.text()).length > 3 && z.voice - (z.txtV || 0) < 2500); }
 function snapT(z){
  if(z.fly || z.end || !txtOk(z) || z.calls >= 24 || Date.now() - (z.tAt || 0) < 600) return; var raw = z.fd.text(), t = nt(raw), quiet = (z.n - z.lastV) / 16; if(t === z.flyT || t === z.resT || (z.fd.open() && quiet < 350)) return;
  var v = z.voice; z.tAt = Date.now(); z.calls++; z.flyT = t; z.flyV = v; z.sent = z.n; z.sentV = v;
  z.fly = race({tx: raw}, true, 1).then(function(o){ z.res = o; z.resT = t; z.resV = v; z.mark = raw.length; show(); ghost(z); return o; }).catch(function(e){ z.err = String(e && e.message); z.flyT = ''; return null; }).then(function(o){ z.fly = null; if(z === LV) snapT(z); return o; });
 }
 /* الأصناف باهتة من أول ما تتقال، قبل رد الذكاء (نفس قارئ الميكروفون، من غير ما يلمس السلة) */
 function ghost(z){
  if(z.gt) return; z.gt = setTimeout(function(){ z.gt = 0; var g = card && card.querySelector('.g'); if(!g || z !== LV || !z.fd || !window.bpLive) return; var t = z.fd.text().slice(z.mark || 0).replace(/^\S*\s/, function(m){ return z.mark ? '' : m; }), has = {}, h = ''; ((z.res || {}).items || []).forEach(function(i){ has[nt(i.name)] = 1; });
   try{ bpLive.parse(t).forEach(function(x){ if(!has[nt(x.n)]) h += '<span><b>' + x.q + '</b> <bdi>' + esc(x.n) + '</bdi>' + (x.s ? ' ' + esc(x.s) : '') + (x.m.length ? ' <em>' + esc(x.m.join(' ')) + '</em>' : '') + '</span>'; }); }catch(e){} if(g.__h !== h){ g.__h = h; g.innerHTML = h; count(); } }, 120);
 }
 /* آخر كلمة: نقفل الجملة عند جوجل، ولو آخر تحليل مغطي كل الكلام النتيجة جاهزة فورًا */
 async function endT(z){
  z.fd.flush(); var T0 = Date.now(); while(z.fd.open() && z.fd.ok() && Date.now() - T0 < 700) await new Promise(function(r){ setTimeout(r, 40); });
  var raw = z.fd.text(), t = nt(raw); if(t === z.resT) return z.res; if(z.fly && z.flyT === t){ var o = await z.fly; if(o) return o; }
  return new Promise(function(ok, no){ var d = 0, bad = 0, tm = setTimeout(au, 3000), on = 0; function win(x){ if(!d){ d = 1; clearTimeout(tm); ok(x); } } function er(e){ if(++bad > 1 && !d){ d = 1; no(e); } } function au(){ if(on || d) return; on = 1; b64(wav16(z.P, z.n)).then(function(b){ return race(b, false, 2); }).then(win, er); } race({tx: raw}, false, 2).then(win, function(e){ clearTimeout(tm); er(e); au(); }); });
 }
 function snap(z){
  var n = z.n, v = z.voice; z.sent = n; z.sentV = v; z.calls++; z.flyV = v;
  z.fly = b64(wav16(z.P, n)).then(function(b){ return race(b, true, 1); }).then(function(o){ if(v > z.resV){ z.res = o; z.resV = v; show(); } return o; }).catch(function(e){ z.err = String(e && e.message); return null; }).then(function(o){ z.fly = null; return o; });
 }
 /* كارت صغير وقت التسجيل: مستوى الصوت + اللي اتفهم لحد دلوقتي */
 var card = null, big = false; /* b38.548 (طلب أحمد): بيبدأ مقفول ومركون جنب الزرار، والشاشة كلها فاضية للشغل */
 function pos(){ var o = null; try{ o = JSON.parse(localStorage.getItem('bp_ctr_pos') || 'null'); }catch(e){} return o && typeof o.y === 'number' ? o : {r: innerWidth >= 700 ? 1 : 0, y: .42}; }
 function dock(o){ if(!card || big) return; o = o || pos(); card.classList.toggle('rt', !!o.r); card.style.top = Math.round(Math.max(60, Math.min(innerHeight - 140, o.y * innerHeight))) + 'px'; card.style.left = o.r ? 'auto' : '0'; card.style.right = o.r ? '0' : 'auto'; }
 /* لسان رفيع على الحافة: دوسة تفتحه، وسحبة تنقله لأي مكان على الجنبين (بيتحفظ على الجهاز) */
 function drag(b){ var s = null; b.onpointerdown = function(e){ s = {x: e.clientX, y: e.clientY, t: card.getBoundingClientRect().top, m: 0}; try{ b.setPointerCapture(e.pointerId); }catch(x){} }; b.onpointermove = function(e){ if(!s) return; if(!s.m && Math.abs(e.clientX - s.x) + Math.abs(e.clientY - s.y) < 9) return; s.m = 1; s.o = {r: e.clientX > innerWidth / 2 ? 1 : 0, y: (s.t + e.clientY - s.y) / innerHeight}; dock(s.o); }; b.onpointerup = b.onpointercancel = function(e){ var q = s; s = null; if(!q) return; if(q.m){ q.o.y = Math.max(0, Math.min(1, q.o.y)); try{ localStorage.setItem('bp_ctr_pos', JSON.stringify(q.o)); }catch(x){} dock(); } else if(e.type === 'pointerup') setTimeout(function(){ size(true); }, 0); }; b.onclick = function(e){ if(e.detail === 0) size(true); }; }
 function size(b){ big = b; if(!card) return; card.classList.toggle('mn', !b); if(b) card.style.top = card.style.left = card.style.right = ''; else dock(); }
 function count(){ var e = card && card.querySelector('.n'); if(!e) return; var n = 0; [].forEach.call(card.querySelectorAll('.l>span>b,.g>span>b'), function(x){ n += parseInt(x.textContent, 10) || 0; }); if(e.textContent !== String(n)) e.textContent = n; }
 function show(end){
  if(!LV && !end){ if(card){ card.remove(); card = null; } return; }
  if(!card){ card = document.createElement('div'); card.id = 'bpCtrL'; card.className = 'no-print'; card.setAttribute('data-noar', '1'); card.innerHTML = '<button type="button" class="pl" aria-label="' + L('Mostra cosa sento', 'ورّيني اللي اتسمع') + '"><i></i><span class="n">0</span></button><div class="h"><i></i><b></b><button type="button" class="mi" aria-label="' + L('Riduci', 'صغّر') + '"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg></button><button type="button" class="ok">' + '✓ ' + L('Fine', 'خلاص') + '</button></div><div class="sd"></div><div class="l"></div><div class="g"></div>'; card.querySelector('.ok').onclick = function(){ stop(); }; drag(card.querySelector('.pl')); card.querySelector('.mi').onclick = function(){ size(false); }; document.body.appendChild(card); size(big); }
  card.dir = L('ltr', 'rtl'); var o = LV && LV.res, it = o && o.items || [], b = card.querySelector('b'), t = end || (it.length ? L('Sto scrivendo l’ordine…', 'بكتب الأوردر معاك…') : L('Ti ascolto…', 'سامعك…')); if(b.textContent !== t) b.textContent = t; card.classList.toggle('w', !!end);
  var h = it.map(function(i){ return '<span><b>' + i.qty + '</b> <bdi>' + esc(i.name) + '</bdi>' + (/maxi/i.test(i.size || '') ? ' Maxi' : '') + (i.removed || []).map(function(x){ return ' <em class="r">− ' + esc(x) + '</em>'; }).join('') + (i.added || []).map(function(x){ return ' <em>+ ' + esc(x) + '</em>'; }).join('') + '</span>'; }).join(''), l = card.querySelector('.l'); if(l.__h !== h){ l.__h = h; l.innerHTML = h; l.scrollTop = 9999; } count(); dock();
 }
 function said(){ var e = card && card.querySelector('.sd'), z = LV && LV.said; if(!e || !z) return; var t = z[0].slice(-150); if(z[0].length > 150) t = '…' + t.replace(/^\S*\s/, ''); e.innerHTML = '<bdi>' + esc(t) + ' <i>' + esc(z[1].slice(-120)) + '</i></bdi>'; e.scrollTop = 9999; }
 async function finish(z, blob, dur, at){
  var T = performance.now(), o = null; show(L('Un attimo…', 'ثانية واحدة…')); LV = z; show(L('Un attimo…', 'ثانية واحدة…'));
  var useT = txtOk(z), fErr = z.fd && z.fd.err; z.end = true; var gg = card && card.querySelector('.g'); if(gg) gg.innerHTML = '';
  try{
   if(useT) try{ o = await endT(z); }catch(e){ z.err = String(e && e.message); }
   if(!useT && z.resT != null){ z.res = null; z.resV = -1; if(z.fly) await z.fly; z.res = null; z.resV = -1; } /* النص ناقص: الصوت كله من الأول */
   var rest = z.voice - z.resV; if(!o && z.res && rest < 350) o = z.res;
   if(!o && z.fly && z.voice - z.flyV < 350){ await z.fly; if(z.res && z.voice - z.resV < 350) o = z.res; }
   if(!o) o = await race(await b64(wav16(z.P, z.n)), false, 2);
  }catch(e){ W(e); z.err = String(e && e.message); }
  if(z.fd) z.fd.close(); var ms = Math.round(performance.now() - T); LV = null; if(card){ card.remove(); card = null; }
  if(!o) return false;
  if(!o.items.length){ toast('🎧 ' + L('Nessun prodotto sentito', 'ما سمعتش أي صنف'), true); hand = null; busy = false; paint(); return true; }
  var dg = String(o.phone || '').replace(/\D/g, ''), ph = dg.length >= 8 && dg.length <= 13 ? (dg.length === 10 && dg[0] === '3' ? '+39' + dg : '+' + dg) : null; o.src = {live: 1, ms: ms};
  hand = window.__bpCdApi && __bpCdApi.addLocal ? __bpCdApi.addLocal(o, ph, at) : null; if(!hand) return false; busy = false; paint();
  var rw = null, bl = null; try{ bl = __bpCdApi.build({draft: o, transcript: o.transcript, confidence: o.confidence}); rw = bl.rows.map(function(x, i){ return {name: x.gusti ? bl.lines[i].name.replace(/ \(Maxi\)$/, '') : x.prod ? x.prod.name : x.ai, size: x.size, qty: x.qty, removed: x.rem, added: x.add, note: x.note || '', gusti: x.gusti ? x.gusti.map(function(g){ return {n: g.p.name, r: g.rem, a: g.add}; }) : undefined}; }); }catch(e){}
  try{ o.vl = bpVoiceLogExternal(o.transcript || '(vuoto)', 'banco', {m: 'banco-live', dur: Math.round(dur), n: o.items.length, conf: o.confidence, proc: ms, model: o.__m, calls: z.calls, lv: z.fd ? (fErr ? 'err ' + fErr : z.fd.via) : undefined, tx: useT ? 1 : 0, v: String(window.BP_BUILD || '')}, {raw: o.__raw || '', unc: o.uncertain || [], items: rw || o.items.map(function(x){ return {name: x.name, qty: x.qty, size: x.size, removed: x.removed, added: x.added, note: x.note}; })}); }catch(e){}
  try{ navigator.vibrate && navigator.vibrate([18, 50, 28]); }catch(e){} try{ __bpCdApi.sheet(); var a = document.querySelector('#bpBz article[data-id="' + hand.id + '"]'); if(a) a.scrollIntoView({block: 'start'}); }catch(e){ W(e); }
  return true;
 }
 async function start(){
  hand = null; big = false; try{
   stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}});
  }catch(e){ toast('🎧 المايك مش متاح · Microfono non disponibile', true); return; }
  chunks = []; lastBlob = null;
  var mt = ''; ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].some(function(m){ try{ if(window.MediaRecorder && MediaRecorder.isTypeSupported(m)){ mt = m; return true; } }catch(e){} return false; });
  try{ rec = mt ? new MediaRecorder(stream, {mimeType: mt}) : new MediaRecorder(stream); }catch(e){ W(e); stopTracks(); toast('🎧 التسجيل مش مدعوم هنا', true); return; }
  rec.ondataavailable = function(e){ if(e.data && e.data.size) chunks.push(e.data); };
  rec.onstop = function(){ var b = new Blob(chunks, {type: rec.mimeType || mt || 'audio/webm'}); rec = null; stopTracks(); clearInterval(tick); lastBlob = b; paint(); var z = LV, d = (Date.now() - t0) / 1000, at = t0; if(z) z.stop(); if(!z || z.n < 16000 || d < 1.2 || (role() === 'cashier' && !gkey())){ if(z && z.fd) z.fd.close(); LV = null; show(); return send(b, d); } var w = z.n > 16000 * 3 ? wav16(z.P, z.n) : null; busy = true; busyAt = Date.now(); paint(); finish(z, b, d, at).then(function(k){ if(!k){ busy = false; return send(b, d, w); } if(hand) send(b, d, w, hand); else { lastBlob = null; paint(); } }); };
  LV = null; if(liveOn()) tap().then(function(z){ if(rec && z){ LV = z; show(); } else if(z) z.stop(); }, W);
  rec.start(1000); t0 = Date.now(); clearInterval(tick); tick = setInterval(function(){ paint(); if(LV) show(); if(rec && Date.now() - t0 > MAXS * 1000){ toast('🎧 وصل 5 دقايق — اتقفل وهيتبعت'); stop(); } }, 1000);
  try{ if(navigator.vibrate) navigator.vibrate(30); }catch(e){}
  paint();
 }
 function stopTracks(){ try{ if(stream) stream.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} stream = null; }
 function stop(){ try{ if(rec && rec.state !== 'inactive') rec.stop(); }catch(e){ W(e); } }
 var busyAt = 0;
 async function send(blob, durSec, wav, h){ /* h = النتيجة ظهرت خلاص، وده الرفع للسجل في الخلفية */
  if(durSec < 3){ if(h){ lastBlob = null; paint(); return; } toast('🎧 التسجيل قصير جدًا · troppo breve', true); lastBlob = null; paint(); return; }
  if(h) lastBlob = null; else busy = true; busyAt = Date.now(); paint();
  try{
   var up = blob, ext = /mp4/.test(blob.type) ? 'm4a' : 'webm', ct = blob.type || 'audio/webm';
   if(wav){ up = wav; ext = 'wav'; ct = 'audio/wav'; } else try{ var w = await Promise.race([toWav(blob), new Promise(function(_, no){ setTimeout(function(){ no(new Error('wav timeout')); }, 12000); })]); up = w.blob; ext = 'wav'; ct = 'audio/wav'; }catch(e){ W(e); }
   if(role() === 'cashier' && !gkey()){ busy = false; paint(); toast('🎧 حط مفتاح جيميناي بتاع الجهاز ده في الإعدادات الأول (كل جهاز بمفتاحه) — دوس ↻ بعدها', true); return; }
   var ses = await sb.auth.getSession(), tok = ses && ses.data && ses.data.session && ses.data.session.access_token;
   if(!tok) throw new Error('no session');
   var name = 'banco-' + new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14) + '-' + Math.random().toString(36).slice(2, 6) + '.' + ext;
   var hd = {'Authorization': 'Bearer ' + tok, 'apikey': sb.supabaseKey, 'x-counter': '1', 'x-file-name': name, 'Content-Type': ct}; if(gkey() && role() !== 'manager') hd['x-gemini-key'] = gkey(); /* b38.461: المدير بمفتاح السيرفر (3 ث)، مفتاح الجهاز كان بيتزحم (15–45 ث) */ try{ var dv = localStorage.getItem('bp_device_id'); if(dv) hd['x-device-id'] = dv; }catch(e){}
   var ac = window.AbortController ? new AbortController() : null, to = setTimeout(function(){ try{ if(ac) ac.abort(); }catch(e){} }, 60000), r;
   try{ r = await fetch(String(sb.supabaseUrl).replace(/\/$/, '') + '/functions/v1/call-draft', {method: 'POST', headers: hd, body: up, signal: ac ? ac.signal : undefined}); } finally { clearTimeout(to); }
   var j = null; try{ j = await r.json(); }catch(e){}
   if(r.status === 403 && j && j.error === 'no_key'){ busy = false; paint(); toast('🎧 الجهاز ده محتاج مفتاح جيميناي في الإعدادات', true); return; }
   if(!r.ok || !j || !j.id) throw new Error('HTTP ' + r.status + ' ' + (j && j.error || ''));
   try{ var mk = JSON.parse(localStorage.getItem('bp_ctr_mine') || '[]'); if(!Array.isArray(mk)) mk = []; mk.push(j.id); localStorage.setItem('bp_ctr_mine', JSON.stringify(mk.slice(-200))); }catch(e){}
   if(h){ h.link(j.id); return; }
   try{ if(window.__bpCdApi) window.__bpCdApi.load(); }catch(e){}
   lastBlob = null; busy = false; paint();
   toast('🎧 اتبعت — الأوردر هيظهر في المسودات خلال ثواني');
   watch(j.id, durSec, up.size);
  }catch(e){ W(e); if(h) return; busy = false; paint(); toast('🎧 فشل الإرسال — دوس ↻ تعيد المحاولة', true); }
 }
 async function watch(id, durSec, bytes){
  var t1 = Date.now();
  for(var i = 0; i < 70; i++){
   await new Promise(function(r){ setTimeout(r, i < 30 ? 1000 : 3000); }); /* b38.454: primo mezzo minuto ogni secondo */
   try{
    var q = await sb.from('call_drafts').select('status,draft,transcript,confidence').eq('id', id).maybeSingle();
    var d = q && q.data; if(!d) continue;
    if(d.status === 'error'){ toast('🎧 التحليل فشل — افتح المسودات وادوس «حلّل تاني»', true); return; }
    if(d.draft){
     var items = (d.draft.items || []).length;
     try{ window.bpVoiceLogExternal(d.transcript || '(vuoto)', 'banco', {m: 'banco', dur: Math.round(durSec), bytes: bytes, draft_id: id, n: items, conf: d.confidence, proc: Date.now() - t1}, {items: (d.draft.items || []).map(function(x){ return {name: x.name, qty: x.qty, size: x.size}; })}); }catch(e){}
     try{ if(window.__bpCdApi) await window.__bpCdApi.load(); }catch(e){}
     if(d.status === 'dismissed' || d.draft.is_order === false){ toast('🎧 مفيش أوردر في التسجيل ده', true); return; }
     toast('🎧 الأوردر جاهز (' + items + ' أصناف) — افتح المسودات');
     try{ if(window.__bpCdApi && window.__bpCdApi.sheet) window.__bpCdApi.sheet(); }catch(e){}
     return;
    }
   }catch(e){ W(e); }
  }
  toast('🎧 التحليل أخد وقت — شوف المسودات بعد شوية', true);
 }
 function mount(){
  if(btn || !document.body) return;
  var st = document.createElement('style');
  st.textContent = '#bpCtr{position:fixed;left:6px;top:4px;z-index:9000;box-sizing:border-box;width:44px;height:44px;min-width:44px;min-height:0;max-height:44px;line-height:1;margin:0;border-radius:50%;border:2px solid rgba(255,255,255,.9);background:rgba(15,23,42,.72);color:#fff;font-size:22px;display:none;align-items:center;justify-content:center;opacity:.85;box-shadow:0 1px 4px rgba(0,0,0,.35);padding:0;touch-action:manipulation}#bpCtr.on{opacity:1;background:#dc2626;width:auto;min-width:72px;border-radius:22px;padding:0 12px;animation:bpCtrP 1.2s infinite}#bpCtr.busy{opacity:.8}#bpCtr b{font-size:18px}@media (min-width:700px){#bpCtr{width:46px;height:46px;min-width:46px;max-height:46px;font-size:24px;left:12px;top:6px}#bpCtr.on{min-width:80px;border-radius:23px;padding:0 12px}#bpCtr b{font-size:20px}}@keyframes bpCtrP{50%{box-shadow:0 0 0 6px rgba(220,38,38,.25)}}';
  st.textContent += 'html body #bpCtrL button.mi{padding:0;width:44px;background:rgba(255,255,255,.14)!important}html body #bpCtrL button.pl{display:none}html body #bpCtrL.mn{padding:0;margin:0;max-width:none;width:30px;border-radius:0 14px 14px 0;background:rgba(42,29,18,.9);box-shadow:0 2px 8px rgba(30,15,5,.35);animation:none}html body #bpCtrL.mn.rt{border-radius:14px 0 0 14px}#bpCtrL.mn>:not(.pl){display:none!important}html body #bpCtrL.mn button.pl{display:flex;flex-direction:column;visibility:visible;align-items:center;justify-content:center;gap:6px;width:30px;min-width:0;height:66px;min-height:0;padding:0;border-radius:inherit;background:transparent!important;font-size:16px;line-height:1;touch-action:none;position:relative}html body #bpCtrL.mn button.pl::after{content:"";position:absolute;inset:-6px -14px}#bpCtrL .pl i{width:10px;height:10px;border-radius:50%;background:#ff5a45;transform:scale(calc(.8 + var(--v,0)*1.1));transition:transform .12s;flex:none}#bpCtrL.w .pl i{background:#f6c65b}';
  st.textContent += '#bpCtrL .g{display:grid;gap:4px;opacity:.5}#bpCtrL .g:not(:empty){padding:2px 0 4px}#bpCtrL .g em{font-style:normal;font-size:13.5px;color:#9fe0b6}';
  st.textContent += '#bpCtrL .sd{max-height:4.1em;overflow:hidden;margin:5px 0 2px;padding-inline-end:6px;font:600 15px/1.36 system-ui;color:#fff3d9;text-align:start}#bpCtrL .sd:empty{display:none}#bpCtrL .sd i{font-style:normal;opacity:.62}';
  st.textContent += '#bpCtrL{position:fixed;top:calc(56px + env(safe-area-inset-top));left:8px;right:8px;max-width:440px;margin:0 auto;z-index:2147480000;background:#2a1d12;color:#fffdf7;border-radius:20px;padding:8px 8px 8px 14px;box-shadow:0 10px 30px rgba(30,15,5,.45);font:700 15px/1.3 system-ui;animation:bpCtrI .22s cubic-bezier(.2,.9,.3,1)}#bpCtrL[dir=rtl]{padding:8px 14px 8px 8px}@keyframes bpCtrI{from{opacity:0;transform:translateY(-10px)}}#bpCtrL .h{display:flex;align-items:center;gap:10px}#bpCtrL .h b{flex:1;min-width:0}#bpCtrL .h i{width:12px;height:12px;border-radius:50%;background:#ff5a45;transform:scale(calc(.8 + var(--v,0)*1.1));transition:transform .12s;flex:none}#bpCtrL.w .h i{background:#f6c65b}#bpCtrL.w button{visibility:hidden}html body #bpCtrL button{height:44px;padding:0 16px;border:0;border-radius:14px;background:#1c7a3e!important;color:#fff!important;font:800 15px system-ui;min-height:0}#bpCtrL .l{max-height:30vh;overflow:auto;display:grid;gap:4px}#bpCtrL .l:not(:empty){padding:6px 0 4px}#bpCtrL .l em{font-style:normal;color:#9fe0b6;font-size:13.5px}#bpCtrL .l em.r{color:#ffb3a6}#bpCtrL .l>span{animation:bpCtrI .2s}';
  document.head.appendChild(st);
  btn = document.createElement('button'); btn.id = 'bpCtr'; btn.type = 'button';
  btn.onclick = function(){
   if(busy && Date.now() - busyAt < 45000){ toast('🎧 لسه بيتبعت… استنى شوية · invio in corso'); return; }
   busy = false;
   if(rec) stop(); else if(lastBlob) send(lastBlob, Math.max(4, (Date.now() - t0) / 1000)); else start();
  };
  document.body.appendChild(btn); paint(); setInterval(paint, 2000);
 }
 if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
