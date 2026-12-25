/* ===== b38.480 · «الخطة» الجديدة، بنفس روح «الطلبات» =====
   «ابدأ دلوقتي» كبيرة فوق، وتلات أقسام: الشغل / التوصيل / الفرن (تابات على التليفون، جنب بعض على التابلت).
   كل صف يفتح الأوردر (bpOrdSheet). الحساب كله في 293 (buildPlan / delivGroups / recommend)، والأزرار data-a بتاعته؛ هنا عرض بس.
   الشكل القديم من ⋯. الرجوع على الجهاز: localStorage.bp_pi_ui='0' */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpPiano2) return;
 try{ if(localStorage.getItem('bp_pi_ui') === '0') return; }catch(e){}
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 var S = {t: 'w', old: false, g: ''}, X = W.bpPnApi;
 function nm(o){ return bd(String(o.customer_name || '').trim() || '#' + o.id); }
 function sh(s){ return E(String(s || '').replace(/,?\s*\b\d{5}\b.*$/, '')); }
 function nMin(n){ if(n < 60) return n + ' ' + L('min', 'دقيقة'); var h = Math.floor(n / 60), m = n % 60; return h + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ' ' + L('h', 'ساعة'); }
 function sMin(n){ n = Math.round(n); return n < 60 ? n + L(' min', ' د') : Math.floor(n / 60) + 'h' + (n % 60 < 10 ? '0' : '') + n % 60; }
 function what(a){
  var t = []; if(a.pz) t.push('<i>🍕</i>' + a.pz); if(a.fam) t.push('<i>🍕</i>' + a.fam + ' <em>Maxi</em>'); if(a.pan) t.push('<i>🥙</i>' + a.pan); if(a.fr) t.push('<i>🍟</i>' + a.fr);
  return t.length ? t.map(function(x){ return '<b class="q" dir="ltr">' + x + '</b>'; }).join('') : '<b class="q">🥤</b>';
 }
 function giTag(id){ var i = X.gi(id); return i < 0 ? '' : '<span class="gt" style="--c:' + X.col(i)[0] + '">G' + (i + 1) + '</span>'; }
 function dueTx(r){ return (r.deliv ? '🛵 ' + L('dal cliente ', 'عند الزبون ') : '🛍️ ' + L('pronto ', 'يتسلّم ')) + '<bdi>' + X.hm(r.due) + '</bdi>'; }
 function hero(r, P){
  var l = P.now - r.start, id = E(r.id);
  return '<section class="hr' + (l > 2 ? ' lt' : '') + '"><button type="button" class="ho" data-p2="o:' + id + '"><small>▶ ' + L('Inizia adesso', 'ابدأ دلوقتي') + (l > 0 ? ' · ' + L('in ritardo di ', 'متأخر ') + nMin(l) : '') + '</small><strong>' + nm(r.o) + '<u>#' + id + '</u></strong><span class="qs">' + what(r.a) + '</span><span>' + dueTx(r) + (r.ovenIn != null ? ' · 🔥 <bdi>' + X.hm(r.ovenIn) + '</bdi>' : '') + giTag(r.id) + '</span>' + (r.noOven ? '<em class="wa">⚠️ ' + L('Forno spento a quell’ora', 'الفرن مطفي في الوقت ده') + '</em>' : '') + (r.pend ? '<em class="wa">🌐 ' + L('Online: conferma prima l’ordine', 'أونلاين: أكّد الأوردر الأول') + '</em>' : '') + tardi(r, 'wa') + '</button><div class="ha"><button type="button" class="go" data-a="go" data-id="' + id + '">✓ ' + L('Inizia', 'ابدأ') + '</button><button type="button" data-a="sooner" data-id="' + id + '" aria-label="' + L('5 minuti prima', 'قدّم 5 دقايق') + '" dir="ltr">−5</button><button type="button" data-a="later" data-id="' + id + '" aria-label="' + L('5 minuti dopo', 'أجّل 5 دقايق') + '" dir="ltr">+5</button></div>' + (r.late > 2 && W.bpTardi ? avv(r) : '') + '</section>';
 }
 /* b38.517: هيتأخر كام، وهيوصل إمتى فعلاً */
 function tardi(r, c){ return r.late > 2 ? '<em class="' + (c || 'lt') + '">⏰ ' + L('Arriva verso le ', r.deliv ? 'هيوصل حوالي ' : 'هيجهز حوالي ') + '<bdi>' + X.hm(r.est) + '</bdi> · ' + L('ritardo ', 'متأخر ') + nMin(r.late) + '</em>' : ''; }
 function avv(r){ return '<button type="button" class="lw" data-late="' + E(r.id) + '">💬 ' + L('Avvisa il cliente', 'بلّغ الزبون') + '</button>'; } /* b38.518 */
 function row(r, P){
  var prep = r.s === 'In preparazione', l = P.now - r.start, late = !prep && l > 2, t = prep ? r.due - (r.deliv ? P.C.travel : 0) - P.C.readyBefore : r.start, id = E(r.id), pl = prep ? P.now - t : l;
  return '<div class="rw' + (late || (prep && pl > 2) ? ' lt' : '') + '"><button type="button" class="rm" data-p2="o:' + id + '"><time><b>' + X.hm(t) + '</b><small>' + (pl > 2 ? L('+', 'فات ') + '<bdi>' + sMin(pl) + '</bdi>' : prep ? L('pronto', 'يجهز') : pl < 0 ? L('tra ', 'بعد ') + '<bdi>' + sMin(-pl) + '</bdi>' : L('adesso', 'دلوقتي')) + '</small></time><span><strong>' + nm(r.o) + giTag(r.id) + '</strong><span class="qs">' + what(r.a) + '</span><small>' + dueTx(r) + (r.noOven ? ' · ⚠️ ' + L('forno spento', 'الفرن مطفي') : '') + '</small>' + (prep && r.o.k_done === true ? '<em>✓ ' + L('Cucina finita, manca la pizza', 'المطبخ خلّص، مستني البيتزا') + '</em>' : '') + (r.pend ? '<em>🌐 ' + L('Online, da confermare', 'أونلاين، لسه ما اتأكدش') + '</em>' : '') + tardi(r) + '</span></button>' + (prep ? '<button type="button" class="ok" data-a="rdy" data-id="' + id + '">✓ ' + L('Pronto', 'جاهز') + '</button>' : '<button type="button" class="st" data-a="go" data-id="' + id + '" aria-label="' + L('Inizia', 'ابدأ') + '">▶</button>') + '</div>' + (r.late > 2 && W.bpTardi ? avv(r) : '');
 }
 function sec(t, h, n){ return '<section class="sc"><h3>' + t + (n != null ? '<b>' + n + '</b>' : '') + '</h3>' + h + '</section>'; }
 function work(P){
  var N = P.rows.filter(function(r){ return r.s === 'Nuovo'; }), due = N.filter(function(r){ return r.start <= P.now + 1; }), nx = N.filter(function(r){ return due.indexOf(r) < 0; }), pr = P.rows.filter(function(r){ return r.s === 'In preparazione'; }), h = '';
   if(P.solo && P.rows.length) h += '<p class="nt so">👤 ' + L('In cucina c’è una sola persona: i tempi sono calcolati così.', 'جوه واحد بس دلوقتي، والمواعيد محسوبة على كده.') + '</p>';
  if(P.lateN) h += '<p class="nt r">⏰ ' + (P.lateN === 1 ? L('Un ordine non arriva in orario: avvisa il cliente.', 'فيه أوردر مش هيلحق ميعاده: كلّم الزبون.') : P.lateN + ' ' + L('ordini non arrivano in orario: avvisa i clienti.', 'أوردرات مش هيلحقوا ميعادهم: كلّم الزباين.')) + '</p>';
  if(due.length) h += hero(due[0], P); else h += '<section class="hr fr"><div class="ho"><small>✓ ' + L('Niente da iniziare adesso', 'مفيش حاجة تبدأها دلوقتي') + '</small><strong>' + (nx.length ? L('Il prossimo tra ', 'الجاي بعد ') + nMin(Math.max(1, nx[0].start - P.now)) : L('Nessun ordine in coda', 'مفيش أوردرات مستنية')) + '</strong></div></section>';
  if(due.length > 1) h += sec('▶ ' + L('Subito dopo', 'وبعده على طول'), due.slice(1).map(function(r){ return row(r, P); }).join(''), due.length - 1);
  if(pr.length) h += sec('👨‍🍳 ' + L('In preparazione', 'شغالين عليها'), pr.map(function(r){ return row(r, P); }).join(''), pr.length);
  if(nx.length) h += sec('🕒 ' + L('Più tardi', 'بعدين'), nx.map(function(r){ return row(r, P); }).join(''), nx.length); return h;
 }
 function dl(o, C, k){
  var d = X.due(o, C), s = X.stat(o), rs = ''; try{ rs = bpRestoTx(o); }catch(e){}
  return '<button type="button" class="dl" data-p2="o:' + E(o.id) + '">' + (k ? '<i>' + k + '</i>' : '') + '<span><strong>' + nm(o) + '</strong><small>' + bd(sh(o.address)) + '</small>' + (rs ? '<em>💶 ' + rs + '</em>' : '') + '</span><span class="de"><b>' + (d == null ? '' : X.hm(d)) + '</b><small class="s' + (s === 'Pronto' ? 'p' : s === 'In consegna' ? 'f' : s === 'Nuovo' ? 'n' : 'c') + '">' + (s === 'Pronto' ? L('pronto', 'جاهز') : s === 'In consegna' ? L('in viaggio', 'في الطريق') : s === 'Nuovo' ? L('da iniziare', 'لسه') : L('in cucina', 'بيتعمل')) + '</small></span></button>';
 }
 function deliv(P, G, st){
  var C = P.C, max = Math.max(1, Math.round(C.perDriver) || 3), tr = C.travel + (C.rain ? C.rainExtra : 0), inf = X.slots(st, P, C), can = X.can(), h = '', sl = st && st.slots || [];
  function gn(i){ return sl[i].name ? bd(sl[i].name) : L('Giro ', 'لفّة ') + (i + 1); }
  G.forEach(function(g){
   var f = Math.min.apply(null, g.map(function(x){ return x.t; })), lv = f - tr, late = lv < P.now - 2, ids = g.map(function(x){ return x.id; }).join(','), rc = sl.length ? X.rec(st, inf, g.length, lv, max) : null, op = S.g === ids || !rc || rc.i < 0;
   h += '<section class="sc gp"><h3>📍 ' + (g.length > 1 ? g.length + ' ' + L('vicini, insieme', 'قريبين من بعض') : L('Da solo', 'لوحده')) + '<b class="' + (late ? 'r' : '') + '">' + L('esce ', 'يخرج ') + X.hm(lv) + '</b></h3>' + g.map(function(x){ return dl(x.o, C); }).join('');
   if(rc && rc.kind !== 'ok') h += '<p class="nt ' + (rc.kind === 'wait' ? '' : 'r') + '">' + (rc.kind === 'wait' ? '⏳ ' + gn(rc.i) + L(' rientra verso le ', ' راجع حوالي ') + '<bdi>' + X.hm(rc.ret) + '</bdi>' : rc.kind === 'need' ? '⚠️ ' + L('Il primo giro non fa in tempo: meglio ', 'اللفّة الأولى مش هتلحق، الأحسن ') + gn(rc.i) : '⛔ ' + L('Nessun autista libero in tempo', 'مفيش سواق فاضي يلحق')) + '</p>';
   if(can && sl.length) h += '<div class="as">' + (rc && rc.i >= 0 && !op ? '<button type="button" class="go" style="--c:' + X.col(rc.i)[0] + '" data-a="assign" data-s="' + E(sl[rc.i].id) + '" data-ids="' + E(ids) + '">' + L('Dai a ', 'اديها ') + gn(rc.i) + '<small dir="ltr">' + (inf[rc.i] ? inf[rc.i].n : 0) + '/' + max + '</small></button><button type="button" data-p2="g:' + E(ids) + '">' + L('Altro giro', 'حد تاني') + '</button>' : sl.map(function(s, i){ if(inf[i] && inf[i].off && sl.some(function(q, j){ return !(inf[j] && inf[j].off); }) && S.g !== ids) return ''; return '<button type="button" class="go" style="--c:' + X.col(i)[0] + '" data-a="assign" data-s="' + E(s.id) + '" data-ids="' + E(ids) + '">' + gn(i) + '<small dir="ltr">' + (inf[i] ? inf[i].n : 0) + '/' + max + (inf[i] && inf[i].out ? ' 🛵' : '') + '</small></button>'; }).join('')) + '</div>';
   h += '</section>';
  });
  /* b38.517: توصيلات شايلها حد مالوش لفّة */
  var sm = {}, ex = {}; sl.forEach(function(s){ sm[String(s.email || '').toLowerCase()] = 1; }); try{ (orders || []).forEach(function(o){ var e = String(o.route_driver || '').toLowerCase(), s = X.stat(o); if(e && !sm[e] && o.address && /^(Nuovo|In preparazione|Pronto|In consegna)$/.test(s)) (ex[e] = ex[e] || []).push(o); }); }catch(e){}
  Object.keys(ex).forEach(function(e){ h += '<section class="sc gi" style="--c:#6b5232;--b:#f3ead7"><h3>🛵 ' + bd(W.bpGiro2 ? bpGiro2.name(e) : e.split('@')[0]) + ' <small>' + ex[e].length + '</small></h3>' + ex[e].map(function(o, k){ return dl(o, C, k + 1); }).join('') + '</section>'; });
  sl.forEach(function(s, i){
   var os = (st.routes[s.id] || []).map(X.byId).filter(Boolean); if(!os.length) return; var f = Math.min.apply(null, os.map(function(o){ var d = X.due(o, C); return d == null ? 1e9 : d; })), out = inf[i] && inf[i].out;
   h += '<section class="sc gi" style="--c:' + X.col(i)[0] + ';--b:' + X.col(i)[1] + '"><h3>🛵 ' + gn(i) + ' <small>' + os.length + '/' + max + '</small><b>' + (out ? L('rientra ', 'راجع ') + X.hm(inf[i].ret) : f < 1e9 ? L('esce ', 'يخرج ') + X.hm(f - tr) : '') + '</b></h3>' + os.map(function(o, k){ return dl(o, C, k + 1); }).join('') + (s.email ? '' : '<p class="nt">⚠️ ' + L('Giro senza autista: non arriva sul telefono', 'اللفّة من غير سواق مربوط، مش هتوصل على تليفونه') + '</p>') + '</section>';
  });
  return h || '<section class="sc"><p class="em">🛵 ' + L('Nessuna consegna adesso', 'مفيش توصيل دلوقتي') + '</p></section>';
 }
 /* b38.493: كام فرن شغال دلوقتي، وتغيير «النهارده بس» بدوسة */
 function today(P){
  var C = P.C, d = new Date().getDay(), l = X.ovens ? X.ovens() : (C.ovensL && C.ovensL[d]) || [], nx = l.filter(function(o){ return o.from; })[0], now = P.ovNow, ov = C.ovDay ? C.ovDay.n : 0, cv = X.can() || W.BP_ROLE === 'manager' || W.BP_ROLE === 'cashier';
  function b(n, t){ return '<button type="button" data-a="ovday" data-n="' + n + '" aria-pressed="' + (ov === n) + '" class="' + (ov === n ? 'on' : '') + '">' + t + '</button>'; }
  return '<section class="sc od"><h3>🔥 ' + (now === 1 ? L('1 forno acceso', 'فرن واحد شغال') : now === 2 ? L('2 forni accesi', 'فرنين شغالين') : now ? now + ' ' + L('forni accesi', 'أفران شغالة') : L('Forni spenti', 'الأفران مطفية')) + '<b>' + P.cap15 + ' 🍕 / 15′</b></h3><p class="os">' + (ov ? L('Cambiato solo per oggi.', 'متغيّر للنهارده بس.') : nx && now < l.length ? L('Il secondo si accende alle ', 'التاني يشتغل الساعة ') + '<bdi>' + E(nx.from) + '</bdi>' : L('Come da orario dei forni.', 'زي جدول الأفران.')) + '</p>' + (P.alone ? '<p class="nt">' + L('Due forni ma una sola persona alla pizza: la capacità resta quella di uno.', 'فرنين بس واحد بس على البيتزا: السعة زي فرن واحد.') + '</p>' : '') + (cv ? '<div class="od-b">' + b(0, L('Da orario', 'زي الجدول')) + b(1, L('Oggi 1', 'النهارده واحد')) + b(2, L('Oggi 2', 'النهارده اتنين')) + '</div>' : '') + '</section>';
 }
 function oven(P){
  if(!P.batches.length) return today(P) + '<section class="sc"><p class="em">🔥 ' + L('Nessuna infornata in programma', 'مفيش حاجة داخلة الفرن') + '</p></section>';
  return today(P) + '<section class="sc"><h3>🍕 ' + L('Infornate', 'دخول الفرن') + '</h3>' + P.batches.slice(0, 10).map(function(b){ var ov = b.slots > b.cap, n = Math.ceil(b.slots - .01); return '<div class="ov' + (ov ? ' r' : '') + '"><time><b>' + b.t + '</b></time><div><div class="br" role="img" aria-label="' + n + '/' + b.cap + '"><i style="width:' + Math.min(100, b.cap ? n / b.cap * 100 : 100) + '%"></i></div>' + b.list.map(function(r){ return '<button type="button" class="ot" data-p2="o:' + E(r.id) + '">' + nm(r.o) + ' ' + what({pz: r.a.pz, fam: r.a.fam, pan: 0, fr: 0}) + (b.part && b.part[r.id] ? ' <small dir="ltr">(' + b.part[r.id] + ')</small>' : '') + '</button>'; }).join('') + '</div><b dir="ltr">' + n + '/' + b.cap + '</b></div>'; }).join('') + '</section>';
 }
 W.bpPnView = function(P){
  X = W.bpPnApi; if(!X || !W.bpOrdSheet) return null; if(S.old){ setTimeout(old, 0); return null; }
  var st = X.giri(), G = X.groups(P), nd = G.reduce(function(a, g){ return a + g.length; }, 0), C = P.C, ns = P.rows.length;
  if(st && st.slots) st.slots.forEach(function(s){ nd += (st.routes[s.id] || []).map(X.byId).filter(Boolean).length; });
  function tb(k, i, t, n){ return '<button type="button" data-p2="t:' + k + '" class="' + (S.t === k ? 'on' : '') + '" aria-pressed="' + (S.t === k) + '"><i>' + i + '</i><b>' + n + '</b><span>' + t + '</span></button>'; }
  return '<div class="p2-w" data-noar="1" data-t="' + S.t + '" dir="' + L('ltr', 'rtl') + '"><div class="p2-h"><div class="tt"><b>' + L('Piano', 'الخطة') + '</b><span class="pn-clk">' + X.hm(P.now) + '</span></div><button type="button" data-a="rain" class="' + (C.rain ? 'on' : '') + '" aria-pressed="' + !!C.rain + '" aria-label="' + L('Piove', 'مطر') + '">🌧</button><button type="button" data-p2="more" aria-label="' + L('Altro', 'المزيد') + '">⋯</button><button type="button" class="pn-x" data-a="close" aria-label="' + L('Chiudi', 'قفل') + '">✕</button></div>'
   + '<button type="button" class="p2-c" data-p2="chi"><span>👥 ' + P.staff.filter(function(p){ return X.inWin(p, P.now); }).length + '</span><span>🔥 ' + P.ovNow + ' ' + L(P.ovNow === 1 ? 'forno' : 'forni', 'فرن') + '</span><span>🍕 ' + P.benchNow + '</span><span>🥙 ' + P.kebabNow + '</span><span>🛵 ' + P.drvNow + (P.outP && P.outP.length ? ' (' + P.outP.length + ' ' + L('fuori', 'برّه') + ')' : '') + '</span><span>' + L('strada ', 'الطريق ') + (C.travel + (C.rain ? C.rainExtra : 0)) + '′</span>' + (W.bpPrintStart && bpPrintStart.on() ? '<span>🖨️ ' + L('auto', 'لوحدها') + '</span>' : '') + '<u>›</u></button>'
   + '<div class="p2-t">' + tb('w', '👨‍🍳', L('Lavoro', 'الشغل'), ns) + tb('d', '🛵', L('Consegne', 'التوصيل'), nd) + tb('o', '🔥', L('Forno', 'الفرن'), P.batches.length) + '</div><div class="p2-b"><div class="c w">' + work(P) + '</div><div class="c d">' + deliv(P, G, st) + '</div><div class="c o">' + oven(P) + '</div></div></div>';
 };
 function more(){
  var li = function(a, i, t, s){ return '<button type="button" class="li" data-os-a="' + a + '"><i>' + i + '</i><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span></button>'; }, A = W.bpAnnunci;
  bpOrdSheet.push({v: 'x', html: function(){ var on = A && A.isOn && A.isOn(); return ['<div class="ti0"><b>' + L('Piano', 'الخطة') + '</b><small></small></div>', li('chi', '👥', L('Chi lavora adesso', 'مين شغال دلوقتي'), L('solo per oggi, con un tocco', 'للنهارده بس، بدوسة')) + li('set', '⚙️', L('Impostazioni del piano', 'إعدادات الخطة'), L('tempi, forni, persone di ogni giorno', 'الأوقات والأفران وناس كل يوم')) + (W.bpPrintStart ? li('prs', '🖨️', L('Stampa all’ora di inizio', 'الطباعة وقت البداية'), bpPrintStart.on() ? L('accesa: il foglio esce da solo', 'شغالة: الورقة بتطلع لوحدها') : L('spenta', 'مطفية')) : '') + (A ? li('ann', on ? '🔊' : '🔇', L('Annunci a voce', 'النداء بالصوت'), on ? L('acceso, tocca per spegnere', 'شغال، دوس عشان تقفله') : L('spento, tocca per accendere', 'مقفول، دوس عشان تشغّله')) + li('annc', '🎚️', L('Impostazioni annunci', 'إعدادات النداء')) : '') + (W.bpGuideOpen ? li('help', '❓', L('Guida', 'الدليل')) : '') + li('old', '📒', L('Vista di prima', 'الشكل القديم'))]; },
   tap: function(a){ if(a === 'prs'){ bpPrintStart.sheet(); return; } if(a === 'chi'){ bpChi.open(); return; } if(['set', 'ann', 'annc', 'help', 'old'].indexOf(a) < 0) return false; if(a === 'ann'){ A[A.isOn() ? 'off' : 'on'](); bpOrdSheet.draw(); return; } bpOrdSheet.close(); if(a === 'set') X.openSet(); else if(a === 'annc') A.cfg(); else if(a === 'help') bpGuideOpen('piano'); else { S.old = true; X.paint(); old(); } }});
 }
 function old(){ var b = D.getElementById('bpPn'); if(S.old && b && !b.querySelector('.p2-k')){ var k = D.createElement('button'); k.type = 'button'; k.className = 'p2-k'; k.setAttribute('data-noar', '1'); k.setAttribute('data-p2', 'new'); k.textContent = L('‹ Torna alla vista nuova', '› ارجع للشكل الجديد'); var t = b.querySelector('.pn-top'); b.insertBefore(k, t ? t.nextSibling : b.firstChild); } }
 D.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('#bpPn [data-p2]'); if(!b) return; var a = b.getAttribute('data-p2'); try{ navigator.vibrate && navigator.vibrate(8); }catch(z){}
  if(a === 'more') more(); else if(a === 'chi') bpChi.open(); else if(a === 'new'){ S.old = false; X.paint(); } else if(a.slice(0, 2) === 't:'){ S.t = a.slice(2); X.paint(); D.getElementById('bpPn').scrollTop = 0; } else if(a.slice(0, 2) === 'g:'){ S.g = a.slice(2); X.paint(); } else bpOrdSheet.open(isNaN(+a.slice(2)) ? a.slice(2) : +a.slice(2));
 });
 W.__bpBack && W.__bpBack.push(function(){ if(!X || !X.isOpen() || D.getElementById('bpOs')) return false; if(X.setOpen()){ var b = D.querySelector('#bpPnSheet [data-a=setclose]'); if(b){ b.click(); return true; } } if(S.old){ S.old = false; X.paint(); return true; } return false; });
 W.bpPiano2 = {state: S}; try{ if(X && X.isOpen()) X.paint(); }catch(e){}
})();
