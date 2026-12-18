/* b38.297 · «مرحلة الضبط» بعد رد Gemini: البرنامج نفسه بيعيد تصنيف الرد قبل المراجعة (مش الاعتماد على الـ prompt بس).
   القواعد (كلها حتمية، بتشتغل على parsed.items قبل applyExtractedOrderObject):
   1) «Pizza X integrale / senza glutine» في الاسم → الاسم الأساسي + عجينة.
   2) أي عنصر في القوائم بصيغة «Con X» → إضافة، «Senza X» → حذف، و«Integrale / Senza glutine» → عجينة.
   3) صف لوحده اسمه «Integrale / Senza glutine» → بيتدمج في البيتزا اللي قبله.
   4) نفس المكوّن في الإضافة والحذف = تضارب → بنشيل الحذف ونعلّم الصف «للمراجعة».
   5) تنضيف: +/-، مسافات، تكرار. عجينة واحدة بس للبيتزا (سنسا جلوتينا أقوى). */
(function(){
 var RX_INT = /^(?:impasto\s+)?integrale$/i, RX_SG = /^(?:senza\s+glutin\w*|gluten[\s-]*free|celiac\w*)$/i;
 function clean(x){ return String(x == null ? '' : x).replace(/\s+/g, ' ').trim(); }
 function norm(x){ return clean(x).toLowerCase(); }
 function doughOf(x){ var t = clean(x).replace(/^[+\-–]\s*/, ''); if(RX_SG.test(t)) return 'Senza glutine'; if(RX_INT.test(t)) return 'Integrale'; return ''; }

 /* 6) مطابقة مع وصفة المنتج الأساسية: «Con X» لمكوّن موجود أصلاً = مفيش تغيير، و«Senza X» لمكوّن مش في الوصفة = مفيش تغيير (بيلغي التكرار والتناقض لما المنصة بتسرد كل المكوّنات) */
 var SYN = {yogurt: 'bianca', yoghurt: 'bianca', bianca: 'bianca', insalate: 'insalata', lattuga: 'insalata', pomodori: 'pomodoro', cipolle: 'cipolla', piccanti: 'piccante', peperoncino: 'piccante'};
 function canon(x){
  var t = norm(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\b(il|lo|la|le|gli|l|di|del|della|salsa|salse|fresco|fresca|fresche|freschi|extra)\b/g, ' ').replace(/\s+/g, ' ').trim();
  return t.split(' ').map(function(w){ return SYN[w] || w; }).join(' ');
 }
 function baseOf(it){
  try{
   var menu = typeof getActiveMenu === 'function' ? getActiveMenu() : null, mi = (menu && typeof gemMatchInfo === 'function') ? gemMatchInfo(it.name, menu) : null, pr = mi && mi.prod;
   if(!pr || !pr.description || typeof parseIngredients !== 'function') return null;
   var b = []; parseIngredients(pr.description).forEach(function(o){
    var n = norm(o);
    if(/^insalat[ae]$/.test(n)){ b.push({c: 'pomodoro', o: 'Pomodoro'}, {c: 'insalata', o: 'Insalata'}, {c: 'cipolla', o: 'Cipolla'}); } /* «insalate» = pomodoro + insalata + cipolla */
    else if(/^salse$/.test(n)){ b.push({c: 'bianca', o: 'Salsa bianca'}, {c: 'piccante', o: 'Salsa piccante'}); } /* «salse» = bianca + piccante */
    else { var c = canon(o); if(c) b.push({c: c, o: clean(o)}); }
   }); return b.length ? b : null;
  }catch(e){ return null; }
 }
 function inBase(base, x){ var c = canon(x), f = null; base.some(function(b){ if(b.c === c || (c.length > 3 && b.c.indexOf(c) >= 0) || (b.c.length > 3 && c.indexOf(b.c) >= 0)){ f = b; return true; } return false; }); return f; }
 function fixItem(it, log){
  if(!it || typeof it !== 'object') return;
  var add = (Array.isArray(it.added) ? it.added : []).map(clean).filter(Boolean), rem = (Array.isArray(it.removed) ? it.removed : []).map(clean).filter(Boolean), dough = '';
  /* 1) اسم فيه عجينة */
  var nm = clean(it.name);
  var m = nm.match(/\b(senza\s+glutin\w*|gluten[\s-]*free|integrale)\b/i);
  if(m){ dough = RX_SG.test(m[1]) ? 'Senza glutine' : 'Integrale'; it.name = clean(nm.replace(m[0], '').replace(/[()\-–,]+\s*$/, '')); log.push('dough←name'); }
  /* 2) توزيع القوائم */
  var A = [], R = [];
  function put(arr, v){ v = clean(v); if(v && !arr.some(function(y){ return norm(y) === norm(v); })) arr.push(v); }
  add.forEach(function(x){
   var d = doughOf(x); if(d){ dough = (dough === 'Senza glutine' || d === 'Senza glutine') ? 'Senza glutine' : d; return; }
   var t = x.replace(/^\+\s*/, '');
   var mw = t.match(/^senza\s+(.+)$/i); if(mw){ put(R, mw[1]); log.push('senza→rem'); return; }
   t = t.replace(/^(?:con|aggiungi|aggiunta|extra)\s+/i, ''); put(A, t);
  });
  rem.forEach(function(x){
   var d = doughOf(x); if(d){ dough = (dough === 'Senza glutine' || d === 'Senza glutine') ? 'Senza glutine' : d; return; }
   var t = x.replace(/^[\-–]\s*/, '').replace(/^(?:senza|no|togli)\s+/i, '');
   var mc = t.match(/^con\s+(.+)$/i); if(mc){ put(A, mc[1]); log.push('con→add'); return; }
   put(R, t);
  });
  /* 4) تضارب */
  var conflict = R.filter(function(r){ return A.some(function(a){ return canon(a) === canon(r); }); });
  if(conflict.length){ R = R.filter(function(r){ return conflict.indexOf(r) < 0; }); it.confidence = 'low'; it.__pwarn = '⚠️ تضارب في «' + conflict.join(', ') + '» (مكتوب Con و Senza معاً) · راجع الصف'; log.push('conflict'); }
  var base = baseOf(it);
  if(base){ A = A.filter(function(a){ if(doughOf(a)) return true; if(inBase(base, a)){ log.push('base-add'); return false; } return true; }); var R2 = []; R.forEach(function(r){ var f = inBase(base, r); if(f){ if(!R2.some(function(y){ return norm(y) === norm(f.o); })) R2.push(f.o); } else log.push('base-rem'); }); R = R2; }
  if(dough){ A = A.filter(function(a){ return !doughOf(a); }); A.unshift(dough); }
  it.added = A; it.removed = R; if(dough) it.dough = dough;
 }
 function fixParsed(parsed){
  try{
   if(!parsed || !Array.isArray(parsed.items)) return parsed;
   var log = [], out = [];
   parsed.items.forEach(function(it){
    var nm = clean(it && it.name), d = doughOf(nm);
    if(d && out.length && !it.gustiN){ var prev = out[out.length - 1]; prev.added = (prev.added || []).concat([d]); log.push('merge-row'); return; } /* 3) */
    out.push(it);
   });
   out.forEach(function(it){ fixItem(it, log); });
   parsed.items = out; parsed.__post = log;
   if(log.length){ try{ console.info('[bp] gem-post', log.join(',')); }catch(e){} }
  }catch(e){ try{ console.warn('[bp] gem-post', e); }catch(_e){} }
  return parsed;
 }
 window.bpGemPost = fixParsed;
 function wrap(){
  var f = window.applyExtractedOrderObject; if(typeof f !== 'function' || f.__bpPost) return false;
  var w = function(parsed){ return f.call(this, fixParsed(parsed)); }; w.__bpPost = 1; window.applyExtractedOrderObject = w; return true;
 }
 if(!wrap()){ var n = 0, t = setInterval(function(){ if(wrap() || ++n > 40) clearInterval(t); }, 500); }
})();
