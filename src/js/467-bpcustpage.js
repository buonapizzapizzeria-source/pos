
/* ===== b38.514 · صفحة الزبون (من الدليل، ومن أي أوردر) =====
   بتترسم من نفس بيانات ملف الزبون في 410 (cust → bpCustPage)، والأزرار بنفس أكوادها (data-os-a) هناك. مفيش حساب ولا حفظ جديد هنا.
   ومعاها: الكاسا المقفولة، وأيقونات «Altro». */
(function(){
 'use strict';
 var W = window, D = document;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function svg(p){ return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; }
 var IC = {
  loyalty: '<path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z"/><path d="M3.5 8H6M3.5 12H6M3.5 16H6"/><circle cx="12.5" cy="10" r="2.3"/><path d="M8.8 16.6c.6-1.9 2-2.8 3.7-2.8s3.1.9 3.7 2.8"/>',
  calls: '<path d="M7.2 4h2.3l1.4 3.9-1.8 1.4a11 11 0 0 0 5.6 5.6l1.4-1.8 3.9 1.4v2.3A2.2 2.2 0 0 1 17.8 19 13 13 0 0 1 5 6.2 2.2 2.2 0 0 1 7.2 4z"/>',
  all: '<path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5"/><path d="M4 4v4.5h4.5M12 8v4.3l2.8 1.7"/>',
  cassa: '<rect x="4" y="10.5" width="16" height="9.5" rx="2"/><path d="M7 10.5V5.5A1.5 1.5 0 0 1 8.5 4h7A1.5 1.5 0 0 1 17 5.5v5M10 16.5h4M9.8 7.3h4.4"/>',
  credit: '<rect x="3" y="6" width="18" height="12.5" rx="2.4"/><path d="M3 10.3h18M7 15h3.5"/>',
  analytics: '<path d="M4 20h16M7 16.5v-4M12 16.5V6M17 16.5V9.5"/>',
  purchases: '<path d="M6 3.5h12V21l-2.4-1.6L13.4 21 12 19.7 10.6 21l-2.2-1.6L6 21zM9.2 8.2h5.6M9.2 12h5.6"/>',
  inventory: '<path d="M12 3.2 20 7.4v9.2l-8 4.2-8-4.2V7.4zM4.2 7.5 12 11.6l7.8-4.1M12 11.6v9"/>',
  menu: '<path d="M3.6 7.4C6 5.9 8.9 5 12 5s6 .9 8.4 2.400L12 21z"/><path d="M5.2 10.200C7.2 9 9.5 8.4 12 8.400s4.8.6 6.8 1.8"/><circle cx="10.6" cy="12.3" r=".9"/><circle cx="13.2" cy="15.2" r=".9"/>',
  drivers: '<circle cx="6.5" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/><path d="M9 17h6.500l-2.3-9H10.500M14 11.500l3.5 3M3.5 14.500c.6-2 2-2.7 3.8-2.700h2.9"/>',
  turni: '<path d="M4 9h13l-3.2-3.200M20 15H7l3.2 3.2"/>',
  settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.6"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500M12 14.400v2.2"/>'
 };
 /* ---------- «Altro» ---------- */
 var GR = [[['Clienti', 'الزباين'], [['loyalty', 'Rubrica', 'دليل التليفون'], ['calls', 'Chiamate', 'المكالمات'], ['all', 'Storico', 'الأوردرات القديمة']]], [['Soldi', 'الفلوس'], [['cassa', 'Cassa', 'الكاسا'], ['credit', 'Da pagare', 'لسه ما دفعش'], ['analytics', 'Report', 'التقارير']]], [['Magazzino e menu', 'المخزن والمنيو'], [['purchases', 'Acquisti', 'المشتريات'], ['inventory', 'Scorte', 'المخزون'], ['menu', 'Menu', 'المنيو']]], [['Locale', 'المحل'], [['drivers', 'Autisti', 'السواقين'], ['turni', 'Consegne', 'تسليم الوردية'], ['settings', 'Impostazioni', 'الإعدادات']]]];
 /* A = {tab: [on, badge|null, اسم]} من الشريط (059.16)؛ أي تاب جديد مش في المجموعات بيبان في الآخر */
 W.bpMoreHtml = function(A){
  var seen = {}, T = function(k, t){ var x = A[k]; seen[k] = 1; return '<button type="button" class="bm-t' + (x[0] ? ' on' : '') + '" data-go="' + k + '"><span class="ic">' + (IC[k] ? svg(IC[k]) : '•') + (x[1] ? '<em class="' + (x[1][1] ? 'w' : '') + '">' + x[1][0] + '</em>' : '') + '</span><b>' + t + '</b></button>'; };
  var h = GR.map(function(g, i){ var l = g[1].filter(function(x){ return A[x[0]]; }); return l.length ? '<section class="g' + i + '"><h4>' + L(g[0][0], g[0][1]) + '</h4><div>' + l.map(function(x){ return T(x[0], L(x[1], x[2])); }).join('') + '</div></section>' : ''; }).join(''), r = Object.keys(A).filter(function(k){ return !seen[k]; });
  return '<div class="sheet bm" data-noar="1" dir="' + L('ltr', 'rtl') + '"><i class="gr"></i>' + h + (r.length ? '<section class="g3"><div>' + r.map(function(k){ return T(k, A[k][2]); }).join('') + '</div></section>' : '') + '</div>';
 };
 /* ---------- الكاسا المقفولة ---------- */
 function lock(){
  var b = D.getElementById('cassaLockedView'); if(!b) return; b.setAttribute('data-noar', '1'); b.dir = L('ltr', 'rtl'); b.classList.add('ck-lk');
  var h = '<div class="lk"><span class="rg">' + svg(IC.lock) + '</span><h2>' + L('Cassa', 'الكاسا') + '</h2><p>' + L('I soldi di oggi sono coperti.', 'فلوس النهارده متغطية.') + '</p><div class="cv" aria-hidden="true">' + [L('Incasso', 'الدخل'), L('Contanti', 'كاش'), L('Carta', 'بطاقة')].map(function(t){ return '<span><small>' + t + '</small><b>•••</b></span>'; }).join('') + '</div><button type="button" onclick="unlockCassaView()">' + L('Apri la cassa', 'افتح الكاسا') + '</button></div>';
  if(b.__h !== h){ b.__h = h; b.innerHTML = h; }
 }
 lock(); D.addEventListener('DOMContentLoaded', lock); W.addEventListener('bplang', lock); D.addEventListener('bplang', lock); D.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('[data-tab=cassa],[data-go=cassa]')) lock(); }, true);

 /* ---------- صفحة الزبون ---------- */
 var COL = ['#a93226', '#1c7a3e', '#2456b8', '#b8720a', '#5b2aa0', '#0f6b63', '#a02f6b'];
 function base(n){ try{ return splitProductAndMods(n).baseName; }catch(e){ return n; } }
 function mode(m){ var k = Object.keys(m).sort(function(a, b){ return m[b] - m[a]; })[0]; return k; }
 W.bpCustPage = function(v, H){
  var d = v.d, bd = H.bd, E = H.esc, eur = function(n){ return '<bdi dir="ltr">' + H.eur(n) + '</bdi>'; }, st = H.st, nm = v.name || (d && d.l[0] && d.l[0].customer_name) || v.phone, ph = v.phone, app = /deliveroo|glovo|just\s*eat/i.test(nm), ch = String(nm).trim().charAt(0).toUpperCase();
  var ok = d ? d.l.filter(function(o){ return st(o) !== 'Annullato'; }) : [], n = ok.length, tot = ok.reduce(function(s, o){ return s + (Number(o.total) || 0); }, 0), last = n ? +new Date(ok[0].created_at) : 0, first = n ? +new Date(ok[n - 1].created_at) : 0, days = last ? Math.floor((Date.now() - last) / 864e5) : 0;
  var lv = app ? ['📲 App', ''] : n >= 5 && days > 30 ? ['💤 ' + L('Assente da ' + days + ' giorni', 'غايب من ' + days + ' يوم'), 'a'] : n >= 5 ? ['⭐ ' + L('Cliente fedele', 'زبون وفي'), 'f'] : n > 1 ? ['🙂 ' + L('Torna da noi', 'بيرجع لنا'), ''] : d ? ['🆕 ' + L('Nuovo', 'جديد'), 'n'] : null;
  var hd = '<div class="ti0"><b>' + L('Scheda cliente', 'ملف الزبون') + '</b></div>' + (W.bpClienti ? '<button type="button" class="cp-ed" data-os-a="cedit">✏️ ' + L('Modifica', 'عدّل') + '</button>' : '');
  var lad = ok.filter(function(o){ return o.address; })[0], adr = d && (d.addr || (lad && lad.address)) || '';
  var b = '<div class="cp-h"><span class="av" style="background:' + (app ? '#0f8a86' : COL[ch.charCodeAt(0) % COL.length] || COL[0]) + '">' + E(ch) + '</span><div class="m"><b>' + bd(nm) + '</b><a href="tel:' + E(ph) + '"><bdi dir="ltr">' + E(ph) + '</bdi></a>' + (lv ? '<em class="' + lv[1] + '">' + lv[0] + '</em>' : '') + '</div>' + (adr ? '<a class="ad" target="_blank" rel="noopener" href="' + E(H.maps(Object.assign({}, lad || {}, {address: adr}))) + '"><span>📍 ' + bd(adr) + '</span><u>' + L('Portami', 'ودّيني') + '</u></a>' : '') + '</div>';
  var A = function(a, i, t, c){ return '<button type="button" class="' + (c || '') + '" data-os-a="' + a + '"><i>' + i + '</i><b>' + t + '</b></button>'; };
  b += '<div class="cp-a">' + (W.bpClienti ? A('cnew', '🛒', L('Ordine', 'أوردر'), 'k') : '') + '<a href="tel:' + E(ph) + '"><i>📞</i><b>' + L('Chiama', 'اتصل') + '</b></a>' + A('cwa', '💬', 'WhatsApp') + (W.bpWaOrder && bpWaOrder.link() ? A('cmnu', '📖', L('Manda menu', 'ابعت المنيو')) : A('cvou', '🎟️', L('Buono', 'كود خصم'))) + '</div>';
  if(!d) return [hd, b + '<p class="mu">' + L('Carico la storia del cliente…', 'بجيب تاريخ الزبون…') + '</p>'];
  if(d.err) b += '<p class="mu">⚠️ ' + L('Rete assente: riprova.', 'مفيش نت، جرّب تاني.') + '</p>';
  /* خلي بالك */
  var db = W.bpDebito && bpDebito(ph), al = {}; d.l.concat([{notes: d.note}]).forEach(function(o){ try{ var z = W.bpUno && bpUno.allergy(o.notes || '').a; if(z && z !== 'VEDI NOTE') al[z.toLowerCase()] = z; }catch(e){} }); al = Object.keys(al).map(function(k){ return al[k]; });
  var w = (al.length ? '<div class="li w"><i>⚠️</i><span><b>' + L('Allergia: ', 'حساسية: ') + bd(al.join(', ')) + '</b><small>' + L('scritta nei suoi ordini', 'مكتوبة في أوردراته') + '</small></span></div>' : '') + (db ? H.line('cdeb', '🕓', L('Deve ancora ', 'عليه ') + eur(db.tot), db.n + ' ' + L(db.n > 1 ? 'ordini non pagati' : 'ordine non pagato', 'أوردر ما اتدفعش'), 'w') : '');
  d.pr.forEach(function(p){ w += '<div class="li w"><i>🚩</i><span><b>' + bd(p.label || p.name || L('Nota', 'ملحوظة')) + '</b>' + (p.notes ? '<small>' + bd(p.notes) + '</small>' : '') + '</span></div>'; });
  var RCt = function(c){ return '<button type="button" class="li' + (c.status === 'open' ? ' w' : '') + '" data-os-a="' + (c.order_id ? 'go' : 'recs') + '" data-v="' + (c.order_id || '') + '"><i>⚠️</i><span><b>' + bd(c.complaint_reasons ? L(c.complaint_reasons.label_it, c.complaint_reasons.label_ar || c.complaint_reasons.label_it) : L('Reclamo', 'شكوى')) + '</b><small>' + (c.status === 'open' ? L('aperto', 'مفتوحة') : c.status === 'resolved' ? L('risolto', 'اتحلّت') : L('in compensazione', 'مستنية تعويض')) + ' · ' + new Date(c.created_at).toLocaleDateString('it-IT') + (c.order_id ? ' · #' + c.order_id : '') + (c.note ? ' · ' + bd(c.note) : '') + '</small></span></button>'; };
  w += d.rc.filter(function(c){ return c.status === 'open'; }).map(RCt).join(''); if(d.note) w += '<div class="li"><i>📝</i><span><b>' + bd(d.note) + '</b></span></div>'; if(w) b += '<div class="cp-w">' + w + '</div>';
  /* أرقامه */
  if(n){
   var ev = n > 2 && last > first ? Math.max(1, Math.round((last - first) / 864e5 / (n - 1))) : 0, wd = {}, hr = {}, ty = {}, py = {}, top = {}, M = {}, now = new Date();
   ok.forEach(function(o){ var t = new Date(o.created_at); wd[t.getDay()] = (wd[t.getDay()] || 0) + 1; hr[t.getHours()] = (hr[t.getHours()] || 0) + 1; var k = H.kind(o); ty[k] = (ty[k] || 0) + 1; k = H.payk(o); py[k] = (py[k] || 0) + 1; k = t.getFullYear() * 12 + t.getMonth(); M[k] = (M[k] || 0) + (Number(o.total) || 0); H.items(o).forEach(function(i){ if(W.bpIsSvc && bpIsSvc(i.product_name)) return; var z = base(i.product_name); top[z] = (top[z] || 0) + (Number(i.quantity) || 1); }); });
   var K = function(a, c){ return '<div><b>' + a + '</b><small>' + c + '</small></div>'; };
   b += '<div class="cp-k">' + K(n + (d.l.length >= 100 ? '+' : ''), L(n > 1 ? 'ordini' : 'ordine', 'أوردر')) + K(eur(tot), L('ha speso', 'دفع')) + K(eur(tot / n), L('in media', 'المتوسط')) + K(ev ? L(ev + ' gg', ev + ' يوم') : days <= 0 ? L('oggi', 'النهارده') : L(days + ' gg fa', 'من ' + days + ' يوم'), ev ? L('torna ogni', 'بيرجع كل') : L('ultimo ordine', 'آخر أوردر')) + '</div>';
   var lo = ok[0], li = H.items(lo).filter(function(i){ return !(W.bpIsSvc && bpIsSvc(i.product_name)); });
   if(li.length) b += '<div class="cp-u"><h4>' + L('L’ultima volta', 'آخر مرة') + '<small>' + new Date(lo.created_at).toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit'}) + ' · ' + eur(lo.total) + '</small></h4><p>' + li.map(function(i){ return i.quantity + '× ' + bd(i.product_name); }).join('<br>') + '</p><button type="button" data-os-a="csol">🔁 ' + L('Ripeti quest’ordine', 'كرّر الأوردر ده') + '</button></div>';
   var tl = Object.keys(top).sort(function(a, c){ return top[c] - top[a]; }).slice(0, 5); if(tl.length && n > 1) b += '<h4 class="hh4">' + L('Prende sempre', 'بيطلب إيه أكتر') + '</h4><div class="cp-f">' + tl.map(function(z){ var im = H.pm(z); return '<span>' + (im || '<i>🍽️</i>') + '<b>' + bd(z) + '</b><small>×' + top[z] + '</small></span>'; }).join('') + '</div>';
   if(n > 2){
    var DN = [L('domenica', 'الحد'), L('lunedì', 'الاتنين'), L('martedì', 'التلات'), L('mercoledì', 'الأربع'), L('giovedì', 'الخميس'), L('venerdì', 'الجمعة'), L('sabato', 'السبت')], c0 = now.getFullYear() * 12 + now.getMonth(), ms = [5, 4, 3, 2, 1, 0].map(function(i){ return c0 - i; }), mx = Math.max.apply(0, ms.map(function(i){ return M[i] || 0; }).concat([1])), hh = mode(hr), tk = mode(ty);
    b += '<div class="cp-s"><p>🗓️ ' + L('Di solito <b>' + DN[mode(wd)] + '</b> verso le <b>' + hh + ':00</b>', 'غالبًا <b>' + DN[mode(wd)] + '</b> حوالي <b>' + hh + ':00</b>') + '</p><p>' + H.KI[tk] + ' ' + H.kn(tk) + ' · ' + H.PI[mode(py)] + ' ' + H.pn(mode(py)) + '</p><div class="br" dir="ltr">' + ms.map(function(i){ var z = M[i] || 0; return '<span><i style="height:' + Math.max(3, Math.round(z / mx * 54)) + 'px" class="' + (z ? '' : 'o') + '"></i><small>' + new Date(Math.floor(i / 12), i % 12, 1).toLocaleDateString(L('it-IT', 'ar-EG'), {month: 'short'}) + '</small></span>'; }).join('') + '</div></div>';
   }
  }
  d.vo.forEach(function(x, i){ b += '<button type="button" class="li" data-os-a="cvo" data-v="' + i + '"><i>🎟️</i><span><b><bdi>' + E(x.code) + '</bdi></b><small>' + (x.discount_type === 'percent' ? Number(x.value) + '%' : x.value ? eur(x.value) : '') + ' · ' + (x.uses_count >= (x.max_uses || 1) ? L('usato', 'اتستعمل') : L('ancora valido', 'لسه ساري')) + (x.valid_until ? ' · ' + x.valid_until.split('-').reverse().join('/') : '') + '</small></span></button>'; });
  d.fb.forEach(function(f){ b += '<button type="button" class="li" data-os-a="go" data-v="' + f.order_id + '"><i>⭐</i><span><b class="st">' + H.stars(f.rating) + '</b><small>' + (f.comment ? bd('“' + f.comment + '”') : '') + ' #' + f.order_id + '</small>' + (W.bpVoti ? bpVoti.chips(f) : '') + '</span></button>'; });
  b += d.rc.filter(function(c){ return c.status !== 'open'; }).map(RCt).join('');
  /* تحكم */
  var fx = W.bpClienti && bpClienti.fee({n: nm, p: ph});
  b += '<h4 class="hh4">' + L('Gestisci', 'تحكّم') + '</h4><div class="cp-g">' + (W.bpVoucher ? H.line('cvou', '🎟️', L('Regala un buono', 'ابعت له كود خصم'), '') : '') + (W.bpClienti ? '<button type="button" class="li" role="switch" aria-checked="' + !!fx + '" data-os-a="cfee"><i>🛵</i><span><b>' + L('Consegna gratis', 'معفي من التوصيل') + '</b></span><s class="' + (fx ? 'on' : '') + '"></s></button>' : '') + H.line('crec', '⚠️', L('Apri un reclamo', 'سجّل شكوى'), '') + (W.bpProblem ? H.line('cprob', '🚩', L('Segna un avviso', 'حط ملحوظة عليه'), L('compare quando ordina', 'بتبان وهو بيطلب')) : '') + '</div>';
  /* أوردراته */
  if(d.l.length){ var all = v.all || d.l.length <= 6; b += '<h4 class="hh4">' + L('I suoi ordini', 'كل أوردراته') + ' <small>' + d.l.length + (d.l.length >= 100 ? '+' : '') + '</small></h4>' + (all ? d.l : d.l.slice(0, 6)).map(function(o){ return '<button type="button" class="sx-r k-' + H.kind(o) + (st(o) === 'Annullato' ? ' x' : '') + '" data-os-a="go" data-v="' + o.id + '"><span class="t"><b>' + new Date(o.created_at).toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit'}) + '</b><small>#' + o.id + '</small></span><span class="m"><small class="h">' + bd(H.items(o).map(function(i){ return i.quantity + '× ' + base(i.product_name); }).join(' · ')) + '</small></span><span class="e"><b>' + eur(o.total) + '</b></span></button>'; }).join('') + (all ? '' : '<button type="button" class="cp-m" data-os-a="call0">' + L('Vedi tutti', 'اعرض الكل') + ' (' + d.l.length + ')</button>'); }
  else if(!d.err) b += '<p class="mu">' + L('Nessun ordine con questo numero.', 'مفيش أوردرات بالرقم ده.') + '</p>';
  return [hd, b];
 };
})();
