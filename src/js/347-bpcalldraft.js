
/* b38.192 · وضع العربية — مرحلة 2: مسودة الطلب من تسجيل المكالمة (بتظهر عند المدير بس، ومفيش حاجة بتتأكد لوحدها)
   المصدر: جدول call_drafts (بيتملى من دالة call-draft بعد ما MacroDroid يرفع التسجيل) */
(function(){
 'use strict';
 if(window.__bpCallDraft) return; window.__bpCallDraft = 1;
 var ROWSOLD = {}, SND = 'bp_ct_sound', MUTE = 'bp_ct_mute', HIDE = 'bp_cd_hide';
 var ADDRS = {}, ROWS = [], loading = false, lastLoad = 0, lastAlert = 0, seen = {}, audio = null, firstLoad = true;
 function $(i){ return document.getElementById(i); }
 function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); if(v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); }catch(e){ return null; } }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 /* b38.315: الكاشير كمان يشوف مسودات «🎧 الكاونتر» (banco-*) بس. مسودات المكالمات (فيها أرقام الزباين) تفضل للمدير. */
 function role(){ return document.body.getAttribute('data-role') || ''; }
 function mgrOnly(){ var app = $('app'); return !!app && !app.classList.contains('hidden') && role() === 'manager'; }
 function mgr(){ var app = $('app'); return !!app && !app.classList.contains('hidden') && (role() === 'manager' || role() === 'cashier'); }
 function mineIds(){ try{ var a = JSON.parse(localStorage.getItem('bp_ctr_mine') || '[]'); return Array.isArray(a) && a.length ? a.slice(-200) : [-1]; }catch(e){ return [-1]; } }
 function bq(q){ return role() === 'cashier' ? q.like('caller_label', 'banco-%').in('id', mineIds()) : q; }
 function gkey(){ try{ var k = (localStorage.getItem('bp_gemini_key') || '').trim(); return k.length > 20 && k !== 'proxy' ? k : ''; }catch(e){ return ''; } }
 function freeTable(){ try{ var t = window.OpsEngine && OpsEngine._t, occ = t.occupiedTables(), n = t.tableCount(); for(var i = 1; i <= n; i++){ if(!occ[String(i)]) return i; } }catch(e){} return ''; }
 function tableBusy(n){ try{ return !!(window.OpsEngine && OpsEngine._t.occupiedTables()[String(n)]); }catch(e){ return false; } }
 function L(a, b){ return window.bpL ? bpL(a, b) : b; }
 function key(p){if(window.bpPlatPhone&&bpPlatPhone(p))return ''; return String(p || '').replace(/\D/g, '').slice(-9); }
 function hidden(){ try{ return JSON.parse(ls(HIDE) || '{}') || {}; }catch(e){ return {}; } }
 function forced(){ try{ return JSON.parse(ls('bp_cd_force') || '{}') || {}; }catch(e){ return {}; } }
 function forceId(id){ var f = forced(); f[id] = Date.now(); Object.keys(f).forEach(function(k){ if(f[k] < Date.now() - 6048e5) delete f[k]; }); ls('bp_cd_force', JSON.stringify(f)); }
 function hideId(id){ var h = hidden(), now = Date.now(); Object.keys(h).forEach(function(k){ if(h[k] < now - 864e5) delete h[k]; }); h[id] = now; ls(HIDE, JSON.stringify(h)); }
 function age(t){ return Math.max(0, Math.floor((Date.now() - t) / 60000)); }
 function hm(t){ var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
 function menu(){ try{ return getActiveMenu() || []; }catch(e){ return []; } }

 /* b38.229 · اسم العميل بيتقري وقت العرض من سجل العملاء (ثم أوردرات الجهاز)، فأي اسم يتسجل بعدين يظهر على كل مسودات الرقم */
 var NAMES = {}, namesAt = 0;
 function goodName(n){ n = String(n || '').trim(); return n && !/^(cliente|sconosciuto|مجهول)$/i.test(n) && !/^[\d\s+().-]+$/.test(n) ? n : ''; }
 async function loadNames(force){
  if(!force && Date.now() - namesAt < 60000) return; namesAt = Date.now();
  try{ var r = await sb.from('customers').select('name,phone,address').not('phone', 'is', null).order('last_seen', {ascending:false}).limit(2000);
   if(r.error) return; var m = {}, ad = {}; (r.data || []).forEach(function(c){ var k = key(c.phone), n = goodName(c.name); if(k && n && !m[k]) m[k] = n; var a = String(c.address || '').trim(); if(k && a.length >= 6 && !ad[k]) ad[k] = a; }); NAMES = m; ADDRS = ad; }catch(e){}
 }
 function nameFor(phone){
  var k = key(phone); if(k.length < 9) return ''; if(NAMES[k]) return NAMES[k];
  try{ for(var i = 0; i < orders.length; i++){ var o = orders[i]; if(key(o.customer_phone || o.phone) === k && goodName(o.customer_name)) return goodName(o.customer_name); } }catch(e){}
  return '';
 }

 /* b38.312 · عنوان العميل القديم (من جدول customers أو آخر أوردر توصيل ليه) */
 function addrFor(phone){
  var k = key(phone); if(k.length < 9) return '';
  if(ADDRS[k]) return ADDRS[k];
  try{ var best = null; (orders || []).forEach(function(o){ if(!o || key(o.customer_phone || o.phone) !== k) return; var a = String(o.delivery_address || o.address || '').trim(); if(a.length >= 6 && (!best || String(o.created_at) > String(best.created_at))) best = {a:a, created_at:o.created_at}; }); if(best) return best.a; }catch(e){}
  return '';
 }
 /* b38.312 · مكالمة مش أوردر: من غير أصناف (أو is_order=false). بتتفصل عن المسودات الحقيقية فمفيش صوت ولا عدّاد */
 function isNonOrder(r){
  try{ var d = r.draft || {}; if(d.is_order === false) return true; var its = Array.isArray(d.items) ? d.items : []; return !its.some(function(i){ return i && String(i.name || '').trim(); }); }catch(e){ return false; }
 }
 /* b38.312 · أوردر مفتوح لنفس الرقم (آخر 4 ساعات): للمتصل اللي بيسأل «فين البيتزا» */
 var LIVE_ST = {'Nuovo':'🆕 جديد', 'In preparazione':'👨‍🍳 بيتحضّر', 'Pronto':'✅ جاهز', 'In consegna':'🛵 في الطريق'};
 function liveOrder(phone){
  var k = key(phone); if(k.length < 9) return null;
  try{ var best = null; (orders || []).forEach(function(o){ if(!o || key(o.customer_phone || o.phone) !== k || !LIVE_ST[String(o.status || '')]) return; var t = new Date(o.created_at).getTime(); if(!t || Date.now() - t > 4 * 3600000) return; if(!best || t > best.t) best = {o:o, t:t}; }); return best && best.o; }catch(e){ return null; }
 }
 function liveHtml(phone){
  var o = liveOrder(phone); if(!o) return '';
  return '<div class="cd-live">🍕 عنده أوردر ' + (o.order_number ? '#' + esc(o.order_number) + ' ' : '') + '<b>' + (LIVE_ST[String(o.status)] || esc(o.status)) + '</b> · من ' + age(new Date(o.created_at).getTime()) + ' د</div>';
 }

 /* b38.461 · مسودة محلية: وضع الزبون بيحلل على الجهاز ويحط النتيجة هنا فورًا. لما نسخة السيرفر توصل (sid) بتستخبى وراها، وأي قرار بيتسجل عليها أول ما تخلص */
 var LOC = [];
 function every(){ return ROWS.filter(function(x){ return !LOC.some(function(l){ return l.sid && String(l.sid) === String(x.id); }); }).concat(LOC.filter(function(l){ return !l.gone && Date.now() - l.t0 < 4 * 36e5; })); }
 function loc(id){ return LOC.filter(function(l){ return String(l.id) === String(id); })[0]; }
 async function dbSet(id, patch){
  var l = loc(id); if(!l) return sb.from('call_drafts').update(patch).eq('id', id);
  l.want = patch; l.gone = patch.status !== 'new'; if(l.go) return; l.go = 1;
  try{ for(var i = 0; i < 60; i++){ if(!l.want) break;
   if(l.sid){ var q = await sb.from('call_drafts').select('draft,status').eq('id', l.sid).maybeSingle(), d = q && q.data; if(d && (d.draft || d.status === 'error' || i > 40)){ var w = l.want; await sb.from('call_drafts').update(w).eq('id', l.sid); if(l.want === w) break; continue; } }
   await new Promise(function(r){ setTimeout(r, 2000); }); } }catch(e){ console.warn('[calldraft] loc', e); }
  l.go = 0;
 }
 function addLocal(d, phone, t){
  var r = {id: 'L' + Date.now(), t0: Date.now(), created_at: new Date().toISOString(), called_at: new Date(t || Date.now()).toISOString(), phone: phone || null, caller_label: 'banco-locale', status: 'new', confidence: d.confidence, draft: d}; LOC.push(r); seen[r.id] = 1; paint();
  return {id: r.id, link: function(sid){ r.sid = sid; seen[sid] = 1; hideId(sid); }};
 }

 /* ---------- قراءة المسودات ---------- */
 async function load(){
  if(loading || !mgr()) return; loading = true; lastLoad = Date.now();
  try{
   await loadNames();
   var r = await bq(sb.from('call_drafts').select('id,created_at,called_at,phone,caller_label,status,confidence,draft,file_path')).eq('status', 'new').not('draft', 'is', null).gte('created_at', new Date(Date.now() - 12 * 3600000).toISOString()).order('created_at', {ascending:true}).limit(30);
   if(!r.error){ ROWS = r.data || [];
    /* b38.311 · «رجّع كمسودة» لمسودة أقدم من 12 ساعة: الاستعلام فوق بيقطع عند 12 ساعة فكانت ترجع «new» في الداتابيز وما تظهرش. نجيب كمان المسودات المرجَّعة (forced) مهما كان عمرها */
    try{ var fids = Object.keys(forced()).filter(function(k){ return !ROWS.some(function(x){ return String(x.id) === String(k); }); }).map(Number).filter(function(n){ return n > 0; }).slice(0, 20);
     if(fids.length){ var r2 = await bq(sb.from('call_drafts').select('id,created_at,called_at,phone,caller_label,status,confidence,draft,file_path')).in('id', fids).eq('status', 'new').not('draft', 'is', null); if(!r2.error && r2.data && r2.data.length){ ROWS = ROWS.concat(r2.data).sort(function(a, b){ return String(a.created_at) < String(b.created_at) ? -1 : 1; }); } } }catch(e){}
    /* b38.210 · الرقم الحقيقي = الرقم اللي في اسم ملف التسجيل (Registrazione_chiamata__39…_يومشهر_وقت) لو الدالة سجّلت رقم تاني (مكالمتين ورا بعض) */
    ROWS.forEach(function(x){ var m = /(\d{9,13})_\d{6}_\d{6}/.exec(String(x.file_path || '')); if(m && key(m[1]) !== key(x.phone)){ x.phone_raw = x.phone; x.phone = '+' + m[1]; } });
    /* السيرفر هو المرجع: لو مسودة لسه «new» في الداتابيز وعدّى على «تجاهل» المحلي أكتر من دقيقة (يعني اتعاد تحليلها)، نرجّعها */
    try{ var hh = hidden(), ch = false, nw = Date.now(); ROWS.forEach(function(x){ if(hh[x.id] && nw - hh[x.id] > 60000 && !LOC.some(function(l){ return String(l.sid) === String(x.id); })){ delete hh[x.id]; ch = true; } }); if(ch) ls(HIDE, JSON.stringify(hh)); }catch(e){}
   }
  }catch(e){ /* من غير نت: نسيب آخر قايمة */ }
  finally{ loading = false; paint(); try{ autoRetry(); }catch(e){} }
 }

 /* b38.309 · إعادة محاولة تلقائية: لو جوجل رجّع 429 (الحصة) أو 503 (زحمة) المسودة تبقى status=error. من غير ما تدخل تدوس «حلّل تاني»:
    كل جهاز مدير يحاول لوحده بعد 25 ث ← 90 ث ← 4 د ← 10 د (4 مرات بالكتير). أول جهاز يقلب الصف من error لـ new بيكسب (مفيش تحليل مرتين). */
 var ARK = 'bp_cd_auto', ARD = [25000, 90000, 240000, 600000], AR_BUSY = false;
 function arGet(){ try{ return JSON.parse(ls(ARK) || '{}') || {}; }catch(e){ return {}; } }
 async function autoRetry(){
  if(AR_BUSY || !mgrOnly() || (typeof navigator !== 'undefined' && navigator.onLine === false)) return; AR_BUSY = true;
  try{
   var q = await sb.from('call_drafts').select('id,created_at,status,draft,file_path').is('draft', null).in('status', ['error', 'new']).not('file_path', 'is', null).gte('created_at', new Date(Date.now() - 3 * 3600000).toISOString()).order('created_at', {ascending:true}).limit(8);
   if(q.error || !q.data || !q.data.length) return;
   var st = arGet(), now = Date.now(), next = 0;
   for(var i = 0; i < q.data.length; i++){
    var x = q.data[i], rec = st[x.id] || {n: 0, t: 0};
    if(x.status === 'new' && now - new Date(x.created_at).getTime() < 4 * 60000) continue; /* لسه بيتحلل لأول مرة */
    if(x.status === 'new' && rec.n === 0 && now - new Date(x.created_at).getTime() < 8 * 60000) continue;
    if(rec.n >= ARD.length) continue;
    var wait = ARD[rec.n] - (now - rec.t); if(rec.t && wait > 0){ next = next ? Math.min(next, wait) : wait; continue; }
    /* مطالبة ذرّية: أول جهاز يغيّر الحالة هو اللي يعيد التحليل */
    var cl = await sb.from('call_drafts').update({status: 'new'}).eq('id', x.id).eq('status', x.status).is('draft', null).select('id');
    st[x.id] = {n: rec.n + 1, t: Date.now()}; ls(ARK, JSON.stringify(st));
    if(cl.error || !cl.data || !cl.data.length) continue;
    try{ forceId(x.id); var r = await sb.functions.invoke('call-draft', {body:{}, headers:{'x-redo-id':String(x.id)}}); if(r && r.error) throw r.error; }
    catch(er){ try{ await sb.from('call_drafts').update({status: 'error'}).eq('id', x.id).is('draft', null); }catch(_){} }
    next = next ? Math.min(next, 15000) : 15000;
   }
   if(next) setTimeout(function(){ lastLoad = 0; load(); }, Math.max(8000, next));
  }catch(e){ console.warn('[calldraft] auto', e); }
  finally{ AR_BUSY = false; }
 }
 /* b38.209 · كل مكالمة = مسودة مستقلة. المسودة بتختفي لوحدها لو اتعمل طلب لنفس الرقم بعد المكالمة،
   بس الطلب الواحد بيقفل مسودة واحدة (الأقدم اللي لسه مفتوحة) مش كل مسودات نفس الرقم. */
 function callT(r){ return new Date(r.called_at || r.created_at).getTime(); }
 function coveredIds(){
  var res = {}, by = {};
  try{
   every().forEach(function(r){ var k = key(r.phone); if(k.length >= 6) (by[k] = by[k] || []).push(r); });
   Object.keys(by).forEach(function(k){
    var os = (orders || []).filter(function(o){ return key(o.phone) === k && o.created_at && !/annull/i.test(String(o.status || '')); })
     .map(function(o){ return {t:new Date(o.created_at).getTime(), used:false}; }).sort(function(a, b){ return a.t - b.t; });
    by[k].sort(function(a, b){ return callT(a) - callT(b); }).forEach(function(r){
     var t = callT(r) - 120000, hit = null;
     for(var i = 0; i < os.length; i++){ if(!os[i].used && os[i].t >= t){ hit = os[i]; break; } }
     if(hit){ hit.used = true; res[r.id] = 1; }
    });
   });
  }catch(e){}
  return res;
 }
 /* b38.212 · المسودة اللي اتحمّلت في الفورم (لسه ما اتحفظتش) ما تفضلش تظهر في العدّاد؛ لو الفورم اتفضّى من غير حفظ ترجع لوحدها */
 var LOADED = '';
 function formActive(){ try{ var p = $('phone'); return !!(cart && cart.size) || !!(p && p.value.trim()); }catch(e){ return false; } }
 function nonOrders(){ var h = hidden(); return every().filter(function(r){ return !h[r.id] && isNonOrder(r); }); }
 function open(){ var h = hidden(), c = coveredIds(), f = forced(), busy = formActive(); return every().filter(function(r){ return !h[r.id] && !isNonOrder(r) && (!c[r.id] || f[r.id]) && !(busy && LOADED && String(r.id) === LOADED); }); }
 /* المسودة جاية من مكالمة مستقلة: تحذير «ordine duplicato / Possibile doppione» ما يوقفش حفظها (بيتفعّل وقت التثبيت/المراجعة بس) */
 var FLOW = {k:'', t:0};
 window.bpCdFlowOk = function(phone){ try{ return !!FLOW.t && Date.now() - FLOW.t < 15 * 60000 && key(phone) === FLOW.k; }catch(e){ return false; } };
 /* فورم نضيف قبل المسودة: ما يفضلش اسم/عنوان/ميعاد من مسودة أو طلب قبلها */
 function freshForm(){
  try{
   ['customer', 'phone', 'address', 'notes', 'voiceSmartInput', 'cashGivenInput', 'extraAmountInput', 'discountAmountInput'].forEach(function(id){ var x = $(id); if(x) x.value = ''; });
   var bn = $('customerLastOrderBanner'); if(bn) bn.classList.add('hidden');
   var d = $('deliveryHour'); if(d){ d.value = 'Prima possibile'; try{ onTimeHourChange(); }catch(e){} }
   try{ bpResetSchedule(); }catch(e){}
  }catch(e){}
 }

 /* ---------- تحويل المسودة لطلب + تقييم الثقة ---------- */
 function build(r){
  var d = r.draft || {}; if(window.bpAParte && d.items){ d = JSON.parse(JSON.stringify(d)); if(window.bpAliasFix) bpAliasFix(d); bpAParte(d, r.transcript || d.transcript); if(window.bpBiancaFix) bpBiancaFix(d, r.transcript || d.transcript); if(window.bpImpFix) bpImpFix(d, r.transcript || d.transcript); } if(window.bpBozzaFix) d = bpBozzaFix(d); /* b38.493: 444 */ var ora7 = ''; try{ d = Object.assign({}, d); ora7 = oraFix(d, r); }catch(e){} var m = menu(), its = Array.isArray(d.items) ? d.items : [], unm = 0, fuzzy = 0, rows = [], lines = [], offs = [], xn = [];
  its.forEach(function(it){
   if(!it || !String(it.name || '').trim()) return;
   if(it.gusti){ var gz = /maxi/i.test(String(it.size || '')) ? 'Maxi' : 'Normale', gq = Math.min(Math.max(parseInt(it.qty, 10) || 1, 1), 50), so = it.gusti.map(function(g){ return g.p; }).filter(function(p){ try{ return bpIsSoldOut(p); }catch(e){ return false; } }); so.forEach(function(p){ offs.push(p.name); });
    rows.push({prod:it.gusti[0].p, gusti:it.gusti, size:gz, qty:gq, rem:[], add:[], note:it.note || '', ai:it.name});
    lines.push({q:gq, name:it.name + (gz === 'Maxi' ? ' (Maxi)' : ''), rem:[], add:it.gusti.reduce(function(a, g){ return a.concat(g.add.map(function(x){ return x + ' (½ ' + g.p.name + ')'; }), g.rem.map(function(x){ return 'senza ' + x + ' (½ ' + g.p.name + ')'; })); }, []), note:it.note || '', bad:false, fz:false, off:!!so.length}); return; }
   var mi = {prod:null, sure:false}; try{ mi = gemMatchInfo(it.name, m) || mi; }catch(e){}
   var isOffItem = false; if(!mi.prod){ try{ var mo = gemMatchInfo(it.name, allMenu.filter(function(x){ return x.active === false; })); if(mo && mo.prod){ isOffItem = true; offs.push(mo.prod.name); } }catch(e){} }
   var q = Math.min(Math.max(parseInt(it.qty, 10) || 1, 1), 50), size = /maxi/i.test(String(it.size || '')) ? 'Maxi' : 'Normale';
   var rem = Array.isArray(it.removed) ? it.removed : [], add = Array.isArray(it.added) ? it.added : [];
   var nt = String(it.note || '').replace(/[(),\[\]]/g, ' ').trim(), adN = add; if(nt){ if(window.bpIsPrepNote && bpIsPrepNote(nt)) { adN = add.concat([nt.charAt(0).toUpperCase() + nt.slice(1)]); nt = ''; } else xn.push((mi.prod ? mi.prod.name : it.name) + ': ' + nt); } /* b38.454: la nota del prodotto entra nell'ordine */
   if(!mi.prod) unm++; else if(!mi.sure) fuzzy++;
   rows.push({prod:mi.prod, size:size, qty:q, rem:rem.slice(), add:adN.slice(), note:nt, menu:false, ai:it.name});
   lines.push({q:q, name:(mi.prod ? mi.prod.name : it.name) + (size === 'Maxi' ? ' (Maxi)' : ''), rem:rem, add:add, note:it.note || '', bad:!mi.prod, fz:!!mi.prod && !mi.sure, off:isOffItem});
  });
  var type = /^(Consegna|Asporto|Tavolo)$/.test(String(d.type || '')) ? d.type : '';
  var pay = /cont/i.test(d.payment || '') ? 'Contanti' : /cart|pos|bancomat/i.test(d.payment || '') ? 'Carta' : '';
  var conf = Number(r.confidence) || 0, unc = (Array.isArray(d.uncertain) ? d.uncertain.filter(Boolean) : []).concat(ora7 || []);
  var spoken = String(d.address || '').trim(), addr = spoken, addrAuto = false;
  if(!addr && type === 'Consegna'){ addr = addrFor(r.phone); addrAuto = !!addr; }
  var tno = '', tAuto = false; if(type === 'Tavolo'){ tno = Number(d.table) > 0 ? Number(d.table) : ''; if(!tno){ tno = freeTable(); tAuto = !!tno; } }
  var parsed = {customerName:nameFor(r.phone) || String(d.customer || '').trim(), phone:r.phone || '', address:addr, orderType:type || (spoken ? 'Consegna' : 'Asporto'), tableNo:tno, deliveryTime:dayTime(d.time), paymentMethod:pay, notes:String(d.notes || '').trim(), transcript:String(d.transcript || ''),
   items:rows.map(function(x){ return x.gusti ? {name:x.gusti.length === 2 ? 'Pizza metà metà' : 'Pizza ' + x.gusti.length + ' gusti', quantity:x.qty, size:x.size, removed:[], added:[], note:x.note, confidence:'high', gustiN:x.gusti.length, gusti:x.gusti.map(function(g){ return {quarti:1, nome:g.p.name, nel_menu:true, modifiche:g.rem.map(function(y){ return '-' + y; }).concat(g.add.map(function(y){ return '+' + y; })).join(', ')}; })} : {name:x.ai, quantity:x.qty, size:x.size, removed:x.rem, added:x.add, confidence:'high'}; }), uncertainFields:[]};
  var lvl = 'g', why = [];
  if(!rows.length){ lvl = 'r'; why.push(L('Nessun prodotto', 'مفيش أصناف')); }
  if(unm){ lvl = 'r'; why.push(unm + L(' non trovati nel menu', ' صنف مش لاقيه في المنيو')); }
  if(conf < 0.6){ lvl = 'r'; why.push(L('Audio poco chiaro', 'الصوت مش واضح')); }
  if(offs.length){ lvl = 'r'; why.unshift('⛔ ' + L('Esaurito: ', 'خلصان: ') + offs.join(', ')); }
  if(lvl !== 'r'){
   if(d.__chk){ lvl = 'y'; why.push('½ ' + L('Forse c’è una pizza metà e metà: controlla', 'يمكن فيه بيتزا نص ونص: راجعها')); }
   if(addrAuto){ lvl = 'y'; why.push(L('Indirizzo dell’ultima volta: controllalo', 'العنوان بتاع المرة اللي فاتت: راجعه')); }
   if(fuzzy){ lvl = 'y'; why.push(L('Un prodotto è incerto', 'فيه صنف مش متأكد منه')); }
   if(conf < 0.85){ lvl = 'y'; why.push(L('Audio così così', 'الصوت نص نص')); }
   if(unc.length){ lvl = 'y'; why.push(unc.slice(0, 2).join(' · ')); }
   if(!type){ lvl = 'y'; why.push(L('Consegna o ritiro?', 'توصيل ولا استلام؟')); }
   if(type === 'Tavolo' && tno && !tAuto && tableBusy(tno)){ lvl = 'y'; why.push(L('Tavolo ' + tno + ' occupato', 'طاولة ' + tno + ' مشغولة')); }
   if(parsed.orderType === 'Consegna' && !parsed.address){ lvl = 'y'; why.push(L('Manca l’indirizzo', 'مفيش عنوان')); }
  }
  if(lvl !== 'g' && xn.length) parsed.notes = [parsed.notes].concat(xn).filter(Boolean).join(' · '); /* في المراجعة ملاحظة الصنف بتفضل في الملاحظات */
  return {r:r, parsed:parsed, rows:rows, lines:lines, lvl:lvl, why:why, name:parsed.customerName, offs:offs};
 }

 /* b38.243 · «alle 5» معناها 17:00: المحل مش بيستلم طلبات من 1 لـ8 الصبح */
 /* b38.574: l'AI a volte lascia vuota l'ora («Per le sette? Va bene» = Subito). Se manca, si legge dalla trascrizione: vale l'ultima ora detta; se ne sono state dette di diverse, o e' per domani, lo si segnala */
 var ORE = {una: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10, undici: 11, dodici: 12, mezzogiorno: 12, diciotto: 18, diciannove: 19, venti: 20, ventuno: 21, ventidue: 22}, MIN = {'un quarto': 15, mezza: 30, mezzo: 30, 'tre quarti': 45, dieci: 10, quindici: 15, venti: 20, trenta: 30, quaranta: 40, quarantacinque: 45};
 function oraDetta(tx, at){
  tx = String(tx || '').toLowerCase().replace(/[’`]/g, "'"); var W = Object.keys(ORE).join('|'), M = Object.keys(MIN).join('|'), late = !at || new Date(at).getHours() >= 14 || new Date(at).getHours() < 4, out = [], m,
   re = new RegExp("(?:^|[^a-zà-ÿ])(per\\s+le|per\\s+l'|alle|all'|verso\\s+le|verso\\s+l'|verso|entro\\s+le|dopo\\s+le|per|le)\\s*(?:ore\\s+)?(?:(\\d{1,2})[:.](\\d{2})|(\\d{1,2})|(" + W + "))(?![a-zà-ÿ0-9:]|[.,]\\d)(?:\\s+(e|meno)\\s+(" + M + "|\\d{2})(?![a-zà-ÿ0-9]))?", 'g');
  while((m = re.exec(tx))){
   var c = m[1].replace(/\s+/g, ' '), h = m[2] ? +m[2] : m[4] ? +m[4] : ORE[m[5]], n = m[3] ? +m[3] : 0, a = tx.slice(re.lastIndex, re.lastIndex + 14), b = tx.slice(Math.max(0, m.index - 14), m.index + 1);
   if((c === 'per' || c === 'verso' || c === 'le') && !m[2] && !(m[5] === 'mezzogiorno' && c !== 'le')) continue;
   if(/sono\s*$/.test(b) || /^\s*(euro|€|pizz|persone|margherit|patatin|birr|coc|lattin|formagg|stagion|minut)/.test(a)) continue;
   if(h >= 1 && h <= 8 || late && h >= 9 && h <= 11) h += 12;
   if(m[6]){ var q = MIN[m[7]] != null ? MIN[m[7]] : +m[7]; if(m[6] === 'meno'){ h--; n = 60 - q; } else n = q; }
   if(h > 23 || n > 59) continue;
   if(h < 11 || h > 23) continue; out.push({t: h + ':' + ('0' + n).slice(-2), dom: /domani/.test(tx.slice(Math.max(0, m.index - 20), re.lastIndex + 20))});
  }
  return out;
 }
 function oraFix(d, r){
  if(dayTime(d.time)) return ''; var a = oraDetta(r.transcript || d.transcript, r.called_at || r.created_at); if(!a.length) return ''; var z = a[a.length - 1]; if(a.some(function(x){ return x.dom; })) return L('Forse è per domani: ', 'ممكن يكون لبكرة: ') + z.t;
  d.time = z.t; var u = a.map(function(x){ return x.t; }).filter(function(x, i, y){ return y.indexOf(x) === i; }); return u.length > 1 ? L('Ore dette: ', 'اتقال أكتر من ميعاد: ') + u.join(' · ') : '';
 }
 window.bpOraDetta = oraDetta;
 function dayTime(v){
  var m = /^(\d{1,2}):(\d{2})$/.exec(String(v || '')); if(!m) return '';
  var h = +m[1]; return (h >= 1 && h <= 8) ? (h + 12) + ':' + m[2] : v;
 }

 /* ---------- التنفيذ ---------- */
 function busyForm(r){
  var f = $('phone'), c = false; try{ c = !!(cart && cart.size); }catch(e){}
  return c || (f && f.value.trim() && key(f.value) !== key(r.phone));
 }
 function commit(b){
  gemCommitOrder(b.parsed, b.rows.filter(function(x){ return !x.gusti; }).map(function(x){ return {prod:x.prod, size:x.size, qty:x.qty, rem:x.rem, add:x.add, note:x.note, menu:false}; }), []);
  b.rows.forEach(function(x){ if(x.gusti) bpBozzaHalf(x); });
 }
 async function confirmDraft(b){
  /* b38.243 · طلب تاني مفتوح: بنفتح تاب فاضي ونسيب المفتوح زي ما هو */
  if(busyForm(b.r)){ try{ switchTab('new'); if(window.bpPar && window.bpPar.free) window.bpPar.free(); }catch(e){ console.warn('[calldraft]', e); } }
  if(busyForm(b.r)){ lastHtml = ''; sheet(); alert(L('C’è già un ordine aperto e nessuna scheda libera. Chiudine uno e riprova: la bozza resta qui.', 'فيه طلب مفتوح ومفيش تاب فاضي. خلّص واحد وبعدين ثبّت المسودة (المسودة محفوظة).')); return; }
  close();
  FLOW = {k:key(b.r.phone), t:Date.now()};
  freshForm(); LOADED = String(b.r.id);
  try{ switchTab('new'); }catch(e){}
  if(b.lvl === 'g' && b.rows.every(function(x){ return x.prod; })){
   try{
    commit(b);
    var id; window.bpSendClear = key(b.r.phone).length >= 6 ? key(b.r.phone) : ''; try{ id = await doSaveOrder(); } finally{ window.bpSendClear = ''; } /* b38.482: الواضحة بدوسة واحدة */
    var oid = id || window.__lastSavedOrderId || null;
    if(oid && typeof oid !== 'object'){ dbSet(b.r.id, {status:'confirmed', order_id:oid}); trkBtn(oid, b.r.phone); }
   }catch(e){ console.warn('[calldraft]', e); }
   FLOW = {k:'', t:0};
  }else{
   try{ applyExtractedOrderObject(b.parsed); }catch(e){ console.warn('[calldraft]', e); alert('ما قدرتش أفتح المراجعة. اعمل الطلب يدوي من الكارت.'); }
  }
  lastLoad = 0; setTimeout(load, 1500);
 }
 /* b38.454 · «حطّه في السلة»: الواضح يدخل السلة على طول، واللي فيه شك يفتح أسئلة الأوردر الذكي. الحفظ بيفضل بإيدك */
 async function toCart(b){
  if(busyForm(b.r)){ try{ switchTab('new'); if(window.bpPar && window.bpPar.free) window.bpPar.free(); }catch(e){ console.warn('[calldraft]', e); } }
  if(busyForm(b.r)){ alert(L('C’è già un ordine aperto e nessuna scheda libera. Chiudine uno e riprova: la bozza resta qui.', 'فيه طلب مفتوح ومفيش تاب فاضي. خلّص واحد وارجع للمسودة، هي محفوظة.')); if(window.bpBozze) bpBozze.open('new'); return; }
  close(); FLOW = {k:key(b.r.phone), t:Date.now()}; freshForm(); LOADED = String(b.r.id); if(!every().some(function(x){ return String(x.id) === LOADED; })) ROWS.push(b.r);
  try{ switchTab('new'); }catch(e){}
  try{
   if(b.lvl === 'g' && b.rows.length && b.rows.every(function(x){ return x.prod; })){
    commit(b);
    setTimeout(function(){ try{ var S = window.bpNuovo && bpNuovo.state; if(S && !document.documentElement.classList.contains('bp-cx-w')){ S.done = true; S.key = ''; bpNuovo.draw({still: true}); var cb = $('p64CartBar'); if(cb) cb.click(); } }catch(e){} }, 180);
   }else applyExtractedOrderObject(b.parsed);
  }catch(e){ console.warn('[calldraft]', e); alert(L('Non riesco ad aprirla: inserisci l’ordine a mano.', 'ما قدرتش أفتحها. اعمل الطلب يدوي.')); }
  setTimeout(paint, 300);
 }
 /* b38.312 · بعد تثبيت المسودة: زرار كبير «ابعت لينك التتبع» (واتساب جاهز بالرسالة، تدوس إرسال). واتساب ما بيسمحش يتبعت لوحده، فالضغطة لازم تكون من إيدك */
 async function trkBtn(oid, phone){
  try{
   if(key(phone).length < 9 || ls('bp_cd_trk') === '0') return;
   if(window.bpAug) return void bpAug.offer({id: oid});
   var old = $('bpCdTrk'); if(old) old.remove();
   var q = await sb.from('orders').select('id,phone,customer_name,track_token').eq('id', oid).maybeSingle(); var o = q && q.data; if(!o || !o.phone) return;
   var bt = document.createElement('button'); bt.id = 'bpCdTrk'; bt.type = 'button'; bt.className = 'no-print'; bt.setAttribute('data-noar', '1'); bt.setAttribute('dir', L('ltr', 'rtl'));
   bt.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:84px;z-index:99999;padding:14px 22px;border:0;border-radius:30px;background:#16a34a;color:#fff;font:900 17px system-ui;box-shadow:0 6px 20px #0006';
   bt.textContent = '📲 ' + L('Manda il link al cliente', 'ابعت لينك التتبع للزبون'); document.body.appendChild(bt);
   var gone = function(){ try{ bt.remove(); }catch(e){} };
   bt.onclick = function(){ gone(); try{ sendTrackingLink(o); }catch(e){ console.warn('[calldraft]', e); } };
   setTimeout(gone, 25000);
  }catch(e){ console.warn('[calldraft]', e); }
 }
 async function dismiss(b){
  hideId(b.r.id); paint();
  try{ var pz = dbSet(b.r.id, {status:'dismissed'}); if(!loc(b.r.id)) await pz; }catch(e){}
 }
 async function listen(b, host){
  var box = host.querySelector('.cd-au'); if(!box) return;
  if(box.firstChild){ box.innerHTML = ''; return; }
  if(!b.r.file_path){ box.textContent = 'مفيش ملف تسجيل'; return; }
  box.textContent = '…';
  try{
   var u = await sb.storage.from('call-recordings').createSignedUrl(b.r.file_path, 600);
   if(u.error || !u.data) throw u.error || 0;
   box.innerHTML = '<audio controls autoplay preload="auto" src="' + esc(u.data.signedUrl) + '" style="width:100%"></audio>';
  }catch(e){ box.textContent = 'ما قدرتش أفتح التسجيل'; }
 }

 /* ---------- الصوت ---------- */
 function ctxA(){ try{ audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if(audio.state === 'suspended') audio.resume(); }catch(e){} return audio; }
 document.addEventListener('pointerdown', function(){ if(mgr()) ctxA(); }, {capture:true, passive:true});
 function chime(n){
  var a = ctxA();
  try{ for(var i = 0; a && i < n; i++){ var o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = [880, 1175, 1568][i % 3]; g.gain.value = 0.3; o.connect(g); g.connect(a.destination); o.start(a.currentTime + i * 0.2); o.stop(a.currentTime + i * 0.2 + 0.15); } }catch(e){}
  try{ ls('bp_ct_vib') !== '0' && navigator.vibrate && navigator.vibrate([200, 100, 200]); }catch(e){}
 }
 function alerts(list){
  var LV = window.bpAv ? bpAv.m('draft') : ls(SND) === '0' ? 1 : 2, RP = window.bpAv ? bpAv.rep('draft') : 2;
  if(!list.length || Date.now() < +(ls(MUTE) || 0)) return;
  var fresh = list.filter(function(r){ return !seen[r.id]; });
  list.forEach(function(r){ seen[r.id] = 1; });
  var fst = firstLoad; if(firstLoad){ firstLoad = false; if(!fresh.length) return; }
  if(LV < 2) return;
  if(fresh.length && !fst && window.bpAppPush) try{ var fr = fresh[fresh.length - 1], fd = fr.draft || {}; bpAppPush({id: 'cd' + fr.id, title: window.bpL ? bpL('📞 Nuova bozza da chiamata', '📞 مسودة مكالمة جديدة') : '📞 Nuova bozza da chiamata', text: [fd.customer || fr.caller_label || fr.phone || '', (fd.items || []).map(function(i){ return (i.qty || 1) + ' ' + i.name; }).slice(0, 4).join(', ')].filter(Boolean).join(' · ')}); }catch(e){} /* b38.446 */
  if(fresh.length){ lastAlert = Date.now(); chime(3); if(LV >= 3 && !fst && window.__bpCt) __bpCt.beep('Bozza pronta' + '. ' + ((fresh[fresh.length - 1].draft || {}).customer || '')); return; }
  if(RP && Date.now() - lastAlert > RP * 60000){ lastAlert = Date.now(); chime(2); }
 }

 /* b38.208 · تقدير الوقت: كام أوردر/بيتزا قدّامه في المطبخ + الوقت المتوقع (معلومة بس، مش بتغيّر لون المسودة) */
 function pzUnits(items){ var n = 0; (items || []).forEach(function(i){ try{ var nm = i.product_name || i.name || ''; if(bpIsSvc(nm)) return; if(bpStation3(nm) === 'pizza') n += Number(i.quantity || i.qty || 1) || 1; }catch(e){} }); return n; }

 /* b38.408 «Piano learning»: تعلّم زمن التحضير الفعلي من order_events (Nuovo→Pronto) × عدد البيتزا (آخر 30 يوم)
    انحدار بسيط: دقايق = a + b × بيتزا. محلي على الجهاز، بيتجدّد كل ساعة، ومن غير تغيير DB. */
 var PL_KEY = 'bp_prep_learn';
 function plShared(){ try{ var t = window.TemplateConfig && TemplateConfig.get('learn.prepJson', ''); return t ? JSON.parse(t) : null; }catch(e){ return null; } }
 function plGet(){ try{ var j = plShared() || JSON.parse(localStorage.getItem(PL_KEY) || 'null'); return (j && j.n >= 25 && j.a != null) ? j : null; }catch(e){ return null; } }
 function plSave(o){ try{ localStorage.setItem(PL_KEY, JSON.stringify(o)); }catch(e){} try{ if(o.a != null && window.TemplateConfig) TemplateConfig.set('learn.prepJson', JSON.stringify(o)); }catch(e){} }
 var PL_WEEK = 7 * 86400000;
 async function plLearn(){
  try{
   if(!mgr()) return; /* b38.411: المدير أو الكاشير (التابلت) — أول جهاز يفتح بعد أسبوع يحسب ويشارك */
   var j0 = plShared(); if(!j0){ try{ j0 = JSON.parse(localStorage.getItem(PL_KEY) || 'null'); }catch(e){} }
   if(j0 && Date.now() - (j0.t || 0) < PL_WEEK) return; /* مرة في الأسبوع */
   if(typeof sb === 'undefined' || !sb) return;
   var since = new Date(Date.now() - 30 * 86400000).toISOString();
   var ev = await sb.from('order_events').select('order_id,to_status,at').in('to_status', ['Nuovo', 'Pronto']).gte('at', since).limit(4000);
   if(ev.error || !ev.data) return;
   var st = {}; ev.data.forEach(function(e){ var o = st[e.order_id] || (st[e.order_id] = {}); var t = new Date(e.at).getTime(); if(e.to_status === 'Nuovo'){ if(!o.n || t < o.n) o.n = t; } else if(!o.p || t < o.p) o.p = t; });
   var ids = Object.keys(st).filter(function(k){ var o = st[k]; return o.n && o.p && o.p > o.n && (o.p - o.n) / 60000 <= 60 && (o.p - o.n) / 60000 >= 2; });
   if(ids.length < 25){ try{ localStorage.setItem(PL_KEY, JSON.stringify({t: Date.now() - PL_WEEK + 86400000, n: ids.length})); }catch(e){} return; }
   var qty = {}; for(var i = 0; i < ids.length; i += 150){
    var it = await sb.from('order_items').select('order_id,product_name,quantity').in('order_id', ids.slice(i, i + 150)); if(it.error || !it.data) return;
    it.data.forEach(function(r){ try{ var nm = r.product_name || ''; if(bpIsSvc(nm) || bpStation3(nm) !== 'pizza') return; qty[r.order_id] = (qty[r.order_id] || 0) + (Number(r.quantity) || 1); }catch(e){} });
   }
   var xs = [], ys = []; ids.forEach(function(k){ if(qty[k]){ xs.push(qty[k]); ys.push((st[k].p - st[k].n) / 60000); } });
   if(xs.length < 25){ try{ localStorage.setItem(PL_KEY, JSON.stringify({t: Date.now() - PL_WEEK + 86400000, n: xs.length})); }catch(e){} return; }
   var n = xs.length, mx = xs.reduce(function(a, b){ return a + b; }, 0) / n, my = ys.reduce(function(a, b){ return a + b; }, 0) / n, sxx = 0, sxy = 0;
   for(var q = 0; q < n; q++){ sxx += (xs[q] - mx) * (xs[q] - mx); sxy += (xs[q] - mx) * (ys[q] - my); }
   var bb = sxx ? sxy / sxx : 2.5, aa = my - bb * mx; bb = Math.min(5, Math.max(1, bb)); aa = Math.min(10, Math.max(2, aa));
   plSave({t: Date.now(), n: n, a: Math.round(aa * 10) / 10, b: Math.round(bb * 10) / 10});
  }catch(e){ console.warn('[piano-learn]', e); }
 }
 window.bpPrepLearn = {run: plLearn, get: plGet};
 setTimeout(plLearn, 12000); setInterval(plLearn, 3600000);
 function etaInfo(b){
  var open = [], ahead = 0;
  try{ (orders || []).forEach(function(o){ if(o && /^(Nuovo|In preparazione)$/i.test(String(o.status || ''))){ open.push(o); ahead += pzUnits(itemsByOrder.get(o.id)); } }); }catch(e){ return null; }
  var mine = pzUnits(b.rows.map(function(x){ return {name:(x.prod && x.prod.name) || x.ai, quantity:x.qty}; }));
  var base = 20; try{ base = Number(TemplateConfig.get('ops.prepMinutes', 20)) || 20; }catch(e){}
  var pl = plGet(), min;
  if(pl){ min = Math.max(8, Math.round(pl.a + pl.b * mine + pl.b * 0.5 * ahead)); } else min = Math.max(10, Math.round(Math.min(base, 12) + (ahead + mine) * 1.5));
  var t0 = Date.now(), shut = !!window.bpAperto && !bpAperto.at(t0); if(shut) t0 = bpAperto.next(t0); /* b38.505: المحل مقفول = الحساب من أول الفتح */
  var at = new Date(t0 + min * 60000); if(shut) min = Math.round((at - Date.now()) / 60000);
  /* b38.518: ميعاد واحد للكل: لو المحل فاتح، الوقت من الخطة نفسها (293) */
  if(!shut && window.bpPiano && bpPiano.promise && b.rows.length) try{ var pr = bpPiano.promise({items: b.rows.map(function(x){ return {product_name: (x.prod && x.prod.name) || x.ai || '', size: x.size || '', quantity: x.qty || 1}; }), deliv: /consegna/i.test((b.parsed || {}).orderType || '')}); if(pr){ at = new Date(pr.t); min = pr.min; pl = null; } }catch(e){ console.warn('[eta]', e); }
  var hh = ('0' + at.getHours()).slice(-2) + ':' + ('0' + at.getMinutes()).slice(-2);
  var warn = '', t = b.parsed.deliveryTime;
  if(t){ var m = /^(\d{1,2}):(\d{2})$/.exec(t), d = new Date(); if(m){ d.setHours(+m[1], +m[2], 0, 0); if(d.getTime() < Date.now() - 6 * 3600000) d.setDate(d.getDate() + 1); if(d.getTime() >= Date.now() && d.getTime() < at.getTime() - 5 * 60000) warn = '⚠️ الوقت المطلوب (' + t + ') أسرع من المتوقع'; } }
  return {shut:shut, orders:open.length, pizzas:ahead, min:min, hh:hh, warn:warn, learned:pl ? (pl.n + ' أوردر · ' + pl.a + ' + ' + pl.b + '×بيتزا') : ''};
 }

 /* ---------- الشاشة ---------- */
 var LV = {g:['🟢', 'واضح'], y:['🟡', 'راجع'], r:['🔴', 'محتاج تصحيح']};
 function cardHtml(b){
  var r = b.r, p = b.parsed, t = new Date(r.called_at || r.created_at).getTime(), lv = LV[b.lvl];
  var items = b.lines.map(function(l){
   var mods = (l.rem.length ? ' <i>بدون ' + esc(l.rem.join('، ')) + '</i>' : '') + (l.add.length ? ' <i>+ ' + esc(l.add.join('، ')) + '</i>' : '') + (l.note ? ' <i>(' + esc(l.note) + ')</i>' : '');
   return '<li' + (l.bad ? ' class="bad"' : l.fz ? ' class="fz"' : '') + '><b>' + l.q + '×</b> ' + esc(l.name) + mods + (l.off ? ' ⛔ <b>خلصان</b>' : l.bad ? ' ⚠️' : '') + '</li>';
  }).join('') || '<li class="bad">مفيش أصناف واضحة</li>';
  var meta = [];
  meta.push('🛵 ' + esc(p.orderType === 'Consegna' ? 'توصيل' : p.orderType === 'Tavolo' ? 'طاولة' : 'استلام'));
  if(p.deliveryTime) meta.push('⏰ ' + esc(p.deliveryTime));
  if(p.address) meta.push('📍 ' + esc(p.address));
  if(p.orderType === 'Tavolo') meta.push('🍽️ Tavolo ' + esc(p.tableNo || '?'));
  if(p.paymentMethod) meta.push('💳 ' + esc(p.paymentMethod));
  var eta = null; try{ eta = etaInfo(b); }catch(e){}
  var srcH = ''; try{ var sx = (r.draft || {}).src; if(sx && (sx.device || sx.email)) srcH = '<div class="cd-m">🎧 من: ' + esc(sx.device || '؟') + (sx.email ? ' · ' + esc(sx.email) : '') + '</div>'; }catch(e){}
  var main = b.lvl === 'g' ? '<div class="cd-sl" data-sl="1"><span class="cd-h">⇦</span><b>اسحب للتثبيت</b></div>' : '<button type="button" class="cd-go" data-a="open">افتح للمراجعة والتعديل</button>';
  return '<div class="cd-c l' + b.lvl + '" data-id="' + esc(r.id) + '"><div class="cd-t"><b dir="auto">' + lv[0] + ' ' + esc(b.name || r.phone || 'مجهول') + '</b><span>' + hm(t) + ' · من ' + age(t) + ' د</span></div>' +
   liveHtml(r.phone) + '<div class="cd-s">' + lv[1] + (b.why.length ? ' · ' + esc(b.why.join(' · ')) : '') + ' · <bdi>' + esc(r.phone || '') + '</bdi></div><ul>' + items + '</ul><div class="cd-m">' + meta.join(' &nbsp; ') + '</div>' + srcH +
   (p.notes ? '<div class="cd-m">📝 ' + esc(p.notes) + '</div>' : '') +
   (eta ? '<div class="cd-eta">⏱️ ' + (eta.orders ? 'قدامه ' + eta.orders + ' أوردر (' + eta.pizzas + ' بيتزا)' : 'المطبخ فاضي') + ' · جاهز حوالي <b>' + eta.hh + '</b> (~' + eta.min + ' د)' + (eta.learned ? ' <small style="opacity:.6">🧠 ' + eta.learned + '</small>' : '') + (eta.warn ? '<br><span>' + esc(eta.warn) + '</span>' : '') + '</div>' : '') + main +
   '<div class="cd-b"><button type="button" data-a="play">▶ اسمع التسجيل</button>' + (b.lvl === 'g' ? '<button type="button" data-a="open">✎ عدّل</button>' : '') + '<button type="button" data-a="no">✕ تجاهل</button></div><div class="cd-au"></div></div>';
 }
/* b38.312 · صف مختصر لمكالمة مش أوردر (من غير أصناف): الجملة + حالة أوردره المفتوح + تجاهل/افتح */
 function compactHtml(b){
  var r = b.r, t = new Date(r.called_at || r.created_at).getTime(), tx = String((r.draft || {}).transcript || '').replace(/\s+/g, ' ').trim();
  if(tx.length > 90) tx = tx.slice(0, 90) + '…';
  return '<div class="cd-c cd-n" data-id="' + esc(r.id) + '"><div class="cd-t"><b dir="auto">📞 ' + esc(b.name || r.phone || 'مجهول') + '</b><span>' + hm(t) + ' · من ' + age(t) + ' د</span></div>' + liveHtml(r.phone) +
   (tx ? '<div class="cd-s" dir="auto">' + esc(tx) + '</div>' : '') +
   '<div class="cd-b"><button type="button" data-a="play">▶</button><button type="button" data-a="open">افتح</button><button type="button" data-a="no">✕ تجاهل</button></div><div class="cd-au"></div></div>';
 }
 var lastHtml = '', BUILT = {};
 /* b38.210 · الشاشة عايمة: من غير ستارة بتقفل الشغل، تتسحب من العنوان وتتصغّر، ومكانها محفوظ */
 var POSK = 'bp_cd_pos', MINK = 'bp_cd_min', MIN = ls(MINK) === '1', POS = null;
 try{ POS = JSON.parse(ls(POSK) || 'null'); }catch(e){}
 function place(){
  var m = $('bpCdSheet'), bx = m && m.querySelector('.cd-box'); if(!bx) return;
  var W = window.innerWidth, H = window.innerHeight, w = bx.offsetWidth || 340, hh = bx.offsetHeight || 120;
  var x = POS ? POS.x : Math.max(8, W - w - 8), y = POS ? POS.y : Math.max(8, H - hh - 96);
  x = Math.min(Math.max(4, x), Math.max(4, W - Math.min(w, 120))); y = Math.min(Math.max(4, y), Math.max(4, H - 56));
  bx.style.left = x + 'px'; bx.style.top = y + 'px';
 }
 function dragStart(e){
  var hd = e.target.closest('.cd-hd'); if(!hd || e.target.closest('button')) return;
  var bx = hd.closest('.cd-box'); if(!bx) return;
  var r0 = bx.getBoundingClientRect(), dx = e.clientX - r0.left, dy = e.clientY - r0.top;
  try{ hd.setPointerCapture(e.pointerId); }catch(_){}
  function mv(ev){ POS = {x:ev.clientX - dx, y:ev.clientY - dy}; place(); }
  function up(){ hd.removeEventListener('pointermove', mv); hd.removeEventListener('pointerup', up); hd.removeEventListener('pointercancel', up); ls(POSK, JSON.stringify(POS)); }
  hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', up); hd.addEventListener('pointercancel', up);
  e.preventDefault();
 }
 window.addEventListener('resize', function(){ try{ place(); }catch(e){} });
 function sheet(){
  if(window.bpBozze) return bpBozze.isOpen() ? bpBozze.draw() : undefined;
  var m = $('bpCdSheet'); if(!m) return;
  var list = open(), nol = nonOrders(); BUILT = {}; list.concat(nol).forEach(function(r){ BUILT[r.id] = build(r); });
  var h = '<div class="cd-box' + (MIN ? ' mini' : '') + '"><div class="cd-hd"><b>🎙️ مسودات من المكالمات</b><span><button type="button" data-a="min">' + (MIN ? '▢' : '—') + '</button> <button type="button" data-a="park">📌 ركّن</button> <button type="button" data-a="x">✕</button></span></div><div class="cd-l">' +
   (list.map(function(r){ return cardHtml(BUILT[r.id]); }).join('') || '<div class="cd-ok">👍 مفيش مسودة مستنية</div>') + (nol.length ? '<div class="cd-nh">📞 مكالمات مش أوردر (' + nol.length + ')</div>' + nol.map(function(r){ return compactHtml(BUILT[r.id]); }).join('') : '') + '</div></div>';
  if(h !== lastHtml){ lastHtml = h; var l = m.querySelector('.cd-l'), y = l ? l.scrollTop : 0, playing = m.querySelector('audio'); if(playing && !playing.paused) return; m.innerHTML = h; var l2 = m.querySelector('.cd-l'); if(l2) l2.scrollTop = y; }
  place();
 }
 function close(){ if(window.bpBozze) bpBozze.close(); var m = $('bpCdSheet'); if(m) m.remove(); lastHtml = ''; }
 function openSheet(){
  if(window.bpBozze){ ctxA(); return bpBozze.open('new'); }
  close(); ctxA();
  var m = document.createElement('div'); m.id = 'bpCdSheet'; m.className = 'no-print'; m.setAttribute('data-noar', '1'); m.setAttribute('dir', 'rtl');
  m.addEventListener('click', onClick); m.addEventListener('pointerdown', slideStart); m.addEventListener('pointerdown', dragStart);
  document.body.appendChild(m); sheet(); load();
 }
 function onClick(e){
  if(e.target.id === 'bpCdSheet') return close();
  var btn = e.target.closest('button[data-a]'); if(!btn) return;
  var a = btn.getAttribute('data-a'); if(a === 'x') return close();
  if(a === 'min'){ MIN = !MIN; ls(MINK, MIN ? '1' : '0'); lastHtml = ''; sheet(); return; }
  if(a === 'park'){ if(window.__bpPark) window.__bpPark.set('cd', true); close(); return paint(); }
  var card = btn.closest('.cd-c'); if(!card) return;
  var b = BUILT[card.getAttribute('data-id')]; if(!b) return;
  if(a === 'play') return listen(b, card);
  if(a === 'no') return dismiss(b);
  if(a === 'open'){ b = Object.assign({}, b, {lvl:'y'}); return confirmDraft(b); }
 }
 /* السحب للتثبيت: اسحب المقبض لحد آخر الشريط */
 function slideStart(e){
  var tr = e.target.closest('.cd-sl'); if(!tr) return;
  var h = tr.querySelector('.cd-h'), card = tr.closest('.cd-c'), b = BUILT[card.getAttribute('data-id')]; if(!b) return;
  var x0 = e.clientX, max = tr.clientWidth - h.offsetWidth - 8, dx = 0;
  try{ tr.setPointerCapture(e.pointerId); }catch(_){}
  function mv(ev){ dx = Math.min(max, Math.max(0, x0 - ev.clientX)); h.style.transform = 'translateX(' + (-dx) + 'px)'; tr.style.setProperty('--p', dx / max); }
  function up(){
   tr.removeEventListener('pointermove', mv); tr.removeEventListener('pointerup', up); tr.removeEventListener('pointercancel', up);
   if(dx > max * 0.85){ tr.classList.add('ok'); confirmDraft(b); }
   else{ h.style.transform = ''; tr.style.setProperty('--p', 0); }
  }
  tr.addEventListener('pointermove', mv); tr.addEventListener('pointerup', up); tr.addEventListener('pointercancel', up);
  e.preventDefault();
 }
 function paint(){
  var list = open(), p = $('bpCdPill');
  if(!mgr() || !list.length){ if(p) p.remove(); if($('bpCdSheet') && !list.length) close(); if(window.bpBozze && bpBozze.isOpen()) bpBozze.draw(); return; }
  if(window.bpAv && !bpAv.m('draft')){ if(p) p.remove(); if(window.bpBozze && bpBozze.isOpen()) bpBozze.draw(); else if($('bpCdSheet')) sheet(); return; } /* b38.467: solo nella campanella */
  if(window.bpBozze){
   if(!p){ p = document.createElement('button'); p.id = 'bpCdPill'; p.type = 'button'; p.className = 'no-print bz'; p.setAttribute('data-noar', '1'); p.onclick = openSheet; document.body.appendChild(p); }
   if(p.getAttribute('data-n') !== String(list.length)){ p.setAttribute('data-n', String(list.length)); p.innerHTML = '<i style="font-style:normal">📞</i><u>' + list.length + '</u>'; }
   p.setAttribute('aria-label', L('Bozze da chiamata: ', 'مسودات مكالمات: ') + list.length); if(bpBozze.isOpen()) bpBozze.draw(); alerts(list); return;
  }
  if(!p){ p = document.createElement('button'); p.id = 'bpCdPill'; p.type = 'button'; p.className = 'no-print'; p.setAttribute('data-noar', '1'); p.setAttribute('dir', 'rtl'); var PK = window.__bpPark; p.onclick = function(){ if(p.__sw && Date.now() - p.__sw < 500) return; if(PK && PK.is('cd')){ PK.set('cd', false); paint(); } openSheet(); }; if(PK) PK.bind(p, 'cd', paint); document.body.appendChild(p); }
  var PK = window.__bpPark || {is:function(){ return false; }, set:function(){}};
  var t0 = new Date(list[0].called_at || list[0].created_at).getTime();
  if(PK.is('cd') && age(t0) >= 3) PK.set('cd', false); /* مسودة مستنية 3 دقايق: تتفتح لوحدها */
  var park = PK.is('cd'); p.setAttribute('data-ic', '🎙️'); p.setAttribute('data-n', String(list.length));
  var cn = 'no-print bpPk' + (park ? ' parked hot' : ''); if(p.className !== cn) p.className = cn;
  var h = '🎙️ ' + list.length + (list.length > 1 ? ' مسودات' : ' مسودة') + ' جاهزة';
  if(p.textContent !== h) p.textContent = h;
  if($('bpCdSheet')) sheet();
  alerts(list);
 }

 /* ---------- المسودات القديمة: رجّع أي مسودة (آخر 7 أيام) بزرار ---------- */
 function isOpenNow(id){ try{ return open().some(function(r){ return String(r.id) === String(id); }); }catch(e){ return false; } }
 var ST = {new:'🟢 جاهزة', confirmed:'✅ اتثبتت', dismissed:'🚫 اتجاهلت', error:'⚠️ خطأ'};
 function sumItems(d){ try{ return (d.items || []).map(function(i){ return (i.qty || 1) + '× ' + i.name; }).join(' · '); }catch(e){ return ''; } }
 /* b38.231: مسودة من غير تحليل: فشلت، أو لسه بتتحلل (أول دقيقتين) */
 function busyRow(x){ return !x.draft && x.status === 'new' && Date.now() - new Date(x.created_at).getTime() < 120000; }
 function failedRow(x){ return !x.draft && !busyRow(x); }
 async function redo(id, b){
  b.disabled = true; b.textContent = '⏳ ' + L('In analisi…', 'بيتحلل…');
  try{
   var h = hidden(); delete h[id]; ls(HIDE, JSON.stringify(h)); forceId(id);
   var rh = {'x-redo-id':String(id)}; if(gkey()) rh['x-gemini-key'] = gkey();
   var r = await sb.functions.invoke('call-draft', {body:{}, headers:rh}); if(r && r.error) throw r.error;
   /* المسودة بتتفتح لوحدها لما التحليل يخلص */
   for(var i = 0; i < 40; i++){
    await new Promise(function(ok){ setTimeout(ok, 3000); });
    var q = await sb.from('call_drafts').select('id,status,draft').eq('id', id), x = q.data && q.data[0];
    if(x && x.draft){ await load(); if(window.bpBozze){ if(bpBozze.isOpen()) bpBozze.reload(); } else if($('bpCdOld')) openOld(); return; }
    if(x && x.status === 'error'){ b.disabled = false; b.textContent = '⚠️ ' + L('Google è occupato: riprova', 'جوجل زحمة · جرّب تاني'); return; }
   }
   b.disabled = false; b.textContent = '🔁 ' + L('Riprova', 'حلّل تاني');
  }catch(er){ b.disabled = false; b.textContent = '⚠️ ' + L('Non inviata: riprova', 'ما اتبعتش · جرّب تاني'); }
 }

 async function openOld(){
  if(window.bpBozze) return bpBozze.isOpen() ? bpBozze.reload() : bpBozze.open('log');
  if(!mgr()) return; var o = $('bpCdOld'); if(o) o.remove(); /* b38.345: anche la cassa (solo i suoi «banco»); il manager vede tutto */
  o = document.createElement('div'); o.id = 'bpCdOld'; o.className = 'no-print'; o.setAttribute('data-noar', '1'); o.setAttribute('dir', 'rtl');
  o.innerHTML = '<div class="od-box"><div class="od-hd"><b>🗂️ مسودات المكالمات (7 أيام)</b><button type="button" data-o="x">✕</button></div><div class="od-l">… بحمّل</div></div>';
  o.addEventListener('click', oldClick); document.body.appendChild(o);
  var rows = [];
  await loadNames(true);
  try{ var r = await bq(sb.from('call_drafts').select('id,created_at,called_at,phone,caller_label,status,confidence,draft,file_path')).gte('created_at', new Date(Date.now() - 7 * 864e5).toISOString()).order('created_at', {ascending:false}).limit(40); rows = r.data || []; }catch(e){}
  var l = o.querySelector('.od-l'); if(!l) return;
  ROWSOLD = {}; rows.forEach(function(x){ ROWSOLD[x.id] = x; });
  l.innerHTML = rows.length ? rows.map(function(x){
   var t = new Date(x.called_at || x.created_at), d = x.draft || {}, nm = (nameFor(x.phone) || d.customer || x.caller_label || x.phone || 'مجهول');
   return '<div class="od-c" data-id="' + esc(x.id) + '"><div class="od-t"><b dir="auto">' + esc(nm) + '</b><span>' + t.getDate() + '/' + (t.getMonth() + 1) + ' ' + hm(t.getTime()) + '</span></div><div class="od-s">' + (failedRow(x) ? '⚠️ التحليل فشل' : busyRow(x) ? '⏳ بيتحلل…' : (ST[x.status] || esc(x.status))) + (x.phone ? ' · <bdi>' + esc(x.phone) + '</bdi>' : '') + '</div><div class="od-i">' + (esc(sumItems(d)) || '—') + '</div><div class="od-b">' +
    (x.file_path ? '<button type="button" data-o="play">▶ اسمع</button>' : '') + (x.draft && x.file_path ? '<button type="button" data-o="redo">🔁 حلّل تاني</button>' : '') + (!x.draft ? (x.file_path && !busyRow(x) ? '<button type="button" class="go" data-o="redo">🔁 حلّل تاني</button>' : '') : (x.status !== 'new' || !isOpenNow(x.id)) ? '<button type="button" class="go" data-o="back">↩️ رجّع كمسودة</button>' : '') + '</div><div class="cd-au"></div></div>';
  }).join('') : '<div class="od-ok">مفيش مسودات</div>';
 }
 async function oldClick(e){
  var b = e.target.closest('button[data-o]'), o = $('bpCdOld'); if(e.target === o) return o.remove(); if(!b) return;
  var a = b.getAttribute('data-o'); if(a === 'x') return o.remove();
  var c = b.closest('.od-c'); if(!c) return; var id = c.getAttribute('data-id');
  if(a === 'redo') return void redo(id, b);
  if(a === 'back'){
   b.disabled = true;
   try{ var h = hidden(); delete h[id]; ls(HIDE, JSON.stringify(h)); forceId(id); var r = await sb.from('call_drafts').update({status:'new', order_id:null}).eq('id', id); if(r && r.error) throw r.error; }catch(er){ b.disabled = false; b.textContent = '⚠️ ما اتحفظش'; return; }
   o.remove(); lastLoad = 0; await load(); try{ toast('↩️ المسودة رجعت'); }catch(_){}
  }
  if(a === 'play'){
   var box = c.querySelector('.cd-au'); if(box.firstChild){ box.innerHTML = ''; return; }
   try{ var u = await sb.storage.from('call-recordings').createSignedUrl((ROWSOLD[id] || {}).file_path || '', 600); if(u && u.data && u.data.signedUrl){ var au = document.createElement('audio'); au.controls = true; au.autoplay = true; au.style.width = '100%'; au.src = u.data.signedUrl; box.appendChild(au); } }catch(_){}
  }
 }

 function mountOld(){
  try{
   if(!mgrOnly()) return; var bar = document.querySelector('#voiceOrderBox .voice-actions-bar'); if(!bar || $('bpCdOldBtn')) return;
   var b = document.createElement('button'); b.type = 'button'; b.id = 'bpCdOldBtn'; b.className = 'voice-btn bp-keep'; b.textContent = '🗂️ مسودات'; b.title = 'مسودات المكالمات القديمة';
   b.style.cssText = 'background:linear-gradient(135deg,#475467,#344054)!important;color:#fff'; b.onclick = openOld; bar.appendChild(b);
  }catch(e){}
 }
 /* b38.345: 📞 nella barra del menu (al posto di 🗂️): registro chiamate. Manager = tutte; cassa = solo le proprie. */
 function mountLog(){
  try{
   var top = document.querySelector('#bpMenu .bpm-top'); if(!top) return; var ex = $('bpmLogBtn');
   if(!mgr()){ if(ex) ex.remove(); return; } if(ex) return;
   var b = document.createElement('button'); b.type = 'button'; b.id = 'bpmLogBtn'; b.className = 'bpm-ib'; b.title = 'Registro chiamate · سجل المكالمات'; b.textContent = '📞'; b.style.fontSize = '18px';
   b.onclick = function(e){ e.preventDefault(); openOld(); };
   var s = top.querySelector('.bpm-search'); if(s && s.nextSibling) top.insertBefore(b, s.nextSibling); else top.appendChild(b);
  }catch(e){}
 }
 setInterval(mountLog, 900);
 setInterval(mountOld, 1500);
 async function restore(id){ try{ var h = hidden(); delete h[id]; ls(HIDE, JSON.stringify(h)); var lx = loc(id); if(lx){ lx.gone = false; lx.want = null; paint(); return true; } forceId(id); var r = await sb.from('call_drafts').update({status:'new', order_id:null}).eq('id', id); if(r && r.error) throw r.error; lastLoad = 0; await load(); return true; }catch(e){ return false; } }
 async function logRows(){ await loadNames(); var r = await bq(sb.from('call_drafts').select('id,created_at,called_at,phone,caller_label,status,confidence,draft,file_path,order_id')).gte('created_at', new Date(Date.now() - 14 * 864e5).toISOString()).order('created_at', {ascending:false}).limit(300); if(r.error) throw r.error; return r.data || []; }
 async function recUrl(f){ var u = await sb.storage.from('call-recordings').createSignedUrl(f, 600); return (u && u.data && u.data.signedUrl) || ''; }
 window.__bpCdApi = {addLocal:addLocal, non:nonOrders, isNon:isNonOrder, toCart:toCart, restore:restore, log:logRows, url:recUrl, redo:redo, live:liveOrder, eta:etaInfo, nameFor:nameFor, hm:hm, busy:busyRow, failed:failedRow, isOpen:isOpenNow, sheet:function(){ try{ if(window.bpBozze) return bpBozze.open('new'); return sheet(); }catch(e){} }, open:open, build:build, confirm:confirmDraft, dismiss:dismiss, listen:listen, load:function(){ lastLoad = 0; return load(); }, mgr:mgr};
 /* التنبيه بتاع «مكالمة من غير طلب» يسكت لو في مسودة مستنية لنفس الرقم (المسودة هي التنبيه) */
 window.__bpCdHas = function(k){ try{ return open().some(function(r){ return key(r.phone) === k; }); }catch(e){ return false; } };

 var st = document.createElement('style');
 st.textContent = '#bpCdPill.parked.hot{background:#1e7f4f!important}' +
  '#bpCdPill{position:fixed;left:26px;bottom:calc(196px + env(safe-area-inset-bottom));z-index:2147481100;width:auto;margin:0;min-height:52px;padding:0 18px;border:0;border-radius:999px;font-weight:900;font-size:17px;color:#fff;background:#1e7f4f;box-shadow:0 6px 18px rgba(0,0,0,.35);animation:cdP 1.2s infinite alternate}@keyframes cdP{to{transform:scale(1.06)}}' +
  '#bpCdSheet{position:fixed;left:0;top:0;width:0;height:0;z-index:2147482600;background:none;pointer-events:none}' +
  '#bpCdSheet .cd-box{position:fixed;pointer-events:auto;background:#f2f4f7;color:#101828;border-radius:16px;border:2px solid #1e7f4f;box-shadow:0 10px 34px rgba(0,0,0,.45);width:min(400px,94vw);max-height:68vh;display:flex;flex-direction:column;padding:10px;box-sizing:border-box}#bpCdSheet .cd-box.mini .cd-l{display:none}#bpCdSheet .cd-hd{cursor:grab;touch-action:none;user-select:none}' +
  '#bpCdSheet button{margin:0;width:auto;box-shadow:none;min-height:50px;border-radius:12px;border:1.5px solid #d0d5dd;background:#fff;color:#101828;font-weight:900;font-size:15px;padding:0 12px}' +
  '#bpCdOld{position:fixed;inset:0;z-index:2147482700;background:rgba(16,24,40,.55);display:flex;align-items:flex-end;justify-content:center}#bpCdOld .od-box{background:#f2f4f7;width:100%;max-width:560px;max-height:88vh;border-radius:22px 22px 0 0;padding:12px;display:flex;flex-direction:column;color:#101828}#bpCdOld .od-hd{display:flex;justify-content:space-between;align-items:center;font-size:17px;margin-bottom:8px}#bpCdOld button{color:#101828;min-height:46px;border-radius:12px;border:1px solid #d0d5dd;background:#fff;font-weight:800;font-size:14px;padding:0 12px;margin:0;width:auto}#bpCdOld .od-l{overflow:auto;flex:1}#bpCdOld .od-c{background:#fff;border-radius:14px;padding:10px;margin-bottom:8px}#bpCdOld .od-t{display:flex;justify-content:space-between;gap:8px;font-size:16px}#bpCdOld .od-t span{color:#667085;font-size:13px}#bpCdOld .od-s{font-size:13px;color:#475467;margin:3px 0}#bpCdOld .od-i{font-size:14px;margin:4px 0}#bpCdOld .od-b{display:flex;gap:8px}#bpCdOld .od-b button{flex:1}#bpCdOld .go{background:#1e7f4f!important;color:#fff!important;border-color:#1e7f4f}#bpCdOld .od-ok{text-align:center;padding:24px;color:#667085}' +
  '#bpCdSheet .cd-hd{display:flex;justify-content:space-between;align-items:center;font-size:18px;margin-bottom:8px}#bpCdSheet .cd-l{overflow:auto;flex:1 1 auto;min-height:0}' +
  '#bpCdSheet .cd-c{background:#fff;border-radius:14px;padding:10px;margin-bottom:10px;border-right:7px solid #1e7f4f}#bpCdSheet .cd-c.ly{border-color:#f79009}#bpCdSheet .cd-c.lr{border-color:#d92d20}' +
  '#bpCdSheet .cd-t{display:flex;justify-content:space-between;gap:8px;font-size:18px}#bpCdSheet .cd-t span{font-size:13px;color:#667085;white-space:nowrap}#bpCdSheet .cd-s{font-size:13px;color:#475467;margin:2px 0 6px;font-weight:700}' +
  '#bpCdSheet ul{margin:4px 0 6px;padding:0 18px 0 0;font-size:17px;line-height:1.55}#bpCdSheet li i{font-style:normal;color:#b54708;font-size:14px;font-weight:700}#bpCdSheet li.bad{color:#d92d20;font-weight:900}#bpCdSheet li.fz{background:#fffaeb}' +
  '#bpCdSheet .cd-m{font-size:14px;color:#344054;margin:2px 0;font-weight:700}' +
  '#bpCdSheet .cd-go{width:100%;min-height:58px;margin-top:8px;font-size:17px;background:#f79009;border-color:#f79009;color:#fff}' +
  '#bpCdSheet .cd-sl{direction:ltr;position:relative;margin-top:8px;height:60px;border-radius:30px;background:linear-gradient(270deg,#1e7f4f calc(var(--p,0)*100%),#d1fadf 0);overflow:hidden;display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;color:#05603a;font-size:17px}' +
  '#bpCdSheet .cd-sl .cd-h{position:absolute;right:4px;top:4px;width:52px;height:52px;border-radius:50%;background:#1e7f4f;color:#fff;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:900}#bpCdSheet .cd-sl.ok b{color:#fff}' +
  '#bpCdSheet .cd-b{display:flex;gap:6px;margin-top:8px}#bpCdSheet .cd-b>*{flex:1;font-size:14px}#bpCdSheet .cd-au{margin-top:6px}#bpCdSheet .cd-eta{margin-top:6px;padding:6px 8px;border-radius:8px;background:#eef4ff;color:#1d3a8a;font-size:13px;font-weight:700}#bpCdSheet .cd-eta span{color:#b42318}#bpCdSheet .cd-ok{text-align:center;font-weight:900;padding:24px}' +
  '#bpCdSheet .cd-live{margin:4px 0;padding:5px 9px;border-radius:9px;background:#e0f2fe;color:#0c4a6e;font-size:14px;font-weight:700}' +
  '#bpCdSheet .cd-nh{margin:12px 0 6px;font-size:14px;font-weight:900;color:#667085}#bpCdSheet .cd-n{border-right-color:#98a2b3;padding:7px 10px}#bpCdSheet .cd-n .cd-t{font-size:15px}#bpCdSheet .cd-n .cd-s{font-size:13px;color:#475467}#bpCdSheet .cd-n .cd-b{margin-top:5px}#bpCdSheet .cd-n .cd-b>*{font-size:13px;min-height:36px}';
 document.head.appendChild(st);

 /* b38.211 · الأزرار العايمة على الحافة: بتدخل جوّه وتسيب شريط صغير باين (الأخضر للمسودات)، وأول لمسة بتطلّعها من غير ما تنفّذ حاجة،
    واللمسة التانية بتنفّذ، وبترجع لوحدها بعد 4 ثواني. مكانها ثابت ومش بيتغيّر وقت الشغل. */
 var EDGE_SEL = '#bpCdPill:not(.bz),#bpCtPill,#bpShiftBtn,#bpShopVoiceBtn,#bpCarBtn', FREE_SEL = '#bpQk[data-fd="L"],#bpQk[data-fd="R"],#bpCtr[data-fd="L"]:not(.on),#bpCtr[data-fd="R"]:not(.on),#bpCarBtn[data-fd="L"],#bpCarBtn[data-fd="R"],#bpCdPill.bz[data-fd="L"],#bpCdPill.bz[data-fd="R"]';
 var est = document.createElement('style');
 est.textContent = '#bpCdPill,#bpCdPill.parked,#bpCtPill,#bpCtPill.parked{left:0!important;border-radius:0 999px 999px 0!important;transform:translateX(calc(-100% + 14px))!important;transition:transform .18s ease;animation:cdEdge 1.4s infinite alternate!important}' +
  '#bpCdPill.parked,#bpCtPill.parked{width:46px!important}' +
  '#bpCdPill.bpEdgeOut,#bpCtPill.bpEdgeOut{transform:none!important;animation:none!important;opacity:1!important}' +
  '#bpShiftBtn,#bpShopVoiceBtn,#bpCarBtn{transform:translateX(-26px);transition:transform .18s ease;opacity:.8}' +
  '#bpShiftBtn.bpEdgeOut,#bpShopVoiceBtn.bpEdgeOut,#bpCarBtn.bpEdgeOut{transform:none;opacity:1}' +
  '@keyframes cdEdge{to{opacity:.55}}';
 document.head.appendChild(est);
  /* b38.244 · تابلت أفقي: مش على الحافة. باينين بالكامل في الصف العلوي الفاضي، ولمسة واحدة */
 var LAND = '(orientation:landscape) and (min-width:1100px)';
 var lst = document.createElement('style');
 lst.textContent = '@media ' + LAND + '{#bpCdPill,#bpCdPill.parked,#bpCtPill,#bpCtPill.parked,#bpShiftBtn,#bpShopVoiceBtn,#bpCarBtn{left:auto!important;bottom:auto!important;top:calc(2px + env(safe-area-inset-top))!important;height:36px!important;min-height:36px!important;margin:0!important;border-radius:12px!important;transform:none!important;opacity:1!important}' +
  '#bpCdPill#bpCdPill,#bpCtPill#bpCtPill{padding:0 6px!important;font-size:13px!important;line-height:1.15!important;overflow:hidden;animation:none!important}' +
  '#bpCdPill#bpCdPill{width:150px!important;right:8px!important}#bpCtPill#bpCtPill{width:200px!important;right:164px!important}' +
  '#bpShiftBtn,#bpShopVoiceBtn,#bpCarBtn{width:56px!important;font-size:22px!important}#bpCarBtn{right:372px!important}#bpShopVoiceBtn{right:434px!important}#bpShiftBtn{right:496px!important}}';
 document.head.appendChild(lst);
 function edgeBtn(e){ try{ return e.target && e.target.closest ? (e.target.closest(EDGE_SEL) || e.target.closest(FREE_SEL)) : null; }catch(_){ return null; } }
 function edgeArm(b){ clearTimeout(b.__et); b.__et = setTimeout(function(){ b.classList.remove('bpEdgeOut'); }, 4000); }
 document.addEventListener('pointerdown', function(e){
  var b = edgeBtn(e); if(!b || (!b.matches(FREE_SEL) && window.matchMedia && matchMedia(LAND).matches)) return;
  if(!b.classList.contains('bpEdgeOut')){ b.__tk = Date.now(); b.classList.add('bpEdgeOut'); }
  edgeArm(b);
 }, true);
 document.addEventListener('click', function(e){
  var b = edgeBtn(e); if(!b || !b.__tk) return;
  if(Date.now() - b.__tk < 900){ b.__tk = 0; e.stopPropagation(); e.preventDefault(); }
 }, true);

 /* b38.224 · بعد أي مكالمة: ندوّر على المسودة كل 4 ثواني لمدة 3 دقايق، وأول ما call_drafts تتغير نجيبها فوراً (Realtime) */
 var HOT = 0, chan = null;
 function subscribe(){
  if(chan) return;
  try{
   chan = sb.channel('bp-calldraft')
    .on('postgres_changes', {event:'INSERT', schema:'public', table:'incoming_calls'}, function(){ HOT = Date.now() + 180000; })
    .subscribe();
   sb.channel('bp-calldraft-rows').on('postgres_changes', {event:'*', schema:'public', table:'call_drafts'}, function(){ setTimeout(load, 300); }).subscribe();
  }catch(e){ console.warn('[calldraft]', e); }
 }
 /* مسودة اتفتحت في المراجعة واتحفظ الطلب: نقفلها بالأوردر (علشان سجل المراجعة يقارن) */
 if(typeof bpAddSaveLayer === 'function') bpAddSaveLayer(96, async function(next){
  var id = LOADED, phone = '', wasEdit = editingOrderId;
  try{ phone = key(($('phone') || {}).value); }catch(e){}
  var vS = null; try{ vS = window.bpVoiceLogSnap && bpVoiceLogSnap(); }catch(e){} var res = await next();
  try{
   var r = every().filter(function(x){ return String(x.id) === id; })[0], bn = r && !key(r.phone) && /^banco/.test(String(r.caller_label || '')); /* b38.461: زبون الكاونتر من غير رقم: المسودة تتقفل بالأوردر بتاعها */
   var oid = window.__lastSavedOrderId;
   if(r && !wasEdit && oid && cart.size === 0 && (bn || phone && phone === key(r.phone))){
    LOADED = '';
    dbSet(r.id, {status:'confirmed', order_id:oid}); try{ if(r.draft && r.draft.vl && vS) bpVoiceLogSet(r.draft.vl, {final: vS, order_id: oid}); }catch(e){} /* b38.554: السجل بيقارن اللي اتفهم باللي اتحفظ */
   }
  }catch(e){ console.warn('[calldraft]', e); }
  return res;
 });

 function tick(){
  try{
   if(mgr() && !document.hidden) loadNames();
   if(!mgr()){ paint(); return; }
   subscribe();
   if(Date.now() - lastLoad > (Date.now() < HOT ? 2500 : 15000)) load(); else paint();
  }catch(e){ console.warn('[calldraft]', e); }
 }
 document.addEventListener('visibilitychange', function(){ if(!document.hidden){ lastLoad = 0; tick(); } });
 setInterval(tick, 3000);
})();
