/* b38.272 · (1) «bpItemSheet»: scheda unica per creare/modificare un articolo (al posto delle finestrelle prompt()).
   (2) «🧰 Centro ordine» (solo responsabile): una schermata con i compiti in sospeso (ricette, acquisti da collegare, ingredienti, costi, scorte basse) e un bottone per ognuno + «Aggiorna tutto».
   Stop: localStorage.bp_hub='0'. */
(function(){
 if(window.__bpHub) return; window.__bpHub = 1;
 function ls(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
 function X(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
 function num(v){ var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; }
 function isMgr(){ try{ return BP_ROLE === 'manager'; }catch(e){ return false; } }
 function inv(){ try{ return window.bpInvApi ? window.bpInvApi.list() : []; }catch(e){ return []; } }
 /* ---------- (1) scheda articolo ---------- */
 window.bpItemSheet = function(o){
  o = o || {};
  return new Promise(function(res){
   var old = document.getElementById('bpItemSheet'); if(old) old.remove();
   var u0 = String(o.unit || 'Kg'), units = ['Kg', 'Litri', 'Pz'];
   if(units.map(function(x){ return x.toLowerCase(); }).indexOf(u0.toLowerCase()) < 0) units.push(u0);
   var el = document.createElement('div'); el.id = 'bpItemSheet'; el.className = 'no-print'; el.setAttribute('data-noar', '1');
   el.innerHTML = '<div class="is-box"><div class="is-hd"><b>' + X(o.title || 'Articolo') + '</b><button type="button" class="is-x" data-c="1" aria-label="Chiudi">✕</button></div>' +
    '<label>Nome<input data-f="name" value="' + X(o.name || '') + '" placeholder="es. Pomodori, Scatole, Coca…"></label>' +
    '<label>Si misura in<div class="is-u">' + units.map(function(x){ return '<button type="button" data-u="' + X(x) + '" class="' + (x.toLowerCase() === u0.toLowerCase() ? 'on' : '') + '">' + (x === 'Kg' ? '⚖️ Kg' : x === 'Litri' ? '💧 Litri' : x === 'Pz' ? '🔢 Pezzi' : X(x)) + '</button>'; }).join('') + '</div></label>' +
    '<div class="is-g">' + (o.askStock ? '<label>Quanto ne hai ora<input data-f="stock" type="number" inputmode="decimal" step="any" value="' + X(o.stock == null ? 0 : o.stock) + '"></label>' : '') + '<label>Avvisa quando scende sotto<input data-f="min" type="number" inputmode="decimal" step="any" value="' + X(o.min == null ? 5 : o.min) + '"></label></div>' +
    '<button type="button" class="is-ok" data-ok="1">💾 Salva</button><button type="button" class="is-no" data-c="1">Annulla</button></div>';
   document.body.appendChild(el);
   var unit = u0;
   function done(v){ el.remove(); res(v); }
   el.addEventListener('click', function(e){
    var u = e.target.closest('[data-u]'); if(u){ unit = u.getAttribute('data-u'); [].forEach.call(el.querySelectorAll('[data-u]'), function(b){ b.classList.toggle('on', b === u); }); return; }
    if(e.target === el || e.target.closest('[data-c]')){ done(null); return; }
    if(e.target.closest('[data-ok]')){
     var nm = el.querySelector('[data-f=name]').value.trim(); if(!nm){ el.querySelector('[data-f=name]').focus(); return; }
     var st = el.querySelector('[data-f=stock]'); done({name: nm, unit: unit, stock: st ? Math.max(0, num(st.value)) : 0, min: Math.max(0, num(el.querySelector('[data-f=min]').value))});
    }
   });
   setTimeout(function(){ var n = el.querySelector('[data-f=name]'); if(n && !n.value) n.focus(); }, 80);
  });
 };
 /* ---------- (2) Centro ordine ---------- */
 var HID = 'bpHubOv';
 function close(){ var o = document.getElementById(HID); if(o) o.remove(); document.body.style.overflow = ''; }
 function lowStock(){ return inv().filter(function(i){ var m = Number(i.min_alert) || 0; return m > 0 && (Number(i.stock) || 0) <= m; }); }
 function stats(){
  var s = {rec: 0, pur: 0, ing: 0, nocost: 0, low: lowStock()};
  try{ var p = bpRecAuto.plan(); s.rec = p.recipes.length + (p.combos ? p.combos.length : 0); }catch(e){}
  try{ var c = bpAcc.counts(); s.pur = c.pur; s.ing = c.ing; }catch(e){}
  try{ var uc = bp36.unitCosts(new Date().toISOString().slice(0, 10)) || {}; s.nocost = inv().filter(function(i){ return !uc[String(i.id)] && !(Number(i.unit_cost) > 0) && !/^impasto|^scatol|^vasch|^donner/i.test(i.name || ''); }).length; }catch(e){}
  return s;
 }
 function card(ico, n, title, sub, btn, act){
  var ok = n === 0;
  return '<div class="hb-c ' + (ok ? 'ok' : 'todo') + '"><div class="hb-n">' + (ok ? '✅' : n) + '</div><div class="hb-t"><b>' + ico + ' ' + X(title) + '</b><small>' + X(ok ? 'Tutto a posto' : sub) + '</small></div>' + (ok || !btn ? '' : '<button type="button" data-a="' + act + '">' + X(btn) + '</button>') + '</div>';
 }
 function paint(){
  var o = document.getElementById(HID); if(!o) return; var s = stats(), bd = o.querySelector('.hb-bd'), h = '';
  h += '<p class="hb-p">Tutto quello che resta da sistemare, in un posto solo. Un tocco per ogni cosa.<br><small dir="rtl">كل اللي لسه محتاج ترتيب في مكان واحد، ضغطة لكل حاجة.</small></p>';
  h += card('🍕', s.rec, 'Ricette da compilare', 'prodotti senza ricetta (compresi i menu combo)', '✨ Compila', 'rec');
  h += card('🧾', s.pur, 'Acquisti da collegare', 'nomi degli acquisti non collegati a un articolo', '🔗 Collega', 'pur');
  h += card('🥬', s.ing, 'Ingredienti senza articolo', 'ingredienti del menu senza articolo (puoi ignorare quelli che non usi)', '🔗 Sistema', 'ing');
  h += card('💶', s.nocost, 'Articoli senza prezzo', 'senza costo d’acquisto: il costo del piatto è sottostimato', '📷 Scontrino', 'scan');
  h += card('⚠️', s.low.length, 'Sta finendo', s.low.slice(0, 8).map(function(i){ return i.name; }).join(', ') + (s.low.length > 8 ? '…' : ''), '📋 Lista spesa', 'list');
  h += '<div class="hb-row"><button type="button" data-a="eod">🌙 Chiusura serale</button><button type="button" data-a="sync">🔄 Aggiorna tutto</button></div>';
  bd.innerHTML = h;
 }
 async function act(a, btn){
  if(a === 'rec'){ close(); try{ bpRecAuto.open(); }catch(e){} }
  else if(a === 'pur'){ close(); try{ bpAcc.open('names'); }catch(e){} }
  else if(a === 'ing'){ close(); try{ bpAcc.open('names'); setTimeout(function(){ var q = document.querySelector('#bpAccOv [data-q]'); if(q) q.scrollIntoView(); }, 300); }catch(e){} }
  else if(a === 'scan'){ close(); try{ bpReceipt.pick(); }catch(e){} }
  else if(a === 'eod'){ close(); try{ bpEod.open(); }catch(e){} }
  else if(a === 'list'){
   var L = lowStock().map(function(i){ return '• ' + i.name + ' (' + (Math.round((Number(i.stock) || 0) * 100) / 100) + ' ' + i.unit + ')'; }).join('\n'), txt = '🛒 Da comprare:\n' + L;
   try{ await navigator.clipboard.writeText(txt); btn.textContent = '✅ Copiata'; }catch(e){ prompt('Copia:', txt); }
   setTimeout(function(){ try{ window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank'); }catch(e){} }, 200);
  }
  else if(a === 'sync'){
   btn.disabled = true; btn.textContent = '⏳ Aggiorno…';
   try{ await window.bpInvApi.reload(); }catch(e){} try{ await loadMenu(); }catch(e){} try{ bp36.renderPurchases(); }catch(e){}
   setTimeout(function(){ paint(); }, 600);
  }
 }
 function open(){
  if(!isMgr()){ alert('Solo il responsabile'); return; }
  if(!window.bpInvApi || !window.bp36){ alert('L’app si sta ancora caricando'); return; }
  try{ window.bpInvApi.reload(); }catch(e){}
  close(); var o = document.createElement('div'); o.id = HID; o.className = 'no-print'; o.setAttribute('data-noar', '1');
  o.innerHTML = '<div class="hb-box"><div class="hb-hd"><b>🧰 Centro ordine</b><button type="button" data-x="1" aria-label="Chiudi">✕</button></div><div class="hb-bd"></div></div>';
  document.body.appendChild(o); document.body.style.overflow = 'hidden';
  o.addEventListener('click', function(e){ if(e.target === o || e.target.closest('[data-x]')){ close(); return; } var b = e.target.closest('[data-a]'); if(b) act(b.getAttribute('data-a'), b); });
  setTimeout(paint, 300);
 }
 function mount(){
  if(ls('bp_hub') === '0' || !isMgr()) return;
  ['inventoryTab', 'purchasesTab'].forEach(function(id){
   var t = document.getElementById(id); if(!t || t.classList.contains('hidden') || t.querySelector('#bpHubBtn')) return;
   var b = document.createElement('button'); b.type = 'button'; b.id = 'bpHubBtn'; b.innerHTML = '🧰 Centro ordine <small>· tutto da sistemare</small>'; b.onclick = open; t.insertBefore(b, t.firstChild);
  });
 }
 setInterval(function(){ try{ mount(); }catch(e){ console.warn('[bp] hub', e); } }, 1500);
 window.bpHub = {open: open};
})();
