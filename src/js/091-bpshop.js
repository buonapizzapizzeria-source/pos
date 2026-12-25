
(function(){
 'use strict';
 var CK = 'bp_shop_cfg_v1', SK = 'bp_seq_v1', PK = 'bp_printed_v1', RK = 'bp_rank_v2';
 var DEF = {
 name: String(bpTplGet('restaurant.name', '') || ''), address: String(bpTplGet('restaurant.address', '') || ''), phone: String(bpTplGet('restaurant.phone', '') || ''),
 wa: String(bpTplGet('restaurant.whatsapp', '') || ''), piva: String(bpTplGet('restaurant.vatNumber', '') || ''), hours: String(bpTplGet('restaurant.hours', '') || ''),
 footer: 'Grazie e buon appetito!', nameFont: '', nameSize: '', ingFont: '', ingSize: '', logo: (window.__BPI[146]||"")
 };
 var PRINT_OPT_KEYS = ['logo','shop','op','ordine','footer'];
var PRESET_DEFS = {
  completo: {logo:1,shop:1,op:1,ordine:1,footer:1},
  compatto: {logo:0,shop:0,op:1,ordine:1,footer:0},
  minimo:   {logo:0,shop:0,op:0,ordine:1,footer:0}
};
var FIELDS = ['name', 'address', 'phone', 'wa', 'piva', 'hours', 'footer', 'nameFont', 'nameSize', 'ingFont', 'ingSize'];
 var SQL = "create table if not exists bp36_data (key text primary key, data jsonb not null default '{}', updated_at timestamptz default now());\n" +
 "alter table bp36_data enable row level security;\n" +
 "drop policy if exists \"bp_print_sync\" on bp36_data;\n" +
 "create policy \"bp_print_sync\" on bp36_data for all to authenticated using (key like 'prt\\_%' or key = 'shop_cfg') with check (key like 'prt\\_%' or key = 'shop_cfg');\n" +
 "do $$ begin alter publication supabase_realtime add table bp36_data; exception when others then null; end $$;";
 var JOB = {}; /* stampe in corso: { id: {copy, t, auto} } */
 var PR = {}; /* ordini gia' stampati (da qualsiasi dispositivo): { id: timestamp } */
 var RANK = {}; /* numerazione giornaliera dal database: { 'YYYY-MM-DD': {ids:{id:n}, n:totale} } */
 var sync = 'unknown'; /* unknown | on | off */
 var COPIA_STYLE = 'background:#000;color:#fff;font-weight:950;font-size:20px;letter-spacing:4px;padding:2px 0;margin-top:4px;-webkit-print-color-adjust:exact;print-color-adjust:exact';

 function $(id){ return document.getElementById(id); }
 function jget(k, d){ try{ var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } }
 function jset(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }
 function p2(n){ return (n < 10 ? '0' : '') + n; }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
 function fmt(n){ n = String(n); while(n.length < 3) n = '0' + n; return n; }
 function dayKey(v){ var d = v ? new Date(v) : new Date(); if(isNaN(d.getTime())) d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
 function db(){ try{ return (typeof sb !== 'undefined' && sb && sb.from) ? sb : null; }catch(e){ return null; } }
 function ordersList(){ try{ return (typeof orders !== 'undefined' && Array.isArray(orders)) ? orders : []; }catch(e){ return []; } }
 function setSync(v){ if(sync !== v){ sync = v; paintSync(); } }
 function okRes(r){ return r && !r.error; }

 /* ================= 1) dati attivita' (sincronizzati) ================= */
 function cfg(){
 var c = jget(CK, {}) || {}, o = {}, k;
 for(k in DEF) o[k] = Object.prototype.hasOwnProperty.call(c, k) ? c[k] : DEF[k];
 return o;
 }
 function pushCfg(){
 var d = db(); if(!d || /^(kitchen|driver)$/.test(String(window.BP_ROLE||''))) return;
 var c = jget(CK, {}) || {};
 d.from('bp36_data').upsert({key: 'shop_cfg', data: c, updated_at: new Date().toISOString()}).then(function(r){ setSync(okRes(r) ? 'on' : 'off'); }, function(){ setSync('off'); });
 }
 function applyRemoteCfg(rc){
 var lc = jget(CK, {}) || {};
 if(rc && typeof rc === 'object' && (rc._u || 0) > (lc._u || 0)){ jset(CK, rc); fill(); }
 }
 function pullCfg(){
 var d = db(); if(!d) return;
 d.from('bp36_data').select('data').eq('key', 'shop_cfg').maybeSingle().then(function(r){
 if(!okRes(r)){ setSync('off'); return; }
 setSync('on');
 var lc = jget(CK, {}) || {};
 if(r.data && r.data.data) applyRemoteCfg(r.data.data);
 else if(lc._u) pushCfg();
 }, function(){ setSync('off'); });
 }

 /* ================= 3) numero progressivo giornaliero ================= */
 /* Numero = posizione dell'ordine tra quelli del giorno (per data di creazione) nel DATABASE:
 identico su tutti i dispositivi, senza contatori da sincronizzare. */
 function loadRankCache(){ var c = jget(RK, {}); if(c && typeof c === 'object') RANK = c; }
 function saveRankCache(){
 var cut = dayKey(Date.now() - 4 * 86400000);
 Object.keys(RANK).forEach(function(k){ if(k < cut) delete RANK[k]; });
 jset(RK, RANK);
 }
 var rankBusy = {};
 function refreshRank(day){
 var d = db(); if(!d) return Promise.resolve(false);
 if(rankBusy[day]) return rankBusy[day];
 var a = day.split('-'), s = new Date(+a[0], +a[1] - 1, +a[2], 0, 0, 0, 0), e = new Date(+a[0], +a[1] - 1, +a[2] + 1, 0, 0, 0, 0);
 var plain = function(){ return d.from('orders').select('id,created_at').gte('created_at', s.toISOString()).lt('created_at', e.toISOString())
 .order('created_at', {ascending: true}).order('id', {ascending: true}).limit(2000); };
 /* b38.241: الترقيم من دالة (أرقام وأوقات بس) علشان ما يتغيرش لما الكاشير ما يشوفش اللي قبل التقفيل */
 rankBusy[day] = Promise.resolve(d.rpc ? d.rpc('bp_day_rank', {p_from: s.toISOString(), p_to: e.toISOString()}) : plain()).then(function(r){ return okRes(r) ? r : plain(); }).then(function(r){
 if(!okRes(r) || !Array.isArray(r.data)) return false;
 var ids = {}; r.data.forEach(function(x, i){ ids[String(x.id)] = i + 1; });
 RANK[day] = {ids: ids, n: r.data.length}; saveRankCache(); paintInfo(); return true;
 }).catch(function(){ return false; }).then(function(v){ delete rankBusy[day]; return v; });
 return rankBusy[day];
 }
 /* fallback locale (offline / DB non raggiungibile) */
 function loadSeq(){ var s = jget(SK, {}); return (s && typeof s === 'object') ? s : {}; }
 function saveSeq(S){ var cut = dayKey(Date.now() - 10 * 86400000); Object.keys(S).forEach(function(k){ if(k < cut) delete S[k]; }); jset(SK, S); }
 function assignDay(S, day){
 var D = S[day] || (S[day] = {n: 0, ids: {}}), changed = false;
 ordersList().filter(function(o){ return o && o.id != null && dayKey(o.created_at) === day && !(String(o.id) in D.ids); })
 .sort(function(a, b){ return new Date(a.created_at) - new Date(b.created_at); })
 .forEach(function(o){ D.n++; D.ids[String(o.id)] = D.n; changed = true; });
 return changed;
 }
 function seqOf(o){
 var id = String(o.id), day = dayKey(o.created_at), R = RANK[day];
 if(R && R.ids[id]) return R.ids[id];
 var S = loadSeq(), D = S[day];
 if(!D || !(id in D.ids)){
 assignDay(S, day); D = S[day];
 if(!(id in D.ids)){ D.n++; D.ids[id] = D.n; }
 saveSeq(S);
 }
 return D.ids[id];
 }
 function ensureRank(o){
 var day = dayKey(o.created_at), R = RANK[day];
 if(R && R.ids[String(o.id)]) return Promise.resolve(true);
 return refreshRank(day);
 }

 /* ================= 4) registro stampe / COPIA (sincronizzato) ================= */
 function loadPrinted(){ var s = jget(PK, {}); return (s && typeof s === 'object') ? s : {}; }
 function isPrinted(id){ id = String(id); return !!(PR[id] || loadPrinted()[id]); }
 function pkey(day, id){ return 'prt_' + day + '_' + id; }
 function markLocal(id){
 id = String(id);
 var P = loadPrinted(), cut = Date.now() - 3 * 86400000;
 P[id] = Date.now(); PR[id] = P[id];
 Object.keys(P).forEach(function(k){ if(P[k] < cut) delete P[k]; });
 jset(PK, P);
 }
 function markRemote(id, day){
 var d = db(); if(!d) return;
 d.from('bp36_data').upsert({key: pkey(day, id), data: {t: Date.now()}, updated_at: new Date().toISOString()})
 .then(function(r){ setSync(okRes(r) ? 'on' : 'off'); }, function(){ setSync('off'); });
 }
 function markPrinted(id, day){ markLocal(id); markRemote(id, day || dayKey()); }
 /* "prenota" la stampa automatica in modo atomico: il primo dispositivo vince */
 function claim(id, day){
 var d = db(); if(!d) return Promise.resolve('local');
 return Promise.resolve(d.from('bp36_data').insert({key: pkey(day, id), data: {t: Date.now(), auto: 1}})).then(function(r){
 if(!r || !r.error){ setSync('on'); return 'ok'; }
 var m = String(r.error.code || '') + ' ' + String(r.error.message || '');
 if(/23505|duplicate/i.test(m)) return 'dup';
 setSync('off'); return 'local';
 }, function(){ setSync('off'); return 'local'; });
 }
 function refreshPrinted(day){
 var d = db(); if(!d) return Promise.resolve(false);
 return Promise.resolve(d.from('bp36_data').select('key').like('key', 'prt_' + day + '_%')).then(function(r){
 if(!okRes(r) || !Array.isArray(r.data)){ setSync('off'); return false; }
 setSync('on');
 var pre = 'prt_' + day + '_';
 r.data.forEach(function(x){ if(x.key && x.key.indexOf(pre) === 0){ var id = x.key.slice(pre.length); if(!PR[id]) PR[id] = Date.now(); } });
 return true;
 }).catch(function(){ setSync('off'); return false; });
 }
 function fresh(j){ return j && (Date.now() - j.t) < (j.ttl || 60000); }
 function isCopy(o){ var j = JOB[String(o.id)]; return fresh(j) ? !!j.copy : isPrinted(o.id); }
 function ensure(o){
 var day = dayKey(o.created_at), tasks = [ensureRank(o)];
 if(db() && !(PR[String(o.id)])) tasks.push(refreshPrinted(day));
 return Promise.all(tasks);
 }

 /* intestazione comune alle due ricevute (HTML) */
 /* b38.93: per gli ordini in sala il numero grande è quello di chiamata */
 function salaNo(o){ try{ return window.bpSalaNo ? window.bpSalaNo(o) : ''; }catch(e){ return ''; } }
 function bigNo(o){ return salaNo(o) || fmt(seqOf(o)); }
 function bannerHtml(o){
 var n = bigNo(o), cp = isCopy(o);
 return '<div class="bp-seq-banner" data-oid="' + esc(o.id) + '" data-day="' + dayKey(o.created_at) + '" data-seq="' + n + '" data-copy="' + (cp ? 1 : 0) + '" style="text-align:center;padding:6px 4px 5px;border-bottom:2px solid #000;color:#000;background:#fff">' +
 '<div style="font-size:11px;font-weight:800;letter-spacing:2px">' + (salaNo(o) ? 'NUMERO DI CHIAMATA' : 'N\u00B0 GIORNALIERO') + '</div>' +
 '<div style="font-size:46px;font-weight:950;line-height:1.05;letter-spacing:2px">' + n + '</div>' +
 (function(y){ return y ? '<div style="' + COPIA_STYLE.replace('letter-spacing:4px', 'letter-spacing:1px') + '"><small style="display:block;font-size:12px">PRENOTATO · DA FARE SOLO</small>' + y.g + ' ' + y.d + '</div>' : ''; })(bpDayTag(o)) +
 (cp ? '<div class="bp-copia" style="' + COPIA_STYLE + '">*** COPIA ***</div>' : '') + '</div>';
 }
 /* intestazione comune (ESC/POS) */
 function doc(d, o){
 var n = bigNo(o);
 d.p(salaNo(o) ? 'NUMERO DI CHIAMATA' : 'N\u00B0 GIORNALIERO', {a: 'c', f: 'B'});
 d.p(n, {a: 'c', b: 1, w: 3, h: 3});
 var dyT = bpDayTag(o); if(dyT){ d.p('PRENOTATO - DA FARE SOLO', {a: 'c', b: 1}); d.bar(dyT.g + ' ' + dyT.d, '', {c: 1, b: 1, w: 2, h: 3}); }
 if(isCopy(o)) d.bar('*** COPIA ***', '', {c: 1, b: 1, w: 2, h: 2});
 }
 /* ================= FASE 2: intestazioni, linea di taglio, logo raster ================= */
 var LOGO = {src: '', img: null, cache: {}};
 function prepLogo(){
 var src = cfg().logo || '';
 if(src === LOGO.src && (LOGO.img || !src)) return;
 LOGO.src = src; LOGO.img = null; LOGO.cache = {};
 if(!src) return;
 var im = new Image(); im.onload = function(){ if(LOGO.src === src) LOGO.img = im; }; im.src = src;
 }
 /* logo gia' in bianco/nero -> bande ESC/POS GS v 0 (null se non ancora pronto) */
 function logoRaster(maxW){
 var im = LOGO.img; if(!im || !im.width) return null;
 var key = String(maxW); if(LOGO.cache[key]) return LOGO.cache[key];
 var w = Math.min(maxW, im.width, 300), h = Math.round(im.height * w / im.width);
 if(h > 150){ h = 150; w = Math.round(im.width * h / im.height); }
 w = Math.max(8, w); var wb = Math.ceil(w / 8), W = wb * 8;
 var cv = document.createElement('canvas'); cv.width = W; cv.height = h; var x = cv.getContext('2d');
 x.fillStyle = '#fff'; x.fillRect(0, 0, W, h); x.drawImage(im, Math.floor((W - w) / 2), 0, w, h);
 var px = x.getImageData(0, 0, W, h).data, bands = [], y0, y, b, k, bh, buf, o, v;
 for(y0 = 0; y0 < h; y0 += 128){
 bh = Math.min(128, h - y0); buf = new Uint8Array(8 + wb * bh);
 buf.set([0x1D, 0x76, 0x30, 0x00, wb & 255, wb >> 8, bh & 255, bh >> 8]); o = 8;
 for(y = y0; y < y0 + bh; y++) for(b = 0; b < wb; b++){
 v = 0; for(k = 0; k < 8; k++){ var i = (y * W + b * 8 + k) * 4; if((px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114) < 150 && px[i + 3] > 128) v |= (0x80 >> k); }
 buf[o++] = v;
 }
 bands.push(buf);
 }
 return (LOGO.cache[key] = {bands: bands, w: W, h: h});
 }
 /* font/dimensione personalizzati: nome articolo e ingredienti */
 var FSTACK = {sans: 'Arial,"Helvetica Neue",Roboto,sans-serif', cond: '"Arial Narrow","Roboto Condensed","Liberation Sans Narrow",sans-serif-condensed,Arial,sans-serif', serif: 'Georgia,"Times New Roman",serif', courier: '"Courier New",Courier,monospace'};
 function applyFonts(){
 var c = cfg(), css = '', R = '#receiptContainer .receipt-card ';
 function blk(sels, font, size){
 var d = '';
 if(FSTACK[font]) d += 'font-family:' + FSTACK[font] + '!important;';
 if(Number(size) > 0) d += 'font-size:' + Number(size) + 'px!important;line-height:1.25!important;';
 return d ? sels.map(function(x){ return R + x; }).join(',') + '{' + d + '}' : '';
 }
 css += blk(['.rc-item-name', '.kr-pz .rc-item-name'], c.nameFont, c.nameSize);
 css += blk(['.rc-ing-row', '.rc-ing-row.base', '.rc-ing-row.base.pz', '.rc-ing-txt', '.rc-ing-txt *'], c.ingFont, c.ingSize);
 var st = document.getElementById('bpFontCss');
 if(!st){ st = document.createElement('style'); st.id = 'bpFontCss'; document.head.appendChild(st); }
 st.textContent = css;
 }
 /* ESC/POS: dimensione -> stile (la stampante ha solo font A/B e moltiplicatori) */
 function escStyle(kind){
 var c = cfg(), v = Number(kind === 'name' ? c.nameSize : c.ingSize);
 if(!(v > 0)) return null;
 if(v <= 13) return {f: 'B'};
 if(v <= 16) return {};
 if(v <= 20) return {b: 1};
 if(v <= 24) return {b: 1, h: 2};
 return {b: 1, w: 2, h: 2};
 }
 /* HTML: intestazione ricevuta cliente = logo + dati attivita' + dicitura non fiscale */
 function custHeadHtml(){
 var c = cfg(), L = [];
 var h = '<div class="bp-ph2-head" style="text-align:center;padding:6px 6px 4px;color:#000;background:#fff">';
 if(popt('logo') && c.logo) h += '<img class="bp-ph2-logo" src="' + esc(c.logo) + '" alt="" style="display:block;margin:0 auto 3px;max-width:62%;max-height:84px;object-fit:contain">';
 if(popt('shop')) h += '<div class="bp-ph2-name" style="font-size:22px;font-weight:950;letter-spacing:1px;text-transform:uppercase;line-height:1.1">' + esc(c.name || bpBrandName()) + '</div>';
 if(c.address) L.push(esc(c.address));
 if(c.phone) L.push('Tel. ' + esc(c.phone));
 if(c.piva) L.push('P.IVA ' + esc(c.piva));
 if(!popt('shop')) L = []; L.forEach(function(t){ h += '<div style="font-size:11.5px;font-weight:700;line-height:1.25">' + t + '</div>'; });
 h += '<div class="bp-ph2-nf" style="margin-top:4px;border-top:1.5px solid #000;border-bottom:1.5px solid #000;padding:2px 0;font-size:11.5px;font-weight:900;letter-spacing:.5px">DOCUMENTO NON FISCALE - uso interno</div></div>';
 return h;
 }
 function cutLineHtml(){
 return '<div class="bp-ph2-cut" style="text-align:center;font-weight:900;font-size:12px;letter-spacing:1px;padding:6px 0 2px;color:#000;background:#fff;white-space:nowrap;overflow:hidden">\u2702 - - - - - TAGLIA QUI - - - - - \u2702</div>';
 }
 /* ESC/POS */
 function docCustHead(d){
 var c = cfg();
 d.rule('=');
 if(popt('logo')) d.logo();
 if(popt('shop')){
 d.p(c.name || bpBrandName(), {a: 'c', b: 1, w: 2, h: 2});
 if(c.address) d.p(c.address, {a: 'c'});
 if(c.phone) d.p('Tel. ' + c.phone, {a: 'c'});
 if(c.piva) d.p('P.IVA ' + c.piva, {a: 'c'});
 d.rule('-');
 }
 d.p('DOCUMENTO NON FISCALE', {a: 'c', b: 1});
 d.p('uso interno', {a: 'c'});
 d.rule('=');
 }
 function docKitHead(d){
 var c = cfg();
 d.rule('=');
 d.bar(String(c.name || bpBrandName()).toUpperCase(), '', {c: 1, b: 1});
 d.bar('COMANDA CUCINA', '', {c: 1, b: 1, w: 2, h: 2});
 d.rule('=');
 }
 function docCutLine(d){
 d.blank(1);
 d.p('- - - - - TAGLIA QUI - - - - -', {a: 'c', b: 1});
 d.p('>> COMANDA CUCINA qui sotto', {a: 'c', f: 'B'});
 }
 function patchCopy(){
 var bs = document.querySelectorAll('#receiptContainer .bp-seq-banner'), i, b, c;
 for(i = 0; i < bs.length; i++){
 b = bs[i]; b.setAttribute('data-copy', '1');
 if(!b.querySelector('.bp-copia')){ c = document.createElement('div'); c.className = 'bp-copia'; c.setAttribute('style', COPIA_STYLE); c.textContent = '*** COPIA ***'; b.appendChild(c); }
 }
 }

 /* ---------- aggancio: apertura dettaglio (numero e stato stampa aggiornati prima di costruire la ricevuta) ---------- */
 var prevShow = window.showDetails;
 if(typeof prevShow === 'function'){
 window.showDetails = async function(o){
 try{ if(o && o.id != null){ var R = RANK[dayKey(o.created_at)]; if(!(R && R.ids[String(o.id)]) || (db() && !PR[String(o.id)])) await Promise.race([ensure(o), new Promise(function(r){ setTimeout(r, 2500); })]); } }catch(e){}
 return prevShow.apply(this, arguments);
 };
 }
 /* ---------- aggancio: stampa manuale (ultimo wrapper = piu' esterno) ---------- */
 if(typeof bpAddPrintReceiptLayer !== 'function') console.error('[bp] bpAddPrintReceiptLayer mancante: numero ordine e COPIA in stampa non attivi');
 else{
 bpAddPrintReceiptLayer(30, function(format, next){
 try{
 var b = document.querySelector('#receiptContainer .bp-seq-banner');
 if(b){
 var id = b.getAttribute('data-oid'), day = b.getAttribute('data-day'), j = JOB[id];
 if(fresh(j) && j.auto){ j.auto = false; } /* stampa automatica: gia' autorizzata */
 else if(isPrinted(id)){
 if(window.__bpCopyOk !== id && !window.confirm('\u26A0\uFE0F Ordine N\u00B0 ' + b.getAttribute('data-seq') + ' gi\u00E0 stampato.\n\nVuoi stamparne una COPIA?')) return;
 JOB[id] = {copy: true, t: Date.now()}; patchCopy();
 } else { JOB[id] = {copy: false, t: Date.now()}; }
 var kr = false; try{ kr = localStorage.getItem('bp_print_role') === 'kit'; }catch(e){}
 if(!kr) markPrinted(id, day); /* b38.93: la comanda non segna la ricevuta come stampata */
 }
 }catch(e){ console.warn('[bpShop]', e); }
 return next(format);
 });
 }
 /* ---------- aggancio: stampa automatica: una sola volta in tutto il locale ---------- */
 var prevAuto = window.bpAutoPrintOrder;
 if(typeof prevAuto === 'function'){
 window.bpAutoPrintOrder = function(o){
 if(!o) return;
 var self = this, args = arguments, id = String(o.id), day = dayKey(o.created_at);
 (async function(){
 var kd = false; try{ kd = localStorage.getItem('bp_print_role') === 'kit'; }catch(e){} /* b38.93: la stampante cucina prenota con una chiave sua */
 var rid = kd ? id + '-k' : id;
 if(isPrinted(rid)) return;
 var c = await claim(rid, day);
 if(c === 'dup'){ PR[rid] = Date.now(); return; } /* un altro dispositivo l'ha gia' presa */
 markLocal(rid);
 JOB[id] = {copy: false, t: Date.now(), ttl: 600000, auto: true};
 try{ await Promise.race([ensureRank(o), new Promise(function(r){ setTimeout(r, 2500); })]); }catch(e){}
 prevAuto.apply(self, args);
 })();
 };
 }

 /* ================= OPZIONI SCONTRINO (mostra/nascondi parti in stampa) ================= */
 var OK = 'bp_print_opts_v1';
 function poptAll(){ var st = jget(OK, {}) || {}, o = {}; PRINT_OPT_KEYS.forEach(function(k){ o[k] = st[k] === undefined ? 1 : (st[k] ? 1 : 0); }); return o; }
 function popt(k){ return !!poptAll()[k]; }
 function setPopt(patch){ var o = poptAll(); Object.keys(patch).forEach(function(k){ if(PRINT_OPT_KEYS.indexOf(k) >= 0) o[k] = patch[k] ? 1 : 0; }); jset(OK, o); return o; }
 var POPT_INFO = {
  logo:   {ico: '\uD83D\uDDBC\uFE0F', t: 'Logo', ar: '\u0627\u0644\u0634\u0639\u0627\u0631', d: 'Immagine in cima allo scontrino'},
  shop:   {ico: '\uD83C\uDFEA', t: 'Dati negozio', ar: '\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u062D\u0644', d: 'Nome, indirizzo, telefono, P.IVA'},
  op:     {ico: '\uD83D\uDC64', t: 'Operatore', ar: '\u0627\u0644\u0645\u0634\u063A\u0651\u0644', d: 'Righe Operatore e Modifica'},
  ordine: {ico: '#\uFE0F\u20E3', t: 'Ordine #', ar: '\u0631\u0642\u0645 \u0627\u0644\u0623\u0648\u0631\u062F\u0631 \u0627\u0644\u0639\u0627\u0645', d: 'ORDINE # (non il N\u00B0 giornaliero)'},
  footer: {ico: '\uD83D\uDE4F', t: 'Piè di pagina', ar: '\u0627\u0644\u0641\u0648\u062A\u0631', d: 'Grazie, orari di apertura, WhatsApp'}
 };
 var PRESET_INFO = [['completo', '\u2728 Completo', '\u0643\u0627\u0645\u0644'], ['compatto', '\uD83D\uDCCF Compatto', '\u0645\u0636\u063A\u0648\u0637'], ['minimo', '\u26A1 Minimo', '\u0623\u0642\u0644 \u062D\u0627\u062C\u0629']];
 function poptCss(){
  if(document.getElementById('bpPoptCss')) return;
  var st = document.createElement('style'); st.id = 'bpPoptCss';
  st.textContent = '.po-wrap{display:flex;flex-direction:column;gap:10px}.po-pre{display:flex;gap:6px;flex-wrap:wrap}'
  + '.po-chip{flex:1 1 90px;min-height:42px;border-radius:12px;border:1.5px solid rgba(128,128,128,.35);background:rgba(128,128,128,.08);color:inherit;font-weight:850;font-size:13px;cursor:pointer;line-height:1.15;padding:4px 8px}'
  + '.po-chip small{display:block;font-weight:700;opacity:.7;font-size:11px}.po-chip.on{background:#d92d20;border-color:#d92d20;color:#fff}.po-chip.on small{opacity:.9}'
  + '.po-body{display:flex;gap:12px;align-items:flex-start}.po-list{flex:1 1 auto;display:flex;flex-direction:column;gap:6px;min-width:0}'
  + '.po-row{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;border:1px solid rgba(128,128,128,.3);background:rgba(128,128,128,.07);cursor:pointer;text-align:start;color:inherit;width:100%;font:inherit}'
  + '.po-row .po-i{font-size:21px;width:28px;text-align:center;flex:0 0 auto}.po-row .po-t{flex:1 1 auto;min-width:0;display:flex;flex-direction:column}'
  + '.po-row .po-t b{font-size:13.5px;font-weight:850}.po-row .po-t small{font-size:11.5px;opacity:.7;font-weight:600}'
  + '.po-sw{flex:0 0 auto;width:44px;height:26px;border-radius:99px;background:rgba(128,128,128,.45);position:relative;transition:background .15s}'
  + '.po-sw::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0004;transition:transform .15s}'
  + '.po-row.on .po-sw{background:#16794b}.po-row.on .po-sw::after{transform:translateX(18px)}[dir=rtl] .po-row.on .po-sw::after{transform:translateX(-18px)}'
  + '.po-row:not(.on) .po-t b{text-decoration:line-through;opacity:.6}'
  + '.po-paper{flex:0 0 96px;background:#fff;color:#000;border-radius:4px 4px 0 0;padding:6px 6px 10px;box-shadow:0 3px 10px #0003;border:1px solid #d0d5dd;font-family:ui-monospace,Menlo,Consolas,monospace;position:sticky;top:6px;'
  + '-webkit-mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50%/8px 100%;mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50%/8px 100%}'
  + '.po-paper i{display:block;height:7px;border-radius:2px;background:#101828;margin:3px 0}.po-paper i.f{background:#98a2b3}.po-paper i.big{height:14px}.po-paper i.lg{height:20px;width:60%;margin:3px auto}'
  + '.po-paper i.c{width:70%;margin-inline:auto}.po-paper i.s{width:50%;margin-inline:auto}.po-paper hr{border:0;border-top:1px dashed #98a2b3;margin:4px 0}'
  + '.po-paper .off{display:none}.po-cap{font-size:10px;text-align:center;font-weight:800;color:#667085;margin-top:4px;font-family:system-ui,sans-serif}'
  + '@media(max-width:420px){.po-body{flex-direction:column-reverse}.po-paper{flex:0 0 auto;width:120px;align-self:center;position:static}}';
  document.head.appendChild(st);
 }
 function mountOpts(root, onChange){
  if(!root) return; poptCss();
  if(onChange) root.__poCb = onChange;
  var o = poptAll(), same = function(p){ return PRINT_OPT_KEYS.every(function(k){ return !!PRESET_DEFS[p][k] === !!o[k]; }); };
  var h = '<div class="po-wrap"><div class="po-pre">' + PRESET_INFO.map(function(x){ return '<button type="button" class="po-chip' + (same(x[0]) ? ' on' : '') + '" data-p="' + x[0] + '">' + x[1] + '<small>' + x[2] + '</small></button>'; }).join('') + '</div>'
   + '<div class="po-body"><div class="po-list">' + PRINT_OPT_KEYS.map(function(k){ var i = POPT_INFO[k]; return '<button type="button" class="po-row' + (o[k] ? ' on' : '') + '" data-k="' + k + '" role="switch" aria-checked="' + (o[k] ? 'true' : 'false') + '"><span class="po-i">' + i.ico + '</span><span class="po-t"><b>' + i.t + ' \u00B7 ' + i.ar + '</b><small>' + i.d + '</small></span><span class="po-sw"></span></button>'; }).join('') + '</div>'
   + '<div><div class="po-paper"><i class="big lg' + (o.logo ? '' : ' off') + '"></i>'
   + '<div class="' + (o.shop ? '' : 'off') + '"><i class="c"></i><i class="s f"></i><i class="s f"></i></div><hr>'
   + '<i class="c f"></i><i class="lg"></i><div class="' + (o.ordine ? '' : 'off') + '"><i class="c big"></i></div><i class="c f"></i><hr>'
   + '<div class="' + (o.op ? '' : 'off') + '"><i class="s f"></i><hr></div>'
   + '<i></i><i class="f"></i><i></i><i class="f"></i><hr><i class="big"></i>'
   + '<div class="' + (o.footer ? '' : 'off') + '"><hr><i class="c f"></i><i class="s f"></i><i class="s f"></i></div></div>'
   + '<div class="po-cap">Anteprima \u00B7 \u0645\u0639\u0627\u064A\u0646\u0629</div></div></div>'
   + '<div style="font-size:11.5px;opacity:.7;font-weight:600">N\u00B0 giornaliero, cliente, articoli e totale restano sempre stampati \u00B7 \u0627\u0644\u0631\u0642\u0645 \u0627\u0644\u064A\u0648\u0645\u064A \u0648\u0627\u0644\u0639\u0645\u064A\u0644 \u0648\u0627\u0644\u0623\u0635\u0646\u0627\u0641 \u0648\u0627\u0644\u0625\u062C\u0645\u0627\u0644\u064A \u0645\u0634 \u0628\u064A\u062A\u0645\u0633\u062D\u0648\u0627</div></div>';
  root.innerHTML = h;
  root.onclick = function(e){
   var b = e.target.closest ? e.target.closest('[data-k],[data-p]') : null; if(!b || !root.contains(b)) return;
   if(b.getAttribute('data-p')) setPopt(PRESET_DEFS[b.getAttribute('data-p')]);
   else { var k = b.getAttribute('data-k'), u = {}; u[k] = poptAll()[k] ? 0 : 1; setPopt(u); }
   mountOpts(root); try{ if(root.__poCb) root.__poCb(poptAll()); }catch(x){}
  };
 }

 /* ================= 1) pannello impostazioni ================= */
 function paintInfo(){
 var inf = $('bpShopSeqInfo'); if(!inf) return;
 var day = dayKey(), R = RANK[day], S = loadSeq(), n = R ? R.n : (S[day] ? S[day].n : 0);
 inf.textContent = 'Oggi: ' + n + ' ordini numerati \u00B7 prossimo N\u00B0 ' + fmt(n + 1);
 }
 function paintSync(){
 var s = $('bpShopSync'), b = $('bpShopSql'); if(!s) return;
 if(sync === 'on'){ s.textContent = '\u2705 Sincronizzazione tra dispositivi attiva'; s.style.color = '#16794b'; if(b) b.style.display = 'none'; }
 else if(sync === 'off'){ s.textContent = '\u26A0\uFE0F Sincronizzazione NON attiva: numeri e stampe validi solo su questo dispositivo'; s.style.color = '#b54708'; if(b) b.style.display = ''; }
 else { s.textContent = '\u23F3 Controllo sincronizzazione...'; s.style.color = '#475467'; if(b) b.style.display = 'none'; }
 }
 function fill(){
 var c = cfg(), im = $('bpShopLogoPrev');
 FIELDS.forEach(function(k){ var e = $('bpShop_' + k); if(e) e.value = c[k] || ''; });
 if(im){ im.src = c.logo || ''; im.style.display = c.logo ? '' : 'none'; }
 paintInfo(); paintSync(); try{ prepLogo(); applyFonts(); }catch(e){}
 try{ var pm = $('bpPoptMount'); if(pm) mountOpts(pm); }catch(e){}
 }
 function msg(t){ var m = $('bpShopMsg'); if(m){ m.textContent = t; setTimeout(function(){ if(m.textContent === t) m.textContent = ''; }, 3500); } }
 function commit(c){ c._u = Date.now(); var ok = jset(CK, c); pushCfg(); return ok; }
 function setLogo(url){ var c = jget(CK, {}) || {}; c.logo = url; if(!commit(c)) msg('\u26A0\uFE0F Memoria piena: logo non salvato'); fill(); }
 function convert(img, forceInvert){
 var W = 384, h = Math.round(img.height * W / img.width), cv, x, d, p, L = [], sum = 0, i, inv, v;
 if(h > 280){ h = 280; W = Math.round(img.width * h / img.height); }
 cv = document.createElement('canvas'); cv.width = W; cv.height = h; x = cv.getContext('2d');
 x.fillStyle = '#fff'; x.fillRect(0, 0, W, h); x.drawImage(img, 0, 0, W, h);
 d = x.getImageData(0, 0, W, h); p = d.data;
 for(i = 0; i < p.length; i += 4){ v = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]; L.push(v); sum += v; }
 inv = forceInvert == null ? (sum / L.length) < 140 : forceInvert; /* sfondo scuro: lettere nere su bianco */
 for(i = 0; i < L.length; i++){ v = (inv ? L[i] > 150 : L[i] < 150) ? 0 : 255; p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = v; p[i * 4 + 3] = 255; }
 x.putImageData(d, 0, 0); return cv.toDataURL('image/png');
 }
 function loadImg(src, cb){ var im = new Image(); im.onload = function(){ cb(im); }; im.onerror = function(){ msg('\u26A0\uFE0F Immagine non valida'); }; im.src = src; }
 function wire(){
 var f = $('bpShopLogoFile'), s = $('bpShopSave');
 if(!s || s.__bp) return; s.__bp = 1;
 s.onclick = function(){
 var c = jget(CK, {}) || {}; FIELDS.forEach(function(k){ var e = $('bpShop_' + k); if(e) c[k] = e.value.trim(); });
 msg(commit(c) ? '\u2705 Salvato' : '\u26A0\uFE0F Salvataggio non riuscito'); try{ applyFonts(); }catch(e){}
 };
 f.onchange = function(){
 var file = f.files && f.files[0]; if(!file) return;
 var fr = new FileReader(); fr.onload = function(){ loadImg(fr.result, function(im){ setLogo(convert(im, null)); msg('\u2705 Logo convertito in bianco e nero'); }); };
 fr.readAsDataURL(file); f.value = '';
 };
 $('bpShopLogoInv').onclick = function(){
 var c = cfg(); if(!c.logo) return;
 loadImg(c.logo, function(im){ var cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; var x = cv.getContext('2d'); x.drawImage(im, 0, 0);
 var d = x.getImageData(0, 0, cv.width, cv.height), p = d.data, i; for(i = 0; i < p.length; i += 4){ p[i] = p[i + 1] = p[i + 2] = 255 - p[i]; } x.putImageData(d, 0, 0); setLogo(cv.toDataURL('image/png')); });
 };
 $('bpShopLogoDel').onclick = function(){ setLogo(''); };
 $('bpShopLogoDef').onclick = function(){ var c = jget(CK, {}) || {}; delete c.logo; commit(c); fill(); msg('\u2705 Logo originale ripristinato'); };
 $('bpShopSql').onclick = function(){
 try{ navigator.clipboard.writeText(SQL).then(function(){ msg('\uD83D\uDCCB SQL copiato: incollalo in Supabase \u2192 SQL Editor \u2192 Run'); }, function(){ window.prompt('Copia questo SQL e eseguilo in Supabase \u2192 SQL Editor:', SQL); }); }
 catch(e){ window.prompt('Copia questo SQL e eseguilo in Supabase \u2192 SQL Editor:', SQL); }
 };
 }
 var st = $('settingsTab');
 if(st && window.MutationObserver) new MutationObserver(function(){ if(!st.classList.contains('hidden')){ wire(); fill(); } }).observe(st, {attributes: true, attributeFilter: ['class']});
 loadRankCache(); wire(); fill();

 /* ================= avvio sincronizzazione (appena il database e' pronto) ================= */
 var started = false, tmr = null;
 function debounce(fn, ms){ return function(){ clearTimeout(tmr); tmr = setTimeout(fn, ms); }; }
 function tick(){ var day = dayKey(); refreshRank(day); refreshPrinted(day); }
 function start(){
 if(started || !db()) return; started = true;
 tick(); pullCfg();
 try{
 db().channel('bp-shop-sync')
 .on('postgres_changes', {event: '*', schema: 'public', table: 'bp36_data'}, function(p){
 var n = p && p.new, k = n && n.key;
 if(!k) return;
 if(k === 'shop_cfg') applyRemoteCfg(n.data);
 else if(k.indexOf('prt_') === 0){ var m = /^prt_\d{4}-\d{2}-\d{2}_(.+)$/.exec(k); if(m) PR[m[1]] = Date.now(); }
 })
 .on('postgres_changes', {event: 'INSERT', schema: 'public', table: 'orders'}, debounce(function(){ refreshRank(dayKey()); }, 400))
 .subscribe();
 }catch(e){}
 }
 setInterval(function(){
 try{
 if(document.hidden) return;
 start();
 if(started) tick(); /* rete di sicurezza ogni 60s */
 else { var S = loadSeq(); if(assignDay(S, dayKey())) saveSeq(S); } /* offline: numerazione locale */
 }catch(e){}
 }, 60000);
 var boot = setInterval(function(){ if(db()){ clearInterval(boot); start(); } }, 1000);
 document.addEventListener('visibilitychange', function(){ if(!document.hidden && started) tick(); });

 /* b38.227: numero della giornata sulla scheda ordine (stesso dello scontrino) */
 function dayNoPeek(o){ var R = RANK[dayKey(o.created_at)]; return salaNo(o) || (R && R.ids[String(o.id)] ? fmt(R.ids[String(o.id)]) : ''); }
 window.bpDayNoHtml = function(o){
 if(!o || o.id == null) return '';
 var n = dayNoPeek(o), id = String(o.id).replace(/[^\w-]/g, '');
 if(!n) ensureRank(o).then(function(){ var v = bigNo(o); [].forEach.call(document.querySelectorAll('[data-dayno="' + id + '"] b'), function(b){ b.textContent = v; }); }).catch(function(){});
 return '<span class="bp-dayno" data-dayno="' + id + '" title="Numero del giorno"><small>N°</small><b>' + (n || '…') + '</b></span>';
 };
 window.bpShop = {popt: popt, setPopt: setPopt, mountOpts: mountOpts, cfg: cfg, seq: function(o){ return bigNo(o); }, isPrinted: isPrinted, isCopy: isCopy, markPrinted: markPrinted, bannerHtml: bannerHtml, doc: doc, custHeadHtml: custHeadHtml, cutLineHtml: cutLineHtml, docCustHead: docCustHead, docKitHead: docKitHead, docCutLine: docCutLine, logoRaster: logoRaster, escStyle: escStyle, applyFonts: applyFonts, JOB: JOB, SQL: SQL, _refreshRank: refreshRank, _refreshPrinted: refreshPrinted, _start: start, _sync: function(){ return sync; }};
})();
