/* b38.123: Campagna recensioni. Scegli chi (oggi/ieri/3 giorni, tipo ordine, solo completati), il messaggio e quando.
   «Ora»: coda a 1 tocco (WhatsApp si apre col messaggio pronto, il cliente riceve il link rate.html con voto, segnalazione e foto).
   «Programma»: all'ora scelta questo telefono suona e riapre la coda (l'app deve essere aperta; WhatsApp senza API non invia da solo).
   Nessuna tabella nuova: legge orders/feedback, usa la stessa lista «bp_review_sent» della richiesta automatica (niente doppioni). */
try{(function(){
 if(window.bpReviewCampaign) return;
 var LS='bp_rvc_cfg', SENTK='bp_review_sent';
 var PRESETS=[
  {k:'card',it:'✨ Scheda (consigliato)',ar:'✨ كارت (مُفضّل)',t:'Ciao {nome}! 🍕 Com’è andata con il tuo ordine da {locale}?\nTocca la scheda e dacci le tue stelle, ci vogliono 3 secondi 🧡\n{link}'},
  {k:'std',it:'⭐ Classico',ar:'⭐ عادي',t:'Ciao {nome}! 🍕 Com’è andata con il tuo ordine da {locale}? Ci dai un voto in 10 secondi: {link}'},
  {k:'foto',it:'📷 Con foto',ar:'📷 مع صورة',t:'Ciao {nome}! 🍕 Grazie per aver ordinato da {locale}. Com’è andata? Vota in 10 secondi e, se qualcosa non è andato bene, scrivicelo anche con una foto: {link}'},
  {k:'face',it:'😍🙂😕 3 volti (1 tocco)',ar:'😍🙂😕 ٣ وجوه (لمسة واحدة)',t:'Ciao {nome}! 🍕 Com’è andata con il tuo ordine da {locale}? Tocca il volto:\n😍 Ottima: {link5}\n🙂 Buona: {link4}\n😕 Poteva andare meglio: {link2}'},
  {k:'brev',it:'✂️ Corto',ar:'✂️ قصير',t:'Ciao {nome}! Com’è andata? ⭐ {link}'}
 ];
 var DEF={day:'today',type:'all',done:true,msg:PRESETS[0].t,mode:'now',time:'11:00',sched:null};
 var cfg=load(), S=null, root=null, timer=null, banner=null;
 function L(it,ar){return window.bpL?window.bpL(it,ar):it}
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function load(){try{var c=JSON.parse(localStorage.getItem(LS)||'null')||{};if(c.msg&&/\{link[245]\}/.test(c.msg))c.msg=PRESETS[0].t; /* b38.125: i 3 link lunghi lasciano il posto alla scheda */var o={};Object.keys(DEF).forEach(function(k){o[k]=(k in c)?c[k]:DEF[k]});return o}catch(e){return JSON.parse(JSON.stringify(DEF))}}
 function save(){try{localStorage.setItem(LS,JSON.stringify(cfg))}catch(e){}}
 function allowed(){return (window.BP_ROLE==='manager'||window.BP_ROLE==='cashier')&&typeof sb!=='undefined'&&!!sb}
 function key(p){var d=String(p||'').replace(/\D+/g,'');return d.replace(/^(00)?39(\d{9,10})$/,'$2')}
 function brand(){try{return window.bpBrandName()}catch(e){return 'Pizzeria'}}
 function sentSet(){try{return JSON.parse(localStorage.getItem(SENTK)||'[]')}catch(e){return[]}}
 function markSent(id){var a=sentSet();if(a.indexOf(String(id))<0){a.push(String(id));try{localStorage.setItem(SENTK,JSON.stringify(a.slice(-600)))}catch(e){}}}
 function base(){try{var b=trackingBase();if(b&&!isPrivateUrl(b))return b}catch(e){}return ''}
 function rateLink(tok){var b=base();return b&&tok?b+'rate.html?t='+encodeURIComponent(tok):''}
 function googleUrl(){try{return String(window.bpTplGet('restaurant.reviewUrl','')||'')}catch(e){return ''}}
 function fname(r){return String(r.customer_name||'').trim().split(/\s+/)[0]||''}
 function dayStart(off){var d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+off);return d}
 function range(day){
  if(day==='yesterday')return [dayStart(-1),dayStart(0)];
  if(day==='3d')return [dayStart(-2),dayStart(1)];
  return [dayStart(0),dayStart(1)];
 }
 function hhmm(ts){var d=new Date(ts);return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
 function whenLabel(ts){
  var d=new Date(ts),t0=dayStart(0).getTime(),k=Math.floor((new Date(ts).setHours(0,0,0,0)-t0)/864e5);
  return (k===0?L('oggi','اليوم'):k===1?L('domani','غدًا'):d.toLocaleDateString('it-IT'))+' '+hhmm(ts);
 }
 function typeOk(t,f){
  t=String(t||'');
  if(f==='all')return true;
  if(f==='del')return /consegna|domicilio/i.test(t);
  if(f==='tak')return /asporto|ritiro/i.test(t);
  if(f==='tav')return /tavolo|sala/i.test(t);
  return true;
 }
 function stNorm(s){try{return normStatus(s)}catch(e){return String(s||'')}}
 function beep(){try{var a=new (window.AudioContext||window.webkitAudioContext)(),t=a.currentTime;[880,1175,880,1175].forEach(function(f,i){var o=a.createOscillator(),g=a.createGain();o.frequency.value=f;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.0001,t+i*.22);g.gain.exponentialRampToValueAtTime(.25,t+i*.22+.02);g.gain.exponentialRampToValueAtTime(.0001,t+i*.22+.2);o.start(t+i*.22);o.stop(t+i*.22+.21)});if(navigator.vibrate)navigator.vibrate([200,100,200])}catch(e){}}

 /* ---------- dati ---------- */
 async function fetchRows(f){
  var r=await sb.from('orders').select('id,phone,customer_name,order_type,status,total,created_at,track_token,online_pending')
   .gte('created_at',f.from).lt('created_at',f.to).order('created_at',{ascending:false}).limit(500);
  if(r.error)throw r.error;
  var sent=sentSet(),by={},list=[];
  (r.data||[]).forEach(function(o){
   var st=stNorm(o.status);
   if(st==='Annullato'||o.online_pending)return;
   if(f.done&&st!=='Completato')return;
   if(!typeOk(o.order_type,f.type))return;
   var k=key(o.phone);if(k.length<8)return;
   var g=by[k];
   if(!g){g=by[k]={k:k,phone:o.phone,name:fname(o),o:o,ids:[],n:0,sent:false,voted:false};list.push(g)}
   g.ids.push(String(o.id));g.n++;
   if(sent.indexOf(String(o.id))>=0)g.sent=true;
   if(!g.name)g.name=fname(o);
  });
  if(list.length){
   var ids=[];list.forEach(function(g){ids=ids.concat(g.ids)});
   try{var v=await sb.from('feedback').select('order_id').in('order_id',ids);
    if(v&&!v.error&&v.data){var vs={};v.data.forEach(function(x){vs[String(x.order_id)]=1});list.forEach(function(g){g.voted=g.ids.some(function(i){return vs[i]})})}}catch(e){}
   var miss=list.filter(function(g){return !g.o.track_token});
   if(miss.length){try{var t=await sb.from('orders').select('id,track_token').in('id',miss.map(function(g){return g.o.id}));
    if(t&&t.data)t.data.forEach(function(x){miss.forEach(function(g){if(String(g.o.id)===String(x.id))g.o.track_token=x.track_token})})}catch(e){}}
  }
  return list;
 }
 function filt(){var rg=range(cfg.day);return {from:rg[0].toISOString(),to:rg[1].toISOString(),type:cfg.type,done:!!cfg.done}}
 function compose(g,msg){
  var link=rateLink(g.o.track_token)||googleUrl();
  var t=String(msg||'').replace(/\{nome\}/g,g.name).replace(/\{locale\}/g,brand());
  [5,4,2].forEach(function(r){t=t.replace(new RegExp('\\{link'+r+'\\}','g'),link?link+(link.indexOf('?')<0?'?':'&')+'r='+r:'')});
  t=t.replace(/\{link\}/g,link);
  return t.replace(/Ciao\s+!/g,'Ciao!').replace(/[ \t]{2,}/g,' ');
 }
 function chosen(){return S.rows.filter(function(g){return S.sel[g.k]})}

 /* ---------- stile ---------- */
 var st=document.createElement('style');
 st.textContent='#bpRvc{position:fixed;inset:0;z-index:100000;background:#0008;display:flex;align-items:flex-end;justify-content:center}'
 +'#bpRvc .rv-box{background:#fff;color:#101828;width:100%;max-width:560px;height:94vh;border-radius:20px 20px 0 0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -10px 40px #0005}'
 +'#bpRvc .rv-h{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:max(14px,env(safe-area-inset-top)) 16px 10px;background:linear-gradient(135deg,#c8102e,#e8590c);color:#fff}'
 +'#bpRvc .rv-h b{font-size:18px}#bpRvc .rv-x{border:0;background:#ffffff33;color:#fff;border-radius:50%;width:36px;height:36px;font-size:18px}'
 +'#bpRvc .rv-b{flex:1;overflow:auto;padding:12px 14px 8px;-webkit-overflow-scrolling:touch}'
 +'#bpRvc .rv-f{padding:10px 14px max(12px,env(safe-area-inset-bottom));border-top:1px solid #e5e7eb;background:#fff}'
 +'#bpRvc .rv-l{font-size:12px;font-weight:800;letter-spacing:.04em;color:#667085;text-transform:uppercase;margin:14px 2px 6px}'
 +'#bpRvc .rv-r{display:flex;flex-wrap:wrap;gap:7px}'
 +'#bpRvc .rv-c{border:2px solid #e5e7eb;background:#fff;color:#101828;border-radius:999px;padding:9px 13px;font:700 14px inherit;font-family:inherit}'
 +'#bpRvc .rv-c.on{border-color:#c8102e;background:#c8102e;color:#fff}'
 +'#bpRvc .rv-go{width:100%;border:0;border-radius:14px;padding:15px;font:800 17px inherit;font-family:inherit;color:#fff;background:linear-gradient(135deg,#16794b,#1f9d63)}'
 +'#bpRvc .rv-go[disabled]{opacity:.45}#bpRvc .rv-go.alt{background:linear-gradient(135deg,#c8102e,#e8590c)}'
 +'#bpRvc .rv-sec{background:#f9fafb;border:1px solid #eaecf0;border-radius:14px;padding:4px 10px}'
 +'#bpRvc .rv-row{display:flex;align-items:center;gap:10px;padding:10px 2px;border-bottom:1px solid #eaecf0}#bpRvc .rv-row:last-child{border:0}'
 +'#bpRvc .rv-row input{width:22px;height:22px;flex:none}#bpRvc .rv-row .t{flex:1;min-width:0}#bpRvc .rv-row .t b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
 +'#bpRvc .rv-row small{color:#667085}#bpRvc .rv-tag{font-size:11px;font-weight:800;border-radius:999px;padding:3px 8px;background:#eef4ff;color:#3538cd;white-space:nowrap}#bpRvc .rv-tag.g{background:#ecfdf3;color:#067647}'
 +'#bpRvc textarea{width:100%;border:2px solid #e5e7eb;border-radius:12px;padding:11px;font:15px/1.4 inherit;font-family:inherit;margin-top:8px;background:#fff;color:#101828}'
 +'#bpRvc input[type=time]{border:2px solid #e5e7eb;border-radius:12px;padding:9px 12px;font:800 18px inherit;font-family:inherit;background:#fff;color:#101828}'
 +'#bpRvc .rv-note{font-size:13px;color:#667085;margin:6px 2px}#bpRvc .rv-warn{background:#fef3f2;color:#b42318;border-radius:12px;padding:10px 12px;font-size:14px;margin:8px 0}'
 +'#bpRvc .rv-ok{background:#ecfdf3;color:#067647;border-radius:12px;padding:10px 12px;font-size:14px;margin:8px 0;display:flex;justify-content:space-between;gap:8px;align-items:center}'
 +'#bpRvc .rv-prev{background:#dcf8c6;border-radius:14px 14px 14px 4px;padding:10px 12px;font-size:14px;white-space:pre-wrap;margin-top:8px;color:#101828}'
 +'#bpRvc .rv-q{text-align:center;padding:10px 0}#bpRvc .rv-q .av{width:84px;height:84px;border-radius:50%;margin:8px auto;background:linear-gradient(135deg,#c8102e,#e8590c);color:#fff;font:900 36px/84px system-ui}'
 +'#bpRvc .rv-bar{height:8px;background:#eaecf0;border-radius:99px;overflow:hidden;margin:6px 0 10px}#bpRvc .rv-bar i{display:block;height:100%;background:linear-gradient(90deg,#16794b,#1f9d63);transition:width .3s}'
 +'#bpRvcBn{position:fixed;left:8px;right:8px;top:max(8px,env(safe-area-inset-top));z-index:100001;background:#101828;color:#fff;border-radius:16px;padding:12px 14px;box-shadow:0 10px 30px #0006;animation:rvIn .3s}'
 +'@keyframes rvIn{from{transform:translateY(-30px);opacity:0}to{transform:none;opacity:1}}#bpRvcBn b{font-size:16px}#bpRvcBn .r{display:flex;gap:8px;margin-top:10px}#bpRvcBn button{flex:1;border:0;border-radius:10px;padding:11px;font:800 14px inherit;font-family:inherit}';
 document.head.appendChild(st);

 /* ---------- schermata ---------- */
 function chip(grp,v,label,cur){return '<button type="button" class="rv-c'+(cur===v?' on':'')+'" data-g="'+grp+'" data-v="'+v+'">'+label+'</button>'}
 function paint(){
  if(!root)return;
  var box=root.querySelector('.rv-box');
  if(S.view==='queue'){paintQueue(box);return}
  if(S.view==='done'){paintDone(box);return}
  var n=chosen().length,sc=cfg.sched,noLink=!base()&&!googleUrl(),mode=cfg.mode;
  var tm=cfg.time||'11:00',at=null,past=false;
  if(mode!=='now'){var p=tm.split(':'),d=new Date();d.setHours(+p[0]||0,+p[1]||0,0,0);if(mode==='tomorrow')d.setDate(d.getDate()+1);at=d.getTime();past=at<=Date.now()}
  var first=chosen()[0]||S.rows[0],prev=first?compose(first,cfg.msg):'';
  var go=mode==='now'?'▶ '+L('Avvia invio','ابدأ الإرسال')+' ('+n+')':'⏰ '+L('Programma per','جدولة في')+' '+(at?whenLabel(at):'');
  box.innerHTML='<div class="rv-h"><b>📣 '+L('Campagna recensioni','حملة التقييمات')+'</b><button type="button" class="rv-x" data-a="close">✕</button></div>'
  +'<div class="rv-b">'
  +(sc?'<div class="rv-ok"><span>⏰ '+L('Programmato','مجدول')+': <b>'+whenLabel(sc.at)+'</b></span><button type="button" class="rv-c" data-a="unsched">'+L('Annulla','إلغاء')+'</button></div>':'')
  +(noLink?'<div class="rv-warn">⚠️ '+L('Manca l’indirizzo pubblico del sito: imposta «Cartella pubblica» in ⚙️ Automazioni, altrimenti il link non funziona fuori dal locale.','عنوان الموقع العام غير مضبوط: حدّد «المجلد العام» في ⚙️ الأتمتة وإلا لن يعمل الرابط خارج المحل.')+'</div>':'')
  +'<div class="rv-l">'+L('1 · Chi','١ · لمن')+'</div><div class="rv-r">'
  +chip('day','today',L('Oggi','اليوم'),cfg.day)+chip('day','yesterday',L('Ieri','أمس'),cfg.day)+chip('day','3d',L('Ultimi 3 giorni','آخر ٣ أيام'),cfg.day)+'</div>'
  +'<div class="rv-r" style="margin-top:7px">'+chip('type','all',L('Tutti','الكل'),cfg.type)+chip('type','del','🛵 Consegna',cfg.type)+chip('type','tak','🥡 Asporto',cfg.type)+chip('type','tav','🍽️ Tavolo',cfg.type)
  +'<button type="button" class="rv-c'+(cfg.done?' on':'')+'" data-a="done">'+(cfg.done?'✓ ':'')+L('Solo completati','المكتملة فقط')+'</button></div>'
  +'<div class="rv-l">'+(S.loading?L('Carico…','جارٍ التحميل…'):n+' / '+S.rows.length+' '+L('clienti','عميل'))+' <a href="#" data-a="all" style="margin-inline-start:8px">'+L('tutti','الكل')+'</a> · <a href="#" data-a="none">'+L('nessuno','لا أحد')+'</a></div>'
  +'<div class="rv-sec">'+(S.err?'<div class="rv-warn">'+esc(S.err)+'</div>':'')+(!S.loading&&!S.rows.length&&!S.err?'<p class="rv-note">'+L('Nessun cliente con questi filtri.','لا يوجد عملاء بهذه الفلاتر.')+'</p>':'')
  +S.rows.map(function(g){var tag=g.voted?'<span class="rv-tag g">⭐ '+L('ha votato','قيّم')+'</span>':g.sent?'<span class="rv-tag">✓ '+L('inviato','أُرسل')+'</span>':'';
   return '<label class="rv-row"><input type="checkbox" data-k="'+esc(g.k)+'"'+(S.sel[g.k]?' checked':'')+'><span class="t"><b>'+esc(g.name||g.phone)+'</b><small>#'+esc(g.o.id)+(g.n>1?' +'+(g.n-1):'')+' · '+esc(g.o.order_type||'')+' · '+hhmm(g.o.created_at)+'</small></span>'+tag+'</label>'}).join('')+'</div>'
  +'<div class="rv-l">'+L('2 · Messaggio','٢ · الرسالة')+'</div><div class="rv-r">'+PRESETS.map(function(p){return '<button type="button" class="rv-c'+(cfg.msg===p.t?' on':'')+'" data-p="'+p.k+'">'+L(p.it,p.ar)+'</button>'}).join('')+'</div>'
  +'<textarea id="rvMsg" rows="4">'+esc(cfg.msg)+'</textarea><div class="rv-note">{nome} {locale} {link} {link5} {link4} {link2}</div>'+(prev?'<div class="rv-prev">'+esc(prev)+'</div>':'')
  +'<div class="rv-l">'+L('3 · Quando','٣ · متى')+'</div><div class="rv-r">'+chip('mode','now','▶ '+L('Ora','الآن'),mode)+chip('mode','today','📅 '+L('Oggi alle','اليوم الساعة'),mode)+chip('mode','tomorrow','🌅 '+L('Domani alle','غدًا الساعة'),mode)+'</div>'
  +(mode!=='now'?'<div class="rv-r" style="margin-top:8px;align-items:center"><input type="time" id="rvTm" value="'+esc(tm)+'">'+['11:00','15:00','18:00','21:00'].map(function(h){return '<button type="button" class="rv-c'+(tm===h?' on':'')+'" data-t="'+h+'">'+h+'</button>'}).join('')+'</div>'
   +'<p class="rv-note">'+L('All’ora scelta questo telefono suona e riapre la coda: serve l’app aperta. Ogni cliente è un tocco su «Invia».','عند الموعد يرنّ هذا الهاتف ويفتح قائمة الإرسال: يجب أن يكون التطبيق مفتوحًا، وكل عميل بضغطة على «إرسال».')+'</p>'+(past?'<div class="rv-warn">'+L('L’ora è già passata: scegli «Domani» o un altro orario.','الوقت مضى: اختر «غدًا» أو وقتًا آخر.')+'</div>':''):'')
  +'</div><div class="rv-f"><button type="button" class="rv-go'+(mode==='now'?'':' alt')+'" data-a="go"'+((S.loading||!n||past||noLink&&mode==='now')?' disabled':'')+'>'+go+'</button></div>';
 }
 function paintQueue(box){
  var q=S.queue,g=q[S.qi],tot=q.length;
  if(!g){S.view='done';paint();return}
  var txt=compose(g,S.msg);
  box.innerHTML='<div class="rv-h"><b>📣 '+L('Invio','الإرسال')+' '+(S.qi+1)+'/'+tot+'</b><button type="button" class="rv-x" data-a="close">✕</button></div>'
  +'<div class="rv-b"><div class="rv-bar"><i style="width:'+Math.round(S.qi/tot*100)+'%"></i></div><div class="rv-q"><div class="av">'+esc((g.name||'#').charAt(0).toUpperCase())+'</div><h2 style="margin:4px 0">'+esc(g.name||g.phone)+'</h2><div class="rv-note">'+esc(g.phone)+' · #'+esc(g.o.id)+'</div></div>'
  +'<div class="rv-prev">'+esc(txt)+'</div>'
  +(S.awaiting?'<div class="rv-ok"><span>'+L('Hai premuto Invia in WhatsApp? Torna qui e vai avanti.','هل ضغطت «إرسال» في واتساب؟ ارجع إلى هنا وتابع.')+'</span></div>':'')+'</div>'
  +'<div class="rv-f"><button type="button" class="rv-go" data-a="'+(S.awaiting?'next':'send')+'">'+(S.awaiting?'➜ '+L('Prossimo','التالي'):'📲 '+L('Invia a','أرسل إلى')+' '+esc(g.name||g.phone))+'</button>'
  +'<div class="rv-r" style="margin-top:8px;justify-content:center"><button type="button" class="rv-c" data-a="skip">'+L('Salta','تخطَّ')+'</button><button type="button" class="rv-c" data-a="stop">'+L('Esci','خروج')+'</button></div></div>';
 }
 function paintDone(box){
  box.innerHTML='<div class="rv-h"><b>📣 '+L('Campagna recensioni','حملة التقييمات')+'</b><button type="button" class="rv-x" data-a="close">✕</button></div>'
  +'<div class="rv-b"><div class="rv-q"><div class="av">✓</div><h2>'+L('Fatto!','تم!')+'</h2><p class="rv-note">'+S.done+' '+L('messaggi inviati','رسالة أُرسلت')+'. '+L('I voti e le segnalazioni arrivano in ⭐ Feedback clienti e nei Reclami.','التقييمات والشكاوى تظهر في ⭐ ملاحظات العملاء وفي الشكاوى.')+'</p></div></div>'
  +'<div class="rv-f"><button type="button" class="rv-go" data-a="close">'+L('Chiudi','إغلاق')+'</button></div>';
 }
 async function reload(){
  S.loading=true;S.err='';paint();
  try{
   S.rows=await fetchRows(filt());
   var old=S.sel;S.sel={};S.rows.forEach(function(g){S.sel[g.k]=(g.k in old)?old[g.k]:(!g.sent&&!g.voted)});
  }catch(e){S.rows=[];S.err=L('Errore nel caricare gli ordini: ','خطأ في تحميل الطلبات: ')+(e&&e.message||e)}
  S.loading=false;paint();
 }
 function open(opts){
  if(!allowed())return;
  close();
  S={view:'main',rows:[],sel:{},loading:true,err:'',queue:[],qi:0,done:0,awaiting:false,msg:cfg.msg};
  root=document.createElement('div');root.id='bpRvc';root.setAttribute('data-noar','1');
  root.innerHTML='<div class="rv-box"></div>';document.body.appendChild(root);
  root.addEventListener('click',onClick);root.addEventListener('input',onInput);root.addEventListener('change',onChange);
  paint();
  if(opts&&opts.fire&&cfg.sched){
   var sc=cfg.sched;
   fetchRows({from:sc.from,to:sc.to,type:sc.type,done:sc.done}).then(function(rows){
    S.rows=rows;S.sel={};rows.forEach(function(g){S.sel[g.k]=!g.sent&&!g.voted});S.loading=false;
    S.msg=sc.msg;var q=chosen();
    if(!q.length){S.view='main';paint();return}
    S.queue=q;S.qi=0;S.view='queue';paint();
   }).catch(function(e){S.loading=false;S.err=String(e&&e.message||e);paint()});
   cfg.sched=null;save();return;
  }
  reload();
 }
 function close(){if(root){root.remove();root=null}S=null}
 function startQueue(){S.queue=chosen();if(!S.queue.length)return;S.qi=0;S.done=0;S.msg=cfg.msg;S.view='queue';S.awaiting=false;paint()}
 function sendCurrent(){
  var g=S.queue[S.qi];if(!g)return;
  var num;try{num=waPhone(g.phone)}catch(e){num=String(g.phone).replace(/\D+/g,'')}
  g.ids.forEach(markSent);
  window.open('https://wa.me/'+num+'?text='+encodeURIComponent(compose(g,S.msg)),'_blank');
  S.done++;S.awaiting=true;paint();
 }
 function next(){S.awaiting=false;S.qi++;if(S.qi>=S.queue.length)S.view='done';paint()}
 function onClick(e){
  if(e.target===root){close();return}
  var a=e.target.closest('[data-a]'),b=e.target.closest('[data-g],[data-p],[data-t]');
  if(b&&b.hasAttribute('data-g')){var g=b.getAttribute('data-g'),v=b.getAttribute('data-v');cfg[g]=v;save();if(g==='mode')paint();else reload();return}
  if(b&&b.hasAttribute('data-p')){var p=PRESETS.filter(function(x){return x.k===b.getAttribute('data-p')})[0];if(p){cfg.msg=p.t;save();paint()}return}
  if(b&&b.hasAttribute('data-t')){cfg.time=b.getAttribute('data-t');save();paint();return}
  if(!a)return;
  var k=a.getAttribute('data-a');if(a.tagName==='A')e.preventDefault();
  if(k==='close'){close();return}
  if(k==='done'){cfg.done=!cfg.done;save();reload();return}
  if(k==='all'||k==='none'){S.rows.forEach(function(g){S.sel[g.k]=(k==='all')});paint();return}
  if(k==='unsched'){cfg.sched=null;save();paint();return}
  if(k==='go'){
   if(cfg.mode==='now'){startQueue();return}
   var p2=(cfg.time||'11:00').split(':'),d=new Date();d.setHours(+p2[0]||0,+p2[1]||0,0,0);if(cfg.mode==='tomorrow')d.setDate(d.getDate()+1);
   var f=filt();cfg.sched={at:d.getTime(),from:f.from,to:f.to,type:f.type,done:f.done,msg:cfg.msg};save();arm();
   close();toastMsg('⏰ '+L('Programmato','تمت الجدولة')+': '+whenLabel(cfg.sched.at));return}
  if(k==='send'){sendCurrent();return}
  if(k==='next'){next();return}
  if(k==='skip'){S.awaiting=false;next();return}
  if(k==='stop'){S.view='done';paint();return}
 }
 function onInput(e){if(e.target.id==='rvMsg'){cfg.msg=e.target.value;save();var pv=root.querySelector('.rv-prev'),f=chosen()[0]||S.rows[0];if(pv&&f)pv.textContent=compose(f,cfg.msg)}}
 function onChange(e){
  if(e.target.hasAttribute&&e.target.hasAttribute('data-k')){S.sel[e.target.getAttribute('data-k')]=e.target.checked;paint();return}
  if(e.target.id==='rvTm'&&/^\d\d:\d\d$/.test(e.target.value)){cfg.time=e.target.value;save();paint()}
 }
 function toastMsg(t){var x=document.createElement('div');x.setAttribute('data-noar','1');x.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:max(24px,env(safe-area-inset-bottom));z-index:100002;background:#101828;color:#fff;border-radius:999px;padding:12px 18px;font:700 15px system-ui';x.textContent=t;document.body.appendChild(x);setTimeout(function(){x.remove()},4000)}

 /* ---------- promemoria all'ora scelta ---------- */
 function dismissBanner(){if(banner){banner.remove();banner=null}}
 function showBanner(){
  if(banner||!cfg.sched)return;
  banner=document.createElement('div');banner.id='bpRvcBn';banner.setAttribute('data-noar','1');
  banner.innerHTML='<b>⏰ '+L('È ora di chiedere le recensioni','حان وقت طلب التقييمات')+'</b><div style="opacity:.8;font-size:13px;margin-top:2px">'+L('Programmato per','مجدول في')+' '+hhmm(cfg.sched.at)+'</div><div class="r"><button type="button" style="background:#16794b;color:#fff" data-b="go">▶ '+L('Apri la coda','افتح القائمة')+'</button><button type="button" style="background:#ffffff26;color:#fff" data-b="later">'+L('Tra 10 min','بعد ١٠ دقائق')+'</button><button type="button" style="background:#ffffff26;color:#fff" data-b="x">✕</button></div>';
  banner.onclick=function(e){var k=e.target.getAttribute&&e.target.getAttribute('data-b');if(!k)return;
   if(k==='go'){dismissBanner();open({fire:true})}
   else if(k==='later'){cfg.sched.at=Date.now()+600000;save();dismissBanner()}
   else{cfg.sched=null;save();dismissBanner()}};
  document.body.appendChild(banner);beep();
 }
 function tick(){if(cfg.sched&&cfg.sched.at<=Date.now()&&allowed()&&!root&&!banner&&!document.hidden)showBanner()}
 function arm(){if(!timer)timer=setInterval(tick,15000);tick()}
 document.addEventListener('visibilitychange',function(){if(!document.hidden){if(S&&S.awaiting&&S.view==='queue')setTimeout(function(){if(S&&S.awaiting&&S.view==='queue'){next()}},600);tick()}});
 arm();
 window.bpReviewCampaign={open:open,close:close,state:function(){return {cfg:cfg,sched:cfg.sched}}};
})()}catch(e){console.warn('[bp] bpReviewCampaign',e)}
