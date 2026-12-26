/* ===== b38.527 · صفحة الطباعة =====
   بدل نافذة الوصل القديمة (#detailsModal): الورق الحقيقي قدامك زي ما هيطلع، وتختار للأوردر ده بس: كام ورقة، أنهي ورق، المكوّنات، الأسعار، كام نسخة.
   الرسم والمضمون من bpUno (465) بس، والطباعة من نفس طريقها القديم printReceiptWindow بكل طبقاته. هنا مفيش حساب.
   الوصل القديم (RawBT / تصميم شخصي) بيتعرض زي ما هو. نافذة قفلة الكاسا وتسليم الوردية ما اتلمستش. الرجوع: localStorage.bp_st2_ui='0' */
(function(){
 'use strict';
 var W = window, D = document; if(W.bpStampa || typeof W.showDetails !== 'function' || !W.bpOrdSheet) return;
 try{ if(localStorage.getItem('bp_st2_ui') === '0') return; }catch(e){}
 var base = W.showDetails, V = null;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function its(o){ return (typeof itemsByOrder !== 'undefined' && itemsByOrder.get(o.id)) || []; }
 function mgr(){ return W.BP_ROLE === 'manager'; }
 function uno(){ return !!(W.bpUno && bpUno.on() && !bpDirectPrint.limit()); }
 function kn(k, n){ return k === 't' ? L('i tavoli', 'التافولو') : k === 'c' ? L('le consegne', 'التوصيل') : L('i ritiri', 'الاستلام'); }
 function nF(n){ return n === 1 ? L('1 foglio', 'ورقة واحدة') : n === 2 ? L('2 fogli', 'ورقتين') : n + L(' fogli', ' ورقات'); }
 /* إعدادات المرة دي: نسخة من إعدادات المحل ومعاها اختيارات الشاشة */
 function plan(v){
  var C = bpUno.cfg(), n = v.n; C.ingP = v.ing && (C.ingP || v.ing2) ? 1 : 0; C.ingK = v.ing ? C.ingK || (v.ing2 ? 1 : 0) : 0; C.noPr = v.pr ? 0 : 1;
  if(v.w !== 'a'){ var S = {p: 'p', k: 'kfa', c: 'cdtbl'}[v.w], A = C.pl[bpUno.sheets(v.o, 1)], h = A.filter(function(z){ return z.s.indexOf(S[0]) >= 0; })[0] || A[0]; n = 1; C.pl[1] = [Object.assign({}, h, {s: S})]; }
  return {C: C, n: n};
 }
 function build(v){
  v.pg = []; v.err = ''; if(!v.u) return; try{ var P = plan(v), r = bpUno.order(v.o, its(v.o), false, '', P); (r ? r.pages : []).forEach(function(p){ var c = D.createElement('canvas'); c.width = 576; c.height = p.h; c.getContext('2d').drawImage(p.c, 0, 0); v.pg.push({i: p.i, h: p.h, s: P.C.pl[P.n][p.i].s, u: c.toDataURL('image/png')}); }); }catch(e){ console.warn('[stampa]', e); v.err = String(e && e.message || e); }
 }
 function what(s){ var o = []; if(/p/.test(s)) o.push(L('pizza', 'بيتزا')); if(/[kf]/.test(s)) o.push(L('kebab e fritti', 'كباب ومقليات')); if(/[ct]/.test(s)) o.push(L('cliente', 'الزبون')); return o.length > 2 ? L('tutto', 'كله') : o.join(' + ') || L('altro', 'الباقي'); }
 function sel(v){ return v.pg.filter(function(p){ return !v.off[p.i]; }); }
 function sw(a, on, t){ return '<button type="button" role="switch" aria-checked="' + !!on + '" class="sp-sw' + (on ? ' on' : '') + '" data-os-a="' + a + '"><span>' + t + '</span><i></i></button>'; }
 function sg(a, val, cur, t){ return '<button type="button" data-os-a="' + a + '" data-v="' + val + '" class="' + (val === cur ? 'on' : '') + '" aria-pressed="' + (val === cur) + '">' + t + '</button>'; }
 function prn(){ var c = bpDirectPrint.connected(), a = bpDirectPrint.active(), n = ''; try{ n = bpPrintDef.name(bpPrintDef.now()); }catch(e){} return {ok: c, t: c ? n || L('Stampante collegata', 'الطابعة متوصلة') : a ? L('Stampante: si collega quando stampi', 'الطابعة: هتتوصل وقت الطباعة') : L('Stampa dal browser', 'طباعة من المتصفح')}; }
 function html(v){
  var o = v.o, m = v.m, dn = false, h = '', pr = prn(); try{ dn = bpShop.isPrinted(o.id); }catch(e){}
  var ti = '<div class="ti0"><b>🖨️ ' + (m ? '<bdi>' + E(m.num) + '</bdi> · ' + {r: L('Ritiro', 'استلام'), t: L('Tavolo', 'تافولو'), c: L('Consegna', 'توصيل')}[v.k] + (m.day ? ' · 📅 ' + L(m.day.g.charAt(0) + m.day.g.slice(1, 3).toLowerCase(), m.day.ar) + ' <bdi>' + m.day.d + '</bdi>' : '') + ' · <bdi>' + (m.time === 'SUBITO' ? L('Subito', 'دلوقتي') : E(m.time)) + '</bdi>' : '#' + E(o.id)) + '</b><small>' + (o.customer_name ? '<bdi>' + E(o.customer_name) + '</bdi> · ' : '') + (dn ? '✓ ' + L('già stampato', 'اتطبع قبل كده') : L('mai stampato', 'لسه ما اتطبعش')) + '</small></div>';
  h += '<div class="sp">';
  if(v.u){
   var ks = [['a', L('Tutto', 'كله')]]; if(m && m.pz.length) ks.push(['p', '🍕 ' + L('Pizza', 'البيتزا')]); if(m && (m.ku.length || m.F.rows.length)) ks.push(['k', '🥙 ' + L('Cucina', 'المطبخ')]); ks.push(['c', '🧾 ' + L('Cliente', 'الزبون')]);
   h += '<div class="sp-pv' + (v.pg.length < 2 ? ' one' : '') + '" dir="ltr">' + (v.pg.length ? v.pg.map(function(p, j){ var x = !!v.off[p.i]; return '<button type="button" class="sp-pg' + (x ? ' x' : '') + '" data-os-a="' + (v.pg.length > 1 ? 'sp-pg' : 'sp-z') + '" data-v="' + p.i + '" aria-pressed="' + !x + '"><span dir="auto">' + (v.pg.length > 1 ? '<i>' + (x ? '' : '✓') + '</i>' : '') + '<bdi>' + (v.pg.length > 1 ? (j + 1) + ' · ' : '') + what(p.s) + '</bdi><small><bdi>' + Math.round(p.h / 80) + L(' cm', ' سم') + '</bdi></small></span><img alt="" src="' + p.u + '"></button>'; }).join('') : '<p class="mu">' + (v.err ? E(v.err) : L('Preparo il foglio…', 'بجهّز الورقة…')) + '</p>') + '</div>';
   if(v.w === 'a'){
    h += '<h4>' + L('Quanti fogli per questo ordine', 'كام ورقة للأوردر ده') + '</h4><div class="sp-sg nn">' + [1, 2, 3, 4].map(function(n){ return sg('sp-n', n, v.n, n === 1 ? L('Uno solo', 'واحدة') : String(n)); }).join('') + '</div>';
    if(v.n === 1 && v.tot >= 8 && m && m.pz.length && (m.ku.length || m.F.rows.length)) h += '<button type="button" class="sp-tip" data-os-a="sp-n" data-v="' + (v.day > 1 ? v.day : 2) + '">💡 ' + L('Ordine grande (' + v.tot + ' pezzi): dividilo in ', 'أوردر كبير (' + v.tot + ' قطعة): قسّمه ') + nF(v.day > 1 ? v.day : 2) + '</button>';
    if(v.n !== v.n0 && mgr()) h += '<button type="button" class="sp-tip b" data-os-a="sp-df">📌 ' + L('Sempre ' + nF(v.n) + ' per ' + kn(v.k), 'خلّي ' + kn(v.k) + ' دايمًا ' + nF(v.n)) + '</button>';
   }
   if(ks.length > 2) h += '<h4>' + L('Cosa stampo', 'أطبع إيه') + '</h4><div class="sp-sg">' + ks.map(function(k){ return sg('sp-w', k[0], v.w, k[1]); }).join('') + '</div>';
   if(bpDirectPrint.speed && bpDirectPrint.speed.ok()) h += '<h4>⚡ ' + L('Velocità della stampante', 'سرعة الطابعة') + '</h4><div class="sp-sg nn">' + [1, 2, 3, 4].map(function(n){ return sg('sp-lv', n, bpDirectPrint.speed.get(), n === 1 ? L('1 sicura', '1 أمان') : String(n)); }).join('') + '</div>';
   h += '<h4>' + L('Solo per questa stampa', 'للطباعة دي بس') + '</h4><div class="sp-o">' + sw('sp-ing', v.ing, L('Ingredienti', 'المكوّنات')) + sw('sp-pr', v.pr, L('Prezzi dei piatti', 'أسعار الأصناف')) + '<div class="sp-c"><span>' + L('Copie', 'كام نسخة') + '</span><button type="button" data-os-a="sp-c" data-v="-1"' + (v.c < 2 ? ' disabled' : '') + ' aria-label="' + L('Una in meno', 'أقل') + '">−</button><b>' + v.c + '</b><button type="button" data-os-a="sp-c" data-v="1"' + (v.c > 4 ? ' disabled' : '') + ' aria-label="' + L('Una in più', 'أكتر') + '">＋</button></div></div>';
  } else h += (W.bpUno && bpUno.on() ? '<p class="sp-w">📱 ' + L('Da qui stampi con RawBT, che esce con la grafica semplice. Per il tuo scontrino apri la nostra app.', 'من هنا بتطبع بـRawBT فالورقة بتطلع بالشكل البسيط. عشان تصميمك افتح التطبيق بتاعنا.') + '</p>' : '') + '<div class="sp-old">' + v.old + '</div>';
  h += '<h4>' + L('Altro', 'حاجات تانية') + '</h4><div class="sp-x">' + [['sp-ord', '📋', L('Ordine', 'الأوردر')], ['sp-wa', '💬', 'WhatsApp'], ['sp-a4', '📄', 'A4 / PDF']].concat(v.u ? [] : bpHasKitchenItems(its(o)) ? [['sp-kit', '👨‍🍳', L('Solo cucina', 'المطبخ بس')]] : [], [['sp-rec', '⚠️', L('Reclamo', 'شكوى')]], mgr() && W.bpUno ? [['sp-des', '🎨', L('Aspetto', 'شكل الوصل')]] : [], [['sp-set', '🔌', L('Stampante', 'الطابعة')]]).map(function(x){ return '<button type="button" data-os-a="' + x[0] + '"><i>' + x[1] + '</i>' + x[2] + '</button>'; }).join('') + '</div>';
  var n = v.u ? sel(v).length * v.c : 0;
  h += '</div><div class="sp-go"><small class="' + (pr.ok ? 'ok' : '') + '"><i></i><bdi>' + E(pr.t) + '</bdi></small>' + (window.bpPrStat && bpPrStat !== 'ok' ? '<small class="st" dir="ltr">⏱ ' + E(bpPrStat) + '</small>' : '') + '<button type="button" data-os-a="sp-go"' + (v.busy || v.u && !n ? ' disabled' : '') + '>' + (v.busy ? '<s></s>' + L('Stampo…', 'بيطبع…') : v.ok ? '✅ ' + L('Inviato · stampa ancora', 'اتبعت · اطبع تاني') : '🖨️ ' + (dn ? L('Stampa una copia', 'اطبع نسخة') : L('Stampa', 'اطبع')) + (n > 1 ? ' · ' + nF(n) : '')) + '</button></div>';
  return [ti, h];
 }
 function draw(){ if(V && bpOrdSheet.top() === V) bpOrdSheet.draw(); }
 function re(v){ v.ok = 0; build(v); draw(); }
 async function print(v, fmt, kit){
  if(v.busy) return; v.busy = 1; draw(); var id = String(v.o.id);
  try{
   await base(v.o, true); /* ممكن طباعة تلقائية لأوردر تاني تكون غيّرت الوصل اللي في الخلفية */
   W.__bpCopyOk = id; if(v.u && fmt === '80mm'){ var P = plan(v); bpUno.once({id: id, C: P.C, n: P.n, sel: sel(v).map(function(p){ return p.i; }), copies: v.c}); }
   if(kit) D.body.classList.add('bp23-kitchen-print'); await printReceiptWindow(fmt); v.ok = 1;
  }catch(e){ console.warn('[stampa]', e); try{ bpFlash('⚠️ ' + L('Non stampato: ', 'ما اتطبعش: ') + (e && e.message || e)); }catch(x){} }
  W.__bpCopyOk = null; try{ W.bpUno && bpUno.once(null); }catch(e){} if(kit) setTimeout(function(){ D.body.classList.remove('bp23-kitchen-print'); }, 1200); v.busy = 0; if(v.u) build(v); draw();
 }
 function tap(a, x, b, v){
  if(String(a).slice(0, 3) !== 'sp-') return false; a = a.slice(3); var o = v.o;
  if(a === 'z') return; if(a === 'pg'){ v.off[x] = !v.off[x]; v.ok = 0; return draw(); }
  if(a === 'lv'){ bpDirectPrint.speed.set(x); v.ok = 0; return draw(); } if(a === 'w'){ v.w = x; v.off = {}; return re(v); } if(a === 'n'){ v.n = +x; v.off = {}; return re(v); }
  if(a === 'ing'){ v.ing = !v.ing; v.ing2 = 1; return re(v); } if(a === 'pr'){ v.pr = !v.pr; return re(v); } if(a === 'c'){ v.c = Math.max(1, Math.min(5, v.c + +x)); v.ok = 0; return draw(); }
  if(a === 'df'){ if(bpUno.setKind(v.k, v.n)){ v.n0 = v.n; try{ bpFlash('📌 ' + L('Fatto', 'تمام')); }catch(e){} } return draw(); }
  if(a === 'go') return void print(v, '80mm'); if(a === 'kit') return void print(v, '80mm', 1); if(a === 'a4') return void print(v, 'A4');
  if(a === 'ord'){ bpOrdSheet.back(); var t = bpOrdSheet.top(); if(!(t && t.v === 'ord' && String(t.id) === String(o.id))) bpOrdSheet.open(o.id); return; }
  if(a === 'wa') return W.bpWaCompose && bpWaCompose({phone: o.phone, name: o.customer_name || '', orderId: o.id});
  if(a === 'rec') return W.bpCc && bpCc.open({order: o, source: 'pos_manual'}); if(a === 'des'){ bpUno.open(); return; }
  if(a === 'set'){ var q = D.getElementById('directPrintBtn'); if(q) q.click(); return; }
 }
 function open(o){
  var u = uno(), rc = D.getElementById('receiptContainer'), v = V = {v: 'x', sp: 1, o: o, u: u, w: 'a', c: 1, off: {}, ing: true, pr: true, pg: [], html: html, tap: tap, k: W.bpUno ? bpUno.kind(o) : 'r', old: ''};
  if(W.bpUno) try{ v.m = bpUno.model(o, its(o), bpUno.cfg()); v.n = v.n0 = bpUno.sheets(o); v.day = bpUno.sheets(o, 1); v.tot = bpUno.pieces(o); var C = bpUno.cfg(); v.ing = !!(C.ingP || C.ingK); }catch(e){ console.warn('[stampa]', e); }
  if(!u){ v.old = rc ? rc.innerHTML.replace(/ id="[^"]*"/g, '') : ''; old(v); }
  bpOrdSheet.push(v); if(u) bpUno.load().then(function(){ build(v); draw(); });
 }
 /* التصميم الشخصي (394): نفس الصورة اللي كانت بتظهر في النافذة القديمة */
 function old(v){ try{ var R = W.bpRcDesign, A = R && /^(custom|omar)$/.test(TemplateConfig.get('ops.receiptStyle', '')) && R.active(); if(!A) return; R.loadFor(A).then(function(){ var h = ''; ['r', 'k'].forEach(function(k){ if(k === 'k' && !bpHasKitchenItems(its(v.o))) return; var z = R.preview(A, k, v.o, its(v.o)); if(!z) return; var c = D.createElement('canvas'); c.width = z.w; c.height = z.h; c.getContext('2d').drawImage(z.src, 0, 0, z.w, z.h, 0, 0, z.w, z.h); h += '<img alt="" src="' + c.toDataURL() + '">'; }); if(h){ v.old = h; draw(); } }).catch(function(e){ console.warn('[stampa]', e); }); }catch(e){} }
 W.showDetails = async function(o, quiet){ if(quiet || !o || o.id == null) return base.apply(this, arguments); await base(o, true); open(o); };
 W.addEventListener('bp-uno-saved', function(){ if(V && bpOrdSheet.top() === V && V.u){ V.n = V.n0 = bpUno.sheets(V.o); V.off = {}; re(V); } });
 W.bpStampa = {open: function(o){ return W.showDetails(o); }, _v: function(){ return V; }};
})();
