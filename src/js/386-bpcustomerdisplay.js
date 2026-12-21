/* ===== b38.369 · «Schermo cliente» (Customer Display): il cassiere compone l'ordine sul tablet e il cliente vede la stessa lista (voci, prezzi, totale) su un altro dispositivo (telefono, tablet, TV) aprendo display.html?c=CODICE.
   Trasmissione = Supabase Realtime BROADCAST (nessuna scrittura nel DB, nessun dato cliente: solo righe, prezzi e totale). Si appoggia a bpCartAfter e a doSaveOrder senza cambiarli.
   Impostazioni nel pannello ⚙️ (scheda «Schermo cliente»): colori, testi, grandezza, messaggio di ringraziamento, schermata a riposo. Salvate solo su questo dispositivo (localStorage bp_cd_cfg). ===== */
(function(){
 'use strict';
 var LS = 'bp_cd_cfg';
 var DEF = {font: 'poppins', on: false, code: '', title: '', accent: '#e8590c', theme: 'dark', scale: 100, logo: true, mods: true, unit: true, thanks: 'Grazie e buon appetito! 🍕', thanksSecs: 8, idle: 'Benvenuti!\nChiedi pure le nostre pizze del giorno', note: ''};
 var cfg = null, ch = null, chCode = '', last = null, tm = 0, hb = 0, prevLines = 0;
 function load(){ var c = {}; try{ c = JSON.parse(localStorage.getItem(LS) || '{}') || {}; }catch(e){} cfg = {}; Object.keys(DEF).forEach(function(k){ cfg[k] = (c[k] !== undefined && c[k] !== null) ? c[k] : DEF[k]; }); if(!cfg.code){ cfg.code = rnd(); save(); } return cfg; }
 function save(){ try{ localStorage.setItem(LS, JSON.stringify(cfg)); }catch(e){} }
 function rnd(){ var a = 'abcdefghjkmnpqrstuvwxyz23456789', s = '', i; try{ var u = new Uint8Array(8); crypto.getRandomValues(u); for(i = 0; i < 8; i++) s += a[u[i] % a.length]; }catch(e){ for(i = 0; i < 8; i++) s += a[Math.floor(Math.random() * a.length)]; } return s; }
 function client(){ try{ return (typeof sb !== 'undefined' && sb) ? sb : null; }catch(e){ return null; } }
 function pubCfg(){ return {font: cfg.font, title: cfg.title, accent: cfg.accent, theme: cfg.theme, scale: Number(cfg.scale) || 100, logo: !!cfg.logo, mods: !!cfg.mods, unit: !!cfg.unit, thanks: cfg.thanks, thanksSecs: Number(cfg.thanksSecs) || 8, idle: cfg.idle, note: cfg.note}; }
 function ensureCh(){
  if(!cfg.on){ if(ch){ try{ ch.unsubscribe(); }catch(e){} ch = null; chCode = ''; } return null; }
  var c = client(); if(!c || typeof c.channel !== 'function') return null;
  if(ch && chCode === cfg.code) return ch;
  if(ch){ try{ ch.unsubscribe(); }catch(e){} ch = null; }
  try{
   chCode = cfg.code;
   ch = c.channel('bp-cd-' + chCode, {config: {broadcast: {self: false}}});
   ch.on('broadcast', {event: 'hello'}, function(){ if(last) push(last); else send(); });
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
  var m = (cfOn && n) ? confirmState() : build(n ? 'cart' : 'idle'); last = m; prevLines = n; push(m);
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
    if(vis === cfOn) return; cfOn = vis;
    if(!cfg || !cfg.on) return;
    if(vis){ var m = confirmState(); last = m; push(m); } else sendSoon();
   });
   mo.observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class']});
  }catch(e){ console.warn('[bp] schermo cliente: confirm', e); }
 }
 function thanks(total){ if(!cfg || !cfg.on) return; var m = build('thanks', {tot: total}); last = m; push(m); }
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
  var d = document.createElement('div'); d.className = 'bp-set-card'; d.id = 'bpCdCard'; d.setAttribute('data-noar', '1'); d.style.borderTopColor = '#7c3aed';
  d.innerHTML = '<div class="bp-set-head"><span class="bp-set-ico" style="background:#f4f3ff;color:#7c3aed">🖥️</span><h3>Schermo cliente</h3></div>' +
   '<p class="bp-set-desc">Il cliente vede l\'ordine che stai componendo (voci, prezzi, totale) su un altro schermo: telefono, tablet o TV. Nessun dato del cliente viene salvato.</p>' +
   '<div data-body style="display:flex;flex-direction:column;gap:9px"></div>';
  grid.insertBefore(d, grid.firstChild.nextSibling || null); paint();
 }
 function row(l, inner){ return '<label style="display:flex;flex-direction:column;gap:3px;font-weight:700;font-size:13px">' + l + inner + '</label>'; }
 function paint(){
  var d = document.getElementById('bpCdCard'); if(!d) return; var b = d.querySelector('[data-body]'); if(!b) return;
  var esc2 = function(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); };
  b.innerHTML =
   '<label style="display:flex;gap:8px;align-items:center;font-weight:800"><input type="checkbox" data-k="on"' + (cfg.on ? ' checked' : '') + '> Attiva lo schermo cliente</label>' +
   '<div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="blue btn-sm" data-a="open">📺 Apri su questo dispositivo</button><button type="button" class="secondary btn-sm" data-a="copy">🔗 Copia link</button><button type="button" class="secondary btn-sm" data-a="share">📤 Invia link</button><button type="button" class="secondary btn-sm" data-a="new">🔄 Nuovo codice</button></div>' +
   '<div class="muted" style="font-size:12px;word-break:break-all">Codice: <b>' + esc2(cfg.code) + '</b> · apri il link sull\'altro dispositivo (una volta sola, poi resta collegato)</div>' +
   row('Titolo in alto (vuoto = nome del locale)', '<input type="text" data-k="title" value="' + esc2(cfg.title) + '" placeholder="es. Buona Pizza">') +
   '<div style="display:flex;gap:10px;flex-wrap:wrap">' + row('Colore', '<input type="color" data-k="accent" value="' + esc2(cfg.accent) + '" style="height:38px;width:70px">') + row('Tema', '<select data-k="theme"><option value="dark"' + (cfg.theme === 'dark' ? ' selected' : '') + '>Scuro</option><option value="light"' + (cfg.theme === 'light' ? ' selected' : '') + '>Chiaro</option></select>') + row('Grandezza testo ' + cfg.scale + '%', '<input type="range" data-k="scale" min="80" max="160" step="5" value="' + cfg.scale + '">') + '</div>' +
   '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-k="logo"' + (cfg.logo ? ' checked' : '') + '> Mostra il logo</label>' +
   '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-k="mods"' + (cfg.mods ? ' checked' : '') + '> Mostra modifiche e gusti (senza, extra, metà)</label>' +
   '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-k="unit"' + (cfg.unit ? ' checked' : '') + '> Mostra anche il prezzo di ogni pezzo</label>' +
   row('Carattere (font)', '<select data-k="font"><option value="poppins"' + (cfg.font === 'poppins' ? ' selected' : '') + '>Poppins (moderno, grande)</option><option value="nunito"' + (cfg.font === 'nunito' ? ' selected' : '') + '>Nunito (morbido)</option><option value="playfair"' + (cfg.font === 'playfair' ? ' selected' : '') + '>Playfair (elegante)</option><option value="system"' + (cfg.font === 'system' ? ' selected' : '') + '>Di sistema</option></select>') +
   row('Messaggio di ringraziamento', '<input type="text" data-k="thanks" value="' + esc2(cfg.thanks) + '">') +
   row('Durata del ringraziamento (secondi) ' + cfg.thanksSecs, '<input type="range" data-k="thanksSecs" min="3" max="30" step="1" value="' + cfg.thanksSecs + '">') +
   row('Schermata a riposo (una riga = una frase che ruota)', '<textarea data-k="idle" rows="3">' + esc2(cfg.idle) + '</textarea>') +
   row('Nota fissa in basso (es. «Pagamento con carta accettato»)', '<input type="text" data-k="note" value="' + esc2(cfg.note) + '">');
 }
 function bind(){
  document.addEventListener('input', function(e){
   var t = e.target; if(!t.closest || !t.closest('#bpCdCard')) return; var k = t.getAttribute('data-k'); if(!k) return;
   var v = t.type === 'checkbox' ? t.checked : (t.type === 'range' ? Number(t.value) : t.value);
   cfg[k] = v; save();
   if(k === 'on'){ if(v){ ensureCh(); send(); } else ensureCh(); }
   else if(cfg.on) sendSoon();
   if(t.type === 'range'){ var lab = t.parentNode && t.parentNode.firstChild; if(lab && lab.nodeType === 3) lab.nodeValue = lab.nodeValue.replace(/\d+(%?)\s*$/, v + '$1'); }
  });
  document.addEventListener('click', function(e){
   var b = e.target.closest && e.target.closest('#bpCdCard [data-a]'); if(!b) return; var a = b.getAttribute('data-a'), u = url();
   if(a === 'open'){ if(!cfg.on){ cfg.on = true; save(); } ensureCh(); send(); try{ window.open(u, '_blank'); }catch(x){ location.href = u; } paint(); }
   else if(a === 'copy'){ try{ navigator.clipboard.writeText(u); if(typeof toast === 'function') toast('✓ Link copiato'); }catch(x){ prompt('Link:', u); } }
   else if(a === 'share'){ if(navigator.share){ navigator.share({title: 'Schermo cliente', url: u}).catch(function(){}); } else { try{ navigator.clipboard.writeText(u); if(typeof toast === 'function') toast('✓ Link copiato'); }catch(x){ prompt('Link:', u); } } }
   else if(a === 'new'){ if(!confirm('Nuovo codice: lo schermo già collegato smette di funzionare finché non apri il nuovo link. Continuare?')) return; cfg.code = rnd(); save(); ensureCh(); send(); paint(); }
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
