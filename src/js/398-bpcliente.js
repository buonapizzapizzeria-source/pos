/* ===== b38.434 · لوحة الزبون: مين، تليفونه، فين — وتأكيد قوي للعنوان =====
   نفس الخانات والاقتراحات والمايكات الأصلية (143 / 115 / 116 / 260)؛ هنا التقسيم والتأكيد والإملاء الكامل بس. الرجوع: localStorage.bp_cli_ui='0'. */
(function(){
 'use strict';
 if(window.bpCliente) return;
 function id(i){ return document.getElementById(i); }
 function L(it, ar){ return window.bpL ? bpL(it, ar) : it; }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function val(i){ var e = id(i); return e ? String(e.value || '').trim() : ''; }
 function set(el, h){ if(el && el.__h !== h){ el.__h = h; el.innerHTML = h; } }
 function buzz(p){ try{ navigator.vibrate && navigator.vibrate(p); }catch(e){} }
 function norm(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
 function put(i, v){ var e = id(i); if(!e) return; e.value = v; ['input', 'change'].forEach(function(n){ e.dispatchEvent(new Event(n, {bubbles: true})); }); try{ hideAllAutoSuggest(); }catch(x){} }
 function cons(){ return /consegn/i.test(val('type')); }
 function shown(){ var a = id('rdAccCust'); return !!a && a.getClientRects().length > 0; }
 function split(v){ v = String(v).split(',')[0] + (/^\s*,?\s*\d/.test(String(v).split(',')[1] || '') ? ' ' + String(v).split(',')[1].trim() : ''); var m = v.match(/^(.*?\D)\s*(\d+\s*(?:\/\s*[a-z0-9]+|bis|[a-z](?![a-zà-ù]))?)\s*$/i) || v.match(/^(.*?\D)\s+(\d+\s*(?:\/\s*[a-z0-9]+|[a-z](?![a-zà-ù]))?)\b/i); return m ? {st: m[1].trim(), n: m[2].replace(/\s+/g, '')} : {st: v.trim(), n: ''}; }
 var IC = {pin: '📍', ok: '✅', warn: '⚠️', bad: '🚫'};
 var ui = null, last = '', at = 0, info = null, okRoute = {}, force = 0;

 function build(){
  var B = document.querySelector('#rdAccCust .rd-acc-body'); if(!B) return false; if(ui && ui.isConnected && B.contains(ui)) return true;
  id('rdAccCust').classList.add('cl-x'); ui = document.createElement('div'); ui.id = 'clTop'; ui.setAttribute('data-noar', '1'); B.insertBefore(ui, B.firstChild);
  var T = function(k, ic){ return '<button type="button" class="cl-t" data-cl="' + k + '"><i>' + ic + '</i><span></span></button>'; };
  ui.innerHTML = '<button type="button" class="cl-all" data-cl="all"><i>🎤</i><span></span></button>' + T('rub', '📒') + (navigator.contacts && navigator.contacts.select ? T('con', '📱') : '') + (navigator.clipboard && navigator.clipboard.readText ? T('pas', '📋') : '') + T('buo', '🎟️');
  var K = id('clKnow'); if(!K){ K = document.createElement('div'); K.id = 'clKnow'; K.setAttribute('data-noar', '1'); } B.appendChild(K); var C = id('clChips'); if(!C){ C = document.createElement('div'); C.id = 'clChips'; C.setAttribute('data-noar', '1'); } B.appendChild(C);
  ['bpPref', 'bpfxRow', 'bpDl'].forEach(function(i){ var e = id(i); if(e) e.classList.add('cl-fold'); });
  [['customer', 'cl-n'], ['phone', 'cl-p'], ['address', 'cl-a']].forEach(function(x){ var f = id(x[0]) && id(x[0]).closest('.field'); if(f) f.classList.add('cl-f', x[1]); });
  var a = id('addressField'); if(a && !id('clV')){ var c = document.createElement('div'); c.id = 'clCiv'; c.setAttribute('data-noar', '1'); var v = document.createElement('div'); v.id = 'clV'; v.setAttribute('data-noar', '1'); v.setAttribute('aria-live', 'polite'); a.appendChild(c); a.appendChild(v); }
  var f = id('clFoot'); if(!f){ f = document.createElement('div'); f.id = 'clFoot'; f.setAttribute('data-noar', '1'); } B.appendChild(f);
  return true;
 }
 function civics(st){ var k = norm(st).replace(/^(via|viale|piazza|corso|strada|vicolo)\s+/, ''), c = {}; if(k.length < 4) return []; try{ customerDirectory.forEach(function(p){ var s = split(p.address || ''); if(s.n && norm(s.st).replace(/^(via|viale|piazza|corso|strada|vicolo)\s+/, '') === k) c[s.n.toUpperCase()] = (c[s.n.toUpperCase()] || 0) + (p.ordersCount || 1); }); }catch(e){} return Object.keys(c).sort(function(a, b){ return c[b] - c[a]; }).slice(0, 6); }
 function local(v){ try{ return resolveLodiVecchioStreet(v); }catch(e){ return null; } }
 function km(n){ return n == null ? '' : (n < 1 ? Math.round(n * 1000 / 50) * 50 + ' m' : n.toFixed(1).replace('.', ',') + ' km'); }
 /* حكم واحد واضح على العنوان */
 function verdict(){
  var v = val('address'), s = split(v), r = {k: '', t: '', d: '', a: []}; if(!cons() || v.length < 4) return r; var lc = local(v), i = info && info.v === v ? info.d : undefined, route = i && i.route, full;
  if(i && i.found && i.km != null && i.km > i.max && !lc){ r.k = 'bad'; r.t = L('Troppo lontano: ', 'بعيد قوي: ') + '\u2066' + km(i.km) + '\u2069'; r.d = L('Google lo trova a ', 'جوجل لاقيه في ') + esc(i.town || '—') + L('. Controlla via e paese.', '. راجع الشارع والبلد.'); }
  else if(i && i.found && route && !i.same && !okRoute[norm(s.st)] && i.km <= i.max){ full = route + (s.n ? ' ' + s.n.toUpperCase() : '') + (i.town ? ', ' + i.town : ''); r.k = 'ask'; r.t = L('Intendevi «', 'قصدك «') + esc(route + (s.n ? ' ' + s.n.toUpperCase() : '')) + L('»?', '»؟'); r.d = L('Hai scritto: ', 'إنت كاتب: ') + esc(v); r.a = [['fix', L('Sì, correggi', 'أيوه، صلّحها'), full, 1], ['keep', L('No, è giusta', 'لأ، المكتوب صح')]]; }
  else if(!s.n){ r.k = 'num'; r.t = L('Manca il numero civico', 'ناقص رقم البيت'); }
  else if(i === undefined && !lc){ r.k = 'wait'; r.t = L('Controllo l’indirizzo…', 'بتأكد من العنوان…'); }
  else if(i && i.found && !i.num && !okRoute['#' + norm(v)]){ r.k = 'warn'; r.t = L('Via giusta, civico non trovato', 'الشارع صح، الرقم مش موجود'); r.d = L('Chiedi conferma del ', 'اتأكد من الرقم ') + '«' + esc(s.n) + '»'; }
  else if((i && i.found) || lc || okRoute[norm(s.st)]){ r.k = 'ok'; r.t = esc((lc && lc.officialStreet ? lc.officialStreet : (route && i.same ? route : s.st)) + ' ' + s.n.toUpperCase()); r.d = [i && i.town, i && i.km != null ? '\u2066' + km(i.km) + '\u2069' + L(' dal locale', ' من المحل') : ''].filter(Boolean).map(esc).join(' · ') || L('Via conosciuta', 'شارع معروف'); }
  else if(i && !i.found){ r.k = 'none'; r.t = L('Google non trova questo indirizzo', 'جوجل مش لاقي العنوان ده'); r.d = L('Rileggilo al cliente prima di salvare.', 'اقراه للزبون قبل ما تحفظ.'); }
  else { r.k = 'soft'; r.t = esc(v); r.d = L('Non ho potuto controllarlo: rileggilo al cliente.', 'ما عرفتش أتأكد: اقراه للزبون.'); }
  if(!r.a.length && r.k !== 'num' && r.k !== 'wait') r.a = [['say', '🔊', '', 2], ['map', '🗺️', '', 2]];
  return r;
 }
 function paint(){
  if(!shown() || !build()) return; var X = id('rdAccCust'), n = val('customer'), p = val('phone'), v = val('address'), c = cons(); X.dir = L('ltr', 'rtl'); X.classList.toggle('cl-noaddr', !c);
  ui.classList.toggle('rec', !!rec); set(ui.querySelector('.cl-all span'), rec ? '<b>' + L('Ti ascolto…', 'سامعك…') + '</b><small>' + esc(heard || L('nome, telefono, via e numero', 'الاسم، التليفون، الشارع والرقم')) + '</small>' : L('Detta', 'قول')); ui.querySelector('.cl-all').classList.toggle('on', !!rec);
  [['rub', 'Rubrica', 'الدفتر'], ['con', 'Contatti', 'الأسماء'], ['pas', 'Incolla', 'الصق'], ['buo', 'Buono', 'كوبون']].forEach(function(x){ var t = ui.querySelector('[data-cl=' + x[0] + '] span'); if(t) set(t, L(x[1], x[2])); });
  [['customer', L('Nome o citofono', 'الاسم أو الجرس'), 'Mario Rossi'], ['phone', L('Telefono', 'التليفون'), '333 123 4567'], ['address', L('Via e numero', 'الشارع والرقم'), 'Via Roma 12']].forEach(function(x){ var e = id(x[0]); if(!e) return; var f = e.closest('.field'), l = f && f.querySelector('label'); if(l) set(l, x[1]); if(e.placeholder !== x[2]) e.placeholder = x[2]; });
  var ph = 0; try{ ph = p ? (window.__bpc.tidyPhone(p).warn ? 2 : 1) : 0; }catch(e){ ph = p ? 1 : 0; } st('cl-n', n ? 1 : 0); st('cl-p', ph);
  if(v !== last){ last = v; at = Date.now(); info = null; force = 0; }
  if(at && c && v.length > 5 && Date.now() - at > 900){ at = 0; if(typeof window.bpAddrInfo === 'function') bpAddrInfo(v).then(function(d){ info = {v: v, d: d}; paint(); }); else info = {v: v, d: null}; }
  var V = verdict(), box = id('clV'), cv = id('clCiv'); st('cl-a', !v ? 0 : (V.k === 'ok' ? 1 : (V.k === 'wait' || V.k === 'soft' ? 0 : 2)));
  if(box){ box.className = V.k ? 'k-' + V.k : ''; set(box, V.k && V.k !== 'num' ? '<div class="cl-h">' + (V.k === 'wait' ? '<i class="cl-sp"></i>' : '<i>' + ({ok: '✅', ask: '🔎', bad: '🚫', soft: '📍'}[V.k] || '⚠️') + '</i>') + '<p><b>' + V.t + '</b>' + (V.d ? '<small>' + V.d + '</small>' : '') + '</p></div>' + (V.a.length ? '<div class="cl-b' + (V.a[0][3] === 2 ? ' ic' : '') + '">' + V.a.map(function(a){ return '<button type="button" data-cl="' + a[0] + '"' + (a[2] ? ' data-v="' + esc(a[2]) + '"' : '') + (a[3] === 1 ? ' class="go"' : '') + '>' + a[1] + '</button>'; }).join('') + '</div>' : '') : ''); }
  if(cv){ var sp = split(v), need = c && v.length > 4 && !sp.n; set(cv, need ? '<b>⚠️ ' + L('Manca il numero civico', 'ناقص رقم البيت') + '</b><div>' + civics(sp.st).map(function(x){ return '<button type="button" data-cl="civ" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '<input id="clNum" inputmode="numeric" data-nomic autocomplete="off" placeholder="N°"><button type="button" class="go" data-cl="civ">' + L('Aggiungi', 'ضيف') + '</button></div>' : ''); }
  know(n, p, v); chips();
  var f = id('clFoot'), miss = c && !v, warn = c && v && /^(num|bad|ask|none)$/.test(V.k); set(f, '<button type="button" data-cl="done" class="' + (miss ? 'miss' : (warn ? 'warn' : '')) + '"><b>' + (miss ? L('Manca l’indirizzo', 'ناقص العنوان') : (warn && force ? L('Conferma lo stesso', 'أكّد برضو') : L('Conferma cliente', 'أكّد الزبون'))) + '</b><small>' + esc([n, p, c ? v.split(',')[0] : ''].filter(Boolean).join(' · ') || L('nessun dato', 'مفيش بيانات')) + '</small></button>');
 }
 function st(c, k){ var f = document.querySelector('#rdAccCust .' + c); if(f){ f.classList.toggle('is-ok', k === 1); f.classList.toggle('is-w', k === 2); } }

 /* ---------- زبون معروف: آخر أوردرين، صغيرين وبيكبروا ---------- */
 var opn = {}, kS = '';
 function lastTwo(n, p, a){
  var pk = normalizePhoneKey(p), nk = norm(n), ak = norm(split(a).st + ' ' + split(a).n), out = [], i, o, its; if(typeof editingOrderId !== 'undefined' && editingOrderId) return out;
  function hit(o){ if(pk.length >= 6) return normalizePhoneKey(o.phone) === pk; if(nk.length >= 3 && norm(o.customer_name) === nk) return true; return split(a).n && ak.length > 6 && norm(split(o.address || '').st + ' ' + split(o.address || '').n) === ak; }
  for(i = 0; i < orders.length && out.length < 2; i++){ o = orders[i]; if(!hit(o) || normStatus(o.status) === 'Annullato') continue; its = (itemsByOrder.get(o.id) || []).filter(function(x){ return !bpIsSvc(x.product_name); }); if(its.length) out.push([o, its]); }
  return out;
 }
 function know(n, p, v){
  var K = id('clKnow'), h = '', L2 = [], c = null; if(!K) return; try{ L2 = lastTwo(n, p, v); }catch(e){}
  try{ var pk = normalizePhoneKey(p); c = customerDirectory.filter(function(x){ return pk.length >= 6 ? normalizePhoneKey(x.phone) === pk : (n && norm(x.name) === norm(n)); })[0]; }catch(e){}
  if(L2.length) h = '<div class="cl-kh"><b>🕘 ' + L('Ultimi ordini', 'آخر أوردرات') + '</b>' + (c && c.ordersCount > 1 ? '<em>' + c.ordersCount + ' ' + L('ordini', 'أوردر') + '</em>' : '') + '</div>' + L2.map(function(x, i){
   var o = x[0], d = new Date(o.created_at), it = x[1], on = !!opn[o.id], t = Number(o.total || o.total_amount || 0);
   return '<div class="cl-o' + (on ? ' on' : '') + '"><button type="button" data-cl="ord" data-v="' + esc(o.id) + '"><i>' + (i ? '🍕' : '🔥') + '</i><span><b>' + it.slice(0, on ? 0 : 3).map(function(y){ return '\u2066' + y.quantity + '× ' + esc(splitProductAndMods(y.product_name).baseName) + '\u2069'; }).join(', ') + (on ? d.toLocaleDateString('it-IT', {weekday: 'long', day: 'numeric', month: 'long'}) : '') + '</b><small>' + d.toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit'}) + (t ? ' · ' + '\u2066' + t.toFixed(2).replace('.', ',') + ' €\u2069' : '') + '</small></span><u>›</u></button><div class="cl-od"><div>' + (on ? it.map(function(y){ return '<p><b>' + y.quantity + '×</b> ' + esc(y.product_name) + (/maxi|baby/i.test(y.size || '') ? ' · ' + esc(y.size) : '') + '</p>'; }).join('') + '<button type="button" class="go" data-cl="rep" data-v="' + esc(o.id) + '">🔁 ' + L('Ripeti nel carrello', 'كرّره في السلة') + '</button>' : '') + '</div></div></div>'; }).join('');
  set(K, h);
 }
 /* الإضافات: أيقونات صغيرة، دوسة تكبّرها */
 var FO = [['bpPref', '⭐', 'Preferenze', 'المفضلة'], ['bpfxRow', '🛵', 'Consegna gratis', 'توصيل ببلاش'], ['bpDl', '🕐', 'Situazione', 'الوضع دلوقتي']], fo = '';
 function chips(){
  var C = id('clChips'); if(!C) return; var h = ''; FO.forEach(function(f){ var e = id(f[0]); if(!e) return; e.classList.add('cl-fold'); var ok = e.style.display !== 'none' && e.innerHTML.trim() !== ''; e.classList.toggle('open', ok && fo === f[0]); if(!ok) return;
   var mark = f[0] === 'bpfxRow' ? !!e.querySelector('.bpfx-badge') : (f[0] === 'bpPref' ? e.querySelectorAll('button,span').length > 2 : false); h += '<button type="button" data-cl="fold" data-v="' + f[0] + '" class="' + (fo === f[0] ? 'on' : '') + (mark ? ' mk' : '') + '"><i>' + f[1] + '</i><span>' + L(f[2], f[3]) + '</span></button>'; }); set(C, h);
 }

 /* ---------- إملاء كامل: اسم + تليفون + شارع ---------- */
 var rec = null, heard = '', RX = /\b(via|viale|piazza|piazzale|corso|strada|vicolo|largo|cascina|localit[aà]|frazione)\b/i;
 function parse(t){
  var r = {n: '', p: '', a: ''}; t = ' ' + String(t || '').replace(/[.,;]+/g, ' ').replace(/\s+/g, ' ') + ' ';
  var m = t.match(/(?:\+?39[\s]?)?((?:3\d{2}|0\d{1,3})(?:[\s\-\/]?\d){6,8})(?!\d)/); if(m){ r.p = m[1].replace(/\D/g, ''); t = t.replace(m[0], ' | '); }
  var i = t.search(RX); if(i >= 0){ var rest = t.slice(i), cut = rest.indexOf(' | '); r.a = (cut > 0 ? rest.slice(0, cut) : rest).trim(); t = t.slice(0, i) + ' ' + (cut > 0 ? rest.slice(cut) : ''); }
  r.n = t.replace(/\|/g, ' ').replace(/\b(mi chiamo|si chiama|sono|nome|cognome|il|cliente|telefono|numero|cellulare|di telefono|il numero|indirizzo|abita in|abita|consegna in|a nome di|a nome|per)\b/gi, ' ').replace(/\d+/g, ' ').replace(/\s+/g, ' ').trim(); r.a = r.a.replace(/\s+(telefono|cellulare|tel|numero di telefono|il numero)\.?$/i, ''); return r;
 }
 function apply(alts){
  var best = null; alts.forEach(function(a){ var r = parse(a), s = (r.n ? 1 : 0) + (r.p ? 1 : 0) + (r.a ? 1 : 0); if(!best || s > best.s) best = {r: r, s: s}; }); if(!best || !best.s) return; var r = best.r;
  if(r.a){ var ad = r.a; try{ var ev = window.__bpVoiceAddrTest.evaluate(alts.map(function(a){ return parse(a).a; }).filter(Boolean), ''); if(ev && ev.official) ad = ev.official + (ev.civic ? ' ' + ev.civic : ''); else ad = window.__bpc.tidyAddr(ad); }catch(e){} put('address', ad); }
  if(r.p) put('phone', r.p); if(r.n) put('customer', window.__bpc ? __bpc.tidyName(r.n) : r.n);
  if(r.p && !r.a) try{ var k = customerDirectory.filter(function(c){ return normalizePhoneKey(c.phone) === normalizePhoneKey(r.p); }); if(k.length === 1) applyCustomerSuggestion(k[0]); }catch(e){}
  buzz([12, 40, 12]); paint();
 }
 function listen(){
  if(rec){ try{ rec.stop(); }catch(e){} return; } var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if(!SR){ try{ ssToast(L('Dettatura non disponibile qui: usa Chrome', 'الإملاء مش متاح هنا: استخدم كروم'), true); }catch(e){} return; }
  var r = new SR(), al = []; r.lang = 'it-IT'; r.interimResults = true; r.maxAlternatives = 4; r.continuous = false; r.bpSilenceMs = 2400; heard = '';
  r.onresult = function(e){ var n = 1, k; heard = ''; for(var i = 0; i < e.results.length; i++){ heard += e.results[i][0].transcript + ' '; n = Math.max(n, e.results[i].length); } al = []; for(k = 0; k < n; k++){ var s = ''; for(i = 0; i < e.results.length; i++) s += (e.results[i][k] || e.results[i][0]).transcript + ' '; al.push(s); } paint(); };
  r.onend = function(){ rec = null; if(al.length) apply(al); paint(); }; r.onerror = function(){ rec = null; paint(); };
  try{ r.start(); rec = r; buzz(15); }catch(e){ rec = null; } paint();
 }
 function say(){ var s = split(val('address')); try{ speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance([val('customer'), s.st, s.n ? 'numero ' + s.n.replace('/', ' barra ') : ''].filter(Boolean).join(', ')); u.lang = 'it-IT'; u.rate = .92; speechSynthesis.speak(u); }catch(e){} }

 document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-cl]'); if(!b) return; var a = b.getAttribute('data-cl'), v = b.getAttribute('data-v'), s = split(val('address'));
  if(a === 'all') listen(); else if(a === 'fold'){ fo = fo === v ? '' : v; buzz(8); } else if(a === 'ord'){ var w1 = !opn[v]; opn = {}; if(w1) opn[v] = 1; buzz(8); }
  else if(a === 'rep'){ var o = orders.filter(function(x){ return String(x.id) === v; })[0]; if(o){ repeatOrderIntoCart(o, (itemsByOrder.get(o.id) || []).filter(function(x){ return !bpIsSvc(x.product_name); }), false); opn = {}; buzz([12, 40, 12]); var w2 = document.querySelector('#p64Win[data-open="cust"] .p64w[data-w="cust"] [data-close]'); if(w2 && (!cons() || val('address'))) w2.click(); } }
  else if(a === 'con') navigator.contacts.select(['name', 'tel', 'address'], {multiple: false}).then(function(l){ var c = l && l[0]; if(!c) return; var ad = c.address && c.address[0]; if(c.tel && c.tel[0]) put('phone', __bpc.tidyPhone(c.tel[0]).v); if(c.name && c.name[0]) put('customer', c.name[0]); if(ad && ad.addressLine && ad.addressLine.length) put('address', ad.addressLine.join(' ') + (ad.city ? ', ' + ad.city : '')); buzz([12, 40, 12]); paint(); }).catch(function(){});
  else if(a === 'pas') navigator.clipboard.readText().then(function(t){ t = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 300); if(t) apply([t]); }).catch(function(){}); else if(a === 'rub'){ var r = id('rbCust'); if(r) r.click(); } else if(a === 'buo'){ var q = document.querySelector('#rdAccCust [data-bpv="open"]'); if(q) q.click(); }
  else if(a === 'civ'){ var n = v || val('clNum'); if(!n){ id('clNum').focus(); return; } var raw = val('address').split(','); put('address', raw[0].trim() + ' ' + n.trim().toUpperCase() + (raw.length > 1 ? ', ' + raw.slice(1).join(',').trim() : '')); buzz(10); }
  else if(a === 'fix'){ okRoute[norm(split(v).st)] = 1; put('address', v); buzz(12); } else if(a === 'keep'){ okRoute[norm(s.st)] = 1; paint(); }
  else if(a === 'say') say(); else if(a === 'map') window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((function(){ try{ return normalizeDeliveryAddress(val('address')); }catch(x){ return val('address'); } })()), '_blank');
  else if(a === 'done'){
   var V = verdict(); if(cons() && !val('address')){ buzz([60, 40, 60]); var i = id('address'); i.focus(); i.scrollIntoView({block: 'center', behavior: 'smooth'}); return; }
   if(cons() && /^(num|bad|ask|none)$/.test(V.k) && !force){ force = 1; buzz([60, 40, 60]); paint(); id(V.k === 'num' ? 'clCiv' : 'clV').scrollIntoView({block: 'center', behavior: 'smooth'}); return; }
   buzz(14); var w = document.querySelector('#p64Win[data-open="cust"] .p64w[data-w="cust"] [data-close]'); if(w) w.click();
  }
  paint();
 });
 document.addEventListener('keydown', function(e){ if(e.key === 'Enter' && e.target && e.target.id === 'clNum'){ e.preventDefault(); var b = document.querySelector('#clCiv .go'); if(b) b.click(); } });
 document.addEventListener('input', function(e){ if(e.target && /^(customer|phone|address|type)$/.test(e.target.id)) setTimeout(paint, 0); });
 setInterval(function(){ if(document.hidden) return; if(shown()) paint(); else if(!ui || !ui.isConnected) build(); }, 450);
 (function w(){ var e = id('p64Win'); if(!e){ setTimeout(w, 700); return; } try{ new MutationObserver(function(){ if(shown()) paint(); }).observe(e, {attributes: true, attributeFilter: ['data-open']}); }catch(x){} })();
 window.bpCliente = {split: split, civics: civics, on: shown, paint: paint, parse: parse, verdict: verdict, apply: apply};
})();
