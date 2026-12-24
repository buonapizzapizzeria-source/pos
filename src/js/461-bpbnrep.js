
/* ===== b38.509 · تقرير البونات الشهري =====
   كام بون، بكام، يوم بيوم، عشان يتقارن بكشف شركة البونات. القراية من bpBnOf (038) بس، ومفيش حساب تاني.
   القيمة = قيمة البون المكتوبة (اللي الشركة بتدفعها)، مش الجزء اللي غطى الأوردر. */
(function(){
 'use strict';
 var W = window, D = document; if(W.bpBnRep) return;
 var M = '', DATA = {}, BUSY = '', ERR = false, SK = 'bp_bnrep_seen';
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function n2(n){ return (Math.round((Number(n) || 0) * 100) / 100).toFixed(2).replace('.', ','); }
 function eur(n){ return '<bdi>' + n2(n) + ' €</bdi>'; }
 function r2(n){ return Math.round(n * 100) / 100; }
 function mk(d){ return toLocalDateStr(d).slice(0, 7); }
 function sh(m, k){ var p = m.split('-'); return mk(new Date(+p[0], +p[1] - 1 + k, 15)); }
 function nm(m, it){ var s = new Date(m + '-15T12:00:00').toLocaleDateString(it ? 'it-IT' : L('it-IT', 'ar-EG-u-nu-latn'), {month: 'long', year: 'numeric'}); return s.charAt(0).toUpperCase() + s.slice(1); }
 function dn(k, it){ var s = new Date(k + 'T12:00:00').toLocaleDateString(it ? 'it-IT' : L('it-IT', 'ar-EG-u-nu-latn'), {weekday: 'long', day: 'numeric', month: 'long'}); return s.charAt(0).toUpperCase() + s.slice(1); }
 function calc(rows, m){
  var o = {m: m, l: [], n: 0, raw: 0, cash: 0, card: 0, lost: 0, val: {}, day: {}};
  rows.forEach(function(x){
   if(normStatus(x.status) === 'Annullato') return; var b = bpBn(x), k = toLocalDateStr(new Date(bpEffTs(x))); if(!b || k.slice(0, 7) !== m) return;
   var rest = bpNet(x), v = b.v.toFixed(2), g = o.val[v] = o.val[v] || {n: 0}, d = o.day[k] = o.day[k] || {n: 0, raw: 0, l: []};
   o.l.push(x); o.n += b.n; o.raw = r2(o.raw + b.raw); o.lost = r2(o.lost + b.raw - b.tot); g.n += b.n; d.n += b.n; d.raw = r2(d.raw + b.raw); d.l.push(x);
   if(rest > 0) o[/contanti/i.test(x.payment_method || 'Contanti') ? 'cash' : 'card'] = r2(o[/contanti/i.test(x.payment_method || 'Contanti') ? 'cash' : 'card'] + rest);
  });
  return o;
 }
 async function get(m){
  var p = m.split('-'), a = new Date(+p[0], +p[1] - 1, 1), b = new Date(+p[0], +p[1], 1), l = []; a.setDate(a.getDate() - 14); b.setDate(b.getDate() + 1); /* الأوردر المحجوز بيتعمل قبل يومه */
  for(var i = 0; i < 10; i++){ var r = await sb.from('orders').select('*').ilike('notes', '%🎫 Buoni%').gte('created_at', a.toISOString()).lt('created_at', b.toISOString()).order('created_at', {ascending: true}).range(i * 1000, i * 1000 + 999); if(r.error) throw r.error; l = l.concat(r.data || []); if((r.data || []).length < 1000) break; }
  return calc(l, m);
 }
 async function load(m){ BUSY = m; ERR = false; try{ var o = await get(m), q = await get(sh(m, -1)); DATA[m] = o; DATA[sh(m, -1)] = q; }catch(e){ console.warn('[buoni]', e); ERR = true; } if(BUSY === m) BUSY = ''; if(W.bpOrdSheet) bpOrdSheet.draw(); }
 function text(o){
  var a = ['🎫 Buoni pasto · ' + nm(o.m, 1), bpBrandName(), '', 'Totale: ' + n2(o.raw) + ' € (' + o.n + ' buoni, ' + o.l.length + ' ordini)']; Object.keys(o.val).sort(function(x, y){ return x - y; }).forEach(function(v){ a.push(o.val[v].n + ' × ' + n2(v) + ' € = ' + n2(o.val[v].n * v) + ' €'); });
  a.push(''); Object.keys(o.day).sort().forEach(function(k){ a.push(k.slice(8) + '/' + k.slice(5, 7) + ': ' + o.day[k].n + ' buoni · ' + n2(o.day[k].raw) + ' €'); }); return a.join('\n');
 }
 function print(o){
  var w = W.open('', '_blank'); if(!w){ alert(L('Il browser ha bloccato la finestra di stampa. Consenti i pop-up e riprova.', 'المتصفح منع شباك الطباعة. اسمح بالنوافذ المنبثقة وجرّب تاني.')); return; }
  var R = function(c){ return '<tr>' + c.map(function(x, i){ return '<td' + (i ? ' class="r"' : '') + '>' + E(x) + '</td>'; }).join('') + '</tr>'; };
  w.document.write('<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Buoni pasto ' + E(nm(o.m, 1)) + '</title><style>body{font:14px system-ui,Arial,sans-serif;margin:18px;color:#111}h1{font-size:22px;margin:0}h2{font-size:16px;margin:18px 0 6px}table{width:100%;border-collapse:collapse}td,th{padding:6px 4px;border-bottom:1px solid #ccc;text-align:left}.r{text-align:right}.t{font-size:26px;font-weight:800;margin:10px 0 0}@page{size:A4;margin:12mm}</style></head><body><h1>' + E(bpBrandUp()) + '</h1><div>Buoni pasto · ' + E(nm(o.m, 1)) + '</div><p class="t">' + n2(o.raw) + ' €</p><div>' + o.n + ' buoni · ' + o.l.length + ' ordini</div>' +
   '<h2>Per valore</h2><table>' + Object.keys(o.val).sort(function(x, y){ return x - y; }).map(function(v){ return R([n2(v) + ' €', o.val[v].n + ' buoni', n2(o.val[v].n * v) + ' €']); }).join('') + '</table><h2>Giorno per giorno</h2><table>' + Object.keys(o.day).sort().map(function(k){ return R([dn(k, 1), o.day[k].n + ' buoni', n2(o.day[k].raw) + ' €']); }).join('') + '</table>' +
   '<h2>Ordini</h2><table>' + o.l.map(function(x){ var b = bpBn(x), d = new Date(bpEffTs(x)); return R(['#' + x.id + ' · ' + d.toLocaleDateString('it-IT', {day: '2-digit', month: '2-digit'}) + ' ' + d.toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}), b.n + ' × ' + n2(b.v) + ' €', n2(b.raw) + ' €']); }).join('') + '</table></body></html>');
  w.document.close(); w.focus(); setTimeout(function(){ try{ w.print(); }catch(e){} }, 400);
 }
 function csv(o){
  var r = [['Ordine', 'Data', 'Ora', 'Buoni', 'Valore', 'Totale buoni', 'Totale ordine', 'Differenza', 'Pagata con']].concat(o.l.map(function(x){ var b = bpBn(x), d = new Date(bpEffTs(x)), t = bpNet(x); return [x.id, toLocalDateStr(d), d.toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}), b.n, n2(b.v), n2(b.raw), n2(x.total), n2(t), t > 0 ? x.payment_method || 'Contanti' : '']; }));
  var a = D.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + r.map(function(z){ return z.map(function(c){ return '"' + String(c).replace(/"/g, '""') + '"'; }).join(';'); }).join('\r\n')], {type: 'text/csv;charset=utf-8'})); a.download = 'buoni_pasto_' + o.m + '.csv'; D.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
 }
 function html(){
  var o = DATA[M], p = DATA[sh(M, -1)], now = mk(new Date()), ti = '<div class="ti0"><b>🎫 ' + L('Buoni pasto', 'بونات الأكل') + '</b><small>' + L('mese per mese', 'شهر بشهر') + '</small></div>';
  var h = '<div class="bnr-n"><button type="button" data-os-a="bn-m" data-v="-1" aria-label="' + L('Mese prima', 'الشهر اللي قبله') + '">' + '‹' + '</button><b>' + E(nm(M)) + '</b><button type="button" data-os-a="bn-m" data-v="1"' + (M >= now ? ' disabled' : '') + ' aria-label="' + L('Mese dopo', 'الشهر اللي بعده') + '">' + '›' + '</button></div>';
  if(ERR) h += '<p class="mu">⚠️ ' + L('Non riesco a caricare i buoni.', 'مش قادر أجيب البونات.') + '</p><button type="button" class="go" data-os-a="bn-r">' + L('Riprova', 'جرّب تاني') + '</button>';
  if(!o) return [ti, h + (ERR ? '' : '<p class="mu" role="status">' + L('Carico…', 'بيحمّل…') + '</p>')];
  if(!o.l.length) return [ti, h + '<p class="mu">' + L('Nessun buono pasto in questo mese.', 'مفيش بونات في الشهر ده.') + '</p>'];
  h += '<div class="big">' + eur(o.raw) + '<small>' + o.n + ' ' + L(o.n === 1 ? 'buono' : 'buoni', 'بون') + ' · ' + o.l.length + ' ' + L(o.l.length === 1 ? 'ordine' : 'ordini', 'أوردر') + (p && p.l.length ? ' · ' + L('mese prima ', 'الشهر اللي قبله ') + eur(p.raw) : '') + '</small></div>';
  h += '<p class="mu">' + L('È il valore scritto sui buoni: confrontalo con il riepilogo del gestore, che poi toglie la sua commissione.', 'دي القيمة المكتوبة على البونات: قارنها بكشف شركة البونات، وهي بتخصم عمولتها منها.') + '</p>';
  h += '<div class="cd"><h3>' + L('Per valore', 'حسب قيمة البون') + '</h3>' + Object.keys(o.val).sort(function(a, b){ return a - b; }).map(function(v){ return '<h4><bdi>' + o.val[v].n + ' × ' + n2(v) + ' €</bdi><span>' + eur(o.val[v].n * v) + '</span></h4>'; }).join('') + '</div>';
  if(o.cash || o.card || o.lost) h += '<div class="cd"><h3>' + L('Oltre ai buoni', 'غير البونات') + '</h3>' + (o.cash ? '<h4>💵 ' + L('Differenza in contanti', 'الباقي كاش') + '<span>' + eur(o.cash) + '</span></h4>' : '') + (o.card ? '<h4>💳 ' + L('Differenza con carta', 'الباقي بطاقة') + '<span>' + eur(o.card) + '</span></h4>' : '') + (o.lost ? '<h4>' + L('Valore non usato dai clienti', 'قيمة زيادة الزباين ما استعملوهاش') + '<span>' + eur(o.lost) + '</span></h4>' : '') + '</div>';
  h += '<h4 class="hh4">' + L('Giorno per giorno', 'يوم بيوم') + '</h4>' + Object.keys(o.day).sort().reverse().map(function(k){ var d = o.day[k]; return '<button type="button" class="li" data-os-a="bn-d" data-v="' + k + '"><span><b>' + E(dn(k)) + '</b><small>' + d.n + ' ' + L(d.n === 1 ? 'buono' : 'buoni', 'بون') + ' · ' + d.l.length + ' ' + L(d.l.length === 1 ? 'ordine' : 'ordini', 'أوردر') + '</small></span><strong>' + eur(d.raw) + '</strong></button>'; }).join('');
  h += '<div class="bnr-a"><button type="button" data-os-a="bn-p">🖨️ ' + L('Stampa o PDF', 'اطبع أو PDF') + '</button><button type="button" data-os-a="bn-w">💬 WhatsApp</button><button type="button" data-os-a="bn-c">⬇️ Excel</button></div>';
  return [ti, h];
 }
 function tap(a, x){
  var o = DATA[M]; if(a === 'bn-m'){ var m = sh(M, Number(x)); if(m > mk(new Date())) return; M = m; load(M); } else if(a === 'bn-r') load(M);
  else if(a === 'bn-d'){ var d = o && o.day[x]; if(d) bpRp2.list('🎫 ' + E(dn(x)), d.l.slice().reverse(), '', '', false); return; }
  else if(a === 'bn-p'){ if(o) print(o); return; } else if(a === 'bn-c'){ if(o) csv(o); return; } else if(a === 'bn-w'){ if(o) W.open('https://wa.me/?text=' + encodeURIComponent(text(o)), '_blank'); return; } else return false;
  bpOrdSheet.draw();
 }
 function open(m){ M = /^\d{4}-\d{2}$/.test(m || '') ? m : mk(new Date()); try{ localStorage.setItem(SK, sh(mk(new Date()), -1) === M ? M : localStorage.getItem(SK) || ''); }catch(e){} bpOrdSheet.push({v: 'x', html: html, tap: tap}); load(M); }
 /* أول 7 أيام في الشهر: الجرس يقول إن تقرير الشهر اللي فات جاهز، لحد ما يتفتح */
 var rd = null, rk = '';
 function ready(){
  var n = new Date(), m = sh(mk(n), -1); if(W.BP_ROLE !== 'manager' || n.getDate() > 7 || D.documentElement.classList.contains('bp-nototals')) return null; try{ if(localStorage.getItem(SK) === m) return null; }catch(e){}
  var k = toLocalDateStr(n); if(rk !== k && typeof sb !== 'undefined' && navigator.onLine){ rk = k; get(m).then(function(o){ rd = o.l.length ? o : null; }, function(){ setTimeout(function(){ rk = ''; }, 6e4); }); }
  return rd && rd.m === m ? {id: m, t: '<bdi>' + E(nm(m)) + '</bdi> · ' + eur(rd.raw)} : null;
 }
 W.bpBnRep = {open: open, ready: ready, get: get};
})();
