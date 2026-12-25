/* ===== b38.542 · السلة: قائمة التوصيل والخصم والإضافة =====
   نفس الخانات الأصلية (deliveryFeeSelect, discountAmountInput, extraAmountInput…) منقولة جوه شكل جديد، فالحساب والحفظ والكود والحدود زي ما هي.
   الجديد: الإجمالي قدامك وبيتغيّر لحظتها، خصم بالنسبة، «خلّيها رقم صحيح»، وأسباب جاهزة. */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpSconto) return; var PC = 0, PV = 0, box = null, xo = false;
 function id(x){ return D.getElementById(x); }
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function r2(n){ return Math.round(n * 100) / 100; }
 function eur(n, g){ return '<bdi dir="ltr">' + (g || '') + Number(n || 0).toFixed(2).replace('.', ',') + ' €</bdi>'; }
 function sh(n){ return n % 1 ? n.toFixed(2).replace('.', ',') : String(n); }
 function set(e, h){ if(e && e.__h !== h){ e.__h = h; e.innerHTML = h; } }
 var RD = [['Cliente abituale', 'زبون دايم'], ['Ritardo', 'تأخير'], ['Errore ordine', 'غلطة في الأوردر'], ['Promo', 'عرض']], RX = [['Imballo', 'تغليف'], ['Ingrediente extra', 'مكوّن زيادة'], ['Mancia', 'بقشيش']];
 function build(){
  var w = D.querySelector('#p64Win .p64w[data-w="extra"]'); if(!w || !id('discountAmountInput') || !id('extraAmountInput')) return false; if(box && w.contains(box)) return true;
  box = D.createElement('div'); box.id = 'bpScx'; box.setAttribute('data-noar', '1');
  box.innerHTML = '<div class="tt"></div><section class="f"><h4></h4><div class="g"></div><p></p></section><section class="d"><h4></h4><div class="am"><button type="button" data-sx9="d-">−</button><label></label><button type="button" data-sx9="d+">+</button></div><div class="q"></div><div class="rs"></div><div class="wy"></div><p></p></section><section class="x"><button type="button" class="hx" data-sx9="xo"></button><div class="in"><div class="am"><button type="button" data-sx9="x-">−</button><label></label><button type="button" data-sx9="x+">+</button></div><div class="q"></div><div class="rs"></div><div class="wy"></div></div></section>';
  var t = w.querySelector('.p64wt'); t.after(box); w.classList.add('sc');
  [['.d', 'discountAmountInput', 'discountReasonInput'], ['.x', 'extraAmountInput', 'extraReasonInput']].forEach(function(x){ var s = box.querySelector(x[0]), a = id(x[1]), r = id(x[2]), rw = r.parentElement.classList.contains('extra-row') ? r : r.parentElement; a.setAttribute('data-nomic', ''); s.querySelector('.am label').appendChild(a); s.querySelector('.wy').appendChild(rw); });
  box.addEventListener('click', tap); id('discountAmountInput').addEventListener('input', function(){ PC = 0; }); return true;
 }
 function sub(){ try{ return getItemsSubtotal(); }catch(e){ return 0; } }
 function setD(v){ var e = id('discountAmountInput'); e.value = v > 0 ? String(r2(v)) : ''; if(!(v > 0)){ var r = id('discountReasonInput'); if(r && !/^Voucher /.test(r.value)) r.value = ''; } renderCart(); }
 function pct(p){ return Math.round(sub() * p / 10) / 10; }
 function raw(i){ var v = parseFloat(String((id(i) || {}).value || '').replace(',', '.')); return isNaN(v) || v < 0 ? 0 : v; }
 function chip(a, h, on, c){ return '<button type="button" data-sx9="' + a + '" aria-pressed="' + !!on + '" class="' + (on ? 'on ' : '') + (c || '') + '">' + h + '</button>'; }
 function paint(){
  if(!build() || !box.offsetParent) return; var S = sub(), fee = 0, dv = getDiscountAmount(), xv = getExtraAmount(), tot = 0, promo = 0; try{ fee = Number(getActiveDeliveryFee()) || 0; }catch(e){} try{ promo = bpPD(); }catch(e){} try{ tot = getGrandTotal(); }catch(e){} box.dir = L('ltr', 'rtl');
  var hd = D.querySelector('#p64Win .p64w[data-w="extra"] .p64wt>span'); if(hd){ hd.setAttribute('data-noar', '1'); var ht = L('Consegna · Sconto · Extra', 'توصيل · خصم · إضافة'); if(hd.textContent !== ht) hd.textContent = ht; }
  set(box.querySelector('.tt'), '<div><small>' + L('Totale cliente', 'الزبون هيدفع') + '</small><b>' + eur(tot) + '</b></div><p>' + [L('Prodotti ', 'الأصناف ') + eur(S), fee ? '🛵 ' + eur(fee, '+') : '', xv ? '➕ ' + eur(xv, '+') : '', dv ? '🏷️ ' + eur(dv, '−') : '', promo ? '🎁 ' + eur(promo, '−') : ''].filter(Boolean).map(function(x){ return '<span>' + x + '</span>'; }).join('') + '</p>');
  /* التوصيل */
  var sl = id('deliveryFeeSelect'), con = (id('type') || {}).value === 'Consegna', f = box.querySelector('.f'); f.hidden = !con || !sl;
  if(!f.hidden){ set(f.querySelector('h4'), '🛵 ' + L('Consegna', 'التوصيل')); set(f.querySelector('.g'), [].map.call(sl.options, function(o){ var v = parseFloat(o.value) || 0; return chip('f:' + o.value, v ? '<bdi dir="ltr">' + sh(v) + ' €</bdi>' : L('Gratis', 'ببلاش'), sl.value === o.value); }).join(''));
   var hn = id('bp93FeeHint'), k = hn && hn.className || '', ff = 0, ex = null; try{ ff = bpTplNum('ops.localFreeFrom', 0); ex = W.bpFeeEx && bpFeeEx.cart(); }catch(e){} var p = f.querySelector('p');
   set(p, k === 'man' ? '✋ ' + L('Scelta a mano ', 'اخترتها بإيدك ') + '<button type="button" data-sx9="fa">↺ ' + L('Automatica', 'تلقائي') + '</button>' : k === 'free' ? '✓ ' + (ex ? L('Cliente esente dalla consegna', 'الزبون معفي من التوصيل') : L('Gratis da ', 'مجاني من ') + eur(ff)) : k === 'pay' ? L('Gratis da ', 'مجاني من ') + eur(ff) + ' · ' + L('mancano ', 'فاضل ') + eur(Math.max(0, ff - (S + xv - dv - promo))) : ''); p.className = k; }
  /* الخصم */
  var d = box.querySelector('.d'), why = String((id('discountReasonInput') || {}).value || ''), vo = /^Voucher /.test(why), lim = null; try{ lim = W.bpDisc && bpDisc.left(); }catch(e){}
  set(d.querySelector('h4'), '<span>🏷️ ' + L('Sconto', 'الخصم') + '</span>' + (dv ? chip('d0', '✕ ' + L('Togli', 'شيله')) : '')); d.classList.toggle('on', dv > 0);
  var whole = Math.floor(tot + .001), fr = r2(tot - whole);
  set(d.querySelector('.q'), [.5, 1, 2, 3, 5].map(function(v){ return chip('d:' + v, '<bdi dir="ltr">' + sh(v) + ' €</bdi>', !PC && dv === v); }).join('') + [10, 15, 20].map(function(v){ return chip('p:' + v, '<bdi dir="ltr">' + v + '%</bdi>', PC === v, 'pc'); }).join('') + (fr > 0 && whole > 0 && !vo ? chip('rd', '✨ ' + L('Fai ', 'خلّيها ') + '<bdi dir="ltr">' + whole + ' €</bdi>', false, 'rd') : ''));
  set(d.querySelector('.rs'), dv && !vo ? RD.map(function(x){ return chip('wd:' + x[0], L(x[0], x[1]), why === x[0]); }).join('') : '');
  set(d.querySelector('p'), (vo ? '🎟️ <bdi>' + why.replace(/[<>&]/g, '') + '</bdi>' : '') + (raw('discountAmountInput') > dv + .004 ? '⚠️ ' + L('Lo sconto non può superare il totale', 'الخصم ما يعدّيش الإجمالي') : lim && !vo ? (dv > lim.left + .004 ? '⚠️ ' : '🔒 ') + L('Puoi scontare fino a ', 'أقصى خصم ليك للزبون ده ') + eur(lim.left) : '')); d.classList.toggle('ko', !!(lim && !vo && dv > lim.left + .004));
  /* الإضافة */
  var x = box.querySelector('.x'), w2 = String((id('extraReasonInput') || {}).value || ''), op = xo || xv > 0; x.classList.toggle('op', op);
  set(x.querySelector('.hx'), '<span>➕ ' + L('Aggiungi un importo', 'زوّد مبلغ') + '</span><b>' + (xv ? eur(xv, '+') : op ? '' : '＋') + '</b>'); set(x.querySelector('.q'), [.5, 1, 2, 5].map(function(v){ return chip('x:' + v, '<bdi dir="ltr">+' + sh(v) + ' €</bdi>'); }).join('') + (xv ? chip('x0', '✕ ' + L('Togli', 'شيله')) : '')); set(x.querySelector('.rs'), xv ? RX.map(function(z){ return chip('wx:' + z[0], L(z[0], z[1]), w2 === z[0]); }).join('') : '');
  ['discountReasonInput', 'extraReasonInput'].forEach(function(i){ var e = id(i), t = L('Motivo (facoltativo)', 'السبب (لو تحب)'); if(e && e.placeholder !== t) e.placeholder = t; });
 }
 function tap(e){
  var b = e.target.closest('[data-sx9]'); if(!b) return; e.preventDefault(); var a = b.getAttribute('data-sx9'), v = a.split(':')[1], k = a.split(':')[0]; try{ navigator.vibrate && navigator.vibrate(8); }catch(z){}
  if(k === 'f'){ var s = id('deliveryFeeSelect'); s.value = v; try{ __bpFeeManual(); }catch(z){} s.dispatchEvent(new Event('change', {bubbles: true})); try{ refreshFeeSeg(); }catch(z){} renderCart(); }
  else if(k === 'fa'){ __bpFeeResetManual(); renderCart(); }
  else if(k === 'd0'){ PC = 0; setD(0); } else if(k === 'd'){ PC = 0; setD(getDiscountAmount() === +v ? 0 : +v); } else if(k === 'd-' || k === 'd+'){ PC = 0; setD(Math.max(0, getDiscountAmount() + (k === 'd+' ? .5 : -.5))); }
  else if(k === 'p'){ if(PC === +v){ PC = 0; setD(0); } else { PC = +v; PV = pct(PC); setD(PV); } } else if(k === 'rd'){ PC = 0; var t = getGrandTotal(), w = r2(t - Math.floor(t + .001)); setD(getDiscountAmount() + w); }
  else if(k === 'wd' || k === 'wx'){ var i = id(k === 'wd' ? 'discountReasonInput' : 'extraReasonInput'); i.value = i.value === v ? '' : v; renderCart(); }
  else if(k === 'xo') xo = !(xo || getExtraAmount() > 0); else if(k === 'x0'){ bpAddExtra(0); id('extraReasonInput').value = ''; renderCart(); } else if(k === 'x') bpAddExtra(+v); else if(k === 'x+') bpAddExtra(.5); else if(k === 'x-'){ var y = Math.max(0, getExtraAmount() - .5); id('extraAmountInput').value = y ? String(r2(y)) : ''; renderCart(); }
  paint();
 }
 /* النسبة بتتحسب تاني لو السلة اتغيّرت، إلا لو حد كتب رقم بإيده */
 bpCartBefore(function(){ if(!PC) return; var e = id('discountAmountInput'); if(!cart.size || !e || Math.abs(raw('discountAmountInput') - PV) > .004){ PC = 0; return; } var n = pct(PC); if(n !== PV){ PV = n; e.value = String(n); } });
 bpCartAfter(function(){ try{ paint(); }catch(e){ console.warn('[sconto]', e); } });
 (function go(n){ try{ if(!build() && n < 120) setTimeout(function(){ go(n + 1); }, 500); }catch(e){ console.warn('[sconto]', e); } })(0);
 D.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('#newTab,#cxTop')) setTimeout(function(){ try{ paint(); }catch(x){} }, 60); }, true);
 W.bpSconto = {paint: paint};
})();
