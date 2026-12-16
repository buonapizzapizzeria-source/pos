
/* ===== v123 · Turbo sync: sincronizzazione istantanea degli ordini (aggiorna solo l'ordine cambiato) ===== */
(function(){
 'use strict';
 if(window.__bpTurbo) return; window.__bpTurbo = true;
 var qO = {}, qI = {}, tmr = null, tAt = 0, verT = null, repT = null, busy = false, again = false;
 function appVisible(){ try{ var a = document.getElementById('app'); return !!a && !a.classList.contains('hidden'); }catch(e){ return false; } }
 function roleFilter(list){
  try{
   if(window.BP_ROLE === 'driver'){ list = list.filter(function(o){ var tb = ''; try{ tb = bpTableNo(o); }catch(e){} return !tb && /consegna|domicilio/i.test(String(o.order_type || '')); }); }
   if(window.bpAccFilter && window.BP_ROLE !== 'manager') list = window.bpAccFilter(list);
  }catch(e){}
  return list;
 }
 function inWindow(o){ var t = Date.parse(o.created_at); return !t || t >= Date.now() - 4*86400000; }
 function fp(o){ return [o.updated_at, o.status, o.total, o.payment_method, o.notes, o.address, o.customer_name].join('|'); }
 function repaint(){
  if(repT) return;
  repT = setTimeout(function(){
   repT = null;
   try{ rebuildCustomerDirectoryFromOrders(orders); }catch(e){}
   try{ renderOrders(); }catch(e){}
   try{ renderCassaReport(); }catch(e){}
   try{ if(window.bpV38) window.bpV38.reconcile(); }catch(e){}
   window.__bpLastSync = Date.now();
  }, 30);
 }
 function schedule(delay){
  var due = Date.now() + delay;
  if(tmr && tAt <= due) return;
  if(tmr) clearTimeout(tmr);
  tAt = due; tmr = setTimeout(flush, delay);
 }
 function verifyLater(){
  clearTimeout(verT);
  verT = setTimeout(function(){ try{ if(appVisible() && typeof loadOrders === 'function') loadOrders(); }catch(e){} }, 4000);
 }
 async function flush(){
  tmr = null; tAt = 0;
  if(busy){ again = true; return; }
  busy = true;
  var ids = Object.keys(qO).concat(Object.keys(qI).filter(function(k){ return !(k in qO); }));
  var itemOnly = {}; Object.keys(qI).forEach(function(k){ if(!(k in qO)) itemOnly[k] = 1; });
  var idVals = ids.map(function(k){ return (qO[k] !== undefined ? qO[k] : qI[k]); });
  qO = {}; qI = {};
  try{
   if(!sb || !appVisible() || !idVals.length) throw 0;
   var r = await sb.from('orders').select('*').in('id', idVals);
   if(r.error) throw r.error;
   var rows = r.data || [];
   var vis = roleFilter(rows.filter(inWindow));
   var visMap = {}; vis.forEach(function(o){ visMap[String(o.id)] = o; });
   var visIds = vis.map(function(o){ return o.id; });
   var ver = window.__bpItemsVer || (window.__bpItemsVer = new Map());
   if(visIds.length){
    var it = await sb.from('order_items').select('*').in('order_id', visIds);
    if(it.error) throw it.error;
    visIds.forEach(function(id){ itemsByOrder.set(id, []); });
    (it.data || []).forEach(function(x){ var a = itemsByOrder.get(x.order_id); if(a) a.push(x); });
    vis.forEach(function(o){ ver.set(o.id, fp(o)); knownOrderIds.add(o.id); });
   }
   var map = new Map(); orders.forEach(function(o){ map.set(String(o.id), o); });
   idVals.forEach(function(id){
    var k = String(id);
    if(visMap[k]) map.set(k, visMap[k]);
    else { map.delete(k); itemsByOrder.delete(id); ver.delete(id); }
   });
   orders = Array.from(map.values()).sort(function(a, b){ return String(b.created_at || '').localeCompare(String(a.created_at || '')); }).slice(0, 250);
   repaint();
  }catch(e){
   try{ if(typeof loadOrders === 'function') loadOrders(); }catch(_){}
  }
  busy = false;
  if(again || Object.keys(qO).length || Object.keys(qI).length){ again = false; schedule(40); }
  verifyLater();
 }
 window.bpTurboOrder = function(p){
  try{
   var rec = (p && (p.new && p.new.id !== undefined ? p.new : p.old)) || null;
   if(!rec || rec.id === undefined){ if(typeof loadOrders === 'function') loadOrders(); return; }
   qO[String(rec.id)] = rec.id;
   schedule(p.eventType === 'INSERT' ? 250 : 40);
  }catch(e){ try{ loadOrders(); }catch(_){} }
 };
 window.bpTurboItems = function(p){
  try{
   var rec = (p && (p.new && p.new.order_id !== undefined ? p.new : p.old)) || null;
   if(!rec || rec.order_id === undefined) return;
   if(!(String(rec.order_id) in qO)) qI[String(rec.order_id)] = rec.order_id;
   schedule(90);
  }catch(e){}
 };
})();
