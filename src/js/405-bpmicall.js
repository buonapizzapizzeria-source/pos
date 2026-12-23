/* b38.439 · 🎤 dentro ogni campo di testo: un tocco sull'icona e detti, senza aprire la tastiera.
   L'icona e' uno sfondo del campo (nessun elemento aggiunto): i layout e i ridisegni restano intatti. */
(function(){
 'use strict';
 var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if(window.bpMicAll || !SR) return;
 var D = document, Z = 46, cur = null;
 function L(a, b){ return window.bpL ? bpL(a, b) : a; }
 function esc(s){ return String(s || '').replace(/[&<>]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;'}[c]; }); }
 function buzz(p){ try{ navigator.vibrate && navigator.vibrate(p); }catch(e){} }
 function svg(bg, fg, on){ return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34"><circle cx="17" cy="17" r="17" fill="' + bg + '"/>' + (on ? '<rect x="11.5" y="11.5" width="11" height="11" rx="2.5" fill="' + fg + '"/>' : '<rect x="13.6" y="7.5" width="6.8" height="12" rx="3.4" fill="' + fg + '"/><path d="M10 16.5a7 7 0 0 0 14 0M17 23.5v3.6" fill="none" stroke="' + fg + '" stroke-width="2.1" stroke-linecap="round"/>') + '</svg>') + '")'; }
 var IC = {l: svg('#efe4cb', '#8a4a1e'), d: svg('#4a3a2b', '#f3d9a6'), on: svg('#c0392b', '#fff', 1)};
 function type(e){ return e.tagName === 'TEXTAREA' ? 'area' : (e.getAttribute('type') || 'text').toLowerCase(); }
 function ok(e){
  if(['area', 'text', 'search', 'tel', 'email', 'url', 'number'].indexOf(type(e)) < 0 || e.readOnly || e.disabled || e.hasAttribute('data-nomic') || e.hasAttribute('data-bpmic') || e.hasAttribute('data-mic')) return false;
  if(/pass|\bpin|key|token|secret|otp|apikey|iban|card/i.test([e.id, e.name, e.getAttribute('autocomplete'), e.placeholder].join(' '))) return false;
  /* ha gia' il suo microfono accanto */
  var p = e.parentNode, n = 0; while(p && p !== D.body && n++ < 3){ if(p.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea,select').length > 1) break; if([].some.call(p.querySelectorAll('button,[role=button]'), function(b){ return b.id !== 'bpFMic' && b.className !== 'mic61' && (/🎤|🎙/.test(b.textContent) || /(^|[\s-])mic/i.test(b.className + ' ' + b.id)); })) return false; p = p.parentNode; }
  return true;
 }
 function lum(c){ var m = /(\d+)\D+(\d+)\D+(\d+)/.exec(c || ''); return m ? (m[1] * 299 + m[2] * 587 + m[3] * 114) / 1000 : 0; }
 function draw(e){
  var s = e.__vm, cs = getComputedStyle(e), on = cur && cur.e === e, im = on ? IC.on : lum(cs.color) > 150 ? IC.d : IC.l;
  var pos = s.side + ' 7px ' + (type(e) === 'area' ? 'top 7px' : 'center'), b = s.bg, set = function(k, v){ e.style.setProperty(k, v, 'important'); };
  set('background-image', im + (b ? ', ' + b.i : '')); set('background-position', pos + (b ? ', ' + b.p : '')); set('background-size', '32px 32px' + (b ? ', ' + b.s : '')); set('background-repeat', 'no-repeat' + (b ? ', ' + b.r : ''));
 }
 var PR = ['background-image', 'background-position', 'background-size', 'background-repeat'];
 function off(e){ var s = e.__vm; if(!s) return; e.__vm = null; PR.concat('padding-' + s.side).forEach(function(k){ e.style.removeProperty(k); }); if(s.pad) e.style.setProperty('padding-' + s.side, s.pad, s.pri); }
 function fit(e){
  if(!e.isConnected){ ro.unobserve(e); e.__vo = 0; return; }
  var w = e.offsetWidth, h = e.offsetHeight; if(!w) return; if(w < 128 || h < 30 || !ok(e)){ off(e); return; } if(e.__vm) return;
  var cs = getComputedStyle(e), side = getComputedStyle(e.parentNode).direction === 'rtl' ? 'left' : 'right', k = 'padding-' + side;
  if(cs.textAlign === 'center' && w < 170) return;
  e.__vm = {side: side, pad: e.style.getPropertyValue(k), pri: e.style.getPropertyPriority(k), bg: cs.backgroundImage !== 'none' ? {i: cs.backgroundImage, p: cs.backgroundPosition, s: cs.backgroundSize, r: cs.backgroundRepeat} : null};
  e.style.setProperty(k, Math.max(Z, parseFloat(cs.getPropertyValue(k)) || 0) + 'px', 'important'); draw(e);
 }
 var ro = new ResizeObserver(function(a){ a.forEach(function(x){ fit(x.target); }); });
 function add(e){ if(e.__vo) return; e.__vo = 1; ro.observe(e); }
 function scan(r){ if(r.nodeType !== 1) return; if(/^(INPUT|TEXTAREA)$/.test(r.tagName)) add(r); else if(r.className === 'mic61'){ if([].some.call(r.parentNode ? r.parentNode.querySelectorAll('input,textarea') : [], function(e){ return !e.hasAttribute('data-nomic') && e.offsetWidth >= 128; })) r.style.setProperty('display', 'none', 'important'); } else if(r.firstElementChild) r.querySelectorAll('input,textarea').forEach(add); }
 new MutationObserver(function(m){ for(var i = 0; i < m.length; i++) for(var j = 0; j < m[i].addedNodes.length; j++) scan(m[i].addedNodes[j]); }).observe(D.documentElement, {childList: true, subtree: true}); scan(D.body);

 /* ---------- tocco sull'icona ---------- */
 function hit(e){ var t = e.target; if(!t || !t.__vm) return false; var r = t.getBoundingClientRect(), x = e.clientX; if(!x && !e.clientY) return false; return (t.__vm.side === 'left' ? x - r.left <= Z : r.right - x <= Z) && (type(t) !== 'area' || e.clientY - r.top <= Z + 4); }
 ['pointerdown', 'mousedown'].forEach(function(n){ addEventListener(n, function(e){ if(hit(e)){ e.preventDefault(); e.stopPropagation(); } }, true); });
 addEventListener('click', function(e){ if(!hit(e)) return; e.preventDefault(); e.stopPropagation(); if(cur && cur.e === e.target) stop(); else start(e.target); }, true);

 /* ---------- cosa si sta dettando ---------- */
 function kind(e){ var t = type(e), im = (e.getAttribute('inputmode') || '').toLowerCase(), l = e.closest('label'), s = [e.id, e.name, e.getAttribute('data-f'), e.getAttribute('data-c'), e.placeholder, l && l.textContent].join(' ').toLowerCase(); if(t === 'tel' || im === 'tel' || /telefon|phone|تليفون/.test(s)) return 'tel'; if(t === 'number' || im === 'numeric' || im === 'decimal') return 'num'; if(t === 'email') return 'mail'; if(t === 'search' || /cerca|search|دوّر|ابحث/.test(s)) return 'find'; if(t !== 'area' && /indirizz|addr|عنوان/.test(s)) return 'addr'; if(t !== 'area' && /cliente|customer|nome cliente|اسم العميل|اسم الزبون/.test(s)) return 'name'; return 'text'; }
 function clean(k, a, fin, id){
  var t = a[0], n; try{
   if(id && typeof BP_KIND !== 'undefined' && BP_KIND[id]) return fin ? bpMicApply(id, BP_KIND[id], t) : t;
   if(k === 'tel') return bpArDigits(t).toLowerCase().replace(/[a-z]+/g, function(w){ return PK_DIG[w] != null ? PK_DIG[w] : w; }).replace(/[^\d+]/g, '');
   if(k === 'num'){ n = bpParseNum(t); return n == null ? '' : String(n); }
   if(k === 'mail') return t.toLowerCase().replace(/\s*(chiocciola|at|آت)\s*/g, '@').replace(/\s*(punto|دوت|نقطة)\s*/g, '.').replace(/\s+/g, '');
   if(k === 'name') return /[\u0600-\u06ff]/.test(t) ? t : bpTitle(t);
   if(k === 'addr' && fin){ var v = window.__bpVoiceAddrTest && __bpVoiceAddrTest.evaluate(a, ''); return v && v.official ? v.official + (v.civic ? ' ' + v.civic : '') : __bpc.tidyAddr(t); }
   if(k === 'text' && !/[\u0600-\u06ff]/.test(t)) return t.charAt(0).toUpperCase() + t.slice(1);
  }catch(e){} return t;
 }
 function put(v, last){
  var c = cur, e = c.e; if(!e.isConnected){ var s = [].filter.call(D.querySelectorAll(e.tagName), function(x){ return x.id === e.id && x.placeholder === e.placeholder && x.className === e.className && x.offsetWidth; }); if(s.length !== 1) return; c.e = e = s[0]; if(e.__vm) draw(e); }
  e.value = v; e.dispatchEvent(new Event('input', {bubbles: true})); if(e.tagName === 'TEXTAREA') e.scrollTop = 1e5; if(last) e.dispatchEvent(new Event('change', {bubbles: true}));
 }
 function start(e){
  if(cur) stop(true); var k = kind(e), S = window.SpeechRecognition || window.webkitSpeechRecognition, r = new S(), c = cur = {e: e, k: k, old: e.value, base: k === 'text' && e.value.trim() ? e.value.replace(/\s+$/, '') + ' ' : '', r: r, got: null};
  r.lang = typeof bpVoiceLang === 'function' ? bpVoiceLang() : 'it-IT'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 3; r.bpSilenceMs = type(e) === 'area' ? 2200 : 1500;
  r.onresult = function(ev){ if(cur !== c) return; var a = ['', '', ''], i, j; for(i = 0; i < ev.results.length; i++) for(j = 0; j < 3; j++){ var x = ev.results[i][j] || ev.results[i][0]; a[j] += (a[j] ? ' ' : '') + String(x.transcript || '').trim(); } if(!a[0]) return; c.got = a; var v = clean(k, a, false, e.id); if(v) put(c.base + v); pill(a[0]); };
  r.onerror = function(ev){ if(cur === c && ev && /not-allowed|service-not/.test(ev.error)) c.err = L('Microfono bloccato: permettilo dal lucchetto', 'الميكروفون مقفول: اسمح بيه من القفل فوق'); else if(cur === c && ev && ev.error === 'network') c.err = L('Senza internet non ti sento', 'محتاج نت عشان أسمعك'); };
  r.onend = function(){ if(cur !== c) return; var v = c.got && clean(k, c.got, true, e.id); if(v) put(c.base + v, true); end(c, c.err || (!c.got ? L('Non ho sentito', 'ما سمعتش حاجة') : k === 'num' && !v ? L('Dimmi un numero', 'قول رقم') : '')); };
  if(e.__vm) draw(e); e.classList.add('bp-vm-on'); D.documentElement.classList.add('bp-vm-live'); pill(''); buzz(12); try{ r.start(); }catch(x){ end(c, L('Microfono occupato', 'الميكروفون مشغول')); }
 }
 function stop(now){ var c = cur; if(!c) return; if(now){ try{ c.r.abort(); }catch(e){} end(c, ''); } else try{ c.r.stop(); }catch(e){ end(c, ''); } }
 function end(c, m){ if(cur === c){ cur = null; D.documentElement.classList.remove('bp-vm-live'); } D.querySelectorAll('.bp-vm-on').forEach(function(e){ e.classList.remove('bp-vm-on'); }); if(c.e.__vm) draw(c.e); if(m){ pill('', m); setTimeout(function(){ if(!cur) hide(); }, 1700); } else { buzz([8, 30, 8]); hide(); } }
 function undo(){ var c = cur; if(!c) return; try{ c.r.abort(); }catch(e){} put(c.old, true); end(c, ''); }

 /* ---------- la barra calma in basso ---------- */
 var P = null;
 function pill(t, m){
  if(!P){ P = D.createElement('div'); P.id = 'bpVmP'; P.className = 'no-print'; P.setAttribute('data-noar', '1'); P.innerHTML = '<div role="button" data-v="x"></div><span><i><u></u><u></u><u></u><u></u></i><b></b></span><div role="button" data-v="l"></div><div role="button" data-v="ok"></div>'; ['pointerdown', 'mousedown'].forEach(function(n){ P.addEventListener(n, function(e){ e.preventDefault(); }); }); P.addEventListener('click', function(e){ var b = e.target.closest('[data-v]'), v = b && b.getAttribute('data-v'); if(!cur) return; if(v === 'ok') stop(); else if(v === 'x') undo(); else if(v === 'l'){ var el = cur.e, o = cur.old; undo(); try{ bpVoiceToggle(); }catch(x){} el.value = o; start(el); } }); D.body.appendChild(P); }
  P.dir = L('ltr', 'rtl'); P.className = 'no-print in' + (m ? ' m' : ''); var vv = window.visualViewport, cv = vv ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0; P.style.bottom = 'calc(' + (cv + 18) + 'px + env(safe-area-inset-bottom,0px))';
  var ar = cur && /^ar/.test(cur.r.lang), q = P.children; q[0].textContent = '✕'; q[0].setAttribute('aria-label', L('Annulla', 'رجّع')); q[1].lastChild.innerHTML = m ? esc(m) : t ? '<bdi>' + esc(t) + '</bdi>' : L('Ti ascolto…', 'سامعك…'); q[2].textContent = ar ? 'عربي' : 'IT'; q[3].textContent = '✓'; q[3].setAttribute('aria-label', L('Fatto', 'تمام'));
 }
 function hide(){ if(P) P.classList.remove('in'); }
 addEventListener('visibilitychange', function(){ if(D.hidden && cur) stop(); });
 window.bpMicAll = {start: start, stop: stop, off: off, scan: scan, has: function(e){ return !!e.__vm; }};
})();
