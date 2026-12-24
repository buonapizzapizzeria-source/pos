/* ===== b38.490 · العروض والأتمتة: من غير كتابة =====
   اللوحتين القدام (059.25 · 059.22) هم اللي بيرسموا ويحفظوا. هنا فوقهم:
   العروض: الأصناف والهدايا والأقسام بتتختار بدوسة (بدل الكتابة بفاصلة)، ونوع العرض الجديد مربعات. الأتمتة: كل قسم بيتفتح لوحده وعليه حالته.
   أي اختيار بيتكتب في نفس الخانة القديمة وبيطلق change بتاعها. الرجوع على الجهاز: localStorage.bp_of_ui='0' */
(function(){
 'use strict';
 var W = window, D = document; if(W.bpOfferte) return;
 try{ if(localStorage.getItem('bp_of_ui') === '0') return; }catch(e){}
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function K(s){ return String(s || '').trim().toLowerCase().replace(/\s+/g, ' '); }
 function menu(){ try{ return (allMenu || []).filter(function(m){ return m.active !== false; }); }catch(e){ return []; } }
 function vals(i){ return String(i.value || '').split(',').map(function(x){ return x.trim(); }).filter(Boolean); }
 function put(i, a){ i.value = a.join(', '); i.dispatchEvent(new Event('change')); if(i.onchange && i.isConnected && i.value !== a.join(', ')) i.onchange(); }
 function pic(n){ try{ return W.bpPicM ? bpPicM(n) : ''; }catch(e){ return ''; } }

 /* اختيار الأصناف */
 function picker(f, title){
  var st = {q: '', a: null}, inp = function(){ return D.querySelector('.bp-promo [data-f="' + f + '"]'); }, i0 = inp(); if(!i0 || !W.bpOrdSheet) return; st.a = vals(i0);
  var has = function(n){ return st.a.some(function(x){ return K(x) === K(n); }); };
  var rows = function(){ var q = K(st.q), l = menu().filter(function(m){ return !q || K(m.name).indexOf(q) >= 0 || K(m.category).indexOf(q) >= 0; }), g = {}; l.forEach(function(m){ (g[m.category] = g[m.category] || []).push(m); });
   return Object.keys(g).sort().map(function(c){ return '<h4 class="hh4"><bdi>' + E(c) + '</bdi></h4><div class="of-g">' + g[c].sort(function(a, b){ return a.name.localeCompare(b.name); }).map(function(m){ var on = has(m.name); return '<button type="button" class="of-i' + (on ? ' on' : '') + '" data-os-a="of-t" data-v="' + E(m.name) + '" aria-pressed="' + on + '">' + (pic(m.name) ? '<span class="bpp-b">' + pic(m.name) + '</span>' : '') + '<b><bdi>' + E(m.name) + '</bdi></b><i>' + (on ? '✓' : '＋') + '</i></button>'; }).join('') + '</div>'; }).join('') || '<p class="mu">' + L('Nessun prodotto', 'مفيش صنف بالاسم ده') + '</p>'; };
  var foot = function(){ return '✔ ' + L('Fatto', 'تم') + (st.a.length ? ' · ' + st.a.length : ''); };
  bpOrdSheet.push({v: 'x', html: function(){ return ['<div class="ti0"><b>' + title + '</b><small>' + L('tocca per aggiungere o togliere', 'دوس عشان تضيف أو تشيل') + '</small></div>', '<input type="search" class="of-q" value="' + E(st.q) + '" placeholder="' + L('Cerca nel menu', 'دوّر في المنيو') + '" autocomplete="off"><div class="of-l">' + rows() + '</div><button type="button" class="go of-ok" data-os-a="of-ok">' + foot() + '</button>']; },
   after: function(b){ var q = b.querySelector('.of-q'); if(q && !q.__o){ q.__o = 1; q.addEventListener('input', function(){ st.q = q.value; b.querySelector('.of-l').innerHTML = rows(); }); } },
   tap: function(a, x, b){ if(a === 'of-t'){ if(has(x)) st.a = st.a.filter(function(y){ return K(y) !== K(x); }); else st.a.push(x); var on = has(x); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.querySelector('i').textContent = on ? '✓' : '＋'; b.closest('.bd').querySelector('.of-ok').textContent = foot(); } else if(a === 'of-ok'){ bpOrdSheet.close(); var i = inp(); if(i) put(i, st.a); } else return false; }});
 }
 var LB = {names: ['Prodotti in offerta', 'الأصناف اللي عليها العرض', 'Scegli i prodotti', 'اختار الأصناف'], gifts: ['Cosa regali', 'الهدية إيه', 'Scegli i regali', 'اختار الهدايا']};
 function block(i){
  var f = i.getAttribute('data-f'), row = i.closest('.au-row'), a = vals(i), m = menu(), h = D.createElement('div'); if(!row || !m.length) return; h.className = 'of-b'; h.setAttribute('data-noar', '1'); h.dir = L('ltr', 'rtl');
  if(f === 'cats'){
   var cs = []; m.forEach(function(x){ var c = String(x.category || '').trim(); if(c && cs.indexOf(c) < 0) cs.push(c); });
   var on = function(c){ return a.some(function(x){ return K(c).indexOf(K(x)) >= 0; }); };
   h.innerHTML = '<h5>' + L('Oppure intere categorie', 'أو أقسام كاملة') + '</h5><div class="of-c">' + cs.sort().map(function(c){ return '<button type="button" data-of="c" data-v="' + E(c) + '" class="' + (on(c) ? 'on' : '') + '" aria-pressed="' + on(c) + '"><bdi>' + E(c) + '</bdi></button>'; }).join('') + '</div>' + (!a.length && !vals(D.querySelector('.bp-promo [data-f=names]') || {}).length ? '<p>⚠️ ' + L('Niente scelto: vale per tutto il menu', 'ما اخترتش حاجة: العرض هيبقى على المنيو كله') + '</p>' : '');
  } else {
   h.innerHTML = '<h5>' + L(LB[f][0], LB[f][1]) + '</h5><div class="of-c">' + a.map(function(n){ var ok = m.some(function(x){ return K(x.name) === K(n); }); return '<button type="button" class="on' + (ok ? '' : ' bad') + '" data-of="x" data-v="' + E(n) + '"><bdi>' + E(n) + '</bdi> ✕</button>'; }).join('') + '<button type="button" class="ad" data-of="add">＋ ' + L(LB[f][2], LB[f][3]) + '</button></div>' + (a.some(function(n){ return !m.some(function(x){ return K(x.name) === K(n); }); }) ? '<p>⚠️ ' + L('Quello in rosso non è nel menu', 'اللي بالأحمر مش موجود في المنيو') + '</p>' : '');
  }
  h.addEventListener('click', function(e){ var b = e.target.closest('[data-of]'); if(!b) return; var k = b.getAttribute('data-of'), v = b.getAttribute('data-v'); if(k === 'add') picker(f, L(LB[f][2], LB[f][3])); else if(k === 'x') put(i, a.filter(function(x){ return x !== v; })); else put(i, on(v) ? a.filter(function(x){ return K(v).indexOf(K(x)) < 0; }) : a.concat(v)); });
  row.hidden = true; var n = row.nextElementSibling; if(n && n.classList.contains('au-note')) n.hidden = true; row.parentNode.insertBefore(h, row);
 }
 var TY = [['sconto', '🏷️', 'Sconto', 'خصم', '% o € in meno', '٪ أو يورو أقل'], ['xy', '🎟️', '2x1 · 3x2', 'اتنين بواحدة', 'il meno caro gratis', 'الأرخص ببلاش'], ['prezzo', '💶', 'Prezzo speciale', 'سعر خاص', 'es. margherita 5 €', 'مثلًا مارجريتا 5 €'], ['regalo_soglia', '🎁', 'Regalo', 'هدية', 'sopra un importo', 'لما الأوردر يعدّي مبلغ'], ['fedelta', '🍕', 'Fedeltà', 'بطاقة ولاء', 'fette e premi', 'شرايح وهدايا']];
 function tiles(b){
  var s = b.querySelector('[data-pnt]'), g = b.querySelector('[data-pn]'); if(!s || !g) return; var h = D.createElement('div'); h.className = 'of-n'; h.setAttribute('data-noar', '1'); h.dir = L('ltr', 'rtl');
  h.innerHTML = '<h5>➕ ' + L('Nuova offerta', 'عرض جديد') + '</h5><div>' + TY.map(function(t){ return '<button type="button" data-v="' + t[0] + '"><i>' + t[1] + '</i><b>' + L(t[2], t[3]) + '</b><small>' + L(t[4], t[5]) + '</small></button>'; }).join('') + '</div>';
  h.addEventListener('click', function(e){ var x = e.target.closest('[data-v]'); if(!x) return; s.value = x.getAttribute('data-v'); g.click(); setTimeout(function(){ var d = D.querySelector('.bp-promo .pm-edit'); if(d) d.scrollIntoView({block: 'start', behavior: 'smooth'}); }, 60); });
  var r = s.closest('.au-row'); r.hidden = true; r.parentNode.insertBefore(h, r);
 }
 /* الأتمتة: أقسام بتتفتح */
 var OPEN = {'au-s1': 1};
 function fold(b){
  [].forEach.call(b.querySelectorAll('.au-sec'), function(s){
   var h = s.querySelector(':scope>.au-sh'); if(!h || h.__f) return; h.__f = 1; var k = (/au-s\d+/.exec(s.className) || [s.id || 'x'])[0], m = {'au-s2': '#auWa', 'au-s3': '#auRv', 'au-s4': '#auOn'}[k], sw = m && s.querySelector(m);
   var set = function(){ s.classList.toggle('of-cl', !OPEN[k]); h.setAttribute('aria-expanded', !!OPEN[k]); }; h.setAttribute('role', 'button'); h.tabIndex = 0;
   var t = D.createElement('em'); t.setAttribute('data-noar', '1'); if(sw){ t.className = sw.checked ? 'on' : ''; t.textContent = sw.checked ? L('Acceso', 'شغّال') : L('Spento', 'مقفول'); } h.appendChild(t); var c = D.createElement('u'); c.textContent = '▾'; h.appendChild(c);
   h.addEventListener('click', function(){ OPEN[k] = !OPEN[k]; set(); }); set();
  });
 }
 function run(){
  var b = D.querySelector('.au-ov .au-box'); if(!b || b.id === 'x') return; try{
   if(b.classList.contains('bp-promo')){ if(!b.__of){ b.__of = 1; tiles(b); [].forEach.call(b.querySelectorAll('[data-f=names],[data-f=cats],[data-f=gifts]'), block); } }
   else if(b.querySelector('.au-s1')) fold(b);
  }catch(e){ console.warn('[offerte]', e); }
 }
 var tm = 0; function soon(){ if(!tm) tm = requestAnimationFrame(function(){ tm = 0; run(); }); }
 new MutationObserver(function(l){ l.forEach(function(m){ m.addedNodes.forEach(function(n){ if(n.classList && n.classList.contains('au-ov')){ soon(); new MutationObserver(soon).observe(n, {childList: true, subtree: true}); } }); }); }).observe(D.body, {childList: true});
 W.bpOfferte = {run: run};
})();
