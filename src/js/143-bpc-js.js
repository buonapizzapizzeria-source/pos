
/* ===== v111 · Rubrica intelligente: ricerca per nome/telefono/via + sistemazione automatica ===== */
(function(){
 'use strict';
 var E = function(id){ return document.getElementById(id); };
 function fold(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim(); }
 function lev(a, b){ if(a === b) return 0; if(Math.abs(a.length - b.length) > 2) return 3; var p = [], i, j; for(j = 0; j <= b.length; j++) p[j] = j; for(i = 1; i <= a.length; i++){ var c = [i]; for(j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)); p = c; } return p[b.length]; }
 var RX_T = /^(via|viale|piazza|corso|strada|vicolo|vle)\s+/;
 var AB = [[/^(?:viale|v\.?\s?le|vle)\b\.?\s*/i, 'Viale '], [/^(?:via|v)\b\.?\s*/i, 'Via '], [/^(?:piazza|p\.?\s?(?:zza|za)|pza)\b\.?\s*/i, 'Piazza '], [/^(?:corso|c\.?\s?so|cso)\b\.?\s*/i, 'Corso '], [/^(?:strada|str)\b\.?\s*/i, 'Strada '], [/^(?:vicolo|vic)\b\.?\s*/i, 'Vicolo ']];
 function expandTok(s){ return s.replace(/\bv\b/g, 'via').replace(/\bvle\b/g, 'viale').replace(/\b(pza|pzza)\b/g, 'piazza').replace(/\bcso\b/g, 'corso'); }
 function cap(s){ return /[\u0600-\u06ff]/.test(s) ? s : s.replace(/[A-Za-z\u00c0-\u00ff]+/g, function(w){ return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); }); }
 function tidyName(v){ return cap(String(v || '').trim().replace(/\s+/g, ' ')); }
 function tidyPhone(v){
  var raw = String(v || '').trim(); if(!raw) return {v: '', warn: ''};
  if(/^\+/.test(raw) && !/^\+39/.test(raw)) return {v: raw.replace(/\s+/g, ' '), warn: ''};
  var d = raw.replace(/\D+/g, '').replace(/^00/, '').replace(/^39(?=\d{9,10}$)/, '');
  return {v: d, warn: (/^3\d{8,9}$/.test(d) || /^0\d{5,10}$/.test(d)) ? '' : '⚠️ الرقم شكله ناقص أو غلط · Numero strano'};
 }
 var SB = {n: -1, l: []};
 function streetBases(){
  if(SB.n === knownStreets.size) return SB.l;
  var seen = {}, out = []; knownStreets.forEach(function(st){ var b = extractStreetBaseName(st) || String(st).split(',')[0].trim(), k = fold(b); if(k.length > 3 && !seen[k]){ seen[k] = 1; out.push({b: b, k: k.replace(RX_T, '')}); } });
  SB = {n: knownStreets.size, l: out}; return out;
 }
 function splitAddr(s){ var m = String(s).match(/^([^\d,]*?)\s*((?:\d.*|,.*)?)$/); return m ? [m[1].trim(), m[2].trim()] : [String(s).trim(), '']; }
 function bestStreet(part){
  var k = fold(part).replace(RX_T, ''); if(k.length < 4) return null;
  var ex = null, near = []; streetBases().forEach(function(x){ if(x.k === k) ex = x; else if(k.length >= 5 && lev(k, x.k) <= 1) near.push(x); });
  return ex || (near.length === 1 ? near[0] : null);
 }
 function suggestStreets(part){
  var k = fold(part).replace(RX_T, ''); if(k.length < 2) return [];
  var r = []; streetBases().forEach(function(x){ var d = x.k.indexOf(k) === 0 ? 0 : (x.k.indexOf(k) > 0 ? 1 : (k.length >= 5 ? lev(k, x.k) : 9)); if(d <= 2) r.push({b: x.b, d: d}); });
  r.sort(function(a, b){ return a.d - b.d || a.b.localeCompare(b.b, 'it'); }); return r.slice(0, 4);
 }
 function tidyAddr(v){
  var s = String(v || '').trim().replace(/\s+/g, ' '); if(!s) return s;
  for(var i = 0; i < AB.length; i++){ if(AB[i][0].test(s)){ s = s.replace(AB[i][0], AB[i][1]); break; } }
  var sp = splitAddr(s), c = bestStreet(sp[0]), rest = sp[1];
  return cap(c ? c.b : sp[0]) + (rest ? (rest.charAt(0) === ',' ? '' : ' ') + cap(rest) : '');
 }
 var CACHE = new WeakMap();
 function cf(c){ var k = c.name + '|' + c.phone + '|' + c.address, o = CACHE.get(c); if(!o || o.k !== k){ o = {k: k, n: fold(c.name).split(' ').filter(Boolean), a: expandTok(fold(c.address)).split(' ').filter(Boolean), p: normalizePhoneKey(c.phone)}; CACHE.set(c, o); } return o; }
 function tokScore(qt, ct){ if(!qt.length || !ct.length) return 0; if(qt.every(function(q){ return ct.some(function(t){ return t.indexOf(q) === 0; }); })) return 30; return qt.every(function(q){ return ct.some(function(t){ return t.indexOf(q) >= 0; }); }) ? 14 : 0; }
 function rank(f, q){
  var qn = fold(q).split(' ').filter(Boolean), qa = expandTok(fold(q)).split(' ').filter(Boolean), qp = normalizePhoneKey(q), out = [];
  customerDirectory.forEach(function(c){
   var o = cf(c), sn = tokScore(qn, o.n), sa = tokScore(qa, o.a), sp = 0;
   if(qp.length >= 2 && o.p) sp = o.p.slice(-qp.length) === qp ? 40 : (o.p.indexOf(qp) >= 0 ? 25 : 0);
   var prim = f === 'name' ? sn : (f === 'phone' ? sp : sa), oth = Math.max(f === 'name' ? 0 : sn, f === 'phone' ? 0 : sp, f === 'address' ? 0 : sa);
   if(!prim && !oth) return;
   out.push({c: c, s: prim * 2 + oth * .4 + Math.min(10, c.ordersCount || 0) + (c.lastSeen || 0) / 1e14});
  });
  out.sort(function(a, b){ return b.s - a.s; }); return out.slice(0, 6).map(function(x){ return x.c; });
 }
 function toast(m, bad){ try{ if(typeof bpFlash === 'function') return bpFlash(m, bad); }catch(e){} try{ setMsg('orderMsg', m, bad ? 'error' : 'success'); }catch(e){} }
 function tidyField(id){
  var e = E(id); if(!e) return; var v = e.value, t;
  if(id === 'customer') t = tidyName(v); else if(id === 'phone'){ var r = tidyPhone(v); t = r.v; if(r.warn && t) toast(r.warn, true); } else t = tidyAddr(v);
  if(t !== v) e.value = t;
 }
 function tidyAll(){
  ['customer', 'phone', 'address'].forEach(tidyField);
  var a = E('address'); if(a && a.value && !/\d/.test(a.value)) toast('📍 ضيف رقم المبنى · Aggiungi il civico', true); else toast('✨ اتظبط · Dati sistemati');
  if(a && a.value){ try{ E('type').value = 'Consegna'; toggleAddress(); }catch(e){} }
  hideAllAutoSuggest(); try{ checkAndShowLastOrderBanner(); }catch(e){}
 }
 function render(f){
  hideAllAutoSuggest(); try{ checkAndShowLastOrderBanner(); }catch(e){}
  var box = E(f === 'name' ? 'suggestCustomer' : (f === 'phone' ? 'suggestPhone' : 'suggestAddress')), inp = E(f === 'name' ? 'customer' : f), v = inp ? inp.value.trim() : '';
  if(!box || !v) return;
  if(f === 'phone'){
   var qp = normalizePhoneKey(v), ex = qp.length >= 9 ? customerDirectory.filter(function(c){ return normalizePhoneKey(c.phone) === qp; }) : [];
   if(ex.length === 1){
    var p = ex[0], n = E('customer'), a = E('address');
    if(!n.value.trim() && p.name) n.value = p.name;
    if(!a.value.trim() && p.address){ a.value = p.address; try{ E('type').value = 'Consegna'; toggleAddress(); }catch(e){} }
    try{ checkAndShowLastOrderBanner(); }catch(e){} toast('✅ عميل معروف · ' + (p.name || p.phone)); return;
   }
  }
  var res = rank(f, v), sts = f === 'address' ? suggestStreets(splitAddr(v)[0]) : [], civ = f === 'address' ? splitAddr(v)[1] : '', h = '';
  res.forEach(function(c, i){
   var lo = null; try{ lo = findLastOrderForCustomer(c.name, c.phone, c.address); }catch(e){}
   var li = lo ? lo.items.slice(0, 3).map(function(x){ return x.quantity + '× ' + splitProductAndMods(x.product_name).baseName; }).join(', ') : '';
   h += '<div class="auto-item' + (i === 0 ? ' best' : '') + '" data-p="' + i + '"><div class="auto-item-top"><span>👤 ' + esc(c.name || 'Cliente salvato') + (c.phone ? ' <span class="muted">· 📞 ' + esc(c.phone) + '</span>' : '') + '</span><span class="auto-tag">' + ((c.ordersCount || 0) > 1 ? '🔁 ' + c.ordersCount + ' · ' : '') + '✓ Compila Tutto</span></div><div class="auto-item-sub">' + (c.address ? '<span>📍 <strong>' + esc(c.address) + '</strong></span>' : '<span class="muted">Nessun indirizzo</span>') + (li ? '<span style="color:#5925dc">· 🍕 Ultimo: ' + esc(li) + '</span>' : '') + '</div></div>';
  });
  sts.forEach(function(x, i){ var full = x.b + (civ ? (civ.charAt(0) === ',' ? '' : ' ') + civ : ' '); h += '<div class="auto-item" data-s="' + i + '"><div class="auto-item-top"><span>🛣️ ' + esc(x.b) + '</span><span class="auto-tag street">📍 Usa Via</span></div></div>'; sts[i].full = full; });
  if(!res.length){
   var nm = tidyName(E('customer').value), ph = tidyPhone(E('phone').value), ad = tidyAddr(E('address').value);
   h += '<div class="auto-item new" data-new="1"><div class="auto-item-top"><span>🆕 عميل جديد · Nuovo cliente</span><span class="auto-tag warn">✨ رتّب</span></div><div class="auto-item-sub"><span>' + [nm && '👤 ' + esc(nm), ph.v && '📞 ' + esc(ph.v), ad && '📍 ' + esc(ad)].filter(Boolean).join(' · ') + '</span>' + (ph.warn && ph.v ? '<span style="color:#b54708">' + ph.warn + '</span>' : '') + '</div></div>';
  }
  box.innerHTML = h; box.classList.remove('hidden');
  box.querySelectorAll('[data-p]').forEach(function(n){ n.onmousedown = function(e){ e.preventDefault(); var c = res[Number(n.getAttribute('data-p'))]; if(c) applyCustomerSuggestion(c); }; });
  box.querySelectorAll('[data-s]').forEach(function(n){ n.onmousedown = function(e){ e.preventDefault(); var x = sts[Number(n.getAttribute('data-s'))]; if(x) applyStreetOnlySuggestion(x.full); }; });
  box.querySelectorAll('[data-new]').forEach(function(n){ n.onmousedown = function(e){ e.preventDefault(); tidyAll(); }; });
 }
 window.onCustomerFieldInput = function(f){ render(f); };
 document.addEventListener('focusout', function(e){
  var id = e.target && e.target.id; if(id !== 'customer' && id !== 'phone' && id !== 'address') return;
  if(typeof editingOrderId !== 'undefined' && editingOrderId) return;
  setTimeout(function(){ tidyField(id); try{ enrichFieldsFromCustomerDirectory(); }catch(_){} }, 150);
 });
 window.__bpc = {splitAddr: splitAddr, tidyName: tidyName, tidyPhone: tidyPhone, tidyAddr: tidyAddr, rank: rank, suggestStreets: suggestStreets};
})();
