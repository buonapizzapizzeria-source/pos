/* b38.240 · صلاحيات كل حساب (sql/perms_01.sql). القفل الحقيقي في القاعدة؛ هنا إخفاء/إظهار الشاشات ومحرر المالك. */
(function(){
 if(window.__bpPerms) return; window.__bpPerms = 1;
 var H = document.documentElement, email = '', timer = null, last = '';
 var st = document.createElement('style');
 st.textContent = 'html.bp-nototals #uxKpis,html.bp-nototals #cassaCards,html.bp-nototals #cassaTopProducts,html.bp-nototals #cassaBreakdown,html.bp-nototals .ux-more,html.bp-nototals #rpBody,html.bp-nototals .bp-rep-only,html.bp-nototals [data-tabr="build"],html.bp-nototals #analyticsTab,html.bp-nototals [data-tab="analytics"],html.bp-nototals #bpRepCard [data-r="build"]{display:none!important}';
 document.head.appendChild(st);
 function key(){ return 'bp_perms_' + email; }
 window.bpCan = function(item, act, dflt){
  var P = window.BP_PERMS; if(!P || P.owner) return dflt;
  var v = P.perms && P.perms[item] && P.perms[item][act];
  return v === undefined || v === null ? dflt : !!v;
 };
 window.bpPermTabs = function(role, tabs){
  var t = tabs.slice(), P = window.BP_PERMS;
  if(!P || P.owner || role === 'viewer') return t;
  function set(name, item, act){
   var v = window.bpCan(item, act, null), i = t.indexOf(name);
   if(v === false && i >= 0) t.splice(i, 1);
   if(v === true && i < 0) t.push(name);
  }
  if(!P.totals){ var an = t.indexOf('analytics'); if(an >= 0) t.splice(an, 1); }
  set('cassa', 'cash', 'view'); set('menu', 'menu', 'edit'); set('purchases', 'purchases', 'view'); set('settings', 'settings', 'edit');
  if(window.bpCan('orders', 'view', true) === false) t = t.filter(function(x){ return ['new','orders','kitchen','pizzaiolo','all','credit','drivers','calls'].indexOf(x) < 0; });
  return t.length ? t : ['turni'];
 };
 function use(P){
  window.BP_PERMS = P;
  H.classList.toggle('bp-nototals', !!P && !P.totals);
  var sig = JSON.stringify(P); try{ if(window.bpPermsApplied) window.bpPermsApplied(); }catch(e){ console.warn('[perms]', e); }
  if(sig === last) return; last = sig;
  try{ if(typeof bpApplyRole === 'function' && window.BP_ROLE) bpApplyRole(window.BP_ROLE); }catch(e){ console.warn('[perms]', e); }
 }
 function fetchPerms(){
  if(!email || typeof sb === 'undefined' || !sb) return;
  var who = email;
  Promise.resolve(sb.rpc('bp_my_perms')).then(function(r){
   if(who !== email || !r) return;
   if(r.error){ if(r.error.code === 'PGRST202') use(null); return; } /* قاعدة من غير الملف: السلوك القديم */
   if(!r.data || typeof r.data.totals !== 'boolean') return;
   try{ localStorage.setItem(key(), JSON.stringify(r.data)); }catch(e){}
   use(r.data);
  }, function(){});
 }
 window.bpPermsLoad = function(em){
  email = em || ''; last = '';
  var c = null; try{ c = JSON.parse(localStorage.getItem(key()) || 'null'); }catch(e){}
  window.BP_PERMS = c; H.classList.toggle('bp-nototals', !c || !c.totals); /* لحد ما القاعدة ترد: الإجماليات مخفية */
  try{ if(window.bpPermsApplied) window.bpPermsApplied(); }catch(e){}
  setTimeout(fetchPerms, 0); clearInterval(timer); timer = setInterval(fetchPerms, 60000);
 };
 if(window.BP_EMAIL) window.bpPermsLoad(window.BP_EMAIL);

 /* ---- محرر المالك (جوه الخزنة) ---- */
 var ACT = {view:'يشوف', edit:'يعدّل', add:'يضيف', cancel:'يلغي', 'delete':'يمسح'};
 var ROWS = [['orders','🧾 الأوردرات',['view','add','edit','cancel','delete']], ['past','📅 أوردرات الأيام اللي فاتت',['view']], ['totals','💰 الإجماليات',['view']], ['cash','💶 الكاسة واليومية',['view','edit']],
  ['staff','👷 العمال',['view','edit']], ['menu','🍕 المنيو والأسعار',['edit']], ['purchases','🛒 المشتريات',['view','edit']], ['vouchers','🎟️ القسائم',['view','edit']],
  ['complaints','⚠️ الشكاوى',['view','edit']], ['access','🕐 الإجازات',['view','edit']], ['customers','📇 الزبائن',['view','edit']], ['settings','⚙️ الإعدادات',['edit']], ['drafts','🎙️ مسودات المكالمات',['view']]];
 function all(fn){ var o = {}; ROWS.forEach(function(r){ r[2].forEach(function(a){ var v = fn(r[0], a); if(v === null) return; (o[r[0]] = o[r[0]] || {})[a] = v; }); }); return o; }
 var TPL = [
  ['↩️ الافتراضي', function(){ return null; }],
  ['⭐ مدير كامل', function(){ return true; }],
  ['🌙 مدير وردية', function(i, a){
    if(i === 'totals' || i === 'staff' || i === 'menu' || i === 'settings') return false;
    if((i === 'orders' && a === 'delete') || (a === 'edit' && (i === 'purchases' || i === 'access'))) return false;
    return true; }],
  ['📊 محاسب (قراءة بس)', function(i, a){ return a === 'view'; }]
 ];
 function el(tag, css, text){ var x = document.createElement(tag); if(css) x.style.cssText = css; if(text != null) x.textContent = text; return x; }
 function button(text, css, fn){ var b = el('button', 'margin:0;border-radius:10px;border:1.5px solid #ddd6cb;font-weight:900;' + css, text); b.type = 'button'; b.className = 'secondary'; b.onclick = fn; return b; }
 function why(e){ return /LOCKED/.test(e && e.message || '') ? 'الخزنة اتقفلت، افتحها تاني' : (e && e.message) || 'مفيش اتصال'; }
 window.bpPermsBox = function(w, account, role){
  var open = button('🧩 الصلاحيات', 'margin-top:8px;width:100%;padding:8px 12px', function(){
   open.disabled = true;
   Promise.resolve(sb.rpc('bp_vault_perms_get', {p_email: account})).then(function(r){
    open.disabled = false;
    if(r.error){ alert(why(r.error)); return; }
    editor(r.data || {});
   }, function(){ open.disabled = false; alert(bpTrS('مفيش اتصال')); });
  });
  function editor(P){
   var f = el('div', 'margin-top:8px;border-top:1px dashed #ddd6cb;padding-top:8px;display:flex;flex-direction:column;gap:8px'), sel = [];
   f.dir = 'rtl';
   if(role === 'kitchen' || role === 'driver') f.appendChild(el('div', 'font-size:12.5px;font-weight:800;color:#b54708', 'المطبخ والسواق محكومين بدورهم كمان: عشان تديهم أكتر غيّر الدور.'));
   var tp = el('div', 'display:grid;grid-template-columns:1fr 1fr;gap:6px');
   TPL.forEach(function(t){ tp.appendChild(button(t[0], 'padding:9px 6px;font-size:13px', function(){
     var v = all(t[1]); sel.forEach(function(s){ var x = v[s._i] && v[s._i][s._a]; s.value = x === undefined || (s._i === 'totals' && !x) ? '' : String(x); paint(s); }); })); });
   f.appendChild(tp);
   function paint(s){ s.style.background = s.value === 'true' ? '#ecfdf3' : s.value === 'false' ? '#fef3f2' : '#fff'; }
   ROWS.forEach(function(r){
    var c = el('div', 'border:1px solid #eee7dd;border-radius:12px;padding:8px');
    c.appendChild(el('div', 'font-weight:900;font-size:14px;margin-bottom:6px;color:#111827', r[1]));
    var g = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:6px');
    r[2].forEach(function(a){
     var lab = el('label', 'display:flex;flex-direction:column;gap:2px;font-size:12px;font-weight:800;color:#667085;min-width:0;margin:0', ACT[a]);
     var s = el('select', 'width:100%;height:40px;margin:0;border-radius:10px;border:1.5px solid #ddd6cb;font-weight:800;font-size:13px;color:#111827;padding:0 6px');
     var opts = r[0] === 'totals' ? [['','لأ (افتراضي)'],['true','أيوه']] : [['','حسب دوره'],['true','أيوه'],['false','لأ']];
     opts.forEach(function(o){ var x = el('option', '', o[1]); x.value = o[0]; s.appendChild(x); });
     var cur = P[r[0]] && P[r[0]][a]; s.value = cur === undefined || cur === null || (r[0] === 'totals' && !cur) ? '' : String(cur);
     s._i = r[0]; s._a = a; s.onchange = function(){ paint(s); }; paint(s); sel.push(s); lab.appendChild(s); g.appendChild(lab);
    });
    c.appendChild(g); f.appendChild(c);
   });
   function extra(title, key, field, opts){
    var lab = el('label', 'display:flex;flex-direction:column;gap:4px;font-weight:900;font-size:14px;margin:0;color:#111827', title);
    var s = el('select', 'width:100%;height:44px;margin:0;border-radius:10px;border:1.5px solid #ddd6cb;font-weight:800;color:#111827');
    opts.forEach(function(o){ var x = el('option', '', o[1]); x.value = o[0]; s.appendChild(x); });
    var cur = P[key] && P[key][field]; s.value = cur === undefined || cur === null ? '' : String(cur);
    s._i = key; s._a = field; extras.push(s); lab.appendChild(s); f.appendChild(lab);
   }
   var extras = [];
   extra('🕘 سجل الزبون (لما الأيام اللي فاتت مقفولة)', 'hist', 'n', [['','آخر 3 أوردرات'],['1','آخر أوردر'],['5','آخر 5'],['10','آخر 10'],['0','من غير سجل']]);
   extra('💶 عد الدرج', 'blind', 'on', [['','ظاهر: يشوف المتوقع'],['true','أعمى: يكتب اللي معدود بس']]);
   extra('🏷️ أقصى خصم بإيده لنفس الزبون (في 12 ساعة)', 'disc', 'max', [['','من غير حد'],['0','ممنوع يخصم'],['1','1 €'],['2','2 €'],['3','3 €'],['5','5 €'],['8','8 €'],['10','10 €'],['15','15 €'],['20','20 €'],['30','30 €']]); /* b38.483: القفل في القاعدة (disclimit_01) */
   var out = el('div', 'font-weight:900;font-size:13px;text-align:center;min-height:18px');
   var save = button('حفظ الصلاحيات', 'padding:12px;font-size:15px', function(){
    var v = {}; sel.forEach(function(s){ if(s.value === '') return; (v[s._i] = v[s._i] || {})[s._a] = s.value === 'true'; });
    extras.forEach(function(s){ if(s.value === '') return; (v[s._i] = v[s._i] || {})[s._a] = s._a === 'on' ? true : Number(s.value); });
    if(!confirm(bpTrS('تحفظ صلاحيات ') + account + '?')) return;
    save.disabled = true; out.textContent = '…';
    Promise.resolve(sb.rpc('bp_vault_perms_set', {p_email: account, p_perms: v})).then(function(r){
     save.disabled = false;
     if(r.error){ out.textContent = '❌ ' + why(r.error); return; }
     out.textContent = r.data && r.data.ok ? '✅ اتحفظت (بتوصل جهازه خلال دقيقة)' : '❌ ما اتحفظتش';
    }, function(){ save.disabled = false; out.textContent = '❌ مفيش اتصال'; });
   });
   save.className = 'green'; f.appendChild(save); f.appendChild(out);
   w.replaceChild(f, open);
  }
  w.appendChild(open);
  devBox(w, account);
 };
 /* b38.242 · عدد أجهزة الحساب (sql/devlimit_01.sql): آخر دخول هو اللي يفضل */
 function devBox(w, account){
  var lab = el('label', 'display:flex;align-items:center;gap:8px;margin:8px 0 0;font-weight:900;font-size:13.5px;color:#111827', '📱 الأجهزة');
  var s = el('select', 'flex:1;height:42px;margin:0;border-radius:10px;border:1.5px solid #ddd6cb;font-weight:800;color:#111827');
  [[0,'من غير حد'],[1,'جهاز واحد'],[2,'جهازين'],[3,'3 أجهزة'],[4,'4 أجهزة'],[5,'5 أجهزة']].forEach(function(o){ var x = el('option', '', o[1]); x.value = o[0]; s.appendChild(x); });
  s.disabled = true; lab.appendChild(s); w.appendChild(lab);
  var cur = '0';
  Promise.resolve(sb.rpc('bp_vault_devlimit_get', {p_email: account})).then(function(r){
   if(r.error){ if(r.error.code === 'PGRST202') lab.remove(); return; }
   cur = String(r.data || 0); s.value = cur; s.disabled = false;
  }, function(){});
  s.onchange = function(){
   var n = Number(s.value);
   if(n && !confirm(account + bpTrS(': الحد ' + n + '. أي جهاز زيادة (الأقدم) هيخرج دلوقتي. تمام؟'))){ s.value = cur; return; }
   s.disabled = true;
   Promise.resolve(sb.rpc('bp_vault_devlimit_set', {p_email: account, p_n: n})).then(function(r){
    s.disabled = false;
    if(r.error || !r.data || !r.data.ok){ s.value = cur; alert(r.error ? why(r.error) : bpTrS('ما اتحفظش')); return; }
    cur = s.value;
    if(r.data.out) alert(bpTrS('خرج ' + r.data.out + ' (خلال دقيقة)'));
   }, function(){ s.disabled = false; s.value = cur; alert(bpTrS('مفيش اتصال')); });
  };
 }
})();
