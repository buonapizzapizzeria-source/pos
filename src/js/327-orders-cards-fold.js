/* ===== b38.29 · Ordini: schede compresse / aperte (solo #openOrders, mai Storico) =====
   b38.247: chiuse di default, numero del giorno, indirizzo/telefono, borsa e pagamento sulla scheda chiusa,
   pulsanti Consegne / Sala + Asporto. Scelte per dispositivo in bp_ocf_cfg. */
(function(){
 if(window.__bpOcf) return; window.__bpOcf=1;
 var KEY='bp_ocf_v1',NEAR=30,man={};
 try{man=JSON.parse(sessionStorage.getItem(KEY)||'{}')||{}}catch(e){}
 function store(){try{sessionStorage.setItem(KEY,JSON.stringify(man))}catch(e){}}
 function L(it,ar){try{return window.bpL?bpL(it,ar):it}catch(e){return it}}
 var CK='bp_ocf_cfg',kind='',payOpen={};
 function cfg(){var c={closed:true,no:true,contacts:true,bag:true,pay:true,note:true,kinds:true},s={};try{s=JSON.parse(localStorage.getItem(CK)||'{}')||{}}catch(e){}for(var k in c)if(typeof s[k]==='boolean')c[k]=s[k];return c}
 /* solo cassa e gestore: cucina e autisti vedono le schede intere come prima */
 function on(){return window.BP_ROLE==='manager'||window.BP_ROLE==='cashier'}
 function find(id){for(var i=0;i<orders.length;i++)if(String(orders[i].id)===String(id))return orders[i];return null}
 function info(o){
  var u=getOrderUrgencyMeta(o),st=normStatus(o.status);
  var near=u.type==='asap'||!!o.online_pending||u.diffMinutes<=NEAR;
  var key=[st,u.timeLabel,o.scheduled_at||'',o.online_pending?1:0,near?1:0].join('|');
  return {u:u,st:st,near:near,key:key,ck:[st,u.timeLabel,o.scheduled_at||''].join('|'),online:!!o.online_pending};
 }
 /* la scelta a mano vale finche' non cambiano stato, orario o si entra negli ultimi 30 minuti */
 function keyOf(i){return cfg().closed?i.ck:i.key}
 /* un ordine online da confermare resta sempre aperto finche' non lo si chiude a mano */
 function isOpen(id,i){var m=man[id];if(m&&m.k===keyOf(i))return m.open;if(m){delete man[id];store()}return cfg().closed?i.online:i.near}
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
 function el_(tag,c,t){var x=document.createElement(tag);x.className=c;if(t!=null)x.textContent=t;return x}
 function isDel(o){return /consegna|domicilio/i.test(String(o.order_type||''))}
 /* i comandi sulla scheda chiusa non la aprono */
 function ctl(x,fn){x.setAttribute('data-noar','1');x.addEventListener('click',function(e){e.stopPropagation();if(fn){e.preventDefault();fn(e)}});return x}
 function goMaps(o){var a=String(o.address||'');try{a=normalizeDeliveryAddress(o.address)}catch(e){}return 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(a)+'&travelmode=driving&dir_action=navigate'}
 function paint(card){
  var id=bpOrderKey(card),o=id&&find(id);
  var sum=card.querySelector(':scope>.ocf-sum'),bar=card.querySelector(':scope>.ocf-bar');
  if(!o||!on()){card.classList.remove('ocf-min');if(sum)sum.remove();if(bar)bar.remove();return}
  var i=info(o),p=splitTimeAndNotes(o.notes),open=isOpen(id,i),d=due(i),fx=!!(window.bpFeeEx&&bpFeeEx.match(o.customer_name,o.phone));
  if(!sum){sum=document.createElement('div');sum.className='ocf-sum';sum.setAttribute('role','button');sum.tabIndex=0;sum.setAttribute('aria-expanded','false');card.appendChild(sum)}
  if(!bar){bar=document.createElement('button');bar.type='button';bar.className='ocf-bar';bar.setAttribute('data-noar','1');card.appendChild(bar)}
  var lab='▲ '+L('Comprimi','طي الكارت')+' · #'+id;if(bar.textContent!==lab)bar.textContent=lab;
  var c=cfg(),note='',bag=!!(window.bpBag&&bpBag.ok(o.id));try{note=window.bpBag?bpBag.note(o):''}catch(e){}
  var sig=[o.customer_name,i.st,i.u.timeLabel,d.t,pay(o,p),pieces(o),o.total,o.order_type,o.source,bpTableNo(o),o.scheduled_at,fx,o.address,o.phone,o.notes,o.payment_method,note,bag,!!payOpen[id],JSON.stringify(c)].join('|');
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
   var no=null;if(c.no&&window.bpDayNoHtml){no=span('ocf-no','');no.setAttribute('data-noar','1');no.innerHTML=bpDayNoHtml(o)}
   sum.appendChild(line(no,nm,src,fxt,span('ocf-tot',euro(o.total)),span('ocf-arrow','▼')));
   var l2=line(span('ocf-time','🕒 '+when),span('ocf-type',type),span('ocf-st',stl),span('ocf-due'+(d.late?' late':''),d.t));l2.className+=' ocf-l2';sum.appendChild(l2);
   if(c.contacts&&isDel(o)&&(o.phone||o.address)){
    var ad=span('ocf-addr',o.address?'📍 '+o.address:'📞 '+o.phone);ad.setAttribute('data-noar','1');
    var tel=null,nav=null;
    if(o.phone){tel=ctl(el_('a','ocf-q','📞'));tel.href='tel:'+o.phone;tel.setAttribute('aria-label','Chiama')}
    if(o.address){nav=ctl(el_('a','ocf-q','🧭'));nav.href=goMaps(o);nav.target='_blank';nav.rel='noopener';nav.setAttribute('aria-label','Naviga')}
    var la=line(ad,tel,nav);la.className+=' ocf-la';sum.appendChild(la);
   }
   if(c.note&&note){var nt=span('ocf-note','📝 '+note);nt.setAttribute('data-noar','1');sum.appendChild(nt)}
   var l3=line();l3.className+=' ocf-l3';
   if(c.bag&&window.bpBag&&pieces(o)){
    var bg=ctl(el_('button','ocf-chip'+(bag?' ok':''),'👜 '+pieces(o)+' '+(bag?'✅':'☐')),function(){bpBag.toggle(o.id);paint(card)});bg.type='button';l3.appendChild(bg);
   }else l3.appendChild(span('ocf-it',pieces(o)));
   if(c.contacts&&!isDel(o)&&o.phone){var t2=ctl(el_('a','ocf-q','📞'));t2.href='tel:'+o.phone;t2.setAttribute('aria-label','Chiama');l3.appendChild(t2)}
   var canPay=c.pay&&i.st!=='Annullato'&&!(window.bpIsDue&&bpIsDue(o));
   if(canPay){var pb=ctl(el_('button','ocf-chip ocf-paybtn'+(p.paid?' ok':''),pay(o,p)+' ✎'),function(){if(payOpen[id])delete payOpen[id];else payOpen[id]=1;paint(card)});pb.type='button';l3.appendChild(pb)}
   else l3.appendChild(span('ocf-pay',pay(o,p)));
   sum.appendChild(l3);
   if(canPay&&payOpen[id]){
    var box=ctl(el_('div','ocf-paybox'));box.addEventListener('keydown',function(e){e.stopPropagation()});
    var done=function(){paint(card)};
    var pd=ctl(el_('button','ocf-chip'+(p.paid?' ok':''),p.paid?'↩️ Non pagato':'✅ Pagato'),function(){Promise.resolve(bpTogglePaid(o,pd)).then(done)});pd.type='button';box.appendChild(pd);
    if(!p.paid){var ps=ctl(el_('button','ocf-chip',bpPayKind(o.payment_method)==='card'?'💶 Contanti':'💳 Porta il POS'),function(){Promise.resolve(bpTogglePaid(o,ps,'card')).then(done)});ps.type='button';box.appendChild(ps)}
    var rs='';try{rs=bpCardResto(o,p)}catch(e){}
    if(rs){var rw=el_('div','ocf-resto');rw.innerHTML=rs;[].forEach.call(rw.querySelectorAll('[data-cashpick]'),function(b){ctl(b,function(){bpSaveCardCash(o,Number(b.getAttribute('data-cashpick')),b.parentNode)})});box.appendChild(rw)}
    sum.appendChild(box);
   }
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
  kinds();
 }
 /* b38.247 · un tocco: solo consegne, oppure sala + asporto */
 /* la barra rossa dei ritardi e' fissa in alto: i pulsanti si fermano sotto di lei */
 function place(k){var b=document.getElementById('bp35LateBar'),r=b&&b.style.display!=='none'?b.getBoundingClientRect():null,px=r&&r.height&&r.top<120?Math.ceil(r.bottom)+4:0;k.style.top=px+'px';k.style.scrollMarginTop=(px+2)+'px'}
 function openList(){return (orders||[]).filter(function(o){var s=normStatus(o.status);return s!=='Completato'&&s!=='Annullato'&&getOrderUrgencyMeta(o).type!=='future'})}
 function kinds(){
  var tab=document.getElementById('ordersTab');if(!tab)return;
  var k=document.getElementById('ocfKinds');
  if(!k){k=el_('div','no-print');k.id='ocfKinds';k.setAttribute('data-noar','1');
   ['del','loc'].forEach(function(v){var b=el_('button','');b.type='button';b.setAttribute('data-kind',v);k.appendChild(b)});
   var em=el_('div','ocf-none');k.appendChild(em);tab.insertBefore(k,tab.firstChild)}
  var show=on()&&cfg().kinds;if(!show)kind='';
  k.style.display=show?'':'none';
  tab.classList.toggle('ocf-kind',!!kind);
  place(k);
  var list=openList();
  [].forEach.call(k.querySelectorAll('button'),function(b){
   var del=b.getAttribute('data-kind')==='del',a=list.filter(function(o){return isDel(o)===del}),late=a.filter(function(o){return due(info(o)).late}).length;
   var tx=(del?'🛵 Consegne ':'🏠 Sala + Asporto ')+a.length+(late?' · 🚨'+late:'');if(b.textContent!==tx)b.textContent=tx;
   b.className=kind===b.getAttribute('data-kind')?'on':'';b.setAttribute('aria-pressed',b.className?'true':'false');
  });
  var shown=0;cards().forEach(function(c){var o=find(bpOrderKey(c)),hide=!!(kind&&o&&isDel(o)!==(kind==='del'));c.classList.toggle('ocf-hide',hide);if(!hide)shown++});
  var em=k.lastChild;em.textContent=kind&&!shown?L('Nessun ordine aperto qui','مفيش أوردرات مفتوحة هنا'):'';
 }
 /* b38.247 · impostazioni di questo dispositivo */
 function settings(){
  var host=document.getElementById('settingsTab');if(!host||document.getElementById('bpOcfCfg'))return;
  var w=el_('div','');w.id='bpOcfCfg';w.setAttribute('data-noar','1');w.dir='rtl';
  w.appendChild(el_('b','','📋 صفحة Ordini (الجهاز ده)'));
  [['closed','الأوردرات مطوية من الأول'],['kinds','زرارين Consegne / Sala + Asporto'],['no','رقم اليوم (N°)'],['contacts','العنوان والاتصال والخريطة'],['bag','مراجعة الشنطة 👜'],['pay','تغيير الدفع من الكارت'],['note','ملاحظة الأوردر']].forEach(function(k){
   var b=el_('button','secondary');b.type='button';
   var put=function(){b.textContent=(cfg()[k[0]]?'🟢 ':'⚪ ')+k[1]};put();
   b.onclick=function(){var c=cfg();c[k[0]]=!c[k[0]];try{localStorage.setItem(CK,JSON.stringify(c))}catch(e){}put();man={};store();payOpen={};try{renderOrders()}catch(e){}all()};
   w.appendChild(b);
  });
  host.insertBefore(w,host.firstChild);
 }
 document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-tab="settings"]'))setTimeout(settings,120)},true);
 function all(){try{cards().forEach(paint);tools()}catch(e){console.warn('[bp] ocf',e)}}
 window.bpOrdFoldAll=all;
 function set(card,open){var id=bpOrderKey(card),o=id&&find(id);if(!o)return;man[id]={k:keyOf(info(o)),open:open};store();card.style.minHeight='';paint(card)}
 document.addEventListener('click',function(e){
  var t=e.target;if(!t.closest)return;
  var kb=t.closest('[data-kind]');if(kb){var v=kb.getAttribute('data-kind');kind=kind===v?'':v;if(kind){try{statusFilter='Tutti';renderOrders()}catch(x){}}all();if(kind)try{document.getElementById('ocfKinds').scrollIntoView({block:'start'})}catch(x){}return}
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
