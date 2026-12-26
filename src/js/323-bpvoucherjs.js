
/* QR versione 2, correzione Q, modo byte (max 20 caratteri). Restituisce una matrice 25x25 di 0/1. */
function bpQr(text){
 var N=25, data=[], i, j;
 if(text.length>20)throw new Error('qr: testo troppo lungo');
 var bits=[];function put(v,n){for(var k=n-1;k>=0;k--)bits.push((v>>>k)&1)}
 put(4,4);put(text.length,8);for(i=0;i<text.length;i++)put(text.charCodeAt(i)&255,8);
 put(0,Math.min(4,176-bits.length));while(bits.length%8)bits.push(0);
 for(i=0;i<bits.length;i+=8){var b=0;for(j=0;j<8;j++)b=(b<<1)|bits[i+j];data.push(b)}
 for(i=0;data.length<22;i++)data.push(i%2?17:236);
 var EXP=[],LOG=[],x=1;for(i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=285}
 function mul(a,b){return a&&b?EXP[(LOG[a]+LOG[b])%255]:0}
 var gen=[1];for(i=0;i<22;i++){var g=gen.concat(0);for(j=0;j<gen.length;j++)g[j+1]^=mul(gen[j],EXP[i]);gen=g}
 var rem=data.concat(new Array(22).fill(0));
 for(i=0;i<22;i++){var f=rem[i];if(f)for(j=0;j<gen.length;j++)rem[i+j]^=mul(gen[j],f)}
 var all=data.concat(rem.slice(22));
 var m=[],fix=[];for(i=0;i<N;i++){m.push(new Array(N).fill(0));fix.push(new Array(N).fill(0))}
 function set(c,r,v){if(c>=0&&r>=0&&c<N&&r<N){m[r][c]=v?1:0;fix[r][c]=1}}
 function finder(cx,cy){for(var dy=-4;dy<=4;dy++)for(var dx=-4;dx<=4;dx++){var d=Math.max(Math.abs(dx),Math.abs(dy));set(cx+dx,cy+dy,d!==2&&d!==4)}}
 for(i=0;i<N;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 finder(3,3);finder(N-4,3);finder(3,N-4);
 for(var ay=-2;ay<=2;ay++)for(var ax=-2;ax<=2;ax++)set(18+ax,18+ay,Math.max(Math.abs(ax),Math.abs(ay))!==1);
 function format(mask){
  var d=(3<<3)|mask,r=d,k;for(k=0;k<10;k++)r=(r<<1)^((r>>>9)*0x537);
  var v=((d<<10)|r)^0x5412,bit=function(n){return (v>>>n)&1};
  for(k=0;k<=5;k++)set(8,k,bit(k));set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));for(k=9;k<15;k++)set(14-k,8,bit(k));
  for(k=0;k<8;k++)set(N-1-k,8,bit(k));for(k=8;k<15;k++)set(8,N-15+k,bit(k));set(8,N-8,1);
 }
 format(0);
 var idx=0;
 for(var right=N-1;right>=1;right-=2){
  if(right===6)right=5;
  for(var vert=0;vert<N;vert++)for(j=0;j<2;j++){
   var cx=right-j,up=((right+1)&2)===0,cy=up?N-1-vert:vert;
   if(!fix[cy][cx]){m[cy][cx]=idx<all.length*8?(all[idx>>>3]>>>(7-(idx&7)))&1:0;idx++}
  }
 }
 var MASK=[function(c,r){return (c+r)%2===0},function(c,r){return r%2===0},function(c){return c%3===0},function(c,r){return (c+r)%3===0}];
 var mk=2;
 for(var r=0;r<N;r++)for(var c=0;c<N;c++)if(!fix[r][c]&&MASK[mk](c,r))m[r][c]^=1;
 format(mk);
 return m;
}
/* b38.23: buoni e regali (tabelle vouchers / voucher_redemptions / voucher_settings, sql/vouchers_01.sql).
   Indipendente dalla fedelta'. Lo sconto usa il campo «Sconto manuale» con motivo «Voucher BP-XXXXXX»;
   l'uso viene registrato dal server dopo il salvataggio dell'ordine. */
try{(function(){
 if(window.bpVoucher) return;
 var ready=false, applied=null, shownKey='', boxList=[], boxPhone='', channel=null, byOrder={}, cfg=null, scanStop=null, listRows=[], listFilter='active';
 var ALPHA='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
 function L(it,ar){return window.bpL?window.bpL(it,ar):it}
 function $(i){return document.getElementById(i)}
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function key(p){if(window.bpPlatPhone&&bpPlatPhone(p))return '';return String(p||'').replace(/\D+/g,'').replace(/^(00)?39(\d{9,10})$/,'$2')}
 function allowed(){return (window.BP_ROLE==='manager'||window.BP_ROLE==='cashier')&&typeof sb!=='undefined'&&!!sb}
 function num(v){var n=parseFloat(String(v==null?'':v).replace(',','.'));return isNaN(n)?0:n}
 function r2(n){return Math.round(n*100)/100}
 function money(n){return Number(n||0).toFixed(2).replace(/\.00$/,'').replace('.',',')+' €'}
 function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
 function today(){return iso(new Date())}
 function itDate(s){return s?s.split('-').reverse().join('/'):''}
 function brand(){try{return window.bpBrandName()}catch(e){return 'Pizzeria'}}
 function city(){try{return window.bpCity()}catch(e){return ''}}
 function toast(t){var x=$('bpVToast');if(x)x.remove();x=document.createElement('div');x.id='bpVToast';x.setAttribute('data-noar','1');x.textContent=t;document.body.appendChild(x);setTimeout(function(){x.remove()},5000)}
 function vLabel(v){return v.discount_type==='percent'?Number(v.value)+'%':money(v.value)}
 function state(v){
  if(v.status!=='active')return 'void';
  if(v.uses_count>=v.max_uses)return 'used';
  if(v.valid_until&&today()>v.valid_until)return 'expired';
  if(v.valid_from&&today()<v.valid_from)return 'future';
  return 'active';
 }
 var STATE={active:['Attivo','فعّال'],used:['USATO','تم استخدامه'],expired:['Scaduto','منتهي'],void:['Annullato','ملغي'],future:['Non ancora valido','لم يبدأ بعد']};
 function useText(v){return L('usato '+v.uses_count+'/'+v.max_uses+' · restano '+Math.max(0,v.max_uses-v.uses_count),'استُخدم '+v.uses_count+' من '+v.max_uses+' · المتبقي '+Math.max(0,v.max_uses-v.uses_count))}
 var ERR={NOT_FOUND:['Codice inesistente','الكود غير موجود'],VOID:['Buono annullato','الكود ملغي'],NOT_YET:['Non ancora valido','لم يبدأ بعد'],EXPIRED:['Buono scaduto','الكود منتهي'],USED_UP:['Buono già usato','الكود مستخدم بالكامل'],SAME_ORDER:['Vale dal prossimo ordine','صالح من الطلب القادم'],WRONG_PHONE:['Buono di un altro cliente','الكود لعميل آخر'],MIN_ORDER:['Ordine sotto il minimo','الطلب أقل من الحد الأدنى'],AMOUNT:['Importo non valido','قيمة الخصم غير صحيحة'],NO_LINE:['Sconto non trovato nell’ordine','لا يوجد سطر الخصم في الطلب'],ORDER_CANCELLED:['Ordine annullato','الطلب ملغي'],NO_ORDER:['Ordine non trovato','الطلب غير موجود']};
 function errText(e){var t=ERR[e];return t?L(t[0],t[1]):e}
 function check(){
  if(ready)return Promise.resolve(true);
  if(!allowed()||!navigator.onLine)return Promise.resolve(false);
  return sb.from('vouchers').select('id').limit(1).then(function(r){ready=!r.error;if(ready)start();return ready},function(){return false});
 }

 /* ================= modelli ================= */
 function easter(y){var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da)}
 /* when: [mese,giorno] fisso · {e:n} giorni da Pasqua · 'mamma' = 2a domenica di maggio */
 function dateFor(when,y){
  if(!when)return null;
  if(when==='mamma'){var d=new Date(y,4,1);return new Date(y,4,1+((7-d.getDay())%7)+7)}
  if(when.e!=null){var p=easter(y);return new Date(p.getFullYear(),p.getMonth(),p.getDate()+when.e)}
  return new Date(y,when[0]-1,when[1]);
 }
 function nextDate(when){if(!when)return null;var n=new Date();n.setHours(0,0,0,0);var d=dateFor(when,n.getFullYear());return d<n?dateFor(when,n.getFullYear()+1):d}
 var TERMS='Valido fino al {scadenza}, per {usi}. Ordine minimo {min}. Non cumulabile con altre offerte, non convertibile in denaro.';
 function T(id,cat,icon,th,when,title,gift,invite,o){return Object.assign({id:id,cat:cat,icon:icon,th:th,when:when,title:title,gift:gift,invite:invite,terms:TERMS},o||{})}
 var TEMPLATES=[
  T('vigilia','it','🎄','gold',[12,24],'Buona Vigilia!','Il nostro regalo per te: {valore} di sconto','Festeggia con noi: ti aspettiamo per il prossimo ordine.'),
  T('natale','it','🎅','festa',[12,25],'Buon Natale!','Sotto l’albero c’è {valore} di sconto per te','Che sia una festa piena di gusto: torna presto a trovarci.'),
  T('sansilvestro','it','🥂','gold',[12,31],'Buon San Silvestro!','Brindiamo insieme: {valore} di sconto','Chiudi l’anno con il tuo sapore preferito.'),
  T('annonuovo','it','🎆','gold',[1,1],'Felice Anno Nuovo!','Per iniziare bene: {valore} di sconto','Il primo regalo dell’anno ti aspetta al prossimo ordine.'),
  T('befana','it','🧦','festa',[1,6],'La Befana vien di notte…','Nella calza trovi {valore} di sconto','Passa a ritirare la tua dolce sorpresa.'),
  T('sanvalentino','it','❤️','elegante',[2,14],'Buon San Valentino','Una serata per due: {valore} di sconto','Ordinate insieme, al resto pensiamo noi.',{c1:'#5b0a24',c2:'#f4b6c2'}),
  T('carnevale','it','🎭','festa',{e:-47},'È Carnevale!','Ogni pizza vale: {valore} di sconto','Coriandoli, risate e una pizza calda: ti aspettiamo.'),
  T('donna','it','🌼','elegante',[3,8],'Buona Festa della Donna','Un pensiero per te: {valore} di sconto','Regalati un momento di gusto.',{c1:'#4a3b00',c2:'#ffd94a'}),
  T('papa','it','👔','elegante',[3,19],'Auguri, papà!','Per il numero uno: {valore} di sconto','La sua pizza preferita lo aspetta.'),
  T('pasqua','it','🐣','stagione',{e:0},'Buona Pasqua!','Nell’uovo c’è {valore} di sconto','Celebra la primavera con noi.'),
  T('mamma','it','💐','elegante','mamma','Auguri, mamma!','Stasera non si cucina: {valore} di sconto','Portala a tavola, alla pizza pensiamo noi.',{c1:'#4b1d52',c2:'#f2b8e0'}),
  T('liberazione','it','🇮🇹','stagione',[4,25],'Buon 25 Aprile','Festeggia con {valore} di sconto','Ti aspettiamo per il prossimo ordine.'),
  T('lavoro','it','🛠️','stagione',[5,1],'Buon Primo Maggio','Meritato riposo: {valore} di sconto','Oggi cuciniamo noi.'),
  T('repubblica','it','🇮🇹','gold',[6,2],'Buona Festa della Repubblica','Un brindisi tricolore: {valore} di sconto','Vieni a trovarci per la festa.'),
  T('ferragosto','it','🌞','stagione',[8,15],'Buon Ferragosto!','Estate di gusto: {valore} di sconto','Niente forno a casa: ci pensiamo noi.',{c1:'#073b4c',c2:'#ffb703',c3:'#ffffff'}),
  T('halloween','it','🎃','festa',[10,31],'Dolcetto o pizzetta?','Per te nessuno scherzetto: {valore} di sconto','Passa… se hai coraggio!',{c1:'#1d1128',c2:'#ff7a00'}),
  T('immacolata','it','✨','gold',[12,8],'Buona Immacolata','Si accendono le feste: {valore} di sconto','Inizia con noi il periodo più bello.'),
  T('sanbassiano','local','⛪','gold',[1,19],'Buon San Bassiano!','Per la festa del patrono: {valore} di sconto','{citta} festeggia, e noi con lei: ti aspettiamo.'),
  T('carnevaleludevegino','local','🎊','festa',{e:-47},'Carnevale Ludevegino','Maschera e fame: {valore} di sconto','Dopo la sfilata, la pizza è da noi.'),
  T('festapaese','local','🏘️','stagione',null,'Festa di paese a {citta}','Festeggiamo insieme: {valore} di sconto','Ti aspettiamo nel cuore di {citta}.'),
  T('scuse_ritardo','comp','🙏','elegante',null,'Ci scusiamo per l’attesa','La prossima volta offriamo noi {valore}','Vogliamo farci perdonare: ti aspettiamo.',{type:'amount',value:5}),
  T('scuse_errore','comp','🤝','elegante',null,'Abbiamo sbagliato, rimediamo','Per te {valore} sul prossimo ordine','Grazie per avercelo detto: dacci un’altra occasione.',{type:'percent',value:20}),
  T('scuse_qualita','comp','🍕','gold',null,'La tua pizza deve essere perfetta','Rifacciamo pace con {valore} di sconto','La prossima sarà come piace a te.',{type:'percent',value:30}),
  T('vip','vip','👑','gold',null,'Per un cliente speciale','Riservato a te: {valore} di sconto','Grazie di sceglierci sempre.',{type:'percent',value:15}),
  T('compleanno','vip','🎂','festa',null,'Tanti auguri!','Il nostro regalo di compleanno: {valore}','Festeggia con noi il tuo giorno.',{type:'amount',value:10}),
  T('bentornato','vip','👋','stagione',null,'Ci sei mancato!','Bentornato: {valore} di sconto','È da un po’ che non ci vediamo: torna a trovarci.'),
  T('libero','vip','🎁','gold',null,'Un regalo per te','{valore} di sconto','Ti aspettiamo per il prossimo ordine.')
 ];
 var CATS={it:['🇮🇹 Feste italiane','أعياد إيطاليا'],local:['🏘️ Eventi locali','مناسبات محلية'],comp:['🙏 Scuse e reclami','تعويض الشكاوى'],vip:['👑 Clienti speciali','عملاء مميزون']};
 var THEMES={gold:{it:'Oro',ar:'ذهبي فاخر',c1:'#15110a',c2:'#d9b25f',c3:'#fff7e6'},festa:{it:'Festa',ar:'احتفالي',c1:'#9b1022',c2:'#ffd23f',c3:'#ffffff'},elegante:{it:'Elegante',ar:'أنيق',c1:'#0f2a22',c2:'#c9d8c5',c3:'#fbfaf6'},stagione:{it:'Stagione',ar:'موسمي',c1:'#f6efe2',c2:'#b4532a',c3:'#2c2118'}};

 function settings(){
  var def={type:'percent',value:10,min:0,uses:1,days:60,theme:'',bind:false};
  var c=cfg||{};return {def:Object.assign(def,c.defaults||{}),events:(c.events&&c.events.list)||[],saved:(c.templates&&c.templates.list)||[]};
 }
 function loadCfg(){
  return sb.from('voucher_settings').select('key,data').then(function(r){if(r.data){cfg={};r.data.forEach(function(x){cfg[x.key]=x.data})}return settings()},function(){return settings()});
 }
 function saveCfg(k,data){
  return sb.from('voucher_settings').upsert({key:k,data:data,updated_at:new Date().toISOString()}).select('key').then(function(r){
   if(r.error||!r.data||!r.data.length){toast(L('Non salvato (solo responsabile).','لم يتم الحفظ (للمدير فقط).'));return false}
   cfg=cfg||{};cfg[k]=data;toast('✅ '+L('Salvato','تم الحفظ'));return true});
 }
 function allTemplates(){
  var s=settings();
  var ev=s.events.map(function(e){return T('ev_'+e.id,'local','📅','stagione',[e.m,e.d],e.name,'Festeggiamo insieme: {valore} di sconto','Ti aspettiamo per «'+e.name+'».')});
  return TEMPLATES.concat(ev,s.saved);
 }

 /* ================= biglietto ================= */
 function fill(txt,f){
  return String(txt||'').replace(/\{valore\}/g,f.discount_type==='percent'?num(f.value)+'%':money(f.value))
   .replace(/\{min\}/g,num(f.min_order)>0?money(f.min_order):'nessuno')
   .replace(/\{usi\}/g,f.max_uses>1?f.max_uses+' utilizzi':'un solo utilizzo')
   .replace(/\{scadenza\}/g,f.valid_until?itDate(f.valid_until):'esaurimento')
   .replace(/\{citta\}/g,city()||'paese').replace(/\{nome\}/g,f.customer_name||'');
 }
 function drawQr(x,code,px,py,size){
  var m=bpQr('BPV:'+code),n=m.length,q=4,u=Math.floor(size/(n+q*2)),s=u*(n+q*2);
  x.fillStyle='#fff';x.fillRect(px+(size-s)/2,py+(size-s)/2,s,s);x.fillStyle='#000';
  for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(m[r][c])x.fillRect(px+(size-s)/2+(c+q)*u,py+(size-s)/2+(r+q)*u,u,u);
 }
 function wrap(x,text,cx,y,max,lh){
  var words=String(text).split(/\s+/),line='';
  words.forEach(function(w){var t=line?line+' '+w:w;if(x.measureText(t).width>max&&line){x.fillText(line,cx,y);y+=lh;line=w}else line=t});
  if(line){x.fillText(line,cx,y);y+=lh}
  return y;
 }
 function drawCard(cv,v){
  if(v.design&&v.design.art&&ART&&ART[v.design.art])return drawArt(cv,v);
  var d=v.design||{},th=THEMES[d.th]||THEMES.gold,c1=d.c1||th.c1,c2=d.c2||th.c2,c3=d.c3||th.c3,orn=d.orn||'🎁';
  var W=1080,H=1350,x=cv.getContext('2d');cv.width=W;cv.height=H;
  x.direction='ltr';x.textAlign='center';x.textBaseline='alphabetic';
  x.fillStyle=c1;x.fillRect(0,0,W,H);
  if(d.th==='festa'){for(var i=0;i<130;i++){var px=(i*397)%W,py=(i*769)%H;x.fillStyle=[c2,c3,'#37c871','#4cc9f0'][i%4];x.globalAlpha=.55;x.save();x.translate(px,py);x.rotate(i);x.fillRect(-9,-4,18,8);x.restore()}x.globalAlpha=1}
  else if(d.th==='stagione'){x.fillStyle=c2;x.globalAlpha=.16;[[0,0,360],[W,H,420],[W,160,150]].forEach(function(p){x.beginPath();x.arc(p[0],p[1],p[2],0,7);x.fill()});x.globalAlpha=1}
  x.strokeStyle=c2;x.lineWidth=d.th==='elegante'?3:8;x.strokeRect(36,36,W-72,H-72);
  if(d.th==='gold'||d.th==='elegante'){x.lineWidth=2;x.strokeRect(58,58,W-116,H-116)}
  var serif=d.th==='festa'?'system-ui, sans-serif':'Georgia, serif';
  x.fillStyle=c2;x.font='700 40px '+serif;x.fillText((brand()+(city()?' · '+city():'')).toUpperCase(),W/2,140);
  x.font='96px system-ui';x.fillStyle=c3;x.fillText(orn,W/2,270);
  x.font='700 70px '+serif;var y=wrap(x,fill(d.title,v),W/2,370,W-180,80);
  x.fillStyle=c2;x.font='900 190px '+serif;x.fillText(v.discount_type==='percent'?num(v.value)+'%':money(v.value),W/2,y+170);y+=250;
  x.fillStyle=c3;x.font='600 42px '+serif;y=wrap(x,fill(d.gift,v),W/2,y,W-200,52);
  if(v.customer_name){x.fillStyle=c2;x.font='italic 38px '+serif;y=wrap(x,'Per '+v.customer_name,W/2,y+8,W-200,46)}
  /* la parte bassa si misura prima: condizioni e invito restano sempre dentro la cornice */
  var terms=fill(d.terms,v),invite=fill(d.invite,v);
  x.font='24px system-ui';var tl=lines(x,terms,W-210);
  x.font='italic 32px '+serif;var il=lines(x,invite,W-200);
  var ty=H-82-(tl.length-1)*30, iy=ty-40-(il.length-1)*40, cy=iy-52;
  var qs=Math.max(200,Math.min(280,cy-64-(y+6))), qy=cy-60-qs;
  drawQr(x,v.code||'BP-000000',W/2-qs/2,qy,qs);
  x.fillStyle=c3;x.font='900 52px monospace';x.fillText(v.code||'BP-••••••',W/2,cy);
  x.font='italic 32px '+serif;il.forEach(function(t,i){x.fillText(t,W/2,iy+i*40)});
  x.globalAlpha=.85;x.font='24px system-ui';tl.forEach(function(t,i){x.fillText(t,W/2,ty+i*30)});x.globalAlpha=1;
 }
 function lines(x,text,max){
  var out=[],line='';
  String(text).split(/\s+/).forEach(function(w){var t=line?line+' '+w:w;if(x.measureText(t).width>max&&line){out.push(line);line=w}else line=t});
  if(line)out.push(line);return out;
 }
 async function cardBlob(v){if(v.design&&v.design.art)await loadArt();var c=document.createElement('canvas');drawCard(c,v);return new Promise(function(res){c.toBlob(res,'image/png')})}
 async function share(v){
  var b=await cardBlob(v),f=new File([b],v.code+'.png',{type:'image/png'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]}))return await navigator.share({files:[f],text:fill(v.design&&v.design.gift,v)+' · '+(v.design&&v.design.art?'Codice: '+v.code.slice(3):v.code)})}catch(e){if(e&&e.name==='AbortError')return}
  download(v);
 }
 async function download(v){var u=URL.createObjectURL(await cardBlob(v)),a=document.createElement('a');a.href=u;a.download=v.code+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)}
 function printCard(v){
  var c=document.createElement('canvas');drawCard(c,v);
  var w=window.open('','_blank');if(!w)return toast(L('Popup bloccato: usa Scarica.','المتصفح منع النافذة: استخدم التنزيل.'));
  w.document.write('<title>'+esc(v.code)+'</title><style>@page{margin:8mm}body{margin:0;text-align:center}img{max-width:100%;max-height:98vh}</style><img src="'+c.toDataURL('image/png')+'" onload="setTimeout(function(){print()},200)">');w.document.close();
 }

 /* ================= grafiche del locale (config/brand/voucher-art.json) ================= */
 var ART=null, artImg={}, artP=null, ART_DIR='config/brand/';
 function loadArt(){
  if(artP)return artP;
  artP=fetch(ART_DIR+'voucher-art.json').then(function(r){if(!r.ok)throw new Error('no art');return r.json()}).then(function(j){
   var jobs=[];Object.keys(j).forEach(function(k){['img','base'].forEach(function(f){jobs.push(new Promise(function(res,rej){var im=new Image();im.onload=function(){artImg[j[k][f]]=im;res()};im.onerror=rej;im.src=ART_DIR+j[k][f]}))})});
   return Promise.all(jobs).then(function(){ART=j;return j});
  }).catch(function(){artP=null;return null});
  return artP;
 }
 var COND='"Roboto Condensed",sans-serif-condensed,"Archivo Narrow","Arial Narrow",Roboto,Arial,sans-serif', SANS='Roboto,"Helvetica Neue",Arial,sans-serif', GOLD='#d9b071';
 /* parti [testo, colore, peso] centrate; se non entrano si restringono */
 function parts(x,list,cx,y,size,max,fam){
  var w=0;list.forEach(function(p){x.font=(p[2]||400)+' '+size+'px '+(fam||SANS);p[3]=x.measureText(p[0]).width;w+=p[3]});
  var k=Math.min(1,max/w);x.save();x.translate(cx,y);x.scale(k,1);x.textAlign='left';var px=-w/2;
  list.forEach(function(p){x.font=(p[2]||400)+' '+size+'px '+(fam||SANS);x.fillStyle=p[1];x.fillText(p[0],px,0);px+=p[3]});x.restore();
 }
 function fit(x,text,cx,y,size,width,weight,color,fam){
  x.font=weight+' '+size+'px '+fam;x.fillStyle=color;x.textAlign='left';var w=x.measureText(text).width,k=Math.min(1.25,width/w);
  x.save();x.translate(cx-w*k/2,y);x.scale(k,1);x.fillText(text,0,0);x.restore();
 }
 function orig(x,im,b){x.drawImage(im,b[0],b[1],b[2]-b[0],b[3]-b[1],b[0],b[1],b[2]-b[0],b[3]-b[1])}
 var C128='212222,222122,222221,121223,121322,131222,122213,122312,132212,221213,221312,231212,112232,122132,122231,113222,123122,123221,223211,221132,221231,213212,223112,312131,311222,321122,321221,312212,322112,322211,212123,212321,232121,111323,131123,131321,112313,132113,132311,211313,231113,231311,112133,112331,132131,113123,113321,133121,313121,211331,231131,213113,213311,213131,311123,311321,331121,312113,312311,332111,314111,221411,431111,111224,111422,121124,121421,141122,141221,112214,112412,122114,122411,142112,142211,241211,221114,413111,241112,134111,111242,121142,121241,114212,124112,124211,411212,421112,421211,212141,214121,412121,111143,111341,131141,114113,114311,411113,411311,113141,114131,311141,411131,211412,211214,211232,2331112'.split(',');
 function code128(text){
  var v=[104],sum=104;for(var i=0;i<text.length;i++){var c=text.charCodeAt(i)-32;v.push(c);sum+=c*(i+1)}
  v.push(sum%103,106);return v.map(function(n){return C128[n]}).join('');
 }
 function bars(x,text,cx,y,maxW,h){
  var s=code128(text),mods=0,i;for(i=0;i<s.length;i++)mods+=+s[i];
  var u=Math.max(1,Math.floor(maxW/(mods+20))),px=Math.round(cx-mods*u/2);x.fillStyle='#000';
  for(i=0;i<s.length;i++){var w=s[i]*u;if(!(i%2))x.fillRect(px,y,w,h);px+=w}
 }
 function artLine(v){
  var minTxt=Number(num(v.min_order)).toFixed(2).replace(/\.00$/,'').replace('.',',')+'€';
  return [v.valid_until?'Valido fino al '+itDate(v.valid_until):'',num(v.min_order)>0?'spesa minima '+minTxt:'',v.max_uses>1?v.max_uses+' utilizzi':'una sola volta, non cumulabile'].filter(Boolean).join(' · ');
 }
 function drawArt(cv,v){
  var d=v.design,a=ART[d.art],x=cv.getContext('2d'),code=v.code?v.code.slice(3):'••••••';
  var note=String(d.note||'').trim(),W=a.w,H=a.h;
  var usesTxt=v.max_uses>1?'Valido '+v.max_uses+' volte, non cumulabile':'Valido una sola volta, non cumulabile';
  var val=v.discount_type==='percent'?num(v.value)+'%':Number(num(v.value)).toFixed(2).replace(/\.00$/,'').replace('.',',')+'€';
  var minTxt=Number(num(v.min_order)).toFixed(2).replace(/\.00$/,'').replace('.',',')+'€';
  var band=a.kind==='gift'?(d.bar?240:136)+(note?44:0):(note?64:0);
  cv.width=W;cv.height=H+band;x.direction='ltr';x.textBaseline='alphabetic';
  x.drawImage(artImg[a.base],0,0);
  var full=artImg[a.img],same=v.discount_type===a.def.type&&num(v.value)===a.def.value;
  if(a.kind==='flyer'){
   if(same)orig(x,full,a.pct);else fit(x,val,658,385,160,226,'900','#fff',COND);
   if(same)orig(x,full,a.line);else parts(x,[['Buono Sconto del '+val,GOLD,700],[' sul tuo prossimo ordine!','#fff']],424,598,32,722);
   if(v.valid_until===a.def.until)orig(x,full,a.date);
   else if(v.valid_until)parts(x,[['Valido fino ','#fff'],['al '+itDate(v.valid_until),GOLD,700]],424,661,33,600);
   if(num(v.min_order)===a.def.min)orig(x,full,a.min);
   else if(num(v.min_order)>0)parts(x,[['Su una spesa minima di ','#fff'],[minTxt,GOLD,700]],424,709,32,600);
   if(v.max_uses===1)orig(x,full,a.uses);else parts(x,[[usesTxt,GOLD]],424,838,31,520);
   if(d.bar){bars(x,v.code||'BP-000000',424,866,520,92);parts(x,[['CODICE: '+code,'#111']],424,999,36,500)}
   else{parts(x,[['CODICE','#555',700]],424,897,34,500);parts(x,[[code,'#111',900]],424,978,84,500)}
   if(note){x.fillStyle='#0e0d0c';x.fillRect(0,H,W,band);parts(x,[[note,GOLD,700]],W/2,H+42,30,W-60)}
  }else{
   if(same)orig(x,full,a.plaque);else fit(x,val,214,577,138,262,'900','#0d0a06','Georgia,"Noto Serif",serif');
   x.fillStyle='#110f0c';x.fillRect(0,H,W,band);x.fillStyle=GOLD;x.fillRect(40,H+6,W-80,3);
   parts(x,[['CODICE: ','#f3ddb4',400],[code,'#fff',900]],W/2,H+68,52,W-80);
   var bottom=String(d.line||'').trim()||artLine(v);   /* b38.85: riga sotto il codice modificabile (vuota = automatica) */
   parts(x,[[bottom,'#d8c29a']],W/2,H+112,28,W-80);
   if(d.bar){x.fillStyle='#fff';x.fillRect(W/2-250,H+132,500,92);bars(x,v.code||'BP-000000',W/2,H+142,480,72)}
   if(note)parts(x,[[note,GOLD,700]],W/2,H+band-16,28,W-80);
  }
 }
 function artCode(){var c;do{c=newCode()}while(!/\d/.test(c.slice(3))||!/[A-Z]/.test(c.slice(3)));return c}
 var artSel='sconto';
 async function openArt(){
  modal(shell(L('Le mie grafiche','تصاميمي'),'art','<p class="v-sub">…</p>'));
  var m=$('bpVm');
  if(!await loadArt()){if(m.isConnected)m.querySelector('.v-body').innerHTML='<p>'+L('Grafiche non disponibili (config/brand/voucher-art.json o rete).','التصاميم غير متاحة (ملف التصميم أو الإنترنت).')+'</p>';return}
  if(m.isConnected)paintArt();
 }
 function paintArt(){
  if(!ART[artSel])artSel=Object.keys(ART)[0];
  var a=ART[artSel],df=a.def,u=new Date();u.setDate(u.getDate()+df.days);
  var inp=function(id,label,val,type,extra){return '<label>'+label+'<input id="'+id+'" type="'+type+'" value="'+esc(val)+'" '+(extra||'')+'></label>'};
  var h='<div class="v-row2">'+Object.keys(ART).map(function(k){return '<button type="button" data-bpv="art" data-t="'+k+'"'+(k===artSel?' class="v-go"':'')+'>'+esc(ART[k].name)+'</button>'}).join('')+'</div><canvas id="vPrev"></canvas>'
   +'<div class="v-row2"><label>'+L('Tipo','النوع')+'<select id="aType"><option value="percent"'+(df.type==='percent'?' selected':'')+'>%</option><option value="amount"'+(df.type==='amount'?' selected':'')+'>€</option></select></label>'+inp('aVal',L('Valore','القيمة'),df.value,'text','inputmode="decimal"')+'</div>'
   +'<div class="v-row2">'+inp('aUntil',L('Scade il','صالح حتى'),iso(u),'date')+inp('aMin',L('Spesa minima €','الحد الأدنى €'),df.min,'text','inputmode="decimal"')+'</div>'
   +'<div class="v-row2">'+inp('aUses',L('Utilizzi','عدد المرات'),df.uses,'number','min="1" max="100"')+inp('aName',L('Cliente (facoltativo)','اسم العميل (اختياري)'),'','text','maxlength="80"')+'</div>'
   +(a.kind==='gift'?'<label>'+L('Riga sotto il codice (modificabile)','السطر تحت الكود (قابل للتعديل)')+'<input id="aLine" type="text" value="" maxlength="110" dir="ltr" data-auto="1"></label><div class="v-sub" style="margin:-6px 0 8px">'+L('Si compila da solo: scrivi per cambiarlo o aggiungere parole. Svuota il campo per tornare automatico.','يتملي لوحده: اكتب للتعديل أو لإضافة كلام. امسح الخانة للرجوع للوضع التلقائي.')+'</div>':'')
   +inp('aNote',L('Frase in più sull’immagine (facoltativa)','جملة إضافية على الصورة (اختياري)'),(function(){try{var n=localStorage.getItem('bp_vart_note');return n===null?a.note||'':n}catch(e){return a.note||''}})(),'text','maxlength="70" dir="ltr"')
   +'<label class="v-chk"><input type="checkbox" id="aBar"'+(barPref()?' checked':'')+'> '+L('Mostra il codice a barre','إظهار الباركود')+'</label>'
   +'<div class="v-msg" id="vMsg"></div><button type="button" class="v-go" data-bpv="artgo">✅ '+L('Crea il buono con codice','إصدار صورة بكود جديد')+'</button>';
  var m=modal(shell(L('Le mie grafiche','تصاميمي'),'art',h));
  var paint=function(){drawArt($('vPrev'),artData())};
  var ln=$('aLine');
  var sync=function(e){
   if(!ln)return;
   if(e&&e.target===ln){ln.dataset.auto=ln.value.trim()?'0':'1';if(ln.dataset.auto==='1')ln.value=artLine(artData())}
   else if(ln.dataset.auto==='1')ln.value=artLine(artData());
  };
  m.addEventListener('input',function(e){sync(e);paint()});m.addEventListener('change',function(e){sync(e);paint()});sync();paint();
 }
 function barPref(){try{return localStorage.getItem('bp_vart_bar')==='1'}catch(e){return false}}
 function artData(){
  return {discount_type:$('aType').value,value:r2(num($('aVal').value)),min_order:r2(num($('aMin').value)),max_uses:Math.round(num($('aUses').value)),valid_from:today(),valid_until:$('aUntil').value||null,customer_name:$('aName').value.trim()||null,phone:null,bind_phone:false,design:{art:artSel,bar:$('aBar').checked,note:$('aNote').value.trim(),line:($('aLine')&&$('aLine').dataset.auto==='0')?$('aLine').value.trim():'',title:ART[artSel].name,gift:ART[artSel].kind==='gift'?'Un regalo per te':'Un buono sconto per te'}};
 }
 async function createArt(){
  if(creating)return;
  var v=artData(),msg=$('vMsg'),bad=validate(v);
  if(bad)return msg.textContent=bad;
  creating=true;msg.textContent='…';
  try{
   try{localStorage.setItem('bp_vart_bar',v.design.bar?'1':'0');localStorage.setItem('bp_vart_note',v.design.note)}catch(e){}
   var row=Object.assign({},v,{kind:'gift',template_key:'art_'+artSel,complaint_id:ctx.complaint_id||null,source_order_id:ctx.source_order_id||null});
   var r,n=0;
   do{row.code=artCode();r=await sb.from('vouchers').insert(row).select('*')}while(r.error&&r.error.code==='23505'&&++n<3);
   if(r.error||!r.data||!r.data.length)throw (r.error||{message:L('permessi','صلاحيات')});
   ctx={};shownKey='';openOne(r.data[0],true);
  }catch(e){msg.textContent=L('Non creato: ','لم يتم الإصدار: ')+((e&&e.message)||e)}
  creating=false;
 }

 /* ================= finestre ================= */
 function modal(html){close();var m=document.createElement('div');m.id='bpVm';m.setAttribute('data-noar','1');m.className='no-print';m.innerHTML=html;document.body.appendChild(m);return m}
 function close(){stopScan();var m=$('bpVm');if(m)m.remove()}
 function shell(title,tab,body){
  var tabs=[['art','🖼️ '+L('Grafiche','تصاميمي')],['new','➕ '+L('Nuovo','جديد')],['list','📋 '+L('Codici','الأكواد')],['scan','📷 '+L('Scansiona','مسح')]];
  if(window.BP_ROLE==='manager')tabs.push(['set','⚙️ '+L('Impostazioni','الإعدادات')]);
  return '<div class="v-head"><b>🎟️ '+esc(title)+'</b><button type="button" data-bpv="close">✕</button></div><div class="v-tabs">'+tabs.map(function(t){return '<button type="button" data-bpv="tab" data-t="'+t[0]+'"'+(t[0]===tab?' class="on"':'')+'>'+t[1]+'</button>'}).join('')+'</div><div class="v-body">'+body+'</div>';
 }
 var ctx={},scanCb=null;
 /* b38.465: buono in un tocco (411). Stessa tabella, stesse regole, stesso codice: cambia solo che non c'e' un modulo da compilare */
 async function quick(o){
  if(!allowed())throw new Error(L('Solo cassa o responsabile','للكاشير أو المدير فقط'));
  if(!navigator.onLine||!await check())throw new Error(L('Serve internet','لازم نت'));
  await loadCfg();var t=TEMPLATES.filter(function(x){return x.id===o.tpl})[0]||TEMPLATES[TEMPLATES.length-1],th=THEMES[t.th]||THEMES.gold,until=new Date();until.setDate(until.getDate()+(Number(settings().def.days)||60));
  var row={discount_type:o.type,value:r2(o.value),min_order:0,max_uses:1,valid_from:today(),valid_until:iso(until),customer_name:String(o.name||'').slice(0,80)||null,phone:o.phone||null,bind_phone:key(o.phone).length>=9,kind:t.cat==='comp'?'compensation':t.cat==='vip'?'vip':'gift',template_key:t.id,complaint_id:o.complaint_id||null,source_order_id:o.order_id||null,
   design:{th:t.th,c1:t.c1||th.c1,c2:t.c2||th.c2,c3:t.c3||th.c3,orn:t.icon,title:t.title,gift:t.gift,invite:t.invite,terms:t.terms}};
  var r,n=0;do{row.code=newCode();r=await sb.from('vouchers').insert(row).select('*')}while(r.error&&r.error.code==='23505'&&++n<3);
  if(r.error||!r.data||!r.data.length)throw (r.error||new Error(L('permessi','صلاحيات')));
  shownKey='';return r.data[0];
 }
 /* lettura pura: la fotocamera restituisce il codice a chi l'ha chiesta (autista, scheda ordine) */
 function scan(cb){scanCb=cb;openScan();var m=$('bpVm'),t=m&&m.querySelector('.v-tabs');if(t)t.remove()}
 async function setVoid(v,on){var r=await sb.from('vouchers').update({status:on?'void':'active'}).eq('id',v.id).select('*');if(r.error||!r.data||!r.data.length)throw (r.error||new Error('RLS'));refresh();return r.data[0]}
 async function open(tab,o){
  scanCb=null;
  if(!allowed())return toast(L('Solo cassa o responsabile.','للكاشير أو المدير فقط.'));
  if(!await check())return toast(L('Buoni non ancora attivi (manca l’SQL o la rete).','الأكواد غير مفعّلة بعد (SQL أو الإنترنت).'));
  ctx=o||(tab==='new'?ctx:{});
  await loadCfg();
  if(tab==='list')return openList();
  if(tab==='art')return openArt();
  if(tab==='scan')return openScan();
  if(tab==='set')return openSettings();
  openLibrary();
 }
 function openLibrary(){
  var all=allTemplates(),cats=ctx.complaint_id?['comp','vip','it','local']:['it','local','comp','vip'];
  var h=ctx.complaint_id?'<p class="v-sub">'+L('Per il reclamo di ','لشكوى العميل ')+esc(ctx.phone||ctx.customer_name||'')+'</p>':'';
  cats.forEach(function(c){
   var list=all.filter(function(t){return t.cat===c});
   if(c==='it'||c==='local')list.sort(function(a,b){var x=nextDate(a.when),y=nextDate(b.when);return (x?x.getTime():9e15)-(y?y.getTime():9e15)});
   h+='<h4>'+L(CATS[c][0],CATS[c][1])+'</h4><div class="v-grid">'+list.map(function(t){var d=nextDate(t.when),th=THEMES[t.th]||THEMES.gold;return '<button type="button" class="v-tpl" data-bpv="tpl" data-id="'+esc(t.id)+'" style="background:'+(t.c1||th.c1)+';color:'+(t.c3||th.c3)+';border-color:'+(t.c2||th.c2)+'"><i>'+t.icon+'</i><span>'+esc(fill(t.title,{}))+'</span>'+(d?'<em>'+itDate(iso(d)).slice(0,5)+'</em>':'')+'</button>'}).join('')+'</div>';
  });
  modal(shell(L('Buoni e regali','الأكواد والهدايا'),'new',h));
 }
 function openForm(t){
  var s=settings().def,d=nextDate(t.when),th=THEMES[s.theme||t.th]||THEMES.gold;
  var until=new Date(d||new Date());until.setDate(until.getDate()+(d?7:Number(s.days)||60));
  var f={discount_type:t.type||s.type,value:t.value||s.value,min_order:s.min,max_uses:s.uses,valid_until:iso(until),customer_name:ctx.customer_name||'',phone:ctx.phone||'',bind_phone:!!(ctx.phone&&(t.cat==='comp'||t.cat==='vip'||s.bind))};
  var design={th:s.theme||t.th,c1:(!s.theme&&t.c1)||th.c1,c2:(!s.theme&&t.c2)||th.c2,c3:(!s.theme&&t.c3)||th.c3,orn:t.icon,title:t.title,gift:t.gift,invite:t.invite,terms:t.terms};
  function inp(id,label,val,type,extra){return '<label>'+label+'<input id="'+id+'" type="'+(type||'text')+'" value="'+esc(val)+'" '+(extra||'')+'></label>'}
  function lastV(){try{return JSON.parse(localStorage.getItem('bp_v_last')||'null')}catch(e){return null}}
  function chips(f,items){return '<div class="v-pre">'+items.map(function(x){return '<button type="button" data-bpv="preset" data-f="'+f+'" data-v="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>'}
  var h='<canvas id="vPrev"></canvas><div class="v-themes">'+Object.keys(THEMES).map(function(k){return '<button type="button" data-bpv="theme" data-t="'+k+'" style="background:'+THEMES[k].c1+';color:'+THEMES[k].c2+'">'+L(THEMES[k].it,THEMES[k].ar)+'</button>'}).join('')+'</div>'
   +'<div class="v-row3">'+inp('vC1',L('Sfondo','الخلفية'),design.c1,'color')+inp('vC2',L('Accento','التمييز'),design.c2,'color')+inp('vC3',L('Testo','النص'),design.c3,'color')+'</div>'
   +inp('vOrn',L('Decoro (emoji)','الزخرفة'),design.orn,'text','maxlength="6"')
   +'<h4>'+L('Testi (in italiano)','النصوص (بالإيطالية)')+'</h4>'
   +inp('vTitle',L('Titolo','العنوان'),design.title,'text','maxlength="60" dir="ltr"')+inp('vGift',L('Frase del regalo','جملة الهدية'),design.gift,'text','maxlength="90" dir="ltr"')+inp('vInvite',L('Invito','جملة الدعوة'),design.invite,'text','maxlength="120" dir="ltr"')
   +'<label>'+L('Condizioni','الشروط')+'<textarea id="vTerms" maxlength="240" dir="ltr">'+esc(design.terms)+'</textarea></label><p class="v-sub">{valore} {min} {usi} {scadenza} {citta} {nome}</p>'
   +'<h4>'+L('Regole','القواعد')+'</h4>'+(lastV()?'<button type="button" data-bpv="repeat">↻ '+L('Ripeti l’ultimo buono','كرّر آخر كود')+'</button>':'')+'<div class="v-row2"><label>'+L('Tipo','النوع')+'<select id="vType"><option value="percent"'+(f.discount_type==='percent'?' selected':'')+'>%</option><option value="amount"'+(f.discount_type==='amount'?' selected':'')+'>€</option></select></label>'+inp('vVal',L('Valore','القيمة'),f.value,'text','inputmode="decimal"')+'</div>'
   +chips('vVal',[[5,'5'],[10,'10'],[15,'15'],[20,'20'],[25,'25'],[30,'30']])
   +'<div class="v-row2">'+inp('vMin',L('Ordine minimo €','الحد الأدنى €'),f.min_order,'text','inputmode="decimal"')+inp('vUses',L('Utilizzi','عدد المرات'),f.max_uses,'number','min="1" max="100"')+'</div>'
   +chips('vMin',[[0,L('nessuno','بدون')],[10,'10€'],[15,'15€'],[20,'20€'],[25,'25€'],[30,'30€']])+chips('vUses',[[1,'1×'],[2,'2×'],[5,'5×'],[10,'10×']])
   +'<div class="v-row2">'+inp('vFrom',L('Valido dal','يبدأ'),today(),'date')+inp('vUntil',L('Scade il','ينتهي'),f.valid_until,'date')+'</div>'
   +chips('vUntil',[['d7','7 gg'],['d30','30 gg'],['eom',L('fine mese','آخر الشهر')],['eoy',L('fine anno','آخر السنة')],['none',L('senza scadenza','بدون انتهاء')]])
   +'<div class="v-row2">'+inp('vName',L('Cliente','العميل'),f.customer_name,'text','maxlength="80"')+inp('vPhone',L('Telefono','الهاتف'),f.phone,'tel','maxlength="30" dir="ltr"')+'</div>'
   +'<label class="v-chk"><input type="checkbox" id="vBind"'+(f.bind_phone?' checked':'')+'> '+L('Solo per questo telefono','لهذا الرقم فقط')+'</label>'
   +'<div class="v-msg" id="vMsg"></div><button type="button" class="v-go" data-bpv="create">✅ '+L('Crea il buono','إصدار الكود')+'</button>'
   +(window.BP_ROLE==='manager'?'<button type="button" data-bpv="savetpl">💾 '+L('Salva come mio modello','حفظ كقالب خاص')+'</button>':'');
  var m=modal(shell(fill(t.title,{}),'new',h));
  m._tpl=t;m._th=design.th;
  paintPrev();
  m.addEventListener('input',paintPrev);
 }
 function formData(){
  var m=$('bpVm');
  var v={discount_type:$('vType').value,value:r2(num($('vVal').value)),min_order:r2(num($('vMin').value)),max_uses:Math.round(num($('vUses').value)),valid_from:$('vFrom').value||today(),valid_until:$('vUntil').value||null,customer_name:$('vName').value.trim()||null,phone:$('vPhone').value.trim()||null,bind_phone:$('vBind').checked};
  v.design={th:m._th,c1:$('vC1').value,c2:$('vC2').value,c3:$('vC3').value,orn:$('vOrn').value,title:$('vTitle').value,gift:$('vGift').value,invite:$('vInvite').value,terms:$('vTerms').value};
  return v;
 }
 var prevT=0;
 function paintPrev(){clearTimeout(prevT);prevT=setTimeout(function(){if($('vPrev')&&$('vType'))drawCard($('vPrev'),formData())},120)}
 function validate(v){
  if(!(v.value>0))return L('Scrivi il valore.','اكتب القيمة.');
  if(v.discount_type==='percent'&&v.value>100)return L('Massimo 100%.','الحد الأقصى 100%.');
  if(!(v.max_uses>=1&&v.max_uses<=100))return L('Utilizzi: da 1 a 100.','عدد المرات من 1 إلى 100.');
  if(v.min_order<0)return L('Minimo non valido.','الحد الأدنى غير صحيح.');
  if(v.valid_until&&v.valid_until<v.valid_from)return L('La scadenza è prima dell’inizio.','تاريخ الانتهاء قبل البداية.');
  if(v.bind_phone&&key(v.phone).length<6)return L('Serve il telefono.','يلزم رقم الهاتف.');
  return '';
 }
 function newCode(){return 'BP-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),function(n){return ALPHA[n%ALPHA.length]}).join('')}
 var creating=false;
 async function create(){
  if(creating)return;
  var m=$('bpVm'),t=m._tpl,v=formData(),msg=$('vMsg'),bad=validate(v);
  if(bad)return msg.textContent=bad;
  creating=true;msg.textContent='…';
  try{
   var row=Object.assign({},v,{kind:t.cat==='comp'?'compensation':t.cat==='it'?'occasion':t.cat==='local'?'local':t.cat==='vip'?'vip':'gift',template_key:String(t.id).slice(0,40),complaint_id:ctx.complaint_id||null,source_order_id:ctx.source_order_id||null});
   var r,n=0;
   do{row.code=newCode();r=await sb.from('vouchers').insert(row).select('*')}while(r.error&&r.error.code==='23505'&&++n<3);
   if(r.error||!r.data||!r.data.length)throw (r.error||{message:L('permessi','صلاحيات')});
   try{localStorage.setItem('bp_v_last',JSON.stringify({t:row.discount_type,v:row.value,m:row.min_order,u:row.max_uses,days:row.valid_until?Math.round((new Date(row.valid_until)-new Date(today()))/864e5):-1}))}catch(e){}
   ctx={};shownKey='';openOne(r.data[0],true);
  }catch(e){msg.textContent=L('Non creato: ','لم يتم الإصدار: ')+((e&&e.message)||e)}
  creating=false;
 }
 async function openOne(v,fresh){
  var red=[];if(v.uses_count>0||!fresh){try{red=(await sb.from('voucher_redemptions').select('order_id,amount,status,at').eq('voucher_id',v.id).order('at',{ascending:false})).data||[]}catch(e){}}
  var st=state(v);
  if(v.design&&v.design.art)await loadArt();
  var h=(fresh?'<p class="v-ok">✅ '+L('Buono creato','تم إصدار الكود')+'</p>':'')+'<canvas id="vPrev"></canvas><div class="v-card st-'+st+'"><div class="v-top"><b dir="ltr">'+v.code+'</b><span>'+L(STATE[st][0],STATE[st][1])+'</span></div><div>'+vLabel(v)+' · '+useText(v)+'</div><div class="v-sub">'+(v.min_order>0?L('minimo ','الحد الأدنى ')+money(v.min_order)+' · ':'')+(v.valid_until?L('scade ','ينتهي ')+itDate(v.valid_until):'')+(v.phone?' · '+esc(v.phone):'')+'</div>'
   +red.map(function(x){return '<div class="v-sub">'+(x.status==='applied'?'✔':'✖')+' '+bpOrd(x.order_id)+' · '+money(x.amount)+' · '+itDate(String(x.at).slice(0,10))+'</div>'}).join('')+'</div>'
   +(v.design&&v.design.art?'<button type="button" data-bpv="artbar">▥ '+L('Codice a barre: mostra / nascondi','الباركود: إظهار / إخفاء')+'</button>':'')
   +'<div class="v-row2"><button type="button" data-bpv="share">📤 '+L('Invia','إرسال')+'</button><button type="button" data-bpv="print">🖨️ '+L('Stampa','طباعة')+'</button><button type="button" data-bpv="dl">⬇️ '+L('Scarica','تنزيل')+'</button>'+(st==='active'?'<button type="button" class="v-go" data-bpv="use">✅ '+L('Applica al conto','تطبيق على الطلب')+'</button>':'')+(v.status==='active'?'<button type="button" data-bpv="void">🚫 '+L('Annulla buono','إلغاء الكود')+'</button>':'<button type="button" data-bpv="unvoid">↩ '+L('Riattiva','إعادة تفعيل')+'</button>')+'</div>';
  if(window.BP_ROLE==='manager')h+='<button type="button" data-bpv="del" style="margin-top:10px;background:#fef3f2;color:#b42318;border:2px solid #fda29b">🗑️ '+L('Elimina (solo manager)','حذف نهائي (للمدير فقط)')+'</button>';
  var m=modal(shell(v.code,'list',h));m._v=v;
  drawCard($('vPrev'),v);
 }
 async function openList(){
  modal(shell(L('Codici emessi','الأكواد الصادرة'),'list','<p class="v-sub">…</p>'));
  var r=await sb.from('vouchers').select('*').order('created_at',{ascending:false}).limit(500);
  if(!$('bpVm'))return;
  if(r.error)return $('bpVm').querySelector('.v-body').innerHTML='<p>'+esc(r.error.message)+'</p>';
  listRows=r.data||[];paintList('');
 }
 function row(v){var st=state(v);return '<button type="button" class="v-card st-'+st+'" data-bpv="one" data-id="'+v.id+'"><div class="v-top"><b dir="ltr">'+v.code+'</b><span>'+L(STATE[st][0],STATE[st][1])+'</span></div><div>'+esc((v.design&&v.design.orn)||'🎁')+' '+vLabel(v)+' · '+useText(v)+'</div><div class="v-sub">'+esc(v.customer_name||'')+(v.phone?' · '+esc(v.phone):'')+(v.valid_until?' · '+L('scade ','ينتهي ')+itDate(v.valid_until):'')+(v.complaint_id?' · ⚠️':'')+'</div></button>'}
 function paintList(q){
  var m=$('bpVm');if(!m)return;var b=m.querySelector('.v-body');
  if(!$('vSearch')){
   b.innerHTML='<input id="vSearch" placeholder="'+L('Cerca codice, nome, telefono','ابحث بالكود أو الاسم أو الهاتف')+'"><div class="v-tabs" id="vFil"></div><div id="vRows"></div>';
   $('vSearch').addEventListener('input',function(){paintList(this.value)});
  }
  $('vFil').innerHTML=[['active',L('Attivi','الفعّالة')],['used',L('Usati','المستخدمة')],['all',L('Tutti','الكل')]].map(function(f){return '<button type="button" data-bpv="fil" data-t="'+f[0]+'"'+(listFilter===f[0]?' class="on"':'')+'>'+f[1]+'</button>'}).join('');
  q=String(q||'').trim().toLowerCase();
  var rows=listRows.filter(function(v){
   if(q)return (v.code+' '+(v.customer_name||'')+' '+(v.phone||'')+' '+(v.phone_key||'')).toLowerCase().indexOf(q)>=0;
   return listFilter==='all'||(listFilter==='used'?v.uses_count>0:state(v)==='active'||state(v)==='future');
  });
  $('vRows').innerHTML=rows.length?rows.slice(0,150).map(row).join(''):'<p class="v-sub">'+L('Nessun codice.','لا توجد أكواد.')+'</p>';
 }

 /* ---------- impostazioni ---------- */
 function openSettings(){
  var s=settings(),d=s.def;
  var h='<button type="button" data-bpv="sc" class="v-sc">📲 '+L('Aggiungi lo scanner alla Home (Android / iPhone)','أضف الماسح للشاشة الرئيسية (أندرويد / آيفون)')+'</button><h4>'+L('Valori predefiniti','القيم الافتراضية')+'</h4><div class="v-row2"><label>'+L('Tipo','النوع')+'<select id="sType"><option value="percent"'+(d.type==='percent'?' selected':'')+'>%</option><option value="amount"'+(d.type==='amount'?' selected':'')+'>€</option></select></label><label>'+L('Valore','القيمة')+'<input id="sVal" inputmode="decimal" value="'+esc(d.value)+'"></label><label>'+L('Ordine minimo €','الحد الأدنى €')+'<input id="sMin" inputmode="decimal" value="'+esc(d.min)+'"></label><label>'+L('Utilizzi','عدد المرات')+'<input id="sUses" type="number" value="'+esc(d.uses)+'"></label><label>'+L('Validità (giorni)','الصلاحية بالأيام')+'<input id="sDays" type="number" value="'+esc(d.days)+'"></label><label>'+L('Stile','التصميم')+'<select id="sTheme"><option value="">'+L('Del modello','حسب القالب')+'</option>'+Object.keys(THEMES).map(function(k){return '<option value="'+k+'"'+(d.theme===k?' selected':'')+'>'+L(THEMES[k].it,THEMES[k].ar)+'</option>'}).join('')+'</select></label></div>'
   +'<label class="v-chk"><input type="checkbox" id="sBind"'+(d.bind?' checked':'')+'> '+L('Lega al telefono quando c’è','ربط الكود برقم العميل')+'</label><button type="button" class="v-go" data-bpv="sdef">💾 '+L('Salva','حفظ')+'</button>'
   +'<h4>'+L('Eventi locali (ogni anno)','المناسبات المحلية (سنويًا)')+'</h4>'+s.events.map(function(e){return '<div class="v-card"><div class="v-top"><b>📅 '+esc(e.name)+'</b><span>'+('0'+e.d).slice(-2)+'/'+('0'+e.m).slice(-2)+'</span></div><button type="button" data-bpv="evdel" data-id="'+esc(e.id)+'">🗑 '+L('Togli','حذف')+'</button></div>'}).join('')
   +'<div class="v-row2"><input id="evName" maxlength="50" placeholder="'+L('Nome evento','اسم المناسبة')+'"><input id="evDate" type="date"></div><button type="button" data-bpv="evadd">➕ '+L('Aggiungi evento','إضافة مناسبة')+'</button>'
   +'<label>'+L('Oppure importa un calendario (.ics)','أو استورد تقويمًا (.ics)')+'<input id="evIcs" type="file" accept=".ics,text/calendar"></label>'
   +(s.saved.length?'<h4>'+L('I miei modelli','قوالبي')+'</h4>'+s.saved.map(function(t){return '<div class="v-card"><div class="v-top"><b>'+esc(t.icon+' '+t.title)+'</b></div><button type="button" data-bpv="tpldel" data-id="'+esc(t.id)+'">🗑 '+L('Togli','حذف')+'</button></div>'}).join(''):'');
  modal(shell(L('Impostazioni buoni','إعدادات الأكواد'),'set',h));
  $('evIcs').addEventListener('change',function(){var f=this.files&&this.files[0];if(!f||f.size>500000)return;f.text().then(function(t){var add=parseIcs(t);if(!add.length)return toast(L('Nessun evento trovato.','لم يتم العثور على مناسبات.'));addEvents(add)})});
 }
 function parseIcs(t){
  var out=[],cur=null;
  t.replace(/\r?\n[ \t]/g,'').split(/\r?\n/).forEach(function(l){
   if(l==='BEGIN:VEVENT')cur={};else if(!cur)return;
   else if(/^SUMMARY[;:]/.test(l))cur.name=l.slice(l.indexOf(':')+1).replace(/\\([,;])/g,'$1').trim().slice(0,50);
   else if(/^DTSTART[;:]/.test(l)){var m=/:(\d{4})(\d{2})(\d{2})/.exec(l);if(m){cur.m=+m[2];cur.d=+m[3]}}
   else if(l==='END:VEVENT'){if(cur.name&&cur.m)out.push(cur);cur=null}
  });
  return out.slice(0,60);
 }
 function addEvents(list){
  var ev=settings().events.slice();
  list.forEach(function(e){if(!ev.some(function(x){return x.name===e.name&&x.m===e.m&&x.d===e.d}))ev.push({id:Date.now().toString(36)+ev.length,name:e.name,m:e.m,d:e.d})});
  saveCfg('events',{list:ev.slice(0,80)}).then(function(ok){if(ok)openSettings()});
 }

 /* ---------- scanner ---------- */
 function loadScript(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=function(){s.remove();rej(new Error('script'))};document.head.appendChild(s)})}
 function stopScan(){if(scanStop){scanStop();scanStop=null}}
 function parseCode(t){var m=/(?:BPV:)?\s*(BP-?[A-Z0-9]{6})\b/i.exec(String(t||''));if(m)return m[1].toUpperCase().replace(/^BP(?!-)/,'BP-');var s=String(t||'').trim().toUpperCase();return /^[A-Z0-9]{6}$/.test(s)?'BP-'+s:''}
 function openScan(){
  modal(shell(L('Scansiona il QR','مسح الكود'),'scan','<div class="v-cam" id="vCam"><video id="vVideo" playsinline muted autoplay></video><div class="v-aim"></div></div><div class="v-tools" id="vTools"></div><div class="v-msg" id="vMsg"></div><div class="v-row2"><input id="vCode" dir="ltr" autocapitalize="characters" placeholder="BP-XXXXXX"><button type="button" class="v-go" data-bpv="manual">OK</button></div><button type="button" data-bpv="tab" data-t="list">📋 '+L('Scegli dall’elenco','اختيار من القائمة')+'</button><button type="button" data-bpv="sc" class="v-sc">📲 '+L('Aggiungi lo scanner alla Home','أضف الماسح للشاشة الرئيسية')+'</button>'));
  $('vCode').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();useCode(this.value)}});
  startCamera();
 }
 var jsqrP=null;
 function loadJsqr(){
  if(window.jsQR)return Promise.resolve();
  if(!jsqrP)jsqrP=loadScript('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js').catch(function(e){jsqrP=null;throw e});
  return jsqrP;
 }
 async function nativeDetector(){
  try{
   if(!window.BarcodeDetector)return null;
   var all=await window.BarcodeDetector.getSupportedFormats();
   if(all.indexOf('qr_code')<0)return null;
   return new window.BarcodeDetector({formats:all.filter(function(f){return f==='qr_code'||f==='code_128'})});
  }catch(e){return null}
 }
 async function openStream(){
  try{return await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30}},audio:false})}
  catch(e){return await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false})}
 }
 /* fuoco/esposizione continui, torcia e zoom: solo se il dispositivo li dichiara */
 function camTools(track,cam){
  var caps={},tools=$('vTools');
  try{caps=track.getCapabilities?track.getCapabilities():{}}catch(e){}
  var set=function(o){return track.applyConstraints({advanced:[o]}).catch(function(e){console.warn('[v] cam',e)})};
  var has=function(k,v){return Array.isArray(caps[k])&&caps[k].indexOf(v)>=0};
  if(has('focusMode','continuous'))set({focusMode:'continuous'});
  if(has('exposureMode','continuous'))set({exposureMode:'continuous'});
  /* tocco sull'immagine = rimetti a fuoco */
  if(cam&&has('focusMode','single-shot'))cam.addEventListener('click',function(){set({focusMode:'single-shot'}).then(function(){setTimeout(function(){if(track.readyState==='live'&&has('focusMode','continuous'))set({focusMode:'continuous'})},900)})});
  if(!tools)return;
  if(caps.torch){
   var b=document.createElement('button'),on=false;b.type='button';b.id='vTorch';b.textContent='🔦 '+L('Torcia','الفلاش');
   b.addEventListener('click',function(){on=!on;b.classList.toggle('on',on);set({torch:on})});tools.appendChild(b);
  }
  if(caps.zoom&&caps.zoom.max>caps.zoom.min){
   var lb=document.createElement('label'),r=document.createElement('input'),cur=caps.zoom.min;
   try{cur=track.getSettings().zoom||cur}catch(e){}
   r.type='range';r.id='vZoom';r.min=caps.zoom.min;r.max=Math.min(caps.zoom.max,caps.zoom.min*8||8);r.step=caps.zoom.step||0.1;r.value=cur;
   r.addEventListener('input',function(){set({zoom:Number(r.value)})});
   lb.appendChild(document.createTextNode('🔍'));lb.appendChild(r);tools.appendChild(lb);
  }
 }
 async function startCamera(){
  var video=$('vVideo'),cam=$('vCam'),msg=$('vMsg'),dead=false,stream=null,timer=0;
  scanStop=function(){dead=true;clearTimeout(timer);if(stream)stream.getTracks().forEach(function(t){t.stop()})};
  var fail=function(t){if(!dead&&msg.isConnected){msg.textContent=t;cam.hidden=true;if(stream)stream.getTracks().forEach(function(x){x.stop()})}};
  /* lettore e fotocamera si preparano insieme: meno attesa */
  var detP=nativeDetector().then(function(d){if(d)return d;return loadJsqr().then(function(){return null})});
  detP.catch(function(){});
  try{stream=await openStream()}catch(e){return fail(L('Fotocamera non disponibile: scrivi il codice.','الكاميرا غير متاحة: اكتب الكود.'))}
  if(dead||!video.isConnected)return stream.getTracks().forEach(function(t){t.stop()});
  video.srcObject=stream;try{await video.play()}catch(e){}
  camTools(stream.getVideoTracks()[0],cam);
  var det=null,cv=document.createElement('canvas'),x=null,n=0,errs=0;
  try{det=await detP}catch(e){return fail(L('Lettore QR non scaricato: scrivi il codice.','قارئ QR لم يُحمّل: اكتب الكود.'))}
  /* jsQR: di solito solo il quadrato centrale (veloce e nitido), ogni 3 giri tutta l'immagine */
  function readJs(){
   var w=video.videoWidth,h=video.videoHeight,full=n%3===2;
   var side=Math.round(Math.min(w,h)*0.78),sx=full?0:(w-side)>>1,sy=full?0:(h-side)>>1,sw=full?w:side,sh=full?h:side;
   var k=Math.min(1,(full?800:600)/Math.max(sw,sh)),dw=Math.round(sw*k),dh=Math.round(sh*k);
   if(cv.width!==dw||cv.height!==dh){cv.width=dw;cv.height=dh;x=null}
   if(!x)x=cv.getContext('2d',{willReadFrequently:true});
   x.drawImage(video,sx,sy,sw,sh,0,0,dw,dh);
   var d=x.getImageData(0,0,dw,dh),q=window.jsQR(d.data,dw,dh,{inversionAttempts:'dontInvert'});
   return q?q.data:'';
  }
  var other='';
  async function tick(){
   if(dead||!video.isConnected)return stopScan();
   var t0=Date.now();
   try{
    var text='';
    if(video.videoWidth){
     n++;
     if(det){var r=await det.detect(video);for(var i=0;i<r.length&&!text;i++)if(parseCode(r[i].rawValue))text=r[i].rawValue;if(!text&&r[0])text=r[0].rawValue}
     else text=readJs();
     errs=0;
    }
    text=String(text||'').trim().toUpperCase();
    if(/^(BPV:)?BP-[A-Z0-9]{6}$/.test(text)&&!dead){stopScan();cam.classList.add('ok');if(navigator.vibrate)navigator.vibrate(120);return useCode(text)}
    if(text&&text!==other){other=text;msg.textContent=L('QR non riconosciuto (non è un buono).','هذا الـQR ليس كود خصم.')}
   }catch(e){
    console.warn('[v] scan',e);
    /* il lettore nativo a volte c'è ma non funziona: passa a jsQR */
    if(det&&++errs>=3){try{await loadJsqr();det=null}catch(_){}}
   }
   if(dead)return;
   timer=setTimeout(tick,Math.max(25,(det?80:100)-(Date.now()-t0)));
  }
  tick();
 }

 /* ================= applicazione al conto ================= */
 function inp(){return $('discountAmountInput')}
 function rin(){return $('discountReasonInput')}
 function tag(v){return 'Voucher '+v.code}
 function codeInReason(){var m=/Voucher (BP-[A-Z0-9]{6})/.exec((rin()&&rin().value)||'');return m?m[1]:''}
 function items(){try{return getItemsSubtotal()}catch(e){return 0}}
 function amountFor(v){var s=items();if(!cart.size||s<=0||s+0.001<num(v.min_order))return 0;return v.discount_type==='percent'?r2(s*num(v.value)/100):Math.min(num(v.value),s)}
 async function findCode(code){var r=await sb.from('vouchers').select('*').eq('code',code).maybeSingle();if(r.error)throw r.error;return r.data}
 async function useCode(raw){
  var code=parseCode(raw);
  var say=function(t){var m=$('vMsg');if(m)m.textContent=t;toast(t)};
  if(!code)return say(L('Codice non valido.','كود غير صحيح.'));
  if(scanCb){var cb0=scanCb;scanCb=null;close();return cb0(code)}
  if(!navigator.onLine)return say(L('Offline: il buono non può essere verificato.','بدون إنترنت لا يمكن التحقق من الكود.'));
  var v;try{v=await findCode(code)}catch(e){return say(L('Errore: ','خطأ: ')+(e.message||e))}
  if(!v)return say(errText('NOT_FOUND')+' '+code);
  var st=state(v);
  if(st!=='active'){openOne(v);return toast(L(STATE[st][0],STATE[st][1])+' · '+useText(v))}
  apply(v);
 }
 function apply(v){
  if(!inp()||!rin())return;
  var cur=codeInReason();
  if(!cur&&(num(inp().value)>0||/Omaggio C\d/.test(rin().value)))return toast(L('C’è già uno sconto: toglilo prima (non cumulabile).','يوجد خصم بالفعل: احذفه أولاً (لا يُجمع).'));
  try{if(window.bpPromoDisc&&window.bpPromoDisc()>0)return toast(L('C’è una promo attiva: il buono non è cumulabile.','يوجد عرض مطبّق: الكود لا يُجمع معه.'))}catch(e){}
  var ph=$('phone'),k=key(ph&&ph.value);
  if(v.bind_phone&&v.phone_key){
   if(!k&&ph){ph.value=v.phone;k=key(v.phone);if($('customer')&&!$('customer').value&&v.customer_name)$('customer').value=v.customer_name}
   if(k!==v.phone_key)return toast(errText('WRONG_PHONE'));
  }
  if(v.source_order_id&&editingOrderId===v.source_order_id)return toast(errText('SAME_ORDER'));
  applied={v:v,edit:editingOrderId,written:!!cur,set:null};
  close();try{if(typeof switchTab==='function'&&!editingOrderId)switchTab('new')}catch(e){}
  sync();paintBox(true);
  if(!applied)return;
  toast(applied.written?'✅ '+L('Buono applicato: ','تم تطبيق الكود: ')+v.code:!cart.size?L('Buono pronto: aggiungi i prodotti.','الكود جاهز: أضف المنتجات.'):L('Minimo non raggiunto: ','لم يصل للحد الأدنى: ')+money(v.min_order));
 }
 function clearInputs(){if(inp()){inp().value='';rin().value='';renderCart()}}
 function drop(clear){if(!applied)return;var had=applied.written&&codeInReason()===applied.v.code;applied=null;if(clear&&had)clearInputs();paintBox(true)}
 function sync(){
  if(!inp()||!rin())return;
  var a=applied;
  if(!a)return;
  if(editingOrderId!==a.edit)return drop(editingOrderId==null);
  if(a.v.bind_phone&&a.v.phone_key&&key($('phone').value)!==a.v.phone_key){if(!cart.size&&!$('phone').value)return drop(true);toast(errText('WRONG_PHONE'));return drop(true)}
  /* il cassiere ha tolto il riferimento (o il conto e' stato svuotato) */
  if(a.written&&codeInReason()!==a.v.code){applied=null;paintBox(true);return}
  var amt=amountFor(a.v);
  if(amt>0){
   var val=String(amt);
   if(inp().value!==val||rin().value!==tag(a.v)){inp().value=val;rin().value=tag(a.v);a.written=true;a.set=val;renderCart();paintBox(true)}else a.written=true;
  }else if(a.written){a.written=false;clearInputs();paintBox(true)}
 }
 /* ordine in modifica che ha gia' un buono */
 var editSeen=null, editCode=null;
 function watchEdit(){
  if(editingOrderId==null){editSeen=null;editCode=null;return}
  var c=codeInReason();
  if(c&&editSeen!==editingOrderId){
   editSeen=editingOrderId;editCode=c;var id=editingOrderId;
   findCode(c).then(function(v){if(v&&editingOrderId===id&&codeInReason()===c&&!applied){applied={v:v,edit:id,written:true,set:inp().value};paintBox(true)}},function(){editSeen=null});
  }
 }
 function queue(){try{return JSON.parse(localStorage.getItem('bp_v_q')||'[]')}catch(e){return[]}}
 function saveQ(a){try{localStorage.setItem('bp_v_q',JSON.stringify(a.slice(-30)))}catch(e){}}
 var flushing=false;
 function flush(){
  var q=queue();if(flushing||!q.length||!allowed()||!navigator.onLine)return Promise.resolve();
  flushing=true;var j=q[0];
  return sb.rpc(j.op==='release'?'voucher_release':'voucher_redeem',{p_code:j.code,p_order:j.order}).then(function(r){
   flushing=false;
   if(r.error){console.warn('[v]',r.error.message);return}
   saveQ(queue().filter(function(x){return !(x.code===j.code&&x.order===j.order&&x.op===j.op)}));
   if(r.data&&!r.data.ok)alert(L('⚠️ Buono '+j.code+' NON registrato sull’ordine #'+j.order+': '+errText(r.data.error)+'. Controlla lo sconto.','⚠️ الكود '+j.code+' لم يُسجَّل على الطلب #'+j.order+': '+errText(r.data.error)+'. راجع الخصم.'));
   else if(r.data&&j.op!=='release')toast('🎟️ '+j.code+' · '+L('usato ','استُخدم ')+r.data.uses_count+'/'+r.data.max_uses);
   refresh();return flush();
  },function(){flushing=false});
 }
 if(typeof bpAddSaveLayer==='function')bpAddSaveLayer(93,async function(next){
  try{sync()}catch(e){console.warn('[v]',e)}
  var code=codeInReason(),had=editCode,wasEdit=editingOrderId;
  if(code&&num(inp().value)>0){
   if(/Omaggio C\d/.test(rin().value)){alert(L('Buono e compensazione non sono cumulabili: togline uno.','لا يُجمع الكود مع تعويض الشكوى: احذف أحدهما.'));return null}
   if(!navigator.onLine){alert(L('Offline: togli il buono, si potrà usare quando torna la rete.','بدون إنترنت: احذف الكود، ويُستخدم بعد عودة الشبكة.'));return null}
  }else code='';
  if(applied&&!applied.written&&cart.size&&!confirm(L('Il buono non è nel conto (minimo non raggiunto?). Salvare senza?','الكود غير محسوب (لم يصل للحد الأدنى؟). حفظ الطلب بدونه؟')))return null;
  window.__lastSavedOrderId=null;
  var res=await next();
  var id=wasEdit?(editingOrderId==null?wasEdit:null):(cart.size===0?window.__lastSavedOrderId:null);
  if(/^\d+$/.test(String(id))){
   var q=queue();
   if(code)q.push({op:'redeem',code:code,order:Number(id)});
   if(wasEdit&&had&&had!==code)q.push({op:'release',code:had,order:Number(id)});
   saveQ(q);applied=null;editSeen=null;editCode=null;flush();
  }else if(code&&!wasEdit&&cart.size===0){applied=null;alert(L('Ordine salvato offline: il buono '+code+' non è stato registrato.','الطلب حُفظ بدون إنترنت: الكود '+code+' لم يُسجَّل.'))}
  return res;
 });

 /* ================= dati cliente, reclami, ordini ================= */
 function box(){
  var b=$('bpVBox');if(b)return b;
  var ph=$('phone'),f=ph&&ph.closest('.field');if(!f)return null;
  b=document.createElement('div');b.id='bpVBox';b.setAttribute('data-noar','1');f.parentNode.insertBefore(b,f);return b;
 }
 function paintBox(force){
  var b=box();if(!b)return;
  var h='<button type="button" data-bpv="open" data-t="scan">🎟️ '+L('Buono / QR','كود الخصم / QR')+'</button>';
  if(applied)h+='<div class="v-card st-active"><div class="v-top"><b dir="ltr">'+applied.v.code+'</b><span>'+(applied.written?L('APPLICATO','مطبّق'):L('in attesa','بانتظار المنتجات'))+'</span></div><div>'+vLabel(applied.v)+' · '+useText(applied.v)+'</div><button type="button" data-bpv="remove">↩ '+L('Togli','إلغاء')+'</button></div>';
  boxList.filter(function(v){return !applied||applied.v.id!==v.id}).slice(0,4).forEach(function(v){
   var st=state(v);
   h+='<div class="v-card st-'+st+'"><div class="v-top"><b dir="ltr">'+v.code+'</b><span>'+L(STATE[st][0],STATE[st][1])+'</span></div><div>'+vLabel(v)+' · '+useText(v)+'</div>'+(st==='active'?'<button type="button" data-bpv="usecode" data-code="'+v.code+'">✅ '+L('Applica','تطبيق')+'</button>':'')+'</div>';
  });
  if(force||b._h!==h){b._h=h;b.innerHTML=h}
  paintCart();
 }
 /* b38.38: campo codice dentro il carrello (stessa logica di useCode / apply / drop) */
 function paintCart(){
  var b=$('bpCartVou');if(!b)return;
  var on=ready&&allowed();
  if(b.hidden===on)b.hidden=!on;
  if(!on)return;
  var amt=applied&&applied.written?num(inp()&&inp().value):0;
  var sig=applied?[applied.v.code,applied.written,amt].join('|'):'-';
  sig+='|'+L('it','ar');
  if(b._sig===sig)return;b._sig=sig;
  if(applied)b.innerHTML='<div class="v-on'+(applied.written?'':' wait')+'"><span dir="ltr">🎟️ '+esc(applied.v.code)+'</span><span>'+(applied.written?'− '+money(amt):L('in attesa','بالانتظار'))+'</span></div><button type="button" class="v-x" data-bpv="remove" aria-label="'+L('Togli','إلغاء')+'">✕</button>';
  else{
   b.innerHTML='<input id="bpCartCode" dir="ltr" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" placeholder="🎟️ '+L('Codice sconto','كود الخصم')+'"><button type="button" data-bpv="cartcode">✓</button><button type="button" data-bpv="open" data-t="scan" aria-label="QR">📷</button>';
   $('bpCartCode').addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter'){e.preventDefault();cartCode()}});
  }
 }
 var cartBusy=false;
 function cartCode(){
  var i=$('bpCartCode');if(!i||cartBusy)return;
  if(!i.value.trim())return i.focus();
  cartBusy=true;
  var done=function(){cartBusy=false;paintCart()};
  useCode(i.value).then(function(){i.blur();done()},function(e){console.warn('[v]',e);done()});
 }
 function watchPhone(){
  var ph=$('phone');if(!ph)return;var k=key(ph.value);
  if(k===shownKey)return;shownKey=k;boxList=[];paintBox(true);
  if(k.length<9)return;
  sb.from('vouchers').select('*').eq('phone_key',k).neq('status','void').order('created_at',{ascending:false}).limit(8).then(function(r){
   if(shownKey!==k)return;if(r.error){shownKey='';return}boxList=r.data||[];paintBox(true);
  },function(){shownKey=''});
 }
 function cardHtml(c){return ready?'<button type="button" data-a="voucher" data-id="'+c.id+'">🎟️ '+L('Buono','كود خصم')+'</button>':''}
 function click(a,c){
  if(a!=='voucher')return false;
  if(window.bpBuono){bpBuono.open({complaint_id:c.id,phone:c.phone||'',name:c.customer_name||'',order_id:c.order_id||null});return true}
  ctx={complaint_id:c.id,phone:c.phone||'',source_order_id:c.order_id||null};
  open('new',ctx);return true;
 }
 function decorateComplaints(root){
  if(!ready)return;
  var btns=Array.prototype.slice.call(root.querySelectorAll('[data-a="voucher"]'));if(!btns.length)return;
  sb.from('vouchers').select('*').in('complaint_id',btns.map(function(b){return Number(b.getAttribute('data-id'))})).then(function(r){
   (r.data||[]).forEach(function(v){
    var b=btns.filter(function(x){return Number(x.getAttribute('data-id'))===v.complaint_id})[0];if(!b||!b.isConnected)return;
    var card=b.closest('.cc-card'),st=state(v),d=document.createElement('div');d.className='v-line';
    d.textContent='🎟️ '+v.code+' · '+vLabel(v)+' · '+L(STATE[st][0],STATE[st][1])+' · '+useText(v);card.insertBefore(d,card.querySelector('.bpcc-row'));
   });
  },function(){});
 }
 /* segno sugli ordini che hanno usato un buono */
 function pollOrders(){
  if(!ready||!navigator.onLine)return;
  sb.from('voucher_redemptions').select('order_id,status,vouchers(code,uses_count,max_uses)').eq('status','applied').order('at',{ascending:false}).limit(200).then(function(r){
   if(r.error||!r.data)return;var m={};r.data.forEach(function(x){var v=x.vouchers;if(v)m[x.order_id]='🎟️ '+v.code+' · '+L('usato ','استُخدم ')+v.uses_count+'/'+v.max_uses});byOrder=m;mark();
  },function(){});
 }
 function mark(){
  ['openOrders','allOrders'].forEach(function(id){var x=document.getElementById(id);if(!x||!x.offsetParent)return;[].forEach.call(x.getElementsByClassName('order'),function(c){
   var t=byOrder[bpOrderKey(c)];c.classList.toggle('bpvou-used',!!t);
   if(t){if(c.getAttribute('data-v-label')!==t)c.setAttribute('data-v-label',t)}else if(c.hasAttribute('data-v-label'))c.removeAttribute('data-v-label');
  });});
 }
 function refresh(){shownKey='';pollOrders()}

 document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-bpv]');if(!b)return;
  e.preventDefault();e.stopPropagation();
  var a=b.getAttribute('data-bpv'),t=b.getAttribute('data-t'),id=b.getAttribute('data-id'),m=$('bpVm'),v=m&&m._v;
  if(a==='open')return open(t||'new',{});
  if(a==='sc')return scOpen();
  if(a==='remove')return drop(true);
  if(a==='usecode')return useCode(b.getAttribute('data-code'));
  if(a==='close'){ctx={};scanCb=null;return close()}
  if(a==='tab')return open(t,t==='new'?{}:null);
  if(a==='tpl'){var tp=allTemplates().filter(function(x){return String(x.id)===id})[0];return tp&&openForm(tp)}
  if(a==='theme'){var th=THEMES[t];m._th=t;$('vC1').value=th.c1;$('vC2').value=th.c2;$('vC3').value=th.c3;return paintPrev()}
  if(a==='preset'){var fid=b.getAttribute('data-f'),pv=b.getAttribute('data-v'),fe=$(fid);if(!fe)return;
   if(fid==='vUntil'){var dd=new Date();if(pv==='none')fe.value='';else{if(pv==='eom')dd=new Date(dd.getFullYear(),dd.getMonth()+1,0);else if(pv==='eoy')dd=new Date(dd.getFullYear(),11,31);else dd.setDate(dd.getDate()+Number(pv.slice(1)));fe.value=iso(dd)}}
   else fe.value=pv;
   fe.dispatchEvent(new Event('input',{bubbles:true}));return paintPrev()}
  if(a==='repeat'){var lv=lastV();if(!lv)return;[['vType',lv.t],['vVal',lv.v],['vMin',lv.m],['vUses',lv.u]].forEach(function(x){var e2=$(x[0]);if(e2&&x[1]!=null)e2.value=x[1]});if(lv.days!=null){var d2=new Date();d2.setDate(d2.getDate()+lv.days);$('vUntil').value=lv.days<0?'':iso(d2)}return paintPrev()}
  if(a==='del'&&v){
   if(window.BP_ROLE!=='manager')return;
   if(!confirm(L('ELIMINARE per sempre il buono '+v.code+(v.uses_count>0?' (già usato '+v.uses_count+' volte: sparisce anche lo storico degli usi)':'')+'? Non si può annullare.','حذف الكود '+v.code+' نهائيًا'+(v.uses_count>0?' (استُخدم '+v.uses_count+' مرات وسيُحذف سجل الاستخدام أيضًا)':'')+'؟ لا يمكن التراجع.')))return;
   return sb.from('vouchers').delete().eq('id',v.id).select('id').then(function(r){if(r.error||!r.data||!r.data.length)return toast(L('Non eliminato: serve il permesso del database (vedi sql/vouchers_02_delete.sql).','لم يُحذف: يلزم تفعيل صلاحية الحذف في قاعدة البيانات.'));toast(L('Buono eliminato.','تم حذف الكود.'));refresh();openList()});
  }
  if(a==='create')return create();
  if(a==='art'){artSel=b.getAttribute('data-t');return paintArt()}
  if(a==='artgo')return createArt();
  if(a==='artbar'&&v){v.design=Object.assign({},v.design,{bar:!v.design.bar});return drawCard($('vPrev'),v)}
  if(a==='savetpl'){var f=formData(),base=m._tpl,s=settings().saved.slice();var name=prompt(L('Nome del modello:','اسم القالب:'),f.design.title);if(!name)return;
   s.push({id:'my_'+Date.now().toString(36),cat:base.cat,icon:f.design.orn||'🎁',th:f.design.th,c1:f.design.c1,c2:f.design.c2,c3:f.design.c3,when:base.when,title:name.slice(0,60),gift:f.design.gift,invite:f.design.invite,terms:f.design.terms,type:f.discount_type,value:f.value});return saveCfg('templates',{list:s.slice(-30)})}
  if(a==='fil'){listFilter=t;return paintList($('vSearch').value)}
  if(a==='one'){var one=listRows.filter(function(x){return String(x.id)===id})[0];return one&&openOne(one)}
  if(a==='share'&&v)return share(v);
  if(a==='print'&&v)return printCard(v);
  if(a==='dl'&&v)return download(v);
  if(a==='use'&&v)return useCode(v.code);
  if((a==='void'||a==='unvoid')&&v){
   if(a==='void'&&!confirm(L('Annullare il buono?','إلغاء هذا الكود؟')))return;
   return sb.from('vouchers').update({status:a==='void'?'void':'active'}).eq('id',v.id).select('*').then(function(r){if(r.error||!r.data.length)return toast(L('Non salvato.','لم يتم الحفظ.'));refresh();openOne(r.data[0])});
  }
  if(a==='manual')return useCode($('vCode').value);
  if(a==='cartcode')return cartCode();
  if(a==='sdef')return saveCfg('defaults',{type:$('sType').value,value:num($('sVal').value)||10,min:Math.max(0,num($('sMin').value)),uses:Math.min(100,Math.max(1,Math.round(num($('sUses').value))||1)),days:Math.max(1,Math.round(num($('sDays').value))||60),theme:$('sTheme').value,bind:$('sBind').checked});
  if(a==='evadd'){var nm=$('evName').value.trim(),dt=$('evDate').value;if(!nm||!dt)return toast(L('Nome e data.','الاسم والتاريخ.'));return addEvents([{name:nm,m:+dt.slice(5,7),d:+dt.slice(8,10)}])}
  if(a==='evdel')return saveCfg('events',{list:settings().events.filter(function(x){return x.id!==id})}).then(function(ok){if(ok)openSettings()});
  if(a==='tpldel')return saveCfg('templates',{list:settings().saved.filter(function(x){return x.id!==id})}).then(function(ok){if(ok)openSettings()});
 },true);

 function mount(){
  var tl=document.querySelector('#ordersTab .topline');
  if(tl&&!$('bpVBtn')){var b=document.createElement('button');b.type='button';b.id='bpVBtn';b.className='secondary btn-sm';b.setAttribute('data-noar','1');b.setAttribute('data-bpv','open');b.setAttribute('data-t','new');b.textContent='🎟️ '+L('Buoni','الأكواد');tl.appendChild(b)}
  var g=document.querySelector('#settingsTab .bp-set-grid');
  if(window.BP_ROLE==='manager'&&g&&!$('bpVSet')){var d=document.createElement('div');d.id='bpVSet';d.className='bp-set-card';d.setAttribute('data-noar','1');d.innerHTML='<div class="bp-set-head"><span class="bp-set-ico">🎟️</span><h3>'+L('Buoni e regali','الأكواد والهدايا')+'</h3></div><p class="bp-set-desc">'+L('Modelli, eventi locali e regole predefinite.','القوالب والمناسبات المحلية والقواعد الافتراضية.')+'</p><button type="button" class="secondary" data-bpv="open" data-t="set">⚙️ '+L('Impostazioni','الإعدادات')+'</button> <button type="button" class="secondary" data-bpv="open" data-t="new">🎁 '+L('Nuovo buono','كود جديد')+'</button>';g.appendChild(d)}
 }
 var started=false,tickN=0;
 function start(){
  if(started)return;started=true;
  loadCfg();flush();pollOrders();
  try{channel=sb.channel('bp-vouchers').on('postgres_changes',{event:'*',schema:'public',table:'vouchers'},function(){refresh()}).subscribe()}catch(e){console.warn('[v]',e)}
  setInterval(function(){
   if(document.hidden||!allowed())return;
   try{mount();watchPhone();watchEdit();sync();paintBox();paintCart();mark();if($('bpVm')==null)stopScan();if(++tickN%60===0){flush();pollOrders()}}catch(e){console.warn('[v]',e)}
  },800);
 }

 /* ---------- b38.88: scorciatoia dello scanner sulla Home (Android / iPhone) ---------- */
 var scDefer=null,scOrig='',scOld=null;
 window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();scDefer=e});
 window.addEventListener('appinstalled',function(){scDefer=null});
 function scLink(){return new URL('./?scan=1',location.href).href}
 function scIdentity(){   /* stesso nome/icona del collegamento ?scan=1, cosi' la Home li prende */
  try{
   var m=document.querySelector('meta[name="apple-mobile-web-app-title"]'),ic=document.querySelector('link[rel="apple-touch-icon"]');
   if(!scOld)scOld={t:document.title,m:m&&m.getAttribute('content'),i:ic&&ic.getAttribute('href')};
   document.title='Scan Buoni';
   if(m)m.setAttribute('content','Scan Buoni');
   if(ic)ic.setAttribute('href','icon-scan-180.png');
  }catch(e){}
 }
 function scClose(){
  var o=$('bpScSheet');if(o)o.remove();
  try{if(scOld){document.title=scOld.t;var m=document.querySelector('meta[name="apple-mobile-web-app-title"]'),ic=document.querySelector('link[rel="apple-touch-icon"]');if(m&&scOld.m!=null)m.setAttribute('content',scOld.m);if(ic&&scOld.i!=null)ic.setAttribute('href',scOld.i)}}catch(e){}scOld=null;
  try{if(scOrig)history.replaceState(null,'',scOrig)}catch(e){}scOrig='';
 }
 function scCopy(link,btn){
  var done=function(){btn.textContent='✅ '+L('Copiato','تم النسخ')};
  try{if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(link).then(done,function(){scSel(link,btn,done)})}catch(e){}
  scSel(link,btn,done);
 }
 function scSel(link,btn,done){
  try{var i=$('bpScLink');i.focus();i.select();i.setSelectionRange(0,999);if(document.execCommand('copy'))return done()}catch(e){}
  btn.textContent=L('Tieni premuto sul link e copia','اضغط مطولًا على الرابط وانسخه');
 }
 function scOpen(){
  if($('bpScSheet'))return;
  var link=scLink(),ua=navigator.userAgent||'';
  var ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),android=/Android/i.test(ua);
  var app=navigator.standalone===true||(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches);
  try{scOrig=scOrig||(location.pathname+location.search+location.hash);history.replaceState(null,'',link)}catch(e){}   /* la Home prende l'indirizzo della pagina in questo momento */
  scIdentity();
  var steps='',acts='';
  if(ios&&!app){
   steps='<li>'+L('Tocca il tasto <b>Condividi</b> ⬆️ (è nella barra del browser) oppure il pulsante qui sotto.','اضغط زر <b>المشاركة</b> ⬆️ (في شريط المتصفح) أو الزر اللي تحت.')+'</li><li>'+L('Scegli <b>«Aggiungi alla schermata Home»</b>.','اختار <b>«إضافة إلى الشاشة الرئيسية»</b>.')+'</li><li>'+L('Tocca <b>Aggiungi</b>. L’icona si chiama <b>Scan Buoni</b>.','اضغط <b>إضافة</b>. الأيقونة اسمها <b>Scan Buoni</b>.')+'</li>';
   if(navigator.share)acts+='<button type="button" class="v-go" data-sc="share">📤 '+L('Apri Condividi','افتح المشاركة')+'</button>';
  }else if(ios){
   steps='<li>'+L('Sei già dentro un’app della Home. Copia il link qui sotto e aprilo in <b>Safari</b>.','إنت جوه تطبيق من الشاشة الرئيسية. انسخ الرابط واطلع به على <b>Safari</b>.')+'</li><li>'+L('In Safari: <b>Condividi</b> ⬆️ ← <b>Aggiungi alla schermata Home</b> ← <b>Aggiungi</b>.','في Safari: <b>المشاركة</b> ⬆️ ← <b>إضافة إلى الشاشة الرئيسية</b> ← <b>إضافة</b>.')+'</li><li>'+L('La prima volta serve l’accesso del dipendente.','أول مرة هتحتاج تسجيل دخول الموظف.')+'</li>';
  }else if(android&&app){
   steps='<li>'+L('Tieni premuta l’icona dell’app: compare <b>«Scansiona buono (QR)»</b>. Trascinala sulla Home per fissarla.','اضغط مطولًا على أيقونة التطبيق: هتلاقي <b>«Scansiona buono (QR)»</b>. اسحبها للشاشة الرئيسية لتثبيتها.')+'</li><li>'+L('Se non compare, apri il link qui sotto in Chrome ← ⋮ ← <b>Aggiungi a schermata Home</b>.','لو ما ظهرتش، افتح الرابط في Chrome ← ⋮ ← <b>إضافة إلى الشاشة الرئيسية</b>.')+'</li>';
  }else if(android){
   steps='<li>'+L('In Chrome tocca <b>⋮</b> (menu in alto a destra).','في Chrome اضغط <b>⋮</b> (القايمة فوق).')+'</li><li>'+L('Scegli <b>«Aggiungi a schermata Home»</b> ← <b>Crea collegamento</b> (o Installa).','اختار <b>«إضافة إلى الشاشة الرئيسية»</b> ← <b>إنشاء اختصار</b> (أو تثبيت).')+'</li><li>'+L('Conferma con <b>Aggiungi</b>. L’icona si chiama <b>Scan Buoni</b>.','أكّد بـ<b>إضافة</b>. الأيقونة اسمها <b>Scan Buoni</b>.')+'</li>';
   if(scDefer)acts+='<button type="button" class="v-go" data-sc="install">📲 '+L('Installa / aggiungi ora','ثبّت / أضف الآن')+'</button>';
  }else{
   steps='<li>'+L('Copia il link qui sotto e aprilo dal telefono (Chrome su Android, Safari su iPhone), poi aggiungilo alla Home.','انسخ الرابط وافتحه من الموبايل (Chrome أندرويد أو Safari آيفون) ثم أضفه للشاشة الرئيسية.')+'</li>';
  }
  var o=document.createElement('div');o.id='bpScSheet';o.setAttribute('data-noar','1');
  o.innerHTML='<style>#bpScSheet{position:fixed;inset:0;z-index:2147483640;background:rgba(15,10,5,.55);display:flex;align-items:flex-end;justify-content:center}#bpScSheet .sc{background:#fff;color:#1f2328;width:100%;max-width:560px;max-height:85vh;overflow:auto;border-radius:20px 20px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));box-sizing:border-box;font:15px/1.5 system-ui,-apple-system,sans-serif}#bpScSheet h3{margin:0 0 8px;font-size:18px}#bpScSheet ol{padding-inline-start:22px;margin:8px 0}#bpScSheet li{margin:7px 0}#bpScSheet input{width:100%;box-sizing:border-box;padding:11px;border:1px solid #d0d5dd;border-radius:10px;font-size:14px;direction:ltr}#bpScSheet button{min-height:46px;border:1px solid #d0d5dd;border-radius:12px;background:#f2f4f7;color:#1f2328;font-weight:800;font-size:15px;padding:8px 12px;margin-top:8px;width:100%;cursor:pointer}#bpScSheet button.v-go{background:#16794b;color:#fff;border-color:#16794b}</style>'
   +'<div class="sc" dir="'+(L('i','a')==='a'?'rtl':'ltr')+'"><h3>📲 '+L('Scanner buoni sulla Home','ماسح الأكواد على الشاشة الرئيسية')+'</h3><ol>'+steps+'</ol>'+acts
   +'<input id="bpScLink" readonly value="'+esc(link)+'"><button type="button" data-sc="copy">📋 '+L('Copia link','نسخ الرابط')+'</button><button type="button" data-sc="x">'+L('Chiudi','إغلاق')+'</button></div>';
  o.addEventListener('click',function(e){
   e.stopPropagation();
   if(e.target===o)return scClose();
   var b=e.target.closest&&e.target.closest('[data-sc]');if(!b)return;
   var k=b.getAttribute('data-sc');
   if(k==='x')return scClose();
   if(k==='copy')return scCopy(link,b);
   if(k==='share'){try{navigator.share({title:'Scan Buoni',url:link}).catch(function(){})}catch(er){}return}
   if(k==='install'&&scDefer){var d=scDefer;scDefer=null;try{d.prompt();d.userChoice.then(function(){scClose()},function(){})}catch(er){}}
  });
  document.body.appendChild(o);
 }

 bpOnShowApp(function(){check()},1800);

 window.bpVoucher={open:open,check:check,cardHtml:cardHtml,click:click,decorateComplaints:decorateComplaints,useCode:useCode,parseCode:parseCode,templates:allTemplates,quick:quick,scan:scan,setVoid:setVoid,share:share,print:printCard,state:state,label:vLabel,err:errText,ready:check,nextDate:nextDate,dateFor:dateFor,parseIcs:parseIcs,draw:drawCard};
})()}catch(e){console.error('[v]',e)}
