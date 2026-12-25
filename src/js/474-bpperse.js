/* ===== b38.517 · الكلمة اللي ما دخلتش في الأوردر =====
   بعد كل إضافة بالصوت: لو اتقال مكوّن معروف ومش موجود في أي صنف دخل السلة دلوقتي، شريط بيسأل «brie: أزوّدها على Gamberetti؟» بدوسة. مفيش حاجة بتضيع من غير ما تتقال. */
(function(){
 'use strict';
 var W = window, B = null, T = 0; if(W.bpPerse) return;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function stems(t){ var o = {}; ingNorm(t).split(/[^a-z]+/).forEach(function(w){ if(w) o[bpWStem(w)] = 1; }); return o; }
 /* اللي اتقال ومش موجود في الأصناف الجديدة */
 function lost(text, rows){
  var h = {}, o = []; rows.forEach(function(x){ var p = null; try{ p = getActiveMenu().filter(function(q){ return String(q.id) === String(x.menu_id); })[0]; }catch(e){} var all = [x.name, p ? p.name + ' ' + (p.description || '') : x.baseDesc || '', (x.addedIngs || []).join(' '), (x.removedIngs || []).join(' '), x.itemNote || '', x.drink || '']; String(x.name).replace(/^Pizza [^:]*:\s*/, '').split('/').forEach(function(n){ n = ingNorm(n.replace(/\[.*?\]/g, '').replace(/[½¼¾⅓⅔]/g, '')).trim(); getActiveMenu().forEach(function(q){ if(n && ingNorm(q.name) === n) all.push(q.description || ''); }); }); var s = stems(all.join(' ')); Object.keys(s).forEach(function(k){ h[k] = 1; }); });
  arTok(text).forEach(function(w){ var g = bpIngWord(w), k = g && bpWStem(ingNorm(w)); if(g && !h[k] && !h[bpWStem(ingNorm(g))] && o.indexOf(g) < 0) o.push(g); }); return o.slice(0, 3);
 }
 function hide(){ clearTimeout(T); if(B) B.remove(); B = null; }
 function ask(l, nm){
  hide(); var hf = /^Pizza (?:met|\d+ gusti)/i.test(nm); /* نص ونص: الإضافة بتتعمل من الصنف نفسه، هنا تنبيه بس */ B = document.createElement('div'); B.id = 'bpPs'; B.setAttribute('data-noar', '1'); B.dir = L('ltr', 'rtl');
  B.innerHTML = '<p>🤔 ' + L('Ho sentito ', 'سمعت ') + '<b><bdi>' + E(l.join(', ')) + '</bdi></b><small>' + L('ma non è finito nell’ordine.', 'وما دخلتش في الأوردر.') + '</small></p><div><button type="button" class="y">' + (hf ? L('Ho capito, controllo', 'تمام، هراجعه') : '＋ ' + L('Aggiungi a ', 'زوّدها على ') + '<bdi>' + E(nm) + '</bdi>') + '</button><button type="button" class="n">' + L('No', 'لأ') + '</button></div>';
  document.body.appendChild(B); try{ navigator.vibrate && navigator.vibrate([20, 40, 20]); }catch(e){}
  B.querySelector('.n').onclick = hide; B.querySelector('.y').onclick = function(){ hide(); if(hf) return; try{ bpVoiceSmartFinal('extra ' + l.join(' e ')); }catch(e){ console.warn('[perse]', e); } }; T = setTimeout(hide, 20000);
 }
 var IN = false;
 function after(text, was){
  try{ var nw = []; cart.forEach(function(x, k){ if((was[k] || 0) < x.qty) nw.push(x); }); if(!nw.length || AR_RX.test(text)) return; var l = lost(W.bpAsrAliases ? bpAsrAliases(text) : text, nw); if(l.length) ask(l, String(nw[nw.length - 1].name).slice(0, 28)); else hide(); }catch(e){ console.warn('[perse]', e); }
 }
 try{
  if(typeof bpAddVoiceLayer === 'function') bpAddVoiceLayer(60, function(t, next){ if(IN || /^\s*(?:aggiungi|extra|togli|cambia|annulla|metti|senza|pi[uù])\b/i.test(t)) return next(t); var was = {}; cart.forEach(function(x, k){ was[k] = x.qty; }); IN = true; try{ var r = next(t); }finally{ IN = false; } setTimeout(function(){ after(t, was); }, 260); return r; });
 }catch(e){ console.warn('[perse]', e); }
 W.bpPerse = {lost: lost, hide: hide};
})();
