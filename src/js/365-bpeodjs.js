/* b38.267 · «🌙 Chiusura serale» (solo responsabile): schermata calma di fine giornata.
   1) Impasto: inizio giornata / impastati / rimasti → confronto con i panetti usati dalle vendite (differenza = scarto) + quanto impastare domani.
   2) Giornata: incasso, costo della merce (ricette × costi d'acquisto), utile sulla merce.
   3) Da comprare: articoli sotto la scorta minima.
   Salva: imposta la giacenza dei panetti al numero contato e registra la chiusura in bp36.cfg().closings (ultimi 45 giorni).
   Nessun ordine viene toccato. Stop: localStorage.bp_eod='0'. */
(function(){
 if(window.__bpEod) return; window.__bpEod = 1;
 var ID = 'bpEodOv', S = {day: null, sold: {}, ord: 0, rev: 0, cost: 0, noCost: {}, usage: {}, vals: {}, loaded: false};
 function ls(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
 function X(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
 function eur(n){ try{ return euro(n); }catch(e){ return (Math.round(n * 100) / 100).toFixed(2).replace('.', ',') + ' €'; } }
 function isMgr(){ try{ return BP_ROLE === 'manager'; }catch(e){ return false; } }
 function pad(n){ return (n < 10 ? '0' : '') + n; }
 function ymd(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
 function nightEnd(){ try{ var c = window.bp36 && bp36.cfg ? bp36.cfg() : null, n = Number(c && c.nightEnd); if(n >= 1 && n <= 12) return n; }catch(e){} return 6; }
 function workDay(){ var d = new Date(); d.setHours(d.getHours() - nightEnd()); return ymd(d); }
 function win(dayStr){ var p = dayStr.split('-'), h = nightEnd(); return [new Date(+p[0], +p[1] - 1, +p[2], h, 0, 0), new Date(+p[0], +p[1] - 1, +p[2] + 1, h, 0, 0)]; }
 function shift(dayStr, n){ var p = dayStr.split('-'); return ymd(new Date(+p[0], +p[1] - 1, +p[2] + n, 12)); }
 function nice(dayStr){ var p = dayStr.split('-'); try{ return new Date(+p[0], +p[1] - 1, +p[2], 12).toLocaleDateString('it-IT', {weekday: 'long', day: 'numeric', month: 'long'}); }catch(e){ return dayStr; } }
 function cfg(){ try{ return bp36.cfg() || {}; }catch(e){ return {}; } }
 function inv(){ try{ return window.bpInvApi ? window.bpInvApi.list() : []; }catch(e){ return []; } }
 function invById(id){ id = String(id); return inv().filter(function(x){ return String(x.id) === id; })[0] || null; }
 function st(o){ try{ return normStatus(o.status); }catch(e){ return String(o.status || ''); } }
 function num(v){ var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; }
 function r1(n){ return Math.round(n * 10) / 10; }
 function L(a, b){ return window.bpL ? bpL(a, b) : a; }
 var WDA = ['الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت', 'الحد'];
 function isGlu(i){ return /^senza glutine$/i.test(String(i.name || '').trim()); }
 function doughItems(){ return inv().filter(function(i){ return /^impasto\b/i.test(String(i.name || '')) || isGlu(i); }).sort(function(a, b){ var f = function(x){ return /pizza/i.test(x.name) ? 0 : /integral/i.test(x.name) ? 2 : 1; }; return f(a) - f(b); }); }
 function closings(){ var c = cfg(); return c.closings && typeof c.closings === 'object' ? c.closings : {}; }
 function prevClosing(day){ var C = closings(), ks = Object.keys(C).filter(function(k){ return k < day; }).sort(); return ks.length ? C[ks[ks.length - 1]] : null; }
 function isPartial(rec){ return !!(rec && rec.partial); }

 async function load(){
  var w = win(S.day);
  S.loaded = false; S.sold = {}; S.usage = {}; S.noCost = {}; S.rev = 0; S.cost = 0; S.ord = 0;
  var r = await sb.from('orders').select('id,order_type,status,total,created_at').gte('created_at', w[0].toISOString()).lt('created_at', w[1].toISOString()).order('created_at', {ascending: true}).limit(2000);
  if(r.error) throw r.error;
  var orders = (r.data || []).filter(function(o){ return st(o) !== 'Annullato'; }), rows = {};
  for(var i = 0; i < orders.length; i += 120){
   var ids = orders.slice(i, i + 120).map(function(o){ return o.id; });
   var it = await sb.from('order_items').select('order_id,product_name,quantity,size').in('order_id', ids).limit(5000);
   if(it.error) throw it.error;
   (it.data || []).forEach(function(x){ (rows[x.order_id] = rows[x.order_id] || []).push(x); });
  }
  var uc = {}; try{ uc = bp36.unitCosts(S.day) || {}; }catch(e){}
  orders.forEach(function(o){
   S.ord++; S.rev += Number(o.total) || 0;
   var u = {items: []}; try{ u = bpV38.usageFor(rows[o.id] || [], o); }catch(e){}
   u.items.forEach(function(x){ var k = String(x.inv); S.usage[k] = (S.usage[k] || 0) + x.q; });
  });
  Object.keys(S.usage).forEach(function(k){
   var q = S.usage[k], c = uc[k] ? uc[k].cost : 0, it = invById(k);
   if(!c && it && Number(it.unit_cost) > 0) c = Number(it.unit_cost);
   if(c) S.cost += q * c; else if(it) S.noCost[k] = it.name;
  });
  /* valori: se la chiusura di oggi esiste già, riparti da lì */
  var C = closings()[S.day], pv = prevClosing(S.day); S.vals = {};
  doughItems().forEach(function(d){
   var k = String(d.id), sold = S.usage[k] || 0, sv = C && C.dough && C.dough[k], pl = pv && pv.dough && pv.dough[k]; if(pl && pl.left == null) pl = null;
   S.vals[k] = sv ? {start: sv.start, knead: sv.knead, left: sv.left == null ? Math.max(0, Math.round(Number(d.stock) || 0)) : sv.left, est: false}
    : {start: pl ? pl.left : Math.max(0, Math.round((Number(d.stock) || 0) + sold)), knead: 0, left: Math.max(0, Math.round(Number(d.stock) || 0)), est: !pl};
  });
  try{ /* b38.437: l'impasto scritto dal pizzaiolo oggi (gia' sommato al magazzino) */
   var pzd = window.bpCheck ? await bpCheck.doughFor(S.day) : {}; Object.keys(pzd).forEach(function(k){ var v = S.vals[k]; if(!v || v.knead) return; v.knead = pzd[k]; if(v.est) v.start = Math.max(0, r1(num(v.start) - pzd[k])); });
  }catch(e){ console.warn('[eod] pizzaiolo', e); }
  try{ var dr = JSON.parse(localStorage.getItem('bp_eod_draft_' + S.day) || 'null'); if(dr && dr.v) Object.keys(dr.v).forEach(function(k){ if(S.vals[k] && dr.v[k]){ ['start', 'knead', 'left'].forEach(function(f){ if(dr.v[k][f] !== undefined && dr.v[k][f] !== null) S.vals[k][f] = dr.v[k][f]; }); if(dr.v[k].est === false) S.vals[k].est = false; } }); }catch(e){} /* b38.276: bozza automatica: i numeri scritti non si perdono se esci o ricarichi */
  S.loaded = true;
 }
 function saveDraft(){ try{ localStorage.setItem('bp_eod_draft_' + S.day, JSON.stringify({t: Date.now(), v: S.vals})); }catch(e){} }
 function clearDraft(){ try{ localStorage.removeItem('bp_eod_draft_' + S.day); }catch(e){} }
 function wd(d){ var t = new Date(d + 'T12:00:00'); return (t.getDay() + 6) % 7; } /* 0 = lunedì … 6 = domenica (settimana lun→dom) */
 function addDay(d, n){ var t = new Date(d + 'T12:00:00'); t.setDate(t.getDate() + n); var m = t.getMonth() + 1, dd = t.getDate(); return t.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd; }
 var WDN = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];
 function soldOf(C, d, k){ var x = d === S.day && !C[d] ? {sold: S.usage[k] || 0} : (C[d] && C[d].dough && C[d].dough[k]); return x && typeof x.sold === 'number' ? x.sold : null; }
 /* previsione: media dello STESSO giorno della settimana nelle ultime settimane (impara col tempo); se poche, media ultimi 7 giorni */
 function tomorrow(k){
  var C = closings(), tm = wd(addDay(S.day, 1)), same = [], all = [];
  Object.keys(C).sort().forEach(function(d){ if(d > S.day) return; var v = soldOf(C, d, k); if(v == null) return; all.push(v); if(wd(d) === tm) same.push(v); });
  var sv = S.usage[k] || 0; if(sv > 0 && !C[S.day]){ all.push(sv); if(wd(S.day) === tm) same.push(sv); }
  same = same.slice(-6); all = all.slice(-7);
  var src = same.length >= 2 ? same : all; if(!src.length) return null;
  tomorrow.n = src.length; tomorrow.same = src === same; tomorrow.day = WDN[tm];
  return src.reduce(function(a, b){ return a + b; }, 0) / src.length;
 }
 /* riepilogo settimana (lun→dom): impastati e consumati */
 function week(k, off){
  var C = closings(), mon = addDay(S.day, -wd(S.day) - 7 * (off || 0)), kn = 0, so = 0, n = 0;
  for(var i = 0; i < 7; i++){ var d = addDay(mon, i), x = C[d] && C[d].dough && C[d].dough[k]; if(x){ kn += num(x.knead); if(typeof x.sold === 'number') so += x.sold; n++; } else if(d === S.day && !C[d]){ var v = S.vals[k]; if(v){ kn += num(v.knead); so += S.usage[k] || 0; n++; } } }
  return n ? {kn: kn, so: so, n: n} : null;
 }
 /* ---------- disegno ---------- */
 function stepper(k, f, v){
  return '<div class="eo-st"><button type="button" data-d="-1" data-k="' + k + '" data-f="' + f + '" aria-label="meno">−</button><input type="number" inputmode="numeric" min="0" step="1" value="' + (v === '' ? '' : v) + '" data-k="' + k + '" data-f="' + f + '"><button type="button" data-d="1" data-k="' + k + '" data-f="' + f + '" aria-label="più">＋</button></div>';
 }
 function doughCard(d){
  var k = String(d.id), v = S.vals[k], sold = r1(S.usage[k] || 0);
  return '<div class="eo-c" data-dough="' + k + '"><div class="eo-t">🥖 ' + X(d.name) + '</div>' +
   '<div class="eo-sub">Venduti oggi (dalle ricette): <b>' + sold + '</b> ' + (isGlu(d) ? 'basi' : 'panetti') + '</div>' +
   '<div class="eo-g"><div><label>☀️ Inizio giornata' + (v.est ? ' <i>(stima)</i>' : '') + '</label>' + stepper(k, 'start', v.start) + '</div>' +
   '<div><label>' + (isGlu(d) ? '📦 Arrivati oggi' : '👐 Impastati oggi') + '</label>' + stepper(k, 'knead', v.knead) + '</div>' +
   '<div><label>🌙 Rimasti (contati)</label>' + stepper(k, 'left', v.left) + '</div></div>' +
   '<div class="eo-res" data-res="' + k + '"></div></div>';
 }
 function resultFor(k){
  var v = S.vals[k], sold = S.usage[k] || 0, exp = num(v.start) + num(v.knead) - sold, diff = num(v.left) - exp, real = num(v.start) + num(v.knead) - num(v.left), tm = tomorrow(k), h = '';
  h += '<div class="eo-r"><span>Consumati davvero</span><b>' + r1(real) + '</b></div>';
  h += '<div class="eo-r"><span>Previsti dalle vendite</span><b>' + r1(sold) + '</b></div>';
  var cls = Math.abs(diff) < 0.5 ? 'ok' : diff < 0 ? 'bad' : 'warn';
  h += '<div class="eo-d ' + cls + '">' + (Math.abs(diff) < 0.5 ? '✅ Tutto torna' : diff < 0 ? '🔻 Mancano ' + r1(-diff) + ' panetti (scarto, bruciati o non registrati)' : '🔺 Ne hai ' + r1(diff) + ' in più del previsto (vendite non registrate?)') + '</div>';
  if(tm != null){ var want = Math.ceil(tm * 1.1), more = Math.max(0, want - num(v.left)); h += '<div class="eo-tip">💡 Domani impasta circa <b>' + more + '</b> panetti <small data-noar="1">(' + L('servono ~' + want + ' = media ' + (tomorrow.same ? 'dei ' + tomorrow.n + ' ' + tomorrow.day + ' passati' : 'ultimi giorni') + ' ' + r1(tm) + ' +10% − rimasti ' + r1(num(v.left)), 'محتاج حوالي ' + want + ': متوسط ' + (tomorrow.same ? 'آخر ' + tomorrow.n + ' مرات ' + WDA[WDN.indexOf(tomorrow.day)] : 'آخر كام يوم') + ' ' + r1(tm) + ' وزيادة 10%، ناقص الفاضل ' + r1(num(v.left))) + ')</small></div>'; }
  var w0 = week(k, 0), w1 = week(k, 1); if(w0 || w1){ h += '<div class="eo-tip" data-noar="1">📅 ' + L('Settimana (lun→dom): ', 'الأسبوع ده: ') + (w0 ? L('impastati', 'اتعجن') + ' <b>' + r1(w0.kn) + '</b> · ' + L('consumati', 'اتستهلك') + ' <b>' + r1(w0.so) + '</b>' : '—') + (w1 ? ' <small>(' + L('scorsa', 'اللي فات') + ': ' + r1(w1.kn) + ' / ' + r1(w1.so) + ')</small>' : '') + '</div>'; }
  return h;
 }
 function paintRes(){ [].forEach.call(document.querySelectorAll('#' + ID + ' [data-res]'), function(el){ el.innerHTML = resultFor(el.getAttribute('data-res')); }); }
 function buyList(){
  return inv().filter(function(i){ var m = Number(i.min_alert) || 0; if(!(m > 0)) return false; var s = Number(i.stock) || 0; var v = S.vals[String(i.id)]; if(v) s = num(v.left); return s <= m; })
   .sort(function(a, b){ return (Number(a.stock) / (Number(a.min_alert) || 1)) - (Number(b.stock) / (Number(b.min_alert) || 1)); });
 }
 function paint(){
  var o = document.getElementById(ID); if(!o) return; var bd = o.querySelector('.eo-bd'), top = bd.scrollTop, h = '';
  o.querySelector('.eo-day').textContent = nice(S.day);
  if(!S.loaded){ bd.innerHTML = '<div class="eo-wait"><div class="eo-spin"></div>Preparo la serata…</div>'; return; }
  var dough = doughItems(), saved = closings()[S.day];
  h += '<p class="eo-hello">' + (window.bpL ? bpL('Respira 😌 pochi numeri e hai finito.', 'خدّ نفس 😌 كام رقم وخلصت.') : 'Respira 😌') + '</p>';
  if(isPartial(saved)) h += '<div class="eo-note ok">☀️ Conta del mattino salvata (' + X(new Date(saved.t).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'})) + '). Stasera conta i rimasti e salva la chiusura.</div>';
  else if(saved) h += '<div class="eo-note">✅ Chiusura già salvata (' + X(new Date(saved.t).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'})) + '). Puoi correggere e salvare di nuovo.</div>';
  try{ if(localStorage.getItem('bp_eod_draft_' + S.day)) h += '<div class="eo-note">📝 Bozza salvata in automatico: i tuoi numeri restano anche se esci. Premi «Salva chiusura» per aggiornare il magazzino.</div>'; }catch(e){}
  var yd = shift(S.day, -1); if(S.day === workDay() && !closings()[yd] && Object.keys(closings()).length) h += '<div class="eo-note">🌙 Ieri non hai salvato la chiusura. <button type="button" class="eo-lnk" data-nav="p">Vai a ieri</button></div>';
  h += '<div class="eo-h">1 · Impasto</div>';
  h += dough.length ? dough.map(doughCard).join('') : '<div class="eo-c"><div class="eo-sub">Non ci sono ancora gli articoli «Impasto». Apri Ricette e premi <b>✨ Compila tutto</b>: li crea lui.</div></div>';
  var prof = S.rev - S.cost, pct = S.rev > 0 ? Math.round(S.cost / S.rev * 100) : 0, nc = Object.keys(S.noCost);
  h += '<div class="eo-h">2 · La giornata</div><div class="eo-c"><div class="eo-big"><div><small>Incasso</small><b>' + eur(S.rev) + '</b><em>' + S.ord + ' ordini</em></div><div><small>Costo merce</small><b>' + eur(S.cost) + '</b><em>' + pct + '% dell’incasso</em></div><div class="pr"><small>Utile sulla merce</small><b>' + eur(prof) + '</b><em>prima di personale e spese</em></div></div>';
  if(nc.length) h += '<div class="eo-note">⚠️ Per ' + nc.length + ' articoli manca il prezzo d’acquisto (es. ' + X(nc.slice(0, 3).map(function(k){ return S.noCost[k]; }).join(', ')) + '): il costo è più basso del reale. Collegali in 🧮 Contabilità articoli.</div>';
  if(!Object.keys(S.usage).length) h += '<div class="eo-note">ℹ️ Nessun consumo calcolato: le ricette non coprono questi ordini.</div>';
  h += '</div>';
  var bl = buyList();
  h += '<div class="eo-h">3 · Da comprare / sta finendo</div><div class="eo-c">' + (bl.length ? '<div class="eo-chips">' + bl.slice(0, 24).map(function(i){ var s = S.vals[String(i.id)] ? num(S.vals[String(i.id)].left) : Number(i.stock) || 0; return '<span>' + X(i.name) + ' · ' + r1(s) + ' ' + X(i.unit) + '</span>'; }).join('') + '</div>' + (bl.length > 24 ? '<div class="eo-sub">…e altri ' + (bl.length - 24) + '</div>' : '') : '<div class="eo-sub">✅ Niente sotto la scorta minima.</div>') + '</div>';
  if(dough.length) h += '<button type="button" class="eo-morn" data-morn="1">☀️ Salva solo la conta del mattino</button><p class="eo-sub" style="margin:0;text-align:center">Metti «Inizio giornata» (e «Impastati/Arrivati» se ce ne sono) — i «Rimasti» li conti stasera.</p>';
  h += '<button type="button" class="eo-save" data-save="1">✅ Salva chiusura</button><button type="button" class="eo-sec" data-x="1">Chiudi</button>';
  bd.innerHTML = h; bd.scrollTop = top; paintRes();
 }
 async function save(btn){
  var b = bp36, c = cfg(), api = window.bpInvApi; if(!b || !b.saveCfg || !api){ alert('Non pronto'); return; }
  btn.disabled = true; btn.textContent = 'Salvo…';
  try{
   var rec = {partial: false, t: Date.now(), rev: Math.round(S.rev * 100) / 100, cost: Math.round(S.cost * 100) / 100, orders: S.ord, dough: {}}, list = doughItems();
   for(var i = 0; i < list.length; i++){
    var d = list[i], k = String(d.id), v = S.vals[k], left = num(v.left), cur = Number(invById(k).stock) || 0;
    if(Math.abs(left - cur) > 0.0001) await api.adjust(d.id, left - cur);
    rec.dough[k] = {start: num(v.start), knead: num(v.knead), left: left, sold: r1(S.usage[k] || 0)};
   }
   if(!c.closings || typeof c.closings !== 'object') c.closings = {};
   c.closings[S.day] = rec;
   try{ var bm = {}; list.forEach(function(d){ if(bpScorte.kindOf(d.name)) bm[d.id] = rec.dough[String(d.id)].left; }); bpScorte.set(bm, true).catch(function(){}); }catch(e){} /* b38.535: العدّاد الحي */
   Object.keys(c.closings).sort().slice(0, -45).forEach(function(k){ delete c.closings[k]; });
   if(!b.saveCfg()) throw new Error('Salvataggio non riuscito (serve il responsabile)'); clearDraft();
   try{ api.reload(); }catch(e){}
   var bd = document.querySelector('#' + ID + ' .eo-bd');
   bd.innerHTML = '<div class="eo-done"><div class="eo-moon">🌙</div><h2>Chiusura salvata</h2><p>Buona serata! Domani si riparte dai numeri di oggi.<br><small dir="rtl">تمام، سهرة سعيدة 🌙</small></p><button type="button" class="eo-save" data-x="1">Chiudi</button></div>';
  }catch(e){ btn.disabled = false; btn.textContent = '✅ Salva chiusura'; alert('Errore: ' + (e && e.message || e)); }
 }
 async function saveMorning(btn){
  var b = bp36, c = cfg(), api = window.bpInvApi; if(!b || !b.saveCfg || !api){ alert('Non pronto'); return; }
  btn.disabled = true; btn.textContent = 'Salvo…';
  try{
   var prev = closings()[S.day], rec = prev && !prev.partial ? prev : {t: Date.now(), partial: true, dough: {}}, list = doughItems();
   rec.dough = rec.dough || {};
   for(var i = 0; i < list.length; i++){
    var d = list[i], k = String(d.id), v = S.vals[k], target = num(v.start) + num(v.knead) - (S.usage[k] || 0), cur = Number(invById(k).stock) || 0;
    target = Math.max(0, Math.round(target * 100) / 100);
    if(Math.abs(target - cur) > 0.0001) await api.adjust(d.id, target - cur); try{ if(bpScorte.kindOf(d.name)){ var b1 = {}; b1[d.id] = target; bpScorte.set(b1, true).catch(function(){}); } }catch(e){}
    var old = rec.dough[k] || {}; rec.dough[k] = {start: num(v.start), knead: num(v.knead), left: old.left == null ? null : old.left, sold: old.sold};
    if(rec.dough[k].left == null) delete rec.dough[k].sold;
   }
   rec.t = Date.now();
   if(!c.closings || typeof c.closings !== 'object') c.closings = {};
   c.closings[S.day] = rec;
   if(!b.saveCfg()) throw new Error('Salvataggio non riuscito (serve il responsabile)'); clearDraft();
   try{ api.reload(); }catch(e){}
   var bd = document.querySelector('#' + ID + ' .eo-bd');
   bd.innerHTML = '<div class="eo-done"><div class="eo-moon">☀️</div><h2>Conta del mattino salvata</h2><p>Il magazzino è allineato ai tuoi numeri. Stasera conta i rimasti.<br><small dir="rtl">تمام، الليلة تعدّ المتبقي.</small></p><button type="button" class="eo-save" data-x="1">Chiudi</button></div>';
  }catch(e){ btn.disabled = false; btn.textContent = '☀️ Salva solo la conta del mattino'; alert('Errore: ' + (e && e.message || e)); }
 }
 function onClick(e){
  var o = document.getElementById(ID); if(!o) return;
  if(e.target === o || e.target.closest('[data-x]')){ close(); return; }
  var nav = e.target.closest('[data-nav]'); if(nav){ S.day = shift(S.day, nav.getAttribute('data-nav') === 'p' ? -1 : 1); go(); return; }
  var s = e.target.closest('[data-save]'); if(s){ save(s); return; }
  var mo = e.target.closest('[data-morn]'); if(mo){ saveMorning(mo); return; }
  var d = e.target.closest('button[data-d]'); if(d){
   var k = d.getAttribute('data-k'), f = d.getAttribute('data-f'), v = S.vals[k]; v[f] = Math.max(0, num(v[f]) + Number(d.getAttribute('data-d'))); if(f === 'start') v.est = false;
   var inp = o.querySelector('input[data-k="' + k + '"][data-f="' + f + '"]'); if(inp) inp.value = v[f]; saveDraft(); paintRes(); }
 }
 function close(){ var o = document.getElementById(ID); if(o) o.remove(); document.body.style.overflow = ''; }
 async function go(){
  S.loaded = false; paint();
  try{ await load(); }catch(e){ var bd = document.querySelector('#' + ID + ' .eo-bd'); if(bd) bd.innerHTML = '<div class="eo-note">⚠️ ' + X(e && e.message || e) + '</div><button type="button" class="eo-sec" data-x="1">Chiudi</button>'; return; }
  paint();
 }
 function open(){
  if(!isMgr()){ alert('Solo il responsabile'); return; }
  if(!window.bpInvApi || !window.bpV38 || !window.bp36){ alert('L’app si sta ancora caricando: riprova tra un attimo'); return; }
  try{ window.bpInvApi.reload(); }catch(e){}
  close(); var o = document.createElement('div'); o.id = ID; o.className = 'no-print'; o;
  o.innerHTML = '<div class="eo-box"><div class="eo-hd"><button type="button" class="eo-x" data-x="1" aria-label="Chiudi">✕</button><div class="eo-ttl"><b>🌙 Chiusura serale</b><div class="eo-dn"><button type="button" data-nav="p" aria-label="giorno prima">‹</button><span class="eo-day"></span><button type="button" data-nav="n" aria-label="giorno dopo">›</button></div></div></div><div class="eo-bd"></div></div>';
  document.body.appendChild(o); document.body.style.overflow = 'hidden';
  o.addEventListener('click', onClick);
  o.addEventListener('input', function(e){ var t = e.target; if(t.tagName !== 'INPUT' || !t.hasAttribute('data-k')) return; var v = S.vals[t.getAttribute('data-k')]; v[t.getAttribute('data-f')] = t.value === '' ? '' : Math.max(0, num(t.value)); if(t.getAttribute('data-f') === 'start') v.est = false; saveDraft(); paintRes(); });
  S.day = workDay(); go();
 }
 /* pulsante d'ingresso (Acquisti, Magazzino) */
 function mount(){
  if(ls('bp_eod') === '0' || !isMgr()) return;
  ['inventoryTab', 'purchasesTab'].forEach(function(id){
   var t = document.getElementById(id); if(!t || t.classList.contains('hidden') || t.querySelector('#bpEodBtn')) return;
   var b = document.createElement('button'); b.type = 'button'; b.id = 'bpEodBtn'; b.className = 'secondary'; b.innerHTML = '🌙 Chiusura serale';
   b.onclick = open; t.insertBefore(b, t.firstChild);
  });
 }
 setInterval(function(){ try{ mount(); }catch(e){ console.warn('[bp] eod', e); } }, 1500);
 /* b38.270: «🚫 Finito: …» — avviso fisso quando l'impasto o le basi senza glutine sono a zero (si nasconde con un tocco per 30 minuti) */
 var hideUntil = 0;
 function pill(){
  var el = document.getElementById('bpOutPill');
  try{
   if(ls('bp_outpill') === '0' || Date.now() < hideUntil || !window.bpInvApi){ if(el) el.remove(); return; }
   var out = doughItems().filter(function(i){ return (Number(i.stock) || 0) <= 0; }).map(function(i){ return i.name; });
   var roleOk = false; try{ roleOk = !!BP_ROLE; }catch(e){}
   if(!out.length || !roleOk){ if(el) el.remove(); return; }
   var t = '🚫 Finito: ' + out.join(', ');
   if(!el){ el = document.createElement('button'); el.type = 'button'; el.id = 'bpOutPill'; el.className = 'no-print'; el; el.onclick = function(){ hideUntil = Date.now() + 30 * 60000; pill(); }; document.body.appendChild(el); }
   if(el.textContent !== t) el.textContent = t;
  }catch(e){}
 }
 setInterval(pill, 20000); setTimeout(pill, 4000);
 window.bpEod = {open: open};
})();
