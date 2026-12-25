/* ===== b38.530 · «رتّب الجيرو» في كل الشاشات: بجوجل أو بالبرنامج =====
   bpRotta.bar([ids], {T, who, cb}) = زرارين + النتيجة، وبيتحطوا في الجيرو (452) والسواقين (392 / 424) ووضع العربية (429).
   الحساب كله في bpOptimizeRoute (115): جوجل بمفتاح الحساب، والبرنامج على الشوارع والاتجاهات الحقيقية من غير مفتاح.
   اللي في الطريق بيترتب من مكان السواق دلوقتي، واللي لسه في المحل من المحل. الترتيب بيتحفظ في orders.route_pos فيوصل لكل الأجهزة.
   وهنا كمان: بعت الجيرو كله للسواق على واتساب (bpRotta.wa). */
(function(){
 'use strict';
 var W = window, D = document; if(W.bpRotta) return; var R = {}, B = '', PH = null;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function lc(s){ return String(s || '').trim().toLowerCase(); }
 function st(o){ try{ return normStatus(o.status); }catch(e){ return o.status; } }
 function by(i){ return (orders || []).filter(function(o){ return String(o.id) === String(i); })[0]; }
 function own(o){ try{ return lc(bpWho(o)); }catch(e){ return lc(o.route_driver); } }
 function me(){ try{ return lc(bpDrv.me()); }catch(e){ return ''; } }
 function role(){ return W.BP_ROLE || (D.body && D.body.getAttribute('data-role')) || ''; }
 function pos(o){ return o.route_pos == null ? 999 : +o.route_pos; }
 function due(o){ try{ return getOrderUrgencyMeta(o).sortMinutes; }catch(e){ return 0; } }
 function bz(p){ try{ navigator.vibrate && navigator.vibrate(p || 10); }catch(e){} }
 function toast(t, bad){ try{ bpFlash(t, bad); }catch(e){} }
 function K(ids){ return ids.map(String).sort().join(); }
 function hm(t){ var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
 /* كل اللي مع الشخص ده: اللي في الطريق الأول وبعده الجاي، كل مجموعة بترتيبها */
 function list(e){ return (orders || []).filter(function(o){ return o.address && !o.online_pending && !(bpDayTag(o) && st(o) !== 'In consegna') && /consegna|domicilio/i.test(String(o.order_type || '')) && /^(Nuovo|In preparazione|Pronto|In consegna)$/.test(st(o)) && own(o) === e; }).sort(function(a, b){ return (st(a) === 'In consegna' ? 0 : 1) - (st(b) === 'In consegna' ? 0 : 1) || pos(a) - pos(b) || due(a) - due(b); }); }

 /* ---------- الشكل ---------- */
 /* b38.533: السبب بالظبط من رد جوجل، وزرار يفتح صفحة الحل نفسها */
 function fix(m, T){
  m = String(m || ''); var p = (/project[=\s]+(\d{6,})/i.exec(m) || [])[1], q = p ? '?project=' + p : '', U = 'https://console.cloud.google.com/';
  if(/referer|referrer/i.test(m)) return {w: T('la chiave accetta solo altri siti', 'المفتاح مسموح لمواقع تانية بس'), d: T('Nella chiave, a «Siti web» aggiungi: ', 'في صفحة المفتاح، عند «Siti web» ضيف: ') + location.host + '/*', u: U + 'apis/credentials' + q, b: T('Apri la chiave', 'افتح صفحة المفتاح')};
  if(/billing/i.test(m)) return {w: T('manca la fatturazione su Google Cloud', 'الفوترة مش متفعّلة في جوجل'), d: T('Collega il progetto a un conto di fatturazione.', 'اربط المشروع بحساب فوترة.'), u: U + 'billing/linkedaccount' + q, b: T('Apri la fatturazione', 'افتح الفوترة')};
  if(/not been used|is disabled|service_disabled|not enabled|not activated/i.test(m)) return {w: T('«Routes API» è spenta nel progetto', '«Routes API» مقفولة في المشروع'), d: T('Tocca «Abilita», aspetta 5 minuti e riprova.', 'دوس «Abilita / Enable»، استنى 5 دقايق وجرّب تاني.'), u: U + 'apis/library/routes.googleapis.com' + q, b: T('Abilita su Google', 'فعّلها على جوجل')};
  if(/blocked/i.test(m)) return {w: T('la chiave non include «Routes API»', 'المفتاح مش مسموح له بـ«Routes API»'), d: T('Apri la chiave → «Restrizioni API» → aggiungi «Routes API» → Salva. Aspetta 5 minuti.', 'افتح المفتاح ← «Restrizioni API» ← علّم على «Routes API» ← Salva. واستنى 5 دقايق.'), u: U + 'apis/credentials' + q, b: T('Apri la chiave', 'افتح صفحة المفتاح')};
  return null;
 }
 function why(m, T){ var z = fix(m, T); if(z) return z.w; m = String(m || ''); if(m === 'nokey') return T('la chiave Google non è su questo dispositivo', 'مفتاح جوجل مش محطوط على الجهاز ده'); if(/quota|esaurita/i.test(m)) return T('quota Google di oggi finita', 'حصة جوجل بتاعة النهارده خلصت'); if(/not valid|invalid/i.test(m)) return T('la chiave Google non è valida', 'مفتاح جوجل مش صحيح'); if(/referer/i.test(m)) return T('la chiave non accetta questo sito', 'المفتاح مش قابل الموقع ده'); if(/blocked|permission|denied|not been used|not enabled|disabled|403/i.test(m)) return T('la chiave non è abilitata a «Routes API»', 'المفتاح مش مسموح له بـ«Routes API»'); return m.slice(0, 90); }
 function km(r){ return r.km.toFixed(1).replace('.', ',') + ' km · ' + Math.max(1, Math.round(r.min)) + ' min'; }
 function same(a, b){ return a.map(String).join() === b.map(String).join(); }
 function res(s, ids, T){
  var r = s[s.cur], o = s[s.cur === 'g' ? 'p' : 'g'], h = ''; if(!r) return ''; if(r.km == null) return '<div class="rt-r w">' + r.msg + '</div>';
  var on = same(r.ids, ids), fb = s.cur === 'g' && (r.free || r.warn);
  h += '<div class="rt-r' + (fb || r.warn ? ' w' : '') + '"><b>' + (on ? '✅ ' : '') + '<bdi dir="ltr">' + km(r) + '</bdi></b><small>' + (fb ? '⚠️ ' + T('Google non ha risposto', 'جوجل ما ردش') + ' (' + E(why(r.err, T)) + '). ' + (r.warn ? T('Stima in linea d’aria.', 'ده تقدير بخط مستقيم.') : T('Ordinato dal programma, sulle strade vere.', 'رتّبها البرنامج على الشوارع الحقيقية.')) : r.warn ? '⚠️ ' + T('Senza rete delle strade: stima in linea d’aria.', 'خدمة الشوارع مش بترد: تقدير بخط مستقيم.') : s.cur === 'g' ? T('Ordinato da Google', 'مترتب بجوجل') : T('Ordinato dal programma: strade e sensi unici veri', 'مترتب بالبرنامج: الشوارع والاتجاه الواحد الحقيقي') + (r.traffic ? T(', con il traffico', '، ومحسوب معاه الزحمة') : '')) + (r.live ? ' · ' + T('da dove sei adesso', 'من مكان السواق دلوقتي') : '') + (on ? '' : ' · ' + T('poi l’hai cambiato a mano', 'وبعدها اتغيّر بالإيد')) + '</small>';
  if(!fb && o && o.km != null && !o.warn && !(o.free && s.cur === 'p')){ var d = Math.round(r.min) - Math.round(o.min), nm = s.cur === 'g' ? T('Programma', 'البرنامج') : 'Google'; h += '<small>' + (same(r.ids, o.ids) ? '🤝 ' + nm + ': ' + T('stesso ordine', 'نفس الترتيب') : nm + ': <bdi dir="ltr">' + km(o) + '</bdi>' + (d ? ' (' + (d < 0 ? T('qui risparmi ', 'هنا بتوفر ') + (-d) : T('lì risparmi ', 'هناك بتوفر ') + d) + ' min)' : '')) + '</small>'; }
  if(r.eta && on) h += '<ol class="rt-e">' + r.eta.map(function(x, i){ var q = by(x.id); return '<li><u>' + (i + 1) + '</u>' + bd(q ? q.customer_name || '#' + q.id : '') + '<em><bdi>' + hm(x.t) + '</bdi></em></li>'; }).join('') + '<li><u>🏠</u>' + T('Rientro', 'الرجوع') + '<em><bdi>' + hm(r.back) + '</bdi></em></li></ol>';
  if(r.missing && r.missing.length) h += '<small>⚠️ ' + T('Indirizzo non trovato, in fondo: ', 'عنوانه مش متلاقي، في الآخر: ') + bd(r.missing.map(function(i){ return '#' + i; }).join(' ')) + '</small>';
  if(fb && r.err !== 'nokey'){ var z = fix(r.err, T); if(z) h += '<p class="rt-d">' + E(z.d) + '</p><a class="rt-a" target="_blank" rel="noopener" href="' + E(z.u) + '">⚙️ ' + z.b + '</a>'; h += '<button type="button" class="rt-a rt-j" data-rt="g">🔄 ' + T('Riprova con Google', 'جرّب جوجل تاني') + '</button><small class="rt-x" dir="ltr">' + E(String(r.err || '').slice(0, 220)) + '</small>'; }
  if(fb && r.err !== 'nokey') h += '<button type="button" class="rt-k" data-rt="k">🔑 ' + T('Cambia chiave Google', 'غيّر مفتاح جوجل') + '</button>'; return h + '</div>';
 }
 function bar(ids, o){
  o = o || {}; if(!ids || ids.length < 2) return ''; var T = o.T || L, k = K(ids), s = R[k] || {}, hk = W.bpGKey && bpGKey.has(), b = B === k, on = function(m){ return s.cur === m && s[m] && s[m].km != null && same(s[m].ids, ids); };
  return '<div class="bp-rotta" data-noar="1" data-rt-ids="' + E(ids.join(',')) + '" data-rt-w="' + E(o.who || '') + '"' + (o.cb ? ' data-rt-cb="' + E(o.cb) + '"' : '') + '><p>' + T('Ordina le tappe', 'رتّب المشوار') + '</p><div class="rt-b">' +
   '<button type="button" data-rt="g" class="g' + (on('g') ? ' on' : '') + '"' + (B ? ' disabled' : '') + '><b>' + (b && s.run === 'g' ? '⏳ ' + T('Calcolo…', 'بيترتب…') : 'Google') + '</b><small>' + (hk ? T('con la tua chiave', 'بمفتاحك') : '🔑 ' + T('metti la chiave', 'حط المفتاح')) + '</small></button>' +
   '<button type="button" data-rt="p" class="p' + (on('p') ? ' on' : '') + '"' + (B ? ' disabled' : '') + '><b>' + (b && s.run === 'p' ? '⏳ ' + T('Calcolo…', 'بيترتب…') : T('Programma', 'البرنامج')) + '</b><small>' + T('strade e sensi unici', 'شوارع واتجاه واحد') + '</small></button></div>' + res(s, ids, T) + '</div>';
 }
 function repaint(){
  var S = W.bpOrdSheet, b; try{ if(S && S.top && S.top()){ b = D.querySelector('#bpOs .bd'); var y = b ? b.scrollTop : 0; S.draw(); b = D.querySelector('#bpOs .bd'); if(b) b.scrollTop = y; } }catch(e){}
  try{ if(W.__bpDrRender) __bpDrRender(); }catch(e){} try{ if(D.getElementById('bpCarScr')){ b = D.querySelector('#bpCarScr .cm-l'); var z = b ? b.scrollTop : 0; bpCarX.paint(); b = D.querySelector('#bpCarScr .cm-l'); if(b) b.scrollTop = z; } }catch(e){}
  try{ bpOrdini.paint(); }catch(e){}
 }

 /* ---------- المفتاح: كل حساب مفتاحه على جهازه، وما بيظهرش بعد ما يتحفظ ---------- */
 async function askKey(){
  var k = await bpScrivi({t: L('La tua chiave Google', 'مفتاح جوجل بتاعك'), s: L('Incollala qui (inizia con AIza). Resta solo su questo telefono, per questo account.', 'الصقه هنا (بيبدأ بـ AIza). بيفضل على الموبايل ده بس، للحساب ده.'), min: 20, max: 80}); if(k == null) return false; k = k.replace(/\s/g, '');
  if(!/^[A-Za-z0-9_.\-]{30,}$/.test(k)){ toast(L('Chiave non valida', 'المفتاح مش مظبوط'), true); return false; } bpGKey.set(k); toast('✅ ' + L('Chiave salvata', 'المفتاح اتحفظ')); return true;
 }

 /* ---------- مكان السواق دلوقتي ---------- */
 function gps(){ return new Promise(function(ok){ try{ if(!navigator.geolocation) return ok(null); var go = function(){ navigator.geolocation.getCurrentPosition(function(p){ ok({lat: p.coords.latitude, lng: p.coords.longitude}); }, function(){ ok(null); }, {maximumAge: 30000, timeout: 4000, enableHighAccuracy: true}); }; if(navigator.permissions && navigator.permissions.query) navigator.permissions.query({name: 'geolocation'}).then(function(q){ if(q.state === 'granted') go(); else ok(null); }, function(){ ok(null); }); else ok(null); }catch(e){ ok(null); } }); }
 async function where(e){
  try{ var r = await sb.from('driver_locations').select('lat,lng,updated_at,active').eq('email', e).maybeSingle(), d = r && r.data; if(d && d.lat != null && Date.now() - new Date(d.updated_at).getTime() < 18e4) return {lat: +d.lat, lng: +d.lng}; }catch(x){}
  return e && e === me() ? gps() : null;
 }

 /* ---------- الحفظ ---------- */
 async function save(e, ids){
  var l = list(e).map(function(o){ return o.id; }), q = ids.slice(), S = {}; ids.forEach(function(i){ S[i] = 1; }); if(!ids.every(function(i){ return l.some(function(x){ return String(x) === String(i); }); })) l = ids.slice(); else l = l.map(function(i){ return S[i] ? q.shift() : i; });
  var up = [], bad = []; l.forEach(function(i, n){ var o = by(i); if(o && +o.route_pos !== n + 1){ up.push({o: o, was: o.route_pos, to: n + 1}); o.route_pos = n + 1; } }); repaint();
  await Promise.all(up.map(async function(u){ var er = null; try{ var x = sb.from('orders').update({route_pos: u.to}).eq('id', u.o.id); if(role() === 'driver') x = x.or('route_driver.is.null,route_driver.eq.' + me()); var r = await x.select('id'); er = r.error || (!r.data || !r.data.length ? 1 : null); }catch(z){ er = z; } if(er){ console.warn('[rotta]', er); var c = by(u.o.id); if(c) c.route_pos = u.was; bad.push('#' + u.o.id); } }));
  if(bad.length) toast(L('Ordine non salvato: ', 'الترتيب ما اتحفظش: ') + bad.join(' '), true); return !bad.length;
 }
 async function run(m, ids, e, cb){
  if(B) return; if(m === 'g' && !bpGKey.has() && !await askKey()) return; var k = K(ids), s = R[k] = R[k] || {}, out = ids.every(function(i){ var o = by(i); return o && st(o) === 'In consegna'; }), p = null, r = null; B = k; s.run = m; bz(); repaint();
  try{ if(out) p = await where(e || own(by(ids[0]))); r = await bpOptimizeRoute(ids.slice(), {mode: m, start: p}); }catch(x){ console.warn('[rotta]', x); }
  B = ''; s.run = ''; if(!r) r = {msg: L('Non riuscito: riprova.', 'ما نفعش، جرّب تاني.')};
  if(r.km != null){ r.live = !!p; if(out && r.at && r.at.length === r.pos.length + 1){ var t0 = Date.now(); r.eta = r.pos.map(function(i, n){ return {id: i, t: t0 + (r.at[n] + 2 * n) * 6e4}; }); r.back = t0 + (r.at[r.at.length - 1] + 2 * r.pos.length) * 6e4; } }
  s[m] = r; s.cur = m; bz([12, 40, 18]); if(r.km != null){ if(cb && CB[cb]) CB[cb](r.ids); else await save(e || own(by(ids[0])), r.ids); } repaint();
 }
 var CB = {};
 D.addEventListener('click', function(ev){
  var b = ev.target.closest && ev.target.closest('[data-rt]'); if(!b) return; var x = b.closest('[data-rt-ids]'); if(!x) return; ev.preventDefault(); ev.stopPropagation(); var a = b.getAttribute('data-rt'), ids = x.getAttribute('data-rt-ids').split(',').map(function(i){ var o = by(i); return o ? o.id : i; }), w = x.getAttribute('data-rt-w'), cb = x.getAttribute('data-rt-cb');
  if(a === 'k') return void askKey().then(function(ok){ if(ok) run('g', ids, w, cb); }); run(a, ids, w, cb);
 }, true);

 /* ---------- الجيرو كله على واتساب السواق ---------- */
 function lang(e, v){ var k = 'bp_giro_wa', m = {}; try{ m = JSON.parse(localStorage.getItem(k) || '{}') || {}; if(v){ m[e] = v; localStorage.setItem(k, JSON.stringify(m)); } }catch(x){} return m[e] || 'it'; }
 function text(e, l){
  var ar = lang(e) === 'ar', T = function(a, b){ return ar ? b : a; }, eu = function(n){ return Number(n || 0).toFixed(2).replace('.', ',') + ' €'; }, X = W.bpCarX, H = [], c = 0, rs = 0, pl = function(s){ return String(s || '').replace(/<[^>]+>/g, ''); };
  H.push('🛵 *GIRO* · ' + bpGiro2.name(e) + ' · ' + l.length + ' ' + T(l.length === 1 ? 'consegna' : 'consegne', 'توصيلة'));
  l.forEach(function(o, i){
   var u = {}, k = '', paid = false, z = {}, bag = null; try{ u = getOrderUrgencyMeta(o); }catch(x){} try{ k = bpPayKind(o.payment_method); }catch(x){} try{ paid = k === 'app' || BP_PAID_RE.test(String(o.notes || '')); }catch(x){} try{ z = splitTimeAndNotes(o.notes) || {}; }catch(x){} try{ bag = X.bagLine(o); }catch(x){}
   var n = bpNet(o), q = bpResto(o), nt = W.bpBag && bpBag.note ? bpBag.note(o) : ''; if(!paid && k !== 'card' && k !== 'due'){ c += n; if(q) rs += q.give; }
   H.push('', '*' + (i + 1) + '. ' + (o.customer_name || T('Cliente', 'زبون')) + '*' + (/\d/.test(u.timeLabel || '') ? ' · ⏰ ' + u.timeLabel : ''), '📍 ' + String(o.address || '').replace(/,?\s*\b\d{5}\b.*$/, '')); if(o.phone) H.push('📞 ' + String(o.phone).replace(/[^\d+]/g, ''));
   H.push(paid ? '✅ ' + T('Già pagato', 'مدفوع') : k === 'card' ? '💳 ' + T('POS ', 'بالكارت ') + eu(n) : k === 'due' ? '🕓 ' + T('Paga dopo', 'هيدفع بعدين') : n > 0 ? '💶 ' + T('Incassa ', 'حصّل ') + eu(n) + (q && q.give ? T(' (da ', ' (من ') + eu(q.from) + T(' → resto ', ' ← الباقي ') + eu(q.give) + ')' : '') : '✅ ' + T('Niente da incassare', 'مفيش تحصيل'));
   if(bag) H.push('👜 ' + bag.join(' + ')); if(nt) H.push('📝 ' + pl(nt)); if(l.length < 7) H.push('🧭 ' + X.mapsUrl(o));
  });
  var ru = X.route(l); H.push(''); if(c) H.push('💶 *' + T('Totale contanti: ', 'إجمالي الكاش: ') + eu(c) + '*' + (rs ? ' · ' + T('porta di resto ', 'خد معاك باقي ') + eu(rs) : '')); if(ru) H.push('🗺️ *' + T('Tutto il giro:', 'المشوار كله:') + '*', ru); return H.join('\n').trim();
 }
 async function phones(){ if(PH) return PH; try{ var r = await sb.from('bp36_data').select('data').eq('key', 'driver_phones').maybeSingle(); if(!r.error) PH = (r.data && r.data.data) || {}; }catch(e){} return PH || {}; }
 async function phone(e){
  var t = await bpScrivi({t: L('WhatsApp di ', 'واتساب ') + bpGiro2.name(e), s: L('Resta salvato: la prossima volta parte subito.', 'بيتحفظ، والمرة الجاية يتبعت على طول.'), v: (PH || {})[e] || '', tel: 1, max: 20}); if(t == null) return false; t = t.replace(/[^\d+]/g, ''); if(t && t.replace(/\D/g, '').length < 8){ toast(L('Numero non valido', 'الرقم مش مظبوط'), true); return false; }
  try{ var g = await sb.from('bp36_data').select('data').eq('key', 'driver_phones').maybeSingle(); if(g.error) throw g.error; var n = Object.assign({}, g.data && g.data.data); if(t) n[e] = t; else delete n[e]; var r = await sb.from('bp36_data').upsert({key: 'driver_phones', data: n, updated_at: new Date().toISOString()}).select('key'); if(r.error || !r.data || !r.data.length) throw r.error || 0; PH = n; return true; }catch(x){ console.warn('[rotta]', x); toast(L('Numero non salvato: riprova', 'الرقم ما اتحفظش: جرّب تاني'), true); return false; }
 }
 function href(e, l){ var p = (PH || {})[e] || ''; return 'https://wa.me/' + (p ? waPhone(p) : '') + '?text=' + encodeURIComponent(text(e, l)); }
 async function wa(e){
  await phones(); var g = function(){ return list(e); }; if(!g().length) return toast(L('Nessuna consegna', 'مفيش توصيلات'), true);
  bpOrdSheet.push({v: 'x', html: function(){
   var l = g(), p = (PH || {})[e] || '', v = lang(e), mg = role() === 'manager';
   return ['<div class="ti0"><b>💬 ' + L('Giro per ', 'جيرو ') + bd(bpGiro2.name(e)) + '</b><small>' + (p ? '<bdi dir="ltr">' + E(p) + '</bdi>' : L('numero non salvato', 'رقمه مش متسجل')) + '</small></div>',
    '<div class="rt-w" data-noar="1"><div class="rt-l"><button type="button" data-os-a="rw-l" data-v="it" class="' + (v === 'it' ? 'on' : '') + '">🇮🇹 Italiano</button><button type="button" data-os-a="rw-l" data-v="ar" class="' + (v === 'ar' ? 'on' : '') + '">🇪🇬 عربي</button></div><pre dir="' + (v === 'ar' ? 'rtl' : 'ltr') + '">' + E(text(e, l).replace(/https:\/\/\S+/g, function(u){ return '🔗 Maps'; })) + '</pre>' +
    '<a class="rt-go" target="_blank" rel="noopener" href="' + E(href(e, l)) + '">💬 ' + (p ? L('Apri WhatsApp', 'افتح الواتساب') : L('Scegli il contatto su WhatsApp', 'اختاره من الواتساب')) + '</a>' + (mg ? '<button type="button" class="rt-p" data-os-a="rw-p">' + (p ? '🔢 ' + L('Cambia numero', 'غيّر الرقم') : '➕ ' + L('Salva il suo numero', 'سجّل رقمه')) + '</button>' : '') + '<p class="mu">' + L('Lo stesso giro lo vede già nel programma, con lo stesso ordine.', 'نفس الجيرو ظاهر عنده في البرنامج بنفس الترتيب.') + '</p></div>']; },
   tap: function(a, v){ if(a === 'rw-l'){ lang(e, v); bz(); bpOrdSheet.draw(); return; } if(a === 'rw-p') return void phone(e).then(function(ok){ if(ok) bpOrdSheet.draw(); }); return false; }});
 }
 W.bpRotta = {bar: bar, run: run, save: save, list: list, wa: wa, on: function(k, f){ CB[k] = f; }, state: R, repaint: repaint};
})();
