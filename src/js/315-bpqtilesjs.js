
(function(){
 'use strict';
 var I = {
  pen: '<path class="w" d="M3 21l1.3-5.4L15.4 4.5a2.5 2.5 0 0 1 3.5 0l.6.6a2.5 2.5 0 0 1 0 3.5L8.4 19.7z"/><path class="h" d="M14 5.9l4.1 4.1-1.3 1.3-4.1-4.1z"/><path d="M13.5 21.2h7.5"/>',
  cam: '<path class="w" d="M2.3 8.3A2.3 2.3 0 0 1 4.6 6h2.7l1.7-2.6h6l1.7 2.6h2.7a2.3 2.3 0 0 1 2.3 2.3v10.3a2.3 2.3 0 0 1-2.3 2.3H4.6a2.3 2.3 0 0 1-2.3-2.3z"/><circle class="h" cx="12" cy="13.3" r="4.9"/><circle class="w" cx="12" cy="13.3" r="2.9"/><circle class="h" cx="18.4" cy="9" r="1.1"/>',
  gal: '<rect class="w" x="2.3" y="3.8" width="19.4" height="16.4" rx="2.6"/><circle class="h" cx="8.2" cy="9.3" r="2.1"/><path class="h" d="M3.4 18.6l5.3-5.7 3.9 4.1 2.7-2.9 5.3 4.4v.7H3.4z"/>',
  mic: '<rect class="w" x="8.3" y="1.8" width="7.4" height="13" rx="3.7"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3.6"/><path d="M8 21.6h8"/>',
  rec: '<circle cx="12" cy="12" r="9.4"/><circle class="w" cx="12" cy="12" r="5.8"/>',
  aud: '<rect class="w" x="5.6" y="1.5" width="12.8" height="21" rx="2.8"/><rect class="h" x="7.3" y="4.2" width="9.4" height="14.2" rx="1.1"/><path class="w" d="M9.3 7.6c.3-.4.9-.5 1.3-.2l1 .8c.4.3.5.9.2 1.3l-.45.65c.55 1.05 1.4 1.9 2.45 2.45l.65-.45c.4-.3 1-.2 1.3.2l.8 1c.3.4.2 1-.2 1.3l-.75.55c-.65.45-1.5.55-2.25.2-2.2-.95-3.95-2.7-4.9-4.9-.35-.75-.25-1.6.2-2.25z"/><circle class="h" cx="12" cy="20.5" r="1"/>',
  stop: '<rect class="f" x="6" y="6" width="12" height="12" rx="2.5" fill="#fff" stroke="none"/>'
 };
 var LB = {pen: 'Penna', cam: 'Foto', gal: 'Galleria', mic: 'Parla', rec: 'Registra', aud: 'Chiamata'};
 function list(){
  var bar = document.querySelector('#voiceOrderBox .voice-actions-bar'); if(!bar) return [];
  var out = [], f = function(k, el){ if(el && el.parentNode === bar) out.push([k, el]); };
  f('pen', document.getElementById('bpInkBtn'));
  f('cam', document.getElementById('bpCamBtn'));
  f('gal', bar.querySelector('.voice-btn[onclick*="imageOrderInput"]'));
  f('mic', document.getElementById('voiceOrderBtn'));
  f('rec', document.getElementById('recCallBtn'));
  f('aud', bar.querySelector('.voice-btn.file-btn'));
  return out;
 }
 function clean(t){ return String(t || '').replace(/^[^A-Za-z\u00C0-\u024F\u0600-\u06FF0-9]+/, '').replace(/\s+/g, ' ').trim(); }
 function paint(k, b){
  var live = (k === 'mic' && b.classList.contains('listening')) || (k === 'rec' && b.classList.contains('recording'));
  var lb = live ? 'Stop' : LB[k];
  var ic = live ? 'stop' : k, sig = 'v2|' + ic + '|' + lb;
  if(b.getAttribute('data-bpq-sig') === sig && b.querySelector('.bpq-ic')) return;
  b.__bpqBusy = true;
  b.innerHTML = '<span class="bpq-ic" aria-hidden="true"><svg viewBox="0 0 24 24">' + I[ic] + '</svg></span><span class="bpq-lb"></span>';
  b.querySelector('.bpq-lb').textContent = lb;
  b.setAttribute('data-bpq-sig', sig);
  b.classList.toggle('bpq-live', live);
  if(!b.getAttribute('aria-label') || b.__bpqAria) { b.setAttribute('aria-label', lb); b.__bpqAria = true; }
  setTimeout(function(){ b.__bpqBusy = false; }, 0);
 }
 function hook(k, b){
  if(b.__bpq) return; b.__bpq = true;
  b.classList.add('bpq', 'bpq-' + k);
  b.setAttribute('data-bpq-t', b.textContent);
  paint(k, b);
  try{
   new MutationObserver(function(){
    if(b.__bpqBusy) return;
    if(!b.querySelector('.bpq-ic')){ b.setAttribute('data-bpq-t', b.textContent); b.removeAttribute('data-bpq-sig'); }
    paint(k, b);
   }).observe(b, {childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class']});
  }catch(e){}
 }
 function run(){ try{ list().forEach(function(x){ hook(x[0], x[1]); }); }catch(e){} }
 run();
 document.addEventListener('DOMContentLoaded', run);
 window.addEventListener('load', function(){ run(); setTimeout(run, 800); setTimeout(run, 2500); });
 setInterval(function(){ if(!document.hidden) run(); }, 1500);
})();
