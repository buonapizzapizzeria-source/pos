/* ===== b38.454 · مسودات المكالمات وسجلها: شكل واحد جديد (عربي/طلياني) =====
   المنطق كله في 347 (قراءة، مطابقة، تثبيت، إعادة تحليل)؛ هنا العرض والدوسات بس. الرجوع للقديم: localStorage.bp_bz_ui='0' */
(function(){
 'use strict';
 if(window.bpBozze) return;
 try{ if(localStorage.getItem('bp_bz_ui') === '0') return; }catch(e){}
 var D = document, box = null, V = {tab: 'new', q: '', f: 'all', rows: null, at: 0, op: {}, sure: '', busy: ''}, und = null, ut = 0, last = '';
 function A(){ return window.__bpCdApi || null; }
 function L(a, b){ return window.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function eu(n){ return '<bdi dir="ltr">' + Number(n || 0).toFixed(2).replace('.', ',') + ' €</bdi>'; }
 function buzz(p){ try{ navigator.vibrate && navigator.vibrate(p); }catch(e){} }
 function lo(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
 function $(s){ return box && box.querySelector(s); }
 function when(t){ var m = Math.max(0, Math.floor((Date.now() - t) / 60000)); return m < 1 ? L('adesso', 'دلوقتي') : m < 60 ? L(m + ' min fa', 'من ' + m + ' د') : A().hm(t); }
 function T(r){ return new Date(r.called_at || r.created_at).getTime(); }
 function banco(r){ return /^banco/i.test(String(r.caller_label || '')) || /^banco|\/banco/i.test(String(r.file_path || '')); }
 function ph(p){ var t = String(p || '').replace(/^\+39(?=\d{8,})/, ''); return /^3\d{9}$/.test(t) ? t.slice(0, 3) + ' ' + t.slice(3, 6) + ' ' + t.slice(6) : t; }
 function who(r, b){ return (b && b.name) || A().nameFor(r.phone) || (r.draft || {}).customer || (banco(r) ? L('Cliente al banco', 'زبون الكاونتر') : ph(r.phone)) || L('Sconosciuto', 'مجهول'); }
 function price(x){ if(!x.prod) return 0; var p = x.size === 'Maxi' && Number(x.prod.price_maxi) > 0 ? Number(x.prod.price_maxi) : Number(x.prod.price_normal) || 0; (x.add || []).forEach(function(a){ try{ p += ingPrice(a) || 0; }catch(e){} }); return p * x.qty; }
 var TY = {Consegna: ['🛵', 'Consegna', 'توصيل'], Asporto: ['🛍️', 'Ritiro', 'استلام'], Tavolo: ['🍽️', 'Tavolo', 'طاولة']};
 var ST = {new: ['w', 'In attesa', 'مستنية'], confirmed: ['ok', 'Ordine fatto', 'بقت أوردر'], dismissed: ['no', 'Ignorata', 'اتجاهلت'], error: ['er', 'Non riuscita', 'فشلت'], busy: ['w', 'In analisi…', 'بتتحلل…'], non: ['no', 'Non era un ordine', 'مش أوردر']};

 function mods(l){ return '<span class="m">' + (l.rem || []).map(function(x){ return '<em class="r">' + L('Senza ', 'Senza ') + bd(x) + '</em>'; }).join('') + (l.add || []).map(function(x){ return '<em class="a">+ ' + bd(x) + '</em>'; }).join('') + (l.note ? '<em class="q">' + bd(l.note) + '</em>' : '') + '</span>'; }
 function items(b){
  return b.lines.map(function(l, i){ var x = b.rows[i] || {}, s = ''; try{ s = x.prod && window.bpPhotoSrc ? bpPhotoSrc(x.prod) || '' : ''; }catch(e){}
   return '<div class="it' + (l.bad ? ' bad' : l.fz ? ' fz' : '') + '"><b class="n">' + l.q + '</b>' + (s ? '<img alt="" loading="lazy" src="' + E(s) + '">' : '<u>' + (l.bad ? '❓' : '🍽️') + '</u>') + '<span class="t"><strong>' + bd(l.name) + '</strong>' +
    (l.off ? '<small class="r">⛔ ' + L('Esaurito', 'خلصان') + '</small>' : l.bad ? '<small class="r">' + L('Non è nel menu: scegli tu', 'مش في المنيو: هتختاره إنت') + '</small>' : l.fz ? '<small>' + L('Ho sentito ', 'اتسمعت ') + '«' + bd(x.ai || '') + '»</small>' : '') +
    (l.rem.length || l.add.length || l.note ? mods(l) : '') + '</span>' + (x.prod ? '<i>' + eu(price(x)) + '</i>' : '') + '</div>'; }).join('') || '<p class="mt">' + L('Nessun prodotto riconosciuto', 'مفيش أصناف واضحة') + '</p>';
 }
 function live(r){ var o = null; try{ o = A().live(r.phone); }catch(e){} if(!o) return ''; var s = {'Nuovo': L('nuovo', 'جديد'), 'In preparazione': L('in preparazione', 'بيتحضّر'), 'Pronto': L('pronto', 'جاهز'), 'In consegna': L('in consegna', 'في الطريق')}[String(o.status)] || o.status; return '<div class="lv">🍕 ' + L('Ha già un ordine: ', 'عنده أوردر: ') + '<b>' + E(s) + '</b> · ' + when(new Date(o.created_at).getTime()) + '</div>'; }
 function said(r){ var t = String((r.draft || {}).transcript || '').trim(); return t && t !== '...' ? '<details><summary>🎙️ ' + L('Cosa ha detto', 'قال إيه') + '</summary><p dir="auto">' + E(t) + '</p></details>' : ''; }
 /* b38.554: «فهمك صح؟» بيتكتب في سجل الصوت عشان نصلّح أول بأول */
 function vote(r){ var d = r.draft || {}; if(!d.vl) return ''; return '<div class="vd"><span>' + (d.vt == null ? L('Ha capito bene?', 'فهمك صح؟') : d.vt ? '✅ ' + L('Segnato, grazie', 'اتسجّل، تسلم') : '📝 ' + L('Segnato: lo sistemiamo', 'اتسجّل، هنصلّحه')) + '</span>' + (d.vt == null || d.vt ? '<button type="button" class="' + (d.vt ? 'on' : '') + '" data-a="vy" aria-label="' + L('Sì', 'صح') + '">👍</button>' : '') + (d.vt == null || !d.vt ? '<button type="button" class="' + (d.vt === 0 ? 'on' : '') + '" data-a="vn" aria-label="' + L('No', 'غلط') + '">👎</button>' : '') + (d.vt === 0 ? '<input data-vsay maxlength="300" value="' + E(d.say || '') + '" placeholder="' + L('Cosa doveva essere?', 'كان المفروض يبقى إيه؟') + '">' : '') + '</div>'; }
 function card(r){
  var b = A().build(r), p = b.parsed, ok = b.lvl === 'g', ty = TY[p.orderType] || TY.Asporto, tot = b.rows.reduce(function(n, x){ return n + price(x); }, 0), eta = null, sure = V.sure === String(r.id), cs = p.orderType === 'Consegna'; try{ eta = A().eta(b); }catch(e){}
  return '<article class="l-' + b.lvl + '" data-id="' + E(r.id) + '"><div class="hh"><span class="lv0">' + (banco(r) ? '🎧' : '📞') + '</span><div><b>' + bd(who(r, b)) + '</b><small>' + (r.phone && who(r, b) !== ph(r.phone) ? bd(ph(r.phone)) + ' · ' : '') + '<bdi>' + when(T(r)) + '</bdi>' + '</small></div><strong>' + eu(tot) + '</strong></div>' + live(r) +
   '<div class="ch"><span>' + ty[0] + ' ' + L(ty[1], ty[2]) + (p.orderType === 'Tavolo' ? ' ' + E(p.tableNo || '?') : '') + '</span><span>⏰ ' + (p.deliveryTime ? E(p.deliveryTime) : L('Subito', 'حالاً')) + '</span>' + (p.paymentMethod ? '<span>' + (p.paymentMethod === 'Carta' ? '💳 ' + L('Carta', 'كارت') : '💶 ' + L('Contanti', 'كاش')) + '</span>' : '') + (cs ? (p.address ? '<span class="w">📍 ' + bd(p.address) + '</span>' : '<span class="w miss">📍 ' + L('Manca l’indirizzo', 'العنوان ناقص') + '</span>') : '') + '</div>' +
   '<div class="its">' + items(b) + '</div>' + (p.notes ? '<p class="nt">📝 ' + bd(p.notes) + '</p>' : '') +
   (b.why.length && !ok ? '<p class="wy">' + (b.lvl === 'r' ? '⚠️ ' : '👀 ') + b.why.map(E).join(' · ') + '</p>' : '') + (eta ? '<p class="et">⏱️ ' + L('Pronto verso le ', 'هيجهز حوالي ') + '<b>' + eta.hh + '</b>' + (eta.orders ? ' · ' + eta.orders + L(eta.orders > 1 ? ' ordini prima' : ' ordine prima', ' أوردر قبله') : '') + (eta.warn ? ' · <u>' + L('chiesto prima', 'الزبون عايزه أبدر') + '</u>' : '') + '</p>' : '') + said(r) + vote(r) +
   '<button type="button" class="go" data-a="cart">' + (ok ? '✓ ' + L('Metti nell’ordine', 'حطّه في السلة') : '👀 ' + L('Controlla e metti nell’ordine', 'راجعه وحطّه في السلة')) + '</button>' +
   '<div class="ac">' + (ok ? '<button type="button" class="sv' + (sure ? ' on' : '') + '" data-a="save">' + (sure ? '✓ ' + L('Sicuro? Salva', 'متأكد؟ احفظ') : '⚡ ' + L('Salva subito', 'احفظ على طول')) + '</button>' : '') + (r.file_path ? '<button type="button" data-a="play">▶ ' + L('Ascolta', 'اسمع') + '</button>' : '') + (r.phone && !banco(r) ? '<a href="tel:' + E(String(r.phone).replace(/[^\d+]/g, '')) + '">📞 ' + L('Chiama', 'كلّمه') + '</a>' : '') + '<button type="button" class="rm" data-a="no">✕ ' + L('Ignora', 'تجاهل') + '</button></div></article>';
 }
 function small(r){ var t = String((r.draft || {}).transcript || '').replace(/\s+/g, ' ').trim(); return '<article class="sm" data-id="' + E(r.id) + '"><div class="hh"><div><b>' + bd(who(r)) + '</b><small>' + when(T(r)) + '</small></div></div>' + live(r) + (t ? '<p dir="auto" class="tx">' + E(t.length > 110 ? t.slice(0, 110) + '…' : t) + '</p>' : '') + '<div class="ac">' + (r.file_path ? '<button type="button" data-a="play">▶ ' + L('Ascolta', 'اسمع') + '</button>' : '') + '<button type="button" data-a="cart">' + L('È un ordine', 'ده أوردر') + '</button><button type="button" class="rm" data-a="no">✕ ' + L('Ignora', 'تجاهل') + '</button></div></article>'; }

 /* ---------- registro ---------- */
 function stOf(x){ if(A().failed(x)) return 'error'; if(A().busy(x)) return 'busy'; if(A().isNon(x) && x.status !== 'confirmed') return 'non'; return ST[x.status] ? x.status : 'new'; }
 var FL = [['all', 'Tutte', 'الكل'], ['new', 'In attesa', 'مستنية'], ['confirmed', 'Ordini', 'بقت أوردر'], ['dismissed', 'Ignorate', 'اتجاهلت'], ['error', 'Non riuscite', 'فشلت']];
 function inF(x, f){ var s = stOf(x); return f === 'all' || s === f || f === 'new' && s === 'busy' || f === 'dismissed' && s === 'non'; }
 function sumI(d){ return ((d || {}).items || []).map(function(i){ return (i.qty || 1) + '× ' + i.name; }).join(', '); }
 function sumH(d){ var t = sumI(d); return t ? bd(t) : ''; }
 function day(t){ var a = new Date(t), b = new Date(); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); var n = Math.round((b - a) / 864e5); return n < 1 ? L('Oggi', 'النهارده') : n === 1 ? L('Ieri', 'امبارح') : new Date(t).toLocaleDateString(L('it-IT', 'ar-EG-u-nu-latn'), {weekday: 'long', day: 'numeric', month: 'long'}); }
 function logRow(x){
  var s = stOf(x), z = ST[s], op = !!V.op[x.id], d = x.draft || {}, n = who(x), h = '<article class="lg' + (op ? ' op' : '') + '" data-id="' + E(x.id) + '"><button type="button" class="rw" data-a="open" aria-expanded="' + op + '"><time>' + A().hm(T(x)) + '</time><span><b>' + (banco(x) ? '🎧 ' : '') + bd(n) + '</b><small>' + (sumH(d) || E(String(d.transcript || '').slice(0, 70)) || '—') + '</small></span><em class="' + z[0] + '">' + L(z[1], z[2]) + '</em></button>';
  if(op){ h += '<div class="dt">' + (x.phone && n !== ph(x.phone) ? '<p class="ph">' + bd(ph(x.phone)) + '</p>' : '') + ((d.items || []).length ? '<ul>' + d.items.map(function(i){ return '<li><bdi><b>' + (i.qty || 1) + '×</b> ' + E(i.name) + '</bdi>' + (/maxi/i.test(i.size || '') ? ' <u>Maxi</u>' : '') + mods({rem: i.removed || [], add: i.added || [], note: i.note}) + '</li>'; }).join('') + '</ul>' : '') + (d.address ? '<p>📍 ' + bd(d.address) + '</p>' : '') + said(x) + '<div class="ac">' +
    (x.order_id ? '<button type="button" class="go2" data-a="order">🧾 ' + L('Apri ordine ', 'افتح أوردر ') + '#' + E(x.order_id) + '</button>' : '') + (x.file_path ? '<button type="button" data-a="play">▶ ' + L('Ascolta', 'اسمع') + '</button>' : '') + (x.phone && !banco(x) ? '<a href="tel:' + E(String(x.phone).replace(/[^\d+]/g, '')) + '">📞 ' + L('Chiama', 'كلّمه') + '</a>' : '') +
    (x.draft && !A().isOpen(x.id) ? '<button type="button" data-a="back">↩️ ' + L('Rimetti in attesa', 'رجّعها مسودة') + '</button>' : '') + (x.file_path && s !== 'busy' ? '<button type="button" data-a="redo">🔁 ' + L('Riascolta con l’AI', 'حلّلها تاني') + '</button>' : '') + '</div></div>'; }
  return h + '</article>';
 }
 function logHtml(){
  var R = V.rows; if(!R) return '<p class="mt">' + L('Carico…', 'بحمّل…') + '</p>'; var q = lo(V.q), qn = V.q.replace(/\D/g, ''), l = R.filter(function(x){ return inF(x, V.f) && (!q || lo(who(x)).indexOf(q) >= 0 || (qn.length > 2 && String(x.phone || '').replace(/\D/g, '').indexOf(qn) >= 0) || lo(sumI(x.draft)).indexOf(q) >= 0); }), d0 = '', h = '';
  l.forEach(function(x){ var d = day(T(x)); if(d !== d0){ d0 = d; h += '<h4>' + E(d) + '</h4>'; } h += logRow(x); }); return h || '<p class="mt">' + (q ? L('Nessun risultato', 'مفيش نتايج') : L('Niente qui', 'مفيش حاجة هنا')) + '</p>';
 }
 async function fetchLog(){ try{ V.rows = await A().log(); }catch(e){ V.rows = V.rows || []; } V.at = Date.now(); draw(); }

 /* ---------- struttura ---------- */
 function put(s, h){ var e = $(s); if(e && e.__h !== h){ e.__h = h; e.innerHTML = h; } }
 function draw(){
  if(!box || !A()) return; box.dir = L('ltr', 'rtl'); var l = A().open(), n = A().non();
  put('.tb', '<button type="button" data-t="new" class="' + (V.tab === 'new' ? 'on' : '') + '">' + L('Da fare', 'مستنية') + (l.length ? ' <u>' + l.length + '</u>' : '') + '</button><button type="button" data-t="log" class="' + (V.tab === 'log' ? 'on' : '') + '">' + L('Registro', 'السجل') + '</button>');
  $('.fl').hidden = V.tab !== 'log';
  if(V.tab === 'log'){ var R = V.rows || []; put('.fc', FL.map(function(f){ var c = f[0] === 'all' ? 0 : R.filter(function(x){ return inF(x, f[0]); }).length; return '<button type="button" data-f="' + f[0] + '" class="' + (V.f === f[0] ? 'on' : '') + '">' + L(f[1], f[2]) + (c ? ' <u>' + c + '</u>' : '') + '</button>'; }).join('')); put('.bd', logHtml()); }
  else { var keep = {}; box.querySelectorAll('.bd details[open]').forEach(function(x){ var a = x.closest('article'); if(a) keep[a.dataset.id] = 1; });
   put('.bd', l.map(card).join('') + (l.length ? '' : '<div class="em"><i>👍</i><b>' + L('Nessuna bozza in attesa', 'مفيش مسودة مستنية') + '</b><small>' + L('Le nuove chiamate arrivano qui da sole', 'أي مكالمة جديدة هتظهر هنا لوحدها') + '</small></div>') + (n.length ? '<h4>' + L('Non erano ordini', 'مكالمات مش أوردر') + ' (' + n.length + ')</h4>' + n.map(small).join('') : ''));
   Object.keys(keep).forEach(function(i){ var x = $('article[data-id="' + i + '"] details'); if(x) x.open = true; }); }
 }
 function shut(){ if(!box) return; var a = $('audio'); if(a) try{ a.pause(); }catch(e){} box.remove(); box = null; V.sure = ''; }
 function open(tab){
  if(!A() || !A().mgr()) return; V.tab = tab === 'log' ? 'log' : 'new'; V.op = {}; V.q = ''; V.f = 'all';
  if(!box){
   box = D.createElement('div'); box.id = 'bpBz'; box.className = 'no-print'; box.setAttribute('data-noar', '1');
   box.innerHTML = '<div class="bk"></div><section role="dialog"><i class="gr"></i><div class="hd"><b>📞 ' + L('Chiamate', 'المكالمات') + '</b><div class="tb"></div><button type="button" class="x" data-t="x" aria-label="' + L('Chiudi', 'اقفل') + '">✕</button></div><div class="fl" hidden><label><i>🔍</i><input type="search" autocomplete="off" placeholder="' + L('Nome, numero o prodotto', 'اسم أو رقم أو صنف') + '"></label><div class="fc"></div></div><div class="bd"></div><div class="pl" hidden></div><div class="un" hidden></div></section>';
   D.body.appendChild(box); box.addEventListener('click', click); box.addEventListener('input', function(e){ if(e.target.hasAttribute('data-vsay')){ var vr = find(e.target.closest('article').dataset.id); if(vr){ vr.draft.say = e.target.value; clearTimeout(vr.vT); vr.vT = setTimeout(function(){ bpVoiceLogSet(vr.draft.vl, {say: vr.draft.say}); }, 900); } return; } if(e.target.type === 'search'){ V.q = e.target.value.trim(); draw(); } });
   var y0 = null; box.addEventListener('touchstart', function(e){ var t = e.target; y0 = t.closest('.hd,.gr') || (t.closest('.bd') && $('.bd').scrollTop <= 0) ? e.touches[0].clientY : null; }, {passive: true}); box.addEventListener('touchend', function(e){ if(y0 != null && e.changedTouches[0].clientY - y0 > 110) shut(); y0 = null; }, {passive: true});
   try{ if(!(history.state && history.state.rd)) history.pushState({rd: 1}, ''); }catch(e){}
  }
  draw(); A().load(); if(V.tab === 'log' || Date.now() - V.at > 60000) fetchLog();
 }
 async function play(r){
  var p = $('.pl'); if(!p) return; if(p.dataset.id === String(r.id) && !p.hidden){ p.hidden = true; p.innerHTML = ''; p.dataset.id = ''; return; } p.dataset.id = r.id; p.hidden = false; p.innerHTML = '<b>' + bd(who(r)) + '</b><span>…</span>';
  var u = ''; try{ u = await A().url(r.file_path); }catch(e){} if(!box || p.dataset.id !== String(r.id)) return;
  p.innerHTML = '<b>' + bd(who(r)) + '</b>' + (u ? '<audio controls autoplay src="' + E(u) + '"></audio>' : '<span>' + L('Registrazione non disponibile', 'التسجيل مش متاح') + '</span>') + '<button type="button" data-t="stop" aria-label="✕">✕</button>';
 }
 function undoBar(r){ clearTimeout(ut); und = r; var u = $('.un'); if(!u) return; u.hidden = false; u.innerHTML = '<span>' + L('Ignorata: ', 'اتجاهلت: ') + bd(who(r)) + '</span><button type="button" data-t="undo">↩️ ' + L('Annulla', 'تراجع') + '</button>'; ut = setTimeout(function(){ und = null; if($('.un')) $('.un').hidden = true; }, 6000); }
 function find(i){ var a = A().open().concat(A().non(), V.rows || []); return a.filter(function(x){ return String(x.id) === i; })[0]; }
 async function click(e){
  if(e.target.classList.contains('bk')) return shut(); var b = e.target.closest('button'); if(!b) return; e.stopPropagation(); var d = b.dataset;
  if(d.t === 'x') return shut(); if(d.t === 'stop'){ var p = $('.pl'); p.hidden = true; p.innerHTML = ''; p.dataset.id = ''; return; }
  if(d.t === 'undo'){ var u = und; und = null; $('.un').hidden = true; if(u){ buzz(12); await A().restore(u.id); draw(); } return; }
  if(d.t){ V.tab = d.t; buzz(8); $('.bd').scrollTop = 0; draw(); if(d.t === 'log' && (!V.rows || Date.now() - V.at > 15000)) fetchLog(); return; }
  if(d.f){ V.f = d.f; buzz(8); $('.bd').scrollTop = 0; return draw(); }
  var c = b.closest('article'), i = c && c.dataset.id, r = i && find(i); if(!r) return; var a = d.a;
  if(a === 'open'){ V.op[i] = !V.op[i]; buzz(6); return draw(); } if(a === 'play'){ buzz(8); return play(r); }
  if(a === 'vy' || a === 'vn'){ var dv = r.draft; dv.vt = a === 'vy' ? 1 : 0; buzz(12); try{ bpVoiceLogSet(dv.vl, {ok: !!dv.vt}); }catch(x){} draw(); if(!dv.vt){ var iv = $('article[data-id="' + i + '"] [data-vsay]'); if(iv) iv.focus(); } return; }
  if(a === 'cart'){ buzz([12, 40, 18]); b.disabled = true; shut(); return A().toCart(A().build(r)); }
  if(a === 'save'){ if(V.sure !== i){ V.sure = i; buzz(20); draw(); setTimeout(function(){ if(V.sure === i){ V.sure = ''; draw(); } }, 3500); return; } V.sure = ''; buzz([12, 40, 18]); shut(); return A().confirm(A().build(r)); }
  if(a === 'no'){ buzz(16); undoBar(r); await A().dismiss({r: r}); V.at = 0; return draw(); }
  if(a === 'order'){ try{ var o = orders.filter(function(z){ return String(z.id) === String(r.order_id); })[0]; if(!o){ var q = await sb.from('orders').select('*').eq('id', r.order_id).maybeSingle(); o = q && q.data; } if(o){ shut(); showDetails(o); } }catch(x){} return; }
  if(a === 'back'){ b.disabled = true; var k = await A().restore(i); if(k){ V.tab = 'new'; V.at = 0; draw(); } else { b.disabled = false; b.textContent = '⚠️ ' + L('Riprova', 'جرّب تاني'); } return; }
  if(a === 'redo') return A().redo(i, b);
 }
 window.__bpBack && window.__bpBack.push(function(){ if(!box) return false; shut(); try{ history.pushState({rd: 1}, ''); }catch(e){} return true; });
 setInterval(function(){ if(box && !D.hidden && !box.querySelector('button:disabled') && !(D.activeElement && D.activeElement.hasAttribute('data-vsay'))) draw(); }, 5000);
 window.bpBozze = {open: open, close: shut, draw: draw, isOpen: function(){ return !!box; }, reload: function(){ V.at = 0; if(box) fetchLog(); }};
})();
