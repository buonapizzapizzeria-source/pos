/* ===== b38.369 · «Schermo cliente» (Customer Display): il cassiere compone l'ordine sul tablet e il cliente vede la stessa lista (voci, prezzi, totale) su un altro dispositivo (telefono, tablet, TV) aprendo display.html?c=CODICE.
   Trasmissione = Supabase Realtime BROADCAST (nessuna scrittura nel DB, nessun dato cliente: solo righe, prezzi e totale). Si appoggia a bpCartAfter e a doSaveOrder senza cambiarli.
   Impostazioni nel pannello ⚙️ (scheda «Schermo cliente»): colori, testi, grandezza, messaggio di ringraziamento, schermata a riposo. Salvate solo su questo dispositivo (localStorage bp_cd_cfg). ===== */
(function(){
 'use strict';
 var LS = 'bp_cd_cfg';
 var PRESETS = {
  crema: {l: '🧈 Crema (come il cassiere)', v: {bg: '#fdf6dc', card: '#fffaf0', ink: '#1a120b', mut: '#6b5a45', accent: '#b42318', rad: 2, tycol: true, qstyle: 'pill', qbg: '#1a120b', qink: '#ffffff', prStyle: 'plain', prbg: '#1a120b', prink: '#ffffff', rcol: '#b42318', acol: '#067647', ncol: '#7a4b00', sep: 'dashed'}},
  scuro: {l: '🌙 Scuro', v: {bg: '#111418', card: '#1c2127', ink: '#ffffff', mut: '#9aa4b2', accent: '#e8590c', rad: 2, tycol: false, qstyle: 'plain', qbg: '#e8590c', qink: '#ffffff', prStyle: 'plain', prbg: '#e8590c', prink: '#ffffff', rcol: '#ff6b6b', acol: '#38d9a9', ncol: '#ffd43b', sep: 'solid'}},
  chiaro: {l: '☀️ Chiaro', v: {bg: '#f6f4f0', card: '#ffffff', ink: '#1b1b1f', mut: '#667085', accent: '#e8590c', rad: 2, tycol: false, qstyle: 'circle', qbg: '#e8590c', qink: '#ffffff', prStyle: 'plain', prbg: '#1b1b1f', prink: '#ffffff', rcol: '#c92a2a', acol: '#2b8a3e', ncol: '#e67700', sep: 'solid'}},
  pizzeria: {l: '🍕 Pizzeria rosso', v: {bg: '#9d1f12', card: '#fff7ea', ink: '#2b1408', mut: '#7a5a3a', accent: '#d9480f', rad: 2.4, tycol: false, qstyle: 'circle', qbg: '#9d1f12', qink: '#fff7ea', prStyle: 'badge', prbg: '#2b1408', prink: '#ffe8b0', rcol: '#c92a2a', acol: '#2b8a3e', ncol: '#8a5a00', sep: 'dashed'}},
  notte: {l: '✨ Notte e oro', v: {bg: '#0b1230', card: '#131c45', ink: '#fff6dd', mut: '#aab4e0', accent: '#f5b301', rad: 3, tycol: false, qstyle: 'outline', qbg: '#f5b301', qink: '#f5b301', prStyle: 'badge', prbg: '#f5b301', prink: '#0b1230', rcol: '#ff8787', acol: '#69db7c', ncol: '#ffe066', sep: 'solid'}},
  basilico: {l: '🌿 Basilico', v: {bg: '#e9f5e1', card: '#ffffff', ink: '#12331a', mut: '#4f6f55', accent: '#2f9e44', rad: 2.6, tycol: false, qstyle: 'pill', qbg: '#2f9e44', qink: '#ffffff', prStyle: 'plain', prbg: '#2f9e44', prink: '#ffffff', rcol: '#c92a2a', acol: '#1b7a30', ncol: '#8a5a00', sep: 'dashed'}}
 };
 var DEF = {on: false, code: '', title: '', logo: true, mods: true, photo: true, ask: true, unit: true, thanks: 'Grazie e buon appetito! 🍕', thanksSecs: 8, idle: 'Benvenuti!\nChiedi pure le nostre pizze del giorno', note: '',
  font: 'poppins', scale: 100, nmScale: 100, prScale: 100, totScale: 100, qScale: 100, rsize: 100, asize: 100, rstyle: 'chip', astyle: 'chip',
  nl: 'pop', totAnim: 'pulse', logoAnim: 'none', okAnim: 'pulse',
  shp: 'none', shpSet: 'pizza', shpCustom: '🍕🍅🧀', shpN: 14, shpOp: 18, shpSize: 7, shpSpeed: 16};
 Object.keys(PRESETS.crema.v).forEach(function(k){ DEF[k] = PRESETS.crema.v[k]; });
 var OPT_FONT = [['poppins', 'Poppins (moderno)'], ['nunito', 'Nunito (morbido)'], ['playfair', 'Playfair (elegante)'], ['system', 'Di sistema']];
 var FIELDS = [
  ['🎨 Colori e forma', [['bg', 'color', 'Sfondo'], ['card', 'color', 'Sfondo delle schede'], ['ink', 'color', 'Colore testo'], ['mut', 'color', 'Testo secondario'], ['accent', 'color', 'Colore principale (totale)'], ['rad', 'range', 'Angoli arrotondati', 0, 4, 0.2], ['tycol', 'check', 'Banner del tipo ordine colorato (Asporto blu, Consegna arancio… come il cassiere)'], ['sep', 'select', 'Linee tra le righe', [['dashed', 'Tratteggiate'], ['solid', 'Piene'], ['none', 'Nessuna']]]]],
  ['🔤 Carattere e dimensioni', [['font', 'select', 'Carattere', OPT_FONT], ['scale', 'range', 'Tutto il testo', 80, 160, 5, '%'], ['nmScale', 'range', 'Nome del prodotto', 70, 180, 5, '%'], ['prScale', 'range', 'Prezzi', 70, 180, 5, '%'], ['totScale', 'range', 'Totale', 60, 180, 5, '%']]],
  ['🔢 Quantità (1×)', [['qstyle', 'select', 'Stile', [['pill', 'Capsula piena'], ['circle', 'Cerchio pieno'], ['outline', 'Contorno'], ['plain', 'Solo numero']]], ['qbg', 'color', 'Colore sfondo'], ['qink', 'color', 'Colore numero'], ['qScale', 'range', 'Grandezza', 70, 180, 5, '%']]],
  ['💶 Prezzo di riga', [['prStyle', 'select', 'Stile', [['plain', 'Solo testo'], ['badge', 'In etichetta colorata']]], ['prbg', 'color', 'Sfondo etichetta'], ['prink', 'color', 'Colore etichetta'], ['unit', 'check', 'Mostra il prezzo di ogni pezzo (2× …)']]],
  ['➕ Modifiche ed extra', [['mods', 'check', 'Mostra senza / extra / metà'], ['photo', 'check', 'Mostra la foto del prodotto'], ['ask', 'check', 'Il cliente conferma dal suo schermo (pulsante grande)'], ['rcol', 'color', '«SENZA» colore'], ['rstyle', 'select', '«SENZA» stile', [['chip', 'Etichetta'], ['text', 'Testo semplice']]], ['rsize', 'range', '«SENZA» grandezza', 60, 160, 5, '%'], ['acol', 'color', '«+ Extra» colore'], ['astyle', 'select', '«+ Extra» stile', [['chip', 'Etichetta'], ['text', 'Testo semplice']]], ['asize', 'range', '«+ Extra» grandezza', 60, 160, 5, '%'], ['ncol', 'color', 'Note colore']]],
  ['✨ Animazioni', [['nl', 'select', 'Nuova riga', [['pop', 'Rimbalzo'], ['flash', 'Lampo di colore'], ['slide', 'Scorre dentro'], ['none', 'Nessuna']]], ['totAnim', 'select', 'Totale', [['pulse', 'Pulsa quando cambia'], ['glow', 'Alone luminoso'], ['none', 'Fermo']]], ['logoAnim', 'select', 'Logo', [['none', 'Fermo'], ['pulse', 'Pulsa'], ['wiggle', 'Dondola']]], ['okAnim', 'select', 'Frase «Confermiamo!»', [['pulse', 'Pulsa'], ['none', 'Ferma']]]]],
  ['🍕 Sfondo animato (figure che vanno e vengono)', [['shp', 'select', 'Movimento', [['none', 'Nessuno'], ['float', 'Salgono come bolle'], ['drift', 'Scivolano in diagonale'], ['beat', 'Pulsano (battito)'], ['spin', 'Ruotano lente']]], ['shpSet', 'select', 'Figure', [['pizza', '🍕 🍅 🧀 🌿'], ['fuoco', '🔥 🍕 🌶️'], ['stelle', '✨ ⭐ 💫'], ['cuori', '❤️ 🧡 💛'], ['custom', 'Scegli tu (sotto)']]], ['shpCustom', 'text', 'Le tue figure (emoji o lettere)'], ['shpN', 'range', 'Quante', 4, 40, 1], ['shpOp', 'range', 'Trasparenza (visibilità)', 5, 60, 1, '%'], ['shpSize', 'range', 'Grandezza', 3, 14, 1], ['shpSpeed', 'range', 'Durata del giro (secondi)', 4, 40, 1]]],
  ['📝 Testi', [['title', 'text', 'Titolo in alto (vuoto = nome del locale)'], ['logo', 'check', 'Mostra il logo'], ['thanks', 'text', 'Messaggio di ringraziamento'], ['thanksSecs', 'range', 'Durata ringraziamento (secondi)', 3, 30, 1], ['idle', 'area', 'Schermata a riposo (una riga = una frase)'], ['note', 'text', 'Nota fissa in basso']]]
 ];
 var cfg = null, ch = null, chCode = '', last = null, tm = 0, hb = 0, prevLines = 0;
 function load(){ var c = {}; try{ c = JSON.parse(localStorage.getItem(LS) || '{}') || {}; }catch(e){} cfg = {}; Object.keys(DEF).forEach(function(k){ cfg[k] = (c[k] !== undefined && c[k] !== null) ? c[k] : DEF[k]; }); if(c.theme && c.bg === undefined){ var pm = c.theme === 'light' ? PRESETS.chiaro.v : PRESETS.scuro.v; Object.keys(pm).forEach(function(k){ cfg[k] = pm[k]; }); if(c.accent) cfg.accent = c.accent; } if(!cfg.code){ cfg.code = rnd(); save(); } return cfg; }
 function save(){ try{ localStorage.setItem(LS, JSON.stringify(cfg)); }catch(e){} }
 function rnd(){ var a = 'abcdefghjkmnpqrstuvwxyz23456789', s = '', i; try{ var u = new Uint8Array(8); crypto.getRandomValues(u); for(i = 0; i < 8; i++) s += a[u[i] % a.length]; }catch(e){ for(i = 0; i < 8; i++) s += a[Math.floor(Math.random() * a.length)]; } return s; }
 function client(){ try{ return (typeof sb !== 'undefined' && sb) ? sb : null; }catch(e){ return null; } }
 function pubCfg(){ var o = {}; Object.keys(cfg).forEach(function(k){ if(k !== 'on' && k !== 'code') o[k] = cfg[k]; }); return o; }
 function ensureCh(){
  if(!cfg.on){ if(ch){ try{ ch.unsubscribe(); }catch(e){} ch = null; chCode = ''; } return null; }
  var c = client(); if(!c || typeof c.channel !== 'function') return null;
  if(ch && chCode === cfg.code) return ch;
  if(ch){ try{ ch.unsubscribe(); }catch(e){} ch = null; }
  try{
   chCode = cfg.code;
   ch = c.channel('bp-cd-' + chCode, {config: {broadcast: {self: false}}});
   ch.on('broadcast', {event: 'hello'}, function(){ if(last) push(last); else send(); });
   ch.on('broadcast', {event: 'cust'}, function(p){ custSaid(p && p.payload); }); /* b38.499: الزبون بيأكد من شاشته */
   ch.subscribe();
  }catch(e){ console.warn('[bp] schermo cliente', e); ch = null; }
  return ch;
 }
 function push(m){ var c = ensureCh(); if(!c) return; try{ c.send({type: 'broadcast', event: 'state', payload: m}); }catch(e){} }
 function lines(){
  var out = [];
  try{
   cart.forEach(function(it){
    if(!it || (typeof bpIsSvc === 'function' && bpIsSvc(it.name))) return;
    var nm = String(it.name || ''), mods = [], g = null;
    var m = nm.match(/^(Pizza\s+(?:metà metà|\d\s*gusti)):\s*(.+)$/i);
    if(m){ nm = m[1]; mods = m[2].split(/\s+\/\s+|\s+\+\s+/).map(function(x){ return x.trim(); }); }
    else{
     (it.removedIngs || []).forEach(function(x){ mods.push('senza ' + x); });
     (it.addedIngs || []).forEach(function(x){ mods.push('+ ' + x); });
     if(it.itemNote) mods.push(String(it.itemNote));
    }
    var q = Number(it.qty) || 1, p = Number(it.price) || 0;
    out.push({n: nm, s: String(it.size || ''), q: q, p: Math.round(p * 100) / 100, t: Math.round(p * q * 100) / 100, m: mods.slice(0, 12)});
   });
  }catch(e){}
  return out;
 }
 function build(state, extra){
  var live = state === 'cart' || state === 'confirm', L = live ? lines() : [];
  var sub = 0, fee = 0, ex = 0, ds = 0, pr = 0, tot = 0;
  try{ if(live && cart.size){ sub = getItemsSubtotal(); fee = getActiveDeliveryFee(); ex = getExtraAmount(); ds = getDiscountAmount(); pr = bpPD(); tot = Math.round((sub + fee + ex - ds - pr) * 100) / 100; } }catch(e){}
  var m = {v: 1, st: state, ts: Date.now(), lines: L, sub: sub, fee: fee, ex: ex, ds: ds, pr: pr, tot: tot, cfg: pubCfg()};
  if(extra) Object.keys(extra).forEach(function(k){ m[k] = extra[k]; });
  return m;
 }
 function send(){
  if(!cfg || !cfg.on) return;
  var n = 0; try{ n = cart.size; }catch(e){}
  var m = (cfOn && n) ? confirmState() : build(n ? 'cart' : 'idle'); if(cfOn && last && last.st === 'confirm' && last.tot === m.tot && last.lines.length === m.lines.length) m.ts = last.ts; last = m; prevLines = n; push(m);
 }
 function sendSoon(){ if(!cfg || !cfg.on) return; clearTimeout(tm); tm = setTimeout(send, 140); }
 var cfOn = false;
 function confirmState(){
  var g = function(i){ var e = document.getElementById(i); return e ? String(e.value || '').trim() : ''; }, ty = g('type') || 'Asporto', tm = '', pay = g('payment'), paid = false;
  try{ tm = getSelectedDeliveryTime(); }catch(e){}
  try{ paid = /PAGATO/i.test(g('notes')); }catch(e){}
  var m = build('confirm', {ty: ty, tm: tm, pay: pay, paid: paid, tbl: g('tableNo'), nm: (g('customer').split(/\s+/)[0] || '')});
  try{ m.tot = getGrandTotal(); }catch(e){}
  return m;
 }
 function watchConfirm(){
  try{
   var mo = new MutationObserver(function(){
    var r = document.getElementById('bpCf'); if(!r) return;
    var vis = r.className.indexOf('hide') < 0;
    if(vis === cfOn) return; cfOn = vis; cs = '';
    if(!cfg || !cfg.on) return;
    if(vis){ var m = confirmState(); last = m; push(m); } else sendSoon();
   });
   mo.observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class']});
  }catch(e){ console.warn('[bp] schermo cliente: confirm', e); }
 }
 /* b38.499: رد الزبون بيبان فوق شاشة التأكيد عند الكاشير. مفيش حفظ لوحده: الكاشير هو اللي بيدوس */
 function LL(a, b){ return window.bpL ? bpL(a, b) : a; }
 var cs = '';
 function strip(){
  var r = document.getElementById('bpCf'), b = r && r.querySelector('.cf-bd'); if(!b) return; var e = b.querySelector('.cd-say'); if(!cs || !cfOn){ if(e) e.remove(); return; }
  if(!e){ e = document.createElement('div'); e.className = 'cd-say'; e.setAttribute('data-noar', '1'); b.insertBefore(e, b.firstChild); }
  var t = cs === 'ok' ? ['#1f6b43', '#fff', '✅ ' + LL('Il cliente ha confermato', 'الزبون راجع وأكّد')] : cs === 'fix' ? ['#c0261a', '#fff', '✋ ' + LL('Il cliente dice che c’è un errore: chiedigli cosa', 'الزبون بيقول فيه حاجة غلط: اسأله')] : ['#fff0b8', '#4a3300', '👀 ' + LL('Il cliente sta controllando sul suo schermo…', 'الزبون بيراجع على شاشته…')];
  e.style.cssText = 'margin:0 0 9px;padding:12px 15px;border-radius:16px;font-size:18px;font-weight:850;background:' + t[0] + ';color:' + t[1]; e.dir = LL('ltr', 'rtl'); e.textContent = t[2];
 }
 function custSaid(m){
  if(!m || !cfg || !cfg.on || !cfOn || cfg.ask === false || !/^(see|ok|fix)$/.test(m.a) || (last && m.ts && m.ts !== last.ts && m.a !== 'see')) return; if(m.a === 'see' && cs) return; cs = m.a; strip();
  if(m.a !== 'see'){ try{ navigator.vibrate && navigator.vibrate(m.a === 'ok' ? [20, 50, 20] : [120, 60, 120]); }catch(e){} try{ bpFlash(m.a === 'ok' ? '✅ ' + LL('Il cliente ha confermato', 'الزبون أكّد') : '✋ ' + LL('Il cliente vuole correggere', 'الزبون عايز يصلّح حاجة'), m.a === 'fix'); }catch(e){} }
 }
 function thanks(total){ if(!cfg || !cfg.on) return; var m = build('thanks', {tot: total}); last = m; push(m); }
 /* b38.522: رقم الصالة والـQR على شاشة الزبون */
 window.bpCdSala = function(n, u, tb){ if(!cfg || !cfg.on || !u) return; var m = build('thanks', {tot: 0, sala: {n: String(n), u: String(u), t: tb ? 1 : 0}}); last = m; push(m); };
 function hook(){
  try{ if(typeof bpCartAfter === 'function') bpCartAfter(function(){ sendSoon(); }); }catch(e){}
  try{
   var f = window.doSaveOrder;
   if(typeof f === 'function' && !f.__bpCd){
    var w = async function(){
     var before = 0; try{ before = (last && (last.st === 'cart' || last.st === 'confirm')) ? last.tot : 0; }catch(e){}
     var wasN = 0; try{ wasN = cart.size; }catch(e){}
     var r = await f.apply(this, arguments);
     try{ var nowN = cart.size; if(wasN && !nowN && r !== false) thanks(before); }catch(e){}
     return r;
    };
    w.__bpCd = true; window.doSaveOrder = w;
   }
  }catch(e){ console.warn('[bp] schermo cliente: hook', e); }
 }
 function url(){ var b = location.href.replace(/[#?].*$/, '').replace(/[^\/]*$/, ''); return b + 'display.html?c=' + encodeURIComponent(cfg.code); }
 /* ---- pannello impostazioni ---- */
 function card(){
  var grid = document.querySelector('#settingsTab .bp-set-grid'); if(!grid || document.getElementById('bpCdCard')) return;
  var d = document.createElement('div'); d.className = 'bp-set-card'; d.id = 'bpCdCard'; d.setAttribute('data-noar', '1'); d.style.borderTopColor = '#7c3aed'; d.style.gridColumn = '1 / -1';
  d.innerHTML = '<div class="bp-set-head"><span class="bp-set-ico" style="background:#f4f3ff;color:#7c3aed">🖥️</span><h3>Schermo cliente</h3></div>' +
   '<p class="bp-set-desc">Il cliente vede l\'ordine che stai componendo (voci, prezzi, totale) su un altro schermo: telefono, tablet o TV. Nessun dato del cliente viene salvato.</p>' +
   '<div data-top></div><div data-prev></div><div data-body style="display:flex;flex-direction:column;gap:8px"></div>';
  grid.insertBefore(d, grid.firstChild.nextSibling || null); paintTop(); paint(); preview();
 }
 function esc2(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
 function paintTop(){
  var d = document.getElementById('bpCdCard'); if(!d) return; var t = d.querySelector('[data-top]'); if(!t) return;
  t.innerHTML = '<label style="display:flex;gap:8px;align-items:center;font-weight:800;margin-bottom:8px"><input type="checkbox" data-k="on"' + (cfg.on ? ' checked' : '') + '> Attiva lo schermo cliente</label>' +
   '<div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="blue btn-sm" data-a="open">📺 Apri su questo dispositivo</button><button type="button" class="secondary btn-sm" data-a="copy">🔗 Copia link</button><button type="button" class="secondary btn-sm" data-a="share">📤 Invia link</button><button type="button" class="secondary btn-sm" data-a="new">🔄 Nuovo codice</button></div>' +
   '<div class="muted" style="font-size:12px;word-break:break-all;margin:6px 0">Codice: <b>' + esc2(cfg.code) + '</b> · apri il link sull\'altro dispositivo (una volta sola, poi resta collegato)</div>' +
   '<div style="font-weight:800;margin:8px 0 4px">🎭 Stili pronti (toccane uno, poi ritocca quello che vuoi)</div><div style="display:flex;gap:6px;flex-wrap:wrap">' + Object.keys(PRESETS).map(function(k){ return '<button type="button" class="secondary btn-sm" data-pre="' + k + '">' + PRESETS[k].l + '</button>'; }).join('') + '</div>';
 }
 function preview(){
  var d = document.getElementById('bpCdCard'); if(!d) return; var p = d.querySelector('[data-prev]'); if(!p) return;
  if(!cfg.on){ p.innerHTML = '<div class="muted" style="font-size:12px;margin:8px 0">Attiva lo schermo per vedere qui l\'anteprima dal vivo.</div>'; return; }
  var u = url();
  if(p.getAttribute('data-u') === u) return; p.setAttribute('data-u', u);
  p.innerHTML = '<div style="font-weight:800;margin:10px 0 4px">👁️ Anteprima dal vivo (si aggiorna mentre cambi)</div><iframe src="' + esc2(u) + '" style="width:100%;height:340px;border:2px solid #d0d5dd;border-radius:14px;background:#000" loading="lazy"></iframe>';
 }
 function fld(f){
  var k = f[0], t = f[1], l = f[2], v = cfg[k], lab = 'display:flex;flex-direction:column;gap:3px;font-weight:700;font-size:13px';
  if(t === 'check') return '<label style="display:flex;gap:8px;align-items:center;font-size:13px;font-weight:700"><input type="checkbox" data-k="' + k + '"' + (v ? ' checked' : '') + '> ' + l + '</label>';
  if(t === 'color') return '<label style="' + lab + ';min-width:120px;flex:1">' + l + '<input type="color" data-k="' + k + '" value="' + esc2(v) + '" style="height:38px;width:100%"></label>';
  if(t === 'range') return '<label style="' + lab + ';min-width:150px;flex:1">' + l + ' · <b class="cdv">' + v + (f[6] || '') + '</b><input type="range" data-k="' + k + '" data-u="' + (f[6] || '') + '" min="' + f[3] + '" max="' + f[4] + '" step="' + f[5] + '" value="' + v + '"></label>';
  if(t === 'select') return '<label style="' + lab + ';min-width:150px;flex:1">' + l + '<select data-k="' + k + '">' + f[3].map(function(o){ return '<option value="' + o[0] + '"' + (String(v) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
  if(t === 'area') return '<label style="' + lab + ';flex:1 1 100%">' + l + '<textarea data-k="' + k + '" rows="3">' + esc2(v) + '</textarea></label>';
  return '<label style="' + lab + ';flex:1 1 100%">' + l + '<input type="text" data-k="' + k + '" value="' + esc2(v) + '"></label>';
 }
 function paint(){
  var d = document.getElementById('bpCdCard'); if(!d) return; var b = d.querySelector('[data-body]'); if(!b) return;
  var open = {}; Array.from(b.querySelectorAll('details')).forEach(function(x){ open[x.getAttribute('data-s')] = x.open; });
  b.innerHTML = FIELDS.map(function(sec, i){
   return '<details data-s="' + i + '"' + (open[i] ? ' open' : '') + ' style="border:1px solid #e4e7ec;border-radius:12px;padding:8px 10px"><summary style="font-weight:900;cursor:pointer;font-size:14px">' + sec[0] + '</summary><div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px">' + sec[1].map(fld).join('') + '</div></details>';
  }).join('') + '<button type="button" class="secondary btn-sm" data-a="reset" style="align-self:flex-start;margin-top:4px">↩️ Ripristina lo stile Crema</button>';
 }
 function bind(){
  document.addEventListener('input', function(e){
   var t = e.target; if(!t.closest || !t.closest('#bpCdCard')) return; var k = t.getAttribute('data-k'); if(!k) return;
   var v = t.type === 'checkbox' ? t.checked : (t.type === 'range' ? Number(t.value) : t.value);
   cfg[k] = v; save();
   if(k === 'on'){ if(v){ ensureCh(); send(); } else ensureCh(); preview(); }
   else if(cfg.on) sendSoon();
   if(t.type === 'range'){ var lb = t.parentNode && t.parentNode.querySelector('.cdv'); if(lb) lb.textContent = v + (t.getAttribute('data-u') || ''); }
  });
  document.addEventListener('click', function(e){
   var pb = e.target.closest && e.target.closest('#bpCdCard [data-pre]');
   if(pb){ var pv = PRESETS[pb.getAttribute('data-pre')]; if(pv){ Object.keys(pv.v).forEach(function(k){ cfg[k] = pv.v[k]; }); save(); paint(); if(cfg.on) send(); if(typeof toast === 'function') toast('✓ Stile applicato'); } return; }
   var b = e.target.closest && e.target.closest('#bpCdCard [data-a]'); if(!b) return; var a = b.getAttribute('data-a'), u = url();
   if(a === 'open'){ if(!cfg.on){ cfg.on = true; save(); } ensureCh(); send(); try{ window.open(u, '_blank'); }catch(x){ location.href = u; } paintTop(); preview(); }
   else if(a === 'copy'){ try{ navigator.clipboard.writeText(u); if(typeof toast === 'function') toast('✓ Link copiato'); }catch(x){ prompt('Link:', u); } }
   else if(a === 'share'){ if(navigator.share){ navigator.share({title: 'Schermo cliente', url: u}).catch(function(){}); } else { try{ navigator.clipboard.writeText(u); if(typeof toast === 'function') toast('✓ Link copiato'); }catch(x){ prompt('Link:', u); } } }
   else if(a === 'new'){ if(!confirm('Nuovo codice: lo schermo già collegato smette di funzionare finché non apri il nuovo link. Continuare?')) return; cfg.code = rnd(); save(); ensureCh(); send(); paintTop(); preview(); }
   else if(a === 'reset'){ Object.keys(DEF).forEach(function(k){ if(k !== 'on' && k !== 'code') cfg[k] = DEF[k]; }); save(); paint(); if(cfg.on) send(); }
  });
 }
 function init(){
  load(); hook(); bind(); watchConfirm();
  var n = 0, iv = setInterval(function(){ n++; card(); var c = client(); if(cfg.on && c){ ensureCh(); if(!last) send(); } if(n > 40 && document.getElementById('bpCdCard')) clearInterval(iv); }, 1500);
  hb = setInterval(function(){ if(cfg.on) send(); }, 25000);
  document.addEventListener('visibilitychange', function(){ if(!document.hidden && cfg.on) send(); });
 }
 if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
 window.bpCustomerDisplay = {send: send, url: url, cfg: function(){ return cfg; }};
})();
