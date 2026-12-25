/* ===== b38.469 · معايدة في كل رسايل الزباين + رسالة الأوردر بالأسعار =====
   نقطة واحدة: أي لينك واتساب لرقم زبون أو SMS بيعدّي على url() وبيتزوّد سطر المناسبة الشغالة النهارده.
   ما بيتزوّدش على: رسايل من غير رقم (موردين وتقارير)، رسايل الاعتذار والشكاوى، ورسالة فيها المعايدة أصلاً.
   الإعداد مشترك لكل الأجهزة: auto_settings.aug (يعدّله المدير، والكل بيقراه). */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpAug) return;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function name(){ try{ return bpBrandName(); }catch(e){ return ''; } }
 function P(n){ return ('0' + n).slice(-2); }
 function md(d){ return P(d.getMonth() + 1) + '-' + P(d.getDate()); }
 function plus(d, n){ return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
 function easter(y){ var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return new Date(y, Math.floor(n / 31) - 1, n % 31 + 1); }
 var OCC = [ /* المفتاح، الأيقونة، الاسم، النص، من، إلى، شغّال من الأول */
  {k: 'natale', i: '🎄', it: 'Natale', ar: 'الناتال', t: '🎄 Buon Natale da {nome}!', a: '12-08', b: '12-26', on: 1, img: 'natale'},
  {k: 'anno', i: '🎆', it: 'Capodanno', ar: 'رأس السنة', t: '🎆 Felice anno nuovo da {nome}!', a: '12-27', b: '01-06', on: 1, img: 'anno'},
  {k: 'pasqua', i: '🐣', it: 'Pasqua', ar: 'الباسكوا', t: '🐣 Buona Pasqua da {nome}!', f: function(y){ var e = easter(y); return [plus(e, -3), plus(e, 1)]; }, on: 1},
  {k: 'ferr', i: '☀️', it: 'Ferragosto', ar: 'فيراجوستو', t: '☀️ Buon Ferragosto da {nome}!', a: '08-13', b: '08-15', on: 1},
  {k: 'vale', i: '❤️', it: 'San Valentino', ar: 'عيد الحب', t: '❤️ Buon San Valentino da {nome}!', a: '02-13', b: '02-14'},
  {k: 'donna', i: '🌼', it: 'Festa della donna', ar: 'عيد المرأة', t: '🌼 Buona festa della donna da {nome}!', a: '03-08', b: '03-08'},
  {k: 'papa', i: '👔', it: 'Festa del papà', ar: 'عيد الأب', t: '👔 Buona festa del papà da {nome}!', a: '03-19', b: '03-19'},
  {k: 'mamma', i: '💐', it: 'Festa della mamma', ar: 'عيد الأم', t: '💐 Buona festa della mamma da {nome}!', f: function(y){ var d = new Date(y, 4, 1); d.setDate(1 + (7 - d.getDay()) % 7 + 7); return [d, d]; }}];
 function cfg(){ var c = null; try{ c = __bpAuto.kv().aug; }catch(e){} if(!c) try{ c = JSON.parse(localStorage.getItem('bp_aug') || 'null'); }catch(e){} return Object.assign({on: true, st: {}, tx: {}, cus: []}, c || {}); }
 function range(o, d){ if(o.f){ var r = o.f(d.getFullYear()); return [md(r[0]), md(r[1])]; } return [o.a, o.b]; }
 function inside(o, d){ var r = range(o, d), x = md(d); return r[0] <= r[1] ? x >= r[0] && x <= r[1] : x >= r[0] || x <= r[1]; }
 function isOn(o, c){ return c.st[o.k] == null ? !!o.on : !!c.st[o.k]; }
 function text(o, c){ return String(c.tx[o.k] || o.t || '').replace(/\{nome\}/g, name()).trim(); }
 function now(d){ var c = cfg(); if(!c.on) return null; d = d || new Date(Date.now() - 3 * 36e5); /* بعد نص الليل بشوية لسه نفس الليلة */ return c.cus.filter(function(o){ return o.t && inside(o, d) && isOn(Object.assign({on: 1}, o), c); }).concat(OCC.filter(function(o){ return isOn(o, c) && inside(o, d); }))[0] || null; }
 function line(){ var o = now(); return o ? text(o, cfg()) : ''; }
 var SAD = /dispiace|scusiamo|ci scusi|mi scuso|reclamo|rimediare|inconveniente|ritardo|annullat/i;
 function bare(s){ return s.replace(/[^\wàèéìòù ]+/gi, '').trim(); }
 function add(t, sms){ var l = line(), b = bare(l); if(!l || !t || SAD.test(t) || (b && bare(t).indexOf(b) >= 0)) return t; return sms ? t.replace(/\s+$/, '') + ' ' + b + '!' : t.replace(/\s+$/, '') + '\n\n' + l; }
 function url(u){ if(String(u).indexOf('text=%F0%9F%9B%B5%20*GIRO') > 0) return u; /* b38.530: رسالة للسواق مش لزبون */
  try{ var s = String(u || ''), m = /^(https?:\/\/(?:wa\.me|api\.whatsapp\.com)\/\+?\d{6,}[^?]*\?(?:[^#]*&)?text=)([^&#]*)(.*)$/i.exec(s); if(m) return m[1] + encodeURIComponent(add(decodeURIComponent(m[2].replace(/\+/g, ' ')))) + m[3];
   m = /^(sms:\+?\d{6,}[^?&]*[?&]body=)([^&]*)(.*)$/i.exec(s); if(m) return m[1] + encodeURIComponent(add(decodeURIComponent(m[2]), true)) + m[3]; }catch(e){ console.warn('[auguri]', e); }
  return u;
 }
 var op = W.open; W.open = function(u){ if(typeof u === 'string' && /^(https?:\/\/(wa\.me|api\.whatsapp)|sms:)/i.test(u)) arguments[0] = url(u); return op.apply(W, arguments); };
 D.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('a[href]'); if(!a) return; var h = a.getAttribute('href'); if(/^(https?:\/\/(wa\.me|api\.whatsapp)|sms:)/i.test(h)){ var n = url(h); if(n !== h) a.setAttribute('href', n); } }, true);

 /* ---------- رسالة الأوردر: الأصناف بأسعارها + الإجمالي + الميعاد + التتبع ---------- */
 function eur(n){ return (Number(n) || 0).toFixed(2).replace('.', ',') + ' €'; }
 function order(o, items, link){
  var n = String(o.customer_name || '').trim().split(' ')[0], M = ['Ciao' + (n && n !== 'Cliente' ? ' ' + n : '') + '! 🍕', (/In consegna/i.test(o.status || '') ? 'È in arrivo il tuo ordine *#' : /Nuovo/i.test(o.status || 'Nuovo') ? 'Abbiamo ricevuto il tuo ordine *#' : 'Ecco il tuo ordine *#') + o.id + '* da *' + name() + '*:'], R = [], sp = {food: items || [], deliv: 0, extra: [], disc: []}; try{ sp = bpSvcSplit(items); }catch(e){}
  sp.food.forEach(function(i){ var f = null; try{ f = bpDirectPrint.itemInfo(i); }catch(e){} var q = Number(i.quantity || 1), t = f ? f.head : i.product_name, s = [];
   if(f){ if(f.solo) s.push('solo carne'); f.rem.forEach(function(x){ s.push('senza ' + x.toLowerCase()); }); f.add.forEach(function(x){ s.push('+ ' + x.toLowerCase()); }); (f.notes || []).concat(f.other || []).forEach(function(x){ s.push(String(x).toLowerCase()); }); if(f.drink) s.push(f.drink); if(f.gusti) f.gusti.parts.forEach(function(g){ if(g.mods && g.mods.length) s.push(g.name + ': ' + g.mods.join(', ').toLowerCase()); }); }
   R.push('• ' + q + '× ' + t + ' — *' + eur(i.line_total) + '*' + (s.length ? '\n   _' + s.join(', ') + '_' : '')); });
  if(R.length) M.push('', R.join('\n')); var X = [];
  if(sp.deliv) X.push('🛵 Consegna — ' + eur(sp.deliv)); sp.extra.forEach(function(x){ X.push('➕ ' + (x.why || 'Supplemento') + ' — ' + eur(x.v)); }); sp.disc.forEach(function(x){ X.push('🎁 ' + (x.why || 'Sconto') + ' — −' + eur(x.v)); });
  X.push('💶 *Totale: ' + eur(o.total) + '*'); var p = {}; try{ p = splitTimeAndNotes(o.notes); }catch(e){} if(p.paid) X.push('✅ *Già pagato*');
  var c = /consegna|domicilio/i.test(o.order_type || ''); X.push('⏰ ' + (c ? 'Consegna' : 'Ritiro') + ': *' + (p.time || 'prima possibile') + '*'); if(c && o.address) X.push('📍 ' + o.address); M.push('', X.join('\n'));
  if(link) M.push('', '👉 Segui l’ordine in tempo reale:', link, 'Apri il link e tocca «Sono qui»' + (c ? ': così troviamo la tua porta esatta.' : ' quando arrivi.'));
  M.push('', 'Controlla che sia tutto giusto: se manca qualcosa rispondi subito qui. Grazie!'); return M.join('\n');
 }
 async function sendOrder(o){
  if(!o) return; var F = ['id', 'customer_name', 'phone', 'total', 'notes', 'order_type', 'address', 'track_token', 'status'], w = null, it = []; 
  try{ if(F.some(function(k){ return o[k] === undefined; }) || !o.track_token){ var r = await sb.from('orders').select(F.join(',')).eq('id', o.id).maybeSingle(); if(r.data) o = Object.assign({}, o, r.data); } it = (typeof itemsByOrder !== 'undefined' && itemsByOrder.get(o.id)) || []; if(!it.length){ var q = await sb.from('order_items').select('*').eq('order_id', o.id); it = q.data || []; } }catch(e){ console.warn('[auguri]', e); }
  var u = ''; try{ u = trackingUrl(o); if(u && isPrivateUrl(u)) u = ''; }catch(e){} if(!o.phone) return; W.open('https://wa.me/' + waPhone(o.phone) + '?text=' + encodeURIComponent(order(o, it, u)), '_blank');
 }
 /* بعد أي أوردر جديد فيه رقم: زرار أخضر 25 ثانية */
 function offer(o){
  try{ if(localStorage.getItem('bp_cd_trk') === '0') return; }catch(e){} var x = D.getElementById('bpCdTrk'); if(x) x.remove(); x = D.createElement('button'); x.id = 'bpCdTrk'; x.type = 'button'; x.className = 'no-print'; x.setAttribute('data-noar', '1'); x.dir = L('ltr', 'rtl');
  x.innerHTML = '📲 ' + L('Manda l’ordine al cliente', 'ابعت الأوردر للزبون') + '<small>' + L('prezzi, totale e link', 'بالأسعار ولينك التتبع') + (now() ? ' · ' + now().i : '') + '</small>'; x.onclick = function(){ x.remove(); sendOrder(o); }; D.body.appendChild(x); setTimeout(function(){ x.remove(); }, 25000);
 }
 if(typeof bpAddSaveLayer === 'function') bpAddSaveLayer(97, async function(next){
  var ph = '', ed = null, b = W.__lastSavedOrderId, ty = ''; try{ ph = String(D.getElementById('phone').value || '').replace(/\D+/g, ''); ed = editingOrderId; ty = D.getElementById('type').value; }catch(e){}
  var r = await next(); try{ var id = W.__lastSavedOrderId; if(!ed && id && id !== b && ph.length >= 9 && !/tavolo/i.test(ty) && !(W.bpIsQuiet && bpIsQuiet()) && (W.BP_ROLE === 'manager' || W.BP_ROLE === 'cashier')) offer({id: id}); }catch(e){ console.warn('[auguri]', e); } return r;
 });

 /* ---------- الإعداد ---------- */
 async function save(c){ try{ localStorage.setItem('bp_aug', JSON.stringify(c)); }catch(e){} var ok = false; try{ ok = await __bpAuto.kvSet('aug', function(){ return c; }); }catch(e){} try{ bpFlash(ok ? '✅ ' + L('Salvato per tutti', 'اتحفظ لكل الأجهزة') : '⚠️ ' + L('Salvato solo qui', 'اتحفظ على الجهاز ده بس'), !ok); }catch(e){} bpOrdSheet.draw(); }
 function dt(x){ return x.split('-').reverse().join('/'); }
 async function share(img){ var u = 'config/brand/auguri/' + img + '-foto.jpg', t = line(); try{ var b = await (await fetch(u)).blob(), f = new File([b], 'auguri.jpg', {type: 'image/jpeg'}); if(navigator.canShare && navigator.canShare({files: [f]})) return await navigator.share({files: [f], text: t}); }catch(e){ if(e && e.name === 'AbortError') return; } op.call(W, u, '_blank'); }
 function open(){
  var mgr = W.BP_ROLE === 'manager', ed = null;
  bpOrdSheet.push({v: 'x', html: function(){
    var c = cfg(), o = now(), d = new Date(), l = OCC.map(function(x){ return Object.assign({r: range(x, d)}, x); }).concat(c.cus.map(function(x){ return Object.assign({r: [x.a, x.b], i: '🎉', it: x.n, ar: x.n, cu: 1, on: 1}, x); }));
    return ['<div class="ti0"><b>🎄 ' + L('Auguri nei messaggi', 'المعايدة في الرسايل') + '</b><small>' + L('su tutti i messaggi ai clienti', 'في كل رسايل الزباين') + '</small></div>',
     (o && o.img ? '<img class="au-im" alt="" src="config/brand/auguri/' + o.img + '.jpg">' : '') + '<div class="au-now' + (o ? ' y' : '') + '">' + (o ? '<small>' + L('Adesso si aggiunge', 'بيتزوّد دلوقتي') + '</small><b><bdi>' + E(text(o, c)) + '</bdi></b>' : '<b>' + (c.on ? L('Oggi nessuna festa attiva', 'مفيش مناسبة شغالة النهارده') : L('Spento', 'مقفول')) + '</b>') + '</div>' +
     (o && o.img ? '<button type="button" class="go" data-os-a="aug_sh" data-v="' + o.img + '">🖼️ ' + L('Manda la cartolina', 'ابعت كارت المعايدة') + '</button>' : '') +
     (mgr ? '<button type="button" class="au-o" data-os-a="aug_all"><span><b>' + L('Aggiungi gli auguri', 'زوّد المعايدة') + '</b></span><u class="' + (c.on ? 'on' : '') + '"></u></button>' + (c.on ? l.map(function(x){ return '<div class="au-w"><button type="button" class="au-o" data-os-a="aug_ed" data-v="' + x.k + '"><i>' + x.i + '</i><span><b>' + E(L(x.it, x.ar)) + '</b><small>' + dt(x.r[0]) + (x.r[0] === x.r[1] ? '' : ' ← ' + dt(x.r[1])) + '</small></span></button><button type="button" class="au-t2" data-os-a="aug_on" data-v="' + x.k + '" aria-label="' + E(L(x.it, x.ar)) + '"><u class="' + (isOn(x, c) ? 'on' : '') + '"></u></button></div>' + (ed === x.k ? '<div class="au-e"><textarea data-x="t" rows="2" maxlength="160">' + E(c.tx[x.k] || x.t) + '</textarea><div><button type="button" class="go" data-os-a="aug_tx" data-v="' + x.k + '">💾 ' + L('Salva il testo', 'احفظ الكلام') + '</button>' + (x.cu ? '<button type="button" class="au-d" data-os-a="aug_del" data-v="' + x.k + '">🗑</button>' : '') + '</div></div>' : ''); }).join('') +
      (ed === 'new' ? '<div class="au-e"><input data-x="n" maxlength="30" placeholder="' + L('Nome della festa', 'اسم المناسبة') + '"><textarea data-x="t" rows="2" maxlength="160" placeholder="🎉 …"></textarea><div class="au-dd"><label>' + L('Dal', 'من') + '<input type="date" data-x="a"></label><label>' + L('Al', 'لحد') + '<input type="date" data-x="b"></label></div><button type="button" class="go" data-os-a="aug_add">＋ ' + L('Aggiungi', 'زوّد') + '</button></div>' : '<button type="button" class="au-n" data-os-a="aug_new">＋ ' + L('Altra occasione', 'مناسبة تانية') + '</button>') : '') : '<p class="mu">' + L('Lo cambia il Responsabile.', 'المدير بس اللي يغيّرها.') + '</p>')];
   }, tap: function(a, v, b){ if(a.indexOf('aug_') !== 0) return false; var c = JSON.parse(JSON.stringify(cfg())), box = b.closest('.au-e'), g = function(x){ var e = box && box.querySelector('[data-x=' + x + ']'); return e ? e.value.trim() : ''; }, x = OCC.concat(c.cus).filter(function(z){ return z.k === v; })[0];
    if(a === 'aug_sh') return void share(v); if(a === 'aug_all'){ c.on = !c.on; return void save(c); } if(a === 'aug_ed'){ ed = ed === v ? null : v; return void bpOrdSheet.draw(); } if(a === 'aug_new'){ ed = 'new'; return void bpOrdSheet.draw(); }
    if(a === 'aug_on'){ c.st[v] = isOn(Object.assign({on: c.cus.indexOf(x) >= 0 ? 1 : 0}, x), c) ? 0 : 1; return void save(c); }
    if(a === 'aug_tx'){ if(g('t')) c.tx[v] = g('t'); else delete c.tx[v]; ed = null; return void save(c); }
    if(a === 'aug_del'){ if(!confirm(L('Eliminare questa occasione?', 'تمسح المناسبة دي؟'))) return; c.cus = c.cus.filter(function(z){ return z.k !== v; }); ed = null; return void save(c); }
    if(a === 'aug_add'){ if(!g('n') || !g('t') || !g('a')){ try{ bpFlash(L('Servono nome, testo e data', 'لازم الاسم والكلام والتاريخ'), true); }catch(e){} return; } c.cus.push({k: 'c' + Date.now().toString(36), n: g('n'), t: g('t'), a: g('a').slice(5), b: (g('b') || g('a')).slice(5)}); ed = null; save(c); } }});
 }
 W.bpAug = {url: url, line: line, now: now, open: open, order: order, offer: offer, sendOrder: sendOrder, share: share, _in: function(d){ var o = now(new Date(d)); return o && o.k; }};
})();
