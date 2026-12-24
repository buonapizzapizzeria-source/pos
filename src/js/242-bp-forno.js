
(function(){
if(window.__bpOV) return;
var P = window.__pz, H = P && P.h; if(!H) return; window.__bpOV = 1;
var SLOT = 15 * 60000, DOM_LEAD = 10 * 60000;
var hasDoc = (typeof document !== 'undefined' && document && document.body);
var ov = null, timer = 0, openSlot = null;
function $(s, r){ if(!hasDoc) return null; return (r || document).querySelector(s); }
/* b38.493: السعة من bpOven (293) حسب اليوم والساعة، والماكسي بمساحتها الحقيقية */
function cap(ms){ var c = window.bpOven ? bpOven.cap(ms) : 12; return isFinite(c) ? c : 12; }
function U(i){ return Number(i.quantity || i.qty || 1) * (window.bpOven ? bpOven.unit(i.size) : 1); }
function r1(n){ return Math.round(n * 10) / 10; }
function dayStart(ms){ var d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); }
function slotOf(ms){ return Math.floor(ms / SLOT) * SLOT; }
function pad2(n){ return (n < 10 ? '0' : '') + n; }
function lab(ms){ return H.hhmm(ms); }

/* ---------- carico del forno: pizze ancora da fare per fascia ---------- */
function pend(o){ var d = H.doneArr(o), u = 0; H.pzLines(o).forEach(function(i, n){ if(d.indexOf(H.lineKey(i, n)) < 0) u += U(i); }); return r1(u); }
function ovenMs(o, now){
  var tg = H.targetMs(o), ds = H.dest(o), created = o.created_at ? new Date(o.created_at).getTime() : now, t;
  if(isNaN(tg.ms)) t = Math.max(now, created); else t = tg.ms - (ds.k === 'dom' ? DOM_LEAD : 0);
  return t < now ? now : t;
}
function load(dayMs, excludeId){
  var now = Date.now(), map = {}, queue = 0;
  H.allOrders().forEach(function(o){
    if(excludeId != null && String(o.id) === String(excludeId)) return;
    var s = H.stOf(o); if(s !== 'Nuovo' && s !== 'In preparazione') return;
    var u = pend(o); if(!u) return;
    var t = ovenMs(o, now); if(dayStart(t) !== dayMs) return;
    var k = slotOf(t), e = map[k] || (map[k] = {n: 0, list: []}); e.n = r1(e.n + u); e.list.push({o: o, u: u}); queue = r1(queue + u);
  });
  map.__queue = queue; return map;
}
function booked(map, s){ return (map[s] && map[s].n) || 0; }

/* ---------- ordine in corso (carrello) ---------- */
function cartPizzas(){ var n = 0; try{ cart.forEach(function(x){ try{ if(bpStation3(x.name) === 'pizza') n += U(x); }catch(e){} }); }catch(e){} return r1(n); }
function editingId(){ try{ return (typeof editingOrderId !== 'undefined' && editingOrderId) ? editingOrderId : null; }catch(e){ return null; } }
function selDay(){ try{ var cb = $('#orderIsScheduled'), dt = $('#orderScheduledDate'); if(cb && cb.checked && dt && dt.value){ var p = dt.value.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).getTime(); } }catch(e){} return dayStart(Date.now()); }
function selTime(){ try{ return getSelectedDeliveryTime(); }catch(e){ return 'Prima possibile'; } }
function isDom(){ var t = $('#type'); return !!(t && t.value === 'Consegna'); }
function selSlot(dayMs){
  var t = selTime(), m = /^(\d{2}):(\d{2})$/.exec(t), now = Date.now();
  if(!m) return slotOf(now);
  var d = new Date(dayMs); d.setHours(+m[1], +m[2], 0, 0);
  var ms = d.getTime() - (isDom() ? DOM_LEAD : 0); if(dayMs === dayStart(now) && ms < now) ms = now;
  return slotOf(ms);
}
function firstFree(map, from, n, dayMs){
  var end = dayMs + 24 * 3600000, need = Math.max(n, 1);
  for(var s = from; s < end; s += SLOT){ if(booked(map, s) + need <= cap(s)) return s; }
  return null;
}
function setTime(ms){ /* ms = inizio fascia; per il domicilio l'orario cliente è 10' dopo */
  var t = ms + (isDom() ? DOM_LEAD : 0), d = new Date(t), hh = pad2(d.getHours()), mm = pad2(d.getMinutes());
  var h = $('#deliveryHour'), m = $('#deliveryMinute'); if(!h || !m) return;
  h.value = hh; try{ onTimeHourChange(); }catch(e){}
  if(!Array.prototype.some.call(m.options, function(o){ return o.value === mm; })){ var op = document.createElement('option'); op.value = mm; op.textContent = ':' + mm; m.appendChild(op); }
  m.value = mm; try{ refreshTimeBtn(); }catch(e){}
  [h, m].forEach(function(x){ try{ x.dispatchEvent(new Event('change', {bubbles: true})); }catch(e){} });
}
function setAsap(){ var h = $('#deliveryHour'); if(!h) return; h.value = 'Prima possibile'; try{ onTimeHourChange(); }catch(e){} try{ refreshTimeBtn(); }catch(e){} try{ h.dispatchEvent(new Event('change', {bubbles: true})); }catch(e){} }

/* ---------- stato di una fascia ---------- */
function cls(b, n, s){ var c = cap(s); if(b >= c || (n > 0 && b + n > c)) return 'f'; return b >= c * .75 ? 'a' : 'g'; }
function view(){
  var now = Date.now(), day = selDay(), map = load(day, editingId()), n = cartPizzas(), cur = slotOf(now), isToday = day === dayStart(now);
  var from = isToday ? cur : day + 11 * 3600000, sel = selSlot(day), asap = selTime() === 'Prima possibile';
  var rec = firstFree(map, from, n, day);
  return {now: now, day: day, map: map, n: n, cur: cur, isToday: isToday, from: from, sel: asap ? cur : sel, asap: asap, rec: rec, queue: map.__queue || 0};
}
function summary(v){
  var c = cap(v.sel), b = booked(v.map, v.sel), tot = r1(b + v.n), st;
  var ttl = lab(v.sel) + '–' + lab(v.sel + SLOT);
  var head = (v.asap ? '⚡ Subito' : '⏰ ' + selTime()) + ' · fascia ' + ttl + ': ';
  if(tot <= c) st = '<span class="ov-ok">' + b + (v.n ? ' + ' + v.n + ' = ' : '/') + (v.n ? tot + '/' + c : c) + ' · entra ✅ · restano ' + r1(c - tot) + '</span>';
  else st = '<span class="ov-bd">' + b + (v.n ? ' + ' + v.n + ' = ' + tot : '') + '/' + c + ' · ' + (b >= c ? 'PIENA' : 'non entra') + ' ⛔</span>' + (v.rec ? ' <button type="button" class="ov-btn" data-ovuse="' + v.rec + '">Usa ' + lab(v.rec) + '</button>' : '');
  return head + st;
}
function chipsHtml(v, count, withAsap){
  var out = '', c = cap(v.cur), s = v.from, k = 0;
  if(withAsap){
    var okNow = booked(v.map, v.cur) + v.n <= c;
    out += '<button type="button" class="ov-c ' + (okNow ? 'g' : 'f') + (v.asap ? ' sel' : '') + '" data-ovasap="1">⚡ Subito<small>' + (okNow ? 'ok' : (v.rec ? 'da ' + lab(v.rec) : 'pieno')) + '</small></button>';
  }
  for(; k < count; k++, s += SLOT){
    var b = booked(v.map, s), cl = cls(b, v.n, s); c = cap(s);
    out += '<button type="button" class="ov-c ' + cl + (s === v.sel && !v.asap ? ' sel' : '') + (s === v.rec ? ' rec' : '') + '" data-ovs="' + s + '">' + lab(s) + '<small>' + b + (v.n ? '+' + v.n : '') + '/' + c + '</small></button>';
  }
  return out;
}
function inSlot(v){
  var e = v.map[v.sel]; if(!e || !e.list.length) return '<div class="ov-in" style="font-size:12.5px;font-weight:700;color:#16794b;margin-top:2px">Fascia libera: nessun altro ordine</div>';
  return '<div class="ov-in" style="font-size:12.5px;font-weight:700;margin-top:2px">Già dentro: ' + e.list.map(function(x){ return '#' + E(x.o.id) + ' ×' + x.u; }).join(' · ') + '</div>';
}
function lineHtml(v){
  return '<div class="ov-sum"><span>🔥 ' + summary(v) + '</span><button type="button" class="ov-btn ov-open" data-ovopen="1">🔥 Forno</button></div>' + inSlot(v) +
    '<div class="ov-row">' + chipsHtml(v, 10, true) + '</div>';
}
function bind(root){
  if(root._ov) return; root._ov = 1;
  root.addEventListener('click', function(e){
    var t = e.target.closest('[data-ovs],[data-ovasap],[data-ovuse],[data-ovopen]'); if(!t) return;
    e.preventDefault(); e.stopPropagation();
    var inPick = root.id === 'ovPick';
    if(t.hasAttribute('data-ovopen')){ openPanel(); return; }
    if(t.hasAttribute('data-ovasap')) setAsap(); else setTime(Number(t.getAttribute('data-ovs') || t.getAttribute('data-ovuse')));
    if(inPick){ try{ pkClose(); }catch(x){} }
    refresh();
  }, true);
}
function put(el, html){
  if(el._h === html) return; var rw = el.querySelector('.ov-row'), sl = rw ? rw.scrollLeft : 0;
  el.innerHTML = html; el._h = html; rw = el.querySelector('.ov-row'); if(rw) rw.scrollLeft = sl;
}
function refresh(){
  if(!hasDoc) return;
  var v; try{ v = view(); }catch(e){ return; }
  var btn = $('#pkTimeBtn');
  if(btn){
    var ln = $('#ovLine');
    if(!ln){ ln = document.createElement('div'); ln.id = 'ovLine'; btn.parentNode.insertBefore(ln, btn.nextSibling); bind(ln); }
    put(ln, lineHtml(v));
  }
  var root = $('#pkRoot');
  if(root && !root.classList.contains('hidden') && root.classList.contains('pk-tm')){
    var pk = $('#ovPick'); var top = $('#pkTop');
    if(!pk && top){ pk = document.createElement('div'); pk.id = 'ovPick'; top.parentNode.insertBefore(pk, top); bind(pk); }
    if(pk) put(pk, '<div class="ov-pk-h"><span class="ov-pk-t">🔥 FORNO<small>الفرن</small></span><button type="button" class="ov-btn ov-open" data-ovopen="1">Pannello forno ›</button></div><div class="ov-pk-sum">' + summary(v) + '</div><div class="ov-row">' + chipsHtml(v, 12, true) + '</div>');
  } else { var old = $('#ovPick'); if(old && old.parentNode) old.parentNode.removeChild(old); }
  if(ov) paintPanel();
}

/* ---------- pannello Forno ---------- */
function paintPanel(){
  if(!ov) return;
  var v = view(), c = cap(v.isToday ? v.cur : v.day + 19 * 3600000), end = v.day + 24 * 3600000, h = '', s;
  var okNow = v.isToday ? booked(v.map, v.cur) + Math.max(v.n, 1) <= c : true;
  var first = firstFree(v.map, v.from, v.n, v.day);
  var dayLab = v.isToday ? 'Oggi' : new Date(v.day).toLocaleDateString('it-IT', {weekday: 'long', day: 'numeric', month: 'long'});
  h += '<div class="ov-k"><div class="ov-kc"><small>In coda adesso</small><b>' + v.queue + ' pizze</b></div><div class="ov-kc" data-ovcap="1" style="cursor:pointer"><small>Capacità forno ✏️</small><b>' + c + ' / 15 min</b></div></div>';
  if(v.isToday) h += okNow ? '<div class="ov-al ok"><b>⚡ «Subito» disponibile</b>La fascia attuale ha ancora posto.</div>'
    : '<div class="ov-al"><b>⛔ «Subito» non disponibile</b>Le fasce fino alle ' + (first ? lab(first) : '—') + ' sono piene. Prima fascia libera: ' + (first ? lab(first) : 'nessuna oggi') + '.</div>';
  if(v.n) h += '<div class="ov-al ok" style="border-color:#1f6fa8;background:#e6f0f8"><b>Questo ordine occupa ' + v.n + (v.n === 1 ? ' posto' : ' posti') + '</b>' + v.n + ' pizze nel forno · i fritti sono contati a parte.</div>';
  h += '<div style="font-weight:900;font-size:13px;color:#6f6359;margin:6px 0">' + E(dayLab).toUpperCase() + '</div><div class="ov-g">';
  for(s = v.isToday ? v.cur : v.day + 11 * 3600000; s < end; s += SLOT){
    var b = booked(v.map, s), n = v.n, cl = cls(b, n, s); c = cap(s); var full = b >= c, over = b + n > c, rec = s === first && (n > 0 || b < c);
    var t = full ? 'PIENA · ' + b + '/' + c : (n ? (over ? 'non entra · ' + b + ' + ' + n + ' = ' + (b + n) + '/' + c : b + ' + ' + n + ' = ' + (b + n) + '/' + c + (rec ? ' · consigliata' : '')) : b + '/' + c + ' · libera');
    var w1 = Math.min(100, b * 100 / c), w2 = Math.min(100 - w1, n * 100 / c);
    var ls = (map_list(v.map, s) || '<i style="opacity:.7">nessun ordine</i>');
    h += '<div class="ov-s ' + cl + (rec ? ' rec' : '') + (openSlot === s ? ' open' : '') + '" data-ovsl="' + s + '"><b>' + lab(s) + '–' + lab(s + SLOT) + '</b><div class="t">' + t + '</div><div class="ov-bar"><i class="bk" style="width:' + w1 + '%"></i><i class="me" style="width:' + w2 + '%"></i></div><div class="ov-ls">' + ls + '<br><button type="button" class="ov-btn" data-ovpick="' + s + '" style="margin-top:6px">⏰ Usa questa fascia</button></div></div>';
  }
  h += '</div><div class="ov-lg"><span><i style="background:#c98a0e"></i>Già prenotate</span><span><i style="background:#1f6fa8"></i>Questo ordine</span><span><i style="background:#b42318"></i>Piena</span></div>' +
    '<div style="color:#6f6359;font-size:13px;margin-top:8px">Conta solo le pizze ancora da fare (Nuovo / In preparazione). Le pizze già segnate dal pizzaiolo liberano subito il posto. Il domicilio parte 10 min prima dell\'orario cliente.</div>';
  var body = $('.ov-b', ov), sc = body ? body.scrollTop : 0;
  $('.ov-b', ov).innerHTML = h; $('.ov-b', ov).scrollTop = sc;
}
function E(s){ return H.E(s); }
function map_list(map, s){
  var e = map[s]; if(!e) return '';
  return e.list.map(function(x){ var d = H.dest(x.o), tg = H.targetMs(x.o); return '#' + E(x.o.id) + ' ×' + x.u + ' · ' + d.ico + ' ' + E(d.lab) + ' · ' + E(tg.lab); }).join('<br>');
}
function openPanel(){
  if(window.bpOrari && bpOrari.want()){ bpOrari.open(false); return; } /* b38.436 */
  if(window.BP_ROLE==='driver'){ try{ bpFlash(window.bpL?window.bpL('Non hai il permesso di aprire questa schermata.','مالكش صلاحية الدخول على الشاشة دي.'):'Non hai il permesso di aprire questa schermata.', true); }catch(e){} return; } /* b38.184 */
  if(ov || !hasDoc) return;
  ov = document.createElement('div'); ov.id = 'bpOven'; ov.className = 'no-print';
  ov.innerHTML = '<div class="ov-h"><h2>🔥 Forno · fasce da 15 min</h2><button type="button" class="ov-x" data-ovx="1">✕</button></div><div class="ov-b"></div>';
  document.body.appendChild(ov); openSlot = null; paintPanel();
  ov.addEventListener('click', function(e){
    var t;
    if(e.target.closest('[data-ovx]')){ closePanel(); return; }
    if((t = e.target.closest('[data-ovpick]'))){ var d = selDay(); if(d === dayStart(Date.now()) || true){ setTime(Number(t.getAttribute('data-ovpick'))); } closePanel(); refresh(); return; }
    if(e.target.closest('[data-ovcap]')){ closePanel(); if(window.bpPiano) bpPiano.open(true); return; }
    if((t = e.target.closest('[data-ovsl]'))){ var s = Number(t.getAttribute('data-ovsl')); openSlot = openSlot === s ? null : s; paintPanel(); }
  });
  timer = setInterval(function(){ try{ paintPanel(); }catch(e){} }, 3000);
}
function closePanel(){ if(!ov) return; clearInterval(timer); ov.remove(); ov = null; }
function mount(){
  if(!hasDoc) return;
  ['#kitchenTab .topline', '#ordersTab .topline'].forEach(function(sel){
    var tl = $(sel); if(!tl || $('.ov-open2', tl)) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'blue ov-open2'; b.textContent = '🔥 Forno'; b.addEventListener('click', openPanel); tl.appendChild(b);
  });
}
function current(){ var now = Date.now(), m = load(dayStart(now)); return {n: booked(m, slotOf(now)), cap: cap(now), queue: m.__queue || 0}; }
window.__ov = {ovenMs: ovenMs, slotOf: slotOf, firstFree: firstFree, setTime: setTime, setAsap: setAsap, selTime: selTime, selDay: selDay, cartPizzas: cartPizzas, editingId: editingId, isDom: isDom, open: openPanel, close: closePanel, current: current, view: view, load: load, cap: cap};
if(hasDoc){ setInterval(function(){ try{ refresh(); mount(); }catch(e){} }, 1500); document.addEventListener('click', function(){ setTimeout(function(){ try{ refresh(); }catch(e){} }, 120); }, true); }
})();
