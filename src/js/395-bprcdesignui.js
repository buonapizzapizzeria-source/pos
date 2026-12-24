/* ===== b38.432 · شاشة «مصمّم الوصل» (Disegna la ricevuta) =====
   معاينة حقيقية (نفس بايتات الطابعة) · لمسة على أي جزء تفتح تحكماته · المحرك في 394. المسودة تتحفظ لوحدها على الجهاز. */
(function(){
 'use strict';
 var E = window.bpRcDesign, DP = window.bpDirectPrint; if(!E || !DP || window.bpRcStudio) return;
 var TC = window.TemplateConfig, DK = 'bp_rc_draft_v1', D = null, kind = 'r', smp = 'cons', tab = 'mod', sel = '', H = [], hi = -1, root = null, last = null, busy = 0, dirty = false, pv = 'font', fw = {tit: 1}, fg = 'pen', et = 'f', brush = null, stp = 0;
 function L(it, ar){ return window.bpL ? bpL(it, ar) : it; }
 function isAr(){ return L('i', 'a') === 'a'; }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function $(s){ return root && root.querySelector(s); }
 function P(k){ var x = D[kind].x[k]; if(x) return {text: {it: 'Testo libero', ar: 'كلام حر', ic: '✏️', txt: 1, x: 1}, line: {it: 'Linea', ar: 'خط فاصل', ic: '➖', x: 1, only: 'ls'}, cut: {it: 'Taglia la carta', ar: 'قصّ الورق هنا', ic: '✂️', x: 1, only: 's'}, space: {it: 'Spazio vuoto', ar: 'مسافة فاضية', ic: '↕️', x: 1, only: 'z'}, qr: {it: 'QR personalizzato', ar: 'QR خاص بيك', ic: '🔳', x: 1, only: 'zsa'}}[x.ty]; return E.PARTS[k]; }
 function nm(k){ var p = P(k); return p ? L(p.it, p.ar) : ''; }
 function say(t, bad){ var b = $('.rcz-toast'); if(!b) return; b.textContent = t; b.className = 'rcz-toast on' + (bad ? ' bad' : ''); clearTimeout(say.t); say.t = setTimeout(function(){ if(b) b.className = 'rcz-toast'; }, bad ? 4500 : 2200); }

 /* ---------- أوردرات للتجربة ---------- */
 function items(big){
  var I = function(q, n, p, s){ return {product_name: n, quantity: q, size: s || 'normale', unit_price: p, line_total: q * p}; }, m = [];
  try{ m = (typeof allMenu !== 'undefined' && allMenu || []).filter(function(x){ return /pizz/i.test(x.category || ''); }).map(function(x){ return x.name; }); }catch(e){}
  var a = m[0] || 'Margherita', b = m[1] || 'Diavola', c = m[2] || 'Quattro Stagioni';
  var r = [I(2, a + ' (+ Bufala, Senza Basilico)', 7.5), I(1, b + ' (Senza Cipolla, ben cotta)', 7), I(1, 'Panino Kebab (Senza Piccante, + Patatine)', 6), I(2, 'Coca-Cola', 2.5)];
  if(big) r = r.concat([I(1, c + ' (+ Funghi, + Olive)', 9.5), I(3, a, 6), I(1, b + ' (+ Gorgonzola)', 8.5, 'maxi'), I(2, c, 8.5), I(1, 'Patatine fritte', 3.5), I(1, 'Tiramisù', 4), I(1, b + ' (Senza glutine)', 9)]);
  return r;
 }
 function sample(){
  var o = {id: 1042, order_type: 'Consegna', customer_name: 'Mario Rossi', address: 'Via Garibaldi 12, 2° piano', phone: '333 123 4567', payment_method: 'Contanti', notes: '[⏰ 20:30] [💶 50] Citofono rotto, chiamare', created_at: new Date().toISOString(), status: 'Nuovo'}, it = items(smp === 'big');
  if(smp === 'asp'){ o.order_type = 'Asporto'; o.address = ''; o.customer_name = 'Giulia'; o.notes = '[⏰ 19:45]'; }
  if(smp === 'all'){ o.source = 'online'; o.notes = '[⏰ 20:30] [💶 100] Allergia: arachidi. Citofono rotto, chiamare'; var pz = []; try{ pz = (allMenu || []).filter(function(x){ return /pizz/i.test(x.category || '') && !/kebab|focacc/i.test(x.name); }).map(function(x){ return x.name; }); }catch(e){} var a = pz[0] || 'Margherita', b = pz[1] || 'Diavola', I = function(q, n, p, z){ return {product_name: n, quantity: q, size: z || 'normale', unit_price: p, line_total: q * p}; };
   it = [I(2, a + ' (+ Rucola fuori cottura, Senza Mozzarella, + Ben cotta)', 7.5), I(1, b + ' (Senza Cipolla, + Funghi)', 8.5, 'maxi'), I(1, 'Pizza metà metà: ½ ' + a + ' / ½ ' + b + ' [senza Cipolla]', 8), I(1, 'Trevisana (+ Senza glutine)', 9), I(1, 'Pizza Kebab (Senza Piccante, + Ben cotta)', 7.5, 'maxi'), I(1, 'Panino Kebab (Senza Cipolla, + Patatine, + Poca salsa bianca)', 6), I(2, 'Coca-Cola', 2.5), I(1, 'Tiramisù', 4)]; }
  if(smp === 'tav'){ o.order_type = 'Tavolo'; o.address = o.phone = ''; o.customer_name = 'Tavolo 5'; o.notes = ''; }
  if(smp === 'ar'){ o.customer_name = 'أحمد محمد'; o.notes = '[⏰ 20:30] الدور التاني من فضلك'; }
  if(smp === 'real'){ try{ var all = (typeof orders !== 'undefined' && orders || []).filter(function(x){ return itemsByOrder.get(x.id) && itemsByOrder.get(x.id).length; }); if(all.length) return {o: all[0], it: itemsByOrder.get(all[0].id)}; }catch(e){} say(L('Nessun ordine vero caricato: uso un esempio', 'مفيش أوردر حقيقي محمّل: بستخدم مثال')); smp = 'cons'; }
  o.total = it.reduce(function(n, x){ return n + x.line_total; }, 0) + (smp === 'asp' || smp === 'tav' ? 0 : 1.5); if(smp !== 'asp' && smp !== 'tav') it = it.concat([{product_name: 'Consegna a domicilio', quantity: 1, size: 'servizio', unit_price: 1.5, line_total: 1.5}]);
  return {o: o, it: it};
 }

 /* ---------- المعاينة ---------- */
 /* «Con tutto»: anche priorità, copia e promo, solo dentro l'anteprima */
 var real = 0; function soft(){ return !real; }
 function view(S){
  if(smp !== 'all') return E.preview(D, kind, S.o, S.it, soft()); var c = window.bpCc, h = window.bpShop, p = c && c.isPrio, q = h && h.isCopy, n = window.bpPromoNames; try{ if(c) c.isPrio = function(){ return true; }; if(h) h.isCopy = function(){ return true; }; if(n) window.bpPromoNames = function(){ return ['2x1 Margherita']; }; return E.preview(D, kind, S.o, S.it, soft()); } finally { if(c) c.isPrio = p; if(h) h.isCopy = q; if(n) window.bpPromoNames = n; }
 }
 function paper(){
  if(!root) return; var S = sample(), R; stp = Date.now(); try{ R = view(S); }catch(e){ console.warn('[rc-design]', e); say(L('Questa combinazione non si può stampare', 'التركيبة دي ما تنفعش تتطبع'), 1); return; }
  var c = $('#rdPap'), x; if(!R){ c.width = 576; c.height = 160; x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 576, 160); x.fillStyle = '#777'; x.font = '26px sans-serif'; x.textAlign = 'center'; x.fillText(L('Niente per la cucina in questo ordine', 'مفيش حاجة للمطبخ في الأوردر ده'), 288, 88); last = null; hits(); return; }
  c.width = R.w; c.height = R.h; x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, R.w, R.h); x.drawImage(R.src, 0, 0, R.w, R.h, 0, 0, R.w, R.h); last = R; R.cuts.slice(0, -1).forEach(function(y){ x.fillStyle = '#e7dfd0'; x.fillRect(0, y - 8, R.w, 26); x.fillStyle = '#6d5a3a'; x.font = '22px sans-serif'; x.textAlign = 'center'; x.fillText('✂ - - - - - - - - - - - - - - - - - - - - ✂', R.w / 2, y + 12); });
  c.style.width = R.w < 500 ? '66%' : '100%'; hits();
  var cm = Math.round(R.h / 8 / 10), w = $('.rcz-info'), lim = DP.limit(), bad = real && R.wantImg && lim && R.lvl > 0, t = '📏 \u2066' + cm + ' cm\u2069';
  if(R.wantImg) t += bad ? ' · ⚠️ ' + (R.lvl > 6 ? L('RawBT: tutto col font della stampante', 'RawBT: كله بخط الطابعة') : R.lvl > 2 ? L('RawBT: disegnati solo i dettagli', 'RawBT: هنا المرسوم التفاصيل بس') : L('RawBT: nomi col font della stampante', 'RawBT: أسماء الأصناف بخط الطابعة')) : ' · ✅ ' + L('font disegnati', 'خطوط مرسومة') + (lim ? ' ' + Math.round(R.bytes / 1024) + '/15 KB' : '');
  if(R.wantImg && lim && !real) t = '📏 \u2066' + cm + ' cm\u2069 · ' + L('Tocca: come esce con RawBT', 'دوس: هيطلع إزاي من RawBT'); w.classList.toggle('tap', !!(R.wantImg && lim));
  w.textContent = t; w.classList.toggle('bad', !!bad);
 }
 function hits(){
  var h = $('#rdHit'), c = $('#rdPap'), s = ''; if(!last){ h.innerHTML = ''; return; } var Y = last.ys, T = last.h;
  Y.forEach(function(m, i){ if(!m.k) return; var y2 = T, j; for(j = i + 1; j < Y.length; j++) if(!Y[j].half || Y[j].y !== m.y){ y2 = Y[j].y; break; } var joined = Y[i + 1] && Y[i + 1].half && !m.half; if(m.half){ for(j = i + 1; j < Y.length; j++){ y2 = Y[j].y; break; } } if(y2 - m.y < 2) return;
   s += '<i data-a="pick" data-k="' + m.k + '" class="' + (m.k === sel ? 'on' : '') + '" style="top:' + (m.y / T * 100) + '%;height:' + ((y2 - m.y) / T * 100) + '%;' + (m.half ? 'left:50%' : joined ? 'right:50%' : '') + '"></i>'; });
  h.innerHTML = s; h.style.width = c.style.width || '100%'; float();
 }
 /* una sola anteprima per fotogramma: durante il trascinamento segue il dito senza accumulare lavoro */
 function redraw(){ if(redraw.w) return; redraw.w = 1; var d = Math.max(0, 40 - (Date.now() - stp)); setTimeout(function(){ requestAnimationFrame(function(){ redraw.w = 0; paper(); }); }, d); }
 function buzz(n){ try{ navigator.vibrate && navigator.vibrate(n || 8); }catch(e){} }
 function kids(k){ return E.SUBS[kind].indexOf(k) >= 0; }
 function full(p){ return p && p.only == null && !p.noFont; }
 /* barra rapida sopra la parte scelta: le cose di ogni giorno senza cercare */
 function float(){
  var b = $('.rcz-fl'); if(!b) return; var i = root.querySelector('#rdHit i.on'), p = sel && P(sel); if(!i || !p || p.group){ b.hidden = true; return; }
  var s = E.sty(D, kind, sel), lk = p.lock || p.x, B = function(a, t, on, l){ return '<button type="button" data-a="' + a + '" aria-label="' + l + '" class="' + (on ? 'on' : '') + '">' + t + '</button>'; }, h = '';
  if(full(p) || p.only && p.only.indexOf('z') >= 0) h += B('q-', '<small>A</small>−', 0, L('Più piccolo', 'أصغر')) + B('q+', '<big>A</big>+', 0, L('Più grande', 'أكبر'));
  if(full(p)) h += B('qb', '<b>B</b>', s.w == null || s.w >= 3, 'Bold') + B('qn', '<span class="rcz-inv">A</span>', s.n === 1, L('Bianco su nero', 'أبيض على أسود'));
  if((full(p) || p.only && p.only.indexOf('a') >= 0) && sel !== 'cassa') h += B('qa', {l: '⇤', c: '↔', r: '⇥'}[s.a] || '⇤', 0, L('Posizione', 'المكان'));
  if(full(p)) h += B('cps', '🖌️', brush, L('Copia lo stile su un’altra parte', 'انسخ الشكل لجزء تاني'));
  if(!lk) h += B('hide', '🚫', 0, L('Nascondi', 'اخفي')); if(p.x) h += B('del', '🗑️', 0, L('Elimina', 'امسح'));
  if(b.__h !== h){ b.__h = h; b.innerHTML = h; } b.hidden = false;
 }
 function commit(soft){
  D = E.norm(D); dirty = true; if(!soft){ H = H.slice(0, hi + 1); H.push(JSON.stringify(D)); if(H.length > 60) H.shift(); hi = H.length - 1; }
  try{ localStorage.setItem(DK, JSON.stringify(D)); }catch(e){}
  bar(); redraw(); E.loadFor(D).then(function(){ redraw(); });
 }
 function setS(k, o, soft){ var s = D[kind].st[k] = Object.assign({}, D[kind].st[k]); Object.keys(o).forEach(function(q){ if(o[q] === null) delete s[q]; else s[q] = o[q]; }); commit(soft); }
 function scrollSel(){ var i = root.querySelector('#rdHit i.on'), b = $('.rcz-stage'); if(i && b){ var r = i.getBoundingClientRect(), q = b.getBoundingClientRect(); if(r.top < q.top + 30 || r.bottom > q.bottom - 96) b.scrollBy({top: r.top - q.top - q.height * .3, behavior: 'smooth'}); } }

 /* ---------- لوحات ---------- */
 function seg(key, cur, list, cls){ return '<div class="rcz-seg ' + (cls || '') + '">' + list.map(function(x){ return '<button type="button" data-a="set" data-p="' + key + '" data-v="' + x[0] + '" class="' + (String(cur) === String(x[0]) ? 'on' : '') + '"' + (x[2] ? ' disabled' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>'; }
 /* il campione del font usa la parola della parte scelta: orario → 20:30, senza → SENZA… */
 function demo(act){ var k = act === 'gfont' ? (fw.ora ? 'ora' : fw.sen ? 'senza' : fw.soldi ? 'totale' : fw.tit ? 'sezione' : fw.cli ? 'nome' : '') : sel; return {ora: 'ORE 20:30', testa: '20:30', forno: '20:15', rider: 'RIDER', senza: 'SENZA', extra: '+ Bufala', totale: '€ 24,50', cassa: '€ 24,50', prezzo: '€ 7,50', sezione: 'PIZZE 3', nome: 'Giulia', indirizzo: 'Via Roma 5', telefono: '345 123', numero: 'N. 005', shop: 'Pizzeria', note: 'Note'}[k] || 'Margherita'; }
 function gseg(key, cur, list){ return seg(key, cur, list).replace(/data-a="set"/g, 'data-a="gset"'); }
 function row(t, h){ return '<div class="rcz-row"><label>' + t + '</label>' + h + '</div>'; }
 function sld(p, v, a, b, st, u){ return '<div class="rcz-sld"><button type="button" data-a="stp" data-p="' + p + '" data-d="-' + st + '">−</button><input type="range" data-p="' + p + '" min="' + a + '" max="' + b + '" step="' + st + '" value="' + v + '"><button type="button" data-a="stp" data-p="' + p + '" data-d="' + st + '">+</button><output>' + v + (u || '') + '</output></div>'; }
 function fontCards(cur, act){
  var G = [['std', L('Stampante', 'الطابعة')], ['pen', L('✍️ Penna', '✍️ قلم')], ['tit', L('Titoli', 'عناوين')], ['ele', L('Eleganti', 'شيك')], ['mac', L('Macchina', 'آلة كاتبة')]];
  return '<div class="rcz-chips">' + G.map(function(g){ var n = E.FONTS.filter(function(f){ return f.g === g[0]; }).length; return '<button type="button" data-a="fg" data-v="' + g[0] + '" class="' + (fg === g[0] ? 'on' : '') + '">' + g[1] + (n > 1 ? ' <small>' + n + '</small>' : '') + '</button>'; }).join('') + '</div><div class="rcz-fonts">' +
   E.FONTS.filter(function(f){ return f.g === fg; }).map(function(f){ return '<button type="button" data-a="' + act + '" data-v="' + f.id + '" class="' + (cur === f.id ? 'on' : '') + '" data-fx="' + f.id + '"><b>' + demo(act) + '</b><small>' + esc(f.id === 'std' ? L('Veloce, sempre nitido', 'سريع وواضح دايماً') : f.n) + '</small></button>'; }).join('') + '</div>';
 }
 function paintFonts(){ if(!root) return; root.querySelectorAll('[data-fx]').forEach(function(b){ var id = b.getAttribute('data-fx'); if(id === 'std') return; E.load(id).then(function(){ var f = E.fam(id); if(f) b.firstChild.style.fontFamily = "'" + f + "'"; }); }); }
 function edit(){
  var k = sel, p = P(k); if(!p) return list(); var s = E.sty(D, kind, k), X = D[kind].x[k], o = D[kind].o, i = o.indexOf(k), h = '', only = p.only, can = function(c){ return only == null || only.indexOf(c) >= 0; }, adv = full(p);
  h += '<div class="rcz-eh"><button type="button" class="rcz-b" data-a="back" aria-label="' + L('Indietro', 'رجوع') + '">‹</button><span>' + p.ic + '</span><b>' + esc(nm(k)) + '</b>' +
   (i >= 0 ? '<button type="button" class="rcz-b" data-a="mv" data-v="-1"' + (i ? '' : ' disabled') + '>↑</button><button type="button" class="rcz-b" data-a="mv" data-v="1"' + (i < o.length - 1 ? '' : ' disabled') + '>↓</button>' : '') +
   (p.x ? '<button type="button" class="rcz-b" data-a="del">🗑️</button>' : p.lock ? '<span class="rcz-lock" title="">🔒</span>' : '<button type="button" class="rcz-b ' + (s.on ? 'on' : '') + '" data-a="eye" data-k="' + k + '">' + (s.on ? '👁️' : '🚫') + '</button>') + '</div>';
  if(!s.on) return h + '<button type="button" class="rcz-go" data-a="eye" data-k="' + k + '">👁️ ' + L('Mostra sulla ricevuta', 'اظهره في الوصل') + '</button>';
  if(p.group) return h + '<p class="rcz-n">' + L('Tocca una parte dei prodotti per cambiarla:', 'دوس على أي حاجة جوه الأصناف عشان تغيّرها:') + '</p>' + subs();
  if(last && !last.ys.some(function(y){ return y.k === k; })) h += '<p class="rcz-n warn">👀 ' + (s.q ? L('In questo esempio non esce: cambia esempio in alto.', 'مش طالع في المثال ده: غيّر المثال من فوق.') : L('In questo esempio non c’è. ', 'مش موجود في المثال ده. ')) + (smp !== 'all' ? '<button type="button" class="rcz-x" data-a="all">' + L('Mostra «Con tutto»', 'وريني «كل حاجة»') + '</button>' : '') + '</p>';
  var txt = '', F = '', Z = '', S = '', Q = '', sub = kids(k);
  if(X && X.ty === 'text') txt = row(L('Testo', 'الكلام'), '<textarea data-xt="t" rows="2">' + esc(X.t) + '</textarea><div class="rcz-chips sm">' + ['{nome}', '{numero}', '{totale}', '{ora}', '{data}'].map(function(v){ return '<button type="button" data-a="ins" data-v="' + v + '">' + {'{nome}': L('nome', 'الاسم'), '{numero}': L('numero', 'الرقم'), '{totale}': L('totale', 'الإجمالي'), '{ora}': L('orario', 'الميعاد'), '{data}': L('data', 'التاريخ')}[v] + '</button>'; }).join('') + '</div>');
  if(X && X.ty === 'qr') txt = row(L('Link del QR (Instagram, menu, recensioni…)', 'لينك الـQR (انستجرام، المنيو، التقييم…)'), '<input type="url" data-xt="t" value="' + esc(X.t) + '" placeholder="https://">') + row(L('Scritta sopra', 'الكلام اللي فوقه'), '<input type="text" data-xt="l" value="' + esc(X.l) + '">');
  if(!X && p.txt) txt = row(L('Scritta', 'الكلمة المكتوبة'), '<input type="text" data-st="t" value="' + esc(s.t || '') + '" placeholder="' + esc(L('automatica', 'أوتوماتيك')) + '">');
  if(only && only.indexOf('l') >= 0) S += row(L('Tipo di linea', 'شكل الخط'), '<div class="rcz-lines">' + ['-', '=', '.', '*', 'd1', 'd9', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8'].map(function(c){ return '<button type="button" data-a="ln" data-v="' + c + '" class="' + ((X ? X.t : s.t) === c ? 'on' : '') + '">' + (c[0] === 'd' ? '<canvas width="150" height="18" data-ln="' + c + '"></canvas>' : c + ' ' + c + ' ' + c + ' ' + c + ' ' + c + ' ' + c) + '</button>'; }).join('') + '</div>');
  if(can('z')){ var A = [11, 14, 18, 22, 28]; Z += row(L('Dimensione', 'الحجم'), seg('z', s.px ? '' : s.z, [1, 2, 3, 4, 5].map(function(z){ return [z, '<span style="font-size:' + A[z - 1] + 'px">A</span>', z < (p.min || 1) || z > (p.max || 5)]; }))); }
  if(adv){
   Z += row(L('Misura libera', 'حجم بالظبط') + (s.px ? ' <button type="button" class="rcz-x" data-a="set" data-p="px" data-v="">✕ ' + L('automatica', 'أوتوماتيك') + '</button>' : ''), sld('px', s.px || [0, 22, 28, 38, 50, 76][s.z], [0, 14, 22, 28, 40][p.min || 1], 130, 2, '')) + row(L('Larghezza lettere', 'عرض الحروف'), sld('sx', s.sx || 100, 60, 170, 5, '%')) + row(L('Spazio tra le lettere', 'المسافة بين الحروف'), sld('ls', s.ls || 0, -2, 12, 1, ''));
   F += row(L('Spessore', 'السماكة'), seg('w', s.w, [[0, '<span style="font-weight:200">' + L('Sottile', 'رفيع') + '</span>'], [1, '<span style="font-weight:400">' + L('Normale', 'عادي') + '</span>'], [2, '<span style="font-weight:600">' + L('Medio', 'متوسط') + '</span>'], [3, '<span style="font-weight:800">Bold</span>'], [4, '<span style="font-weight:900;-webkit-text-stroke:.8px">Extra</span>']])) + fontCards(s.f, 'font') +
    row(L('Corsivo', 'الميل (Italic)'), seg('i', s.i || 0, [[0, L('Dritto', 'عدل')], [1, '<span style="display:inline-block;transform:skewX(-7deg)">' + L('Poco', 'شوية') + '</span>'], [2, '<span style="display:inline-block;transform:skewX(-13deg)">Italic</span>'], [3, '<span style="display:inline-block;transform:skewX(-20deg)">' + L('Molto', 'كتير') + '</span>']])) + row(L('Maiuscole', 'شكل الحروف'), seg('c', s.c || 0, [[0, L('Come scritto', 'زي ما هو')], [1, 'ABC'], [2, 'abc'], [3, 'Abc']]));
   S += row(L('Colore', 'اللون'), seg('n', s.n || 0, [[0, L('Nero su bianco', 'أسود على أبيض')], [1, '<span class="rcz-inv">' + L('Bianco su nero', 'أبيض على أسود') + '</span>'], [2, '<span class="rcz-gry">' + L('Fondo grigio', 'خلفية رمادي') + '</span>'], [3, '<span class="rcz-out">' + L('Contorno', 'مفرّغ') + '</span>']], 'two'));
   S += row(L('Riquadro', 'إطار'), seg('x', s.x || 0, [[0, L('No', 'لأ')], [1, '<span class="rcz-bx" style="border:2px solid">Abc</span>'], [2, '<span class="rcz-bx" style="border:4px double">Abc</span>'], [3, '<span class="rcz-bx" style="border:2px solid;border-radius:9px">Abc</span>'], [4, '<span class="rcz-bx" style="border:2px dashed">Abc</span>'], [5, '<span class="rcz-bx" style="border-block:2px solid">Abc</span>']], 'six'));
   S += row(L('Sottolineato', 'خط تحت'), seg('u', s.u || 0, [[0, L('No', 'لأ')], [1, '<u>' + L('Linea', 'خط') + '</u>'], [2, '<u style="text-decoration-style:double">' + L('Doppia', 'خطين') + '</u>'], [3, '<u style="text-decoration-style:dotted">' + L('Punti', 'نقط') + '</u>'], [4, '<u style="text-decoration-style:wavy">' + L('Onda', 'موجة') + '</u>']]));
  }
  if(k === 'nomeP') S = row(L('Etichette nere accanto al nome (MAXI, BEN COTTA…)', 'علامات سودا جنب الاسم (MAXI، BEN COTTA…)'), gseg('bd', D.g.bd || 0, [[0, L('No, righe separate', 'لأ، في سطر لوحدها')], [1, '<span class="rcz-inv">MAXI</span> ' + L('Accanto', 'جنب الاسم')]])) + S;
  if(k === 'sezione') S = row(L('Titoli delle altre categorie', 'عناوين الأقسام التانية'), gseg('s2', D.g.s2 || 0, [[0, L('Come le pizze', 'زي البيتزا')], [1, '<u>' + L('Più leggeri', 'أهدى، بخط تحت') + '</u>']])) + S;
  if(k === 'forno') Q += row(L('Quanti minuti prima dell’orario', 'قبل الميعاد بكام دقيقة'), sld('fm', D.g.fm == null ? 15 : D.g.fm, 0, 60, 5, '′'));
  var cmpz = ['testa', 'rider', 'forno'].indexOf(k) >= 0; if(cmpz) Q += row(L('Lati', 'الجهات'), seg('a', s.a === 'r' ? 'r' : 'l', [['l', L('Orario a destra', 'الميعاد يمين')], ['r', L('Orario a sinistra', 'الميعاد شمال')]])); else if(can('a') && k !== 'cassa') Q += row(L('Posizione', 'المكان في السطر'), seg('a', s.a, [['l', '⇤ ' + L('Sinistra', 'شمال')], ['c', '↔ ' + L('Centro', 'النص')], ['r', L('Destra', 'يمين') + ' ⇥']]));
  if(i >= 0 && (E.JOIN.indexOf(k) >= 0 || X && X.ty === 'text')) Q += row(L('Sulla stessa riga del prossimo', 'جنب اللي بعده في نفس السطر'), seg('j', s.j || 0, [[0, L('No, da solo', 'لأ، لوحده')], [1, '▭▭ ' + L('Affiancati', 'جنب بعض')]]));
  if(can('s') || adv) Q += row(L('Spazio prima', 'مسافة قبله'), sld('s', s.s || 0, 0, 5, 1, '')); if(adv) Q += row(L('Spazio dopo', 'مسافة بعده'), sld('e', s.e || 0, 0, 5, 1, ''));
  if(i >= 0 && !p.lock) Q += row(L('Quando esce', 'يطلع إمتى'), seg('q', s.q || 0, [[0, L('Sempre', 'دايمًا')], [1, '🛵 ' + L('Solo consegna', 'التوصيل بس')], [2, '🛍️ ' + L('Solo ritiro', 'الاستلام بس')]]));
  if(k === 'qta') S = row(L('Quantità', 'الكمية'), seg('n', s.n || 0, [[1, '<span class="rcz-inv"> 2 </span>'], [0, '2x']]));
  if(only === '') Q += '<p class="rcz-n">' + L('Usa il font del nome del prodotto: qui si mostra o si nasconde.', 'بياخد خط اسم الصنف: من هنا يظهر أو يستخبى.') + '</p>';
  if(p.lock) Q += '<p class="rcz-n">🔒 ' + L('Non si può nascondere: serve a non sbagliare un ordine. L’aspetto sì, si cambia.', 'ما ينفعش يستخبى عشان ما يحصلش غلط في الأوردر. شكله بس اللي يتغيّر.') + '</p>';
  if(!X && D[kind].st[k]) Q += '<button type="button" class="rcz-sec" data-a="rst">↺ ' + L('Rimetti com’era', 'رجّعه زي الأول') + '</button>';
  F = txt + F; var T = [['f', '🅰️', L('Font', 'الخط'), F], ['z', '📏', L('Misura', 'الحجم'), Z], ['s', '✨', L('Stile', 'الشكل'), S], ['q', '📍', L('Posto', 'المكان'), Q]].filter(function(t){ return t[3]; });
  if(!T.some(function(t){ return t[0] === et; })) var e1 = T[0] && T[0][0]; e1 = e1 || et;
  if(T.length > 2) h += '<div class="rcz-et">' + T.map(function(t){ return '<button type="button" data-a="et" data-v="' + t[0] + '" class="' + (t[0] === e1 ? 'on' : '') + '"><i>' + t[1] + '</i>' + t[2] + '</button>'; }).join('') + '</div>' + T.filter(function(t){ return t[0] === e1; }).map(function(t){ return t[3]; }).join(''); else h += T.map(function(t){ return t[3]; }).join('');
  return h;
 }
 function li(k, sub){ var p = P(k); if(!p) return ''; var s = E.sty(D, kind, k), t = D[kind].x[k] ? D[kind].x[k].t : ''; return '<div class="rcz-li' + (sub ? ' sub' : '') + (s.on ? '' : ' off') + '" data-k="' + k + '">' + (sub ? '' : '<span class="rcz-dr" data-dr="' + k + '">⠿</span>') + '<button type="button" class="rcz-ln" data-a="pick" data-k="' + k + '"><i>' + p.ic + '</i><span>' + esc(nm(k)) + (t && t.length > 1 && D[kind].x[k].ty === 'text' ? '<small>' + esc(t.slice(0, 28)) + '</small>' : '') + (s.j ? ' <small>▭▭</small>' : '') + '</span></button>' + (p.lock || p.x ? '<span class="rcz-lock">' + (p.x ? '' : '🔒') + '</span>' : '<button type="button" class="rcz-eye" data-a="eye" data-k="' + k + '" aria-label="' + L('Mostra o nascondi', 'اظهر أو اخفي') + '">' + (s.on ? '👁️' : '🚫') + '</button>') + '</div>'; }
 function subs(){ return E.SUBS[kind].map(function(k){ return li(k, 1); }).join(''); }
 function list(){ return '<div class="rcz-add"><button type="button" data-a="add" data-v="text">✏️ ' + L('Testo', 'كلام') + '</button><button type="button" data-a="add" data-v="line">➖ ' + L('Linea', 'خط') + '</button><button type="button" data-a="add" data-v="space">↕️ ' + L('Spazio', 'مسافة') + '</button><button type="button" data-a="add" data-v="qr">🔳 QR</button><button type="button" data-a="add" data-v="cut">✂️ ' + L('Taglio', 'قصّ') + '</button></div><p class="rcz-n">' + L('Tocca un nome per cambiarlo. Per spostare: trascina ⠿, oppure tieni premuto sulla carta.', 'دوس على الاسم عشان تغيّره. وعشان تنقله: اسحب ⠿، أو ثبّت صباعك عليه في الورقة نفسها.') + '</p><div class="rcz-list">' + D[kind].o.map(function(k){ return li(k) + (k === 'prodotti' ? subs() : ''); }).join('') + '</div>'; }
 function mine(){ var a = []; try{ a = (TC.get('ops.receiptSaved', []) || []).map(function(x){ return JSON.parse(x); }); }catch(e){} return a; }
 function models(){
  var m = mine();
  return '<h4>' + L('Parti da un modello', 'ابدأ بشكل جاهز') + '</h4><div class="rcz-mods">' + E.PRE.map(function(p){ return '<button type="button" data-a="pre" data-v="' + p[0] + '"><canvas data-th="' + p[0] + '" width="150" height="190"></canvas><b>' + L(p[1], p[2]) + '</b></button>'; }).join('') + '</div>' +
   '<h4>' + L('I miei modelli', 'أشكالي المحفوظة') + '</h4><div class="rcz-mine">' + (m.map(function(x, i){ return '<div><button type="button" data-a="mine" data-v="' + i + '">🧾 ' + esc(x.n || L('Senza nome', 'من غير اسم')) + '</button><button type="button" class="rcz-b" data-a="mdel" data-v="' + i + '">🗑️</button></div>'; }).join('') || '<p class="rcz-n">' + L('Ancora nessuno.', 'لسه مفيش.') + '</p>') + '</div><div class="rcz-sv"><input id="rdNm" type="text" maxlength="30" placeholder="' + L('Nome del modello', 'اسم الشكل') + '"><button type="button" class="rcz-go" data-a="msave">' + L('Salva copia', 'احفظ نسخة') + '</button></div>';
 }
 function thumbs(){
  var q = [].slice.call(root.querySelectorAll('[data-th]')), S = (function(){ var s0 = smp; smp = 'asp'; var r = sample(); smp = s0; return r; })();
  (function go(){ var c = q.shift(); if(!c || !c.isConnected) return; var d = E.preset(c.getAttribute('data-th')); E.loadFor(d).then(function(){ if(!c.isConnected) return; try{ var R = E.preview(d, kind, S.o, S.it, 1); if(R){ var x = c.getContext('2d'), k = R.w / 150; x.fillStyle = '#fff'; x.fillRect(0, 0, 150, 190); x.imageSmoothingQuality = 'high'; x.drawImage(R.src, 0, 0, R.w, Math.min(R.h, 190 * k), 0, 0, 150, Math.min(R.h / k, 190)); } }catch(e){} setTimeout(go, 20); }); })();
 }
 function fonts(){
  var W = [['all', '✨ ' + L('Tutto', 'كله')], ['ora', '⏰ ' + L('Orario', 'الميعاد')], ['tit', '🏷️ ' + L('Titoli', 'العناوين')], ['nomi', '🍕 ' + L('Prodotti', 'الأصناف')], ['sen', '⛔ ' + L('Senza', 'من غير')], ['ex', '➕ ' + L('Extra', 'زيادة')], ['cli', '👤 ' + L('Cliente', 'الزبون')], ['soldi', '💶 ' + L('Totale', 'الحساب')]];
  return '<h4>1 · ' + L('Dove?', 'فين؟') + '</h4><div class="rcz-chips wrap">' + W.map(function(w){ return '<button type="button" data-a="fw" data-v="' + w[0] + '" class="' + (fw[w[0]] ? 'on' : '') + '">' + (fw[w[0]] ? '✓ ' : '') + w[1] + '</button>'; }).join('') + '</div><h4>2 · ' + L('Quale font?', 'أنهي خط؟') + '</h4>' + fontCards('', 'gfont') +
   '<h4>' + L('Per i nomi scritti in arabo', 'للكلام المكتوب بالعربي') + '</h4><div class="rcz-fonts">' + E.FONTS.filter(function(f){ return f.g === 'ar'; }).map(function(f){ return '<button type="button" data-a="arf" data-v="' + f.id + '" data-fx="' + f.id + '" class="' + ((D.g.ar || 'ar-cairo') === f.id ? 'on' : '') + '"><b dir="rtl">أحمد محمد</b><small>' + esc(f.n) + '</small></button>'; }).join('') + '</div>';
 }
 function print(){
  var A = DP.app, a = A.cfg(), t = DP.cfg.transport, st = ''; try{ st = TC.get('ops.receiptStyle', 'compact'); }catch(e){}
  var h = (window.bpPrintDef ? bpPrintDef.card((st === 'omar' ? 'OMAR' : st === 'custom' ? (E.saved() || {}).n || L('Il mio', 'تصميمي') : st) + (dirty ? ' · ' + L('modifiche non salvate', 'فيه تعديل ما اتحفظش') : '')) : '') + '<h4>' + L('Prova sulla carta', 'جرّبه على الورق') + '</h4><button type="button" class="rcz-go" data-a="test">🖨️ ' + L('Stampa di prova', 'اطبع تجربة') + '</button><p class="rcz-n">' + (DP.connected() ? L('Collegata: ', 'متوصلة: ') + esc({app: 'App → ' + (a.kind === 'lan' ? a.ip : a.kind), rawbt: 'RawBT', usb: 'USB', ble: 'Bluetooth', wifi: 'WiFi', serial: 'Seriale'}[t] || t) : '⚠️ ' + L('Stampante non collegata su questo dispositivo.', 'الطابعة مش متوصلة على الجهاز ده.')) + '</p>';
  if(A.can()){
   h += '<h4>📱 ' + L('Stampa diretta dall’app', 'طباعة مباشرة من التطبيق') + '</h4>' + '<div class="rcz-seg">' + [['lan', '🌐 ' + L('Rete / WiFi', 'شبكة / واي فاي')], ['bt', '📶 Bluetooth'], ['usb', '🔌 USB']].map(function(x){ return '<button type="button" data-a="akind" data-v="' + x[0] + '" class="' + (a.kind === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
   if(a.kind === 'lan') h += row(L('IP della stampante', 'IP الطابعة'), '<input id="rdIp" inputmode="decimal" type="text" dir="ltr" value="' + esc(a.ip) + '" placeholder="192.168.1.100">');
   if(a.kind === 'bt') h += '<div id="rdBt" class="rcz-mine"><button type="button" class="rcz-sec" data-a="btl">🔎 ' + L('Cerca le stampanti abbinate', 'هات الطابعات المقترنة') + '</button></div>';
   h += '<button type="button" class="rcz-go alt" data-a="aset">' + L('Usa questa e stampa una prova', 'استخدم دي واطبع تجربة') + '</button>' + (t === 'app' ? row(L('Come stampa', 'طريقة الطباعة'), '<div class="rcz-seg">' + [[0, L('Righe (veloce)', 'خطوط (سريع)')], [1, L('Tutta immagine', 'كلها صورة')]].map(function(x){ return '<button type="button" data-a="aimg" data-v="' + x[0] + '" class="' + ((DP.cfg.appImg === 1 ? 1 : 0) === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>') + '<button type="button" class="rcz-sec" data-a="araw">' + L('Torna a RawBT', 'ارجع لـ RawBT') + '</button>' : '');
  } else if(DP.limit()) h += '<p class="rcz-n">💡 ' + L('Con RawBT i font disegnati hanno un limite: negli ordini lunghi i prodotti tornano col font della stampante. Con l’app Android 1.1 (stampa diretta) il limite sparisce.', 'مع RawBT الخطوط المرسومة ليها حد: في الأوردر الطويل الأصناف ترجع بخط الطابعة. مع تطبيق أندرويد 1.1 (طباعة مباشرة) الحد ده بيختفي.') + '</p>';
  h += '<h4>' + L('Carta', 'الورق') + '</h4>' + row(L('Righe', 'المسافة بين السطور'), '<div class="rcz-seg">' + [[0, L('Fitte', 'مضغوطة')], [1, L('Normali', 'عادية')], [2, L('Ariose', 'واسعة')]].map(function(x){ return '<button type="button" data-a="dens" data-v="' + x[0] + '" class="' + (D.g.d === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>') +
   row(L('Larghezza carta (questo dispositivo)', 'عرض الورق (الجهاز ده)'), '<div class="rcz-seg">' + [[42, '80 mm'], [48, '80 mm +'], [32, '58 mm']].map(function(x){ return '<button type="button" data-a="cols" data-v="' + x[0] + '" class="' + (Number(DP.cfg.cols) === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>');
  if(st === 'custom' || st === 'omar') h += '<h4>' + L('Stile di prima', 'الشكل القديم') + '</h4><button type="button" class="rcz-sec" data-a="old">↩︎ ' + L('Torna alla ricevuta di prima', 'ارجع لوصل زمان') + '</button><p class="rcz-n">' + L('Il disegno resta salvato.', 'تصميمك هيفضل محفوظ.') + '</p>';
  return h;
 }
 function panel(keep){
  var b = $('.rcz-pan'), y = b.scrollTop, fx = b.querySelector('.rcz-fonts'), fy = fx ? fx.scrollLeft : 0; b.innerHTML = tab === 'edit' ? edit() : {mod: models, el: list, font: fonts, prn: print}[tab](); b.scrollTop = keep ? y : 0; fx = b.querySelector('.rcz-fonts'); if(fx && keep) fx.scrollLeft = fy; else if(fx){ var o = fx.querySelector('.on'); if(o) fx.scrollLeft = o.offsetLeft - 60; }
  root.querySelectorAll('.rcz-tabs button').forEach(function(t){ t.classList.toggle('on', t.getAttribute('data-v') === tab || (tab === 'edit' && t.getAttribute('data-v') === 'el')); });
  if(tab === 'mod') thumbs(); paintFonts(); b.querySelectorAll('[data-ln]').forEach(line);
 }
 function line(c){ var t = c.getAttribute('data-ln'), x = c.getContext('2d'), i; x.fillStyle = x.strokeStyle = '#2a1d12'; x.lineWidth = 2; if(t === 'd1') x.fillRect(0, 8, 150, 2); if(t === 'd9') x.fillRect(0, 7, 150, 4); if(t === 'd2') x.fillRect(0, 6, 150, 6); if(t === 'd3'){ x.fillRect(0, 5, 150, 2); x.fillRect(0, 11, 150, 2); } if(t === 'd4'){ x.beginPath(); for(i = 0; i < 150; i += 2) x.lineTo(i, 9 + Math.sin(i / 6) * 5); x.stroke(); } if(t === 'd5'){ x.beginPath(); for(i = 0; i < 160; i += 9) x.lineTo(i, (i / 9) % 2 ? 3 : 15); x.stroke(); } if(t === 'd6') for(i = 6; i < 150; i += 12){ x.beginPath(); x.arc(i, 9, 2.6, 0, 7); x.fill(); } if(t === 'd7') for(i = 0; i < 150; i += 18) x.fillRect(i, 7, 11, 4); if(t === 'd8'){ x.fillRect(0, 8, 50, 2); x.fillRect(100, 8, 50, 2); [62, 75, 88].forEach(function(k){ x.save(); x.translate(k, 9); x.rotate(.785); x.fillRect(-4, -4, 8, 8); x.restore(); }); } }
 function bar(){ if(!root) return; $('[data-a=undo]').disabled = hi < 1; $('[data-a=redo]').disabled = hi >= H.length - 1; $('.rcz-save').classList.toggle('dirty', dirty); root.querySelectorAll('[data-a=kind]').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-v') === kind); }); }

 /* ---------- أوامر ---------- */
 function store(){ var ok = false; try{ var cur = TC.get('ops.receiptStyle', 'compact'); if(cur !== 'custom' && cur !== 'omar') localStorage.setItem('bp_rc_prev', cur); if(JSON.stringify(E.norm(D)) === JSON.stringify(E.norm(E.preset('omar')))) return TC.set('ops.receiptStyle', 'omar'); /* OMAR cosi' com'e': il disegno personale resta dov'era */ ok = TC.set('ops.receiptDesign', [JSON.stringify(D)]) && TC.set('ops.receiptStyle', 'custom'); }catch(e){} return ok; }
 function setList(a){ return TC.set('ops.receiptSaved', a.map(function(x){ return JSON.stringify(x); })); }
 function testPrint(done){ var S = sample(), d = E.preview(D, kind, S.o, S.it); if(!d) return say(L('Niente da stampare', 'مفيش حاجة تتطبع'), 1); say(L('Invio alla stampante…', 'ببعت للطابعة…')); return DP.sendBytes(d.doc.bytes()).then(function(){ say('✅ ' + L('Prova inviata', 'التجربة اتبعتت')); }).catch(function(e){ say('❌ ' + (e && e.message || e), 1); }); }
 function bump(d){ var p = P(sel), s = E.sty(D, kind, sel); if(!p) return; if(!full(p)) return setS(sel, {z: Math.max(1, Math.min(5, s.z + d))}); var v = s.px || [0, 22, 28, 38, 50, 76][s.z]; setS(sel, {px: Math.max([0, 14, 22, 28, 40][p.min || 1], Math.min(130, v + d * (v > 60 ? 6 : 4)))}); }
 var ACT = {
  'q-': function(){ bump(-1); buzz(6); panel(1); }, 'q+': function(){ bump(1); buzz(6); panel(1); },
  qb: function(){ var s = E.sty(D, kind, sel); setS(sel, {w: s.w == null || s.w >= 3 ? 1 : 3}); buzz(8); panel(1); }, qn: function(){ setS(sel, {n: E.sty(D, kind, sel).n === 1 ? 0 : 1}); buzz(8); panel(1); },
  qa: function(){ var a = E.sty(D, kind, sel).a; setS(sel, {a: ['testa', 'rider', 'forno'].indexOf(sel) >= 0 ? (a === 'r' ? 'l' : 'r') : {l: 'c', c: 'r', r: 'l'}[a] || 'c'}); buzz(8); panel(1); },
  cps: function(){ if(brush){ brush = null; return float(); } var s = E.sty(D, kind, sel), c = {}; ['f', 'px', 'z', 'w', 'i', 'u', 'n', 'x', 'c', 'ls', 'sx'].forEach(function(q){ if(s[q] != null) c[q] = s[q]; }); brush = {k: sel, s: c}; buzz(10); float(); say('🖌️ ' + L('Ora tocca la parte da rendere uguale', 'دلوقتي دوس على الجزء اللي عايزه زيه')); },
  hide: function(){ var k = sel; setS(k, {on: 0}); buzz(10); sel = ''; tab = 'el'; panel(); say(L('Nascosto: si rimette da «Parti» o con ↶', 'اتخبى: ترجّعه من «الأجزاء» أو ↶')); },
  real: function(){ if(DP.limit()){ real = real ? 0 : 1; paper(); } },
  all: function(){ smp = 'all'; $('#rdSmp').value = 'all'; paper(); panel(1); setTimeout(scrollSel, 60); },
  et: function(b){ et = b.getAttribute('data-v'); buzz(5); panel(); },
  gset: function(b){ var v = Number(b.getAttribute('data-v')); if(v) D.g[b.getAttribute('data-p')] = v; else delete D.g[b.getAttribute('data-p')]; commit(); panel(1); },
  close: function(){ close(); }, back: function(){ sel = ''; tab = 'el'; hits(); panel(); },
  undo: function(){ if(hi > 0){ D = JSON.parse(H[--hi]); after(); } }, redo: function(){ if(hi < H.length - 1){ D = JSON.parse(H[++hi]); after(); } },
  save: function(){ if(store()){ dirty = false; try{ localStorage.removeItem(DK); }catch(e){} bar(); say('✅ ' + L('Salvata: da adesso si stampa così, su tutti i dispositivi', 'اتحفظ: من دلوقتي الطباعة بالشكل ده على كل الأجهزة')); } else say(L('Non salvata', 'ما اتحفظش'), 1); },
  kind: function(b){ kind = b.getAttribute('data-v'); if(sel && !(D[kind].x[sel] || D[kind].o.indexOf(sel) >= 0 || E.SUBS[kind].indexOf(sel) >= 0)){ sel = ''; if(tab === 'edit') tab = 'el'; } bar(); paper(); panel(); $('.rcz-stage').scrollTop = 0; },
  tab: function(b){ tab = b.getAttribute('data-v'); if(tab !== 'edit'){ sel = ''; hits(); } panel(); },
  pick: function(b){ var k0 = b.getAttribute('data-k'); if(brush){ if(k0 !== brush.k){ var st0 = {}; Object.keys(brush.s).forEach(function(q){ st0[q] = brush.s[q]; }); brush = null; setS(k0, st0); buzz([10, 40, 10]); say('🖌️ ' + L('Stile copiato', 'الشكل اتنسخ')); } else brush = null; }
   sel = k0; tab = 'edit'; if(!b.closest('#rdHit') && last && !last.ys.some(function(y){ return y.k === k0; }) && smp !== 'all' && k0 !== 'prodotti' && E.sty(D, kind, k0).on){ smp = 'all'; $('#rdSmp').value = 'all'; paper(); } var f = E.sty(D, kind, sel).f; if(f) fg = (E.FX[f] || {}).g || 'pen'; if(fg === 'std') fg = 'pen'; hits(); panel(); scrollSel(); },
  eye: function(b){ var k = b.getAttribute('data-k'); setS(k, {on: E.sty(D, kind, k).on ? 0 : 1}); panel(1); },
  mv: function(b){ var o = D[kind].o, i = o.indexOf(sel), j = i + Number(b.getAttribute('data-v')); if(j < 0 || j >= o.length) return; o.splice(i, 1); o.splice(j, 0, sel); commit(); panel(1); setTimeout(scrollSel, 120); },
  del: function(){ var k = sel; D[kind].o = D[kind].o.filter(function(x){ return x !== k; }); delete D[kind].x[k]; delete D[kind].st[k]; sel = ''; tab = 'el'; commit(); panel(); },
  rst: function(){ delete D[kind].st[sel]; commit(); panel(1); },
  set: function(b){ var p = b.getAttribute('data-p'), v = b.getAttribute('data-v'), o = {}; o[p] = v === '' ? null : (p === 'a' ? v : Number(v)); if(p === 'z') o.px = null; setS(sel, o); panel(1); },
  stp: function(b){ var r = b.parentNode.querySelector('input'); r.value = Number(r.value) + Number(b.getAttribute('data-d')); slide(r); commit(); },
  fg: function(b){ fg = b.getAttribute('data-v'); panel(1); var f = $('.rcz-fonts'); if(f) f.scrollLeft = 0; },
  font: function(b){ setS(sel, {f: b.getAttribute('data-v')}); panel(1); },
  fw: function(b){ var v = b.getAttribute('data-v'); if(v === 'all') fw = fw.all ? {} : {all: 1}; else { delete fw.all; fw[v] = fw[v] ? 0 : 1; } panel(1); },
  gfont: function(b){ var ks = []; Object.keys(fw).forEach(function(g){ if(fw[g]) ks = ks.concat(E.G[g]); }); if(!ks.length) return say(L('Scegli prima dove usarlo', 'اختار الأول هتستخدمه فين'), 1); E.setF(D, ks, b.getAttribute('data-v')); commit(); root.querySelectorAll('[data-a=gfont]').forEach(function(x){ x.classList.toggle('on', x === b); }); },
  arf: function(b){ D.g.ar = b.getAttribute('data-v'); smp = 'ar'; $('#rdSmp').value = 'ar'; commit(); panel(1); },
  ln: function(b){ var v = b.getAttribute('data-v'); if(D[kind].x[sel]){ D[kind].x[sel].t = v; commit(); } else setS(sel, {t: v}); panel(1); },
  ins: function(b){ var t = $('textarea[data-xt]'); t.value += (t.value && !/\s$/.test(t.value) ? ' ' : '') + b.getAttribute('data-v'); D[kind].x[sel].t = t.value; commit(); },
  add: function(b){ var ty = b.getAttribute('data-v'), n = 1; while(D[kind].x['x' + n]) n++; var k = 'x' + n, o = D[kind].o; D[kind].x[k] = {ty: ty, t: {text: L('Scrivi qui', 'اكتب هنا'), line: 'd1', space: '', qr: '', cut: ''}[ty], l: ''}; o.splice(kind === 'r' ? Math.max(0, o.indexOf('footer')) : o.length, 0, k); sel = k; tab = 'edit'; commit(); panel(); setTimeout(scrollSel, 200); },
  pre: function(b){ var v = b.getAttribute('data-v'); D = E.preset(v); commit(); say(L('Modello applicato: ora tocca la carta per cambiarlo', 'الشكل اتطبق: دوس على الورقة عشان تغيّر فيه')); },
  mine: function(b){ var m = mine()[b.getAttribute('data-v')]; if(m){ D = E.norm(m); commit(); } },
  mdel: function(b){ if(!b.dataset.ok){ b.dataset.ok = 1; b.textContent = L('Elimina?', 'أمسح؟'); b.style.width = 'auto'; return; } var a = mine(); a.splice(Number(b.getAttribute('data-v')), 1); setList(a); panel(1); },
  msave: function(){ var n = $('#rdNm').value.trim(); if(!n){ $('#rdNm').focus(); return; } var a = mine().filter(function(x){ return x.n !== n; }), c = E.clone(D); c.n = n; a.unshift(c); setList(a.slice(0, 12)); panel(1); say('✅ ' + L('Modello salvato', 'الشكل اتحفظ')); },
  dens: function(b){ D.g.d = Number(b.getAttribute('data-v')); commit(); panel(1); },
  cols: function(b){ try{ localStorage.setItem('bp_cols42', '1'); }catch(e){} DP.cfg.cols = Number(b.getAttribute('data-v')); DP.cfg.dots = DP.cfg.cols === 32 ? 384 : 576; try{ localStorage.setItem('bp_direct_cfg', JSON.stringify(DP.cfg)); }catch(e){} paper(); panel(1); },
  test: function(){ testPrint(); },
  old: function(){ var p = 'compact'; try{ p = localStorage.getItem('bp_rc_prev') || 'compact'; }catch(e){} TC.set('ops.receiptStyle', p); say(L('Ricevuta di prima attiva', 'رجعنا لوصل زمان')); panel(1); },
  akind: function(b){ var a = DP.app.cfg(); a.kind = b.getAttribute('data-v'); DP.cfg.app = a; panel(1); },
  aimg: function(b){ DP.cfg.appImg = Number(b.getAttribute('data-v')); DP.app.set(DP.app.cfg()); panel(1); },
  aset: function(){ var a = DP.app.cfg(); if(a.kind === 'lan'){ a.ip = $('#rdIp').value.trim(); if(!/^\d{1,3}(\.\d{1,3}){3}$/.test(a.ip)) return say(L('IP non valido', 'الـIP مش مظبوط'), 1); } if(a.kind === 'bt' && !a.addr) return say(L('Scegli la stampante', 'اختار الطابعة'), 1); try{ localStorage.setItem('bp_rc_tr', DP.cfg.transport || ''); }catch(e){} DP.app.set(a); if(window.bpPrintDef) bpPrintDef.save(); panel(1); testPrint(); },
  pin: function(){ if(dirty) ACT.save(); if(window.bpPrintDef && bpPrintDef.save()){ buzz([10, 40, 14]); say('📌 ' + L('Fatto: è la stampa predefinita', 'تمام: دي الطباعة الافتراضية')); } else say(L('Non salvata', 'ما اتحفظش'), 1); panel(1); },
  araw: function(){ DP.cfg.transport = 'rawbt'; try{ localStorage.setItem('bp_direct_cfg', JSON.stringify(DP.cfg)); }catch(e){} if(window.bpPrintDef) bpPrintDef.save(); say('RawBT'); panel(1); paper(); },
  btl: function(){ DP.app.ask({t: 'btlist'}, 30000).then(function(r){ var a = JSON.parse(r).sort(function(x, y){ return (y.printer ? 1 : 0) - (x.printer ? 1 : 0); }), c = DP.app.cfg(); $('#rdBt').innerHTML = a.map(function(x){ return '<div><button type="button" data-a="btp" data-v="' + esc(x.addr) + '" data-n="' + esc(x.name) + '" class="' + (c.addr === x.addr ? 'on' : '') + '">' + (x.printer ? '🖨️ ' : '📶 ') + esc(x.name) + '</button></div>'; }).join('') || L('Abbina prima la stampante dalle impostazioni Bluetooth del telefono.', 'اقرن الطابعة الأول من إعدادات البلوتوث في الموبايل.'); }).catch(function(e){ say(e.message, 1); }); },
  btp: function(b){ var a = DP.app.cfg(); a.addr = b.getAttribute('data-v'); a.name = b.getAttribute('data-n'); DP.cfg.app = a; $('#rdBt').querySelectorAll('button').forEach(function(x){ x.classList.toggle('on', x === b); }); }
 };
 function after(){ dirty = true; try{ localStorage.setItem(DK, JSON.stringify(D)); }catch(e){} if(sel && !P(sel)){ sel = ''; tab = 'el'; } bar(); panel(1); redraw(); }
 function slide(r){ var p = r.getAttribute('data-p'), v = Number(r.value), o = {}; o[p] = v; if(p === 'fm'){ D.g.fm = v; r.parentNode.querySelector('output').textContent = v + '′'; return redraw(); } D[kind].st[sel] = Object.assign({}, D[kind].st[sel], o); r.parentNode.querySelector('output').textContent = v + (p === 'sx' ? '%' : ''); redraw(); }
 function drag(e){
  var h = e.target.closest('[data-dr]'); if(!h) return; e.preventDefault(); var row0 = h.closest('.rcz-li'), box = row0.parentNode, k = h.getAttribute('data-dr'), pn = $('.rcz-pan'), y = e.clientY, t = null; row0.classList.add('mv'); box.classList.add('dragging');
  function mv(ev){ y = ev.clientY; var R = [].slice.call(box.querySelectorAll('.rcz-li:not(.sub)')).filter(function(x){ return x !== row0; }), n = null; R.some(function(r){ var q = r.getBoundingClientRect(); if(y < q.top + q.height / 2){ n = r; return true; } return false; }); if(n) box.insertBefore(row0, n); else box.appendChild(row0); }
  t = setInterval(function(){ var q = pn.getBoundingClientRect(); if(y < q.top + 50) pn.scrollTop -= 12; else if(y > q.bottom - 50) pn.scrollTop += 12; }, 30);
  function up(){ clearInterval(t); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); D[kind].o = [].slice.call(box.querySelectorAll('.rcz-li:not(.sub)')).map(function(r){ return r.getAttribute('data-k'); }); sel = ''; commit(); panel(1); }
  window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
 }
 /* sulla carta: due dita = grandezza della parte scelta; pressione lunga e trascina = la sposti */
 function touchPaper(){
  var pp = $('.rcz-paper'), st = $('.rcz-stage'), pi = null, lp = 0, mv = null, x0 = 0, y0 = 0, raf = 0;
  function dist(t){ return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
  function tops(){ var o = D[kind].o, g = {}; (last && last.ys || []).forEach(function(y, i){ if(!y.k) return; var k = kids(y.k) || y.k === 'supplementi' && o.indexOf(y.k) < 0 ? 'prodotti' : y.k; if(o.indexOf(k) < 0) return; var e = last.ys[i + 1] ? last.ys[i + 1].y : last.h; if(!g[k]) g[k] = {k: k, a: y.y, b: e}; else g[k].b = Math.max(g[k].b, e); }); return Object.keys(g).map(function(k){ return g[k]; }).sort(function(a, b){ return a.a - b.a; }); }
  function yOf(c){ var r = $('#rdPap').getBoundingClientRect(); return (c - r.top) / r.height * last.h; }
  pp.addEventListener('touchstart', function(e){
   clearTimeout(lp); if(e.touches.length === 2){ var p = sel && P(sel); if(!full(p)) return; var s = E.sty(D, kind, sel); pi = {d: dist(e.touches), v: s.px || [0, 22, 28, 38, 50, 76][s.z], m: [0, 14, 22, 28, 40][p.min || 1]}; return; }
   var i = e.target.closest('#rdHit i'); if(!i || !last) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; var k = i.getAttribute('data-k'); if(kids(k)) k = 'prodotti'; if(D[kind].o.indexOf(k) < 0) return;
   lp = setTimeout(function(){ mv = {k: k, at: -1}; buzz(22); sel = ''; $('.rcz-fl').hidden = true; pp.classList.add('mv'); move(y0); }, 420);
  }, {passive: true});
  function move(cy){ mv.y = cy; var T = tops(), y = yOf(cy), n = T.length, i, d = $('.rcz-dp'); for(i = 0; i < T.length; i++) if(y < (T[i].a + T[i].b) / 2){ n = i; break; } mv.at = n; mv.T = T; var c = n < T.length ? T[n].a : T.length ? T[T.length - 1].b : 0; d.hidden = false; d.style.top = c / last.h * 100 + '%'; d.innerHTML = '<span>' + P(mv.k).ic + ' ' + esc(nm(mv.k)) + '</span>'; var q = st.getBoundingClientRect(); if(cy < q.top + 60) st.scrollTop -= 14; else if(cy > q.bottom - 60) st.scrollTop += 14; }
  pp.addEventListener('touchmove', function(e){
   if(pi && e.touches.length === 2){ e.preventDefault(); var v = Math.round(Math.max(pi.m, Math.min(130, pi.v * dist(e.touches) / pi.d))); D[kind].st[sel] = Object.assign({}, D[kind].st[sel], {px: v}); pi.ch = 1; redraw(); return; }
   if(mv){ e.preventDefault(); var c = e.touches[0].clientY; if(!raf) raf = requestAnimationFrame(function(){ raf = 0; if(mv) move(c); }); return; }
   if(Math.hypot(e.touches[0].clientX - x0, e.touches[0].clientY - y0) > 9) clearTimeout(lp);
  }, {passive: false});
  function end(){
   clearTimeout(lp); if(pi && pi.ch){ commit(); panel(1); } pi = null; if(!mv) return; var m = mv; mv = null; pp.classList.remove('mv'); $('.rcz-dp').hidden = true; end.t = Date.now(); if(!m.T) return;
   var o = D[kind].o.slice(), to = m.T[m.at] && m.T[m.at].k; if(to === m.k) return; o.splice(o.indexOf(m.k), 1); if(to) o.splice(o.indexOf(to), 0, m.k); else { var l = m.T.filter(function(t){ return t.k !== m.k; }).pop(); o.splice(l ? o.indexOf(l.k) + 1 : o.length, 0, m.k); } D[kind].o = o; buzz([8, 30, 14]); commit(); panel(1);
  }
  pp.addEventListener('touchend', end); pp.addEventListener('touchcancel', end);
  pp.addEventListener('click', function(e){ if(Date.now() - (end.t || 0) < 450){ e.stopPropagation(); e.preventDefault(); } }, true); pp.addEventListener('contextmenu', function(e){ e.preventDefault(); });
 }
 function open(){
  if(root) return; var dr = null; try{ dr = JSON.parse(localStorage.getItem(DK) || 'null'); }catch(e){}
  var sv = E.saved(), st = 'compact'; try{ st = TC.get('ops.receiptStyle', 'compact'); }catch(e){}
  D = E.norm(dr || (st === 'omar' ? E.preset('omar') : sv) || E.preset(st === 'ibrido1' ? 'penna' : 'classico')); H = [JSON.stringify(D)]; hi = 0; dirty = !!dr; sel = ''; tab = sv || dr ? 'el' : 'mod';
  root = document.createElement('div'); root.id = 'bpRcd'; root.dir = isAr() ? 'rtl' : 'ltr';
  root.innerHTML = '<div class="rcz-top"><button type="button" class="rcz-b" data-a="close" aria-label="' + L('Chiudi', 'اقفل') + '">✕</button><b>' + L('Disegna la ricevuta', 'صمّم الوصل') + '</b><button type="button" class="rcz-b" data-a="undo" aria-label="' + L('Annulla', 'رجوع خطوة') + '">↶</button><button type="button" class="rcz-b" data-a="redo" aria-label="' + L('Ripeti', 'قدّام خطوة') + '">↷</button><button type="button" class="rcz-save" data-a="save">' + L('Salva e usa', 'احفظ واستخدمه') + '</button></div>' +
   '<div class="rcz-sub"><div class="rcz-seg"><button type="button" data-a="kind" data-v="r">🧾 ' + L('Ricevuta', 'الوصل') + '</button><button type="button" data-a="kind" data-v="k">👨‍🍳 ' + L('Cucina', 'المطبخ') + '</button></div><select id="rdSmp">' + [['cons', L('Consegna', 'توصيل')], ['asp', L('Asporto', 'استلام')], ['tav', L('Tavolo', 'طاولة')], ['all', L('Con tutto', 'فيه كل حاجة')], ['big', L('Ordine lungo', 'أوردر طويل')], ['ar', L('Nome arabo', 'اسم عربي')], ['real', L('Ordine vero', 'أوردر حقيقي')]].map(function(x){ return '<option value="' + x[0] + '"' + (smp === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>' +
   '<div class="rcz-stage" dir="ltr"><div class="rcz-paper"><canvas id="rdPap" width="576" height="400"></canvas><div id="rdHit"></div><div class="rcz-dp" hidden></div></div></div><div class="rcz-fl" hidden></div><div class="rcz-info" data-a="real"></div>' +
   '<div class="rcz-side"><div class="rcz-tabs">' + [['mod', '🎨', L('Modelli', 'أشكال')], ['el', '🧩', L('Parti', 'الأجزاء')], ['font', '✍️', L('Font', 'الخطوط')], ['prn', '🖨️', L('Stampa', 'الطباعة')]].map(function(t){ return '<button type="button" data-a="tab" data-v="' + t[0] + '"><i>' + t[1] + '</i>' + t[2] + '</button>'; }).join('') + '</div><div class="rcz-pan"></div></div><div class="rcz-toast" role="status"></div>';
  document.body.appendChild(root); document.documentElement.classList.add('bp-rcd');
  root.addEventListener('click', function(e){ var b = e.target.closest('[data-a]'); if(!b || b.disabled) return; e.stopPropagation(); try{ var f = ACT[b.getAttribute('data-a')]; if(f) f(b); }catch(x){ console.error('[rc-design]', x); } });
  root.addEventListener('input', function(e){ var t = e.target; if(t.type === 'range') return slide(t); if(t.hasAttribute('data-st')){ D[kind].st[sel] = Object.assign({}, D[kind].st[sel], {t: t.value}); redraw(); } if(t.hasAttribute('data-xt')){ D[kind].x[sel][t.getAttribute('data-xt')] = t.value; redraw(); } });
  root.addEventListener('change', function(e){ var t = e.target; if(t.id === 'rdSmp'){ smp = t.value; paper(); t.value = smp; return; } if(t.type === 'range' || t.hasAttribute('data-st') || t.hasAttribute('data-xt')) commit(); });
  root.addEventListener('pointerdown', drag); touchPaper();
  bar(); panel(); E.loadFor(D).then(paper); paper();
 }
 window.__bpBack.push(function(){ if(!root) return false; try{ history.pushState({rd: 1}, ''); }catch(x){} brush = null; if(tab === 'edit') ACT.back(); else close(); return true; }); /* رجوع: من الجزء للقايمة، ومن القايمة يقفل */
 function close(){ if(!root) return; root.remove(); root = null; document.documentElement.classList.remove('bp-rcd'); if(dirty) try{ ssToast(L('Bozza conservata: non è ancora in uso', 'المسودة محفوظة، بس لسه مش مستخدمة')); }catch(e){} }
 window.bpRcStudio = {open: open, close: close, _: function(){ return {D: D, last: last, sample: sample, act: ACT, set: function(d){ D = E.norm(d); commit(); }}; }};

 /* ---------- الدخول: الإعدادات + نافذة الطابعة ---------- */
 function mgr(){ var r = window.BP_ROLE; try{ if(!r) r = BP_ROLE; }catch(e){} return r === 'manager'; }
 function btn(id){ var b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'bp-rcd-open'; b.innerHTML = '<span>🎨</span><b>' + L('Disegna la ricevuta', 'صمّم الوصل بنفسك') + '</b><small>' + L('Font, dimensioni, ordine delle parti, anteprima vera', 'خطوط، أحجام، ترتيب، ومعاينة حقيقية') + '</small>'; b.onclick = function(e){ e.preventDefault(); e.stopPropagation(); var m = document.getElementById('bpDpModal'); if(m) m.remove(); (window.bpUno || {open: open}).open(); }; /* b38.513: مصمّم واحد */ return b; }
 function place(){
  if(!mgr()) return; var s = document.getElementById('bp388RcStyle');
  if(s){ if(!s.querySelector('[value=custom]')){ var o = document.createElement('option'); o.value = 'custom'; o.textContent = L('Disegnata da me', 'تصميمي أنا'); s.appendChild(o); } var l = s.closest('label'); if(l && !document.getElementById('bpRcdSet')) l.insertAdjacentElement('afterend', btn('bpRcdSet')); }
  var m = document.querySelector('#bpDpModal .dp-grid'); if(m && !document.getElementById('bpRcdPrn')) m.insertAdjacentElement('beforebegin', btn('bpRcdPrn'));
 }
 setInterval(place, 1500); place();
})();

/* b38.448: la finestra della ricevuta (Storico / Ordini) mostra il disegno scelto, uguale alla carta; si ferma alla vista di prima se lo stile non e' «Personalizzato» o se qualcosa non va */
(function(){
 var E = window.bpRcDesign, _sd = window.showDetails, seq = 0, cs;
 if(!E || typeof _sd !== 'function') return;
 cs = document.createElement('style');
 cs.textContent = '#bpRcShot{display:none}@media screen{.bp-shot>#bpRcShot{display:block}.bp-shot>#receiptContainer:not(.bp-pv-off){display:none}}#bpRcShot canvas{display:block;width:100%;height:auto;background:#fff;border-radius:6px;box-shadow:0 1px 8px rgba(0,0,0,.28)}#bpRcShot canvas+canvas{margin-top:12px}';
 document.head.appendChild(cs);
 function rcEl(){ return document.getElementById('receiptContainer'); }
 function off(){ seq++; var r = rcEl(); if(r && r.parentNode) r.parentNode.classList.remove('bp-shot'); }
 function custom(){ try{ return /^(custom|omar)$/.test(window.TemplateConfig.get('ops.receiptStyle', '')); }catch(e){ return false; } }
 async function shot(o, n){
  var rc = rcEl(), D = E.active(), its, b, k, R, c, any = 0;
  if(!rc || !D) return;
  its = (typeof itemsByOrder !== 'undefined' && itemsByOrder.get(o.id)) || []; if(!its.length) return;
  await E.loadFor(D); if(n !== seq) return;
  b = document.getElementById('bpRcShot'); if(!b){ b = document.createElement('div'); b.id = 'bpRcShot'; b.className = 'no-print'; rc.parentNode.insertBefore(b, rc); }
  b.textContent = '';
  for(k of ['r', 'k']){
   if(k === 'k' && !(typeof bpHasKitchenItems === 'function' && bpHasKitchenItems(its))) continue;
   R = E.preview(D, k, o, its); if(!R) continue;
   c = document.createElement('canvas'); c.width = R.w; c.height = R.h; c.getContext('2d').drawImage(R.src, 0, 0, R.w, R.h, 0, 0, R.w, R.h); b.appendChild(c); any = 1;
  }
  if(any && n === seq) rc.parentNode.classList.add('bp-shot');
 }
 window.showDetails = async function(o){
  off(); var n = seq, v = await _sd.apply(this, arguments), m = document.getElementById('detailsModal');
  if(n === seq && o && custom() && m && !m.classList.contains('hidden')) try{ await shot(o, n); }catch(e){ console.warn('[rc-shot]', e); off(); }
  return v;
 };
 /* chiusura cassa, turni…: la loro stampa resta quella di sempre */
 ['printCassaSummary', 'bpReportMode'].forEach(function(f){ var p = window[f]; if(typeof p === 'function') window[f] = function(){ off(); return p.apply(this, arguments); }; });
})();
