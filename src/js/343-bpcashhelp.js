/* b38.180 · تسهيل تقفيل الكاسة: «رجعت من الجيرو» + مراجعة قبل التقفيل + مطابقة إيصالات البوس */
(function(){
 if(window.__bpCashHelp) return; window.__bpCashHelp = 1;
 var L = function(it, ar){ try{ return bpL(it, ar); }catch(e){ return it; } };
 var cents = function(v){ return Math.round(Number(v || 0) * 100); };
 var eu = function(c){ return euro(c / 100); };
 var st = function(o){ return normStatus(o.status); };
 var kind = function(o){ return bpPayKind(o.payment_method); };
 var paid = function(o){ return BP_PAID_RE.test(String(o.notes || '')); };
 var collected = function(o){ return st(o) === 'Completato' || paid(o); };
 var isDeliv = function(o){ return /consegna|domicilio/i.test(String(o.order_type || '')); };
 var hhmm = function(o){ var d = new Date(o.created_at); return isNaN(d) ? '' : ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); };
 var label = function(o){ return '#' + esc(String(o.id)) + ' · ' + esc(o.customer_name || '') + ' · ' + hhmm(o); };
 var payName = function(k){ return k === 'card' ? '💳 Carta' : k === 'cash' ? '💶 Contanti' : k === 'due' ? '🕓 Da pagare' : '📲 App'; };

 var css = document.createElement('style');
 css.id = 'bpCashHelpCss';
 css.textContent = '.bpch{position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.6);display:flex;align-items:flex-end;justify-content:center}'
  + '.bpch .sh{background:#fff;color:#101828;width:100%;max-width:640px;max-height:92vh;display:flex;flex-direction:column;border-radius:22px 22px 0 0;overflow:hidden}'
  + '.bpch .hd{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:14px 16px;background:#101828;color:#fff;font-weight:900;font-size:17px}'
  + '.bpch .hd button{background:#ffffff22;color:#fff;border:0;border-radius:10px;padding:8px 12px;font-weight:900}'
  + '.bpch .bd{overflow:auto;padding:12px;-webkit-overflow-scrolling:touch}.bpch .ft{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #eaecf0}'
  + '.bpch .ft button{flex:1;border:0;border-radius:14px;padding:14px;font-weight:900;font-size:16px;background:#f2f4f7;color:#101828}.bpch .ft button.go{background:#16794b;color:#fff}.bpch .ft button:disabled{opacity:.45}'
  + '.bpch .c{border:2px solid #eaecf0;border-radius:14px;padding:10px 12px;margin-bottom:10px}.bpch .c.bad{border-color:#fda29b;background:#fef3f2}.bpch .c.warn{border-color:#fedf89;background:#fffaeb}.bpch .c.ok{border-color:#6ce9a6;background:#ecfdf3}'
  + '.bpch .c h4{margin:0 0 6px;font-size:15px}.bpch .c p{margin:4px 0;font-size:13.5px;line-height:1.5}'
  + '.bpch .ln{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 0;border-top:1px dashed #d0d5dd;font-size:13.5px;font-weight:700}'
  + '.bpch .ln button{border:0;border-radius:10px;padding:9px 11px;font-weight:900;background:#e0e7ff;color:#1e2a78;white-space:nowrap}'
  + '.bpch .pm{display:flex;gap:8px;margin-top:8px}.bpch .pm button{flex:1;border:2px solid #d0d5dd;background:#fff;color:#475467;border-radius:12px;padding:12px;font-weight:900;font-size:15px}'
  + '.bpch .pm button.on[data-k=cash]{background:#16794b;border-color:#16794b;color:#fff}.bpch .pm button.on[data-k=card]{background:#175cd3;border-color:#175cd3;color:#fff}.bpch .pm button.on[data-k=due]{background:#475467;border-color:#475467;color:#fff}'
  + '.bpch .g.off{opacity:.45}.bpch .g .top{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:800}.bpch .g .top input{width:22px;height:22px}.bpch .g .top strong{font-size:19px}'
  + '.bpch .in{display:flex;gap:8px}.bpch .in input{flex:1;min-width:0;border:2px solid #d0d5dd;border-radius:12px;padding:11px;font-size:18px;font-weight:900;background:#fff;color:#101828}.bpch .in button{border:0;border-radius:12px;padding:0 18px;font-weight:900;background:#175cd3;color:#fff}'
  + '.bpch .chip{display:inline-block;margin:6px 6px 0 0;padding:5px 10px;border-radius:99px;font-weight:900;font-size:13px;border:0;background:#d1fadf;color:#05603a}.bpch .chip.no{background:#fee4e2;color:#b42318}'
  + '#bpGiroBack,#bpRvBtn{width:100%;border:0;border-radius:14px;padding:14px;font-weight:900;font-size:16px;color:#fff;margin:8px 0;cursor:pointer}#bpGiroBack{background:#6941c6}#bpRvBtn{background:#175cd3}';
 document.head.appendChild(css);

 function sheet(id, title){
  var old = document.getElementById(id); if(old) old.remove();
  var w = document.createElement('div'); w.id = id; w.className = 'bpch'; w.setAttribute('data-noar', '1');
  w.innerHTML = '<div class="sh"><div class="hd"><span>' + title + '</span><button type="button" data-x="1">✕</button></div><div class="bd"></div><div class="ft"></div></div>';
  w.addEventListener('click', function(e){ e.stopPropagation(); if(e.target === w || e.target.closest('[data-x]')){ if(w.__close) w.__close(); else w.remove(); } });
  document.body.appendChild(w);
  return w;
 }
 async function setPay(o, k){
  var m = k === 'card' ? 'Carta' : k === 'due' ? 'Da pagare' : 'Contanti';
  var u = { payment_method: m }, was = String(o.payment_method || '') === 'Da pagare'; if(was && k !== 'due') u.paid_at = bpPayAt(); else if(k === 'due') u.paid_at = null; /* b38.505 */
  var r = await sb.from('orders').update(u).eq('id', o.id).select('id');
  if(r.error) throw r.error;
  if(!r.data || !r.data.length) throw new Error('nessuna riga modificata');
  o.payment_method = m; if('paid_at' in u) o.paid_at = u.paid_at;
 }

 /* ================= 🏁 رجعت من الجيرو ================= */
 function roleOk(){ var r = ''; try{ r = BP_ROLE; }catch(e){} return ['viewer', 'pizzaiolo', 'kitchen', 'kebab', 'cucina', 'sala'].indexOf(r) < 0; }
 function openDeliv(){ return (orders || []).filter(function(o){ return isDeliv(o) && ['Completato', 'Annullato'].indexOf(st(o)) < 0; }); }
 window.bpGiroReturn = function(){
  var out = openDeliv().filter(function(o){ return st(o) === 'In consegna'; });
  var rest = openDeliv().filter(function(o){ return st(o) !== 'In consegna'; });
  if(!out.length && !rest.length){ alert(L('Nessuna consegna aperta.', 'مفيش كونسينيا مفتوحة.')); return; }
  var sel = {}, pay = {}, busy = false;
  /* b38.472: لو كذا واحد بيوصّل في نفس الوقت، يتعلّم على بتوعي أنا بس */
  var me9 = window.bpDrv ? bpDrv.me() : '', who9 = function(o){ return window.bpWho ? bpWho(o) : ''; }, has9 = me9 && out.some(function(o){ return who9(o) === me9; });
  out.forEach(function(o){ sel[o.id] = !has9 || !who9(o) || who9(o) === me9; });
  out.concat(rest).forEach(function(o){ pay[o.id] = kind(o); });
  var w = sheet('bpGiroRet', '🏁 ' + L('Rientro dal giro', 'رجعت من الجيرو')), bd = w.querySelector('.bd'), ft = w.querySelector('.ft');
  function card(o){
   var k = pay[o.id], lock = kind(o) === 'app' || paid(o);
   return '<div class="c g' + (sel[o.id] ? '' : ' off') + '" data-id="' + esc(String(o.id)) + '"><label class="top"><span><input type="checkbox" data-sel="1"' + (sel[o.id] ? ' checked' : '') + '> ' + label(o) + '</span><strong>' + euro(o.total) + '</strong></label>'
    + '<p>' + (who9(o) ? '👤 <b>' + esc(who9(o).split('@')[0]) + '</b> · ' : '') + esc(o.delivery_address || o.address || '') + '</p>'
    + (lock ? '<p><b>' + (kind(o) === 'app' ? '📲 ' + L('Pagato in app', 'مدفوع من التطبيق') : '✅ ' + L('Già pagato', 'مدفوع خلاص') + ' · ' + payName(kind(o))) + '</b></p>'
      : '<div class="pm"><button type="button" data-k="cash" class="' + (k === 'cash' ? 'on' : '') + '">💶 ' + (window.bpL ? bpL('CONTANTI', 'نقدي') : 'CONTANTI') + '</button><button type="button" data-k="card" class="' + (k === 'card' ? 'on' : '') + '">💳 ' + (window.bpL ? bpL('CARTA', 'بطاقة') : 'CARTA') + '</button>' + (kind(o) === 'due' ? '<button type="button" data-k="due" class="' + (k === 'due' ? 'on' : '') + '">🕓 ' + L('Non paga', 'لسه') + '</button>' : '') + '</div>')
    + '</div>';
  }
  function draw(){
   var chosen = out.concat(rest).filter(function(o){ return sel[o.id]; }), cash = 0, pos = 0;
   chosen.forEach(function(o){ if(paid(o)) return; if(pay[o.id] === 'cash') cash += cents(bpNet(o)); else if(pay[o.id] === 'card') pos += cents(bpNet(o)); });
   bd.innerHTML = out.map(card).join('') + (rest.length ? '<p style="font-weight:800;color:#667085">' + L('Altre consegne aperte', 'كونسينيات تانية مفتوحة') + '</p>' + rest.map(card).join('') : '')
    + '<div class="c ok"><h4>' + L('Devi lasciare in cassa', 'المفروض تحط في الكاسة') + ': ' + eu(cash) + '</h4><p>💳 ' + L('Sul POS', 'على البوس') + ': ' + eu(pos) + '</p></div>';
   ft.innerHTML = '<button type="button" data-x="1">' + L('Annulla', 'إلغاء') + '</button><button type="button" class="go" data-go="1"' + (chosen.length && !busy ? '' : ' disabled') + '>' + (busy ? '⏳' : '✅ ' + L('Conferma e chiudi', 'أكد واقفل') + ' (' + chosen.length + ')') + '</button>';
  }
  bd.addEventListener('change', function(e){ var c = e.target.closest('.g'); if(c && e.target.getAttribute('data-sel')){ sel[c.getAttribute('data-id')] = e.target.checked; draw(); } });
  w.addEventListener('click', async function(e){
   var k = e.target.closest('[data-k]');
   if(k && !busy){ var c = k.closest('.g'); pay[c.getAttribute('data-id')] = k.getAttribute('data-k'); sel[c.getAttribute('data-id')] = true; draw(); return; }
   if(!e.target.closest('[data-go]') || busy) return;
   busy = true; draw();
   var chosen = out.concat(rest).filter(function(o){ return sel[o.id]; }), fail = [];
   window.bpPayConfirmed = window.bpPayConfirmed || {};
   for(var i = 0; i < chosen.length; i++){
    var o = chosen[i], id = o.id;
    try{
     if(!paid(o) && kind(o) !== 'app' && pay[id] !== kind(o)) await setPay(o, pay[id]);
     window.bpPayConfirmed[String(id)] = 1;
     await updateOrderStatus(id, 'Completato');
     var now = (orders || []).find(function(x){ return String(x.id) === String(id); });
     if(now && st(now) !== 'Completato') fail.push(id); else try{ selectedRouteOrderIds = selectedRouteOrderIds.filter(function(x){ return String(x) !== String(id); }); }catch(x){}
    }catch(err){ console.error('[bp] rientro giro', err); fail.push(id); }
    delete window.bpPayConfirmed[String(id)];
   }
   w.remove();
   try{ await loadOrders(); }catch(x){}
   if(fail.length) alert(L('Non salvati (controlla la connessione): #', 'ما اتسجلوش (راجع النت): #') + fail.join(', #'));
   else try{ rdToast('✅ ' + L('Giro chiuso', 'الجيرو اتقفل'), chosen.length + ' ' + L('consegne', 'كونسينيا')); }catch(x){}
  });
  draw();
 };
 function giroBtn(){
  var host = document.getElementById('openOrders'); if(!host || !host.parentNode) return;
  var b = document.getElementById('bpGiroBack');
  var n = 0; try{ n = roleOk() ? openDeliv().filter(function(o){ return st(o) === 'In consegna'; }).length : 0; }catch(e){}
  if(!n){ if(b) b.remove(); return; }
  if(!b){ b = document.createElement('button'); b.type = 'button'; b.id = 'bpGiroBack'; b.setAttribute('data-noar', '1'); b.onclick = function(){ window.bpGiroReturn(); }; host.parentNode.insertBefore(b, host); }
  b.textContent = '🏁 ' + L('Rientro dal giro', 'رجعت من الجيرو') + ' (' + n + ')';
 }
 try{ __renderOrdersHooks.push(giroBtn); }catch(e){ console.error('[bp] giro', e); }

 /* ================= 🔎 مراجعة قبل تقفيل الكاسة ================= */
 /* مجموعة أوردرات (واحد أو اتنين) مجموعها = الفرق */
 function combos(list, target){
  var one = list.filter(function(o){ return cents(o.total) === target; }).map(function(o){ return [o]; });
  if(one.length) return { exact: true, sets: one.slice(0, 6) };
  var two = [];
  for(var i = 0; i < list.length && two.length < 6; i++) for(var j = i + 1; j < list.length && two.length < 6; j++) if(cents(list[i].total) + cents(list[j].total) === target) two.push([list[i], list[j]]);
  if(two.length) return { exact: true, sets: two };
  var near = list.filter(function(o){ return Math.abs(cents(o.total) - target) <= 50; }).sort(function(a, b){ return Math.abs(cents(a.total) - target) - Math.abs(cents(b.total) - target); });
  return { exact: false, sets: near.slice(0, 5).map(function(o){ return [o]; }) };
 }
 var okDups = function(){ try{ return JSON.parse(localStorage.getItem('bp_dup_ok') || '[]') || []; }catch(e){ return []; } };
 function dupMoves(moves){
  var seen = {}, out = [], ok = okDups();
  (moves || []).slice().sort(function(a, b){ return a.id - b.id; }).forEach(function(m){
   var k = [m.type, cents(m.amount), m.reason, String(m.note || '').trim().toLowerCase()].join('|'), p = seen[k];
   if(p && Math.abs(new Date(m.ts) - new Date(p.ts)) < 10 * 60000 && ok.indexOf(m.id) < 0) out.push(m);
   seen[k] = m;
  });
  return out;
 }
 var slipKey = function(d){ return 'bp_pos_slips_' + d; };
 function slips(d){ try{ return JSON.parse(localStorage.getItem(slipKey(d)) || '[]') || []; }catch(e){ return []; } }
 function saveSlips(d, a){ try{ localStorage.setItem(slipKey(d), JSON.stringify(a)); }catch(e){} }
 function matchSlips(cards, list){
  var free = cards.slice(), rows = list.map(function(v){
   var i = free.findIndex(function(o){ return cents(o.total) === v; });
   return { v: v, o: i >= 0 ? free.splice(i, 1)[0] : null };
  });
  return { rows: rows, left: free };
 }

 window.bpCashReview = function(closing){
  return new Promise(function(done){
   var S = window.bpCsState && window.bpCsState(); if(!S || !S.D){ done(true); return; }
   var w = sheet('bpCashRv', '🔎 ' + L('Controllo cassa', 'مراجعة الكاسة')), bd = w.querySelector('.bd'), ft = w.querySelector('.ft'), busy = false;
   w.__close = function(v){ w.remove(); done(!!v); };
   function move(o, to){ return '<button type="button" data-o="' + esc(String(o.id)) + '" data-to="' + to + '">→ ' + payName(to) + '</button>'; }
   function line(o, btn){ return '<div class="ln"><span>' + label(o) + ' · <b>' + euro(o.total) + '</b></span>' + btn + '</div>'; }
   function box(cls, title, body){ return '<div class="c ' + cls + '"><h4>' + title + '</h4>' + body + '</div>'; }
   function sugg(list, target, to){
    var r = combos(list, target);
    if(!r.sets.length) return '<p>' + L('Nessun ordine con questo importo.', 'مفيش أوردر بالمبلغ ده. راجع إيصالات البوس أو مصروف مش متسجل.') + '</p>';
    return '<p>' + (r.exact ? L('Sospetti (importo esatto):', 'المشتبه فيهم (نفس المبلغ):') : L('Importi vicini:', 'أقرب مبالغ (مش مطابقة بالظبط):')) + '</p>' + r.sets.map(function(s){ return s.map(function(o){ return line(o, move(o, to)); }).join(''); }).join('');
   }
   function draw(){
    S = window.bpCsState();
    var D = S.D, c = S.c, all = (cassaDayOrders || []).filter(function(o){ return st(o) !== 'Annullato'; });
    var cash = all.filter(function(o){ return kind(o) === 'cash' && collected(o); }), card = all.filter(function(o){ return kind(o) === 'card' && collected(o); });
    var open = all.filter(function(o){ return st(o) !== 'Completato'; }), due = all.filter(function(o){ return kind(o) === 'due'; });
    var h = '', issues = 0, add = function(cls, t, b){ if(cls !== 'ok') issues++; h += box(cls, t, b); };
    /* b38.220 · ملخص اليوم + الأونلاين اللي لسه ما اتأكدش (قبل التقفيل) */
    var sum = function(l){ return l.reduce(function(t, o){ return t + cents(o.total); }, 0); };
    var noTot = document.documentElement.classList.contains('bp-nototals'); /* b38.240 */
    var onl = all.filter(function(o){ return String(o.source || '').toLowerCase() === 'online'; }), onlP = all.filter(function(o){ return o.online_pending; });
    if(!noTot) h += box('', '📊 ' + L('Riepilogo del giorno', 'ملخص اليوم'), '<div class="ln"><span>' + L('Ordini', 'الأوردرات') + ': <b>' + all.length + '</b> · ' + L('Totale', 'الإجمالي') + ': <b>' + eu(sum(all)) + '</b></span></div>'
      + '<div class="ln"><span>💶 ' + L('Contanti', 'كاش') + ': <b>' + eu(sum(cash)) + '</b> · 💳 ' + L('Carta', 'كارت') + ': <b>' + eu(sum(card)) + '</b></span></div>'
      + (onl.length ? '<div class="ln"><span>🌐 Online: <b>' + onl.length + '</b> · ' + eu(sum(onl)) + '</span></div>' : ''));
    if(onlP.length) add('warn', '🌐 ' + onlP.length + ' ' + L('ordini online da confermare', 'أوردر أونلاين لسه ما اتأكدش'), onlP.slice(0, 15).map(function(o){ return line(o, '<span>' + esc(st(o)) + '</span>'); }).join(''));
    if(D.closed) h += box('warn', '🔒 ' + L('Giornata chiusa', 'اليوم مقفول'), '<p>' + L('Per correggere, prima riapri la giornata.', 'علشان تصلح حاجة افتح اليوم الأول (Riapri).') + '</p>');
    var dm = dupMoves(D.moves);
    if(dm.length) add('bad', '👯 ' + L('Movimenti registrati due volte?', 'مصاريف متسجلة مرتين؟'), dm.map(function(m){ return '<div class="ln"><span>' + esc(m.reason) + ' · ' + esc(m.note || '') + ' · <b>' + euro(m.amount) + '</b></span>' + '<span style="display:flex;gap:6px"><button type="button" data-keep="' + m.id + '">✔ ' + L('Voluto', 'مقصودة') + '</button>' + (D.closed ? '' : '<button type="button" data-del="' + m.id + '">🗑 ' + L('Elimina', 'امسح') + '</button>') + '</span>' + '</div>'; }).join(''));
    if(open.length) add('warn', '⏳ ' + open.length + ' ' + L('ordini non completati', 'أوردر لسه مفتوح'), open.slice(0, 15).map(function(o){ return line(o, '<span>' + payName(kind(o)) + ' · ' + esc(st(o)) + '</span>'); }).join('') + '<p>' + L('I contanti di questi non sono contati nel cassetto.', 'الكاش بتاعهم مش محسوب في الدرج لحد ما يتقفلوا.') + '</p>');
    if(due.length) add('warn', '🕓 ' + L('Da pagare', 'أوردرات لسه ما اتدفعتش'), due.map(function(o){ return line(o, D.closed ? '' : move(o, 'cash') + move(o, 'card')); }).join(''));
    if(D.counted == null) add('bad', '🪙 ' + L('Contanti non contati', 'ما كتبتش الكاش اللي عدّيته'), '<p>' + L('Scrivi i contanti contati nel cassetto.', 'عدّ الدرج واكتب الرقم في «Contanti contati».') + '</p>');
    else if(cents(c.diff)){
     var cd = cents(c.diff);
     add('bad', '💶 ' + (cd < 0 ? L('Mancano', 'الدرج ناقص') : L('Ci sono in più', 'الدرج زايد')) + ' ' + eu(Math.abs(cd)),
      '<p>' + (cd < 0 ? L('Forse un ordine segnato Contanti è stato pagato con Carta, o una spesa non registrata.', 'ممكن أوردر متسجل كاش وهو اتدفع كارتة، أو مصروف طلع من الدرج وما اتسجلش.') : L('Forse un ordine segnato Carta è stato pagato in contanti, o un movimento doppio.', 'ممكن أوردر متسجل كارتة وهو اتدفع كاش، أو مصروف متسجل مرتين.')) + '</p>'
      + (D.closed ? '' : sugg(cd < 0 ? cash : card, Math.abs(cd), cd < 0 ? 'card' : 'cash')));
    }
    if(D.pos == null) add('warn', '💳 ' + L('Totale POS mancante', 'رقم البوس مش مكتوب'), '<p>' + L('Scrivi il totale dello scontrino POS.', 'اكتب إجمالي إيصال البوس في خانة «Totale terminale POS».') + '</p>');
    else if(cents(c.posDiff)){
     var pd = cents(c.posDiff);
     add('bad', '💳 ' + L('POS', 'البوس') + ' ' + (pd > 0 ? '+' : '−') + eu(Math.abs(pd)) + ' ' + L('rispetto al sistema', 'عن البرنامج'), D.closed ? '' : sugg(pd > 0 ? cash : card, Math.abs(pd), pd > 0 ? 'card' : 'cash'));
    }
    var sl = slips(S.date), m = matchSlips(card, sl), tot = sl.reduce(function(a, v){ return a + v; }, 0);
    h += '<div class="c"><h4>🧾 ' + L('Abbina gli scontrini POS', 'طابق إيصالات البوس') + '</h4><p>' + L('Scrivi gli importi uno per uno (o separati da spazio).', 'اكتب مبالغ عمليات البوس واحد واحد (أو بينهم مسافة)، والبرنامج يقولك الغلط فين.') + '</p>'
     + '<div class="in"><input type="text" inputmode="decimal" data-slip="1" placeholder="es. 20,80"><button type="button" data-addslip="1">➕</button></div>'
     + m.rows.map(function(r, i){ return '<button type="button" class="chip' + (r.o ? '' : ' no') + '" data-rm="' + i + '">' + (r.o ? '✓ ' : '✗ ') + eu(r.v) + ' ✕</button>'; }).join('');
    if(sl.length){
     h += '<p><b>' + L('Totale scontrini', 'مجموع الإيصالات') + ': ' + eu(tot) + '</b></p>';
     var un = m.rows.filter(function(r){ return !r.o; });
     if(un.length) h += '<p style="color:#b42318"><b>' + L('Sul POS ma non in Carta nel sistema:', 'على البوس ومش متسجلين كارتة:') + '</b></p>' + un.map(function(r){ return '<p>✗ ' + eu(r.v) + '</p>' + (D.closed ? '' : sugg(cash, r.v, 'card')); }).join('');
     if(m.left.length) h += '<p><b>' + L('In Carta nel sistema, non ancora spuntati:', 'متسجلين كارتة ولسه مالقيتش إيصالهم:') + ' (' + m.left.length + ')</b></p>' + m.left.map(function(o){ return line(o, D.closed ? '' : move(o, 'cash')); }).join('');
     else if(!un.length) h += '<p style="color:#05603a"><b>✅ ' + L('Tutto abbinato', 'كله متطابق') + '</b></p>';
    }
    h += '</div>';
    bd.innerHTML = (issues ? '' : box('ok', '✅ ' + L('Tutto in ordine', 'كله تمام'), '')) + h;
    ft.innerHTML = closing
     ? '<button type="button" data-x="1">' + L('Torna e correggi', 'ارجع صلّح') + '</button><button type="button" class="go" data-ok="1">🔒 ' + (issues ? L('Chiudi lo stesso', 'اقفل برضه') : L('Chiudi giornata', 'اقفل اليوم')) + '</button>'
     : '<button type="button" data-x="1">' + L('Chiudi finestra', 'خلاص') + '</button>';
   }
   function addSlips(){
    var i = bd.querySelector('[data-slip]'); if(!i) return;
    var vals = String(i.value).split(/[\s;+]+/).map(function(x){ return cents(parseFloat(x.replace(',', '.'))); }).filter(function(v){ return v > 0; });
    if(!vals.length) return;
    saveSlips(S.date, slips(S.date).concat(vals)); draw();
    var n = bd.querySelector('[data-slip]'); if(n) n.focus();
   }
   bd.addEventListener('keydown', function(e){ if(e.key === 'Enter' && e.target.getAttribute('data-slip')){ e.preventDefault(); addSlips(); } });
   w.addEventListener('click', async function(e){
    if(e.target.closest('[data-ok]')){ w.__close(true); return; }
    if(e.target.closest('[data-addslip]')){ addSlips(); return; }
    var rm = e.target.closest('[data-rm]'); if(rm){ var a = slips(S.date); a.splice(+rm.getAttribute('data-rm'), 1); saveSlips(S.date, a); draw(); return; }
    var keep = e.target.closest('[data-keep]'); if(keep){ try{ localStorage.setItem('bp_dup_ok', JSON.stringify(okDups().concat(Number(keep.getAttribute('data-keep'))).slice(-200))); }catch(x){} draw(); return; }
    var del = e.target.closest('[data-del]'); if(del){ window.csDelMove(Number(del.getAttribute('data-del'))); draw(); return; }
    var b = e.target.closest('[data-to]'); if(!b || busy) return;
    var o = (cassaDayOrders || []).find(function(x){ return String(x.id) === b.getAttribute('data-o'); }); if(!o) return;
    var to = b.getAttribute('data-to');
    if(!confirm('#' + o.id + ' · ' + euro(o.total) + '\n' + payName(kind(o)) + ' → ' + payName(to) + ' ?')) return;
    busy = true; b.textContent = '⏳';
    try{ await setPay(o, to); await window.renderCassaReport(); try{ loadOrders(); }catch(x){} }
    catch(err){ console.error('[bp] cambio pagamento', err); alert(L('Non salvato: controlla la connessione.', 'ما اتسجلش: راجع النت.')); }
    busy = false; if(w.isConnected) draw();
   });
   draw();
  });
 };

 var origClose = window.csClose;
 if(typeof origClose === 'function'){
  window.csClose = async function(){
   var S = window.bpCsState && window.bpCsState();
   if(S && S.D && !S.D.closed){
    window.csRecalc();
    if(!(await window.bpCashReview(true))) return;
   }
   return origClose.apply(this, arguments);
  };
 }
 function reviewBtn(){
  var a = document.getElementById('csActions'); if(!a || document.getElementById('bpRvBtn')) return;
  var b = document.createElement('button'); b.type = 'button'; b.id = 'bpRvBtn'; b.setAttribute('data-noar', '1');
  b.textContent = '🔎 ' + L('Controlla la cassa / scontrini POS', 'راجع الكاسة وإيصالات البوس');
  b.onclick = function(){ window.bpCashReview(false); };
  a.parentNode.insertBefore(b, a);
 }
 setInterval(function(){ if(!document.hidden) try{ reviewBtn(); }catch(e){} }, 800);
})();
