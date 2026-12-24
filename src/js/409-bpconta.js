/* ===== b38.463 · «الجرد» (Conta magazzino): صنف واحد في الشاشة، أرقام كبيرة، وكل صنف بيتحفظ لوحده =====
   الحفظ: inventory_items.stock + count_at (الأوردرات الأقدم من count_at ما بتغيّرش الصنف، شوف applyDelta في 059.19) وسطر في stock_counts للتاريخ.
   مفيش تغيير في القاعدة. الصنف «اتعد» لو count_at بعد بداية الجرد (آخر 48 ساعة)، فأي جهاز تاني يكمل من نفس المكان. */
(function(){
 'use strict';
 if(window.bpConta) return;
 var D = document, box = null, sec = null, idx = 0, val = '', gr = false, skip = {}, busy = false, use = null, warn1 = '', last = null;
 var ZK = 'bp_cnt_from', H48 = 48 * 36e5;
 function L(a, b){ return window.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function buzz(p){ try{ navigator.vibrate && navigator.vibrate(p); }catch(e){} }
 function toast(m, bad){ try{ ssToast(m, bad); }catch(e){ try{ bpFlash(m, bad); }catch(x){} } }
 function n0(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
 function r3(n){ return Math.round((Number(n) || 0) * 1000) / 1000; }
 function can(){ var m = false; try{ m = BP_ROLE === 'manager'; }catch(e){} return m; }
 function inv(){ try{ return bpInvApi.list() || []; }catch(e){ return []; } }

 var CAT = {top: ['⭐', 'Prima questi', 'ابدأ بدول'], form: ['🧀', 'Formaggi', 'الجبن'], sal: ['🥓', 'Salumi', 'السلومي'], pes: ['🐟', 'Pesce', 'السمك'], ver: ['🥬', 'Verdure', 'الخضار'], sas: ['🥫', 'Salse e olio', 'الصلصات والزيت'], imp: ['🌾', 'Impasti, farina e pane', 'العجين والدقيق والعيش'], car: ['🥙', 'Kebab e carne', 'الكباب واللحمة'], fri: ['🍟', 'Fritti', 'المقليات'], sca: ['📦', 'Scatole e vaschette', 'الكراتين والعلب'], bib: ['🥤', 'Bibite e dolci', 'المشروبات والحلو'], alt: ['🧂', 'Altro', 'حاجات تانية']};
 var RX = [['sca', /scatol|carton|vaschett|\bbox\b|allumini|sacchett|tovagl|busta/], ['fri', /anelli|crocchett|falafel|nugget|tender|mozzarelline|calamar|stick|al peperone|patatin|verdure miste/], ['car', /kebab|burger$|pollo|carne|agnello/], ['bib', /acqua|coca|fanta|sprite|birra|^te |monster|red bull|baklava|chips|nutella/], ['imp', /impasto|farina|integrale|senza glutine|pane|lievito/], ['pes', /tonno|acciugh|salmone|gamber|frutti di mare/], ['sas', /salsa|olio|ketchup|maionese|pesto|panna/], ['sal', /prosciutto|salam|speck|wurstel|salsiccia|bresaola/], ['form', /mozz|fontina|emmental|gorgonzola|brie|grana|ricotta|scamorza|cheddar|formaggio/], ['ver', /aglio|cipoll|asparag|carciof|friariell|fungh|insalat|melanzan|oliv|peperon|pomodorin|rucola|spinac|trevisana|zucchin|capperi/]];
 function cat(n){ n = n0(n); for(var i = 0; i < RX.length; i++) if(RX[i][1].test(n)) return RX[i][0]; return 'alt'; }
 function from(){ var z = 0; try{ z = Number(localStorage.getItem(ZK)) || 0; }catch(e){} return Math.max(z, Date.now() - H48); }
 function done(x){ return !!x.count_at && new Date(x.count_at).getTime() >= from(); }
 function top(){ if(!use) return []; return inv().filter(function(x){ return use[x.id]; }).sort(function(a, b){ return use[b.id] - use[a.id]; }).slice(0, 15); }
 function items(k){ return k === 'top' ? top() : inv().filter(function(x){ return cat(x.name) === k; }).sort(function(a, b){ return n0(a.name) < n0(b.name) ? -1 : 1; }); }
 async function loadUse(){
  if(use) return; try{
   var r = await sb.from('stock_usage').select('items').gte('order_ts', new Date(Date.now() - 14 * 864e5).toISOString()).limit(1000), u = {};
   (r.data || []).forEach(function(x){ (x.items || []).forEach(function(i){ u[i.inv] = (u[i.inv] || 0) + 1; }); }); use = u; if(box && !sec) draw();
  }catch(e){}
 }

 /* وحدة الصنف: kg ينفع يتكتب بالجرام */
 function un(x){ var u = n0(x.unit); return /^kg/.test(u) ? 'kg' : /^l/.test(u) ? 'l' : 'pz'; }
 function uName(u){ return u === 'kg' ? L('kg', 'كيلو') : u === 'g' ? L('grammi', 'جرام') : u === 'l' ? L('litri', 'لتر') : L('pezzi', 'حتة'); }
 function sum(){ if(!val) return null; var t = 0, p = val.split('+'), ok = false; for(var i = 0; i < p.length; i++){ if(p[i] === '' || p[i] === '.') continue; t += Number(p[i]) || 0; ok = true; } return ok ? r3(gr ? t / 1000 : t) : null; }

 function head(t, back){ return '<div class="cn-h"><button type="button" data-cn="' + (back ? 'home' : 'x') + '" aria-label="' + (back ? L('Indietro', 'رجوع') : L('Chiudi', 'اقفل')) + '">' + (back ? '‹' : '✕') + '</button><b>' + t + '</b>' + (last ? '<button type="button" class="cn-un" data-cn="undo">↶ ' + L('Correggi l’ultimo', 'صلّح آخر واحد') + '</button>' : '') + '</div>'; }
 function bar(a, b){ return '<div class="cn-p"><i style="width:' + (b ? Math.round(a / b * 100) : 0) + '%"></i></div>'; }
 function home(){
  var all = inv(), d = all.filter(done).length, h = head('📋 ' + L('Conta magazzino', 'جرد المخزن')) + '<div class="cn-b">';
  h += '<div class="cn-big"><b>' + d + ' <small>' + L('di', 'من') + ' ' + all.length + '</small></b>' + bar(d, all.length) + '<p>' + (d ? (d >= all.length ? '🎉 ' + L('Finito! Il magazzino è a posto.', 'خلصت! المخزن مظبوط.') : L('Ogni articolo è già salvato. Puoi fermarti e continuare dopo.', 'كل صنف اتحفظ لوحده. تقدر تقف وتكمل بعدين.')) : L('Scegli un reparto, conta e scrivi il numero. Meglio a locale chiuso.', 'اختار قسم، عد، واكتب الرقم. الأحسن والمحل مقفول.')) + '</p></div><div class="cn-g">';
  Object.keys(CAT).forEach(function(k){ var a = items(k); if(!a.length) return; var c = a.filter(done).length, f = c >= a.length; h += '<button type="button" data-cs="' + k + '" class="' + (f ? 'ok' : '') + (k === 'top' ? ' top' : '') + '"><i>' + CAT[k][0] + '</i><b>' + L(CAT[k][1], CAT[k][2]) + '</b><small>' + (f ? '✓ ' + L('fatto', 'خلص') : c + ' / ' + a.length) + '</small></button>'; });
  h += '</div>' + (d ? '<button type="button" class="cn-re" data-cn="sum">📊 ' + L('Differenze trovate', 'الفروق اللي طلعت') + '</button><button type="button" class="cn-re" data-cn="new">↺ ' + L('Ricomincia la conta', 'ابدأ الجرد من الأول') + '</button>' : '') + '</div>';
  return h;
 }
 function one(){
  var a = items(sec), x = a[idx]; if(!x) return home(); var u = un(x), s = sum(), dn = done(x), c = a.filter(done).length;
  var K = ['1','2','3','4','5','6','7','8','9','.','0','⌫'];
  return head(CAT[sec][0] + ' ' + L(CAT[sec][1], CAT[sec][2]) + ' <small>' + c + ' / ' + a.length + '</small>', true) + bar(c, a.length) +
   '<div class="cn-o"><div class="cn-i">' + (window.bpPic && bpPic(x.name) ? '<span class="bpp-b">' + bpPic(x.name) + '</span>' : '') + '<h2><bdi>' + E(x.name) + '</bdi></h2><p>' + (dn && !val ? '✓ ' + L('Già contato', 'اتعد قبل كده') + ': <bdi>' + r3(x.stock) + '</bdi> ' + uName(u) : u === 'pz' ? L('Quanti pezzi ci sono?', 'موجود كام حتة؟') : L('Quanto ce n’è?', 'موجود قد إيه؟')) + '</p>' +
   (u === 'kg' ? '<div class="cn-u"><button type="button" data-cn="kg" class="' + (gr ? '' : 'on') + '">' + uName('kg') + '</button><button type="button" data-cn="gr" class="' + (gr ? 'on' : '') + '">' + uName('g') + '</button></div>' : '') +
   '<div class="cn-v" dir="ltr"><b>' + (val ? E(val) : '–') + '</b><small>' + (gr ? uName('g') : uName(u)) + '</small></div><div class="cn-s">' + (s != null && (gr || val.indexOf('+') >= 0) ? '= <bdi>' + s + '</bdi> ' + uName(u) : '') + '</div>' +
   (warn1 ? '<div class="cn-w">' + warn1 + '</div>' : '') + '</div>' +
   '<div class="cn-k"><div class="cn-kp" dir="ltr">' + K.map(function(k){ return '<button type="button" data-k="' + k + '">' + k + '</button>'; }).join('') + '</div>' +
   '<button type="button" class="cn-pl" data-k="+">＋ ' + L('anche in un altro posto', 'فيه كمان في مكان تاني') + '</button>' +
   '<div class="cn-f"><button type="button" data-cn="zero">' + L('Finito, zero', 'مفيش خالص') + '</button><button type="button" data-cn="skip">' + L('Dopo', 'بعدين') + '</button></div>' +
   '<button type="button" class="cn-ok" data-cn="ok"' + (s == null ? ' disabled' : '') + '>' + (busy ? '…' : '✓ ' + L('Salva e avanti', 'احفظ واللي بعده')) + '</button></div></div>';
 }
 function report(rows){
  var h = head('📊 ' + L('Differenze', 'الفروق'), true) + '<div class="cn-b">'; if(!rows.length) return h + '<div class="cn-big"><p>' + L('Nessuna differenza importante.', 'مفيش فروق كبيرة.') + '</p></div></div>';
  return h + '<p class="cn-n">' + L('A sinistra il numero vecchio, a destra quello contato.', 'الرقم القديم، وبعده اللي انت عديته.') + '</p>' + rows.map(function(x){ var up = x.diff > 0; return '<div class="cn-r"><b><bdi>' + E(x.item_name) + '</bdi></b><span dir="ltr">' + r3(x.theoretical) + ' → <b>' + r3(x.counted) + '</b> <small>' + E(x.unit || '') + '</small></span><em class="' + (up ? 'up' : 'dn') + '" dir="ltr">' + (up ? '+' : '−') + Math.abs(r3(x.diff)) + '</em></div>'; }).join('') + '</div>';
 }
 function draw(h){ if(!box) return; box.dir = L('ltr', 'rtl'); var b = box.querySelector('.cn-b'), y = b ? b.scrollTop : 0; box.innerHTML = h || (sec ? one() : home()); b = box.querySelector('.cn-b'); if(b && !h) b.scrollTop = y; }
 function reset(){ val = ''; warn1 = ''; gr = false; }
 function next(){
  var a = items(sec), i; reset();
  for(i = 1; i <= a.length; i++){ var j = (idx + i) % a.length; if(!done(a[j]) && !skip[a[j].id]){ idx = j; draw(); return; } }
  sec = null; skip = {}; buzz([20, 40, 20]); draw();
 }
 async function save(v){
  var a = items(sec), x = a[idx]; if(!x || busy || v == null) return;
  /* غلطات الوحدة: 300 كيلو غالبًا 300 جرام */
  var key = x.id + ':' + v; if(un(x) === 'kg' && v > 100 && !gr && save.k !== key){ save.k = key; warn1 = '⚠️ ' + L('Sicuro? ' + v + ' chili. Se sono grammi tocca «grammi».', 'متأكد؟ ده ' + v + ' كيلو. لو تقصد جرام دوس «جرام». لو صح دوس احفظ تاني.'); draw(); return; }
  busy = true; draw(); var ok = false, old = Number(x.stock) || 0;
  try{ ok = await bpInvApi.count(x.id, v); }catch(e){ console.warn('[bp] conta', e); }
  busy = false;
  if(!ok){ warn1 = '⚠️ ' + L('Non salvato: controlla internet e riprova.', 'ما اتحفظش: بص على النت وجرّب تاني.'); buzz([80, 40, 80]); draw(); return; }
  try{ var r = await sb.from('stock_counts').insert({counted_at: new Date().toISOString(), item_id: x.id, item_name: x.name, unit: x.unit, theoretical: old, counted: v, diff: r3(v - old), unit_cost: x.unit_cost == null ? null : x.unit_cost}); if(r && r.error) console.warn('[bp] conta: storico', r.error.message); }catch(e){}
  last = {s: sec, id: x.id}; buzz(15); next();
 }
 async function showSum(){
  draw(head('📊 ' + L('Differenze', 'الفروق'), true) + '<div class="cn-b"><div class="cn-big"><p>…</p></div></div>'); var rows = [];
  try{ var r = await sb.from('stock_counts').select('*').gte('counted_at', new Date(from()).toISOString()).order('counted_at', {ascending: false}).limit(500), s = {}; rows = (r.data || []).filter(function(x){ if(s[x.item_id]) return false; s[x.item_id] = 1; return Math.abs(Number(x.diff)) > 0.05; }).sort(function(a, b){ var f = function(z){ return Math.abs(Number(z.diff)) * (Number(z.unit_cost) || 1); }; return f(b) - f(a); }); }catch(e){}
  if(box) draw(report(rows));
 }
 function key(k){
  warn1 = ''; if(k === '⌫') val = val.slice(0, -1);
  else if(k === '+'){ if(val && !/[+.]$/.test(val)) val += '+'; }
  else if(k === '.'){ if(val.split('+').pop().indexOf('.') < 0) val += (/\d$/.test(val) ? '' : '0') + '.'; }
  else if(val.length < 16) val += k;
  buzz(6); draw();
 }
 function onClick(e){
  var b = e.target.closest('button'); if(!b || busy) return; var k = b.getAttribute('data-k'), s = b.getAttribute('data-cs'), a = b.getAttribute('data-cn');
  if(k){ key(k); return; }
  if(s){ sec = s; reset(); skip = {}; var l = items(s); idx = Math.max(0, l.findIndex(function(x){ return !done(x); })); draw(); return; }
  if(a === 'x') close(); else if(a === 'home'){ sec = null; reset(); draw(); }
  else if(a === 'kg' || a === 'gr'){ gr = a === 'gr'; warn1 = ''; draw(); }
  else if(a === 'zero') save(0); else if(a === 'ok') save(sum());
  else if(a === 'skip'){ var x = items(sec)[idx]; if(x) skip[x.id] = 1; next(); }
  else if(a === 'sum') showSum();
  else if(a === 'undo' && last){ sec = last.s; reset(); idx = Math.max(0, items(sec).findIndex(function(z){ return z.id === last.id; })); last = null; draw(); }
  else if(a === 'new'){ if(b.__c){ try{ localStorage.setItem(ZK, Date.now()); }catch(z){} draw(); } else { b.__c = 1; b.textContent = '❓ ' + L('Tocca ancora per ricominciare', 'دوس تاني عشان تبدأ من الأول'); } }
 }
 function onKey(e){ if(!box || !sec || busy) return; var k = e.key === ',' ? '.' : e.key === 'Backspace' ? '⌫' : e.key; if(/^[0-9.+]$/.test(k) || k === '⌫'){ e.preventDefault(); key(k); } else if(k === 'Enter' && sum() != null){ e.preventDefault(); save(sum()); } }
 function open(){
  if(box) return; if(!can()){ toast(L('Solo il responsabile', 'للمدير بس'), true); return; }
  if(!window.bpInvApi || !bpInvApi.count){ toast(L('L’app si sta caricando', 'البرنامج لسه بيفتح'), true); return; }
  sec = null; last = null; reset(); D.documentElement.classList.add('bp-cnt'); box = D.createElement('div'); box.id = 'bpCn'; box.className = 'no-print'; box.setAttribute('data-noar', '1'); D.body.appendChild(box); box.addEventListener('click', onClick); D.addEventListener('keydown', onKey, true); draw();
  loadUse(); Promise.resolve(bpInvApi.reload()).then(function(){ if(box && !sec) draw(); });
 }
 function close(){ if(!box) return; box.remove(); box = null; D.documentElement.classList.remove('bp-cnt'); D.removeEventListener('keydown', onKey, true); }
 window.__bpBack && window.__bpBack.push(function(){ if(!box) return false; if(sec){ sec = null; reset(); draw(); } else close(); try{ history.pushState({rd: 1}, ''); }catch(e){} return true; });
 function mount(){
  var t = D.getElementById('inventoryTab'), b = D.getElementById('bpCnBtn'); if(!t || t.classList.contains('hidden') || !can()) return;
  if(!b){ b = D.createElement('button'); b.type = 'button'; b.id = 'bpCnBtn'; b.setAttribute('data-noar', '1'); b.onclick = open; }
  var h = '📋 ' + L('Conta magazzino', 'جرد المخزن') + '<small>' + L('un articolo alla volta', 'صنف صنف، خطوة خطوة') + '</small>'; if(b.__h !== h){ b.__h = h; b.innerHTML = h; }
  if(t.firstChild !== b) t.insertBefore(b, t.firstChild);
 }
 setInterval(function(){ if(!D.hidden) mount(); }, 1200);
 /* b38.466: usato anche dalla scheda articolo (412): stesso salvataggio, stesso storico */
 async function saveOne(x, v){
  var old = Number(x.stock) || 0, ok = false; try{ ok = await bpInvApi.count(x.id, v); }catch(e){ console.warn('[bp] conta', e); } if(!ok) return false;
  try{ var r = await sb.from('stock_counts').insert({counted_at: new Date().toISOString(), item_id: x.id, item_name: x.name, unit: x.unit, theoretical: old, counted: v, diff: r3(v - old), unit_cost: x.unit_cost == null ? null : x.unit_cost}); if(r && r.error) console.warn('[bp] conta: storico', r.error.message); }catch(e){}
  return true;
 }
 window.bpConta = {open: open, close: close, cat: cat, CAT: CAT, unit: un, saveOne: saveOne};
})();
