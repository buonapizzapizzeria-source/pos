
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
 function blank(){ var v=localStorage.getItem(CK), C; try{ localStorage.removeItem(CK); C=cfg(); }finally{ if(v!=null) localStorage.setItem(CK,v); } return C; } /* الأرقام الأصلية من غير ما نمسح المحفوظ */
 function shopOv(){ try{ var v=window.TemplateConfig.get('ops.forno',''); return v?(typeof v==='string'?JSON.parse(v):v):null; }catch(e){ return null; } }
 function untouched(r){ if(r.ovV) return false; var L=r.ovensL; if(!L) return true; for(var i=0;i<7;i++){ var a=L[i]; if(!Array.isArray(a)||a.length!==(L[0]||[]).length||a.some(function(o){ return o&&(o.from||o.to); })) return false; } return true; }
 function shopDay(S,d){ var a=[{n:'Forno 1',from:'',to:''}]; if(S.two&&(S.two.days||[]).indexOf(d)>=0) a.push({n:'Forno 2',from:S.two.from||'',to:S.two.to||''}); return a; }
 /* b38.517 · ناس المحل من ops.staff (config/tenant.js): {"all":[…],"5,6,0":[…]}. بيتاخد لو الجدول المحفوظ لسه الافتراضي (stV = اتعدّل من الشاشة) */
 function shopStaff(){ try{ var v=window.TemplateConfig.get('ops.staff',''); v=v?(typeof v==='string'?JSON.parse(v):v):null; return v&&Array.isArray(v.all)?v:null; }catch(e){ return null; } }
 function stUntouched(r){ if(r.stV) return false; if(!r.staff) return true; for(var i=0;i<7;i++) if((r.staff[i]||[]).some(function(p){ return !p||p.d||!/^(cassa|pizzaiolo|aiuto pizzaiolo|kebab \+ fritti|autista( \d)?|titolare|interno \(fa tutto\))$/i.test(String(p.n||'').trim()); })) return false; return true; } /* أسامي الوظايف العامة بس = لسه ما اتكتبش ناس بأساميهم */
 function isPz(p){ var r=(p&&p.r)||[]; return r.indexOf('pizza')>=0||r.indexOf('forno')>=0; }
 function has(p,k){ return k==='pizza'?isPz(p):((p&&p.r)||[]).indexOf(k)>=0; }
 /* b38.518 · «شغله يروح لمين»: لما q مش موجود (راحة، برّه، أو مش جاي) اللي متحدد في q.sub بياخد أدواره. here(q) = موجود جوه دلوقتي؟ */
 function duty(p,k,L,here){ return has(p,k)||(L||[]).some(function(q){ return q.sub&&q.n!==p.n&&q.sub.toLowerCase()===String(p.n).toLowerCase()&&has(q,k)&&!here(q); }); }
 function staffAll(C,t){ return (C.stDay&&C.stDay.d===ymd(t)?C.stDay.l:(C.staff[new Date(t).getDay()]||C.staff[0]))||[]; }
 function staffOn(C,t){ return staffAll(C,t).filter(function(p){ return !p.off; }); }
 function ymd(t){ var d=new Date(t); return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
 function cfg(){
  var d=defaults(), r=jget(CK,{}), S=shopOv(), un=untouched(r);
  if(S){ if(S.q1) d.q1=S.q1; if(S.q2) d.q2=S.q2; if(S.cap){ d.ovenCap=S.cap; if(!r.ovV&&r.ovenCap===6) r.ovenCap=S.cap; } }
  Object.keys(d).forEach(function(k){ if(k==='staff') return; if(typeof d[k]==='number'){ if(typeof r[k]==='number'&&r[k]>=0) d[k]=r[k]; } else if(typeof d[k]==='boolean'){ if(typeof r[k]==='boolean') d[k]=r[k]; } });
  if(r.staff && typeof r.staff==='object'){ Object.keys(r.staff).forEach(function(k){ if(Array.isArray(r.staff[k])) d.staff[k]=r.staff[k]; }); }
  var nz=function(L){ return (L||[]).map(function(p){ var q={n:String((p&&p.n)||''),r:Array.isArray(p&&p.r)?p.r.slice():[],d:String((p&&p.d)||''),from:fixT(p&&p.from),to:fixT(p&&p.to)}; if(p&&p.off) q.off=1; if(p&&(p.from2||p.to2)){ q.from2=fixT(p.from2); q.to2=fixT(p.to2); } if(p&&p.sub) q.sub=String(p.sub); pmFix(q);
   if(!q.from && !q.to){ var m=/\s*\(\s*(\d{1,2})[:.](\d{2})\s*[-\u2013]\s*(\d{1,2})[:.](\d{2})\s*\)\s*$/.exec(q.n); if(m){ q.from=fixT(m[1]+':'+m[2]); q.to=fixT(m[3]+':'+m[4]); q.n=q.n.replace(m[0],'').trim()||q.n; } }
   return q; }); };
  var SS=stUntouched(r)?shopStaff():null; if(SS) for(var s7=0;s7<7;s7++) d.staff[s7]=(SS[Object.keys(SS).filter(function(k){ return k.split(',').indexOf(String(s7))>=0; })[0]||'all']).map(function(p){ return Array.isArray(p.days)&&p.days.indexOf(s7)<0?Object.assign({},p,{off:1}):p; });
  d.stV=r.stV?1:0; Object.keys(d.staff).forEach(function(k){ d.staff[k]=nz(d.staff[k]); });
  d.stDay=r.stDay&&r.stDay.d===ymd(Date.now())&&Array.isArray(r.stDay.l)?{d:r.stDay.d,l:nz(r.stDay.l)}:null; /* «النهارده بس» */
  var leg=(typeof r.ovens==='number'&&r.ovens>=0)?Math.min(6,Math.round(r.ovens)):d.ovens;
  var mk=function(n){ var a=[]; for(var i=0;i<Math.max(1,n);i++) a.push({n:'Forno '+(i+1),from:'',to:''}); return a; };
  d.ovensL={};
  for(var dd=0;dd<7;dd++){ var src=(r.ovensL&&Array.isArray(r.ovensL[dd]))?r.ovensL[dd]:mk(leg); d.ovensL[dd]=src.map(function(o,i){ return pmFix({n:String((o&&o.n)||('Forno '+(i+1))),from:fixT(o&&o.from),to:fixT(o&&o.to)}); }); }
  if(S&&un) for(dd=0;dd<7;dd++) d.ovensL[dd]=shopDay(S,dd);
  d.ovV=r.ovV?1:0; d.ovDay=r.ovDay&&r.ovDay.d===ymd(Date.now())?r.ovDay:null; /* «النهارده بس» */
  return d;
 }
 function save(C){ C.ovV=1; if(!C.stV){ C=Object.assign({},C); delete C.staff; } OC=null; OW=null; jset(CK,C); try{ localStorage.setItem('bp_plan_cfg_t',String(Date.now())); }catch(e){} pushShared(); }
 var PK='piano_cfg', pushT=0;
 function sbc(){ try{ return (typeof sb!=='undefined')?sb:null; }catch(e){ return null; } }
 function shareCfg(){ var C=cfg(); if(!C.stV) delete C.staff; return C; } /* الجدول اللي ما اتعدّلش من الشاشة بييجي من إعدادات الفرع عند كل جهاز */
 function pushShared(){ clearTimeout(pushT); pushT=setTimeout(function(){ var c=sbc(), r=role(); if(!c||(r!=='manager'&&r!=='cashier')) return;
  try{ Promise.resolve(c.from('bp36_data').upsert({key:PK,data:{cfg:shareCfg(),t:+localStorage.getItem('bp_plan_cfg_t')||Date.now()},updated_at:new Date().toISOString()})).then(function(x){ if(x&&x.error) console.warn('[bpPiano] impostazioni non condivise',x.error.message); }); }catch(e){} },800); }
 function pullShared(){ var c=sbc(); if(!c) return;
  try{ Promise.resolve(c.from('bp36_data').select('data').eq('key',PK).maybeSingle()).then(function(x){
   var d=x&&!x.error&&x.data&&x.data.data; if(!d||!d.cfg) return;
   jset('bp_plan_pd',+d.cfg.perDriver||3);
   var lt=+localStorage.getItem('bp_plan_cfg_t')||0;
   if(allowed() && (+d.t||0)>lt){ jset(CK,d.cfg); try{ localStorage.setItem('bp_plan_cfg_t',String(d.t)); }catch(e){} if(openFlag){ var ae=document.activeElement; if(!(ae&&/INPUT/i.test(ae.tagName))) paint(); } }
  }).catch(function(){}); }catch(e){} }
 function todayStaff(C){ return staffOn(C,Date.now()); }
 /* b38.517 · مين برّه دلوقتي: الشخص مربوط بلفّته بالاختيار أو بنفس الاسم، وعنده أوردرات «في الطريق». بيرجّع {n, ret} ميعاد الرجوع بالدقايق */
 var OW=null, OWT=0;
 function slotOf(p,st){ if(!st||!st.slots) return null; var n=String(p.n||'').trim().toLowerCase(), b=null; st.slots.forEach(function(s){ if(p.d?s.id===p.d:(n&&String(s.name||'').trim().toLowerCase()===n)) b=b||s; }); return b; }
 function outNow(C){
  if(OW&&Date.now()-OWT<1500) return OW; var res=[]; OW=res; OWT=Date.now();
  try{ var st=giriState(); if(!st||!st.slots) return res; var d=new Date(), inf=slotInfo(st,{now:d.getHours()*60+d.getMinutes()},C);
   staffOn(C,Date.now()).forEach(function(p){ var s=slotOf(p,st), i=s?st.slots.indexOf(s):-1; if(i>=0&&inf[i]&&inf[i].out) res.push({n:p.n,ret:inf[i].ret,p:p}); });
  }catch(e){} return res;
 }
 function away(C,p,t){ if(ymd(t)!==ymd(Date.now())) return false; var d=new Date(t), m=d.getHours()*60+d.getMinutes(); return outNow(C).some(function(x){ return x.n===p.n&&m<x.ret; }); }
 function ovensOn(C,t){ var d=new Date(t), L=(C.ovensL&&(C.ovensL[d.getDay()]||C.ovensL[0]))||[]; if(!C.ovDay||C.ovDay.d!==ymd(t)){ var M=ovMan(C,t); if(!M.any) return L; if(!M.on.length) return L.slice(0,1); return L.length>1?L:L.concat(M.on.slice(0,1).map(function(p){ return {n:'Forno 2',from:p.from,to:p.to,from2:p.from2,to2:p.to2}; })); } /* b38.519: الفرن التاني بييجي ويمشي مع اللي ماسكه */ var a=[]; for(var i=0;i<C.ovDay.n;i++) a.push({n:(L[i]||{}).n||('Forno '+(i+1)),from:'',to:''}); return a; }
 function todayOvens(C){ return ovensOn(C,Date.now()); }
 /* b38.493 · المصدر الوحيد لسعة الفرن (242 و241 و247 و401 و404 بيقروا من هنا). الفرن التاني من غير حد تاني على البيتزا ما بيزوّدش السعة */
 function ovenAt(t,C){ C=C||cfg(); var d=new Date(t), m=d.getHours()*60+d.getMinutes(), L=ovensOn(C,t), n=L.length?L.filter(function(o){ return inWin(o,m); }).length:1,
   AL=staffAll(C,t), hr=function(x){ return !x.off&&inWin(x,m)&&!away(C,x,t); }, p=AL.filter(function(x){ return hr(x)&&duty(x,'pizza',AL,hr); }).length, e=n<2?n:Math.min(n,Math.max(1,p));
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
 /* b38.519 · «06:00» و«10:00» بنظام 12 ساعة: لو الميعاد صباحي وما ينفعش غير بالليل بيتحسب بالليل (18:00–10:00 = 18:00–22:00، 10:00–03:00 = 10:00–15:00) */
 function pmFix(p){
  if(!p) return p; var f=function(m){ return pad(Math.floor(m/60))+':'+pad(m%60); }, a=t2m(p.from), b=t2m(p.to), c=t2m(p.from2), e=t2m(p.to2);
  if(a!=null&&a>=60&&a<420){ a+=720; p.from=f(a); } if(a!=null&&b!=null&&b<a&&b>=60&&b<720&&b+720>a){ b+=720; p.to=f(b); }
  if(c!=null&&b!=null&&c<b&&c<720&&c+720>=b){ c+=720; p.from2=f(c); } if(c!=null&&e!=null&&e<c&&e>=60&&e<720&&e+720>c) p.to2=f(e+720); return p;
 }
 /* الأيام الثابتة: الشخص موجود في كل الأيام، واللي مش بييجي فيه عليه off (وساعتها شغله بيروح لـsub) */
 function wFind(C,n,w){ return (C.staff[w]||[]).filter(function(q){ return String(q.n).toLowerCase()===String(n).toLowerCase(); })[0]; }
 function wOn(C,n){ return [0,1,2,3,4,5,6].filter(function(w){ var q=wFind(C,n,w); return q&&!q.off; }); }
 function wSet(C,p,w,on){
  for(var i=0;i<7;i++){ var L=C.staff[i]=(C.staff[i]||[]).slice(), q=wFind(C,p.n,i), k=q?L.indexOf(q):L.length, x={n:p.n,r:(p.r||[]).slice(),d:p.d||'',from:p.from||'',to:p.to||'',from2:p.from2||'',to2:p.to2||'',sub:p.sub||''}; if(i===w?!on:!q||q.off) x.off=1; L[k]=x; }
  C.stV=1; return C;
 }
 /* اللي شغله الفرن بس (خالد): هو اللي بيشغّل الفرن التاني */
 function ovMan(C,t){ var L=staffAll(C,t).filter(function(p){ return (p.r||[]).indexOf('forno')>=0&&(p.r||[]).indexOf('pizza')<0; }); return {any:L.length>0,on:L.filter(function(p){ return !p.off; })}; }
 function inWin(p,m){ return inW1(p,m)||!!(p&&(p.from2||p.to2)&&(p.from||p.to)&&inW1({from:p.from2,to:p.to2},m)); } /* b38.518: وقتين في اليوم (قبل الراحة وبعدها) */
 function inW1(p,m){ var a=t2m(p&&p.from), b=t2m(p&&p.to); if(a==null&&b==null) return true; if(a==null) a=0; if(b==null) b=1439; if(b<a) b+=1440; m=((Math.round(m)%1440)+1440)%1440; return (m>=a&&m<=b)||(m+1440>=a&&m+1440<=b); }
 function tfield(attrs,lab,val){ return '<span class="pn-tf"><span>'+lab+'</span><input type="time" '+attrs+' value="'+esc(val||'')+'"></span>'; }

 /* ---------- lettura ordini ---------- */
 function ordList(){ try{ return (typeof orders!=='undefined' && orders) ? orders : []; }catch(e){ return []; } }
 function itemsOf(o){ if(o.__its) return o.__its; try{ return itemsByOrder.get(o.id)||[]; }catch(e){ return []; } }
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
/* b38.517 · الحساب من الأول:
    1) البيتزا خط واحد سرعته من bpOven (كام بيتزا في الربع ساعة)، فالأوردر الكبير بياخد وقته وبيدخل الفرن على دفعات ورا بعض.
    2) اللي «بيتعمل» دلوقتي محسوب. 3) لو جوه واحد بس (التاني خرج)، البيتزا والكباب ورا بعض مش مع بعض.
    4) بعد أحسن وقت للبداية (من الميعاد لورا) فيه حساب لقدام: est = هيوصل للزبون إمتى، late = هيتأخر كام دقيقة. */
 function buildPlan(V, skip){
  var C=cfg(), now=new Date(), nm=now.getHours()*60+now.getMinutes(), d0=new Date(); d0.setHours(0,0,0,0); d0=d0.getTime();
  var staff=todayStaff(C), ovL=todayOvens(C), out=outNow(C), outP=out.map(function(x){ return x.p; }), OA={}, CAP=Math.max(1,C.ovenCap), FU=C.ovenCap/Math.max(1,C.famPerOven);
  function inAt(p,m){ return inWin(p,m)&&!out.some(function(x){ return x.n===p.n&&m<x.ret; }); }
  var AL=staffAll(C,Date.now());
  function ppl(m,k){ var hr=function(q){ return !q.off&&inAt(q,m); }; return staff.filter(function(p){ return inAt(p,m)&&duty(p,k,AL,hr); }); }
  function solo(m){ var a=ppl(m,'pizza'), b=ppl(m,'kebab').filter(function(p){ return a.indexOf(p)<0; }); return a.length+b.length<=1; }
  function oAt(m){ m=Math.round(m); return OA[m]||(OA[m]=ovenAt(d0+m*60000,C)); }
  function capAt(m){ return oAt(m).use*CAP; }
  function rate(m){ return Math.max(1,oAt(m).cap||C.q1)/15; /* b38.520: الفرن مقفول والأوردر بدأ فعلاً: سرعة فرن واحد، مش بيتزا كل ربع ساعة */ }
  var shift=jget(SK,{}), rows=[], z=window.__pz;
  (V?ordList().concat([V]):ordList()).forEach(function(o){
   var s=stat(o); if(s!=='Nuovo' && s!=='In preparazione') return; if(skip!=null&&String(o.id)===String(skip)) return;
   var due=o===V?V.__due:dueOf(o,C); if(due==null) return;
   var a=o.__an||analyze(o), deliv=isDeliv(o), travel=deliv?(C.travel+(C.rain?C.rainExtra:0)):0, target=due-travel-C.readyBefore-C.margin;
   var lat=0, oven=0; if(a.fam>0){ lat=C.benchFam; oven=C.ovenFam; } if(a.pz>0){ lat=Math.max(lat,C.benchPizza); oven=Math.max(oven,C.ovenPizza); }
   var kb=a.pan>0?C.panino+C.meat+Math.max(0,a.pan-4)*C.paninoExtra:0, fr=a.fr>0?C.fritti:0, kn=Math.max(1,ppl(Math.max(target,nm),'kebab').length);
   var slots=a.pz+a.fam*FU, occ=slots/rate(Math.max(target,nm));
   rows.push({o:o,id:o.id,s:s,due:due,deliv:deliv,a:a,travel:travel,target:target,bench:slots>0?Math.max(lat,occ):0,occ:occ,oven:oven,st:kn>=2?Math.max(kb,fr):kb+fr,kn:kn,slots:slots,pend:!!o.online_pending,loads:[],ovenIn:null,benchStart:null,stStart:null,start:null,est:null,late:0,sh:+shift[o.id]||0});
  });
  /* اللي شغالين عليه: الباقي منه بيشغل الخط من دلوقتي */
  var busy=nm, busyK=nm;
  rows.forEach(function(r){
   if(r.s!=='In preparazione') return; var u=r.o.updated_at?new Date(r.o.updated_at):null, m0=u&&!isNaN(u)&&u.getTime()>=d0?(u.getTime()-d0)/60000:nm-60, el=Math.max(0,nm-m0), pd=false, kd=r.o.k_done===true;
   try{ pd=!!(z&&z.reqKeys(r.o).length&&z.allDone(r.o)); }catch(e){}
   var rp=pd||!r.slots?0:Math.max(0,r.occ-el), rk=kd?0:Math.max(0,r.st-el); busy+=rp; busyK+=rk/r.kn;
   if(r.slots>0) r.fOut=Math.max(nm,Math.max(pd?nm:busy,m0+r.bench)+r.oven); r.rdy=Math.max(nm,pd||!r.slots?nm:Math.max(busy,m0+r.bench)+r.oven,kd||!r.st?nm:busyK);
  });
  if(solo(nm)) busy=busyK=nm+(busy-nm)+(busyK-nm);
  /* من الميعاد لورا: آخر وقت ينفع نبدأ فيه */
  var fP=1e9, fK=1e9;
  rows.filter(function(r){ return r.s==='Nuovo'; }).sort(function(x,y){ return y.target-x.target||y.id-x.id; }).forEach(function(r){
   var so=solo(r.target), S=[]; r.solo=so;
   if(r.st>0){ var ek=Math.min(r.target,so?Math.min(fP,fK):fK); r.stStart=ek-r.st; fK=ek-r.st/r.kn; if(so) fK=fP=Math.min(fP,r.stStart); S.push(r.stStart); }
   if(r.slots>0){
    if(oAt(r.target).cap<=0) r.noOven=true;
    var e=Math.min(r.target-r.oven,fP), R=rate(r.target), cp=Math.max(CAP,capAt(r.target)), rem=r.slots, m=e, L=[]; r.benchStart=e-r.bench; fP=e-r.occ; if(so) fK=fP;
    for(var q=[];rem>0.01;){ var tk=Math.min(rem,cp); q.push(tk); rem-=tk; }
    while(q.length){ var t0=q.pop(); L.unshift({m:m,slots:t0}); m-=t0/R; }
    r.loads=L; r.ovenIn=L[0].m; S.push(r.benchStart);
   }
   r.start=S.length?Math.min.apply(null,S):r.target;
  });
  rows.forEach(function(r){ if(r.start==null) r.start=r.target; r.start=Math.floor(r.start+.01)+r.sh; });
  rows.sort(function(x,y){ return x.start-y.start||x.due-y.due; });
  /* لقدام: من دلوقتي وبالترتيب ده، كل أوردر هيخلص إمتى */
  var t=busy, tk=busyK, drv=staff.filter(function(p){ return has(p,'consegne')&&inWin(p,nm); }), dFree=drv.length?Math.min.apply(null,drv.map(function(p){ var x=out.filter(function(y){ return y.n===p.n; })[0]; return x?x.ret:nm; })):nm;
  rows.forEach(function(r){
   if(r.s==='Nuovo'){
    var so=solo(Math.max(t,nm)), pe=nm, ke=nm; if(so) t=tk=Math.max(t,tk);
    if(r.slots>0){ var fs=Math.max(t,nm,r.benchStart+r.sh); t=fs+r.occ; pe=fs+r.bench+r.oven; r.go=fs; r.fOut=nm>r.benchStart+r.sh?pe:r.benchStart+r.sh+r.bench+r.oven; }
    if(r.st>0){ var ks=Math.max(so?t:tk,nm,r.stStart+r.sh); ke=ks+r.st; tk=ks+r.st/r.kn; if(so) t=tk=ke; r.go=r.go==null?ks:Math.min(r.go,ks); }
    r.rdy=Math.max(pe,ke);
   }
   r.est=r.deliv?Math.max(r.rdy,dFree)+2+r.travel:r.rdy+2; r.late=Math.max(0,Math.round(r.est-r.due));
  });
  /* infornate */
  var batches={}, w=C.ovenPizza||4; rows.forEach(function(r){ if(r.s==='Nuovo') r.loads.forEach(function(l,i){ var mm=Math.round((l.m+r.sh)/w)*w, key=hm(mm), b=batches[key]=batches[key]||{t:key,m:mm,slots:0,list:[],part:{}}; b.slots+=l.slots; b.list.push(r); if(r.loads.length>1) b.part[r.id]=(i+1)+'/'+r.loads.length; }); });
  var bl=Object.keys(batches).map(function(k){ return batches[k]; }).sort(function(x,y){ return x.m-y.m; });
  bl.forEach(function(b){ b.cap=capAt(b.m); });
  var q0=oAt(nm);
  return {C:C,staff:staff,ovens:ovL,out:out,outP:outP,solo:solo(nm),benches:Math.max(1,q0.people),kebabW:Math.max(1,ppl(nm,'kebab').length),now:nm,rows:rows,batches:bl,cap:capAt(nm),cap15:q0.cap,alone:q0.alone,ovNow:q0.ovens,benchNow:ppl(nm,'pizza').length,kebabNow:ppl(nm,'kebab').length,drvNow:drv.length,lateN:rows.filter(function(r){ return r.late>2; }).length};
 }

 /* b38.525 · «Esce dal forno» على الوصل: نفس حساب الخطة. اللي لسه ما بدأش = وقته المخطط، واللي وقت بدايته فات = الوقت المتوقع. اللي ميعاده عدّى أو بره الخطة = الميعاد ناقص الطريق والتجهيز والهامش */
 function oven(o,items,due){
  var C=cfg(), now=new Date(), nm=now.getHours()*60+now.getMinutes(), s=stat(o), m=null, d=isDeliv(o);
  var V=Object.assign({},o,{id:-1,__its:items}), a=V.__an=analyze(V); if(!(a.pz+a.fam)) return null; V.__due=due;
  if((s==='Nuovo'||s==='In preparazione') && due>=nm && dueOf(o,C)!=null){ if(s!=='Nuovo') V.k_done=o.k_done; var r=buildPlan(V,o.id).rows.filter(function(x){ return x.id===-1; })[0]; if(r&&r.fOut!=null) m=s==='Nuovo'?r.fOut:Math.max(r.fOut,r.target); }
  if(m==null||isNaN(m)) m=due-(d?C.travel+(C.rain?C.rainExtra:0):0)-C.readyBefore-C.margin;
  m=((Math.floor(m+.01)%1440)+1440)%1440; return hm(m);
 }

 /* b38.518 · «قول للزبون»: أول ميعاد الأوردر ده يخلص فيه فعلاً ومن غير ما يأخّر حد وعدناه. نفس حساب الخطة (الفرن، اللي بيتعمل، مين جوه ومين برّه).
    q = {items:[{product_name,size,quantity}], deliv, skip}. بيرجّع {m, t, hh, min, solo, own} أو null. own=true يعني الوقت بتاع الأوردر نفسه، مش زحمة */
 var PC={};
 function promise(q){
  var now=new Date(), nm=now.getHours()*60+now.getMinutes(); if(!q||!q.items||!q.items.length) return null;
  var V={id:-1,status:'Nuovo',order_type:q.deliv?'Consegna':'Asporto',__its:q.items}, a=V.__an=analyze(V); if(!(a.pz+a.fam+a.pan+a.fr)) return null;
  var key=[nm,q.deliv?1:0,q.skip||'',JSON.stringify(a),localStorage.getItem('bp_plan_cfg_t'),ordList().map(function(o){ var s=stat(o); return s==='Completato'||s==='Annullato'?'':o.id+s+(o.notes||'').slice(0,12)+(o.k_done?1:0); }).join('')].join('|'); if(PC.k===key) return PC.v;
  var B={}, P0=buildPlan(null,q.skip); P0.rows.forEach(function(r){ B[r.id]=r.late; });
  function test(due){ V.__due=due; var P=buildPlan(V,q.skip), me=null, w=0; P.rows.forEach(function(r){ if(r.id===-1) me=r; else w=Math.max(w,r.late-(B[r.id]||0)); }); return {me:me,w:w}; }
  var x=test(nm), f=x.me?x.me.est:nm+20, m=Math.max(nm+5,Math.ceil(f/5)*5), first=m, ok=false;
  for(var i=0;i<36;i++){ x=test(m); if(x.me&&!x.me.noOven&&x.me.est<=m+1&&x.w<=2){ ok=true; break; } m+=5; }
  if(!ok) m=first;
  var d=new Date(); d.setHours(0,0,0,0); PC={k:key,v:{m:m,t:d.getTime()+m*60000,hh:hm(m),min:m-nm,solo:P0.solo,ahead:P0.rows.length,own:m===first&&!P0.rows.length}}; return PC.v;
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
   if(o.route_driver) return; try{ if(window.bpGiriOf && window.bpGiriOf(o.id)) return; }catch(e){} /* b38.517: أي حد شايله = متوزّع، حتى لو مالوش لفّة */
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
  var res=[]; if(!st||!st.slots) return res; var dr=staffAll(C,Date.now()).filter(function(p){ return has(p,'consegne')&&slotOf(p,st); }); /* مين من أصحاب اللفّات شغال النهارده */
  st.slots.forEach(function(sl){
   var em=String(sl.email||'').toLowerCase(), outN=0, t0=1e9, n=0, outIds={};
   if(em) ordList().forEach(function(o){ if(String(o.route_driver||'').toLowerCase()===em && stat(o)==='In consegna'){ outN++; outIds[o.id]=1; var u=o.out_at||o.updated_at?new Date(o.out_at||o.updated_at):null; if(u&&!isNaN(u)){ var m=u.getHours()*60+u.getMinutes(); if(m<t0) t0=m; } } });
   (st.routes[sl.id]||[]).forEach(function(id){ if(!outIds[id]) n++; });
   var ret=null; if(outN){ ret=(t0<1e9?t0:P.now)+2*C.travel+4*outN; if(ret<P.now) ret=P.now+3; }
   res.push({out:outN>0,ret:ret,n:n,off:dr.length>0&&!dr.some(function(p){ return !p.off&&slotOf(p,st)===sl&&inWin(p,P.now); })});
  });
  return res;
 }
 function recommend(st,info,len,leave,max){
  var why='';
  for(var i=0;i<st.slots.length;i++){
   var f=info[i], nm=st.slots[i].name||('Giro '+(i+1));
   if(f.off) continue; /* b38.517: مش شغال دلوقتي */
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
  var done=0, mx=Math.max(1,Math.round(cfg().perDriver)||3), st0=giriState(), n0=st0?((st0.routes[sid]||[]).filter(function(i){ var o=orderById(i); return o&&stat(o)!=='In consegna'&&ids.indexOf(i)<0; }).length+ids.length):0;
  if(n0>mx && !confirm(LS('Così il giro ha '+n0+' ordini (di solito max '+mx+'). Va bene?','كده اللفّة فيها '+n0+' أوردرات (المعتاد '+mx+' بالكتير). ماشي؟'))) return;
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
 var ROLES=[['cassa','Cassa e telefono','الكاسا والتليفون'],['pizza','Banco pizza','بنك البيتزا'],['forno','Forno','الفرن'],['kebab','Kebab e fritti','الكباب والمقلي'],['consegne','Consegne','التوصيل']];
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
     +'<p class="bp-set-desc">'+LS('Chi lavora, quanto ci vuole e quanti forni: da qui il programma calcola quando iniziare e quando uscire.','مين شغال، وكل حاجة بتاخد قد إيه، وكام فرن: من هنا البرنامج بيحسب تبدأ إمتى وتخرج إمتى.')+'</p>'
     +'<button type="button" id="bpPlanOpenPn" style="min-height:44px;font-weight:900;width:100%;margin-bottom:8px">🧭 '+LS('Apri il Piano','افتح الخطة')+'</button>'
     +'<button type="button" id="bpPlanOpenSet" style="min-height:44px;font-weight:900;width:100%">⚙️ '+LS('Tempi, persone e forni','الأوقات والناس والأفران')+'</button>';
    grid.appendChild(c); $('bpPlanOpenPn').onclick=function(){ openPn(); }; $('bpPlanOpenSet').onclick=function(){ openPn(true); };
   }
   var pc=$('bpPlanCard'); if(pc) pc.style.display=ok?'':'none';
  }catch(e){ try{ console.warn('[bpPiano] entries',e); }catch(_){} }
 }
 function role(){ try{ return window.BP_ROLE; }catch(e){ return ''; } }
 function allowed(){ var r=role(); return r==='manager'||r==='cashier'||r==='kitchen'; }
 document.addEventListener('keydown',function(e){ if(e.key==='Escape' && window.__bpPnEsc) window.__bpPnEsc(); });
 function openPn(withSet){ ensureUI(); var was=openFlag; openFlag=true; document.body.classList.add('bpPnOpen'); $('bpPn').classList.remove('hidden'); paint(); if(withSet===true) openSet(!was); }
 function closePn(){ openFlag=false; dropSet(); document.body.classList.remove('bpPnOpen'); var e=$('bpPn'); if(e) e.classList.add('hidden'); }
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
 function paint(){
  var P=buildPlan(); updateBadge(P);
  var box=$('bpPn'); if(!box || !openFlag || setOpen) return; /* b38.517: طول ما الإعدادات مفتوحة مفيش رسم من تحتها */
  var C=P.C, sc=box.scrollTop;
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
  var _key=h.replace(/<span class="pn-clk">[^<]*<\/span>/,'');
  if(box.__key===_key && box.firstChild){ var _c=box.querySelector('.pn-clk'); if(_c) _c.textContent=hm(P.now); return; }
  box.__key=_key;
  box.innerHTML=h;
  box.scrollTop=sc;
 }
 /* b38.487 · إعدادات الخطة بالشكل الجديد: مربعات بـ − و +، اختيار اليوم، ونسخ اليوم لباقي الأسبوع. نفس الخانات ونفس الحفظ */
 var SD=-1; /* اليوم اللي بيتعدّل: -1 = النهارده */
 function sDay(){ return SD<0?new Date().getDay():SD; }
 function LS(a,b){ return window.bpL?bpL(a,b):a; }
 function num(k,ic,it,ar,C,step,sub){ return '<div class="ps-n"><i>'+ic+'</i><span><b>'+LS(it,ar)+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><button type="button" data-a="st" data-d="-'+(step||1)+'" aria-label="−">−</button><input type="text" inputmode="decimal" data-k="'+k+'" value="'+String(C[k]).replace('.',',')+'" aria-label="'+LS(it,ar)+'"><button type="button" data-a="st" data-d="'+(step||1)+'" aria-label="+">+</button></div>'; }
 function tf2(attrs,lab,val){ return '<label class="ps-t"><small>'+lab+'</small><input type="time" '+attrs+' value="'+esc(val||'')+'"></label>'; }
 /* b38.517 · الإعدادات مسودة: أي تعديل بيفضل في الشاشة من غير ما الصفحة تترسم، و«احفظ» بيسجّل كله مرة واحدة. اللي ما اتلمسش بيفضل زي ما هو في المحفوظ (حتى لو جهاز تاني غيّره) */
 var DR=null, DR0='', SFROM=false, ASK=false;
 function dirty(){ return !!DR && JSON.stringify(DR)!==DR0; }
 function openSet(from){ if(setOpen) return; W2=-1; SD=-1; SFROM=!!from; DR=cfg(); DR0=JSON.stringify(DR); ASK=false; setOpen=true; drawSet(); }
 function dropSet(){ setOpen=false; DR=null; ASK=false; var e=$('bpPnSheet'); if(e) e.remove(); }
 function endSet(){ var f=SFROM; dropSet(); if(f) closePn(); else paint(); }
 function leaveSet(){ if(!dirty()) return endSet(); ASK=true; footSet(); try{ navigator.vibrate&&navigator.vibrate([30,40,30]); }catch(e){} }
 function saveSet(){
  if(!dirty()) return endSet(); var A=JSON.parse(DR0), C=cfg();
  Object.keys(DR).forEach(function(k){ if(k==='staff'||k==='ovensL'){ for(var i=0;i<7;i++) if(JSON.stringify(DR[k][i])!==JSON.stringify(A[k][i])){ C[k][i]=DR[k][i]; if(k==='staff') C.stV=1; } } else if(k!=='stDay'&&k!=='ovDay'&&k!=='stV'&&JSON.stringify(DR[k])!==JSON.stringify(A[k])) C[k]=DR[k]; });
  save(C); flash('✅ '+LS('Impostazioni salvate','الإعدادات اتحفظت')); try{ navigator.vibrate&&navigator.vibrate([12,40,18]); }catch(e){} endSet();
 }
 function footSet(){ var f=document.querySelector('#bpPnSheet .pn-sheet-ft'); if(!f) return; var d=dirty(); if(!d) ASK=false;
  f.classList.toggle('ask',ASK); f.innerHTML=ASK?'<p>'+LS('Hai modifiche non salvate.','عندك تعديلات لسه ما اتحفظتش.')+'</p><div><button type="button" class="pn-done" data-a="setsave">✔ '+LS('Salva','احفظ')+'</button><button type="button" class="pn-no" data-a="setdrop">'+LS('Non salvare','ما تحفظش')+'</button><button type="button" class="pn-no" data-a="setstay">'+LS('Continua','كمّل تعديل')+'</button></div>'
   :'<button type="button" class="pn-done'+(d?'':' z')+'" data-a="setsave">'+(d?'✔ '+LS('Salva tutto','احفظ الكل'):LS('Chiudi','قفل'))+'</button>'; }
 function drawSet(bot){
  var box=$('bpPn'), e=$('bpPnSheet'); if(!box||!DR) return; if(!e){ e=document.createElement('div'); e.id='bpPnSheet'; e.className='pn-sheet on'; box.appendChild(e); }
  var i=e.querySelector('.pn-sheet-in'), y=i?i.scrollTop:0; if(!i){ e.innerHTML='<div class="pn-sheet-in"><div class="pn-sheet-h"><button type="button" class="pn-back" data-a="setclose">'+LS('‹ Indietro','› رجوع')+'</button><b>⚙️ '+LS('Impostazioni piano','إعدادات الخطة')+'</b><button type="button" class="pn-x" data-a="setclose">✕</button></div><div class="pn-sheet-c"></div><div class="pn-sheet-ft"></div></div>'; i=e.querySelector('.pn-sheet-in'); }
  var c=e.querySelector('.pn-sheet-c'); c.innerHTML=settingsHtml(DR); i.scrollTop=y; footSet();
  if(bot){ var n=c.querySelectorAll(bot); n=n[n.length-1]; if(n) n.scrollIntoView({block:'center'}); }
 }
 function hints(){ var a=$('psH1'), b=$('psH2'), M=LS('min','دقيقة'); if(a) a.innerHTML=hint1(DR,M); if(b) b.innerHTML=hint2(DR); footSet(); }
 function hint1(C,M){ return '💡 '+LS('Una pizza: ','بيتزا واحدة: ')+'<b>'+(C.benchPizza+C.ovenPizza)+' '+M+'</b> · '+LS('una famiglia: ','عائلية: ')+'<b>'+(C.benchFam+C.ovenFam)+' '+M+'</b>'; }
 function hint2(C){ return '💡 '+LS('Consegna alle 20:00 con una pizza: si inizia alle ','توصيلة الساعة 20:00 فيها بيتزا: تبدأ الساعة ')+'<b><bdi>'+hm(1200-C.travel-C.readyBefore-C.margin-C.benchPizza-C.ovenPizza)+'</bdi></b>'; }
 function settingsHtml(C){
  var today=new Date().getDay(), d=sDay(), DN=[['Dom','الأحد'],['Lun','الاتنين'],['Mar','التلات'],['Mer','الأربع'],['Gio','الخميس'],['Ven','الجمعة'],['Sab','السبت']], M=LS('min','دقيقة');
  var staff=C.staff[d]||[], ovens=(C.ovensL&&C.ovensL[d])||[];
  var s='<details open class="pn-sec pn-set ps" id="bpPnSet" data-noar="1"><summary>⚙️ '+LS('Impostazioni piano','إعدادات الخطة')+'</summary>';
  s+='<div class="ps-d" role="tablist">'+[1,2,3,4,5,6,0].map(function(x){ return '<button type="button" role="tab" aria-selected="'+(x===d)+'" data-a="sday" data-i="'+x+'" class="'+(x===d?'on':'')+'"><b>'+LS(DN[x][0],DN[x][1])+'</b><small>'+(x===today?LS('oggi','النهارده'):((C.staff[x]||[]).filter(function(p){ return !p.off; }).length||'·'))+'</small></button>'; }).join('')+'</div>';
  s+='<section><h4>👥 '+LS('Chi lavora','مين شغال')+'</h4><p>'+LS('Tocca cosa fa ognuno. Orario vuoto = tutto il giorno.','دوس على شغل كل واحد. من غير ميعاد = طول اليوم.')+'</p>'+(d===today&&C.stDay?'<p class="ps-e">'+LS('Oggi hai cambiato le persone solo per oggi: questo è lo schema di ogni settimana.','النهارده إنت مغيّر الناس «للنهارده بس». ده الجدول الثابت بتاع كل أسبوع.')+'</p>':'');
  staff.forEach(function(p,i){
   var wo=wOn(C,p.n), dy='<div class="ps-wd" role="group" aria-label="'+LS('Giorni','الأيام')+'">'+[1,2,3,4,5,6,0].map(function(x){ var y=wo.indexOf(x)>=0; return '<button type="button" class="'+(y?'on':'')+'" aria-pressed="'+y+'" data-a="wd" data-i="'+i+'" data-w="'+x+'">'+LS(DN[x][0],DN[x][1])+'</button>'; }).join('')+'</div>'+(p.off?'<p class="ps-e">'+LS('Questo giorno non viene','مش بييجي في اليوم ده')+(p.sub?LS(': il suo lavoro lo fa ','، وشغله بيروح لـ ')+'<bdi>'+esc(p.sub)+'</bdi>':'')+'</p>':'');
   s+='<div class="ps-p'+(p.off?' ps-off':'')+'"><div class="ps-h"><input type="text" data-sn="'+i+'" value="'+esc(p.n)+'" aria-label="'+LS('Nome','الاسم')+'"><button type="button" class="pn-del" data-a="del" data-i="'+i+'" aria-label="'+LS('Togli','شيل')+'">🗑</button></div>'+dy+'<div class="ps-r">'+
    ROLES.map(function(R){ var on=(p.r||[]).indexOf(R[0])>=0; return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" data-a="role" data-i="'+i+'" data-r="'+R[0]+'"><i>'+({cassa:'💶',pizza:'🍕',forno:'🔥',kebab:'🥙',consegne:'🛵'})[R[0]]+'</i>'+LS(R[1],R[2])+'</button>'; }).join('')+'</div><div class="ps-w">'+tf2('data-sti="'+i+'" data-stf="from"',LS('Dalle','من'),p.from)+tf2('data-sti="'+i+'" data-stf="to"',LS('Alle','لحد'),p.to)+'</div>'+
    (p.from2||p.to2||W2===i?'<div class="ps-w">'+tf2('data-sti="'+i+'" data-stf="from2"',LS('Poi dalle','وبعد الراحة من'),p.from2)+tf2('data-sti="'+i+'" data-stf="to2"',LS('Alle','لحد'),p.to2)+'</div>':'<button type="button" class="ps-a ps-2" data-a="w2" data-i="'+i+'">＋ '+LS('Secondo orario (dopo la pausa)','وقت تاني (بعد الراحة)')+'</button>')+
    (staff.length>1?'<label class="ps-t ps-u"><small>'+LS('Quando non c’è, il suo lavoro lo fa','لما ما يبقاش موجود، شغله يروح لـ')+'</small><select data-ssu="'+i+'"><option value="">'+LS('chi è presente','اللي موجود')+'</option>'+staff.filter(function(q,j){ return j!==i; }).map(function(q){ return '<option'+(p.sub===q.n?' selected':'')+'>'+esc(q.n)+'</option>'; }).join('')+'</select></label>':'');
   if((p.r||[]).indexOf('consegne')>=0){ var gs=(typeof window.__bpGiriState==='function')?window.__bpGiriState():null;
    if(gs&&gs.slots){ var au=!p.d&&slotOf(p,gs); s+='<select data-sd="'+i+'"><option value="">🛵 '+(au?LS('Giro: ','اللفّة: ')+esc(au.name)+LS(' (stesso nome)',' (نفس الاسم)'):LS('Quale giro?','أنهي لفة؟'))+'</option>'+gs.slots.map(function(sl,j){ return '<option value="'+esc(sl.id)+'"'+(p.d===sl.id?' selected':'')+'>'+esc(slotLabel(sl,j))+'</option>'; }).join('')+'</select>'; } }
   s+='</div>';
  });
  if(!staff.length) s+='<p class="ps-e">'+LS('Nessuno segnato per questo giorno.','مفيش حد متسجّل في اليوم ده.')+'</p>';
  s+='<button type="button" class="ps-a" data-a="add">＋ '+LS('Aggiungi persona','زوّد شخص')+'</button></section>';
  s+='<section><h4>🔥 '+LS('Forni accesi','الأفران الشغالة')+'</h4><p>'+LS('Orario vuoto = acceso tutto il giorno.','من غير ميعاد = شغال طول اليوم.')+(staff.some(function(p){ return (p.r||[]).indexOf('forno')>=0&&(p.r||[]).indexOf('pizza')<0; })?' '+LS('Il secondo forno si accende solo nei giorni in cui c’è chi fa solo il forno.','الفرن التاني بيشتغل بس في الأيام اللي فيها حد شغله الفرن وبس.'):'')+'</p>';
  ovens.forEach(function(o,i){ s+='<div class="ps-p"><div class="ps-h"><input type="text" data-ovi="'+i+'" data-ovf="n" value="'+esc(o.n)+'" aria-label="'+LS('Nome del forno','اسم الفرن')+'"><button type="button" class="pn-del" data-a="ovdel" data-i="'+i+'" aria-label="'+LS('Togli','شيل')+'">🗑</button></div><div class="ps-w">'+tf2('data-ovi="'+i+'" data-ovf="from"',LS('Si accende alle','يشتغل الساعة'),o.from)+tf2('data-ovi="'+i+'" data-ovf="to"',LS('Si spegne alle','يطفي الساعة'),o.to)+'</div></div>'; });
  s+='<button type="button" class="ps-a" data-a="ovadd">＋ '+LS('Aggiungi forno','زوّد فرن')+'</button><button type="button" class="ps-a ps-cp" data-a="copyw">📋 '+LS('Copia questo giorno su tutta la settimana','انسخ اليوم ده لباقي الأسبوع')+'</button></section>';
  s+='<section><h4>🍕 '+LS('Quanto ci vuole','بياخد وقت قد إيه')+'</h4><p>'+LS('In minuti. Il Piano calcola da qui quando iniziare.','بالدقايق. الخطة بتحسب منها إمتى تبدأ.')+'</p>'+
   num('benchPizza','🫓','Pizza sul banco','البيتزا على الرخامة',C)+num('ovenPizza','🔥','Pizza in forno','البيتزا في الفرن',C,.5)+num('benchFam','🫓','Famiglia sul banco','العائلية على الرخامة',C)+num('ovenFam','🔥','Famiglia in forno','العائلية في الفرن',C,.5)+num('panino','🥙','Panino o piadina','سندوتش أو بيادينا',C)+num('meat','🥩','Carne in più','لحمة زيادة',C)+num('paninoExtra','➕','Per ogni panino dopo il 4°','لكل سندوتش بعد الرابع',C)+num('fritti','🍟','Fritti','المقلي',C)+
   '<div class="ps-x" id="psH1">'+hint1(C,M)+'</div></section>';
  s+='<section><h4>⏱️ '+LS('Anticipo e strada','الاحتياطي والطريق')+'</h4>'+
   num('readyBefore','✅','Pronto prima dell’orario','يجهز قبل الميعاد بـ',C)+num('margin','🛟','Margine di sicurezza','احتياطي أمان',C)+num('travel','🛵','Strada per la consegna','طريق التوصيل',C)+num('rainExtra','🌧','In più se piove','زيادة لو بتمطر',C)+num('asap','⚡','«Subito» vuol dire tra','«حالًا» يعني بعد',C)+
   '<div class="ps-x" id="psH2">'+hint2(C)+'</div></section>';
  s+='<section><h4>📦 '+LS('Quanto ci sta','السعة')+'</h4>'+num('q1','⏱️','Pizze ogni 15 min, 1 forno','بيتزا في الربع ساعة، بفرن واحد',C)+num('q2','⏱️','Pizze ogni 15 min, 2 forni','بيتزا في الربع ساعة، بفرنين',C,1,LS('con due persone alla pizza','لو فيه اتنين على البيتزا'))+num('ovenCap','🍕','Pizze in un forno','بيتزا في الفرن الواحد',C,1)+num('famPerOven','👨‍👩‍👧','Famiglia in un forno','عائلية في الفرن الواحد',C)+num('perDriver','🛵','Ordini per giro','أوردرات في اللفة',C,1,LS('di solito 2 o 3','المعتاد 2 أو 3'))+'</section>';
  s+='<button type="button" class="ps-a ps-rz" data-a="reset">↺ '+LS('Torna ai valori iniziali','رجّع الأرقام الأصلية')+'</button></details>';
  return s;
 }
 function updateBadge(P){
  var b=$('bpPnBadge'); if(!b) return;
  P=P||buildPlan(); var n=P.rows.filter(function(r){ return r.s==='Nuovo' && r.start<=P.now+1; }).length;
  bpW.txt(b,n); bpW.cn(b,'bpPnB'+(n?' hot':''));
 }

 var W2=-1;
 function setStaff(fn){ var C=DR, d=sDay(); if(!C) return; var L=(C.staff[d]||[]).map(function(p){ return {n:p.n,r:(p.r||[]).slice(),d:p.d||'',from:p.from||'',to:p.to||'',from2:p.from2||'',to2:p.to2||'',sub:p.sub||'',off:p.off?1:0}; }); fn(L); C.staff[d]=L; }
 function setOvens(fn){ var C=DR, d=sDay(); if(!C) return; var L=((C.ovensL&&C.ovensL[d])||[]).map(function(o){ return {n:o.n,from:o.from||'',to:o.to||''}; }); fn(L); if(!C.ovensL) C.ovensL={}; C.ovensL[d]=L; }
 function onClick(e){
  var t=e.target.closest('button'); if(!t) return; var a=t.getAttribute('data-a'); if(!a) return;
  var id=t.getAttribute('data-id');
  if(a==='close'){ closePn(); return; }
  if(a==='gear'){ openSet(); return; }
  if(a==='setsave'){ saveSet(); return; } if(a==='setdrop'){ endSet(); return; } if(a==='setstay'){ ASK=false; footSet(); return; }
  if(a==='st'){ var inp=t.parentNode.querySelector('input'); inp.value=String(Math.max(0,Math.round(((parseFloat(String(inp.value).replace(',','.'))||0)+Number(t.getAttribute('data-d')))*10)/10)); try{ navigator.vibrate&&navigator.vibrate(6); }catch(z){} inp.dispatchEvent(new Event('change',{bubbles:true})); return; }
  if(a==='sday'){ SD=+t.getAttribute('data-i'); if(SD===new Date().getDay()) SD=-1; drawSet(); return; }
  if(a==='copyw'){ if(!confirm(LS('Copiare persone e forni di questo giorno su tutti gli altri?','تنسخ ناس وأفران اليوم ده لكل الأيام التانية؟'))) return; var C9=DR, d9=sDay(); if(!C9.ovensL) C9.ovensL={}; for(var q9=0;q9<7;q9++) if(q9!==d9){ C9.staff[q9]=JSON.parse(JSON.stringify(C9.staff[d9]||[])); C9.ovensL[q9]=JSON.parse(JSON.stringify(C9.ovensL[d9]||[])); } drawSet(); flash('📋 '+LS('Copiato: ora premi Salva','اتنسخ. دوس «احفظ الكل»')); return; }
  if(a==='setclose'){ leaveSet(); return; }
  if(a==='help'){ try{ window.bpGuideOpen('piano'); }catch(er){} return; }
  if(a==='assign'){ assignGroup(t.getAttribute('data-s'),String(t.getAttribute('data-ids')||'').split(',').filter(Boolean).map(function(x){ return isNaN(+x)?x:+x; })); return; }
  if(a==='ovday'){ var C8=cfg(), n8=+t.getAttribute('data-n'); C8.ovDay=n8?{d:ymd(Date.now()),n:n8}:null; save(C8); OC=null; try{ navigator.vibrate&&navigator.vibrate(8); }catch(z){} paint(); return; }
  if(a==='rain'){ var C=cfg(); C.rain=!C.rain; save(C); paint(); return; }
  if(a==='go'){ try{ updateOrderStatus(isNaN(+id)?id:+id,'In preparazione'); }catch(er){ flash('Errore · خطأ',true); } setTimeout(paint,700); return; }
  if(a==='rdy'){ try{ updateOrderStatus(isNaN(+id)?id:+id,'Pronto'); }catch(er){ flash('Errore · خطأ',true); } setTimeout(paint,700); return; }
  if(a==='later'||a==='sooner'){ var sh=jget(SK,{}); sh[id]=(+sh[id]||0)+(a==='later'?5:-5); jset(SK,sh); paint(); return; }
  if(a==='role'){ var i=+t.getAttribute('data-i'), r=t.getAttribute('data-r'); setStaff(function(L){ var x=L[i]; if(!x) return; var k=x.r.indexOf(r); if(k>=0) x.r.splice(k,1); else x.r.push(r); }); drawSet(); return; }
  if(a==='del'){ var j=+t.getAttribute('data-i'); setStaff(function(L){ L.splice(j,1); }); drawSet(); return; }
  if(a==='wd'){ var pw=(DR.staff[sDay()]||[])[+t.getAttribute('data-i')], w0=+t.getAttribute('data-w'); if(pw){ wSet(DR,pw,w0,wOn(DR,pw.n).indexOf(w0)<0); drawSet(); } return; }
  if(a==='w2'){ W2=+t.getAttribute('data-i'); drawSet(); return; }
  if(a==='add'){ setStaff(function(L){ L.push({n:LS('Persona ','شخص ')+(L.length+1),r:[],d:'',from:'',to:''}); }); drawSet('[data-sn]'); return; }
  if(a==='ovadd'){ setOvens(function(L){ L.push({n:'Forno '+(L.length+1),from:'',to:''}); }); drawSet('[data-ovf=n]'); return; }
  if(a==='ovdel'){ var jo=+t.getAttribute('data-i'); setOvens(function(L){ L.splice(jo,1); }); drawSet(); return; }
  if(a==='reset'){ if(confirm(LS('Ripristinare tutti i valori del piano?','ترجّع كل الأرقام للأصل؟'))){ var keep=DR; DR=blank(); DR.stDay=keep.stDay; DR.ovDay=keep.ovDay; DR.rain=keep.rain; drawSet(); } return; }
 }
 function onChange(e){
  var t=e.target; var k=t.getAttribute&&t.getAttribute('data-k');
  if(!DR) return;
  if(k){ var v=parseFloat(String(t.value).replace(',','.')); if(!isFinite(v)||v<0) v=DR[k]; DR[k]=v; t.value=String(v).replace('.',','); hints(); return; }
  var oi=t.getAttribute&&t.getAttribute('data-ovi');
  if(oi!=null){ var of0=t.getAttribute('data-ovf'); if(of0==='n'||of0==='from'||of0==='to'){ setOvens(function(L){ if(L[+oi]) { L[+oi][of0]= of0==='n'?String(t.value||'').slice(0,40):fixT(t.value); if(of0!=='n'){ pmFix(L[+oi]); document.querySelectorAll('#bpPnSheet input[type=time][data-ovi="'+oi+'"]').forEach(function(e3){ e3.value=L[+oi][e3.getAttribute('data-ovf')]||''; }); } } }); hints(); } return; }
  var ti=t.getAttribute&&t.getAttribute('data-sti');
  if(ti!=null){ var tf0=t.getAttribute('data-stf'); if(/^(from|to)2?$/.test(tf0)){ setStaff(function(L){ var x=L[+ti]; if(!x) return; x[tf0]=fixT(t.value); pmFix(x); document.querySelectorAll('#bpPnSheet [data-sti="'+ti+'"]').forEach(function(e2){ e2.value=x[e2.getAttribute('data-stf')]||''; }); }); hints(); } return; }
  var su=t.getAttribute&&t.getAttribute('data-ssu'); if(su!=null){ setStaff(function(L){ if(L[+su]) L[+su].sub=String(t.value||''); }); hints(); return; }
  var sd=t.getAttribute&&t.getAttribute('data-sd');
  if(sd!=null){ setStaff(function(L){ if(L[+sd]) L[+sd].d=String(t.value||''); }); hints(); return; }
  var sn=t.getAttribute&&t.getAttribute('data-sn');
  if(sn!=null){ setStaff(function(L){ var o=L[+sn]; if(!o) return; var n0=o.n; o.n=String(t.value||'').slice(0,40); L.forEach(function(q){ if(q.sub===n0) q.sub=o.n; }); }); hints(); }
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
 window.__bpPnEsc=function(){ if(setOpen) leaveSet(); else if(openFlag){ closePn(); } };
 window.bpPiano={open:openPn,close:closePn,plan:function(){ return buildPlan(); },cfg:cfg,promise:promise,oven:oven};
 window.bpPnApi={assign:assignGroup,hm:hm,groups:delivGroups,giri:giriState,slots:slotInfo,rec:recommend,col:gcol,byId:orderById,due:dueOf,can:canAssign,gi:giIdx,stat:stat,paint:paint,isOpen:function(){ return openFlag; },setOpen:function(){ return setOpen; },openSet:function(){ openPn(true); },
  roles:ROLES,hav:has,inWin:inWin,out:function(){ return outNow(cfg()); },slotOf:function(p){ return slotOf(p,giriState()); },
  day:function(){ var C=cfg(); return {set:!!C.stDay,l:JSON.parse(JSON.stringify(staffAll(C,Date.now())))}; }, week:function(){ return cfg().staff; },
  days:function(n){ return wOn(cfg(),n); }, ovens:function(){ return ovensOn(cfg(),Date.now()); }, ovMan:function(){ return ovMan(cfg(),Date.now()).on.map(function(p){ return p.n; }); },
  /* يوم ثابت كل أسبوع: بيحفظ مواعيده وشغله معاه. لو اليوم هو النهارده بيتغيّر النهارده كمان */
  setWd:function(p,w){ var C=cfg(), on=wOn(C,p.n).indexOf(w)<0, td=new Date().getDay(); wSet(C,p,w,on); if(C.stDay&&w===td) C.stDay.l.forEach(function(q){ if(q.n===p.n){ if(on) delete q.off; else q.off=1; } }); save(C); if(openFlag) paint(); },
  /* اللي متعدّل النهارده يبقى هو الجدول الثابت (الأيام اللي كل واحد بييجي فيها زي ما هي) */
  keep:function(){ var C=cfg(), td=new Date().getDay(); if(!C.stDay) return; C.stDay.l.forEach(function(p){ var q=wFind(C,p.n,td); wSet(C,p,td,q?!q.off:!p.off); }); if(!C.stDay.l.some(function(p){ var q=wFind(C,p.n,td); return !!p.off!==!!(q&&q.off); })) C.stDay=null; save(C); if(openFlag) paint(); },
  setDay:function(l){ var C=cfg(); C.stDay=l?{d:ymd(Date.now()),l:l}:null; save(C); if(openFlag) paint(); }};
})();

