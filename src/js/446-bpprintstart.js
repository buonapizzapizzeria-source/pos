/* ===== b38.493 · الورقة تطلع لوحدها وقت بداية الأوردر (زي تطبيقات التوصيل) =====
   مطفية افتراضيًا، وعلى الجهاز اللي متوصل بالطابعة بس. تسجّل أوردراتك طول اليوم عادي، ولما ييجي وقت البداية (من الخطة 293، وبيتغيّر مع الميعاد والزحمة) الورقة تطلع.
   ورقة واحدة في المحل كله: نفس حجز 091 (claim)، واللي اتطبع بالإيد ما يتطبعش تاني. الحالة بتفضل بإيدك. وهي شغالة بتاخد مكان «طباعة لوحدها أول ما يتسجّل». */
(function(){
 'use strict';
 var W = window, D = document, K = 'bp_print_start'; if(W.bpPrintStart) return; var sent = {}, lock = null;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function ts(){ try{ return Number(localStorage.getItem(K)) || 0; }catch(e){ return 0; } }
 function on(){ return ts() > 0; }
 function wake(){ try{ if(on() && !D.hidden && navigator.wakeLock && !lock) navigator.wakeLock.request('screen').then(function(l){ lock = l; l.addEventListener('release', function(){ lock = null; }); }).catch(function(){}); else if(!on() && lock){ lock.release(); lock = null; } }catch(e){} }
 function set(v){ try{ v ? localStorage.setItem(K, String(Date.now())) : localStorage.removeItem(K); }catch(e){} wake(); if(v) setTimeout(tick, 400); }
 var base = W.bpAutoPrintOrder;
 if(typeof base === 'function') W.bpAutoPrintOrder = function(o){ if(on() && !(o && sent[o.id] === 1)) return; return base.apply(this, arguments); };
 function rows(){ if(!W.bpPiano || !W.bpShop) return []; var d = new Date(); d.setHours(0, 0, 0, 0); var t0 = ts(), P = bpPiano.plan(); return P.rows.filter(function(r){ var at = d.getTime() + r.start * 6e4; return r.s === 'Nuovo' && !r.o.online_pending && /^\d+$/.test(String(r.id)) && !bpShop.isPrinted(r.id) && (at >= t0 - 3e5 || new Date(r.o.created_at).getTime() >= t0); }).map(function(r){ return {o: r.o, id: r.id, start: r.start, wait: r.start - P.now}; }); }
 function tick(){
  if(!on() || D.hidden || !base) return; var l; try{ l = rows(); }catch(e){ return; }
  l.forEach(function(r){ if(r.wait > 0 || sent[r.id]) return; if(!(typeof itemsByOrder !== 'undefined' && (itemsByOrder.get(r.id) || []).length)) return; sent[r.id] = 1; W.bpAutoPrintOrder(r.o); try{ bpFlash('🖨️ ' + L('È ora di iniziare: ', 'وقت البداية: ') + '#' + r.id + ' ' + (r.o.customer_name || '')); }catch(e){} });
 }
 setInterval(tick, 10000); D.addEventListener('visibilitychange', function(){ if(!D.hidden){ wake(); setTimeout(tick, 1500); } }); wake();
 function sheet(){
  bpOrdSheet.push({v: 'x', html: function(){
   var o = on(), n = []; try{ n = o ? rows().filter(function(r){ return r.wait > 0; }).slice(0, 4) : []; }catch(e){}
   return ['<div class="ti0"><b>🖨️ ' + L('Stampa all’ora di inizio', 'الطباعة وقت البداية') + '</b><small>' + L('questo dispositivo', 'الجهاز ده') + '</small></div>',
    '<p class="mu">' + L('Registri gli ordini durante il giorno. Quando arriva l’ora di iniziare, il foglio esce da solo per pizzaiolo e cucina.', 'سجّل أوردراتك طول اليوم عادي. لما ييجي وقت البداية الورقة تطلع لوحدها للبيتزايولو والمطبخ.') + '</p><button type="button" class="' + (o ? 'li' : 'go') + '" data-os-a="ps-t">' + (o ? '<i>✅</i><span><b>' + L('Accesa', 'شغالة') + '</b><small>' + L('tocca per spegnere', 'دوس عشان تطفيها') + '</small></span>' : '🖨️ ' + L('Accendi', 'شغّلها')) + '</button>' +
    (n.length ? '<h4 class="hh4">' + L('Prossimi fogli', 'الورق الجاي') + '</h4>' + n.map(function(r){ return '<div class="li"><i>🧾</i><span><b><bdi>' + bpPnApi.hm(r.start) + '</bdi> · <bdi>' + String(r.o.customer_name || '#' + r.id).replace(/</g, '&lt;') + '</bdi></b></span></div>'; }).join('') : '') +
    '<p class="mu">' + L('Accendila solo sul dispositivo collegato alla stampante e lascia il programma aperto. Quello già stampato non esce due volte.', 'شغّلها على الجهاز اللي بيطبع بس، وسيب البرنامج مفتوح قدامك. اللي اتطبع قبل كده ما يطلعش تاني.') + '</p>']; },
   tap: function(a){ if(a !== 'ps-t') return false; set(!on()); bpOrdSheet.draw(); try{ W.bpPnApi && bpPnApi.paint(); }catch(e){} }});
 }
 W.bpPrintStart = {on: on, set: set, sheet: sheet, rows: rows, tick: tick};
})();
