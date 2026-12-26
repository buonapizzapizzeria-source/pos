/* ===== b38.472 · صفحة «الطلبات» الجديدة =====
   كارت مضغوط واحد لكل أوردر (ميعاد، زبون، صور الأصناف، ملاحظة، دفع) وتحته زرار الخطوة الجاية. الدوسة على الكارت = شاشة الأوردر (bpOrdSheet) ومنها لأي حاجة وترجع.
   الأقسام بالترتيب اللي يتشتغل بيه: مستني تأكيد ← متأخر ← جاهز ← دلوقتي ← بعدين ← في الطريق ← مش دلوقتي.
   الحساب كله في مكانه القديم (updateOrderStatus، getOrderUrgencyMeta، bpPiano، bpGruppo، bpBag). الصفحة القديمة كاملة من ⋯. الرجوع على الجهاز: localStorage.bp_or_ui='0' */
(function(){
 'use strict';
 /* الباقي اللي يتاخد مع التوصيلة: الحساب هنا بس، وكل الشاشات بتقرا منه.
    لو الزبون قال هيدفع بكام بنمشي على كلامه، وإلا أقرب عشرينات (14 من 20 = 6، 33 من 40 = 7). مدفوع أو كارت = مفيش. */
 function r2(n){ return Math.round(n * 100) / 100; }
 function eu(n){ n = r2(n); return (n % 1 ? n.toFixed(2) : String(n)).replace('.', ','); }
 window.bpResto = function(o){
  var t = r2(bpNet(o)), z = {}, c, m; if(t <= 0 || !/contanti/i.test(String(o.payment_method || ''))) return null; try{ z = splitTimeAndNotes(o.notes) || {}; }catch(e){} if(z.paid) return null;
  c = String(z.cashInfo || ''); if(/^giusto/i.test(c)) return {from: t, give: 0, sure: true}; m = /paga con\s*([\d.,]+)/i.exec(c); if(m){ var f = parseFloat(m[1].indexOf(',') >= 0 ? m[1].replace(/\./g, '').replace(',', '.') : m[1]); if(f >= t) return {from: f, give: r2(f - t), sure: true}; }
  var u = Math.ceil((t - 0.001) / 20) * 20; return {from: u, give: r2(u - t), sure: false};
 };
 window.bpRestoL = function(){ var c = document.getElementById('bpCarScr') || (document.body && document.body.getAttribute('data-role') === 'driver'); return c && window.bpDrv ? bpDrv.L : function(a, b){ return window.bpL ? bpL(a, b) : a; }; };
 /* مين شايل التوصيلة: '' = لسه محدش */
 window.bpWho = function(o){ try{ return window.bpDrvOwner ? bpDrvOwner(o) : String(o.route_driver || '').toLowerCase(); }catch(e){ return ''; } };
 window.bpRestoTx = function(o, T){ T = T || function(a, b){ return window.bpL ? bpL(a, b) : a; }; var r = bpResto(o); if(!r) return ''; return r.give ? T('da ', 'من ') + '<bdi>' + eu(r.from) + '</bdi> ' + T('→ dai ', '← اديله ') + '<b><bdi>' + eu(r.give) + ' €</bdi></b>' : T('soldi giusti', 'مظبوط، من غير باقي'); };
 window.bpRestoSum = function(l, T){
  T = T || function(a, b){ return window.bpL ? bpL(a, b) : a; }; var g = [], s = 0, c = 0; l.forEach(function(o){ var r = bpResto(o); if(!r) return; c += bpNet(o); if(r.give){ g.push(eu(r.give)); s += r.give; } }); if(!c) return '';
  return '<div class="bp-rs" data-noar="1"><i>💶</i><span><small>' + (g.length ? T('Porta di resto', 'خد معاك باقي') : T('Nessun resto da portare', 'مش محتاج باقي')) + '</small>' + (g.length ? '<b><bdi dir="ltr">' + (g.length > 1 ? g.join(' + ') + ' = ' : '') + '<em>' + eu(s) + ' €</em></bdi></b>' : '') + '</span><span class="rc9"><small>' + T('Incassi', 'هتحصّل') + '</small><b><bdi>' + eu(c) + ' €</bdi></b></span></div>';
 };
 var D = document, W = window, R = D.documentElement; if(W.bpOrdini) return;
 try{ if(localStorage.getItem('bp_or_ui') === '0') return; }catch(e){}
 var X = null, box = null, S = {st: '', k: '', q: '', find: false, sort: 'ora', old: false, more: false, open: {}}, PL = {at: 0, m: {}}, PC = {}, U = null, uT = 0, BZ = {};
 try{ S.sort = localStorage.getItem('bp_or_sort') || 'ora'; }catch(e){}
 function id(x){ return D.getElementById(x); }
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function n0(s){ return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
 function set(el, h){ if(el && el.__h !== h){ el.__h = h; el.innerHTML = h; } }
 function buzz(p){ try{ navigator.vibrate && navigator.vibrate(p || 8); }catch(e){} }
 function toast(t, bad){ try{ bpFlash(t, bad); }catch(e){} }
 function staff(){ return W.BP_ROLE === 'manager' || W.BP_ROLE === 'cashier'; }
 function tab(){ return id('ordersTab'); }
 function vis(){ var t = tab(); return !!t && !t.classList.contains('hidden'); }
 function H(){ return X = X || (W.bpOrdSheet && bpOrdSheet.h) || null; }
 function byId(i){ return (orders || []).filter(function(o){ return String(o.id) === String(i); })[0] || null; }
 function live(){ return (orders || []).filter(function(o){ var s = X.st(o); return s !== 'Completato' && s !== 'Annullato'; }); }
 function hm(v){ v = ((Math.round(v) % 1440) + 1440) % 1440; return ('0' + Math.floor(v / 60)).slice(-2) + ':' + ('0' + v % 60).slice(-2); }
 function dur(n){ n = Math.abs(Math.round(n)); return n < 60 ? n + L(' min', ' د') : Math.floor(n / 60) + L('h ', 'س ') + (n % 60 ? n % 60 + L(' min', ' د') : ''); }
 function plan(){ if(Date.now() - PL.at > 9000){ PL.at = Date.now(); var m = {}; try{ var P = bpPiano.plan(); P.rows.forEach(function(r){ m[r.id] = r; }); m.now = P.now; }catch(e){} PL.m = m; } return PL.m; }
 function parse(o){ var it = X.items(o), k = it.length + '|' + it.map(function(i){ return i.product_name + i.quantity + i.size; }).join() + (o.notes || ''), c = PC[o.id]; if(c && c.k === k) return c.R; var r = null; try{ r = bpGruppo.parse(o); }catch(e){} PC[o.id] = {k: k, R: r}; return r; }
 function urg(o){ try{ return getOrderUrgencyMeta(o); }catch(e){ return {type: '', timeLabel: '', diffMinutes: 0, sortMinutes: 0}; } }
 var ST = [['Nuovo', '🆕', 'Nuovi', 'جديد'], ['In preparazione', '👨‍🍳', 'In lavoro', 'بيتحضّر'], ['Pronto', '✅', 'Pronti', 'جاهز'], ['In consegna', '🛵', 'In giro', 'في الطريق']];
 var SEC = [['online', '🌐', 'Online da confermare', 'أونلاين مستني تأكيدك'], ['late', '🔴', 'In ritardo', 'متأخر'], ['ready', '✅', 'Pronti, vanno fuori', 'جاهز ومستني يطلع'], ['now', '🟠', 'Adesso', 'دلوقتي'], ['later', '⚪', 'Dopo', 'بعدين'], ['out', '🛵', 'In consegna', 'في الطريق'], ['fut', '📅', 'Non adesso', 'مش دلوقتي']];
 function sect(o, u, P){
  var s = X.st(o); if(o.online_pending) return 'online'; if(s === 'In consegna') return 'out'; if(u.type === 'future') return 'fut'; if(u.isOverdue) return 'late'; if(s === 'Pronto') return 'ready';
  var r = P[o.id]; return u.type === 'asap' || u.diffMinutes <= 25 || s === 'In preparazione' || (r && r.start != null && r.start <= P.now + 3) ? 'now' : 'later';
 }
 function pay(o){
  var k = X.payk(o); if(X.paid(o)) return ['ok', '✅ ' + L('Pagato', 'مدفوع')]; var pos = false; try{ pos = bpPosDue(o); }catch(e){} if(pos && X.kind(o) === 'd') return ['w', '💳 ' + L('Porta il POS', 'خد POS')];
  if(k === 'cash'){ var c = ''; try{ c = String(splitTimeAndNotes(o.notes).cashInfo || ''); }catch(e){} var m = c.match(/Resto:?\s*([^·\]]+)/i); if(m) return ['', '💵 ' + L('Resto ', 'باقي ') + '<bdi>' + E(m[1].trim()) + '</bdi>']; }
  return [k === 'due' ? 'w' : '', X.PI[k] + ' ' + X.pn(k)];
 }
 function next(o){ return X.next(o); }
 function thumbs(o){
  var m = {}, l = []; X.items(o).forEach(function(i){ var b = i.product_name; try{ b = splitProductAndMods(i.product_name).baseName; }catch(e){} var k = n0(b); if(!m[k]){ m[k] = {n: b, q: 0}; l.push(m[k]); } m[k].q += Number(i.quantity) || 1; });
  var c = l.slice(0, 5).map(function(x){ var h = ''; try{ h = W.bpPicM ? bpPicM(x.n) : ''; }catch(e){} return '<span class="p">' + (h || '<u>🍽️</u>') + (x.q > 1 ? '<em>' + x.q + '</em>' : '') + '</span>'; }).join('');
  return '<span class="pp">' + c + (l.length > 5 ? '<span class="p mo">+' + (l.length - 5) + '</span>' : '') + '</span>' + '<span class="nm">' + bd(l.map(function(x){ return (x.q > 1 ? x.q + '× ' : '') + x.n; }).join(', ')) + '</span>';
 }
 function card(o, u, P, sc){
  var s = X.st(o), k = X.kind(o), p = pay(o), n = next(o), r = P[o.id], G = parse(o), t = /^\d{1,2}:\d{2}$/.test(u.timeLabel) ? u.timeLabel : '', no = ''; try{ no = String(bpShop.seq(o) || '').replace(/\D+/g, ''); }catch(e){}
  var sub = s === 'In consegna' ? L('in giro', 'في الطريق') : !t ? L('da ', 'من ') + dur(u.waitMins || 0) : u.type === 'future' ? (o.scheduled_at ? new Date(o.scheduled_at).toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit'}) : L('altro turno', 'وردية تانية')) : u.diffMinutes < 0 ? '+' + dur(u.diffMinutes) : L('tra ', 'بعد ') + dur(u.diffMinutes);
  var wh = k === 't' ? L('Tavolo ', 'طاولة ') + (W.bpTableNo && bpTableNo(o) || '') : k === 'd' && o.address ? String(o.address).split(',')[0] : X.kn(k), tg = '';
  try{ if(W.bpFreddo) tg += bpFreddo.chip(o); if(W.bpFotoBox) tg += bpFotoBox.chip(o); }catch(e){}
  if(X.rc(o.id)) tg += '<em class="x">⚠️ ' + L('Reclamo', 'شكوى') + '</em>';
  if(G && G.alg.length) tg += '<em class="x">⚠️ ' + bd(G.alg.map(function(a){ return a.t; }).filter(function(a, i, l){ return l.indexOf(a) === i; }).join(' · ')) + '</em>';
  var due = s === 'Nuovo' && r && r.start != null && r.start <= P.now && sc !== 'fut'; if(s === 'Nuovo' && r && r.start != null && !due && sc !== 'fut') sub += '</small><small class="st">🧭 ' + hm(r.start);
  if(o.source === 'online' && !o.online_pending) tg += '<em>🌐 Online</em>'; var fx = false; try{ fx = !!(W.bpFeeEx && bpFeeEx.match(o.customer_name, o.phone)); }catch(e){} if(fx) tg += '<em>🛵 ' + L('gratis', 'معفي') + '</em>';
  var rs = k === 'd' && sc !== 'fut' ? bpRestoTx(o) : '', nt = G && G.note || '', bag = W.bpBag && X.items(o).length ? bpBag.ok(o.id) : null, bz = BZ[o.id];
  var a = o.online_pending ? '<button type="button" class="go" data-tl="full:' + o.id + '">🌐 ' + L('Controlla e conferma', 'راجع وأكّد') + '</button>' : n ? '<button type="button" class="go s-' + ['Nuovo', 'In preparazione', 'Pronto', 'In consegna'].indexOf(s) + (due ? ' du' : '') + '" data-tl="nx:' + o.id + '"' + (bz ? ' disabled' : '') + '><i>' + n[1] + '</i>' + (bz ? '…' : due ? L('Inizia ADESSO', 'ابدأ دلوقتي') : n[2]) + '</button>' : '';
  if(!o.online_pending && bag != null && s !== 'Nuovo') a += '<button type="button" class="ic' + (bag ? ' on' : '') + '" data-tl="bag:' + o.id + '" aria-label="' + L('Borsa controllata', 'الشنطة اتراجعت') + '" aria-pressed="' + bag + '">👜<u>' + (bag ? '✓' : '') + '</u></button>';
  if(k === 'd' && s === 'In consegna') a += '<button type="button" class="ic" data-bpd-o="' + o.id + '" data-bpd="here" aria-label="' + L('Sono qui: fai squillare', 'أنا تحت: رن عليه') + '">🔔</button>';
  if(o.phone) a += '<a class="ic" href="tel:' + E(o.phone) + '" aria-label="' + L('Chiama', 'اتصل') + '">📞</a>'; if(k === 'd' && o.address) a += '<a class="ic" target="_blank" rel="noopener" href="' + E(X.maps(o)) + '" aria-label="' + L('Mappa', 'الخريطة') + '">🧭</a>';
  return '<button type="button" class="m" data-tl="open:' + o.id + '"><span class="t"><b>' + (t || L('Subito', 'فورًا')) + '</b><small>' + sub + '</small></span><span class="w"><b>' + bd(bpNm(o, true)) + '</b><small>' + X.KI[k] + ' ' + bd(wh) + ' · ' + (no ? '<bdi>#' + no + '</bdi>' : '#' + o.id) + '</small></span><span class="e"><b>' + X.eur(o.total) + '</b><span class="py ' + p[0] + '" data-tl="pay:' + o.id + '">' + p[1] + '</span></span><span class="i">' + thumbs(o) + '</span>' + (rs ? '<span class="rs" data-tl="pay:' + o.id + '">💶 ' + rs + '</span>' : '') + (nt ? '<span class="nt">📝 ' + bd(nt) + '</span>' : '') + '</button>' + (tg ? '<div class="g">' + tg + '</div>' : '') + '<div class="a">' + a + '</div>';
 }
 function build(){
  var t = tab(); if(!t) return null; if(box && box.parentNode === t) return box;
  box = D.createElement('div'); box.id = 'bpTl'; box.className = 'no-print'; box.setAttribute('data-noar', '1');
  box.innerHTML = '<div class="tl-0"></div><div class="tl-s"></div><div class="tl-k"></div><label class="tl-q" hidden><input type="search" autocomplete="off" enterkeyhint="search"></label><div class="tl-b"></div><div class="tl-l"></div><div class="tl-u" aria-live="polite"></div>';
  t.insertBefore(box, t.firstChild); box.addEventListener('click', tap); box.querySelector('input').addEventListener('input', function(e){ S.q = e.target.value.trim(); paint(); }); return box;
 }
 function on(){ var ok = !!H() && staff() && !!tab(); R.classList.toggle('bp-tl', ok && !S.old); R.classList.toggle('bp-tlo', ok && S.old); return ok; }
 function match(o){
  if(S.k && X.kind(o) !== S.k) return false; if(S.st && X.st(o) !== S.st) return false; if(!S.q) return true;
  var no = ''; try{ no = bpShop.seq(o); }catch(e){} var h = n0([o.id, '#' + no, o.customer_name, o.phone, o.address, o.notes, X.items(o).map(function(i){ return i.product_name; }).join(' ')].join(' ')); return n0(S.q).split(/\s+/).every(function(w){ return h.indexOf(w) >= 0; });
 }
 function paint(){
  if(!on()) return; var w = build(); if(!w) return; w.dir = L('ltr', 'rtl'); var $ = function(c){ return w.querySelector(c); };
  set($('.tl-0'), S.old ? '<button type="button" class="bk" data-tl="old">' + L('← Torna alla pagina nuova', '→ ارجع للشكل الجديد') + '</button>' : ''); if(S.old || !vis()) return;
  var A = live(), P = plan(), n = {}, kk = {d: 0, r: 0, t: 0}, B = {}, C = {p: 0, k: 0, f: 0}, due = 0, late = 0;
  A.forEach(function(o){ var s = X.st(o); n[s] = (n[s] || 0) + 1; kk[X.kind(o)]++; });
  set($('.tl-s'), '<button type="button" data-tl="st:" class="' + (S.st ? '' : 'on') + '"><b>' + A.length + '</b><small>' + L('Tutti', 'الكل') + '</small></button>' + ST.map(function(x, i){ return '<button type="button" data-tl="st:' + x[0] + '" class="c' + i + (S.st === x[0] ? ' on' : '') + (n[x[0]] ? '' : ' z') + '"><b>' + (n[x[0]] || 0) + '</b><small>' + L(x[2], x[3]) + '</small></button>'; }).join(''));
  set($('.tl-k'), ['d', 'r', 't'].map(function(k){ return '<button type="button" data-tl="k:' + k + '" class="' + (S.k === k ? 'on' : '') + '"><i>' + X.KI[k] + '</i><span>' + X.kn(k) + '</span><b>' + kk[k] + '</b></button>'; }).join('') + '<button type="button" class="sq' + (S.find ? ' on' : '') + '" data-tl="find" aria-label="' + L('Cerca', 'دوّر') + '">🔍</button><button type="button" class="sq" data-tl="more" aria-label="' + L('Altro', 'المزيد') + '">⋯</button>');
  var q = $('.tl-q'); q.hidden = !S.find; var i = $('input'), ph = L('Nome, via, telefono, numero, pizza…', 'اسم، شارع، تليفون، رقم، صنف…'); if(i.placeholder !== ph) i.placeholder = ph; if(D.activeElement !== i && i.value !== S.q) i.value = S.q;
  A.forEach(function(o){ var u = urg(o), sc = sect(o, u, P), s = X.st(o), r = P[o.id]; if(s === 'Nuovo' && sc !== 'fut'){ var G = parse(o); if(G) ['p', 'k', 'f'].forEach(function(z){ C[z] += G.n[z]; }); if(r && r.start != null && r.start <= P.now) due++; } if(sc === 'late') late++; if(match(o)) (B[sc] = B[sc] || []).push([o, u]); });
  var bt = 0; try{ bt = bpGruppo.count(); }catch(e){} var cs = [['p', '🍕'], ['k', '🥙'], ['f', '🍟']].filter(function(z){ return C[z[0]]; }).map(function(z){ return z[1] + ' ' + C[z[0]]; }).join('  ');
  set($('.tl-b'), (W.bpGruppo && (bt || n.Nuovo) ? '<button type="button" class="gr" data-tl="grp"><i>👨‍🍳</i><span><b>' + (bt ? L('Infornata aperta: ' + bt, 'دفعة شغالة: ' + bt) : L('Raggruppa', 'اجمعهم')) + '</b><small>' + (cs || L('scegli gli ordini', 'علّم على الأوردرات')) + '</small></span></button>' : '') + (W.bpGiro2 && bpGiro2.can().length ? '<button type="button" class="gi" data-tl="giro"><i>🛵</i><span><b>' + L('Giro e uscite', 'الجيرو والخروج') + '</b><small>' + (function(l){ var k = l.filter(function(o){ return bpGiro2.stt(o) === 'ok'; }).length; return k ? '✅ ' + k + ' ' + L(k === 1 ? 'pronta' : 'pronte', 'جاهزين') : l.length + ' ' + L('consegne', 'توصيلة'); })(bpGiro2.can()) + '</small></span></button>' : '') + (W.bpPiano ? '<button type="button" class="pl' + (due ? ' w' : '') + '" data-tl="plan"><i>🧭</i><span><b>' + L('Piano', 'الخطة') + '</b><small>' + (due ? L(due + ' da iniziare', due + ' لازم يبدأوا') : L('tutto in tempo', 'كله في وقته')) + '</small></span></button>' : ''));
  if(S.sort === 'via') SEC.forEach(function(s){ (B[s[0]] || []).sort(function(a, b){ var f = function(o){ return X.kind(o) === 'd' ? n0(o.address).replace(/^\s*(via|viale|piazza|corso|vicolo|largo|strada)\s+/, '') : '~'; }; return f(a[0]) < f(b[0]) ? -1 : 1; }); });
  else SEC.forEach(function(s){ (B[s[0]] || []).sort(S.sort === 'ins' ? function(a, b){ return new Date(b[0].created_at) - new Date(a[0].created_at); } : function(a, b){ return a[1].sortMinutes - b[1].sortMinutes; }); });
  list($('.tl-l'), B, P, A.length); undoBar();
 }
 /* كل كارت عنصر لوحده: اللي ما اتغيرش ما بيترسمش تاني */
 function list(l, B, P, tot){
  var want = [], M = l.__m || (l.__m = {}), seen = {};
  function el(k, cls, h, tag){ var e = M[k]; if(!e){ e = M[k] = D.createElement(tag || 'div'); e.__new = 1; } if(e.className !== cls) e.className = cls; set(e, h); seen[k] = 1; want.push(e); return e; }
  SEC.forEach(function(s){ var x = B[s[0]]; if(!x) return; var fold = s[0] === 'fut' && !S.q && !S.open.fut; el('h' + s[0], 'h h-' + s[0], '<button type="button" data-tl="' + (s[0] === 'fut' ? 'fut' : '-') + '"><i>' + s[1] + '</i><b>' + L(s[2], s[3]) + '</b><u>' + x.length + '</u>' + (s[0] === 'fut' ? '<s>' + (fold ? '▾' : '▴') + '</s>' : '') + '</button>'); var dl = (s[0] === 'ready' || s[0] === 'out') ? x.map(function(z){ return z[0]; }).filter(function(o){ return X.kind(o) === 'd'; }) : [], ow = {}; dl.forEach(function(o){ var w = s[0] === 'out' ? bpWho(o) : ''; (ow[w] = ow[w] || []).push(o); }); Object.keys(ow).sort().forEach(function(w){ var rh = bpRestoSum(ow[w]); if(rh || w) el('r' + s[0] + w, 'rr', (w ? '<h5>👤 ' + bd(w.split('@')[0]) + ' · ' + ow[w].length + '</h5>' : '') + rh); }); if(s[0] === 'out' && x.length > 1 && id('bpGiroBack')) el('ret', 'rr', '<button type="button" class="bk" data-tl="ret">🏁 ' + L('Rientro dal giro', 'رجعت من الجيرو') + ' (' + x.length + ')</button>'); if(!fold) x.forEach(function(z){ el('o' + z[0].id, 'c k-' + X.kind(z[0]) + ' x-' + s[0], card(z[0], z[1], P, s[0]), 'article'); }); });
  if(!want.length) el('none', 'no', '<i>' + (tot ? '🔍' : '👍') + '</i><b>' + (tot ? L('Nessun ordine con questi filtri', 'مفيش أوردرات بالفلتر ده') : L('Nessun ordine aperto', 'مفيش أوردرات مفتوحة')) + '</b>' + (tot ? '<button type="button" data-tl="reset">' + L('Mostra tutti', 'اعرض الكل') + ' (' + tot + ')</button>' : ''));
  Object.keys(M).forEach(function(k){ if(!seen[k]){ M[k].remove(); delete M[k]; } });
  want.forEach(function(e, i){ if(l.children[i] !== e) l.insertBefore(e, l.children[i] || null); if(e.__new){ e.__new = 0; if(l.__on) e.classList.add('in'); } }); l.__on = 1;
 }
 function undoBar(){ var u = U, h = !u ? '' : '<div><span>' + u.i + ' ' + bd(u.n) + ' · ' + E(X.sar(u.to)) + '</span>' + (u.way ? '<button type="button" class="wy" data-bpd-o="' + u.id + '" data-bpd="way">💬 ' + L('Avvisa: in arrivo', 'ابعت: في الطريق') + '</button>' : '') + '<button type="button" data-tl="undo">↶ ' + L('Annulla', 'تراجع') + '</button></div>'; set(box.querySelector('.tl-u'), h); }
 async function go(o, to, back){
  if(BZ[o.id]) return; var from = X.st(o); BZ[o.id] = 1; buzz([12, 30, 18]); paint(); var r; try{ r = await updateOrderStatus(o.id, to); }catch(e){ toast(L('Non salvato: riprova', 'ما اتحفظش، جرّب تاني'), true); r = false; } delete BZ[o.id]; PL.at = 0;
  var x = byId(o.id) || o, now = X.st(x); clearTimeout(uT);
  if(!back && r !== false && (now === to || now !== from)){ U = {id: o.id, from: from, to: to, n: o.customer_name || '#' + o.id, i: X.next({status: from, order_type: o.order_type, notes: o.notes})[1], way: to === 'In consegna' && o.phone}; uT = setTimeout(function(){ U = null; paint(); }, to === 'In consegna' ? 14000 : 8000); } else U = null;
  paint();
 }
 window.bpTlUoff = function(){ clearTimeout(uT); U = null; undoBar(); }; /* b38.567: السحب يقفل شريط «تراجع» بس */
 function undo(){ var u = U; if(!u) return; U = null; var o = byId(u.id) || {id: u.id, status: u.to}; go(o, u.from, 1); }
 function tap(e){
  if(e.target.closest('[data-bpd]')){ setTimeout(function(){ U = null; paint(); }, 1500); return; }
  var b = e.target.closest('[data-tl]'); if(!b) return; var a = b.getAttribute('data-tl'), k = a.split(':')[0], v = a.slice(k.length + 1), o; if(k === '-') return; buzz();
  if(k === 'open') return bpOrdSheet.open(v); if(k === 'pay') return bpOrdSheet.push({v: 'pay', id: Number(v) || v});
  if(k === 'nx'){ o = byId(v); var n = o && next(o); if(n) go(o, n[0]); return; }
  if(k === 'full') return full(v); if(k === 'bag'){ if(W.bpPack) return bpPack.open(v); bpBag.toggle(v); return paint(); }
  if(k === 'ret') return void id('bpGiroBack').click(); if(k === 'undo') return undo(); if(k === 'grp') return bpGruppo.open(); if(k === 'plan') return bpPiano.open(); if(k === 'giro') return bpGiro2.open(); if(k === 'more') return more();
  if(k === 'st') S.st = S.st === v ? '' : v; else if(k === 'k') S.k = S.k === v ? '' : v; else if(k === 'fut') S.open.fut = !S.open.fut; else if(k === 'reset'){ S.st = S.k = S.q = ''; S.find = false; }
  else if(k === 'find'){ S.find = !S.find; S.q = ''; paint(); if(S.find) box.querySelector('input').focus(); return; } else if(k === 'old') return old(false);
  paint();
 }
 function old(v){ S.old = v; on(); paint(); try{ renderOrders(); }catch(e){} W.scrollTo(0, 0); }
 function full(i){ old(true); setTimeout(function(){ X.full(i); }, 350); }
 function more(){
  function T(a, i, t, s, on){ return '<button type="button" class="ti' + (on ? ' g' : '') + '" data-os-a="' + a + '"><i>' + i + '</i><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</button>'; }
  bpOrdSheet.push({v: 'x', html: function(){ return ['<div class="ti0"><b>' + L('Ordini', 'الطلبات') + '</b><small>' + L('ordina e altri strumenti', 'الترتيب وأدوات تانية') + '</small></div>', '<h4 class="hh4">' + L('In ordine di', 'الترتيب') + '</h4><div class="tg" style="grid-template-columns:repeat(3,minmax(0,1fr))">' + T('so:ora', '⏰', L('Orario', 'الميعاد'), '', S.sort === 'ora') + T('so:ins', '🆕', L('Arrivo', 'وقت الإدخال'), '', S.sort === 'ins') + T('so:via', '📍', L('Via', 'الشارع'), '', S.sort === 'via') + '</div><div class="tg">' + T('sync', '🔄', L('Aggiorna', 'تحديث')) + T('done', '🏁', L('Finiti', 'اللي خلصوا')) + T('drv', '🛵', L('Autisti', 'السواقين')) + T('giri', '🗺️', L('Giri', 'الجولات')) + '</div>' + (id('bpGuideFab') ? '<button type="button" class="li" data-os-a="gd"><i>❓</i><span><b>' + L('Guida', 'الدليل') + '</b></span></button>' : '') + (!document.documentElement.classList.contains('bp-old-ui') ? '' : '<button type="button" class="li" data-os-a="old"><i>📒</i><span><b>' + L('Pagina di prima', 'الصفحة القديمة كاملة') + '</b><small>' + L('schede grandi, giri, blocco schermo, tutti i comandi', 'الكروت الكبيرة، الجولات، تثبيت الشاشة، كل الزراير') + '</small></span></button>')]; },
   tap: function(a){ if(a.indexOf('so:') === 0){ S.sort = a.slice(3); try{ localStorage.setItem('bp_or_sort', S.sort); }catch(e){} bpOrdSheet.draw(); paint(); return; } bpOrdSheet.close(); if(a === 'sync'){ Promise.resolve(loadOrders()).then(function(){ PL.at = 0; paint(); toast('✅ ' + L('Aggiornato', 'اتحدّث')); }); } else if(a === 'gd') id('bpGuideFab').click(); else if(a === 'done') switchTab('all'); else if(a === 'drv') switchTab('drivers'); else old(true); }});
 }
 /* جوه شاشة الأوردر: الخطة، الشنطة، السواق، ورسايل التوصيل */
 W.bpOrdX = function(o){
  if(!H() || !staff()) return ''; var s = X.st(o), k = X.kind(o), h = ''; if(s === 'Completato' || s === 'Annullato') return '';
  function ln(a, i, t, sb, cl){ return '<button type="button" class="li ' + (cl || '') + '" data-os-a="' + a + '"><i>' + i + '</i><span><b>' + t + '</b>' + (sb ? '<small>' + sb + '</small>' : '') + '</span></button>'; }
  if(k === 'd' && s !== 'Nuovo'){ var tl = function(a, i, t, d, g){ return '<button type="button" class="ti ' + (g || '') + '" data-bpd="' + a + '"><i>' + i + '</i><b>' + t + '</b><small>' + d + '</small></button>'; }, wa = W.bpCarX && bpCarX.ch() === 'sms' ? 'SMS' : 'WhatsApp'; h += '<div class="tg" data-bpd-o="' + o.id + '">' + tl('way', '🛵', L('Sto arrivando', 'في الطريق'), L(wa + ' con il link, segna «In consegna»', wa + ' باللينك، ويتسجل خرج'), 'g') + tl('here', '🔔', L('Sono qui', 'أنا تحت'), L('gli squilla il telefono', 'تليفونه يرن')) + tl('honk', '📣', L('Clacson', 'كلاكس'), L('suona se ha la pagina aperta', 'صوت لو فاتح الصفحة')) + tl('pin', '📌', o.dest_lat != null ? L('Punto ✓', 'المكان ✓') : L('Punto', 'المكان'), L('la porta esatta sulla mappa', 'الباب بالظبط على الخريطة')) + '</div>'; }
  var r = plan()[o.id], P = PL.m; if(s === 'Nuovo' && r && r.start != null) h += ln('xplan', '🧭', r.start <= P.now ? L('Va iniziato adesso', 'لازم يبدأ دلوقتي') : L('Inizia alle ', 'يبدأ الساعة ') + hm(r.start), L('pronto entro ', 'يجهز قبل ') + hm(r.target) + ' · ' + L('consegna ', 'الميعاد ') + hm(r.due), r.start <= P.now ? 'w' : '');
  if(W.bpBag && s !== 'Nuovo' && X.items(o).length) h += ln('xbag', '👜', bpBag.ok(o.id) ? L('Borsa controllata ✓', 'الشنطة اتراجعت ✓') : L('Controlla la borsa', 'راجع الشنطة'), X.pieces(o), bpBag.ok(o.id) ? 'on' : '');
  if(o.route_driver) h += '<p class="mu">🛵 ' + L('Lo porta ', 'معاه ') + bd(String(o.route_driver).split('@')[0]) + '</p>';
  return h;
 };
 W.bpOrdXTap = function(a, o){ if(a === 'xplan'){ bpOrdSheet.close(); bpPiano.open(); return true; } if(a === 'xbag' && W.bpPack){ bpPack.open(o.id); return true; } if(a === 'xbag'){ bpBag.toggle(o.id); bpOrdSheet.draw(); paint(); return true; } return false; };
 W.bpOrdini = {paint: paint, old: old, full: full, state: S, on: function(){ return R.classList.contains('bp-tl'); }};
 function tick(){ if(!D.hidden && vis()) paint(); }
 (window.__bpNow = window.__bpNow || []).push([/^orders$/, tick]); /* b38.497: يترسم في نفس لحظة فتح القسم */
 on(); setInterval(tick, 1500); W.addEventListener('bp-bag-change', tick);
 D.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('[data-tab],#bpNav')) setTimeout(function(){ on(); tick(); }, 40); });
 var o0 = W.switchTab; if(typeof o0 === 'function') W.switchTab = function(t){ if(t !== 'orders' && S.old) S.old = false; var r = o0.apply(this, arguments); try{ on(); tick(); }catch(e){} return r; };
 var r0 = W.renderOrders; if(typeof r0 === 'function') W.renderOrders = function(){ var r = r0.apply(this, arguments); try{ tick(); }catch(e){} return r; };
 W.__bpBack && W.__bpBack.push(function(){ if(!vis() || !S.old) return false; old(false); return true; });
})();
