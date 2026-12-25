
/* b38.193 · وضع العربية — مرحلة 3: شاشة «🚗 العربية» (للمدير بس)
   أزرار كبيرة: المسودات (بقراءة صوتية بالإيطالي) + التوصيلات الجاية (خرايط · «أنا في الطريق» · «أنا تحت» · تم التسليم).
   للاستخدام وانت واقف: اللمس وانت سايق ممنوع. القراءة الصوتية بس هي اللي ليها معنى وانت ماشي. */
(function(){
 'use strict';
 if(window.__bpCarMode) return; window.__bpCarMode = 1;
 var SPK = 'bp_car_speak', spoken = {}, wake = null, lastSig = '';
 function $(i){ return document.getElementById(i); }
 function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); if(v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); }catch(e){ return null; } }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function mgr(){ /* compat */ return canCar(); }
 function role(){ return document.body.getAttribute('data-role') || ''; }
 function canCar(){ var r = role(), app = $('app'); return !!app && !app.classList.contains('hidden') && (r === 'manager' || r === 'driver'); }
 /* b38.208 · لغة الشاشة: عربي/إيطالي (السواق الافتراضي إيطالي، المدير عربي). الصوت إيطالي دايمًا. */
 var LNG = 'bp_car_lang';
 function lang(){ if(window.bpDrv) return bpDrv.opt('screen'); var v = ls(LNG); return v === 'it' || v === 'ar' ? v : (role() === 'driver' ? 'it' : 'ar'); }
 var TX = {
  title:['🚗 وضع العربية', '🚗 Modalità auto'], on:['🔊 الصوت شغال', '🔊 Voce attiva'], off:['🔇 الصوت مقفول', '🔇 Voce spenta'],
  note:['اللمس وانت واقف بس. وانت ماشي: سماع بس.', 'Tocca solo da fermo. Mentre guidi: solo ascolto.'],
  calls:['مكالمة من غير طلب', 'chiamate senza ordine'], drafts:['🎙️ مسودات', '🎙️ Bozze'], dels:['🛵 التوصيلات الجاية', '🛵 Prossime consegne'],
  nsay:['🔊 اقرا اللي جاي', '🔊 Leggi la prossima'], route:['🗺️ كل التوصيلات في مسار واحد', '🗺️ Tutte le consegne in un percorso'],
  none:['مفيش توصيلات مفتوحة', 'Nessuna consegna aperta'], cust:['زبون', 'Cliente'], now:['دلوقتي', 'subito'],
  late:['متأخر بـ {n} دقيقة', 'in ritardo di {n} min'], left:['باقي {n} دقيقة', 'tra {n} min'],
  call:['📞 اتصل', '📞 Chiama'], map:['🧭 خرايط', '🧭 Mappa'], out:['🛵 خرجت', '🛵 Sono partito'], way:['📩 في الطريق', '📩 In arrivo'], here:['📩 أنا تحت', '📩 Sono qui'], done:['✅ تم التسليم', '✅ Consegnato'],
  bag:['🛍️ راجع الشنطة (CONTROLLO BORSA)', '🛍️ CONTROLLO BORSA'], bagok:['اتراجعت ✓ (دوس للإلغاء)', 'Controllata ✓ (tocca per annullare)'], bagtap:['دوس لما تتأكد إن كل حاجة في الشنطة', 'Tocca quando hai controllato la borsa'], bagask:['الشنطة لسه ما اتراجعتش. تخرج برضو؟', 'La borsa non è stata controllata. Parti lo stesso?'], fail:['ما اتحفظش: اتأكد من النت', 'Non salvato: controlla la connessione'],
  cash:['💶 كاش تحصّله', '💶 Contanti da incassare'], pos:['💳 POS', '💳 POS'], paid:['✅ مدفوع', '✅ Già pagato'], ord:['أوردر', 'ordini'],
  read:['🔊 اقرا', '🔊 Leggi'], ok:['✓ ثبّت', '✓ Conferma'], rev:['✎ راجع', '✎ Rivedi'], without:['بدون', 'senza'], tav:['طاولة', 'Tavolo'], asp:['استلام', 'Asporto']
 };
 function T(k, n){ var x = (TX[k] || [k, k])[lang() === 'it' ? 1 : 0]; return n === undefined ? x : x.replace('{n}', n); }
 function api(){ return window.__bpCdApi || null; }
 function brand(){ try{ return bpBrandName(); }catch(e){ return 'Pizzeria'; } }

 /* ---------- كلام ---------- */
 function say(t, force){ try{ if(!window.speechSynthesis || (!force && ls(SPK) === '0')) return false; var ss = speechSynthesis; if(ss.speaking || ss.pending) ss.cancel(); setTimeout(function(){ try{ var u = new SpeechSynthesisUtterance(t); var vs = ss.getVoices ? ss.getVoices() : [], v = null; for(var k = 0; k < vs.length; k++){ if(/^it/i.test(vs[k].lang)){ v = vs[k]; break; } } if(v) u.voice = v; u.lang = 'it-IT'; u.rate = 0.95; u.volume = 1; ss.resume(); ss.speak(u); }catch(e){ console.warn('[say]', e); } }, 150); return true; }catch(e){ return false; } }
 window.bpSay = say;
 function draftText(b){
  var p = b.parsed, L = b.lines.map(function(l){ return l.q + ' ' + l.name + (l.rem.length ? ', senza ' + l.rem.join(' e ') : '') + (l.add.length ? ', più ' + l.add.join(' e ') : ''); }).join('; ');
  var col = b.lvl === 'g' ? 'Tutto chiaro.' : b.lvl === 'y' ? 'Da controllare.' : 'Attenzione, da correggere.';
  return 'Nuova bozza' + (b.name ? ' di ' + b.name : '') + '. ' + L + '. ' + (p.orderType === 'Consegna' ? 'Consegna' + (p.address ? ' a ' + p.address : '') : p.orderType === 'Tavolo' ? 'Tavolo' : 'Asporto') + (p.deliveryTime ? ', alle ' + p.deliveryTime : '') + '. ' + col;
 }

 /* ---------- التوصيلات ---------- */
 var OKST = {'Nuovo':1, 'In preparazione':1, 'Pronto':1, 'In consegna':1};
 function stOf(o){ try{ return normStatus(o.status); }catch(e){ return o.status; } }
 function isDeliv(o){ var t = String(o.order_type || '').toLowerCase(); return t.indexOf('consegna') >= 0 || t.indexOf('domicilio') >= 0; }
 function minOf(o){
  var t = ''; try{ t = splitTimeAndNotes(o.notes).time; }catch(e){}
  var m = /^(\d{1,2}):(\d{2})$/.exec(String(t).trim()); if(m) return {m:+m[1] * 60 + +m[2], t:m[1].padStart(2, '0') + ':' + m[2]};
  var d = o.created_at ? new Date(o.created_at) : new Date(); return {m:d.getHours() * 60 + d.getMinutes() + 25, t:'subito'};
 }
 function deliveries(){
  var a = []; try{ a = (orders || []).filter(function(o){ return isDeliv(o) && o.address && OKST[stOf(o)] && !(bpDayTag(o) && stOf(o) !== 'In consegna'); }); }catch(e){}
  return a.map(function(o){ var m = minOf(o); return {o:o, m:m.m, t:m.t}; }).sort(function(x, y){ return x.m - y.m; });
 }
 function mapsUrl(o){ var q = o.address; try{ q = bpNavDest(o).q || q; }catch(e){} return 'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=' + encodeURIComponent(q); }
 function eur2(n){ try{ return euro(n); }catch(e){ return '€' + Number(n || 0).toFixed(2); } }
 /* b38.323: riepilogo breve per il cliente: quanti pezzi + importo da preparare (o gia' pagato) */
 function msgCh(){ return ls('bp_car_msg_ch') === 'sms' ? 'sms' : 'wa'; }
 function orderBrief(o){
  var parts = [], bag = null, full = msgCh() === 'wa', it = ''; try{ bag = bagLine(o); }catch(e){} try{ it = itemsLine(o); }catch(e){}
  if(full && it) parts.push('Il suo ordine: ' + it + '.');
  else if(bag && bag.length) parts.push('Il suo ordine: ' + bag.join(' + ').toLowerCase() + '.');
  var k = '', paid = false; try{ k = bpPayKind(o.payment_method); }catch(e){} try{ paid = BP_PAID_RE.test(String(o.notes || '')); }catch(e){}
  var tot = Number(o.total) || 0;
  if(k === 'app' || paid) parts.push('Risulta già pagato.');
  else if(bnT && !(tot > 0)) parts.push('Paga con i buoni pasto.');
  else if(tot > 0) parts.push('Totale da pagare: ' + eur2(tot) + (k === 'card' ? ' (con carta)' : ', se può prepari l\'importo') + '.');
  if(parts.length) parts.push('Se qualcosa non torna mi scriva o mi chiami.');
  return parts.join(' ');
 }
 function itemsArr(o){
  try{ return (typeof itemsByOrder !== 'undefined' && itemsByOrder.get(o.id) || []).filter(function(x){ return !(typeof bpIsSvc === 'function' && bpIsSvc(x.product_name)); }).map(function(x){ return (x.quantity || 1) + ' × ' + x.product_name; }); }catch(e){ return []; }
 }
 /* b38.323: WhatsApp curato (grassetto, elenco, importo, link) */
 function waText(o, kind){
  var br = brand(), L = [];
  if(kind === 'here'){
   L.push('🛵 *' + br + '*', '', 'Buonasera! Sono il fattorino di ' + br + ': sono qui sotto con il suo ordine. 🙏');
  }else{
   L.push('🛵 *' + br + '* · il suo ordine è in arrivo', '', 'Buonasera! Sono il fattorino di ' + br + ' e sto arrivando con il suo ordine, tra pochi minuti.');
   var ia = itemsArr(o); if(ia.length){ L.push('', '🍕 *Il suo ordine*'); ia.forEach(function(x){ L.push('• ' + x); }); }
   var k = '', paid = false; try{ k = bpPayKind(o.payment_method); }catch(e){} try{ paid = BP_PAID_RE.test(String(o.notes || '')); }catch(e){}
   var tot = bpNet(o), bnT = bpBn(o);
   if(k === 'app' || paid) L.push('', '✅ *Già pagato*');
   else if(bnT && !(tot > 0)) L.push('', '🎫 *Paga con i buoni pasto*');
   else if(tot > 0) L.push('', '💶 *Totale da pagare:* ' + eur2(tot), k === 'card' ? '_(pagamento con carta)_' : '_Se può, prepari l\'importo esatto._');
   var tu = ''; try{ if(typeof trackingUrl === 'function') tu = trackingUrl(o) || ''; if(tu && typeof isPrivateUrl === 'function' && isPrivateUrl(tu)) tu = ''; }catch(e){}
   if(tu) L.push('', '📍 *Mi segua in tempo reale:*', tu, '👉 Apra il link e tocchi *«Sono qui»*: così trovo la sua porta esatta.');
   L.push('', 'Se qualcosa non torna, mi scriva o mi chiami. Grazie! 🙏');
  }
  return L.join('\n');
 }
 function smsUrl(o, kind){
  if(msgCh() === 'wa'){ var wp = ''; try{ wp = typeof waPhone === 'function' ? waPhone(o.phone) : ''; }catch(e){} if(!wp){ var d0 = String(o.phone || '').replace(/[^\d]/g, ''); wp = d0.indexOf('39') === 0 && d0.length >= 11 ? d0 : '39' + d0.replace(/^0+(?=3)/, ''); } return 'https://wa.me/' + wp + '?text=' + encodeURIComponent(waText(o, kind)); }
  var tx = kind === 'here' ? 'Buonasera, sono il fattorino di ' + brand() + ': sono qui sotto con il suo ordine.' : 'Buonasera, sono il fattorino di ' + brand() + ': sono in arrivo con il suo ordine, tra pochi minuti.';
  if(kind !== 'here'){ try{ tx += ' ' + orderBrief(o); }catch(e){} }
  var tu = ''; try{ if(kind !== 'here' && typeof trackingUrl === 'function') tu = trackingUrl(o) || ''; if(tu && typeof isPrivateUrl === 'function' && isPrivateUrl(tu)) tu = ''; }catch(e){}
  if(tu) tx += ' Può seguirmi qui: ' + tu + ' (tocchi «Sono qui» nella pagina così trovo la sua porta esatta)';
  return 'sms:' + String(o.phone || '').replace(/[^\d+]/g, '') + '?body=' + encodeURIComponent(tx);
 }
 smsUrl = (function(f){ return function(o, k){ var u = f(o, k); return window.bpAug ? bpAug.url(u) : u; }; })(smsUrl); /* b38.469: auguri */
 function nextText(d){ var o = d.o; return 'Prossima consegna: ' + (o.customer_name || 'cliente') + ', ' + o.address + (d.t !== 'subito' ? ', alle ' + d.t : ', subito') + '.'; }

 /* ---------- الشاشة ---------- */
 function draftCard(b){
  var p = b.parsed, lv = {g:'🟢', y:'🟡', r:'🔴'}[b.lvl];
  var L = b.lines.map(function(l){ return '<li' + (l.bad ? ' class="bad"' : '') + '><b>' + l.q + '×</b> ' + esc(l.name) + (l.rem.length ? ' <i>' + T('without') + ' ' + esc(l.rem.join('، ')) + '</i>' : '') + (l.add.length ? ' <i>+ ' + esc(l.add.join('، ')) + '</i>' : '') + '</li>'; }).join('');
  return '<div class="cm-c d' + b.lvl + '" data-d="' + esc(b.r.id) + '"><div class="cm-t"><b dir="auto">' + lv + ' ' + esc(b.name || b.r.phone || '') + '</b><span>' + esc(p.deliveryTime || '') + '</span></div><ul>' + L + '</ul><div class="cm-s">' + esc(p.orderType === 'Consegna' ? '📍 ' + (p.address || '—') : p.orderType === 'Tavolo' ? T('tav') : T('asp')) + (b.why.length ? ' · ⚠️ ' + esc(b.why.join(' · ')) : '') + '</div>' +
   '<div class="cm-b"><button type="button" data-a="dsay">' + T('read') + '</button>' + (b.lvl === 'g' ? '<button type="button" class="go" data-a="dok">' + T('ok') + '</button>' : '<button type="button" class="go y" data-a="dedit">' + T('rev') + '</button>') + '<button type="button" data-a="dno">✕</button></div></div>';
 }
 function itemsLine(o){
  try{ var its = (typeof itemsByOrder !== 'undefined' && itemsByOrder.get(o.id) || []).filter(function(x){ return !(typeof bpIsSvc === 'function' && bpIsSvc(x.product_name)); });
   return its.map(function(x){ return (x.quantity || 1) + ' ' + x.product_name; }).join(' + '); }catch(e){ return ''; }
 }
 function lateTxt(d){
  if(d.t === 'subito') return ''; var n = new Date(), now = n.getHours() * 60 + n.getMinutes(), df = now - d.m;
  return df > 0 ? T('late', df) : (df > -60 ? T('left', -df) : '');
 }
 function bagLine(o){
  try{ var g = bpGoSummary(itemsByOrder.get(o.id) || []); return g && g.length ? g : null; }catch(e){ return null; }
 }
 function delCard(d, i){
  var o = d.o, s = stOf(o), late = lateTxt(d), isLate = (/^(متأخر|in ritardo)/).test(late), tel = String(o.phone || '').replace(/[^\d+]/g, ''), pay = '';
  try{ pay = typeof bpGiroPay === 'function' ? bpGiroPay(o, true) : ''; }catch(e){}
  var tot = ''; try{ tot = euro(o.total); }catch(e){ tot = '€' + Number(o.total || 0).toFixed(2); }
  var it = itemsLine(o), bag = bagLine(o), bk = !!(window.bpBag && bpBag.ok(o.id)), nt = window.bpBag ? bpBag.note(o) : '';
  return '<div class="cm-c ' + (i === 0 ? 'next' : '') + '" data-o="' + esc(o.id) + '"><div class="cm-t"><b dir="auto">' + (i === 0 ? '⭐ ' : '') + esc(o.customer_name || o.phone || T('cust')) + ' <small>#' + esc(o.id) + '</small></b><span class="cm-tot">' + esc(tot) + '</span></div>' +
   '<div class="cm-s"><span class="cm-chip' + (isLate ? ' late' : '') + '">' + esc(d.t === 'subito' ? T('now') : d.t) + (late ? ' · ' + late : '') + '</span> <span class="cm-chip">' + esc(s) + '</span> ' + pay + '</div>' +
   '<div class="cm-s">📍 ' + esc(o.address) + '</div>' + (bag ? '<div class="cm-bag' + (bk ? ' ok' : '') + '" data-a="bag"><div class="cm-bh">' + T('bag') + (bk ? ' ✅' : ' ☐') + '</div><div class="cm-bt">' + bag.map(esc).join(' + ') + '</div><div class="cm-bs">' + (bk ? T('bagok') : T('bagtap')) + '</div></div>' : '') + (nt ? '<div class="cm-note2">📝 ' + esc(nt) + '</div>' : '') + (it ? '<div class="cm-s cm-it">' + esc(it) + '</div>' : '') +
   '<div class="cm-b">' + (tel ? '<a href="tel:' + esc(tel) + '">' + T('call') + '</a>' : '') + '<a class="go" href="' + esc(mapsUrl(o)) + '" target="_blank" rel="noopener">' + T('map') + '</a>' + (s !== 'In consegna' ? '<button type="button" data-a="out">' + T('out') + '</button>' : '') + '</div>' +
   '<div class="cm-b"><a href="' + esc(smsUrl(o, 'way')) + '" data-a="way">' + T('way') + '</a><a href="' + esc(smsUrl(o, 'here')) + '">' + T('here') + '</a><button type="button" data-a="honk">📣 ' + (lang() === 'it' ? 'Clacson' : 'كلاكس') + '</button></div><div class="cm-b"><button type="button" class="ok" data-a="done">' + T('done') + '</button></div></div>';
 }
 /* b38.208 · كل التوصيلات في مسار خرايط واحد (بالترتيب، أقصى 9 محطات وسيطة) */
 function addrQ(o){ var q = o.address; try{ q = bpNavDest(o).q || q; }catch(e){} return String(q || '').trim(); }
 function routeUrl(dl){
  var a = dl.map(addrQ).filter(Boolean).slice(0, 10); if(a.length < 2) return '';
  var dest = a.pop();
  return 'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=' + encodeURIComponent(dest) + '&waypoints=' + a.map(encodeURIComponent).join('%7C');
 }
 /* b38.208 · حساب الجيرو: كام لازم تحصّل كاش وكام POS وكام مدفوع (للتوصيلات المفتوحة) */
 function giroTally(list){
  var t = {cash:0, nc:0, pos:0, np:0, paid:0, np2:0};
  list.forEach(function(o){
   var tot = bpNet(o), k = ''; try{ k = bpPayKind(o.payment_method); }catch(e){}
   var paid = false; try{ paid = BP_PAID_RE.test(String(o.notes || '')); }catch(e){}
   if(k === 'app' || paid){ t.paid += tot; t.np2++; }
   else if(k === 'card'){ t.pos += tot; t.np++; }
   else if(k === 'due'){ }
   else { t.cash += tot; t.nc++; }
  });
  return t;
 }
 function ordW(n){ return lang() === 'it' ? (n === 1 ? 'ordine' : 'ordini') : T('ord'); }
 function tallyHtml(list){
  if(!list.length) return '';
  var t = giroTally(list), e = function(n){ try{ return euro(n); }catch(_){ return n.toFixed(2) + ' €'; } };
  return '<div class="cm-tally"><div><b>' + T('cash') + '</b><span>' + e(t.cash) + ' · ' + t.nc + ' ' + ordW(t.nc) + '</span></div><div><b>' + T('pos') + '</b><span>' + e(t.pos) + ' · ' + t.np + ' ' + ordW(t.np) + '</span></div><div><b>' + T('paid') + '</b><span>' + e(t.paid) + ' · ' + t.np2 + ' ' + ordW(t.np2) + '</span></div></div>' + (window.bpRestoSum ? bpRestoSum(list, window.bpRestoL()) : '');
 }
 function render(){
  var m = $('bpCarScr'); if(!m) return;
  var isM = role() === 'manager', A = api(), ds = [], B = {}; if(A && isM){ try{ A.open().forEach(function(r){ var b = A.build(r); B[r.id] = b; ds.push(b); }); }catch(e){} }
  var al = deliveries(), me9 = window.bpDrv ? bpDrv.me() : '', ot = al.filter(function(x){ var w = window.bpWho ? bpWho(x.o) : ''; return w && me9 && w !== me9; }), dl = al.filter(function(x){ return ot.indexOf(x) < 0; }), calls = 0; try{ var pl = $('bpCtPill'); if(pl) calls = parseInt(pl.getAttribute('data-open'), 10) || 0; }catch(e){}
  m.__B = B; m.__D = dl;
  var on = ls(SPK) !== '0';
  var h = '<div class="cm-box"><div class="cm-h"><b>' + T('title') + '</b><button type="button" class="cm-x" data-a="x" aria-label="Chiudi">✕</button></div><div class="cm-tools"><button type="button" data-a="ch">' + (msgCh() === 'wa' ? '💬 WhatsApp' : '✉️ SMS') + '</button><button type="button" data-a="lng">🌐 ' + (lang() === 'it' ? 'عربي' : 'Italiano') + '</button><button type="button" data-a="spk">' + (on ? T('on') : T('off')) + '</button>' + (window.bpDrv ? '<button type="button" data-a="lopt" aria-label="Lingua e avvisi">⚙️</button>' : '') + '</div>' +
   '<div class="cm-note">' + T('note') + '</div><div class="cm-l">' +
   (calls && isM ? '<button type="button" class="cm-call" data-a="calls">📞 ' + calls + ' ' + T('calls') + '</button>' : '') +
   (ds.length && isM ? '<div class="cm-sec">' + T('drafts') + '</div>' + ds.map(draftCard).join('') : '') +
   '<div class="cm-sec">' + T('dels') + ' (' + dl.length + ')</div>' + tallyHtml(dl.map(function(x){ return x.o; })) + (dl.length ? '<button type="button" class="cm-big" data-a="nsay">' + T('nsay') + '</button>' + (routeUrl(dl.map(function(x){ return x.o; })) ? '<a class="cm-big cm-route" href="' + esc(routeUrl(dl.map(function(x){ return x.o; }))) + '" target="_blank" rel="noopener">' + T('route') + ' (' + Math.min(dl.length, 10) + ')</a>' : '') + dl.map(delCard).join('') : '<div class="cm-ok">' + T('none') + '</div>') + (ot.length ? '<div class="cm-sec">👥 ' + (lang() === 'it' ? 'Con altri' : 'مع حد تاني') + ' (' + ot.length + ')</div>' + ot.map(function(x){ return '<div class="cm-s" style="font-weight:800">👤 ' + esc(bpWho(x.o).split('@')[0]) + '</div>' + delCard(x, 1); }).join('') : '') + '</div></div>';
  /* b38.482: الشكل الجديد من 429-bpcar2.js (null = القديم) */
  var v2 = null; if(window.bpCarView){ try{ v2 = bpCarView({isM: isM, ds: ds, dl: dl, ot: ot, calls: calls}); }catch(e){ console.warn('[carmode] vista', e); } } if(m.classList.contains('v2') !== (v2 != null)) m.classList.toggle('v2'); if(v2 != null) h = v2;
  if(h !== lastSig){ var l = m.querySelector('.cm-l'), y = l ? l.scrollTop : 0; lastSig = h; m.innerHTML = h; var l2 = m.querySelector('.cm-l'); if(l2) l2.scrollTop = y; }
  m.setAttribute('dir', lang() === 'it' ? 'ltr' : 'rtl');
  ds.forEach(function(b){ if(!spoken[b.r.id]){ spoken[b.r.id] = 1; say(draftText(b)); } });
 }
 async function wakeOn(){ try{ if(navigator.wakeLock && !wake) wake = await navigator.wakeLock.request('screen'); }catch(e){ wake = null; } }
 function wakeOff(){ try{ if(wake){ wake.release(); } }catch(e){} wake = null; }
 window.addEventListener('bp-bag-change', function(){ try{ if($('bpCarScr')){ lastSig = ''; render(); } }catch(e){} });
 function close(){ var m = $('bpCarScr'); if(m) m.remove(); fabs(false); lastSig = ''; wakeOff(); try{ speechSynthesis.cancel(); }catch(e){} paintBtn(); }
 function openScr(){
  if(!canCar()) return; if($('bpCarScr')) return;
  var m = document.createElement('div'); m.id = 'bpCarScr'; m.className = 'no-print'; m.setAttribute('data-noar', '1'); m.setAttribute('dir', 'rtl');
  m.addEventListener('click', onClick); document.body.appendChild(m);
  var A = api(); if(A && role() === 'manager'){ A.load(); } /* المسودات الموجودة وقت الفتح متتقراش تلقائي (بس اللي بتوصل والشاشة مفتوحة) */
  try{ (A && role() === 'manager' ? A.open() : []).forEach(function(r){ spoken[r.id] = 1; }); }catch(e){}
  render(); wakeOn(); paintBtn();
 }
 async function onClick(e){
  var el = e.target.closest('[data-a]'); if(!el) return; var a = el.getAttribute('data-a'), m = $('bpCarScr'); if(!m) return;
  if(a === 'x') return close();
  if(a === 'spk'){ ls(SPK, ls(SPK) === '0' ? '1' : '0'); if(ls(SPK) === '0'){ try{ speechSynthesis.cancel(); }catch(_){} } lastSig = ''; return render(); }
  if(a === 'ch'){ ls('bp_car_msg_ch', msgCh() === 'wa' ? 'sms' : 'wa'); lastSig = ''; return render(); }
  if(a === 'lopt'){ window.bpDrv && bpDrv.sheet(); return; }
  if(a === 'lng'){ if(window.bpDrv) bpDrv.set('screen', lang() === 'it' ? 'ar' : 'it'); else ls(LNG, lang() === 'it' ? 'ar' : 'it'); lastSig = ''; return render(); }
  if(a === 'calls'){ try{ window.__bpCtOpen(); }catch(_){} return; }
  if(a === 'nsay'){ var d0 = (m.__D || [])[0]; if(d0){ var o0 = d0.o; if(window.bpDrv && bpDrv.opt('voice') === 'ar') bpDrv.speak('', 'التوصيلة الجاية: ' + (o0.customer_name || 'زبون') + '، ' + o0.address + (d0.t !== 'subito' ? '، الساعة ' + d0.t : '، دلوقتي')); else say(nextText(d0), true); } return; }
  var c = el.closest('.cm-c'); if(!c) return;
  var A = api(), B = (m.__B || {})[c.getAttribute('data-d')];
  if(a === 'dsay' && B) return say(draftText(B));
  if(a === 'dno' && B){ await A.dismiss(B); lastSig = ''; return render(); }
  if(a === 'dok' && B){ close(); return A.confirm(B); }
  if(a === 'dedit' && B){ close(); return A.confirm(Object.assign({}, B, {lvl:'y'})); }
  var oid = c.getAttribute('data-o'); if(!oid) return;
  if(a === 'honk'){ if(window.bpHonk) bpHonk(oid, el); return; }
  if(a === 'bag'){ if(window.bpBag) bpBag.toggle(oid); lastSig = ''; return render(); }
  if((a === 'out' || a === 'way') && window.bpBag && !bpBag.ok(oid) && !!el.closest('.cm-c').querySelector('.cm-bag')){
   if(!confirm(T('bagask'))){ e.preventDefault(); return; }
   bpBag.set(oid, true);
  }
  if(a === 'way'){ /* الـ SMS يفتح عادي، وبنحط الأوردر «In consegna» في نفس اللحظة */
   try{ var oo = (orders || []).find(function(x){ return String(x.id) === String(oid); }); if(oo && stOf(oo) !== 'In consegna' && stOf(oo) !== 'Completato'){ updateOrderStatus(/^\d+$/.test(oid) ? Number(oid) : oid, 'In consegna'); setTimeout(function(){ lastSig = ''; render(); }, 1200); } }catch(err){ console.warn('[carmode]', err); }
   return;
  }
  if(a === 'out' || a === 'done'){
   var st = a === 'out' ? 'In consegna' : 'Completato';
   el.disabled = true;
   try{ var id = /^\d+$/.test(oid) ? Number(oid) : oid; await updateOrderStatus(id, st); }catch(err){ console.warn('[carmode]', err); alert(T('fail')); }
   lastSig = ''; render();
  }
 }

 /* ---------- التبويبة على الحافة (من غير ما تطغى على حاجة) ---------- */
 function paintBtn(){
  var b = $('bpCarBtn');
  if(!canCar() || $('bpCarScr')){ if(b) b.remove(); return; }
  if(!b){ b = document.createElement('button'); b.id = 'bpCarBtn'; b.type = 'button'; b.className = 'no-print'; b.setAttribute('data-noar', '1'); b.textContent = '🚗'; b.title = window.bpL ? bpL('Modalità auto', 'وضع العربية') : 'Modalità auto'; b.onclick = openScr; document.body.appendChild(b); }
 }
 var st = document.createElement('style');
 st.textContent = '#bpCarScr .cm-l{padding-bottom:40px}#bpCarScr .cm-bag{margin:8px 0;border:3px solid #fff;border-radius:12px;overflow:hidden}#bpCarScr .cm-bh{background:#fff;color:#0b1220;text-align:center;font-size:13px;font-weight:950;letter-spacing:1px;padding:2px 0}#bpCarScr .cm-bt{font-size:19px;font-weight:950;line-height:1.35;text-align:center;padding:6px 8px}#bpCarScr .cm-bag.ok{border-color:#12b76a;background:#12b76a22}#bpCarScr .cm-bag.ok .cm-bh{background:#12b76a;color:#fff}#bpCarScr .cm-bs{text-align:center;font-size:12px;color:#98a2b3;padding:0 8px 6px}#bpCarScr .cm-note2{margin:6px 0;padding:8px 10px;border-radius:12px;background:#fef0c7;color:#7a2e0e;font-weight:900;font-size:17px;border:2px solid #f79009}#bpCarScr .cm-it{font-size:13px;color:#98a2b3}' +
  '#bpCarScr[dir=ltr] .cm-c{border-right:0;border-left:8px solid #475467}#bpCarScr[dir=ltr] ul{padding:0 0 0 20px}' +
  '#bpCarBtn{position:fixed;left:0;bottom:calc(258px + env(safe-area-inset-bottom));z-index:2147481000;width:40px;min-height:46px;margin:0;padding:0;border:0;border-radius:0 14px 14px 0;background:#1d2939;color:#fff;font-size:20px;opacity:.85;box-shadow:0 4px 12px rgba(0,0,0,.3)}' +
  '#bpCarScr{position:fixed;inset:0;z-index:2147482400;background:#0b1220;color:#f2f4f7;display:flex;flex-direction:column;padding:env(safe-area-inset-top) 10px env(safe-area-inset-bottom)}' +
  '#bpCarScr .cm-box{display:flex;flex-direction:column;min-height:0;flex:1}#bpCarScr button,#bpCarScr a{margin:0;width:auto;box-shadow:none;min-height:62px;border-radius:14px;border:2px solid #344054;background:#1d2939;color:#fff;font-weight:900;font-size:17px;display:flex;align-items:center;justify-content:center;text-decoration:none;padding:0 12px}' +
  '#bpCarScr .cm-h{display:flex;justify-content:space-between;align-items:center;font-size:20px;padding:8px 2px}#bpCarScr .cm-h button{min-height:46px;font-size:14px;white-space:nowrap}#bpCarScr .cm-h span{display:flex;gap:6px}#bpCarScr .cm-h b{flex:1 1 auto;white-space:nowrap}#bpCarScr .cm-h .cm-x{flex:0 0 auto;width:56px;min-height:56px;font-size:26px;font-weight:900;border-radius:14px;padding:0}#bpCarScr .cm-tools{display:flex;gap:6px;margin:0 0 8px}#bpCarScr .cm-tools button{flex:1 1 0;min-width:0;min-height:46px;font-size:14px;white-space:nowrap;padding:4px 6px}#bpCarScr .cm-note{font-size:12px;color:#98a2b3;margin:0 2px 6px}#bpCarScr .cm-l{overflow:auto;flex:1 1 auto;min-height:0}' +
  '#bpCarScr .cm-sec{font-weight:900;color:#98a2b3;margin:12px 4px 6px;font-size:14px}#bpCarScr .cm-ok{text-align:center;padding:26px;font-weight:900;color:#98a2b3}' +
  '#bpCarScr .cm-c{background:#161f33;border-radius:16px;padding:12px;margin-bottom:10px;border-right:8px solid #475467}#bpCarScr .cm-c.next{border-color:#12b76a}#bpCarScr .cm-c.dg{border-color:#12b76a}#bpCarScr .cm-c.dy{border-color:#f79009}#bpCarScr .cm-c.dr{border-color:#f04438}' +
  '#bpCarScr .cm-t{display:flex;justify-content:space-between;gap:8px;font-size:20px}#bpCarScr .cm-t span{font-size:14px;color:#98a2b3;white-space:nowrap}#bpCarScr .cm-s{font-size:15px;color:#d0d5dd;margin:4px 0;font-weight:700}' +
  '#bpCarScr ul{margin:6px 0;padding:0 20px 0 0;font-size:19px;line-height:1.6}#bpCarScr li i{font-style:normal;color:#fdb022;font-size:15px}#bpCarScr li.bad{color:#f97066}' +
  '#bpCarScr .cm-b{display:flex;gap:8px;margin-top:8px}#bpCarScr .cm-b>*{flex:1}#bpCarScr .go{background:#1e7f4f;border-color:#1e7f4f}#bpCarScr .go.y{background:#b54708;border-color:#b54708}#bpCarScr .ok{background:#175cd3;border-color:#175cd3}' +
  '#bpCarScr .cm-tally{display:flex;flex-direction:column;gap:4px;margin-bottom:8px;padding:8px 10px;border-radius:12px;background:#1d2939;border:1px solid #475467}#bpCarScr .cm-tally>div{display:flex;justify-content:space-between;gap:8px;font-size:16px;color:#fff}#bpCarScr .cm-tally span{font-weight:900}#bpCarScr a.cm-route{display:flex;align-items:center;justify-content:center;text-decoration:none;color:#fff;border-radius:14px;border:2px solid #1570ef;background:#1570ef;font-weight:900}#bpCarScr .cm-big{width:100%;min-height:64px;margin-bottom:8px;background:#6941c6;border-color:#6941c6;font-size:19px}#bpCarScr .cm-tot{font-size:24px;font-weight:900;color:#fff}#bpCarScr .cm-t small{font-size:13px;color:#98a2b3}#bpCarScr .cm-chip{display:inline-block;padding:3px 10px;border-radius:999px;background:#344054;color:#fff;font-size:13px;font-weight:900}#bpCarScr .cm-chip.late{background:#b42318}#bpCarScr .cm-chip{font-size:21px;padding:5px 14px}#bpCarScr .cm-t span.cm-tot{font-size:30px;color:#fff;font-weight:900}#bpCarScr .cm-it{color:#fff;font-size:16px}#bpCarScr .cm-call{width:100%;background:#b45309;border-color:#b45309;margin-bottom:8px}';
 document.head.appendChild(st);
 var hid = [];
 function fabs(open){
  if(!open){ hid.forEach(function(e){ e.style.removeProperty('display'); }); hid = []; return; }
  document.querySelectorAll('body *').forEach(function(e){
   if(e.closest('#bpCarScr') || e.id === 'bpCarBtn' || hid.indexOf(e) >= 0) return;
   var c = getComputedStyle(e); if(c.position !== 'fixed' || c.display === 'none') return;
   var r = e.getBoundingClientRect(); if(r.width > 0 && ((r.width <= 80 && r.height <= 80) || e.id === 'bpAnnFab') && r.bottom > innerHeight * 0.5){ e.style.setProperty('display', 'none', 'important'); hid.push(e); }
  });
 }
 function tick(){ try{ paintBtn(); fabs(!!$('bpCarScr')); if($('bpCarScr')) render(); }catch(e){ console.warn('[carmode]', e); } }
 document.addEventListener('visibilitychange', function(){ if(!document.hidden && $('bpCarScr')) wakeOn(); });
 setInterval(tick, 3000);
 window.bpCarX = {smsUrl:smsUrl, mapsUrl:mapsUrl, T:T, lang:lang, bagLine:bagLine, stOf:stOf, isDeliv:isDeliv, late:lateTxt, route:routeUrl, tally:tallyHtml, say:say, nextText:nextText, draftText:draftText, ch:msgCh, open:openScr, close:close, paint:function(){ lastSig = ''; render(); }, speaks:function(){ return ls(SPK) !== '0'; }};
})();
