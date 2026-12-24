
/* ===== b38.511 · «الباقي»: الزبون اداك كام؟ =====
   شاشة واحدة للسلة ولكارت الأوردر: من 5 لـ100 والباقي مكتوب على كل زرار، ورقم حر (52)، واقتراح المبالغ اللي بتخلي الباقي رقم صحيح.
   الحفظ في الأماكن القديمة نفسها: cashGivenInput في السلة، وbpSaveCardCash في الأوردر. */
(function(){
 'use strict';
 var W = window, D = document; if(W.bpRestoUI) return;
 var w = null, DEN = [5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 100];
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function r2(n){ return Math.round((Number(n) || 0) * 100) / 100; }
 function f(n){ return r2(n).toFixed(2).replace('.', ',').replace(',00', ''); }
 function eur(n){ return '<bdi>' + f(n) + ' €</bdi>'; }
 function close(){ if(!w) return false; w.remove(); w = null; return true; }
 /* بيزوّد الفكة عشان ياخد ورق: 12 € ← 22 (الباقي 10)، 52 (الباقي 40) */
 function smart(t){
  var o = []; [t % 10, t % 5].forEach(function(r){ r = r2(r); if(!r) return; [5, 10, 20, 50, 100].forEach(function(b){ var v = r2(b + r); if(v > t && DEN.indexOf(v) < 0 && r2((v - t) % 5) === 0 && o.indexOf(v) < 0) o.push(v); }); });
  return o.sort(function(a, b){ return a - b; }).slice(0, 4);
 }
 /* o: {total, cur (رقم أو '0' أو ''), card, auto, pick(v)}: v = رقم، 0 = المبلغ بالظبط، null = أوتوماتيك */
 function open(o){
  close(); var t = r2(o.total), own = '';
  if(!(t > 0)){ try{ bpFlash('🛒 ' + L('Prima metti i prodotti nel carrello', 'حط الأصناف في السلة الأول')); }catch(e){} return; }
  w = D.createElement('div'); w.id = 'bpRs'; w.className = 'no-print'; w.setAttribute('data-noar', '1'); w.dir = L('ltr', 'rtl'); var c = o.cur === '0' ? 0 : Number(o.cur) || null, S = smart(t);
  if(c && DEN.indexOf(c) < 0 && S.indexOf(c) < 0) own = f(c);
  var b = function(v, k){ var x = r2(v - t), ok = x >= 0; return '<button type="button" data-rs="' + v + '" class="' + (c === v ? 'on' : '') + (k ? ' s' : '') + '"' + (ok ? '' : ' disabled') + '><b><bdi>' + f(v) + ' €</bdi></b><small>' + (ok ? (x ? L('resto ', 'الباقي ') + eur(x) : L('giusto', 'بالظبط')) : L('mancano ', 'ناقص ') + eur(-x)) + '</small></button>'; };
  w.innerHTML = '<div class="b" role="dialog" aria-modal="true"><div class="h"><b>💶 ' + L('Quanto ti dà?', 'الزبون اداك كام؟') + '</b><span>' + eur(t) + '</span><button type="button" data-rs="x" aria-label="' + L('Chiudi', 'اقفل') + '">✕</button></div>' +
   (o.card ? '<p class="cd">💳 ' + L('Ora è segnato con carta: se scegli un importo passa a contanti.', 'الأوردر متسجل كارت: لو اخترت مبلغ هيتحوّل كاش.') + '</p>' : '') +
   '<div class="i"><input type="text" inputmode="decimal" autocomplete="off" data-nomic="1" placeholder="' + L('Altro, es. 52', 'مثلًا 52') + '" aria-label="' + L('Importo ricevuto', 'المبلغ اللي اداه') + '" value="' + own + '"><button type="button" class="k" data-rs="ok" disabled></button></div>' +
   (S.length ? '<h4>' + L('Per dare un resto tondo', 'عشان الباقي يطلع رقم صحيح') + '</h4><div class="g">' + S.map(function(v){ return b(v, 1); }).join('') + '</div>' : '') +
   '<h4>' + L('Banconote', 'مبالغ جاهزة') + '</h4><div class="g">' + DEN.map(function(v){ return b(v); }).join('') + '</div>' +
   '<div class="e"><button type="button" data-rs="0" class="' + (c === 0 ? 'on' : '') + '">✔ ' + L('Importo giusto', 'المبلغ بالظبط') + '</button>' + (o.auto ? '<button type="button" data-rs="a">↺ ' + L('Automatico', 'أوتوماتيك') + '</button>' : '') + '</div></div>';
  D.body.appendChild(w); var i = w.querySelector('input'), k = w.querySelector('.k');
  function num(){ var s = i.value.trim().replace(',', '.'); return /^\d+(\.\d{0,2})?$/.test(s) ? r2(s) : NaN; }
  function live(){ var v = num(), ok = v >= t; k.disabled = !ok; k.className = 'k' + (i.value.trim() && !ok ? ' no' : ''); k.innerHTML = !i.value.trim() ? L('Resto', 'الباقي') : isNaN(v) ? L('Numero?', 'رقم؟') : ok ? '✓ ' + L('Resto ', 'الباقي ') + eur(v - t) : L('Mancano ', 'ناقص ') + eur(t - v); }
  live(); i.addEventListener('input', live); i.addEventListener('keydown', function(e){ if(e.key === 'Enter' && !k.disabled){ e.preventDefault(); done(num()); } });
  function done(v){ try{ navigator.vibrate && navigator.vibrate(12); }catch(e){} close(); o.pick(v === null ? null : v === t ? 0 : v); if(v !== null) try{ bpFlash(v > t ? '💶 ' + L('Resto ', 'الباقي ') + f(v - t) + ' €' : '✔ ' + L('Importo giusto, nessun resto', 'المبلغ بالظبط، مفيش باقي')); }catch(e){} }
  w.addEventListener('click', function(e){ e.stopPropagation(); if(e.target === w){ close(); return; } var x = e.target.closest('[data-rs]'); if(!x || x.disabled) return; var v = x.getAttribute('data-rs'); if(v === 'x') close(); else if(v === 'ok') done(num()); else if(v === 'a') done(null); else done(v === '0' ? t : Number(v)); });
 }
 function cart_(){
  var t = 0, P = D.getElementById('payment'); try{ t = bpCartNet(getGrandTotal()); }catch(e){} var card = !!P && P.value !== 'Contanti';
  open({total: t, cur: card ? '' : bpCashRaw() || String(bpCashGiven(getGrandTotal()) || ''), card: card, auto: !card, pick: function(v){
   if(P && P.value !== 'Contanti'){ P.value = 'Contanti'; P.dispatchEvent(new Event('change', {bubbles: true})); try{ onPaymentMethodChange(); }catch(e){} }
   var i = D.getElementById('cashGivenInput'); if(!i) return; i.value = v === null ? '' : String(v); try{ renderCart(); }catch(e){} i.dispatchEvent(new Event('input', {bubbles: true}));
  }});
 }
 function order(o, box){ var m = String(o.notes || '').match(/\[💶\s*Paga con\s*[^\d\]]*(\d+(?:[.,]\d+)?)/i); open({total: bpNet(o), cur: /\[💶\s*Giusto/i.test(o.notes || '') ? '0' : m ? m[1].replace(',', '.') : '', pick: function(v){ bpSaveCardCash(o, v || 0, box); }}); }
 W.__bpBack && W.__bpBack.push(close);
 W.bpRestoUI = {open: open, cart: cart_, order: order, smart: smart};
})();
