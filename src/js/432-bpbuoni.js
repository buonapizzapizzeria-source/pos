
/* ===== b38.486 · Buoni pasto: شاشة واحدة لكل الأماكن (السلة، شاشة الأوردر، «دفع إزاي؟») =====
   بتكتب علامة واحدة في ملاحظات الأوردر [🎫 Buoni 2x7.00] والباقي بيتدفع كاش أو بطاقة (payment_method).
   الحساب كله في 038: bpBn / bpNet. الكاسا والتقارير والسواقين بيقروا منهم. */
(function(){
 'use strict';
 var W = window, D = document; if(W.bpBuoni) return;
 var KV = 'bp_bn_vals', w = null;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function r2(n){ return Math.round(n * 100) / 100; }
 function eur(n){ return '<bdi>' + r2(n).toFixed(2).replace('.', ',') + ' €</bdi>'; }
 function vals(){ var a = []; try{ a = JSON.parse(localStorage.getItem(KV) || '[]'); }catch(e){} return a.filter(function(x){ return x > 0; }); }
 function keep(v){ var a = [v].concat(vals().filter(function(x){ return x !== v; })).slice(0, 4); try{ localStorage.setItem(KV, JSON.stringify(a)); }catch(e){} }
 function strip(s){ return String(s || '').replace(BP_BN_RE, '').trim(); }
 function tag(n, v){ return '[🎫 Buoni ' + n + 'x' + v.toFixed(2) + ']'; }
 function close(){ if(!w) return false; w.remove(); w = null; return true; }
 /* total الإجمالي، cur البونات الحالية، pm طريقة الباقي، done(n, v, pm) — n = 0 يعني شيلهم */
 function sheet(total, cur, pm, done){
  close(); var a = vals(), v = cur ? cur.v : a[0] || 0, n = cur ? cur.n : 0, own = false, busy = false;
  function auto(){ if(!n && v) n = Math.max(1, Math.min(8, Math.floor(total / v + 0.001))); }
  auto(); w = D.createElement('div'); w.id = 'bpBnS'; w.className = 'no-print'; w.setAttribute('data-noar', '1'); D.body.appendChild(w);
  function paint(){
   var ch = a.concat([5, 6, 7, 8, 10]).filter(function(x, i, z){ return z.indexOf(x) === i; }).slice(0, 7).sort(function(x, y){ return x - y; }); if(v && ch.indexOf(v) < 0 && !own) ch.push(v);
   var raw = r2(n * v), left = r2(Math.max(0, total - raw)), lost = r2(Math.max(0, raw - total)), ok = n > 0 && v > 0; w.dir = L('ltr', 'rtl');
   w.innerHTML = '<div class="b" role="dialog" aria-modal="true"><div class="h"><b>🎫 ' + L('Buoni pasto', 'بونات أكل') + '</b><span>' + eur(total) + '</span><button type="button" data-b="x" aria-label="' + L('Chiudi', 'اقفل') + '">✕</button></div>' +
    '<h4>' + L('Quanto vale un buono?', 'البون الواحد بكام؟') + '</h4><div class="c">' + ch.map(function(x){ return '<button type="button" data-b="v" data-v="' + x + '" class="' + (x === v && !own ? 'on' : '') + '">' + String(x.toFixed(2)).replace('.', ',').replace(',00', '') + ' €</button>'; }).join('') + '<input type="text" inputmode="decimal" placeholder="' + L('altro', 'غيره') + '" aria-label="' + L('Altro valore', 'قيمة تانية') + '" value="' + (own && v ? String(v).replace('.', ',') : '') + '" class="' + (own ? 'on' : '') + '"></div>' +
    '<h4>' + L('Quanti buoni?', 'كام بون؟') + '</h4><div class="c n">' + [1, 2, 3, 4, 5, 6, 7, 8].map(function(x){ return '<button type="button" data-b="n" data-v="' + x + '" class="' + (x === n ? 'on' : '') + '">' + x + '</button>'; }).join('') + '</div>' +
    '<div class="s">' + (ok ? '<p><span>🎫 ' + n + ' × ' + eur(v) + '</span><b>' + eur(raw) + '</b></p><p class="' + (left ? 'l' : 'z') + '"><span>' + (left ? L('Resta da pagare', 'الباقي عليه') : L('Coperto tutto', 'مغطّي الأوردر كله')) + '</span><b>' + (left ? eur(left) : '✓') + '</b></p>' + (lost ? '<small>' + L('Il buono non dà resto: il cliente perde ', 'البون ما بيترجعش عليه فكة. الزبون هيخسر ') + eur(lost) + '</small>' : '') : '<small>' + L('Scegli il valore: è scritto sull’app o sul buono del cliente.', 'اختار القيمة: مكتوبة على أبلكيشن الزبون أو على البون.') + '</small>') + '</div>' +
    (left && ok ? '<div class="g"><button type="button" class="k" data-b="ok" data-v="Contanti">💶 ' + L('Differenza in contanti', 'الباقي كاش') + '</button><button type="button" class="d" data-b="ok" data-v="Carta">💳 ' + L('Differenza con carta', 'الباقي بطاقة') + '</button></div>' : '<div class="g"><button type="button" class="k" data-b="ok" data-v="' + (pm === 'Carta' ? 'Carta' : 'Contanti') + '"' + (ok ? '' : ' disabled') + '>✅ ' + L('Fatto', 'تمام') + '</button></div>') +
    (cur ? '<button type="button" class="r" data-b="rm">' + L('Togli i buoni', 'شيل البونات') + '</button>' : '') + '<p class="t">💡 ' + L('Passa i buoni sul POS e tieni la copia «esercente».', 'مرّر البونات على الجهاز، واحتفظ بنسخة «esercente».') + '</p></div>';
   if(busy) w.querySelectorAll('button').forEach(function(x){ x.disabled = true; });
  }
  w.addEventListener('input', function(e){ v = r2(Number(String(e.target.value).replace(',', '.')) || 0); own = true; n = 0; auto(); var s = e.target.selectionStart, t = e.target.value; paint(); var i = w.querySelector('input'); i.value = t; i.focus(); try{ i.setSelectionRange(s, s); }catch(x){} });
  w.addEventListener('click', function(e){
   e.stopPropagation(); if(e.target === w){ close(); return; } var b = e.target.closest('[data-b]'); if(!b || busy) return; var k = b.getAttribute('data-b'), x = b.getAttribute('data-v'); try{ navigator.vibrate && navigator.vibrate(8); }catch(z){}
   if(k === 'x'){ close(); return; } if(k === 'v'){ v = Number(x); own = false; n = 0; auto(); paint(); return; } if(k === 'n'){ n = Number(x); paint(); return; }
   busy = true; paint(); var me = w; if(k === 'ok') keep(v);
   Promise.resolve(done(k === 'rm' ? 0 : n, v, k === 'rm' ? pm : x)).then(function(){ if(w === me) close(); }, function(err){ busy = false; if(w === me) paint(); console.error('[buoni]', err); try{ bpFlash('⚠️ ' + L('Non salvato, riprova', 'ما اتحفظش، جرّب تاني')); }catch(z){} });
  });
  paint();
 }
 function cartSheet(){
  var N = el('notes'), P = el('payment'), t = 0; try{ t = cart.size ? getGrandTotal() : 0; }catch(e){} if(!N || !P) return;
  if(!(t > 0)){ try{ bpFlash('🛒 ' + L('Prima metti i prodotti nel carrello', 'حط الأصناف في السلة الأول')); }catch(e){} return; }
  sheet(t, bpBnOf(N.value, t), P.value, function(n, v, m){
   N.value = (strip(N.value) + (n ? ' ' + tag(n, v) : '')).trim(); N.dispatchEvent(new Event('input', {bubbles: true}));
   if(P.value !== m){ P.value = m; P.dispatchEvent(new Event('change', {bubbles: true})); } try{ onPaymentMethodChange(); }catch(e){}
  });
 }
 function orderSheet(o, then){
  if(!o) return; sheet(Number(o.total) || 0, bpBn(o), o.payment_method, async function(n, v, m){
   var f = await sb.from('orders').select('notes,payment_method').eq('id', o.id).maybeSingle(); if(f.error) throw f.error; var now = f.data || o; /* آخر نسخة، عشان ما نمسحش تعديل حد تاني */
   var nt = strip(now.notes); if(n){ nt = nt.replace(/\s*\[💶[^\]]*\]/g, '').trim() + ' ' + tag(n, v); }
   var u = {notes: nt}; if(m && m !== now.payment_method && /^(Contanti|Carta)$/.test(m)) u.payment_method = m;
   var r = await sb.from('orders').update(u).eq('id', o.id).select('id'); if(r.error) throw r.error; if(!r.data || !r.data.length) throw new Error('0');
   [o].concat((W.orders || (typeof orders !== 'undefined' && orders) || []).filter(function(x){ return x !== o && String(x.id) === String(o.id); }), (W.__storList || []).filter(function(x){ return x !== o && String(x.id) === String(o.id); })).forEach(function(x){ x.notes = nt; if(u.payment_method) x.payment_method = u.payment_method; });
   try{ renderOrders(); }catch(e){} try{ renderCassaReport(); }catch(e){}
   if(then) then(u.payment_method || now.payment_method);
  });
 }
 W.__bpBack && W.__bpBack.push(close);
 /* الشكل العريض القديم من غير شريط السلة الجديد: زرار تحت طرق الدفع */
 setInterval(function(){ var s = D.querySelector('#bpOrder [data-sel="payment"]'); if(!s || D.getElementById('bpBnBtn') || D.documentElement.classList.contains('bp-cx')) return; var b = D.createElement('button'); b.type = 'button'; b.id = 'bpBnBtn'; b.className = 'secondary'; b.textContent = '🎫 Buoni pasto'; b.onclick = cartSheet; s.insertAdjacentElement('afterend', b); }, 2500);
 W.bpBuoni = {cart: cartSheet, order: orderSheet, open: function(){ return !!w; }};
})();
