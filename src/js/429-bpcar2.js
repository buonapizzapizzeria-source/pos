/* ===== b38.482 · وضع العربية الجديد: كارت واحد «اعمل ده دلوقتي» =====
   عرض ودوسات بس. مفيش هنا أي حساب ولا حفظ:
   مسودة ← __bpCdApi (347) · مكالمات ← __bpCtOpen (346) · حالة الأوردر ← data-a في 348 (updateOrderStatus) · الباقي ← bpResto (419) · مين شايل ← bpWho
   الشنطة ← bpBag · المحل ← bpPiano.plan (293) · ميعاد الزبون ← __bpCdApi.eta · اتطبع ← bpShop.isPrinted (091) · أوردر بالصوت ← bpSmart (404) · باقي أفعال الأوردر ← bpOrdSheet (410)
   الترتيب: مسودة مستنية ← مكالمة من غير أوردر ← التوصيلة اللي معاك ← الجاية. الشكل القديم من ⋯؛ الرجوع على الجهاز: localStorage.bp_car_ui='0' */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpCar2) return;
 try{ if(localStorage.getItem('bp_car_ui') === '0') return; }catch(e){}
 var X = function(){ return W.bpCarX; }, S = {f: '', old: false, busy: '', sent: [], C: null};
 try{ S.sent = JSON.parse(sessionStorage.getItem('bp_car_sent') || '[]'); }catch(e){}
 function L(it, ar){ return X().lang() === 'it' ? it : ar; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function eur(n){ return '<bdi>' + (Number(n) || 0).toFixed(2).replace('.', ',') + ' €</bdi>'; }
 function sh(a){ return String(a || '').replace(/,?\s*\b\d{5}\b.*$/, ''); }
 function tel(o){ return String(o.phone || '').replace(/[^\d+]/g, ''); }
 function paid(o){ try{ return bpPayKind(o.payment_method) === 'app' || BP_PAID_RE.test(String(o.notes || '')); }catch(e){ return false; } }
 function money(o){
  if(paid(o)) return '<div class="mn ok">✅ ' + L('Già pagato', 'مدفوع') + '</div>'; var k = ''; try{ k = bpPayKind(o.payment_method); }catch(e){} var r = ''; try{ r = bpRestoTx(o, L); }catch(e){}
  return '<div class="mn">' + (k === 'card' ? '💳 ' + L('con carta', 'بالكارت') : '💶 ' + L('contanti', 'كاش')) + ' <b>' + eur(bpNet(o)) + '</b>' + (bpBn(o) ? '<small>🎫 ' + L('+ buoni ', '+ بونات ') + '<bdi>' + bpBnTx(bpBn(o)) + '</bdi></small>' : '') + (r && k !== 'card' ? '<small>' + r + '</small>' : '') + '</div>';
 }
 function rk(d){ var s = X().stOf(d.o); return s === 'In consegna' ? 0 : s === 'Pronto' ? 1 : 2; } /* sort ثابت: الوقت جوه كل مجموعة */
 function rp(d){ return d.o.route_pos == null ? 999 : +d.o.route_pos; }
 function ord(l){ return l.slice().sort(function(x, y){ return rk(x) - rk(y) || rp(x) - rp(y); }); } /* b38.530: ترتيب الجيرو الأول، وبعده الميعاد */
 function keys(C){ var a = []; C.ds.forEach(function(b){ a.push('d:' + b.r.id); }); if(C.isM && C.calls) a.push('c'); ord(C.dl).forEach(function(d){ a.push('o:' + d.o.id); }); return a; }
 function find(C, k){ return k === 'c' ? {c: 1} : k.charAt(0) === 'd' ? C.ds.filter(function(b){ return 'd:' + b.r.id === k; })[0] : C.dl.filter(function(d){ return 'o:' + d.o.id === k; })[0]; }
 function shop(C){
  if(!C.isM || !W.bpPiano) return ''; var P; try{ P = bpPiano.plan(); }catch(e){ return ''; }
  var w = P.rows.filter(function(r){ return r.s === 'Nuovo'; }).length, p = P.rows.length - w, l = P.rows.filter(function(r){ return r.s === 'Nuovo' ? r.start < P.now - 2 : r.due < P.now; }).length, e = null; try{ e = W.__bpCdApi.eta({rows: [], parsed: {}}); }catch(x){}
  return '<button type="button" class="sp" data-c2="shop"><span>🏪 <b>' + w + '</b> ' + L('in attesa', 'مستنيين') + '</span><span>👨‍🍳 <b>' + p + '</b></span>' + (l ? '<span class="r">⏰ <b>' + l + '</b> ' + L('in ritardo', 'متأخر') + '</span>' : '') + (e ? '<span class="e">' + L('Di’ al cliente ', 'قول للزبون ') + '<b><bdi>' + E(e.hh) + '</bdi></b></span>' : '') + '</button>';
 }
 function sent(){
  var n = Date.now(); S.sent = S.sent.filter(function(x){ return n - x.t < 15 * 6e4; }); return S.sent.map(function(x){ var k = false; try{ k = bpShop.isPrinted(x.id); }catch(e){} var w = !k && n - x.t > 12e4; return '<div class="se' + (k ? ' ok' : w ? ' w' : '') + '">' + (k ? '🖨️ ✅ ' : w ? '⚠️ ' : '⏳ ') + bd(x.n || '#' + x.id) + ' · ' + (k ? L('stampato in negozio', 'اتطبع في المحل') : w ? L('non ancora stampato: chiama il negozio', 'لسه ما اتطبعش، كلّم المحل') : L('inviato, in stampa…', 'اتبعت، مستني الطباعة…')) + '</div>'; }).join('');
 }
 function draft(b){
  var p = b.parsed, g = b.lvl === 'g', bz = S.busy === String(b.r.id), dv = p.orderType === 'Consegna';
  return '<section class="cm-c fc ' + (g ? 'g' : 'y') + '" data-d="' + E(b.r.id) + '"><small class="hd">🎙️ ' + L('Ordine dalla telefonata', 'أوردر من المكالمة') + '</small><h2>' + bd(b.name || b.r.phone || L('Cliente', 'زبون')) + (p.deliveryTime ? '<u><bdi>' + E(p.deliveryTime) + '</bdi></u>' : '') + '</h2><ul>' + b.lines.map(function(l){ return '<li' + (l.bad ? ' class="bad"' : '') + '><b>' + l.q + '×</b> ' + bd(l.name) + (l.rem.length ? '<i>− ' + bd(l.rem.join(', ')) + '</i>' : '') + (l.add.length ? '<i class="p">+ ' + bd(l.add.join(', ')) + '</i>' : '') + '</li>'; }).join('') + '</ul><p>' + (dv ? '📍 ' + bd(sh(p.address) || '—') : p.orderType === 'Tavolo' ? '🍽️ ' + L('Tavolo', 'طاولة') : '🛍️ ' + L('Asporto', 'استلام')) + '</p>' + (b.why.length ? '<p class="wy">⚠️ ' + E(b.why.join(' · ')) + '</p>' : '') +
   '<button type="button" class="go" data-c2="' + (g ? 'send' : 'rev') + '"' + (bz ? ' disabled' : '') + '>' + (bz ? '⏳ ' + L('Invio…', 'بيتبعت…') : g ? '✓ ' + L('Manda in negozio', 'ابعته للمحل') : '✎ ' + L('Controlla', 'راجعه')) + '</button><div class="b2"><button type="button" data-a="dsay">🔊 ' + L('Leggi', 'اقراه') + '</button><button type="button" data-c2="no">✕ ' + L('Non è un ordine', 'مش أوردر') + '</button></div></section>';
 }
 function deliv(d){
  var o = d.o, out = X().stOf(o) === 'In consegna', lt = X().late(d), red = /^(متأخر|in ritardo)/.test(lt), bg = X().bagLine(o), bk = !!(W.bpBag && bpBag.ok(o.id)), nt = W.bpBag ? bpBag.note(o) : '';
  return '<section class="cm-c fc o" data-o="' + E(o.id) + '"><small class="hd">' + (out ? '🛵 ' + L('Stai andando da', 'انت رايح لـ') : '📦 ' + L('Prossima consegna', 'التوصيلة الجاية')) + '<span class="' + (red ? 'r' : '') + '">' + (d.t === 'subito' ? L('subito', 'دلوقتي') : '<bdi>' + E(d.t) + '</bdi>') + (lt ? ' · ' + E(lt) : '') + '</span></small><h2 role="button" tabindex="0" data-c2="ord">' + bd(o.customer_name || o.phone || L('Cliente', 'زبون')) + '<u>⋯</u></h2><p class="ad">📍 ' + bd(sh(o.address)) + '</p>' + money(o) + (nt ? '<p class="wy">📝 ' + bd(nt) + '</p>' : '') +
   (bg ? '<button type="button" class="cm-bag bg' + (bk ? ' ok' : '') + '" data-a="bag"><b>' + bg.map(bd).join(' + ') + '</b><small>' + (bk ? '✅ ' + L('Borsa controllata', 'الشنطة اتراجعت') : '☐ ' + L('Tocca quando la borsa è a posto', 'دوس لما الشنطة تبقى تمام')) + '</small></button>' : '') +
   '<a class="go mp" href="' + E(X().mapsUrl(o)) + '" target="_blank" rel="noopener">🧭 ' + L('Portami lì', 'وصّلني') + '</a>' + (out ? '<button type="button" class="ok dn" data-c2="done">✓ ' + L('Consegnato', 'تم التسليم') + '</button>' : '<button type="button" class="b1" data-a="out">🛵 ' + L('Sono partito', 'خرجت') + '</button>') + '</section>';
 }
 function mini(C, k){
  var z = find(C, k); if(k === 'c') return '<button type="button" class="mi" data-c2="f:c"><i>📞</i><span><b>' + C.calls + ' ' + L('chiamate senza ordine', 'مكالمة من غير أوردر') + '</b></span></button>';
  if(k.charAt(0) === 'd') return '<button type="button" class="mi" data-c2="f:' + E(k) + '"><i>🎙️</i><span><b>' + bd(z.name || z.r.phone || L('Bozza', 'مسودة')) + '</b><small>' + z.lines.length + ' ' + L('prodotti', 'صنف') + '</small></span></button>';
  var lt = X().late(z); return '<button type="button" class="mi" data-c2="f:' + E(k) + '"><i>' + (X().stOf(z.o) === 'In consegna' ? '🛵' : X().stOf(z.o) === 'Pronto' ? '✅' : '⏳') + '</i><span><b>' + bd(z.o.customer_name || z.o.phone || '#' + z.o.id) + '</b><small>' + bd(sh(z.o.address)) + '</small></span><em class="' + (/^(متأخر|in ritardo)/.test(lt) ? 'r' : '') + '">' + (z.t === 'subito' ? L('subito', 'دلوقتي') : '<bdi>' + E(z.t) + '</bdi>') + '</em></button>';
 }
 W.bpCarView = function(C){
  S.C = C; if(S.old || !W.bpOrdSheet || !W.bpRestoTx) return null; var K = keys(C); if(S.f && K.indexOf(S.f) < 0) S.f = ''; var f = S.f || K[0] || '', z = f && find(C, f), o = z && z.o, out = o && X().stOf(o) === 'In consegna', R = K.filter(function(k){ return k !== f; }), dk = K.filter(function(k){ return k.charAt(0) === 'o'; });
  var n = new Date(), h = '<div class="cm-h"><b>🚗 <bdi>' + ('0' + n.getHours()).slice(-2) + ':' + ('0' + n.getMinutes()).slice(-2) + '</bdi></b><button type="button" data-a="spk" aria-pressed="' + X().speaks() + '" aria-label="' + L('Voce', 'الصوت') + '">' + (X().speaks() ? '🔊' : '🔇') + '</button><button type="button" data-c2="more" aria-label="' + L('Altro', 'المزيد') + '">⋯</button><button type="button" class="cm-x" data-a="x" aria-label="' + L('Chiudi', 'قفل') + '">✕</button></div>' + shop(C) + '<div class="cm-l">' + sent();
  h += !f ? '<section class="fc em"><h2>👌 ' + L('Tutto fatto', 'مفيش حاجة مستنية') + '</h2><p>' + L('Nessuna bozza, chiamata o consegna aperta.', 'لا مسودات ولا مكالمات ولا توصيلات مفتوحة.') + '</p></section>' : f === 'c' ? '<section class="fc y"><small class="hd">📞 ' + L('Chiamate', 'مكالمات') + '</small><h2>' + C.calls + ' ' + L(C.calls === 1 ? 'chiamata senza ordine' : 'chiamate senza ordine', 'مكالمة من غير أوردر') + '</h2><button type="button" class="go" data-c2="calls">' + L('Apri', 'افتحها') + '</button></section>' : f.charAt(0) === 'd' ? draft(z) : deliv(z);
  if(R.length) h += '<h4>' + L('Dopo', 'وبعده') + ' · ' + R.length + '</h4><div class="ml">' + R.map(function(k){ return mini(C, k); }).join('') + '</div>';
  if(C.dl.length > 1){ var OD = ord(C.dl), go = OD.filter(function(d){ return rk(d) === 0; }), ru = X().route(OD.map(function(d){ return d.o; })); if(W.bpRotta) h += bpRotta.bar((go.length > 1 ? go : OD).map(function(d){ return d.o.id; }), {T: L, who: W.bpDrv ? bpDrv.me() : ''}); h += X().tally(C.dl.map(function(d){ return d.o; })) + (ru ? '<a class="rt" href="' + E(ru) + '" target="_blank" rel="noopener">🗺️ ' + L('Tutte le consegne in un percorso', 'كل التوصيلات في مشوار واحد') + '</a>' : ''); }
  if(C.ot.length) h += '<h4>' + L('Con altri autisti', 'مع سواقين تانيين') + ' · ' + C.ot.length + '</h4><div class="ml ot">' + C.ot.map(function(d){ return '<div class="mi"><i>🛵</i><span><b>' + bd(d.o.customer_name || '#' + d.o.id) + '</b><small>' + bd(sh(d.o.address)) + '</small></span></div>'; }).join('') + '</div>';
  var ph = o ? tel(o) : z && z.r ? String(z.r.phone || '').replace(/[^\d+]/g, '') : '', nx = dk.length > (o ? 1 : 0);
  h += '</div><nav class="nb" data-n="' + (C.isM ? 4 : 3) + '"' + (o ? ' data-o="' + E(o.id) + '"' : '') + '>' + (ph ? '<a href="tel:' + E(ph) + '"><i>📞</i>' + L('Chiama', 'اتصل') + '</a>' : '<button type="button" disabled><i>📞</i>' + L('Chiama', 'اتصل') + '</button>') + '<button type="button" data-c2="next"' + (nx ? '' : ' disabled') + '><i>⏭️</i>' + L('Prossima', 'الجاية') + '</button>' + (o && tel(o) ? '<a class="cm-c' + (out ? '' : ' hot') + '" data-o="' + E(o.id) + '" data-c2="' + (out ? 'here' : 'way') + '" href="' + E(X().smsUrl(o, out ? 'here' : 'way')) + '"><i>' + (out ? '🔔' : '📩') + '</i>' + (out ? L('Sono qui', 'أنا تحت') : L('In arrivo', 'في الطريق')) + '</a>' : '<button type="button" disabled><i>📩</i>' + L('In arrivo', 'في الطريق') + '</button>') + (C.isM && W.bpSmart ? '<button type="button" data-c2="voice"><i>🎙️</i>' + L('Ordine', 'أوردر') + '</button>' : '') + '</nav>';
  return h;
 };
 function cur(){ var c = D.querySelector('#bpCarScr .fc[data-o]'); return c ? c.getAttribute('data-o') : ''; }
 function num(i){ return /^\d+$/.test(i) ? Number(i) : i; }
 function byId(i){ return S.C && S.C.dl.filter(function(d){ return String(d.o.id) === String(i); })[0]; }
 async function send(b){
  if(S.busy) return; S.busy = String(b.r.id); X().paint(); var p0 = W.__lastSavedOrderId, nm = b.name || b.r.phone || '', ids = {}; try{ orders.forEach(function(o){ ids[o.id] = 1; }); }catch(e){}
  try{ await W.__bpCdApi.confirm(b); }catch(e){ console.warn('[car2]', e); }
  var id = W.__lastSavedOrderId && W.__lastSavedOrderId !== p0 && typeof W.__lastSavedOrderId !== 'object' ? W.__lastSavedOrderId : null; if(!id){ try{ var k = orders.filter(function(o){ return !ids[o.id]; })[0]; id = k && k.id; }catch(e){} }
  S.busy = ''; S.f = '';
  if(id){ S.sent.push({id: id, n: nm, t: Date.now()}); try{ sessionStorage.setItem('bp_car_sent', JSON.stringify(S.sent)); }catch(e){} X().say(L('Ordine inviato in negozio.', 'Ordine inviato in negozio.')); X().paint(); }
  else { X().close(); alert(L('L’ordine non risulta salvato: controllalo nella schermata Nuovo.', 'الأوردر مش باين إنه اتحفظ. راجعه في شاشة «جديد».')); }
 }
 async function done(i){
  var d = byId(i), nk = keys(S.C).filter(function(k){ return k.charAt(0) === 'o' && k !== 'o:' + i; })[0], nx = nk && byId(nk.slice(2)); if(!d) return; try{ await updateOrderStatus(num(i), 'Completato'); }catch(e){ console.warn('[car2]', e); alert(L('Non salvato: controlla la connessione.', 'ما اتسجلش: راجع النت.')); return; }
  S.f = ''; X().paint(); setTimeout(function(){ X().paint(); if(nx && !D.getElementById('bpPayAsk')) X().say(X().nextText(nx)); }, 1200);
 }
 function more(){
  var li = function(a, i, t, s){ return '<button type="button" class="li" data-os-a="' + a + '"><i>' + i + '</i><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span></button>'; }, i = cur();
  bpOrdSheet.push({v: 'x', html: function(){ return ['<div class="ti0"><b>🚗 ' + L('Modalità auto', 'وضع العربية') + '</b><small>' + L('Tocca solo da fermo', 'دوس وانت واقف بس') + '</small></div>', (i && W.bpHonk ? li('honk', '📣', L('Clacson', 'كلاكس'), L('avvisa chi aspetta l’ordine', 'ينبّه اللي مستني الأوردر')) : '') + li('read', '🔊', L('Leggi la prossima', 'اقرا الجاية')) + li('ch', X().ch() === 'wa' ? '💬' : '✉️', L('Messaggi con ', 'الرسايل بـ') + (X().ch() === 'wa' ? 'WhatsApp' : 'SMS'), L('tocca per cambiare', 'دوس تغيّر')) + li('lng', '🌐', X().lang() === 'it' ? 'العربية' : 'Italiano') + (W.bpDrv && bpDrv.sheet ? li('opt', '⚙️', L('Voce e lingua', 'الصوت واللغة')) : '') + li('old', '📒', L('Vista di prima', 'الشكل القديم'))]; },
   tap: function(a){ if(['honk', 'read', 'ch', 'lng', 'opt', 'old'].indexOf(a) < 0) return false; bpOrdSheet.close(); var m = D.getElementById('bpCarScr'); if(!m) return; if(a === 'honk') bpHonk(i, D.createElement('button')); else if(a === 'opt') bpDrv.sheet(); else if(a === 'old'){ S.old = true; X().paint(); old(); } else { var b = D.createElement('button'); b.hidden = true; b.setAttribute('data-a', a === 'read' ? 'nsay' : a); m.appendChild(b); b.click(); b.remove(); } }});
 }
 function old(){ var m = D.querySelector('#bpCarScr .cm-tools'); if(S.old && m && !m.querySelector('[data-c2=new]')){ var b = D.createElement('button'); b.type = 'button'; b.setAttribute('data-c2', 'new'); b.textContent = '✨ ' + L('Nuova', 'الجديد'); m.appendChild(b); } }
 D.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('#bpCarScr [data-c2]'); if(!b) return; var a = b.getAttribute('data-c2'), c = b.closest('.cm-c'), B = c && c.getAttribute('data-d') && S.C.ds.filter(function(x){ return String(x.r.id) === c.getAttribute('data-d'); })[0], oid = c && c.getAttribute('data-o'); try{ navigator.vibrate && navigator.vibrate(12); }catch(z){}
  if(a === 'send' && B) send(B); else if(a === 'rev' && B){ X().close(); W.__bpCdApi.confirm(Object.assign({}, B, {lvl: 'y'})); }
  else if(a === 'no' && B){ if(confirm(L('Scartare questa bozza?', 'تشيل المسودة دي؟'))) Promise.resolve(W.__bpCdApi.dismiss(B)).then(function(){ X().paint(); }); }
  else if(a === 'ord') bpOrdSheet.open(num(oid)); else if(a === 'done') done(oid); else if(a === 'calls') W.__bpCtOpen && __bpCtOpen(); else if(a === 'shop'){ X().close(); bpPiano.open(); } else if(a === 'voice'){ X().close(); switchTab('new'); bpSmart.open(); }
  else if(a === 'more') more(); else if(a === 'new'){ S.old = false; X().paint(); }
  else if(a.slice(0, 2) === 'f:'){ S.f = a.slice(2); X().paint(); D.querySelector('#bpCarScr .cm-l').scrollTop = 0; }
  else if(a === 'next'){ var k = keys(S.C).filter(function(x){ return x.charAt(0) === 'o'; }), i = k.indexOf('o:' + cur()); S.f = k[(i + 1) % k.length]; X().paint(); D.querySelector('#bpCarScr .cm-l').scrollTop = 0; var d = byId(S.f.slice(2)); if(d) X().say(X().nextText(d)); }
  else if(a === 'way'){ var o = byId(oid); if(W.bpBag && X().bagLine(o.o) && !bpBag.ok(oid)){ if(!confirm(X().T('bagask'))){ e.preventDefault(); return; } bpBag.set(oid, true); } S.f = 'o:' + oid; if(X().stOf(o.o) !== 'In consegna'){ try{ updateOrderStatus(num(oid), 'In consegna'); }catch(x){ console.warn('[car2]', x); } setTimeout(X().paint, 1200); } }
 });
 setInterval(function(){ if(S.old) old(); }, 1500);
 W.bpCar2 = {state: S};
})();
