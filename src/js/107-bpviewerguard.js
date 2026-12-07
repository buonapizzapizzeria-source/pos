
(function(){
 function viewer(){ return document.body && document.body.getAttribute('data-role') === 'viewer'; }
 function allowed(t){
  return !!(t.closest('.tabs [data-tab]') || t.closest('#bpNav') || t.closest('#bpMore') || t.closest('#userBar button[onclick*="doLogout"]') ||
   t.closest('#statusFilters button') || t.closest('#sortTimeBtn,#sortCreatedBtn') || t.closest('#urgencyRadarBanner button') ||
   t.closest('button[onclick="loadOrders()"]'));
 }
 function guard(e){
  if(!viewer()) return;
  var t = e.target; if(!t || !t.closest) return;
  if(!t.closest('button,select,input,textarea,[contenteditable],[onclick],[data-modifica],[data-set-status],[data-oid],label,summary')) return;
  if(allowed(t)) return;
  e.preventDefault(); e.stopPropagation(); if(e.stopImmediatePropagation) e.stopImmediatePropagation();
 }
 ['click','dblclick','pointerdown','mousedown','touchstart','change','input','keydown','submit'].forEach(function(ev){ document.addEventListener(ev, guard, true); });

 /* solo ordini del giorno corrente (il giorno cambia alle 05:00) in Ordini, Cucina e Storico */
 function dayKey(v){ if(!v) return ''; var t = new Date(new Date(v).getTime() - 5 * 3600 * 1000); return t.getFullYear() + '-' + t.getMonth() + '-' + t.getDate(); }
 var busy = false;
 function wrap(name, post){
  var orig = window[name]; if(typeof orig !== 'function' || orig.__vw) return;
  var w = function(){
   if(!viewer() || busy) return orig.apply(this, arguments);
   var full = orders, k = dayKey(new Date()); window.__bpVTot = full.length;
   busy = true;
   try{ orders = full.filter(function(o){
    if(dayKey(o.created_at) === k || dayKey(o.scheduled_at) === k) return true;
    /* ordine ancora APERTO registrato ieri (es. prenotato per stasera): resta visibile (max 48 ore) */
    var st = normStatus(o.status); if(st === 'Completato' || st === 'Annullato') return false;
    var c = o.created_at ? new Date(o.created_at).getTime() : 0; return c && (Date.now() - c) < 48 * 3600 * 1000;
   }); var rv = orig.apply(this, arguments); if(post){ try{ post(); }catch(e){ console.warn('[bp] viewer', e); } } return rv; }
   finally{ orders = full; busy = false; }
  };
  w.__vw = 1; window[name] = w;
 }
 /* Ordini (viewer): TUTTI gli ordini di oggi, anche completati/annullati, con filtri per stato */
 function viewerOrdersPost(){
  var all = orders.filter(function(o){ var s0 = normStatus(o.status); return s0 !== 'Completato' && s0 !== 'Annullato'; }), f = (typeof statusFilter !== 'undefined') ? statusFilter : 'Tutti';
  if(f === 'Completato' || f === 'Annullato'){ f = 'Tutti'; try{ statusFilter = 'Tutti'; }catch(e){} }
  try{ all = sortOpenOrdersList(all); }catch(e){}
  var list = all.filter(function(o){
   var st = normStatus(o.status), u = {};
   try{ u = getOrderUrgencyMeta(o); }catch(e){}
   if(f === 'Tutti') return true;
   if(f === 'Urgenti') return st !== 'Completato' && st !== 'Annullato' && (u.isOverdue || u.type === 'soon' || u.type === 'asap');
   if(f === 'Prenotati') return u.type === 'future';
   return st === f;
  });
  renderOrderList('openOrders', list, true);
  if(!window.__bpVTot){ var bx = document.getElementById('openOrders'); if(bx) bx.innerHTML = '<div class="panel muted">⚠️ Nessun dato ricevuto dal server. Se ci sono ordini, mancano i permessi di lettura per il ruolo viewer: esegui il passo 5 di viewer_role.sql.</div>'; }
  var wrapEl = document.getElementById('statusFilters'); if(!wrapEl) return;
  var first = wrapEl.querySelector('.badge-count'); if(first) first.textContent = all.length;
 }
 /* b21: per renderOrders il filtro viewer è in bpAddOrdersFilter (stesso `busy`, condiviso con renderKitchen) */
 if(typeof bpAddOrdersFilter === 'function') bpAddOrdersFilter(30, function(list){
  if(!viewer() || busy) return;
  var full = list, k = dayKey(new Date()); window.__bpVTot = full.length;
  busy = true;
  var out;
  try{ out = full.filter(function(o){
   if(dayKey(o.created_at) === k || dayKey(o.scheduled_at) === k) return true;
   /* ordine ancora APERTO registrato ieri (es. prenotato per stasera): resta visibile (max 48 ore) */
   var st = normStatus(o.status); if(st === 'Completato' || st === 'Annullato') return false;
   var c = o.created_at ? new Date(o.created_at).getTime() : 0; return c && (Date.now() - c) < 48 * 3600 * 1000;
  }); }catch(e){ busy = false; throw e; }
  return { orders: out,
   post: function(){ try{ viewerOrdersPost(); }catch(e){ console.warn('[bp] viewer', e); } },
   leave: function(){ busy = false; } };
 });
 else console.error('[bp] bpAddOrdersFilter mancante: filtro viewer non attivo');
 wrap('renderKitchen');
 /* Cucina: renderKitchen() esce subito se la scheda è nascosta, e switchTab non la ridisegnava: l'apertura restava vuota/bloccata */
 (function(){
  if(typeof bpAddTabLayer !== 'function'){ console.error('[bp] bpAddTabLayer mancante: ridisegno cucina (cambio tab) non attivo'); return; }
  if(window.__bpKwTab) return; window.__bpKwTab = 1;
  bpAddTabLayer(90, function(t, next){
   var rv = next(t);
   if(t === 'kitchen'){
    var go = function(){ try{ if(typeof window.renderKitchen === 'function') window.renderKitchen(); }catch(e){ console.warn('[bp] cucina', e); } };
    go();
    if(window.BP_PERF&&BP_PERF.kitchen===0){ setTimeout(go, 250); setTimeout(go, 1200); }
    else{ /* v30.1: retry only while items are still loading */
     var again=function(){ var k=document.getElementById('kitchenTab'); if(k&&!k.classList.contains('hidden')&&k.innerHTML.indexOf('Articoli in caricamento')>-1) go(); };
     setTimeout(again, 250); setTimeout(again, 1200);
    }
   }
   return rv;
  });
 })();
})();
