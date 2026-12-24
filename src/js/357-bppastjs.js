/* b38.241 · الأيام اللي فاتت (sql/past_01.sql): القفل في القاعدة؛ هنا مسح المتخزن، سجل الزبون، العد الأعمى، وكارت «المكالمات». */
(function(){
 if(window.__bpPast) return; window.__bpPast = 1;
 var H = document.documentElement;
 var st = document.createElement('style');
 st.textContent = 'html.bp-blind #csClosePanel .ux-hero,html.bp-blind #csDiff,html.bp-blind #csPosDiff,html.bp-blind #csPendBox,html.bp-blind #csDrawer .ux-row:has(#csCashSales),html.bp-blind #csPosExp,html.bp-blind .ux-more,html.bp-blind #uxKpis{display:none!important}' +
  '#bpHistBtn{display:block;width:100%;margin:6px 0;min-height:44px;font-weight:900}#bpHistOv{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}#bpHistOv .bx{background:#fff;color:#111827;width:100%;max-width:520px;max-height:85vh;overflow:auto;border-radius:18px 18px 0 0;padding:12px}#bpHistOv .it{display:block;width:100%;text-align:start;margin:0 0 8px;padding:10px;border:1.5px solid #ddd6cb;border-radius:12px;background:#fff;color:#111827;font-weight:700}#bpCallCfg{margin:12px 0;padding:14px;border:1.5px solid #e7d9bd;border-radius:16px;background:#fffdf8;color:#111827}#bpCallCfg button,#bpCallCfg select{width:100%;min-height:48px;margin:6px 0 0;font-weight:900}';
 document.head.appendChild(st);

 function P(){ var p = window.BP_PERMS; return p && !p.owner ? p : null; }
 function hidden(){ var p = P(); return !!p && p.past === false; }
 window.bpPastHidden = hidden;
 window.bpBlind = function(){ var p = P(); return !!(p && p.perms && p.perms.blind && p.perms.blind.on); };

 /* ---- مسح المتخزن على الجهاز من الأيام المقفولة (نفس قاعدة السيرفر) ---- */
 function cutMs(){ var d = new Date(Date.now() - 5 * 3600000); d.setHours(5, 0, 0, 0); var c = Date.parse((P() || {}).cut || ''); return Math.max(d.getTime(), c || 0); }
 function seen(o, cut){
  function after(v){ var t = Date.parse(v || ''); return t >= cut; }
  var s = String(o.status || '');
  return after(o.created_at) || after(o.updated_at) || after(o.paid_at) || (o.is_scheduled && after(o.scheduled_at)) || (s !== 'Completato' && s !== 'Annullato') || (o.payment_method === 'Da pagare' && s !== 'Annullato') || !o.created_at;
 }
 function purge(){
  if(!hidden()) return;
  var cut = cutMs(), f = function(o){ return seen(o, cut); };
  try{
   var c = JSON.parse(localStorage.getItem('bp_c_orders') || 'null');
   if(c && c.orders){ var keep = c.orders.filter(f), items = {}; keep.forEach(function(o){ if(c.items && c.items[o.id]) items[o.id] = c.items[o.id]; });
    if(keep.length !== c.orders.length){ c.orders = keep; c.items = items; localStorage.setItem('bp_c_orders', JSON.stringify(c)); } }
  }catch(e){ console.warn('[past] cache', e); }
  try{ if(typeof orders !== 'undefined' && orders.some(function(o){ return !f(o); })){ orders = orders.filter(f); if(typeof renderOrders === 'function') renderOrders(); } }catch(e){ console.warn('[past] mem', e); }
 }
 window.bpPermsApplied = function(){ H.classList.toggle('bp-blind', window.bpBlind()); purge(); histBtn(); };

 /* ---- سجل الزبون ---- */
 function digits(){ var p = document.getElementById('phone'); return p ? p.value.replace(/\D+/g, '') : ''; }
 function fetchHist(phone){
  return Promise.resolve(sb.rpc('bp_customer_history', {p_phone: phone})).then(function(r){ if(r.error) throw r.error; return r.data || []; });
 }
 window.bpHistLast = function(phone){ return fetchHist(phone).then(function(a){ return a[0] || null; }, function(){ return null; }); };
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
 function sheet(list){
  var old = document.getElementById('bpHistOv'); if(old) old.remove();
  var o = document.createElement('div'); o.id = 'bpHistOv'; o.setAttribute('data-noar', '1');
  o.innerHTML = '<div class="bx"><button type="button" class="it" data-x="1">✕ Chiudi · قفل</button>' + (list.length ? list.map(function(h, i){
   var od = h.order, d = new Date(od.created_at);
   return '<button type="button" class="it" data-i="' + i + '"><b>🔁 ' + d.toLocaleDateString('it-IT', {day:'2-digit', month:'2-digit'}) + ' · ' + euro(od.total) + '</b><br>' +
    h.items.filter(function(x){ return !bpIsSvc(x.product_name); }).map(function(x){ return (x.quantity || 1) + '× ' + esc(x.product_name); }).join(' · ') + '</button>';
  }).join('') : '<div style="padding:10px;font-weight:800">Nessun ordine · مفيش أوردرات سابقة</div>') + '</div>';
  o.onclick = function(e){
   if(e.target === o || e.target.closest('[data-x]')) return o.remove();
   var b = e.target.closest('[data-i]'); if(!b) return;
   var h = list[+b.getAttribute('data-i')]; o.remove();
   try{ repeatOrderIntoCart(h.order, h.items, true); }catch(err){ console.warn('[past] repeat', err); alert('Impossibile copiare l’ordine.'); }
  };
  document.body.appendChild(o);
 }
 function histBtn(){
  var p = document.getElementById('phone'); if(!p) return;
  var b = document.getElementById('bpHistBtn'), want = hidden() && digits().length >= 8 && (window.BP_ROLE === 'cashier' || window.BP_ROLE === 'manager');
  if(!want){ if(b) b.remove(); return; }
  if(b) return;
  b = document.createElement('button'); b.id = 'bpHistBtn'; b.type = 'button'; b.className = 'secondary'; b.textContent = '🕘 Ultimi ordini del cliente · آخر أوردراته';
  b.onclick = function(){ b.disabled = true; fetchHist(p.value).then(function(a){ b.disabled = false; sheet(a); }, function(){ b.disabled = false; alert('Serve la connessione · مفيش اتصال'); }); };
  p.parentNode.appendChild(b);
 }
 document.addEventListener('input', function(e){ if(e.target && e.target.id === 'phone') histBtn(); }, true);
 if(typeof window.checkAndShowLastOrderBanner === 'function'){
  var banner = window.checkAndShowLastOrderBanner;
  window.checkAndShowLastOrderBanner = function(){ var r = banner.apply(this, arguments); histBtn(); return r; };
 }

 /* ---- كارت «المكالمات» في الإعدادات ---- */
 function get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
 function set(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
 function card(){
  var host = document.getElementById('settingsTab'); if(!host || document.getElementById('bpCallCfg')) return;
  var c = document.createElement('div'); c.id = 'bpCallCfg'; c.setAttribute('data-noar', '1'); c.dir = 'rtl';
  c.innerHTML = '<b style="display:block;font-size:17px">📞 المكالمات · Chiamate</b><button type="button" class="secondary" data-k="bp_ct_sound"></button><button type="button" class="secondary" data-k="bp_ct_vib"></button><button type="button" class="secondary" data-k="aug">🎄 المعايدة في رسايل الواتساب · Auguri</button>';
  function paint(){
   c.querySelector('[data-k="bp_ct_sound"]').textContent = window.bpAv ? '⚙️ إيه يرن وإيه يسكت' : get('bp_ct_sound') === '0' ? '🔕 الصوت مقفول (الجهاز ده)' : '🔔 الصوت شغال (الجهاز ده)';
   c.querySelector('[data-k="bp_ct_vib"]').textContent = get('bp_ct_vib') === '0' ? '📴 الاهتزاز مقفول (الجهاز ده)' : '📳 الاهتزاز شغال (الجهاز ده)';
  }
  c.addEventListener('click', function(e){ var k = e.target.getAttribute && e.target.getAttribute('data-k'); if(!k) return; if(k === 'aug') return void (window.bpAug && bpAug.open()); if(k === 'bp_ct_sound' && window.bpAv) return bpAv.conf(); set(k, get(k) === '0' ? '1' : '0'); paint(); });
  paint(); host.insertBefore(c, host.firstChild);
  if(window.BP_ROLE === 'manager') aiSelect(c);
 }
 function aiSelect(c){
  var l = document.createElement('label'); l.textContent = 'تحليل المكالمة (Gemini)';
  var s = document.createElement('select');
  s.innerHTML = '<option value="pair">⚡ موديلين مع بعض (أسرع)</option><option value="backup">🪙 موديل واحد والتاني احتياطي (أوفر)</option>';
  s.disabled = true; l.appendChild(s); c.appendChild(l);
  Promise.resolve(sb.from('bp36_data').select('data').eq('key', 'call_cfg').maybeSingle()).then(function(r){ if(r.error) return; s.value = r.data && r.data.data && r.data.data.mode === 'backup' ? 'backup' : 'pair'; s.disabled = false; }, function(){});
  s.onchange = function(){
   s.disabled = true;
   Promise.resolve(sb.from('bp36_data').upsert({key: 'call_cfg', data: {mode: s.value}, updated_at: new Date().toISOString()})).then(function(r){ s.disabled = false; if(r.error) alert('ما اتحفظش · ' + r.error.message); }, function(){ s.disabled = false; alert('مفيش اتصال'); });
  };
 }
 document.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('[data-tab="settings"]')) setTimeout(card, 100); }, true);
 if(window.BP_PERMS) window.bpPermsApplied();
})();
