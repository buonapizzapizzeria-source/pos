
/* v102: il responsabile decide quali ordini vede ogni account (giorni + fascia oraria). Tabella Supabase: staff_access */
(function(){
 if(window.__bpAcc) return; window.__bpAcc = true;
 var DAYS = [['1','Lun · الاثنين'],['2','Mar · الثلاثاء'],['3','Mer · الأربعاء'],['4','Gio · الخميس'],['5','Ven · الجمعة'],['6','Sab · السبت'],['0','Dom · الأحد']];
 var SQL = "create table if not exists staff_access (email text primary key, days int[] not null default '{0,1,2,3,4,5,6}', from_time text not null default '00:00', to_time text not null default '23:59', updated_at timestamptz default now());\n"
  + "alter table staff_access enable row level security;\n"
  + "drop policy if exists \"sa_read\" on staff_access; drop policy if exists \"sa_write\" on staff_access;\n"
  + "create policy \"sa_read\" on staff_access for select to authenticated using (true);\n"
  + "create policy \"sa_write\" on staff_access for all to authenticated using (exists (select 1 from staff_profiles s where lower(s.email)=lower(auth.jwt()->>'email') and s.role='manager')) with check (exists (select 1 from staff_profiles s where lower(s.email)=lower(auth.jwt()->>'email') and s.role='manager'));";
 function mins(t){ var a = String(t||'').split(':'); return (parseInt(a[0],10)||0)*60 + (parseInt(a[1],10)||0); }
 window.BP_ACC = null;
 var ACC_EMAIL = '';
 /* b38.232: ferie / giorno di riposo — la «giornata» di lavoro finisce alle 05:00 */
 function dayStr(d){ return d.getFullYear() + '-' + ('0' + (d.getMonth()+1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
 function today(){ return dayStr(new Date(Date.now() - 5*3600*1000)); }
 window.bpAccIsOff = function(r){ if(!r || !r.off_from) return false; var t = today(); return t >= r.off_from && t <= (r.off_to || r.off_from); };
 var MSGS = ['Buon riposo! Oggi ci penso io 💪', 'Buone vacanze! Goditele, te le meriti 🌴', 'Riposati bene, grazie per il tuo lavoro ❤️', 'Auguri! Ti aspettiamo presto 🎉'];
 function backDay(to){ var p = String(to).split('-'), d = new Date(+p[0], +p[1]-1, +p[2]+1); return d.toLocaleDateString('it-IT', {weekday:'long', day:'numeric', month:'long'}); }
 function offScreen(){
  var el = document.getElementById('bpOffScr');
  var role = window.BP_ROLE, app = document.getElementById('app');
  var on = !!(role && role !== 'manager' && window.bpAccIsOff(window.BP_ACC) && app && !app.classList.contains('hidden'));
  if(!on){ if(el) el.remove(); return; }
  var r = window.BP_ACC, key = [r.off_from, r.off_to, r.off_msg].join('|');
  if(document.fullscreenElement){ try{ document.exitFullscreen(); }catch(e){} }
  if(el && el.getAttribute('data-k') === key){ if(el !== document.body.lastElementChild) document.body.appendChild(el); return; }
  if(el) el.remove();
  el = document.createElement('div'); el.id = 'bpOffScr'; el.setAttribute('data-k', key); el.setAttribute('translate', 'no'); el.dir = 'ltr';
  el.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:linear-gradient(160deg,#b42318 0%,#7f1d1d 100%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:min(18px,3vh);padding:min(28px,4vh) 24px;text-align:center;overflow:auto;box-sizing:border-box';
  var add = function(tag, text, css){ var x = document.createElement(tag); x.textContent = text; x.style.cssText = css; el.appendChild(x); return x; };
  add('div', '🌴', 'font-size:min(72px,16vh);line-height:1');
  add('div', r.off_msg || MSGS[0], 'font-size:min(28px,7.5vh);font-weight:900;line-height:1.35;max-width:560px;white-space:pre-wrap');
  add('div', 'Ci vediamo ' + backDay(r.off_to || r.off_from), 'font-size:17px;font-weight:700;opacity:.9');
  var b = add('button', '🔄 Cambia account', 'margin-top:min(14px,2vh);padding:11px 28px;border-radius:12px;border:1.5px solid rgba(255,255,255,.6);background:transparent;color:#fff;font-weight:800;font-size:15px;flex:0 0 auto');
  /* b38.233: la schermata resta finché la pagina si ricarica sul login (nessuna vista di lavoro sotto) */
  b.type = 'button'; b.onclick = function(){
   b.disabled = true; var done = false, go = function(){ if(done) return; done = true; location.reload(); };
   setTimeout(go, 3000);
   try{ Promise.resolve(sb.auth.signOut({scope: 'local'})).then(go, go); }catch(e){ go(); }
  };
  document.body.appendChild(el);
 }
 setInterval(function(){ try{ offScreen(); }catch(e){ console.warn('[bp] off', e); } }, 1000);
 window.bpAccFilter = function(list){
  var r = window.BP_ACC; if(window.BP_ROLE === 'manager') return list;
  if(!r) return (window.BP_ROLE === 'driver') ? [] : list; /* driver: senza regola caricata/impostata non vede nulla */
  if(window.bpAccIsOff(r)) return [];
  var f = mins(r.from_time), t = mins(r.to_time), days = (r.days||[]).map(Number);
  if(window.BP_ROLE === 'driver'){ /* driver: conta l'ORA ATTUALE, non l'ora di creazione dell'ordine */
   var n = new Date(), nwd = new Date(n.getTime() - 5*3600*1000).getDay(), nm = n.getHours()*60 + n.getMinutes();
   var nok = f <= t ? (nm >= f && nm <= t) : (nm >= f || nm <= t);
   return (days.indexOf(nwd) >= 0 && nok) ? list : [];
  }
  return list.filter(function(o){
   var d = new Date(o.created_at || o.scheduled_at); if(isNaN(d)) return true;
   var wd = new Date(d.getTime() - 5*3600*1000).getDay(), m = d.getHours()*60 + d.getMinutes();
   var okH = f <= t ? (m >= f && m <= t) : (m >= f || m <= t);
   return days.indexOf(wd) >= 0 && okH;
  });
 };
 function rerender(){ try{ if(typeof renderOrders === 'function') renderOrders(); }catch(e){ console.warn(e); } try{ if(typeof loadOrders === 'function') loadOrders(); }catch(e){ console.warn(e); } }
 function loadMine(email){
  if(ACC_EMAIL !== email){ ACC_EMAIL = email; window.BP_ACC = null; }
  var ck = 'bp_acc_' + email; try{ var c = localStorage.getItem(ck); if(c) window.BP_ACC = JSON.parse(c); }catch(e){}
  offScreen();
  if(typeof sb === 'undefined' || !sb) return;
  Promise.resolve(sb.from('staff_access').select('*').ilike('email', email).limit(1)).then(function(r){
   if(!r || r.error) return;
   if(ACC_EMAIL !== email) return;
   var d = r.data && r.data[0], same = JSON.stringify(window.BP_ACC) === JSON.stringify(d || null); window.BP_ACC = d || null;
   try{ if(d) localStorage.setItem(ck, JSON.stringify(d)); else localStorage.removeItem(ck); }catch(e){}
   if(!same) rerender();
   offScreen();
  });
 }
 setInterval(function(){ try{ if(window.BP_ROLE && window.BP_ROLE !== 'manager'){ if(ACC_EMAIL) loadMine(ACC_EMAIL); if(window.BP_ACC && typeof loadOrders === 'function') loadOrders(); } }catch(e){} }, 60000);
 var _al = window.bpAfterLogin;
 window.bpAfterLogin = function(user){
  if(typeof _al === 'function') _al.apply(this, arguments);
  var email = String((user && user.email) || '').toLowerCase(); if(email) loadMine(email);
 };
 /* v103: se il login e' partito prima di questo script, carico comunque le regole */
 function bootMine(){ try{ if(typeof sb !== 'undefined' && sb && sb.auth){ sb.auth.getSession().then(function(r){ var u = r && r.data && r.data.session && r.data.session.user; if(u && u.email) loadMine(String(u.email).toLowerCase()); }); } }catch(e){} }
 setTimeout(bootMine, 800); setTimeout(bootMine, 4000);
 /* v103: etichetta diagnostica rimossa */
 setInterval(function(){ try{ var c = document.getElementById('bpAccDbg'); if(c) c.remove(); }catch(e){} }, 2000);
 /* --- pannello del responsabile --- */
 function E(x){ return String(x==null?'':x).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
 function openPanel(){
  var o = document.getElementById('bpAccBox'); if(o) o.remove();
  o = document.createElement('div'); o.id = 'bpAccBox';
  o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:12px';
  o.innerHTML = '<div style="background:#f8f9fb;color:#202124;border-radius:20px;max-width:580px;width:100%;max-height:94vh;overflow:auto;font-family:inherit;box-shadow:0 24px 60px rgba(0,0,0,.35);display:flex;flex-direction:column"><div style="background:linear-gradient(135deg,#b42318 0%,#7f1d1d 100%);padding:18px 20px;border-radius:20px 20px 0 0;display:flex;justify-content:space-between;align-items:center"><div style="display:flex;align-items:center;gap:10px"><div style="background:rgba(255,255,255,.18);border-radius:10px;padding:8px;font-size:22px;line-height:1">🛡️</div><div><div style="color:#fff;font-size:17px;font-weight:900;letter-spacing:.3px">صلاحيات الحسابات</div><div style="color:#fca5a5;font-size:12px;font-weight:600;margin-top:2px">Gestione accessi staff</div></div></div><button type="button" id="bpAccX" style="background:rgba(255,255,255,.15);border:1.5px solid rgba(255,255,255,.3);color:#fff;border-radius:10px;padding:7px 11px;font-size:16px;font-weight:900;cursor:pointer">✕</button></div><div id="bpAccBody" style="padding:18px 20px;direction:rtl">...</div></div>';
  document.body.appendChild(o);
  o.querySelector('#bpAccX').onclick = function(){ o.remove(); };
  var rows = [], staff = [];
  function draw(){
   /* ── شريط المعلومة ── */
   var h = '<div style="background:linear-gradient(135deg,#fffbeb,#fef3c7);border:1.5px solid #fcd34d;border-radius:12px;padding:11px 14px;margin-bottom:16px;display:flex;gap:9px;align-items:flex-start"><span style="font-size:18px;line-height:1.2">💡</span><p style="font-size:12.5px;color:#78350f;margin:0;line-height:1.6">يرى كل حساب <b>فقط</b> الطلبات التي أُنشئت في الأيام والساعات المحددة.<br>اليوم بيتغيّر الساعة <b>05:00</b>. الـ <b>manager</b> بيشوف كل حاجة دايمًا.</p></div>';
   /* ── إضافة موظف ── */
   h += '<div style="background:#fff;border:1.5px solid #e5e7eb;border-radius:14px;padding:13px 14px;margin-bottom:16px"><div style="font-size:12px;font-weight:800;color:#6b7280;margin-bottom:8px;text-transform:uppercase;letter-spacing:.5px">➕ إضافة موظف</div><div style="display:flex;gap:8px;align-items:center"><input id="bpAccEm" list="bpAccDl" placeholder="email الموظف" style="flex:1;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:10px;direction:ltr;font-size:14px"><datalist id="bpAccDl">' + staff.map(function(s){ return '<option value="'+E(s)+'">'; }).join('') + '</datalist><button type="button" id="bpAccAdd" style="padding:10px 16px;background:#b42318;color:#fff;border:0;border-radius:10px;font-size:18px;font-weight:900;cursor:pointer;flex-shrink:0">＋</button></div></div>';
   /* ── قائمة الموظفين ── */
   if(rows.length === 0){
    h += '<div style="text-align:center;padding:24px;color:#9ca3af;font-size:14px">👤 لم يُضف أي موظف بعد</div>';
   }
   rows.forEach(function(r, i){
    h += '<div style="background:#fff;border:1.5px solid #e5e7eb;border-radius:14px;padding:14px;margin-bottom:12px;box-shadow:0 2px 6px rgba(0,0,0,.05)" data-i="'+i+'">'
     /* header الموظف */
     + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><div style="display:flex;align-items:center;gap:8px"><div style="background:#fee2e2;border-radius:8px;padding:6px;font-size:16px">👤</div><span style="direction:ltr;font-weight:800;font-size:14px;color:#111827">'+E(r.email)+'</span></div><button type="button" data-del="'+i+'" style="background:#fee2e2;border:1px solid #fca5a5;border-radius:8px;padding:6px 10px;font-size:14px;cursor:pointer;color:#991b1b">🗑️</button></div>'
     /* أيام الأسبوع */
     + '<div style="font-size:11.5px;font-weight:800;color:#6b7280;margin-bottom:8px;text-transform:uppercase;letter-spacing:.5px">📅 أيام العمل</div>'
     + '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:12px">'
     + DAYS.map(function(d){
        var chk = (r.days||[]).map(String).indexOf(d[0]) >= 0;
        var parts = d[1].split(' · ');
        return '<label style="display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;background:'+(chk?'#fee2e2':'#f9fafb')+';border:1.5px solid '+(chk?'#fca5a5':'#e5e7eb')+';border-radius:9px;padding:7px 4px;font-size:11px;font-weight:700;color:'+(chk?'#991b1b':'#374151')+';transition:.15s"><input type="checkbox" data-d="'+i+'" value="'+d[0]+'" '+(chk?'checked':'')+' style="display:none"><span style="font-size:14px">'+(chk?'✅':'⬜')+'</span><span>'+parts[0]+'</span><span style="font-size:10px;color:#9ca3af">'+parts[1]+'</span></label>';
       }).join('')
     + '</div>'
     /* الساعات */
     + '<div style="font-size:11.5px;font-weight:800;color:#6b7280;margin-bottom:8px;text-transform:uppercase;letter-spacing:.5px">🕐 ساعات العمل</div>'
     + '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px"><div style="min-width:0;overflow:hidden;background:#f0fdf4;border:1.5px solid #bbf7d0;border-radius:10px;padding:10px"><div style="font-size:11px;font-weight:800;color:#166534;margin-bottom:5px">▶ من</div><input type="time" data-f="'+i+'" value="'+E(r.from_time)+'" style="width:100%;border:0;background:transparent;font-size:16px;font-weight:800;color:#14532d;padding:0;direction:ltr"></div><div style="min-width:0;overflow:hidden;background:#fff7ed;border:1.5px solid #fed7aa;border-radius:10px;padding:10px"><div style="font-size:11px;font-weight:800;color:#9a3412;margin-bottom:5px">⏹ إلى</div><input type="time" data-t="'+i+'" value="'+E(r.to_time)+'" style="width:100%;border:0;background:transparent;font-size:16px;font-weight:800;color:#7c2d12;padding:0;direction:ltr"></div></div>'
     + '<div style="background:#eff6ff;border:1.5px solid #bfdbfe;border-radius:10px;padding:10px;margin-top:10px">'
     + '<div style="font-size:13px;font-weight:900;color:#1e40af;margin-bottom:7px">🌴 إجازة · Ferie / Riposo' + (window.bpAccIsOff(r) ? ' — <span style="color:#b42318">شغّالة النهارده</span>' : '') + '</div>'
     + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-bottom:8px"><label style="min-width:0;font-size:11px;font-weight:800;color:#1e40af">من<input type="date" data-of="'+i+'" value="'+E(r.off_from)+'" style="display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;font-size:14px;font-weight:700"></label><label style="min-width:0;font-size:11px;font-weight:800;color:#1e40af">لحد<input type="date" data-ot="'+i+'" value="'+E(r.off_to)+'" style="display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;font-size:14px;font-weight:700"></label></div>'
     + '<div style="display:flex;gap:8px;margin-bottom:8px"><button type="button" data-otoday="'+i+'" style="flex:1;padding:8px;font-weight:800">النهارده بس</button><button type="button" data-oclr="'+i+'" style="flex:1;padding:8px;font-weight:800">إلغاء الإجازة</button></div>'
     + '<select data-opick="'+i+'" style="width:100%;min-width:0;max-width:100%;box-sizing:border-box;margin-bottom:6px;font-size:14px"><option value="">رسالة جاهزة…</option>' + MSGS.map(function(m){ return '<option value="'+E(m)+'">'+E(m)+'</option>'; }).join('') + '</select>'
     + '<textarea data-om="'+i+'" rows="2" maxlength="200" dir="auto" placeholder="'+E(MSGS[0])+'" style="width:100%;box-sizing:border-box;font-size:14px">'+E(r.off_msg)+'</textarea>'
     + '</div>'
     + '</div>';
   });
   /* ── زرار الحفظ ── */
   h += '<button type="button" id="bpAccSave" style="width:100%;padding:14px;font-weight:900;font-size:15px;background:linear-gradient(135deg,#16a34a,#15803d);color:#fff;border:0;border-radius:12px;margin-top:4px;cursor:pointer;box-shadow:0 4px 14px rgba(22,163,74,.35);letter-spacing:.3px">💾 حفظ · Salva</button>';
   h += '<div id="bpAccMsg" style="margin-top:10px;font-size:13px;text-align:center;min-height:20px"></div>';
   h += '<details style="margin-top:12px"><summary style="cursor:pointer;font-size:12.5px;font-weight:700;color:#6b7280;padding:8px;background:#f3f4f6;border-radius:8px">◀ SQL (مرة واحدة في Supabase)</summary><textarea readonly style="width:100%;height:120px;direction:ltr;font-size:11px;margin-top:6px;border:1px solid #e5e7eb;border-radius:8px;padding:8px;background:#1e1e1e;color:#9cdcfe;resize:none">'+E(SQL)+'</textarea></details>';
   var b = o.querySelector('#bpAccBody'); b.innerHTML = h;
   b.querySelector('#bpAccAdd').onclick = function(){ var v = b.querySelector('#bpAccEm').value.trim().toLowerCase(); if(!v || rows.some(function(r){ return r.email === v; })) return; rows.push({email: v, days: ['0','1','2','3','4','5','6'], from_time: '00:00', to_time: '23:59'}); draw(); };
   b.querySelectorAll('[data-del]').forEach(function(x){ x.onclick = function(){ var i = +x.getAttribute('data-del'); var em = rows[i].email; rows.splice(i,1); draw(); if(typeof sb !== 'undefined' && sb) sb.from('staff_access').delete().eq('email', em); }; });
   b.querySelectorAll('[data-d]').forEach(function(x){
    x.onchange = function(){
     var i = +x.getAttribute('data-d'); var set = rows[i].days.map(String);
     var k = set.indexOf(x.value); if(x.checked && k<0) set.push(x.value); if(!x.checked && k>=0) set.splice(k,1); rows[i].days = set;
     /* تحديث مظهر الـ label */ var lbl = x.closest('label');
     if(lbl){ lbl.style.background = x.checked?'#fee2e2':'#f9fafb'; lbl.style.borderColor = x.checked?'#fca5a5':'#e5e7eb'; lbl.style.color = x.checked?'#991b1b':'#374151'; lbl.querySelector('span').textContent = x.checked?'✅':'⬜'; }
    };
   });
   b.querySelectorAll('[data-f]').forEach(function(x){ x.onchange = function(){ rows[+x.getAttribute('data-f')].from_time = x.value || '00:00'; }; });
   b.querySelectorAll('[data-t]').forEach(function(x){ x.onchange = function(){ rows[+x.getAttribute('data-t')].to_time = x.value || '23:59'; }; });
   b.querySelectorAll('[data-of]').forEach(function(x){ x.onchange = function(){ var r = rows[+x.getAttribute('data-of')]; r.off_from = x.value; if(x.value && (!r.off_to || r.off_to < x.value)) r.off_to = x.value; draw(); }; });
   b.querySelectorAll('[data-ot]').forEach(function(x){ x.onchange = function(){ var r = rows[+x.getAttribute('data-ot')]; r.off_to = x.value; if(x.value && (!r.off_from || r.off_from > x.value)) r.off_from = x.value; draw(); }; });
   b.querySelectorAll('[data-otoday]').forEach(function(x){ x.onclick = function(){ var r = rows[+x.getAttribute('data-otoday')]; r.off_from = r.off_to = today(); draw(); }; });
   b.querySelectorAll('[data-oclr]').forEach(function(x){ x.onclick = function(){ var r = rows[+x.getAttribute('data-oclr')]; r.off_from = r.off_to = ''; draw(); }; });
   b.querySelectorAll('[data-opick]').forEach(function(x){ x.onchange = function(){ if(!x.value) return; rows[+x.getAttribute('data-opick')].off_msg = x.value; draw(); }; });
   b.querySelectorAll('[data-om]').forEach(function(x){ x.oninput = function(){ rows[+x.getAttribute('data-om')].off_msg = x.value; }; });
   b.querySelector('#bpAccSave').onclick = function(){
    var msg = b.querySelector('#bpAccMsg'); msg.textContent = '...';
    if(typeof sb === 'undefined' || !sb){ msg.textContent = '❌ لا يوجد اتصال بـ Supabase'; return; }
    var payload = rows.map(function(r){ return {email: r.email, days: r.days.map(Number), from_time: r.from_time, to_time: r.to_time, off_from: r.off_from || null, off_to: r.off_from ? (r.off_to || r.off_from) : null, off_msg: r.off_msg || null, updated_at: new Date().toISOString()}; });
    if(!payload.length){ msg.textContent = '✅'; return; }
    Promise.resolve(sb.from('staff_access').upsert(payload, {onConflict: 'email'})).then(function(r){ msg.textContent = (r && r.error) ? ('❌ ' + r.error.message) : '✅ تم الحفظ'; });
   };
  }
  draw();
  if(typeof sb !== 'undefined' && sb){
   Promise.resolve(sb.from('staff_access').select('*')).then(function(r){ if(r && !r.error && r.data){ rows = r.data.map(function(d){ return {email: d.email, days: (d.days||[]).map(String), from_time: d.from_time, to_time: d.to_time, off_from: d.off_from || '', off_to: d.off_to || '', off_msg: d.off_msg || ''}; }); } return sb.from('staff_profiles').select('email,role'); })
    .then(function(r){ if(r && !r.error && r.data) staff = r.data.filter(function(x){ return x.role !== 'manager'; }).map(function(x){ return x.email; }); draw(); });
  }
 }
 window.bpAccPanel = openPanel;
 function addBtn(){
  var bar = document.getElementById('userBar'); if(!bar) return;
  if(document.getElementById('bpAccBtn')) return;
  var b = document.createElement('button');
  b.id = 'bpAccBtn'; b.type = 'button'; b.className = 'secondary btn-sm';
  b.innerHTML = '🛡️'; b.title = 'Accessi staff · صلاحيات الحسابات';
  b.onclick = function(){
   if(window.BP_ROLE === 'manager'){ if(window.bpAccessi) bpAccessi.open(); else openPanel(); return; } /* b38.476 */
   /* مش manager — طلب PIN */
   var pin = prompt(bpTrS('🔐 PIN المدير · PIN responsabile:'));
   if(pin === null) return;
   /* جرّب تسجيل دخول بالـ PIN عن طريق staff_profiles */
   if(typeof sb !== 'undefined' && sb){
    Promise.resolve(sb.from('staff_profiles').select('role').ilike('pin', pin).limit(1)).then(function(r){
     var role = r && r.data && r.data[0] && r.data[0].role;
     if(role === 'manager'){ openPanel(); }
     else { alert(bpTrS('❌ PIN غلط')); }
    });
   } else { alert(bpTrS('❌ لا يوجد اتصال')); }
  };
  bar.insertBefore(b, bar.firstChild);
 }
 /* v103: la regola di accesso deve valere ovunque (Cucina, contatori, radar) e dopo ogni aggiornamento pagina:
    renderOrders/renderKitchen lavorano su una copia filtrata di `orders` (solo per account non responsabile) */
 (function(){
  var depth = 0;
  function wrapFiltered(name){
   var orig = window[name]; if(typeof orig !== 'function' || orig.__bpAccW) return;
   var w = function(){
    var full = null, swapped = false;
    try{
     if(depth === 0 && window.BP_ROLE !== 'manager' && Array.isArray(orders)){
      var isDrv = window.BP_ROLE === 'driver';
      if(isDrv || window.BP_ACC){
       full = orders; var l = full;
       if(isDrv) l = l.filter(function(o){ var tb = ''; try{ tb = bpTableNo(o); }catch(e){} return !tb && /consegna|domicilio/i.test(String(o.order_type||'')); });
       orders = window.bpAccFilter(l); swapped = true;
      }
     }
    }catch(e){ console.warn('[bp] acc', e); }
    depth++;
    try{ return orig.apply(this, arguments); }
    finally{ depth--; if(swapped){ try{ orders = full; }catch(e){} } }
   };
   w.__bpAccW = true; window[name] = w;
  }
  /* b21: per renderOrders lo stesso filtro è il 10 di bpAddOrdersFilter (stesso `depth`, condiviso con renderKitchen) */
  if(typeof bpAddOrdersFilter === 'function') bpAddOrdersFilter(10, function(list){
   var out;
   try{
    if(depth === 0 && window.BP_ROLE !== 'manager' && Array.isArray(list)){
     var isDrv = window.BP_ROLE === 'driver';
     if(isDrv || window.BP_ACC){
      var l = list;
      if(isDrv) l = l.filter(function(o){ var tb = ''; try{ tb = bpTableNo(o); }catch(e){} return !tb && /consegna|domicilio/i.test(String(o.order_type||'')); });
      out = window.bpAccFilter(l);
     }
    }
   }catch(e){ console.warn('[bp] acc', e); }
   depth++;
   return { orders: out, leave: function(){ depth--; } };
  });
  else console.error('[bp] bpAddOrdersFilter mancante: filtro accesso non attivo');
  wrapFiltered('renderKitchen');
 })();
 var _ar = window.bpApplyRole;
 window.bpApplyRole = function(role){ if(typeof _ar === 'function') _ar.apply(this, arguments); addBtn(); };
 // ✅ لو الـ role اتحدد قبل تحميل الـ script، بنضيف الزرار بعد تحميل الصفحة
 if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', function(){ try{ addBtn(); }catch(e){} setTimeout(addBtn, 500); }); /* b38.156: الزرار يتركّب عند الجاهزية */
 } else {
  setTimeout(addBtn, 500);
 }
 // وكمان بنراقب لو userBar ظهر متأخر
 (function watchBar(){
  var tries = 0;
  var t = setInterval(function(){
   tries++;
   addBtn();
   if(document.getElementById('bpAccBtn') || tries > 20) clearInterval(t);
  }, 300);
 })();
})();
/* b38.234: scheda «Account e ruoli» in Impostazioni (solo responsabile; in database scrive solo il manager, policy sp_write) */
(function(){
 if(window.__bpRolesCard) return; window.__bpRolesCard = true;
 var ROLES = [['manager','👑 Manager · مدير'], ['cashier','💶 Cassa · كاشير'], ['kitchen','🍕 Cucina · مطبخ'], ['driver','🛵 Fattorino · سواق']];
 var rows = [], fresh = [], msg = '', shown = false;
 function me(){ return String(window.BP_EMAIL || '').toLowerCase(); }
 function el2(tag, css, text){ var x = document.createElement(tag); if(css) x.style.cssText = css; if(text != null) x.textContent = text; return x; }
 function pick(val){
  var s = el2('select', 'width:100%;min-width:0;box-sizing:border-box;font-size:14px;font-weight:800');
  var list = ROLES.slice(); if(val && !list.some(function(r){ return r[0] === val; })) list.push([val, val]);
  list.forEach(function(r){ var o = el2('option', '', r[1]); o.value = r[0]; s.appendChild(o); });
  s.value = val; return s;
 }
 function roleName(v){ var r = ROLES.filter(function(x){ return x[0] === v; })[0]; return r ? r[1] : v; }
 var host = null;
 function card(){
  if(!host || !host.isConnected) return null;
  var c = host.firstChild; if(!c){ c = el2('div'); c.id = 'bpRolesSet'; c.className = 'vc'; c.setAttribute('data-noar', '1'); c.setAttribute('translate', 'no'); host.appendChild(c); }
  return c;
 }
 function done(text){ msg = text; load(); }
 /* le scritture richiedono la riga di ritorno: se la policy blocca, non arriva nessun errore ma zero righe */
 function write(q, okText){
  Promise.resolve(q.select()).then(function(r){
   if(r && r.error) done('❌ ' + r.error.message);
   else if(!r || !r.data || !r.data.length) done('❌ ما اتحفظش: لازم تكون داخل بحساب مدير');
   else done(okText);
  }, function(){ done('❌ مفيش اتصال'); });
 }
 /* b38.238: il titolare cambia la password di un account (funzione vault-admin: cassaforte aperta) */
 var PASS_ERR = {LOCKED:'الخزنة اتقفلت، اقفلها وافتحها تاني', FORBIDDEN:'مش مسموح', LENGTH:'كلمة السر من 8 لـ72 حرف', NOT_FOUND:'الحساب مش موجود', SELF:'حسابك إنت ما يتغيّرش من هنا', VAULT:'كلمة سر الخزنة غلط', VAULT_LOCKOUT:'محاولات كتير، استنى ربع ساعة'};
 function passBox(w, email){
  var open = el2('button', 'margin-top:8px;width:100%;padding:8px 12px', '🔑 كلمة سر جديدة'); open.type = 'button'; open.className = 'secondary';
  open.onclick = function(){
   var f = el2('div', 'margin-top:8px;display:flex;flex-direction:column;gap:8px');
   var row = el2('div', 'display:flex;gap:8px'), i = el2('input', 'flex:1;min-width:0;direction:ltr'), eye = el2('button', 'flex:0 0 auto;padding:8px 12px', '👁️');
   i.type = 'password'; i.autocomplete = 'new-password'; i.placeholder = '8+'; eye.type = 'button';
   eye.onclick = function(){ i.type = i.type === 'password' ? 'text' : 'password'; };
   var save = el2('button', 'padding:10px;font-weight:900', 'حفظ كلمة السر'); save.type = 'button'; save.className = 'green';
   var out = el2('div', 'font-weight:800;font-size:13px;text-align:center'), v = secret('كلمة سر الخزنة');
   save.onclick = function(){
    if(i.value.length < 8){ out.textContent = PASS_ERR.LENGTH; return; }
    if(!v.value){ out.textContent = 'اكتب كلمة سر الخزنة'; return; }
    if(!confirm(bpTrS('تغيّر كلمة سر ' + email + '؟'))) return;
    save.disabled = true; out.textContent = '…';
    var end = function(t){ save.disabled = false; out.textContent = t; };
    sb.functions.invoke('vault-admin', {body: {email: email, password: i.value, vault: v.value}}).then(function(r){
     if(!r.error){ i.value = ''; v.value = ''; return end(r.data && r.data.saved === false ? '✅ اتغيّرت (النسخة ما اتحفظتش)' : '✅ اتغيّرت'); }
     var j = r.error.context && r.error.context.json ? r.error.context.json() : Promise.resolve({});
     j.then(function(b){ end('❌ ' + (PASS_ERR[b.error] || b.detail || r.error.message)); }, function(){ end('❌ ' + r.error.message); });
    }, function(){ end('❌ مفيش اتصال'); });
   };
   row.appendChild(i); row.appendChild(eye); f.appendChild(row); f.appendChild(v); f.appendChild(save); f.appendChild(out);
   w.replaceChild(f, open); i.focus();
  };
  w.appendChild(open);
 }
 function secret(label){ var x = el2('input', 'width:100%;min-width:0;box-sizing:border-box;direction:ltr'); x.type = 'password'; x.autocomplete = 'off'; x.placeholder = label; return x; }
 /* b38.239: mostra la copia (serve di nuovo la password della cassaforte) e uscita da tutti i dispositivi */
 function showBox(w, email){
  var open = el2('button', 'margin-top:8px;width:100%;padding:8px 12px', '👁️ عرض كلمة السر'); open.type = 'button'; open.className = 'secondary';
  open.onclick = function(){
   var f = el2('div', 'margin-top:8px;display:flex;flex-direction:column;gap:8px'), v = secret('كلمة سر الخزنة');
   var go = el2('button', 'padding:10px;font-weight:900', 'اعرض'); go.type = 'button';
   var out = el2('div', 'font-weight:900;font-size:15px;text-align:center;overflow-wrap:anywhere');
   go.onclick = function(){
    if(!v.value) return; out.textContent = '…';
    Promise.resolve(sb.rpc('bp_vault_pw_show', {p_email: email, p_vault: v.value})).then(function(r){
     v.value = ''; var d = r.data;
     if(r.error){ out.textContent = '❌ ' + (/LOCKED/.test(r.error.message) ? PASS_ERR.LOCKED : r.error.message); return; }
     if(!d.ok){ out.textContent = d.reason === 'none' ? 'مفيش نسخة: غيّرها مرة من هنا' : d.reason === 'locked' ? PASS_ERR.VAULT_LOCKOUT : PASS_ERR.VAULT; return; }
     out.dir = 'ltr'; out.textContent = d.password;
     setTimeout(function(){ out.textContent = ''; }, 30000);
    }, function(){ out.textContent = '❌ مفيش اتصال'; });
   };
   f.appendChild(v); f.appendChild(go); f.appendChild(out); w.replaceChild(f, open); v.focus();
  };
  w.appendChild(open);
 }
 function outBox(w, email, mine){
  var b = el2('button', 'margin-top:8px;width:100%;padding:8px 12px', mine ? '🚪 خروج من أجهزتي التانية' : '🚪 خروج من كل الأجهزة'); b.type = 'button'; b.className = 'secondary';
  b.onclick = function(){
   if(!confirm(bpTrS(mine ? 'تخرّج حسابك من كل الأجهزة غير ده؟' : 'تخرّج ' + email + ' من كل الأجهزة؟'))) return;
   b.disabled = true;
   Promise.resolve(sb.rpc('bp_vault_signout', {p_email: email})).then(function(r){
    b.disabled = false;
    b.textContent = r.error ? '❌ ' + (/LOCKED/.test(r.error.message) ? PASS_ERR.LOCKED : r.error.message) : '✅ خرج (خلال دقيقة)';
   }, function(){ b.disabled = false; b.textContent = '❌ مفيش اتصال'; });
  };
  w.appendChild(b);
 }
 function draw(){
  var c = card(); if(!c) return; c.textContent = '';
  var p = el2('p', 'margin:0 0 10px;font-size:13px;font-weight:700;color:#667085', 'الدور بيتغيّر عند صاحب الحساب أول ما يعمل Refresh أو يدخل من جديد.'); p.dir = 'rtl'; c.appendChild(p);
  var box = el2('div', 'display:flex;flex-direction:column;gap:10px');
  rows.forEach(function(r){
   var mine = String(r.email).toLowerCase() === me();
   var w = el2('div', 'border:1.5px solid #e5e7eb;border-radius:12px;padding:10px;background:#fff;min-width:0');
   w.appendChild(el2('div', 'font-weight:800;font-size:13px;margin-bottom:6px;overflow-wrap:anywhere;direction:ltr;color:#111827', r.email + (mine ? ' (أنت)' : '')));
   var line = el2('div', 'display:flex;gap:8px;align-items:center');
   var s = pick(r.role); s.disabled = mine;
   s.onchange = function(){
    var v = s.value; if(!confirm(bpTrS('تخلي ' + r.email + ' = ' + roleName(v) + '؟'))){ s.value = r.role; return; }
    write(sb.from('staff_profiles').update({role: v}).eq('email', r.email), '✅ اتغيّر الدور');
   };
   line.appendChild(s);
   if(!mine){
    var d = el2('button', 'flex:0 0 auto;padding:8px 12px', '🗑️'); d.type = 'button'; d.className = 'secondary'; d.title = 'شيل الصلاحية';
    d.onclick = function(){ if(!confirm(bpTrS('تشيل صلاحية ' + r.email + '؟ مش هيقدر يشوف أي شغل.'))) return; write(sb.from('staff_profiles').delete().eq('email', r.email), '✅ اتشالت الصلاحية'); };
    line.appendChild(d);
   }
   w.appendChild(line); if(!mine){ if(window.bpPermsBox) window.bpPermsBox(w, r.email, r.role); passBox(w, r.email); showBox(w, r.email); } outBox(w, r.email, mine); box.appendChild(w);
  });
  fresh.forEach(function(u){
   var w = el2('div', 'border:1.5px solid #fbbf24;border-radius:12px;padding:10px;background:#fffbeb;min-width:0;display:flex;flex-direction:column;gap:8px');
   w.appendChild(el2('div', 'font-weight:900;font-size:12px;color:#92400e', '🆕 حساب من غير وظيفة' + (u.confirmed ? '' : ' · الإيميل لسه ما اتأكدش')));
   w.appendChild(el2('div', 'font-weight:800;font-size:13px;overflow-wrap:anywhere;direction:ltr;color:#111827', u.email));
   var s = pick('cashier'), b = el2('button', 'padding:10px;font-weight:900', 'إضافة · Aggiungi'); b.type = 'button'; b.className = 'green';
   b.onclick = function(){ if(!confirm(bpTrS('تضيف ' + u.email + ' = ' + roleName(s.value) + '؟'))) return; write(sb.from('staff_profiles').insert({email: u.email, role: s.value}), '✅ اتضاف'); };
   w.appendChild(s); w.appendChild(b); box.appendChild(w);
  });
  var add = el2('div', 'border:1.5px dashed #c4b5fd;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px;min-width:0');
  add.appendChild(el2('div', 'font-weight:900;font-size:13px;color:#5b21b6', '➕ حساب جديد'));
  var em = el2('input', 'width:100%;min-width:0;box-sizing:border-box;direction:ltr;font-size:14px'); em.type = 'email'; em.placeholder = 'email@…'; em.autocapitalize = 'off';
  var ns = pick('cashier'), b = el2('button', 'padding:10px;font-weight:900', 'إضافة · Aggiungi'); b.type = 'button'; b.className = 'green';
  b.onclick = function(){
   var v = em.value.trim().toLowerCase();
   if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){ alert(bpTrS('اكتب الإيميل كامل')); return; }
   if(rows.some(function(r){ return String(r.email).toLowerCase() === v; })){ alert(bpTrS('الحساب ده موجود فوق، غيّر دوره من القايمة')); return; }
   if(!confirm(bpTrS('تضيف ' + v + ' = ' + roleName(ns.value) + '؟'))) return;
   write(sb.from('staff_profiles').insert({email: v, role: ns.value}), '✅ اتضاف');
  };
  add.appendChild(em); add.appendChild(ns); add.appendChild(b); box.appendChild(add);
  if(msg) box.appendChild(el2('div', 'font-weight:800;font-size:13px;text-align:center', msg));
  c.appendChild(box);
 }
 function load(){
  if(typeof sb === 'undefined' || !sb) return;
  var more = Promise.resolve(sb.rpc('bp_accounts_unassigned')).then(function(u){ return (u && !u.error && u.data) || []; }, function(){ return []; });
  Promise.all([sb.from('staff_profiles').select('email,role').order('email'), more]).then(function(a){
   var r = a[0]; fresh = a[1];
   if(r && !r.error && r.data) rows = r.data; else msg = '❌ الحسابات ما اتقرتش';
   draw();
  }, function(){ msg = '❌ مفيش اتصال'; draw(); });
 }
 /* b38.237: i ruoli si cambiano solo dalla cassaforte del titolare */
 window.bpRolesMount = function(el){ host = el; msg = ''; load(); };
})();
