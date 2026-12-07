
/* b38.36: carrello. 💰 = PAGATO (conta in cassa). 💳 = solo promemoria «paga col POS», non è un pagamento. */
function bpCartPaid(kind){
 var n = el('notes'), pm = el('payment'); if(!n || !pm) return;
 var paid = BP_PAID_RE.test(n.value), v = n.value.replace(BP_PAID_RE, '').trim();
 if(kind === 'card'){
  pm.value = (!paid && pm.value === 'Carta') ? 'Contanti' : 'Carta';
 } else if(!paid){
  v = (v + ' [✅ PAGATO]').trim();
  if(pm.value === 'Da pagare') pm.value = 'Contanti';
 }
 n.value = v;
 n.dispatchEvent(new Event('input', {bubbles: true}));
 pm.dispatchEvent(new Event('change', {bubbles: true}));
 try{ if(navigator.vibrate) navigator.vibrate(30); }catch(e){}
 bpCartPaidSync();
}
function bpCartPaidSync(){
 var n = el('notes'), pm = el('payment'), box = el('bpCartPaid'); if(!n || !pm || !box) return;
 if(pm.value === 'Da pagare' && BP_PAID_RE.test(n.value)) n.value = n.value.replace(BP_PAID_RE, '').trim();
 var paid = BP_PAID_RE.test(n.value), pos = !paid && pm.value === 'Carta';
 var a = box.querySelector('[data-cp="cash"]'), b = box.querySelector('[data-cp="card"]');
 a.classList.toggle('on', paid); b.classList.toggle('on', pos);
 var ta = paid ? '✅ PAGATO ✓' : '💰 PAGATO', tb = pos ? '💳 PAGA CON POS ✓' : '💳 PAGA CON POS';
 if(a.textContent !== ta) a.textContent = ta;
 if(b.textContent !== tb) b.textContent = tb;
}
setInterval(bpCartPaidSync, 500);
document.addEventListener('change', function(e){ if(e.target && (e.target.id === 'payment' || e.target.id === 'notes')) setTimeout(bpCartPaidSync, 0); });
