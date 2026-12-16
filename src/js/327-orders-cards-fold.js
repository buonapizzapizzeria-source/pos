/* ===== b38.29 · Ordini: schede compresse / aperte (solo #openOrders, mai Storico) ===== */
(function(){
 if(window.__bpOcf) return; window.__bpOcf=1;
 var KEY='bp_ocf_v1',NEAR=30,man={};
 try{man=JSON.parse(sessionStorage.getItem(KEY)||'{}')||{}}catch(e){}
 function store(){try{sessionStorage.setItem(KEY,JSON.stringify(man))}catch(e){}}
 function L(it,ar){try{return window.bpL?bpL(it,ar):it}catch(e){return it}}
 /* solo cassa e gestore: cucina e autisti vedono le schede intere come prima */
 function on(){return window.BP_ROLE==='manager'||window.BP_ROLE==='cashier'}
 function find(id){for(var i=0;i<orders.length;i++)if(String(orders[i].id)===String(id))return orders[i];return null}
 function info(o){
  var u=getOrderUrgencyMeta(o),st=normStatus(o.status);
  var near=u.type==='asap'||!!o.online_pending||u.diffMinutes<=NEAR;
  var key=[st,u.timeLabel,o.scheduled_at||'',o.online_pending?1:0,near?1:0].join('|');
  return {u:u,st:st,near:near,key:key};
 }
 /* la scelta a mano vale finche' non cambiano stato, orario o si entra negli ultimi 30 minuti */
 function isOpen(id,i){var m=man[id];if(m&&m.k===i.key)return m.open;if(m){delete man[id];store()}return i.near}
 function dur(n){n=Math.abs(Math.round(n));if(n<60)return n+'′';return Math.floor(n/60)+'h'+String(n%60).padStart(2,'0')}
 function due(i){
  var u=i.u;
  if(u.type==='asap')return {t:'⚡ '+(u.waitMins||0)+' min',late:!!u.isOverdue};
  if(u.diffMinutes<0)return {t:'🚨 +'+dur(u.diffMinutes),late:true};
  if(u.diffMinutes>=1440)return {t:'⏳ '+Math.ceil(u.diffMinutes/1440)+' gg',late:false};
  return {t:'⏳'+dur(u.diffMinutes),late:false};
 }
 function pay(o,p){
  if(p.paid)return '✅ Pagato';
  if(bpPosDue(o))return '💳 PORTA IL POS';
  var lab=String(bpPayLabel(o.payment_method)||''),c=String(p.cashInfo||''),m=c.match(/Resto:?\s*([^·\]]+)/i);
  if(bpPayKind(o.payment_method)==='cash'){if(m)return lab+' · Resto '+m[1].trim();if(/^Giusto/i.test(c))return lab+' · Giusto'}
  var k=bpPayKind(o.payment_method);return (k==='card'?'💳':k==='app'?'📲':k==='due'?'🕓':'💶')+' '+lab;
 }
 var ICO=[['pizza','🍕'],['panino','🥙'],['box','🥡'],['dolce','🍰'],['bustina','🧂'],['fritto','🍟'],['bevanda','🥤']];
 function pieces(o){
  var n={},its=itemsByOrder.get(o.id)||[];
  its.forEach(function(it){
   if(bpIsSvc(it.product_name))return;var w={k:'panino'};try{w=bpWorkCat(it)}catch(e){}
   var k=w.panz?'fritto':(w.box?'box':w.k);if(!ICO.some(function(x){return x[0]===k}))k='panino';
   n[k]=(n[k]||0)+Number(it.quantity||1);
  });
  return ICO.filter(function(x){return n[x[0]]}).map(function(x){return x[1]+n[x[0]]}).join(' ');
 }
 function span(c,t){var s=document.createElement('span');s.className=c;s.textContent=t;return s}
 function line(){var d=span('ocf-l','');for(var i=0;i<arguments.length;i++)if(arguments[i])d.appendChild(arguments[i]);return d}
 function paint(card){
  var id=bpOrderKey(card),o=id&&find(id);
  var sum=card.querySelector(':scope>.ocf-sum'),bar=card.querySelector(':scope>.ocf-bar');
  if(!o||!on()){card.classList.remove('ocf-min');if(sum)sum.remove();if(bar)bar.remove();return}
  var i=info(o),p=splitTimeAndNotes(o.notes),open=isOpen(id,i),d=due(i),fx=!!(window.bpFeeEx&&bpFeeEx.match(o.customer_name,o.phone));
  if(!sum){sum=document.createElement('div');sum.className='ocf-sum';sum.setAttribute('role','button');sum.tabIndex=0;sum.setAttribute('aria-expanded','false');card.appendChild(sum)}
  if(!bar){bar=document.createElement('button');bar.type='button';bar.className='ocf-bar';bar.setAttribute('data-noar','1');card.appendChild(bar)}
  var lab='▲ '+L('Comprimi','طي الكارت')+' · #'+id;if(bar.textContent!==lab)bar.textContent=lab;
  var sig=[o.customer_name,i.st,i.u.timeLabel,d.t,pay(o,p),pieces(o),o.total,o.order_type,o.source,bpTableNo(o),o.scheduled_at,fx].join('|');
  if(sum.getAttribute('data-sig')!==sig){
   sum.setAttribute('data-sig',sig);sum.textContent='';
   var who=String(o.customer_name||'Cliente'),pm=who.match(/\s*(?:\(|·\s*🛵\s*)(Deliveroo|Glovo|Just Eat)\)?\s*$/i);if(pm){var w=who.slice(0,pm.index).split(/\s+/);who=w.length>1?w[0]+' '+w[1].charAt(0):w[0]}
   var nm=span('ocf-name','#'+id+' · '+who);nm.setAttribute('data-noar','1');
   var src=pm?span('ocf-src','('+pm[1]+')'):(o.source==='online'?span('ocf-src','🌐 Online'):null);if(src)src.setAttribute('data-noar','1');
   var when=/^\d{1,2}:\d{2}$/.test(String(i.u.timeLabel))?i.u.timeLabel:'Subito';
   if(o.is_scheduled&&o.scheduled_at){var s=new Date(o.scheduled_at);if(s.toDateString()!==new Date().toDateString())when=s.toLocaleDateString('it-IT',{day:'2-digit',month:'2-digit'})+' '+when}
   var ot=String(o.order_type||'').toLowerCase(),type=(/consegna|domicilio/.test(ot)?'🛵':/tavolo/.test(ot)?'🍽️':'🛍️')+' '+(bpTableNo(o)?'Tavolo '+bpTableNo(o):(o.order_type||''));
   var stl=i.st;try{stl=bpStLabel(o,i.st).lab}catch(e){}
   var fxt=null;if(fx){fxt=span('bpfx-tag','🛵 Esente');fxt.setAttribute('data-noar','1')}
   sum.appendChild(line(nm,src,fxt,span('ocf-tot',euro(o.total)),span('ocf-arrow','▼')));
   var l2=line(span('ocf-time','🕒 '+when),span('ocf-type',type),span('ocf-st',stl),span('ocf-due'+(d.late?' late':''),d.t));l2.className+=' ocf-l2';sum.appendChild(l2);
   var l3=line(span('ocf-pay',pay(o,p)),span('ocf-it',pieces(o)));l3.className+=' ocf-l3';sum.appendChild(l3);
  }
  card.classList.toggle('ocf-min',!open);
 }
 function cards(){var b=document.getElementById('openOrders');return b?Array.prototype.filter.call(b.children,function(c){return c.classList.contains('order')}):[]}
 function tools(){
  var box=document.getElementById('openOrders');if(!box)return;
  var t=document.getElementById('ocfTools');
  if(!t){t=document.createElement('div');t.id='ocfTools';t.className='no-print';t.setAttribute('data-noar','1');
   t.innerHTML='<button type="button" class="secondary" data-ocf="open"></button><button type="button" class="secondary" data-ocf="close"></button>';box.parentNode.insertBefore(t,box)}
  var a=t.firstChild,b=t.lastChild,la='▼ '+L('Apri tutti','فتح الكل'),lb='▲ '+L('Chiudi tutti','طي الكل');
  if(a.textContent!==la)a.textContent=la;if(b.textContent!==lb)b.textContent=lb;
  t.style.display=on()&&cards().length?'':'none';
 }
 function all(){try{cards().forEach(paint);tools()}catch(e){console.warn('[bp] ocf',e)}}
 window.bpOrdFoldAll=all;
 function set(card,open){var id=bpOrderKey(card),o=id&&find(id);if(!o)return;man[id]={k:info(o).key,open:open};store();card.style.minHeight='';paint(card)}
 document.addEventListener('click',function(e){
  var t=e.target;if(!t.closest)return;
  var tb=t.closest('[data-ocf]');if(tb){var op=tb.getAttribute('data-ocf')==='open';cards().forEach(function(c){set(c,op)});return}
  var card=t.closest('#openOrders>.order');if(!card||!on())return;
  if(card.classList.contains('ocf-min')){e.preventDefault();set(card,true)}
  else if(t.closest('.ocf-bar'))set(card,false);
 });
 document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('ocf-sum')){e.preventDefault();set(e.target.parentNode,true)}});
 window.bpOrderListAfter=window.bpOrderListAfter||[];
 window.bpOrderListAfter.push(function(id){if(id==='openOrders')all()});
 /* apre da sola quando mancano 30 minuti, anche se la lista non viene ridisegnata */
 setInterval(function(){var t=document.getElementById('ordersTab');if(!document.hidden&&t&&!t.classList.contains('hidden'))all()},15000);
})();
