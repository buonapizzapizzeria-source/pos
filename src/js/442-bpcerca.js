/* ===== b38.492 · بحث واحد من أي مكان =====
   زرار 🔍 جنب الجرس (أو Ctrl+K): أوردر، زبون، صنف منيو، صنف مخزن، كود خصم، إعداد، أو قسم. كل نتيجة بتفتح شاشتها الموجودة، ومفيش حساب جديد هنا.
   أوردرات النهارده من الذاكرة، والقديمة من القاعدة (لو الأيام اللي فاتت مسموحة للحساب). */
(function(){
 'use strict';
 var W = window, D = document, R = D.documentElement; if(W.bpCerca) return;
 function id(x){ return D.getElementById(x); }
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function bd(s){ return '<bdi>' + E(s) + '</bdi>'; }
 function N(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`.,;:()\-_/#]+/g, ' ').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim(); }
 function staff(){ return W.BP_ROLE === 'manager' || W.BP_ROLE === 'cashier'; }
 function dg(s){ return String(s || '').replace(/\D+/g, ''); }
 var S = {q: '', db: null, dq: '', vo: null, n: {}}, tm = 0, sq = 0, V = null;
 /* كل كلمة لازم تكون أول كلمة في النص (أو جواه لو 3 حروف وأكتر) */
 function hit(t, w){ t = ' ' + N(t); return w.every(function(x){ return t.indexOf(' ' + x) >= 0 || (x.length > 2 && t.indexOf(x) >= 0); }); }
 function ords(){ var m = {}, l = []; try{ (orders || []).concat(S.dq === S.q && S.db || []).forEach(function(o){ if(!m[o.id]){ m[o.id] = 1; l.push(o); } }); }catch(e){} return l; }
 function ph(o){ return dg(o.phone).replace(/^(00)?39(?=\d{9,10}$)/, ''); }
 var TABS = [['new', '🛒', 'Nuovo ordine', 'أوردر جديد'], ['orders', '📋', 'Ordini', 'الطلبات'], ['kitchen', '👨‍🍳', 'Cucina', 'المطبخ'], ['pizzaiolo', '🍕', 'Pizzaiolo', 'البيتزايولو'], ['plan', '🧭', 'Piano', 'الخطة'], ['cassa', '💰', 'Cassa', 'الكاسا'], ['drivers', '🛵', 'Autisti', 'السواقين'], ['calls', '📞', 'Chiamate', 'سجل المكالمات'], ['credit', '🕓', 'Conti da incassare', 'الحسابات اللي ما اتدفعتش'], ['inventory', '📦', 'Magazzino', 'المخزون'], ['purchases', '🧾', 'Acquisti', 'المشتريات'], ['menu', '🍕', 'Menu e prezzi', 'المنيو والأسعار'], ['loyalty', '👥', 'Clienti', 'الزباين العملاء'], ['reports', '📊', 'Report', 'التقارير'], ['turni', '🤝', 'Passaggio consegne turno', 'تسليم الوردية'], ['all', '📚', 'Ordini passati storico', 'الأوردرات القديمة'], ['settings', '⚙️', 'Impostazioni', 'الإعدادات']];
 function tabs(){ var ok = null; try{ ok = BP_TABS[W.BP_ROLE]; }catch(e){} return TABS.filter(function(t){ return !ok || ok.indexOf(t[0]) >= 0; }); }

 function groups(){
  var q = N(S.q), w = q.split(' ').filter(Boolean), d = dg(S.q), onlyN = !!d && !/[a-z\u0600-\u06ff]/i.test(S.q), G = []; if(q.length < 2 && !d) return G;
  if(staff()){
   var O = ords().map(function(o){ var s = String(o.id) === d && onlyN ? 9 : onlyN && d.length > 2 && ph(o).indexOf(d) >= 0 ? 5 : !onlyN && hit((o.customer_name || '') + ' ' + (o.address || ''), w) ? 3 : 0; return [s, o]; }).filter(function(x){ return x[0]; }).sort(function(a, b){ return b[0] - a[0] || new Date(b[1].created_at) - new Date(a[1].created_at); });
   var seen = {}, C = []; try{ customerDirectory.forEach(function(c){ var k = ph(c); if(!k || seen[k]) return; if(onlyN ? d.length > 2 && k.indexOf(d) >= 0 : hit((c.name || '') + ' ' + (c.address || ''), w)){ seen[k] = 1; C.push(c); } }); }catch(e){}
   C.sort(function(a, b){ return (N(b.name).indexOf(q) === 0) - (N(a.name).indexOf(q) === 0) || (b.ordersCount || 0) - (a.ordersCount || 0); });
   var oh = {k: 'o', t: L('Ordini', 'الأوردرات'), r: O.map(function(x){ var o = x[1], h = bpOrdSheet.h, dt = new Date(o.created_at), td = dt.toDateString() === new Date().toDateString(); return ['ord', o.id, h.KI[h.kind(o)], bd(o.customer_name || L('Cliente', 'زبون')) + ' <em>' + bd('#' + o.id) + '</em>', (td ? L('oggi ', 'النهارده ') : '') + '<bdi>' + dt.toLocaleString('it-IT', td ? {hour: '2-digit', minute: '2-digit'} : {day: '2-digit', month: '2-digit', year: '2-digit'}) + '</bdi> · ' + E(h.sar(h.st(o))), h.eur(o.total)]; })};
   var ch = {k: 'c', t: L('Clienti', 'الزباين'), r: C.map(function(c){ var b = W.bpDebito && bpDebito(c.phone); return ['cust', c.phone, '👤', bd(c.name || c.phone), bd(c.phone) + (c.address ? ' · ' + bd(String(c.address).split(',')[0]) : ''), b ? '<span class="w">🕓 ' + bpOrdSheet.h.eur(b.tot) + '</span>' : c.ordersCount ? c.ordersCount + ' ' + L('ordini', 'أوردر') : '']; })};
   if(onlyN && d.length < 6) G.push(oh, ch); else G.push(ch, oh);
   if(S.vo && S.vo.q === S.q) G.push({k: 'v', t: L('Buoni', 'أكواد الخصم'), r: S.vo.l.map(function(v, i){ return ['vou', i, '🎟️', bd(v.code), bd(v.customer_name || '') || L('senza nome', 'من غير اسم'), '']; })});
  }
  if(!onlyN){
   var mg = W.BP_ROLE === 'manager', M = []; try{ M = (allMenu || []).filter(function(p){ return hit(p.name, w); }); }catch(e){} if(!M.length) try{ M = (allMenu || []).filter(function(p){ return p.active !== false && hit(p.description, w); }); }catch(e){}
   var so = function(p){ try{ return !!(W.bpIsSoldOut && bpIsSoldOut(p)); }catch(e){ return false; } };
   if(staff()) G.push({k: 'm', t: L('Menu', 'المنيو'), r: M.sort(function(a, b){ return (N(b.name).indexOf(q) === 0) - (N(a.name).indexOf(q) === 0) || a.name.localeCompare(b.name); }).map(function(p){ var pc = ''; try{ pc = bpPicM(p.name); }catch(e){} return ['menu', p.id, pc ? '<span class="bpp-b">' + pc + '</span>' : '🍕', bd(p.name), bd(p.category || '') + (p.active === false ? ' · ' + L('nascosto', 'مخفي') : '') + (so(p) ? ' · ⛔ ' + L('esaurito', 'خلصان') : ''), bpOrdSheet.h.eur(p.price_normal)]; })});
   var I = []; try{ I = bpInvApi.list().filter(function(x){ return hit(x.name, w); }); }catch(e){} if(W.bpMagaz && tabs().some(function(t){ return t[0] === 'inventory'; })) G.push({k: 'i', t: L('Magazzino', 'المخزن'), r: I.map(function(x){ var pc = ''; try{ pc = bpPic(x.name); }catch(e){} return ['inv', x.id, pc ? '<span class="bpp-b">' + pc + '</span>' : '📦', bd(x.name), Number(x.stock) <= Number(x.min_alert || 0) ? '<span class="w">' + L('sta finendo', 'قرّب يخلص') + '</span>' : L('in magazzino', 'في المخزن'), '<bdi>' + String(Math.round(Number(x.stock) * 100) / 100).replace('.', ',') + ' ' + E(x.unit || '') + '</bdi>']; })});
   G.push({k: 't', t: L('Vai a', 'روح لـ'), r: tabs().filter(function(t){ return hit(t[2] + ' ' + t[3], w); }).map(function(t){ return ['tab', t[0], t[1], L(t[2], t[3]), '', '']; })});
   if(mg && W.bpSetHub && bpSetHub.find){ S.st = bpSetHub.find(S.q); G.push({k: 's', t: L('Impostazioni', 'الإعدادات'), r: S.st.map(function(x, i){ return ['set', i, E(x.ic), E(L(x.t, x.a)), E(L(x.d, x.da)), '']; })}); }
  }
  return G.filter(function(g){ return g.r.length; });
 }
 function res(){
  var G = groups(), q = S.q.trim(); if(!q) return home(); if(!G.length) return '<p class="mu ce-0">' + (S.wait ? L('Cerco…', 'بدوّر…') : L('Nessun risultato per ', 'مفيش نتيجة لـ ') + '«' + bd(q) + '»') + '</p>' + (!S.wait && staff() && dg(q).length > 8 && W.bpClienti ? '<button type="button" class="go" data-os-a="ce-new">🛒 ' + L('Nuovo ordine con questo numero', 'أوردر جديد بالرقم ده') + '</button>' : '');
  return G.map(function(g){ var n = S.n[g.k] || 4; return '<h4 class="hh4">' + g.t + ' <small>' + g.r.length + '</small></h4>' + g.r.slice(0, n).map(function(r){ return '<button type="button" class="ce-r" data-os-a="ce-' + r[0] + '" data-v="' + E(r[1]) + '"><i>' + r[2] + '</i><span><b>' + r[3] + '</b>' + (r[4] ? '<small>' + r[4] + '</small>' : '') + '</span>' + (r[5] ? '<u>' + r[5] + '</u>' : '') + '</button>'; }).join('') + (g.r.length > n ? '<button type="button" class="ce-m" data-os-a="ce-more" data-v="' + g.k + '">' + L('Mostra altri', 'هات كمان') + ' (' + (g.r.length - n) + ')</button>' : ''); }).join('') + (S.wait ? '<p class="mu">⏳ ' + L('Cerco anche nei giorni passati…', 'بدوّر في الأيام اللي فاتت كمان…') + '</p>' : '');
 }
 function last(){ try{ return JSON.parse(localStorage.getItem('bp_ce_last') || '[]'); }catch(e){ return []; } }
 function keep(){ var q = S.q.trim(); if(q.length < 2 || dg(q).length > 5) return; /* أرقام التليفونات ما بتتحفظش */ try{ localStorage.setItem('bp_ce_last', JSON.stringify([q].concat(last().filter(function(x){ return x !== q; })).slice(0, 6))); }catch(e){} }
 function home(){ var l = last(); return '<p class="mu">' + L('Un nome, un telefono, una via, il n° dell’ordine, una pizza, un codice, un’impostazione…', 'اسم، تليفون، شارع، رقم أوردر، بيتزا، كود خصم، أو أي إعداد…') + '</p>' + (l.length ? '<div class="ce-l">' + l.map(function(x){ return '<button type="button" data-os-a="ce-q" data-v="' + E(x) + '">🕘 ' + bd(x) + '</button>'; }).join('') + '</div>' : ''); }
 function draw(){ var b = D.querySelector('#bpOs .ce-o'); if(b){ var h = res(); if(b.__h !== h){ b.__h = h; b.innerHTML = h; } } }
 async function remote(){
  var q = S.q, my = ++sq, w = N(q).split(' ').filter(Boolean), d = dg(q), onlyN = d && !/[a-z\u0600-\u06ff]/i.test(q); S.wait = false; if(!staff() || typeof sb === 'undefined' || !sb || (q.trim().length < 3 && !d)) return draw();
  var past = !(W.bpPastHidden && bpPastHidden()), jobs = []; S.wait = true; draw();
  if(past){
   var b = sb.from('orders').select('id,created_at,scheduled_at,is_scheduled,customer_name,phone,address,order_type,status,total,payment_method,notes');
   if(onlyN) b = d.length < 7 ? b.eq('id', Number(d)) : b.ilike('phone', '%' + d.replace(/^39(?=\d{9,10}$)/, '').split('').join('%') + '%'); else { var x = w.slice().sort(function(a, c){ return c.length - a.length; })[0].replace(/[%,()*]/g, ''); b = b.or('customer_name.ilike.%' + x + '%,address.ilike.%' + x + '%'); }
   jobs.push(b.order('created_at', {ascending: false}).limit(60).then(function(r){ if(my === sq && !r.error){ S.db = r.data || []; S.dq = q; } }));
  }
  if(/^[a-z0-9-]{4,}$/i.test(q.trim()) && W.bpBuono) jobs.push(sb.from('vouchers').select('*').ilike('code', '%' + q.trim().replace(/[%_]/g, '') + '%').order('created_at', {ascending: false}).limit(8).then(function(r){ if(my === sq && !r.error) S.vo = {q: q, l: r.data || []}; }));
  try{ await Promise.all(jobs.map(function(j){ return Promise.resolve(j).catch(function(){}); })); }catch(e){} if(my === sq){ S.wait = false; draw(); }
 }
 function type(v){ S.q = v; S.n = {}; clearTimeout(tm); draw(); tm = setTimeout(remote, 380); }
 function go(f){ keep(); bpOrdSheet.close(); setTimeout(function(){ try{ f(); }catch(e){ console.warn('[cerca]', e); } }, 40); }
 function open(q){
  if(!W.bpOrdSheet) return; if(typeof q === 'string') S.q = q;
  V = {v: 'x', html: function(){ return ['<div class="ti0"><b>🔍 ' + L('Cerca', 'دوّر') + '</b><small></small></div>', '<input type="search" class="ce-i" enterkeyhint="search" autocomplete="off" value="' + E(S.q) + '" placeholder="' + L('Cerca qualsiasi cosa', 'دوّر على أي حاجة') + '"><div class="ce-o">' + res() + '</div>']; },
   after: function(b){ var i = b.querySelector('.ce-i'); if(i && !i.__c){ i.__c = 1; i.addEventListener('input', function(){ type(i.value); }); i.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); var f = b.querySelector('.ce-r'); if(f) f.click(); else i.blur(); } }); setTimeout(function(){ if(i.isConnected && !S.q){ i.focus(); } }, 60); } },
   tap: function(a, x){
    if(a === 'ce-more') S.n[x] = 60, draw(); else if(a === 'ce-q'){ var i = D.querySelector('#bpOs .ce-i'); i.value = x; type(x); }
    else if(a === 'ce-ord'){ keep(); bpOrdSheet.open(x); } else if(a === 'ce-cust'){ keep(); var c = ords().concat([]).filter(function(o){ return o.phone === x; })[0], n = ''; try{ customerDirectory.forEach(function(y){ if(!n && y.phone === x) n = y.name || ''; }); }catch(e){} bpOrdSheet.customer(x, n || (c && c.customer_name) || ''); }
    else if(a === 'ce-menu'){ keep(); if(W.BP_ROLE === 'manager' && W.bpMenu2) bpMenu2.open(x); else go(function(){ switchTab('new'); }); } else if(a === 'ce-inv'){ keep(); bpMagaz.item(x); } else if(a === 'ce-vou'){ keep(); bpBuono.show(S.vo.l[Number(x)]); }
    else if(a === 'ce-tab') go(function(){ switchTab(x); }); else if(a === 'ce-set'){ var r = S.st[Number(x)].run; go(r); } else if(a === 'ce-new'){ var p = S.q.trim(); go(function(){ bpClienti.order({name: '', phone: p, address: '', note: ''}); }); } else return false;
   }};
  bpOrdSheet.push(V); if(S.q) remote();
 }
 /* ---------- الزرار ---------- */
 function place(){
  var b = id('bpCeB'), app = id('app'), on = !!W.bpOrdSheet && !!W.BP_ROLE && W.BP_ROLE !== 'driver' && app && !app.classList.contains('hidden'); if(!on){ if(b) b.remove(); return; }
  if(!b){ b = D.createElement('button'); b.id = 'bpCeB'; b.type = 'button'; b.className = 'no-print'; b.setAttribute('data-noar', '1'); b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4"/></svg>'; b.onclick = function(){ S.q = ''; open(); }; D.body.appendChild(b); }
  var x = 0, R = ['bpBell', 'bpCarBtn', 'bpShiftBtn'].map(function(i){ var e = id(i); return e && e.getBoundingClientRect(); }); /* b38.505: أول مكان فاضي بعد الجرس، والبعيد ما يزقّش */ if(R[0] && R[0].width) x = R[0].right; R.slice(1).filter(function(r){ return r && r.width && r.top < 44; }).sort(function(a, c){ return a.left - c.left; }).forEach(function(r){ if(!x || r.left < x + 58 && r.right > x) x = Math.max(x, r.right); }); if(!x) x = innerWidth / 2 + 45; if(x + 58 > innerWidth) x = innerWidth - 58; var l = Math.round(x + 9) + 'px'; if(b.style.left !== l) b.style.left = l; b.setAttribute('aria-label', L('Cerca', 'دوّر'));
 }
 setInterval(function(){ if(!D.hidden) place(); }, 1200); W.addEventListener('resize', function(){ setTimeout(place, 200); }); D.readyState === 'loading' ? D.addEventListener('DOMContentLoaded', place) : place();
 D.addEventListener('keydown', function(e){ if((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && String(e.key).toLowerCase() === 'k' && id('bpCeB')){ e.preventDefault(); S.q = ''; open(); } });
 W.bpCerca = {open: open, groups: function(q){ S.q = q; return groups(); }};
})();
