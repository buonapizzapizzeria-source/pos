
/* ===== b38.93 · وضع الصالة / المناسبة: أرقام نداء، دفع مقدم، لوحة تسليم (sql/sala_01.sql) =====
   الميزة بتفضل مخفية لحد ما أعمدة sala_01 تكون موجودة في القاعدة. */
(function(){
 'use strict';
 var MK = 'bp_sala_mode', LK = 'bp_sala_local';
 var TAG_RE = /\s*\[SALA(?: [A-Z]\d+)?\]|\s*\[SERVITO\]/g, PAID = '[✅ PAGATO]';
 var ready = false, open = false, linkFrom = null, busy = {};
 function cfgOn(){ try{ return !window.TemplateConfig || window.TemplateConfig.feature('salaQueue'); }catch(e){ return true; } }
 function mode(){ try{ return ready && localStorage.getItem(MK) === '1'; }catch(e){ return false; } }
 function L(it, ar){ try{ return bpL(it, ar); }catch(e){ return it; } }
 function code(o){ var m = String((o && o.notes) || '').match(/\[SALA ([A-Z]\d+)\]/); return m ? m[1] : ''; }
 function no(o){ if(!o) return ''; return o.call_no ? String(o.call_no) : code(o); }
 function paid(o){ return /PAGATO\]/.test(String(o.notes || '')); }
 window.bpSalaNo = no;

 /* ---------- b38.94: modalità evento unica per tutti i dispositivi (sql/sala_02.sql). MK = copia locale (offline) ---------- */
 var shared = false, setAt = 0, CFG = {};
 /* b38.522: الوضع الأسبوعي. نفس الدالة بالظبط في sala.html (التلفزيون): أي تعديل هنا يتعمل هناك */
function salaNow(c, t){
 c = c || {}; var H = 3600000, hit = null;
 if(c.on === true && t - Date.parse(c.at || 0) < 18 * H) return {on: true, man: 1, st: c.st === 'easy' ? 'easy' : 'full', m: c.active, txt: ''};
 (c.sch || []).slice().sort(function(a, b){ return (b.date ? 1 : 0) - (a.date ? 1 : 0); }).some(function(s){
  if(!s || s.off) return false;
  return [0, -1].some(function(d){
   var b = new Date(t); b.setHours(0, 0, 0, 0); b.setDate(b.getDate() + d);
   var k = b.getFullYear() + '-' + ('0' + (b.getMonth() + 1)).slice(-2) + '-' + ('0' + b.getDate()).slice(-2);
   if(s.date ? s.date !== k : (s.days || []).indexOf(b.getDay()) < 0) return false;
   var f = String(s.from || '18:00').split(':'), e = String(s.to || '23:30').split(':'), a = new Date(b), z = new Date(b); a.setHours(+f[0], +f[1] || 0); z.setHours(+e[0], +e[1] || 0); if(z <= a) z.setDate(z.getDate() + 1);
   if(t < +a || t >= +z) return false; hit = {on: true, id: s.id, st: s.st === 'full' ? 'full' : 'easy', m: s.m || c.active, txt: s.txt || '', n: s.n || '', end: +z}; return true;
  });
 });
 if(hit && Date.parse(c.off_until || 0) > t) return {on: false, st: hit.st, hit: hit, end: hit.end};
 return hit || {on: false, st: 'easy'};
}
var RAW = null, NOW = {on: false, st: 'easy'}; try{ RAW = JSON.parse(localStorage.getItem('bp_sala_cfg_c') || 'null'); }catch(e){}
function apply(){ if(!RAW) return; NOW = salaNow(RAW, Date.now()); CFG = Object.assign({}, RAW, {active: NOW.on && NOW.m || RAW.active}); try{ var v = NOW.on ? '1' : '0'; if(localStorage.getItem(MK) !== v) localStorage.setItem(MK, v); }catch(e){} }
function easy(){ return mode() && NOW.st === 'easy'; }
function keep(c){ if(!c) return; RAW = c; try{ localStorage.setItem('bp_sala_cfg_c', JSON.stringify(c)); }catch(e){} apply(); }
apply(); setInterval(apply, 15000);
async function pull(){
  if(Date.now() - setAt < 3000) return;
  try{ var t = Date.now(), r = await sb.rpc('bp_sala_cfg'); if(!r.error && t > setAt){ shared = true; keep(r.data); } }catch(e){}
 }
 async function setMode(on, st){
  setAt = Date.now();
  try{ localStorage.setItem(MK, on ? '1' : '0'); }catch(e){}
  render();
  try{ var p = {on: on, off_until: !on && NOW.end ? new Date(NOW.end).toISOString() : null}; if(on) p.st = st || 'full'; var r = await sb.rpc('bp_sala_set_cfg', {p: p}); if(r.error) throw r.error; shared = true; keep(r.data); }
  catch(e){ say(L('Salvato solo su questo dispositivo (nessuna connessione o SQL mancante).', 'اتحفظ على الجهاز ده بس (مفيش نت أو SQL ناقص).')); }
 }

 /* ---------- codice locale di riserva (solo offline): lettera del dispositivo + progressivo ---------- */
 function localCode(){
  var s = {}; try{ s = JSON.parse(localStorage.getItem(LK) || '{}'); }catch(e){}
  if(!s.l) s.l = 'ABCDEFGHJKMNPRSTUVWXYZ'.charAt(Math.floor(Math.random() * 22));
  s.n = (Number(s.n) || 0) % 99 + 1;
  try{ localStorage.setItem(LK, JSON.stringify(s)); }catch(e){}
  return s.l + s.n;
 }

 /* ---------- stili ---------- */
 var css = document.createElement('style');
 css.textContent = '#bpSalaFab{position:fixed;left:10px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:9000;border:0;border-radius:999px;padding:12px 16px;font-weight:900;font-size:15px;background:#344054;color:#fff;border:2px solid #fff;transform:translateZ(0)}' /* niente ombra sfocata e livello proprio: non si ridisegna mentre si scorre */
  + '#bpSalaFab.on{background:#e8590c}#bpSalaFab b{background:#fff;color:#1f2328;border-radius:999px;padding:1px 8px;margin-inline-start:6px}'
  + '.bpsl-w{position:fixed;inset:0;z-index:100000;background:#f6f4ef;color:#1f2328;overflow:auto;padding:max(12px,env(safe-area-inset-top)) 12px 90px}'
  + '.bpsl-ask{position:fixed;inset:0;z-index:100001;background:#0009;display:flex;align-items:flex-end;justify-content:center}'
  + '.bpsl-box{background:#fff;color:#1f2328;width:100%;max-width:460px;border-radius:18px 18px 0 0;padding:16px 14px calc(16px + env(safe-area-inset-bottom));text-align:center;max-height:92vh;overflow:auto}'
  + '.bpsl-box button,.bpsl-w button{border:0;border-radius:12px;font-weight:900;font-size:16px;padding:13px 10px;cursor:pointer;background:#eaecf0;color:#1f2328}'
  + '.bpsl-box button{display:block;width:100%;margin-top:9px}.bpsl-box input{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:2px solid #d0d5dd;font-size:17px;margin-top:9px}'
  + '.bpsl-w button.g,.bpsl-box button.g{background:#067647;color:#fff}.bpsl-w button.o,.bpsl-box button.o{background:#e8590c;color:#fff}.bpsl-w button.b,.bpsl-box button.b{background:#175cd3;color:#fff}'
  + '.bpsl-h{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}.bpsl-h strong{font-size:20px;flex:1}'
  + '.bpsl-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}'
  + '.bpsl-c{background:#fff;border-radius:16px;padding:12px;border:3px solid #e4e7ec}.bpsl-c.rd{border-color:#067647;background:#ecfdf3}.bpsl-c.late{border-color:#e8590c;background:#fff4ed}.bpsl-c.sel{outline:4px solid #175cd3}'
  + '.bpsl-t{display:flex;justify-content:space-between;align-items:center}.bpsl-n{font-size:46px;font-weight:950;line-height:1}'
  + '.bpsl-p{font-weight:900;border-radius:8px;padding:4px 9px;color:#fff;background:#067647;font-size:13px}.bpsl-p.no{background:#b42318}'
  + '.bpsl-i{margin:8px 0;font-size:14px;line-height:1.45}.bpsl-b{display:flex;gap:6px}.bpsl-b button{flex:1;font-size:14px;padding:12px 4px}'
  + '.bpsl-big{font-size:96px;font-weight:950;line-height:1}.bpsl-qr svg{width:220px;height:220px}'
  /* b38.132: scheda numero + QR rifatta */
  + '.bpsl-box.bpq{padding:0 0 calc(14px + env(safe-area-inset-bottom));border-radius:26px 26px 0 0;background:#f6f3ee;overflow:hidden}'
  + '.bpq-top{position:relative;padding:20px 16px 56px;background:linear-gradient(135deg,#c8102e 0%,#e8590c 70%,#f5a524 130%);color:#fff;overflow:hidden}'
  + '.bpq-top:after{content:"\\1F355";position:absolute;right:-8px;top:-14px;font-size:100px;opacity:.16;transform:rotate(18deg)}'
  + '.bpq-top small{display:block;font-weight:900;letter-spacing:.12em;opacity:.92;font-size:13px}'
  + '.bpq-num{font-size:88px;font-weight:950;line-height:1;margin-top:4px;text-shadow:0 4px 0 #0003}'
  + '.bpq-card{position:relative;margin:-40px 18px 0;background:#fff;border-radius:24px;padding:16px 14px 12px;box-shadow:0 14px 34px #7a4a1c33}'
  + '.bpq-qr{display:flex;justify-content:center;min-height:236px;align-items:center}.bpq-qr svg{width:236px;height:236px}.bpq-qr i{font-style:normal;color:#8a7f73;font-weight:800}'
  + '.bpq-cap{font-weight:900;font-size:16px;margin-top:6px}.bpq-cap small{display:block;font-weight:700;color:#8a7f73;font-size:13px;margin-top:2px}'
  + '.bpq-st{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 18px 4px}'
  + '.bpq-st span{background:#fff;border-radius:16px;padding:10px 4px;font-weight:800;font-size:12px;line-height:1.25;box-shadow:0 4px 12px #7a4a1c14}.bpq-st span b{display:block;font-size:24px;margin-bottom:2px}'
  + '.bpq-off{margin:14px 18px 0;background:#fffaeb;color:#b54708;border-radius:16px;padding:14px;font-weight:800}'
  + '.bpq-bt{display:flex;gap:8px;margin:12px 18px 0}.bpq-bt button{margin-top:0!important;flex:1}';
 document.head.appendChild(css);

 function sheet(html){
  var w = document.createElement('div'); w.className = 'bpsl-ask'; w.setAttribute('data-noar', '1');
  w.innerHTML = '<div class="bpsl-box">' + html + '</div>'; document.body.appendChild(w); return w;
 }
 function say(msg){ var w = sheet('<p style="font-weight:800">' + esc(msg) + '</p><button data-k="x">OK</button>'); w.onclick = function(e){ if(e.target === w || e.target.closest('button')) w.remove(); }; }

 /* ---------- al salvataggio: come paga? (pagamento anticipato = regola, eccezione col nome) ---------- */
 function askPay(){
  var q = window.__bpSalaPay; if(q){ window.__bpSalaPay = null; return Promise.resolve(q); } /* cassa rapida: già scelto */
  var tbl = el('type').value === 'Tavolo';
  return new Promise(function(done){
   var w = sheet('<div style="font-size:20px;font-weight:950">📣 ' + L('Ordine in sala', 'أوردر صالة') + ' · ' + euro(getGrandTotal()) + '</div>'
    + '<button class="g" data-k="Contanti">✅ 💶 ' + L('PAGATO in contanti', 'دفع كاش') + '</button>'
    + '<button class="b" data-k="Carta">✅ 💳 ' + L('PAGATO con POS', 'دفع POS') + '</button>'
    + (tbl ? '<button data-k="later">⏳ ' + L('Paga dopo (al tavolo)', 'يدفع بعد ما ياكل') + '</button>' : '<button data-k="no">⏳ ' + L('Non ha pagato (eccezione)', 'ما دفعش (استثناء)') + '</button>')
    + '<div data-ex hidden><input maxlength="40" placeholder="' + L('Nome del cliente', 'اسم الزبون') + '"><button class="o" data-k="ex">' + L('Conferma: paga al ritiro', 'تأكيد: يدفع وقت الاستلام') + '</button></div>'
    + '<button data-k="norm">🧾 ' + L('Ordine normale (non sala)', 'أوردر عادي (مش صالة)') + '</button>'
    + '<button data-k="x">✖ ' + L('Annulla', 'إلغاء') + '</button>');
   var inp = w.querySelector('input'), t0 = Date.now();
   inp.value = el('customer').value.trim();
   w.onclick = function(e){
    if(Date.now() - t0 < 300) return;
    var b = e.target.closest('button'); if(!b) return;
    var k = b.getAttribute('data-k');
    if(k === 'no'){ w.querySelector('[data-ex]').hidden = false; inp.focus(); return; }
    if(k === 'ex'){ var n = inp.value.trim(); if(n.length < 2){ inp.style.borderColor = '#b42318'; inp.focus(); return; } el('customer').value = n; }
    w.remove(); done(k === 'x' ? null : k);
   };
  });
 }
 /* الوضع الخفيف: اللي واقف قدامك بس (أسبورتو أو ترابيزة، من غير تليفون، ومش محجوز لبعدين). الباقي أوردر عادي زي كل يوم */
function easyCan(t){
 if(t.value !== 'Asporto' && t.value !== 'Tavolo') return false; var ph = el('phone'); if(ph && ph.value.replace(/\D/g, '').length > 5) return false;
 try{ var m = /^(\d\d?):(\d\d)/.exec(getSelectedDeliveryTime() || ''); if(m){ var n = new Date(), d = (+m[1] * 60 + +m[2]) - (n.getHours() * 60 + n.getMinutes()); if(d < -720) d += 1440; if(d > 60) return false; } if(window.__ov && __ov.selDay){ var z = new Date(); z.setHours(0, 0, 0, 0); if(__ov.selDay() > z.getTime()) return false; } }catch(e){}
 return true;
}
function isSalaCandidate(){
  var t = el('type'), a = el('address');
  var editing = false; try{ editing = !!editingOrderId; }catch(e){}
 if(!(mode() && !editing && cart.size && t && !(a && a.value.trim()))) return false;
 return !easy() || easyCan(t);
 }
 if(typeof bpAddSaveLayer === 'function'){
  /* esterno: in modalità evento un ordine senza indirizzo e senza tavolo è un Asporto (niente avvisi «cliente senza dati») */
  bpAddSaveLayer(96, async function(next){
   if(!easy() && isSalaCandidate() && el('type').value !== 'Asporto' && el('type').value !== 'Tavolo'){ el('type').value = 'Asporto'; try{ toggleAddress(); }catch(e){} }
   return next();
  });
  /* interno, subito sopra l'offline (10): aggiunge pagamento e marcatore alle note */
  bpAddSaveLayer(15, async function(next){
   if(!isSalaCandidate()) return next();
   if(easy()){ /* من غير ولا سؤال: الرقم والـQR لوحدهم، والدفع زي الأوردر العادي */
   var nb = el('notes').value, lc = localCode(); el('notes').value = (nb.replace(TAG_RE, '').trim() + ' [SALA ' + lc + ']').trim();
   var iz = await next(); if(!iz){ if(cart.size) el('notes').value = nb; return iz; } showNumber(iz, lc, true); return iz;
  }
  var k = await askPay();
   if(!k) return null;
   if(k === 'norm') return next();
   var before = el('notes').value, payBefore = el('payment').value, local = localCode();
   var clean = before.replace(TAG_RE, '').replace(/\s*\[✅ PAGATO\]/g, '').trim();
   if(k === 'ex' || k === 'later'){
    if(el('payment').value === 'Da pagare') el('payment').value = 'Contanti';
    el('notes').value = (clean + ' [SALA ' + local + ']').trim();
   } else {
    el('payment').value = k;
    el('notes').value = (clean + ' [SALA ' + local + '] ' + PAID).trim();
   }
   try{ onPaymentMethodChange(); }catch(e){}
   var id = await next();
   if(!id){ if(cart.size){ el('notes').value = before; el('payment').value = payBefore; } return id; }
   showNumber(id, local);
   return id;
  });
 } else console.error('[bp] bpAddSaveLayer mancante: modalità sala non attiva');

 /* ---------- numero grande + QR sullo schermo di chi ha preso l'ordine ---------- */
 var qrLoad = null;
 function loadQr(){
  if(window.qrcode) return Promise.resolve();
  if(!qrLoad) qrLoad = new Promise(function(ok, ko){ var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'; s.onload = ok; s.onerror = function(){ qrLoad = null; ko(); }; document.head.appendChild(s); });
  return qrLoad;
 }
 async function showNumber(id, local, soft){
  var offline = String(id).indexOf('OFF-') === 0, o = null;
  if(!offline){
   o = (orders || []).find(function(x){ return String(x.id) === String(id); });
   if(!o || !o.track_token){ try{ var r = await sb.from('orders').select('*').eq('id', id).maybeSingle(); o = r.data || o; }catch(e){} }
  }
  var n = (o && no(o)) || local, tb = o && o.table_no;
  try{ if(o && o.track_token && window.bpCdSala) setTimeout(function(){ bpCdSala(tb || n, trackingUrl(o), !!tb); }, 900); }catch(e){}
  if(soft && window.bpSala2) return bpSala2.card(o, n, offline);
  var w = sheet('<div class="bpq-top"><small>' + (tb ? L('TAVOLO', 'ترابيزة') : L('NUMERO', 'رقم النداء')) + '</small><div class="bpq-num">' + esc(tb || n) + '</div></div>'
   + (offline ? '<div class="bpq-off">📴 ' + L('Offline: scrivi il numero per il cliente', 'أوفلاين: قول الرقم للزبون') + '</div>'
     : '<div class="bpq-card"><div class="bpq-qr"><i>…</i></div><div class="bpq-cap">' + L('Inquadra per seguire l’ordine', 'امسح الكود لمتابعة الأوردر') + '<small>' + L('Il telefono suona quando è pronto', 'الموبايل يرنّ لما يجهز') + '</small></div></div>'
     + '<div class="bpq-st"><span><b>📱</b>' + L('Inquadra il QR', 'امسح الكود') + '</span><span><b>👀</b>' + L('Tieni aperta la pagina', 'سيب الصفحة مفتوحة') + '</span><span><b>📺</b>' + L('Guarda il tuo numero', 'بص على رقمك') + '</span></div>')
   + '<div class="bpq-bt"><button class="g" data-k="x">OK</button></div>');
  w.firstChild.classList.add('bpq');
  w.onclick = function(e){ if(e.target === w || e.target.closest('button')) w.remove(); };
  if(o && o.track_token){ try{ await loadQr(); var q = window.qrcode(0, 'M'); q.addData(trackingUrl(o)); q.make(); var h = w.querySelector('.bpq-qr'); if(h) h.innerHTML = q.createSvgTag(5, 8); }catch(e){} }
 }

 /* ---------- ricevuta (ESC/POS): stato pagamento + QR di tracking ---------- */
 /* b38.112: tagliando del cliente compatto: ogni passo su una sola riga (max 42 caratteri) */
 function steps(o, qr){
  var l = [], n = 1;
  if(qr) l.push((n++) + '. INQUADRA IL QR per seguire l\'ordine');
  if(o.table_no) l.push((n++) + '. RESTA AL TAVOLO: ti serviamo noi');
  else { l.push((n++) + '. GUARDA LA TV: aspetta il numero ' + no(o)); l.push((n++) + '. RITIRA AL BANCO con questo biglietto'); }
  return l;
 }
 var RING = 'Premi AVVISAMI: il telefono squilla!';
 function escFoot(d, o){
  if(!no(o)) return;
  var mid = {a: 'c', b: 1, h: 2};
  d.cut();
  d.raw([0x1B, 0x32]); /* interlinea normale: niente righe sopra il QR */
  try{ d.p(String(bpBrandName()).toUpperCase(), mid); }catch(e){}
  d.p(o.table_no ? 'TAVOLO ' + o.table_no : 'NUMERO ' + no(o), {a: 'c', b: 1, w: 3, h: 3});
  d.bar(paid(o) ? 'PAGATO' : 'DA PAGARE', '', {c: 1, b: 1, w: 2, h: 2});
  var u = ''; try{ u = trackingUrl(o); }catch(e){}
  var qr = !!u && !isPrivateUrl(u), l = steps(o, qr), i = 0;
  d.gap(14);
  if(qr){
   d.p(l[i++], mid);
   d.gap(10); d.qrCode(u, 6); d.gap(16);
   d.bar(RING, '', {c: 1, b: 1, h: 2});
   d.gap(14);
  }
  for(; i < l.length; i++){ d.p(l[i], mid); d.gap(8); }
 }

 /* ---------- stampa a immagine (RawBT / browser): stesso blocco in HTML, sotto la ricevuta ---------- */
 if(typeof bpAddPrintReceiptLayer === 'function') bpAddPrintReceiptLayer(15, function(format, next){
  var box = null;
  try{
   var po = currentPrintedOrder, rc = document.getElementById('receiptContainer');
   if(po && rc && rc.firstElementChild && no(po) && !document.body.classList.contains('bp23-kitchen-print')){
    var u = ''; try{ u = trackingUrl(po); }catch(e){}
    var img = '', qr = !!(u && window.qrcode && !isPrivateUrl(u)), l = steps(po, qr), li = function(t){ return '<div style="font-size:13px;white-space:nowrap">' + esc(t) + '</div>'; };
    if(qr){ var q = window.qrcode(0, 'M'); q.addData(u); q.make(); img = li(l.shift()) + '<img alt="" style="width:190px;height:190px" src="' + q.createDataURL(4, 4) + '"><div style="font-size:13px;background:#000;color:#fff;padding:3px;-webkit-print-color-adjust:exact;print-color-adjust:exact">' + esc(RING) + '</div>'; }
    img += l.map(li).join('');
    box = document.createElement('div'); box.setAttribute('style', 'text-align:center;color:#000;background:#fff;font-weight:900;padding:6px 0');
    box.innerHTML = '<div style="font-size:30px">' + esc(po.table_no ? 'TAVOLO ' + po.table_no : 'NUMERO ' + no(po)) + '</div><div style="font-size:20px;border:3px solid #000;margin:4px 0">' + (paid(po) ? 'PAGATO' : 'DA PAGARE') + '</div>' + img;
    rc.insertBefore(box, rc.firstElementChild.nextSibling);
   }
  }catch(e){ console.warn('[bpSala] stampa', e); }
  var off = function(){ try{ if(box) box.remove(); }catch(e){} };
  var r; try{ r = next(format); }catch(e){ off(); throw e; }
  return Promise.resolve(r).then(function(v){ off(); return v; }, function(e){ off(); throw e; });
 });

 /* ---------- lista ---------- */
 function list(){ return (orders || []).filter(function(o){ var s = normStatus(o.status); return no(o) && s !== 'Completato' && s !== 'Annullato' && Date.now() - new Date(o.created_at).getTime() < 18 * 3600000; }); }
 function done10(){ return (orders || []).filter(function(o){ return no(o) && normStatus(o.status) === 'Completato' && Date.now() - new Date(o.called_at || o.updated_at || o.created_at).getTime() < 3600000; }).slice(0, 6); }
 function find(id){ return (orders || []).find(function(x){ return String(x.id) === String(id); }); }
 function served(o){ return /\[SERVITO\]/.test(String(o.notes || '')); }
 function label(o){ return o.table_no ? 'T' + o.table_no : no(o); }
 function mins(o){ return o.called_at ? Math.max(0, Math.floor((Date.now() - new Date(o.called_at).getTime()) / 60000)) : 0; }
 function itemsHtml(o){
  return (itemsByOrder.get(o.id) || []).filter(function(i){ return String(i.size || '') !== 'Servizio'; })
   .map(function(i){ return '<div><b>' + esc(i.quantity) + '×</b> ' + esc(i.product_name) + (i.size && i.size !== 'Normale' ? ' (' + esc(i.size) + ')' : '') + '</div>'; }).join('');
 }
 function card(o){
  var rd = normStatus(o.status) === 'Pronto', m = mins(o);
  return '<div class="bpsl-c' + (rd ? (m >= 5 ? ' late' : ' rd') : '') + (linkFrom === o.id ? ' sel' : '') + '" data-id="' + esc(o.id) + '">'
   + '<div class="bpsl-t"><span class="bpsl-n">' + (o.table_no ? '<small style="font-size:18px">' + L('Tavolo', 'ترابيزة') + ' </small>' + esc(o.table_no) : esc(no(o))) + '</span><span class="bpsl-p' + (paid(o) ? '' : easy() ? ' ez' : ' no') + '">' + (paid(o) ? 'PAGATO' : (easy() ? '' : L('DA PAGARE ', 'لسه عليه ')) + euro(o.total)) + '</span></div>'
   + (o.customer_name ? '<b>' + esc(o.customer_name) + '</b>' : '') + (o.sala_group ? '<div><button data-a="unlink" style="min-height:40px">✂️ ' + L('Slega da', 'فك الربط مع') + ' ' + esc(list().filter(function(x){ return x.sala_group === o.sala_group && x.id !== o.id; }).map(label).join(', ')) + '</button></div>' : '')
   + (rd ? '<div class="bpsl-w1">🔔 ' + L('Chiamato da', 'اتنادى من') + ' ' + m + L(' min', ' د') + '</div>' : '')
   + '<div class="bpsl-i">' + itemsHtml(o) + '</div><div class="bpsl-b">'
   + (rd ? '<button class="o" data-a="recall">🔁 ' + L('Richiama', 'نادي تاني') + '</button>' : '<button class="o" data-a="call">🔔 ' + L('Chiama', 'نادي') + '</button>')
   + '<button class="g" data-a="give">' + (o.table_no ? '🍽️ ' + L('Servito', 'اتقدّم') : '✓ ' + L('Consegnato', 'اتسلّم')) + '</button></div><div class="bpsl-b s">' + (rd ? '<button data-a="back">↩ ' + L('Non pronto', 'لسه') + '</button>' : '<button data-a="link">🔗 ' + L('Lega', 'اربط') + '</button>') + (String(o.id).indexOf('OFF-') === 0 ? '' : '<button data-a="qr">📱 QR</button>') + '</div></div>';
 }
 var lastHtml = '';
 function btnPref(){ try{ return localStorage.getItem('bp_sala_btn') || 'auto'; }catch(e){ return 'auto'; } }
 function paintSet(can){
  var c = document.getElementById('bpSalaSet'); if(!c) return;
  var d = can ? '' : 'none'; if(c.style.display !== d) c.style.display = d; if(!can) return;
  var p = btnPref(), box = c.querySelector('[data-body]'), key = p + (mode() ? 1 : 0) + L('a', 'b');
  if(box.getAttribute('data-key') === key) return;
  box.setAttribute('data-key', key);
  box.innerHTML = '<button type="button" class="green" data-s="open">📣 ' + L('Apri la Sala', 'افتح الصالة') + (mode() ? ' · ' + L('evento acceso', 'المناسبة شغالة') : '') + '</button>'
   + (window.bpSala2 ? '<button type="button" class="secondary btn-sm" data-s="set2">🗓️ ' + L('Giorni, orari e TV', 'الأيام والمواعيد والتلفزيون') + '</button>' : '') + '<button type="button" class="secondary btn-sm" data-s="modes">📋 ' + L('Modi, menu e prezzi', 'الأوضاع والمنيو والأسعار') + '</button>'
   + '<div style="font-weight:800;font-size:13px">' + L('Pulsante 📣 in basso (su questo dispositivo):', 'زرار 📣 اللي تحت (على الجهاز ده):') + '</div>'
   + [['auto', L('Solo quando serve (consigliato)', 'وقت اللزوم بس (المقترح)')], ['always', L('Sempre visibile', 'ظاهر دايماً')], ['never', L('Mai', 'مخفي خالص')]].map(function(x){ return '<button type="button" class="' + (p === x[0] ? 'green' : 'secondary') + ' btn-sm" data-s="' + x[0] + '">' + (p === x[0] ? '✔ ' : '') + x[1] + '</button>'; }).join('');
 }
 document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('#bpSalaSet [data-s]'); if(!b) return;
  var s = b.getAttribute('data-s');
  if(s === 'open') openBoard();
  else if(s === 'modes') window.bpSalaModes();
  else if(s === 'set2') bpSala2.set();
  else { try{ localStorage.setItem('bp_sala_btn', s); }catch(x){} paintFab(); }
 });
 /* b38.98: nello Storico la sala non disegna niente: lo scorrimento deve restare leggero anche a evento acceso */
 function quiet(){ return ['allTab', 'cassaTab'].some(function(id){ var t = document.getElementById(id); return !!(t && !t.classList.contains('hidden')); }); } /* b38.107: anche in Cassa */
 function paintFab(){
  var f = document.getElementById('bpSalaFab'), role = ''; try{ role = BP_ROLE; }catch(e){}
  var logged = false; try{ logged = !!role; }catch(e){}
  var can = ready && cfgOn() && logged && role !== 'viewer' && role !== 'pizzaiolo' && role !== 'driver';
  paintSet(can);
  /* di norma nascosto: compare solo con l'evento acceso o con ordini di sala aperti (scelta per dispositivo) */
  var bar = document.getElementById('bpSalaBar'), pref = btnPref(), show = can && !(bar && bar.offsetParent) && !document.getElementById('bpSl') && /* la barra sala ha già il suo 📣 */ (pref === 'always' || (pref === 'auto' && (mode() || list().length > 0)));
  if(show && quiet()) show = false;
  if(!show){ if(f) f.remove(); return; }
  if(!f){ f = document.createElement('button'); f.id = 'bpSalaFab'; f.type = 'button'; f.setAttribute('data-noar', '1'); f.onclick = openBoard; document.body.appendChild(f); }
  var n = list().filter(function(o){ return !served(o); }).length;
  var h = '📣 ' + L('Sala', 'الصالة') + (n ? '<b>' + n + '</b>' : '');
  if(f.innerHTML !== h) f.innerHTML = h;
  var cl = mode() ? 'on' : ''; if(f.className !== cl) f.className = cl;
 }
 function stateTx(){
 var h = function(t){ var d = new Date(t); return '<bdi dir="ltr">' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + '</bdi>'; };
 if(NOW.on) return (NOW.n ? '<bdi>' + esc(NOW.n) + '</bdi> · ' : '') + (NOW.end ? L('si spegne da sola alle ', 'تقفل لوحدها الساعة ') + h(NOW.end) : L('accesa a mano, tocca per spegnere', 'اتشغلت بإيدك، دوس عشان تقفلها'));
 if(NOW.hit) return L('spenta a mano fino alle ', 'قفلتها بإيدك لحد ') + h(NOW.end) + L(', tocca per riaccendere', '، دوس ترجّعها');
 return L('tocca per accenderla su tutti i dispositivi', 'دوس عشان تشتغل على كل الأجهزة');
}
function render(){
 paintFab();
  var w = document.getElementById('bpSalaBoard'); if(!w || !open) return;
  var every = list(), all = every.filter(function(o){ return !served(o); }), due = every.filter(served), rd = all.filter(function(o){ return normStatus(o.status) === 'Pronto'; }).sort(function(a, b){ return new Date(a.called_at || 0) - new Date(b.called_at || 0); });
  var wt = all.filter(function(o){ return normStatus(o.status) !== 'Pronto'; }).sort(function(a, b){ return new Date(a.created_at) - new Date(b.created_at); });
  var h = '<div class="bpsl-h"><button data-a="close" aria-label="' + L('Chiudi', 'قفل') + '">✕</button><strong>' + L('Sala', 'الصالة') + '</strong><button data-a="set" aria-label="' + L('Impostazioni', 'الإعدادات') + '">⚙️</button></div><button data-a="mode" class="bpsl-m' + (mode() ? ' on' : '') + '"><i></i><span><b>' + (mode() ? (easy() ? L('Accesa, leggera', 'شغالة، خفيفة') : L('Evento acceso', 'المناسبة شغالة')) : L('Spenta', 'مقفولة')) + '</b><small>' + stateTx() + '</small></span></button>'
   + (linkFrom ? '<p style="font-weight:900;color:#175cd3">🔗 ' + L('Tocca 🔗 sul secondo numero (sullo stesso = annulla)', 'دوس 🔗 على الرقم التاني (على نفسه = إلغاء)') + '</p>' : '')
   + (rd.length ? '<h3>🔔 ' + L('Pronti, da ritirare', 'جاهز ومستني') + ' (' + rd.length + ')</h3><div class="bpsl-g">' + rd.map(card).join('') + '</div>' : '')
   + '<h3>👨‍🍳 ' + L('In preparazione', 'قيد التحضير') + ' (' + wt.length + ')</h3><div class="bpsl-g">' + (wt.map(card).join('') || '<p class="bpsl-e">' + L('Nessun numero in attesa.', 'مفيش أرقام مستنية.') + '</p>') + '</div>';
  if(due.length) h += '<h3>💶 ' + L('Serviti, da incassare', 'اتقدّم ولسه ما دفعش') + ' (' + due.length + ')</h3><div class="bpsl-g">' + due.map(function(o){ return '<div class="bpsl-c late" data-id="' + esc(o.id) + '"><div class="bpsl-t"><span class="bpsl-n">' + esc(label(o)) + '</span><span class="bpsl-p' + (paid(o) ? '' : ' no') + '">' + (paid(o) ? 'PAGATO' : euro(o.total)) + '</span></div><div class="bpsl-i">' + itemsHtml(o) + '</div><div class="bpsl-b"><button class="g" data-a="cash">💶 ' + (paid(o) ? L('Chiudi', 'اقفل') : L('Incassa', 'حصّل')) + '</button></div></div>'; }).join('') + '</div>';
  var dn = done10();
  if(dn.length) h += '<h3>✅ ' + L('Consegnati (annulla)', 'اتسلّموا (رجوع)') + '</h3><div class="bpsl-b" style="flex-wrap:wrap">' + dn.map(function(o){ return '<button data-a="undo" data-id="' + esc(o.id) + '" style="flex:0 0 auto;min-width:80px">↩ ' + esc(no(o)) + '</button>'; }).join('') + '</div>';
  if(h !== lastHtml){ lastHtml = h; var y = w.scrollTop; w.innerHTML = h; w.scrollTop = y; }
 }

 /* aggiornamento condizionato: se un altro dispositivo ha già cambiato lo stato, non succede nulla due volte */
 async function move(o, to, extra){
  if(!navigator.onLine){ await updateOrderStatus(o.id, to); return true; }
  var patch = Object.assign({status: to}, extra || {}), was = o.status;
  var r = await sb.from('orders').update(patch).eq('id', o.id).eq('status', o.status).select('id');
  if(r.error){ say('Errore: ' + r.error.message); return false; }
  if(!r.data || !r.data.length){ await loadOrders(); return false; }
  Object.assign(o, patch); if(to === 'Pronto' && was !== 'Pronto') o.called_at = new Date().toISOString();
  return true;
 }
 function askCollect(o){
  return new Promise(function(done){
   var w = sheet('<div class="bpsl-big" style="font-size:60px">' + esc(no(o)) + '</div><div style="font-weight:950;font-size:22px;color:#b42318">DA PAGARE ' + euro(o.total) + '</div>'
    + '<button class="g" data-k="Contanti">💶 ' + L('Incassato in contanti', 'قبضت كاش') + '</button><button class="b" data-k="Carta">💳 ' + L('Incassato con POS', 'قبضت POS') + '</button><button data-k="x">✖ ' + L('Annulla', 'إلغاء') + '</button>');
   var t0 = Date.now();
   w.onclick = function(e){ var b = e.target.closest('button'); if(!b || Date.now() - t0 < 300) return; w.remove(); var k = b.getAttribute('data-k'); done(k === 'x' ? null : k); };
  });
 }
 function askMates(o, mates){
  return new Promise(function(done){
   var w = sheet('<div style="font-weight:950;font-size:20px">🔗 ' + esc(label(o)) + ' + ' + esc(mates.map(label).join(', ')) + '</div>'
    + '<button class="o" data-k="all">🔔 ' + L('Chiama insieme', 'نادي الاتنين مع بعض') + '</button><button class="b" data-k="one">✂️ ' + L('Chiama solo', 'نادي') + ' ' + esc(label(o)) + L('', ' لوحده وفك الربط') + '</button><button data-k="x">✖ ' + L('Aspetta', 'استنى') + '</button>');
   var t0 = Date.now();
   w.onclick = function(e){ var b = e.target.closest('button'); if(!b || Date.now() - t0 < 300) return; w.remove(); var k = b.getAttribute('data-k'); done(k === 'x' ? null : k); };
  });
 }
 /* toglie un numero dal gruppo; se resta da solo anche l'altro si slega */
 async function unlink(o){
  var rest = list().filter(function(x){ return x.sala_group === o.sala_group && x.id !== o.id; }), hit = [o].concat(rest.length === 1 ? rest : []);
  var u = await sb.from('orders').update({sala_group: null}).in('id', hit.map(function(x){ return x.id; })).select('id');
  if(u.error){ say('Errore: ' + u.error.message); return; }
  hit.forEach(function(x){ x.sala_group = null; });
 }
 async function act(a, o){
  if(a === 'call'){
   var mates = o.sala_group ? list().filter(function(x){ return x.sala_group === o.sala_group && x.id !== o.id && normStatus(x.status) !== 'Pronto'; }) : [];
   if(mates.length){
    var how = await askMates(o, mates); if(!how) return;
    if(how === 'one'){ await unlink(o); mates = []; }
   }
   await move(o, 'Pronto');
   for(var i = 0; i < mates.length; i++) await move(mates[i], 'Pronto');
  } else if(a === 'unlink'){ linkFrom = null; await unlink(o);
  } else if(a === 'back'){ await move(o, 'In preparazione');
  } else if(a === 'recall'){
   var r = await sb.from('orders').update({call_count: (Number(o.call_count) || 1) + 1}).eq('id', o.id).select('id');
   if(r.error) say('Errore: ' + r.error.message); else await loadOrders();
  } else if(a === 'give' && o.table_no && !paid(o)){
   /* al tavolo si può pagare dopo: servito, resta aperto fino all'incasso */
   await move(o, 'Pronto', {notes: (String(o.notes || '') + ' [SERVITO]').trim()});
  } else if(a === 'give' && !paid(o) && easy() && !o.table_no){ /* الوضع الخفيف: نفس طريق «Completato» العادي (سؤال الدفع بتاع كل يوم) */
   await updateOrderStatus(o.id, 'Completato'); try{ await loadOrders(); }catch(e){}
  } else if(a === 'give' || a === 'cash'){
   var extra = null;
   if(!paid(o)){
    var m = await askCollect(o); if(!m) return;
    extra = {payment_method: m, notes: (String(o.notes || '') + ' ' + PAID).trim()};
    if(o.payment_method === 'Da pagare') extra.paid_at = new Date().toISOString();
   }
   if(o.table_no) extra = Object.assign({table_no: null}, extra || {}); /* come il resto del programma: tavolo di nuovo libero */
   await move(o, 'Completato', extra);
  } else if(a === 'undo'){ await move(o, 'Pronto');
  } else if(a === 'qr'){
   showNumber(o.id, no(o));
  } else if(a === 'link'){
   if(!linkFrom){ linkFrom = o.id; return; }
   var first = find(linkFrom); linkFrom = null;
   if(!first || first.id === o.id) return;
   var g = first.sala_group || ('g' + first.id);
   var u = await sb.from('orders').update({sala_group: g}).in('id', [first.id, o.id]).select('id');
   if(u.error) say('Errore: ' + u.error.message); else { first.sala_group = g; o.sala_group = g; }
  }
 }
 /* أغاني تلفزيون الصالة: الملفات في storage «sala-music»، والقايمة في إعدادات الصالة المشتركة (cfg.songs) */
 var SONG_TYPES = {mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', ogg: 'audio/ogg'};
 async function songsSheet(){
  var c = await sb.rpc('bp_sala_cfg'); if(c.error){ say('Errore: ' + c.error.message); return; }
  var l = (c.data && c.data.songs) || [];
  async function save(next){ var r = await sb.rpc('bp_sala_set_cfg', {p: {songs: next}}); if(r.error) throw r.error; }
  var w = sheet('<div style="font-weight:950">🎵 ' + L('Musica della TV', 'أغاني التلفزيون') + '</div>'
   + '<p style="margin:10px 0">' + L('Carica solo brani che hai il diritto di far sentire nel locale. MP3, M4A o OGG, massimo 15 MB. Suonano con la modalità evento accesa.', 'ارفع بس الأغاني اللي معاك حق تشغّلها في المحل. MP3 أو M4A أو OGG، أقصى 15 ميجا. بتشتغل ووضع المناسبة شغال.') + '</p>'
   + (l.map(function(x, i){ return '<button data-k="del" data-i="' + i + '">🗑️ ' + esc(x.n) + '</button>'; }).join('') || '<p>' + L('Nessun brano: la TV resta in silenzio.', 'مفيش أغاني: التلفزيون ساكت.') + '</p>')
   + '<input type="file" accept="audio/*,.mp3,.m4a,.aac,.ogg" multiple><button class="g" data-k="up">⬆️ ' + L('Carica', 'ارفع') + '</button><button data-k="x">✖</button>');
  var busy = false;
  w.onclick = async function(e){
   var b = e.target.closest('button'); if(!b || busy){ if(!busy && e.target === w) w.remove(); return; }
   var k = b.getAttribute('data-k');
   try{
    if(k === 'del'){
     var i = Number(b.getAttribute('data-i'));
     if(!confirm(L('Eliminare', 'تمسح') + ' «' + l[i].n + '»?')) return;
     busy = true;
     var d = await sb.storage.from('sala-music').remove([l[i].p]); if(d.error) throw d.error;
     await save(l.filter(function(x, n){ return n !== i; }));
    } else if(k === 'up'){
     var files = [].slice.call(w.querySelector('input').files || []); if(!files.length) return;
     busy = true; b.textContent = '⏳ ' + L('Carico…', 'بيترفع…');
     for(var f = 0; f < files.length; f++){
      var file = files[f], ext = (file.name.split('.').pop() || '').toLowerCase(), type = SONG_TYPES[ext];
      if(!type || file.size > 15728640 || l.length >= 20){ say('⚠️ ' + file.name + ': ' + L('formato non valido, file troppo grande o lista piena', 'نوع غير مدعوم أو ملف كبير أو القايمة مليانة')); continue; }
      var path = Date.now().toString(36) + Math.random().toString(36).slice(2, 8) + '.' + ext;
      var u = await sb.storage.from('sala-music').upload(path, file, {contentType: type, cacheControl: '31536000'}); if(u.error) throw u.error;
      l = l.concat([{p: path, n: file.name.slice(0, 60)}]); await save(l);
     }
    }
   }catch(x){ say('Errore: ' + (x && x.message || x)); }
   w.remove(); if(busy) songsSheet();
  };
 }
 function settings(){
  var base = ''; try{ base = trackingBase(); }catch(e){}
  var w = sheet('<div style="font-weight:950">⚙️ ' + L('Schermi e numeri', 'الشاشات والأرقام') + '</div>'
   + '<p style="margin:10px 0 0">' + L('Apri questi indirizzi sulle TV:', 'افتح العناوين دي على التلفزيونين:') + '</p>'
   + '<p style="word-break:break-all;font-weight:800">👥 ' + esc(base) + 'sala.html<br>👨‍🍳 ' + esc(base) + 'sala.html?v=cucina</p>'
   + '<button class="o" data-k="modes">📋 ' + L('Modi, menu e prezzi', 'الأوضاع والمنيو والأسعار') + '</button><button data-k="tv">👥 ' + L('Apri schermo clienti', 'افتح شاشة الزباين') + '</button><button data-k="kit">👨‍🍳 ' + L('Apri schermo cucina', 'افتح شاشة المطبخ') + '</button>'
   + '<button data-k="songs">🎵 ' + L('Musica della TV', 'أغاني التلفزيون') + '</button>'
   + '<input type="number" inputmode="numeric" min="20" max="999" placeholder="' + L('Numero massimo (es. 100 o 150)', 'أقصى رقم (مثلاً 100 أو 150)') + '"><button class="g" data-k="max">' + L('Salva il massimo', 'احفظ أقصى رقم') + '</button><p style="margin:12px 0 0">🖨️ ' + L('Questo dispositivo stampa (stampa diretta):', 'الجهاز ده بيطبع (الطباعة المباشرة):') + '</p>'
   + [['', L('Tutto (come adesso)', 'الكل (زي دلوقتي)')], ['rc', L('Solo foglio cliente', 'ورقة الزبون بس')], ['kit', L('Solo cucina', 'المطبخ بس')]].map(function(x){ var cur = ''; try{ cur = localStorage.getItem('bp_print_role') || ''; }catch(e){} return '<button data-k="role" data-v="' + x[0] + '"' + (cur === x[0] ? ' class="b"' : '') + '>' + x[1] + '</button>'; }).join('')
   + '<button data-k="x">✖</button>');
  w.onclick = async function(e){
   var b = e.target.closest('button'); if(!b){ if(e.target === w) w.remove(); return; }
   var k = b.getAttribute('data-k');
   if(k === 'modes'){ w.remove(); window.bpSalaModes(); }
   else if(k === 'songs'){ w.remove(); songsSheet(); }
   else if(k === 'role'){ try{ localStorage.setItem('bp_print_role', b.getAttribute('data-v')); }catch(x){} w.remove(); settings(); }
   else if(k === 'tv') window.open('sala.html', '_blank');
   else if(k === 'kit') window.open('sala.html?v=cucina', '_blank');
   else if(k === 'max'){ var v = Number(w.querySelector('input').value); if(!v) return; var r = await sb.rpc('bp_sala_set_max', {p_max: v}); w.remove(); say(r.error ? 'Errore: ' + r.error.message : '✅ 1 → ' + r.data); }
   else w.remove();
  };
 }
 function openBoard(){
  var w = document.getElementById('bpSalaBoard');
  if(!w){
   w = document.createElement('div'); w.id = 'bpSalaBoard'; w.className = 'bpsl-w'; w.dir = L('ltr', 'rtl'); w.setAttribute('data-noar', '1'); document.body.appendChild(w);
   w.addEventListener('click', async function(e){
    var b = e.target.closest('button'); if(!b) return;
    var a = b.getAttribute('data-a');
    if(a === 'close'){ open = false; linkFrom = null; w.remove(); lastHtml = ''; return; }
    if(a === 'mode'){ var on = !mode(); if(!on && !confirm(L('Spegnere la sala su TUTTI i dispositivi?', 'تقفل الصالة على كل الأجهزة؟'))) return; if(on && NOW.hit){ var rr = await sb.rpc('bp_sala_set_cfg', {p: {off_until: null}}); if(rr.error) return say('Errore: ' + rr.error.message); keep(rr.data); render(); return; } if(on && window.bpSala2) return bpSala2.start(); await setMode(on); render(); return; }
    if(a === 'set'){ if(window.bpSala2) bpSala2.set(); else settings(); return; }
    if(a === 'quick'){ window.bpSalaQuick(); return; }
    var host = b.closest('[data-id]'), o = host && find(host.getAttribute('data-id'));
    if(!o || busy[o.id]) return;
    busy[o.id] = 1;
    try{ await act(a, o); }catch(x){ console.warn('[bpSala]', x); say('Errore: ' + (x && x.message || x)); }
    setTimeout(function(){ delete busy[o.id]; }, 700);
    render();
   });
  }
  open = true; lastHtml = ''; render();
  try{ loadOrders(); }catch(e){}
 }

 /* nome della festa/modalità, stampato accanto ad ASPORTO sugli ordini con numero di sala */
 function salaTag(o){
  if(!no(o)) return '';
  var l = (CFG && CFG.modes) || [], m = l.filter(function(x){ return x.id === CFG.active; })[0] || l[0];
  /* il nome della modalita' vale solo per gli ordini di oggi: i vecchi restano «EVENTO» */
  var fresh = !o.created_at || Date.now() - Date.parse(o.created_at) < 18 * 3600000;
  return String((fresh && m && m.n) || 'EVENTO').toUpperCase();
 }
 /* b38.110: in Ordini e Storico gli ordini della festa hanno una fascia viola con nome e numero */
 function mark(listId){
  if(listId !== 'openOrders' && listId !== 'allOrders') return;
  var box = el(listId); if(!box) return;
  if(listId === 'openOrders') doneBox();
  var byId = {}; try{ orders.forEach(function(o){ byId[String(o.id)] = o; }); }catch(e){}
  Array.prototype.forEach.call(box.querySelectorAll('.order'), function(c){
   var o = byId[String(bpOrderKey(c))], t = o && cfgOn() ? salaTag(o) : '', tag = c.querySelector(':scope>.bp-ev');
   swapBtn(c, o, t);
   recallBtn(c, o, t, listId);
   ctrlRow(c, o, t, listId);
   c.classList.toggle('bp-evc', !!t);
   if(!t){ if(tag) tag.remove(); return; }
   if(!tag){ tag = document.createElement('div'); tag.className = 'bp-ev'; tag.setAttribute('data-noar', '1'); c.insertBefore(tag, c.firstChild); }
   var txt = '\uD83C\uDFAA ' + t + ' \u00B7 N.' + no(o);
   if(tag.textContent !== txt) tag.textContent = txt;
  });
 }
 /* b38.111: dentro la scheda dell'ordine si corregge lo sbaglio: festa <-> ordine normale */
 var canJoin = false, joinAsked = false; /* «aggiungi» compare solo se la funzione bp_sala_join esiste (sql/sala_05_join.sql) */
 function probeJoin(){
  if(joinAsked || !ready) return; joinAsked = true;
  sb.rpc('bp_sala_join', {p_id: 0}).then(function(r){ canJoin = !r.error; if(canJoin){ mark('openOrders'); mark('allOrders'); } }, function(){ joinAsked = false; });
 }
 function swapBtn(c, o, t){
  var b = c.querySelector(':scope>.bp-evsw'), want = '';
  try{
   if(o && window.bpSala && window.bpSala.can()){
    probeJoin();
    if(t) want = 'out';
    else if(canJoin && mode() && !/consegna|domicilio/i.test(String(o.order_type || '')) && !/Annullato|Completato/.test(String(o.status || '')) && Date.now() - Date.parse(o.created_at) < 18 * 3600000) want = 'in';
   }
  }catch(e){}
  if(!want){ if(b) b.remove(); return; }
  if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'bp-evsw no-print'; b.setAttribute('data-noar', '1'); c.appendChild(b); }
  b.setAttribute('data-evsw', want); b.setAttribute('data-oid', o.id);
  var lab = want === 'out' ? '\u21A9\uFE0F ' + L('Togli dalla festa (ordine normale)', 'خليه أوردر عادي (مش مناسبة)') : '\uD83C\uDFAA ' + L('Aggiungi alla festa', 'ضيفه لأوردرات المناسبة');
  if(b.textContent !== lab) b.textContent = lab;
 }
 /* b38.114: in Ordini l'ordine della festa gia' Pronto si richiama dalla sua scheda (TV + notifica al cliente) */
 function recallBtn(c, o, t, listId){
  var b = c.querySelector(':scope>.bp-evcall'), want = false;
  try{ want = listId === 'openOrders' && !!t && !/Annullato|Completato/.test(normStatus(o.status)) && !served(o) && !!window.bpSala && window.bpSala.can(); }catch(e){}
  if(!want){ if(b) b.remove(); return; }
  if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'bp-evcall no-print'; b.setAttribute('data-noar', '1'); c.appendChild(b); }
  b.setAttribute('data-oid', o.id);
  if(!b.disabled){ var rd = normStatus(o.status) === 'Pronto', lab = '\uD83D\uDCE3 ' + (rd ? L('Richiama', 'نادي تاني') : L('Pronto: chiama', 'جاهز: نادي')) + ' N.' + no(o); if(b.textContent !== lab) b.textContent = lab; }
 }
 /* b38.118: tutti i comandi della festa anche in Ordini (scheda chiusa o aperta) */
 function ctrlRow(c, o, t, listId){
  var r = c.querySelector(':scope>.bp-evrow'), h = '';
  try{
   if(listId === 'openOrders' && t && !/Annullato|Completato/.test(normStatus(o.status)) && window.bpSala && window.bpSala.can()){
    var btn = function(a, txt){ return '<button type="button" data-evact="' + a + '" data-oid="' + esc(o.id) + '">' + txt + '</button>'; };
    if(String(o.id).indexOf('OFF-') !== 0) h += btn('qr', '\uD83D\uDCF1 QR');
    if(served(o)) h += btn('cash', '\uD83D\uDCB6 ' + L('Incassa', 'حصّل'));
    else {
     if(normStatus(o.status) === 'Pronto') h += btn('back', '\u21A9\uFE0F ' + L('Non pronto', 'مش جاهز'));
     else if(String(o.id).indexOf('OFF-') !== 0){
      var first = linkFrom && find(linkFrom);
      h += btn('link', first ? (first.id === o.id ? '\u2716 ' + L('Annulla legame', 'إلغاء الربط') : '\uD83D\uDD17 ' + L('Lega con', 'اربط مع') + ' ' + esc(label(first))) : '\uD83D\uDD17 ' + L('Lega', 'اربط'));
     }
     if(o.sala_group){
      var mates = list().filter(function(x){ return x.sala_group === o.sala_group && x.id !== o.id; });
      if(mates.length) h += btn('unlink', '\u2702\uFE0F ' + L('Slega da', 'فك من') + ' ' + esc(mates.map(label).join(', ')));
     }
     h += btn('give', o.table_no ? '\uD83C\uDF7D\uFE0F ' + L('Servito', 'اتقدّم') : '\u2705 ' + L('Consegnato', 'اتسلّم'));
    }
   }
  }catch(e){}
  c.classList.toggle('bp-evsel', !!h && !!linkFrom && !!o && String(linkFrom) === String(o.id));
  if(!h){ if(r) r.remove(); return; }
  if(!r){ r = document.createElement('div'); r.className = 'bp-evrow no-print'; r.setAttribute('data-noar', '1'); c.appendChild(r); }
  if(r._h !== h){ r._h = h; r.innerHTML = h; }
 }
 function doneBox(){
  var box = el('openOrders'), d = document.getElementById('bpEvDone'); if(!box) return;
  var dn = []; try{ if(cfgOn() && window.bpSala && window.bpSala.can()) dn = done10(); }catch(e){}
  if(!dn.length){ if(d) d.remove(); return; }
  if(!d){ d = document.createElement('div'); d.id = 'bpEvDone'; d.className = 'no-print'; d.setAttribute('data-noar', '1'); box.parentNode.insertBefore(d, box.nextSibling); }
  var h = '<b>\u2705 ' + L('Festa: consegnati (tocca per riportare)', 'المناسبة: اتسلّموا (دوس للرجوع)') + '</b><div>' + dn.map(function(o){ return '<button type="button" data-oid="' + esc(o.id) + '">\u21A9\uFE0F ' + esc(no(o)) + '</button>'; }).join('') + '</div>';
  if(d._h !== h){ d._h = h; d.innerHTML = h; }
 }
 var actBusy = {};
 async function cardAct(a, id){
  var o = find(id); if(!o || actBusy[id]) return;
  actBusy[id] = 1;
  try{
   /* qui non c'è «annulla»: un tocco per sbaglio non deve chiudere l'ordine */
   var ask = a === 'undo' ? confirm('#' + o.id + ' \u00B7 ' + label(o) + ' \u2014 ' + L('Riportarlo in Ordini come Pronto? Il numero viene richiamato.', 'ترجّعه لـOrdini جاهز؟ الرقم هيتنده تاني.')) : null;
   if(a === 'undo' ? ask : a !== 'give' || !(paid(o) || o.table_no) || confirm('#' + o.id + ' \u00B7 ' + label(o) + ' \u2014 ' + (o.table_no ? L('Servito al tavolo?', 'اتقدّم على الترابيزة؟') : L('Consegnato al cliente?', 'اتسلّم للزبون؟')))){
    await act(a, o);
    if(a !== 'qr'){ await loadOrders(); mark('openOrders'); }
   }
  }catch(e){ say('Errore: ' + (e && e.message || e)); }
  setTimeout(function(){ delete actBusy[id]; }, 700);
 }
 async function recall(b){
  var o = null; try{ o = orders.filter(function(x){ return String(x.id) === String(b.getAttribute('data-oid')); })[0]; }catch(e){}
  if(!o || b.disabled) return;
  b.disabled = true; /* niente doppio avviso */
  try{
   if(normStatus(o.status) !== 'Pronto'){ /* non ancora pronto: segna Pronto e chiama, come in Sala */
    await act('call', o); b.disabled = false; await loadOrders(); mark('openOrders'); return;
   }
   var r = await sb.from('orders').update({call_count: (Number(o.call_count) || 1) + 1}).eq('id', o.id).eq('status', o.status).select('id');
   if(r.error) throw r.error;
   if(!r.data || !r.data.length){ await loadOrders(); b.disabled = false; return; }
   o.call_count = (Number(o.call_count) || 1) + 1;
   b.textContent = '\u2705 ' + L('Chiamato di nuovo', 'اتنده تاني');
   setTimeout(function(){ b.disabled = false; mark('openOrders'); loadOrders(); }, 5000);
  }catch(e){ b.disabled = false; say(L('Non salvato: ', 'ما اتحفظش: ') + (e && e.message || e)); }
 }
 function swap(id, want){
  var o = null; try{ o = orders.filter(function(x){ return String(x.id) === String(id); })[0]; }catch(e){}
  if(!o) return;
  var out = want === 'out';
  var w = sheet('<p style="font-weight:900;font-size:18px">#' + esc(o.id) + (out ? ' · N.' + esc(no(o)) : '') + '</p><p style="font-weight:800">'
   + (out ? L('Diventa un ordine normale: il numero sparisce dalla TV e il tagliando del cliente non vale più. Pagamento e prodotti restano.', 'هيبقى أوردر عادي: الرقم هيختفي من التلفزيون وورقة الزبون مش هتشتغل. الدفع والأصناف زي ما هم.')
          : L('Riceve un numero di chiamata e compare sulla TV. Poi ristampa lo scontrino per dare il tagliando al cliente.', 'هياخد رقم نداء ويظهر على التلفزيون. اطبع الإيصال تاني علشان تدي الزبون ورقته.'))
   + '</p><button class="g" data-k="ok">\u2705 ' + L('Conferma', 'تأكيد') + '</button><button data-k="x">\u2716 ' + L('Annulla', 'إلغاء') + '</button>');
  var done = false;
  w.onclick = async function(e){
   if(e.target === w){ w.remove(); return; }
   var b = e.target.closest('button'); if(!b || done) return;
   done = true; w.remove();
   if(b.getAttribute('data-k') !== 'ok') return;
   try{
    var r = out ? await sb.from('orders').update({call_no: null, called_at: null, sala_group: null, notes: String(o.notes || '').replace(TAG_RE, '').trim()}).eq('id', o.id).select('id')
                : await sb.rpc('bp_sala_join', {p_id: o.id});
    if(r.error) throw r.error;
    if(!r.data || (out && !r.data.length)) throw new Error(L('ordine non modificato', 'الأوردر ما اتعدلش'));
    await loadOrders(); mark('openOrders'); mark('allOrders');
   }catch(err){ say(L('Non salvato: ', 'ما اتحفظش: ') + (err && err.message || err)); }
  };
 }
 document.addEventListener('click', function(e){
  var rc = e.target.closest && e.target.closest('.bp-evcall'); if(rc){ e.preventDefault(); e.stopPropagation(); recall(rc); return; }
  var ac = e.target.closest && e.target.closest('.bp-evrow'); if(ac){ e.preventDefault(); e.stopPropagation(); var x = e.target.closest('[data-evact]'); if(x) cardAct(x.getAttribute('data-evact'), x.getAttribute('data-oid')); return; }
  var un = e.target.closest && e.target.closest('#bpEvDone [data-oid]'); if(un){ e.preventDefault(); e.stopPropagation(); cardAct('undo', un.getAttribute('data-oid')); return; }
  var b = e.target.closest && e.target.closest('[data-evsw]'); if(!b) return;
  e.preventDefault(); e.stopPropagation(); swap(b.getAttribute('data-oid'), b.getAttribute('data-evsw'));
 }, true);
 /* b38.116: se una scheda viene ridisegnata da un altro punto, fascia e pulsanti tornano da soli */
 var markTm = {};
 function remark(id){ if(markTm[id]) return; markTm[id] = setTimeout(function(){ markTm[id] = 0; try{ mark(id); }catch(e){} }, 120); }
 ['openOrders', 'allOrders'].forEach(function(id){
  var box = el(id); if(!box || !window.MutationObserver) return;
  new MutationObserver(function(list){
   for(var i = 0; i < list.length; i++){ var t = list[i].target; if(t === box || (t.classList && t.classList.contains('order'))){ remark(id); return; } }
  }).observe(box, {childList: true, subtree: true, attributes: true, attributeFilter: ['class']});
 });
 window.bpOrderListAfter = window.bpOrderListAfter || [];
 window.bpOrderListAfter.push(function(id){ try{ mark(id); }catch(e){ console.warn('[bp] sala mark', e); } });
 (function(){ var st = document.createElement('style'); st.textContent = 'html body .order>.bp-ev,html body #openOrders .order>.bp-ev.bp-ev.bp-ev{display:block!important;grid-column:1/-1;width:100%;box-sizing:border-box;background:#6d28d9;color:#fff;font-weight:900;font-size:15px;line-height:1.2;text-align:center;border-radius:10px;padding:6px 8px;margin:0 0 8px;order:-1}html body #openOrders>.order.bp-evc,html body #allOrders .order.bp-evc{box-shadow:0 0 0 3px #6d28d9!important;background:#f3ecff!important}'; st.textContent += 'html body .order>.bp-evcall,html body #openOrders .order>.bp-evcall.bp-evcall.bp-evcall{display:block!important;order:97;grid-column:1/-1;width:100%;margin:8px 0 0;padding:13px;border:0;border-radius:12px;background:#e8590c;color:#fff;font-weight:900;font-size:17px}'; st.textContent += 'html body .order>.bp-evsw{order:99;width:100%;grid-column:1/-1;margin:8px 0 0;padding:11px;border-radius:12px;border:2px solid #6d28d9;background:#fff;color:#5b21b6;font-weight:900;font-size:15px}'; st.textContent += 'html body .order>.bp-evrow,html body #openOrders .order>.bp-evrow.bp-evrow.bp-evrow{display:flex!important;flex-wrap:wrap;gap:6px;order:98;grid-column:1/-1;flex:1 0 100%;width:100%;margin:6px 0 0}html body #openOrders .order>.bp-evrow>button{flex:1 1 30%;min-width:0;min-height:44px;margin:0;padding:6px 4px;border:2px solid #6d28d9;border-radius:12px;background:#fff;color:#5b21b6;font-weight:900;font-size:14px;line-height:1.15;box-shadow:none}html body #openOrders>.order.bp-evsel{outline:5px solid #175cd3!important;outline-offset:4px}#bpEvDone{margin:14px 0 90px;padding:10px;border:2px dashed #6d28d9;border-radius:14px;color:#5b21b6;font-size:14px}#bpEvDone div{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#bpEvDone button{min-height:42px;min-width:80px;border:0;border-radius:10px;background:#ede9fe;color:#4c1d95;font-weight:900;font-size:15px}'; document.head.appendChild(st); })();
 window.bpSala = {list: list, act: act, move: move, label: label, mins: mins, find: find, now: function(){ return NOW; }, raw: function(){ return RAW || {}; }, easy: easy, setMode: setMode, qr: loadQr, songs: songsSheet, render: render, itemsHtml: itemsHtml, stateTx: stateTx, tag: salaTag, count: function(){ return list().filter(function(o){ return !served(o); }).length; }, closeBoard: function(){ open = false; linkFrom = null; lastHtml = ''; var w = document.getElementById('bpSalaBoard'); if(w) w.remove(); }, can: function(){ var r = ''; try{ r = BP_ROLE; }catch(e){} return ready && cfgOn() && !!r && r !== 'viewer' && r !== 'pizzaiolo' && r !== 'driver'; }, cfg: function(){ return CFG; }, setCfg: async function(p){ var r = await sb.rpc('bp_sala_set_cfg', {p: p}); if(r.error) throw r.error; keep(r.data); setAt = Date.now(); }, sheet: sheet, say: say, L: L, mode: mode, no: no, paid: paid, escFoot: escFoot, open: openBoard};

 async function probe(){
  if(ready || !cfgOn()) return;
  try{ if(!sb || !BP_ROLE) return; var r = await sb.from('orders').select('call_no').limit(1); if(!r.error){ ready = true; await pull(); render(); loadQr().catch(function(){}); } }catch(e){}
 }
 setInterval(function(){ if(document.hidden || (!open && quiet())) return; if(!ready) probe(); else pull().then(render, render); }, 4000);
 setTimeout(probe, 2500);
})();
