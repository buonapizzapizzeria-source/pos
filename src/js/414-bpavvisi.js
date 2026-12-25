/* ===== b38.467 · «التنبيهات»: جرس واحد على الشاشة الرئيسية + إعداد لكل نوع تنبيه =====
   كل نوع له درجة على الجهاز ده: 0 جوه الجرس بس · 1 على الشاشة ساكت · 2 صوت · 3 كلام. والتكرار بالدقايق (0 = مرة واحدة).
   اللي بيرن بيسأل هنا: bpAv.m('miss') / bpAv.rep('miss'). تايمر الفرن بيرن دايماً. */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpAv) return;
 var KEY = 'bp_av_v1', SEEN = 'bp_av_seen', C = {};
 var K = { /* الدرجات المتاحة، الأساسي، التكرار */
  miss: ['📵', 'Chiamate perse', 'مكالمات فايتة', [0, 1, 2, 3], 0, 2], todo: ['📞', 'Chiamate senza ordine', 'مكالمات من غير أوردر', [0, 1, 2, 3], 0, 2], ring: ['☎️', 'Telefono che squilla', 'التليفون بيرن دلوقتي', [0, 1, 2], 2], draft: ['📝', 'Bozze pronte', 'مسودات جاهزة', [0, 1, 2, 3], 2, 2],
  fred: ['♨️', 'Pronto che si raffredda', 'جاهز وبيبرد', [0, 1, 2, 3], 3, 5],
  neu: ['🧾', 'Nuovo ordine', 'أوردر جديد', [1, 2], 2], web: ['🌐', 'Ordine online', 'أوردر أونلاين', [2, 3], 3], due: ['⏰', 'Ordine vicino all’ora', 'أوردر ميعاده قرّب', [0, 1, 2, 3], 3], rdy: ['✅', 'Borsa pronta a uscire', 'شنطة جاهزة تخرج', [0, 1, 2, 3], 2], comp: ['⚠️', 'Reclamo dal cliente', 'شكوى من زبون', [0, 1, 2], 2], voto: ['⭐', 'Voto basso', 'تقييم واطي', [0, 1, 2, 3], 2], learn: ['🧠', 'Una domanda per imparare', 'سؤال عشان يتعلم', [0, 1], 0], voc: ['🛵', 'Partito / consegnato', 'المندوب خرج / سلّم', [0, 3], 0]};
 var ORD = ['miss', 'todo', 'draft', 'ring', 'neu', 'web', 'due', 'rdy', 'fred', 'comp', 'voto', 'learn', 'voc'];
 function id(x){ return D.getElementById(x); }
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){ return null; } }
 try{ C = JSON.parse(ls(KEY) || '{}') || {}; }catch(e){}
 function m(k){ if(k === 'voc') return W.__bpSv && W.__bpSv.on() ? 3 : 0; var c = C[k], v = c && c.m != null ? c.m : K[k][4]; if(k === 'draft' || k === 'ring') if(ls('bp_ct_sound') === '0') v = Math.min(v, 1); return v; }
 function rep(k){ var c = C[k]; return c && c.r != null ? c.r : K[k][5] || 0; }
 function put(k, o){ if(k === 'voc'){ if(W.__bpSv) W.__bpSv.set(o.m === 3); return; } C[k] = Object.assign({}, C[k], o); ls(KEY, JSON.stringify(C)); if((k === 'draft' || k === 'ring') && o.m >= 2) ls('bp_ct_sound', '1'); }
 function staff(){ var a = id('app'); return !!a && !a.classList.contains('hidden') && (W.BP_ROLE === 'manager' || W.BP_ROLE === 'cashier'); }
 /* ---------- اللي مستني دلوقتي ---------- */
 var CP = [], cAt = 0;
 function comps(){ if(Date.now() - cAt < 60000 || typeof sb === 'undefined' || !navigator.onLine) return; cAt = Date.now(); sb.from('customer_complaints').select('id,order_id,note').in('status', ['open', 'compensated_pending']).order('created_at', {ascending: false}).limit(50).then(function(r){ if(!r.error){ CP = r.data || []; paint(); } }, function(){}); }
 function ago(t){ var a = Math.max(0, Math.round((Date.now() - t) / 6e4)); return a < 60 ? L(a + ' min fa', 'من ' + a + ' د') : L(Math.round(a / 60) + ' h fa', 'من ' + Math.round(a / 60) + ' س'); }
 function ordN(o){ try{ return bpOrd(o.id); }catch(e){ return '#' + o.id; } }
 function groups(){
  var G = [], add = function(k, c, i, t, l, sub, go){ if(l.length) G.push({k: k, c: c, i: i, t: t, ids: l.map(function(x){ return String(x.id != null ? x.id : x); }), s: sub, go: go}); };
  try{ var ct = W.__bpCt ? __bpCt.list() : []; ['miss', 'todo'].forEach(function(k){ var l = ct.filter(function(x){ return k === 'miss' ? x.type === 'missed' : x.type === 'todo'; }), z = l[l.length - 1]; add(k, k === 'miss' ? '#a93226' : '#b8720a', K[k][0], L(K[k][1], K[k][2]), l, z && '<bdi>' + E(z.name || z.ph) + '</bdi> · ' + ago(z.t), function(){ __bpCt.open(); }); }); }catch(e){}
  try{ var dl = W.__bpCdApi ? __bpCdApi.open() : [], d0 = dl[0]; add('draft', '#1c7a3e', '📝', L('Bozze pronte', 'مسودات جاهزة'), dl, d0 && '<bdi>' + E((d0.draft || {}).customer || d0.caller_label || d0.phone || '') + '</bdi>', function(){ __bpCdApi.sheet(); }); }catch(e){}
  try{ var P = bpPiano.plan(), st = P.rows.filter(function(r){ return r.s === 'Nuovo' && r.start <= P.now && P.now - r.start < 240; }); add('plan', '#c2410c', '🧭', L('Da iniziare adesso', 'لازم يبدأوا دلوقتي'), st.map(function(r){ return r.o; }), st.slice(0, 3).map(function(r){ return ordN(r.o); }).join(' · '), function(){ bpPiano.open(); }); }catch(e){}
  try{ var ov = W.bpForno ? bpForno.list() : []; if(ov.length){ var s = Math.round((ov[0].end - Date.now()) / 1000); add('oven', '#d9480f', '🔥', L('In forno', 'في الفرن'), ov, s > 0 ? L('la prima tra ', 'أول واحدة بعد ') + (s > 90 ? Math.round(s / 60) + L(' min', ' د') : s + L(' sec', ' ث')) : '<b>' + L('Togli adesso!', 'طلّع دلوقتي!') + '</b>', function(){ bpForno.open(); }); } }catch(e){}
  try{ var rd = (orders || []).filter(function(o){ return normStatus(o.status) === 'Pronto' && /consegna|domicilio/i.test(o.order_type || ''); }); add('rdy', '#1f6f8b', '🛵', L('Pronti da consegnare', 'جاهزين يطلعوا'), rd, rd.slice(0, 2).map(function(o){ return '<bdi>' + E(o.customer_name || ordN(o)) + '</bdi>'; }).join(' · '), function(){ if(W.bpGiro2) return bpGiro2.open(); switchTab('orders'); }); }catch(e){}
  try{ var fl = W.bpFreddo ? bpFreddo.late() : []; add('fred', '#9c2018', '♨️', L('Pronti che si raffreddano', 'جاهزين وبيبردوا'), fl, fl[0] && '<bdi>' + E(fl[0].customer_name || '#' + fl[0].id) + '</bdi> · ' + bpFreddo.mins(fl[0]) + L(' min', ' د'), function(){ bpFreddo.open(); }); }catch(e){}
  add('comp', '#9c2018', '⚠️', L('Reclami aperti', 'شكاوى مفتوحة'), CP, CP[0] && (CP[0].note ? '«<bdi>' + E(String(CP[0].note).slice(0, 40)) + '</bdi>»' : CP[0].order_id ? '#' + CP[0].order_id : ''), function(){ bpCcAdm('all'); });
  try{ (W.bpScorte ? bpScorte.avv() : []).forEach(function(x){ add(x.k, '#b8720a', x.i, x.t, [x.id], x.s, function(){ bpScorte.open(x.v); }); }); }catch(e){}
  try{ (W.bpFrigo ? bpFrigo.bell() : []).forEach(function(x){ add(x.k, x.k === 'frgx' ? '#9c2018' : '#1f6f8b', x.i, x.t, [x.id], x.s, function(){ bpFrigo.open(x.v); }); }); }catch(e){}
  try{ var vl = W.bpVoti && bpVoti.low ? bpVoti.low() : []; add('voto', '#b8720a', '⭐', L('Voti bassi da gestire', 'تقييمات واطية محتاجة حل'), vl, vl[0] && '<bdi>' + E(vl[0].customer_name || '#' + vl[0].order_id) + '</bdi> · ' + vl[0].rating + '★', function(){ bpVoti.openLow(); }); }catch(e){}
  try{ var lq = W.bpImpara ? bpImpara.pending() : []; if(lq.length) add('learn', '#5925dc', '🧠', L('Una domanda per imparare', 'سؤال عشان أتعلم'), lq, '«<bdi>' + E(lq[0].k) + '</bdi>» = <bdi>' + E(lq[0].l) + '</bdi>', function(){ bpImpara.open(); }); }catch(e){}
  try{ var wk = W.bpServizio ? bpServizio.week() : null; if(wk) add('sett', '#0f766e', '⏱️', L('I numeri della settimana scorsa', 'أرقام الأسبوع اللي فات'), [wk], L('puntualità, ritardi, giri', 'المواعيد والتأخير والخروجات'), function(){ bpRp2.week(wk); }); }catch(e){}
  try{ var bm = W.bpBnRep ? bpBnRep.ready() : null; if(bm) add('bnm', '#7c4a03', '🎫', L('Buoni pasto: riepilogo pronto', 'تقرير البونات جاهز'), [bm.id], bm.t, function(){ bpBnRep.open(bm.id); }); }catch(e){}
  return G;
 }
 function seen(){ try{ return JSON.parse(ls(SEEN) || '{}') || {}; }catch(e){ return {}; } }
 function fresh(g, S){ var o = S[g.k] || []; return g.ids.filter(function(x){ return o.indexOf(x) < 0; }).length; }
 /* ---------- الجرس ---------- */
 var up = false;
 function paint(){
  var b = id('bpBell'); if(!staff() || !W.bpOrdSheet){ if(b) b.remove(); return; }
  if(!b){ b = D.createElement('button'); b.id = 'bpBell'; b.type = 'button'; b.className = 'no-print'; b.setAttribute('data-noar', '1'); b.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.4 7 2.4 7H3.6S6 15 6 9zM10 20a2.2 2.2 0 0 0 4 0"/></svg><i></i>'; b.onclick = open; D.body.appendChild(b); D.documentElement.classList.add('bp-bell'); }
  comps(); var G = groups(), S = seen(), n = 0, t = 0; G.forEach(function(g){ if(g.k === 'oven') return; n += fresh(g, S); t += g.ids.length; });
  var c = 'no-print' + (n ? ' new' : t ? ' has' : ''), x = String(n || t || ''); if(b.className !== c) b.className = c; if(b.lastChild.textContent !== x) b.lastChild.textContent = x; b.setAttribute('aria-label', L('Avvisi', 'التنبيهات') + ' ' + x);
  if(up && !id('bpOs')) up = false; if(up && bpOrdSheet.top && bpOrdSheet.top() === V) bpOrdSheet.draw();
 }
 function hd(t, s){ return '<div class="ti0"><b>' + t + '</b><small>' + (s || '') + '</small></div>'; }
 var CUR = [], V = {v: 'x', html: function(){
   CUR = groups(); var S = V.S || {};
   return [hd('🔔 ' + L('Avvisi', 'التنبيهات')), (CUR.length ? CUR.map(function(g, i){ var f = fresh(g, S); return '<button type="button" class="av-r" data-os-a="avg" data-v="' + i + '" style="--c:' + g.c + '"><i>' + g.i + '</i><span><b>' + g.t + '</b><small>' + (g.s || '') + '</small></span><u class="' + (f ? 'n' : '') + '">' + g.ids.length + '</u></button>'; }).join('') : '<p class="mu av-0">👍 ' + L('Tutto a posto', 'كله تمام، مفيش حاجة مستنية') + '</p>') +
    '<div class="tg">' + (W.bpSquillo ? '<button type="button" class="ti" data-os-a="sq"><i>📣</i><b>' + L('Chiama un collega', 'رن على حد') + '</b></button>' : '') + '<button type="button" class="ti" data-os-a="cfg"><i>⚙️</i><b>' + L('Cosa suona e cosa no', 'إيه يرن وإيه يسكت') + '</b></button><button type="button" class="ti" data-os-a="dnd"><i>🌙</i><b>' + L('Non disturbare', 'هدوء شوية') + '</b><small>' + (W.bpIsQuiet && bpIsQuiet() ? '✅ ' + L('attivo', 'شغّال') : '') + '</small></button>' + (W.bpAug ? '<button type="button" class="ti" data-os-a="aug"><i>🎄</i><b>' + L('Auguri nei messaggi', 'المعايدة في الرسايل') + '</b><small>' + (bpAug.now() ? '✅ ' + L('attivi', 'شغّالة') : '') + '</small></button>' : '') + '</div>'];
  }, tap: function(a, v){ if(a === 'cfg') return conf(); if(a === 'aug') return bpAug.open(); if(a === 'sq') return bpSquillo.open(); if(a === 'dnd'){ bpOrdSheet.close(); var q = id('bpQuietBtn'); if(q) q.click(); return; } if(a !== 'avg') return false; var g = CUR[+v]; bpOrdSheet.close(); if(g) setTimeout(function(){ try{ g.go(); }catch(e){ console.warn('[avvisi]', e); } }, 30); }};
 function open(){ V.S = seen(); var S = {}; groups().forEach(function(g){ S[g.k] = g.ids.slice(-80); }); ls(SEEN, JSON.stringify(S)); up = true; bpOrdSheet.push(V); paint(); }
 /* ---------- الإعدادات ---------- */
 var MD = [['🔔', 'Solo campanella', 'جوه الجرس'], ['📱', 'Muto a schermo', 'شاشة ساكت'], ['🔊', 'Suono', 'صوت'], ['🗣️', 'Voce', 'كلام']];
 function conf(){
  bpOrdSheet.push({v: 'x', html: function(){ return [hd('⚙️ ' + L('Cosa suona', 'إيه يرن'), L('solo su questo dispositivo', 'على الجهاز ده بس')), (W.bpMini ? bpMini.html() : '') + ORD.map(function(k){ var x = K[k], v = m(k); return '<div class="av-c"><b>' + x[0] + ' ' + L(x[1], x[2]) + '</b><div class="av-s">' + x[3].map(function(i){ return '<button type="button" data-os-a="avm" data-v="' + k + ':' + i + '" class="' + (v === i ? 'on' : '') + '"><i>' + (k === 'voc' && !i ? '🔕' : MD[i][0]) + '</i>' + (k === 'voc' && !i ? L('Zitto', 'ساكت') : L(MD[i][1], MD[i][2])) + '</button>'; }).join('') + '</div>' + (x[5] != null && v >= 2 ? '<div class="av-p">' + [[0, L('una volta', 'مرة واحدة')], [2, L('ogni 2 min', 'كل 2 د')], [5, L('ogni 5 min', 'كل 5 د')]].map(function(r){ return '<button type="button" data-os-a="avr" data-v="' + k + ':' + r[0] + '" class="' + (rep(k) === r[0] ? 'on' : '') + '">' + r[1] + '</button>'; }).join('') + '</div>' : '') + '</div>'; }).join('') +
     '<div class="tg"><button type="button" class="ti" data-os-a="ann"><i>🗣️</i><b>' + L('Voce per pizzaiolo e kebab', 'النطق للبيتزايولو والكباب') + '</b></button></div><p class="mu">🔥 ' + L('Il timer del forno suona sempre.', 'تايمر الفرن بيرن دايماً.') + '</p>']; },
   tap: function(a, v){ if(a === 'ann'){ bpOrdSheet.close(); if(W.bpAnnunci) bpAnnunci.cfg(); return; } if(a === 'mini'){ bpMini.set(v); bpOrdSheet.draw(); return; } if(a !== 'avm' && a !== 'avr') return false; var p = v.split(':'), o = {}; o[a.slice(2)] = +p[1]; put(p[0], o); bpOrdSheet.draw(); if(a === 'avm' && +p[1] >= 2 && W.__bpCt) __bpCt.beep(+p[1] === 3 ? 'Va bene così' : ''); }});
 }
 W.bpAv = {m: m, rep: rep, open: open, conf: conf, paint: paint, list: groups};
 setInterval(function(){ if(!D.hidden) paint(); }, 2500);
})();
