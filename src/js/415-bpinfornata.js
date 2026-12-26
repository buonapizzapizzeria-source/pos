/* ===== b38.468 · «الدفعة» (Infornata): تختار الأوردرات اللي هتطلع دلوقتي، والبرنامج يقولك تقول إيه لكل واحد =====
   1) علّم الأوردرات  2) «اجمعهم»: بيتزايولو / كباب / بطاطس / «خلي بالك» فوق  3) رتّب كل أوردر بعد الفرن.
   قراية بس: حالة الأوردر ما بتتغيرش غير بدوسة على «ابدأهم» أو «جاهز». التصنيف هو نفس تصنيف المطبخ والإيصال (bpWorkCat / bpFriedPlan / itemInfo).
   الدفعة مشتركة بين كل الأجهزة (b38.501) ومحفوظة على الجهاز كمان لحد ما الأوردرات تخلص. */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpGruppo) return;
 var KEY = 'bp_gruppo', S = {ids: [], said: {}, box: {}, at: 0}, ov = null, step = 'pick', sel = {}, f0 = null;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function toast(t, bad){ try{ bpFlash(t, bad); }catch(e){} }
 try{ var j = JSON.parse(localStorage.getItem(KEY) || 'null'); if(j && Date.now() - j.at < 5 * 36e5) S = Object.assign(S, j); }catch(e){}
 /* b38.501 · الدفعة واحدة على كل الأجهزة. صف bp36_data «prt_inf» (سياسة prt_% الموجودة: كل العاملين) = {g رقم الدفعة، at، k:{علامة: ±وقتها}}، والعلامات i:أوردر · s:قسم:أوردر · b:أوردر:حاجة (سالب = اتشالت).
    الدمج: لكل علامة الأحدث يكسب، فجهازين يدوسوا مع بعض أو جهاز كان من غير نت ما يمسحوش شغل بعض. الدفعة الأحدث (g الأكبر) تكسب. لو السيرفر ناقصه حاجة عندي بكتبها تاني */
 var ROW = 'prt_inf', RK = {g: 0, k: {}, at: 0}, chn = null, ptm = 0, busy = false, lastP = 0;
 function flat(x){ var o = {}; x.ids.forEach(function(i){ o['i:' + i] = 1; }); Object.keys(x.said).forEach(function(k){ (x.said[k] || []).forEach(function(i){ o['s:' + k + ':' + i] = 1; }); }); Object.keys(x.box).forEach(function(i){ (x.box[i] || []).forEach(function(n){ o['b:' + i + ':' + n] = 1; }); }); return o; }
 function build(){ var n = {ids: [], said: {}, box: {}, at: RK.at, rk: RK}, k0 = RK.k; Object.keys(k0).filter(function(k){ return k0[k] > 0; }).sort(function(a, b){ return k0[a] - k0[b]; }).forEach(function(k){ var p = k.split(':'); if(p[0] === 'i') n.ids.push(p[1]); else if(p[0] === 's') (n.said[p[1]] = n.said[p[1]] || []).push(p[2]); else (n.box[p[1]] = n.box[p[1]] || []).push(p[2]); }); S = n; try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
 function old5(x){ return !x || !x.at || Date.now() - x.at > 5 * 36e5; }
 function good(x){ return !!x && x.g > 0 && x.k && typeof x.k === 'object' && !old5(x); }
 function merge(a, b){ var o = Object.assign({}, a); Object.keys(b).forEach(function(k){ var v = Number(b[k]); if(v && /^(i:\d+|s:[pkfd]:\d+|b:\d+:\d+)$/.test(k) && !(Math.abs(o[k] || 0) >= Math.abs(v))) o[k] = v; }); return o; }
 function more(a, b){ return Object.keys(a).some(function(k){ return Math.abs(a[k]) > Math.abs(b[k] || 0); }); }
 function adopt(x){ /* اللي في السيرفر. بيرجّع true لو عندي حاجة ناقصاه */
  if(!good(x)) return RK.g > 0 && !old5(RK) && Object.keys(RK.k).length > 0; if(x.g < RK.g && !old5(RK)) return true; var j = JSON.stringify(RK), same = x.g === RK.g; RK = {g: x.g, k: merge(same ? RK.k : {}, x.k), at: Math.max(x.at, same ? RK.at : 0)};
  if(JSON.stringify(RK) !== j){ build(); if(ov){ if(step === 'work' && !S.ids.length) step = 'pick'; draw(); } else entry(); } return more(RK.k, x.k);
 }
 async function get(){ var r = await sb.from('bp36_data').select('data').eq('key', ROW).maybeSingle(); if(r.error) throw r.error; return (r.data && r.data.data) || null; }
 function push(ms){ clearTimeout(ptm); ptm = setTimeout(sync, ms); }
 async function sync(){ if(busy || typeof sb === 'undefined' || !sb || !role()) return; busy = true; var again = 0; lastP = Date.now();
  try{ if(adopt(await get())){ RK.at = Date.now(); var d = {g: RK.g, k: RK.k, at: RK.at}, r = await sb.from('bp36_data').upsert({key: ROW, data: d, updated_at: new Date().toISOString()}); if(r.error) throw r.error; again = 900 + Math.random() * 900; } }catch(e){ again = 6000; } /* بعد الكتابة بنتأكد إنها ثبتت */
  busy = false; if(again) push(again);
 }
 function save(ng){
  var t = Date.now(); if(ng || !RK.g) RK = {g: Math.max(t, RK.g + 1), k: {}, at: t}; var b = flat(S), k0 = RK.k = Object.assign({}, RK.k); Object.keys(b).forEach(function(k){ if(!(k0[k] > 0)) k0[k] = Math.max(t++, 1 - (k0[k] || 0)); }); Object.keys(k0).forEach(function(k){ if(k0[k] > 0 && !b[k]) k0[k] = -Math.max(t, k0[k] + 1); });
  if(ng && !Object.keys(k0).length) k0['i:0'] = -t; RK.at = t; build(); push(250);
 }
 function tick(){ if(typeof sb === 'undefined' || !sb || !role()) return;
  if(!chn) try{ chn = sb.channel('bp-inf').on('postgres_changes', {event: '*', schema: 'public', table: 'bp36_data', filter: 'key=eq.' + ROW}, function(p){ if(p && p.new && p.new.data ? adopt(p.new.data) : true) push(200); }).subscribe(); }catch(e){ chn = 1; }
  if(Date.now() - lastP > 40000) sync();
 }
 if(S.rk && good(S.rk)) RK = S.rk; else if(S.ids.length){ var a0 = S.at || Date.now(), f9 = flat(S); RK = {g: a0, k: {}, at: a0}; Object.keys(f9).forEach(function(k){ RK.k[k] = a0; }); }
 function role(){ var a = D.getElementById('app'); return !!a && !a.classList.contains('hidden') && /^(manager|cashier|kitchen|pizzaiolo)$/.test(W.BP_ROLE || ''); }
 function st(o){ try{ return normStatus(o.status); }catch(e){ return o.status; } }
 function all(){ try{ return orders || []; }catch(e){ return []; } }
 function ord(id){ return all().filter(function(o){ return String(o.id) === String(id); })[0]; }
 function raw(o){ try{ return itemsByOrder.get(o.id) || []; }catch(e){ return []; } }
 function num(o){ var n = ''; try{ n = String(bpShop.seq(o) || '').replace(/\D+/g, ''); }catch(e){} return '#' + (n || o.id); }
 function who(o){ var t = ''; try{ t = bpTableNo(o); }catch(e){} return t ? L('Tavolo ', 'طاولة ') + t : String(o.customer_name || '').trim() || L('Cliente', 'زبون'); }
 function kind(o){ try{ return bpOrderKind(o); }catch(e){ return ''; } }
 function KI(o){ return {consegna: '🛵', tavolo: '🍽️'}[kind(o)] || '🛍️'; }
 function plan(){ var m = {}; try{ var P = bpPiano.plan(); P.rows.forEach(function(r){ m[r.id] = r; }); m.now = P.now; }catch(e){} return m; }
 function hm(v){ v = ((Math.round(v) % 1440) + 1440) % 1440; return ('0' + Math.floor(v / 60)).slice(-2) + ':' + ('0' + v % 60).slice(-2); }
 /* ---------- تحليل الأصناف ---------- */
 var SAU = /sals[ae]|maiones|mayones|ketchup|senape|\bbbq\b|barbecue|yogurt|tahin|piccante$|^piccante/i, DOUGH = /integrale|glutin|lattosio/i;
 function info(i){ try{ return bpDirectPrint.itemInfo(i); }catch(e){ var p = splitProductAndMods(i.product_name); return {title: p.baseName, head: p.baseName, tag: '', rem: [], add: p.mods, notes: [], other: [], base: []}; } }
 function cap(s){ return String(s || '').replace(/^\s*[+\-]\s*/, '').trim(); }
 function parse(o){
  var its = raw(o), nt = o.notes, z = null; try{ z = bpItemNotes.apply(o, its); }catch(e){} if(z){ its = z.items; nt = z.o.notes; }
  var R = {o: o, p: [], k: [], f: [], d: [], alg: [], note: '', kebab: 0, n: {p: 0, k: 0, f: 0, d: 0}}; try{ R.note = String(splitTimeAndNotes(nt || '').cleanNotes || '').replace(/(?:🍽️?\s*)?\btavolo\s*(?:n[°o.]?\s*)?\d{1,3}\b[\s·,;\-–]*/gi, '').trim(); }catch(e){}
  its.forEach(function(i){
   var w; try{ if(bpIsSvc(i.product_name)) return; w = bpWorkCat(i); }catch(e){ return; } if(w.k === 'servizio') return;
   var q = Number(i.quantity || 1), f = info(i), fd = {}; try{ fd = bpItemFD(i); }catch(e){}
   var x = {id: i.id, base: f.gusti ? [] : (f.base || []).concat(), q: q, t: String(f.title || '').replace(/^men[uù]\s+/i, ''), tag: f.tag || '', rem: f.rem.map(cap), add: [], note: (f.notes || []).concat(f.other || []).map(cap), solo: f.solo, keep: f.soloKeep || [], menu: w.menu > 0 || fd.menu > 0, o: o, sau: []};
   try{ var ki = bpKebInfo(i); if(ki){ x.cp = ki.cp; x.ing = ki.ing; } }catch(e){}
   (f.add || []).map(cap).forEach(function(a){ if(DOUGH.test(a)) x.tag = (x.tag + ' ' + a.toUpperCase()).trim(); else x.add.push(a); });
   if(f.gusti) f.gusti.parts.forEach(function(g){ (g.mods || []).forEach(function(m){ x.note.push(g.name + ': ' + cap(m)); }); });
   try{ (String(i.product_name).match(new RegExp(BP_ALG_RE.source, 'ig')) || []).forEach(function(t){ R.alg.push({x: x, t: t.toUpperCase()}); }); }catch(e){}
   if(w.k === 'pizza'){
    x.fam = /maxi/i.test(i.size || '') || /famigli|familia/i.test(i.product_name); x.fries = w.fries || 0; x.keb = w.kebabPizza; if(x.fries) x.add = x.add.filter(function(a){ return !/^patatin/i.test(a); }); if(x.fam && !/MAXI/.test(x.tag)) x.tag = ('MAXI ' + x.tag).trim(); R.p.push(x); R.n.p += q; if(x.keb){ R.kebab += q; R.n.k += q; }
    if(x.fries) R.f.push({id: i.id, q: w.fries, on: 1, fam: x.fam, t: x.t, o: o}), R.n.f += w.fries;
   } else if(w.k === 'panino'){
    var b = (f.base || []).concat(x.add), no = x.rem.map(function(r){ return r.toLowerCase(); }); if(!x.solo) x.sau = b.filter(function(s, n){ return SAU.test(s) && b.indexOf(s) === n && !no.some(function(r){ return r.indexOf(s.toLowerCase()) >= 0 || s.toLowerCase().indexOf(r) >= 0; }); }); x.add = x.add.filter(function(a){ return x.sau.indexOf(a) < 0; });
    x.noS = !x.solo && !x.sau.length && (f.base || []).length > 0 && x.rem.some(function(q0){ return SAU.test(q0); }); x.box = w.box; if(x.add.some(function(a){ return /^patatin/i.test(a); })) x.inFr = 1; R.k.push(x); R.n.k += q;
   } else if(w.k === 'fritto'){ var s1 = false; try{ s1 = krIsSingleFries(i); }catch(e){} R.f.push({id: i.id, q: fd.f > 0 ? fd.f : q, t: x.t, one: s1, x: x, o: o}); R.n.f += fd.f > 0 ? fd.f : q; }
   else { R.d.push(x); R.n.d += q; }
   if(fd.menu > 0){ R.f.push({id: i.id, q: fd.menu, menu: 1, t: x.t, o: o}); R.n.f += fd.menu; R.d.push({q: fd.menu, t: f.drink || L('Bibita del menu', 'مشروب المنيو'), tag: '', rem: [], add: [], note: [], o: o}); R.n.d += fd.menu; }
  });
  return R;
 }
 function open0(){ var P = plan(); return all().filter(function(o){ var s = st(o); return (s === 'Nuovo' || s === 'In preparazione') && raw(o).length; }).map(function(o){ var r = P[o.id]; return {o: o, r: r, k: r ? r.start : 9e3 + Number(o.id) / 1e6}; }).sort(function(a, b){ return a.k - b.k; }); }
 function live(){ S.ids = S.ids.filter(function(id){ var o = ord(id); return !o || !/Completato|Annullato/.test(st(o)); }); return S.ids.map(ord).filter(Boolean); }

 /* ---------- 1) اختار ---------- */
 function cnt(n){ return (n.p ? '<em>🍕 ' + n.p + '</em>' : '') + (n.k ? '<em>🥙 ' + n.k + '</em>' : '') + (n.f ? '<em>🍟 ' + n.f + '</em>' : '') + (n.d ? '<em>🥤 ' + n.d + '</em>' : ''); }
 function vPick(){
  var P = plan(), l = open0(), T = {p: 0, k: 0, f: 0, d: 0}, c = 0, due = [], more = S.ids.length > 0;
  var h = l.map(function(z){
   var o = z.o, R = parse(o), on = !!sel[o.id], inb = S.ids.indexOf(String(o.id)) >= 0; if(on){ c++; ['p', 'k', 'f', 'd'].forEach(function(k){ T[k] += R.n[k]; }); }
   if(!inb && z.r && z.r.s === 'Nuovo' && z.r.start <= P.now + 3) due.push(String(o.id));
   var late = z.r && z.r.start < P.now - 2 && !inb;
   return '<button type="button" class="gp-o' + (on ? ' on' : '') + (inb ? ' in' : '') + '" data-gp="' + (inb ? '' : 's:' + o.id) + '"' + (inb ? ' disabled' : '') + '><i>' + (on || inb ? '✓' : '') + '</i><span class="t"><b>' + (z.r ? hm(z.r.due) : '—') + '</b><small class="' + (late ? 'r' : '') + '">' + num(o) + '</small></span><span class="m"><b>' + KI(o) + ' ' + bd(who(o)) + '</b><span class="c">' + cnt(R.n) + (R.alg.length ? '<em class="r">⚠️</em>' : R.note || R.p.concat(R.k).some(function(x){ return x.rem.length || x.add.length || x.note.length; }) ? '<em class="n">📝</em>' : '') + '</span></span>' + (inb ? '<u>' + L('già dentro', 'في الدفعة') + '</u>' : '') + '</button>';
  }).join('');
  f0 = due;
  return {t: more ? L('Aggiungi ordini', 'زوّد أوردرات') : L('Quali escono adesso?', 'هتطلّع إيه دلوقتي؟'), s: l.length + ' ' + L('ordini aperti', 'أوردر مفتوح'),
   b: (due.length ? '<button type="button" class="gp-w" data-gp="due">⏰ ' + L('Scegli quelli da iniziare ora', 'علّم اللي وقتهم جه') + ' <b>' + due.length + '</b></button>' : '') + (h || '<p class="gp-0">👍 ' + L('Nessun ordine aperto', 'مفيش أوردرات مفتوحة') + '</p>'),
   f: '<div class="c">' + (cnt(T) || '<span>' + L('Tocca gli ordini', 'دوس على الأوردرات') + '</span>') + '</div><button type="button" class="gp-go" data-gp="mk"' + (c ? '' : ' disabled') + '>' + (more ? '＋ ' + L('Aggiungi ', 'زوّد ') + (c || '') : '👨‍🍳 ' + L('Raggruppa ', 'اجمعهم ') + (c || '')) + '</button>'};
 }
 /* ---------- 2) قول لكل واحد ---------- */
 function sig(x){ return [x.t, x.tag, x.solo ? 1 : 0, x.rem.join(), x.add.join(), x.note.join(), (x.sau || []).join(), x.fries ? 1 : 0].join('|').toLowerCase(); }
 function group(l){ var m = {}, o = []; l.forEach(function(x){ var k = sig(x), g = m[k]; if(!g){ g = m[k] = Object.assign({}, x, {q: 0, os: []}); o.push(g); } g.q += x.q; if(g.os.indexOf(x.o) < 0) g.os.push(x.o); }); return o; }
 function md(x){ return x.rem.length + x.add.length + x.note.length + (x.solo ? 1 : 0); }
 function kin(x){ return x.ing && x.ing.length ? '<span class="kg">' + bd(x.ing.join(' · ')) + '</span>' : ''; }
 function kcp(x){ return x.cp ? ' <span class="kc">(' + x.cp + ')</span>' : ''; }
 function chips(x){ return (x.solo ? '<em class="a">' + '🥩 ' + L('solo carne', 'لحمة بس') + (x.keep && x.keep.length ? ' + ' + bd(x.keep.join(', ')) : '') + '</em>' : '') + (x.solo ? [] : x.rem).map(function(r){ return '<em class="r">✕ ' + (W.bpL && bpL('i', 'a') === 'a' ? 'من غير ' : 'senza ') + bd(r) + '</em>'; }).join('') + x.add.map(function(r){ return '<em class="g">＋ ' + bd(r) + '</em>'; }).join('') + x.note.map(function(r){ return '<em class="a">📝 ' + bd(r) + '</em>'; }).join(''); }
 function line(x, k){
  var y = (x.tag ? '<em class="' + (/GLUTIN|LATTOSIO/i.test(x.tag) ? 'r f' : 'v') + '">' + bd(x.tag) + '</em>' : '') + (x.fries ? '<em class="y">🍟 ' + L('sopra', 'عليها بطاطس') + '</em>' : '') + (k === 'k' ? (x.sau.length ? '<em class="y">🥣 ' + bd(x.sau.join(' + ')) + '</em>' : !x.noS ? '' : '<em class="r">🥣 ' + L('senza salse', 'من غير صوص') + '</em>') : '') + chips(x);
  return '<div class="gp-l' + (md(x) ? ' md' : '') + '"><b class="q">' + x.q + '</b><div><b class="nm">' + bd(x.t) + (k !== 'p' ? kcp(x) : '') + '</b>' + (y ? '<div class="h">' + y + '</div>' : '') + (k !== 'p' ? kin(x) : '') + '</div><small>' + x.os.map(num).join(' ') + '</small></div>';
 }
 function fresh(k, Rs){ var sd = S.said[k] || []; return Rs.filter(function(R){ return sd.indexOf(String(R.o.id)) < 0; }); }
 var SEC = {p: ['🍕', 'Pizzaiolo', 'البيتزايولو', '#b3261e'], k: ['🥙', 'Kebab', 'الكباب', '#a85a00'], f: ['🍟', 'Fritti', 'البطاطس والمقلي', '#1c6b45'], d: ['🥤', 'Bibite e dolci', 'مشروبات وحلو', '#1f5f8b']};
 function pick1(Rs, k){ return Rs.reduce(function(a, R){ return a.concat(R[k]); }, []); }
 function sumq(l){ return l.reduce(function(a, x){ return a + x.q; }, 0); }
 function order1(l){ return group(l).sort(function(a, b){ return (md(a) ? 1 : 0) - (md(b) ? 1 : 0) || b.q - a.q; }); }
 /* b38.534: الفاسكيتا الورق بالبطاطس (رسمتنا) بدل إيموجي السلة */
 var VAS = window.bpVas = '<span class="bp-vas"><svg viewBox="0 0 64 60" aria-hidden="true"><g transform="rotate(-16 9 40)"><rect x="9" y="15" width="5.4" height="30" rx="1.3" fill="#eda92b"/><rect x="12.7" y="15" width="1.7" height="30" rx=".8" fill="#cc8416"/></g><g transform="rotate(-9 15 40)"><rect x="15" y="9" width="5.4" height="30" rx="1.3" fill="#eda92b"/><rect x="18.7" y="9" width="1.7" height="30" rx=".8" fill="#cc8416"/></g><g transform="rotate(-3 21 40)"><rect x="21" y="13" width="5.4" height="30" rx="1.3" fill="#eda92b"/><rect x="24.7" y="13" width="1.7" height="30" rx=".8" fill="#cc8416"/></g><g transform="rotate(2 26.5 40)"><rect x="26.5" y="6.5" width="5.4" height="30" rx="1.3" fill="#eda92b"/><rect x="30.2" y="6.5" width="1.7" height="30" rx=".8" fill="#cc8416"/></g><g transform="rotate(-4 32.5 40)"><rect x="32.5" y="11" width="5.4" height="30" rx="1.3" fill="#eda92b"/><rect x="36.2" y="11" width="1.7" height="30" rx=".8" fill="#cc8416"/></g><g transform="rotate(6 38 40)"><rect x="38" y="7" width="5.4" height="30" rx="1.3" fill="#eda92b"/><rect x="41.7" y="7" width="1.7" height="30" rx=".8" fill="#cc8416"/></g><g transform="rotate(10 44 40)"><rect x="44" y="12" width="5.4" height="30" rx="1.3" fill="#eda92b"/><rect x="47.7" y="12" width="1.7" height="30" rx=".8" fill="#cc8416"/></g><g transform="rotate(17 50 40)"><rect x="50" y="16" width="5.4" height="30" rx="1.3" fill="#eda92b"/><rect x="53.7" y="16" width="1.7" height="30" rx=".8" fill="#cc8416"/></g><g transform="rotate(-12 12.5 40)"><rect x="12.5" y="20" width="5.4" height="30" rx="1.3" fill="#ffd35a"/><rect x="16.2" y="20" width="1.7" height="30" rx=".8" fill="#eda92b"/></g><g transform="rotate(-5 18.5 40)"><rect x="18.5" y="15" width="5.4" height="30" rx="1.3" fill="#ffd35a"/><rect x="22.2" y="15" width="1.7" height="30" rx=".8" fill="#eda92b"/></g><g transform="rotate(4 24 40)"><rect x="24" y="18.5" width="5.4" height="30" rx="1.3" fill="#ffd35a"/><rect x="27.7" y="18.5" width="1.7" height="30" rx=".8" fill="#eda92b"/></g><g transform="rotate(-2 30 40)"><rect x="30" y="14" width="5.4" height="30" rx="1.3" fill="#ffd35a"/><rect x="33.7" y="14" width="1.7" height="30" rx=".8" fill="#eda92b"/></g><g transform="rotate(5 35.5 40)"><rect x="35.5" y="18" width="5.4" height="30" rx="1.3" fill="#ffd35a"/><rect x="39.2" y="18" width="1.7" height="30" rx=".8" fill="#eda92b"/></g><g transform="rotate(8 41.5 40)"><rect x="41.5" y="15.5" width="5.4" height="30" rx="1.3" fill="#ffd35a"/><rect x="45.2" y="15.5" width="1.7" height="30" rx=".8" fill="#eda92b"/></g><g transform="rotate(13 47 40)"><rect x="47" y="20.5" width="5.4" height="30" rx="1.3" fill="#ffd35a"/><rect x="50.7" y="20.5" width="1.7" height="30" rx=".8" fill="#eda92b"/></g><path d="M4 31h56l-6.4 23.6a4 4 0 0 1-3.9 3H14.3a4 4 0 0 1-3.9-3z" fill="#fff"/><path d="M12 31h7.2l2 26.6h-5.4zM26.6 31h7.2l-.6 26.6h-5.4zM41.2 31h7.2l-3.6 26.6h-5.4zM55.6 31H60l-6.4 23.6c-.3 1.2-1 2.1-2 2.6z" fill="#c8372b" /><path d="M2.6 28.4h58.8a1.6 1.6 0 0 1 1.5 2l-.5 1.9a1.8 1.8 0 0 1-1.7 1.3H3.3a1.8 1.8 0 0 1-1.7-1.3l-.5-1.9a1.6 1.6 0 0 1 1.5-2z" fill="#a82a20"/><path d="M4 31h56l-6.4 23.6a4 4 0 0 1-3.9 3H14.3a4 4 0 0 1-3.9-3z" fill="none" stroke="#7d1d15" stroke-opacity=".35"/></svg></span>';
 function fry(l){
  var A = l.filter(function(x){ return x.one || x.menu; }), B = l.filter(function(x){ return x.on; }), C = l.filter(function(x){ return !x.one && !x.menu && !x.on; }), h = '';
  function r(q, ic, t, s){ return '<div class="gp-l"><b class="q">' + q + '</b><div><b class="nm">' + ic + ' ' + t + '</b>' + (s ? '<div class="h">' + s + '</div>' : '') + '</div></div>'; }
  var mn = sumq(A.filter(function(x){ return x.menu; })); if(A.length) h += r(sumq(A), VAS, L('in vaschetta', 'في الباسكيتة'), mn ? '<em class="v">' + mn + ' ' + L('dei menu', 'بتوع المنيو') + '</em>' : '');
  var N = B.filter(function(x){ return !x.fam; }), F = B.filter(function(x){ return x.fam; }); if(N.length) h += r(sumq(N), '🍕', L('sulla pizza', 'على بيتزا'), N.map(function(x){ return '<em class="y">' + bd(x.t) + ' ' + num(x.o) + '</em>'; }).join('')); if(F.length) h += r(sumq(F), '🍕', L('sulla FAMIGLIA', 'على بيتزا فاميليا'), F.map(function(x){ return '<em class="r f">' + bd(x.t) + ' ' + num(x.o) + '</em>'; }).join(''));
  return h + group(C.map(function(x){ return Object.assign({}, x.x || x, {q: x.q, o: x.o}); })).map(function(x){ return line(x, 'f'); }).join('');
 }
 function sec(k, Rs){
  var tot = pick1(Rs, k), kp = k === 'k' ? Rs.reduce(function(a, R){ return a + R.kebab; }, 0) : 0; if(!tot.length && !kp) return '';
  var N = fresh(k, Rs), l = pick1(N, k), kb = k === 'k' ? N.reduce(function(a, R){ return a + R.kebab; }, 0) : 0, x = SEC[k], done = !l.length && !kb, was = !done && (S.said[k] || []).length > 0, q = sumq(l);
  if(done) return '<button type="button" class="gp-s ok" style="--c:' + x[3] + '" data-gp="un:' + k + '"><i>' + x[0] + '</i><b>' + L(x[1], x[2]) + '</b><span>✓ ' + L('detto', 'اتقال') + ' · ' + (sumq(tot) + kp) + '</span></button>';
  return '<section class="gp-s" style="--c:' + x[3] + '"><div class="hh"><i>' + x[0] + '</i><b>' + L(x[1], x[2]) + (was ? '<small>' + L('solo le novità', 'الزيادة بس') + '</small>' : '') + '</b><u>' + (q + kb) + '</u></div>' + (k === 'f' ? fry(l) : order1(l).map(function(z){ return line(z, k); }).join('')) +
   (kb ? order1(pick1(N, 'p').filter(function(z){ return z.keb; }).map(function(z){ return Object.assign({}, z, {fries: 0}); })).map(function(z){ return line(z, 'b'); }).join('') : '') +
   '<div class="ff"><button type="button" data-gp="say:' + k + '" aria-label="' + L('Leggi', 'اقرا') + '">🔊</button><button type="button" class="ok" data-gp="ok:' + k + '">✓ ' + L('Detto', 'اتقال') + '</button></div></section>';
 }
 function vWork(){
  var Rs = live().map(parse), warn = ''; Rs.forEach(function(R){ var s = {}; R.alg.forEach(function(a){ var k = a.t + a.x.t; if(s[k]) return; s[k] = 1; warn += '<div><b>' + bd(a.t) + '</b> · ' + bd(a.x.q + '× ' + a.x.t) + ' <small>' + bd(num(R.o)) + '</small></div>'; }); if(R.note) warn += '<div>📝 ' + bd(R.note) + ' <small>' + num(R.o) + ' ' + bd(who(R.o)) + '</small></div>'; });
  var nw = live().filter(function(o){ return st(o) === 'Nuovo'; }).length;
  return {t: L('Da dire adesso', 'قول لهم'), s: Rs.length + ' ' + L('ordini', 'أوردر') + ' · ' + Rs.map(function(R){ return bd(num(R.o)); }).join(' '), b: (warn ? '<div class="gp-a"><h4>⚠️ ' + L('Attenzione', 'خلي بالك') + '</h4>' + warn + '</div>' : '') + '<div class="gp-g">' + ['p', 'k', 'f', 'd'].map(function(k){ return sec(k, Rs); }).join('') + '</div>',
   f: '<button type="button" class="gp-b" data-gp="add">＋ ' + L('Ordine', 'أوردر') + '</button>' + (nw ? '<button type="button" class="gp-go" data-gp="go">▶ ' + L('Inizia ', 'ابدأهم ') + nw + '</button>' : '<button type="button" class="gp-go" data-gp="pack">📦 ' + L('Componi gli ordini', 'رتّب الأوردرات') + '</button>')};
 }
 /* ---------- 3) رتّب ---------- */
 function vPack(){
  var P = plan(), l = live(), h = l.map(function(o){
   var R = parse(o), bx = S.box[o.id] || [], n = 0, rows = '', add = function(x, ic){ var k = String(n++), on = bx.indexOf(k) >= 0; rows += '<button type="button" class="gp-i' + (on ? ' on' : '') + '" data-gp="bx:' + o.id + ':' + k + '"><i>' + (on ? '✓' : window.bpPicM && bpPicM(x.t) ? '<span class="bpp-b">' + bpPicM(x.t) + '</span>' : ic) + '</i><b><bdi>' + x.q + '× ' + E(x.t) + (x.tag ? ' ' + E(x.tag) : '') + '</bdi></b><span class="h">' + (x.rem ? chips(x) : '') + '</span></button>'; };
   R.p.forEach(function(x){ add(x, '🍕'); }); R.k.forEach(function(x){ add(x, '🥙'); }); R.f.filter(function(x){ return !x.on; }).forEach(function(x){ add(x.x || {q: x.q, t: L('Patatine', 'بطاطس')}, '🍟'); }); R.d.forEach(function(x){ add(x, '🥤'); });
   var s = st(o), full = n > 0 && bx.length >= n, r = P[o.id]; return '<section class="gp-p' + (full ? ' full' : '') + '"><div class="hh"><b>' + num(o) + '</b><span>' + KI(o) + ' ' + bd(who(o)) + '<small>' + (r ? hm(r.due) : '') + (R.alg.length ? ' · ⚠️ ' + bd(R.alg[0].t) : '') + '</small></span><button type="button" data-gp="os:' + o.id + '">⋯</button></div>' + rows + (/Pronto|consegna/i.test(s) ? '<p class="dn">✅ ' + L('Pronto', 'جاهز') + (/Pronto/i.test(s) ? ' <button type="button" data-gp="ub:' + o.id + '">↩ ' + L('Annulla', 'تراجع') + '</button>' : '') + '</p>' : '<button type="button" class="gp-rd" data-gp="rd:' + o.id + '">✅ ' + L('Pronto', 'جاهز') + '</button>') + '</section>';
  }).join('');
  return {t: L('Componi gli ordini', 'رتّب الأوردرات'), s: L('tocca quello che hai messo', 'دوس على اللي حطيته'), b: h ? '<div class="gp-g">' + h + '</div>' : '<p class="gp-0">🎉 ' + L('Finito', 'خلصت الدفعة') + '</p>', f: '<button type="button" class="gp-b" data-gp="work">🗣️ ' + L('Da dire', 'قول لهم') + '</button><button type="button" class="gp-go" data-gp="end">' + L('Nuovo gruppo', 'دفعة جديدة') + '</button>'};
 }
 /* ---------- الصوت: نفس صوت «القراية» ولغتها ---------- */
 function speak(k){
  if(!W.bpLettura) return; var ar = bpLettura.cfg.lang === 'ar', s = [], Rs = fresh(k, live().map(parse)), l = pick1(Rs, k); function a(t){ s.push({l: ar ? 'ar' : 'it', t: t}); } function i(t){ s.push({l: 'it', t: t}); }
  if(k === 'f'){ var g = [[l.filter(function(x){ return x.one || x.menu; }), 'patatine in vaschetta.', 'بطاطس في الباسكيتة.'], [l.filter(function(x){ return x.on && !x.fam; }), 'patatine sulla pizza.', 'بطاطس على بيتزا.'], [l.filter(function(x){ return x.on && x.fam; }), 'patatine sulla famiglia.', 'بطاطس على بيتزا فاميليا.']]; g.forEach(function(z){ if(z[0].length) a(sumq(z[0]) + ' ' + (ar ? z[2] : z[1])); }); l.filter(function(x){ return !x.one && !x.menu && !x.on; }).forEach(function(x){ i(x.q + ' ' + x.t + '.'); }); }
  else { a(ar ? {p: 'بيتزا، العدد ', k: 'كباب، العدد ', d: 'مشروبات، العدد '}[k] + sumq(l) + '.' : {p: 'Pizze: ', k: 'Kebab: ', d: 'Bibite: '}[k] + sumq(l) + '.'); order1(l).forEach(function(x){ i(x.q + ' ' + x.t + (x.tag ? ' ' + x.tag.toLowerCase() : '') + '.'); if(md(x) || k === 'k') { x.rem.forEach(function(r){ if(ar){ a('من غير'); i(r + '.'); } else i('senza ' + r + '.'); }); x.add.concat(k === 'k' ? x.sau : []).forEach(function(r){ if(ar){ a('مع'); i(r + '.'); } else i('con ' + r + '.'); }); x.note.forEach(function(r){ s.push({l: /[\u0600-\u06ff]/.test(r) ? 'ar' : 'it', t: r + '.'}); }); } }); if(k === 'k'){ var kb = Rs.reduce(function(q, R){ return q + R.kebab; }, 0); if(kb) a(kb + (ar ? ' كباب على بيتزا.' : ' kebab per pizza.')); } }
  if(k === 'p') Rs.forEach(function(R){ R.alg.forEach(function(z){ a(ar ? 'خلي بالك!' : 'Attenzione!'); i(z.x.t + ' ' + z.t.toLowerCase() + '.'); }); });
  bpLettura.speak(s);
 }
 /* ---------- الشاشة ---------- */
 function draw(top){
  if(!ov) return; var v = step === 'pick' ? vPick() : step === 'pack' ? vPack() : vWork(), h = '<div class="gp-h"><button type="button" data-gp="x" aria-label="' + L('Chiudi', 'اقفل') + '">✕</button><div><b>' + v.t + '</b><small>' + v.s + '</small></div>' + (S.ids.length ? '<nav><button type="button" data-gp="work" class="' + (step === 'work' ? 'on' : '') + '">🗣️</button><button type="button" data-gp="pack" class="' + (step === 'pack' ? 'on' : '') + '">📦</button></nav>' : '') + '</div><main>' + v.b + '</main><div class="gp-f">' + v.f + '</div>';
  if(ov.__h === h) return; var m = ov.querySelector('main'), y = m && !top ? m.scrollTop : 0; ov.__h = h; ov.dir = L('ltr', 'rtl'); ov.innerHTML = h; ov.querySelector('main').scrollTop = y;
 }
 function shut(){ if(!ov) return; ov.remove(); ov = null; D.documentElement.classList.remove('bp-os2'); try{ bpLettura.stop && bpLettura.stop(); }catch(e){} entry(); }
 function open(ids){ if(!role()) return; live(); if(ids && ids.length){ sel = {}; ids.forEach(function(i){ sel[i] = 1; }); step = 'pick'; } else step = S.ids.length ? 'work' : 'pick'; if(!ov){ ov = D.createElement('div'); ov.id = 'bpGp'; ov.className = 'no-print'; ov.setAttribute('data-noar', '1'); ov.addEventListener('click', tap); D.body.appendChild(ov); D.documentElement.classList.add('bp-os2'); } draw(1); }
 async function status(ids, s, b){ if(b) b.disabled = true; var bad = 0; for(var i = 0; i < ids.length; i++) try{ await updateOrderStatus(ids[i], s); }catch(e){ bad++; console.warn('[gruppo]', e); } if(bad) toast(L('Non salvato: riprova', 'ما اتحفظش: جرّب تاني'), true); draw(); }
 function tap(e){
  var b = e.target.closest('[data-gp]'); if(!b || b.disabled) return; var p = b.getAttribute('data-gp').split(':'), a = p[0], v = p[1]; try{ navigator.vibrate && navigator.vibrate(a === 'ok' || a === 'mk' ? [12, 40, 18] : 9); }catch(z){}
  if(a === 'x'){ if(step === 'pick' && S.ids.length){ step = 'work'; return draw(1); } return shut(); }
  if(a === 's'){ if(sel[v]) delete sel[v]; else sel[v] = 1; } else if(a === 'due') f0.forEach(function(i){ sel[i] = 1; });
  else if(a === 'mk'){ var ng = !RK.g || old5(RK) || !live().length; if(ng) S = {ids: [], said: {}, box: {}, at: 0}; Object.keys(sel).forEach(function(i){ if(S.ids.indexOf(i) < 0) S.ids.push(i); }); sel = {}; save(ng); step = 'work'; return draw(1); }
  else if(a === 'add'){ sel = {}; step = 'pick'; return draw(1); } else if(a === 'work' || a === 'pack'){ step = a; return draw(1); }
  else if(a === 'say') return speak(v);
  else if(a === 'ok'){ S.said[v] = S.ids.slice(); save(); } else if(a === 'un'){ S.said[v] = []; save(); }
  else if(a === 'go') return status(live().filter(function(o){ return st(o) === 'Nuovo'; }).map(function(o){ return o.id; }), 'In preparazione', b);
  else if(a === 'bx'){ var x = S.box[v] || (S.box[v] = []), n = x.indexOf(p[2]); if(n < 0) x.push(p[2]); else x.splice(n, 1); save(); }
  else if(a === 'rd') return status([ord(v).id], 'Pronto', b); else if(a === 'ub') return status([ord(v).id], 'In preparazione', b); else if(a === 'os') return bpOrdSheet.open(ord(v).id);
  else if(a === 'end'){ var lf = live().filter(function(o){ return !/Pronto|consegna/i.test(st(o)); }).length; if(lf && !confirm(L('Restano ' + lf + ' ordini non pronti. Chiudere il gruppo?', 'لسه ' + lf + ' أوردر مش جاهز. تقفل الدفعة؟'))) return; S = {ids: [], said: {}, box: {}, at: 0}; save(1); sel = {}; step = 'pick'; return draw(1); }
  draw();
 }
 /* ---------- المدخل: فوق الأوردرات والمطبخ ---------- */
 function entry(){
  ['ordersTab', 'kitchenTab'].forEach(function(t){ var h = D.getElementById(t); if(!h || h.classList.contains('hidden')) return; var b = h.querySelector(':scope>.gp-e'); if(!role() || !W.bpOrdSheet){ if(b) b.remove(); return; }
   if(!b){ b = D.createElement('button'); b.type = 'button'; b.className = 'gp-e no-print'; b.setAttribute('data-noar', '1'); b.onclick = function(){ open(); }; h.insertBefore(b, h.firstChild); }
   var n = live().length, o = n ? 0 : open0().length, x = '<i>👨‍🍳</i><span><b>' + (n ? L('Gruppo in corso', 'الدفعة شغّالة') : L('Raggruppa ordini', 'اجمع أوردرات')) + '</b><small>' + (n ? n + ' ' + L('ordini · tocca per continuare', 'أوردر · دوس تكمّل') : L('cosa dire a pizzaiolo, kebab e fritti', 'تقول إيه للبيتزايولو والكباب والبطاطس')) + '</small></span><u>' + (n || o) + '</u>'; b.classList.toggle('on', n > 0); b.hidden = !n && !o; if(b.__h !== x){ b.__h = x; b.innerHTML = x; } });
 }
 W.__bpBack && W.__bpBack.push(function(){ if(!ov || D.getElementById('bpOs')) return false; if(step === 'pick' && S.ids.length){ step = 'work'; draw(1); } else shut(); try{ history.pushState({rd: 1}, ''); }catch(e){} return true; });
 setInterval(function(){ if(D.hidden) return; tick(); if(ov) draw(); else entry(); }, 2000); W.addEventListener('online', sync); D.addEventListener('visibilitychange', function(){ if(!D.hidden) sync(); }); D.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('[data-tab],#bpNav')) setTimeout(entry, 60); });
 W.bpGruppo = {ui: {group: group, order1: order1, line: line, fry: fry, md: md, num: num, who: who}, open: open, parse: parse, count: function(){ return live().length; }, has: function(id){ return S.ids.indexOf(String(id)) >= 0; }, st: function(){ return S; }, sync: sync};
})();
