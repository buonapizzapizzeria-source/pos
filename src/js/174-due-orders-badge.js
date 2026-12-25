/* ===== الحسابات اللي ما اتدفعتش (b38.489) =====
   كارت لكل زبون، الأقدم الأول. دوسة = شاشة الحساب: علّم الأوردرات، كاش أو بطاقة، تذكير واتساب، ورجوع لو غلطت.
   المبلغ من bpNet (البونات بتتشال). كاش أوردر من يوم قديم بيتسجّل «دخل» في درج النهارده (bpCassaSpesa، المرجع due:<رقم الأوردر>) عشان العدّ يظبط. */
(function(){
 'use strict';
 var W = window, D = document, TAB = 'creditTab', DATA = [], loading = false, ready = false, err = false, q = '', F = 'all', SORT = 'old', busy = false;
 function $(i){ return D.getElementById(i); }
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function n2(n){ return (Number(n) || 0).toFixed(2).replace('.', ',') + ' €'; }
 function eur(n){ return '<bdi>' + n2(n) + '</bdi>'; }
 function isMgr(){ return W.BP_ROLE === 'manager' || (typeof BP_ROLE !== 'undefined' && BP_ROLE === 'manager'); }
 function staff(){ try{ return BP_ROLE === 'manager' || BP_ROLE === 'cashier'; }catch(e){ return false; } }
 function flash(t, bad){ try{ bpFlash(t, bad); }catch(e){} }
 function key(p){ try{ return normalizePhoneKey(p); }catch(e){ return String(p || '').replace(/\D+/g, ''); } }
 function net(o){ return W.bpNet ? bpNet(o) : Number(o.total || 0); }
 function sum(l){ return Math.round(l.reduce(function(s, o){ return s + net(o); }, 0) * 100) / 100; }
 function st(o){ try{ return normStatus(o.status); }catch(e){ return String(o.status || ''); } }
 function live(o){ return st(o) !== 'Completato'; }
 function eff(o){ try{ return new Date(bpEffTs(o)); }catch(e){ return new Date(o.created_at); } }
 function set(e, h){ if(e && e.__h !== h){ e.__h = h; e.innerHTML = h; } }
 function days(ts){ var a = new Date(ts), b = new Date(); a.setHours(12, 0, 0, 0); b.setHours(12, 0, 0, 0); return Math.max(0, Math.round((b - a) / 864e5)); }
 function dtxt(d){ return d === 0 ? L('oggi', 'النهارده') : d === 1 ? L('ieri', 'امبارح') : d === 2 ? L('2 giorni', 'يومين') : L(d + ' giorni', d <= 10 ? d + ' أيام' : d + ' يوم'); }
 function nOrd(n){ return n === 1 ? L('1 ordine', 'أوردر واحد') : L(n + ' ordini', n === 2 ? 'أوردرين' : n <= 10 ? n + ' أوردرات' : n + ' أوردر'); }
 function fdate(o){ return eff(o).toLocaleDateString(L('it-IT', 'ar-EG-u-nu-latn'), {weekday: 'short', day: 'numeric', month: 'short'}); }

 async function fetchDue(){
  if(typeof sb === 'undefined' || !sb) throw new Error('offline');
  var r = await sb.from('orders').select('id,created_at,scheduled_at,is_scheduled,customer_name,phone,order_type,total,status,payment_method,notes')
    .eq('payment_method', 'Da pagare').order('created_at', {ascending: true}).limit(1000);
  if(r.error) throw r.error;
  return (r.data || []).filter(function(o){ return st(o) !== 'Annullato'; });
 }
 function group(list){
  var map = {};
  list.forEach(function(o){
   var ph = key(o.phone), nm = String(o.customer_name || '').trim(), k = ph.length >= 6 ? 'p' + ph : nm ? 'n' + nm.toLowerCase() : 'o' + o.id;
   var g = map[k] || (map[k] = {k: k, name: nm, phone: String(o.phone || '').trim(), orders: [], first: Infinity});
   if(nm && !g.name) g.name = nm; g.orders.push(o); g.first = Math.min(g.first, eff(o).getTime());
  });
  return Object.keys(map).map(function(k){ var g = map[k]; g.total = sum(g.orders); g.d = g.first > Date.now() ? 0 : days(g.first); g.live = g.orders.every(live); return g; });
 }
 function title(g){ return g.name || g.phone || L('Senza nome', 'من غير اسم'); }
 function byKey(k){ return group(DATA).filter(function(g){ return g.k === k; })[0]; }
 var FL = {all: function(){ return true; }, old: function(g){ return !g.live && g.d >= 7; }, mid: function(g){ return !g.live && g.d < 7; }, live: function(g){ return g.live; }};

 /* آخر تذكير اتبعت (نفس مخزن الأتمتة المشترك بين الأجهزة، الخانة sol) */
 function sol(k){ try{ return (W.__bpAuto.kv().sol || {})[k] || 0; }catch(e){ return 0; } }
 function mark(k){ try{ W.__bpAuto.kvSet('sol', function(o){ o = o || {}; var cut = Date.now() - 90 * 864e5; Object.keys(o).forEach(function(x){ if(o[x] < cut) delete o[x]; }); o[k] = Date.now(); return o; }).then(paint); }catch(e){} }

 function ensure(){
  var t = $(TAB), app = $('app'); if(t || !app) return t;
  t = D.createElement('div'); t.id = TAB; t.className = 'hidden'; t.setAttribute('data-noar', '1');
  t.innerHTML = '<div class="cr-top"></div><div class="cr-f"></div><div class="cr-q"><input id="crSearch" type="search" inputmode="search" autocomplete="off"><button type="button" data-cr="sort"></button></div><div class="cr-l"></div>';
  app.appendChild(t);
  t.addEventListener('click', function(e){
   var b = e.target.closest('[data-cr]'); if(!b) return; var a = b.getAttribute('data-cr'), v = b.getAttribute('data-v');
   if(a === 'f'){ F = F === v ? 'all' : v; paint(); } else if(a === 'sort'){ SORT = SORT === 'old' ? 'big' : 'old'; paint(); } else if(a === 'ref') load(true); else if(a === 'open') sheet(v);
  });
  $('crSearch').addEventListener('input', function(e){ q = e.target.value; paint(); });
  return t;
 }
 function paint(){
  var t = ensure(); if(!t || t.classList.contains('hidden')) return; t.dir = L('ltr', 'rtl');
  var G = group(DATA), tot = sum(DATA), C = function(k){ return G.filter(FL[k]); }, T = function(k){ return C(k).reduce(function(s, g){ return s + g.total; }, 0); };
  if(F !== 'all' && !C(F).length) F = 'all';
  var ac = Math.max(0, G.filter(function(g){ return !g.live; }).reduce(function(m, g){ return Math.max(m, g.d); }, 0));
  set(t.querySelector('.cr-top'), '<div class="t"><small>' + L('Ti devono', 'ليك عند الزباين') + '</small><button type="button" data-cr="ref" aria-label="' + L('Aggiorna', 'تحديث') + '">↻</button></div><b>' + (ready ? eur(tot) : '…') + '</b><p>' + (!ready ? L('Carico…', 'بحمّل…') : !G.length ? L('Nessuno ti deve niente', 'محدش عليه حاجة') : (G.length === 1 ? L('1 cliente', 'زبون واحد') : L(G.length + ' clienti', G.length === 2 ? 'زبونين' : G.length + (G.length <= 10 ? ' زباين' : ' زبون'))) + ' · ' + nOrd(DATA.length) + (ac ? ' · ' + L('il più vecchio: ', 'أقدم واحد: ') + dtxt(ac) : '')) + '</p>' + (tot > 0 ? '<div class="bar">' + ['old', 'mid', 'live'].map(function(k){ var x = T(k); return x > 0 ? '<i class="k-' + k + '" style="flex:' + x.toFixed(2) + '"></i>' : ''; }).join('') + '</div>' : ''));
  var N = {old: [L('Da 7 giorni o più', 'من 7 أيام وأكتر'), '🔴'], mid: [L('Recenti', 'قريبة'), '🟠'], live: [L('Ordine ancora aperto', 'الأوردر لسه شغال'), '🟢']};
  set(t.querySelector('.cr-f'), G.length ? ['old', 'mid', 'live'].map(function(k){ var n = C(k).length; return n ? '<button type="button" data-cr="f" data-v="' + k + '" class="' + (F === k ? 'on' : '') + '" aria-pressed="' + (F === k) + '"><small>' + N[k][1] + ' ' + N[k][0] + '</small><b>' + eur(T(k)) + '</b></button>' : ''; }).join('') : '');
  var qb = t.querySelector('.cr-q'), inp = $('crSearch'), ph = L('Cerca nome, telefono o n° ordine', 'دوّر بالاسم أو التليفون أو رقم الأوردر'); if(inp.placeholder !== ph) inp.placeholder = ph; if(qb.hidden !== (G.length < 4 && !q)) qb.hidden = G.length < 4 && !q;
  set(qb.querySelector('[data-cr=sort]'), SORT === 'old' ? '⏳ ' + L('Più vecchi', 'الأقدم') : '💶 ' + L('Più alti', 'الأكبر'));
  var ql = q.trim().toLowerCase().replace(/^#/, ''), qd = ql.replace(/\D+/g, ''), l = G.filter(FL[F]).filter(function(g){ return !ql || g.name.toLowerCase().indexOf(ql) >= 0 || (qd.length > 2 && key(g.phone).indexOf(qd) >= 0) || g.orders.some(function(o){ return String(o.id) === ql; }); });
  l.sort(function(a, b){ return SORT === 'big' ? b.total - a.total : a.live - b.live || a.first - b.first; });
  set(t.querySelector('.cr-l'), err && !DATA.length ? '<p class="cr-e">⚠️ ' + L('Non riesco a leggere i conti. Controlla la rete.', 'مش قادر أجيب الحسابات. بص على النت.') + '</p>' : !ready ? '' : !l.length ? '<p class="cr-e">' + (G.length ? L('Nessun risultato', 'مفيش نتيجة') : '✅ ' + L('Tutto pagato', 'كله مدفوع')) + '</p>' : l.map(function(g){
   var r = sol(g.k), cl = g.live ? 'live' : g.d >= 7 ? 'old' : 'mid';
   return '<button type="button" class="cr-c k-' + cl + '" data-cr="open" data-v="' + E(g.k) + '"><span><b>' + bd(title(g)) + '</b><small>' + nOrd(g.orders.length) + ' · ' + (g.live ? L('ordine ancora aperto', 'الأوردر لسه شغال') : g.d ? L('da ', 'من ') + dtxt(g.d) : dtxt(0)) + '</small>' + (r ? '<small class="r">💬 ' + L('Ricordato ', 'اتبعت له تذكير ') + dtxt(days(r)) + '</small>' : '') + '</span><strong>' + eur(g.total) + '</strong></button>';
  }).join(''));
 }

 /* ---------- شاشة حساب الزبون ---------- */
 function msg(g, l){
  var n = String(g.name || '').trim().split(/\s+/)[0]; if(/^cliente$/i.test(n)) n = '';
  return 'Ciao' + (n ? ' ' + n : '') + '! 🍕 Ti ricordiamo che ' + (l.length > 1 ? 'restano da saldare' : 'resta da saldare') + ' *' + n2(sum(l)) + '*:\n' + l.map(function(o){ return '• ' + eff(o).toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit'}) + ' · ordine #' + o.id + ' · ' + n2(net(o)); }).join('\n') + '\n\nPuoi pagare in contanti o con carta quando passi. Grazie!\n' + bpBrandName();
 }
 function sheet(k){ var g = byKey(k); if(!g || !W.bpOrdSheet) return; bpOrdSheet.push({v: 'x', k: k, off: {}, html: view, tap: tap}); }
 function view(v){
  var g = byKey(v.k), hd = function(a, b){ return '<div class="ti0"><b>' + a + '</b><small>' + (b || '') + '</small></div>'; }, dn = v.done, un = dn ? '<div class="cd cr-ok"><p>✅ ' + L('Incassati ', 'اتحصّل ') + '<b>' + eur(dn.tot) + '</b> ' + (dn.m === 'Contanti' ? L('in contanti', 'كاش') : L('con carta', 'بطاقة')) + '</p>' + (dn.box === 'ok' ? '<small>💰 ' + L('Aggiunti al cassetto di oggi', 'اتضافت لدرج النهارده') + '</small>' : dn.box === 'closed' ? '<small>⚠️ ' + L('La cassa di oggi è chiusa: segnali a mano domani come entrata.', 'كاسا النهارده مقفولة: سجّلها بكرة بإيدك كدخل.') + '</small>' : '') + '<button type="button" class="li" data-os-a="cr-undo"><i>↩️</i><span><b>' + L('Ho sbagliato, annulla', 'غلطت، رجّعها') + '</b></span></button></div>' : '';
  if(!g) return [hd(bd(v.t || '')), un + '<p class="mu">✅ ' + L('Non deve più niente.', 'ما بقاش عليه حاجة.') + '</p>'];
  v.t = title(g); var sel = g.orders.filter(function(o){ return !v.off[o.id]; }), tot = sum(sel), ph = key(g.phone).length >= 6, r = sol(g.k), many = g.orders.length > 1;
  return [hd(bd(v.t), g.phone ? bd(g.phone) : L('senza telefono', 'من غير تليفون')), un + '<div class="big">' + eur(tot) + '<small>' + (many ? L(sel.length + ' di ' + g.orders.length + ' ordini', sel.length + ' من ' + nOrd(g.orders.length)) : nOrd(1)) + '</small></div>' +
   (isMgr() ? '<div class="tg cr-m"><button type="button" class="ti g" data-os-a="cr-pay" data-v="Contanti"' + (tot > 0 && !busy ? '' : ' disabled') + '><i>💵</i><b>' + L('Pagato in contanti', 'دفع كاش') + '</b></button><button type="button" class="ti" data-os-a="cr-pay" data-v="Carta"' + (tot > 0 && !busy ? '' : ' disabled') + '><i>💳</i><b>' + L('Pagato con carta', 'دفع بطاقة') + '</b></button></div>' : '<p class="mu">' + L('Solo il responsabile può incassare.', 'التحصيل من حساب المدير بس.') + '</p>') +
   (many ? '<p class="mu">' + L('Tocca un ordine per toglierlo dal conto.', 'دوس على أوردر عشان تشيله من الحساب.') + '</p>' : '') +
   g.orders.map(function(o){ var on = !v.off[o.id]; return '<div class="cr-o' + (on ? ' on' : '') + '"><button type="button" class="s" data-os-a="cr-s" data-v="' + o.id + '" aria-pressed="' + on + '"' + (many ? '' : ' disabled') + '><i>' + (on ? '✓' : '') + '</i><span><b>' + fdate(o) + '</b><small><bdi>#' + o.id + '</bdi>' + (live(o) ? ' · ' + (bpOrdSheet.h ? E(bpOrdSheet.h.sar(st(o))) : '') : '') + (W.bpBn && bpBn(o) ? ' · 🎫 ' + L('con buoni pasto', 'فيه بونات') : '') + '</small></span><strong>' + eur(net(o)) + '</strong></button><button type="button" class="o" data-os-a="go" data-v="' + o.id + '">' + L('Apri', 'افتح') + '</button></div>'; }).join('') +
   (ph ? '<div class="tg c3"><button type="button" class="ti g" data-os-a="cr-wa"><i>💬</i><b>' + L('Ricordaglielo', 'فكّره واتساب') + '</b>' + (r ? '<small>' + dtxt(days(r)) + '</small>' : '') + '</button><a class="ti" href="tel:' + E(g.phone.replace(/[^\d+]/g, '')) + '"><i>📞</i><b>' + L('Chiama', 'اتصل') + '</b></a><button type="button" class="ti" data-os-a="cr-cu"><i>👤</i><b>' + L('Cliente', 'الزبون') + '</b></button></div>' : '<p class="mu">' + L('Senza numero non posso mandargli il promemoria.', 'من غير رقم مش هينفع نبعت له تذكير.') + '</p>')];
 }
 function tap(a, x, b, v){
  var g = byKey(v.k);
  if(a === 'cr-undo'){ undo(v); return; } if(!g) return false;
  var sel = g.orders.filter(function(o){ return !v.off[o.id]; });
  if(a === 'cr-s'){ v.off[x] = !v.off[x]; bpOrdSheet.draw(); }
  else if(a === 'cr-pay') collect(v, sel, x);
  else if(a === 'cr-wa'){ if(!sel.length) return; W.open('https://wa.me/' + waPhone(g.phone) + '?text=' + encodeURIComponent(msg(g, sel)), '_blank'); mark(g.k); }
  else if(a === 'cr-cu') bpOrdSheet.customer(g.phone, g.name); else return false;
 }
 function cashDay(){ return toLocalDateStr(new Date(Date.now() - 6 * 36e5)); }
 function box(o, amount){ try{ return W.bpCassaSpesa(cashDay(), 'due:' + o.id, amount, 'Incasso arretrato', '#' + o.id + (o.customer_name ? ' ' + o.customer_name : ''), 'versamento'); }catch(e){ return 'err'; } }
 async function collect(v, l, m){
  if(busy || !l.length || !isMgr()) return; busy = true; v.done = null; bpOrdSheet.draw(); var ok = [], bad = '';
  for(var i = 0; i < l.length; i++){
   var o = l[i], p = {payment_method: m, paid_at: new Date().toISOString()};
   if(live(o) && !BP_PAID_RE.test(String(o.notes || ''))) p.notes = (String(o.notes || '') + ' [✅ PAGATO]').trim(); /* من غيرها الكاسا تفضل حاسباه «لسه ما اتحصلش» */
   try{ var r = await sb.from('orders').update(p).eq('id', o.id).eq('payment_method', 'Da pagare').select('id'); if(r.error) throw r.error; if(!(r.data || []).length) throw new Error(L('già cambiato da un altro dispositivo', 'اتغيّر من جهاز تاني')); ok.push(o); }catch(e){ bad = String(e && e.message || e); break; }
  }
  var bx = '';
  if(m === 'Contanti') ok.forEach(function(o){ if(net(o) > 0 && toLocalDateStr(eff(o)) < cashDay()){ o.__bx = 1; var z = box(o, net(o)); bx = bx === 'closed' ? bx : z; } });
  var ids = ok.map(function(o){ return o.id; }); DATA = DATA.filter(function(o){ return ids.indexOf(o.id) < 0; }); busy = false;
  if(ok.length){ v.off = {}; v.done = {l: ok, m: m, tot: sum(ok), box: bx}; try{ navigator.vibrate && navigator.vibrate([15, 40, 25]); }catch(e){} }
  if(bad) alert(L('Non tutto incassato: ', 'مش كله اتحصّل: ') + bad.slice(0, 160));
  after();
 }
 async function undo(v){
  var d = v.done; if(busy || !d) return; busy = true; var bad = 0;
  for(var i = 0; i < d.l.length; i++){ var o = d.l[i]; try{ var r = await sb.from('orders').update({payment_method: 'Da pagare', paid_at: null, notes: o.notes || ''}).eq('id', o.id).eq('payment_method', d.m).select('id'); if(r.error || !r.data.length) throw 0; if(o.__bx){ box(o, 0); o.__bx = 0; } }catch(e){ bad++; } }
  busy = false; v.done = null; flash(bad ? '⚠️ ' + L('Non tutto è tornato indietro', 'مش كله رجع') : '↩️ ' + L('Annullato: deve ancora pagare', 'رجعت: لسه عليه'), !!bad); await load(true); after();
 }
 function after(){ badge(); paint(); bpOrdSheet.draw(); load(false); try{ if(typeof loadOrders === 'function') loadOrders(); }catch(e){} }
 function badge(){ var b = $('creditCountBadge'); if(b) b.textContent = String(DATA.length); }
 async function load(show){
  if(loading || busy) return; loading = true;
  try{ var l = await fetchDue(); if(!busy) DATA = l; ready = true; err = false; badge(); }catch(e){ err = true; if(show) ready = true; }
  finally{ loading = false; } paint();
 }
 /* لباقي الشاشات: الزبون ده عليه كام؟ */
 W.bpDebito = function(p){ var k = key(p); if(k.length < 6) return null; var g = byKey('p' + k); if(!g) return null; var l = g.orders.filter(function(o){ return !live(o); }); return l.length ? {k: g.k, n: l.length, tot: sum(l), d: g.d} : null; };
 W.bpDebitoAll = function(){ var r = {n: 0, tot: 0, k: {}}; group(DATA).forEach(function(g){ var l = g.orders.filter(function(o){ return !live(o); }); if(l.length && String(g.k).charAt(0) === 'p'){ r.n++; r.tot += sum(l); r.k[String(g.k).slice(1)] = 1; } }); return r; }; /* b38.514 */
 W.bpDebitoOpen = sheet;
 W.bpDebitoOrd = function(i){ var g = group(DATA).filter(function(x){ return x.orders.some(function(o){ return String(o.id) === String(i); }); })[0]; return g ? g.k : ''; };
 W.bpCreditRefresh = function(){ load(false); };
 if(typeof bpAddTabLayer === 'function') bpAddTabLayer(100, function(name, next){ var r = next(name), t = ensure(); if(t) t.classList.toggle('hidden', name !== 'credit'); if(name === 'credit'){ paint(); load(true); } return r; });
 else console.error('[bp] bpAddTabLayer mancante: tab credito non attivo');
 D.addEventListener('bplang', function(){ var t = $(TAB); if(t) t.querySelectorAll('*').forEach(function(e){ e.__h = null; }); paint(); });
 function tick(){ try{ var b = $('tabBtnCredit'); if(b) b.classList.toggle('hidden', !staff()); if(!staff() || D.hidden || !$('app') || $('app').classList.contains('hidden')) return; load(false); }catch(e){} }
 setTimeout(tick, 2500); setInterval(tick, 60000);
})();
