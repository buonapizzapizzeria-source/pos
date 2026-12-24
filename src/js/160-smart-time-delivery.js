
/* ===== v119 · Fase 5: orario smart, resto a un tocco, consegna smart, modalità picco ===== */
(function(){
 'use strict';
 function E(id){return document.getElementById(id);}
 function fold(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
 function flash(m,bad){try{bpFlash(m,bad);}catch(e){}}
 function pad(n){return (n<10?'0':'')+n;}
 function hm(min){return pad(Math.floor(min/60))+':'+pad(min%60);}
 function eur(n){try{return euro(n);}catch(e){return '€ '+Number(n).toFixed(2).replace('.',',');}}

 /* ---------- parametri (modificabili da console: bpP5.set({cap:5}) ) ---------- */
 var CK='bp_p5_cfg',PK='bp_p5_peak';
 function cfg(){
  var d={cap:4,base:15,perPiece:1.2,peakAt:8,peakEta:40};
  try{var r=JSON.parse(localStorage.getItem(CK)||'{}');Object.keys(r).forEach(function(k){if(typeof r[k]==='number'&&r[k]>0)d[k]=r[k];});}catch(e){}
  return d;
 }
 function peakMode(){try{return localStorage.getItem(PK)==='on'?'on':'off';}catch(e){return 'off';}} /* solo manuale: niente piu' automatico */
 function setPeakMode(v){try{localStorage.setItem(PK,v);}catch(e){}}

 /* ---------- lettura ordini di oggi ---------- */
 function isToday(d){var n=new Date();return d.getFullYear()===n.getFullYear()&&d.getMonth()===n.getMonth()&&d.getDate()===n.getDate();}
 function pieces(o){var n=0;try{(itemsByOrder.get(o.id)||[]).forEach(function(i){if(!bpIsSvc(i.product_name))n+=Number(i.quantity)||1;});}catch(e){}return n;}
 function slotOf(o,C){
  try{
   if(o.is_scheduled&&o.scheduled_at){var d=new Date(o.scheduled_at);return (!isNaN(d)&&isToday(d))?d.getHours()*60+d.getMinutes():null;}
   var c=o.created_at?new Date(o.created_at):null;if(c&&isNaN(c.getTime()))c=null;
   if(c&&!isToday(c))return null;
   var m=/^(\d{1,2})[:.](\d{2})/.exec(splitTimeAndNotes(o.notes).time||'');
   if(m)return (+m[1])*60+(+m[2]);
   if(c)return c.getHours()*60+c.getMinutes()+C.base;
  }catch(e){}
  return null;
 }
 function cooking(){ /* ordini di oggi ancora da preparare */
  var out=[];try{(orders||[]).forEach(function(o){var s=normStatus(o.status);if(s==='Nuovo'||s==='In preparazione')out.push(o);});}catch(e){}
  return out;
 }
 function load(){
  var C=cfg(),now=new Date(),nm=now.getHours()*60+now.getMinutes(),act=cooking(),pcs=0,cnt=0,q={};
  act.forEach(function(o){
   var s=slotOf(o,C);if(s==null)return;cnt++;
   if(s<=nm+45)pcs+=pieces(o);
   var k=Math.floor(s/15)*15;q[k]=(q[k]||0)+1;
  });
  var eta=Math.round((C.base+C.perPiece*pcs)/5)*5;
  var peak=false,mode=peakMode();
  peak=(mode==='on');
  return {C:C,nm:nm,count:cnt,pcs:pcs,eta:eta,q:q,peak:peak,mode:mode};
 }

 /* ---------- 1) ORARIO SMART ---------- */
 var tmSig='',touched=false,L=null;
 function ensureTm(){
  var b=E('bpTm');if(b)return b;
  var h=E('deliveryHour');if(!h)return null;var f=h.closest('.field');if(!f)return null;
  b=document.createElement('div');b.id='bpTm';
  var tc=f.querySelector('.time-two-cols'),lab=f.querySelector('label');
  if(lab&&lab.nextSibling)f.insertBefore(b,lab.nextSibling);else f.insertBefore(b,f.firstChild);
  b.addEventListener('click',function(e){
   var t=e.target.closest('button');if(!t)return;
   if(t.classList.contains('tm-pk')){var n=peakMode()==='on'?'off':'on';setPeakMode(n);flash(n==='on'?'🔥 Picco: ACCESO':'Picco: SPENTO');paintAll();return;}
   var v=t.getAttribute('data-t');if(!v)return;
   var H=E('deliveryHour'),M=E('deliveryMinute');if(!H)return;
   if(v==='asap'){H.value='Prima possibile';}else{H.value=v.slice(0,2);if(M)M.value=v.slice(3,5);}
   touched=true;try{onTimeHourChange();}catch(er){}
   try{H.dispatchEvent(new Event('change',{bubbles:true}));}catch(er){}
   if(L&&v==='asap')flash('⏱ Dì al cliente: circa '+L.eta+' min');
   paintTm();
  });
  return b;
 }
 function recommended(){
  if(!L)return null;
  var start=Math.max(11*60,Math.ceil((L.nm+L.eta)/15)*15);
  for(var i=0;i<12;i++){var s=start+15*i;if(s>23*60+45)break;if((L.q[s]||0)<L.C.cap)return s;}
  return null;
 }
 function paintTm(){
  var b=ensureTm();if(!b||!L)return;
  var cur=(typeof getSelectedDeliveryTime==='function')?getSelectedDeliveryTime():'Prima possibile';
  var start=Math.max(11*60,Math.ceil((L.nm+L.eta)/15)*15),rec=recommended(),h=[];
  var lvl=function(n){return n>=L.C.cap?'r':(n>=Math.ceil(L.C.cap/2)?'y':'g');};
  var etaClock=hm(Math.min(L.nm+L.eta,23*60+59));
  h.push('<div class="tm-h"><span class="tm-i">'+(L.peak?'🔥 PICCO · ':'🍕 ')+L.count+' in coda · ≈ '+L.eta+' min</span><button type="button" class="tm-pk'+(L.peak?' on':'')+'" title="Modalità picco: acceso / spento">🔥 '+(L.mode==='on'?'ON':'OFF')+'</button></div><div class="tm-g">');
  h.push('<button type="button" data-t="asap" class="'+(L.eta>=L.C.peakEta?'r':'g')+(cur==='Prima possibile'?' on':'')+'">⚡ Subito<small>≈ '+etaClock+'</small></button>');
  var shown=0;
  for(var i=0;i<12&&shown<5;i++){
   var s=start+15*i;if(s>23*60+45)break;
   var n=L.q[s]||0,t=hm(s);
   h.push('<button type="button" data-t="'+t+'" class="'+lvl(n)+(s===rec?' rec':'')+(cur===t?' on':'')+'">'+(s===rec?'⭐ ':'')+t+'<small>'+(n?n+(n===1?' ordine':' ordini'):'libero')+'</small></button>');
   shown++;
  }
  h.push('</div>');
  var html=h.join('');if(html!==tmSig){tmSig=html;b.innerHTML=html;}
 }

 /* ---------- 2) RESTO A UN TOCCO ---------- */
 var cashSig='';
 function ensureCash(){
  var b=E('bpCash');if(b)return b;
  var a=E('cashCalcArea');if(!a)return null;var q=a.querySelector('.quick-cash-btns');if(!q)return null;
  b=document.createElement('div');b.id='bpCash';q.parentNode.insertBefore(b,q.nextSibling);
  b.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;var v=Number(t.getAttribute('data-v')||0);if(v>0)setCashGiven(v);else{E('cashGivenInput').value='0';renderCart();}});
  return b;
 }
 function cashOpts(t){
  var notes=[5,10,20,50,100,200],s={},eps=0.001;
  [Math.ceil(t/5)*5,Math.ceil(t/10)*10].forEach(function(v){if(v>t+eps)s[v]=1;});
  notes.filter(function(v){return v>t+eps;}).slice(0,3).forEach(function(v){s[v]=1;});
  return Object.keys(s).map(Number).sort(function(a,b){return a-b;}).slice(0,5);
 }
 function paintCash(){
  var b=ensureCash();if(!b)return;
  var t=0;try{t=getGrandTotal();}catch(e){}
  var pay=E('payment');
  if(!t||t<=0||(pay&&pay.value!=='Contanti')){if(cashSig!==''){cashSig='';b.innerHTML='';}return;}
  var cur=bpCashGiven(t);t=bpCartNet(t);var h=['<button type="button" data-v="0" class="ex'+(bpCashRaw()==='0'?' on':'')+'">✔ Giusto<small>'+eur(t)+'</small></button>'];
  cashOpts(t).forEach(function(v){h.push('<button type="button" data-v="'+v+'" class="'+(cur===v?'on':'')+'">'+v+' €<small>resto '+eur(Math.round((v-t)*100)/100)+'</small></button>');});
  var html=h.join('');if(html!==cashSig){cashSig=html;b.innerHTML=html;}
 }

 /* ---------- 3) CONSEGNA SMART ---------- */
 var OUTER=window.BP_OUTER_RE||/(?!)/;
 var dlSig='';
 function street(a){var w=fold(a).split(' ').filter(Boolean),o=[];for(var i=0;i<w.length;i++){if(/\d/.test(w[i]))break;o.push(w[i]);}return o.join(' ');}
 function isDeliv(o){try{return bpMapOrderType(o)==='Consegna';}catch(e){return /consegna|domicilio/i.test(String(o.order_type||''));}}
 function feeOf(o){var f=0;try{(itemsByOrder.get(o.id)||[]).forEach(function(i){if(i.product_name==='Supplemento Consegna')f=Number(i.unit_price)||0;});}catch(e){}return f;}
 function ensureDl(){
  var b=E('bpDl');if(b)return b;
  var f=E('addressField');if(!f)return null;
  b=document.createElement('div');b.id='bpDl';f.parentNode.insertBefore(b,f.nextSibling);
  b.addEventListener('click',function(e){
   var t=e.target.closest('button');if(!t)return;
   var a=t.getAttribute('data-a'),fee=t.getAttribute('data-f');
   if(a!=null){var A=E('address');if(A){A.value=a;try{A.dispatchEvent(new Event('input',{bubbles:true}));}catch(er){}}flash('📍 Indirizzo inserito');}
   if(fee!=null){setFee(fee);flash('💶 Supplemento '+eur(Number(fee)));}
  });
  return b;
 }
 function setFee(v){
  var s=E('deliveryFeeSelect');if(!s)return;v=String(v);var has=false;
  [].forEach.call(s.options,function(o){if(Number(o.value)===Number(v))has=true;});
  if(!has){var op=document.createElement('option');op.value=v;op.textContent=eur(Number(v));s.appendChild(op);}
  s.value=v;try{refreshFeeSeg();}catch(e){}try{renderCart();}catch(e){}
 }
 function paintDl(){
  var b=ensureDl();if(!b)return;
  var T=E('type'),Ad=E('address');
  if(!T||T.value!=='Consegna'||!Ad){if(dlSig!=='hide'){dlSig='hide';b.style.display='none';b.innerHTML='';}return;}
  var addr=(Ad.value||'').trim(),st=street(addr),ph='';try{ph=normalizePhoneKey(E('phone').value);}catch(e){}
  var out=0,ready=0,prep=0,same=[],lastAddr='',lastT=0,feeCnt={},zone='',zm=OUTER.exec(addr);
  if(zm)zone=fold(zm[0]);
  try{(orders||[]).forEach(function(o){
   if(normStatus(o.status)==='Annullato')return;
   var c=o.created_at?new Date(o.created_at):null;
   if(!isDeliv(o))return;
   var s=normStatus(o.status),td=c&&!isNaN(c.getTime())&&isToday(c);
   if(td){if(s==='In consegna')out++;else if(s==='Pronto')ready++;else if(s==='Nuovo'||s==='In preparazione')prep++;}
   if(td&&st&&st.length>=3&&street(o.address)===st&&(s==='Nuovo'||s==='In preparazione'||s==='Pronto'))same.push(o);
   if(!addr&&ph&&ph.length>=6&&o.address){var op='';try{op=normalizePhoneKey(o.phone);}catch(e){}
    if(op===ph){var tt=c&&!isNaN(c.getTime())?c.getTime():0;if(tt>=lastT){lastT=tt;lastAddr=o.address;}}}
   if(zone&&OUTER.test(String(o.address||''))&&fold((OUTER.exec(String(o.address))||[''])[0])===zone){var f=feeOf(o);if(f>0)feeCnt[f]=(feeCnt[f]||0)+1;}
  });}catch(e){}
  var h=[];
  if(out||ready||prep)h.push('<span class="dl-s">🛵 '+out+' fuori · 📦 '+ready+' pronti · 🍳 '+prep+' in cottura</span>');
  if(lastAddr)h.push('<button type="button" data-a="'+lastAddr.replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'">📍 '+lastAddr.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</button>');
  if(zone){
   var ks=Object.keys(feeCnt).sort(function(a,b){return feeCnt[b]-feeCnt[a];});
   if(ks.length){var top=Number(ks[0]),sel=E('deliveryFeeSelect'),curF=Number(sel&&sel.value||0),zn=(zm[0]||'').replace(/^./,function(c){return c.toUpperCase();});
    h.push(top===curF?'<button type="button" class="ok" disabled>✓ '+zn+' · '+eur(top)+' come al solito</button>':'<button type="button" data-f="'+top+'">💶 '+zn+': di solito '+eur(top)+' ('+feeCnt[ks[0]]+'×)</button>');}
  }
  var civ=(addr.match(/\d+/)||[0])[0];same.sort(function(x,y){var cx=Math.abs(((String(x.address).match(/\d+/)||[0])[0])-civ),cy=Math.abs(((String(y.address).match(/\d+/)||[0])[0])-civ);return cx-cy;});
  same.slice(0,2).forEach(function(o){h.push('<span class="dl-n">🔗 Stessa via · #'+o.id+' · '+normStatus(o.status)+' · '+(splitTimeAndNotes(o.notes).time||'')+' → stesso giro?</span>');});
  var html=h.join('');
  if(!html){if(dlSig!=='hide'){dlSig='hide';b.style.display='none';b.innerHTML='';}return;}
  if(html!==dlSig){dlSig=html;b.innerHTML=html;b.style.display='flex';}
 }

 /* ---------- 4) MODALITÀ PICCO ---------- */
 var wasPeak=null;
 function paintPeak(){
  if(!L)return;
  document.body.classList.toggle('bp-peak',L.peak);
  if(wasPeak!==null&&wasPeak!==L.peak)flash(L.peak?'🔥 PICCO: '+L.count+' ordini in coda · attesa ≈ '+L.eta+' min':'✅ Picco finito');
  wasPeak=L.peak;
 }

 /* ---------- ciclo di aggiornamento ---------- */
 function paintAll(){
  try{L=load();}catch(e){console.warn('[v119]',e);return;}
  try{paintPeak();}catch(e){console.warn(e);}
  try{paintTm();}catch(e){console.warn(e);}
  try{paintCash();}catch(e){console.warn(e);}
  try{paintDl();}catch(e){console.warn(e);}
 }
 setInterval(paintAll,4000);
 document.addEventListener('change',function(e){if(e.isTrusted&&e.target&&e.target.id==='deliveryHour')touched=true;},true);
 ['input','change','click'].forEach(function(ev){document.addEventListener(ev,function(e){var t=e.target;if(!t)return;var id=t.id||'';if(id==='address'||id==='phone'||id==='customer'||id==='type'||id==='payment'||id==='cashGivenInput'||id==='deliveryHour'||id==='deliveryMinute')setTimeout(paintAll,60);},true);});
 document.addEventListener('visibilitychange',function(){if(!document.hidden)paintAll();});

 /* renderCart: aggiorna i tasti resto + picco: al primo articolo propone l'orario consigliato */
 var prevSize=0;
 try{
  
  bpCartAfter(function(){
   
   try{
    var n=cart.size;
    if(n===0){touched=false;}
    if(prevSize===0&&n>0&&L&&L.peak&&!touched&&!(typeof editingOrderId!=='undefined'&&editingOrderId)){
     var H=E('deliveryHour'),M=E('deliveryMinute'),rec=recommended();
     if(H&&H.value==='Prima possibile'&&rec!=null){H.value=pad(Math.floor(rec/60));if(M)M.value=pad(rec%60);try{onTimeHourChange();}catch(e){}flash('🔥 Picco: orario consigliato '+hm(rec));}
    }
    prevSize=n;paintCash();paintTm();
   }catch(e){console.warn('[v119]',e);}
  });
 }catch(e){console.warn('[v119] renderCart non agganciato',e);}
 setTimeout(paintAll,1200);

 /* ---------- scheda in Impostazioni: personalizza orario smart e picco ---------- */
 var FLD=[['base','Minuti base di preparazione','min','1'],['perPiece','Minuti in più per ogni pezzo in coda','min','0.1'],['cap','Max ordini per quarto d\'ora (oltre = 🔴)','ordini','1'],['peakAt','Picco da N ordini in coda','ordini','1'],['peakEta','Picco da attesa di N minuti','min','1']];
 var DEF={cap:4,base:15,perPiece:1.2,peakAt:8,peakEta:40};
 function mountSet(){
  var grid=document.querySelector('#settingsTab .bp-set-grid');if(!grid||E('bpP5Card'))return;
  var c=document.createElement('div');c.className='bp-set-card';c.id='bpP5Card';c.style.borderTopColor='#d92d20';
  var C=cfg(),h='<div class="bp-set-head"><span class="bp-set-ico" style="background:#fef3f2;color:#b42318">🔥</span><h3>Orario smart &amp; Modalità picco · الوقت الذكي ووضع الذروة</h3></div><p class="bp-set-desc">Regola i tempi di preparazione e quando scatta il picco. Vale su questo dispositivo.</p><div class="bp-set-rows" style="display:flex;flex-direction:column;gap:8px">';
  FLD.forEach(function(f){h+='<label style="font-weight:800;font-size:12px">'+f[1]+' ('+f[2]+')<input id="bpP5_'+f[0]+'" type="number" min="0.1" step="'+f[3]+'" value="'+C[f[0]]+'" style="width:100%;margin-top:3px"></label>';});
  h+='<label style="font-weight:800;font-size:12px">Modalità picco<select id="bpP5_mode" style="width:100%;margin-top:3px"><option value="off">Spenta</option><option value="on">Accesa</option></select></label>';
  h+='<div style="display:flex;gap:8px"><button type="button" id="bpP5_save" style="flex:2;min-height:44px;font-weight:900">💾 Salva</button><button type="button" id="bpP5_reset" class="secondary" style="flex:1;min-height:44px;font-weight:800">↺ Predefiniti</button></div></div>';
  c.innerHTML=h;grid.appendChild(c);E('bpP5_mode').value=peakMode();
  E('bpP5_save').onclick=function(){
   var o={};FLD.forEach(function(f){var v=parseFloat(String(E('bpP5_'+f[0]).value).replace(',','.'));if(v>0)o[f[0]]=v;});
   try{localStorage.setItem(CK,JSON.stringify(Object.assign({},DEF,o)));}catch(e){}
   setPeakMode(E('bpP5_mode').value);paintAll();flash('✅ Impostazioni salvate · تم الحفظ');};
  E('bpP5_reset').onclick=function(){
   try{localStorage.removeItem(CK);}catch(e){}
   FLD.forEach(function(f){E('bpP5_'+f[0]).value=DEF[f[0]];});E('bpP5_mode').value='off';setPeakMode('off');paintAll();flash('↺ Valori predefiniti');};
 }
 setInterval(mountSet,1500);
 window.bpP5={cfg:cfg,set:function(o){try{localStorage.setItem(CK,JSON.stringify(Object.assign(cfg(),o)));}catch(e){}paintAll();},load:load,paint:paintAll};
})();
