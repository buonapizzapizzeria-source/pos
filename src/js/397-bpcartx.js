/* ===== b38.433 · السلة الجديدة على الموبايل «comanda viva» =====
   صف واحد فوق (نوع، دفع، ميعاد، زبون) · الأصناف واخدة الشاشة · رصيف تحت: الإجمالي والحفظ والطباعة.
   طبقة عرض بس: الحقول والأزرار الأصلية موجودة ومخفية، وكل دوسة بتشغّلها هي. الشكل القديم على الجهاز: localStorage.bp_cart_ui='0'. */
(function(){
 'use strict';
 if(window.bpCartX) return;
 var H = document.documentElement, mq = window.matchMedia('(max-width:899px) and (orientation:portrait),(max-width:899px) and (max-device-width:899px) and (min-device-height:600px),(orientation:landscape) and (max-height:560px) and (max-device-height:599px),(orientation:landscape) and (max-height:560px) and (max-device-width:599px)'), mw = window.matchMedia('(min-width:900px) and (orientation:landscape) and (min-height:561px),(min-width:900px) and (orientation:landscape) and (min-device-width:600px) and (min-device-height:600px)');
 function off(){ return false; } /* b38.439: il carrello nuovo e' l'unico */
 function $(s, r){ return (r || document).querySelector(s); }
 function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
 function id(i){ return document.getElementById(i); }
 function val(i){ var e = id(i); return e ? String(e.value || '').trim() : ''; }
 function L(it, ar){ return window.bpL ? bpL(it, ar) : it; }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function eu(n){ return Number(n || 0).toFixed(2).replace('.', ',') + ' €'; }
 function buzz(p){ try{ if(localStorage.getItem('bp_cart_buzz') !== '0' && navigator.vibrate) navigator.vibrate(p); }catch(e){} }
 function wide(){ return H.classList.contains('bp-cx-w'); }
 function live(){ if(!H.classList.contains('bp-cx')) return false; if(H.classList.contains('p64-ticket')) return true; var t = wide() && id('newTab'); return !!t && !t.classList.contains('hidden') && !!id('p64Foot') && id('p64Foot').getClientRects().length > 0; }
 function count(){ var n = 0; try{ cart.forEach(function(i){ n += Number(i.qty || 0); }); }catch(e){} return n; }
 function total(){ try{ return cart.size ? getGrandTotal() : 0; }catch(e){ return 0; } }
 function set(el, h){ if(el && el.__h !== h){ el.__h = h; el.innerHTML = h; } }
 function click(b){ if(b) b.click(); }
 var S = function(p){ return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; };
 var I = {
  back: S('<path d="M15 5l-7 7 7 7"/>'), Consegna: S('<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 17h6l2-7h-3M12 6h3l2 4M4 11h6l2 6"/>'), Asporto: S('<path d="M6 8h12l1 12H5L6 8zM9 8a3 3 0 0 1 6 0"/>'), Tavolo: S('<path d="M7 3v7a2 2 0 0 1-4 0V3M5 12v9M17 3c-2 0-3 3-3 6s1 4 3 4v8V3z"/>'),
  Contanti: S('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 12h0M17.500 12h0"/>'), Carta: S('<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M3 10h18M7 15h3"/>'), Altro: S('<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>'), 'Da pagare': S('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  time: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.500 2M9 2.500h6"/>'), cust: S('<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c1-4 4-6 7.500-6s6.500 2 7.500 6"/>'), more: S('<circle cx="6" cy="6" r="1.500"/><circle cx="12" cy="6" r="1.500"/><circle cx="18" cy="6" r="1.500"/><circle cx="6" cy="12" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="18" cy="12" r="1.500"/><circle cx="6" cy="18" r="1.500"/><circle cx="12" cy="18" r="1.500"/><circle cx="18" cy="18" r="1.500"/>'),
  save: S('<path d="M5 3h11l3 3v15H5zM8 3v5h7V3M8 21v-7h8v7"/>'), print: S('<path d="M7 9V3h10v6M7 18H4v-8h16v8h-3M7 14h10v7H7z"/>'), search: S('<path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4"/>'), flip: S('<path d="M4 9a8 8 0 0 1 14-3l2 2M20 3v5h-5M20 15a8 8 0 0 1-14 3l-2-2M4 21v-5h5"/>')
 };
 var TY = {Consegna: ['Domicilio', 'توصيل', '#1f6f8b'], Asporto: ['Ritiro', 'استلام', '#b02a6b'], Tavolo: ['Tavolo', 'طاولة', '#a85a10']}, PY = {Contanti: ['Contanti', 'كاش', '#1f7a43'], Carta: ['Carta', 'كارت', '#2456c9'], Altro: ['App', 'تطبيق', '#6d3fc4'], 'Da pagare': ['Da pagare', 'لسه', '#b54708']};
 var top = null, dock = null, sheet = null, show = null, wake = null, known = null, lastT = 0, q = '';
 function seg(n){ return $('#bpOrder [data-sel="' + n + '"]'); }
 function cur(n){ var b = $('.on', seg(n) || document.createElement('i')); return b ? b.getAttribute('data-v') : ''; }
 function tm(){ var b = $('#bpoTime b'), t = b ? b.textContent.trim() : ''; return t || 'Subito'; }
 function editing(){ var c = id('cancelEditBtn'); return !!c && !c.classList.contains('hidden'); }

 /* ---------- بناء ---------- */
 function build(){
  var P = $('#newTab>.grid>section.panel:nth-child(2)'), foot = id('p64Foot'); if(!P || !foot || !id('p64Head')) return false;
  if(top && top.isConnected && dock.isConnected) return true;
  top = document.createElement('div'); top.id = 'cxTop'; top.className = 'no-print'; top.setAttribute('data-noar', '1'); P.insertBefore(top, P.firstChild);
  top.innerHTML = '<button type="button" class="cx-back" data-cx="back">' + I.back + '</button><button type="button" class="cx-t" data-cx="type"></button><button type="button" class="cx-t" data-cx="pay"></button><button type="button" class="cx-t" data-cx="time"></button><button type="button" class="cx-t" data-cx="cust"></button>';
  dock = document.createElement('div'); dock.id = 'cxDock'; dock.className = 'no-print'; dock.setAttribute('data-noar', '1'); foot.appendChild(dock);
  dock.innerHTML = '<button type="button" class="cx-m" data-cx="more"></button><button type="button" class="cx-tot" data-cx="total"><small></small><b></b></button><button type="button" class="cx-an" data-cx="annul"></button><button type="button" class="cx-s" data-cx="save"></button><button type="button" class="cx-p" data-cx="print"></button>';
  return true;
 }
 function tile(k, ic, tx, col, cls){ var b = $('[data-cx="' + k + '"]', top); set(b, '<i>' + ic + '</i><b>' + esc(tx) + '</b>'); b.style.setProperty('--k', col); b.className = 'cx-t' + (cls ? ' ' + cls : '') + (tx.length > 9 ? ' long' : ''); }
 function paint(){
  if(!live() || !build()) return; zoom(); var ty = cur('type') || 'Asporto', py = cur('payment') || 'Contanti', T = TY[ty] || TY.Asporto, Y = PY[py] || PY.Contanti, n = count(), t = total(), nt = bpCartNet(t), bn = bpBnOf(val('notes'), t), given = 0;
  try{ given = bpCashGiven(t); }catch(e){}
  top.dir = dock.dir = L('ltr', 'rtl');
  tile('type', I[ty], ty === 'Tavolo' && val('customer') && /tavolo/i.test(val('customer')) ? val('customer').replace(/tavolo/i, 'T.') : L(T[0], T[1]), T[2]);
  tile('pay', bn ? '🎫' : I[py], bn ? (nt > 0 ? '+ ' + Number(nt).toFixed(2).replace('.', ',') : L('Buoni', 'بونات')) : py === 'Contanti' && given > nt && nt > 0 ? L('Resto ', 'باقي ') + Number(given - nt).toFixed(2).replace('.', ',') : L(Y[0], Y[1]), Y[2]);
  var h = tm(), late = h !== 'Subito'; var dy = (id('orderIsScheduled') || {}).checked && val('orderScheduledDate'), dw = ''; if(dy){ var d9 = new Date(dy + 'T12:00'); dw = L(['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'][d9.getDay()], ['الحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'][d9.getDay()]) + ' '; } /* b38.532: يوم الحجز باين على الزرار */
  tile('time', I.time, late || dw ? dw + (late ? h : '?') : L('Subito', 'حالاً'), late ? '#a93226' : '#7a694b', late ? 'set' : '');
  var nm = val('customer') || val('phone'), miss = ty === 'Consegna' && n > 0 && !val('address'); tile('cust', I.cust, miss ? L('Indirizzo?', 'العنوان؟') : (nm || L('Cliente', 'الزبون')), miss ? '#b54708' : (nm ? '#1f6b43' : '#7a694b'), miss ? 'miss' : (nm ? 'set' : ''));
  var P0 = id('p64Bar'), dots = P0 ? $$('[data-w=note].dot,[data-w=extra].dot', P0).length : 0; try{ if(id('bpCartPaid') && /on/.test((($('#bpCartPaid button.on') || {}).className) || '')) dots++; }catch(e){}
  set($('.cx-m', dock), I.more + (dots ? '<em>' + dots + '</em>' : '')); $('.cx-m', dock).setAttribute('aria-label', L('Altre azioni', 'حاجات تانية'));
  var fee = 0; try{ fee = cart.size ? getActiveDeliveryFee() : 0; }catch(e){}
  set($('.cx-tot small', dock), n + ' ' + L('pz', 'قطعة') + (fee > 0 ? ' · 🛵 ' + Number(fee).toFixed(2).replace('.', ',') : '')); var b = $('.cx-tot b', dock), tx = eu(t); if(b.textContent !== tx){ b.textContent = tx; b.classList.toggle('sm', tx.length > 7); if(lastT !== t){ b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); } lastT = t; }
  watch(); set($('.cx-an', dock), '<i>✕</i><span>' + L('Annulla modifica', 'إلغاء التعديل') + '</span>');
  var e0 = editing(), sv = id('saveOrder'), pr = id('savePrintOrderBtn');
  set($('.cx-s', dock), I.save + '<span>' + (e0 ? L('Aggiorna', 'حدّث') : L('Salva', 'احفظ')) + '</span>'); set($('.cx-p', dock), I.print + '<span>' + L('Salva e<br>stampa', 'احفظ<br>واطبع') + '</span>');
  $('.cx-s', dock).disabled = !n || !!(sv && sv.disabled); $('.cx-p', dock).disabled = !n || !!(pr && pr.disabled); H.classList.toggle('bp-cx-edit', e0); H.classList.toggle('bp-cx-empty', !n);
  var om = id('orderMsg'); if(om) om.classList.toggle('cx-e', !om.textContent.trim());
  size();
 }
 /* ---------- الأصناف ---------- */
 /* b38.452: بيتزا بأكتر من طعم = كل طعم في سطره وتحته تعديلاته، بدل سطر طويل بأقواس */
 function gus(nm){
  var g = null; try{ g = bpGustiInfo(nm); }catch(e){} if(!g || !g.parts || g.parts.length < 2) return ''; var f = {2: '½', 3: '⅓', 4: '¼'}[g.parts.length] || '·';
  return '<span class="cx-gs">' + g.parts.map(function(p, i){ var m = (g.mods && g.mods[i]) || []; return '<span class="g"><i>' + f + '</i><span><b><bdi>' + esc(p) + '</bdi></b>' + (m.length ? '<span class="m">' + m.map(function(t){ t = String(t).trim(); var c = /^senza\s/i.test(t) && !/^senza (glutine|lattosio)/i.test(t) ? 'r' : (/^\+/.test(t) ? 'a' : 'q'); return '<em class="' + c + '"><bdi>' + esc(t.replace(/^\+\s*/, '+ ').replace(/^senza/, 'Senza')) + '</bdi></em>'; }).join('') + '</span>' : '') + '</span></span>'; }).join('') + '</span>';
 }
 function photo(it){ var p = null; try{ p = getActiveMenu().filter(function(x){ return String(x.id) === String(it.menu_id); })[0] || (typeof bpRcFindProd === 'function' ? bpRcFindProd(it.name) : null); return p && window.bpPhotoSrc ? bpPhotoSrc(p) || '' : ''; }catch(e){ return ''; } }
 function rows(){
  if(!H.classList.contains('bp-cx')) return; var box = id('cart'); if(!box) return; var R = $$(':scope>.cartrow', box), K = []; cart.forEach(function(v, k){ K.push([k, v]); }); if(R.length !== K.length) return;
  var n = K.length; size(); var first = !known, now = {};
  R.forEach(function(r){
   var i = r.hasAttribute('data-bpk') ? Number(r.getAttribute('data-bpk')) : R.indexOf(r), e = K[i]; if(!e || r.__cx) return; r.__cx = 1; var k = e[0], it = e[1], A = r.children[0]; r.__k = k; now[k] = it.qty; r.classList.add('cx-row');
   var src = photo(it), ph = document.createElement('span'); ph.className = 'cx-ph'; ph.innerHTML = src ? '<img alt="" loading="lazy" decoding="async" src="' + esc(src) + '">' : '<u>' + (/bev|drink|bibit/i.test(it.category || '') ? '🥤' : (/pizz/i.test(it.category || '') ? '🍕' : '🍽️')) + '</u>'; r.insertBefore(ph, A);
   var im = $('img', ph); if(im) im.onerror = function(){ ph.innerHTML = '<u>🍽️</u>'; };
   var gh = gus(it.name), st0 = gh && A.querySelector(':scope>strong'); if(st0) st0.innerHTML = gh; $$('span', A).forEach(function(x){ var t0 = x.textContent; if(x.querySelector('button,img') || !/^\s*(🌿\s*)?(➕|\+)\s*/.test(t0)) return; var t = t0.replace(/^\s*(🌿\s*)?(➕|\+)\s*/, '').trim(), f = / (?:fuori|in) cottura$/i.test(t); try{ if(f || bpIsPrepNote(t) || /^doppi[oaei]?\s/i.test(t)){ x.textContent = t; x.style.setProperty('background', '#fdeec4', 'important'); x.style.setProperty('color', '#5c3d00', 'important'); } }catch(e){} });
   A.classList.add('cx-a'); var pill = A.querySelector(':scope>.pill'); if(pill && /^normale$/i.test(pill.textContent.trim())) pill.classList.add('cx-n');
   var md = document.createElement('div'); md.className = 'cx-md'; if(it.qty > 1) md.innerHTML = '<span class="cx-u">' + it.qty + ' × ' + eu(it.price).replace(' €', '') + '</span>';
   [].slice.call(A.children).forEach(function(c){ if(/^(STRONG)$/.test(c.tagName) || c.classList.contains('muted') || c.classList.contains('cart-mods') || c.classList.contains('p-ing-badges') || c === pill) return; md.appendChild(c); });
   var ac = A.querySelector('.cart-mods'); A.insertBefore(md, ac || null);
   if(window.bpMenuLike && bpMenuLike(it)){ var dk = document.createElement('button'), di = bpDrinkInfo(it.drink); dk.type = 'button'; dk.className = 'cx-dk' + (it.drink && it.drink !== 'Coca' ? ' ch' : ''); dk.setAttribute('data-noar', '1'); dk.innerHTML = (di.src ? '<img alt="" src="' + esc(di.src) + '">' : '<u>🥤</u>') + '<bdi>' + esc(di.v) + '</bdi><i>' + L('cambia', 'كامبيا') + '</i>'; A.insertBefore(dk, ac || null); }
   if(!first && known[k] == null) r.classList.add('cx-new'); else if(!first && known[k] !== it.qty) r.classList.add('cx-hop');
  });
  K.forEach(function(e){ now[e[0]] = e[1].qty; }); known = now; addBox(box); setTimeout(paint, 0);
 }
 /* البرنامج عليه تصغير عام (70% مثلاً): السلة ترجع لحجمها الحقيقي، وحجم الخط من «Vista» بيزوّد أو يقلّل */
 function zoom(){ var P = $('#newTab>.grid>section.panel:nth-child(2)'); if(!P) return; if(!live()){ if(P.style.zoom) P.style.zoom = ''; return; } var o = P.parentNode, z = o.currentCSSZoom || (o.offsetWidth ? o.getBoundingClientRect().width / o.offsetWidth : 1) || 1, f = 'm'; try{ f = (JSON.parse(localStorage.getItem('bp_cp_cfg') || '{}') || {}).fs || 'm'; }catch(e){} var v = String(Math.round(({s: .9, m: 1, l: 1.12}[f] || 1) / z * 1000) / 1000); if(P.style.zoom !== v) P.style.zoom = v; }
 /* المقاس على قد المساحة: قليل = كبير وواضح، كتير = يصغر عشان كله يبان */
 function size(){ var box = id('cart'), m = id('p64Mid'), n = 0; try{ n = cart.size; }catch(e){} if(!box || !m || !n) return; var a = (m.clientHeight - 60) / n, z = a >= 98 ? 'l' : (a >= 78 ? 'm' : 's'); if(m.clientHeight > 80 && box.getAttribute('data-cx-size') !== z) box.setAttribute('data-cx-size', z); }
 /* إضافة صنف من جوه السلة */
 function norm(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
 function menu(){ try{ return getActiveMenu().filter(function(p){ return !outOf(p); }); }catch(e){ return []; } }
 function outOf(p){ try{ if(window.bpEsaurito && bpEsaurito(p)) return true; }catch(e){} return p.active === false; }
 var topC = null, topAt = 0;
 function tops(){
  if(topC && topC.length && Date.now() - topAt < 60000) return topC; var c = {}, M = menu(), by = {}; M.forEach(function(p){ by[norm(p.name)] = p; });
  try{ itemsByOrder.forEach(function(a){ (a || []).forEach(function(i){ var k = norm(String(i.product_name).replace(/\s*\(.*$/, '')); if(by[k]) c[k] = (c[k] || 0) + Number(i.quantity || 1); }); }); }catch(e){}
  var side = /bev|bibit|drink|frit|dolc|contor/i; topC = Object.keys(c).sort(function(a, b){ return c[b] - c[a]; }).map(function(k){ return by[k]; }); topC = topC.filter(function(p){ return side.test(p.category || ''); }).concat(M.filter(function(p){ return side.test(p.category || ''); })).filter(function(p, i, a){ return a.indexOf(p) === i; }).slice(0, 8); topAt = Date.now(); return topC;
 }
 function prod(p){ var s = ''; try{ s = bpPhotoSrc(p) || ''; }catch(e){} return '<button type="button" data-cxa="' + esc(p.id) + '">' + (s ? '<img alt="" loading="lazy" src="' + esc(s) + '">' : '') + '<b>' + esc(p.name) + '</b><i>' + eu(p.price_normal) + '</i></button>'; }
 function addBox(box){
  var a = id('cxAdd'); if(!a){ a = document.createElement('div'); a.id = 'cxAdd'; a.className = 'no-print'; a.setAttribute('data-noar', '1'); a.innerHTML = '<label>' + I.search + '<input type="search" autocomplete="off" enterkeyhint="done"></label><div class="cx-res"></div>'; $('input', a).addEventListener('input', function(){ q = this.value; res(); }); $('input', a).addEventListener('focus', function(){ setTimeout(function(){ a.scrollIntoView({block: 'start', behavior: 'smooth'}); }, 260); }); }
  var foc = document.activeElement === $('input', a); box.appendChild(a); $('input', a).placeholder = L('Aggiungi un prodotto…', 'ضيف صنف…'); if(foc) $('input', a).focus(); res();
 }
 function res(){
  var a = id('cxAdd'); if(!a) return; var w = norm(q).split(/\s+/).filter(Boolean), h;
  if(w.length){ var m = menu().map(function(p){ var n = norm(p.name), s = 0; w.forEach(function(x){ if(n.indexOf(x) === 0) s += 3; else if((' ' + n).indexOf(' ' + x) >= 0) s += 2; else if(n.indexOf(x) >= 0) s += 1; else s -= 50; }); return [s, p]; }).filter(function(x){ return x[0] > 0; }).sort(function(x, y){ return y[0] - x[0]; }).slice(0, 6); h = m.map(function(x){ return prod(x[1]); }).join('') || '<p>' + L('Nessun prodotto', 'مفيش صنف بالاسم ده') + '</p>'; }
  else h = tops().map(prod).join('');
  a.classList.toggle('srch', !!w.length); set($('.cx-res', a), h);
 }

 /* ---------- شيتات ---------- */
 function shut(){ if(sheet){ var s = sheet; sheet = null; s.classList.remove('in'); setTimeout(function(){ s.remove(); }, 180); return true; } return false; }
 function open(title, html, cls){ if(sheet){ sheet.remove(); sheet = null; } sheet = document.createElement('div'); sheet.className = 'cx-sh no-print ' + (cls || ''); sheet.setAttribute('data-noar', '1'); sheet.dir = L('ltr', 'rtl'); sheet.innerHTML = '<div class="cx-shb" role="dialog" aria-modal="true"><div class="cx-grab"></div><h3>' + title + '</h3>' + html + '</div>'; if(wide()){ var pr = $('#newTab>.grid>section.panel:nth-child(2)').getBoundingClientRect(); sheet.style.setProperty('--sl', Math.round(pr.left) + 'px'); sheet.style.setProperty('--sw', Math.round(pr.width) + 'px'); sheet.style.setProperty('--sb', Math.round(innerHeight - pr.bottom) + 'px'); } document.body.appendChild(sheet); requestAnimationFrame(function(){ if(sheet) sheet.classList.add('in'); }); buzz(6); }
 function big(n, D){ return '<div class="cx-big">' + $$('button', seg(n)).map(function(b){ var v = b.getAttribute('data-v'), d = D[v] || [v, v, '#555']; return '<button type="button" data-cxs="' + n + '" data-v="' + esc(v) + '" style="--k:' + d[2] + '" class="' + (b.classList.contains('on') ? 'on' : '') + '">' + (I[v] || '') + '<b>' + esc(L(d[0], d[1])) + '</b></button>'; }).join('') + '</div>'; }
 function win(k){ click($('#p64Bar [data-w="' + k + '"]')); }
 var ACT = [
  ['note', '📝', 'Note', 'ملاحظات', function(){ win('note'); }, '#p64Bar [data-w=note]'], ['extra', '➕', 'Extra e sconto', 'زيادة وخصم وتوصيل', function(){ win('extra'); }, '#p64Bar [data-w=extra]'],
  ['cash', '💶', 'Resto', 'الباقي', function(){ if(window.bpRestoUI) bpRestoUI.cart(); else win('cash'); }, '#p64Bar [data-w=cash]'], ['paid', '✅', 'Già pagato', 'مدفوع', function(){ click($('#p64Bar [data-bpcp=paid]')); }, '#p64Bar [data-bpcp=paid]'],
  ['buoni', '🎫', 'Buoni pasto', 'بونات أكل', function(){ if(window.bpBuoni) bpBuoni.cart(); }, ''],
  ['vou', '🎟️', 'Codice sconto', 'كود خصم', function(){ click($('#p64Bar [data-bpcp=vou]')); }, '#p64Bar [data-bpcp=vou]'], ['rep', '🔁', 'Ripeti un ordine', 'كرّر أوردر', function(){ click($('#p64Bar [data-bpcp=rep]')); }, '#p64Bar [data-bpcp=rep]'],
  ['plan', '🗓️', 'Piano orari', 'خطة المواعيد', function(){ click(id('bpPlanBtn')); }, '#bpPlanBtn'], ['show', '🔄', 'Mostra al cliente', 'وريها للزبون', function(){ showCust(); }, ''],
  ['solo', '🧍', 'Da solo', 'لوحدي', function(){ click($('#bpSoloBar [data-t]')); }, '#bpSoloBar [data-t]'], ['view', '🎛️', 'Vista carrello', 'شكل السلة', function(){ click(id('bpcpGear')); }, '#bpcpGear'],
  ['clr', '🧹', 'Pulisci cliente', 'امسح بيانات الزبون', function(){ try{ clearCustomerFields(); }catch(e){} }, '']
 ];
 function more(){
  var ed = editing(); open(L('Altre azioni', 'حاجات تانية'), '<div class="cx-grid">' + ACT.filter(function(a){ return (!a[5] || $(a[5])) && (a[0] !== 'vou' || (id('bpCartVou') || {}).innerHTML); }).map(function(a){ var o = a[5] && $(a[5]), on = o && (o.classList.contains('dot') || (a[0] === 'solo' && o.classList.contains('on'))); return '<button type="button" data-cxg="' + a[0] + '" class="' + (on ? 'on' : '') + '"><i>' + a[1] + '</i><b>' + L(a[2], a[3]) + '</b></button>'; }).join('') + '</div><div class="cx-end">' + (ed ? '<button type="button" data-cxg="undoedit">✖ ' + L('Annulla modifica', 'إلغاء التعديل') + '</button>' : '') + '<button type="button" class="red" data-cxg="empty"' + (count() ? '' : ' disabled') + '>🗑️ ' + L('Svuota il carrello', 'فضّي السلة') + '</button></div>');
 }
 function totals(){
  var sb = id('subtotalsBox'), t = total(), g = 0; try{ g = bpCashGiven(t); }catch(e){}
  var bn = bpBnOf(val('notes'), t), nt = bpCartNet(t), li = []; cart.forEach(function(i){ li.push('<div><span>' + i.qty + ' × ' + esc(i.name) + '</span><b>' + eu(i.price * i.qty) + '</b></div>'); });
  open(L('Totale', 'الإجمالي'), '<div class="cx-li">' + li.join('') + '</div><div class="cx-sub">' + (sb ? sb.innerHTML : '') + '</div><div class="cx-gt"><span>' + L('Totale', 'الإجمالي') + '</span><b>' + eu(t) + '</b></div>' + (bn ? '<div class="cx-re"><span>🎫 ' + L('Buoni pasto ', 'بونات ') + bn.n + ' × ' + eu(bn.v) + '</span><b>' + L('Restano ', 'فاضل ') + eu(nt) + '</b></div>' : '') + (g > nt && nt ? '<div class="cx-re"><span>' + L('Paga con ', 'هيدفع ') + eu(g) + '</span><b>' + L('Resto ', 'الباقي ') + eu(g - nt) + '</b></div>' : '') + '<div class="cx-end"><button type="button" class="go" data-cxg="show">' + I.flip + L('Gira verso il cliente', 'لفّها للزبون') + '</button></div>', 'tall');
 }
 function numpad(k){ var it = cart.get(k); if(!it) return; open(L('Quanti?', 'كام؟') + ' <small>' + esc(it.name) + '</small>', '<div class="cx-num" data-k="' + esc(k) + '">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30].map(function(n){ return '<button type="button" data-cxn="' + n + '" class="' + (it.qty === n ? 'on' : '') + '">' + n + '</button>'; }).join('') + '</div>'); }
 function showCust(){
  if(show) return; var t = total(), g = 0; try{ g = bpCashGiven(t); }catch(e){} var li = [], nmS = ''; try{ nmS = window.bpShop.cfg().name || ''; }catch(e){}
  cart.forEach(function(i){ li.push('<div><em>' + i.qty + '</em><span>' + esc(i.name) + (/^(maxi|baby)/i.test(i.size || '') ? ' ' + esc(i.size) : '') + ((i.removedIngs || []).concat(i.addedIngs || []).length ? '<small>' + esc((i.removedIngs || []).map(function(x){ return 'senza ' + x; }).concat((i.addedIngs || []).map(function(x){ return '+ ' + x; })).join(', ')) + '</small>' : '') + '</span><b>' + eu(i.price * i.qty) + '</b></div>'); });
  show = document.createElement('div'); show.id = 'cxShow'; show.className = 'no-print flip'; show.setAttribute('data-noar', '1'); show.innerHTML = '<div class="cs-in"><h2>' + esc(nmS || 'Il tuo ordine') + '</h2><div class="cs-l">' + li.join('') + '</div><div class="cs-t"><span>Totale</span><b>' + eu(t) + '</b></div>' + (g > bpCartNet(t) && bpCartNet(t) ? '<p>Resto ' + eu(g - bpCartNet(t)) + '</p>' : '') + '</div><div class="cs-b"><button type="button" data-cxg="turn">' + I.flip + L('Gira', 'لفّ') + '</button><button type="button" data-cxg="closeshow">' + L('Chiudi', 'اقفل') + '</button></div>';
  document.body.appendChild(show); try{ navigator.wakeLock.request('screen').then(function(w){ wake = w; if(!show) w.release(); }).catch(function(){}); }catch(e){}
 }
 function shutShow(){ if(!show) return false; show.remove(); show = null; try{ if(wake) wake.release(); }catch(e){} wake = null; return true; }

 /* b38.531: «Annulla modifica» جنب الحفظ: يخرج والأوردر زي ما هو. لو اتغيّرت حاجة بيسأل مرة واحدة */
 var ES = null;
 function esig(){ var a = []; try{ cart.forEach(function(i){ a.push([i.name, i.size, i.qty, i.price, i.menu ? 1 : 0, i.drink || '', (i.removedIngs || []).join(), (i.addedIngs || []).join(), i.itemNote || ''].join('~')); }); }catch(e){} return a.concat(['customer', 'phone', 'address', 'type', 'payment', 'notes', 'deliveryHour', 'cashGivenInput'].map(val)).join('|'); }
 function eno(){ try{ return editingOrderId; }catch(e){ return null; } }
 function watch(){ var n = eno(); if(n == null){ ES = null; return; } if(!ES || ES.n !== n) ES = {n: n, t: Date.now(), s: esig(), u: 0}; else if(!ES.u && Date.now() - ES.t < 1500) ES.s = esig(); }
 ['pointerdown', 'input'].forEach(function(n){ document.addEventListener(n, function(e){ if(ES && !ES.u && Date.now() - ES.t > 350 && !(e.target.closest && e.target.closest('[data-cx=annul]'))) ES.u = 1; }, true); });
 function annGo(){ var n = eno(); if(n == null) return; ES = null; shut(); cancelEditOrderMode(); H.classList.remove('p64-ticket'); buzz([10, 40, 10]); try{ switchTab('orders'); }catch(e){} try{ bpFlash('↩️ ' + L('Ordine #' + n + ' lasciato com’era', 'الأوردر #' + n + ' زي ما هو، ما اتغيّرش')); }catch(e){} }
 function annul(){ if(eno() == null) return; if(!ES || ES.n !== eno() || ES.s === esig()) return annGo(); open(L('Buttare le modifiche?', 'ترمي التعديلات؟'), '<p class="cx-anp">' + L('L’ordine #' + eno() + ' resta com’era prima.', 'الأوردر #' + eno() + ' هيفضل زي ما كان قبل التعديل.') + '</p><div class="cx-end"><button type="button" class="red" data-cxg="annok">✕ ' + L('Sì, butta', 'أيوه، ارميها') + '</button><button type="button" class="go" data-cxg="stay">' + L('Continuo a modificare', 'أكمّل التعديل') + '</button></div>'); }

 /* ---------- دوسات ---------- */
 document.addEventListener('click', function(e){
  var c = e.target.closest ? e.target : null, b; if(!c || !H.classList.contains('bp-cx')) return;
  if((b = c.closest('[data-cx]'))){
   var k = b.getAttribute('data-cx');
   if(k === 'back') click(id('p64Back')); else if(k === 'type') open(L('Tipo di ordine', 'نوع الأوردر'), big('type', TY)); else if(k === 'pay') open(L('Come paga?', 'هيدفع إزاي؟'), big('payment', PY) + (total() ? '<div class="cx-end"><button type="button" data-cxg="buoni">🎫 ' + L('Buoni pasto', 'بونات أكل (Buoni pasto)') + '</button></div>' : '') + (total() ? '<div class="cx-end"><button type="button" data-cxg="cash">💶 ' + L('Calcola il resto', 'احسب الباقي') + '</button><button type="button" data-cxg="paid">✅ ' + L('Già pagato', 'مدفوع') + '</button></div>' : ''));
   else if(k === 'time') win('time'); else if(k === 'cust') win('cust'); else if(k === 'more') more(); else if(k === 'total') totals();
   else if(k === 'annul') annul();
   else if(k === 'save'){ buzz([12, 40, 18]); saved = [Date.now(), total()]; click(id('saveOrder')); } else if(k === 'print'){ buzz([12, 40, 18]); saved = [Date.now(), total()]; click(id('savePrintOrderBtn')); }
   return;
  }
  if((b = c.closest('[data-cxs]'))){ var n = b.getAttribute('data-cxs'), v = b.getAttribute('data-v'); click($$('button', seg(n)).filter(function(x){ return x.getAttribute('data-v') === v; })[0]); buzz(10); shut(); setTimeout(paint, 60); if(n === 'type' && v === 'Consegna' && !val('address')) setTimeout(function(){ if(!sheet && live() && !$('#p64Win[data-open]')) win('cust'); }, 260); return; }
  if((b = c.closest('[data-cxg]'))){
   var g = b.getAttribute('data-cxg'); if(g === 'turn'){ show.classList.toggle('flip'); return; } if(g === 'closeshow'){ shutShow(); return; } shut(); buzz(8);
   setTimeout(function(){ if(g === 'empty') try{ doClearCart(); }catch(x){} else if(g === 'undoedit') annul(); else if(g === 'annok') annGo(); else ACT.some(function(a){ if(a[0] === g){ a[4](); return true; } }); setTimeout(paint, 80); }, 60); return;
  }
  if((b = c.closest('[data-cxn]'))){ var kk = b.parentNode.getAttribute('data-k'), it = cart.get(kk); if(it){ it.qty = Number(b.getAttribute('data-cxn')); buzz(12); renderCart(); } shut(); return; }
  if((b = c.closest('[data-cxa]'))){ var p = menu().filter(function(x){ return String(x.id) === b.getAttribute('data-cxa'); })[0]; if(p){ buzz(12); addQuick(p, 'Normale'); if(q){ q = ''; var i = $('#cxAdd input'); i.value = ''; res(); } } return; }
  if(sheet && c === sheet){ shut(); return; }
  var r = c.closest('#cart>.cx-row'); if(!r || !live()) return;
  if(c.closest('.qty button')){ buzz(c.closest('[data-inc]') ? 10 : 16); return; }
  if(c.closest('button,input,a')) return;
  buzz(6); /* الدوسة على الصف بتفتح شاشة التخصيص الموجودة (193) */
 }, false);
 /* دوسة على الصورة أو دوسة طويلة على الصف = اختيارات سريعة */
 function quick(r){
  var it = cart.get(r.__k); if(!it) return; var mb = $('.b62menu', r), n = it.qty > 1; buzz(14);
  open((gus(it.name) || esc(it.name)) + ' <small>' + it.qty + ' × ' + eu(it.price) + '</small>', '<div class="cx-qk"><button type="button" data-cxq="ed">✏️<b>' + L('Personalizza', 'خصّص') + '</b></button>' + (mb ? '<button type="button" data-cxq="menu">🍟<b>' + esc(mb.textContent.replace(/[^\wÀ-ÿ€+,. ]/g, '').replace(/\(.*$/, '').replace(/bibita.*$/, '').trim() || 'Menu') + '</b></button>' : '') + (n ? '<button type="button" data-cxq="split">✂️<b>' + L('Cambiane solo 1', 'غيّر واحدة بس') + '</b></button>' : '') + '<button type="button" data-cxq="num">🔢<b>' + L('Quanti?', 'كام واحدة؟') + '</b></button><button type="button" class="red" data-cxq="del">🗑️<b>' + L('Togli', 'شيلها') + '</b></button></div>'); sheet.__r = r;
 }
 function split(r){ var t = cart.get(r.__k); if(!t || t.qty < 2) return; t.qty--; var nk = 'sp-' + Date.now(), cp = JSON.parse(JSON.stringify(t)), E2 = []; cp.qty = 1; cart.forEach(function(v, k){ E2.push([k, v]); if(k === r.__k) E2.push([nk, cp]); }); cart.clear(); E2.forEach(function(x){ cart.set(x[0], x[1]); }); renderCart(); var nr = $$('#cart>.cx-row').filter(function(x){ return x.__k === nk; })[0]; if(nr) edit(nr); }
 function edit(r){ var s = $('.cx-a>strong', r); if(s) s.click(); }
 window.addEventListener('click', function(e){ /* window: قبل معالج 193 على document */
  if(held && Date.now() - held < 380){ held = 0; e.stopPropagation(); e.preventDefault(); return; } /* رفع الصباع بعد الدوسة الطويلة مش دوسة */
  if(!live() || !e.target.closest) return; var b = e.target.closest('[data-cxq]'), r;
  if(b && sheet){ r = sheet.__r; var a = b.getAttribute('data-cxq'); shut(); if(!r.isConnected) return; buzz(8); if(a === 'ed') edit(r); else if(a === 'menu') click($('.b62menu', r)); else if(a === 'split') split(r); else if(a === 'num') numpad(r.__k); else { try{ bpCpDel(r); }catch(x){ cart.delete(r.__k); renderCart(); } } e.stopPropagation(); return; }
  if((b = e.target.closest('#cart .cx-dk'))){ e.stopPropagation(); e.preventDefault(); buzz(8); bpDrinkAsk(b.closest('.cx-row').__k); return; }
  if((b = e.target.closest('#cart>.cx-row>.cx-ph'))){ e.stopPropagation(); quick(b.parentNode); return; }
  if((b = e.target.closest('#cart .qty strong'))){ e.stopPropagation(); numpad(b.closest('.cx-row').__k); }
 }, true);
 var held = 0, hT = 0, hx = 0, hy = 0;
 document.addEventListener('touchstart', function(e){ clearTimeout(hT); var r = live() && e.target.closest && e.target.closest('#cart>.cx-row'); if(!r || e.target.closest('button')) return; hx = e.touches[0].clientX; hy = e.touches[0].clientY; hT = setTimeout(function(){ held = Date.now(); quick(r); }, 480); }, {passive: true});
 document.addEventListener('touchmove', function(e){ if(hT && Math.abs(e.touches[0].clientX - hx) + Math.abs(e.touches[0].clientY - hy) > 9){ clearTimeout(hT); hT = 0; } }, {passive: true});
 ['touchend', 'touchcancel'].forEach(function(n){ document.addEventListener(n, function(){ clearTimeout(hT); if(held && Date.now() - held < 900) held = Date.now(); }, {passive: true}); });
 /* سحب الشيت لتحت يقفله */
 var D = null;
 document.addEventListener('touchstart', function(e){ var h = e.target.closest && e.target.closest('.cx-grab,.cx-shb>h3,.p64wt'); if(!h || !live() || e.target.closest('button')) return; var x = h.closest('.cx-shb') || id('p64Win'); D = {el: x, y: e.touches[0].clientY, d: 0}; x.style.transition = 'none'; }, {passive: true});
 document.addEventListener('touchmove', function(e){ if(!D) return; D.d = Math.max(0, e.touches[0].clientY - D.y); D.el.style.transform = 'translateY(' + D.d + 'px)'; }, {passive: true});
 function end(){ if(!D) return; var d = D; D = null; d.el.style.transition = ''; d.el.style.transform = ''; if(d.d > 90){ buzz(8); if(d.el.id === 'p64Win') click($('[data-close]', d.el)); else shut(); } }
 document.addEventListener('touchend', end); document.addEventListener('touchcancel', end);
 document.addEventListener('click', function(e){ if(e.target.id === 'cxBk'){ H.classList.remove('bpcp-vou', 'bpcp-paid'); if($('#p64Win[data-open]')) click($('#p64Win [data-close]')); } });
 /* زرار الرجوع وهو في السلة: يقفل اللي مفتوح فوقها واحدة واحدة، وبعدين يرجع للمنيو */
 function above(){
  if(shutShow() || shut()) return true; if(!live()) return false; var e, i, a = ['timePickerModal', 'cartIngModal', 'productModal'];
  if((e = id('ssRoot')) && !e.classList.contains('hidden') && e.offsetWidth){ ssClose(); return true; }
  if((e = id('pkRoot')) && !e.classList.contains('hidden')){ pkClose(); return true; }
  for(i = 0; i < a.length; i++) if((e = id(a[i])) && !e.classList.contains('hidden') && e.getClientRects().length){ e.classList.add('hidden'); return true; }
  if(H.classList.contains('bpcp-vou') || H.classList.contains('bpcp-paid')){ H.classList.remove('bpcp-vou', 'bpcp-paid'); return true; }
  if((e = $('#p64Win[data-open]'))){ click($('[data-close]', e)); return true; }
  if((e = window.__bpDynTop && window.__bpDynTop())){ var x = e.querySelector('[data-bpclose="1"].fine,.pl-x,[data-x="1"],[data-a=close],[data-close]'); if(x) x.click(); else e.remove(); return true; }
  return false;
 }
 window.__bpBack.push(function(){ if(!above()) return false; buzz(6); try{ history.pushState({rd: 1}, ''); }catch(e){} return true; });

 /* ---------- تشغيل ---------- */
 function mode(){
  var can = mq.matches || mw.matches, on = can && !off(), was = H.classList.contains('bp-cx') + '' + wide(); H.classList.toggle('bp-cx', on); H.classList.toggle('bp-cx-w', on && mw.matches); if(!on){ shut(); shutShow(); var a = id('cxAdd'); if(a) a.remove(); }
  var nb = id('cxNew'), pn = $('#newTab>.grid>section.panel:nth-child(2)'); if(nb && (on || !can)) nb.remove(); else if(!on && can && pn && !nb){ nb = document.createElement('button'); nb.type = 'button'; nb.id = 'cxNew'; nb.className = 'no-print'; nb.setAttribute('data-noar', '1'); nb.innerHTML = '<span>✨</span><b>' + L('Torna al carrello nuovo', 'ارجع للسلة الجديدة') + '</b><i>›</i>'; nb.onclick = function(e){ e.stopPropagation(); try{ localStorage.removeItem('bp_cart_ui'); }catch(x){} buzz(12); mode(); }; pn.insertBefore(nb, pn.firstChild); }
  if(on + '' + wide() !== was) try{ if(cart.size) renderCart(); }catch(e){} tick();
 }
 var lastL = null;
 function tick(){ var l = live(); if(l !== lastL){ lastL = l; H.classList.toggle('bp-cx-on', l); try{ __bpFd.sweep(); }catch(e){} try{ window.dispatchEvent(new Event('resize')); }catch(e){} if(!l){ shut(); known = null; zoom(); } } if(l){ if(!id('cxAdd') && id('cart')){ if(cart.size) rows(); else addBox(id('cart')); } if(!id('cxBk') && id('p64Mid')){ var b = document.createElement('div'); b.id = 'cxBk'; id('p64Mid').insertBefore(b, id('p64Win')); } paint(); } }
 var saved = null;
 function yes(t){ var y = document.createElement('div'); y.id = 'cxYes'; y.className = 'no-print'; y.setAttribute('data-noar', '1'); y.innerHTML = '<div><i></i><i></i><svg viewBox="0 0 52 52"><path d="M14 27l8 8 17-18"/></svg><b>' + eu(t) + '</b></div>'; document.body.appendChild(y); buzz([18, 60, 30]); setTimeout(function(){ y.remove(); }, 1150); }
 try{ bpCartAfter(function(){ if(saved && !cart.size && Date.now() - saved[0] < 15000){ var v = saved[1]; saved = null; yes(v); } if(!H.classList.contains('bp-cx')) return; rows(); if(!cart.size && id('cart')) addBox(id('cart')); setTimeout(paint, 0); }); }catch(e){ console.error('[cartx]', e); }
 try{ var mo = new MutationObserver(function(){ var l = live(); if(l !== lastL || l) tick(); }); mo.observe(H, {attributes: true, attributeFilter: ['class']}); if(id('newTab')) mo.observe(id('newTab'), {attributes: true, attributeFilter: ['class']}); }catch(e){} /* b38.439: prima del disegno, cosi' il vecchio non si vede */
 [mq, mw].forEach(function(m){ m.addEventListener ? m.addEventListener('change', mode) : m.addListener(mode); });
 setInterval(function(){ if(!document.hidden && (live() || lastL)) tick(); }, 900);
 document.addEventListener('input', function(e){ if(live() && e.target.closest && e.target.closest('#p64Win')) setTimeout(paint, 60); });
 if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mode); else mode(); setTimeout(mode, 3000);
 window.bpCartX = {paint: paint, mode: mode, show: showCust};
})();
