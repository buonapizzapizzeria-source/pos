/* ===== b38.499 · «اقفل الشنطة»: زرار جاهز بتاع اللي بيقفل =====
   شاشة واحدة فيها كل اللي لازم يدخل الشنطة (المشروبات بلون لوحدها)، دوسة تعلّم على الصنف، و«مقفولة وجاهزة» بتعمل حاجتين موجودين: orders.bag_ok_at (351) والحالة Pronto (updateOrderStatus).
   أول ما شنطة تتقفل على أي جهاز، باقي الأجهزة تعرف (تنبيه rdy في 414). القراية من bpGruppo.parse، والتوزيع من bpGiro2 (452). */
(function(){
 'use strict';
 var W = window; if(W.bpPack) return; var S = {id: null, t: {}, b: 0}, V = null, MINE = {}, UN = {};
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function by(i){ return (orders || []).filter(function(o){ return String(o.id) === String(i); })[0]; }
 function H(){ return bpOrdSheet.h; }
 function md(x){ return (x.rem || []).map(function(m){ return '<em class="no">' + L('senza ', 'من غير ') + bd(m) + '</em>'; }).concat((x.add || []).map(function(m){ return '<em class="ex">+ ' + bd(m) + '</em>'; }), (x.note || []).map(function(m){ return '<em>' + bd(m) + '</em>'; })).join(''); }
 function rows(o){
  var Z = bpGruppo.parse(o), R = []; function add(c, i, l){ l.forEach(function(x, n){ R.push({k: c + n, c: c, i: i, q: x.q, t: x.t + (x.tag ? ' ' + x.tag : ''), m: md(x), s: x.menu && c === 'f' ? L('del menu', 'بتاعة المنيو') : ''}); }); }
  add('p', '🍕', Z.p); add('k', '🥙', Z.k); add('f', '🍟', Z.f.filter(function(x){ return !x.on; }).map(function(x){ return x.x ? Object.assign({}, x.x, {q: x.q}) : x.menu ? {q: x.q, t: L('Patatine', 'بطاطس'), menu: 1} : {q: x.q, t: x.t}; })); add('d', '🥤', Z.d); R.Z = Z; return R;
 }
 function html(){
  var o = by(S.id); if(!o) return ['', '<p class="mu">—</p>']; var X = H(), s = X.st(o), ok = bpBag.ok(o.id), k = X.kind(o), R = rows(o), u = {}; try{ u = getOrderUrgencyMeta(o); }catch(e){} var tk = R.filter(function(r){ return S.t[r.k]; }).length, h = '', tm = u.timeLabel && /\d/.test(u.timeLabel) ? u.timeLabel : L('Subito', 'حالاً');
  h += '<div class="pk-h' + (ok ? ' ok' : '') + '"><b>' + bd(tm) + '</b><span>' + X.KI[k] + ' ' + bd(k === 'd' ? String(o.address || '').replace(/,?\s*\b\d{5}\b.*$/, '') : X.kn(k)) + '</span></div>';
  if(R.Z.alg.length) h += '<div class="pk-a">⚠️ ' + bd(R.Z.alg.map(function(a){ return a.t; }).filter(function(a, i, l){ return l.indexOf(a) === i; }).join(' · ')) + '</div>';
  h += '<div class="pk-l">' + R.map(function(r){ var on = ok || S.t[r.k]; return '<button type="button" class="pk-r ' + r.c + (on ? ' on' : '') + '" data-os-a="pk-t" data-v="' + r.k + '" aria-pressed="' + !!on + '"><i>' + (on ? '✓' : '') + '</i><b>' + r.q + '</b><span><strong>' + r.i + ' ' + bd(r.t) + '</strong>' + (r.s ? '<small>' + r.s + '</small>' : '') + (r.m ? '<small class="m">' + r.m + '</small>' : '') + '</span></button>'; }).join('') + '</div>';
  if(R.Z.note) h += '<div class="pk-n">📝 ' + bd(R.Z.note) + '</div>'; var rs = ''; if(k === 'd') try{ rs = bpRestoTx(o); }catch(e){} if(rs) h += '<div class="pk-n g">💶 ' + rs + '</div>';
  var o0 = ok ? [] : open0(o); if(o0.length) h += '<div class="pk-n w">' + o0.join(' ') + ' ' + L('non ancora segnato come finito in cucina', 'لسه ما اتعلّمش إنه خلص في المطبخ') + '</div>';
  if(W.bpFotoBox && s !== 'Completato') h += bpFotoBox.packH(o, ok); /* b38.538 */
  if(!ok) h += '<button type="button" class="go pk-go" data-os-a="pk-ok"' + (S.b ? ' disabled' : '') + '>✅ ' + L('Chiusa e pronta', 'مقفولة وجاهزة') + (tk && tk < R.length ? ' <small>(' + tk + '/' + R.length + ')</small>' : '') + '</button>';
  else {
   h += '<div class="pk-d">✅ ' + (k === 'd' ? L('Pronta per uscire', 'جاهزة تخرج') : L('Pronta per il cliente', 'جاهزة للزبون')) + '</div>';
   if(k === 'd' && s !== 'In consegna' && W.bpGiro2 && W.BP_ROLE !== 'kitchen'){ var w = ''; try{ w = String(bpWho(o) || '').toLowerCase(); }catch(e){} h += '<h4 class="hh4">' + L('Chi la porta?', 'مين هياخدها؟') + '</h4><div class="g2-t on pk-w"><div>' + bpGiro2.people().map(function(e){ return '<button type="button" data-os-a="pk-w" data-v="' + E(e) + '" class="' + (w === e ? 'sel' : '') + '" style="--c:' + bpGiro2.col(e) + '"><b>' + bd(bpGiro2.name(e)) + '</b><u>' + (w === e ? '✓' : '') + '</u></button>'; }).join('') + '</div></div>'; }
   if(s !== 'In consegna') h += '<button type="button" class="li" data-os-a="pk-no"><i>↩️</i><span><b>' + L('Riapri la borsa', 'افتح الشنطة تاني') + '</b><small>' + L('mancava qualcosa', 'كان ناقص حاجة') + '</small></span></button>';
  }
  return ['<div class="ti0"><b>👜 ' + bd(o.customer_name || L('Cliente', 'زبون')) + '</b><small>#' + E(o.id) + ' · ' + (ok ? L('borsa chiusa', 'الشنطة مقفولة') : L('cosa va in borsa', 'اللي يدخل الشنطة')) + '</small></div>', h];
 }
 function draw(){ if(!V || bpOrdSheet.top() !== V) return; var b = document.querySelector('#bpOs .bd'), y = b ? b.scrollTop : 0; bpOrdSheet.draw(); b = document.querySelector('#bpOs .bd'); if(b) b.scrollTop = y; }
 function bz(p){ try{ navigator.vibrate && navigator.vibrate(p || 10); }catch(e){} }
 /* اللي بيقفل الشنطة شايف الأكل قدامه: قفلها = البيتزايولو والكوتشينا خلصوا، من غير سؤال (التحذير مكتوب في الشاشة) */
 function open0(o){ var z = W.__pz, r = []; try{ if(z.reqKeys(o).length && !z.allDone(o)) r.push('🍕'); if(z.hasKitchen(o) && !z.kDone(o)) r.push('🥙'); }catch(e){} return r; }
 async function close(o){
  if(S.b) return; S.b = 1; MINE[o.id] = Date.now(); bpBag.set(o.id, true); bz([14, 40, 24]); draw(); var s = H().st(o);
  var z = W.__pz, q = open0(o); UN[o.id] = {p: Array.isArray(o.pz_done) ? o.pz_done.slice() : [], q: q}; try{ if(q.indexOf('🍕') >= 0) await z.doneAll(o); if(q.indexOf('🥙') >= 0) await z.setKDone(o, true); }catch(e){ console.warn('[pack]', e); }
  o = by(o.id) || o; s = H().st(o); if(s === 'Nuovo' || s === 'In preparazione') try{ await updateOrderStatus(o.id, 'Pronto'); }catch(e){ console.warn('[pack]', e); }
  S.b = 0; draw(); try{ bpOrdini.paint(); }catch(e){}
 }
 async function reopen(o){ MINE[o.id] = Date.now(); bpBag.set(o.id, false); S.t = {}; var u = UN[o.id], z = W.__pz; if(u) try{ if(u.q.indexOf('🍕') >= 0) await z.undoDone(o, u.p); if(u.q.indexOf('🥙') >= 0) await z.setKDone(o, false); delete UN[o.id]; }catch(e){} if(H().st(o) === 'Pronto') try{ await updateOrderStatus(o.id, 'In preparazione'); }catch(e){} draw(); try{ bpOrdini.paint(); }catch(e){} }
 function open(i){
  var o = by(i); if(!o || !W.bpOrdSheet || !W.bpGruppo) return; if(S.id !== o.id){ S.id = o.id; S.t = {}; } S.b = 0; V = {v: 'x', html: html, tap: function(a, v){
   if(String(a).slice(0, 3) !== 'pk-') return false; var q = by(S.id); if(!q) return; if(a === 'pk-t'){ if(bpBag.ok(q.id)) return; S.t[v] = !S.t[v]; bz(); return draw(); }
   if(a === 'pk-fo') return void bpFotoBox.shoot(o.id); if(a === 'pk-fv') return void bpFotoBox.open(o.id); if(a === 'pk-ok') return void close(q); if(a === 'pk-no') return void reopen(q); if(a === 'pk-w') return void Promise.resolve(bpGiro2.give(q.id, v)).then(draw);
  }}; bpOrdSheet.push(V);
 }
 /* شنطة اتقفلت على جهاز تاني */
 var was = null;
 function watch(){
  if(document.hidden || !W.bpBag || !navigator.onLine) return; var a = document.getElementById('app'); if(!a || a.classList.contains('hidden')) return; var m = {}, nw = []; try{ (orders || []).forEach(function(o){ var s = H().st(o); if(s === 'Completato' || s === 'Annullato' || s === 'In consegna') return; m[o.id] = bpBag.ok(o.id); if(was && m[o.id] && !was[o.id] && !(MINE[o.id] > Date.now() - 9e4)) nw.push(o); }); }catch(e){ return; }
  var first = !was; was = m; if(first || !nw.length) return; var R = W.BP_ROLE, me = ''; try{ me = bpGiro2.me(); }catch(e){} if(R === 'driver') nw = nw.filter(function(o){ var w = ''; try{ w = String(bpWho(o) || '').toLowerCase(); }catch(e){} return !w || w === me; }); if(!nw.length || R === 'kitchen') return;
  var lv = 2; try{ lv = bpAv.m('rdy'); }catch(e){} if(!lv) return; var o = nw[0], n = o.customer_name || '#' + o.id, t = nw.length > 1 ? L(nw.length + ' borse pronte', nw.length + ' شنط جاهزة') : L('Borsa pronta: ', 'شنطة جاهزة: ') + n; try{ bpFlash('✅ ' + t); }catch(e){} bz([40, 60, 40]); if(lv >= 2) try{ __bpCt.beep(lv === 3 ? 'Pronto per ' + n : ''); }catch(e){}
 }
 setInterval(watch, 2500); window.addEventListener('bp-bag-change', function(e){ if(e.detail) MINE[e.detail.id] = MINE[e.detail.id] || Date.now(); draw(); });
 W.bpPack = {open: open, rows: rows, state: S};
})();
