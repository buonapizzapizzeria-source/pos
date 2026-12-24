
/* ===== b38.485 · آراء الزباين: شاشة واحدة (المتوسط، كل قسم لوحده، والتقييمات) =====
   الأقسام بتيجي من feedback.areas (rating_01.sql). من غيره الشاشة شغالة بالنجوم والتعليق.
   كل الأماكن بتعرض من هنا: شاشة الأوردر وملف الزبون (410)، التقارير (421)، وزرار الأتمتة (059.22). */
(function(){
 'use strict';
 var W = window; if(W.bpVoti) return;
 var A = {pizza: ['🍕', 'Pizza', 'البيتزا'], maxi: ['👨‍👩‍👧', 'Pizza Maxi', 'بيتزا ماكسي'], calzoni: ['🥟', 'Calzoni', 'الكالزوني'], kebab: ['🥙', 'Kebab e panini', 'الكباب والسندوتشات'], fritti: ['🍟', 'Patatine e fritti', 'البطاطس والمقلي'], dolci: ['🍰', 'Dolci', 'الحلو'], bibite: ['🥤', 'Bibite', 'المشروبات'], consegna: ['🛵', 'Consegna', 'التوصيل'], servizio: ['😊', 'Servizio', 'الخدمة'], menu: ['📱', 'Menu e ordine', 'المنيو والطلب'], prezzo: ['💶', 'Prezzo', 'السعر']};
 var TG = {}; 'Impasto=العجينة|Condimento=اللي فوقها|Ben cotta=مستوية كويس|Bella calda=سخنة|Fredda=باردة|Cruda o molle=نية أو طرية|Bruciata=محروقة|Poco condita=مكوناتها قليلة|Grande davvero=كبيرة فعلًا|Ripieno=الحشو|Ben cotto=مستوي كويس|Bello caldo=سخن|Freddo=بارد|Crudo o molle=ني أو طري|Poco ripieno=حشوه قليل|Carne=اللحمة|Pane=العيش|Salse=الصوصات|Verdure fresche=خضار طازة|Poca carne=لحمة قليلة|Carne secca=لحمة ناشفة|Salsa sbagliata=صوص غلط|Croccanti=مقرمشة|Caldi=سخنة|Porzione=الكمية|Freddi=باردة|Mollicci=طرية|Troppo unti=زيتها كتير|Pochi=قليلة|Buoni=طعمها حلو|Freschi=طازة|Non freschi=مش طازة|Troppo dolci=مسكّرة زيادة|Fresche=ساقعة|Scelta=اختيارات كتير|Calde=مش ساقعة|Sbagliate=غلط|Mancanti=ناقصة|Puntuale=في الميعاد|Rider gentile=السواق ذوق|Ben confezionato=متغلف كويس|Arrivato caldo=وصل سخن|In ritardo=اتأخر|Cartone rovinato=الكرتونة بايظة|Mancava qualcosa=كان فيه حاجة ناقصة|Gentili=ذوق|Veloci=سريعين|Accoglienti=مرحّبين|Attesa lunga=انتظار طويل|Poco gentili=مش ذوق|Ordine sbagliato=أوردر غلط|Chiaro=واضح|Facile da usare=سهل|Confuso=ملخبط|Mancavano piatti=أصناف ناقصة|Giusto=مناسب|Conveniente=رخيص|Un po’ caro=غالي شوية'.split('|').forEach(function(x){ var p = x.split('='); TG[p[0]] = p[1]; });
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function st(n){ n = Math.max(0, Math.min(5, Math.round(Number(n) || 0))); return '<span class="st" aria-label="' + n + '/5">' + '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n) + '</span>'; }
 function f1(x){ return (Math.round(x * 10) / 10).toFixed(1).replace('.', ','); }
 function nm(k){ return L(A[k][1], A[k][2]); }
 function tag(t){ return TG[t] ? L(t, TG[t]) : bd(t); }
 function ar(f){ var a = f && f.areas; return a && typeof a === 'object' ? a : {}; }
 /* الأقسام كشرايط صغيرة: 🍕 5★ · العجينة */
 function chips(f, only){
  var a = ar(f), h = Object.keys(A).filter(function(k){ return a[k] && a[k].r; }).sort(function(x, y){ return a[x].r - a[y].r; }).map(function(k){ var t = (a[k].t || []).map(tag).join('، '.replace('،', L(',', '،'))); return '<span class="vt-c ' + (a[k].r < 4 ? 'lo' : 'hi') + (only === k ? ' me' : '') + '">' + A[k][0] + ' ' + nm(k) + ' <b>' + a[k].r + '★</b>' + (t ? ' <small>' + t + '</small>' : '') + '</span>'; }).join('');
  if(a.nps) h += '<span class="vt-c">🎁 ' + L('Ci consiglia', 'يرشّحنا') + ' <b><bdi>' + a.nps.r + '/10</bdi></b></span>';
  return h ? '<span class="vt-cs">' + h + '</span>' : '';
 }
 var DAYS = 90, D = null, ERR = false, MODE = 'low';
 async function load(){
  ERR = false; var from = new Date(Date.now() - DAYS * 864e5).toISOString(), l = [];
  try{ for(var p = 0; p < 5; p++){ var r = await sb.from('feedback').select('*').gte('created_at', from).order('created_at', {ascending: false}).range(p * 1000, p * 1000 + 999); if(r.error) throw r.error; l = l.concat(r.data || []); if((r.data || []).length < 1000) break; } D = l; }
  catch(e){ ERR = true; D = D || []; }
  bpOrdSheet.draw();
 }
 /* b38.509: «واطي» = أقل من 4 نجوم، أو أي قسم واخد 1 أو 2 */
 function low(f){ var a = ar(f); return f.rating < 4 || Object.keys(A).some(function(k){ return a[k] && a[k].r > 0 && a[k].r <= 2; }); }
 function todo(f){ return low(f) && !f.handled; }
 function card(f, only){
  return '<div class="cd vt' + (todo(f) ? ' lo' : '') + '"><button type="button" class="vt-o" data-os-a="go" data-v="' + E(f.order_id) + '"><b>' + bd(f.customer_name || L('Cliente', 'زبون')) + '</b>' + st(f.rating) + '<small>' + new Date(f.created_at).toLocaleDateString(L('it-IT', 'ar-EG-u-nu-latn'), {day: 'numeric', month: 'long'}) + ' · ' + bd('#' + f.order_id) + '</small></button>' + (f.comment ? '<p class="nt">' + bd('“' + f.comment + '”') + '</p>' : '') + chips(f, only) +
   (low(f) ? '<div class="vt-a">' + (f.phone ? '<button type="button" data-os-a="vt-wa" data-v="' + f.id + '">💬 ' + L('Scrivigli', 'كلّمه') + '</button>' : '') + (f.handled ? '<span>✓ ' + L('Gestito', 'اتحل') + '</span>' : '<button type="button" class="k" data-os-a="vt-ok" data-v="' + f.id + '">✓ ' + L('Gestito', 'اتحل') + '</button>') + '</div>' : '') + '</div>';
 }
 function hd(t, s){ return '<div class="ti0"><b>' + t + '</b><small>' + (s || '') + '</small></div>'; }
 function cards(l, v, only){ return l.slice(0, v.n).map(function(f){ return card(f, only); }).join('') + (l.length > v.n ? '<button type="button" class="go" data-os-a="vt-m">' + L('Mostra altri', 'هات كمان') + ' (' + (l.length - v.n) + ')</button>' : ''); }
 function areas(l){ var m = {}; l.forEach(function(f){ var a = ar(f); Object.keys(A).forEach(function(k){ if(a[k] && a[k].r){ var g = m[k] = m[k] || {n: 0, s: 0, t: {}}; g.n++; g.s += a[k].r; (a[k].t || []).forEach(function(t){ var z = g.t[t] = g.t[t] || {n: 0, lo: a[k].r < 4}; z.n++; }); } }); }); return m; }
 function wa(f){ var n = String(f.customer_name || '').trim().split(/\s+/)[0]; window.open('https://wa.me/' + String(f.phone).replace(/\D/g, '').replace(/^(?!39\d{9,10}$)/, '39') + '?text=' + encodeURIComponent('Ciao' + (n ? ' ' + n : '') + ', sono di ' + bpBrandName() + '. Abbiamo letto il tuo messaggio e ci dispiace per l’inconveniente. Possiamo fare qualcosa per rimediare?'), '_blank'); }
 function tap(a, x, b, v){
  var f = D && D.filter(function(y){ return String(y.id) === String(x); })[0];
  if(a === 'vt-m') v.n += 40; else if(a === 'vt-f'){ MODE = x; v.n = 40; } else if(a === 'vt-d'){ DAYS = Number(x); D = null; load(); } else if(a === 'vt-r'){ D = null; load(); }
  else if(a === 'vt-ar'){ area(x); return; }
 else if(a === 'vt-wa' && f){ wa(f); return; }
  else if(a === 'vt-ok' && f){ b.disabled = true; sb.from('feedback').update({handled: true}).eq('id', f.id).select('id').then(function(r){ if(r.error || !r.data || !r.data.length){ b.disabled = false; try{ bpFlash('⚠️ ' + L('Non salvato, riprova', 'ما اتحفظش، جرّب تاني')); }catch(e){} return; } f.handled = true; LOW = LOW.filter(function(y){ return y.id !== f.id; }); bpOrdSheet.draw(); }, function(){ b.disabled = false; }); return; }
  else return false;
  bpOrdSheet.draw();
 }
 function area(k){
  bpOrdSheet.push({v: 'x', n: 40, tap: tap, html: function(v){
   var l = (D || []).filter(function(f){ var a = ar(f)[k]; return a && a.r; }).sort(function(a, b){ return ar(a)[k].r - ar(b)[k].r; }), g = areas(l)[k] || {n: 0, s: 0, t: {}}, T = Object.keys(g.t).sort(function(a, b){ return g.t[b].n - g.t[a].n; });
   return [hd(A[k][0] + ' ' + nm(k), L('Voti dei clienti', 'آراء الزباين')), '<div class="big">' + (g.n ? f1(g.s / g.n) : '–') + ' ★<small>' + g.n + ' ' + L(g.n === 1 ? 'voto' : 'voti', 'تقييم') + '</small></div>' + (T.length ? '<div class="vt-cs">' + T.map(function(t){ return '<span class="vt-c ' + (g.t[t].lo ? 'lo' : 'hi') + '">' + tag(t) + ' <b>' + g.t[t].n + '</b></span>'; }).join('') + '</div>' : '') + cards(l, v, k)];
  }});
 }
 function open(){
  bpOrdSheet.push({v: 'x', n: 40, vt: 1, tap: tap, html: function(v){
   var h = '<div class="rq-s">' + [[30, 30], [90, 90], [365, 365]].map(function(x){ return '<button type="button" data-os-a="vt-d" data-v="' + x[0] + '" class="' + (DAYS === x[0] ? 'on' : '') + '">' + (x[0] === 365 ? L('1 anno', 'سنة') : x[0] === 90 ? L('3 mesi', '3 شهور') : L('30 giorni', 'شهر')) + '</button>'; }).join('') + '</div>', t = hd(L('Voti dei clienti', 'آراء الزباين'), '');
   if(!D) return [t, h + '<p class="mu" role="status">' + L('Carico…', 'بيحمّل…') + '</p>'];
   if(ERR) h += '<p class="mu">⚠️ ' + L('Non riesco a caricare i voti.', 'مش قادر أجيب التقييمات.') + '</p><button type="button" class="go" data-os-a="vt-r">' + L('Riprova', 'جرّب تاني') + '</button>';
   if(!D.length) return [t, h + (ERR ? '' : '<p class="mu">' + L('Ancora nessun voto in questo periodo.', 'لسه مفيش تقييمات في الفترة دي.') + '</p>')];
   var av = D.reduce(function(s, f){ return s + f.rating; }, 0) / D.length, low = D.filter(todo), m = areas(D), ks = Object.keys(m).sort(function(a, b){ return m[a].s / m[a].n - m[b].s / m[b].n; }), np = D.map(function(f){ return ar(f).nps; }).filter(Boolean), md = MODE === 'low' && !low.length ? 'all' : MODE;
   h += '<div class="big">' + f1(av) + ' ★<small>' + D.length + ' ' + L(D.length === 1 ? 'voto' : 'voti', 'تقييم') + (np.length ? ' · ' + L('ci consiglia ', 'يرشّحنا ') + f1(np.reduce(function(s, x){ return s + x.r; }, 0) / np.length) + '/10' : '') + '</small></div>';
   if(ks.length) h += '<h4 class="hh4">' + L('Reparto per reparto', 'كل قسم لوحده') + '</h4>' + ks.map(function(k){ var a = m[k].s / m[k].n; return '<button type="button" class="li rq-i" data-os-a="vt-ar" data-v="' + k + '"><i>' + A[k][0] + '</i><span><b>' + nm(k) + '</b><small>' + m[k].n + ' ' + L(m[k].n === 1 ? 'voto' : 'voti', 'تقييم') + '</small><s><em class="' + (a < 4 ? 'vt-b' : '') + '" style="width:' + (a * 20).toFixed(0) + '%"></em></s></span><strong>' + f1(a) + ' ★</strong></button>'; }).join('');
   h += '<div class="rq-s">' + [['low', L('Da gestire', 'محتاجة حل') + ' (' + low.length + ')'], ['all', L('Tutti', 'الكل')]].map(function(x){ return '<button type="button" data-os-a="vt-f" data-v="' + x[0] + '" class="' + (md === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
   return [t, h + cards(md === 'low' ? low : D, v)];
  }});
  D = null; load();
 }
 /* ---------- b38.509 · تنبيه أول ما ييجي تقييم واطي (المدير بس: القاعدة ما بتوريش التقييمات لغيره) ---------- */
 var LOW = [], LK = 'bp_vt_low', q = 0, bx = null, SH = [];
 function ls(v){ try{ if(v === undefined) return localStorage.getItem(LK); localStorage.setItem(LK, String(v)); }catch(e){ return null; } }
 function shut(){ if(bx){ bx.remove(); bx = null; } SH = []; }
 function alertLow(l){
  var lv = 2; try{ lv = bpAv.m('voto'); }catch(e){} if(!lv) return; SH = l.concat(SH);
  var f = SH[0], n = f.customer_name || L('Cliente', 'زبون'); if(bx) bx.remove(); bx = document.createElement('div'); bx.id = 'bpVtA'; bx.className = 'no-print'; bx.setAttribute('data-noar', '1'); bx.setAttribute('role', 'alert'); bx.dir = L('ltr', 'rtl');
  bx.innerHTML = '<b>⭐ ' + L('Voto basso', 'تقييم واطي') + (SH.length > 1 ? ' (' + SH.length + ')' : '') + '<button type="button" data-vl="x" aria-label="' + L('Chiudi', 'اقفل') + '">✕</button></b><p>' + bd(n) + ' ' + st(f.rating) + ' · ' + bd('#' + f.order_id) + '</p>' + (f.comment ? '<p class="c">' + bd('“' + String(f.comment).slice(0, 140) + '”') + '</p>' : '') + chips(f) + '<div class="g"><button type="button" class="k" data-vl="o">' + L('Apri', 'افتح') + '</button>' + (f.phone ? '<button type="button" data-vl="w">💬 ' + L('Scrivigli', 'كلّمه') + '</button>' : '') + '</div>';
  bx.onclick = function(e){ var b = e.target.closest('[data-vl]'); if(!b) return; var k = b.getAttribute('data-vl'); shut(); if(k === 'o'){ MODE = 'low'; open(); } else if(k === 'w') wa(f); };
  document.body.appendChild(bx);
  if(lv >= 2) try{ __bpCt.beep(lv === 3 ? 'Voto basso: ' + f.rating + (f.rating === 1 ? ' stella' : ' stelle') + ' da ' + n : ''); }catch(e){}
  try{ if(W.bpAppPush && document.hidden) bpAppPush({id: 'voto' + f.id, title: '⭐ ' + L('Voto basso: ', 'تقييم واطي: ') + f.rating + '/5', text: n + (f.comment ? ' · ' + String(f.comment).slice(0, 80) : '')}); }catch(e){}
 }
 async function look(){
  if(q || W.BP_ROLE !== 'manager' || typeof sb === 'undefined' || !navigator.onLine) return; var a = document.getElementById('app'); if(!a || a.classList.contains('hidden')) return; q = 1;
  try{
   var r = await sb.from('feedback').select('*').eq('handled', false).gte('created_at', new Date(Date.now() - 30 * 864e5).toISOString()).order('created_at', {ascending: false}).limit(100);
   if(!r.error && r.data){
    LOW = r.data.filter(todo); var t = function(f){ return Date.parse(f.created_at) || 0; }, old = ls(), last = r.data.reduce(function(m, f){ return Math.max(m, t(f)); }, 0);
    if(old == null) ls(last || Date.now()); else { var nw = LOW.filter(function(f){ return t(f) > Number(old); }); if(last > Number(old)) ls(last); if(nw.length) alertLow(nw); }
    try{ bpAv.paint(); }catch(e){}
   }
  }catch(e){} q = 0;
 }
 setInterval(look, 45000); setTimeout(look, 6000); document.addEventListener('visibilitychange', function(){ if(!document.hidden) look(); });
 W.__bpBack && W.__bpBack.push(function(){ if(!bx) return false; shut(); return true; });
 W.bpVoti = {open: open, chips: chips, low: function(){ return LOW; }, look: look, openLow: function(){ MODE = 'low'; open(); }};
})();
