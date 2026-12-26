/* ===== b38.555 · الإعدادات: 🎙️ «النداء بصوتي» (مقفول / شغال / إجباري على كل الأجهزة) + 🕰️ «الشاشات القديمة» (مقفولة إلا لو اتفتحت من هنا) ===== */
(function(){
 'use strict';
 var W = window; if(W.bpVoceCfg) return;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function mgr(){ return W.BP_ROLE === 'manager'; }
 function dev(v){ try{ if(v == null) return localStorage.getItem('bp_voce_dev') !== '0'; if(v) localStorage.removeItem('bp_voce_dev'); else localStorage.setItem('bp_voce_dev', '0'); }catch(e){} return true; }
 function hd(t, s){ return '<div class="ti0"><b>' + t + '</b><small>' + (s || '') + '</small></div>'; }
 function li(a, v, i, t, s, on, off){ return '<button type="button" class="li vc-l' + (on ? ' on' : '') + '" data-os-a="' + a + '" data-v="' + v + '"' + (off ? ' disabled' : '') + ' aria-pressed="' + !!on + '"><i>' + i + '</i><span><b>' + t + '</b><small>' + s + '</small></span><u>' + (on ? '✓' : '') + '</u></button>'; }
 function html(){
  var M = W.bpVoceMia, S = M.cfg(), n = M.need(), m = !S.on ? 0 : S.f ? 2 : 1, full = M.full();
  return [hd('🎙️ ' + L('La mia voce', 'النداء بصوتي'), full ? L('Parole registrate: tutte quelle che servono', 'الكلمات المطلوبة كلها متسجلة') : L('Prima registra le parole', 'سجّل الكلمات الأول')),
   (mgr() ? '<h4 class="hh4">' + L('In tutto il locale', 'في المحل كله') + '</h4>' +
     li('vc-m', 0, '🔇', L('Spenta', 'مقفول'), L('i dispositivi usano la voce del programma', 'الأجهزة تستعمل صوت البرنامج'), m === 0) +
     li('vc-m', 1, '🎙️', L('Accesa', 'شغال'), L('ogni dispositivo può spegnerla da qui', 'وكل جهاز يقدر يقفله من عنده'), m === 1, !full) +
     li('vc-m', 2, '📢', L('Obbligatoria su tutti', 'إجباري على كل الأجهزة'), L('parla anche dove la voce è stata spenta o azzerata', 'يتكلم حتى في الجهاز اللي قافل الصوت أو مصفّره'), m === 2, !full) +
     li('vc-o', S.o ? 0 : 1, '🧾', L('Dì anche «nuovo ordine»', 'ينادي كمان «أوردر جديد»'), L('nella schermata del pizzaiolo e del kebab', 'في شاشة البيتسايولو والكباب'), !!S.o, !M.has('ord')) : '') +
   '<h4 class="hh4">' + L('Questo dispositivo', 'الجهاز ده') + '</h4>' + li('vc-d', dev() ? 0 : 1, '📱', L('Usa la mia voce qui', 'صوتي شغال هنا'), S.f && S.on ? L('obbligatoria: decide il responsabile', 'إجباري من المدير') : L('solo per questo tablet o telefono', 'للتابلت أو التليفون ده بس'), m > 0 && (S.f || dev()), !S.on || !!S.f) +
   '<button type="button" class="li" data-os-a="vc-t"><i>▶️</i><span><b>' + L('Prova', 'جرّب') + '</b><small>' + L('alza anche il volume del dispositivo', 'علّي صوت الجهاز نفسه كمان') + '</small></span><u>›</u></button>' + (mgr() ? '<button type="button" class="li" data-os-a="vc-r"><i>⏺️</i><span><b>' + L('Registra o rifai le parole', 'سجّل الكلمات أو عيدها') + '</b><small>' + (n < 0 ? '25/25' : '') + '</small></span><u>›</u></button>' : '')];
 }
 function open(){ var M = W.bpVoceMia; if(!M) return; var v = {v: 'x', html: html, tap: function(a, x, b){
   if(a === 'vc-m'){ x = Number(x); b.disabled = true; M.save({on: x ? 1 : 0, f: x === 2 ? 1 : 0}).then(done); return; } if(a === 'vc-o'){ M.save({o: Number(x)}).then(done); return; }
   if(a === 'vc-d'){ dev(Number(x)); bpOrdSheet.draw(); return; } if(a === 'vc-t'){ M.demo(); return; } if(a === 'vc-r'){ bpOrdSheet.close(); M.open(); return; } return false; }};
  function done(ok){ if(!ok) try{ ssToast(L('Non salvato: controlla internet', 'ما اتحفظش: بص على النت'), true); }catch(e){} if(bpOrdSheet.top() === v) bpOrdSheet.draw(); }
  bpOrdSheet.push(v); M.pull().then(function(){ if(bpOrdSheet.top() === v) bpOrdSheet.draw(); }); }
 function oldOn(){ try{ return localStorage.getItem('bp_old_ui') === '1'; }catch(e){ return false; } }
 function old(){ var on = oldOn(); if(!confirm(on ? L('Tornare solo alle schermate nuove? La pagina si ricarica.', 'ترجع للشاشات الجديدة بس؟ الصفحة هتعيد التحميل.') : L('Riaprire le schermate di prima su questo dispositivo? La pagina si ricarica.', 'تفتح الشاشات القديمة على الجهاز ده؟ الصفحة هتعيد التحميل.'))) return; try{ if(on) localStorage.removeItem('bp_old_ui'); else localStorage.setItem('bp_old_ui', '1'); }catch(e){} location.reload(); }
 W.bpVoceCfg = {open: open, dev: dev, old: old, oldOn: oldOn};
})();
