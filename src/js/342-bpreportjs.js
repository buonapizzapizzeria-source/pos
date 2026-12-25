/* b38.179: «صمّم تقريرك» — تقرير Excel مفصّل + يوميات الموظفين (للمدير بس) */
(function(){
 if(window.__bpReport) return; window.__bpReport = 1;
 var XLSX_URL = 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js', OKEY = 'bp_report_opts_v1', TKEY = 'bp_report_tpls_v1';
 var WAGE = 'Collaboratori / stipendi', UNK = 'غير محدد';
 function $(i){ return document.getElementById(i); }
 function role(){ return (document.body && document.body.getAttribute('data-role')) || ''; }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
 function load(k, d){ try{ var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }catch(e){ return d; } }
 function keep(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
 function r2(x){ return Math.round((+x || 0) * 100) / 100; }
 function sum(a, f){ return r2(a.reduce(function(p, x){ return p + (+(f ? f(x) : x) || 0); }, 0)); }
 function ymd(d){ return toLocalDateStr(d); }
 function d0(s){ return new Date(s + 'T12:00:00'); }
 function add(s, n){ var d = d0(s); d.setDate(d.getDate() + n); return ymd(d); }
 function must(r){ if(r.error) throw r.error; return r.data || []; }

 /* ---------- لغة التقرير ---------- */
 var L = {
  ar: {wd:['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],
   dash:'📊 اللوحة', daily:'📅 اليومية', pur:'🛒 المشتريات', staff:'👷 الموظفين', emp:'👤 ', pizza:'🍕 البيتزا', items:'🧆 الأصناف', one:'🔎 الصنف', hours:'⏰ ساعات الزحمة', orders:'🧾 الطلبات', close:'🔒 تقفيل الكاش',
   report:'تقرير', from:'من', to:'إلى', days:'يوم', day:'اليوم', cash:'كاش 💵', card:'بوس 💳', app:'أبلكيشن وبونات 📱', due:'دين (لم يُدفع)', bar:'الشريط', tot:'إجمالي اليوم', purCash:'مشتريات كاش', purBank:'مشتريات بنكومات', purOther:'مشتريات أخرى', wages:'سحب الموظفين', netCash:'صافي الكاش', netBank:'صافي البنكومات', net:'صافي اليوم', n:'طلبات', total:'الإجمالي',
   income:'💰 إجمالي الدخل', orders_n:'🧾 عدد الطلبات', avgDay:'📈 متوسط اليوم', purT:'🛒 المشتريات', earnedT:'👷 يوميات الموظفين', profit:'✨ الصافي', profitNote:'الدخل − المشتريات − اليوميات', avgOrder:'متوسط الطلب', best:'أحسن يوم', paidNote:'السحب',
   date:'التاريخ', item:'البند', supplier:'المورد', amount:'المبلغ', via:'دفعت من', vCash:'كاش', vBank:'بنكومات', vPocket:'من جيبي', vCredit:'آجل', drawer:'من الدرج',
   name:'الموظف', earned:'يوميات', withdrawn:'سحب', paid:'دفع / أخدت', owed:'الصافي له', state:'الحالة', sPlus:'🟢 له عندي', sMinus:'🔴 عليه لي', sZero:'⚪ متصفّي', sheet:'كشف', opening:'رصيد سابق', balance:'الرصيد', notes:'ملاحظات',
   rank:'#', prod:'الصنف', qty:'العدد', rev:'الدخل', cmp:'المقارنة', cat:'القسم', cats:'الأقسام', hour:'الساعة', time:'الوقت', type:'النوع', pay:'الدفع', items_c:'الأصناف', num:'رقم',
   fl:'فكة البداية', inn:'إيداعات', spesa:'مصروفات', prel:'سحوبات', expected:'المتوقع', counted:'المعدود', diff:'الفرق', tomorrow:'فكة بكرة', deposit:'للبنك', pos:'جهاز POS',
   chDaily:'الدخل يوم بيوم', chWeek:'الدخل أسبوع بأسبوع', chPay:'الدخل جه إزاي؟', chWd:'متوسط الدخل حسب اليوم (€)', chHour:'ساعات الزحمة (عدد الطلبات)', chType:'توصيل · ترابيزة · استلام (عدد)', filtered:'⚠️ فيه فلتر على الطلبات', allStaff:'كل الموظفين'},
  it: {wd:['Domenica','Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato'],
   dash:'📊 Riepilogo', daily:'📅 Giornaliero', pur:'🛒 Acquisti', staff:'👷 Personale', emp:'👤 ', pizza:'🍕 Pizze', items:'🧆 Prodotti', one:'🔎 Prodotto', hours:'⏰ Ore di punta', orders:'🧾 Ordini', close:'🔒 Chiusure',
   report:'Report', from:'dal', to:'al', days:'giorni', day:'Giorno', cash:'Contanti 💵', card:'Carta 💳', app:'App e buoni 📱', due:'Da pagare', bar:'Andamento', tot:'Totale', purCash:'Acquisti cassa', purBank:'Acquisti carta', purOther:'Acquisti altro', wages:'Prelievi staff', netCash:'Netto contanti', netBank:'Netto carta', net:'Netto', n:'Ordini', total:'TOTALE',
   income:'💰 Incasso', orders_n:'🧾 Ordini', avgDay:'📈 Media giorno', purT:'🛒 Acquisti', earnedT:'👷 Paghe maturate', profit:'✨ Netto', profitNote:'incasso − acquisti − paghe', avgOrder:'media ordine', best:'giorno migliore', paidNote:'prelevato',
   date:'Data', item:'Descrizione', supplier:'Fornitore', amount:'Importo', via:'Pagato da', vCash:'Cassa', vBank:'Carta/Banca', vPocket:'Mia tasca', vCredit:'Da pagare', drawer:'dal cassetto',
   name:'Nome', earned:'Maturato', withdrawn:'Prelevato', paid:'Dato / Preso', owed:'Saldo', state:'Stato', sPlus:'🟢 da dare', sMinus:'🔴 da avere', sZero:'⚪ in pari', sheet:'Scheda', opening:'Saldo precedente', balance:'Saldo', notes:'Note',
   rank:'#', prod:'Prodotto', qty:'Q.tà', rev:'Incasso', cmp:'Confronto', cat:'Categoria', cats:'Categorie', hour:'Ora', time:'Ora', type:'Tipo', pay:'Pagamento', items_c:'Prodotti', num:'N.',
   fl:'Fondo', inn:'Versamenti', spesa:'Spese', prel:'Prelievi', expected:'Atteso', counted:'Contato', diff:'Differenza', tomorrow:'Fondo domani', deposit:'Da versare', pos:'POS',
   chDaily:'Incasso giorno per giorno', chWeek:'Incasso per settimana', chPay:'Metodi di pagamento', chWd:'Media per giorno della settimana (€)', chHour:'Ore di punta (ordini)', chType:'Consegna · Tavolo · Asporto', filtered:'⚠️ ordini filtrati', allStaff:'tutto il personale'}
 };

 /* ---------- الاختيارات ---------- */
 var SECS = [['dash','📊 اللوحة والرسومات'],['daily','📅 اليومية'],['pur','🛒 المشتريات'],['staff','👷 ملخص الموظفين'],['emp','👤 كشف لكل موظف'],['pizza','🍕 البيتزا'],['items','🧆 باقي الأصناف والأقسام'],['hours','⏰ ساعات الزحمة'],['close','🔒 تقفيلات الكاش'],['orders','🧾 قائمة الطلبات']];
 var COLS = [['cash','كاش'],['card','بوس'],['app','أبلكيشن'],['due','دين'],['bar','شريط'],['tot','إجمالي'],['purCash','مشتريات كاش'],['purBank','مشتريات بنك'],['purOther','مشتريات أخرى'],['wages','سحب الموظفين'],['netCash','صافي الكاش'],['netBank','صافي البنك'],['net','صافي اليوم'],['n','عدد الطلبات']];
 var PERIODS = [['today','النهارده'],['yest','امبارح'],['week','الأسبوع ده'],['d7','آخر ٧ أيام'],['month','الشهر ده'],['pmonth','الشهر اللي فات'],['all','من أول يوم'],['one','يوم معيّن'],['range','من … إلى']];
 function defaults(){ return {period:'all', day:'', from:'', to:'', wd:[0,1,2,3,4,5,6], secs:['dash','daily','pur','staff','emp','pizza','items'], cols:['cash','card','app','bar','tot','purCash','purBank','wages','netCash','netBank','net','n'], emps:[], cats:[], q:'', pay:[], type:[], lang:'ar'}; }
 var O = Object.assign(defaults(), load(OKEY, {}));
 var QUICK = [
  ['📅 تقفيل اليومية', {secs:['dash','daily','pur','close'], emps:[], cats:[], q:'', pay:[], type:[]}],
  ['👤 الموظفين بس', {secs:['staff','emp'], emps:[], cats:[], q:'', pay:[], type:[]}],
  ['🛒 المشتريات بس', {secs:['pur'], emps:[], cats:[], q:'', pay:[], type:[]}],
  ['🍕 البيتزا بس', {secs:['pizza'], emps:[], cats:[], q:'', pay:[], type:[]}],
  ['⭐ كله', {secs:SECS.map(function(s){ return s[0]; }), emps:[], cats:[], q:'', pay:[], type:[]}]
 ];

 /* ---------- البيانات ---------- */
 var META = null;
 async function meta(){
  var w = must(await sb.from('staff_workers').select('*').order('sort').order('name'));
  var c = must(await sb.from('bp36_data').select('key,data').eq('key', 'report_cfg'));
  var f = must(await sb.from('orders').select('created_at').order('created_at', {ascending:true}).limit(1));
  var l = must(await sb.from('staff_ledger').select('day').order('day', {ascending:true}).limit(1));
  var menu = must(await sb.from('menu').select('name,category'));
  var cfg = (c[0] && c[0].data) || {};
  var first = [f[0] && ymd(f[0].created_at), l[0] && l[0].day, cfg.start].filter(Boolean).sort();
  var cat = {}; menu.forEach(function(m){ cat[String(m.name).trim().toLowerCase()] = m.category; });
  META = {workers:w, cutoff:cfg.cutoff || '', start:cfg.start || first[0] || ymd(), cat:cat, cats:Array.from(new Set(menu.map(function(m){ return m.category; }))).sort()};
  return META;
 }
 function range(){
  var t = ymd(), a = t, b = t, p = O.period, d = d0(t);
  if(p === 'yest') a = b = add(t, -1);
  else if(p === 'week') a = add(t, -((d.getDay() + 6) % 7));
  else if(p === 'd7') a = add(t, -6);
  else if(p === 'month') a = t.slice(0, 8) + '01';
  else if(p === 'pmonth'){ b = add(t.slice(0, 8) + '01', -1); a = b.slice(0, 8) + '01'; }
  else if(p === 'all') a = META.start;
  else if(p === 'one') a = b = O.day || t;
  else if(p === 'range'){ a = O.from || META.start; b = O.to || t; if(a > b){ var x = a; a = b; b = x; } }
  return [a, b];
 }
 function allDays(a, b){ var out = []; for(var k = a, i = 0; k <= b && i < 1500; k = add(k, 1), i++) if(O.wd.indexOf(d0(k).getDay()) >= 0) out.push(k); return out; }
 function payKey(o){ var p = String(o.payment_method || '').toLowerCase(); return p.indexOf('contanti') >= 0 ? 'cash' : p.indexOf('altro') >= 0 ? 'app' : p.indexOf('da pagare') >= 0 ? 'due' : 'card'; }
 function typeKey(o){ var t = String(o.order_type || '').toLowerCase(); return /consegna|domicilio/.test(t) ? 'Consegna' : /tavolo/.test(t) ? 'Tavolo' : 'Asporto'; }
 function catOf(name){ var n = String(name || '').trim().toLowerCase(); if(META.cat[n]) return META.cat[n]; var b = n.replace(/\s*[\(\[].*$/, '').replace(/\s+(maxi|normale)$/, '').trim(); return META.cat[b] || '—'; }
 function whoIs(txt){
  var t = String(txt || '').toLowerCase(), best = null, len = 0;
  META.workers.forEach(function(w){ [w.name].concat(String(w.aliases || '').split(',')).forEach(function(a){ a = a.trim().toLowerCase(); if(a && a.length > len && t.indexOf(a) >= 0){ best = w.name; len = a.length; } }); });
  return best || UNK;
 }
 async function getOrders(a, b, withItems, say){
  var cols = 'id,order_number,created_at,scheduled_at,is_scheduled,total,payment_method,order_type,status,table_no' + (withItems ? ',order_items(product_name,item_name,size,quantity,line_total,subtotal,unit_price)' : '');
  var colsB = cols.replace(',scheduled_at,is_scheduled', ''), out = [], seen = {}, size = 500;
  var s = new Date(a + 'T00:00:00'), e = new Date(add(b, 1) + 'T00:00:00');
  for(var i = 0; i < 100; i++){
   var rows = must(await bpOrdersInRange(cols, colsB, s, e, {asc:true, range:[i * size, i * size + size - 1]}));
   rows.forEach(function(o){ if(!seen[o.id]){ seen[o.id] = 1; out.push(o); } });
   say(LW('Leggo gli ordini… ', 'بجيب الطلبات… ') + out.length);
   if(rows.length < size) break;
  }
  return out;
 }
 async function paged(q){ var out = []; for(var i = 0; i < 40; i++){ var r = must(await q().range(i * 1000, i * 1000 + 999)); out = out.concat(r); if(r.length < 1000) break; } return out; }

 async function collect(say){
  await meta();
  var rg = range(), a = rg[0], b = rg[1], keys = allDays(a, b), inSet = {}; keys.forEach(function(k){ inSet[k] = 1; });
  if(!keys.length) throw new Error(LW('Nessun giorno in questa scelta', 'مفيش أيام في الاختيار ده'));
  var has = function(s){ return O.secs.indexOf(s) >= 0; };
  var needOrders = has('dash') || has('daily') || has('pizza') || has('items') || has('hours') || has('orders') || !!O.q;
  var needItems = has('pizza') || has('items') || has('orders') || !!O.q || O.cats.length > 0;
  var orders = needOrders ? await getOrders(a, b, needItems, say) : [];
  orders = orders.filter(function(o){
   o.day = ymd(bpEffTs(o)); o.pk = payKey(o); o.tk = typeKey(o);
   return inSet[o.day] && normStatus(o.status) !== 'Annullato' && (!O.pay.length || O.pay.indexOf(o.pk) >= 0) && (!O.type.length || O.type.indexOf(o.tk) >= 0);
  });
  say(LW('Leggo acquisti e presenze…', 'بجيب المشتريات واليوميات…'));
  var pr = must(await sb.from('bp36_data').select('data').eq('key', 'purchases'));
  var from = META.cutoff && META.cutoff < a ? META.cutoff : a;
  var cash = await paged(function(){ return sb.from('cash_days').select('day,data').gte('day', from).lte('day', b).order('day'); });
  var led = await paged(function(){ return sb.from('staff_ledger').select('*').lte('day', b).order('day').order('worker'); });

  var via = {cassa:'vCash', carta:'vBank', tasca:'vPocket', credito:'vCredit'};
  var pur = ((pr[0] && pr[0].data && pr[0].data.list) || []).filter(function(p){ return !p._del && inSet[p.date]; }).map(function(p){
   var lines = (p.lines || []).map(function(l){ return [l.n, l.q ? l.q + (l.u ? ' ' + l.u : '') : ''].join(' ').trim(); }).filter(Boolean).join('، ');
   return {day:p.date, item:[p.note, lines].filter(Boolean).join(' · '), sup:p.supplier || '', amt:+p.total || 0, via:via[p.pay] || 'vCash'};
  });
  /* سحب اليوميات + مصروفات الدرج (من تاريخ البداية بالنظام) */
  var moves = [], closes = [];
  cash.forEach(function(row){
   var D = row.data || {};
   if(inSet[row.day] && D.closed && D.closed.snap) closes.push({day:row.day, s:D.closed.snap});
   if(!META.cutoff || row.day < META.cutoff) return;
   (D.moves || []).forEach(function(m){
    if(m.reason === WAGE) moves.push({day:row.day, worker:whoIs(m.note), amt:+m.amount || 0});
    else if(m.type === 'spesa' && String(m.reason || '').indexOf('Acquisti:') !== 0 && inSet[row.day]) pur.push({day:row.day, item:[m.reason, m.note].filter(Boolean).join(' · '), sup:'', amt:+m.amount || 0, via:'vCash', drawer:true});
   });
  });
  pur.sort(function(x, y){ return x.day < y.day ? -1 : x.day > y.day ? 1 : 0; });

  /* كشف كل موظف */
  var map = {};
  function W(n){ return map[n] || (map[n] = {name:n, opening:0, days:{}}); }
  function cellOf(n, day){ return W(n).days[day] || (W(n).days[day] = {day:day, earned:0, withdrawn:0, paid:0, note:''}); }
  META.workers.forEach(function(w){ W(w.name); });
  led.forEach(function(r){ var c = cellOf(r.worker, r.day); c.earned += +r.earned; c.withdrawn += +r.withdrawn; c.paid += +r.paid; if(r.note) c.note = r.note; });
  moves.forEach(function(m){ cellOf(m.worker, m.day).withdrawn += m.amt; });
  var wagesByDay = {}; /* كل الموظفين، حتى لو التقرير لموظف واحد */
  Object.keys(map).forEach(function(n){ Object.keys(map[n].days).forEach(function(k){ if(inSet[k]) wagesByDay[k] = r2((wagesByDay[k] || 0) + map[n].days[k].withdrawn); }); });
  var emps = Object.keys(map).map(function(n){
   var w = map[n], rows = [];
   Object.keys(w.days).sort().forEach(function(k){
    var c = w.days[k];
    if(k < a && O.wd.length === 7) w.opening = r2(w.opening + c.earned - c.withdrawn + c.paid);
    else if(inSet[k]) rows.push(c);
   });
   return {name:n, opening:w.opening, rows:rows};
  }).filter(function(e){ return (!O.emps.length || O.emps.indexOf(e.name) >= 0) && (e.rows.length || e.opening); });
  emps.forEach(function(e){ e.earned = sum(e.rows, function(r){ return r.earned; }); e.withdrawn = sum(e.rows, function(r){ return r.withdrawn; }); e.paid = sum(e.rows, function(r){ return r.paid; }); e.owed = r2(e.opening + e.earned - e.withdrawn + e.paid);
   e.adv = r2(e.paid + (O.wd.length === 7 ? sum(Object.keys(map[e.name].days).filter(function(k){ return k < a; }), function(k){ return map[e.name].days[k].paid; }) : 0));
   });

  var days = keys.map(function(k){
   var os = orders.filter(function(o){ return o.day === k; }), x = {d:k, n:os.length};
   ['cash','card','app','due'].forEach(function(p){ x[p] = sum(os.filter(function(o){ return o.pk === p; }), function(o){ return bpNet(o); }); }); x.app = r2(x.app + sum(os, function(o){ return (bpBn(o) || {}).tot || 0; })); /* b38.486: البونات بتتحصّل بعدين زي التطبيقات */
   x.tot = r2(x.cash + x.card + x.app + x.due);
   var ps = pur.filter(function(p){ return p.day === k; });
   x.purCash = sum(ps.filter(function(p){ return p.via === 'vCash'; }), function(p){ return p.amt; });
   x.purBank = sum(ps.filter(function(p){ return p.via === 'vBank'; }), function(p){ return p.amt; });
   x.purOther = r2(sum(ps, function(p){ return p.amt; }) - x.purCash - x.purBank);
   x.wages = wagesByDay[k] || 0;
   x.netCash = r2(x.cash - x.purCash - x.wages); x.netBank = r2(x.card - x.purBank); x.net = r2(x.netCash + x.netBank + x.app);
   return x;
  });
  /* لا نعرض أياماً فارغة تماماً */
  var used = days.filter(function(x){ return x.n || x.purCash || x.purBank || x.purOther || x.wages; });
  if(used.length) days = used;

  var items = {}, catF = O.cats, q = O.q.trim().toLowerCase(), oneDays = {};
  orders.forEach(function(o){
   (o.order_items || []).forEach(function(i){
    var n = String(i.product_name || i.item_name || '—').trim(), c = catOf(n);
    if(catF.length && catF.indexOf(c) < 0) return;
    if(q && n.toLowerCase().indexOf(q) < 0) return;
    var qty = +i.quantity || 0, v = +(i.line_total != null ? i.line_total : i.subtotal != null ? i.subtotal : qty * i.unit_price) || 0;
    var it = items[n] || (items[n] = {name:n, cat:c, qty:0, rev:0}); it.qty += qty; it.rev = r2(it.rev + v);
    if(q){ var dd = oneDays[o.day] || (oneDays[o.day] = {day:o.day, qty:0, rev:0}); dd.qty += qty; dd.rev = r2(dd.rev + v); }
   });
  });
  var list = Object.keys(items).map(function(k){ return items[k]; }).sort(function(x, y){ return y.qty - x.qty || y.rev - x.rev; });
  return {a:a, b:b, days:days, orders:orders, pur:pur, emps:emps, closes:closes, items:list, oneDays:Object.keys(oneDays).sort().map(function(k){ return oneDays[k]; })};
 }

 /* ---------- Excel ---------- */
 var C = {navy:'1B2440', red:'B3261E', green:'1E7F4F', blue:'1F5FBF', orange:'D9730D', purple:'6D3FC0', gold:'E9B949', cream:'FBF7EF', line:'E7DFCF', grey:'6B7280', white:'FFFFFF', mint:'E6F4EC', rose:'FCEBE9', sky:'E9F1FC', sand:'FFF4D6', lav:'F1EBFB'};
 var EUR = '#,##0.00 "€";[Red]-#,##0.00 "€";"–"';
 function lib(){
  if(window.ExcelJS) return Promise.resolve();
  return new Promise(function(ok, no){ var s = document.createElement('script'); s.src = XLSX_URL; s.onload = ok; s.onerror = function(){ s.remove(); no(new Error(LW('Serve la rete per Excel · riprova', 'مكتبة Excel محتاجة نت · جرّب تاني'))); }; document.head.appendChild(s); });
 }
 function col(n){ var s = ''; while(n > 0){ n--; s = String.fromCharCode(65 + n % 26) + s; n = Math.floor(n / 26); } return s; }

 /* b38.545: كان متعرّف جوه build() بس، واسم الملف برّاها: «SHOP is not defined» */
 function shopN(){ try{ return (window.bpBrandName && window.bpBrandName()) || 'Pizzeria'; }catch(e){ return 'Pizzeria'; } }
 function build(R){
  var SHOP = shopN(), T_ = Object.assign({}, L[O.lang] || L.ar), rtl = O.lang === 'ar', has = function(s){ return O.secs.indexOf(s) >= 0; };
  if(O.wd.length < 7){ T_.owed = O.lang === 'it' ? 'Saldo giorni scelti' : 'صافي الأيام المختارة'; }
  var wb = new ExcelJS.Workbook(), used = {};
  var fill = function(c){ return {type:'pattern', pattern:'solid', fgColor:{argb:'FF' + c}}; };
  var thin = {style:'thin', color:{argb:'FF' + C.line}}, F = function(f, r){ return {formula:f, result:r}; };
  var dm = function(s){ return +s.slice(8) + '/' + +s.slice(5, 7); };
  var label = function(s){ return T_.wd[d0(s).getDay()] + ' ' + dm(s) + (R.a.slice(0, 4) !== R.b.slice(0, 4) ? '/' + s.slice(0, 4) : ''); };
  var period = SHOP + ' · ' + (R.a === R.b ? label(R.a) + '/' + R.a.slice(0, 4) : T_.from + ' ' + dm(R.a) + ' ' + T_.to + ' ' + dm(R.b) + '/' + R.b.slice(0, 4)) + (O.wd.length < 7 ? ' · ' + O.wd.map(function(i){ return T_.wd[i]; }).join('، ') : '') + (O.pay.length || O.type.length ? ' · ' + T_.filtered : '');
  function cell(ws, a, v, o){
   o = o || {}; var c = ws.getCell(a); c.value = v;
   c.font = {name:'Arial', size:o.size || 11, bold:!!o.bold, color:{argb:'FF' + (o.color || C.navy)}};
   if(o.fill) c.fill = fill(o.fill);
   c.alignment = {horizontal:o.h || 'center', vertical:'middle', wrapText:!!o.wrap, readingOrder:rtl ? 'rtl' : 'ltr'};
   if(o.fmt) c.numFmt = o.fmt;
   if(o.border) c.border = {top:thin, bottom:thin, left:thin, right:thin};
   return c;
  }
  function sheet(name, widths, color){
   var base = String(name).replace(/[\[\]\*\?\/\\:]/g, ' ').slice(0, 28), n = base, i = 2;
   while(used[n.toLowerCase()]) n = base + ' ' + i++;
   used[n.toLowerCase()] = 1;
   var ws = wb.addWorksheet(n, {views:[{rightToLeft:rtl, showGridLines:false}], properties:{tabColor:{argb:'FF' + color}}, pageSetup:{paperSize:9, orientation:'landscape', fitToPage:true, fitToWidth:1, fitToHeight:0, margins:{left:.3, right:.3, top:.4, bottom:.4, header:.2, footer:.2}}});
   ws.columns = widths.map(function(w){ return {width:w}; });
   return ws;
  }
  function banner(ws, n, title, sub, color){
   for(var r = 1; r <= 3; r++) if(n > 1) ws.mergeCells('A' + r + ':' + col(n) + r);
   cell(ws, 'A1', title, {size:20, bold:true, color:C.white, fill:C.navy}); ws.getRow(1).height = 40;
   cell(ws, 'A2', sub, {size:11, color:'D8DCE8', fill:C.navy, wrap:true}); ws.getRow(2).height = 30;
   cell(ws, 'A3', '', {fill:color}); ws.getRow(3).height = 5;
  }
  function head(ws, row, labels, color){ labels.forEach(function(l, i){ cell(ws, col(i + 1) + row, l, {bold:true, color:C.white, fill:color, wrap:true, border:true}); }); ws.getRow(row).height = 34; }
  /* جدول عام: cols = [{t, w, fmt, v(row), total, f(row,r), o(row)}] */
  function table(ws, start, cols, data, color, zebra){
   head(ws, start, cols.map(function(c){ return c.t; }), color || C.navy);
   data.forEach(function(x, i){
    var r = start + 1 + i, bg = i % 2 ? (zebra || C.cream) : C.white;
    cols.forEach(function(c, j){
     var v = c.v(x, i), f = c.f && c.f(x, r), extra = c.o ? c.o(x, v) : {};
     cell(ws, col(j + 1) + r, f ? F(f, v) : v, Object.assign({fill:bg, border:true, fmt:c.fmt, h:c.h, wrap:c.wrap}, extra));
    });
   });
   var last = start + data.length, tr = last + 1;
   if(data.length && cols.some(function(c){ return c.total; })){
    cols.forEach(function(c, j){
     var L2 = col(j + 1), v = j === 0 ? T_.total : c.total ? F('SUM(' + L2 + (start + 1) + ':' + L2 + last + ')', sum(data, c.v)) : '';
     cell(ws, L2 + tr, v, {bold:true, color:C.white, fill:C.navy, fmt:c.fmt, border:true});
    });
    ws.getRow(tr).height = 26;
   }
   return tr;
  }
  var tot = {}; ['cash','card','app','due','tot','n','purCash','purBank','purOther','wages','netCash','netBank','net'].forEach(function(k){ tot[k] = sum(R.days, function(x){ return x[k]; }); });
  var purT = sum(R.pur, function(p){ return p.amt; }), earned = sum(R.emps, function(e){ return e.earned; }), drawn = sum(R.emps, function(e){ return e.withdrawn; });

  /* اللوحة */
  if(has('dash')){
   var s1 = sheet(T_.dash, [2,17,17,3,17,17,3,17,17,2], C.red);
   banner(s1, 10, '🍕 ' + T_.report + ' ' + SHOP, period + ' · ' + R.days.length + ' ' + T_.days, C.gold);
   var card = function(c1, r, lab, val, note, color, bg, fmt){
    var c2 = String.fromCharCode(c1.charCodeAt(0) + 1); [r, r + 1, r + 2].forEach(function(i){ s1.mergeCells(c1 + i + ':' + c2 + i); });
    cell(s1, c1 + r, lab, {bold:true, color:C.white, fill:color}); cell(s1, c1 + (r + 1), val, {size:20, bold:true, color:color, fill:bg, fmt:fmt || EUR}); cell(s1, c1 + (r + 2), note, {size:9, color:C.grey, fill:bg, wrap:true});
    s1.getRow(r).height = 22; s1.getRow(r + 1).height = 36; s1.getRow(r + 2).height = 28;
   };
   var best = R.days.reduce(function(p, x){ return x.tot > p.tot ? x : p; }, R.days[0]);
   card('B', 5, T_.income, tot.tot, T_.cash + ' ' + Math.round(tot.cash) + ' · ' + T_.card + ' ' + Math.round(tot.card) + ' · ' + T_.app + ' ' + Math.round(tot.app), C.green, C.mint);
   card('E', 5, T_.orders_n, tot.n, T_.avgOrder + ' ' + (tot.n ? (tot.tot / tot.n).toFixed(2) : 0) + ' €', C.blue, C.sky, '#,##0');
   card('H', 5, T_.avgDay, r2(tot.tot / R.days.length), T_.best + ': ' + label(best.d) + ' (' + Math.round(best.tot) + ' €)', C.purple, C.lav);
   card('B', 9, T_.purT, purT, T_.vCash + ' ' + Math.round(tot.purCash) + ' € · ' + T_.vBank + ' ' + Math.round(tot.purBank) + ' €', C.orange, C.sand);
   card('E', 9, T_.earnedT, earned, T_.paidNote + ' ' + Math.round(drawn) + ' €', C.red, C.rose);
   card('H', 9, T_.profit, O.pay.length || O.type.length || O.emps.length ? '—' : r2(tot.tot - purT - earned), T_.profitNote, C.navy, C.cream);
   s1.getRow(4).height = 10; s1.getRow(8).height = 10;
   charts(wb, s1, R, tot, T_, rtl);
  }

  /* المشتريات (قبل اليومية عشان المعادلات) */
  var purName = T_.pur.replace(/'/g, "''"), purLast = 5 + R.pur.length;
  var withPur = has('pur') && R.pur.length;

  /* اليومية */
  if(has('daily')){
   var max = Math.max.apply(null, R.days.map(function(x){ return x.tot; }).concat([1]));
   var cols = O.cols.filter(function(k){ return (k !== 'due' || tot.due) && (k !== 'purOther' || tot.purOther); });
   cols = COLS.map(function(c){ return c[0]; }).filter(function(k){ return cols.indexOf(k) >= 0; });
   var at = {}; cols.forEach(function(k, j){ at[k] = col(j + 2); });
   var same = function(expr, deps){ return function(x, r){ return deps.every(function(k){ return at[k]; }) ? expr.replace(/\{(\w+)\}/g, function(m, k){ return at[k] + r; }) : null; }; };
   var sumifs = function(viaKey){ return function(x, r){ return withPur ? "SUMIFS('" + purName + "'!$D$6:$D$" + purLast + ",'" + purName + "'!$A$6:$A$" + purLast + ",A" + r + ",'" + purName + "'!$E$6:$E$" + purLast + ",\"" + T_[viaKey] + "\")" : null; }; };
   var due = at.due ? '+{due}' : '';
   var FX = {tot:same('{cash}+{card}+{app}' + due, ['cash','card','app']), purCash:sumifs('vCash'), purBank:sumifs('vBank'),
    netCash:same('{cash}-{purCash}-{wages}', ['cash','purCash','wages']), netBank:same('{card}-{purBank}', ['card','purBank']), net:same('{netCash}+{netBank}+{app}', ['netCash','netBank','app'])};
   var defs = [{t:T_.day, v:function(x){ return label(x.d); }, o:function(x){ var we = [5,6].indexOf(d0(x.d).getDay()) >= 0; return we ? {bold:true, fill:C.sand} : {bold:true}; }}];
   cols.forEach(function(k){
    if(k === 'bar') defs.push({t:T_.bar, v:function(x){ return x.tot ? '█'.repeat(Math.max(1, Math.round(x.tot / max * 8))) : ''; }, h:'right', o:function(x){ return {size:8, color:x.tot === max ? C.red : C.green}; }});
    else defs.push({t:T_[k], v:function(x){ return x[k]; }, f:FX[k], fmt:k === 'n' ? '#,##0' : EUR, total:true, o:k === 'net' ? function(x, v){ return {bold:true, fill:v < 0 ? C.rose : C.mint}; } : k === 'tot' ? function(){ return {bold:true}; } : null});
   });
   var s2 = sheet(T_.daily, [20].concat(cols.map(function(k){ return k === 'n' ? 9 : 13; })), C.green);
   banner(s2, defs.length, T_.daily, period, C.green);
   table(s2, 5, defs, R.days, C.navy);
   s2.views = [{rightToLeft:rtl, showGridLines:false, state:'frozen', ySplit:5, xSplit:1}]; s2.pageSetup.printTitlesRow = '5:5';
  }

  if(has('pur')){
   var s3 = sheet(T_.pur, [20,44,24,14,16], C.orange);
   banner(s3, 5, T_.pur, period, C.orange);
   table(s3, 5, [{t:T_.date, v:function(p){ return label(p.day); }}, {t:T_.item, v:function(p){ return p.item || (p.drawer ? T_.drawer : '—'); }, h:rtl ? 'right' : 'left', wrap:true}, {t:T_.supplier, v:function(p){ return p.sup || (p.drawer ? T_.drawer : '—'); }, wrap:true},
    {t:T_.amount, v:function(p){ return p.amt; }, fmt:EUR, total:true, o:function(){ return {bold:true}; }}, {t:T_.via, v:function(p){ return T_[p.via]; }, o:function(p){ return {bold:true, color:p.via === 'vBank' ? C.blue : C.green}; }}], R.pur);
   if(R.pur.length) s3.autoFilter = 'A5:E' + purLast;
  }

  var state = function(v, e){ var d = split(v, e.adv, rateOf(e.name), !rtl, hrOf(e.name)); return (v > 0 ? T_.sPlus : v < 0 ? T_.sMinus : T_.sZero) + (d ? ' (' + d + ')' : ''); };
  if(has('staff')){
   var s4 = sheet(T_.staff, [22,15,14,14,15,15,52], C.red);
   banner(s4, 7, T_.staff, period, C.red);
   table(s4, 5, [{t:T_.name, v:function(e){ return e.name; }, o:function(){ return {bold:true}; }}, {t:T_.opening, v:function(e){ return e.opening; }, fmt:EUR, total:true},
    {t:T_.earned, v:function(e){ return e.earned; }, fmt:EUR, total:true}, {t:T_.withdrawn, v:function(e){ return e.withdrawn; }, fmt:EUR, total:true}, {t:T_.paid, v:function(e){ return e.paid; }, fmt:EUR, total:true},
    {t:T_.owed, v:function(e){ return e.owed; }, f:function(e, r){ return 'B' + r + '+C' + r + '-D' + r + '+E' + r; }, fmt:EUR, total:true, o:function(){ return {bold:true}; }}, {t:T_.state, v:function(e){ return state(e.owed, e); }}], R.emps);
  }
  if(has('emp')) R.emps.forEach(function(e){
   var s = sheet(T_.emp + e.name, [20,13,13,15,15,30], C.purple);
   banner(s, 6, '👤 ' + T_.sheet + ' ' + e.name, period + ' · ' + T_.owed + ': ' + e.owed.toFixed(2) + ' € ' + state(e.owed, e), C.purple);
   var bal = e.opening, rows = [{open:true, day:'', earned:0, withdrawn:0, paid:0, note:'', bal:bal}].concat(e.rows.map(function(r){ bal = r2(bal + r.earned - r.withdrawn + r.paid); return Object.assign({bal:bal}, r); }));
   table(s, 5, [{t:T_.day, v:function(r){ return r.open ? T_.opening : label(r.day); }, o:function(){ return {bold:true}; }}, {t:T_.earned, v:function(r){ return r.earned; }, fmt:EUR, total:true}, {t:T_.withdrawn, v:function(r){ return r.withdrawn; }, fmt:EUR, total:true}, {t:T_.paid, v:function(r){ return r.paid; }, fmt:EUR, total:true},
    {t:T_.balance, v:function(r){ return r.bal; }, f:function(r, n){ return r.open ? null : 'E' + (n - 1) + '+B' + n + '-C' + n + '+D' + n; }, fmt:EUR, o:function(){ return {bold:true}; }}, {t:T_.notes, v:function(r){ return r.note || ''; }, wrap:true}], rows, C.navy, C.lav);
  });

  function rank(ws, row, title, list, color){
   ws.mergeCells('A' + row + ':F' + row); cell(ws, 'A' + row, title, {bold:true, size:14, color:color, h:rtl ? 'right' : 'left'});
   var max = Math.max.apply(null, list.map(function(x){ return x.qty; }).concat([1]));
   return table(ws, row + 1, [{t:T_.rank, v:function(x, i){ return i < 3 ? ['🥇','🥈','🥉'][i] : i + 1; }}, {t:T_.prod, v:function(x){ return x.name; }, o:function(){ return {bold:true}; }}, {t:T_.cat, v:function(x){ return x.cat; }},
    {t:T_.qty, v:function(x){ return x.qty; }, fmt:'#,##0', total:true}, {t:T_.rev, v:function(x){ return x.rev; }, fmt:EUR, total:true}, {t:T_.cmp, v:function(x){ return '█'.repeat(Math.max(1, Math.round(x.qty / max * 24))); }, h:rtl ? 'right' : 'left', o:function(){ return {size:9, color:color}; }}], list, color) + 2;
  }
  var isPizza = function(x){ return /pizz|calzon/i.test(x.cat); };
  if(has('pizza')){
   var s5 = sheet(T_.pizza, [7,32,14,11,15,30], C.orange);
   banner(s5, 6, T_.pizza, period, C.red);
   rank(s5, 5, T_.pizza, R.items.filter(isPizza), C.red);
  }
  if(has('items')){
   var s6 = sheet(T_.items, [7,32,14,11,15,30], C.blue);
   banner(s6, 6, T_.items, period, C.blue);
   var cats = {}; R.items.forEach(function(x){ var c = cats[x.cat] || (cats[x.cat] = {name:x.cat, cat:x.cat, qty:0, rev:0}); c.qty += x.qty; c.rev = r2(c.rev + x.rev); });
   var y = rank(s6, 5, T_.cats, Object.keys(cats).map(function(k){ return cats[k]; }).sort(function(a, b){ return b.rev - a.rev; }), C.green);
   rank(s6, y, T_.items, R.items.filter(function(x){ return !isPizza(x); }), C.blue);
  }
  if(O.q.trim()){
   var s7 = sheet(T_.one + ' ' + O.q.trim(), [22,13,16], C.purple);
   banner(s7, 3, '🔎 ' + O.q.trim(), period, C.purple);
   table(s7, 5, [{t:T_.day, v:function(x){ return label(x.day); }, o:function(){ return {bold:true}; }}, {t:T_.qty, v:function(x){ return x.qty; }, fmt:'#,##0', total:true}, {t:T_.rev, v:function(x){ return x.rev; }, fmt:EUR, total:true}], R.oneDays, C.navy, C.lav);
  }
  if(has('hours')){
   var hrs = {}; R.orders.forEach(function(o){ var h = new Date(bpEffTs(o)).getHours(); var x = hrs[h] || (hrs[h] = {h:h, n:0, v:0}); x.n++; x.v = r2(x.v + (+o.total || 0)); });
   var s8 = sheet(T_.hours, [14,12,16], C.orange);
   banner(s8, 3, T_.hours, period, C.orange);
   table(s8, 5, [{t:T_.hour, v:function(x){ return x.h + ':00'; }}, {t:T_.n, v:function(x){ return x.n; }, fmt:'#,##0', total:true}, {t:T_.rev, v:function(x){ return x.v; }, fmt:EUR, total:true}], Object.keys(hrs).map(function(k){ return hrs[k]; }).sort(function(a, b){ return a.h - b.h; }));
  }
  if(has('close')){
   var keys = [['n','n'],['rev','rev'],['cash','cash'],['card','card'],['float','fl'],['in','inn'],['spesa','spesa'],['prel','prel'],['expected','expected'],['counted','counted'],['diff','diff'],['tomorrow','tomorrow'],['deposit','deposit'],['pos','pos']];
   var s9 = sheet(T_.close, [20].concat(keys.map(function(){ return 13; })), C.navy);
   banner(s9, keys.length + 1, T_.close, period, C.gold);
   table(s9, 5, [{t:T_.day, v:function(x){ return label(x.day); }, o:function(){ return {bold:true}; }}].concat(keys.map(function(k){ return {t:T_[k[1]], v:function(x){ var v = x.s[k[0]]; return v == null ? '' : +v; }, fmt:k[0] === 'n' ? '#,##0' : EUR, total:['rev','cash','card','in','spesa','prel','diff','deposit','pos','n'].indexOf(k[0]) >= 0, o:k[0] === 'diff' ? function(x, v){ return {bold:true, fill:v < 0 ? C.rose : C.mint}; } : null}; })), R.closes);
  }
  if(has('orders')){
   var s10 = sheet(T_.orders, [10,20,9,13,13,13,60], C.blue);
   banner(s10, 7, T_.orders, period, C.blue);
   table(s10, 5, [{t:T_.num, v:function(o){ return o.order_number == null ? '' : o.order_number; }}, {t:T_.day, v:function(o){ return label(o.day); }}, {t:T_.time, v:function(o){ return new Date(bpEffTs(o)).toLocaleTimeString('it-IT', {hour:'2-digit', minute:'2-digit'}); }},
    {t:T_.type, v:function(o){ return o.tk + (o.table_no ? ' ' + o.table_no : ''); }}, {t:T_.pay, v:function(o){ return o.payment_method || ''; }}, {t:T_.amount, v:function(o){ return +o.total || 0; }, fmt:EUR, total:true},
    {t:T_.items_c, v:function(o){ return (o.order_items || []).map(function(i){ return i.quantity + '× ' + (i.product_name || i.item_name); }).join(' · '); }, wrap:true, h:rtl ? 'right' : 'left'}], R.orders);
   s10.views = [{rightToLeft:rtl, showGridLines:false, state:'frozen', ySplit:5}];
  }
  return wb;
 }

 /* ---------- الرسومات ---------- */
 function charts(wb, ws, R, tot, T_, rtl){
  var font = function(g, s, w){ g.font = (w || 700) + ' ' + s + 'px Cairo, system-ui, Arial, sans-serif'; };
  var tx = function(g, s, x, y, size, color, w, al){ font(g, size, w); g.fillStyle = color; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
  var box = function(g, x, y, w, h, c){ g.fillStyle = c; g.fillRect(x, y, w, h); };
  function canvas(w, h, title){ var cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; var g = cv.getContext('2d'); g.scale(2, 2); box(g, 0, 0, w, h, '#fff'); g.direction = rtl ? 'rtl' : 'ltr'; tx(g, title, rtl ? w - 16 : 16, 22, 18, '#1B2440', 900, rtl ? 'right' : 'left'); return [cv, g]; }
  var place = function(cv, c, r, w, h){ ws.addImage(wb.addImage({base64:cv.toDataURL('image/png'), extension:'png'}), {tl:{col:c, row:r}, ext:{width:w, height:h}}); };
  var PAY = [['cash','#1E7F4F'],['card','#1F5FBF'],['app','#D9730D'],['due','#B3261E']].filter(function(p){ return tot[p[0]]; });
  var name = function(k){ return T_[k].replace(/[💵💳📱]/gu, '').trim(); };
  var row = 12.5;
  function bars(title, labels, vals, color, hi, w, h){
   var c = canvas(w, h, title), g = c[1], max = Math.max.apply(null, vals.concat([1])), B = h - 30, step = (w - 30) / vals.length, bw = Math.min(step * .66, 60);
   vals.forEach(function(v, i){ var bh = v / max * (B - 75), x = (rtl ? w - 15 - (i + 1) * step : 15 + i * step) + (step - bw) / 2; box(g, x, B - bh, bw, bh, v === max ? hi : color); if(v) tx(g, String(Math.round(v)), x + bw / 2, B - bh - 11, vals.length > 8 ? 10 : 13, '#1B2440'); tx(g, labels[i], x + bw / 2, B + 15, vals.length > 8 ? 9 : 12, '#6B7280'); });
   return c[0];
  }
  if(R.days.length > 1){
   var data = R.days, weekly = data.length > 62;
   if(weekly){ var m = {}, arr = []; data.forEach(function(x){ var d = d0(x.d), k = add(x.d, -((d.getDay() + 6) % 7)); if(!m[k]) arr.push(m[k] = {d:k, cash:0, card:0, app:0, due:0, tot:0}); ['cash','card','app','due','tot'].forEach(function(p){ m[k][p] += x[p]; }); }); data = arr; }
   var W = 1100, H = 360, c = canvas(W, H, weekly ? T_.chWeek : T_.chDaily), g = c[1], B = H - 46, Tp = 58, Lm = 55;
   var mx = Math.max.apply(null, data.map(function(x){ return x.tot; }).concat([1])), stepV = Math.pow(10, Math.floor(Math.log10(mx))) / (mx / Math.pow(10, Math.floor(Math.log10(mx))) < 3 ? 5 : 2), top = Math.ceil(mx / stepV) * stepV, sy = function(v){ return v / top * (B - Tp); };
   for(var v = 0; v <= top + 1e-6; v += stepV){ var y = B - sy(v); box(g, Lm, y, W - Lm - 15, 1, '#EDE7DA'); tx(g, Math.round(v) + '€', Lm - 8, y, 11, '#6B7280', 400); }
   PAY.forEach(function(p, i){ var px = (rtl ? 420 : W - 420) - (rtl ? 1 : -1) * i * 100; box(g, px - 6, 16, 12, 12, p[1]); tx(g, name(p[0]), rtl ? px - 12 : px + 12, 22, 13, '#1B2440', 700, rtl ? 'right' : 'left'); });
   var step = (W - Lm - 25) / data.length, bw = Math.min(step * .68, 70), every = Math.ceil(data.length / 40);
   var best = data.reduce(function(a, b){ return b.tot > a.tot ? b : a; });
   data.forEach(function(x, i){
    var px = (rtl ? W - 20 - (i + 1) * step : Lm + 5 + i * step) + (step - bw) / 2, yy = B;
    PAY.forEach(function(p){ var bh = sy(x[p[0]]); if(bh > 0){ box(g, px, yy - bh, bw, bh, p[1]); yy -= bh; } });
    if(x === best && x.tot) tx(g, '★ ' + Math.round(x.tot) + '€', px + bw / 2, yy - 11, 13, '#B3261E', 900);
    if(i % every === 0){ g.save(); g.translate(px + bw / 2, B + 18); g.rotate(-Math.PI / 4); tx(g, +x.d.slice(8) + '/' + +x.d.slice(5, 7), 0, 0, 10, [5,6].indexOf(d0(x.d).getDay()) >= 0 && !weekly ? '#B3261E' : '#6B7280'); g.restore(); }
   });
   place(c[0], 1, row, 900, 295); row += 16;
  }
  var half = [];
  if(tot.tot){
   var d = canvas(540, 330, T_.chPay), g2 = d[1], a = -Math.PI / 2, cx = rtl ? 165 : 375, cy = 185;
   PAY.forEach(function(p, i){
    var s = tot[p[0]] / tot.tot * Math.PI * 2; g2.beginPath(); g2.moveTo(cx, cy); g2.arc(cx, cy, 118, a, a + s); g2.fillStyle = p[1]; g2.fill(); a += s;
    var y = 100 + i * 58, x = rtl ? 506 : 34; box(g2, x - 8, y - 8, 16, 16, p[1]); tx(g2, name(p[0]), rtl ? x - 16 : x + 16, y, 15, '#1B2440', 900, rtl ? 'right' : 'left'); tx(g2, Math.round(tot[p[0]] / tot.tot * 100) + '% · ' + Math.round(tot[p[0]]) + ' €', rtl ? x - 16 : x + 16, y + 22, 12, '#6B7280', 700, rtl ? 'right' : 'left');
   });
   g2.beginPath(); g2.arc(cx, cy, 72, 0, 7); g2.fillStyle = '#fff'; g2.fill(); tx(g2, Math.round(tot.tot) + ' €', cx, cy, 22, '#1B2440', 900);
   half.push(d[0]);
  }
  if(R.days.length > 7){
   var order = [1,2,3,4,5,6,0].filter(function(i){ return O.wd.indexOf(i) >= 0; });
   half.push(bars(T_.chWd, order.map(function(i){ return T_.wd[i]; }), order.map(function(i){ var x = R.days.filter(function(q){ return d0(q.d).getDay() === i; }); return x.length ? sum(x, function(q){ return q.tot; }) / x.length : 0; }), '#8FB3E8', '#1F5FBF', 540, 330));
  }
  if(R.orders.length){
   var hr = {}; R.orders.forEach(function(o){ var h = new Date(bpEffTs(o)).getHours(); hr[h] = (hr[h] || 0) + 1; });
   var hs = Object.keys(hr).map(Number).sort(function(a, b){ return a - b; });
   half.push(bars(T_.chHour, hs.map(function(h){ return h + ':00'; }), hs.map(function(h){ return hr[h]; }), '#F2C38B', '#D9730D', 540, 330));
   var ty = ['Consegna','Tavolo','Asporto'];
   half.push(bars(T_.chType, ty, ty.map(function(t){ return R.orders.filter(function(o){ return o.tk === t; }).length; }), '#C3B1E8', '#6D3FC0', 540, 330));
  }
  half.forEach(function(cv, i){ place(cv, i % 2 ? 5 : 1, row + Math.floor(i / 2) * 14.5, 440, 269); });
 }

 /* ---------- التصدير ---------- */
 var busy = false;
 async function run(share){
  if(busy) return; busy = true;
  var say = function(t){ var m = $('bpRepMsg'); if(m) m.textContent = t; };
  try{
   if(!O.secs.length && !O.q.trim()) throw new Error(LW('Scegli almeno una parte', 'اختار قسم واحد على الأقل'));
   say(LW('Preparo…', 'بجهّز…')); await lib();
   try{ await Promise.all(['700 14px Cairo','900 18px Cairo'].map(function(f){ return document.fonts.load(f, 'تقرير'); })); }catch(e){}
   var R = await collect(say);
   say(LW('Creo il file…', 'برسم الملف…'));
   var buf = await build(R).xlsx.writeBuffer();
   var fname = shopN().replace(/[^\w\u0600-\u06FF-]+/g, '') + ' ' + (O.emps.length === 1 ? O.emps[0] + ' ' : '') + R.a + (R.a === R.b ? '' : ' ' + R.b) + '.xlsx';
   var blob = new Blob([buf], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
   if(share){
    var file = new File([blob], fname, {type:blob.type});
    if(navigator.canShare && navigator.canShare({files:[file]})){
     try{ await navigator.share({files:[file], title:fname}); say('✅ ' + LW('Fatto', 'تم')); }catch(e){ if(e.name !== 'AbortError') save(blob, fname, say); else say(''); }
    } else save(blob, fname, say);
   } else save(blob, fname, say);
  }catch(e){ console.warn('[report]', e); say('⚠️ ' + (e && e.message || e)); }
  busy = false;
 }
 function save(blob, name, say){
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 60000);
  say('✅ ' + LW('File scaricato: ', 'نزل الملف: ') + name);
 }

 /* ---------- الشاشة ---------- */
 var IT = {'📊 اللوحة والرسومات':'📊 Riepilogo e grafici', '📅 اليومية':'📅 Giorno per giorno', '🛒 المشتريات':'🛒 Acquisti', '👷 ملخص الموظفين':'👷 Riepilogo personale', '👤 كشف لكل موظف':'👤 Scheda di ognuno', '🍕 البيتزا':'🍕 Pizze', '🧆 باقي الأصناف والأقسام':'🧆 Altri prodotti e categorie', '⏰ ساعات الزحمة':'⏰ Ore di punta', '🔒 تقفيلات الكاش':'🔒 Chiusure di cassa', '🧾 قائمة الطلبات':'🧾 Elenco ordini', 'كاش':'Contanti', 'بوس':'Carta', 'أبلكيشن':'App e buoni', 'دين':'Da pagare', 'شريط':'Barra', 'إجمالي':'Totale', 'مشتريات كاش':'Acquisti in contanti', 'مشتريات بنك':'Acquisti con carta', 'مشتريات أخرى':'Altri acquisti', 'سحب الموظفين':'Prelievi personale', 'صافي الكاش':'Netto contanti', 'صافي البنك':'Netto carta', 'صافي اليوم':'Netto del giorno', 'عدد الطلبات':'N° ordini', 'النهارده':'Oggi', 'امبارح':'Ieri', 'الأسبوع ده':'Questa settimana', 'آخر ٧ أيام':'Ultimi 7 giorni', 'الشهر ده':'Questo mese', 'الشهر اللي فات':'Mese scorso', 'من أول يوم':'Dal primo giorno', 'يوم معيّن':'Un giorno preciso', 'من … إلى':'Da … a', '📅 تقفيل اليومية':'📅 Chiusura giornaliera', '👤 الموظفين بس':'👤 Solo personale', '🛒 المشتريات بس':'🛒 Solo acquisti', '🍕 البيتزا بس':'🍕 Solo pizze', '⭐ كله':'⭐ Tutto', 'توصيل':'Consegna', 'ترابيزة':'Tavolo', 'استلام':'Asporto', 'الكل':'Tutti', 'عربي':'Arabo'};
 var tab = 'build', att = {day:'', rows:[], moves:{}, bal:{}};
 function chip(group, val, label, on){ return '<button type="button" class="c' + (on ? ' on' : '') + '" data-g="' + group + '" data-v="' + esc(val) + '">' + esc(LW(IT[label] || label, label)) + '</button>'; }
 function group(title, html, hint){ return '<div class="g"><h4>' + title + '</h4>' + (hint ? '<small>' + hint + '</small>' : '') + '<div class="cs">' + html + '</div></div>'; }
 function paint(){
  var b = $('bpRepBody'); if(!b || !META) return;
  var box = $('bpRepModal').querySelector('.in'), y = box.scrollTop;
  $('bpRepModal').querySelectorAll('[data-tabr]').forEach(function(t){ t.classList.toggle('on', t.getAttribute('data-tabr') === tab); });
  if(tab === 'att'){ paintAtt(b); return; }
  var has = function(a, v){ return a.indexOf(v) >= 0; }, rg = range(), tpls = load(TKEY, []);
  /* b38.545: تلات خطوات قدامك (إيه، إمتى، مين)، والباقي جوه «تفاصيل أكتر»، وزراير الملف ثابتة تحت */
  var same = function(a, c){ return a.length === c.length && a.every(function(x){ return c.indexOf(x) >= 0; }); }, qi = -1; KIND.forEach(function(k){ if(qi < 0 && same(QUICK[k[0]][1].secs, O.secs)) qi = k[0]; }); if(qi < 0 && O.emps.length && O.secs.every(function(x){ return x === 'staff' || x === 'emp'; })) qi = 1;
  var step = function(n, t, x){ return '<section class="st"><h4><i>' + n + '</i>' + t + '</h4>' + x + '</section>'; }, per = function(p){ return chip('period', p, PERIODS.filter(function(x){ return x[0] === p; })[0][1], O.period === p); }, ppl = O.secs.indexOf('staff') >= 0 || O.secs.indexOf('emp') >= 0;
  var h = step(1, LW('Che report ti serve?', 'عايز تقرير إيه؟'), '<div class="kd">' + KIND.map(function(k){ return '<button type="button" class="k' + (qi === k[0] ? ' on' : '') + '" data-g="quick" data-v="' + k[0] + '" aria-pressed="' + (qi === k[0]) + '"><i>' + k[1] + '</i><b>' + LW(k[2], k[3]) + '</b><small>' + LW(k[4], k[5]) + '</small></button>'; }).join('') + tpls.map(function(t, x){ return '<button type="button" class="k" data-g="tpl" data-v="' + x + '"><i>💾</i><b><bdi>' + esc(t.name) + '</bdi></b><small>' + LW('salvato da te', 'محفوظ منك') + '</small></button>'; }).join('') + '</div>');
  h += step(2, LW('Quale periodo?', 'عن أنهي فترة؟'), '<div class="pd">' + ['today', 'yest', 'week', 'd7', 'month', 'pmonth', 'all', 'one', 'range'].map(per).join('') + '</div>' +
   (O.period === 'one' ? '<div class="dt"><label>' + LW('Giorno', 'اليوم') + '<input type="date" data-in="day" value="' + esc(O.day || ymd(new Date())) + '"></label></div>' : '') +
   (O.period === 'range' ? '<div class="dt"><label>' + LW('Dal', 'من') + '<input type="date" data-in="from" value="' + esc(O.from || META.start) + '"></label><label>' + LW('Al', 'إلى') + '<input type="date" data-in="to" value="' + esc(O.to || ymd(new Date())) + '"></label></div>' : '') +
   '<p class="rg">📆 <bdi>' + dmy(rg[0]) + '</bdi>' + (rg[0] === rg[1] ? '' : (LW(1, 0) ? ' → ' : ' ← ') + '<bdi>' + dmy(rg[1]) + '</bdi>') + '</p>');
  if(ppl) h += step(3, LW('Chi?', 'مين؟'), '<div class="pp">' + chip('allEmps', '', 'الكل', !O.emps.length) + META.workers.filter(function(w){ return w.active !== false || has(O.emps, w.name); }).map(function(w){ return chip('emps', w.name, w.name, has(O.emps, w.name)); }).join('') + '</div>');
  h += '<div id="bpRepPv">' + PV + '</div>';
  h += '<details class="mo"' + (MO ? ' open' : '') + '><summary data-act="mo">⚙️ ' + LW('Altri dettagli', 'تفاصيل أكتر') + (O.wd.length < 7 || O.cats.length || O.q || O.pay.length || O.type.length ? ' <u>' + LW('filtri attivi', 'فيه فلتر شغال') + '</u>' : '') + '</summary>' +
   group(LW('📑 Pagine del file', '📑 صفحات الملف'), SECS.map(function(s){ return chip('secs', s[0], s[1], has(O.secs, s[0])); }).join('')) +
   (has(O.secs, 'daily') ? group(LW('📅 Colonne della pagina giornaliera', '📅 أعمدة صفحة اليومية'), COLS.map(function(c){ return chip('cols', c[0], c[1], has(O.cols, c[0])); }).join('')) : '') +
   group(LW('🗓️ Solo questi giorni', '🗓️ أيام معيّنة بس'), [1,2,3,4,5,6,0].map(function(i){ return chip('wd', i, LW(L.it, L.ar).wd[i], has(O.wd, i)); }).join('')) +
   group(LW('🔎 Un prodotto preciso', '🔎 صنف معيّن'), '<input type="text" data-in="q" placeholder="' + LW('es. margherita', 'مثلاً: margherita') + '" value="' + esc(O.q) + '">') +
   group(LW('Categorie', 'الأقسام'), META.cats.map(function(c){ return chip('cats', c, c, has(O.cats, c)); }).join(''), LW('vuoto: tutto', 'فاضي = الكل')) +
   group(LW('Pagamento', 'طريقة الدفع'), [['cash','كاش'],['card','بوس'],['app','أبلكيشن'],['due','دين']].map(function(p){ return chip('pay', p[0], p[1], has(O.pay, p[0])); }).join(''), LW('vuoto: tutto', 'فاضي = الكل')) +
   group(LW('Tipo di ordine', 'نوع الطلب'), [['Consegna','توصيل'],['Tavolo','ترابيزة'],['Asporto','استلام']].map(function(p){ return chip('type', p[0], p[1], has(O.type, p[0])); }).join(''), LW('vuoto: tutto', 'فاضي = الكل')) +
   '<div class="more"><button type="button" data-act="savetpl">' + LW('💾 Salva queste scelte', '💾 احفظ الاختيارات دي') + '</button>' + (tpls.length ? '<button type="button" data-act="deltpl">' + LW('🗑️ Elimina modello', '🗑️ امسح قالب') + '</button>' : '') + '<button type="button" data-act="reset">' + LW('↺ Ricomincia', '↺ من الأول') + '</button><button type="button" data-act="csv">' + LW('CSV di prima', 'CSV القديم') + '</button></div></details>';
  h += '<div class="ft"><div id="bpRepMsg" role="status"></div><div class="fr"><button type="button" class="ln" data-g="lang" data-v="' + (O.lang === 'ar' ? 'it' : 'ar') + '" aria-label="' + LW('Lingua del file', 'لغة الملف') + '"><small>' + LW('file in', 'لغة الملف') + '</small>' + (O.lang === 'ar' ? 'عربي' : 'Italiano') + ' ⇄</button><button type="button" data-act="see">👁️ ' + LW('Vedi', 'شوف') + '</button><button type="button" data-act="share" aria-label="' + LW('Invia', 'ابعته') + '">📤</button><button type="button" class="big" data-act="dl">📊 Excel</button></div></div>';
  var msg = $('bpRepMsg') ? $('bpRepMsg').textContent : '';
  b.innerHTML = h; if($('bpRepMsg')) $('bpRepMsg').textContent = msg; box.scrollTop = y;
 }
 var KIND = [[1, '👷', 'Paghe', 'اليوميات', 'giornate, prelievi, saldo', 'أيام وسحب والباقي'], [0, '📅', 'Giornaliero', 'تقفيل اليومية', 'incassi e chiusure', 'الدخل والقفلات'], [2, '🛒', 'Acquisti', 'المشتريات', 'spese e fornitori', 'المصاريف والموردين'], [3, '🍕', 'Pizze', 'البيتزا', 'le più vendute', 'اتباع منها كام'], [4, '⭐', 'Tutto', 'كله', 'tutte le pagine', 'كل الصفحات']], PV = '', MO = false;
 function dmy(d){ return d.slice(8) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4); }
 function eu(n){ return '<bdi dir="ltr">' + (n < 0 ? '−' : '') + Math.abs(+n || 0).toFixed(2).replace('.', ',') + ' €</bdi>'; }
 /* الأرقام على الشاشة من غير ملف: نفس collect() بتاعة الـExcel */
 async function see(){
  if(busy) return; busy = true; var say = function(t){ var m = $('bpRepMsg'); if(m) m.textContent = t; };
  try{
   say(LW('Preparo…', 'بجهّز…')); var R = await collect(say), h = '', on = function(s){ return O.secs.indexOf(s) >= 0; }, one = R.emps.length === 1 && O.emps.length === 1, t = function(k){ return sum(R.days, function(d){ return d[k]; }); };
   if(on('dash') || on('daily')) h += '<div class="pv"><h4>💰 ' + LW('Incasso', 'الدخل') + '</h4><div class="tt"><b>' + eu(t('tot')) + '</b><span>' + R.orders.length + ' ' + LW('ordini', 'أوردر') + ' · ' + R.days.length + ' ' + LW('giorni', 'يوم') + '</span></div>' + [['💵', LW('Contanti', 'كاش'), t('cash')], ['💳', LW('Carta', 'بطاقة'), t('card')], ['📱', LW('App e buoni', 'تطبيقات وبونات'), t('app')], ['🕓', LW('Da pagare', 'لسه ما اتدفعش'), t('due')]].filter(function(x){ return x[2]; }).map(function(x){ return '<p><span>' + x[0] + ' ' + x[1] + '</span><b>' + eu(x[2]) + '</b></p>'; }).join('') + '</div>';
   if(on('staff') || on('emp')) h += R.emps.length ? R.emps.map(function(e){ var n = e.rows.filter(function(r){ return r.earned; }).length; return '<div class="pv"><h4>👷 <bdi>' + esc(e.name === UNK ? LW('Senza nome', 'من غير اسم') : e.name) + '</bdi><em class="' + (e.owed > 0 ? 'p' : e.owed < 0 ? 'm' : '') + '">' + (e.owed > 0 ? LW('da avere ', 'له ') : e.owed < 0 ? LW('deve ', 'عليه ') : LW('in pari ', 'متصفّي ')) + eu(Math.abs(e.owed)) + '</em></h4>' +
      (e.opening ? '<p><span>' + LW('Saldo di prima', 'رصيد من قبل الفترة') + '</span><b>' + eu(e.opening) + '</b></p>' : '') + '<p><span>📅 ' + LW('Giornate', 'اليوميات') + ' · ' + n + '</span><b>' + eu(e.earned) + '</b></p><p><span>💵 ' + LW('Prelevato', 'سحب') + '</span><b>' + eu(e.withdrawn) + '</b></p>' + (e.paid ? '<p><span>↔️ ' + LW('Dato / preso', 'دفع / أخد') + '</span><b>' + eu(e.paid) + '</b></p>' : '') +
      (one && e.rows.length ? '<div class="dl"><div class="hd"><span>' + LW('Giorno', 'اليوم') + '</span><span>' + LW('Paga', 'يومية') + '</span><span>' + LW('Preso', 'سحب') + '</span></div>' + e.rows.slice().reverse().map(function(r){ return '<div><span>' + LW(L.it, L.ar).wd[d0(r.day).getDay()] + ' <bdi>' + r.day.slice(8) + '/' + r.day.slice(5, 7) + '</bdi></span><b>' + (r.earned ? eu(r.earned) : '—') + '</b><b>' + (r.withdrawn ? eu(r.withdrawn) : '—') + '</b></div>'; }).join('') + '</div>' : '') + '</div>'; }).join('') : '<div class="pv"><p>' + LW('Nessuna giornata in questo periodo.', 'مفيش يوميات في الفترة دي.') + '</p></div>';
   if(on('pur')){ var tp = sum(R.pur, function(p){ return p.amt; }); h += '<div class="pv"><h4>🛒 ' + LW('Acquisti', 'المشتريات') + '<em>' + eu(tp) + '</em></h4>' + R.pur.slice(-12).reverse().map(function(p){ return '<p><span><bdi>' + p.day.slice(8) + '/' + p.day.slice(5, 7) + '</bdi> · <bdi>' + esc(p.sup || p.item || '—') + '</bdi></span><b>' + eu(p.amt) + '</b></p>'; }).join('') + (R.pur.length > 12 ? '<small>' + LW('le ultime 12: le altre nel file', 'آخر 12 بس، والباقي في الملف') + '</small>' : '') + '</div>'; }
   if((on('pizza') || on('items')) && R.items.length) h += '<div class="pv"><h4>🏆 ' + LW('Più venduti', 'الأكتر مبيعاً') + '</h4>' + R.items.filter(function(x){ return on('items') || /pizz|calzon/i.test(x.cat); }).slice(0, 12).map(function(x){ return '<p><span><bdi>' + esc(x.name) + '</bdi></span><b><bdi>×' + x.qty + '</bdi> · ' + eu(x.rev) + '</b></p>'; }).join('') + '</div>';
   PV = h; say(''); paint(); var v = $('bpRepPv'); if(v) v.scrollIntoView({behavior: 'smooth', block: 'start'});
  }catch(e){ console.warn('[report]', e); say('⚠️ ' + (e && e.message || e)); }
  busy = false;
 }
 function onClick(e){
  var sm = e.target.closest && e.target.closest('summary[data-act="mo"]'); if(sm){ MO = !sm.parentNode.open; return; }
  var t = e.target.closest ? e.target.closest('button') : null; if(!t) return;
  var g = t.getAttribute('data-g'), v = t.getAttribute('data-v'), act = t.getAttribute('data-act');
  if(t.getAttribute('data-tabr')){ tab = t.getAttribute('data-tabr'); if(tab === 'att') loadAtt(att.day || ymd()); else paint(); return; }
  if(act === 'close'){ $('bpRepModal').remove(); return; }
  if(act === 'dl') return void run(false);
  if(act === 'share') return void run(true);
  if(act === 'see') return void see();
  if(act === 'csv'){ if(window.csHistoryCsv) window.csHistoryCsv(); return; }
  if(act === 'reset'){ O = defaults(); }
  else if(act === 'savetpl'){ var n = prompt(LW('Nome del modello:', 'اسم القالب:')); if(!n || !n.trim()) return; var l = load(TKEY, []).filter(function(x){ return x.name !== n.trim(); }); l.push({name:n.trim(), o:O}); keep(TKEY, l); }
  else if(act === 'deltpl'){ var l2 = load(TKEY, []), d = prompt(LW('Scrivi il nome del modello da eliminare:\n', 'اكتب اسم القالب اللي يتمسح:\n') + l2.map(function(x){ return x.name; }).join('\n')); if(!d) return; keep(TKEY, l2.filter(function(x){ return x.name !== d.trim(); })); }
  else if(act === 'saveatt') return void saveAtt();
  else if(act === 'addw') return void addWorker();
  else if(act === 'wk') return void workers();
  else if(act === 'savewk') return void saveWorkers();
  else if(act === 'wkback') return void loadAtt(att.day || ymd());
  else if(g === 'quick') Object.assign(O, JSON.parse(JSON.stringify(QUICK[+v][1])));
  else if(g === 'tpl'){ var tp = load(TKEY, [])[+v]; if(tp) O = Object.assign(defaults(), JSON.parse(JSON.stringify(tp.o))); }
  else if(g === 'period') O.period = v;
  else if(g === 'lang') O.lang = v;
  else if(g === 'allEmps') O.emps = [];
  else if(g){ var val = g === 'wd' ? +v : v, arr = O[g], i = arr.indexOf(val); if(i >= 0) arr.splice(i, 1); else arr.push(val);
   if(g === 'emps' && arr.length){ O.secs = O.secs.filter(function(s){ return s === 'staff' || s === 'emp'; }); if(!O.secs.length) O.secs = ['staff','emp']; } }
  else return;
  if($('bpRepMsg')) $('bpRepMsg').textContent = ''; PV = '';
  keep(OKEY, O); paint();
 }
 function onInput(e){
  var k = e.target.getAttribute && e.target.getAttribute('data-in'); if(!k) return;
  O[k] = e.target.value; PV = ''; keep(OKEY, O);
  if(e.type === 'change' && k !== 'q') paint();
 }

 /* ---------- اليوميات (الحضور) ---------- */
 async function loadAtt(day){
  if(newUi()){ var md = $('bpRepModal'); if(md) md.remove(); return void bpPaghe.open(day); } /* b38.518: شاشة اليوميات الجديدة (475) */
  att.day = day; var b = $('bpRepBody'); if(b) b.innerHTML = '<p>⏳</p>';
  try{ await attData(day); paint(); }catch(e){ if(b) b.innerHTML = '<p>⚠️ ' + esc(e.message || e) + '</p>'; }
 }
 function newUi(){ try{ return !!(window.bpPaghe && window.bpOrdSheet) && localStorage.getItem('bp_pg_ui') !== '0'; }catch(e){ return !!window.bpPaghe; } }
 async function attData(day){
   att.day = day;
   if(!META) await meta();
   var led = await paged(function(){ return sb.from('staff_ledger').select('*').order('day').order('worker'); });
   var from = META.cutoff || '0000-00-00';
   var cash = await paged(function(){ return sb.from('cash_days').select('day,data').gte('day', from).order('day'); });
   att.rows = led.filter(function(r){ return r.day === day; }); att.moves = {}; att.bal = {}; att.adv = {};
   led.forEach(function(r){ att.adv[r.worker] = r2((att.adv[r.worker] || 0) + +r.paid); att.bal[r.worker] = r2((att.bal[r.worker] || 0) + +r.earned - r.withdrawn + +r.paid); });
   cash.forEach(function(row){ if(!META.cutoff || row.day < META.cutoff) return; ((row.data || {}).moves || []).forEach(function(m){ if(m.reason !== WAGE) return; var w = whoIs(m.note); att.bal[w] = r2((att.bal[w] || 0) - m.amount); if(row.day === day) att.moves[w] = r2((att.moves[w] || 0) + +m.amount); }); });
   att.led = led; return att;
 }
 /* b38.518 · باليوم أو بالساعة: علامة @ora في aliases (جدول العمال نفسه، بنفس صلاحياته)، وrate ساعتها = سعر الساعة. الساعات بتتكتب في note: «5h × 8» */
 var ORA = '@ora', HRX = /^\s*(\d+(?:[.,]\d+)?)h × (\d+(?:[.,]\d+)?)\s*(?:· )?/;
 function isHr(w){ return !!w && (',' + String(w.aliases || '').replace(/\s/g, '') + ',').indexOf(',' + ORA + ',') >= 0; }
 function hrOf(n){ return isHr(META && META.workers.filter(function(x){ return x.name === n; })[0]); }
 function hoursOf(r){ var m = HRX.exec(r && r.note || ''); return m ? parseFloat(m[1].replace(',', '.')) : 0; }
 function noteH(old, h, rate){ var rest = String(old || '').replace(HRX, ''); return (h ? h + 'h × ' + rate + (rest ? ' · ' + rest : '') : rest) || null; }
 window.bpAttApi = {
  data: async function(day){ await meta(); await attData(day); return {day: day, workers: META.workers, rows: att.rows, led: att.led, bal: att.bal, adv: att.adv, moves: att.moves, unk: att.moves[UNK] || 0}; },
  isHr: isHr, hours: hoursOf, noteH: noteH, split: function(n, bal, adv, it){ var w = META.workers.filter(function(x){ return x.name === n; })[0]; return split(bal, adv, w ? +w.rate : 0, it, isHr(w)); },
  save: async function(row, had){ row.updated_at = new Date().toISOString(); if(row.earned || row.paid || row.withdrawn || row.note) must(await sb.from('staff_ledger').upsert([row], {onConflict:'day,worker'})); else if(had) must(await sb.from('staff_ledger').delete().eq('day', row.day).eq('worker', row.worker)); },
  worker: async function(n, d){ if('hr' in d){ var w = META.workers.filter(function(x){ return x.name === n; })[0], a = String(w && w.aliases || '').split(',').map(function(x){ return x.trim(); }).filter(function(x){ return x && x !== ORA; }); if(d.hr) a.push(ORA); d = Object.assign({}, d, {aliases: a.join(',')}); delete d.hr; } var r = must(await sb.from('staff_workers').update(d).eq('name', n).select('name')); if(!r.length) throw new Error(LW('non hai il permesso', 'مفيش صلاحية')); if(window.bpWagesRefresh) window.bpWagesRefresh(); },
  add: async function(n, rate, hr){ must(await sb.from('staff_workers').insert({name: n, rate: rate, sort: META.workers.length, aliases: hr ? ORA : ''})); if(window.bpWagesRefresh) window.bpWagesRefresh(); },
  can: canWk, canSee: function(){ return (window.bpCan || function(a, b, d){ return d; })('staff', 'edit', role() === 'manager'); }
 };
 function paintAtt(b){
  var h = '<div class="g"><h4>' + LW('📆 Giorno</h4>', '📆 اليوم</h4>') + '<input type="date" id="bpAttDay" value="' + esc(att.day) + '"></div><small>' + LW('Segna chi è venuto: la paga si scrive da sola. I prelievi dal cassetto si registrano dalla Cassa, come sempre.', 'علّم على اللي حضر، واليومية بتتكتب لوحدها. السحب من الدرج بيتسجل من الكاسا زي ما انت متعود.') + '</small>';
  h += META.workers.filter(function(w){ return w.active; }).map(function(w){
   var r = att.rows.filter(function(x){ return x.worker === w.name; })[0], on = !!(r && +r.earned), bal = att.bal[w.name] || 0;
   var inp = function(k, lab, v){ return '<label>' + lab + ' <input type="number" inputmode="decimal" step="any" data-k="' + k + '" value="' + (v ? +v : '') + '"></label>'; };
   return '<div class="w" data-w="' + esc(w.name) + '" data-rate="' + w.rate + '"><div class="h"><label class="chk"><input type="checkbox" data-k="on"' + (on ? ' checked' : '') + '> <b>' + esc(w.name) + '</b></label><span>' + (bal > 0 ? '🟢 ' + LW('da avere ', 'له ') : bal < 0 ? '🔴 ' + LW('deve ', 'عليه ') : '⚪ ') + Math.abs(bal).toFixed(2) + ' €' + (split(bal, att.adv[w.name] || 0, +w.rate, LW(true, false)) ? '<small>' + split(bal, att.adv[w.name] || 0, +w.rate, LW(true, false)) + '</small>' : '') + '</span></div>' +
    '<div class="f">' + inp('earned', LW('Paga', 'اليومية'), on ? r.earned : w.rate) + inp('paid', LW('Dato / preso', 'دفع / أخدت'), r && r.paid) + inp('withdrawn', LW('Preso fuori cassa', 'سحب بره الدرج'), r && r.withdrawn) + '</div>' +
    (att.moves[w.name] ? '<small>' + LW('💵 Preso dal cassetto oggi: ', '💵 سحب من الدرج النهارده: ') + '' + att.moves[w.name].toFixed(2) + ' €</small>' : '') + '</div>';
  }).join('');
  if(att.moves[UNK]) h += '<p>' + LW('⚠️ Prelievi dal cassetto senza nome: ', '⚠️ سحب من الدرج من غير اسم معروف: ') + '' + att.moves[UNK].toFixed(2) + ' €</p>';
  h += '<div class="go"><button type="button" class="big" data-act="saveatt">' + LW('💾 Salva il giorno', '💾 احفظ اليوم') + '</button></div><div id="bpRepMsg"></div><div class="more"><button type="button" data-act="addw">' + LW('➕ Nuovo dipendente', '➕ موظف جديد') + '</button>' + (canWk() ? '<button type="button" data-act="wk">' + LW('✏️ Dipendenti e paga', '✏️ العمال ويوميتهم') + '</button>' : '') + '</div>';
  b.innerHTML = h;
  $('bpAttDay').addEventListener('change', function(){ if(this.value) loadAtt(this.value); });
 }
 async function saveAtt(){
  var m = $('bpRepMsg'); if(busy) return; busy = true;
  try{
   var up = [], del = [];
   $('bpRepBody').querySelectorAll('.w').forEach(function(el){
    var g = function(k){ return el.querySelector('[data-k="' + k + '"]'); }, n = el.getAttribute('data-w'), old = att.rows.filter(function(x){ return x.worker === n; })[0];
    var row = {day:att.day, worker:n, earned:g('on').checked ? +g('earned').value || 0 : 0, paid:+g('paid').value || 0, withdrawn:+g('withdrawn').value || 0, note:old ? old.note : null, updated_at:new Date().toISOString()};
    if(row.earned || row.paid || row.withdrawn) up.push(row); else if(old) del.push(n);
   });
   if(up.length) must(await sb.from('staff_ledger').upsert(up, {onConflict:'day,worker'}));
   if(del.length) must(await sb.from('staff_ledger').delete().eq('day', att.day).in('worker', del));
   await loadAtt(att.day);
   if($('bpRepMsg')) $('bpRepMsg').textContent = '✅ ' + LW('Salvato', 'اتحفظ');
  }catch(e){ if(m) m.textContent = '⚠️ ' + LW('Non salvato: ', 'ما اتحفظش: ') + (e.message || e); }
  busy = false;
 }
 /* b38.508: قايمة العمال (staff_workers): تعديل اليومية، وإيقاف اللي مشي من غير ما حسابه القديم يتمسح */
 function canWk(){ return (window.bpCan || function(a, b, d){ return d; })('staff', 'edit', role() === 'manager'); }
 async function workers(msg){
  var b = $('bpRepBody'); if(!b) return; b.innerHTML = '<p>⏳</p>';
  try{ await meta(); }catch(e){ b.innerHTML = '<p>⚠️ ' + esc(e.message || e) + '</p>'; return; }
  b.innerHTML = '<small>' + LW('Questa lista compare nelle presenze, negli stipendi rapidi della Cassa e nei report. Cambiare la paga vale da adesso: i giorni già segnati restano uguali. Chi non lavora più: spegnilo, il suo conto resta.', 'القايمة دي هي اللي بتظهر في اليوميات، وفي المرتبات السريعة في الكاسا، وفي التقارير. تغيير اليومية بيمشي من دلوقتي، والأيام المتسجلة ما بتتغيّرش. اللي مشي: اقفله، وحسابه القديم بيفضل.') + '</small>' +
   META.workers.map(function(w){ return '<div class="w wk" data-n="' + esc(w.name) + '"><div class="h"><label class="chk"><input type="checkbox" data-k="act"' + (w.active !== false ? ' checked' : '') + '> <b>' + esc(w.name) + '</b></label></div><div class="f"><label>' + LW('Paga al giorno €', 'اليومية €') + ' <input type="number" inputmode="decimal" step="any" min="0" data-k="rate" value="' + (+w.rate || 0) + '"></label></div></div>'; }).join('') +
   '<div class="go"><button type="button" class="big" data-act="savewk">' + LW('💾 Salva', '💾 احفظ') + '</button><button type="button" data-act="wkback">' + LW('Presenze', 'اليوميات') + '</button></div><div id="bpRepMsg">' + esc(msg || '') + '</div><div class="more"><button type="button" data-act="addw">' + LW('➕ Nuovo dipendente', '➕ موظف جديد') + '</button></div>';
 }
 async function saveWorkers(){
  if(busy) return; busy = true; var m = $('bpRepMsg');
  try{
   var ch = [];
   $('bpRepBody').querySelectorAll('.wk').forEach(function(el){
    var n = el.getAttribute('data-n'), old = META.workers.filter(function(w){ return w.name === n; })[0], raw = el.querySelector('[data-k="rate"]').value, rate = parseFloat(raw), act = el.querySelector('[data-k="act"]').checked;
    if(!(rate >= 0)) throw new Error(n + ': ' + LW('paga non valida', 'اليومية مش مكتوبة صح'));
    if(old && (+old.rate !== rate || (old.active !== false) !== act)) ch.push({n:n, d:{rate:rate, active:act}});
   });
   for(var i = 0; i < ch.length; i++){ var r = must(await sb.from('staff_workers').update(ch[i].d).eq('name', ch[i].n).select('name')); if(!r.length) throw new Error(ch[i].n + ': ' + LW('non hai il permesso', 'مفيش صلاحية')); }
   if(ch.length && window.bpWagesRefresh) window.bpWagesRefresh();
   await workers(ch.length ? '✅ ' + LW('Salvato', 'اتحفظ') : LW('Niente da salvare', 'مفيش تغيير'));
  }catch(e){ if(m) m.textContent = '⚠️ ' + LW('Non salvato: ', 'ما اتحفظش: ') + (e.message || e); }
  busy = false;
 }
 async function addWorker(){
  var n = prompt(LW('Nome del dipendente:', 'اسم الموظف:')); if(!n || !n.trim()) return;
  var rate = parseFloat(String(prompt(LW('Quanto prende al giorno (€)?', 'يوميته كام (€)؟'), '40') || '').replace(',', '.')) || 0;
  var r = await sb.from('staff_workers').insert({name:n.trim(), rate:rate, sort:META.workers.length});
  if(r.error){ alert('⚠️ ' + r.error.message); return; }
  if(window.bpWagesRefresh) window.bpWagesRefresh();
  if(document.querySelector('#bpRepBody .wk')) workers('✅ ' + n.trim()); else loadAtt(att.day);
 }

 /* ---------- b38.187 · اليومية من سحب الدرج: يومية النهارده + من القديم + الباقي ---------- */
 function daysTxt(v, rate, it, hr){
  if(hr && rate > 0 && v > 0){ var hh = r2(v / rate); return hh + (it ? (hh === 1 ? ' ora' : ' ore') : ' ساعة'); }
  if(!(rate > 0) || !(v > 0)) return '';
  var n = Math.floor(v / rate + 1e-9), r = r2(v - n * rate), p = [];
  if(n) p.push(it ? n + (n === 1 ? ' giornata' : ' giornate') : (n === 1 ? 'يومية' : n === 2 ? 'يوميتين' : n + (n <= 10 ? ' يوميات' : ' يومية')));
  if(r) p.push(r + ' €');
  return p.join(' + ');
 }
 /* b38.188: «دفع / أخدت» = سلفة/حساب تاني، مش أيام شغل: الأيام = الرصيد من غيرها */
 function split(total, adv, rate, it, hr){
  var days = r2(total - adv), p = [], d = daysTxt(Math.abs(days), rate, it, hr);
  if(days) p.push((days < 0 ? (it ? 'anticipate ' : 'مأخوذ مقدم ') : '') + (d || Math.abs(days) + ' €') + (days > 0 && d ? ' = ' + days + ' €' : ''));
  if(adv) p.push((it ? (adv > 0 ? 'anticipo dato ' : 'anticipo preso ') : (adv > 0 ? 'سلفة له ' : 'سلفة عليه ')) + Math.abs(adv) + ' €');
  return p.join(' + ');
 }
 function rateOf(n){ var w = META.workers.filter(function(x){ return x.name === n; })[0]; return w ? +w.rate || 0 : 0; }
 async function wageInfo(cur, note){
  await meta();
  var name = whoIs(note); if(name === UNK) return null;
  var led = await paged(function(){ return sb.from('staff_ledger').select('*').eq('worker', name).order('day'); });
  var from = META.cutoff || '0000-00-00';
  var cash = await paged(function(){ return sb.from('cash_days').select('day,data').gte('day', from).order('day'); });
  var mine = function(m){ return m.reason === WAGE && whoIs(m.note) === name; };
  var taken = sum(cur.moves.filter(mine), function(m){ return m.amount; }), drawn = taken;
  cash.forEach(function(row){ if(row.day === cur.day || !META.cutoff) return; drawn = r2(drawn + sum(((row.data || {}).moves || []).filter(mine), function(m){ return m.amount; })); });
  var row = led.filter(function(r){ return r.day === cur.day; })[0];
  return {name:name, day:cur.day, rate:rateOf(name), hr:hrOf(name), has:!!(row && +row.earned), earned:row ? +row.earned : 0, taken:r2(taken + (row ? +row.withdrawn : 0)),
   bal:r2(sum(led, function(r){ return +r.earned - r.withdrawn + +r.paid; }) - drawn), adv:sum(led, function(r){ return r.paid; })};
 }
 function LW(a, b){ return window.BPAR && BPAR.isOn() ? b : a; }
 function askWage(I, amt, hourly){
  return new Promise(function(done){
   var rate = hourly ? amt : I.rate;
   var o = document.createElement('div'); o.id = 'bpWage'; o.setAttribute('data-noar', '1'); o.setAttribute('dir', LW('ltr', 'rtl'));
   o.innerHTML = '<div class="in"><h3>👷 ' + esc(I.name) + ' <small>' + esc(I.day.slice(8) + '/' + I.day.slice(5, 7)) + '</small></h3>' +
    (I.has ? '<p class="ok">✅ ' + LW('Giornata già segnata: ', 'يومية اليوم ده متسجلة: ') + I.earned + ' €' + (I.taken ? LW(' · già presi ', ' · أخد منها قبل كده ') + I.taken + ' €' : '') + '</p>'
           : '<label class="row"><span><input type="checkbox" data-on' + (I.hr && !hourly ? '' : ' checked') + '> ' + LW('Giornata di oggi', 'يومية النهارده') + '</span><input type="number" inputmode="decimal" step="any" data-e value="' + rate + '"> €</label>') +
    '<label class="row"><span>' + LW('Prende adesso', 'بياخد دلوقتي') + '</span><input type="number" inputmode="decimal" step="any" data-a value="' + amt + '"> €</label>' +
    '<div class="sum" data-s></div><div class="bt"><button type="button" data-no>' + LW('Annulla', 'إلغاء') + '</button><button type="button" data-yes>✔ ' + LW('Conferma', 'تأكيد السحب') + '</button></div></div>';
   document.body.appendChild(o);
   var q = function(s){ return o.querySelector(s); };
   var val = function(){
    var a = +q('[data-a]').value || 0, en = !I.has && q('[data-on]').checked ? +q('[data-e]').value || 0 : 0;
    return {amt:r2(a), earned:I.has ? null : (en > 0 ? en : null), en:en};
   };
   var upd = function(){
    var v = val(), today = I.has ? I.earned : v.en, due = Math.max(0, r2(today - I.taken)), old = Math.max(0, r2(v.amt - due)), rest = Math.max(0, r2(due - v.amt)), after = r2(I.bal + v.en - v.amt);
    var h = '<div><span>' + LW('Dalla giornata di oggi', 'من يومية النهارده') + '</span><b>' + Math.min(v.amt, due) + ' €</b></div>';
    if(old) h += '<div><span>' + LW('Dai giorni passati', 'من الأيام القديمة') + '</span><b>' + old + ' €</b></div>';
    if(rest) h += '<div><span>' + LW('Resta di oggi', 'فاضل من النهارده') + '</span><b>' + rest + ' €</b></div>';
    var days = r2(after - I.adv), d = daysTxt(Math.abs(days), I.rate, LW(true, false), I.hr);
    h += '<div class="tot"><span>' + (days < 0 ? '🔴 ' + LW('Ha preso in anticipo', 'أخد مقدم') : '🟢 ' + LW('Giorni ancora da avere', 'أيام باقية له')) + '</span><b>' + (d || '0') + '<small>' + Math.abs(days) + ' €</small></b></div>';
    if(I.adv) h += '<div><span>' + (I.adv > 0 ? LW('Prestito da ridargli', 'سلفة له (لوحدها)') : LW('Prestito da restituire', 'سلفة عليه (لوحدها)')) + '</span><b>' + Math.abs(I.adv) + ' €</b></div><div><span>' + LW('Totale', 'الإجمالي') + '</span><b>' + (after < 0 ? LW('deve ', 'عليه ') : LW('ha da avere ', 'له ')) + Math.abs(after) + ' €</b></div>';
    q('[data-s]').innerHTML = h;
    /* b38.230: صفر + يومية متعلّمة = تتسجل «له» من غير أي حركة درج */
    var only = v.amt === 0 && v.en > 0;
    q('[data-yes]').disabled = !(v.amt > 0 || only);
    q('[data-yes]').textContent = only ? '✔ ' + LW('Segna solo la giornata', 'سجّل اليومية بس') : '✔ ' + LW('Conferma', 'تأكيد السحب');
   };
   o.addEventListener('input', upd); o.addEventListener('change', upd);
   o.addEventListener('click', function(e){
    if(e.target.closest('[data-no]') || e.target === o){ o.remove(); done(null); }
    else if(e.target.closest('[data-yes]')){ var v = val(); o.remove(); done(v); }
   });
   upd();
  });
 }
 var addOrig = window.csAddMove, asking = false;
 if(typeof addOrig === 'function') window.csAddMove = async function(){
  var t = $('csMvType'), a = $('csMvAmt'), re = $('csMvReason'), no = $('csMvNote'), cur = window.csCurDrawer ? window.csCurDrawer() : null;
  var amt = a ? parseFloat(String(a.value).replace(',', '.')) : 0;
  if(role() !== 'manager' || !cur || !t || t.value !== 'spesa' || !re || re.value.trim() !== WAGE || !(amt > 0) || !no || !no.value.trim()) return addOrig.apply(this, arguments);
  if(asking) return false;
  asking = true;
  try{
   var I = null;
   try{ I = await Promise.race([wageInfo(cur, no.value.trim()), new Promise(function(_, rej){ setTimeout(function(){ rej(new Error('timeout')); }, 6000); })]); }
   catch(e){ try{ bpFlash(LW('⚠️ Giornata non salvata (rete) · segnala da «Presenze»', '⚠️ اليومية ما اتسجلتش (النت) · سجلها من «يوميات النهارده»'), true); }catch(_){} }
   if(!I) return await addOrig.apply(this, arguments);
   var res = await askWage(I, amt, /h ×/.test(no.value));
   if(!res){ window.bpTwinOk = 0; return false; }
   if(res.amt === 0 && res.earned != null){
    var one = null;
    try{ one = await sb.from('staff_ledger').upsert([{day:I.day, worker:I.name, earned:res.earned, updated_at:new Date().toISOString()}], {onConflict:'day,worker'}); }catch(e){ one = {error:e}; }
    window.bpTwinOk = 0;
    if(one.error){ alert(LW('⚠️ Giornata non salvata: ', '⚠️ اليومية ما اتسجلتش: ') + (one.error.message || one.error)); return false; }
    a.value = ''; re.value = ''; no.value = '';
    try{ bpFlash(LW('✅ Giornata di ' + I.name + ' segnata: ' + res.earned + ' € · senza prelievo', '✅ يومية ' + I.name + ' اتسجلت ' + res.earned + ' € · من غير سحب')); }catch(_){}
    return false;
   }
   a.value = res.amt;
   var r = await addOrig.apply(this, arguments);
   if(a.value !== '') return false; /* الحركة ما اتسجلتش */
   if(res.earned != null){
    var up = await sb.from('staff_ledger').upsert([{day:I.day, worker:I.name, earned:res.earned, updated_at:new Date().toISOString()}], {onConflict:'day,worker'});
    if(up.error) alert(LW('⚠️ Prelievo registrato, giornata no: ', '⚠️ السحب اتسجل بس اليومية لأ: ') + up.error.message + LW('\nSegnala da «Presenze».', '\nسجلها من «يوميات النهارده».'));
   }
   return r;
  } finally{ asking = false; }
 };

 window.bpReportOpen = async function(which){
  var can = window.bpCan || function(a, b, d){ return d; }, tot = !document.documentElement.classList.contains('bp-nototals'), att = can('staff','view', role() === 'manager');
  if(!tot){ if(!att) return; if(which !== 'workers') which = 'att'; }
  else if(role() !== 'manager' && !att) return;
  var m = $('bpRepModal'); if(m) m.remove(); if((which === 'att' || which === 'workers') && newUi()) return void bpPaghe.open();
  m = document.createElement('div'); m.id = 'bpRepModal'; m.setAttribute('data-noar', '1'); m.setAttribute('dir', LW('ltr', 'rtl'));
  m.innerHTML = '<div class="in"><div class="top"><button type="button" data-tabr="build">' + LW('🎛️ Componi il report', '🎛️ صمّم تقريرك') + '</button><button type="button" data-tabr="att">' + LW('👷 Presenze', '👷 اليوميات') + '</button><button type="button" data-act="close">✕</button></div><div id="bpRepBody"><p>⏳</p></div></div>';
  m.addEventListener('click', onClick); m.addEventListener('input', onInput); m.addEventListener('change', onInput);
  document.body.appendChild(m);
  tab = which === 'att' || which === 'workers' ? 'att' : 'build';
  try{ if(which === 'workers' && canWk()){ document.querySelector('#bpRepModal [data-tabr="att"]').classList.add('on'); await workers(); } else if(tab === 'att') await loadAtt(ymd()); else { await meta(); paint(); } }
  catch(e){ if($('bpRepBody')) $('bpRepBody').innerHTML = '<p>⚠️ ' + esc(e.message || e) + '</p>'; }
 };

 var st = document.createElement('style');
 st.textContent = '#bpWage{position:fixed;inset:0;z-index:2147483500;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}' +
  '#bpWage .in{background:#fbf7ef;color:#1b2440;width:100%;max-width:560px;max-height:92vh;overflow:auto;border-radius:22px 22px 0 0;padding:16px}' +
  '#bpWage h3{margin:0 0 10px;font-size:20px}#bpWage h3 small{color:#6b7280;font-size:14px}#bpWage .ok{margin:0 0 8px;font-weight:800;color:#1e7f4f}' +
  '#bpWage .row{display:flex;align-items:center;gap:8px;font-weight:800;font-size:17px;margin:8px 0}#bpWage .row span{flex:1}' +
  '#bpWage input[type=number]{width:100px;min-height:44px;margin:0;font-size:20px;font-weight:800;text-align:center;border:1.5px solid #e7dfcf;border-radius:12px;background:#fff;color:#1b2440}' +
  '#bpWage input[type=checkbox]{width:24px;height:24px;vertical-align:middle;margin:0}' +
  '#bpWage .sum{background:#fff;border:1.5px solid #e7dfcf;border-radius:14px;padding:6px 12px;margin:10px 0}#bpWage .sum div{display:flex;justify-content:space-between;align-items:center;padding:6px 0}' +
  '#bpWage .sum .tot{border-top:1.5px solid #e7dfcf;font-size:18px;font-weight:900}#bpWage .sum b{text-align:left}#bpWage .sum b small{display:block;font-size:13px;color:#6b7280}' +
  '#bpWage .bt{display:flex;gap:8px}#bpWage button{min-height:50px;border-radius:14px;border:1.5px solid #e7dfcf;background:#fff;color:#1b2440;font-weight:900;margin:0;box-shadow:none;width:auto;padding:0 16px}' +
  '#bpWage button[data-yes]{flex:1;background:#1e7f4f;border-color:#1e7f4f;color:#fff;font-size:18px}' +
  'body:not([data-role="manager"]) .bp-rep-only{display:none!important}';
 document.head.appendChild(st);

 function mount(){
  var g = document.querySelector('#settingsTab .bp-set-grid'), c = $('bpRepCard');
  if(!g || c){ if(c) c.style.display = role() === 'manager' ? '' : 'none'; return; }
  if(role() !== 'manager') return;
  c = document.createElement('div'); c.id = 'bpRepCard'; c.className = 'bp-set-card'; c.setAttribute('data-noar', '1'); c.style.borderTopColor = '#1e7f4f';
  c.innerHTML = '<h3>📊 ' + bpL('Report e presenze', 'التقارير واليوميات') + '</h3><button type="button" data-r="build">🎛️ ' + bpL('Componi il tuo report (Excel)', 'صمّم تقريرك (Excel)') + '</button><button type="button" data-r="att">👷 ' + bpL('Segna le presenze di oggi', 'سجّل يوميات النهارده') + '</button><button type="button" data-r="workers">✏️ ' + bpL('Dipendenti e paga', 'العمال ويوميتهم') + '</button>';
  c.addEventListener('click', function(e){ var t = e.target.closest ? e.target.closest('[data-r]') : null; if(t) window.bpReportOpen(t.getAttribute('data-r')); });
  g.appendChild(c);
 }
 setInterval(function(){ try{ mount(); }catch(e){ console.warn('[report]', e); } }, 3000);
})();
