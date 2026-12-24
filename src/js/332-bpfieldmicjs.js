
/* b38.52: (1) rubrica clienti nel modulo buoni (suggerimenti da customerDirectory); (2) microfono 🎤 flottante su ogni campo di testo (dettatura) */
(function(){
 if(window.__bpFMic) return; window.__bpFMic = true;
 function W(e){ try{ if(window.bpWarn) window.bpWarn(e); }catch(x){} }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
 function dg(s){ return String(s || '').replace(/\D/g, ''); }
 /* ---------- rubrica nel modulo buoni: bottone che apre la rubrica completa (ricerca nome/telefono/via/voce) e riporta il cliente scelto ---------- */
 function addRub(){
  var m = document.getElementById('bpVm'); if(!m) return;
  ['vName', 'aName'].forEach(function(id){
   var f = document.getElementById(id); if(!f || document.getElementById('bpVcRub' + id)) return;
   var row = f.closest('.v-row2') || f.parentNode, b = document.createElement('button');
   b.type = 'button'; b.id = 'bpVcRub' + id; b.className = 'no-print';
   b.style.cssText = 'display:block;width:100%;margin:8px 0 2px;min-height:46px;border-radius:12px;border:2px solid #4338ca;background:#eef2ff;color:#3730a3;font-weight:800;font-size:15px';
   b.textContent = '📒 Rubrica clienti · دفتر العملاء';
   b.addEventListener('click', function(){
    if(!window.bpRubrica){ alert('Rubrica non disponibile'); return; }
    window.bpRubrica(function(c){
     try{ var n = document.getElementById(id); if(n && c.name){ n.value = c.name; n.dispatchEvent(new Event('input', {bubbles: true})); }
      var p = document.getElementById('vPhone'); if(p && c.phone){ p.value = c.phone; p.dispatchEvent(new Event('input', {bubbles: true})); } }catch(x){ W(x); }
    });
   });
   row.parentNode.insertBefore(b, row.nextSibling);
  });
 }
 new MutationObserver(function(){ addRub(); }).observe(document.body, {childList: true});
 /* ---------- microfono flottante su ogni campo di testo ---------- */
 var btn = null, cur = null, rec = null, base = '', num = false, hideT = 0;
 function eligible(e){
  if(!e || !e.tagName || e.__vm) return false;
  if(e.tagName === 'INPUT'){ var ty = (e.getAttribute('type') || 'text').toLowerCase(); if(['text', 'search', 'tel', 'email', 'url'].indexOf(ty) < 0) return false; }
  else if(e.tagName !== 'TEXTAREA') return false;
  if(e.readOnly || e.disabled || e.hasAttribute('data-nomic') || e.getAttribute('data-mic') || e.classList.contains('has-mic')) return false;
  if(/pass|pin|key|token|secret|otp|anon|apikey/i.test((e.id || '') + ' ' + (e.name || '') + ' ' + (e.getAttribute('autocomplete') || ''))) return false;
  var f = e.closest('.field') || e.parentNode; if(f && f.querySelector && f.querySelector('.mic-btn,[data-gmic],[data-mic-btn]')) return false;
  try{ var hp = e.parentNode, lv = 0; while(hp && lv < 3){ var bs = hp.querySelectorAll ? hp.querySelectorAll('button') : []; for(var bi = 0; bi < bs.length && bi < 14; bi++){ if(/🎤|🎙/.test(bs[bi].textContent || '') || /mic/i.test((bs[bi].className || '') + ' ' + (bs[bi].id || ''))) return false; } hp = hp.parentNode; lv++; } }catch(x){}
  var r = e.getBoundingClientRect(); return r.width >= 60 && r.height >= 20;
 }
 function mk(){
  if(btn) return btn;
  btn = document.createElement('button'); btn.type = 'button'; btn.id = 'bpFMic'; btn.className = 'no-print'; btn.setAttribute('data-noar', '1'); btn.setAttribute('aria-label', window.bpL ? bpL('Dettatura vocale', 'إملاء صوتي') : 'Dettatura vocale'); btn.textContent = '🎤';
  btn.style.cssText = 'position:fixed;right:8px;z-index:2147483640;display:none;width:36px;height:36px;border-radius:18px;border:2px solid #fff;background:#1d4ed8;color:#fff;font-size:17px;line-height:1;padding:0;opacity:.92;box-shadow:0 2px 6px rgba(0,0,0,.35);touch-action:manipulation';
  btn.addEventListener('pointerdown', function(e){ e.preventDefault(); }); /* niente touchstart/mousedown: bloccherebbero il click */
  btn.addEventListener('click', toggle); document.body.appendChild(btn); return btn;
 }
 /* b38.165: posto fisso in basso a destra: non insegue piu' il campo, il testo o lo scorrimento. Cambia solo se si apre/chiude la tastiera. */
 var fullH = innerHeight;
 function place(){
  if(!cur || !btn) return; if(!document.body.contains(cur)){ btn.style.display = 'none'; return; }
  var vv = window.visualViewport, h = vv ? vv.height : innerHeight;
  fullH = Math.max(fullH, innerHeight);
  var covered = vv ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0;
  var bottom = fullH - h > 150 ? (covered + 8) + 'px' : 'calc(84px + env(safe-area-inset-bottom, 0px))';
  if(btn.style.bottom !== bottom) btn.style.bottom = bottom;
  if(btn.style.display !== 'block') btn.style.display = 'block';
 }
 function setOn(on){ if(btn){ btn.style.background = on ? '#dc2626' : '#1d4ed8'; btn.textContent = on ? '⏹' : '🎤'; } }
 function toggle(){
  if(rec){ try{ rec.stop(); }catch(e){ W(e); } return; }
  var inp = cur; if(!inp) return;
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if(!SR){ try{ alert('Il riconoscimento vocale non è supportato da questo browser.'); }catch(e){} return; }
  var ty = (inp.getAttribute('type') || '').toLowerCase(), im = (inp.getAttribute('inputmode') || '').toLowerCase();
  num = ty === 'tel' || im === 'tel' || im === 'numeric' || im === 'decimal';
  base = (!num && inp.value) ? inp.value.replace(/\s+$/, '') + ' ' : '';
  var r;
  try{ r = new SR(); r.lang = (typeof bpVoiceLang === 'function') ? bpVoiceLang() : 'it-IT'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 3; r.bpSilenceMs = 1800; }catch(e){ W(e); return; }
  r.onresult = function(e){
   var t = ''; for(var i = 0; i < e.results.length; i++){ var x = String(e.results[i][0].transcript || '').trim(); if(x) t += (t ? ' ' : '') + x; }
   var v = t;
   if(num){ try{ v = (typeof bpArDigits === 'function' ? bpArDigits(t) : t).toLowerCase().replace(/[a-z]+/g, function(w){ return (typeof PK_DIG !== 'undefined' && PK_DIG[w] != null) ? PK_DIG[w] : w; }); }catch(e2){} v = v.replace(ty === 'tel' || im === 'tel' ? /[^\d+]/g : /[^\d,.]/g, ''); }
   inp.value = base + v; inp.dispatchEvent(new Event('input', {bubbles: true}));
  };
  r.onend = r.onerror = function(){ rec = null; setOn(false); try{ inp.dispatchEvent(new Event('change', {bubbles: true})); }catch(e){} };
  try{ r.start(); rec = r; setOn(true); try{ inp.focus(); }catch(e){} }catch(e){ W(e); rec = null; setOn(false); }
 }
 document.addEventListener('focusin', function(e){
  clearTimeout(hideT);
  if(rec && e.target !== cur){ try{ rec.stop(); }catch(x){} }
  if(eligible(e.target)){ cur = e.target; mk(); setOn(!!rec); place(); } else if(btn && !rec) btn.style.display = 'none';
 }, true);
 document.addEventListener('focusout', function(e){ if(e.target !== cur) return; clearTimeout(hideT); hideT = setTimeout(function(){ if(btn && !rec && document.activeElement !== cur) btn.style.display = 'none'; }, 350); }, true);
 function onSize(){ if(btn && btn.style.display !== 'none') place(); }
 window.addEventListener('resize', onSize);
 window.addEventListener('orientationchange', function(){ fullH = 0; });
 try{ if(window.visualViewport) window.visualViewport.addEventListener('resize', onSize); }catch(e){}
})();
