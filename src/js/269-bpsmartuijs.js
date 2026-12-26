(function(){
 if(window.__bpSmartUI) return; window.__bpSmartUI = 1;
 var root = document.documentElement;
 function $(id){ return document.getElementById(id); }
 function isOpen(){ return root.classList.contains('p64-voice'); }

 /* chiusura (con breve transizione) */
 function closeSmart(animated){
  try{
   if(!isOpen()){ var b = $('bpSmartBack'); if(b) b.click(); return; }
   if(animated === false){ root.classList.remove('p64-voice', 'bp-sm-closing'); return; }
   if(root.classList.contains('bp-sm-closing')) return;
   root.classList.add('bp-sm-closing');
   setTimeout(function(){ root.classList.remove('p64-voice', 'bp-sm-closing'); }, 220);
  }catch(e){ try{ root.classList.remove('p64-voice', 'bp-sm-closing'); }catch(_){} }
 }
 window.bpSmartClose = closeSmart;

 /* sfondo scuro: tocca fuori dal pannello = chiudi */
 function mkBackdrop(){
  var vb = $('voiceOrderBox'); if(!vb || $('bpSmBackdrop') || !vb.parentNode) return;
  var bd = document.createElement('div'); bd.id = 'bpSmBackdrop'; bd.setAttribute('aria-hidden', 'true');
  bd.addEventListener('click', function(){ closeSmart(); });
  vb.parentNode.insertBefore(bd, vb);
 }
 function syncBackdrop(){
  if(document.documentElement.classList.contains('bp-curtain')) return void setTimeout(syncBackdrop, 900); /* b38.571 */
  var vb = $('voiceOrderBox'), bd = $('bpSmBackdrop'); if(!vb || !bd) return;
  try{ var z = parseInt(getComputedStyle(vb).zIndex, 10); bd.style.zIndex = String(Math.max(1, (isNaN(z) ? 30 : z) - 1)); }catch(e){}
 }

 /* maniglia + trascina in basso per chiudere */
 function attachSwipe(node, vb){
  var y0 = null, dy = 0;
  node.addEventListener('touchstart', function(e){ if(!e.touches || !e.touches[0]) return; y0 = e.touches[0].clientY; dy = 0; vb.style.transition = 'none'; }, {passive: true});
  node.addEventListener('touchmove', function(e){ if(y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); vb.style.transform = 'translateY(' + dy + 'px)'; }, {passive: true});
  function end(){
   if(y0 == null) return;
   vb.style.transition = 'transform .2s ease';
   if(dy > 80){
    vb.style.transform = 'translateY(100%)';
    setTimeout(function(){ closeSmart(false); vb.style.transform = ''; vb.style.transition = ''; }, 180);
   }else{
    vb.style.transform = ''; setTimeout(function(){ vb.style.transition = ''; }, 220);
   }
   y0 = null;
  }
  node.addEventListener('touchend', end); node.addEventListener('touchcancel', end);
 }
 function mkHandle(vb){
  if($('bpSmHandle')) return;
  var h = document.createElement('div'); h.id = 'bpSmHandle'; h.setAttribute('role', 'button'); h.setAttribute('aria-label', 'Chiudi (trascina in basso)'); h.innerHTML = '<i></i>';
  h.addEventListener('click', function(){ closeSmart(); });
  vb.insertBefore(h, vb.firstChild);
  attachSwipe(h, vb);
 }

 /* costruisce intestazione + barra in basso spostando (non clonando) i pulsanti esistenti: ID, onclick e listener restano identici */
 function build(){
  try{
   var vb = $('voiceOrderBox'); if(!vb) return;
   var bar = vb.querySelector('.voice-actions-bar'); if(!bar || !bar.parentNode) return;
   mkBackdrop(); mkHandle(vb);
   var head = $('bpSmHead');
   if(!head){
    head = document.createElement('div'); head.id = 'bpSmHead';
    head.innerHTML = '<div id="bpSmTitle"><b>✨ Ordine rapido</b><small>Testo · foto · voce</small></div><div id="bpSmTools"></div><div id="bpSmChips"></div>';
    bar.parentNode.insertBefore(head, bar);
    attachSwipe($('bpSmTitle'), vb);
   }
   var tools = $('bpSmTools'), chips = $('bpSmChips');
   var gear = document.querySelector('#voiceOrderBox button[title="Impostazioni AI Gemini"]');
   if(gear && gear.parentNode !== tools){ gear.textContent = '⚙️'; gear.setAttribute('aria-label', 'Impostazioni AI'); gear.title = 'Impostazioni AI Gemini'; tools.appendChild(gear); }
   var back = $('bpSmartBack');
   if(back){ if(back.parentNode !== tools){ back.style.cssText = ''; tools.appendChild(back); } }
   else if(!tools.querySelector('#bpSmartBack')){ /* in attesa: lo crea un altro script */ }
   ['bpVsBtn', 'bpMaxBtn'].forEach(function(id){ var b = $(id); if(b && b.parentNode !== chips){ chips.appendChild(b); } });
   var ink = $('bpInkBtn'); if(ink && ink.getAttribute('style')) ink.style.cssText = '';
   /* tools: gear sempre prima di Chiudi */
   if(back && gear && back.parentNode === tools && gear.parentNode === tools && tools.firstChild !== gear) tools.insertBefore(gear, tools.firstChild);

   /* blocco in basso: Estrai Ordine (principale) + AI + Pulisci + Log voce + cestino */
   var row = vb.querySelector('.voice-input-row'); if(!row) return;
   var foot = $('bpSmFoot');
   if(!foot){ foot = document.createElement('div'); foot.id = 'bpSmFoot'; row.appendChild(foot); }
   var btns = Array.prototype.slice.call(row.querySelectorAll('button'));
   btns.forEach(function(b){
    if(b.parentNode === foot) return;
    var oc = b.getAttribute('onclick') || '', tx = b.textContent || '';
    if(oc.indexOf('runFullOrderExtraction(false)') >= 0){ b.classList.add('bp-primary'); b.textContent = '✨ Estrai Ordine'; b.title = 'Estrai l\u2019ordine dal testo (Invio)'; foot.insertBefore(b, foot.firstChild); }
    else if(oc.indexOf('runFullOrderExtraction(true)') >= 0){ b.classList.add('bp-ai'); foot.appendChild(b); }
    else if(/Pulisci|Cancella tutto/.test(tx)){ b.classList.add('bp-clr'); foot.appendChild(b); }
   });
   /* ordine fisso: primario, AI, Pulisci testo (b38.9: Log voce e cestino stanno nella riga «Registro voce» sotto, separata) */
   /* b38.145: نعيد الترتيب بس لو مختلف (كان بيشيل ويرجّع الزراير كل 3 ث) */
   var want = ['.bp-primary', '.bp-ai', '.bp-clr'].map(function(s){ return foot.querySelector(s); }).filter(Boolean);
   var tail = Array.prototype.slice.call(foot.children).slice(-want.length);
   if(!bpW.on || want.some(function(n, i){ return tail[i] !== n; })) want.forEach(function(n){ foot.appendChild(n); });
   ['#bpVlogBtn', '.bp-vlog-del', '.bp-trash'].forEach(function(s){ var n = foot.querySelector(s); var vr = $('bpVlogRow'); if(n && vr) vr.appendChild(n); });
   var vrow = $('bpVlogRow'); if(vrow && vrow.parentNode === row && row.parentNode){ row.parentNode.insertBefore(vrow, row.nextSibling); }
   /* elimina i contenitori ormai vuoti */
   Array.prototype.slice.call(row.children).forEach(function(c){ if(c !== foot && c.tagName === 'DIV' && !c.querySelector('button, textarea, input')) c.remove(); });
   if(foot.parentNode === row && row.lastElementChild !== foot) row.appendChild(foot);
  }catch(e){ try{ console.warn('[bpSmartUI]', e); }catch(_){} }
 }

 /* Esc chiude (se non c'e' una finestra di controllo aperta sopra) */
 document.addEventListener('keydown', function(e){
  if(e.key !== 'Escape' || !isOpen()) return;
  if(document.querySelector('#gemReviewBack, .modal-backdrop:not(.hidden)')) return;
  closeSmart();
 });

 /* auto-chiusura dopo estrazione AI riuscita: l'ordine e' gia' stato inserito/passato alla schermata di controllo */
 function hook(){
  if(window.__bpSmHooked) return;
  var f = window.applyExtractedOrderObject; if(typeof f !== 'function') return;
  window.__bpSmHooked = 1;
  window.applyExtractedOrderObject = function(parsed){
   var r = f.apply(this, arguments);
   try{
    if(parsed && parsed.noOrder !== true && isOpen()){
     try{ if(typeof ssToast === 'function') ssToast('✅ Ordine estratto · controlla e conferma'); }catch(_){}
     setTimeout(function(){ closeSmart(); }, 120);
    }
   }catch(e){}
   return r;
  };
 }

 /* all'apertura: sincronizza sfondo e ricostruisci se serve */
 try{ new MutationObserver(function(){ if(isOpen()){ build(); syncBackdrop(); } }).observe(root, {attributes: true, attributeFilter: ['class']}); }catch(e){}
 function init(){ build(); hook(); syncBackdrop(); }
 if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
 [600, 1600, 4200].forEach(function(t){ setTimeout(init, t); });
 setInterval(function(){ build(); hook(); }, 3000);
})();