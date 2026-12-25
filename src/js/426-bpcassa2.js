/* ===== b38.479 · «الكاسا» الجديدة: 5 خطوات =====
   افتتاح ← دخل ← مصاريف ← عدّ ← قفل. كل خطوة لوحدها، وكل رقم يفتح أوردراته (bpRp2.list).
   الحساب والخانات والحفظ كلهم في 059.11 (نفس الـid)؛ هنا ترتيب وعرض بس، والحالة من bpCsState. «العد الأعمى» و«من غير إجماليات» محترمين.
   الشكل القديم من ⋯. الرجوع على الجهاز: localStorage.bp_ca_ui='0' */
(function(){
 'use strict';
 var D = document, W = window, R = D.documentElement; if(W.bpCassa2) return;
 try{ if(localStorage.getItem('bp_ca_ui') === '0') return; }catch(e){}
 function id(x){ return D.getElementById(x); }
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function eur(n, g){ return '<bdi class="eu" dir="ltr">' + (Number(n) ? g || '' : '') + (Number(n) || 0).toFixed(2).replace('.', ',') + ' €</bdi>'; }
 function set(el, h){ if(el && el.__h !== h){ el.__h = h; el.innerHTML = h; } }
 function ymd(d){ return toLocalDateStr(d); }
 function hm(t){ return new Date(t).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}); }
 var AR = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="{}"/></svg>';
 function fwd(){ return AR.replace('{}', L('M9 5l7 7-7 7', 'M15 5l-7 7 7 7')); }
 function bck(){ return AR.replace('{}', L('M15 5l-7 7 7 7', 'M9 5l7 7-7 7')); }
 var S = {st: 0, old: false, day: '', cal: false};
 function state(){ try{ return bpCsState(); }catch(e){ return null; } }
 function blind(){ return !!(W.bpBlind && bpBlind()); }
 function tots(){ return !R.classList.contains('bp-nototals') && !blind(); }
 function pm(o){ var p = String(o.payment_method || '').toLowerCase(); return p.indexOf('contanti') >= 0 ? 'cash' : p.indexOf('altro') >= 0 ? 'app' : p.indexOf('da pagare') >= 0 ? 'due' : 'card'; }
 function minus(l, x){ return l.filter(function(o){ return x.indexOf(o) < 0; }); }
 function openO(z){ return z.orders.filter(function(o){ return ['Completato', 'Annullato'].indexOf(normStatus(o.status)) < 0; }); }
 var STP = [['🏁', 'Apertura', 'افتتاح'], ['💰', 'Incassi', 'الدخل'], ['🧾', 'Spese', 'مصاريف'], ['🪙', 'Conta', 'عدّ'], ['🔒', 'Chiudi', 'قفل']];

 function shell(){
  var s = id('csShell'), b = id('bpCa'); if(!s) return null;
  if(!b){ b = D.createElement('div'); b.id = 'bpCa'; b.className = 'no-print'; b.setAttribute('data-noar', '1'); b.innerHTML = '<div class="ca-0"></div><div class="ca-n"></div><div class="ca-c"></div><div class="ca-b"></div><div class="ca-h"></div><div class="ca-s"></div><div class="ca-i"></div>'; s.insertBefore(b, s.firstChild); b.addEventListener('click', tap); b.addEventListener('change', function(e){ if(e.target.type === 'date' && e.target.value){ S.cal = false; csOpenDay(e.target.value); } });
   var n = D.createElement('div'); n.id = 'bpCaN'; n.className = 'no-print'; n.setAttribute('data-noar', '1'); s.querySelector('.ux-steps').insertAdjacentElement('afterend', n); n.addEventListener('click', tap); }
  return b;
 }
 function paint(){
  var z = state(), on = !!z && !!W.bpOrdSheet && !!(W.bpRp2 && bpRp2.list), sh = id('csShell'); R.classList.toggle('bp-ca', on && !S.old); R.classList.toggle('bp-cao', on && S.old); if(!on || !sh) return;
  var b = shell(), $ = function(c){ return b.querySelector(c); }, c = z.c, x = z.D, t = ymd(new Date()); b.dir = id('bpCaN').dir = L('ltr', 'rtl');
  if(S.day !== z.date){ S.day = z.date; S.st = x.closed ? 5 : x.float == null ? 1 : x.counted != null ? 4 : 2; } sh.setAttribute('data-ca', S.st);
  set($('.ca-0'), '<button type="button" class="bk" data-ca="old">' + bck() + '<span>' + L('Torna alla vista nuova', 'ارجع للشكل الجديد') + '</span></button>'); if(S.old) return;
  var d = new Date(z.date + 'T12:00:00'), y = new Date(); y.setDate(y.getDate() - 1); var nm = d.toLocaleDateString(L('it-IT', 'ar-EG-u-nu-latn'), {weekday: 'long', day: 'numeric', month: 'long'});
  set($('.ca-n'), '<button type="button" data-ca="prev" aria-label="' + L('Giorno prima', 'اليوم اللي قبله') + '">' + bck() + '</button><button type="button" class="lb" data-ca="cal" aria-expanded="' + S.cal + '"><b>' + E(nm.charAt(0).toUpperCase() + nm.slice(1)) + '</b><small>' + (z.date === t ? L('Oggi', 'النهارده') : z.date === ymd(y) ? L('Ieri', 'امبارح') : z.date.slice(0, 4)) + ' · 📅</small></button><button type="button" data-ca="next"' + (z.date >= t ? ' disabled' : '') + ' aria-label="' + L('Giorno dopo', 'اليوم اللي بعده') + '">' + fwd() + '</button><button type="button" data-ca="more" aria-label="' + L('Altro', 'المزيد') + '">⋯</button>');
  set($('.ca-c'), S.cal ? '<label>' + L('Scegli il giorno', 'اختار اليوم') + '<input type="date" max="' + t + '" value="' + z.date + '"></label>' : '');
  var drift = x.closed && x.closed.snap && Math.abs(z.st.totalRevenue - x.closed.snap.rev) > .005;
  set($('.ca-b'), '<p class="' + (x.closed ? 'k' : z.date < t ? 'w' : '') + '">' + (x.closed ? '🔒 ' + L('Chiusa alle ', 'اتقفلت الساعة ') + '<bdi>' + hm(x.closed.at) + '</bdi> · ' + bd(String(x.closed.by || '').split('@')[0]) : z.date < t ? '⚠️ ' + L('Questa giornata non è stata chiusa', 'اليوم ده لسه ما اتقفلش') : '🟢 ' + L('Giornata aperta', 'اليوم مفتوح')) + (z.cloud === false ? ' · 💾 ' + L('salvato solo su questo dispositivo', 'محفوظ على الجهاز ده بس') : '') + '</p>' + (drift && tots() ? '<p class="w">⚠️ ' + L('Dopo la chiusura gli incassi sono cambiati: ', 'الدخل اتغيّر بعد القفل: ') + eur(x.closed.snap.rev) + ' → ' + eur(z.st.totalRevenue) + '</p>' : ''));
  set($('.ca-h'), tots() ? '<button type="button" data-ca="all"><small>' + L('Incasso del giorno', 'دخل اليوم') + '</small><b>' + eur(z.st.totalRevenue) + '</b><span>' + z.st.validCount + ' ' + L('ordini', 'أوردر') + '</span></button><button type="button" data-ca="go:4"><small>' + L('Deve esserci nel cassetto', 'المفروض في الدرج') + '</small><b>' + eur(c.expected) + '</b><span>' + (c.diff == null ? L('ancora da contare', 'لسه ما اتعدّش') : Math.abs(c.diff) < .005 ? '✅ ' + L('torna', 'مظبوط') : (c.diff > 0 ? '▲ ' : '▼ ') + eur(Math.abs(c.diff), c.diff > 0 ? '+' : '−')) + '</span></button>' : '');
  var out = c.mv.spesa + c.mv.prel, pend = c.cashOpen.n + c.posOpen.n, V = [x.float != null ? eur(x.float) : '—', tots() ? eur(c.cashIn) : '💵', out ? eur(out, '−') : '—', x.counted != null ? eur(x.counted) : '—', x.closed ? '✓' : ''], ok = [x.float != null, !pend, (x.moves || []).length > 0, x.counted != null, !!x.closed];
  set($('.ca-s'), STP.map(function(s, i){ return '<button type="button" data-ca="go:' + (i + 1) + '" class="' + (S.st === i + 1 ? 'on' : '') + (ok[i] ? ' ok' : '') + '" aria-current="' + (S.st === i + 1 ? 'step' : 'false') + '"><i>' + s[0] + (ok[i] ? '<u>✓</u>' : i === 1 && pend ? '<u class="w">' + pend + '</u>' : '') + '</i><b>' + L(s[1], s[2]) + '</b><small>' + V[i] + '</small></button>'; }).join(''));
  set($('.ca-i'), S.st === 2 ? income(z) : S.st === 5 ? recap(z) : '');
  set(id('bpCaN'), (S.st > 1 ? '<button type="button" data-ca="go:' + (S.st - 1) + '">' + bck() + '<span>' + L(STP[S.st - 2][1], STP[S.st - 2][2]) + '</span></button>' : '<i></i>') + (S.st < 5 ? '<button type="button" class="n" data-ca="go:' + (S.st + 1) + '"><span>' + L('Avanti: ', 'اللي بعده: ') + L(STP[S.st][1], STP[S.st][2]) + '</span>' + fwd() + '</button>' : ''));
 }
 function row(a, i, t, n, v, cl){ return '<button type="button" class="r ' + (cl || '') + '" data-ca="' + a + '"><i>' + i + '</i><span><b>' + t + '</b><small>' + n + '</small></span><strong>' + v + '</strong><u>' + fwd() + '</u></button>'; }
 function nO(n){ return n + ' ' + L(n === 1 ? 'ordine' : 'ordini', 'أوردر'); }
 function income(z){
  var c = z.c, s = z.st, inn = (z.D.moves || []).filter(function(m){ return m.type === 'versamento'; }).length, h = '';
  if(blind()) return '<div class="cd"><p>' + L('I totali li vede solo il responsabile. Passa alle spese e poi conta i contanti.', 'الإجماليات عند المدير بس. سجّل المصاريف وبعدين عدّ الكاش.') + '</p></div>' + (c.cashOpen.n ? '<div class="cd">' + row('l:co', '⏳', L('Contanti da incassare', 'كاش لسه ما اتحصلش'), nO(c.cashOpen.n), '', 'w') + '</div>' : '');
  h += row('l:cash', '💵', L('Contanti incassati', 'كاش اتقبض'), nO(s.cashCount - c.cashOpen.n), eur(c.cashIn)) + row('l:card', '💳', L('Carta incassata', 'بطاقة اتقبضت'), nO(s.cardCount - c.posOpen.n), eur(c.posExp));
  if(s.bnCount) h += row('l:bn', '🎫', L('Buoni pasto', 'بونات أكل'), s.bnPz + ' ' + L(s.bnPz === 1 ? 'buono' : 'buoni', 'بون') + ' · ' + nO(s.bnCount), eur(s.bnTotal)); if(s.appCount) h += row('l:app', '📲', L('App (Deliveroo, Glovo…)', 'تطبيقات (ديليفرو، جلوفو…)'), nO(s.appCount), eur(s.appTotal)); if(s.dueCount) h += row('l:due', '🕓', L('Da pagare', 'لسه ما اتدفعش'), nO(s.dueCount), eur(s.dueTotal), 'w'); if(c.mv.in) h += row('l:in', '➕', L('Entrate registrate', 'دخل متسجّل بإيدك'), inn + ' ' + L('movimenti', 'حركة'), eur(c.mv.in));
  return '<div class="cd">' + h + '</div>' + (c.cashOpen.n || c.posOpen.n ? '<div class="cd"><h3>⏳ ' + L('Non ancora incassati', 'لسه ما اتحصلوش') + '</h3><p>' + L('Ordini aperti e senza «pagato»: non sono nei totali qui sopra.', 'أوردرات مفتوحة ومش متعلّم عليها «اتدفع»، ومش محسوبة في الأرقام اللي فوق.') + '</p>' + (c.cashOpen.n ? row('l:co', '💵', L('Contanti', 'كاش'), nO(c.cashOpen.n), eur(c.cashOpen.tot), 'w') : '') + (c.posOpen.n ? row('l:po', '💳', L('Carta', 'بطاقة'), nO(c.posOpen.n), eur(c.posOpen.tot), 'w') : '') + '</div>' : '');
 }
 function ln(t, v, cl){ return '<div class="l ' + (cl || '') + '"><span>' + t + '</span><b>' + v + '</b></div>'; }
 function recap(z){
  var c = z.c, x = z.D, o = openO(z), w = '', b = blind(); if(!x.closed){ if(x.counted == null) w += row('go:4', '🪙', L('Non hai contato i contanti', 'لسه ما عدّيتش الكاش'), L('tocca per contare', 'دوس عشان تعدّ'), '', 'w'); if(o.length) w += row('l:open', '⏳', L('Ordini ancora aperti', 'أوردرات لسه مفتوحة'), nO(o.length), '', 'w'); if(x.pos == null && z.st.cardCount) w += row('go:4', '💳', L('Manca il totale del POS', 'ناقص إجمالي جهاز البوس'), L('dallo scontrino di chiusura', 'من إيصال قفل الجهاز'), '', 'w'); }
  return (W.bpChiusura ? bpChiusura.rows(z) : '') + (w ? '<div class="cd">' + w + '</div>' : x.closed ? '' : '<div class="cd ok"><p>✅ ' + L('Tutto pronto per chiudere.', 'كله جاهز للقفل.') + '</p></div>') + '<div class="cd rc"><h3>' + L('Il cassetto', 'الدرج') + '</h3>' + ln('🏁 ' + L('Fondo iniziale', 'فكة البداية'), eur(c.fl)) + (b ? '' : ln('💵 ' + L('Contanti incassati', 'كاش اتقبض'), eur(c.cashIn, '+'))) + (c.mv.in ? ln('➕ ' + L('Entrate', 'دخل متسجّل'), eur(c.mv.in, '+')) : '') + ln('🧾 ' + L('Spese', 'مصاريف'), eur(c.mv.spesa, '−')) + ln('🏦 ' + L('Prelievi', 'سحب'), eur(c.mv.prel, '−')) + (b ? '' : ln('= ' + L('Deve esserci', 'المفروض موجود'), eur(c.expected), 't')) + ln('🪙 ' + L('Contato', 'اللي عدّيته'), x.counted == null ? '—' : eur(x.counted), 't') + (b || c.diff == null ? '' : ln(L('Differenza', 'الفرق'), Math.abs(c.diff) < .005 ? '✅ 0' : eur(Math.abs(c.diff), c.diff > 0 ? '+' : '−'), Math.abs(c.diff) < .005 ? 'g' : 'd')) + (c.deposit == null ? '' : ln('📅 ' + L('Resta per domani', 'يفضل لبكرة'), eur(c.tom)) + ln('💼 ' + L('Da portare via', 'تاخده للبنك أو الخزنة'), eur(c.deposit), 't')) + (b || c.posDiff == null ? '' : ln('💳 ' + L('Differenza POS', 'فرق البوس'), Math.abs(c.posDiff) < .005 ? '✅ 0' : eur(Math.abs(c.posDiff), c.posDiff > 0 ? '+' : '−'), Math.abs(c.posDiff) < .005 ? 'g' : 'd')) + '</div>';
 }
 function lst(k){
  var z = state(); if(!z) return; var v = z.st.validOrders, c = z.c, T = {bn: ['🎫 ' + L('Buoni pasto', 'بونات أكل'), v.filter(function(o){ return !!bpBn(o); })], all: ['🧾 ' + L('Tutti gli ordini', 'كل الأوردرات'), v], cash: ['💵 ' + L('Contanti incassati', 'كاش اتقبض'), minus(v.filter(function(o){ return pm(o) === 'cash'; }), c.cashOpen.rows)], card: ['💳 ' + L('Carta incassata', 'بطاقة اتقبضت'), minus(v.filter(function(o){ return pm(o) === 'card'; }), c.posOpen.rows)], app: ['📲 App', v.filter(function(o){ return pm(o) === 'app'; })], due: ['🕓 ' + L('Da pagare', 'لسه ما اتدفعش'), v.filter(function(o){ return pm(o) === 'due'; })], co: ['⏳ ' + L('Contanti da incassare', 'كاش لسه ما اتحصلش'), c.cashOpen.rows], po: ['⏳ ' + L('Carta da incassare', 'بطاقة لسه ما اتحصلتش'), c.posOpen.rows], open: ['⏳ ' + L('Ordini ancora aperti', 'أوردرات لسه مفتوحة'), openO(z)]}[k];
  if(k === 'in'){ bpOrdSheet.push({v: 'x', html: function(){ return ['<div class="ti0"><b>➕ ' + L('Entrate registrate', 'دخل متسجّل بإيدك') + '</b><small>' + eur(z.c.mv.in) + '</small></div>', (z.D.moves || []).filter(function(m){ return m.type === 'versamento'; }).map(function(m){ return '<div class="cd"><h4>' + bd(m.reason) + '<span>' + eur(m.amount) + '</span></h4><p class="mu"><bdi>' + hm(m.ts) + '</bdi>' + (m.note ? ' · ' + bd(m.note) : '') + '</p></div>'; }).join('')]; }, tap: function(){ return false; }}); return; }
  T[1].forEach(function(o){ try{ var i = z.items.get(o.id); if(i && !itemsByOrder.get(o.id)) itemsByOrder.set(o.id, i); }catch(e){} }); bpRp2.list(T[0], T[1].slice().sort(function(a, b){ return new Date(bpEffTs(b)) - new Date(bpEffTs(a)); }), '', '', false);
 }
 function more(){
  var li = function(a, i, t, s){ return '<button type="button" class="li" data-os-a="' + a + '"><i>' + i + '</i><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span><u>' + fwd() + '</u></button>'; };
  bpOrdSheet.push({v: 'x', html: function(){ return ['<div class="ti0"><b>' + L('Cassa', 'الكاسا') + '</b><small></small></div>', (blind() ? '' : li('z', '🖨️', L('Report Z', 'تقرير Z'), L('scontrino di chiusura', 'إيصال القفل'))) + (tots() ? li('rep', '📊', L('Report del giorno', 'تقرير اليوم'), L('prodotti, clienti, orari', 'أصناف وزباين وساعات')) + (W.bpReportOpen && W.BP_ROLE === 'manager' ? li('xls', '🎛️', L('Componi il report Excel', 'صمّم تقرير Excel')) : '') + li('hist', '📚', L('Chiusure passate', 'القفلات القديمة')) : '') + li('ref', '🔄', L('Aggiorna', 'تحديث')) + li('hide', '🙈', L('Nascondi la cassa', 'اخفي الكاسا')) + li('old', '📒', L('Vista di prima', 'الشكل القديم'))]; },
   tap: function(a){ if(['z', 'rep', 'xls', 'hist', 'ref', 'hide', 'old'].indexOf(a) < 0) return false; bpOrdSheet.close(); if(a === 'z') printCassaSummary(); else if(a === 'rep'){ switchTab('analytics'); bpRp2.day(S.day); } else if(a === 'xls') bpReportOpen('build'); else if(a === 'ref') renderCassaReport(); else if(a === 'hide') lockCassaView(); else if(a === 'old'){ S.old = true; paint(); } else { var m = D.querySelector('#csShell .ux-more'); if(m){ m.open = true; var h = null; try{ bpCasStat.tab('h'); }catch(e){} (h || m).scrollIntoView({behavior: 'smooth', block: 'center'}); } } }});
 }
 function tap(e){
  if(e.target.closest('[data-qc]')) return; var b = e.target.closest('[data-ca]'); if(!b) return; var a = b.getAttribute('data-ca'); try{ navigator.vibrate && navigator.vibrate(8); }catch(z){}
  if(a === 'prev' || a === 'next'){ S.cal = false; csShiftDay(a === 'prev' ? -1 : 1); } else if(a === 'cal'){ S.cal = !S.cal; paint(); } else if(a === 'more') more(); else if(a === 'old'){ S.old = false; paint(); scrollTo(0, 0); }
  else if(a.indexOf('go:') === 0){ S.st = Number(a.slice(3)); paint(); var y = id('bpCa').querySelector('.ca-s').getBoundingClientRect().top; if(y < 0) scrollBy(0, y - 60); } else lst(a.replace('l:', ''));
 }
 W.__bpBack && W.__bpBack.push(function(){ var t = id('cassaTab'); if(!t || t.classList.contains('hidden') || id('bpOs')) return false; if(S.old){ S.old = false; paint(); return true; } if(S.cal){ S.cal = false; paint(); return true; } return false; });
 W.bpCsHook = paint; W.bpCassa2 = {paint: paint, state: S};
})();
