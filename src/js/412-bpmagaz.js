/* ===== b38.466 · «المخزن»: المخزون + المشتريات + قفلة المساء في مكان واحد =====
   فوق: ناقص إيه + 4 زراير. تحت: صفوف. دوسة على الصنف / الفاتورة / المورد = شاشته (نفس شاشة الأوردر bpOrdSheet)، ومنها لأي شاشة تانية وترجع.
   الحساب كله في مكانه القديم (059.12 المخزون، 059.18 المشتريات، 409 الجرد، stock_apply على السيرفر). هنا عرض ودوسات بس.
   الصفحة القديمة كاملة من ⋯ «العرض القديم». الرجوع على الجهاز: localStorage.bp_mg_ui='0' */
(function(){
 'use strict';
 var D = document, W = window, R = D.documentElement; if(W.bpMagaz) return;
 try{ if(localStorage.getItem('bp_mg_ui') === '0') return; }catch(e){}
 function id(x){ return D.getElementById(x); }
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function num(v){ var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n : 0; }
 function q3(n){ return String(Math.round(num(n) * 1000) / 1000).replace('.', ','); }
 function q1(n){ n = num(n); return q3(Math.abs(n) >= 10 ? Math.round(n * 10) / 10 : Math.round(n * 100) / 100); }
 function eur(n){ return num(n).toFixed(2).replace('.', ',') + ' €'; }
 function n0(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
 function set(el, h){ if(el && el.__h !== h){ el.__h = h; el.innerHTML = h; } }
 function toast(t, bad){ try{ bpFlash(t, bad); }catch(e){} }
 function buzz(){ try{ navigator.vibrate && navigator.vibrate(8); }catch(e){} }
 function mgr(){ return W.BP_ROLE === 'manager'; }
 function inv(){ try{ return bpInvApi.list() || []; }catch(e){ return []; } }
 function byId(i){ i = String(i); return inv().filter(function(x){ return String(x.id) === i; })[0] || null; }
 function pur(){ try{ return bp36.purLive().slice().sort(function(a, b){ return String(b.date).localeCompare(String(a.date)) || (b._u || 0) - (a._u || 0); }); }catch(e){ return []; } }
 function u(x){ var k = 'pz'; try{ k = bpConta.unit(x); }catch(e){} return k === 'kg' ? L('kg', 'كيلو') : k === 'l' ? L('l', 'لتر') : L('pz', 'قطعة'); }
 function day(d){ try{ return new Date(d + 'T12:00:00').toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit', year: '2-digit'}); }catch(e){ return d; } }
 function low(x){ return num(x.stock) <= num(x.min_alert) && num(x.min_alert) > 0; }
 function neg(x){ return !!x.neg_at && (!x.count_at || new Date(x.neg_at) > new Date(x.count_at)); }
 var AR = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="{}"/></svg>';
 function chev(){ return AR.replace('{}', L('M9 5l7 7-7 7', 'M15 5l-7 7 7 7')); }
 function hd(t, s, pl){ return '<div class="ti0"><b>' + t + '</b><small>' + (s || '') + '</small></div>' + (pl || ''); }
 function tile(a, i, t, s, cl){ return '<button type="button" class="ti ' + (cl || '') + '" data-os-a="' + a + '"><i>' + i + '</i><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</button>'; }
 function line(a, i, t, s, x, cl){ return '<button type="button" class="li ' + (cl || '') + '" data-os-a="' + a + '" data-v="' + E(x == null ? '' : x) + '"><i>' + i + '</i><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span><u>' + chev() + '</u></button>'; }
 function pic(n){ var h = ''; try{ h = W.bpPic ? bpPic(n) : W.bpPh ? bpPh(n) : ''; }catch(e){} if(h) return '<span class="ph">' + h + '</span>'; var c = 'alt'; try{ c = bpConta.cat(n); }catch(e){} var C = {}; try{ C = bpConta.CAT[c] || {}; }catch(e){} return '<span class="ph em">' + (C[0] || '📦') + '</span>'; }

 function pb(n, c){ var h = ''; try{ h = W.bpPic ? bpPic(n) : ''; }catch(e){} return h ? '<span class="bpp-b ' + (c || '') + '">' + h + '</span>' : ''; }

 /* ---------- كام بيتصرف في اليوم (آخر 14 يوم من الأوردرات) ---------- */
 var USE = null, useAt = 0;
 async function loadUse(){
  if(Date.now() - useAt < 600000 || typeof sb === 'undefined' || !sb) return; useAt = Date.now();
  try{
   var r = await sb.from('stock_usage').select('items,order_ts').gte('order_ts', new Date(Date.now() - 14 * 864e5).toISOString()).limit(1000); if(r.error) return;
   var m = {}, ds = {}; (r.data || []).forEach(function(x){ ds[String(x.order_ts).slice(0, 10)] = 1; (x.items || []).forEach(function(i){ m[i.inv] = (m[i.inv] || 0) + num(i.q); }); });
   var n = Math.max(1, Object.keys(ds).length); Object.keys(m).forEach(function(k){ m[k] = m[k] / n; }); USE = m; paint();
  }catch(e){}
 }
 function runway(x){ var a = USE && USE[x.id]; return a > 0 ? num(x.stock) / a : null; }
 function runTxt(x){ var d = runway(x); return d == null ? '' : d < 1 ? L('finisce oggi', 'يخلص النهارده') : L('basta ~' + Math.min(99, Math.floor(d)) + ' gg', 'يكفّي حوالي ' + Math.min(99, Math.floor(d)) + ' يوم'); }
 function need(x){ var a = USE && USE[x.id] || 0, t = Math.max(num(x.min_alert), a * 4) - num(x.stock), k = 'pz'; try{ k = bpConta.unit(x); }catch(e){} t = Math.max(t, k === 'pz' ? 1 : 0.5); return k === 'pz' ? Math.ceil(t) : Math.ceil(t * 2) / 2; }
 /* آخر مرات اتشرى فيها الصنف */
 function buys(i){ var x = byId(i), o = []; if(!x) return o; pur().forEach(function(p){ (p.lines || []).forEach(function(l){ if(String(l.inv) !== String(i)) return; var d = 0, t = 0; try{ d = bp36.invDelta(l, x); t = bp36.lineTot(l); }catch(e){} o.push({p: p, l: l, d: d, t: t, c: d > 0 ? t / d : 0}); }); }); return o; }
 function supOf(x){ if(x.supplier) return x.supplier; var b = buys(x.id)[0]; return b && b.p.supplier || ''; }

 /* ---------- الصفحة ---------- */
 var S = {tab: '', q: '', find: false, f: '', per: 'month', old: false};
 function box(){
  var a = id('inventoryTab'), b = id('bpMg'); if(!a) return null;
  if(!b){ b = D.createElement('div'); b.id = 'bpMg'; b.className = 'no-print'; b.setAttribute('data-noar', '1'); b.innerHTML = '<div class="mg-h"></div><label class="mg-q"><input type="search" autocomplete="off" enterkeyhint="search"></label><div class="mg-t"></div><div class="mg-a"></div><div class="mg-f"></div><div class="mg-l"></div>'; a.parentNode.insertBefore(b, a); b.addEventListener('click', tap); b.querySelector('input').addEventListener('input', function(e){ S.q = e.target.value.trim(); paint(); }); }
  return b;
 }
 function shown(x){ var t = id(x); return !!t && !t.classList.contains('hidden'); }
 function now(){ return shown('inventoryTab') ? 'inv' : shown('purchasesTab') ? 'pur' : ''; }
 function on(){ var t = now(), ok = !!t && mgr() && !!W.bp36 && !!W.bpInvApi && !!W.bpOrdSheet && !!W.bpConta && !!W.bpInvApi.count; if(t !== S.tab){ S.tab = t; if(t){ S.f = ''; S.q = ''; S.find = false; if(!S.keep) S.old = false; S.keep = false; loadUse(); } } R.classList.toggle('bp-mg', ok && !S.old); R.classList.toggle('bp-mgo', ok && S.old); return ok; }
 function chip(k, t, n, cl){ return n || S.f === k ? '<button type="button" data-mg="f:' + k + '" class="' + (cl || '') + (S.f === k ? ' on' : '') + '"><span>' + t + '</span><b>' + n + '</b></button>' : ''; }
 function paint(){
  if(!on()) return; var w = box(); if(!w) return; w.dir = L('ltr', 'rtl'); var $ = function(c){ return w.querySelector(c); }, inI = S.tab === 'inv', I = inv();
  set($('.mg-h'), S.old ? '<button type="button" class="bk" data-mg="old">' + AR.replace('{}', L('M15 5l-7 7 7 7', 'M9 5l7 7-7 7')) + ' ' + L('Torna alla vista nuova', 'ارجع للشكل الجديد') + '</button>' : '<div class="sg"><button type="button" data-mg="tab:inventory" class="' + (inI ? 'on' : '') + '">📦 ' + L('Magazzino', 'المخزون') + '</button><button type="button" data-mg="tab:purchases" class="' + (inI ? '' : 'on') + '">🧾 ' + L('Acquisti', 'المشتريات') + '</button></div><button type="button" class="ib' + (S.find ? ' on' : '') + '" data-mg="find" aria-label="' + L('Cerca', 'دوّر') + '">🔍</button><button type="button" class="ib" data-mg="more" aria-label="' + L('Altro', 'المزيد') + '">⋯</button>');
  if(S.old) return; w.classList.toggle('fq', S.find); var i = $('input'), ph = inI ? L('Cerca un articolo', 'دوّر على صنف') : L('Fornitore, articolo, nota', 'مورد، صنف، ملاحظة'); if(i.placeholder !== ph) i.placeholder = ph; if(D.activeElement !== i && i.value !== S.q) i.value = S.q;
  var todo = 0; try{ var c = bpAcc.counts(); todo = c.pur + c.ing; }catch(e){}
  set($('.mg-t'), [['count', '📋', L('Conta', 'جرد')], ['scan', '📷', L('Fattura', 'صوّر فاتورة')], ['eod', '🌙', L('Chiusura', 'قفلة المساء')], ['hub', '🧰', L('Da sistemare', 'محتاج ترتيب'), todo]].map(function(x){ return '<button type="button" data-mg="' + x[0] + '"><i>' + x[1] + '</i><b>' + x[2] + '</b>' + (x[3] ? '<u>' + x[3] + '</u>' : '') + '</button>'; }).join(''));
  if(inI) stock($, I); else shop($);
 }
 function sortLow(a, b){ var f = function(x){ return num(x.stock) <= 0 ? -1 : num(x.stock) / (num(x.min_alert) || 1); }; return f(a) - f(b) || n0(a.name).localeCompare(n0(b.name)); }
 function stock($, I){
  var lo = I.filter(low).sort(sortLow), ng = I.filter(neg), z = lo.filter(function(x){ return num(x.stock) <= 0; }).length;
  set($('.mg-a'), lo.length ? '<button type="button" class="al" data-mg="buy"><i>🛒</i><span><b>' + L('Mancano ' + lo.length + ' articoli', 'ناقص ' + lo.length + ' صنف') + (z ? ' · <em>' + z + ' ' + L('finiti', 'خلصانين') + '</em>' : '') + '</b><small>' + bd(lo.slice(0, 4).map(function(x){ return x.name; }).join(' · ')) + '</small></span><u>' + chev() + '</u></button>' : '<div class="al ok"><i>✅</i><span><b>' + L('Non manca niente', 'مفيش حاجة ناقصة') + '</b></span></div>');
  var g = {}; I.forEach(function(x){ var c = bpConta.cat(x.name); g[c] = (g[c] || 0) + 1; });
  set($('.mg-f'), chip('', L('Tutti', 'الكل'), I.length) + chip('low', L('Mancano', 'ناقص'), lo.length, 'w') + chip('neg', L('Da contare', 'محتاج جرد'), ng.length, 'w') + Object.keys(bpConta.CAT).filter(function(k){ return k !== 'top'; }).map(function(k){ var C = bpConta.CAT[k]; return chip('c:' + k, C[0] + ' ' + L(C[1], C[2]), g[k] || 0); }).join(''));
  var q = n0(S.q), l = I.filter(function(x){ return (!q || n0(x.name + ' ' + (x.supplier || '')).indexOf(q) >= 0) && (S.f === 'low' ? low(x) : S.f === 'neg' ? neg(x) : S.f.indexOf('c:') === 0 ? bpConta.cat(x.name) === S.f.slice(2) : true); });
  l.sort(S.f === 'low' ? sortLow : function(a, b){ return n0(a.name) < n0(b.name) ? -1 : 1; });
  set($('.mg-l'), l.length ? l.map(function(x){ var m = num(x.min_alert), s = num(x.stock), st = s <= 0 ? 'z' : low(x) ? 'l' : 'k', rt = runTxt(x); return '<button type="button" class="rw ' + st + '" data-mg="it:' + x.id + '">' + pic(x.name) + '<span class="m"><b>' + bd(x.name) + '</b><small>' + (neg(x) ? '<em>' + L('da contare', 'محتاج جرد') + '</em> ' : '') + (rt || (m ? L('minimo ', 'الحد ') + q1(m) : '')) + '</small><s><i style="width:' + Math.max(3, Math.min(100, m > 0 ? s / (m * 3) * 100 : 100)) + '%"></i></s></span><span class="e"><b>' + q1(s) + '</b><small>' + u(x) + '</small></span></button>'; }).join('') : '<p class="no">' + L('Nessun articolo', 'مفيش أصناف') + '</p>');
 }
 var PER = [['month', 'Questo mese', 'الشهر ده'], ['week', '7 giorni', 'آخر أسبوع'], ['prev', 'Mese scorso', 'الشهر اللي فات'], ['all', 'Tutto', 'كله']];
 function inPer(p){ var d = new Date(), y = function(x){ return toLocalDateStr(x); }; if(S.per === 'all') return true; if(S.per === 'week'){ d.setDate(d.getDate() - 6); return p.date >= y(d); } if(S.per === 'month') return p.date.slice(0, 7) === y(d).slice(0, 7); d.setDate(0); return p.date.slice(0, 7) === y(d).slice(0, 7); }
 function pRow(p, cmd){ var c = bp36.catOf(p.cat), n = (p.lines || []).filter(function(l){ return !bp36.isIva(l); }); return '<button type="button" class="rw p" ' + cmd + '="' + (cmd === 'data-mg' ? 'pu:' + E(p.id) : 'pu') + '" data-v="' + E(p.id) + '"><span class="ph em">' + c.e + '</span><span class="m"><b>' + bd(p.supplier || c.l) + '</b><small>' + day(p.date) + (n.length ? ' · ' + bd(n.slice(0, 3).map(function(l){ return l.n; }).join(', ') + (n.length > 3 ? '…' : '')) : '') + '</small></span><span class="e"><b>' + eur(p.total) + '</b><small>' + (p.paid ? '' : '<em>' + L('da pagare', 'لسه ما اتدفعش') + '</em>') + '</small></span></button>'; }
 function shop($){
  var all = pur(), q = n0(S.q), due = all.filter(function(p){ return !p.paid; }), dT = due.reduce(function(s, p){ return s + num(p.total); }, 0), P = (q || S.f === 'due' ? all : all.filter(inPer)), sum = function(l){ return l.reduce(function(s, p){ return s + num(p.total); }, 0); };
  set($('.mg-a'), '<button type="button" class="go" data-mg="new">＋ ' + L('Nuovo acquisto', 'مشتريات جديدة') + '</button><div class="kp"><div><b>' + eur(sum(all.filter(inPer))) + '</b><small>' + L.apply(null, PER.filter(function(x){ return x[0] === S.per; })[0].slice(1)) + '</small></div><button type="button" data-mg="f:due" class="' + (dT > 0 ? 'w' : '') + '"><b>' + eur(dT) + '</b><small>' + L('da pagare', 'لسه ما اتدفعش') + '</small></button></div><div class="mg-p">' + PER.map(function(x){ return '<button type="button" data-mg="per:' + x[0] + '" class="' + (S.per === x[0] ? 'on' : '') + '">' + L(x[1], x[2]) + '</button>'; }).join('') + '</div>');
  var g = {}; P.forEach(function(p){ g[p.cat] = (g[p.cat] || 0) + 1; });
  set($('.mg-f'), chip('', L('Tutti', 'الكل'), P.length) + chip('due', L('Da pagare', 'لسه ما اتدفعش'), due.length, 'w') + Object.keys(g).sort(function(a, b){ return g[b] - g[a]; }).map(function(k){ var c = bp36.catOf(k); return chip('k:' + k, c.e + ' ' + bd(c.l), g[k]); }).join(''));
  var l = P.filter(function(p){ return (S.f === 'due' ? !p.paid : S.f.indexOf('k:') === 0 ? p.cat === S.f.slice(2) : true) && (!q || n0([p.supplier, p.note, bp36.catOf(p.cat).l].concat((p.lines || []).map(function(x){ return x.n; })).join(' ')).indexOf(q) >= 0); });
  set($('.mg-l'), l.length ? l.slice(0, 200).map(function(p){ return pRow(p, 'data-mg'); }).join('') : '<p class="no">' + L('Nessun acquisto qui', 'مفيش مشتريات هنا') + '</p>');
 }
 function tap(e){
  var b = e.target.closest('[data-mg]'); if(!b) return; var a = b.getAttribute('data-mg'), k = a.split(':')[0], v = a.slice(k.length + 1); buzz();
  if(k === 'tab') switchTab(v); else if(k === 'f') S.f = S.f === v ? '' : v; else if(k === 'per') S.per = v; else if(k === 'find'){ S.find = !S.find; S.q = ''; paint(); if(S.find) box().querySelector('input').focus(); }
  else if(k === 'old') S.old = !S.old; else if(k === 'count') bpConta.open(); else if(k === 'scan') bpReceipt.pick(); else if(k === 'eod') bpEod.open(); else if(k === 'hub') bpHub.open(); else if(k === 'new') bp36.openForm(null);
  else if(k === 'buy') buyOpen(); else if(k === 'it') item(v); else if(k === 'pu') bill(v); else if(k === 'more') more();
  if(k === 'tab') setTimeout(tick, 30); paint();
 }

 /* ---------- ⋯ ---------- */
 function more(){
  bpOrdSheet.push({v: 'x', html: function(){ return [hd(L('Strumenti del magazzino', 'أدوات المخزن')), '<div class="tg">' + tile('add', '＋', L('Articolo', 'صنف جديد')) + tile('rec', '🍕', L('Ricette', 'الوصفات')) + tile('acc', '🧮', L('Contabilità', 'محاسبة الأصناف')) + tile('sup', '🏪', L('Fornitori', 'الموردين')) + tile('box', '📦', L('Scatole', 'العلب والحاويات')) + tile('cat', '📚', L('Catalogo', 'دليل الأصناف')) + tile('ck', '👨‍🍳', L('Controllo cucina', 'تشيك المطبخ')) + tile('syn', '🔄', L('Aggiorna', 'تحديث')) + '</div>' + line('old', '📒', L('Vista completa di prima', 'العرض القديم الكامل'), L('registro contabile, CSV, categorie, statistiche', 'الدفتر المحاسبي، CSV، الأقسام، الإحصائيات')) ]; },
   tap: function(a){
    if(a === 'sup') return void sups(); if(a === 'add') return void edit(null); if(a === 'ck'){ try{ bpCheck.open('pizza', 'rep'); }catch(e){} bpOrdSheet.close(); return; }
    if(['rec', 'acc', 'box', 'cat', 'syn', 'old'].indexOf(a) < 0) return false; bpOrdSheet.close();
    if(a === 'rec') bpV38.open(); else if(a === 'acc') bpAcc.open(); else if(a === 'syn'){ useAt = 0; loadUse(); Promise.resolve(bpInvApi.reload()).then(function(){ paint(); toast('✅ ' + L('Aggiornato', 'اتحدّث')); }); }
    else { S.old = true; if(a !== 'old'){ S.keep = true; switchTab('purchases'); setTimeout(function(){ S.old = true; tick(); var b = D.querySelector(a === 'box' ? '#purchasesTab [data-b59m="cont"]' : '#purchasesTab [data-b59cat]'); if(b) b.click(); if(a === 'cat') S.old = false; paint(); }, 350); } paint(); }
   }});
 }

 /* ---------- شاشة الصنف ---------- */
 function item(i){ var x = byId(i); if(!x) return; bpOrdSheet.push({v: 'x', i: i, html: itemV, tap: itemT}); }
 function recs(i){ var o = [], R0 = {}; try{ R0 = bp36.cfg().recipes || {}; }catch(e){} Object.keys(R0).forEach(function(k){ ((R0[k] || {}).lines || []).forEach(function(l){ if(String(l.inv) !== String(i)) return; var p = k.split('|'), m = (typeof allMenu !== 'undefined' ? allMenu : []).filter(function(z){ return String(z.id) === p[0]; })[0]; if(m) o.push({m: m, s: p[1], l: l}); }); }); return o.sort(function(a, b){ return a.m.name < b.m.name ? -1 : 1; }); }
 function itemV(v){
  var x = byId(v.i); if(!x) return [hd('—'), '<p class="mu">' + L('Articolo non trovato', 'الصنف مش موجود') + '</p>'];
  if(!v.ld){ v.ld = 1; Promise.resolve(sb.from('stock_counts').select('counted_at,theoretical,counted,diff').eq('item_id', x.id).order('counted_at', {ascending: false}).limit(5)).then(function(r){ v.cn = r.data || []; bpOrdSheet.draw(); }, function(){}); }
  var s = num(x.stock), B = buys(x.id), rc = recs(x.id), a = USE && USE[x.id] || 0, sup = supOf(x), last = B[0], cost = last && last.c || num(x.unit_cost), st = s <= 0 ? ['x', L('finito', 'خلصان')] : low(x) ? ['o', L('sta finendo', 'قرّب يخلص')] : ['ok', L('a posto', 'تمام')];
  var h = pb(x.name, 'bpp-h') + '<div class="big">' + q3(s) + ' <em>' + u(x) + '</em><small>' + (runTxt(x) ? runTxt(x) + ' · ' + L('ne usi ', 'بيتصرف ') + q1(a) + ' ' + u(x) + L(' al giorno', ' في اليوم') : L('nessun consumo negli ultimi giorni', 'مفيش استهلاك آخر كام يوم')) + '</small></div>';
  if(neg(x)) h += '<div class="li w"><i>📋</i><span><b>' + L('Va contato', 'محتاج جرد') + '</b><small>' + L('Le vendite hanno superato la giacenza: il numero vero lo sai solo contando.', 'اتباع أكتر من اللي مكتوب في المخزن، فالرقم الحقيقي محتاج عدّ.') + '</small></span></div>';
  h += '<div class="tg">' + tile('cnt', '📋', L('Conta', 'عدّ'), '', 'g') + tile('buy1', '🛒', L('Compra', 'اشتري')) + tile('ed', '✏️', L('Modifica', 'عدّل')) + (sup ? tile('sp', '🏪', L('Fornitore', 'المورد'), bd(sup)) : tile('ed', '🏪', L('Fornitore', 'المورد'), L('non scritto', 'مش مكتوب'))) + '</div>';
  h += '<div class="kp"><div><b>' + q1(x.min_alert) + '</b><small>' + L('avviso sotto', 'ينبّه تحت') + '</small></div><div><b>' + (cost ? eur(cost) : '—') + '</b><small>' + L('costo al ', 'سعر الـ') + u(x) + '</small></div><div><b>' + (cost ? eur(cost * s) : '—') + '</b><small>' + L('valore', 'قيمة الموجود') + '</small></div></div>';
  if(!cost) h += '<p class="mu">💶 ' + L('Manca il prezzo: arriva da solo dalla prossima fattura collegata, oppure scrivilo in «Modifica».', 'السعر ناقص: هييجي لوحده من أول فاتورة فيها الصنف ده، أو اكتبه من «عدّل».') + '</p>';
  if(B.length) h += '<h4 class="hh4">' + L('Ultimi acquisti', 'آخر مرات اشتريته') + '</h4>' + B.slice(0, 5).map(function(b, n){ var pv = B[n + 1], up = pv && pv.c && b.c ? (b.c - pv.c) / pv.c * 100 : 0; return line('pu', '🧾', day(b.p.date) + ' · ' + (b.d ? q1(b.d) + ' ' + u(x) : ''), (b.p.supplier ? bd(b.p.supplier) + ' · ' : '') + (b.c ? eur(b.c) + '/' + u(x) : L('senza prezzo', 'من غير سعر')) + (Math.abs(up) >= 3 ? ' <em class="' + (up > 0 ? 'up' : 'dn') + '">' + (up > 0 ? '▲' : '▼') + Math.round(Math.abs(up)) + '%</em>' : ''), b.p.id); }).join('');
  if(rc.length){ var g = {}; rc.forEach(function(r){ (g[r.m.name] = g[r.m.name] || []).push((r.s === 'Maxi' ? 'Maxi ' : '') + q1(r.l.a) + (r.l.u || '')); }); var K = Object.keys(g); h += '<div class="cd"><h4>' + L('Dentro ' + K.length + ' prodotti', 'داخل في ' + K.length + ' صنف من المنيو') + '</h4><div class="fv">' + K.slice(0, v.all ? 999 : 8).map(function(n){ return '<span>' + bd(n) + ' <b><bdi>' + E(g[n][0]) + '</bdi></b></span>'; }).join('') + (K.length > 8 && !v.all ? '<button type="button" class="mr" data-os-a="all">+' + (K.length - 8) + '</button>' : '') + '</div></div>'; }
  if(v.cn && v.cn.length) h += '<div class="cd"><h4>' + L('Ultime conte', 'آخر مرات اتجرد') + '</h4>' + v.cn.map(function(c){ var d = num(c.diff); return '<div class="it"><span>' + new Date(c.counted_at).toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit'}) + '</span><span dir="ltr" style="text-align:end;flex:1">' + q3(c.theoretical) + ' → <b>' + q3(c.counted) + '</b> <em class="' + (d < 0 ? 'up' : 'dn') + '">' + (d > 0 ? '+' : '') + q3(d) + '</em></span></div>'; }).join('') + '</div>';
  return [hd(bd(x.name), E(x.category && x.category !== 'Altro' ? x.category : ''), '<span class="pl ' + st[0] + '">' + st[1] + '</span>'), h];
 }
 function itemT(a, z, b, v){
  var x = byId(v.i); if(a === 'cnt') count(x); else if(a === 'buy1') buy([x]); else if(a === 'ed') edit(x); else if(a === 'sp') sup(supOf(x)); else if(a === 'pu') bill(z); else if(a === 'all'){ v.all = 1; bpOrdSheet.draw(); } else return false;
 }
 function buy(l, qs){ bpOrdSheet.close(); bp36.openForm(null); bp36.fillScan({supplier: l.length === 1 ? supOf(l[0]) : '', lines: l.map(function(x){ var k = bpConta.unit(x), c = buys(x.id)[0]; return {n: x.name, q: qs ? qs[x.id] : need(x), u: k === 'l' ? 'lt' : k, p: c && c.c ? Math.round(c.c * 100) / 100 : '', inv: x.id}; })}); }

 /* عدّ صنف واحد */
 function count(x){
  var kg = bpConta.unit(x) === 'kg';
  bpOrdSheet.push({v: 'x', g: false, val: '', w: '', html: function(v){ return [hd('📋 ' + bd(x.name), L('scritto adesso: ', 'المكتوب دلوقتي: ') + q3(x.stock) + ' ' + u(x)), (kg ? '<div class="sg2"><button type="button" data-os-a="kg" class="' + (v.g ? '' : 'on') + '">' + L('kg', 'كيلو') + '</button><button type="button" data-os-a="gr" class="' + (v.g ? 'on' : '') + '">' + L('grammi', 'جرام') + '</button></div>' : '') + '<input class="bign" type="text" inputmode="decimal" dir="ltr" placeholder="0" aria-label="' + L('Quantità contata', 'الكمية اللي عديتها') + '">' + (v.w ? '<p class="mu">⚠️ ' + v.w + '</p>' : '') + '<button type="button" class="go" data-os-a="ok">✓ ' + L('Salva', 'احفظ') + '</button>']; },
   after: function(bx, v){ var i = bx.querySelector('.bign'); if(i && !i.__on){ i.__on = 1; i.value = v.val; i.addEventListener('input', function(){ v.val = i.value; }); i.focus(); } },
   tap: function(a, z, b, v){
    if(a === 'kg' || a === 'gr'){ v.g = a === 'gr'; bpOrdSheet.draw(); return; } if(a !== 'ok') return false;
    var t = String(v.val).trim(), n = num(t); if(t === '' || n < 0 || !/^[\d.,]+$/.test(t)) return; if(v.g) n = Math.round(n) / 1000;
    if(kg && !v.g && n > 100 && v.k !== n){ v.k = n; v.w = L('Sicuro? ' + q3(n) + ' chili.', 'متأكد؟ ده ' + q3(n) + ' كيلو. لو صح دوس احفظ تاني.'); bpOrdSheet.draw(); return; }
    b.disabled = true; bpConta.saveOne(x, n).then(function(ok){ if(!ok){ b.disabled = false; toast(L('Non salvato: controlla internet', 'ما اتحفظش: بص على النت'), true); return; } toast('✅ ' + x.name + ': ' + q3(n) + ' ' + u(x)); bpOrdSheet.back(); Promise.resolve(bpInvApi.reload()).then(function(){ bpOrdSheet.draw(); paint(); }); });
   }});
 }
 /* تعديل / صنف جديد */
 function edit(x){
  var f = x ? {name: x.name, unit: x.unit, min: q3(x.min_alert), sup: x.supplier || '', cost: num(x.unit_cost) ? q3(x.unit_cost) : ''} : {name: '', unit: 'kg', min: '1', sup: '', cost: ''}, us = ['kg', 'Pz', 'litri']; if(us.map(n0).indexOf(n0(f.unit)) < 0) us.push(f.unit);
  function fld(k, t, m){ return '<label class="fl"><span>' + t + '</span><input data-ed="' + k + '" value="' + E(f[k]) + '"' + (m ? ' inputmode="decimal" dir="ltr"' : '') + '></label>'; }
  bpOrdSheet.push({v: 'x', html: function(){ return [hd(x ? '✏️ ' + bd(x.name) : '＋ ' + L('Nuovo articolo', 'صنف جديد')), fld('name', L('Nome', 'الاسم')) + '<div class="sg2">' + us.map(function(k){ return '<button type="button" data-os-a="u" data-v="' + E(k) + '" class="' + (n0(k) === n0(f.unit) ? 'on' : '') + '">' + E(k) + '</button>'; }).join('') + '</div><div class="fl2">' + fld('min', L('Avvisa sotto', 'ينبّه لو أقل من'), 1) + fld('cost', L('Costo €', 'السعر €'), 1) + '</div>' + fld('sup', L('Fornitore', 'المورد')) + '<button type="button" class="go" data-os-a="ok">💾 ' + L('Salva', 'احفظ') + '</button>' + (x ? line('del', '🗑️', L('Elimina articolo', 'امسح الصنف'), '', '', 'w') : '')]; },
   after: function(bx){ [].forEach.call(bx.querySelectorAll('[data-ed]'), function(i){ if(i.__on) return; i.__on = 1; i.addEventListener('input', function(){ f[i.getAttribute('data-ed')] = i.value; i.setAttribute('value', i.value); }); }); },
   tap: function(a, z, b){
    if(a === 'u'){ if(x && n0(z) !== n0(f.unit) && recs(x.id).length && !confirm(L('Le ricette usano questo articolo: cambiare unità cambia i conti. Continuare?', 'الصنف ده داخل في وصفات، وتغيير الوحدة هيغيّر الحساب. تكمّل؟'))) return; f.unit = z; bpOrdSheet.draw(); return; }
    if(a === 'del'){ var n = recs(x.id).length; if(!confirm(L('Eliminare «' + x.name + '»?', 'تمسح «' + x.name + '»؟') + (n ? '\n' + L('È in ' + n + ' ricette.', 'داخل في ' + n + ' وصفة.') : '') + '\n' + L('Non si può annullare.', 'ما ينفعش ترجع فيها.'))) return; Promise.resolve(sb.from('inventory_items').delete().eq('id', x.id).select('id')).then(function(r){ if(r.error || !(r.data || []).length) return toast(L('Non eliminato', 'ما اتمسحش'), true); bpOrdSheet.close(); bpInvApi.reload(); toast('🗑️ ' + L('Eliminato', 'اتمسح')); }, function(){ toast(L('Rete assente', 'مفيش نت'), true); }); return; }
    if(a !== 'ok') return false; var nm = f.name.trim(); if(!nm){ toast(L('Scrivi il nome', 'اكتب الاسم'), true); return; }
    var du = inv().filter(function(y){ return n0(y.name) === n0(nm) && (!x || y.id !== x.id); })[0]; if(du){ toast(L('C’è già: ', 'موجود قبل كده: ') + du.name, true); return; } /* niente doppioni */
    b.disabled = true; var row = {name: nm, unit: f.unit, min_alert: num(f.min), unit_cost: num(f.cost), supplier: f.sup.trim() || null, updated_at: new Date().toISOString()}; if(!x) row.stock = 0;
    Promise.resolve(x ? sb.from('inventory_items').update(row).eq('id', x.id).select('id') : sb.from('inventory_items').insert(row).select('id')).then(function(r){ if(r.error || !(r.data || []).length) throw r.error || 1; return Promise.resolve(bpInvApi.reload()).then(function(){ bpOrdSheet.back(); if(!x) item(r.data[0].id); else bpOrdSheet.draw(); paint(); toast('✅ ' + L('Salvato', 'اتحفظ')); }); }).catch(function(){ b.disabled = false; toast(L('Non salvato: controlla internet', 'ما اتحفظش: بص على النت'), true); });
   }});
 }

 /* ---------- لستة المشتريات ---------- */
 function buyOpen(){
  var l = inv().filter(low).sort(sortLow), qs = {}, off = {}; l.forEach(function(x){ qs[x.id] = need(x); });
  function sel(){ return l.filter(function(x){ return !off[x.id]; }); }
  bpOrdSheet.push({v: 'x', html: function(){ var g = {}; l.forEach(function(x){ var s = supOf(x) || ''; (g[s] = g[s] || []).push(x); }); return [hd('🛒 ' + L('Da comprare', 'لازم تشتري'), sel().length + ' ' + L('articoli scelti', 'صنف متعلّم')), Object.keys(g).sort(function(a, b){ return !a ? 1 : !b ? -1 : a < b ? -1 : 1; }).map(function(s){ return '<h4 class="hh4">🏪 ' + (s ? bd(s) : L('Senza fornitore', 'من غير مورد')) + '</h4>' + g[s].map(function(x){ return '<div class="by' + (off[x.id] ? ' off' : '') + '"><button type="button" class="ck" data-os-a="tg" data-v="' + x.id + '">' + (off[x.id] ? '' : '✓') + '</button><button type="button" class="nm" data-os-a="it" data-v="' + x.id + '">' + pb(x.name) + '<b>' + bd(x.name) + '</b><small>' + (num(x.stock) <= 0 ? L('finito', 'خلصان') : L('ne resta ', 'فاضل ') + q1(x.stock) + ' ' + u(x)) + '</small></button><button type="button" class="pm" data-os-a="mn" data-v="' + x.id + '">−</button><b class="qt">' + q1(qs[x.id]) + '<small>' + u(x) + '</small></b><button type="button" class="pm" data-os-a="pl" data-v="' + x.id + '">＋</button></div>'; }).join(''); }).join('') + '<div class="ft2"><button type="button" class="go wa" data-os-a="wa">💬 ' + L('Manda la lista', 'ابعت اللستة') + '</button><button type="button" class="go" data-os-a="done">🧾 ' + L('Comprati', 'اشتريتهم') + '</button></div>']; },
   tap: function(a, z){
    if(a === 'tg') off[z] = !off[z]; else if(a === 'it') return void item(z); else if(a === 'pl' || a === 'mn'){ var x = byId(z), st = bpConta.unit(x) === 'pz' ? 1 : 0.5; if(st === 1 && qs[z] >= 50) st = 10; qs[z] = Math.max(st, qs[z] + (a === 'pl' ? st : -st)); }
    else if(a === 'wa'){ var g = {}; sel().forEach(function(x){ var s = supOf(x) || ''; (g[s] = g[s] || []).push('• ' + x.name + ' — ' + q1(qs[x.id]) + ' ' + ({kg: 'kg', l: 'l'}[bpConta.unit(x)] || 'pz')); }); window.open('https://wa.me/?text=' + encodeURIComponent('🛒 *Da comprare*\n' + Object.keys(g).map(function(s){ return (s ? '\n*' + s + '*\n' : '\n') + g[s].join('\n'); }).join('\n')), '_blank'); return; }
    else if(a === 'done'){ if(sel().length) buy(sel(), qs); return; } else return false; bpOrdSheet.draw();
   }});
 }

 /* ---------- شاشة الفاتورة والمورد ---------- */
 function bill(i){
  bpOrdSheet.push({v: 'x', html: function(){
   var p = pur().filter(function(z){ return z.id === i; })[0]; if(!p) return [hd('🧾'), '<p class="mu">' + L('Acquisto non trovato', 'الفاتورة مش موجودة') + '</p>'];
   var c = bp36.catOf(p.cat), y = bp36.payOf(p.pay);
   return [hd(bd(p.supplier || c.l), day(p.date) + ' · ' + c.e + ' ' + bd(c.l), '<span class="pl ' + (p.paid ? 'ok' : 'o') + '">' + (p.paid ? L('pagato', 'مدفوع') : L('da pagare', 'لسه ما اتدفعش')) + '</span>'), '<div class="big">' + eur(p.total) + '<small>' + (p.paid ? y[1] + ' ' + bd(y[2]) : '') + '</small></div>' +
    (p.paid ? '' : '<div class="tg t3">' + tile('pay:cassa', '💵', L('Dalla cassa', 'من الكاسة')) + tile('pay:carta', '💳', L('Carta', 'بطاقة')) + tile('pay:tasca', '👤', L('Dalla tasca', 'من جيبي')) + '</div>') +
    ((p.lines || []).length ? '<div class="cd"><h4>' + L('Articoli', 'الأصناف') + '</h4>' + p.lines.map(function(l){ var t = bp36.lineTot(l), iva = bp36.isIva(l), x = !iva && l.inv ? byId(l.inv) : null; return '<button type="button" class="it ln" data-os-a="' + (x ? 'it' : '-') + '" data-v="' + (x ? x.id : '') + '">' + (x ? pb(x.name) : '') + '<span><b>' + (iva ? '🧾 IVA' : bd(l.n)) + '</b><small>' + (iva ? L('nel totale, non in magazzino', 'في الإجمالي، مش في المخزن') : '<bdi dir="ltr">' + (l.q ? q1(l.q) + ' ' + E(l.u || '') : '') + (num(l.p) && l.q ? ' × ' + eur(l.p) : '') + '</bdi>' + (x ? '' : ' · ' + L('non collegato', 'مش مربوط بالمخزن'))) + '</small></span><b>' + (t ? eur(t) : '') + '</b></button>'; }).join('') + '</div>' : '') + (p.note ? '<p class="mu">📝 ' + bd(p.note) + '</p>' : '') +
    (p.supplier ? line('sp', '🏪', L('Tutto di ', 'كل حاجة من ') + bd(p.supplier), '') : '') + line('ed', '✏️', L('Modifica', 'عدّل الفاتورة'), '') + line('del', '🗑️', L('Elimina', 'امسح الفاتورة'), (p.invApplied || []).length ? L('toglie anche la merce dal magazzino', 'وهيتشال اللي دخل المخزن منها') : '', '', 'w')];
  }, tap: function(a, z){
   var p = pur().filter(function(q){ return q.id === i; })[0]; if(!p) return false; if(a === '-') return; if(a === 'it') return void item(z); if(a === 'sp') return void sup(p.supplier);
   if(a.indexOf('pay:') === 0){ bp36.payPur(i, a.slice(4)); toast('✅ ' + L('Pagato', 'اتدفعت')); bpOrdSheet.draw(); paint(); return; }
   if(a === 'ed'){ bpOrdSheet.close(); bp36.openForm(p); return; }
   if(a === 'del'){ if(!confirm(L('Eliminare questo acquisto da ', 'تمسح فاتورة ') + eur(p.total) + L('?', '؟') + ((p.invApplied || []).length ? '\n' + L('Verrà tolta anche la merce caricata.', 'وهيتشال من المخزن اللي دخل منها.') : ''))) return; bp36.delPur(i).then(function(){ toast('🗑️ ' + L('Eliminato', 'اتمسحت')); bpOrdSheet.back(); paint(); }); return; }
   return false;
  }});
 }
 function sup(n){
  bpOrdSheet.push({v: 'x', html: function(){ var l = pur().filter(function(p){ return n0(p.supplier) === n0(n); }), t = l.reduce(function(s, p){ return s + num(p.total); }, 0), due = l.filter(function(p){ return !p.paid; }).reduce(function(s, p){ return s + num(p.total); }, 0), it = inv().filter(function(x){ return n0(supOf(x)) === n0(n); }), lo = it.filter(low); return [hd('🏪 ' + bd(n), l.length + ' ' + L('acquisti', 'فاتورة')), '<div class="kp"><div><b>' + eur(t) + '</b><small>' + L('speso', 'دفعت له') + '</small></div><div><b>' + eur(due) + '</b><small>' + L('da pagare', 'لسه عليك') + '</small></div><div><b>' + it.length + '</b><small>' + L('articoli', 'صنف') + '</small></div></div>' + (lo.length ? line('lo', '🛒', L('Mancano ' + lo.length + ' articoli suoi', 'ناقص ' + lo.length + ' صنف منه'), bd(lo.map(function(x){ return x.name; }).join(', ')), '', 'w') : '') + (it.length ? '<div class="cd"><h4>' + L('Cosa prendi da lui', 'بتاخد منه إيه') + '</h4><div class="fv">' + it.map(function(x){ return '<button type="button" class="mr" data-os-a="it" data-v="' + x.id + '">' + pb(x.name) + bd(x.name) + '</button>'; }).join('') + '</div></div>' : '') + l.slice(0, 40).map(function(p){ return pRow(p, 'data-os-a'); }).join('')]; },
   tap: function(a, z){ if(a === 'it') item(z); else if(a === 'pu') bill(z); else if(a === 'lo') buy(inv().filter(function(x){ return low(x) && n0(supOf(x)) === n0(n); })); else return false; }});
 }
 function sups(){
  var m = {}; pur().forEach(function(p){ var k = n0(p.supplier); if(!k) return; var o = m[k] || (m[k] = {n: p.supplier, t: 0, c: 0, d: p.date, due: 0}); o.t += num(p.total); o.c++; if(!p.paid) o.due += num(p.total); });
  bpOrdSheet.push({v: 'x', html: function(){ var K = Object.keys(m).sort(function(a, b){ return m[b].t - m[a].t; }); return [hd('🏪 ' + L('Fornitori', 'الموردين'), String(K.length)), K.length ? K.map(function(k){ var o = m[k]; return line('sp', '🏪', bd(o.n), eur(o.t) + ' · ' + o.c + ' ' + L('acquisti', 'فاتورة') + ' · ' + day(o.d) + (o.due ? ' · <em class="up">' + L('da pagare ', 'عليك ') + eur(o.due) + '</em>' : ''), o.n); }).join('') : '<p class="mu">' + L('Nessun fornitore ancora.', 'لسه مفيش موردين.') + '</p>']; }, tap: function(a, z){ if(a === 'sp') sup(z); else return false; }});
 }
 function tick(){ if(D.hidden) return; if(on()) paint(); }
 D.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('[data-tab],#bpNav')) setTimeout(tick, 40); });
 (window.__bpNow = window.__bpNow || []).push([/^(inventory|purchases)$/, tick]); /* b38.497: يترسم في نفس لحظة فتح القسم */
 setInterval(tick, 1200); tick();
 W.bpMagaz = {item: item, bill: bill, supplier: sup, buy: buyOpen, more: more};
})();
