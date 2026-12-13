/* b38.177: ogni dispositivo del personale manda un battito al minuto; il responsabile vede chi e' collegato.
 * Chi cucina vede solo la sua schermata: Cucina, oppure Pizzaiolo. */
(function(){
 if(window.__bpDevices) return; window.__bpDevices = 1;
 var KEY = 'bp_device_id', last = 0, timer = null;
 function $(i){ return document.getElementById(i); }
 function role(){ return (document.body && document.body.getAttribute('data-role')) || ''; }
 function appOn(){ var a = $('app'); return !!(a && !a.classList.contains('hidden')); }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
 var mem = null;
 function id(){
  try{ mem = mem || localStorage.getItem(KEY); }catch(e){}
  if(!mem){ mem = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
   try{ localStorage.setItem(KEY, mem); }catch(e){} }
  return mem;
 }
 function info(){
  var u = navigator.userAgent || '', touch = (navigator.maxTouchPoints || 0) > 1, small = Math.min(screen.width, screen.height) < 600;
  var os = /iPhone/.test(u) ? 'iPhone' : (/iPad/.test(u) || (/Macintosh/.test(u) && touch)) ? 'iPad' : /Android/.test(u) || (/Linux/.test(u) && touch) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Macintosh/.test(u) ? 'Mac' : 'Altro';
  var type = os === 'iPhone' ? 'Telefono' : os === 'iPad' ? 'Tablet' : os === 'Android' ? (small ? 'Telefono' : 'Tablet') : 'Computer';
  var br = /SamsungBrowser/.test(u) ? 'Samsung' : /Edg/.test(u) ? 'Edge' : /OPR/.test(u) ? 'Opera' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /Chrome|CriOS/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : 'Altro';
  return {type: type, os: os, browser: br};
 }
 function screenName(){
  if($('bpPZ')) return 'Pizzaiolo';
  var b = document.querySelector('.tabs [data-tab].active'), t = b ? b.getAttribute('data-tab') : '';
  return ({'new':'Cassa · nuovo ordine', orders:'Ordini', kitchen:'Cucina', plan:'Piano', menu:'Menu', all:'Storico', turni:'Consegne', cassa:'Cassa e incassi', credit:'Da pagare', drivers:'Autisti', calls:'Chiamate', purchases:'Acquisti', inventory:'Scorte', loyalty:'Clienti', analytics:'Report', settings:'Impostazioni'})[t] || t;
 }
 function ping(){
  if(document.hidden || !navigator.onLine || !appOn() || typeof sb === 'undefined' || !sb) return;
  last = Date.now();
  var i = info();
  sb.rpc('bp_device_ping', {p_id: id(), p_type: i.type, p_os: i.os, p_browser: i.browser, p_screen: screenName(), p_build: window.BP_BUILD || ''})
   .then(function(r){ if(r.error) console.warn('[dev]', r.error.message); }, function(){});
 }
 setInterval(function(){ if(Date.now() - last >= 60000) ping(); mount(); }, 5000);
 document.addEventListener('visibilitychange', function(){ if(!document.hidden && Date.now() - last > 20000) ping(); });

 /* ---------- cucina e pizzaiolo: una sola schermata ---------- */
 function solo(k){ return document.documentElement.classList.contains(k || 'bp-solo'); }
 var pzWrapped = false, outWrapped = false;
 function guardSolo(){
  if(!pzWrapped && typeof window.bpOpenPizzaioloScreen === 'function'){
   pzWrapped = true; var o = window.bpOpenPizzaioloScreen;
   window.bpOpenPizzaioloScreen = function(){ if(!solo('bp-solo-k')) return o.apply(this, arguments); };
  }
  if(!outWrapped && typeof window.doLogout === 'function'){ /* uscendo tolgo il blocco, cosi' la schermata non si riapre sopra il login */
   outWrapped = true; var l = window.doLogout;
   window.doLogout = function(){ window.BP_EMAIL = ''; document.documentElement.classList.remove('bp-solo', 'bp-solo-k', 'bp-solo-pz'); return l.apply(this, arguments); };
  }
  if(solo('bp-solo-pz') && appOn() && !$('bpPZ') && typeof window.bpOpenPizzaioloScreen === 'function') window.bpOpenPizzaioloScreen();
 }
 setInterval(function(){ try{ guardSolo(); }catch(e){ console.warn('[dev]', e); } }, 1000);
 if(typeof bpAddTabLayer === 'function') bpAddTabLayer(5, function(name, next){ return next(solo() ? 'kitchen' : name); });
 else console.error('[bp] bpAddTabLayer mancante: blocco schede cucina non attivo');
 var st = document.createElement('style');
 st.textContent = 'html.bp-solo #bpNav,html.bp-solo #bpMore,html.bp-solo .tabs [data-tab]:not([data-tab="kitchen"]),html.bp-solo #app .topline button.pz-open,html.bp-solo #app .topline button.ov-open2,html.bp-solo-pz #bpPZ .pz-head button.pz-x{display:none!important}' +
  /* in alto restano solo Aggiorna e Cambia utente */
  'html.bp-solo #userBar>button:not(#bpSyncBtn):not(#bpLangBtn):not([onclick*="doLogout"]){display:none!important}' +
  '#bpDevModal{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:12px}' +
  '#bpDevModal .in{background:#fff;color:#101828;border-radius:16px;width:100%;max-width:560px;max-height:88vh;overflow:auto;padding:14px}' +
  '#bpDevModal .d{border:1px solid #d0d5dd;border-radius:12px;padding:10px;margin-top:8px}' +
  '#bpDevModal .d.off{opacity:.55}#bpDevModal small{display:block;color:#475467;margin-top:3px}' +
  '#bpDevModal .h{display:flex;justify-content:space-between;align-items:center;gap:8px}' +
  '#bpDevModal button{min-height:40px;border-radius:10px;border:1px solid #d0d5dd;background:#f2f4f7;color:#101828;font-weight:800;padding:0 12px}';
 document.head.appendChild(st);

 /* ---------- schermata del responsabile ---------- */
 var rows = [], poll = null;
 function ago(t){ var m = Math.max(0, Math.round((Date.now() - new Date(t).getTime()) / 60000)); return m < 60 ? m + ' min' : m < 1440 ? Math.round(m / 60) + ' h' : Math.round(m / 1440) + ' g'; }
 function hm(t){ return new Date(t).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}); }
 function paint(err){
  var b = $('bpDevList'); if(!b) return;
  if(err){ b.innerHTML = '<p>⚠️ Elenco non disponibile (rete?) · مش قادر أجيب القايمة</p>'; return; }
  var on = rows.filter(function(r){ return r.online; }).length;
  b.innerHTML = '<p><b>🟢 ' + on + ' collegati ora · متوصل دلوقتي</b></p>' + rows.map(function(r){
   var me = r.device_id === id();
   return '<div class="d' + (r.online ? '' : ' off') + '"><div class="h"><b>' + (r.online ? '🟢 ' : '⚪ ') + esc(r.name || (r.email.split('@')[0] + ' · ' + r.dev_type)) + (me ? ' (questo · الجهاز ده)' : '') + '</b><button type="button" data-ren="' + esc(r.device_id) + '">✏️</button></div>' +
    '<small>' + esc(r.dev_type) + ' · ' + esc(r.os) + ' · ' + esc(r.browser) + '</small>' +
    '<small>👤 ' + esc(r.email) + ' · ' + esc(r.role || '?') + '</small>' +
    '<small>' + (r.online ? '📍 ' + esc(r.screen) + ' · dalle ' + hm(r.since) : 'visto ' + ago(r.last_seen) + ' fa · آخر ظهور') + '</small></div>';
  }).join('');
 }
 function load(){
  if(document.hidden || typeof sb === 'undefined' || !sb) return;
  sb.rpc('bp_devices_list').then(function(r){ if(r.error) return paint(true); rows = r.data || []; paint(); }, function(){ paint(true); });
 }
 function close(){ clearInterval(poll); var m = $('bpDevModal'); if(m) m.remove(); }
 function open(){
  if(role() !== 'manager') return;
  close(); ping();
  var m = document.createElement('div'); m.id = 'bpDevModal'; m.setAttribute('data-noar', '1');
  m.innerHTML = '<div class="in"><div class="h"><b>📶 Dispositivi collegati · الأجهزة المتوصلة</b><button type="button" data-x="1">✖</button></div><div id="bpDevList"><p>…</p></div></div>';
  m.addEventListener('click', function(e){
   if(e.target === m || e.target.closest('[data-x]')) return close();
   var b = e.target.closest('[data-ren]'); if(!b) return;
   var d = b.getAttribute('data-ren'), cur = rows.filter(function(r){ return r.device_id === d; })[0];
   var n = prompt('Nome del dispositivo · اسم الجهاز', (cur && cur.name) || '');
   if(n === null) return;
   sb.rpc('bp_device_rename', {p_id: d, p_name: n}).then(function(r){ if(r.error) alert('Non salvato · لم يتم الحفظ'); load(); });
  });
  document.body.appendChild(m);
  setTimeout(load, 600); poll = setInterval(load, 20000);
 }
 function mount(){
  var g = document.querySelector('#settingsTab .bp-set-grid');
  var c = $('bpDevCard');
  if(!g || c){ if(c) c.style.display = role() === 'manager' ? '' : 'none'; return; }
  if(role() !== 'manager') return;
  c = document.createElement('div'); c.id = 'bpDevCard'; c.className = 'bp-set-card'; c.setAttribute('data-noar', '1'); c.style.borderTopColor = '#1570ef';
  c.innerHTML = '<div class="bp-set-head"><span class="bp-set-ico" style="background:#eff8ff;color:#175cd3">📶</span><h3>Dispositivi collegati</h3></div><p class="bp-set-desc">الأجهزة المتوصلة: الاسم والنوع والحساب.</p><button type="button" class="blue">Apri · افتح</button>';
  c.querySelector('button').onclick = open;
  g.insertBefore(c, g.firstChild);
 }
})();
