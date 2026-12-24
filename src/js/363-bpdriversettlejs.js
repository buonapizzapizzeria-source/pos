/* b38.262 · Resa conti autisti (solo lettura, solo responsabile) dentro la scheda «Autisti».
   Per ogni autista e per la giornata di lavoro: consegne completate e contanti da riconsegnare.
   Contanti da riconsegnare = ordini «Consegna» Completati pagati in contanti (anche se l'autista li ha segnati «[✅ PAGATO]»: li segna lui quando incassa).
   Carta / App non sono dovuti; «Da pagare» e consegne ancora in corso sono mostrati a parte.
   L'autista di un ordine = orders.route_driver, altrimenti chi ha messo «In consegna» (order_events).
   Le consegne di contanti dell'autista (anche a più riprese) si registrano in driver_handovers (solo responsabile, sql/driver_handovers_01.sql); gli ordini non vengono toccati.
   Giornata di lavoro = da nightEnd:00 (default 06:00) a nightEnd:00 del giorno dopo, come gli altri avvisi.
   Stop: localStorage.bp_drvsettle='0'. */
(function(){
 if(window.__bpDrvSettle) return; window.__bpDrvSettle = 1;
 var ID = 'bpDrvSettle', busy = false, day = null;
 function ls(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
 function lset(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
 function X(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
 function eur(n){ try{ return euro(n); }catch(e){ return (Math.round(n * 100) / 100).toFixed(2).replace('.', ',') + ' €'; } }
 function isMgr(){ try{ return BP_ROLE === 'manager'; }catch(e){ return false; } }
 function pad(n){ return (n < 10 ? '0' : '') + n; }
 function ymd(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
 function nightEnd(){ try{ var c = window.bp36 && bp36.cfg ? bp36.cfg() : null, n = Number(c && c.nightEnd); if(n >= 1 && n <= 12) return n; }catch(e){} return 6; }
 function workDay(){ var d = new Date(); d.setHours(d.getHours() - nightEnd()); return ymd(d); }
 function win(dayStr){ var p = dayStr.split('-'), h = nightEnd(), a = new Date(+p[0], +p[1] - 1, +p[2], h, 0, 0), b = new Date(+p[0], +p[1] - 1, +p[2] + 1, h, 0, 0); return [a, b]; }
 function st(o){ try{ return normStatus(o.status); }catch(e){ return String(o.status || ''); } }
 function paidTag(o){ try{ return BP_PAID_RE.test(String(o.notes || '')); }catch(e){ return /\[✅\s*PAGATO\]/i.test(String(o.notes || '')); } }
 function kind(o){ try{ return bpPayKind(o.payment_method); }catch(e){ return 'cash'; } }

 /* b38.477: الحساب لوحده هنا، والعرض (هنا وفي 424) بيقرا منه */
 function LL(a, b){ return window.bpL ? bpL(a, b) : a; }
 async function calc(day){
   var w = win(day);
   var r = await sb.from('orders').select('id,order_type,payment_method,status,total,notes,route_driver,created_at,order_number')
    .ilike('order_type', 'Consegna%').gte('created_at', w[0].toISOString()).lt('created_at', w[1].toISOString()).order('created_at', {ascending: true}).limit(1000);
   if(r.error) throw r.error;
   var orders = (r.data || []).filter(function(o){ return st(o) !== 'Annullato'; });
   var need = orders.filter(function(o){ return !o.route_driver; }).map(function(o){ return o.id; }), ev = {};
   if(need.length){
    var e = await sb.from('order_events').select('order_id,by_email,at').eq('to_status', 'In consegna').in('order_id', need).order('at', {ascending: true}).limit(3000);
    if(!e.error) (e.data || []).forEach(function(x){ ev[x.order_id] = (x.by_email || '').toLowerCase(); });
   }
   var per = {};
   orders.forEach(function(o){
    var d = String(o.route_driver || ev[o.id] || '').toLowerCase() || '—', p = per[d] || (per[d] = {n: 0, open: 0, cash: 0, cashOpen: 0, card: 0, app: 0, due: 0, dueN: 0, tot: 0});
    var t = Number(o.total) || 0, k = kind(o), done = st(o) === 'Completato';
    if(!done){ p.open++; if(k === 'cash') p.cashOpen += t; return; }
    p.n++; p.tot += t;
    if(k === 'due'){ p.due += t; p.dueN++; }
    else if(k === 'card') p.card += t;
    else if(k === 'app') p.app += t;
    else p.cash += t; /* contanti: anche «[✅ PAGATO]» (lo segna l'autista quando incassa, poi deve riconsegnare) */
   });
   var hv = await sb.from('driver_handovers').select('id,driver,amount,created_at').eq('day', day).order('created_at', {ascending: true}).limit(500);
   if(hv.error) throw new Error('driver_handovers: ' + (hv.error.message || hv.error));
   var got = {};
   (hv.data || []).forEach(function(h){ var d = String(h.driver || '').toLowerCase() || '—'; (got[d] = got[d] || []).push(h); if(!per[d]) per[d] = {n: 0, open: 0, cash: 0, cashOpen: 0, card: 0, app: 0, due: 0, dueN: 0, tot: 0}; });
   /* b38.485: اليوم اللي خلص = اتورد لوحده، إلا لو كتبت بإيدك مبلغ أقل. واللي قبل «ops.drvSettledUntil» (إعدادات الفرع) اتورد كله */
   var cut = 0; try{ cut = +new Date(window.TemplateConfig.get('ops.drvSettledUntil', '') || 0) || 0; }catch(e){} var past = day < workDay();
   Object.keys(per).forEach(function(k){
    var h = got[k] || [], rec = h.reduce(function(a, x){ return a + Number(x.amount || 0); }, 0), old = 0;
    orders.forEach(function(o){ if(+new Date(o.created_at) <= cut && st(o) === 'Completato' && kind(o) === 'cash' && (String(o.route_driver || ev[o.id] || '').toLowerCase() || '—') === k) old += Number(o.total) || 0; });
    var want = past && !h.length ? per[k].cash : old, add = Math.round((want - rec) * 100) / 100; if(add > 0) (got[k] = h).push({id: '', auto: 1, driver: k, amount: add});
   });
   var keys = Object.keys(per).sort(function(a, b){ return per[b].n - per[a].n; });
   return {per: per, got: got, keys: keys};
 }
 window.bpDrvAcc = {day: workDay, calc: calc, add: function(d, k, n){ return Promise.resolve(sb.from('driver_handovers').insert({day: d, driver: k === '—' ? '' : k, amount: n}).select()); }, del: function(id){ return Promise.resolve(sb.from('driver_handovers').delete().eq('id', id).select()); }, reload: function(){ var b = document.getElementById('bpDsBox'); if(b) load(b); }};
 function nm(k){ return k === '—' ? LL('Senza autista', 'من غير سواق') : window.bpDrApi ? bpDrApi.dn(k) : k.split('@')[0]; }
 async function load(box){
  if(busy) return; busy = true;
  box.innerHTML = '<div class="dr-empty">' + LL('Carico…', 'بيحمّل…') + '</div>';
  try{
   var R0 = await calc(day), per = R0.per, got = R0.got, keys = R0.keys;
   if(!keys.length){ box.innerHTML = '<div class="dr-empty">' + LL('Nessuna consegna in questa giornata', 'مفيش توصيلات في اليوم ده') + '</div>'; return; }
   var sum = {n: 0, cash: 0, got: 0};
   box.innerHTML = keys.map(function(k){
    var p = per[k], hs = got[k] || [], rec = hs.reduce(function(a, h){ return a + Number(h.amount || 0); }, 0), left = Math.round((p.cash - rec) * 100) / 100; sum.n += p.n; sum.cash += p.cash; sum.got += rec;
    return '<div class="ds-row"><div class="ds-h"><b>' + X(nm(k)) + '</b><span>' + p.n + LL(' consegne', ' توصيلة') + '</span></div>' +
     '<div class="ds-big">💵 ' + LL('Contanti da riconsegnare', 'كاش المفروض يسلّمه') + ' <b>' + X(eur(p.cash)) + '</b></div>' +
     '<div class="ds-sub">' + LL('Carta ', 'بطاقة ') + X(eur(p.card)) + LL(' · App ', ' · تطبيقات ') + X(eur(p.app)) + (p.dueN ? ' · <i>' + LL('Da pagare ', 'لسه ما اتدفعش ') + p.dueN + ' (' + X(eur(p.due)) + ')</i>' : '') + '</div>' +
     (p.open ? '<div class="ds-sub ds-warn">⏳ ' + p.open + LL(' ancora in corso', ' لسه في الطريق') + (p.cashOpen ? LL(' · contanti previsti ', ' · كاش متوقع ') + X(eur(p.cashOpen)) : '') + '</div>' : '') +
     hs.map(function(h){ if(h.auto) return '<div class="ds-h2"><span>✅ ' + LL('Riconsegnati (automatico)', 'اتورّد لوحده') + ' · <b>' + X(eur(h.amount)) + '</b></span></div>'; var t = new Date(h.created_at); return '<div class="ds-h2" data-amt="' + X(h.amount) + '" data-drv="' + X(h.driver || '') + '"><span>✅ ' + pad(t.getHours()) + ':' + pad(t.getMinutes()) + ' · <b>' + X(eur(Number(h.amount))) + '</b></span><button type="button" class="ds-clr" data-dc="' + X(h.id) + '" aria-label="' + LL('Annulla', 'تراجع') + '">↩️ ' + LL('Annulla', 'تراجع') + '</button></div>'; }).join('') +
     '<div class="ds-left ' + (left > 0 ? 'ds-bad' : 'ds-okc') + '">' + (left > 0 ? LL('Mancano ', 'فاضل عليه ') + X(eur(left)) : left < 0 ? LL('In più ', 'زيادة ليه ') + X(eur(-left)) : (rec > 0 ? LL('Tutto riconsegnato ✅', 'سلّم كله ✅') : LL('Ancora niente', 'لسه مفيش'))) + LL(' · ricevuti ', ' · استلمت ') + X(eur(rec)) + '</div>' +
     '<div class="ds-act"><button type="button" data-ds="' + X(k) + '" data-v="' + X(Math.max(left, 0) || (hs.some(function(h){ return h.auto; }) ? p.cash : 0)) + '">' + (hs.some(function(h){ return h.auto; }) ? '✏️ ' + LL('Ha dato meno? Scrivi quanto', 'سلّم أقل؟ اكتب كام') : '＋ ' + LL('Ricevuto', 'استلمت منه')) + '</button></div></div>';
   }).join('') + '<div class="ds-tot">' + LL('Da riconsegnare', 'المفروض') + ' <b>' + X(eur(sum.cash)) + '</b> · ' + LL('ricevuti', 'استلمت') + ' <b>' + X(eur(sum.got)) + '</b> · ' + LL('restano', 'الباقي') + ' <b>' + X(eur(Math.max(sum.cash - sum.got, 0))) + '</b></div>' +
   '<div class="ds-note">' + LL('Ogni «Ricevuto» è una consegna di contanti: puoi farne più d’una al giorno. Carta e App non contano.', 'كل «استلمت منه» = مرة سلّم فيها كاش، وممكن أكتر من مرة في اليوم. البطاقة والتطبيقات مش محسوبين.') + '</div>';
   try{ var ss = document.getElementById('bpDsSum'); if(ss) ss.textContent = '· ' + eur(Math.max(sum.cash - sum.got, 0)) + LL(' da riconsegnare', ' لسه ما اتسلمش'); }catch(e){}
  }catch(err){
   box.innerHTML = '<div class="dr-empty">⚠️ ' + LL('Ordini non leggibili', 'الأوردرات ما اتقرتش') + '<br><small>' + X((err && err.message) || 'errore') + '</small></div>';
  }finally{ busy = false; }
 }
 function mount(){
  if(ls('bp_drvsettle') === '0' || !isMgr()) return;
  var t = document.getElementById('driversTab'); if(!t || t.classList.contains('hidden') || t.offsetParent === null || document.getElementById(ID)) return;
  day = day || workDay();
  var c = document.createElement('div'); c.id = ID; c;
  c.innerHTML = '<details class="dr-det" id="bpDsDet"><summary>🧾 ' + LL('Conti degli autisti', 'حساب السواقين') + ' <span id="bpDsSum"></span></summary><div class="dr-st-h"><input type="date" id="bpDsDay" value="' + X(day) + '"></div><div id="bpDsBox"></div></details>';
  t.appendChild(c);
  var box = c.querySelector('#bpDsBox');
  c.querySelector('#bpDsDay').onchange = function(){ if(this.value){ day = this.value; load(box); } };
  c.onclick = function(e){
   var b = e.target.closest && e.target.closest('button'); if(!b) return;
   if(b.hasAttribute('data-ds')){
    var k = b.getAttribute('data-ds'), v = prompt(LL('Contanti ricevuti da ', 'استلمت كاش كام من ') + (nm(k)) + ' (€):', Number(b.getAttribute('data-v')).toFixed(2).replace('.', ','));
    if(v == null) return; var n = Math.round(Number(String(v).replace(',', '.')) * 100) / 100; if(!isFinite(n) || n <= 0) return alert(LL('Importo non valido', 'المبلغ مش مظبوط'));
    b.disabled = true;
    Promise.resolve(sb.from('driver_handovers').insert({day: day, driver: k === '—' ? '' : k, amount: n})).then(function(r){ if(r && r.error) alert(LL('Errore: ', 'حصل خطأ: ') + (r.error.message || r.error)); load(box); });
   }
   else if(b.hasAttribute('data-dc')){
    var row = b.closest('.ds-h2'), saved = {day: day, driver: row ? row.getAttribute('data-drv') : '', amount: Number(row ? row.getAttribute('data-amt') : 0)}; b.disabled = true;
    Promise.resolve(sb.from('driver_handovers').delete().eq('id', b.getAttribute('data-dc'))).then(function(r){
     if(r && r.error){ alert(LL('Errore: ', 'حصل خطأ: ') + (r.error.message || r.error)); load(box); return; }
     load(box);
     setTimeout(function(){
      var old = c.querySelector('.ds-snack'); if(old) old.remove();
      var sn = document.createElement('div'); sn.className = 'ds-snack'; sn.innerHTML = '<span>↩️ ' + X(eur(saved.amount)) + LL(' annullati', ' اتلغوا') + '</span><button type="button" data-rs="1">' + LL('Ripristina', 'رجّعهم') + '</button>'; c.appendChild(sn);
      var tm = setTimeout(function(){ sn.remove(); }, 12000);
      sn.querySelector('button').onclick = function(){ clearTimeout(tm); sn.remove(); Promise.resolve(sb.from('driver_handovers').insert(saved)).then(function(r2){ if(r2 && r2.error) alert(LL('Errore: ', 'حصل خطأ: ') + (r2.error.message || r2.error)); load(box); }); };
     }, 400);
    });
   }
  };
  load(box);
 }
 setInterval(function(){ try{ mount(); }catch(e){ console.warn('[bp] drvsettle', e); } }, 1000);
})();
