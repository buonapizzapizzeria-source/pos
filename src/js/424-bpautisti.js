/* ===== b38.477 · «السواقين» الجديدة (للمدير) =====
   الخريطة فوق وأزرارها أيقونات عليها، وتحتها صف لكل سواق: معاه إيه، آخر ظهور، وفاضل عليه كام. الدوسة تفتح ملفه (bpOrdSheet).
   مفيش حساب جديد: مين شايل من bpWho، الباقي من bpRestoSum، الكاش من bpDrvAcc.calc (363)، المكان من bpDrApi (177).
   الرجوع على الجهاز: localStorage.bp_dr_ui='0' */
(function(){
 'use strict';
 var D = document, W = window, R = D.documentElement; if(W.bpAutisti) return;
 try{ if(localStorage.getItem('bp_dr_ui') === '0') return; }catch(e){}
 function id(x){ return D.getElementById(x); }
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function eur(n){ return '<bdi class="eu">' + (Number(n) || 0).toFixed(2).replace('.', ',') + ' €</bdi>'; }
 function r2(n){ return Math.round(n * 100) / 100; }
 function set(el, h){ if(el && el.__h !== h){ el.__h = h; el.innerHTML = h; } }
 function toast(t, bad){ try{ bpFlash(t, bad); }catch(e){} }
 var A = null, aAt = 0, aBusy = false, aErr = false, PH = {}, phAt = 0;
 function api(){ return W.bpDrApi; }
 function me(){ try{ return bpDrv.me(); }catch(e){ return ''; } }
 function mgr(){ return W.BP_ROLE === 'manager'; }
 function shown(){ var t = id('driversTab'); return !!t && !t.classList.contains('hidden'); }
 function out(){ try{ return orders.filter(function(o){ return normStatus(o.status) === 'In consegna' && bpOrdSheet.h.kind(o) === 'd'; }); }catch(e){ return []; } }
 function carry(e){ if(e === '—') e = ''; return out().filter(function(o){ return bpWho(o) === e; }).sort(function(a, b){ return (a.route_pos == null ? 999 : +a.route_pos) - (b.route_pos == null ? 999 : +b.route_pos); }); }
 function pos(e){ return api().data().filter(function(d){ return String(d.email).toLowerCase() === e && d.lat != null; })[0]; }
 function live(e){ var d = pos(e), z = d ? Date.now() - new Date(d.updated_at).getTime() : null; return z == null || z > 6e5 ? {c: 'n', t: L('posizione spenta', 'مش مشارك مكانه')} : z > api().stale ? {c: 'o', t: L('visto ' + api().ago(z) + ' fa', 'آخر ظهور من ' + api().ago(z))} : {c: 'k', t: L('sulla mappa', 'ظاهر على الخريطة')}; }
 function acc(e){ var p = A && A.per[e]; if(!p) return null; var h = A.got[e] || [], rec = h.reduce(function(a, x){ return a + Number(x.amount || 0); }, 0); return {p: p, h: h, rec: rec, left: r2(p.cash - rec)}; }
 async function loadAcc(force){ if(!mgr() || aBusy || !W.bpDrvAcc || (!force && Date.now() - aAt < 60000)) return; aBusy = true; aAt = Date.now(); try{ var d = bpDrvAcc.day(), x = await bpDrvAcc.calc(d); x.day = d; A = x; aErr = false; }catch(e){ aErr = true; console.warn('[autisti]', e); } aBusy = false; paint(); var v = W.bpOrdSheet && bpOrdSheet.top(); if(v && v.dr) bpOrdSheet.draw(); }
 /* تليفونات السواقين: صف خاص في bp36_data */
 async function loadPh(){ if(phAt) return; phAt = 1; try{ var r = await sb.from('bp36_data').select('data').eq('key', 'driver_phones').maybeSingle(); if(r.data && r.data.data) PH = r.data.data; }catch(e){ phAt = 0; } }
 function people(){ var m = {}, o = []; function add(e){ e = String(e || '').toLowerCase(); if(e && e !== '—' && !m[e]){ m[e] = 1; o.push(e); } } api().data().forEach(function(d){ if(d.active && live(String(d.email).toLowerCase()).c !== 'n') add(d.email); }); out().forEach(function(x){ add(bpWho(x)); }); if(A) A.keys.forEach(add); o = o.sort(function(a, b){ return carry(b).length - carry(a).length || api().dn(a).localeCompare(api().dn(b)); }); var z = acc('—'); if(carry('—').length || (z && z.left > 0)) o.push('—'); return o; }
 function name(e){ if(e === '—') return L('Senza autista', 'من غير سواق'); return e === me() ? L('Io', 'أنا') + ' (' + api().dn(e) + ')' : api().dn(e); }
 function row(e){
  var c = carry(e), v = live(e), a = acc(e), n = c.map(function(o){ return String(o.customer_name || '#' + o.id).trim().split(/\s+/)[0]; });
  return '<button type="button" class="dq-r' + (e === '—' ? ' x' : '') + '" data-dq="' + E(e) + '"><i class="' + v.c + '">' + (e === '—' ? '❔' : '🛵') + '</i><span><b>' + bd(name(e)) + '</b><small>' + (e === '—' ? c.length + ' ' + L('in consegna · ', 'في الطريق · ') + (a ? a.p.n : 0) + ' ' + L('consegnate', 'اتسلّموا') : c.length ? L('porta ', 'معاه ') + c.length + ': ' + bd(n.slice(0, 3).join(', ') + (n.length > 3 ? '…' : '')) : L('nessuna consegna adesso', 'مفيش معاه حاجة دلوقتي')) + '</small><small class="s-' + v.c + '">' + (e === '—' ? L('partiti senza un nome', 'خرجوا من غير اسم') : v.t) + '</small></span>' + (a ? '<em class="' + (a.left > 0 ? 'w' : '') + '">' + (a.left > 0 ? '<small>' + L('deve dare', 'فاضل عليه') + '</small>' + eur(a.left) : a.p.cash || a.rec ? '✅' : '') + '</em>' : '') + '<u>›</u></button>';
 }
 function paint(){
  var t = id('driversTab'), on = mgr() && !!t && !!api() && !!W.bpOrdSheet && !!W.bpWho; R.classList.toggle('bp-dq', on); if(!on || !shown()) return;
  var b = id('bpDq'); if(!b){ b = D.createElement('div'); b.id = 'bpDq'; b.className = 'no-print'; b.setAttribute('data-noar', '1'); t.insertBefore(b, id('drList')); b.addEventListener('click', tap); }
  b.dir = L('ltr', 'rtl'); var l = people(), tot = l.reduce(function(s, e){ var a = acc(e); return s + (a ? Math.max(0, a.left) : 0); }, 0);
  set(b, '<div class="dq-h"><b>🛵 ' + L('Autisti', 'السواقين') + '</b>' + (tot ? '<span>' + L('da ricevere ', 'لسه تستلم ') + eur(tot) + '</span>' : '') + '<button type="button" data-dq=":r" aria-label="' + L('Aggiorna', 'تحديث') + '">↻</button></div>' + (l.length ? l.map(row).join('') : '<p>' + L('Nessuno in giro adesso.', 'محدش برّه دلوقتي.') + '</p>') + (aErr ? '<p>⚠️ ' + L('Conti non aggiornati: controlla la rete.', 'الحساب ما اتحدّثش: اتأكد من النت.') + '</p>' : ''));
  tools();
 }
 /* أزرار الخريطة: أيقونة بس، والاسم للقارئ */
 function tools(){ [].forEach.call(D.querySelectorAll('#drTools button'), function(b){ var s = b.querySelector('span'), t = (s || b).textContent; if(t && b.getAttribute('aria-label') !== t){ b.setAttribute('aria-label', t); b.title = t; } }); }
 function oRow(o){ var h = bpOrdSheet.h, p = h.payk(o); return '<button type="button" class="sx-r k-d" data-os-a="go" data-v="' + E(o.id) + '"><span class="t"><b>' + (o.route_pos != null ? o.route_pos + '°' : '🛵') + '</b><small>#' + E(o.id) + '</small></span><span class="m"><b>' + bd(bpNm(o, true)) + '</b><small>📍 ' + bd(String(o.address || '').split(',')[0]) + '</small></span><span class="e"><b>' + eur(o.total) + '</b><small>' + (h.paid(o) ? '✅' : h.PI[p]) + '</small></span></button>'; }
 function hd(t, s){ return '<div class="ti0"><b>' + t + '</b><small>' + s + '</small></div>'; }
 function view(v){
  var e = v.e, c = carry(e), a = acc(e), d = pos(e), ph = PH[e] || '', T = function(x, i, t, cl){ return '<button type="button" class="ti ' + (cl || '') + '" data-os-a="' + x + '"><i>' + i + '</i><b>' + t + '</b></button>'; };
  var h = e === '—' ? '' : '<div class="tg">' + (ph ? '<a class="ti g" href="tel:' + E(ph) + '"><i>📞</i><b>' + L('Chiama', 'اتصل') + '</b></a>' : T('dqp', '📞', L('Metti numero', 'حط رقمه'))) + (d ? '<a class="ti" target="_blank" rel="noopener" href="https://www.google.com/maps?q=' + d.lat + ',' + d.lng + '"><i>📍</i><b>' + L('Dov’è', 'هو فين') + '</b></a>' : '') + (W.bpSquillo ? T('dqs', '📣', L('Fallo squillare', 'رن عليه')) : '') + T('dqn', '✏️', L('Nome', 'الاسم')) + (ph ? T('dqp', '🔢', L('Cambia numero', 'غيّر الرقم')) : '') + '</div>';
  h += '<h4 class="hh4">🛵 ' + L('Con sé adesso', 'معاه دلوقتي') + ' (' + c.length + ')</h4>' + (c.length ? c.map(oRow).join('') + (W.bpRestoSum ? bpRestoSum(c) : '') + (W.bpRotta && e !== '—' ? bpRotta.bar(c.map(function(o){ return o.id; }), {who: e}) + '<div class="tg">' + T('dqw', '💬', L('Giro su WhatsApp', 'الجيرو واتساب')) + T('dqg', '🔄', L('Sposta consegne', 'انقل التوصيلات')) + '</div>' : '') : '<p class="mu">' + L('Nessuna consegna.', 'مفيش توصيلات.') + '</p>');
  if(!A) return [hd(bd(name(e)), e === '—' ? '' : live(e).t), h + '<p class="mu">' + (aErr ? '⚠️ ' + L('Conto non caricato: controlla la rete.', 'الحساب ما اتحمّلش: اتأكد من النت.') : L('Carico il conto…', 'بجيب حسابه…')) + '</p>'];
  a = a || {p: {n: 0, cash: 0, card: 0, app: 0, dueN: 0, due: 0, open: 0, cashOpen: 0}, h: [], rec: 0, left: 0};
  h += '<h4 class="hh4">🧾 ' + L('Conto di oggi', 'حساب النهارده') + '</h4><div class="kp"><div><b>' + a.p.n + '</b><small>' + L('consegnate', 'وصّلهم') + '</small></div><div><b>' + eur(a.p.cash) + '</b><small>' + L('contanti presi', 'كاش قبضه') + '</small></div><div><b>' + eur(a.rec) + '</b><small>' + L('già dati', 'سلّمهم') + '</small></div></div>' +
   (a.p.card || a.p.app || a.p.dueN || a.p.cashOpen ? '<p class="mu">' + [a.p.card ? '💳 ' + eur(a.p.card) : '', a.p.app ? '📲 ' + eur(a.p.app) : '', a.p.dueN ? '🕓 ' + L('da pagare ', 'لسه ما اتدفعش ') + eur(a.p.due) : '', a.p.cashOpen ? '⏳ ' + L('contanti in arrivo ', 'كاش جاي ') + eur(a.p.cashOpen) : ''].filter(Boolean).join(' · ') + '</p>' : '') +
   '<div class="big ' + (a.left > 0 ? 'dq-w' : '') + '">' + (a.left > 0 ? eur(a.left) + '<small>' + L('deve ancora darti', 'فاضل عليه يسلّمك') + '</small>' : a.left < 0 ? eur(-a.left) + '<small>' + L('ti ha dato in più', 'سلّمك زيادة') + '</small>' : '✅<small>' + L('conto in pari', 'الحساب مظبوط') + '</small>') + '</div>' +
   '<div class="dq-g"><label>' + L('Ricevo in contanti', 'استلمت كاش') + '<input type="text" inputmode="decimal" id="dqAmt" data-nomic value="' + (a.left > 0 ? a.left.toFixed(2).replace('.', ',') : '') + '" placeholder="0,00"></label><button type="button" class="go" data-os-a="dqa">✓ ' + L('Ricevuto', 'استلمت') + '</button></div>' +
   a.h.map(function(x){ if(x.auto) return '<div class="dq-l"><span>✅ ' + L('Riconsegnati (automatico)', 'اتورّد لوحده') + ' · <b>' + eur(x.amount) + '</b></span></div>'; return '<div class="dq-l"><span>✅ <bdi>' + new Date(x.created_at).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}) + '</bdi> · <b>' + eur(x.amount) + '</b></span><button type="button" data-os-a="dqd" data-v="' + E(x.id) + '">↩ ' + L('Annulla', 'تراجع') + '</button></div>'; }).join('') + '<button type="button" class="li" data-os-a="dqo"><i>📅</i><span><b>' + L('Altri giorni', 'أيام تانية') + '</b><small>' + L('conti e tempi di consegna', 'الحسابات ووقت التوصيل') + '</small></span></button>';
  return [hd(bd(name(e)), e === '—' ? '' : live(e).t), h];
 }
 async function act(p, b, okT){ b.disabled = true; try{ var r = await p; if(r.error) throw r.error; if(!r.data || !r.data.length) throw new Error('0'); toast('✅ ' + okT); try{ bpDrvAcc.reload(); }catch(e){} await loadAcc(true); }catch(x){ console.warn('[autisti]', x); toast(L('Non salvato: riprova', 'ما اتحفظش: جرّب تاني'), true); } b.disabled = false; }
 function vtap(a, x, b, v){
  var e = v.e; if(a === 'dqs') return bpSquillo.open(e);
  if(a === 'dqa'){ var n = r2(Number(String(id('dqAmt').value).replace(/\s|€/g, '').replace(',', '.'))); if(!(n > 0)) return toast(L('Scrivi l’importo', 'اكتب المبلغ'), true); if(aBusy) return; act(bpDrvAcc.add(A.day, e, n), b, L('Ricevuti ', 'استلمت ') + n.toFixed(2).replace('.', ',') + ' €'); }
  else if(a === 'dqd'){ if(confirm(L('Annullare questa consegna di contanti?', 'تلغي استلام المبلغ ده؟'))) act(bpDrvAcc.del(x), b, L('Annullato', 'اتلغى')); }
  else if(a === 'dqn'){ bpScrivi({t: L('Nome da mostrare', 'الاسم اللي يظهر'), v: api().dn(e)}).then(function(m){ if(m != null){ api().dnSet(e, m); bpOrdSheet.draw(); paint(); } }); }
  else if(a === 'dqp') phone(e);
  else if(a === 'dqw') bpRotta.wa(e);
  else if(a === 'dqg') bpGiro2.open();
  else if(a === 'dqo'){ bpOrdSheet.close(); var q = id('bpDsDet'); if(q){ q.open = true; q.scrollIntoView({behavior: 'smooth', block: 'start'}); } }
  else return false;
 }
 async function phone(e){
  var t = await bpScrivi({t: L('Numero di telefono di ', 'رقم تليفون ') + api().dn(e), v: PH[e] || '', tel: 1, max: 20}); if(t == null) return; t = t.replace(/[^\d+]/g, ''); if(t && t.replace(/\D/g, '').length < 8) return toast(L('Numero non valido', 'الرقم مش مظبوط'), true);
  try{ var g = await sb.from('bp36_data').select('data').eq('key', 'driver_phones').maybeSingle(); if(g.error) throw g.error; var n = Object.assign({}, g.data && g.data.data); if(t) n[e] = t; else delete n[e]; var r = await sb.from('bp36_data').upsert({key: 'driver_phones', data: n, updated_at: new Date().toISOString()}).select('key'); if(r.error || !r.data || !r.data.length) throw r.error || 0; PH = n; toast('✅ ' + L('Salvato', 'اتحفظ')); bpOrdSheet.draw(); }catch(x){ console.warn('[autisti]', x); toast(L('Non salvato: riprova', 'ما اتحفظش: جرّب تاني'), true); }
 }
 function open(e){ if(e !== '—') api().focus(e); loadAcc(); bpOrdSheet.push({v: 'x', dr: 1, e: e, html: view, tap: vtap}); }
 function tap(ev){
  var b = ev.target.closest('[data-dq]'); if(!b) return; var a = b.getAttribute('data-dq'); try{ navigator.vibrate && navigator.vibrate(8); }catch(e){}
  if(a === ':r'){ api().load(); loadAcc(true); } else open(a);
 }
 W.bpDrHook = function(){ loadPh(); loadAcc(); paint(); };
 (window.__bpNow = window.__bpNow || []).push([/^drivers$/, paint]); /* b38.497: يترسم في نفس لحظة فتح القسم */
 W.bpAutisti = {open: open, paint: paint};
 setInterval(function(){ if(!D.hidden && shown()) paint(); }, 3000);
})();
