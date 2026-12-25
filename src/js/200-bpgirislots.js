
/* ===== Giri per autista v1 — più giri in parallelo, ognuno assegnato a un autista (giro_slots.sql) =====
   - Il responsabile/cassiere ha N "slot" (default 2). Ogni slot = un giro + un autista (account driver).
   - Ogni ordine sta in UN solo giro. Il giro attivo è quello che il builder esistente (selectedRouteOrderIds) mostra e modifica,
     quindi Ottimizza / Maps / WhatsApp / Completa continuano a funzionare sul giro attivo.
   - Salvataggio condiviso: orders.route_driver = email dell'autista, orders.route_pos = posizione nel giro.
   - Configurazione degli slot (nomi + autista collegato): localStorage + bp36_data (chiave 'giri_cfg'), se i permessi lo consentono. */
(function(){
 'use strict'; if(window.__bpGiri) return; window.__bpGiri = 1;
 var CK = 'bp_giri_cfg', AK = 'bp_giri_active', RK = 'bp_giri_routes', KEY = 'giri_cfg', MAXS = 6;
 var COLORS = [['#1570ef', '#eff8ff'], ['#dc6803', '#fffaeb'], ['#079455', '#ecfdf3'], ['#7a5af8', '#f4f3ff'], ['#d92d20', '#fef3f2'], ['#0e9384', '#f0fdf9']];
 var SQL_POS = 'alter table orders add column if not exists route_pos integer;';
 var slots = [{id: 'g1', name: '', email: ''}, {id: 'g2', name: '', email: ''}];
 var active = 'g1', routes = {}, locks = {}, savedMap = {}, drivers = null;
 var pending = false, saving = false, saveT = null, holdUntil = 0, lastDb = null, noPos = false, status = '', statusT = null, panelOpen = false, remoteDone = false, remoteWarned = false;

 function jget(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; }catch(e){ return d; } }
 function jset(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
 function lc(s){ return String(s || '').trim().toLowerCase(); }
 function client(){ try{ return (typeof sb !== 'undefined') ? sb : null; }catch(e){ return null; } }
 function role(){ return (document.body && document.body.getAttribute('data-role')) || ''; }
 function isStaff(){ var r = role(); return r === 'manager' || r === 'cashier'; }
 function loaded(){ try{ return !!firstOrdersLoadDone && Array.isArray(orders); }catch(e){ return false; } }
 function isClosed(o){ var s = ''; try{ s = normStatus(o.status); }catch(e){ s = o.status; } return s === 'Completato' || s === 'Annullato'; }
 function col(i){ return COLORS[((i % COLORS.length) + COLORS.length) % COLORS.length]; }
 function slotIdx(id){ for(var i = 0; i < slots.length; i++) if(slots[i].id === id) return i; return -1; }
 function act(){ var i = slotIdx(active); return slots[i < 0 ? 0 : i]; }
 function actIdx(){ var i = slotIdx(active); return i < 0 ? 0 : i; }
 function sname(s){ var i = slotIdx(s.id); return s.name ? s.name : ('Autista ' + (i + 1) + ' · سواق ' + (i + 1)); }
 function giroOf(id){ for(var i = 0; i < slots.length; i++){ var r = routes[slots[i].id]; if(r && r.indexOf(id) >= 0) return slots[i]; } return null; }
 function ids(a){ return (a || []).join(','); }
 function selNow(){ try{ return selectedRouteOrderIds.slice(); }catch(e){ return []; } }
 function setSel(a){ try{ selectedRouteOrderIds = a.slice(); }catch(e){} }
 function ctl(){ return window.__bpGiroCtl || null; }

 /* ---------- configurazione ---------- */
 function loadCfg(){
  var c = jget(CK, null);
  if(c && Array.isArray(c.slots) && c.slots.length){ slots = c.slots.map(function(s, i){ return {id: String(s.id || ('g' + (i + 1))), name: String(s.name || ''), email: lc(s.email)}; }); }
  var a = '';
  try{ a = localStorage.getItem(AK) || ''; }catch(e){}
  active = slotIdx(a) >= 0 ? a : slots[0].id;
  var r = jget(RK, {}); slots.forEach(function(s){ routes[s.id] = Array.isArray(r[s.id]) ? r[s.id].slice() : []; });
 }
 function persistLocal(){
  jset(CK, {slots: slots});
  try{ localStorage.setItem(AK, active); }catch(e){}
  var r = {}; slots.forEach(function(s){ if(!s.email) r[s.id] = routes[s.id] || []; }); jset(RK, r); /* solo i giri non collegati (gli altri vivono nel database) */
 }
 var cfgT = null;
 function pushCfg(){
  persistLocal(); clearTimeout(cfgT);
  cfgT = setTimeout(function(){
   var c = client(); if(!c || !isStaff()) return;
   try{
    Promise.resolve(c.from('bp36_data').upsert({key: KEY, data: {slots: slots}, updated_at: new Date().toISOString()})).then(function(r){
     if(r && r.error && !remoteWarned){ remoteWarned = true; console.warn('[giri] config non condivisa (solo questo dispositivo):', r.error.message); }
    });
   }catch(e){}
  }, 600);
 }
 function pullCfg(){
  var c = client(); if(!c || !isStaff()) return Promise.resolve();
  return Promise.resolve(c.from('bp36_data').select('data').eq('key', KEY).maybeSingle()).then(function(r){
   var d = r && !r.error && r.data && r.data.data;
   if(d && Array.isArray(d.slots) && d.slots.length){
    var ns = d.slots.slice(0, MAXS).map(function(s, i){ return {id: String(s.id || ('g' + (i + 1))), name: String(s.name || ''), email: lc(s.email)}; });
    if(JSON.stringify(ns) !== JSON.stringify(slots)){
     slots = ns; ns.forEach(function(s){ if(!routes[s.id]) routes[s.id] = []; });
     if(slotIdx(active) < 0) active = slots[0].id;
     lastDb = null; persistLocal(); paint(true);
    }
   } else if(slots.some(function(s){ return s.email; })) pushCfg();
  }).catch(function(){});
 }
 function loadDrivers(){
  var c = client(); if(!c) return Promise.resolve();
  return Promise.resolve(c.from('staff_profiles').select('email,role')).then(function(r){
   if(r && !r.error && Array.isArray(r.data)) drivers = r.data.filter(function(x){ return x.role === 'driver' && x.email; }).map(function(x){ return lc(x.email); }).sort();
  }).catch(function(){});
 }

 /* ---------- stato giri <-> ordini ---------- */
 function dbSig(){
  var s = [];
  orders.forEach(function(o){ if(o.route_driver && !isClosed(o)) s.push(o.id + ':' + lc(o.route_driver) + ':' + (o.route_pos == null ? '' : o.route_pos)); });
  return s.sort().join(',') + '#' + slots.map(function(x){ return x.id + '=' + x.email; }).join(',');
 }
 function byEmail(){ var m = {}; slots.forEach(function(s){ if(s.email) m[s.email] = s; }); return m; }
 function rebuild(){
  var be = byEmail(), fresh = {}, byId = {};
  orders.forEach(function(o){ byId[o.id] = o; });
  slots.forEach(function(s){ if(s.email) fresh[s.id] = []; });
  savedMap = {};
  orders.forEach(function(o){
   if(isClosed(o) || !o.route_driver) return;
   var s = be[lc(o.route_driver)]; if(!s) return;
   savedMap[o.id] = lc(o.route_driver);
   if(o.address) fresh[s.id].push(o);
  });
  slots.forEach(function(s){
   if(s.email){
    var list = fresh[s.id].sort(function(a, b){
     var pa = a.route_pos == null ? 1e9 : +a.route_pos, pb = b.route_pos == null ? 1e9 : +b.route_pos;
     if(pa !== pb) return pa - pb; return new Date(a.created_at || 0) - new Date(b.created_at || 0);
    }).map(function(o){ return o.id; });
    if(noPos){ var old = (routes[s.id] || []).filter(function(id){ return list.indexOf(id) >= 0; }); list = old.concat(list.filter(function(id){ return old.indexOf(id) < 0; })); }
    routes[s.id] = list;
   } else {
    routes[s.id] = (routes[s.id] || []).filter(function(id){ var o = byId[id]; return o && !isClosed(o) && o.address; });
   }
  });
  /* un ordine in un solo giro */
  var seen = {};
  slots.forEach(function(s){ routes[s.id] = (routes[s.id] || []).filter(function(id){ if(seen[id]) return false; seen[id] = 1; return true; }); });
  setSel(routes[active] || []);
  var c = ctl(); if(c){ c.sync(); }
  persistLocal();
 }
 function pullSel(){
  var cur = selNow(), prev = routes[active] || [];
  if(ids(cur) === ids(prev)) return false;
  routes[active] = cur;
  slots.forEach(function(s){ if(s.id !== active && routes[s.id]) routes[s.id] = routes[s.id].filter(function(id){ return cur.indexOf(id) < 0; }); });
  persistLocal(); markDirty(); return true;
 }
 function markDirty(){
  var linked = slots.some(function(s){ return s.email; }); if(!linked) return;
  pending = true; clearTimeout(saveT); saveT = setTimeout(save, 900);
 }
 /* b38.13: una lingua sola (il pannello è data-noar: il testo arriva già nella lingua scelta) */
 function L(it, ar){ try{ return (window.BPAR && BPAR.isOn && BPAR.isOn()) ? ar : it; }catch(e){ return it; } }
 function say(kind, it, ar){ status = kind ? (kind + '|' + L(it, ar)) : ''; clearTimeout(statusT); if(kind === 'ok') statusT = setTimeout(function(){ status = ''; paint(true); }, 3500); paint(true); }
 function colMissing(e){ var m = String(e && (e.message || e.details || e.code) || ''); return /route_pos|PGRST204|42703/i.test(m); }

 async function save(){
  if(saving){ saveT = setTimeout(save, 700); return; }
  var c = client(); if(!c){ pending = false; return; }
  saving = true;
  try{
   var desired = {};
   slots.forEach(function(s){ if(!s.email) return; (routes[s.id] || []).forEach(function(id, i){ desired[id] = {drv: s.email, pos: i + 1}; }); });
   var ups = [], rel = {}, byId = {};
   orders.forEach(function(o){ byId[o.id] = o; });
   Object.keys(desired).forEach(function(k){
    var id = isNaN(+k) ? k : +k, d = desired[k], o = byId[id]; if(!o || isClosed(o)) return;
    if(lc(o.route_driver) !== d.drv || (!noPos && (o.route_pos == null ? null : +o.route_pos) !== d.pos)) ups.push({id: id, drv: d.drv, pos: d.pos});
   });
   Object.keys(savedMap).forEach(function(k){
    var id = isNaN(+k) ? k : +k; if(desired[k]) return;
    var o = byId[id]; if(!o || isClosed(o)){ delete savedMap[k]; return; }
    if(lc(o.route_driver) !== savedMap[k]){ delete savedMap[k]; return; } /* nel frattempo assegnato a qualcun altro: non toccare */
    (rel[savedMap[k]] = rel[savedMap[k]] || []).push(id);
   });
   var errs = [];
   for(var i = 0; i < ups.length; i++){
    var u = ups[i], row = {route_driver: u.drv}; if(!noPos) row.route_pos = u.pos;
    var r = await c.from('orders').update(row).eq('id', u.id);
    if(r && r.error && !noPos && colMissing(r.error)){ noPos = true; r = await c.from('orders').update({route_driver: u.drv}).eq('id', u.id); }
    if(r && r.error) errs.push(r.error); else savedMap[u.id] = u.drv;
   }
   var emails = Object.keys(rel);
   for(var j = 0; j < emails.length; j++){
    var em = emails[j], row2 = {route_driver: null}; if(!noPos) row2.route_pos = null;
    var r2 = await c.from('orders').update(row2).in('id', rel[em]).eq('route_driver', em);
    if(r2 && r2.error && !noPos && colMissing(r2.error)){ noPos = true; r2 = await c.from('orders').update({route_driver: null}).in('id', rel[em]).eq('route_driver', em); }
    if(r2 && r2.error) errs.push(r2.error); else rel[em].forEach(function(id){ delete savedMap[id]; });
   }
   if(errs.length){ console.warn('[giri] salvataggio', errs[0]); say('warn', 'Non salvato, riprovo…', 'لم يُحفظ، ستُعاد المحاولة…'); pending = true; saving = false; clearTimeout(saveT); saveT = setTimeout(save, 6000); return; }
   try{ await loadOrders(); }catch(e){}
   holdUntil = Date.now() + 1200; lastDb = null; pending = false;
   if(noPos) say('warn', 'Salvato, ma l\u2019ordine delle tappe non è condiviso: esegui giro_slots.sql', 'تم الحفظ، لكن ترتيب المحطات غير مشترك: نفّذ giro_slots.sql');
   else if(ups.length || emails.length) say('ok', '✓ Giro salvato per gli autisti', '✓ حُفظت الجولة للسائقين');
  }catch(e){
   console.warn('[giri] salvataggio', e); say('warn', 'Non salvato, riprovo…', 'لم يُحفظ، ستُعاد المحاولة…'); pending = true; clearTimeout(saveT); saveT = setTimeout(save, 6000);
  }finally{ saving = false; }
 }

 function tickState(){
  if(!loaded()) return;
  if(!remoteDone){ remoteDone = true; pullCfg(); loadDrivers(); }
  pullSel();
  if(!pending && !saving && Date.now() > holdUntil){
   var sg = dbSig();
   if(sg !== lastDb){ lastDb = sg; rebuild(); }
  }
 }

 /* ---------- cambio giro attivo ---------- */
 function switchTo(id){
  if(id === active || slotIdx(id) < 0) return;
  pullSel();
  var c = ctl(); if(c) locks[active] = c.getLock();
  active = id; persistLocal();
  setSel(routes[id] || []);
  if(c){ c.setLock(!!locks[id] && (routes[id] || []).length > 1); c.sync(); }
  var i = document.getElementById('bpRouteInfo'); if(i) i.style.display = 'none';
  try{ renderOrders(); }catch(e){}
 }

 /* ---------- interfaccia ---------- */
 function css(){
  if(document.getElementById('bpGiriCss')) return;
  var s = document.createElement('style'); s.id = 'bpGiriCss';
  s.textContent = 'body:not([data-role="manager"]):not([data-role="cashier"]) #bpGiriBar{display:none!important}'
   + '#bpGiriBar{margin:0 0 10px;padding:10px;border:1px solid #d0d5dd;border-radius:14px;background:#fff;color:#101828}'
   + '#bpGiriBar .gi-row{display:flex;gap:8px;overflow-x:auto;padding-bottom:2px;-webkit-overflow-scrolling:touch}'
   + '#bpGiriBar .gi-tab{flex:0 0 auto;min-width:118px;text-align:start;padding:8px 12px;border-radius:12px;border:2px solid var(--c);background:var(--bg);color:var(--c);font-weight:800;font-size:14px;line-height:1.25;cursor:pointer;position:relative}'
   + '#bpGiriBar .gi-tab small{display:block;font-weight:600;font-size:12px;opacity:.85;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
   + '#bpGiriBar .gi-tab .gi-n{position:absolute;top:-8px;inset-inline-end:-6px;min-width:22px;height:22px;border-radius:11px;background:var(--c);color:#fff;font-size:12px;display:flex;align-items:center;justify-content:center;padding:0 5px}'
   + '#bpGiriBar .gi-tab.on{background:var(--c);color:#fff;box-shadow:0 3px 10px #0003}'
   + '#bpGiriBar .gi-tab.on .gi-n{background:#fff;color:var(--c)}'
   + '#bpGiriBar .gi-gear{flex:0 0 auto;width:44px;border-radius:12px;border:1px solid #d0d5dd;background:#f9fafb;font-size:18px;cursor:pointer}'
   + '#bpGiriBar .gi-note{margin-top:8px;font-size:13px;padding:6px 10px;border-radius:10px}'
   + '#bpGiriBar .gi-warn{background:#fffaeb;color:#b54708}#bpGiriBar .gi-ok{background:#ecfdf3;color:#067647}'
   + '#bpGiriBar .gi-panel{margin-top:10px;padding:10px;border:1px dashed #98a2b3;border-radius:12px;background:#f9fafb}'
   + '#bpGiriBar .gi-srow{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:8px}'
   + '#bpGiriBar .gi-srow b{min-width:58px}'
   + '#bpGiriBar .gi-srow input,#bpGiriBar .gi-srow select{flex:1 1 130px;min-width:0;height:40px;padding:4px 8px;border:1px solid #d0d5dd;border-radius:8px;font-size:15px;background:#fff;color:#101828}'
   + '#bpGiriBar .gi-srow button,#bpGiriBar .gi-actions button{height:40px;padding:0 12px;border-radius:10px;border:1px solid #d0d5dd;background:#fff;font-weight:700;cursor:pointer}'
   + '#bpGiriBar .gi-actions{display:flex;gap:8px;flex-wrap:wrap}'
   + '.gi-chip{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;font-weight:900;cursor:pointer}'
   + '.gi-chip small{display:block;font-size:10px;font-weight:800;margin-top:1px}';
  var sl = ['html body .order-right', 'html body #openOrders .order-right', 'html body #allOrders .order-right'].map(function(p){ return p + ' .bpi.gi-chip'; });
  s.textContent += sl.join(',') + '{flex:0 0 auto!important;width:clamp(38px,11vw,46px)!important;height:clamp(38px,11vw,46px)!important;min-height:0!important;padding:0!important;margin:0!important;border-radius:14px!important;font-size:clamp(14px,4.2vw,16px)!important;background:var(--bg)!important;color:var(--c)!important;border:2px solid var(--c)!important}'
   + sl.map(function(x){ return x + '.on'; }).join(',') + '{background:var(--c)!important;color:#fff!important;box-shadow:0 2px 6px #0003}';
  document.head.appendChild(s);
 }
 function bar(){
  var b = document.getElementById('bpGiriBar'); if(b) return b;
  var box = document.getElementById('routeBuilderBox'); if(!box || !box.parentNode) return null;
  b = document.createElement('div'); b.id = 'bpGiriBar'; b.setAttribute('data-noar', '1'); box.parentNode.insertBefore(b, box);
  b.addEventListener('click', onClick); b.addEventListener('change', onChange);
  return b;
 }
 var lastHtml = '', closeT = 0;
 function paint(force){
  if(!isStaff()) return;
  css(); var b = bar(); if(!b) return;
  var h = '<div class="gi-row">';
  slots.forEach(function(s, i){
   var c = col(i), n = (routes[s.id] || []).length, on = s.id === active;
   h += '<button type="button" class="gi-tab' + (on ? ' on' : '') + '" data-s="' + esc(s.id) + '" style="--c:' + c[0] + ';--bg:' + c[1] + '">'
    + L('🛵 Giro ', '🛵 الجولة ') + (i + 1) + '<small>' + esc(s.email ? sname(s) : L('⚠️ non collegato', '⚠️ غير مرتبط')) + '</small>'
    + '<span class="gi-n">' + n + '</span></button>';
  });
  h += '<button type="button" class="gi-gear" data-gear="1" title="' + L('Autisti', 'السائقون') + '">⚙️</button></div>';
  var a = act();
  if(!a.email) h += '<div class="gi-note gi-warn">' + L('⚠️ Collega un autista a questo giro (⚙️) per farlo comparire sul suo telefono.', '⚠️ اربط سائقًا بهذه الجولة (⚙️) لتظهر على هاتفه.') + '</div>';
  if(status){ var p = status.split('|'); h += '<div class="gi-note ' + (p[0] === 'ok' ? 'gi-ok' : 'gi-warn') + '">' + esc(p[1]) + (noPos && p[0] !== 'ok' ? '' : '') + '</div>'; }
  if(noPos) h += '<div class="gi-note gi-warn">' + L('⚠️ Manca la colonna <b>route_pos</b>: l\u2019ordine delle tappe non arriva all\u2019autista. Esegui <b>giro_slots.sql</b> in Supabase.', '⚠️ العمود <b>route_pos</b> غير موجود: لن يصل ترتيب المحطات إلى السائق. نفّذ <b>giro_slots.sql</b> في Supabase.') + ' <button type="button" data-copysql="1" style="margin-top:6px;height:34px;padding:0 10px;border-radius:8px;border:1px solid #d0d5dd;background:#fff;font-weight:700">📋 SQL</button></div>';
  if(panelOpen) h += panelHtml();
  if(!force && h === lastHtml) return;
  if(panelOpen && !force && b.querySelector('.gi-panel') && b.contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName)) return; /* non cancellare ciò che si sta scrivendo */
  lastHtml = h; b.innerHTML = h;
  /* titolo del giro nel builder */
  var box = document.getElementById('routeBuilderBox');
  if(box){
   var c0 = col(actIdx());
   box.style.borderColor = c0[0];
   var t = box.querySelector('.route-title');
   if(t){ var tag = document.getElementById('bpGiriTag'); if(!tag){ tag = document.createElement('span'); tag.id = 'bpGiriTag'; tag.setAttribute('data-noar', '1'); tag.style.cssText = 'padding:2px 10px;border-radius:999px;color:#fff;font-size:13px;white-space:nowrap'; t.insertBefore(tag, t.firstChild); }
    tag.style.background = c0[0]; tag.textContent = L('Giro ', 'الجولة ') + (actIdx() + 1) + ' · ' + (a.email ? sname(a) : L('non collegato', 'غير مرتبط')); }
  }
 }
 function panelHtml(){
  var list = (drivers || []).slice();
  slots.forEach(function(s){ if(s.email && list.indexOf(s.email) < 0) list.push(s.email); });
  var h = '<div class="gi-panel"><div style="font-weight:800;margin-bottom:8px">' + L('⚙️ Autisti dei giri', '⚙️ سائقو الجولات') + '</div>';
  slots.forEach(function(s, i){
   h += '<div class="gi-srow" data-i="' + i + '"><b style="color:' + col(i)[0] + '">' + L('Giro ', 'الجولة ') + (i + 1) + '</b>'
    + '<input data-name="' + i + '" placeholder="' + L('Nome (es. Ahmed)', 'الاسم (مثلًا Ahmed)') + '" value="' + esc(s.name) + '">'
    + '<select data-email="' + i + '"><option value="">' + L('— non collegato —', '— غير مرتبط —') + '</option>'
    + list.map(function(e){ return '<option value="' + esc(e) + '"' + (e === s.email ? ' selected' : '') + '>' + esc(e) + '</option>'; }).join('')
    + '<option value="__other">' + L('✏️ altro…', '✏️ بريد آخر…') + '</option></select>'
    + (slots.length > 1 ? '<button type="button" data-del="' + i + '" title="' + L('Elimina', 'حذف') + '">🗑</button>' : '') + '</div>';
  });
  if(drivers && !drivers.length) h += '<div class="gi-note gi-warn">' + L('Nessun account con ruolo driver trovato: scrivi l\u2019email con «altro».', 'لا يوجد حساب بدور driver: اكتب البريد من «بريد آخر».') + '</div>';
  h += '<div class="gi-actions">' + (slots.length < MAXS ? '<button type="button" data-add="1">' + L('➕ Aggiungi autista', '➕ إضافة سائق') + '</button>' : '') + '<button type="button" data-close="1">' + L('✔ Chiudi', '✔ إغلاق') + '</button></div></div>';
  return h;
 }
 function onClick(e){
  clearTimeout(closeT);
  var t = e.target && e.target.closest ? e.target.closest('button') : null; if(!t) return;
  if(t.hasAttribute('data-s')){ switchTo(t.getAttribute('data-s')); return; }
  if(t.hasAttribute('data-gear')){ panelOpen = !panelOpen; if(panelOpen){ loadDrivers().then(function(){ paint(true); }); pullCfg(); } paint(true); return; }
  if(t.hasAttribute('data-close')){ panelOpen = false; paint(true); return; }
  if(t.hasAttribute('data-copysql')){ try{ navigator.clipboard.writeText(SQL_POS); t.textContent = '✓'; }catch(er){ prompt('SQL:', SQL_POS); } return; }
  if(t.hasAttribute('data-add')){
   if(slots.length >= MAXS) return;
   var n = 1; while(slotIdx('g' + n) >= 0) n++;
   slots.push({id: 'g' + n, name: '', email: ''}); routes['g' + n] = []; pushCfg(); paint(true); return;
  }
  if(t.hasAttribute('data-del')){
   var i = +t.getAttribute('data-del'), s = slots[i]; if(!s || slots.length < 2) return;
   var cnt = (routes[s.id] || []).length;
   if(!confirm(L('Eliminare «' + sname(s) + '»' + (cnt ? ' e liberare i suoi ' + cnt + ' ordini' : '') + '?', 'هل تريد حذف «' + sname(s) + '»' + (cnt ? ' وتحرير ' + cnt + ' طلبات منه' : '') + '؟'))) return;
   var wasActive = s.id === active;
   if(wasActive){ pullSel(); }
   routes[s.id] = []; slots.splice(i, 1);
   if(wasActive){ active = slots[0].id; setSel(routes[active] || []); var c = ctl(); if(c) c.sync(); }
   lastDb = null; pushCfg(); markDirty(); /* savedMap sa chi li possedeva: li libera */
   if(!slots.some(function(x){ return x.email; })) pending = false;
   try{ renderOrders(); }catch(er){} paint(true); return;
  }
 }
 function onChange(e){
  var t = e.target; if(!t || !t.getAttribute) return;
  if(t.hasAttribute('data-name')){ var s = slots[+t.getAttribute('data-name')]; if(s){ s.name = t.value.trim(); pushCfg(); paint(true); } return; }
  if(t.hasAttribute('data-email')){
   var i = +t.getAttribute('data-email'), s2 = slots[i]; if(!s2) return;
   var v = t.value;
   if(v === '__other'){ v = lc(prompt(L('Email dell\u2019autista:', 'بريد السائق:')) || ''); if(!v || v.indexOf('@') < 0){ paint(true); return; } }
   var dup = slots.filter(function(x){ return x !== s2 && x.email && x.email === lc(v); })[0];
   if(v && dup){ alert(L('Questo autista è già collegato a un altro giro.', 'هذا السائق مرتبط بجولة أخرى بالفعل.')); paint(true); return; }
   pullSel(); s2.email = lc(v); lastDb = null; pushCfg();
   if(s2.email){ markDirty(); }
   try{ renderOrders(); }catch(er){} paint(true);
   clearTimeout(closeT);
   if(s2.email){ /* collegato: chiudi il pannello (subito se tutti i giri hanno un autista, altrimenti dopo 5 s) */
    var allOn = slots.every(function(x){ return x.email; });
    closeT = setTimeout(function(){ if(panelOpen){ panelOpen = false; paint(true); } }, allOn ? 500 : 5000);
   }
  }
 }

 /* ---------- pulsante nelle schede ordine ---------- */
 window.bpGiriBtn = function(id, isPicked, idx){
  if(!isStaff()) return null;
  var cur = isPicked ? act() : giroOf(id), h = '';
  slots.forEach(function(s, i){
   var c = col(i), on = !!cur && cur.id === s.id;
   var pos = on ? ((isPicked && s.id === active) ? idx : (routes[s.id] || []).indexOf(id) + 1) : 0;
   h += '<button type="button" class="bpi gi-chip' + (on ? ' on' : '') + '" data-gi-pick="' + esc(s.id) + '" data-gi-oid="' + esc(id) + '" style="--c:' + c[0] + ';--bg:' + c[1] + '" title="'
    + (on ? L('Giro ', 'الجولة ') + (i + 1) + (pos ? L(' · tappa #', ' · المحطة #') + pos : '') + L(' — tocca per toglierlo', ' — اضغط للإزالة') : L('Metti in Giro ', 'أضِف إلى الجولة ') + (i + 1)) + '">'
    + 'G' + (i + 1) + (on && pos ? '<small>#' + pos + '</small>' : '') + '</button>';
  });
  return h;
 };
 window.bpGiriOf = function(id){ var s = giroOf(id); return s ? s.id : null; };
 window.bpGiriName = function(){ if(!isStaff()) return ''; var a = act(); return ' · GIRO ' + (actIdx() + 1) + (a.name ? ' (' + a.name + ')' : ''); };

 /* ---------- ganci sulle funzioni esistenti ---------- */
 function hook(){
  var ro = window.renderOrders;
  if(typeof ro === 'function' && !ro.__gi){
   var w = function(){
    if(isStaff()){ try{ tickState(); }catch(e){ console.warn('[giri]', e); } }
    try{ return ro.apply(this, arguments); }
    finally{ if(isStaff()){ try{ paint(false); }catch(e){} } }
   };
   w.__gi = 1; window.renderOrders = w; try{ renderOrders = w; }catch(e){}
  }
  var cl = window.clearRouteSelection;
  if(typeof cl === 'function' && !cl.__gi){
   var wc = function(){
    if(isStaff()){ var a = act(), n = (routes[a.id] || []).length; if(a.email && n > 1 && !confirm(L('Svuotare il Giro ' + (actIdx() + 1) + ' (' + n + ' ordini)? Spariranno dal telefono dell\u2019autista.', 'هل تريد تفريغ الجولة ' + (actIdx() + 1) + ' (' + n + ' طلبات)؟ ستختفي من هاتف السائق.'))) return; }
    return cl.apply(this, arguments);
   };
   wc.__gi = 1; window.clearRouteSelection = wc; try{ clearRouteSelection = wc; }catch(e){}
  }
  var sr = window.selectReadyDeliveries;
  if(typeof sr === 'function' && !sr.__gi){
   var ws = function(){
    var rv = sr.apply(this, arguments);
    if(isStaff()){ try{
     var mine = routes[active] || [], other = selNow().filter(function(id){ var g = giroOf(id); return !g || g.id === active || mine.indexOf(id) >= 0; });
     if(other.length !== selNow().length){ setSel(other); renderOrders(); }
    }catch(e){} }
    return rv;
   };
   ws.__gi = 1; window.selectReadyDeliveries = ws; try{ selectReadyDeliveries = ws; }catch(e){}
  }
 }
 function mount(){ if(!isStaff()) return; try{ hook(); paint(false); }catch(e){ console.warn('[giri]', e); } }

 loadCfg(); persistLocal();
 setInterval(function(){ try{ mount(); if(loaded() && isStaff()) tickState(); }catch(e){} }, 1500);
 mount();
 /* scelta diretta del giro dal pulsante di ogni ordine: tocca Giro N = metti l'ordine in quel giro (tocca di nuovo = toglilo) */
 document.addEventListener('click', function(e){
  var t = e.target && e.target.closest ? e.target.closest('[data-gi-pick]') : null; if(!t) return;
  e.preventDefault(); e.stopPropagation();
  if(!isStaff()) return;
  var sid = t.getAttribute('data-gi-pick'), oid = t.getAttribute('data-gi-oid'), o = null;
  try{ o = orders.filter(function(x){ return String(x.id) === oid; })[0]; }catch(er){}
  if(!o || slotIdx(sid) < 0) return;
  pullSel();
  if(sid !== active) switchTo(sid);
  window.toggleOrderInRoute(o.id);
 }, true);
 window.__bpGiriSwitch = switchTo;
 /* b38.530: حساب سواق جديد ياخد مكان في الجيرو من غير شاشة الإعدادات القديمة */
 window.__bpGiriAdd = function(email, name){ email = lc(email); var s = slots.filter(function(x){ return x.email === email; })[0]; if(s) return s; s = slots.filter(function(x){ return !x.email; })[0]; if(!s){ if(slots.length >= MAXS) return null; var n = 1; while(slotIdx('g' + n) >= 0) n++; s = {id: 'g' + n, name: '', email: ''}; slots.push(s); routes[s.id] = []; } s.email = email; s.name = name || email.split('@')[0]; pushCfg(); paint(true); return s; };
 window.__bpGiriState = function(){ return {slots: slots, drivers: drivers || [], active: active, routes: routes, savedMap: savedMap, pending: pending, noPos: noPos}; };
})();
