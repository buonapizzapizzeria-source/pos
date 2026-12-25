/* ===== b38.474 · صفحة «التقارير» الجديدة =====
   شريط فترة واحد (النهارده / الأسبوع / الشهر / تاريخ) + سهمين. كل رقم زرار يفتح الأوردرات اللي عملته، ومنها لشاشة الأوردر (bpOrdSheet) وترجع لنفس المكان.
   الحساب كله في مكانه القديم (059.12 compute، bp_dashboard، 059.19 الربحية). هنا عرض ودوسات بس.
   التقرير القديم كامل من ⋯. الرجوع على الجهاز: localStorage.bp_rp_ui='0' */
(function(){
 'use strict';
 var D = document, W = window, R = D.documentElement; if(W.bpRp2) return;
 try{ if(localStorage.getItem('bp_rp_ui') === '0') return; }catch(e){}
 function id(x){ return D.getElementById(x); }
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function set(el, h){ if(el && el.__h !== h){ el.__h = h; el.innerHTML = h; } }
 function eur(n){ return '<bdi class="eu">' + (Number(n) || 0).toFixed(2).replace('.', ',') + ' €</bdi>'; }
 function eu0(n){ n = Number(n) || 0; return n >= 1000 ? (n / 1000).toFixed(1).replace('.', ',') + 'k' : String(Math.round(n)); }
 function pct(a, b){ return b > 0 ? a / b * 100 : 0; }
 function p1(x){ return (Number(x) || 0).toFixed(1).replace('.', ',') + '%'; }
 function qt(n){ return String(Math.round(n * 10) / 10).replace('.', ','); }
 function ymd(d){ return toLocalDateStr(d); }
 function loc(){ return L('it-IT', 'ar-EG-u-nu-latn'); }
 function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
 function dt(k, o){ return cap(new Date(k + 'T12:00:00').toLocaleDateString(loc(), o)); }
 function buzz(){ try{ navigator.vibrate && navigator.vibrate(8); }catch(e){} }
 function H(){ return W.bpOrdSheet.h; }
 function nOrd(n){ return n + ' ' + L(n === 1 ? 'ordine' : 'ordini', 'أوردر'); }
 function sorted(m, f){ return Object.keys(m).sort(function(a, b){ return m[b][f] - m[a][f]; }); }
 var AR = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="{}"/></svg>';
 function fwd(){ return AR.replace('{}', L('M9 5l7 7-7 7', 'M15 5l-7 7 7 7')); }
 function bck(){ return AR.replace('{}', L('M15 5l-7 7 7 7', 'M9 5l7 7-7 7')); }

 var S = {key: '', mode: 'day', date: '', range: null, busy: false, v: null, cal: false, old: false, lang: ''}, CACHE = {}, KEYS = [], DASH = {};
 function api(){ return W.bpRpApi; }
 function kOf(m, r){ return m + '|' + ymd(r.start); }
 function cur(){ var n = new Date(); return !!S.range && n >= S.range.start && n < S.range.end; }

 /* ---------- الأوردرات اللي ورا كل رقم (نفس تقسيمة compute) ---------- */
 function ok(o){ return normStatus(o.status) !== 'Annullato'; }
 function payOf(o){ return api().isCash(o) ? 'cash' : bpIsApp(o) ? 'app' : bpIsDue(o) ? 'due' : 'card'; }
 function kindT(t){ t = String(t || '').toLowerCase(); return /consegna|domicilio/.test(t) ? 'd' : /tavolo/.test(t) ? 't' : 'r'; }
 function hourOf(o){ return new Date(bpEffTs(o)).getHours(); }
 function dayOf(o){ return ymd(new Date(bpEffTs(o))); }
 function its(o){ return S.v.items.get(o.id) || []; }
 function baseOf(i){ try{ return splitProductAndMods(i.product_name).baseName; }catch(e){ return i.product_name; } }
 function real(i){ return !bpIsExtraRow(i.product_name) && i.product_name !== 'Supplemento Consegna'; }
 function catOf(n){ var c = null, k = String(n || '').trim().toLowerCase(); try{ (allMenu || []).forEach(function(m){ if(String(m.name || '').trim().toLowerCase() === k) c = m.category || 'Altro'; }); }catch(e){} return c || 'Altro'; }
 function streetOf(o){ return String(o.address || '').replace(/[\d/].*$/, '').replace(/[,\s]+$/, '').trim(); }
 function cn(c){ return c === 'Altro' ? L('Altro', 'حاجات تانية') : bd(W.bpCN ? bpCN(c) : c); }
 function custOf(o){ var n = String(o.customer_name || '').trim(), p = String(o.phone || '').trim(); return p || n.toLowerCase(); }
 var PAY = {cash: ['💵', 'Contanti', 'نقدي'], card: ['💳', 'Carta', 'بطاقة'], app: ['📲', 'App', 'تطبيقات'], due: ['🕓', 'Da pagare', 'لسه ما اتدفعش'], bn: ['🎫', 'Buoni pasto', 'بونات أكل']};
 var KND = {d: ['🛵', 'Consegne', 'توصيل'], r: ['🛍️', 'Asporto', 'استلام'], t: ['🍽️', 'Tavoli', 'طاولات']};
 function kinds(s){ var z = {d: {n: 0, v: 0}, r: {n: 0, v: 0}, t: {n: 0, v: 0}}; Object.keys(s.types).forEach(function(t){ var g = z[kindT(t)]; g.n += s.types[t].n; g.v += s.types[t].v; }); return z; }

 /* ---------- الصفحة ---------- */
 function box(){
  var t = id('analyticsTab'), b = id('bpRp'); if(!t) return null;
  if(!b){ b = D.createElement('div'); b.id = 'bpRp'; b.className = 'no-print'; b.setAttribute('data-noar', '1'); b.innerHTML = '<div class="rq-0"></div><div class="rq-p"></div><div class="rq-n"></div><div class="rq-c"></div><div class="rq-b"></div>'; t.insertBefore(b, t.firstChild); b.addEventListener('click', tap); b.addEventListener('change', function(e){ if(e.target.type === 'date' && e.target.value) goDay(e.target.value); }); }
  return b;
 }
 function shown(){ var t = id('analyticsTab'); return !!t && !t.classList.contains('hidden'); }
 function label(){
  var r = S.range, last = new Date(r.end); last.setDate(last.getDate() - 1); var t = ymd(new Date()), y = new Date(); y.setDate(y.getDate() - 1); var a = ymd(r.start);
  if(S.mode === 'day') return [dt(a, {weekday: 'long', day: 'numeric', month: 'long'}), a === t ? L('Oggi', 'النهارده') : a === ymd(y) ? L('Ieri', 'امبارح') : a.slice(0, 4)];
  if(S.mode === 'week') return [r.start.toLocaleDateString(loc(), {day: 'numeric', month: 'short'}) + ' – ' + last.toLocaleDateString(loc(), {day: 'numeric', month: 'short'}), cur() ? L('Questa settimana', 'الأسبوع ده') : L('Settimana', 'أسبوع')];
  return [dt(a, {month: 'long', year: 'numeric'}), cur() ? L('Questo mese', 'الشهر ده') : L('Mese', 'شهر')];
 }
 function paint(){
  var on = !!api() && !!W.bpOrdSheet; R.classList.toggle('bp-rp', on && !S.old); R.classList.toggle('bp-rpo', on && S.old); if(!on) return;
  var w = box(); if(!w) return; w.dir = L('ltr', 'rtl'); S.lang = L('it', 'ar'); var $ = function(c){ return w.querySelector(c); };
  set($('.rq-0'), '<button type="button" class="bk" data-rq="old">' + bck() + '<span>' + L('Torna alla vista nuova', 'ارجع للشكل الجديد') + '</span></button>'); if(!S.range || S.old) return;
  var today = S.mode === 'day' && cur(), lb = label();
  set($('.rq-p'), [['day', L('Oggi', 'النهارده'), today], ['week', L('Settimana', 'الأسبوع'), S.mode === 'week'], ['month', L('Mese', 'الشهر'), S.mode === 'month'], ['cal', '📅 ' + L('Data', 'تاريخ'), S.mode === 'day' && !today]].map(function(x){ return '<button type="button" data-rq="' + x[0] + '" class="' + (x[2] ? 'on' : '') + '" aria-pressed="' + x[2] + '">' + x[1] + '</button>'; }).join(''));
  set($('.rq-n'), '<button type="button" data-rq="prev" aria-label="' + L('Periodo prima', 'اللي قبله') + '">' + bck() + '</button><button type="button" class="lb" data-rq="cal" aria-expanded="' + S.cal + '"><b>' + E(lb[0]) + '</b><small>' + E(lb[1]) + (S.busy ? ' · <i class="sp"></i>' + L('aggiorno…', 'بيحدّث…') : '') + '</small></button><button type="button" data-rq="next"' + (S.range.end > new Date() ? ' disabled' : '') + ' aria-label="' + L('Periodo dopo', 'اللي بعده') + '">' + fwd() + '</button><button type="button" data-rq="more" aria-label="' + L('Altro', 'المزيد') + '">⋯</button>');
  var c = ''; if(S.cal){ c = '<div class="ds">'; for(var i = 0; i < 14; i++){ var d = new Date(); d.setDate(d.getDate() - i); var k = ymd(d); c += '<button type="button" data-rq="d:' + k + '" class="' + (S.mode === 'day' && k === S.date ? 'on' : '') + '"><small>' + (i === 0 ? L('Oggi', 'النهارده') : i === 1 ? L('Ieri', 'امبارح') : dt(k, {weekday: 'short'})) + '</small><b>' + d.getDate() + '</b></button>'; } c += '</div><label><span>' + L('Un altro giorno', 'يوم تاني') + '</span><input type="date" max="' + ymd(new Date()) + '" value="' + E(S.date) + '"></label>'; }
  set($('.rq-c'), c); w.classList.toggle('cal', S.cal);
  set($('.rq-b'), S.v ? body() : skel());
 }
 function skel(){ return '<div class="sk a"></div><div class="ks">' + new Array(7).join('<div class="sk k"></div>') + '</div><div class="sk c"></div><p class="mu" role="status">' + L('Carico gli ordini di questo periodo…', 'بجيب أوردرات الفترة دي…') + '</p>'; }
 /* الفترة لسه شغالة = نقارنها بنفس الوقت من اللي قبلها، مش باليوم كله */
 function before(){
  var v = S.v; if(v.__cmp && v.__cmp.cur === cur()) return v.__cmp; var P = v.P, c = cur();
  if(c && v.prevList && v.prev){ var n = new Date(), x = new Date(n); if(v.mode === 'day') x.setDate(x.getDate() - 1); else if(v.mode === 'week') x.setDate(x.getDate() - 7); else { x = new Date(v.prev.start); x.setDate(n.getDate()); x.setHours(n.getHours(), n.getMinutes()); if(x > v.prev.end) x = v.prev.end; } P = api().compute(v.prevList.filter(function(o){ return new Date(bpEffTs(o)) < x; }), new Map(), v.prev); }
  return v.__cmp = {cur: c, P: P, t: v.mode === 'day' ? (c ? L('ieri a quest’ora', 'امبارح لحد دلوقتي') : L('giorno prima', 'اليوم اللي قبله')) : v.mode === 'week' ? (c ? L('settimana scorsa, finora', 'الأسبوع اللي فات لحد زي دلوقتي') : L('settimana prima', 'الأسبوع اللي قبله')) : c ? L('mese scorso, finora', 'الشهر اللي فات لحد زي النهارده') : L('mese prima', 'الشهر اللي قبله')};
 }
 function delta(a, b){ if(!b) return ''; var p = (a - b) / b * 100; return Math.abs(p) < .5 ? '<em class="z">=</em>' : '<em class="' + (p > 0 ? 'u' : 'd') + '"><bdi>' + (p > 0 ? '▲ +' : '▼ −') + Math.round(Math.abs(p)) + '%</bdi></em>'; }
 function kp(a, i, t, val, sub, cl){ return '<button type="button" class="kp ' + (cl || '') + '" data-rq="' + a + '"><span><i>' + i + '</i>' + t + '</span><b>' + val + '</b><small>' + (sub || '') + '</small></button>'; }
 function row(a, i, t, s, e){ return '<button type="button" class="rw" data-rq="' + a + '"><i>' + i + '</i><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span>' + (e ? '<strong>' + e + '</strong>' : '') + '<u>' + fwd() + '</u></button>'; }
 function pic(n){ var h = ''; try{ h = W.bpPicM ? bpPicM(n) : ''; }catch(e){} return h ? '<span class="bpp-b">' + h + '</span>' : ''; }
 function points(){
  var s = S.v.S, o = []; if(S.v.mode !== 'day') return Object.keys(s.days).sort().map(function(k){ var g = s.days[k], d = new Date(k + 'T12:00:00'); return {a: 'day:' + k, l: S.v.mode === 'week' ? d.toLocaleDateString(loc(), {weekday: 'short'}) : String(d.getDate()), v: g.v, n: g.n, t: dt(k, {weekday: 'long', day: 'numeric', month: 'long'})}; });
  var h = []; s.hours.forEach(function(x, i){ if(x.n) h.push(i); }); if(!h.length) return o; var a = h[0], b = h[h.length - 1]; if(b - a < 5){ a = Math.max(0, a - 1); b = Math.min(23, a + 6); }
  for(var i = a; i <= b; i++) o.push({a: 'h:' + i, l: String(i), v: s.hours[i].v, n: s.hours[i].n, t: i + ':00 – ' + (i + 1) % 24 + ':00'}); return o;
 }
 function chart(){
  var P = points(), mx = Math.max.apply(null, P.map(function(p){ return p.v; }).concat([1])), few = P.length <= 12, best = P.filter(function(p){ return p.v === mx; })[0]; if(!P.length) return '';
  return '<section class="cd"><h3>' + (S.v.mode === 'day' ? L('Incasso ora per ora', 'الدخل ساعة بساعة') : L('Incasso giorno per giorno', 'الدخل يوم بيوم')) + '</h3>' + (best && best.v ? '<p class="mu">' + L('Il massimo: ', 'الأعلى: ') + bd(best.t) + ' · ' + eur(best.v) + ' · ' + nOrd(best.n) + '</p>' : '') + '<div class="ch' + (few ? '' : ' many') + '">' + P.map(function(p, i){ return '<button type="button" data-rq="' + p.a + '"' + (p.n ? '' : ' disabled') + ' title="' + E(p.t) + ' · ' + p.n + ' · ' + p.v.toFixed(2) + ' €" aria-label="' + E(p.t) + ', ' + p.n + ', ' + p.v.toFixed(2) + ' €"><em>' + (p.v && (few || p === best) ? eu0(p.v) : '') + '</em><s style="height:' + (p.v ? Math.max(3, p.v / mx * 100).toFixed(1) : 0) + '%"></s><small>' + (few || i % 5 === 0 || i === P.length - 1 ? E(p.l) : '') + '</small></button>'; }).join('') + '</div></section>';
 }
 function body(){
  var v = S.v, s = v.S, C = before(), P = C.P, k = kinds(s), d = (DASH[S.key] || {}), tm = d.timing || {}, nv = d.new_vs_returning || {}, h = v.local ? '<p class="wn">⚠️ ' + L('Senza rete: vedi solo gli ordini salvati su questo dispositivo, possono mancarne.', 'مفيش نت: دي الأوردرات المحفوظة على الجهاز ده بس، وممكن تكون ناقصة.') + '</p>' : '';
  if(!s.total) return h + '<div class="no"><i>📭</i><b>' + L('Nessun ordine in questo periodo', 'مفيش أوردرات في الفترة دي') + '</b><small>' + L('Usa le frecce o scegli un’altra data.', 'استعمل السهمين أو اختار تاريخ تاني.') + '</small></div>';
  var py = ['cash', 'card', 'bn', 'app', 'due'].filter(function(x){ return s[x].n; });
  h += '<section class="hr"><button type="button" class="big" data-rq="all"><small>' + L('Incasso', 'الدخل') + '</small><b>' + eur(s.rev) + '</b><span>' + (P.rev ? delta(s.rev, P.rev) + ' ' + C.t + ': ' + eur(P.rev) : v.P.rev && C.cur ? (v.mode === 'day' ? L('ieri, tutto il giorno', 'امبارح، اليوم كله') : v.mode === 'week' ? L('settimana scorsa, tutta', 'الأسبوع اللي فات كله') : L('mese scorso, tutto', 'الشهر اللي فات كله')) + ': ' + eur(v.P.rev) : L('niente da confrontare', 'مفيش حاجة نقارن بيها')) + '</span></button><div class="br" aria-hidden="true">' + py.map(function(x){ return s[x].v > 0 ? '<s class="p-' + x + '" style="flex:' + s[x].v.toFixed(2) + '"></s>' : ''; }).join('') + '</div><div class="py">' + py.map(function(x){ return '<button type="button" data-rq="p:' + x + '" class="p-' + x + '"><small><i></i>' + L(PAY[x][1], PAY[x][2]) + '</small><b>' + eur(s[x].v) + '</b><small>' + nOrd(s[x].n) + '</small></button>'; }).join('') + '</div></section>';
  h += '<div class="ks">' + kp('all', '🧾', L('Ordini', 'الأوردرات'), s.n, P.n ? delta(s.n, P.n) + ' ' + L('prima ', 'كانوا ') + P.n : '') + kp('avg', '🎯', L('Media a ordine', 'متوسط الأوردر'), eur(s.avg), P.avg ? delta(s.avg, P.avg) + ' ' + L('prima ', 'كان ') + eur(P.avg) : '') +
   ['d', 'r', 't'].map(function(x){ return k[x].n ? kp('k:' + x, KND[x][0], L(KND[x][1], KND[x][2]), k[x].n, eur(k[x].v) + (x === 'd' && s.fees ? ' · ' + L('supplementi ', 'رسوم التوصيل ') + eur(s.fees) : '')) : ''; }).join('') +
   kp('canc', '✕', L('Annullati', 'ملغي'), s.canc, s.canc ? eur(s.cancV) + ' · ' + p1(s.cancRate) : L('nessuno', 'مفيش'), s.canc ? 'w' : '') +
   (tm.avg_to_ready != null ? kp('time', '⏱️', L('Pronto in', 'بيجهز في'), qt(Number(tm.avg_to_ready)) + ' ' + L('min', 'دقيقة'), (tm.late_over_30 || 0) + ' ' + L('oltre 30 min', 'فوق 30 دقيقة'), tm.late_over_30 ? 'w' : '') : '') + '</div>';
  h += chart();
  var pk = sorted(s.prods, 'qty');
  h += '<section class="cd"><h3>' + L('I più venduti', 'الأكتر مبيعًا') + '</h3>' + pk.slice(0, 5).map(function(n, i){ return '<button type="button" class="rw pr" data-rq="pr" data-v="' + E(n) + '">' + (pic(n) || '<i>' + (i + 1) + '</i>') + '<span><b>' + bd(n) + '</b><small>' + eur(s.prods[n].v) + '</small></span><strong>' + qt(s.prods[n].qty) + '×</strong><u>' + fwd() + '</u></button>'; }).join('') + '<button type="button" class="al" data-rq="prods">' + L('Tutti i prodotti', 'كل الأصناف') + ' (' + pk.length + ')</button></section>';
  var F = v.profit, fr = F ? F.rows.filter(function(r){ return r.has; }) : [], rv = fr.reduce(function(a, r){ return a + r.covRev; }, 0), co = fr.reduce(function(a, r){ return a + r.cost; }, 0), cat = sorted(s.cats, 'v'), cu = sorted(s.cust, 'v'), st = sorted(s.streets, 'n'), op = sorted(s.ops, 'v'), sz = Object.keys(s.sizes);
  h += '<section class="cd ls"><h3>' + L('Guarda dentro', 'ادخل جوّه') + '</h3>' + (W.bpServizio ? row('serv', '⏱️', L('Puntualità e velocità', 'المواعيد والسرعة'), L('consegne in orario, ritardi, giri, attesa', 'التوصيل في ميعاده، التأخير، الخروجات، الانتظار')) : '') + (v.mode !== 'day' ? row('days', '📅', L('Giorno per giorno', 'يوم بيوم'), L('incasso, contanti e carta di ogni giorno', 'الدخل والنقدي والبطاقة لكل يوم')) : '') +
   (fr.length ? row('gain', '💶', L('Guadagno dei prodotti', 'مكسب الأصناف'), L('ricavi meno ingredienti', 'الدخل ناقص تمن المكونات'), eur(rv - co)) : '') +
   (cat.length ? row('cats', '🍽️', L('Categorie e formati', 'الأقسام والمقاسات'), cn(cat[0]) + ' ' + p1(pct(s.cats[cat[0]].v, cat.reduce(function(a, c){ return a + s.cats[c].v; }, 0))), cat.length) : sz.length ? row('cats', '📏', L('Formati', 'المقاسات'), '') : '') +
   (cu.length ? row('custs', '👥', L('Clienti', 'الزباين'), nv['new'] != null || nv.returning != null ? L('nuovi ', 'جداد ') + (nv['new'] || 0) + ' · ' + L('abituali ', 'متعودين ') + (nv.returning || 0) : bd(s.cust[cu[0]].name), cu.length) : '') + (st.length ? row('strs', '📍', L('Vie delle consegne', 'شوارع التوصيل'), bd(st[0]) + ' · ' + s.streets[st[0]].n, st.length) : '') +
   row('stats', '🚦', L('Stato degli ordini', 'حالات الأوردرات'), '', '') + (op.length ? row('ops', '👤', L('Chi ha registrato', 'مين سجّل الأوردرات'), '', op.length) : '') + (W.bpBnRep && (v.mode === 'month' || s.bn.n) ? row('bnrep', '🎫', L('Buoni pasto del mese', 'بونات الشهر'), L('quanti, di che valore, giorno per giorno', 'كام بون وبكام، يوم بيوم')) : '') + (W.bpVoti ? row('voti', '⭐', L('Voti dei clienti', 'آراء الزباين'), L('pizza, fritti, consegna… uno per uno', 'البيتزا والبطاطس والتوصيل، كل قسم لوحده')) : '') + '</section>';
  return h;
 }

 /* ---------- الشاشات اللي تحت كل رقم ---------- */
 function hd(t, s){ return '<div class="ti0"><b>' + t + '</b><small>' + (s || '') + '</small></div>'; }
 function sum(l){ return l.reduce(function(a, o){ return a + Number(o.total || 0); }, 0); }
 function oRow(o, dated){
  var h = H(), k = kindT(o.order_type), x = !ok(o), w = new Date(bpEffTs(o)), t = w.toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}), pk = payOf(o);
  return '<button type="button" class="sx-r k-' + k + (x ? ' x' : '') + '" data-os-a="go" data-v="' + E(o.id) + '"><span class="t"><b>' + t + '</b><small>' + (dated ? w.toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit'}) : '#' + E(o.id)) + '</small></span><span class="m"><b>' + bd(o.customer_name || L('Cliente', 'زبون')) + '</b><small>' + h.KI[k] + ' ' + (k === 'd' && o.address ? bd(String(o.address).split(',')[0]) : h.kn(k)) + '</small></span><span class="e"><b>' + eur(o.total) + '</b><small>' + PAY[pk][0] + '</small></span></button>';
 }
 /* t عنوان، f فلتر، extra سطور فوق القايمة، big الأكبر الأول */
 function list(t, f, extra, big){
  var V = S.v, l = V.orders.filter(f); if(big) l = l.slice().sort(function(a, b){ return Number(b.total) - Number(a.total); }); else l = l.slice().reverse();
  l.forEach(function(o){ try{ var i = V.items.get(o.id); if(i && !itemsByOrder.get(o.id)) itemsByOrder.set(o.id, i); }catch(e){} });
  show(t, l, extra, label()[0], V.mode !== 'day');
 }
 /* نفس القايمة لأي شاشة تانية (الكاسا 426) */
 function show(t, l, extra, sub, dated){
  bpOrdSheet.push({v: 'x', rq: 1, n: 60, l: l, html: function(v){ return [hd(t, nOrd(l.length) + ' · ' + eur(sum(l)) + (sub ? ' · ' + E(sub) : '')), (extra || '') + (l.length ? l.slice(0, v.n).map(function(o){ return oRow(o, dated); }).join('') + (l.length > v.n ? '<button type="button" class="go" data-os-a="rqm">' + L('Mostra altri', 'هات كمان') + ' (' + (l.length - v.n) + ')</button>' : '') : '<p class="mu">' + L('Nessun ordine qui', 'مفيش أوردرات هنا') + '</p>')]; }, tap: function(a, x, b, v){ if(a === 'rqm'){ v.n += 100; bpOrdSheet.draw(); return; } if(a === 'rqd'){ bpOrdSheet.close(); goDay(x); return; } return false; }});
 }
 function bars(t, sub, rows, pre){ /* rows: [{a,v,i,t,s,e,p}] */
  bpOrdSheet.push({v: 'x', rq: 1, html: function(){ return [hd(t, sub || E(label()[0])), (pre ? pre() : '') + rows().map(function(r){ return '<button type="button" class="li rq-i" data-os-a="' + r.a + '" data-v="' + E(r.v) + '"' + (r.a === 'rq-' ? ' disabled' : '') + '>' + (r.i || '') + '<span><b>' + r.t + '</b><small>' + (r.s || '') + '</small>' + (r.p != null ? '<s><em style="width:' + Math.max(1, Math.min(100, r.p)).toFixed(1) + '%"></em></s>' : '') + '</span><strong>' + r.e + '</strong></button>'; }).join('')]; }, tap: sub2});
 }
 function has(f){ return function(o){ return ok(o) && its(o).some(function(i){ return real(i) && f(i); }); }; }
 function sub2(a, x){
  var s = S.v.S;
  if(a === 'rqpr') prod(x); else if(a === 'rqcat') list(cn(x), has(function(i){ return catOf(baseOf(i)) === x; }), note(qt(s.cats[x].qty) + ' ' + L('pezzi', 'قطعة'), s.cats[x].v));
  else if(a === 'rqsz') list(bd(x), has(function(i){ return (i.size || 'Normale') === x; }));
  else if(a === 'rqcu'){ var c = s.cust[x]; if(c.phone) bpOrdSheet.customer(c.phone, c.name); else list(bd(c.name), function(o){ return ok(o) && custOf(o) === x; }); }
  else if(a === 'rqstr') list('📍 ' + bd(x), function(o){ return ok(o) && api().isDeliv(o) && streetOf(o) === x; });
  else if(a === 'rqst') list(E(H().sar(x)), function(o){ return normStatus(o.status) === x; });
  else if(a === 'rqop') list('👤 ' + bd(x === 'Non indicato' ? L(x, 'مش معروف') : x), function(o){ return ok(o) && (o.created_by_email || 'Non indicato') === x; });
  else if(a === 'rqday') day(x); else if(a === 'rqsort'){ GS = x; bpOrdSheet.draw(); } else return false;
 }
 /* العدد والمبلغ دول للصنف نفسه، والإجمالي اللي في العنوان للأوردرات كلها */
 function note(n, v){ return '<div class="cd"><h4>' + L('Solo questa voce', 'البند ده لوحده') + '<span>' + n + ' · ' + eur(v) + '</span></h4></div>'; }
 function prod(n){
  var s = S.v.S, p = s.prods[n]; if(!p) return; var F = S.v.profit, g = F ? F.rows.filter(function(r){ return (r.name === n || (r.names && r.names[n])) && r.has; }) : [];
  list(bd(n), has(function(i){ return baseOf(i) === n; }), note(qt(p.qty) + '×', p.v) + (g.length ? '<div class="cd">' + g.map(function(r){ return '<h4>' + L('Guadagno', 'المكسب') + (r.size ? ' ' + bd(r.size) : '') + '<span>' + eur(r.unitProfit) + ' ' + L('l’uno', 'للواحدة') + ' · ' + p1(r.margin) + '</span></h4>'; }).join('') + '</div>' : ''));
 }
 function day(k){ list(dt(k, {weekday: 'long', day: 'numeric', month: 'long'}), function(o){ return ok(o) && dayOf(o) === k; }, '<button type="button" class="go" data-os-a="rqd" data-v="' + k + '">📊 ' + L('Apri il report di questo giorno', 'افتح تقرير اليوم ده') + '</button>'); }
 var GS = 'profit';
 function gain(){
  var F = S.v.profit, c = S.v.cost, l = F.rows.filter(function(r){ return r.has; }), no = F.rows.filter(function(r){ return !r.has; }), rv = l.reduce(function(a, r){ return a + r.covRev; }, 0), co = l.reduce(function(a, r){ return a + r.cost; }, 0);
  bars(L('Guadagno dei prodotti', 'مكسب الأصناف'), '', function(){ var z = l.slice().sort(function(a, b){ return GS === 'margin' ? a.margin - b.margin : b[GS] - a[GS]; }), mx = Math.max.apply(null, l.map(function(r){ return r.profit; }).concat([1])); return z.map(function(r){ var pn = S.v.S.prods[r.name] ? r.name : Object.keys(r.names || {}).filter(function(x){ return S.v.S.prods[x]; })[0]; return {a: pn ? 'rqpr' : 'rq-', v: pn || r.name, i: pic(r.name), t: bd(r.name) + (r.size ? ' <small class="in">' + bd(r.size) + '</small>' : ''), s: qt(r.covQty) + '× · ' + eur(r.unitProfit) + ' ' + L('l’uno', 'للواحدة') + ' · ' + L('margine ', 'هامش ') + p1(r.margin), e: eur(r.profit), p: r.profit / mx * 100}; }); }, function(){
   return '<div class="kp"><div><b>' + eur(rv - co) + '</b><small>' + L('guadagno', 'المكسب') + '</small></div><div><b>' + eur(co) + '</b><small>' + L('ingredienti', 'المكونات') + '</small></div><div><b>' + p1(pct(rv, F.totRev)) + '</b><small>' + L('incasso con ricetta', 'دخل له وصفة') + '</small></div></div><p class="mu">' + L('Ricavi meno il costo degli ingredienti delle ricette. Affitto, personale e gas non ci sono.', 'الدخل ناقص تمن المكونات اللي في الوصفات. الإيجار والموظفين والغاز مش محسوبين.') + '</p>' +
    (c ? '<div class="cd"><h4>' + L('Consumo registrato', 'استهلاك المخزن المتسجّل') + '<span>' + eur(c.used) + '</span></h4><h4>' + L('Acquisti del periodo', 'مشتريات الفترة') + '<span>' + eur(c.buy) + '</span></h4><h4>' + L('Ordini con scarico', 'أوردرات اتخصمت من المخزن') + '<span>' + c.cov + ' / ' + c.valid + '</span></h4></div>' : '') +
    (F.missCost.length ? '<p class="mu">⚠️ ' + L('Senza prezzo d’acquisto (il costo vero è più alto): ', 'من غير سعر شرا، فالتكلفة الحقيقية أعلى: ') + bd(F.missCost.join(', ')) + '</p>' : '') + (no.length ? '<p class="mu">ℹ️ ' + L('Senza ricetta: ', 'من غير وصفة: ') + bd(no.slice(0, 10).map(function(r){ return r.name; }).join(', ')) + (no.length > 10 ? '…' : '') + '</p>' : '') +
    '<div class="rq-s">' + [['profit', 'Guadagno', 'المكسب'], ['covQty', 'Pezzi', 'العدد'], ['margin', 'Margine più basso', 'أقل هامش']].map(function(x){ return '<button type="button" data-os-a="rqsort" data-v="' + x[0] + '" class="' + (GS === x[0] ? 'on' : '') + '">' + L(x[1], x[2]) + '</button>'; }).join('') + '</div>'; });
 }
 function open(a, el){
  var s = S.v && S.v.S, i = a.indexOf(':'), k = i < 0 ? a : a.slice(0, i), x = i < 0 ? '' : a.slice(i + 1); if(!s) return;
  var mk = function(m, f, act, tt, ss, ee){ return function(){ var ks = sorted(m, f), mx = ks.length ? m[ks[0]][f] : 1; return ks.slice(0, 200).map(function(n){ return {a: act, v: n, i: act === 'rqpr' ? pic(n) : '', t: tt(n), s: ss(m[n]), e: ee(m[n]), p: m[n][f] / mx * 100}; }); }; }, eV = function(g){ return eur(g.v); }, sN = function(g){ return nOrd(g.n); };
  if(k === 'serv') bpServizio.open(S.v, label()[0]); else if(k === 'voti') bpVoti.open(); else if(k === 'bnrep') bpBnRep.open(ymd(S.range.start).slice(0, 7)); else if(k === 'all') list(L('Tutti gli ordini', 'كل الأوردرات'), ok); else if(k === 'avg') list(L('Dal più grande', 'من الأكبر للأصغر'), ok, '<p class="mu">' + L('Media ', 'المتوسط ') + eur(s.avg) + ' = ' + eur(s.rev) + ' ÷ ' + s.n + '</p>', true);
  else if(k === 'p') list(PAY[x][0] + ' ' + L(PAY[x][1], PAY[x][2]), function(o){ return ok(o) && (x === 'bn' ? !!bpBn(o) : payOf(o) === x); }); else if(k === 'k') list(KND[x][0] + ' ' + L(KND[x][1], KND[x][2]), function(o){ return ok(o) && kindT(o.order_type) === x; });
  else if(k === 'canc') list(L('Annullati', 'ملغي'), function(o){ return !ok(o); }); else if(k === 'h') list(x + ':00 – ' + (Number(x) + 1) % 24 + ':00', function(o){ return ok(o) && hourOf(o) === Number(x); }); else if(k === 'day') day(x);
  else if(k === 'pr') prod(el.getAttribute('data-v')); else if(k === 'prods') bars(L('Prodotti venduti', 'الأصناف المباعة'), qt(s.pieces) + ' ' + L('pezzi', 'قطعة') + ' · ' + E(label()[0]), mk(s.prods, 'qty', 'rqpr', bd, function(g){ return eur(g.v); }, function(g){ return qt(g.qty) + '×'; }));
  else if(k === 'cats'){ var tot = Object.keys(s.cats).reduce(function(a, c){ return a + s.cats[c].v; }, 0); bars(L('Categorie e formati', 'الأقسام والمقاسات'), '', function(){ var n = Object.keys(s.sizes).reduce(function(a, z){ return a + s.sizes[z]; }, 0); return mk(s.cats, 'v', 'rqcat', function(c){ return cn(c); }, function(g){ return qt(g.qty) + ' ' + L('pezzi', 'قطعة') + ' · ' + p1(pct(g.v, tot)); }, eV)().concat(Object.keys(s.sizes).sort(function(a, b){ return s.sizes[b] - s.sizes[a]; }).map(function(z){ return {a: 'rqsz', v: z, i: '<i>📏</i>', t: bd(z), s: p1(pct(s.sizes[z], n)), e: qt(s.sizes[z]) + '×', p: pct(s.sizes[z], n)}; })); }); }
  else if(k === 'custs') bars(L('Clienti', 'الزباين'), '', mk(s.cust, 'v', 'rqcu', function(c){ return bd(s.cust[c].name); }, function(g){ return nOrd(g.n) + (g.phone ? ' · ' + bd(g.phone) : ''); }, eV)); else if(k === 'strs') bars(L('Vie delle consegne', 'شوارع التوصيل'), '', mk(s.streets, 'n', 'rqstr', bd, eV, function(g){ return g.n; }));
  else if(k === 'stats') bars(L('Stato degli ordini', 'حالات الأوردرات'), '', mk(s.status, 'n', 'rqst', function(c){ return E(H().sar(c)); }, eV, function(g){ return g.n; })); else if(k === 'ops') bars(L('Chi ha registrato', 'مين سجّل الأوردرات'), '', mk(s.ops, 'v', 'rqop', function(c){ return bd(c === 'Non indicato' ? L(c, 'مش معروف') : c); }, sN, eV));
  else if(k === 'days') bars(L('Giorno per giorno', 'يوم بيوم'), '', function(){ var ks = Object.keys(s.days).sort().filter(function(d){ return s.days[d].n || s.days[d].canc; }), mx = Math.max.apply(null, ks.map(function(d){ return s.days[d].v; }).concat([1])); return ks.map(function(d){ var g = s.days[d]; return {a: 'rqday', v: d, t: dt(d, {weekday: 'long', day: 'numeric', month: 'short'}), s: nOrd(g.n) + ' · 💵 ' + eur(g.cash) + ' · 💳 ' + eur(g.card) + (g.app ? ' · 📲 ' + eur(g.app) : '') + (g.canc ? ' · ✕ ' + g.canc : ''), e: eur(g.v), p: g.v / mx * 100}; }); });
  else if(k === 'gain') gain(); else if(k === 'time'){ var t = (DASH[S.key] || {}).timing || {}; bpOrdSheet.push({v: 'x', html: function(){ return [hd(L('Pronto in', 'بيجهز في'), E(label()[0])), '<div class="big">' + qt(Number(t.avg_to_ready)) + ' ' + L('min', 'دقيقة') + '<small>' + (t.late_over_30 || 0) + ' ' + L('ordini oltre 30 minuti', 'أوردر أخد أكتر من 30 دقيقة') + '</small></div><p class="mu">' + L('Tempo medio da quando l’ordine è registrato a quando lo segni pronto.', 'متوسط الوقت من تسجيل الأوردر لحد ما تعلّم إنه جاهز.') + '</p>']; }}); }
 }
 function more(){
  bpOrdSheet.push({v: 'x', html: function(){ var li = function(a, i, t, s){ return '<button type="button" class="li" data-os-a="' + a + '"><i>' + i + '</i><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span><u>' + fwd() + '</u></button>'; }; return [hd(L('Report', 'التقارير'), E(label()[0])), li('print', '🖨️', L('Stampa o PDF', 'اطبع أو PDF')) + li('csv', '⬇️', L('Esporta gli ordini', 'صدّر الأوردرات'), L('file CSV, si apre con Excel', 'ملف CSV يفتح في Excel')) + (W.bpReportOpen ? li('xls', '🎛️', L('Componi il report Excel', 'صمّم تقرير Excel'), L('personale, acquisti e chiusure', 'الموظفين والمشتريات والتقفيل')) : '') + li('ref', '🔄', L('Aggiorna', 'تحديث')) + li('old', '📒', L('Report completo di prima', 'التقرير القديم الكامل'))]; },
   tap: function(a){ if(['print', 'csv', 'xls', 'ref', 'old'].indexOf(a) < 0) return false; bpOrdSheet.close(); if(a === 'print') rpPrint(); else if(a === 'csv') rpCsv(); else if(a === 'xls') bpReportOpen('build'); else if(a === 'ref') loadAnalyticsData(); else { S.old = true; paint(); } }});
 }
 /* الفترة بتتغير من مكان واحد: RP في 059.12 */
 function go(m, d){ S.cal = false; var st = api().st; st.date = d; rpSetMode(m); }
 function goDay(d){ go('day', d); }
 function tap(e){
  var b = e.target.closest('[data-rq]'); if(!b) return; var a = b.getAttribute('data-rq'), t = ymd(new Date()); buzz();
  if(a === 'day') goDay(t); else if(a === 'week' || a === 'month') go(a, S.mode === a ? t : S.date || t); else if(a === 'prev' || a === 'next'){ S.cal = false; rpShift(a === 'prev' ? -1 : 1); }
  else if(a === 'cal'){ S.cal = !S.cal; paint(); } else if(a.indexOf('d:') === 0) goDay(a.slice(2)); else if(a === 'old'){ S.old = false; paint(); scrollTo(0, 0); } else if(a === 'more') more(); else open(a, b);
 }
 W.bpRpHook = function(ev, x){
  if(ev === 'load'){ S.mode = x.mode; S.date = x.date; S.range = x.range; S.key = kOf(x.mode, x.range); S.v = CACHE[S.key] || null; S.busy = true; }
  else if(ev === 'view'){ var k = kOf(x.mode, x.range); if(!x.local){ CACHE[k] = x; KEYS = KEYS.filter(function(z){ return z !== k; }).concat(k); if(KEYS.length > 12) delete CACHE[KEYS.shift()]; } if(k !== S.key) return; S.v = x; S.busy = false; }
  else if(ev === 'dash') DASH[x.mode + '|' + x.date] = x.d;
  paint();
 };
 W.bpRp2 = {state: S, paint: paint, list: show, day: goDay, week: function(d){ switchTab('analytics'); go('week', d); var n = 0, t = setInterval(function(){ if(++n > 60) return clearInterval(t); if(S.v && !S.busy && S.mode === 'week'){ clearInterval(t); W.bpServizio && bpServizio.open(S.v, label()[0]); } }, 250); }};
 /* التقرير القديم كان بيفضل فاضي لحد ما تدوس حاجة: دلوقتي بيحمّل أول ما يتفتح، وبيتحدّث لو عدّت دقيقة */
 var at = 0; function fresh(){ if(!api() || !W.loadAnalyticsData || R.classList.contains('bp-nototals') || Date.now() - at < 60000) return; at = Date.now(); loadAnalyticsData(); }
 if(typeof bpAddTabLayer === 'function') bpAddTabLayer(15, function(n, next){ var r = next(n); if(n === 'analytics') setTimeout(fresh, 0); return r; });
 (window.__bpNow = window.__bpNow || []).push([/^analytics$/, function(){ if(shown()) paint(); }]); /* b38.497: يترسم في نفس لحظة فتح القسم */
 W.__bpBack && W.__bpBack.push(function(){ if(!shown() || id('bpOs')) return false; if(S.cal){ S.cal = false; paint(); return true; } if(S.old){ S.old = false; paint(); return true; } return false; });
 setInterval(function(){ if(D.hidden || !shown()) return; if(!S.range) fresh(); if(S.lang !== L('it', 'ar') || !R.classList.contains(S.old ? 'bp-rpo' : 'bp-rp')) paint(); }, 1500);
 paint();
})();
