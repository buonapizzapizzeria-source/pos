/* ===== b38.395: شريط توصيل موحّد = وضع العربية + الجيرو (Ordini) + Autisti =====
   نفس الأزرار ونفس الرسائل ونفس منطق CONTROLLO BORSA في التلات مواقع:
   📩 في الطريق (In arrivo) · 📩 أنا تحت (Sono qui) · 📣 كلاكس · ✅ تم التسليم · 🛍️ الشنطة
   الرسائل بتتبني من نفس دوال وضع العربية (waText/smsUrl) فتحتوي لينك التتبع + «Sono qui». */
(function(){
 function X(){ return window.bpCarX || null; }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function find(id){ try{ return (orders || []).find(function(x){ return String(x.id) === String(id); }); }catch(e){ return null; } }
 function nid(id){ return /^\d+$/.test(String(id)) ? Number(id) : id; }
 var st = document.createElement('style');
 st.textContent = '.bpd-bar{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.bpd-bar button{border:1px solid #cfd6e4;background:#fff;color:#1f2328;border-radius:12px;padding:12px 8px;font:800 14px inherit;font-family:inherit;cursor:pointer}.bpd-bar button small{display:block;font-size:12px;font-weight:600;opacity:.75;margin-top:2px}.bpd-bar button.ok{background:#2f7d4f;color:#fff;border-color:#2f7d4f;grid-column:1/-1}'
  + 'html.bp-dark .bpd-bar button,body.dark-mode .bpd-bar button{background:#1b2236;color:#f2f4f7;border-color:#334}html.bp-dark .bpd-bar button.ok,body.dark-mode .bpd-bar button.ok{background:#2f7d4f;color:#fff}'
  + '.bpd-bag{border:2px solid #d9a21b;border-radius:12px;padding:8px 10px;margin:8px 0;cursor:pointer;background:#fff8e1;color:#3a2a00}.bpd-bag.ok{border-color:#2f7d4f;background:#e8f6ee;color:#12361f}.bpd-bag b{display:block;font-size:13px}.bpd-bag span{display:block;font-size:15px;font-weight:800;margin-top:2px}'
  + '.bpd-card{border:1px solid #d6dbe8;border-radius:14px;padding:10px 12px;margin:10px 0;background:#fff}html.bp-dark .bpd-card,body.dark-mode .bpd-card{background:#141a2b;border-color:#2a3350;color:#f2f4f7}.bpd-t{display:flex;justify-content:space-between;gap:8px;font-size:16px}.bpd-a{margin:4px 0;font-size:14px;opacity:.85}.bpd-q{display:flex;gap:8px;margin-top:6px}.bpd-q a,.bpd-q button{flex:1;text-align:center;text-decoration:none;border:1px solid #cfd6e4;background:#fff;color:#1f2328;border-radius:12px;padding:10px 6px;font:800 14px inherit;font-family:inherit;cursor:pointer}'
  + '.bpd-h{font:900 16px inherit;margin:14px 0 4px}';
 document.head.appendChild(st);
 window.bpDelBar = function(o, op){
  var x = X(); if(!x || !o) return ''; var T = x.T, id = esc(o.id), I = function(a, b){ return x.lang() === 'it' ? a : b; }, wa = x.ch() === 'sms' ? 'SMS' : 'WhatsApp';
  return '<div class="bpd-bar" data-bpd-o="' + id + '"><button type="button" data-bpd="way">🛵 ' + I('Sto arrivando', 'في الطريق') + '<small>' + I(wa + ' con il link', wa + ' باللينك') + '</small></button><button type="button" data-bpd="here">🔔 ' + I('Sono qui', 'أنا تحت') + '<small>' + I('gli squilla il telefono', 'تليفونه يرن') + '</small></button><button type="button" data-bpd="honk">📣 ' + I('Clacson', 'كلاكس') + '<small>' + I('se ha la pagina aperta', 'لو فاتح الصفحة') + '</small></button><button type="button" data-bpd="pin">📌 ' + I('Posizione', 'الموقع') + (o.dest_lat != null ? ' ✅' : '') + '<small>' + I('la porta esatta', 'الباب بالظبط') + '</small></button>' + (window.bpBuono ? bpBuono.btn(o) : '') + (op && op.nodone ? '' : '<button type="button" class="ok" data-bpd="done">' + T('done') + '</button>') + '</div>';
 };
 window.bpDelBag = function(o){
  var x = X(); if(!x || !o) return ''; var g = x.bagLine(o); if(!g) return '';
  var T = x.T, ok = !!(window.bpBag && bpBag.ok(o.id));
  return '<div class="bpd-bag' + (ok ? ' ok' : '') + '" data-bpd="bag" data-bpd-o="' + esc(o.id) + '"><b>' + T('bag') + (ok ? ' ✅' : ' ☐') + '</b><span>' + g.map(esc).join(' + ') + '</span></div>';
 };
 window.bpDelCard = function(o){
  var x = X(); if(!x) return ''; var T = x.T, tel = String(o.phone || '').replace(/[^\d+]/g, ''), tot = '';
  try{ tot = euro(o.total); }catch(e){ tot = '€' + Number(o.total || 0).toFixed(2); }
  var pay = ''; try{ pay = typeof bpGiroPay === 'function' ? bpGiroPay(o, true) : ''; if(x.lang() !== 'it') pay = pay.replace('PAGATO IN APP', 'مدفوع في التطبيق').replace('GIÀ PAGATO', 'مدفوع خلاص').replace('PORTA POS', 'خد معاك الـ POS').replace('Da pagare (credito)', 'على الحساب').replace('INCASSA', 'حصّل كاش'); }catch(e){}
  return '<div class="bpd-card" data-bpd-o="' + esc(o.id) + '"><div class="bpd-t"><b dir="auto">' + esc(o.customer_name || o.phone || T('cust')) + ' <small>#' + esc(o.id) + '</small></b><span>' + esc(tot) + '</span></div>'
   + '<div class="bpd-a">📍 ' + esc(o.address || '—') + ' ' + pay + '</div>' + window.bpDelBag(o)
   + '<div class="bpd-q">' + (tel ? '<a href="tel:' + esc(tel) + '">' + T('call') + '</a>' : '') + '<a href="' + esc(x.mapsUrl(o)) + '" target="_blank" rel="noopener">' + T('map') + '</a></div>' + window.bpDelBar(o) + '</div>';
 };
 /* قسم «توصيلات جارية» في Autisti: كل أوردرات In consegna */
 window.bpDelOrders = function(){
  var x = X(); if(!x) return ''; var l = [];
  try{ l = (orders || []).filter(function(o){ return x.isDeliv(o) && o.address && x.stOf(o) === 'In consegna'; }); }catch(e){}
  if(!l.length) return '';
  return '<div class="bpd-h">🛵 ' + (x.lang() === 'it' ? 'Consegne in corso' : 'توصيلات جارية') + ' (' + l.length + ')</div>' + l.map(window.bpDelCard).join('');
 };
 function openMsg(url){ if(!url) return; if(/^sms:/i.test(url)) location.href = url; else window.open(url, '_blank'); }
 function refresh(){ try{ if(typeof renderOrders === 'function') renderOrders(); }catch(e){} try{ if(window.__bpDrRender) window.__bpDrRender(); }catch(e){} }
 document.addEventListener('click', async function(e){
  var el = e.target.closest && e.target.closest('[data-bpd]'); if(!el) return;
  var k = el.getAttribute('data-bpd'), h = el.closest('[data-bpd-o]') || el, oid = h.getAttribute('data-bpd-o'), x = X(), o = find(oid);
  if(!x || !o) return; e.preventDefault(); e.stopPropagation();
  if(k === 'bag'){ if(window.bpBag) bpBag.toggle(oid); return refresh(); }
  if(k === 'honk') return window.bpHonk && bpHonk(oid, el);
  if(k === 'pin') return window.bpPinDest && bpPinDest(oid);
  if(k === 'here') return openMsg(x.smsUrl(o, 'here'));
  if(k === 'way'){
   var y9 = window.bpDayTag && bpDayTag(o); if(y9 && !confirm(x.lang() === 'it' ? '📅 È prenotato per ' + y9.g + ' ' + y9.d + '. Mandare «sto arrivando» adesso?' : '📅 ده محجوز ليوم ' + y9.ar + ' ' + y9.d + '. تبعت «في الطريق» دلوقتي؟')) return;
   if(window.bpBag && !bpBag.ok(oid) && x.bagLine(o)){ if(!confirm(x.T('bagask'))) return; bpBag.set(oid, true); }
   openMsg(x.smsUrl(o, 'way'));
   try{ var s = x.stOf(o); if(s !== 'In consegna' && s !== 'Completato'){ await updateOrderStatus(nid(oid), 'In consegna'); } }catch(err){ console.warn('[bpdelbar]', err); }
   return setTimeout(refresh, 1200);
  }
  if(k === 'done'){
   el.disabled = true;
   try{ await updateOrderStatus(nid(oid), 'Completato'); }catch(err){ console.warn('[bpdelbar]', err); alert(x.T('fail')); }
   return refresh();
  }
 }, true);
})();
