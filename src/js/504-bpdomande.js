/* ===== b38.551 · «واحدة واحدة»: التجهيز والتشيك سؤال بسؤال (الوضع السهل) =====
   شاشة واحدة، حاجة واحدة، كلام كبير، وصوت بيقراها. نفس بيانات «تجهيز» (492) و«التشيك» (402): اللي بيتعلّم هنا بيتعلّم هناك.
   الرد بالإيد، أو بالصوت لو زرار المايك مفتوح (bp_dm_mic): أيوه / لسه. */
(function(){
 'use strict';
 var W = window, D = document; if(W.bpDomande) return; var box = null, Q = [], ix = 0, skip = {}, stn = 'pizza', sr = null, pick = null, out = {}, st0 = 0, okN = 0, hearT = 0;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
 function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){} return null; }
 function buzz(p){ try{ navigator.vibrate && navigator.vibrate(p); }catch(e){} }
 function it(){ return L(true, false); } /* الأسماء بلغة الشاشة، فالصوت بيمشي معاها */
 function snd(){ return ls('bp_dm_snd') !== '0'; }
 function say(a, b){ if(!snd() || !W.bpLettura) return; try{ bpLettura.speak(it() ? [{l: 'it', t: a}] : b); }catch(e){} }
 function pic(x){ var h = ''; if(x.pc) try{ h = bpForno.pic('i:' + x.pc, 150); }catch(e){} return h && !/ft-im em/.test(h) ? h : '<i class="ft-im">' + x.i + '</i>'; }
 function build(){
  var l = []; try{ var w = bpPrep.day(); bpPrep.todo(stn).forEach(function(x){ var q = bpPrep.qty(x, w); l.push({t: 'p', id: 'p' + x.k, x: x, q: bpPrep.fm(q.v, x.u)}); }); }catch(e){ console.warn('[domande]', e); }
  try{ bpCheck.quick.cats().forEach(function(c){ l.push({t: 'c', id: 'c' + c.k, c: c}); }); }catch(e){ console.warn('[domande]', e); }
  Q = l.filter(function(q){ return !skip[q.id]; }).concat(l.filter(function(q){ return skip[q.id]; }));
 }
 function read(){ var q = Q[0]; if(!q || pick) return; if(q.t === 'p') say(q.x.n + ': ' + q.q + '. È pronto?', [{l: 'ar', t: q.x.n + '. ' + q.q + '. جاهز؟'}]); else say(q.c.it + ': c’è tutto?', [{l: 'ar', t: q.c.ar + '، كله موجود؟'}]); listen(); }
 function hush(){ clearTimeout(hearT); if(sr) try{ sr.abort(); }catch(e){} sr = null; mic(false); }
 function mic(on){ var b = box && box.querySelector('.dm-mic'); if(b) b.classList.toggle('go', on); }
 /* الرد بالصوت: بعد ما يخلص الكلام، 6 ثواني سمع */
 function listen(){ hush(); if(ls('bp_dm_mic') !== '1' || !W.bpFieldSR) return; hearT = setTimeout(function(){ if(!box) return; var C = null; try{ C = bpFieldSR(); }catch(e){} if(!C) return; var r = sr = new C(); r.lang = it() ? 'it-IT' : 'ar-EG'; r.interimResults = true; r.continuous = false; r.onresult = function(e){ var t = ''; for(var i = 0; i < e.results.length; i++) t += ' ' + e.results[i][0].transcript; if(sr !== r) return; t = t.toLowerCase(); if(/لسه|لا |لأ|لا$|بعدين|ناقص|مش |\bno\b|dopo|manca|non /.test(t + ' ')){ hush(); act('no'); } else if(/ايو|أيو|اه|آه|جاهز|تمام|خلاص|خلص|موجود|\bs[iì]\b|pronto|fatto|c.? tutto|ok/.test(t)){ hush(); act('ok'); } }; r.onend = r.onerror = function(){ if(sr === r){ sr = null; mic(false); } }; try{ r.start(); mic(true); }catch(e){} }, snd() ? 2600 : 200); }
 function draw(){
  if(!box) return; var q = Q[0], left = Q.length, tot = left + okN; box.dir = L('ltr', 'rtl');
  var top = '<div class="dm-h"><button type="button" data-dm="x" aria-label="✕">✕</button><div><i style="transform:scaleX(' + (tot ? okN / tot : 1) + ')"></i></div><button type="button" class="dm-mic' + (ls('bp_dm_mic') === '1' ? ' on' : '') + '" data-dm="mic" aria-label="' + L('Rispondi a voce', 'رد بالصوت') + '">🎙️</button><button type="button" class="' + (snd() ? 'on' : '') + '" data-dm="snd" aria-label="' + L('Voce', 'الصوت') + '">' + (snd() ? '🔊' : '🔇') + '</button></div>';
  if(!q){ box.innerHTML = top + '<div class="dm-b"><i class="ft-im">🎉</i><h2>' + L('Tutto pronto!', 'كله جاهز!') + '</h2><p>' + L('Bravo. Buon lavoro.', 'تسلم إيدك. يلا على الشغل.') + '</p></div><div class="dm-f one"><button type="button" class="ok" data-dm="x">' + L('Chiudi', 'تمام') + '</button></div>'; return; }
  if(pick){ box.innerHTML = top + '<div class="dm-p"><h2>' + pick.i + ' ' + L('Cosa manca?', 'إيه اللي ناقص؟') + '</h2><div>' + pick.l.map(function(x){ return '<button type="button" class="' + (out[x.k] ? 'on' : '') + '" data-dm="it" data-v="' + E(x.k) + '" aria-pressed="' + !!out[x.k] + '"><bdi>' + E(x.n) + '</bdi></button>'; }).join('') + '</div></div><div class="dm-f"><button type="button" data-dm="bk">' + L('Indietro', 'رجوع') + '</button><button type="button" class="ok" data-dm="sv">✓ ' + (Object.keys(out).length ? L('Manca questo', 'ده الناقص') : L('C’è tutto', 'كله موجود')) + '</button></div>'; return; }
  var bk = skip[q.id]; if(q.t === 'p') box.innerHTML = top + '<div class="dm-b">' + pic(q.x) + '<h2><bdi>' + E(q.x.n) + '</bdi></h2><b><bdi>' + q.q + '</bdi></b><p>' + (bk ? '↩︎ ' + L('L’avevi lasciato per dopo', 'سبتها لبعدين') : L('È pronto?', 'جاهز؟')) + '</p></div>';
  else box.innerHTML = top + '<div class="dm-b"><i class="ft-im">' + q.c.i + '</i><h2>' + E(L(q.c.it, q.c.ar)) + '</h2><p>' + (bk ? '↩︎ ' + L('L’avevi lasciato per dopo', 'سبتها لبعدين') : L('C’è tutto?', 'كله موجود؟')) + '</p><small dir="ltr">' + q.c.l.slice(0, 14).map(function(x){ return '<bdi>' + E(x.n) + '</bdi>'; }).join(' · ') + (q.c.l.length > 14 ? '…' : '') + '</small></div>';
  box.innerHTML += '<div class="dm-f"><button type="button" class="no" data-dm="no">' + (q.t === 'p' ? '⏭ ' + L('Dopo', 'لسه') : '⚠️ ' + L('Manca', 'فيه ناقص')) + '</button><button type="button" class="ok" data-dm="ok">✓ ' + (q.t === 'p' ? L('Pronto', 'جاهز') : L('C’è tutto', 'كله موجود')) + '</button></div>';
 }
 function next(done){ var q = Q.shift(); if(!q) return; if(done){ okN++; delete skip[q.id]; } else { skip[q.id] = 1; Q.push(q); } pick = null; out = {}; if(!done && Q.every(function(z){ return skip[z.id]; }) && Q[0].id === st0){ return close(true); } if(!done && !st0) st0 = q.id; if(done && st0 === q.id) st0 = 0; draw(); var b = box.querySelector('.dm-b'); if(b) b.classList.add('in'); if(!Q.length) say('Tutto pronto, bravo!', [{l: 'ar', t: 'كله جاهز، تسلم إيدك'}]); else setTimeout(read, 250); }
 function act(a, v){
  var q = Q[0]; if(a === 'x') return close(); if(a === 'snd'){ ls('bp_dm_snd', snd() ? '0' : '1'); if(!snd()) try{ bpLettura.stop(); }catch(e){} draw(); return read(); } if(a === 'mic'){ ls('bp_dm_mic', ls('bp_dm_mic') === '1' ? '0' : '1'); draw(); return listen(); }
  if(!q) return; buzz(a === 'ok' ? [14, 40, 22] : 12); hush(); try{ bpLettura.stop(); }catch(e){}
  if(a === 'ok'){ if(q.t === 'p') bpPrep.mark(q.x.k); else bpCheck.quick.set(q.c.k, []); return next(true); }
  if(a === 'no'){ if(q.t === 'p') return next(false); pick = q.c; out = {}; draw(); return say('Cosa manca?', [{l: 'ar', t: 'إيه اللي ناقص؟'}]); }
  if(a === 'it'){ if(out[v]) delete out[v]; else out[v] = 1; return draw(); } if(a === 'bk'){ pick = null; return draw(); } if(a === 'sv'){ bpCheck.quick.set(q.c.k, Object.keys(out)); return next(true); }
 }
 async function open(s){ if(box) return; stn = s === 'cucina' ? 'cucina' : 'pizza'; skip = {}; st0 = 0; okN = 0; pick = null; box = D.createElement('div'); box.id = 'bpDmd'; box.className = 'no-print'; box.setAttribute('data-noar', '1'); box.innerHTML = '<div class="dm-b"><i class="ft-im">⏳</i></div>'; (D.getElementById('bpBk') || D.body).appendChild(box); box.addEventListener('click', function(e){ e.stopPropagation(); var b = e.target.closest('[data-dm]'); if(b) act(b.getAttribute('data-dm'), b.getAttribute('data-v')); }); try{ bpPrep.pull(); }catch(e){} try{ await Promise.race([bpCheck.quick.load(stn), new Promise(function(r){ setTimeout(r, 4000); })]); }catch(e){} if(!box) return; build(); draw(); setTimeout(read, 200); }
 function close(p){ if(!box) return; hush(); try{ bpLettura.stop(); }catch(e){} box.remove(); box = null; if(p) try{ ssToast('⏭ ' + L(Q.length + ' cose restano per dopo', 'فاضل ' + Q.length + ' لبعدين')); }catch(e){} try{ bpBanco.paint(); }catch(e){} }
 W.__bpBack && W.__bpBack.push(function(){ if(!box) return false; if(pick){ pick = null; draw(); } else close(); return true; });
 W.bpDomande = {open: open, close: close, isOpen: function(){ return !!box; }};
})();
