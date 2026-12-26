
(function(){
 if(window.__bpHdrModern) return; window.__bpHdrModern = 1;
 var SYNC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>';
 var UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>';
 function mount(){
  var h = document.querySelector('header'); if(!h) return;
  /* pulsante "Strumenti" vero e proprio (prima era solo un pallino sopra Aggiorna) */
  if(!document.getElementById('bpCollapseBtn')){
   var c = document.createElement('button'); c.type = 'button'; c.id = 'bpCollapseBtn';
   c.setAttribute('aria-label', 'Chiudi barra strumenti'); c.title = 'Chiudi barra strumenti · ضم الشريط';
   c.innerHTML = UP + '<span>Strumenti</span>';
   c.addEventListener('click', function(){ var b = h.querySelector('.brand'); if(b) b.click(); });
   h.appendChild(c);
  }
  /* Aggiorna: decorIcons() lo riduceva alla sola emoji; lo ricostruiamo con icona SVG + etichetta + ora */
  var s = document.getElementById('bpSyncBtn');
  if(s && s.getAttribute('data-bpm') !== '1'){
   s.setAttribute('data-bpm', '1'); s.setAttribute('aria-label', 'تحديث');
   s.innerHTML = '<span class="md"></span><span class="ic">' + SYNC + '</span><span class="lb">تحديث</span><small></small>';
   try{ if(window.__bpLastSync){ var d = new Date(window.__bpLastSync); s.querySelector('small').textContent = ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); } }catch(e){}
  }
  /* colonne bilanciate: 15 icone = 8 + 7, mai una icona orfana */
  var ub = document.getElementById('userBar'); if(!ub || document.documentElement.classList.contains('bp-tl2')) return; /* b38.571: مخفي مع الأدوات الجديدة */
  var n = 0; [].forEach.call(ub.children, function(x){ if(x.tagName === 'BUTTON' && x.offsetParent !== null) n++; });
  if(!n) return;
  var rows = Math.ceil(n / 8), cols = Math.max(4, Math.ceil(n / rows));
  if(ub.style.getPropertyValue('--bpc') !== String(cols)) ub.style.setProperty('--bpc', String(cols));
 }
 function safe(){ try{ mount(); }catch(e){ console.warn('[bp] header v2', e); } }
 window.__bpHdrSafe = safe;
 if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', safe); else safe();
 setInterval(safe, 600);
 window.addEventListener('resize', safe);
})();
