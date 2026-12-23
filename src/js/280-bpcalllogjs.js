
try{(function(){
 if(window.__bpCallLog) return; window.__bpCallLog=1;
 var TAB='callsTab', TABLE='incoming_calls', SEEN='bp_calls_seen', DATA=[], filt='all', days=1, loading=false, started=false;
 function $(i){return document.getElementById(i)}
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function allowed(){try{return BP_ROLE==='manager'||BP_ROLE==='cashier'}catch(e){return false}}
 function cl(){try{return sb}catch(e){return null}}
 function key(p){try{return normalizePhoneKey(p)}catch(e){return String(p||'').replace(/\D+/g,'')}}
 function nameOf(ph){var k=key(ph),f='';if(k.length<6)return '';try{customerDirectory.forEach(function(c){if(!f&&key(c.phone)===k)f=c.name||''})}catch(e){}return f}
 function fmt(iso){var d=new Date(iso);if(isNaN(d))return '';var n=new Date(),hm=d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});if(d.toDateString()===n.toDateString())return 'oggi '+hm;if(d.toDateString()===new Date(n.getTime()-864e5).toDateString())return 'ieri '+hm;return d.toLocaleDateString('it-IT',{day:'2-digit',month:'2-digit'})+' '+hm}
 function dur(s){s=+s||0;if(!s)return '';return s<60?s+'s':Math.floor(s/60)+'m '+('0'+(s%60)).slice(-2)+'s'}
 function stOf(r){var s=r.status||'ringing';if(s==='outgoing')return['🔵','Fatta da noi'];if(s==='answered')return['🟢','Ricevuta · risposta'];if(s==='missed')return['🔴','Persa'];if(s==='rejected')return['⚪','Rifiutata'];return Date.now()-new Date(r.called_at).getTime()<60000?['📞','In arrivo…']:['📞','Esito non registrato']}
 function isRing(r){return !r.status||r.status==='ringing'}
 /* una chiamata = una riga: la riga "in arrivo" sparisce se c'è l'esito (risposta/persa) dello stesso numero */
 /* MacroDroid a fine chiamata invia una seconda riga con duration_sec: la durata passa alla riga della risposta */
 function withDur(rows){
  var ends=rows.filter(function(r){return r.status==='answered'&&r.duration_sec!=null});
  if(!ends.length)return rows;
  var drop={},dur={};
  ends.forEach(function(e){
   var te=new Date(e.called_at).getTime(),k=key(e.phone),best=null,bt=0;
   rows.forEach(function(r){
    if(r.status!=='answered'||r.duration_sec!=null||dur[r.id]!==undefined||key(r.phone)!==k)return;
    var t=new Date(r.called_at).getTime();
    if(t<=te+5000&&t>=te-(e.duration_sec+120)*1000&&t>=bt){best=r;bt=t}
   });
   if(best){dur[best.id]=e.duration_sec;drop[e.id]=1}
  });
  return rows.filter(function(r){return !drop[r.id]}).map(function(r){if(dur[r.id]===undefined)return r;var c={};for(var x in r)c[x]=r[x];c.duration_sec=dur[r.id];return c});
 }
 function merged(rows){
  rows=withDur(rows);
  var res=rows.filter(function(r){return !isRing(r)});
  return rows.filter(function(r){
   if(!isRing(r))return true;
   var t=new Date(r.called_at).getTime(),k=key(r.phone);
   return !res.some(function(x){var d=new Date(x.called_at).getTime()-t;return key(x.phone)===k&&d>=-5000&&d<=1200000});
  });
 }
 function ensure(){
  var t=$(TAB);if(t)return t;var app=$('app');if(!app)return null;
  t=document.createElement('div');t.id=TAB;t.className='hidden';
  t.innerHTML='<div class="cl-h"><h2>📞 Registro chiamate</h2><span class="cl-tools"><button type="button" id="clSet" title="Impostazioni">⚙️</button><button type="button" id="clRefresh" title="Aggiorna">↻</button></span></div>'
   +'<div id="clSum" data-noar="1"></div>'
   +'<div class="cl-seg" id="clF"><button type="button" data-f="all" class="on">Tutte</button><button type="button" data-f="noord" class="noord" data-noar="1">⏳ Senza ordine</button><button type="button" data-f="in" class="in">🟢 Risposte</button><button type="button" data-f="missed" class="miss">🔴 Perse</button><button type="button" data-f="out" class="out">📤 Fatte</button></div>'
   +'<div class="cl-seg" id="clD"><button type="button" data-d="1" class="on">Oggi</button><button type="button" data-d="7">7 giorni</button><button type="button" data-d="30">30 giorni</button></div>'
   +'<div id="clList"></div>';
  app.appendChild(t);
  $('clRefresh').onclick=function(){ctxAt=0;load()};
  $('clSet').onclick=openSet;
  t.addEventListener('click',function(e){
   var f=e.target.closest('#clF button'),d=e.target.closest('#clD button'),o=e.target.closest('#clList [data-a]');
   var sm=e.target.closest('#clSum button');
   if(sm){filt=sm.getAttribute('data-sum');[].forEach.call($('clF').children,function(x){x.classList.toggle('on',x.getAttribute('data-f')===filt)});
    if(days!==1){days=1;[].forEach.call($('clD').children,function(x){x.classList.toggle('on',x.getAttribute('data-d')==='1')});load()}else render();return}
   if(f){filt=f.getAttribute('data-f');[].forEach.call($('clF').children,function(x){x.classList.toggle('on',x===f)});render()}
   else if(d){days=parseInt(d.getAttribute('data-d'),10)||1;[].forEach.call($('clD').children,function(x){x.classList.toggle('on',x===d)});load()}
   else if(o){try{act(o)}catch(er){console.error(er)}}
  });
  return t;
 }
 function outRows(){
  var o=[];try{o=(window.__bpAuto&&window.__bpAuto.kv&&window.__bpAuto.kv().out)||[]}catch(e){}
  if(!Array.isArray(o))return [];
  var since=days<=1?(function(){var d=new Date();d.setHours(0,0,0,0);return d.getTime()})():Date.now()-days*864e5;
  return o.filter(function(x){return x&&x.p&&x.t>=since}).map(function(x){return{id:'o'+x.t,phone:x.p,called_at:new Date(x.t).toISOString(),status:'outgoing'}});
 }
 /* b38.20: ogni chiamata è collegata a cliente, ordine e reclami; «senza ordine» da seguire */
 var ORD=[],CMP=[],OPEN={},lastHtml='',ctxAt=0,ctxDays=0;
 /* b38.21: impostazioni del registro (condivise tra i dispositivi, campo clset) */
 var DEF={minSec:20,wait:3,hl:true},SETKEY='bp_cl_set';
 function num(v,lo,hi,d){v=parseInt(v,10);return isNaN(v)?d:Math.max(lo,Math.min(hi,v))}
 function cfg(){
  var a=null,b=null;try{a=JSON.parse(localStorage.getItem(SETKEY)||'null')}catch(e){}
  b=kv().clset||null;var x=(a&&(!b||(a.t||0)>(b.t||0)))?a:(b||a||{});
  return {minSec:num(x.minSec,0,600,DEF.minSec),wait:num(x.wait,1,180,DEF.wait),hl:x.hl===undefined?DEF.hl:!!x.hl};
 }
 function saveCfg(c){
  c={minSec:c.minSec,wait:c.wait,hl:c.hl,t:Date.now()};
  try{localStorage.setItem(SETKEY,JSON.stringify(c))}catch(e){}
  try{var a=window.__bpAuto;if(a&&a.kvSet)a.kvSet('clset',function(){return c})}catch(e){console.warn('[calllog]',e)}
 }
 function closeSet(){var m=$('bpClSet');if(m)m.remove()}
 function openSet(){
  closeSet();var m=document.createElement('div');m.id='bpClSet';m.setAttribute('data-noar','1');m.className='no-print';
  function row(id,label,unit){return '<div class="cs-r"><span>'+label+'<small>'+unit+'</small></span><div class="cs-st"><button type="button" data-s="'+id+'" data-d="-1">−</button><input type="number" inputmode="numeric" id="cs_'+id+'"><button type="button" data-s="'+id+'" data-d="1">+</button></div></div>'}
  m.innerHTML='<div class="cs-box"><div class="cs-h">⚙️ '+L('Impostazioni chiamate','إعدادات المكالمات')+'</div><div class="cs-b">'
   +row('minSec',L('Durata minima','أقل مدة للمكالمة'),L('secondi','ثانية'))
   +row('wait',L('Avviso senza ordine dopo','تنبيه «بدون طلب» بعد'),L('minuti','دقيقة'))
   +'<label class="cs-r cs-ck"><span>'+L('Evidenzia le chiamate in ritardo','إبراز المكالمات المتأخرة')+'</span><input type="checkbox" id="cs_hl"></label>'
   +'<div class="cs-note" id="cs_msg">'+L('Si salva da solo.','يُحفظ تلقائيًا.')+'</div></div>'
   +'<div class="cs-f"><button type="button" id="cs_def">↩ '+L('Predefiniti','الوضع الافتراضي')+'</button><button type="button" id="cs_x" class="go">'+L('Chiudi','إغلاق')+'</button></div></div>';
  document.body.appendChild(m);
  function fill(c){$('cs_minSec').value=c.minSec;$('cs_wait').value=c.wait;$('cs_hl').checked=c.hl}
  function read(){var c=cfg();return {minSec:num($('cs_minSec').value,0,600,c.minSec),wait:num($('cs_wait').value,1,180,c.wait),hl:$('cs_hl').checked}}
  function apply(c){fill(c);saveCfg(c);$('cs_msg').textContent='✓ '+L('Salvato','تم الحفظ');render();badge()}
  fill(cfg());
  m.addEventListener('change',function(){apply(read())});
  m.addEventListener('click',function(e){
   if(e.target===m||e.target.id==='cs_x')return closeSet();
   if(e.target.id==='cs_def')return apply({minSec:DEF.minSec,wait:DEF.wait,hl:DEF.hl});
   var b=e.target.closest('button[data-s]');
   if(b){var c=read(),f=b.getAttribute('data-s');c[f]+=+b.getAttribute('data-d')*(f==='minSec'?5:1);c.minSec=num(c.minSec,0,600,20);c.wait=num(c.wait,1,180,3);apply(c)}
  });
 }
 function ago(t){
  var m=Math.max(0,Math.floor((Date.now()-t)/60000));
  if(m<60)return L(m+' min','منذ '+m+' د');
  var h=Math.floor(m/60);if(h<48)return L(h+' h','منذ '+h+' س');
  return L(Math.floor(h/24)+' gg','منذ '+Math.floor(h/24)+' ي');
 }
 function isLate(t,c){return c.hl&&Date.now()-t>=c.wait*60000}
 /* i minuti si aggiornano sul posto; la lista si ridisegna solo quando una chiamata diventa «in ritardo» */
 function tick(){
  var lb=$('clList');if(!lb)return;var c=cfg(),again=false;
  [].forEach.call(lb.querySelectorAll('.cl-ago'),function(e){
   var t=+e.getAttribute('data-t'),x=ago(t);if(e.textContent!==x)e.textContent=x;
   var l=e.getAttribute('data-l');if(l!==null&&(l==='1')!==isLate(t,c))again=true;
  });
  if(again)render();
 }
 setInterval(function(){try{if(tabOpen()&&!document.hidden)tick()}catch(e){}},10000);
 function today0(){var d=new Date();d.setHours(0,0,0,0);return d.getTime()}
 function summary(all,ST,c){
  var box=$('clSum');if(!box)return;var t0=today0(),tot=0,miss={},no={},late={},seen={};
  all.forEach(function(r){
   var t=new Date(r.called_at).getTime();if(t<t0)return;tot++;
   var k=key(r.phone),st=ST[r.id].st;
   if(st==='callback')miss[k]=1;
   if(st==='todo'&&!seen[k]){seen[k]=1;no[k]=1;if(isLate(t,c))late[k]=1}
  });
  var nm=Object.keys(miss).length,nn=Object.keys(no).length,nl=Object.keys(late).length;
  function tile(f,n,lbl,cls){return '<button type="button" data-sum="'+f+'" class="'+cls+'"><strong>'+n+'</strong><span>'+lbl+'</span></button>'}
  var h=tile('all',tot,L('Oggi','مكالمات اليوم'),'')
   +tile('missed',nm,L('Perse da fare','فائتة للمتابعة'),nm?'bad':'')
   +tile('noord',nn,nl?L('Senza ord.','بدون طلب')+' ⚠️'+nl:L('Senza ordine','بدون طلب'),nl?'late':nn?'warn':'');
  if(box.getAttribute('data-h')!==h){box.setAttribute('data-h',h);box.innerHTML=h}
 }
 var STS={'Nuovo':['Nuovo','جديد'],'In preparazione':['In preparazione','قيد التحضير'],'Pronto':['Pronto','جاهز'],'In consegna':['In consegna','في الطريق'],'Completato':['Completato','مكتمل'],'Annullato':['Annullato','ملغي']};
 function L(it,ar){return window.bpL?window.bpL(it,ar):it}
 async function loadCtx(c,since){
  /* periodi lunghi: ordini e reclami al massimo ogni 2 minuti (gli ordini di oggi arrivano già dal programma) */
  if(days>1&&days===ctxDays&&Date.now()-ctxAt<120000)return;ctxDays=days;ctxAt=Date.now();
  var from=new Date(since.getTime()-3*36e5).toISOString(),all=[];
  try{
   for(var i=0;i<4;i++){
    var q=await c.from('orders').select('id,phone,customer_name,created_at,status,total').gte('created_at',from).order('created_at',{ascending:false}).range(i*1000,i*1000+999);
    if(q.error)throw q.error;all=all.concat(q.data||[]);if(!q.data||q.data.length<1000)break;
   }
   ORD=all;
  }catch(e){ctxAt=0;console.warn('[calllog] ordini',e.message||e)}
  try{
   var m=await c.from('customer_complaints').select('phone,order_id,reason_id,status,comp_type,comp_order_id,created_at').neq('status','rejected_abuse').order('created_at',{ascending:false}).limit(1000);
   if(!m.error)CMP=m.data||[];
  }catch(e){console.warn('[calllog] reclami',e.message||e)}
 }
 function kv(){try{return (window.__bpAuto&&window.__bpAuto.kv&&window.__bpAuto.kv())||{}}catch(e){return {}}}
 function byKey(list,get){var m={};list.forEach(function(x){var k=key(get(x));if(k.length>=6)(m[k]=m[k]||[]).push(x)});return m}
 function orderMap(){
  var seen={},all=[];
  try{(orders||[]).forEach(function(o){seen[o.id]=1;all.push(o)})}catch(e){}
  ORD.forEach(function(o){if(!seen[o.id])all.push(o)});
  return byKey(all,function(o){return o.phone});
 }
 /* ordine nato da questa chiamata (entro 12 ore, stesso giorno o 3 ore) oppure ordine già in corso di cui si sta parlando */
 function linkOrder(list,t){
  var after=null,before=null;
  (list||[]).forEach(function(o){
   var c=new Date(o.created_at).getTime(),d=c-t;if(isNaN(d))return;
   if(d>=-120000){if(d<=3*36e5||(d<=12*36e5&&new Date(c).toDateString()===new Date(t).toDateString())){if(!after||d<after.d)after={o:o,d:d}}}
   else if(d>=-3*36e5){if(!before||d>before.d)before={o:o,d:d}}
  });
  return after?{o:after.o,prior:false}:before?{o:before.o,prior:true}:null;
 }
 function stateOf(r,ctx){
  var k=key(r.phone),t=new Date(r.called_at).getTime(),lk=linkOrder(ctx.ord[k],t),K=ctx.kv;
  if(r.status==='missed'){
   var done=(lk&&!lk.prior)||(K.cb&&K.cb[k]>t)||(K.inq&&K.inq[k]>=t)
    ||(Array.isArray(K.out)&&K.out.some(function(x){return x&&x.k===k&&x.t>t}))
    ||ctx.answered.some(function(x){return key(x.phone)===k&&new Date(x.called_at).getTime()>t});
   return {st:done?'done':'callback',lk:lk};
  }
  if(lk)return {st:'order',lk:lk};
  if(r.status!=='answered'||k.length<6)return {st:'none',lk:null};
  if(K.inq&&K.inq[k]>=t)return {st:'info',lk:null};
  if(r.duration_sec!=null&&r.duration_sec<cfg().minSec)return {st:'none',lk:null};
  return {st:'todo',lk:null};
 }
 function mmss(s){s=+s||0;if(!s)return '';return ('0'+Math.floor(s/60)).slice(-2)+':'+('0'+(s%60)).slice(-2)}
 function reasonName(id){try{var r=JSON.parse(localStorage.getItem('bp_cc_reasons')||'[]').filter(function(x){return x.id===id})[0];return r?(r.emoji?r.emoji+' ':'')+L(r.label_it,r.label_ar):''}catch(e){return ''}}
 function money(n){return Number(n||0).toFixed(2).replace('.',',')+' €'}
 function sts(v){var x=STS[v];return x?L(x[0],x[1]):(v||'')}
 function profileOf(k){var f=null;try{customerDirectory.forEach(function(c){if(!f&&key(c.phone)===k)f=c})}catch(e){}return f}
 function btn(a,cls,txt,title){return '<button type="button" data-a="'+a+'" class="'+cls+'" title="'+esc(title||'')+'">'+txt+'</button>'}
 function card(r,x,ctx,late){
  var k=key(r.phone),p=profileOf(k),nm=(p&&p.name)||(x.lk&&x.lk.o.customer_name)||nameOf(r.phone),id=String(r.id);
  var cm=ctx.cmp[k]||[],pend=cm.some(function(c){return c.status==='compensated_pending'&&!c.comp_order_id}),opn=cm.some(function(c){return c.status==='open'});
  var d=new Date(r.called_at),f=fmt(r.called_at),day=f.replace(/\s*\d{2}:\d{2}$/,''),tm=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);
  var T={answered:['in','↙',L('Risposta','واردة')],missed:['miss','✕',L('Persa','فائتة')],outgoing:['out','↗',L('Fatta','صادرة')],rejected:['ring','⊘',L('Rifiutata','مرفوضة')]}[r.status]||['ring','…',L('Senza esito','بدون نتيجة')];
  var badges='';
  if(p&&p.ordersCount>=3)badges+='<span class="cl-bd rep">★ '+p.ordersCount+'</span>';
  if(pend)badges+=btn('more','cl-bd gift','🎁 '+L('Compenso','تعويض'));
  else if(cm.length)badges+=btn('more','cl-bd '+(opn?'cmpo':'cmp'),'⚠️ '+(opn?L('Reclamo','شكوى'):L('Reclami','شكاوى'))+(cm.length>1?' '+cm.length:''));
  var chip='';
  if(x.lk)chip=btn('more','cl-chip ord'+(x.lk.prior?' prior':''),(x.lk.prior?'↩ ':'🧾 ')+'#'+x.lk.o.id+' · '+esc(sts(x.lk.o.status)));
  var t0c=d.getTime(),ag=function(l){return ' · <bdi class="cl-ago" data-t="'+t0c+'"'+(l===undefined?'':' data-l="'+(l?1:0)+'"')+'></bdi>'};
  if(x.st==='todo')chip='<span class="cl-chip todo'+(late?' late':'')+'"><span>'+(late?'⚠️ ':'⏳ ')+L('Senza ordine','بدون طلب')+ag(ctx.head[r.id]?late:undefined)+'</span></span>';
  else if(x.st==='info')chip='<span class="cl-chip ok">✓ '+L('Info','استفسار')+'</span>';
  else if(x.st==='callback')chip='<span class="cl-chip call"><span>'+L('Da richiamare','اتصل به')+ag()+'</span></span>';
  else if(x.st==='done'&&!x.lk)chip='<span class="cl-chip ok">✓ '+L('Gestita','تمت')+'</span>';
  var more='';
  if(OPEN[id]){
   if(x.lk){var o=x.lk.o;more+='<div>🧾 '+bpOrd(o.id)+' · '+esc(sts(o.status))+' · '+money(o.total)+'</div><div class="cl-xb">'+btn('det','', '👁 '+L('Apri ordine','افتح الطلب'))+'<button type="button" class="bpwc-pb" data-pb="'+esc(r.phone)+'|'+o.id+'">⚠️ '+L('Problema','مشكلة')+'</button></div>'}
   cm.slice(0,3).forEach(function(c){var dd=new Date(c.created_at);more+='<div>⚠️ '+dd.toLocaleDateString('it-IT',{day:'2-digit',month:'2-digit'})+' · '+esc(reasonName(c.reason_id))+(c.order_id?' · '+bpOrd(c.order_id):'')+(c.status==='resolved'?' ✓':'')+'</div>'});
   more+='<div class="cl-xb">'+btn('cmp','', '⚠️ '+L('Registra reclamo','سجّل شكوى'))+'</div>';
  }
  var acts=btn('new','cl-new'+(x.st==='todo'||x.st==='callback'?' go':''),x.st==='todo'||x.st==='callback'?'＋ '+L('Ordine','طلب'):'🧾 '+L('Nuovo ordine','طلب جديد'));
  if(x.st==='todo')acts+=btn('inq','cl-ok','✓ '+L('Info','استفسار'),L('Chiudi come richiesta di informazioni','إغلاق كاستفسار'));
  if(x.st==='callback')acts+=btn('cb','cl-ok','✓ '+L('Fatto','تم'));
  acts+='<a href="tel:'+esc(r.phone)+'" class="cl-ib" title="Chiama">📞</a><button type="button" class="bpwc-btn cl-ib" data-wa="'+esc(r.phone)+'" title="WhatsApp">💬</button>'
   +btn('more','cl-ib'+(OPEN[id]?' on':''),OPEN[id]?'▴':'⋯',L('Dettagli e reclamo','التفاصيل والشكوى'));
  return '<div class="cl-row cl2 t-'+T[0]+(r.status==='missed'?' miss':'')+(r.status==='outgoing'?' out':'')+(x.st==='callback'?' bpwc-todo':'')+(late?' cl-late':'')+'" data-id="'+esc(id)+'" data-ph="'+esc(r.phone)+'" data-day="'+esc(day)+'" data-tm="'+tm+'"'+(x.lk?' data-oid="'+x.lk.o.id+'"':'')+'>'
   +'<div class="cl-dot" aria-hidden="true">'+T[1]+'</div><div class="cl-main">'
   +'<div class="cl-l1" data-noar="1"><b>'+esc(nm||r.phone)+'</b>'+badges+'</div>'
   +'<div class="cl-sub" data-noar="1"><span class="cl-when">'+T[2]+' · <bdi>'+esc(f)+'</bdi>'+(mmss(r.duration_sec)?' · <bdi>'+mmss(r.duration_sec)+'</bdi>':'')+'</span>'+chip+'</div>'
   +(more?'<div class="cl-x" data-noar="1">'+more+'</div>':'')
   +'</div><div class="cl-act" data-noar="1">'+acts+'</div></div>';
 }
 function newOrder(ph){
  var k=key(ph),m=[];try{customerDirectory.forEach(function(c){if(key(c.phone)===k)m.push(c)})}catch(e){}
  var f=$('phone'),busy=false;try{busy=!!(cart&&cart.size)}catch(e){}
  if(f&&f.value.trim()&&key(f.value)!==k)busy=true;
  if((busy||m.length>1)&&window.bpCallerOpen)return window.bpCallerOpen(ph);
  var c=m[0]||{};switchTab('new');
  applyCustomerSuggestion({name:c.name||'',phone:c.phone||ph,address:c.address||''});
 }
 function mark(field,ph,b){
  lateAt=0;
  var a=window.__bpAuto,k=key(ph);if(!a||!a.kvSet||k.length<6)return;
  if(b)b.disabled=true;
  a.kvSet(field,function(o){o=o||{};var cut=Date.now()-31*864e5;Object.keys(o).forEach(function(x){if(o[x]<cut)delete o[x]});o[k]=Date.now();return o}).then(function(ok){
   if(!ok){if(b)b.disabled=false;alert(L('Non salvato: controlla la connessione.','لم يُحفظ: تأكد من الإنترنت.'));return}
   render();
  });
 }
 function act(el){
  var row=el.closest('.cl-row');if(!row)return;
  var a=el.getAttribute('data-a'),ph=row.getAttribute('data-ph'),id=row.getAttribute('data-id'),oid=+row.getAttribute('data-oid')||0;
  var o=null;if(oid){try{o=(orders||[]).filter(function(x){return x.id===oid})[0]||null}catch(e){}if(!o)o=ORD.filter(function(x){return x.id===oid})[0]||null}
  if(a==='new')return newOrder(ph);
  if(a==='inq')return mark('inq',ph,el);
  if(a==='cb')return mark('cb',ph,el);
  if(a==='more'){OPEN[id]=!OPEN[id];return render()}
  if(a==='cmp'){if(window.bpCc)window.bpCc.open({phone:ph,order:o});return}
  if(a==='det'&&oid){
   var c=cl();if(!c)return;
   c.from('orders').select('*').eq('id',oid).maybeSingle().then(function(q){if(q&&q.data)showDetails(q.data);else if(o)showDetails(o)});
  }
 }
 function render(){
  var t=ensure();if(!t)return;
  var out=outRows(),inc=merged(DATA);
  var all=inc.concat(out).sort(function(a,b){return new Date(b.called_at)-new Date(a.called_at)});
  var missed=all.filter(function(r){return r.status==='missed'}),recv=all.filter(function(r){return r.status==='answered'});
  var ctx={ord:orderMap(),cmp:byKey(CMP,function(c){return c.phone}),kv:kv(),answered:recv,head:{}},ST={},seenK={},noord=[],LATE={},C=cfg();
  all.forEach(function(r){ST[r.id]=stateOf(r,ctx)});
  /* «senza ordine»: una riga per numero, la più recente */
  recv.forEach(function(r){var k=key(r.phone);if(ST[r.id].st==='todo'&&!seenK[k]){seenK[k]=1;noord.push(r);ctx.head[r.id]=1;if(isLate(new Date(r.called_at).getTime(),C))LATE[r.id]=1}});
  summary(all,ST,C);
  var LB={all:'Tutte ('+all.length+')',noord:'⏳ '+L('Senza ordine','بدون طلب')+' ('+noord.length+')','in':L('🟢 Risp.','🟢 واردة')+' ('+recv.length+')',missed:'🔴 Perse ('+missed.length+')',out:'📤 Fatte ('+out.length+')'};
  var fb=$('clF');if(fb)[].forEach.call(fb.children,function(b){var k=b.getAttribute('data-f');if(LB[k]&&b.textContent!==LB[k])b.textContent=LB[k]});
  var list=filt==='noord'?noord:filt==='missed'?missed:filt==='in'?recv:filt==='out'?out:all,lb=$('clList');
  var EM={noord:L('Nessuna chiamata da seguire 👍','لا توجد مكالمات تحتاج متابعة 👍'),missed:'Nessuna chiamata persa 👍','in':'Nessuna chiamata ricevuta con risposta.',out:'Nessuna chiamata fatta dal programma nel periodo. Ogni volta che tocchi 📞 la chiamata viene registrata qui.'};
  /* le chiamate in ritardo salgono in cima */
  list=list.filter(function(r){return LATE[r.id]}).concat(list.filter(function(r){return !LATE[r.id]}));
  var html=list.length?list.map(function(r){return card(r,ST[r.id],ctx,!!LATE[r.id])}).join(''):'<div class="cl-empty">'+(EM[filt]||'Nessuna chiamata nel periodo.')+'</div>';
  /* ridisegna solo se cambia qualcosa: la lista non salta sotto il dito */
  var sig=filt+'|'+html;if(sig===lastHtml&&lb.firstElementChild){tick();return}lastHtml=sig;
  lb.innerHTML=html;tick();
  try{if(window.__bpClDecorate)window.__bpClDecorate()}catch(e){console.warn('[calllog]',e)}
 }
 async function load(){
  var c=cl();if(!c||!allowed()||loading)return;loading=true;
  try{
   var since=days<=1?(function(){var d=new Date();d.setHours(0,0,0,0);return d})():new Date(Date.now()-days*864e5);
   var r=await c.from(TABLE).select('*').gte('called_at',since.toISOString()).order('called_at',{ascending:false}).limit(500);
   if(r.error)throw r.error;DATA=r.data||[];await loadCtx(c,since);render();
  }catch(e){lastHtml='';var t=ensure(),lb=t&&$('clList');if(lb)lb.innerHTML='<div class="cl-empty">⚠️ Impossibile leggere le chiamate.<br><small>Hai eseguito lo script SQL registro_chiamate.sql?</small></div>'}
  finally{loading=false}
 }
 window.__bpClRender=function(){try{render()}catch(e){}};
 /* b38.191: la lista «da chiudere» (346) usa la stessa logica del registro */
 window.__bpClCore={merged:merged,stateOf:stateOf,key:key,kv:kv,byKey:byKey,cfg:cfg,newOrder:newOrder,nameOf:nameOf,inq:function(ph){var a=window.__bpAuto,k=key(ph);if(!a||!a.kvSet||k.length<6)return Promise.resolve(false);lateAt=0;return a.kvSet('inq',function(o){o=o||{};var cut=Date.now()-31*864e5;Object.keys(o).forEach(function(x){if(o[x]<cut)delete o[x]});o[k]=Date.now();return o})},refresh:function(){lateAt=0;try{badge();if(tabOpen())load()}catch(e){}}};
 function tabOpen(){var t=$(TAB);return !!t&&!t.classList.contains('hidden')}
 function markSeen(){try{localStorage.setItem(SEEN,new Date().toISOString())}catch(e){}setBadge(0)}
 function setBadge(n){var b=$('callsMissBadge');if(!b)return;b.textContent=n;b.style.display=n>0?'':'none'}
 var lateAt=0,lateN=0;
 async function lateCount(c){
  var C=cfg();if(!C.hl)return 0;
  if(Date.now()-lateAt<55000)return lateN;lateAt=Date.now();
  var t0=today0();
  var a=await c.from(TABLE).select('*').gte('called_at',new Date(t0).toISOString()).order('called_at',{ascending:false}).limit(500);
  var o=await c.from('orders').select('id,phone,created_at,status').gte('created_at',new Date(t0-3*36e5).toISOString()).limit(1000);
  if(a.error||o.error)return lateN;
  var seenId={},ords=(o.data||[]).slice();ords.forEach(function(x){seenId[x.id]=1});
  try{(orders||[]).forEach(function(x){if(!seenId[x.id])ords.push(x)})}catch(e){}
  var rows=merged(a.data||[]).sort(function(x,y){return new Date(y.called_at)-new Date(x.called_at)});
  var ctx={ord:byKey(ords,function(x){return x.phone}),kv:kv(),answered:rows.filter(function(r){return r.status==='answered'})},seen={},n=0;
  ctx.answered.forEach(function(r){var k=key(r.phone);if(!seen[k]&&stateOf(r,ctx).st==='todo'){seen[k]=1;if(isLate(new Date(r.called_at).getTime(),C))n++}});
  return lateN=n;
 }
 async function badge(){
  var c=cl();if(!c||!allowed())return;if(tabOpen()){markSeen();return}
  var seen='';try{seen=localStorage.getItem(SEEN)||''}catch(e){}
  if(!seen){seen=new Date().toISOString();try{localStorage.setItem(SEEN,seen)}catch(e){}}
  try{var r=await c.from(TABLE).select('id').eq('status','missed').gt('called_at',seen);var n=r&&r.data?r.data.length:0;n+=await lateCount(c);if(!tabOpen())setBadge(n)}catch(e){}
 }
 function start(){
  if(started||!allowed()||!cl())return;started=true;
  try{cl().channel('bp-calls-log').on('postgres_changes',{event:'INSERT',schema:'public',table:TABLE},function(){badge();if(tabOpen())load()}).subscribe()}catch(e){console.error(e)}
  setInterval(function(){badge();if(tabOpen()&&!document.hidden)load()},30000);badge();
 }
 try{['manager','cashier'].forEach(function(r){if(BP_TABS[r]&&BP_TABS[r].indexOf('calls')<0)BP_TABS[r].push('calls')})}catch(e){console.warn('[calllog]',e)}
 if(typeof bpAddTabLayer==='function'){
  bpAddTabLayer(120,function(name,next){var r=next(name),t=ensure();if(t)t.classList.toggle('hidden',name!=='calls');if(name==='calls'&&allowed()){markSeen();load()}return r});
 } else console.error('[bp] bpAddTabLayer mancante: tab chiamate non attivo');
 bpOnShowApp(start, 1500);
 var tries=0,iv=setInterval(function(){start();if(started||++tries>40)clearInterval(iv)},3000);
})()}catch(e){console.error('[call-log]',e)}
