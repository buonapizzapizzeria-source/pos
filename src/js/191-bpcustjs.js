
/* b38.25: rubrica protetta (sql/customers_01.sql). Senza l'SQL questo livello resta spento.
   Ogni numero ha una scheda approvata; le eccezioni sono «Casi speciali» scelti dal cassiere. */
try{(function(){
 'use strict';
 if(window.bpCust) return;
 var FLAG='bp_cust_v2', CACHE='bp_cust_cache';
 var ready=false, cur={k:'',rec:null,sp:[]}, confirmed='', busy=false, boxHtml='';
 function E(i){return document.getElementById(i)}
 function L(it,ar){return window.bpL?window.bpL(it,ar):it}
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function key(p){if(window.bpPlatPhone&&bpPlatPhone(p))return '';var d=String(p||'').replace(/[^0-9]/g,'').replace(/^0039/,'');return d.slice(0,2)==='39'&&d.length>=11&&d.length<=12?d.slice(2):d}
 function city(){try{return window.bpCity()||''}catch(e){return ''}}
 function normName(s){var a='àáâèéêìíîòóôùúû',b='aaaeeeiiiooouuu';return String(s||'').toLowerCase().replace(/[àáâèéêìíîòóôùúû]/g,function(c){return b[a.indexOf(c)]}).replace(/[^a-z0-9ء-ي]/g,'')}
 function normAddr(s){
  var t=String(s||'').replace(/,?\s*\b\d{5}\b.*$/,''),c=city();
  if(c){var i=t.toLowerCase().lastIndexOf(c.toLowerCase());if(i>4)t=t.slice(0,i)}
  return normName(t);
 }
 /* nome: «Mario» e «Mario Rossi» sono la stessa persona; indirizzo: deve coincidere (civico compreso) */
 function sameName(a,b){var x=normName(a),y=normName(b);if(x===y)return true;var s=x.length<y.length?x:y,l=s===x?y:x;return s.length>=4&&l.indexOf(s)>=0}
 function sameAddr(a,b){return normAddr(a)===normAddr(b)}
 function realName(n){var x=normName(n);return !!x&&x!=='cliente'&&x!=='clientealbanco'}
 function allowed(){return (window.BP_ROLE==='manager'||window.BP_ROLE==='cashier')&&typeof sb!=='undefined'&&!!sb}
 function toast(m,bad){try{bpFlash(m,bad)}catch(e){}}
 function timeout(p,ms){return Promise.race([p,new Promise(function(_,rej){setTimeout(function(){rej(new Error('timeout'))},ms)})])}
 function cache(){try{return JSON.parse(localStorage.getItem(CACHE)||'{}')}catch(e){return{}}}
 function cachePut(k,v){try{var c=cache();c[k]=v;var ks=Object.keys(c);if(ks.length>400)delete c[ks[0]];localStorage.setItem(CACHE,JSON.stringify(c))}catch(e){}}

 function probe(){
  if(ready||!allowed()||!navigator.onLine)return Promise.resolve(ready);
  return sb.from('customer_entries').select('id').limit(1).then(function(r){
   ready=!r.error;
   try{if(ready)localStorage.setItem(FLAG,'1');else if(/does not exist|schema cache/i.test(r.error.message||''))localStorage.removeItem(FLAG)}catch(e){}
   return ready;
  },function(){return false});
 }
 async function fetchKey(k){
  if(!navigator.onLine){var c=cache()[k];return c?{k:k,rec:c.rec,sp:c.sp,offline:true}:{k:k,rec:null,sp:[],offline:true}}
  var a=await sb.from('customers').select('phone_key,name,phone,address,notes').eq('phone_key',k).maybeSingle();
  if(a.error)throw a.error;
  var b=await sb.from('customer_entries').select('id,label,name,address,notes').eq('phone_key',k).eq('status','special').eq('active',true);
  if(b.error)throw b.error;
  var o={k:k,rec:a.data||null,sp:b.data||[]};cachePut(k,{rec:o.rec,sp:o.sp});return o;
 }
 function addresses(d){
  var out=[];
  function add(label,name,address){if(!address)return;if(out.some(function(x){return sameAddr(x.address,address)}))return;out.push({label:label,name:name||'',address:address})}
  if(d.rec)add(L('Principale','الأساسي'),d.rec.name,d.rec.address);
  (d.sp||[]).forEach(function(s){add(s.label||'Caso speciale',s.name||(d.rec&&d.rec.name),s.address)});
  return out;
 }
 function diffs(d,name,addr){
  var r=d.rec;if(!r)return {name:false,addr:false};
  var names=[r.name].concat((d.sp||[]).map(function(s){return s.name})).filter(Boolean);
  var ads=addresses(d);
  return {name:realName(name)&&names.length>0&&!names.some(function(n){return sameName(n,name)}),
          addr:!!normAddr(addr)&&ads.length>0&&!ads.some(function(a){return sameAddr(a.address,addr)})};
 }
 function sig(k,name,addr){return k+'|'+normName(name)+'|'+normAddr(addr)}
 function setField(id,v){var e=E(id);if(!e)return;e.value=v||'';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}

 /* ---------- finestra di scelta ---------- */
 function ask(html,full){
  return new Promise(function(res){
   var d=document.createElement('div');d.className='bpcu-ov no-print'+(full?' full':'');d.setAttribute('data-noar','1');
   d.innerHTML='<div class="cu-box">'+html+'</div>';
   d.addEventListener('click',function(e){
    e.stopPropagation();
    var b=e.target.closest('[data-cu]');if(!b)return;
    var inp=d.querySelector('input');d.remove();res({v:b.getAttribute('data-cu'),text:inp?inp.value.trim():''});
   });
   document.body.appendChild(d);
  });
 }
 function cmp(title,name,addr){return '<div class="cu-cmp"><small>'+title+'</small>👤 '+esc(name||'—')+'<br>📍 '+esc(addr||'—')+'</div>'}
 function askConflict(rec,name,addr,extra){
  return ask('<h3>⚠️ '+L('Numero già registrato','الرقم مسجّل ببيانات مختلفة')+'</h3>'
   +cmp(L('In rubrica','المسجّل'),rec.name,rec.address)+cmp(L('Nuovo','المُدخل الآن'),name,addr)
   +(extra?'<button class="go" data-cu="once">🛵 '+L('Solo per questo ordine','لهذا الطلب فقط')+'</button>':'')
   +'<button data-cu="update">✏️ '+L('Aggiorna la scheda','تحديث بيانات السجل')+'</button>'
   +'<input maxlength="40" placeholder="'+L('Etichetta del caso (es. Lavoro, Figlio)','وصف الحالة الخاصة (اختياري)')+'">'
   +'<button class="warn" data-cu="special">⭐ '+L('Salva come Caso speciale','حفظ كحالة خاصة (Caso speciale)')+'</button>'
   +(extra?'<button data-cu="revert">↩ '+L('Usa i dati registrati','استخدم المسجّل وارجع')+'</button>':'')
   +'<button data-cu="cancel">✖ '+L('Annulla','تراجع')+'</button>');
 }
 function save(phone,name,addr,mode,label,notes){
  return sb.rpc('customer_save',{p_phone:phone,p_name:name||'',p_address:addr||'',p_notes:notes==null?null:notes,p_mode:mode,p_label:label||null}).then(function(r){
   if(r.error)throw r.error;return r.data;
  });
 }
 function localSet(phone,name,addr){
  try{var k=key(phone),c=customerDirectory.find(function(z){return key(z.phone)===k});
   if(!c){c={name:'',phone:phone,address:'',ordersCount:0,lastSeen:Date.now()};customerDirectory.unshift(c)}
   if(name)c.name=name;if(addr)c.address=addr;saveCustomerDirectoryToStorage()}catch(e){console.warn(e)}
 }

 /* ---------- controllo prima del salvataggio ---------- */
 async function guard(){
  var phone=(E('phone')&&E('phone').value||'').trim(),k=key(phone);
  var type=(E('type')&&E('type').value)||'',del=/consegn|domic|delivery/i.test(type);
  if(!ready||k.length<9)return {ok:true};
  var d;
  try{d=await timeout(fetchKey(k),3500)}catch(e){toast(L('Rubrica non raggiungibile: controlla l’indirizzo.','تعذر فحص الدليل: راجع العنوان.'),true);return {ok:true}}
  var name=(E('customer').value||'').trim(),addr=(E('address').value||'').trim();
  if(d.offline){
   if(del&&addresses(d).length>1)toast(L('Offline: più indirizzi per questo numero, controlla!','بدون إنترنت: للرقم أكثر من عنوان، تأكد!'),true);
   return {ok:true};
  }
  if(!d.rec)return {ok:true};
  var df=diffs(d,name,addr);if(!del)df.addr=false;
  var done=confirmed===sig(k,name,addr);
  if((df.name||df.addr)&&!done){
   var a=await askConflict(d.rec,name,addr,true);
   if(a.v==='cancel')return {ok:false};
   if(a.v==='revert'){setField('customer',d.rec.name||name);if(d.rec.address)setField('address',d.rec.address);toast(L('Dati registrati inseriti: controlla e salva.','تم وضع البيانات المسجلة: راجع ثم احفظ.'));return {ok:false}}
   confirmed=sig(k,name,addr);
   if(a.v==='update'||a.v==='special')return {ok:true,after:{phone:phone,name:name,addr:addr,mode:a.v,label:a.text}};
   return {ok:true};
  }
  var list=addresses(d);
  if(del&&!done&&list.length>1){
   var h='<h3>📍 '+L('Dove si consegna?','أين التوصيل؟')+'</h3><p>'+L('Questo numero ha più indirizzi. Conferma quello giusto.','لهذا الرقم أكثر من عنوان. أكّد الصحيح.')+'</p>';
   list.forEach(function(x,i){h+='<button'+(sameAddr(x.address,addr)?' class="go"':'')+' data-cu="a'+i+'">'+esc(x.label)+' · '+esc(x.name)+'<br>📍 '+esc(x.address)+'</button>'});
   if(addr&&!list.some(function(x){return sameAddr(x.address,addr)}))h+='<button class="warn" data-cu="keep">'+L('Altro, solo per questo ordine','عنوان آخر لهذا الطلب')+'<br>📍 '+esc(addr)+'</button>';
   h+='<button data-cu="cancel">✖ '+L('Annulla','تراجع')+'</button>';
   var r=await ask(h);
   if(r.v==='cancel')return {ok:false};
   if(r.v!=='keep'){var p=list[+r.v.slice(1)];setField('address',p.address);if(p.name&&(!realName(name)))setField('customer',p.name);addr=p.address;name=E('customer').value.trim()}
   confirmed=sig(k,name,addr);
  }
  return {ok:true};
 }
 if(typeof bpAddSaveLayer==='function')bpAddSaveLayer(92,async function(next){
  if(busy)return null;
  busy=true;var g;
  try{g=await guard()}catch(e){console.warn('[cu]',e);g={ok:true}}
  busy=false;
  if(!g.ok)return null;
  var wasEdit=editingOrderId;window.__lastSavedOrderId=null;
  var res=await next();
  var saved=wasEdit?editingOrderId==null:cart.size===0;
  if(saved){
   confirmed='';cur={k:'',rec:null,sp:[]};
   if(g.after){var a=g.after;
    save(a.phone,a.name,a.addr,a.mode,a.label).then(function(){if(a.mode==='update')localSet(a.phone,a.name,a.addr);toast(a.mode==='update'?L('✅ Scheda aggiornata','✅ تم تحديث السجل'):L('⭐ Caso speciale salvato','⭐ حُفظت الحالة الخاصة'))},
     function(e){console.warn('[cu]',e);toast(L('Ordine salvato, rubrica NON aggiornata.','الطلب حُفظ، والدليل لم يتحدث.'),true)});
   }
  }
  return res;
 });

 /* ---------- riquadro nella schermata ordine ---------- */
 function box(){
  var b=E('bpcuBox');if(b)return b;
  var ph=E('phone'),f=ph&&ph.closest('.field');if(!f)return null;
  b=document.createElement('div');b.id='bpcuBox';b.setAttribute('data-noar','1');
  b.addEventListener('click',function(e){
   var t=e.target.closest('[data-i]');if(!t)return;e.preventDefault();
   var x=addresses(cur)[+t.getAttribute('data-i')];if(!x)return;
   setField('address',x.address);if(x.name)setField('customer',x.name);
   confirmed=sig(cur.k,E('customer').value,x.address);paint();
  });
  f.parentNode.insertBefore(b,f.nextSibling);return b;
 }
 function dupHint(k,name,addr){
  if(!normAddr(addr)||!realName(name))return null;
  try{return customerDirectory.find(function(z){var zk=key(z.phone);return zk.length>=9&&zk!==k&&sameAddr(z.address,addr)&&sameName(z.name,name)})||null}catch(e){return null}
 }
 function paint(){
  var b=box();if(!b)return;
  var h='',k=key(E('phone').value),name=E('customer').value.trim(),addr=E('address').value.trim();
  if(ready&&cur.k===k&&k.length>=9){
   if(cur.rec){
    var df=diffs(cur,name,addr),list=addresses(cur);
    h='<div class="cu-c'+(df.name||df.addr?' warn':'')+'">📒 '+esc(cur.rec.name||'—')+(cur.rec.address?'<br>📍 '+esc(cur.rec.address):'');
    if(df.name)h+='<br>⚠️ '+L('Nome diverso da quello registrato','الاسم يختلف عن المسجّل');
    if(df.addr)h+='<br>⚠️ '+L('Indirizzo diverso da quello registrato','العنوان يختلف عن المسجّل');
    if(list.length>1){h+='<br>⭐ '+L('Più indirizzi: scegli','أكثر من عنوان: اختر');list.forEach(function(x,i){h+='<button type="button" data-i="'+i+'"'+(sameAddr(x.address,addr)?' class="on"':'')+'>'+esc(x.label)+' · '+esc(x.address)+'</button>'})}
    h+='</div>';
   }else{
    var du=dupHint(k,name,addr);
    if(du)h='<div class="cu-c warn">⚠️ '+L('Possibile doppione: ','ربما مكرر: ')+esc(du.name)+' · '+esc(du.phone)+'</div>';
   }
  }
  if(h!==boxHtml||b.innerHTML===''&&h){boxHtml=h;b.innerHTML=h}
 }
 var loading='';
 function watch(){
  if(!ready||!E('phone'))return;
  var k=key(E('phone').value);
  if(k.length>=9&&cur.k!==k&&loading!==k){
   loading=k;
   fetchKey(k).then(function(d){loading='';if(key(E('phone').value)===k){cur=d;paint()}},function(){loading=''});
  }
  paint();
 }

 /* ---------- rubrica: salvataggio da modulo, importazione, chiamata ---------- */
 async function bookSave(phone,name,addr,notes){
  var r=await save(phone,name,addr,'check',null,notes);
  if(r.ok){localSet(phone,name,addr);return 'ok'}
  if(r.error!=='CONFLICT')throw new Error(r.error);
  if(sameName(r.name,name||r.name)&&sameAddr(r.address,addr||r.address)){await save(phone,name,addr,'update',null,notes);localSet(phone,name,addr);return 'ok'}
  var a=await askConflict(r,name,addr,false);
  if(a.v==='cancel')return 'cancel';
  await save(phone,name,addr,a.v,a.text,notes);
  if(a.v==='update')localSet(phone,name,addr);
  return a.v;
 }
 async function formSave(c,isNew,v,done){
  if(busy)return;busy=true;
  try{
   if(!navigator.onLine)throw new Error(L('serve la connessione','يلزم الإنترنت'));
   var du=dupHint(key(v.p),v.n,v.a);
   if(du&&(!c||key(du.phone)!==key(c.phone))&&!confirm(L('Possibile doppione: '+du.name+' · '+du.phone+'. Salvare lo stesso?','ربما مكرر: '+du.name+' · '+du.phone+'. حفظ رغم ذلك؟')))return;
   var res;
   if(!isNew&&key(c.phone)===key(v.p)){
    /* modifica esplicita della stessa scheda */
    await save(v.p,v.n,v.a,'update',null,v.t);res='update';
   }else{
    res=await bookSave(v.p,v.n,v.a,v.t);
    if(res==='cancel')return;
    if(!isNew&&res!=='cancel'&&window.BP_ROLE==='manager'&&confirm(L('Numero cambiato. Eliminare la vecchia scheda '+c.phone+'?','تغيّر الرقم. حذف السجل القديم '+c.phone+'؟'))){
     var del=await sb.from('customers').delete().eq('phone_key',key(c.phone));if(del.error)throw del.error;
     var i=customerDirectory.indexOf(c);if(i>=0)customerDirectory.splice(i,1);
    }
   }
   if(res==='update'||res==='ok'){
    var t=customerDirectory.find(function(z){return key(z.phone)===key(v.p)});
    if(!t){localSet(v.p,v.n,v.a);t=customerDirectory.find(function(z){return key(z.phone)===key(v.p)})}
    if(t){t.name=v.n||t.name;t.address=v.a||t.address;t.note=v.t}
    saveCustomerDirectoryToStorage();
   }
   cur={k:'',rec:null,sp:[]};done();toast(L('✅ Salvato','✅ تم الحفظ'));
  }catch(e){alert(L('Non salvato: ','لم يتم الحفظ: ')+(e.message||e))}
  finally{busy=false}
 }
 async function importMany(rows){
  var n=0,bad=[];
  for(var i=0;i<rows.length;i++){
   var x=rows[i];
   try{var r=await save(x.phone,x.name,x.address,'check');if(r.ok){localSet(x.phone,x.name,x.address);n++}else bad.push(x.phone)}catch(e){bad.push(x.phone)}
  }
  alert(L('Importati: '+n+(bad.length?'. NON sovrascritti (dati diversi o errore): '+bad.length+'\n'+bad.slice(0,15).join(', '):''),'تم استيراد '+n+(bad.length?'. لم يتم استبدال '+bad.length+' (بيانات مختلفة أو خطأ):\n'+bad.slice(0,15).join(', '):'')));
 }
 function softSave(phone,name,addr){save(phone,name,addr,'check').then(function(r){if(r&&!r.ok)toast(L('Numero già in rubrica con dati diversi.','الرقم مسجّل ببيانات مختلفة.'),true)},function(e){console.warn('[cu]',e)})}

 /* ---------- strumenti rubrica: riepilogo, controllo completo, doppioni, schede incomplete ---------- */
 var view=null,tab='home',data=[],sum=null,sumAt=0,sumBusy=null;
 function alertsOn(){try{return localStorage.getItem('bp_cust_alert')!=='0'}catch(e){return true}}
 function openConf(rows){
  return (rows||[]).map(function(c){
   c.open=(c.variants||[]).filter(function(v){return v.pending&&!(c.field==='name'?sameName(v.value,c.approved):sameAddr(v.value,c.approved))});return c;
  }).filter(function(c){return c.open.length}).sort(function(a,b){return a.phone_key<b.phone_key?-1:a.phone_key>b.phone_key?1:a.field<b.field?1:-1});
 }
 async function ok(q){var r=await q;if(r.error)throw r.error;return r.data||[]}
 async function allCustomers(){
  var out=[],from=0,p;
  do{p=await ok(sb.from('customers').select('phone_key,name,phone,address,notes').order('phone_key').range(from,from+999));out=out.concat(p);from+=1000}while(p.length===1000&&from<20000);
  return out;
 }
 function build(rows,entries,conf){
  var s={conf:openConf(conf),sp:0,dups:[],noName:[],noAddr:[],badPhone:[]},skip={},g={};
  entries.forEach(function(e){if(e.status==='special')s.sp++;else if(e.label==='dup')skip[e.phone_key]=1});
  rows.forEach(function(c){
   if(!realName(c.name))s.noName.push(c);
   if(!normAddr(c.address))s.noAddr.push(c);
   if(key(c.phone||c.phone_key).length<9)s.badPhone.push(c);
   if(realName(c.name)&&normAddr(c.address)){var k=normName(c.name)+'|'+normAddr(c.address);(g[k]=g[k]||[]).push(c)}
  });
  Object.keys(g).forEach(function(k){if(g[k].length>1&&!g[k].every(function(c){return skip[c.phone_key]}))s.dups.push(g[k])});
  var seen={};s.conf.forEach(function(c){seen[c.phone_key]=1});s.phones=Object.keys(seen).length;
  s.names=s.conf.filter(function(c){return c.field==='name'}).length;s.addrs=s.conf.length-s.names;
  s.alerts=s.phones+s.dups.length;return s;
 }
 function refreshSum(force){
  if(sumBusy)return sumBusy;
  if(!force&&sum&&Date.now()-sumAt<60000)return Promise.resolve(sum);
  sumBusy=(async function(){
   var rows=await allCustomers();
   var ent=await ok(sb.from('customer_entries').select('phone_key,status,label').eq('active',true).limit(2000));
   var conf=await ok(sb.rpc('customer_conflicts'));
   sum=build(rows,ent,conf);sumAt=Date.now();return sum;
  })();
  sumBusy.then(function(){sumBusy=null;decorate()},function(){sumBusy=null;sumAt=Date.now()-30000});
  return sumBusy;
 }
 function closeCheck(){if(view){view.remove();view=null}refreshSum(true).catch(function(){})}
 async function openCheck(t){
  if(!allowed()||!await probe())return toast(L('Controllo non disponibile (SQL o rete).','الفحص غير متاح (SQL أو الإنترنت).'),true);
  tab=t||'home';if(view)view.remove();
  view=document.createElement('div');view.className='bpcu-ov full no-print';view.setAttribute('data-noar','1');
  view.addEventListener('click',onCheck);view.addEventListener('change',onToggle);document.body.appendChild(view);
  load();
 }
 function onToggle(e){
  if(e.target.id!=='cuAl')return;
  try{localStorage.setItem('bp_cust_alert',e.target.checked?'1':'0')}catch(z){}decorate();
 }
 function frame(body){
  var tabs=[['home',L('Riepilogo','الملخص')],['all',L('Tutti i conflitti','كل التعارضات')],['name',L('Nomi','الأسماء')],['address',L('Indirizzi','العناوين')],['dup',L('Doppioni','المكررة')],['inc',L('Incomplete','الناقصة')],['sp',L('⭐ Speciali','⭐ الخاصة')]];
  if(window.BP_ROLE==='manager')tabs.push(['hist',L('Cronologia','السجل')]);
  var box=view.querySelector('.cu-box'),top=box?box.scrollTop:0,same=view._t===tab;view._t=tab;
  view.innerHTML='<div class="cu-box"><h3>⚙️ '+L('Strumenti rubrica','إعدادات الدليل')+'</h3><button data-k="x">✕ '+L('Chiudi','إغلاق')+'</button><div class="cu-tabs cu-wrap">'+tabs.map(function(x){return '<button data-k="tab" data-t="'+x[0]+'"'+(tab===x[0]?' class="on"':'')+'>'+x[1]+'</button>'}).join('')+'</div>'+body+'</div>';
  if(same&&top)view.querySelector('.cu-box').scrollTop=top;
 }
 function line(n,it,ar,t,bad){return '<button class="cu-sum'+(bad&&n?' warn':'')+'" data-k="tab" data-t="'+t+'"><span>'+L(it,ar)+'</span><b>'+n+'</b></button>'}
 function confCard(c,i,withPhone){
  return '<div class="cu-cmp">'+(withPhone?'<small>📞 '+esc(c.phone)+'</small>':'')+'<small>'+(c.field==='name'?L('NOME','الاسم'):L('INDIRIZZO','العنوان'))+'</small><b>✅ '+esc(c.approved||'—')+'</b>'
   +c.open.map(function(v,j){return '<div class="cu-cmp">'+esc(v.value)+' <small>'+v.count+'× · '+new Date(v.last).toLocaleDateString('it-IT')+'</small><div class="cu-row"><button data-k="use" data-i="'+i+'" data-j="'+j+'">✅ '+L('Usa questo','اعتمد هذا')+'</button><button data-k="special" data-i="'+i+'" data-j="'+j+'">⭐ '+L('Speciale','حالة خاصة')+'</button><button data-k="ignore" data-i="'+i+'" data-j="'+j+'">🙈 '+L('È un errore','خطأ كتابة')+'</button></div></div>'}).join('')
   +'<div class="cu-row"><button data-k="edit" data-i="'+i+'">✏️ '+L('Scrivi a mano','تعديل يدوي')+'</button><button data-k="merge" data-i="'+i+'">🔗 '+L('Unisci: tieni ✅','دمج: أبقِ ✅')+'</button></div></div>';
 }
 function custLine(c){return '👤 '+esc(c.name||'—')+' · 📞 '+esc(c.phone||c.phone_key)+'<br>📍 '+esc(c.address||'—')}
 async function load(){
  var t=tab,r,h='',n=null;
  if(view._t!==t)frame('<p>…</p>');
  try{
   if(t==='sp')r=await ok(sb.from('customer_entries').select('id,phone_key,label,name,address').eq('status','special').eq('active',true).order('created_at',{ascending:false}).limit(300));
   else if(t==='hist')r=await ok(sb.from('customer_history').select('id,phone_key,op,old_row,at').order('at',{ascending:false}).limit(50));
   else r=await refreshSum(true);
  }catch(e){if(view&&t===tab)frame('<p>⚠️ '+esc(e.message||e)+'</p><button data-k="tab" data-t="'+t+'">↻ '+L('Riprova','إعادة المحاولة')+'</button>');return}
  if(!view||t!==tab)return;
  if(t==='sp'){
   data=r;n=r.length;
   h=r.map(function(s,i){return '<div class="cu-cmp"><small>⭐ '+esc(s.label||'Caso speciale')+' · '+esc(s.phone_key)+'</small>👤 '+esc(s.name||'—')+'<br>📍 '+esc(s.address||'—')+'<div class="cu-row"><button data-k="spedit" data-i="'+i+'">✏️ '+L('Modifica','تعديل')+'</button><button data-k="spoff" data-i="'+i+'">🗑 '+L('Togli','إزالة')+'</button></div></div>'}).join('');
  }else if(t==='hist'){
   data=r;n=r.length;
   h=r.map(function(x,i){var o=x.old_row||{};return '<div class="cu-cmp"><small>'+(x.op==='delete'?'🗑 ':'✏️ ')+esc(x.phone_key)+' · '+new Date(x.at).toLocaleString('it-IT')+'</small>'+L('Prima: ','قبل التغيير: ')+esc(o.name||'—')+'<br>📍 '+esc(o.address||'—')+'<button data-k="restore" data-i="'+i+'">↩ '+L('Ripristina','استرجاع')+'</button></div>'}).join('');
  }else if(t==='home'){
   h=(r.alerts?'<div class="cu-cmp cu-red">⚠️ '+L(r.alerts+' casi da controllare',r.alerts+' حالة تحتاج مراجعة')+'</div>':'<div class="cu-cmp">✅ '+L('Nessun conflitto aperto.','لا توجد تعارضات مفتوحة.')+'</div>')
    +'<button class="go" data-k="tab" data-t="all">🔍 '+L('Controllo completo ora','فحص شامل الآن')+'</button>'
    +line(r.names,'Conflitti di nome','تعارضات الأسماء','name',true)+line(r.addrs,'Conflitti di indirizzo','تعارضات العناوين','address',true)
    +line(r.dups.length,'Possibili doppioni','سجلات متكررة محتملة','dup',true)+line(r.sp,'Casi speciali','الحالات الخاصة','sp')
    +line(r.noName.length,'Senza nome','بدون اسم','inc')+line(r.noAddr.length,'Senza indirizzo','بدون عنوان','inc')+line(r.badPhone.length,'Numero incompleto','رقم ناقص','inc')
    +'<label class="cu-chk"><input type="checkbox" id="cuAl"'+(alertsOn()?' checked':'')+'> '+L('Mostra gli avvisi nella rubrica (questo dispositivo)','إظهار التنبيهات داخل الدليل (على هذا الجهاز)')+'</label>';
  }else if(t==='dup'){
   data=r.dups;n=data.length;
   var mgr=window.BP_ROLE==='manager';
   h=(mgr?'':'<p>'+L('Solo il responsabile può unire.','الدمج للمدير فقط.')+'</p>')+data.map(function(g,i){return '<div class="cu-cmp"><small>'+L('Stesso nome e indirizzo, numeri diversi','نفس الاسم والعنوان بأرقام مختلفة')+'</small>'
    +g.map(function(c,j){return '<div class="cu-cmp">'+custLine(c)+(mgr?'<button data-k="keep" data-i="'+i+'" data-j="'+j+'">🔗 '+L('Unisci: tieni questo numero','دمج: أبقِ هذا الرقم')+'</button>':'')+'</div>'}).join('')
    +'<button data-k="notdup" data-i="'+i+'">🙈 '+L('Non è un doppione','ليس مكرراً')+'</button></div>'}).join('');
  }else if(t==='inc'){
   data=r.badPhone.concat(r.noName,r.noAddr).filter(function(c,i,a){return a.indexOf(c)===i});n=data.length;
   h='<p>'+L('Senza indirizzo è normale per chi ritira.','عدم وجود عنوان طبيعي لزبائن الاستلام.')+'</p>'+data.map(function(c,i){
    var miss=[key(c.phone||c.phone_key).length<9?L('numero incompleto','رقم ناقص'):'',realName(c.name)?'':L('manca il nome','بدون اسم'),normAddr(c.address)?'':L('manca l’indirizzo','بدون عنوان')].filter(Boolean).join(' · ');
    return '<div class="cu-cmp"><small>'+miss+'</small>'+custLine(c)+'<div class="cu-row">'+(!realName(c.name)||!normAddr(c.address)?'<button data-k="fill" data-i="'+i+'">✏️ '+L('Completa','إكمال')+'</button>':'')+'<button data-k="find" data-i="'+i+'">🔎 '+L('Apri in rubrica','فتح في الدليل')+'</button></div></div>'}).join('');
  }else{
   data=r.conf.filter(function(c){return t==='all'||c.field===t});n=data.length;
   var last='';
   h=data.map(function(c,i){var head='';if(t==='all'&&c.phone_key!==last){last=c.phone_key;head='<h4>📞 '+esc(c.phone)+'</h4>'}return head+confCard(c,i,t!=='all')}).join('');
   if(t==='all'&&r.dups.length)h+='<button class="warn" data-k="tab" data-t="dup">'+L('Poi: doppioni da controllare ('+r.dups.length+')','ثم: السجلات المكررة ('+r.dups.length+')')+'</button>';
  }
  frame((n===null?'':'<p>'+n+'</p>')+(h||'<p>✅ '+L('Niente da sistemare.','لا يوجد ما يحتاج مراجعة.')+'</p>'));
 }
 async function mark(c,value,status,label){
  var row={phone_key:c.phone_key,status:status};row[c.field]=value;if(label)row.label=label;
  var r=await sb.from('customer_entries').insert(row);if(r.error)throw r.error;
 }
 async function approve(c,value){
  await save(c.phone,c.field==='name'?value:'',c.field==='address'?value:'','update');
  localSet(c.phone,c.field==='name'?value:'',c.field==='address'?value:'');
  /* un solo dato pulito: il vecchio e le altre varianti diventano «errore» */
  var others=c.open.map(function(v){return v.value}).concat(c.approved?[c.approved]:[]).filter(function(v){return normName(v)!==normName(value)});
  for(var i=0;i<others.length;i++)await mark(c,others[i],'ignored');
 }
 /* doppioni: resta un numero, gli altri finiscono nelle note e nella cronologia */
 async function mergeDup(group,keep){
  var gone=group.filter(function(c){return c!==keep}),nums=gone.map(function(c){return c.phone||c.phone_key});
  if(!confirm(L('Tenere '+keep.phone+' ed eliminare dalla rubrica: '+nums.join(', ')+'?\nIl numero eliminato non verrà riconosciuto alle chiamate. Gli ordini non cambiano. Si può ripristinare dalla Cronologia.',
     'إبقاء '+keep.phone+' وحذف من الدليل: '+nums.join(', ')+'؟\nالرقم المحذوف لن يتم التعرف عليه في المكالمات. الطلبات لا تتغير. يمكن استرجاعه من السجل.')))return false;
  var note=[keep.notes,'Altri numeri: '+nums.join(', ')].filter(Boolean).join(' · ');
  await save(keep.phone||keep.phone_key,'','','update',null,note);
  for(var i=0;i<gone.length;i++){
   var d=await ok(sb.from('customers').delete().eq('phone_key',gone[i].phone_key).select('phone_key'));
   if(!d.length)throw new Error(L('eliminazione non consentita','الحذف غير مسموح'));
   var k=key(gone[i].phone||gone[i].phone_key);
   for(var j=customerDirectory.length-1;j>=0;j--)if(key(customerDirectory[j].phone)===k)customerDirectory.splice(j,1);
  }
  var t=customerDirectory.find(function(z){return key(z.phone)===key(keep.phone||keep.phone_key)});if(t)t.note=note;
  saveCustomerDirectoryToStorage();return true;
 }
 async function onCheck(e){
  e.stopPropagation();
  var b=e.target.closest('[data-k]');if(!b)return;
  var k=b.getAttribute('data-k');
  if(k==='x')return closeCheck();
  if(k==='tab'){tab=b.getAttribute('data-t');return load()}
  if(busy)return;
  var c=data[+b.getAttribute('data-i')];if(!c)return;
  var v=c.open&&c.open[+b.getAttribute('data-j')];
  if(k==='find'){var q=c.phone||c.phone_key,s=document.getElementById('rbQ');closeCheck();if(s){s.value=q;s.dispatchEvent(new Event('input',{bubbles:true}))}return}
  busy=true;
  try{
   if(k==='use'){if(!confirm(L('Usare «'+v.value+'» come dato giusto?','اعتماد «'+v.value+'»؟')))return;await approve(c,v.value)}
   else if(k==='ignore'){if(!confirm(L('Segnare «'+v.value+'» come errore e non mostrarlo più?','اعتبار «'+v.value+'» خطأ وعدم إظهاره مرة أخرى؟')))return;await mark(c,v.value,'ignored')}
   else if(k==='special'){var lb=prompt(L('Etichetta del caso speciale:','وصف الحالة الخاصة:'),'Caso speciale');if(lb===null)return;await mark(c,v.value,'special',lb||'Caso speciale')}
   else if(k==='edit'){var nv=prompt(c.field==='name'?L('Nome corretto:','الاسم الصحيح:'):L('Indirizzo corretto:','العنوان الصحيح:'),c.approved||'');if(!nv||!nv.trim())return;await approve(c,nv.trim())}
   else if(k==='merge'){if(!confirm(L('Tenere «'+c.approved+'» e chiudere le altre varianti? (gli ordini non cambiano)','إبقاء «'+c.approved+'» وإغلاق الباقي؟ (الطلبات لا تتغير)')))return;for(var i=0;i<c.open.length;i++)await mark(c,c.open[i].value,'ignored')}
   else if(k==='keep'){if(!await mergeDup(c,c[+b.getAttribute('data-j')]))return}
   else if(k==='notdup'){if(!confirm(L('Segnare come NON doppione?','تأكيد أنها ليست مكررة؟')))return;for(var m=0;m<c.length;m++){var ins=await sb.from('customer_entries').insert({phone_key:c[m].phone_key,status:'ignored',label:'dup'});if(ins.error)throw ins.error}}
   else if(k==='fill'){
    var nm='',ad='';
    if(!realName(c.name)){nm=prompt(L('Nome per '+(c.phone||c.phone_key)+':','الاسم للرقم '+(c.phone||c.phone_key)+':'),'');if(nm===null)return}
    if(!normAddr(c.address)){ad=prompt(L('Indirizzo (lascia vuoto se ritira):','العنوان (اتركه فارغاً لو استلام):'),'');if(ad===null)return}
    nm=nm.trim();ad=ad.trim();if(!nm&&!ad)return;
    await save(c.phone||c.phone_key,nm,ad,'update');localSet(c.phone||c.phone_key,nm,ad);
   }
   else if(k==='spoff'){if(!confirm(L('Togliere questo caso speciale?','إزالة هذه الحالة؟')))return;await ok(sb.from('customer_entries').update({active:false}).eq('id',c.id))}
   else if(k==='spedit'){var n=prompt(L('Nome:','الاسم:'),c.name||'');if(n===null)return;var a=prompt(L('Indirizzo:','العنوان:'),c.address||'');if(a===null)return;await ok(sb.from('customer_entries').update({name:n.trim()||null,address:a.trim()||null}).eq('id',c.id))}
   else if(k==='restore'){var old=c.old_row||{};if(!confirm(L('Ripristinare «'+(old.name||'')+'»?','استرجاع «'+(old.name||'')+'»؟')))return;await save(old.phone||c.phone_key,old.name,old.address,'update',null,old.notes);localSet(old.phone||c.phone_key,old.name,old.address)}
   cur={k:'',rec:null,sp:[]};await load();
  }catch(err){alert(L('Non salvato: ','لم يتم الحفظ: ')+(err.message||err))}
  finally{busy=false}
 }
 /* pulsante, avviso e filtri nella finestra della rubrica */
 function decorate(){
  var o=document.getElementById('rbOv');if(!o||!ready)return;
  var x=o.querySelector('.rb-h .rb-x'),t=o.querySelector('.rb-t'),chipsBox=o.querySelector('.rb-chips');
  if(!x||!t||!chipsBox)return;
  var b=o.querySelector('#cuBtn');
  if(!b){
   b=document.createElement('button');b.type='button';b.id='cuBtn';b.setAttribute('data-noar','1');
   b.addEventListener('click',function(e){e.stopPropagation();openCheck('home')});x.parentNode.insertBefore(b,x);
  }
  var n=sum&&alertsOn()?sum.alerts:0,bh='⚙️ '+L('Strumenti','الإعدادات')+(n?'<i>'+n+'</i>':'');
  if(b.innerHTML!==bh)b.innerHTML=bh;
  var s=o.querySelector('#cuStrip');
  if(!n){if(s)s.remove()}else{
   if(!s){s=document.createElement('button');s.type='button';s.id='cuStrip';s.setAttribute('data-noar','1');s.addEventListener('click',function(e){e.stopPropagation();openCheck('all')});t.appendChild(s)}
   var sh='⚠️ '+L(n+' casi da controllare ›',n+' حالة تحتاج مراجعة ›');if(s.textContent!==sh)s.textContent=sh;
  }
  if(!chipsBox.querySelector('[data-cuopen]'))[['name','⚠️ '+L('Nomi','أسماء')],['address','📍 '+L('Indirizzi','عناوين')],['sp','⭐ '+L('Speciali','خاصة')]].forEach(function(f){
   var c=document.createElement('button');c.type='button';c.textContent=f[1];c.setAttribute('data-cuopen',f[0]);c.setAttribute('data-noar','1');
   c.addEventListener('click',function(e){e.stopPropagation();openCheck(f[0])});chipsBox.appendChild(c);
  });
 }
 var wasOpen=false;
 function chips(){
  var open=!!document.getElementById('rbOv');
  if(open){if((!wasOpen||Date.now()-sumAt>120000)&&navigator.onLine&&!view)refreshSum(!wasOpen).catch(function(){});decorate()}
  wasOpen=open;
 }
 document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#rbOv'))setTimeout(decorate,0)},true);

 window.bpCust={get ready(){return ready},review:async function(){if(!allowed()||!await probe())return 0;var s=await refreshSum(false);return s?s.alerts:0},probe:probe,formSave:formSave,importMany:importMany,softSave:softSave,openCheck:openCheck,key:key,sameAddr:sameAddr,sameName:sameName};
 bpOnShowApp(function(){probe()},1500);
 var n=0;
 setInterval(function(){
  if(document.hidden||!allowed())return;
  try{if(!ready){if(++n%75===0)probe();return}watch();chips()}catch(e){console.warn('[cu]',e)}
 },800);
})()}catch(e){console.error('[cu]',e)}
