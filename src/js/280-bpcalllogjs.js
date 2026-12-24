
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
  t.setAttribute('data-noar','1');
  t.innerHTML='<div class="cl-h"><div class="cl-d" id="clD"><button type="button" data-d="1" class="on"></button><button type="button" data-d="7"></button><button type="button" data-d="30"></button></div><button type="button" id="clSet" class="ib">⚙️</button><button type="button" id="clRefresh" class="ib">↻</button></div>'
   +'<div id="clSum"></div><div class="cl-seg" id="clF">'+['all','noord','missed','in','out'].map(function(k){return '<button type="button" data-f="'+k+'"'+(k==='all'?' class="on"':'')+'></button>'}).join('')+'</div>'
   +'<div id="clList"></div>';
  app.appendChild(t);
  $('clRefresh').onclick=function(){ctxAt=0;load()};
  $('clSet').onclick=openSet;
  t.addEventListener('click',function(e){
   var f=e.target.closest('#clF button'),d=e.target.closest('#clD button'),o=e.target.closest('#clList [data-a]'),rw=e.target.closest('#clList .cl-row');
   if(e.target.closest('#clSum [data-sum]')){filt=filt==='do'?'all':'do';render();return}
   if(f){filt=f.getAttribute('data-f');render()}
   else if(d){days=parseInt(d.getAttribute('data-d'),10)||1;[].forEach.call($('clD').children,function(x){x.classList.toggle('on',x===d)});load()}
   else if(o){try{act(o)}catch(er){console.error(er)}}
   else if(rw&&!e.target.closest('a,button.bpwc-x,.bpwc-pr'))sheet(rw.getAttribute('data-id'));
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
 var ORD=[],CMP=[],lastHtml='',ctxAt=0,ctxDays=0;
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
 /* فوق: إيه المستني منك، وتحتها 3 أرقام للفترة كلها */
 function summary(all,ST,LATE,noord){
  var box=$('clSum');if(!box)return;var miss={},rec=0,ord=0,sec=0,ns=0;
  all.forEach(function(r){var x=ST[r.id];if(x.st==='callback')miss[key(r.phone)]=1;if(r.status==='answered'){rec++;if(x.lk&&!x.lk.prior)ord++;if(+r.duration_sec>0){sec+=+r.duration_sec;ns++}}});
  var nm=Object.keys(miss).length,nn=noord.length,n=nm+nn,nl=Object.keys(LATE).length,inc=all.filter(function(r){return r.status!=='outgoing'}).length;
  var h='<button type="button" data-sum="do" class="'+(n?nl||nm?'bad':'warn':'ok')+(filt==='do'?' on':'')+'"'+(n?'':' disabled')+'><strong>'+(n||'✓')+'</strong><span><b>'+(n?L(n===1?'chiamata da seguire':'chiamate da seguire',n===1?'مكالمة مستنياك':'مكالمات مستنياك'):L('Nessuna chiamata in sospeso','مفيش مكالمة مستنياك'))+'</b>'+(n?'<small>'+[nm?L(nm+' da richiamare',nm+' فايتة ترجع لها'):'',nn?L(nn+' senza ordine',nn+' من غير أوردر')+(nl?' ('+L(nl+' in ritardo',nl+' اتأخرت')+')':''):''].filter(Boolean).join(' · ')+'</small>':'')+'</span>'+(n?'<u>'+(filt==='do'?L('Mostra tutte','رجّع الكل'):L('Vedi','وريني'))+'</u>':'')+'</button>'
   +(inc?'<p><span><b>'+inc+'</b>'+L('ricevute','جت لك')+'</span><span><b>'+(rec?Math.round(ord/rec*100)+'%':'—')+'</b>'+L('diventate ordini','بقت أوردرات')+'</span><span><b><bdi>'+(ns?mmss(Math.round(sec/ns)):'—')+'</bdi></b>'+L('durata media','متوسط المدة')+'</span></p>':'');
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
 var LAST=null;
 function typ(r){return {answered:['in','↙',L('Risposta','رديت')],missed:['miss','✕',L('Persa','فايتة')],outgoing:['out','↗',L('Fatta da noi','إنت اللي كلّمته')],rejected:['ring','⊘',L('Rifiutata','اترفضت')]}[r.status]||(Date.now()-new Date(r.called_at).getTime()<60000?['in','📞',L('Sta chiamando…','بيرن دلوقتي…')]:['ring','…',L('Esito non registrato','مش معروف حصل إيه')])}
 function dayN(d){var n=new Date(),y=new Date(Date.now()-864e5);return d.toDateString()===n.toDateString()?L('Oggi','النهارده'):d.toDateString()===y.toDateString()?L('Ieri','امبارح'):d.toLocaleDateString(L('it-IT','ar-EG-u-nu-latn'),{weekday:'long',day:'numeric',month:'long'})}
 function hm(d){return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
 function who(r,x){var p=profileOf(key(r.phone));return (p&&p.name)||(x.lk&&x.lk.o.customer_name)||nameOf(r.phone)||''}
 function card(r,x,ctx,late){
  var k=key(r.phone),p=profileOf(k),nm=who(r,x),id=String(r.id),cm=ctx.cmp[k]||[],pend=cm.some(function(c){return c.status==='compensated_pending'&&!c.comp_order_id}),opn=cm.some(function(c){return c.status==='open'});
  var d=new Date(r.called_at),T=typ(r),t0c=d.getTime(),todo=x.st==='todo'||x.st==='callback';
  var ag=function(l){return ' · <bdi class="cl-ago" data-t="'+t0c+'"'+(l===undefined?'':' data-l="'+(l?1:0)+'"')+'></bdi>'},ch='';
  if(x.st==='todo')ch='<em class="todo'+(late?' late':'')+'">'+(late?'⚠️ ':'⏳ ')+L('Senza ordine','من غير أوردر')+ag(ctx.head[r.id]?late:undefined)+'</em>';
  else if(x.st==='callback')ch='<em class="call">'+L('Da richiamare','كلّمه')+ag()+'</em>';
  else if(x.lk)ch='<em class="ord'+(x.lk.prior?' prior':'')+'">'+(x.lk.prior?'↩ ':'🧾 ')+'<bdi>#'+x.lk.o.id+'</bdi> · '+esc(sts(x.lk.o.status))+'</em>';
  else if(x.st==='info')ch='<em class="ok">✓ '+L('Solo info','سؤال بس')+'</em>';
  else if(x.st==='done')ch='<em class="ok">✓ '+L('Gestita','اتصرّفت')+'</em>';
  if(pend)ch+='<em class="gift">🎁 '+L('Compenso da dare','ليه تعويض')+'</em>';else if(opn)ch+='<em class="cmpo">⚠️ '+L('Reclamo aperto','شكوى مفتوحة')+'</em>';
  var db=window.bpDebito&&bpDebito(r.phone);if(db)ch+='<em class="cmpo">🕓 '+L('Deve ','عليه ')+'<bdi>'+money(db.tot)+'</bdi></em>';
  return '<div class="cl-row cl2 t-'+T[0]+(r.status==='missed'?' miss':'')+(x.st==='callback'?' bpwc-todo':'')+(late?' cl-late':'')+'" data-id="'+esc(id)+'" data-ph="'+esc(r.phone)+'" data-day="'+esc(d.toDateString())+'" data-tm="'+hm(d)+'"'+(x.lk?' data-oid="'+x.lk.o.id+'"':'')+' role="button" tabindex="0">'
   +'<div class="cl-dot" aria-hidden="true">'+T[1]+'</div><div class="cl-main"><strong class="cl-n"><bdi>'+esc(nm||r.phone)+'</bdi>'+(p&&p.ordersCount>=3?' <i>★ '+p.ordersCount+'</i>':'')+'</strong>'
   +'<small class="cl-sub"><bdi>'+hm(d)+'</bdi> · '+T[2]+(mmss(r.duration_sec)?' · <bdi>'+mmss(r.duration_sec)+'</bdi>':'')+(nm?' · <bdi>'+esc(r.phone)+'</bdi>':'')+'</small>'+(ch?'<div class="cl-ch">'+ch+'</div>':'')+'</div>'
   +'<div class="cl-go">'+(x.st==='todo'?btn('new','go','＋<small>'+L('Ordine','أوردر')+'</small>',L('Nuovo ordine','أوردر جديد')):'')+'<a href="tel:'+esc(r.phone)+'" class="'+(x.st==='callback'?'go':'')+'" aria-label="'+L('Chiama','اتصل')+'">📞'+(x.st==='callback'?'<small>'+L('Chiama','كلّمه')+'</small>':'')+'</a></div></div>';
 }
 /* دوسة على المكالمة = كل حاجة تخصها في شاشة واحدة */
 function sheet(id){
  if(!window.bpOrdSheet)return;
  var get=function(){return LAST&&LAST.all.filter(function(r){return String(r.id)===String(id)})[0]};if(!get())return;
  var ti=function(a,i,t,s,c){return '<button type="button" class="ti '+(c||'')+'" data-os-a="'+a+'"><i>'+i+'</i><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'</button>'};
  bpOrdSheet.push({v:'x',html:function(){
   var r=get();if(!r)return ['','<p class="mu">'+L('Chiamata non più in elenco.','المكالمة مش في القايمة دلوقتي.')+'</p>'];
   var x=LAST.ST[r.id],T=typ(r),nm=who(r,x),k=key(r.phone),d=new Date(r.called_at),cm=LAST.ctx.cmp[k]||[],o=x.lk&&x.lk.o,db=window.bpDebito&&bpDebito(r.phone);
   var tw=LAST.all.filter(function(y){return key(y.phone)===k&&y.id!==r.id});
   var b='<div class="cl-big t-'+T[0]+'"><i>'+T[1]+'</i><span><b>'+T[2]+'</b><small>'+dayN(d)+' · <bdi>'+hm(d)+'</bdi>'+(mmss(r.duration_sec)?' · '+L('durata ','المدة ')+'<bdi>'+mmss(r.duration_sec)+'</bdi>':'')+'</small></span></div>';
   if(x.st==='todo')b+='<button type="button" class="go" data-os-a="cl-new">🛒 '+L('Fai l’ordine','اعمل الأوردر')+'</button><button type="button" class="li" data-os-a="cl-inq"><i>✓</i><span><b>'+L('Era solo una domanda','كان بيسأل بس')+'</b><small>'+L('esce dall’elenco da seguire','تتشال من اللي مستنيينك')+'</small></span></button>';
   if(x.st==='callback')b+='<a class="go" href="tel:'+esc(r.phone)+'">📞 '+L('Richiamalo','كلّمه دلوقتي')+'</a><button type="button" class="li" data-os-a="cl-cb"><i>✓</i><span><b>'+L('Già richiamato','كلّمته خلاص')+'</b></span></button>';
   if(o)b+='<button type="button" class="li on" data-os-a="go" data-v="'+o.id+'"><i>🧾</i><span><b><bdi>#'+o.id+'</bdi> · '+esc(sts(o.status))+' · <bdi>'+money(o.total)+'</bdi></b><small>'+(x.lk.prior?L('l’ordine che aveva già','أوردر كان عامله قبل المكالمة'):L('nato da questa chiamata','اتعمل بعد المكالمة دي'))+'</small></span><u>›</u></button>';
   if(db)b+='<button type="button" class="li w" data-os-a="cl-db"><i>🕓</i><span><b>'+L('Deve ancora ','عليه ')+'<bdi>'+money(db.tot)+'</bdi></b></span><u>›</u></button>';
   b+='<div class="tg c3">'+(x.st==='todo'?'':ti('cl-new','🛒',L('Nuovo ordine','أوردر جديد')))+(x.st==='callback'?'':'<a class="ti" href="tel:'+esc(r.phone)+'"><i>📞</i><b>'+L('Chiama','اتصل')+'</b></a>')+ti('cl-wa','💬','WhatsApp','','g')+(window.bpWaOrder&&bpWaOrder.link()?ti('cl-mn','📖',L('Manda il menu','ابعت المنيو'),'','g'):'')+ti('cl-cu','👤',L('Cliente','الزبون'))+ti('cl-rc','⚠️',L('Reclamo','شكوى'),cm.length?String(cm.length):'',cm.some(function(c){return c.status==='open'})?'w':'')+ti('cl-pb','🚩',L('Problema','ملحوظة مشكلة'))+'</div>';
   var rq=window.bpChiamate&&bpChiamate.reason(k);if(rq&&rq.t>=d.getTime())b+='<div class="li"><i>✓</i><span><b>'+L('Voleva: ','كان عايز: ')+esc(rq.x)+'</b></span></div>';
   if(cm.length)b+='<div class="cd"><h4>'+L('Reclami','شكاويه')+'</h4>'+cm.slice(0,4).map(function(c){return '<p class="mu">⚠️ '+new Date(c.created_at).toLocaleDateString('it-IT',{day:'2-digit',month:'2-digit'})+' · '+esc(reasonName(c.reason_id)||L('Reclamo','شكوى'))+(c.order_id?' · <bdi>#'+c.order_id+'</bdi>':'')+' · '+(c.status==='open'?L('aperto','مفتوحة'):c.status==='resolved'?L('risolto','اتحلّت'):L('compenso da dare','ليه تعويض'))+'</p>'}).join('')+'</div>';
   if(tw.length)b+='<div class="cd"><h4>'+L('Altre sue chiamate','مكالماته التانية')+'<span>'+tw.length+'</span></h4>'+tw.slice(0,8).map(function(y){var q=new Date(y.called_at),z=typ(y);return '<p class="mu">'+z[1]+' '+z[2]+' · '+dayN(q)+' <bdi>'+hm(q)+'</bdi></p>'}).join('')+'</div>';
   return ['<div class="ti0"><b><bdi>'+esc(nm||r.phone)+'</bdi></b><small>'+(nm?'<bdi>'+esc(r.phone)+'</bdi>':L('numero nuovo','رقم جديد'))+'</small></div>',b];
  },tap:function(a){
   var r=get();if(!r)return;var x=LAST.ST[r.id],nm=who(r,x),o=x.lk&&x.lk.o;
   if(a==='cl-new'){bpOrdSheet.close();newOrder(r.phone)}else if(a==='cl-inq')mark('inq',r.phone);else if(a==='cl-cb')mark('cb',r.phone);
   else if(a==='cl-wa'){if(window.bpWaCompose)bpWaCompose({phone:r.phone,name:nm})}else if(a==='cl-mn')bpWaOrder.send(r.phone,nm);else if(a==='cl-cu')bpOrdSheet.customer(r.phone,nm);
   else if(a==='cl-rc'){if(window.bpCc)bpCc.open({phone:r.phone,order:o||null})}else if(a==='cl-pb'){if(window.bpProblem)bpProblem(r.phone,nm,o&&o.id)}
   else if(a==='cl-db')bpDebitoOpen(bpDebito(r.phone).k);else return false;
  }});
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
   if(!ok){if(b)b.disabled=false;alert(L('Non salvato: controlla la connessione.','ما اتحفظش: بص على النت.'));return}
   render();try{if(window.bpOrdSheet&&bpOrdSheet.top())bpOrdSheet.draw()}catch(e){}
  });
 }
 function act(el){
  var row=el.closest('.cl-row');if(!row)return;
  if(el.getAttribute('data-a')==='new')newOrder(row.getAttribute('data-ph'));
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
  var todo=all.filter(function(r){return ST[r.id].st==='callback'||ctx.head[r.id]}),sk={};todo=todo.filter(function(r){var k=key(r.phone);return sk[k]?false:(sk[k]=1)});
  if(filt==='do'&&!todo.length)filt='all';LAST={all:all,ST:ST,ctx:ctx};
  summary(all,ST,LATE,noord);t.dir=L('ltr','rtl');
  var LB={all:[L('Tutte','الكل'),all.length],noord:['⏳ '+L('Senza ordine','من غير أوردر'),noord.length],missed:['🔴 '+L('Perse','فايتة'),missed.length],'in':['🟢 '+L('Risposte','رديت'),recv.length],out:['📤 '+L('Fatte','إنت كلّمت'),out.length]};
  [].forEach.call($('clF').children,function(b){var k=b.getAttribute('data-f'),h=LB[k][0]+' <b>'+LB[k][1]+'</b>';b.classList.toggle('on',k===filt);if(b.__h!==h){b.__h=h;b.innerHTML=h}});
  [].forEach.call($('clD').children,function(b){var n=+b.getAttribute('data-d'),h=n===1?L('Oggi','النهارده'):n===7?L('7 giorni','7 أيام'):L('30 giorni','30 يوم');b.classList.toggle('on',n===days);if(b.textContent!==h)b.textContent=h});
  $('clSet').setAttribute('aria-label',L('Impostazioni','الإعدادات'));$('clRefresh').setAttribute('aria-label',L('Aggiorna','تحديث'));
  var sq=$('bpwcSearch'),sp=L('Nome, numero o n° ordine','اسم أو رقم تليفون أو رقم أوردر');if(sq&&sq.placeholder!==sp)sq.placeholder=sp;
  var list=filt==='do'?todo:filt==='noord'?noord:filt==='missed'?missed:filt==='in'?recv:filt==='out'?out:all,lb=$('clList');
  var EM={noord:L('Ogni chiamata ha il suo ordine 👍','كل مكالمة ليها أوردر 👍'),missed:L('Nessuna chiamata persa 👍','مفيش ولا مكالمة فايتة 👍'),'in':L('Nessuna chiamata con risposta.','مفيش مكالمات رديت عليها.'),out:L('Quando tocchi 📞 nel programma, la chiamata finisce qui.','أي مكالمة تعملها من زرار 📞 في البرنامج بتتسجّل هنا.')};
  /* اللي مستنيك فوق (المتأخر الأول)، والباقي بالأيام */
  var P={};if(filt==='all')todo.forEach(function(r){P[r.id]=1});
  var top=list.filter(function(r){return P[r.id]||LATE[r.id]}).sort(function(a,b){return (LATE[b.id]?1:0)-(LATE[a.id]?1:0)}),low=list.filter(function(r){return !P[r.id]&&!LATE[r.id]}),dl='';
  var C1=function(r){return card(r,ST[r.id],ctx,!!LATE[r.id])},hd4=function(x){return '<h4 class="cl-day">'+x+'</h4>'};
  var html=list.length?(top.length&&low.length&&filt==='all'?hd4('🔔 '+L('Da seguire','مستنياك')):'')+top.map(C1).join('')+low.map(function(r){var n=dayN(new Date(r.called_at)),g=n!==dl&&(days>1||top.length&&filt==='all')?hd4(n):'';dl=n;return g+C1(r)}).join(''):'<div class="cl-empty">'+(EM[filt]||L('Nessuna chiamata in questo periodo.','مفيش مكالمات في الفترة دي.'))+'</div>';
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
  }catch(e){lastHtml='';var t=ensure(),lb=t&&$('clList');if(lb)lb.innerHTML='<div class="cl-empty">⚠️ '+L('Non riesco a leggere le chiamate. Controlla la rete.','مش قادر أجيب المكالمات. بص على النت.')+'</div>'}
  finally{loading=false}
 }
 document.addEventListener('bplang',function(){lastHtml='';if(tabOpen())render()});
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
