/* b38.268 · «⚖️ Confezioni» — calcolatrice dentro ogni riga del nuovo acquisto (solo scrive Qtà / Unità / € unit. della riga).
   Esempio: 3 confezioni da 750 g a 4,50 € l'una → Qtà 2,25 kg, 6,00 €/kg. Tre modi di inserire il prezzo: a confezione, al kg, totale pagato.
   Non cambia il modello dati dell'acquisto: usa i campi normali della riga (quindi magazzino e costi funzionano come prima).
   Stop: localStorage.bp_packcalc='0'. */
(function(){
 if(window.__bpPackCalc) return; window.__bpPackCalc = 1;
 var ST = {}; /* stato per riga (indice) */
 function X(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
 function num(v){ var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; }
 function r(n, d){ var f = Math.pow(10, d); return Math.round(n * f) / f; }
 function eur(n){ return (Math.round(n * 100) / 100).toFixed(2).replace('.', ',') + ' €'; }
 function fq(n){ return String(r(n, 3)).replace('.', ','); }
 function st(i){ return ST[i] || (ST[i] = {n: 1, w: '', unit: 'g', mode: 'pack', price: '', open: false, auto: false}); }
 function calc(s){
  var n = Math.max(0, num(s.n)), w = num(s.w), pr = num(s.price); if(!(n > 0) || !(w > 0) || !(pr > 0)) return null;
  var base = w / 1000 * n; /* kg o litri totali */
  var tot = s.mode === 'pack' ? pr * n : s.mode === 'kg' ? pr * base : pr;
  return {base: base, tot: tot, perBase: tot / base, perPack: tot / n};
 }
 function panel(i){
  var s = st(i), c = calc(s), u = s.unit === 'ml' ? 'lt' : 'kg';
  var chips = [250, 330, 350, 400, 500, 650, 750, 1000].map(function(g){ return '<button type="button" data-pk="chip" data-v="' + g + '" class="' + (num(s.w) === g ? 'on' : '') + '">' + g + '</button>'; }).join('');
  var lab = s.mode === 'pack' ? 'Prezzo di UNA confezione (€)' : s.mode === 'kg' ? 'Prezzo al ' + u + ' (€)' : 'Totale pagato (€)';
  return '<div class="pk-box" data-pkbox="' + i + '"><div class="pk-t">⚖️ Calcolatrice confezioni <small class="bp-arh">حاسبة العبوات</small></div>' +
   '<label>Quante confezioni<div class="pk-st"><button type="button" data-pk="dn">−</button><input data-pkf="n" type="number" inputmode="decimal" min="0" step="1" value="' + X(s.n) + '"><button type="button" data-pk="up">＋</button></div></label>' +
   '<label>Peso/volume di una confezione<div class="pk-w"><input data-pkf="w" type="number" inputmode="decimal" min="0" placeholder="es. 750" value="' + X(s.w) + '"><span class="pk-u"><button type="button" data-pk="unit" data-v="g" class="' + (s.unit === 'g' ? 'on' : '') + '">g</button><button type="button" data-pk="unit" data-v="ml" class="' + (s.unit === 'ml' ? 'on' : '') + '">ml</button></span></div></label>' +
   '<div class="pk-chips">' + chips + '</div>' +
   '<div class="pk-seg"><button type="button" data-pk="mode" data-v="pack" class="' + (s.mode === 'pack' ? 'on' : '') + '">A confezione</button><button type="button" data-pk="mode" data-v="kg" class="' + (s.mode === 'kg' ? 'on' : '') + '">Al ' + u + '</button><button type="button" data-pk="mode" data-v="tot" class="' + (s.mode === 'tot' ? 'on' : '') + '">Totale</button></div>' +
   '<label>' + lab + '<input data-pkf="price" type="number" inputmode="decimal" min="0" step="0.01" value="' + X(s.price) + '"></label>' +
   '<div class="pk-res" data-pkres>' + res(s) + '</div>' +
   '<button type="button" class="pk-use" data-pk="use"' + (c ? '' : ' disabled') + '>✅ Usa questi valori</button><button type="button" class="pk-skip" data-pk="skip">Salta<span class="bp-arh"> · لا أحتاجها</span></button></div>';
 }
 function res(s){
  var c = calc(s), u = s.unit === 'ml' ? 'lt' : 'kg'; if(!c) return '<span class="pk-hint">Inserisci confezioni, peso e prezzo</span>';
  return '<div><small>Quantità totale</small><b>' + fq(c.base) + ' ' + u + '</b></div><div><small>Spesa</small><b>' + eur(c.tot) + '</b></div><div><small>Costo al ' + u + '</small><b>' + eur(c.perBase) + '</b></div>';
 }
 function refresh(box){
  var i = Number(box.getAttribute('data-pkbox')), s = st(i), rs = box.querySelector('[data-pkres]'), use = box.querySelector('[data-pk="use"]'); if(rs) rs.innerHTML = res(s); if(use) use.disabled = !calc(s);
 }
 function fire(el, ev){ el.dispatchEvent(new Event(ev, {bubbles: true})); }
 function apply(box){
  var i = Number(box.getAttribute('data-pkbox')), s = st(i), c = calc(s); if(!c) return;
  var o = document.getElementById('bp36P'), li = o && o.querySelector('[data-li="' + i + '"]'); if(!li) return;
  var u = s.unit === 'ml' ? 'lt' : 'kg', sel = li.querySelector('[data-lu]');
  s.auto = true; s.open = false;
  if(sel){ sel.value = u; fire(sel, 'input'); fire(sel, 'change'); } /* il form si ridisegna */
  setTimeout(function(){
   var li2 = document.getElementById('bp36P').querySelector('[data-li="' + i + '"]'); if(!li2) return;
   var q = li2.querySelector('[data-lq]'), p = li2.querySelector('[data-lp]');
   if(q){ q.value = String(r(c.base, 3)); fire(q, 'input'); }
   if(p){ p.value = String(r(c.perBase, 4)); fire(p, 'input'); }
   ST[i] = {n: 1, w: '', unit: 'g', mode: 'pack', price: '', open: false, auto: true}; var bx = li2.querySelector('.pk-box'); if(bx) bx.remove(); var lt = li2.querySelector('.bp36-lt'); try{ li2.scrollIntoView({block: 'nearest'}); }catch(e){}
  }, 120);
 }
 document.addEventListener('click', function(e){
  var o = document.getElementById('bp36P'); if(!o || !o.contains(e.target)) return;
  var t = e.target.closest('[data-pkopen]');
  if(t){ var li = t.closest('[data-li]'), i = li.getAttribute('data-li'), ex = li.querySelector('.pk-box'); var s0 = st(Number(i)); if(ex){ s0.open = false; ex.remove(); return; } s0.open = true; li.insertAdjacentHTML('beforeend', panel(i)); return; }
  var b = e.target.closest('[data-pk]'), box = b && b.closest('[data-pkbox]'); if(!b || !box) return;
  var i = Number(box.getAttribute('data-pkbox')), s = st(i), k = b.getAttribute('data-pk'), v = b.getAttribute('data-v');
  if(k === 'use'){ apply(box); return; }
  if(k === 'skip'){ s.open = false; box.remove(); return; }
  if(k === 'dn') s.n = Math.max(0, num(s.n) - 1); else if(k === 'up') s.n = num(s.n) + 1;
  else if(k === 'chip') s.w = v; else if(k === 'unit') s.unit = v; else if(k === 'mode') s.mode = v;
  var li = box.parentNode; box.outerHTML = panel(i); void li;
 });
 document.addEventListener('input', function(e){
  var t = e.target, f = t.getAttribute && t.getAttribute('data-pkf'); if(!f) return; var box = t.closest('[data-pkbox]'); if(!box) return;
  st(Number(box.getAttribute('data-pkbox')))[f] = t.value; refresh(box);
 });
 var tm = null;
 function inject(){
  tm = null; if(window.localStorage && localStorage.getItem('bp_packcalc') === '0') return;
  var o = document.getElementById('bp36P'); if(!o) return;
  if(o.classList.contains('hidden')){ ST = {}; return; }
  [].forEach.call(o.querySelectorAll('.bp36-line[data-li]'), function(li){
   var i = Number(li.getAttribute('data-li')), s = st(i);
   if(!li.querySelector('[data-pkopen]')){
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-pkopen', '1'); b.className = 'pk-open'; b.innerHTML = '⚖️ Confezioni · calcola kg e prezzo';
    var ln = li.querySelector('.l2'); if(ln && ln.nextSibling) li.insertBefore(b, ln.nextSibling); else li.appendChild(b);
   }
   /* si apre da sola appena l'articolo ha un nome e la quantità è vuota (solo per kg/g/lt) */
   var nm = li.querySelector('[data-ln]'), q = li.querySelector('[data-lq]'), u = li.querySelector('[data-lu]');
   if(!s.auto && nm && nm.value.trim() && q && !q.value && u && /^(kg|g|lt|l)$/i.test(u.value)){ s.auto = true; s.open = true; }
   if(s.open && !li.querySelector('.pk-box')) li.insertAdjacentHTML('beforeend', panel(i));
  });
 }
 new MutationObserver(function(){ if(!tm) tm = setTimeout(inject, 80); }).observe(document.body, {childList: true, subtree: true});
 document.addEventListener('change', function(e){ if(e.target.hasAttribute && e.target.hasAttribute('data-ln') && !tm) tm = setTimeout(inject, 250); });
 window.bpPackCalc = {calc: calc};
})();
