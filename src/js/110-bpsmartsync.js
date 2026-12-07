
/* مزامنة ذكية + زر تحديث يدوي
   - أوقات الذروة (الجمعة/السبت/الأحد 18:00 → 21:30): تحديث تلقائي (شبكة أمان فوق الـ Realtime)
   - خارج الذروة: لا يوجد أي تحديث تلقائي دوري → الزر 🔄 في الشريط العلوي للتحديث عند الحاجة
   لتغيير الأوقات عدّل PEAK هنا: days (0=الأحد … 5=الجمعة، 6=السبت) و from/to = [ساعة, دقيقة] */
(function(){
 if(window.__bpSmartSync) return; window.__bpSmartSync = true;
 var PEAK = { days: [5, 6, 0], from: [18, 0], to: [21, 30] };
 var EVERY = 30000, cols = 'id,status,updated_at,route_driver,route_pos', sig = '', running = false;
 function isPeak(d){
  d = d || new Date();
  if(PEAK.days.indexOf(d.getDay()) < 0) return false;
  var m = d.getHours() * 60 + d.getMinutes();
  return m >= PEAK.from[0] * 60 + PEAK.from[1] && m < PEAK.to[0] * 60 + PEAK.to[1];
 }
 window.bpIsPeak = isPeak;
 function client(){ try{ return (typeof sb !== 'undefined') ? sb : null; }catch(e){ return null; } }
 function appOn(){ var a = document.getElementById('app'); return a && !a.classList.contains('hidden'); }

 /* شبكة أمان وقت الذروة فقط، وفقط إذا كان الـ Realtime غير متصل: فحص خفيف، وتحميل كامل فقط عند وجود تغيير */
 async function tick(){
  if(running || document.hidden || !navigator.onLine || !appOn() || !isPeak()) return;
  if(window.__bpRtStatus === 'SUBSCRIBED'){ sig = ''; return; }
  var c = client(); if(!c) return; running = true;
  try{
   var r = await c.from('orders').select(cols).order('created_at', {ascending: false}).limit(100);
   if(r && r.error && cols.indexOf('route_pos') >= 0){ cols = 'id,status,updated_at,route_driver'; r = await c.from('orders').select(cols).order('created_at', {ascending: false}).limit(100); }
   if(r && r.error && cols.indexOf('route_driver') >= 0){ cols = 'id,status,updated_at'; r = await c.from('orders').select(cols).order('created_at', {ascending: false}).limit(100); }
   if(!r || r.error || !Array.isArray(r.data)) return;
   var n = r.data.map(function(o){ return [o.id, o.status, o.updated_at, o.route_driver, o.route_pos].join('|'); }).join(';');
   if(sig && n !== sig){ try{ await loadOrders(); }catch(e){} }
   sig = n;
  }catch(e){ console.warn('[bp] smart-sync', e); }
  finally{ running = false; }
 }
 setInterval(tick, EVERY);

 /* ---------- زر التحديث اليدوي ---------- */
 var st = document.createElement('style');
 st.textContent = '#bpSyncBtn{margin-inline-start:8px;display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;border:1px solid currentColor;background:rgba(255,255,255,.14);color:inherit;font:700 12px/1 inherit;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}'
  + '#bpSyncBtn:active{transform:scale(.96)}#bpSyncBtn small{opacity:.8;font-weight:600}'
  + '#bpSyncBtn .ic{display:inline-block}#bpSyncBtn.spin .ic{animation:bpSyncSpin .8s linear infinite}'
  + '#bpSyncBtn .md{width:8px;height:8px;border-radius:50%;background:#98a2b3}#bpSyncBtn.auto .md{background:#12b76a}'
  + '#bpSyncBtn.fixed{position:fixed;left:10px;bottom:10px;z-index:99999;background:#1d2939;color:#fff}'
  + '@keyframes bpSyncSpin{to{transform:rotate(360deg)}}@media print{#bpSyncBtn{display:none!important}}';
 document.head.appendChild(st);
 var btn = null;
 function hhmm(t){ var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
 function paint(){
  if(!btn) return;
  btn.classList.toggle('auto', isPeak());
  btn.title = isPeak() ? 'تحديث تلقائي (وقت الذروة) — اضغط للتحديث الآن' : 'التحديث يدوي خارج وقت الذروة — اضغط للتحديث';
  var t = btn.querySelector('small'); if(t) t.textContent = window.__bpLastSync ? hhmm(window.__bpLastSync) : '';
 }
 var busy = false;
 async function manual(){
  if(busy) return; busy = true; btn.classList.add('spin');
  try{
   if(window.__bpItemsVer) window.__bpItemsVer.clear();   /* يجبر إعادة جلب أصناف الطلبات */
   var jobs = [];
   try{ if(typeof loadOrders === 'function') jobs.push(loadOrders()); }catch(e){}
   try{ if(typeof loadMenu === 'function') jobs.push(loadMenu()); }catch(e){}
   try{ if(typeof window.loadInventoryData === 'function') jobs.push(window.loadInventoryData(false)); }catch(e){}
   try{ if(typeof gemAliasSync === 'function') jobs.push(gemAliasSync()); }catch(e){}
   await Promise.all(jobs.map(function(p){ return Promise.resolve(p).catch(function(){}); }));
   window.__bpLastSync = Date.now();
  }catch(e){ console.warn('[bp] manual refresh', e); }
  btn.classList.remove('spin'); busy = false; paint();
 }
 window.bpManualRefresh = manual;
 function mount(){
  if(document.getElementById('bpSyncBtn')){ btn = document.getElementById('bpSyncBtn'); return; }
  btn = document.createElement('button');
  btn.id = 'bpSyncBtn'; btn.type = 'button';
  btn.innerHTML = '<span class="md"></span><span class="ic">🔄</span><span>تحديث</span><small></small>';
  btn.addEventListener('click', manual);
  var brand = document.querySelector('header .brand');
  if(brand) brand.appendChild(btn); else { btn.classList.add('fixed'); document.body.appendChild(btn); }
  paint();
 }
 function init(){ mount(); setInterval(function(){ if(!document.getElementById('bpSyncBtn')) mount(); paint(); }, 20000); }
 if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
