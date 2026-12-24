/* ===== b38.29 · Ordini: schede compresse / aperte =====
   b38.250: stessa scheda compressa anche nello Storico (#allOrders), con scelte proprie in bp_ocf_st_cfg.
   b38.247: chiuse di default, numero del giorno, indirizzo/telefono, borsa e pagamento sulla scheda chiusa,
   pulsanti Consegne / Sala + Asporto. Scelte per dispositivo in bp_ocf_cfg. */
(function(){
 if(window.__bpOcf) return; window.__bpOcf=1;
 var KEY='bp_ocf_v1',NEAR=30,man={};
 try{man=JSON.parse(sessionStorage.getItem(KEY)||'{}')||{}}catch(e){}
 function store(){try{sessionStorage.setItem(KEY,JSON.stringify(man))}catch(e){}}
 function L(it,ar){try{return window.bpL?bpL(it,ar):it}catch(e){return it}}
 var CK='bp_ocf_cfg',kind='',payOpen={},doneArm={};
 var byVia=false;try{byVia=localStorage.getItem('bp_ocf_via')==='1'}catch(e){}
 /* strada senza «via/piazza…», poi il civico */
 function viaKey(o){return String(o.address||'').toLowerCase().replace(/^\s*(via|viale|piazza|p\.?zza|piazzale|vicolo|corso|largo|strada)\s+/,'').trim()}
 var SK='bp_ocf_st_cfg';
 function cfg(S){var c={closed:true,no:true,contacts:true,bag:true,pay:true,note:true,kinds:true,done:true},s={};try{s=JSON.parse(localStorage.getItem(S?SK:CK)||'{}')||{}}catch(e){}for(var k in c)if(typeof s[k]==='boolean')c[k]=s[k];return c}
 /* solo cassa e gestore: cucina e autisti vedono le schede intere come prima */
 function on(){return window.BP_ROLE==='manager'||window.BP_ROLE==='cashier'}
 function inList(l,id){for(var i=0;l&&i<l.length;i++)if(String(l[i].id)===String(id))return l[i];return null}
 function find(id,S){return (S?inList(window.__storList,id):null)||inList(orders,id)}
 function isStor(card){return !!(card.parentNode&&card.parentNode.id==='allOrders')}
 /* dopo un cambio dallo Storico: si ricarica la lista restando sulla stessa scheda */
 function storRefresh(id){window.__storKeep=Number(id);if(window.__storReload)window.__storReload()}
 function info(o){
  var u=getOrderUrgencyMeta(o),st=normStatus(o.status);
  var near=u.type==='asap'||!!o.online_pending||u.diffMinutes<=NEAR;
  var key=[st,u.timeLabel,o.scheduled_at||'',o.online_pending?1:0,near?1:0].join('|');
  return {u:u,st:st,near:near,key:key,ck:[st,u.timeLabel,o.scheduled_at||''].join('|'),online:!!o.online_pending};
 }
 /* la scelta a mano vale finche' non cambiano stato, orario o si entra negli ultimi 30 minuti */
 function keyOf(i,S){return cfg(S).closed?i.ck:i.key}
 /* un ordine online da confermare resta sempre aperto finche' non lo si chiude a mano */
 /* nello Storico, con «chiuse» spento, le schede restano intere come prima */
 function isOpen(id,i,S){var mk=(S?'s':'')+id,m=man[mk];if(m&&m.k===keyOf(i,S))return m.open;if(m){delete man[mk];store()}return cfg(S).closed?i.online:(S?true:i.near)}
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
  var lab=String(bpPayTx(o)||''),c=String(p.cashInfo||''),m=c.match(/Resto:?\s*([^·\]]+)/i);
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
 function goMaps(o){var a=String(o.address||'');try{a=bpNavDest(o).q}catch(e){}return 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(a)+'&travelmode=driving&dir_action=navigate'}
 function paint(card){
  var S=isStor(card),id=bpOrderKey(card),o=id&&find(id,S);
  var sum=card.querySelector(':scope>.ocf-sum'),bar=card.querySelector(':scope>.ocf-bar');
  if(!o||!on()){card.classList.remove('ocf-min');if(sum)sum.remove();if(bar)bar.remove();return}
  var i=info(o),p=splitTimeAndNotes(o.notes),open=isOpen(id,i,S),ended=i.st==='Completato'||i.st==='Annullato',d=S&&ended?{t:'',late:false}:due(i),fx=!!(window.bpFeeEx&&bpFeeEx.match(o.customer_name,o.phone));
  if(!sum){sum=document.createElement('div');sum.className='ocf-sum';sum.setAttribute('role','button');sum.tabIndex=0;sum.setAttribute('aria-expanded','false');card.appendChild(sum)}
  if(!bar){bar=document.createElement('button');bar.type='button';bar.className='ocf-bar';bar.setAttribute('data-noar','1');card.appendChild(bar)}
  var lab='▲ '+L('Comprimi','طي الكارت')+' · #'+id;if(bar.textContent!==lab)bar.textContent=lab;
  var c=cfg(S),note='',bag=!!(window.bpBag&&bpBag.ok(o.id));try{note=window.bpBag?bpBag.note(o):''}catch(e){}
  var sig=[o.dest_lat,o.dest_lng,o.customer_name,i.st,i.u.timeLabel,d.t,pay(o,p),pieces(o),o.total,o.order_type,o.source,bpTableNo(o),o.scheduled_at,fx,o.address,o.phone,o.notes,o.payment_method,note,bag,!!payOpen[id],JSON.stringify(c),!!doneArm[id]].join('|');
  if(sum.getAttribute('data-sig')!==sig){
   sum.setAttribute('data-sig',sig);sum.textContent='';
   var who=String(o.customer_name||'Cliente'),pm=who.match(/\s*(?:\(|·\s*🛵\s*)(Deliveroo|Glovo|Just Eat)\)?\s*$/i);if(pm){var w=who.slice(0,pm.index).split(/\s+/);who=w.length>1?w[0]+' '+w[1].charAt(0):w[0]}
   var nm=span('ocf-name','#'+id+' · '+who);nm.setAttribute('data-noar','1');
   var src=pm?span('ocf-src','('+pm[1]+')'):(o.source==='online'?span('ocf-src','🌐 Online'):null);if(src)src.setAttribute('data-noar','1');
   var when=/^\d{1,2}:\d{2}$/.test(String(i.u.timeLabel))?i.u.timeLabel:'Subito';
   var s=o.is_scheduled&&o.scheduled_at?new Date(o.scheduled_at):(S&&o.created_at?new Date(o.created_at):null);
   if(s){if(S&&!o.is_scheduled&&when==='Subito')when=s.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});if(s.toDateString()!==new Date().toDateString())when=s.toLocaleDateString('it-IT',{day:'2-digit',month:'2-digit'})+' '+when}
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
    /* quanto e' lontano il punto, PRIMA di partire */
    if(o.address){var nd=null;try{nd=bpNavDest(o)}catch(e){}
     if(nd&&nd.km!=null){var kt=nd.km.toFixed(1).replace('.',','),pn=span('ocf-pin'+(nd.bad?' bad':''),nd.bad?'⚠️ '+L('Punto sospetto a '+kt+' km: navigo con l’indirizzo','الدبوس مشكوك فيه ('+kt+' كم): الملاحة بالعنوان'):'📌 '+kt+' '+L('km dal locale','كم من المحل'));pn.setAttribute('data-noar','1');sum.appendChild(pn)}}
    if(o.address&&window.bpDelBar&&i.st!=='Completato'&&i.st!=='Annullato'){var bw=ctl(el_('div','ocf-bpd',''));bw.innerHTML=bpDelBar(o,{nodone:1});sum.appendChild(bw)}
   }
   if(c.note&&note){var nt=span('ocf-note','📝 '+note);nt.setAttribute('data-noar','1');sum.appendChild(nt)}
   var l3=line();l3.className+=' ocf-l3';
   if(c.bag&&window.bpBag&&pieces(o)){
    var bg=ctl(el_('button','ocf-chip'+(bag?' ok':''),'👜 '+pieces(o)+' '+(bag?'✅':'☐')),function(){bpBag.toggle(o.id);paint(card)});bg.type='button';bg.setAttribute('data-bagchip',o.id);l3.appendChild(bg);
   }else l3.appendChild(span('ocf-it',pieces(o)));
   if(c.contacts&&!isDel(o)&&o.phone){var t2=ctl(el_('a','ocf-q','📞'));t2.href='tel:'+o.phone;t2.setAttribute('aria-label','Chiama');l3.appendChild(t2)}
   var canPay=c.pay&&i.st!=='Annullato'&&!(window.bpIsDue&&bpIsDue(o));
   if(canPay){var pb=ctl(el_('button','ocf-chip ocf-paybtn'+(p.paid?' ok':''),pay(o,p)+' ✎'),function(){if(payOpen[id])delete payOpen[id];else payOpen[id]=1;paint(card)});pb.type='button';l3.appendChild(pb)}
   else l3.appendChild(span('ocf-pay',pay(o,p)));
   var pk=bpPayKind(o.payment_method);
   if(canPay&&!p.paid&&(pk==='cash'||pk==='card')){var sw=ctl(el_('button','ocf-chip ocf-swap',pk==='card'?'⇄ 💶':'⇄ 💳'),function(){sw.disabled=true;Promise.resolve(bpTogglePaid(o,sw,'card')).then(function(){paint(card);if(S)storRefresh(o.id)})});sw.type='button';sw.setAttribute('aria-label',pk==='card'?'Passa a contanti':'Passa a carta');l3.appendChild(sw)}
   /* «تم»: per contanti/carta la domanda «Come ha pagato?» fa da conferma, negli altri casi serve un secondo tocco */
   if(c.done&&!i.online&&i.st!=='Completato'&&i.st!=='Annullato'){
    var dn=ctl(el_('button','ocf-chip ocf-done',doneArm[id]?L('❓ Conferma','❓ تأكيد'):L('✅ Fatto','✅ تم')),function(){
     var asks=(pk==='cash'||pk==='card')&&!(window.bpIsApp&&bpIsApp(o));
     if(!asks&&!doneArm[id]){doneArm[id]=1;paint(card);setTimeout(function(){if(doneArm[id]){delete doneArm[id];all();stor()}},4000);return}
     delete doneArm[id];dn.disabled=true;var again=function(){all();stor()};Promise.resolve(updateOrderStatus(o.id,'Completato')).then(again,again);
    });dn.type='button';l3.appendChild(dn)}
   sum.appendChild(l3);
   if(canPay&&payOpen[id]){
    var box=ctl(el_('div','ocf-paybox'));box.addEventListener('keydown',function(e){e.stopPropagation()});
    var done=function(){paint(card);if(S)storRefresh(o.id)};
    var pd=ctl(el_('button','ocf-chip'+(p.paid?' ok':''),p.paid?'↩️ Non pagato':'✅ Pagato'),function(){Promise.resolve(bpTogglePaid(o,pd)).then(done)});pd.type='button';box.appendChild(pd);
    if(!p.paid){var ps=ctl(el_('button','ocf-chip',bpPayKind(o.payment_method)==='card'?'💶 Contanti':'💳 Porta il POS'),function(){Promise.resolve(bpTogglePaid(o,ps,'card')).then(done)});ps.type='button';box.appendChild(ps)}
    var rs='';try{rs=bpCardResto(o,p)}catch(e){}
    if(rs){var rw=el_('div','ocf-resto');rw.innerHTML=rs;[].forEach.call(rw.querySelectorAll('[data-cashpick]'),function(b){ctl(b,function(){Promise.resolve(bpSaveCardCash(o,Number(b.getAttribute('data-cashpick')),b.parentNode)).then(function(){if(S)storRefresh(o.id)})})});box.appendChild(rw)}
    sum.appendChild(box);
   }
  }
  card.classList.toggle('ocf-min',!open);
 }
 function cards(box){var b=document.getElementById(box||'openOrders');return b?Array.prototype.filter.call(b.children,function(c){return c.classList.contains('order')}):[]}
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
 function storTools(){
  var box=document.getElementById('allOrders');if(!box)return;
  var t=document.getElementById('ocfStTools');
  if(!t){t=document.createElement('div');t.id='ocfStTools';t.className='no-print';t.setAttribute('data-noar','1');
   t.innerHTML='<button type="button" class="secondary" data-ocf="open"></button><button type="button" class="secondary" data-ocf="close"></button>';box.parentNode.insertBefore(t,box)}
  var a=t.firstChild,b=t.lastChild,la='▼ '+L('Apri tutti','فتح الكل'),lb='▲ '+L('Chiudi tutti','طي الكل');
  if(a.textContent!==la)a.textContent=la;if(b.textContent!==lb)b.textContent=lb;
  t.style.display=on()&&cards('allOrders').length?'':'none';
 }
 function stor(){try{cards('allOrders').forEach(paint);storTools()}catch(e){console.warn('[bp] ocf storico',e)}}
 /* b38.247 · un tocco: solo consegne, oppure sala + asporto */
 function openList(){return (orders||[]).filter(function(o){var s=normStatus(o.status);return s!=='Completato'&&s!=='Annullato'&&getOrderUrgencyMeta(o).type!=='future'})}
 function kinds(){
  var tab=document.getElementById('ordersTab');if(!tab)return;
  var k=document.getElementById('ocfKinds');
  if(!k){k=el_('div','no-print');k.id='ocfKinds';k.setAttribute('data-noar','1');
   ['del','loc'].forEach(function(v){var b=el_('button','');b.type='button';b.setAttribute('data-kind',v);k.appendChild(b)});
   var so=el_('button','ocf-sort');so.type='button';so.setAttribute('data-kindsort','1');k.appendChild(so);
   var em=el_('div','ocf-none');k.appendChild(em);tab.insertBefore(k,tab.firstChild)}
  var show=on()&&cfg().kinds;if(!show)kind='';
  k.style.display=show?'':'none';
  tab.classList.toggle('ocf-kind',!!kind);
  /* col filtro i pulsanti scendono subito sopra le schede, cosi' l'uscita resta in vista */
  var tools_=document.getElementById('ocfTools');
  if(kind&&tools_){if(k.nextElementSibling!==tools_)tools_.parentNode.insertBefore(k,tools_)}else if(tab.firstElementChild!==k)tab.insertBefore(k,tab.firstChild);
  var list=openList();
  var so=k.querySelector('.ocf-sort');so.style.display=kind==='del'?'':'none';var st=byVia?'↕️ '+L('Per via','ترتيب بالشارع')+' 📍':'↕️ '+L('Per orario','ترتيب بالوقت')+' ⏰';if(so.textContent!==st)so.textContent=st;
  [].forEach.call(k.querySelectorAll('[data-kind]'),function(b){
   var del=b.getAttribute('data-kind')==='del',a=list.filter(function(o){return isDel(o)===del}),late=a.filter(function(o){return due(info(o)).late}).length;
   var tx=(del?'🛵 Consegne ':'🏠 Sala + Asporto ')+a.length+(late?' · 🚨'+late:'');if(b.textContent!==tx)b.textContent=tx;
   b.className=kind===b.getAttribute('data-kind')?'on':'';b.setAttribute('aria-pressed',b.className?'true':'false');
  });
  var shown=0;cards().forEach(function(c){var o=find(bpOrderKey(c)),hide=!!(kind&&o&&isDel(o)!==(kind==='del'));c.classList.toggle('ocf-hide',hide);if(!hide)shown++});
  /* col filtro: ordine per orario (i ritardi prima) oppure per via; senza filtro resta l'ordine di sempre */
  var sorted=kind?cards().map(function(c){return {c:c,o:find(bpOrderKey(c))}}).filter(function(x){return x.o}).sort(function(a,b){
   if(byVia&&kind==='del'){var r=viaKey(a.o).localeCompare(viaKey(b.o),'it',{numeric:true});if(r)return r}
   return getOrderUrgencyMeta(a.o).sortMinutes-getOrderUrgencyMeta(b.o).sortMinutes}):null;
  if(sorted)sorted.forEach(function(x,n){var v=String(n+1);if(x.c.style.order!==v)x.c.style.order=v});
  else cards().forEach(function(c){if(c.style.order)c.style.order=''});
  var em=k.lastChild;em.textContent=kind&&!shown?L('Nessun ordine aperto qui','مفيش أوردرات مفتوحة هنا'):'';
 }
 /* b38.247 · impostazioni di questo dispositivo (b38.250: un riquadro anche per lo Storico) */
 function cfgBox(host,boxId,title,key,S,list){
  var w=el_('div','');w.id=boxId;w.setAttribute('data-noar','1');w.dir='rtl';
  w.appendChild(el_('b','',title));
  list.forEach(function(k){
   var b=el_('button','secondary');b.type='button';
   var put=function(){b.textContent=(cfg(S)[k[0]]?'🟢 ':'⚪ ')+k[1]};put();
   b.onclick=function(){var c=cfg(S);c[k[0]]=!c[k[0]];try{localStorage.setItem(key,JSON.stringify(c))}catch(e){}put();man={};store();payOpen={};try{renderOrders()}catch(e){}all();stor()};
   w.appendChild(b);
  });
  return w;
 }
 function settings(){
  var host=document.getElementById('settingsTab');if(!host||document.getElementById('bpOcfCfg'))return;
  var more=[['no',L('Numero del giorno (N°)','رقم اليوم (N°)')],['contacts',L('Indirizzo, chiamata e mappa','العنوان والاتصال والخريطة')],['bag',L('Controllo sacchetto 👜','مراجعة الشنطة 👜')],['pay',L('Cambio pagamento dalla scheda','تغيير الدفع من الكارت')],['note',L('Nota dell’ordine','ملاحظة الأوردر')],['done',L('Pulsante «Fatto» sulla scheda chiusa','زرار «تم» على الكارت المطوي')]];
  var st=cfgBox(host,'bpOcfStCfg',L('🗂️ Pagina Storico (questo dispositivo)','🗂️ صفحة Storico (الجهاز ده)'),SK,true,[['closed',L('Ordini chiusi all’inizio','الأوردرات مطوية من الأول')]].concat(more));
  host.insertBefore(st,host.firstChild);
  host.insertBefore(cfgBox(host,'bpOcfCfg',L('📋 Pagina Ordini (questo dispositivo)','📋 صفحة Ordini (الجهاز ده)'),CK,false,[['closed',L('Ordini chiusi all’inizio','الأوردرات مطوية من الأول')],['kinds',L('Pulsanti Consegne / Sala + Asporto','زرارين Consegne / Sala + Asporto')]].concat(more)),st);
 }
 document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-tab="settings"]'))setTimeout(settings,120)},true);
 function all(){try{cards().forEach(paint);tools()}catch(e){console.warn('[bp] ocf',e)}}
 window.bpOrdFoldAll=all;
 function set(card,open){var S=isStor(card),id=bpOrderKey(card),o=id&&find(id,S);if(!o)return;man[(S?'s':'')+id]={k:keyOf(info(o),S),open:open};store();card.style.minHeight='';paint(card)}
 document.addEventListener('click',function(e){
  var t=e.target;if(!t.closest)return;
  var kb=t.closest('[data-kind]');if(kb){var v=kb.getAttribute('data-kind');kind=kind===v?'':v;if(kind){try{statusFilter='Tutti';renderOrders()}catch(x){}}all();if(kind)try{var kk=document.getElementById('ocfKinds'),lb=document.getElementById('bp35LateBar'),lr=lb&&lb.style.display!=='none'?lb.getBoundingClientRect():null;kk.style.scrollMarginTop=(lr&&lr.height&&lr.top<120?Math.ceil(lr.bottom)+6:4)+'px';kk.scrollIntoView({block:'start'})}catch(x){}return}
  if(t.closest('[data-kindsort]')){byVia=!byVia;try{localStorage.setItem('bp_ocf_via',byVia?'1':'0')}catch(x){}all();return}
  var tb=t.closest('[data-ocf]');if(tb){var op=tb.getAttribute('data-ocf')==='open';cards(tb.parentNode.id==='ocfStTools'?'allOrders':'openOrders').forEach(function(c){set(c,op)});return}
  var card=t.closest('#openOrders>.order,#allOrders>.order');if(!card||!on())return;
  if(card.classList.contains('ocf-min')){e.preventDefault();set(card,true)}
  else if(t.closest('.ocf-bar'))set(card,false);
 });
 document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('ocf-sum')){e.preventDefault();set(e.target.parentNode,true)}});
 window.bpOrderListAfter=window.bpOrderListAfter||[];
 window.bpOrderListAfter.push(function(id){if(id==='openOrders')all();if(id==='allOrders')stor()});
 /* lo Storico per giorno e la ricerca disegnano senza passare dagli hook */
 (function(){var b=document.getElementById('allOrders');if(b)new MutationObserver(stor).observe(b,{childList:true})})();
 /* apre da sola quando mancano 30 minuti, anche se la lista non viene ridisegnata */
 setInterval(function(){var t=document.getElementById('ordersTab');if(!document.hidden&&t&&!t.classList.contains('hidden'))all()},15000);
})();
