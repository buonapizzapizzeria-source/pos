
/* Lettura al tocco (Pizzaiolo e Cucina): tocchi una pizza / un panino / un ordine e il telefono lo legge a voce,
   con ingredienti, SENZA, aggiunte e note. Ogni dispositivo ha le sue impostazioni (⚙️ annunci). */
(function(){
 if(window.bpLettura) return;
 var KEY = 'bp_lt_cfg';
 var CFG = {onP: 0, onK: 0, ord: 'ing', one: 'ing', senza: 1, extra: 1, note: 1, lang: 'it', rate: 0.9, src: 'dev', voce: 'ar-EG-ShakirNeural', v: 3} /* b38.484: الصوت طلياني افتراضيًا */;
 try{ var c0 = JSON.parse(localStorage.getItem(KEY) || 'null'); if(c0){ if(c0.v !== 3){ delete c0.lang; delete c0.v; } Object.keys(CFG).forEach(function(k){ if(c0[k] !== undefined) CFG[k] = c0[k]; }); } }catch(e){}
 function set(k, v){ CFG[k] = v; try{ localStorage.setItem(KEY, JSON.stringify(CFG)); }catch(e){} if((k === 'onP' || k === 'onK') && !v) stop(); paint(); }
 var W = {
  it: {senza: 'Senza', extra: 'Aggiunta', note: 'Nota', order: 'Ordine', solo: 'Solo carne', and: 'e', menu: 'Menu con patatine e bibita', half: 'Metà', part: 'Gusto', top: 'Sopra', warn: 'Attenzione, ci sono modifiche', fries: 'Patatine fritte per', bread: 'Pane da preparare', done: 'Tutto fatto'},
  ar: {senza: 'من غير', extra: 'وزيادة', note: 'وملاحظة', order: 'أوردر رقم', solo: 'لحمة بس', and: 'و', menu: 'مينيو، ومعاه بطاطس وحاجة ساقعة', half: 'النص', part: 'الجزء', top: 'يتحط فوقها', warn: 'خلي بالك، فيه تعديلات', fries: 'بطاطس مع', bread: 'العيش المطلوب', done: 'كله خلص'}
 };
 function w(k){ return (W[CFG.lang] || W.it)[k]; }
 var NUM = ['صفر', 'واحد', 'اتنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة', 'عشرة'], NTH = ['الأول', 'التاني', 'التالت', 'الرابع'];
 function isEg(){ return CFG.lang === 'ar'; }
 function ar(out, t){ out.push({l: 'ar', t: t, f: true}); }
 function qty(out, n){ if(isEg()) ar(out, NUM[n] || String(n)); else it(out, String(n)); }
 function ordNo(out, id){ frame(out, 'order'); if(isEg()) ar(out, id + '.'); else it(out, id + '.'); }
 function ingList(out, list){ if(!list.length) return; if(isEg()) ar(out, 'المكونات'); it(out, list.join(', ') + '.'); }
 function isAr(t){ return /[؀-ۿ]/.test(String(t || '')); }
 function clean(t){ return String(t || '').replace(/[½¼⅓⅔¾]/g, ' ').replace(/[\u{1F000}-\u{1FAFF}☀-➿️]/gu, ' ').replace(/\s+/g, ' ').trim(); }
 /* una frase = lista di pezzi {l: lingua, t: testo}; le parole di collegamento possono essere in arabo, i piatti restano in italiano */
 function frame(out, k){ out.push({l: CFG.lang, t: w(k), f: k !== 'warn' && k !== 'menu' && k !== 'done'}); }
 function it(out, t){ t = clean(t); if(t) out.push({l: isAr(t) ? 'ar' : 'it', t: t}); }
 function norm(s){ try{ return ingNorm(s); }catch(e){ return String(s || '').toLowerCase().trim(); } }
 function full(s){ return String(s).replace(/^pom\.?$/i, 'pomodoro').replace(/^mozz\.?$/i, 'mozzarella'); }
 function ingsOf(name){
  var n = String(name || '').replace(/^men[uù]\s+/i, '').trim(), p = null;
  try{ p = bpRcFindProd(n) || bpRcFindProd(name); }catch(e){}
  if(!p) return [];
  try{ return parseIngredients(p.description).map(full); }catch(e){ return []; }
 }
 function splitMods(mods){
  var r = {rem: [], add: [], note: []};
  (mods || []).forEach(function(m){
   m = String(m).trim(); if(!m || /^\+?\s*solo\b/i.test(m)) return;
   if(/^senza\s+/i.test(m)) r.rem.push(m.replace(/^senza\s+/i, ''));
   else if(/^nota\s*:/i.test(m)) r.note.push(m.replace(/^nota\s*:\s*/i, ''));
   else if(m.charAt(0) === '+') r.add.push(m.replace(/^\+\s*/, ''));
   else r.note.push(m);
  });
  return r;
 }
 function sayMods(out, m, solo){
  /* glutine e lattosio si dicono sempre, anche con «senza» spento */
  var rem = (solo ? [] : m.rem).filter(function(x){ return CFG.senza || /glutin|gluten|lattos/i.test(x); });
  if(rem.length){ frame(out, 'senza'); it(out, rem.join(', ') + '.'); }
  var add = m.add.filter(function(x){ return CFG.extra || /glutin|gluten|lattos|integrale/i.test(x); });
  if(add.length){ frame(out, 'extra'); it(out, add.join(', ') + '.'); }
  if(CFG.note && m.note.length){ frame(out, 'note'); it(out, m.note.join(', ') + '.'); }
 }
 /* un articolo dell'ordine. withIng = dire anche gli ingredienti */
 function describe(item, withIng, kitchen){
  var out = [];
  var shown = splitProductAndMods(item.product_name), orig = shown;
  try{ orig = splitPMR(item.product_name); }catch(e){}
  var isMenu = false;
  try{ if(bpIsMenu(orig)){ isMenu = true; orig = bpMenuStrip(orig); shown = bpMenuStrip(shown); } }catch(e){}
  var size = String(item.size || '').toLowerCase(), q = Number(item.quantity || 1);
  var gusti = null; try{ gusti = bpGustiInfo(shown.baseName); }catch(e){}
  var name = gusti ? gusti.label.toLowerCase().replace(/^(\d)\s*/, '$1 ') : String(shown.baseName || '').replace(/^men[uù]\s+/i, '');
  if(isEg()){
   qty(out, q);
   if(gusti) out.push({l: 'ar', t: (gusti.unit === 'METÀ' ? 'بيتزا نص ونص' : 'بيتزا ' + (NUM[gusti.parts.length] || gusti.parts.length) + ' أطعمة') + '.'}); else it(out, name + '.');
   if(size === 'maxi' || size === 'baby') out.push({l: 'ar', t: (size === 'maxi' ? 'ماكسي' : 'بيبي') + '.'});
  } else it(out, q + ' ' + (gusti ? 'pizza ' : '') + name + (size === 'maxi' ? ', maxi' : size === 'baby' ? ', baby' : '') + '.');
  var solo = null; try{ solo = bpSoloKeepOf(orig); }catch(e){}
  var m = splitMods(orig.mods);
  if(isMenu){ frame(out, 'menu'); m.add = m.add.filter(function(x){ return !/^(bibita|patatine)$/i.test(x.trim()); }); }
  if(gusti){
   gusti.parts.forEach(function(nm, i){
    frame(out, gusti.unit === 'METÀ' ? 'half' : 'part'); if(isEg()){ ar(out, NTH[i] || String(i + 1)); it(out, nm + '.'); } else it(out, (i + 1) + ': ' + nm + '.');
    var pm = splitMods((gusti.mods && gusti.mods[i]) || []);
    if(withIng) ingList(out, without(ingsOf(nm), pm.rem));
    sayMods(out, pm, false);
   });
  } else if(solo !== null){
   frame(out, 'solo'); if(solo.length) it(out, solo.join(', ') + '.');
  } else if(withIng){
   var pizzaKebab = false; if(kitchen){ try{ pizzaKebab = isPizzaItem(item) && bpWorkCat(item).kebabPizza; }catch(e){} }
   if(pizzaKebab){ var top = bpKebabTopList(item).map(full); if(top.length){ frame(out, 'top'); it(out, top.join(', ') + '.'); m.add = []; } }
   else ingList(out, without(ingsOf(orig.baseName), m.rem));
  }
  sayMods(out, m, solo !== null);
  return out;
 }
 function without(list, rem){ var r = rem.map(norm); return list.filter(function(x){ return r.indexOf(norm(x)) < 0; }); }
 function orderNote(out, o){
  if(!CFG.note || !o) return;
  var n = ''; try{ n = String(splitTimeAndNotes(o.notes).cleanNotes || '').trim(); }catch(e){}
  if(n){ frame(out, 'note'); it(out, n); }
 }
 /* ---------- voce ---------- */
 var timer = 0, last = [];
 function voiceFor(l){ try{ var vs = speechSynthesis.getVoices() || [], v = null; if(l === 'ar') v = vs.filter(function(x){ return /^ar[-_]EG/i.test(x.lang); })[0]; if(!v) v = vs.filter(function(x){ return (l === 'ar' ? /^ar/i : /^it/i).test(x.lang); })[0]; return v || null; }catch(e){ return null; } }
 function stop(){ clearTimeout(timer); try{ window.bpVoce.stop(); }catch(e){} try{ speechSynthesis.cancel(); }catch(e){} }
 function speak(segs){
  last = segs;
  if(CFG.src !== 'az' && !window.speechSynthesis){ try{ bpFlash('🔇 Questo browser non ha la voce'); }catch(e){} return; }
  stop();
  /* unisce i pezzi vicini nella stessa lingua: lettura più fluida */
  var m = [];
  segs.forEach(function(g){ var p = m[m.length - 1]; if(p && p.l === g.l){ p.t += (p.f || /[.,:!?]$/.test(p.t) ? ' ' : '. ') + g.t; p.f = g.f; } else m.push({l: g.l, t: g.t, f: g.f}); });
  if(CFG.src === 'az'){ window.bpVoce.play(m, +CFG.rate || 0.9, device); return; }
  timer = setTimeout(function(){ device(m); }, 80);
 }
 function device(m){
  m.forEach(function(g){ try{ var u = new SpeechSynthesisUtterance(g.t), v = voiceFor(g.l); u.lang = v ? v.lang : (g.l === 'ar' ? 'ar-EG' : 'it-IT'); if(v) u.voice = v; u.rate = +CFG.rate || 0.9; u.volume = 1; speechSynthesis.speak(u); }catch(e){ console.warn('[lettura]', e); } });
 }
 function mark(el){ try{ el.classList.add('lt-now'); setTimeout(function(){ el.classList.remove('lt-now'); }, 1200); }catch(e){} }
 function findOrder(id){ var s = String(id).replace('#', '').trim(); try{ return orders.filter(function(o){ return String(o.id) === s; })[0] || null; }catch(e){ return null; } }
 /* ---------- pizzaiolo: richiamata dai tocchi della schermata. true = tocco usato per leggere ---------- */
 function tapPZ(target){
  if(!CFG.onP) return false;
  var H = window.__pz && window.__pz.h; if(!H || !target.closest) return false;
  var b = target.closest('[data-a]'), a = b && b.getAttribute('data-a');
  if(a === 't'){
   if(target.closest('.pz-box')) return false; /* il quadratino segna «fatto» come sempre */
   var o = H.findOrder(b.getAttribute('data-o')); if(!o) return false;
   var key = b.getAttribute('data-k'), out = [];
   if(key === 'pane'){ frame(out, 'bread'); var t = b.querySelector('.q, .l b'); if(t) it(out, t.textContent.replace(/PANE\s*·/i, '')); }
   else {
    var item = H.pzLines(o).filter(function(i, n){ return H.lineKey(i, n) === key; })[0]; if(!item) return false;
    out = describe(item, CFG.one === 'ing', false);
   }
   mark(b); speak(out); return true;
  }
  if(b) return false;
  var gh = target.closest('.pz-gh');
  if(gh){
   var rows = Array.prototype.slice.call(gh.parentNode.querySelectorAll('[data-a="t"]')); if(!rows.length) return false;
   var tot = gh.querySelector('.pz-qty'), items = [];
   rows.forEach(function(r){ var o2 = H.findOrder(r.getAttribute('data-o')); if(!o2) return; H.pzLines(o2).forEach(function(i, n){ if(H.lineKey(i, n) === r.getAttribute('data-k')) items.push(i); }); });
   if(!items.length) return false;
   var base = splitProductAndMods(items[0].product_name).baseName, n2 = parseInt(tot && tot.textContent.replace('×', ''), 10) || 0;
   var g = describe({product_name: base, quantity: n2 || items[0].quantity}, CFG.one === 'ing', false);
   if(items.some(function(i){ return splitProductAndMods(i.product_name).mods.length; })) frame(g, 'warn');
   mark(gh); speak(g); return true;
  }
  var card = target.closest('.pz-card');
  if(card){
   var pill = card.querySelector('.pz-pill'), o3 = pill && H.findOrder(pill.textContent.replace('#', '').trim()); if(!o3) return false;
   var done = H.doneArr(o3), all = H.pzLines(o3).map(function(i, n){ return {i: i, d: done.indexOf(H.lineKey(i, n)) >= 0}; });
   var left = all.filter(function(x){ return !x.d; }), s = [];
   ordNo(s, o3.id);
   (left.length ? left : all).forEach(function(x){ s = s.concat(describe(x.i, CFG.ord === 'ing', false)); });
   orderNote(s, o3); mark(card); speak(s); return true;
  }
  return false;
 }
 /* ---------- cucina (scheda Cucina e schermo grande) ---------- */
 var REG = {};
 window.bpLtReg = function(i){ var k = [i.order_id, i.id, i.size, i.quantity, i.product_name].join('|'), h = 0; for(var x = 0; x < k.length; x++) h = (h * 31 + k.charCodeAt(x)) | 0; var id = 'l' + (h >>> 0).toString(36); REG[id] = i; return id; };
 window.addEventListener('click', function(e){
  if(!CFG.onK || !e.target.closest) return;
  var box = e.target.closest('#kitchenTab, #bp35KDS'); if(!box || e.target.closest('button, select, input, a')) return;
  var row = e.target.closest('[data-lt]');
  if(row){
   var item = REG[row.getAttribute('data-lt')]; if(!item) return;
   var sec = row.getAttribute('data-lt-s'), out = [];
   if(/^(menuFr|pzFr)$/.test(sec)){ frame(out, 'fries'); var n = 0; try{ n = sec === 'pzFr' ? krTopFries(item) : bpMenuUnits(item); }catch(x){} if(n) qty(out, n); it(out, splitProductAndMods(item.product_name).baseName + '.'); }
   else out = describe(item, CFG.one === 'ing', true);
   mark(row); speak(out); return;
  }
  var card = e.target.closest('.k35-t'); if(!card) return;
  var b = card.querySelector('.k35-th b'), o = b && findOrder(b.textContent); if(!o) return;
  var items = []; try{ items = (itemsByOrder.get(o.id) || []).filter(function(i){ return !bpIsSvc(i.product_name); }); }catch(x){}
  var P = bpCucinaPlan(items), seen = [], s = [];
  ordNo(s, o.id);
  ['kebabPz', 'panino', 'single', 'otherFr', 'dolce'].forEach(function(g){ P[g].forEach(function(i){ if(seen.indexOf(i) < 0){ seen.push(i); s = s.concat(describe(i, CFG.ord === 'ing' && g !== 'dolce', true)); } }); });
  ['menuFr', 'pzFr'].forEach(function(g){ P[g].forEach(function(i){ var n = 0; try{ n = g === 'pzFr' ? krTopFries(i) : bpMenuUnits(i); }catch(x){} frame(s, 'fries'); if(n) qty(s, n); it(s, splitProductAndMods(i.product_name).baseName + '.'); }); });
  orderNote(s, o); mark(card); speak(s);
 }, true);
 /* ---------- pulsante rapido sulle schermate Pizzaiolo e Cucina ---------- */
 function vis(e){ try{ return !!e && e.getClientRects().length > 0 && !e.classList.contains('hidden'); }catch(x){ return false; } }
 function station(){ if(vis(document.getElementById('bpPZ'))) return 'onP'; if(document.getElementById('bp35KDS') || vis(document.getElementById('kitchenTab'))) return 'onK'; return ''; }
 function paint(){
  var p = document.getElementById('bpPZ'); if(p) p.classList.toggle('lt-on', !!CFG.onP);
  ['kitchenTab', 'bp35KDS'].forEach(function(id){ var e = document.getElementById(id); if(e) e.classList.toggle('lt-on', !!CFG.onK); });
  var k = station(), f = document.getElementById('bpLtFab');
  if(!k){ if(f) f.hidden = true; return; }
  if(!f){ f = document.createElement('button'); f.type = 'button'; f.id = 'bpLtFab'; f.title = 'Lettura al tocco · قراءة باللمس';
   f.onclick = function(e){ e.stopPropagation(); var s = f.getAttribute('data-k'), v = CFG[s] ? 0 : 1; set(s, v); if(v) speak([isEg() ? {l: 'ar', t: 'القراءة اشتغلت. المس أي سطر وأنا أقولك فيه إيه.'} : {l: 'it', t: 'Lettura attiva. Tocca una riga per ascoltare.'}]); };
   document.body.appendChild(f); }
  f.hidden = false; f.setAttribute('data-k', k); f.classList.toggle('on', !!CFG[k]); f.textContent = CFG[k] ? '🗣️ ON' : '🗣️ OFF';
 }
 setInterval(paint, 700);
 function test(){
  speak(describe({product_name: 'Diavola (Senza cipolla, +funghi)', quantity: 2}, CFG.one === 'ing', false));
 }
 window.bpLettura = {cfg: CFG, set: set, tapPZ: tapPZ, describe: describe, speak: speak, stop: stop, test: test, paint: paint, last: function(){ return last; }};
})();
