/* ===== b38.518 · «اليوميات»: باليوم أو بالساعة =====
   شاشة واحدة من التقارير ومن قفلة الكاسا. اللي باليومية دوسة واحدة، واللي بالساعة عدد الساعات والحساب لوحده. كل دوسة بتتسجل على طول.
   مفيش حساب ولا جدول جديد: القراية والحفظ من bpAttApi (342) = staff_ledger / staff_workers، والسحب من الدرج من bpWagePay (101) بكل أسئلته.
   الشكل القديم على الجهاز: localStorage.bp_pg_ui='0' */
(function(){
 'use strict';
 var W = window; if(W.bpPaghe) return; var V = null, A = null, day = '', O = '', N = false, NH = false, K = {}, err = '', all = false;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function r2(n){ return Math.round((Number(n) || 0) * 100) / 100; }
 function nu(n){ n = r2(n); return (n % 1 ? n.toFixed(2) : String(n)).replace('.', ','); }
 function eur(n){ return '<bdi dir="ltr">' + nu(n) + ' €</bdi>'; }
 function num(s){ var n = parseFloat(String(s || '').replace(',', '.')); return n >= 0 ? r2(n) : 0; }
 function pad(n){ return (n < 10 ? '0' : '') + n; }
 function ymd(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
 function add(s, n){ var p = s.split('-'); return ymd(new Date(+p[0], p[1] - 1, +p[2] + n, 12)); }
 function api(){ return W.bpAttApi; }
 function row(n){ return A.rows.filter(function(r){ return r.worker === n; })[0]; }
 function wk(n){ return A.workers.filter(function(w){ return w.name === n; })[0]; }
 function drawer(){ var c = null; try{ c = csCurDrawer(); }catch(e){} return c && c.day === day && document.getElementById('csMvAmt') && W.bpWagePay ? c : null; }
 /* آخر عدد ساعات اشتغلهم: أول اقتراح */
 function lastH(n){ for(var i = A.led.length - 1; i >= 0; i--){ var r = A.led[i]; if(r.worker === n && r.day < day){ var h = api().hours(r); if(h) return h; } } return 5; }
 function buzz(p){ try{ navigator.vibrate && navigator.vibrate(p || 10); }catch(e){} }

 function card(w){
  var n = w.name, r = row(n), on = !!(r && +r.earned), hr = api().isHr(w), h = hr ? api().hours(r) : 0, b = A.bal[n] || 0, op = O === n, rate = +w.rate || 0, mv = A.moves[n] || 0, can = api().can();
  var st = on ? (hr && h ? '<bdi dir="ltr">' + String(h).replace('.', ',') + 'h × ' + nu(rate) + ' €</bdi> = <b>' + eur(r.earned) + '</b>' : L('giornata ', 'يومية ') + '<b>' + eur(r.earned) + '</b>') : (hr ? L('a ore, ', 'بالساعة، ') + eur(rate) + L(' l’ora', ' للساعة') : L('a giornata, ', 'باليومية، ') + eur(rate));
  var sp = api().split(n, b, A.adv[n] || 0, L(true, false));
  return '<section class="ch-p pg' + (on ? ' on' : '') + (K[n] ? ' wt' : '') + '"><div class="ch-h"><button type="button" class="ch-n" data-os-a="pg-o" data-v="' + E(n) + '" aria-expanded="' + op + '"><b><bdi>' + E(n) + '</bdi></b><small>' + st + '</small></button>'
   + (b ? '<span class="pg-b ' + (b > 0 ? 'g' : 'r') + '"><small>' + (b > 0 ? L('da avere', 'له') : L('deve', 'عليه')) + '</small>' + eur(Math.abs(b)) + '</span>' : '')
   + '<button type="button" class="ch-t' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="' + E(n) + '" data-os-a="pg-t" data-v="' + E(n) + '"><i></i></button></div>'
   + (hr && (on || op) ? '<div class="pg-h"><button type="button" data-os-a="pg-h" data-v="' + E(n) + '|-0.5">−½</button>' + [3, 4, 5, 6, 7, 8].map(function(x){ return '<button type="button" class="' + (h === x ? 'on' : '') + '" aria-pressed="' + (h === x) + '" data-os-a="pg-h" data-v="' + E(n) + '|=' + x + '">' + x + '</button>'; }).join('') + '<button type="button" data-os-a="pg-h" data-v="' + E(n) + '|0.5">+½</button></div>' : '')
   + (op ? '<div class="pg-x">'
    + (sp && b ? '<p class="pg-n">' + E(sp) + (mv ? ' · ' + L('preso oggi dal cassetto ', 'أخد النهارده من الدرج ') + eur(mv) : '') + '</p>' : '')
    + (drawer() ? '<button type="button" class="ch-b" data-os-a="pg-m" data-v="' + E(n) + '">💶 ' + L('Prende dal cassetto', 'ياخد من الدرج') + '</button>' : '<p class="pg-n">' + L('Per dargli soldi dal cassetto apri la Cassa di questo giorno.', 'عشان ياخد من الدرج، افتح الكاسا على اليوم ده.') + '</p>')
    + '<div class="ch-e"><label><small>' + L('Paga di questo giorno €', 'يومية اليوم ده €') + '</small><input inputmode="decimal" autocomplete="off" data-nomic data-pg="earned|' + E(n) + '" value="' + (on ? nu(r.earned) : '') + '"></label><label><small>' + L('Dato / preso €', 'دفع / أخدت €') + '</small><input inputmode="text" autocomplete="off" data-nomic data-pg="paid|' + E(n) + '" value="' + (r && +r.paid ? nu(r.paid) : '') + '"></label><label><small>' + L('Preso fuori cassa €', 'سحب بره الدرج €') + '</small><input inputmode="decimal" autocomplete="off" data-nomic data-pg="withdrawn|' + E(n) + '" value="' + (r && +r.withdrawn ? nu(r.withdrawn) : '') + '"></label>'
    + (can ? '<label><small>' + (hr ? L('Quanto all’ora €', 'الساعة بكام €') : L('Quanto al giorno €', 'اليومية الثابتة €')) + '</small><input inputmode="decimal" autocomplete="off" data-nomic data-pg="rate|' + E(n) + '" value="' + nu(rate) + '"></label>' : '') + '</div>'
    + (can ? '<div class="pg-g"><button type="button" class="' + (hr ? '' : 'on') + '" aria-pressed="' + !hr + '" data-os-a="pg-k" data-v="' + E(n) + '|d">📅 ' + L('A giornata', 'باليومية') + '</button><button type="button" class="' + (hr ? 'on' : '') + '" aria-pressed="' + hr + '" data-os-a="pg-k" data-v="' + E(n) + '|h">⏱ ' + L('A ore', 'بالساعة') + '</button></div><button type="button" class="ch-b l" data-os-a="pg-a" data-v="' + E(n) + '">' + (w.active === false ? '✓ ' + L('Rimetti in lista', 'رجّعه للقايمة') : '🚪 ' + L('Non lavora più qui (il conto resta)', 'مشي من المحل (حسابه بيفضل)')) + '</button>' : '') + '</div>' : '') + '</section>';
 }
 function html(){
  var d = new Date(day + 'T12:00'), t = ymd(new Date()), ti = d.toLocaleDateString(L('it-IT', 'ar-EG-u-nu-latn'), {weekday: 'long', day: 'numeric', month: 'long'});
  var h = '<div class="pg-d"><button type="button" data-os-a="pg-d" data-v="-1" aria-label="' + L('Giorno prima', 'اليوم اللي قبله') + '">' + L('‹', '›') + '</button><label><b>' + E(ti) + '</b><small>' + (day === t ? L('oggi', 'النهارده') : L('tocca per cambiare', 'دوس عشان تغيّر')) + '</small><input type="date" data-pg="day|" max="' + t + '" value="' + day + '"></label><button type="button" data-os-a="pg-d" data-v="1" aria-label="' + L('Giorno dopo', 'اليوم اللي بعده') + '"' + (day >= t ? ' disabled' : '') + '>' + L('›', '‹') + '</button></div>';
  if(err) h += '<p class="ch-w">⚠️ ' + E(err) + '</p>'; if(!A) return [head(), '<div class="ch" data-noar="1">' + h + (err ? '<button type="button" class="ch-b" data-os-a="pg-r">↻ ' + L('Riprova', 'جرّب تاني') + '</button>' : '<p class="ch-w">⏳ ' + L('Un attimo…', 'ثانية واحدة…') + '</p>') + '</div>'];
  var ls = A.workers.filter(function(w){ return w.active !== false; }), off = A.workers.filter(function(w){ return w.active === false; }), pre = ls.filter(function(w){ var r = row(w.name); return r && +r.earned; }), sum = pre.reduce(function(n, w){ return n + (+row(w.name).earned); }, 0);
  h += '<div class="ch-s"><span><b>' + pre.length + '</b> ' + L(pre.length === 1 ? 'presente' : 'presenti', 'حضروا') + '</span><span>' + L('paghe ', 'يوميات ') + '<b>' + eur(sum) + '</b></span></div>';
  h += ls.map(card).join(''); if(A.unk) h += '<p class="ch-w">⚠️ ' + L('Prelievi dal cassetto senza nome: ', 'سحب من الدرج من غير اسم معروف: ') + eur(A.unk) + '</p>';
  if(all) h += off.map(card).join('');
  if(api().can()) h += N ? '<section class="ch-p"><div class="ch-e"><label><small>' + L('Nome', 'الاسم') + '</small><input id="pgNn" type="text" maxlength="30" autocomplete="off"></label><label><small>' + (NH ? L('Quanto all’ora €', 'الساعة بكام €') : L('Quanto al giorno €', 'اليومية كام €')) + '</small><input id="pgNr" inputmode="decimal" autocomplete="off" data-nomic></label></div><div class="pg-g"><button type="button" class="' + (NH ? '' : 'on') + '" data-os-a="pg-nk" data-v="d">📅 ' + L('A giornata', 'باليومية') + '</button><button type="button" class="' + (NH ? 'on' : '') + '" data-os-a="pg-nk" data-v="h">⏱ ' + L('A ore', 'بالساعة') + '</button></div><button type="button" class="ch-b" style="margin-top:9px!important" data-os-a="pg-ns">✔ ' + L('Aggiungi', 'زوّد') + '</button></section>' : '<button type="button" class="ch-b l" data-os-a="pg-n">＋ ' + L('Nuovo dipendente', 'موظف جديد') + '</button>';
  if(off.length) h += '<button type="button" class="ch-b l" data-os-a="pg-l">' + (all ? L('Nascondi chi non lavora più', 'اخفي اللي مشيوا') : L('Chi non lavora più', 'اللي مشيوا') + ' (' + off.length + ')') + '</button>';
  if(W.BP_ROLE === 'manager' && W.bpReportOpen) h += '<button type="button" class="ch-b l" data-os-a="pg-x">📊 ' + L('Report Excel', 'تقرير Excel') + '</button>';
  return [head(), '<div class="ch" data-noar="1">' + h + '</div>'];
 }
 function head(){ return '<div class="ti0"><b>👷 ' + L('Paghe del giorno', 'اليوميات') + '</b><small>' + L('ogni tocco si salva da solo', 'كل دوسة بتتسجل لوحدها') + '</small></div>'; }
 function draw(){ if(!V || bpOrdSheet.top() !== V) return; var b = document.querySelector('#bpOs .bd'), y = b ? b.scrollTop : 0; bpOrdSheet.draw(); b = document.querySelector('#bpOs .bd'); if(b) b.scrollTop = y; }
 var LD = 0;
 async function load(quiet){ var k = ++LD, d = day; if(!quiet){ A = null; draw(); } try{ var x = await api().data(d); if(k !== LD || d !== day) return; A = x; err = ''; }catch(e){ if(k !== LD) return; err = (e && e.message) || String(e); } draw(); hook(); }
 function hook(){ try{ W.bpChiusura && bpChiusura.dirty(); }catch(e){} }
 /* تعديل سطر واحد: يبان على طول، ولو ما اتحفظش يرجع زي ما كان */
 async function put(n, fn){
  if(K[n]) return; var old = row(n), r = old ? Object.assign({}, old) : {day: day, worker: n, earned: 0, paid: 0, withdrawn: 0, note: null}, b0 = A.bal[n] || 0, a0 = A.adv[n] || 0, my = A; fn(r);
  var v = function(x){ return x ? +x.earned - x.withdrawn + +x.paid : 0; }; A.bal[n] = r2(b0 + v(r) - v(old)); A.adv[n] = r2(a0 + +r.paid - (old ? +old.paid : 0)); A.rows = A.rows.filter(function(x){ return x !== old; }).concat([r]); K[n] = 1; buzz(); draw();
  try{ await api().save({day: r.day, worker: n, earned: r.earned, paid: r.paid, withdrawn: r.withdrawn, note: r.note || null}, !!old); err = ''; }catch(e){ my.rows = my.rows.filter(function(x){ return x !== r; }).concat(old ? [old] : []); my.bal[n] = b0; my.adv[n] = a0; err = L('Non salvato: ', 'ما اتحفظش: ') + ((e && e.message) || e); buzz([70, 50, 70]); }
  delete K[n]; draw(); hook();
 }
 function hours(r, w, h){ r.earned = r2(h * (+w.rate || 0)); r.note = api().noteH(r.note, h, nu(w.rate)); }
 async function work(n, d){ try{ await api().worker(n, d); err = ''; }catch(e){ err = L('Non salvato: ', 'ما اتحفظش: ') + ((e && e.message) || e); } await load(true); }
 function tap(a, v){
  if(String(a).slice(0, 3) !== 'pg-') return false; var p = String(v || '').split('|'), n = p[0], w = A && wk(n);
  if(a === 'pg-r'){ err = ''; return void load(); } if(a === 'pg-d'){ var d = add(day, +v); if(d > ymd(new Date())) return; day = d; O = ''; return void load(); }
  if(!A) return; if(a === 'pg-o'){ O = O === n ? '' : n; return draw(); } if(a === 'pg-l'){ all = !all; return draw(); } if(a === 'pg-n'){ N = true; return draw(); } if(a === 'pg-x'){ bpOrdSheet.close(); return void bpReportOpen('build'); }
  if(a === 'pg-t') return void put(n, function(r){ if(+r.earned){ r.earned = 0; r.note = api().noteH(r.note, 0); } else if(api().isHr(w)) hours(r, w, lastH(n)); else r.earned = +w.rate || 0; });
  if(a === 'pg-h') return void put(n, function(r){ var h = p[1].charAt(0) === '=' ? +p[1].slice(1) : Math.min(16, Math.max(0, (api().hours(r) || (+r.earned ? 0 : lastH(n))) + Number(p[1]))); hours(r, w, h); });
  if(a === 'pg-k') return (p[1] === 'h') !== api().isHr(w) ? void work(n, {hr: p[1] === 'h'}) : undefined;
  if(a === 'pg-a') return void work(n, {active: w.active === false});
  if(a === 'pg-m') return void pay(n);
  if(a === 'pg-nk'){ var x = document.getElementById('pgNn').value, y = document.getElementById('pgNr').value; NH = v === 'h'; draw(); document.getElementById('pgNn').value = x; document.getElementById('pgNr').value = y; return; }
  if(a === 'pg-ns') return void (async function(){ var e = document.getElementById('pgNn'), nn = e.value.trim(), rt = num(document.getElementById('pgNr').value); if(!nn) return e.focus(); if(wk(nn)){ err = L('Questo nome c’è già.', 'الاسم ده موجود.'); return draw(); } if(!rt) return document.getElementById('pgNr').focus(); try{ await api().add(nn, rt, NH); N = false; err = ''; }catch(x){ err = L('Non salvato: ', 'ما اتحفظش: ') + ((x && x.message) || x); } load(true); })();
 }
 async function pay(n){ var r = row(n), w = wk(n), today = r ? +r.earned - r.withdrawn : 0, due = Math.max(0, r2(today - (A.moves[n] || 0))); if(api().isHr(w) && !(r && +r.earned)){ err = L('Prima segna quante ore ha fatto ', 'علّم الأول اشتغل كام ساعة: ') + n; return draw(); } try{ await bpWagePay(n, due || (api().isHr(w) ? r2(A.bal[n]) > 0 ? r2(A.bal[n]) : 1 : +w.rate || 1)); }catch(e){ err = (e && e.message) || String(e); } setTimeout(function(){ load(true); }, 400); }
 document.addEventListener('change', function(e){
  var t = e.target, k = t && t.getAttribute && t.getAttribute('data-pg'); if(!k || !A && k.slice(0, 3) !== 'day') return; k = k.split('|'); var n = k[1];
  if(k[0] === 'day'){ if(t.value && t.value <= ymd(new Date())){ day = t.value; O = ''; load(); } return; }
  if(k[0] === 'rate'){ var v = num(t.value); if(v > 0) work(n, {rate: v}); else draw(); return; }
  put(n, function(r){ if(k[0] === 'paid'){ var s = String(t.value).replace(',', '.'); r.paid = r2(parseFloat(s) || 0); } else r[k[0]] = num(t.value); if(k[0] === 'earned') r.note = api().noteH(r.note, 0); });
 });
 function open(d){ if(!W.bpOrdSheet || !api() || !api().canSee()) return; day = d || ymd(new Date()); O = ''; N = false; err = ''; all = false; A = null; if(V && bpOrdSheet.top() === V) return load(); V = {v: 'x', html: html, tap: tap}; bpOrdSheet.push(V); load(); }
 /* لقفلة الكاسا: كام واحد اتسجل في اليوم ده */
 async function status(d){ var r = await sb.from('staff_ledger').select('worker,earned').eq('day', d); if(r.error) throw r.error; var l = (r.data || []).filter(function(x){ return +x.earned; }); return {n: l.length, sum: r2(l.reduce(function(s, x){ return s + +x.earned; }, 0)), who: l.map(function(x){ return x.worker; })}; }
 W.bpPaghe = {open: open, status: status};
})();
