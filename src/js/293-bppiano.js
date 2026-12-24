
/* ===== BP-PIANO v1 · Piano di lavoro automatico (Inizia ora, forni, personale, impostazioni) ===== */
(function(){
 'use strict';
 if(window.__bpPiano) return; window.__bpPiano = 1;
 var CK='bp_plan_cfg', SK='bp_plan_shift';

 function $(id){ return document.getElementById(id); }
 function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function pad(n){ return (n<10?'0':'')+n; }
 function hm(m){ m=Math.round(m); var d=0; while(m<0){ m+=1440; d--; } m%=1440; return pad(Math.floor(m/60))+':'+pad(m%60); }
 function bi(it,ar){ return it+' · '+ar; }
 function flash(m,bad){ try{ bpFlash(m,bad); }catch(e){} }
 function jget(k,d){ try{ var v=JSON.parse(localStorage.getItem(k)||'null'); return v==null?d:v; }catch(e){ return d; } }
 function jset(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }

 /* ---------- impostazioni ---------- */
 var STAFF = {
  weekend:[{n:'Cassa',r:['cassa']},{n:'Pizzaiolo',r:['pizza']},{n:'Aiuto pizzaiolo',r:['pizza']},{n:'Kebab + fritti',r:['kebab']},{n:'Autista 1',r:['consegne']},{n:'Autista 2',r:['consegne']}],
  mon:[{n:'Interno (fa tutto)',r:['cassa','pizza','kebab']},{n:'Titolare',r:['cassa','consegne']},{n:'Autista',r:['consegne'],from:'18:30',to:'20:30'}],
  tue:[{n:'Titolare',r:['cassa','kebab']},{n:'Pizzaiolo',r:['pizza','kebab']},{n:'Autista',r:['consegne'],from:'18:30',to:'20:30'}]
 };
 function defaults(){
  return {
   benchPizza:6, ovenPizza:4, benchFam:5, ovenFam:4, panino:3, meat:2, paninoExtra:1, fritti:3,
   readyBefore:10, margin:5, travel:10, rain:false, rainExtra:5, asap:25,
   ovens:2, ovenCap:6, famPerOven:3, perDriver:3, q1:12, q2:20,
   staff:{0:STAFF.weekend,1:STAFF.mon,2:STAFF.tue,3:STAFF.weekend,4:STAFF.weekend,5:STAFF.weekend,6:STAFF.weekend}
  };
 }
 /* b38.493 · أفران المحل من إعدادات الفرع (ops.forno في config/tenant.js): سعة الفرن، كام بيتزا في الربع ساعة، وإمتى الفرن التاني يشتغل.
    بتتاخد بس لو جدول الأفران المحفوظ هو الافتراضي اللي ما حدش عدّله (كل الأيام زي بعض ومن غير مواعيد). أول تعديل من الشاشة بيعلّم ovV ومن وقتها كلامك هو اللي يمشي. */
 function shopOv(){ try{ var v=window.TemplateConfig.get('ops.forno',''); return v?(typeof v==='string'?JSON.parse(v):v):null; }catch(e){ return null; } }
 function untouched(r){ if(r.ovV) return false; var L=r.ovensL; if(!L) return true; for(var i=0;i<7;i++){ var a=L[i]; if(!Array.isArray(a)||a.length!==(L[0]||[]).length||a.some(function(o){ return o&&(o.from||o.to); })) return false; } return true; }
 function shopDay(S,d){ var a=[{n:'Forno 1',from:'',to:''}]; if(S.two&&(S.two.days||[]).indexOf(d)>=0) a.push({n:'Forno 2',from:S.two.from||'',to:S.two.to||''}); return a; }
 function ymd(t){ var d=new Date(t); return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
 function cfg(){
  var d=defaults(), r=jget(CK,{}), S=shopOv(), un=untouched(r);
  if(S){ if(S.q1) d.q1=S.q1; if(S.q2) d.q2=S.q2; if(S.cap){ d.ovenCap=S.cap; if(!r.ovV&&r.ovenCap===6) r.ovenCap=S.cap; } }
  Object.keys(d).forEach(function(k){ if(k==='staff') return; if(typeof d[k]==='number'){ if(typeof r[k]==='number'&&r[k]>=0) d[k]=r[k]; } else if(typeof d[k]==='boolean'){ if(typeof r[k]==='boolean') d[k]=r[k]; } });
  if(r.staff && typeof r.staff==='object'){ Object.keys(r.staff).forEach(function(k){ if(Array.isArray(r.staff[k])) d.staff[k]=r.staff[k]; }); }
  var nz=function(L){ return (L||[]).map(function(p){ var q={n:String((p&&p.n)||''),r:Array.isArray(p&&p.r)?p.r.slice():[],d:String((p&&p.d)||''),from:fixT(p&&p.from),to:fixT(p&&p.to)};
   if(!q.from && !q.to){ var m=/\s*\(\s*(\d{1,2})[:.](\d{2})\s*[-\u2013]\s*(\d{1,2})[:.](\d{2})\s*\)\s*$/.exec(q.n); if(m){ q.from=fixT(m[1]+':'+m[2]); q.to=fixT(m[3]+':'+m[4]); q.n=q.n.replace(m[0],'').trim()||q.n; } }
   return q; }); };
  Object.keys(d.staff).forEach(function(k){ d.staff[k]=nz(d.staff[k]); });
  var leg=(typeof r.ovens==='number'&&r.ovens>=0)?Math.min(6,Math.round(r.ovens)):d.ovens;
  var mk=function(n){ var a=[]; for(var i=0;i<Math.max(1,n);i++) a.push({n:'Forno '+(i+1),from:'',to:''}); return a; };
  d.ovensL={};
  for(var dd=0;dd<7;dd++){ var src=(r.ovensL&&Array.isArray(r.ovensL[dd]))?r.ovensL[dd]:mk(leg); d.ovensL[dd]=src.map(function(o,i){ return {n:String((o&&o.n)||('Forno '+(i+1))),from:fixT(o&&o.from),to:fixT(o&&o.to)}; }); }
  if(S&&un) for(dd=0;dd<7;dd++) d.ovensL[dd]=shopDay(S,dd);
  d.ovV=r.ovV?1:0; d.ovDay=r.ovDay&&r.ovDay.d===ymd(Date.now())?r.ovDay:null; /* «النهارده بس» */
  return d;
 }
 function save(C){ C.ovV=1; jset(CK,C); try{ localStorage.setItem('bp_plan_cfg_t',String(Date.now())); }catch(e){} pushShared(); }
 var PK='piano_cfg', pushT=0;
 function sbc(){ try{ return (typeof sb!=='undefined')?sb:null; }catch(e){ return null; } }
 function pushShared(){ clearTimeout(pushT); pushT=setTimeout(function(){ var c=sbc(), r=role(); if(!c||(r!=='manager'&&r!=='cashier')) return;
  try{ Promise.resolve(c.from('bp36_data').upsert({key:PK,data:{cfg:cfg(),t:+localStorage.getItem('bp_plan_cfg_t')||Date.now()},updated_at:new Date().toISOString()})).then(function(x){ if(x&&x.error) console.warn('[bpPiano] impostazioni non condivise',x.error.message); }); }catch(e){} },800); }
 function pullShared(){ var c=sbc(); if(!c) return;
  try{ Promise.resolve(c.from('bp36_data').select('data').eq('key',PK).maybeSingle()).then(function(x){
   var d=x&&!x.error&&x.data&&x.data.data; if(!d||!d.cfg) return;
   jset('bp_plan_pd',+d.cfg.perDriver||3);
   var lt=+localStorage.getItem('bp_plan_cfg_t')||0;
   if(allowed() && (+d.t||0)>lt){ jset(CK,d.cfg); try{ localStorage.setItem('bp_plan_cfg_t',String(d.t)); }catch(e){} if(openFlag){ var ae=document.activeElement; if(!(ae&&/INPUT/i.test(ae.tagName))) paint(); } }
  }).catch(function(){}); }catch(e){} }
 function todayStaff(C){ return C.staff[new Date().getDay()] || C.staff[0] || []; }
 function ovensOn(C,t){ var d=new Date(t), L=(C.ovensL&&(C.ovensL[d.getDay()]||C.ovensL[0]))||[]; if(!C.ovDay||C.ovDay.d!==ymd(t)) return L; var a=[]; for(var i=0;i<C.ovDay.n;i++) a.push({n:(L[i]||{}).n||('Forno '+(i+1)),from:'',to:''}); return a; }
 function todayOvens(C){ return ovensOn(C,Date.now()); }
 /* b38.493 · المصدر الوحيد لسعة الفرن (242 و241 و247 و401 و404 بيقروا من هنا). الفرن التاني من غير حد تاني على البيتزا ما بيزوّدش السعة */
 function ovenAt(t,C){ C=C||cfg(); var d=new Date(t), m=d.getHours()*60+d.getMinutes(), L=ovensOn(C,t), n=L.length?L.filter(function(o){ return inWin(o,m); }).length:1,
   p=(C.staff[d.getDay()]||[]).filter(function(x){ return (x.r||[]).indexOf('pizza')>=0&&inWin(x,m); }).length, e=n<2?n:Math.min(n,Math.max(1,p));
   return {ovens:n, people:p, use:e, cap:e<=0?0:e===1?C.q1:Math.round(C.q2*e/2), alone:n>1&&e<2}; }
 var OC=null, OT=0; function cq(){ if(!OC||Date.now()-OT>1500){ OC=cfg(); OT=Date.now(); } return OC; }
 window.bpOven={at:function(t){ return ovenAt(t==null?Date.now():t,cq()); }, cap:function(t){ return ovenAt(t==null?Date.now():t,cq()).cap; }, unit:function(size){ var C=cq(); return /maxi|famigl/i.test(String(size||''))?C.ovenCap/Math.max(1,C.famPerOven):1; }};
 /* b38.505 · مواعيد فتح المحل: من «restaurant.hours» (إعدادات الفرع)، والقفل = الأبعد بينها وبين نهاية وردية بالليل. من غير مواعيد مكتوبة = مفتوح دايمًا.
    at(t) مفتوح؟ · next(t) أول لحظة فتح (t نفسها لو مفتوح) */
 function shopHrs(){ var h=''; try{ h=String(window.TemplateConfig.get('restaurant.hours','')||''); }catch(e){}
  var m=/(\d{1,2})[:.](\d{2})\s*[-\u2013\u2014]\s*(\d{1,2})[:.](\d{2})/.exec(h); if(!m) return null; var a=+m[1]*60+ +m[2], b=+m[3]*60+ +m[4], e=null;
  try{ e=t2m(window.bpShift.cfg().end); }catch(x){} if(b>a&&e!=null&&e>b) b=e; return a===b?null:{a:a,b:b}; }
 function shopAt(t){ var H=shopHrs(); if(!H) return true; var d=new Date(t), m=d.getHours()*60+d.getMinutes(); return H.b>H.a?(m>=H.a&&m<H.b):(m>=H.a||m<H.b); }
 window.bpAperto={at:function(t){ return shopAt(t==null?Date.now():t); }, next:function(t){ t=t==null?Date.now():t; if(shopAt(t)) return +t; var H=shopHrs(), d=new Date(t); d.setHours(Math.floor(H.a/60),H.a%60,0,0); if(d.getTime()<t) d.setDate(d.getDate()+1); return d.getTime(); }};
 function fixT(v){ var m=/^(\d{1,2})[:.](\d{2})/.exec(String(v||'')); if(!m) return ''; var h=+m[1], mi=+m[2]; if(h>23||mi>59) return ''; return pad(h)+':'+pad(mi); }
 function t2m(v){ var m=/^(\d{1,2})[:.](\d{2})/.exec(String(v||'')); return m?(+m[1])*60+(+m[2]):null; }
 /* persona/forno attivo al minuto m (vuoto = tutto il giorno; fine < inizio = oltre la mezzanotte) */
 function inWin(p,m){ var a=t2m(p&&p.from), b=t2m(p&&p.to); if(a==null&&b==null) return true; if(a==null) a=0; if(b==null) b=1439; if(b<a) b+=1440; m=((Math.round(m)%1440)+1440)%1440; return (m>=a&&m<=b)||(m+1440>=a&&m+1440<=b); }
 function tfield(attrs,lab,val){ return '<span class="pn-tf"><span>'+lab+'</span><input type="time" '+attrs+' value="'+esc(val||'')+'"></span>'; }

 /* ---------- lettura ordini ---------- */
 function ordList(){ try{ return (typeof orders!=='undefined' && orders) ? orders : []; }catch(e){ return []; } }
 function itemsOf(o){ try{ return itemsByOrder.get(o.id)||[]; }catch(e){ return []; } }
 function stat(o){ try{ return normStatus(o.status); }catch(e){ return String(o.status||''); } }
 function isToday(d){ var n=new Date(); return d.getFullYear()===n.getFullYear()&&d.getMonth()===n.getMonth()&&d.getDate()===n.getDate(); }
 function isDeliv(o){ return /consegna|domicilio/i.test(String(o.order_type||'')); }
 function dueOf(o,C){
  try{
   if(o.is_scheduled && o.scheduled_at){ var d=new Date(o.scheduled_at); if(!isNaN(d) && isToday(d)) return d.getHours()*60+d.getMinutes(); return null; }
   var c=o.created_at?new Date(o.created_at):null; if(c && isNaN(c.getTime())) c=null;
   if(c && !isToday(c)) return null;
   var m=/^(\d{1,2})[:.](\d{2})/.exec(splitTimeAndNotes(o.notes).time||'');
   if(m) return (+m[1])*60+(+m[2]);
   if(c) return c.getHours()*60+c.getMinutes()+C.asap;
  }catch(e){}
  return null;
 }
 function analyze(o){
  var r={pz:0,fam:0,pan:0,fr:0};
  itemsOf(o).forEach(function(i){
   try{
    if(bpIsSvc(i.product_name)) return;
    var q=Number(i.quantity||1)||1, base=splitProductAndMods(i.product_name).baseName;
    var nm=(base+' '+(i.size||'')).toLowerCase(), maxi=String(i.size||'').toLowerCase().indexOf('maxi')>=0;
    var fd={f:0,d:0}; try{ fd=bpItemFD(i)||fd; }catch(e){}
    r.fr+=Number(fd.f)||0;
    try{ var wc0=bpWorkCat(i); if(wc0 && wc0.k==='pizza' && wc0.fries>0) r.fr+=wc0.fries; }catch(e){}
    if(/(^|\s)(coca|fanta|sprite|acqua|birra|red bull|bibita|thè|the|aranciata)/.test(nm) && !/pizz|panin|kebab/.test(nm)) return;
    if(/patatin|fritt|supplì|supplì|nuggets|anelli|crocchette|olive ascolane/.test(nm) && !/pizz|panin|kebab|menu/.test(nm)){ r.fr+=q; return; }
    if(/met[àa]\s*met[àa]|½|calzon/.test(nm) || /pizz/.test(nm)){ if(maxi) r.fam+=q; else r.pz+=q; return; }
    if(/piadin|panin|kebab|kebap|burger|durum|falafel/.test(nm)){ r.pan+=q; return; }
    if(maxi) r.fam+=q; else r.pz+=q;
   }catch(e){}
  });
  return r;
 }

 /* ---------- calcolo del piano ---------- */
 function outPeople(staff){
  var res=[]; try{
   var st=(typeof window.__bpGiriState==='function')?window.__bpGiriState():null; if(!st||!st.slots) return res;
   var outS={}; ordList().forEach(function(o){ if(stat(o)==='In consegna' && o.route_driver){ outS[String(o.route_driver).toLowerCase()]=1; } });
   var gone={}; st.slots.forEach(function(sl){ if(sl.email && outS[String(sl.email).toLowerCase()]) gone[sl.id]=1; });
   staff.forEach(function(p){ if(p.d && gone[p.d]) res.push(p); });
  }catch(e){} return res;
 }
 function buildPlan(){
  var C=cfg(), staff=todayStaff(C), ovL=todayOvens(C), now=new Date(), nm=now.getHours()*60+now.getMinutes();
  var outP=outPeople(staff), act=staff.filter(function(p){ return outP.indexOf(p)<0; });
   var pzReal=act.filter(function(p){ return (p.r||[]).indexOf('pizza')>=0; }), kbReal=act.filter(function(p){ return (p.r||[]).indexOf('kebab')>=0; });
  var pzL=pzReal.length?pzReal:[{}], kbL=kbReal.length?kbReal:[{}];
  var benches=pzL.length, kebabW=kbL.length;
  function nAt(L,m){ var n=0; L.forEach(function(p){ if(inWin(p,m)) n++; }); return n; }
  var d0=new Date(); d0.setHours(0,0,0,0); var OA={};
  function oAt(m){ m=Math.round(m); return OA[m]||(OA[m]=ovenAt(d0.getTime()+m*60000,C)); }
  function capAt(m){ return oAt(m).use*Math.max(1,C.ovenCap); }
  var shift=jget(SK,{}), rows=[];
  ordList().forEach(function(o){
   var s=stat(o); if(s!=='Nuovo' && s!=='In preparazione') return;
   var due=dueOf(o,C); if(due==null) return;
   var a=analyze(o), deliv=isDeliv(o);
   var travel=deliv?(C.travel+(C.rain?C.rainExtra:0)):0;
   var target=due-travel-C.readyBefore-C.margin;
   var bench=0, oven=0;
   if(a.fam>0){ bench=Math.max(bench,C.benchFam); oven=Math.max(oven,C.ovenFam); }
   if(a.pz>0){ bench=Math.max(bench,C.benchPizza); oven=Math.max(oven,C.ovenPizza); }
   var kb=a.pan>0 ? C.panino+C.meat+Math.max(0,a.pan-4)*C.paninoExtra : 0;
   var fr=a.fr>0 ? C.fritti : 0;
   var kw=Math.max(1,nAt(kbL,target)); var st= kw>=2 ? Math.max(kb,fr) : kb+fr;
   var slots=a.pz+a.fam*(C.ovenCap/Math.max(1,C.famPerOven));
   if(slots>0){ var oq=oAt(target), bn=Math.max(1,Math.min(benches,oq.people||1)); if(oq.cap>0) bench=Math.max(bench,Math.round(slots*15/oq.cap*bn)); } /* الأوردر الكبير بياخد وقته: 15 بيتزا = ربع ساعة بفرن واحد */
   rows.push({o:o,id:o.id,s:s,due:due,deliv:deliv,a:a,target:target,bench:bench,oven:oven,st:st,slots:slots,ovenIn:null,benchStart:null,stStart:null,start:null,sh:+shift[o.id]||0});
  });
  /* programmazione all'indietro: forni (capienza) → banchi → postazione kebab/fritti */
  var cap=capAt(nm), load={}, byT=rows.filter(function(r){ return r.s==='Nuovo'; }).sort(function(x,y){ return y.target-x.target; });
  var bs=[]; for(var b=0;b<benches;b++) bs.push(1e9);
  var ks=[]; for(var k=0;k<kebabW;k++) ks.push(1e9);
  byT.forEach(function(r){
   var starts=[];
   if(r.bench>0){
    var ov=Math.max(1,r.oven), inT=r.target-ov, key0=Math.floor(inT/ov), key=key0, tries=0;
    while(((load[key]||0)+r.slots>capAt(key*ov)) && tries<12){ key--; tries++; }
    if(capAt(key*ov)<=0){ key=key0; r.noOven=true; }
    load[key]=(load[key]||0)+r.slots;
    r.ovenIn=(key===key0)?inT:((key+1)*ov-1);
    var bi0=-1; for(var j=0;j<bs.length;j++){ if(!inWin(pzL[j],r.ovenIn)) continue; if(bi0<0||bs[j]>bs[bi0]) bi0=j; } if(bi0<0){ bi0=0; for(var j3=1;j3<bs.length;j3++) if(bs[j3]>bs[bi0]) bi0=j3; }
    var end=Math.min(r.ovenIn, bs[bi0]); r.benchStart=end-r.bench; bs[bi0]=r.benchStart; starts.push(r.benchStart);
   }
   if(r.st>0){
    var ki=-1; for(var q=0;q<ks.length;q++){ if(!inWin(kbL[q],r.target)) continue; if(ki<0||ks[q]>ks[ki]) ki=q; } if(ki<0){ ki=0; for(var q3=1;q3<ks.length;q3++) if(ks[q3]>ks[ki]) ki=q3; }
    var e2=Math.min(r.target, ks[ki]); r.stStart=e2-r.st; ks[ki]=r.stStart; starts.push(r.stStart);
   }
   r.start=starts.length?Math.min.apply(null,starts):r.target;
  });
  rows.forEach(function(r){ if(r.start==null) r.start=r.target; r.start+=r.sh; });
  rows.sort(function(x,y){ return x.start-y.start; });
  /* infornate */
  var batches={}; rows.forEach(function(r){ if(r.s==='Nuovo' && r.ovenIn!=null && r.slots>0){ var mm=Math.round(r.ovenIn/ (C.ovenPizza||4))*(C.ovenPizza||4), key=hm(mm); (batches[key]=batches[key]||{t:key,m:mm,slots:0,list:[]}); batches[key].slots+=r.slots; batches[key].list.push(r); } });
  var bl=Object.keys(batches).map(function(k){ return batches[k]; }).sort(function(x,y){ return x.t<y.t?-1:1; });
  bl.forEach(function(b){ b.cap=capAt(b.m); });
  return {C:C,staff:staff,ovens:ovL,outP:outP,benches:benches,kebabW:kebabW,now:nm,rows:rows,batches:bl,cap:cap,cap15:oAt(nm).cap,alone:oAt(nm).alone,ovNow:oAt(nm).ovens,benchNow:nAt(pzReal,nm),kebabNow:nAt(kbReal,nm),drvNow:nAt(staff.filter(function(p){ return (p.r||[]).indexOf('consegne')>=0; }),nm)};
 }

 /* ---------- consegne: gruppi da 2-3 e assegnazione ai giri degli autisti ---------- */
 function hav(a,b){ var R=6371,r=Math.PI/180,dA=(b.lat-a.lat)*r,dO=(b.lng-a.lng)*r,x=Math.sin(dA/2)*Math.sin(dA/2)+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dO/2)*Math.sin(dO/2); return 2*R*Math.asin(Math.sqrt(x)); }
 function streetKey(a){ return String(a||'').toLowerCase().replace(/\d.*$/,'').replace(/[^a-zà-ú ]/g,' ').replace(/\s+/g,' ').trim(); }
 function geoOf(o){ try{ var q=(typeof normalizeDeliveryAddress==='function')?normalizeDeliveryAddress(o.address):o.address; var g=JSON.parse(localStorage.getItem('bp_giro_geo_v1')||'{}'); return g[String(q).toLowerCase()]||null; }catch(e){ return null; } }
 function giriState(){ try{ return (typeof window.__bpGiriState==='function')?window.__bpGiriState():null; }catch(e){ return null; } }
 function canAssign(){ var r=role(); return (r==='manager'||r==='cashier') && !!giriState() && typeof window.bpGiriOf==='function'; }
 function delivGroups(P){
  var C=P.C, gc={}; try{ gc=JSON.parse(localStorage.getItem('bp_giro_cfg')||'{}')||{}; }catch(e){}
  var win=+gc.win||15, km=+gc.km||2, max=Math.max(1,Math.round(C.perDriver)||3);
  var items=[];
  ordList().forEach(function(o){
   if(!isDeliv(o)||!o.address) return; var s=stat(o); if(s!=='Nuovo'&&s!=='In preparazione'&&s!=='Pronto') return;
   try{ if(window.bpGiriOf && window.bpGiriOf(o.id)) return; }catch(e){}
   var due=dueOf(o,C); if(due==null) return; var g=geoOf(o);
   items.push({id:o.id,o:o,s:s,t:due,lat:g&&g.lat,lng:g&&g.lng,geo:!!g,key:streetKey(o.address)});
  });
  items.sort(function(a,b){ return a.t-b.t; });
  function near(a,b){ if(a.geo&&b.geo) return hav(a,b)<=km; return !!a.key && a.key===b.key; }
  var used={}, out=[];
  items.forEach(function(seed){
   if(used[seed.id]) return; used[seed.id]=1; var g=[seed];
   while(g.length<max){
    var lo=Math.min.apply(null,g.map(function(x){return x.t;})), hi=Math.max.apply(null,g.map(function(x){return x.t;})), best=null, bd=1e9;
    items.forEach(function(x){ if(used[x.id]) return; if(Math.max(hi,x.t)-Math.min(lo,x.t)>win) return;
     var d=1e9; g.forEach(function(y){ if(near(x,y)){ var dd=(x.geo&&y.geo)?hav(x,y):0.5; if(dd<d) d=dd; } });
     if(d<bd){ bd=d; best=x; } });
    if(!best) break; used[best.id]=1; g.push(best);
   }
   out.push(g);
  });
  return out;
 }
 function slotLabel(sl,i){ return 'Giro '+(i+1)+(sl.name?' · '+sl.name:''); }
 var GCOL=[['#1570ef','#eff8ff'],['#dc6803','#fffaeb'],['#079455','#ecfdf3'],['#7a5af8','#f4f3ff'],['#d92d20','#fef3f2'],['#0e9384','#f0fdf9']];
 function gcol(i){ return GCOL[((i%GCOL.length)+GCOL.length)%GCOL.length]; }
 function gstyle(i){ var c=gcol(i); return '--c:'+c[0]+';--bg:'+c[1]; }
 function giIdx(id){ try{ var st=giriState(); if(!st||!st.slots||typeof window.bpGiriOf!=='function') return -1; var sid=window.bpGiriOf(id); if(!sid) return -1; for(var i=0;i<st.slots.length;i++) if(st.slots[i].id===sid) return i; }catch(e){} return -1; }
 function orderById(id){ var L=ordList(); for(var i=0;i<L.length;i++) if(String(L[i].id)===String(id)) return L[i]; return null; }
 function stChip(s){ return s==='Pronto'?'<span class="pn-chip g">✔ pronto</span>':(s==='In preparazione'?'<span class="pn-chip b">🔥 forno</span>':(s==='In consegna'?'<span class="pn-chip r">🛵 fuori</span>':'<span class="pn-chip">⏳ nuovo</span>')); }
 function slotInfo(st,P,C){
  var res=[]; if(!st||!st.slots) return res;
  st.slots.forEach(function(sl){
   var em=String(sl.email||'').toLowerCase(), outN=0, t0=1e9, n=0, outIds={};
   if(em) ordList().forEach(function(o){ if(String(o.route_driver||'').toLowerCase()===em && stat(o)==='In consegna'){ outN++; outIds[o.id]=1; var u=o.updated_at?new Date(o.updated_at):null; if(u&&!isNaN(u)){ var m=u.getHours()*60+u.getMinutes(); if(m<t0) t0=m; } } });
   (st.routes[sl.id]||[]).forEach(function(id){ if(!outIds[id]) n++; });
   var ret=null; if(outN){ ret=(t0<1e9?t0:P.now)+2*C.travel+4*outN; if(ret<P.now) ret=P.now+3; }
   res.push({out:outN>0,ret:ret,n:n});
  });
  return res;
 }
 function recommend(st,info,len,leave,max){
  var why='';
  for(var i=0;i<st.slots.length;i++){
   var f=info[i], nm=st.slots[i].name||('Giro '+(i+1));
   if(f.n+len>max){ if(i===0) why=nm+' pieno · '+nm+' مليان'; continue; }
   if(!f.out) return {i:i,kind:i===0?'ok':'need',why:why};
   if(f.ret<=leave) return {i:i,kind:'wait',ret:f.ret,why:why};
   if(i===0) why=nm+' fuori, rientra ~'+hm(f.ret)+' · '+nm+' برا ويرجع ~'+hm(f.ret);
  }
  return {i:-1,kind:'none',why:why};
 }
 function delivHtml(P){
  try{
   var C=P.C, G=delivGroups(P), st=giriState(), ok=canAssign(), max=Math.max(1,Math.round(C.perDriver)||3), trav=C.travel+(C.rain?C.rainExtra:0);
   if(!G.length && !(st&&st.slots)) return '';
   var info=slotInfo(st,P,C);
   var h='<div class="pn-sec"><h3>🛵 Giri · لفّات التوصيل <small style="font-weight:600;color:#667085">(max '+max+')</small></h3>';
   if(st&&st.slots){
    h+='<div class="pn-chips">'+st.slots.map(function(sl,i){ var n=(st.routes[sl.id]||[]).length; return '<span class="pn-gchip" style="'+gstyle(i)+'">'+esc(slotLabel(sl,i))+' <b>'+n+'/'+max+'</b>'+(sl.email?'':' ⚠️')+(info[i]&&info[i].out?' · 🛵 fuori ~'+hm(info[i].ret):'')+'</span>'; }).join('')+'</div>';
    st.slots.forEach(function(sl,i){
     var ids=st.routes[sl.id]||[], os=ids.map(orderById).filter(Boolean); if(!os.length) return;
     h+='<div class="pn-lane" style="'+gstyle(i)+'"><div class="pn-lane-h"><b>'+esc(slotLabel(sl,i))+'</b><span class="pn-cnt'+(os.length>max?' r':'')+'">'+os.length+'/'+max+'</span></div>';
     os.forEach(function(o,k){ var d=dueOf(o,C);
      h+='<div class="pn-ln"><span class="pn-n">'+(k+1)+'</span><div style="flex:1;min-width:0"><b>#'+esc(o.id)+'</b> '+esc(String(o.customer_name||'').split(' ')[0])+'<div class="pn-sub">'+esc(o.address||'')+(d!=null?' · '+hm(d):'')+'</div></div>'+stChip(stat(o))+'</div>'; });
     var first=Math.min.apply(null,os.map(function(o){ var d=dueOf(o,C); return d==null?1e9:d; }));
     if(first<1e9) h+='<div class="pn-sub" style="margin-top:6px">🛵 esce · يخرج <b>'+hm(first-trav)+'</b></div>';
     h+='</div>';
    });
   }
   h+='</div>';
   if(G.length){
    h+='<div class="pn-sec"><h3>📍 Da assegnare · محتاج تقسيم ('+G.length+')</h3>';
    G.forEach(function(g){
     var first=Math.min.apply(null,g.map(function(x){return x.t;})), leave=first-trav, ids=g.map(function(x){return x.id;}).join(','), late=leave<P.now-2, nGeo=g.filter(function(x){return x.geo;}).length;
     h+='<div class="pn-grp"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:15px">'+(g.length>1?g.length+' vicini · متقاربة':'Da solo · بمفرده')+'</b><span class="pn-t'+(late?' pn-late':'')+'">🛵 '+hm(leave)+'</span></div>';
     g.forEach(function(x){ h+='<div class="pn-sub" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><b>#'+esc(x.id)+'</b> '+esc(String(x.o.customer_name||'').split(' ')[0])+' · '+esc(x.o.address)+' · '+hm(x.t)+' '+stChip(x.s)+'</div>'; });
     if(g.length>1 && nGeo<g.length) h+='<div class="pn-sub">ℹ️ per via · بالشارع</div>';
     var rc=(st&&st.slots&&st.slots.length)?recommend(st,info,g.length,leave,max):null;
     if(rc){ var nm0=rc.i>=0?(st.slots[rc.i].name||('Giro '+(rc.i+1))):'';
      h+= rc.kind==='ok' ? '<div class="pn-rec ok">✅ <b>'+esc(nm0)+'</b> libero · فاضي</div>'
        : rc.kind==='wait' ? '<div class="pn-rec wait">⏳ Aspetta <b>'+esc(nm0)+'</b>, rientra ~'+hm(rc.ret)+' · استنى '+esc(nm0)+'</div>'
        : rc.kind==='need' ? '<div class="pn-rec need">⚠️ Serve <b>'+esc(nm0)+'</b>: '+esc(rc.why)+'</div>'
        : '<div class="pn-rec need">⛔ Nessun autista disponibile in tempo · لا يوجد سائق يلحق'+(rc.why?' ('+esc(rc.why)+')':'')+'</div>'; }
     if(ok&&st&&st.slots){ h+='<div class="pn-act">'+st.slots.map(function(sl,i){ var n=info[i]?info[i].n:0, isR=rc&&rc.i===i; return '<button class="pn-asg'+(isR?' rec':(rc&&rc.i>=0?' dim':''))+'" style="'+gstyle(i)+'" data-a="assign" data-s="'+esc(sl.id)+'" data-ids="'+esc(ids)+'">'+(isR?'⭐ ':'')+'G'+(i+1)+(sl.name?' · '+esc(sl.name):'')+'<br><small>'+n+' + '+g.length+(info[i]&&info[i].out?' · 🛵 fuori':'')+'</small></button>'; }).join('')+'</div>'; }
     h+='</div>';
    });
    if(ok && st && st.slots && st.slots.some(function(sl){return !sl.email;})) h+='<div class="pn-sub">⚠️ Giro senza autista collegato: non arriva sul telefono (⚙️ in Ordini aperti). · لفّة من غير سواق مربوط.</div>';
    h+='</div>';
   }
   return h;
  }catch(e){ try{ console.warn('[bpPiano] consegne',e); }catch(_){} return ''; }
 }
 function assignGroup(sid,ids){
  var done=0;
  ids.forEach(function(id){
   try{ if(window.bpGiriOf(id)===sid) return; }catch(e){}
   var b=document.createElement('button'); b.setAttribute('data-gi-pick',sid); b.setAttribute('data-gi-oid',String(id)); b.style.display='none'; document.body.appendChild(b);
   try{ b.click(); done++; }catch(e){} b.remove();
  });
  flash(done?('✅ '+done+' ordini nel giro · '+done+' طلب في الجولة'):'Già nel giro · موجود بالفعل');
  setTimeout(paint,800);
 }

 /* ---------- interfaccia ---------- */
 var css='#bpPn{position:fixed;inset:0;z-index:99950;background:#f2f4f7;color:#101828;overflow:auto;-webkit-overflow-scrolling:touch;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:0 0 40px}'
 +'#bpPn.hidden{display:none}#bpPn *{box-sizing:border-box}'
 +'#bpPn .pn-top{position:sticky;top:0;z-index:2;background:#101828;color:#fff;padding:10px 12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}'
 +'#bpPn .pn-top b{font-size:17px;flex:1;min-width:140px}'
 +'#bpPn button{font:inherit;border:0;border-radius:12px;min-height:44px;padding:0 14px;font-weight:800;cursor:pointer}'
 +'#bpPn .pn-x{background:#fff;color:#101828}#bpPn .pn-rain{background:#344054;color:#fff}#bpPn .pn-rain.on{background:#1570ef}'
 +'#bpPn .pn-sec{margin:12px;padding:12px;border-radius:16px;background:#fff;border:1px solid #d0d5dd}'
 +'#bpPn h3{margin:0 0 8px;font-size:15px}'
 +'#bpPn .pn-now{border:2px solid #d92d20;background:#fff5f4}#bpPn .pn-ok{border:2px solid #17b26a;background:#f0fdf4}'
 +'#bpPn .pn-big{font-size:22px;font-weight:900;line-height:1.2}#bpPn .pn-sub{font-size:13px;color:#475467;margin-top:2px}'
 +'#bpPn .pn-act{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}'
 +'#bpPn .pn-go{background:#16794b;color:#fff;flex:2;min-width:140px;min-height:54px;font-size:17px}'
 +'#bpPn .pn-sm{background:#eaecf0;color:#101828;flex:1;min-width:80px}'
 +'#bpPn .pn-row{display:grid;grid-template-columns:62px 1fr auto;gap:8px;align-items:center;padding:8px 0;border-top:1px solid #eaecf0}'
 +'#bpPn .pn-row:first-of-type{border-top:0}#bpPn .pn-t{font-size:18px;font-weight:900}'
 +'#bpPn .pn-late{color:#d92d20}#bpPn .pn-chip{display:inline-block;padding:2px 8px;border-radius:999px;background:#eaecf0;font-size:12px;font-weight:700;margin:2px 4px 0 0}'
 +'#bpPn .pn-chip.r{background:#fee4e2;color:#b42318}#bpPn .pn-chip.g{background:#d1fadf;color:#05603a}#bpPn .pn-chip.b{background:#d1e9ff;color:#175cd3}'
 +'#bpPn .pn-set label{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px solid #eaecf0;font-size:14px}'
 +'#bpPn .pn-set input[type=number]{width:70px;height:40px;font-size:16px;text-align:center;border:1px solid #d0d5dd;border-radius:10px}'
 +'#bpPn .pn-st{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:6px 0;border-top:1px solid #eaecf0}'
 +'#bpPn .pn-st input[type=text]{flex:1;min-width:120px;height:38px;border:1px solid #d0d5dd;border-radius:10px;padding:0 8px;font-size:15px}'
 +'#bpPn .pn-rc{padding:4px 10px;min-height:34px;border-radius:999px;background:#eaecf0;font-size:13px}#bpPn .pn-rc.on{background:#175cd3;color:#fff}'
 +'#bpPn .pn-del{background:#fee4e2;color:#b42318;min-height:34px;padding:0 10px}'
 +'#bpPn .pn-tf{display:flex;flex-direction:column;gap:1px;font-size:11px;font-weight:700;color:#667085;line-height:1.2}#bpPn .pn-tf input{height:38px;width:112px;border:1px solid #d0d5dd;border-radius:10px;padding:0 6px;font-size:15px;color:#101828;background:#fff}'
 +'#bpPnBtn .bpPnB{display:inline-block;min-width:18px;padding:0 5px;margin-left:4px;border-radius:999px;background:#98a2b3;color:#fff;font-size:12px;font-weight:900;text-align:center}'
 +'#bpPnBtn .bpPnB.hot{background:#d92d20;animation:bpPnP 1s infinite}@keyframes bpPnP{50%{opacity:.45}}';
 css+=css.split('}').filter(function(r){ return r.indexOf('#bpPn ')===0 && r.indexOf('.pn-top')<0 && r.indexOf('.pn-x')<0 && r.indexOf('.pn-rain')<0; }).map(function(r){ return r.replace(/#bpPn /g,'#bpPlanCard '); }).join('}')+'}';
 css+='#bpPn .pn-clk{font-size:20px;font-weight:900;margin-inline:4px}#bpPn .pn-top b{min-width:0}'
 +'#bpPn .pn-setbar{display:flex;align-items:center;gap:10px;width:calc(100% - 24px);margin:12px 12px 0;min-height:52px;padding:0 14px;border-radius:14px;background:#fff;border:1px solid #d0d5dd;color:#101828;text-align:start;box-shadow:0 1px 2px rgba(16,24,40,.06)}'
 +'#bpPn .pn-setbar b{font-size:15px}#bpPn .pn-setbar small{display:block;color:#667085;font-weight:600;font-size:12.5px;margin-top:2px}#bpPn .pn-out{margin:8px 12px 0;padding:8px 12px;border-radius:12px;background:#fee4e2;color:#b42318;font-size:14px}'
 +'#bpPn .pn-sheet{display:none;position:fixed;inset:0;z-index:5;background:rgba(16,24,40,.55)}#bpPn .pn-sheet.on{display:flex;align-items:flex-end;justify-content:center}'
 +'#bpPn .pn-sheet-in{background:#f2f4f7;width:min(100%,720px);max-height:92vh;overflow:auto;border-radius:20px 20px 0 0;padding-bottom:34px}'
 +'#bpPn .pn-sheet-h{position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 14px;background:#fff;border-bottom:1px solid #eaecf0;font-size:16px}'
 +'#bpPn .pn-sheet details>summary{display:none}#bpPn .pn-sheet .pn-sec{margin:10px}'
 +'#bpPn .pn-chips{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 6px}'
 +'#bpPn .pn-gchip{display:inline-block;padding:5px 12px;border-radius:999px;background:var(--bg);border:2px solid var(--c);color:var(--c);font-size:13px;font-weight:800}'
 +'#bpPn .pn-lane{margin:10px 0;padding:10px 12px;border-radius:14px;background:var(--bg);border:1px solid var(--c);border-inline-start:8px solid var(--c)}'
 +'#bpPn .pn-lane-h{display:flex;align-items:center;gap:8px;font-size:15px}#bpPn .pn-lane-h b{flex:1;color:var(--c)}'
 +'#bpPn .pn-cnt{background:var(--c);color:#fff;border-radius:999px;padding:2px 11px;font-size:13px;font-weight:900}#bpPn .pn-cnt.r{background:#d92d20}'
 +'#bpPn .pn-ln{display:flex;gap:10px;align-items:center;padding:7px 0;border-top:1px dashed rgba(16,24,40,.15);font-size:14px}'
 +'#bpPn .pn-n{flex:0 0 auto;width:26px;height:26px;border-radius:50%;background:var(--c);color:#fff;font-weight:900;display:flex;align-items:center;justify-content:center;font-size:13px}'
 +'#bpPn .pn-grp{margin:10px 0;padding:10px 12px;border-radius:14px;border:2px dashed #98a2b3;background:#fff}'
 +'#bpPn .pn-asg{flex:1;min-width:84px;min-height:50px;padding:4px 8px;background:var(--c);color:#fff;font-size:14px;line-height:1.25}#bpPn .pn-asg small{font-weight:600;opacity:.9}'
 +'#bpPn .pn-row.g{background:var(--bg);border-inline-start:6px solid var(--c);padding-inline-start:8px;border-radius:10px}'
 +'#bpPn .pn-gtag{display:inline-block;padding:2px 9px;border-radius:999px;background:var(--c);color:#fff;font-size:12px;font-weight:900;margin:2px 4px 0 0}'
 +'#bpPn .pn-asg.rec{outline:3px solid #101828;outline-offset:2px}#bpPn .pn-asg.dim{opacity:.55}#bpPn .pn-rec{margin:8px 0 2px;padding:7px 10px;border-radius:10px;font-size:13.5px}#bpPn .pn-rec.ok{background:#d1fadf;color:#05603a}#bpPn .pn-rec.wait{background:#d1e9ff;color:#175cd3}#bpPn .pn-rec.need{background:#fee4e2;color:#b42318;font-weight:700}body.bpPnOpen #bpGuideFab{display:none!important}';
 var ROLES=[['cassa','Cassa','الكاشير'],['pizza','Pizza','البيتزا'],['kebab','Kebab e fritti','الكباب والمقلي'],['consegne','Consegne','التوصيل']];
 var openFlag=false, setOpen=false;

 function ensureUI(){
  if(!$('bpPnCss')){ var st=document.createElement('style'); st.id='bpPnCss'; st.textContent=css; document.head.appendChild(st); }
  if(!$('bpPn')){ var d=document.createElement('div'); d.id='bpPn'; d.className='hidden no-print'; document.body.appendChild(d);
   d.addEventListener('click',onClick); d.addEventListener('change',onChange); d.addEventListener('input',onInput); }
  if(!$('bpPnBtn')){
   var k=document.querySelector('.tabs [data-tab="kitchen"]');
   if(k && k.parentNode){ var b=document.createElement('button'); b.type='button'; b.id='bpPnBtn'; b.className=k.className; b.setAttribute('data-tab','plan');
    b.innerHTML='🧭 Piano <span class="bpPnB" id="bpPnBadge">0</span>'; b.onclick=function(){ openPn(); }; k.parentNode.insertBefore(b,k.nextSibling); }
  }
 }

 /* ---------- punti di accesso: menu «Altro» (telefono), barra laterale (tablet), Impostazioni ---------- */
 function mountEntries(){
  try{
   var ok=allowed();
   var ok0=ok;
   var grid=document.querySelector('#settingsTab .bp-set-grid');
   if(grid && !$('bpPlanCard')){
    var c=document.createElement('div'); c.className='bp-set-card'; c.id='bpPlanCard'; c.style.borderTopColor='#175cd3';
    c.innerHTML='<div class="bp-set-head"><span class="bp-set-ico" style="background:#eff8ff;color:#175cd3">🧭</span><h3>'+LS('Piano di lavoro','خطة الشغل')+'</h3></div>'
     +'<p class="bp-set-desc">'+LS('Le stesse impostazioni della schermata Piano: se le cambi qui o là restano uguali.','نفس إعدادات شاشة الخطة: لو غيّرت هنا أو هناك بيتغيّروا مع بعض.')+'</p>'
     +'<button type="button" id="bpPlanOpenPn" style="min-height:44px;font-weight:900;width:100%;margin-bottom:8px">🧭 '+LS('Apri il Piano','افتح الخطة')+'</button>'
     +'<div id="bpPlanCardBody"></div>';
    grid.appendChild(c); $('bpPlanOpenPn').onclick=function(){ openPn(); };
    c.addEventListener('click',onClick); c.addEventListener('change',onChange);
    paintCard(buildPlan());
   }
   var pc=$('bpPlanCard'); if(pc) pc.style.display=ok?'':'none';
  }catch(e){ try{ console.warn('[bpPiano] entries',e); }catch(_){} }
 }
 function role(){ try{ return window.BP_ROLE; }catch(e){ return ''; } }
 function allowed(){ var r=role(); return r==='manager'||r==='cashier'||r==='kitchen'; }
 document.addEventListener('keydown',function(e){ if(e.key==='Escape' && window.__bpPnEsc) window.__bpPnEsc(); });
 function openPn(withSet){ ensureUI(); openFlag=true; document.body.classList.add('bpPnOpen'); $('bpPn').classList.remove('hidden'); paint(); if(withSet===true){ setOpen=true; paint(); } }
 function closePn(){ openFlag=false; setOpen=false; document.body.classList.remove('bpPnOpen'); var e=$('bpPn'); if(e) e.classList.add('hidden'); }
 function itemsTxt(r){
  var a=r.a, t=[];
  if(a.pz) t.push('🍕'+a.pz); if(a.fam) t.push('🍕XL'+a.fam); if(a.pan) t.push('🥙'+a.pan); if(a.fr) t.push('🍟'+a.fr);
  return t.join(' ')||'—';
 }
 function rowHtml(r,P){
  var late=r.s==='Nuovo' && r.start < P.now-2;
  var chips='<span class="pn-chip">'+esc(itemsTxt(r))+'</span><span class="pn-chip '+(r.deliv?'b':'')+'">'+(r.deliv?'🛵':'🛍️')+' '+hm(r.due)+'</span>';
  if(r.ovenIn!=null) chips+='<span class="pn-chip">🔥 '+hm(r.ovenIn)+'</span>';
  if(r.noOven) chips+='<span class="pn-chip r">⚠️ forno spento · الفرن مطفي</span>';
  if(r.s==='In preparazione') chips+='<span class="pn-chip g">in preparazione</span>';
  var who=esc(String(r.o.customer_name||'').split(' ')[0]||'');
  var left='<div class="pn-tl">'+(r.s==='In preparazione'?('<div class="pn-t">'+hm(r.due-(r.deliv?P.C.travel:0)-P.C.readyBefore)+'</div><div class="pn-sub">pronto</div>'):('<div class="pn-t'+(late?' pn-late':'')+'">'+hm(r.start)+'</div><div class="pn-sub">'+(late?('in ritardo '+(P.now-r.start)+'m'):'inizia')+'</div>'))+'</div>';
  var right= r.s==='Nuovo' ? '<button class="pn-sm" data-a="go" data-id="'+esc(r.id)+'">▶</button>' : '<button class="pn-sm" data-a="rdy" data-id="'+esc(r.id)+'">✔ Pronto</button>';
  var gi=giIdx(r.id); if(gi>=0) chips+='<span class="pn-gtag">G'+(gi+1)+'</span>';
   return '<div class="pn-row'+(gi>=0?' g':'')+'"'+(gi>=0?' style="'+gstyle(gi)+'"':'')+'>'+left+'<div><b>#'+esc(r.id)+'</b> '+who+'<div>'+chips+'</div></div>'+right+'</div>';
 }
 function paintCard(P){
  try{
   var body=$('bpPlanCardBody'); if(!body) return;
   var ae=document.activeElement; if(ae && body.contains(ae) && /INPUT/i.test(ae.tagName)) return;
   var d=$('bpPnSetC'), was=!!(d&&d.open);
   var _h=settingsHtml(P.C,P,'bpPnSetC'); if(body.__last===_h) return; body.__last=_h; body.innerHTML=_h;
   var n=$('bpPnSetC'); if(n && was) n.open=true;
  }catch(e){ try{ console.warn('[bpPiano] card',e); }catch(_){} }
 }
 function paint(){
  var P=buildPlan(); updateBadge(P); paintCard(P);
  var box=$('bpPn'); if(!box || !openFlag) return;
  var C=P.C, sc=box.scrollTop, hadSet=($('bpPnSet')&&$('bpPnSet').open);
  /* b38.480: الشكل الجديد من 427-bppiano2.js (لو رجّع null = القديم) */
  var nv=null; if(window.bpPnView){ try{ nv=bpPnView(P); }catch(e){ console.warn('[bpPiano] vista',e); } }
  box.classList.toggle('p2',nv!=null);
  var due=P.rows.filter(function(r){ return r.s==='Nuovo' && r.start<=P.now+1; });
  var h='<div class="pn-top"><b>🧭 Piano<small> · خطة الشغل</small></b><span class="pn-clk">'+hm(P.now)+'</span><button class="pn-rain" data-a="help" title="Guida · دليل">❓</button><button class="pn-rain'+(C.rain?' on':'')+'" data-a="rain">🌧 '+(C.rain?'ON':'OFF')+'</button><button class="pn-x" data-a="close">✕</button></div>';
  var dn=['Dom','Lun','Mar','Mer','Gio','Ven','Sab'][new Date().getDay()];
  h+='<button type="button" class="pn-setbar" data-a="gear"><span style="font-size:22px">⚙️</span><div style="flex:1;min-width:0"><b>Impostazioni · إعدادات</b><small>'+P.ovNow+' forni × '+C.ovenCap+' · strada 🛵 '+C.travel+'′ · '+C.perDriver+'/autista</small><small>👥 '+dn+' · pizza '+P.benchNow+' · kebab '+P.kebabNow+' · autisti '+P.drvNow+'</small></div><span>›</span></button>';
  if(P.outP&&P.outP.length) h+='<div class="pn-out">🛵 fuori · برا: <b>'+P.outP.map(function(p){return esc(p.n);}).join(', ')+'</b></div>';
  if(due.length){
   h+='<div class="pn-sec pn-now"><h3>▶ Inizia ora · ابدأ الآن</h3>';
   due.slice(0,3).forEach(function(r){
    var late=P.now-r.start;
    h+='<div style="padding:8px 0;border-top:1px solid #fecdca"><div class="pn-big">#'+esc(r.id)+' · '+esc(r.o.customer_name||'')+'</div><div class="pn-sub">'+esc(itemsTxt(r))+' · '+(r.deliv?'🛵 arriva ':'🛍️ pronto ')+hm(r.due)+(late>0?' · <b class="pn-late">ritardo '+late+' min</b>':'')+'</div>'
     +'<div class="pn-act"><button class="pn-go" data-a="go" data-id="'+esc(r.id)+'">✅ Inizia · ابدأ</button><button class="pn-sm" data-a="later" data-id="'+esc(r.id)+'">⏩ +5</button><button class="pn-sm" data-a="sooner" data-id="'+esc(r.id)+'">⬆️ −5</button></div></div>';
   });
   if(due.length>3) h+='<div class="pn-sub">+ altri '+(due.length-3)+'</div>';
   h+='</div>';
  } else {
   var nx=P.rows.filter(function(r){ return r.s==='Nuovo'; })[0];
   h+='<div class="pn-sec pn-ok"><h3>✅ Niente da iniziare adesso · لا شيء يبدأ الآن</h3><div class="pn-sub">'+(nx?('Prossimo: #'+esc(nx.id)+' alle '+hm(nx.start)+' (tra '+Math.max(0,nx.start-P.now)+' min)'):'Nessun ordine in coda')+'</div></div>';
  }
  h+=delivHtml(P);
   h+='<div class="pn-sec"><h3>Ordine di lavoro · ترتيب الشغل ('+P.rows.length+')</h3>';
  h+=P.rows.length?P.rows.map(function(r){ return rowHtml(r,P); }).join(''):'<div class="pn-sub">Nessun ordine di oggi in coda.</div>';
  h+='</div>';
  h+='<div class="pn-sec"><h3>🔥 Forni · الأفران ('+P.ovNow+' × '+C.ovenCap+' = '+P.cap+')</h3>'+((P.ovens||[]).some(function(o){ return o.from||o.to; })?'<div style="margin-bottom:6px">'+P.ovens.map(function(o){ return '<span class="pn-chip">'+esc(o.n)+' · '+(o.from||'00:00')+'–'+(o.to||'24:00')+'</span>'; }).join('')+'</div>':'');
  if(P.batches.length){ P.batches.slice(0,8).forEach(function(b){ var over=b.slots>b.cap; h+='<div class="pn-row" style="grid-template-columns:62px 1fr auto"><div class="pn-t">'+b.t+'</div><div>'+b.list.map(function(r){ return '<span class="pn-chip">#'+esc(r.id)+' '+esc(itemsTxt(r))+'</span>'; }).join('')+'</div><div class="pn-chip '+(over?'r':'g')+'">'+Math.round(b.slots*10)/10+'/'+b.cap+'</div></div>'; }); }
  else h+='<div class="pn-sub">Nessuna infornata pianificata.</div>';
  h+='</div>';
    if(nv!=null) h=nv;
    h+='<div id="bpPnSheet" class="pn-sheet'+(setOpen?' on':'')+'"><div class="pn-sheet-in"><div class="pn-sheet-h"><button class="pn-back" data-a="setclose">'+LS('‹ Indietro','› رجوع')+'</button><b>⚙️ '+LS('Impostazioni piano','إعدادات الخطة')+'</b><button class="pn-x" data-a="setclose">✕</button></div>'+settingsHtml(C,P)+'<div class="pn-sheet-ft"><button class="pn-done" data-a="setclose">✔ '+LS('Fatto','تمام')+'</button></div></div></div>';
  var _key=h.replace(/<span class="pn-clk">[^<]*<\/span>/,'');
  if(box.__key===_key && box.firstChild){ var _c=box.querySelector('.pn-clk'); if(_c) _c.textContent=hm(P.now); return; }
  box.__key=_key;
  var shIn=box.querySelector('.pn-sheet-in'), ssc=shIn?shIn.scrollTop:0;
  box.innerHTML=h;
  var sh2=box.querySelector('.pn-sheet-in'); if(sh2) sh2.scrollTop=ssc;
  if($('bpPnSet')) $('bpPnSet').open=true;
  box.scrollTop=sc;
 }
 /* b38.487 · إعدادات الخطة بالشكل الجديد: مربعات بـ − و +، اختيار اليوم، ونسخ اليوم لباقي الأسبوع. نفس الخانات ونفس الحفظ */
 var SD=-1; /* اليوم اللي بيتعدّل: -1 = النهارده */
 function sDay(){ return SD<0?new Date().getDay():SD; }
 function LS(a,b){ return window.bpL?bpL(a,b):a; }
 function num(k,ic,it,ar,C,step,sub){ return '<div class="ps-n"><i>'+ic+'</i><span><b>'+LS(it,ar)+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><button type="button" data-a="st" data-d="-'+(step||1)+'" aria-label="−">−</button><input type="text" inputmode="decimal" data-k="'+k+'" value="'+String(C[k]).replace('.',',')+'" aria-label="'+LS(it,ar)+'"><button type="button" data-a="st" data-d="'+(step||1)+'" aria-label="+">+</button></div>'; }
 function tf2(attrs,lab,val){ return '<label class="ps-t"><small>'+lab+'</small><input type="time" '+attrs+' value="'+esc(val||'')+'"></label>'; }
 function settingsHtml(C,P,did){
  var today=new Date().getDay(), d=sDay(), DN=[['Dom','الأحد'],['Lun','الاتنين'],['Mar','التلات'],['Mer','الأربع'],['Gio','الخميس'],['Ven','الجمعة'],['Sab','السبت']], M=LS('min','دقيقة');
  var staff=d===today?P.staff:(C.staff[d]||[]), ovens=d===today?(P.ovens||[]):((C.ovensL&&C.ovensL[d])||[]);
  var s='<details class="pn-sec pn-set ps" id="'+(did||'bpPnSet')+'" data-noar="1"><summary>⚙️ '+LS('Impostazioni piano','إعدادات الخطة')+'</summary>';
  s+='<div class="ps-d" role="tablist">'+[1,2,3,4,5,6,0].map(function(x){ return '<button type="button" role="tab" aria-selected="'+(x===d)+'" data-a="sday" data-i="'+x+'" class="'+(x===d?'on':'')+'"><b>'+LS(DN[x][0],DN[x][1])+'</b><small>'+(x===today?LS('oggi','النهارده'):((C.staff[x]||[]).length||'·'))+'</small></button>'; }).join('')+'</div>';
  s+='<section><h4>👥 '+LS('Chi lavora','مين شغال')+'</h4><p>'+LS('Tocca cosa fa ognuno. Orario vuoto = tutto il giorno.','دوس على شغل كل واحد. من غير ميعاد = طول اليوم.')+'</p>';
  staff.forEach(function(p,i){
   s+='<div class="ps-p"><div class="ps-h"><input type="text" data-sn="'+i+'" value="'+esc(p.n)+'" aria-label="'+LS('Nome','الاسم')+'"><button type="button" class="pn-del" data-a="del" data-i="'+i+'" aria-label="'+LS('Togli','شيل')+'">🗑</button></div><div class="ps-r">'+
    ROLES.map(function(R){ var on=(p.r||[]).indexOf(R[0])>=0; return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" data-a="role" data-i="'+i+'" data-r="'+R[0]+'"><i>'+({cassa:'💶',pizza:'🍕',kebab:'🥙',consegne:'🛵'})[R[0]]+'</i>'+LS(R[1],R[2])+'</button>'; }).join('')+'</div><div class="ps-w">'+tf2('data-sti="'+i+'" data-stf="from"',LS('Dalle','من'),p.from)+tf2('data-sti="'+i+'" data-stf="to"',LS('Alle','لحد'),p.to)+'</div>';
   if((p.r||[]).indexOf('consegne')>=0){ var gs=(typeof window.__bpGiriState==='function')?window.__bpGiriState():null;
    if(gs&&gs.slots){ s+='<select data-sd="'+i+'"><option value="">🛵 '+LS('Quale giro?','أنهي لفة؟')+'</option>'+gs.slots.map(function(sl,j){ return '<option value="'+esc(sl.id)+'"'+(p.d===sl.id?' selected':'')+'>'+esc(slotLabel(sl,j))+'</option>'; }).join('')+'</select>'; } }
   s+='</div>';
  });
  if(!staff.length) s+='<p class="ps-e">'+LS('Nessuno segnato per questo giorno.','مفيش حد متسجّل في اليوم ده.')+'</p>';
  s+='<button type="button" class="ps-a" data-a="add">＋ '+LS('Aggiungi persona','زوّد شخص')+'</button></section>';
  s+='<section><h4>🔥 '+LS('Forni accesi','الأفران الشغالة')+'</h4><p>'+LS('Orario vuoto = acceso tutto il giorno.','من غير ميعاد = شغال طول اليوم.')+'</p>';
  ovens.forEach(function(o,i){ s+='<div class="ps-p"><div class="ps-h"><input type="text" data-ovi="'+i+'" data-ovf="n" value="'+esc(o.n)+'" aria-label="'+LS('Nome del forno','اسم الفرن')+'"><button type="button" class="pn-del" data-a="ovdel" data-i="'+i+'" aria-label="'+LS('Togli','شيل')+'">🗑</button></div><div class="ps-w">'+tf2('data-ovi="'+i+'" data-ovf="from"',LS('Si accende alle','يشتغل الساعة'),o.from)+tf2('data-ovi="'+i+'" data-ovf="to"',LS('Si spegne alle','يطفي الساعة'),o.to)+'</div></div>'; });
  s+='<button type="button" class="ps-a" data-a="ovadd">＋ '+LS('Aggiungi forno','زوّد فرن')+'</button><button type="button" class="ps-a ps-cp" data-a="copyw">📋 '+LS('Copia questo giorno su tutta la settimana','انسخ اليوم ده لباقي الأسبوع')+'</button></section>';
  s+='<section><h4>🍕 '+LS('Quanto ci vuole','بياخد وقت قد إيه')+'</h4><p>'+LS('In minuti. Il Piano calcola da qui quando iniziare.','بالدقايق. الخطة بتحسب منها إمتى تبدأ.')+'</p>'+
   num('benchPizza','🫓','Pizza sul banco','البيتزا على الرخامة',C)+num('ovenPizza','🔥','Pizza in forno','البيتزا في الفرن',C,.5)+num('benchFam','🫓','Famiglia sul banco','العائلية على الرخامة',C)+num('ovenFam','🔥','Famiglia in forno','العائلية في الفرن',C,.5)+num('panino','🥙','Panino o piadina','سندوتش أو بيادينا',C)+num('meat','🥩','Carne in più','لحمة زيادة',C)+num('paninoExtra','➕','Per ogni panino dopo il 4°','لكل سندوتش بعد الرابع',C)+num('fritti','🍟','Fritti','المقلي',C)+
   '<div class="ps-x">💡 '+LS('Una pizza: ','بيتزا واحدة: ')+'<b>'+(C.benchPizza+C.ovenPizza)+' '+M+'</b> · '+LS('una famiglia: ','عائلية: ')+'<b>'+(C.benchFam+C.ovenFam)+' '+M+'</b></div></section>';
  s+='<section><h4>⏱️ '+LS('Anticipo e strada','الاحتياطي والطريق')+'</h4>'+
   num('readyBefore','✅','Pronto prima dell’orario','يجهز قبل الميعاد بـ',C)+num('margin','🛟','Margine di sicurezza','احتياطي أمان',C)+num('travel','🛵','Strada per la consegna','طريق التوصيل',C)+num('rainExtra','🌧','In più se piove','زيادة لو بتمطر',C)+num('asap','⚡','«Subito» vuol dire tra','«حالًا» يعني بعد',C)+
   '<div class="ps-x">💡 '+LS('Consegna alle 20:00 con una pizza: si inizia alle ','توصيلة الساعة 20:00 فيها بيتزا: تبدأ الساعة ')+'<b><bdi>'+hm(1200-C.travel-C.readyBefore-C.margin-C.benchPizza-C.ovenPizza)+'</bdi></b></div></section>';
  s+='<section><h4>📦 '+LS('Quanto ci sta','السعة')+'</h4>'+num('q1','⏱️','Pizze ogni 15 min, 1 forno','بيتزا في الربع ساعة، بفرن واحد',C)+num('q2','⏱️','Pizze ogni 15 min, 2 forni','بيتزا في الربع ساعة، بفرنين',C,1,LS('con due persone alla pizza','لو فيه اتنين على البيتزا'))+num('ovenCap','🍕','Pizze in un forno','بيتزا في الفرن الواحد',C,1)+num('famPerOven','👨‍👩‍👧','Famiglia in un forno','عائلية في الفرن الواحد',C)+num('perDriver','🛵','Ordini per giro','أوردرات في اللفة',C,1,LS('di solito 2 o 3','المعتاد 2 أو 3'))+'</section>';
  s+='<button type="button" class="ps-a ps-rz" data-a="reset">↺ '+LS('Torna ai valori iniziali','رجّع الأرقام الأصلية')+'</button></details>';
  return s;
 }
 function updateBadge(P){
  var b=$('bpPnBadge'); if(!b) return;
  P=P||buildPlan(); var n=P.rows.filter(function(r){ return r.s==='Nuovo' && r.start<=P.now+1; }).length;
  bpW.txt(b,n); bpW.cn(b,'bpPnB'+(n?' hot':''));
 }

 function setStaff(fn){ var C=cfg(), d=sDay(); var L=(C.staff[d]||[]).map(function(p){ return {n:p.n,r:(p.r||[]).slice(),d:p.d||'',from:p.from||'',to:p.to||''}; }); fn(L); C.staff[d]=L; save(C); paint(); }
 function setOvens(fn){ var C=cfg(), d=sDay(); var L=((C.ovensL&&C.ovensL[d])||[]).map(function(o){ return {n:o.n,from:o.from||'',to:o.to||''}; }); fn(L); if(!C.ovensL) C.ovensL={}; C.ovensL[d]=L; save(C); paint(); }
 function onClick(e){
  var t=e.target.closest('button'); if(!t) return; var a=t.getAttribute('data-a'); if(!a) return;
  var id=t.getAttribute('data-id');
  if(a==='close'){ closePn(); return; }
  if(a==='gear'){ setOpen=true; SD=-1; paint(); return; }
  if(a==='st'){ var inp=t.parentNode.querySelector('input'); inp.value=String(Math.max(0,Math.round(((parseFloat(String(inp.value).replace(',','.'))||0)+Number(t.getAttribute('data-d')))*10)/10)); try{ navigator.vibrate&&navigator.vibrate(6); }catch(z){} inp.dispatchEvent(new Event('change',{bubbles:true})); return; }
  if(a==='sday'){ SD=+t.getAttribute('data-i'); if(SD===new Date().getDay()) SD=-1; paint(); return; }
  if(a==='copyw'){ if(!confirm(LS('Copiare persone e forni di questo giorno su tutti gli altri?','تنسخ ناس وأفران اليوم ده لكل الأيام التانية؟'))) return; var C9=cfg(), d9=sDay(); if(!C9.ovensL) C9.ovensL={}; for(var q9=0;q9<7;q9++) if(q9!==d9){ C9.staff[q9]=JSON.parse(JSON.stringify(C9.staff[d9]||[])); C9.ovensL[q9]=JSON.parse(JSON.stringify(C9.ovensL[d9]||[])); } save(C9); flash('✅ '+LS('Copiato su tutta la settimana','اتنسخ لكل الأسبوع')); paint(); return; }
  if(a==='setclose'){ setOpen=false; paint(); return; }
  if(a==='help'){ try{ window.bpGuideOpen('piano'); }catch(er){} return; }
  if(a==='assign'){ assignGroup(t.getAttribute('data-s'),String(t.getAttribute('data-ids')||'').split(',').filter(Boolean).map(function(x){ return isNaN(+x)?x:+x; })); return; }
  if(a==='ovday'){ var C8=cfg(), n8=+t.getAttribute('data-n'); C8.ovDay=n8?{d:ymd(Date.now()),n:n8}:null; save(C8); OC=null; try{ navigator.vibrate&&navigator.vibrate(8); }catch(z){} paint(); return; }
  if(a==='rain'){ var C=cfg(); C.rain=!C.rain; save(C); paint(); return; }
  if(a==='go'){ try{ updateOrderStatus(isNaN(+id)?id:+id,'In preparazione'); }catch(er){ flash('Errore · خطأ',true); } setTimeout(paint,700); return; }
  if(a==='rdy'){ try{ updateOrderStatus(isNaN(+id)?id:+id,'Pronto'); }catch(er){ flash('Errore · خطأ',true); } setTimeout(paint,700); return; }
  if(a==='later'||a==='sooner'){ var sh=jget(SK,{}); sh[id]=(+sh[id]||0)+(a==='later'?5:-5); jset(SK,sh); paint(); return; }
  if(a==='role'){ var i=+t.getAttribute('data-i'), r=t.getAttribute('data-r'); setStaff(function(L){ var x=L[i]; if(!x) return; var k=x.r.indexOf(r); if(k>=0) x.r.splice(k,1); else x.r.push(r); }); return; }
  if(a==='del'){ var j=+t.getAttribute('data-i'); setStaff(function(L){ L.splice(j,1); }); return; }
  if(a==='add'){ setStaff(function(L){ L.push({n:'Persona '+(L.length+1),r:[],d:'',from:'',to:''}); }); return; }
  if(a==='ovadd'){ setOvens(function(L){ L.push({n:'Forno '+(L.length+1),from:'',to:''}); }); return; }
  if(a==='ovdel'){ var jo=+t.getAttribute('data-i'); setOvens(function(L){ L.splice(jo,1); }); return; }
  if(a==='reset'){ if(confirm(LS('Ripristinare tutti i valori del piano?','ترجّع كل الأرقام للأصل؟'))){ try{ localStorage.removeItem(CK); localStorage.removeItem(SK); }catch(er){} paint(); } return; }
 }
 function onChange(e){
  var t=e.target; var k=t.getAttribute&&t.getAttribute('data-k');
  if(k){ var C=cfg(), v=parseFloat(String(t.value).replace(',','.')); if(!isFinite(v)||v<0) v=C[k]; C[k]=v; save(C); paint(); return; }
  var oi=t.getAttribute&&t.getAttribute('data-ovi');
  if(oi!=null){ var of0=t.getAttribute('data-ovf'); if(of0==='n'||of0==='from'||of0==='to'){ setOvens(function(L){ if(L[+oi]) L[+oi][of0]= of0==='n'?String(t.value||'').slice(0,40):fixT(t.value); }); } return; }
  var ti=t.getAttribute&&t.getAttribute('data-sti');
  if(ti!=null){ var tf0=t.getAttribute('data-stf'); if(tf0==='from'||tf0==='to'){ setStaff(function(L){ if(L[+ti]) L[+ti][tf0]=fixT(t.value); }); } return; }
  var sd=t.getAttribute&&t.getAttribute('data-sd');
  if(sd!=null){ setStaff(function(L){ if(L[+sd]) L[+sd].d=String(t.value||''); }); return; }
  var sn=t.getAttribute&&t.getAttribute('data-sn');
  if(sn!=null){ setStaff(function(L){ if(L[+sn]) L[+sn].n=String(t.value||'').slice(0,40); }); }
 }
 function onInput(e){ /* i campi si salvano su "change": niente ridisegno mentre si scrive */ }

 /* ---------- avvio ---------- */
 function tick(){
  try{
   try{ ['manager','cashier','kitchen'].forEach(function(r){ if(BP_TABS[r] && BP_TABS[r].indexOf('plan')<0) BP_TABS[r].push('plan'); }); }catch(e){}
   ensureUI(); var bt2=$('bpPnBtn'); if(bt2) bt2.classList.toggle('hidden',!allowed());
   if(!allowed()) return;
   if(openFlag){ var ae=document.activeElement; if(!setOpen && !(ae && $('bpPn') && $('bpPn').contains(ae) && /INPUT/i.test(ae.tagName))) paint(); } else updateBadge();
  }catch(er){ try{ console.warn('[bpPiano]',er); }catch(_){} }
 }
 try{ if(typeof bpAddTabLayer==='function'){ if(!window.__bpPnSw){ window.__bpPnSw=1; bpAddTabLayer(130,function(t,next){ if(t==='plan'){ openPn(); return; } return next(t); }); } } else console.error('[bp] bpAddTabLayer mancante: piano (tab plan) non attivo'); }catch(e){ try{ console.warn('[bpPiano] switchTab',e); }catch(_){} }
 /* b38.148: زرار/تاب الخطة من أول رسم لشريط التنقل (من غير ما يستنى أول tick بعد 1.5 ث) */
 function early(){ try{ ['manager','cashier','kitchen'].forEach(function(r){ if(window.BP_TABS && BP_TABS[r] && BP_TABS[r].indexOf('plan')<0) BP_TABS[r].push('plan'); }); ensureUI(); var b3=$('bpPnBtn'); if(b3) b3.classList.toggle('hidden',!allowed()); }catch(e){} }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',early); else early();
 setInterval(tick,5000); setTimeout(tick,1500); setInterval(pullShared,60000); setTimeout(pullShared,2500); setInterval(mountEntries,1200);
 window.bpPlanDue=function(){ try{ var P=buildPlan(); return P.rows.filter(function(r){ return r.s==='Nuovo' && r.start<=P.now+1; }).length; }catch(e){ return 0; } };
 window.__bpPnEsc=function(){ if(setOpen){ setOpen=false; paint(); } else if(openFlag){ closePn(); } };
 window.bpPiano={open:openPn,close:closePn,plan:buildPlan,cfg:cfg};
 window.bpPnApi={assign:assignGroup,hm:hm,groups:delivGroups,giri:giriState,slots:slotInfo,rec:recommend,col:gcol,byId:orderById,due:dueOf,can:canAssign,gi:giIdx,stat:stat,paint:paint,isOpen:function(){ return openFlag; },setOpen:function(){ return setOpen; }};
})();

