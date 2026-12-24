/* ===== b38.31 · Passaggio consegne (chiusura turno) — tabella shift_handovers (sql/turni_01.sql) ===== */
(function(){
 if(window.bpTurni) return;
 var DK='bp_turni_draft';
 var S=null; /* stato della finestra aperta */
 function L(it,ar){try{return window.bpL?bpL(it,ar):it}catch(e){return it}}
 function $(i){return document.getElementById(i)}
 function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function r2(n){return Math.round((Number(n)||0)*100)/100}
 function num(v){var s=String(v==null?'':v).trim().replace(',','.');if(!/^\d+(\.\d{1,2})?$/.test(s))return null;return r2(s)}
 function eur(n){return euro(n)}
 function allowed(){return window.BP_ROLE==='manager'||window.BP_ROLE==='cashier'}
 function ls(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}return null}
 /* giornata lavorativa: prima delle 05:00 conta come il giorno precedente */
 function bizDay(d){var x=new Date(d||Date.now());x.setHours(x.getHours()-5);return toLocalDateStr(x)}
 function dayStart(day){var x=new Date(day+'T05:00:00');return x}
 function dayEnd(day){var x=dayStart(day);x.setDate(x.getDate()+1);return x}
 function hm(ts){var d=new Date(ts);return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
 function dm(day){var p=String(day).split('-');return p[2]+'/'+p[1]}
 function SH(s){return s==='sera'?'🌙 '+L('Sera','المسا'):'☀️ '+L('Mattina','الصبح')}
 function effTs(o){return new Date((o.is_scheduled&&o.scheduled_at)?o.scheduled_at:o.created_at).getTime()}
 function method(o){return bpPayKind(o.payment_method)}
 function isPaid(o){return BP_PAID_RE.test(String(o.notes||''))}
 function done(o){return normStatus(o.status)==='Completato'}
 function void_(o){return normStatus(o.status)==='Annullato'}
 /* cassa vera: contanti E (Completato oppure PAGATO) */
 function collected(o){return !void_(o)&&method(o)==='cash'&&(done(o)||isPaid(o))}
 /* b38.32: stessa regola per la carta. In counted_ids la carta è salvata come "c:<id>" */
 function cardIn_(o){return !void_(o)&&method(o)==='card'&&(done(o)||isPaid(o))}
 function unpaid(o){
  if(void_(o))return false;var m=method(o);
  if(m==='due')return true;
  return m!=='app'&&!done(o)&&!isPaid(o);
 }
 function active(rows){
  var dead={};rows.forEach(function(h){if(h.voids_id)dead[h.voids_id]=1});
  return rows.filter(function(h){return !h.voids_id&&!dead[h.id]});
 }
 async function history(){
  var r=await sb.from('shift_handovers').select('*').order('id',{ascending:false}).limit(300);
  if(r.error)throw r.error;return r.data||[];
 }
 /* ordini da guardare: dall'ultima consegna (al massimo da ieri) + i sospesi riportati */
 async function fetchOrders(prev){
  var today=bizDay(),y=new Date(today+'T12:00:00');y.setDate(y.getDate()-1);
  var lbDay=prev?(prev.day<toLocalDateStr(y)?toLocalDateStr(y):prev.day):today;
  if(lbDay>today)lbDay=today;
  var lb=dayStart(lbDay),iso=lb.toISOString();
  var r=await sb.from('orders').select('*').or('created_at.gte.'+iso+',scheduled_at.gte.'+iso+',paid_at.gte.'+iso).order('id',{ascending:false}).limit(1000);
  if(r.error)throw r.error;
  var map={},carried={};(r.data||[]).forEach(function(o){map[o.id]=o});
  var ids=((prev&&prev.pending)||[]).map(function(p){carried[p.id]=1;return p.id}).filter(function(i){return !map[i]});
  if(ids.length){var r2_=await sb.from('orders').select('*').in('id',ids);if(r2_.error)throw r2_.error;(r2_.data||[]).forEach(function(o){map[o.id]=o})}
  return {list:Object.keys(map).map(function(k){return map[k]}),lb:lb.getTime(),carried:carried,full:(r.data||[]).length>=1000};
 }
 function row(o){
  var p={time:''};try{p=splitTimeAndNotes(o.notes)}catch(e){}
  var future=!!(o.is_scheduled&&o.scheduled_at&&new Date(o.scheduled_at).getTime()>=dayEnd(bizDay()).getTime());
  var t=(o.is_scheduled&&o.scheduled_at)?hm(o.scheduled_at):(/^\d{1,2}:\d{2}$/.test(p.time)?p.time:'');
  var d=(o.is_scheduled&&o.scheduled_at)?bizDay(o.scheduled_at):bizDay(o.created_at);
  var split=18*60;try{var m=/^(\d+):(\d+)/.exec(bpShift.cfg().split);if(m)split=+m[1]*60+ +m[2]}catch(e){}
  var tm=/^(\d{1,2}):(\d{2})$/.exec(t),eve=!!tm&&(+tm[1]*60+ +tm[2])>=split;
  var later=false;
  if(o.is_scheduled&&o.scheduled_at)later=new Date(o.scheduled_at).getTime()>Date.now();
  else if(tm){var w=new Date(d+'T00:00:00');w.setHours(+tm[1],+tm[2],0,0);if(+tm[1]<5)w.setDate(w.getDate()+1);later=w.getTime()>Date.now()}
  return {later:later,id:o.id,name:String(o.customer_name||'').slice(0,40),time:t,day:d,total:r2(bpNet(o)),method:o.payment_method||'',type:o.order_type||'',status:o.status||'',future:future,evening:eve,online:!!o.online_pending};
 }
 function compute(data,hist,form){
  var act=active(hist),prev=act[0]||null,seen={};
  act.forEach(function(h){(h.counted_ids||[]).forEach(function(i){seen[i]=1})});
  var now=Date.now(),end=dayEnd(bizDay()).getTime(),cash=[],cards=[],pend=[];
  var from=prev&&prev.day===bizDay()?new Date(prev.created_at).getTime():dayStart(bizDay()).getTime();
  var sales=0,app=0;
  data.list.forEach(function(o){
   var e=effTs(o),c=new Date(o.created_at).getTime(),p=o.paid_at?new Date(o.paid_at).getTime():0;
   /* le prenotazioni future vecchie non sono incasso di oggi */
   var inWin=(e>=data.lb&&e<end)||c>=data.lb||p>=data.lb||data.carried[o.id];
   if(!inWin){ if(unpaid(o)&&e>=end)pend.push(row(o)); return }
   if(collected(o)&&!seen[o.id])cash.push(row(o));
   if(cardIn_(o)&&!seen['c:'+o.id])cards.push(row(o));
   if(unpaid(o))pend.push(row(o));
   if(!void_(o)&&e>from&&e<=now){var t=Number(o.total||0);sales+=t;if(method(o)==='app')app+=t}
  });
  var sortF=function(a,b){return (a.future-b.future)||a.day.localeCompare(b.day)||String(a.time||'99').localeCompare(String(b.time||'99'))||a.id-b.id};
  cash.sort(function(a,b){return a.id-b.id});cards.sort(function(a,b){return a.id-b.id});pend.sort(sortF);
  var cashIn=r2(cash.reduce(function(a,x){return a+x.total},0)),out=r2(form.moves.reduce(function(a,x){return a+(x.type==='in'?-x.amount:x.amount)},0)); /* b38.489: 'in' = دخل للدرج، بيتطرح من الطالع */
  var expected=r2(form.float+cashIn-out);
  return {cash:cash,pend:pend,cashIn:cashIn,out:out,expected:expected,diff:r2(form.counted-expected),sales:r2(sales),cards:cards,card:sum(cards),app:r2(app),
   pendTotal:r2(pend.reduce(function(a,x){return a+x.total},0)),prevId:prev?prev.id:0,full:data.full};
 }

 /* ================= finestra ================= */
 function close(){var o=$('tnOv');if(o)o.remove();S=null}
 function shell(body){
  var o=$('tnOv');
  if(!o){o=document.createElement('div');o.id='tnOv';o.setAttribute('data-noar','1');document.body.appendChild(o)}
  o.dir=window.bpL&&L('a','ب')==='ب'?'rtl':'ltr';
  o.innerHTML='<div class="tn-w"><div class="tn-hd"><b>🤝 '+L('Passaggio consegne','تسليم الوردية')+'</b><button type="button" class="secondary" data-tn="close">✕</button></div>'+body+'</div>';
  return o;
 }
 async function open(){
  if(!allowed())return;
  shell('<div class="tn-c">'+L('Carico…','جاري التحميل…')+'</div>');
  var st={step:1,moves:[],float:'',counted:'',from:'',to:'',notes:'',shift:'',first:null};
  S=st;
  try{st.hist=await history()}catch(e){if(S===st)fail(e);return}
  if(S!==st)return;
  var act=active(st.hist),prev=act[0]||null,today=bizDay(),h=new Date().getHours();
  var morningDone=act.some(function(x){return x.day===today&&x.shift==='mattina'});
  st.shift=(!morningDone&&h>=5&&h<19)?'mattina':'sera';
  if(prev&&prev.day===today&&prev.shift==='mattina'){st.float=String(prev.counted_cash).replace('.',',');st.from=prev.to_name}
  var d=ls(DK);
  if(d&&d.day===today){['moves','float','counted','from','to','shift','first','den'].forEach(function(k){if(d[k]!=null&&d[k]!=='')st[k]=d[k]})}
  paint();
 }
 function fail(e){
  var m=String(e&&e.message||e);
  shell('<div class="tn-warn">⚠️ '+L('Non riesco a leggere i dati. Controlla la connessione e riprova.','تعذّر قراءة البيانات. تأكد من الإنترنت وحاول ثانية.')+'<br><small>'+E(m.slice(0,160))+'</small></div><button type="button" class="tn-sec" data-tn="reload">🔄 '+L('Riprova','إعادة المحاولة')+'</button>');
 }
 function keep(){if(S)ls(DK,{day:bizDay(),moves:S.moves,float:S.float,counted:S.counted,from:S.from,to:S.to,shift:S.shift,first:S.first,den:S.den})}
 /* b38.489: حركات الكاسا اللي بعد آخر تسليم وما اتضافتش هنا لسه. تحصيل الحسابات القديمة (due:) محسوب أصلًا مع كاش الأوردرات */
 function boxMoves(){
  try{
   var act=active(S.hist||[]),prev=act[0],from=prev&&prev.day===bizDay()?new Date(prev.created_at).getTime():0,A=JSON.parse(localStorage.getItem('bp_cassa_days_v1')||'{}'),D=A[bizDay()]||{},had={};
   (S.moves||[]).forEach(function(m){if(m.cs)had[m.cs]=1});
   return (D.moves||[]).filter(function(m){return !had[m.id]&&!/^due:/.test(m.ref||'')&&+m.amount>0&&new Date(m.ts).getTime()>from});
  }catch(e){return []}
 }
 var DEN=[100,50,20,10,5,2,1,.5,.2,.1];
 function denTot(){var d=S.den||{};return r2(DEN.reduce(function(a,k){return a+k*(d[k]||0)},0))}
 function denHtml(){var d=S.den||{};return '<div class="tn-den">'+DEN.map(function(k){return '<div class="'+(d[k]?'on':'')+'"><b><bdi>'+String(k).replace('.',',')+' €</bdi></b><button type="button" data-tn="den" data-k="'+k+'" data-d="-1" aria-label="−">−</button><strong>'+(d[k]||0)+'</strong><button type="button" data-tn="den" data-k="'+k+'" data-d="1" aria-label="+">+</button></div>'}).join('')+'</div>'}
 function people(k,other){var c={};(S.hist||[]).slice(0,60).forEach(function(h){if(h.voids_id)return;[h.from_name,h.to_name].forEach(function(n){if(n&&n!=='—')c[n]=(c[n]||0)+1})});var l=Object.keys(c).sort(function(a,b){return c[b]-c[a]}).slice(0,6);return l.length?'<div class="tn-ch">'+l.map(function(n){return '<button type="button" data-tn="who" data-k="'+k+'" data-v="'+E(n)+'" class="'+(S[k]===n?'on':'')+'"'+(S[other]===n?' disabled':'')+'><bdi>'+E(n)+'</bdi></button>'}).join('')+'</div>':''}
 function mvIcon(m){return m.type==='in'?'➕':m.type==='prel'?'🏦':'🧾'}
 function inp(id,label,val,extra){return '<label for="'+id+'">'+label+'</label><input id="'+id+'" value="'+E(val)+'" autocomplete="off" '+(extra||'')+'>'}
 var KINDS={card:['💳 CARTA','💳 بطاقة CARTA'],cash:['💶 CONTANTI','💶 كاش CONTANTI'],due:['🧾 DA PAGARE','🧾 آجل DA PAGARE'],app:['📲 APP','📲 APP']};
 function kind(x){return bpPayKind(x.method)}
 function badge(x){var k=kind(x),n=KINDS[k]||KINDS.cash;return '<em class="tn-tag '+k+'">'+L(n[0],n[1])+'</em>'+(x.later?'<em class="tn-tag later">🕒 '+L('NON ANCORA L’ORA','لم يأت وقته')+'</em>':'')}
 function byKind(list){return ['card','cash','due'].map(function(k){var a=list.filter(function(x){return kind(x)===k});return a.length?line(L(KINDS[k][0],KINDS[k][1])+' ('+a.length+')',eur(sum(a))):''}).join('')}
 function oRow(x){
  var when=(x.day!==bizDay()?dm(x.day)+' ':'')+(x.time||'');
  return '<div class="tn-o'+(x.evening&&!x.future?' eve':'')+'"><div><span>'+(x.evening&&!x.future?'🌙 ':'')+'<b>'+bpOrd(x.id)+'</b> '+E(x.name||'—')+'</span><div>'+badge(x)+'</div><small>'+(when?'⏰ '+E(when)+' · ':'')+E(x.type)+' · '+E(x.status)+(x.online?' · '+L('online da confermare','أونلاين بانتظار التأكيد'):'')+'</small></div><b>'+eur(x.total)+'</b></div>';
 }
 function pendHtml(list,total){
  var now=list.filter(function(x){return !x.future}),fut=list.filter(function(x){return x.future});
  return '<div class="tn-c tn-pend"><h3>⏳ '+L('Non pagati / da incassare dopo','لسه ما اتدفعش / يتحصّل بعدين')+' ('+list.length+' · '+eur(total)+')</h3><small>'+L('Questi soldi NON sono stati incassati.','الفلوس دي لسه ما اتقبضتش.')+'</small>'+byKind(now)+
   (now.length?now.map(oRow).join(''):'<div class="tn-o">✅ '+L('Nessuno','لا يوجد')+'</div>')+
   (fut.length?'<details><summary>📅 '+L('Prenotazioni dei giorni futuri','حجوزات أيام قادمة')+' ('+fut.length+' · '+eur(sum(fut))+')</summary>'+fut.map(oRow).join('')+'</details>':'')+'</div>';
 }
 function sum(a){return r2(a.reduce(function(s,x){return s+x.total},0))}
 function late(c){return c.cash.filter(function(x){return x.later})}
 function lateCard(c){return c.cards.filter(function(x){return x.later})}
 function cardHtml(c){
  var lc=lateCard(c),owed=c.pend.filter(function(x){return kind(x)==='card'&&!x.future});
  var list=lc.concat(c.cards.filter(function(x){return !x.later}));
  return '<div class="tn-c"><h3>💳 '+L('Carta incassata','بطاقة اتقبضت')+'</h3>'+line(L('Incassata','اتقبضت')+' ('+c.cards.length+')',eur(c.card),'t')+
   (owed.length?line('⏳ '+L('Carta ancora da incassare','بطاقة لسه ما اتقبضتش')+' ('+owed.length+')',eur(sum(owed))):'')+
   '<small>'+L('Confronta con la chiusura del POS.','قارنها بإيصال قفل جهاز البوس.')+'</small>'+
   (lc.length?'<div class="tn-warn" style="margin:8px 0 0">⚠️ '+lc.length+' '+L('ordini carta segnati pagati ma il loro orario non è ancora arrivato','طلبات بطاقة معلّمة مدفوعة ووقتها لسه ما جاش')+' ('+eur(sum(lc))+').</div>':'')+
   '<details'+(lc.length?' open':'')+'><summary>'+L('Ordini incassati con carta','الأوردرات اللي اتدفعت بالبطاقة')+'</summary>'+list.map(paidLine).join('')+'</details></div>';
 }
 function paidLine(x){var when=(x.day!==bizDay()?dm(x.day)+' ':'')+(x.time||'');return line((x.later?'⚠️ ':'')+'#'+x.id+' '+E(x.name)+(when?' · ⏰ '+E(when):''),eur(x.total),x.later?'later':'')}
 function line(a,b,cls){return '<div class="r'+(cls?' '+cls:'')+'"><span>'+a+'</span><b>'+b+'</b></div>'}
 function dtxt(d){return Math.abs(d)<0.005?'✅ '+L('Cassa perfetta','الدرج مظبوط'):d>0?'📈 '+L('Eccedenza','زيادة')+' + '+eur(d):'📉 '+L('Ammanco','عجز')+' '+eur(d)}
 function dcls(d){return Math.abs(d)<0.005?'':d>0?' over':' short'}
 function histHtml(){
  var rows=(S.hist||[]).filter(function(h){return !h.voids_id}).slice(0,30);
  var dead={};(S.hist||[]).forEach(function(h){if(h.voids_id)dead[h.voids_id]=h});
  var act=active(S.hist||[]),lastId=act[0]?act[0].id:0;
  return '<div class="tn-c"><details id="tnHist"><summary>🗂️ '+L('Registro consegne','سجل التسليمات')+' ('+rows.length+')</summary>'+(rows.length?rows.map(function(h){
   var v=dead[h.id],i=act.indexOf(h),before=i>=0?act[i+1]:null;
   var fl=before&&before.day===h.day&&Math.abs(Number(before.counted_cash)-Number(h.float_start))>=0.005;
   return '<div class="tn-h'+(v?' void':'')+'"><b>'+dm(h.day)+' · '+SH(h.shift)+' · '+hm(h.created_at)+'</b><br>'+E(h.from_name)+' → '+E(h.to_name)+'<br>'+L('Contato','المعدود')+' <b>'+eur(h.counted_cash)+'</b> · '+L('atteso','المتوقع')+' '+eur(h.expected_cash)+' · '+dtxt(Number(h.difference))+
    '<br>💳 '+L('Carta incassata','بطاقة اتقبضت')+' '+eur(h.card_total)+
    (h.pending&&h.pending.length?'<br>⏳ '+h.pending.length+' '+L('non pagati','غير مدفوع')+' · '+eur(h.pending_total):'')+
    (fl?'<br>⚠️ '+L('Fondo diverso dal contato precedente','فكة البداية مختلفة عن المعدود السابق')+' ('+eur(before.counted_cash)+' → '+eur(h.float_start)+')':'')+
    (h.notes?'<br>📝 '+E(h.notes):'')+(v?'<br>✖ '+L('Annullata da','ألغاها')+' '+E(v.from_name):'')+
    '<div class="tn-2"><button type="button" class="tn-sec" data-tn="print" data-id="'+h.id+'">🖨️ '+L('Stampa','طباعة')+'</button>'+(h.id===lastId?'<button type="button" class="tn-sec" data-tn="void" data-id="'+h.id+'">↩️ '+L('Annulla (rifare)','إلغاء وإعادة')+'</button>':'')+'</div></div>';
  }).join(''):'<div class="tn-h">'+L('Ancora nessuna consegna.','لا توجد تسليمات بعد.')+'</div>')+'</details></div>';
 }
 function blind(){return !!(window.bpBlind&&window.bpBlind())}
 function paint(){
  if(!S||!$('tnOv'))return;
  var o=$('tnOv'),top=o.scrollTop,lock=S.step===2,dis=lock?' disabled':'';
  var local=0;try{local=orders.filter(function(x){return !/^\d+$/.test(String(x.id))}).length}catch(e){}
  var h='';
  if(local)h+='<div class="tn-warn">⚠️ '+local+' '+L('ordini non ancora sincronizzati: non sono contati.','طلبات لم تُرفع بعد: غير محسوبة.')+'</div>';
  var bm=lock?[]:boxMoves(),bt=r2(bm.reduce(function(a,m){return a+(m.type==='versamento'?-m.amount:+m.amount)},0));
  h+='<div class="tn-c"><h3>👥 '+L('Chi passa a chi?','مين بيسلّم لمين؟')+'</h3><div class="tn-sg">'+['mattina','sera'].map(function(k){return '<button type="button" data-tn="shift" data-v="'+k+'" class="'+(S.shift===k?'on':'')+'"'+dis+'>'+SH(k)+'<small>'+(k==='sera'?L('chiusura serale','تقفيل الليل'):L('passa alla sera','بيسلّم للمسا'))+'</small></button>'}).join('')+'</div>'+
   inp('tnFrom',L('Chi consegna','اللي بيسلّم'),S.from,'maxlength="40"'+dis)+(lock?'':people('from','to'))+inp('tnTo',L('Chi riceve','اللي بيستلم'),S.to,'maxlength="40"'+dis)+(lock?'':people('to','from'))+'</div>'+
   '<div class="tn-c"><h3>🏁 '+L('Il cassetto durante il turno','الدرج في الوردية')+'</h3>'+inp('tnFloat',L('Quanto c’era all’inizio (€)','كان فيه كام في الأول (€)'),S.float,'inputmode="decimal" placeholder="0,00"'+dis)+
   '<label>'+L('Soldi usciti o entrati','فلوس طلعت أو دخلت')+'</label>'+
   (bm.length?'<button type="button" class="tn-im" data-tn="box">📥 '+L('Prendi dalla Cassa: '+bm.length+(bm.length===1?' movimento':' movimenti'),'هاتهم من الكاسا: '+(bm.length===1?'حركة واحدة':bm.length===2?'حركتين':bm.length+' حركات'))+' <bdi>'+(bt<0?'+':'−')+' '+eur(Math.abs(bt))+'</bdi></button>':'')+
   S.moves.map(function(m,i){return '<div class="tn-mv"><span>'+mvIcon(m)+' <bdi>'+E(m.reason)+'</bdi></span><b><bdi>'+(m.type==='in'?'+':'−')+' '+eur(m.amount)+'</bdi></b>'+(lock?'':'<button type="button" data-tn="mvdel" data-i="'+i+'" aria-label="'+L('Togli','شيل')+'">✕</button>')+'</div>'}).join('')+
   (lock?(S.moves.length?'':'<small>—</small>'):'<details class="tn-add"><summary>➕ '+L('Aggiungi a mano','ضيف بإيدك')+'</summary><div class="tn-2"><select id="tnMvT"><option value="spesa">🧾 '+L('Spesa','مصروف')+'</option><option value="prel">🏦 '+L('Prelievo','سحب')+'</option><option value="in">➕ '+L('Entrata','دخل')+'</option></select><input id="tnMvA" inputmode="decimal" placeholder="€"></div><input id="tnMvR" placeholder="'+L('Motivo','السبب')+'" maxlength="60"><button type="button" class="tn-sec" data-tn="mvadd">'+L('Aggiungi','ضيف')+'</button></details>')+'</div>'+
   '<div class="tn-c tn-big"><h3>🪙 '+L('Conta i contanti adesso','عِدّ الكاش دلوقتي')+'</h3><small>'+L('Prima si conta, poi si vede il risultato.','بتعدّ الأول، وبعدها النتيجة تظهر.')+'</small><input id="tnCounted" aria-label="'+L('Contanti contati','الكاش المعدود')+'" value="'+E(S.counted)+'" autocomplete="off" inputmode="decimal" placeholder="0,00"'+dis+'>'+
   (lock?'':'<button type="button" class="tn-sec" data-tn="dn" aria-expanded="'+!!S.dn+'">'+(S.dn?'▴ '+L('Chiudi il conta-soldi','اقفل العدّاد'):'💶 '+L('Conta per banconote e monete','عِدّ بالورق والفكة'))+'</button>'+(S.dn?denHtml():''))+
   '<div style="margin-top:10px">'+(lock?'<button type="button" class="tn-sec" data-tn="back">✏️ '+L('Correggi / riconta','عدّل أو عِدّ تاني')+'</button>':'<button type="button" class="tn-go" data-tn="reveal">👁️ '+L('Mostra il risultato','وريني النتيجة')+'</button>')+'</div></div>';
  if(lock&&S.res&&blind()){
   h+='<div class="tn-c">🙈 '+L('Conteggio registrato. Il risultato non è visibile.','العد اتسجل. النتيجة مش ظاهرة.')+'</div>'+pendHtml(S.res.pend,S.res.pendTotal)+
    '<div class="tn-c"><label for="tnNotes">📝 '+L('Note di consegna','ملاحظات التسليم')+'</label><textarea id="tnNotes" rows="3" maxlength="800">'+E(S.notes)+'</textarea></div>'+
    '<button type="button" class="tn-go" data-tn="save">✅ '+L('Conferma la consegna','تأكيد التسليم')+'</button><div style="height:9px"></div>';
  }else if(lock&&S.res){
   var c=S.res,f=S.form;
   h+='<div class="tn-diff'+dcls(c.diff)+'">'+dtxt(c.diff)+'</div>';
   if(c.full)h+='<div class="tn-warn">⚠️ '+L('Troppi ordini: il conto può essere incompleto.','عدد الطلبات كبير: قد يكون الحساب ناقصاً.')+'</div>';
   h+='<div class="tn-c"><h3>💵 '+L('Cassetto contanti','درج الكاش')+'</h3>'+line(L('Fondo iniziale','كان في الأول'),eur(f.float))+line('＋ '+L('Contanti incassati','كاش اتقبض')+' ('+c.cash.length+')',eur(c.cashIn))+line((c.out<0?'＋ ':'－ ')+L('Uscite ed entrate','اللي طلع ودخل'),eur(Math.abs(c.out)))+line('= '+L('Atteso nel cassetto','المفروض في الدرج'),eur(c.expected),'t')+line(L('Contato','اللي عدّيته'),eur(f.counted))+
    (late(c).length?'<div class="tn-warn" style="margin:8px 0 0">⚠️ '+late(c).length+' '+L('ordini contati come incassati ma il loro orario non è ancora arrivato','طلبات محسوبة كاش ووقتها لسه ما جاش')+' ('+eur(sum(late(c)))+'). '+L('Controlla che siano davvero pagati.','تأكد إنها اتدفعت فعلاً.')+'</div>':'')+
    '<details'+(late(c).length?' open':'')+'><summary>'+L('Ordini contati in contanti','الأوردرات اللي دخلت كاش')+'</summary>'+late(c).concat(c.cash.filter(function(x){return !x.later})).map(paidLine).join('')+'</details></div>'+
    cardHtml(c)+
    '<div class="tn-c"><h3>📊 '+L('Vendite del turno','بيع الوردية')+'</h3>'+line(L('Totale (tutti i metodi)','الإجمالي (كل الطرق)'),eur(c.sales),'t')+line('📲 App Delivery',eur(c.app))+'</div>'+
    pendHtml(c.pend,c.pendTotal)+
    '<div class="tn-c"><label for="tnNotes">📝 '+L('Note di consegna','ملاحظات التسليم')+'</label><textarea id="tnNotes" rows="3" maxlength="800">'+E(S.notes)+'</textarea></div>'+
    '<button type="button" class="tn-go" data-tn="save">✅ '+L('Conferma la consegna','تأكيد التسليم')+'</button><div style="height:9px"></div>';
  }
  h+=blind()?'':histHtml();
  var was=$('tnHist')&&$('tnHist').open;
  shell(h);
  if(was)$('tnHist').open=true;
  $('tnOv').scrollTop=top;
 }
 function readForm(){
  var f={shift:S.shift,from:S.from.trim(),to:S.to.trim(),float:num(S.float),counted:num(S.counted),moves:S.moves};
  if(!f.from||!f.to){alert(L('Scrivi il nome di chi consegna e di chi riceve.','اكتب اسم المُسلِّم والمُستلِم.'));return null}
  if(f.float===null){alert(L('Scrivi il fondo cassa a inizio turno (anche 0).','اكتب فكة أول الوردية (ولو صفر).'));return null}
  if(f.counted===null){alert(L('Conta il cassetto e scrivi l’importo.','عُدّ الدرج واكتب المبلغ.'));return null}
  return f;
 }
 async function calcNow(f){
  var hist=await history(),act=active(hist),data=await fetchOrders(act[0]||null);
  return {hist:hist,res:compute(data,hist,f)};
 }
 var busy=false;
 async function reveal(){
  var st=S,f=readForm();if(!f||busy)return;
  if($('tnMvA')&&$('tnMvA').value.trim()){alert(L('Hai scritto un’uscita ma non l’hai aggiunta: premi «Aggiungi uscita».','كتبت مصروفاً ولم تضفه: اضغط «إضافة مصروف».'));return}
  if(!navigator.onLine){alert(L('Serve la connessione.','يلزم إنترنت.'));return}
  busy=true;
  try{
   var r=await calcNow(f);if(S!==st)return;
   S.hist=r.hist;S.res=r.res;S.form=f;S.step=2;
   if(S.first===null)S.first=f.counted;
   keep();paint();
  }catch(e){alert(L('Calcolo non riuscito, riprova.','تعذّر الحساب، حاول ثانية.')+'\n'+String(e&&e.message||e).slice(0,140))}
  finally{busy=false}
 }
 async function save(){
  var st=S;if(!st||st.step!==2||busy)return;
  if(!navigator.onLine){alert(L('Serve la connessione.','يلزم إنترنت.'));return}
  busy=true;
  try{
   var f=st.form,r=await calcNow(f);if(S!==st)return;
   var c=r.res,old=st.res;
   if(c.prevId!==old.prevId||c.expected!==old.expected||c.pendTotal!==old.pendTotal||c.cash.length!==old.cash.length||c.card!==old.card||c.cards.length!==old.cards.length){
    st.hist=r.hist;st.res=c;paint();
    alert(L('Nel frattempo i dati sono cambiati. Controlla di nuovo e conferma.','تغيّرت البيانات في الأثناء. راجع النتيجة ثم أكّد.'));return;
   }
   var same=active(r.hist).some(function(h){return h.day===bizDay()&&h.shift===f.shift});
   var q=(same?L('Esiste già una consegna per questo turno. ','يوجد تسليم مسجّل لهذه الوردية. '):'')+L('Confermare la consegna da ','تأكيد التسليم من ')+f.from+L(' a ',' إلى ')+f.to+' · '+eur(f.counted)+' ?\n'+(late(c).concat(lateCard(c)).length?'⚠️ '+late(c).concat(lateCard(c)).length+L(' ordini contati prima del loro orario (',' طلبات محسوبة قبل وقتها (')+late(c).concat(lateCard(c)).map(function(x){return '#'+x.id+(x.time?' '+x.time:'')}).join(', ')+').\n':'')+L('Dopo non si può modificare.','بعدها مش هينفع يتعدّل.');
   if(!confirm(q))return;
   var notes=String(st.notes||'').trim();
   if(st.first!==null&&Math.abs(st.first-f.counted)>=0.005)notes=('⚠️ Primo conteggio: '+eur(st.first)+(notes?' — '+notes:''));
   var rec={day:bizDay(),shift:f.shift,from_name:f.from,to_name:f.to,float_start:f.float,cash_in:c.cashIn,cash_out:c.out,expected_cash:c.expected,counted_cash:f.counted,
    sales_total:c.sales,card_total:c.card,app_total:c.app,pending_total:c.pendTotal,counted_ids:c.cash.map(function(x){return x.id}).concat(c.cards.map(function(x){return 'c:'+x.id})),
    pending:c.pend.map(function(x){return {id:x.id,name:x.name,day:x.day,time:x.time,total:x.total,method:x.method,type:x.type,status:x.status,future:x.future,evening:x.evening,later:x.later}}),
    moves:f.moves,notes:notes.slice(0,1000)};
   var ins=await sb.from('shift_handovers').insert(rec).select().single();
   if(ins.error)throw ins.error;
   ls(DK,null);
   st.hist=[ins.data].concat(r.hist);
   st.step=1;st.res=null;st.first=null;st.moves=[];st.den=null;st.dn=0;st.counted='';st.notes='';st.float=String(f.counted).replace('.',',');st.from=f.to;st.to='';st.shift=f.shift==='mattina'?'sera':'mattina';
   var saved=ins.data;
   shell('<div class="tn-diff">✅ '+L('Consegna salvata','تم حفظ التسليم')+'</div><div class="tn-c">'+E(saved.from_name)+' → '+E(saved.to_name)+'<br>'+line(L('Contanti consegnati','الكاش المُسلَّم'),eur(saved.counted_cash))+(blind()?'':line(L('Differenza','الفرق'),dtxt(Number(saved.difference))))+line(L('Non pagati riportati','غير مدفوع مُرحَّل'),(saved.pending||[]).length+' · '+eur(saved.pending_total))+'</div>'+(blind()?'':'<button type="button" class="tn-go" data-tn="print" data-id="'+saved.id+'">🖨️ '+L('Stampa la ricevuta','طباعة الإيصال')+'</button>')+'<button type="button" class="tn-sec" data-tn="reload">🗂️ '+L('Registro','السجل')+'</button>');
  }catch(e){alert(L('NON salvato. Controlla la connessione e riprova.','لم يُحفظ. تأكد من الإنترنت وحاول ثانية.')+'\n'+String(e&&e.message||e).slice(0,140))}
  finally{busy=false}
 }
 async function voidIt(id){
  var st=S,h=(st.hist||[]).filter(function(x){return x.id===id})[0];if(!h||busy)return;
  var who=prompt(L('Annullare questa consegna? Resta nel registro come annullata. Scrivi il tuo nome:','إلغاء هذا التسليم؟ يبقى في السجل مشطوباً. اكتب اسمك:'));
  if(!who||!who.trim())return;
  busy=true;
  try{
   var cur=await history();var last=active(cur)[0];
   if(!last||last.id!==id){alert(L('Si può annullare solo l’ultima consegna.','يمكن إلغاء آخر تسليم فقط.'))}
   else{
    var r=await sb.from('shift_handovers').insert({day:h.day,shift:h.shift,from_name:who.trim().slice(0,40),to_name:'—',expected_cash:0,counted_cash:0,voids_id:id,notes:'Annullamento'});
    if(r.error)throw r.error;cur=await history();
   }
   if(S===st){ls(DK,null);await open();var d=$('tnHist');if(d)d.open=true}
  }catch(e){alert(L('Non riuscito, riprova.','تعذّر، حاول ثانية.'))}
  finally{busy=false}
 }
 function print(id){
  var h=(S&&S.hist||[]).filter(function(x){return x.id===id})[0];if(!h)return;
  var Li=function(a,b,s){var t=s?'strong':'span';return '<div class="rc-item"><div class="rc-item-top"><span>'+a+'</span><'+t+'>'+b+'</'+t+'></div></div>'};
  var Hd=function(t){return '<div class="rc-item" style="background:#f2f4f7;font-weight:900;text-align:center">'+t+'</div>'};
  var brand='';try{brand=window.bpBrandName()}catch(e){}
  var pend=h.pending||[];
  var html='<div class="receipt-card"><div class="rc-header"><div class="rc-brand">'+E(brand||'PIZZERIA')+'</div><div class="rc-sub">PASSAGGIO CONSEGNE'+(((S.hist||[]).some(function(x){return x.voids_id===h.id}))?' · ANNULLATA':'')+'</div></div>'+
   '<div class="rc-customer-box"><div><strong>Data:</strong> '+dm(h.day)+' '+hm(h.created_at)+'</div><div><strong>Turno:</strong> '+(h.shift==='sera'?'Sera':'Mattina')+'</div><div><strong>Consegna:</strong> '+E(h.from_name)+'</div><div><strong>Riceve:</strong> '+E(h.to_name)+'</div></div>'+
   '<div class="rc-items-section">'+Hd('CASSETTO CONTANTI')+Li('Fondo iniziale',eur(h.float_start))+Li('+ Contanti incassati',eur(h.cash_in))+Li('- Spese e prelievi',eur(h.cash_out))+(h.moves||[]).map(function(m){return Li('  '+E(m.reason),(m.type==='in'?'+ ':'')+eur(m.amount))}).join('')+Li('= Atteso',eur(h.expected_cash),true)+Li('Contato',eur(h.counted_cash),true)+Li('Differenza',eur(h.difference),true)+
   Hd('VENDITE DEL TURNO')+Li('Totale',eur(h.sales_total))+Li('Carta incassata',eur(h.card_total))+Li('App Delivery',eur(h.app_total))+
   Hd('NON PAGATI ('+pend.length+')')+pend.map(function(x){var k=bpPayKind(x.method);return Li('#'+x.id+' '+(k==='card'?'[CARTA] ':k==='due'?'[DA PAGARE] ':'[CONTANTI] ')+E(x.name)+(x.future||x.day!==h.day?' '+dm(x.day):'')+(x.time?' '+E(x.time):''),eur(x.total))}).join('')+'</div>'+
   '<div class="rc-total-bar"><span class="rc-tot-label">DA INCASSARE</span><span class="rc-tot-val">'+eur(h.pending_total)+'</span></div>'+
   (h.notes?'<div class="rc-customer-box"><strong>Note:</strong> '+E(h.notes)+'</div>':'')+
   '<div class="rc-customer-box" style="margin-top:14px"><div>Firma consegna: ______________</div></div><div class="rc-customer-box"><div>Firma ricevente: ______________</div></div></div>';
  close();
  try{if(window.bpReportMode)bpReportMode()}catch(e){}
  el('receiptContainer').innerHTML=html;el('detailsModal').classList.remove('hidden');
 }
 var MAP={tnShift:'shift',tnFrom:'from',tnTo:'to',tnFloat:'float',tnCounted:'counted',tnNotes:'notes'};
 function onInput(e){var k=S&&e.target&&MAP[e.target.id];if(!k)return;S[k]=e.target.value;if(k!=='notes')keep()}
 document.addEventListener('input',onInput,true);document.addEventListener('change',onInput,true);
 document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('#tnOv [data-tn]');if(!t)return;
  e.preventDefault();var a=t.getAttribute('data-tn');
  if(a==='close')close();
  else if(a==='reload')open();
  else if(a==='reveal')reveal();
  else if(a==='shift'){S.shift=t.getAttribute('data-v');keep();paint()}
  else if(a==='who'){S[t.getAttribute('data-k')]=t.getAttribute('data-v');keep();paint()}
  else if(a==='dn'){S.dn=!S.dn;paint()}
  else if(a==='den'){var dk=t.getAttribute('data-k'),dd=S.den=S.den||{};dd[dk]=Math.max(0,(dd[dk]||0)+ +t.getAttribute('data-d'));S.counted=denTot()?denTot().toFixed(2).replace('.',','):'';keep();paint()}
  else if(a==='box'){S.moves=S.moves.concat(boxMoves().map(function(m){return {type:m.type==='versamento'?'in':m.type==='prelievo'?'prel':'spesa',amount:r2(m.amount),reason:(String(m.reason||'')+(m.note?' · '+m.note:'')).slice(0,80),cs:m.id}}));keep();paint()}
  else if(a==='back'){S.step=1;S.res=null;paint()}
  else if(a==='save')save();
  else if(a==='mvadd'){var am=num($('tnMvA').value),why=$('tnMvR').value.trim();if(!am||!why){alert(L('Servono importo e motivo.','يلزم المبلغ والسبب.'));return}S.moves=S.moves.concat([{type:$('tnMvT').value,amount:am,reason:why}]);keep();paint()}
  else if(a==='mvdel'){S.moves=S.moves.filter(function(m,i){return i!==+t.getAttribute('data-i')});keep();paint()}
  else if(a==='print')print(+t.getAttribute('data-id'));
  else if(a==='void')voidIt(+t.getAttribute('data-id'));
 },true);
 window.bpTurni={open:open,close:close,compute:compute,bizDay:bizDay};
 /* voce di menu: 'turni' apre la finestra senza cambiare scheda; ogni altra scheda la chiude */
 if(typeof bpAddTabLayer==='function')bpAddTabLayer(200,function(name,next){if(name==='turni'){open();return}close();return next(name)});
})();
