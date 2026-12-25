
/* ===== GiroEngine v1 — suggerimento giri consegna (max N per giro, fasce 15 min) ===== */
(function(){
 'use strict'; if(window.__bpGiro) return; window.__bpGiro = 1;
 var CFGK='bp_giro_cfg', GK='bp_giro_geo_v1';
 var DEF={max:3, win:15, km:2, asap:15, dir:'early', toast:1, auto:1, st:{'Nuovo':1,'In preparazione':1,'Pronto':1}}; var cfg=JSON.parse(JSON.stringify(DEF));
 try{ var sv=JSON.parse(localStorage.getItem(CFGK)||'{}'); Object.assign(cfg,sv); cfg.st=Object.assign({},DEF.st,sv.st||{}); }catch(e){}
 var geo={}; try{ geo=JSON.parse(localStorage.getItem(GK)||'{}')||{}; }catch(e){}
 var seen=null, again=false, sig='', groups=[], busy=false, noKey=false, unknown=[];
 function bi(it,ar){ try{ return typeof window.bi==='function'?window.bi(it,ar):it; }catch(e){ return it; } }
 function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
 function T(p,fb){ try{ return window.TemplateConfig.get(p,fb); }catch(e){ return fb; } }
 function hav(a,b){ var R=6371,r=Math.PI/180,dA=(b.lat-a.lat)*r,dO=(b.lng-a.lng)*r;
  var x=Math.sin(dA/2)*Math.sin(dA/2)+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dO/2)*Math.sin(dO/2); return 2*R*Math.asin(Math.sqrt(x)); }
 function allOrders(){ return (typeof orders!=='undefined'&&Array.isArray(orders))?orders:[]; }
 function st(o){ return typeof normStatus==='function'?normStatus(o.status):o.status; }
 function isDeliv(o){ var t=String(o.order_type||'').toLowerCase(); return t.indexOf('consegna')>=0||t.indexOf('domicilio')>=0; }
 function minutesOf(o){
  var t=''; try{ t=splitTimeAndNotes(o.notes).time; }catch(e){}
  var m=/^(\d{1,2}):(\d{2})$/.exec(String(t).trim()); if(m) return +m[1]*60+ +m[2];
  var d=o.created_at?new Date(o.created_at):new Date(); if(isNaN(d)) d=new Date();
  return d.getHours()*60+d.getMinutes()+cfg.asap; /* "Prima possibile" = arrivo + asap */
 }
 function hhmm(m){ m=((m%1440)+1440)%1440; return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); }
 function open(){ return allOrders().filter(function(o){ var s=st(o); if(typeof window.bpGiriOf==='function'&&window.bpGiriOf(o.id)) return false; return isDeliv(o)&&o.address&&!!cfg.st[s]; }); }
 /* ---- geocoding (Google), cache locale ---- */
 async function geocode(addr){
  var q; try{ q=typeof normalizeDeliveryAddress==='function'?normalizeDeliveryAddress(addr):addr+', '+T('restaurant.addressSuffix',''); }catch(e){ q=addr; }
  var ck=String(q).toLowerCase(); if(geo[ck]) return geo[ck];
  var k=''; try{ k=(localStorage.getItem('bp_gmaps_key')||'').trim(); }catch(e){}
  if(!k){ noKey=true; return null; }
  var viaP=async function(){ if(window.bpAddrInfo){ var d=await window.bpAddrInfo(q); if(d) return d.found?[{geometry:{location:{lat:Number(d.lat),lng:Number(d.lng)}}}]:[]; } return window.bpGeoPlaces(q,k,(la||ln)?{rectangle:{low:{latitude:la-0.08,longitude:ln-0.12},high:{latitude:la+0.08,longitude:ln+0.12}}}:null); }, ref=window.bpGeoRef&&window.bpGeoRef.on();
  if(!ref&&window.bpGq&&!window.bpGq.take('geocoding')) return null;
  var la=+T('restaurant.shopLat',0)||+T('restaurant.lat',0), ln=+T('restaurant.shopLng',0)||+T('restaurant.lng',0);
  var u='https://maps.googleapis.com/maps/api/geocode/json?address='+encodeURIComponent(q)+'&components=country:IT&language=it&region=it'
   +((la||ln)?'&bounds='+(la-0.08)+','+(ln-0.12)+'|'+(la+0.08)+','+(ln+0.12):'')+'&key='+encodeURIComponent(k);
  var j=ref?{results:await viaP()}:JSON.parse((await bpFetchT(u)).bpText); if(!ref&&j.status==='REQUEST_DENIED'&&window.bpGeoRef&&window.bpGeoRef.seen(j.error_message)) j={results:await viaP()}; var r=j.results&&j.results[0]; if(!r) return null;
  var p={lat:r.geometry.location.lat,lng:r.geometry.location.lng};
  geo[ck]=p; try{ localStorage.setItem(GK,JSON.stringify(geo)); }catch(e){}
  return p;
 }
 /* ---- raggruppamento (puro) ---- */
 function buildGroups(items,c){
  var list=items.slice().sort(function(a,b){ return a.t-b.t; }), used={}, out=[];
  list.forEach(function(seed){
   if(used[seed.id]) return; used[seed.id]=1; var g=[seed];
   while(g.length<c.max){
    var lo=Math.min.apply(null,g.map(function(x){return x.t;})), hi=Math.max.apply(null,g.map(function(x){return x.t;})), best=null, bd=1e9;
    list.forEach(function(x){ if(used[x.id]) return;
     if(Math.max(hi,x.t)-Math.min(lo,x.t)>c.win) return;
     var d=Math.min.apply(null,g.map(function(y){return hav(y,x);}));
     if(d<=c.km&&d<bd){ bd=d; best=x; } });
    if(!best) break; used[best.id]=1; g.push(best); best.d=bd;
   }
   out.push(g);
  });
  return out;
 }
 async function compute(){
  if(busy){ again=true; return; } busy=true;
  try{
   var items=[]; unknown=[]; noKey=false;
   var os=open();
   for(var i=0;i<os.length;i++){
    var o=os[i], p=Number(o.dest_lat)&&Number(o.dest_lng)?{lat:Number(o.dest_lat),lng:Number(o.dest_lng)}:null; if(!p) try{ p=await geocode(o.address); }catch(e){}
    if(p) items.push({id:o.id,tot:+o.total||0,name:o.customer_name||'',addr:o.address,t:minutesOf(o),lat:p.lat,lng:p.lng}); else unknown.push(o);
   }
   groups=buildGroups(items,cfg);
   announceNew(os);
  } finally { busy=false; render(); if(again){ again=false; compute(); } }
 }
 function announceNew(os){
  var ids=os.map(function(o){return o.id;});
  if(seen===null){ seen={}; ids.forEach(function(i){seen[i]=1;}); return; }
  var fresh=ids.filter(function(i){return !seen[i];}); ids.forEach(function(i){seen[i]=1;});
  fresh.forEach(function(id){
   var g=groups.filter(function(x){return x.some(function(y){return y.id===id;});})[0];
   if(cfg.toast&&g&&g.length>1) toast(id,g);
  });
 }
 function toast(id,g){
  var others=g.filter(function(x){return x.id!==id;}).map(function(x){return '#'+x.id;}).join(' + ');
  var d=document.createElement('div'); d.className='bp-mt no-print'; d.setAttribute('data-noar','1');
  d.style.cssText='position:fixed;left:10px;right:10px;bottom:14px;z-index:99999;background:#101828;color:#fff;border-radius:14px;padding:12px;font-size:15px;box-shadow:0 8px 24px #0006;display:flex;gap:10px;align-items:center;justify-content:space-between';
  d.innerHTML='<span>🛵 '+esc(bi('Nuovo #'+id+': abbinabile con '+others,'طلب جديد #'+id+': يمكن دمجه مع '+others))+'</span><span style="display:flex;gap:6px"><button style="padding:8px 12px;border-radius:10px;border:0;background:#16a34a;color:#fff;font-weight:700">'+esc(bi('Crea giro','اعمل خط'))+'</button><button style="padding:8px 10px;border-radius:10px;border:0;background:#475467;color:#fff">✖</button></span>';
  var b=d.querySelectorAll('button'); b[0].onclick=function(){ makeRoute(g); d.remove(); }; b[1].onclick=function(){ d.remove(); };
  document.body.appendChild(d); setTimeout(function(){ d.remove(); },12000);
 }
 function makeRoute(g){
  try{ selectedRouteOrderIds=g.map(function(x){return x.id;}); renderOrders();
   var bx=document.getElementById('routeBuilderBox'); if(bx&&bx.scrollIntoView) bx.scrollIntoView({behavior:'smooth',block:'center'}); }catch(e){ console.warn('[giro]',e); }
 }
 /* ---- pannello ---- */
 function panel(){
  var p=document.getElementById('bpGiroBox'); if(p) return p;
  var anchor=document.getElementById('routeBuilderBox'); if(!anchor||!anchor.parentNode) return null;
  p=document.createElement('div'); p.id='bpGiroBox';
  p.addEventListener('click',function(e){ var h=p.firstElementChild; if(h&&h.contains(e.target)) p.classList.toggle('bpg-open'); });
  p.style.cssText='margin:10px 0;padding:10px;border:2px solid #7a5af8;border-radius:14px;background:#f9f5ff;color:#101828;font-size:14px';
  anchor.parentNode.insertBefore(p,anchor); return p;
 }
 function saveCfg(){ try{ localStorage.setItem(CFGK,JSON.stringify(cfg)); }catch(e){} sig=''; }
 function render(){
  var p=panel(); if(!p) return; var _n=new Date(), nowM=_n.getHours()*60+_n.getMinutes();
  var h='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><strong>🛵 '+esc(bi('Giri suggeriti','خطوط التوصيل المقترحة'))+(groups.length?' ('+groups.length+')':'')+'</strong>'
   +'<span style="font-size:12px;color:#667085">'+esc(bi('max','أقصى'))+' '+cfg.max+' · ±'+cfg.win+'′ · '+cfg.km+' km</span></div>';
  if(!groups.length&&!unknown.length) h+='<div style="margin-top:6px;color:#667085">'+esc(bi('Nessuna consegna aperta.','لا توجد طلبات توصيل مفتوحة.'))+'</div>';
  groups.forEach(function(g,i){
   var lo=Math.min.apply(null,g.map(function(x){return x.t;})), hi=Math.max.apply(null,g.map(function(x){return x.t;})), dep=cfg.dir==='late'?hi:lo;
   h+='<div style="margin-top:8px;padding:8px;border-radius:12px;background:#fff;border:1px solid #d6bbfb"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>'+esc(bi('Giro','خط'))+' '+(i+1)+(g.length>1?' · '+g.length+' '+esc(bi('consegne','توصيلات')):' · '+esc(bi('da solo','بمفرده')))+' · '+esc(bi('esce alle','يخرج الساعة'))+' '+hhmm(dep)+' · '+money(g)+'</b>'
    +(g.length>1?'<button data-g="'+i+'" style="padding:8px 12px;border-radius:10px;border:0;background:#7a5af8;color:#fff;font-weight:700">'+esc(bi('Crea giro','اعمل خط'))+'</button>':'')+'</div>'+(window.bpRestoSum?bpRestoSum(g.map(function(x){ return (typeof orders!=='undefined'?orders:[]).find(function(q){return String(q.id)===String(x.id)}); }).filter(Boolean)):'');
   g.forEach(function(x){
    var mv=x.t>dep?' <span style="color:#b54708">⏩ '+esc(bi('anticipa da '+hhmm(x.t)+' a '+hhmm(dep),'قدّمه من '+hhmm(x.t)+' إلى '+hhmm(dep)))+'</span>':(x.t<dep?' <span style="color:#b54708">⏪ '+esc(bi('posticipa da '+hhmm(x.t)+' a '+hhmm(dep),'أخّره من '+hhmm(x.t)+' إلى '+hhmm(dep)))+'</span>':'');
    var late=(nowM-x.t)>=5&&(nowM-x.t)<180;
    h+='<div style="margin-top:4px">• #'+esc(x.id)+' · '+hhmm(x.t)+(x.name?' · '+esc(x.name):'')+' · '+esc(x.addr)+(late?' <b style="color:#d92d20">🔴 '+esc(bi('in ritardo','متأخر'))+'</b>':'')+(x.d!=null?' <span style="color:#667085">('+Math.round(x.d*1000)+' m)</span>':'')+mv+'<div>'+bpGiroPay((typeof orders!=='undefined'?orders:[]).find(function(q){return String(q.id)===String(x.id)}))+'</div></div>';
   });
   h+='</div>';
  });
  if(unknown.length) h+='<div style="margin-top:8px;color:#b54708">⚠️ '+esc(bi('Senza posizione: ','بدون موقع: '))+unknown.map(function(o){return '#'+o.id;}).join(', ')+(noKey?' — '+esc(bi('manca la chiave Google Maps','مفتاح Google Maps غير موجود')):'')+'</div>';
  h+='<details style="margin-top:8px"><summary style="cursor:pointer;color:#6941c6">⚙️ '+esc(bi('Impostazioni','الإعدادات'))+'</summary><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">'
   +fld('max',bi('Max per giro','أقصى عدد في الخط'),2,6)+fld('win',bi('Finestra (min)','الفرق بالدقائق'),5,45)+fld('km',bi('Distanza max (km)','أقصى مسافة (كم)'),0.3,10)+fld('asap',bi('"Prima possibile" = +min','"أسرع وقت" = +دقيقة'),0,60)+'</div>'
   +'<div style="margin-top:8px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:13px"><label class="gr-f">'+esc(bi('Esce alle ora:','يخرج الخط على:'))+' <select data-sel="dir" style="padding:6px;border-radius:8px"><option value="early"'+(cfg.dir==='early'?' selected':'')+'>'+esc(bi('più presto (anticipa)','أبكر ميعاد (تقديم)'))+'</option><option value="late"'+(cfg.dir==='late'?' selected':'')+'>'+esc(bi('più tardi (posticipa)','أتأخر ميعاد (تأخير)'))+'</option></select></label>'
   +['Nuovo','In preparazione','Pronto'].map(function(k){ return '<label class="gr-chk"><input type="checkbox" data-st="'+k+'"'+(cfg.st[k]?' checked':'')+'> '+esc(k)+'</label>'; }).join('')
   +'<label class="gr-chk"><input type="checkbox" data-au="1"'+(cfg.auto?' checked':'')+'> '+esc(bi('Ottimizza giro in automatico','ترتيب الخط تلقائي'))+'</label>'
   +'<label class="gr-chk"><input type="checkbox" data-tg="1"'+(cfg.toast?' checked':'')+'> '+esc(bi('Avviso nuovo ordine','تنبيه طلب جديد'))+'</label>'
   +'<button class="gr-reset" data-reset="1">↺ '+esc(bi('Ripristina','رجّع الافتراضي'))+'</button></div></details>';
  p.innerHTML=h;
  p.querySelectorAll('button[data-g]').forEach(function(b){ b.onclick=function(){ makeRoute(groups[+b.getAttribute('data-g')]); }; });
  p.querySelectorAll('select[data-sel]').forEach(function(i){ i.onchange=function(){ cfg.dir=i.value; saveCfg(); }; });
  p.querySelectorAll('input[data-st]').forEach(function(i){ i.onchange=function(){ cfg.st[i.getAttribute('data-st')]=i.checked?1:0; saveCfg(); }; });
  p.querySelectorAll('input[data-au]').forEach(function(i){ i.onchange=function(){ cfg.auto=i.checked?1:0; saveCfg(); }; });
  p.querySelectorAll('input[data-tg]').forEach(function(i){ i.onchange=function(){ cfg.toast=i.checked?1:0; saveCfg(); }; });
  p.querySelectorAll('button[data-reset]').forEach(function(b){ b.onclick=function(){ cfg=JSON.parse(JSON.stringify(DEF)); saveCfg(); }; });
  p.querySelectorAll('input[data-k]').forEach(function(i){ i.onchange=function(){ var v=parseFloat(i.value); if(v>=0){ cfg[i.getAttribute('data-k')]=v; saveCfg(); } }; });
 }
 function money(g){ var t=g.reduce(function(a,x){return a+(x.tot||0);},0); try{ return typeof euro==='function'?euro(t):'€ '+t.toFixed(2); }catch(e){ return '€ '+t.toFixed(2); } }
 function fld(k,l,mn,mx){ return '<label class="gr-f">'+esc(l)+'<input data-k="'+k+'" type="number" min="'+mn+'" max="'+mx+'" step="'+(k==='km'?0.1:1)+'" value="'+cfg[k]+'" style="width:90px;padding:6px;border:1px solid #d0d5dd;border-radius:8px"></label>'; }
 function tick(){
  var s=open().map(function(o){ var m=''; try{ m=splitTimeAndNotes(o.notes).time; }catch(e){} return o.id+'|'+o.address+'|'+m+'|'+st(o)+'|'+o.payment_method+'|'+BP_PAID_RE.test(String(o.notes||''))+'|'+o.total; }).join(';')+'|'+JSON.stringify(cfg);
  if(s!==sig){ sig=s; compute(); } else if(!document.getElementById('bpGiroBox')) render();
 }

 /* ---- ri-ottimizzazione automatica: solo quando cambia l'INSIEME degli ordini nel giro ---- */
 var lastSet=null, lock=false, tmr=null, optBusy=false;
 try{ var _mv=window.moveRouteStop; if(typeof _mv==='function'&&!_mv.__g){ var _w=function(){ lock=true; return _mv.apply(this,arguments); }; _w.__g=1; window.moveRouteStop=_w; } }catch(e){}
 try{ document.addEventListener('click',function(e){ var b=e.target&&e.target.closest&&e.target.closest('#bpOptBtn'); if(b) lock=false; },true); }catch(e){}
 function autoTick(){
  var ids; try{ ids=selectedRouteOrderIds.slice().sort(); }catch(e){ return; }
  var k=ids.join(',');
  if(lastSet===null){ lastSet=k; return; }
  if(!ids.length) lock=false;
  if(k===lastSet) return; lastSet=k;
  if(!cfg.auto||lock||ids.length<2||typeof window.bpOptimizeRoute!=='function') return;
  clearTimeout(tmr);
  tmr=setTimeout(async function(){ if(optBusy) return; optBusy=true; try{ await window.bpOptimizeRoute(); }catch(e){ console.warn('[giro] auto',e); } optBusy=false; try{ lastSet=selectedRouteOrderIds.slice().sort().join(','); }catch(e){} },2000);
 }
 window.__bpGiroCtl={ getLock:function(){ return lock; }, setLock:function(v){ lock=!!v; }, sync:function(){ try{ lastSet=selectedRouteOrderIds.slice().sort().join(','); }catch(e){} } };
 setInterval(function(){ try{ autoTick(); }catch(e){} },1000);
 try{ if(!document.getElementById('bpGiroCss')){ var st0=document.createElement('style'); st0.id='bpGiroCss'; st0.textContent="#bpGiroBox{font-size:14px;line-height:1.5}#bpGiroBox *{box-sizing:border-box}\n#bpGiroBox label{font-size:13px!important;font-weight:600!important;color:#344054!important;margin:0!important;display:flex}\n#bpGiroBox .gr-f{flex-direction:column;gap:3px}\n#bpGiroBox .gr-chk{flex-direction:row;align-items:center;padding:6px 12px;border:1px solid #d0d5dd;border-radius:999px;background:#fff}\n#bpGiroBox input[type=number]{width:84px!important;height:40px!important;min-height:0!important;font-size:16px!important;padding:4px 8px!important;border:1px solid #d0d5dd!important;border-radius:8px!important;background:#fff!important;color:#101828!important}\n#bpGiroBox select{width:auto!important;height:40px!important;min-height:0!important;font-size:15px!important;padding:4px 8px!important;border:1px solid #d0d5dd!important;border-radius:8px!important;background:#fff!important;color:#101828!important}\n#bpGiroBox input[type=checkbox]{width:20px!important;height:20px!important;min-height:0!important;margin:0 8px 0 0!important;accent-color:#7a5af8}\n#bpGiroBox button{min-height:40px;font-size:14px!important;cursor:pointer}\n#bpGiroBox button.gr-reset{background:#fff!important;color:#344054!important;border:1px solid #d0d5dd!important;border-radius:8px;padding:0 14px}"; document.head.appendChild(st0); } }catch(e){}
 window.__bpGiroTest={buildGroups:buildGroups,hav:hav};
 setInterval(function(){ try{ tick(); }catch(e){ console.warn('[giro]',e); } },3000);
})();

