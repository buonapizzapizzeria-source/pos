/* ===================== UI v35 · timer, allarme ritardi, schermo cucina, Cruscotto Pro ===================== */
(function(){
 if(window.__bpUI35) return; window.__bpUI35 = 1;
 var $ = function(s, r){ return (r || document).querySelector(s); };
 var $$ = function(s, r){ return [].slice.call((r || document).querySelectorAll(s)); };
 function safe(f){ try{ f(); }catch(e){ console.warn('[ui35]', e); } }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function eur(v){ return Number(v || 0).toLocaleString('it-IT', {style: 'currency', currency: 'EUR'}); }
 function num(v, d){ return Number(v || 0).toLocaleString('it-IT', {maximumFractionDigits: d == null ? 0 : d}); }
 function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){} return null; }
 function getOrders(){ try{ return (typeof orders !== 'undefined' && Array.isArray(orders)) ? orders : []; }catch(e){ return []; } }
 function getItems(id){ try{ return (typeof itemsByOrder !== 'undefined' && itemsByOrder.get(id)) || []; }catch(e){ return []; } }
 function getSb(){ try{ return (typeof sb !== 'undefined' && sb) ? sb : null; }catch(e){ return null; } }
 function nst(s){ try{ return normStatus(s); }catch(e){ return String(s || 'Nuovo'); } }
 function fmtMin(m){ m = Math.max(0, Math.round(m)); return m >= 60 ? Math.floor(m / 60) + 'h ' + ('0' + (m % 60)).slice(-2) + '′' : m + '′'; }
 function appVisible(){ var a = $('#app'); return !!a && !a.classList.contains('hidden'); }

 /* ---------- 1) TIMER DI ATTESA (soglia ritardo regolabile) ---------- */
 function lateMin(){ var v = parseInt(ls('bp35_late_min'), 10); return v >= 10 && v <= 90 ? v : 25; }
 function slaFor(o){
 var t = 'Prima possibile';
 try{ t = splitTimeAndNotes(o.notes).time || t; }catch(e){}
 var created = new Date(o.created_at), now = Date.now(), mm = /^(\d{1,2})[:.](\d{2})/.exec(t);
 if(mm){
 var tg = new Date(created); tg.setHours(+mm[1], +mm[2], 0, 0);
 if(tg.getTime() < created.getTime() - 6 * 3600e3) tg.setDate(tg.getDate() + 1);
 if(o.is_scheduled && o.scheduled_at){ var sd = new Date(o.scheduled_at); if(!isNaN(sd.getTime())) tg = sd; }
 var diff = Math.round((tg.getTime() - now) / 60000);
 if(diff > 10) return {cls: '', txt: '⏰ tra ' + fmtMin(diff), over: 0, key: tg.getTime()};
 if(diff >= -2) return {cls: 'warn', txt: diff > 0 ? '⏰ tra ' + fmtMin(diff) : '⏰ ora', over: 0, key: tg.getTime()};
 return {cls: 'late', txt: '⚠️ ritardo ' + fmtMin(-diff), over: -diff, key: tg.getTime()};
 }
 var w = Math.floor((now - created.getTime()) / 60000), L = lateMin();
 return {cls: w < L - 10 ? '' : (w < L ? 'warn' : 'late'), txt: '⏱ ' + fmtMin(w), over: Math.max(0, w - L), key: created.getTime()};
 }
 function waNumber(p){
 var d = String(p || '').replace(/[^\d+]/g, '');
 if(d.indexOf('+') === 0) return d.slice(1).replace(/\D/g, '');
 d = d.replace(/\D/g, '');
 if(d.indexOf('00') === 0) return d.slice(2);
 if(d.length >= 9 && d.length <= 10 && d.charAt(0) === '3') return '39' + d;
 return d;
 }
 function waText(o, st){
 var n = String(o.customer_name || '').trim(), hi = 'Ciao' + (n && n !== 'Cliente' ? ' ' + n : '') + '! ';
 var tot = Number(o.total || 0).toFixed(2).replace('.', ',');
 if(st === 'Pronto') return hi + 'Il tuo ordine #' + o.id + ' da '+bpBrandName()+' è pronto 🍕 Ti aspettiamo! Totale: €' + tot;
 if(st === 'In consegna') return hi + 'Il tuo ordine #' + o.id + ' è in consegna 🛵 Il nostro rider sta arrivando! Totale: €' + tot;
 return hi + 'Abbiamo ricevuto il tuo ordine #' + o.id + ' (€' + tot + '). Ti avvisiamo appena è pronto 🍕 Grazie da '+bpBrandName()+'!';
 }
 function decorate(){
 var byId = {}; getOrders().forEach(function(o){ byId[String(o.id)] = o; });
 $$('#openOrders .order').forEach(function(card){
 var h3 = $('h3', card), m = h3 && /#(\d+)/.exec(h3.textContent); if(!m) return;
 var o = byId[m[1]]; if(!o) return;
 var pill = $('h3 .pill', card), st = pill ? pill.textContent.trim() : String(o.status || '');
 var done = /complet|annull/i.test(st);
 var sla = $('.bp35-sla', card);
 if(done){ if(sla) sla.remove(); card.classList.remove('bp35-late'); }
 else{
 var r = slaFor(o);
 if(!sla){ sla = document.createElement('span'); sla.className = 'bp35-sla'; h3.appendChild(document.createTextNode(' ')); h3.appendChild(sla); }
 sla.className = 'bp35-sla ' + r.cls; sla.textContent = r.txt;
 card.classList.toggle('bp35-late', r.cls === 'late');
 }
 var rb = $('.order-right', card), wa = $('.bp35-wa', card), n_ = waNumber(o.phone);
 if(rb && n_ && n_.length >= 8 && !done){
 if(!wa){ wa = document.createElement('a'); wa.className = 'bp35-wa btn-sm'; wa.target = '_blank'; wa.rel = 'noopener'; wa.textContent = '💬 WhatsApp';
 wa.style.cssText = 'display:block;text-align:center;text-decoration:none;border-radius:10px;padding:7px 10px;font-weight:800;font-size:12.5px'; rb.appendChild(wa); }
 wa.href = 'https://wa.me/' + n_ + '?text=' + encodeURIComponent(waText(o, st));
 }
 });
 }
 (function(){
 var box = document.getElementById('openOrders'); if(!box) return;
 new MutationObserver(function(){ safe(decorate); }).observe(box, {childList: true});
 safe(decorate);
 })();

 /* ---------- 2) ALLARME SONORO ORDINI IN RITARDO ---------- */
 var ac = null, REPEAT_MS = 4 * 60000, alerted = {}, snoozeUntil = 0;
 function lateOn(){ return ls('bp35_late_on') !== '0'; }
 function ctx(){
 try{
 if(!ac){ var C = window.AudioContext || window.webkitAudioContext; if(C) ac = new C(); }
 if(ac && ac.state === 'suspended') ac.resume();
 }catch(e){}
 return ac;
 }
 ['pointerdown', 'keydown', 'touchstart'].forEach(function(ev){ document.addEventListener(ev, function(){ ctx(); }, {passive: true}); });
 function ring(){
 var muted = false; try{ muted = (typeof soundEnabled !== 'undefined') && !soundEnabled; }catch(e){}
 try{ if(navigator.vibrate) navigator.vibrate([220, 110, 220, 110, 320]); }catch(e){}
 if(muted) return;
 var c = ctx(); if(!c || c.state !== 'running') return;
 var t = c.currentTime;
 [[880, 0], [660, .24], [880, .48], [660, .72], [990, .96]].forEach(function(p){
 var o = c.createOscillator(), g = c.createGain();
 o.type = 'square'; o.frequency.value = p[0];
 g.gain.setValueAtTime(.0001, t + p[1]); g.gain.exponentialRampToValueAtTime(.22, t + p[1] + .02); g.gain.exponentialRampToValueAtTime(.0001, t + p[1] + .2);
 o.connect(g); g.connect(c.destination); o.start(t + p[1]); o.stop(t + p[1] + .22);
 });
 }
 function lateList(){
 return getOrders().filter(function(o){ var s = nst(o.status); return (s === 'Nuovo' || s === 'In preparazione' || s === 'Pronto') && slaFor(o).cls === 'late'; })
 .map(function(o){ return {o: o, r: slaFor(o)}; }).sort(function(a, b){ return b.r.over - a.r.over; });
 }
 function bar(){
 var b = $('#bp35LateBar'); if(b) return b;
 b = document.createElement('div'); b.id = 'bp35LateBar'; b.className = 'no-print'; b.style.display = 'none';
 b.innerHTML = '<span class="t"></span><button type="button" data-a="see">Vedi</button><button type="button" data-a="snz">🔕 10′</button>';
 b.addEventListener('click', function(e){
 var a = e.target.closest('button'); if(!a) return;
 if(a.getAttribute('data-a') === 'snz'){ snoozeUntil = Date.now() + 10 * 60000; b.style.display = 'none'; }
 else{ closeKds(); try{ switchTab('orders'); }catch(x){} }
 });
 document.body.appendChild(b); return b;
 }
 function checkLate(){
 var b = bar();
 if(!lateOn() || !appVisible()){ b.style.display = 'none'; return; }
 var L = lateList(), now = Date.now(), ring_ = false;
 var ids = {}; L.forEach(function(x){ ids[x.o.id] = 1; });
 Object.keys(alerted).forEach(function(k){ if(!ids[k]) delete alerted[k]; });
 L.forEach(function(x){ var t = alerted[x.o.id]; if(!t || now - t > REPEAT_MS){ ring_ = true; alerted[x.o.id] = now; } });
 if(!L.length || now < snoozeUntil){ b.style.display = 'none'; return; }
 $('.t', b).textContent = '🚨 ' + L.length + (L.length === 1 ? ' ordine in ritardo: ' : ' ordini in ritardo: ') +
 L.slice(0, 4).map(function(x){ return '#' + x.o.id + ' (' + fmtMin(x.r.over || 0) + ')'; }).join(' · ');
 b.style.display = 'flex';
 if(ring_){ try{ window.bpDnd && bpDnd.pass && bpDnd.pass('late'); }catch(e){} ring(); }
 }
 function syncLateBtn(){ var b = $('#bp35LateBtn'); if(b){ b.classList.toggle('off', !lateOn()); b.title = lateOn() ? 'Allarme ritardi ATTIVO (tocca per spegnere)' : 'Allarme ritardi SPENTO (tocca per attivare)'; } }
 function mountLateBtn(){
 var ub = $('#userBar'); if(!ub || $('#bp35LateBtn')) return;
 var b = document.createElement('button'); b.type = 'button'; b.id = 'bp35LateBtn'; b.textContent = '🚨';
 b.addEventListener('click', function(){ ctx(); ls('bp35_late_on', lateOn() ? '0' : '1'); snoozeUntil = 0; syncLateBtn(); checkLate(); if(lateOn()) ring(); });
 ub.insertBefore(b, ub.firstChild); syncLateBtn();
 }
 setInterval(function(){ safe(mountLateBtn); safe(checkLate); safe(decorate); }, 20000);
 setTimeout(function(){ safe(mountLateBtn); safe(checkLate); }, 1500);
 if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ safe(mountLateBtn); }); else safe(mountLateBtn); /* b38.148: الزرار من الأول، الفحص زي ما هو */

 /* ---------- 3) SCHERMO CUCINA (KDS a tutto schermo) ---------- */
 var kds = null, kdsSig = '', kdsSeen = null, kdsTick = 0, kdsStation = 'all', wake = null, kdsForce = 0;
 var COLS = [['Nuovo', '🔵 DA INIZIARE'], ['In preparazione', '<img class="bp-chef" alt="" src="'+BP_IMG.chef+'"> IN PREPARAZIONE'], ['Pronto', '✅ PRONTI']];
 function isDeliv(o){ return /consegna|domicilio/i.test(o.order_type || ''); }
 function ticket(o, st){
 var items = getItems(o.id).filter(function(i){ return !bpIsSvc(i.product_name); });
 var plan = bpCucinaPlan(items); /* 3 blocchi: kebab / fritti / promemoria */
 if(items.length && !plan.has) return '';
 var pt = {time: 'Prima possibile', cleanNotes: ''}; try{ pt = splitTimeAndNotes(o.notes); }catch(e){}
 var r = slaFor(o), m = bpKitchenMeta(o), dl = m.deliv;
 var lines = plan.has ? bpCucinaHtml(plan, 'kds', items, dl) : '<div class="k35-it" style="opacity:.6">Articoli in caricamento…</div>';
 var nx = bpKitchenNext(o, st), next = nx.next, lbl = nx.lbl, cls = nx.cls;
 var fresh = kdsSeen && !kdsSeen[o.id] ? ' new' : '';
 return '<div class="k35-t ' + (st === 'Pronto' ? '' : r.cls) + fresh + '"><div class="k35-th"><b>#' + esc(o.id) + '</b><span>' + m.ico + ' ' + esc(m.lab) + '</span><span class="k35-when">' +
 esc(pt.time === 'Prima possibile' ? 'SUBITO' : pt.time) + '</span><span class="k35-sla ' + r.cls + '">' + esc(r.txt) + '</span></div>' +
 (o.customer_name && o.customer_name !== 'Cliente' ? '<div class="k35-cu">👤 ' + esc(o.customer_name) + '</div>' : '') + lines +
 (pt.cleanNotes ? '<div class="k35-note">📝 ' + esc(pt.cleanNotes) + '</div>' : '') +
 (m.pending ? '<div class="k35-note">🌐 Ordine online da confermare</div>' : '<button type="button" class="k35-go ' + cls + '" data-id="' + esc(o.id) + '" data-next="' + next + '">' + lbl + '</button>') + '</div>';
 }
 function renderKds(){
 if(!kds) return;
 var open = getOrders().filter(function(o){ var s = nst(o.status); return s === 'Nuovo' || s === 'In preparazione' || s === 'Pronto'; });
 var cnt = {Nuovo: 0, 'In preparazione': 0, Pronto: 0}, late = 0, scroll = $$('.k35-list', kds).map(function(x){ return x.scrollTop; });
 var cols = COLS.map(function(c){
 var list = open.filter(function(o){ return nst(o.status) === c[0]; }).sort(function(a, b){ return slaFor(a).key - slaFor(b).key; });
 var html = list.map(function(o){ var h = ticket(o, c[0]); if(h){ cnt[c[0]]++; if(c[0] !== 'Pronto' && slaFor(o).cls === 'late') late++; } return h; }).join('');
 return '<div class="k35-col"><h2>' + c[1] + ' <span>' + cnt[c[0]] + '</span></h2><div class="k35-list">' + (html || '<p class="k35-empty">Nessun ordine</p>') + '</div></div>';
 });
 $('.k35-cols', kds).innerHTML = cols.join('');
 $$('.k35-list', kds).forEach(function(x, i){ x.scrollTop = scroll[i] || 0; });
 $('#k35Cnt', kds).innerHTML = '🔵 ' + cnt.Nuovo + ' &nbsp; <img class="bp-chef" alt="" src="'+BP_IMG.chef+'"> ' + cnt['In preparazione'] + ' &nbsp; ✅ ' + cnt.Pronto + (late ? ' &nbsp; <span class="k35-lt">🚨 ' + late + ' in ritardo</span>' : '');
 kdsSeen = {}; open.forEach(function(o){ kdsSeen[o.id] = 1; });
 }
 function kdsSignature(){ return getOrders().map(function(o){ return o.id + '|' + o.status + '|' + getItems(o.id).length; }).join(','); }
 function openKds(){
 if(kds) return; ctx();
 kds = document.createElement('div'); kds.id = 'bp35KDS'; kds.className = 'no-print';
 kds.style.setProperty('--k35f', ls('bp35_kds_f') || '1');
 kds.innerHTML = '<div class="k35-top"><div class="k35-ti"><img class="bp-chef" alt="" src="'+BP_IMG.chef+'"> CUCINA</div><div id="k35Cnt"></div><div class="k35-sp"></div>' +
 '<select id="k35Late" title="Soglia ritardo">' + [15, 20, 25, 30, 40].map(function(m){ return '<option value="' + m + '"' + (m === lateMin() ? ' selected' : '') + '>ritardo ' + m + '′</option>'; }).join('') + '</select>' +
 '<button type="button" data-k="m">A−</button><button type="button" data-k="p">A+</button><button type="button" data-k="s">🚨</button><span id="k35Clock"></span><button type="button" data-k="x" class="x">✕</button></div>' +
 '<div class="k35-cols"></div>';
 document.body.appendChild(kds); document.documentElement.classList.add('bp35-kds-on');
 kds.addEventListener('click', function(e){
 var g = e.target.closest('.k35-go');
 if(g){ g.disabled = true; g.textContent = '⏳'; Promise.resolve(updateOrderStatus((function(v){ return /^\d+$/.test(v) ? Number(v) : v; })(g.getAttribute('data-id')), g.getAttribute('data-next'))).then(function(){ renderKds(); }, function(){ renderKds(); }); return; }
 var k = e.target.closest('[data-k]'); if(!k) return; var a = k.getAttribute('data-k');
 if(a === 'x') closeKds();
 else if(a === 'm' || a === 'p'){ var f = Math.max(.8, Math.min(1.8, (parseFloat(ls('bp35_kds_f')) || 1) + (a === 'p' ? .1 : -.1))); ls('bp35_kds_f', f.toFixed(1)); kds.style.setProperty('--k35f', f.toFixed(1)); }
 else if(a === 's'){ ring(); }
 });
 $('#k35Late', kds).addEventListener('change', function(){ ls('bp35_late_min', this.value); alerted = {}; renderKds(); safe(checkLate); safe(decorate); });
 kdsSeen = null; kdsSig = ''; renderKds();
 kdsTick = setInterval(function(){
 var c = $('#k35Clock', kds); if(c) c.textContent = new Date().toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit', second: '2-digit'});
 var s = kdsSignature(); kdsForce++;
 if(s !== kdsSig || kdsForce >= 15){ kdsSig = s; kdsForce = 0; renderKds(); }
 }, 1000);
 try{ var el_ = kds; if(el_.requestFullscreen) el_.requestFullscreen().catch(function(){}); }catch(e){}
 try{ if(navigator.wakeLock) navigator.wakeLock.request('screen').then(function(w){ wake = w; }).catch(function(){}); }catch(e){}
 try{ if(typeof loadOrders === 'function') loadOrders(); }catch(e){}
 }
 function closeKds(){
 if(!kds) return;
 clearInterval(kdsTick); try{ if(document.fullscreenElement) document.exitFullscreen(); }catch(e){}
 try{ if(wake) wake.release(); }catch(e){} wake = null;
 kds.remove(); kds = null; document.documentElement.classList.remove('bp35-kds-on');
 }
 document.addEventListener('keydown', function(e){
 if(e.key === 'Escape' && kds && !document.fullscreenElement) closeKds();
 });
 document.addEventListener('visibilitychange', function(){
 if(kds && document.visibilityState === 'visible' && navigator.wakeLock){ navigator.wakeLock.request('screen').then(function(w){ wake = w; }).catch(function(){}); }
 });
 function mountKdsBtn(){
 var tl = $('#kitchenTab .topline'); if(!tl || $('#bp35KdsBtn')) return;
 var b = document.createElement('button'); b.type = 'button'; b.id = 'bp35KdsBtn'; b.className = 'blue'; b.textContent = '📺 Schermo cucina';
 b.addEventListener('click', openKds); tl.appendChild(b);
 }
 bpSlow2(function(){ safe(mountKdsBtn); }, 2000); safe(mountKdsBtn);
 window.bpOpenKitchenScreen = openKds;

 /* ---------- 4) REPORT: selezione rapida del giorno + Cruscotto Pro che segue i controlli ---------- */
 var lastLoad = 0, loading = false;
 function addDays(d, n){ var x = new Date(d); x.setDate(x.getDate() + n); return x; }
 function ymd(d){ return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
 function ctl(){
 var b = $('#rpSeg [data-rp-mode].active'), mode = b ? b.getAttribute('data-rp-mode') : 'day', inp = $('#rpDate'), v = inp && inp.value ? inp.value : ymd(new Date());
 if(v.length === 7) v += '-01';
 return {mode: mode, date: v};
 }
 function range(){
 var c = ctl(), d = new Date(c.date + 'T00:00:00'), s, e;
 if(isNaN(d)) d = new Date(), d.setHours(0, 0, 0, 0);
 if(c.mode === 'week'){ s = addDays(d, -((d.getDay() + 6) % 7)); e = addDays(s, 7); }
 else if(c.mode === 'month'){ s = new Date(d.getFullYear(), d.getMonth(), 1); e = new Date(d.getFullYear(), d.getMonth() + 1, 1); }
 else{ s = d; e = addDays(d, 1); }
 return {from: s.toISOString(), to: e.toISOString(), s: s, e: e, mode: c.mode};
 }
 function barW(v){ return '<div class="bp35-bar"><i style="width:' + Math.max(2, Math.min(100, v)) + '%"></i></div>'; }
 function listRows(arr, lbl, val, sub, maxv, raw){
 if(!arr || !arr.length) return '<div class="muted">Nessun dato nel periodo.</div>';
 return arr.map(function(x){
 return '<div class="bp35-row"><div style="flex:1;min-width:0"><strong>' + esc(lbl(x)) + '</strong> <span class="muted">' + esc(sub(x)) + '</span>' + barW(maxv ? raw(x) / maxv * 100 : 0) + '</div><b>' + val(x) + '</b></div>';
 }).join('');
 }
 function mx(arr, f){ return Math.max.apply(null, (arr || []).map(f).concat([1])); }
 function render(d){
 var k = d.kpi || {}, tm = d.timing || {}, nv = d.new_vs_returning || {};
 var delivPct = k.n ? Math.round(k.deliv / k.n * 100) : 0;
 var kp = [
 ['Incasso', eur(k.rev), ''], ['Ordini', num(k.n), ''], ['Ticket medio', eur(k.avg_ticket), ''],
 ['Consegne', delivPct + '%', ''], ['Annullati', num(k.canc), k.canc > 0 ? 'bad' : 'ok'],
 ['Pronto in (media)', tm.avg_to_ready != null ? num(tm.avg_to_ready, 1) + ' min' : '—', ''],
 ['Oltre 30 min', num(tm.late_over_30 || 0), (tm.late_over_30 || 0) > 0 ? 'bad' : 'ok'],
 ['Clienti nuovi / abituali', num(nv['new'] || 0) + ' / ' + num(nv['returning'] || 0), '']
 ].map(function(a){ return '<div class="bp35-k ' + a[2] + '"><span>' + a[0] + '</span><b>' + a[1] + '</b></div>'; }).join('');
 var hmap = {}, maxN = 0; (d.hourly || []).forEach(function(h){ hmap[h.h] = h; if(h.n > maxN) maxN = h.n; });
 var cells = '';
 for(var h = 10; h <= 23; h++){
 var x = hmap[h] || {n: 0, v: 0}, a = maxN ? x.n / maxN : 0;
 cells += '<div class="bp35-hc" style="' + (a ? 'background:rgba(217,45,32,' + (0.12 + a * 0.85).toFixed(2) + ');color:' + (a > .5 ? '#fff' : 'inherit') : '') + '" title="' + eur(x.v) + '">' + h + ':00<small>' + x.n + ' ord.</small></div>';
 }
 var days = d.daily || [];
 return '<div class="bp35-kpis">' + kp + '</div><div class="bp35-grid">' +
 '<div class="bp35-card" style="grid-column:1/-1"><h3>🔥 Ore di punta</h3><div class="bp35-heat">' + cells + '</div></div>' +
 '<div class="bp35-card"><h3>🍕 Più venduti</h3>' + listRows(d.top_products, function(p){ return p.p; }, function(p){ return num(p.qty) + ' pz'; }, function(p){ return '· ' + eur(p.v); }, mx(d.top_products, function(p){ return p.qty; }), function(p){ return p.qty; }) + '</div>' +
 '<div class="bp35-card"><h3>👑 Migliori clienti</h3>' + listRows(d.top_customers, function(p){ return p.name || '—'; }, function(p){ return eur(p.v); }, function(p){ return '· ' + p.n + ' ord.'; }, mx(d.top_customers, function(p){ return p.v; }), function(p){ return p.v; }) + '</div>' +
 '<div class="bp35-card"><h3>💳 Pagamenti</h3>' + listRows(d.payments, function(p){ return p.m; }, function(p){ return eur(p.v); }, function(p){ return '· ' + p.n + ' ord.'; }, mx(d.payments, function(p){ return p.v; }), function(p){ return p.v; }) + '</div>' +
 '<div class="bp35-card"><h3>🛵 Tipo ordine</h3>' + listRows(d.types, function(p){ return p.t; }, function(p){ return eur(p.v); }, function(p){ return '· ' + p.n + ' ord.'; }, mx(d.types, function(p){ return p.v; }), function(p){ return p.v; }) + '</div>' +
 (days.length > 1 ? '<div class="bp35-card" style="grid-column:1/-1"><h3>📈 Andamento giornaliero</h3>' + listRows(days, function(p){ return new Date(p.d + 'T12:00:00').toLocaleDateString('it-IT', {weekday: 'short', day: '2-digit', month: '2-digit'}); }, function(p){ return eur(p.v); }, function(p){ return '· ' + p.n + ' ord.'; }, mx(days, function(p){ return p.v; }), function(p){ return p.v; }) + '</div>' : '') + '</div>';
 }
 async function loadDash(force){
 var box = $('#bp35Body'); var db = getSb(); if(!box) return;
 var r = range(), lab = $('#bp35Lab');
 if(lab) lab.textContent = r.mode === 'day' ? r.s.toLocaleDateString('it-IT', {weekday: 'long', day: 'numeric', month: 'long'}) : r.s.toLocaleDateString('it-IT', {day: 'numeric', month: 'short'}) + ' – ' + addDays(r.e, -1).toLocaleDateString('it-IT', {day: 'numeric', month: 'short'});
 syncDays();
 if(loading && !force) return;
 if(!db){ box.innerHTML = '<div class="bp35-msg">Connessione non disponibile (offline): il cruscotto si aggiorna al ritorno della rete.</div>'; return; }
 var my = ++lastLoad; loading = true; box.innerHTML = '<div class="bp35-skel"></div>';
 try{
 var res = await db.rpc('bp_dashboard', {p_from: r.from, p_to: r.to});
 if(res.error) throw res.error;
 if(my === lastLoad){ box.innerHTML = render(res.data || {}); if(window.bpRpHook) safe(function(){ bpRpHook('dash', {mode: r.mode, date: ymd(r.s), d: res.data || {}}); }); }
 }catch(e){
 var raw = JSON.stringify(e || {}) + ' ' + (e && e.message || '');
 if(my === lastLoad) box.innerHTML = /PGRST202|42883|Could not find the function/.test(raw)
 ? '<div class="bp35-msg">Per attivare il Cruscotto Pro esegui il file <b>bp_v35_setup.sql</b> in Supabase › SQL Editor, poi premi Aggiorna.</div>'
 : '<div class="bp35-msg">Cruscotto non disponibile: ' + esc(e && e.message || 'errore') + '</div>';
 }finally{ if(my === lastLoad) loading = false; }
 }
 function syncDays(){
 var c = ctl();
 $$('#bp35Days [data-d]').forEach(function(b){ b.classList.toggle('on', c.mode === 'day' && b.getAttribute('data-d') === c.date); });
 }
 function mount(){
 var tab = $('#analyticsTab'); if(!tab || $('#bp35Dash')) return;
 var ctrl = $('.rp-controls', tab), body = $('#rpBody', tab);
 var chips = '', t0 = new Date(); t0.setHours(0, 0, 0, 0);
 for(var i = 0; i < 14; i++){
 var d = addDays(t0, -i);
 chips += '<button type="button" data-d="' + ymd(d) + '">' + (i === 0 ? 'Oggi' : i === 1 ? 'Ieri' : d.toLocaleDateString('it-IT', {weekday: 'short', day: 'numeric'})) + '</button>';
 }
 var days = document.createElement('div'); days.id = 'bp35Days'; days.className = 'no-print'; days.innerHTML = chips;
 days.addEventListener('click', function(ev){
 var b = ev.target.closest('button[data-d]'); if(!b) return;
 if(ctl().mode !== 'day' && typeof rpSetMode === 'function') rpSetMode('day');
 if(typeof rpPick === 'function') rpPick(b.getAttribute('data-d'));
 });
 if(ctrl && ctrl.nextSibling) tab.insertBefore(days, ctrl.nextSibling); else tab.insertBefore(days, body);
 var wrap = document.createElement('section'); wrap.id = 'bp35Dash'; wrap.className = 'no-print';
 wrap.innerHTML = '<div class="bp35-head"><h2>⚡ Cruscotto Pro <small id="bp35Lab" class="muted"></small></h2><button type="button" class="secondary btn-sm" id="bp35Ref" title="Aggiorna">🔄</button></div><div id="bp35Body"></div>';
 tab.insertBefore(wrap, body);
 $('#bp35Ref').addEventListener('click', function(){ loadDash(true); });
 var inp = $('#rpDate'); if(inp) inp.addEventListener('input', function(){ if(this.value && typeof rpPick === 'function') rpPick(this.value); });
 var orig = window.loadAnalyticsData;
 if(typeof orig === 'function' && !orig.__w35){
 var w = function(){ var r = orig.apply(this, arguments); safe(function(){ loadDash(true); }); return r; };
 w.__w35 = 1; window.loadAnalyticsData = w;
 }
 if(!tab.classList.contains('hidden')) loadDash(true);
 }
 var tries = 0, iv = setInterval(function(){ safe(mount); if($('#bp35Dash') || ++tries > 120) clearInterval(iv); }, 1000);
})();

/* --- bp36-js --- */

/* ===================== v36 · Acquisti · Pizza a gusti · Ordinamento ===================== */
(function(){
 if(window.bp36) return;
 var CFGK = 'bp36_cfg_v1', PURK = 'bp36_purchases_v1';
 var $ = function(s, r){ return (r || document).querySelector(s); };
 var $$ = function(s, r){ return [].slice.call((r || document).querySelectorAll(s)); };
 function warn(e){ try{ bpWarn(e); }catch(x){} }
 function safe(f){ try{ return f(); }catch(e){ warn(e); } }
 function jget(k, d){ try{ var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }catch(e){ return d; } }
 function jset(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }
 function r2(x){ return Math.round(x * 100) / 100; }
 function num(v){ var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) ? 0 : n; }
 function isMgr(){ try{ var m = BP_ROLE === 'manager'; return window.bpCan ? window.bpCan('purchases','edit', m) : m; }catch(e){ return false; } }
 function E(s){ return esc(s); }
 function eur(n){ return euro(n); }
 function today(){ var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
 function addDays(s, n){ var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
 function fmtDay(s){ try{ return new Date(s + 'T12:00:00').toLocaleDateString('it-IT', {weekday: 'short', day: 'numeric', month: 'short'}); }catch(e){ return s; } }
 function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
 function flash(msg, bad){
 var t = document.createElement('div'); t.className = 'bp36-toast' + (bad ? ' bad' : ''); t.textContent = msg;
 document.body.appendChild(t); setTimeout(function(){ t.remove(); }, 2600);
 }

 /* ---------- configurazione (sincronizzata) ---------- */
 var SIZES = ['Normale', 'Maxi'];
 var PCATS0 = [
 {k: 'super', l: 'Supermercato', e: '🛒'}, {k: 'verdura', l: 'Verdura e frutta', e: '🥬'},
 {k: 'latticini', l: 'Mozzarella e latticini', e: '🧀'}, {k: 'carne', l: 'Salumi e carne', e: '🥓'},
 {k: 'bibite', l: 'Bibite', e: '🥤'}, {k: 'farina', l: 'Farina e impasto', e: '🌾'},
 {k: 'imball', l: 'Imballaggi', e: '📦'}, {k: 'altro', l: 'Altro', e: '✨'}
 ];
 function cfg0(){
 var z = function(){ return {Normale: 0, Maxi: 0}; };
 return {
 catMode: 'default', catOrder: [], prodMode: {}, prodOrder: {}, pins: [], pinsOn: true,
 hideCat: {}, hideProd: {}, catMeta: {}, prodMeta: {}, /* v51: nome/colore/emoji categoria; nome/tonalita prodotto */
 grpMode: 'default', grpOrder: [], ingMode: {}, ingOrder: {}, ingHide: {}, invAlias: {}, invConv: {},
 gusti: {rule: {mm: 'avg', g2: 'avg', g3: 'avg', g4: 'avg'}, sup: {mm: {Normale: bpSplitSur(), Maxi: bpSplitSur()}, g2: {Normale: bpSplitSur(), Maxi: bpSplitSur()}, g3: {Normale: bpSplitSur(), Maxi: bpSplitSur()}, g4: {Normale: bpSplitSur(), Maxi: bpSplitSur()}}, fixed: {mm: z(), g2: z(), g3: z(), g4: z()}},
 pcats: PCATS0.slice(), _u: 0,
 closings: {}, ignoreIng: [], /* b38.272: ingredienti che non usi (nascosti dalla lista «senza articolo») */ /* b38.267: chiusure serali (impasto, incasso, costo) */
 upsell: {on: false, rules: []}, /* b38.260: suggerimenti di vendita (mergeCfg scarta le chiavi non elencate qui) */
 recipes: {}, stockOn: false, stockFrom: '', yestOn: true, nightEnd: 6
 };
 }
 function mergeCfg(raw){
 var d = cfg0(); if(!raw || typeof raw !== 'object') return d;
 Object.keys(d).forEach(function(k){ if(raw[k] !== undefined) d[k] = raw[k]; });
 var g0 = cfg0().gusti, g = raw.gusti || {};
 d.gusti = {rule: Object.assign({}, g0.rule, g.rule), sup: {}, fixed: {}};
 ['mm', 'g2', 'g3', 'g4'].forEach(function(m){
 d.gusti.sup[m] = Object.assign({Normale: 0, Maxi: 0}, (g.sup || {})[m]);
 d.gusti.fixed[m] = Object.assign({Normale: 0, Maxi: 0}, (g.fixed || {})[m]);
 });
 if(!Array.isArray(d.pcats) || !d.pcats.length) d.pcats = PCATS0.slice();
 /* migrazione una tantum: pizza a gusti = media dei prezzi dei gusti + ops.splitSurcharge (config, default 1 €) (Normale e Maxi) */
 if(raw._m1 === 1) d._m1 = 1;
 else if(raw._u > 0) d._m1 = 1; /* gia' salvata da questo codice: non rimigrare */
 else {
 ['mm', 'g2', 'g3', 'g4'].forEach(function(m){ d.gusti.rule[m] = 'avg'; d.gusti.sup[m] = {Normale: bpSplitSur(), Maxi: bpSplitSur()}; });
 d._m1 = 1; d._u = Date.now();
 }
 return d;
 }
 var C = mergeCfg(jget(CFGK, null));
 var remote = 'unknown';
 var SQL = "create table if not exists bp36_data (key text primary key, data jsonb not null default '{}', updated_at timestamptz default now());\n" +
 "alter table bp36_data enable row level security;\n" +
 "drop policy if exists \"bp36_read\" on bp36_data;\ndrop policy if exists \"bp36_write\" on bp36_data;\n" +
 "create policy \"bp36_read\" on bp36_data for select to authenticated using (key = 'cfg' or exists (select 1 from staff_profiles s where lower(s.email)=lower(auth.jwt()->>'email') and s.role='manager'));\n" +
 "create policy \"bp36_write\" on bp36_data for all to authenticated using (exists (select 1 from staff_profiles s where lower(s.email)=lower(auth.jwt()->>'email') and s.role='manager')) with check (exists (select 1 from staff_profiles s where lower(s.email)=lower(auth.jwt()->>'email') and s.role='manager'));\n" +
 "drop policy if exists \"bp36_public_order\" on bp36_data;\ncreate policy \"bp36_public_order\" on bp36_data for select to anon using (key = 'menu_order');\n" +
 "alter publication supabase_realtime add table bp36_data;";
 function hasSb(){ try{ return typeof sb !== 'undefined' && !!sb; }catch(e){ return false; } }
 function statusHtml(){
 if(remote === 'on') return '☁️ Sincronizzato con tutti i dispositivi';
 if(remote === 'unknown') return '⏳ Connessione...';
 return '⚠️ Solo su questo dispositivo — per sincronizzare crea la tabella su Supabase <button type="button" class="blue btn-sm" data-b36sql>📋 Copia SQL</button>';
 }
 function paintStatus(){
 $$('[data-b36st]').forEach(function(e){ e.innerHTML = statusHtml(); });
 }
 var sent = {};
 async function push(key, data){
 if(!isMgr() || remote !== 'on' || !hasSb()) return;
 /* freno anti-loop: stesso contenuto non viene riscritto entro 60s (menu_order: _u ignorato) */
 var sig = JSON.stringify(key === 'menu_order' ? [data.cats, data.prods] : data), last = sent[key];
 if(last && last.sig === sig && Date.now() - last.t < 60000) return;
 sent[key] = {sig: sig, t: Date.now()};
 try{ var r = await sb.from('bp36_data').upsert({key: key, data: data, updated_at: new Date().toISOString()}); remote = r.error ? 'err' : 'on'; if(r.error) delete sent[key]; }catch(e){ remote = 'err'; delete sent[key]; }
 paintStatus();
 }
 function saveCfg(){
 if(!isMgr()){ flash('Solo il responsabile può modificare', true); return false; }
 C._u = Date.now(); jset(CFGK, C); push('cfg', C); apply(); publishOrder(); return true;
 }

 /* ---------- v51: nome visualizzato (solo per i NUOVI ordini) ---------- */
 function dnClean(s){ return String(s == null ? '' : s).replace(/[(),]/g, ' ').replace(/\s+/g, ' ').trim(); }
 var global_bpDN = function(n){
  try{
   var m = C.prodMeta && C.prodMeta[n];
   return (m && m.label) ? m.label : n;
  }catch(e){ return n; }
 };
 /* da nome visualizzato (anche vecchie etichette) al nome originale, per riconoscere il tipo di prodotto */
 var global_bpON = function(n){
  try{
   var s = String(n == null ? '' : n), i = s.indexOf(' ('), base = i > 0 ? s.slice(0, i) : s, tail = i > 0 ? s.slice(i) : '';
   var pm = C.prodMeta || {}, ks = Object.keys(pm);
   if(pm[base] && !pm[base].label) return s;
   for(var k = 0; k < ks.length; k++){
    var m = pm[ks[k]] || {};
    if(m.label === base || (Array.isArray(m.prev) && m.prev.indexOf(base) >= 0)) return ks[k] + tail;
   }
   return s;
  }catch(e){ return n; }
 };
 /* imposta/rimuove il nome visualizzato di un prodotto; rifiuta doppioni */
 var global_bpSetLabel = function(orig, label){
  if(!isMgr()){ flash('Solo il responsabile può modificare', true); return false; }
  label = dnClean(label);
  var pm = C.prodMeta = C.prodMeta || {}, cur = pm[orig] = pm[orig] || {};
  if(label && label !== orig){
   var clash = Object.keys(pm).some(function(k){ return k !== orig && (pm[k].label === label || (pm[k].prev || []).indexOf(label) >= 0); });
   if(clash){ flash('Nome già usato da un altro prodotto', true); return false; }
   if(cur.label && cur.label !== label){ cur.prev = (cur.prev || []).filter(function(x){ return x !== cur.label; }); cur.prev.push(cur.label); }
   cur.label = label;
  }else{
   if(cur.label){ cur.prev = (cur.prev || []); if(cur.prev.indexOf(cur.label) < 0) cur.prev.push(cur.label); }
   delete cur.label;
  }
  return saveCfg();
 };
 window.bpDN = global_bpDN; window.bpON = global_bpON; window.bpSetLabel = global_bpSetLabel;

 /* ---------- v52: colori (sezione -> tonalita prodotto) e nomi sezione ---------- */
 var BPS_PAL = ['#e5484d','#f76b15','#f5a524','#46a758','#12a594','#0090ff','#3e63dd','#8e4ec6','#d6409f','#ab6400','#697386','#1d2939'];
 var BPS_K = {'-2':['#ffffff',.72],'-1':['#ffffff',.42],'0':null,'1':['#000000',.22],'2':['#000000',.42]};
 var BPS_TL = ['أفتح كتير · Molto chiaro','أفتح · Chiaro','عادي · Normale','أغمق · Scuro','أغمق كتير · Molto scuro'];
 var bpsOpen = {};
 function bpsMix(h, t, k){
  var a = parseInt(h.slice(1), 16), b = parseInt(t.slice(1), 16), r = '#';
  [16, 8, 0].forEach(function(s){ var x = (a >> s) & 255, y = (b >> s) & 255; r += ('0' + Math.round(x + (y - x) * k).toString(16)).slice(-2); });
  return r;
 }
 window.bpTone = function(hex, lv){ var m = BPS_K[String(lv | 0)]; return m ? bpsMix(hex, m[0], m[1]) : hex; };
 window.bpInk = function(hex){ var n = parseInt(hex.slice(1), 16); return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) > 150 ? '#1d2939' : '#ffffff'; };
 window.bpCatColor = function(c){ try{ var m = C.catMeta && C.catMeta[c]; return (m && m.color) || ''; }catch(e){ return ''; } };
 window.bpCN = function(c){ try{ var m = C.catMeta && C.catMeta[c]; return (m && m.label) || c; }catch(e){ return c; } };
 window.bpProdBg = function(p){
  try{ var base = window.bpCatColor((p && p.category) || 'Menu'); if(!base) return ''; var m = C.prodMeta && C.prodMeta[p.name]; return window.bpTone(base, (m && m.t) | 0); }catch(e){ return ''; }
 };
 window.bpToneCls = function(base){
  try{
   var n = String(base == null ? '' : base).replace(/^Menu\s+/i, '').trim(), o = window.bpON ? window.bpON(n) : n, low = String(o).toLowerCase();
   var p = allMenu.find(function(x){ return String(x.name).toLowerCase() === low; });
   if(!p || !window.bpCatColor(p.category || 'Menu')) return '';
   var t = ((C.prodMeta && C.prodMeta[p.name]) || {}).t | 0;
   return t ? ' bp-tn-' + (t < 0 ? 'm' : 'p') + Math.abs(t) : '';
  }catch(e){ return ''; }
 };
 window.bpBgStyle = function(bg){ return bg ? ' style="background:' + bg + ';border-color:' + bg + ';color:' + window.bpInk(bg) + '"' : ''; };
 window.bpSetCat = function(cat, patch){
  if(!isMgr()){ flash('Solo il responsabile può modificare', true); return false; }
  var cm = C.catMeta = C.catMeta || {}, cur = cm[cat] = cm[cat] || {};
  if(patch.label){
   patch.label = dnClean(patch.label);
   var clash = patch.label !== cat && Object.keys(cm).concat(((typeof allMenu !== 'undefined' ? allMenu : [])).map(function(x){ return x.category; })).some(function(k){ return k !== cat && (k === patch.label || (cm[k] && cm[k].label === patch.label)); });
   if(clash){ flash('Nome già usato da un\'altra sezione', true); if(!Object.keys(cur).length) delete cm[cat]; return false; }
   if(patch.label === cat) patch.label = '';
  }
  Object.keys(patch).forEach(function(k){ if(patch[k] === '' || patch[k] == null) delete cur[k]; else cur[k] = patch[k]; });
  if(!Object.keys(cur).length) delete cm[cat];
  return saveCfg();
 };
 window.bpSetTone = function(orig, lv){
  if(!isMgr()){ flash('Solo il responsabile può modificare', true); return false; }
  var pm = C.prodMeta = C.prodMeta || {}, cur = pm[orig] = pm[orig] || {};
  if(lv) cur.t = lv; else delete cur.t;
  if(!Object.keys(cur).length) delete pm[orig];
  return saveCfg();
 };
 function bpsDraw(){
  var B = document.getElementById('bpsB'); if(!B) return;
  B.querySelectorAll('details').forEach(function(d){ bpsOpen[d.getAttribute('data-c')] = d.open; });
  var all = (typeof allMenu !== 'undefined' ? allMenu : []), cats = [];
  all.forEach(function(p){ var c = p.category || 'Menu'; if(cats.indexOf(c) < 0) cats.push(c); });
  B.innerHTML = cats.map(function(c){
   var col = window.bpCatColor(c), ps = all.filter(function(p){ return (p.category || 'Menu') === c; });
   var sw = BPS_PAL.map(function(h){ return '<button type="button" class="bps-sw' + (h === col ? ' on' : '') + '" data-pc="' + h + '" data-cat="' + esc(c) + '" style="background:' + h + '" aria-label="' + h + '"></button>'; }).join('');
   var pr = ps.map(function(p){
    var pm = (C.prodMeta || {})[p.name] || {}, t = pm.t | 0;
    var tb = [-2, -1, 0, 1, 2].map(function(l){ return '<button type="button" class="bps-t' + (l === t ? ' on' : '') + '" data-t="' + l + '" data-p="' + esc(p.name) + '" title="' + BPS_TL[l + 2] + '"' + (col ? ' style="background:' + window.bpTone(col, l) + '"' : ' disabled') + '></button>'; }).join('');
    return '<div class="bps-p"><input data-pl="' + esc(p.name) + '" value="' + esc(pm.label || '') + '" placeholder="' + esc(p.name) + '"><span class="bps-ts">' + tb + '</span></div>';
   }).join('');
   var lab = (C.catMeta && C.catMeta[c] && C.catMeta[c].label) || '';
   return '<details data-c="' + esc(c) + '"' + (bpsOpen[c] ? ' open' : '') + '><summary><i class="bps-d" style="background:' + (col || '#d0d5dd') + '"></i><b>' + esc(window.bpCN(c)) + '</b><small>' + ps.length + '</small></summary>' +
    '<div class="bps-r"><input data-cl="' + esc(c) + '" value="' + esc(lab) + '" placeholder="' + esc(c) + '"></div>' +
    '<div class="bps-pal">' + sw + '<button type="button" class="secondary" data-auto="1" data-cat="' + esc(c) + '">Auto · تلقائي</button></div>' +
    (col ? '' : '<p class="muted" style="font-size:12px;margin:6px 0">اختار لون للقسم الأول · Scegli prima un colore per la sezione</p>') + pr + '</details>';
  }).join('') || '<p class="muted">Nessun prodotto</p>';
 }
 window.bpOpenStyle = function(){
  if(!isMgr()){ flash('Solo il responsabile può modificare', true); return; }
  var o = document.getElementById('bpsO'); if(o) o.remove();
  o = document.createElement('div'); o.id = 'bpsO'; o.className = 'bps-o';
  o.innerHTML = '<div class="bps-box"><div class="bps-h"><b>Colori e nomi · ألوان وأسماء</b><button type="button" class="secondary" data-x="1">✕</button></div><div class="bps-b" id="bpsB"></div></div>';
  document.body.appendChild(o);
  o.onclick = function(e){
   var t;
   if(e.target === o || e.target.closest('[data-x]')){ o.remove(); return; }
   if((t = e.target.closest('[data-pc]'))){ window.bpSetCat(t.getAttribute('data-cat'), {color: t.getAttribute('data-pc')}); bpsDraw(); return; }
   if((t = e.target.closest('[data-auto]'))){ window.bpSetCat(t.getAttribute('data-cat'), {color: ''}); bpsDraw(); return; }
   if((t = e.target.closest('[data-t]'))){ window.bpSetTone(t.getAttribute('data-p'), Number(t.getAttribute('data-t'))); bpsDraw(); return; }
  };
  o.onchange = function(e){
   var t = e.target;
   if(t.hasAttribute('data-cl')) window.bpSetCat(t.getAttribute('data-cl'), {label: t.value});
   else if(t.hasAttribute('data-pl')) window.bpSetLabel(t.getAttribute('data-pl'), t.value);
   bpsDraw();
  };
  bpsDraw();
 };

 /* ---------- acquisti: archivio con merge ---------- */
 function purAll(){ var a = jget(PURK, []); return Array.isArray(a) ? a : []; }
 function purSave(list, doPush){
 jset(PURK, list);
 if(doPush !== false) push('purchases', {list: list});
 }
 function purLive(){ return purAll().filter(function(p){ return !p._del; }); }
 function mergePur(a, b){
 var m = {}; a.concat(b).forEach(function(p){ if(!p || !p.id) return; var o = m[p.id]; if(!o || (p._u || 0) > (o._u || 0)) m[p.id] = p; });
 var cut = Date.now() - 60 * 864e5;
 return Object.keys(m).map(function(k){ return m[k]; }).filter(function(p){ return !(p._del && (p._u || 0) < cut); });
 }
 async function pull(){
 if(!hasSb()) return;
 try{
 var r = await sb.from('bp36_data').select('key,data').in('key', ['cfg','purchases']); /* solo le due righe usate qui (egress) */
 if(r.error){ remote = 'off'; paintStatus(); return; }
 remote = 'on';
 (r.data || []).forEach(function(row){
 if(row.key === 'cfg' && row.data && (row.data._u || 0) > (C._u || 0)){ C = mergeCfg(row.data); jset(CFGK, C); apply(); if(isMgr() && row.data._m1 !== 1) push('cfg', C); }
 else if(row.key === 'cfg' && isMgr() && (C._u || 0) > ((row.data && row.data._u) || 0)){ push('cfg', C); }
 if(row.key === 'purchases' && row.data && Array.isArray(row.data.list)){
 var loc = purAll(), mer = mergePur(loc, row.data.list);
 var chg = JSON.stringify(mer) !== JSON.stringify(loc);
 if(chg){ purSave(mer, false); }
 if(JSON.stringify(mer) !== JSON.stringify(row.data.list) && isMgr()) push('purchases', {list: mer});
 if(chg) renderPurchases(); /* fix: ridisegna solo se i dati sono cambiati (niente tremolio) */
 }
 });
 if(isMgr() && !(r.data || []).some(function(x){ return x.key === 'purchases'; }) && purAll().length) push('purchases', {list: purAll()});
 if(isMgr() && !(r.data || []).some(function(x){ return x.key === 'cfg'; }) && C._u) push('cfg', C);
 if(isMgr()){ clearTimeout(pubTimer); pubTimer = setTimeout(publishOrder, 500); }
 }catch(e){ remote = 'off'; }
 paintStatus();
 }
 var ivSb = setInterval(function(){
 if(hasSb()){
 clearInterval(ivSb); pull();
 try{ sb.channel('bp36').on('postgres_changes', {event: '*', schema: 'public', table: 'bp36_data'}, function(p){ var k = ''; try{ k = String((p && p.new && p.new.key) || (p && p.old && p.old.key) || ''); }catch(e){} if(/^(ph:|pp:|prt_)/.test(k)) return; clearTimeout(window.__bpPullT); window.__bpPullT = setTimeout(pull, 1500); }).subscribe(); }catch(e){}
 }
 }, 1000);
 document.addEventListener('visibilitychange', function(){ if(!document.hidden) pull(); });
 document.addEventListener('click', function(e){
 var b = e.target.closest && e.target.closest('[data-b36sql]'); if(!b) return;
 try{ navigator.clipboard.writeText(SQL); b.textContent = '✅ Copiato'; }catch(x){ prompt('Copia ed esegui in Supabase > SQL Editor:', SQL); }
 });

 /* ---------- ordinamento: categorie, prodotti, aggiunte ---------- */
 var _catRank = catRank, _catIcon = catIcon, _ingSections = ingSections;
 var raw = null, catPos = null;
 var BY = function(a, b){ return String(a).localeCompare(String(b), 'it'); };
 function salesFreq(){
 var f = {};
 try{ itemsByOrder.forEach(function(arr){ (arr || []).forEach(function(it){ var b = splitProductAndMods(it.product_name).baseName.toLowerCase(); f[b] = (f[b] || 0) + Number(it.quantity || 1); }); }); }catch(e){}
 return f;
 }
 function catNames(list){ var s = []; (list || allMenu).forEach(function(p){ var c = p.category || 'Menu'; if(s.indexOf(c) < 0) s.push(c); }); return s; }
 function orderedCats(list){
 var names = catNames(list), m = C.catMode;
 var base = names.slice().sort(function(a, b){ return _catRank(a) - _catRank(b) || BY(a, b); });
 if(m === 'az') return names.slice().sort(BY);
 if(m === 'za') return names.slice().sort(BY).reverse();
 if(m === 'sales' || m === 'count'){
 var f = salesFreq(), tot = {};
 (list || allMenu).forEach(function(p){ var c = p.category || 'Menu'; tot[c] = (tot[c] || 0) + (m === 'count' ? 1 : (f[String(p.name).toLowerCase()] || 0)); });
 return base.slice().sort(function(a, b){ return (tot[b] || 0) - (tot[a] || 0) || base.indexOf(a) - base.indexOf(b); });
 }
 if(m === 'manual'){
 var o = C.catOrder;
 return base.slice().sort(function(a, b){
 var ia = o.indexOf(a), ib = o.indexOf(b);
 if(ia < 0 && ib < 0) return base.indexOf(a) - base.indexOf(b);
 if(ia < 0) return 1; if(ib < 0) return -1; return ia - ib;
 });
 }
 return base;
 }
 catRank = function(c){
 if(C.catMode === 'default') return _catRank(c);
 if(!catPos){ catPos = {}; orderedCats().forEach(function(n, i){ catPos[n] = i; }); }
 var i = catPos[c]; return i == null ? 1000 + _catRank(c) : i;
 };
 catIcon = function(c){ return ['🍕', '🥟', '🥙', '🫓', '🍱', '🍟', '🥗', '🍽️', '🍰', '🥤'][_catRank(c)]; };
 /* b38.475: من غير اختيار = أبجدي، واللي المدير رتبه يفضل زي ما هو. صفحة الأونلاين بتاعة الزبون (publishOrder) على ترتيبها القديم */
 var DEF = 'az';
 function prodMode(cat){ return C.prodMode[cat] || C.prodMode['*'] || DEF; }
 function sortInCat(list, cat, f, skipPins){
 var mode = prodMode(cat), arr = list.slice();
 var byN = function(a, b){ return BY(a.name, b.name); };
 if(mode === 'az') arr.sort(byN);
 else if(mode === 'za') arr.sort(function(a, b){ return byN(b, a); });
 else if(mode === 'priceAsc') arr.sort(function(a, b){ return (a.price_normal || 0) - (b.price_normal || 0) || byN(a, b); });
 else if(mode === 'priceDesc') arr.sort(function(a, b){ return (b.price_normal || 0) - (a.price_normal || 0) || byN(a, b); });
 else if(mode === 'sales') arr.sort(function(a, b){ return (f[String(b.name).toLowerCase()] || 0) - (f[String(a.name).toLowerCase()] || 0) || byN(a, b); });
 else if(mode === 'manual'){
 var o = (C.prodOrder[cat] || []).map(String), base = list.slice();
 arr.sort(function(a, b){
 var ia = o.indexOf(String(a.id)), ib = o.indexOf(String(b.id));
 if(ia < 0 && ib < 0) return base.indexOf(a) - base.indexOf(b);
 if(ia < 0) return 1; if(ib < 0) return -1; return ia - ib;
 });
 }
 if(!skipPins && C.pinsOn && C.pins.length){
 var pins = C.pins.map(String);
 arr = arr.filter(function(p){ return pins.indexOf(String(p.id)) >= 0; }).concat(arr.filter(function(p){ return pins.indexOf(String(p.id)) < 0; }));
 }
 return arr;
 }
 function isDefaultOrder(){
 return DEF === 'default' && C.catMode === 'default' && !Object.keys(C.prodMode).length && !(C.pinsOn && C.pins.length);
 }
 function sortMenu(list){
 list = list || [];
 raw = list.slice(); catPos = null;
 if(isDefaultOrder()) return list.map(function(p, i){ return [p, i]; }).sort(function(a, b){ return _catRank(a[0].category || 'Menu') - _catRank(b[0].category || 'Menu') || a[1] - b[1]; }).map(function(x){ return x[0]; });
 var cats = orderedCats(list), f = salesFreq(), g = {}, out = [];
 list.forEach(function(p){ var c = p.category || 'Menu'; (g[c] = g[c] || []).push(p); });
 cats.forEach(function(c){ if(g[c]) out = out.concat(sortInCat(g[c], c, f)); });
 return out;
 }
 /* ---------- sync ordine -> menu online (order.html) ---------- */
 var lastOrderSig = '', pubTimer = null;
 function publishOrder(){
 try{
 if(!isMgr()) return;
 var list = (raw && raw.length) ? raw : allMenu;
 if(!list || !list.length) return;
 var cats = orderedCats(list), f = salesFreq(), g = {}, prods = {};
 list.forEach(function(p){ var c = p.category || 'Menu'; (g[c] = g[c] || []).push(p); });
 DEF = 'default'; try{ cats.forEach(function(c){ if(g[c]) prods[c] = sortInCat(g[c], c, f).map(function(p){ return [String(p.id), String(p.name || '')]; }); }); }finally{ DEF = 'az'; }
 var sig = JSON.stringify([cats, prods]);
 if(sig === lastOrderSig) return;
 if(remote !== 'on') return;
 lastOrderSig = sig;
 push('menu_order', {_u: Date.now(), cats: cats, prods: prods});
 }catch(e){}
 }
 var _gamOrig = getActiveMenu;
 getActiveMenu = function(){
  var l = _gamOrig.apply(this, arguments), hc = C.hideCat || {}, hp = C.hideProd || {};
  if(!Object.keys(hc).length && !Object.keys(hp).length) return l;
  return l.filter(function(p){ return !hc[p.category || 'Menu'] && !hp[String(p.id)]; });
 };
 var _sortMenuOrig = sortMenu;
 sortMenu = function(list){ var r = _sortMenuOrig(list); clearTimeout(pubTimer); pubTimer = setTimeout(publishOrder, 2000); return r; };
 function refreshViews(){
 safe(function(){ renderCategories(); });
 safe(function(){ populateProductDropdown(); });
 safe(function(){ renderAdminMenu(); });
 }
 function apply(){
 catPos = null;
 if(raw){ var s = sortMenu(raw.slice()); allMenu.splice.apply(allMenu, [0, allMenu.length].concat(s)); raw = raw.slice(); }
 refreshViews();
 paintStatus();
 }
 /* aggiunte: gruppi e voci */
 function usageMap(){
 var u = {};
 allMenu.forEach(function(p){ parseIngredients(p.description).forEach(function(x){ var k = ingNorm(x); u[k] = (u[k] || 0) + 1; }); });
 return u;
 }
 function orderSecs(secs){
 var used = null;
 secs = secs.map(function(s){ return Object.assign({}, s, {items: s.items.filter(function(x){ return !(C.ingHide && C.ingHide[ingNorm(x)]); })}); });
 secs.forEach(function(s){
 var m = C.ingMode[s.key] || 'az'; if(m === 'default') return;
 var base = s.items.slice();
 if(m === 'az') s.items.sort(BY);
 else if(m === 'za') s.items.sort(function(a, b){ return BY(b, a); });
 else if(m === 'priceAsc') s.items.sort(function(a, b){ return ingPrice(a) - ingPrice(b) || BY(a, b); });
 else if(m === 'priceDesc') s.items.sort(function(a, b){ return ingPrice(b) - ingPrice(a) || BY(a, b); });
 else if(m === 'used'){ used = used || usageMap(); s.items.sort(function(a, b){ return (used[ingNorm(b)] || 0) - (used[ingNorm(a)] || 0) || BY(a, b); }); }
 else if(m === 'manual'){
 var o = C.ingOrder[s.key] || [];
 s.items.sort(function(a, b){
 var ia = o.indexOf(ingNorm(a)), ib = o.indexOf(ingNorm(b));
 if(ia < 0 && ib < 0) return base.indexOf(a) - base.indexOf(b);
 if(ia < 0) return 1; if(ib < 0) return -1; return ia - ib;
 });
 }
 });
 var gm = C.grpMode, base0 = secs.slice();
 if(gm === 'az') secs.sort(function(a, b){ return BY(a.short || a.key, b.short || b.key); });
 else if(gm === 'manual'){
 var og = C.grpOrder;
 secs.sort(function(a, b){
 var ia = og.indexOf(a.key), ib = og.indexOf(b.key);
 if(ia < 0 && ib < 0) return base0.indexOf(a) - base0.indexOf(b);
 if(ia < 0) return 1; if(ib < 0) return -1; return ia - ib;
 });
 }
 return secs;
 }
 ingSections = function(kind, all){ return orderSecs(_ingSections(kind, all)); };
 function allSecs(){ return orderSecs(_ingSections('altro', ingUnique(getAllKnownIngredients()))); }
 window.bpLayoutApi = {
 status: function(){ return remote; },
 /* b38.450: ordine e visibilita' delle categorie (pannello di Nuovo) */
 can: function(){ return isMgr(); },
 /* b38.453: ordine e visibilita' dei prodotti di una categoria */
 prodManual: function(c){ return prodMode(c) === 'manual'; },
 prods: function(c){ var l = ((raw && raw.length) ? raw : allMenu).filter(function(p){ return p.active !== false && (p.category || 'Menu') === c; }); return sortInCat(l, c, salesFreq()).map(function(p){ return {p: p, off: !!(C.hideProd && C.hideProd[String(p.id)])}; }); },
 setProds: function(c, ids, off){ if(!isMgr()) return false; if(ids){ C.prodMode[c] = 'manual'; C.prodOrder[c] = ids.map(String); } else { delete C.prodMode[c]; delete C.prodOrder[c]; } C.hideProd = C.hideProd || {}; ((raw && raw.length) ? raw : allMenu).forEach(function(p){ if((p.category || 'Menu') === c) delete C.hideProd[String(p.id)]; }); (off || []).forEach(function(i){ C.hideProd[String(i)] = 1; }); return saveCfg(); },
 manual: function(){ return C.catMode === 'manual'; },
 cats: function(){ var l = ((raw && raw.length) ? raw : allMenu).filter(function(p){ return p.active !== false; }); return orderedCats(l).map(function(c){ return {n: c, off: !!(C.hideCat && C.hideCat[c]), q: l.filter(function(p){ return (p.category || 'Menu') === c; }).length}; }); },
 setCats: function(list){ if(!isMgr()) return false; C.catMode = 'manual'; C.catOrder = list.map(function(x){ return x.n; }); C.hideCat = {}; list.forEach(function(x){ if(x.off) C.hideCat[x.n] = 1; }); catPos = null; return saveCfg(); },
 resetCats: function(){ if(!isMgr()) return false; C.catMode = 'default'; C.catOrder = []; C.hideCat = {}; catPos = null; return saveCfg(); },
 hideIng: function(name){ if(!isMgr()) return false; C.ingHide = C.ingHide || {}; C.ingHide[ingNorm(name)] = {n: name, t: Date.now()}; return saveCfg(); },
 restoreIng: function(k){ if(!isMgr()) return false; if(C.ingHide) delete C.ingHide[k]; return saveCfg(); },
 hiddenIng: function(){ var h = C.ingHide || {}; return Object.keys(h).map(function(k){ return {k: k, n: (h[k] && h[k].n) || k}; }); },
 setProd: function(cat, ids){ if(!isMgr()) return false; C.prodMode[cat] = 'manual'; C.prodOrder[cat] = ids.map(String); return saveCfg(); },
 setIng: function(grp, names){ if(!isMgr()) return false; C.ingMode[grp] = 'manual'; C.ingOrder[grp] = names.map(ingNorm); return saveCfg(); },
 resetProd: function(cat){ if(!isMgr()) return false; if(cat == null){ C.prodMode = {}; C.prodOrder = {}; } else { delete C.prodMode[cat]; delete C.prodOrder[cat]; } return saveCfg(); }
 };

 /* ---------- schermata "Ordina" ---------- */
 var OS = {tab: 'cat', cat: null, grp: null, sub: 'grp'};
 function ensureOv(id, title){
 var o = document.getElementById(id);
 if(!o){
 o = document.createElement('div'); o.id = id; o.className = 'bp36-ov hidden no-print';
 o.innerHTML = '<div class="bp36-sheet"><div class="bp36-hd"><h3></h3><button type="button" data-b36x>✕</button></div><div class="bp36-tabs"></div><div class="bp36-body"></div><div class="bp36-ft"></div></div>';
 o.addEventListener('click', function(e){ if(e.target === o || e.target.closest('[data-b36x]')) closeOv(id); });
 document.body.appendChild(o);
 }
 $('h3', o).textContent = title; return o;
 }
 function closeOv(id){ var o = document.getElementById(id); if(o) o.classList.add('hidden'); document.body.style.overflow = ''; }
 function modeSel(cur, opts, attr){
 return '<select class="bp36-in" ' + attr + '>' + opts.map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === cur ? ' selected' : '') + '>' + E(o[1]) + '</option>'; }).join('') + '</select>';
 }
 var M_CAT = [['default', '⭐ Predefinito (pizze, panini, bibite…)'], ['manual', '✋ Manuale (trascina)'], ['az', '🔤 A → Z'], ['za', '🔤 Z → A'], ['sales', '🔥 Più vendute'], ['count', '📊 Più prodotti']];
 var M_PROD = [['az', '🔤 A → Z (predefinito)'], ['manual', '✋ Manuale (trascina)'], ['default', '⭐ Come nel database'], ['za', '🔤 Z → A'], ['priceAsc', '💶 Prezzo ↑'], ['priceDesc', '💶 Prezzo ↓'], ['sales', '🔥 Più venduti']];
 var M_ING = [['az', '🔤 A → Z (predefinito)'], ['manual', '✋ Manuale (trascina)'], ['default', '⭐ Popolari prima'], ['za', '🔤 Z → A'], ['priceAsc', '💶 Prezzo ↑'], ['priceDesc', '💶 Prezzo ↓'], ['used', '📈 Più usate']];
 var M_GRP = [['default', '⭐ Predefinito'], ['manual', '✋ Manuale (trascina)'], ['az', '🔤 A → Z']];
 function rowHtml(id, label, sub, extra, dim){
 return '<div class="bp36-row' + (dim ? ' bp-hid' : '') + '" data-id="' + E(id) + '"><span class="bp36-h" title="Trascina">⠿</span><div class="bp36-t"><b>' + E(label) + '</b>' + (sub ? '<small>' + E(sub) + '</small>' : '') + '</div>' + (extra || '') +
 '<span class="bp36-mv"><button type="button" data-mv="top" title="In cima · لأعلى القايمة خالص">⤒</button><button type="button" data-mv="up" title="Su · لفوق">▲</button><button type="button" data-mv="down" title="Giù · لتحت">▼</button><button type="button" data-mv="bottom" title="In fondo · لأسفل القايمة خالص">⤓</button></span></div>';
 }
 function catList(){ return orderedCats(raw || allMenu); }
 function drawOrd(){
 var o = ensureOv('bp36Ord', '↕️ Ordina menu · ترتيب'); if(o.classList.contains('hidden')) return;
 var tabs = [['cat', '📁 Categorie'], ['prod', '🍕 Prodotti'], ['ing', '➕ Aggiunte']];
 $('.bp36-tabs', o).innerHTML = tabs.map(function(t){ return '<button type="button" data-ot="' + t[0] + '" class="' + (OS.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('');
 var b = $('.bp36-body', o), st = b.scrollTop, h = '';
 if(OS.tab === 'cat'){
 h += '<div class="bp36-lb">Come ordinare le categorie</div>' + modeSel(C.catMode, M_CAT, 'data-cm="cat"');
 h += '<div class="bp36-note">Trascina ⠿ o usa ▲ ▼ per scegliere tu l\'ordine: passa automaticamente a «Manuale». Vale per i filtri categoria della cassa e per la Gestione Menu.</div>';
 h += '<div class="bp36-list" data-list="cat">' + catList().map(function(c){
 var n = (raw || allMenu).filter(function(p){ return (p.category || 'Menu') === c; }).length;
 var hc = !!(C.hideCat && C.hideCat[c]);
 return rowHtml(c, catIcon(c) + ' ' + (window.bpCN ? window.bpCN(c) : c), n + ' prodotti' + (hc ? ' 🙈 nascosta' : ''), '<button type="button" class="bp36-star bp-eye' + (hc ? ' on' : '') + '" data-hid="cat" data-k="' + E(c) + '" title="Nascondi/mostra · إخفاء مؤقت">' + (hc ? '🙈' : '👁️') + '</button>', hc);
 }).join('') + '</div>';
 }else if(OS.tab === 'prod'){
 var cats = catList(); if(!OS.cat || cats.indexOf(OS.cat) < 0) OS.cat = cats[0];
 h += '<div class="bp36-lb">Categoria</div><select class="bp36-in" data-pc>' + cats.map(function(c){ return '<option' + (c === OS.cat ? ' selected' : '') + ' value="' + E(c) + '">' + E(c) + '</option>'; }).join('') + '</select>';
 h += '<div class="bp36-lb">Come ordinare i prodotti di «' + E(OS.cat) + '»</div>' + modeSel(prodMode(OS.cat), M_PROD, 'data-cm="prod"');
 h += '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="secondary btn-sm" data-allcats>Usa questa modalità per tutte le categorie</button>' +
 '<label style="display:flex;align-items:center;gap:6px;font-weight:700;font-size:13px"><input type="checkbox" data-pinson style="width:auto;min-height:0"' + (C.pinsOn ? ' checked' : '') + '> ⭐ Preferiti sempre in cima</label></div>';
 h += '<div class="bp36-note">Tocca ⭐ per mettere un prodotto in cima alla sua categoria. Trascina ⠿ per l\'ordine manuale.</div>';
 var items = (raw || allMenu).filter(function(p){ return (p.category || 'Menu') === OS.cat; });
 items = sortInCat(items, OS.cat, salesFreq(), true);
 h += '<div class="bp36-list" data-list="prod">' + items.map(function(p){
 var pin = C.pins.map(String).indexOf(String(p.id)) >= 0;
 var hp = !!(C.hideProd && C.hideProd[String(p.id)]);
 return rowHtml(String(p.id), (window.bpDN ? window.bpDN(p.name) : p.name), eur(p.price_normal) + (p.active === false ? ' 🚫 nascosto' : '') + (hp ? ' 🙈 nascosto per ora' : ''), '<button type="button" class="bp36-star' + (pin ? ' on' : '') + '" data-pin="' + E(String(p.id)) + '" title="Preferito">' + (pin ? '⭐' : '☆') + '</button><button type="button" class="bp36-star bp-eye' + (hp ? ' on' : '') + '" data-hid="prod" data-k="' + E(String(p.id)) + '" title="Nascondi/mostra · إخفاء مؤقت">' + (hp ? '🙈' : '👁️') + '</button>', hp);
 }).join('') + '</div>';
 }else{
 h += '<div class="bp36-seg"><button type="button" data-os="grp" class="' + (OS.sub === 'grp' ? 'on' : '') + '">📂 Gruppi</button><button type="button" data-os="items" class="' + (OS.sub === 'items' ? 'on' : '') + '">➕ Aggiunte nel gruppo</button></div>';
 var secs = allSecs();
 if(OS.sub === 'grp'){
 h += '<div class="bp36-lb">Come ordinare i gruppi (Formaggi, Salumi…)</div>' + modeSel(C.grpMode, M_GRP, 'data-cm="grp"');
 h += '<div class="bp36-list" data-list="grp">' + secs.map(function(s){ return rowHtml(s.key, s.short || s.key, s.items.length + ' aggiunte'); }).join('') + '</div>';
 }else{
 if(!OS.grp || !secs.some(function(s){ return s.key === OS.grp; })) OS.grp = secs.length ? secs[0].key : null;
 var sec = secs.filter(function(s){ return s.key === OS.grp; })[0];
 h += '<div class="bp36-lb">Gruppo</div><select class="bp36-in" data-pg>' + secs.map(function(s){ return '<option value="' + E(s.key) + '"' + (s.key === OS.grp ? ' selected' : '') + '>' + E(s.short || s.key) + '</option>'; }).join('') + '</select>';
 h += '<div class="bp36-lb">Come ordinare le aggiunte</div>' + modeSel(C.ingMode[OS.grp] || 'az', M_ING, 'data-cm="ing"');
 h += '<div class="bp36-list" data-list="ing">' + (sec ? sec.items.map(function(n){ return rowHtml(ingNorm(n), n, '+ ' + eur(ingPrice(n))); }).join('') : '') + '</div>';
 if(sec && !sec.items.length) h += '<div class="bp36-empty">Nessuna aggiunta in questo gruppo</div>';
 }
 }
 b.innerHTML = h; b.scrollTop = st;
 var anyHid = Object.keys(C.hideCat || {}).length + Object.keys(C.hideProd || {}).length;
 $('.bp36-ft', o).innerHTML = (anyHid ? '<button type="button" class="secondary" data-showall>👁️ Mostra tutto (' + anyHid + ')</button>' : '') + '<button type="button" class="secondary" data-reset>↺ Ripristina predefinito (questa scheda)</button><button type="button" class="green" data-b36x>✔ Fatto</button>';
 }
 function openOrd(){
 if(!isMgr()){ alert('Solo il responsabile può modificare l\'ordine.'); return; }
 ensureOv('bp36Ord', '↕️ Ordina menu · ترتيب').classList.remove('hidden'); document.body.style.overflow = 'hidden'; drawOrd();
 }
 function commit(list){
 var kind = list.getAttribute('data-list'), ids = $$('.bp36-row', list).map(function(r){ return r.getAttribute('data-id'); });
 if(kind === 'cat'){ C.catMode = 'manual'; C.catOrder = ids; }
 else if(kind === 'prod'){ C.prodMode[OS.cat] = 'manual'; C.prodOrder[OS.cat] = ids; }
 else if(kind === 'grp'){ C.grpMode = 'manual'; C.grpOrder = ids; }
 else if(kind === 'ing'){ C.ingMode[OS.grp] = 'manual'; C.ingOrder[OS.grp] = ids; }
 else if(kind === 'pcat'){ C.pcats = ids.map(function(k){ return C.pcats.filter(function(x){ return x.k === k; })[0]; }).filter(Boolean); }
 if(saveCfg()){ if(kind === 'pcat'){ drawPC(); renderPurchases(); } else drawOrd(); }
 }
 document.addEventListener('pointerdown', function(e){
 var h = e.target.closest && e.target.closest('.bp36-h'); if(!h) return;
 var row = h.closest('.bp36-row'), list = row && row.parentNode; if(!list) return;
 e.preventDefault(); row.classList.add('drag');
 var sc = list.closest('.bp36-body');
 function mv(ev){
 var y = ev.clientY;
 var rows = $$('.bp36-row', list).filter(function(r){ return r !== row; });
 for(var i = 0; i < rows.length; i++){
 var b = rows[i].getBoundingClientRect();
 if(y >= b.top && y <= b.bottom){ if(y < b.top + b.height / 2) list.insertBefore(row, rows[i]); else list.insertBefore(row, rows[i].nextSibling); break; }
 }
 if(sc){ var sr = sc.getBoundingClientRect(); if(y < sr.top + 60) sc.scrollTop -= 14; else if(y > sr.bottom - 60) sc.scrollTop += 14; }
 }
 function up(){
 document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
 row.classList.remove('drag'); commit(list);
 }
 document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
 });
 document.addEventListener('click', function(e){
 var t = e.target.closest && e.target.closest('[data-mv]');
 if(!t || !t.closest('.bp36-ov')) return;
 var row = t.closest('.bp36-row'), list = row.parentNode, d = t.getAttribute('data-mv');
 if(d === 'up' && row.previousElementSibling) list.insertBefore(row, row.previousElementSibling);
 else if(d === 'down' && row.nextElementSibling) list.insertBefore(row.nextElementSibling, row);
 else if(d === 'top') list.insertBefore(row, list.firstElementChild);
 else if(d === 'bottom') list.appendChild(row);
 commit(list);
 });
 document.addEventListener('click', function(e){
 var o = document.getElementById('bp36Ord'); if(!o || o.classList.contains('hidden') || !o.contains(e.target)) return;
 var t;
 if((t = e.target.closest('[data-ot]'))){ OS.tab = t.getAttribute('data-ot'); drawOrd(); return; }
 if((t = e.target.closest('[data-os]'))){ OS.sub = t.getAttribute('data-os'); drawOrd(); return; }
 if((t = e.target.closest('[data-hid]'))){
  var hk = t.getAttribute('data-hid') === 'cat' ? 'hideCat' : 'hideProd', kk = t.getAttribute('data-k');
  C[hk] = C[hk] || {}; if(C[hk][kk]) delete C[hk][kk]; else C[hk][kk] = 1;
  if(saveCfg()) drawOrd(); return;
 }
 if(e.target.closest('[data-showall]')){ C.hideCat = {}; C.hideProd = {}; if(saveCfg()){ drawOrd(); flash('✅ Tutto visibile'); } return; }
 if((t = e.target.closest('[data-pin]'))){
 var id = t.getAttribute('data-pin'), i = C.pins.map(String).indexOf(id);
 if(i >= 0) C.pins.splice(i, 1); else C.pins.push(id);
 if(saveCfg()) drawOrd(); return;
 }
 if(e.target.closest('[data-allcats]')){ var m = prodMode(OS.cat); C.prodMode = {'*': m}; if(saveCfg()){ drawOrd(); flash('✅ Applicato a tutte le categorie'); } return; }
 if(e.target.closest('[data-reset]')){
 if(!confirm('Ripristinare l\'ordine predefinito per questa scheda?')) return;
 if(OS.tab === 'cat'){ C.catMode = 'default'; C.catOrder = []; }
 else if(OS.tab === 'prod'){ C.prodMode = {}; C.prodOrder = {}; C.pins = []; }
 else { C.grpMode = 'default'; C.grpOrder = []; C.ingMode = {}; C.ingOrder = {}; }
 if(saveCfg()) drawOrd(); return;
 }
 });
 document.addEventListener('change', function(e){
 var o = document.getElementById('bp36Ord'); if(!o || o.classList.contains('hidden') || !o.contains(e.target)) return;
 var t = e.target;
 if(t.hasAttribute('data-pc')){ OS.cat = t.value; drawOrd(); return; }
 if(t.hasAttribute('data-pg')){ OS.grp = t.value; drawOrd(); return; }
 if(t.hasAttribute('data-pinson')){ C.pinsOn = t.checked; if(saveCfg()) drawOrd(); return; }
 var k = t.getAttribute('data-cm'); if(!k) return;
 if(k === 'cat'){ C.catMode = t.value; if(t.value === 'manual' && !C.catOrder.length) C.catOrder = catList(); }
 else if(k === 'prod'){
 C.prodMode[OS.cat] = t.value;
 if(t.value === 'manual' && !(C.prodOrder[OS.cat] || []).length) C.prodOrder[OS.cat] = sortInCat((raw || allMenu).filter(function(p){ return (p.category || 'Menu') === OS.cat; }), OS.cat, salesFreq(), true).map(function(p){ return String(p.id); });
 }
 else if(k === 'grp'){ C.grpMode = t.value; if(t.value === 'manual' && !C.grpOrder.length) C.grpOrder = allSecs().map(function(s){ return s.key; }); }
 else if(k === 'ing'){
 C.ingMode[OS.grp] = t.value;
 if(t.value === 'manual' && !(C.ingOrder[OS.grp] || []).length){ var sec = allSecs().filter(function(s){ return s.key === OS.grp; })[0]; C.ingOrder[OS.grp] = sec ? sec.items.map(ingNorm) : []; }
 }
 if(saveCfg()) drawOrd();
 });
 /* ricalcola l'ordine "più venduti" quando arrivano nuovi ordini */
 var lastSig = '';
 setInterval(function(){
 var uses = C.catMode === 'sales' || Object.keys(C.prodMode).some(function(k){ return C.prodMode[k] === 'sales'; });
 if(!uses || !raw) return;
 var s = String(itemsByOrder.size); if(s === lastSig) return; lastSig = s; safe(apply);
 }, 8000);

 /* ---------- pizza a gusti / metà metà ---------- */
 var GM = {
 mm: {n: 2, label: 'metà metà', btn: 'Metà metà', fr: '½'},
 g2: {n: 2, label: '2 gusti', btn: '2 gusti', fr: '½'},
 g3: {n: 3, label: '3 gusti', btn: '3 gusti', fr: '⅓'},
 g4: {n: 4, label: '4 gusti', btn: '4 gusti', fr: '¼'}
 };
 var G = {mode: 'mm', size: 'Normale', slots: [null, null], mods: [], qty: 1, note: '', pick: -1, q: '', edit: null, priceOv: null, menuAdd: 0};
 var RULES = [['max', 'Prezzo più alto'], ['avg', 'Media dei prezzi'], ['fixed', 'Prezzo fisso']];
 function pizzaList(){
 return getActiveMenu().filter(function(p){
 var s = ((p.category || '') + ' ' + (p.name || '')).toLowerCase();
 if(/calzon|focacc/.test(s)) return false;
 return getProductKind(p) === 'pizza';
 });
 }
 function hasMaxi(p){ return p.price_maxi != null && Number(p.price_maxi) > 0; }
 function gPrice(){
 var m = G.mode, c = C.gusti, sel = G.slots.filter(Boolean);
 if(sel.length < GM[m].n) return null;
 var rule = c.rule[m], fx = num((c.fixed[m] || {})[G.size]), sup = num((c.sup[m] || {})[G.size]);
 var vals = sel.map(function(p){ return pkSizePrice(p, G.size); }), base;
 if(rule === 'fixed' && fx > 0) base = fx;
 else if(rule === 'avg') base = vals.reduce(function(a, b){ return a + b; }, 0) / vals.length;
 else base = Math.max.apply(null, vals);
 var auto = r2(base + sup + gModPrice() + num(G.menuAdd));
 return (G.priceOv != null) ? G.priceOv : auto;
 }
 function gAuto(){ var o = G.priceOv; G.priceOv = null; var v = gPrice(); G.priceOv = o; return v; }
 function maxiOk(){
 var m = G.mode, fx = num((C.gusti.fixed[m] || {}).Maxi);
 if(C.gusti.rule[m] === 'fixed' && fx > 0) return true;
 var sel = G.slots.filter(Boolean);
 return sel.length ? sel.every(hasMaxi) : pizzaList().some(hasMaxi);
 }
 function setMode(m){
 G.mode = m; var n = GM[m].n; while(G.slots.length < n) G.slots.push(null); G.slots.length = n; G.mods.length = Math.min(G.mods.length, n);
 }
 function gModOf(i){ return G.mods[i] || (G.mods[i] = {added: new Set(), removed: new Set(), other: []}); }
 /* b38.349: impasto/lattosio per TUTTA la pizza (Integrale · Senza glutine · Senza lattosio): si scrive su ogni metà e si paga UNA volta */
 var G_DOUGH_RX = /integrale|glutin|gluten|lattosio|lactose/i;
 function gDoughName(k){
 var known = []; try{ known = ingUnique(getAllKnownIngredients()); }catch(e){}
 var rx = k === 'i' ? /integrale/i : k === 'g' ? /glutin|gluten/i : /lattosio|lactose/i, i, d = k === 'i' ? 'Integrale' : k === 'g' ? 'Senza glutine' : 'Mozzarella senza lattosio';
 for(i = 0; i < known.length; i++){ if(rx.test(known[i]) && (k === 'l' ? !/integrale|glutin|gluten/i.test(known[i]) : true)) return known[i]; }
 return d;
 }
 function gDoughOn(k){
 if(G.dough && G.dough[k]) return true;
 var nm = ingNorm(gDoughName(k)), f = G.slots.map(function(p, i){ return p ? i : -1; }).filter(function(i){ return i >= 0; });
 return !!f.length && f.every(function(i){ var m = G.mods[i]; return m && Array.from(m.added).some(function(x){ return ingNorm(x) === nm; }); });
 }
 function gDoughSet(k, on){
 G.dough = G.dough || {}; var nm = ingNorm(gDoughName(k));
 G.dough[k] = !!on;
 if(!on) G.mods.forEach(function(m){ if(m) Array.from(m.added).forEach(function(x){ if(ingNorm(x) === nm) m.added.delete(x); }); });
 if(on && k === 'i') gDoughSet('g', false);
 if(on && k === 'g') gDoughSet('i', false);
 }
 function gDoughNames(){ var o = []; ['i', 'g', 'l'].forEach(function(k){ if(G.dough && G.dough[k]) o.push(gDoughName(k)); }); return o; }
 /* b38.366: 1 ingrediente ESAURITO = 1 sostituzione gratis (1:1). Se una metà ha aggiunte e un ingrediente esaurito della sua base non e' tolto, lo tolgo io (sparisce l'avviso «Decidi»); le prime N aggiunte (N = esauriti tolti) non si pagano, le altre si'. */
 function gSwapFix(i){
 var p = G.slots[i], m = G.mods[i]; if(!p || !m || typeof window.bpIngIsOff !== 'function') return [];
 var off = window.bpIngIsOff, adds = Array.from(m.added).filter(function(x){ return !G_DOUGH_RX.test(x); });
 try{
  var base = parseIngredients(p.description || '');
  var rk = {}; Array.from(m.removed).forEach(function(x){ rk[ingNorm(x)] = 1; });
  var outs = base.filter(function(b){ var k = ingNorm(b); return !rk[k] && off(b); });
  for(var k = 0; k < outs.length && k < adds.length - Array.from(m.removed).filter(function(x){ return off(x); }).length; k++){ m.removed.add(outs[k]); }
 }catch(e){}
 var nOff = Array.from(m.removed).filter(function(x){ try{ return off(x); }catch(e){ return false; } }).length;
 return adds.slice(0, nOff);
 }
 function gModPrice(){
 var s = 0, seen = {};
 G.slots.forEach(function(p, i){ var m = G.mods[i]; var fr = gSwapFix(i); if(p && m) m.added.forEach(function(x){ var n = ingNorm(x); if(G_DOUGH_RX.test(x)){ if(seen[n]) return; seen[n] = 1; } else if(fr.indexOf(x) >= 0){ fr.splice(fr.indexOf(x), 1); return; } s += ingPrice(x); }); });
 gDoughNames().forEach(function(x){ var n = ingNorm(x); if(seen[n]) return; seen[n] = 1; s += ingPrice(x); });
 return s;
 }
 function gModTxt(i){
 gSwapFix(i);
 var m = G.mods[i], dn = (G.slots[i] ? gDoughNames() : []);
 if(dn.length){ var mm = m ? {added: new Set(m.added), removed: m.removed, other: m.other} : {added: new Set(), removed: new Set(), other: []}; dn.forEach(function(x){ var n = ingNorm(x); if(!Array.from(mm.added).some(function(y){ return ingNorm(y) === n; })) mm.added.add(x); }); m = mm; }
 if(!m || (!m.added.size && !m.removed.size && !(m.other || []).length)) return '';
 var cl = function(x){ return String(x).replace(/[\[\]()\/,]/g, ' ').replace(/\s+/g, ' ').trim(); };
 return ' [' + Array.from(m.removed).map(function(x){ return bpModLabel('senza ', cl(x)); }).concat(Array.from(m.added).map(function(x){ return bpModLabel('+', cl(x)); })).concat((m.other || []).map(cl)).join(', ') + ']';
 }
 function gOpenMod(i){
 var p = G.slots[i]; if(!p) return; var m = gModOf(i);
 /* b38.344: stessa finestra «Personalizza» di tutte le altre pizze (ssOpen) invece del vecchio selettore */
 if(typeof ssOpen === 'function' && typeof ssSumExtra === 'function' && document.getElementById('ssRoot') !== undefined){
  try{
   ss.menu = false; ss.baby = false;
   ss.halfCtx = function(){ return {name: p.name, prod: p, base: parseIngredients(p.description), added: m.added, removed: m.removed, sizes: [], size: '', qty: 1, noFmt: true, setSize: function(){}, setQty: function(){}, total: function(){ return ssSumExtra(m.added); }, sync: function(){}, label: '✅ Fatto · ' + GM[G.mode].fr + ' ' + p.name, ok: function(){ ssClose(); }}; };
   ssOpen('half');
   var sr = document.getElementById('ssRoot');
   if(sr){ sr.style.zIndex = '2147483300'; var so = new MutationObserver(function(){ if(sr.classList.contains('hidden')){ sr.style.zIndex = ''; so.disconnect(); ss.halfCtx = null; ss.mode = 'menu'; drawG(); } }); so.observe(sr, {attributes: true, attributeFilter: ['class']}); return; }
  }catch(e){ console.warn('[bp] half->ss, uso il selettore vecchio', e); }
 }
 openIngPicker({tab: 'extra', product: p, baseIngs: parseIngredients(p.description), added: m.added, removed: m.removed, sizeLabel: GM[G.mode].fr + ' · ' + p.name, confirmText: '✅ Fatto', onChange: function(){}, onConfirm: function(){ drawG(); }});
 var r = document.getElementById('pkRoot');
 if(r){ r.style.zIndex = '2147483300'; var mo = new MutationObserver(function(){ if(r.classList.contains('hidden')){ r.style.zIndex = ''; mo.disconnect(); drawG(); } }); mo.observe(r, {attributes: true, attributeFilter: ['class']}); }
 }
 /* foto reale della pizza (stessa del menu principale: foto caricata / incorporata / image_url / piastrella) */
 function gPic(p){
 var u = ''; try{ if(window.bpPhotoSrc) u = window.bpPhotoSrc(p) || ''; }catch(e){}
 if(!u){ try{ var t = document.querySelector('#bpmGrid .bpm-tile[data-id="' + String(p.id).replace(/"/g, '') + '"] .bpm-bg img'); if(t && t.src) u = t.src; }catch(e){} }
 if(!u && p && p.image_url && /^https?:/i.test(String(p.image_url))) u = String(p.image_url);
 return u;
 }
 function gPicAttr(u){ return String(u).replace(/&/g, '&amp;').replace(/"/g, '%22').replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/\s/g, '%20'); }
 function gThumb(p){
 var u = gPic(p);
 return '<span class="ph"><i>🍕</i>' + (u ? '<img src="' + gPicAttr(u) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">' : '') + '</span>';
 }
 var GMK = ['mm', 'g3', 'g4']; /* «2 gusti» uguale a «Metà metà»: tolto dalla scelta */
  /* ===== v2 · Pizza a gusti: schermata unica (fette visive + scelta immediata) ===== */
  function gEmptyIdx(){ var r = []; G.slots.forEach(function(p, i){ if(!p) r.push(i); }); return r; }
  function gFirstEmpty(from){ var n = G.slots.length; from = from || 0; for(var k = 0; k < n; k++){ var i = (from + k) % n; if(!G.slots[i]) return i; } return -1; }
  /* sceglie la pizza per la fetta attiva, poi passa da solo alla prossima fetta vuota; con «Riempi i restanti» riempie tutte le vuote */
  function gChoose(p){
    var i = G.pick, n = G.slots.length;
    if(i == null || i < 0 || i >= n){ flash('👆 Tocca prima una fetta · المس شريحة الأول', true); return false; }
    if(G.fill === true){
      var t = gEmptyIdx(); if(t.indexOf(i) < 0) t.push(i);
      t.forEach(function(j){ if(!G.slots[j] || String(G.slots[j].id) !== String(p.id)) G.mods[j] = null; G.slots[j] = p; });
      G.fill = false;
    } else gSetSlot(i, p, false);
    if(G.q) G._rs = true;
    try{ if(G.q && G._vq && typeof gemAliasSet === 'function'){ var tp = gSearch(G.q)[0]; if(tp && String(tp.id) !== String(p.id)) gemAliasSet(G.q, p.id); } }catch(_){}
    G._vq = false;
    G.priceOv = null; G.pick = gFirstEmpty(i + 1); G.q = '';
    return true;
  }
  function gDup(i, src){
    if(src == null) src = i - 1; if(src < 0 || !G.slots[src] || src === i) return;
    var sp = G.slots[src], sm = G.mods[src];
    G.slots[i] = sp; G.mods[i] = sm ? {added: new Set(sm.added), removed: new Set(sm.removed), other: (sm.other || []).slice()} : null;
    G.priceOv = null; G.pick = gFirstEmpty(i + 1);
  }
  function gClr(i){ G.slots[i] = null; G.mods[i] = null; G.priceOv = null; G.pick = i; }
  function gTop(){
    var f = {}; try{ f = salesFreq(); }catch(e){}
    var l = pizzaList().slice();
    l.sort(function(a, b){ return (f[String(b.name).toLowerCase()] || 0) - (f[String(a.name).toLowerCase()] || 0); });
    return l.slice(0, 10);
  }
  function gTile(p){
    var ing = parseIngredients(p.description).join(', ');
    return '<button type="button" class="bp36-pi" data-gp="' + E(String(p.id)) + '">' + gThumb(p) + '<span class="nm"><b>' + E(p.name) + '</b><small>' + E(ing) + '</small></span><b>' + eur(pkSizePrice(p, G.size)) + '</b></button>';
  }
  /* b38.28: prima il nome (uguale, inizia con, parola, contiene), poi chi lo ha solo fra gli ingredienti */
  function gRank(p, q){ var n = ingNorm(p.name); return n === q ? 0 : n.indexOf(q) === 0 ? 1 : (' ' + n).indexOf(' ' + q) >= 0 ? 2 : n.indexOf(q) >= 0 ? 3 : 4; }
  function gListHtml(){
    var q = ingNorm(G.q || '');
    var list = q ? gSearch(G.q) : pizzaList();
    return list.map(gTile).join('') + (list.length ? '' : '<div class="bp36-empty" style="grid-column:1/-1">Nessuna pizza trovata</div>');
  }
  function gRefreshList(){
    var o = document.getElementById('bp36G'); if(!o) return;
    var g = $('.g1-grid', o); if(g) g.innerHTML = gListHtml();
    var t = $('.g1-top10', o); if(t) t.classList.toggle('off', !!G.q);
  }
  function gModShort(i){ var t = gModTxt(i).trim(); return t ? t.replace(/^\[|\]$/g, '') : ''; }
  function gSliceHtml(p, i, n){
    var act = (G.pick === i), pic = p ? gPic(p) : '';
    var cls = 'g1-sl' + (p ? ' has' : '') + (act ? ' act' : '') + (pic ? ' hasph' : '');
    var st = pic ? ' style="--ph:url(&quot;' + gPicAttr(pic) + '&quot;)"' : '';
    var h = '<div class="' + cls + '" data-slot="' + i + '" role="button" tabindex="0"' + st + '><span class="fr">' + (i + 1) + '/' + n + '</span>';
    if(p){
      var mt = gModShort(i), dis = gEmptyIdx().length ? '' : ' disabled';
      h += '<span class="nm"><b>' + E(p.name) + '</b><small>' + eur(pkSizePrice(p, G.size)) + (mt ? ' · ' + E(mt) : '') + '</small><small class="ing">' + E(parseIngredients(p.description).filter(function(x){ return !/^(pomodoro|mozzarella)$/i.test(String(x).trim()); }).join(', ')) + '</small></span>' +
        '<span class="acts"><button type="button" data-gmod="' + i + '" title="Senza / Extra">✏️<em> +/−</em></button><button type="button" data-gcp="' + i + '" title="Copia questa pizza in una fetta vuota"' + dis + '>📋</button><button type="button" data-gclr="' + i + '" title="Svuota">✕</button></span>';
    } else {
      h += '<span class="nm"><b>＋ ' + (act ? 'Scegli qui' : 'Scegli') + '</b><small>' + (act ? 'tocca una pizza ↓' : 'tocca la fetta') + '</small></span>';
      var srcs = []; G.slots.forEach(function(q, k){ if(q && k !== i) srcs.push(k); });
      if(srcs.length) h += '<span class="acts">' + srcs.map(function(k){ return '<button type="button" data-gdup="' + i + '" data-gsrc="' + k + '" title="Copia la fetta ' + (k + 1) + '">📋 <em>come </em>' + (k + 1) + '</button>'; }).join('') + '</span>';
    }
    return h + '</div>';
  }
  function gMoreHtml(price){
    var h = '<div class="g1-more"><div class="g1-mh"><b>⚙️ Note · Prezzo · Opzioni</b><button type="button" class="secondary" data-gmoreback>✕</button></div>';
    h += '<input class="bp36-in" data-gnote placeholder="📝 Note (es. ben cotta, senza cipolla)" value="' + E(G.note) + '">';
    if(G.edit){
      var au = gAuto();
      h += '<label class="bp36-note" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0">✏️ Prezzo unitario · السعر (€)<input class="bp36-in" type="number" step="0.10" min="0" inputmode="decimal" data-gprice value="' + (price == null ? '' : price) + '" style="flex:1 1 120px">' + (G.priceOv != null ? '<button type="button" class="secondary btn-sm" data-gauto>↺ Auto' + (au == null ? '' : ' ' + eur(au)) + '</button>' : '') + '</label>';
    }
    if(isMgr()){
      var c = C.gusti;
      h += '<details class="bp36-card"><summary style="font-weight:850;cursor:pointer">⚙️ Prezzi delle pizze a gusti</summary><div class="bp36-note" style="margin:6px 0">Per ogni tipo scegli come calcolare il prezzo e un eventuale supplemento. «Prezzo fisso» usa il valore indicato (se 0, usa il prezzo più alto).</div>' +
      GMK.map(function(k){
        return '<div class="bp36-card" style="background:var(--bp-card,#fff)"><b>' + GM[k].btn + '</b>' + modeSel(c.rule[k], RULES, 'data-gr="' + k + '"') +
        '<div class="bp36-g2">' + SIZES.map(function(s){ return '<label class="bp36-note">Supplemento ' + s + ' (€)<input class="bp36-in" type="number" step="0.10" min="0" data-gsup="' + k + '|' + s + '" value="' + (num(c.sup[k][s]) || '') + '"></label>'; }).join('') +
        SIZES.map(function(s){ return '<label class="bp36-note">Prezzo fisso ' + s + ' (€)<input class="bp36-in" type="number" step="0.10" min="0" data-gfx="' + k + '|' + s + '" value="' + (num(c.fixed[k][s]) || '') + '"></label>'; }).join('') + '</div></div>';
      }).join('') + '<div class="bp36-note" data-b36st></div></details>';
    }
    return h + '</div>';
  }
  function drawG(){
    var o = ensureOv('bp36G', '🍕 Pizza a gusti · بيتزا متعددة'); if(o.classList.contains('hidden')) return;
    $('h3', o).textContent = G.edit ? '✏️ Modifica pizza a gusti · تعديل البيتزا' : '🍕 Pizza a gusti · بيتزا متعددة';
    $('.bp36-tabs', o).innerHTML = '';
    var b = $('.bp36-body', o), ft = $('.bp36-ft', o), h = '';
    b.classList.add('g1');
    if(G.mode === 'g2') G.mode = 'mm';
    var m = G.mode, n = GM[m].n, ok = maxiOk(); if(G.size === 'Maxi' && !ok) G.size = 'Normale';
    if(G.pick >= n) G.pick = gFirstEmpty(0);
    var price = gPrice(), emp = gEmptyIdx().length;
    /* parte alta fissa: tipo + formato + fette */
    h += '<div class="g1-top"><div class="g1-bar"><div class="g1-modes">' + GMK.map(function(k){
      return '<button type="button" data-gm="' + k + '" class="' + (m === k ? 'on' : '') + '"><b>' + GM[k].fr + '</b><span>' + (k === 'mm' ? 'Metà<i> metà</i>' : GM[k].n + ' gusti') + '</span></button>';
    }).join('') + '</div><div class="g1-sizes">' + SIZES.map(function(s){
      var dis = s === 'Maxi' && !ok;
      return '<button type="button" data-gs="' + s + '" class="' + (G.size === s && !G.baby ? 'on' : '') + '"' + (dis ? ' disabled' : '') + '>' + (s === 'Maxi' ? 'Maxi' : 'Normale') + '</button>' + (s === 'Normale' ? '<button type="button" data-gb="1" class="' + (G.baby ? 'on' : '') + '">👶 Baby</button>' : '');
    }).join('') + '</div></div>';
    h += '<div class="g1-sizes g1-dough" style="margin:6px 0 2px;flex-wrap:wrap">' + [['i', '🌾 Integrale'], ['g', '🌾 Senza glutine'], ['l', '🥛 Senza lattosio']].map(function(d){
      var on = gDoughOn(d[0]), pr = ingPrice(gDoughName(d[0])), dis = d[0] === 'g' && G.size === 'Maxi';
      return '<button type="button" data-gd="' + d[0] + '" class="' + (on ? 'on' : '') + '"' + (dis ? ' disabled' : '') + '>' + d[1] + (pr > 0 ? ' <small>+' + eur(pr) + '</small>' : '') + '</button>';
    }).join('') + '</div>';
    h += '<div class="g1-slices n' + n + '">' + G.slots.map(function(p, i){ return gSliceHtml(p, i, n); }).join('') + '</div>';
    if(emp >= 2) h += '<button type="button" class="g1-fill' + (G.fill ? ' on' : '') + '" data-gfill>⚡ Riempi i restanti · املأ كل الشرائح الفارغة ' + (G.fill ? '✓ (tocca una pizza)' : '') + '</button>';
    h += '</div>';
    /* parte bassa: ricerca + più vendute + griglia (oppure pannello note/prezzo) */
    h += '<div class="g1-pick">';
    if(G.more){ h += gMoreHtml(price); }
    else {
      h += '<div class="g1-srch"><input class="bp36-in" data-gq placeholder="' + (G.mic ? '🎤 Parla… · تكلّم' : (G.micMsg || '🔍 Cerca pizza · ابحث')) + '" value="' + E(G.q) + '"><button type="button" class="secondary' + (G.mic ? ' on' : '') + '" data-gmic title="Voce · إدخال صوتي" aria-label="Voce">🎤</button><button type="button" class="secondary" data-gqclr aria-label="Pulisci">✕</button></div>';
      h += '<div class="g1-top10' + (G.q ? ' off' : '') + '">' + gTop().map(function(p){
        return '<button type="button" class="g1-chip" data-gp="' + E(String(p.id)) + '">' + gThumb(p) + '<span>' + E(p.name) + '</span></button>';
      }).join('') + '</div>';
      h += '<div class="g1-grid">' + gListHtml() + '</div>';
    }
    h += '</div>';
    var op = $('.g1-pick', b), st = op ? op.scrollTop : 0, ot = $('.g1-top10', b), sl = ot ? ot.scrollLeft : 0, keep = !G._rs; G._rs = false;
    b.innerHTML = h;
    var np = $('.g1-pick', b); if(np && st && keep) np.scrollTop = st;
    var nt = $('.g1-top10', b); if(nt && sl) nt.scrollLeft = sl;
    var left = n - G.slots.filter(Boolean).length;
    var tot = price == null ? '—' : eur(price * G.qty);
    ft.innerHTML = '<span class="bp36-qty"><button type="button" data-gq2="-1">−</button><b>' + G.qty + '</b><button type="button" data-gq2="1">＋</button></span>' +
      '<button type="button" class="secondary g1-mb' + (G.more ? ' on' : '') + '" data-gmore title="Note · Prezzo">⋯</button>' +
      (G.edit
        ? '<button type="button" class="green" data-gsave' + (price == null ? ' disabled' : '') + '>✅ Conferma · ' + tot + '</button>'
        : '<button type="button" class="green" data-gadd' + (price == null ? ' disabled' : '') + '>' + (price == null ? 'Scegli ancora ' + left + (left > 1 ? ' fette' : ' fetta') : '🛒 Aggiungi · ' + tot) + '</button>');
    paintStatus();
  }
 function openG(){
 var o = ensureOv('bp36G', '🍕 Pizza a gusti · بيتزا متعددة'); o.classList.remove('hidden'); document.body.style.overflow = 'hidden';
 if(G.edit) resetG();
 G.q = ''; G.more = false; G.fill = false; G.pick = gFirstEmpty(0); drawG();
 }
 function gSz(){ return (G.baby && G.size !== 'Maxi') ? 'Baby' : G.size; } /* b38.72: Baby = prezzo/ingredienti del Normale, riga con size Baby */
 function resetG(){
 G.baby = false; G.edit = null; G.priceOv = null; G.menuAdd = 0; G.mode = 'mm'; G.size = 'Normale';
 G.slots = [null, null]; G.mods = []; G.dough = {}; G.qty = 1; G.note = ''; G.pick = -1; G.q = '';
 }
  /* da una pizza normale: la mette nella fetta 1 e lascia la fetta 2 attiva */
  function startG(p, mode, size, add, rem){
    if(!p){ openG(); return; }
    resetG(); setMode(GMK.indexOf(mode) >= 0 ? mode : 'mm');
    G.size = (size === 'Maxi' && hasMaxi(p)) ? 'Maxi' : 'Normale'; G.baby = (size === 'Baby');
    G.slots[0] = p; var ad = new Set(add || []), rm = new Set(rem || []);
    if(ad.size || rm.size) G.mods[0] = {added: ad, removed: rm, other: []};
    G.q = ''; G.more = false; G.fill = false; G.pick = gFirstEmpty(1);
    var o = ensureOv('bp36G', '🍕 Pizza a gusti · بيتزا متعددة'); o.classList.remove('hidden'); document.body.style.overflow = 'hidden';
    drawG();
  }
  function gFind(nm){
 var n = ingNorm(nm), i, l = pizzaList();
 for(i = 0; i < l.length; i++) if(ingNorm(l[i].name) === n) return l[i];
 l = getActiveMenu();
 for(i = 0; i < l.length; i++) if(ingNorm(l[i].name) === n) return l[i];
 return null;
 }
 /* apre la schermata Pizza a gusti con i dati già salvati nella riga del carrello */
 function openGEdit(key){
 var it = cart.get(key); if(!it) return false;
 var g = null; try{ g = bpGustiInfo(it.name); }catch(e){ g = null; }
 if(!g || !g.parts || g.parts.length < 2) return false;
 var lab = String(g.label || ''), dm = lab.match(/(\d)/), np = g.parts.length;
 var mode = /metà/i.test(lab) ? 'mm' : (dm && GM['g' + dm[1]] && GM['g' + dm[1]].n === np ? 'g' + dm[1] : (np === 3 ? 'g3' : np === 4 ? 'g4' : 'g2'));
 if(GM[mode].n !== np) mode = np === 3 ? 'g3' : np === 4 ? 'g4' : 'g2';
 resetG();
 G.mode = mode; G.size = it.size === 'Maxi' ? 'Maxi' : 'Normale'; G.baby = /baby/i.test(String(it.size || '')); G.qty = Math.max(1, Number(it.qty) || 1); G.note = String(it.itemNote || '');
 var miss = [];
 G.slots = g.parts.map(function(nm){ var p = gFind(nm); if(!p) miss.push(nm); return p; });
 G.mods = g.parts.map(function(nm, i){
 var m = {added: new Set(), removed: new Set(), other: []};
 ((g.mods && g.mods[i]) || []).forEach(function(t){
 if(/^senza\s+/i.test(t)) m.removed.add(t.replace(/^senza\s+/i, '').trim());
 else if(t.charAt(0) === '+') m.added.add(t.replace(/^\+\s*/, '').trim());
 else m.other.push(t);
 });
 return m;
 });
 G.menuAdd = it.menu ? num(window.bpMenuPrice || 3) : 0;
 G.edit = {key: key};
 var auto = gPrice();
 if(auto == null || Math.abs(num(it.price) - auto) > 0.005) G.priceOv = r2(num(it.price));
 var o = ensureOv('bp36G', '🍕 Pizza a gusti · بيتزا متعددة'); o.classList.remove('hidden'); document.body.style.overflow = 'hidden';
 drawG();
 if(miss.length) flash('⚠️ Gusto non trovato nel menu: ' + miss.join(', ') + ' · sceglilo di nuovo', true);
 return true;
 }
 /* salva le modifiche sulla STESSA riga del carrello (stessa posizione, niente duplicati) */
 function gSave(){
 var price = gPrice(); if(price == null || !G.edit) return;
 var oldKey = G.edit.key, old = cart.get(oldKey) || {};
 var m = G.mode, sel = G.slots.slice(), names = sel.map(function(p){ return p.name; }), fr = GM[m].fr;
 var name = 'Pizza ' + GM[m].label + ': ' + window.bpGroupGusti(names.map(function(n, i){ return n + gModTxt(i); }), names.length);
 var note = G.note.trim();
 var key = ['g', m, gSz(), sel.map(function(p){ return p.id; }).join('+'), note, name].join('|') + (G.priceOv != null ? '|p' + G.priceOv : '');
 var ni = Object.assign({}, old, {menu_id: null, name: name, category: old.category || sel[0].category || 'Pizza', baseDesc: '', size: gSz(), basePrice: price, extraPrice: 0, price: price, qty: G.qty, itemNote: note});
 var ex = (key !== oldKey) ? cart.get(key) : null;
 if(ex){ ex.qty += ni.qty; cart.delete(oldKey); }
 else if(key === oldKey){ cart.set(key, ni); }
 else {
 var ents = Array.from(cart.entries()); cart.clear();
 ents.forEach(function(e){ if(e[0] === oldKey) cart.set(key, ni); else cart.set(e[0], e[1]); });
 }
 renderCart(); closeOv('bp36G'); flash('✅ Pizza aggiornata · ' + name); resetG();
 }
 function gAdd(){
 var price = gPrice(); if(price == null) return;
 var m = G.mode, sel = G.slots.slice(), names = sel.map(function(p){ return p.name; });
 var fr = GM[m].fr, name = 'Pizza ' + GM[m].label + ': ' + window.bpGroupGusti(names.map(function(n, i){ return n + gModTxt(i); }), names.length);
 var key = ['g', m, gSz(), sel.map(function(p){ return p.id; }).join('+'), G.note.trim(), name].join('|'), ex = cart.get(key);
 if(ex) ex.qty += G.qty;
 else cart.set(key, {menu_id: null, name: name, category: sel[0].category || 'Pizza', baseDesc: '', size: gSz(), basePrice: price, extraPrice: 0, price: price, qty: G.qty, removedIngs: [], addedIngs: [], itemNote: G.note.trim()});
 renderCart(); closeOv('bp36G'); flash('✅ ' + name);
 G.slots = G.slots.map(function(){ return null; }); G.mods = []; G.qty = 1; G.note = '';
 }
 /* v97: aggiunge al carrello una «Pizza metà metà» da testo/voce (stessa riga e stesso prezzo di gAdd, senza aprire la finestra) */
 window.bpHalfAdd = function(parts, qty, size){
  var sv = {mode: G.mode, slots: G.slots, mods: G.mods, size: G.size, qty: G.qty, note: G.note, priceOv: G.priceOv, menuAdd: G.menuAdd};
  try{
   var __md = parts.length === 2 ? 'mm' : 'g' + parts.length; G.mode = __md; G.slots = parts.map(function(x){ return x.p; }); G.size = size || 'Normale'; G.priceOv = null; G.menuAdd = 0; G.note = '';
   G.mods = parts.map(function(x){ return ((x.rem && x.rem.length) || (x.add && x.add.length)) ? {added: new Set(x.add || []), removed: new Set(x.rem || []), other: []} : null; });
   if(G.size === 'Maxi' && !maxiOk()) G.size = 'Normale';
   var price = gPrice(); if(price == null) return false;
   var sel = G.slots.slice(), names = sel.map(function(p){ return p.name; }), fr = GM[__md].fr;
   var name = 'Pizza ' + GM[__md].label + ': ' + window.bpGroupGusti(names.map(function(n, i){ return n + gModTxt(i); }), names.length);
   var __sn = ''; try{ __sn = window.bpSplitNote ? window.bpSplitNote(parts) : ''; }catch(e){}
   var key = ['g', __md, G.size, sel.map(function(p){ return p.id; }).join('+'), __sn, name].join('|'), ex = cart.get(key);
   if(ex) ex.qty += (qty || 1);
   else cart.set(key, {menu_id: null, name: name, category: sel[0].category || 'Pizza', baseDesc: '', size: G.size, basePrice: price, extraPrice: 0, price: price, qty: (qty || 1), removedIngs: [], addedIngs: [], itemNote: __sn});
   return true;
  } finally { G.mode = sv.mode; G.slots = sv.slots; G.mods = sv.mods; G.size = sv.size; G.qty = sv.qty; G.note = sv.note; G.priceOv = sv.priceOv; G.menuAdd = sv.menuAdd; }
 };
 /* ===== Voce: cerca/scegli il gusto parlando (vale per ogni gusto 1-4) ===== */
 var gRec = null;
 function gMicStop(){ var r = gRec; gRec = null; G.mic = false; if(r){ try{ r.onresult = r.onerror = r.onend = null; r.abort ? r.abort() : r.stop(); }catch(_){} } }
 function gVoiceClean(s){
 return String(s || '').toLowerCase().replace(/[.,;:!?'"]/g, ' ')
 .replace(/\b(pizza|pizze|gusto|gusti|numero|uno|due|tre|quattro|per favore|grazie|con|la|il|lo)\b/g, ' ')
 .replace(/\s+/g, ' ').trim();
 }
 function gMatches(q){
 return gWords(q).length ? gSearch(q) : pizzaList();
 }
 /* b38.364: ricerca gusti = stessa logica della pagina ordini online: parole in qualsiasi ordine, errori di riconoscimento vocale (distanza di Levenshtein, parole spezzate), nomi appresi (gemAliasLoad) e prima la ricetta uguale a quello che si dice (prosciutto funghi -> Regina) */
 var GSTOP = {di:1, e:1, con:1, la:1, il:1, lo:1, le:1, i:1, gli:1, un:1, una:1, uno:1, al:1, alla:1, del:1, della:1, pizza:1, pizze:1, gusto:1, gusti:1, per:1, favore:1, grazie:1, vorrei:1, voglio:1, metti:1, mettere:1};
 var GBASE = /^(pomodoro|salsa di pomodoro|mozzarella|fior di latte|passata)$/;
 function gWords(s){ return ingNorm(s || '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean); }
 function gStem(w){ return w.length >= 5 ? w.replace(/[aeiou]+$/, '') : w; }
 function gLev(a, b){ var m = a.length, n = b.length, d = [], i, j; for(i = 0; i <= m; i++){ d[i] = [i]; } for(j = 1; j <= n; j++) d[0][j] = j; for(i = 1; i <= m; i++) for(j = 1; j <= n; j++) d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a.charAt(i-1) === b.charAt(j-1) ? 0 : 1)); return d[m][n]; }
 function gMatchTk(list, tk){
 var st = tk.map(gStem), out = [];
 list.forEach(function(p){
 var nm = ingNorm(p.name), hay = nm + ' ' + ingNorm(p.description || ''), sc = 0, i;
 for(i = 0; i < st.length; i++){ var k = st[i]; if(hay.indexOf(k) < 0) return; sc += nm.indexOf(k) >= 0 ? 3 : 1; if(nm.indexOf(k) === 0) sc += 2; }
 var ex = 0, hit = 0;
 try{ parseIngredients(p.description).forEach(function(g){ var n = ingNorm(g); if(GBASE.test(n)) return; if(st.some(function(k){ return n.indexOf(k) >= 0; })) hit++; else ex++; }); }catch(_){}
 if(hit) sc += ex ? -Math.min(ex, 9) : 50;
 out.push([sc, p]);
 });
 return out;
 }
 function gFixTk(list, tk){
 var vs = {}, v = [];
 list.forEach(function(p){ gWords((p.name || '') + ' ' + (p.description || '')).forEach(function(x){ if(x.length >= 4 && !GSTOP[x] && !vs[x]){ vs[x] = 1; v.push(x); } }); });
 function best(t){ if(t.length < 4 || vs[t] || vs[gStem(t)]) return null; var b = null, bd = 99, mx = t.length >= 8 ? 2 : 1; v.forEach(function(x){ if(Math.abs(x.length - t.length) > mx) return; var d = gLev(t, x); if(d <= mx && d < bd){ bd = d; b = x; } }); return b; }
 var out = [], i = 0;
 while(i < tk.length){
 var t = tk[i], j = null;
 if(i + 1 < tk.length && t.length >= 2 && tk[i+1].length >= 2){ var jn = t + tk[i+1]; if(vs[jn] || best(jn)) j = vs[jn] ? jn : best(jn); }
 if(j){ out.push(j); i += 2; continue; }
 out.push(best(t) || t); i++;
 }
 return out;
 }
 function gAliasProd(q){
 try{
 if(typeof gemAliasLoad !== 'function') return null;
 var m = gemAliasLoad(), nq = ' ' + gWords(q).join(' ') + ' ', best = null, bl = 0;
 Object.keys(m).forEach(function(k){
 var id = String(m[k] == null ? '' : m[k]); if(!id || id.indexOf('ing:') === 0 || id.indexOf('txt:') === 0) return;
 var kk = gWords(k).join(' '); if(kk.length < 3) return;
 if(nq.indexOf(' ' + kk + ' ') >= 0 && kk.length > bl){ best = id; bl = kk.length; }
 });
 if(!best) return null;
 return pizzaList().filter(function(p){ return String(p.id) === best; })[0] || null;
 }catch(_){ return null; }
 }
 var gLastExact = false;
 function gSearch(q){
 gLastExact = false;
 var list = pizzaList(), raw = gWords(q), tk = raw.filter(function(x){ return !GSTOP[x]; });
 if(!tk.length) tk = raw; if(!tk.length) return list;
 var out = gMatchTk(list, tk);
 if(!out.length){ var fx = gFixTk(list, tk); if(fx.join(' ') !== tk.join(' ')) out = gMatchTk(list, fx); }
 out.sort(function(a, b){ return b[0] - a[0] || String(a[1].name).localeCompare(String(b[1].name), 'it'); });
 var res = out.map(function(x){ return x[1]; }), al = gAliasProd(q);
 if(out.length && out[0][0] >= 50 && (out.length < 2 || out[1][0] < 50)) gLastExact = true;
 if(al) gLastExact = true;
 if(al){ res = res.filter(function(x){ return String(x.id) !== String(al.id); }); res.unshift(al); }
 return res;
 }

 /* imposta il gusto i; se attivo "riempi", copia lo stesso gusto anche negli altri slot ancora vuoti */
 function gSetSlot(i, p, fillEmpty){
 if(!G.slots[i] || String(G.slots[i].id) !== String(p.id)) G.mods[i] = null;
 G.slots[i] = p; G.priceOv = null;
 if(fillEmpty && G.fill === true){ for(var j = 0; j < G.slots.length; j++){ if(!G.slots[j]){ G.slots[j] = p; G.mods[j] = null; } } }
 }
 /* miglior pizza per un testo parlato: nome esatto > inizia con > contiene (solo se univoco) > ingredienti (solo se univoco) */
 function gBestMatch(q){
 q = ingNorm(q || ''); if(!q) return null;
 var l = pizzaList(), a;
 a = l.filter(function(p){ return ingNorm(p.name) === q; }); if(a.length === 1) return a[0];
 a = l.filter(function(p){ return ingNorm(p.name).indexOf(q) === 0; }); if(a.length === 1) return a[0];
 a = l.filter(function(p){ return ingNorm(p.name).indexOf(q) >= 0; }); if(a.length === 1) return a[0];
 a = l.filter(function(p){ return ingNorm(p.name + ' ' + (p.description || '')).indexOf(q) >= 0; }); if(a.length === 1) return a[0];
 /* b38.365: ricetta uguale / nome appreso / errore di riconoscimento: stessa ricerca della lista */
 a = gSearch(q); if(a.length === 1 || (a.length && gLastExact)) return a[0];
 return null;
 }
 /* "3 tonno e cipolla 1 margherita" / "tre tonno e una margherita" / "tutti margherita" -> [{n, name}] oppure null */
 function gVoiceMulti(raw){
 var NUM = {un: 1, uno: 1, una: 1, 1: 1, due: 2, 2: 2, tre: 3, 3: 3, quattro: 4, 4: 4, tutti: 99, tutte: 99, tutto: 99};
 var t = String(raw || '').toLowerCase().replace(/[.,;:!?'"]/g, ' ').replace(/\b(\d)\s*x\b/g, '$1 ').replace(/\s+/g, ' ').trim();
 if(!t) return null;
 var toks = t.split(' '), out = [], cur = null;
 toks.forEach(function(w){
 if(NUM[w] != null){ cur = {n: NUM[w], words: []}; out.push(cur); }
 else if(cur) cur.words.push(w);
 });
 if(!out.length) return null;
 var res = [];
 for(var i = 0; i < out.length; i++){
 var txt = out[i].words.join(' ').replace(/\b(quarti|quarto|di|del|della|pizza|pizze|gusto|gusti|con|la|il|lo|per favore|grazie)\b/g, ' ').replace(/\s+/g, ' ').replace(/^(e\s+)+|(\s+e)+$/g, '').trim();
 var p = gBestMatch(txt);
 if(!p) return null;
 res.push({n: out[i].n, p: p});
 }
 return res;
 }
 function gMicStart(){
 var SRc = window.SpeechRecognition || window.webkitSpeechRecognition;
 if(!SRc){ G.micMsg = '🎤 Voce non supportata · غير مدعوم'; drawG(); return; }
 gMicStop();
 var r = new SRc(), finalTxt = '', rawFinal = '';
 r.lang = 'it-IT'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 3;
 gRec = r; G.mic = true; G.micMsg = ''; G.q = ''; drawG();
 r.onresult = function(ev){
 if(gRec !== r) return;
 var txt = '', fin = false;
 for(var i = ev.resultIndex; i < ev.results.length; i++){ txt += ev.results[i][0].transcript + ' '; if(ev.results[i].isFinal) fin = true; }
 var q = gVoiceClean(txt);
 if(fin){ finalTxt = q; rawFinal = (rawFinal + ' ' + txt).trim(); }
 if(q){ G.q = q; G._vq = true; G._focus = false; G._rs = true; drawG(); }
 };
 r.onerror = function(ev){
 if(gRec !== r) return;
 var er = ev && ev.error;
 G.micMsg = (er === 'not-allowed' || er === 'service-not-allowed') ? '🎤 Consenti il microfono · اسمح بالميكروفون' : (er === 'no-speech' ? '🎤 Non ho sentito · ما سمعتش' : '🎤 Errore voce · خطأ');
 };
 r.onend = function(){
 if(gRec !== r) return;
 gRec = null; G.mic = false;
 /* se resta un solo gusto compatibile, lo scelgo subito */
 var multi = rawFinal ? gVoiceMulti(rawFinal) : null;
 if(multi && multi.length){
 var tot = multi.reduce(function(a, x){ return a + (x.n === 99 ? 0 : x.n); }, 0), hasAll = multi.some(function(x){ return x.n === 99; });
 /* b38.365: «una X» / «due X e una Y» riempie a partire dalla fetta attiva (G.pick); se non ci stanno, usa solo le fette vuote e non cancella quelle gia' scelte */
 var st0 = G.pick >= 0 ? G.pick : gFirstEmpty(0); if(st0 < 0) st0 = 0;
 var tg = [], ns = G.slots.length, kk;
 if(hasAll){ for(kk = 0; kk < ns; kk++) tg.push(kk); }
 else if(tot <= ns - st0){ for(kk = st0; kk < st0 + tot; kk++) tg.push(kk); }
 else { for(kk = 0; kk < ns; kk++){ var jj = (st0 + kk) % ns; if(!G.slots[jj]) tg.push(jj); } }
 if(tg.length){
 var ti = 0;
 multi.forEach(function(x){
 var cnt = x.n === 99 ? (tg.length - ti) : x.n;
 for(var k = 0; k < cnt && ti < tg.length; k++, ti++){ var idx = tg[ti]; if(!G.slots[idx] || String(G.slots[idx].id) !== String(x.p.id)) G.mods[idx] = null; G.slots[idx] = x.p; }
 });
 G.priceOv = null; G.pick = gFirstEmpty(0); G.q = ''; drawG(); return;
 }
 }
 var m = finalTxt ? gMatches(finalTxt) : [];
 if((m.length === 1 || (m.length && gLastExact)) && G.pick >= 0){
 gChoose(m[0]); G.q = '';
 }
 drawG();
 };
 try{ r.start(); }catch(_){ gRec = null; G.mic = false; G.micMsg = '🎤 Errore voce · خطأ'; drawG(); }
 }
 document.addEventListener('click', function(e){
 var o = document.getElementById('bp36G'); if(!o || o.classList.contains('hidden') || !o.contains(e.target)) return;
 var t;
 if(e.target.closest('[data-gmic]')){ if(G.mic) gMicStop(), drawG(); else gMicStart(); return; }
 if((t = e.target.closest('[data-gm]'))){ setMode(t.getAttribute('data-gm')); G.priceOv = null; G.pick = gFirstEmpty(0); drawG(); return; }
 if((t = e.target.closest('[data-gb]'))){ G.size = 'Normale'; G.baby = !G.baby; G.priceOv = null; drawG(); return; }
 if((t = e.target.closest('[data-gd]'))){ if(!t.disabled){ var dk = t.getAttribute('data-gd'); gDoughSet(dk, !gDoughOn(dk)); G.priceOv = null; drawG(); } return; }
 if((t = e.target.closest('[data-gs]'))){ if(!t.disabled){ G.size = t.getAttribute('data-gs'); G.baby = false; G.priceOv = null; if(G.size === 'Maxi' && gDoughOn('g')) gDoughSet('g', false); drawG(); } return; }
 if((t = e.target.closest('[data-gcp]'))){ if(!t.disabled){ var gs = Number(t.getAttribute('data-gcp')), gt = (G.pick >= 0 && !G.slots[G.pick]) ? G.pick : gFirstEmpty(gs + 1); if(gt >= 0){ gDup(gt, gs); drawG(); } } return; }
 if((t = e.target.closest('[data-gdup]'))){ if(!t.disabled){ var ds = t.getAttribute('data-gsrc'); gDup(Number(t.getAttribute('data-gdup')), ds == null ? null : Number(ds)); drawG(); } return; }
  if((t = e.target.closest('[data-gclr]'))){ gClr(Number(t.getAttribute('data-gclr'))); drawG(); return; }
  if(e.target.closest('[data-gmore]')){ G.more = !G.more; drawG(); return; }
  if(e.target.closest('[data-gmoreback]')){ G.more = false; drawG(); return; }
  if(e.target.closest('[data-gqclr]')){ G.q = ''; gRefreshList(); var qi = document.querySelector('#bp36G [data-gq]'); if(qi) qi.value = ''; return; }
  if((t = e.target.closest('[data-gmod]'))){ gOpenMod(Number(t.getAttribute('data-gmod'))); return; }
 if((t = e.target.closest('[data-slot]'))){ G.pick = Number(t.getAttribute('data-slot')); drawG(); return; }
 if(e.target.closest('[data-gfill]')){ G.fill = !G.fill; drawG(); return; }
 if((t = e.target.closest('[data-gcopy]'))){
 var si = Number(t.getAttribute('data-gcopy')), sp = G.slots[si];
 if(sp){ var sm = G.mods[si];
 for(var j = 0; j < G.slots.length; j++){ if(j === si) continue; G.slots[j] = sp;
 G.mods[j] = sm ? {added: new Set(sm.added), removed: new Set(sm.removed), other: (sm.other || []).slice()} : null; }
 G.priceOv = null; drawG(); }
 return;
 }
 if(e.target.closest('[data-gback]')){ gMicStop(); G.pick = -1; drawG(); return; }
 if(window.__bpGLpHit){ window.__bpGLpHit = false; if(e.target.closest('[data-gp]')) return; }
 if((t = e.target.closest('[data-gp]'))){
 var id = t.getAttribute('data-gp'), p = pizzaList().filter(function(x){ return String(x.id) === id; })[0];
 if(p) gChoose(p); drawG(); return;
 }
 if((t = e.target.closest('[data-gq2]'))){ G.qty = Math.max(1, Math.min(50, G.qty + Number(t.getAttribute('data-gq2')))); drawG(); return; }
 if(e.target.closest('[data-gadd]')){ gAdd(); return; }
 if(e.target.closest('[data-gsave]')){ gSave(); return; }
 if(e.target.closest('[data-gauto]')){ G.priceOv = null; drawG(); return; }
 });
/* b38.346: tocco lungo su una pizza della lista = la mette nella fetta attiva e apre la STESSA finestra Personalizza (gOpenMod) */
 (function(){
 var tm = null, sx = 0, sy = 0, tt = null;
 document.addEventListener('pointerdown', function(e){
  var o = document.getElementById('bp36G'); if(!o || o.classList.contains('hidden') || !o.contains(e.target)) return;
  var t = e.target.closest && e.target.closest('[data-gp]'); if(!t || G.fill === true) return;
  sx = e.clientX; sy = e.clientY; tt = t; clearTimeout(tm);
  tm = setTimeout(function(){
   try{
    var id = tt.getAttribute('data-gp'), p = pizzaList().filter(function(x){ return String(x.id) === id; })[0]; if(!p) return;
    var i = G.pick; if(i == null || i < 0 || i >= G.slots.length){ flash('👆 Tocca prima una fetta · المس شريحة الأول', true); window.__bpGLpHit = true; return; }
    window.__bpGLpHit = true; try{ navigator.vibrate && navigator.vibrate(20); }catch(_){}
    gChoose(p); drawG(); gOpenMod(i);
   }catch(er){ console.warn('[bp] gusti long-press', er); }
  }, 480);
 }, true);
 document.addEventListener('pointermove', function(e){ if(Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10) clearTimeout(tm); }, true);
 ['pointerup', 'pointercancel'].forEach(function(n){ document.addEventListener(n, function(){ clearTimeout(tm); setTimeout(function(){ window.__bpGLpHit = false; }, 400); }, true); });
 document.addEventListener('contextmenu', function(e){ if(e.target.closest && e.target.closest('#bp36G [data-gp]')) e.preventDefault(); }, true);
 })();
 document.addEventListener('input', function(e){
 var o = document.getElementById('bp36G'); if(!o || o.classList.contains('hidden') || !o.contains(e.target)) return;
 var t = e.target;
 if(t.hasAttribute('data-gq')){ G.q = t.value; G._vq = false; gRefreshList(); var pk0 = o.querySelector('.g1-pick'); if(pk0) pk0.scrollTop = 0; return; }
 if(t.hasAttribute('data-gnote')){ G.note = t.value; return; }
 if(t.hasAttribute('data-gprice')){
 var v = String(t.value).trim(); G.priceOv = v === '' ? null : Math.max(0, r2(num(v)));
 var bt = $('[data-gsave]', o); if(bt){ var pp = gPrice(); bt.textContent = '✅ Conferma modifiche · ' + (pp == null ? '—' : eur(pp * G.qty)); bt.disabled = (pp == null); }
 return;
 }
 });
 document.addEventListener('change', function(e){
 var o = document.getElementById('bp36G'); if(!o || o.classList.contains('hidden') || !o.contains(e.target)) return;
 var t = e.target, k;
 if(t.hasAttribute('data-gprice')){ drawG(); return; }
 if((k = t.getAttribute('data-gr'))){ C.gusti.rule[k] = t.value; if(saveCfg()) drawG(); return; }
 if((k = t.getAttribute('data-gsup'))){ var a = k.split('|'); C.gusti.sup[a[0]][a[1]] = num(t.value); if(saveCfg()) drawG(); return; }
 if((k = t.getAttribute('data-gfx'))){ var b = k.split('|'); C.gusti.fixed[b[0]][b[1]] = num(t.value); if(saveCfg()) drawG(); return; }
 });

 /* ---------- acquisti ---------- */
 var UNITS = ['kg', 'g', 'pz', 'lt', 'cassa', 'conf.', 'busta'];
 var QUICK = {
 super: ['Farina', 'Olio', 'Sale', 'Zucchero', 'Salsa di pomodoro', 'Carta forno', 'Detersivo'],
 verdura: ['Pomodori', 'Cipolle', 'Funghi', 'Peperoni', 'Rucola', 'Insalata', 'Patate', 'Basilico', 'Melanzane'],
 latticini: ['Mozzarella', 'Fior di latte', 'Provola', 'Gorgonzola', 'Grana', 'Ricotta', 'Scamorza'],
 carne: ['Prosciutto cotto', 'Salame piccante', 'Wurstel', 'Kebab', 'Pollo', 'Pancetta', 'Salsiccia'],
 bibite: ['Coca Cola', 'Acqua', 'Fanta', 'Birra', 'Sprite'],
 farina: ['Farina 00', 'Lievito', 'Semola'],
 imball: ['Scatole pizza', 'Sacchetti', 'Tovaglioli', 'Vaschette'],
 altro: []
 };
 var P = {period: 'month', from: '', to: '', cat: 'all', q: '', F: null};
 var PAYS = [['cassa', '💵', 'Cassa'], ['tasca', '👤', 'Mia tasca'], ['carta', '💳', 'Carta/Banca'], ['credito', '🕓', 'Da pagare']];
 function catOf(k){ return C.pcats.filter(function(c){ return c.k === k; })[0] || {k: k, l: k || 'Altro', e: '✨'}; }
 function payOf(k){ return PAYS.filter(function(p){ return p[0] === k; })[0] || PAYS[0]; }
 function range(){
 var t = today(), p = P.period;
 if(p === 'today') return [t, t];
 if(p === 'yesterday'){ var y = addDays(t, -1); return [y, y]; }
 if(p === 'week') return [addDays(t, -6), t];
 if(p === 'month') return [t.slice(0, 8) + '01', t];
 if(p === 'year') return [t.slice(0, 5) + '01-01', t];
 if(p === 'custom') return [P.from || '0000-01-01', P.to || '9999-12-31'];
 return ['0000-01-01', '9999-12-31'];
 }
 function inRange(p, r){ return p.date >= r[0] && p.date <= r[1]; }
 function ensureTab(){
 var t = document.getElementById('purchasesTab'), app = document.getElementById('app'); if(t || !app) return t;
 t = document.createElement('div'); t.id = 'purchasesTab'; t.className = 'hidden'; app.appendChild(t); return t;
 }
 function filtered(){
 var r = range(), q = ingNorm(P.q || '');
 return purLive().filter(function(p){
 if(!inRange(p, r)) return false;
 if(P.cat !== 'all' && p.cat !== P.cat) return false;
 if(q){ var s = ingNorm([p.supplier, p.note, catOf(p.cat).l].concat((p.lines || []).map(function(l){ return l.n; })).join(' ')); if(s.indexOf(q) < 0) return false; }
 return true;
 }).sort(function(a, b){ return b.date.localeCompare(a.date) || (b._u || 0) - (a._u || 0); });
 }
 
