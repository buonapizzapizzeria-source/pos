/* ===== b38.521 · «أنا تحت»: السواق ينادي زبون التوصيل والزبون يرد =====
   مفيش زرار جديد: نفس «Sono qui / أنا تحت» في وضع العربية وشريط التوصيل والأمر الصوتي. بدل الرسالة على طول: تليفون الزبون يرن (track.html + إشعار أندرويد)،
   والرد يظهر هنا (نازل / دقيقتين / رن الجرس). الرسالة والاتصال جنبهم دايماً، وبيكبروا لو مفيش رد.
   القاعدة: sql/door_01.sql (order_door، bp_door_call). من غيرها الزرار بيفضل زي الأول. */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpDoor) return;
 var ok = null, V = null, S = {}, T = 0, CA = {};
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function X(){ return W.bpCarX; }
 function find(i){ try{ return orders.filter(function(o){ return String(o.id) === String(i); })[0]; }catch(e){ return null; } }
 function role(){ return /^(manager|cashier|driver)$/.test(String(W.BP_ROLE || '')); }
 function base(o){ return !!(o && W.bpOrdSheet && role() && X() && o.order_type === 'Consegna'); }
 function why(o){ var s = X().stOf(o); return !navigator.onLine ? 'net' : !/^\d+$/.test(String(o.id)) || !o.track_token ? 'tok' : s === 'Completato' || s === 'Annullato' ? 'fin' : s !== 'In consegna' ? 'out' : ok === false ? 'db' : ''; }
 function can(o){ return !!(ok && o && navigator.onLine && W.bpOrdSheet && role() && /^\d+$/.test(String(o.id)) && X() && X().stOf(o) === 'In consegna' && o.order_type === 'Consegna' && o.track_token); }
 async function probe(){ if(ok !== null || !role() || typeof sb === 'undefined' || !navigator.onLine) return; try{ var r = await sb.rpc('bp_door_track', {p_token: 'x'}); if(!r.error) ok = true; else if(/PGRST202|42883|not find/i.test(String(r.error.code || '') + r.error.message)) ok = false; }catch(e){} }
 var RP = {scendo: ['🏃', 'Sta scendendo', 'نازل', 'sta scendendo'], due: ['⏱️', 'Arriva tra 2 minuti', 'دقيقتين وجاي', 'arriva tra due minuti'], suona: ['🔔', 'Suona il campanello', 'رن الجرس', 'dice di suonare il campanello']};
 function nm(o){ return o.customer_name || o.phone || '#' + o.id; }
 function draw(){ if(V && W.bpOrdSheet && bpOrdSheet.top() === V) bpOrdSheet.draw(); }
 function secs(){ return Math.max(0, Math.round((Date.now() - S.at) / 1000)); }
 function dayN(o){ try{ return bpDayTag(o); }catch(e){ return null; } }
 /* b38.531: الأوردر لسه ما خرجش: نقول السبب ونسأل، بدل ما يفتح واتساب من غير ما تطلبه */
 function htmlNo(){
  var o = find(S.id) || S.o, w = S.no, y = dayN(o), tel = String(o.phone || '').replace(/[^\d+]/g, ''), t = {net: ['📴', 'Sei senza internet', 'مفيش نت دلوقتي', 'Per far squillare il telefono serve la connessione.', 'الجرس محتاج نت.'], tok: ['⏳', 'Ordine non ancora sincronizzato', 'الأوردر لسه ما اتزامنش', 'Riprova tra un attimo.', 'جرّب تاني بعد لحظة.'], fin: ['🏁', 'Ordine già chiuso', 'الأوردر اتقفل خلاص', 'Non squilla più.', 'الجرس بيقف بعد التسليم.'], db: ['⚠️', 'Squillo non disponibile', 'الجرس مش متاح', 'Usa messaggio o chiamata.', 'استعمل الرسالة أو الاتصال.'], out: ['🔔', 'Squilla solo quando l’ordine è in viaggio', 'الجرس بيرن بس لما الأوردر يخرج', y ? 'È prenotato per ' + y.g + ' ' + y.d + ': ora non è ancora partito.' : 'Ora è «' + X().stOf(o) + '».', y ? 'ده محجوز ليوم ' + y.ar + ' <bdi>' + y.d + '</bdi>، ولسه ما خرجش.' : 'الأوردر لسه ما خرجش من المحل.']}[w];
  return ['<b>🔔 ' + L('Sono qui da ', 'أنا تحت عند ') + '<bdi>' + E(nm(o)) + '</bdi></b>', '<div class="ch dr"><div class="dr-s no" role="status"><i>' + t[0] + '</i><b>' + L(t[1], t[2]) + '</b><small>' + L(E(t[3]), t[4]) + '</small></div>' + (w === 'out' ? '<button type="button" class="ch-b" data-os-a="dr-go">🛵 ' + (y ? L('Prova adesso: parti e fai squillare', 'جرّبها دلوقتي: خرّجه ورن') : L('Sono partito: fai squillare', 'خرجت خلاص: رن عليه')) + '</button><p class="mu">' + L('Segna l’ordine «In consegna». Se era una prova, dopo lo rimetti com’era con un tocco.', 'هيتسجل «في الطريق». لو كانت تجربة، ترجّعه زي ما كان بدوسة بعدها.') + '</p>' : '') + (tel ? '<div class="dr-g"><a href="' + E(X().smsUrl(o, 'here')) + '" data-dr="msg"' + (X().ch() === 'wa' ? ' target="_blank" rel="noopener"' : '') + '><i>💬</i>' + L('Mandagli un messaggio', 'ابعتله رسالة') + '</a><a href="tel:' + E(tel) + '"><i>📞</i>' + L('Chiama', 'اتصل') + '</a></div>' : '') + '</div>'];
 }
 function html(){
  if(S.no) return htmlNo();
  var o = find(S.id) || S.o, tel = String(o.phone || '').replace(/[^\d+]/g, ''), r = S.reply && RP[S.reply], s = S.at ? secs() : 0, quiet = !r && !S.wait && (S.err || !S.push || s >= 25), h = '<div class="ch dr">';
  h += '<div class="dr-s ' + (r ? 'ok' : quiet ? 'no' : 'on') + '" role="status"><i>' + (r ? r[0] : S.err ? '⚠️' : '📳') + '</i><b>' + (r ? L(r[1], r[2]) : S.wait ? L('Chiamo…', 'بنادي…') : S.err ? S.err : S.push ? L('Gli squilla il telefono', 'تليفونه بيرن') : L('Chiamato sulla sua pagina', 'ناديته على صفحة التتبع')) + '</b><small id="drT">' + sub(r, s) + '</small></div>';
  h += '<div class="dr-g' + (quiet ? ' hot' : '') + '">' + (tel ? '<a href="' + E(X().smsUrl(o, 'here')) + '" data-dr="msg"' + (X().ch() === 'wa' ? ' target="_blank" rel="noopener"' : '') + '><i>💬</i>' + L('Mandagli «Sono qui»', 'ابعتله «أنا تحت»') + '</a><a href="tel:' + E(tel) + '"><i>📞</i>' + L('Chiama', 'اتصل') + '</a>' : '<p class="ch-w">' + L('Manca il telefono del cliente.', 'رقم الزبون مش مكتوب.') + '</p>') + '</div>';
  h += '<button type="button" class="ch-b" data-os-a="dr-ok">✓ ' + L('Consegnato', 'تم التسليم') + '</button><button type="button" class="ch-b z" id="drR" data-os-a="dr-re"' + (S.wait || (S.at && s < 11 && !S.err) || S.n >= 8 ? ' disabled' : '') + '>🔁 ' + L('Fai squillare ancora', 'رن تاني') + '</button>';
  if(S.from) h += '<button type="button" class="ch-b z" data-os-a="dr-back">↩️ ' + L('Era una prova: rimetti «' + S.from + '»', 'كانت تجربة: رجّعه زي ما كان') + '</button>';
  return ['<b>🛵 ' + L('Sono qui da ', 'أنا تحت عند ') + '<bdi>' + E(nm(o)) + '</bdi></b>', h + '</div>'];
 }
 function sub(r, s){ return r ? L('Ha risposto lui', 'هو اللي رد') : S.wait || S.err ? '' : S.push ? (s >= 25 ? L('Nessuna risposta: scrivigli o chiamalo', 'مفيش رد: ابعتله أو اتصل بيه') : L('aspetto la risposta, ', 'مستني رده، ') + '<bdi>' + s + L(' sec', ' ث') + '</bdi>') : L('Squilla solo se la tiene aperta: meglio anche un messaggio', 'بيرن لو فاتحها بس، فالأضمن تبعتله رسالة كمان'); }
 async function call(rt){
  S.wait = 1; S.err = ''; S.reply = ''; draw(); var id = S.id;
  try{ var r = await sb.rpc('bp_door_call', {p_id: Number(id)}); if(r.error) throw r.error; if(S.id !== id) return; var d = r.data || {};
   if(d.ok){ S.at = Date.now(); S.n = d.calls; S.push = !!d.push; CA[id] = {n: d.calls, at: S.at, r: ''}; }
   else if(d.error === 'WAIT'){ await poll(1); if(!S.at) S.at = Date.now(); }
   else if(d.error === 'NOT_OUT' && !rt){ await new Promise(function(z){ setTimeout(z, 1200); }); if(S.id === id) return call(1); return; }
   else S.err = L('L’ordine non risulta in consegna', 'الأوردر مش «في الطريق»');
  }catch(e){ S.err = L('Non riesco a chiamarlo', 'مش قادر أناديه من هنا'); console.warn('[door]', e); }
  S.wait = 0; draw();
 }
 async function poll(force){
  if(!force && (D.hidden || !S.id || !S.at)) return; var id = S.id;
  try{ var r = await sb.from('order_door').select('calls,reply,called_at').eq('order_id', Number(id)).maybeSingle(), d = r.data; if(r.error || !d || S.id !== id) return; S.n = d.calls; if(force){ S.at = Date.parse(d.called_at); S.push = true; }
   if(d.reply && d.reply !== S.reply){ S.reply = d.reply; CA[id] = {n: d.calls, at: Date.parse(d.called_at), r: d.reply}; try{ navigator.vibrate && navigator.vibrate([60, 60, 60, 60, 160]); }catch(e){} try{ X().say(nm(find(id) || S.o) + ' ' + RP[d.reply][3] + '.'); }catch(e){} draw(); }
  }catch(e){} }
 function tick(){ if(S.no && V && W.bpOrdSheet && bpOrdSheet.top() === V) return; if(!V || !W.bpOrdSheet || bpOrdSheet.top() !== V){ clearInterval(T); T = 0; S = {}; V = null; return; } var s = S.at ? secs() : 0, t = D.getElementById('drT'); if(t && !S.reply){ var h = sub(null, s); if(t.innerHTML !== h) t.innerHTML = h; } var rb = D.getElementById('drR'); if(rb) rb.disabled = !!S.wait || (s < 11 && !S.err) || S.n >= 8; if(!S.reply && (s === 25 || s === 26)) draw(); if(s < 900 && s % 3 === 0) poll(); }
 function tap(a){
  if(a === 'dr-re') return void call();
  if(a === 'dr-go'){ var o9 = find(S.id); if(!o9) return; S.from = X().stOf(o9); S.no = ''; S.wait = 1; draw(); return void Promise.resolve(updateOrderStatus(Number(S.id), 'In consegna')).then(function(){ call(); }, function(e){ console.warn('[door]', e); S.wait = 0; S.err = X().T('fail'); draw(); }); }
  if(a === 'dr-back'){ var f9 = S.from, i9 = Number(S.id); bpOrdSheet.close(); return void Promise.resolve(updateOrderStatus(i9, f9)).then(function(){ try{ if(typeof renderOrders === 'function') renderOrders(); }catch(e){} }, function(e){ console.warn('[door]', e); alert(X().T('fail')); }); }
  if(a === 'dr-ok'){ var i = S.id, c = D.getElementById('bpCarScr'); bpOrdSheet.close(); var b = c && c.querySelector('.fc[data-o="' + i + '"] [data-c2=done]'); if(b) return void b.click(); return void Promise.resolve(updateOrderStatus(Number(i), 'Completato')).then(function(){ try{ if(typeof renderOrders === 'function') renderOrders(); }catch(e){} }, function(e){ console.warn('[door]', e); alert(X().T('fail')); }); }
  return false; }
 function open(i){ var o = find(i); if(!base(o)) return false; var w = why(o); S = {id: String(i), o: o, wait: w ? 0 : 1, no: w}; V = {v: 'x', html: html, tap: tap}; bpOrdSheet.push(V); clearInterval(T); T = setInterval(tick, 1000); if(!w) call(); return true; }
 /* نفس الزراير القديمة: لو ينفع ننادي ننادي، وإلا الرسالة زي الأول */
 W.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-bpd="here"],#bpCarScr [data-c2="here"]'); if(!b) return; var h = b.closest('[data-bpd-o]') || b.closest('[data-o]'), i = h && (h.getAttribute('data-bpd-o') || h.getAttribute('data-o')); if(!i || !base(find(i))) return;
  e.preventDefault(); e.stopImmediatePropagation(); open(i); }, true);
 /* في شاشة الأوردر: وصل إمتى والزبون رد بإيه */
 function line(o){
  if(!ok || !o || o.order_type !== 'Consegna' || !/^\d+$/.test(String(o.id))) return ''; var c = CA[o.id];
  if(c === undefined || (c && c.q && Date.now() - c.q > 60000)){ CA[o.id] = {q: Date.now(), n: c && c.n, at: c && c.at, r: c && c.r}; sb.from('order_door').select('calls,reply,called_at').eq('order_id', Number(o.id)).maybeSingle().then(function(r){ var d = r.data; if(r.error || !d) return; CA[o.id] = {q: Date.now(), n: d.calls, at: Date.parse(d.called_at), r: d.reply}; if(W.bpOrdSheet && bpOrdSheet.top() && bpOrdSheet.top().v === 'ord') bpOrdSheet.draw(); }, function(){}); }
  c = CA[o.id]; if(!c || !c.n) return ''; var t = new Date(c.at); return '<p class="dr-l">🛵 ' + L('Il fattorino era sotto alle ', 'السواق كان تحت الساعة ') + '<bdi dir="ltr">' + ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2) + '</bdi>' + (c.n > 1 ? ' · ' + L('chiamato ' + c.n + ' volte', 'نادى ' + (c.n === 2 ? 'مرتين' : c.n + ' مرات')) : '') + ' · ' + (c.r ? L('risposta: ' + RP[c.r][1], 'الرد: ' + RP[c.r][2]) : L('nessuna risposta', 'مفيش رد')) + '</p>'; }
 setTimeout(probe, 7000); setInterval(probe, 30000);
 W.bpDoor = {open: open, can: can, line: line, probe: probe};
})();
