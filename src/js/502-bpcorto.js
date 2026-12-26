/* ===== b38.549 · الكتابة المختصرة في خانة البحث بتاعة «جديد» =====
   «2 mar 1 dia maxi senza cip coca» = الأوردر كله بـEnter أو دوسة. القراية هنا، والشكل والإضافة في 406 (typed).
   أول حروف من أي كلمة في الاسم كفاية؛ الغلطات الصغيرة والكتابة على السمع (bizza, beberoni) مفهومة؛ لو فيه أكتر من صنف بيختار الأكتر مبيعًا وبيفتكر تصليحك (bp_sc_pref). */
(function(){
 'use strict';
 var W = window; if(W.bpCorto) return;
 function nz(s){ return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/[^a-z0-9.+\- ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
 function ph(w){ return w.replace(/ch|q/g, 'k').replace(/gh/g, 'g').replace(/c(?=[aou]|$|[^ieh])/g, 'k').replace(/h/g, '').replace(/p/g, 'b').replace(/v/g, 'f').replace(/[ey]/g, 'i').replace(/o/g, 'u').replace(/w/g, 'u').replace(/(.)\1+/g, '$1'); }
 function lev1(a, b, m){ if(Math.abs(a.length - b.length) > m) return 9; var p = [], i, j, c; for(j = 0; j <= b.length; j++) p[j] = j; for(i = 1; i <= a.length; i++){ c = [i]; for(j = 1; j <= b.length; j++) c[j] = Math.min(c[j - 1] + 1, p[j] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; }
 var STOP = {e: 1, ed: 1, di: 1, d: 1, al: 1, con: 1, la: 1, il: 1, le: 1, pz: 1, pezzi: 1}, DG = {uno: '1', due: '2', tre: '3', quattro: '4', cinque: '5', sei: '6'}, NUM = {un: 1, una: 1, uno: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10};
 var IX = null, IT = 0, IN = 0, PREF = null;
 function pref(){ if(!PREF) try{ PREF = JSON.parse(localStorage.getItem('bp_sc_pref') || '{}') || {}; }catch(e){ PREF = {}; } return PREF; }
 function index(){
  var m = []; try{ m = getActiveMenu() || []; }catch(e){} if(IX && IN === m.length && Date.now() - IT < 60000) return IX;
  var c = {}, T = []; try{ itemsByOrder.forEach(function(l){ (l || []).forEach(function(i){ if(i.menu_id != null) c[i.menu_id] = (c[i.menu_id] || 0) + (Number(i.quantity) || 1); }); }); }catch(e){} try{ T = (W.bpTopList && bpTopList()) || []; }catch(e){} T.forEach(function(p, i){ c[p.id] = (c[p.id] || 0) + Math.max(0, 12 - i / 3); });
  IT = Date.now(); IN = m.length; return IX = m.map(function(p, i){ var w = nz(p.name).replace(/\./g, ' ').split(' ').filter(function(x){ return x && !STOP[x]; }).map(function(x){ return DG[x] || x; }); return {p: p, w: w, f: w.map(ph), n: (c[p.id] || 0) + Math.max(0, .4 - i / 400), ini: w.length > 1 ? w.filter(function(x){ return !/^\d+(?:cl|l)$/.test(x); }).map(function(x){ return x[0]; }).join('') : ''}; });
 }
 /* كلمة مكتوبة على كلمة من الاسم: 0 = بداية مظبوطة، 1 = على السمع، 2 = غلطة حرف، 9 = لأ */
 function hit(t, w, f){ if(t.length < 2 && !/\d/.test(t)) return 9; if(w === t || w.indexOf(t) === 0) return 0; if(/\d/.test(t)) return 9; var q = ph(t); if(q.length > 2 && f.indexOf(q) === 0) return 1; if(t.length > 3 && w.length > 3){ var m = t.length > 6 ? 2 : 1; if(lev1(t, w.slice(0, t.length), m) <= m || lev1(t, w.slice(0, t.length + 1), m) <= m || lev1(q, f.slice(0, q.length), 1) <= (q.length > 3 ? 1 : 0)) return 2; } return 9; }
 var STOPT = /^(?:senza|sz|s\.?|no|con|piu|maxi|max|mx|baby|bb|norm(?:ale)?|e|ed|x)$/;
 function find(T, i){
  var best = [], bl = 0;
  index().forEach(function(x){
   var used = [], tier = 0, l = 0, k0 = -1; while(i + l < T.length){ var t = T[i + l], b = 9, bk = -1; if(l && (STOPT.test(t) || /^[+\-]/.test(t) || (/^\d+$/.test(t)))) break; x.w.forEach(function(w, k){ if(used[k]) return; var h = hit(t, w, x.f[k]); if(h < b || (h === b && l === 0 && bk < 0)){ b = h; bk = k; } }); if(b === 9) break; used[bk] = 1; tier = Math.max(tier, b); if(!l) k0 = bk; l++; }
   if(!l && x.ini.length > 1 && T[i] === x.ini){ l = 1; tier = .5; k0 = 0; } if(!l) return; if(/^\d+$/.test(T[i]) && l < 2) return;
   if(l > bl){ bl = l; best = []; } if(l === bl) best.push({x: x, t: tier, k: k0 > 0 ? 1 : 0, full: x.w.filter(function(z){ return !/^\d+(?:cl|l)?$/.test(z) || x.w[0] === z; }).length === l ? 0 : 1}); });
  if(!bl) return null; var key = T.slice(i, i + bl).join(' '), pf = pref()[key], mt = Math.min.apply(0, best.map(function(b){ return Math.floor(b.t); })); best = best.filter(function(b){ return Math.floor(b.t) === mt; });
  function sc(b){ return (String(b.x.p.id) === String(pf) ? 1e6 : 0) + raw(b); }
  function raw(b){ return (b.x.n + .01) * (b.full ? 1 : 3) * (b.k ? .5 : 1) * (/^men/.test(b.x.w[0]) && !/^men/.test(T[i]) ? .05 : 1); }
  best.sort(function(a, b){ return sc(b) - sc(a); }); var a = best.slice(0, 8);
  return {len: bl, key: key, l: a.map(function(b){ return b.x.p; }), sure: pf != null || a.length < 2 || raw(a[1]) < raw(a[0]) * .3};
 }
 var IGN = null, IGT = 0; function freq(g){ if(!IGN || Date.now() - IGT > 60000){ IGN = {}; IGT = Date.now(); try{ getActiveMenu().forEach(function(p){ base(p).forEach(function(x){ x = nz(x); IGN[x] = (IGN[x] || 0) + 1; }); }); }catch(e){} } return IGN[nz(g)] || 0; }
 function known(){ try{ return ingUnique(getAllKnownIngredients()); }catch(e){ return []; } }
 function base(p){ try{ return ingUnique(parseIngredients(p.description || '')); }catch(e){ return []; } }
 function ing(T, i, pool){ var b = null, bs = 1e9; pool.forEach(function(g){ var w = nz(g).split(' '), l = 0, t = 0, used = []; while(i + l < T.length && l < w.length){ var h = 9, hk = -1; w.forEach(function(x, k){ if(used[k]) return; var z = hit(T[i + l], x, ph(x)); if(z < h){ h = z; hk = k; } }); if(h === 9) break; used[hk] = 1; t = Math.max(t, h); l++; } if(!l) return; var s = t * 100 - l * 40 + w.length * 6 - Math.min(9, freq(g)) * 1.5 + g.length * .1; if(s < bs){ bs = s; b = {g: g, len: l}; } }); return b; }
 function parse(q, ov){
  var T = [], R = [], unk = [], cur = null, n = null, sz = '', sig = 0, mode = '', i;
  String(q || '').replace(/(\d)\s*[x*](?:\s+(?=[a-z])|(?=[a-z]{3}))/gi, function(m, d){ return /\s[x*]$/.test(m) ? m : d + ' '; }).replace(/\bx\s*(\d+)\b/gi, '$1').split(/[\s,;]+/).forEach(function(w){ w = nz(w).trim(); if(!w) return; w.split(' ').forEach(function(w){ var m = /^(\d{1,2})([a-z]{2,})$/.exec(w); if(m && !/^(?:cl|lt|l)$/.test(m[2])) T.push(m[1], m[2]); else if((m = /^([+\-])(.+)$/.exec(w))) T.push(m[1], m[2]); else T.push(w); }); });
  function row(p, a){ cur = {p: p, qty: n || 1, qn: n != null, size: sz || 'Normale', menu: false, rem: [], add: [], miss: [], alts: a.l, key: a.key, sure: a.sure}; if(sz) sig = 1; R.push(cur); n = null; sz = ''; mode = ''; }
  for(i = 0; i < T.length; i++){
   var t = T[i], a;
   if(/^(?:maxi|max|mx)$/.test(t)){ if(cur && n == null){ cur.size = 'Maxi'; } else sz = 'Maxi'; sig = 1; continue; } if(/^(?:baby|bb)$/.test(t)){ if(cur && n == null) cur.size = 'Baby'; else sz = 'Baby'; sig = 1; continue; } if(/^norm(?:ale)?$/.test(t)) continue;
   if(/^(?:senza|sz|s\.?|no|-)$/.test(t)){ mode = 'r'; continue; } if(/^(?:con|piu|\+)$/.test(t)){ if(cur) mode = 'a'; continue; }
   if(cur && n == null && /^bianc[ao]?$/.test(t) && /pizz/i.test(cur.p.category || '')){ if(base(cur.p).some(function(g){ return /^pomodoro$/i.test(g); })) cur.rem.push('Pomodoro'); sig = 1; continue; }
   if(cur && n == null && /^men(?:u)?$/.test(t) && !/^\s*men/i.test(cur.p.name) && !(a = find(T, i), a && a.len > 1)){ if(/pizz/i.test(cur.p.category || '')) cur.menu = true; else { var tw = index().filter(function(x){ return nz(x.p.name) === 'menu ' + nz(cur.p.name); })[0]; if(tw) cur.p = tw.p; } sig = 1; continue; }
   if(cur && n == null && /^(?:int|integr\w*|glut\w*|sg)$/.test(t)){ var dg = known().filter(function(g){ return (/^i/.test(t) ? /integrale/i : /glutin|gluten/i).test(g); })[0]; if(dg){ cur.add.push(dg); sig = 1; mode = ''; continue; } }
   if(mode && cur && n == null && !/^\d/.test(t)){ var pool = mode === 'r' ? base(cur.p) : known(), g = ing(T, i, pool); if(g){ var L0 = mode === 'r' ? cur.rem : cur.add; if(L0.indexOf(g.g) < 0) L0.push(g.g); i += g.len - 1; sig = 1; var nx = T[i + 1]; if(mode === 'a' && nx !== 'e' && nx !== 'ed') mode = ''; continue; } if(mode === 'r' && /^(?:senza|sz|s\.?|no|-)$/.test(T[i - 1] || '')){ var k = ing(T, i, known()); if(k){ cur.miss.push(k.g); i += k.len - 1; sig = 1; continue; } } if(t.length < 2) continue; mode = ''; }
   if(cur && n == null){ var NT = /^(?:ben|bc)$/.test(t) ? 'Ben cotta' : /^tagl/.test(t) ? 'Tagliata' : '', q2 = /^dop/.test(t) ? 'Doppio' : /^poc/.test(t) ? 'Poco' : ''; if(t === 'poco' && /^cot/.test(T[i + 1] || '')){ NT = 'Poco cotta'; q2 = ''; } if(NT){ if(/pizz|calz/i.test(cur.p.category || '') || NT === 'Tagliata'){ cur.add.push(NT); if(/^cot/.test(T[i + 1] || '')) i++; sig = 1; continue; } } if(q2){ var gq = ing(T, i + 1, base(cur.p)) || ing(T, i + 1, known()); if(gq){ cur.add.push(W.bpQtaName ? bpQtaName(q2, gq.g) : q2 + ' ' + gq.g.toLowerCase()); i += gq.len; sig = 1; continue; } } }
   if(t === 'e' || t === 'ed' || t === 'x' || STOP[t]) continue;
   var num = /^\d{1,2}$/.test(t) ? Number(t) : NUM[t] || 0;
   if(num){ a = find([DG[t] || t].concat(T.slice(i + 1)), 0); if(a && a.len > 1 && a.l[0] && /^(?:quattro|cinque|due|tre|sei|\d)/.test(nz(a.l[0].name))){ a.key = T.slice(i, i + a.len).join(' '); row(a.l[0], a); i += a.len - 1; continue; } n = Math.min(50, num) || null; sig = 1; continue; }
   a = find(T, i); if(!a){ if(t.length > 1) unk.push(t); continue; } var o = ov && ov[a.key], p = o != null && a.l.filter(function(x){ return String(x.id) === String(o); })[0] || a.l[0]; if(o != null && !p) p = a.l[0]; row(p, a); if(o != null) cur.sure = true; i += a.len - 1;
  }
  if(n != null && cur && !cur.qn) cur.qty = n; else if(n != null && !cur) sig = 0;
  return {rows: R, unk: unk, multi: R.length > 0 && (R.length > 1 || !!sig), last: cur};
 }
 W.bpCorto = {parse: parse, learn: function(k, id){ var P = pref(); P[k] = String(id); var a = Object.keys(P); if(a.length > 200) delete P[a[0]]; try{ localStorage.setItem('bp_sc_pref', JSON.stringify(P)); }catch(e){} }};
})();
