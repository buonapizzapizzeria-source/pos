/* ===== b38.478 · صفحة «المنيو» الجديدة =====
   البحث والأصناف الأول. الدوسة على الصنف تفتح ملفه: السعر، المكونات، خلصان النهارده، الوصفة والتكلفة، المخزون، الاسم الصوتي. الحفظ بزرار واحد وفيه «زي ما كان».
   الحساب والحفظ في أماكنهم القديمة: menu، bpOff (059.25)، bpV38 (059.19)، bpNomiAdd (255)، bpMagaz (412). باقي الأدوات والشكل القديم من ⋯.
   الرجوع على الجهاز: localStorage.bp_me_ui='0' */
(function(){
 'use strict';
 var D = document, W = window, R = D.documentElement; if(W.bpMenu2) return;
 try{ if(localStorage.getItem('bp_me_ui') === '0') return; }catch(e){}
 function id(x){ return D.getElementById(x); }
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function eur(n){ return '<bdi class="eu">' + (Number(n) || 0).toFixed(2).replace('.', ',') + ' €</bdi>'; }
 function num(v){ var n = Number(String(v == null ? '' : v).replace(/\s|€/g, '').replace(',', '.')); return isFinite(n) ? n : NaN; }
 function pv(n){ return n == null || n === '' ? '' : Number(n).toFixed(2).replace('.', ','); }
 function low(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
 function set(el, h){ if(el && el.__h !== h){ el.__h = h; el.innerHTML = h; } }
 function toast(t, bad){ try{ bpFlash(t, bad); }catch(e){} }
 function buzz(){ try{ navigator.vibrate && navigator.vibrate(8); }catch(e){} }
 function mgr(){ return W.BP_ROLE === 'manager'; }
 function cn(c){ return W.bpCN ? bpCN(c) : c; }
 var AR = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="{}"/></svg>';
 function fwd(){ return AR.replace('{}', L('M9 5l7 7-7 7', 'M15 5l-7 7 7 7')); }
 function bck(){ return AR.replace('{}', L('M15 5l-7 7 7 7', 'M9 5l7 7-7 7')); }
 var S = {q: '', c: '', old: false}, DR = {};
 function all(){ try{ return allMenu || []; }catch(e){ return []; } }
 function byId(i){ i = String(i); return all().filter(function(p){ return String(p.id) === i; })[0] || null; }
 function ings(p){ try{ return parseIngredients(p.description); }catch(e){ return []; } }
 function off(p){ try{ return bpOff.own(p.name); }catch(e){ return false; } }
 function miss(p){ try{ return ings(p).filter(function(i){ return bpIngIsOff(i); }); }catch(e){ return []; } }
 function pic(p){ var u = ''; try{ u = bpPhotoSrc(p); }catch(e){} return u ? '<img alt="" loading="lazy" decoding="async" src="' + E(u) + '">' : '<u>🍽️</u>'; }
 function food(p){ return !/bevand|bibit|bustin/i.test(p.category || ''); }
 function rec(p, s){ try{ return mgr() ? bpV38.recipe(p, s) : null; }catch(e){ return null; } }
 W.bpMeOld = function(){ return !!S.old; }; /* b38.569 */
 function shown(){ var t = id('menuTab'); return !!t && !t.classList.contains('hidden'); }

 /* ---------- القايمة ---------- */
 function box(){
  var t = id('menuTab'), b = id('bpMe'); if(!t) return null;
  if(!b){ b = D.createElement('div'); b.id = 'bpMe'; b.className = 'no-print'; b.setAttribute('data-noar', '1'); b.innerHTML = '<div class="me-0"></div><div class="me-1"><label><input type="search" autocomplete="off" enterkeyhint="search"></label><button type="button" data-me="new" class="n">＋</button><button type="button" data-me="more">⋯</button></div><div class="me-c"></div><div class="me-l"></div>'; t.insertBefore(b, t.firstChild); b.addEventListener('click', tap); b.querySelector('input').addEventListener('input', function(e){ S.q = e.target.value; paint(); }); }
  return b;
 }
 function chip(k, t, n, cl){ return n || S.c === k ? '<button type="button" data-me="c:' + E(k) + '" class="' + (cl || '') + (S.c === k ? ' on' : '') + '" aria-pressed="' + (S.c === k) + '"><span>' + t + '</span><b>' + n + '</b></button>' : ''; }
 function row(p){
  var h = p.active === false, o = off(p), m = o ? [] : miss(p), i = ings(p), d = DR[p.id] && dirty(p.id);
  return '<button type="button" class="me-r' + (h ? ' h' : '') + (o ? ' o' : '') + '" data-me="p:' + E(p.id) + '"><span class="ph">' + pic(p) + '</span><span class="m"><b>' + bd(p.name) + '</b><small' + (i.length ? ' dir="ltr"' : '') + '>' + (i.length ? bd(i.join(', ')) : food(p) ? L('senza ingredienti scritti', 'المكونات مش مكتوبة') : bd(cn(p.category || ''))) + '</small>' + (h || o || m.length || d ? '<span class="g">' + (d ? '<em class="d">✏️ ' + L('non salvato', 'لسه ما اتحفظش') + '</em>' : '') + (h ? '<em>🚫 ' + L('nascosto', 'مخفي') + '</em>' : '') + (o ? '<em class="r">⛔ ' + L('esaurito', 'خلصان') + '</em>' : '') + (m.length ? '<em class="r">⛔ ' + L('manca ', 'ناقص ') + bd(m[0]) + '</em>' : '') + '</span>' : '') + '</span><span class="e"><b>' + eur(p.price_normal) + '</b>' + (Number(p.price_maxi) > 0 ? '<small>Maxi ' + eur(p.price_maxi) + '</small>' : '') + '</span></button>';
 }
 function match(p, q){ if(!q) return true; if(low(p.name + ' ' + (p.description || '') + ' ' + (p.category || '')).indexOf(low(q)) >= 0) return true; try{ return bpAdminMatch(p, q.toLowerCase().trim()); }catch(e){ return false; } }
 function paint(){
  var on = !!W.bpOrdSheet && !!W.bpOff && !!id('adminMenuList'); R.classList.toggle('bp-me', on && !S.old); R.classList.toggle('bp-meo', on && S.old); if(!on || !shown()) return;
  var w = box(), $ = function(s){ return w.querySelector(s); }; w.dir = L('ltr', 'rtl'); set($('.me-0'), '<button type="button" class="bk" data-me="old">' + bck() + '<span>' + L('Torna alla vista nuova', 'ارجع للشكل الجديد') + '</span></button>'); if(S.old) return;
  var i = $('input'), ph = L('Cerca prodotto o ingrediente', 'دوّر على صنف أو مكوّن'); if(i.placeholder !== ph) i.placeholder = ph; [['.n', L('Nuovo prodotto', 'صنف جديد')], ['[data-me=more]', L('Altro', 'المزيد')]].forEach(function(x){ $(x[0]).setAttribute('aria-label', x[1]); });
  var A = all(), cs = [], n = {}; A.forEach(function(p){ var c = p.category || 'Menu'; if(!n[c]){ n[c] = 0; cs.push(c); } n[c]++; }); if(S.c && S.c.charAt(0) !== '!' && !n[S.c]) S.c = '';
  var nr = mgr() && W.bpV38 && bpV38.recipe ? A.filter(function(p){ return p.active !== false && !rec(p, 'Normale'); }) : [];
  set($('.me-c'), chip('', L('Tutti', 'الكل'), A.length) + chip('!off', '⛔ ' + L('Esauriti', 'خلصان'), A.filter(off).length, 'w') + chip('!hid', '🚫 ' + L('Nascosti', 'مخفي'), A.filter(function(p){ return p.active === false; }).length, 'w') + cs.map(function(c){ return chip(c, bd(cn(c)), n[c]); }).join('') + chip('!rec', '⚖️ ' + L('Senza ricetta', 'من غير وصفة'), nr.length));
  var l = A.filter(function(p){ return (S.c === '' || (S.c === '!off' ? off(p) : S.c === '!hid' ? p.active === false : S.c === '!rec' ? nr.indexOf(p) >= 0 : (p.category || 'Menu') === S.c)) && match(p, S.q); }), last = null, gr = S.c === '' || S.c.charAt(0) === '!';
  set($('.me-l'), l.length ? l.map(function(p){ var h = ''; if(gr && p.category !== last){ last = p.category; h = '<h3>' + bd(cn(last || 'Menu')) + '</h3>'; } return h + row(p); }).join('') : '<p>' + (A.length ? L('Nessun prodotto trovato', 'مفيش صنف بالاسم ده') : L('Carico il menu…', 'بيحمّل المنيو…')) + '</p>');
 }

 /* ---------- ملف الصنف ---------- */
 function base(p){ return {name: p.name || '', pn: pv(p.price_normal), pm: pv(p.price_maxi), ing: ings(p).slice(), active: p.active !== false}; }
 function dr(i){ return DR[i] || (DR[i] = base(byId(i))); }
 function dirty(i){ var p = byId(i); return !!p && !!DR[i] && JSON.stringify(DR[i]) !== JSON.stringify(base(p)); }
 function hd(t, s){ return '<div class="ti0"><b>' + t + '</b><small>' + (s || '') + '</small></div>'; }
 function sw(a, i, t, s, on, cl){ return '<button type="button" class="li me-s ' + (cl || '') + '" data-os-a="' + a + '" role="switch" aria-checked="' + on + '"><i>' + i + '</i><span><b>' + t + '</b><small>' + s + '</small></span><s class="' + (on ? 'on' : '') + '"></s></button>'; }
 function names(p){ try{ return gemAliasEntries().filter(function(e){ return e.p === String(p.id); }); }catch(e){ return []; } }
 function cost(p, s){
  var c = rec(p, s); if(!c) return ''; var g = c.price - c.tot, pc = c.price > 0 ? c.tot / c.price * 100 : 0;
  return '<div class="cd me-k"><h4>' + (Number(p.price_maxi) > 0 ? s : L('Ricetta', 'الوصفة')) + '<span>' + L('guadagno ', 'المكسب ') + '<b class="' + (g > 0 ? 'ok' : 'no') + '">' + eur(g) + '</b></span></h4><p class="mu">' + L('ingredienti ', 'المكونات ') + eur(c.tot) + ' · ' + Math.round(pc) + '% ' + L('del prezzo', 'من السعر') + '</p>' + (c.miss.length ? '<p class="mu">⚠️ ' + L('senza prezzo d’acquisto, il costo vero è più alto: ', 'من غير سعر شرا، فالتكلفة الحقيقية أعلى: ') + bd(c.miss.join(', ')) + '</p>' : '') + '</div>';
 }
 function stock(p){ var c = rec(p, 'Normale'); if(!c) return ''; var l = c.lines.filter(function(x){ return x.inv; }); return l.length ? '<h4 class="hh4">📦 ' + L('In magazzino', 'في المخزن') + '</h4><div class="me-w">' + l.map(function(x){ var s = Number(x.inv.stock) || 0, z = s <= 0 ? 'z' : s <= Number(x.inv.min_alert) ? 'l' : ''; return '<button type="button" class="' + z + '" data-os-a="mei" data-v="' + E(x.inv.id) + '"><b>' + bd(x.inv.name) + '</b><small>' + L('serve ', 'بياخد ') + bd(x.l.a + ' ' + x.l.u) + ' · ' + L('c’è ', 'فاضل ') + bd(String(Math.round(s * 100) / 100).replace('.', ',') + ' ' + x.inv.unit) + '</small></button>'; }).join('') + '</div>' : ''; }
 function view(v){
  var p = byId(v.i); if(!p) return [hd('—'), '<p class="mu">' + L('Prodotto non trovato', 'الصنف مش موجود') + '</p>'];
  var d = dr(v.i), o = off(p), ch = dirty(v.i), al = names(p), f = food(p), h = '';
  h += '<div class="me-t"><span class="ph">' + pic(p) + '</span><label>' + L('Nome', 'الاسم') + '<input type="text" data-mf="name" data-nomic value="' + E(d.name) + '"></label></div>';
  h += sw('meo', '⛔', L('Esaurito oggi', 'خلصان النهارده'), o ? L('chi ordina viene avvisato', 'البرنامج بينبّه لو حد طلبه') : L('disponibile', 'متاح'), o, o ? 'w' : '');
  h += '<div class="cd"><h4>💶 ' + L('Prezzo', 'السعر') + '</h4><div class="me-p"><label>' + (f ? 'Normale' : L('Prezzo', 'السعر')) + '<input type="text" inputmode="decimal" data-mf="pn" data-nomic value="' + E(d.pn) + '"></label><label>Maxi<input type="text" inputmode="decimal" data-mf="pm" data-nomic placeholder="—" value="' + E(d.pm) + '"></label></div></div>';
  h += '<div class="cd"><h4>🧂 ' + L('Ingredienti', 'المكونات') + '<span>' + d.ing.length + '</span></h4><div class="me-i">' + d.ing.map(function(x, k){ var z = false; try{ z = bpIngIsOff(x); }catch(e){} return '<button type="button" class="' + (z ? 'z' : '') + '" data-os-a="mex" data-v="' + k + '" aria-label="' + L('Togli ', 'شيل ') + E(x) + '">' + bd(x) + (z ? ' ⛔' : '') + ' <b>✕</b></button>'; }).join('') + '<button type="button" class="a" data-os-a="mea">＋ ' + L('Aggiungi', 'زوّد') + '</button></div></div>';
  if(W.bpAllergeni) h += bpAllergeni.card(p);
  if(mgr() && W.bpV38){ var k = cost(p, 'Normale') + (Number(p.price_maxi) > 0 ? cost(p, 'Maxi') : ''); h += '<h4 class="hh4">⚖️ ' + L('Ricetta e costo', 'الوصفة والتكلفة') + '</h4>' + (k || '<p class="mu">' + L('Senza ricetta: il magazzino non scala quando lo vendi e il guadagno non si vede.', 'من غير وصفة: المخزون مش بيتخصم لما يتباع، والمكسب مش بيظهر.') + '</p>') + '<button type="button" class="li" data-os-a="mer"><i>⚖️</i><span><b>' + (k ? L('Modifica la ricetta', 'عدّل الوصفة') : L('Scrivi la ricetta', 'اكتب الوصفة')) + '</b><small>' + L('quanti grammi di ogni ingrediente', 'كام جرام من كل مكوّن') + '</small></span><u>' + fwd() + '</u></button>' + stock(p); }
  h += '<div class="cd"><h4>🎙️ ' + L('Come lo dici a voce', 'بتقوله إزاي بصوتك') + '</h4><div class="me-i">' + al.map(function(x){ return '<button type="button" data-os-a="med" data-v="' + E(x.k) + '" aria-label="' + L('Togli ', 'شيل ') + E(x.k) + '">«' + bd(x.k) + '» <b>✕</b></button>'; }).join('') + '<button type="button" class="a" data-os-a="men">＋ ' + L('Un altro nome', 'اسم تاني') + '</button></div></div>';
  h += sw('meh', '👁️', L('Visibile nel menu', 'ظاهر في المنيو'), d.active ? L('si può ordinare', 'يتطلب عادي') : L('nascosto a tutti', 'مخفي عن الكل'), d.active) +
   '<button type="button" class="li" data-os-a="mef"><i>🧩</i><span><b>' + L('Categoria, varianti, elimina', 'القسم، الأنواع، المسح') + '</b><small>' + bd(cn(p.category || '')) + '</small></span><u>' + fwd() + '</u></button><button type="button" class="li" data-os-a="mec"><i>📄</i><span><b>' + L('Duplica', 'اعمل نسخة منه') + '</b></span><u>' + fwd() + '</u></button>' +
   '<div class="ac-f">' + (ch ? '<button type="button" class="ac-b" data-os-a="mez">↩ ' + L('Com’era', 'زي ما كان') + '</button>' : '') + '<button type="button" class="go" data-os-a="mes"' + (ch ? '' : ' disabled') + '>✓ ' + (ch ? L('Salva', 'احفظ') : L('Salvato', 'محفوظ')) + '</button></div>';
  return [hd(bd(p.name), bd(cn(p.category || ''))), h];
 }
 function bind(bx, v){ [].forEach.call(bx.querySelectorAll('[data-mf]'), function(i){ i.oninput = function(){ dr(v.i)[i.getAttribute('data-mf')] = i.value; var g = bx.querySelector('.ac-f .go'); if(g && dirty(v.i) === g.disabled) foot(bx, v); }; i.onchange = function(){ var f = i.getAttribute('data-mf'); if(f !== 'name' && i.value.trim() && !isNaN(num(i.value))) dr(v.i)[f] = pv(num(i.value)); bpOrdSheet.draw(); }; }); }
 function foot(bx, v){ var g = bx.querySelector('.ac-f .go'), ch = dirty(v.i); g.disabled = !ch; g.textContent = '✓ ' + (ch ? L('Salva', 'احفظ') : L('Salvato', 'محفوظ')); }
 async function save(v, b){
  var p = byId(v.i), d = dr(v.i), o = base(p), n = d.name.trim(), pn = num(d.pn), pm = d.pm.trim() ? num(d.pm) : null, q = {};
  if(!n) return toast(L('Scrivi il nome', 'اكتب الاسم'), true); if(!d.pn.trim() || isNaN(pn) || pn < 0) return toast(L('Prezzo non valido', 'السعر مش مظبوط'), true); if(pm !== null && (isNaN(pm) || pm < 0)) return toast(L('Prezzo Maxi non valido', 'سعر الماكسي مش مظبوط'), true);
  if(n !== o.name) q.name = n; if(d.pn !== o.pn) q.price_normal = pn; if(d.pm !== o.pm) q.price_maxi = pm; if(JSON.stringify(d.ing) !== JSON.stringify(o.ing)) q.description = formatIngredients(d.ing); if(d.active !== o.active) q.active = d.active; if(!Object.keys(q).length){ delete DR[v.i]; return bpOrdSheet.draw(); }
  b.disabled = true; b.textContent = '…';
  try{ var r = await sb.from('menu').update(q).eq('id', p.id).select('id'); if(r.error) throw r.error; if(!r.data || !r.data.length) throw new Error('0'); delete DR[v.i]; Object.assign(p, q); try{ await loadMenu(); }catch(e){} toast('✅ ' + L('Salvato', 'اتحفظ')); }catch(e){ console.warn('[menu]', e); toast(L('Non salvato: controlla la rete e riprova', 'ما اتحفظش: اتأكد من النت وجرّب تاني'), true); b.disabled = false; b.textContent = '✓ ' + L('Salva', 'احفظ'); return; }
  if(bpOrdSheet.top() === v) bpOrdSheet.draw(); paint();
 }
 function vtap(a, x, b, v){
  var p = byId(v.i); if(!p) return false; var d = dr(v.i);
  if(a === 'meo'){ var to = !off(p); bpOff.set(p.name, to); toast(to ? '⛔ ' + p.name + L(' esaurito', ' خلصان') : '✅ ' + p.name + L(' disponibile', ' متاح')); }
  else if(a === 'mex') d.ing.splice(Number(x), 1); else if(a === 'mea') return void add(v); else if(a === 'meh') d.active = !d.active;
  else if(a === 'mez') delete DR[v.i]; else if(a === 'mes') return void save(v, b);
  else if(a === 'meg'){ bpAllergeni.open(); return; }
  else if(a === 'mei'){ if(W.bpMagaz) bpMagaz.item(x); return; }
  else if(a === 'med'){ if(!confirm(L('Togliere il nome «' + x + '»?', 'تشيل اسم «' + x + '»؟'))) return; gemAliasDel(x); }
  else if(a === 'men'){ var t = prompt(L('Come chiami «' + p.name + '» a voce?', 'بتقول «' + p.name + '» إزاي بصوتك؟')); if(!t) return; var bad = bpNomiAdd(t, p.id); if(bad) return toast(bad, true); toast('✅ ' + L('Salvato', 'اتحفظ')); }
  else if(a === 'mer' || a === 'mef' || a === 'mec'){
   if(dirty(v.i) && !confirm(L('Hai modifiche non salvate. Continuare senza salvarle?', 'فيه تعديل ما اتحفظش. تكمّل من غيره؟'))) return; delete DR[v.i]; bpOrdSheet.close();
   if(a === 'mer') bpV38.edit(p.id); else { openProductModal(p); if(a === 'mec'){ id('prodId').value = ''; id('prodName').value = p.name + L(' (copia)', ' (copia)'); id('prodModalTitle').textContent = '📄 ' + L('Duplica prodotto', 'نسخة من الصنف'); id('deleteProductBtn').classList.add('hidden'); bpVarReset(false); } } return;
  } else return false;
  bpOrdSheet.draw(); paint();
 }
 /* المكونات أبجدي، والبحث بيفضل مفتوح عشان تزوّد أكتر من واحد */
 function add(v){
  var q = '', k = []; try{ k = ingUnique(getAllKnownIngredients()).sort(function(a, b){ return a.localeCompare(b, 'it'); }); }catch(e){}
  function has(n){ return dr(v.i).ing.some(function(x){ return low(x) === low(n); }); }
  function grid(){ var l = k.filter(function(x){ return !q || low(x).indexOf(low(q)) >= 0; }), ex = q.trim() && !k.some(function(x){ return low(x) === low(q); }); return l.slice(0, 200).map(function(x){ var on = has(x), h = ''; try{ h = bpPic(x); }catch(e){} return '<button type="button" class="' + (on ? 'on' : '') + '" data-os-a="mey" data-v="' + E(x) + '">' + (h ? '<span class="bpp-b">' + h + '</span>' : '') + '<b>' + bd(x) + '</b>' + (on ? ' ✓' : '') + '</button>'; }).join('') + (ex ? '<button type="button" class="nw" data-os-a="mey" data-v="' + E(q.trim()) + '">＋ ' + L('Nuovo: ', 'جديد: ') + bd(q.trim()) + '</button>' : ''); }
  bpOrdSheet.push({v: 'x', html: function(){ return [hd(L('Aggiungi ingredienti', 'زوّد مكونات'), bd(byId(v.i).name)), '<input class="me-q" type="search" data-mq placeholder="' + L('Cerca…', 'دوّر…') + '"><div class="me-g"></div><button type="button" class="go" data-os-a="back">✓ ' + L('Fatto', 'تمام') + '</button>']; },
   after: function(bx){ var i = bx.querySelector('[data-mq]'), g = bx.querySelector('.me-g'); if(!i || !g) return; i.oninput = function(){ q = i.value; g.innerHTML = grid(); }; g.innerHTML = grid(); },
   tap: function(a, x, b){ if(a !== 'mey') return false; var d = dr(v.i), n = d.ing.map(low).indexOf(low(x)); if(n >= 0) d.ing.splice(n, 1); else d.ing.push(x); if(!k.some(function(z){ return low(z) === low(x); })) k.push(x); b.closest('.me-g').innerHTML = grid(); }});
 }
 function open(i){ if(byId(i)) bpOrdSheet.push({v: 'x', i: String(i), html: view, tap: vtap, after: bind}); }
 /* ---------- ⋯ ---------- */
 function more(){
  var T = [['off', '⛔', L('Esauriti', 'الخلصان'), function(){ bpOff.open(); }], ['ord', '↕️', L('Ordine e nascosti', 'الترتيب والإخفاء'), function(){ bp36.openOrder(); }], ['cat', '📁', L('Categorie', 'الأقسام'), function(){ openCategoryModal(); }], ['ext', '➕', L('Aggiunte e prezzi', 'الإضافات وأسعارها'), function(){ bpXOpen(); }], ['alg', '⚠️', L('Allergeni', 'الحساسية'), function(){ bpAllergeni.open(); }], ['rec', '⚖️', L('Ricette', 'الوصفات'), function(){ bpV38.open(); }], ['voc', '🎙️', L('Nomi a voce', 'الأسماء الصوتية'), function(){ bpNomiOpen(); }], ['vfn', '🎛️', L('Funzioni vocali', 'وظائف الصوت'), function(){ bpVoiceSettingsOpen(); }], ['sty', '🎨', L('Colori e nomi', 'الألوان والأسماء'), function(){ bpOpenStyle(); }], ['uni', '🔤', L('Unisci ingredienti', 'وحّد المكونات'), function(){ bpUnifyIngs(); }]];
  bpOrdSheet.push({v: 'x', html: function(){ return [hd(L('Strumenti del menu', 'أدوات المنيو')), '<div class="tg">' + T.map(function(x){ return '<button type="button" class="ti" data-os-a="mm" data-v="' + x[0] + '"><i>' + x[1] + '</i><b>' + x[2] + '</b></button>'; }).join('') + '</div><button type="button" class="li" data-os-a="mm" data-v="rel"><i>🔄</i><span><b>' + L('Ricarica il menu', 'حمّل المنيو من جديد') + '</b></span></button><button type="button" class="li" data-os-a="mm" data-v="old"><i>☑️</i><span><b>' + L('Modifica tanti insieme', 'عدّل كذا صنف مع بعض') + '</b><small>' + L('la vista di prima: prezzi, nascondi, sposta', 'الشكل القديم: أسعار، إخفاء، نقل') + '</small></span></button>']; },
   tap: function(a, x){ if(a !== 'mm') return false; bpOrdSheet.close(); if(x === 'old'){ S.old = true; try{ renderAdminMenu(); }catch(e){} paint(); } else if(x === 'rel') Promise.resolve(loadMenu()).then(function(){ paint(); toast('✅ ' + L('Aggiornato', 'اتحدّث')); }); else { var t = T.filter(function(z){ return z[0] === x; })[0]; if(t) t[3](); } }});
 }
 function tap(e){ var b = e.target.closest('[data-me]'); if(!b) return; var a = b.getAttribute('data-me'); buzz(); if(a === 'new') openProductModal(null); else if(a === 'more') more(); else if(a === 'old'){ S.old = false; paint(); scrollTo(0, 0); } else if(a.indexOf('c:') === 0){ a = a.slice(2); S.c = S.c === a ? '' : a; paint(); } else if(a.indexOf('p:') === 0) open(a.slice(2)); }
 W.__bpBack && W.__bpBack.push(function(){ if(!shown() || !S.old || id('bpOs')) return false; S.old = false; paint(); return true; });
 (W.bpLoadMenuAfter = W.bpLoadMenuAfter || []).push(function(){ setTimeout(paint, 0); });
 if(typeof bpAddTabLayer === 'function') bpAddTabLayer(14, function(n, next){ var r = next(n); if(n === 'menu') paint(); return r; });
 W.bpMenu2 = {st: function(){ return S; }, open: open, paint: paint};
 new MutationObserver(function(l){ if(shown() && l.some(function(m){ return [].some.call(m.removedNodes, function(n){ return n.id === 'bpOs'; }); })) paint(); }).observe(D.body, {childList: true}); /* قفل الملف = القايمة تتحدّث فورًا */
 setInterval(function(){ if(!D.hidden && shown() && !id('bpOs')) paint(); }, 5000); paint();
})();
