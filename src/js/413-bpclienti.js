/* ===== b38.467 · «الزباين»: دفتر التليفون + العملاء = دفتر واحد =====
   المصدر الوحيد: جدول customers (الاسم والرقم والعنوان) + الأوردرات (دفع كام وآخر مرة). الدوسة تفتح ملف الزبون (410).
   بيظهر في مكانين بنفس الكود: تاب العملاء، و«Rubrica» فوق أي شاشة. اختيار زبون لخانة (bpRubrica(fn)) زي ما كان.
   القديم كامل من ⋯. الرجوع على الجهاز: localStorage.bp_cl_ui2='0' */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpClienti) return; try{ if(localStorage.getItem('bp_cl_ui2') === '0') return; }catch(e){}
 function id(x){ return D.getElementById(x); }
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function key(p){if(window.bpPlatPhone&&bpPlatPhone(p))return ''; return String(p || '').replace(/\D+/g, '').replace(/^(00)?39(\d{9,10})$/, '$2'); }
 function n0(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
 function eur(n){ return (Number(n) || 0).toFixed(2).replace('.', ',').replace(',00', '') + ' €'; }
 function set(el, h){ if(el && el.__h !== h){ el.__h = h; el.innerHTML = h; } }
 function toast(t, bad){ try{ bpFlash(t, bad); }catch(e){} }
 function staff(){ return W.BP_ROLE === 'manager' || W.BP_ROLE === 'cashier'; }
 function app(n){ return /deliveroo|glovo|just\s*eat/i.test(n || ''); }
 var ROWS = null, at = 0, busy = null, RV = 0;
 /* ---------- البيانات ---------- */
 async function pages(q, max){ var o = [], f = 0, r; do{ r = await q().range(f, f + 999); if(r.error) throw r.error; o = o.concat(r.data || []); f += 1000; }while((r.data || []).length === 1000 && f < max); return o; }
 function local(){ var m = {}; try{ customerDirectory.forEach(function(c){ var k = key(c.phone); if(k.length >= 6 && !m[k]) m[k] = {k: k, n: c.name || '', p: c.phone, a: c.address || '', note: c.note || '', c: c.ordersCount || 0, t: 0, last: c.lastSeen || 0}; }); }catch(e){} return Object.keys(m).map(function(k){ return m[k]; }); }
 function load(force){
  if(busy) return busy; if(!force && ROWS && Date.now() - at < 180000) return Promise.resolve(); if(!ROWS) ROWS = local();
  busy = (async function(){
   try{
    var a = await Promise.all([pages(function(){ return sb.from('customers').select('phone_key,name,phone,address,notes,orders_count,last_seen').order('last_seen', {ascending: false}); }, 20000), pages(function(){ return sb.from('orders').select('id,phone,total,status,created_at').not('phone', 'is', null).order('id', {ascending: false}); }, 30000)]), m = {};
    a[0].forEach(function(c){ var k = c.phone_key || key(c.phone); if(k.length < 6) return; m[k] = {k: k, n: c.name || '', p: c.phone || k, a: c.address || '', note: c.notes || '', c: c.orders_count || 0, t: 0, cc: 0, last: +new Date(c.last_seen || 0) || 0}; });
    a[1].forEach(function(o){ var x = m[key(o.phone)]; if(!x || /annull/i.test(o.status || '')) return; x.t += Number(o.total) || 0; x.cc++; var t = +new Date(o.created_at); if(t > x.last) x.last = t; });
    ROWS = Object.keys(m).map(function(k){ m[k].c = Math.max(m[k].c, m[k].cc); return m[k]; }); at = Date.now();
   }catch(e){ console.warn('[clienti]', e); at = Date.now() - 150000; }
   busy = null; paintAll();
  })();
  if(W.bpCust && bpCust.review) bpCust.review().then(function(n){ RV = n; paintAll(); }, function(){});
  if(W.bpStor && bpStor.recs) bpStor.recs().then(paintAll);
  return busy;
 }
 var CP = {}; /* شكاوى مفتوحة بالرقم */
 async function comps(){ if(!staff() || typeof sb === 'undefined') return; try{ var r = await sb.from('customer_complaints').select('phone_key,status').in('status', ['open', 'compensated_pending']).limit(500), m = {}; (r.data || []).forEach(function(c){ if(c.phone_key) m[c.phone_key] = 1; }); CP = m; paintAll(); }catch(e){} }
 function ago(t){ if(!t) return ''; var d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? L('oggi', 'النهارده') : d === 1 ? L('ieri', 'امبارح') : d < 60 ? L(d + ' giorni fa', 'من ' + d + ' يوم') : L(Math.round(d / 30) + ' mesi fa', 'من ' + Math.round(d / 30) + ' شهور'); }
 function fee(x){ try{ return !!bpFeeEx.match(x.n, x.p); }catch(e){ return false; } }
 var FL = {fed: function(x){ return x.c >= 5 && !app(x.n); }, nu: function(x){ return x.c <= 1; }, away: function(x){ return x.c > 1 && !app(x.n) && x.last && Date.now() - x.last > 30 * 864e5; }, rec: function(x){ return !!CP[x.k]; }, fee: fee, app: function(x){ return app(x.n); }, due: function(x){ return !!DB.k[x.k]; }};
 var DB = {n: 0, tot: 0, k: {}}; function debts(){ try{ if(W.bpDebitoAll) DB = bpDebitoAll(); }catch(e){} }
 var NUMW = {ii: '2', due: '2', iv: '4', quattro: '4', xx: '20', venti: '20', xxiii: '23', ventitre: '23', xxiv: '24', ventiquattro: '24', xxv: '25', venticinque: '25'};
 function words(s){ return n0(s).split(/[^a-z0-9\u0621-\u064a]+/).filter(Boolean).map(function(w){ return NUMW[w] || w; }); }
 function hit(x, q){ var d = q.replace(/\D/g, ''); if(d.length >= 3 && !/[^\d\s+.\-\/()]/.test(q)) return x.k.indexOf(key(q)) >= 0; var h = words(x.n + ' ' + x.a + ' ' + x.note), w = words(q); return w.length > 0 && w.every(function(z){ return h.some(function(y){ return /^\d+$/.test(z) ? y === z || x.k.indexOf(z) >= 0 && z.length > 4 : y.indexOf(z) >= 0; }); }); }

 /* ---------- العرض ---------- */
 var HS = [], COL = ['#a93226', '#1c7a3e', '#2456b8', '#b8720a', '#5b2aa0', '#0f6b63', '#a02f6b'];
 function host(el, pick){
  var S = {el: el, kp: 0, kn: '', q: '', f: '', s: 'rec', lim: 60, pick: pick || null}; HS.push(S); el.classList.add('cbx'); el.setAttribute('data-noar', '1');
  el.innerHTML = '<div class="cb-h"></div><div class="cb-t"></div><label class="cb-q"><input type="search" autocomplete="off" enterkeyhint="search"></label><div class="cb-f"></div><div class="cb-s"></div><div class="cb-w"><div class="cb-l"></div><div class="cb-az"></div></div><div class="cb-k"></div>';
  el.querySelector('input').addEventListener('input', function(e){ S.q = e.target.value.trim(); S.kp = 0; S.lim = 60; paint(S); }); el.addEventListener('click', function(e){ tap(S, e); }); load(); comps(); paint(S); return S;
 }
 function paintAll(){ HS = HS.filter(function(S){ return S.el.isConnected; }); HS.forEach(paint); }
 function chip(S, k, t, n, cl){ return n || S.f === k ? '<button type="button" data-cb="f:' + k + '" class="' + (cl || '') + (S.f === k ? ' on' : '') + '"><span>' + t + '</span><b>' + n + '</b></button>' : ''; }
 function row(x, S){
  var c = (x.n || x.p).trim().charAt(0).toUpperCase(), tg = (x.c >= 5 && !app(x.n) ? '<em class="g">⭐</em>' : '') + (CP[x.k] ? '<em>⚠️ ' + L('reclamo', 'شكوى') + '</em>' : '') + (fee(x) ? '<em class="g">🛵 ' + L('esente', 'معفي') + '</em>' : '');
  if(DB.k[x.k]) tg = '<em>🕓 ' + L('da pagare', 'عليه فلوس') + '</em>' + tg;
  return '<div class="cb-r"><button type="button" class="o" data-cb="c:' + x.k + '"><span class="av" style="background:' + (app(x.n) ? '#0f8a86' : COL[c.charCodeAt(0) % COL.length]) + '">' + (app(x.n) ? '📲' : E(c)) + '</span><span class="m"><b>' + bd(x.n || x.p) + '</b><small>' + (x.a ? bd(x.a.split(',')[0]) : bd(x.p)) + '</small><small class="l">' + (S.s === 'top' && x.t ? eur(x.t) : x.c + ' ' + L(x.c === 1 ? 'ordine' : 'ordini', 'أوردر')) + (x.last ? ' · ' + ago(x.last) : '') + '</small>' + (tg ? '<span class="tg0">' + tg + '</span>' : '') + '</span></button>' + (S.pick || app(x.n) ? '' : '<a class="cl" href="tel:' + E(x.p) + '" aria-label="' + L('Chiama ', 'اتصل بـ ') + E(x.n || x.p) + '"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.2 4h2.3l1.4 3.9-1.8 1.4a11 11 0 0 0 5.6 5.6l1.4-1.8 3.9 1.4v2.3A2.2 2.2 0 0 1 17.8 19 13 13 0 0 1 5 6.2 2.2 2.2 0 0 1 7.2 4z"/></svg></a>') + '</div>';
 }
 function let0(x){ var c = n0(x.n).charAt(0).toUpperCase(); return /[A-Z\u0621-\u064a]/.test(c) ? c : '#'; }
 function when0(t){ if(!t) return L('Mai ordinato', 'ما طلبش لسه'); var d = new Date(); d.setHours(0, 0, 0, 0); var g = Math.ceil((d - t) / 864e5); return g <= 0 ? L('Oggi', 'النهارده') : g === 1 ? L('Ieri', 'امبارح') : g < 7 ? L('Questa settimana', 'الأسبوع ده') : g < 31 ? L('Questo mese', 'الشهر ده') : L('Più di un mese fa', 'من أكتر من شهر'); }
 function paint(S){
  debts();
  var w = S.el, $ = function(c){ return w.querySelector(c); }; if(!w.offsetParent && !S.pick) return; w.dir = L('ltr', 'rtl'); var A = ROWS || [], n = function(k){ return A.filter(FL[k]).length; };
  set($('.cb-h'), '<b>' + (S.pick ? L('Scegli il cliente', 'اختار الزبون') : L('Rubrica', 'دليل التليفون')) + ' <small>' + A.length + '</small></b><button type="button" class="nw" data-cb="new">＋ ' + L('Nuovo', 'جديد') + '</button>' + (S.pick ? '' : '<button type="button" class="ib" data-cb="more" aria-label="' + L('Altro', 'المزيد') + '">⋯</button>') + (S.x ? '<button type="button" class="ib" data-cb="x" aria-label="' + L('Chiudi', 'اقفل') + '">✕</button>' : ''));
  var i = $('input'), ph = L('Nome, telefono, via', 'اسم، تليفون، شارع'); if(i.placeholder !== ph) i.placeholder = ph;
  set($('.cb-f'), chip(S, '', L('Tutti', 'الكل'), A.length) + chip(S, 'fed', '⭐ ' + L('Fedeli', 'أوفياء'), n('fed')) + chip(S, 'away', '💤 ' + L('Assenti', 'غايبين'), n('away')) + chip(S, 'due', '🕓 ' + L('Da pagare', 'عليهم فلوس'), n('due'), 'w') + chip(S, 'rec', '⚠️ ' + L('Reclami', 'شكاوى'), n('rec'), 'w') + chip(S, 'nu', '🆕 ' + L('Nuovi', 'جداد'), n('nu')) + chip(S, 'fee', '🛵 ' + L('Esenti', 'معفيين'), n('fee')) + chip(S, 'app', '📲 App', n('app')) + (RV && !S.pick ? '<button type="button" data-cb="rev" class="w"><span>🧹 ' + L('Da sistemare', 'محتاج مراجعة') + '</span><b>' + RV + '</b></button>' : ''));
  var q = S.q, l = A.filter(function(x){ return (!S.f || FL[S.f](x)) && (!q || hit(x, q)); });
  l.sort(function(a, b){ return S.s === 'az' ? (n0(a.n) || '~').localeCompare(n0(b.n) || '~') : S.s === 'top' ? (b.t - a.t) || (b.c - a.c) : b.last - a.last; });
  set($('.cb-s'), [['rec', L('Recenti', 'الأحدث')], ['top', L('Spendono di più', 'الأكتر دفع')], ['az', 'A–Z']].map(function(x){ return '<button type="button" data-cb="s:' + x[0] + '" class="' + (S.s === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '<span>' + (q || S.f ? l.length : '') + '</span>');
  var td = S.pick || q || S.f ? [] : [DB.n ? ['f:due', '<bdi dir="ltr">' + eur(DB.tot) + '</bdi>', L(DB.n + (DB.n > 1 ? ' devono pagare' : ' deve pagare'), DB.n + ' عليهم فلوس'), 'r'] : 0, n('rec') ? ['f:rec', n('rec'), L('reclami aperti', 'شكاوى مفتوحة'), 'r'] : 0, n('away') ? ['f:away', n('away'), L('non tornano più', 'بطّلوا ييجوا'), 'y'] : 0, n('fed') ? ['f:fed', n('fed'), L('clienti fedeli', 'زباين أوفياء'), 'g'] : 0].filter(Boolean);
  set($('.cb-t'), td.map(function(z){ return '<button type="button" data-cb="' + z[0] + '" class="' + z[3] + '"><b>' + z[1] + '</b><small>' + z[2] + '</small></button>'; }).join(''));
  w.classList.toggle('kp', !!S.kp); set($('.cb-k'), S.kp ? '<div class="p"><div class="n" dir="ltr"><b>' + (E(S.kn).replace(/(\d{3})(?=\d)/g, '$1 ') || '<i>' + L('Numero', 'الرقم') + '</i>') + '</b><button type="button" data-cb="kd" aria-label="' + L('Cancella', 'امسح') + '">⌫</button></div><div class="g" dir="ltr">' + '1 2 3 4 5 6 7 8 9 + 0 ✕'.split(' ').map(function(z){ return '<button type="button" data-cb="' + (z === '✕' ? 'kx' : 'k:' + z) + '"' + (z === '✕' ? ' aria-label="' + L('Chiudi', 'اقفل') + '"' : '') + '>' + z + '</button>'; }).join('') + '</div><div class="a">' + (S.kn.length > 5 ? (get(key(S.kn)) ? '<button type="button" class="s" data-cb="c:' + key(S.kn) + '">👤 ' + L('Scheda', 'ملفه') + '</button>' : '<button type="button" class="s" data-cb="new">＋ ' + L('Salva', 'احفظه') + '</button>') + (S.pick ? '' : '<a href="tel:' + E(S.kn) + '">📞 ' + L('Chiama', 'اتصل') + '</a>') : '') + '</div></div>' : '<button type="button" class="fb" data-cb="kp" aria-label="' + L('Tastiera', 'لوحة الأرقام') + '"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + [5, 12, 19].map(function(y){ return [5, 12, 19].map(function(z){ return '<circle cx="' + z + '" cy="' + y + '" r="2.1"/>'; }).join(''); }).join('') + '</svg></button>');
  var LT = S.s === 'az' && !q ? l.map(let0).filter(function(z, i, a){ return a.indexOf(z) === i; }) : []; w.classList.toggle('az', LT.length > 3); set($('.cb-az'), LT.length > 3 ? LT.map(function(z){ return '<button type="button" data-cb="z:' + E(z) + '">' + E(z) + '</button>'; }).join('') : '');
  set($('.cb-l'), (S.f === 'away' && l.length ? '<p class="no">' + L('Non ordinano da più di un mese. Apri la scheda e manda un buono con un tocco.', 'ما طلبوش من أكتر من شهر. افتح الملف وابعت كود خصم بدوسة.') + '</p>' : '') + (l.length ? (function(){ var hh = ''; return l.slice(0, S.lim).map(function(x){ var g = S.s === 'top' ? '' : S.s === 'az' ? let0(x) : when0(x.last), r = g !== hh ? '<h5 data-l="' + E(g) + '">' + E(g) + '</h5>' : ''; hh = g; return r + row(x, S); }).join(''); })() + (l.length > S.lim ? '<button type="button" class="mo" data-cb="lim">' + L('Mostra altri ', 'اعرض كمان ') + (l.length - S.lim) + '</button>' : '') : '<p class="no">' + (busy && !A.length ? L('Carico…', 'بيحمّل…') : L('Nessuno trovato', 'مفيش حد بالاسم ده')) + '</p>'));
 }
 function get(k){ return (ROWS || []).filter(function(x){ return x.k === k; })[0]; }
 function tap(S, e){
  var b = e.target.closest('[data-cb]'); if(!b) return; var a = b.getAttribute('data-cb'), k = a.split(':')[0], v = a.slice(k.length + 1), x; try{ navigator.vibrate && navigator.vibrate(8); }catch(z){}
  if(k === 'f') S.f = S.f === v ? '' : v; else if(k === 's') S.s = v; else if(k === 'kp'){ S.kp = 1; S.kn = ''; } else if(k === 'kx' || k === 'kd' || k === 'k'){ if(k === 'kx'){ S.kp = 0; S.q = ''; } else { S.kn = k === 'kd' ? S.kn.slice(0, -1) : (S.kn + v).slice(0, 16); S.q = S.kn.replace(/\D/g, '').length > 2 ? S.kn : ''; } S.lim = 60; S.el.querySelector('.cb-q input').value = S.q; }
  else if(k === 'z'){ var go = function(){ var h = [].filter.call(S.el.querySelectorAll('h5'), function(z){ return z.getAttribute('data-l') === v; })[0]; if(h) h.scrollIntoView({block: 'start'}); return !!h; }; if(!go()){ S.lim = 1e5; paint(S); go(); } return; }
  else if(k === 'lim') S.lim += 100; else if(k === 'x') return S.x();
  else if(k === 'c'){ x = get(v); if(!x) return; if(S.pick){ var f = S.pick; S.x(); try{ f({name: x.n, phone: x.p, address: x.a, note: x.note, ordersCount: x.c}); }catch(z){ console.warn(z); } return; } return bpOrdSheet.customer(x.p, x.n); }
  else if(k === 'new') return edit(null, S.q); else if(k === 'rev') return bpCust.openCheck('all'); else if(k === 'more') return more(S);
  S.lim = k === 'f' || k === 's' ? 60 : S.lim; paint(S);
 }

 /* ---------- فوق أي شاشة ---------- */
 var ov = null;
 function shut(){ if(!ov) return; ov.remove(); ov = null; D.documentElement.classList.remove('bp-os2'); }
 function open(fn){ var pk = typeof fn === 'function' ? fn : null; if(!staff()) return old && old(fn); shut(); ov = D.createElement('div'); ov.id = 'bpClO'; ov.className = 'no-print' + (pk ? ' pik' : ''); ov.innerHTML = '<div></div>'; D.body.appendChild(ov); D.documentElement.classList.add('bp-os2'); var S = host(ov.firstChild, pk); S.x = shut; paint(S); }
 /* ---------- ⋯ ---------- */
 function hd(t, s){ return '<div class="ti0"><b>' + t + '</b><small>' + (s || '') + '</small></div>'; }
 function more(S){
  bpOrdSheet.push({v: 'x', html: function(){ var t = function(a, i, n){ return '<button type="button" class="ti" data-os-a="' + a + '"><i>' + i + '</i><b>' + n + '</b></button>'; }; return [hd('👥 ' + L('Strumenti clienti', 'أدوات الزباين')), '<div class="tg">' + t('fee', '🛵', L('Consegna gratis', 'معفيين من التوصيل')) + t('chk', '🧹', L('Controllo dati', 'مراجعة البيانات')) + t('imp', '⬆️', L('Importa', 'استيراد')) + (W.BP_ROLE === 'manager' ? t('exp', '⬇️', L('Esporta', 'تصدير')) : '') + t('rvw', '⭐', L('Chiedi i voti', 'حملة التقييم')) + t('cc', '⚠️', L('Reclami', 'الشكاوى')) + t('syn', '🔄', L('Aggiorna', 'تحديث')) + t('old', '📒', L('Vista di prima', 'العرض القديم')) + '</div>']; },
   tap: function(a){ if(['fee', 'chk', 'imp', 'exp', 'rvw', 'cc', 'syn', 'old'].indexOf(a) < 0) return false; bpOrdSheet.close();
    if(a === 'fee') bpFeeEx.open(); else if(a === 'chk') bpCust.openCheck('home'); else if(a === 'cc') bpCcAdm('all'); else if(a === 'rvw') bpReviewCampaign.open(); else if(a === 'syn') load(true).then(function(){ toast('✅ ' + L('Aggiornato', 'اتحدّث')); });
    else if(a === 'exp') bpRubricaTools.exportCsv(); else { shut(); old(); if(a === 'imp') setTimeout(function(){ var b = D.querySelector('#rbOv [data-a=imp]'); if(b) b.click(); }, 200); } }});
 }
 /* ---------- إضافة / تعديل: نفس حفظ الدفتر القديم (فحص التعارض والمكرر) ---------- */
 function edit(c, q){
  var d = String(q || '').replace(/\D/g, ''), f = c ? {n: c.name || '', p: c.phone || '', a: c.address || '', t: c.note || ''} : {n: d.length >= 6 ? '' : q || '', p: d.length >= 6 ? d : '', a: '', t: ''};
  function fl(k, t, m){ return '<label class="fl"><span>' + t + '</span><input data-ed="' + k + '" value="' + E(f[k]) + '"' + (m ? ' type="tel" dir="ltr"' : '') + '></label>'; }
  bpOrdSheet.push({v: 'x', html: function(){ return [hd(c ? '✏️ ' + bd(c.name || c.phone) : '＋ ' + L('Nuovo cliente', 'زبون جديد')), fl('n', L('Nome o citofono', 'الاسم أو الجرس')) + fl('p', L('Telefono', 'التليفون'), 1) + fl('a', L('Via e numero', 'الشارع والرقم')) + fl('t', L('Nota', 'ملاحظة')) + '<button type="button" class="go" data-os-a="ok">💾 ' + L('Salva', 'احفظ') + '</button>']; },
   after: function(bx){ [].forEach.call(bx.querySelectorAll('[data-ed]'), function(i){ if(i.__on) return; i.__on = 1; i.addEventListener('input', function(){ f[i.getAttribute('data-ed')] = i.value; }); }); },
   tap: function(a, z, b){ if(a !== 'ok') return false; if(key(f.p).length < 6){ toast(L('Serve il telefono', 'لازم رقم التليفون'), true); return; } if(!W.bpCust || !bpCust.ready){ toast(L('Serve internet', 'لازم نت'), true); return; }
    b.disabled = true; Promise.resolve(bpCust.formSave(c, !c, {n: f.n.trim(), p: f.p.trim(), a: f.a.trim(), t: f.t.trim()}, function(){ at = 0; load(true); bpOrdSheet.back(); if(!c) bpOrdSheet.customer(f.p.trim(), f.n.trim()); else bpOrdSheet.reloadCustomer(f.n.trim(), f.p.trim()); })).then(function(){ b.disabled = false; }, function(){ b.disabled = false; }); }});
 }
 function order(c){ bpOrdSheet.close(); shut(); bpRubricaTools.use(c); }
 function feeToggle(n, p){ var x = null; try{ x = bpFeeEx.match(n, p); }catch(e){} if(x){ if(!confirm(L('Togliere la consegna gratis a ', 'تشيل الإعفاء من التوصيل لـ ') + (n || p) + L('?', '؟'))) return; bpFeeEx.remove(x.k); toast('✅'); } else { var m = bpFeeEx.add(n, p); if(m) return toast(m, true); toast('🛵 ' + L('Consegna gratis attiva', 'بقى معفي من التوصيل')); } bpOrdSheet.draw(); paintAll(); }

 /* ---------- الربط ---------- */
 var old = W.bpRubrica; W.bpRubrica = open;
 function tab(){ var t = id('loyaltyTab'), b = id('bpCl'); if(!t || t.classList.contains('hidden') || !staff() || !W.bpOrdSheet) return; if(!b){ b = D.createElement('div'); b.id = 'bpCl'; b.className = 'no-print'; t.insertBefore(b, t.firstChild); t.classList.add('cl-on'); host(b); } else { load(); paintAll(); } }
 W.__bpBack && W.__bpBack.push(function(){ if(!ov || id('bpOs') || D.querySelector('.bpcu-ov')) return false; shut(); try{ history.pushState({rd: 1}, ''); }catch(e){} return true; });
 if(typeof bpAddTabLayer === 'function') bpAddTabLayer(141, function(t, next){ var r = next(t); if(t === 'loyalty') try{ tab(); }catch(e){} return r; }); /* b38.556: من غير ما القديمة تبان لحظة */
 D.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('[data-tab],#bpNav')) setTimeout(tab, 40); }); setInterval(function(){ if(!D.hidden) tab(); }, 1500);
 W.bpClienti = {open: open, edit: edit, order: order, fee: fee, feeToggle: feeToggle, reload: function(){ return load(true); }};
})();
