/* ===== b38.30 · clienti esenti dal supplemento consegna sotto la soglia ===== */
(function(){
 if(window.bpFeeEx) return;
 var P='fee:';
 function L(it,ar){try{return window.bpL?bpL(it,ar):it}catch(e){return it}}
 function $(i){return document.getElementById(i)}
 function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function store(){return window.bpP4&&window.bpP4.prefs}
 function min(){try{return bpTplNum('ops.localFreeFrom',0)}catch(e){return 0}}
 function lim(){return euro(min()).replace(/,00/,'')}
 function nk(s){return String(s||'').replace(/\s*(\(|·\s*🛵\s*)(Deliveroo|Glovo|Just Eat)\)?\s*$/i,'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9ء-ي]/g,'')}
 function pk(p){return normalizePhoneKey(p)}
 function list(){var s=store(),r=s?s.raw():{};return Object.keys(r).filter(function(k){return k.indexOf(P)===0&&r[k]&&r[k].v}).map(function(k){return {k:k,name:r[k].v.name||'',phone:r[k].v.phone||''}}).sort(function(a,b){return a.name.localeCompare(b.name)})}
 /* col telefono vale il numero; il nome da solo vale solo se manca il numero (nell'ordine o nella scheda) */
 function match(name,phone){
  if(!(min()>0))return null;
  var p=pk(phone),n=nk(name),all=list(),i,x;
  for(i=0;i<all.length;i++){x=all[i];var xp=pk(x.phone);
   if(p.length>=6){if(xp){if(xp===p)return x}else if(n.length>=3&&nk(x.name)===n)return x}
   else if(n.length>=3&&nk(x.name)===n)return x}
  return null;
 }
 function write(k,v){var s=store();if(!s)return false;var r=s.raw();r[k]={v:v,u:Date.now()};s.save(r);s.later();refresh();return true}
 function add(name,phone){
  name=String(name||'').trim();phone=String(phone||'').trim();var p=pk(phone);
  if(p&&p.length<6)return L('Numero troppo corto.','الرقم قصير.');
  if(!p&&nk(name).length<3)return L('Scrivi il telefono o il nome.','اكتب الرقم أو الاسم.');
  return write(P+(p?'p:'+p:'n:'+nk(name)),{name:name,phone:phone})?'':L('Archivio non pronto, riprova.','الحفظ مش جاهز، جرّب تاني.');
 }
 function form(){var c=$('customer'),p=$('phone');return {name:c?c.value:'',phone:p?p.value:''}}
 function cart(){var f=form();return match(f.name,f.phone)}
 function label(){return L('Esente consegna sotto '+lim(),'معفي من التوصيل تحت '+lim())}
 var rowSig='';
 function row(){
  var t=$('newTab'),b=$('customerLastOrderBanner');if(!t||!b||t.classList.contains('hidden'))return;
  var r=$('bpfxRow');if(!r){r=document.createElement('div');r.id='bpfxRow';r.setAttribute('data-noar','1');b.parentNode.insertBefore(r,b)}
  var f=form(),x=cart(),con=($('type')||{}).value==='Consegna',can=con&&(pk(f.phone).length>=9||(!f.phone&&nk(f.name).length>=3));
  var h='';
  if(min()>0){
   if(x)h='<span class="bpfx-badge">🛵✅ '+E(label())+'</span><button type="button" class="secondary" data-fx="list">⚙️ '+L('Elenco','القائمة')+'</button>';
   else if(can)h='<button type="button" class="secondary" data-fx="quick">➕ '+E(L('Esenta dalla consegna sotto '+lim(),'إعفاء من التوصيل تحت '+lim()))+'</button><button type="button" class="secondary" data-fx="list">⚙️ '+L('Elenco','القائمة')+'</button>';
  }
  if(h!==rowSig||(h&&!r.innerHTML)){rowSig=h;r.innerHTML=h}
 }
 function cards(){
  var box=$('openOrders');if(!box)return;
  Array.prototype.forEach.call(box.children,function(c){
   var id=bpOrderKey(c);if(!id)return;var o=null;for(var i=0;i<orders.length;i++)if(String(orders[i].id)===id){o=orders[i];break}
   var h=c.querySelector('h3');if(!h)return;var pill=h.querySelector('.bpfx-pill'),x=o&&match(o.customer_name,o.phone);
   if(x&&!pill){pill=document.createElement('span');pill.className='bpfx-pill';pill.setAttribute('data-noar','1');pill.textContent='🛵 '+label();h.appendChild(pill)}
   else if(!x&&pill)pill.remove();
  });
 }
 var lastKey=null;
 function watch(){
  var t=$('newTab');if(!t||t.classList.contains('hidden'))return;
  var x=cart(),k=(x?x.k:'')+'|'+(($('type')||{}).value);
  var chip=document.querySelector('#p64Bar [data-w=cust]');if(chip&&chip.classList.contains('bpfx-on')!==!!x)chip.classList.toggle('bpfx-on',!!x);
  if(k!==lastKey){lastKey=k;try{renderCart()}catch(e){console.warn('[bp] fee-ex',e)}}
  row();
 }
 function refresh(){try{lastKey=null;watch();cards();if(window.bpOrdFoldAll)bpOrdFoldAll();draw()}catch(e){console.warn('[bp] fee-ex',e)}}
 function draw(){
  var o=$('bpfxOv');if(!o)return;var all=list();
  o.querySelector('.ls').innerHTML=all.length?all.map(function(x){return '<div class="it"><div><b>'+E(x.name||'—')+'</b><small>'+E(x.phone||L('solo nome','بالاسم فقط'))+'</small></div><button type="button" data-fx="del" data-k="'+E(x.k)+'">🗑️ '+L('Togli','حذف')+'</button></div>'}).join(''):'<small>'+L('Nessun cliente in elenco.','مفيش عملاء في القائمة.')+'</small>';
 }
 function open(){
  if($('bpfxOv'))return;var f=form(),nt=$('newTab'),use=nt&&!nt.classList.contains('hidden')&&!$('rbOv');
  var o=document.createElement('div');o.id='bpfxOv';o.setAttribute('data-noar','1');
  o.innerHTML='<div class="box"><div class="hd"><b>🛵 '+E(label())+'</b><button type="button" data-fx="close">✕</button></div><input data-n autocomplete="off" placeholder="'+L('Nome','الاسم')+'"><input data-p autocomplete="off" type="tel" placeholder="'+L('Telefono (consigliato)','التليفون (مستحسن)')+'"><button type="button" class="add" data-fx="add">➕ '+L('Aggiungi','إضافة')+'</button><div class="msg" style="color:#b42318;font-weight:800"></div><div class="ls"></div></div>';
  document.body.appendChild(o);
  if(use){o.querySelector('[data-n]').value=f.name;o.querySelector('[data-p]').value=f.phone}
  draw();
 }
 document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('[data-fx]');
  if(!t){if(e.target.id==='bpfxOv')e.target.remove();return}
  e.preventDefault();var a=t.getAttribute('data-fx'),o=$('bpfxOv');
  if(a==='list')open();
  else if(a==='close')o&&o.remove();
  else if(a==='quick'){var f=form();if(confirm(L('Esentare dalla consegna sotto '+lim()+': ','إعفاء من التوصيل تحت '+lim()+': ')+(f.name||'')+' '+(f.phone||'')+' ?')){var m=add(f.name,f.phone);if(m)alert(m)}}
  else if(a==='add'){var n=o.querySelector('[data-n]'),p=o.querySelector('[data-p]'),er=add(n.value,p.value);o.querySelector('.msg').textContent=er;if(!er){n.value='';p.value=''}}
  else if(a==='del'){var k=t.getAttribute('data-k'),x=list().filter(function(y){return y.k===k})[0];if(x&&confirm(L('Togliere dall’elenco: ','حذف من القائمة: ')+(x.name||x.phone)+' ?'))write(k,null)}
 },true);
 window.bpFeeEx={match:match,cart:cart,list:list,add:add,open:open,remove:function(k){return write(k,null)}};
 window.bpOrderListAfter=window.bpOrderListAfter||[];
 window.bpOrderListAfter.push(function(id){if(id==='openOrders')cards()});
 /* ultimo controllo prima di salvare (il livello piu' basso gira per ultimo) */
 if(typeof bpAddSaveLayer==='function')bpAddSaveLayer(2,async function(next){try{renderCart()}catch(e){console.warn('[bp] fee-ex',e)}return next()});
 /* reazione immediata a battitura e tocchi (il timer resta di riserva) */
 var deb=0;function soon(ms){clearTimeout(deb);deb=setTimeout(watch,ms)}
 ['input','change','click'].forEach(function(ev){document.addEventListener(ev,function(e){var t=e.target;if(t&&t.closest&&t.closest('#newTab,#rbOv'))soon(ev==='input'?250:120)},true)});
 var cnt=0;
 setInterval(function(){
  if(document.hidden)return;watch();
  var rb=document.querySelector('#rbOv .rb-t');
  if(rb&&!rb.querySelector('.bpfx-rb')&&min()>0){var b=document.createElement('button');b.type='button';b.className='bpfx-rb';b.setAttribute('data-fx','list');b.setAttribute('data-noar','1');b.style.cssText='width:100%;min-height:40px;border-radius:12px;border:1.5px solid #16794b;background:#e7f6ec;color:#0f5c37;font-weight:850';b.textContent='🛵 '+L('Clienti esenti consegna','العملاء المعفيين من التوصيل');rb.appendChild(b)}
  if(++cnt%8===0)cards();
 },600);
})();
