/* ===== b38.522 · الصالة: الأيام والمواعيد، النداء من «جديد»، وإعدادات التلفزيون =====
   المحرك هو 336 (bpSala) و337 (الأوضاع والأسعار). هنا الواجهة بس:
   1) شريط الأرقام في «جديد»: دوسة على الرقم تنادي (بعد ثانيتين ونص، ودوسة تانية تلغي)، والجاهز بدوسة يتسلّم أو يتنده تاني.
   2) كارت الرقم والـQR الصغير في الوضع الخفيف: ما بيوقفش الشغل.
   3) المواعيد (cfg.sch) والتلفزيون (cfg.tv): محفوظين في bp_sala_cfg زي باقي إعدادات الصالة، من غير SQL. */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpSala2) return;
 var HOLD = 2500, PD = {}, V = null, ED = null, MSG = '', key0 = '', CT = 0, busy = '';
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function S(){ return W.bpSala; }
 function buzz(p){ try{ navigator.vibrate && navigator.vibrate(p || 12); }catch(e){} }
 function rdy(o){ return normStatus(o.status) === 'Pronto'; }
 function live(){ return S().list().filter(function(o){ return !/\[SERVITO\]/.test(String(o.notes || '')); }); }

 /* ---------- 1) الشريط في «جديد» ---------- */
 function chips(){
  var l = live(), a = l.filter(rdy).sort(function(x, y){ return new Date(x.called_at || 0) - new Date(y.called_at || 0); }), b = l.filter(function(o){ return !rdy(o); }).sort(function(x, y){ return new Date(x.created_at) - new Date(y.created_at); });
  return a.concat(b); }
 function strip(){
  var h = D.querySelector('#bpNv .nv-w'), e = D.getElementById('bpSl'), t = D.getElementById('newTab'); if(!h || !S() || !S().can() || !t || t.classList.contains('hidden')){ if(e) e.remove(); return; }
  var l = chips(), on = S().mode(), sh = on && W.bpSalaShort ? bpSalaShort() : [], show = l.length || (on && sh.length); if(!show){ if(W.__salaOnly) W.__salaOnly = 0; if(e) e.remove(); return; }
  if(!e){ e = D.createElement('div'); e.id = 'bpSl'; e.setAttribute('data-noar', '1'); var tp = h.querySelector('.nv-top'); h.insertBefore(e, tp ? tp.nextSibling : h.firstChild); }
  if(!sh.length && W.__salaOnly) W.__salaOnly = 0;
  var k = JSON.stringify([L('i', 'a'), sh.length, W.__salaOnly ? 1 : 0, on, l.map(function(o){ return [o.id, S().no(o), o.table_no, o.status, rdy(o) ? S().mins(o) : 0, PD[o.id] ? 1 : 0, busy === String(o.id)]; })]); if(k === key0 && e.firstChild) return; key0 = k;
  var x = e.querySelector('.sl-l'), sc = x ? x.scrollLeft : 0;
  e.innerHTML = '<button type="button" class="sl-b' + (on ? ' on' : '') + '" data-sl="board" aria-label="' + L('Sala', 'الصالة') + '">📣</button>' + (sh.length ? '<button type="button" class="sl-m' + (W.__salaOnly ? ' on' : '') + '" data-sl="only" aria-pressed="' + !!W.__salaOnly + '">⭐ ' + sh.length + '</button>' : '') + '<div class="sl-l">' + l.map(function(o){ var r = rdy(o), m = r ? S().mins(o) : 0; return '<button type="button" class="sl-c' + (PD[o.id] ? ' pd' : r ? m >= 5 ? ' late' : ' ok' : '') + '" data-sl="c" data-id="' + E(o.id) + '"><b><bdi>' + E(S().label(o)) + '</bdi></b><small>' + (PD[o.id] ? L('annulla', 'إلغاء') : r ? (m ? m + L(' min', ' د') : L('pronto', 'جاهز')) : L('chiama', 'نادي')) + '</small></button>'; }).join('') + '</div>';
  e.querySelector('.sl-l').scrollLeft = sc;
 }
 function callSoon(o){
  if(PD[o.id]){ clearTimeout(PD[o.id]); delete PD[o.id]; buzz(8); return strip(); }
  buzz([12, 30, 12]); PD[o.id] = setTimeout(function(){ delete PD[o.id]; doAct('call', o); }, HOLD); strip(); }
 async function doAct(a, o){ if(busy) return; busy = String(o.id); strip(); draw(); try{ await S().act(a, o); }catch(e){ console.warn('[sala2]', e); S().say(L('Non salvato: ', 'ما اتحفظش: ') + (e && e.message || e)); } busy = ''; key0 = ''; strip(); draw(); }
 D.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('#bpSl [data-sl]'); if(!b) return; e.stopPropagation(); var a = b.getAttribute('data-sl');
  if(a === 'board') return S().open(); if(a === 'only'){ W.__salaOnly = W.__salaOnly ? 0 : 1; buzz(); strip(); try{ if(W.bpNuovo && bpNuovo.draw) bpNuovo.draw(); }catch(x){} return; }
  var o = S().find(b.getAttribute('data-id')); if(!o) return; if(rdy(o)) return one(o); callSoon(o);
 }, true);

 /* رقم واحد: كل اللي ينفع يتعمل فيه */
 function one(o){
  var id = o.id; V = {v: 'x', html: function(){
   var z = S().find(id) || o, r = rdy(z), m = S().mins(z), dis = busy === String(id) ? ' disabled' : ''; function B(a, t, c){ return '<button type="button" class="ch-b ' + (c || '') + '" data-os-a="s2-' + a + '"' + dis + '>' + t + '</button>'; }
   return ['<b>' + (z.table_no ? L('Tavolo ', 'ترابيزة ') : L('Numero ', 'رقم ')) + '<bdi>' + E(S().label(z)) + '</bdi></b>', '<div class="ch s2"><div class="s2-n ' + (r ? m >= 5 ? 'late' : 'ok' : '') + '"><b><bdi>' + E(S().label(z)) + '</bdi></b><small>' + (r ? L('chiamato da ' + m + ' min', 'اتنادى من ' + m + ' د') : L('in preparazione', 'بيتعمل')) + ' · ' + (S().paid(z) ? L('pagato', 'مدفوع') : '<bdi>' + E(euro(z.total)) + '</bdi>') + '</small><p dir="auto">' + S().itemsHtml(z) + '</p></div>'
    + (r ? B('give', '✓ ' + L('Consegnato', 'اتسلّم')) + B('recall', '🔁 ' + L('Richiama', 'نادي تاني'), 'o') + '<div class="s2-2">' + B('back', '↩ ' + L('Non è pronto', 'لسه مش جاهز'), 'z') + B('qr', '📱 QR', 'z') + '</div>' : B('call', '🔔 ' + L('Chiama', 'نادي'), 'o') + '<div class="s2-2">' + B('give', '✓ ' + L('Consegnato', 'اتسلّم'), 'z') + B('qr', '📱 QR', 'z') + '</div>') + B('ord', L('Apri l’ordine', 'افتح الأوردر'), 'z') + '</div>']; },
   tap: function(a){ if(String(a).slice(0, 3) !== 's2-') return false; a = a.slice(3); var z = S().find(id) || o; if(a === 'ord') return void bpOrdSheet.open(id); if(a === 'give' || a === 'qr' || a === 'back'){ bpOrdSheet.close(); } return void doAct(a, z); }};
  bpOrdSheet.push(V); }
 function draw(){ if(V && W.bpOrdSheet && bpOrdSheet.top() === V) bpOrdSheet.draw(); }

 /* ---------- 2) الرقم والـQR من غير ما يوقف الشغل ---------- */
 function off(){ clearTimeout(CT); var c = D.getElementById('bpNumQ'); if(c) c.remove(); }
 function eta(o){ try{ var r = bpPiano.plan().rows.filter(function(x){ return String(x.id) === String(o.id); })[0], m = r && r.est; if(m == null) return ''; m = Math.ceil(m / 5) * 5; return ('0' + Math.floor(m / 60) % 24).slice(-2) + ':' + ('0' + m % 60).slice(-2); }catch(e){ return ''; } }
 async function card(o, n, offline){
  off(); var c = D.createElement('div'); c.id = 'bpNumQ'; c.setAttribute('data-noar', '1'); c.dir = L('ltr', 'rtl'); var t = o && !offline ? eta(o) : '';
  c.innerHTML = '<div class="q"></div><div class="t"><small>' + (o && o.table_no ? L('Tavolo', 'ترابيزة') : L('Numero', 'رقم')) + '</small><b><bdi>' + E(o && o.table_no || n) + '</bdi></b><p>' + (offline ? L('Offline: di’ il numero al cliente', 'مفيش نت: قول الرقم للزبون') : L('Fagli inquadrare il codice', 'خلّيه يصوّر الكود')) + (t ? '<br>' + L('pronto verso le ', 'جاهز حوالي ') + '<bdi>' + t + '</bdi>' : '') + '</p></div><div class="b"><button type="button" data-q="x" aria-label="' + L('Chiudi', 'قفل') + '">✕</button>' + (offline ? '' : '<button type="button" data-q="big">' + L('Grande', 'كبّره') + '</button>') + '</div><i></i>';
  D.body.appendChild(c); c.addEventListener('click', function(e){ var b = e.target.closest('[data-q],.q'); if(!b) return; var k = b.getAttribute('data-q'); off(); if(k !== 'x' && o && !offline) S().act('qr', o); });
  CT = setTimeout(off, 20000);
  if(o && o.track_token && !offline) try{ await S().qr(); var q = W.qrcode(0, 'M'); q.addData(trackingUrl(o)); q.make(); var h = c.querySelector('.q'); if(h) h.innerHTML = q.createSvgTag({cellSize: 4, margin: 8, scalable: true}); }catch(e){}
 }

 /* ---------- 3) المواعيد والتلفزيون ---------- */
 var DY = [[1, 'L', 'ن'], [2, 'M', 'ث'], [3, 'M', 'ر'], [4, 'G', 'خ'], [5, 'V', 'ج'], [6, 'S', 'س'], [0, 'D', 'ح']], DN = {1: ['lun', 'الاتنين'], 2: ['mar', 'التلات'], 3: ['mer', 'الأربع'], 4: ['gio', 'الخميس'], 5: ['ven', 'الجمعة'], 6: ['sab', 'السبت'], 0: ['dom', 'الحد']};
 function cfg(){ return S().raw(); } function sch(){ return JSON.parse(JSON.stringify(cfg().sch || [])); } function tv(){ return cfg().tv || {}; }
 function modes(){ return W.bpSalaModeList ? bpSalaModeList() : []; }
 async function put(p, ok){ MSG = ''; try{ await S().setCfg(p); if(ok) MSG = ok; buzz([12, 30, 12]); }catch(e){ MSG = '<span class="r">' + L('Non salvato: ', 'ما اتحفظش: ') + E(e && e.message || e) + '</span>'; } S().render(); dset(); MSG = ''; }
 var VS = null; function dset(){ if(VS && W.bpOrdSheet && bpOrdSheet.top() === VS) bpOrdSheet.draw(); }
 function ymd(d){ return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
 function days(s){ if(s.date){ var p = s.date.split('-'); return '<bdi dir="ltr">' + p[2] + '/' + p[1] + '</bdi>'; } return DY.filter(function(d){ return (s.days || []).indexOf(d[0]) >= 0; }).map(function(d){ return L(DN[d[0]][0], DN[d[0]][1]); }).join(L(', ', '، ')) || L('nessun giorno', 'مفيش أيام'); }
 function seg(k, l, v){ return '<div class="s2-g" role="group" style="--n:' + l.length + '">' + l.map(function(x){ return '<button type="button" data-os-a="' + k + '" data-v="' + E(x[0]) + '" class="' + (String(x[0]) === String(v) ? 'on' : '') + '" aria-pressed="' + (String(x[0]) === String(v)) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
 function sw(a, v, on, t, s){ return '<div class="ch-h"><span class="ch-n s2-t"><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span><button type="button" class="ch-t' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" aria-label="' + E(t.replace(/<[^>]+>/g, '')) + '" data-os-a="' + a + '" data-v="' + E(v) + '"><i></i></button></div>'; }
 function btn(a, t, c, v){ return '<button type="button" class="ch-b ' + (c || 'z') + '" data-os-a="' + a + '" data-v="' + E(v || '') + '">' + t + '</button>'; }
 function edit(){
  var s = ED, ml = modes(); return '<section class="ch-p s2-e"><label class="s2-f"><small>' + L('Nome', 'الاسم') + '</small><input data-s2="n" maxlength="30" value="' + E(s.n) + '"></label>'
   + seg('s2-kind', [['w', L('Ogni settimana', 'كل أسبوع')], ['d', L('Una sera sola', 'ليلة واحدة')]], s.date ? 'd' : 'w')
   + (s.date ? '<label class="s2-f"><small>' + L('Data', 'التاريخ') + '</small><input type="date" data-s2="date" value="' + E(s.date) + '"></label>' : '<div class="s2-d">' + DY.map(function(d){ var on = s.days.indexOf(d[0]) >= 0; return '<button type="button" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" aria-label="' + L(DN[d[0]][0], DN[d[0]][1]) + '" data-os-a="s2-day" data-v="' + d[0] + '">' + L(d[1], d[2]) + '</button>'; }).join('') + '</div>')
   + '<div class="ch-e"><label><small>' + L('Dalle', 'من') + '</small><input type="time" data-s2="from" value="' + E(s.from) + '"></label><label><small>' + L('Alle', 'لحد') + '</small><input type="time" data-s2="to" value="' + E(s.to) + '"></label></div><p class="s2-h" id="s2N">' + night(s) + '</p>'
   + '<h5>' + L('Come si prendono gli ordini', 'الأوردر يتاخد إزاي') + '</h5>' + seg('s2-st', [['easy', L('Leggera', 'خفيف')], ['full', L('Evento', 'مناسبة')]], s.st) + '<p class="s2-h">' + (s.st === 'easy' ? L('Ordini come sempre, senza domande. Chi è al banco riceve numero e QR da solo.', 'الأوردر زي كل يوم من غير ولا سؤال. اللي واقف قدامك بياخد رقم وQR لوحده.') : L('A ogni ordine chiede se ha pagato. Per serate con tanta gente e più casse.', 'مع كل أوردر بيسأل دفع ولا لأ. لليالي الزحمة وكذا واحد بياخد أوردرات.')) + '</p>'
   + '<h5>' + L('Menu e prezzi', 'المنيو والأسعار') + '</h5><div class="s2-m">' + ml.map(function(m){ return '<button type="button" class="' + (m.id === s.m ? 'on' : '') + '" data-os-a="s2-md" data-v="' + E(m.id) + '"><bdi>' + E(m.n) + '</bdi></button>'; }).join('') + '</div>'
   + '<label class="s2-f"><small>' + L('Scritta sulla TV (facoltativa, in italiano)', 'جملة على التلفزيون (لو عايز، بالطلياني)') + '</small><input data-s2="txt" maxlength="70" placeholder="' + L('es. Mercoledì: Margherita a 4 €', 'Mercoledì: Margherita a 4 €') + '" value="' + E(s.txt) + '"></label>'
   + '<div id="s2M" class="s2-r" role="status"></div>' + btn('s2-save', L('Salva', 'احفظ'), ' ') + '<div class="s2-2">' + btn('s2-no', L('Annulla', 'إلغاء')) + (s.nw ? '' : btn('s2-del', L('Elimina', 'امسح'))) + '</div></section>'; }
 function night(s){ return s.to <= s.from ? L('Finisce dopo mezzanotte, il giorno dopo.', 'بيخلص بعد نص الليل، تاني يوم.') : ''; }
 function html(){
  var c = cfg(), t = tv(), l = sch(), nw = S().now(), base = ''; try{ base = trackingBase(); }catch(e){} var role = ''; try{ role = localStorage.getItem('bp_print_role') || ''; }catch(e){}
  var h = '<div class="ch s2">' + (MSG ? '<p class="s2-r">' + MSG + '</p>' : '') + '<div class="ch-s"><span>' + (nw.on ? L('Accesa adesso', 'شغالة دلوقتي') : L('Spenta adesso', 'مقفولة دلوقتي')) + '</span><span>' + S().stateTx() + '</span></div><h4>' + L('Quando si accende da sola', 'تشتغل لوحدها إمتى') + '</h4>';
  h += l.map(function(s){ return ED && ED.id === s.id ? edit() : '<section class="ch-p' + (s.off ? ' no' : '') + '"><div class="ch-h"><button type="button" class="ch-n" data-os-a="s2-ed" data-v="' + E(s.id) + '"><b><bdi>' + E(s.n || '—') + '</bdi></b><small>' + days(s) + ' · <bdi dir="ltr">' + E(s.from) + '–' + E(s.to) + '</bdi> · ' + (s.st === 'full' ? L('evento', 'مناسبة') : L('leggera', 'خفيف')) + '</small></button><button type="button" class="ch-t' + (s.off ? '' : ' on') + '" role="switch" aria-checked="' + !s.off + '" aria-label="' + E(s.n) + '" data-os-a="s2-tg" data-v="' + E(s.id) + '"><i></i></button></div></section>'; }).join('');
  if(ED && ED.nw) h += edit(); else if(!ED) h += '<div class="s2-m">' + [['we', L('＋ Fine settimana', '＋ ويك إند')], ['of', L('＋ Giorno di offerte', '＋ يوم عروض')], ['nb', L('＋ Serata evento', '＋ ليلة مناسبة')]].map(function(x){ return '<button type="button" data-os-a="s2-add" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
  h += '<h4>' + L('Televisore', 'التلفزيون') + '</h4><section class="ch-p"><h5>' + L('Colori', 'الألوان') + '</h5>' + seg('s2-tv', [['th|dark', L('Scuro', 'غامق')], ['th|light', L('Chiaro', 'فاتح')], ['th|brand', L('Rosso', 'أحمر')]], 'th|' + (t.th || 'dark')) + '<h5>' + L('Grandezza dei numeri', 'حجم الأرقام') + '</h5>' + seg('s2-tv', [['sz|s', L('Piccoli', 'صغير')], ['sz|m', L('Medi', 'وسط')], ['sz|l', L('Grandi', 'كبير')]], 'sz|' + (t.sz || 'm'))
   + '<h5>' + L('Togli i pronti dalla TV dopo', 'شيل الجاهز من التلفزيون بعد') + '</h5>' + seg('s2-tv', [['gone|10', '10' + L(' min', ' د')], ['gone|15', '15' + L(' min', ' د')], ['gone|30', '30' + L(' min', ' د')], ['gone|0', L('mai', 'أبدًا')]], 'gone|' + (t.gone != null ? t.gone : nw.st === 'full' && nw.on ? 0 : 15)) + '<h5>' + L('Richiama da sola ogni 5 minuti', 'ينادي تاني لوحده كل 5 دقايق') + '</h5>' + seg('s2-tv', [['rep|0', L('no', 'لأ')], ['rep|1', L('1 volta', 'مرة')], ['rep|2', L('2 volte', 'مرتين')], ['rep|4', L('4 volte', '4 مرات')]], 'rep|' + (t.rep != null ? t.rep : 2))
   + sw('s2-tv', 'eta|' + (t.eta === 0 ? 1 : 0), t.eta !== 0, L('Tempo di attesa', 'وقت الانتظار'), L('preso dal piano del forno', 'من خطة الفرن')) + sw('s2-tv', 'it|' + (t.it === 0 ? 1 : 0), t.it !== 0, L('Prodotti sotto il numero chiamato', 'الأصناف تحت الرقم اللي اتنادى')) + '</section>'
   + '<div class="s2-2">' + btn('s2-op', '📺 ' + L('Schermo clienti', 'شاشة الزباين'), 'z', 'sala.html') + btn('s2-op', '👨‍🍳 ' + L('Schermo cucina', 'شاشة المطبخ'), 'z', 'sala.html?v=cucina') + '</div>' + (base ? '<p class="s2-u">' + L('Sulla TV apri', 'على التلفزيون افتح') + ' <bdi dir="ltr">' + E(base.replace(/^https?:\/\//, '')) + 'sala.html</bdi></p>' + btn('s2-cp', L('Copia l’indirizzo', 'انسخ العنوان')) : '')
   + '<h4>' + L('Altro', 'حاجات تانية') + '</h4>' + btn('s2-mo', '📋 ' + L('Menu e prezzi dei modi', 'منيو وأسعار الأوضاع')) + btn('s2-so', '🎵 ' + L('Musica della TV', 'أغاني التلفزيون')) + '<section class="ch-p"><h5>' + L('Questo dispositivo stampa', 'الجهاز ده بيطبع') + '</h5>' + seg('s2-pr', [['', L('Tutto', 'الكل')], ['rc', L('Cliente', 'الزبون')], ['kit', L('Cucina', 'المطبخ')]], role) + '<h5>' + L('I numeri ripartono dopo', 'الأرقام ترجع من الأول بعد') + '</h5>' + seg('s2-mx', [['50', '50'], ['100', '100'], ['150', '150'], ['300', '300']], '') + '</section>';
  return ['<b>' + L('Sala: giorni, orari e TV', 'الصالة: الأيام والمواعيد والتلفزيون') + '</b>', h + '</div>'];
 }
 function add(k){
  var ml = modes(), has = function(i){ return (ml.filter(function(m){ return m.id === i; })[0] || ml[0] || {}).id || ''; }, id = 's' + Date.now().toString(36);
  if(k === 'we') return {id: id, nw: 1, n: L('Fine settimana', 'ويك إند'), days: [5, 6, 0], from: '18:00', to: '23:30', st: 'easy', m: has('we'), txt: ''};
  if(k === 'of') return {id: id, nw: 1, n: L('Giorno di offerte', 'يوم عروض'), days: [3], from: '18:00', to: '23:00', st: 'easy', m: has('we'), txt: ''};
  return {id: id, nw: 1, n: 'Notte Bianca', days: [], date: ymd(new Date(Date.now() + 864e5)), from: '18:00', to: '03:00', st: 'full', m: has('nb'), txt: ''}; }
 function tap(a, v){
  if(String(a).slice(0, 3) !== 's2-') return false; a = a.slice(3); var l = sch(), x = String(v || '').split('|');
  if(a === 'ed'){ ED = l.filter(function(s){ return s.id === v; })[0]; if(ED){ ED.days = ED.days || []; } return dset(); }
  if(a === 'add'){ ED = add(v); dset(); var q = D.querySelector('#bpOs .s2-e'); if(q) q.scrollIntoView({block: 'start'}); return; }
  if(a === 'no'){ ED = null; return dset(); }
  if(a === 'tg'){ l.forEach(function(s){ if(s.id === v) s.off = s.off ? 0 : 1; }); return void put({sch: l}); }
  if(a === 'del'){ if(!confirm(L('Eliminare «', 'تمسح «') + ED.n + '»?')) return; l = l.filter(function(s){ return s.id !== ED.id; }); ED = null; return void put({sch: l}); }
  if(ED && a === 'day'){ var i = ED.days.indexOf(+v); if(i < 0) ED.days.push(+v); else ED.days.splice(i, 1); return dset(); }
  if(ED && a === 'st'){ ED.st = v; return dset(); } if(ED && a === 'md'){ ED.m = v; return dset(); }
  if(ED && a === 'kind'){ if(v === 'd') ED.date = ED.date || ymd(new Date(Date.now() + 864e5)); else { delete ED.date; if(!ED.days.length) ED.days = [5, 6, 0]; } return dset(); }
  if(a === 'save'){ var e = !ED.n.trim() ? L('Scrivi un nome', 'اكتب اسم') : !ED.date && !ED.days.length ? L('Scegli almeno un giorno', 'اختار يوم واحد على الأقل') : !ED.from || !ED.to || ED.from === ED.to ? L('Controlla gli orari', 'راجع المواعيد') : ''; if(e){ var m = D.getElementById('s2M'); m.innerHTML = '<span class="r">' + e + '</span>'; return; }
   var z = Object.assign({}, ED); delete z.nw; z.n = z.n.trim(); z.txt = (z.txt || '').trim(); var at = -1; l.forEach(function(s, j){ if(s.id === z.id) at = j; }); if(at < 0) l.push(z); else l[at] = z; ED = null; return void put({sch: l}, '✓ ' + L('Salvato: si accende e si spegne da sola.', 'اتحفظ: هتشتغل وتقفل لوحدها.')); }
  if(a === 'tv'){ var t = Object.assign({}, tv()); t[x[0]] = /^\d+$/.test(x[1]) ? +x[1] : x[1]; return void put({tv: t}); }
  if(a === 'op') return void W.open(v, '_blank');
  if(a === 'cp'){ var u = trackingBase() + 'sala.html'; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function(){ MSG = '✓ ' + L('Copiato', 'اتنسخ'); dset(); MSG = ''; }, function(){ prompt(L('Copia', 'انسخ'), u); }); return; }
  if(a === 'mo'){ bpOrdSheet.close(); return void bpSalaModes(); } if(a === 'so'){ bpOrdSheet.close(); return void S().songs(); }
  if(a === 'pr'){ try{ localStorage.setItem('bp_print_role', v); }catch(z9){} return dset(); }
  if(a === 'mx'){ sb.rpc('bp_sala_set_max', {p_max: +v}).then(function(r){ MSG = r.error ? '<span class="r">' + E(r.error.message) + '</span>' : '✓ 1 → ' + r.data; dset(); MSG = ''; }); return; }
 }
 D.addEventListener('input', function(e){ var k = e.target && e.target.getAttribute && e.target.getAttribute('data-s2'); if(!k || !ED) return; ED[k] = e.target.value; if(k === 'from' || k === 'to'){ var n = D.getElementById('s2N'); if(n) n.innerHTML = night(ED); } });
 function set(){ if(!W.bpOrdSheet) return; ED = null; VS = {v: 'x', html: html, tap: tap}; bpOrdSheet.push(VS); }
 /* تشغيل بالإيد: اختار الشكل، أو خليها أسبوعية */
 function start(){
  var v = {v: 'x', html: function(){ return ['<b>' + L('Accendi la sala', 'شغّل الصالة') + '</b>', '<div class="ch s2"><button type="button" class="s2-k" data-os-a="s3-easy"><b>' + L('Leggera', 'خفيف') + '</b><small>' + L('Ordini come sempre. Numero e codice escono da soli, chiami con un tocco.', 'الأوردر زي كل يوم. الرقم والكود بيطلعوا لوحدهم، والنداء بدوسة.') + '</small></button><button type="button" class="s2-k" data-os-a="s3-full"><b>' + L('Evento', 'مناسبة') + '</b><small>' + L('Tanta gente e più casse: chiede se ha pagato a ogni ordine.', 'زحمة وكذا واحد بياخد أوردرات: بيسأل دفع ولا لأ مع كل أوردر.') + '</small></button><p class="s2-h">' + L('Si spegne da sola dopo 18 ore.', 'بتقفل لوحدها بعد 18 ساعة.') + '</p>' + btn('s3-set', '🗓️ ' + L('Oppure scegli giorni e orari fissi', 'أو اختار أيام ومواعيد ثابتة')) + '</div>']; },
   tap: function(a){ if(a === 's3-set'){ bpOrdSheet.close(); return void set(); } if(a !== 's3-easy' && a !== 's3-full') return false; bpOrdSheet.close(); S().setMode(true, a.slice(3)).then(function(){ S().render(); key0 = ''; strip(); }); }};
  bpOrdSheet.push(v); }
 setInterval(function(){ if(!D.hidden) try{ strip(); }catch(e){ console.warn('[sala2]', e); } }, 700);
 W.bpSala2 = {set: set, start: start, card: card, strip: strip, one: one};
})();
