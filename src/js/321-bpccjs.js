
/* b38.16: reclami e compensazioni (tabelle complaint_reasons / customer_complaints, sql/complaints_01.sql) */
try{(function(){
 if(window.bpCc) return;
 var CTYPES={free_drink:['Bibita omaggio','مشروب مجاني'],free_pizza:['Pizza omaggio','بيتزا مجانية'],discount_amount:['Sconto €','خصم بالمبلغ'],discount_percent:['Sconto %','خصم بالنسبة'],wallet_gift:['Buono €','رصيد هدية']};
 var reasons=[], cache={}, prio={}, calls={}, applied=null, shownKey='', channel=null;
 function L(it,ar){return window.bpL?window.bpL(it,ar):it}
 function $(i){return document.getElementById(i)}
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function key(p){if(window.bpPlatPhone&&bpPlatPhone(p))return '';return String(p||'').replace(/\D+/g,'').replace(/^39(\d{9,10})$/,'$1')}
 function allowed(){return (window.BP_ROLE==='manager'||window.BP_ROLE==='cashier') && typeof sb!=='undefined' && !!sb}
 function money(n){return Number(n||0).toFixed(2).replace('.',',')+' €'}
 function date(s){var d=new Date(s);return isNaN(d)?'':d.toLocaleDateString('it-IT',{day:'2-digit',month:'2-digit'})}
 function toast(t){var x=$('bpCcToast');if(x)x.remove();x=document.createElement('div');x.id='bpCcToast';x.setAttribute('data-noar','1');x.textContent=t;document.body.appendChild(x);setTimeout(function(){x.remove()},5000)}
 function compLabel(c){var t=CTYPES[c.comp_type];if(!t)return '';var v=Number(c.comp_value||0),s=L(t[0],t[1]);if(c.comp_type==='discount_percent')s+=' '+v+'%';else if(v>0&&(c.comp_type==='discount_amount'||c.comp_type==='wallet_gift'))s+=' '+money(v);return s}
 var STATUS={open:['Aperto','مفتوحة'],compensated_pending:['Compenso concordato','تعويض متفق عليه'],resolved:['Chiuso','مغلقة'],rejected_abuse:['Respinto','مرفوضة']};
 function stLabel(v){var t=STATUS[v];return t?L(t[0],t[1]):v}
 function reasonLabel(r){return (r.emoji?r.emoji+' ':'')+L(r.label_it,r.label_ar)}

 function loadReasons(){
  if(!reasons.length){try{reasons=JSON.parse(localStorage.getItem('bp_cc_reasons')||'[]')}catch(e){}}
  if(!allowed())return Promise.resolve(reasons);
  return sb.from('complaint_reasons').select('*').eq('active',true).order('sort_order').then(function(r){
   if(r.data&&r.data.length){reasons=r.data;try{localStorage.setItem('bp_cc_reasons',JSON.stringify(r.data))}catch(e){}}return reasons},function(){return reasons});
 }
 function summary(phone,force){
  var k=key(phone),c=cache[k];
  if(!allowed()||k.length<9)return Promise.resolve(null);
  if(!force&&c&&Date.now()-c.t<60000)return c.p;
  var p=sb.rpc('bp_complaint_summary',{p_phone:k}).then(function(r){if(r.error){delete cache[k];console.warn('[cc]',r.error.message);return null}return r.data},function(){delete cache[k];return null});
  cache[k]={t:Date.now(),p:p};return p;
 }
 function refresh(){setTimeout(function(){try{poll();if($('bpCcAdm'))admLoad()}catch(e){console.warn('[cc]',e)}},300);cache={};prio={};shownKey='';var b=$('bpCcBox');if(b)b.hidden=true;var c=document.querySelector('#bpCallBar .bpcc-call');if(c)c.remove()}

 /* ---------- avviso sopra i dati del cliente ---------- */
 function box(){
  var b=$('bpCcBox');if(b)return b;
  var ph=$('phone'),f=ph&&ph.closest('.field');if(!f)return null;
  b=document.createElement('div');b.id='bpCcBox';b.className='bpcc-box';b.hidden=true;b.setAttribute('data-noar','1');f.parentNode.insertBefore(b,f.parentNode.firstChild);return b;
 }
 function ratio(s){return L(s.complaints_count+' reclami su '+s.orders_count+' ordini',s.complaints_count+' شكوى من '+s.orders_count+' طلب')+(s.ratio_pct!=null?' ('+s.ratio_pct+'%)':'')+(s.rejected_count?' · '+L('respinti ','مرفوضة ')+s.rejected_count:'')}
 function worth(s){return !!(s&&s.found&&(s.complaints_count||s.rejected_count||(s.pending_comps||[]).length))}
 function paint(s,k){
  var b=box();if(!b)return;
  if(!worth(s)){b.hidden=true;return}
  var c=s.last_complaint, open=s.last_open, h='<b class="t">⚠️ '+L('Cliente con reclami','عميل له شكاوى')+'</b><div>'+ratio(s)+'</div>';
  var hist=(s.history&&s.history.length)?s.history:(c?[c]:[]);
  hist.slice(0,5).forEach(function(x){h+='<div class="bpcc-h">'+date(x.created_at)+' · '+esc(reasonLabel(x))+' · <b>'+esc(stLabel(x.status))+'</b>'+(x.note?' · «'+esc(x.note)+'»':'')+'</div>'});
  if(hist.length>5)h+='<div class="bpcc-h">… +'+(hist.length-5)+'</div>';
  if(open){h+='<div>🔴 '+L('Aperto: ','مفتوحة: ')+date(open.created_at)+' · '+esc(reasonLabel(open))+(open.note?' · «'+esc(open.note)+'»':'')+'</div>'
    +'<div class="bpcc-row"><button type="button" data-cc="decide" data-id="'+open.id+'">🎁 '+L('Compensa','حدّد تعويضاً')+'</button><button type="button" data-cc="done" data-id="'+open.id+'">✔ '+L('Risolto','تم الحل')+'</button></div>'}
  (s.pending_comps||[]).forEach(function(p){
   h+='<div>🎁 '+esc(compLabel(p))+' · '+esc(reasonLabel(p))+' ('+date(p.created_at)+')</div><div class="bpcc-row">';
   if(p.comp_order_id)h+='<span>'+L('Già sull’ordine #','مطبّق على الطلب #')+p.comp_order_id+'</span>';
   else if(applied&&applied.c.id===p.id)h+='<button type="button" data-cc="unapply">↩ '+L('Applicato · togli','مطبّق · إلغاء')+'</button>';
   else h+='<button type="button" class="go" data-cc="apply" data-id="'+p.id+'">✅ '+L('Applica ora','تطبيق التعويض الآن')+'</button><button type="button" data-cc="done" data-id="'+p.id+'">✔ '+L('Già data','تم تسليمه')+'</button>';
   h+='</div>';
  });
  b.innerHTML=h;b.hidden=false;b._s=s;b._k=k;
 }
 function repaint(){var b=$('bpCcBox');if(b&&b._s&&!b.hidden)paint(b._s,b._k)}
 /* su telefono i dati cliente stanno in una finestra chiusa: striscia sempre visibile che apre l'avviso */
 var CHIP_MS=8000, chipFor='', chipAt=0;
 function chip(){
  var b=$('bpCcBox'), c=$('bpCcChip'), tab=$('newTab');
  var ph=$('phone');if(chipFor&&(!ph||key(ph.value)!==chipFor))chipFor='';
  var need=!!(b&&!b.hidden&&b._s&&!b.offsetWidth&&tab&&tab.offsetWidth&&!$('bpCcModal'));
  if(!need){if(c)c.hidden=true;return}
  /* l'avviso resta CHIP_MS e poi sparisce da solo; ✖ lo chiude subito. Torna solo quando cambia il cliente */
  if(chipFor!==b._k){chipFor=b._k;chipAt=Date.now()}
  if(Date.now()-chipAt>=CHIP_MS){if(c)c.hidden=true;return}
  if(!c){c=document.createElement('div');c.id='bpCcChip';c.setAttribute('data-noar','1');c.innerHTML='<button type="button" data-cc="chip"></button><button type="button" data-cc="chipx" aria-label="Chiudi">✖</button>';document.body.appendChild(c)}
  var t='⚠️ '+ratio(b._s)+((b._s.pending_comps||[]).length?' · 🎁':'');var m=c.firstChild;if(m.textContent!==t)m.textContent=t;c.hidden=false;
 }
 function openAlert(){
  var b=$('bpCcBox');if(!b||!b._s)return;close();chipAt=0;
  var m=document.createElement('div');m.id='bpCcModal';m.setAttribute('data-noar','1');
  m.innerHTML='<div class="in"><div class="bpcc-box">'+b.innerHTML+'</div><div class="bpcc-box"><div class="bpcc-row"><button type="button" data-cc="shut">✖ '+L('Chiudi','إغلاق')+'</button></div></div></div>';
  document.body.appendChild(m);var c=$('bpCcChip');if(c)c.hidden=true;
 }

 /* ---------- compensazione nel carrello (usa lo sconto manuale esistente) ---------- */
 function inp(){return $('discountAmountInput')}
 function rin(){return $('discountReasonInput')}
 function num(v){var n=parseFloat(String(v||'').replace(',','.'));return isNaN(n)?0:n}
 function compAmount(c){
  var v=Number(c.comp_value||0);
  if(c.comp_type==='discount_amount'||c.comp_type==='wallet_gift')return cart.size?v:0;
  if(c.comp_type==='discount_percent')return Math.round(getItemsSubtotal()*v)/100;
  var best=0;
  cart.forEach(function(x){
   var pr=Number(x.price||0);if(!(pr>0))return;
   var ok=c.comp_type==='free_drink'?bpRcIsDrink(x.name,x.category):(/pizz/i.test(x.category||'')||/^pizza\b/i.test(x.name||''))&&!/^men[uù]\b/i.test(x.name||'');
   if(ok&&(!best||pr<best))best=pr;
  });
  return best;
 }
 function write(){
  var add=compAmount(applied.c),t=Math.round((applied.base+add)*100)/100,v=t>0?String(t):'';
  applied.add=add;
  var tag='Omaggio C'+applied.c.id, why=add>0?(applied.why?applied.why+' + ':'')+tag:applied.why;
  if(inp().value!==v||rin().value!==why){inp().value=v;rin().value=why;applied.setV=v;applied.setR=why;renderCart()}
  else{applied.setV=v;applied.setR=why}
 }
 function unapply(restore){
  if(!applied)return;var a=applied;applied=null;
  if(restore&&inp()&&rin().value.indexOf('Omaggio C'+a.c.id)>=0){inp().value=a.base?String(a.base):'';rin().value=a.why;renderCart()}
  repaint();
 }
 function apply(c){
  if(!navigator.onLine)return toast(L('Offline: applica quando torna la rete.','لا يوجد إنترنت: طبّق التعويض بعد عودته.'));
  if(!inp()||!rin())return;
  if(applied)unapply(true);
  applied={c:c,k:key($('phone').value),base:num(inp().value),why:rin().value.trim(),edit:editingOrderId,manual:false,setV:inp().value,setR:rin().value,add:0};
  if(!(compAmount(c)>0)){var m=c.comp_type==='free_drink'?L('Aggiungi prima la bibita al carrello.','أضف المشروب إلى السلة أولاً.'):c.comp_type==='free_pizza'?L('Aggiungi prima la pizza al carrello.','أضف البيتزا إلى السلة أولاً.'):L('Aggiungi prima i prodotti.','أضف المنتجات أولاً.');
   if(c.comp_type==='wallet_gift'&&!(Number(c.comp_value)>0)){applied=null;return toast(L('Buono senza importo: scrivi lo sconto a mano.','رصيد بلا قيمة: اكتب الخصم يدوياً.'))}
   toast(m+' '+L('Lo sconto si calcola da solo.','سيُحسب الخصم تلقائياً.'))}
  write();repaint();
 }
 function syncApplied(){
  if(!applied||!inp())return;
  if(key($('phone').value)!==applied.k||editingOrderId!==applied.edit)return unapply(true);
  var changed=inp().value!==applied.setV||rin().value!==applied.setR;
  if(changed){
   /* il cassiere ha toccato lo sconto: non lo sovrascrivo; se ha tolto il riferimento, la compensazione resta in sospeso */
   if(rin().value.indexOf('Omaggio C'+applied.c.id)<0||!(num(inp().value)>0))return unapply(false);
   applied.manual=true;applied.setV=inp().value;applied.setR=rin().value;return;
  }
  if(!applied.manual)write();
 }
 function pendingLinks(){try{return JSON.parse(localStorage.getItem('bp_cc_links')||'[]')}catch(e){return[]}}
 function saveLinks(a){try{localStorage.setItem('bp_cc_links',JSON.stringify(a))}catch(e){}}
 var flushing=false;
 function flush(){
  var q=pendingLinks();if(flushing||!q.length||!allowed()||!navigator.onLine)return;flushing=true;
  var j=q[0];
  sb.from('customer_complaints').update({comp_order_id:j.o}).eq('id',j.c).eq('status','compensated_pending').is('comp_order_id',null).select('id').then(function(r){
   flushing=false;if(r.error)return console.warn('[cc] link',r.error.message);
   saveLinks(pendingLinks().filter(function(x){return x.c!==j.c||x.o!==j.o}));refresh();flush();
  },function(){flushing=false});
 }
 /* livello piu' esterno (95): vede anche il salvataggio offline */
 if(typeof bpAddSaveLayer==='function')bpAddSaveLayer(95,async function(next){
  try{syncApplied()}catch(e){console.warn('[cc]',e)}
  var a=applied, use=!!(a&&rin().value.indexOf('Omaggio C'+a.c.id)>=0&&num(inp().value)>0), wasEdit=editingOrderId;
  if(a&&!use&&cart.size&&!confirm(L('La compensazione non è nel conto (manca il prodotto?). Salvare senza?','التعويض غير محسوب في الفاتورة (المنتج غير موجود؟). حفظ الطلب بدونه؟')))return null;
  window.__lastSavedOrderId=null;
  var res=await next();
  if(use){
   var id=wasEdit?(editingOrderId==null?wasEdit:null):(cart.size===0?window.__lastSavedOrderId:null);
   if(/^\d+$/.test(String(id))){var q=pendingLinks();q.push({c:a.c.id,o:Number(id)});saveLinks(q);applied=null;flush()}
   else if(!wasEdit&&cart.size===0){applied=null;alert(L('Ordine salvato offline: dopo l’invio segna la compensazione come «Già data».','الطلب حُفظ بدون إنترنت: بعد إرساله اضغط «تم تسليمه» على التعويض.'))}
  }
  return res;
 });

 /* ---------- registrazione reclamo (un tocco) ---------- */
 function close(){var m=$('bpCcModal');if(m)m.remove()}
 /* b38.255: stessa scelta della pagina cliente: prima il reparto (foto del menu), poi il problema; nota, foto e compensazione dopo */
 var AREAS=[['pizza','🍕','Pizza','img/cc-pizza.jpg'],['kebab','🌯','Kebab','img/cc-kebab.jpg'],['panino','🥙','Panino / Piadina','img/cc-panino.jpg'],['box','🥡','Box','img/cc-box.jpg'],['fritti','🍟','Fritti','img/cc-fritti.jpg'],['altro','🛵',L('Consegna / altro','توصيل / أخرى'),'']];
 function areaOf(r){var m=String(r.code||'').match(/^(pizza|kebab|panino|piadina|box|fritti)_/);if(m)return m[1]==='piadina'?'panino':m[1];var k={cold:'pizza',burnt_raw:'pizza',damaged_box:'box'}[r.code];return k||(/pizza/i.test(r.label_it||'')?'pizza':'altro')}
 function aimg(a){return a[3]?'<img src="'+a[3]+'" alt="" loading="lazy" onerror="this.replaceWith(document.createTextNode(\''+a[1]+'\'))">':'<b class="ar-e">'+a[1]+'</b>'}
 function pickHtml(area,selId){
  var g={};reasons.forEach(function(r){(g[areaOf(r)]=g[areaOf(r)]||[]).push(r)});
  var ar=AREAS.filter(function(a){return g[a[0]]});
  if(ar.length<2||reasons.length<5)return '<div class="g">'+reasons.map(function(r){return '<button type="button" data-r="'+r.id+'"'+(r.id===selId?' class="on"':'')+'>'+esc(reasonLabel(r))+'</button>'}).join('')+'</div>';
  if(!g[area])area='';
  if(!area)return '<div class="g ar-g s1">'+ar.map(function(a){return '<button type="button" class="ar-a" data-ar="'+a[0]+'">'+aimg(a)+'<em>'+esc(a[2])+'</em></button>'}).join('')+'</div>';
  var cur=AREAS.filter(function(a){return a[0]===area})[0];
  return '<div class="ar-h"><button type="button" class="ar-b" data-ar="">←</button><span class="ar-c">'+aimg(cur)+'<em>'+esc(cur[2])+'</em></span></div><div class="g ar-g">'+g[area].map(function(r){return '<button type="button" class="ar-p'+(r.id===selId?' on':'')+'" data-r="'+r.id+'"><span>'+esc(r.emoji||'•')+'</span>'+esc(L(r.label_it,r.label_ar))+'</button>'}).join('')+'</div>';
 }
 /* o = {order, phone, source, complaint} */
 async function openSheet(o){
  if(!allowed())return toast(L('Solo cassa o responsabile.','للكاشير أو المدير فقط.'));
  await loadReasons();
  var photoOn=!o.complaint&&!!window.bpCcPhoto&&await window.bpCcPhoto.check();
  var edit=o.complaint||null;
  if(!edit&&!reasons.length)return toast(L('Motivi non caricati: controlla la rete.','أسباب الشكاوى لم تُحمّل: تأكد من الإنترنت.'));
  var order=o.order||null, phone=o.phone||(order&&order.phone)||'', last=[];
  if(!order&&!edit&&key(phone).length>=9){
   try{var r=await sb.from('orders').select('id,created_at,total,phone').in('phone',[key(phone),'+39'+key(phone),'39'+key(phone),String(phone)]).order('created_at',{ascending:false}).limit(3);last=r.data||[]}catch(e){}
  }
  close();
  var m=document.createElement('div');m.id='bpCcModal';m.setAttribute('data-noar','1');
  var sel={reason:edit?edit.id:null,comp:'',val:''}, area='';
  var h='<div class="in"><h3>⚠️ '+(edit?L('Compensazione','تعويض الشكوى'):L('Registra reclamo','تسجيل شكوى'))+(order?' #'+esc(order.id):'')+(phone?' · '+esc(phone):'')+'</h3>';
  if(!edit){
   h+='<div id="bpCcPick">'+pickHtml('',null)+'</div><div id="bpCcRest"'+(reasons.length<5?'':' hidden')+'>';
   if(last.length)h+='<select id="bpCcOrd">'+last.map(function(x){return '<option value="'+x.id+'">#'+x.id+' · '+date(x.created_at)+' · '+money(x.total)+'</option>'}).join('')+'<option value="">'+L('Senza ordine','بدون طلب')+'</option></select>';
   h+='<input id="bpCcNote" maxlength="500" placeholder="'+L('Nota breve','ملاحظة مختصرة')+'">';
   if(photoOn)h+='<div id="bpCcPhotoSlot"></div>';
   h+='</div>';
  }
  h+='<div class="g"><button type="button" data-c="" class="on">🕓 '+L('Lascia aperto','اتركها مفتوحة')+'</button>'+Object.keys(CTYPES).map(function(t){return '<button type="button" data-c="'+t+'">'+L(CTYPES[t][0],CTYPES[t][1])+'</button>'}).join('')+'</div>'
   +'<input id="bpCcVal" inputmode="decimal" placeholder="'+L('Valore (€ o %)','القيمة (€ أو %)')+'" hidden><div class="msg" id="bpCcMsg"></div>'
   +'<div class="g"><button type="button" data-x="save" class="on">💾 '+L('Salva','حفظ')+'</button><button type="button" data-x="close">✖ '+L('Chiudi','إغلاق')+'</button></div></div>';
  m.innerHTML=h;document.body.appendChild(m);
  var slot=m.querySelector('#bpCcPhotoSlot'), photo=slot?window.bpCcPhoto.widget(slot):null;
  function setComp(t,v){
   sel.comp=t||'';m.querySelectorAll('[data-c]').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-c')===sel.comp)});
   var i=$('bpCcVal');i.hidden=!/discount|wallet/.test(sel.comp);i.value=v!=null?v:'';
  }
  var saving=false;
  m.addEventListener('click',async function(e){
   e.stopPropagation();
   var b=e.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-ar')){area=b.getAttribute('data-ar');if(!area){sel.reason=null;var rs0=$('bpCcRest');if(rs0&&reasons.length>=5)rs0.hidden=true}$('bpCcPick').innerHTML=pickHtml(area,sel.reason);return}
   if(b.hasAttribute('data-r')){sel.reason=Number(b.getAttribute('data-r'));var rs1=$('bpCcRest');if(rs1)rs1.hidden=false;m.querySelectorAll('[data-r]').forEach(function(x){x.classList.toggle('on',x===b)});var r=reasons.filter(function(x){return x.id===sel.reason})[0];$('bpCcMsg').textContent=r&&r.default_comp_type?L('Suggerito: ','المقترح: ')+compLabel({comp_type:r.default_comp_type,comp_value:r.default_comp_value}):'';return}
   if(b.hasAttribute('data-c')){var t=b.getAttribute('data-c'),rs=reasons.filter(function(x){return x.id===sel.reason})[0];return setComp(t,rs&&rs.default_comp_type===t?rs.default_comp_value:null)}
   if(b.getAttribute('data-x')==='close')return close();
   if(saving)return;
   var msg=$('bpCcMsg'), v=num($('bpCcVal').value);
   if(!sel.reason)return msg.textContent=L('Scegli il motivo.','اختر السبب.');
   if(photo&&photo.busy())return msg.textContent=L('Attendi la foto…','انتظر تجهيز الصورة…');
   if(edit&&!sel.comp)return msg.textContent=L('Scegli la compensazione.','اختر نوع التعويض.');
   if(/^discount/.test(sel.comp)&&!(v>0))return msg.textContent=L('Scrivi il valore.','اكتب القيمة.');
   if(sel.comp==='discount_percent'&&v>100)return msg.textContent=L('Massimo 100%.','الحد الأقصى 100%.');
   var row={status:sel.comp?'compensated_pending':'open',comp_type:sel.comp||null,comp_value:/discount|wallet/.test(sel.comp)&&v>0?v:null};
   saving=true;msg.textContent='…';
   try{
    var res;
    if(edit)res=await sb.from('customer_complaints').update(row).eq('id',edit.id).select('id');
    else{
     var s=$('bpCcOrd'), oid=order?order.id:(s&&s.value?Number(s.value):null);
     if(!oid&&key(phone).length<6)throw {message:L('Serve un telefono o un ordine.','يلزم رقم هاتف أو طلب.')};
     row.order_id=oid;row.phone=phone||null;row.reason_id=sel.reason;row.note=$('bpCcNote').value||null;row.source=o.source||'pos_manual';
     var up=null;
     if(photo&&photo.has())up=row.photo_url=await photo.commit();
     try{res=await sb.from('customer_complaints').insert(row).select('id')}catch(x){res={error:x}}
     /* riga non salvata: il file appena caricato non resta in archivio */
     if(up&&(res.error?!!res.error.code:!(res.data&&res.data.length)))await window.bpCcPhoto.commitRemove(up);
    }
    if(res.error)throw res.error;
    if(!res.data||!res.data.length)throw {message:L('Non salvato (permessi).','لم يتم الحفظ (صلاحيات).')};
    close();refresh();toast('✅ '+L('Reclamo salvato','تم حفظ الشكوى'));
   }catch(err){saving=false;msg.textContent=err&&err.code==='23505'?L('Già registrato per questo ordine.','هذه الشكوى مسجّلة على الطلب من قبل.'):L('Errore: ','خطأ: ')+((err&&err.message)||err)}
  });
 }
 /* b38.40: «Reclamo» chiede prima: nuovo, o quelli precedenti (di questo ordine e di questo cliente) */
 async function choose(id){
  if(!allowed())return toast(L('Solo cassa o responsabile.','للكاشير أو المدير فقط.'));
  var same=function(x){return String(x.id)===String(id)}, o=null;
  try{o=(orders||[]).filter(same)[0]||(window.__storList||[]).filter(same)[0]}catch(e){}
  close();
  var m=document.createElement('div');m.id='bpCcModal';m.setAttribute('data-noar','1');
  m.innerHTML='<div class="in"><h3>⚠️ '+L('Reclamo','شكوى')+' #'+esc(id)+(o&&o.customer_name?' · '+esc(o.customer_name):'')+'</h3>'
   +'<button type="button" class="cc-ch go" data-cc="newfor" data-oid-cc="'+esc(id)+'">➕ Nuovo reclamo<small>'+L('registra per questo ordine','تسجيل شكوى على الأوردر ده')+'</small></button>'
   +'<button type="button" class="cc-ch" data-cc="prev" data-oid-cc="'+esc(id)+'">📋 Reclami precedenti<small>'+L('di questo ordine e di questo cliente','بتاعة الأوردر ده ونفس العميل')+'</small></button>'
   +'<button type="button" class="cc-ch no" data-cc="shut">✖ '+L('Chiudi','إغلاق')+'</button></div>';
  document.body.appendChild(m);
  var rows=await previous(id,o);
  var b=m.querySelector('[data-cc="prev"]');
  if(b&&rows)b.firstChild.nodeValue='📋 Reclami precedenti ('+rows.length+')';
 }
 /* null = non letti (rete / permessi) */
 async function previous(id,o){
  try{
   var ph=o&&o.phone;
   if(!o){var r0=await sb.from('orders').select('id,phone').eq('id',id).maybeSingle();ph=r0.data&&r0.data.phone}
   var k=key(ph), q=sb.from('customer_complaints').select('*').order('created_at',{ascending:false}).limit(100);
   q=k.length>=9?q.or('order_id.eq.'+Number(id)+',phone_key.eq.'+k):q.eq('order_id',Number(id));
   var r=await q;return r.error?null:(r.data||[]);
  }catch(e){console.warn('[cc]',e);return null}
 }
 async function showPrevious(id){
  close();
  var m=document.createElement('div');m.id='bpCcModal';m.setAttribute('data-noar','1');
  var head='<h3>📋 Reclami precedenti · #'+esc(id)+'</h3>';
  m.innerHTML='<div class="in">'+head+'<p>…</p></div>';document.body.appendChild(m);
  await loadReasons();
  var same=function(x){return String(x.id)===String(id)}, o=null;
  try{o=(orders||[]).filter(same)[0]||(window.__storList||[]).filter(same)[0]}catch(e){}
  var rows=await previous(id,o);
  if(!m.isConnected)return;
  function item(c){
   var rs=reasons.filter(function(x){return x.id===c.reason_id})[0];
   return '<div class="cc-prev'+(String(c.order_id)===String(id)?' this':'')+'"><div><b>'+esc(rs?reasonLabel(rs):L('Motivo non più attivo','سبب لم يعد مفعلاً'))+'</b><span>'+esc(stLabel(c.status))+'</span></div>'
    +'<small>'+date(c.created_at)+(c.order_id?' · '+bpOrd(c.order_id):'')+(String(c.order_id)===String(id)?' · '+L('questo ordine','الأوردر ده'):'')+(c.source==='track_online'?' · 🌐 online':'')+(c.photo_url?' · 📷':'')+'</small>'
    +(c.note?'<p>«'+esc(c.note)+'»</p>':'')+(c.comp_type?'<p>🎁 '+esc(compLabel(c))+(c.comp_order_id?' → '+bpOrd(c.comp_order_id):'')+'</p>':'')+'</div>';
  }
  var body=!rows?'<p>'+L('Non letti: controlla la rete.','تعذّرت القراءة: تأكد من الإنترنت.')+'</p>':rows.length?rows.map(item).join(''):'<p>'+L('Nessun reclamo precedente.','لا توجد شكاوى سابقة.')+'</p>';
  m.querySelector('.in').innerHTML=head+body+'<button type="button" class="cc-ch go" data-cc="newfor" data-oid-cc="'+esc(id)+'">➕ Nuovo reclamo</button><button type="button" class="cc-ch no" data-cc="shut">✖ '+L('Chiudi','إغلاق')+'</button>';
 }
 async function openForOrder(id){
  var o=null;try{o=(orders||[]).filter(function(x){return String(x.id)===String(id)})[0]}catch(e){}
  if(!o){var r=await sb.from('orders').select('id,phone').eq('id',id).maybeSingle();o=r.data}
  if(!o)return toast(L('Ordine non trovato.','الطلب غير موجود.'));
  openSheet({order:o,source:calls[key(o.phone)]&&Date.now()-calls[key(o.phone)]<900000?'pos_call':'pos_manual'});
 }

 document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('[data-cc]');if(!t)return;
  var a=t.getAttribute('data-cc'), id=Number(t.getAttribute('data-id'));
  e.preventDefault();e.stopPropagation();
  if(a==='chip')return openAlert();
  if(a==='chipx'){chipAt=0;$('bpCcChip').hidden=true;return}
  if(a==='adm')return admOpen('all');
  if(a==='admr'){admOpen('reasons');return loadAllReasons()}
  if(a==='gostor')return goStor(t.getAttribute('data-oid-cc'));
  if(a==='onopen'||a==='onseen'){var el=$('bpCcOnline');if(el){setSeen(el._ids||[]);el.remove()}return a==='onopen'?admOpen('online'):undefined}
  if(t.closest('#bpCcModal'))close();
  if(a==='shut')return;
  if(a==='order')return choose(t.getAttribute('data-oid-cc'));
  if(a==='details')return currentPrintedOrder&&/^\d+$/.test(String(currentPrintedOrder.id))&&choose(currentPrintedOrder.id);
  if(a==='newfor')return openForOrder(t.getAttribute('data-oid-cc'));
  if(a==='prev')return showPrevious(t.getAttribute('data-oid-cc'));
  if(a==='call')return openSheet({phone:t.getAttribute('data-ph'),source:'pos_call'});
  if(a==='unapply')return unapply(true);
  var b=$('bpCcBox'),s=b&&b._s;if(!s)return;
  if(a==='apply'){var c=(s.pending_comps||[]).filter(function(x){return x.id===id})[0];return c&&apply(c)}
  if(a==='decide')return openSheet({complaint:s.last_open,phone:b._k});
  if(a==='done'){if(!confirm(L('Chiudere il reclamo come risolto?','إغلاق الشكوى كمحلولة؟')))return;
   sb.from('customer_complaints').update({status:'resolved'}).eq('id',id).select('id').then(function(r){if(r.error||!r.data.length)return toast(L('Non salvato.','لم يتم الحفظ.'));refresh()})}
 },true);

 /* pulsante sulle card degli ordini e nel dettaglio */
 window.bpOrderListAfter=window.bpOrderListAfter||[];
 function cardBtns(bx){
  if(!allowed()||!bx)return;
  Array.prototype.forEach.call(bx.children,function(card){
   var id=bpOrderKey(card);if(!id)return;
   var right=card.querySelector('.order-right');if(!right||right.querySelector('[data-cc]'))return;
   var b=document.createElement('button');b.type='button';b.className='btn-sm bpcc-btn';b.setAttribute('data-cc','order');b.setAttribute('data-oid-cc',id);b.setAttribute('data-noar','1');b.textContent='⚠️ '+L('Reclamo','شكوى');right.appendChild(b);
  });
 }
 window.bpOrderListAfter.push(function(listId){cardBtns($(listId));decorate()});
 function detailsBtn(){
  var m=$('detailsModal'),a=m&&m.querySelector('.actions');if(!a||a.querySelector('[data-cc]')||!allowed())return;
  var b=document.createElement('button');b.type='button';b.className='bpcc-btn';b.setAttribute('data-cc','details');b.setAttribute('data-noar','1');b.textContent='⚠️ '+L('Reclamo','تسجيل شكوى');a.insertBefore(b,a.lastElementChild);
 }

 /* ---------- controllo numero (digitato, voce, AI, chiamata) ---------- */
 function watchForm(){
  var ph=$('phone');if(!ph)return;
  var k=key(ph.value);
  if(k===shownKey)return;
  shownKey=k;var b=$('bpCcBox');if(b){b.hidden=true;b._s=null}
  if(k.length<9)return;
  summary(k).then(function(s){if(shownKey!==k)return;if(!s){shownKey='';return}paint(s,k)});
 }
 function watchCall(){
  var bar=$('bpCallBar');if(!bar||bar.hidden)return;
  var sp=bar.querySelector('.bpc-top span');if(!sp)return;
  var ph=sp.textContent.replace(/[^\d+]/g,''),k=key(ph);if(k.length<9)return;
  calls[k]=Date.now();
  if(bar.querySelector('.bpcc-call'))return;
  var d=document.createElement('div');d.className='bpcc-call';d.setAttribute('data-noar','1');d.hidden=true;bar.appendChild(d);
  summary(k).then(function(s){
   if(!d.isConnected||!s)return;
   var c=s.last_complaint,h='';
   if(worth(s))h='⚠️ '+ratio(s)+(c?'<br>'+date(c.created_at)+' · '+esc(reasonLabel(c))+(c.note?' · «'+esc(c.note)+'»':''):'')+((s.pending_comps||[]).length?'<br>🎁 '+L('Da dare: ','تعويض معلق: ')+esc(compLabel(s.pending_comps[0])):'');
   h+='<button type="button" data-cc="call" data-ph="'+esc(ph)+'">⚠️ '+L('Registra reclamo','تسجيل شكوى')+'</button>';
   d.innerHTML=h;d.hidden=false;
  });
 }
 var n=0;
 setInterval(function(){
  if(document.hidden||!allowed())return;
  try{watchForm();watchCall();syncApplied();detailsBtn();chip();if(++n%15===0)flush()}catch(e){console.warn('[cc]',e)}
 },800);
 function start(){
  if(!allowed())return;loadReasons();flush();
  if(!channel)try{channel=sb.channel('bp-cc').on('postgres_changes',{event:'*',schema:'public',table:'customer_complaints'},function(){refresh()}).subscribe()}catch(e){console.warn('[cc]',e)}
 }
 bpOnShowApp(start,1500);

 /* ---------- b38.17: segno di priorita' sulle schermate di cucina, pizzaiolo e autista ---------- */
 var prioIds={}, lastPoll=0, hasIds={};
 /* b38.19: ordini che hanno un reclamo registrato (solo cassa/responsabile leggono la tabella) */
 function pollHas(){
  if(!allowed()||!navigator.onLine)return;
  (reasons.length?Promise.resolve():loadReasons()).then(function(){return sb.from('customer_complaints').select('order_id,status,reason_id').neq('status','rejected_abuse').order('created_at',{ascending:false}).limit(500)}).then(function(r){
   if(r.error||!r.data)return;var m={};
   var cnt={};r.data.forEach(function(c){if(c.order_id&&c.status!=='resolved')cnt[c.order_id]=(cnt[c.order_id]||0)+1});
   r.data.forEach(function(c){var o=c.order_id;if(!o)return;if(m[o]&&(m[o].open||c.status==='resolved'))return;
    var rs=reasons.filter(function(x){return x.id===c.reason_id})[0],open=c.status!=='resolved';
    m[o]={open:open,label:(open?'🚨 '+L('RECLAMO','طلب عليه شكوى')+(cnt[o]>1?' ×'+cnt[o]:''):'✔ '+L('Reclamo chiuso','شكوى مغلقة'))+(rs?' · '+reasonLabel(rs):'')}});
   hasIds=m;decorate()},function(){});
 }
 function staff(){return /^(manager|cashier|kitchen|driver|pizzaiolo)$/.test(window.BP_ROLE||'')&&typeof sb!=='undefined'&&!!sb}
 function pollPrio(){
  if(!staff()||!navigator.onLine)return;
  sb.rpc('bp_priority_orders').then(function(r){if(r.error||!Array.isArray(r.data))return;var m={};r.data.forEach(function(i){m[i]=1});prioIds=m;decorate()},function(){});
 }
 /* solo classi CSS: il testo delle card non cambia (bpOrderKey legge l'h3) */
 function mark(el,id){
  if(!el)return;var h=hasIds[id];
  el.classList.toggle('bpcc-has',!!h);el.classList.toggle('bpcc-done',!!(h&&!h.open));
  if(h){if(el.getAttribute('data-cc-label')!==h.label)el.setAttribute('data-cc-label',h.label)}else if(el.hasAttribute('data-cc-label'))el.removeAttribute('data-cc-label');
  el.classList.toggle('bpcc-prio',!h&&!!prioIds[id]);
 }
 function idOf(t){var m=/#(\d+)/.exec(t||'');return m?m[1]:null}
 /* b38.121: in Ordini e Storico la fascia del reclamo e' un pulsante che apre il reclamo di quell'ordine */
 function tag(c,id){
  var h=hasIds[id], b=c.querySelector(':scope>.bpcc-tag');
  if(!h||!allowed()){if(b)b.remove();if(c.classList.contains('bpcc-tagged'))c.classList.remove('bpcc-tagged');return}
  if(!b){b=document.createElement('button');b.type='button';b.className='bpcc-tag no-print';b.setAttribute('data-noar','1');c.insertBefore(b,c.firstChild)}
  b.setAttribute('data-oid-cc',id);
  var t=h.label+' \u203A';if(b.textContent!==t)b.textContent=t;
  if(!c.classList.contains('bpcc-tagged'))c.classList.add('bpcc-tagged');
 }
 window.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('.bpcc-tag');if(!b)return;
  e.preventDefault();e.stopPropagation();admOpen('all',Number(b.getAttribute('data-oid-cc')));
 },true);
 function decorate(){
  var each=function(l,f){for(var i=0;i<l.length;i++)f(l[i])};
  each(document.getElementsByClassName('k35-th'),function(h){var b=h.querySelector('b');if(b)mark(b.closest('.k35-t'),idOf(b.textContent))});
  each(document.getElementsByClassName('pz-pill'),function(b){mark(b.closest('.pz-card,.pz-row'),idOf(b.textContent))});
  /* b38.39: solo la lista che e' sullo schermo */
  ['openOrders','allOrders'].forEach(function(id){var x=document.getElementById(id);if(x&&x.offsetParent)each(x.getElementsByClassName('order'),function(c){var k=bpOrderKey(c);mark(c,k);tag(c,k)})});
  document.querySelectorAll('.route-stop-item').forEach(function(c){mark(c,idOf(c.textContent))});
 }

 /* ---------- avviso in cassa per i reclami arrivati dal link di tracking ---------- */
 var seenKey='bp_cc_seen', rung={};
 function seen(){try{return JSON.parse(localStorage.getItem(seenKey)||'[]')}catch(e){return[]}}
 function setSeen(ids){try{localStorage.setItem(seenKey,JSON.stringify(seen().concat(ids).slice(-200)))}catch(e){}}
 function beep(){try{var C=window.AudioContext||window.webkitAudioContext,a=new C();[0,.28,.56].forEach(function(t){var o=a.createOscillator(),g=a.createGain();o.frequency.value=880;g.gain.value=.25;o.connect(g);g.connect(a.destination);o.start(a.currentTime+t);o.stop(a.currentTime+t+.18)});setTimeout(function(){a.close()},1200)}catch(e){}}
 function pollOnline(){
  if(!allowed()||!navigator.onLine)return;
  sb.from('customer_complaints').select('id,order_id,note,phone,reason_id').eq('source','track_online').eq('status','open').gte('created_at',new Date(Date.now()-3*86400000).toISOString()).order('created_at',{ascending:false}).limit(10).then(function(r){
   if(r.error||!r.data)return;var old=seen(),list=r.data.filter(function(x){return old.indexOf(x.id)<0}),el=$('bpCcOnline');
   if(!list.length||(window.bpAv&&!bpAv.m('comp'))){if(el)el.remove();return}
   if(!el){el=document.createElement('div');el.id='bpCcOnline';el.setAttribute('data-noar','1');document.body.appendChild(el)}
   var x=list[0],rs=reasons.filter(function(y){return y.id===x.reason_id})[0];
   el.innerHTML='<b>🚨 '+L('Reclamo online','شكوى من الزبون')+(list.length>1?' ('+list.length+')':'')+'</b><div>'+(x.order_id?bpOrd(x.order_id):'#—')+(rs?' · '+esc(reasonLabel(rs)):'')+(x.note?' · «'+esc(x.note)+'»':'')+'</div><div class="bpcc-row"><button type="button" data-cc="onopen">'+L('Apri','فتح')+'</button><button type="button" data-cc="onseen">'+L('Visto','تمت الرؤية')+'</button></div>';
   el._ids=list.map(function(y){return y.id});
   if(list.some(function(y){return !rung[y.id]})){list.forEach(function(y){rung[y.id]=1});if(!window.bpAv||bpAv.m('comp')>1)beep()}
  },function(){});
 }
 function poll(){lastPoll=Date.now();pollPrio();pollHas();pollOnline()}

 /* ---------- gestione reclami: filtri, analisi, motivi ---------- */
 var adm={tab:'all',days:90,rows:[],err:'',loading:false};
 var DOW=[['Lun','الاثنين'],['Mar','الثلاثاء'],['Mer','الأربعاء'],['Gio','الخميس'],['Ven','الجمعة'],['Sab','السبت'],['Dom','الأحد']];
 function admOpen(tab,order){
  if(!allowed())return toast(L('Solo cassa o responsabile.','للكاشير أو المدير فقط.'));
  admClose();adm.tab=tab||'all';adm.order=order||null;
  var m=document.createElement('div');m.id='bpCcAdm';m.setAttribute('data-noar','1');m.className='no-print';
  document.body.appendChild(m);
  m.addEventListener('click',admClick);
  m.addEventListener('change',function(e){if(e.target.id==='bpCcDays'){adm.days=Number(e.target.value);admLoad()}});
  loadReasons().then(admPaint);admLoad();
 }
 function admClose(){var m=$('bpCcAdm');if(m)m.remove()}
 /* b38.128: dal reclamo apre l'ordine nello Storico (cerca il n° e lo evidenzia) */
 window.bpGoStorico=function(id,full){goStor(id,full)};window.bpCcAdm=admOpen;
 function goStor(id,full){
  id=String(id||'');if(!/^\d+$/.test(id))return;
  admClose();if(!full&&window.bpOrdSheet)return bpOrdSheet.open(id); /* b38.464: la schermata dell'ordine, senza perdere il posto */
  try{if(typeof switchTab==='function')switchTab('all')}catch(e){console.warn('[cc]',e)}
  var n=0;(function w(){
   var q=document.getElementById('storQ');
   if(!q){if(n++<25)setTimeout(w,150);return}
   q.value=id;q.dispatchEvent(new Event('input',{bubbles:true}));
   try{q.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}))}catch(e){}
   var k=0;(function f(){
    var box=document.getElementById('allOrders'),cs=box?box.getElementsByClassName('order'):[];
    for(var i=0;i<cs.length;i++){var h=cs[i].querySelector('h3'),m=h&&/#(\d+)/.exec(h.textContent);
     if(m&&m[1]===id){cs[i].scrollIntoView({block:'start',behavior:'smooth'});cs[i].classList.add('cc-flash');(function(c){setTimeout(function(){c.classList.remove('cc-flash')},3000)})(cs[i]);return}}
    if(k++<30)setTimeout(f,200);
   })();
  })();
 }
 function admLoad(){
  adm.loading=true;admPaint();
  var q=sb.from('customer_complaints').select('*,complaint_reasons(label_it,label_ar,emoji)').order('created_at',{ascending:false}).limit(1000);
  /* aperti e in attesa si vedono sempre, anche se vecchi */
  if(adm.order)q=q.eq('order_id',adm.order);
  else if(adm.days)q=q.or('created_at.gte.'+new Date(Date.now()-adm.days*86400000).toISOString()+',status.in.(open,compensated_pending)');
  q.then(function(r){adm.loading=false;adm.err=r.error?r.error.message:'';adm.rows=r.data||[];if(adm.order&&adm.rows.length===1)adm.openId=adm.rows[0].id;admPaint();names()},function(e){adm.loading=false;adm.err=String(e&&e.message||e);admPaint()});
 }
 function reasonOf(c){return c.complaint_reasons||reasons.filter(function(r){return r.id===c.reason_id})[0]||{label_it:'?',label_ar:'؟'}}
 function who(c){var o=null;try{o=(orders||[]).concat(window.__storList||[]).filter(function(x){return String(x.id)===String(c.order_id)})[0]}catch(e){}return (o&&o.customer_name)||(adm.names||{})[key(c.phone)]||''}
 function names(){var ks=[];adm.rows.forEach(function(c){var k=key(c.phone);if(k&&k.length>5&&ks.indexOf(k)<0&&!(adm.names||{})[k])ks.push(k)});if(!ks.length)return;
  Promise.resolve(sb.from('customers').select('phone_key,name').in('phone_key',ks.slice(0,300))).then(function(r){if(r.error)return;adm.names=adm.names||{};(r.data||[]).forEach(function(x){if(x.name)adm.names[x.phone_key]=x.name});admPaint()},function(){})}
 function card(c){
  /* b38.473: صف مضغوط، والدوسة تفتح التفاصيل في مكانها */
  var p=key(c.phone),op=adm.openId===c.id,nm=who(c),rs=reasonOf(c);
  var h='<div class="cc-card cr st-'+c.status+(op?' op':'')+'"><button type="button" class="cr-r" data-cr="'+c.id+'" aria-expanded="'+op+'"><i>'+esc(rs.emoji||'⚠️')+'</i><span><b>'+esc(L(rs.label_it,rs.label_ar||rs.label_it))+'</b><small><bdi>'+esc(nm||c.phone||L('Cliente','زبون'))+'</bdi> · '+date(c.created_at)+'</small></span><em>'+esc({open:L('Aperto','مفتوحة'),compensated_pending:L('Attende omaggio','مستنية تعويض'),resolved:L('Risolto','اتحلّت'),rejected_abuse:L('Respinto','مرفوضة')}[c.status]||stLabel(c.status))+'</em></button>';
  if(!op)return h+'</div>';
  h+='<div class="cr-l">'+(c.order_id?'<button type="button" data-ccl="o:'+esc(c.order_id)+'">🧾 '+L('Ordine','الأوردر')+' #'+esc(c.order_id)+'</button>':'')+(p.length>=6?'<button type="button" data-ccl="p:'+c.id+'">👤 '+L('Scheda cliente','ملف الزبون')+'</button>':'')+'</div><div class="cc-sub">'+[c.phone?'<bdi>'+esc(c.phone)+'</bdi>':'',c.source==='track_online'?'🌐 online':'',esc(c.delivery_zone||'')].filter(Boolean).join(' · ')+'</div>';
  if(c.note)h+='<div>«'+esc(c.note)+'»</div>';
  if(c.comp_type)h+='<div>🎁 '+esc(compLabel(c))+(c.comp_order_id?' → '+bpOrd(c.comp_order_id):'')+'</div>';
  if(window.bpCcPhoto)h+=window.bpCcPhoto.cardThumb(c);
  h+='<div class="bpcc-row">';
  if(window.bpCcPhoto)h+=window.bpCcPhoto.cardButtons(c);
  if(window.bpVoucher)h+=window.bpVoucher.cardHtml(c);
  if(c.status==='open')h+='<button type="button" data-a="comp" data-id="'+c.id+'">🎁 '+L('Compensa','تعويض')+'</button>';
  if(c.status==='open'||c.status==='compensated_pending')h+='<button type="button" data-a="done" data-id="'+c.id+'">✔ '+L('Chiudi','إغلاق')+'</button><button type="button" data-a="abuse" data-id="'+c.id+'">🚫 '+L('Respingi','رفض')+'</button>';
  if(p.length>=9)h+='<a href="tel:'+esc(c.phone)+'">📞</a><a target="_blank" rel="noopener" href="https://wa.me/'+(p.length<=10?'39':'')+p+'">💬</a>';
  return h+'</div></div>';
 }
 function bars(title,map,labels){
  var keys=Object.keys(map);if(!keys.length)return '';
  if(labels)keys.sort(function(a,b){return Number(a)-Number(b)});else keys.sort(function(a,b){return map[b]-map[a]});
  var max=Math.max.apply(null,keys.map(function(k){return map[k]}));
  return '<div class="cc-card"><b>'+title+'</b>'+keys.map(function(k){return '<div class="cc-bar"><span>'+esc(labels?labels(k):k)+'</span><i><u style="width:'+Math.round(map[k]*100/max)+'%"></u></i><em>'+map[k]+'</em></div>'}).join('')+'</div>';
 }
 function count(rows,f){var m={};rows.forEach(function(c){var k=f(c);if(k!=null&&k!=='')m[k]=(m[k]||0)+1});return m}
 function dur(v){return v==null?null:v<20?'< 20 min':v<=35?'20–35 min':v<=60?'36–60 min':'> 60 min'}
 function stats(){
  var from=adm.days?Date.now()-adm.days*86400000:0;
  var v=adm.rows.filter(function(c){return c.status!=='rejected_abuse'&&new Date(c.created_at).getTime()>=from});
  if(!v.length)return '<p class="cc-empty">'+L('Nessun dato nel periodo.','لا توجد بيانات في هذه الفترة.')+'</p>';
  return '<p class="cc-sub">'+L(v.length+' reclami (esclusi i respinti)',v.length+' شكوى (بدون المرفوضة)')+'</p>'
   +bars(L('Per motivo','حسب السبب'),count(v,function(c){return reasonLabel(reasonOf(c))}))
   +bars(L('Per giorno dell’ordine','حسب يوم الطلب'),count(v,function(c){return c.order_dow}),function(k){var d=DOW[k-1];return d?L(d[0],d[1]):k})
   +bars(L('Per ora dell’ordine','حسب ساعة الطلب'),count(v,function(c){return c.order_hour}),function(k){return k+':00'})
   +bars(L('Per zona (consegne)','حسب المنطقة (توصيل)'),count(v,function(c){return c.delivery_zone}))
   +bars(L('Per autista','حسب السائق'),count(v,function(c){return c.driver_email&&String(c.driver_email).split('@')[0]}))
   +bars(L('Tempo di preparazione','مدة التجهيز'),count(v,function(c){return dur(c.prep_minutes)}))
   +bars(L('Tempo di consegna','مدة التوصيل'),count(v,function(c){return dur(c.delivery_minutes)}));
 }
 function frequent(){
  var m={};adm.rows.forEach(function(c){if(c.phone_key)(m[c.phone_key]=m[c.phone_key]||[]).push(c)});
  var list=Object.keys(m).filter(function(k){return m[k].length>1}).sort(function(a,b){return m[b].length-m[a].length});
  if(!list.length)return '<p class="cc-empty">'+L('Nessun cliente con più di un reclamo.','لا يوجد عميل بأكثر من شكوى.')+'</p>';
  return list.map(function(k){var a=m[k],rej=a.filter(function(c){return c.status==='rejected_abuse'}).length;
   return '<div class="cc-card"><div class="cc-top"><b>📞 '+esc(a[0].phone||k)+'</b><span>'+a.length+' '+L('reclami','شكاوى')+(rej?' · '+rej+' '+L('respinti','مرفوضة'):'')+'</span></div>'+a.slice(0,6).map(function(c){return '<div class="cc-sub">'+date(c.created_at)+' · '+esc(reasonLabel(reasonOf(c)))+' · '+esc(stLabel(c.status))+'</div>'}).join('')+'</div>'}).join('');
 }
 function reasonsTab(){
  return '<button type="button" class="cc-add" data-a="rnew">➕ '+L('Nuovo motivo','سبب جديد')+'</button>'+(adm.reasons||[]).map(function(r){
   return '<div class="cc-card'+(r.active?'':' off')+'"><div class="cc-top"><b>'+esc((r.emoji||'')+' '+r.label_it)+'</b><span>'+(r.active?(r.show_online?'🌐':''):L('Disattivato','موقوف'))+'</span></div><div class="cc-sub">'+esc(r.label_ar)+(r.default_comp_type?' · 🎁 '+esc(compLabel({comp_type:r.default_comp_type,comp_value:r.default_comp_value})):'')+'</div><div class="bpcc-row"><button type="button" data-a="redit" data-id="'+r.id+'">✏️ '+L('Modifica','تعديل')+'</button></div></div>'}).join('');
 }
 function loadAllReasons(){return sb.from('complaint_reasons').select('*').order('sort_order').then(function(r){adm.reasons=r.data||[];admPaint()})}
 function reasonForm(r){
  var m=$('bpCcAdm'),b=m&&m.querySelector('.cc-body');if(!b)return;adm.editing=r||{};r=adm.editing;
  var chk=function(id,on,t){return '<label class="cc-chk"><input type="checkbox" id="'+id+'"'+(on?' checked':'')+'> '+t+'</label>'};
  b.innerHTML='<div class="cc-card cc-form"><input id="ccIt" maxlength="60" placeholder="Nome (italiano)" value="'+esc(r.label_it||'')+'"><input id="ccAr" maxlength="60" placeholder="الاسم بالعربية" value="'+esc(r.label_ar||'')+'"><input id="ccEm" maxlength="4" placeholder="Emoji" value="'+esc(r.emoji||'')+'">'
   +'<select id="ccCt"><option value="">'+L('Nessuna compensazione predefinita','بدون تعويض افتراضي')+'</option>'+Object.keys(CTYPES).map(function(t){return '<option value="'+t+'"'+(r.default_comp_type===t?' selected':'')+'>'+L(CTYPES[t][0],CTYPES[t][1])+'</option>'}).join('')+'</select><input id="ccCv" inputmode="decimal" placeholder="'+L('Valore (€ o %)','القيمة (€ أو %)')+'" value="'+(r.default_comp_value!=null?r.default_comp_value:'')+'">'
   +chk('ccOn',r.show_online!==false,L('Visibile al cliente online','يظهر للزبون أونلاين'))+chk('ccAc',r.active!==false,L('Attivo','مفعّل'))
   +'<div class="msg" id="ccMsg"></div><div class="bpcc-row"><button type="button" data-a="rsave">💾 '+L('Salva','حفظ')+'</button><button type="button" data-a="rcancel">✖ '+L('Annulla','إلغاء')+'</button></div></div>';
 }
 function reasonSave(){
  var r=adm.editing||{},it=$('ccIt').value.trim(),ar=$('ccAr').value.trim(),ct=$('ccCt').value||null,cv=$('ccCv').value.trim()===''?null:num($('ccCv').value),msg=$('ccMsg');
  if(!it)return msg.textContent=L('Scrivi il nome.','اكتب الاسم.');
  if(cv!=null&&(cv<0||(ct==='discount_percent'&&cv>100)))return msg.textContent=L('Valore non valido.','قيمة غير صحيحة.');
  var row={label_it:it,label_ar:ar||it,emoji:$('ccEm').value.trim()||null,default_comp_type:ct,default_comp_value:ct?cv:null,show_online:$('ccOn').checked,active:$('ccAc').checked};
  if(!r.id){row.code='c_'+Date.now().toString(36);row.sort_order=100}
  var q=r.id?sb.from('complaint_reasons').update(row).eq('id',r.id):sb.from('complaint_reasons').insert(row);
  msg.textContent='…';
  q.select('id').then(function(res){
   if(res.error||!res.data||!res.data.length)return msg.textContent=L('Non salvato: ','لم يتم الحفظ: ')+(res.error?res.error.message:L('permessi','صلاحيات'));
   adm.editing=null;reasons=[];try{localStorage.removeItem('bp_cc_reasons')}catch(e){}loadReasons();loadAllReasons();
  },function(e){msg.textContent=String(e&&e.message||e)});
 }
 function admPaint(){
  var m=$('bpCcAdm');if(!m||(adm.tab==='reasons'&&adm.editing))return;
  var openRows=adm.rows.filter(function(c){return c.status==='open'||c.status==='compensated_pending'});
  var tabs=[['all',L('Tutti','الكل')],['open',L('Aperti','مفتوحة / تحتاج تعويض')+' ('+openRows.length+')'],['online','🌐 '+L('Online','أونلاين')],['freq',L('Più frequenti','الأكثر تكراراً')],['stats','📊 '+L('Analisi','التحليل')]];
  if(window.BP_ROLE==='manager')tabs.push(['reasons','⚙️ '+L('Motivi','الأسباب')]);
  var body,add='<button type="button" class="cc-add" data-a="new">➕ '+L('Registra reclamo','تسجيل شكوى جديدة')+'</button>';
  if(adm.tab==='reasons')body=reasonsTab();
  else if(adm.loading)body='<p class="cc-empty">…</p>';
  else if(adm.err)body='<p class="cc-empty">'+L('Errore: ','خطأ: ')+esc(adm.err)+'</p>';
  else if(adm.tab==='freq')body=frequent();
  else if(adm.tab==='stats')body=stats();
  else{var rows=adm.tab==='open'?openRows:adm.tab==='online'?adm.rows.filter(function(c){return c.source==='track_online'}):adm.rows;
   body=rows.length?rows.slice(0,200).map(card).join(''):'<p class="cc-empty">'+L('Nessun reclamo.','لا توجد شكاوى.')+'</p>';body=(adm.order?'<p class="cc-empty"><b>#'+adm.order+'</b> · '+L('tocca «Tutti» per vedere gli altri','دوس «الكل» علشان تشوف الباقي')+'</p>':add)+body}
  var old=m.querySelector('.cc-body'),top=old?old.scrollTop:0;
  m.innerHTML='<div class="cc-head"><b>⚠️ '+L('Reclami','الشكاوى')+'</b><select id="bpCcDays">'+[[30,L('30 giorni','30 يوماً')],[90,L('90 giorni','90 يوماً')],[0,L('Tutto','الكل')]].map(function(o){return '<option value="'+o[0]+'"'+(adm.days===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select><button type="button" data-a="x">✕</button></div><div class="cc-tabs">'+tabs.map(function(t){return '<button type="button" data-t="'+t[0]+'"'+(adm.tab===t[0]?' class="on"':'')+'>'+t[1]+'</button>'}).join('')+'</div><div class="cc-body">'+body+'</div>';
  m.querySelector('.cc-body').scrollTop=top;
  if(window.bpCcPhoto)window.bpCcPhoto.thumbs(m);
  if(window.bpVoucher)window.bpVoucher.decorateComplaints(m);
 }
 function admClick(e){
  e.stopPropagation();
  var b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-cr')){var ci=Number(b.getAttribute('data-cr'));adm.openId=adm.openId===ci?null:ci;try{navigator.vibrate&&navigator.vibrate(8)}catch(x){}return admPaint()}
  if(b.hasAttribute('data-ccl')&&window.bpOrdSheet){var cv=b.getAttribute('data-ccl').split(':');if(cv[0]==='o')return bpOrdSheet.open(cv[1]);var cc=adm.rows.filter(function(x){return String(x.id)===cv[1]})[0];return cc&&bpOrdSheet.customer(cc.phone,who(cc))}
  if(b.hasAttribute('data-t')){adm.tab=b.getAttribute('data-t');adm.editing=null;if(adm.order){adm.order=null;admLoad()}admPaint();if(adm.tab==='reasons')loadAllReasons();return}
  var a=b.getAttribute('data-a'),id=Number(b.getAttribute('data-id'));
  if(a==='x')return admClose();
  if(a==='new'){var q=prompt(L('Telefono del cliente o numero ordine:','رقم هاتف العميل أو رقم الطلب:'));if(!q)return;var d=q.replace(/\D+/g,'');
   if(d.length>=9)return openSheet({phone:key(q),source:'pos_manual'});
   if(d)return openForOrder(Number(d));return}
  if(a==='rnew')return reasonForm(null);
  if(a==='redit')return reasonForm((adm.reasons||[]).filter(function(r){return r.id===id})[0]);
  if(a==='rcancel'){adm.editing=null;return admPaint()}
  if(a==='rsave')return reasonSave();
  var c=adm.rows.filter(function(x){return x.id===id})[0];if(!c)return;
  if(window.bpCcPhoto&&window.bpCcPhoto.click(a,c,refresh,toast))return;
  if(window.bpVoucher&&window.bpVoucher.click(a,c))return;
  if(a==='comp')return openSheet({complaint:c,phone:c.phone});
  if(a==='done'||a==='abuse'){
   if(!confirm(a==='done'?L('Chiudere il reclamo come risolto?','إغلاق الشكوى كمحلولة؟'):L('Respingere il reclamo (abuso o non fondato)?','رفض الشكوى (غير صحيحة أو إساءة استخدام)؟')))return;
   sb.from('customer_complaints').update({status:a==='done'?'resolved':'rejected_abuse'}).eq('id',id).select('id').then(function(r){if(r.error||!r.data.length)return toast(L('Non salvato.','لم يتم الحفظ.'));refresh()});
  }
 }
 function mountAdm(){
  if(!allowed())return;
  var tl=document.querySelector('#ordersTab .topline');
  if(tl&&!$('bpCcAdmBtn')){var b=document.createElement('button');b.type='button';b.id='bpCcAdmBtn';b.className='secondary btn-sm';b.setAttribute('data-noar','1');b.setAttribute('data-cc','adm');b.textContent='⚠️ '+L('Reclami','الشكاوى');tl.appendChild(b)}
  var g=document.querySelector('#settingsTab .bp-set-grid');
  if(window.BP_ROLE==='manager'&&g&&!$('bpCcSet')){var d=document.createElement('div');d.id='bpCcSet';d.className='bp-set-card';d.setAttribute('data-noar','1');d.innerHTML='<div class="bp-set-head"><span class="bp-set-ico">⚠️</span><h3>'+L('Reclami clienti','شكاوى العملاء')+'</h3></div><p class="bp-set-desc">'+L('Motivi, compensazioni predefinite, elenco e analisi.','أنواع الشكاوى والتعويض الافتراضي والقائمة والتحليل.')+'</p><button type="button" class="secondary" data-cc="admr">⚙️ '+L('Motivi','أنواع الشكاوى')+'</button> <button type="button" class="secondary" data-cc="adm">📋 '+L('Apri reclami','فتح الشكاوى')+'</button>';g.appendChild(d)}
 }
 bpOnShowApp(function(){setTimeout(poll,500)},2000);
 /* b38.165: mentre la lista scorre il giro si salta (ripassava tutte le schede ogni secondo) */
 var scAt=0;document.addEventListener('scroll',function(){scAt=Date.now()},{passive:true,capture:true});
 setInterval(function(){if(document.hidden||!staff()||Date.now()-scAt<700)return;try{decorate();mountAdm();cardBtns($('allOrders'));if(Date.now()-lastPoll>45000)poll()}catch(e){console.warn('[cc]',e)}},1000);

 /* ---------- priorita' in stampa (anche per cucina/autista: la funzione risponde solo si/no) ---------- */
 var TXT='PRIORITÀ / ATTENZIONE';
 window.bpCc={
  open:openSheet,
  load:function(o){
   var k=key(o&&o.phone);if(k.length<9||typeof sb==='undefined'||!sb||!navigator.onLine)return Promise.resolve();
   var c=prio[k];if(c&&Date.now()-c.t<60000)return Promise.resolve();
   return Promise.race([sb.rpc('bp_is_priority_customer',{p_phone:k}).then(function(r){if(!r.error)prio[k]={t:Date.now(),v:r.data===true}},function(){}),new Promise(function(res){setTimeout(res,2000)})]);
  },
  isPrio:function(o){var c=prio[key(o&&o.phone)];return !!(c&&c.v)},
  html:function(o){return this.isPrio(o)?'<div data-noar="1" style="border:3px solid #000;text-align:center;font-weight:900;font-size:15px;padding:3px;margin:4px 0;color:#000">[★ '+TXT+']</div>':''},
  doc:function(d,o){if(this.isPrio(o))d.p('[* '+TXT+']',{a:'c',b:1})}
 };
})()}catch(e){console.error('[cc]',e)}
