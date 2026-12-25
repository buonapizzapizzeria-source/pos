
/* ===== b38.513 · مصمّم الوصل «UNO» (ops.receiptStyle = 'uno') =====
   القاعدة: كل معلومة مكان واحد، وعند اللي هيشتغل بيها.
   · البيتزا: اللي قبل الفرن وبعده تحت البيتزا نفسها · السندوتش: «كامل» أو «من غير» أو «بس» (الأقصر) · المقليات بأساميها، والبطاطس حسب رايحة فين
   · الشنطة والحساب في ورقة لوحدهم. عدد الورق (1 للكل / 2 / 3) لكل يوم من الإعدادات.
   بيترسم سطر سطر (كل بلوك صورة لوحده). مع RawBT (حد 16KB) بيرجع للتصميم المحفوظ (394). أي غلطة = نفس الرجوع. */
(function(){
 'use strict';
 var W = window, D = document, DP = W.bpDirectPrint, E = W.bpRcDesign; if(!DP || !E || W.bpUno) return;
 var TC = W.TemplateConfig, WD = 576, FN = 'archivo-black', FT = 'inter', FP = 'patrick-hand';
 /* كل ورقة = أقسام بترتيبها + شكلها. p بيتزا · k كباب وسندوتشات · f مقليات · d مشاريب · a حلو وغيره · c الزبون · t الإجمالي · b الشنطة · l الأسعار (b38.513) */
 var ALL = 'pkfdactbl', DS = {s: '', st: 'mod', hn: 'patrick-hand', se: 'l', big: 'h', z: 1, np: 1, nb: 'x', ni: 0, ns: 0}, PL = {1: ['pkfdaclt' + 'b'], 2: ['pkfa', 'ctbdl'], 3: ['p', 'kf', 'ctbdl'], 4: ['p', 'k', 'f', 'ctbdl']};
 var DEF = {d: [2, 2, 2, 2, 2, 2, 2], forno: 1, forR: 0, ingP: 0, ingK: 1, det: 1, qrn: 0, qro: 0, gra: 1, uni: 1};
 function norm(o){ var c = Object.assign({}, DEF, o || {}); c.d = Array.isArray(c.d) && c.d.length === 7 ? c.d.map(function(n){ return n >= 1 && n <= 4 ? +n : 2; }) : DEF.d.slice(); var P0 = c.pl || {}; c.pl = {}; [1, 2, 3, 4].forEach(function(n){ c.pl[n] = PL[n].map(function(q, i){ var x = Object.assign({}, DS, {s: q}, P0[n] && P0[n][i] || {}); x.s = String(x.s).split('').filter(function(k, j, a){ return ALL.indexOf(k) >= 0 && a.indexOf(k) === j; }).join(''); return x; }); }); return c; }
 function pack(C){ var c = Object.assign({}, C, {pl: {}}); [1, 2, 3, 4].forEach(function(n){ c.pl[n] = C.pl[n].map(function(x, i){ var o = {}; Object.keys(DS).forEach(function(k){ if(x[k] !== (k === 's' ? PL[n][i] : DS[k])) o[k] = x[k]; }); return o; }); }); return JSON.stringify(c); }
 /* أشكال الخط: عناوين + كلام + مقاس العناوين (k) والكلام (j) عشان كلهم يتقروا قد بعض (b38.513) */
 var ST = [['mod', 'Moderno', 'مودرن', 'archivo-black', 'inter', 1, 1], ['str', 'Stretto', 'رفيع وعالي', 'anton', 'roboto-condensed', .92, 1.06], ['sli', 'Pulito', 'هادي', 'oswald', 'inter', .96, 1, .5], ['ins', 'Insegna', 'يافطة', 'righteous', 'inter', 1.04, 1, 1], ['ele', 'Elegante', 'شيك', 'abril-fatface', 'inter', 1.05, 1], ['mac', 'Macchina', 'آلة كاتبة', 'special-elite', 'courier-prime', 1.02, 1, 1.6], ['man', 'A mano', 'بخط الإيد', 'permanent-marker', 'patrick-hand', .95, 1.14]];
 var HN = [['', ''], ['patrick-hand', 'Patrick'], ['kalam', 'Kalam'], ['caveat-brush', 'Caveat'], ['gochi-hand', 'Gochi'], ['permanent-marker', 'Marker'], ['schoolbell', 'Lavagna']];
 var CUR = ST[0], CH = FP; function sty(C){ return ST.filter(function(x){ return x[0] === C.st; })[0] || ST[0]; }
 function need(x){ return [sty(x)[3], sty(x)[4], x.hn || FP]; }
 function ready(x){ return need(x).every(function(f){ return !!E.fam(f); }); }
 function use(x){ if(ready(x)){ CUR = sty(x); CH = x.hn || FP; } else { CUR = ST[0]; CH = FP; } }
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function esc1(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function fold(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
 function cap(s){ s = String(s || '').trim(); if(s === s.toUpperCase()) s = s.toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); }
 function low(s){ s = String(s || '').trim(); return s.charAt(0).toLowerCase() + s.slice(1); }
 function n2(n){ return (Math.round((Number(n) || 0) * 100) / 100).toFixed(2).replace('.', ','); }
 function cfg(){ var o = null; try{ var q = (TC.get('ops.receiptUno', []) || [])[0]; if(q) o = JSON.parse(q); }catch(e){} return norm(o); }
 function on(){ try{ return TC.get('ops.receiptStyle', '') === 'uno'; }catch(e){ return false; } }

 /* ---------- المضمون ---------- */
 /* اسم موحّد للمكوّن: «Insalate» و«Insalata»، «Pomodoro» و«Pomodoro fresco» نفس الحاجة جوه السندوتش */
 function key(s){ var k = fold(s); if(/^insalat|^lattug/.test(k)) return 'insalata'; if(/^pom/.test(k)) return 'pomodoro'; if(/piccant/.test(k) && !/salame|olio/.test(k)) return 'piccante'; if(/bianca|yogurt/.test(k)) return 'bianca'; if(/^cipoll/.test(k)) return 'cipolla'; if(/^(carne|kebab)/.test(k)) return 'carne'; if(/^patat/.test(k)) return 'patatine'; return k; }
 var NICE = {piccante: 'Salsa piccante', bianca: 'Salsa bianca', insalata: 'Insalata', pomodoro: 'Pomodoro', cipolla: 'Cipolla', carne: 'Carne', patatine: 'Patatine'};
 function uniq(l, f){ var s = {}, o = []; l.forEach(function(x){ var k = f(x); if(k && !s[k]){ s[k] = 1; o.push(x); } }); return o; }
 function name(f){ return String(f.title || '').replace(/^men[uù]\s+/i, '').replace(/^Pizza (?=Margherita\b)/i, '').trim(); }
 function item(i, C){
  var f = DP.itemInfo(i), w = bpWorkCat(i), mu = 0, x = {i: i, q: Number(i.quantity) || 1, k: w.k, box: w.box, t: name(f), tags: [], bad: [], senza: [], plus: [], note: [], pre: [], post: [], solo: null, full: false, ing: [], parts: null, price: Number(i.line_total) || 0};
  try{ mu = bpMenuUnits(i); }catch(e){}
  var rem = uniq((f.rem || []).slice(), w.k === 'panino' ? key : fold), add = (f.add || []).slice(), oth = (f.notes || []).concat(f.other || []);
  if(mu){ var dkx = f.drink || ''; add = add.filter(function(t){ if(/^coca( cola)?( lattina.*)?$/i.test(t)){ dkx = dkx || 'Coca'; return false; } return true; }); var nb = !dkx && rem.some(function(r){ return /^bibita/i.test(r); }), np = rem.some(function(r){ return key(r) === 'patatine'; }); x.menu = nb && np ? 0 : mu; x.mf = np ? 0 : mu; x.md = nb ? 0 : mu; rem = rem.filter(function(r){ return !/^bibita/i.test(r) && key(r) !== 'patatine'; }); if(x.menu) x.tags.push('MENU' + (nb ? ' SENZA BIBITA' : np ? ' SENZA PATATINE' : '')); x.dk = dkx; }
  if(f.tag) String(f.tag).split(/\s+/).forEach(function(t){ x.tags.push(t.toUpperCase()); }); if(/^baby$/i.test(i.size || '') && x.tags.indexOf('BABY') < 0) x.tags.push('BABY');
  oth = oth.filter(function(t){ if(/^baby$/i.test(t)){ if(x.tags.indexOf('BABY') < 0) x.tags.push('BABY'); return false; } return true; });
  add = add.filter(function(t){ if(/glutine/i.test(t)){ x.bad.push('SENZA GLUTINE'); return false; } if(/lattosio/i.test(t)){ x.bad.push('SENZA LATTOSIO'); return false; } if(/^integrale$/i.test(t)){ x.tags.push('INTEGRALE'); return false; } return true; }); x.tags = uniq(x.tags, function(t){ return t; });
  if(w.k === 'bevanda') x.tags = []; x.all = uniq(add, fold).map(cap); if(x.md && x.dk && !/^coca$/i.test(x.dk)) x.all.unshift(x.dk);
  if(f.gusti){ x.t = f.gusti.parts.length === 2 ? 'Metà e metà' : f.gusti.parts.length + ' gusti'; x.parts = f.gusti.parts.map(function(p){ var s = [], a = [], o = []; (p.mods || []).forEach(function(m){ m = String(m).trim(); if(/^senza\s/i.test(m)) s.push(m.replace(/^senza\s+/i, '')); else if(m.charAt(0) === '+') a.push(m.replace(/^\+\s*/, '')); else o.push(m); }); var sk = s.map(key); return {t: p.name, ing: String(p.ing || '').split(',').map(function(z){ return z.trim(); }).filter(function(z){ return z && sk.indexOf(key(z)) < 0; }), senza: s, plus: a, note: o}; }); }
  if(w.k === 'panino'){
   var base = [], pr = null; try{ pr = bpRcFindProd(name(f)) || bpRcFindProd(f.title); }catch(e){} (pr ? String(pr.description || '').split(',') : (f.base || [])).forEach(function(z){ z = z.trim(); if(z && !/^(bibita|panino|piadina|vaschetta)\b/i.test(z) && !(mu && key(z) === 'patatine')) base.push(z); }); base = uniq(base, key);
   var R = rem.map(key), keep = base.filter(function(z){ return R.indexOf(key(z)) < 0; }), out = uniq(rem, key).map(function(z){ return NICE[key(z)] || cap(z); }), nk = function(z){ return NICE[key(z)] || cap(z); }; x.keb = /kebab|kebap|falafel|doner|döner/i.test(x.t);
   if(!out.length) x.full = x.keb && base.length > 2; else if((out.length >= 3 || !keep.length || f.solo) && keep.length <= 3) x.solo = keep.length ? keep.map(nk) : ['Carne']; else x.senza = out;
   x.ing = keep.map(nk);
  } else if(!x.parts){ x.senza = rem.map(cap); x.ing = (f.base || []).filter(function(z){ return !/^(bibita|pizza)\b/i.test(z); }).map(cap); }
  if(w.k === 'pizza'){
   var G = function(A, kd){ var o = []; try{ (A ? A.groups([i]) : []).forEach(function(g){ g.l.forEach(function(t){ var m = /^(.*?)\s*\((?:MET[AÀ]|GUSTO|PARTE)\s*(\d)\)$/i.exec(t), p = m && x.parts && x.parts[+m[2] - 1]; o.push(cap(m ? m[1] : t) + (p ? ' su ' + p.t : '')); }); }); }catch(e){} return o; };
   x.post = G(W.bpPB); x.pre = G(W.bpPreFo); var P = x.post.concat(x.pre).map(function(t){ return fold(t.replace(/ su .*$/, '')); });
   var said = function(t){ var k = fold(t).replace(/^patatine fritte$/, 'patatine').replace(/ (fuori cottura|in cottura|fuori)$/, ''); return P.indexOf(k) >= 0; };
   add = add.filter(function(t){ return !said(t); }); oth = oth.filter(function(t){ return !(/cottura$|fuori$/i.test(t) && said(t)); }); x.fr = w.fries || 0; x.kp = w.kebabPizza;
  } else if(w.k === 'panino'){ x.dentro = add.some(function(t){ return key(t) === 'patatine'; }) || (!mu && x.ing.indexOf('Patatine') >= 0); }
  x.plus = uniq(add, fold).map(function(t){ return w.k === 'panino' && key(t) === 'patatine' ? 'Patatine dentro' : cap(t); }); x.note = uniq(oth, fold).map(low);
  return x;
 }
 /* المقليات: كل حاجة باسمها، والبطاطس مقسومة حسب رايحة فين */
 function fries(X){
  var o = [], by = {}, c = 0, m = 0, p = 0, pl = [], d = 0, dl = [], put = function(n, q){ var k = fold(n); if(!by[k]){ by[k] = {n: 0, t: n, s: ''}; o.push(by[k]); } by[k].n += q; return by[k]; };
  X.forEach(function(x){
   if(x.k === 'fritto'){ if(/^patatine( fritte)?$/i.test(x.t)) c += x.q; else put(x.t, x.q); } if(x.mf) m += x.mf;
   if(x.fr){ p += x.fr; var hp = x.parts ? x.parts.filter(function(z){ return /patat/i.test(z.t + ' ' + z.ing.join(' ') + ' ' + z.plus.join(' ')); }).map(function(z){ return '½ ' + z.t; }) : []; if(x.parts && x.parts.length > 2) hp = hp.map(function(z){ return z.slice(2); }); pl.push((x.q > 1 ? x.q + ' ' : '') + (hp.length ? hp.join(' + ') : x.t) + (x.tags.indexOf('MAXI') >= 0 ? ' MAXI' : '')); }
   if(x.dentro){ d += x.q; dl.push((x.q > 1 ? x.q + ' ' : '') + x.t); }
  });
  var r = []; if(c + m) r.push({n: c + m, t: 'Patatine', s: c && m ? c + (c > 1 ? ' da sole, ' : ' da sola, ') + m + ' nei menu' : m ? (m > 1 ? 'per i menu' : 'per il menu') : ''}); if(p) r.push({n: p, t: 'Patatine su pizza', s: pl.join(', ')}); if(d) r.push({n: d, t: 'Patatine dentro', s: dl.join(', ')});
  return {rows: r.concat(o), cest: c + m, other: o};
 }
 function bag(X, F){
  var o = [], put = function(n, a, b){ if(n) o.push([n, n === 1 ? a : b]); }, c = {pz: 0, mx: 0, bb: 0, cz: 0, pia: 0, pan: 0, va: 0, bx: 0}, by = {}, ord = [], nm = function(t, q){ var k = fold(t); if(!by[k]){ by[k] = [0, t]; ord.push(by[k]); } by[k][0] += q; };
  X.forEach(function(x){ var q = x.q;
   if(x.k === 'pizza'){ if(/calzon/i.test(x.t)) c.cz += q; else if(x.tags.indexOf('MAXI') >= 0) c.mx += q; else if(x.tags.indexOf('BABY') >= 0) c.bb += q; else c.pz += q; }
   else if(x.k === 'panino'){ if(x.box){ if(/box/i.test(x.t)) c.bx += q; else c.va += q; } else if(/piadin|durum/i.test(x.t)) c.pia += q; else c.pan += q; }
   else if(x.k !== 'bevanda' && x.k !== 'fritto' && x.k !== 'servizio') nm(cap(x.t.replace(/\s*\(.*$/, '')), q);
  });
  put(c.pz, 'Pizza', 'Pizze'); put(c.mx, 'Pizza Maxi', 'Pizze Maxi'); put(c.bb, 'Pizza Baby', 'Pizze Baby'); put(c.cz, 'Calzone', 'Calzoni'); put(c.pia, 'Piadina', 'Piadine'); put(c.pan, 'Panino', 'Panini'); put(c.va, 'Vaschetta', 'Vaschette'); put(c.bx, 'Box', 'Box'); put(F.cest, 'Patatine', 'Patatine');
  return o.concat(F.other.map(function(x){ return [x.n, x.t]; }), ord);
 }
 /* المشاريب في قسمها: كل مشروب باسمه، ومكتوب اللي تبع المنيو، واللي اتبدّل مكان الكوكا (b38.513) */
 function drinks(X){
  var by = {}, o = [], put = function(t, q, w, x){ t = cap(String(t).replace(/\s*lattina\b/i, '').replace(/\s*\b33 ?cl\b/i, '').replace(/^coca[ -]?cola\b/i, 'Coca').trim()); var k = fold(t), d = by[k]; if(!d){ d = by[k] = {n: 0, t: t, m: 0, l: 0, w: [], price: 0}; o.push(d); } d.n += q; d[w] += q; if(w === 'm') d.w.push((q > 1 ? q + ' ' : '') + x.t); else d.price += x.price; };
  X.forEach(function(x){ if(x.md) put(x.dk || 'Coca', x.md, 'm', x); }); X.forEach(function(x){ if(x.k === 'bevanda') put(x.t, x.q, 'l', x); });
  o.forEach(function(d){ var c = d.m && !/^coca$/i.test(d.t); d.s = !d.m ? '' : (d.l ? d.m + (d.m > 1 ? ' dei menu' : ' del menu') : (d.m > 1 ? 'dei menu ' : 'del menu ') + uniq(d.w, fold).join(', ')) + (c ? ' (invece della Coca)' : '') + (d.l ? ' + ' + d.l + ' a parte' : ''); }); return o;
 }
 /* «Allergia: arachidi. Citofono…» → ARACHIDI، والباقي يفضل ملاحظة */
 function allergy(notes){ var m = /allerg\w*\s*(?::|a(?:l|lla|lle|i|gli|ll['’])?\s|-)?\s*([^.;·|\n]+)/i.exec(notes || ''), t = m ? m[1].replace(/^[:\s-]+/, '').trim() : ''; if(!m) return {a: '', n: notes || ''}; if(!t || t.length > 60) return {a: 'VEDI NOTE', n: notes}; return {a: t, n: (notes.slice(0, m.index) + ' ' + notes.slice(m.index + m[0].length)).replace(/\s*[.;·|]+\s*(?=[.;·|]|$)/g, '').replace(/^[\s.;·|]+/, '').replace(/\s+/g, ' ').trim()}; }
 /* نفس الصنف بنفس التعديلات بالظبط = سطر واحد بعدده */
 function same(l, C){ if(!C.uni) return l; var by = {}, o = []; l.forEach(function(i){ var k = String(i.product_name).trim() + '|' + (i.size || '') + '|' + (i.notes || ''), a = by[k]; if(a){ a.quantity = (Number(a.quantity) || 1) + (Number(i.quantity) || 1); a.line_total = (Number(a.line_total) || 0) + (Number(i.line_total) || 0); } else o.push(by[k] = Object.assign({}, i)); }); return o; }
 function model(o, items, C){
  var pn = splitTimeAndNotes(o.notes), tb = '', X = same(items.filter(function(i){ return !bpIsSvc(i.product_name); }), C).map(function(i){ return item(i, C); }), ty = String(o.order_type || ''), con = /consegna|domicilio/i.test(ty), nt = pn.cleanNotes || ''; try{ tb = bpTableNo(o) || ''; }catch(e){}
  if(tb) nt = nt.replace(/(?:\u{1F37D}️?\s*)?\btavolo\s*(?:n[°o.]?\s*)?\d{1,3}\b[\s·,;\-–]*/giu, '').trim(); if(!/[a-z0-9\u00c0-\u024f\u0600-\u06ff]/i.test(nt)) nt = ''; var A = allergy(nt), scan = {any: false, note: ''}; try{ scan = bpAllergyScan([], nt); }catch(e){} if(!A.a && scan.note) A = {a: 'VEDI NOTE', n: nt};
  var tm = String(pn.time || '').trim(), hm = /^(\d{1,2}):(\d{2})/.exec(tm), sq = '', fl = []; try{ sq = bpShop.seq(o) || ''; }catch(e){}
  try{ if(W.bpCc && bpCc.isPrio(o)) fl.push('PRIORITÀ'); }catch(e){} try{ if(W.bpIsOnlineOrder && bpIsOnlineOrder(o)) fl.push('ONLINE'); }catch(e){} try{ if(bpShop.isCopy(o)) fl.push('COPIA'); }catch(e){} try{ var ev = W.bpSala && bpSala.tag(o); if(ev) fl.push(String(ev)); }catch(e){} try{ bpPromoNames(items).forEach(function(p){ fl.push(p); }); }catch(e){}
  var out = ''; if(hm && (con || C.forR && !tb)){ try{ out = bpPiano.oven(o, items, +hm[1] * 60 + +hm[2]) || ''; }catch(e){ try{ bpWarn(e); }catch(z){} } if(!out && con){ var mm = (+hm[1] * 60 + +hm[2] - 15 + 1440) % 1440; out = ('0' + Math.floor(mm / 60)).slice(-2) + ':' + ('0' + mm % 60).slice(-2); } } /* b38.525: نفس حساب «الخطة» (293)؛ الربع ساعة احتياطي بس */
  var net = bpNet(o), paid = !!pn.paid, pos = false, tx = ''; try{ pos = bpPosDue(o); }catch(e){} try{ tx = bpPayTx(o); }catch(e){} var g = /(\d+(?:[.,]\d+)?)/.exec(String(pn.cashInfo || '')); g = g ? Number(g[1].replace(',', '.')) : 0;
  return {o: o, C: C, X: X, F: fries(X), dr: drinks(X), pz: X.filter(function(x){ return x.k === 'pizza'; }), ku: X.filter(function(x){ return x.k === 'panino'; }), kp: X.filter(function(x){ return x.kp; }), rest: X.filter(function(x){ return x.k !== 'pizza' && x.k !== 'panino' && x.k !== 'fritto'; }),
   time: hm ? hm[0] : tm && !/prima possibile|subito/i.test(tm) ? tm : 'SUBITO', out: out, ty: tb ? 'TAVOLO ' + tb : con ? 'CONSEGNA' : /tavolo/i.test(ty) ? 'TAVOLO' : 'RITIRO', con: con, tb: tb, num: sq ? 'N. ' + sq : '#' + o.id, id: sq ? '#' + o.id : '', fl: fl, al: A.a, nt: A.n, who: /^\s*(\u{1F37D}️?\s*)?tavolo\s*\d*\s*$/iu.test(o.customer_name || '') ? '' : String(o.customer_name || '').trim(), sv: bpSvcSplit(items), tot: Number(o.total) || 0, net: net, paid: paid, pos: pos, tx: tx, give: g};
 }

 /* ---------- الرسم ---------- */
 function fam(id){ id = id === FN ? CUR[3] : id === FT ? CUR[4] : id === FP ? CH : id; return E.fam(id) || (id === FP ? '"Comic Sans MS",cursive' : 'Arial,sans-serif'); }
 function Pen(z){
  var c = D.createElement('canvas'), H = 7000, x, y = 14, cuts = [0], M = 12, R = WD - 12; c.width = WD; c.height = H; x = c.getContext('2d', {willReadFrequently: true}); x.fillStyle = '#fff'; x.fillRect(0, 0, WD, H); x.fillStyle = '#000'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  function ft(f, px){ px *= f === FN ? CUR[5] : f === FT ? CUR[6] : 1; x.font = (f === FN ? '400 ' : '400 ') + px + 'px ' + (/[" ]/.test(fam(f)) ? fam(f) : '"' + fam(f) + '"') + ',Arial'; }
  function mw(s, f, px){ ft(f, px); return x.measureText(s).width; }
  function tx(s, X, Y, f, px, o){ o = o || {}; ft(f, px); x.fillStyle = x.strokeStyle = o.w ? '#fff' : '#000'; x.textAlign = o.a || 'left'; var ar = /[\u0600-\u06ff]/.test(s); x.direction = ar ? 'rtl' : 'ltr'; if(ar && !o.a) x.textAlign = 'right', X = X + mw(s, f, px); var st = o.st != null ? o.st : f === FN ? CUR[7] || 0 : f === FP ? 1.3 : 1.1; if(st && !ar){ x.lineWidth = st; x.strokeText(s, X, Y); } x.fillText(s, X, Y); x.direction = 'ltr'; x.textAlign = 'left'; x.fillStyle = x.strokeStyle = '#000'; }
  function wrap(s, w, f, px){ var o = [], l = ''; String(s).split(/\s+/).forEach(function(t){ while(mw(t, f, px) > w && t.length > 4){ var n = t.length; while(n > 3 && mw(t.slice(0, n), f, px) > w) n--; if(l){ o.push(l); l = ''; } o.push(t.slice(0, n)); t = t.slice(n); } var q = l ? l + ' ' + t : t; if(l && mw(q, f, px) > w){ o.push(l); l = t; } else l = q; }); if(l) o.push(l); return o; }
  function rr(X, Y, w, h, r){ x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  var P = {x: x, z: z, get y(){ return y; }, set y(v){ y = v; }, M: M, R: R, tx: tx, mw: mw, wrap: wrap, rr: rr, gap: function(n){ y += n; }, end: function(){ y = Math.ceil(y); if(y > cuts[cuts.length - 1]) cuts.push(y); },
   box: function(X, Y, w, h, r, fill){ rr(X, Y, w, h, r); if(fill){ x.fillStyle = '#000'; x.fill(); } else { x.lineWidth = 4; x.strokeStyle = '#000'; x.stroke(); } },
   dash: function(w){ x.fillStyle = '#000'; for(var i = M; i < R; i += 14) x.fillRect(i, y, Math.min(8, R - i), w || 2); },
   para: function(s, X, w, f, px, lh, o){ wrap(s, w, f, px).forEach(function(t){ y += lh; tx(t, X, y - lh * .24, f, px, o); }); },
   pill: function(s, X, Y, px, out){ var w = mw(s, FN, px) + px * .8, h = px * 1.34; P.box(X, Y, w, h, 10, !out); tx(s, X + px * .4, Y + px * 1.02, FN, px, {w: !out}); return w; },
   ico: function(k, X, Y, s){ x.lineWidth = s * .13; x.strokeStyle = x.fillStyle = '#000'; var r = s / 2 - x.lineWidth / 2, cx = X + s / 2, cy = Y + s / 2; if(k === '+'){ x.fillRect(cx - s * .13, Y, s * .26, s); x.fillRect(X, cy - s * .13, s, s * .26); return; } x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); if(k === '-'){ x.beginPath(); x.moveTo(cx - r * .7, cy - r * .7); x.lineTo(cx + r * .7, cy + r * .7); x.stroke(); } else if(k === '!'){ x.fillRect(cx - s * .06, cy - s * .26, s * .12, s * .3); x.fillRect(cx - s * .06, cy + s * .13, s * .12, s * .12); } else if(k === 'L' || k === 'R'){ x.beginPath(); x.arc(cx, cy, r, k === 'L' ? Math.PI / 2 : -Math.PI / 2, k === 'L' ? Math.PI * 1.5 : Math.PI / 2); x.fill(); } },
   done: function(){ P.end(); return {c: c, h: y, cuts: cuts, mk: P.mk || 0}; }};
  return P;
 }
 function head(P, m, small){
  var px = small ? 92 : 112, bn = P.big === 'n', t = bn ? m.num.replace(/^N\. /, 'N.') : m.time, un = bn ? m.time : m.num, st = m.fl; while(P.mw(t, FN, px) > 350 && px > 40) px -= 4;
  if(st.length){ var X = P.M; st.forEach(function(s){ var w = P.mw(s, FN, 26) + 22; if(X + w > P.R){ X = P.M; P.gap(42); } P.pill(s, X, P.y, 26); X += w + 8; }); P.gap(46); }
  P.gap(px * .76); P.tx(t, P.M - 3, P.y, FN, px); var tp = 34; while(P.mw(m.ty, FN, tp) > P.R - P.M - P.mw(t, FN, px) - 14 && tp > 20) tp -= 1; P.tx(m.ty, P.R, P.y - 34, FN, tp, {a: 'right'}); P.tx(un, P.R, P.y, FN, bn ? 34 : 29, {a: 'right'}); P.gap(16); P.end();
 }
 function alert1(P, m){ if(!m.al) return; var L1 = P.wrap(m.al.toUpperCase(), P.R - P.M - 120, FN, 40), h = 48 + L1.length * 44; P.gap(4); P.box(P.M, P.y, P.R - P.M, h, 20, 1); var x = P.x, X = P.M + 20, Y = P.y + h / 2 - 28; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(X + 30, Y); x.lineTo(X + 62, Y + 56); x.lineTo(X - 2, Y + 56); x.closePath(); x.fill(); x.fillStyle = '#000'; x.fillRect(X + 27, Y + 19, 7, 19); x.fillRect(X + 27, Y + 43, 7, 7); P.tx('ALLERGIA', P.M + 98, P.y + 32, FT, 23, {w: 1}); L1.forEach(function(t, i){ P.tx(t, P.M + 98, P.y + 72 + i * 44, FN, 40, {w: 1}); }); P.gap(h + 10); P.end(); }
 function noteBox(P, s, big){ if(!s) return; var f = hand(P), px = big ? 38 : 36, l = P.wrap(s, P.R - P.M - 40, f, px), h = l.length * (px + 4) + 20; P.gap(4); P.box(P.M + 2, P.y + 2, P.R - P.M - 4, h, 18); l.forEach(function(t, i){ P.tx(t, P.M + 20, P.y + px + 4 + i * (px + 4), f, px); }); P.gap(h + 10); P.end(); }
 function hand(P){ return P.mano ? FP : FT; }
 function sec(P, t, n){ if(P.se && P.se !== 'l'){ P.gap(14); var bk = P.se === 'n'; P.box(P.M + (bk ? 0 : 2), P.y, P.R - P.M - (bk ? 0 : 4), 42, 14, bk); P.tx(t, P.M + 16, P.y + 31, FN, 27, {w: bk}); if(n) P.tx(String(n), P.R - 16, P.y + 31, FN, 27, {a: 'right', w: bk}); P.gap(52); P.end(); return; } P.gap(18); P.tx(t, P.M, P.y + 24, FN, 25); var w = P.mw(t, FN, 25), r = n ? P.mw(String(n), FN, 25) + 12 : 0; P.x.fillRect(P.M + w + 12, P.y + 13, P.R - P.M - w - 12 - r, 4); if(n) P.tx(String(n), P.R, P.y + 24, FN, 25, {a: 'right'}); P.gap(36); P.end(); }
 var IN = 62;
 /* اسم الصنف (b38.525): حجمه np وسُمكه nb (x خط العناوين / b تقيل / n عادي) ومايل ni وتوسيع الحروف ns، لكل ورقة لوحدها */
 function nam(P, base){
  var N = P.nm || {}, px = Math.round(base * P.z * (N.np || 1)), f = N.nb === 'b' || N.nb === 'n' ? FT : FN, st = N.nb === 'b' ? px * .062 : N.nb === 'n' ? .6 : null, sp = N.ns ? px * (N.ns > 1 ? .085 : .042) : 0, sk = N.ni ? px * .16 : 0, x = P.x;
  if(N.nb === 'b') sp += px * .02;
  var w = function(s){ return P.mw(s, f, px) + sp * Math.max(0, s.length - 1) + sk; };
  return {px: px, w: w, wrap: function(s, max){ var o = [], l = ''; String(s).split(/\s+/).forEach(function(t){ while(w(t) > max && t.length > 4){ var n = t.length; while(n > 3 && w(t.slice(0, n)) > max) n--; if(l){ o.push(l); l = ''; } o.push(t.slice(0, n)); t = t.slice(n); } var q = l ? l + ' ' + t : t; if(l && w(q) > max){ o.push(l); l = t; } else l = q; }); if(l) o.push(l); return o; },
   tx: function(s, X, Y){ x.save(); if(N.ni) x.transform(1, 0, -.2, 1, .2 * Y, 0); var o = st == null ? {} : {st: st}; if(!sp || /[\u0600-\u06ff]/.test(s)) P.tx(s, X, Y, f, px, o); else { var c = Array.from(s), p = ''; c.forEach(function(ch, i){ P.tx(ch, X + P.mw(p + ch, f, px) - P.mw(ch, f, px) + sp * i, Y, f, px, o); p += ch; }); } x.restore(); }};
 }
 function mod(P, ic, s, X, lab){ var px = Math.round((hand(P) === FP ? 38 : 31) * P.z), s0 = Math.round(px * .78), lh = px + 5, w0 = lab ? P.mw(lab + ' ', FN, px * .72) : 0, first = true, f = hand(P), ln = P.wrap(s, P.R - X - s0 - 12 - w0, f, px); ln.forEach(function(t){ P.gap(lh); if(first){ P.ico(ic, X, P.y - s0 - 1, s0); if(lab) P.tx(lab, X + s0 + 10, P.y - 2, FN, px * .72); first = false; } P.tx(t, X + s0 + 10 + w0, P.y - 3, f, px); }); P.gap(f === FP ? 8 : 4); }
 function strip(P, lab, s){ var px = Math.round(33 * P.z), X = P.M + IN, lw = P.mw(lab, FN, 23) + 22, l = P.wrap(s, P.R - X - lw - 22, FN, px * .92), h = l.length * (px + 5) + 12; P.gap(6); P.box(X + 2, P.y + 2, P.R - X - 4, h, 12); P.box(X, P.y, lw, h + 4, 12, 1); P.tx(lab, X + 11, P.y + h / 2 + 10, FN, 23, {w: 1}); l.forEach(function(t, i){ P.tx(t, X + lw + 12, P.y + px + 3 + i * (px + 5), FN, px * .92); }); P.gap(h + 8); }
 function line(P, x, o){
  var NM = nam(P, 39), px = NM.px, qp = Math.round(Math.min(Math.max(48 * P.z, px * 1.12), 56)), tg = x.tags.slice(), tp = Math.round(25 * P.z), wT = tg.reduce(function(a, t){ return a + P.mw(t, FN, tp) + tp * .8 + 8; }, 0), pr = o.price ? n2(x.price) : '', wp = pr ? P.mw(pr, FT, 26) + 10 : 0, full = P.R - P.M - IN - wp, inl = NM.w(x.t) + wT + 10 <= full, l = NM.wrap(x.t, full), y0 = P.y + 6;
  P.gap(6 + px); P.tx(String(x.q), P.M, y0 + px, FN, qp); if(pr) P.tx(pr, P.R, y0 + px - 2, FT, 26, {a: 'right'}); l.forEach(function(t, i){ if(i) P.gap(px + 3); NM.tx(t, P.M + IN, P.y - 2); }); P.gap(px > 42 ? 8 : 4);
  if(tg.length){ var X = inl ? P.R - wp - wT + 8 : P.M + IN, Y = inl ? y0 + px - tp * 1.12 : P.y + 3; tg.forEach(function(t){ X += P.pill(t, X, Y, tp) + 8; }); if(!inl) P.gap(tp * 1.34 + 6); }
  x.bad.forEach(function(t){ var h = Math.round(38 * P.z); P.box(P.M + IN, P.y + 2, P.R - P.M - IN, h, 10, 1); P.tx('!  ' + t, P.M + IN + 14, P.y + h * .77, FN, Math.round(28 * P.z), {w: 1}); P.gap(h + 6); });
  if(x.pre.length) strip(P, 'PRIMA', x.pre.join(', '));
  if(x.parts){ x.parts.forEach(function(p, i){ var G = nam(P, 33), h = Math.max(Math.round(34 * P.z), G.px), n = x.parts.length, X = P.M + IN; P.gap(h + 6); if(n === 2) P.ico(i ? 'R' : 'L', X, P.y - h + 2, h); else P.tx('1/' + n, X, P.y - 4, FN, 24); var xx = X + (n === 2 ? h + 12 : 52), pl = G.wrap(p.t, P.R - xx); pl.forEach(function(t, k){ if(k) P.gap(h + 4); G.tx(t, xx, P.y - 3); }); if(o.ing && p.ing.length) ing(P, p.ing, xx); if(p.senza.length) mod(P, '-', p.senza.map(cap).join(', '), xx, 'SENZA'); if(p.plus.length) mod(P, '+', p.plus.map(cap).join(', '), xx); if(p.note.length) mod(P, '!', p.note.map(low).join(', '), xx); }); }
  if(x.full && !o.short){ P.gap(Math.round(33 * P.z)); P.tx('COMPLETO', P.M + IN, P.y - 5, FN, Math.round(27 * P.z)); }
  if(x.solo) mod(P, '!', x.solo.join(' + '), P.M + IN, 'SOLO'); if(x.senza.length) mod(P, '-', x.senza.join(', '), P.M + IN, 'SENZA'); if(x.plus.length) mod(P, '+', x.plus.join(', '), P.M + IN); if(o.ing && x.ing.length && !x.solo) ing(P, x.ing, P.M + IN); if(x.note.length) mod(P, '!', x.note.join(', '), P.M + IN);
  if(x.post.length) strip(P, 'DOPO', x.post.join(', ')); P.gap(8); P.end();
 }
 function ing(P, l, X){ var px = Math.round(30 * P.z); P.para(l.map(function(t, i){ return i ? low(t) : t; }).join(', '), X, P.R - X, FT, px, px + 6); P.gap(2); }
 function list(P, A, o){ A.forEach(function(x, i){ if(i){ P.dash(); P.gap(3); } line(P, x, o); }); }
 function cnt(A){ return A.reduce(function(n, x){ return n + x.q; }, 0); }
 function pizzaPart(P, m, o){ if(!m.pz.length) return; P.mk = P.mk || P.y; sec(P, 'PIZZE', cnt(m.pz)); list(P, m.pz, {ing: m.C.ingP, price: o.price}); }
 function kitchenPart(P, m, o, wh){
  if(wh !== 'f' && m.ku.length){ P.mk = P.mk || P.y; sec(P, 'KEBAB E PANINI', cnt(m.ku)); list(P, m.ku, {ing: m.C.ingK, price: o.price}); }
  if(wh !== 'f' && o.own && m.kp.length){ sec(P, 'CARNE SULLA PIZZA', cnt(m.kp)); list(P, m.kp.map(function(x){ return Object.assign({}, x, {pre: [], post: [], tags: x.tags.filter(function(t){ return t !== 'MENU'; }), ing: [], parts: x.parts && x.parts.filter(function(p){ return /kebab|carne/i.test(p.t + p.ing.join()); }).map(function(p){ return Object.assign({}, p, {ing: []}); })}); }), {}); }
  if(wh !== 'k' && m.F.rows.length){ sec(P, 'DA FRIGGERE'); m.F.rows.forEach(function(r){ var px = Math.round(36 * P.z); P.gap(px + 5); P.tx(String(r.n), P.M, P.y - 2, FN, Math.round(43 * P.z)); var l = P.wrap(r.t, P.R - P.M - IN, FN, px); l.forEach(function(t, i){ if(i) P.gap(px + 3); P.tx(t, P.M + IN, P.y - 3, FN, px); }); if(r.s) P.para(r.s, P.M + IN, P.R - P.M - IN, FT, Math.round(27 * P.z), Math.round(33 * P.z)); P.gap(6); P.end(); }); }
 }
 function others(m, s){ var o = [], z = cnt(m.pz), k = cnt(m.ku), f = m.F.rows.reduce(function(n, r){ return n + (/su pizza|dentro/.test(r.t) ? 0 : r.n); }, 0); if(z && s.indexOf('p') < 0) o.push(z + (z > 1 ? ' pizze' : ' pizza')); if(k && s.indexOf('k') < 0) o.push(k + ' kebab/panini'); if(f && s.indexOf('f') < 0) o.push(f + (f > 1 ? ' fritti' : ' fritto')); return o.join(', '); }
 function also(P, s){ if(!s) return; P.gap(8); P.dash(4); P.gap(8); P.para('Con questo ordine: ' + s, P.M, P.R - P.M, FT, 26, 33); P.end(); }
 function pay(P, m){
  var x = P.x, w = P.R - P.M, y0, a, b, s = '', big = ''; P.gap(12); y0 = P.y;
  var ch = !m.paid && !m.pos && m.give > m.net + .004; if(m.paid){ a = 'GIÀ PAGATO'; s = 'non incassare niente'; } else if(m.pos){ a = m.con ? 'PORTA IL POS' : 'PAGA CON CARTA'; big = m.net !== m.tot ? n2(m.net) + ' €' : ''; } else if(ch){ a = 'DAI DI RESTO'; s = 'paga in contanti con ' + n2(m.give).replace(',00', '') + ' €'; big = n2(m.give - m.net) + ' €'; } else { a = m.net > 0 ? 'DA INCASSARE' : 'COPERTO DAI BUONI'; s = m.tx.replace(/(\d)\s*x\s*/g, '$1 × '); big = m.net > 0 && m.net !== m.tot ? n2(m.net) + ' €' : ''; }
  if(m.net !== m.tot && !/buoni/i.test(s)) s = (s ? s + ' · ' : '') + m.tx; var sl = s ? P.wrap(s, big ? 300 : w - 40, FT, 24) : [], h1 = 74, h2 = 54 + sl.length * 29; x.save(); P.rr(P.M + 2, y0 + 2, w - 4, h1 + h2, 22); x.lineWidth = 5; x.stroke(); x.clip(); x.fillRect(P.M, y0 + h1, w, h2 + 6); x.restore();
  P.tx('TOTALE', P.M + 20, y0 + 50, FN, 30); P.tx(n2(m.tot) + ' €', P.R - 20, y0 + 56, FN, 52, {a: 'right'}); P.tx(a, P.M + 20, y0 + h1 + 40, FN, 31, {w: 1}); sl.forEach(function(t, i){ P.tx(t, P.M + 20, y0 + h1 + 70 + i * 29, FT, 24, {w: 1}); }); if(big){ var bp = 46; while(P.mw(big, FN, bp) + P.mw(a, FN, 31) > w - 56 && bp > 26) bp -= 2; P.tx(big, P.R - 20, y0 + h1 + h2 / 2 + 18, FN, bp, {a: 'right', w: 1}); } P.y = y0 + h1 + h2 + 14; P.end();
 }
 function client(P, m){
  if(m.who){ P.gap(4); P.para(m.who, P.M, P.R - P.M, FN, 44, 50); } if(m.o.address){ P.para(String(m.o.address), P.M, P.R - P.M, FN, 33, 41); } if(m.o.phone){ P.para(String(m.o.phone), P.M, P.R - P.M, FN, 34, 44); } P.gap(4); P.end();
 }
 function bagPart(P, m){
  if(m.tb) return; var B = bag(m.X, m.F); if(!B.length) return; sec(P, 'NELLA BORSA'); var W2 = (P.R - P.M) / 2, col = 0, y0 = P.y;
  B.forEach(function(b){ var t = b[0] + ' ' + b[1], wide = P.mw(t, FN, 30) > W2 - 56; if(wide && col){ P.gap(48); col = 0; } var X = P.M + col * W2, Y = P.y; P.x.lineWidth = 5; P.rr(X + 3, Y + 4, 34, 34, 7); P.x.stroke(); if(wide){ P.wrap(t, P.R - P.M - 54, FN, 30).forEach(function(l, i){ if(i) P.gap(36); P.tx(l, X + 50, P.y + 32, FN, 30); }); P.gap(48); } else { P.tx(t, X + 50, Y + 32, FN, 30); if(col){ P.gap(48); col = 0; } else col = 1; } }); if(col) P.gap(48); P.end();
 }
 function drinkPart(P, m, o){
  if(!m.dr.length) return; sec(P, 'BEVANDE', m.dr.reduce(function(n, d){ return n + d.n; }, 0)); m.dr.forEach(function(d){ var pr = o.price && d.price ? n2(d.price) : '', wp = pr ? P.mw(pr, FT, 26) + 10 : 0; P.x.lineWidth = 5; P.rr(P.M + 3, P.y + 4, 34, 34, 7); P.x.stroke(); P.wrap(d.n + ' ' + d.t, P.R - P.M - 54 - wp, FN, 32).forEach(function(l, i){ if(i) P.gap(37); P.tx(l, P.M + 50, P.y + 33, FN, 32); }); if(pr) P.tx(pr, P.R, P.y + 32, FT, 26, {a: 'right'}); P.gap(42); if(d.s) P.para(d.s, P.M + 50, P.R - P.M - 50, FT, 25, 30); P.gap(6); P.end(); });
 }
 function conto(P, m, lst, sh){
  if(lst){ P.gap(6); P.dash(4); P.gap(10); m.X.forEach(function(x){ P.gap(33); P.tx(n2(x.price), P.R, P.y - 7, FT, 26, {a: 'right'}); var t = x.q + ' ' + x.t + (x.tags.length ? ' ' + x.tags.join(' ') : ''), l = P.wrap(t, P.R - P.M - 110, FT, 26); l.forEach(function(s, i){ if(i) P.gap(30); P.tx(s, P.M, P.y - 7, FT, 26); }); if(m.C.det){ var d = (x.parts ? [x.parts.map(function(p){ return p.t; }).join(' / ')] : []).concat(x.solo ? ['solo ' + x.solo.join(' + ')] : [], x.senza.length ? ['senza ' + x.senza.join(', ')] : [], x.all.length ? ['+ ' + x.all.join(', ')] : [], x.bad.map(function(t){ return t.toLowerCase(); })); if(d.length) P.para(d.join(' · '), P.M + 24, P.R - P.M - 130, FT, 22, 26, {st: .5}); } P.end(); }); }
  var V = m.sv, r = []; if(!lst) m.X.forEach(function(x){ var q = {pizza: 'p', panino: 'k', bevanda: 'd', fritto: '?'}[x.k] || 'a'; if(sh.indexOf(q) < 0) r.push([x.q + ' ' + x.t, x.price]); }); if(V.deliv) r.push(['Consegna', V.deliv]); V.extra.forEach(function(e){ r.push([e.why || 'Extra', e.v]); }); V.disc.forEach(function(e){ r.push(['Sconto' + (e.why ? ' ' + e.why : ''), -e.v]); }); r.forEach(function(e){ P.gap(33); P.tx(n2(e[1]), P.R, P.y - 7, FT, 26, {a: 'right'}); P.wrap(e[0], P.R - P.M - 120, FT, 26).forEach(function(s, i){ if(i) P.gap(30); P.tx(s, P.M, P.y - 7, FT, 26); }); }); P.end();
 }
 function qr(P, url, a, b){ try{ var g = E.qrGen(url, 'M'); if(!g || !g.length) return; var n = g.length, s = Math.max(3, Math.floor(150 / n)), Y; P.gap(16); Y = P.y; for(var r = 0; r < n; r++) for(var c = 0; c < n; c++) if(g[r][c]) P.x.fillRect(P.M + 6 + c * s, Y + r * s, s, s); P.wrap(a, P.R - P.M - n * s - 36, FN, 31).forEach(function(t, i){ P.tx(t, P.M + n * s + 30, Y + 40 + i * 36, FN, 31); }); if(b) P.tx(b, P.M + n * s + 30, Y + n * s - 8, FT, 24); P.gap(n * s + 8); P.end(); }catch(e){} }
 function foot(P, m){
  var c = {}; try{ c = bpShop.cfg(); }catch(e){} if(m.C.qrn && m.con && m.o.address) qr(P, 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(bpNavDest(m.o).q), 'Portami dal cliente', ''); if(m.C.qro) qr(P, String(location.href).replace(/[^/]*$/, '') + 'order.html', 'La prossima in due tocchi', 'Inquadra e ordina online');
  P.gap(12); P.tx(String(bpBrandName() || ''), P.M, P.y + 28, FN, 28); if(m.id) P.tx(m.id, P.R, P.y + 28, FT, 24, {a: 'right'}); P.gap(40); var g = ''; try{ g = m.C.gra ? bpShopFooterParts().thanks : ''; }catch(e){} P.para((g ? g + ' ' : '') + 'Documento non fiscale', P.M, P.R - P.M, FT, 21, 27, {st: .5}); P.end();
 }
 function forno(P, m){ if(!m.C.forno || !m.out || !m.pz.length) return; P.gap(4); P.box(P.M + 2, P.y + 2, P.R - P.M - 4, 50, 16); P.tx('Esce dal forno', P.M + 20, P.y + 37, FT, 29); P.tx(m.out, P.R - 20, P.y + 40, FN, 36, {a: 'right'}); P.gap(62); P.end(); }
 /* الورق: كل ورقة بأقسامها وبالترتيب اللي في الإعدادات. الحساسية والملاحظة على كل ورقة دايمًا، والورقة اللي مالهاش شغل في الأوردر ما بتطلعش */
 function sheet(m, x, i){
  use(x); var s = x.s, has = function(k){ return s.indexOf(k) >= 0; }, wk = has('p') || has('k') || has('f'), usr = has('c') || has('t') || has('b') || has('l'), inl = has('l') && (has('p') || has('k')), o = {price: inl, own: !has('p')};
  var A = m.rest.filter(function(z){ return z.k !== 'bevanda' && (usr || z.k !== 'bustina'); }), n = {p: m.pz.length, k: m.ku.length + (has('p') ? 0 : m.kp.length), f: m.F.rows.length, d: m.dr.length, a: A.length, c: 1, t: 1, l: 1, b: m.tb ? 0 : 1}; if(!s.split('').some(function(k){ return n[k]; })) return null;
  var P = Pen(x.z), al = function(){ alert1(P, m); noteBox(P, m.nt); }, was = 0; P.mano = !!x.hn; P.se = x.se; P.nm = x; P.big = x.big; head(P, m, !wk); if(has('p')) forno(P, m); if(s[0] !== 'c') al();
  s.split('').forEach(function(k, j){ var u = 'ctbl'.indexOf(k) >= 0; if(u && !was && j && wk && k !== 'b'){ P.gap(8); P.dash(4); P.gap(8); } was = u; if(k === 'p') pizzaPart(P, m, o); else if(k === 'k' || k === 'f') kitchenPart(P, m, o, k); else if(k === 'd') drinkPart(P, m, o); else if(k === 'a'){ if(A.length){ sec(P, 'ALTRO', cnt(A)); list(P, A, {short: 1, price: inl}); } } else if(k === 'c'){ client(P, m); if(!j) al(); } else if(k === 't') pay(P, m); else if(k === 'b') bagPart(P, m); else conto(P, m, !inl, s); });
  if(usr) foot(P, m); else also(P, others(m, s)); return Object.assign({k: !has('p') && !usr && (has('k') || has('f')) ? 'k' : wk ? 'w' : 'b', i: i}, P.done());
 }
 function pages(m, n, kitOnly, role){
  var S = m.C.pl[n].map(function(x, i){ return [x, i]; }), kit = function(x){ return /[kf]/.test(x.s); }, pure = function(x){ return kit(x) && !/[pctbl]/.test(x.s); };
  if(kitOnly){ var K = S.filter(function(z){ return kit(z[0]); }); if(!K.length) K = [[Object.assign({}, S[0][0], {s: 'kf'}), 0]]; S = K.map(function(z){ return [pure(z[0]) ? z[0] : Object.assign({}, z[0], {s: z[0].s.replace(/[^kfd]/g, '')}), z[1]]; }); }
  else if(role === 'rc'){ var R = S.filter(function(z){ return !pure(z[0]); }); if(R.length) S = R; }
  return S.map(function(z){ return sheet(m, z[0], z[1]); }).filter(Boolean);
 }
 /* صورة الورقة → أوامر الطابعة، كل بلوك لوحده، ومن غير الفاضي اللي على اليمين */
 function toDoc(p){
  var d = DP.newDoc(), dots = Number(DP.cfg.dots) || WD, c = p.c, h = p.h, cuts = p.cuts, s = dots / WD; if(dots !== WD){ c = D.createElement('canvas'); c.width = dots; c.height = Math.ceil(h * s); var q = c.getContext('2d', {willReadFrequently: true}); q.fillStyle = '#fff'; q.fillRect(0, 0, c.width, c.height); q.imageSmoothingQuality = 'high'; q.drawImage(p.c, 0, 0, WD, h, 0, 0, dots, h * s); cuts = cuts.map(function(y){ return Math.round(y * s); }); h = Math.round(h * s); }
  var bpr = dots >> 3, x = c.getContext('2d', {willReadFrequently: true}); d.st({a: 'l'}); d.raw([0x1B, 0x33, 0]);
  for(var i = 0; i + 1 < cuts.length; i++) for(var y0 = cuts[i]; y0 < cuts[i + 1]; y0 += 232){
   var n = Math.min(232, cuts[i + 1] - y0), a = x.getImageData(0, y0, dots, n).data, B = new Uint8Array(bpr * n), mx = 0, y, b, k; for(y = 0; y < n; y++) for(b = 0; b < bpr; b++){ var v = 0; for(k = 0; k < 8; k++) if(a[(y * dots + b * 8 + k) * 4] < 145) v |= 128 >> k; if(v){ B[y * bpr + b] = v; if(b > mx) mx = b; } }
   var w = mx + 1, out = [0x1D, 0x76, 0x30, 0, w & 255, w >> 8, n & 255, n >> 8]; for(y = 0; y < n; y++) for(b = 0; b < w; b++) out.push(B[y * bpr + b]); for(k = 0; k < out.length; k += 8000) d.raw(out.slice(k, k + 8000)); }
  d.raw([0x1B, 0x32]); d.unoK = p.k; return d;
 }
 var FONTS = [FN, FT, FP], RD = 0; function fontsOf(C){ var l = FONTS.slice(); [1, 2, 3, 4].forEach(function(n){ C.pl[n].forEach(function(x){ l = l.concat(need(x)); }); }); return uniq(l, function(f){ return f; }); } function load(C){ return Promise.all(fontsOf(C || cfg()).map(E.load)).then(function(){ RD = FONTS.every(function(f){ return !!E.fam(f); }) ? 1 : 0; return RD; }); }
 function sheets(o){ var d = new Date(o && o.created_at || Date.now()); if(isNaN(d)) d = new Date(); if(d.getHours() < 5) d = new Date(d - 6 * 36e5); return cfg().d[d.getDay()] || 2; }
 /* بيتنادى من orderDoc (086). null = ارجع للتصميم المحفوظ */
 function order(o, items, kitchenOnly, role, F){
  if(!F && (!on() || DP.limit())) return null; if(!RD){ load(); return null; }
  try{
   var C = F && F.C || cfg(); var n = F && F.n || sheets(o), m = model(o, items, C), kit = kitchenOnly || role === 'kit', pg = pages(m, n, kit, role); if(!pg.length) return null;
   var ds = pg.map(toDoc); if(!kit) try{ if(W.bpSala) bpSala.escFoot(ds[ds.length - 1], o); }catch(e){} ds.forEach(function(d){ d.cut(); }); var ks = ds.filter(function(d){ return d.unoK === 'k'; })[0] || null;
   return {rc: ds.filter(function(d){ return d !== ks; })[0] || null, kt: ks, uno: ds, pages: pg, bytes: function(){ var a = ds.map(function(d){ return d.bytes(); }), l = a.reduce(function(z, b){ return z + b.length; }, 0), r = new Uint8Array(l), p = 0; a.forEach(function(b){ r.set(b, p); p += b.length; }); return r; }, parts: function(){ return ds.map(function(d){ return d.bytes(); }); }, preview: function(){ return pg.map(function(p){ return '[UNO ' + p.k + ' · ' + Math.round(p.h / 8) + ' mm]'; }).join('\n'); }};
  }catch(e){ try{ bpWarn(e); }catch(x){} if(F) throw e; return null; }
 }
 [600, 5000].forEach(function(t){ setTimeout(function(){ if(on()) load(); }, t); }); W.addEventListener('focus', function(){ if(on() && !RD) load(); });

 /* ---------- شاشة «الإيصال»: عدد الورق لكل يوم + المضمون + معاينة حقيقية ---------- */
 var ui = null, C0, N, SM = 'mix', busy = 0, ms = '';
 var DY = [[1, 'Lun', 'اتنين'], [2, 'Mar', 'تلات'], [3, 'Mer', 'أربع'], [4, 'Gio', 'خميس'], [5, 'Ven', 'جمعة'], [6, 'Sab', 'سبت'], [0, 'Dom', 'حد']];
 var OP = [['forno', 'Quando esce dal forno', 'وقت الخروج من الفرن', 'consegne: l’ora la calcola il Piano', 'للتوصيل، والوقت من حساب الخطة'], ['forR', 'Anche per il ritiro', 'وللاستلام كمان', 'l’ora del forno sugli ordini da ritirare', 'وقت الفرن على أوردرات الاستلام اللي ليها ميعاد'], ['ingP', 'Ingredienti della pizza', 'مكوّنات البيتزا', 'scritti grandi', 'بخط كبير وواضح'], ['ingK', 'Ingredienti di panini e piadine', 'مكوّنات البانينو والبيادينا', 'quello che va dentro davvero', 'اللي هيتحط فعلًا بس'], ['uni', 'Unisci i piatti uguali', 'اجمع الأصناف اللي زي بعض', '2 Margherita in una riga', '2 Margherita في سطر واحد'], ['det', 'Modifiche sotto il prezzo', 'التعديلات تحت كل سعر', '', ''], ['qrn', 'QR per il navigatore', 'QR يوصّل لعنوان الزبون', 'solo consegne', 'للتوصيل بس'], ['qro', 'QR «ordina online»', 'QR يطلب منه الزبون', '', ''], ['gra', 'Frase di saluto', 'جملة الشكر', '', '']];
 var T = 0;
 function smp(){
  if(SM === 'real'){ var a = (typeof orders !== 'undefined' && orders || []).filter(function(o){ return (itemsByOrder.get(o.id) || []).length; })[0]; if(a) return [a, itemsByOrder.get(a.id)]; SM = 'mix'; }
  var I = function(q, n, p, z){ return {product_name: n, quantity: q, size: z || 'Normale', unit_price: p, line_total: q * p}; }, it = SM === 'pz' ? [I(1, 'Margherita (+ Ben cotta)', 6), I(1, 'Speck Brie', 9)] : SM === 'kb' ? [I(1, 'Menu Panino Kebab (Senza Cipolla)', 8), I(1, 'Piadina Kebab', 5), I(1, 'Patatine Fritte', 3)] : [I(1, 'Diavola (Senza Cipolla, + Patatine, + Ben cotta)', 14, 'Maxi'), I(1, 'Pizza metà metà: ½ Margherita / ½ Patatosa', 8), I(1, 'Menu Panino Kebab (Senza Cipolla)', 8), I(1, 'Piadina Kebab (Senza Insalate, Senza Pomodoro, Senza Cipolla, + Patatine)', 5.5), I(2, 'Patatine Fritte', 3), I(1, 'Crocchette di Patate', 4), I(1, 'Menu Piadina Kebab (+ Fanta)', 8), I(1, 'Coca Grande 1.5L', 3), I(1, 'Birra (Analcolica)', 3)], con = SM === 'mix', t = it.reduce(function(s, x){ return s + x.line_total; }, 0) + (con ? 2 : 0);
  return [{id: 1042, order_type: con ? 'Consegna' : 'Asporto', customer_name: 'Mario Rossi', address: con ? 'Via Garibaldi 12, 2° piano' : '', phone: '333 123 4567', payment_method: 'Contanti', status: 'Nuovo', created_at: new Date().toISOString(), total: t, notes: con ? '[⏰ 20:30] [💶 Paga con ' + (t + 10.5) + ' €] Allergia: arachidi. Citofono rotto, chiamare' : '[⏰ 19:45]'}, con ? it.concat([{product_name: 'Supplemento Consegna', quantity: 1, size: 'Servizio', unit_price: 2, line_total: 2}]) : it];
 }
 function PN(){ return {p: L('Pizze', 'البيتزا'), k: L('Kebab e panini', 'الكباب والسندوتشات'), f: L('Da friggere', 'المقليات'), d: L('Bevande', 'المشاريب'), a: L('Dolci e altro', 'الحلو وغيره'), c: L('Cliente', 'الزبون والعنوان'), t: L('Totale e resto', 'الإجمالي والباقي'), b: L('Nella borsa', 'مراجعة الشنطة'), l: L('Prezzi', 'الأسعار')}; }
 function nmS(x){ var q = PN(), a = x.s.split('').map(function(k){ return q[k]; }); return a.length > 3 ? a.slice(0, 2).join(L(', ', '، ')) + ' +' + (a.length - 2) : a.join(L(', ', '، ')) || L('vuoto', 'فاضية'); }
 function shut(){ if(!ui) return false; ui.remove(); ui = null; return true; }
 function paper(){ var b = ui && ui.querySelector('.pv'), S = smp(), r; if(!b) return; try{ r = order(S[0], S[1], false, '', {C: C0, n: N}); }catch(e){ console.warn('[uno]', e); } var sl = b.scrollLeft; b.textContent = ''; (r ? r.pages : []).forEach(function(p){ var c = D.createElement('canvas'); c.width = WD; c.height = p.h; c.getContext('2d').drawImage(p.c, 0, 0); var f = D.createElement('figure'), t = D.createElement('figcaption'); f.setAttribute('data-un', 'tb'); f.setAttribute('data-v', p.i); if(p.i === T) f.className = 'on'; t.dir = 'auto'; t.textContent = L('Foglio ', 'ورقة ') + (p.i + 1) + ' · ' + Math.round(p.h / 80) + L(' cm', ' سم'); f.appendChild(t); f.appendChild(c); b.appendChild(f); if(p.i === T && p.mk){ var v = ui.querySelector('.nv'), vh = Math.min(260, p.h - p.mk), k = v && D.createElement('canvas'); if(k){ k.width = WD; k.height = vh; k.getContext('2d').drawImage(p.c, 0, p.mk, WD, vh, 0, 0, WD, vh); v.textContent = ''; v.appendChild(k); } } }); b.scrollLeft = sl; if(!r) b.textContent = RD ? L('Niente da stampare con questo esempio', 'مفيش حاجة تتطبع في المثال ده') : L('Carico i caratteri…', 'بيحمّل الخطوط…'); }
 function draw(){
  if(!ui) return; var sc = ui.querySelector('.c'), y = sc ? sc.scrollTop : 0, px = ui.querySelector('.pv') ? ui.querySelector('.pv').scrollLeft : 0, ac = on(), B = function(a, v, o, t){ return '<button type="button" data-un="' + a + '" data-v="' + v + '" class="' + (o ? 'on' : '') + '" aria-pressed="' + !!o + '">' + t + '</button>'; }; ui.dir = L('ltr', 'rtl');
  var A = C0.pl[N], x = A[T = Math.min(T, A.length - 1)], q = PN(), H = function(t){ return '<h4>' + t + '</h4>'; }, miss = 'pkfdt'.split('').filter(function(k){ return !A.some(function(z){ return z.s.indexOf(k) >= 0; }); });
  ui.innerHTML = '<div class="h"><b>🎨 ' + L('Disegna lo scontrino', 'صمّم الوصل') + '</b><button type="button" data-un="x" aria-label="' + L('Chiudi', 'اقفل') + '">✕</button></div><div class="c"><div class="sg">' + B('sm', 'mix', SM === 'mix', L('Misto', 'مشكّل')) + B('sm', 'pz', SM === 'pz', L('Solo pizza', 'بيتزا بس')) + B('sm', 'kb', SM === 'kb', L('Solo kebab', 'كباب بس')) + B('sm', 'real', SM === 'real', L('Vero', 'حقيقي')) + '</div><div class="pv" dir="ltr"></div>' +
   H(L('Quanti fogli?', 'كام ورقة؟')) + '<div class="sg nn">' + [1, 2, 3, 4].map(function(n){ return B('n', n, N === n, n); }).join('') + '</div>' +
   (miss.length ? '<div class="wr">⚠️ ' + L('Non è in nessun foglio: ', 'مش موجود في ولا ورقة: ') + miss.map(function(k){ return q[k]; }).join(L(', ', '، ')) + '</div>' : '') +
   (A.length > 1 ? H(L('Quale foglio sistemi?', 'بتظبط أنهي ورقة؟')) + '<div class="tb">' + A.map(function(z, i){ return B('tb', i, i === T, '<strong>' + (i + 1) + '</strong><small>' + nmS(z) + '</small>'); }).join('') + '</div>' : '') +
   H(L('Cosa c’è scritto', 'مكتوب فيها إيه، وبأنهي ترتيب')) + '<div class="or">' + x.s.split('').map(function(k, i, a){ return '<div><b>' + q[k] + '</b>' + [-1, 1].map(function(u){ return '<button type="button" data-un="mv" data-v="' + i + (u < 0 ? 'u' : 'd') + '"' + (a[i + u] ? '' : ' disabled') + ' aria-label="' + (u < 0 ? L('Su', 'فوق') : L('Giù', 'تحت')) + ' ' + q[k] + '">' + (u < 0 ? '▲' : '▼') + '</button>'; }).join('') + '<button type="button" data-un="rm" data-v="' + k + '" aria-label="' + L('Togli', 'شيل') + ' ' + q[k] + '">✕</button></div>'; }).join('') + '</div><div class="ad">' + ALL.split('').filter(function(k){ return x.s.indexOf(k) < 0; }).map(function(k){ var w = A.map(function(z, i){ return z.s.indexOf(k) >= 0 ? i + 1 : 0; }).filter(Boolean); return '<button type="button" data-un="ad" data-v="' + k + '">＋ ' + q[k] + (w.length ? '<small>' + L('ora nel foglio ', 'دلوقتي في ورقة ') + w.join(L(' e ', ' و')) + '</small>' : '') + '</button>'; }).join('') + '</div>' +
   H(L('Carattere', 'شكل الخط')) + '<div class="ft">' + ST.map(function(z){ return B('st', z[0], x.st === z[0], '<em style="font-family:\'BPRc-' + z[3] + '\',sans-serif">Diavola 2</em><small>' + L(z[1], z[2]) + '</small>'); }).join('') + '</div>' +
   H(L('Scrittura delle modifiche', 'خط الإضافات والشيل')) + '<div class="ft">' + HN.map(function(z){ return B('hn', z[0], x.hn === z[0], z[0] ? '<em style="font-family:\'BPRc-' + z[0] + '\',cursive">senza Cipolla</em>' : '<em style="font-family:\'BPRc-' + sty(x)[4] + '\',sans-serif">senza Cipolla</em><small>' + L('Normale', 'عادي') + '</small>'); }).join('') + '</div>' +
   H(L('Nome della pizza e dei piatti', 'اسم البيتزا والأصناف')) + '<div class="nv" dir="ltr" aria-hidden="true"></div><div class="np"><button type="button" data-un="np" data-v="-1" aria-label="' + L('Più piccolo', 'أصغر') + '"' + (x.np <= .8 ? ' disabled' : '') + '>A−</button><b><bdi>' + Math.round(x.np * 100) + '%</bdi></b><button type="button" data-un="np" data-v="1" aria-label="' + L('Più grande', 'أكبر') + '"' + (x.np >= 1.6 ? ' disabled' : '') + '>A＋</button></div>' +
   '<div class="sg s2">' + [['n', L('Normale', 'عادي'), 400], ['b', L('Grassetto', 'تقيل (Bold)'), 800], ['x', L('Come i titoli', 'زي العناوين'), 0]].map(function(z){ return B('nb', z[0], x.nb === z[0], '<em style="font-family:\'BPRc-' + sty(x)[z[2] ? 4 : 3] + '\',sans-serif;font-weight:' + (z[2] || 400) + (x.ni ? ';font-style:italic' : '') + '">Gigi</em><small>' + z[1] + '</small>'); }).join('') + '</div>' +
   '<div class="sg s2">' + B('ni', 1, x.ni, '<i>' + L('Corsivo', 'مايل (Italic)') + '</i>') + [[0, L('Lettere strette', 'حروف قريبة')], [1, L('Larghe', 'واسعة')], [2, L('Molto larghe', 'واسعة قوي')]].map(function(z){ return B('ns', z[0], x.ns === z[0], z[1]); }).join('') + '</div>' +
   H(L('Titoli delle sezioni', 'عناوين الأقسام')) + '<div class="sg tt">' + [['b', L('Riquadro', 'برواز')], ['n', L('Bianco su nero', 'أبيض على أسود')], ['l', L('Linea', 'خط')]].map(function(z){ return B('se', z[0], x.se === z[0], '<em class="t' + z[0] + '">PIZZE</em><small>' + z[1] + '</small>'); }).join('') + '</div>' +
   H(L('In grande in cima', 'الكبير فوق')) + '<div class="sg">' + B('big', 'h', x.big === 'h', L('L’ora', 'الساعة')) + B('big', 'n', x.big === 'n', L('Il numero', 'رقم الأوردر')) + '</div>' +
   H(L('Grandezza delle scritte', 'حجم الكتابة')) + '<div class="sg">' + [[.88, L('Piccola', 'صغير')], [1, L('Normale', 'عادي')], [1.15, L('Grande', 'كبير')]].map(function(z){ return B('z', z[0], x.z === z[0], z[1]); }).join('') + '</div>' +
   '<button type="button" class="all" data-un="same">' + L('Usa questo stile su tutti i fogli', 'خلّي كل الورق بنفس الشكل ده') + '</button>' +
   H(L('Quanti fogli ogni giorno? Tocca per cambiare', 'كام ورقة كل يوم؟ دوس على اليوم يتغيّر')) + '<div class="dy">' + DY.map(function(d){ return '<button type="button" data-un="d" data-v="' + d[0] + '" class="d' + C0.d[d[0]] + '"><small>' + L(d[1], d[2]) + '</small><b>' + C0.d[d[0]] + '</b></button>'; }).join('') + '</div><button type="button" class="all" data-un="all">' + L('Metti ' + N + (N === 1 ? ' foglio' : ' fogli') + ' tutti i giorni', 'خلّي كل الأيام ' + (N === 1 ? 'ورقة واحدة' : N === 2 ? 'ورقتين' : N + ' ورقات')) + '</button>' +
   H(L('Altre scelte', 'حاجات تانية')) + '<div class="op">' + OP.map(function(o){ return '<button type="button" role="switch" aria-checked="' + !!C0[o[0]] + '" data-un="o" data-v="' + o[0] + '"><span><b>' + L(o[1], o[2]) + '</b>' + (o[3] ? '<small>' + L(o[3], o[4]) + '</small>' : '') + '</span><i class="' + (C0[o[0]] ? 'on' : '') + '"></i></button>'; }).join('') + '</div><button type="button" class="all" data-un="rs">↺ ' + L('Ricomincia dal disegno base', 'ابدأ من الشكل الأساسي') + '</button></div>' +
   '<div class="f"><div class="ms" role="status">' + esc1(ms || (ac ? L('✅ Attivo', '✅ شغّال') : L('Non ancora attivo: prima fai una prova', 'لسه مش شغّال: جرّب تطبعه الأول'))) + (DP.limit() ? ' · ' + L('qui stampi con RawBT: funziona solo dall’app', 'هنا بتطبع بـRawBT: الشكل ده من التطبيق بس') : '') + '</div><div class="g"><button type="button" data-un="t"' + (DP.limit() || busy ? ' disabled' : '') + '>🖨️ ' + L('Prova', 'جرّب') + '</button><button type="button" class="k" data-un="s">' + (ac ? L('Salva', 'احفظ') : L('Usa questo', 'استعمل ده')) + '</button>' + (ac ? '<button type="button" data-un="old">↺ ' + L('Quello di prima', 'رجّع القديم') + '</button>' : '') + '</div></div>';
  paper(); var s2 = ui.querySelector('.c'); if(s2) s2.scrollTop = y; if(px) ui.querySelector('.pv').scrollLeft = px;
 }
 function open(){
  shut(); C0 = cfg(); T = 0; N = C0.d[new Date().getDay()]; ms = ''; ui = D.createElement('div'); ui.id = 'bpUn'; ui.className = 'no-print'; ui.setAttribute('data-noar', '1'); D.body.appendChild(ui); draw(); load().then(paper); ST.concat(HN.slice(1).map(function(x){ return [0, 0, 0, x[0], x[0]]; })).forEach(function(x){ E.load(x[3]); E.load(x[4]); });
  ui.addEventListener('click', function(e){
   var b = e.target.closest('[data-un]'); if(!b || b.disabled) return; var a = b.getAttribute('data-un'), v = b.getAttribute('data-v'); ms = ''; try{ navigator.vibrate && navigator.vibrate(8); }catch(x){}
   if(a === 'x'){ shut(); return; } if(a === 'tb' && +v === T && b.tagName === 'FIGURE') return; var x = C0.pl[N][T];
   if(a === 'sm') SM = v; else if(a === 'n'){ N = +v; T = 0; } else if(a === 'tb') T = +v; else if(a === 'd'){ C0.d[+v] = C0.d[+v] % 4 + 1; N = C0.d[+v]; T = 0; } else if(a === 'all') C0.d = C0.d.map(function(){ return N; }); else if(a === 'o') C0[v] = C0[v] ? 0 : 1;
   else if(a === 'z') x.z = +v; else if(a === 'np') x.np = Math.min(1.6, Math.max(.8, Math.round((x.np + +v * .05) * 100) / 100)); else if(a === 'ni') x.ni = x.ni ? 0 : 1; else if(a === 'ns') x.ns = +v; else if(a === 'nb') x.nb = v; else if(a === 'st' || a === 'hn'){ x[a] = v; load(C0).then(paper); } else if(a === 'se' || a === 'big') x[a] = v; else if(a === 'ad') x.s += v; else if(a === 'rm') x.s = x.s.replace(v, '');
   else if(a === 'mv'){ var i = +v[0], j = v[1] === 'u' ? i - 1 : i + 1, q = x.s.split(''), z = q[i]; q[i] = q[j]; q[j] = z; x.s = q.join(''); } else if(a === 'same'){ [1, 2, 3, 4].forEach(function(n){ C0.pl[n].forEach(function(z){ ['st', 'hn', 'se', 'big', 'z', 'np', 'nb', 'ni', 'ns'].forEach(function(k){ z[k] = x[k]; }); }); }); load(C0).then(paper); } else if(a === 'rs'){ C0 = norm(null); N = 2; T = 0; }
   else if(a === 's'){ var st = ''; try{ st = TC.get('ops.receiptStyle', 'compact'); if(st !== 'uno') localStorage.setItem('bp_uno_prev', st); TC.set('ops.receiptUno', [pack(C0)]); ms = TC.set('ops.receiptStyle', 'uno') === false ? L('Non salvato', 'ما اتحفظش') : '✅ ' + L('Fatto: da ora si stampa così', 'تمام: من دلوقتي بيطبع كده'); }catch(x){ ms = '⚠️ ' + x.message; } }
   else if(a === 'old'){ var p = 'custom'; try{ p = localStorage.getItem('bp_uno_prev') || 'custom'; }catch(x){} TC.set('ops.receiptStyle', p); ms = '↺ ' + L('Rimesso quello di prima', 'رجع القديم'); }
   else if(a === 't'){ var S = smp(), r = order(S[0], S[1], false, '', {C: C0, n: N}); if(r){ busy = 1; ms = L('Stampo…', 'بيطبع…'); draw(); Promise.resolve(DP.sendBytes(r.bytes())).then(function(){ busy = 0; ms = '✅ ' + L('Prova inviata', 'اتبعت للطابعة'); draw(); }, function(x){ busy = 0; ms = '⚠️ ' + (x && x.message || x); draw(); }); return; } }
   draw();
  });
 }
 W.__bpBack && W.__bpBack.push(shut);
 W.bpUno = {on: on, order: order, open: open, cfg: cfg, model: model, load: load, fries: fries, ST: ST, bag: bag, drinks: drinks, allergy: allergy, DEF: norm(null), norm: norm, pack: pack};
})();
