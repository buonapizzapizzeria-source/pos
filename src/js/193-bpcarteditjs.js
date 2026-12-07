
/* v118 · tocco su una riga del carrello = scheda rapida di modifica (ingredienti, extra, XL, quantità) */
(function(){
 'use strict';
 function rowKey(row){
  var box=document.getElementById('cart');if(!box||!row)return null;
  var rows=Array.prototype.slice.call(box.querySelectorAll('.cartrow')),keys=Array.from(cart.keys());
  if(rows.length!==keys.length)return null;
  var i=rows.indexOf(row);if(i<0)return null;
  var it=cart.get(keys[i]),nm=row.querySelector('strong');
  if(!it||!nm||nm.textContent.trim()!==String(it.name).trim())return null;   /* sicurezza: la riga deve corrispondere */
  return keys[i];
 }
 function mark(){
  var box=document.getElementById('cart');if(!box)return;
  Array.prototype.forEach.call(box.querySelectorAll('.cartrow'),function(r){
   var k=rowKey(r),ok=false;
   if(k){try{var it=cart.get(k),p=getActiveMenu().filter(function(x){return String(x.id)===String(it.menu_id);})[0];ok=!!p&&(parseIngredients(p.description).length>0||(bpNoteList(bpQkind(p.name,getProductKind(p)))||[]).length>0);}catch(e){ok=false;}}
   r.classList.toggle('bpce-no',!ok);
  });
 }
 setInterval(mark,700);
 document.addEventListener('click',function(e){
  var t=e.target;if(!t||!t.closest)return;
  var row=t.closest('#cart .cartrow');if(!row)return;
  var viaBtn=t.closest('[data-ing-mod]');
  if(!viaBtn&&t.closest('button,a,input,select,textarea,.qty,.cart-mods'))return;      /* + / − / Menu / note: comportamento normale */
  if(!window.bpQS||!bpQS.edit)return;
  var k=rowKey(row);if(!k)return;
  var done=false;try{done=bpQS.edit(k);}catch(er){console.warn(er);}
  if(done){e.stopImmediatePropagation();e.preventDefault();try{navigator.vibrate&&navigator.vibrate(10);}catch(_){}}
 },true);
})();
