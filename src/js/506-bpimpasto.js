/* ===== b38.554 · العجينة ما تضيعش: «senza glutine» و«integrale» =====
   «una pizza maxi senza glutine, Margherita» (الاسم بعد العجينة) كانت بتطلع مارجريتا عادية، والنص ونص كان بينسى العجينة. دي حساسية: لازم توصل للمطبخ.
   bpImpText(t): الكلام قبل القارئ. طبقة 61: النص ونص + تنبيه لو العجينة اتقالت وما اتحطتش على حاجة. bpImpFix(d, tx): اللي راجع من الذكاء. */
(function(){
 'use strict';
 var W = window; if(W.bpImpText) return;
 var IM = '(?:impasto\\s+)?(?:senza\\s+glutin[ei]|gluten[\\s-]*free|integral[ei]|senza\\s+lattosio)', NM = '(?:un[ao]?|due|tre|quattro|cinque|sei|\\d+)', C = null, CT = 0;
 var NQ = {un: 1, una: 1, uno: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6};
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function has(t){ return /glutin|gluten|integral|senza\s+lattosio/i.test(t); }
 function kind(s){ return /integral/i.test(s) ? 'Integrale' : /lattos/i.test(s) ? 'Mozzarella senza lattosio' : 'Senza glutine'; }
 function same(a, k){ return (/^mozz/i.test(k) ? /lattos/i : /^int/i.test(k) ? /integral/i : /glutin|gluten/i).test(String(a)); }
 function names(){ if(C && Date.now() - CT < 60000) return C; var m = []; try{ m = getActiveMenu() || []; }catch(e){} m = m.filter(function(p){ return /pizz|calzon/i.test(p.category || '') && !/^\s*men[uù]/i.test(p.name || ''); }).map(function(p){ return String(p.name).replace(/^pizza\s+(?!kebab)/i, ''); }).concat(['prosciutto e funghi', 'prosciutto funghi']).filter(function(n){ return n.length > 2; }).sort(function(a, b){ return b.length - a.length; }); if(m.length < 3) return null; CT = Date.now(); return C = m.map(function(n){ return n.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').split(/\s+/).map(function(w){ return w.length > 3 && /[aeio]$/.test(w) ? w.slice(0, -1) + '[aeio]' : w; }).join('\\s+'); }).join('|'); }
 function text(t){
  t = String(t == null ? '' : t); if(!has(t)) return t; var A = names(); if(!A) return t;
  try{
   /* «due pizze senza glutine, una Diavola e una Funghi» = الاتنين */
   t = t.replace(new RegExp('(?<![a-zà-ù])(' + NM + ')\\s+pizze\\s+(' + IM + ')[\\s.,:;]+((?:(?:e\\s+)?' + NM + '\\s+(?:' + A + ')[\\s.,;]*){2,})', 'gi'), function(m, n, im, l){ var tot = 0, rx = new RegExp('(' + NM + ')\\s+(' + A + ')(?![a-zà-ù])', 'gi'), k; while((k = rx.exec(l))) tot += NQ[k[1].toLowerCase()] || +k[1] || 0; return tot === (NQ[n.toLowerCase()] || +n) ? l.replace(rx, function(z){ return z + ' ' + im; }) : m; });
   /* «una pizza maxi senza glutine. Margherita» = «una pizza maxi Margherita senza glutine» */
   return t.replace(new RegExp('((?:(?<![a-zà-ù])(?:pizz[ae]|' + NM + ')\\s+|^\\s*|[.;]\\s*)(?:(?:pizz[ae]|maxi|baby)\\s+)*)(' + IM + ')(?:[\\s.,:;]+(?:(?:una|la|alla|con|gusto|cio[eè]|tipo|pizza)\\s+)*)(' + A + ')(?![a-zà-ù])', 'gi'), function(m, pre, im, n){ return pre + n + ' ' + im; });
  }catch(e){ return t; }
 }
 W.bpImpText = text;
 /* النص ونص: العجينة على البيتزا كلها، بتتشال من الكلام وتتحط على النصين */
 function halves(t){
  var out = [], rx = /met[aà](?![a-zà-ù])/gi, m, segs = [], end = -1;
  while((m = rx.exec(t))){ if(m.index < end) continue; var r = t.slice(m.index), s = new RegExp('[.;](?=\\s|$)|(?:[,\\s]+(?:e|poi|più)?\\s*)(?=' + NM + '\\s+(?!met))', 'gi'), c, e = r.length; while((c = s.exec(r))){ if((r.slice(0, c.index).match(/met[aà](?![a-zà-ù])/gi) || []).length >= 2){ e = c.index; break; } if(!c[0].length) s.lastIndex++; } end = m.index + e; var b = new RegExp('(' + IM + ')[\\s.,]*$', 'i').exec(t.slice(0, m.index)); segs.push([b ? b.index : m.index, end]); }
  for(var i = segs.length - 1; i >= 0; i--){ var g = segs[i], x = t.slice(g[0], g[1]), k = [], y = x.replace(new RegExp(IM, 'gi'), function(z){ var q = kind(z); if(k.indexOf(q) < 0) k.push(q); return ' '; }); out.unshift(k); if(k.length) t = t.slice(0, g[0]) + y + t.slice(g[1]); }
  return {t: t, k: out};
 }
 function put(l, k){ if(!l.some(function(a){ return same(a, k); })) l.push(k); }
 function lost(t, its){ return ['Senza glutine', 'Integrale'].filter(function(k){ return same(t, k) && !its.some(function(i){ return (i.add || []).some(function(a){ return same(a, k); }) || (i.parts || []).some(function(p){ return (p.add || []).some(function(a){ return same(a, k); }); }) || same(i.p && i.p.name || '', k) || (i.rem || []).some(function(a){ return same(a, k); }); }); }); }
 if(typeof bpAddArParseLayer === 'function') bpAddArParseLayer(61, function(t, next){
  t = String(t == null ? '' : t); if(!has(t)) return next(t);
  var x = text(t), h = /met[aà](?![a-zà-ù])/i.test(x) ? halves(x) : {t: x, k: []}, r = next(h.t), n = 0;
  if(Array.isArray(r)){ r.forEach(function(i){ if(!i || !i.half) return; var k = h.k[n++] || []; k.forEach(function(q){ (i.parts || []).forEach(function(p){ p.add = p.add || []; put(p.add, q); }); }); }); r.lostDough = lost(x, r); }
  return r;
 });
 /* بعد القراية: اتقالت وما راحتش لحد = تنبيه واضح */
 var sT = 0; W.bpImpWarn = function(t){ if(!has(t)) return; try{ var r = arParseOrder(t), l = r && r.lostDough || []; if(l.length && Date.now() - sT > 3000){ sT = Date.now(); setTimeout(function(){ var m = '⚠️ ' + l.join(' + ').toUpperCase() + ': ' + L('su quale pizza?', 'على أنهي بيتزا؟'); try{ ssToast(m, true); }catch(e){ bpFlash(m, true); } try{ navigator.vibrate && navigator.vibrate([80, 60, 80]); }catch(e){} }, 900); } }catch(e){} };

 /* ---------- اللي راجع من الذكاء ---------- */
 W.bpImpFix = function(d, tx){
  try{
   if(!d || !Array.isArray(d.items)) return d; var I = d.items.filter(function(i){ return i && i.name; }), t = String(tx || '');
   I.forEach(function(i){ ['size', 'note'].forEach(function(f){ var v = String(i[f] || ''); if(!v) return; if(f === 'size' && v.length > 12 || has(v)){ if(v.length < 40) (v.match(new RegExp(IM, 'gi')) || []).forEach(function(z){ add(i, kind(z)); }); if(f === 'size') i.size = /maxi/i.test(v) ? 'Maxi' : /baby/i.test(v) ? 'Baby' : 'Normale'; else i.note = v.replace(new RegExp(IM, 'gi'), '').replace(/^[\s,;.]+|[\s,;.]+$/g, ''); } });
    i.removed = (i.removed || []).filter(function(a){ if(!/^(?:il\s+)?glutine$/i.test(String(a).trim())) return true; add(i, 'Senza glutine'); return false; }); });
   I.forEach(function(i){ ['Senza glutine', 'Integrale'].forEach(function(k){ if(i.gusti && any(i, k)) add(i, k); }); }); /* العجينة واحدة للبيتزا كلها */
   if(!has(t)) return d; var x = text(t), A = names(); if(!A) return d;
   ['Senza glutine', 'Integrale'].forEach(function(k){ if(!same(x, k) || I.some(function(i){ return any(i, k); })) return;
    var rx = new RegExp('(' + A + ')((?:\\s+(?:maxi|baby|normale))?)\\s+(' + IM + ')', 'gi'), m, hit = 0; while((m = rx.exec(x))){ if(!same(m[3], k)) continue; var n = key(m[1]), c = I.filter(function(i){ return !i.gusti && key(i.name) === n; }); if(/^prosciutto.*funghi/i.test(m[1]) && !c.length) c = I.filter(function(i){ return /^(?:pizza )?(?:regina|prosciutto)/i.test(i.name); }); if(c.length){ var mx = c.filter(function(i){ return /maxi/i.test(i.size || ''); })[0]; add(/maxi/i.test(m[2] || x.slice(Math.max(0, m.index - 14), m.index)) && mx || c[c.length - 1], k); hit = 1; } }
    if(!hit){ var pz = I.filter(function(i){ return i.gusti || new RegExp('^(?:pizza\\s+)?(?:' + A + ')$', 'i').test(String(i.name).trim()); }); if(pz.length === 1) add(pz[0], k); else { d.uncertain = (d.uncertain || []).concat(k.toUpperCase() + ': ' + L('su quale pizza?', 'على أنهي بيتزا؟')); } } });
  }catch(e){ console.warn('[impasto]', e); } return d;
 };
 function key(n){ return String(n || '').toLowerCase().replace(/^pizza\s+(?!kebab)/, '').replace(/\s+/g, ' ').trim().split(' ').map(function(w){ return w.length > 3 ? w.replace(/[aeio]$/, '') : w; }).join(' '); }
 function any(i, k){ return (i.added || []).some(function(a){ return same(a, k); }) || same(i.note || '', k) || same(i.name, k) || (i.gusti || []).some(function(g){ return (g.added || g.add || []).some(function(a){ return same(a, k); }); }); }
 function add(i, k){ if(i.gusti && i.gusti.length){ i.gusti.forEach(function(g){ var f = g.add ? 'add' : 'added'; g[f] = g[f] || []; put(g[f], k); }); return; } i.added = i.added || []; put(i.added, k); }
})();
