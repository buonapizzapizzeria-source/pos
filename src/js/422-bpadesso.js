/* ===== b38.475 · «دلوقتي» (Adesso): ملخص عايم فوق شاشة البيتزايولو والكوتشينا =====
   بيجمع لوحده الأوردرات اللي وقتها جه، وبيشيل منها اللي اتعلّم إنه خلص:
   1) الأرقام الكبيرة (بالينات / بانينو وبيادينا وفريتي)  2) «خلي بالك»  3) التفصيل، السادة متجمعة واللي فيها تعديل لوحدها.
   مفيش حساب جديد هنا: الأوردرات وعدد البالينات من bpBanco (400)، وقراية الأصناف والتجميع من bpGruppo (415)، والميعاد من bpPiano. */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpAdesso) return;
 var el = null, open = false, seen = {}, said = {}, nw = {}, last = '', stn = '', first = true;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){} return null; }
 function auto(){ return ls('bp_ad_auto') === '1'; /* b38.557: أي كارت بيغطي الشغل بيبدأ مقفول، وهو يفتحه */ }
 function sumq(l){ return l.reduce(function(a, x){ return a + x.q; }, 0); }
 function G(){ return W.bpGruppo && bpGruppo.ui; }

 /* وقته جه: بدأ يتحضّر، أو الخطة بتقول ابدأ (خلال 3 دقايق)، ولو مش في الخطة: حالاً أو فاضل 12 دقيقة */
 function due(){
  var P = {}, n = 0; try{ var p = bpPiano.plan(); n = p.now; p.rows.forEach(function(r){ P[r.id] = r; }); }catch(e){}
  return bpBanco.list().filter(function(A){ var r = P[A.o.id], s = ''; try{ s = normStatus(A.o.status); }catch(e){} return s === 'In preparazione' || (W.bpGruppo && bpGruppo.has && bpGruppo.has(A.o.id)) || (r ? r.start <= n + 3 : A.sub || A.min <= 12) || A.u === 'late'; });
 }
 var KD = {keb: 'k', kebpz: 'b', fri: 'f', frx: 'f', frm: 'm', frp: 't', pz: 'p'};
 function data(){
  var l = due(), R = {l: l, p: [], k: [], f: [], keb: [], alg: [], notes: []};
  l.forEach(function(A){
   var dn = {}; A.big.forEach(function(x){ if(x.d) dn[KD[x.kind] + '.' + x.i.id] = 1; }); var Z = bpGruppo.parse(A.o), live = function(t){ return function(x){ return !dn[t + '.' + x.id]; }; };
   var p = Z.p.filter(live('p')), k = Z.k.filter(live('k')); R.p = R.p.concat(p); R.k = R.k.concat(k); R.keb = R.keb.concat(Z.p.filter(function(x){ return x.keb; }).filter(live('b')));
   R.f = R.f.concat(Z.f.filter(function(x){ return !dn[(x.menu ? 'm' : x.on ? 't' : 'f') + '.' + x.id]; }));
   var mine = bpBanco.stn() === 'pizza' ? p : k; Z.alg.forEach(function(a){ if(mine.indexOf(a.x) >= 0) R.alg.push({t: a.t, x: a.x, o: A.o}); }); if(Z.note) R.notes.push({t: Z.note, o: A.o});
  });
  R.sum = bpBanco.sum(l); return R;
 }
 function bianca(x){ if(x.rem.some(function(r){ return /^pomodoro$/i.test(r); })) return true; return x.base.length > 0 && !x.base.some(function(b){ return /pomodoro(?!\s*(fresc|secc))|salsa rossa/i.test(b); }); }
 function big(n, i, t, s, c){ return n ? '<div class="ad-n ' + (c || '') + '"><i>' + i + '</i><b>' + n + '</b><span>' + t + (s ? '<small>' + s + '</small>' : '') + '</span></div>' : ''; }
 function warn(i, t, l, c){ return l.length ? '<div class="' + (c || '') + '"><b>' + i + ' ' + t + '</b><span>' + l.join('') + '</span></div>' : ''; }
 /* نفس الصنف مرة واحدة بعدده، حتى لو تعديلاته مختلفة */
 function tags(l, noTag){ var m = {}, o = []; l.forEach(function(x){ var k = x.t + '|' + x.tag, g = m[k]; if(!g){ g = m[k] = {t: x.t, tag: noTag ? '' : x.tag, q: 0, n: []}; o.push(g); } g.q += x.q; var n = G().num(x.o); if(g.n.indexOf(n) < 0) g.n.push(n); }); return o.map(function(x){ return '<em>' + bd(x.q + '× ' + x.t + (x.tag ? ' ' + x.tag : '')) + ' <small>' + bd(x.n.join(' ')) + '</small></em>'; }); }
 function by(l, f){ var m = {}, o = []; l.forEach(function(x){ f(x).forEach(function(k){ if(!m[k]){ m[k] = []; o.push(k); } m[k].push(x); }); }); return o.map(function(k){ return {k: k, l: m[k]}; }); }
 function attention(R){
  var pz = stn === 'pizza', l = pz ? R.p : R.k.concat(R.keb), h = '', sg = by(R.alg, function(a){ return [a.t]; });
  sg.forEach(function(g){ h += warn('⚠️', bd(g.k), tags(g.l.map(function(a){ return a.x; }), 1), 'x'); });
  if(pz) h += warn('⚪', L('Bianca, senza pomodoro', 'بيانكا، من غير صلصة'), tags(l.filter(bianca), 1));
  by(l, function(x){ return x.solo ? [] : x.rem.filter(function(r){ return !/glutin|lattos/i.test(r) && !(pz && /^pomodoro$/i.test(r)); }); }).forEach(function(g){ h += warn('✕', L('Senza ', 'من غير ') + bd(g.k), tags(g.l)); });
  if(!pz) h += warn('🥩', L('Solo carne', 'لحمة بس'), tags(l.filter(function(x){ return x.solo; })));
  h += warn('📝', L('Note', 'ملاحظات'), R.notes.map(function(n){ return '<em>' + bd(n.t) + ' <small>' + bd(G().num(n.o)) + '</small></em>'; }).concat(l.filter(function(x){ return x.note.length; }).map(function(x){ return '<em>' + bd(x.t + ': ' + x.note.join(', ')) + ' <small>' + bd(G().num(x.o)) + '</small></em>'; })));
  return h ? '<section class="ad-w"><h3>' + L('Attenzione', 'خلي بالك') + '</h3>' + h + '</section>' : '';
 }
 function rows(l, k){ return G().order1(l).map(function(x){ return G().line(x, k); }).join(''); }
 function parts(l, t, k){ var a = G().order1(l), p = a.filter(function(x){ return !G().md(x); }), m = a.filter(function(x){ return G().md(x); }), f = function(z){ return z.map(function(x){ return G().line(x, k); }).join(''); }; return l.length ? '<section class="ad-s"><h3>' + t + ' <u>' + sumq(l) + '</u></h3>' + f(p) + (m.length && p.length ? '<h4>' + L('Con modifiche', 'فيها تعديل') + '</h4>' : '') + f(m) + '</section>' : ''; }
 function split(R){ var c = function(x){ return x.box ? 'x' : /piadin|durum/i.test(x.t) ? 'd' : 'p'; }, z = {p: [], d: [], x: []}; R.k.forEach(function(x){ z[c(x)].push(x); }); return z; }
 function fr(R){ var f = R.f, o = f.filter(function(x){ return !x.one && !x.menu && !x.on; }), n = {}; o.forEach(function(x){ n[x.t] = (n[x.t] || 0) + x.q; }); return {one: sumq(f.filter(function(x){ return x.one; })), menu: sumq(f.filter(function(x){ return x.menu; })), on: sumq(f.filter(function(x){ return x.on && !x.fam; })), fam: sumq(f.filter(function(x){ return x.on && x.fam; })), oth: n, all: sumq(f)}; }
 var BT = [];
 function view(){
  var R = data(), s = R.sum, pz = stn === 'pizza', n = '', b = '', c, F, t;
  if(pz){
   t = sumq(R.p); var baby = sumq(R.p.filter(function(x){ return /BABY/.test(x.tag); }));
   n = big(s.b.nor, '⚪', L('palline', 'بالينة'), s.mx ? L(s.mx + ' maxi, 3 l’una', 'منهم ' + s.mx + ' ماكسي بـ3') : '') + big(s.b.int, '🌾', L('integrali', 'إنتجرالي'), '', 'i') + big(s.b.sg, '⚠️', L('senza glutine', 'من غير جلوتين'), '', 'g') + big(t, '🍕', L('pizze', 'بيتزا'), baby ? baby + ' baby' : '', 'p') + big(sumq(R.f.filter(function(x){ return x.on; })), '🍟', L('patatine sopra', 'عليها بطاطس'), '', 'f');
   b = parts(R.p, '🍕 ' + L('Le pizze', 'البيتزات'), 'p');
  } else {
   c = split(R); F = fr(R); t = sumq(R.k) + sumq(R.keb) + F.all;
   n = big(sumq(c.p), '🥙', L('panini', 'بانينو')) + big(sumq(c.d), '🌯', L('piadine', 'بيادينا')) + big(sumq(c.x), '🥡', L('vaschette', 'فاسكيتا')) + big(sumq(R.keb), '🍕', L('carne per pizza', 'لحمة لبيتزا'), '', 'p') + big(F.one + F.menu, window.bpVas || '🍟', L('patatine', 'بطاطس'), F.menu ? F.one + L(' sole + ', ' لوحدها + ') + F.menu + L(' menu', ' منيو') : '', 'f') + big(F.on, '🍟', L('patatine su pizza', 'بطاطس على بيتزا'), '', 'f') + big(F.fam, '🍟', L('patatine su MAXI', 'بطاطس على فاميليا'), '', 'f') + Object.keys(F.oth).map(function(k){ return big(F.oth[k], '🍤', bd(k), '', 'f'); }).join('');
   b = parts(c.p, '🥙 ' + L('Panini', 'بانينو'), 'k') + parts(c.d, '🌯 ' + L('Piadine', 'بيادينا'), 'k') + parts(c.x, '🥡 ' + L('Vaschette', 'فاسكيتا'), 'k') + (R.keb.length ? '<section class="ad-s"><h3>🍕 ' + L('Carne per pizza', 'لحمة لبيتزا') + ' <u>' + sumq(R.keb) + '</u></h3>' + rows(R.keb.map(function(x){ return Object.assign({}, x, {fries: 0}); }), 'b') + '</section>' : '') + (R.f.length ? '<section class="ad-s"><h3>🍟 ' + L('Fritti', 'الفريتي') + ' <u>' + F.all + '</u></h3>' + G().fry(R.f) + '</section>' : '');
  }
  /* b38.534: كل المقليات (أو البيتزات) اللي مستنية بدوسة واحدة */
  var bt = ''; try{ BT = bpBanco.batch(R.l.map(function(A){ return A.id; })); bt = BT.map(function(g, i){ return '<button type="button" class="ad-t' + (g.t ? ' on bk-ft' : '') + '" data-ad="ft" data-i="' + i + '">' + bpForno.pic(g.z.ph, 44) + '<span><small>' + g.n + ' × ' + bd(stn === 'pizza' && g.l.length > 1 ? L('Pizze in forno', 'بيتزا في الفرن') : g.z.k === 'alt' ? g.z.nm : (function(x){ return L(x.n, x.a || x.n); })(bpForno.items().filter(function(x){ return x.k === g.z.k; })[0] || {n: ''})) + '</small>' + (g.t ? '<b data-tftt="' + g.t.id + '">⏲️</b>' : '<b>▶ ' + bpForno.tm(g.z.s) + '</b>') + '</span></button>'; }).join(''); }catch(e){ console.warn('[adesso]', e); }
  return {R: R, t: t, n: n, w: attention(R), b: (bt ? '<div class="ad-ts">' + bt + '</div>' : '') + b};
 }
 function pill(v){ var ic = stn === 'pizza' ? '🍕' : '🥙'; return '<button type="button" class="ad-p" data-ad="open"><i>' + ic + '</i><b>' + L('Adesso', 'دلوقتي') + '</b><u>' + v.t + '</u><small>' + v.R.l.length + ' ' + L('ordini', 'أوردر') + (v.R.alg.length ? ' · ⚠️' : '') + '</small></button>'; }
 function paint(){
  var bk = D.getElementById('bpBk'); if(!bk || !W.bpGruppo || !G() || !bpBanco.isOpen()){ el = null; last = ''; first = true; return; }
  if(stn !== bpBanco.stn()){ stn = bpBanco.stn(); seen = {}; first = true; last = ''; }
  var v = view(), ids = v.R.l.map(function(A){ return A.id; }), add = ids.filter(function(i){ return !seen[i]; }); if(!v.t) ids = [];
  if(add.length && v.t){ add.forEach(function(i){ seen[i] = 1; nw[i] = Date.now(); }); if(auto() && !bk.querySelector('.bk-dg,.bk-st,.bk-fo')){ open = true; if(!first) try{ navigator.vibrate && navigator.vibrate([30, 50, 30]); }catch(e){} } } first = false;
  if(!el || el.parentNode !== bk){ el = D.createElement('div'); el.id = 'bpAd'; el.className = 'no-print'; el.setAttribute('data-noar', '1'); el.addEventListener('click', tap); bk.appendChild(el); last = ''; }
  if(!v.t) open = false; el.hidden = !v.t; el.classList.toggle('o', open); bk.classList.toggle('ad-on', !!v.t && !open);
  var fresh = ids.filter(function(i){ return nw[i] && Date.now() - nw[i] < 20000; }).length, h = !v.t ? '' : !open ? pill(v) : '<div class="ad-x" role="dialog" aria-label="' + L('Da fare adesso', 'اللي يتعمل دلوقتي') + '"><header class="ad-h"><button type="button" data-ad="x" aria-label="' + L('Riduci', 'صغّر') + '">✕</button><div><b>' + L('Da fare adesso', 'اعمل دلوقتي') + '</b><span>' + ids.length + ' ' + L(ids.length === 1 ? 'ordine' : 'ordini', 'أوردر') + (function(n){ return n ? ' · 👨‍🍳 ' + n + ' ' + L('del gruppo', 'من الدفعة') : ''; })(ids.filter(function(i){ return W.bpGruppo && bpGruppo.has && bpGruppo.has(i); }).length) + (fresh && fresh < ids.length ? ' · <em>＋' + fresh + ' ' + L('nuovi', 'جديد') + '</em>' : '') + '</span></div><button type="button" data-ad="say" aria-label="' + L('Leggi', 'اقرا') + '">🔊</button></header><div class="ad-m"><div class="ad-g">' + v.n + '</div>' + v.w + '<div class="ad-c">' + v.b + '</div><button type="button" class="ad-a" data-ad="auto" aria-pressed="' + auto() + '"><i>' + (auto() ? '✓' : '') + '</i>' + L('Si apre da sola quando tocca a un ordine', 'تفتح لوحدها لما ييجي وقت أوردر') + '</button></div></div>';
  h = h.replace(/<header/g, '<div').replace(/<\/header>/g, '</div>');
  if(h !== last){ var m = el.querySelector('.ad-m'), y = m ? m.scrollTop : 0; last = h; el.dir = L('ltr', 'rtl'); el.innerHTML = h; m = el.querySelector('.ad-m'); if(m) m.scrollTop = y; var hd = el.querySelector('.ad-m'); if(hd && W.bpForno){ var tb = D.createElement('div'); tb.className = 'bk-tm'; hd.after(tb); bpForno.strip(); } /* b38.532: التايمرات باينة هنا كمان */ }
 }
 /* نفس صوت «القراية» ولغتها: الأرقام الأول وبعدها خلي بالك */
 function speak(){
  if(!W.bpLettura) return; var ar = bpLettura.cfg.lang === 'ar', v = data(), s = v.sum, o = [], a = function(i, r){ o.push({l: ar ? 'ar' : 'it', t: ar ? r : i}); }, it = function(t){ o.push({l: 'it', t: t}); }, l = stn === 'pizza' ? v.p : v.k;
  if(stn === 'pizza'){ if(s.b.nor) a(s.b.nor + ' palline.', s.b.nor + ' بالينة.'); if(s.b.int) a(s.b.int + ' integrali.', s.b.int + ' إنتجرالي.'); if(s.b.sg) a(s.b.sg + ' senza glutine.', s.b.sg + ' من غير جلوتين.'); }
  else { var c = split(v), F = fr(v); [[sumq(c.p), 'panini', 'بانينو'], [sumq(c.d), 'piadine', 'بيادينا'], [sumq(c.x), 'vaschette', 'فاسكيتا'], [sumq(v.keb), 'carne per pizza', 'لحمة لبيتزا'], [F.one + F.menu, 'patatine in vaschetta', 'بطاطس في الباسكيتة'], [F.on, 'patatine sulla pizza', 'بطاطس على بيتزا'], [F.fam, 'patatine sulla maxi', 'بطاطس على فاميليا']].forEach(function(x){ if(x[0]) a(x[0] + ' ' + x[1] + '.', x[0] + ' ' + x[2] + '.'); }); Object.keys(F.oth).forEach(function(k){ it(F.oth[k] + ' ' + k + '.'); }); }
  G().order1(l).forEach(function(x){ it(x.q + ' ' + x.t + (x.tag ? ' ' + x.tag.toLowerCase() : '') + '.'); x.rem.forEach(function(r){ a('senza', 'من غير'); it(r + '.'); }); }); v.alg.forEach(function(z){ a('Attenzione!', 'خلي بالك!'); it(z.x.t + ', ' + z.t.toLowerCase() + '.'); });
  bpLettura.speak(o);
 }
 function tap(e){
  var b = e.target.closest('[data-ad]'); e.stopPropagation(); if(!b){ if(e.target === el && open){ open = false; paint(); } return; } var a = b.getAttribute('data-ad'); try{ navigator.vibrate && navigator.vibrate(9); }catch(z){}
  if(a === 'open') open = true; else if(a === 'x'){ open = false; try{ bpLettura.stop(); }catch(z){} } else if(a === 'ft'){ var g = BT[Number(b.getAttribute('data-i'))]; if(g){ if(g.t) bpForno.pop(g.t.id); else bpBanco.runT(g.l); } } else if(a === 'auto') ls('bp_ad_auto', auto() ? '0' : '1'); else if(a === 'say') return speak(); paint();
 }
 W.__bpBack && W.__bpBack.push(function(){ if(!open || !el || !el.isConnected || D.getElementById('bpOs')) return false; open = false; paint(); return true; });
 setInterval(function(){ if(D.hidden) return; try{ paint(); }catch(e){ console.warn('[adesso]', e); } }, 1000);
 W.bpAdesso = {data: data, paint: paint, isOpen: function(){ return open; }};
})();
