
(function(){
 /* b38.43 (D97): stampa termica piu' sicura. Un solo punto per tutto cio' che arriva alla stampante:
    1) coda a un lavoro alla volta (+ 300 ms di pausa) per ricevute, comande, copie, stampa automatica, test;
    2) invio a pezzi (default 512 byte, 30 ms) verso RawBT (WebSocket) e verso il ponte WiFi;
    3) pulizia del testo ESC/POS (sanitizeEscPosText / encodeEscPosText);
    4) registro delle ultime 20 stampe (localStorage "pos_print_logs" e window._printLogs).
    Interruttori (localStorage): bp_print_chunk = byte per pezzo (0 = un solo invio, come prima), bp_print_delay = pausa in ms. */
 if(window.__bpPrintQueue) return; window.__bpPrintQueue = 1;
 var COOLDOWN = 300, JOB_MAX = 90000, LOG_KEY = 'pos_print_logs', LOG_MAX = 20;
 function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
 function cfgNum(k, d){ try{ var v = localStorage.getItem(k); if(v === null || v === '') return d; var n = Number(v); return (isFinite(n) && n >= 0) ? n : d; }catch(e){ return d; } }
 function chunkSize(len){ var v = null; try{ v = localStorage.getItem('bp_print_chunk'); }catch(e){} if(v !== null && v !== '') return cfgNum('bp_print_chunk', 0); return (len || 0) <= 16384 ? 0 : 4096; }
 /* b38.46: Ibrido 2 = immagine grande, pezzi piccoli e lenti (la stampante perdeva byte a 4096/40ms) */ /* b38.43b: lavoro piccolo = un solo invio (come prima del passo 1) */
 function chunkDelay(){ return cfgNum('bp_print_delay', 40); }
 function toast(m, err){ try{ if(typeof ssToast === 'function') ssToast(m, !!err); }catch(e){} }
 function afterPrint(){ try{ window.__bpPrinting = false; }catch(e){} try{ window.dispatchEvent(new Event('afterprint')); }catch(e){} }

 /* ---------- registro stampe ---------- */
 window._printLogs = [];
 try{ var old = JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); if(Array.isArray(old)) window._printLogs = old.slice(-LOG_MAX); }catch(e){}
 function plog(e){
  try{
   e.t = new Date().toISOString();
   if(e.err) e.err = String(e.err).slice(0, 140);
   window._printLogs.push(e);
   if(window._printLogs.length > LOG_MAX) window._printLogs.splice(0, window._printLogs.length - LOG_MAX);
   try{ localStorage.setItem(LOG_KEY, JSON.stringify(window._printLogs)); }catch(x){}
  }catch(x){}
  return e;
 }
 window.bpPrintLogs = function(){ try{ console.table(window._printLogs); }catch(e){} return window._printLogs; };

 /* ---------- coda: un lavoro alla volta ---------- */
 var Q = window.bpPrintQueue = {q: [], busy: false, cur: null, done: 0};
 function pump(){
  if(Q.busy || !Q.q.length) return;
  Q.busy = true;
  var j = Q.q.shift(), fin = false, wd = null;
  j.start = Date.now(); j.waited = j.start - j.enq; Q.cur = j;
  function end(err){
   if(fin) return; fin = true; clearTimeout(wd);
   if(Q.cur === j) Q.cur = null;
   Q.done++;
   if(err) j.reject(err); else j.resolve(j.result);
   setTimeout(function(){ Q.busy = false; pump(); }, COOLDOWN);
  }
  wd = setTimeout(function(){
   plog({job: j.label, order: j.meta.order || null, seq: j.meta.seq || null, path: 'queue', ok: false, err: 'job-timeout'});
   end(new Error('job-timeout'));
  }, JOB_MAX);
  var p; try{ p = Promise.resolve(j.fn(j)); }catch(e){ p = Promise.reject(e); }
  p.then(function(r){ j.result = r; return Promise.all(j.pend); }).then(function(){ end(); }, function(e){ end(e); });
 }
 Q.run = function(label, fn, meta, layer){
  return new Promise(function(resolve, reject){
   Q.q.push({label: label, fn: fn, meta: meta || {}, layer: !!layer, pend: [], resolve: resolve, reject: reject, enq: Date.now(), result: undefined});
   pump();
  });
 };
 /* byte verso la stampante: dentro un lavoro "print" parte subito (il lavoro aspetta che finisca), da solo entra in coda */
 Q.send = function(label, fn, meta){
  if(window.bpLegacyPrint && window.bpLegacyPrint()) return Promise.resolve().then(fn); /* Classico: diretto */
  var c = Q.cur;
  if(c && c.layer){ var p = Promise.resolve().then(fn); c.pend.push(p.catch(function(){})); return p; }
  return Q.run(label, fn, meta, false);
 };
 function ctx(){ var m = (Q.cur && Q.cur.meta) || {}; return {order: m.order || null, seq: m.seq || null, job: Q.cur ? Q.cur.label : 'bytes'}; }

 /* ---------- scrittura su WebSocket a pezzi ---------- */
 function drain(ws, cap){
  var t0 = Date.now();
  return new Promise(function(res, rej){
   (function w(){
    if(ws.readyState !== 1) return rej(new Error('ws-closed'));
    if(ws.bufferedAmount === 0) return res();
    if(Date.now() - t0 > cap) return rej(new Error('drain-timeout'));
    setTimeout(w, 10);
   })();
  });
 }
 function wsWriteChunks(ws, u8, st){
  var cs = chunkSize(u8.length), cd = chunkDelay(), n = cs > 0 ? Math.max(1, Math.ceil(u8.length / cs)) : 1, i = 0;
  st.chunks = n;
  function step(){
   if(i >= n) return drain(ws, 8000).then(function(){ return sleep(250); });
   var a = cs > 0 ? i * cs : 0, b = cs > 0 ? Math.min(u8.length, a + cs) : u8.length;
   ws.send(u8.subarray(a, b)); st.sent++; i++;
   return drain(ws, 8000).then(function(){ return (i < n && cd > 0) ? sleep(cd) : null; }).then(step);
  }
  return step();
 }
 Q.wsWrite = function(ws, u8){
  if(window.bpLegacyPrint && window.bpLegacyPrint()){ ws.send(u8); return Promise.resolve(); } /* Classico: un solo invio, come prima */
  return wsWriteChunks(ws, u8, {chunks: 0, sent: 0});
 };
 /* invio diretto (USB / BLE / Seriale / ponte WiFi): coda + registro */
 Q.direct = function(u8, pathFn, fn){
  return Q.send('bytes', function(){
   var t0 = Date.now(), c = ctx(), n = (typeof pathFn === 'function') ? pathFn() : {path: String(pathFn), chunks: 1};
   return Promise.resolve().then(fn).then(function(r){
    n = (typeof pathFn === 'function') ? pathFn() : n;
    plog({job: c.job, order: c.order, seq: c.seq, path: n.path, bytes: u8.length, chunks: n.chunks, ok: true, ms: Date.now() - t0});
    return r;
   }, function(e){
    n = (typeof pathFn === 'function') ? pathFn() : n;
    plog({job: c.job, order: c.order, seq: c.seq, path: n.path, bytes: u8.length, chunks: n.chunks, ok: false, err: e && e.message ? e.message : e, ms: Date.now() - t0});
    throw e;
   });
  }, {});
 };

 /* ---------- RawBT: WebSocket a pezzi, poi intent (solo se non e' partito nulla) ---------- */
 var downUntil = 0, origIntent = window.bpRawbtIntent;
 function rbWs(u8, st){
  return new Promise(function(resolve){
   var done = false, opened = false, ws = null, ct = null;
   function fin(ok, err){
    if(done) return; done = true; clearTimeout(ct);
    try{ if(ws) ws.close(1000, 'done'); }catch(e){}
    resolve({ok: ok, err: err || '', partial: !ok && st.sent > 0});
   }
   if(typeof WebSocket === 'undefined') return fin(false, 'no-websocket');
   try{ ws = new WebSocket('ws://127.0.0.1:40213/'); ws.binaryType = 'arraybuffer'; }catch(e){ return fin(false, String(e)); }
   ct = setTimeout(function(){ fin(false, 'connect-timeout'); }, 4000);
   ws.onerror = function(){ fin(false, opened ? 'ws-error' : 'connect-error'); };
   ws.onclose = function(){ if(!done) fin(false, 'closed-early'); };
   ws.onopen = function(){
    opened = true; clearTimeout(ct);
    wsWriteChunks(ws, u8, st).then(function(){ fin(true); }, function(e){ fin(false, e && e.message ? e.message : e); });
   };
  });
 }
 function rawbtTransmit(u8){
  var t0 = Date.now(), st = {chunks: 0, sent: 0}, c = ctx();
  var skip = Date.now() < downUntil;
  return (skip ? Promise.resolve({ok: false, err: 'ws-skipped', partial: false}) : rbWs(u8, st)).then(function(r){
   if(r.ok){
    afterPrint(); toast('🖨️ Stampa inviata (background)');
    plog({job: c.job, order: c.order, seq: c.seq, path: 'RawBT-WS', bytes: u8.length, chunks: st.chunks, ok: true, ms: Date.now() - t0});
    return true;
   }
   if(r.partial){ /* e' gia' partita una parte: rimandare tutto raddoppierebbe la ricevuta */
    afterPrint(); toast('⚠️ Stampa interrotta a meta: controlla la ricevuta e riprova', true);
    plog({job: c.job, order: c.order, seq: c.seq, path: 'RawBT-WS', bytes: u8.length, chunks: st.chunks, ok: false, err: r.err + ' (inviati ' + st.sent + '/' + st.chunks + ')', ms: Date.now() - t0});
    return false;
   }
   if(!skip) downUntil = Date.now() + 20000;
   var ok = typeof origIntent === 'function';
   if(ok){ try{ origIntent(u8); }catch(e){ ok = false; } }
   plog({job: c.job, order: c.order, seq: c.seq, path: 'RawBT-Intent', bytes: u8.length, chunks: 1, ok: ok, err: ok ? ('ws: ' + r.err) : ('ws: ' + r.err + ' / intent non disponibile'), ms: Date.now() - t0});
   return sleep(1300).then(function(){ return ok; }); /* l'intent non dice quando finisce: tengo occupata la coda */
  });
 }
 /* Classico: copia IDENTICA del vecchio invio RawBT (v99): un solo send, attesa buffer + 250 ms, poi intent */
 var lgDown = 0;
 function lgSend(u8){
  return new Promise(function(resolve){
   if(Date.now() < lgDown || typeof WebSocket === 'undefined') return resolve(false);
   var done = false, ws = null, t = null;
   function fin(ok){ if(done) return; done = true; clearTimeout(t); if(!ok) lgDown = Date.now() + 20000; try{ if(ws) ws.close(1000, 'done'); }catch(e){} resolve(ok); }
   try{
    ws = new WebSocket('ws://127.0.0.1:40213/'); ws.binaryType = 'arraybuffer';
    t = setTimeout(function(){ fin(false); }, 4000);
    ws.onerror = function(){ fin(false); };
    ws.onopen = function(){
     try{
      ws.send(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength));
      (function w(){ if(done) return; if(ws.bufferedAmount > 0) setTimeout(w, 40); else setTimeout(function(){ fin(true); }, 250); })();
     }catch(e){ fin(false); }
    };
   }catch(e){ fin(false); }
  });
 }
 function lgDeliver(u8){
  return lgSend(u8).then(function(ok){
   if(ok){ afterPrint(); toast('🖨️ Stampa inviata (background)'); }
   else if(typeof origIntent === 'function') origIntent(u8);
  });
 }
 window.bpRawbtSend = function(u8){ if(window.bpLegacyPrint && window.bpLegacyPrint()) return lgSend(u8); return rbWs(u8, {chunks: 0, sent: 0}).then(function(r){ return !!r.ok; }); };
 window.bpRawbtDeliver = function(u8){
  if(window.bpLegacyPrint && window.bpLegacyPrint()) return lgDeliver(u8);
  return Q.send('bytes', function(){ return rawbtTransmit(u8); }, {}).catch(function(e){
   var c = ctx(); plog({job: c.job, order: c.order, seq: c.seq, path: 'RawBT', bytes: u8 && u8.length, ok: false, err: e && e.message ? e.message : e});
   return false;
  });
 };

 /* ---------- livello 25: ogni stampa 80mm (manuale, Salva+Stampa, automatica, copia) passa dalla coda ---------- */
 function seqOf(){ try{ var b = document.querySelector('#receiptContainer .bp-seq-banner'); return b ? b.getAttribute('data-seq') : null; }catch(e){ return null; } }
 if(typeof bpAddPrintReceiptLayer !== 'function') console.error('[bp] bpAddPrintReceiptLayer mancante: coda di stampa non attiva');
 else bpAddPrintReceiptLayer(25, function(format, next){
  if(format !== '80mm' || (window.bpLegacyPrint && window.bpLegacyPrint())) return next(format); /* Classico: come prima, senza coda */
  var rc = document.getElementById('receiptContainer'), po = null;
  try{ po = currentPrintedOrder; }catch(e){}
  var html = rc ? rc.innerHTML : null, oid = (po && po.id != null) ? String(po.id) : null, seq = seqOf();
  var wl = Q.q.slice(); if(Q.cur) wl.push(Q.cur);
  for(var i = 0; i < wl.length; i++){ /* doppio tocco: stessa ricevuta appena messa in coda o gia' in stampa */
   var x = wl[i];
   if(x.label === 'print' && x.meta.html === html && html !== null && Date.now() - x.enq < 1500){
    plog({job: 'print', order: oid, seq: seq, path: 'queue', ok: false, err: 'duplicate-skipped'});
    toast('🖨️ Stampa già in coda'); return;
   }
  }
  var delayed = Q.busy || Q.q.length > 0;
  return Q.run('print', function(){
   if(delayed){ /* un'altra stampa e' passata prima: rimetto la ricevuta come era al tocco */
    try{ currentPrintedOrder = po; }catch(e){}
    try{ if(rc && html !== null && rc.innerHTML !== html) rc.innerHTML = html; }catch(e){}
   }
   return next(format);
  }, {order: oid, seq: seq, html: html}, true).catch(function(e){ console.warn('[bp] coda stampa', e); });
 });

 /* ---------- testo ESC/POS pulito ---------- */
 var INVIS = /[\u{FE00}-\u{FE0F}\u{200B}-\u{200F}\u{202A}-\u{202E}\u{2060}-\u{2064}\u{FEFF}\u{FFFD}\u{20E3}]/gu;
 var PICT = /[\u{1F000}-\u{1FFFF}\u{2190}-\u{21FF}\u{2300}-\u{23FF}\u{2460}-\u{27BF}\u{2900}-\u{2BFF}\u{E0000}-\u{E007F}]/gu;
 window.sanitizeEscPosText = function(s){
  s = String(s == null ? '' : s);
  try{ s = s.normalize('NFC'); }catch(e){}
  return s.replace(INVIS, '').replace(PICT, '').replace(/\r\n?/g, '\n').replace(/[\uD800-\uDFFF]/g, '')
   .replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F]/g, ' ');
 };
})();
