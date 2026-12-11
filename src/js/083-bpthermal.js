(function(){
 /* STAMPA TERMICA 80mm via RawBT (Android): ricevuta + comanda -> immagine ESC/POS -> intent RawBT.
 Attiva con il pulsante 🧾 (verde = termica RawBT, rosso = stampa normale del browser). */
 if(window.__bpThermal) return; window.__bpThermal = 1;
 var KEY = 'bp_thermal', DOTS = 576, WB = 72;
 function isOn(){ try{ return localStorage.getItem(KEY) === '1'; }catch(e){ return false; } }
 function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
 function loadH2C(){
 if(window.html2canvas) return Promise.resolve();
 return new Promise(function(res, rej){
 var s = document.createElement('script');
 s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
 var tmo = setTimeout(function(){ rej(new Error('html2canvas: timeout (controlla internet)')); }, 10000);
 s.onload = function(){ clearTimeout(tmo); res(); }; s.onerror = function(){ clearTimeout(tmo); rej(new Error('html2canvas non caricato (serve internet)')); };
 document.head.appendChild(s);
 });
 }
 function lum(d, p){ return d[p] * 0.299 + d[p + 1] * 0.587 + d[p + 2] * 0.114; }
 function toRaster(src){
 var h = Math.max(1, Math.round(src.height * DOTS / src.width));
 var c = document.createElement('canvas'); c.width = DOTS; c.height = h;
 var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, DOTS, h); x.drawImage(src, 0, 0, DOTS, h);
 var d = x.getImageData(0, 0, DOTS, h).data, N = DOTS * h;
 var L = new Float32Array(N), C = new Uint8Array(N), bits = new Uint8Array(N), i, y, xx;
 for(i = 0; i < N; i++){
 var r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
 var l = r * 0.299 + g * 0.587 + b * 0.114;
 if(Math.max(r, g, b) - Math.min(r, g, b) > 38){ C[i] = 1; l = 255 * Math.pow(l / 255, 1.35); }
 L[i] = l;
 }
 for(y = 0; y < h; y++){
 for(xx = 0; xx < DOTS; xx++){
 i = y * DOTS + xx;
 if(C[i]){
 var old = L[i], nw = old < 128 ? 0 : 255, er = old - nw;
 bits[i] = nw === 0 ? 1 : 0;
 if(xx + 1 < DOTS && C[i + 1]) L[i + 1] += er * 7 / 16;
 if(y + 1 < h){
 if(xx > 0 && C[i + DOTS - 1]) L[i + DOTS - 1] += er * 3 / 16;
 if(C[i + DOTS]) L[i + DOTS] += er * 5 / 16;
 if(xx + 1 < DOTS && C[i + DOTS + 1]) L[i + DOTS + 1] += er / 16;
 }
 }else{
 bits[i] = L[i] < 165 ? 1 : 0;
 }
 }
 }
 function ink(yy){ for(var k = 0; k < DOTS; k++){ if(bits[yy * DOTS + k]) return true; } return false; }
 var last = h - 1; while(last > 0 && !ink(last)) last--;
 h = Math.min(h, last + 10);
 var out = [];
 for(var y0 = 0; y0 < h; y0 += 128){
 var bh = Math.min(128, h - y0), buf = new Uint8Array(8 + WB * bh);
 buf.set([0x1D, 0x76, 0x30, 0x00, WB, 0x00, bh & 255, bh >> 8]);
 var o = 8;
 for(var yy = y0; yy < y0 + bh; yy++){
 for(var bx = 0; bx < WB; bx++){
 var v = 0;
 for(var bb = 0; bb < 8; bb++){ if(bits[yy * DOTS + bx * 8 + bb]) v |= (0x80 >> bb); }
 buf[o++] = v;
 }
 }
 out.push(buf);
 }
 return out;
 }
 function pc(s){
 var m = /rgba?\(([^)]+)\)/.exec(s || ''); if(!m) return null;
 var p = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat);
 return {r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1};
 }
 function plum(c){ return c.r * 0.299 + c.g * 0.587 + c.b * 0.114; }
 /* ---- EMOJI nitide in termica: ogni emoji diventa un "adesivo" 1-bit (contorno nero spesso + interno soglia) su fondo bianco ---- */
 var EMO_RX = /\p{Extended_Pictographic}(?:\uFE0F|[\u{1F3FB}-\u{1F3FF}])?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|[\u{1F3FB}-\u{1F3FF}])?)*/gu;
 var emoCache = {};
 function emoSticker(ch){
 if(emoCache[ch]) return emoCache[ch];
 var S = 96, c = document.createElement('canvas'); c.width = c.height = S;
 var x = c.getContext('2d', {willReadFrequently: true});
 x.textAlign = 'center'; x.textBaseline = 'middle';
 x.font = '70px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';
 x.fillText(ch, S / 2, S / 2 + 4);
 var d = x.getImageData(0, 0, S, S).data, N = S * S, A = new Uint8Array(N), O = new Uint8Array(N), i, y, xx, dy, dx;
 for(i = 0; i < N; i++) A[i] = d[i * 4 + 3] > 40 ? 1 : 0;
 var R = 3, x0 = S, x1 = 0, y0 = S, y1 = 0;
 for(y = 0; y < S; y++) for(xx = 0; xx < S; xx++){
 if(!A[y * S + xx]) continue;
 for(dy = -R; dy <= R; dy++) for(dx = -R; dx <= R; dx++){
 var ny = y + dy, nx = xx + dx; if(ny < 0 || nx < 0 || ny >= S || nx >= S) continue;
 O[ny * S + nx] = 1;
 }
 }
 /* soglia automatica (Otsu) sulle sole zone opache: ogni emoji tiene i suoi dettagli (es. la spunta bianca del ✅) */
 var hist = new Float64Array(256), tot = 0;
 for(i = 0; i < N; i++){ if(A[i]){ hist[Math.round(d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114)]++; tot++; } }
 var thr = 140, sumAll = 0, k; for(k = 0; k < 256; k++) sumAll += k * hist[k];
 var wB = 0, sumB = 0, best = -1;
 for(k = 0; k < 256; k++){ wB += hist[k]; if(!wB) continue; var wF = tot - wB; if(!wF) break; sumB += k * hist[k]; var mB = sumB / wB, mF = (sumAll - sumB) / wF, bt = wB * wF * (mB - mF) * (mB - mF); if(bt > best){ best = bt; thr = k; } }
 thr = Math.max(90, Math.min(190, thr + 1));
 var out = x.createImageData(S, S), od = out.data;
 for(i = 0; i < N; i++){
 var v = 255;
 if(A[i]){ var l = d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114; v = l < thr ? 0 : 255; }
 else if(O[i]) v = 0;
 od[i * 4] = od[i * 4 + 1] = od[i * 4 + 2] = v; od[i * 4 + 3] = 255;
 if(O[i]){ var py = (i / S) | 0, px = i % S; if(px < x0) x0 = px; if(px > x1) x1 = px; if(py < y0) y0 = py; if(py > y1) y1 = py; }
 }
 if(x1 <= x0 || y1 <= y0){ x0 = 0; y0 = 0; x1 = S - 1; y1 = S - 1; }
 x.putImageData(out, 0, 0);
 var w = x1 - x0 + 1, h = y1 - y0 + 1, c2 = document.createElement('canvas'); c2.width = w + 4; c2.height = h + 4;
 var x2 = c2.getContext('2d'); x2.fillStyle = '#fff'; x2.fillRect(0, 0, c2.width, c2.height); x2.drawImage(c, x0, y0, w, h, 2, 2, w, h);
 return (emoCache[ch] = {url: c2.toDataURL('image/png'), r: c2.width / c2.height});
 }
 function emojify(doc, root){
 try{
 var tw = doc.createTreeWalker(root, 4 /* SHOW_TEXT */), nodes = [], n;
 while((n = tw.nextNode())){ if(/\p{Extended_Pictographic}/u.test(n.nodeValue) && !/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) nodes.push(n); }
 nodes.forEach(function(tn){
 var t = tn.nodeValue, frag = doc.createDocumentFragment(), last = 0, m, any = false;
 EMO_RX.lastIndex = 0;
 while((m = EMO_RX.exec(t))){
 if(m[0].codePointAt(0) < 0x2000) continue; /* © ® ™ restano testo */
 var st; try{ st = emoSticker(m[0]); }catch(e){ continue; }
 if(m.index > last) frag.appendChild(doc.createTextNode(t.slice(last, m.index)));
 var im = doc.createElement('img'); im.src = st.url; im.alt = '';
 im.style.cssText = 'display:inline-block;height:1.4em;width:' + (1.4 * st.r).toFixed(2) + 'em;vertical-align:-0.28em;margin:0 .12em;background:#fff;border-radius:3px;image-rendering:pixelated';
 frag.appendChild(im); last = m.index + m[0].length; any = true;
 }
 if(any){ if(last < t.length) frag.appendChild(doc.createTextNode(t.slice(last))); tn.parentNode.replaceChild(frag, tn); }
 });
 }catch(e){ console.warn('[bp] emoji termica', e); }
 }
 /* STAMPA TERMICA (immagine): i blocchi "pizza a gusti" della schermata vengono sostituiti, SOLO nella copia che si stampa,
 da un layout semplice in bianco/nero (niente torta a gradiente, niente emoji, niente badge): piu' veloce e senza errori.
 La schermata (telefono/tablet) non viene toccata. */
 function thermalGusti(doc, rc){
 try{
 var PIC = /[\p{Extended_Pictographic}\uFE0F\u200D]/gu;
 var clean = function(t){ return String(t || '').replace(PIC, '').replace(/\s+/g, ' ').trim(); };
 Array.prototype.forEach.call(rc.querySelectorAll('.gx'), function(gx){
 var hd = gx.querySelector('.gx-h'), h = '<div style="border-left:3px solid #000;padding-left:6px;margin:2px 0">';
 h += '<div style="font-size:11px;font-weight:900;letter-spacing:.08em">' + clean(hd ? hd.textContent : '').replace(/[<>&]/g, '') + '</div>';
 Array.prototype.forEach.call(gx.querySelectorAll('.gx-p'), function(p){
 var f = p.querySelector('.gx-f'), n = p.querySelector('.gx-n'), sm = p.querySelector('small');
 var nm = '';
 if(n){ var c = n.cloneNode(true); Array.prototype.forEach.call(c.querySelectorAll('em'), function(e){ e.remove(); }); nm = clean(c.textContent); }
 var ing = '';
 if(sm){ var c2 = sm.cloneNode(true); Array.prototype.forEach.call(c2.querySelectorAll('.gx-ico'), function(e){ e.remove(); }); ing = clean(c2.textContent); }
 h += '<div style="display:flex;align-items:baseline;gap:6px;margin-top:3px"><span style="flex:none;border:2px solid #000;border-radius:10px;padding:0 6px;font-size:13px;font-weight:900;line-height:1.35">' + clean(f ? f.textContent : '').replace(/[<>&]/g, '') + '</span><span style="font-size:15px;font-weight:900;line-height:1.15">' + nm.replace(/[<>&]/g, '') + '</span></div>';
 if(ing) h += '<div style="margin-left:44px;font-size:11px;font-weight:700;line-height:1.15">' + ing.replace(/[<>&]/g, '') + '</div>';
 Array.prototype.forEach.call(p.querySelectorAll('.gx-m'), function(m){
 var mt = clean(m.textContent); if(mt) h += '<div style="margin-left:44px;font-size:12px;font-weight:900;line-height:1.2">&raquo; ' + mt.replace(/[<>&]/g, '') + '</div>';
 });
 });
 gx.outerHTML = h + '</div>';
 });
 }catch(e){ console.warn('[bp] thermal gusti', e); }
 }
 function prepClone(doc){
 var rc = doc.getElementById('receiptContainer'); if(!rc) return;
 thermalGusti(doc, rc);
 var win = doc.defaultView, all = rc.querySelectorAll('*');
 var dkMap = new Map();
 function rootDark(){ /* fondo di rc e dei suoi antenati: una sola volta */
 var p = rc;
 while(p){
 var b = pc(win.getComputedStyle(p).backgroundColor);
 if(b && b.a > 0.4) return plum(b) < 150;
 p = p.parentNode && p.parentNode.nodeType === 1 ? p.parentNode : null;
 }
 return false;
 }
 dkMap.set(rc, rootDark());
 for(var i = 0; i < all.length; i++){
 var el = all[i], cs = win.getComputedStyle(el), st = el.style;
 if(/gradient/.test(cs.backgroundImage || '')){
 var tc = pc(cs.color);
 st.setProperty('background-image', 'none', 'important');
 st.setProperty('background-color', (tc && plum(tc) > 200) ? '#000' : '#fff', 'important');
 }
 var bg = pc(cs.backgroundColor), dk;
 if(bg && bg.a > 0.4){ dk = plum(bg) < 150; st.setProperty('background-color', dk ? '#000' : '#fff', 'important'); }
 else dk = !!dkMap.get(el.parentNode);
 dkMap.set(el, dk);
 st.setProperty('color', dk ? '#fff' : '#000', 'important');
 st.setProperty('text-shadow', 'none', 'important');
 st.setProperty('box-shadow', 'none', 'important');
 ['Top', 'Right', 'Bottom', 'Left'].forEach(function(sd){
 if(parseFloat(cs['border' + sd + 'Width']) > 0 && cs['border' + sd + 'Style'] !== 'none'){
 var bc = pc(cs['border' + sd + 'Color']);
 if(bc && bc.a > 0.1 && plum(bc) < 215) st.setProperty('border-' + sd.toLowerCase() + '-color', dk ? '#fff' : '#000', 'important');
 }
 });
 }
 emojify(doc, rc);
 }
 function concat(parts){ var n = 0; parts.forEach(function(p){ n += p.length; }); var r = new Uint8Array(n), o = 0; parts.forEach(function(p){ r.set(p, o); o += p.length; }); return r; }
 function b64(u8){ var s = '', CH = 0x8000; for(var i = 0; i < u8.length; i += CH){ s += String.fromCharCode.apply(null, u8.subarray(i, i + CH)); } return btoa(s); }
 /* v99: RawBT in BACKGROUND: invio dei byte via WebSocket (app "Server for RawBT", ws://127.0.0.1:40213).
   Nessun intent: la pagina resta in primo piano e il programma continua a girare. Se il server non risponde
   si torna all'intent classico (fallback). */
 if(!window.bpRawbtSend){ (function(){
  var downUntil = 0;
  window.bpRawbtSend = function(u8){
   return new Promise(function(resolve){
    if(Date.now() < downUntil || typeof WebSocket === 'undefined') return resolve(false);
    var done = false, ws = null, t = null;
    function fin(ok){ if(done) return; done = true; clearTimeout(t); if(!ok) downUntil = Date.now() + 20000; try{ if(ws) ws.close(1000, 'done'); }catch(e){} resolve(ok); }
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
  };
  window.bpRawbtIntent = function(u8){
   var s = '', CH = 0x8000; for(var i = 0; i < u8.length; i += CH){ s += String.fromCharCode.apply(null, u8.subarray(i, i + CH)); }
   try{ window.__bpPrinting = true; }catch(e){}
   try{ window.location.href = 'intent:base64,' + btoa(s) + '#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;'; }catch(e){ try{ window.__bpPrinting = false; }catch(x){} }
   try{ window.setTimeout(function(){ try{ window.dispatchEvent(new Event('afterprint')); }catch(e){} }, 1200); }catch(e){}
  };
  window.bpRawbtDeliver = function(u8){
   return window.bpRawbtSend(u8).then(function(ok){
    if(ok){ try{ window.__bpPrinting = false; }catch(e){} try{ window.dispatchEvent(new Event('afterprint')); }catch(e){} try{ ssToast('🖨️ Stampa inviata (background)'); }catch(e){} }
    else { window.bpRawbtIntent(u8); }
   });
  };
 })(); }
 function sendToRawBT(tickets){ /* tickets = [[canvas,...], ...]: un taglio dopo ogni gruppo */
 var parts = (window.bpLegacyPrint && window.bpLegacyPrint()) ? [new Uint8Array([0x1B, 0x40])] : [];
 tickets.forEach(function(cvs){
 if(!(window.bpLegacyPrint && window.bpLegacyPrint())) parts.push(new Uint8Array([0x1B, 0x40, 0x1B, 0x74, 0x13])); /* b38.43: ESC @ + ESC t 19 (CP858) a inizio di ogni ticket */
 cvs.forEach(function(cv){ toRaster(cv).forEach(function(b){ parts.push(b); }); });
 parts.push(new Uint8Array([0x1B, 0x64, 0x01, 0x1D, 0x56, 0x42, 0x00]));
 });
 return window.bpRawbtDeliver(concat(parts));
 }
 /* i QR sono immagini esterne: li converto in data-URL prima del rendering (se il server lo permette) */
 async function inlineImgs(root){
 var imgs = root.querySelectorAll('img[src^="http"]');
 for(var i = 0; i < imgs.length; i++){
 try{
 var ac = (typeof AbortController !== 'undefined') ? new AbortController() : null, tm = ac ? setTimeout(function(){ ac.abort(); }, 3500) : 0;
 var r = await fetch(imgs[i].src, {mode: 'cors', signal: ac ? ac.signal : undefined}); var bl = await r.blob(); clearTimeout(tm);
 var du = await new Promise(function(res){ var fr = new FileReader(); fr.onload = function(){ res(fr.result); }; fr.readAsDataURL(bl); });
 imgs[i].src = du;
 if(!imgs[i].complete) await new Promise(function(res){ imgs[i].onload = imgs[i].onerror = res; });
 }catch(e){ console.warn('[bp] thermal img', e); }
 }
 }
 async function thermalPrint(){
 var cont = document.getElementById('receiptContainer'); if(!cont) throw new Error('ricevuta non trovata');
 cont.style.maxWidth = '76mm';
 try{ ssToast('🖨️ Preparo la stampa termica…'); }catch(e){}
 var wl = null; try{ if(navigator.wakeLock) wl = await navigator.wakeLock.request('screen'); }catch(e){}
 try{ await thermalBuild(cont); } finally { try{ if(wl) wl.release(); }catch(e){} }
 }
 async function thermalBuild(cont){
 await loadH2C();
 await wait(20);
 await inlineImgs(cont);
 var groups = [[]];
 Array.prototype.forEach.call(cont.children, function(ch){
 var brk = /page-break-after|break-after/.test(ch.getAttribute('style') || '') && !ch.children.length && !(ch.textContent || '').trim();
 if(brk) groups.push([]); else groups[groups.length - 1].push(ch);
 });
 groups = groups.filter(function(g){ return g.length; });
 if(!groups.length) throw new Error('niente da stampare');
 var tickets = [];
 for(var g = 0; g < groups.length; g++){
 var cvs = [];
 for(var k = 0; k < groups[g].length; k++){
 var node = groups[g][k], w = node.getBoundingClientRect().width || 287;
 await wait(30); /* lascia respirare il telefono tra un blocco e l'altro */
 cvs.push(await html2canvas(node, {backgroundColor: '#ffffff', scale: DOTS / w, useCORS: true, logging: false, imageTimeout: 4000, removeContainer: true, onclone: prepClone}));
 }
 tickets.push(cvs);
 }
 return sendToRawBT(tickets); /* b38.43: la coda aspetta la fine dell'invio */
 }
 if(isOn()) setTimeout(function(){ loadH2C().catch(function(){}); }, 3000); /* precarico: la prima stampa non aspetta la rete */
 function testPrint(){
 var c = document.createElement('canvas'); c.width = DOTS; c.height = 190;
 var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, DOTS, 190); x.fillStyle = '#000'; x.textAlign = 'center';
 x.font = '900 46px Arial'; x.fillText('BUONA PIZZA', DOTS / 2, 70);
 x.font = '700 32px Arial'; x.fillText('Stampa termica OK', DOTS / 2, 118);
 x.font = '24px Arial'; x.fillText(new Date().toLocaleString('it-IT'), DOTS / 2, 160);
 sendToRawBT([[c]]);
 }
 var busy = false;
 window.__bpBrowserPrint = window.bpPrintReceiptWindowBase; /* v47: fallback leggero (window.print) senza html2canvas; b35: punta alla base */
 if(typeof bpAddPrintReceiptLayer !== 'function') console.error('[bp] bpAddPrintReceiptLayer mancante: stampa termica RawBT non attiva');
 else bpAddPrintReceiptLayer(10, function(format, next){
 if(format !== '80mm' || !isOn() || busy) return next(format);
 busy = true;
 var po = null; try{ po = currentPrintedOrder; }catch(e){}
 return thermalPrint().then(function(){
 try{ if(po && /^\d+$/.test(String(po.id)) && normStatus(po.status) === 'Nuovo'){ updateOrderStatus(po.id, 'In preparazione'); } }catch(e){}
 return wait(900);
 }).catch(function(e){
 console.warn('[bp] thermal', e);
 try{ ssToast('Stampa termica non riuscita: ' + (e && e.message ? e.message : e) + ' - uso la stampa normale', true); }catch(x){}
 try{ next(format); }catch(x){}
 }).then(function(){
 busy = false;
 try{ window.dispatchEvent(new Event('afterprint')); }catch(e){}
 });
 });
 function paint(b){
 var on = isOn();
 b.classList.toggle('ap-on', on); b.classList.toggle('ap-off', !on);
 b.style.setProperty('background', on ? '#16794b' : '#b42318', 'important');
 }
 function place(){
 var ap = document.getElementById('autoPrintToggleBtn'); if(!ap) return;
 var b = document.getElementById('thermalToggleBtn');
 if(!b){
 b = document.createElement('button'); b.type = 'button'; b.id = 'thermalToggleBtn'; b.className = 'secondary btn-sm';
 b.title = 'Stampa termica 80mm (RawBT)'; b.style.cssText = 'font-weight:900;margin-left:6px;cursor:pointer';
 paint(b);
 b.onclick = function(){
 var next = !isOn(); try{ localStorage.setItem(KEY, next ? '1' : '0'); }catch(e){}
 paint(b); if(next){ try{ testPrint(); }catch(e){ console.warn(e); } }
 };
 }
 if(ap.nextSibling !== b) ap.insertAdjacentElement('afterend', b);
 }
 [300, 1000, 2500, 5000, 8000].forEach(function(ms){ setTimeout(place, ms); });
 if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', place); else place(); /* b38.151: الزرار من أول رسم */
})();