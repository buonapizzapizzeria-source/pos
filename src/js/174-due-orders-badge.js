
(function(){
 var TAB = 'creditTab', DATA = [], VIEW = [], loading = false, q = '', collecting = false;
 function isMgr(){ try{ return typeof BP_ROLE !== 'undefined' && BP_ROLE === 'manager'; }catch(e){ return false; } }
 function $(i){ return document.getElementById(i); }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function eur(n){ try{ return euro(n); }catch(e){ return '€ ' + Number(n || 0).toFixed(2).replace('.', ','); } }
 function ensure(){
  var t = $(TAB), app = $('app'); if(t || !app) return t;
  t = document.createElement('div'); t.id = TAB; t.className = 'hidden'; app.appendChild(t);
  t.addEventListener('click', function(ev){
   var b = ev.target.closest ? ev.target.closest('[data-cr]') : null; if(!b || b.disabled) return;
   var ids, total = 0, label;
   if(b.getAttribute('data-cr') === 'all'){
    var g = VIEW[Number(b.getAttribute('data-g'))]; if(!g) return;
    ids = g.orders.map(function(o){ return o.id; }); total = g.total; label = g.name + ' · ' + ids.length + (ids.length === 1 ? ' ordine' : ' ordini');
   } else {
    var id = b.getAttribute('data-id'), o = DATA.filter(function(x){ return String(x.id) === id; })[0]; if(!o) return;
    ids = [o.id]; total = Number(o.total || 0); label = 'Ordine #' + o.id + (o.customer_name ? ' · ' + o.customer_name : '');
   }
   ask(ids, total, label);
  });
  return t;
 }
 function isCancelled(o){ try{ return normStatus(o.status) === 'Annullato'; }catch(e){ return String(o.status || '') === 'Annullato'; } }
 async function fetchDue(){
  if(typeof sb === 'undefined' || !sb) throw new Error('offline');
  var r = await sb.from('orders').select('id,created_at,customer_name,phone,order_type,total,status,payment_method')
    .eq('payment_method', 'Da pagare').order('created_at', {ascending: true}).limit(1000);
  if(r.error) throw r.error;
  return (r.data || []).filter(function(o){ return !isCancelled(o); });
 }
 function group(list){
  var map = {};
  list.forEach(function(o){
   var ph = String(o.phone || '').replace(/\D+/g, ''), nm = String(o.customer_name || '').trim();
   var key = ph.length >= 6 ? 'p' + ph : 'n' + nm.toLowerCase();
   var g = map[key] || (map[key] = {name: nm || '—', phone: String(o.phone || '').trim(), orders: [], total: 0, first: null});
   if(nm && g.name === '—') g.name = nm;
   g.orders.push(o); g.total += Number(o.total || 0);
   var t = new Date(o.created_at).getTime(); if(g.first == null || t < g.first) g.first = t;
  });
  return Object.keys(map).map(function(k){ return map[k]; }).sort(function(a, b){ return a.first - b.first; });
 }
 function days(ts){ return Math.max(0, Math.floor((Date.now() - ts) / 86400000)); }
 function dtxt(d){ return d === 0 ? 'oggi' : d === 1 ? '1 giorno' : d + ' giorni'; }
 function fdate(s){ var d = new Date(s); return d.toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit'}) + ' ' + d.toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}); }
 function setBadge(n){ var b = $('creditCountBadge'); if(b) b.textContent = String(n); }
 function ask(ids, total, label){
  if(!isMgr()){ alert('Solo il responsabile può incassare.'); return; }
  var old = $('crAsk'); if(old) old.remove();
  var ov = document.createElement('div'); ov.id = 'crAsk';
  ov.innerHTML = '<div class="cr-box"><h3>💰 Incassa ' + eur(total) + '</h3><p>' + E(label) + '<br>' + (window.bpL ? bpL('Come ha pagato il cliente?', 'الزبون دفع إزاي؟') : 'Come ha pagato il cliente?') + '</p>' +
   '<div class="cr-m"><button type="button" data-m="Contanti">💵 Contanti</button><button type="button" data-m="Carta">💳 Carta</button></div>' +
   '<button type="button" class="cr-c">Annulla</button></div>';
  ov.addEventListener('click', function(ev){
   var b = ev.target.closest ? ev.target.closest('button') : null;
   if(ev.target === ov || (b && b.className === 'cr-c')){ ov.remove(); return; }
   if(b && b.getAttribute('data-m')){ ov.remove(); collect(ids, b.getAttribute('data-m')); }
  });
  document.body.appendChild(ov);
 }
 async function collect(ids, method){
  if(collecting) return;
  if(!isMgr()){ alert('Solo il responsabile può incassare.'); return; }
  collecting = true;
  try{
   var r = await sb.from('orders').update({payment_method: method, paid_at: new Date().toISOString()}).in('id', ids).eq('payment_method', 'Da pagare').select('id');
   if(r.error){
    var m = String(r.error.message || r.error);
    if(/paid_at/i.test(m)) alert('Manca la colonna paid_at. Esegui in Supabase (SQL Editor):\nalter table orders add column if not exists paid_at timestamptz;');
    else alert('Incasso non riuscito: ' + m);
    return;
   }
   var n = (r.data || []).length;
   if(n < ids.length) alert('Incassati ' + n + ' ordini su ' + ids.length + '. Gli altri erano già cambiati o non hai il permesso.');
   try{ if(typeof bpFlash === 'function') bpFlash('✅ Incassato (' + method + ')'); }catch(e){}
  }catch(e){ alert('Incasso non riuscito: ' + (e && e.message || e)); }
  finally{ collecting = false; }
  load(true);
  try{ if(typeof loadOrders === 'function') loadOrders(); }catch(e){}
 }
 function render(){
  var t = ensure(); if(!t) return;
  var groups = group(DATA), tot = DATA.reduce(function(s, o){ return s + Number(o.total || 0); }, 0);
  var oldest = groups.length ? days(groups[0].first) : 0;
  var ql = q.trim().toLowerCase(), qd = ql.replace(/\D+/g, '');
  var shown = groups.filter(function(g){ return !ql || g.name.toLowerCase().indexOf(ql) >= 0 || (qd && g.phone.replace(/\D+/g, '').indexOf(qd) >= 0); });
  VIEW = shown;
  var mg = isMgr();
  var h = '<div class="cr-kpis">' +
   '<div class="cr-k' + (tot > 0 ? ' bad' : '') + '"><span>Totale da incassare</span><b>' + eur(tot) + '</b></div>' +
   '<div class="cr-k"><span>Clienti</span><b>' + groups.length + '</b></div>' +
   '<div class="cr-k"><span>Ordini</span><b>' + DATA.length + '</b></div>' +
   '<div class="cr-k' + (oldest >= 7 ? ' bad' : '') + '"><span>Il più vecchio</span><b>' + (groups.length ? dtxt(oldest) : '—') + '</b></div></div>' +
   '<div class="cr-bar"><input id="crSearch" type="search" inputmode="search" placeholder="🔎 Cerca nome o telefono" value="' + E(q) + '"><button type="button" id="crRefresh">🔄</button></div>';
  if(!shown.length){
   h += '<div class="cr-empty">' + (groups.length ? 'Nessun cliente trovato.' : '✅ Nessun ordine da pagare.') + '</div>';
  }
  shown.forEach(function(g, gi){
   var d = days(g.first), cls = d >= 7 ? 'd' : d >= 3 ? 'w' : '';
   h += '<details class="cr-card"><summary><div><div class="cr-name">' + E(g.name) + '</div>' +
    '<div class="cr-sub">' + (g.phone ? '<a href="tel:' + E(g.phone.replace(/[^\d+]/g, '')) + '">📞 ' + E(g.phone) + '</a> · ' : '') + g.orders.length + (g.orders.length === 1 ? ' ordine' : ' ordini') + '</div></div>' +
    '<div class="cr-amt"><b>' + eur(g.total) + '</b><span class="cr-days ' + cls + '">🕓 ' + dtxt(d) + '</span></div></summary>';
   if(mg && g.orders.length > 1) h += '<div class="cr-act"><button type="button" class="cr-pay" data-cr="all" data-g="' + gi + '">💰 Incassa tutto · ' + eur(g.total) + '</button></div>';
   g.orders.forEach(function(o){
    h += '<div class="cr-ord"><span>#' + E(o.id) + ' · ' + fdate(o.created_at) + '<br><small>' + E(o.order_type || '') + (o.status ? ' · ' + E(o.status) : '') + '</small></span><span class="cr-r"><b>' + eur(o.total) + '</b>' + (mg ? '<br><button type="button" class="cr-pay s" data-cr="one" data-id="' + E(o.id) + '">Incassa</button>' : '') + '</span></div>';
   });
   h += '</details>';
  });
  t.innerHTML = h;
  var inp = $('crSearch');
  if(inp){
   inp.addEventListener('input', function(){ q = inp.value; var pos = inp.selectionStart; render(); var n = $('crSearch'); if(n){ n.focus(); try{ n.setSelectionRange(pos, pos); }catch(e){} } });
  }
  var rf = $('crRefresh'); if(rf) rf.addEventListener('click', function(){ load(true); });
 }
 async function load(showErr){
  if(loading) return; loading = true;
  try{ DATA = await fetchDue(); setBadge(DATA.length); if(!$(TAB).classList.contains('hidden') || showErr) render(); }
  catch(e){
   var t = ensure();
   if(t && showErr && !t.classList.contains('hidden')) t.innerHTML = '<div class="cr-empty">⚠️ Impossibile caricare gli ordini da pagare. Controlla la connessione.</div>';
  }
  finally{ loading = false; }
 }
 /* integrazione con switchTab (caricata per ultima, avvolge tutte le versioni precedenti) */
 if(typeof bpAddTabLayer === 'function'){
  bpAddTabLayer(100, function(name, next){
   var r = next(name), t = ensure();
   if(t){ t.classList.toggle('hidden', name !== 'credit'); }
   if(name === 'credit'){ render(); load(true); }
   return r;
  });
 } else console.error('[bp] bpAddTabLayer mancante: tab credito non attivo');
 /* badge sempre aggiornato + tab nascosta ai fattorini */
 function tick(){
  try{
   var btn = $('tabBtnCredit'); if(btn) btn.classList.toggle('hidden', typeof BP_ROLE === 'undefined' || (BP_ROLE !== 'manager' && BP_ROLE !== 'cashier'));
   if(typeof BP_ROLE !== 'undefined' && BP_ROLE !== 'manager' && BP_ROLE !== 'cashier') return;
   if(document.hidden || !$('app') || $('app').classList.contains('hidden')) return;
   var t = $(TAB), open = t && !t.classList.contains('hidden');
   load(false);
  }catch(e){}
 }
 window.bpCreditRefresh = function(){ load(false); };
 setTimeout(tick, 2500); setInterval(tick, 60000);
})();
