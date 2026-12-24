/* ===== b38.491 · أوردر الواتساب =====
   الزبون بيفتح order.html?wa=1 (نفس المنيو والأسعار)، يختار، والواتساب يفتح برسالة جاهزة. هنا الناحية التانية:
   parse(نص) بيقرا الرسالة سطر سطر من غير تخمين ولا ذكاء صناعي، وcode «BP-…» بيقول لو الزبون غيّر حاجة بإيده.
   السعر دايمًا من البرنامج، ولو مختلف عن اللي الزبون شافه بيتقال. الصيغة مكتوبة في order.html (waText): الاتنين يتغيّروا مع بعض. */
(function(){
 'use strict';
 var W = window, D = document; if(W.bpWaOrder) return;
 function id(x){ return D.getElementById(x); }
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function N(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
 function r2(n){ return Math.round(n * 100) / 100; }
 function eu(n){ return (Number(n) || 0).toFixed(2).replace('.', ',') + ' €'; }
 function num(s){ return Number(String(s).replace(/\./g, '').replace(',', '.')) || 0; }
 function clean(t){ return String(t || '').split('\n').map(function(x){ return x.replace(/[*_~\u200e\u200f\u202a-\u202e]/g, '').replace(/[\s\u00a0]+/g, ' ').trim(); }).filter(Boolean); }
 function sum(l){ var t = l.join('\n'), h = 2166136261 >>> 0; for(var i = 0; i < t.length; i++){ h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('000000' + h.toString(36).toUpperCase()).slice(-6); }
 function mods(t){
  var o = {rem: [], add: [], free: [], note: '', menu: false}, n = /(?:^|[,;] )nota: (.*)$/.exec(t); if(n){ o.note = n[1].trim(); t = t.slice(0, n.index); }
  t.split(/, /).forEach(function(x){ x = x.trim(); var m; if(!x) return; if(x === 'menu bibita e patatine') o.menu = true; else if((m = /^senza (.+)$/.exec(x))) o.rem.push(m[1]); else if((m = /^\+ (.+?) al posto di .+$/.exec(x))){ o.add.push(m[1]); o.free.push(m[1]); } else if((m = /^\+ (.+)$/.exec(x))) o.add.push(m[1]); else o.note = (o.note ? o.note + ' ' : '') + x; });
  return o;
 }
 function parse(txt){
  var a = clean(txt), i0 = -1, i1 = -1; a.forEach(function(x, i){ if(i0 < 0 && /^▪️? ?\d+×/.test(x)) i0 = i; if(/^🔖 ?BP-[0-9A-Z]{6}$/.test(x)) i1 = i; }); if(i0 < 0 || i1 < i0) return null;
  /* لصقة من واتساب ممكن تيجي بأول سطر «[12:30, 24/12] اسم:» — بيتساب برّه */
  var b = a.slice(i0, i1), o = {items: [], ok: sum(b) === a[i1].slice(-6), type: 'Asporto', time: '', name: '', phone: '', addr: '', notes: '', tot: 0, fee: 0, promo: 0}, bad = 0;
  b.forEach(function(x){
   var m;
   if((m = /^▪️? ?(\d+)× (.+?)(?: \((Maxi|Baby)\))? = ([\d.,]+) €$/.exec(x))) o.items.push({q: Math.min(50, +m[1]), name: m[2], size: m[3] || 'Normale', tot: num(m[4]), m: '', parts: /^Metà e metà: /.test(m[2]) ? m[2].slice(13).split(' / ') : null});
   else if((m = /^↳ (.+)$/.exec(x)) && o.items.length) o.items[o.items.length - 1].m = m[1];
   else if((m = /^💶 Totale: ([\d.,]+) €$/.exec(x))) o.tot = num(m[1]); else if((m = /^🏷️ Sconto promo: ([\d.,]+) €$/.exec(x))) o.promo = num(m[1]);
   else if((m = /^🛵 Consegna(?: \(([\d.,]+) €\))?$/.exec(x))){ o.type = 'Consegna'; o.fee = num(m[1] || 0); } else if(/^🛍️ Ritiro$/.test(x)) o.type = 'Asporto';
   else if((m = /^📍 (.+)$/.exec(x))) o.addr = m[1]; else if((m = /^🕒 (.+)$/.exec(x))) o.time = /^\d{1,2}:\d{2}$/.test(m[1]) ? m[1] : ''; else if((m = /^👤 (.+)$/.exec(x))) o.name = m[1]; else if((m = /^📞 (.+)$/.exec(x))) o.phone = m[1].replace(/[^\d+]/g, ''); else if((m = /^📝 (.+)$/.exec(x))) o.notes = m[1]; else bad++;
  });
  if(bad) o.ok = false; return o.items.length ? o : null;
 }
 /* صنف واحد ← الاسم اللي البرنامج بيكتبه بنفسه + سعره من المنيو بتاعنا */
 function build(o){
  var M = {}, miss = [], diff = 0; try{ getActiveMenu().forEach(function(p){ M[N(p.name)] = p; }); }catch(e){}
  var ex = function(d){ var a = d.add.filter(function(x){ return d.free.indexOf(x) < 0; }); try{ return ssSumExtra(new Set(a)) || 0; }catch(e){ return 0; } }, T = function(d){ return d.rem.map(function(x){ return 'Senza ' + x; }).concat(d.add.map(function(x){ return '+ ' + x; })); };
  var rows = o.items.map(function(x){
   var u = 0, nm = x.name, d, md = [], ids = null;
   if(x.parts){
    var P = x.parts.map(function(z){ return M[N(z)]; }), n = P.length, F = {2: '½', 3: '⅓', 4: '¼'}[n] || '', by = {}, last = mods(''); 
    x.m.split('; ').forEach(function(s){ var k = /^(\d)\) (.*)$/.exec(s); if(k) by[+k[1] - 1] = mods(k[2]); else if(s){ var z = mods(s); if(z.menu) last.menu = true; if(z.note) last.note = z.note; } });
    if(P.some(function(p){ return !p; })) miss.push(x.name); var v = P.map(function(p){ return p ? pkSizePrice(p, x.size) : 0; });
    u = v.reduce(function(a, c){ return a + c; }, 0) / n + (W.bpSplitSur ? bpSplitSur() : 1);
    nm = (n === 2 ? 'Pizza metà metà: ' : 'Pizza ' + n + ' gusti: ') + x.parts.map(function(z, i){ var q = by[i]; if(q){ u += ex(q); if(q.note) last.note = q.note; if(q.menu) last.menu = true; } var t = q ? q.rem.map(function(y){ return 'senza ' + y; }).concat(q.add.map(function(y){ return '+' + y; })) : []; return F + ' ' + (P[i] ? P[i].name : z) + (t.length ? ' [' + t.join(', ') + ']' : ''); }).join(' / '); d = last;
   } else {
    var p = M[N(x.name)]; d = mods(x.m); if(p){ u = pkSizePrice(p, x.size) + ex(d); nm = p.name; ids = p.id; } else { miss.push(x.name); u = x.q ? x.tot / x.q : 0; } md = T(d);
   }
   if(d.menu){ md.push('+ Bibita', '+ Patatine'); u += Number(W.bpMenuPrice) || 3; } if(d.note) md.push('Nota: ' + d.note.replace(/[(),]/g, ' '));
   u = r2(u); if(Math.abs(u * x.q - x.tot) > .011) diff = r2(diff + u * x.q - x.tot);
   return {product_name: nm + (md.length ? ' (' + md.join(', ') + ')' : ''), size: x.size, quantity: x.q, unit_price: u, menu_id: ids};
  });
  return {rows: rows, miss: miss, diff: diff};
 }
 function key(p){ try{ return normalizePhoneKey(p); }catch(e){ return String(p || '').replace(/\D+/g, ''); } }
 function busy(ph){ var f = id('phone'), c = false; try{ c = !!(cart && cart.size); }catch(e){} return c || !!(f && f.value.trim() && key(f.value) !== key(ph)); }
 function apply(o){
  try{ switchTab('new'); if(busy(o.phone) && W.bpPar && bpPar.free) bpPar.free(); }catch(e){}
  if(busy(o.phone)){ alert(L('C’è già un ordine aperto e nessuna scheda libera: chiudine uno e incolla di nuovo.', 'فيه أوردر مفتوح ومفيش تاب فاضي. خلّص واحد والصق تاني.')); return true; }
  var b = build(o); ['voiceSmartInput'].forEach(function(x){ var e = id(x); if(e){ e.value = ''; e.dispatchEvent(new Event('input', {bubbles: true})); } });
  repeatOrderIntoCart({id: 'WhatsApp', customer_name: o.name, phone: o.phone, order_type: o.type, address: o.type === 'Consegna' ? o.addr : ''}, b.rows, true);
  try{ setMsg('orderMsg', '💬 ' + L('Ordine WhatsApp nel carrello', 'أوردر الواتساب في السلة'), 'success'); }catch(e){}
  if(o.type === 'Asporto'){ try{ id('type').value = 'Asporto'; toggleAddress(); id('address').value = ''; }catch(e){} }
  ['phone', 'address', 'customer'].forEach(function(k){ var e = id(k); if(e) e.dispatchEvent(new Event('change', {bubbles: true})); });
  try{ setDeliveryTimeDropdown(o.time || 'Prima possibile'); }catch(e){}
  var nt = id('notes'); if(nt && o.notes){ nt.value = o.notes; nt.dispatchEvent(new Event('input', {bubbles: true})); }
  try{ var S = W.bpNuovo && bpNuovo.state; if(S && !D.documentElement.classList.contains('bp-cx-w')){ setTimeout(function(){ S.done = true; S.key = ''; bpNuovo.draw({still: true}); var c = id('p64CartBar'); if(c) c.click(); }, 180); } }catch(e){}
  done(o, b); return true;
 }
 /* اللي لازم تاخد بالك منه بس: صنف مش عندك، سعر مختلف، أو رسالة اتغيّرت بالإيد */
 function done(o, b){
  var w = []; if(b.miss.length) w.push(['🚫', L('Non è nel menu: ', 'مش في المنيو: ') + b.miss.join(', ')]); if(!o.ok) w.push(['✏️', L('Il cliente ha cambiato il messaggio a mano: controlla le righe.', 'الزبون غيّر في الرسالة بإيده: راجع الأصناف.')]);
  if(b.diff) w.push(['💶', L('Il cliente ha visto ' + eu(o.tot - o.fee + o.promo) + ', ora sono ' + eu(o.tot - o.fee + o.promo + b.diff), 'الزبون شاف ' + eu(o.tot - o.fee + o.promo) + '، ودلوقتي ' + eu(o.tot - o.fee + o.promo + b.diff))]);
  var n = b.rows.reduce(function(a, x){ return a + x.quantity; }, 0);
  if(!w.length){ try{ bpFlash('💬 ' + L('Ordine WhatsApp letto: ' + n + (n === 1 ? ' prodotto' : ' prodotti'), 'أوردر الواتساب اتقرا: ' + n + (n === 1 ? ' صنف' : ' أصناف'))); navigator.vibrate && navigator.vibrate([15, 40, 25]); }catch(e){} return; }
  if(!W.bpOrdSheet) return alert(w.map(function(x){ return x[0] + ' ' + x[1]; }).join('\n'));
  bpOrdSheet.push({v: 'x', html: function(){ return ['<div class="ti0"><b>💬 ' + L('Ordine WhatsApp', 'أوردر الواتساب') + '</b><small><bdi>' + E(o.name) + '</bdi></small></div>', w.map(function(x){ return '<div class="li w"><i>' + x[0] + '</i><span><b>' + E(x[1]) + '</b></span></div>'; }).join('') + '<p class="mu">' + L('L’ordine è già nel carrello.', 'الأوردر دخل السلة خلاص.') + '</p><button type="button" class="go" data-os-a="back">' + L('Ho visto', 'تمام، شفت') + '</button>']; }, tap: function(){ return false; }});
 }
 if(typeof bpAddExtractLayer === 'function') bpAddExtractLayer(200, function(useAi, next){ var o = null; try{ o = parse((id('voiceSmartInput') || {}).value); }catch(e){ console.warn('[wa-order]', e); } if(!o) return next(useAi); W.bpSmart && bpSmart.close(); return apply(o); });

 /* ---------- اللينك ---------- */
 function shop(){ try{ return String(W.TemplateConfig.get('restaurant.whatsapp', '') || '').replace(/\D+/g, ''); }catch(e){ return ''; } }
 function link(){ try{ var b = trackingBase(); return isPrivateUrl(b + 'order.html') ? '' : b + 'order.html?wa=1'; }catch(e){ return ''; } }
 function text(n){ n = String(n || '').trim().split(/\s+/)[0]; if(/^cliente$/i.test(n)) n = ''; return 'Ciao' + (n ? ' ' + n : '') + '! 🍕 Ecco il menu di ' + bpBrandName() + ' con i prezzi aggiornati. Scegli, premi Invia e l’ordine ci arriva qui su WhatsApp già scritto:\n' + link(); }
 function send(ph, n){ var l = link(); if(!l){ alert(L('Manca l’indirizzo pubblico del sito (Automazioni).', 'ناقص عنوان الموقع العام (الأتمتة).')); return; } W.open('https://wa.me/' + (ph ? waPhone(ph) : '') + '?text=' + encodeURIComponent(text(n)), '_blank'); }
 /* قسم في الأتمتة: اللينك والـQR */
 function sec(){
  var s4 = D.querySelector('.au-ov .au-s4'), l = link(); if(!s4 || id('auWaM') || !l) return; var h = D.createElement('div'); h.className = 'au-sec au-s7'; h.id = 'auWaM'; h.setAttribute('data-noar', '1'); h.dir = L('ltr', 'rtl');
  h.innerHTML = '<div class="au-sh"><i>💬</i><span><b>' + L('Ordine su WhatsApp', 'أوردر الواتساب') + '</b><small>' + L('Menu con il link: il cliente sceglie e l’ordine arriva già scritto', 'منيو بلينك: الزبون يختار والأوردر يوصل مكتوب') + '</small></span></div><p class="au-note">' + L('Quando arriva il messaggio: tienilo premuto, Copia, poi ✨ Ordine smart → Incolla. Entra nel carrello senza indovinare niente.', 'لما الرسالة توصل: دوس عليها دوسة طويلة، انسخ، وبعدين ✨ الأوردر الذكي ← الصق. بيدخل السلة من غير أي تخمين.') + '</p>' + (shop().length < 8 ? '<p class="au-note">⚠️ ' + L('Manca il numero WhatsApp del locale: il cliente dovrà scegliere il contatto da solo.', 'ناقص رقم واتساب المحل في بيانات المحل: الزبون هيختار الرقم بنفسه.') + '</p>' : '') + '<div class="of-c"><button type="button" data-wam="send" class="on">💬 ' + L('Manda il menu', 'ابعت المنيو') + '</button><button type="button" data-wam="copy">🔗 ' + L('Copia il link', 'انسخ اللينك') + '</button><button type="button" data-wam="qr">🖨️ ' + L('Stampa il QR', 'اطبع الـQR') + '</button><button type="button" data-wam="see">👁 ' + L('Prova', 'جرّبه') + '</button></div>';
  s4.parentNode.insertBefore(h, s4);
  h.addEventListener('click', function(e){ var b = e.target.closest('[data-wam]'); if(!b) return; var a = b.getAttribute('data-wam');
   if(a === 'send') send(''); else if(a === 'see') W.open(l, '_blank'); else if(a === 'copy') (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(function(){ b.textContent = '✅ ' + L('Copiato', 'اتنسخ'); }, function(){ prompt(L('Copia il link:', 'انسخ اللينك:'), l); });
   else { var w = W.open('', '_blank'); if(!w) return; w.document.write('<title>QR</title><body style="font-family:system-ui;text-align:center;padding:30px"><h1>🍕 ' + E(bpBrandName()) + '</h1><h2>Ordina su WhatsApp</h2><img src="https://api.qrserver.com/v1/create-qr-code/?size=420x420&margin=10&data=' + encodeURIComponent(l) + '" width="380"><p style="font-size:18px">Inquadra il QR, scegli e premi Invia</p><script>setTimeout(function(){print()},800)<\/script>'); w.document.close(); } });
 }
 new MutationObserver(function(l){ l.forEach(function(m){ m.addedNodes.forEach(function(n){ if(n.classList && n.classList.contains('au-ov')){ sec(); new MutationObserver(sec).observe(n, {childList: true, subtree: true}); } }); }); }).observe(D.body, {childList: true});
 W.bpWaOrder = {parse: parse, build: build, apply: apply, link: link, send: send};
})();
