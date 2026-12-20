/* b38.280 · «Solo ⇄ Menù»: nel carrello un prodotto (panino/piadina/kebab…) diventa il suo «MENÙ …» (prezzo del listino) e viceversa, senza cancellare.
   Si sostituisce il prodotto con quello gemello del listino: prezzo, stampa, cucina e scarico magazzino (ricetta del menù) seguono da soli. Le pizze restano con il flag +Menù già esistente. */
(function(){ try{
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
 function norm(s){ return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
 function isMenuName(n){ return /^men[uù]\s+/i.test(String(n || '').trim()); }
 function stripMenu(n){ return String(n || '').trim().replace(/^men[uù]\s+/i, ''); }
 function eur(v){ return Number(v || 0).toFixed(2).replace('.', ',') + ' €'; }
 function twin(it){
  var all = (typeof allMenu !== 'undefined' && allMenu) || [], nm = String(it.name || '');
  var want = isMenuName(nm) ? norm(stripMenu(nm)) : null, i, p;
  for(i = 0; i < all.length; i++){
   p = all[i]; if(p.active === false || p.is_available === false) continue;
   if(want){ if(!isMenuName(p.name) && norm(p.name) === want) return p; }
   else if(isMenuName(p.name) && norm(stripMenu(p.name)) === norm(nm)) return p;
  }
  return null;
 }
 function isPizza(it){ return /pizz/i.test(String(it.category || '')) && !isMenuName(it.name) && !/kebab|calzone/i.test(String(it.name || '')) && false; }
 function swap(key){
  var it = cart.get(key); if(!it) return; var p = twin(it); if(!p) return;
  var base = Number(p.price_normal || 0), extra = Number(it.extraPrice || 0);
  var n = {menu_id: p.id, name: p.name, category: p.category || '', baseDesc: p.description || '', size: 'Normale', basePrice: base, extraPrice: extra, price: Math.round((base + extra) * 100) / 100, qty: 1,
   removedIngs: (it.removedIngs || []).slice(), addedIngs: (it.addedIngs || []).slice(), itemNote: it.itemNote || ''};
  if(it.drink && isMenuName(p.name)) n.drink = it.drink;
  var nk = 'swap-' + Date.now();
  var sig = function(x){ return JSON.stringify([x.menu_id, x.size, x.removedIngs || [], x.addedIngs || [], x.itemNote || '', Number(x.extraPrice || 0), x.drink || '']); }, same = null;
  cart.forEach(function(x, k){ if(!same && k !== key && sig(x) === sig(n)) same = x; });
  if(same){ same.qty = Number(same.qty || 1) + 1; if(Number(it.qty) > 1) it.qty--; else cart.delete(key); try{ if(navigator.vibrate) navigator.vibrate(12); }catch(e){} renderCart(); return; }
  if(Number(it.qty) > 1){ it.qty--; cart.set(nk, n); }
  else { var arr = Array.from(cart.entries()); cart.clear(); arr.forEach(function(e){ if(e[0] === key) cart.set(nk, n); else cart.set(e[0], e[1]); }); }
  try{ if(navigator.vibrate) navigator.vibrate(12); }catch(e){}
  renderCart();
 }
 function decorate(){
  var keys = Array.from(cart.keys());
  [].forEach.call(document.querySelectorAll('#cart .cartrow'), function(row, i){
   var key = keys[i], it = cart.get(key); if(!it || row.getAttribute('data-sw')) return; row.setAttribute('data-sw', '1');
   if(it.menu_id == null && !it.name) return;
   var p = twin(it); if(!p) return;
   var toMenu = !isMenuName(it.name), b = document.createElement('button'); b.type = 'button'; b.className = 'cart-mod-btn bp-swap' + (toMenu ? '' : ' on'); b.setAttribute('data-noar', '1');
   var pr = Number(p.price_normal || 0) + Number(it.extraPrice || 0);
   b.textContent = toMenu ? (window.bpL ? bpL('🍟🥤 Passa a Menù · ', '🍟🥤 حوّل لمنيو · ') : '🍟🥤 Passa a Menù · ') + eur(pr)
                          : (window.bpL ? bpL('↩️ Solo ', '↩️ بدون منيو · ') : '↩️ Solo ') + stripMenu(it.name) + ' · ' + eur(pr);
   b.onclick = function(ev){ ev.stopPropagation(); swap(key); };
   var cm = row.querySelector('.cart-mods'); (cm || row).appendChild(b);
  });
 }
 var st = document.createElement('style'); st.id = 'bpSwapCss';
 st.textContent = '#cart .bp-swap{margin-top:6px;font-weight:800;background:#fff4d6;border:2px solid #f79009;color:#7a2e0e}#cart .bp-swap.on{background:#16794b;border-color:#16794b;color:#fff}';
 document.head.appendChild(st);
 window.bpMenuSwap = swap; window.bpMenuTwinOf = twin; /* b38.332: NON window.bpMenuTwin: quel nome è la ricerca (lista, prodotto) del parser vocale in 059.13 e veniva sovrascritto da questa (it) */
 if(typeof bpCartAfter === 'function') bpCartAfter(function(){ try{ decorate(); }catch(e){ console.error(e); } });
}catch(e){ console.error('menuswap', e); } })();
