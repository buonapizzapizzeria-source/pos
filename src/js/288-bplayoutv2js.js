
try{(function(){
 var open=false;
 function tile(b,icon,label){ if(!b||b.querySelector('.kl')) return; var im=b.querySelector('img'); b.setAttribute('aria-label',b.textContent.trim()||label); b.title=b.getAttribute('aria-label');
  var i=document.createElement('i'); i.className='ki'; if(im) i.appendChild(im); else i.textContent=icon; var s=document.createElement('span'); s.className='kl'; s.textContent=label; b.textContent=''; b.appendChild(i); b.appendChild(s); }
 function apply(){ var t=document.getElementById('kitchenTab'),b=document.getElementById('bpKSet'); if(t) t.classList.toggle('bp-kset',open); if(b) b.setAttribute('aria-expanded',String(open)); }
 function ensure(){
  var t=document.getElementById('kitchenTab'); if(!t) return; var tl=t.querySelector('.topline'); if(!tl) return;
  tile(document.getElementById('bp35KdsBtn'),'📺','Schermo'); tile(tl.querySelector('.pz-open'),'👨‍🍳','Pizzaiolo'); tile(tl.querySelector('.ov-open2'),'🔥','Forno');
  var b=document.getElementById('bpKSet');
  if(!b){ b=document.createElement('button'); b.type='button'; b.id='bpKSet'; tile(b,'⚙️','Opzioni'); b.setAttribute('aria-label','Opzioni pagina: zoom, schermo intero, microfono');
   b.onclick=function(){ open=!open; apply(); window.dispatchEvent(new Event('resize')); }; tl.appendChild(b); }
  else if(tl.lastElementChild!==b) tl.appendChild(b);
  var c=document.getElementById('kitchenCols');
  if(c&&!document.getElementById('bpKSetHint')){ var h=document.createElement('div'); h.id='bpKSetHint'; h.textContent='⏰ Ordine sempre per orario di consegna/ritiro'; var k=document.getElementById('kitchenChips'); k.parentNode.insertBefore(h,k); }
  apply();
 }
 setInterval(ensure,700); ensure();
})();}catch(e){console.error('[bp] layout v2',e)}
