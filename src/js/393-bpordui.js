/* ===== b38.431 · Ordini على الموبايل: صفين بس + لوحة Filtri · زرار عايم واحد (🎧 لوحده) =====
   طبقة فوق الفلاتر القديمة: الأزرار الأصلية موجودة في الصفحة ومخفية، والواجهة الجديدة بتدوس عليها. التابلت زي ما هو.
   الرجوع للشكل القديم على الجهاز: localStorage.bp_ord_ui='0'. */
(function(){
 'use strict';
 if(window.__bpOu) return; window.__bpOu = 1;
 var R = document.documentElement, mq = window.matchMedia('(max-width:820px)');
 function off(){ try{ return localStorage.getItem('bp_ord_ui') === '0'; }catch(e){ return false; } }
 function mode(){ R.classList.toggle('bp-ou', mq.matches && !off()); }
 mode(); (mq.addEventListener ? mq.addEventListener('change', mode) : mq.addListener(mode));
 function live(){ return R.classList.contains('bp-ou'); }
 function $(s, r){ return (r || document).querySelector(s); }
 function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
 function L(it, ar){ return window.bpL ? bpL(it, ar) : it; }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function set(el, h){ if(el && el.__h !== h){ el.__h = h; el.innerHTML = h; } }
 function T(){ return document.getElementById('ordersTab'); }
 function vis(){ var t = T(); return !!t && !t.classList.contains('hidden'); }
 var I = {
  search:'<path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4"/>', tune:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  sync:'<path d="M20 11a8 8 0 0 0-14.5-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14.5 4l1.5-2M20 20v-5h-5"/>', dots:'<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  moto:'<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 17h6l2-7h-3M12 6h3l2 4M4 11h6l2 6"/>', bag:'<path d="M6 8h12l1 12H5L6 8zM9 8a3 3 0 0 1 6 0"/>', table:'<path d="M7 3v7a2 2 0 0 1-4 0V3M5 12v9M17 3c-2 0-3 3-3 6s1 4 3 4v8V3z"/>',
  fire:'<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z"/>'
 };
 function ic(n){ return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + I[n] + '</svg>'; }

 /* ---------- قراءة الحالة من الأزرار الأصلية ---------- */
 function label(b){ var c = b.cloneNode(true); $$('.bpf-n,small,.badge-count,.uxi,svg', c).forEach(function(x){ x.remove(); }); return c.textContent.replace(/\s+/g, ' ').trim(); }
 function type(){ var b = $('#bpfBar_ordini [data-f].on'); return b ? b.getAttribute('data-f') : 'all'; }
 function num(f){ var b = $('#bpfBar_ordini [data-f="' + f + '"] .bpf-n'); return b ? Number(b.textContent) || 0 : 0; }
 function stBtns(){ return $$('#statusFilters button'); }
 function stNow(){ try{ return statusFilter; }catch(e){ return 'Tutti'; } }
 var ST = ['Tutti','Urgenti','Nuovo','In preparazione','Pronto','In consegna','Prenotati'];
 function stN(i){ var b = stBtns()[i], n = b && $('.badge-count', b); return n ? Number(n.textContent) || 0 : 0; }
 function shift(){ var b = $('#bpShiftBar button.on'); return b ? b.getAttribute('data-v') : ''; }
 function grouped(){ var b = $('#bpfBar_ordini [data-grp]'); return !!b && b.classList.contains('on'); }
 function sort(){ if(grouped()) return 'via'; try{ return openOrdersSortMode === 'created' ? 'ins' : 'ora'; }catch(e){ return 'ora'; } }
 function q(){ var i = $('#bpfBar_ordini .bpf-street'); return i ? i.value : ''; }
 function frozen(){ try{ return ScreenFreeze.isFrozen(); }catch(e){ return false; } }
 function outN(){ try{ return (orders || []).filter(function(o){ return normStatus(o.status) === 'In consegna'; }).length; }catch(e){ return 0; } }
 var NM = {morning:function(){ return L('Mattina','الصبح'); }, evening:function(){ return L('Sera','بالليل'); }, all:function(){ return L('Tutto il giorno','اليوم كله'); }};
 var SN = {'Tutti':function(){ return L('Tutti','الكل'); }, 'Urgenti':function(){ return L('Urgenti','مستعجل'); }, 'Nuovo':function(){ return L('Nuovi','جديد'); }, 'In preparazione':function(){ return L('In preparazione','بيتحضّر'); }, 'Pronto':function(){ return L('Pronti','جاهز'); }, 'In consegna':function(){ return L('In consegna','في الطريق'); }, 'Prenotati':function(){ return L('Prenotati','محجوز'); }};
 var SO = {ora:function(){ return L('Orario','الميعاد'); }, ins:function(){ return L('Inserimento','وقت الإدخال'); }, via:function(){ return L('Via','الشارع'); }};

 /* ---------- الأوامر ---------- */
 function click(b){ if(b) b.click(); }
 function setType(f){ click($('#bpfBar_ordini [data-f="' + f + '"]')); }
 function setSt(s){ try{ statusFilter = s; renderOrders(); }catch(e){} }
 /* b38.432: حالة الفلتر والترتيب يفضلوا بعد الريفريش والتحديث */
 var MK = 'bp_ou_state';
 function keep(){ if(!live() || !keep.on) return; try{ localStorage.setItem(MK, JSON.stringify({st: stNow(), so: openOrdersSortMode})); }catch(e){} }
 function restore(){ if(keep.on || !document.getElementById('sortTimeBtn')) return; keep.on = 1; try{ var s = JSON.parse(localStorage.getItem(MK) || 'null'); if(!s) return; if(s.so === 'created') setOpenOrdersSort('created'); if(ST.indexOf(s.st) > 0) setSt(s.st); }catch(e){} }
 function setSort(s){ if(grouped() !== (s === 'via')) click($('#bpfBar_ordini [data-grp]')); try{ setOpenOrdersSort(s === 'ins' ? 'created' : 'time'); }catch(e){} }
 function setQ(v){ var i = $('#bpfBar_ordini .bpf-street'); if(!i) return; i.value = v; i.dispatchEvent(new Event('input', {bubbles:true})); }
 /* الفلاتر المكررة القديمة لازم تفضل على «الكل» عشان أوردر ما يستخباش من غير ما يبان */
 function neutral(){
  var c = $$('#opsChips .ops-chip'); if(c.length >= 7){ if(!c[0].classList.contains('on')) c[0].click(); c = $$('#opsChips .ops-chip'); if(c[4] && !c[4].classList.contains('on')) c[4].click(); }
  var k = $('#ocfKinds [data-kind].on'); if(k) k.click();
 }

 /* ---------- الصفين + اللوحة ---------- */
 var sheet = null;
 function build(){
  var t = T(); if(!t) return null; var w = document.getElementById('bpOu');
  if(!w){
   w = document.createElement('div'); w.id = 'bpOu'; w.className = 'no-print'; w.setAttribute('data-noar', '1');
   w.innerHTML = '<div class="ou-1"><label class="ou-q">' + ic('search') + '<input type="search" id="bpOuQ" autocomplete="off" enterkeyhint="search"></label><button type="button" class="ou-f" data-ou="sheet"></button><button type="button" class="ou-i" data-ou="sync">' + ic('sync') + '</button><button type="button" class="ou-i" data-ou="more">' + ic('dots') + '</button></div><div class="ou-2"></div><div class="ou-3"></div>';
   t.insertBefore(w, t.firstChild);
   $('#bpOuQ', w).addEventListener('input', function(e){ setQ(e.target.value); paint(); });
  }
  return w;
 }
 function active(){
  var a = [], s = stNow();
  if(shift() && shift() !== 'all') a.push(['shift', NM[shift()](), 0]);
  if(s !== 'Tutti' && s !== 'Urgenti' && SN[s]) a.push(['st', SN[s](), 1]);
  if(sort() !== 'ora') a.push(['sort', L('Per ','بـ') + SO[sort()](), 1]);
  if(frozen()) a.push(['frz', L('Schermo bloccato','الشاشة مثبّتة'), 1]);
  return a;
 }
 function paint(){
  if(!live()) return; var w = build(); if(!w) return; restore(); keep(); var t = T();
  var ty = type(), urg = stNow() === 'Urgenti', act = active(), n = act.filter(function(x){ return x[2]; }).length;
  var i = $('#bpOuQ', w), ph = L('Cerca','دوّر'); if(i.placeholder !== ph) i.placeholder = ph; if(!i.title) i.title = 'Nome, via, telefono, numero'; if(document.activeElement !== i && i.value !== q()) i.value = q();
  set($('.ou-f', w), ic('tune') + '<span>' + L('Filtri','فلاتر') + '</span>' + (n ? '<em>' + n + '</em>' : ''));
  var more = R.classList.contains('bp-om-open'); $('[data-ou="more"]', w).classList.toggle('on', more); $('[data-ou="more"]', w).setAttribute('aria-label', L('Altro','المزيد')); $('[data-ou="sync"]', w).setAttribute('aria-label', L('Aggiorna','تحديث'));
  function ch(f, icn, tx, cnt, on, cls){ return '<button type="button" class="' + (cls || '') + (on ? ' on' : '') + '" data-ou="' + f + '" aria-pressed="' + !!on + '" aria-label="' + tx + '">' + (icn ? ic(icn) : '') + (f === 't:all' ? '<span>' + tx + '</span>' : '') + '<b>' + cnt + '</b></button>'; }
  set($('.ou-2', w), ch('t:all', '', L('Tutti','الكل'), num('all'), ty === 'all') + ch('t:domicilio', 'moto', L('Consegne','توصيل'), num('domicilio'), ty === 'domicilio', 'k-d') + ch('t:ritiro', 'bag', L('Asporto','استلام'), num('ritiro'), ty === 'ritiro', 'k-r') + ch('t:tavolo', 'table', L('Tavolo','طاولة'), num('tavolo'), ty === 'tavolo', 'k-t') + ch('urg', 'fire', L('Urgenti','مستعجل'), stN(1), urg, 'k-u' + (stN(1) ? ' hot' : '')));
  var nm = {domicilio:L('Consegne','توصيل'), ritiro:L('Asporto','استلام'), tavolo:L('Tavolo','طاولة')}[ty];
  set($('.ou-3', w), (nm ? '<button type="button" data-ou="t:all">' + nm + ' <i>✕</i></button>' : '') + (urg ? '<button type="button" data-ou="urg">' + L('Urgenti','مستعجل') + ' <i>✕</i></button>' : '') + act.map(function(a){ return '<button type="button" data-ou="x:' + a[0] + '">' + a[1] + ' <i>✕</i></button>'; }).join(''));
  t.classList.toggle('ou-giri', ty === 'domicilio' || (ty === 'all' && outN() > 0));
  t.classList.toggle('ou-frz', frozen());
  if(sheet) drawSheet();
 }
 function drawSheet(){
  var s = stNow(), so = sort(), sh = shift();
  function row(t, l){ return '<h4>' + t + '</h4><div class="os-r">' + l.join('') + '</div>'; }
  function b(k, t, on, n){ return '<button type="button" data-ou="' + k + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + !!on + '">' + t + (n == null ? '' : ' <b>' + n + '</b>') + '</button>'; }
  var shown = $$('#openOrders>.order').filter(function(c){ return c.offsetParent !== null || getComputedStyle(c).display !== 'none'; }).length;
  sheet.dir = L('ltr','rtl');
  set($('.os-b', sheet), '<div class="os-h"><b>' + L('Filtri','الفلاتر') + '</b><button type="button" data-ou="close" aria-label="' + L('Chiudi','اقفل') + '">✕</button></div>'
   + row(L('Turno','الوردية'), ['morning','evening','all'].map(function(v){ return b('s:' + v, NM[v](), sh === v); }))
   + row(L('Stato','الحالة'), ST.map(function(v, i){ return b('c:' + v, SN[v](), s === v, stN(i)); }))
   + row(L('Ordina per','الترتيب'), ['ora','ins','via'].map(function(v){ return b('o:' + v, SO[v](), so === v); }))
   + '<div class="os-f"><button type="button" data-ou="reset">' + L('Azzera','امسح الكل') + '</button><button type="button" class="go" data-ou="close">' + L('Mostra ' + shown + (shown === 1 ? ' ordine' : ' ordini'), 'اعرض ' + shown + ' أوردر') + '</button></div>');
 }
 function openSheet(){ if(sheet) return; sheet = document.createElement('div'); sheet.id = 'bpOuSheet'; sheet.className = 'no-print'; sheet.setAttribute('data-noar', '1'); sheet.innerHTML = '<div class="os-b" role="dialog" aria-modal="true"></div>'; sheet.addEventListener('click', function(e){ if(e.target === sheet) closeSheet(); }); document.body.appendChild(sheet); drawSheet(); }
 function closeSheet(){ if(sheet) sheet.remove(); sheet = null; }
 document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-ou]'); if(!b) return; e.preventDefault(); var a = b.getAttribute('data-ou'), v = a.slice(2);
  if(a === 'sheet') openSheet();
  else if(a === 'close') closeSheet();
  else if(a === 'sync'){ b.classList.remove('spin'); void b.offsetWidth; b.classList.add('spin'); try{ loadOrders(); }catch(x){} }
  else if(a === 'more') click(document.getElementById('bpOrdMoreBtn'));
  else if(a === 'urg') setSt(stNow() === 'Urgenti' ? 'Tutti' : 'Urgenti');
  else if(a === 'reset'){ setType('all'); setSt('Tutti'); setSort('ora'); setQ(''); }
  else if(a === 'x:shift') click($('#bpShiftBar [data-v="all"]'));
  else if(a === 'x:st') setSt('Tutti');
  else if(a === 'x:sort') setSort('ora');
  else if(a === 'x:frz'){ try{ ScreenFreeze.unfreeze(); }catch(x){} }
  else if(a.indexOf('t:') === 0) setType(type() === v ? 'all' : v);
  else if(a.indexOf('s:') === 0) click($('#bpShiftBar [data-v="' + v + '"]'));
  else if(a.indexOf('c:') === 0) setSt(v);
  else if(a.indexOf('o:') === 0) setSort(v);
  setTimeout(paint, 30);
 });
 try{ __renderOrdersHooks.push(function(){ setTimeout(paint, 0); }); }catch(e){}

 /* ---------- الزرار العايم الواحد ---------- */
 var hub = null, menu = null;
 var ITEMS = [
  ['bpCtr', '🎧', function(b){ return b.classList.contains('on') ? L('Ferma la registrazione','اقفل التسجيل') : L('Registra il cliente','سجّل الزبون'); }],
  ['bpCarBtn', '🚗', function(){ return L('Modalità auto','وضع العربية'); }],
  ['bpShopVoiceBtn', '🔔', function(b){ return b.textContent === '🔔' ? L('Voce negozio: accesa','صوت المحل: شغال') : L('Voce negozio: spenta','صوت المحل: مقفول'); }],
  ['bpShiftBtn', '👥', function(){ return L('Chi lavora oggi','مين شغال النهاردة'); }],
  ['bpGuideFab', '📖', function(){ return L('Guida','الدليل'); }]
 ];
 function there(id){ var b = document.getElementById(id); return b && !b.hidden && b.style.display !== 'none' ? b : null; }
 function side(){ var r = hub.getBoundingClientRect(); return r.left + r.width / 2 < innerWidth / 2 ? 'L' : 'R'; }
 function closeMenu(){ if(menu) menu.remove(); menu = null; if(hub){ hub.classList.remove('open'); hub.setAttribute('aria-expanded', 'false'); } }
 function openMenu(){
  menu = document.createElement('div'); menu.id = 'bpQkMenu'; menu.className = 'no-print'; menu.setAttribute('data-noar', '1'); menu.dir = L('ltr','rtl');
  menu.innerHTML = ITEMS.map(function(x){ var b = there(x[0]); return b ? '<button type="button" data-hub="' + x[0] + '"><i>' + (x[0] === 'bpShopVoiceBtn' ? b.textContent : x[1]) + '</i>' + esc(x[2](b)) + '</button>' : ''; }).join('')
   + '<button type="button" data-hub="flip" class="fl"><i>↔️</i>' + (side() === 'R' ? L('Sposta tutto a sinistra','انقلهم للشمال') : L('Sposta tutto a destra','انقلهم لليمين')) + '</button><small>' + L('Tieni premuto un pulsante per spostarlo','دوسة طويلة على أي زرار تحرّكه') + '</small>';
  document.body.appendChild(menu); hub.classList.add('open'); hub.setAttribute('aria-expanded', 'true');
  var r = hub.getBoundingClientRect(), h = menu.offsetHeight, w = menu.offsetWidth, top = r.top - h - 10; if(top < 8) top = Math.min(innerHeight - h - 8, r.bottom + 10);
  menu.style.top = Math.max(8, top) + 'px'; menu.style.left = Math.max(8, Math.min(innerWidth - w - 8, side() === 'R' ? r.right - w : r.left)) + 'px';
 }
 function mountHub(){
  if(!hub){
   hub = document.createElement('button'); hub.id = 'bpQk'; hub.type = 'button'; hub.className = 'no-print'; hub.setAttribute('data-noar', '1'); hub.setAttribute('aria-label', 'Menu rapido'); hub.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
   hub.onclick = function(){ if(menu) closeMenu(); else openMenu(); }; document.body.appendChild(hub);
  }
  var a = document.getElementById('app'), show = live() && !!a && !a.classList.contains('hidden') && ITEMS.some(function(x){ return there(x[0]); });
  if(hub.hidden === show){ hub.hidden = !show; if(!show) closeMenu(); }
  R.classList.toggle('bp-qk', show);
 }
 document.addEventListener('click', function(e){
  if(!menu) return; var b = e.target.closest('[data-hub]');
  if(b){ var id = b.getAttribute('data-hub'); if(id === 'flip'){ try{ __bpFd.flip(side() === 'R' ? 'L' : 'R'); }catch(x){} closeMenu(); return; } closeMenu(); var o = document.getElementById(id); if(o){ o.__tk = 0; o.click(); } return; }
  if(!e.target.closest('#bpQk')) closeMenu();
 });
 /* «تراجع» يظهر بس لو فيه حاجة تترجع أو أوردر متعلّق */
 function undo(){ var b = document.getElementById('bpUR'); if(!b) return; var any = $$('button:not(.bpURt)', b).some(function(x){ return !x.disabled && x.style.display !== 'none'; }); b.classList.toggle('ou-none', live() && !any); }

 var n0 = 0;
 function tick(){ if(document.hidden) return; mountHub(); if(!live()){ closeSheet(); return; } undo(); if(vis()){ if(n0++ < 3) neutral(); paint(); } }
 setInterval(tick, 700);
 document.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('[data-tab]')){ closeSheet(); setTimeout(tick, 60); } }, true);
 if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
})();
