/* ===== b38.493 · المسودة بعد الذكاء: نص ونص + الملاحظات على صنفها =====
   الذكاء ساعات بيرجّع «metà patatine e metà würstel» على إنها «Wurstel e Patatine»، أو صنفين مقاسهم «Metà»، وبيحط «ben cotta, poco pomodoro» في ملاحظة الأوردر.
   هنا قواعد ثابتة (من غير ذكاء ومن غير تخمين): bpBozzaFix(draft) بترجّع مسودة مظبوطة. الملاحظات المعروفة = نفس قوايم «ملاحظات سريعة» بتاعتك (bpQuickGet).
   اللي مش مفهوم بيفضل مكانه في الملاحظات، ما بيتمسحش. 347 بينادي عليها قبل ما يبني الأوردر. */
(function(){
 'use strict';
 var W = window; if(W.bpBozzaFix) return;
 function N(s){ return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim(); }
 function K(s){ return N(s).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }
 /* جذر الكلمة: cotta/cotto/cotte = cott */
 function st(s){ return K(s).split(' ').map(function(w){ return w.length > 3 ? w.replace(/(?:hi|he|[aeio])$/, '') : w; }).join(' '); }
 function menu(){ try{ return getActiveMenu() || []; }catch(e){ return []; } }
 function isPz(p){ return !!p && /pizz/i.test(String(p.category || '')) && !/^\s*men[uù]\b/i.test(p.name); }
 function find(n, l){ try{ var m = gemMatchInfo(n, l || menu()); return m && m.prod && m.sure ? m.prod : null; }catch(e){ return null; } }
 function kind(p){ var t = K((p && p.category || '') + ' ' + (p && p.name || '')); return /piadin/.test(t) ? 'piadina' : /panin|kebab|vaschett|box|falafel/.test(t) && !isPz(p) ? 'kebab' : 'pizza'; }
 /* ---------- الملاحظات المعروفة ---------- */
 var MORE = ['Ben cotta', 'Poco cotta', 'Croccante', 'Ben condita', 'Tagliata', 'Non tagliata', 'Tagliata a metà', 'A quadretti', 'Poco sale', 'Meno sale', 'Bianca', 'Rossa', 'Fuori cottura', 'Solo carne', 'Senza salse', 'Doppio piccante', 'Poco piccante', 'Salse a parte', 'Doppio impasto', 'Bordo sottile'];
 function vocab(k){ var o = {}; function add(x){ x = String(x || '').replace(/^[^\p{L}\d]+/u, '').trim(); var s = st(x); if(s && !o[s]) o[s] = x; } [k, 'pizza', 'kebab', 'piadina', 'altro'].forEach(function(q){ try{ (bpQuickGet(q) || []).forEach(function(x){ add(x[0]); }); }catch(e){} }); MORE.forEach(add); return o; }
 var ING = null, IT = 0; function ings(){ if(!ING || Date.now() - IT > 6e4){ ING = {}; IT = Date.now(); try{ getAllKnownIngredients().forEach(function(x){ ING[st(x)] = String(x); }); }catch(e){} } return ING; }
 function cap(s){ s = String(s).trim(); return s.charAt(0).toUpperCase() + s.slice(1); }
 /* كلمة أو جملة قصيرة ← إضافة / شيل / مش معروفة */
 function one(t, k, V){
  t = String(t).replace(/^[\s\-–•*:.,]+|[\s\-–:.,!]+$/g, ''); var r = K(t).replace(/^(?:(?:ma|e|ed|con|la|il|le|lo|i|gli|una|un|solo|soltanto|anche|poi|pizza|pizze|la vuole|lo vuole|vuole|fatta|fatto|fate|bella|bello|belle|belli|al solito|un po|un po di|per favore|grazie)\s+)+/, '').replace(/\s+(?:per favore|grazie|al solito|come al solito|(?:nelle|sulle|le|tutte le|su tutte le) pizze|tutte|entrambe)$/, '').trim();
  if(!r || /^(?:ok|va bene|completa|completo|normale|al solito|grazie|per favore)$/.test(r)) return {ok: 1};
  if(/^(?:tagliare|tagliate|da tagliare)(?: le pizze| la pizza)?$/.test(r)) return {add: V[st('Tagliata')] || 'Tagliata'};
  if(/^(?:non mischiat[aeio]|non mescolat[aeio]|separat[aeio]|ben separat[aeio]|non mischiare)$/.test(r)) return {split: 1};
  if(/^(?:impasto )?integrale$/.test(r)) return {add: 'Integrale'}; if(/^(?:impasto )?(?:senza glutine|gluten free)$/.test(r)) return {add: 'Senza glutine'};
  var s = st(r), I = ings(); if(V[s]) return {add: V[s]};
  if(/^bianca$/.test(r)) return {add: 'Bianca'};
  var m = /^(?:senza|no|niente)\s+(.+)$/.exec(r); if(m){ var x = m[1].replace(/^(?:la|il|le|lo|i|gli)\s+/, ''); if(I[st(x)] || /^(?:salse|salsa|piccante|cipolla|lattosio|origano)$/.test(x)) return {rem: I[st(x)] || cap(x)}; return null; }
  m = /^(poc|doppi|tant|men|extra|abbondant)[aeiohi]*\s+(.+)$/.exec(r); if(m && (I[st(m[2])] || /^(?:salse?|salsa bianca|salsa piccante|piccante|carne|insalata|sale|pomodoro|mozzarella)$/.test(m[2]))) return {add: cap(r)};
  m = /^(?:piu|aggiunta|aggiungi)\s+(.+)$/.exec(r); if(m && I[st(m[1])]) return {add: I[st(m[1])]};
  return null;
 }
 /* نص فيه أكتر من ملاحظة ← الجملة كلها الأول، وبعدين بالفاصلة، وبعدين «e / con» */
 function many(t, k, V){
  var O = {add: [], rem: [], rest: [], split: 0};
  function take(z){ if(!z) return false; if(z.add) O.add.push(z.add); if(z.rem) O.rem.push(z.rem); if(z.split) O.split = 1; return true; }
  String(t || '').replace(/[()\[\]]/g, ',').replace(/((?:impasto\s+)?(?:senza\s+glutine|integrale))/gi, ',$1,').split(/\s*[,;\/|·]\s*/).forEach(function(p){
   if(!p.trim() || take(one(p, k, V))) return; var a = p.split(/\s+(?:e|ed|con|ma)\s+/i), z = a.map(function(x){ return one(x, k, V); });
   if(a.length > 1 && z.every(Boolean)) z.forEach(take); else if(a.length > 1 && z.some(Boolean)){ z.forEach(function(q, i){ if(!take(q)) O.rest.push(a[i].trim()); }); } else O.rest.push(p.trim());
  }); O.rest = O.rest.filter(function(x){ return !/^(?:con|e|ed|la|il|una?|di|ma)?$/i.test(x.trim()); }); return O;
 }
 /* ---------- نص ونص ---------- */
 function side(t){
  var r = K(t).replace(/^(?:(?:con|la|le|il|i|lo|gli|pizza|una|un|alla|al|ai|coi|col|solo|e|ed|di)\s+)+/, '').replace(/\s+(?:fritte|fritta|fritti)$/, '').trim(); if(!r || r.length < 3) return null;
  var pz = menu().filter(isPz); if(/^patat(?:in[ae]|[ae]|os[ao])$/.test(r)) return pz.filter(function(p){ return /^(?:pizza )?patatos/.test(K(p.name)); })[0] || null;
  if(/^(?:wurstel|wuster|wusterl|wustel|vurstel)$/.test(r)) r = 'wurstel'; if(r === 'kebab') r = 'pizza kebab';
  var e = pz.filter(function(p){ return st(p.name) === st(r) || st(String(p.name).replace(/^pizza\s+/i, '')) === st(r); })[0]; return e || (r.split(' ').length < 4 ? find(r, pz) : null);
 }
 function pairs(txt){
  var t = N(txt).replace(/\bmeta'(?=\s)/g, 'meta').replace(/\bmezz[ao]\b/g, 'meta'), out = [], m, X = "([a-z' ]{3,30}?)";
  function add(a, b, e){ var A = side(a), B = side(b); if(A && B && A.id !== B.id) out.push([A, B, t.slice(e)]); }
  var r1 = new RegExp('meta\\s*(?:e|\\/|,)?\\s*meta\\s*[,:]?\\s+' + X + '\\s*(?:,|\\/|\\be\\b|\\bed\\b)\\s*' + X + '(?=\\s*(?:[.,;!?]|$|\\bma\\b|\\bnon\\b|\\bper\\b|\\bsenza\\b|\\bok\\b))', 'g'), r2 = new RegExp('meta\\s+' + X + '\\s*[,\\/]?\\s*(?:e\\s+|ed\\s+)?(?:l\'altra\\s+)?(?:meta)\\s+' + X + '(?=\\s*(?:[.,;!?]|$|\\bma\\b|\\bnon\\b|\\bper\\b|\\bsenza\\b|\\bok\\b|\\bpoi\\b))', 'g');
  while((m = r1.exec(t))) add(m[1], m[2], r1.lastIndex); while((m = r2.exec(t))){ add(m[1], m[2], r2.lastIndex); r2.lastIndex = m.index + 5; } return out;
 }
 var HALF = /^\s*(?:met[aà]|mezz[ao]|1\/2|½)(?![a-z])/i;
 function gName(ps){ return 'Pizza metà metà: ' + ps.map(function(x){ return '½ ' + x.p.name; }).join(' / '); }
 function part(p, it){ return {p: p, rem: (it && it.removed || []).slice(), add: (it && it.added || []).slice(), pendRem: [], exact: true}; }
 function gItem(a, b, q, size, note){ var g = [a, b]; return {name: gName(g), qty: q || 1, size: size || 'Normale', added: [], removed: [], note: note || '', gusti: g}; }
 function halves(items, txt, sure){
  var hit = 0; pairs(txt).forEach(function(P){
   var A = P[0], B = P[1], has = items.some(function(i){ return i.gusti && i.gusti.length === 2 && [A.id, B.id].every(function(id){ return i.gusti.some(function(g){ return g.p.id === id; }); }); }); if(has) return;
   var F = items.map(function(i){ return i.gusti ? null : find(i.name); }), ia = F.findIndex(function(p){ return p && p.id === A.id; }), ib = F.findIndex(function(p){ return p && p.id === B.id; }), wa = st(A.name).replace(/^pizz /, ''), wb = st(B.name).replace(/^pizz /, ''); if(/^patatos/.test(wa)) wa = 'patatin'; if(/^patatos/.test(wb)) wb = 'patatin';
   if(ia >= 0 && ib >= 0){ var x = items[ia], y = items[ib]; items[ia] = gItem(part(A, x), part(B, y), Math.min(x.qty, y.qty), x.size, [x.note, y.note].filter(Boolean).join(', ')); if(y.qty > x.qty){ y.qty -= x.qty; } else items.splice(ib, 1); hit = 1; return; }
   /* «Wurstel e Patatine» = صنف واحد فيه الاتنين */
   var im = F.findIndex(function(p){ var s = p && st(p.name); return p && isPz(p) && s.indexOf(wa) >= 0 && s.indexOf(wb) >= 0; }); if(im >= 0){ var z = items[im]; items[im] = gItem(part(A), part(B), z.qty, z.size, z.note); if((z.added || []).length || (z.removed || []).length){ items[im].gusti.forEach(function(g){ g.add = (z.added || []).slice(); g.rem = (z.removed || []).slice(); }); } hit = 1; return; }
   var i1 = ia >= 0 ? ia : ib; if(i1 >= 0 && items[i1].qty === 1){ var o = items[i1]; items[i1] = gItem(part(A, ia >= 0 ? o : null), part(B, ib >= 0 ? o : null), 1, o.size, o.note); hit = sure ? 1 : 2; return; }
   if(sure){ items.push(gItem(part(A), part(B), 1, 'Normale', '')); hit = 1; } else hit = hit || 2;
  }); return hit;
 }
 function fix(d){
  if(!d || !Array.isArray(d.items)) return d;
  var O = Object.assign({}, d), chk = 0, items = [], V = vocab('pizza');
  d.items.forEach(function(x){
   if(!x || !String(x.name || '').trim()) return; var it = Object.assign({}, x, {qty: Math.min(Math.max(parseInt(x.qty, 10) || 1, 1), 50), added: (x.added || []).slice(), removed: (x.removed || []).slice(), note: String(x.note || '').trim()});
   /* السيرفر الجديد بيبعت gusti جاهزة */
   if(Array.isArray(x.gusti) && x.gusti.length > 1){ var ps = x.gusti.slice(0, 4).map(function(g){ var p = side(g.name || g.nome) || find(g.name || g.nome, menu().filter(isPz)); return p && {p: p, rem: (g.removed || []).slice(), add: (g.added || []).slice(), pendRem: [], exact: true}; }); if(ps.every(Boolean)){ it.gusti = ps; it.name = ps.length === 2 ? gName(ps) : 'Pizza ' + ps.length + ' gusti: ' + ps.map(function(g){ return g.p.name; }).join(' / '); } else { chk = 1; delete it.gusti; } } else delete it.gusti;
   var L = items[items.length - 1]; /* صنفين ورا بعض مقاسهم «Metà» */
   if(!it.gusti && HALF.test(it.size || '')){ var P = side(it.name); if(L && L.__h && P && L.__h.id !== P.id){ items[items.length - 1] = gItem(part(L.__h, L), part(P, it), 1, 'Normale', [L.note, it.note].filter(Boolean).join(', ')); return; } if(P){ it.__h = P; } it.size = 'Normale'; }
   if(!it.gusti){ var pn = pairs(it.name); if(pn[0]){ it = gItem(part(pn[0][0]), part(pn[0][1]), it.qty, it.size, it.note); } }
   if(/^\s*(?:bianca|rossa)\s*$/i.test(it.size || '')){ it.note = [it.size, it.note].filter(Boolean).join(', '); it.size = 'Normale'; }
   items.push(it);
  });
  items.forEach(function(i){ if(i.__h){ chk = 1; delete i.__h; } });
  var nt = String(d.notes || '').trim(), h1 = halves(items, nt + ' . ' + items.map(function(i){ return i.gusti ? '' : i.note; }).join(' . '), true), h2 = h1 ? 0 : halves(items, d.transcript, false); if(h2 === 2) chk = 1;
  /* ملاحظات الصنف نفسه */
  function put(it, z){
   z.add.forEach(function(a){ var s = st(a); if(it.gusti){ if(!(it.nt || []).some(function(n){ return st(n) === s; })) (it.nt = it.nt || []).push(a); } else if(!it.added.some(function(q){ return st(q) === s; })) it.added.push(a); });
   z.rem.forEach(function(a){ var s = st(a); if(it.gusti) it.gusti.forEach(function(g){ if(!g.rem.some(function(q){ return st(q) === s; })) g.rem.push(a); }); else if(!it.removed.some(function(q){ return st(q) === s; })) it.removed.push(a); });
   if(z.split && it.gusti) (it.nt = it.nt || []).push('Metà separate');
  }
  items.forEach(function(it){
   it.added = it.added.filter(function(a){ return !/^\s*complet[oaie]\s*$/i.test(a); }).map(function(a){ a = String(a).replace(/^\s*(?:caccia|ciaccia|caccio|con l[ao]|con il|con|più|piu)\s+/i, ''); return V[st(a)] || a; }); if(!it.note) return; if(it.gusti && pairs(it.note).length) it.note = it.note.replace(/[^,;]*met[aà][^,;]*/i, '').trim();
   var z = many(it.note, kind(find(it.name)), V); put(it, z); it.note = z.rest.join(', ');
  });
  /* ملاحظة الأوردر: جملة فيها اسم صنف = بتروح للصنف؛ «ben cotte» لوحدها = لكل البيتزا */
  var keep = []; nt.split(/\s*(?:[.;\n]|\s·\s)\s*/).filter(function(x){ return x.trim(); }).forEach(function(s){
   var ss = N(s), P = pairs(s)[0], tg = null, rest = '';
   if(P){ tg = items.filter(function(i){ return i.gusti && i.gusti.some(function(g){ return g.p.id === P[0].id; }) && i.gusti.some(function(g){ return g.p.id === P[1].id; }); })[0]; rest = P[2]; }
   if(!tg){ var best = 0; items.forEach(function(i){ if(i.gusti) return; var p = find(i.name), n = N(p ? p.name : i.name), a = ss.indexOf(n), q = n; if(a < 0){ q = n.replace(/^(?:(?:pizza|menu)\s+)+/, ''); if(q.length > 3) a = ss.indexOf(q); } if(a >= 0 && q.length > best){ best = q.length; tg = i; rest = s.slice(0, a).replace(/^\s*(?:(?:la|il|le|una|un|per|pizza|pizzas|\d+)\s*[:]?\s*)+$/i, '') + ' ' + s.slice(a + q.length); } }); }
   if(tg){ var z = many(rest.replace(/^\s*[:\-–]\s*/, ''), kind(find(tg.name)), V); if(z.add.length || z.rem.length || z.split || !z.rest.length){ var nm0 = tg.name, sm = items.filter(function(i){ return i.name === nm0; }), dn = sm.filter(function(i){ return !i.gusti && z.add.every(function(a){ return i.added.some(function(b){ return st(b) === st(a); }); }) && z.rem.every(function(a){ return i.removed.some(function(b){ return st(b) === st(a); }); }); })[0]; if(dn) tg = dn; else if(sm.length > 1) chk = 1; put(tg, z); if(z.rest.length) tg.note = [tg.note].concat(z.rest).filter(Boolean).join(', '); return; } keep.push(s.trim()); return; }
   var g = many(s, 'pizza', V), T = items.filter(function(i){ return i.gusti || isPz(find(i.name)); }); if(!g.rest.length && (g.add.length || g.rem.length) && T.length){ T.forEach(function(i){ put(i, g); }); return; }
   keep.push(s.trim());
  });
  items.forEach(function(i){ if(i.nt){ i.note = i.nt.filter(function(x, k, a){ return a.indexOf(x) === k; }).concat(i.note || []).filter(Boolean).join(', '); delete i.nt; } });
  items.forEach(function(i){ if(i.gusti) return; var p = find(i.name), f = p && W.bpRecipeFit && bpRecipeFit(p, /maxi/i.test(i.size || '') ? 'Maxi' : 'Normale', i.removed, i.added); if(f){ i.name = f.p.name; i.removed = f.rem; i.added = f.add; } }); /* Prosciutto + funghi + brie = Regina + brie */
  O.items = items; O.notes = keep.join('. '); O.__chk = chk; return O;
 }
 W.bpBozzaFix = function(d){ try{ return fix(d); }catch(e){ console.warn('[bozza-fix]', e); return d; } };
 /* النص ونص ← السلة بنفس سطر وسعر زرار «Metà» */
 W.bpBozzaHalf = function(x){ var P = x.gusti.slice(); P.size = x.size; if(x.note) P.extraNote = x.note; if(!W.bpSplitAdd(P, x.qty, x.size)) W.bpSplitFallback(P, x.qty, x.size); try{ renderCart(); }catch(e){} };
 W.bpBozzaVocab = function(){ var v = vocab('pizza'); return Object.keys(v).map(function(k){ return v[k]; }); };
})();

/* b38.547 · «piccante a parte» في وضع الزبون والمكالمات: الذكاء كان بيسمعها ويسيبها. بتتحط على الصنف اللي اتقالت بعده، ومن غير ما تتشال الصوص */
(function(){
 'use strict'; if(window.bpAParte) return;
 var RX = /(salsa\s+(?:bianca|piccante|yogurt)|olio\s+piccante|maionese|ketchup|piccante|bianca|salse|salsa)\s+a\s*parte/i, FD = /kebab|kebap|panin|piadin|falafel|burger|hot ?dog|vaschett|carne|pizz|menu/i;
 function lab(m){ m = m.toLowerCase().replace(/\s+/g, ' '); if(m === 'piccante' || m === 'bianca') m = 'salsa ' + m; return m.charAt(0).toUpperCase() + m.slice(1) + ' a parte'; }
 function has(i, l){ return (i.added || []).some(function(a){ return String(a).toLowerCase() === l.toLowerCase(); }); }
 function put(i, l){ var k = /piccante/i.test(l) ? /piccante/i : /bianca/i.test(l) ? /bianca/i : null, o = function(a){ return !(k && k.test(a) && !/salame|olio/i.test(a)) && !(/^Salse /.test(l) && /^sals/i.test(a)); }; i.removed = (i.removed || []).filter(o); i.added = (i.added || []).filter(function(a){ return / a parte$/i.test(a) || o(a); }); if(!has(i, l)) i.added.push(l); }
 window.bpAParte = function(d, tx){
  try{
   var its = (d && d.items || []).filter(function(i){ return i && i.name; }), t = String(tx || '').toLowerCase(), g = new RegExp(RX.source, 'gi'), m, hit = 0;
   its.forEach(function(i){ ['added', 'removed'].forEach(function(f){ (i[f] || []).slice().forEach(function(a){ var q = RX.exec(String(a)); if(q){ i[f] = i[f].filter(function(z){ return z !== a; }); put(i, lab(q[1])); hit = 1; } }); }); var n = RX.exec(String(i.note || '')); if(n){ i.note = i.note.replace(RX, '').replace(/^[\s,;]+|[\s,;]+$/g, ''); put(i, lab(n[1])); hit = 1; } });
   while((m = g.exec(t))){ var l = lab(m[1]), c = its.filter(function(i){ return FD.test(i.name); }), b = null, bp = -1; if(its.some(function(i){ return has(i, l); })) continue; if(c.length === 1) b = c[0]; else c.forEach(function(i){ var w = String(i.name).toLowerCase().replace(/^menu\s+(pizza\s+)?/, '').split(/\s+/)[0], x = w.length > 2 ? t.lastIndexOf(w, m.index) : -1; if(x > bp){ bp = x; b = i; } else if(x === bp) b = null; }); if(b){ put(b, l); hit = 1; } }
   if(hit && Array.isArray(d.uncertain)) d.uncertain = d.uncertain.filter(function(u){ return !/a\s*parte/i.test(u); });
  }catch(e){ console.warn('[aparte]', e); } return d;
 };
})();

/* b38.548 · «Margherita bianca» / «bianca Margherita» = مارجريتا من غير بومودورو، مش بيتزا «Bianca» بتاعة المنيو. «una bianca» لوحدها بتفضل Bianca.
   bpBiancaText للميكروفون (بيعدّل الجملة)، وbpBiancaFix للي راجع من الذكاء (وضع الزبون والمكالمات). */
(function(){
 'use strict'; if(window.bpBiancaFix) return;
 var C = null, CT = 0, NQ = {un: 1, una: 1, uno: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6}, SZ = '(?:\\s+(?:maxi|baby|normal[ei]|grand[ei]|piccol[ae]))?';
 function lo(s){ return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim(); }
 function red(p){ return /(?:^|,)\s*pomodoro\s*(?:,|$)/i.test(String(p.description || '')); }
 function T(){
  if(C && Date.now() - CT < 60000) return C; var m = []; try{ m = getActiveMenu() || []; }catch(e){}
  m = m.filter(function(p){ return /pizz/i.test(p.category || '') && !/^\s*(?:men[uù]|bianca|focaccia)/i.test(p.name || '') && String(p.name || '').length > 3; }).sort(function(a, b){ return b.name.length - a.name.length; }); if(!m.length) return null;
  var by = {}, al = m.map(function(p){ var k = lo(p.name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').split(' ').map(function(w){ return w.length > 3 && /[aeio]$/.test(w) ? w.slice(0, -1) + '[aeio]' : w; }).join('\\s+'); by[key(p.name)] = p; return k; }).join('|');
  CT = Date.now(); return C = {by: by, a: new RegExp('(?<![a-zà-ù])(?:pizza\\s+)?(' + al + ')(' + SZ + ')\\s+(?:in\\s+)?bianc(?:a|he|o)(?![a-zà-ù])', 'gi'), b: new RegExp('(?<!salsa\\s)(?<![a-zà-ù])bianc(?:a|he)\\s+(' + al + ')(' + SZ + ')(?![a-zà-ù])', 'gi'), c: new RegExp('(?<![a-zà-ù])(' + al + ')(' + SZ + ')\\s+senza\\s+(?:la\\s+)?salsa(?=\\s*(?:$|[,.;]|(?:e|una|un|due|tre|con|senza)\\s))', 'gi')};
 }
 function key(n){ return lo(n).split(' ').map(function(w){ return w.length > 3 ? w.replace(/[aeio]$/, '') : w; }).join(' '); }
 window.bpBiancaText = function(t){ if(!/bianc|senza\s+(?:la\s+)?salsa/i.test(t)) return t; try{ var x = T(); if(!x) return t; var f = function(_, n, s){ var p = x.by[key(n)]; return n + (s || '') + (p && red(p) ? ' senza pomodoro' : ''); }; return t.replace(x.a, f).replace(x.b, f).replace(x.c, function(m, n, s){ var p = x.by[key(n)]; return p && red(p) && !/kebab/i.test(n) ? n + (s || '') + ' senza pomodoro' : m; }); }catch(e){ return t; } };
 window.bpBiancaFix = function(d, tx){
  try{
   if(!d || !Array.isArray(d.items) || !d.items.length) return d; var x = T(), I = d.items; if(!x) return d;
   var pz = function(i){ return i && !i.gusti && x.by[key(String(i.name || '').replace(/^pizza\s+(?!kebab)/i, ''))] || null; }, isB = function(i){ return /^\s*(?:pizza\s+)?bianca\s*$/i.test(i && i.name || ''); }, noP = function(i){ return (i.removed || []).some(function(r){ return /^pomodoro$/i.test(String(r).trim()); }); };
   function mark(i, p){ i.name = p.name; i.added = (i.added || []).filter(function(a){ return !/^\s*(?:in\s+)?bianc[ao]\s*$/i.test(a); }); if(/bianc/i.test(i.note || '') && !/salsa/i.test(i.note)) i.note = ''; if(red(p) && !noP(i)) i.removed = (i.removed || []).concat('Pomodoro'); }
   function part(i, q){ if((i.qty || 1) <= q) return i; var c = JSON.parse(JSON.stringify(i)); c.qty = q; i.qty -= q; I.splice(I.indexOf(i) + 1, 0, c); return c; }
   /* الاسم أو الملاحظة نفسها بتقول «bianca» */
   I.forEach(function(i){ if(i.gusti) return; var p = pz(i); if(p && ((i.added || []).some(function(a){ return /^\s*(?:in\s+)?bianc[ao]\s*$/i.test(a); }) || /^\s*(?:(?:la|in|fatta)\s+)?bianc[ao]\s*$/i.test(i.note || ''))) return mark(i, p); [i.name, i.note].some(function(n){ n = lo(n); if(!/bianc/.test(n) || (n === lo(i.note) && !isB(i) && !p)) return false; x.a.lastIndex = x.b.lastIndex = 0; var m = x.a.exec(n) || x.b.exec(n), q = m && x.by[key(m[1])]; if(q && (!p || p === q)){ mark(i, q); return true; } return false; }); });
   var t = lo(tx), all = (t.match(/(?<!salsa )(?<![a-zà-ù])bianc(?:a|he)(?![a-zà-ù])/g) || []).length, hit = 0, seen = {};
   [x.a, x.b].forEach(function(re, k){ var m, src = k ? t.replace(x.a, ' ') : t; re.lastIndex = 0; while((m = re.exec(src))){
    hit++; var p = x.by[key(m[1])]; if(!p || seen[p.id]) continue; seen[p.id] = 1; if(I.some(function(i){ return pz(i) === p && noP(i); })) continue;
    var w = /(\d+|[a-z]+)\s*$/.exec(src.slice(0, m.index)), q = w ? parseInt(w[1], 10) || NQ[w[1]] || 1 : 1, c = I.filter(function(i){ return pz(i) === p; }), b = I.filter(isB)[0];
    if(c.length) mark(part(c[c.length - 1], q), p); else if(b) mark(part(b, q), p); } });
   if(hit && all <= hit) d.items = I = I.filter(function(i){ return !isB(i); });
  }catch(e){ console.warn('[bianca]', e); } return d;
 };
})();
