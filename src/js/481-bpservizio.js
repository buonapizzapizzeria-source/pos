/* ===== b38.524 · «المواعيد والسرعة» جوه التقارير =====
   نفس فترة التقرير (يوم / أسبوع / شهر) ونفس أوردراته (421). الأوقات من order_events وout_at / done_at / trip_no / called_at. قراية بس.
   الرقم بيتحسب على اللي وقته معروف بس، ومكتوب جنبه كام من كام: الأوردر اللي محدش داس له «في الطريق» مش بيتحسب متأخر ولا في ميعاده. */
(function(){
 'use strict';
 var W = window, D = document; if(W.bpServizio) return;
 var TOL = 10, V = null, X = null, tok = 0;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function med(a){ if(!a.length) return null; a = a.slice().sort(function(x, y){ return x - y; }); var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
 function mn(n){ return n == null ? '—' : '<bdi>' + Math.round(n) + '</bdi> ' + L('min', 'د'); }
 function pc(a, b){ return b ? Math.round(a / b * 100) : 0; }
 function ts(x){ var t = x ? Date.parse(x) : NaN; return isNaN(t) ? null : t; }
 function del(o){ return /consegna|domicilio/i.test(o.order_type || ''); }
 function due(o){
  if(o.is_scheduled && ts(o.scheduled_at)) return ts(o.scheduled_at); var m = /\[⏰ (\d\d?):(\d\d)/.exec(String(o.notes || '')), c = ts(o.created_at); if(!m || !c) return null;
  var d = new Date(c); d.setHours(+m[1], +m[2], 0, 0); var g = (d - c) / 36e5; if(g < -12) d.setDate(d.getDate() + 1); else if(g > 18) d.setDate(d.getDate() - 1); return +d; }
 async function events(l){ var M = {}, ids = l.map(function(o){ return o.id; }).filter(function(i){ return /^\d+$/.test(String(i)); }); for(var i = 0; i < ids.length; i += 150){ var r = await sb.from('order_events').select('order_id,to_status,at').in('order_id', ids.slice(i, i + 150)).in('to_status', ['Pronto', 'In consegna', 'Completato']).order('at', {ascending: true}).limit(1000); if(r.error) throw r.error; (r.data || []).forEach(function(e){ (M[e.order_id] = M[e.order_id] || []).push(e); }); } return M; }
 /* كل أوردر: خرج إمتى، وصل إمتى، اتأخر كام */
 function calc(l, M){
  var R = {d: [], out: [], late: [], trip: [], ready: [], sala: [], known: 0, trips: {}, H: {}, G: {}};
  l.forEach(function(o){
   if(normStatus(o.status) !== 'Completato') return; var ev = M[o.id] || [], c = ts(o.created_at), out = ts(o.out_at), dn = ts(o.done_at), pr = null;
   ev.forEach(function(e){ var t = ts(e.at); if(e.to_status === 'Pronto' && pr == null) pr = t; if(e.to_status === 'In consegna' && !o.out_at) out = t; if(e.to_status === 'Completato' && !o.done_at) dn = t; });
   if(o.call_no && ts(o.called_at) && c){ var w = (ts(o.called_at) - c) / 6e4; if(w >= 0 && w < 180) R.sala.push(w); }
   if(!del(o)){ if(pr && c && (pr - c) / 6e4 < 180 && !due(o)) R.ready.push((pr - c) / 6e4); return; }
   R.d.push(o); if(o.trip_no) (R.trips[o.trip_no] = R.trips[o.trip_no] || []).push(o); if(!out || !dn) return; R.out.push(o); var tr = (dn - out) / 6e4; if(tr < 1 || tr > 120) return; R.trip.push(tr);
   var u = due(o); if(u == null) return; var x = (dn - u) / 6e4; if(Math.abs(x) > 240) return; R.known++; var hr = new Date(u).getHours(), wd = new Date(bpEffTs(o)).getDay(); [[R.H, hr], [R.G, wd]].forEach(function(z){ var g = z[0][z[1]] = z[0][z[1]] || {n: 0, l: 0}; g.n++; if(x > TOL) g.l++; }); if(x > TOL) R.late.push({o: o, m: x});
  });
  R.late.sort(function(a, b){ return b.m - a.m; }); return R; }
 async function load(v){
  var my = ++tok; X = null; draw(); try{ var ok = function(o){ return normStatus(o.status) !== 'Annullato'; }, a = v.orders.filter(ok), b = (v.prevList || []).filter(ok), M = await events(a.concat(b)); if(my !== tok) return; X = {now: calc(a, M), was: b.length ? calc(b, M) : null}; }catch(e){ if(my !== tok) return; console.warn('[servizio]', e); X = {err: (e && e.message) || String(e)}; } draw(); }
 function draw(){ if(V && W.bpOrdSheet && bpOrdSheet.top() === V) bpOrdSheet.draw(); }
 function trend(a, b, t){ return '<em class="' + (a <= b ? 'g' : 'r') + '">' + t + '</em>'; }
 function kp(v, t, s){ return '<div class="sv-k"><small>' + t + '</small><b>' + v + '</b>' + (s ? '<span>' + s + '</span>' : '') + '</div>'; }
 function bars(o, name, ks){ ks = ks.filter(function(k){ return o[k]; }); if(ks.length < 2) return ''; return '<div class="sv-b">' + ks.map(function(k){ var g = o[k], p = pc(g.l, g.n); return '<button type="button" data-os-a="sv-' + name[0] + '" data-v="' + k + '"' + (g.l ? '' : ' disabled') + '><span>' + name[1](k) + '</span><i><b style="width:' + Math.max(p, g.l ? 4 : 0) + '%"></b></i><strong><bdi>' + g.l + '/' + g.n + '</bdi></strong></button>'; }).join('') + '</div>'; }
 function dow(k){ return new Date(2026, 1, 1 + +k, 12).toLocaleDateString(L('it-IT', 'ar-EG'), {weekday: 'long'}); }
 function say(r){ /* جملة واحدة: فين المشكلة */
  if(r.known < 8) return L('Pochi dati per un giudizio: servono almeno 8 consegne con orario, partenza e arrivo.', 'البيانات قليلة على الحكم: لازم 8 توصيلات على الأقل ليهم ميعاد وخروج ووصول.');
  var w = Object.keys(r.H).filter(function(k){ return r.H[k].n >= 4; }).sort(function(a, b){ return r.H[b].l / r.H[b].n - r.H[a].l / r.H[a].n; })[0]; if(!w || !r.H[w].l) return L('Consegne in orario in tutte le fasce.', 'التوصيل في ميعاده في كل الساعات.');
  return L('L’ora più difficile è tra le ', 'أصعب ساعة هي من ') + '<bdi>' + w + ':00</bdi>' + L(' e le ', ' لـ') + '<bdi>' + (+w + 1) % 24 + ':00</bdi>: ' + L('in ritardo ', 'اتأخر ') + '<bdi>' + r.H[w].l + '/' + r.H[w].n + '</bdi>.'; }
 function html(){
  var h = '<div class="ti0"><b>⏱️ ' + L('Puntualità e velocità', 'المواعيد والسرعة') + '</b><small>' + E(V.sub) + '</small></div>'; if(!X) return [h, '<p class="mu" role="status">' + L('Calcolo…', 'بحسب…') + '</p>']; if(X.err) return [h, '<p class="mu">' + L('Non riesco a leggere i tempi: ', 'مش قادر أقرا الأوقات: ') + E(X.err) + '</p>'];
  var r = X.now, p = X.was, ok = r.known - r.late.length, b = '<div class="sv">', T = Object.keys(r.trips), nt = T.reduce(function(a, k){ return a + r.trips[k].length; }, 0);
  if(!r.d.length) b += '<p class="mu">' + L('Nessuna consegna in questo periodo.', 'مفيش توصيلات في الفترة دي.') + '</p>';
  else {
   b += '<section class="sv-h ' + (!r.known ? '' : pc(ok, r.known) >= 80 ? 'g' : pc(ok, r.known) >= 60 ? 'y' : 'r') + '"><small>' + L('Consegne arrivate in orario', 'توصيلات وصلت في ميعادها') + '</small><b>' + (r.known ? pc(ok, r.known) + '%' : '—') + '</b><span>' + (r.known ? '<bdi>' + ok + '</bdi> ' + L('su ', 'من ') + '<bdi>' + r.known + '</bdi>' + L(', entro ' + TOL + ' minuti dall’orario', '، بحد أقصى ' + TOL + ' دقايق بعد الميعاد') : L('mancano gli orari di partenza e arrivo', 'ناقص وقت الخروج والوصول')) + '</span>' + (p && p.known >= 5 && r.known >= 5 ? '<span>' + L('periodo prima: ', 'الفترة اللي قبلها: ') + trend(pc(p.known - p.late.length, p.known), pc(ok, r.known), pc(p.known - p.late.length, p.known) + '%') + '</span>' : '') + '</section><p class="sv-s">' + say(r) + '</p>';
   if(r.known < r.d.length * .7) b += '<p class="sv-n">' + L('Orario noto per ', 'الوقت معروف لـ') + '<bdi>' + r.known + '</bdi> ' + L('consegne su ', 'توصيلة من ') + '<bdi>' + r.d.length + '</bdi>. ' + L('Se il fattorino preme «Partito» e «Consegnato» il numero diventa preciso.', 'لو السواق داس «خرجت» و«تم التسليم» الرقم يبقى دقيق.') + '</p>';
   if(r.late.length) b += '<button type="button" class="ch-b" data-os-a="sv-late">' + L('Vedi i ' + r.late.length + ' in ritardo', 'شوف المتأخرين (' + r.late.length + ')') + '</button>';
   b += '<div class="sv-g">' + kp(mn(med(r.trip)), L('Dal locale alla porta', 'من المحل للباب'), p && p.trip.length > 4 ? L('prima ', 'كان ') + mn(med(p.trip)) : L('tempo tipico', 'الوقت المعتاد')) + kp(mn(med(r.late.map(function(x){ return x.m; }))), L('Quanto ritardo, quando c’è', 'اللي بيتأخر، بيتأخر قد إيه'), '') + (T.length ? kp('<bdi>' + T.length + '</bdi>', L('Giri', 'خروجات'), (nt / T.length).toFixed(1).replace('.', ',') + ' ' + L('consegne a giro', 'توصيلة في الخروجة')) : '') + '</div>';
   var hb = bars(r.H, ['h', function(k){ return '<bdi>' + k + ':00</bdi>'; }], Object.keys(r.H).sort(function(a, c){ return (a < 6 ? +a + 24 : +a) - (c < 6 ? +c + 24 : +c); })), gb = bars(r.G, ['g', dow], ['1', '2', '3', '4', '5', '6', '0']);
   if(hb) b += '<h4>' + L('In ritardo, ora per ora', 'المتأخر، ساعة بساعة') + '</h4>' + hb; if(gb) b += '<h4>' + L('In ritardo, per giorno', 'المتأخر، يوم بيوم') + '</h4>' + gb;
  }
  if(r.ready.length || r.sala.length) b += '<h4>' + L('Al banco', 'في المحل') + '</h4><div class="sv-g">' + (r.ready.length ? kp(mn(med(r.ready)), L('Ritiro pronto in', 'الاستلام بيجهز في'), L('da ' + r.ready.length + ' ordini', 'من ' + r.ready.length + ' أوردر')) : '') + (r.sala.length ? kp(mn(med(r.sala)), L('Attesa in sala', 'انتظار الصالة'), L('da ' + r.sala.length + ' numeri', 'من ' + r.sala.length + ' رقم')) : '') + '</div>';
  return [h, b + '</div>'];
 }
 function show(t, l){ var m = {}; X.now.late.forEach(function(x){ m[x.o.id] = Math.round(x.m); }); bpRp2.list(t, l.map(function(x){ return x.o; }), '<p class="mu">' + L('Dal ritardo più grande: ', 'من الأكبر تأخير: ') + l.slice(0, 6).map(function(x){ return '<bdi>#' + E(x.o.id) + ' +' + m[x.o.id] + '</bdi>'; }).join(' · ') + ' ' + L('min', 'دقيقة') + '</p>', V.sub, true); }
 function tap(a, v){ if(String(a).slice(0, 3) !== 'sv-') return false; a = a.slice(3); var l = X.now.late; if(a === 'late') return void show(L('Consegne in ritardo', 'توصيلات متأخرة'), l); if(a === 'h') return void show(L('In ritardo, ore ', 'المتأخر، الساعة ') + v + ':00', l.filter(function(x){ return new Date(due(x.o)).getHours() === +v; })); if(a === 'g') return void show(L('In ritardo, ', 'المتأخر، ') + dow(v), l.filter(function(x){ return new Date(bpEffTs(x.o)).getDay() === +v; })); return false; }
 function open(v, sub){ if(!W.bpOrdSheet || !v) return; V = {v: 'x', sub: sub || '', html: html, tap: tap}; bpOrdSheet.push(V); load(v); }
 /* الاتنين والتلات: تذكير واحد بأرقام الأسبوع اللي فات (في الجرس، ساكت) */
 function week(){ var d = new Date(), w = d.getDay(); if(W.BP_ROLE !== 'manager' || (w !== 1 && w !== 2) || !W.bpRp2 || !bpRp2.week || D.documentElement.classList.contains('bp-nototals')) return null; d.setDate(d.getDate() - (w === 1 ? 1 : 2)); return toLocalDateStr(d); }
 W.bpServizio = {open: open, week: week, _c: calc, _due: due};
})();
