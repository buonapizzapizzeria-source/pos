/* b38.459 · numero ordine = collegamento: un tocco su «#1042» apre l'ordine nello Storico (recensioni, reclami, buoni, chiamate, WhatsApp, turni, avvisi…).
   bpOrd(id) = etichetta sottolineata per gli elenchi. In piu' un solo ascoltatore di click riconosce «#numero» scritto come testo: niente osservatori, niente timer.
   Le schermate di lavoro (schede ordine, cucina, banco, forno, ricevuta) restano com'erano. */
(function(){
 window.bpOrd = function(id){ id = String(id == null ? '' : id).replace(/[^\w-]/g, ''); return /^\d+$/.test(id) ? '<span class="bp-on" role="link" tabindex="0" data-on="' + id + '">#' + id + '</span>' : '#' + id; };
 var c = document.createElement('style'); c.textContent = '.bp-on{display:inline-block;padding:7px 5px;margin:-7px -5px;font-weight:800;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px;cursor:pointer;touch-action:manipulation;border-radius:9px}.bp-on:active{background:rgba(169,50,38,.18)}'; document.head.appendChild(c);
 var NO = 'button,a,input,select,textarea,label,summary,[role=button],[contenteditable],.order,#receiptContainer,#bpRcShot,#bpRcd';
 function hit(e){
  var t = e.target; if(!t || !t.closest || t.closest(NO) || (t.textContent || '').length > 600 || !/#\d/.test(t.textContent || '')) return '';
  var f = t; while(f && f !== document.body){ if(f.onclick || f.hasAttribute('data-id') || f.hasAttribute('data-o') || f.hasAttribute('data-oid') || f.hasAttribute('data-act') || f.hasAttribute('data-a')) return ''; f = f.parentElement; } /* se la riga fa gia' qualcosa, resta quello */
  var r = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null, n = r && r.startContainer, m, re = /#(\d{1,8})\b/g, x = document.createRange(), q; if(!n || n.nodeType !== 3) return '';
  while((m = re.exec(n.data))){ x.setStart(n, m.index); x.setEnd(n, m.index + m[0].length); q = x.getBoundingClientRect(); if(e.clientX >= q.left - 6 && e.clientX <= q.right + 6 && e.clientY >= q.top - 8 && e.clientY <= q.bottom + 8) return m[1]; } return '';
 }
 /* chiude le finestre che coprono lo Storico col loro stesso bottone, cosi' ognuna fa la sua pulizia */
 function uncover(){
  for(var i = 0; i < 5; i++){
   var el = document.elementFromPoint(innerWidth / 2, innerHeight / 2), top = null, p = el; while(p && p !== document.body){ if(getComputedStyle(p).position === 'fixed') top = p; p = p.parentElement; } if(!top) return;
   var b = [].slice.call(top.querySelectorAll('button,[role=button]')).filter(function(y){ return y.offsetWidth && (/^\s*[✕✖×]\s*$/.test(y.textContent) || /^(chiudi|اقفل|إغلاق|قفل)/i.test((y.getAttribute('aria-label') || y.textContent || '').trim())); })[0]; (b || top).click(); /* senza ✕: un tocco sullo sfondo */
   if(top.isConnected && document.elementFromPoint(innerWidth / 2, innerHeight / 2) === el) return;
  }
 }
 function go(id){ if(typeof window.bpGoStorico !== 'function') return; try{ navigator.vibrate && navigator.vibrate(8); }catch(e){} uncover(); window.bpGoStorico(id); setTimeout(uncover, 60); }
 window.bpOpenOrd = go;
 document.addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('.bp-on'), id = t ? t.getAttribute('data-on') : hit(e); if(!id) return; e.preventDefault(); e.stopPropagation(); go(id); }, true);
 document.addEventListener('keydown', function(e){ if(e.key === 'Enter' && e.target.classList && e.target.classList.contains('bp-on')) go(e.target.getAttribute('data-on')); });
})();
