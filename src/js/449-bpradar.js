/* ===== b38.496 · «الرادار»: كل اللي جاي النهارده بالأرقام، في شاشة البيتزايولو وشاشة الكباب والفريتي =====
   شفت النهار لوحده وشفت بالليل لوحده (الحد من إعدادات الوردية bpShift.split). أرقام بس، ومفيش حساب جديد: قراية الأصناف من bpGruppo.parse (415) والتقسيم من bpWorkCat.
   فيه شغل: شريط رفيع فوق، ودوسة تفتحه كبير. مفيش شغل: بيملا الشاشة مكان «كله خلص». */
(function(){
 'use strict';
 var W = window, D = document; if(W.bpRadar) return;
 var stn = 'pizza', ov = null, SH = ['morning', 'evening'];
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function hm(t){ var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
 function split(){ var m = null; try{ m = /^(\d{1,2}):(\d{2})$/.exec(bpShift.cfg().split); }catch(e){} return m ? m[1] * 60 + +m[2] : 1080; }
 function shOf(t){ var d = new Date(t); return d.getHours() * 60 + d.getMinutes() < split() && d.getHours() >= 5 ? 'morning' : 'evening'; }
 function day(t){ return new Date(t - 5 * 36e5).toDateString(); }
 function calz(x){ var c = ''; try{ c = (bpRcFindProd(x.t) || {}).category || ''; }catch(e){} return /calzon/i.test(c + ' ' + x.t); }
 /* {morning:{n (فاضل), tot, ord, g:{نوع:عدد}, fx:{فريتي بالاسم}, slots, bl}, evening:…} */
 function data(s){
  s = s || stn; var P = W.__pz, h = P && P.h, R = {}, now = Date.now(); SH.forEach(function(k){ R[k] = {n: 0, tot: 0, ord: 0, g: {}, fx: {}, slots: {}, bl: [], alg: 0, next: 0}; }); if(!h || !W.bpGruppo || !bpGruppo.parse) return R;
  h.allOrders().forEach(function(o){
   var st = h.stOf(o); if(st === 'Annullato' || o.online_pending) return; var tg = h.targetMs(o), cr = o.created_at ? new Date(o.created_at).getTime() : now, t = isNaN(tg.ms) || tg.ms == null ? cr : tg.ms; if(day(t) !== day(now)) return;
   if(!h.itemsOf(o.id).length){ if(/^(Nuovo|In preparazione)$/.test(st)) try{ bpKitchenLoadItems(o); }catch(e){} return; }
   var Z; try{ Z = bpGruppo.parse(o); }catch(e){ return; } var gone = !/^(Nuovo|In preparazione)$/.test(st) || (s === 'pizza' ? P.allDone(o) : P.kDone(o)), S = R[shOf(t)], left = 0, tot = 0, dn = {};
   if(s === 'pizza' && !gone) try{ var da = h.doneArr(o); h.pzLines(o).forEach(function(i, k){ if(da.indexOf(h.lineKey(i, k)) >= 0) dn[i.id] = 1; }); }catch(e){}
   function add(k, q, x){ tot += q; if(gone || x && dn[x.id]) return; left += q; S.g[k] = (S.g[k] || 0) + q; }
   if(s === 'pizza') Z.p.forEach(function(x){ var T = x.tag || ''; add(calz(x) ? 'calz' : /BABY/i.test(T) ? 'baby' : x.fam ? 'maxi' : 'nor', x.q, x); if(gone || dn[x.id]) return; if(/GLUTIN/i.test(T)) S.g._sg = (S.g._sg || 0) + x.q; else if(/INTEGRAL/i.test(T)) S.g._int = (S.g._int || 0) + x.q; });
   else {
    Z.k.forEach(function(x){ add(x.box ? 'box' : /piadin|durum/i.test(x.t) ? 'pia' : 'pan', x.q, x); }); Z.p.forEach(function(x){ if(x.keb) add('kpz', x.q, x); });
    Z.f.forEach(function(x){ if(x.on) add(x.fam ? 'fmx' : 'fpz', x.q, x); else if(x.menu || x.one) add('pat', x.q, x); else { add('fri', x.q, x); if(!gone) S.fx[x.t] = (S.fx[x.t] || 0) + x.q; } });
   }
   S.tot += tot; if(!left) return; S.n += left; S.ord++; if(Z.alg.length) S.alg++; var sl = new Date(t); sl.setMinutes(sl.getMinutes() < 30 ? 0 : 30, 0, 0); S.slots[+sl] = (S.slots[+sl] || 0) + left; S.bl.push({t: t, q: left, a: Z.alg.length}); if(!S.next || t < S.next) S.next = t;
  }); return R;
 }
 var TY = {pizza: [['nor', '🍕', 'Pizze', 'بيتزا عادية'], ['maxi', '👨‍👩‍👧', 'Maxi', 'ماكسي'], ['baby', '🧒', 'Baby', 'بيبي'], ['calz', '🥟', 'Calzoni', 'كالسوني'], ['_int', '🌾', 'di cui integrali', 'منهم إنتجرالي'], ['_sg', '⚠️', 'di cui senza glutine', 'منهم من غير جلوتين']],
  cucina: [['pan', '🥙', 'Panini', 'بانينو'], ['pia', '🌯', 'Piadine', 'بيادينا'], ['box', '🥡', 'Vaschette e box', 'فاسكيتا وبوكس'], ['kpz', '🍕', 'Carne per pizza', 'لحمة على بيتزا'], ['pat', '🍟', 'Patatine', 'بطاطس'], ['fpz', '🍟', 'Patatine su pizza', 'بطاطس على بيتزا'], ['fmx', '🍟', 'Patatine su Maxi', 'بطاطس على ماكسي'], ['fri', '🍤', 'Fritti', 'فريتي']]};
 function nm(k){ return k === 'morning' ? '☀️ ' + L('Giorno', 'شفت النهار') : '🌙 ' + L('Sera', 'شفت بالليل'); }
 function ic(){ return stn === 'pizza' ? '🍕' : '🥙'; }
 function inT(t){ var m = Math.round((t - Date.now()) / 6e4); return m <= 0 ? L('adesso', 'دلوقتي') : m < 60 ? L('tra ' + m + ' min', 'بعد ' + m + ' دقيقة') : L('tra ' + Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 : ''), 'بعد ' + Math.floor(m / 60) + ' س' + (m % 60 ? ' و' + m % 60 + ' د' : '')); }
 /* كل نقطة = أوردر، ومكانها على ميناء الساعة هو ميعاده؛ حجمها على قد عدد الحاجات */
 function dial(R){
  var b = R.morning.bl.map(function(x){ return [x, 'm']; }).concat(R.evening.bl.map(function(x){ return [x, 'e']; })), n = R.morning.n + R.evening.n, seen = {}, now = new Date(), a0 = ((now.getHours() % 12) * 60 + now.getMinutes()) / 2;
  return '<div class="rd-d" aria-hidden="true"><s></s><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="92"/><circle cx="100" cy="100" r="66"/><circle cx="100" cy="100" r="40"/>' + [12, 3, 6, 9].map(function(c, i){ var A = i * Math.PI / 2; return '<text x="' + (100 + 82 * Math.sin(A)).toFixed(0) + '" y="' + (104 - 82 * Math.cos(A)).toFixed(0) + '">' + c + '</text>'; }).join('') +
   '<path class="nw" d="M100 60V10" transform="rotate(' + a0 + ' 100 100)"/>' + b.map(function(z){ var d = new Date(z[0].t), m = (d.getHours() % 12) * 60 + d.getMinutes(), k = Math.floor(m / 15), c = seen[k] = (seen[k] || 0) + 1, A = m / 720 * 2 * Math.PI, r = 74 - ((c - 1) % 4) * 11; return '<circle class="b ' + z[1] + (z[0].a ? ' a' : '') + '" cx="' + (100 + r * Math.sin(A)).toFixed(1) + '" cy="' + (100 - r * Math.cos(A)).toFixed(1) + '" r="' + Math.min(8, 3.4 + Math.sqrt(z[0].q)).toFixed(1) + '"/>'; }).join('') + '</svg><b>' + n + '<small>' + L('da fare', 'فاضل') + '</small></b></div>';
 }
 function shift(k, S, cur){
  var dn = S.tot - S.n, g = TY[stn].filter(function(t){ return S.g[t[0]]; }), sl = Object.keys(S.slots).map(Number).sort(function(a, b){ return a - b; }), mx = Math.max.apply(null, sl.map(function(x){ return S.slots[x]; }).concat(1)), fx = Object.keys(S.fx).sort(function(a, b){ return S.fx[b] - S.fx[a]; });
  return '<section class="rd-s ' + k + (cur ? ' cur' : '') + '"><div class="rd-h"><span><b>' + nm(k) + '</b><small>' + (S.n ? S.ord + ' ' + L(S.ord === 1 ? 'ordine' : 'ordini', 'أوردر') + ' · ' + L('il primo alle ', 'أولهم ') + '<bdi>' + hm(S.next) + '</bdi> ' + inT(S.next) : S.tot ? L('tutto fatto ✓', 'خلص كله ✓') : L('ancora niente', 'لسه مفيش')) + '</small></span><u>' + (S.n || (S.tot ? '✓' : '0')) + '</u></div>' +
   (S.tot && dn ? '<div class="rd-p"><i style="width:' + Math.round(dn / S.tot * 100) + '%"></i><em>' + L('fatti ', 'خلص ') + '<bdi>' + dn + ' / ' + S.tot + '</bdi></em></div>' : '') +
   (g.length ? '<div class="rd-g">' + g.map(function(t){ return '<div class="' + (t[0].charAt(0) === '_' ? 'of ' : '') + t[0].replace('_', 'x') + '"><b>' + S.g[t[0]] + '</b><span>' + t[1] + ' ' + L(t[2], t[3]) + '</span></div>'; }).join('') + '</div>' : '') +
   (fx.length ? '<p class="rd-f">' + fx.map(function(x){ return '<span><b>' + S.fx[x] + '</b> <bdi>' + E(x) + '</bdi></span>'; }).join('') + '</p>' : '') + (S.alg ? '<p class="rd-a">⚠️ ' + S.alg + ' ' + L(S.alg === 1 ? 'ordine con allergia' : 'ordini con allergia', 'أوردر فيه حساسية') + '</p>' : '') +
   (sl.length > 1 ? '<div class="rd-t">' + sl.map(function(x){ return '<div><b>' + S.slots[x] + '</b><i style="height:' + Math.max(6, Math.round(S.slots[x] / mx * 46)) + 'px"></i><small>' + hm(x) + '</small></div>'; }).join('') + '</div>' : '') + '</section>';
 }
 function big(s){
  stn = s || stn; var R = data(), c = shOf(Date.now()), o = !R.morning.n && (R.evening.n || c === 'evening') ? ['evening', 'morning'] : SH; if(!R.morning.tot && !R.evening.tot) return '';
  return '<div class="rd-b">' + '<div class="rd-top">' + dial(R) + '<div><b>' + L('Radar di oggi', 'رادار النهارده') + '</b><p>' + (stn === 'pizza' ? L('Pizze e calzoni in arrivo', 'البيتزا والكالسوني اللي جايين') : L('Kebab, fritti e patatine in arrivo', 'الكباب والفريتي والبطاطس اللي جايين')) + '</p></div></div><div class="rd-2">' + o.map(function(k){ return shift(k, R[k], k === c); }).join('') + '</div></div>';
 }
 /* الشريط الرفيع وقت الشغل */
 function bar(){ var R = data(), c = shOf(Date.now()); if(!R.morning.tot && !R.evening.tot) return ''; return '<i class="rd-i"></i>' + SH.map(function(k){ var S = R[k]; return '<span class="' + k + (k === c ? ' cur' : '') + '">' + (k === 'morning' ? '☀️ ' + L('Giorno', 'النهار') : '🌙 ' + L('Sera', 'بالليل')) + ' <b>' + (S.n || (S.tot ? '✓' : '0')) + '</b></span>'; }).join('') + '<em>' + L('Radar', 'الرادار') + ' ▾</em>'; }
 function paint(bk, s, busy){
  stn = s; var el = bk.querySelector('#bpRd'), h = busy ? bar() : ''; if(!h){ if(el) el.remove(); } else { if(!el){ el = D.createElement('button'); el.type = 'button'; el.id = 'bpRd'; el.setAttribute('aria-label', L('Radar', 'الرادار')); el.addEventListener('click', function(e){ e.stopPropagation(); open(bk); }); bk.querySelector('.bk-top').after(el); } if(el.__h !== h){ el.__h = h; el.innerHTML = h; } }
  if(ov && ov.isConnected) fill();
 }
 function fill(){ var h = big(), m = ov.querySelector('.rd-m'); if(m.__h !== h){ m.__h = h; m.innerHTML = h || '<p class="rd-0">' + L('Ancora niente per oggi', 'لسه مفيش حاجة النهارده') + '</p>'; } }
 function shut(){ if(ov){ ov.remove(); ov = null; } }
 function open(bk){ shut(); ov = D.createElement('div'); ov.id = 'bpRdO'; ov.dir = L('ltr', 'rtl'); ov.innerHTML = '<div class="rd-x"><button type="button" aria-label="' + L('Chiudi', 'اقفل') + '">✕</button><div class="rd-m"></div></div>'; ov.addEventListener('click', function(e){ e.stopPropagation(); if(e.target === ov || e.target.closest('.rd-x>button')) shut(); }); bk.appendChild(ov); fill(); try{ navigator.vibrate && navigator.vibrate(9); }catch(e){} }
 W.__bpBack && W.__bpBack.push(function(){ if(!ov || !ov.isConnected) return false; shut(); return true; });
 W.bpRadar = {data: data, big: big, paint: paint, shift: shOf};
})();
