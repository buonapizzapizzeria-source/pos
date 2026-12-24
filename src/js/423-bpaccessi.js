/* ===== b38.476 · «صلاحيات الحسابات» الجديدة =====
   صف لكل موظف: دوره وأيامه وساعاته وإجازته. الدوسة تفتح ملفه (bpOrdSheet) والحفظ لكل واحد لوحده.
   نفس جدول staff_access ونفس القواعد في 122 (bpAccFilter / bpAccIsOff). الدور وكلمة السر والصلاحيات الدقيقة فضلوا في الخزنة بس.
   اللوحة القديمة من تحت القايمة. الرجوع على الجهاز: localStorage.bp_ac_ui='0' */
(function(){
 'use strict';
 var W = window, D = document; if(W.bpAccessi) return;
 try{ if(localStorage.getItem('bp_ac_ui') === '0') return; }catch(e){}
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function toast(t, bad){ try{ bpFlash(t, bad); }catch(e){} }
 var R = null, ST = [], DR = {}, err = '';
 var ROLE = {manager: ['👑', 'Responsabile', 'مدير'], cashier: ['💶', 'Cassa', 'كاشير'], kitchen: ['👨‍🍳', 'Cucina', 'مطبخ'], pizzaiolo: ['🍕', 'Pizzaiolo', 'بيتزايولو'], driver: ['🛵', 'Fattorino', 'سواق'], viewer: ['👁️', 'Solo lettura', 'قراية بس']};
 var DAY = [['1', 'Lun', 'اتنين'], ['2', 'Mar', 'تلات'], ['3', 'Mer', 'أربع'], ['4', 'Gio', 'خميس'], ['5', 'Ven', 'جمعة'], ['6', 'Sab', 'سبت'], ['0', 'Dom', 'حد']];
 var MSG = [['Buon riposo! Oggi ci penso io 💪', 'إجازة سعيدة! النهارده عليّا 💪'], ['Buone vacanze! Goditele, te le meriti 🌴', 'استمتع بإجازتك، تستاهلها 🌴'], ['Riposati bene, grazie per il tuo lavoro ❤️', 'ارتاح كويس، وشكرًا على تعبك ❤️']];
 function role(k){ var r = ROLE[k] || ['👤', k || '—', k || '—']; return {i: r[0], t: L(r[1], r[2])}; }
 function nm(e){ var s = String(e || '').split('@')[0].replace(/[._-]+/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1); }
 function low(e){ return String(e || '').toLowerCase(); }
 function ymd(d){ return toLocalDateStr(d); }
 function today(){ return ymd(new Date(Date.now() - 5 * 36e5)); } /* يوم الشغل بيخلص 05:00، زي 122 */
 function norm(d){ return {email: low(d.email), days: (d.days || []).map(String), from_time: String(d.from_time || '00:00').slice(0, 5), to_time: String(d.to_time || '23:59').slice(0, 5), off_from: d.off_from || '', off_to: d.off_to || '', off_msg: d.off_msg || ''}; }
 function fresh(e){ return {email: e, days: DAY.map(function(d){ return d[0]; }), from_time: '00:00', to_time: '23:59', off_from: '', off_to: '', off_msg: '', none: 1}; }
 function rule(e){ return R[e] || null; }
 function draft(e){ return DR[e] || (DR[e] = Object.assign({}, rule(e) || fresh(e), {days: (rule(e) || fresh(e)).days.slice()})); }
 function sig(r){ return JSON.stringify([r.days.slice().sort(), r.from_time, r.to_time, r.off_from, r.off_to, r.off_from ? r.off_msg : '']); }
 function dirty(e){ return !!DR[e] && sig(DR[e]) !== sig(rule(e) || fresh(e)); }
 function dtx(r){ var n = r.days.length; if(n === 7) return L('tutti i giorni', 'كل الأيام'); if(!n) return L('nessun giorno', 'ولا يوم'); return DAY.filter(function(d){ return r.days.indexOf(d[0]) >= 0; }).map(function(d){ return L(d[1], d[2]); }).join(L(', ', '، ')); }
 function full(r){ return r.from_time === '00:00' && r.to_time === '23:59'; }
 function htx(r){ return full(r) ? L('a tutte le ore', 'كل الساعات') : '<bdi>' + E(r.from_time) + ' – ' + E(r.to_time) + '</bdi>'; }
 function dd(s){ return s ? s.slice(8) + '/' + s.slice(5, 7) : ''; }
 function off(r){ if(!r || !r.off_from) return ''; var t = today(), to = r.off_to || r.off_from; if(to < t) return ''; return t >= r.off_from ? L('in ferie fino al ', 'في إجازة لحد ') + dd(to) : L('ferie dal ', 'إجازة من ') + dd(r.off_from) + (to !== r.off_from ? L(' al ', ' لـ') + dd(to) : ''); }
 async function load(){
  err = ''; try{ var a = await Promise.all([sb.from('staff_access').select('*'), sb.from('staff_profiles').select('email,role')]); if(a[0].error) throw a[0].error; if(a[1].error) throw a[1].error; R = {}; (a[0].data || []).forEach(function(d){ R[low(d.email)] = norm(d); }); ST = (a[1].data || []).map(function(x){ return {e: low(x.email), r: x.role}; }).filter(function(x){ return x.e; }); Object.keys(R).forEach(function(e){ if(!ST.some(function(x){ return x.e === e; })) ST.push({e: e, r: ''}); }); }catch(e){ err = e && e.message || 'x'; }
  bpOrdSheet.draw();
 }
 function hd(t, s){ return '<div class="ti0"><b>' + t + '</b><small>' + (s || '') + '</small></div>'; }
 function listV(){
  var top = hd(L('Accessi del personale', 'صلاحيات الحسابات'), L('tocca una persona', 'دوس على الموظف')); if(err) return [top, '<p class="mu">⚠️ ' + L('Non caricato: controlla la rete e riprova.', 'ما اتحمّلش: اتأكد من النت وجرّب تاني.') + '</p><button type="button" class="go" data-os-a="acr">🔄 ' + L('Riprova', 'جرّب تاني') + '</button>']; if(!R) return [top, '<p class="mu">' + L('Carico…', 'بيحمّل…') + '</p>'];
  var l = ST.filter(function(x){ return x.r !== 'manager'; }).sort(function(a, b){ return nm(a.e).localeCompare(nm(b.e)); }), m = ST.filter(function(x){ return x.r === 'manager'; });
  return [top, (l.length ? l.map(function(x){ var r = rule(x.e), ro = role(x.r), o = off(r), z = x.r === 'driver' && !r; return '<button type="button" class="li ac-r' + (z ? ' w' : '') + '" data-os-a="acp" data-v="' + E(x.e) + '"><i>' + ro.i + '</i><span><b><bdi>' + E(nm(x.e)) + '</bdi> <em>' + E(ro.t) + '</em></b><small>' + (z ? L('Non vede ordini: scegli i suoi giorni', 'مش بيشوف أوردرات: حدّد أيامه') : r ? dtx(r) + ' · ' + htx(r) : L('sempre, senza limiti', 'على طول، من غير حدود')) + '</small>' + (o ? '<small class="of">🌴 ' + o + '</small>' : '') + (dirty(x.e) ? '<small class="di">✏️ ' + L('modifica non salvata', 'تعديل لسه ما اتحفظش') + '</small>' : '') + '</span></button>'; }).join('') : '<p class="mu">' + L('Nessun account oltre ai responsabili.', 'مفيش حسابات غير المديرين.') + '</p>') +
   (m.length ? '<p class="mu">👑 <bdi>' + m.map(function(x){ return E(nm(x.e)); }).join(', ') + '</bdi>: ' + L('i responsabili vedono sempre tutto.', 'المدير بيشوف كل حاجة دايمًا.') + '</p>' : '') + (W.bpVaultOpen ? '<button type="button" class="li" data-os-a="acv"><i>🔐</i><span><b>' + L('Ruoli, password e permessi', 'الأدوار وكلمات السر والصلاحيات الدقيقة') + '</b><small>' + L('nella cassaforte del titolare', 'في خزنة المالك') + '</small></span></button>' : '') + '<button type="button" class="li" data-os-a="aco"><i>📒</i><span><b>' + L('Pannello di prima', 'اللوحة القديمة') + '</b><small>' + L('aggiungi un’email a mano', 'إضافة إيميل بإيدك') + '</small></span></button>'];
 }
 function listT(a, x){ if(a === 'acp') person(x); else if(a === 'acr'){ R = null; bpOrdSheet.draw(); load(); } else if(a === 'acv'){ bpOrdSheet.close(); bpVaultOpen(); } else if(a === 'aco'){ bpOrdSheet.close(); W.bpAccPanel(); } else return false; }
 function person(e){ draft(e); bpOrdSheet.push({v: 'x', e: e, html: perV, tap: perT, after: bind}); }
 function perV(v){
  var e = v.e, r = draft(e), p = ST.filter(function(x){ return x.e === e; })[0] || {}, ro = role(p.r), o = off(r), ch = dirty(e), nw = !rule(e), isO = !!r.off_from;
  return [hd('<bdi>' + E(nm(e)) + '</bdi>', ro.i + ' ' + E(ro.t) + ' · <bdi>' + E(e) + '</bdi>'),
   '<p class="mu">' + (p.r === 'driver' ? L('Vede le consegne solo nei giorni e nelle ore scelti qui.', 'بيشوف التوصيلات في الأيام والساعات دي بس.') : L('Vede solo gli ordini presi in questi giorni e ore.', 'بيشوف الأوردرات اللي اتاخدت في الأيام والساعات دي بس.')) + ' ' + L('La giornata finisce alle 05:00.', 'اليوم بيخلص الساعة 05:00.') + '</p>' +
   '<div class="cd"><h4>📅 ' + L('Giorni', 'الأيام') + '<span>' + dtx(r).replace(/^.*(,|،).*$/, r.days.length + ' ' + L('giorni', 'أيام')) + '</span></h4><div class="ac-d">' + DAY.map(function(d){ var on = r.days.indexOf(d[0]) >= 0; return '<button type="button" data-os-a="acd" data-v="' + d[0] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + L(d[1], d[2]) + '</button>'; }).join('') + '<button type="button" data-os-a="acd" data-v="*" class="al">' + (r.days.length === 7 ? L('Nessuno', 'شيل الكل') : L('Tutti', 'الكل')) + '</button></div></div>' +
   '<div class="cd"><h4>🕐 ' + L('Orario', 'الساعات') + '<span>' + htx(r) + '</span></h4><div class="ac-t"><label>' + L('Dalle', 'من') + '<input type="time" data-ac="from_time" value="' + E(r.from_time) + '"></label><label>' + L('Alle', 'لحد') + '<input type="time" data-ac="to_time" value="' + E(r.to_time) + '"></label></div>' + (full(r) ? '' : '<button type="button" class="ac-b" data-os-a="ach">' + L('Tutte le ore', 'كل الساعات') + '</button>') + '</div>' +
   '<div class="cd ac-o' + (isO ? ' on' : '') + '"><h4>🌴 ' + L('Ferie', 'الإجازة') + '<span>' + (o || L('nessuna', 'مفيش')) + '</span></h4><div class="ac-g"><button type="button" class="ac-b" data-os-a="acf" data-v="0">' + L('Solo oggi', 'النهارده بس') + '</button><button type="button" class="ac-b" data-os-a="acf" data-v="6">' + L('Una settimana', 'أسبوع') + '</button>' + (isO ? '<button type="button" class="ac-b" data-os-a="acf" data-v="x">' + L('Togli ferie', 'شيل الإجازة') + '</button>' : '') + '</div>' +
    (isO ? '<div class="ac-t"><label>' + L('Dal', 'من') + '<input type="date" data-ac="off_from" value="' + E(r.off_from) + '"></label><label>' + L('Al', 'لحد') + '<input type="date" data-ac="off_to" min="' + E(r.off_from) + '" value="' + E(r.off_to || r.off_from) + '"></label></div><label class="ac-m">' + L('Messaggio che vede', 'الرسالة اللي هيشوفها') + '<textarea data-ac="off_msg" data-nomic rows="2" maxlength="200" dir="auto" placeholder="' + E(L(MSG[0][0], MSG[0][1])) + '">' + E(r.off_msg) + '</textarea></label><div class="ac-g">' + MSG.map(function(m, i){ return '<button type="button" class="ac-b s" data-os-a="acm" data-v="' + i + '">' + E(L(m[0], m[1])) + '</button>'; }).join('') + '</div><p class="mu">' + L('In quei giorni l’app gli mostra solo questo messaggio.', 'في الأيام دي البرنامج بيوريه الرسالة دي بس.') + '</p>' : '') + '</div>' +
   (rule(e) ? '<button type="button" class="li w" data-os-a="acx"><i>🗑️</i><span><b>' + L('Togli questi limiti', 'شيل الحدود دي') + '</b><small>' + (p.r === 'driver' ? L('il fattorino non vedrà più ordini', 'السواق مش هيشوف أي أوردر') : L('vedrà tutti gli ordini, sempre', 'هيشوف كل الأوردرات على طول')) + '</small></span></button>' : '') +
   '<div class="ac-f">' + (ch ? '<button type="button" class="ac-b" data-os-a="acz">↩ ' + L('Com’era', 'زي ما كان') + '</button>' : '') + '<button type="button" class="go" data-os-a="acs"' + (ch || nw ? '' : ' disabled') + '>' + (ch || nw ? '✓ ' + L('Salva', 'احفظ') : '✓ ' + L('Salvato', 'محفوظ')) + '</button></div>'];
 }
 function bind(box, v){ [].forEach.call(box.querySelectorAll('[data-ac]'), function(i){ i.onchange = function(){ var r = draft(v.e), k = i.getAttribute('data-ac'); if(k !== 'off_msg' && !i.value) { bpOrdSheet.draw(); return; } r[k] = i.value; if(k === 'off_from' && (!r.off_to || r.off_to < r.off_from)) r.off_to = r.off_from; if(k === 'off_to' && r.off_to < r.off_from) r.off_to = r.off_from; bpOrdSheet.draw(); }; }); }
 async function save(e, b){
  var r = draft(e); if(!r.days.length && !confirm(L('Senza giorni non vedrà nessun ordine. Salvare?', 'من غير أيام مش هيشوف ولا أوردر. تحفظ؟'))) return; b.disabled = true; b.textContent = '…';
  try{ var q = await sb.from('staff_access').upsert([{email: e, days: r.days.map(Number), from_time: r.from_time, to_time: r.to_time, off_from: r.off_from || null, off_to: r.off_from ? r.off_to || r.off_from : null, off_msg: r.off_msg || null, updated_at: new Date().toISOString()}], {onConflict: 'email'}).select(); if(q.error) throw q.error; if(!q.data || !q.data.length) throw new Error('0'); R[e] = norm(q.data[0]); delete DR[e]; toast('✅ ' + L('Salvato: arriva sul suo dispositivo entro un minuto', 'اتحفظ: هيوصل جهازه خلال دقيقة')); }catch(x){ console.warn('[accessi]', x); toast(L('Non salvato: controlla la rete e riprova', 'ما اتحفظش: اتأكد من النت وجرّب تاني'), true); }
  bpOrdSheet.draw(); b.disabled = false; if(b.isConnected && b.textContent === '…') b.textContent = '✓ ' + L('Salva', 'احفظ');
 }
 function perT(a, x, b, v){
  var e = v.e, r = draft(e), i;
  if(a === 'acd'){ if(x === '*') r.days = r.days.length === 7 ? [] : DAY.map(function(d){ return d[0]; }); else { i = r.days.indexOf(x); if(i < 0) r.days.push(x); else r.days.splice(i, 1); } }
  else if(a === 'ach'){ r.from_time = '00:00'; r.to_time = '23:59'; }
  else if(a === 'acf'){ if(x === 'x') r.off_from = r.off_to = ''; else { r.off_from = today(); var d = new Date(r.off_from + 'T12:00:00'); d.setDate(d.getDate() + Number(x)); r.off_to = ymd(d); } }
  else if(a === 'acm') r.off_msg = L(MSG[x][0], MSG[x][1]);
  else if(a === 'acz') delete DR[e]; else if(a === 'acs') return void save(e, b);
  else if(a === 'acx'){ if(!confirm(L('Togliere giorni, orario e ferie di ', 'تشيل أيام وساعات وإجازة ') + nm(e) + L('?', '؟'))) return; b.disabled = true; Promise.resolve(sb.from('staff_access').delete().eq('email', e).select()).then(function(q){ if(q.error || !q.data || !q.data.length){ b.disabled = false; return toast(L('Non riuscito: riprova', 'ما نفعش: جرّب تاني'), true); } delete R[e]; delete DR[e]; toast('✅ ' + L('Tolti', 'اتشالت')); bpOrdSheet.back(); }, function(){ b.disabled = false; toast(L('Rete assente', 'مفيش نت'), true); }); return; }
  else return false; bpOrdSheet.draw();
 }
 function open(){ if(W.BP_ROLE !== 'manager' || !W.bpOrdSheet || typeof sb === 'undefined' || !sb) return W.bpAccPanel && bpAccPanel(); R = null; bpOrdSheet.push({v: 'x', html: listV, tap: listT}); load(); }
 W.bpAccessi = {open: open};
})();
