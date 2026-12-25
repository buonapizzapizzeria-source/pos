/* b38.235 · Cassaforte del titolare: registro attività e storico dispositivi. Si apre tenendo premuta 5 s la «Versione».
   Il controllo vero è nel database (sql/vault_01.sql): qui c'è solo la vista. */
(function(){
 if(window.__bpVault) return; window.__bpVault = 1;
 var root = null, tab = 'log', flt = {who:'', tbl:'', days:'0'}, logRows = [], more = false, accounts = [], timer = null, seq = 0;
 var TBL = {orders:['🧾','أوردر'], menu:['🍕','المنيو'], cash_days:['💶','اليومية'], staff_ledger:['👷','حساب العمال'], staff_workers:['👷','العمال'],
  staff_profiles:['👥','الأدوار'], staff_access:['🕐','إجازات ومواعيد'], customers:['📇','الزبائن'], shop_settings:['🏪','بيانات المحل'],
  purchases:['🛒','المشتريات'], vouchers:['🎟️','القسائم'], voucher_settings:['🎟️','إعدادات القسائم'], bp36_data:['⚙️','الإعدادات'], extras_config:['➕','الإضافات'], accounts:['🔑','الحساب']};
 var OP = {INSERT:['أضاف','#067647','#ecfdf3'], UPDATE:['عدّل','#175cd3','#eff8ff'], DELETE:['مسح','#b42318','#fef3f2'], PASS:['غيّر كلمة السر','#b54708','#fffaeb'], VIEW:['عرض كلمة السر','#6941c6','#f4f3ff'], HIST:['فتح سجل زبون','#344054','#f2f4f7'], DEVLIM:['غيّر عدد الأجهزة','#6941c6','#f4f3ff'], DEVOUT:['خرج جهاز (حد الأجهزة)','#b54708','#fffaeb'], PERMS:['غيّر الصلاحيات','#6941c6','#f4f3ff'], SIGNOUT:['خرّج من كل الأجهزة','#b42318','#fef3f2']};
 var F = {status:'الحالة', total_amount:'الإجمالي', total:'الإجمالي', price_normal:'السعر', price_maxi:'سعر Maxi', name:'الاسم', active:'ظاهر', role:'الدور', email:'الحساب',
  customer_name:'الزبون', customer_phone:'التليفون', phone:'التليفون', address:'العنوان', delivery_address:'العنوان', delivery_fee:'التوصيل', payment_method:'الدفع', paid_at:'وقت الدفع',
  order_type:'نوع الأوردر', order_number:'رقم الأوردر', requested_time:'الوقت المطلوب', general_notes:'ملاحظات', notes:'ملاحظات', note:'ملاحظة', scheduled_at:'الموعد',
  earned:'اليومية', withdrawn:'المسحوب', paid:'المدفوع', worker:'العامل', day:'اليوم', rate:'سعر الساعة', qty:'الكمية', unit_cost:'سعر الوحدة', supplier:'المورد', item_name:'الصنف',
  description:'المكونات', category:'القسم', route_driver:'السواق', table_no:'الطاولة', off_from:'إجازة من', off_to:'إجازة لحد', off_msg:'رسالة الإجازة', from_time:'من الساعة', to_time:'لحد الساعة', days:'أيام العمل', code:'الكود', value:'القيمة'};
 var HIDE = {id:1, created_at:1, created_by:1, created_by_email:1, staff_email:1, phone_key:1, key:1};
 var CSS = '#bpVault{position:fixed;inset:0;z-index:2147483000;background:#f4f1ec;color:#1d2129;display:flex;flex-direction:column;direction:rtl;font-family:inherit;text-align:right}'
 + '#bpVault *{box-sizing:border-box;min-width:0}'
 + '#bpVault .vh{background:linear-gradient(135deg,#1f2937,#111827);color:#fff;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 10px;display:flex;align-items:center;gap:10px}'
 + '#bpVault .vh h2{margin:0;font-size:18px;font-weight:900;font-style:normal;flex:1;color:#fff;line-height:1.3}'
 + '#bpVault .vh button{height:40px;min-width:40px;padding:0 14px;border-radius:12px;border:0;background:rgba(255,255,255,.14)!important;color:#fff!important;font-weight:800;font-size:14px;margin:0;box-shadow:none;width:auto}'
 + '#bpVault .vt{display:flex;gap:6px;padding:8px 12px;background:#fff;border-bottom:1px solid #e7e2da}'
 + '#bpVault .vt button{flex:1;height:42px;border-radius:12px;border:0;background:#f2f4f7!important;color:#475467!important;font-weight:900;font-size:15px;margin:0;box-shadow:none}'
 + '#bpVault .vt button.on{background:#111827!important;color:#fff!important}'
 + '#bpVault .vb{flex:1;overflow:auto;overscroll-behavior:contain;padding:12px 12px calc(24px + env(safe-area-inset-bottom,0px))}'
 + '#bpVault .vw{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:10px}'
 + '#bpVault .vf{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}'
 + '#bpVault select,#bpVault input{width:100%;height:44px;border:1.5px solid #ddd6cb;border-radius:12px;background:#fff;color:#1d2129;padding:0 12px;font-size:15px;font-weight:700;margin:0}'
 + '#bpVault .vc{background:#fff;border:1px solid #e7e2da;border-radius:16px;padding:12px 14px;box-shadow:0 1px 3px rgba(16,24,40,.06)}'
 + '#bpVault .vr{display:flex;align-items:center;gap:8px;flex-wrap:wrap}'
 + '#bpVault .vi{font-size:20px;line-height:1}'
 + '#bpVault .vtt{font-weight:900;font-size:15px;flex:1 1 190px;overflow-wrap:anywhere}'
 + '#bpVault .vp{border-radius:999px;padding:2px 10px;font-size:12px;font-weight:900;white-space:nowrap}'
 + '#bpVault .vm{font-size:12.5px;color:#667085;font-weight:700;margin-top:4px;overflow-wrap:anywhere}'
 + '#bpVault .vd{margin-top:8px;border-top:1px dashed #e7e2da;padding-top:8px;display:flex;flex-direction:column;gap:4px;font-size:13.5px}'
 + '#bpVault .vd div{overflow-wrap:anywhere}#bpVault .vd b{color:#475467;font-weight:800}'
 + '#bpVault .old{color:#b42318;text-decoration:line-through;opacity:.8}#bpVault .new{color:#067647;font-weight:900}'
 + '#bpVault bdi{unicode-bidi:isolate}'
 + '#bpVault .day{font-size:13px;font-weight:900;color:#667085;padding:6px 4px 0}'
 + '#bpVault .btn{height:46px;border-radius:12px;border:0;background:#111827!important;color:#fff!important;font-weight:900;font-size:15px;width:100%;margin:0}'
 + '#bpVault .btn.sec{background:#fff!important;color:#111827!important;border:1.5px solid #ddd6cb}'
 + '#bpVault .lock{max-width:380px;margin:auto;display:flex;flex-direction:column;gap:12px;text-align:center;padding:8px 0}'
 + '#bpVault .lock .big{font-size:56px;line-height:1.1}#bpVault .lock h3{margin:0;font-size:20px;font-weight:900}#bpVault .lock input{text-align:center;direction:ltr}'
 + '#bpRolesSet button{min-height:44px;border-radius:12px;border:0;background:#f2f4f7!important;color:#101828!important;font-weight:900;margin:0}#bpRolesSet button.green{background:#067647!important;color:#fff!important}'
 + '#bpVault .err{color:#b42318;font-weight:800;font-size:14px;min-height:20px}'
 + '#bpVault .empty{text-align:center;color:#98a2b3;font-weight:800;padding:40px 10px}'
 + '#bpVault .dot{width:10px;height:10px;border-radius:50%;background:#d0d5dd;flex:0 0 auto}#bpVault .dot.on{background:#12b76a;box-shadow:0 0 0 4px rgba(18,183,106,.18)}'
 + '#bpVault .dev{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid #f0ece5}'
 + '#bpVault .vr .vi+.vtt{flex:1 1 0}'
 + '@media (max-width:520px){#bpVault .vf select:last-child{grid-column:1/-1}}'
 + '@media (max-height:480px) and (max-device-height:599px), (max-height:480px) and (max-device-width:599px){#bpVault .vh{padding-top:6px;padding-bottom:6px}#bpVault .vh button{height:34px}#bpVault .vt{padding:5px 12px}#bpVault .vt button{height:34px}#bpVault .lock .big{display:none}#bpVault select{height:38px}}';

 function h(tag, cls, text){ var x = document.createElement(tag); if(cls) x.className = cls; if(text != null) x.textContent = text; return x; }
 function add(p){ for(var i = 1; i < arguments.length; i++) if(arguments[i]) p.appendChild(arguments[i]); return p; }
 function btn(cls, text, fn){ var b = h('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
 function rpc(name, args){ return Promise.resolve(sb.rpc(name, args || {})); }
 function short(e){ return String(e || '').split('@')[0]; }
 function pad(n){ return ('0' + n).slice(-2); }
 function hm(d){ return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
 function dayName(d){ var t = new Date(); if(d.toDateString() === t.toDateString()) return 'النهارده'; t.setDate(t.getDate() - 1); if(d.toDateString() === t.toDateString()) return 'امبارح'; return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
 function close(){
  if(!root) return; seq++; clearInterval(timer); root.remove(); root = null; logRows = [];
  if(window.bpDevicesClose) window.bpDevicesClose();
  try{ rpc('bp_vault_close').catch(function(){}); }catch(e){}
 }
 function frame(title, tools){
  if(!root){
   if(!document.getElementById('bpVaultCss')){ var st = h('style'); st.id = 'bpVaultCss'; st.textContent = CSS; document.head.appendChild(st); }
   root = h('div'); root.id = 'bpVault'; root.setAttribute('data-noar', '1'); root.setAttribute('translate', 'no'); document.body.appendChild(root);
  }
  root.textContent = '';
  var head = h('div', 'vh'); add(head, h('h2', '', title));
  (tools || []).forEach(function(t){ head.appendChild(t); });
  add(head, btn('', '✖', close)); root.appendChild(head);
  var body = h('div', 'vb'); root.appendChild(body); return body;
 }
 /* ---- password ---- */
 function lockView(st, note){
  clearInterval(timer);
  var body = frame('🔐 خزنة المالك'), box = h('div', 'lock'), first = !st.has_pass, busy = false;
  var p1 = h('input'); p1.type = 'password'; p1.autocomplete = 'off'; p1.placeholder = first ? 'كلمة سر جديدة (8 حروف على الأقل)' : 'كلمة سر الخزنة';
  var p2 = null; if(first){ p2 = h('input'); p2.type = 'password'; p2.autocomplete = 'off'; p2.placeholder = 'اكتبها تاني'; }
  var err = h('div', 'err', note || '');
  function why(r){
   if(r.reason === 'locked') return 'اتقفلت بعد محاولات غلط. جرّب بعد ' + Math.ceil(r.locked / 60) + ' دقيقة';
   if(r.reason === 'wrong') return 'كلمة السر غلط · باقي ' + r.left + ' محاولات';
   if(r.reason === 'short') return 'لازم 8 حروف على الأقل';
   return 'ما اتفتحتش';
  }
  function go(){
   if(busy) return; var v = p1.value; err.textContent = '';
   if(first){ if(v.length < 8){ err.textContent = 'لازم 8 حروف على الأقل'; return; } if(v !== p2.value){ err.textContent = 'الكلمتين مش زي بعض'; return; } }
   busy = true; ok.textContent = '…';
   var q = first ? rpc('bp_vault_set_password', {p_new: v}).then(function(r){ return r.error || !r.data.ok ? r : rpc('bp_vault_open', {p_pass: v}); }) : rpc('bp_vault_open', {p_pass: v});
   q.then(function(r){
    busy = false; ok.textContent = label;
    if(r.error){ err.textContent = 'حصل خطأ: ' + (r.error.message || 'مفيش اتصال بالقاعدة'); return; }
    if(!r.data.ok && r.data.reason === 'mfa' && window.bpSecMfa){ window.bpSecMfa(box, function(){ rpc('bp_vault_open', {p_pass: v}).then(function(r2){ if(!r2.error && r2.data.ok) home(); else lockView({has_pass: true}, r2.data ? why(r2.data) : 'مفيش اتصال'); }, function(){ lockView({has_pass: true}, 'مفيش اتصال'); }); }); return; }
    if(!r.data.ok){ err.textContent = why(r.data); p1.value = ''; return; }
    home();
   }, function(){ busy = false; ok.textContent = label; err.textContent = 'مفيش اتصال'; });
  }
  var label = first ? 'احفظ وافتح' : 'افتح', ok = btn('btn', label, go);
  [p1, p2].forEach(function(x){ if(x) x.onkeydown = function(e){ if(e.key === 'Enter') go(); }; });
  if(st.locked) err.textContent = why({reason:'locked', locked: st.locked});
  add(box, h('div', 'big', '🔐'), h('h3', '', first ? 'اعمل كلمة سر للخزنة' : 'الخزنة مقفولة'),
   h('div', 'vm', first ? 'بتتحفظ مشفّرة في القاعدة. احفظها في مكان أمان وما تبعتهاش لحد.' : 'بتتقفل لوحدها بعد 5 دقايق من غير استخدام.'), p1, p2, err, ok);
  body.appendChild(box); setTimeout(function(){ try{ p1.focus(); }catch(e){} }, 50);
 }
 function fail(r){
  if(r && r.error && /LOCKED/.test(r.error.message || '')){ lockView({has_pass: true}, 'الخزنة اتقفلت لوحدها، افتحها تاني'); return true; }
  return !!(r && r.error);
 }
 /* ---- schermata principale ---- */
 function shell(){
  var body = frame('🔐 خزنة المالك', [btn('', '🔒 قفل', close)]);
  var tabs = h('div', 'vt');
  add(tabs, btn(tab === 'log' ? 'on' : '', '📜 السجل', function(){ tab = 'log'; home(); }), btn(tab === 'acc' ? 'on' : '', '👥 الحسابات', function(){ tab = 'acc'; home(); }), btn(tab === 'dev' ? 'on' : '', '📶 الأجهزة', function(){ tab = 'dev'; home(); }), btn(tab === 'sec' ? 'on' : '', '🛡️ الأمان', function(){ tab = 'sec'; home(); }));
  root.insertBefore(tabs, body);
  var w = h('div', 'vw'); body.appendChild(w); return w;
 }
 function home(){
  var my = ++seq;
  if(tab === 'sec'){ var sw = shell(), sbx = h('div', 'vw'); sw.appendChild(sbx); if(window.bpSecMount) window.bpSecMount(sbx); return; }
  if(tab === 'dev') return devices(my);
  if(tab === 'acc') return roles(my);
  loadLog(my, false);
 }
 function roles(my){
  shell().appendChild(h('div', 'empty', '…'));
  rpc('bp_vault_accounts').then(function(r){
   if(my !== seq || !root) return;
   if(fail(r) || !window.bpRolesMount){ if(root.querySelector('.vt')) shell().appendChild(h('div', 'empty', '⚠️ الحسابات ما اتقرتش')); return; }
   accounts = []; var w = shell(), box = h('div'); w.appendChild(box); window.bpRolesMount(box);
  }, function(){ if(my === seq && root) shell().appendChild(h('div', 'empty', '⚠️ مفيش اتصال')); });
 }
 function select(opts, val, fn){
  var s = h('select'); opts.forEach(function(o){ var x = h('option', '', o[1]); x.value = o[0]; s.appendChild(x); }); s.value = val; s.onchange = function(){ fn(s.value); }; return s;
 }
 function loadLog(my, next){
  if(!next){ var w0 = shell(); w0.appendChild(h('div', 'empty', '…')); }
  var since = null; if(flt.days !== 'all'){ var d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - Number(flt.days)); since = d.toISOString(); }
  var args = {p_email: flt.who || null, p_tbl: flt.tbl || null, p_since: since, p_before: next && logRows.length ? logRows[logRows.length - 1].id : null};
  Promise.all([rpc('bp_vault_log', args), accounts.length ? Promise.resolve({data: accounts}) : rpc('bp_vault_accounts')]).then(function(a){
   if(my !== seq || !root) return;
   if(fail(a[0]) || fail(a[1])){ if(root.querySelector('.vt')) shell().appendChild(h('div', 'empty', '⚠️ السجل ما اتقراش')); return; }
   accounts = a[1].data || []; logRows = next ? logRows.concat(a[0].data || []) : (a[0].data || []); more = (a[0].data || []).length === 60;
   drawLog(next);
  }, function(){ if(my === seq && root) shell().appendChild(h('div', 'empty', '⚠️ مفيش اتصال')); });
 }
 function val(k, v){
  if(v === null || v === undefined || v === '') return '—';
  if(v === true) return 'أيوه'; if(v === false) return 'لأ';
  if(/_at$/.test(k) && typeof v === 'string'){ var d = new Date(v); if(!isNaN(d)) return pad(d.getDate()) + '/' + pad(d.getMonth()+1) + ' ' + hm(d); }
  var s = typeof v === 'object' ? JSON.stringify(v) : String(v); return s.length > 90 ? s.slice(0, 90) + '…' : s;
 }
 function diff(r){
  var src = r.op === 'DELETE' ? r.before : r.after, keys = Object.keys(src || {}).filter(function(k){ return !HIDE[k] && !/(^|\.)_u$/.test(k); }); /* _u = ختم مزامنة */
  if(!keys.length) return null;
  var box = h('div', 'vd'), max = r.op === 'UPDATE' ? 8 : 5;
  keys.slice(0, max).forEach(function(k){
   var line = h('div'), base = k.split('.')[0], name = F[k] || (k.indexOf('.') > 0 ? (F[base] ? F[base] + ' › ' : '') + k.slice(base.length + 1) : k);
   add(line, h('b', '', name + ': '));
   if(r.op === 'UPDATE'){ var o = h('bdi', 'old', val(k, (r.before || {})[k])); add(line, o, document.createTextNode(' ← '), h('bdi', 'new', val(k, src[k]))); }
   else add(line, h('bdi', '', val(k, src[k])));
   box.appendChild(line);
  });
  if(keys.length > max) box.appendChild(h('div', 'vm', '+ ' + (keys.length - max) + ' كمان'));
  return box;
 }
 var KEYS = {menu_order: 'ترتيب المنيو', cfg: 'العامة', auto_settings: 'التلقائي', shop_cfg: 'المحل', quick_extras: 'الإضافات السريعة', giri_cfg: 'الجولات'};
 function drawLog(keep){
  var sc = keep && root.querySelector('.vb') ? root.querySelector('.vb').scrollTop : 0, w = shell(), f = h('div', 'vf');
  add(f, select([['', '👤 كل الحسابات']].concat(accounts.map(function(a){ return [a.email, short(a.email)]; })), flt.who, function(v){ flt.who = v; home(); }),
   select([['', '🗂️ كل الأنواع']].concat(Object.keys(TBL).map(function(k){ return [k, TBL[k][0] + ' ' + TBL[k][1]]; })), flt.tbl, function(v){ flt.tbl = v; home(); }),
   select([['0','📅 النهارده'], ['1','من امبارح'], ['7','آخر 7 أيام'], ['all','كل السجل']], flt.days, function(v){ flt.days = v; home(); }));
  w.appendChild(f);
  var rows = logRows.filter(function(r){ return r.op !== 'UPDATE' || diff(r); });
  if(!rows.length) w.appendChild(h('div', 'empty', 'مفيش نشاط في الفترة دي'));
  var lastDay = '';
  rows.forEach(function(r){
   var d = new Date(r.at), dn = dayName(d); if(dn !== lastDay){ lastDay = dn; w.appendChild(h('div', 'day', dn)); }
   var t = TBL[r.tbl] || ['•', r.tbl], op = OP[r.op] || [r.op, '#475467', '#f2f4f7'];
   var c = h('div', 'vc'), top = h('div', 'vr'), title = h('div', 'vtt'), pill = h('span', 'vp', op[0]);
   add(title, document.createTextNode(t[1] + ' '), h('bdi', '', KEYS[r.label] || r.label || ''));
   pill.style.color = op[1]; pill.style.background = op[2];
   add(top, h('span', 'vi', t[0]), title, pill);
   var meta = h('div', 'vm'); add(meta, h('bdi', '', hm(d)), document.createTextNode(' · 👤 '), h('bdi', '', r.email ? short(r.email) : 'أونلاين / النظام'));
   if(r.device) add(meta, document.createTextNode(' · 📱 '), h('bdi', '', r.device));
   add(c, top, meta, diff(r)); w.appendChild(c);
  });
  if(more) w.appendChild(btn('btn sec', 'المزيد', function(){ this.textContent = '…'; loadLog(++seq, true); }));
  if(sc) root.querySelector('.vb').scrollTop = sc;
 }
 function devices(my){
  shell().appendChild(h('div', 'empty', '…'));
  rpc('bp_vault_devices').then(function(r){
   if(my !== seq || !root) return;
   var w;
   if(fail(r)){ if(root.querySelector('.vt')) shell().appendChild(h('div', 'empty', '⚠️ الأجهزة ما اتقرتش')); return; }
   w = shell(); var rows = r.data || [], by = {}, order = [];
   w.appendChild(btn('btn', '🟢 المتصلين دلوقتي · تغيير الأسماء', function(){ if(window.bpDevicesOpen) window.bpDevicesOpen(); }));
   rows.forEach(function(x){ if(!by[x.email]){ by[x.email] = []; order.push(x.email); } by[x.email].push(x); });
   if(!order.length) w.appendChild(h('div', 'empty', 'مفيش أجهزة لسه'));
   order.forEach(function(em){
    var list = by[em], on = list.filter(function(x){ return x.online; }).length, c = h('div', 'vc'), top = h('div', 'vr');
    var title = h('div', 'vtt'); add(title, h('bdi', '', em));
    var pill = h('span', 'vp', on ? '🟢 ' + on + ' متوصل' : 'مش متوصل'); pill.style.background = on ? '#ecfdf3' : '#f2f4f7'; pill.style.color = on ? '#067647' : '#667085';
    add(top, title, pill); c.appendChild(top); c.style.paddingBottom = '4px';
    list.forEach(function(x){
     var row = h('div', 'dev'), info = h('div'); info.style.flex = '1';
     var nm = x.name || [x.os, x.browser].filter(Boolean).join(' · ') || 'جهاز';
     var ic = /tv/i.test(x.dev_type || '') ? '📺' : /tablet/i.test(x.dev_type || '') ? '📲' : /desk|pc|computer/i.test(x.dev_type || '') ? '💻' : '📱';
     var t1 = h('div', 'vtt'); add(t1, h('bdi', '', nm));
     var first = new Date(x.first_seen), last = new Date(x.last_seen);
     add(info, t1, h('div', 'vm', 'أول دخول ' + dayName(first) + ' ' + hm(first) + ' · آخر ظهور ' + dayName(last) + ' ' + hm(last) + (Number(x.logins) > 1 ? ' · ' + x.logins + ' مرات دخول' : '')));
     add(row, h('span', 'vi', ic), info, h('span', 'dot' + (x.online ? ' on' : ''))); c.appendChild(row);
    });
    w.appendChild(c);
   });
  }, function(){ if(my === seq && root) shell().appendChild(h('div', 'empty', '⚠️ مفيش اتصال')); });
 }
 function open(){
  if(root || typeof sb === 'undefined' || !sb) return;
  rpc('bp_vault_status').then(function(r){
   if(r.error || !r.data || !r.data.owner) return; /* non è il titolare: non succede niente */
   accounts = []; tab = 'log'; flt = {who:'', tbl:'', days:'0'};
   lockView(r.data);
  }, function(){});
 }
 window.bpVaultOpen = open;
 (function(){ var st = h('style'); st.textContent = '#bpVerBtn,#bpTl2 [data-tl2="ver"]{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:none}'; document.head.appendChild(st); })();
 /* pressione lunga (5 s) sulla «Versione»; il click che segue non deve aggiornare la pagina */
 var t = null, fired = false;
 function cancel(){ clearTimeout(t); t = null; }
 function onBtn(e){ return e.target && e.target.closest && e.target.closest('#bpVerBtn,#bpTl2 [data-tl2="ver"]'); } /* b38.485: رقم الإصدار في الأدوات الجديدة كمان */
 window.addEventListener('pointerdown', function(e){ fired = false; if(!onBtn(e)) return; cancel(); t = setTimeout(function(){ fired = true; try{ navigator.vibrate && navigator.vibrate(30); }catch(x){} open(); }, 5000); }, true);
 ['pointerup','pointercancel'].forEach(function(n){ window.addEventListener(n, cancel, true); });
 window.addEventListener('click', function(e){ if(fired && onBtn(e)){ fired = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
 window.addEventListener('contextmenu', function(e){ if(onBtn(e)) e.preventDefault(); }, true);
 window.addEventListener('keydown', function(e){ if(root && e.key === 'Escape') close(); });
 /* uscita dall'account: la cassaforte si chiude da sola */
 setInterval(function(){ var app = document.getElementById('app'); if(root && app && app.classList.contains('hidden')) close(); }, 1000);
})();
