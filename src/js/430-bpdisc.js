/* ===== b38.483 · حد الخصم اليدوي على الجهاز =====
   القفل الحقيقي في القاعدة (disclimit_01.sql، trigger على order_items). هنا بنسأل قبل الحفظ عشان الكاشير يعرف من الأول، ونفس القاعدة بالظبط:
   الحد لنفس الرقم في 12 ساعة · الكود الحقيقي وفرق Glovo/Deliveroo المدفوع من التطبيق مش محسوبين · تعديل من غير زيادة خصم مسموح. */
(function(){
 'use strict';
 var W = window; if(W.bpDisc) return;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function r2(n){ return Math.round(n * 100) / 100; }
 function max(){ var P = W.BP_PERMS; if(!P || P.owner || !P.perms || !P.perms.disc) return null; var m = P.perms.disc.max; return m === undefined || m === null || isNaN(+m) ? null : +m; }
 function free(why, pay){ return /^Voucher \S/.test(why) || (/^Allineato a /i.test(why) && /altro|glovo|deliveroo|just ?eat/i.test(pay || '')); }
 function given(o){ var t = 0; try{ (itemsByOrder.get(o.id) || []).forEach(function(i){ var n = String(i.product_name || ''), v = Number(i.line_total) || 0; if(v < 0 && !free(n.replace(/^Sconto manuale:?\s*/i, ''), o.payment_method)) t -= v; }); }catch(e){} return r2(t); }
 function k9(p){ return String(p || '').replace(/\D/g, '').slice(-9); }
 /* كام فاضل له يخصمه للزبون ده */
 function left(){
  var m = max(); if(m === null) return null; var ed = null, k = '', o0 = 0, oth = 0; try{ ed = editingOrderId; k = k9(document.getElementById('phone').value); }catch(e){}
  try{ (orders || []).forEach(function(o){ if(ed && String(o.id) === String(ed)){ o0 = given(o); return; } if(k.length < 9 || k9(o.phone) !== k || normStatus(o.status) === 'Annullato' || Date.now() - new Date(o.created_at).getTime() > 12 * 36e5) return; oth += given(o); }); }catch(e){}
  return {max: m, left: Math.max(o0, r2(Math.max(0, m - oth))), used: r2(oth)};
 }
 if(typeof bpAddSaveLayer === 'function') bpAddSaveLayer(75, async function(next){
  var d = 0, z = left(); if(!z) return next(); try{ d = getDiscountAmount(); if(free(getDiscountReason(), document.getElementById('payment').value)) d = 0; }catch(e){}
  if(!(d > z.left + 0.004)) return next();
  var t = L('Il tuo limite di sconto è ', 'أقصى خصم مسموح لك ') + euro(z.max) + L(' per cliente', ' للزبون') + (z.used ? L(' (già dati oggi: ', ' (واخد قبل كده النهارده: ') + euro(z.used) + ')' : '') + '.\n';
  if(!confirm(t + (z.left > 0 ? L('Metto ' + euro(z.left) + ' e salvo?', 'أخليه ' + euro(z.left) + ' وأحفظ؟') : L('Tolgo lo sconto e salvo?', 'أشيل الخصم وأحفظ؟')) + '\n' + L('Per di più chiedi al responsabile.', 'لو لازم أكتر كلّم المدير.'))) return null;
  var e = document.getElementById('discountAmountInput'); e.value = z.left > 0 ? String(z.left) : ''; if(!(z.left > 0)){ var w = document.getElementById('discountReasonInput'); if(w) w.value = ''; } renderCart();
  return next();
 }); else console.error('[bp] bpAddSaveLayer mancante: limite sconto (avviso) non attivo');
 W.bpDisc = {max: max, left: left};
})();
