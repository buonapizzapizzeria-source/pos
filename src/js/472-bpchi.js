/* ===== b38.517 · «مين شغال دلوقتي» =====
   كارت لكل واحد: موجود ولا لأ، بيعمل إيه، من كام لكام، وجوه ولا برّه. كل دوسة بتتسجل على طول وللنهارده بس.
   الجدول الثابت بتاع كل يوم في إعدادات الخطة. مفيش حساب هنا: الناس من bpPnApi.day/setDay (293)، ومنها بيقرا الفرن والخطة والجيرو. */
(function(){
 'use strict';
 var W = window; if(W.bpChi) return; var V = null, O = -1, N = false, T2 = -1;
 function X(){ return W.bpPnApi; }
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 var DN = [['Dom', 'أحد'], ['Lun', 'اتنين'], ['Mar', 'تلات'], ['Mer', 'أربع'], ['Gio', 'خميس'], ['Ven', 'جمعة'], ['Sab', 'سبت']], IC = {cassa: '💶', pizza: '🍕', forno: '🔥', kebab: '🥙', consegne: '🛵'}, SH = {cassa: ['Cassa', 'الكاسا'], pizza: ['Banco', 'البنك'], forno: ['Forno', 'الفرن'], kebab: ['Kebab', 'الكباب'], consegne: ['Consegne', 'التوصيل']};
 function now(){ var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
 function names(l){ var h = {}, o = []; l.forEach(function(p){ h[p.n.trim().toLowerCase()] = 1; }); var w = X().week(); Object.keys(w).forEach(function(k){ (w[k] || []).forEach(function(p){ var n = p.n.trim(), i = n.toLowerCase(); if(n && !h[i]){ h[i] = 1; o.push(p); } }); }); return o.slice(0, 8); }
 function sum(P){
  var t = [], i = P.staff.filter(function(p){ return X().inWin(p, P.now) && !P.out.some(function(x){ return x.n === p.n; }); }).length;
  t.push('<b>' + i + '</b> ' + L(i === 1 ? 'persona dentro' : 'persone dentro', 'جوه')); if(P.out.length) t.push('<b>' + P.out.length + '</b> ' + L('fuori', 'برّه'));
  t.push('🔥 <b>' + P.ovNow + '</b>'); t.push('🍕 <b>' + P.cap15 + '</b> ' + L('ogni 15 min', 'كل ربع ساعة'));
  var w = []; if(!P.benchNow) w.push(L('Nessuno alla pizza.', 'مفيش حد على البيتزا.')); if(!P.kebabNow) w.push(P.benchNow ? L('Al kebab nessuno: lo fa chi è alla pizza.', 'مفيش حد على الكباب: اللي على البيتزا هيعمله.') : ''); if(!P.drvNow) w.push(L('Nessuno per le consegne.', 'مفيش حد للتوصيل.')); if(P.alone) w.push(L('Due forni ma una sola persona alla pizza.', 'فرنين بس واحد بس على البيتزا.'));
  return '<div class="ch-s">' + t.map(function(x){ return '<span>' + x + '</span>'; }).join('') + '</div>' + w.filter(Boolean).map(function(x){ return '<p class="ch-w">⚠️ ' + x + '</p>'; }).join('');
 }
 function mm(s){ var x = /^(\d\d):(\d\d)/.exec(s || ''); return x ? x[1] * 60 + +x[2] : null; }
 function win(a, b){ return a && !b ? L('dalle ', 'من ') + '<bdi>' + a + '</bdi>' : '<bdi dir="ltr" class="nw">' + (a || '…') + '–' + (b || L('chiusura', 'القفل')) + '</bdi>'; }
 function html(){
  var D = X().day(), P = bpPiano.plan(), m = now(), h = sum(P);
  h += D.l.map(function(p, i){
   var on = !p.off, w = X().inWin(p, m), ou = P.out.filter(function(x){ return x.n === p.n; })[0], op = O === i, tm = p.from || p.to ? win(p.from, p.to) + (p.from2 || p.to2 ? L(' e ', ' و ') + win(p.from2, p.to2) : '') : L('tutto il giorno', 'طول اليوم'), br = !w && p.from2 && mm(p.to) != null && m >= mm(p.to) && m < mm(p.from2), cv = D.l.filter(function(q){ return q.sub === p.n && q !== p && (q.off || !X().inWin(q, m) || P.out.some(function(x){ return x.n === q.n; })); }).map(function(q){ return q.n; });
   var st = !on ? L('oggi non viene', 'مش جاي النهارده') : ou ? '🛵 ' + L('fuori, torna verso le ', 'برّه، راجع حوالي ') + '<bdi>' + X().hm(ou.ret) + '</bdi>' : w ? '🟢 ' + L('al lavoro', 'شغال') : '' + (br ? '☕ ' + L('in pausa fino alle ', 'في الراحة لحد ') + '<bdi>' + p.from2 + '</bdi>' : '🕒 ' + L('non è il suo orario', 'مش في ميعاده دلوقتي'));
   if((!on || !w || ou) && p.sub) st += ' · ' + L('lo copre ', 'شغله عند ') + bd(p.sub); if(X().ovMan().indexOf(p.n) >= 0 && w && !ou && P.ovNow > 1) st += ' · 🔥 ' + L('secondo forno acceso', 'مشغّل الفرن التاني'); if(cv.length && on && w && !ou) st += ' · ' + L('copre ', 'ماسك مكان ') + bd(cv.join(', '));
   return '<section class="ch-p' + (on ? '' : ' no') + (ou ? ' ou' : '') + '"><div class="ch-h"><button type="button" class="ch-n" data-os-a="ch-o" data-v="' + i + '" aria-expanded="' + op + '"><b>' + bd(p.n) + '</b><small>' + st + ' · ' + tm + '</small></button><button type="button" class="ch-t' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="' + E(p.n) + '" data-os-a="ch-t" data-v="' + i + '"><i></i></button></div>'
    + (on ? '<div class="ch-r">' + X().roles.map(function(R){ var y = (p.r || []).indexOf(R[0]) >= 0; return '<button type="button" class="' + (y ? 'on' : '') + '" aria-pressed="' + y + '" data-os-a="ch-r" data-v="' + i + '|' + R[0] + '"><i>' + IC[R[0]] + '</i>' + L(SH[R[0]][0], SH[R[0]][1]) + '</button>'; }).join('') + '</div>' : '')
    + (op ? '<div class="ch-wd"><small>' + L('Viene ogni', 'بييجي كل') + '</small><div>' + [1, 2, 3, 4, 5, 6, 0].map(function(x){ var y = X().days(p.n).indexOf(x) >= 0; return '<button type="button" class="' + (y ? 'on' : '') + '" aria-pressed="' + y + '" data-os-a="ch-wd" data-v="' + i + '|' + x + '">' + L(DN[x][0], DN[x][1]) + '</button>'; }).join('') + '</div><p>' + L('Fisso ogni settimana, con i suoi orari e il suo lavoro.', 'ثابت كل أسبوع، ومعاه مواعيده وشغله.') + '</p></div><div class="ch-e"><label><small>' + L('Dalle', 'من') + '</small><input type="time" data-ch="' + i + '|from" value="' + E(p.from) + '"></label><label><small>' + L('Alle', 'لحد') + '</small><input type="time" data-ch="' + i + '|to" value="' + E(p.to) + '"></label>'
     + (p.from2 || p.to2 || T2 === i ? '<label><small>' + L('Poi dalle', 'وبعد الراحة من') + '</small><input type="time" data-ch="' + i + '|from2" value="' + E(p.from2) + '"></label><label><small>' + L('Alle', 'لحد') + '</small><input type="time" data-ch="' + i + '|to2" value="' + E(p.to2) + '"></label>' : '<button type="button" class="ch-b l ch-1" data-os-a="ch-2" data-v="' + i + '">＋ ' + L('Secondo orario (dopo la pausa)', 'وقت تاني (بعد الراحة)') + '</button>')
     + (D.l.length > 1 ? '<div class="ch-1 ch-u"><small>' + L('Quando non c’è, il suo lavoro lo fa', 'لما ما يبقاش موجود، شغله يروح لـ') + '</small><div class="ch-q">' + D.l.map(function(q, j){ return j === i ? '' : '<button type="button" class="' + (p.sub === q.n ? 'on' : '') + '" aria-pressed="' + (p.sub === q.n) + '" data-os-a="ch-u" data-v="' + i + '|' + j + '">' + bd(q.n) + '</button>'; }).join('') + '</div></div>' : '') + '<button type="button" class="ch-x" data-os-a="ch-d" data-v="' + i + '">🗑 ' + L('Togli da oggi', 'شيله من النهارده') + '</button></div>' : '') + '</section>';
  }).join('');
  var q = names(D.l); h += N ? '<section class="ch-p"><div class="ch-q">' + q.map(function(p){ return '<button type="button" data-os-a="ch-a" data-v="' + E(p.n) + '">＋ ' + bd(p.n) + '</button>'; }).join('') + '</div><div class="ch-f"><input id="chNew" type="text" autocomplete="off" maxlength="30" placeholder="' + L('Un altro nome', 'اسم تاني') + '"><button type="button" data-os-a="ch-a" data-v="">' + L('Aggiungi', 'زوّد') + '</button></div></section>' : '<button type="button" class="ch-b" data-os-a="ch-n">＋ ' + L('Aggiungi una persona', 'زوّد شخص') + '</button>';
  if(D.set) h += '<button type="button" class="ch-b" data-os-a="ch-k">💾 ' + L('Tieni così ogni settimana', 'خلّي ده الجدول الثابت') + '</button>';
  if(D.set) h += '<button type="button" class="ch-b l" data-os-a="ch-z">↺ ' + L('Torna allo schema di sempre', 'رجّع الجدول الثابت') + '</button>';
  h += '<button type="button" class="ch-b l" data-os-a="ch-s">⚙️ ' + L('Schema fisso, tempi e forni', 'الجدول الثابت والأوقات والأفران') + '</button>';
  return ['<div class="ti0"><b>👥 ' + L('Chi lavora adesso', 'مين شغال دلوقتي') + '</b><small>' + (D.set ? L('cambiato solo per oggi', 'متغيّر للنهارده بس') : L('come da schema', 'زي الجدول')) + '</small></div>', '<div class="ch" data-noar="1">' + h + '</div>'];
 }
 function draw(){ if(!V || bpOrdSheet.top() !== V) return; var b = document.querySelector('#bpOs .bd'), y = b ? b.scrollTop : 0; bpOrdSheet.draw(); b = document.querySelector('#bpOs .bd'); if(b) b.scrollTop = y; }
 function set(fn){ var l = X().day().l; fn(l); X().setDay(l); try{ navigator.vibrate && navigator.vibrate(10); }catch(e){} draw(); }
 function open(){
  if(!W.bpOrdSheet || !X()) return; O = -1; N = false; T2 = -1;
  V = {v: 'x', html: html, tap: function(a, v){
   if(String(a).slice(0, 3) !== 'ch-') return false; var k = String(v || '').split('|'), i = +k[0];
   if(a === 'ch-o'){ O = O === i ? -1 : i; return draw(); } if(a === 'ch-n'){ N = true; return draw(); }
   if(a === 'ch-2'){ T2 = i; return draw(); } if(a === 'ch-u') return set(function(l){ var n = l[+k[1]].n; l[i].sub = l[i].sub === n ? '' : n; });
   if(a === 'ch-wd'){ X().setWd(X().day().l[i], +k[1]); try{ navigator.vibrate && navigator.vibrate(10); }catch(e){} return draw(); } if(a === 'ch-k'){ X().keep(); try{ navigator.vibrate && navigator.vibrate([12, 40, 18]); }catch(e){} return draw(); }
   if(a === 'ch-t') return set(function(l){ if(l[i].off) delete l[i].off; else l[i].off = 1; });
   if(a === 'ch-r') return set(function(l){ var r = l[i].r = l[i].r || [], j = r.indexOf(k[1]); if(j >= 0) r.splice(j, 1); else r.push(k[1]); });
   if(a === 'ch-d'){ O = -1; return set(function(l){ l.splice(i, 1); }); }
   if(a === 'ch-a'){ var e = document.getElementById('chNew'), n = String(v || (e && e.value) || '').trim().slice(0, 30); if(!n){ e && e.focus(); return; } var w = names([]).filter(function(p){ return p.n === n; })[0]; N = false; return set(function(l){ l.push(w ? {n: w.n, r: (w.r || []).slice(), d: w.d || '', from: '', to: ''} : {n: n, r: [], d: '', from: '', to: ''}); O = l.length - 1; }); }
   if(a === 'ch-z'){ O = -1; X().setDay(null); return draw(); }
   if(a === 'ch-s'){ bpOrdSheet.close(); X().openSet(); return; }
  }}; bpOrdSheet.push(V);
 }
 document.addEventListener('change', function(e){ var t = e.target, k = t && t.getAttribute && t.getAttribute('data-ch'); if(!k) return; k = k.split('|'); set(function(l){ if(l[+k[0]]) l[+k[0]][k[1]] = String(t.value || ''); }); var n = (X().day().l[+k[0]] || {})[k[1]]; if(t.value && n && n !== t.value) try{ ssToast('🕒 ' + t.value + ' → ' + n); }catch(x){} });
 W.bpChi = {open: open};
})();
