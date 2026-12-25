/* ===== b38.520 · «سمع إيه واتحفظ إيه» + التعلّم الدايم =====
   شاشة واحدة لسجل الصوت (voice_log) والصور (delivery_photo_log). مفيش قاموس جديد: كل قاعدة بتتحفظ في «الأسماء المتعلمة» (gemAlias*)
   اللي بيقرا منها الصوت والصورة والواتساب والقاموس. كل أوردر قديم بيتقري تاني بالبرنامج الحالي، فاللي اتصلح بيطلع لوحده من «محتاج تصليح».
   أي قاعدة بتتجرب الأول: لازم تصلّح الجملة، ومن غير ما تغيّر جملة تانية كانت صح.
   المشترك بين الأجهزة: bp36_data «prt_learn» (سياسة prt_% الموجودة) = {auto, skip, q, off}. */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpImpara) return;
 var KEY = 'prt_learn', LK = 'bp_learn_v1', CMD = /^\s*(?:annulla|togli|cancella|elimina|rimuovi|cambia|sostituisci|modifica|undo)\b/i, AR = /[\u0600-\u06FF]/, VIA = /\b(?:via|viale|piazza|piazzale|vicolo|corso|largo|strada|cascina)\s+(?!e\b).*?(?=\s(?:e\s+)?(?:un|una|uno|due|tre|quattro|cinque|sei)\s|$)/gi;
 var S = {auto: 1, skip: {}, q: {}, off: {}}, V = null, TAB = 'fix', R = null, PH = null, ld = 0, err = '', prog = 0, OPEN = null, F = {k: '', p: '', l: '', t: '', msg: ''}, RUN = 0;
 try{ Object.assign(S, JSON.parse(localStorage.getItem(LK) || '{}')); }catch(e){}
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function B(s){ return '<bdi dir="auto">' + E(s) + '</bdi>'; }
 function can(){ return W.BP_ROLE === 'manager' || W.BP_ROLE === 'cashier'; }
 function menu(){ try{ return getActiveMenu() || []; }catch(e){ return []; } }
 function key(n){ return bpProdKey(String(n || '').replace(/^\s*menu\s+/i, '').replace(/\[[^\]]*\]/g, '').trim()); }
 function draw(){ if(V && W.bpOrdSheet && bpOrdSheet.top() === V) bpOrdSheet.draw(); }
 function pid(n){ var k = key(n), f = menu().filter(function(p){ return key(p.name) === k; }), full = f.filter(function(p){ return bpProdKey(p.name) === bpProdKey(n); })[0]; f = full || f[0]; return f ? String(f.id) : ''; }

 /* ---------- المشترك ---------- */
 function merge(a, b){ var o = {auto: (b.au || 0) > (a.au || 0) ? b.auto : a.auto, au: Math.max(a.au || 0, b.au || 0), skip: Object.assign({}, a.skip, b.skip), q: {}, off: {}};
  [a.q || {}, b.q || {}].forEach(function(q){ Object.keys(q).forEach(function(k){ var x = o.q[k]; if(o.skip['r:' + k]) return; o.q[k] = x ? Object.assign({}, x, {ids: x.ids.concat(q[k].ids.filter(function(i){ return x.ids.indexOf(i) < 0; }))}) : q[k]; }); });
  [a.off || {}, b.off || {}].forEach(function(q){ Object.keys(q).forEach(function(k){ if(!o.off[k] || o.off[k].u < q[k].u) o.off[k] = q[k]; }); });
  var sk = Object.keys(o.skip); if(sk.length > 500) sk.sort(function(x, y){ return o.skip[x] - o.skip[y]; }).slice(0, sk.length - 500).forEach(function(k){ delete o.skip[k]; }); return o; }
 async function sync(write){
  try{ localStorage.setItem(LK, JSON.stringify(S)); if(typeof sb === 'undefined' || !navigator.onLine || !can()) return;
   var r = await sb.from('bp36_data').select('data').eq('key', KEY), d = !r.error && r.data && r.data[0] && r.data[0].data; if(r.error) return;
   if(d) S = merge(S, d); localStorage.setItem(LK, JSON.stringify(S)); if(write) await sb.from('bp36_data').upsert({key: KEY, data: S, updated_at: new Date().toISOString()});
  }catch(e){ console.warn('[impara]', e); } }

 /* ---------- القراية بالبرنامج الحالي (من غير ما تلمس السلة) ---------- */
 function parse(t){
  var o = []; String(t || '').split(/\s*⏎\s*/).forEach(function(s){ if(!s || CMD.test(s)) return; try{ var x = W.bpAsrAliases ? bpAsrAliases(s) : s; if(W.bpVoiceDict) x = bpVoiceDict.test(x).items || x; x = x.replace(VIA, ' ');
   (arParseOrder(x) || []).forEach(function(i){ if(i && i.p) o.push({name: i.p.name, qty: i.qty || 1, add: i.add || [], rem: i.rem || []}); }); }catch(e){} }); return o; }
 function withRule(k, p, fn){ var old = gemAliasRaw(), a = JSON.parse(JSON.stringify(old)); a[k] = {p: p, u: Date.now()}; gemAliasSaveRaw(a); try{ return fn(); }finally{ gemAliasSaveRaw(old); } }
 function wrong(got, fin){ var c = {}, w = []; fin.forEach(function(i){ var k = key(i.name); c[k] = (c[k] || 0) + (Number(i.qty) || 1); if(/metà|gusti/i.test(i.name)) c.__m = 1; }); got.forEach(function(g){ var k = key(g.name); if(c[k] > 0) c[k] -= g.qty; else if(!(c.__m && /metà|gusti/i.test(g.name))) w.push(g); }); return w; }
 /* غلطة فهم بجد، مش زبون غيّر رأيه: اللي اتقال بالاسم ومفيش في المحفوظ حاجة شبهه = تغيير، والبطاطس اللي بقت إضافة على البيتزا، والاسم القديم للصنف */
 function toks(s){ return gemNorm(s).split(' ').filter(function(x){ return x.length > 2 && !GEM_STOP.has(x); }); }
 function miss(t, got, fin){ var tx = ' ' + gemNorm(t) + ' ', w = wrong(got, fin), mi = left(got, fin), ad = fin.map(function(i){ return (i.added || []).join(' '); }).join(' ').toLowerCase(), mk = {}; menu().forEach(function(p){ mk[key(p.name)] = 1; });
  return w.filter(function(g){ var n = gemNorm(g.name), k = toks(g.name); if(/^patatine/.test(n) && /patatine/.test(ad)) return false; if(fin.some(function(i){ var q = gemNorm(i.name); return !mk[key(i.name)] && q && n.indexOf(q) === 0; })) return false;
   var said = k.length && k.every(function(x){ return tx.indexOf(' ' + x + ' ') >= 0 || (x.length > 4 && tx.indexOf(' ' + x.slice(0, -1)) >= 0); }); return !said || mi.some(function(m){ return k.some(function(x){ return toks(m.name).indexOf(x) >= 0; }); }); }); }
 function left(got, fin){ return wrong(fin.map(function(i){ return {name: i.name, qty: Number(i.qty) || 1, add: i.added || []}; }), got); }
 function sig(l){ return l.map(function(i){ return i.qty + key(i.name) + '+' + i.add.slice().sort() + '-' + i.rem.slice().sort(); }).sort().join('|'); }
 function ratio(a, b){ a = gemNorm(a); b = gemNorm(b); var a2 = a.replace(/ /g, ''), b2 = b.replace(/ /g, ''); return Math.min(gemLev(a, b) / Math.max(a.length, b.length, 1), gemLev(a2, b2) / Math.max(a2.length, b2.length, 1)); }
 function rules(){ var m = menu(); return gemAliasEntries().map(function(e){ return {k: e.k, p: e.p, u: e.u, l: gemAliasLabel(e.p, m)}; }).filter(function(x){ return x.l; }); }

 /* هل القاعدة آمنة؟ كل الجمل اللي فيها الكلمة وكانت مفهومة صح لازم تفضل زي ما هي */
 function safe(k, p, me){
  var bad = '', n = 0; (R || []).some(function(r){ if(r === me || r.st !== 'ok' || (' ' + gemNorm(r.t) + ' ').indexOf(' ' + k + ' ') < 0) return false; n++; var a = sig(parse(r.t)), b = withRule(k, p, function(){ return sig(parse(r.t)); }); if(a !== b){ bad = r.t; return true; } return false; }); return {ok: !bad, n: n, bad: bad}; }
 function badKey(k){ k = gemNorm(k); if(!k || k.length < 3) return 1; var w = k.split(' '); if(!w.some(function(x){ return x.length >= 3 && !GEM_STOP.has(x); })) return 1; if(menu().some(function(p){ return bpProdKey(p.name) === bpProdKey(k); })) return 2; return 0; }

 /* اقتراح قاعدة واحدة من أوردر: أقصر كلام شبه الصنف الصح ولما نبدّله الأوردر يتظبط */
 function guess(t, fin){
  var got = parse(t), w = wrong(got, fin), mis = left(got, fin), best = null;
  function tryIt(k, p, l, max){
   if(badKey(k) || S.skip['r:' + k + '>' + p]) return; var q = ratio(k, l); if(q > max || (best && q >= best.q)) return;
   var g2 = withRule(k, p, function(){ return parse(t); }), w2 = wrong(g2, fin); if(sig(g2) === sig(got)) return;
   if(p.indexOf('ing:') === 0 ? w2.length <= w.length && g2.some(function(i){ return i.add.some(function(x){ return ingNorm(x) === ingNorm(l); }); }) : w2.length < Math.max(w.length, 1) && g2.some(function(i){ return key(i.name) === key(l); }) && !left(g2, fin).some(function(i){ return key(i.name) === key(l); })) best = {k: k, p: p, l: l, q: q}; }
  function wins(max, fn){ String(t).split(/\s*⏎\s*/).forEach(function(s){ var a = gemNorm(s).split(' ').filter(Boolean); for(var n = 1; n <= max; n++) for(var i = 0; i + n <= a.length; i++){ var x = a.slice(i, i + n); if(GEM_STOP.has(x[0]) || GEM_STOP.has(x[n - 1]) || /^(?:una|uno|un|due|tre|quattro|cinque|sei|\d+|pizza|pizze|menu|e|o|con|senza|piu|via)$/.test(x[0])) continue; fn(x.join(' ')); } }); }
  if((w.length || !got.length) && w.length <= 2) mis.slice(0, 3).forEach(function(m){ if(/metà|gusti/i.test(m.name)) return; var id = pid(m.name); if(id) wins(4, function(k){ tryIt(k, id, m.name, .45); }); });
  if(!best && got.length <= 1 && got.length === w.length && fin.length === 1 && mis.length === 1 && (!got.length || miss(t, got, fin).length)){ /* كلام ما اتعرفش خالص وصنف واحد اتحفظ: ده اسمه عندكم */ var all = String(t).split(/\s+/).filter(Boolean), kk = gemNorm(t).replace(/^(?:una|uno|un|due|tre|quattro|cinque|sei|\d+)\s+(?:pizza |pizze )?/, ''), one = pid(mis[0].name); if(one && all.length <= 5 && kk.split(' ').length <= 3) tryIt(kk, one, mis[0].name, 1); }
  if(!best && !w.length){ /* مكوّن اتسمع غلط: «brief» = Brie */
   var known = {}; fin.forEach(function(i){ (i.added || []).forEach(function(x){ var g = got.filter(function(y){ return key(y.name) === key(i.name); })[0]; if(g && !g.add.some(function(y){ return ingNorm(y) === ingNorm(x); })) known[x] = 1; }); });
   Object.keys(known).forEach(function(x){ wins(2, function(k){ if(k.split(' ').some(function(z){ return bpIngWord(z); })) return; tryIt(k, 'ing:' + x, x, .4); }); }); }
  return best; }

 /* «per Massimiliano» اسم زبون مش صنف (كان بيطلع Mozzarelline) */
 try{ if(typeof bpAddArParseLayer === 'function') bpAddArParseLayer(21, function(t, next){ return next(String(t).replace(/\bper\s+([A-ZÀ-Ý][a-zà-ÿ]{2,})(?=\s*(?:$|[,;.⏎]|\s(?:alle|per|via|una?|due|tre)\b))/g, function(a, n){ try{ var k = gemNorm(n); return bpIngWord(n) || menu().some(function(p){ return (' ' + gemNorm(p.name) + ' ').indexOf(' ' + k + ' ') >= 0; }) ? a : ''; }catch(e){ return a; } })); }); }catch(e){ console.warn('[impara]', e); }

 /* ---------- تحميل ---------- */
 async function load(){
  ld = 1; err = ''; R = null; PH = null; draw(); var me = ++RUN;
  try{
   var r = await sb.from('voice_log').select('capture_id,order_id,created_at,heard_text,parsed,final').eq('status', 'saved').not('final', 'is', null).order('created_at', {ascending: false}).limit(200); if(r.error) throw r.error;
   var a = (r.data || []).filter(function(x){ return x.heard_text && x.final && (x.final.items || []).length && !AR.test(x.heard_text); }).map(function(x){ return {id: x.capture_id, o: x.order_id, at: Date.parse(x.created_at), t: x.heard_text, fin: x.final.items, was: !(x.parsed && x.parsed.items) || !miss(x.heard_text, x.parsed.items.map(function(i){ return {name: i.name, qty: Number(i.qty) || 1, add: i.added || [], rem: i.removed || []}; }), x.final.items).length}; });
   for(var i = 0; i < a.length; i += 6){ a.slice(i, i + 6).forEach(rate); prog = Math.round((i + 6) / a.length * 100); if(me !== RUN) return; var pb = D.getElementById('ipPr'); if(pb) pb.style.width = Math.min(100, prog) + '%'; await new Promise(function(z){ setTimeout(z, 0); }); }
   R = a;
  }catch(e){ err = (e && e.message) || String(e); R = R || []; }
  try{ var p = await sb.from('delivery_photo_log').select('id,created_at,platform,image_path,ai_result,final,order_id,status').order('created_at', {ascending: false}).limit(60); if(!p.error) PH = (p.data || []).map(photo); }catch(e){}
  PH = PH || []; if(me !== RUN) return; ld = 0; draw(); thumbs();
 }
 function rate(r){ var g = parse(r.t); r.got = g; r.w = miss(r.t, g, r.fin); r.st = S.skip[r.id] ? 'skip' : r.w.length || !g.length ? 'fix' : 'ok'; }
 function photo(x){
  var ai = ((x.ai_result || {}).items || []).map(function(i){ return {name: i.name, raw: i.rawText || i.name, qty: i.quantity || 1, add: i.added || [], rem: i.removed || []}; }), fin = x.final ? (x.final.items || []) : null, w = fin ? wrong(ai, fin) : [];
  return {id: 'p' + x.id, ph: x.image_path, o: x.order_id, at: Date.parse(x.created_at), pl: x.platform || '', t: ai.map(function(i){ return i.raw; }).join(', '), got: ai, fin: fin || [], w: w, st: S.skip['p' + x.id] ? 'skip' : !fin ? 'none' : w.length ? 'fix' : 'ok'}; }
 var UR = {}; async function thumbs(){ var l = (PH || []).filter(function(x){ return x.ph && !UR[x.ph]; }).map(function(x){ return x.ph; }); if(!l.length) return; try{ var r = await sb.storage.from('delivery-photos').createSignedUrls(l, 3600); (r.data || []).forEach(function(x){ if(x.signedUrl) UR[x.path] = x.signedUrl; }); draw(); }catch(e){} }

 /* ---------- الحفظ ---------- */
 function save(k, p, l, by){
  k = gemNorm(k); delete S.off[k]; Object.keys(S.q).forEach(function(q){ if(q.indexOf(k + '>') === 0) delete S.q[q]; }); S.skip['r:' + k + '>' + p] = Date.now(); if(!gemAliasSet(k, p) && !gemAliasRaw()[k]) return false;
  sync(1); (R || []).forEach(function(r){ if((' ' + gemNorm(r.t) + ' ').indexOf(' ' + k + ' ') >= 0) rate(r); }); try{ navigator.vibrate && navigator.vibrate([15, 40, 15]); }catch(e){} return true; }

 /* ---------- الشاشة ---------- */
 function names(l){ return l.map(function(i){ return B((i.qty > 1 ? i.qty + '× ' : '') + (i.menu && !/^menu/i.test(i.name) ? 'Menu ' : '') + i.name + ((i.add || i.added || []).length ? ' +' + (i.add || i.added).join(' +') : '')); }).join('، '.replace('،', L(',', '،'))) || '—'; }
 function when(t){ var d = new Date(t); return '<bdi dir="ltr">' + d.toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit'}) + ' ' + d.toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}) + '</bdi>'; }
 function btn(a, v, t, c){ return '<button type="button" class="' + (c || 'ch-b') + '" data-os-a="ip-' + a + '" data-v="' + E(v) + '">' + t + '</button>'; }
 function qs(){ return Object.keys(S.q).filter(function(k){ return !S.skip['r:' + k]; }).map(function(k){ return Object.assign({id: k}, S.q[k]); }); }
 function ask(q){ return '<section class="ch-p ip-q"><p>' + (q.ids.length > 1 ? L('Successo ' + q.ids.length + ' volte: ', 'حصلت ' + q.ids.length + ' مرات: ') : '') + L('ho sentito ', 'سمعت ') + '<b>«' + B(q.k) + '»</b>' + L(' e tu hai messo ', ' وإنت حطيت ') + '<b>' + B(q.l) + '</b>. ' + L('Lo ricordo per sempre?', 'أحفظها على طول؟') + '</p><div class="ip-2">' + btn('qy', q.id, L('Sì, ricordalo', 'أيوه احفظها')) + btn('qn', q.id, L('No', 'لأ'), 'ch-b z') + '</div></section>'; }
 function row(r){
  var op = OPEN === r.id, m = {fix: ['r', L('da correggere', 'محتاج تصليح')], ok: ['g', r.was === false && !r.ph ? L('ora la capisce', 'بقى يفهمها') : L('giusto', 'صح')], skip: ['', L('ignorato', 'متساب')], none: ['', L('non salvato', 'ما اتحفظش')]}[r.st];
  return '<section class="ch-p ip' + (op ? ' op' : '') + '"><button type="button" class="ip-r" data-os-a="ip-o" data-v="' + E(r.id) + '" aria-expanded="' + op + '">' + (r.ph ? (UR[r.ph] ? '<img alt="" loading="lazy" src="' + E(UR[r.ph]) + '">' : '<i>📷</i>') : '') + '<span><b dir="auto">' + E(r.ph ? (r.pl || L('Foto', 'صورة')) : '«' + r.t.replace(/\s*⏎\s*/g, ' · ') + '»') + '</b><small>' + when(r.at) + (r.o ? ' · <bdi dir="ltr">#' + E(r.o) + '</bdi>' : '') + '</small></span><em class="' + m[0] + '">' + m[1] + '</em></button>' + (op ? detail(r) : '') + '</section>'; }
 function detail(r){
  var h = '<div class="ip-d"><p><small>' + (r.ph ? L('Letto', 'قرا') : L('Capisce adesso', 'بيفهمها دلوقتي')) + '</small>' + names(r.got) + '</p>' + (r.fin.length ? '<p><small>' + L('Salvato nell’ordine', 'اتحفظ في الأوردر') + '</small>' + names(r.fin) + '</p>' : '') + '</div>';
  if(r.ph && UR[r.ph]) h += '<a class="ip-im" href="' + E(UR[r.ph]) + '" target="_blank" rel="noopener"><img alt="" src="' + E(UR[r.ph]) + '"></a>';
  if(r.st !== 'none'){ h += '<h5>' + L('Quali parole ha sbagliato? Toccale', 'أنهي كلام اتفهم غلط؟ دوس عليه') + '</h5><div class="ip-w" dir="auto">' + words(r).map(function(w, i){ return '<button type="button" data-os-a="ip-w" data-v="' + i + '"' + (r.sel && r.sel[i] ? ' class="on"' : '') + '>' + B(w) + '</button>'; }).join('') + '</div>' + form(r); }
  return h + '<div class="ip-2">' + (r.o ? btn('go', r.o, L('Apri l’ordine', 'افتح الأوردر'), 'ch-b z') : '') + (r.st === 'fix' ? btn('sk', r.id, L('Non è un errore', 'دي مش غلطة'), 'ch-b z') : '') + '</div>'; }
 function words(r){ return r.ph ? r.got.map(function(i){ return i.raw; }) : r.t.split(/\s*⏎\s*|\s+/).filter(Boolean); }
 function form(r){
  var ing = []; try{ ing = ingUnique(getAllKnownIngredients()); }catch(e){}
  return (r ? '' : '<label class="ip-f"><small>' + L('Quando sente', 'لما يسمع') + '</small><input data-ip="k" autocomplete="off" dir="auto" placeholder="' + L('es. brief, la solita di Marco', 'مثلاً: brief') + '" value="' + E(F.k) + '"></label>')
   + '<label class="ip-f"><small>' + L('Vuol dire', 'يقصد') + '</small><input data-ip="t" list="ipDl" autocomplete="off" dir="auto" placeholder="' + L('prodotto, ingrediente o frase', 'صنف أو مكوّن أو جملة') + '" value="' + E(F.t) + '"></label><datalist id="ipDl">' + menu().map(function(p){ return '<option value="' + E(p.name) + '">'; }).join('') + ing.map(function(x){ return '<option value="' + E(x) + '">'; }).join('') + '</datalist>'
   + (r && r.fin.length ? '<div class="ch-q">' + r.fin.filter(function(i){ return !/metà|gusti/i.test(i.name); }).slice(0, 6).map(function(i){ return btn('t', i.name, B(i.name), ' '); }).join('') + '</div>' : '')
   + '<div id="ipMsg" class="ip-m" role="status">' + F.msg + '</div>' + btn('s', '', L('Prova e ricorda per sempre', 'جرّبها واحفظها على طول')); }
 function html(){
  var t = [['fix', L('Da correggere', 'محتاج تصليح')], ['all', L('Tutto', 'كله')], ['foto', L('Foto', 'الصور')], ['reg', L('Regole', 'اللي اتعلمه')]], h = '<div class="ch ip-x">';
  if(R && R.length){ var n = R.length, b = R.filter(function(r){ return r.st !== 'fix'; }).length; h += '<div class="ch-s"><span>' + L('Ultimi ' + n + ' ordini a voce', 'آخر ' + n + ' أوردر بالصوت') + '</span><span>' + L('ne capisce giusti ', 'بيفهم صح ') + '<b>' + Math.round(b / n * 100) + '%</b></span><span>' + L('regole imparate ', 'قواعد اتعلمها ') + '<b>' + rules().length + '</b></span></div>'; }
  if(err) h += '<div class="ch-w">' + L('Non riesco a leggere il registro: ', 'مش قادر أقرا السجل: ') + E(err) + '</div>';
  h += qs().map(ask).join('') + '<div class="ip-t" role="tablist">' + t.map(function(x){ var c = x[0] === 'fix' ? (R || []).concat(PH || []).filter(function(r){ return r.st === 'fix'; }).length : x[0] === 'reg' ? rules().length : 0; return '<button type="button" role="tab" aria-selected="' + (TAB === x[0]) + '" class="' + (TAB === x[0] ? 'on' : '') + '" data-os-a="ip-tab" data-v="' + x[0] + '">' + x[1] + (c ? ' <b>' + c + '</b>' : '') + '</button>'; }).join('') + '</div>';
  if(TAB === 'reg'){
   h += '<section class="ch-p"><h5>' + L('Aggiungi tu una regola', 'ضيف قاعدة بنفسك') + '</h5>' + form(null) + '</section><section class="ch-p ip-au"><div class="ch-h"><span class="ch-n"><b>' + L('Impara da solo', 'يتعلم لوحده') + '</b><small>' + L('Stessa correzione 2 volte e prova superata: la salva e ti avvisa', 'نفس التصليح مرتين والتجربة نجحت: يحفظها ويقولك') + '</small></span><button type="button" class="ch-t' + (S.auto ? ' on' : '') + '" role="switch" aria-checked="' + !!S.auto + '" aria-label="' + L('Impara da solo', 'يتعلم لوحده') + '" data-os-a="ip-au"><i></i></button></div></section>';
   h += rules().map(function(x){ return rl(x, 1); }).join('') + Object.keys(S.off).filter(function(k){ return !gemAliasLoad()[k]; }).map(function(k){ return rl({k: k, p: S.off[k].p, l: gemAliasLabel(S.off[k].p, menu()) || S.off[k].p}, 0); }).join('');
   h += btn('dic', '', L('Apri il dizionario vocale', 'افتح قاموس الصوت'), 'ch-b z') + btn('exp', '', L('Scarica il registro voce', 'نزّل سجل الصوت ملف'), 'ch-b z');
  } else if(ld || !R) h += '<div class="ip-ld"><p>' + L('Rileggo gli ordini con il programma di oggi…', 'بعيد قراية الأوردرات بالبرنامج الحالي…') + '</p><i><b id="ipPr" style="width:' + Math.min(100, prog) + '%"></b></i></div>';
  else { var l = (TAB === 'foto' ? PH : TAB === 'all' ? R : R.concat(PH).filter(function(r){ return r.st === 'fix'; })) || []; l = l.slice().sort(function(a, b){ return b.at - a.at; });
   h += l.slice(0, 80).map(row).join('') || '<p class="ip-e">' + (TAB === 'fix' ? L('Niente da correggere: ha capito tutto.', 'مفيش حاجة محتاجة تصليح: فاهم كله.') : TAB === 'foto' ? L('Le foto restano 7 giorni. Qui compaiono quelle lette dal programma.', 'الصور بتفضل 7 أيام. هنا بتظهر اللي البرنامج قراها.') : L('Ancora nessun ordine a voce.', 'لسه مفيش أوردرات بالصوت.')) + '</p>'; }
  return ['<b>' + L('Cosa ha capito', 'سمع إيه واتحفظ إيه') + '</b>', h + '</div>'];
 }
 function rl(x, on){ return '<section class="ch-p ip-l' + (on ? '' : ' no') + '"><div class="ch-h"><span class="ch-n"><b>«' + B(x.k) + '»</b><small>' + B(x.l) + '</small></span>' + btn('del', x.k + '|' + on, L('Elimina', 'امسح'), 'ip-del') + '<button type="button" class="ch-t' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" aria-label="' + E(x.k) + '" data-os-a="ip-sw" data-v="' + E(x.k) + '|' + on + '"><i></i></button></div></section>'; }
 function msg(t, bad){ F.msg = '<span class="' + (bad ? 'r' : 'g') + '">' + t + '</span>'; var m = D.getElementById('ipMsg'); if(m) m.innerHTML = F.msg; return false; }
 function find(i){ return (R || []).concat(PH || []).filter(function(r){ return r.id === i; })[0]; }
 function target(t){ var id = pid(t); if(id) return {p: id, l: menu().filter(function(x){ return String(x.id) === id; })[0].name}; var g = []; try{ g = getAllKnownIngredients().filter(function(x){ return ingNorm(x) === ingNorm(t); }); }catch(e){} if(g[0]) return {p: 'ing:' + g[0], l: g[0]}; return t.length > 2 ? {p: 'txt:' + t, l: t} : null; }
 function commit(){
  var r = OPEN && TAB !== 'reg' ? find(OPEN) : null, w = r && words(r), k = r ? w.filter(function(x, i){ return r.sel && r.sel[i]; }).join(' ') : F.k, tg = target(F.t.trim()); k = gemNorm(k);
  if(!k) return msg(r ? L('Tocca prima le parole sbagliate', 'دوس الأول على الكلام الغلط') : L('Scrivi cosa sente', 'اكتب بيسمع إيه'), 1);
  if(r && !r.ph && (' ' + gemNorm(r.t) + ' ').indexOf(' ' + k + ' ') < 0) return msg(L('Scegli parole vicine tra loro', 'اختار كلام جنب بعضه'), 1);
  if(!tg) return msg(L('Scrivi cosa vuol dire', 'اكتب يقصد إيه'), 1);
  var b = badKey(k); if(b) return msg(b === 2 ? L('È già il nome di un prodotto vero: non lo cambio', 'ده اسم صنف موجود فعلًا، مش هغيّره') : L('Troppo generico: aggiungi una parola', 'كلام عام قوي، زوّد كلمة'), 1);
  var s = safe(k, tg.p, r); if(!s.ok) return msg(L('Non la salvo: cambierebbe un ordine che oggi capisce bene: ', 'مش هحفظها: هتبوّظ أوردر بيتفهم صح دلوقتي: ') + '«' + B(s.bad.slice(0, 90)) + '»', 1);
  if(!save(k, tg.p, tg.l)) return msg(L('Non salvata', 'ما اتحفظتش'), 1);
  F = {k: '', t: '', msg: ''}; if(r){ r.sel = null; if(r.ph) r.st = 'ok'; }
  msg('✓ «' + B(k) + '» = ' + B(tg.l) + '. ' + (r && !r.ph && r.st === 'fix' ? L('Salvata, ma questo ordine non è ancora tutto giusto.', 'اتحفظت، بس الأوردر ده لسه مش كله صح.') : L('Salvata per sempre, su tutti i dispositivi.', 'اتحفظت على طول، على كل الأجهزة.'))); draw(); F.msg = ''; }
 function tap(a, v){
  if(String(a).slice(0, 3) !== 'ip-') return false; a = a.slice(3); var x = String(v || '').split('|'), r = OPEN && find(OPEN);
  if(a === 'tab'){ TAB = v; OPEN = null; F = {k: '', t: '', msg: ''}; return draw(); }
  if(a === 'o'){ OPEN = OPEN === v ? null : v; F = {k: '', t: '', msg: ''}; r = OPEN && find(OPEN); if(r && r.st === 'fix' && !r.ph && !r.sel){ var g = guess(r.t, r.fin); if(g){ var w = words(r), ks = g.k.split(' '); for(var i = 0; i + ks.length <= w.length; i++) if(gemNorm(w.slice(i, i + ks.length).join(' ')) === g.k){ r.sel = {}; ks.forEach(function(z, j){ r.sel[i + j] = 1; }); F.t = g.l; F.msg = '<span class="g">' + L('Proposta mia: controlla e salva.', 'ده اقتراحي: راجعه واحفظه.') + '</span>'; break; } } } return draw(); }
  if(a === 'w'){ r.sel = r.sel || {}; if(r.ph) r.sel = r.sel[v] ? {} : (function(){ var o = {}; o[v] = 1; return o; })(); else if(r.sel[v]) delete r.sel[v]; else r.sel[v] = 1; F.msg = ''; return draw(); }
  if(a === 't'){ F.t = v; return draw(); }
  if(a === 's') return void commit();
  if(a === 'go') return void bpOrdSheet.open(v);
  if(a === 'sk'){ S.skip[v] = Date.now(); r.st = 'skip'; OPEN = null; sync(1); return draw(); }
  if(a === 'qy'){ var q = S.q[v]; if(q){ var s = safe(q.k, q.p, null); if(s.ok) save(q.k, q.p, q.l); else { S.skip['r:' + v] = Date.now(); delete S.q[v]; sync(1); err = ''; } } return draw(); }
  if(a === 'qn'){ S.skip['r:' + v] = Date.now(); delete S.q[v]; sync(1); return draw(); }
  if(a === 'au'){ S.auto = S.auto ? 0 : 1; S.au = Date.now(); sync(1); return draw(); }
  if(a === 'sw'){ if(x[1] === '1'){ S.off[x[0]] = {p: String(gemAliasRaw()[x[0]].p), u: Date.now()}; gemAliasDel(x[0]); } else { var p = S.off[x[0]].p; S.off[x[0]] = {p: p, u: Date.now(), d: 1}; gemAliasSet(x[0], p); } sync(1); (R || []).forEach(rate); return draw(); }
  if(a === 'del'){ if(!confirm(L('Eliminare questa regola?', 'تمسح القاعدة دي؟'))) return; if(x[1] === '1') gemAliasDel(x[0]); S.off[x[0]] = {p: '', u: Date.now(), d: 1}; sync(1); (R || []).forEach(rate); return draw(); }
  if(a === 'dic'){ bpOrdSheet.close(); return void (W.bpOpenVoiceDict && bpOpenVoiceDict('learned')); }
  if(a === 'exp') return void (W.bpVoiceLog && bpVoiceLog.export());
 }
 D.addEventListener('input', function(e){ var k = e.target && e.target.getAttribute && e.target.getAttribute('data-ip'); if(k) F[k] = e.target.value; });
 function open(t){ if(!W.bpOrdSheet || !can()) return; TAB = t || 'fix'; OPEN = null; if(V && bpOrdSheet.top() === V) return draw(); V = {v: 'x', html: html, tap: tap}; bpOrdSheet.push(V); sync().then(draw); load(); }

 /* ---------- بعد كل حفظ: يتعلم أو يسأل، والسلة فاضية ومن غير ما يقطع ---------- */
 var BAR = null, BT = 0; function hide(){ clearTimeout(BT); if(BAR) BAR.remove(); BAR = null; }
 function bar(h, y, n, fy, fn, s){ hide(); BAR = D.createElement('div'); BAR.id = 'bpPs'; BAR.className = 'ip-bar'; BAR.setAttribute('data-noar', '1'); BAR.dir = L('ltr', 'rtl'); BAR.innerHTML = '<p>' + h + '</p><div><button type="button" class="y">' + y + '</button><button type="button" class="n">' + n + '</button></div>'; D.body.appendChild(BAR); BAR.querySelector('.y').onclick = function(){ hide(); fy(); }; BAR.querySelector('.n').onclick = function(){ hide(); fn(); }; BT = setTimeout(hide, s || 15000); }
 function free(){ try{ return !D.hidden && cart.size === 0 && !D.querySelector('.modal-backdrop:not(.hidden),#bpPs,#bpOs'); }catch(e){ return false; } }
 var last = null, first = true;
 function learn(x){
  var fin = x.final && x.final.items || []; if(!fin.length || AR.test(x.text || '')) return; var g = guess(x.text, fin); if(!g) return; var id = g.k + '>' + g.p; if(S.skip['r:' + id]) return;
  var q = S.q[id] = S.q[id] || {k: g.k, p: g.p, l: g.l, q: g.q, ids: []}; if(q.ids.indexOf(x.capture_id) < 0) q.ids.push(x.capture_id);
  R = R || W.bpVoiceLog.load().filter(function(r){ return r.ok && r.final && r.text && !AR.test(r.text); }).slice(-120).map(function(r){ var o = {id: r.capture_id, t: r.text, fin: r.final.items || [], at: r.id, was: true}; rate(o); return o; });
  if(!safe(q.k, q.p, null).ok){ delete S.q[id]; S.skip['r:' + id] = Date.now(); return void sync(1); }
  if(S.auto && q.ids.length > (g.q > .45 ? 2 : 1)){ save(q.k, q.p, q.l); if(free()) bar(L('Ho imparato da solo: ', 'اتعلمت لوحدي: ') + '<b>«' + B(q.k) + '» = ' + B(q.l) + '</b>', L('Va bene', 'تمام'), L('Annulla', 'رجّعها'), function(){}, function(){ gemAliasDel(q.k); S.off[q.k] = {p: q.p, u: Date.now()}; sync(1); }); return; }
  sync(1); if(free()) bar(L('Ho sentito ', 'سمعت ') + '<b>«' + B(q.k) + '»</b>' + L(' e tu hai messo ', ' وإنت حطيت ') + '<b>' + B(q.l) + '</b><small>' + L('Lo ricordo per sempre?', 'أحفظها على طول؟') + '</small>', L('Sì, ricordalo', 'أيوه احفظها'), L('No', 'لأ'), function(){ save(q.k, q.p, q.l); }, function(){ S.skip['r:' + id] = Date.now(); delete S.q[id]; sync(1); });
 }
 setInterval(function(){ if(D.hidden || !can() || !W.bpVoiceLog || (typeof bpFeat === 'function' && !bpFeat('learn'))) return; try{ var id = W.__lastSavedOrderId; if(first){ first = false; last = id; sync(); return; } if(!id || id === last) return; var x = bpVoiceLog.load().filter(function(z){ return String(z.order_id) === String(id) && z.final_order_saved; }).pop(); if(!x){ if(Date.now() - (W.__ipT || (W.__ipT = Date.now())) > 20000){ last = id; W.__ipT = 0; } return; } last = id; W.__ipT = 0; setTimeout(function(){ try{ learn(x); }catch(e){ console.warn('[impara]', e); } }, 1500); }catch(e){} }, 3000);
 W.bpImpara = {open: open, pending: qs, _t: {parse: parse, guess: guess, wrong: wrong, miss: miss, learn: learn, state: function(){ return S; }}};
})();
