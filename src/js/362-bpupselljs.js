/* b38.258 · Suggerimenti di vendita (upsell) nel carrello della cassa.
   Strisce di 1-3 pulsanti sotto gli articoli: «Se nel carrello c'è X → suggerisci Y». Regole decise dal responsabile (Impostazioni).
   Nessuna modifica a renderCart/salvataggio/stampa: si aggancia a window.bpCartPost; l'aggiunta passa da ssCartAdd (stessi prezzi, ricette, stampa, offline).
   Regole in bp36.cfg().upsell (stesso posto delle ricette, sincronizzato). Tutto SPENTO finché il responsabile non lo accende.
   Stop: localStorage.bp_upsell='0'. */
(function(){
 if(window.__bpUpsell) return; window.__bpUpsell = 1;
 var MAXS = 3, dismissed = false, lastEmpty = true;
 function ls(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
 function X(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
 function nrm(s){ return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim(); }
 function B(){ return window.bp36 || null; }
 function cfg(){ var b = B(), c = b && b.cfg ? b.cfg() : null; return c || {}; }
 function U(){ var u = cfg().upsell; return (u && typeof u === 'object') ? u : {on: false, rules: []}; }
 function isMgr(){ try{ return BP_ROLE === 'manager'; }catch(e){ return false; } }
 function menu(){ try{ return getActiveMenu() || []; }catch(e){ return []; } }
 function cartMap(){ try{ return cart; }catch(e){ return null; } }
 function price(p){ try{ if(typeof pkSizePrice === 'function') return Number(pkSizePrice(p, 'Normale')) || 0; }catch(e){} return Number(p.price_normal) || 0; }
 function eur(n){ try{ return euro(n); }catch(e){ return (Math.round(n * 100) / 100).toFixed(2).replace('.', ',') + ' €'; } }
 /* مخزن «Esauriti»: أصناف كاملة بمفتاح p:<اسم> (نفس المطابقة بالكلمات الكاملة بتاعة الكاشير) */
 function soldOut(name){
  var off = {}; try{ off = JSON.parse(ls('bp_ing_off') || '{}') || {}; }catch(e){}
  var b = ' ' + nrm(name) + ' '; if(b.trim() === '') return false;
  return Object.keys(off).some(function(k){ if(k.indexOf('p:') !== 0) return false; var c = nrm(k.slice(2)); return c && b.indexOf(' ' + c + ' ') >= 0; });
 }
 function cartItems(){ var m = cartMap(), a = []; if(m && m.forEach) m.forEach(function(v){ a.push(v); }); return a; }
 function matches(rule, items){
  var w = nrm(rule.value); if(!w) return false;
  return items.some(function(it){ return rule.kind === 'prod' ? nrm(it.name) === w : nrm(it.category) === w; });
 }
 function suggestions(){
  var u = U(); if(!u.on || !Array.isArray(u.rules)) return [];
  var items = cartItems(); if(!items.length) return [];
  var inCart = {}, ids = {}; items.forEach(function(it){ inCart[nrm(it.name)] = 1; if(it.menu_id != null) ids[String(it.menu_id)] = 1; });
  var all = menu(), out = [], seen = {};
  u.rules.forEach(function(r){
   if(!r || r.on === false || !matches(r, items)) return;
   (r.suggest || []).forEach(function(n){
    if(out.length >= MAXS) return;
    var k = nrm(n); if(!k || seen[k] || inCart[k]) return;
    var p = null; for(var i = 0; i < all.length; i++){ if(nrm(all[i].name) === k){ p = all[i]; break; } }
    if(!p || ids[String(p.id)] || price(p) <= 0 || soldOut(p.name)) return;
    seen[k] = 1; out.push(p);
   });
  });
  return out;
 }
 function paint(){
  var host = document.getElementById('cart'), old = document.getElementById('bpUpsell');
  var empty = !cartItems().length;
  if(empty && !lastEmpty) dismissed = false;
  lastEmpty = empty;
  if(ls('bp_upsell') === '0' || dismissed || empty || !host){ if(old) old.remove(); return; }
  var list = suggestions();
  if(!list.length){ if(old) old.remove(); return; }
  var h = '<span class="up-l">💡</span>' + list.map(function(p){ return '<button type="button" data-up="' + X(p.id) + '">＋ ' + X(p.name) + ' <b>' + X(eur(price(p))) + '</b></button>'; }).join('') + '<button type="button" class="up-x" data-upx="1" aria-label="Nascondi">✕</button>';
  if(!old){ old = document.createElement('div'); old.id = 'bpUpsell'; old.className = 'no-print'; old.setAttribute('data-noar', '1'); old.addEventListener('click', onTap); }
  if(old.__h !== h){ old.innerHTML = h; old.__h = h; }
  if(old.parentNode !== host.parentNode || old.previousSibling !== host) host.parentNode.insertBefore(old, host.nextSibling);
 }
 function onTap(e){
  var t = e.target.closest ? e.target.closest('button') : null; if(!t) return;
  if(t.hasAttribute('data-upx')){ dismissed = true; paint(); return; }
  var id = t.getAttribute('data-up'); if(id == null) return;
  var p = menu().filter(function(x){ return String(x.id) === id; })[0]; if(!p) return;
  try{ ssCartAdd(p, 'Normale', 1, [], [], false); renderCart(); try{ bpFlash('✨ ' + p.name); }catch(x){} }catch(err){ console.warn('[bp] upsell', err); }
 }
 (window.bpCartPost = window.bpCartPost || []).push(function(){ try{ paint(); }catch(e){ console.warn('[bp] upsell', e); } });

 /* ---------- Impostazioni (solo responsabile) ---------- */
 function save(u){ var c = cfg(); c.upsell = u; var b = B(); return !!(b && b.saveCfg && b.saveCfg()); }
 function cats(){ var s = {}, a = []; menu().forEach(function(p){ var c = p.category || ''; if(c && !s[c]){ s[c] = 1; a.push(c); } }); return a.sort(); }
 function opts(list, sel){ return list.map(function(v){ return '<option value="' + X(v) + '"' + (v === sel ? ' selected' : '') + '>' + X(v) + '</option>'; }).join(''); }
 function recommended(){
  var all = menu(), fries = null, drink = null, rules = [];
  all.forEach(function(p){ var n = nrm(p.name); if(!fries && /^patatine?( fritte)?$/.test(n)) fries = p.name; if(!drink && /^coca( cola)?$/.test(n)) drink = p.name; });
  if(!fries) all.forEach(function(p){ if(!fries && /patat/.test(nrm(p.name))) fries = p.name; });
  if(!drink) all.forEach(function(p){ if(!drink && /coca/.test(nrm(p.name))) drink = p.name; });
  function R(rx, sug){ var s = sug.filter(Boolean); if(!s.length) return; cats().forEach(function(c){ if(rx.test(nrm(c))) rules.push({id: 'r' + Date.now() + rules.length, on: true, kind: 'cat', value: c, suggest: s}); }); }
  R(/kebab|panin|piadin|doner/, [fries, drink]); R(/pizz/, [drink]); R(/fritt/, [drink]);
  return rules;
 }
 function card(){
  var host = document.getElementById('settingsTab'); if(!host || document.getElementById('bpUpCfg') || !isMgr()) return;
  var c = document.createElement('div'); c.id = 'bpUpCfg'; c.className = 'bp-set-card'; c.setAttribute('data-noar', '1'); c.dir = 'rtl';
  host.insertBefore(c, host.firstChild); draw(c);
 }
 function LU(a, b){ return window.bpL ? bpL(a, b) : a; }
 document.addEventListener('bplang', function(){ var c = document.getElementById('bpUpCfg'); if(c) draw(c); });
 function draw(c, form){ c.dir = LU('ltr', 'rtl');
  var u = U(), rules = Array.isArray(u.rules) ? u.rules : [], names = menu().map(function(p){ return p.name; }).sort();
  var h = '<b style="display:block;font-size:17px">💡 ' + LU('Suggerimenti di vendita', 'اقتراحات البيع') + '</b>' +
   '<div class="up-note">' + LU('Quando il cassiere aggiunge un prodotto, sotto il carrello compaiono fino a 3 proposte da aggiungere con un tocco.', 'بعد ما الكاشير يضيف صنف، بيظهر تحت السلة اقتراح (لحد 3 زراير) بدوسة واحدة.') + '</div>' +
   '<button type="button" class="secondary" data-a="on">' + (u.on ? '✅ ' + LU('Accesi, tocca per spegnere', 'شغّالة، دوس تقفلها') : '⛔ ' + LU('Spenti, tocca per accendere', 'مقفولة، دوس تشغّلها')) + '</button>';
  h += rules.map(function(r, i){
   return '<div class="up-rule' + (r.on === false ? ' off' : '') + '"><span>' + (r.kind === 'prod' ? '🍕 ' : '🗂️ ') + X(r.value) + LU(' → ', ' ← ') + X((r.suggest || []).join(' · ')) + '</span><button type="button" class="secondary" data-a="tg" data-i="' + i + '">' + (r.on === false ? LU('Accendi', 'شغّل') : LU('Spegni', 'اقفل')) + '</button><button type="button" class="secondary" data-a="rm" data-i="' + i + '">🗑️</button></div>';
  }).join('') || '<div class="up-note">' + LU('Ancora nessuna regola.', 'مفيش قواعد لسه.') + '</div>';
  if(form){
   h += '<div class="up-form"><label>' + LU('Se nel carrello c’è', 'لو في السلة') + '<select data-f="kind"><option value="cat">' + LU('Categoria', 'قسم') + '</option><option value="prod">' + LU('Prodotto', 'صنف') + '</option></select></label>' +
    '<label>' + LU('Categoria o prodotto', 'القسم أو الصنف') + '<select data-f="val">' + opts(form.kind === 'prod' ? names : cats(), form.val) + '</select></label>' +
    [1, 2, 3].map(function(n){ return '<label>' + LU('Proposta', 'اقتراح') + ' ' + n + '<select data-f="s' + n + '"><option value="">—</option>' + opts(names, form['s' + n]) + '</select></label>'; }).join('') +
    '<button type="button" data-a="ok">' + LU('Salva la regola', 'احفظ القاعدة') + '</button><button type="button" class="secondary" data-a="no">' + LU('Annulla', 'إلغاء') + '</button></div>';
  } else {
   h += '<button type="button" data-a="new">＋ ' + LU('Nuova regola', 'قاعدة جديدة') + '</button><button type="button" class="secondary" data-a="rec">✨ ' + LU('Regole consigliate (kebab, pizza, fritti)', 'قواعد مقترحة (كباب وبيتزا ومقلي)') + '</button>';
  }
  c.innerHTML = h;
  c.onclick = function(e){
   var b = e.target.closest ? e.target.closest('[data-a]') : null; if(!b) return;
   var a = b.getAttribute('data-a'), i = +b.getAttribute('data-i'), uu = U(); uu = {on: !!uu.on, rules: (uu.rules || []).slice()};
   if(a === 'on'){ uu.on = !uu.on; save(uu); draw(c); }
   else if(a === 'tg'){ uu.rules[i] = Object.assign({}, uu.rules[i], {on: uu.rules[i].on === false}); save(uu); draw(c); }
   else if(a === 'rm'){ if(confirm(LU('Eliminare questa regola?', 'تمسح القاعدة دي؟'))){ uu.rules.splice(i, 1); save(uu); draw(c); } }
   else if(a === 'new'){ draw(c, {kind: 'cat', val: cats()[0] || ''}); }
   else if(a === 'no'){ draw(c); }
   else if(a === 'rec'){ var rr = recommended(); if(!rr.length){ alert(LU('Nel menu non ho trovato prodotti adatti', 'ما لقيتش أصناف مناسبة في المنيو')); return; } uu.rules = uu.rules.concat(rr); save(uu); draw(c); }
   else if(a === 'ok'){
    var g = function(k){ var s = c.querySelector('[data-f="' + k + '"]'); return s ? s.value : ''; };
    var sug = [g('s1'), g('s2'), g('s3')].filter(Boolean); if(!g('val') || !sug.length){ alert(LU('Scegli la categoria o il prodotto e almeno una proposta', 'اختار القسم أو الصنف، واقتراح واحد على الأقل')); return; }
    uu.rules.push({id: 'r' + Date.now(), on: true, kind: g('kind'), value: g('val'), suggest: sug}); save(uu); draw(c);
   }
  };
  c.onchange = function(e){
   var f = e.target.getAttribute && e.target.getAttribute('data-f'); if(f !== 'kind') return;
   var cur = {kind: e.target.value, val: ''}; ['s1', 's2', 's3'].forEach(function(k){ var s = c.querySelector('[data-f="' + k + '"]'); cur[k] = s ? s.value : ''; });
   draw(c, cur);
  };
 }
 document.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('[data-tab="settings"]')) setTimeout(card, 120); }, true);
 /* الإعدادات بتتفتح كمان من «Altro» بمسار تاني: نفحص كل ثانية لو التاب ظاهر ومفيش الكارت */
 setInterval(function(){ try{ var h = document.getElementById('settingsTab'); if(h && !h.classList.contains('hidden') && h.offsetParent !== null && !document.getElementById('bpUpCfg')) card(); }catch(e){} }, 1000);
})();
