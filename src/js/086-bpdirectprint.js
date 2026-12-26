
(function(){
 /* STAMPA DIRETTA ESC/POS (testo) — senza RawBT e senza finestra di stampa.
 Ricevuta + comanda cucina + Report Z vengono scritti come TESTO nativo della stampante
 (font della stampante, nitido e veloce), le emoji diventano parole.
 Collegamento: USB (WebUSB), Bluetooth BLE (Web Bluetooth) o Seriale/COM (Web Serial).
 Se la stampa diretta non e' attiva o non riesce, si torna al metodo di prima (RawBT / stampa del browser). */
 if(window.__bpDirect) return; window.__bpDirect = 1;

 var CK = 'bp_direct_cfg', EK = 'bp_direct';
 var DEF = {cols: 42, cp: 'cp858', qr: 1, kitchen: 1, baud: 9600, transport: '', kanji: 1, bleChunk: 100, usbKey: '', bleName: '', fs: 1, ns: 'std', dots: 576};
 var cfg = (function(){ try{ return Object.assign({}, DEF, JSON.parse(localStorage.getItem(CK) || '{}')); }catch(e){ return Object.assign({}, DEF); } })();
 function save(){ try{ localStorage.setItem(CK, JSON.stringify(cfg)); }catch(e){} }
 /* v97: migrazione una tantum 48 -> 42 colonne (80 mm) */
 try{ if(cfg.cols === 48 && localStorage.getItem('bp_cols42') !== '1'){ cfg.cols = 42; localStorage.setItem('bp_cols42', '1'); save(); } }catch(e){}
 function enabled(){ try{ return localStorage.getItem(EK) === '1'; }catch(e){ return false; } }
 function setEnabled(v){
 try{ localStorage.setItem(EK, v ? '1' : '0'); }catch(e){}
 if(v){ /* v47: la modalita' immagine (html2canvas) e' la causa del telefono lento: si spegne */
 try{
 localStorage.setItem('bp_thermal', '0');
 var tb = document.getElementById('thermalToggleBtn');
 if(tb){ tb.classList.remove('ap-on'); tb.classList.add('ap-off'); tb.style.setProperty('background', '#b42318', 'important'); }
 }catch(e){}
 }
 paint();
 }
 function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
 function toast(m, err){ try{ if(typeof ssToast === 'function'){ ssToast(m, !!err); return; } }catch(e){} try{ console.warn('[bp-direct]', m); }catch(e){} }
 function rep(ch, n){ var s = ''; n = Math.max(0, n | 0); while(s.length < n) s += ch; return s.slice(0, n); }

 /* ================= codifica caratteri (code page della stampante) ================= */
 var T858 = {}, T437 = {};
 (function(){
 var seq = '\u00C7\u00FC\u00E9\u00E2\u00E4\u00E0\u00E5\u00E7\u00EA\u00EB\u00E8\u00EF\u00EE\u00EC\u00C4\u00C5' +
 '\u00C9\u00E6\u00C6\u00F4\u00F6\u00F2\u00FB\u00F9\u00FF\u00D6\u00DC\u00F8\u00A3\u00D8\u00D7\u0192' +
 '\u00E1\u00ED\u00F3\u00FA\u00F1\u00D1\u00AA\u00BA\u00BF\u00AE\u00AC\u00BD\u00BC\u00A1\u00AB\u00BB';
 for(var i = 0; i < seq.length; i++){
 var b = 0x80 + i, ch = seq.charAt(i);
 T858[ch] = b;
 if(b !== 0x9B && b !== 0x9D && b !== 0x9E && b !== 0xA9) T437[ch] = b; /* byte diversi in CP437 */
 }
 var X858 = {'\u00C0': 0xB7, '\u00C1': 0xB5, '\u00C2': 0xB6, '\u00C8': 0xD4, '\u00CA': 0xD2, '\u00CB': 0xD3, '\u00CC': 0xDE, '\u00CD': 0xD6, '\u00CE': 0xD7, '\u00CF': 0xD8,
 '\u00D2': 0xE3, '\u00D3': 0xE0, '\u00D4': 0xE2, '\u00D9': 0xEB, '\u00DA': 0xE9, '\u00DB': 0xEA, '\u20AC': 0xD5};
 var XB = {'\u00B0': 0xF8, '\u00B1': 0xF1, '\u00DF': 0xE1, '\u00B5': 0xE6};
 /* b38.495: la stampante del locale resta in CP437: le maiuscole accentate uscivano come segni strani (METÀ). Le minuscole hanno lo stesso byte; le maiuscole escono senza accento */
 T858['\u20AC'] = X858['\u20AC'];
 Object.keys(XB).forEach(function(k){ T858[k] = XB[k]; T437[k] = XB[k]; });
 T858['\u2514'] = T437['\u2514'] = 0xC0; T858['\u2500'] = T437['\u2500'] = 0xC4; /* v24: └ ─ (INCL. MENU) */
 })();
 function encByte(ch, cp){
 var c = ch.charCodeAt(0);
 if(c < 0x80) return c >= 0x20 ? c : 0x20;
 if(cp === 'cp1252'){ if(c >= 0xA0 && c <= 0xFF) return c; if(c === 0x20AC) return 0x80; }
 var t = cp === 'cp858' ? T858 : (cp === 'cp437' ? T437 : null);
 if(t && t[ch] != null) return t[ch];
 var b = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
 if(b.length && b.charCodeAt(0) < 0x80 && b !== ch) return b.charCodeAt(0);
 return 0x3F;
 }

 /* b38.43: testo -> byte della code page (ESC t): usa sanitizeEscPosText, EUR = 0xD5 in CP858, accenti italiani dalla tabella, il resto ASCII sicuro */
 window.encodeEscPosText = function(s, cp){
 cp = cp || (typeof cfg !== 'undefined' && cfg && cfg.cp) || 'cp858';
 s = window.sanitizeEscPosText ? window.sanitizeEscPosText(s) : String(s == null ? '' : s);
 if(cp !== 'cp858' && cp !== 'cp1252') s = s.replace(/\u20AC/g, 'EUR ');
 var out = [], i, ch;
 for(i = 0; i < s.length; i++){ ch = s.charAt(i); out.push(ch === '\n' ? 10 : encByte(ch, cp)); }
 return out;
 };
 /* emoji -> parola adatta (quelle senza parola vengono tolte) */
 var EMO = [[/\u{1F355}/gu, 'PIZZA'], [/\u{1F35F}/gu, 'PATATINE'], [/\u{1F964}/gu, 'BEVANDE'], [/\u{1F959}/gu, 'KEBAB'], [/\u{1F370}/gu, 'DOLCI'], [/\u{1F364}/gu, 'FRITTI'],
 [/\u{1FAD3}/gu, 'PIADINA'], [/\u{1F6F5}/gu, 'CONSEGNA'], [/\u{1F6CD}/gu, 'ASPORTO'], [/\u23F0/gu, 'ORARIO'], [/\u{1F464}/gu, 'CLIENTE'], [/\u{1F4DE}/gu, 'TEL.'],
 [/\u{1F4CD}/gu, 'INDIRIZZO'], [/\u{1F4DD}/gu, 'NOTA'], [/\u26A0/gu, 'ATTENZIONE'], [/\u{1F969}/gu, 'CARNE'], [/\u{1F37D}/gu, 'TAVOLO'], [/\u270F/gu, 'MODIFICA'],
 [/\u{1F4B6}/gu, 'CONTANTI'], [/\u{1F4B3}/gu, 'CARTA'], [/\u{1F345}/gu, 'POMODORO'], [/\u{1F9C0}/gu, 'MOZZARELLA'], [/[\u2714\u2713]/gu, 'OK']];
 var PUN = [[/[\u2018\u2019\u02BC]/g, "'"], [/[\u201C\u201D]/g, '"'], [/[\u2013\u2014\u2212\uFF0D]/g, '-'], [/[\u00B7\u2022]/g, '-'], [/\u00D7/g, 'x'], [/\u2026/g, '...'],
 [/\u00BD/g, '1/2'], [/\u2153/g, '1/3'], [/\u00BC/g, '1/4'], [/\u2154/g, '2/3'], [/\u00BE/g, '3/4'], [/\uFF0B/g, '+'], [/[\u00A0\u202F\u2009]/g, ' '], [/[\u2192\u25B6\u279C]/g, '>']];
 var STRIP = /[\u{1F000}-\u{1FAFF}\u{2190}-\u{21FF}\u{2300}-\u{23FF}\u{2460}-\u{27BF}\u{2900}-\u{2BFF}\u{FE00}-\u{FE0F}\u{200D}\u{20E3}]/gu;
 function cleanTxt(s, cp, words){
 s = String(s == null ? '' : s).replace(/[\u{FE00}-\u{FE0F}\u{200D}\u{20E3}]/gu, '');
 if(words !== false) EMO.forEach(function(e){ s = s.replace(e[0], ' ' + e[1] + ' '); });
 s = s.replace(STRIP, '');
 if(window.sanitizeEscPosText && !(window.bpLegacyPrint && window.bpLegacyPrint())) s = window.sanitizeEscPosText(s); /* b38.43: niente byte di controllo / emoji / surrogati */
 PUN.forEach(function(e){ s = s.replace(e[0], e[1]); });
 if(cp !== 'cp858' && cp !== 'cp1252') s = s.replace(/\u20AC/g, 'EUR ');
 if(cp !== 'cp858' && cp !== 'cp437') s = s.replace(/\u2514\u2500?/g, '+-').replace(/\u2500/g, '-');
 return s.replace(/[\r\n\t]+/g, ' ').replace(/ {2,}/g, ' ').trim();
 }

 /* ================= a capo intelligente ================= */
 function wrapText(s, w1, wN, ind){
 ind = ind || 0; w1 = Math.max(4, w1); wN = Math.max(4, wN);
 var words = String(s).split(' '), lines = [], cur = '', lim = w1, pre = '';
 function next(){ pre = rep(' ', ind); lim = Math.max(4, wN - ind); }
 words.forEach(function(wd){
 while(wd.length > lim){
 if(cur){ lines.push(pre + cur); cur = ''; next(); }
 lines.push(pre + wd.slice(0, lim)); wd = wd.slice(lim); next();
 }
 if(!cur) cur = wd;
 else if((cur + ' ' + wd).length <= lim) cur += ' ' + wd;
 else { lines.push(pre + cur); next(); cur = wd; }
 });
 if(cur || !lines.length) lines.push(pre + cur);
 return lines;
 }


 /* v98: nome articolo a "penna" (Patrick Hand) come piccola immagine raster GS v 0; il resto resta testo ESC/POS */
 var PEN = {ready: false, fam: 'BPPen'};
 (function(){ try{
 if(!window.FontFace || !window.__BP_PEN_B64) return;
 var bin = atob(window.__BP_PEN_B64), u = new Uint8Array(bin.length);
 for(var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
 var ff = new FontFace(PEN.fam, u.buffer);
 ff.load().then(function(f){ document.fonts.add(f); PEN.ready = true; }).catch(function(){});
 }catch(e){} })();
 function penRow(qty, name, price, w, big){
 /* w = punti di larghezza carta (multiplo di 8). Ritorna {bytes, lines} oppure null (fallback testo) */
 try{
 if(!PEN.ready) return null;
 var c = document.createElement('canvas'), x = c.getContext('2d');
 var fz = big ? 36 : 30, lh = Math.round(fz * 1.18), qw = Math.round(fz * 1.9), pw = price ? Math.round(fz * 3.6) : 0;
 var nw = w - qw - pw - 6;
 x.font = fz + 'px ' + PEN.fam;
 var words = String(name).split(' '), lines = [], cur = '';
 words.forEach(function(wd){
 var t = cur ? cur + ' ' + wd : wd;
 if(x.measureText(t).width <= nw || !cur) cur = t; else { lines.push(cur); cur = wd; }
 });
 if(cur) lines.push(cur);
 var h = lines.length * lh + 6;
 c.width = w; c.height = h; x = c.getContext('2d');
 x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
 x.fillStyle = '#000'; x.strokeStyle = '#000'; x.lineWidth = 0.9; x.textBaseline = 'alphabetic';
 x.font = fz + 'px ' + PEN.fam;
 lines.forEach(function(t, k){
 var y = 3 + lh * k + Math.round(fz * 0.92);
 if(k === 0){ x.fillText(qty, 2, y); x.strokeText(qty, 2, y); }
 x.fillText(t, qw, y); x.strokeText(t, qw, y);
 });
 if(price){
 x.font = 'bold ' + Math.round(fz * 0.95) + 'px "Courier New",Courier,monospace'; x.textAlign = 'right';
 x.fillText(price, w - 2, 3 + Math.round(fz * 0.92));
 }
 var d = x.getImageData(0, 0, w, h).data, bpr = w >> 3, out = new Array(bpr * h), r, cc, b, k2;
 for(r = 0; r < h; r++) for(cc = 0; cc < bpr; cc++){
 b = 0;
 for(k2 = 0; k2 < 8; k2++){ var o = ((r * w) + cc * 8 + k2) * 4; if(d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11 < 150) b |= (0x80 >> k2); }
 out[r * bpr + cc] = b;
 }
 var bytes = [0x1D, 0x76, 0x30, 0x00, bpr & 255, bpr >> 8, h & 255, h >> 8].concat(out);
 return {bytes: bytes, lines: lines};
 }catch(e){ return null; }
 }

 function penText(text, w, big, indPx){
 try{
 if(!PEN.ready) return null;
 var c = document.createElement('canvas'), x = c.getContext('2d');
 var fz = big ? 32 : 27, lh = Math.round(fz * 1.18), ind = indPx || 12;
 x.font = fz + 'px ' + PEN.fam;
 var m = String(text).trim().match(/^(>> )?[A-ZÀ-Ý*]+[A-ZÀ-Ý. ]*: /), hang = m ? Math.ceil(x.measureText(m[0]).width) : 0;
 var words = String(text).trim().split(' '), lines = [], cur = '', lim = w - ind - 4;
 words.forEach(function(wd){
 var t = cur ? cur + ' ' + wd : wd, L = lines.length ? lim - hang : lim;
 if(x.measureText(t).width <= L || !cur) cur = t; else { lines.push(cur); cur = wd; }
 });
 if(cur) lines.push(cur);
 var h = lines.length * lh + 4;
 c.width = w; c.height = h; x = c.getContext('2d');
 x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
 x.fillStyle = '#000'; x.strokeStyle = '#000'; x.lineWidth = 0.8; x.font = fz + 'px ' + PEN.fam; x.textBaseline = 'alphabetic';
 lines.forEach(function(t, k){ var y = 2 + lh * k + Math.round(fz * 0.92), px = ind + (k ? hang : 0); x.fillText(t, px, y); x.strokeText(t, px, y); });
 var d = x.getImageData(0, 0, w, h).data, bpr = w >> 3, out = new Array(bpr * h), r, cc, b, k2;
 for(r = 0; r < h; r++) for(cc = 0; cc < bpr; cc++){
 b = 0;
 for(k2 = 0; k2 < 8; k2++){ var o = ((r * w) + cc * 8 + k2) * 4; if(d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11 < 150) b |= (0x80 >> k2); }
 out[r * bpr + cc] = b;
 }
 return {bytes: [0x1D, 0x76, 0x30, 0x00, bpr & 255, bpr >> 8, h & 255, h >> 8].concat(out), lines: lines, hang: hang};
 }catch(e){ return null; }
 }

 /* ================= costruttore ESC/POS ================= */
 function Doc(c){
 c = c || {};
 this.cols = c.cols || 42; this.cp = c.cp || 'cp858'; this.buf = []; this.pv = []; this.pl = '';
 this.fb = false; this.mw = 1; this.al = 0; this.qr = c.qr !== 0; this.words = true;
 this.raw([0x1B, 0x40]); /* reset */
 if(this.cols === 42) this.raw([0x1B, 0x20, 0x01]); /* ESC SP 1: +1 punto tra i caratteri (13 dot x 42 = 546 <= 576, nessun taglio) */
 if(c.kanji) this.raw([0x1C, 0x2E]); /* esce dalla modalita' cinese (solo se richiesto) */
 this.raw([0x1B, 0x52, 0x00]); /* set caratteri internazionale: USA (niente sostituzioni) */
 this.raw([0x1B, 0x74, this.cp === 'cp858' ? 19 : (this.cp === 'cp1252' ? 16 : 0)]); /* code page */
 }
 Doc.prototype.raw = function(a){ this._k = null; for(var i = 0; i < a.length; i++) this.buf.push(a[i] & 255); return this; };
 Doc.prototype.W = function(){ return Math.max(8, Math.floor((this.fb ? Math.floor(this.cols * 4 / 3) : this.cols) / this.mw)); };
 Doc.prototype.c = function(s){ return cleanTxt(s, this.cp, this.words); };
 Doc.prototype.st = function(s){
 s = s || {};
 var a = s.a === 'c' ? 1 : (s.a === 'r' ? 2 : 0), w = Math.min(8, Math.max(1, s.w || 1)), h = Math.min(8, Math.max(1, s.h || 1));
 var __key = [a, s.b ? 1 : 0, w, h, s.r ? 1 : 0, s.f === 'B' ? 1 : 0, s.u ? 1 : 0].join(',');
 if(!(this.dd && this._k === __key)){ this.raw([0x1B, 0x61, a, 0x1B, 0x45, s.b ? 1 : 0, 0x1D, 0x21, ((w - 1) << 4) | (h - 1), 0x1D, 0x42, s.r ? 1 : 0, 0x1B, 0x4D, s.f === 'B' ? 1 : 0, 0x1B, 0x2D, s.u ? 1 : 0]); this._k = __key; }
 this.mw = w; this.fb = s.f === 'B'; this.al = a;
 return this;
 };
 Doc.prototype.put = function(s, nolf){
 var chars = Array.from(String(s)), i;
 for(i = 0; i < chars.length; i++){ this.buf.push(encByte(chars[i], this.cp)); this.pl += chars[i]; }
 if(!nolf){
 this.buf.push(0x0A);
 var w = this.W(), len = this.pl.length, pad = this.al === 1 ? Math.max(0, Math.floor((w - len) / 2)) : (this.al === 2 ? Math.max(0, w - len) : 0);
 this.pv.push(rep(' ', pad) + this.pl); this.pl = '';
 }
 return this;
 };
 /* testo a capo; gli spazi iniziali di s sono l'indentazione, ind = rientro assoluto delle righe successive */
 Doc.prototype.p = function(s, style, ind){
 this.st(style); var w = this.W(), self = this;
 s = String(s == null ? '' : s);
 var lead = Math.min(w - 8, (s.match(/^ */) || [''])[0].length), pad = rep(' ', lead);
 wrapText(this.c(s), w - lead, w - lead, Math.max(0, (ind || 0) - lead)).forEach(function(l){ self.put(pad + l); });
 return this;
 };
 /* elenco di celle su piu' righe senza spezzare una cella a meta' */
 Doc.prototype.cells = function(arr, sep, style){
 this.st(style); var w = this.W(), line = '', self = this;
 arr.forEach(function(c){
 c = self.c(c);
 if(line && (line + sep + c).length > w){ self.put(line); line = c; } else line = line ? line + sep + c : c;
 });
 if(line) this.put(line);
 return this;
 };
 Doc.prototype.blank = function(n){ this.st({}); for(var i = 0; i < (n || 1); i++) this.put(''); return this; };
  /* piccolo spazio verticale in punti (ESC J n), senza sprecare una riga intera */
  Doc.prototype.gap = function(n){ this.st({}); this.raw([0x1B, 0x4A, Math.max(1, Math.min(255, n | 0))]); return this; };
  /* intestazione di sezione NON in negativo (grassetto grande sottolineato): il nero resta solo per PRIMA FORNO / DOPO FORNO */
  Doc.prototype.hdr = function(l, r, style){
    this.st(Object.assign({b: 1, h: 2, u: 1}, style || {}));
    var w = this.W(); l = this.c(l); r = (r == null || r === '') ? '' : this.c(r);
    l = rep(' ', 2) + l; if(r) r = r + rep(' ', 2);
    if(l.length + r.length + 1 > w) l = l.slice(0, Math.max(1, w - r.length - 1));
    return this.put(l + rep(' ', w - l.length - r.length) + r);
  };
 Doc.prototype.rule = function(ch, style){ this.st(style); return this.put(rep(ch || '-', this.W())); };
 /* barra a tutta larghezza in negativo (bianco su nero) */
 Doc.prototype.bar = function(l, r, style){
 style = Object.assign({}, style || {}, {r: 1}); this.st(style);
 var w = this.W(), self = this; l = this.c(l); r = (r == null || r === '') ? '' : this.c(r);
 if(style.c){
 var lines = wrapText(l, w - 2, w - 2, 0);
 lines.forEach(function(t){ var lp = Math.floor((w - t.length) / 2); self.put(rep(' ', lp) + t + rep(' ', w - lp - t.length)); });
 return this;
 }
 var pd = Math.max(0, style.pad | 0); /* v95: rientro dai bordi */
 if(pd){ l = rep(' ', pd) + l; if(r) r = r + rep(' ', pd); }
 if(l.length + r.length + 1 > w) l = l.slice(0, Math.max(1, w - r.length - 1));
 return this.put(l + rep(' ', w - l.length - r.length) + r);
 };
 /* sinistra + destra (importo) con a capo del testo lungo */
 Doc.prototype.lr = function(l, r, style, hang){
 this.st(style); var w = this.W(), self = this; l = this.c(l); r = this.c(r);
 if(!r){ wrapText(l, w, w, hang || 0).forEach(function(t){ self.put(t); }); return this; }
 var avail = w - r.length - 1;
 if(avail < 6){ wrapText(l, w, w, hang || 0).forEach(function(t){ self.put(t); }); this.st(Object.assign({}, style || {}, {a: 'r'})); return this.put(r); }
 var lines = wrapText(l, avail, w, hang || 0);
 lines.forEach(function(t, k){ if(k === 0) self.put(t + rep(' ', w - t.length - r.length) + r); else self.put(t); });
 return this;
 };
 /* v10: riga in negativo (bianco su nero) a tutta larghezza per SENZA / EXTRA / NOTE: si vede subito, niente evidenziatore */
 Doc.prototype.inv = function(text, style){
 this.st(Object.assign({}, style || {}, {r: 1}));
 var w = this.W(), self = this, t = this.c(String(text == null ? '' : text).replace(/^\s+/, ''));
 wrapText(t, Math.max(6, w - 2), Math.max(6, w - 2), 2).forEach(function(l, k){ var ln = ' ' + l; if(ln.length > w) ln = ln.slice(0, w); self.put(ln + rep(' ', Math.max(0, w - ln.length))); });
 return this;
 };
 /* v12: riga con triangolo di pericolo disegnato (immagine raster, non emoji: le stampanti termiche non stampano le emoji) */
 Doc.prototype.warn = function(text){
 var t = this.c(String(text == null ? '' : text).replace(/^\s+/, '')), w = Number(cfg.dots) || 576;
 try{
 var fz = 30, lh = 36, ic = 34, pad = 8, c = document.createElement('canvas'), x = c.getContext('2d'), fnt = 'bold ' + fz + 'px Arial, Helvetica, sans-serif';
 x.font = fnt; var lim = w - 2 * (ic + pad * 2), words = t.split(' '), lines = [], cur = '';
 words.forEach(function(wd){ var tt = cur ? cur + ' ' + wd : wd; if(x.measureText(tt).width <= lim || !cur) cur = tt; else { lines.push(cur); cur = wd; } });
 if(cur) lines.push(cur);
 var h = Math.max(lines.length * lh, ic) + 8; c.width = w; c.height = h; x = c.getContext('2d');
 x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
 function tri(cx, cy){ x.fillStyle = '#000'; x.beginPath(); x.moveTo(cx, cy - ic / 2); x.lineTo(cx + ic / 2, cy + ic / 2 - 2); x.lineTo(cx - ic / 2, cy + ic / 2 - 2); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.fillRect(cx - 2.5, cy - 5, 5, 13); x.fillRect(cx - 2.5, cy + 11, 5, 5); }
 var cy = h / 2;
 var kind = /^\s*(?:>>\s*)?SENZA\b/i.test(t) ? 'no' : (/^\s*(?:>>\s*)?EXTRA\b/i.test(t) ? 'plus' : 'tri');
 function ico(cx, cy2){
 if(kind === 'no'){
 x.strokeStyle = '#000'; x.lineWidth = 6; x.lineCap = 'butt';
 x.beginPath(); x.arc(cx, cy2, ic / 2 - 2, 0, Math.PI * 2); x.stroke();
 x.beginPath(); x.moveTo(cx - ic * 0.32, cy2 - ic * 0.32); x.lineTo(cx + ic * 0.32, cy2 + ic * 0.32); x.stroke();
 } else if(kind === 'plus'){
 x.fillStyle = '#000'; var th = 11, L = ic + 2;
 x.fillRect(cx - L / 2, cy2 - th / 2, L, th); x.fillRect(cx - th / 2, cy2 - L / 2, th, L);
 } else tri(cx, cy2);
 }
 ico(pad + ic / 2, cy); ico(w - pad - ic / 2, cy);
 x.font = fnt; x.fillStyle = '#000'; x.strokeStyle = '#000'; x.lineWidth = 1; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
 var y0 = (h - lines.length * lh) / 2;
 lines.forEach(function(l, k){ var yy = y0 + lh * k + fz * 0.9; x.fillText(l, w / 2, yy); x.strokeText(l, w / 2, yy); });
 var d = x.getImageData(0, 0, w, h).data, bpr = w >> 3, out = new Array(bpr * h), r, cc, b, k2;
 for(r = 0; r < h; r++) for(cc = 0; cc < bpr; cc++){ b = 0; for(k2 = 0; k2 < 8; k2++){ var o = ((r * w) + cc * 8 + k2) * 4; if(d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11 < 150) b |= (0x80 >> k2); } out[r * bpr + cc] = b; }
 this.st({}); this.raw([0x1D, 0x76, 0x30, 0x00, bpr & 255, bpr >> 8, h & 255, h >> 8].concat(out)); this.raw([0x0A]);
 var self = this; lines.forEach(function(l){ self.pv.push('/!\\ ' + l + ' /!\\'); });
 return this;
 }catch(e){ return this.p('/!\\ ' + t + ' /!\\', {b: 1, h: 2}); }
 };
 /* v99: riga di dettaglio (SENZA / EXTRA / NOTE) a penna. true = stampata, false = usare d.p() */
 Doc.prototype.penP = function(text, style){
 if((cfg.ns || 'std') !== 'pen' || (style && (style.w > 1 || style.f === 'B'))) return false;
 var pr = penText(this.c(text), Number(cfg.dots) || 576, !!(style && style.h > 1), style && style.gx);
 if(!pr) return false;
 this.st({}); this.raw(pr.bytes); this.raw([0x0A]);
 var self = this; pr.lines.forEach(function(t, k){ self.pv.push((k ? rep(' ', 8) : ' ') + t); });
 return true;
 };
 /* b38.63: riga SENZA / EXTRA / NOTE a penna con icona (cerchio barrato, +, =, !) come piccola immagine raster, larga quanto serve. true = stampata */
 Doc.prototype.penSign = function(tag, text){
 try{
 if(PEN_LIGHT && tag === 'EXTRA') return false; /* b38.106: ordine lungo = penna solo per SENZA e note, gli EXTRA restano in testo grande */
 if(!PEN.ready || PEN_CAP <= 0 || (this._penB || 0) > PEN_CAP){ this._penFail = true; return false; } /* b38.70: budget piccolo per ricevuta (la stampante perde byte sui lavori lunghi) */ /* b38.68: tetto sulle immagini per ricevuta (oltre = testo grande come Ibrido 2), cosi' il lavoro resta piccolo */
 var W = Number(cfg.dots) || 576, fz = 40, lh = 46, ic = 32, pad = 8, plain = (tag === 'PLAIN'), ind = plain ? pad : ic + pad * 2 + 2, t = this.c(String(text == null ? '' : text));
 var c = document.createElement('canvas'), x = c.getContext('2d');
 x.font = fz + 'px ' + PEN.fam;
 var lim = W - ind - 6, words = t.split(' '), lines = [], cur = '', mw = 0;
 words.forEach(function(wd){ var tt = cur ? cur + ' ' + wd : wd; if(x.measureText(tt).width <= lim || !cur) cur = tt; else { lines.push(cur); cur = wd; } });
 if(cur) lines.push(cur);
 lines.forEach(function(l){ mw = Math.max(mw, x.measureText(l).width); });
 var w = Math.min(W, Math.ceil((ind + mw + 10) / 8) * 8), h = lines.length * lh + 8;
 c.width = w; c.height = h; x = c.getContext('2d');
 x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
 var cx = pad + ic / 2, cy = 4 + lh / 2;
 x.strokeStyle = '#000'; x.fillStyle = '#000'; x.lineCap = 'butt';
 if(plain){} else if(tag === 'SENZA'){ x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, ic / 2 - 2, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(cx - ic * 0.32, cy - ic * 0.32); x.lineTo(cx + ic * 0.32, cy + ic * 0.32); x.stroke(); }
 else if(tag === 'EXTRA'){ var th = 10, L = ic; x.fillRect(cx - L / 2, cy - th / 2, L, th); x.fillRect(cx - th / 2, cy - L / 2, th, L); }
 else if(tag === 'SOLO'){ x.fillRect(cx - ic / 2, cy - 9, ic, 6); x.fillRect(cx - ic / 2, cy + 3, ic, 6); }
 else { x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, ic / 2 - 2, 0, Math.PI * 2); x.stroke(); x.fillRect(cx - 2.5, cy - 9, 5, 11); x.fillRect(cx - 2.5, cy + 5, 5, 5); }
 x.font = fz + 'px ' + PEN.fam; x.textBaseline = 'alphabetic'; x.lineWidth = 1.1;
 lines.forEach(function(l, k){ var y = 4 + lh * k + Math.round(fz * 0.92); x.fillText(l, ind, y); x.strokeText(l, ind, y); });
 var d = x.getImageData(0, 0, w, h).data, bpr = w >> 3, out = new Array(bpr * h), r, cc, b, k2;
  for(r = 0; r < h; r++) for(cc = 0; cc < bpr; cc++){ b = 0; for(k2 = 0; k2 < 8; k2++){ var o = ((r * w) + cc * 8 + k2) * 4; if(d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11 < 150) b |= (0x80 >> k2); } out[r * bpr + cc] = b; }
 /* b38.106: immagine leggera (meno di meta' dei byte): via le righe bianche sopra e sotto, due righe unite in una e la stampante raddoppia l'altezza (GS v 0, m = 2) */
 var ink = function(y){ for(var q = 0; q < bpr; q++) if(out[y * bpr + q]) return true; return false; }, y0 = 0, y1 = h - 1;
 while(y0 < y1 && !ink(y0)) y0++; while(y1 > y0 && !ink(y1)) y1--;
 var hh = Math.ceil((y1 - y0 + 1) / 2), half = new Array(bpr * hh);
 for(r = 0; r < hh; r++) for(cc = 0; cc < bpr; cc++){ var ya = y0 + r * 2; half[r * bpr + cc] = out[ya * bpr + cc] | (ya + 1 <= y1 ? out[(ya + 1) * bpr + cc] : 0); }
 if((this._penB || 0) + half.length > PEN_CAP + 1200){ this._penFail = true; return false; } this._penB = (this._penB || 0) + half.length; this.st({}); this.raw([0x1D, 0x76, 0x30, 0x02, bpr & 255, bpr >> 8, hh & 255, hh >> 8].concat(half)); this.raw([0x0A]);
 var self = this, pre = {SENZA: '(/) ', EXTRA: '++ ', SOLO: '= ', PLAIN: ''}[tag] || '! ';
 lines.forEach(function(l, k){ self.pv.push((k ? '    ' : pre) + l); });
 return true;
 }catch(e){ this._penFail = true; return false; }
 };
 /* v97: riga articolo a colonne fisse: qty (4) | nome (cols-4-8) | prezzo (8, a destra). A capo sotto il nome, mai sotto la quantita'. */
 Doc.prototype.item = function(qty, name, price, style, qw, pw){
 qw = qw || 4; pw = price ? (pw || 8) : 0;
 var ns = cfg.ns || 'std';
 if(ns === 'thin') style = Object.assign({}, style || {}, {b: 0});
 if(ns === 'pen' && !(style && (style.w > 1 || style.f === 'B'))){
 var pr = penRow(String(qty), this.c(name), price ? String(price).trim() : '', Number(cfg.dots) || 576, !!(style && style.h > 1));
 if(pr){
 this.st({});
 this.raw(pr.bytes); this.raw([0x0A]);
 var self0 = this, ww = this.W();
 pr.lines.forEach(function(t, k){ var l = (k ? rep(' ', qw) : (String(qty) + rep(' ', qw)).slice(0, qw)) + t; if(k === 0 && price){ l += rep(' ', Math.max(1, ww - l.length - String(price).trim().length)) + String(price).trim(); } self0.pv.push(l); });
 return this;
 }
 }
 this.st(style); var w = this.W(), self = this;
 if(w < qw + pw + 10){ return this.lr(String(qty) + ' ' + name, price, style, qw); }
 var nw = w - qw - pw; qty = this.c(qty); name = this.c(name); price = price ? this.c(price) : '';
 var q = (qty.length >= qw ? qty.slice(0, qw - 1) : qty); q = q + rep(' ', qw - q.length);
 var lines = wrapText(name, nw, nw, 0);
 lines.forEach(function(t, k){
 var left = (k === 0 ? q : rep(' ', qw)) + t;
 if(k === 0 && pw){ self.put(left + rep(' ', Math.max(0, w - left.length - price.length)) + price); }
 else self.put(left);
 });
 return this;
 };
 /* "Etichetta: valore" con il valore in evidenza e a capo allineato */
 Doc.prototype.kv = function(label, val, vStyle, lw){
 lw = lw || 11; label = this.c(label); val = this.c(val); if(!val) return this;
 this.st({}); var w = this.W(), self = this;
 var vs = Object.assign({b: 1}, vStyle || {}), vw = Math.floor((w - lw) / (vs.w || 1));
 var lines = wrapText(val, vw, vw, 0);
 this.st({}); this.put((label + rep(' ', lw)).slice(0, lw), true);
 this.st(vs); this.put(lines[0]);
 for(var i = 1; i < lines.length; i++){ this.st({}); this.put(rep(' ', lw), true); this.st(vs); this.put(lines[i]); }
 return this;
 };
 Doc.prototype.qrCode = function(url, size){
 var data = []; String(url).split('').forEach(function(ch){ data.push(ch.charCodeAt(0) & 255); });
 var n = data.length + 3;
 this.st({a: 'c'});
 this.raw([0x1D, 0x28, 0x6B, 4, 0, 49, 65, 50, 0]);
 this.raw([0x1D, 0x28, 0x6B, 3, 0, 49, 67, size || 6]);
 this.raw([0x1D, 0x28, 0x6B, 3, 0, 49, 69, 49]);
 this.raw([0x1D, 0x28, 0x6B, n & 255, n >> 8, 49, 80, 48].concat(data));
 this.raw([0x1D, 0x28, 0x6B, 3, 0, 49, 81, 48]);
 this.pv.push(' [ QR CODE ]');
 return this;
 };
 Doc.prototype.logo = function(){
 var L = null; try{ L = window.bpShop.logoRaster(Math.min(300, this.cols * 12)); }catch(e){}
 if(!L) return false;
 this.st({a: 'c'}); for(var i = 0; i < L.bands.length; i++) this.raw(Array.from(L.bands[i]));
 this.pv.push(' [ LOGO ]'); return true;
 };
 Doc.prototype.cut = function(){ this.st({}); this.raw([0x1B, 0x64, 4, 0x1D, 0x56, 0x42, 0x00]); this.pv.push(''); this.pv.push('- - - - - - - - taglio - - - - - - - -'); this.pv.push(''); return this; };
 Doc.prototype.bytes = function(){ this.st({}); return new Uint8Array(this.buf); };
 Doc.prototype.preview = function(){ return this.pv.join('\n'); };

 /* ================= formati ================= */
 function money(n){ var v = Math.round(Number(n || 0) * 100) / 100; return v.toFixed(2).replace('.', ','); }
 function eur(n){ return '\u20AC ' + money(n); }
 function two(n){ return (n < 10 ? '0' : '') + n; }
 function fmtWhen(v){ try{ var t = new Date(v); if(isNaN(t)) return ''; return two(t.getDate()) + '/' + two(t.getMonth() + 1) + '/' + t.getFullYear() + ' ' + two(t.getHours()) + ':' + two(t.getMinutes()); }catch(e){ return ''; } }
 function fmtHM(v){ try{ var t = new Date(v); return two(t.getHours()) + ':' + two(t.getMinutes()); }catch(e){ return ''; } }
 function up(a){ return a.map(function(x){ return String(x).toUpperCase(); }).join(', '); }
 function qtyOf(arr){ return arr.reduce(function(n, i){ return n + Number(i.quantity || 1); }, 0); }

 /* ================= dati di una riga ordine (stessa logica della ricevuta a video) ================= */
 function itemInfo(i){
 var R = {service: false, qty: Number(i.quantity || 1), title: '', head: '', gusti: null, solo: false, base: [], rem: [], add: [], notes: [], other: [], tag: '', vol: '', drink: ''};
 var parsed = splitProductAndMods(i.product_name), sz = String(i.size || '').toLowerCase();
 R.service = bpIsSvc(i.product_name) || sz === 'servizio';
 if(R.service){ R.title = R.head = String(i.product_name || ''); return R; }
 var isMaxi = sz === 'maxi', isDrink = false, volMl = 0, pr0 = null;
 try{ pr0 = bpRcFindProd(parsed.baseName); isDrink = bpRcIsDrink(parsed.baseName, pr0 ? pr0.category : ''); }catch(e){}
 if(isDrink){
 var desc = []; try{ if(pr0) desc = ingUnique(parseIngredients(pr0.description)); }catch(e){}
 var rest = [], extra = [];
 parsed.mods.forEach(function(m){ if(bpVolMl(m) > 0) extra.push(String(m).replace(/\s+/g, '')); else rest.push(m); });
 var all = desc.map(function(x){ return String(x).trim(); }).filter(Boolean);
 extra.forEach(function(x){ if(all.indexOf(x) < 0) all.push(x); });
 R.vol = all.join(' ');
 all.forEach(function(x){ volMl = Math.max(volMl, bpVolMl(x.replace(/\s+/g, ''))); });
 parsed = {baseName: parsed.baseName, mods: rest};
 }
 var big = false; try{ big = !isMaxi && (bpRcBigDrink(parsed.baseName) || (isDrink && volMl >= 1000)); }catch(e){}
 R.tag = isMaxi ? 'MAXI' : (sz === 'baby' ? 'BABY' : (big ? 'XL' : ''));
 var isMenuFlag = false; try{ isMenuFlag = !!(window.bpIsMenu && bpIsMenu(parsed)); }catch(e){}
 var mk = ''; try{ mk = bpRcMenuKind(parsed); }catch(e){}
 var g = null; try{ g = bpGustiInfo(parsed.baseName); }catch(e){}
 if(g){
 var fr = {2: '1/2', 3: '1/3', 4: '1/4'}[g.parts.length] || '';
 R.gusti = {fr: fr, unit: g.unit, parts: g.parts.map(function(nm, ix){ var ing = ''; try{ ing = bpGustiIng(nm); }catch(e){} return {name: nm, ing: ing, mods: (g.mods && g.mods[ix]) || []}; })};
 R.title = 'Pizza ' + g.label;
 } else {
 R.title = (isMenuFlag ? 'Menu ' : '') + parsed.baseName;
 }
 var ns = {}; try{ ns = bpRcNoteSet(); }catch(e){}
 parsed.mods.forEach(function(m){
 if(/^\+?\s*solo\b/i.test(m)){ R.solo = true; return; }
 if(/^senza\b/i.test(m)) R.rem.push(m.replace(/^senza\s+/i, '').trim());
 else if(m.charAt(0) === '+'){
 var n = m.replace(/^\+\s*/, '').trim();
 if(mk === 'flag' && /^(bibita|patatine)$/i.test(n)) return;
 if(mk && new RegExp('^(' + BP_DRINKS + ')$', 'i').test(n)){ R.drink = bpDrinkOf(['+ ' + n]).drink; return; } /* b38.333: riga a parte */
 (ns[ingNorm(n)] ? R.notes : R.add).push(n);
 } else R.other.push(m);
 });
 if(!R.solo){ try{ R.solo = bpSoloOf(parsed); }catch(e){} }
 R.soloKeep = []; if(R.solo){ try{ R.soloKeep = bpSoloKeepOf(parsed) || []; }catch(e){} }
 if(!isDrink && !g){
 try{
 var prod = bpRcFindProd(parsed.baseName);
 if(prod){
 var rn = R.rem.map(ingNorm); R.base = ingUnique(parseIngredients(prod.description)).filter(function(b){ return rn.indexOf(ingNorm(b)) < 0; });
 if(R.solo){ /* v95: SOLO CARNE = (pizza: salsa base + mozzarella) + carne, nient'altro */
 var LS2 = bpLogoSplit(R.base), pz = /pizz/i.test(parsed.baseName) || getProductKind(prod) === 'pizza';
 var skn = (R.soloKeep || []).map(ingNorm); R.base = R.base.filter(function(b, idx){ return bpIsMeat(b) || skn.indexOf(ingNorm(b)) >= 0 || (pz && (idx === LS2.t || idx === LS2.m)); });
 }
 }
 }catch(e){}
 }
 /* b38.172: integrale = tipo di impasto nella barra del formato, non più tra le aggiunte */
 if(window.bpIsInt && bpIsInt(i.product_name)){
 var isI = function(x){ return /^(impasto\s+)?integrale$/i.test(String(x).trim()); };
 R.add = R.add.filter(function(x){ return !isI(x); }); R.notes = R.notes.filter(function(x){ return !isI(x); });
 if(R.gusti) R.gusti.parts.forEach(function(p){ p.mods = bpNoInt(p.mods); });
 R.tag = (R.tag ? R.tag + ' ' : '') + 'INTEGRALE';
 }
 R.head = [R.title, R.tag, R.vol].filter(Boolean).join(' ');
 try{ R.menuRow = !g && (isMenuFlag || (typeof bpMenuUnits === 'function' && bpMenuUnits(i) > 0)); }catch(e){ R.menuRow = false; }
 if(i._bpNote && i._bpNote.length) i._bpNote.forEach(function(x){ R.notes.push(x); }); /* b38.335: ملاحظة الصنف من ملاحظة الأوردر */
 return R;
 }

 /* dettagli sotto l'articolo: ingredienti / senza / extra / note. kit = comanda cucina (testo piu' grande) */
 /* v48: dimensione testo ricevuta/comanda: 0 = normale, 1 = grande, 2 = molto grande (doppia altezza) */
 function nameSt(def){ try{ return window.bpShop.escStyle('name') || def; }catch(e){ return def; } }
 function fsLevel(){ var v = Number(cfg.fs); return isNaN(v) ? 1 : Math.max(0, Math.min(2, v)); }
 function detailLines(d, inf, kit){
 var fs = fsLevel(), ind = ' ', hang = ind.length + 7;
 var sm = fs >= 2 ? {b: 1, h: 2} : (fs === 1 ? (kit ? {b: 1, h: 2} : {b: 1}) : (kit ? {} : {f: 'B'})); /* ingredienti */
 var st = fs >= 2 ? {b: 1, h: 2} : {b: 1}; /* SENZA / EXTRA / NOTE */
 try{ var oi = window.bpShop.escStyle('ing'); if(oi) sm = oi; }catch(e){}
 function P(txt, style, hg){ if(!d.penP(txt, style)) d.p(txt, style, hg); }
 function PI(txt, style, hg){
 try{
 var hl = cfg.hl || 'inv', t = String(txt == null ? '' : txt).replace(/^\s+/, '');
 if(hl === 'off') return P(txt, style, hg);
 if(hl === 'box'){ d.rule('-', {b: 1}); d.p(t, {b: 1, h: 2}); d.rule('-', {b: 1}); return; }
 if(hl === 'big'){ d.p(t, {b: 1, w: 2, h: 2}); return; }
 if(hl === 'under'){ d.p(' ' + t, Object.assign({}, style || {}, {b: 1, u: 1})); return; }
 if(hl === 'warn'){ d.warn(t); return; }
 if(hl === 'arrow'){ d.p('>>> ' + t + ' <<<', {b: 1, h: 2}); return; }
 d.inv(txt, style);
 }catch(e){ P(txt, style, hg); }
 }
 var settings = loadSettings();
 var ingMode = settings && settings.ui && settings.ui.ingredientsMode ? settings.ui.ingredientsMode : 'clean';
 var showIng = ingMode === 'full';
 if(inf.gusti){
 /* compatto: i gusti uguali si raggruppano (3/4 TONNO E CIPOLLA + 1/4 MARGHERITA), senza righe di separazione */
 var gTot = inf.gusti.parts.length, gGrp = [], gMap = {};
 inf.gusti.parts.forEach(function(pt){
 var hasFr = false; try{ hasFr = bpGustiPartHasFries(pt.name, pt.mods); }catch(e){}
 var key = ingNorm(pt.name) + '|' + (pt.mods || []).join(',').toLowerCase() + '|' + (hasFr ? 1 : 0);
 if(gMap[key] == null){ gMap[key] = gGrp.length; gGrp.push({pt: pt, n: 0, hasFr: hasFr}); }
 gGrp[gMap[key]].n++;
 });
 if(gGrp.length){
 /* v-fix: nessuno spazio sotto «Pizza metà metà»: la descrizione sta subito sotto, allineata al nome */
 var gSeg = function(withFr){ return gGrp.map(function(gg){ return (gg.n + '/' + gTot) + ' ' + String(gg.pt.name).toUpperCase() + (withFr && gg.hasFr ? ' >> PATATINE' : ''); }); };
 var gInd = '    ', gx = (fsLevel() >= 1 ? 68 : 57);
 gSeg(true).forEach(function(sg){ P(gInd + sg, Object.assign({}, st, {gx: gx}), gInd.length + 6); });
 gGrp.forEach(function(gg){
 var gm = (gg.pt.mods || []).map(function(t){ t = String(t); return /^senza\s+/i.test(t) ? 'SENZA ' + t.replace(/^senza\s+/i, '').toUpperCase() : (t.charAt(0) === '+' ? 'EXTRA ' + t.replace(/^\+\s*/, '').toUpperCase() : t.toUpperCase()); });
 if(gm.length) PI(ind + '   >> ' + (gGrp.length > 1 ? String(gg.pt.name).toUpperCase() + ': ' : '') + gm.join(', '), st, ind.length + 6);
 if(gg.pt.ing && showIng) d.p(ind + ' ' + gg.pt.ing, sm, ind.length + 4);
 });
 }
 }
 var mk = kit ? '>> ' : '', hg = hang + (kit ? 3 : 0);
 if(inf.solo) PI(ind + mk + '*** ' + bpSoloText(inf.soloKeep) + ' ***', st);
 if(showIng && inf.base.length) d.p(ind + 'Ingr.: ' + inf.base.join(', '), sm, hang);
 if(!showIng && ingMode === 'compact' && inf.base.length) d.p(ind + '🍅🧀', sm, hang);
 if(inf.rem.length && !inf.solo) PI(ind + mk + 'SENZA: ' + up(inf.rem), st, hg);
 if(inf.add.length) PI(ind + mk + 'EXTRA: ' + up(inf.add), st, hg);
 if(inf.drink) d.p(ind + 'BIBITA: ' + String(inf.drink).toUpperCase(), sm, hang);
 if(inf.notes.length) PI(ind + mk + 'NOTE: ' + up(inf.notes), st, hg);
 inf.other.forEach(function(m){ PI(ind + mk + 'NOTE: ' + String(m).toUpperCase(), st, hg); });
 }

 function bpEscPaid(d, o){
  if(splitTimeAndNotes(o.notes).paid){ d.bar('PAGATO', '', {c: 1, b: 1, h: 2}); return; }
  if(!bpPosDue(o)) return;
  var t = 'PAGA CON POS', w = fitW(d, t, 2);
  d.rule('='); d.bar(' ', '', {c: 1, b: 1}); d.bar(t, '', {c: 1, b: 1, w: w, h: 2}); d.bar(' ', '', {c: 1, b: 1}); d.p(/consegna|domicilio/i.test(String(o.order_type || '')) ? '*** PORTA IL POS ***' : '*** DA INCASSARE COL POS ***', {a: 'c', b: 1, h: 2}); d.rule('=');
 }
 function fitW(d, txt, max){ var n = Math.max(1, d.c(txt).length); return Math.max(1, Math.min(max, Math.floor(d.cols / n))); }

 /* v95: sezione FRITTI unica e ordinata (singole / menu / sopra pizza / altri) */
 function friedDoc(d, P, noPrice){
 if(!P || !P.total) return;
 d.bar('FRITTI - DA FRIGGERE', String(P.total), {b: 1, h: 2, pad: 2});
 function grp(title, sub, G, price, showN){
 if(!G.n) return;
 d.lr(title, 'x' + G.n, {b: 1, h: 2}, 0);
 if(sub) d.p(sub, {f: 'B'});
 G.rows.forEach(function(r){ d.lr('- ' + r.label, (price && !noPrice && r.total) ? money(r.total) : ((showN || r.n > 1) ? 'x' + r.n : ''), {b: 1}, 2); });
 d.rule('-');
 }
 grp('PATATINE SINGOLE', 'a parte, fuori menu', P.single, true, false);
 grp('PATATINE MENU', 'incluse nei menu con bibita', P.menu, false, false);
 grp('PATATINE SU PIZZA', '1 per pizza - MAXI intera 2 - mezza MAXI 1', P.pizza, false, true);
 grp('ALTRI FRITTI', '', P.other, true, false);
 }

 /* v96: RIEPILOGO VISIVO ESC/POS: una riga grande per categoria, numero a destra, fritti in negativo */

/* ================= RICEVUTA CLIENTE ================= */
 function receiptDoc(d, o, items){
 if(ibrDispatch(d, o, items, 'r')) return d;
 if(receiptStyle() !== 'legacy'){ var __s0 = {b: d.buf.length, p: d.pv.length}, __ns0 = cfg.ns; cfg.ns = 'std'; d.dd = true; try{ return compactReceiptDoc(d, o, items); }catch(eCmp){ try{ bpWarn(eCmp); }catch(e2){} d.buf.length = __s0.b; d.pv.length = __s0.p; d.dd = false; d._k = null; }finally{ cfg.ns = __ns0; } }
 var parsedNotes = splitTimeAndNotes(o.notes);
 var isCons = String(o.order_type || '').toLowerCase().indexOf('consegna') >= 0;
 var foodItems = items.filter(function(i){ return !bpIsSvc(i.product_name); });
 var totalQty = qtyOf(foodItems);
 var tblNo = ''; try{ tblNo = bpTableNo(o); }catch(e){}
 if(tblNo && parsedNotes && parsedNotes.cleanNotes){
 parsedNotes = Object.assign({}, parsedNotes, {cleanNotes: String(parsedNotes.cleanNotes).replace(/(?:\ud83c\udf7d\ufe0f?\s*)?\btavolo\s*(?:n[\u00b0o.]?\s*)?\d{1,3}\b[\s\u00b7,;\-\u2013]*/gi, '').trim()});
 }
 var custRaw = String(o.customer_name || '').trim();
 var custIsTable = !!tblNo && /^(?:\ud83c\udf7d\ufe0f?\s*)?tavolo\s*(?:n[\u00b0o.]?\s*)?\d{1,3}$/i.test(custRaw);
 var shortOp = function(em){ var l = String(em || '').split('@')[0].replace(/[._-]+/g, ' ').trim(); if(!l) return ''; l = l.split(' ')[0]; return l.charAt(0).toUpperCase() + l.slice(1, 10); };
 var grandQty = totalQty;
 try{ var _fd = bpFryDrink(items), _fp = bpFriedPlan(items); grandQty = totalQty + ((_fp.menu && _fp.menu.n) || 0) + (_fd.menu || 0); /* patatine SU pizza = parte della pizza, non pezzi in piu' */ }catch(e){ grandQty = totalQty; }

 try{ window.bpShop.docCustHead(d); }catch(e){ d.rule('='); d.p(bpBrandUp(), {a: 'c', b: 1, w: 2, h: 2}); d.rule('='); }
 try{ window.bpShop.doc(d, o); }catch(e){}
 try{ if(window.bpCc) window.bpCc.doc(d, o); }catch(e){}
 try{ if(window.bpIsOnlineOrder && bpIsOnlineOrder(o)){ d.bar(' ', '', {c: 1, b: 1}); d.bar('>>> ONLINE <<<', '', {c: 1, b: 1, w: 2, h: 2}); d.bar('ORDINE DAL SITO WEB', '', {c: 1, b: 1}); d.bar(' ', '', {c: 1, b: 1}); } }catch(e){}
 if(bpPOpt('ordine')){ var fo = fitW(d, 'ORDINE #' + o.id, 2); d.p('ORDINE #' + o.id, {a: 'c', b: 1, w: fo, h: fo}); }
  try{ bpEscPaid(d, o); }catch(e){}
 d.bar(isCons ? 'CONSEGNA A DOMICILIO' : (tblNo ? 'TAVOLO ' + tblNo : (/tavolo/i.test(String(o.order_type||'')) ? 'TAVOLO' : 'RITIRO / ASPORTO')), '', {c: 1, b: 1});
 var __mA = {b: d.buf.length, p: d.pv.length};
 var __mA1 = {b: d.buf.length, p: d.pv.length};
 /* FASE 3: allergie / senza glutine in cornice *** */
 try{
 var ALG = bpAllergyScan(items, parsedNotes && parsedNotes.cleanNotes);
 if(ALG.any){
 d.rule('*');
 d.p('ALLERGIE / SENZA GLUTINE', {a: 'c', b: 1, h: 2});
 ALG.rows.forEach(function(r){ d.p(r.q + 'x ' + r.name + ' [' + r.tags.join(' / ') + ']', {b: 1, h: 2}, 3); });
 if(ALG.note) d.p('NOTE: ' + ALG.note, {b: 1, h: 2}, 6);
 d.p('*** ATTENZIONE ***', {a: 'c', b: 1});
 d.rule('*');
 }
 }catch(e){}
 var __mB = {b: d.buf.length, p: d.pv.length};
 var tm = d.c(parsedNotes.time);
 var __topTime = (window.__bpHeadTop !== true) && !!parsedNotes.time; /* l'orario e' gia' stampato in grande in alto: niente ripetizioni */
 var __regHM = ''; try{ __regHM = fmtHM(o.created_at); }catch(e){}
 var __regTxt = __regHM ? ' - reg. ' + __regHM : '';
 if(isCons){
 /* blocco consegna per il fattorino (citofono = quello scritto in nome/indirizzo/telefono) */
 d.bar('CONSEGNA - FATTORINO', '', {c: 1, b: 1, h: 2});
 d.kv('Cliente:', (bpNm(o, 'p')) + __regTxt, {b: 1, h: 2});
 if(o.address) d.kv('Indirizzo:', o.address, {b: 1, h: 2, u: 1});
 if(o.phone) d.kv('Telefono:', o.phone, {b: 1, h: 2});
 if(!__topTime) d.kv('Orario:', tm, {b: 1, h: 2});
 d.rule('-');
 } else {
 if(!__topTime){
 d.p('ORARIO RICHIESTO', {a: 'c', f: 'B'});
 d.p(tm, {a: 'c', b: 1, w: tm.length <= Math.floor(d.cols / 2) ? 2 : 1, h: 2});
 d.rule('-');
 }
 if(!custIsTable) d.kv('Cliente:', (bpNm(o, 'p')) + __regTxt, {b: 1, h: 2});
 else if(__regHM) d.p('Reg. ' + __regHM, {f: 'B'});
 var tb = tblNo;
 if(tb) d.bar('TAVOLO ' + tb, '', {c: 1, b: 1, w: 2, h: 2});
 if(o.phone) d.kv('Telefono:', o.phone);
 if(o.address) d.kv('Indirizzo:', o.address, {b: 1, u: 1});
 }
 var who = o.created_by_email || '';
 if(!who && String(o.id).indexOf('OFF-') === 0){ var ue = document.getElementById('userEmail'); who = ue ? (ue.textContent || '') : ''; }
 if(bpPOpt('op') && (who || o.updated_by_email)){
 d.rule('-');
 if(who) d.p('Operatore: ' + shortOp(who), {f: 'B'}, 11);
 if(o.updated_by_email){ var tt = ''; try{ if(o.updated_at) tt = ' ' + fmtHM(o.updated_at); }catch(e){} d.p('Modifica: ' + shortOp(o.updated_by_email) + tt, {f: 'B'}, 10); }
 }
 d.rule('=');
 var __mB1 = {b: d.buf.length, p: d.pv.length}, __held = null;
 /* in alto restano N. giornaliero, ORDINE #, tipo e ORA + articoli; solo Reg + cliente/indirizzo/dettagli vanno sotto gli articoli (prima dei totali) */
 try{
 if(window.__bpHeadTop !== true){
 var hB = {b: d.buf.splice(__mB.b, __mB1.b - __mB.b), p: d.pv.splice(__mB.p, __mB1.p - __mB.p)};
 var hA = {b: d.buf.splice(__mA.b, __mA1.b - __mA.b), p: d.pv.splice(__mA.p, __mA1.p - __mA.p)};
 __held = [hA, hB];
 }
 }catch(e){ __held = null; }
 /* v100: RIEPILOGO ORDINE rimosso */

 /* articoli, raggruppati come nella ricevuta a video */
 var sec = function(title, n, arr, sub, pre, post){
 d.bar(title, String(n), {b: 1, h: 2, pad: 2}); /* tutte le sezioni = barra bianco su nero col numero */
 if(sub) d.p(sub, {f: 'B'});
 if(pre) pre();
 arr.forEach(function(i){
 var inf = itemInfo(i);
 if(inf.service){ d.lr(inf.title, money(i.line_total), {}, 3); return; }
 var hd = inf.head;
 if(inf.menuRow && !/^men[u\u00f9]\b/i.test(hd)) hd = 'Menu ' + hd;
 try{ var cmpL = bpCompletoLabel(i); if(cmpL) hd += ' (' + cmpL + ')'; }catch(e){}
 d.item(String(inf.qty) + 'x', hd, money(i.line_total).padStart(8, ' '), nameSt(fsLevel() >= 1 ? {b: 1, h: 2} : {b: 1}), 4, 8);
 if(Number(i.quantity || 1) > 1) d.p(' ' + i.quantity + ' x ' + money(bpUnitPrice(i)), {f: 'B'});
 detailLines(d, inf, false);
 if(inf.menuRow){
 var __mu = 0; try{ __mu = bpItemFD(i).menu || 0; }catch(e){}
 if(!__mu) __mu = inf.qty || 1;
 d.p('  \u2514\u2500 INCL. MENU: ' + __mu + 'x Patatine Fritte', {b: 1}, 5);
 d.p('  \u2514\u2500 INCL. MENU: ' + __mu + 'x Bibita' + (window.bpMenuDrink && bpMenuDrink(i.product_name) ? ' (' + bpMenuDrink(i.product_name).toUpperCase() + ')' : ''), {b: 1}, 5);
 }
 });
 if(post) post();
 };
 if(!items.length){ d.p('Nessun prodotto registrato.', {a: 'c'}); }
 else {
 var G = {pizza: [], panino: [], box: [], dolce: [], fritto: [], bevanda: [], servizio: [], bustina: [], panz: []};
 items.forEach(function(i){ var w = {k: 'panino'}; try{ w = bpWorkCat(i); }catch(e){} (w.panz ? G.panz : (w.box ? G.box : (G[w.k] || G.panino))).push(i); });
 var fd = {fri: 0, bib: 0, menu: 0}; try{ fd = bpFryDrink(items); }catch(e){}
 var pzF = 0; G.pizza.forEach(function(i){ try{ pzF += bpWorkCat(i).fries || 0; }catch(e){} });
 var FP = {total: 0, single: {n: 0, rows: []}, menu: {n: 0, rows: []}, pizza: {n: 0, rows: []}, other: {n: 0, rows: []}}; try{ FP = bpFriedPlan(items); }catch(e){}
 var nFri = fd.fri || 0, nBib = Math.max(fd.bib || 0, qtyOf(G.bevanda) + (fd.menu || 0));
 var frPz = G.pizza.filter(function(i){ try{ return (bpWorkCat(i).fries || 0) > 0; }catch(e){ return false; } });
 var frPzNames = frPz.map(function(i){ var nm = ''; try{ nm = splitProductAndMods(i.product_name).baseName; }catch(e){ nm = i.product_name; } return (Number(i.quantity || 1) > 1 ? i.quantity + 'x ' : '') + nm + (String(i.size || '').toLowerCase() === 'maxi' ? ' MAXI' : ''); }).join(', ');
 var frPzCount = qtyOf(frPz);
 var BR = bpBreadCount(items);
 var __oreDone = false, __nest = false, __nestPB = false;
 /* NOTE PIZZA = solo note che riguardano la pizza (cottura, mozzarella, pomodoro...); il resto (es. "Gia' pagato") resta NOTE ORDINE */
 var __pzN = '', __ordN = parsedNotes.cleanNotes || '';
 try{
 if(G.pizza.length && __ordN){
 var PZRX = /\b(cott[aoei]|cottura|croccant\w*|morbid\w*|bruciat\w*|abbrustol\w*|scur[ao]|chiar[ao]|mozzarell\w*|pomodor\w*|passata|salsa|olio|origano|basilic\w*|formagg\w*|impast\w*|bordo|cornicion\w*|tagliat\w*|spicch\w*|fett\w*|sottil\w*|lievit\w*|alta|bassa)\b/i;
 var pzS = [], odS = [];
 __ordN.split(/\s*(?:[\u00b7;|\n]+|,\s+)\s*/).forEach(function(sg){ sg = String(sg).trim(); if(!sg) return; (PZRX.test(sg) ? pzS : odS).push(sg); });
 __pzN = pzS.join(' \u00b7 '); __ordN = odS.join(' \u00b7 ');
 }
 }catch(eP){ __pzN = ''; __ordN = parsedNotes.cleanNotes || ''; }
 if(__held){
 var __t0 = parsedNotes.time ? d.c(parsedNotes.time) : '';
 var __tt0 = __t0 ? (/^\d/.test(__t0) ? 'ORE ' + __t0 : __t0.toUpperCase()) : '';
 if(__tt0){ var __w0 = __tt0.length * 3 <= d.cols ? 3 : (__tt0.length * 2 <= d.cols ? 2 : 1); d.p(__tt0, {a: 'c', b: 1, w: __w0, h: 3}); __oreDone = true; }
 }
 prefoDoc(d, items);
 var __breadFn = (BR.pan || BR.pia) ? function(){ d.p('PANE DA PREPARARE: ' + [BR.pan ? 'Panini x' + BR.pan : '', BR.pia ? 'Piadine x' + BR.pia : ''].filter(Boolean).join(' - '), {b: 1}, 4); } : null, __breadLeft = false;
 if(G.pizza.length || BR.pan || BR.pia) {
 var pzTm = parsedNotes.time ? d.c(parsedNotes.time) : '';
 var pzTt = __oreDone ? '' : pzTm ? (/^\d/.test(pzTm) ? 'ORE ' + pzTm : pzTm.toUpperCase()) : '';
 if(pzTt){ var pzW = pzTt.length * 3 <= d.cols ? 3 : (pzTt.length * 2 <= d.cols ? 2 : 1); d.p(pzTt, {a: 'c', b: 1, w: pzW, h: 3}); }
 if(G.pizza.length) sec('PIZZE', qtyOf(G.pizza), G.pizza, '', __pzN ? function(){ d.rule('-'); d.p('NOTE PIZZA: ' + __pzN, {b: 1, h: 2}, 11); d.rule('-'); } : null, __breadFn); else __breadLeft = true;
 /* sotto le pizze: patatine sopra la pizza = riga secondaria rientrata; DOPO FORNO = barra come PRIMA FORNO */
 if(G.pizza.length){
 try{
 var __pbG = []; try{ __pbG = window.bpPB ? bpPB.groups(items) : []; }catch(e0){ __pbG = []; }
 if(window.__bpFlatSub !== true && FP && FP.pizza && FP.pizza.n){
 d.p('   + PATATINE SU PIZZA x' + FP.pizza.n + ' (da friggere)', {b: 1}, 5);
 d.p('       1 per pizza - MAXI intera 2 - mezza MAXI 1', {f: 'B'}, 7);
 FP.pizza.rows.forEach(function(rw){ d.p('       - ' + rw.label, {f: 'B'}, 9); });
 d.rule('-');
 __nest = true;
 }
 if(__pbG.length){ pbDoc(d, items); __nestPB = true; }
 }catch(eN){ }
 }
 }
 if(__breadLeft && __breadFn) __breadFn();
 if(G.panino.length) sec('PANINI & PIADINE', qtyOf(G.panino), G.panino);
 if(G.box.length) sec('VASCHETTE & BOX', qtyOf(G.box), G.box);
 if(G.dolce.length) sec('DOLCI', qtyOf(G.dolce), G.dolce);
 if(G.bustina.length) sec('BUSTINE', qtyOf(G.bustina), G.bustina, '');
 var __FP = FP;
 if(__nest){ __FP = Object.assign({}, FP, {pizza: {n: 0, rows: []}, total: Math.max(0, (FP.total || 0) - ((FP.pizza && FP.pizza.n) || 0))}); }
 __FP = Object.assign({}, __FP, {menu: {n: 0, rows: []}, total: Math.max(0, (__FP.total || 0) - ((__FP.menu && __FP.menu.n) || 0))}); /* v24: patatine dei menu = dentro il menu */
 friedDoc(d, __FP); /* v95: FRITTI unificati */
 if(G.bevanda.length) sec('BEVANDE', qtyOf(G.bevanda), G.bevanda, '');
 if(!__nestPB) pbDoc(d, items);
  }
 d.rule('=');
 var __onT = (__ordN === undefined) ? (parsedNotes.cleanNotes || '') : __ordN;
 if(__onT){
 d.p('NOTE ORDINE', {a: 'c', b: 1}); d.p(__onT, {b: 1, h: 2}); d.rule('-');
 }
 if(__held){ __held.forEach(function(h){ var q; for(q = 0; q < h.b.length; q++) d.buf.push(h.b[q]); for(q = 0; q < h.p.length; q++) d.pv.push(h.p[q]); }); }
 try{ var __go = bpGoSummary(items); if(__go.length){ d.bar('CONTROLLO BORSA', '', {c: 1, b: 1}); d.cells(__go, ' + ', {b: 1, h: 2}); d.rule('-'); } }catch(eGo){}
 var SV = bpSvcSplit(items);
 d.lr('Subtotale:', eur(SV.sub), {b: 1});
 if(SV.deliv) d.lr('Consegna:', '+ ' + eur(SV.deliv), {b: 1});
 SV.extra.forEach(function(x){ d.lr('Extra' + (x.why ? ' (' + x.why + ')' : '') + ':', '+ ' + eur(x.v), {b: 1}, 2); });
 SV.disc.forEach(function(x){ d.lr('Sconto' + (x.why ? ' (' + x.why + ')' : '') + ':', '- ' + eur(x.v), {b: 1}, 2); });
 d.lr('Totale articoli:', totalQty + ' pz', {});
  d.lr('Pagamento:', bpPayTx(o).toUpperCase() + (splitTimeAndNotes(o.notes).paid ? ' - PAGATO' : (bpPosDue(o) ? ' - DA INCASSARE' : '')), {b: 1});
 if(parsedNotes.cashInfo) d.lr('Cassa:', parsedNotes.cashInfo, {b: 1});
 d.rule('=');
 var tl = 'TOTALE CLIENTE', tv = eur(o.total);
 if(tl.length + tv.length + 1 > Math.floor(d.cols / 2)) tl = 'TOTALE';
 var big = (tl.length + d.c(tv).length + 1 <= Math.floor(d.cols / 2)) ? 2 : 1;
 d.bar(tl, tv, {b: 1, w: big, h: Math.max(big, 2)});
  try{ bpEscPaid(d, o); }catch(e){}
 /* cliente/driver: nessuna riga vuota aggiuntiva dopo il totale per risparmiare carta */
 return d;
 }

/* b38.43 step 2 · ricevuta COMPATTA (ops.receiptStyle = 'compact' | 'legacy'; default compact) */
 function receiptStyle(){ if(window.bpRcDesign && window.bpRcDesign.forced) return 'custom'; try{ var v = window.TemplateConfig ? window.TemplateConfig.get('ops.receiptStyle', 'compact') : 'compact'; return (v === 'legacy' || v === 'ibrido1' || v === 'ibrido2' || v === 'custom') ? v : v === 'omar' || v === 'uno' ? 'custom' : 'compact'; }catch(e){ return 'compact'; } }
function bigItem(d, qty, name, price){
  var cols = d.cols, W = Math.floor(cols / 2), pr = String(price).trim();
  var L = wrapText(qty + 'x ' + d.c(String(name)).toUpperCase(), W, W, 3), k, done = false;
  d.gap(6);
  for(k = 0; k < L.length; k++){
   d.st({b: 1, w: 2, h: 2});
   if(k === L.length - 1 && L[k].length * 2 + 1 + pr.length <= cols){ d.put(L[k], true); d.st({b: 1}); d.put(rep(' ', cols - L[k].length * 2 - pr.length) + pr); done = true; }
   else d.put(L[k]);
  }
  if(!done){ d.st({a: 'r', b: 1}); d.put(pr); }
 }
 function compactAllergy(d, ALG){
  var seen = {}, tags = [];
  ALG.rows.forEach(function(r){ r.tags.forEach(function(t){ var k = String(t).toUpperCase(); if(!seen[k]){ seen[k] = 1; tags.push(k); } }); });
  try{ var an = ALG.note && window.bpUno ? bpUno.allergy(ALG.note).a.toUpperCase() : ''; if(an && !seen[an]) tags.push(an); }catch(e){} /* b38.512: il nome dell'allergia, non «vedi note» */
  d.bar('ALLERGIA: ' + tags.join(' / '), '', {c: 1, b: 1});
  ALG.rows.forEach(function(r){ d.p(r.q + 'x ' + r.name, {b: 1}, 3); });
  if(ALG.note) d.p('NOTE: ' + ALG.note, {b: 1}, 6);
 }
 function compactMods(d, inf, S){
  S = S || {b: 1}; var I = '   ';
  /* simbolo grande (w2 h2) + testo normale: + = extra, Ø = senza, ! = nota */
  var line = function(sg, txt){
   if(sg === 'O') txt = 'SENZA ' + txt;
   var avail = Math.max(8, d.cols - I.length - 3), L = wrapText(d.c(String(txt)), avail, avail, 0), k;
   for(k = 0; k < L.length; k++){
    d.st({b: 1}); d.put(I, true);
    if(k === 0){ d.st({b: 1, w: 2, h: 2}); d.put(sg === 'O' ? '-' : sg, true); d.st(S); d.put(' ', true); }
    else { d.st(S); d.put('   ', true); }
    d.st(S); d.put(L[k]);
   }
  };
  if(inf.gusti){
   inf.gusti.parts.forEach(function(pt){ d.p(I + '1/' + inf.gusti.parts.length + ' ' + String(pt.name).toUpperCase(), S, 7); (pt.mods || []).forEach(function(t){ t = String(t); if(/^senza\s+/i.test(t)) line('O', t.replace(/^senza\s+/i, '')); else if(t.charAt(0) === '+') line('+', t.replace(/^\+\s*/, '')); else line('!', t); }); });
  }
  if(inf.solo){ var st0 = 'SOLO'; try{ st0 = bpSoloText(inf.soloKeep); }catch(e){} line('!', st0); }
  if(!inf.solo) inf.rem.forEach(function(x){ line('O', x); });
  inf.add.forEach(function(x){ line('+', x); });
  if(inf.drink) d.p(I + 'BIBITA: ' + String(inf.drink).toUpperCase(), {b: 1}, 12);
  inf.notes.forEach(function(x){ line('!', x); });
  inf.other.forEach(function(x){ line('!', x); });
 }
 function compactReceiptDoc(d, o, items){
  d.raw([0x1B, 0x33, 40]); /* interlinea piu' larga: righe piu' leggibili e blocchi neri non tagliati */
  var pn = splitTimeAndNotes(o.notes), tblNo = ''; try{ tblNo = bpTableNo(o); }catch(e){}
  var isCons = String(o.order_type || '').toLowerCase().indexOf('consegna') >= 0;
  var cashRaw = pn.cashInfo, notes = pn.cleanNotes || '';
  if(tblNo && notes) notes = String(notes).replace(/(?:🍽️?\s*)?\btavolo\s*(?:n[°o.]?\s*)?\d{1,3}\b[\s·,;\-–]*/gi, '').trim();
  var custRaw = String(o.customer_name || '').trim();
  var custIsTable = !!tblNo && /^(?:🍽️?\s*)?tavolo\s*(?:n[°o.]?\s*)?\d{1,3}$/i.test(custRaw);
  var regHM = ''; try{ regHM = fmtHM(o.created_at); }catch(e){}
  var tl = isCons ? 'DOMICILIO' : (tblNo ? 'TAVOLO ' + tblNo : (/tavolo/i.test(String(o.order_type || '')) ? 'TAVOLO' : 'ASPORTO'));
  try{ if(window.bpCc && window.bpCc.isPrio(o)) d.bar('* PRIORITA / ATTENZIONE *', '', {c: 1, b: 1}); }catch(e){}
  try{ if(window.bpShop.popt('logo')) d.logo(); }catch(e){}
  try{ if(window.bpShop.popt('shop')){ var c0 = window.bpShop.cfg(); d.p(String(c0.name || bpBrandName()), {a: 'c', b: 1}); } }catch(e){}
  d.p('DOCUMENTO NON FISCALE - uso interno', {a: 'c', f: 'B'});
  try{ if(window.bpIsOnlineOrder && bpIsOnlineOrder(o)) d.p('>>> ONLINE <<<', {a: 'c', b: 1, h: 2}); }catch(e){}
  d.p(tl, {a: 'c', b: 1, w: 2, h: 2});
  var t0 = pn.time ? d.c(pn.time) : '';
  if(t0){ var tt = /^\d/.test(t0) ? 'ORE ' + t0 : t0.toUpperCase(); var tw = tt.length * 3 <= d.cols ? 3 : (tt.length * 2 <= d.cols ? 2 : 1); d.p(tt, {a: 'c', b: 1, w: tw, h: 3}); }
  var sq = ''; try{ sq = window.bpShop.seq(o); }catch(e){}
  if(sq) d.p(sq, {a: 'c', b: 1, w: 4, h: 4});
  if(bpPOpt('ordine')) d.p('#' + o.id, {a: 'c', b: 1, h: 2});
  var dyT = bpDayTag(o); if(dyT){ d.p('PRENOTATO - DA FARE SOLO', {a: 'c', b: 1}); d.bar(dyT.g + ' ' + dyT.d, '', {c: 1, b: 1, w: 2, h: 3}); }
  try{ if(window.bpShop.isCopy(o)) d.p('*** COPIA ***', {a: 'c', b: 1, h: 2}); }catch(e){}
  if(regHM) d.p('reg. ' + regHM, {a: 'c', f: 'B'});
  try{ var ALG = bpAllergyScan(items, notes); if(ALG.any) compactAllergy(d, ALG); }catch(e){}
  /* sintesi: [ 3 PIZZE ]  [ 1 FAMIGLIA ] (famiglia in negativo, GS B) + forno */
  try{
   var DP = window.bpDashParts(items), segs = [], cur = [], len = 0;
   DP.forEach(function(x){ var L = x.segs.reduce(function(n, g){ return n + g.t.length; }, 0); if(cur.length && len + 1 + L > d.cols){ segs.push(cur); cur = []; len = 0; } len += (cur.length ? 1 : 0) + L; cur.push(x); });
   if(cur.length) segs.push(cur);
   d.gap(6);
   segs.forEach(function(ln){
    d.st({a: 'c', b: 1});
    ln.forEach(function(x, k){ if(k) d.put(' ', true); x.segs.forEach(function(g){ if(g.inv) d.raw([0x1D, 0x42, 1]); d.put(g.t, true); if(g.inv) d.raw([0x1D, 0x42, 0]); }); });
    d.put(''); d.gap(6);
   });
   var OV = window.bpOvenLines(items);
   if(OV.pre) d.p('>> PRIMA FORNO: ' + OV.pre, {b: 1}, 3);
   if(OV.post) d.p('>> DOPO FORNO: ' + OV.post, {b: 1}, 3);
  }catch(e){}
  d.rule('-');
  var totalQty = 0;
  window.bpCompactGroups(items).forEach(function(g){
  if(g.title){ d.gap(4); d.bar(g.title, String(g.n), {b: 1, pad: 1}); }
  g.arr.forEach(function(i){
   var inf = itemInfo(i);
   if(inf.service){ d.lr(inf.title, money(i.line_total), {}, 3); return; }
   totalQty += inf.qty;
   var hd = inf.head;
   if(inf.menuRow && !/^men[uù]\b/i.test(hd)) hd = 'Menu ' + hd;
   try{ var cl = bpCompletoLabel(i); if(cl) hd += ' (' + cl + ')'; }catch(e){}
   bigItem(d, inf.qty, hd, money(i.line_total));
   if(inf.qty > 1) d.p('   ' + inf.qty + ' x ' + money(bpUnitPrice(i)), {f: 'B'});
   compactMods(d, inf);
  });
  });
  if(!items.length) d.p('Nessun prodotto registrato.', {a: 'c'});
  if(notes){ d.rule('-'); d.p('! ' + notes, {b: 1, h: 2}, 2); }
  d.rule('-');
  /* cliente (parte bassa, prima dei totali) */
  if(!custIsTable && (custRaw || isCons)) d.p(custRaw || 'Cliente', {b: 1, w: 2, h: 2});
  if(o.address) d.p(o.address, {b: 1, h: 2, u: 1});
  if(o.phone) d.p('Tel. ' + o.phone, {b: 1, h: 2});
  if(custRaw || o.address || o.phone) d.rule('-');
  if(!tblNo){ try{ var __bg = bpGoSummary(items); if(__bg.length){
   var __cur = 7, __first = true;
   d.st({b: 1}); d.put('BORSA: ', true);
   __bg.forEach(function(it, k){
    var m = String(it).replace(/Pizz[ae] Maxi/g, 'Famiglia').match(/^(\d+)\s+(.*)$/), num = m ? ' ' + m[1] + ' ' : '', lab = (m ? ' ' + m[2] : String(it)) + (k < __bg.length - 1 ? ',' : '');
    var w = num.length + lab.length + 1;
    if(__cur + w > d.cols && !__first){ d.put(''); d.st({b: 1}); d.put('       ', true); __cur = 7; }
    d.st({b: 1}); if(num){ d.raw([0x1D, 0x42, 1]); d.put(d.c(num), true); d.raw([0x1D, 0x42, 0]); d.put(' ', true); } d.put(d.c(lab.replace(/^\s+/, '')) + ' ', true);
    __cur += w; __first = false;
   });
   d.put(''); d.rule('-');
  } }catch(e){} }
  var SV = bpSvcSplit(items);
  if(SV.deliv) d.lr('Consegna:', '+ ' + eur(SV.deliv), {b: 1});
  SV.extra.forEach(function(x){ d.lr('Extra' + (x.why ? ' (' + x.why + ')' : '') + ':', '+ ' + eur(x.v), {b: 1}, 2); });
  SV.disc.forEach(function(x){ d.lr('Sconto' + (x.why ? ' (' + x.why + ')' : '') + ':', '- ' + eur(x.v), {b: 1}, 2); });
  var tot = Number(o.total || 0), paid = !!pn.paid, posDue = false; try{ posDue = bpPosDue(o); }catch(e){}
  var pay = ''; try{ pay = bpPayTx(o).toUpperCase(); }catch(e){ pay = 'CONTANTI'; }
  d.rule('=');
  if(paid){
   d.p('PAGATO', {a: 'c', b: 1, w: 3, h: 3}); d.p('TOTALE ' + eur(tot) + ' - ' + totalQty + ' pz', {a: 'c', b: 1});
  } else if(posDue){
   d.p('PAGA CON POS', {a: 'c', b: 1, w: 2, h: 2}); d.p(eur(tot), {a: 'c', b: 1, w: 3, h: 3});
   d.p(isCons ? '*** PORTA IL POS ***' : '*** DA INCASSARE COL POS ***', {a: 'c', b: 1});
  } else {
   /* 2 righe: [INCASSA  EUR 10,00 (negativo)] + [CONTANTI - Paga 20,00 -> RESTO EUR 10,00] */
   var amt = d.c(eur(tot)), head = 'INCASSA ', pad = (head.length + amt.length + 4) <= Math.floor(d.cols / 2) ? '  ' : ' ';
   d.gap(6); d.st({a: 'c', b: 1, w: 2, h: 2}); d.put(head, true); d.raw([0x1D, 0x42, 1]); d.put(pad + amt + pad); d.raw([0x1D, 0x42, 0]);
   var l2 = d.c(pay);
   if(cashRaw){
    var m = String(cashRaw).replace(',', '.').match(/(\d+(?:\.\d+)?)/), g = m ? parseFloat(m[1]) : NaN;
    if(g > tot) l2 += '  Paga ' + money(g) + ' -> RESTO ' + d.c(eur(Math.round((g - tot) * 100) / 100)); else l2 += '  Cassa: ' + cashRaw;
   }
   d.p(l2, {a: 'c', b: 1, h: 2});
   d.gap(4);
  }
  d.rule('=');
  /* QR Google Maps per il fattorino */
  if(isCons && o.address && bpReceiptQrOn()){
   try{ d.p('Naviga:', {a: 'c', f: 'B'}); d.qrCode('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(bpNavDest(o).q), 6); d.blank(1); }catch(e){}
  }
  return d;
 }
 /* Prima forno (testo ESC/POS) */
function prefoDoc(d, items){
try{
 var G = window.bpPreFo ? bpPreFo.groups(items) : []; if(!G.length) return;
 d.bar('PRIMA FORNO', '', {c: 1, b: 1, h: 2}); d.blank(1); d.gap(10);
 G.forEach(function(g){
  var nm = g.n.map(function(x){ return x.q + 'x ' + x.n; }).join(', '), ig = g.l.join(', ');
  if((nm + ': ' + ig).length <= 34) d.p(nm + ': ' + ig, {b: 1}, 3);
  else { d.p(nm, {b: 1}, 3); d.p('+ ' + ig, {b: 1}, 5); }
 });
 d.gap(10);
 d.rule('-');
}catch(e){}
}
 /* v113 · DOPO FORNO (testo ESC/POS) */
 function pbDoc(d, items){
 try{
  var G = window.bpPB ? bpPB.groups(items) : []; if(!G.length) return;
  d.bar('DOPO FORNO', '', {c: 1, b: 1, h: 2}); d.blank(1); d.gap(10);
  G.forEach(function(g){
   var nm = g.n.map(function(x){ return x.q + 'x ' + x.n; }).join(', '), ig = g.l.join(', ');
   if((nm + ': ' + ig).length <= 34) d.p(nm + ': ' + ig, {b: 1}, 3);
   else { d.p(nm, {b: 1}, 3); d.p('+ ' + ig, {b: 1}, 5); }
  });
  d.gap(10);
  d.rule('-');
 }catch(e){}
 }
 /* ================= COMANDA CUCINA ================= */
 function compactKitchenDoc(d, o, items){
  d.raw([0x1B, 0x33, 40]);
  var pn = splitTimeAndNotes(o.notes), tblNo = ''; try{ tblNo = bpTableNo(o); }catch(e){}
  var isCons = String(o.order_type || '').toLowerCase().indexOf('consegna') >= 0;
  var food = items.filter(function(i){ return !bpIsSvc(i.product_name); });
  var KS = bpKitchenSplit(food), FP = {total: 0}; try{ FP = bpFriedPlan(items); }catch(e){}
  var BIG = {b: 1, h: 2};
  try{ if(window.bpCc && window.bpCc.isPrio(o)) d.bar('* PRIORITA / ATTENZIONE *', '', {c: 1, b: 1}); }catch(e){}
  d.p('COMANDA CUCINA', {a: 'c', f: 'B'});
  try{ if(window.bpIsOnlineOrder && bpIsOnlineOrder(o)) d.p('>>> ONLINE <<<', {a: 'c', b: 1, h: 2}); }catch(e){}
  d.p(isCons ? 'CONSEGNA' : (tblNo ? 'TAVOLO ' + tblNo : (/tavolo/i.test(String(o.order_type || '')) ? 'TAVOLO' : 'RITIRO')), {a: 'c', b: 1, w: 2, h: 2});
  var tm = d.c(pn.time), tt = tm ? (/^\d/.test(tm) ? 'ORE ' + tm : tm.toUpperCase()) : '';
  if(tt) d.p(tt, {a: 'c', b: 1, w: tt.length * 3 <= d.cols ? 3 : (tt.length * 2 <= d.cols ? 2 : 1), h: 3});
  var sq = ''; try{ sq = window.bpShop.seq(o); }catch(e){}
  d.p((sq ? sq + '  ' : '') + '#' + o.id, {a: 'c', b: 1, w: 2, h: 2});
  try{ var pr = bpPromoNames(items); if(pr.length) d.p('PROMO: ' + pr.join(' + '), {a: 'c', b: 1}); }catch(e){}
  try{ var ALG = bpAllergyScan(items, pn.cleanNotes); if(ALG.any) compactAllergy(d, ALG); }catch(e){}
  if(pn.cleanNotes) d.p('! ' + pn.cleanNotes, {b: 1, h: 2}, 2);
  d.rule('-');
  var FRX = /patatin|fritt|chips/i;
  var noFry = function(inf){ if(!(FP.total > 0)) return inf; var f = function(a){ return a.filter(function(x){ return !FRX.test(x); }); }; return Object.assign({}, inf, {add: f(inf.add), notes: f(inf.notes), other: f(inf.other)}); };
  var sec = function(title, n, arr){
   if(!arr.length) return;
   d.p(title + ' x' + n, {b: 1, u: 1});
   arr.forEach(function(i){
    var inf = itemInfo(i), lab = ''; try{ lab = bpCompletoLabel(i) || ''; }catch(e){}
    var head = [inf.title, lab ? '(' + lab + ')' : '', inf.tag, inf.vol].filter(Boolean).join(' ');
    d.p(inf.qty + 'x ' + head, {b: 1, w: 2, h: 2}, 4); /* stesso stile per tutti gli articoli */
    try{ var ki = bpKebInfo(i); if(ki && ki.ing.length) d.p('  ' + ki.ing.join(', '), {}, 2); }catch(e){} /* b38.493 */
    compactMods(d, bpFryIn(i) ? inf : noFry(inf), {b: 1}); /* le patatine stanno SOLO nella sezione FRITTI */
   });
   d.rule('-');
  };
  var hold = function(label, G){ try{ if(!G.length) return; d.bar(label, '', {c: 1, b: 1, h: 2}); G.forEach(function(g){ var nm = g.n.map(function(x){ return x.q + 'x ' + x.n; }).join(', '); d.p(nm + ': ' + g.l.join(', '), {b: 1}, 3); }); d.rule('-'); }catch(e){} };
  hold('PRIMA FORNO', window.bpPreFo ? bpPreFo.groups(food) : []);
  sec('PANINI & PIADINE', qtyOf(KS.panino), KS.panino);
  sec('PIZZA KEBAB', qtyOf(KS.kebabPz), KS.kebabPz);
  if(FP.total){
   d.p('FRITTI x' + FP.total, {b: 1, u: 1});
   [['PATATINE SINGOLE', FP.single], ['PATATINE MENU', FP.menu], ['PATATINE SU PIZZA', FP.pizza], ['PATATINE DENTRO', FP.dentro], ['ALTRI FRITTI', FP.other]].forEach(function(x){
    if(!x[1] || !x[1].n) return; d.p(x[0] + ' x' + x[1].n, BIG, 2);
    (x[1].rows || []).forEach(function(r){ d.p('- ' + r.label + (r.n > 1 ? ' x' + r.n : ''), {b: 1, h: 2}, 4); });
   });
   d.rule('-');
  }
  sec('DOLCI', qtyOf(KS.dolce), KS.dolce);
  hold('DOPO FORNO', window.bpPB ? bpPB.groups(food) : []);
  d.p('TOT ' + (qtyOf(KS.panino) + qtyOf(KS.kebabPz) + qtyOf(KS.dolce) + (FP.total || 0)) + ' pz', {a: 'r', b: 1});
  return d;
 }
 function kitchenDoc(d, o, items){
 if(ibrDispatch(d, o, items, 'k')) return d;
 if(receiptStyle() !== 'legacy'){ var __k0 = {b: d.buf.length, p: d.pv.length}, __kns0 = cfg.ns; cfg.ns = 'std'; d.dd = true; try{ return compactKitchenDoc(d, o, items); }catch(eK){ try{ bpWarn(eK); }catch(e2){} d.buf.length = __k0.b; d.pv.length = __k0.p; d.dd = false; d._k = null; }finally{ cfg.ns = __kns0; } }
 var parsedNotes = splitTimeAndNotes(o.notes);
 var isCons = String(o.order_type || '').toLowerCase().indexOf('consegna') >= 0;
 var tblNo = ''; try{ tblNo = bpTableNo(o); }catch(e){}
 var foodItems = items.filter(function(i){ return !bpIsSvc(i.product_name); });
 var KS = bpKitchenSplit(foodItems);
 var FP = {total: 0}; try{ FP = bpFriedPlan(items); }catch(e){}
 function kItem(i, extraTag){
 var inf = itemInfo(i), lab = ''; try{ lab = bpCompletoLabel(i) || ''; }catch(e){}
 var head = [inf.title, lab ? '(' + lab + ')' : '', inf.tag, inf.vol].filter(Boolean).join(' ');
 d.item(String(inf.qty) + 'x', head, '', nameSt({b: 1, h: 2}), 4, 0);
 detailLines(d, inf, true);
 if(extraTag) d.p(' >> ' + extraTag, {b: 1});
 }
 var sec = function(title, n, fn){ d.bar(title, String(n), {b: 1, h: 2, pad: 2}); fn(); d.blank(1); };

 /* ---- intestazione: nome, numero giornaliero, tipo e orario in grande ---- */
 try{ window.bpShop.docKitHead(d); }catch(e){ d.rule('='); d.bar('COMANDA CUCINA', '', {c: 1, b: 1, w: 2, h: 2}); d.rule('='); }
 try{ window.bpShop.doc(d, o); }catch(e){}
 try{ if(window.bpCc) window.bpCc.doc(d, o); }catch(e){}
 try{ if(window.bpIsOnlineOrder && bpIsOnlineOrder(o)){ d.bar(' ', '', {c: 1, b: 1}); d.bar('>>> ONLINE <<<', '', {c: 1, b: 1, w: 2, h: 2}); d.bar(' ', '', {c: 1, b: 1}); } }catch(e){}
 d.rule('-');
 d.bar(isCons ? 'CONSEGNA' : (tblNo ? 'TAVOLO ' + tblNo : (/tavolo/i.test(String(o.order_type||'')) ? 'TAVOLO' : 'RITIRO')), '', {c: 1, b: 1, w: 2, h: 2});
 var tm = d.c(parsedNotes.time), tt = /^\d/.test(tm) ? 'ORE ' + tm : tm.toUpperCase(), tw = tt.length * 3 <= d.cols ? 3 : (tt.length * 2 <= d.cols ? 2 : 1);
 d.p(tt, {a: 'c', b: 1, w: tw, h: 3});
 d.p('Ordine #' + o.id + ' - ' + (bpNm(o, 'p')), {a: 'c', b: 1});
 d.p(fmtWhen(o.created_at), {a: 'c', f: 'B'});
 try{ var __pn = bpPromoNames(items); if(__pn.length) d.p('PROMO: ' + __pn.join(' + '), {a: 'c', b: 1}); }catch(e){}
 /* ---- allergie (stesso riquadro della ricevuta cliente) ---- */
 try{
 var ALG = bpAllergyScan(items, parsedNotes && parsedNotes.cleanNotes);
 if(ALG.any){
 d.rule('*');
 d.p('ALLERGIE / SENZA GLUTINE', {a: 'c', b: 1, h: 2});
 ALG.rows.forEach(function(r){ d.p(r.q + 'x ' + r.name + ' [' + r.tags.join(' / ') + ']', {b: 1, h: 2}, 3); });
 if(ALG.note) d.p('NOTE: ' + ALG.note, {b: 1, h: 2}, 6);
 d.p('*** ATTENZIONE ***', {a: 'c', b: 1});
 d.rule('*');
 }
 }catch(e){}
 if(parsedNotes.cleanNotes){ d.rule('*'); d.p('NOTE: ' + parsedNotes.cleanNotes, {b: 1, h: 2}, 6); d.rule('*'); }
 d.rule('=');
 /* v100: RIEPILOGO CUCINA rimosso */

 /* ---- stazioni (la sezione vuota non si stampa; nessun prezzo) ---- */
 prefoDoc(d, foodItems);
 if(KS.panino.length) sec('PANINI & PIADINE', qtyOf(KS.panino), function(){ KS.panino.forEach(function(i){ kItem(i); }); });
 if(KS.kebabPz.length) sec('PIZZA KEBAB - DA COMPLETARE', qtyOf(KS.kebabPz), function(){
 KS.kebabPz.forEach(function(i){ var tf = 0; try{ tf = krTopFries(i); }catch(e){} kItem(i, tf > 0 ? 'PATATINE SU PIZZA x' + tf : ''); });
 });
 if(FP.total){ friedDoc(d, FP, true); d.blank(1); }
 if(KS.dolce.length) sec('DOLCI', qtyOf(KS.dolce), function(){ KS.dolce.forEach(function(i){ kItem(i); }); });

 pbDoc(d, foodItems);
 d.bar('LISTA CUCINA', 'TOTALE: ' + (qtyOf(KS.panino) + qtyOf(KS.kebabPz) + qtyOf(KS.dolce) + (FP.total || 0)) + ' pz', {b: 1});
 return d;
 }

 /* ================= REPORT Z (letto dalla ricevuta a video) ================= */
 function zDoc(d, card){
 d.words = false; /* nel report le icone si tolgono soltanto: le parole ci sono gia' */
 var br = card.querySelector('.rc-brand'), sb = card.querySelector('.rc-sub');
 d.rule('=');
 d.p(br ? br.textContent : bpBrandUp(), {a: 'c', b: 1, w: 2, h: 2});
 if(sb) d.p(sb.textContent, {a: 'c', b: 1});
 d.rule('=');
 Array.prototype.forEach.call(card.children, function(ch){
 var cl = String(ch.className || '');
 if(/rc-header/.test(cl)) return;
 if(/rc-customer-box/.test(cl)){
 var rows = Array.prototype.filter.call(ch.children, function(x){ return x.tagName === 'DIV'; }); if(!rows.length) rows = [ch];
 rows.forEach(function(row){
 var st = row.querySelector('strong'), lab = st ? st.textContent : '', val = (row.textContent || '').replace(lab, '').trim();
 if(/_{4,}/.test(val)){ d.blank(2); d.p(row.textContent, {}); return; }
 if(lab) d.kv(lab.replace(/\s*$/, ''), val, {b: 1}, 15); else d.p(val, {});
 });
 d.rule('-'); return;
 }
 if(/rc-items-section/.test(cl)){
 Array.prototype.forEach.call(ch.children, function(it){
 var top = it.querySelector('.rc-item-top');
 if(top && top.children.length >= 2){ var strong = /^STRONG$/i.test(top.children[1].tagName); d.lr(top.children[0].textContent, top.children[1].textContent, {b: strong ? 1 : 0}, 2); }
 else d.bar((it.textContent || '').trim(), '', {c: 1, b: 1});
 });
 return;
 }
 if(/rc-total-bar/.test(cl)){
 var lb = ch.querySelector('.rc-tot-label'), vl = ch.querySelector('.rc-tot-val');
 d.rule('=');
 var l = lb ? lb.textContent : 'TOTALE', v = vl ? vl.textContent : '';
 var big = (d.c(l).length + d.c(v).length + 1 <= Math.floor(d.cols / 2)) ? 2 : 1;
 d.bar(l, v, {b: 1, w: big, h: big}); d.rule('='); return;
 }
 if(/rc-footer/.test(cl)){ d.p(ch.textContent, {a: 'c', f: 'B'}); return; }
 });
 return d;
 }

 /* ================= composizione del lavoro di stampa ================= */
 /* ===================== b38.45 · IBRIDO 1 (testo ESC/POS) e IBRIDO 2 (penna, immagine unica) =====================
    Un solo modello a blocchi per ricevuta e comanda, due disegnatori: ibrEsc (testo) e ibrCanvasBytes (canvas + font penna).
    Stile in ops.receiptStyle: 'compact' (predefinito) | 'legacy' | 'ibrido1' | 'ibrido2'. Il Classico non passa di qui. */
 var IBR_G_D = [0, 3, 192, 0, 12, 64, 0, 48, 64, 0, 192, 64, 3, 0, 64, 4, 253, 192, 4, 253, 192, 3, 0, 64, 0, 192, 64, 0, 48, 64, 0, 12, 64, 0, 3, 192], IBR_G_N = [0, 126, 0, 0, 255, 0, 1, 195, 128, 3, 225, 192, 3, 112, 192, 3, 56, 192, 3, 28, 192, 3, 14, 192, 3, 135, 192, 1, 195, 128, 0, 255, 0, 0, 126, 0];
 /* b38.51: segni veri come caratteri definiti dall'utente (ESC &): ` = triangolo pericolo, ~ = cerchio divieto. Si ingrandiscono col testo. Se la stampante non li accetta: localStorage.bp_marks='ascii' */
 function ibrMarksAscii(){ try{ return localStorage.getItem('bp_marks') === 'ascii'; }catch(e){ return false; } }
 function ibrDefMarks(d){ if(ibrMarksAscii()) return; d.raw([0x1B, 0x26, 3, 0x60, 0x60, 12].concat(IBR_G_D)); d.raw([0x1B, 0x26, 3, 0x7E, 0x7E, 12].concat(IBR_G_N)); }
 function ibrPutMarks(d, str, nolf){ var asc = ibrMarksAscii(); String(str).split(/([`~])/).forEach(function(q){ if(q === '`' || q === '~'){ if(asc) d.put(q === '`' ? '/!\\' : '(/)', true); else { d.raw([0x1B, 0x25, 1]); d.put(q, true); d.raw([0x1B, 0x25, 0]); } } else if(q) d.put(q, true); }); if(!nolf) d.put(''); }
 var DSG = null; /* b38.432: disegno personalizzato attivo (bpRcDesign); null = stili di sempre */
 function ZB(){ var B = [], pu = Array.prototype.push; B.z = ''; B.push = function(b){ if(b && typeof b === 'object') b.z = B.z; return pu.call(B, b); }; return B; } /* ogni blocco ricorda di quale parte della ricevuta fa parte */
 var IBR1 = false; /* b38.63: Ibrido 1 = layout di Ibrido 2 + righe Senza / Extra / Note a penna (immagine piccola) */
 var IBR2 = false; /* b38.49: true mentre si costruisce Ibrido 2 (testo, vicino al Classico, segni grandi) */
 function ibrStyle(){ return receiptStyle(); }
 function PEN_DISABLED_NOW(){ return !PEN.ready; }
 var PEN_LIGHT = false; /* b38.106 */
 var PEN_LVL = 0; /* b38.432: disegno personalizzato troppo pesante per RawBT = si toglie il font a un gruppo per volta (prima i nomi dei piatti, per ultimi SENZA e note) */
 var PEN_CAP = 7000; /* b38.74: budget byte dei righe a penna per documento; orderDoc lo abbassa se ricevuta + comanda superano ~15 KB (oltre 16 KB l'invio viene spezzato e la stampante sgorbia) */
 function ibrPenOff(){ try{ return localStorage.getItem('bp_ibr1_pen') === '0'; }catch(e){ return false; } } /* emergenza: localStorage.bp_ibr1_pen='0' = Ibrido 1 senza penna (uguale a Ibrido 2) */
 var IBR_ALG = /glutin|celiac|lattos|latte|nocc|noci|guscio|arachid|uov|sesam|soia|pesce|mollusch|crostace|sedano|senape|lupin|solfit/i;
 function ibrMods(B, inf, noFry){
  var FRX = /patatin|fritt|chips/i, f = function(a){ return noFry ? a.filter(function(x){ return !FRX.test(x); }) : a; };
  var add = function(tag, t, keep){ t = String(t == null ? '' : t).trim(); if(!(t || keep)) return;
   if(IBR2){ t = t.replace(/[`~]/g, "'"); if(tag === 'EXTRA' && /senza\s+(lattosio|glutine)/i.test(t)){ B.push({k: 'sign', mk: '`', s: t, dng: false, tag: 'NOTA'}); return; } var mk = {SENZA: '~', EXTRA: '++', NOTA: '!', SOLO: '='}[tag] || '!', tx = (tag === 'SENZA' ? 'SENZA ' : (tag === 'SOLO' ? 'SOLO ' : '')) + t; B.push({k: 'sign', mk: mk, s: tx, dng: IBR_ALG.test(t), tag: tag}); return; }
   B.push({k: 'mod', tag: tag, s: t}); };
  var one = function(t){ t = String(t); if(/^senza\s+/i.test(t)) add('SENZA', t.replace(/^senza\s+/i, '')); else if(t.charAt(0) === '+') add('EXTRA', t.replace(/^\+\s*/, '')); else add('NOTA', t.replace(/^!\s*/, '')); };
  if(inf.gusti){ inf.gusti.parts.forEach(function(pt){ B.push({k: 'gusto', s: '1/' + inf.gusti.parts.length + ' ' + String(pt.name).toUpperCase()}); (pt.mods || []).forEach(one); }); }
  if(inf.solo){ var st0 = 'SOLO'; try{ st0 = bpSoloText(inf.soloKeep); }catch(e){} st0 = String(st0); if(/^solo\b/i.test(st0)) add('SOLO', st0.replace(/^solo\s*/i, ''), true); else add('NOTA', st0); }
  if(!inf.solo) inf.rem.forEach(function(x){ add('SENZA', x); });
  f(inf.add).forEach(function(x){ add('EXTRA', x); });
  if(inf.drink) add('BIBITA', String(inf.drink).toUpperCase());
  f(inf.notes).forEach(function(x){ add('NOTA', x); });
  f(inf.other).forEach(function(x){ add('NOTA', x); });
 }
 function ibrSplitName(hd){
  var base = String(hd || '').trim(), menu = '', size = '', par = [];
  if(/^men[u\u00F9]\s+/i.test(base)){ menu = 'MENU'; base = base.replace(/^men[u\u00F9]\s+/i, ''); }
  base = base.replace(/\s*\(([^)]*)\)/g, function(_, x){ par.push('(' + String(x).toUpperCase() + ')'); return ''; });
  var sm = base.match(/\s+((?:(?:maxi|baby|xl)\s+)?integrale|maxi|baby|xl|piccola|media|grande)\s*$/i); if(sm){ size = sm[1].toUpperCase(); base = base.slice(0, sm.index); }
  return {base: base.trim(), desc: [menu, size].concat(par).filter(Boolean).join(' ')};
 }
 function ibrEvent(o){ try{ var t = window.bpSala && window.bpSala.tag(o); return t ? ' (' + t + ')' : ''; }catch(e){ return ''; } }
 function ibrItem(B, i, o2){
  o2 = o2 || {}; var inf = itemInfo(i), hd, lab = '';
  if(inf.service){ if(!o2.kit) B.push({k: 'lr', l: inf.title, r: money(i.line_total)}); return inf; }
  try{ lab = bpCompletoLabel(i) || ''; }catch(e){}
  if(o2.kit) hd = [inf.title, lab ? '(' + lab + ')' : '', inf.tag, inf.vol].filter(Boolean).join(' ');
  else { hd = inf.head; if(inf.menuRow && !/^men[uù]\b/i.test(hd)) hd = 'Menu ' + hd; if(lab) hd += ' (' + lab + ')'; }
  var sp = IBR2 ? ibrSplitName(hd) : {base: hd, desc: ''};
  var desc = sp.desc, szTag = IBR2 && (inf.tag === 'MAXI' || inf.tag === 'BABY' || /INTEGRALE$/.test(inf.tag)) ? inf.tag : '';
  if(szTag){ B.push({k: 'size', s: szTag}); desc = String(desc || '').replace(new RegExp('\\b' + szTag + '\\b'), '').trim(); } /* b38.109: formato in una barra grande sopra il nome */
  B.push({k: 'item', qty: inf.qty, name: sp.base, desc: desc, price: o2.kit ? '' : money(i.line_total), ing: DSG ? (inf.gusti ? inf.gusti.parts.map(function(pt){ return pt.ing; }).filter(Boolean) : inf.base) : null});
  if(!o2.kit && inf.qty > 1) B.push({k: 'sub', s: inf.qty + ' x ' + money(bpUnitPrice(i))});
  if(o2.kit) try{ var ki = bpKebInfo(i), lb0 = B[B.length - 1]; if(ki && ki.ing.length){ if(DSG && lb0 && lb0.k === 'item'){ lb0.ing = ki.ing; lb0.ingF = 1; } else B.push({k: 'sub', s: ki.ing.join(', ')}); } }catch(e){} /* b38.493: مكونات الكباب والفلافل في ورقة المطبخ */
  ibrMods(B, inf, o2.noFry);
  return inf;
 }
 function ibrFornoBox(B, head, G){
  if(!G || !G.length) return;
  if(IBR2){ var nPz = 0; G.forEach(function(g){ g.n.forEach(function(x){ nPz += Number(x.q) || 0; }); }); B.push({k: 'forno', head: head, n: nPz, G: G.map(function(g){ return {big: g.l.map(function(x){ return String(x).toUpperCase(); }).join(' + ') + (g.fr ? ' x' + g.fr : ''), small: g.n.map(function(x){ return x.q + 'x ' + x.n; }).join(', ')}; })}); return; }
  var L = [];
  G.forEach(function(g){ L.push({s: g.n.map(function(x){ return x.q + 'x ' + x.n; }).join(', '), sz: 'l'}); L.push({s: '+ ' + g.l.join(', + '), sz: 'm'}); });
  B.push({k: 'box', head: head, lines: L});
 }
 function ibrAllergy(B, ALG){
  var seen = {}, tags = [];
  ALG.rows.forEach(function(r){ r.tags.forEach(function(t){ var k = String(t).toUpperCase(); if(!seen[k]){ seen[k] = 1; tags.push(k); } }); });
  try{ var an = ALG.note && window.bpUno ? bpUno.allergy(ALG.note).a.toUpperCase() : ''; if(an && !seen[an]) tags.push(an); }catch(e){} /* b38.512: il nome dell'allergia, non «vedi note» */
  if(IBR2){ B.push({k: 'dng', s: 'ALLERGIA: ' + tags.join(' / ')}); return; }
  var L = ALG.rows.map(function(r){ return {s: r.q + 'x ' + r.name, sz: 'l'}; });
  if(ALG.note) L.push({s: 'NOTE: ' + ALG.note, sz: 'm'});
  B.push({k: 'box', head: 'ALLERGIA: ' + tags.join(' / '), lines: L});
 }
 function ibrBuildReceipt(o, items){
  if(IBR2) return ibrBuildReceipt2(o, items);
  var B = [], pn = splitTimeAndNotes(o.notes), tblNo = ''; try{ tblNo = bpTableNo(o); }catch(e){}
  var isCons = String(o.order_type || '').toLowerCase().indexOf('consegna') >= 0, cashRaw = pn.cashInfo, notes = pn.cleanNotes || '';
  if(tblNo && notes) notes = String(notes).replace(/(?:\u{1F37D}️?\s*)?\btavolo\s*(?:n[°o.]?\s*)?\d{1,3}\b[\s·,;\-–]*/giu, '').trim();
  var custRaw = String(o.customer_name || '').trim();
  var custIsTable = !!tblNo && /^(?:\u{1F37D}️?\s*)?tavolo\s*(?:n[°o.]?\s*)?\d{1,3}$/iu.test(custRaw);
  var regHM = ''; try{ regHM = fmtHM(o.created_at); }catch(e){}
  var tl = isCons ? 'CONSEGNA' : (tblNo ? 'TAVOLO ' + tblNo : (/tavolo/i.test(String(o.order_type || '')) ? 'TAVOLO' : 'ASPORTO'));
  try{ if(window.bpCc && window.bpCc.isPrio(o)) B.push({k: 'bar', l: '* PRIORITA / ATTENZIONE *', c: 1}); }catch(e){}
  try{ if(window.bpShop.popt('logo')) B.push({k: 'logo'}); }catch(e){}
  var c0 = {}; try{ c0 = window.bpShop.cfg(); }catch(e){}
  try{ if(window.bpShop.popt('shop')){ B.push({k: 'center', s: String(c0.name || bpBrandName()).toUpperCase(), sz: 'xl'}); var ad = [c0.address, c0.phone ? 'Tel. ' + c0.phone : ''].filter(Boolean).join(' - '); if(ad) B.push({k: 'center', s: ad, sz: 's'}); } }catch(e){}
  B.push({k: 'center', s: 'DOCUMENTO NON FISCALE - uso interno', sz: 's'});
  try{ if(window.bpIsOnlineOrder && bpIsOnlineOrder(o)) B.push({k: 'center', s: '>>> ONLINE <<<', sz: 'l'}); }catch(e){}
  var t0 = pn.time ? String(pn.time) : '', tt = t0 ? (/^\d/.test(t0) ? 'ORE ' + t0 : t0.toUpperCase()) : '';
  B.push({k: 'bar', l: tl, r: tt, sz: 'l'});
  var sq = ''; try{ sq = window.bpShop.seq(o); }catch(e){}
  B.push({k: 'id', id: '#' + o.id, right: [sq ? 'N.' + sq : '', regHM ? 'reg. ' + regHM : ''].filter(Boolean).join(' ')});
  var dyT = bpDayTag(o); if(dyT) B.push({k: 'center', s: 'PRENOTATO - DA FARE SOLO', sz: 'm'}, {k: 'bar', l: dyT.g, r: dyT.d, sz: 'l'});
  try{ if(window.bpShop.isCopy(o)) B.push({k: 'center', s: '*** COPIA ***', sz: 'l'}); }catch(e){}
  try{ var ALG = bpAllergyScan(items, notes); if(ALG.any) ibrAllergy(B, ALG); }catch(e){}
  var CL = [];
  if(!custIsTable && (custRaw || isCons)) CL.push({s: custRaw || 'Cliente', sz: 'xl'});
  if(o.address) CL.push({s: o.address, sz: 'l'});
  if(o.phone) CL.push({s: 'Tel. ' + o.phone, sz: 'l'});
  if(CL.length) B.push({k: 'box', lines: CL});
  if(notes) B.push({k: 'box', head: 'NOTE', lines: [{s: notes, sz: 'l'}]});
  var food = items.filter(function(i){ return !bpIsSvc(i.product_name); });
  var PRE = [], POST = []; try{ PRE = window.bpPreFo ? bpPreFo.groups(food) : []; }catch(e){} try{ POST = window.bpPB ? bpPB.groups(food) : []; }catch(e){}
  var groups = window.bpCompactGroups(items), hasPz = groups.some(function(g){ return g.title === 'PIZZE'; }), totalQty = 0;
  if(!hasPz) ibrFornoBox(B, 'PRIMA FORNO', PRE);
  groups.forEach(function(g){
   if(g.title === 'PIZZE') ibrFornoBox(B, 'PRIMA FORNO', PRE);
   if(g.title) B.push({k: 'sec', title: g.title, n: g.n});
   g.arr.forEach(function(i, k){
    if(k) B.push({k: 'dot'});
    var inf = ibrItem(B, i); if(!inf.service) totalQty += inf.qty;
   });
   if(g.title === 'PIZZE') ibrFornoBox(B, 'DOPO FORNO', POST);
  });
  if(!hasPz) ibrFornoBox(B, 'DOPO FORNO', POST);
  if(!items.length) B.push({k: 'center', s: 'Nessun prodotto registrato.', sz: 'm'});
  B.push({k: 'rule', ch: '-'});
  try{ if(!tblNo){ var bg = bpGoSummary(items); if(bg.length) B.push({k: 'borsa', arr: bg.map(function(it){ var m = String(it).replace(/Pizz[ae] Maxi/g, 'Famiglia').match(/^(\d+)\s+(.*)$/); return m ? {n: m[1], lab: m[2]} : {n: '', lab: String(it)}; })}); } }catch(e){}
  var SV = bpSvcSplit(items);
  if(SV.deliv) B.push({k: 'lr', l: 'Consegna:', r: '+ ' + eur(SV.deliv), sz: 'm'});
  SV.extra.forEach(function(x){ B.push({k: 'lr', l: 'Extra' + (x.why ? ' (' + x.why + ')' : '') + ':', r: '+ ' + eur(x.v), sz: 'm'}); });
  SV.disc.forEach(function(x){ B.push({k: 'lr', l: 'Sconto' + (x.why ? ' (' + x.why + ')' : '') + ':', r: '- ' + eur(x.v), sz: 'm'}); });
  var tot = Number(o.total || 0), paid = !!pn.paid, posDue = false; try{ posDue = bpPosDue(o); }catch(e){}
  var pay = ''; try{ pay = bpPayTx(o).toUpperCase(); }catch(e){ pay = 'CONTANTI'; }
  B.push({k: 'lr', l: 'Totale articoli', r: totalQty + ' pz', sz: 'm'});
  B.push({k: 'lr', l: 'Pagamento', r: pay, sz: 'm'});
  B.push({k: 'total', l: 'TOTALE', r: eur(tot)});
  if(paid) B.push({k: 'center', s: 'PAGATO', sz: 'xxl'});
  else if(posDue) B.push({k: 'box', lines: [{s: 'PAGA CON POS', sz: 'xl', c: 1}, {s: isCons ? '*** PORTA IL POS ***' : '*** DA INCASSARE COL POS ***', sz: 'm', c: 1}]});
  else {
   var l2 = pay;
   if(cashRaw){ var m = String(cashRaw).replace(',', '.').match(/(\d+(?:\.\d+)?)/), g = m ? parseFloat(m[1]) : NaN; if(g > tot) l2 += ' - Paga ' + money(g) + ' -> RESTO ' + eur(Math.round((g - tot) * 100) / 100); else l2 += ' - Cassa: ' + cashRaw; }
   B.push({k: 'center', s: l2, sz: 'l'});
  }
  if(isCons && o.address && bpReceiptQrOn()) B.push({k: 'qr', url: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(bpNavDest(o).q)});
  try{ if(bpPOpt('footer')){ var fp = bpShopFooterParts(); B.push({k: 'center', s: fp.thanks, sz: 's'}); if(fp.hours) B.push({k: 'center', s: fp.hours, sz: 's'}); } }catch(e){}
  return B;
 }

 function ibrTimeBlock(B, pn){
  var t0 = pn.time ? String(pn.time).trim() : '';
  if(t0 && /^\d/.test(t0)) B.push({k: 'time', s: 'ORE ' + t0, w: 3, h: 3});
  else B.push({k: 'time', s: (t0 || 'PRIMA POSSIBILE').toUpperCase(), w: 2, h: 2});
 }
 function ibrBuildReceipt2(o, items){
  var B = ZB(), pn = splitTimeAndNotes(o.notes), tblNo = ''; try{ tblNo = bpTableNo(o); }catch(e){}
  var isCons = String(o.order_type || '').toLowerCase().indexOf('consegna') >= 0, cashRaw = pn.cashInfo, notes = pn.cleanNotes || '';
  if(tblNo && notes) notes = String(notes).replace(/(?:\u{1F37D}️?\s*)?\btavolo\s*(?:n[°o.]?\s*)?\d{1,3}\b[\s·,;\-–]*/giu, '').trim();
  var custRaw = String(o.customer_name || '').trim();
  var custIsTable = !!tblNo && /^(?:\u{1F37D}️?\s*)?tavolo\s*(?:n[°o.]?\s*)?\d{1,3}$/iu.test(custRaw);
  var regHM = ''; try{ regHM = fmtHM(o.created_at); }catch(e){}
  var tl = isCons ? 'CONSEGNA' : (tblNo ? 'TAVOLO ' + tblNo : (/tavolo/i.test(String(o.order_type || '')) ? 'TAVOLO' : 'ASPORTO'));
  B.z = 'prio';
  try{ if(window.bpCc && window.bpCc.isPrio(o)) B.push({k: 'bar', l: '* PRIORITA / ATTENZIONE *', c: 1}); }catch(e){}
  try{ if(DSG || window.bpShop.popt('logo')) B.z = 'logo', B.push({k: 'logo'}); }catch(e){}
  try{ if(DSG || window.bpShop.popt('shop')){ var c0 = window.bpShop.cfg(); B.z = 'shop'; B.push({k: 'center', s: String(c0.name || bpBrandName()).toUpperCase(), sz: 'l'}); if(DSG){ B.z = 'shopinfo'; if(c0.address) B.push({k: 'center', s: c0.address}); if(c0.phone) B.push({k: 'center', s: 'Tel. ' + c0.phone}); } } }catch(e){}
  B.z = 'nofisc'; B.push({k: 'center', s: 'DOCUMENTO NON FISCALE - uso interno', sz: 's'});
  B.z = 'online'; try{ if(window.bpIsOnlineOrder && bpIsOnlineOrder(o)) B.push({k: 'center', s: '>>> ONLINE <<<', sz: 'l'}); }catch(e){}
  B.z = 'tipo'; B.push({k: 'bar', l: tl + ibrEvent(o), c: 1, sz: 'l'});
  B.z = 'ora'; ibrTimeBlock(B, pn);
  var sq = ''; try{ sq = window.bpShop.seq(o); }catch(e){}
  B.z = 'numero'; B.push({k: 'id', id: sq ? 'N.' + sq : '#' + o.id, right: sq ? '#' + o.id : ''});
  if(DSG){ B.z = 'data'; B.push({k: 'center', s: 'Registrato ' + fmtWhen(o.created_at)}); }
  B.z = 'copia'; var dyT = bpDayTag(o); if(dyT) B.push({k: 'center', s: 'PRENOTATO - DA FARE SOLO', sz: 'm'}, {k: 'center', s: '>>> ' + dyT.g + ' ' + dyT.d + ' <<<', sz: 'l'}); try{ if(window.bpShop.isCopy(o)) B.push({k: 'center', s: '*** COPIA ***', sz: 'l'}); }catch(e){}
  B.z = 'allergia'; try{ var ALG = bpAllergyScan(items, notes); if(ALG.any) ibrAllergy(B, ALG); }catch(e){}
  B.z = 'note'; if(notes) B.push({k: 'box', head: 'NOTE', lines: [{s: notes, sz: 'l'}]});
  var food = items.filter(function(i){ return !bpIsSvc(i.product_name); });
  var PRE = [], POST = []; try{ PRE = window.bpPreFo ? bpPreFo.groups(food) : []; }catch(e){} try{ POST = window.bpPB ? bpPB.groups(food) : []; }catch(e){}
  var groups = window.bpCompactGroups(items), hasPz = groups.some(function(g){ return g.title === 'PIZZE'; });
  B.z = 'prima'; ibrFornoBox(B, 'PRIMA FORNO', PRE); B.z = 'prodotti';
  groups.forEach(function(g){
   if(g.title) B.push({k: 'sec', title: g.title, n: g.n});
   g.arr.forEach(function(i, k){ if(k) B.push({k: 'dot'}); ibrItem(B, i); });
   if(g.title === 'PIZZE'){ B.z = 'dopo'; ibrFornoBox(B, 'DOPO FORNO', POST); B.z = 'prodotti'; }
  });
  if(!hasPz){ B.z = 'dopo'; ibrFornoBox(B, 'DOPO FORNO', POST); } B.z = 'prodotti';
  if(!items.length) B.push({k: 'center', s: 'Nessun prodotto registrato.', sz: 'm'});
  var tot = Number(o.total || 0), paid = !!pn.paid, posDue = false; try{ posDue = bpPosDue(o); }catch(e){}
  if(DSG){ B.z = 'nome'; if(!custIsTable && custRaw) B.push({k: 'center', s: custRaw}); B.z = 'indirizzo'; if(o.address) B.push({k: 'center', s: o.address}); B.z = 'telefono'; if(o.phone) B.push({k: 'center', s: 'Tel. ' + o.phone}); }
  B.z = 'cliente'; var CL = [];
  if(!custIsTable && custRaw) CL.push({s: custRaw, sz: 'xl'});
  if(o.address) CL.push({s: o.address, sz: 'l'});
  if(o.phone) CL.push({s: 'Tel. ' + o.phone, sz: 'l'});
  var clLab = isCons ? 'CONSEGNA' : (/tavolo/i.test(String(o.order_type || '')) || tblNo ? '' : 'RITIRO');
  if(clLab && CL.length){ B.push({k: 'cbar', l: 'CLIENTE', r: clLab}); B.push({k: 'lines', lines: CL}); }
  B.z = 'sep'; B.push({k: 'rule', ch: '-'}); B.z = 'borsa';
  try{ if(!tblNo){ var bg = bpGoSummary(items); if(bg.length) B.push({k: 'borsa', arr: bg.map(function(it){ var m = String(it).replace(/Pizz[ae] Maxi/g, 'Famiglia').match(/^(\d+)\s+(.*)$/); return m ? {n: m[1], lab: m[2]} : {n: '', lab: String(it)}; })}); } }catch(e){}
  var SV = bpSvcSplit(items);
  B.z = 'supplementi'; if(SV.deliv) B.push({k: 'lr', l: 'Consegna:', r: '+ ' + eur(SV.deliv), sz: 'm'});
  SV.extra.forEach(function(x){ B.push({k: 'lr', l: 'Extra' + (x.why ? ' (' + x.why + ')' : '') + ':', r: '+ ' + eur(x.v), sz: 'm'}); });
  SV.disc.forEach(function(x){ B.push({k: 'lr', l: 'Sconto' + (x.why ? ' (' + x.why + ')' : '') + ':', r: '- ' + eur(x.v), sz: 'm'}); });
  var pay = ''; try{ pay = bpPayTx(o).toUpperCase(); }catch(e){ pay = 'CONTANTI'; }
  B.z = 'pagamento'; if(paid) B.push({k: 'center', s: 'PAGATO', sz: 'xxl'});
  else if(posDue) B.push({k: 'box', lines: [{s: 'PAGA CON POS', sz: 'xl', c: 1}].concat(isCons ? [{s: '*** PORTA IL POS ***', sz: 'm', c: 1}] : [])});
  else {
   var l2 = pay;
   if(cashRaw){ var m = String(cashRaw).replace(',', '.').match(/(\d+(?:\.\d+)?)/), g = m ? parseFloat(m[1]) : NaN; if(g > tot) l2 += ' - Paga ' + money(g) + ' -> RESTO ' + eur(Math.round((g - tot) * 100) / 100); else l2 += ' - Cassa: ' + cashRaw; }
   B.push({k: 'center', s: l2, sz: 'l'});
  }
  if(DSG){ B.z = 'pezzi'; B.push({k: 'lr', l: 'Totale articoli', r: qtyOf(food) + ' pz'}); }
  B.z = 'totale'; B.push({k: 'total', l: 'TOTALE', r: eur(tot)});
  B.z = 'qr'; if(isCons && o.address && (DSG || bpReceiptQrOn())) B.push({k: 'qr', url: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(bpNavDest(o).q)});
  B.z = 'footer'; try{ if(DSG || bpPOpt('footer')){ var fp = bpShopFooterParts(); B.push({k: 'center', s: fp.thanks, sz: 's'}); if(DSG && fp.hours) B.push({k: 'center', s: fp.hours, sz: 's'}); } }catch(e){}
  return B;
 }
 function ibrBuildKitchen(o, items){
  var B = ZB(), pn = splitTimeAndNotes(o.notes), tblNo = ''; try{ tblNo = bpTableNo(o); }catch(e){}
  var isCons = String(o.order_type || '').toLowerCase().indexOf('consegna') >= 0;
  var food = items.filter(function(i){ return !bpIsSvc(i.product_name); });
  var KS = bpKitchenSplit(food), FP = {total: 0}; try{ FP = bpFriedPlan(items); }catch(e){}
  B.z = 'prio'; try{ if(window.bpCc && window.bpCc.isPrio(o)) B.push({k: 'bar', l: '* PRIORITA / ATTENZIONE *', c: 1}); }catch(e){}
  B.z = 'titolo'; B.push({k: 'bar', l: 'COMANDA CUCINA', c: 1, sz: 'l'});
  B.z = 'online'; try{ if(window.bpIsOnlineOrder && bpIsOnlineOrder(o)) B.push({k: 'center', s: '>>> ONLINE <<<', sz: 'l'}); }catch(e){}
  var tm = pn.time ? String(pn.time) : '', tt = tm ? (/^\d/.test(tm) ? 'ORE ' + tm : tm.toUpperCase()) : '';
  var kl = isCons ? 'CONSEGNA' : (tblNo ? 'TAVOLO ' + tblNo : (/tavolo/i.test(String(o.order_type || '')) ? 'TAVOLO' : 'RITIRO'));
  B.z = 'tipo'; if(IBR2){ B.push({k: 'bar', l: kl + ibrEvent(o), c: 1, sz: 'l'}); B.z = 'ora'; ibrTimeBlock(B, pn); } else B.push({k: 'bar', l: kl, r: tt, sz: 'l'});
  var sq = ''; try{ sq = window.bpShop.seq(o); }catch(e){}
  B.z = 'numero'; if(IBR2) B.push({k: 'id', id: sq ? 'N.' + sq : '#' + o.id, right: sq ? '#' + o.id : ''}); else B.push({k: 'id', id: '#' + o.id, right: sq ? 'N.' + sq : ''});
  if(DSG && o.customer_name){ B.z = 'nome'; B.push({k: 'center', s: String(o.customer_name).trim()}); }
  B.z = 'promo'; try{ var pr = bpPromoNames(items); if(pr.length) B.push({k: 'center', s: 'PROMO: ' + pr.join(' + '), sz: 'm'}); }catch(e){}
  B.z = 'allergia'; try{ var ALG = bpAllergyScan(items, pn.cleanNotes); if(ALG.any) ibrAllergy(B, ALG); }catch(e){}
  B.z = 'note'; if(pn.cleanNotes) B.push({k: 'box', head: 'NOTE', lines: [{s: pn.cleanNotes, sz: 'l'}]});
  B.z = 'prima'; try{ ibrFornoBox(B, 'PRIMA FORNO', window.bpPreFo ? bpPreFo.groups(food) : []); }catch(e){}
  B.z = 'prodotti';
  var sec = function(title, arr){
   if(!arr.length) return;
   B.push({k: 'sec', title: title, n: qtyOf(arr)});
   arr.forEach(function(i, k){ if(k) B.push({k: 'dot'}); ibrItem(B, i, {kit: true}); }); /* b38.512: la riga dice sempre tutto (prima «+ Patatine» nella piadina spariva) */
  };
  sec('PANINI & PIADINE', KS.panino);
  sec('PIZZA KEBAB', KS.kebabPz);
  var FU = null; try{ FU = window.bpUno && bpUno.model(o, items, bpUno.DEF).F.rows; }catch(e){} /* b38.512: ogni fritto col suo nome, e le patatine con dove vanno */
  if(FU && FU.length){ B.push({k: 'sec', title: 'DA FRIGGERE', n: ''}); FU.forEach(function(r){ B.push({k: 'big', s: r.n + ' ' + r.t.toUpperCase()}); if(r.s) B.push({k: 'sub', s: r.s}); }); }
  else if(FP.total){
   B.push({k: 'sec', title: 'FRITTI', n: FP.total});
   [['PATATINE SINGOLE', FP.single], ['PATATINE MENU', FP.menu], ['PATATINE SU PIZZA', FP.pizza], ['PATATINE DENTRO', FP.dentro], ['ALTRI FRITTI', FP.other]].forEach(function(x){
    if(!x[1] || !x[1].n) return; B.push({k: 'big', s: x[0] + ' x' + x[1].n});
    (x[1].rows || []).forEach(function(r){ B.push({k: 'sub', big: 1, s: '- ' + r.label + (r.n > 1 && r.label.indexOf(r.n + 'x ') !== 0 ? ' x' + r.n : '')}); });
   });
  }
  sec('DOLCI', KS.dolce);
  B.z = 'dopo'; try{ ibrFornoBox(B, 'DOPO FORNO', window.bpPB ? bpPB.groups(food).map(function(g){ return Object.assign({}, g, {fr: 0, l: g.l.filter(function(x){ return !(FP.total && /^patatin/i.test(x)); })}); }).filter(function(g){ return g.l.length; }) : []); }catch(e){}
  B.z = 'pezzi'; B.push({k: 'right', s: 'TOT ' + (qtyOf(KS.panino) + qtyOf(KS.kebabPz) + qtyOf(KS.dolce) + (FP.total || 0)) + ' pz'});
  return B;
 }
 /* ---- disegnatore 1: testo ESC/POS ---- */
 function ibrEsc(d, B){
  var cols = d.cols, SZ = {xxl: {b: 1, w: 3, h: 3}, xl: {b: 1, w: 2, h: 2}, l: {b: 1, h: 2}, m: {b: 1}, s: {f: 'B'}};
  var rv = function(on){ d.raw([0x1D, 0x42, on ? 1 : 0]); };
  if(IBR2) ibrDefMarks(d);
  var curLs = -1;
  var ls = function(n){ if(n !== curLs){ d.raw([0x1B, 0x33, n]); curLs = n; } };
  var hOf = function(z){ return z.h === 3 ? 76 : (z.h === 2 ? 52 : 40); };
  var need = function(b){
   var k = b.k, m = 40;
   if(k === 'time') return b.h === 3 ? 76 : 52;
   if((k === 'sub' && b.big) || k === 'item' || k === 'sign' || k === 'gusto' || k === 'big' || k === 'forno' || k === 'id' || k === 'total' || k === 'dng') return 52;
   if(k === 'bar' || k === 'sec' || k === 'cbar') return (b.sz === 'l' || (IBR1 && k === 'sec')) ? 52 : 40;
   if(k === 'center' || k === 'text' || k === 'lr') return hOf(SZ[b.sz || 'm']);
   if(k === 'box' || k === 'lines'){ (b.lines || []).forEach(function(ln){ m = Math.max(m, hOf(SZ[ln.sz || 'm'])); }); if(b.head) m = Math.max(m, 52); return m; }
   return 40;
  };
  var lastBox = false;
  B.forEach(function(b){
   var sz = SZ[b.sz || 'm'], wasBox = lastBox; lastBox = (b.k === 'box');
   ls(need(b));
   switch(b.k){
    case 'gap': d.gap(b.n || 6); break;
    case 'logo': try{ d.logo(); }catch(e){} break;
    case 'center': d.p(b.s, Object.assign({a: 'c'}, sz)); break;
    case 'right': d.p(b.s, {a: 'r', b: 1}); break;
    case 'text': d.p(b.s, sz, b.ind || 0); break;
    case 'rule': d.rule(b.ch || '-'); break;
    case 'dot': d.rule('.'); break;
    case 'sub':
     if(b.big){ d.gap(3); d.p(b.s, {b: 1, w: 2, h: 2}, 2); break; } /* b38.185: nomi dei fritti leggibili in cucina */
     d.p('   ' + b.s, b.b ? {b: 1} : {f: 'B'}, 3); break;
    case 'big': d.gap(4); d.p(b.s, {b: 1, w: 2, h: 2}); break;
    case 'dng': (function(){ var tx = '` ' + d.c(String(b.s).toUpperCase()).replace(/[`~]/g, "'") + ' `'; d.gap(4); d.st({b: 1, h: 2}); d.put(rep(' ', Math.max(0, Math.floor((cols - tx.length) / 2))), true); ibrPutMarks(d, tx); d.gap(3); })(); break;
    case 'cbar': d.gap(7); d.bar(b.l, b.r, {b: 1, pad: 1, h: 2}); d.gap(4); break;
    case 'time': d.gap(3); d.p(b.s, {a: 'c', b: 1, w: b.w, h: b.h}); d.gap(3); break;
    case 'lines': (b.lines || []).forEach(function(ln){ d.p(ln.s, Object.assign({a: 'l'}, SZ[ln.sz || 'm']), 0); }); break;
    case 'sign':
     if(IBR1 && b.tag && !PEN_DISABLED_NOW()){ /* b38.69: anche glutine/allergeni a penna */
      var ptxt = String(b.s).replace(/^(SENZA|SOLO)\s+/, function(m, a){ return a.charAt(0) + a.slice(1).toLowerCase() + ' '; });
      d.gap(2); if(d.penSign(b.tag, ptxt)) break; /* penna pronta: riga a mano con icona */
     }
     if(!b.dng && b.mk !== '`'){ /* b38.109: Senza / Extra / Note diversi dal nome: rientrati, piu' stretti; SENZA in negativo, note sottolineate */
      (function(){
       var inv = b.tag === 'SENZA' || b.tag === 'SOLO', und = b.tag === 'NOTA', mk = b.mk, w = Math.max(10, cols - 4 - mk.length - 3), LL = wrapText(d.c(String(b.s).toUpperCase().replace(/[`~]/g, "'")), w, w, 0), k;
       d.gap(4);
       for(k = 0; k < LL.length; k++){
        d.st({b: 1, h: 2}); d.put('    ', true);
        if(inv) rv(1);
        ibrPutMarks(d, ' ' + (k ? rep(' ', mk.length) : mk) + ' ', true);
        if(und) d.st({b: 1, h: 2, u: 1});
        d.put(LL[k], true);
        if(und) d.st({b: 1, h: 2});
        if(inv){ d.put(' ', true); rv(0); }
        d.put('');
       }
      })();
      break;
     }
     (function(){
      var W2 = Math.floor(cols / 2), mk = b.mk, ml = (mk === '`' || mk === '~') ? 1 : mk.length, txt = (b.dng ? '` ' : '') + String(b.s).toUpperCase().replace(/[`~]/g, "'"), tc = d.c(txt), inner = Math.max(6, W2 - 2 * (ml + 1)), LL = wrapText(tc, inner, inner, 0), k, ln, both = LL.length === 1;
      if(!both){ inner = Math.max(6, W2 - ml - 1); LL = wrapText(tc, inner, inner, 0); }
      d.gap(3);
      for(k = 0; k < LL.length; k++){ ln = (k ? rep(' ', ml + 1) : mk + ' ') + LL[k]; if(k === LL.length - 1 && (both || ln.length - (mk.length - ml) + ml + 1 <= W2)) ln += ' ' + mk; d.st({b: 1, w: 2, h: 2}); ibrPutMarks(d, ln); }
     })();
     break;
    case 'forno':
     /* b38.186: stessa barra delle sezioni (PIZZE): titolo a sinistra, numero di pizze a destra */
     d.gap(8); d.bar(b.head, String(b.n), {b: 1, pad: 1, h: 2, w: (IBR1 && (b.head.length + String(b.n).length + 3) <= Math.floor(cols / 2)) ? 2 : 1}); d.gap(3);
     b.G.forEach(function(g){
      var bigL = d.c(g.big), sm = d.c(g.small);
      if(bigL.length * 2 + 1 + sm.length <= cols){ d.st({b: 1, w: 2, h: 2}); d.put(bigL, true); d.st({f: 'B'}); d.put(' ' + sm); }
      else { d.p(bigL, {b: 1, w: 2, h: 2}); d.p('  ' + sm, {f: 'B'}); }
     });
     d.rule('-'); d.gap(2);
     break;
    case 'gusto':
     (function(){ var W2 = Math.floor(cols / 2) - 2, LL = wrapText(d.c(String(b.s)), W2, W2, 0), k; d.gap(3); for(k = 0; k < LL.length; k++){ d.st({b: 1, w: 2, h: 2}); d.put('  ' + (k ? '    ' : '') + LL[k]); } })();
     break;
    case 'lr': d.lr(b.l, b.r, sz, 2); break;
    case 'bar': d.gap(7); d.bar(b.l, b.r || '', b.c ? {c: 1, b: 1, h: b.sz === 'l' ? 2 : 1} : {b: 1, h: b.sz === 'l' ? 2 : 1, pad: 1}); d.gap(4); break;
    case 'sec':
     if(IBR1){ var secBig = (String(b.title).length + String(b.n).length + 3) <= Math.floor(cols / 2); d.gap(8); d.bar(b.title, String(b.n), {b: 1, pad: 1, h: 2, w: secBig ? 2 : 1}); d.gap(3); break; } /* b38.67: Ibrido 1 = barra sezione e conteggio piu' grandi */
     d.gap(8); d.bar(b.title, String(b.n), {b: 1, pad: 1}); d.gap(3); break;
    case 'total': d.gap(5); d.bar(b.l, b.r, {b: 1, w: 2, h: 2, pad: 1}); d.gap(4); break;
    case 'id':
     d.gap(4); var L = d.c(b.id), R = d.c(b.right || '');
     d.st({b: 1, w: 2, h: 2}); d.put(L, true);
     d.st({b: 1, h: /^#/.test(R) ? 2 : 1}); d.put(R ? rep(' ', Math.max(1, cols - L.length * 2 - R.length)) + R.slice(0, Math.max(0, cols - L.length * 2 - 1)) : ''); /* b38.172: #ordine a doppia altezza */
     break;
    case 'box':
     if(!wasBox){ d.gap(4); d.rule('='); }
     if(b.head) d.bar(b.head, '', {c: 1, b: 1});
     (b.lines || []).forEach(function(ln){ if(IBR1 && b.head === 'NOTE' && !PEN_LIGHT && !PEN_DISABLED_NOW() && d.penSign('NOTA', ln.s)) return; /* b38.106: anche la nota dell'ordine a penna */ d.p(ln.s, Object.assign({a: ln.c ? 'c' : 'l'}, SZ[ln.sz || 'm']), 0); });
     d.rule('='); d.gap(3);
     break;
    case 'size': d.raw([0x1B, 0x32]); curLs = -1; d.gap(6); var sTx = '>>> ' + b.s + ' <<<'; if(d.c(sTx).length * 3 > cols) sTx = b.s; d.bar(sTx, '', {c: 1, b: 1, w: d.c(sTx).length * 3 > cols - 2 ? 2 : 3, h: 3}); break;
    case 'item':
     (function(){
      var W2 = Math.floor(cols / 2), pr = String(b.price || '').trim(), bd = ' ' + b.qty + ' ', ind = bd.length + 1;
      var LL = wrapText(d.c(String(b.name)).toUpperCase(), Math.max(6, W2 - ind), Math.max(6, W2 - ind), 0), k, done = false;
      var desc = b.desc ? d.c(String(b.desc)) : '';
      var isMenu = /^MENU\b/.test(desc); if(isMenu) desc = desc.replace(/^MENU\s*/, ''); /* b38.182: MENU grande in negativo su riga propria (si vede subito: patatine + bibita) */
      d.gap(6);
      for(k = 0; k < LL.length; k++){
       d.st({b: 1, w: 2, h: 2});
       if(k === 0){ rv(1); d.put(bd, true); rv(0); d.put(' ', true); } else d.put(rep(' ', ind), true);
       var used = (ind + LL[k].length) * 2;
       if(k < LL.length - 1){ d.put(LL[k]); continue; }
       if(desc && used + 1 + desc.length + (pr ? pr.length + 1 : 0) <= cols){ d.put(LL[k], true); d.st({b: 1}); d.put(' ' + desc + (pr ? rep(' ', cols - used - 1 - desc.length - pr.length) + pr : '')); done = true; }
       else if(!desc && pr && used + 1 + pr.length <= cols){ d.put(LL[k], true); d.st({b: 1}); d.put(rep(' ', cols - used - pr.length) + pr); done = true; }
       else {
        d.put(LL[k]);
        if(desc){ d.st({b: 1}); var dl = rep(' ', ind * 2) + desc; d.put(pr && dl.length + pr.length < cols ? dl + rep(' ', cols - dl.length - pr.length) + pr : dl); done = !!pr && dl.length + pr.length < cols; }
       }
      }
      if(!done && pr){ d.st({a: 'r', b: 1}); d.put(pr); }
      if(isMenu){ d.gap(4); d.st({b: 1, w: 2, h: 2}); d.put(rep(' ', ind), true); rv(1); d.put(' MENU ', true); rv(0); d.put(''); }
     })();
     break;
    case 'mod':
     (function(){
      var I = '  ', tg = ' ' + b.tag + ' ', avail = Math.max(8, cols - I.length - tg.length - 1), LL = wrapText(d.c(String(b.s || '')), avail, avail, 0), k;
      if(!LL.length) LL = [''];
      for(k = 0; k < LL.length; k++){
       d.st({b: 1}); d.put(I, true);
       if(k === 0){ rv(1); d.put(tg, true); rv(0); d.put(' ', true); } else d.put(rep(' ', tg.length + 1), true);
       d.put(LL[k]);
      }
     })();
     break;
    case 'borsa':
     if(IBR1){ /* b38.68: Ibrido 1 = CONTROLLO BORSA in testo normale ma grande, in riquadro (barra nera + caselle + numero in negativo); niente immagine */
      ls(52); d.gap(4); d.rule('='); d.bar('CONTROLLO BORSA', '', {c: 1, b: 1, h: 2});
      b.arr.forEach(function(it){
       var num = it.n ? ' ' + it.n + ' ' : '', lim = Math.max(6, Math.floor(cols / 2) - 5 - num.length), LL = wrapText(d.c(String(it.lab || '')), lim, lim, 0);
       LL.forEach(function(t, k){ d.st({b: 1, w: 2, h: 2}); if(k === 0){ d.put('[ ] ', true); if(num){ rv(1); d.put(d.c(num), true); rv(0); } d.put(' ', true); d.put(t); } else d.put(rep(' ', 5 + num.length) + t); });
      });
      d.rule('='); d.gap(3); break;
     }
     (function(){
      var cur = 7, first = true;
      d.st({b: 1}); d.put('BORSA: ', true);
      b.arr.forEach(function(it, k){
       var num = it.n ? ' ' + it.n + ' ' : '', lab = it.lab + (k < b.arr.length - 1 ? ',' : ''), w = num.length + lab.length + 2;
       if(cur + w > cols && !first){ d.put(''); d.st({b: 1}); d.put('       ', true); cur = 7; }
       d.st({b: 1}); if(num){ rv(1); d.put(d.c(num), true); rv(0); d.put(' ', true); } d.put(d.c(lab) + ' ', true);
       cur += w; first = false;
      });
      d.put(''); d.rule('-');
     })();
     break;
    case 'qr': try{ d.p('Naviga:', {a: 'c', f: 'B'}); d.qrCode(b.url, 6); d.blank(1); }catch(e){} break;
   }
  });
  return d;
 }
 /* instrada ricevuta/comanda verso Ibrido 1 o 2 (entrambi testo ESC/POS); true = gestito, false = si passa al Compatto */
 function ibrDispatch(d, o, items, kind){
  var s = ibrStyle(), cu = null;
  if(s === 'custom'){ try{ cu = window.bpRcDesign && window.bpRcDesign.active(kind); }catch(e){} if(!cu) s = 'ibrido1'; }
  if(s !== 'ibrido1' && s !== 'ibrido2' && s !== 'custom') return false;
  var mk = {b: d.buf.length, p: d.pv.length}, ns0 = cfg.ns;
  cfg.ns = 'std'; d.dd = true; IBR2 = true; DSG = cu;  IBR1 = (s === 'ibrido1' && !ibrPenOff()); /* b38.63: Ibrido 1 = Ibrido 2 + penna */
  try{
   var B = kind === 'k' ? ibrBuildKitchen(o, items) : ibrBuildReceipt(o, items);
   if(cu){ try{ d.dd = false; window.bpRcDesign.draw(d, B, cu, kind, {o: o, cap: PEN_CAP, lvl: PEN_LVL}); return true; }catch(e){ try{ bpWarn(e); }catch(e2){} if(window.__bpRcStrict) throw e; d.buf.length = mk.b; d.pv.length = mk.p; d.dd = true; d._k = null; d._penB = 0; d._penFail = false; DSG = null; IBR1 = !ibrPenOff(); B = kind === 'k' ? ibrBuildKitchen(o, items) : ibrBuildReceipt(o, items); } } /* b38.432: disegno in errore = si stampa Ibrido 1, mai niente */
   ibrEsc(d, B);
   return true;
  }catch(e){ try{ bpWarn(e); }catch(e2){} d.buf.length = mk.b; d.pv.length = mk.p; d.dd = false; d._k = null; return false; }
  finally{ cfg.ns = ns0; IBR2 = false; IBR1 = false; DSG = null; }
 }
 /* b38.447: a scelta (di norma spento) la carta intera come immagine; altrimenti righe di testo, veloci. 80 mm = 48 colonne piene */
 function appImg(){ return cfg.transport === 'app' && cfg.appImg === 1 && !!window.bpRcImage; }
 function newDoc(){ return new Doc({cols: appImg() && Number(cfg.cols || 42) === 42 && (Number(cfg.dots) || 576) === 576 ? 48 : Number(cfg.cols) || 42, cp: cfg.cp, kanji: cfg.kanji, qr: cfg.qr}); }
 function bigCap(){ return cfg.transport === 'app' ? 900000 : cfg.transport === 'usb' ? 150000 : 0; }
 function hasKitchen(items){ try{ return bpHasKitchenItems(items); }catch(e){ return false; } }
 /* v46: separate print jobs */
 function orderDoc(o, items, kitchenOnly){
 try{ var __bn = window.bpItemNotes && window.bpItemNotes.apply(o, items); if(__bn){ o = __bn.o; items = __bn.items; } }catch(e){} /* b38.335 */
 /* b38.93: ruolo stampante del dispositivo ('' = tutto, 'rc' = solo ricevuta, 'kit' = solo comanda) per una seconda stampante */
 var role = ''; try{ role = window.__bpRcRole || localStorage.getItem('bp_print_role') || ''; }catch(e){}
 if(role === 'kit') kitchenOnly = true;
 if(window.bpUno && !(window.bpRcDesign && window.bpRcDesign.forced)){ var un = bpUno.order(o, items, !!kitchenOnly, role); if(un) return un; } /* b38.512 */
 var kit = hasKitchen(items) && (!!kitchenOnly || (cfg.kitchen !== 0 && role !== 'rc'));
 var rc = null, kt = null, tries = (receiptStyle() === 'ibrido1' || receiptStyle() === 'custom') ? [[14000, false], [14000, true], [0, false]] : [[PEN_CAP, false]], ti, tot, big = receiptStyle() === 'custom' ? bigCap() : 0; if(receiptStyle() === 'custom') tries = [0, 1, 2, 3, 4, 5, 6].map(function(n){ return [11500, false, n]; }).concat([[0, false, 7]]); if(receiptStyle() === 'custom' && window.__bpRcFrom > 0) tries = tries.slice(window.__bpRcFrom); if(big) tries = [[big, false, 0], [60000, false, 2], [60000, false, 4]].concat(tries); /* b38.448: tutto a mano, riga per riga (provato sulla stampante del locale: veloce) */ /* b38.432: collegamento diretto (app, USB, seriale) = niente limite RawBT per le immagini */
 for(ti = 0; ti < tries.length; ti++){
  PEN_CAP = tries[ti][0]; PEN_LIGHT = tries[ti][1]; PEN_LVL = tries[ti][2] || 0; rc = null; kt = null; tot = 0;
  try{
   if(!kitchenOnly){ var d = newDoc(); receiptDoc(d, o, items); try{ if(window.bpSala) window.bpSala.escFoot(d, o); }catch(e){} if(kit && receiptStyle() === 'legacy'){ try{ window.bpShop.docCutLine(d); }catch(e){} } d.cut(); rc = d; tot += d.buf.length; }
   if(kit){ var d2 = newDoc(); kitchenDoc(d2, o, items); d2.cut(); kt = d2; tot += d2.buf.length; }
  }finally{ PEN_CAP = 7000; PEN_LIGHT = false; PEN_LVL = 0; }
  if(tot <= (tries[ti][0] >= 60000 ? big + 40000 : 15800) && !(rc && rc._penFail) && !(kt && kt._penFail)) break; /* b38.75: tutto a penna oppure niente (stesso aspetto per tutte le aggiunte); b38.74: ricevuta + comanda viaggiano insieme: restano sotto 16 KB = un solo invio */
 }
 var docs = [rc, kt].filter(Boolean);
 return {
 rc: rc, kt: kt,
 /* v47: ricevuta + comanda in UN SOLO flusso di byte (un solo invio: niente intent RawBT che si sovrascrivono) */
 bytes: function(){
 var parts = docs.map(function(x){ return x.bytes(); }), n = 0, out, off = 0, i;
 parts.forEach(function(b){ n += b.length; });
 out = new Uint8Array(n);
 for(i = 0; i < parts.length; i++){ out.set(parts[i], off); off += parts[i].length; }
 return out;
 },
 parts: function(){ return docs.map(function(x){ return x.bytes(); }); },
 preview: function(){ return docs.map(function(x){ return x.preview(); }).join('\n'); }
 };
 }
 function testDoc(){
 var d = newDoc();
 d.rule('=');
 d.p(bpBrandUp(), {a: 'c', b: 1, w: 2, h: 2});
 d.p('Stampa diretta ESC/POS OK', {a: 'c', b: 1});
 d.rule('=');
 d.p('Accenti: \u00E0 \u00E8 \u00E9 \u00EC \u00F2 \u00F9 \u00C0 \u00C8 \u00D2 \u00D9', {});
 d.p('Euro: \u20AC 12,50 Frazioni: \u00BD \u2153 \u00BC', {});
 d.bar('BARRA IN NEGATIVO', '3', {b: 1});
 d.lr('2x Margherita', '10,00', {b: 1}, 3);
 d.p(' Ingr.: Pomodoro, Mozzarella, Basilico', {f: 'B'});
 d.p(' EXTRA: BACON', {b: 1});
 d.p(fmtWhen(new Date()), {a: 'c', f: 'B'});
 d.p('Larghezza: ' + d.cols + ' colonne - ' + String(cfg.cp).toUpperCase(), {a: 'c', f: 'B'});
 if(cfg.qr && typeof GOOGLE_REVIEW_URL !== 'undefined' && GOOGLE_REVIEW_URL){ d.blank(1); d.qrCode(GOOGLE_REVIEW_URL, d.cols <= 32 ? 5 : 6); }
 d.cut();
 return d;
 }

 /* ================= collegamento alla stampante ================= */
 var C = null, bleDev = null, sendChain = Promise.resolve();
 var BLE_SVC = ['000018f0-0000-1000-8000-00805f9b34fb', 'e7810a71-73ae-499d-8c15-faa9aef0c3f2', '49535343-fe7d-4ae5-8fa9-9fafd205e455', '0000ff00-0000-1000-8000-00805f9b34fb',
 '0000fff0-0000-1000-8000-00805f9b34fb', '0000ffe0-0000-1000-8000-00805f9b34fb', '0000ae30-0000-1000-8000-00805f9b34fb', '0000fee7-0000-1000-8000-00805f9b34fb',
 '00001101-0000-1000-8000-00805f9b34fb', '0000fe59-0000-1000-8000-00805f9b34fb', '6e400001-b5a0-f393-e0a9-e50e24dcca9e', '0000180a-0000-1000-8000-00805f9b34fb'];
 function isConn(){
 if(!C) return false;
 if(C.type === 'rawbt' || C.type === 'app') return true;
 if(C.type === 'usb') return !!(C.dev && C.dev.opened);
 if(C.type === 'ble') return !!(C.dev && C.dev.gatt && C.dev.gatt.connected && C.ch);
 if(C.type === 'serial') return !!(C.port && C.port.writable);
 if(C.type === 'wifi') return !!(_wifiSock && _wifiSock.readyState === WebSocket.OPEN);
 return false;
 }
 async function openUSB(dev){
 if(!dev.opened) await dev.open();
 if(dev.configuration === null) await dev.selectConfiguration(1);
 var pick = null;
 dev.configuration.interfaces.forEach(function(ifc){ ifc.alternates.forEach(function(al){
 var out = al.endpoints.filter(function(e){ return e.direction === 'out' && e.type === 'bulk'; })[0];
 if(!out) return;
 if(!pick || (al.interfaceClass === 7 && pick.cls !== 7)) pick = {n: ifc.interfaceNumber, alt: al.alternateSetting, ep: out.endpointNumber, cls: al.interfaceClass};
 }); });
 if(!pick) throw new Error('nessun canale di stampa trovato su questo dispositivo USB');
 try{ await dev.claimInterface(pick.n); }
 catch(e){ throw new Error('USB occupata dal driver di sistema (su Windows serve il driver WinUSB, es. con Zadig): prova Seriale o Bluetooth. ' + (e && e.message ? e.message : e)); }
 if(pick.alt) await dev.selectAlternateInterface(pick.n, pick.alt);
 C = {type: 'usb', dev: dev, ep: pick.ep, name: dev.productName || ('USB ' + dev.vendorId.toString(16) + ':' + dev.productId.toString(16))};
 }
 async function connectUSB(){
 if(!navigator.usb) throw new Error('WebUSB non supportato da questo browser (serve Chrome o Edge)');
 var dev = await navigator.usb.requestDevice({filters: []});
 await openUSB(dev); cfg.transport = 'usb'; cfg.usbKey = dev.vendorId + ':' + dev.productId; save();
 }
 async function openBLE(dev){
 var srv = await dev.gatt.connect(), svcs = await srv.getPrimaryServices(), ch = null, k, j;
 for(k = 0; k < svcs.length && !ch; k++){
 var chs = await svcs[k].getCharacteristics();
 for(j = 0; j < chs.length; j++){ if(chs[j].properties.writeWithoutResponse || chs[j].properties.write){ ch = chs[j]; break; } }
 }
 if(!ch) throw new Error('nessuna caratteristica di scrittura trovata: la stampante potrebbe essere Bluetooth classica (non BLE)');
 if(!dev.__bpDpL){ dev.__bpDpL = 1; dev.addEventListener('gattserverdisconnected', function(){ paint(); }); }
 bleDev = dev; C = {type: 'ble', dev: dev, ch: ch, name: dev.name || 'Bluetooth'};
 }
 async function connectBLE(){
 if(!navigator.bluetooth) throw new Error('Web Bluetooth non supportato da questo browser (serve Chrome su Android/PC)');
 var dev = await navigator.bluetooth.requestDevice({acceptAllDevices: true, optionalServices: BLE_SVC});
 await openBLE(dev); cfg.transport = 'ble'; cfg.bleName = dev.name || ''; save();
 }
 async function openSerial(port){
 if(!port.writable) await port.open({baudRate: Number(cfg.baud) || 9600});
 C = {type: 'serial', port: port, name: 'Seriale ' + (Number(cfg.baud) || 9600)};
 }
 async function connectSerial(){
 if(!navigator.serial) throw new Error('Web Serial non supportato da questo browser (serve Chrome o Edge)');
 var port = await navigator.serial.requestPort();
 await openSerial(port); cfg.transport = 'serial'; save();
 }
 /* riconnessione silenziosa (dispositivo gia' autorizzato in precedenza) */
 async function ensureConn(){
 if(cfg.transport === 'app'){ if(!appCan()) return false; if(!C || C.type !== 'app') C = {type: 'app', name: appName()}; return true; }
 if(cfg.transport === 'rawbt'){ if(!C || C.type !== 'rawbt') C = {type: 'rawbt', name: 'RawBT (testo)'}; return true; }
 if(isConn()) return true;
 var t = cfg.transport;
 try{
 if(t === 'usb' && navigator.usb){
 var list = await navigator.usb.getDevices(), dev = list.filter(function(x){ return (x.vendorId + ':' + x.productId) === cfg.usbKey; })[0] || list[0];
 if(dev){ await openUSB(dev); return true; }
 } else if(t === 'ble' && navigator.bluetooth){
 var bd = bleDev;
 if(!bd && navigator.bluetooth.getDevices){ var bl = await navigator.bluetooth.getDevices(); bd = bl.filter(function(x){ return x.name === cfg.bleName; })[0] || bl[0]; }
 if(bd){ await openBLE(bd); return true; }
 } else if(t === 'serial' && navigator.serial){
 var ps = await navigator.serial.getPorts();
 if(ps[0]){ await openSerial(ps[0]); return true; }
 } else if(t === 'wifi'){
 if(cfg.wifiUrl){ try{ await openWifi(cfg.wifiUrl, cfg.wifiPort || 9100); return true; }catch(e){} }
 }
 }catch(e){ console.warn('[bp-direct] riconnessione', e); }
 return false;
 }
 async function disconnect(){
 try{
 if(C){
 if(C.type === 'usb' && C.dev.opened){ try{ await C.dev.close(); }catch(e){} }
 if(C.type === 'ble' && C.dev.gatt.connected){ try{ C.dev.gatt.disconnect(); }catch(e){} }
 if(C.type === 'serial'){ try{ await C.port.close(); }catch(e){} }
 if(C.type === 'wifi'){ try{ _wifiSock && _wifiSock.close(); }catch(e){} _wifiSock = null; }
 }
 }catch(e){}
 C = null; cfg.transport = ''; save(); paint();
 }
 var _wifiSock = null;
 /* ---------- b38.432: stampa diretta dall'app Android (LAN 9100, Bluetooth, USB), senza RawBT ---------- */
 var appWait = {}, appN = 0;
 function appCan(){ try{ var m = navigator.userAgent.match(/BPApp\/(\d+)\.(\d+)/); return !!window.BPNative && !!m && (Number(m[1]) > 1 || Number(m[2]) >= 1); }catch(e){ return false; } }
 function appCfg(){ var a = cfg.app || {}; if(!a.ip){ try{ a.ip = window.TemplateConfig.get('ops.printerIp', '') || ''; }catch(e){} } return {kind: a.kind || 'lan', ip: a.ip || '', port: Number(a.port) || 9100, addr: a.addr || '', name: a.name || ''}; }
 function appName(){ var a = appCfg(); return a.kind === 'lan' ? a.ip : (a.kind === 'bt' ? (a.name || 'Bluetooth') : 'USB'); }
 window.__bpPrn = function(id, ok, msg){ var w = appWait[id]; if(!w) return; delete appWait[id]; clearTimeout(w.t); ok ? w.ok(msg) : w.ko(new Error(msg || 'errore stampante')); };
 function appAsk(o, ms){ return new Promise(function(ok, ko){ if(!appCan()) return ko(new Error("serve l'app 1.1 o successiva")); var id = ++appN; appWait[id] = {ok: ok, ko: ko, t: setTimeout(function(){ window.__bpPrn(id, false, 'la stampante non risponde'); }, ms || 45000)}; o.id = id; window.BPNative.postMessage(JSON.stringify(o)); }); }
 /* b38.575: velocita' provate sulla carta. 1 = al passo della stampante (domande di stato ogni 2 KB: puo' fermare il motore a ogni domanda). 2-4 = flusso continuo a ritmo fisso, senza domande (modo C dell'app 1.8) */
 var LV = [null, null, 50000, 75000, 110000];
 function lvOk(){ return cfg.transport === 'app' && app18() && (appCfg().kind || 'lan') === 'lan'; }
 function appPrint(u8, a){ a = a || appCfg(); var s = '', i, lv = LV[Number(cfg.appLv)] || 0; for(i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return appAsk({t: 'print', kind: a.kind, ip: a.ip, port: a.port, addr: a.addr, mode: lv ? 'C' : cfg.appMd || '', win: Math.round((Number(cfg.appWin) || 12288) * prK), rate: lv || Math.round((Number(cfg.appRate) || 40000) * prK), data: btoa(s)}, app18() ? 75000 : 0); }
 function appSet(a){ cfg.app = a; cfg.transport = 'app'; save(); C = {type: 'app', name: appName()}; setEnabled(true); paint(); }
 async function openWifi(ip, port, secure){
 port = port || 9100;
 /* b38.495: la porta 9100 e' la stampante stessa, non un ponte: il browser le manderebbe la sua richiesta web (GET / HTTP/1.1…) e lei la stampa; in piu' Chrome mostra la barra dell'indirizzo rossa */
 if(Number(port) === 9100) throw new Error(window.bpL ? bpL('da Chrome la stampante WiFi non si raggiunge: usa la nostra app oppure RawBT', 'من كروم مينفعش يوصل لطابعة الواي فاي: استعمل تطبيقنا أو RawBT') : 'usa la nostra app oppure RawBT');
 if(secure === undefined) secure = location.protocol === 'https:';
 var failed = false;
 return new Promise(function(resolve, reject){
 if(!secure || window._wifiTrySecure){
 window._wifiTrySecure = true;
 _wifiSock = new WebSocket('ws://' + ip + ':' + port);
 } else {
 _wifiSock = new WebSocket('wss://' + ip + ':' + port);
 }
 function onSuccess(){ C={type:'wifi',url:ip,port:port,name:'WiFi '+ip+':'+port}; resolve(); }
 function onError(errMsg){
 if(_wifiSock && !_wifiSock._triedFallback){
 _wifiSock._triedFallback = true;
 try{ _wifiSock.close(); }catch(e){}
 _wifiSock = new WebSocket('ws://' + ip + ':' + port);
 _wifiSock.onopen = onSuccess;
 _wifiSock.onerror = function(){ C=null; _wifiSock=null; reject(new Error(errMsg)); };
 _wifiSock.onclose = function(){ C=null; _wifiSock=null; };
 setTimeout(function(){ if(_wifiSock){ _wifiSock.close(); C=null; _wifiSock=null; reject(new Error('مهلة الاتصال (10 ثواني)')); }},10000);
 return;
 }
 C=null; _wifiSock=null; reject(new Error(errMsg));
 }
 _wifiSock.onopen = onSuccess;
 _wifiSock.onerror = onError;
 _wifiSock.onclose = function(){ if(!C){ _wifiSock=null; } };
 setTimeout(function(){ if(_wifiSock && _wifiSock.readyState !== WebSocket.OPEN){ _wifiSock.close(); C=null; _wifiSock=null; reject(new Error('مهلة الاتصال (10 ثواني)')); }},10000);
 });
 }
 async function connectWifi(ip, port){
 ip = ip || cfg.wifiUrl; port = port || cfg.wifiPort;
 if(!ip) ip = prompt('IP della stampante WiFi (es. 192.168.1.200):') || '192.168.1.200';
 await openWifi(ip, port);
 cfg.wifiUrl = ip; cfg.wifiPort = port || 9100; cfg.transport = 'wifi'; save();
 }
 window._wifiTrySecure = location.protocol === 'https:';
 /* b38.447: la stampante del locale avanza meno di quanto le si chiede (righe accavallate) e non ha il simbolo euro: si allargano gli avanzamenti (ops.printerLineK) e l'euro diventa un carattere disegnato. Resta tutto testo, stessa velocita' */
 var EUR_G = null;
 function eurG(){
  if(EUR_G) return EUR_G; var c = document.createElement('canvas'), x, p, o = [], i, b, k, v; c.width = 12; c.height = 24; x = c.getContext('2d', {willReadFrequently: true}); x.fillStyle = '#fff'; x.fillRect(0, 0, 12, 24); x.strokeStyle = '#000'; x.lineWidth = 2; x.beginPath(); x.ellipse(8, 12, 5, 7.5, 0, .32 * Math.PI, 1.68 * Math.PI); x.stroke(); x.fillStyle = '#000'; x.fillRect(0, 9, 8, 2); x.fillRect(0, 13, 8, 2);
  p = x.getImageData(0, 0, 12, 24).data; for(i = 0; i < 12; i++) for(b = 0; b < 3; b++){ v = 0; for(k = 0; k < 8; k++) if(p[((b * 8 + k) * 12 + i) * 4] < 150) v |= 128 >> k; o.push(v); } return (EUR_G = o);
 }
 function appLines(u, K){
  K = K || Number(cfg.lineK) || 0; if(!K) try{ K = Number(window.TemplateConfig.get('ops.printerLineK', 1)) || 1; }catch(e){ K = 1; }
  var o = [], i = 0, n, c, l, f = 0, im = 0, def = [0x1B, 0x26, 3, 0x7C, 0x7C, 12].concat(eurG()), sc = function(v){ return Math.min(255, Math.round(v * K)); }, cp = function(m){ while(m-- > 0 && i < u.length) o.push(u[i++]); };
  while(i < u.length){
   c = u[i]; n = u[i + 1];
   if(im && c >= 0x20){ im = 0; if(K > 1) o.push(0x1B, 0x4A, 16); } else if(c === 0x0A || c === 0x1B && n === 0x4A) im = 0; /* b38.449: testo subito sotto un'immagine: un filo d'aria */
   if(c === 0x1B){
    if(n === 0x40){ cp(2); f = 0; if(cfg.cp === 'cp858') Array.prototype.push.apply(o, def); }
    else if(n === 0x33 || n === 0x4A){ o.push(c, n, sc(u[i + 2])); i += 3; }
    else if(n === 0x32) cp(2);
    else if(n === 0x26){ l = 5; for(var q = u[i + 3]; q <= u[i + 4]; q++) l += 1 + u[i + l] * u[i + 2]; cp(l); }
    else { if(n === 0x4D) f = u[i + 2] & 1; cp(3); }
   } else if(c === 0x1D){
    if(n === 0x76){ im = 1; cp(8 + (u[i + 4] + u[i + 5] * 256) * (u[i + 6] + u[i + 7] * 256)); } else if(n === 0x28) cp(5 + u[i + 3] + u[i + 4] * 256); else cp(n === 0x56 && u[i + 2] > 1 ? 4 : 3);
   } else if(c === 0x1C) cp(2);
   else if(c === 0xD5 && cfg.cp === 'cp858'){ if(f) o.push(0x45); else o.push(0x1B, 0x25, 1, 0x7C, 0x1B, 0x25, 0); i++; }
   else cp(1);
  }
  return Uint8Array.from(o);
 }
 window.bpRcLines = appLines;
 /* b38.565: la stampante accetta un secondo lavoro mentre stampa ancora il primo e li mescola (foglio con simboli). Prima di ogni lavoro si aspetta che il precedente, anche di un altro dispositivo, sia davvero uscito */
 var freeAt = 0, prCh = null, prMine = 0;
 /* b38.573: 12 KB e 40 KB/s sono i valori provati sulla stampante del locale. Se si ferma davvero, rallenta solo il foglio dopo; niente resta salvato (nella 572 bastava una risposta mancante e restava lenta) */
 var prK = 1; if(Number(cfg.appWin) < 12288 || Number(cfg.appRate) < 40000){ delete cfg.appWin; delete cfg.appRate; save(); }
 function app18(){ var m = navigator.userAgent.match(/BPApp\/(\d+)\.(\d+)/); return !!m && (Number(m[1]) > 1 || Number(m[2]) >= 8); }
 function prMs(u){ var i = 0, n = 0; while(i < u.length){ if(u[i] === 0x1D && u[i + 1] === 0x76){ var h = u[i + 6] + u[i + 7] * 256; n += h; i += 8 + (u[i + 4] + u[i + 5] * 256) * h; } else if(u[i] === 0x1B && u[i + 1] === 0x4A){ n += u[i + 2]; i += 3; } else { if(u[i] === 0x0A) n += 34; i++; } } return Math.min(15000, 500 + Math.round(n / 0.44)); }
 function prNet(){ if(prCh || typeof sb === 'undefined' || !sb || !sb.channel || !enabled()) return; try{ prCh = sb.channel('bp-printer', {config: {broadcast: {self: false}}}).on('broadcast', {event: 'busy'}, function(m){ var ms = Number(m && m.payload && m.payload.ms) || 0; if(m && m.payload && m.payload.free) freeAt = Date.now(); else if(ms > 0){ prMine = 0; freeAt = Math.max(freeAt, Date.now() + Math.min(15000, ms)); } }); prCh.subscribe(); }catch(e){ prCh = null; } }
 setTimeout(prNet, 6000); setTimeout(prNet, 20000);
 function prGate(){ var w = Math.min(15000, freeAt - Date.now()); return w > 0 ? wait(w).then(prGate) : Promise.resolve(); }
 /* b38.568: se un lavoro si interrompe a meta' di un'immagine, la stampante aspetta i byte che mancano e legge il lavoro dopo come lettere (foglio di simboli). Prima di ogni lavoro: zeri quanti ne servono per chiudere la striscia piu' alta (64 righe x 72 byte), che fuori da un'immagine vengono ignorati */
 function prSafe(u){ var z = 72 * 64 + 16, r = new Uint8Array(z + u.length); r.set(u, z); return r; }
 function prBusy(u){ var ms = prMs(u); freeAt = Date.now() + ms; prNet(); try{ if(prCh && prCh.state === 'joined') prCh.send({type: 'broadcast', event: 'busy', payload: {ms: ms}}); }catch(e){} }
 window.bpPrBusy = {ms: prMs, left: function(){ return Math.max(0, freeAt - Date.now()); }};
 async function doSend(u8){
 if(cfg.transport === 'app'){ await ensureConn(); try{ u8 = appImg() ? window.bpRcImage(u8) : appLines(u8); }catch(e){ try{ bpWarn(e); }catch(x){} } /* b38.570: من تطبيق 1.8 الطباعة ماشية بخطوة الطابعة وعلى خط واحد بالترتيب: مفيش انتظار بين ورقنا، بس بنستنى لو جهاز تاني بيطبع */ var a18 = app18(); if(!(a18 && prMine)) await prGate(); prBusy(u8); prMine = 1; try{ var am = await appPrint(prSafe(u8)); if(a18){ freeAt = Date.now(); window.bpPrStat = am; prK = 1; var md = /modo ([AB])/.exec(am); if(md && !LV[Number(cfg.appLv)] && cfg.appMd !== md[1]){ cfg.appMd = md[1]; save(); } prNet(); try{ if(!LV[Number(cfg.appLv)] && prCh && prCh.state === 'joined') prCh.send({type: 'broadcast', event: 'busy', payload: {ms: 1, free: 1}}); }catch(x){} } }catch(e){ freeAt = 0; if(a18){ window.bpPrStat = '⚠️ ' + (e && e.message || e); if(/fermata|chiuso/.test(window.bpPrStat)) prK = .6; } throw e; } paint(); return; }
 if(cfg.transport === 'rawbt'){ /* RawBT TESTO: prima WebSocket in background, poi intent come fallback */
 await window.bpRawbtDeliver(u8);
 return;
 }
 if(!(await ensureConn())) throw new Error('stampante non collegata: apri il pulsante di stampa diretta e collegala');
 var off, n;
 try{
 if(C.type === 'usb'){
 for(off = 0; off < u8.length; off += 4096){
 var r = await C.dev.transferOut(C.ep, u8.slice(off, off + 4096));
 if(r.status !== 'ok') throw new Error('USB: ' + r.status);
 }
 } else if(C.type === 'serial'){
 var wr = C.port.writable.getWriter();
 try{ for(off = 0; off < u8.length; off += 4096) await wr.write(u8.slice(off, off + 4096)); } finally { wr.releaseLock(); }
 } else if(C.type === 'ble'){
 var ch = C.ch, wnr = !!ch.properties.writeWithoutResponse, size = Number(cfg.bleChunk) || 100;
 off = 0;
 while(off < u8.length){
 n = u8.slice(off, off + size);
 try{ if(wnr) await ch.writeValueWithoutResponse(n); else await ch.writeValue(n); }
 catch(e){ if(size > 20){ size = 20; cfg.bleChunk = 20; save(); continue; } throw e; }
 off += n.length; await wait(size > 40 ? 25 : 12);
 }
 } else if(C.type === 'wifi'){
 if(_wifiSock && _wifiSock.readyState === WebSocket.OPEN){
 if(window.bpPrintQueue && window.bpPrintQueue.wsWrite) await window.bpPrintQueue.wsWrite(_wifiSock, u8); else _wifiSock.send(u8); /* b38.43: a pezzi */
 } else { throw new Error('WiFi disconnected'); }
 }
 }catch(e){ if(C && C.type !== 'ble') C = null; paint(); throw e; }
 paint();
 }
 function bpPathInfo(u8){
 var t = C ? C.type : '';
 var nm = {app: 'App', usb: 'USB', ble: 'BLE', serial: 'Serial', wifi: 'Relay-WiFi-WS'}[t] || (cfg.transport || 'direct');
 var sz = t === 'ble' ? (Number(cfg.bleChunk) || 100) : (t === 'wifi' ? 512 : 4096);
 return {path: nm, chunks: Math.max(1, Math.ceil(u8.length / sz))};
 }
 function send(u8){
 /* b38.43: ogni invio diretto passa dalla coda unica e finisce nel registro (RawBT lo registra da solo) */
 var p = sendChain.then(function(){
 if(!window.bpPrintQueue || cfg.transport === 'rawbt' || (window.bpLegacyPrint && window.bpLegacyPrint())) return doSend(u8); /* Classico: percorso originale */
 return window.bpPrintQueue.direct(u8, function(){ return bpPathInfo(u8); }, function(){ return doSend(u8); });
 });
 sendChain = p.catch(function(){}); return p;
 }

 /* ================= aggancio alla stampa esistente ================= */
 var lastShown = null, zMode = false;
 var _sd = window.showDetails;
 if(typeof _sd === 'function') window.showDetails = async function(o){ zMode = false; lastShown = o; return _sd.apply(this, arguments); };
 var _pz = window.printCassaSummary;
 if(typeof _pz === 'function') window.printCassaSummary = function(){ zMode = true; lastShown = null; return _pz.apply(this, arguments); };
 window.bpReportMode = function(){ zMode = true; lastShown = null; };

 async function buildJob(po, kitchenOnly){
 var rc = document.getElementById('receiptContainer');
 if(zMode){
 var card = rc && rc.querySelector('.receipt-card');
 if(!card) throw new Error('report non trovato');
 var dz = newDoc(); zDoc(dz, card); dz.cut(); return dz;
 }
 var o = po || lastShown;
 if(!o) throw new Error('nessun ordine da stampare');
 var items = (typeof itemsByOrder !== 'undefined' && itemsByOrder.get(o.id)) || [];
 if(!items.length && typeof sb !== 'undefined' && sb && /^\d+$/.test(String(o.id))){
 var rr = await sb.from('order_items').select('*').eq('order_id', o.id);
 items = (rr && rr.data) || []; if(items.length) itemsByOrder.set(o.id, items);
 }
 try{ if(window.bpCc) await window.bpCc.load(o); }catch(e){}
 return orderDoc(o, items, kitchenOnly);
 }

 var chain = Promise.resolve();
 if(typeof bpAddPrintReceiptLayer !== 'function') console.error('[bp] bpAddPrintReceiptLayer mancante: stampa diretta ESC/POS non attiva');
 else bpAddPrintReceiptLayer(20, function(format, next){
 if(format !== '80mm' || !enabled()) return next(format);
 var po = null; try{ po = currentPrintedOrder; }catch(e){}
 var kOnly = document.body.classList.contains('bp23-kitchen-print'), z = zMode, snap = lastShown;
 chain = chain.then(function(){
 zMode = z; if(!po && !z) lastShown = snap;
 return buildJob(po, kOnly).then(function(doc){ var b = doc.bytes(); if(!b.length) throw new Error('niente da stampare'); return send(b); }).then(function(){
 try{ if(po && /^\d+$/.test(String(po.id)) && normStatus(po.status) === 'Nuovo' && !bpDayTag(po)){ updateOrderStatus(po.id, 'In preparazione'); } }catch(e){}
 return wait(300);
 });
 }).catch(function(e){
 console.warn('[bp-direct]', e);
 toast('Stampa diretta non riuscita: ' + (e && e.message ? e.message : e) + ' ' + (cfg.transport === 'app' ? '- controlla che la stampante sia accesa e sulla stessa rete, poi ristampa' : '- uso il metodo precedente'), true);
 if(cfg.transport !== 'app') try{ (window.__bpBrowserPrint || bpPrintReceiptWindowBase)(format); }catch(x){}
 }).then(function(){ try{ window.dispatchEvent(new Event('afterprint')); }catch(e){} });
 return chain; /* b38.43: la coda aspetta la fine */
 });

 /* ================= interfaccia: pulsante + finestra impostazioni ================= */
 function paint(){
 var b = document.getElementById('directPrintBtn'); if(!b) return;
 var on = enabled(), ok = isConn();
 b.classList.toggle('dp-on', on && ok); b.classList.toggle('dp-warn', on && !ok); b.classList.toggle('dp-off', !on);
 b.title = 'Stampa diretta ESC/POS: ' + (on ? (ok ? 'collegata a ' + C.name : 'attiva, in attesa della stampante') : 'spenta');
 var st = document.getElementById('bpDpStatus'); if(st) st.textContent = statusText();
 }
 function statusText(){
 if(cfg.transport === 'rawbt') return 'Attiva: RawBT (solo testo)';
 if(isConn()) return 'Collegata: ' + C.name + ' (' + (C.type === 'usb' ? 'USB' : C.type === 'ble' ? 'Bluetooth' : C.type === 'serial' ? 'Seriale' : C.type === 'app' ? 'App' : 'WiFi') + ')';
 return cfg.transport ? 'Non collegata (ultimo collegamento: ' + ({app: 'App', usb: 'USB', ble: 'Bluetooth', serial: 'Seriale', wifi: 'WiFi'}[cfg.transport]) + ')' : 'Nessuna stampante collegata';
 }
 function sel(id, label, opts, val){
 return '<label class="dp-l">' + label + '<select id="' + id + '">' + opts.map(function(o){ return '<option value="' + o[0] + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
 }
 function openModal(){
 var m = document.getElementById('bpDpModal'); if(m) m.remove();
 m = document.createElement('div'); m.id = 'bpDpModal';
 var sup = {usb: !!navigator.usb, ble: !!navigator.bluetooth, serial: !!navigator.serial};
 var viaApp = cfg.transport === 'app' && isConn(); /* b38.448: dall'app il collegamento e' gia' fatto: niente tasti che non servono */
 m.innerHTML = '<div class="dp-box"><h3>Stampante termica diretta</h3>' +
 '<div class="dp-sub">Stampa testo ESC/POS: direttamente (USB / Bluetooth / Seriale) oppure tramite l\u0027app RawBT in sola modalit\u00E0 testo (veloce, nitido, senza immagini).</div>' +
 '<div id="bpDpStatus" class="dp-st"></div>' +
 (!viaApp && !appCan() && /Android/i.test(navigator.userAgent) ? '<div class="dp-err" style="background:#fff3d6;color:#4a2e06;font-size:16px;line-height:1.5">\uD83D\uDCF1 ' + (window.bpL ? bpL('<b>Sei in Chrome.</b> Da qui la stampante WiFi si raggiunge solo con RawBT. Per stampare diretto apri l\u0027app <b>' + (window.bpBrandName ? bpBrandName() : 'POS') + '</b> (quella senza la riga dell\u0027indirizzo in alto): si imposta da sola.', '<b>انت فاتح من كروم.</b> من هنا طابعة الواي فاي بتشتغل بـ<bdi>RawBT</bdi> بس. للطباعة المباشرة افتح تطبيق <b><bdi>' + (window.bpBrandName ? bpBrandName() : 'POS') + '</bdi></b> (اللي مفيهوش سطر عنوان الموقع فوق) وهو بيظبط نفسه.') : 'RawBT') + '</div>' : '') +
 '<div class="dp-row"' + (viaApp ? ' style="display:none"' : '') + '>' +
 '<button type="button" id="dpUsb"' + (sup.usb ? '' : ' disabled') + '>USB</button>' +
 '<button type="button" id="dpBle"' + (sup.ble ? '' : ' disabled') + '>Bluetooth</button>' +
 '<button type="button" id="dpSer"' + (sup.serial ? '' : ' disabled') + '>Seriale / COM</button>' +
 '<button type="button" id="dpWifi"' + (cfg.wifiPort && Number(cfg.wifiPort) !== 9100 ? '' : ' style="display:none"') + '>WiFi (bridge WS)</button>' +
 '<button type="button" id="dpRaw" style="background:#16794b">RawBT (solo testo)</button></div>' +
 (viaApp || sup.usb || sup.ble || sup.serial ? '' : '<div class="dp-err">Questo browser non supporta USB/Bluetooth/Seriale: usa Chrome o Edge (Android o PC) su una pagina HTTPS.</div>') +
 '<label class="dp-c"><input type="checkbox" id="dpOn"' + (enabled() ? ' checked' : '') + '> Usa la stampa diretta</label>' +
 '<div class="dp-grid">' +
 sel('dpCols', 'Larghezza', [[42, '80 mm - 42 colonne (consigliata)'], [48, '80 mm - 48 colonne'], [32, '58 mm - 32 colonne']], cfg.cols) +
 sel('dpNs', 'Stile nome articolo', [['std', 'Normale (grassetto)'], ['thin', 'Sottile (testo, senza grassetto)'], ['pen', 'Penna (immagine, stile a mano)']], cfg.ns || 'std') +
 sel('dpFs', 'Dimensione testo (ingredienti)', [[0, 'Normale (piccolo)'], [1, 'Grande'], [2, 'Molto grande (doppia altezza)']], fsLevel()) +
 sel('dpHl', 'Evidenzia SENZA / EXTRA / NOTE', [['inv', 'Bianco su nero (consigliata)'], ['box', 'Riquadro: linee sopra e sotto + testo grande'], ['big', 'Testo gigante (doppia larghezza e altezza)'], ['warn', 'Triangolo di pericolo (disegnato) + testo grande'], ['arrow', 'Frecce >>> TESTO <<< grande'], ['under', 'Grassetto + sottolineato'], ['off', 'Nessuna (normale)']], cfg.hl || 'inv') +
 sel('dpCp', 'Caratteri / accenti', [['cp858', 'CP858 (consigliata, con \u20AC)'], ['cp1252', 'WPC1252 (Windows, con \u20AC) - prova questa se \u00E0 e \u20AC escono sbagliati'], ['cp437', 'CP437 (compatibile)'], ['ascii', 'ASCII (senza accenti)']], cfg.cp) +
 sel('dpBaud', 'Velocita\u0027 seriale', [9600, 19200, 38400, 57600, 115200].map(function(x){ return [x, x]; }), cfg.baud) +
 '</div>' +
 '<label class="dp-c"><input type="checkbox" id="dpKit"' + (cfg.kitchen ? ' checked' : '') + '> Stampa anche la comanda cucina</label>' +
 '<label class="dp-c"><input type="checkbox" id="dpQr"' + (cfg.qr ? ' checked' : '') + '> QR recensione Google</label>' +
 '<label class="dp-c"><input type="checkbox" id="dpKj"' + (cfg.kanji ? ' checked' : '') + '> Stampante cinese: disattiva modalit\u00E0 GBK (se gli accenti escono strani)</label>' +
 '<div class="dp-c" style="margin-bottom:2px">🧾 Opzioni scontrino · خيارات الفيشة</div><div id="bpDpOpts"></div>' +
 '<div class="dp-row"><button type="button" id="dpTest">Stampa di prova</button><button type="button" id="dpPrev">Anteprima</button><button type="button" id="dpOff">Scollega</button><button type="button" id="dpClose" class="dp-sec">Chiudi</button></div>' +
 '<pre id="dpPre" class="dp-pre" style="display:none"></pre>' +
 '<div class="dp-note">Bluetooth: solo stampanti BLE (le Bluetooth classiche SPP non funzionano dal browser: usa USB o Seriale). Su Windows la USB richiede il driver WinUSB. Serve HTTPS e un tocco di collegamento a ogni riavvio del browser.</div></div>';
 document.body.appendChild(m);
 try{
 if(!document.getElementById('bpDpV2')){ var stv = document.createElement('style'); stv.id = 'bpDpV2'; stv.textContent = "#bpDpModal .dp-box{max-width:520px;padding:0 0 14px;border-radius:24px;overflow:auto;background:#f8fafc;box-shadow:0 30px 70px #0008}\n#bpDpModal .dp-box>*:not(h3):not(.dp-sub){margin-left:16px;margin-right:16px}\n#bpDpModal h3{margin:0 0 6px;padding:18px 16px 4px;font-size:21px;font-weight:900;background:linear-gradient(135deg,#b42318,#f97316);color:#fff;display:flex;align-items:center;gap:10px}\n#bpDpModal .dp-hi{display:inline-grid;place-items:center;width:40px;height:40px;border-radius:12px;background:#ffffff30;font-size:22px}\n#bpDpModal .dp-sub{margin:0 0 12px;padding:0 16px 14px;background:linear-gradient(135deg,#b42318,#f97316);color:#ffe9d6;font-size:12.5px}\n#bpDpModal .dp-st{background:#ecfdf3;color:#067647;border:1px solid #abefc6;border-radius:14px;margin-top:4px}\n#bpDpModal .dp-sec-t{margin:16px 16px 6px;font-weight:900;font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:#475467;display:flex;align-items:center;gap:6px}\n#bpDpModal .dp-sec-t:after{content:\"\";flex:1;height:1px;background:#e4e7ec}\n#bpDpModal #dpUsb,#bpDpModal #dpBle,#bpDpModal #dpSer,#bpDpModal #dpWifi,#bpDpModal #dpRaw{min-height:64px;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:13px;box-shadow:0 6px 14px #0002;flex:1 1 28%}\n#bpDpModal #dpUsb{background:linear-gradient(135deg,#175cd3,#2e90fa)}#bpDpModal #dpBle{background:linear-gradient(135deg,#0e7090,#22ccee)}#bpDpModal #dpSer{background:linear-gradient(135deg,#6941c6,#9e77ed)}#bpDpModal #dpWifi{background:linear-gradient(135deg,#c11574,#ee46bc)}#bpDpModal #dpRaw{background:linear-gradient(135deg,#067647,#17b26a)!important}\n#bpDpModal .dp-bi{font-size:22px;line-height:1}\n#bpDpModal .dp-grid{grid-template-columns:1fr 1fr;gap:10px}\n#bpDpModal .dp-l{background:#fff;border:1px solid #e4e7ec;border-radius:14px;padding:10px;box-shadow:0 2px 6px #1018280d;gap:6px}\n#bpDpModal .dp-l .dp-li{font-size:18px;margin-right:4px}\n#bpDpModal select{min-height:42px;border-radius:10px;font-weight:700;border:1.5px solid #d0d5dd}\n#bpDpModal .dp-c{background:#fff;border:1px solid #e4e7ec;border-radius:14px;padding:12px;margin-top:8px;margin-bottom:0;justify-content:flex-start;direction:ltr;gap:12px}\n#bpDpModal .dp-c input[type=checkbox]{appearance:none;-webkit-appearance:none;width:46px;height:28px;border-radius:99px;background:#d0d5dd;position:relative;flex:none;transition:.2s;margin:0}\n#bpDpModal .dp-c input[type=checkbox]:after{content:\"\";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0004;transition:.2s}\n#bpDpModal .dp-c input[type=checkbox]:checked{background:#17b26a}#bpDpModal .dp-c input[type=checkbox]:checked:after{left:21px}\n#bpDpModal .dp-row{gap:8px}#bpDpModal .dp-row button{border-radius:14px;min-height:48px}\n#bpDpModal #dpTest{background:linear-gradient(135deg,#067647,#17b26a)}#bpDpModal #dpPrev{background:linear-gradient(135deg,#175cd3,#2e90fa)}#bpDpModal #dpOff{background:linear-gradient(135deg,#b42318,#f04438)}\nhtml.bp-dark #bpDpModal .dp-box,body.dark-mode #bpDpModal .dp-box{background:#0f172a;color:#f1f5f9}\nhtml.bp-dark #bpDpModal .dp-l,html.bp-dark #bpDpModal .dp-c,body.dark-mode #bpDpModal .dp-l,body.dark-mode #bpDpModal .dp-c{background:#1e293b;border-color:#334155;color:#f1f5f9}\nhtml.bp-dark #bpDpModal select,body.dark-mode #bpDpModal select{background:#0f172a;color:#f1f5f9;border-color:#475569}\nhtml.bp-dark #bpDpModal .dp-sec-t,body.dark-mode #bpDpModal .dp-sec-t{color:#94a3b8}\nhtml.bp-dark #bpDpModal .dp-st,body.dark-mode #bpDpModal .dp-st{background:#052e1c;color:#6ce9a6;border-color:#067647}"; document.head.appendChild(stv); }
 var h3 = m.querySelector('h3'); if(h3 && !h3.querySelector('.dp-hi')) h3.innerHTML = '<span class="dp-hi">🖨️</span><span>' + h3.textContent + '</span>';
 var ic = {dpUsb: '🔌', dpBle: '📶', dpSer: '🧷', dpWifi: '🌐', dpRaw: '🖨️'};
 Object.keys(ic).forEach(function(k){ var b = m.querySelector('#' + k); if(b && !b.querySelector('.dp-bi')) b.innerHTML = '<span class="dp-bi">' + ic[k] + '</span><span>' + b.textContent + '</span>'; });
 var li = {dpCols: '📏', dpNs: '✒️', dpFs: '🔠', dpHl: '🖍️', dpCp: '🔤', dpBaud: '⚡'};
 Object.keys(li).forEach(function(k){ var e = m.querySelector('#' + k), l = e && e.closest('.dp-l'); if(l && !l.querySelector('.dp-li')){ var sp = document.createElement('span'); sp.className = 'dp-li'; sp.textContent = li[k]; l.insertBefore(sp, l.firstChild); sp.style.display = 'inline'; } });
 function secT(before, txt){ if(before && before.parentNode){ var d0 = document.createElement('div'); d0.className = 'dp-sec-t'; d0.textContent = txt; before.parentNode.insertBefore(d0, before); } }
 secT(m.querySelector('#dpUsb') && m.querySelector('#dpUsb').parentNode, '🔌 Collegamento');
 secT(m.querySelector('.dp-grid'), '🎛️ Stile scontrino');
 secT(m.querySelector('#dpKit') && m.querySelector('#dpKit').parentNode, '⚙️ Opzioni');
 }catch(e){}
 function g(i){ return document.getElementById(i); }
  try{ window.bpShop.mountOpts(g('bpDpOpts'), function(){ var pr = g('dpPre'); if(pr && pr.style.display === 'block') g('dpPrev').click(); }); }catch(e){}
 function rd(){
 try{ localStorage.setItem('bp_cols42', '1'); }catch(e){} cfg.cols = Number(g('dpCols').value); cfg.ns = g('dpNs').value; cfg.dots = cfg.cols === 32 ? 384 : 576; cfg.fs = Number(g('dpFs').value); cfg.hl = g('dpHl').value; cfg.cp = g('dpCp').value; cfg.baud = Number(g('dpBaud').value);
 cfg.kitchen = g('dpKit').checked ? 1 : 0; cfg.qr = g('dpQr').checked ? 1 : 0; cfg.kanji = g('dpKj').checked ? 1 : 0; save();
 }
 ['dpCols', 'dpNs', 'dpFs', 'dpHl', 'dpCp', 'dpBaud', 'dpKit', 'dpQr', 'dpKj'].forEach(function(i){ g(i).onchange = rd; });
 g('dpOn').onchange = function(){ setEnabled(g('dpOn').checked); };
 function conn(fn){ return function(){ rd(); fn().then(function(){ setEnabled(true); g('dpOn').checked = true; toast('Stampante collegata: ' + C.name); paint(); }).catch(function(e){ if(e && e.name === 'NotFoundError') return; toast('Collegamento non riuscito: ' + (e && e.message ? e.message : e), true); }); }; }
 g('dpRaw').onclick = function(){ rd(); cfg.transport = 'rawbt'; save(); C = {type: 'rawbt', name: 'RawBT (testo)'}; setEnabled(true); g('dpOn').checked = true; toast('RawBT (solo testo) attivo: usa "Stampa di prova" per controllare'); paint(); };
 g('dpUsb').onclick = conn(connectUSB); g('dpBle').onclick = conn(connectBLE); g('dpSer').onclick = conn(connectSerial);
 g('dpWifi').onclick = conn(connectWifi);
 g('dpOff').onclick = function(){ disconnect(); };
 g('dpClose').onclick = function(){ m.remove(); };
 m.onclick = function(e){ if(e.target === m) m.remove(); };
 g('dpTest').onclick = function(){ rd(); send(testDoc().bytes()).then(function(){ toast('Stampa di prova inviata'); }).catch(function(e){ toast('Prova non riuscita: ' + (e && e.message ? e.message : e), true); }); };
 g('dpPrev').onclick = function(){
 rd(); var pre = g('dpPre'); pre.style.display = 'block';
 var o = lastShown, p;
 if(o){ var its = (typeof itemsByOrder !== 'undefined' && itemsByOrder.get(o.id)) || []; try{ p = orderDoc(o, its, false); }catch(e){ p = testDoc(); } } else p = testDoc();
 pre.textContent = p.preview();
 };
 paint();
 }
 var css = document.createElement('style'); css.id = 'bpDirectCss';
 css.textContent = '#directPrintBtn::before{content:"\\1F50C"}#directPrintBtn.dp-on{background:#16794b!important}#directPrintBtn.dp-warn{background:#b54708!important}#directPrintBtn.dp-off{background:#b42318!important}' +
 '#bpDpModal{position:fixed;inset:0;z-index:100000;background:rgba(16,24,40,.62);display:flex;align-items:center;justify-content:center;padding:10px}' +
 '#bpDpModal .dp-box{background:#fff;color:#101828;border-radius:16px;max-width:480px;width:100%;max-height:94vh;overflow:auto;padding:16px;box-shadow:0 20px 50px #0006;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:14px}' +
 '#bpDpModal h3{margin:0 0 4px;font-size:18px}#bpDpModal .dp-sub{color:#475467;font-size:12.5px;margin-bottom:8px}' +
 '#bpDpModal .dp-st{font-weight:800;padding:8px 10px;border-radius:10px;background:#f2f4f7;margin-bottom:10px}' +
 '#bpDpModal .dp-row{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}#bpDpModal .dp-row button{flex:1 1 auto;min-height:42px;border:0;border-radius:10px;background:#175cd3;color:#fff;font-weight:800;padding:0 12px;cursor:pointer}' +
 '#bpDpModal .dp-row button:disabled{background:#d0d5dd;color:#667085;cursor:not-allowed}#bpDpModal .dp-row button.dp-sec{background:#eef0f4;color:#344054}' +
 '#bpDpModal .dp-grid{display:grid;grid-template-columns:1fr;gap:6px;margin:8px 0}#bpDpModal .dp-l{display:flex;flex-direction:column;gap:2px;font-weight:700;font-size:12.5px}' +
 '#bpDpModal select{min-height:38px;border:1px solid #d0d5dd;border-radius:8px;padding:0 8px;background:#fff;color:#101828}' +
 '#bpDpModal .dp-c{display:flex;gap:8px;align-items:center;margin:6px 0;font-weight:700}#bpDpModal .dp-err{background:#fef3f2;color:#b42318;border-radius:10px;padding:8px 10px;font-weight:700;font-size:12.5px}' +
 '#bpDpModal .dp-pre{background:#fff;color:#000;border:1px dashed #98a2b3;border-radius:8px;padding:8px;font:11.5px/1.25 ui-monospace,Menlo,Consolas,monospace;white-space:pre;overflow:auto;max-height:46vh}' +
 '#bpDpModal .dp-note{color:#667085;font-size:11.5px;margin-top:8px}';
 document.head.appendChild(css);
 function place(){
 var anchor = document.getElementById('thermalToggleBtn') || document.getElementById('autoPrintToggleBtn'); if(!anchor) return;
 var b = document.getElementById('directPrintBtn');
 if(!b){
 b = document.createElement('button'); b.type = 'button'; b.id = 'directPrintBtn'; b.className = 'secondary btn-sm';
 b.style.cssText = 'font-weight:900;margin-left:6px;cursor:pointer'; b.onclick = openModal;
 }
 if(anchor.nextSibling !== b) anchor.insertAdjacentElement('afterend', b);
 try{ if(cfg.transport === 'rawbt' && enabled() && !C && localStorage.getItem('bp_dp_early') !== '0') C = {type: 'rawbt', name: 'RawBT (testo)'}; }catch(e){} /* b38.160: RawBT = جاهز من أول رسم، من غير ما يستنى 1.5 ث */
 paint();
 }
 [300, 1000, 2500, 5000, 8000, 12000].forEach(function(ms){ setTimeout(place, ms); });
 if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', place); else place(); /* b38.151: الزرار من أول رسم */
 setTimeout(function(){ if(enabled()) ensureConn().then(paint); }, 1500);
 try{ if(navigator.usb) navigator.usb.addEventListener('disconnect', function(){ C = null; paint(); }); }catch(e){}

 window.bpDirectPrint = {Doc: Doc, receiptDoc: receiptDoc, kitchenDoc: kitchenDoc, orderDoc: orderDoc, zDoc: zDoc, testDoc: testDoc, cfg: cfg, wrapText: wrapText, cleanTxt: cleanTxt, itemInfo: itemInfo, putMarks: ibrPutMarks, defMarks: ibrDefMarks, newDoc: newDoc, penFam: function(){ return PEN.ready ? PEN.fam : ''; }, sendBytes: function(b){ return send(b); }, speed: {ok: lvOk, get: function(){ return LV[Number(cfg.appLv)] ? Number(cfg.appLv) : 1; }, set: function(n){ cfg.appLv = Number(n) || 1; save(); }}, app: {can: appCan, cfg: appCfg, set: appSet, ask: appAsk, print: appPrint}, connected: function(){ return enabled() && isConn(); }, limit: function(){ return bigCap() ? 0 : 15800; }, last: function(){ return lastShown; }};
 window.bpDirectPrint.active = function(){ return enabled(); };
 window.bpDirectPrint.printOrder = function(o, items, kitchenOnly){
 var p = chain.then(function(){ return window.bpCc ? window.bpCc.load(o) : null; }).then(function(){
 var od = orderDoc(o, items, !!kitchenOnly);
 /* compatto: ricevuta e comanda = due lavori separati (un guasto non rovina l'altro, taglio pulito in mezzo) */
 if(receiptStyle() !== 'legacy' && cfg.transport !== 'app'){ /* b38.565: dall'app tutto l'ordine in un lavoro solo, come la stampa a mano (i tagli sono gia' dentro) */
 var pr = od.parts().filter(function(x){ return x.length; });
 if(!pr.length) throw new Error('niente da stampare');
 return pr.reduce(function(pp, part, k){ return pp.then(function(){ return k ? new Promise(function(r){ setTimeout(r, 700); }) : null; }).then(function(){ return send(part); }); }, Promise.resolve());
 }
 var b = od.bytes();
 if(!b.length) throw new Error('niente da stampare');
 return send(b);
 });
 chain = p.catch(function(){});
 return p;
 };
 window.connectWiFiv46 = async function(ip){ try{ await connectWifi(ip, 9100); paint(); }catch(e){ alert(e.message); } };
})();
