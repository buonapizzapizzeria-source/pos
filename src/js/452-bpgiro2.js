/* ===== b38.497 · «الجيرو»: المدير يوزّع التوصيلات بإيده =====
   1) علّم على التوصيلات  2) دوس على اسم اللي هياخدهم (أنا / عمر / …)  3) لكل واحد: «رتّب المشوار» (483)، «ابعته واتساب»، «انقله لحد تاني»، «افتح على جوجل مابس»، «خرج بيهم».
   مفيش حاجة أوتوماتيك: لا اختيار ولا ترتيب من غير دوسة.
   مفيش حساب جديد: التوزيع في orders.route_driver / route_pos (نفس أعمدة 200 و392 وشاشة السواق)، الترتيب من bpOptimizeRoute (115)، الفتح من openGoogleMapsMultiRoute، والأسماء من جيرو السواقين المحفوظ (200). */
(function(){
 'use strict';
 var W = window; if(W.bpGiro2) return; var S = {pick: [], mv: '', un: null}, V = null, CO = ['#a93226', '#1a5fb4', '#1f6b43', '#8a4b08', '#6b21a8', '#0f6e78'];
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function lc(s){ return String(s || '').trim().toLowerCase(); }
 function st(o){ try{ return normStatus(o.status); }catch(e){ return o.status; } }
 function by(i){ return (orders || []).filter(function(o){ return String(o.id) === String(i); })[0]; }
 function due(o){ try{ return getOrderUrgencyMeta(o); }catch(e){ return {sortMinutes: 0, timeLabel: ''}; } }
 function own(o){ try{ return lc(bpWho(o)); }catch(e){ return lc(o.route_driver); } }
 function me(){ try{ return lc(bpDrv.me()); }catch(e){ return ''; } }
 function can(){ try{ return (orders || []).filter(function(o){ return o.address && !o.online_pending && !(bpDayTag(o) && st(o) !== 'In consegna') && /consegna|domicilio/i.test(String(o.order_type || '')) && /^(Nuovo|In preparazione|Pronto|In consegna)$/.test(st(o)); }).sort(function(a, b){ return due(a).sortMinutes - due(b).sortMinutes; }); }catch(e){ return []; } }
 function pos(o){ return o.route_pos == null ? 999 : +o.route_pos; }
 function of(e, C){ return (C || can()).filter(function(o){ return own(o) === e; }).sort(function(a, b){ return pos(a) - pos(b) || due(a).sortMinutes - due(b).sortMinutes; }); }
 /* b38.517: الجيرو اللي في الطريق لوحده، والجاي لوحده. اللي خرج ما بيترتبش تاني ولا بيتبعت لمابس مع الجاي، ومكانه (route_pos) بيفضل زي ما هو والجاي بيكمّل بعده */
 function split(l){ var a = [], b = []; l.forEach(function(o){ (st(o) === 'In consegna' ? a : b).push(o); }); return {out: a, nx: b}; }
 function base(a){ return a.reduce(function(m, o){ return Math.max(m, o.route_pos == null ? 0 : +o.route_pos); }, 0); }
 function mx(){ try{ return Math.max(1, Math.round(bpPiano.cfg().perDriver) || 3); }catch(e){ return 3; } }
 function dn(e){ var n = ''; try{ __bpGiriState().slots.forEach(function(s){ if(lc(s.email) === e && s.name) n = s.name; }); }catch(x){} return n || e.split('@')[0]; }
 /* b38.530: السواقين اللي موجودين النهارده بس. المصدر هو «مين شغال» (472): الفتح والقفل هنا بيتسجل هناك والعكس */
 function team(){ var G = {slots: [], drivers: []}, D_ = [], X = W.bpPnApi, m = {}, o = []; try{ G = __bpGiriState(); }catch(e){} try{ D_ = X.day().l; }catch(e){} G.slots.map(function(s){ return lc(s.email); }).concat(G.drivers || [], me()).forEach(function(e){ if(!e || m[e]) return; m[e] = 1; var p = D_.filter(function(q){ var s = null; try{ s = X.slotOf(q); }catch(x){} return s && lc(s.email) === e; })[0]; o.push({e: e, on: !!(p && !p.off && (p.r || []).indexOf('consegne') >= 0)}); }); return o; }
 function people(C){ var m = {}, o = [], T = team(), any = T.some(function(t){ return t.on; }); function add(e){ e = lc(e); if(e && !m[e]){ m[e] = 1; o.push(e); } } add(me()); T.forEach(function(t){ if(t.on || (!any && t.e)) add(t.e); }); C.forEach(function(x){ add(own(x)); }); return o; }
 function turn(e){
  var X = W.bpPnApi, l = X.day().l, sl = null, p = l.filter(function(q){ var s = null; try{ s = X.slotOf(q); }catch(x){} return s && lc(s.email) === e; })[0]; if(!p){ sl = W.__bpGiriAdd && __bpGiriAdd(e, dn(e)); if(!sl) return alert(L('Troppi autisti collegati: togline uno dalle impostazioni.', 'عدد السواقين المربوطين خلص: شيل واحد من الإعدادات.')); p = l.filter(function(q){ return lc(q.n) === lc(sl.name) && !q.d; })[0]; if(p) p.d = sl.id; else{ p = {n: sl.name || dn(e), r: [], d: sl.id, from: '', to: '', off: 1}; l.push(p); } }
  var r = p.r = p.r || [], i = r.indexOf('consegne'), on = !p.off && i >= 0; if(on){ if(r.length > 1) r.splice(i, 1); else p.off = 1; } else{ delete p.off; if(i < 0) r.push('consegne'); } X.setDay(l); bz([10, 30, 16]);
 }
 function teamHtml(){ var T = team(), n = T.filter(function(t){ return t.on; }).length; return ['<div class="ti0"><b>👥 ' + L('Chi consegna oggi', 'مين بيوصّل النهارده') + '</b><small>' + n + ' ' + L('disponibili', 'موجودين') + '</small></div>', '<div class="tm">' + T.map(function(t){ var k = of(t.e).length; return '<button type="button" role="switch" aria-checked="' + t.on + '" class="' + (t.on ? 'on' : '') + '" data-os-a="g2-tw" data-v="' + E(t.e) + '"><i>🛵</i><span><b>' + bd(dn(t.e)) + (t.e === me() ? ' <small style="display:inline">(' + L('io', 'أنا') + ')</small>' : '') + '</b><small>' + (t.on ? L('c’è', 'موجود') : L('non c’è', 'مش موجود')) + (k ? ' · ' + k + ' ' + L('consegne con sé', 'توصيلة معاه') : '') + '</small></span><em></em></button>'; }).join('') + '</div><p class="mu">' + L('Vale per oggi e aggiorna anche «Chi lavora adesso» e il Piano.', 'للنهارده بس، وبيتسجل كمان في «مين شغال دلوقتي» والخطة.') + '</p>']; }
 function col(e, P){ return CO[Math.max(0, P.indexOf(e)) % CO.length]; }
 function sh(a){ return String(a || '').replace(/,?\s*\b\d{5}\b.*$/, ''); }
 /* new → work → bag (اتعمل ولسه ما اتقفلش) → ok (الشنطة مقفولة) → out */
 function stt(o){ var s = st(o); return s === 'In consegna' ? 'out' : W.bpBag && bpBag.ok(o.id) ? 'ok' : s === 'Pronto' ? 'bag' : s === 'Nuovo' ? 'new' : 'work'; }
 var SX = {'new': ['🕒', 'da iniziare', 'لسه'], work: ['👨‍🍳', 'in cucina', 'بيتعمل'], bag: ['👜', 'da chiudere', 'يتقفل'], ok: ['✅', 'pronta', 'جاهزة'], out: ['🛵', 'in viaggio', 'في الطريق']};
 function row(o, n){
  var u = due(o), s = stt(o), t = u.timeLabel && /\d/.test(u.timeLabel) ? u.timeLabel : L('Subito', 'حالاً'), on = S.pick.indexOf(o.id) >= 0;
  return '<div class="g2' + (on ? ' on' : '') + '"><button type="button" class="g2-m" data-os-a="g2-p" data-v="' + E(o.id) + '" aria-pressed="' + on + '"><i>' + (on ? '✓' : n || '') + '</i><span><b>' + bd(o.customer_name || '#' + o.id) + '</b><small>📍 ' + bd(sh(o.address)) + '</small></span><em><b>' + bd(t) + '</b><small>' + '<span class="sx-' + s + '">' + SX[s][0] + ' ' + L(SX[s][1], SX[s][2]) + '</span></small></em></button><div class="g2-z">' + (s !== 'out' && s !== 'ok' && W.bpPack ? '<button type="button" class="g2-u c' + (s === 'bag' ? ' hot' : '') + '" data-os-a="g2-c" data-v="' + E(o.id) + '" aria-label="' + L('Chiudi la borsa', 'اقفل الشنطة') + '">👜</button>' : '') + (n > 1 ? '<button type="button" class="g2-u" data-os-a="g2-u" data-v="' + E(o.id) + '" aria-label="' + L('Prima', 'قدّمه') + '">⬆️</button>' : '') + '</div></div>';
 }
 /* يخرج إمتى، وراجع إمتى: نفس حساب «الخطة» (293) */
 function when(e, l){
  var X = W.bpPnApi, Q = l.filter(function(o){ return st(o) !== 'In consegna'; }), P, C, r = '', c = ''; try{ P = bpPiano.plan(); C = P.C; }catch(x){ return ''; }
  if(Q.length){ var k = Q.filter(function(o){ return stt(o) === 'ok'; }).length, d = Math.min.apply(null, Q.map(function(o, i){ var v = X.due(o, C); return v == null ? 1e9 : v - 4 * i; })), lv = d - C.travel - (C.rain ? C.rainExtra || 0 : 0), la = d < 1e9 ? Math.round(P.now - lv) : 0; c = k === Q.length ? 'k' : ''; r = (k === Q.length ? '✅ ' + L('tutte pronte', 'كلهم جاهزين') : '👜 ' + k + ' / ' + Q.length + ' ' + L('pronte', 'جاهزين')) + (d < 1e9 ? ' · ' + (la > 1 ? '⏰ ' + L('in ritardo di ' + la + ' min', 'اتأخر ' + la + ' دقيقة') : L('esce entro le ', 'يخرج قبل ') + '<bdi>' + X.hm(lv) + '</bdi>') : ''); if(la > 1) c = 'l'; }
  if(Q.length < l.length) try{ var G = X.giri(), i = G.slots.map(function(s){ return lc(s.email); }).indexOf(e), f = i >= 0 && X.slots(G, P, C)[i]; r += (r ? '<br>' : '') + '🛵 ' + (l.length - Q.length) + ' ' + L('in viaggio', 'في الطريق') + (f && f.ret ? ' · ' + L('torna verso le ', 'راجع حوالي ') + '<bdi>' + X.hm(f.ret) + '</bdi>' : ''); }catch(x){}
  return r ? '<p class="g2-w ' + c + '">' + r + '</p>' : '';
 }
 /* b38.519 · رحلات النهارده: كل خروجة برقمها عند السواق (trip_no / out_at / done_at بيتملوا في القاعدة) */
 function hm(t){ var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
 function trips(){
  var m = {}, a = [], d = new Date(), k = {}; d.setHours(d.getHours() - 6); d.setHours(6, 0, 0, 0); try{ (orders || []).forEach(function(o){ if(!o.trip_no || !o.out_at || new Date(o.out_at) < d) return; var t = m[o.trip_no]; if(!t){ t = m[o.trip_no] = {no: o.trip_no, e: own(o) || lc(o.route_driver), out: o.out_at, back: null, l: [], on: 0}; a.push(t); } t.l.push(o); if(o.out_at < t.out) t.out = o.out_at; if(st(o) === 'In consegna') t.on++; else if(o.done_at && (!t.back || o.done_at > t.back)) t.back = o.done_at; }); }catch(e){}
  a.sort(function(x, y){ return x.no - y.no; }).forEach(function(t){ t.n = k[t.e] = (k[t.e] || 0) + 1; }); return a;
 }
 function tOf(l, T){ var o = l.filter(function(x){ return x.trip_no; })[0]; return o ? T.filter(function(t){ return t.no === o.trip_no; })[0] : null; }
 function tripsHtml(){
  var T = trips(), by_ = {}, h = ''; T.forEach(function(t){ (by_[t.e] = by_[t.e] || []).push(t); });
  Object.keys(by_).forEach(function(e){ var l = by_[e], n = l.reduce(function(s, t){ return s + t.l.length; }, 0); h += '<section class="g2-tp"><h4>🛵 ' + bd(dn(e)) + '<small>' + l.length + ' ' + L(l.length === 1 ? 'giro' : 'giri', 'رحلة') + ' · ' + n + ' ' + L(n === 1 ? 'consegna' : 'consegne', 'توصيلة') + '</small></h4>' + l.slice().reverse().map(function(t){ var mi = t.back && !t.on ? Math.max(1, Math.round((new Date(t.back) - new Date(t.out)) / 6e4)) : 0; return '<div><u>' + t.n + '</u><span><b>' + L('esce ', 'خرج ') + '<bdi>' + hm(t.out) + '</bdi>' + (t.on ? ' · ' + L('in viaggio', 'لسه في الطريق') : t.back ? ' · ' + L('ultima consegna ', 'آخر تسليم ') + '<bdi>' + hm(t.back) + '</bdi>' : '') + '</b><small>' + t.l.map(function(o){ return bd(o.customer_name || '#' + o.id); }).join(L(', ', '، ')) + '</small></span>' + (mi ? '<em>' + mi + L('′', ' د') + '</em>' : '') + '</div>'; }).join('') + '</section>'; });
  return ['<div class="ti0"><b>📋 ' + L('Giri di oggi', 'رحلات النهارده') + '</b><small>' + T.length + '</small></div>', h || '<p class="mu g2-0">' + L('Ancora nessun giro. Si segnano da soli quando parte una consegna.', 'لسه مفيش رحلات. بتتسجل لوحدها أول ما توصيلة تخرج.') + '</p>'];
 }
 function tripsBtn(T){ return T.length ? '<button type="button" class="g2-tb" data-os-a="g2-t">📋 ' + L('Giri di oggi', 'رحلات النهارده') + ' · ' + T.length + '</button>' : ''; }
 function html(){
  var C = can(), P = people(C), ids = C.map(function(o){ return o.id; }), F = C.filter(function(o){ return !own(o); }), h = ''; S.pick = S.pick.filter(function(i){ return ids.indexOf(i) >= 0; }); var n = S.pick.length;
  if(!C.length) return [ti(0), '<p class="mu g2-0">👍 ' + L('Nessuna consegna aperta', 'مفيش توصيلات مفتوحة') + '</p>' + tripsBtn(trips())]; var TR = trips();
  var N = {}; C.forEach(function(o){ var s = stt(o); if(s === 'new') s = 'work'; N[s] = (N[s] || 0) + 1; });
  h += '<div class="g2-n">' + ['work', 'bag', 'ok', 'out'].map(function(s){ return '<div class="n-' + s + (N[s] ? '' : ' z') + '"><b>' + (N[s] || 0) + '</b><small>' + SX[s][0] + ' ' + L(SX[s][1], SX[s][2]) + '</small></div>'; }).join('') + '</div>';
  if(S.un && Date.now() - S.un.t < 25000) h += '<div class="g2-un"><span>✅ ' + S.un.x + '</span><button type="button" data-os-a="g2-z">↩️ ' + L('Annulla', 'رجّع') + '</button></div>';
  h += '<div class="g2-t' + (n ? ' on' : '') + '"><p>' + (n ? L('Do ' + n + ' a:', n + ' ' + 'هياخدهم مين؟') : L('Scegli le consegne, poi tocca chi le porta', 'علّم على التوصيلات، وبعدين دوس على اللي هياخدهم')) + '</p><div>' + P.map(function(e){ var k = of(e, C).length; return '<button type="button" data-os-a="g2-a" data-v="' + E(e) + '" style="--c:' + col(e, P) + '"' + (n ? '' : ' disabled') + '><b>' + bd(dn(e)) + (e === me() ? '<small>' + L('io', 'أنا') + '</small>' : '') + '</b><u>' + k + '</u></button>'; }).join('') + (n ? '' : '<button type="button" class="w" data-os-a="g2-w"><b>👥 ' + L('Chi c’è?', 'مين موجود؟') + '</b></button>') + (n && S.pick.some(function(i){ return own(by(i)); }) ? '<button type="button" class="x" data-os-a="g2-f"><b>↩️ ' + L('Togli dal giro', 'شيلهم من الجيرو') + '</b></button>' : '') + '</div></div>';
  if(F.length) h += '<h4 class="hh4">' + L('Da assegnare', 'لسه من غير حد') + ' · ' + F.length + '</h4>' + F.map(function(o){ return row(o, 0); }).join('');
  P.forEach(function(e){
   var l = of(e, C); if(!l.length) return; var Z = split(l), Q = Z.nx, ids = function(a){ return a.map(function(o){ return o.id; }); };
   h += '<section class="g2-s" style="--c:' + col(e, P) + '"><header class="g2-h"><b>🛵 ' + bd(dn(e)) + (e === me() ? ' <small>(' + L('io', 'أنا') + ')</small>' : '') + '</b><u>' + l.length + '</u></header>' + when(e, l) + (Z.out.length ? '<div class="g2-ot"><h5>🛵 ' + (function(t){ return t ? L('Giro ', 'رحلة ') + t.n + ' · ' + L('esce ', 'خرج ') + '<bdi>' + hm(t.out) + '</bdi>' : L('In viaggio adesso', 'في الطريق دلوقتي'); })(tOf(Z.out, TR)) + ' · ' + Z.out.length + '</h5>' + Z.out.map(function(o, i){ return row(o, Z.out.length > 1 ? i + 1 : 0); }).join('') + bpRotta.bar(ids(Z.out), {who: e}) + '</div>' : '') + (Z.out.length && Q.length ? '<h4 class="hh4">' + L('Prossimo giro', 'الجيرو الجاي') + ' · ' + Q.length + '</h4>' : '') + Q.map(function(o, i){ return row(o, i + 1); }).join('') + bpRotta.bar(ids(Q), {who: e});
   if(W.bpRestoSum) try{ h += bpRestoSum(l); }catch(x){}
   h += '<div class="g2-2">' + '<button type="button" class="m" data-os-a="g2-g" data-v="' + E(e) + '">🗺️ ' + (Z.out.length && Q.length ? L('Prossimo su Maps', 'الجاي على مابس') : L('Apri su Maps', 'افتح على مابس')) + '</button>' + (Q.length ? '<button type="button" class="v" data-os-a="g2-x" data-v="' + E(e) + '">🛵 ' + (e === me() ? L('Parto con ', 'أنا خارج بـ ') : L('È partito con ', 'خرج بـ ')) + Q.length + '</button>' : '') + '<button type="button" class="wa" data-os-a="g2-wa" data-v="' + E(e) + '">💬 ' + L('Manda su WhatsApp', 'ابعته واتساب') + '</button>' + (P.length > 1 ? '<button type="button" class="sw" data-os-a="g2-mv" data-v="' + E(e) + '" aria-expanded="' + (S.mv === e) + '">🔄 ' + L('Passa a un altro', 'انقله لحد تاني') + '</button>' : '') + '</div>' + (S.mv === e ? '<div class="g2-mv"><p>' + L('Tutto il giro (' + l.length + ') va a:', 'الجيرو كله (' + l.length + ') يروح لـ:') + '</p><div>' + P.filter(function(x){ return x !== e; }).map(function(x){ return '<button type="button" style="--c:' + col(x, P) + '" data-os-a="g2-mt" data-v="' + E(e + '|' + x) + '">' + bd(dn(x)) + '</button>'; }).join('') + '</div></div>' : '') + '</section>';
  });
  h += tripsBtn(TR);
  return [ti(C.length), h.replace(/<header/g, '<div').replace(/<\/header>/g, '</div>')];
 }
 function ti(n){ return '<div class="ti0"><b>🛵 ' + L('Giro e uscite', 'الجيرو والخروج') + '</b><small>' + (n ? n + ' ' + L('consegne aperte', 'توصيلة مفتوحة') : '') + '</small></div>'; }
 function draw(top){ if(!V || bpOrdSheet.top() !== V) return; var b = document.querySelector('#bpOs .bd'), y = b && !top ? b.scrollTop : 0; bpOrdSheet.draw(); b = document.querySelector('#bpOs .bd'); if(b) b.scrollTop = y; }
 function bz(p){ try{ navigator.vibrate && navigator.vibrate(p || 10); }catch(e){} }
 /* الحفظ: كل أوردر لوحده، ولو واحد فشل بيرجع زي ما كان */
 async function put(L_){
  var bad = []; for(var i = 0; i < L_.length; i++){ var o = by(L_[i].id), p = L_[i].p, was = {}; if(!o) continue; Object.keys(p).forEach(function(k){ was[k] = o[k]; o[k] = p[k]; }); L_[i].w = was; }
  draw(); for(i = 0; i < L_.length; i++){ var e = null; try{ var r = await sb.from('orders').update(L_[i].p).eq('id', L_[i].id).select('id'); e = r.error || (!r.data || !r.data.length ? 1 : null); }catch(x){ e = x; } if(e){ bad.push(L_[i].id); var q = by(L_[i].id); if(q) Object.assign(q, L_[i].w); console.warn('[giro2]', e); } }
  if(bad.length) alert(L('Non salvato: ', 'ما اتحفظش: ') + bad.map(function(b){ return '#' + b; }).join(' ')); draw(); try{ bpOrdini.paint(); }catch(e){} return !bad.length;
 }
 function give(e){ var Z = split(of(e).filter(function(o){ return S.pick.indexOf(o.id) < 0; })), l = S.pick.slice(), nw = l.filter(function(i){ var o = by(i); return o && st(o) !== 'In consegna'; }).length, n = base(Z.out) + Z.nx.length, tot = Z.nx.length + nw, m = mx();
  if(e && nw && tot > m && !confirm(L('Così ' + dn(e) + ' ha ' + tot + ' consegne nello stesso giro (di solito max ' + m + '). Va bene?', 'كده ' + dn(e) + ' معاه ' + tot + ' توصيلات في نفس الجيرو (المعتاد ' + m + ' بالكتير). ماشي؟'))) return Promise.resolve(false);
  var old = l.map(function(i){ var o = by(i); return {id: i, p: {route_driver: o ? o.route_driver || null : null, route_pos: o && o.route_pos != null ? +o.route_pos : null}}; }); S.un = {t: Date.now(), l: old, x: l.length + ' ' + (e ? L('passate a ', 'راحوا لـ ') + bd(dn(e)) : L('tolte dal giro', 'اتشالوا من الجيرو'))}; S.mv = '';
  S.pick = []; bz([10, 30, 16]); return put(l.map(function(i, k){ return {id: i, p: {route_driver: e || null, route_pos: e ? n + k + 1 : null}}; })); }
 async function leave(e){
  var Q = of(e).filter(function(o){ return st(o) !== 'In consegna'; }), l = Q.filter(function(o){ return W.bpBag && !bpBag.ok(o.id) && W.bpCarX && bpCarX.bagLine && bpCarX.bagLine(o); });
  if(!confirm((l.length ? '⚠️ ' + L('Borsa non controllata: ', 'شنطة ما اتراجعتش: ') + l.length + '\n' : '') + L(dn(e) + ' parte con ' + Q.length + '?', dn(e) + ' خارج بـ ' + Q.length + '؟'))) return;
  for(var i = 0; i < Q.length; i++) try{ await updateOrderStatus(Q[i].id, 'In consegna'); }catch(x){ console.warn('[giro2]', x); } if(e === me()) try{ W.bpDriverShareAuto && bpDriverShareAuto(); }catch(x){} draw(); try{ bpOrdini.paint(); }catch(x){}
 }
 function open(ids){
  if(!W.bpOrdSheet) return; S.pick = (ids || []).slice();
  V = {v: 'x', html: html, tap: function(a, v){
   if(String(a).slice(0, 3) !== 'g2-') return false; var o = v && by(v), i;
   if(a === 'g2-t'){ bz(); return void bpOrdSheet.push({v: 'x', html: tripsHtml, tap: function(){ return false; }}); }
   if(a === 'g2-p'){ i = S.pick.indexOf(o.id); if(i < 0) S.pick.push(o.id); else S.pick.splice(i, 1); bz(); return draw(); }
   if(a === 'g2-u'){ var Zu = split(of(own(o))), go = st(o) === 'In consegna', bu = go ? 0 : base(Zu.out), l = (go ? Zu.out : Zu.nx).map(function(x){ return x.id; }); i = l.indexOf(o.id); if(i > 0){ l.splice(i, 1); l.splice(i - 1, 0, o.id); } return void put(l.map(function(x, k){ return {id: x, p: {route_pos: bu + k + 1}}; }).filter(function(x){ return +by(x.id).route_pos !== x.p.route_pos; })); }
   if(a === 'g2-c') return bpPack.open(o.id); if(a === 'g2-a') return void give(v); if(a === 'g2-f') return void give(''); if(a === 'g2-wa') return void bpRotta.wa(v); if(a === 'g2-mv'){ S.mv = S.mv === v ? '' : v; bz(); return draw(); }
   if(a === 'g2-mt'){ var mt = String(v).split('|'); S.pick = of(mt[0]).map(function(x){ return x.id; }); return void give(mt[1]); } if(a === 'g2-z'){ var un = S.un; S.un = null; bz([10, 30, 16]); return un && void put(un.l); }
   if(a === 'g2-w'){ bz(); return void bpOrdSheet.push({v: 'x', html: teamHtml, tap: function(b, w){ if(b !== 'g2-tw') return false; turn(w); bpOrdSheet.draw(); }}); } if(a === 'g2-x') return void leave(v);
   if(a === 'g2-g') { var Zg = split(of(v)); return openGoogleMapsMultiRoute((Zg.nx.length ? Zg.nx : Zg.out).map(function(x){ return x.id; })); }
  }}; bpOrdSheet.push(V);
 }
 W.bpGiro2 = {open: open, trips: trips, can: can, state: S, stt: stt, people: function(){ return people(can()); }, name: dn, me: me, col: function(e){ return col(e, people(can())); }, give: function(i, e){ S.pick = [i]; return give(e); }};
 setInterval(function(){ if(!document.hidden) draw(); }, 15000);
})();
