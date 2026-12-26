/* ===== b38.465 · كود الخصم بدوسة واحدة =====
   نفس جدول vouchers ونفس قواعد 323؛ هنا السرعة بس: دوسة تعمل الكود باسم الزبون وتطلّع الـQR والواتساب.
   القراية على أوردر موجود (سواق / كاشير / مدير) بتعدي من مكان واحد في قاعدة البيانات: voucher_peek ثم voucher_apply (sql/nucleo_01.sql). */
(function(){
 'use strict';
 var W = window, K = 'bp_vou_rpc';
 function L(it, ar){ return W.bpL ? bpL(it, ar) : it; }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function eur(n){ return (Number(n) || 0).toFixed(2).replace('.', ',') + ' €'; }
 function key(p){if(window.bpPlatPhone&&bpPlatPhone(p))return ''; return String(p || '').replace(/\D+/g, '').replace(/^(00)?39(\d{9,10})$/, '$2'); }
 function toast(t, bad){ try{ bpFlash(t, bad); }catch(e){} }
 function boss(){ return W.BP_ROLE === 'manager' || W.BP_ROLE === 'cashier'; }
 function reader(){ return boss() || W.BP_ROLE === 'driver'; }
 function hd(t, s){ return '<div class="ti0"><b>' + t + '</b><small>' + s + '</small></div>'; }
 function lab(v){ return v.discount_type === 'percent' ? Number(v.value) + '%' : eur(v.value).replace(',00', ''); }
 function li(a, i, t, s, cl, x){ return '<button type="button" class="li ' + (cl || '') + '" data-os-a="' + a + '"' + (x != null ? ' data-v="' + x + '"' : '') + '><i>' + i + '</i><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span></button>'; }
 var P = [['scuse_ritardo', 'amount', 5, '🛵', 'Abbiamo fatto tardi', 'اتأخرنا عليه'], ['scuse_errore', 'percent', 20, '🤝', 'Abbiamo sbagliato', 'غلطنا في الأوردر'], ['scuse_qualita', 'percent', 30, '🍕', 'Non era buona', 'الأكل ما عجبوش'], ['vip', 'percent', 15, '👑', 'Cliente speciale', 'زبون مميز'], ['libero', 'amount', 10, '🎁', 'Un regalo', 'هدية'], ['compleanno', 'amount', 10, '🎂', 'Compleanno', 'عيد ميلاده']];

 /* ---------- إصدار ---------- */
 function open(c){
  c = c || {}; if(!boss()){ toast(L('Solo cassa o responsabile', 'الكاشير أو المدير بس'), true); return; }
  bpOrdSheet.push({v: 'x', c: c, val: null, html: pick, tap: pickTap});
 }
 function pick(v){
  var c = v.c, h = '';
  if(c.live && rpc()) h += li('read', '📷', L('Leggi un buono su questo ordine', 'اقرا كود الزبون واخصمه من الأوردر ده'), L('lo sconto entra subito nel conto', 'الخصم بينزل من الحساب على طول'), 'on');
  h += '<p class="mu">' + L('Un tocco: il buono è creato', 'دوسة واحدة والكود يتعمل') + (c.name ? ' ' + L('a nome di', 'باسم') + ' <bdi>' + esc(c.name) + '</bdi>' : '') + (key(c.phone).length >= 9 ? L(', vale solo per il suo numero.', '، وبيشتغل على رقمه بس.') : L('. Senza numero: vale per chi lo mostra.', '. من غير رقم: يشتغل مع أي حد معاه الكود.')) + '</p>';
  h += '<div class="bu-g">' + P.map(function(p, i){ return '<button type="button" class="ti bu-t" data-os-a="mk" data-v="' + i + '"><i>' + p[3] + '</i><em>' + (p[1] === 'percent' ? p[2] + '%' : p[2] + ' €') + '</em><b>' + L(p[4], p[5]) + '</b></button>'; }).join('') + '</div>';
  h += '<div class="cd"><h4>' + L('Altro importo', 'مبلغ تاني') + '</h4><div class="bu-v">' + [3, 5, 8, 10, 15, 20].map(function(n){ return '<button type="button" data-os-a="amt" data-v="' + n + '">' + n + ' €</button>'; }).join('') + [10, 15, 25, 50].map(function(n){ return '<button type="button" data-os-a="pct" data-v="' + n + '">' + n + '%</button>'; }).join('') + '</div></div>';
  h += li('full', '🎨', L('Buono su misura', 'كود بتفاصيل'), L('feste, minimo, scadenza, più usi', 'مناسبات، حد أدنى، تاريخ، أكتر من مرة'));
  return [hd('🎟️ ' + L('Buono sconto', 'كود خصم'), c.name ? '<bdi>' + esc(c.name) + '</bdi>' + (c.phone ? ' · <bdi>' + esc(c.phone) + '</bdi>' : '') : L('senza nome', 'من غير اسم')), h];
 }
 var busy = false;
 async function make(v, tpl, type, value){
  if(busy) return; busy = true; var c = v.c;
  try{ var x = await bpVoucher.quick({tpl: tpl, type: type, value: value, name: c.name, phone: c.phone, order_id: c.order_id, complaint_id: c.complaint_id}); try{ navigator.vibrate && navigator.vibrate(30); }catch(e){} bpOrdSheet.replace(card(x, true)); }
  catch(e){ toast('❌ ' + (e && e.message || e), true); }
  busy = false;
 }
 function pickTap(a, x, b, v){
  if(a === 'mk'){ var p = P[Number(x)]; b.classList.add('wait'); make(v, p[0], p[1], p[2]); }
  else if(a === 'amt') make(v, 'libero', 'amount', Number(x)); else if(a === 'pct') make(v, 'libero', 'percent', Number(x));
  else if(a === 'full'){ var c = v.c; bpVoucher.open('new', {phone: c.phone || '', customer_name: c.name || '', source_order_id: c.order_id || null, complaint_id: c.complaint_id || undefined}); }
  else if(a === 'read') read(v.c.order_id); else return false;
 }

 /* ---------- الكود نفسه: QR + إرسال ---------- */
 function msg(v){ var n = String(v.customer_name || '').trim().split(/\s+/)[0]; return 'Ciao' + (n ? ' ' + n : '') + '! 🍕 ' + (v.kind === 'compensation' ? 'Ci scusiamo per l’inconveniente: ' : 'Un regalo da ' + bpBrandName() + ': ') + 'per te *' + lab(v) + '* di sconto sul prossimo ordine.\n\n🎟️ Codice: *' + v.code + '*' + (v.valid_until ? '\nValido fino al ' + v.valid_until.split('-').reverse().join('/') : '') + '\n\nDillo al telefono, oppure mostralo in cassa o al fattorino. A presto!\n' + bpBrandName(); }
 function card(x, fresh){
  return {v: 'x', x: x, html: function(v){
   var x = v.x, s = bpVoucher.state(x), ok = s === 'active', t = {used: L('GIÀ USATO', 'اتستعمل خلاص'), expired: L('SCADUTO', 'انتهى'), void: L('ANNULLATO', 'ملغي'), future: L('non ancora valido', 'لسه ما بدأش')}[s];
   return [hd('<bdi>' + esc(x.code) + '</bdi>', lab(x) + (x.customer_name ? ' · <bdi>' + esc(x.customer_name) + '</bdi>' : '')) + '<span class="pl ' + (ok ? 'ok' : 'x') + '">' + (ok ? (fresh ? '✅ ' + L('creato', 'اتعمل') : L('valido', 'ساري')) : t) + '</span>',
    '<canvas class="bu-c"></canvas><div class="tg">' + (ok ? (key(x.phone).length >= 9 ? '<a class="ti g" target="_blank" rel="noopener" href="https://wa.me/39' + esc(key(x.phone)) + '?text=' + encodeURIComponent(msg(x)) + '"><i>💬</i><b>WhatsApp</b></a>' : '') + '<button type="button" class="ti" data-os-a="sh"><i>📤</i><b>' + L('Manda il QR', 'ابعت الـQR') + '</b></button><button type="button" class="ti" data-os-a="pr"><i>🖨️</i><b>' + L('Stampa', 'اطبع') + '</b></button><button type="button" class="ti" data-os-a="use"><i>🛒</i><b>' + L('Usa ora', 'طبّقه دلوقتي') + '</b></button>' : '') + '</div>' +
    (ok ? '<p class="mu">' + L('In negozio: fagli fotografare il QR. Al telefono: basta il codice.', 'لو هو في المحل: خليه يصوّر الـQR. لو على التليفون: الكود لوحده كفاية.') + '</p>' + li('vd', '↩️', L('Annulla questo buono', 'الغي الكود ده'), '', 'w') : s === 'void' ? li('uv', '↪️', L('Riattiva', 'رجّعه شغال'), '') : '')];
  }, after: function(bx, v){ var c = bx.querySelector('.bu-c'); if(c && c.__k !== v.x.id + v.x.status){ c.__k = v.x.id + v.x.status; try{ bpVoucher.draw(c, v.x); }catch(e){} } },
  tap: function(a, z, b, v){
   if(a === 'sh') bpVoucher.share(v.x); else if(a === 'pr') bpVoucher.print(v.x); else if(a === 'use'){ bpOrdSheet.close(); bpVoucher.useCode(v.x.code); }
   else if(a === 'vd' || a === 'uv') bpVoucher.setVoid(v.x, a === 'vd').then(function(n){ v.x = n; bpOrdSheet.draw(); }, function(){ toast(L('Non salvato', 'ما اتحفظش'), true); }); else return false;
  }};
 }

 /* ---------- قراية على أوردر موجود ---------- */
 var has = null; try{ has = localStorage.getItem(K) === '1'; }catch(e){}
 function rpc(){ return has === true; }
 async function probe(){
  if(!reader() || typeof sb === 'undefined' || !sb || !navigator.onLine) return;
  try{ var r = await sb.rpc('voucher_peek', {p_code: 'BP-000000'}), ok = !r.error && !!r.data; if(!r.error || /PGRST202|42883/.test(JSON.stringify(r.error))){ if(has !== ok){ has = ok; try{ localStorage.setItem(K, ok ? '1' : '0'); }catch(e){} if(W.__bpDrRender) try{ __bpDrRender(); }catch(e){} } } }catch(e){}
 }
 var E = {PAID: ['È già pagato: lo sconto lo fa la cassa', 'الأوردر مدفوع خلاص: الخصم من الكاشير بس'], HAS_DISCOUNT: ['C’è già uno sconto: non si sommano', 'فيه خصم على الأوردر أصلًا، مش بيتجمعوا'], ORDER_CANCELLED: ['Ordine annullato', 'الأوردر ملغي'], NO_ORDER: ['Ordine non trovato', 'الأوردر مش موجود']};
 function er(e){ return E[e] ? L(E[e][0], E[e][1]) : bpVoucher.err(e); }
 function read(oid){ if(!reader()) return; bpVoucher.scan(function(code){ peek(code, Number(oid)); }); }
 async function peek(code, oid){
  var v = {v: 'x', d: null, html: function(v){
   var d = v.d; if(!d) return [hd('🎟️ <bdi>' + esc(code) + '</bdi>', '#' + oid), '<p class="mu">' + L('Controllo il buono…', 'بتأكد من الكود…') + '</p>'];
   if(d.done) return [hd('✅ ' + L('Sconto fatto', 'الخصم اتعمل'), '#' + oid), '<div class="big">' + eur(d.new_total) + '<small>' + L('da incassare adesso', 'المطلوب من الزبون دلوقتي') + '</small></div><p class="mu">' + L('Tolti', 'اتخصم') + ' ' + eur(d.amount) + ' · ' + L('registrato nel database, il codice non si può riusare.', 'واتسجّل في قاعدة البيانات، والكود ما ينفعش يتستعمل تاني.') + '</p>'];
   if(!d.ok) return [hd('❌ <bdi>' + esc(code) + '</bdi>', '#' + oid), '<div class="cd"><p class="nt">' + esc(er(d.error)) + '</p></div>' + li('again', '📷', L('Leggi un altro codice', 'اقرا كود تاني'), '')];
   return [hd('🎟️ <bdi>' + esc(d.code) + '</bdi>', '#' + oid + (d.name ? ' · <bdi>' + esc(d.name) + '</bdi>' : '')), '<div class="big"><s>' + eur(d.total) + '</s> ' + eur(d.new_total) + '<small>' + L('sconto', 'خصم') + ' ' + eur(d.amount) + '</small></div><button type="button" class="go" data-os-a="ok">✅ ' + L('Togli ', 'اخصم ') + eur(d.amount) + L(' dal conto', ' من الحساب') + '</button>'];
  }, tap: function(a, z, b){
   if(a === 'again'){ bpOrdSheet.back(); read(oid); return; } if(a !== 'ok') return false; b.disabled = true;
   Promise.resolve(sb.rpc('voucher_apply', {p_code: code, p_order: oid})).then(function(r){ if(r.error) throw r.error; v.d = Object.assign(r.data, {done: r.data.ok}); if(r.data.ok){ try{ navigator.vibrate && navigator.vibrate([40, 40, 40]); (orders || []).forEach(function(o){ if(Number(o.id) === oid) o.total = r.data.new_total; }); }catch(e){} try{ loadOrders(); }catch(e){} } bpOrdSheet.draw(); if(W.__bpDrRender) try{ __bpDrRender(); }catch(e){} })
    .catch(function(){ b.disabled = false; toast(L('Rete assente: non è stato scalato niente, riprova', 'مفيش نت: ما اتخصمش حاجة، جرّب تاني'), true); });
  }};
  bpOrdSheet.push(v);
  try{ var r = await sb.rpc('voucher_peek', {p_code: code, p_order: oid}); if(r.error) throw r.error; v.d = r.data; }catch(e){ v.d = {ok: false, error: L('Rete assente', 'مفيش نت')}; }
  bpOrdSheet.draw();
 }
 document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-bu-o]'); if(!b) return; e.preventDefault(); e.stopPropagation(); read(b.getAttribute('data-bu-o')); }, true);
 W.bpBuono = {open: open, show: function(x){ if(x) bpOrdSheet.push(card(x)); }, read: read, peek: peek, can: rpc,
  btn: function(o){ return rpc() && reader() ? '<button type="button" data-bu-o="' + esc(o.id) + '" style="grid-column:1/-1">🎟️ ' + L('Leggi buono sconto', 'اقرا كود خصم') + '</button>' : ''; }};
 if(W.bpOnShowApp) bpOnShowApp(function(){ probe(); }, 3500); setInterval(function(){ if(!document.hidden && !has) probe(); }, 300000);
})();
