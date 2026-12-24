/* ===== b38.494 · «مكالمات مستنية قرارك» الجديدة =====
   البيانات والتنبيه من 346 (__bpCt)، وكل زرار بيفتح شاشة موجودة: أوردر جديد (280)، تكرار آخر أوردر، واتساب (291)، منيو الواتساب (441)، ملف الزبون (410)، شكوى، حسابه (174)، مسودة التسجيل (347)، حجز طاولة.
   سبب «كان بيسأل بس» بيتحفظ مع القرار (kv.inqr) وبيبان في سجل المكالمات. الرجوع: localStorage.bp_ct_ui='0' */
(function(){
 'use strict';
 var W = window, D = document; if(W.bpChiamate) return; try{ if(localStorage.getItem('bp_ct_ui') === '0') return; }catch(e){}
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function key(p){ try{ return __bpClCore.key(p); }catch(e){ return String(p || '').replace(/\D+/g, '').slice(-10); } }
 function eur(n){ return bpOrdSheet.h.eur(n); }
 function hm(t){ return new Date(t).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}); }
 function ago(t){ var m = Math.max(0, Math.floor((Date.now() - t) / 6e4)); return m < 1 ? L('adesso', 'دلوقتي') : m < 60 ? L(m + ' min fa', 'من ' + m + ' دقيقة') : L(Math.floor(m / 60) + ' h ' + (m % 60) + ' min fa', 'من ' + Math.floor(m / 60) + ' س و' + (m % 60) + ' د'); }
 var RS = [['prezzo', '💶', 'Prezzi', 'السعر'], ['orari', '🕒', 'Orari', 'المواعيد'], ['zona', '📍', 'Zona o strada', 'التوصيل فين'], ['stato', '🛵', 'Il suo ordine', 'أوردره فين'], ['tavolo', '🍽️', 'Tavolo', 'حجز طاولة'], ['reclamo', '⚠️', 'Reclamo', 'شكوى'], ['forn', '📦', 'Fornitore', 'مورد'], ['sbaglio', '✖️', 'Numero sbagliato', 'رقم غلط']];
 var S = {o: '', m: ''}, C = {}, V = null, tm = 0;
 function data(){ return __bpCt.data(); }
 /* آخر أوردر للرقم: من الذاكرة أو من القاعدة (لو الأيام اللي فاتت مسموحة للحساب) */
 function last(k, ph){
  var c = C[k]; if(c) return c; c = C[k] = {w: 1}; var o = null; try{ o = (orders || []).filter(function(x){ return key(x.phone) === k && !/annull/i.test(x.status || ''); })[0]; }catch(e){}
  (async function(){
   try{
    if(!o && !(W.bpPastHidden && bpPastHidden())){ var r = await sb.from('orders').select('id,created_at,customer_name,phone,address,order_type,total,status,notes').ilike('phone', '%' + k.split('').join('%') + '%').neq('status', 'Annullato').order('created_at', {ascending: false}).limit(1); o = r.data && r.data[0]; }
    if(o){ var it = null; try{ it = itemsByOrder.get(o.id); }catch(e){} if(!it || !it.length){ var q = await sb.from('order_items').select('*').eq('order_id', o.id); it = q.data || []; } c.o = o; c.it = it.filter(function(i){ try{ return !bpIsSvc(i.product_name); }catch(e){ return true; } }); }
   }catch(e){} c.w = 0; draw();
  })(); return c;
 }
 function cust(k){ var b = null; try{ customerDirectory.forEach(function(c){ if(key(c.phone) === k && (!b || (c.ordersCount || 0) > (b.ordersCount || 0))) b = c; }); }catch(e){} return b; }
 function draft(k){ try{ return __bpCdApi.open().filter(function(r){ return key(r.phone) === k; })[0]; }catch(e){ return null; } }
 function said(k){ try{ var r = __bpCdApi.non().filter(function(r){ return key(r.phone) === k; })[0]; return r && String((r.draft || {}).transcript || '').trim(); }catch(e){ return ''; } }
 function ti(a, i, t){ return '<button type="button" class="ti" data-os-a="' + a + '"><i>' + i + '</i><b>' + t + '</b></button>'; }
 function card(x){
  var op = S.o === x.id, c = cust(x.k), l = op ? last(x.k, x.ph) : C[x.k] || {}, db = W.bpDebito && bpDebito(x.ph), n = x.name || c && c.name || '', z = __bpCt.snoozed()[x.id], b = '', ty = x.type === 'missed' ? ['🔴', L('Persa', 'فايتة'), 'r'] : x.type === 'again' ? ['↩', L('Ha già l’ordine #', 'عنده أوردر #') + x.order, 'g'] : ['⏳', L('Senza ordine', 'من غير أوردر'), 'w'];
  b = '<button type="button" class="cq-h" data-os-a="cq-o" data-v="' + E(x.id) + '" aria-expanded="' + op + '"><i class="' + ty[2] + '">' + ty[0] + '</i><span><b>' + bd(n || x.ph) + '</b><small>' + ty[1] + ' · <bdi>' + hm(x.t) + '</bdi> · ' + ago(x.t) + '</small></span><u>' + (op ? '▴' : '▾') + '</u></button>'; if(!op) return '<section class="cq">' + b + '</section>';
  var f = []; if(n) f.push('<em>' + bd(x.ph) + '</em>'); f.push('<em>' + (c && c.ordersCount ? '👤 ' + c.ordersCount + ' ' + L('ordini', 'أوردر') : l.o ? '👤 ' + L('già cliente', 'زبون قديم') : l.w ? '…' : '🆕 ' + L('numero nuovo', 'رقم جديد')) + '</em>'); var ad = c && c.address || l.o && l.o.address; if(ad) f.push('<em>📍 ' + bd(String(ad).replace(/,?\s*\b\d{5}\b.*$/, '')) + '</em>');
  if(z && z > Date.now()) f.push('<em class="y">🕒 ' + L('ti ricordo tra ', 'هفكرك بعد ') + Math.ceil((z - Date.now()) / 6e4) + ' ' + L('min', 'دقيقة') + '</em>'); b += '<div class="cq-f">' + f.join('') + '</div>';
  if(db) b += '<button type="button" class="li w" data-os-a="cq-db"><i>🕓</i><span><b>' + L('Deve ancora ', 'عليه ') + bd(eur(db.tot)) + '</b></span><u>›</u></button>';
  var dr = draft(x.k), sd = dr ? '' : said(x.k); if(dr) b += '<button type="button" class="li on" data-os-a="cq-dr"><i>🎙️</i><span><b>' + L('La telefonata è già un ordine', 'المكالمة اتحوّلت لأوردر جاهز') + '</b><small>' + L('controlla e metti nel carrello', 'راجعه وحطّه في السلة') + '</small></span><u>›</u></button>'; else if(sd) b += '<div class="cd cq-s"><b>🎧 ' + L('Cosa si è detto', 'اتقال إيه') + '</b><p dir="auto">' + E(sd.slice(0, 170)) + (sd.length > 170 ? '…' : '') + '</p></div>';
  b += '<button type="button" class="go" data-os-a="' + (x.type === 'missed' ? 'cq-tel' : 'cq-new') + '">' + (x.type === 'missed' ? '📞 ' + L('Richiamalo', 'كلّمه دلوقتي') : '🛒 ' + L('Fai l’ordine', 'اعمل الأوردر')) + '</button>';
  if(l.o && l.it && l.it.length) b += '<button type="button" class="li" data-os-a="cq-re"><i>🔁</i><span><b>' + L('Come l’ultima volta', 'زي آخر مرة') + ' · ' + bd(eur(l.o.total)) + '</b><small>' + bd(l.it.map(function(i){ return i.quantity + '× ' + String(i.product_name).replace(/^Pizza metà metà:\s*/, ''); }).join(', ')) + '</small></span><u>›</u></button>';
  b += '<div class="tg c4">' + (x.type === 'missed' ? ti('cq-new', '🛒', L('Ordine', 'أوردر')) : ti('cq-tel', '📞', L('Chiama', 'اتصل'))) + ti('cq-wa', '💬', L('Scrivi', 'واتساب')) + (W.bpWaOrder && bpWaOrder.link() ? ti('cq-mn', '📖', L('Menu', 'المنيو')) : ti('cq-rc', '⚠️', L('Reclamo', 'شكوى'))) + ti('cq-cu', '👤', L('Cliente', 'الزبون')) + '</div>';
  function seg(k, i, t){ return '<button type="button" class="cq-m' + (S.m === k ? ' on' : '') + '" data-os-a="cq-m" data-v="' + k + '" aria-expanded="' + (S.m === k) + '">' + i + ' ' + t + '</button>'; }
  b += '<div class="cq-2">' + seg('q', '✓', L('Solo una domanda', 'كان بيسأل بس')) + seg('z', '🕒', L('Ricordamelo', 'فكّرني بعدين')) + '</div>';
  if(S.m === 'q') b += '<div class="cq-c"><p>' + L('Cosa voleva? Un tocco e la chiamata è chiusa.', 'كان عايز إيه؟ دوسة واحدة والمكالمة تتقفل.') + '</p>' + RS.map(function(r){ return '<button type="button" data-os-a="cq-q" data-v="' + r[0] + '">' + r[1] + ' ' + L(r[2], r[3]) + '</button>'; }).join('') + '<button type="button" data-os-a="cq-q" data-v="">' + L('Altro', 'حاجة تانية') + '</button></div>';
  if(S.m === 'z') b += '<div class="cq-c">' + [[5, '5′'], [10, '10′'], [30, '30′'], [60, L('1 ora', 'ساعة')]].map(function(q){ return '<button type="button" data-os-a="cq-z" data-v="' + q[0] + '">' + q[1] + '</button>'; }).join('') + '</div>';
  return '<section class="cq op">' + b + '</section>';
 }
 function html(){
  var d = data(), a = d.open.concat(d.soft); if(S.o !== 'none' && !a.some(function(x){ return x.id === S.o; })){ S.o = a[0] ? a[0].id : ''; S.m = ''; }
  return ['<div class="ti0"><b>📞 ' + L('Chiamate da decidere', 'مكالمات مستنية قرارك') + '</b><small>' + (d.open.length ? d.open.length + ' ' + L('senza ordine', 'من غير أوردر') : L('tutto a posto', 'كله تمام')) + '</small></div>',
   (d.open.map(card).join('') || '<p class="mu cq-0">👍 ' + L('Nessuna chiamata da seguire', 'مفيش مكالمة مستنياك') + '</p>') + (d.soft.length ? '<h4 class="hh4">' + L('Hanno richiamato dopo l’ordine', 'اتصلوا تاني بعد الأوردر') + '</h4>' + d.soft.map(card).join('') : '') +
   '<div class="tg c4 cq-e">' + ti('cq-log', '📋', L('Tutte', 'السجل')) + ti('cq-av', '🔔', L('Avvisi', 'التنبيه')) + ti('cq-vb', localStorage.getItem('bp_ct_vib') === '0' ? '📴' : '📳', L('Vibra', 'الاهتزاز')) + ti('cq-pk', '📌', L('Di lato', 'ركّن')) + '</div>'];
 }
 function top(){ return V && W.bpOrdSheet && bpOrdSheet.top && bpOrdSheet.top() === V; }
 function draw(){ if(!top()) return; var b = D.querySelector('#bpOs .bd'), y = b ? b.scrollTop : 0; bpOrdSheet.draw(); b = D.querySelector('#bpOs .bd'); if(b) b.scrollTop = y; }
 function go(f){ bpOrdSheet.close(); setTimeout(function(){ try{ f(); }catch(e){ console.warn('[chiamate]', e); } }, 40); }
 async function ask(x, r){
  var ok = false; try{ ok = await __bpClCore.inq(x.ph); }catch(e){} if(!ok){ alert(L('Non salvato: controlla la connessione.', 'ما اتحفظش: بص على النت.')); return; }
  if(r) try{ __bpAuto.kvSet('inqr', function(o){ o = o || {}; var cut = Date.now() - 31 * 864e5; Object.keys(o).forEach(function(k){ if(!o[k] || o[k].t < cut) delete o[k]; }); o[x.k] = {r: r, t: Date.now()}; return o; }); }catch(e){}
  S.m = ''; __bpCt.refresh(); try{ __bpClCore.refresh(); }catch(e){} try{ navigator.vibrate && navigator.vibrate([10, 40, 14]); }catch(e){}
  if(r === 'reclamo' && W.bpCc) return go(function(){ bpCc.open({phone: x.ph, order: (C[x.k] || {}).o || null}); }); if(r === 'tavolo'){ var t = D.getElementById('resOpenBtn'); if(t) return go(function(){ t.click(); }); } if(r === 'stato' && x.order) return bpOrdSheet.open(x.order); if(!data().open.length && !data().soft.length) bpOrdSheet.close(); else draw();
 }
 function open(){
  if(!W.bpOrdSheet) return false; S.o = ''; S.m = '';
  V = {v: 'x', html: html, tap: function(a, v){
   if(String(a).slice(0, 3) !== 'cq-') return false; var d = data(), x = d.open.concat(d.soft).filter(function(q){ return q.id === S.o; })[0];
   if(a === 'cq-o'){ S.o = S.o === v ? 'none' : v; S.m = ''; return draw(); }
   if(a === 'cq-log') return go(function(){ switchTab('calls'); }); if(a === 'cq-av') return go(function(){ W.bpAv && bpAv.conf(); }); if(a === 'cq-pk'){ __bpPark.set('ct', true); bpOrdSheet.close(); return __bpCt.refresh(); }
   if(a === 'cq-vb'){ try{ localStorage.setItem('bp_ct_vib', localStorage.getItem('bp_ct_vib') === '0' ? '1' : '0'); }catch(e){} return draw(); } if(!x) return;
   if(a === 'cq-m'){ S.m = S.m === v ? '' : v; return draw(); } if(a === 'cq-z'){ __bpCt.snooze(x.id, Number(v)); S.m = ''; try{ bpFlash('🕒 ' + L('Te lo ricordo tra ' + v + ' min', 'هفكرك بعد ' + v + ' دقيقة')); }catch(e){} return draw(); } if(a === 'cq-q') return ask(x, v);
   if(a === 'cq-tel'){ __bpCt.snooze(x.id, 5); location.href = 'tel:' + x.ph; return draw(); }
   if(a === 'cq-wa') return bpWaCompose({phone: x.ph, name: x.name}); if(a === 'cq-mn') return bpWaOrder.send(x.ph, x.name); if(a === 'cq-cu') return bpOrdSheet.customer(x.ph, x.name || ''); if(a === 'cq-rc') return go(function(){ bpCc.open({phone: x.ph}); }); if(a === 'cq-db') return bpDebitoOpen(bpDebito(x.ph).k);
   if(a === 'cq-dr') return go(function(){ __bpCdApi.sheet(); }); if(a === 'cq-new'){ __bpCt.snooze(x.id, 2); return go(function(){ __bpClCore.newOrder(x.ph); }); }
   if(a === 'cq-re'){ var l = C[x.k]; __bpCt.snooze(x.id, 2); return go(function(){ switchTab('new'); var f = D.getElementById('phone'); if((cart && cart.size || f && f.value.trim() && key(f.value) !== x.k) && W.bpPar && bpPar.free) bpPar.free(); if(cart && cart.size) return alert(L('C’è già un ordine aperto: chiudilo e riprova.', 'فيه أوردر مفتوح: خلّصه وجرّب تاني.')); repeatOrderIntoCart(Object.assign({}, l.o, {phone: x.ph, customer_name: x.name || l.o.customer_name}), l.it, true); }); }
  }};
  bpOrdSheet.push(V); return true;
 }
 W.bpChiamate = {open: open, draw: draw, reason: function(k){ var r = null; try{ r = (__bpAuto.kv().inqr || {})[k]; }catch(e){} var q = r && RS.filter(function(x){ return x[0] === r.r; })[0]; return q ? {t: r.t, x: q[1] + ' ' + L(q[2], q[3])} : null; }};
 setInterval(function(){ if(top() && !D.hidden && !S.m) draw(); }, 20000);
})();
