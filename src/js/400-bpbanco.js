/* ===== b38.435 · «Il banco»: شاشة شغل البيتسايولو والكباب والفريتي =====
   شاشة واحدة: شريط مواعيد (كام بالينة وإيه يتجهز) + كل الأوردرات بأكبر خط يساع. شغل المحطة كبير، وباقي الأوردر سطر صغير.
   قراءة وتعليم «خلص» بس، مفيش تعديل في الأوردر. الحفظ بنفس دوال 241 (pz_done / k_done). الشاشات القديمة من ⚙️ (bp_bk_old). */
(function(){
 'use strict';
 if(window.bpBanco) return;
 var D = document, H = D.documentElement, bk = null, stn = 'pizza', sel = '', foc = null, sig = '', tick = 0, seen = null, wake = null, undo = [], gear = false, dlg = null, hold = 0, fresh = {}, shutK = false, prevTab = '';
 function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){} return null; }
 function L(a, b){ return window.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function P(){ return window.__pz; } function h(){ return P() && P().h; }
 function q(i){ return Number(i.quantity || 1) || 1; }
 function buzz(p){ try{ navigator.vibrate && navigator.vibrate(p); }catch(e){} }
 function pad(n){ return (n < 10 ? '0' : '') + n; } function hm(t){ var d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
 function up(s){ return String(s || '').toUpperCase(); }
 function solo(){ return H.classList.contains('bp-solo-pz') ? 'pizza' : (H.classList.contains('bp-solo-k') ? 'cucina' : ''); }
 function js(k){ try{ return JSON.parse(ls(k) || '{}') || {}; }catch(e){ return {}; } }

 /* ---------- قراية الأوردر ---------- */
 function info(i){ var r = {qty: q(i), title: String(i.product_name || ''), base: [], rem: [], add: [], notes: [], other: [], tag: '', gusti: null, solo: false, soloKeep: [], drink: ''}; try{ r = bpDirectPrint.itemInfo(i); }catch(e){} return r; }
 function alg(items, note){ var t = {}, a; try{ a = bpAllergyScan(items, note || ''); a.rows.forEach(function(r){ r.tags.forEach(function(x){ t[up(x)] = 1; }); }); if(a.note) t[up((a.note.match(BP_ALG_RE) || ['Allergia'])[0])] = 1; }catch(e){} return Object.keys(t); }
 function dough(i){ var t = String(i.product_name || '') + ' ' + String(i.notes || i.note || ''); return /senza\s+glutin|gluten|celiac/i.test(t) ? 'sg' : (/integral/i.test(t) || (function(){ try{ return bpIsInt(i.product_name); }catch(e){ return false; } })() ? 'int' : 'nor'); }
 function balls(i){ var w = {}; try{ w = bpWorkCat(i); }catch(e){} if(w.k !== 'pizza') return 0; return q(i) * (/maxi/i.test(String(i.size || '')) ? 3 : 1); }
 function list(){
  var z = P(), x = h(), out = [], now = Date.now(); if(!x) return out;
  x.allOrders().forEach(function(o){
   var s = x.stOf(o); if(s !== 'Nuovo' && s !== 'In preparazione') return; try{ if(getOrderUrgencyMeta(o).type === 'future') return; }catch(e){}
   var its = x.itemsOf(o.id); if(!its.length){ try{ bpKitchenLoadItems(o); }catch(e){} return; }
   its = its.filter(function(i){ try{ return !bpIsSvc(i.product_name); }catch(e){ return true; } }); var note = ''; try{ note = String(splitTimeAndNotes(o.notes).cleanNotes || '').trim(); }catch(e){}
   var A = {o: o, id: String(o.id), note: note, big: [], small: [], ds: x.dest(o)};
   if(stn === 'pizza'){
    if(!z.reqKeys(o).length || z.allDone(o)) return; var pl = x.pzLines(o), dn = x.doneArr(o);
    pl.forEach(function(i, n){ var k = x.lineKey(i, n); A.big.push({i: i, k: k, d: dn.indexOf(k) >= 0, kind: 'pz'}); }); its.forEach(function(i){ if(pl.indexOf(i) < 0) A.small.push(i); });
   } else {
    var K = bpCucinaPlan(its); if(!K.has || z.kDone(o)) return; var kd = js('bp_bk_k')[A.id] || [], used = [];
    [['panino', 'keb'], ['kebabPz', 'kebpz'], ['single', 'fri'], ['otherFr', 'frx'], ['menuFr', 'frm'], ['pzFr', 'frp']].forEach(function(g){ K[g[0]].forEach(function(i){ var k = g[0] + '.' + (i.id != null ? i.id : its.indexOf(i)); A.big.push({i: i, k: k, d: kd.indexOf(k) >= 0, kind: g[1]}); if(!/^(frm|frp)$/.test(g[1])) used.push(i); /* b38.493: بيتزا الكباب بكل تفاصيلها فوق، ما تتكررش تحت */ }); });
    its.forEach(function(i){ if(used.indexOf(i) < 0) A.small.push(i); });
   }
   var tg = x.targetMs(o), cr = o.created_at ? new Date(o.created_at).getTime() : now, lead = A.ds.k === 'dom' ? 10 : 0; A.sub = isNaN(tg.ms) || tg.ms === null;
   A.t = A.sub ? cr : tg.ms; A.lab = A.sub ? L('SUBITO', 'حالاً') : hm(tg.ms); A.key = A.sub ? 'S' : A.lab; A.due = A.sub ? cr + 15 * 6e4 : tg.ms - lead * 6e4; A.min = Math.round((A.due - now) / 6e4);
   A.u = A.min < 0 ? 'late' : (A.min <= 12 ? 'soon' : 'calm'); A.alg = alg(its, note); A.ok = !A.alg.length || (js('bp_bk_alg')[stn + A.id] === A.alg.join()); try{ A.prio = window.bpCc && bpCc.isPrio(o); }catch(e){}
   out.push(A);
  });
  return out.sort(function(a, b){ return a.due - b.due || a.id - b.id; });
 }

 /* ---------- سطر كبير ---------- */
 function chip(c, ic, t){ return '<span class="bk-c ' + c + '">' + ic + ' ' + E(t) + '</span>'; }
 function name(i, r){ if(r.gusti) return E(r.title.replace(/^Pizza /, '')); return E(r.title); }
 function line(A, x, full){
  var i = x.i, r = info(i), n = r.qty, t = name(i, r), c = [], tag = r.tag, ing = '', ki = null, cp = ''; if(x.kind === 'keb' || x.kind === 'kebpz') try{ ki = bpKebInfo(i); cp = ki && ki.cp || ''; }catch(e){}
  if(x.kind === 'frm'){ try{ n = bpMenuUnits(i) || n; }catch(e){} t = L('Patatine', 'بطاطس') + ' <small>' + L('menu', 'مينيو') + ' ' + name(i, r).replace(/^Menu /i, '') + '</small>'; }
  else if(x.kind === 'frp'){ try{ n = krTopFries(i) || n; }catch(e){} t = L('Patatine', 'بطاطس') + ' <small>' + L('sopra', 'فوق') + ' ' + name(i, r) + '</small>'; }
  else {
   if(x.kind === 'kebpz' && !ki) t += ' <small>' + L('carne', 'لحمة') + '</small>';
   if(tag) c.push(chip('tg', '', tag)); var sg = r.add.concat(r.rem, r.other, r.notes).filter(function(m){ return /glutin|lattos/i.test(m); });
   if(r.solo) c.push(chip('no', '🥩', L('SOLO CARNE', 'لحمة بس') + (r.soloKeep && r.soloKeep.length ? ' + ' + up(r.soloKeep.join(', ')) : '')));
   alg([i]).forEach(function(m){ c.push(chip('al', '⚠️', m)); });
   var sz = r.solo ? [] : r.rem.filter(function(m){ return !/glutin|lattos/i.test(m); }); if(sz.length) c.push(chip('no', '🚫', L('SENZA ', 'من غير ') + sz.map(up).join(' · ')));
   if(r.gusti) r.gusti.parts.forEach(function(g, k){ c.push('<span class="bk-g"><b>' + (k + 1) + '</b> ' + E(g.name) + (full && g.ing ? '<small>' + E(g.ing) + '</small>' : '') + (g.mods || []).map(function(m){ return /^senza/i.test(m) ? chip('no', '🚫', up(m)) : chip('ex', '➕', up(String(m).replace(/^\+\s*/, ''))); }).join('') + '</span>'); });
   var pre = [], post = []; if(x.kind === 'pz') try{ pre = bpPreFo.ofOrderItem(i); post = bpPB.ofOrderItem(i); }catch(e){} var po = post.map(up);
   r.add.forEach(function(m){ if(!/glutin|lattos/i.test(m) && po.indexOf(up(m)) < 0) c.push(chip('ex', '➕', up(m))); });
   if(pre.length) c.push(chip('pre', '🔥', L('PRIMA: ', 'قبل: ') + pre.join(', '))); if(post.length) c.push(chip('post', '🌿', L('DOPO: ', 'بعد: ') + post.map(function(m){ return r.add.map(up).indexOf(up(m)) >= 0 ? '➕' + up(m) : m; }).join(', ')));
   var tf = 0; if(x.kind === 'pz') try{ tf = krTopFries(i); }catch(e){} if(tf) c.push(chip('fr', '🍟', L('PATATINE SOPRA', 'بطاطس فوقها') + ' ×' + tf));
   r.notes.concat(r.other).forEach(function(m){ if(!/glutin|lattos/i.test(m)) c.push(chip('nt', '📝', String(m).replace(/^nota:\s*/i, ''))); });
   ing = ki ? ki.ing.join(' · ') : r.base && r.base.length && !r.gusti ? r.base.join(' · ') : ''; if(ing && ing.toLowerCase().trim() === String(r.title || '').toLowerCase().trim()) ing = ''; /* نفس الاسم مرتين */
  }
  var tb = ''; return ('<div role="button" class="bk-l' + (x.d ? ' dn' : '') + '" data-b="ln" data-o="' + E(A.id) + '" data-k="' + E(x.k) + '"><em>' + n + '</em><span><b>' + t + (cp ? ' <span class="bk-cp">(' + cp + ')</span>' : '') + '</b>' + (c.length ? '<span class="bk-cs">' + c.join('') + '</span>' : '') + (ing && (ki || full || ls('bp_bk_ing') === '1') ? '<small class="bk-i">' + E(ing) + '</small>' : '') + '</span>' + (tb = tbtn(A, x)) + '<i class="bk-ck">✓</i></div>').replace('class="bk-l', 'class="bk-l' + (tb ? ' tb' : ''));
 }
 /* b38.534: ▶ جنب كل مقليات (ومع كل بيتزا عند البيتزايولو): يشغّل تايمرها ويعلّم إن الأوردر بدأ. وهو شغال = العدّاد نفسه */
 function rf(A, x){ return A.id + '|' + x.k + '|' + stn; }
 function hasT(x){ return !x.d && !!window.bpForno && !!bpForno.of && (stn === 'pizza' ? x.kind === 'pz' : true); }
 function tinfo(x){ var r = info(x.i); return bpForno.of(r.title, String(x.i.size || r.tag || ''), x.kind); }
 function tbtn(A, x){ if(!hasT(x)) return ''; var t = bpForno.by(rf(A, x)); if(t) return '<button type="button" class="bk-ft on" data-b="fton" aria-label="' + L('Timer in corso', 'التايمر شغال') + '"><b data-tftt="' + t.id + '">⏲️</b></button>'; var z = tinfo(x); return '<button type="button" class="bk-ft" data-b="ft" data-o="' + E(A.id) + '" data-k="' + E(x.k) + '" aria-label="' + L('Avvia il timer', 'شغّل التايمر') + '"><i>▶</i><b>' + bpForno.tm(z.s) + '</b></button>'; }
 function began(l){ l.forEach(function(A){ var o = ord(A.id); if(o && h().stOf(o) === 'Nuovo') try{ Promise.resolve(updateOrderStatus(o.id, 'In preparazione')).catch(function(){}); }catch(e){} }); }
 function nextT(k){ if(!bk) return null; var l = list(), i, j, A, x; for(i = 0; i < l.length; i++){ A = l[i]; if(!A.ok) continue; for(j = 0; j < A.big.length; j++){ x = A.big[j]; if(hasT(x) && !bpForno.by(rf(A, x)) && tinfo(x).k === k){ (function(B){ setTimeout(function(){ began([B]); paint(); }, 0); })(A); return {ref: [rf(A, x)], no: '#' + A.id, ls: names([{A: A, x: x}])}; } } } return null; }
 /* b38.535: حالة أوردر عند أي محطة (من غير ما الشاشة تتغيّر)، وتشغيل سطور بالـref: لـ486 */
 function at(st, fn){ var s0 = stn; stn = st; try{ return fn(); }finally{ stn = s0; } }
 function status(id, st){ return at(st, function(){ var A = list().filter(function(a){ return a.id === String(id); })[0], o = {wait: [], end: 0}; if(A) A.big.forEach(function(x){ if(!hasT(x)) return; var r = rf(A, x), t = bpForno.by(r); if(t) o.end = Math.max(o.end, t.end); else o.wait.push({ref: r, kind: x.kind, t: tinfo(x)}); }); return o; }); }
 function runRefs(refs){ if(!refs.length) return; var st = refs[0].split('|')[2]; at(st, function(){ var m = {}, o = []; list().forEach(function(A){ A.big.forEach(function(x){ if(refs.indexOf(rf(A, x)) < 0 || !hasT(x)) return; var k = tinfo(x).k; if(!m[k]){ m[k] = []; o.push(m[k]); } m[k].push({A: A, x: x}); }); }); o.forEach(runT); }); paint(); }
 /* التفرينة كلها: تايمر واحد لكل اللي وقتهم واحد، والعدّاد بيبان على كل بيتزا */
 function wait(A){ return A.big.filter(function(x){ return hasT(x) && !bpForno.by(rf(A, x)); }); }
 function runAll(l){ var m = {}, o = []; l.forEach(function(z){ var s = tinfo(z.x).s; if(!m[s]){ m[s] = []; o.push(m[s]); } m[s].push(z); }); var bad = l.filter(function(z){ return !z.A.ok; })[0]; if(bad) return ask(bad.A, function(){ runAll(l.map(function(z){ return {A: list().filter(function(a){ return a.id === z.A.id; })[0] || z.A, x: z.x}; })); }); o.forEach(runT); }
 function allB(A){ if(stn !== 'pizza') return ''; var w = wait(A); if(w.length < 2) return ''; var n = 0, s = {}; w.forEach(function(x){ n += q(x.i); s[tinfo(x).s] = 1; }); s = Object.keys(s); return '<button type="button" class="bk-all" data-b="ftall" data-o="' + E(A.id) + '"><i>🔥</i><span>' + L('Tutte in forno', 'كله في الفرن') + ' · ' + n + '</span><b>▶' + (s.length === 1 ? ' ' + bpForno.tm(Number(s[0])) : '') + '</b></button>'; }
 /* b38.542: أسماء وأعداد اللي في التايمر عشان ينده عليهم واحد واحد */
 function names(l){ var m = {}, o = []; l.forEach(function(w){ var x = w.x, fr = /^fr/.test(x.kind), t = fr ? 'Patatine' : String(info(x.i).title || '').replace(/^Menu (?:Pizza )?/i, '').trim(), n = q(x.i); if(fr) try{ n = (x.kind === 'frm' ? bpMenuUnits(x.i) : krTopFries(x.i)) || n; }catch(e){} if(!t) return; if(!m[t]){ m[t] = [t, 0]; o.push(m[t]); } m[t][1] += n; }); return o; }
 /* b38.557 · 🔥 شريط الفرن (البيتزايولو): علّم أوردر أو اتنين أو تلاتة، ودوسة واحدة = تايمر واحد لكل بيتزاتهم. بيتزا لوحدها: ▶ اللي جنبها زي ما هو */
 var OV = {o: {}, m: 0, s: 180, at: 0};
 function ovL(){ return list().filter(function(A){ return wait(A).length; }); }
 function ovN(A){ return wait(A).reduce(function(n, x){ return n + q(x.i); }, 0); }
 function ovSel(l){ var on = l.filter(function(A){ return OV.o[A.id]; }); if(!on.length && l.length && !OV.m) on = [l[0]]; return on; }
 function ovNum(A){ return '#' + A.id; }
 function ovBar(){
  var e = bk.querySelector('.bk-ov'), l = stn === 'pizza' ? ovL() : []; bk.classList.toggle('ov-on', !!l.length); if(!l.length){ if(e) e.remove(); OV.o = {}; OV.m = 0; return; }
  if(!e){ e = D.createElement('div'); e.className = 'bk-ov'; e.innerHTML = '<div class="ov-l"></div><div class="ov-g"></div>'; bk.querySelector('.bk-bd').after(e); }
  var on = ovSel(l), n = on.reduce(function(a, A){ return a + ovN(A); }, 0), all = on.length === l.length, a = e.firstChild, b = e.lastChild,
   h = l.slice(0, 12).map(function(A){ var y = on.indexOf(A) >= 0; return '<button type="button" class="' + (y ? 'on ' : '') + A.u + '" data-b="ovp" data-o="' + E(A.id) + '" aria-pressed="' + y + '"><i>' + (y ? '✓' : '+') + '</i><b><bdi>' + E(ovNum(A)) + '</bdi></b><span>' + ovN(A) + '🍕</span><small><bdi>' + E(A.lab) + '</bdi></small></button>'; }).join('') + (l.length > 1 ? '<button type="button" class="al' + (all ? ' on' : '') + '" data-b="ova"><b>🔗 ' + L('Tutti', 'الكل') + '</b></button>' : ''),
   g = '<button type="button" data-b="ovt" data-v="-30" aria-label="−30″"><bdi dir="ltr">−30″</bdi></button><button type="button" data-b="ovt" data-v="30" aria-label="+30″"><bdi dir="ltr">+30″</bdi></button><button type="button" class="go" data-b="ovg"' + (n ? '' : ' disabled') + '><i>🔥</i><span>' + (n ? '<u>' + n + '🍕</u> <em>' + L('In forno', 'في الفرن') + '</em>' : L('Scegli l’ordine', 'اختار الأوردر')) + '</span><b><bdi dir="ltr">' + Math.floor(OV.s / 60) + ':' + ('0' + OV.s % 60).slice(-2) + '</bdi></b></button>';
  if(a.__h !== h){ var sl = a.scrollLeft; a.__h = h; a.innerHTML = h; a.scrollLeft = sl; } if(b.__h !== g){ b.__h = g; b.innerHTML = g; }
 }
 function ovGo(){ if(Date.now() - OV.at < 900) return; var on = ovSel(ovL()), l = []; if(!on.length) return; var bad = on.filter(function(A){ return !A.ok; })[0]; if(bad) return ask(bad, ovGo); on.forEach(function(A){ wait(A).forEach(function(x){ l.push({A: A, x: x}); }); }); var s = OV.s; OV.at = Date.now(); OV.o = {}; OV.m = 0; OV.s = 180; buzz([20, 40, 30]); runT(l, s); }
 function ovTap(a, i, v){ if(a === 'ovg') return ovGo(); buzz(10); var l = ovL(); if(a === 'ovt') OV.s = Math.max(30, Math.min(1200, OV.s + Number(v))); else { var on = ovSel(l), o = {}; if(a === 'ova'){ if(on.length < l.length) l.forEach(function(A){ o[A.id] = 1; }); } else { on.forEach(function(A){ o[A.id] = 1; }); if(o[i]) delete o[i]; else o[i] = 1; } OV.o = o; OV.m = 1; } ovBar(); }
 function runT(l, sF){ /* [{A, x}] بنفس التايمر */ var bad = l.filter(function(z){ return !z.A.ok; })[0]; if(bad) return ask(bad.A, function(){ runT(l.map(function(z){ return {A: list().filter(function(a){ return a.id === z.A.id; })[0] || z.A, x: z.x}; }), sF); }); var z = tinfo(l[0].x), one = l.length === 1; if(sF) z = Object.assign({}, z, {s: sF}); var pz = !one && stn === 'pizza', id1 = l.every(function(q){ return q.A.id === l[0].A.id; }) ? '#' + l[0].A.id : '', cn = l.reduce(function(a, w){ return a + q(w.x.i); }, 0); bpForno.start(pz ? 'pzn' : z.k, one ? z.nm : '', z.s, {ref: l.map(function(w){ return rf(w.A, w.x); }), ph: one ? z.ph : null, ls: names(l), no: ((one ? '' : '×' + cn + ' ') + id1).trim()}); began(l.map(function(q){ return q.A; })); paint(); }
 /* كل اللي مستني بنفس التايمر، لملخص «دلوقتي»: دوسة واحدة للكل */
 function batch(ids){ var m = {}, o = []; list().forEach(function(A){ if(ids.indexOf(A.id) < 0) return; A.big.forEach(function(x){ if(!hasT(x)) return; var t = bpForno.by(rf(A, x)), z = tinfo(x), k = t ? 't' + t.id : stn === 'pizza' ? 's' + z.s : z.k + (z.k === 'alt' ? z.nm : ''), g = m[k]; if(!g){ g = m[k] = {k: k, t: t, z: z, n: 0, l: []}; o.push(g); } var n = q(x.i); try{ if(x.kind === 'frm') n = bpMenuUnits(x.i) || n; else if(x.kind === 'frp') n = krTopFries(x.i) || n; }catch(e){} g.n += n; g.l.push({A: A, x: x}); }); }); return o; }
 async function tickT(refs){ for(var i = 0; i < refs.length; i++){ var p = refs[i].split('|'), s0 = stn, r = null; stn = p[2]; try{ var A = list().filter(function(a){ return a.id === p[0]; })[0], x = A && A.big.filter(function(b){ return b.k === p[1]; })[0]; if(x && !x.d && (/^(fr|pz)/.test(x.kind) || /^(pia|pne)$/.test(tinfo(x).k))){ /* البانينو والبيادينا بيخشوا الفرن بعد ما يتعبّوا: طلعوا = خلصوا. لحمة الكباب والبرجر لأ */ if(bk) r = tap(p[0], p[1]); else if(stn === 'pizza'){ if(A.big.filter(function(b){ return !b.d; }).length > 1) P().toggle(p[0], p[1]); } else setK(p[0], (js('bp_bk_k')[p[0]] || []).concat([p[1]])); } }catch(e){ console.warn('[banco] tick', e); } stn = s0; paint(); if(r) await r; } }
 function rest(A){ if(!A.small.length) return ''; return '<div class="bk-r"><i>＋</i> ' + '<u>' + L('Il resto dell’ordine', 'باقي الأوردر') + '</u> ' + A.small.map(function(i){ var r = info(i), a = r.rem.map(function(m){ return '<i class="no">senza ' + E(m) + '</i>'; }).concat(r.add.map(function(m){ return '<i class="ex">+ ' + E(m) + '</i>'; })); return '<span><b>' + r.qty + '</b> ' + E(r.title) + (r.tag ? ' ' + E(r.tag) : '') + (a.length ? ' <small>' + a.join(' ') + '</small>' : '') + '</span>'; }).join(' ') + '</div>'; }
 function left(A){ return A.sub ? (A.min < 0 ? '+' + (15 - A.min) : (15 - A.min)) + '′' : (A.min < 0 ? L('tardi ', 'متأخر ') + (-A.min) + '′' : L('tra ', 'بعد ') + (A.min > 90 ? Math.round(A.min / 60) + 'h' : A.min + '′')); }
 function head(A){ var nm = String(A.o.customer_name || '').trim().split(' ')[0]; return '<div class="bk-h"><b>' + A.lab + '</b><span class="bk-m" data-m="' + E(A.id) + '">' + left(A) + '</span><span class="bk-d">' + A.ds.ico + (A.ds.k === 'tav' || A.ds.k === 'plat' ? ' ' + E(A.ds.lab) : '') + '</span><span class="bk-id">' + (A.prio ? '⭐ ' : '') + '#' + E(A.id) + (A.ds.k === 'tav' ? '' : nm && nm !== 'Cliente' ? ' · ' + E(nm) : ' · <b class="bk-no">' + E(bpNm(A.o)) + '</b>') + '</span></div>'; }
 function banner(A){ return A.alg.length ? '<button type="button" class="bk-al' + (A.ok ? ' ok' : '') + '" data-b="alg" data-o="' + E(A.id) + '">' + (A.ok ? '✓' : '⚠️') + ' ' + E(A.alg.join(' · ')) + (A.ok ? '' : '<small>' + L('tocca e conferma', 'دوس وأكّد') + '</small>') + '</button>' : ''; }
 function card(A){ var all = A.big.every(function(x){ return x.d; }); return '<article class="bk-o ' + A.u + (fresh[A.id] && Date.now() - fresh[A.id] < 8000 ? ' new' : '') + '" data-b="open" data-o="' + E(A.id) + '">' + head(A) + banner(A) + allB(A) + '<div class="bk-ls">' + A.big.map(function(x){ return line(A, x, false); }).join('') + '</div>' + (A.note ? '<div class="bk-n">📝 ' + E(A.note) + '</div>' : '') + rest(A) + (all ? '<button type="button" class="bk-ok" data-b="ok" data-o="' + E(A.id) + '">✓ ' + L('Pronto', 'خلص') + '</button>' : '') + '</article>'; }
 function cnt(A){ return A.big.reduce(function(n, x){ return n + (x.d ? 0 : (x.kind === 'frm' ? 1 : 1) * q(x.i)); }, 0); }
 function mini(A){ return '<button type="button" class="bk-mi ' + A.u + '" data-b="open" data-o="' + E(A.id) + '"><b>' + A.lab + '</b><span>' + cnt(A) + (stn === 'pizza' ? '🍕' : '🥙') + (A.alg.length ? ' ⚠️' : '') + '</span><small>#' + E(A.id) + ' ' + A.ds.ico + '</small></button>'; }

 /* ---------- المواعيد: كام بالينة وإيه يتجهز ---------- */
 function sum(a){
  var r = {b: {nor: 0, int: 0, sg: 0}, mx: 0, n: 0, pre: {}, post: {}, keb: 0, pan: 0, pia: 0, box: 0, kpz: 0, fri: 0, frx: {}}; function ad(m, k, n){ k = String(k); m[k] = (m[k] || 0) + n; }
  a.forEach(function(A){ A.big.forEach(function(x){ if(x.d) return; var i = x.i, n = q(i);
   if(x.kind === 'pz'){ r.n += n; var bl = balls(i); r.b[dough(i)] += bl; if(bl > n) r.mx += n; try{ bpPreFo.ofOrderItem(i).forEach(function(m){ ad(r.pre, m, n); }); bpPB.ofOrderItem(i).forEach(function(m){ ad(r.post, m, n); }); }catch(e){} }
   else if(x.kind === 'keb'){ var w = {}; try{ w = bpWorkCat(i); }catch(e){} r.n += n; if(w.box) r.box += n; else if(/piadin|durum/i.test(i.product_name)) r.pia += n; else r.pan += n; }
   else if(x.kind === 'kebpz'){ r.n += n; r.kpz += n; } else if(x.kind === 'fri'){ r.n += n; r.fri += n; } else if(x.kind === 'frm'){ try{ r.fri += bpMenuUnits(i) || n; }catch(e){ r.fri += n; } } else if(x.kind === 'frp'){ try{ r.fri += krTopFries(i) || n; }catch(e){ r.fri += n; } }
   else { r.n += n; ad(r.frx, info(i).title, n); } }); }); return r;
 }
 function T(n, ic, t, c){ return n ? '<div class="bk-b ' + (c || '') + '"><i>' + ic + '</i><b>' + n + '</b><span>' + t + '</span></div>' : ''; }
 function pr(m){ return Object.keys(m).sort(function(a, b){ return m[b] - m[a]; }).slice(0, 12).map(function(k){ return '<span><b>' + m[k] + '</b> ' + E(k) + '</span>'; }).join(''); }
 function stock(b){ var o = ''; try{ (window.bpInvApi ? bpInvApi.list() : []).forEach(function(i){ var n = String(i.name || ''); if(!/^impasto\b/i.test(n) && !/^senza glutine$/i.test(n.trim())) return; var t = /glutin/i.test(n) ? 'sg' : (/integral/i.test(n) ? 'int' : (/pizza/i.test(n) ? 'nor' : '')); var have = Number(i.stock) || 0; if(t && b[t] && have < b[t]) o += '<span class="bad">⚠️ ' + E(n) + ': ' + L('ne hai ', 'عندك ') + have + '</span>'; }); }catch(e){} return o; }
 function tray(a){
  var s = sum(a), t = '';
  if(stn === 'pizza'){ t = '<div class="bk-bs">' + T(s.b.nor, '⚪', L('palline', 'بالينة')) + T(s.b.int, '🌾', L('integrali', 'إنتجرالي'), 'int') + T(s.b.sg, '⚠️', L('senza glutine', 'من غير جلوتين'), 'sg') + (s.mx ? '<div class="bk-b mx"><i>🍕</i><b>' + s.mx + '</b><span>maxi (×3)</span></div>' : '') + '</div>'; var a1 = pr(s.pre), a2 = pr(s.post); t += (a1 ? '<div class="bk-pr pre"><u>🔥 ' + L('Prima', 'قبل الفرن') + '</u>' + a1 + '</div>' : '') + (a2 ? '<div class="bk-pr post"><u>🌿 ' + L('Dopo', 'بعد الفرن') + '</u>' + a2 + '</div>' : '') + stock(s.b); }
  else { t = '<div class="bk-bs">' + T(s.pan, '🥙', L('panini', 'بانينو')) + T(s.pia, '🌯', L('piadine', 'بيادينا')) + T(s.box, '🥡', L('box', 'بوكس')) + T(s.kpz, '🍕', L('carne pizza', 'لحمة لبيتزا')) + T(s.fri, '🍟', L('patatine', 'بطاطس'), 'int') + '</div>'; var a3 = pr(s.frx); if(a3) t += '<div class="bk-pr pre"><u>🍤 ' + L('Fritti', 'مقليات') + '</u>' + a3 + '</div>'; }
  return t;
 }
 function strip(all){
  var g = {}, k = []; all.forEach(function(A){ if(!g[A.key]){ g[A.key] = []; k.push(A.key); } g[A.key].push(A); }); if(sel && !g[sel]) sel = '';
  return '<button type="button" class="bk-t' + (sel ? '' : ' on') + '" data-b="tm" data-v=""><b>' + L('Tutti', 'الكل') + '</b><span>' + all.reduce(function(n, A){ return n + cnt(A); }, 0) + (stn === 'pizza' ? ' 🍕' : ' 🥙') + '</span></button>' + k.map(function(x){ var a = g[x], u = a.some(function(A){ return A.u === 'late'; }) ? 'late' : a[0].u; return '<button type="button" class="bk-t ' + u + (sel === x ? ' on' : '') + '" data-b="tm" data-v="' + E(x) + '"><b>' + a[0].lab + '</b><span>' + a.reduce(function(n, A){ return n + cnt(A); }, 0) + (stn === 'pizza' ? ' 🍕' : ' 🥙') + (a.some(function(A){ return A.alg.length; }) ? ' ⚠️' : '') + '</span></button>'; }).join('');
 }

 /* ---------- رسم + أكبر خط يساع ---------- */
 /* b38.551 · الوضع السهل: أوردر واحد على الشاشة، والتجهيز والتشيك سؤال بسؤال. على الجهاز ده بس (bp_bk_ez) */
 function ez(){ return ls('bp_bk_ez') === '1'; }
 function k0(){ return Math.max(.7, Math.min(1.6, parseFloat(ls('bp_bk_fs')) || 1)); }
 function fit(box, el, w, max, min, ex, q){ var W = box.clientWidth - 20, Hh = box.clientHeight - 10 - (ex || 0), f, k = k0(), F = [], lo, hi, mid, best = -1;
  /* b38.569: كان بيجرّب 12 مقاس واحد واحد لكل محاولة. دلوقتي: لو أصغر مقاس مش سايع يطلع على طول، وإلا بحث بالنص (4 تجارب) */
  el.style.setProperty('--f', (min * k).toFixed(2)); el.style.columnCount = String(Math.max(1, Math.floor(W / (w * min * k)))); if(el.scrollHeight > Hh) return false; if(q) return true;
  function tr(f){ el.style.setProperty('--f', (f * k).toFixed(2)); el.style.columnCount = String(Math.max(1, Math.min(el.__n || 9, Math.floor(W / (w * f * k))))); return el.scrollHeight <= Hh; }
  for(f = max; f > min; f -= .1) if(!(w * f * k > W && f > 1.05)) F.push(f); lo = 0; hi = F.length - 1; while(lo <= hi){ mid = (lo + hi) >> 1; if(tr(F[mid])){ best = mid; hi = mid - 1; } else lo = mid + 1; }
  if(best >= 0) tr(F[best]); else { el.style.setProperty('--f', (min * k).toFixed(2)); el.style.columnCount = String(Math.max(1, Math.floor(W / (w * min * k)))); } return true; }
 var ezSaid = '';
 function paint(){
  if(!bk) return; var all = list(), top = bk.querySelector('.bk-top'), so = solo();
  bk.dir = L('ltr', 'rtl'); bk.setAttribute('data-th', ls('bp_bk_th') || 'light'); bk.className = 'no-print s-' + stn + (ez() ? ' ez' + (all.length ? ' has' : '') : '');
  top.innerHTML = (so ? '<b class="bk-ti">' + (stn === 'pizza' ? '🍕 ' + L('Pizzaiolo', 'البيتسايولو') : '🥙 ' + L('Kebab e fritti', 'كباب وفريتي')) + '</b>' : '<div class="bk-sg"><button type="button" data-b="st" data-v="pizza" class="' + (stn === 'pizza' ? 'on' : '') + '">🍕 <span>' + L('Pizze', 'بيتزا') + '</span></button><button type="button" data-b="st" data-v="cucina" class="' + (stn === 'cucina' ? 'on' : '') + '">🥙 <span>' + L(innerWidth < 620 ? 'Kebab' : 'Kebab e fritti', 'كباب وفريتي') + '</span></button></div>') +
   (ez() ? '<span class="bk-ezn">' + (all.length ? L('In attesa: ', 'مستني: ') + all.length : '✓') + '</span>' : '') + '<b class="bk-clk">' + hm(Date.now()) + '</b><button type="button" class="bk-ib' + (ls('bp_bk_voice') === '1' ? ' on' : '') + '" data-b="vo" aria-label="' + L('Voce', 'الصوت') + '">' + (ls('bp_bk_voice') === '1' ? '🔊' : '🔇') + '</button>' + (window.bpForno ? '<button type="button" class="bk-ib' + (bpForno.count() ? ' on' : '') + '" data-b="tmr" aria-label="' + L('Timer', 'التايمر') + '">⏲️</button>' : '') + (window.bpCheck ? '<button type="button" class="bk-ib ck' + (bpCheck.pending(stn) ? ' todo' : '') + '" data-b="chk" aria-label="' + L('Impasto e controllo', 'العجين والتشيك') + '">📋</button>' : '') + (undo.length ? '<button type="button" class="bk-ib" data-b="un" aria-label="Annulla">↩️</button>' : '') + '<button type="button" class="bk-ib" data-b="gear" aria-label="⚙️">⚙️</button>' + (so ? '' : '<button type="button" class="bk-ib" data-b="x" aria-label="✕">✕</button>');
  var S = bk.querySelector('.bk-ts'), sl = S.scrollLeft; S.innerHTML = all.length ? strip(all) : ''; S.scrollLeft = sl; var a = sel ? all.filter(function(A){ return A.key === sel; }) : all;
  try{ window.bpRadar && bpRadar.paint(bk, stn, !!a.length); }catch(e){ console.warn('[radar]', e); } /* b38.496 */
  var tr = bk.querySelector('.bk-tr'); tr.innerHTML = (a.length ? tray(a) : '') + (window.bpScorte ? bpScorte.pill(stn) : ''); tr.classList.toggle('big', !!sel);
  try{ ovBar(); }catch(e){ console.warn('[forno] barra', e); }
  var B = bk.querySelector('.bk-bd'); try{ var sm = innerWidth < 620 || innerHeight < 500, rd = bk.querySelector('#bpRd'); if(sm !== (tr.parentNode === B)) sm ? B.appendChild(tr) : bk.insertBefore(tr, B); if(rd && sm !== (rd.parentNode === B)) sm ? B.appendChild(rd) : bk.querySelector('.bk-top').after(rd); }catch(e){} /* b38.560: على التليفون الأوردرات الأول، والملخص والرادار تحتهم */
  var G = B.querySelector('.bk-gr'), M = B.querySelector('.bk-ms'), sc = B.scrollTop; M.innerHTML = '';
  if(!a.length){ var RD = ''; try{ RD = window.bpRadar ? bpRadar.big(stn) : ''; }catch(e){ console.warn('[radar]', e); }
   G.innerHTML = '<div class="' + (RD ? 'bk-rdw' : 'bk-em') + '">' + (RD ? '<div class="rd-now">✓ ' + L('Adesso niente da fare: ecco cosa arriva', 'مفيش حاجة تتعمل دلوقتي، ده اللي جاي') + '</div>' + RD : '<i>' + (stn === 'pizza' ? '🍕' : '🥙') + '</i><b>' + L('Tutto fatto!', 'كله خلص!') + '</b><small>' + L('I nuovi ordini arrivano qui da soli', 'الأوردرات الجديدة هتظهر هنا لوحدها') + '</small>') + (ez() && window.bpDomande ? '<button type="button" class="bk-ezq" data-b="dmd">🙋 ' + L('Prepariamo, una cosa alla volta', 'نجهّز الحاجة، واحدة واحدة') + '</button>' : window.bpCheck ? '<button type="button" class="bk-cb" data-b="chk">📋 ' + (stn === 'pizza' ? L('Impasto e controllo della roba', 'العجين وتشيك الحاجة') : L('Controllo della roba', 'تشيك الحاجة')) + '</button>' : '') + '</div>'; G.style.columnCount = '1'; }
  else {
   var ph = innerWidth < 620, mn = ph ? .95 : .9, n = a.length, CC = a.map(card); var MM = a.map(mini), cs9 = null; function put(m, q){ if(!cs9){ G.innerHTML = CC.join(''); cs9 = [].slice.call(G.children); if(cs9.length !== n) cs9 = 0; } G.__n = m; if(cs9) cs9.forEach(function(c, i){ if(i < m){ if(!c.isConnected) G.appendChild(c); } else if(c.isConnected) c.remove(); }); else G.innerHTML = CC.slice(0, m).join(''); M.innerHTML = MM.slice(m).join(''); return fit(B, G, 290, 2, mn, m < a.length ? M.offsetHeight + 4 : 0, q); }
   if(!put(n) && !sel && n > 2){ /* b38.569: تقدير من الارتفاع، وبعده خطوة أو اتنين، بدل ما نرسم الكروت كلها 6 مرات */ var g = Math.max(1, Math.min(n - 1, Math.floor(n * B.clientHeight / Math.max(1, G.scrollHeight)))); if(put(g, 1)){ while(g < n - 1 && put(g + 1, 1)) g++; } else while(g > 1 && !put(--g, 1)); put(g); }
  }
  B.scrollTop = sc; if(ez()){ if(!all.length){ var F0 = bk.querySelector('.bk-fo'); if(F0) F0.remove(); foc = null; } else if(!foc || !all.some(function(A){ return A.id === foc; })){ foc = all[0].id; if(ls('bp_bk_voice') === '1' && !dlg && foc !== ezSaid){ var fz = foc; setTimeout(function(){ if(foc === fz) say(fz); }, 400); } ezSaid = foc; if(!all[0].ok && !dlg) setTimeout(function(){ var A = list()[0]; if(A && !A.ok && !dlg && bk) ask(A); }, 0); } try{ bpForno.strip(); }catch(e){} } if(foc) focus(true); sett(); try{ bpForno.strip(); }catch(e){}
 }
 function focus(re){
  var all = list(), ix = -1; all.forEach(function(A, k){ if(A.id === foc) ix = k; }); var F = bk.querySelector('.bk-fo'); if(ix < 0){ foc = null; if(F) F.remove(); return; } var A = all[ix], nw = !F;
  if(nw){ F = D.createElement('div'); F.className = 'bk-fo'; bk.appendChild(F); } F.className = 'bk-fo ' + A.u + (nw || re !== true ? ' in' : ''); F.__ids = all.map(function(x){ return x.id; });
  F.innerHTML = '<div class="bk-fh"><button type="button" class="bk-ib" data-b="fx" aria-label="✕">✕</button>' + head(A) + '</div>' + banner(A) + allB(A) + '<div class="bk-fb"><div class="bk-fl">' + A.big.map(function(x){ return line(A, x, true); }).join('') + (A.note ? '<div class="bk-n">📝 ' + E(A.note) + '</div>' : '') + rest(A) + '</div></div><div class="bk-ff"><button type="button" class="bk-nv" data-b="go" data-v="-1"' + (ix ? '' : ' disabled') + '>' + L('‹', '›') + '</button><button type="button" class="bk-rd" data-b="say">🔊 <span>' + L('Leggi', 'اقرا') + '</span></button><button type="button" class="bk-pr1" data-b="ok" data-o="' + E(A.id) + '">✓ ' + L('Pronto', 'خلص') + '</button><button type="button" class="bk-nv" data-b="go" data-v="1"' + (ix < all.length - 1 ? '' : ' disabled') + '>' + L('›', '‹') + '</button></div>';
  var b = F.querySelector('.bk-fb'), l = F.querySelector('.bk-fl'), f, k = k0(); for(f = innerWidth < 620 ? 2 : 3.2; f > .9; f -= .1){ l.style.setProperty('--f', (f * k).toFixed(2)); if(l.scrollHeight <= b.clientHeight && l.scrollWidth <= b.clientWidth + 1 && ![].some.call(l.querySelectorAll('.bk-l>span>b,.bk-c'), function(x){ return x.scrollWidth > x.clientWidth + 1 || x.offsetLeft + x.offsetWidth > b.clientWidth; })) break; }
 }
 function openO(id, quiet){ var A = list().filter(function(x){ return x.id === id; })[0]; if(!A) return; foc = id; buzz(8); focus(); if(!A.ok) ask(A); else if(!quiet && ls('bp_bk_voice') === '1') say(id); }

 /* ---------- تأكيد الحساسية ---------- */
 function ask(A, then){
  if(dlg) dlg.remove(); dlg = D.createElement('div'); dlg.className = 'bk-dg'; var w = A.big.concat(A.small.map(function(i){ return {i: i}; })).filter(function(x){ return alg([x.i]).length; }).map(function(x){ return info(x.i).qty + '× ' + info(x.i).title; }).filter(function(x, i, a){ return a.indexOf(x) === i; }), sg = /GLUTIN|CELIAC|GLUTEN/.test(A.alg.join());
  dlg.innerHTML = '<div><i>⚠️</i><h2>' + E(A.alg.join(' · ')) + '</h2><p>#' + E(A.id) + ' · ' + A.lab + (w.length ? '<br><b>' + E(w.join(', ')) + '</b>' : '') + '</p><ul><li>🧼 ' + L('Mani e piano puliti', 'إيدك والرخامة نضاف') + '</li><li>' + (sg ? '🌾 ' + L('Impasto senza glutine, separato', 'عجينة من غير جلوتين ولوحدها') : '🧀 ' + L('Ingredienti giusti, separati', 'المكونات الصح ولوحدها')) + '</li><li>🔪 ' + L('Attrezzi puliti', 'الأدوات نضيفة') + '</li></ul><button type="button" class="hd" data-b="hold"><s></s><b>' + L('Tieni premuto: ho capito', 'دوس وثبّت: فهمت') + '</b></button><button type="button" class="nx" data-b="dgx">' + L('Dopo', 'بعدين') + '</button></div>';
  bk.appendChild(dlg); buzz([80, 60, 80]); beep(520); if(ls('bp_bk_voice') === '1') speak([{l: 'ar', t: 'خلي بالك، حساسية'}, {l: 'it', t: A.alg.join(', ').toLowerCase()}], [{l: 'it', t: 'Attenzione, allergia: ' + A.alg.join(', ').toLowerCase()}]);
  var bt = dlg.querySelector('.hd'), tm = 0; function dn(e){ e.preventDefault(); bt.classList.add('go'); buzz(15); tm = setTimeout(function(){ var m = js('bp_bk_alg'), ks = Object.keys(m); if(ks.length > 150) ks.slice(0, 50).forEach(function(k){ delete m[k]; }); m[stn + A.id] = A.alg.join(); ls('bp_bk_alg', JSON.stringify(m)); buzz([20, 40, 60]); dlg.remove(); dlg = null; paint(); if(then) then(); }, 900); } function no(){ clearTimeout(tm); bt.classList.remove('go'); }
  bt.addEventListener('pointerdown', dn); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function(n){ bt.addEventListener(n, no); });
 }
 function sett(){
  var g = bk.querySelector('.bk-st'); if(!gear){ if(g) g.remove(); return; } if(!g){ g = D.createElement('div'); g.className = 'bk-st'; bk.appendChild(g); } function b(k, v, t, on){ return '<button type="button" data-b="' + k + '" data-v="' + v + '" class="' + (on ? 'on' : '') + '">' + t + '</button>'; } var th = ls('bp_bk_th') || 'light';
  g.innerHTML = '<div><h3>⚙️ ' + L('La mia schermata', 'شاشتي') + '</h3><label>' + L('Quanto semplice?', 'سهلة قد إيه؟') + '</label><p>' + b('ez', '', '🙂 ' + (ez() ? L('Schermo facile: acceso', 'الوضع السهل: شغال') : L('Schermo facile: un ordine alla volta', 'الوضع السهل: أوردر واحد بخط كبير')), ez()) + '</p><label>' + L('Colori', 'الألوان') + '</label><p>' + b('th', 'light', '☀️ ' + L('Chiaro', 'فاتح'), th === 'light') + b('th', 'dark', '🌙 ' + L('Scuro', 'غامق'), th === 'dark') + '</p><label>' + L('Grandezza', 'الحجم') + '</label><p>' + b('fs', '-.1', 'A−') + '<u>' + Math.round(k0() * 100) + '%</u>' + b('fs', '.1', 'A+') + '</p><label>' + L('Ingredienti sulle schede', 'المكونات على الكروت') + '</label><p>' + b('ing', '1', L('Mostra', 'باينة'), ls('bp_bk_ing') === '1') + b('ing', '0', L('Solo quando apro', 'لما أفتح بس'), ls('bp_bk_ing') !== '1') + '</p><label>' + L('Voce: nuovo ordine e apertura', 'الصوت: أوردر جديد وفتح الأوردر') + '</label><p>' + b('vo', '', ls('bp_bk_voice') === '1' ? '🔊 ' + L('Accesa', 'شغال') : '🔇 ' + L('Spenta', 'مقفول'), ls('bp_bk_voice') === '1') + b('vl', '', '🗣️ ' + (window.bpLettura && bpLettura.cfg.lang === 'ar' ? L('Voce: araba', 'الصوت: عربي') : L('Voce: italiana', 'الصوت: طلياني')), false) + b('lg', '', L('🇪🇬 عربي', '🇮🇹 Italiano')) + '</p><p>' + b('full', '', '⛶ ' + L('Schermo intero', 'ملء الشاشة')) + (solo() ? b('out', '', '🚪 ' + L('Esci', 'خروج')) : '') + '</p><button type="button" class="cl" data-b="gear">' + L('Fatto', 'تمام') + '</button></div>';
 }

 /* ---------- الصوت ---------- */
 function speak(ar, it){ try{ if(window.bpLettura) bpLettura.speak(bpLettura.cfg.lang === 'ar' ? ar : it); }catch(e){ console.warn('[banco]', e); } }
 function say(id, nw){ var A = list().filter(function(x){ return x.id === id; })[0]; if(!A || !window.bpLettura) return; var s = [], it = bpLettura.cfg.lang !== 'ar'; s.push({l: it ? 'it' : 'ar', t: it ? (nw ? 'Nuovo ordine, ' : 'Ordine ') + (A.sub ? 'subito.' : 'per le ' + A.lab + '.') : (nw ? 'أوردر جديد، ' : 'أوردر ') + (A.sub ? 'حالاً.' : 'الساعة ' + A.lab + '.')}); if(A.alg.length) s.push({l: it ? 'it' : 'ar', t: it ? 'Attenzione, allergia!' : 'خلي بالك، حساسية!'}, {l: 'it', t: A.alg.join(', ').toLowerCase() + '.'}); var dn = []; A.big.forEach(function(x){ if(dn.indexOf(x.i) >= 0) return; dn.push(x.i); try{ s = s.concat(bpLettura.describe(x.i, !nw && bpLettura.cfg.ord === 'ing', stn !== 'pizza')); }catch(e){} }); try{ bpLettura.speak(s); }catch(e){} }
 function beep(f){ try{ if(ls('bp_quiet') === '1') return; var C = window.AudioContext || window.webkitAudioContext, c = beep.c || (beep.c = new C()), o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = f || 880; g.gain.setValueAtTime(.2, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .5); o.start(); o.stop(c.currentTime + .5); }catch(e){} }

 /* ---------- شغل ---------- */
 function ord(id){ return h().findOrder(id); }
 function setK(id, arr){ var m = js('bp_bk_k'), ks = Object.keys(m); if(ks.length > 120) ks.slice(0, 40).forEach(function(k){ delete m[k]; }); if(arr) m[id] = arr; else delete m[id]; ls('bp_bk_k', JSON.stringify(m)); }
 async function ready(id){
  var o = ord(id), z = P(), A = list().filter(function(x){ return x.id === id; })[0]; if(!o || !A) return; if(!A.ok){ ask(A, function(){ ready(id); }); return; }
  var u = {id: id, s: stn, st: h().stOf(o), prev: Array.isArray(o.pz_done) ? o.pz_done.slice() : []}, ids = list().map(function(x){ return x.id; }), at = ids.indexOf(id), wasF = foc === id; buzz([12, 40, 20]); undo.push(u); undo = undo.slice(-6); foc = null; var F = bk.querySelector('.bk-fo'); if(F) F.remove(); burst();
  try{ if(stn === 'pizza'){ await z.doneAll(o); await z.finalize(o); } else { await z.setKDone(o, true); if(!z.reqKeys(o).length) await updateOrderStatus(o.id, 'Pronto'); else await z.finalize(o); } }catch(e){ console.warn('[banco] ready', e); alert('Errore: ' + (e && e.message || e)); }
  try{ if(typeof loadOrders === 'function') await loadOrders(); }catch(e){} sig = ''; paint(); if(wasF && ids[at + 1] && list().some(function(x){ return x.id === ids[at + 1]; })) openO(ids[at + 1]);
 }
 async function back(){ var u = undo.pop(), z = P(), o = u && ord(u.id); if(!o) return paint(); try{ if(u.s === 'pizza'){ await z.undoDone(o, u.prev); await z.finalize(o); } else { await z.setKDone(o, false); setK(u.id, null); if(h().stOf(o) === 'Pronto') await updateOrderStatus(o.id, 'In preparazione'); } if(typeof loadOrders === 'function') await loadOrders(); }catch(e){ console.warn('[banco] undo', e); } sig = ''; paint(); }
 function burst(){ var y = D.createElement('div'); y.className = 'bk-ys'; y.innerHTML = '<b>✓</b>'; bk.appendChild(y); setTimeout(function(){ y.remove(); }, 700); }
 function tap(id, k){
  var A = list().filter(function(x){ return x.id === id; })[0]; if(!A) return; if(!A.ok){ ask(A); return; } buzz(12); if(stn === 'pizza'){ var lft = A.big.filter(function(x){ return !x.d; }); try{ bpForno.drop(id + '|' + k + '|' + stn); }catch(e){} if(lft.length === 1 && lft[0].k === k) return ready(id); P().toggle(id, k); setTimeout(paint, 30); return; }
  var m = js('bp_bk_k')[id] || [], i = m.indexOf(k); if(i >= 0) m.splice(i, 1); else { m.push(k); } setK(id, m); if(i < 0) try{ bpForno.drop(id + '|' + k + '|' + stn); }catch(e){} var o = ord(id); if(i < 0 && o && h().stOf(o) === 'Nuovo') try{ Promise.resolve(updateOrderStatus(o.id, 'In preparazione')).catch(function(){}); }catch(e){} paint(); if(A.big.every(function(x){ return m.indexOf(x.k) >= 0; })) return ready(id);
 }
 var swp = 0;
 function onClick(e){
  if(Date.now() - swp < 350) return; if(gear && e.target.classList.contains('bk-st')){ gear = false; sett(); return; }
  var b = e.target.closest('[data-b]'); if(!b) return; e.stopPropagation(); var a = b.getAttribute('data-b'), v = b.getAttribute('data-v'), id = b.getAttribute('data-o');
  if(a === 'ln'){ if(foc) tap(id, b.getAttribute('data-k')); else if(e.target.closest('.bk-ck')) tap(id, b.getAttribute('data-k')); else openO(id); }
  else if(a === 'ft'){ var A8 = list().filter(function(x){ return x.id === id; })[0], x8 = A8 && A8.big.filter(function(x){ return x.k === b.getAttribute('data-k'); })[0]; if(x8) runT([{A: A8, x: x8}]); } else if(a === 'fton') bpForno.pop((b.querySelector('[data-tftt]') || b).getAttribute('data-tftt')); else if(/^ov/.test(a)) ovTap(a, id, b.getAttribute('data-v')); else if(a === 'ftall'){ var A9 = list().filter(function(x){ return x.id === id; })[0]; if(A9) runAll(wait(A9).map(function(x){ return {A: A9, x: x}; })); }
  else if(a === 'open') openO(id); else if(a === 'ok'){ b.disabled = true; ready(id); } else if(a === 'alg'){ var A = list().filter(function(x){ return x.id === id; })[0]; if(A && !A.ok) ask(A); else if(A && !foc) openO(id); }
  else if(a === 'tm'){ sel = sel === v ? '' : v; buzz(8); paint(); } else if(a === 'st'){ stn = v; try{ bk.querySelector('.bk-bd').scrollTop = 0; }catch(x){} sel = ''; foc = null; seen = null; ls('bp_bk_stn', v); var F = bk.querySelector('.bk-fo'); if(F) F.remove(); paint(); }
  else if(a === 'fx'){ foc = null; bk.querySelector('.bk-fo').remove(); try{ bpLettura.stop(); }catch(x){} } else if(a === 'go') go(Number(v)); else if(a === 'say') say(foc); else if(a === 'un') back();
  else if(a === 'vo'){ var on = ls('bp_bk_voice') !== '1'; ls('bp_bk_voice', on ? '1' : '0'); if(on) speak([{l: 'ar', t: 'الصوت اشتغل'}], [{l: 'it', t: 'Voce accesa'}]); else try{ bpLettura.stop(); }catch(x){} paint(); }
  else if(a === 'gear'){ gear = !gear; sett(); } else if(a === 'th'){ ls('bp_bk_th', v); paint(); } else if(a === 'fs'){ ls('bp_bk_fs', Math.max(.7, Math.min(1.6, k0() + Number(v))).toFixed(1)); paint(); } else if(a === 'ing'){ ls('bp_bk_ing', v); paint(); }
  else if(a === 'vl'){ try{ bpLettura.set('lang', bpLettura.cfg.lang === 'ar' ? 'it' : 'ar'); }catch(x){} paint(); } else if(a === 'lg'){ try{ BPAR.toggle(); }catch(x){} /* b38.485: الصوت ليه اختياره لوحده */ setTimeout(paint, 120); } else if(a === 'full'){ try{ D.fullscreenElement ? D.exitFullscreen() : H.requestFullscreen(); }catch(x){} } else if(a === 'out'){ close(true); try{ doLogout(); }catch(x){} }
  else if(a === 'old'){ ls('bp_bk_old', '1'); close(true); if(stn === 'pizza'){ try{ bpOpenPizzaioloScreen(); }catch(x){} } } else if(a === 'chk') bpCheck.open(stn); else if(a === 'dmd') bpDomande.open(stn); else if(a === 'ez'){ ls('bp_bk_ez', ez() ? '0' : '1'); if(ez() && ls('bp_bk_voice') == null) ls('bp_bk_voice', '1'); gear = false; foc = null; ezSaid = ''; sett(); var Fz = bk.querySelector('.bk-fo'); if(Fz) Fz.remove(); paint(); } else if(a === 'tmr') bpForno.open(); else if(a === 'x') close(); else if(a === 'dgx'){ dlg.remove(); dlg = null; }
 }
 function go(d){ var a = list().map(function(x){ return x.id; }), i = a.indexOf(foc) + d; if(a[i]) openO(a[i]); }
 var X = null;
 function swipe(el){ el.addEventListener('touchstart', function(e){ X = foc && !dlg && e.touches.length === 1 && e.target.closest('.bk-fb') ? {x: e.touches[0].clientX, y: e.touches[0].clientY} : null; }, {passive: true}); el.addEventListener('touchend', function(e){ if(!X) return; var t = e.changedTouches[0], dx = t.clientX - X.x, dy = t.clientY - X.y; X = null; if(Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8){ swp = Date.now(); go((dx < 0 ? 1 : -1) * (bk.dir === 'rtl' ? -1 : 1)); } }, {passive: true}); }

 function signature(){ var x = h(); if(!x) return ''; return Math.floor(Date.now() / 6e4) + '|' + stn + '|' + x.allOrders().map(function(o){ return o.id + ',' + o.status + ',' + (Array.isArray(o.pz_done) ? o.pz_done.join('.') : '') + ',' + (o.k_done ? 1 : 0) + ',' + String(o.notes || '').length + ',' + x.itemsOf(o.id).map(function(i){ return i.product_name + i.quantity; }).join('').length; }).join(';'); }
 function news(){ var m = {}, f = []; list().forEach(function(A){ m[A.id] = 1; if(seen && !seen[A.id]){ f.push(A.id); fresh[A.id] = Date.now(); } }); var first = !seen; seen = m; if(!first && f.length){ beep(); buzz([60, 60, 60]); if(!dlg){ var sp = ls('bp_bk_voice') === '1', w0 = 0; try{ w0 = window.bpVoceMia ? bpVoceMia.order(sp) : 0; }catch(e){} /* b38.555: «أوردر جديد!» بصوته، وبعدها القراية */ if(sp) setTimeout(function(){ if(!dlg) say(f[0], true); }, w0); } } }
 function open(s){
  if(bk){ if(s && s !== stn && !solo()){ stn = s; sel = ''; seen = null; paint(); } return; } if(!P()) return; if(s) stn = s; if(solo()) stn = solo();
  bk = D.createElement('div'); bk.id = 'bpBk'; bk.setAttribute('data-noar', '1'); bk.innerHTML = '<div class="bk-top"></div><div class="bk-tm"></div><div class="bk-ts"></div><div class="bk-tr"></div><div class="bk-bd"><div class="bk-gr"></div><div class="bk-ms"></div></div>'; D.body.appendChild(bk); H.classList.add('bp-bk-on'); bk.addEventListener('click', onClick); swipe(bk); seen = null; sel = ''; foc = null; gear = false; paint(); news(); sig = signature();
  tick = setInterval(function(){ if(D.hidden) return; var c = bk.querySelector('.bk-clk'); if(c){ var t = hm(Date.now()); if(c.textContent !== t) c.textContent = t; } var s2 = signature(); if(s2 !== sig && !(dlg && dlg.querySelector('.go'))){ sig = s2; news(); paint(); } }, 1000);
  try{ history.pushState({rd: 1}, ''); }catch(e){} lock();
 }
 function lock(){ try{ navigator.wakeLock.request('screen').then(function(w){ wake = w; if(!bk) w.release(); }).catch(function(){}); }catch(e){} }
 D.addEventListener('visibilitychange', function(){ if(!D.hidden && bk) lock(); });
 function close(keep){ if(!bk) return; clearInterval(tick); bk.remove(); bk = null; dlg = null; foc = null; H.classList.remove('bp-bk-on'); try{ if(wake) wake.release(); }catch(e){} wake = null; try{ bpLettura.stop(); }catch(e){} if(keep) return; var x = D.querySelector('#bpPZ .pz-x'); if(x) x.click(); if(kitchen()){ shutK = true; try{ switchTab(prevTab && prevTab !== 'kitchen' ? prevTab : (BP_TABS[BP_ROLE] || ['orders']).indexOf('new') >= 0 ? 'new' : 'orders'); }catch(e){} } }
 function kitchen(){ var k = id('kitchenTab'), a = id('app'); return !!k && !k.classList.contains('hidden') && !!a && !a.classList.contains('hidden'); } function id(i){ return D.getElementById(i); }
 window.__bpBack && window.__bpBack.push(function(){ if(!bk) return false; if(dlg){ dlg.remove(); dlg = null; } else if(gear){ gear = false; sett(); } else if(foc){ foc = null; bk.querySelector('.bk-fo').remove(); } else if(sel){ sel = ''; paint(); } else if(!solo()){ close(); return true; } try{ history.pushState({rd: 1}, ''); }catch(e){} return true; });
 addEventListener('resize', function(){ if(bk){ clearTimeout(hold); hold = setTimeout(paint, 180); } });
 function old(){ return false; }
 /* تاب Cucina يفتح الشاشة الجديدة؛ القديمة ترجع من ⚙️، والرجوع للجديدة بزرار أخضر */
 setInterval(function(){
  try{ var k = kitchen(); if(!k){ shutK = false; var t = D.querySelector('.tabs [data-tab].active,.tabs [data-tab].on'); if(t) prevTab = t.getAttribute('data-tab'); } else if(!old() && !bk && !shutK && P() && solo() !== 'pizza' && window.BP_ROLE !== 'driver') open('cucina');
   var want = old() && (k || id('bpPZ') || id('bpZen')), b = id('bpBkNew'); if(want && !b){ b = D.createElement('button'); b.type = 'button'; b.id = 'bpBkNew'; b.className = 'no-print'; b.setAttribute('data-noar', '1'); b.textContent = '✨ ' + L('Torna alla schermata nuova', 'ارجع للشاشة الجديدة'); b.onclick = function(){ ls('bp_bk_old', '0'); b.remove(); try{ bpCloseZen(); }catch(e){} open(kitchen() && !id('bpPZ') ? 'cucina' : 'pizza'); }; D.body.appendChild(b); } else if(!want && b) b.remove(); }catch(e){}
 }, 400);
 /* b38.439: ingresso diretto, le schermate di prima non si aprono piu' */
 H.classList.add('bp-bk-new');
 function direct(){ var o = window.bpOpenPizzaioloScreen; if(typeof o !== 'function' || o.__bk) return; var w = function(){ if(!P() || window.BP_ROLE === 'driver') return o.apply(this, arguments); if(!H.classList.contains('bp-solo-k')) open('pizza'); }; w.__bk = 1; window.bpOpenPizzaioloScreen = w; }
 direct(); setInterval(direct, 1500);
 if(typeof bpAddTabLayer === 'function') bpAddTabLayer(140, function(t, next){ var r = next(t); if(t === 'kitchen' && !bk && P() && solo() !== 'pizza' && window.BP_ROLE !== 'driver' && kitchen()) open('cucina'); return r; });
 window.bpOpenKitchenScreen = function(){ open('cucina'); };
 window.bpBanco = {status: status, runRefs: runRefs, solo: solo, balls: balls, dough: dough, next: nextT, batch: batch, runT: runT, tick: tickT, stn: function(){ return stn; }, sum: sum, open: open, close: close, isOpen: function(){ return !!bk; }, want: function(){ return !old(); }, pzGone: function(){}, list: list, paint: paint, openO: openO};
})();
