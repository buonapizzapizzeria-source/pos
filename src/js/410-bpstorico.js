/* ===== b38.464 · صفحة الأوردرات القديمة (Storico) + «شاشة الأوردر» =====
   1) فوق سطر يوم واحد + إجمالي + فلاتر؛ التقويم والتفاصيل والبحث مطويين ويفتحوا بدوسة. المنطق القديم (059.10 / 121 / 327) شغال زي ما هو تحت.
   2) دوسة على أي أوردر = شاشة من تحت (زي أندرويد): زراير حسب حالته، وكل زرار يفتح شاشته ويرجع لنفس المكان.
   3) bpOrdSheet.open(id) و bpCustProfile(phone): نفس الشاشتين من أي مكان. الرجوع للشكل القديم على الجهاز: localStorage.bp_st_ui='0' */
(function(){
 'use strict';
 if(window.__bpSx) return; window.__bpSx = 1;
 var D = document, R = D.documentElement, W = window;
 function off(){ try{ return localStorage.getItem('bp_st_ui') === '0'; }catch(e){ return false; } }
 if(off()) return;
 function id(x){ return D.getElementById(x); }
 function $(s, r){ return (r || D).querySelector(s); }
 function $$(s, r){ return [].slice.call((r || D).querySelectorAll(s)); }
 function L(it, ar){ return W.bpL ? bpL(it, ar) : it; }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function set(el, h){ if(el && el.__h !== h){ el.__h = h; el.innerHTML = h; } }
 function eur(n){ return (Number(n) || 0).toFixed(2).replace('.', ',') + ' €'; }
 function bd(s){ return '<bdi>' + esc(s) + '</bdi>'; }
 function key(p){if(window.bpPlatPhone&&bpPlatPhone(p))return ''; return String(p || '').replace(/\D+/g, '').replace(/^(00)?39(\d{9,10})$/, '$2'); }
 function toast(t, bad){ try{ bpFlash(t, bad); }catch(e){} }
 function buzz(){ try{ navigator.vibrate && navigator.vibrate(8); }catch(e){} }
 function staff(){ return W.BP_ROLE === 'manager' || W.BP_ROLE === 'cashier'; }
 function loc(){ return L('it-IT', 'ar-EG-u-nu-latn'); }
 function dstr(d){ return toLocalDateStr(d); }
 function kind(o){ if(W.bpTableNo && bpTableNo(o)) return 't'; var t = String(o.order_type || '').toLowerCase(); return /consegna|domicilio/.test(t) ? 'd' : /tavolo/.test(t) ? 't' : 'r'; }
 var KI = {d: '🛵', r: '🛍️', t: '🍽️'}, KF = {d: 'domicilio', r: 'ritiro', t: 'tavolo'};
 function kn(k){ return {d: L('Consegna', 'توصيل'), r: L('Asporto', 'استلام'), t: L('Tavolo', 'طاولة')}[k]; }
 function payk(o){ var p = String(o.payment_method || '').toLowerCase(); return p.indexOf('da pagare') >= 0 ? 'due' : p.indexOf('contanti') >= 0 ? 'cash' : p.indexOf('carta') >= 0 ? 'card' : 'other'; }
 var PI = {cash: '💵', card: '💳', other: '📲', due: '🕓'};
 function pn(k){ return {cash: L('Contanti', 'نقدي'), card: L('Carta', 'بطاقة'), other: L('App', 'تطبيقات'), due: L('Da pagare', 'لسه ما دفعش')}[k]; }
 function paid(o){ try{ return !!splitTimeAndNotes(o.notes).paid; }catch(e){ return false; } }
 function note(o){ try{ return splitTimeAndNotes(o.notes).cleanNotes || ''; }catch(e){ return ''; } }
 function st(o){ return normStatus(o.status); }
 var SA = {'Nuovo': 'جديد', 'In preparazione': 'بيتحضّر', 'Pronto': 'جاهز', 'In consegna': 'في الطريق', 'Completato': 'خلص', 'Annullato': 'ملغي'};
 function sar(s, it){ return L(it || s, SA[s] || it || s); }
 function stl(o){ return sar(st(o), stl0(o)); }
 function stl0(o){ try{ return bpStLabel(o, st(o)).lab; }catch(e){ return st(o); } }
 function when(o){
  var s = o.is_scheduled && o.scheduled_at ? new Date(o.scheduled_at) : new Date(o.created_at), t = '';
  try{ t = getOrderUrgencyMeta(o).timeLabel; }catch(e){}
  return {d: s, t: /^\d{1,2}:\d{2}$/.test(String(t)) ? t : s.toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'})};
 }
 function itemsOf(o){ return (itemsByOrder.get(o.id) || itemsByOrder.get(Number(o.id)) || []).filter(function(i){ try{ return !bpIsSvc(i.product_name); }catch(e){ return true; } }); }
 function pieces(o){
  var n = {}, I = [['pizza', '🍕'], ['panino', '🥙'], ['box', '🥡'], ['dolce', '🍰'], ['fritto', '🍟'], ['bevanda', '🥤']];
  itemsOf(o).forEach(function(it){ var w = {k: 'panino'}; try{ w = bpWorkCat(it); }catch(e){} var k = w.panz ? 'fritto' : w.box ? 'box' : w.k; if(k === 'bustina') return; if(!I.some(function(x){ return x[0] === k; })) k = 'panino'; n[k] = (n[k] || 0) + Number(it.quantity || 1); });
  return I.filter(function(x){ return n[x[0]]; }).map(function(x){ return x[1] + n[x[0]]; }).join(' ');
 }
 function clean(n){ try{ return bpCleanNotes(n); }catch(e){ return String(n || ''); } }

 /* ---------- الشكاوى مربوطة بالأوردر ---------- */
 var RC = {}, rcAt = 0;
 async function recs(force){
  if(!staff() || typeof sb === 'undefined' || !sb) return RC; if(!force && Date.now() - rcAt < 60000) return RC; rcAt = Date.now();
  try{ var r = await sb.from('customer_complaints').select('id,order_id,status').neq('status', 'rejected_abuse').order('created_at', {ascending: false}).limit(1000); if(!r.error){ var m = {}; (r.data || []).forEach(function(c){ if(c.order_id && !m[c.order_id]) m[c.order_id] = c; }); RC = m; W.bpStor.rec = m; } }catch(e){}
  return RC;
 }
 W.bpStor = Object.assign(W.bpStor || {}, {rec: RC, recs: recs, on: function(){ paint(); rows(); }});

 /* ---------- فوق ---------- */
 var openP = '', T = function(){ return id('allTab'); };
 function vis(){ var t = T(); return !!t && !t.classList.contains('hidden'); }
 var SV = {s: '<path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4"/>', p: '<path d="M9 5l7 7-7 7"/>', n: '<path d="M15 5l-7 7 7 7"/>', m: '<circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>'};
 function ic(n){ return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + SV[n] + '</svg>'; }
 function build(){
  var t = T(), w = id('bpSx'); if(!t || !W.bpStor.go) return null;
  if(!w){
   w = D.createElement('div'); w.id = 'bpSx'; w.className = 'no-print';
   w.innerHTML = '<div class="sx-1" data-noar="1"></div><div class="sx-q"></div><div class="sx-cal"><div class="sx-cq" data-noar="1"></div></div><button type="button" class="sx-tot" data-noar="1" data-sx="tot"></button><div class="sx-det"><div class="sx-db" data-noar="1"></div></div><div class="sx-f" data-noar="1"></div><div class="sx-more"></div>';
   t.insertBefore(w, t.firstChild); $('.sx-q', w).appendChild(id('storSearch')); $('.sx-cal', w).insertBefore(id('storBar'), $('.sx-cq', w)); w.addEventListener('click', tap);
   R.classList.add('bp-sx'); recs().then(function(){ paint(); rows(); });
  }
  var ps = id('bpPendStrip'); if(ps && ps.parentNode !== $('.sx-det', w)) $('.sx-det', w).appendChild(ps);
  var ac = id('bpAccAll'); if(ac && !ac.open) ac.open = true;
  return w;
 }
 function type(){ var b = $('#bpfBar_storico [data-f].on'); return b ? b.getAttribute('data-f') : 'all'; }
 function dayName(k){
  var d = new Date(k + 'T12:00:00'), t = new Date(), y = new Date(); y.setDate(y.getDate() - 1); var s = d.toLocaleDateString(loc(), {weekday: 'long', day: 'numeric', month: 'long'});
  return [s.charAt(0).toUpperCase() + s.slice(1), k === dstr(t) ? L('Oggi', 'النهارده') : k === dstr(y) ? L('Ieri', 'امبارح') : String(d.getFullYear())];
 }
 function paint(){
  if(!vis()) return; var w = build(); if(!w) return; var A = W.bpStor, q = A.searching(), raw = (W.__storRaw || {}).all || [], ok = raw.filter(function(o){ return st(o) !== 'Annullato'; }), dn = dayName(A.sel());
  w.dir = L('ltr', 'rtl'); w.classList.toggle('q', q); ['cal', 'tot', 'find', 'more'].forEach(function(p){ w.classList.toggle('o-' + p, openP === p || (p === 'find' && q)); }); T().classList.toggle('sx-mo', openP === 'more');
  set($('.sx-1', w), '<button type="button" class="ar" data-sx="prev" aria-label="' + L('Giorno prima', 'اليوم اللي قبله') + '">' + ic(L('n', 'p')) + '</button><button type="button" class="dy" data-sx="cal" aria-expanded="' + (openP === 'cal') + '"><b>' + esc(dn[0]) + '</b><small>' + dn[1] + ' · 📅 ▾</small></button><button type="button" class="ar" data-sx="next"' + (A.sel() >= dstr(new Date()) ? ' disabled' : '') + ' aria-label="' + L('Giorno dopo', 'اليوم اللي بعده') + '">' + ic(L('p', 'n')) + '</button><button type="button" class="ib' + (openP === 'find' || q ? ' on' : '') + '" data-sx="find" aria-label="' + L('Cerca', 'دوّر') + '">' + ic('s') + '</button><button type="button" class="ib' + (openP === 'more' ? ' on' : '') + '" data-sx="more" aria-label="' + L('Altro', 'المزيد') + '">' + ic('m') + '</button>');
  set($('.sx-cq', w), '<button type="button" data-sx="d0">' + L('Oggi', 'النهارده') + '</button><button type="button" data-sx="d1">' + L('Ieri', 'امبارح') + '</button><button type="button" data-sx="d7">' + L('Una settimana fa', 'من أسبوع') + '</button>');
  var sum = function(l){ return l.reduce(function(s, o){ return s + (Number(o.total) || 0); }, 0); }, tot = sum(ok), P = ['cash', 'card', 'other', 'due'].map(function(k){ var l = ok.filter(function(o){ return payk(o) === k; }); return {k: k, n: l.length, e: sum(l)}; });
  var pend = ok.filter(function(o){ return st(o) !== 'Completato'; }).length;
  set($('.sx-tot', w), '<span class="r"><b>' + eur(tot) + '</b><span>' + ok.length + ' ' + (q ? L('trovati', 'نتيجة') : L('ordini', 'أوردر')) + (ok.length ? ' · ' + L('media ', 'المتوسط ') + eur(tot / ok.length) : '') + (pend ? ' · <u><bdi>' + pend + ' ' + L('aperti', 'لسه مفتوح') + '</bdi></u>' : '') + '</span><i>▾</i></span><span class="bar">' + P.map(function(p){ return p.e > 0 ? '<s class="p-' + p.k + '" style="flex:' + p.e.toFixed(2) + '"></s>' : ''; }).join('') + '</span>');
  if(openP === 'tot'){
   var H = {}, mx = 1; ok.forEach(function(o){ var h = parseInt(when(o).t, 10); if(!isNaN(h)){ H[h] = (H[h] || 0) + 1; mx = Math.max(mx, H[h]); } });
   var hs = Object.keys(H).map(Number).sort(function(a, b){ return a - b; }), all = []; if(hs.length) for(var h = hs[0]; h <= hs[hs.length - 1]; h++) all.push(h);
   set($('.sx-db', w), '<div class="g">' + P.filter(function(p){ return p.n; }).map(function(p){ return '<div class="p-' + p.k + '"><small>' + PI[p.k] + ' ' + pn(p.k) + '</small><b>' + eur(p.e) + '</b><span>' + p.n + '</span></div>'; }).join('') + ['d', 'r', 't'].map(function(k){ var l = ok.filter(function(o){ return kind(o) === k; }); return l.length ? '<div><small>' + KI[k] + ' ' + kn(k) + '</small><b>' + eur(sum(l)) + '</b><span>' + l.length + '</span></div>' : ''; }).join('') + '</div>' + (all.length > 1 && !q ? '<h5>' + L('Ordini per ora', 'الأوردرات في كل ساعة') + '</h5><div class="hh">' + all.map(function(h){ var n = H[h] || 0; return '<span><em>' + (n || '') + '</em><i style="height:' + Math.round(n / mx * 52) + 'px"></i><small>' + h + '</small></span>'; }).join('') + '</div>' : ''));
  }
  var ty = type(), pf = A.pay(), c = {d: 0, r: 0, t: 0, ann: 0, rec: 0}; raw.forEach(function(o){ c[kind(o)]++; if(st(o) === 'Annullato') c.ann++; if(RC[o.id]) c.rec++; });
  function ch(a, i, t, n, on, cl){ return n || on ? '<button type="button" data-sx="' + a + '" class="' + (cl || '') + (on ? ' on' : '') + '" aria-pressed="' + !!on + '">' + (i ? '<i>' + i + '</i>' : '') + '<span>' + t + '</span><b>' + n + '</b></button>' : ''; }
  var pc = (W.__storRaw || {}).pay;
  set($('.sx-f', w), ch('t:all', '', L('Tutti', 'الكل'), raw.length, ty === 'all' && (q || pf === 'all')) + ['d', 'r', 't'].map(function(k){ return ch('t:' + KF[k], KI[k], kn(k), c[k], ty === KF[k]); }).join('') + (pc && !q ? '<hr>' + ['cash', 'card', 'other', 'due'].map(function(k){ return ch('p:' + k, PI[k], pn(k), pc[k], pf === k); }).join('') + ch('p:rec', '⚠️', L('Reclami', 'شكاوى'), c.rec, pf === 'rec', 'w') + ch('p:ann', '✕', L('Annullati', 'ملغي'), c.ann, pf === 'ann', 'w') : ''));
  var i = id('storQ'), ph = L('Nome, telefono, via, n°, pizza, nota, ieri…', 'اسم، تليفون، شارع، رقم، بيتزا، ملاحظة، امبارح…'); if(i && i.placeholder !== ph) i.placeholder = ph;
 }
 function shift(n){ var d = new Date(W.bpStor.sel() + 'T12:00:00'); d.setDate(d.getDate() + n); W.bpStor.go(dstr(d)); }
 function tap(e){
  if(e.target.closest('#stGrid [data-d]')){ openP = ''; setTimeout(paint, 0); return; }
  var b = e.target.closest('[data-sx]'); if(!b) return; var a = b.getAttribute('data-sx'); buzz();
  if(a === 'prev') shift(-1); else if(a === 'next') shift(1);
  else if(a.charAt(0) === 'd' && a.length === 2){ var d = new Date(); d.setDate(d.getDate() - Number(a.charAt(1))); openP = ''; W.bpStor.go(dstr(d)); }
  else if(a.indexOf('t:') === 0){ var t = a.slice(2); if(t !== 'all' && type() === t) t = 'all'; var x = $('#bpfBar_storico [data-f="' + t + '"]'); if(x) x.click(); if(a === 't:all' && !W.bpStor.searching() && W.bpStor.pay() !== 'all') W.bpStor.setPay('all'); }
  else if(a.indexOf('p:') === 0){ var p = a.slice(2); W.bpStor.setPay(W.bpStor.pay() === p ? 'all' : p); }
  else if(a === 'find' && W.bpStor.searching()){ openP = ''; W.bpStor.go(W.bpStor.sel()); }
  else { openP = openP === a ? '' : a; if(openP === 'find'){ paint(); var q = id('storQ'); if(q) q.focus(); } }
  paint();
 }

 /* ---------- الصفوف ---------- */
 function find(i, S){ var f = function(l){ return (l || []).filter(function(o){ return String(o.id) === String(i); })[0]; }; return (S && S[i]) || f(W.__storList) || (typeof orders !== 'undefined' ? f(orders) : null); }
 function hit(o){ var tk = W.__storTok; if(!tk || !tk.length) return ''; var l = itemsOf(o).filter(function(i){ var n = String(i.product_name || '').toLowerCase(); return tk.some(function(t){ return t.length > 2 && n.indexOf(t) >= 0; }); }).map(function(i){ return i.quantity + '× ' + clean(i.product_name); }), nt = note(o); if(nt && tk.some(function(t){ return t.length > 2 && nt.toLowerCase().indexOf(t) >= 0; })) l.push('📝 ' + nt); return l.slice(0, 2).join(' · '); }
 function rowHtml(o, q){
  var k = kind(o), w = when(o), s = st(o), h = q ? hit(o) : '', pk = payk(o);
  return '<span class="t"><b>' + w.t + '</b><small>' + (q ? w.d.toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit'}) : '#' + o.id) + '</small></span><span class="m"><b>' + bd(bpNm(o, true)) + '</b><small>' + KI[k] + ' ' + (k === 'd' && o.address ? bd(String(o.address).split(',')[0]) : k === 't' && W.bpTableNo && bpTableNo(o) ? kn(k) + ' ' + bpTableNo(o) : kn(k)) + '</small>' + (h ? '<small class="h">' + bd(h) + '</small>' : '') + '</span><span class="e"><b>' + eur(o.total) + '</b><small>' + PI[pk] + ' <bdi>' + pieces(o) + '</bdi></small></span>' + (s !== 'Completato' || RC[o.id] ? '<span class="g">' + (s !== 'Completato' ? '<em class="s-' + (s === 'Annullato' ? 'x' : 'o') + '">' + esc(stl(o)) + '</em>' : '') + (RC[o.id] ? '<em class="s-w">⚠️ ' + (RC[o.id].status === 'open' ? L('Reclamo aperto', 'شكوى مفتوحة') : L('Reclamo', 'شكوى')) + '</em>' : '') + '</span>' : '');
 }
 function rows(){
  var box = id('allOrders'); if(!box || !vis()) return; var q = !!(W.bpStor.searching && W.bpStor.searching());
  $$(':scope>.order', box).forEach(function(c){ var o = find(bpOrderKey(c)), r = c.__sx; if(!o) return; if(!r || r.parentNode !== c){ r = c.__sx = D.createElement('button'); r.type = 'button'; r.className = 'sx-r'; r.setAttribute('data-noar', '1'); c.insertBefore(r, c.firstChild); } r.setAttribute('data-os', o.id); r.dir = L('ltr', 'rtl'); r.className = 'sx-r k-' + kind(o) + (st(o) === 'Annullato' ? ' x' : ''); set(r, rowHtml(o, q)); });
 }

 /* ---------- شاشة الأوردر ---------- */
 var box = null, SK = [], CA = {};
 function cur(){ return SK[SK.length - 1]; }
 function open(v){
  if(box && !box.isConnected){ box = null; SK = []; } /* b38.473: لو حد شالها من برّه */
  if(!box){
   box = D.createElement('div'); box.id = 'bpOs'; box.className = 'no-print'; box.setAttribute('data-noar', '1'); box.innerHTML = '<div class="bx" role="dialog" aria-modal="true"><div class="gr"></div><div class="hd"></div><div class="bd"></div></div>'; if(id('bpCcAdm')) box.classList.add('ov'); D.body.appendChild(box); R.classList.add('bp-os');
   box.addEventListener('click', onTap); drag();
  }
  SK.push(v); draw(1);
 }
 function shut(){ if(!box) return; box.remove(); box = null; SK = []; R.classList.remove('bp-os'); }
 function back(){ if(SK.length > 1){ SK.pop(); draw(1); } else shut(); }
 function drag(){
  var b = $('.bx', box), y0 = 0, dy = 0, on = false;
  b.addEventListener('touchstart', function(e){ on = !!e.target.closest('.gr,.hd') && !e.target.closest('button'); y0 = e.touches[0].clientY; dy = 0; }, {passive: true});
  b.addEventListener('touchmove', function(e){ if(!on) return; dy = Math.max(0, e.touches[0].clientY - y0); b.style.transform = 'translateY(' + dy + 'px)'; }, {passive: true});
  b.addEventListener('touchend', function(){ if(!on) return; on = false; b.style.transform = ''; if(dy > 110) shut(); });
 }
 function draw(top){
  if(!box) return; var v = cur(), o = v.id ? find(v.id, CA) : null, P = v.v === 'x' ? v.html(v) : v.v === 'cust' ? cust(v) : !o ? ['…', '<p class="mu">' + L('Carico…', 'بيحمّل…') + '</p>'] : v.v === 'pay' ? payV(o) : v.v === 'rate' ? rateV(o, v) : v.v === 'st' ? stV(o) : ordV(o, v);
  $('.bx', box).dir = L('ltr', 'rtl');
  set($('.hd', box), '<button type="button" class="x" data-os-a="back" aria-label="' + (SK.length > 1 ? L('Indietro', 'رجوع') : L('Chiudi', 'اقفل')) + '">' + (SK.length > 1 ? ic(L('n', 'p')) : '✕') + '</button>' + P[0]); set($('.bd', box), P[1]); if(top) $('.bd', box).scrollTop = 0; if(v.after) v.after(box, v);
 }
 function tile(a, i, t, s, cl){ return '<button type="button" class="ti ' + (cl || '') + '" data-os-a="' + a + '"><i>' + i + '</i><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</button>'; }
 function line(a, i, t, s, cl){ return '<button type="button" class="li ' + (cl || '') + '" data-os-a="' + a + '"><i>' + i + '</i><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span><u>' + ic(L('p', 'n')) + '</u></button>'; }
 function stars(n){ n = Math.max(0, Math.min(5, Number(n) || 0)); return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); }
 function nextSt(o){ var s = st(o), k = kind(o); return s === 'Nuovo' ? ['In preparazione', '👨‍🍳', L('Inizia a preparare', 'ابدأ التحضير')] : s === 'In preparazione' ? ['Pronto', '✅', L('È pronto', 'الأوردر جاهز')] : s === 'Pronto' && k === 'd' ? ['In consegna', '🛵', L('Parte la consegna', 'خرج للتوصيل')] : s === 'Pronto' || s === 'In consegna' ? ['Completato', '🏁', s === 'Pronto' ? L('Consegnato al cliente', 'اتسلّم للزبون') : L('Consegnato', 'وصل للزبون')] : null; }
 function ordV(o, v){
  var s = st(o), k = kind(o), done = s === 'Completato', ann = s === 'Annullato', ph = !!key(o.phone), w = when(o), n = nextSt(o), x = v.x || {}, nt = note(o), S = staff(), it = itemsOf(o), my = done || ann;
  if(!v.ld){ v.ld = 1; load(o, v); }
  var hd = '<div class="ti0"><b>' + bd(bpNm(o, true)) + '</b><small>' + (String(bpNm(o, true)).indexOf('#' + o.id) >= 0 ? '' : '#' + o.id + ' · ') + w.d.toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit'}) + ' ' + w.t + ' · ' + KI[k] + ' ' + (k === 't' && W.bpTableNo && bpTableNo(o) ? kn(k) + ' ' + bpTableNo(o) : kn(k)) + '</small></div><span class="pl ' + (ann ? 'x' : done ? 'ok' : 'o') + '">' + esc(stl(o)) + '</span>';
  var b = '';
  if(o.online_pending && S) b += '<button type="button" class="go" data-os-a="full">🌐 ' + L('Ordine online da confermare', 'أوردر أونلاين مستني تأكيدك') + '</button>';
  else if(n && S) b += '<button type="button" class="go" data-os-a="set" data-v="' + n[0] + '">' + n[1] + ' ' + n[2] + '</button>';
  if(S){
   var W1 = ph ? tile('wa', '💬', 'WhatsApp', '', 'g') : '', call = ph ? '<a class="ti" href="tel:' + esc(o.phone) + '"><i>📞</i><b>' + L('Chiama', 'اتصل') + '</b></a>' : '', cu = ph ? tile('cust', '👤', L('Cliente', 'الزبون'), x.n > 1 ? x.n + ' ' + L('ordini', 'أوردر') : '') : '', rc = tile('rec', '⚠️', L('Reclamo', 'شكوى'), RC[o.id] ? L('già aperto', 'متسجّلة') : '', RC[o.id] ? 'w' : ''), rp = tile('rep', '🔁', L('Ripeti', 'كرّر'), ''), pr = tile('print', '🧾', L('Ricevuta', 'الوصل'), ''), nav = k === 'd' && o.address ? '<a class="ti" target="_blank" rel="noopener" href="' + esc(maps(o)) + '"><i>🧭</i><b>' + L('Mappa', 'الخريطة') + '</b></a>' : '', ed = tile('edit', '✏️', L('Modifica', 'عدّل'), ''), rt = ph ? tile('rate', '⭐', L('Voto', 'التقييم'), x.fb ? '<span class="st">' + stars(x.fb.rating) + '</span>' : '') : '', vo = W.bpBuono ? tile('vou', '🎟️', L('Buono', 'كود خصم'), '') : '', tr = ph ? tile('trk', '🔗', L('Segui ordine', 'لينك التتبع'), '') : '';
   b += '<div class="tg">' + (ann ? [W1, call, rp, cu, pr, rc] : done ? [W1, rt, rc, vo, cu, rp, pr, call] : [W1, call, nav, vo, ed, pr, cu, rc, tr]).join('') + '</div>';
   if(!ph) b += '<p class="mu">' + L('Senza numero: WhatsApp, voto e scheda cliente non sono disponibili.', 'الأوردر من غير رقم تليفون، فمفيش واتساب ولا تقييم ولا ملف زبون.') + '</p>';
  }
  if(S && !ann && W.bpFotoBox && (!done || bpFotoBox.shots(o.id).length)) b += line('foto', '📸', L('Foto prima di chiudere', 'صورة قبل القفل'), bpFotoBox.shots(o.id).length ? '✓ ' + L('c’è', 'موجودة') : L('scatta o guarda', 'صوّر أو شوف'));
  if(S && W.bpOrdX) b += bpOrdX(o); if(W.bpDoor) b += bpDoor.line(o);
  b += '<div class="cd"><h4>' + L('Cosa ha ordinato', 'طلب إيه') + '<span>' + eur(o.total) + '</span></h4>' + (it.length ? it.map(function(i){ var p; try{ p = splitProductAndMods(clean(i.product_name)); }catch(e){ p = {baseName: i.product_name, mods: []}; } try{ var sc = bpDirectPrint.itemInfo(i); if(sc.solo) p = {baseName: p.baseName, mods: ['🥩 ' + L('Solo carne', 'لحمة بس') + (sc.soloKeep && sc.soloKeep.length ? ' + ' + sc.soloKeep.join(', ') : '')].concat((p.mods || []).filter(function(m){ return !/^\s*(senza|solo carne)\b/i.test(m); }))}; }catch(e){} return '<div class="it"><b>' + (Number(i.quantity) || 1) + '×</b>' + pm(p.baseName) + '<span>' + bd(p.baseName) + (/^(maxi|baby)$/i.test(i.size || '') ? ' <em>' + esc(i.size) + '</em>' : '') + ((p.mods || []).length ? '<small>' + bd(p.mods.join(' · ')) + '</small>' : '') + '</span></div>'; }).join('') : '<p class="mu">' + L('Nessun articolo caricato', 'الأصناف مش محمّلة') + '</p>') + (nt ? '<p class="nt">📝 ' + bd(nt) + '</p>' : '') + (o.address ? '<p class="nt">📍 ' + bd(o.address) + '</p>' : '') + '</div>';
  b += (S && !ann ? line('pay', PI[payk(o)], pn(payk(o)) + (paid(o) ? ' · ' + L('pagato', 'مدفوع') : ''), k === 'd' && W.bpResto && !done && bpResto(o) ? bpRestoTx(o) : L('Cambia il pagamento', 'غيّر طريقة الدفع')) : '');
  if(RC[o.id] && S) b += line('recs', '⚠️', RC[o.id].status === 'open' ? L('Reclamo aperto su questo ordine', 'شكوى مفتوحة على الأوردر ده') : L('Reclamo già gestito', 'شكوى اتحلّت'), '', 'w');
  if(x.fb) b += line('rate', '⭐', '<span class="st">' + stars(x.fb.rating) + '</span>', (x.fb.comment ? bd('“' + x.fb.comment + '”') : L('Voto del cliente', 'تقييم الزبون')) + (W.bpVoti ? bpVoti.chips(x.fb) : ''));
  if(S && !o.online_pending) b += line('st', '🔄', L('Cambia stato', 'غيّر الحالة'), esc(stl(o)));
  b += line('full', '📄', L('Scheda completa', 'الكارت الكامل'), L('tutti i comandi di prima', 'كل الزراير القديمة'));
  return [hd, b];
 }
 function pm(n){ var h = ''; try{ h = window.bpPicM ? bpPicM(n) : ''; }catch(e){} return h ? '<span class="bpp-b">' + h + '</span>' : ''; }
 function maps(o){ var a = String(o.address || ''); try{ a = bpNavDest(o).q; }catch(e){} return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(a) + '&travelmode=driving'; }
 function sub(o, t){ return '<div class="ti0"><b>' + t + '</b><small>#' + o.id + ' · ' + bd(o.customer_name || '') + '</small></div>'; }
 function payV(o){
  var p = paid(o), k = payk(o), bn = W.bpBn && bpBn(o); return [sub(o, L('Pagamento', 'الدفع')), '<div class="big">' + eur(o.total) + '<small>' + (bn ? '🎫 ' + L('Buoni pasto ', 'بونات ') + '<bdi>' + bpBnTx(bn) + '</bdi>' + (bpNet(o) > 0 ? ' + ' : '') : '') + (bn && !(bpNet(o) > 0) ? '' : PI[k] + ' ' + pn(k) + (bn ? ' ' + eur(bpNet(o)) : '')) + ' · ' + (p ? '✅ ' + L('pagato', 'مدفوع') : L('non segnato come pagato', 'مش متعلّم إنه اتدفع')) + '</small></div>' +
   (k === 'due' && W.bpDebitoOrd && bpDebitoOrd(o.id) ? line('dord', '🕓', L('Incassa dal suo conto', 'حصّلها من حسابه'), L('contanti o carta, e il cassetto torna', 'كاش أو بطاقة، والدرج يظبط لوحده')) : '') +
   line('pd', p ? '↩️' : '✅', p ? L('Segna NON pagato', 'لسه ما دفعش') : L('Segna pagato', 'اتدفع'), '') + (!p && (k === 'cash' || k === 'card') ? line('pc', k === 'card' ? '💵' : '💳', k === 'card' ? L('Passa a contanti', 'حوّله نقدي') : L('Passa a carta', 'حوّله بطاقة'), '') : '') + (W.bpBuoni && (k === 'cash' || k === 'card') ? line('bn', '🎫', bn ? L('Cambia i buoni pasto', 'عدّل البونات') : L('Paga con buoni pasto', 'دفع ببونات أكل'), bn ? '' : L('Edenred, Pellegrini, Satispay…', 'الباقي كاش أو بطاقة')) : '') + (!p && k === 'cash' && bpNet(o) > 0 && W.bpResto && st(o) !== 'Completato' && st(o) !== 'Annullato' ? '<h4 class="hh4">' + L('Con quanto paga?', 'هيدفع بكام؟') + '</h4><p class="mu bp-rt">💶 ' + bpRestoTx(o) + '</p><div class="tg c5">' + [0, 10, 20, 50, 100, 200].filter(function(v){ return !v || v > bpNet(o); }).slice(0, 5).map(function(v){ var z = bpResto(o), on = z && z.sure && (v ? z.from === v : !z.give); return '<button type="button" class="ti' + (on ? ' g' : '') + '" data-os-a="cash" data-v="' + v + '"><b style="font-size:18px">' + (v || L('Giusti', 'مظبوط')) + '</b><small>' + (v ? L('resto ', 'باقي ') + eur(v - o.total) : '') + '</small></button>'; }).join('') + '</div>' : '')];
 }
 function stV(o){ var s = st(o), l = []; try{ l = ALL_STATUSES; }catch(e){} return [sub(o, L('Stato dell’ordine', 'حالة الأوردر')), l.map(function(x){ var b = {lab: x, ico: '•'}; try{ b = bpStLabel(o, x); }catch(e){} if(b.hide && x !== s) return ''; return '<button type="button" class="li' + (x === s ? ' on' : x === 'Annullato' ? ' w' : '') + '" data-os-a="set" data-v="' + esc(x) + '"' + (x === s ? ' disabled' : '') + '><i>' + b.ico + '</i><span><b>' + esc(sar(x, b.lab)) + '</b></span><u>' + (x === s ? '✓' : '') + '</u></button>'; }).join('')]; }
 function rateUrl(o){ try{ var b = trackingBase(); return b && !isPrivateUrl(b) && o.track_token ? b + 'rate.html?t=' + encodeURIComponent(o.track_token) : ''; }catch(e){ return ''; } }
 function rateMsg(o){ var n = String(o.customer_name || '').trim().split(/\s+/)[0]; return 'Ciao' + (n ? ' ' + n : '') + '! 🍕 Grazie per aver ordinato da ' + bpBrandName() + '. Com’è andata? Ci dai un voto in 10 secondi: ' + rateUrl(o); }
 function rateV(o, v){
  var pv = SK[SK.length - 2], f = (pv && pv.x || {}).fb;
  return [sub(o, L('Voto del cliente', 'تقييم الزبون')), f ? '<div class="big"><span class="st">' + stars(f.rating) + '</span><small>' + new Date(f.created_at).toLocaleDateString('it-IT') + '</small></div>' + (f.comment ? '<div class="cd"><p class="nt">' + bd('“' + f.comment + '”') + '</p></div>' : '') + (W.bpVoti ? bpVoti.chips(f) : '') + (f.rating < 4 ? line('wa', '💬', L('Scrivigli', 'كلّمه على الواتساب'), L('Un voto basso si recupera parlando', 'التقييم واطي، كلّمه وراضيه')) + (W.bpVoucher ? line('vou', '🎟️', L('Regala un buono', 'ابعت له كود خصم'), '') : '') + line('rec', '⚠️', L('Registra il reclamo', 'سجّل شكوى'), '') : '')
   : '<p class="mu">' + L('Non ha ancora votato. Gli mandi il link su WhatsApp: il messaggio è già scritto, tu premi solo Invia.', 'لسه ما قيّمش. ابعت له اللينك على الواتساب: الرسالة مكتوبة وجاهزة، إنت تدوس إرسال بس.') + '</p>' + (rateUrl(o) ? '<div class="cd"><p class="nt" dir="ltr">' + esc(rateMsg(o)) + '</p></div><a class="go wa" target="_blank" rel="noopener" href="https://wa.me/39' + esc(key(o.phone)) + '?text=' + encodeURIComponent(rateMsg(o)) + '">💬 ' + L('Chiedi il voto', 'اطلب التقييم') + '</a>' : '<p class="mu">⚠️ ' + L('Manca il link pubblico (Impostazioni → Automazioni).', 'لينك الموقع العام مش مظبوط (الإعدادات ← الأتمتة).') + '</p>')];
 }
 async function load(o, v){
  if(!staff() || typeof sb === 'undefined' || !sb) return; v.x = v.x || {}; var k = key(o.phone);
  try{ var a = await Promise.all([sb.from('feedback').select('*').eq('order_id', o.id).order('created_at', {ascending: false}).limit(1), k.length > 7 ? sb.from('customers').select('orders_count').eq('phone_key', k).maybeSingle() : null, recs(), o.track_token ? null : sb.from('orders').select('track_token').eq('id', o.id).maybeSingle()]); v.x.fb = a[0].data && a[0].data[0]; v.x.n = a[1] && a[1].data && a[1].data.orders_count || 0; if(a[3] && a[3].data) o.track_token = a[3].data.track_token; }catch(e){}
  if(!itemsOf(o).length){ try{ var r = await sb.from('order_items').select('*').eq('order_id', o.id); if(r.data && r.data.length) itemsByOrder.set(o.id, r.data); }catch(e){} }
  if(box) draw();
 }

 /* ---------- ملف الزبون ---------- */
 function cust(v){
  if(!v.ld){ v.ld = 1; loadC(v); }
  if(W.bpCustPage) try{ return bpCustPage(v, {bd: bd, esc: esc, eur: eur, st: st, kind: kind, KI: KI, kn: kn, PI: PI, pn: pn, payk: payk, items: itemsOf, maps: maps, line: line, stars: stars, pm: pm}); }catch(e){ console.error('[cust]', e); }
  var d = v.d, nm = v.name || (d && d.l[0] && d.l[0].customer_name) || v.phone, hd = '<div class="ti0"><b>' + bd(nm) + '</b><small><bdi>' + esc(v.phone) + '</bdi></small></div>';
  var fx = W.bpClienti && bpClienti.fee({n: nm, p: v.phone}), b = '<div class="tg c9">' + (W.bpClienti ? tile('cnew', '🛒', L('Nuovo ordine', 'أوردر جديد'), '', 'g') : '') + tile('cwa', '💬', 'WhatsApp', '', 'g') + '<a class="ti" href="tel:' + esc(v.phone) + '"><i>📞</i><b>' + L('Chiama', 'اتصل') + '</b></a>' + (W.bpWaOrder && bpWaOrder.link() ? tile('cmnu', '📖', L('Manda il menu', 'ابعت المنيو'), '', 'g') : '') + (d && d.l.length ? tile('csol', '🔁', L('Il solito', 'المعتاد'), '') : '') + tile('crec', '⚠️', L('Reclamo', 'شكوى'), '') + (W.bpVoucher ? tile('cvou', '🎟️', L('Buono', 'كود خصم'), '') : '') + (W.bpProblem ? tile('cprob', '🚩', L('Problema', 'ملحوظة مشكلة'), '') : '') + (W.bpClienti ? tile('cedit', '✏️', L('Modifica dati', 'عدّل البيانات'), '') + tile('cfee', '🛵', L('Consegna gratis', 'معفي من التوصيل'), fx ? '✅ ' + L('attiva', 'شغّال') : '') : '') + '</div>';
  if(!d) return [hd, b + '<p class="mu">' + L('Carico la storia del cliente…', 'بجيب تاريخ الزبون…') + '</p>'];
  var db = W.bpDebito && bpDebito(v.phone); if(db) b += line('cdeb', '🕓', L('Deve ancora ', 'عليه ') + eur(db.tot), db.n + ' ' + L('ordini non pagati', 'أوردر ما اتدفعش'), 'w');
  if(d.err) b += '<p class="mu">⚠️ ' + L('Rete assente: riprova.', 'مفيش نت، جرّب تاني.') + '</p>';
  var ok = d.l.filter(function(o){ return st(o) !== 'Annullato'; }), tot = ok.reduce(function(s, o){ return s + (Number(o.total) || 0); }, 0), top = {};
  ok.forEach(function(o){ itemsOf(o).forEach(function(i){ var n; try{ n = splitProductAndMods(i.product_name).baseName; }catch(e){ n = i.product_name; } top[n] = (top[n] || 0) + (Number(i.quantity) || 1); }); });
  if(ok.length) b += '<div class="kp"><div><b>' + ok.length + '</b><small>' + L('ordini', 'أوردر') + '</small></div><div><b>' + eur(tot) + '</b><small>' + L('speso', 'دفع كام') + '</small></div><div><b>' + eur(tot / ok.length) + '</b><small>' + L('media', 'المتوسط') + '</small></div></div>';
  var tl = Object.keys(top).sort(function(a, c){ return top[c] - top[a]; }).slice(0, 4); if(tl.length) b += '<div class="cd"><h4>' + L('Prende sempre', 'بيطلب إيه أكتر') + '</h4><div class="fv">' + tl.map(function(n){ return '<span>' + pm(n) + bd(n) + ' <b>×' + top[n] + '</b></span>'; }).join('') + '</div></div>';
  if(d.addr) b += '<p class="mu">📍 ' + bd(d.addr) + '</p>'; if(d.note) b += '<p class="mu">📝 ' + bd(d.note) + '</p>';
  d.pr.forEach(function(p){ b += '<div class="li w"><i>🚩</i><span><b>' + bd(p.label || p.name || L('Nota', 'ملحوظة')) + '</b>' + (p.notes ? '<small>' + bd(p.notes) + '</small>' : '') + '</span></div>'; });
  d.rc.forEach(function(c){ b += '<button type="button" class="li w" data-os-a="' + (c.order_id ? 'go' : 'recs') + '" data-v="' + (c.order_id || '') + '"><i>⚠️</i><span><b>' + bd(c.complaint_reasons ? L(c.complaint_reasons.label_it, c.complaint_reasons.label_ar || c.complaint_reasons.label_it) : L('Reclamo', 'شكوى')) + '</b><small>' + (c.status === 'open' ? L('aperto', 'مفتوحة') : c.status === 'resolved' ? L('risolto', 'اتحلّت') : L('in compensazione', 'مستنية تعويض')) + ' · ' + new Date(c.created_at).toLocaleDateString('it-IT') + (c.order_id ? ' · #' + c.order_id : '') + (c.note ? ' · ' + bd(c.note) : '') + '</small></span></button>'; });
  d.vo.forEach(function(x, n){ b += '<button type="button" class="li" data-os-a="cvo" data-v="' + n + '"><i>🎟️</i><span><b><bdi>' + esc(x.code) + '</bdi></b><small>' + (x.discount_type === 'percent' ? Number(x.value) + '%' : x.value ? eur(x.value) : '') + ' · ' + (x.uses_count >= (x.max_uses || 1) ? L('usato', 'اتستعمل') : L('ancora valido', 'لسه ساري')) + (x.valid_until ? ' · ' + x.valid_until.split('-').reverse().join('/') : '') + '</small></span></button>'; });
  d.fb.forEach(function(f){ b += '<button type="button" class="li" data-os-a="go" data-v="' + f.order_id + '"><i>⭐</i><span><b class="st">' + stars(f.rating) + '</b><small>' + (f.comment ? bd('“' + f.comment + '”') : '') + ' #' + f.order_id + '</small>' + (W.bpVoti ? bpVoti.chips(f) : '') + '</span></button>'; });
  if(d.l.length) b += '<h4 class="hh4">' + L('I suoi ordini', 'كل أوردراته') + '</h4>' + d.l.map(function(o){ return '<button type="button" class="sx-r k-' + kind(o) + (st(o) === 'Annullato' ? ' x' : '') + '" data-os-a="go" data-v="' + o.id + '"><span class="t"><b>' + new Date(o.created_at).toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit'}) + '</b><small>#' + o.id + '</small></span><span class="m"><small class="h">' + bd(itemsOf(o).map(function(i){ var n; try{ n = splitProductAndMods(i.product_name).baseName; }catch(e){ n = i.product_name; } return i.quantity + '× ' + n; }).join(' · ')) + '</small></span><span class="e"><b>' + eur(o.total) + '</b></span></button>'; }).join(''); else if(!d.err) b += '<p class="mu">' + L('Nessun ordine con questo numero.', 'مفيش أوردرات بالرقم ده.') + '</p>';
  return [hd, b];
 }
 async function loadC(v){
  var k = key(v.phone), d = {l: [], rc: [], vo: [], fb: [], pr: [], addr: '', note: '', err: false}, no = {data: []}, sf = function(p){ return Promise.resolve(p).then(function(r){ return r && !r.error ? r : no; }, function(){ return no; }); };
  try{
   if(k.length < 6) throw 0;
   if(W.bpPastHidden && bpPastHidden()){ var h = await sb.rpc('bp_customer_history', {p_phone: v.phone}); if(h.error) throw h.error; (h.data || []).forEach(function(x){ d.l.push(x.order); itemsByOrder.set(x.order.id, x.items || []); }); }
   else { var r = await sb.from('orders').select('*').ilike('phone', '%' + k.split('').join('%') + '%').order('created_at', {ascending: false}).limit(100); if(r.error) throw r.error; d.l = (r.data || []).filter(function(o){ return key(o.phone) === k; }); if(d.l.length){ var ri = await sf(sb.from('order_items').select('*').in('order_id', d.l.map(function(o){ return o.id; }))), g = {}; ri.data.forEach(function(i){ (g[i.order_id] = g[i.order_id] || []).push(i); }); Object.keys(g).forEach(function(i){ itemsByOrder.set(Number(i), g[i]); }); } }
  }catch(e){ if(e) d.err = true; }
  d.l.forEach(function(o){ CA[o.id] = o; });
  var a = await Promise.all([sf(sb.from('customer_complaints').select('*,complaint_reasons(label_it,label_ar)').eq('phone_key', k).neq('status', 'rejected_abuse').order('created_at', {ascending: false}).limit(10)), sf(sb.from('vouchers').select('*').eq('phone_key', k).eq('status', 'active').order('created_at', {ascending: false}).limit(5)), d.l.length ? sf(sb.from('feedback').select('*').in('order_id', d.l.map(function(o){ return o.id; })).order('created_at', {ascending: false}).limit(5)) : no, sf(sb.from('customers').select('name,address,notes').eq('phone_key', k).limit(1)), sf(sb.from('customer_entries').select('label,name,notes').eq('phone_key', k).eq('active', true).limit(5))]);
  d.rc = a[0].data; d.vo = a[1].data; d.fb = a[2].data; var c = a[3].data[0] || {}; if(!v.name) v.name = c.name; d.addr = c.address || (d.l[0] && d.l[0].address) || ''; d.note = c.notes || ''; d.pr = a[4].data; v.d = d; if(box) draw();
 }
 async function go(i){ i = Number(i); if(!i) return; if(!find(i, CA)){ open({v: 'ord', id: i, ld: 1}); try{ var r = await sb.from('orders').select('*').eq('id', i).maybeSingle(); if(r.data) CA[i] = r.data; }catch(e){} if(!CA[i]){ toast(L('Ordine non trovato', 'الأوردر مش موجود'), true); if(box) back(); return; } if(box && cur().id === i){ cur().ld = 0; draw(); } return; } open({v: 'ord', id: i}); }

 function reload(o){ rcAt = 0; Promise.resolve(vis() && W.__storReload ? W.__storReload() : 0).then(function(){ if(box) draw(); rows(); }); }
 function onTap(e){
  if(e.target === box){ shut(); return; } var b = e.target.closest('[data-os-a]'); if(!b) return; var a = b.getAttribute('data-os-a'), v = cur(), o = v.id ? find(v.id, CA) : null, x = b.getAttribute('data-v'); buzz();
  if(a === 'back') return back(); if(a === 'go') return go(x); if(v.tap && v.tap(a, x, b, v) !== false) return;
  if(a.charAt(0) === 'c' && v.v === 'cust'){
   if(a === 'call0'){ v.all = 1; draw(); return; }
   if(a === 'cwa') W.bpWaCompose && bpWaCompose({phone: v.phone, name: v.name || ''});
   else if(a === 'cdeb') bpDebitoOpen('p' + normalizePhoneKey(v.phone));
   else if(a === 'cmnu') bpWaOrder.send(v.phone, v.name || '');
   else if(a === 'crec') bpCc.open({phone: v.phone, source: 'pos_manual'});
   else if(a === 'cvou') bpBuono.open({phone: v.phone, name: v.name || ''});
   else if(a === 'cnew' || a === 'cedit'){ var cd = {name: v.name || '', phone: v.phone, address: v.d && v.d.addr || '', note: v.d && v.d.note || ''}; if(a === 'cnew') bpClienti.order(cd); else bpClienti.edit(cd); }
   else if(a === 'cfee') bpClienti.feeToggle(v.name || '', v.phone);
   else if(a === 'cvo') bpBuono.show(v.d.vo[Number(x)]);
   else if(a === 'cprob') bpProblem(v.phone, v.name || '', v.d && v.d.l[0] && v.d.l[0].id);
   else if(a === 'csol'){ var l = v.d.l.filter(function(z){ return st(z) !== 'Annullato'; })[0]; if(l){ shut(); repeatOrderIntoCart(l, itemsByOrder.get(l.id) || [], true); switchTab('new'); } }
   return;
  }
  if(a === 'recs'){ var oid = o && o.id; if(box.classList.contains('ov')) shut(); return W.bpCcAdm ? bpCcAdm('all', oid) : toast(L('Reclami non disponibili', 'الشكاوى مش متاحة'), true); }
  if(!o) return;
  if(a === 'dord') return bpDebitoOpen(bpDebitoOrd(o.id));
  if(a === 'pay' || a === 'st' || a === 'rate') return open({v: a, id: o.id});
  if(a === 'cust') return open({v: 'cust', phone: o.phone, name: o.customer_name});
  if(a === 'wa') return W.bpWaCompose && bpWaCompose({phone: o.phone, name: o.customer_name || '', orderId: o.id});
  if(a === 'foto') return bpFotoBox.open(o.id);
  if(a === 'rec') return bpCc.open({order: o, source: 'pos_manual'});
  if(a === 'vou') return bpBuono.open({phone: o.phone || '', name: o.customer_name || '', order_id: o.id, complaint_id: RC[o.id] ? RC[o.id].id : null, live: st(o) !== 'Completato' && st(o) !== 'Annullato'});
  if(a === 'trk') return sendTrackingLink(o);
  if(a === 'print'){ if(!W.bpStampa) shut(); return showDetails(o); }
  if(a === 'edit'){ shut(); return startEditOrder(o); }
  if(a === 'rep'){ shut(); repeatOrderIntoCart(o, itemsByOrder.get(o.id) || [], true); try{ switchTab('new'); }catch(z){} return; }
  if(W.bpOrdXTap && bpOrdXTap(a, o)) return;
  if(a === 'full'){ var i = o.id; shut(); if(W.bpOrdini && bpOrdini.on() && !D.getElementById('ordersTab').classList.contains('hidden')) return bpOrdini.full(i); return full(i); }
  if(a === 'bn'){ return bpBuoni.order(o, function(){ sync(o); if(box) draw(); reload(o); }); }
  if(a === 'pd' || a === 'pc'){ b.disabled = true; return Promise.resolve(bpTogglePaid(o, b, a === 'pc' ? 'card' : undefined)).then(function(){ sync(o); if(box) draw(); reload(o); }); }
  if(a === 'cash') return Promise.resolve(bpSaveCardCash(o, Number(x), b.parentNode)).then(function(){ sync(o); if(box) draw(); reload(o); });
  if(a === 'set'){
   if(x === 'Annullato' && !confirm(L('Annullare l’ordine #', 'تلغي الأوردر #') + o.id + L('?', '؟'))) return;
   b.disabled = true; var end = async function(){ try{ var r = await sb.from('orders').select('*').eq('id', o.id).maybeSingle(); if(r.data) Object.assign(o, r.data); }catch(z){} sync(o); if(cur() && cur().v === 'st') SK.pop(); if(box){ $('.bd', box).__h = ''; draw(1); } reload(o); };
   return Promise.resolve(updateOrderStatus(o.id, x)).then(end, end);
  }
 }
 /* نفس الأوردر ممكن يكون في أكتر من قايمة: كلهم ياخدوا آخر حالة */
 function sync(o){ [W.__storList, typeof orders !== 'undefined' ? orders : null].forEach(function(l){ (l || []).forEach(function(x){ if(x !== o && String(x.id) === String(o.id)){ x.notes = o.notes; x.payment_method = o.payment_method; x.status = o.status; } }); }); }
 function full(i){
  var c = null; ['allOrders', 'openOrders'].some(function(b){ var n = id(b); if(!n || !n.offsetParent) return false; c = $$(':scope>.order', n).filter(function(x){ return String(bpOrderKey(x)) === String(i); })[0]; return !!c; });
  if(!c){ if(W.bpGoStorico) bpGoStorico(i, true); return; } var s = $(':scope>.ocf-sum .ocf-arrow', c); if(s && c.classList.contains('ocf-min')) s.click(); c.scrollIntoView({block: 'start', behavior: 'smooth'});
 }

 /* ---------- الربط ---------- */
 W.addEventListener('click', function(e){ var r = e.target.closest && e.target.closest('.sx-r[data-os]'); if(!r) return; e.preventDefault(); e.stopPropagation(); buzz(); go(r.getAttribute('data-os')); }, true);
 W.bpOrdSheet = {h: {st: st, kind: kind, KI: KI, kn: kn, eur: eur, PI: PI, pn: pn, payk: payk, paid: paid, items: itemsOf, pieces: pieces, next: nextSt, maps: maps, sar: sar, full: full, rc: function(i){ return RC[i]; }}, reloadCustomer: function(n, p){ var v = cur(); if(v && v.v === 'cust'){ v.name = n; v.phone = p; v.ld = 0; v.d = null; if(box) draw(); } }, push: open, top: function(){ return box ? cur() : null; }, back: back, draw: function(){ if(box) draw(); }, replace: function(v){ SK.pop(); open(v); }, open: go, close: shut, customer: function(p, n){ open({v: 'cust', phone: p, name: n || ''}); }};
 var oldP = W.bpCustProfile; W.bpCustProfile = function(p, n){ if(!staff()) return oldP && oldP(p, n); W.bpOrdSheet.customer(p, n); };
 W.__bpBack && W.__bpBack.push(function(){ if(!box) return false; if(id('bpWc') || id('bpCcModal') || id('bpVm') || (id('bpCcAdm') && !box.classList.contains('ov'))) return false; back(); try{ history.pushState({rd: 1}, ''); }catch(e){} return true; });
 /* الأوردرات المفتوحة: زرار ⋯ على كل كارت يفتح نفس الشاشة */
 function dots(){ if(!staff()) return; $$('#openOrders>.order').forEach(function(c){ var k = bpOrderKey(c); if(!k || !find(k)) return; var l = $(':scope>.ocf-sum .ocf-l3', c), b = $(':scope>.ocf-sum .sx-dt', c); if(l && !b){ b = D.createElement('button'); b.type = 'button'; b.className = 'ocf-chip sx-dt'; b.setAttribute('data-noar', '1'); b.setAttribute('aria-label', L('Schermata ordine', 'شاشة الأوردر')); b.textContent = '⋯'; b.addEventListener('click', function(e){ e.stopPropagation(); go(k); }); l.appendChild(b); } }); }
 function tick(){ if(D.hidden) return; if(vis()){ paint(); rows(); } var t = id('ordersTab'); if(t && !t.classList.contains('hidden')) dots(); }
 (W.bpOrderListAfter = W.bpOrderListAfter || []).push(function(i){ if(i === 'openOrders') setTimeout(dots, 30); });
 var ao = id('allOrders'); if(ao) new MutationObserver(function(){ rows(); paint(); }).observe(ao, {childList: true});
 D.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('[data-tab="all"],#bpfBar_storico')) setTimeout(tick, 30); });
 (window.__bpNow = window.__bpNow || []).push([/^all$/, tick]); /* b38.497: يترسم في نفس لحظة فتح القسم */
 setInterval(tick, 1500); tick();
})();
