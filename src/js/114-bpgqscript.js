
(function(){
 if(window.bpGq) return;
 var PFX = 'gmaps_usage_', KIND = 'gmaps_kinds_', WAL = 'gmaps_wallet', LIM = 'bp_gmaps_daily_limit', FLG = 'gmaps_flags', DEF = 100, WARN = 0.8;
 var MSG = 'Quota Google esaurita per oggi - Modalità locale attiva';
 var mem = {w: null, day: '', n: 0, kinds: {}}; /* ripiego se localStorage non è disponibile */
 function p2(n){ return (n < 10 ? '0' : '') + n; }
 function day(){ var d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
 function month(){ return day().slice(0, 7); }
 function dayDiff(a, b){ return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
 function rd(k){ try{ return window.localStorage.getItem(k); }catch(e){ return null; } }
 function wr(k, v){ try{ window.localStorage.setItem(k, v); return true; }catch(e){ return false; } }
 function limit(){ var v = parseInt(rd(LIM), 10); return (isFinite(v) && v >= 1 && v <= 100000) ? v : DEF; }

 /* chiavi dei giorni di mesi passati: eliminate (azzeramento mensile) */
 function cleanOld(){
  try{
   var m = month(), ls = window.localStorage, del = [];
   for(var i = 0; i < ls.length; i++){ var k = ls.key(i); if(!k) continue;
    if((k.indexOf(PFX) === 0 && k.indexOf(PFX + m) !== 0) || (k.indexOf(KIND) === 0 && k.indexOf(KIND + m) !== 0)) del.push(k); }
   del.forEach(function(k){ ls.removeItem(k); });
  }catch(e){}
 }
 function sumMonth(){ /* consumi già registrati nel mese corrente (migrazione dal contatore giornaliero) */
  var t = 0, m = month();
  try{ var ls = window.localStorage; for(var i = 0; i < ls.length; i++){ var k = ls.key(i); if(k && k.indexOf(PFX + m) === 0){ var v = parseInt(ls.getItem(k), 10); if(isFinite(v) && v > 0) t += v; } } }catch(e){}
  return t;
 }
 function saveW(w){ if(!wr(WAL, JSON.stringify(w))) mem.w = w; }

 /* ---- portafoglio mensile: {m: mese, used: consumate nel mese, credit: totale accreditato, base: base di oggi, last: ultimo giorno accreditato} ---- */
 function wallet(){
  var w = null, raw = rd(WAL);
  try{ w = raw ? JSON.parse(raw) : mem.w; }catch(e){ w = mem.w; }
  var mo = month(), d = day(), ch = false;
  if(!w || w.m !== mo){ /* 1° del mese (o primo avvio): azzeramento totale */
   cleanOld();
   w = {m: mo, used: sumMonth(), credit: 0, base: 0, last: null}; ch = true;
  }
  if(w.last !== d){ /* nuovo giorno: base giornaliera + riporto automatico di ciò che non è stato usato */
   var add = w.last ? Math.max(0, dayDiff(w.last, d)) : 1;
   if(add > 0){ w.credit += add * limit(); w.base = limit(); }
   w.last = d; ch = true;
  }
  if(ch) saveW(w);
  return w;
 }
 function remaining(){ var w = wallet(); return Math.max(0, w.credit - w.used); }
 function blocked(){ return remaining() <= 0; }
 function todayUsed(){ var v = parseInt(rd(PFX + day()), 10); if(isFinite(v) && v >= 0) return v; return mem.day === day() ? mem.n : 0; }
 function kinds(){ try{ return JSON.parse(rd(KIND + day()) || '{}') || {}; }catch(e){ return mem.day === day() ? mem.kinds : {}; } }
 function setLimit(v){
  v = parseInt(v, 10); if(!isFinite(v) || v < 1) v = DEF; if(v > 100000) v = 100000;
  var w = wallet(); w.credit += v - (w.base || 0); w.base = v; saveW(w); /* vale da oggi in poi; i giorni passati non cambiano */
  wr(LIM, String(v)); refresh(); checkState(false); return v;
 }

 /* ---- punto unico di passaggio: ogni richiesta di rete a Google chiama take() PRIMA di partire ---- */
 function take(kind){
  var w = wallet();
  if(w.credit - w.used <= 0){ checkState(true); return false; }
  w.used++; saveW(w); /* salvataggio immediato */
  var n = todayUsed() + 1, ks = kinds(); ks[kind] = (ks[kind] || 0) + 1;
  if(wr(PFX + day(), String(n))) wr(KIND + day(), JSON.stringify(ks)); else mem.day = day(), mem.n = n, mem.kinds = ks;
  refresh(); checkState(false);
  return true;
 }

 /* ---- avvisi: 80% (arancione) e 100% (modalità locale) ---- */
 function toast(cls, text){
  var t = document.getElementById('bpGqToast');
  if(!t){ t = document.createElement('div'); t.id = 'bpGqToast'; document.body.appendChild(t); }
  t.className = cls; t.textContent = text; t.style.display = 'block';
  clearTimeout(toast.tm); toast.tm = setTimeout(function(){ t.style.display = 'none'; }, 8000);
 }
 function flags(w){ try{ var f = JSON.parse(rd(FLG) || '{}') || {}; return (f.k === w.m + ':' + w.credit) ? f : {k: w.m + ':' + w.credit}; }catch(e){ return {k: w.m + ':' + w.credit}; } }
 function checkState(fromBlockedCall){
  var w = wallet(), f = flags(w);
  if(w.credit - w.used <= 0){
   if(!f.full){ f.full = 1; f.w80 = 1; wr(FLG, JSON.stringify(f)); toast('t-full', '🔒 ' + MSG); }
   else if(fromBlockedCall && !checkState.shown){ checkState.shown = 1; toast('t-full', '🔒 ' + MSG); }
  } else if(w.used >= Math.ceil(w.credit * WARN)){
   if(!f.w80){ f.w80 = 1; wr(FLG, JSON.stringify(f)); toast('t-warn', '⚠️ Attenzione: 80% quota Google raggiunta'); }
  } else { checkState.shown = 0; }
 }

 /* ---- interfaccia: badge nell'header (Strumenti) + scheda in Impostazioni ---- */
 function state(){
  var w = wallet(), rem = Math.max(0, w.credit - w.used);
  return {w: w, rem: rem, pct: w.credit ? w.used / w.credit : 1, cls: rem <= 0 ? 'gq-full' : (w.used >= Math.ceil(w.credit * WARN) ? 'gq-warn' : '')};
 }
 function nextReset(){ var d = new Date(); d = new Date(d.getFullYear(), d.getMonth() + 1, 1); return d.toLocaleDateString('it-IT', {day: 'numeric', month: 'long'}); }
 function refresh(){
  var s = state(), b = document.getElementById('bpGqBadge');
  if(b){
   bpW.txt(b, (window.bpL ? bpL('🗺️ Google API: restano ', '🗺️ Google API: باقي ') : '') + s.rem + (window.bpL ? bpL(' richieste', ' طلب') : '') + (s.cls === 'gq-full' ? ' · locale' : ''));
   bpW.cn(b, s.cls);
   var ub = document.getElementById('userBar'); bpW.prop(b.style, 'display', (ub && ub.classList.contains('hidden')) ? 'none' : ''); /* visibile solo dopo il login */
   bpW.prop(b, 'title', s.cls === 'gq-full' ? MSG : (s.cls === 'gq-warn' ? 'Attenzione: 80% quota Google raggiunta' : 'Richieste Google Maps disponibili (base giornaliera + riporto dei giorni scorsi). Tocca per le impostazioni.'));
  }
  var l = document.getElementById('bpGqLine');
  if(l){
   var ks = kinds();
   bpW.html(l, 'Disponibili: <b>' + s.rem + '</b> richieste (incluso il riporto) · usate nel mese <b>' + s.w.used + '/' + s.w.credit + '</b> (' + Math.round(s.pct * 100) + '%)'
    + '<br>Oggi usate: ' + todayUsed() + ' (Geocoding ' + (ks.geocoding || 0) + ' · Places ' + (ks.places || 0) + ' · Routes ' + (ks.routes || 0) + ')'
    + '<br><span style="opacity:.75">Azzeramento totale automatico: ' + nextReset() + '</span>'
    + (s.cls === 'gq-full' ? '<br><b style="color:#d92d20">🔒 ' + MSG + '</b>' : (s.cls === 'gq-warn' ? '<br><b style="color:#f79009">⚠️ Attenzione: 80% quota Google raggiunta</b>' : '')));
   var bar = document.querySelector('#bpGqCard .gq-bar>i');
   if(bar){ bpW.prop(bar.style, 'width', Math.min(100, Math.round(s.pct * 100)) + '%'); bpW.cn(bar, s.cls === 'gq-full' ? 'f' : (s.cls === 'gq-warn' ? 'w' : '')); }
  }
 }
 function mountBadge(){
  var hdr = document.querySelector('header'); if(!hdr) return;
  if(!document.getElementById('bpGqBadge')){
   /* NON un <button>: gli stili di #userBar button riducono i pulsanti a icone 42px con font-size 0 */
   var b = document.createElement('div'); b.id = 'bpGqBadge'; b.setAttribute('role', 'button'); b.tabIndex = 0;
   b.onkeydown = function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); b.onclick(); } };
   b.onclick = function(){
    try{ switchTab('settings'); }catch(e){}
    setTimeout(function(){ var c = document.getElementById('bpGqCard'); if(c) c.scrollIntoView({behavior: 'smooth', block: 'center'}); }, 250);
   };
   hdr.after(b); /* striscia subito sotto l'header: non tocca il layout dei pulsanti; visibile aprendo «Strumenti» */
   refresh();
  }
 }
 function mountCard(){
  var grid = document.querySelector('#settingsTab .bp-set-grid'); if(!grid || document.getElementById('bpGqCard')) return;
  var c = document.createElement('div'); c.className = 'bp-set-card'; c.id = 'bpGqCard'; c.style.borderTopColor = '#1a73e8';
  c.innerHTML = '<div class="bp-set-head"><span class="bp-set-ico" style="background:#e8f0fe;color:#1a73e8">🗺️</span><h3>Google Maps · Quota mensile con riporto</h3></div>'
   + '<p class="bp-set-desc">Ogni giorno si aggiunge la base giornaliera; ciò che non usi (es. infrasettimanale) viene riportato ai giorni dopo, utile per venerdì-sabato-domenica. Ogni richiesta reale a Geocoding / Places / Routes viene contata. All\'80% compare un avviso; a 0 disponibili le richieste a Google si fermano e l\'app usa solo il dizionario locale delle strade. Tutto si azzera il 1° di ogni mese.</p>'
   + '<div class="gq-bar"><i></i></div><div class="gq-line" id="bpGqLine"></div>'
   + '<div class="gq-row"><label style="font-weight:800;font-size:12px">Base giornaliera (richieste/giorno) <input type="number" id="bpGqLimitInp" min="1" max="100000" step="1"></label>'
   + '<button type="button" class="blue btn-sm" id="bpGqSave">💾 Salva</button>'
   + '</div>';
  grid.appendChild(c);
  var inp = document.getElementById('bpGqLimitInp'); inp.value = limit();
  document.getElementById('bpGqSave').onclick = function(){ var v = setLimit(inp.value); inp.value = v; toast('t-warn', '✅ Base giornaliera: ' + v + ' richieste/giorno'); };
  inp.addEventListener('keydown', function(e){ if(e.key === 'Enter') document.getElementById('bpGqSave').click(); });
  refresh();
 }
 function tick(){ wallet(); mountBadge(); mountCard(); refresh(); }
 window.addEventListener('storage', function(e){ if(e.key && (e.key.indexOf(PFX) === 0 || e.key === WAL || e.key === LIM)) refresh(); });

 window.bpGq = {take: take, blocked: blocked, remaining: remaining, used: todayUsed, limit: limit, setLimit: setLimit, MSG: MSG, refresh: refresh};
 function init(){ tick(); checkState(false); setInterval(tick, 5000); }
 if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
