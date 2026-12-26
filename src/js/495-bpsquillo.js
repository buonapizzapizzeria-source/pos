/* ===== b38.542 · 📣 «رن على حد» + الصوت والتليفون مقفول =====
   bpVivo: ملف صوت واحد شغال (60 ثانية شبه ساكتة + رنة). طول ما فيه تايمر أو «رنّني والتليفون مقفول»، المتصفح ما بينيّمش الصفحة، ووقت الرنة بنقفز للرنة من غير play جديد.
   bpSquillo: أي حساب يرن على أي حساب. صف bp36_data «prt_call» (سياسة prt_% الموجودة، من غير أي تغيير في القاعدة):
   {w: {إيميل: {n, r, t}}, c: [{id, f, fn, to: [إيميلات], m, t, s: {إيميل: وقت الوصول}, r: {إيميل: {a, t}}, x: اتلغت}]} */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpSquillo) return;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function lc(s){ return String(s || '').trim().toLowerCase(); }

 /* ---------- الصوت والشاشة مقفولة ---------- */
 var V = (function(){
  var au = null, url = '', want = {}, rg = {}, mode = 'q', Q = 60, iv = 0;
  function any(o){ return Object.keys(o).some(function(k){ return o[k]; }); }
  function file(){ if(url) return url; var sr = 8000, n = Math.floor(sr * (Q + 6.6)), b = new ArrayBuffer(44 + n * 2), d = new DataView(b), i, t, f, on; function s(o, x){ for(var j = 0; j < x.length; j++) d.setUint8(o + j, x.charCodeAt(j)); }
   s(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, sr, true); d.setUint32(28, sr * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); s(36, 'data'); d.setUint32(40, n * 2, true);
   for(i = 0; i < n; i++){ t = i / sr; if(t < Q) f = i % 2 ? 14 : -14; else { t = (t - Q) % 2.2; on = t < .5 || (t > .7 && t < 1.2); f = on ? (Math.sin(2 * Math.PI * (Math.floor(t * 22) % 2 ? 1319 : 1047) * t) > 0 ? 24000 : -24000) : 0; } d.setInt16(44 + i * 2, f, true); }
   return url = URL.createObjectURL(new Blob([b], {type: 'audio/wav'})); }
  function step(){ if(!au) return; mode = any(rg) && D.hidden ? 'r' : 'q'; var c = au.currentTime; try{ if(mode === 'r'){ if(c < Q || c > Q + 6.5) au.currentTime = Q + .02; } else if(c > 45) au.currentTime = 0; }catch(e){} }
  function sync(){ var on = any(want) || any(rg); if(!on){ if(au && !au.paused) au.pause(); clearInterval(iv); iv = 0; try{ if(navigator.audioSession && au) navigator.audioSession.type = 'auto'; }catch(e){} return; }
   if(!au){ au = new Audio(); au.src = file(); au.loop = true; au.setAttribute('playsinline', ''); au.addEventListener('timeupdate', step); au.addEventListener('pause', function(){ setTimeout(function(){ if((any(want) || any(rg)) && au.paused) play(); }, 600); }); }
   if(!iv) iv = setInterval(step, 400); play(); step(); }
  function play(){ if(!au || !au.paused) return; try{ if(navigator.audioSession) navigator.audioSession.type = 'playback'; }catch(e){} try{ var p = au.play(); if(p && p.then) p.then(meta, function(){}); }catch(e){} }
  function meta(){ try{ navigator.mediaSession.metadata = new MediaMetadata({title: any(rg) ? L('📣 Ti chiamano', '📣 بيرنوا عليك') : L('Timer e chiamate attivi', 'التايمر والرنة شغالين'), artist: L('Puoi bloccare il telefono', 'تقدر تقفل الشاشة')}); }catch(e){} }
  D.addEventListener('pointerdown', function(){ if((any(want) || any(rg)) && (!au || au.paused)) sync(); }, true); D.addEventListener('visibilitychange', step);
  function set(o, k, v){ if(!!o[k] === !!v) return; o[k] = !!v; if(W.BPNative) return; /* التطبيق عنده منبه أندرويد نفسه */ sync(); if(au && !au.paused) meta(); }
  return {want: function(k, v){ set(want, k, v); }, ring: function(k, v){ set(rg, k, v); }, state: function(){ return {on: !!au && !au.paused, mode: mode, at: au ? au.currentTime : 0, want: want, ring: rg}; }};
 })();
 W.bpVivo = V;

 /* ---------- البيانات ---------- */
 var KEY = 'prt_call', X = {w: {}, c: []}, ch = null, wq = Promise.resolve(), got = {}, box = null, ringT = 0, mineId = '', pill = null, regAt = 0, bell = null, beat = 0, off = {};
 var MS = [['shop', '🏪', 'Vieni in negozio', 'تعالى المحل'], ['bag', '🛍️', 'C’è un ordine pronto', 'فيه أوردر جاهز'], ['tel', '📞', 'Chiamami', 'كلّمني'], ['help', '🙋', 'Mi serve una mano', 'محتاج مساعدة'], ['urg', '🚨', 'Urgente', 'ضروري حالاً'], ['cli', '🧍', 'C’è un cliente che aspetta', 'فيه زبون مستني'], ['ing', '🧺', 'Porta la roba dal magazzino', 'هات حاجة من المخزن'], ['pay', '💶', 'Passa in cassa', 'عدّي على الكاسة'], ['txt', '✏️', 'Scrivo io…', 'أكتب أنا…']];
 var RS = [['ok', '✓', 'Arrivo', 'جاي'], ['2m', '⏱️', '2 minuti', 'دقيقتين'], ['tel', '📞', 'Chiamami', 'كلّمني'], ['no', '✋', 'Non posso', 'مشغول']];
 function me(){ return lc(W.BP_EMAIL); }
 function db(){ try{ return typeof sb !== 'undefined' && !!sb; }catch(e){ return false; } }
 function inApp(){ var a = D.getElementById('app'); return !!a && !a.classList.contains('hidden') && !!me(); }
 function slots(){ var o = {}; try{ __bpGiriState().slots.forEach(function(s){ if(s.email) o[lc(s.email)] = String(s.name || '').trim(); }); }catch(e){} return o; }
 function nm(e){ var s = slots()[e], w = X.w[e]; return s || w && w.n || e.split('@')[0]; }
 function clean(o){ var n = Date.now(); o = o || {}; return {w: o.w || {}, c: (o.c || []).filter(function(c){ return c && c.id && n - c.t < 6e5; }).slice(-20)}; }
 function mix(a, b){ var w = Object.assign({}, a.w), m = {}; Object.keys(b.w).forEach(function(k){ if(!w[k] || (b.w[k].t || 0) > (w[k].t || 0)) w[k] = b.w[k]; }); a.c.concat(b.c).forEach(function(c){ var o = m[c.id]; m[c.id] = o ? Object.assign({}, o, {s: Object.assign({}, o.s, c.s), r: Object.assign({}, o.r, c.r), x: o.x || c.x || 0}) : c; }); return {w: w, c: Object.keys(m).map(function(k){ return m[k]; }).sort(function(p, q){ return p.t - q.t; })}; }
 function put(p){ X = clean(mix(X, Object.assign({w: {}, c: []}, p))); tick(); return wq = wq.then(async function(){ if(!db()) throw new Error('db'); var r = await sb.from('bp36_data').select('data').eq('key', KEY).maybeSingle(); if(r.error) throw r.error; X = clean(mix(clean(r.data && r.data.data), X)); r = await sb.from('bp36_data').upsert({key: KEY, data: X, updated_at: new Date().toISOString()}); if(r.error) throw r.error; return true; }).catch(function(e){ console.warn('[squillo]', e && e.message || e); return false; }); }
 async function pull(){ if(!db() || !inApp()) return; try{ var r = await sb.from('bp36_data').select('data').eq('key', KEY).maybeSingle(); if(!r.error){ X = clean(mix(X, clean(r.data && r.data.data))); tick(); } }catch(e){} }
 function link(){ if(ch || !db()) return; try{ ch = sb.channel('bp-squillo').on('postgres_changes', {event: '*', schema: 'public', table: 'bp36_data', filter: 'key=eq.' + KEY}, function(p){ if(p && p.new && p.new.data){ X = clean(mix(X, clean(p.new.data))); tick(); } }).subscribe(); }catch(e){ ch = 1; } }
 function lock(v){ try{ if(v !== undefined) localStorage.setItem('bp_sq_lock', v ? '1' : '0'); var s = localStorage.getItem('bp_sq_lock'); return s === null ? W.BP_ROLE === 'driver' : s === '1'; }catch(e){ return false; } }

 /* ---------- اللي بيترن عليه ---------- */
 function cur(){ var m = me(), n = Date.now(); return X.c.filter(function(c){ if(c.x || off[c.id] || c.f === m && c.to.indexOf(m) < 0 || c.to.indexOf(m) < 0 || c.r && c.r[m]) return false; if(!got[c.id]) got[c.id] = n; return n - c.t < 18e4 && n - got[c.id] < 6e4; })[0] || null; }
 function ms(k, tx){ if(k === 'txt' && tx) return ['txt', '💬', tx, tx]; return MS.filter(function(x){ return x[0] === k; })[0] || MS[0]; }
 function tick(){
  if(!inApp()) return; var c = cur(), m = me();
  if(c && (!box || box.__id !== c.id)) ring(c); else if(!c && box) stop();
  if(c && !(c.s && c.s[m])){ var s = {}; s[m] = Date.now(); put({c: [Object.assign({}, c, {s: s})]}); }
  mine();
 }
 function ring(c){
  stop(); var x = ms(c.m, c.tx), fn = c.fn || nm(c.f); box = D.createElement('div'); box.id = 'bpSqR'; box.__id = c.id; box.className = 'no-print'; box.dir = L('ltr', 'rtl'); box.setAttribute('data-noar', '1'); box.setAttribute('role', 'alertdialog');
  box.innerHTML = '<div class="in"><i class="ic">📣</i><small>' + L('Ti chiama', 'بينادي عليك') + '</small><b><bdi>' + E(fn) + '</bdi></b><p>' + x[1] + ' ' + L(x[2], x[3]) + '</p><div class="rs">' + RS.map(function(r){ return '<button type="button" data-r="' + r[0] + '" class="' + r[0].replace('2', 'x') + '"><i>' + r[1] + '</i>' + L(r[2], r[3]) + '</button>'; }).join('') + '</div></div>';
  box.addEventListener('click', function(e){ var b = e.target.closest('[data-r]'); if(b) reply(c, b.getAttribute('data-r')); }); D.body.appendChild(box); V.ring('sq', true); note(c, fn, x); loud(c, fn, x);
  beat = setInterval(function(){ if(!cur()) return tick(); loud(c, fn, x); }, 7000);
 }
 function loud(c, fn, x){
  try{ ((W.__bpRaw || {}).vibrate || navigator.vibrate.bind(navigator))([600, 200, 600, 200, 900]); }catch(e){}
  try{ var a = bpForno.ctx(); if(bell) bell.stop(); bell = bpSuono.bell(a, 0, 6.6, 'sq', 'tel'); clearTimeout(ringT); ringT = setTimeout(function(){ if(box) try{ var n = nm(me()); bpSuono.talk([{it: n + '! ' + fn + ' ti chiama. ' + x[2] + '!', ar: L('i', 'a') === 'a' ? [['ar', n + '! ' + fn + ' بينادي عليك. ' + x[3] + '!']] : null}], a); }catch(e){} }, 1700); }catch(e){ console.warn('[squillo]', e); }
 }
 function note(c, fn, x){
  var t = L('📣 ' + fn + ' ti chiama', '📣 ' + fn + ' بينادي عليك'), s = x[1] + ' ' + L(x[2], x[3]);
  if(W.bpApp && bpApp.v >= 105){ try{ bpForno.sync(); }catch(e){} return; }
  if(W.bpAppPush && W.BPNative){ if(D.hidden) bpAppPush({id: c.id, title: t, text: s}); return; }
  if(!D.hidden) return; try{ if(W.Notification && Notification.permission === 'granted') navigator.serviceWorker.ready.then(function(r){ r.showNotification(t, {body: s, tag: 'bpsq', renotify: true, requireInteraction: true, vibrate: [600, 200, 600, 200, 900], icon: 'apple-touch-icon.png'}); }); }catch(e){}
 }
 function stop(){ clearInterval(beat); clearTimeout(ringT); if(bell){ bell.stop(); bell = null; } if(box){ box.remove(); box = null; try{ bpSuono.stop(); navigator.vibrate && navigator.vibrate(0); }catch(e){} } V.ring('sq', false); if(W.bpApp && bpApp.v >= 105) try{ bpForno.sync(); }catch(e){}
  try{ navigator.serviceWorker && navigator.serviceWorker.ready.then(function(r){ r.getNotifications({tag: 'bpsq'}).then(function(l){ l.forEach(function(n){ n.close(); }); }); }); }catch(e){} }
 function reply(c, a){ var r = {}; r[me()] = {a: a, t: Date.now()}; off[c.id] = 1; put({c: [Object.assign({}, c, {r: r})]}); }
 /* منبه أندرويد نفسه (التطبيق 1.5): بيرن والشاشة مقفولة */
 function native(){ var c = box && cur(); return c ? [{id: 'sq' + c.id, end: got[c.id] + 300, name: L((c.fn || nm(c.f)) + ' ti chiama', (c.fn || nm(c.f)) + ' بينادي عليك') + '\n' + L(ms(c.m, c.tx)[2], ms(c.m, c.tx)[3]), icon: '📣', title: L('Ti chiamano!', 'بينادوا عليك!'), ok: L('Arrivo', 'جاي'), call: true}] : []; }
 function nat(id, end){ var c = X.c.filter(function(x){ return 'sq' + x.id === id; })[0]; if(c) reply(c, end ? '2m' : 'ok'); }

 /* ---------- اللي بيرن ---------- */
 /* b38.552: إشعار لتليفونه لو البرنامج مقفول (دالة ring-notify). الأرقام من X.w[حساب].p. لو الدالة مش موجودة: زي الأول */
 var noFn = 0; async function push(to, c){ if(Date.now() < noFn) return; var ids = []; to.forEach(function(e){ ids = ids.concat((X.w[e] || {}).p || []); }); if(!ids.length) return; var x = ms(c.m, c.tx); try{ var r = await sb.functions.invoke('ring-notify', {body: {ids: ids, title: '📣 ' + (c.fn || '') + ' · ' + x[2], body: x[3] === x[2] ? '' : x[3]}}); if(r.error) noFn = Date.now() + 6e5; }catch(e){ noFn = Date.now() + 6e5; } }
 /* الجهاز ده بيسجّل رقم إشعاراته تحت حسابه */
 async function sub(){ try{ if(!('serviceWorker' in navigator) || !('PushManager' in W)) return null; var g = await navigator.serviceWorker.ready, s = await g.pushManager.getSubscription(); if(!s) return null; var r = await sb.from('push_subscriptions').select('id').eq('endpoint', s.endpoint).maybeSingle(); return r.data ? r.data.id : null; }catch(e){ return null; } }
 function send(to, m, tx){ var id = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), c = {id: id, f: me(), fn: nm(me()), to: to, m: m, tx: tx || '', t: Date.now(), s: {}, r: {}}; mineId = id; shown = ''; try{ bpForno.ctx(); }catch(e){} push(to, c); put({c: [c]}).then(function(ok){ if(!ok && mineId === id){ mineId = ''; X.c = X.c.filter(function(z){ return z.id !== id; }); mine(); try{ ssToast(L('Non inviato: controlla la rete', 'ما اتبعتش: اتأكد من النت'), true); }catch(e){} } }); }
 var shown = '';
 window.bpSqHide = function(){ mineId = ''; mine(); }; /* b38.567: السحب يخفي الشريط والرنة تفضل شغالة */
 function mine(){
  var c = X.c.filter(function(x){ return x.id === mineId; })[0]; var o0 = c ? Date.now() - c.t : 0, dn = c && c.to.every(function(t){ return c.r && c.r[t]; }), lr = dn ? Math.max.apply(null, c.to.map(function(t){ return c.r[t].t; })) : 0; if(!c || c.x || o0 > 15e4 || (dn && Date.now() - lr > 15e3) || (o0 > 4e4 && !Object.keys(c.s || {}).length)){ if(pill){ pill.remove(); pill = null; } mineId = ''; return; }
  if(!pill){ pill = D.createElement('div'); pill.id = 'bpSqP'; pill.className = 'no-print'; pill.setAttribute('data-noar', '1'); pill.setAttribute('role', 'status'); D.body.appendChild(pill); pill.addEventListener('click', function(e){ if(!e.target.closest('button')) return; var c = X.c.filter(function(x){ return x.id === mineId; })[0]; if(c && !c.to.every(function(t){ return c.r && c.r[t]; })) put({c: [Object.assign({}, c, {x: 1})]}); mineId = ''; mine(); }); }
  var old = Date.now() - c.t, h = c.to.map(function(t){ var r = c.r && c.r[t], s = c.s && c.s[t], q = r && RS.filter(function(z){ return z[0] === r.a; })[0]; return '<span class="' + (r ? (r.a === 'no' ? 'n' : 'y') : s ? 's' : '') + '"><b><bdi>' + E(nm(t)) + '</bdi></b> ' + (q ? q[1] + ' ' + L(q[2], q[3]) : s ? (old > 65e3 ? L('non risponde', 'ما ردّش') : L('sta squillando…', 'بترن عنده…')) : old > 9000 ? L('il suo programma è chiuso', 'البرنامج مقفول عنده') : L('chiamo…', 'بنادي…')) + '</span>'; }).join('') + '<button type="button" aria-label="' + L('Chiudi', 'قفل') + '">✕</button>';
  pill.dir = L('ltr', 'rtl'); if(shown !== h){ var rs = Object.keys(c.r || {}).length; if(rs && rs !== pill.__r){ pill.__r = rs; try{ navigator.vibrate && navigator.vibrate([80, 60, 80]); bpSuono.bell(bpForno.ctx(), 0, .9, 'sq', 'din'); }catch(e){} } shown = h; pill.innerHTML = '<i>📣</i>' + h; }
 }
 function people(){ var m = me(), s = slots(), o = {}, G = {driver: ['🛵', 'Rider', 'مندوب'], kitchen: ['🥙', 'Cucina', 'الكوتشينة'], pizzaiolo: ['🍕', 'Pizzaiolo', 'البيتزايولو'], cashier: ['🧾', 'Cassa', 'الكاشير'], manager: ['⭐', 'Responsabile', 'المدير']}; Object.keys(s).forEach(function(e){ o[e] = 'driver'; }); Object.keys(X.w).forEach(function(e){ if(Date.now() - X.w[e].t < 45 * 864e5) o[e] = X.w[e].r || o[e]; }); return Object.keys(o).filter(function(e){ return e && e !== m; }).map(function(e){ return {e: e, n: nm(e), g: G[o[e]] || ['👤', '', ''], f: /pizz/i.test(nm(e)) ? 'pizzaiolo' : /kebab/i.test(nm(e)) ? 'kitchen' : o[e], t: X.w[e] && X.w[e].t || 0}; }).sort(function(a, b){ return b.t - a.t; }); }
 var P = {}, M = 'shop', TX = '';
 function sheet(pre){
  P = {}; if(typeof pre === 'string') P[lc(pre)] = 1; pull(); if(!W.bpOrdSheet) return;
  bpOrdSheet.push({v: 'x', html: function(){
    var l = people(), n = l.filter(function(p){ return P[p.e]; }).length;
    return ['<div class="ti0"><b>📣 ' + L('Chiama un collega', 'رن على حد') + '</b><small>' + L('il suo telefono squilla', 'تليفونه هيرن بصوت عالي') + '</small></div>',
     (l.length ? '<div class="sq-p">' + l.map(function(p){ return '<button type="button" aria-pressed="' + !!P[p.e] + '" class="' + (P[p.e] ? 'on' : '') + '" data-os-a="sq-p" data-sqf="' + E(p.f) + '" data-v="' + E(p.e) + '"><i>' + p.g[0] + '</i><b><bdi>' + E(p.n) + '</bdi></b><small>' + L(p.g[1], p.g[2]) + '</small></button>'; }).join('') + '</div>' : '<p class="mu">' + L('Compaiono qui tutti quelli che aprono il programma con il loro account.', 'هنا هيظهر كل واحد يفتح البرنامج بحسابه.') + '</p>') +
     '<div class="sq-m">' + MS.map(function(x){ return '<button type="button" aria-pressed="' + (M === x[0]) + '" class="' + (M === x[0] ? 'on' : '') + '" data-os-a="sq-m" data-sqf="' + x[0] + '" data-v="' + x[0] + '">' + L(x[2], x[3]) + '</button>'; }).join('') + '</div>' +
     (M === 'txt' ? '<input class="sq-x" id="sqTx" maxlength="80" value="' + E(TX) + '" placeholder="' + L('Scrivi o detta: lo legge a voce alta', 'اكتب أو قول: بيتقري عنده بصوت عالي') + '">' : '') +
     '<button type="button" class="sq-go"' + (n ? '' : ' disabled') + ' data-os-a="sq-go">📣 ' + L('Fai squillare', 'رن دلوقتي') + (n > 1 ? ' · ' + n : '') + '</button>' +
     (W.BPNative || hasP !== false || !('PushManager' in W) ? '' : '<button type="button" class="li" data-os-a="sq-pu"><i>🔔</i><span><b>' + L('Fammi arrivare la chiamata anche a programma chiuso', 'خلّي الرنة توصلني والبرنامج مقفول') + '</b><small>' + L('attiva le notifiche su questo telefono', 'شغّل الإشعارات على التليفون ده') + '</small></span><u>›</u></button>') +
     (W.BPNative ? '' : '<button type="button" class="li sq-l" role="switch" aria-checked="' + lock() + '" data-os-a="sq-l"><i>🔒</i><span><b>' + L('Fammi squillare a schermo bloccato', 'رنّني والتليفون مقفول') + '</b><small>' + L('su questo telefono, finché la pagina resta aperta dietro', 'على التليفون ده، طول ما الصفحة مفتوحة في الخلفية') + '</small></span><s class="' + (lock() ? 'on' : '') + '"></s></button>')];
   }, tap: function(a, v){
    var ix0 = D.getElementById('sqTx'); if(ix0) TX = ix0.value; if(a === 'sq-p') P[v] = !P[v]; else if(a === 'sq-m') M = v; else if(a === 'sq-l'){ lock(!lock()); duty(); try{ if(W.Notification && Notification.permission === 'default') Notification.requestPermission(); }catch(e){} } else if(a === 'sq-go'){ var to = Object.keys(P).filter(function(k){ return P[k]; }); if(M === 'txt'){ var ix = D.getElementById('sqTx'); TX = ix ? ix.value.trim() : ''; if(!TX){ if(ix) ix.focus(); return; } } if(to.length){ bpOrdSheet.close(); send(to, M, M === 'txt' ? TX : ''); TX = ''; } return; } else if(a === 'sq-pu'){ bpTogglePush().then(function(){ return addMe(); }).then(function(){ setTimeout(function(){ bpOrdSheet.draw(); }, 400); }); return; } else return false; bpOrdSheet.draw(); }});
 }
 function duty(){ V.want('sq', inApp() && lock()); }
 /* كل حساب بيسجّل نفسه لوحده لما يفتح البرنامج */
 async function addMe(){ var m = me(), i = await sub(), w = X.w[m] || {}, p = (w.p || []).filter(function(x){ return x !== i; }); if(i) p.push(i); var o = {}; o[m] = {n: slots()[m] || m.split('@')[0], r: W.BP_ROLE || '', t: Date.now(), p: p.slice(-4)}; hasP = !!i; put({w: o}); } var hasP = null;
 function reg(){ if(!inApp() || !navigator.onLine) return; link(); duty(); var m = me(), w = X.w[m]; if(Date.now() - regAt < 36e5) return; regAt = Date.now(); pull().then(function(){ w = X.w[m]; if(w && w.r === W.BP_ROLE && w.p && Date.now() - w.t < 216e5) return; addMe(); }); }
 function btn(){ var u = D.getElementById('userBar'); if(!u || D.getElementById('bpSqBtn')) return; var b = D.createElement('button'); b.type = 'button'; b.id = 'bpSqBtn'; b.className = 'secondary'; b.setAttribute('data-noar', '1'); b.textContent = '📣 ' + L('Chiama', 'رن على حد'); b.onclick = sheet; u.appendChild(b); }
 setInterval(function(){ reg(); btn(); tick(); }, 1000); setInterval(function(){ if(!D.hidden || V.state().on) pull(); }, 45000); D.addEventListener('visibilitychange', function(){ if(!D.hidden) pull(); });
 W.bpSquillo = {open: sheet, send: send, native: native, nat: nat, people: people, data: function(){ return X; }};
})();
