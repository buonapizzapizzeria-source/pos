/* ===== b38.518 · ميعاد واحد للكل + قبل ما تقفل الكاسا =====
   1) «قول للزبون 20:25» فوق زراير السلة، من bpPiano.promise (293). 2) أوردر هيتأخر: رسالة واتساب جاهزة، وميعاد الأوردر بيتغيّر معاها (bpTardi).
   3) اختصارات خطوة «قفل» في الكاسا: اليوميات (475) والعجين (402). مفيش حفظ جديد هنا غير ميعاد الأوردر. */
(function(){
 'use strict';
 var W = window, D = document, R = D.documentElement; if(W.bpMiaad) return;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function id(x){ return D.getElementById(x); }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function pad(n){ return (n < 10 ? '0' : '') + n; } function hm(t){ var d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
 function bt(s){ return '<bdi dir="ltr">' + s + '</bdi>'; }
 function mt(n){ n = Math.round(n); return n < 60 ? n + L(' min', ' د') : Math.floor(n / 60) + 'h' + pad(n % 60); }
 function toast(m, b){ try{ ssToast(m, b); }catch(e){ try{ bpFlash(m, b); }catch(x){} } }
 /* ---------- 1) السلة ---------- */
 function items(){ var a = []; try{ cart.forEach(function(x){ a.push({product_name: x.name, size: x.size || '', quantity: x.qty}); }); }catch(e){} return a; }
 function now(){ if(!W.bpPiano || !bpPiano.promise || !W.__ov || (W.bpAperto && !bpAperto.at(Date.now()))) return null; var d0 = new Date(); d0.setHours(0, 0, 0, 0); if(__ov.selDay() !== d0.getTime()) return null; try{ return bpPiano.promise({items: items(), deliv: __ov.isDom(), skip: __ov.editingId()}); }catch(e){ console.warn('[miaad]', e); return null; } }
 function setT(t){ var h = id('deliveryHour'), m = id('deliveryMinute'), hh = hm(t).split(':'); if(!h || !m || ![].some.call(h.options, function(o){ return o.value === hh[0]; })) return false; h.value = hh[0]; try{ onTimeHourChange(); }catch(e){} if(![].some.call(m.options, function(o){ return o.value === hh[1]; })){ var o = D.createElement('option'); o.value = hh[1]; o.textContent = ':' + hh[1]; m.appendChild(o); } m.value = hh[1]; try{ refreshTimeBtn(); }catch(e){} [h, m].forEach(function(x){ x.dispatchEvent(new Event('change', {bubbles: true})); }); try{ bpCartX.paint(); }catch(e){} return true; }
 var last = '';
 function strip(){
  var f = id('p64Foot'), b = id('bpDi'), P = null; if(!f || !W.__pz || D.hidden) return; try{ if(cart.size) P = now(); }catch(e){}
  if(!P){ if(b && !b.hidden){ b.hidden = true; last = ''; } return; }
  if(!b || !b.isConnected){ b = D.createElement('button'); b.type = 'button'; b.id = 'bpDi'; b.className = 'no-print'; b.setAttribute('data-noar', '1'); b.onclick = function(){ var t = Number(b.dataset.t); if(!t) return; try{ navigator.vibrate && navigator.vibrate([10, 30, 14]); }catch(e){} if(b.classList.contains('ok')) return void openTimePicker(); setT(t); last = ''; strip(); }; var dk = id('cxDock'); f.insertBefore(b, dk && dk.parentNode === f ? dk : f.firstChild); last = ''; }
  var s = __ov.selTime(), m = /^(\d\d):(\d\d)$/.exec(s), st = null; if(m){ var d = new Date(); d.setHours(+m[1], +m[2], 0, 0); st = d.getTime(); }
  var k = !m ? 'say' : st < P.t - 60000 ? 'bad' : 'ok', h = k === 'say' ? '<i>🗣</i><span>' + L('Di’ al cliente ', 'قول للزبون ') + '<b>' + bt(P.hh) + '</b><small>' + L('tra ', 'بعد ') + mt(P.min) + (P.solo ? ' · ' + L('una persona sola in cucina', 'جوه واحد بس') : P.ahead ? ' · ' + P.ahead + ' ' + L(P.ahead === 1 ? 'ordine prima' : 'ordini in coda', 'أوردر في الدور') : '') + '</small></span><u>' + L('Metti', 'ثبّته') + '</u>' : k === 'bad' ? '<i>⚠️</i><span>' + bt(s) + ' ' + L('non ce la fa. Di’ ', 'مش هيلحق. قول له ') + '<b>' + bt(P.hh) + '</b></span><u>' + L('Cambia', 'غيّره') + '</u>' : '<i>✓</i><span>' + bt(s) + ' ' + L('va bene', 'هيلحق') + '</span>';
  b.dataset.t = P.t; b.hidden = false; if(last === k + h && b.innerHTML) return; last = k + h; b.dir = L('ltr', 'rtl'); b.className = 'no-print ' + k; b.innerHTML = h;
 }
 var tk = 0; function soon(){ clearTimeout(tk); tk = setTimeout(strip, 250); }
 try{ var rc = renderCart; if(typeof rc === 'function'){ var w = function(){ var r = rc.apply(this, arguments); soon(); return r; }; W.renderCart = w; try{ renderCart = w; }catch(e){} } }catch(e){}
 D.addEventListener('change', function(e){ if(e.target && /^(deliveryHour|deliveryMinute|type|orderIsScheduled|orderScheduledDate)$/.test(e.target.id)) soon(); }); W.addEventListener('bplang', function(){ last = ''; soon(); }); setInterval(strip, 7000);

 /* ---------- 1ب) نفس الميعاد لصفحة الأونلاين: صف prt_eta (وقت بس). جهاز واحد بيكتب كل دقيقة، والباقي بيسكت لو لقاه جديد ---------- */
 function etaDoc(){
  var pz = [{product_name: 'Margherita', quantity: 2}], a = bpPiano.promise({items: pz}), b = bpPiano.promise({items: pz, deliv: true}); if(!a || !b) return null;
  var f = [], n = new Date(), d0 = new Date(); d0.setHours(0, 0, 0, 0); try{ var m = __ov.load(d0.getTime(), null), t = Math.ceil(n.getTime() / 9e5) * 9e5; for(var i = 0; i < 28; i++, t += 9e5){ var s = __ov.slotOf(t); if(((m[s] || {}).n || 0) + 2 > __ov.cap(s)) f.push(hm(t)); } }catch(e){}
  /* الأونلاين لسه هيتأكد: أقل حاجة 20 دقيقة للاستلام و25 للتوصيل */
  var g = function(x, k){ return hm(Math.ceil(Math.max(x.t, n.getTime() + k * 6e4) / 3e5) * 3e5); }; return {pickup: g(a, 20), delivery: g(b, 25), full: f};
 }
 async function etaPush(){
  if(D.hidden || !navigator.onLine || !/^(manager|cashier)$/.test(W.BP_ROLE || '') || typeof sb === 'undefined' || !sb || !W.bpPiano || !W.__ov || (W.bpAperto && !bpAperto.at(Date.now()))) return;
  try{ var r = await sb.from('bp36_data').select('updated_at').eq('key', 'prt_eta').maybeSingle(); if(r.error || r.data && Date.now() - new Date(r.data.updated_at).getTime() < 50000) return; var x = etaDoc(); if(!x) return; r = await sb.from('bp36_data').upsert({key: 'prt_eta', data: x, updated_at: new Date().toISOString()}); if(r.error) console.warn('[eta]', r.error.message); }catch(e){ console.warn('[eta]', e); }
 }
 setTimeout(etaPush, 9000); setInterval(etaPush, 60000 + Math.floor(Math.random() * 4000));

 /* ---------- 2) هيتأخر: رسالة وميعاد جديد ---------- */
 var T = null;
 function find(i){ try{ return orders.filter(function(o){ return String(o.id) === String(i); })[0]; }catch(e){ return null; } }
 function msg(){ var o = T.o, n = String(o.customer_name || '').replace(/\s*\(.*\)\s*$/, '').trim(), dl = /consegna|domicilio/i.test(o.order_type || ''), u = ''; try{ u = trackingUrl(o); if(u && isPrivateUrl(u)) u = ''; }catch(e){} return 'Ciao' + (n ? ' ' + n : '') + '! ' + (dl ? 'Il tuo ordine arriverà' : 'Il tuo ordine sarà pronto') + ' verso le *' + hm(T.t) + '*' + (T.old ? ' (invece delle ' + T.old + ')' : '') + '.\nScusaci per l’attesa, lo stiamo preparando 🙏' + (u ? '\n\nSeguilo qui: ' + u : '') + '\n\n' + bpBrandName() + ' 🍕'; }
 function lHtml(){ var o = T.o; return ['<div class="ti0"><b>⏰ ' + L('Avvisa del ritardo', 'بلّغ الزبون بالتأخير') + '</b><small><bdi>' + E(o.customer_name || '') + '</bdi> · #' + E(o.id) + '</small></div>', '<div class="ch" data-noar="1"><div class="tr-t"><button type="button" data-os-a="tr-m" data-v="-5">−5</button><div><small>' + L('nuovo orario', 'الميعاد الجديد') + '</small><b>' + bt(hm(T.t)) + '</b>' + (T.old ? '<s>' + bt(T.old) + '</s>' : '') + '</div><button type="button" data-os-a="tr-m" data-v="5">+5</button></div>' + (o.phone ? '<p class="tr-p" dir="ltr">' + E(msg()).replace(/\n/g, '<br>') + '</p><button type="button" class="ch-b" data-os-a="tr-s">💬 ' + L('Apri WhatsApp e cambia l’orario', 'افتح واتساب وغيّر الميعاد') + '</button><a class="tr-c" href="tel:' + E(o.phone) + '">📞 ' + L('Chiama', 'اتصل بيه') + '</a>' : '<p class="ch-w">' + L('Questo ordine non ha un telefono.', 'الأوردر ده من غير رقم تليفون.') + '</p>') + '<button type="button" class="ch-b l" data-os-a="tr-o">🕒 ' + L('Cambia solo l’orario', 'غيّر الميعاد بس') + '</button></div>']; }
 async function save(){
  var o = T.o, v = '[⏰ ' + hm(T.t) + ']', n = String(o.notes || ''), nn = /\[⏰[^\]]*\]/.test(n) ? n.replace(/\[⏰[^\]]*\]/, v) : (v + ' ' + n).trim(), up = {notes: nn}; if(o.is_scheduled && o.scheduled_at) up.scheduled_at = new Date(T.t).toISOString();
  try{ var r = await sb.from('orders').update(up).eq('id', o.id).select('id'); if(r.error) throw r.error; if(!(r.data || []).length) throw new Error(L('ordine non trovato', 'الأوردر مش موجود')); Object.assign(o, up); toast('🕒 #' + o.id + ' → ' + hm(T.t)); try{ bpPnApi.paint(); }catch(e){} try{ loadOrders(); }catch(e){} return true; }catch(e){ toast(L('Orario non cambiato: ', 'الميعاد ما اتغيّرش: ') + ((e && e.message) || e), true); return false; }
 }
 function late(i, est){
  var o = find(i); if(!o || !W.bpOrdSheet) return; var r = null; try{ r = bpPiano.plan().rows.filter(function(x){ return String(x.id) === String(i); })[0]; }catch(e){} var d = new Date(), old = ''; d.setHours(0, 0, 0, 0); var m = Math.ceil((est || (r && r.est) || d.getHours() * 60) / 5) * 5; try{ old = splitTimeAndNotes(o.notes).time || ''; }catch(e){} T = {o: o, t: d.getTime() + m * 60000, old: /^\d/.test(old) ? old : ''};
  bpOrdSheet.push({v: 'x', html: lHtml, tap: function(a, v){ if(String(a).slice(0, 3) !== 'tr-') return false; if(a === 'tr-m'){ T.t = Math.max(Date.now(), T.t + v * 60000); return bpOrdSheet.draw(); } if(a === 'tr-s') W.open('https://wa.me/' + waPhone(T.o.phone) + '?text=' + encodeURIComponent(msg()), '_blank'); bpOrdSheet.close(); save(); }});
 }
 D.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-late]'); if(!b) return; e.preventDefault(); e.stopPropagation(); late(b.getAttribute('data-late')); }, true);
 W.bpTardi = {open: late};

 /* ---------- 3) قبل ما تقفل ---------- */
 var C = {d: '', at: 0, w: null, i: null}, ld = false;
 function wDay(){ var d = new Date(), n = 6; try{ n = Number(bp36.cfg().nightEnd) || 6; }catch(e){} d.setHours(d.getHours() - (n >= 1 && n <= 12 ? n : 6)); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
 function see(){ try{ return !!(W.bpPaghe && W.bpAttApi && bpAttApi.canSee()); }catch(e){ return false; } }
 async function fetchC(d){ if(ld) return; ld = true; var w = null, i = null; try{ if(see()) w = await bpPaghe.status(d); }catch(e){ w = null; } try{ if(W.bpCheck && d === wDay()){ var o = await bpCheck.doughFor(d); i = Object.keys(o).reduce(function(n, k){ return n + o[k]; }, 0); } }catch(e){} C = {d: d, at: Date.now(), w: w, i: i}; ld = false; try{ bpCassa2.paint(); }catch(e){} }
 function rows(z){
  var d = z.date, h = '', f = C.d === d, a = L('M9 5l7 7-7 7', 'M15 5l-7 7 7 7'), ar = '<u><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + a + '"/></svg></u>'; if(!f || Date.now() - C.at > 45000) setTimeout(function(){ fetchC(d); }, 0);
  if(see()) h += '<button type="button" class="r' + (f && C.w && !C.w.n ? ' w' : '') + '" data-qc="pg"><i>👷</i><span><b>' + L('Paghe del giorno', 'يوميات الموظفين') + '</b><small>' + (!f || !C.w ? L('tocca per segnare', 'دوس وسجّل') : C.w.n ? '✓ <bdi>' + E(C.w.who.join(', ')) + '</bdi>' : L('nessuno segnato', 'لسه محدش اتسجل')) + '</small></span><strong>' + (f && C.w && C.w.n ? '<bdi class="eu" dir="ltr">' + String(C.w.sum).replace('.', ',') + ' €</bdi>' : '') + '</strong>' + ar + '</button>';
  if(W.bpCheck && d === wDay()) h += '<button type="button" class="r' + (f && !C.i ? ' w' : '') + '" data-qc="im"><i>🫓</i><span><b>' + L('Impasto', 'العجين') + '</b><small>' + (f && C.i ? '✓ ' + L('panetti fatti oggi', 'بالينات اتعجنت النهارده') : L('non ancora scritto', 'لسه ما اتكتبش')) + '</small></span><strong>' + (f && C.i ? Math.round(C.i * 10) / 10 : '') + '</strong>' + ar + '</button>';
  return h ? '<div class="cd qc"><h3>⚡ ' + L('Prima di chiudere', 'قبل ما تقفل') + '</h3>' + h + '</div>' : '';
 }
 D.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-qc]'); if(!b) return; try{ navigator.vibrate && navigator.vibrate(10); }catch(x){} if(b.getAttribute('data-qc') === 'pg'){ var z = null; try{ z = bpCsState(); }catch(x){} bpPaghe.open(z && z.date); } else { bpCheck.open('pizza', 'dough'); var t = setInterval(function(){ if(!id('bpCk')){ clearInterval(t); C.at = 0; try{ bpCassa2.paint(); }catch(x){} setTimeout(function(){ C.at = 0; fetchC(wDay()); }, 900); } }, 500); } });
 W.bpChiusura = {rows: rows, dirty: function(){ C.at = 0; var z = null; try{ z = bpCsState(); }catch(e){} if(R.classList.contains('bp-ca') && z) fetchC(z.date); }};
 W.bpMiaad = {strip: strip, now: now, eta: etaDoc, push: etaPush};
})();
