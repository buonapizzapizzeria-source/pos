
(function(){
 if(window.__bpDrivers) return; window.__bpDrivers = 1;
 var TAB='driversTab', LKEY='bp_share_loc', STALE=120000, GONE=600000, LF='https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet';
 function $(i){ return document.getElementById(i); }
 function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
 /* nomi mostrati degli autisti (scelti dal gestore, salvati su questo dispositivo) */
 function dnLocal(){ try{ return JSON.parse(localStorage.getItem('bp_drv_names')||'{}')||{}; }catch(e){ return {}; } }
 function dnShared(){ try{ var t=window.TemplateConfig&&TemplateConfig.get('drivers.namesJson',''); var o=t?JSON.parse(t):{}; return (o&&typeof o==='object')?o:{}; }catch(e){ return {}; } }
 /* b38.407: الأسماء مشتركة (shop_settings) + نسخة محلية قديمة كاحتياط؛ المشترك يكسب */
 function dnMap(){ var l=dnLocal(), s=dnShared(), m={}, k; for(k in l) m[k]=l[k]; for(k in s) m[k]=s[k]; return m; }
 function dn(em){ var m=dnMap(), k=String(em||'').toLowerCase(); return (m[k]&&String(m[k]).trim())||String(em||'').split('@')[0]; }
 function dnSet(em,nm){ var m=dnMap(), k=String(em||'').toLowerCase(); nm=String(nm||'').trim().slice(0,24); if(nm) m[k]=nm; else delete m[k]; try{ localStorage.setItem('bp_drv_names',JSON.stringify(m)); }catch(e){} try{ if(window.TemplateConfig) TemplateConfig.set('drivers.namesJson',JSON.stringify(m)); }catch(e){} }
 /* ترحيل لمرة: لو فيه أسماء محلية وما اتشاركتش، ارفعها */
 setTimeout(function(){ try{ var l=dnLocal(); if(Object.keys(l).length&&!Object.keys(dnShared()).length&&window.TemplateConfig) TemplateConfig.set('drivers.namesJson',JSON.stringify(l)); }catch(e){} },6000);
 function role(){ try{ return BP_ROLE; }catch(e){ return ''; } }
 function cl(){ try{ return sb; }catch(e){ return null; } }
 function appOn(){ var a=$('app'); return !!a && !a.classList.contains('hidden'); }
 function ago(ms){ var s=Math.max(0,Math.round(ms/1000)); return s<60 ? s+LL(' s',' ثانية') : s<5400 ? Math.round(s/60)+LL(' min',' دقيقة') : Math.round(s/3600)+LL(' h',' ساعة'); }

 /* ---------- Leaflet caricato solo quando serve (non pesa all'avvio) ---------- */
 var lfP=null;
 function loadLeaflet(){
  if(window.L && window.L.map){ return window.__bpVecTried ? Promise.resolve() : (lfP||(lfP=loadVec())); }
  if(lfP) return lfP;
  lfP = new Promise(function(res,rej){
   var l=document.createElement('link'); l.rel='stylesheet'; l.href=LF+'.css'; document.head.appendChild(l);
   var s=document.createElement('script'); s.src=LF+'.js'; s.onload=function(){ loadVec().then(res); }; s.onerror=function(){ lfP=null; rej(new Error('leaflet')); }; document.head.appendChild(s);
  });
  return lfP;
 }
 /* mappa vettoriale (OpenFreeMap): scritte nitide a qualsiasi zoom; se non carica resta la mappa a immagini */
 function loadVec(){
  window.__bpVecTried=1;
  return new Promise(function(res){
   var done=false; function fin(w){ if(w&&!window.__bpVecWhy) window.__bpVecWhy=w; if(!done){ done=true; res(); } }
   try{ var gl=document.createElement('canvas'); if(!(gl.getContext('webgl2')||gl.getContext('webgl'))) return fin('WebGL non disponibile'); }catch(e){ return fin('WebGL errore'); }
   setTimeout(function(){ fin('librerie lente (>40s)'); },40000);
   var l=document.createElement('link'); l.rel='stylesheet'; l.href='lib/maplibre-gl-4.7.1.css'; document.head.appendChild(l);
   var a=document.createElement('script'); a.src='lib/maplibre-gl-4.7.1.js';
   a.onload=function(){ var b=document.createElement('script'); b.src='lib/leaflet-maplibre-gl-0.1.4.js'; b.onload=function(){ fin(); }; b.onerror=function(){ fin('plugin non caricato'); }; document.head.appendChild(b); };
   a.onerror=function(){ fin('maplibre non caricato'); }; document.head.appendChild(a);
  });
 }
 function bpShopInfo(){
   try{ var T=window.TemplateConfig; if(!T||!T.get) return null;
    var la=Number(T.get('restaurant.shopLat',0)||0), ln=Number(T.get('restaurant.shopLng',0)||0);
    if(!(la&&ln)){ var c=JSON.parse(localStorage.getItem('bp_shop_ll')||'null'); if(c&&c.ll){ la=c.ll[0]; ln=c.ll[1]; } }
    if(!(la&&ln)) return null;
    return {ll:[la,ln],img:String(T.get('restaurant.shopPhotoUrl','')||'config/brand/shop.jpg'),fallback:String(T.get('restaurant.logoUrl','')||''),name:String(T.get('restaurant.shortName','')||T.get('restaurant.name','')||'')};
   }catch(e){ return null; } }
 function bp3dLoad(){ return window.BPMap3D?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement('script'); s.src='map3d.js?v=b544'; s.onload=res; s.onerror=function(){ rej(new Error('map3d.js non caricato')); }; document.head.appendChild(s); }); }
 function bpShopMarker(map){
   try{
     var T=window.TemplateConfig; if(!T||!T.get||map.__shop) return; map.__shop=1;
     var nm=String(T.get('restaurant.shortName','')||T.get('restaurant.name','')||''), ph=String(T.get('restaurant.shopPhotoUrl','')||'config/brand/shop.jpg'), lg=String(T.get('restaurant.logoUrl','')||'');
     function esc(x){ return String(x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
     function put(ll){ L.marker(ll,{icon:L.divIcon({className:'',html:'<div class="bp-shop"><img src="'+esc(ph)+'" alt="" onerror="this.onerror=null;this.src=\''+esc(lg)+'\'"><b>'+esc(nm)+'</b></div>',iconSize:[72,72],iconAnchor:[36,36]}),zIndexOffset:500,interactive:false}).addTo(map); }
     var la=Number(T.get('restaurant.shopLat',0)||0), ln=Number(T.get('restaurant.shopLng',0)||0);
     if(la&&ln) return put([la,ln]);
     var q=String(T.get('restaurant.homeQuery','')||T.get('restaurant.address','')||''); if(!q) return;
     try{ var c=JSON.parse(localStorage.getItem('bp_shop_ll')||'null'); if(c&&c.q===q&&c.ll) return put(c.ll); }catch(e){}
     fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=it&q='+encodeURIComponent(q)).then(function(r){return r.json();}).then(function(j){ if(j&&j[0]){ var ll=[Number(j[0].lat),Number(j[0].lon)]; try{ localStorage.setItem('bp_shop_ll',JSON.stringify({q:q,ll:ll})); }catch(e){} put(ll); } }).catch(function(){});
   }catch(e){}
 }
 function pin(){ return L.divIcon({html:'<div class="lv-pin"><div class="lv-r"></div><div class="lv-rot"><svg class="lv-sc" viewBox="0 0 48 48" width="46" height="46"><defs><linearGradient id="lvg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff3b0" stop-opacity=".95"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></linearGradient></defs><path d="M24 17 L9 -14 L39 -14Z" fill="url(#lvg)"/><circle cx="24" cy="24" r="22" fill="#0e1017" fill-opacity=".88" stroke="#f6c65b" stroke-width="2"/><rect x="21.5" y="8" width="5" height="10" rx="2.5" fill="#fff"/><rect x="21.5" y="31" width="5" height="10" rx="2.5" fill="#fff"/><rect x="19" y="13" width="10" height="26" rx="5" fill="#e8590c" stroke="#fff" stroke-width="1.6"/><rect x="13" y="16" width="22" height="3.6" rx="1.8" fill="#fff"/><circle cx="24" cy="27" r="6.5" fill="#f6c65b" stroke="#fff" stroke-width="1.4"/><circle cx="24" cy="25.5" r="4" fill="#2a1b00"/></svg></div></div>',className:'',iconSize:[46,46],iconAnchor:[23,23]}); }
 /* tema mappa (stessa chiave della pagina di tracking del cliente) */
 function thGet(){ try{ return localStorage.getItem('bp_lm_theme')==='light'?'light':'dark'; }catch(e){ return 'dark'; } }
 var lastList=[];
 /* ---------- b38.530: أتابع مين؟ ---------- */
 var FO='', whoSig='', PATH={};
 function giro(em,n){ var l=[]; try{ l=(orders||[]).filter(function(o){ return o.address&&normStatus(o.status)==='In consegna'&&((window.bpDrvOwner?bpDrvOwner(o):String(o.route_driver||'').toLowerCase())===String(em).toLowerCase()||(!o.route_driver&&n===1&&!(window.bpDrvOwner&&bpDrvOwner(o)))); }); }catch(e){} return l.sort(function(a,b){ return (a.route_pos==null?999:+a.route_pos)-(b.route_pos==null?999:+b.route_pos); }); }
 function hue(em){ try{ return bpGiro2.col(String(em).toLowerCase()); }catch(e){ return '#a93226'; } }
 function foc(list){ return list.length===1?list[0].email:list.some(function(d){ return d.email===FO; })?FO:''; }
 function first(o){ return String(o.customer_name||'#'+o.id).trim().split(/\s+/)[0]; }
 function state(d,l){ var z=Date.now()-new Date(d.updated_at).getTime(); if(z>STALE) return LL('visto '+ago(z)+' fa','آخر ظهور من '+ago(z)); var k=Math.round((d.speed||0)*3.6); return (l.length?LL('→ ','← ')+'\u2068'+first(l[0])+'\u2069'+(l.length>1?' (+'+(l.length-1)+')':''):goalOf(d)?LL('↩ in rientro','↩ راجع'):LL('nessuna consegna','مفيش معاه حاجة'))+(k>4?' · \u2066'+k+' km/h\u2069':''); }
 function who(list){
  var mb=$('drMap'); if(!mb) return; var b=mb.querySelector('.dr-who'); if(list.length<2){ if(b){ b.remove(); whoSig=''; } return; } if(!b){ b=document.createElement('div'); b.className='dr-who'; b.setAttribute('data-noar','1'); mb.appendChild(b); whoSig=''; b.addEventListener('click',function(e){ var x=e.target.closest('button'); if(!x) return; e.stopPropagation(); pick(x.getAttribute('data-em')); }); }
  var f=foc(list), h='<button type="button" data-em="" class="'+(f?'':'on')+'" aria-pressed="'+!f+'"><i style="--c:#c9a24a"></i><span><b>'+LL('Tutti','الكل')+'</b><small>'+list.length+' '+LL('in giro','برّه')+'</small></span></button>'+list.map(function(d){ return '<button type="button" data-em="'+esc(d.email)+'" class="'+(f===d.email?'on':'')+'" aria-pressed="'+(f===d.email)+'"><i style="--c:'+hue(d.email)+'"></i><span><b><bdi>'+esc(dn(d.email))+'</bdi></b><small>'+esc(state(d,giro(d.email,list.length)))+'</small></span></button>'; }).join('');
  b.dir=LL('ltr','rtl'); if(h!==whoSig){ whoSig=h; var x0=b.scrollLeft; b.innerHTML=h; b.scrollLeft=x0; }
 }
 function pick(em){ FO=em||''; try{ navigator.vibrate&&navigator.vibrate(10); }catch(e){} who(lastList); send3d(); if(window.BPMap3D&&BPMap3D.isOpen()) BPMap3D.focus(foc(lastList)); else if(map){ clearTimeout(freeT); free=false; if(FO&&markers[FO]) map.flyTo(markers[FO].getLatLng(),16,{duration:.7}); else recenter(); } }
 /* الطريق كله للسواق اللي بتابعه: من مكانه، على المحطات بالترتيب، لحد المحل */
 function offLine(ll,p){ var b=1e9,k=Math.cos(p[0]*Math.PI/180); for(var i=1;i<ll.length;i++){ var ax=(ll[i-1][1]-p[1])*k,ay=ll[i-1][0]-p[0],bx=(ll[i][1]-p[1])*k,by=ll[i][0]-p[0],dx=bx-ax,dy=by-ay,q=dx*dx+dy*dy,t=q?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/q)):0,x=ax+t*dx,y=ay+t*dy; b=Math.min(b,x*x+y*y); } return Math.sqrt(b)*111320; }
 function goalOf(d){ var s=bpShopInfo(); try{ return window.bpMeta?bpMeta.goal(d,s&&s.ll):null; }catch(e){ return null; } }
 window.bpShopInfoLL=function(){ var s=bpShopInfo(); return s&&s.ll; };
 async function path(d,l){
  var pt=l.filter(function(o){ return o.dest_lat!=null&&o.dest_lng!=null; }).map(function(o){ return [Number(o.dest_lat),Number(o.dest_lng)]; }), G=pt.length?null:goalOf(d), k=pt.length?pt.join(';'):G?'g'+G.join(','):'', P=PATH[d.email]=PATH[d.email]||{}; if(!k){ P.ll=null; P.k=''; return; } /* b38.544: من غير توصيلات الخط بيكمّل لحد المحل أو الوجهة */
  var off=P.ll&&P.k===k?offLine(P.ll,[d.lat,d.lng]):1e9;
  if(P.busy||Date.now()-(P.t||0)<(off>45?4000:12000)||(off<=45&&P.from&&mdist(P.from,[d.lat,d.lng])<250)) return; /* طلع برّه الخط = خط جديد من مكانه على طول */ if(P.k!==k) P.ll=null; P.busy=1; P.t=Date.now();
  try{ var sh=bpShopInfo(), CC=[[d.lat,d.lng]].concat(G?[G]:pt.concat(sh?[sh.ll]:[])), G0=P.g, r=await bpStrade.route(CC,d.heading!=null&&d.speed>1.5?[d.heading,70]:null); if(r&&P.g===G0){ P.ll=r; P.k=k; P.from=[d.lat,d.lng]; send3d(); } }catch(e){} P.busy=0;
 }
 window.bpPathReset=function(){ Object.keys(PATH).forEach(function(e){ PATH[e]={g:(PATH[e].g||0)+1}; }); Object.keys(markers).forEach(function(e){ markers[e]._rk=''; markers[e]._rAt=0; }); send3d(); }; /* b38.550 */
 function send3d(list){ if(!(window.BPMap3D&&BPMap3D.isOpen())) return; var LS9=list||lastList, f=foc(LS9), ST=[], rt=[]; LS9.forEach(function(d){ if(f&&f!==d.email) return; var g=giro(d.email,LS9.length); g.forEach(function(o,i){ if(o.dest_lat!=null&&o.dest_lng!=null) ST.push({id:String(o.id),ll:[Number(o.dest_lat),Number(o.dest_lng)],n:i+1,name:first(o),color:hue(d.email)}); }); if(f){ path(d,g); var P=PATH[d.email]; if(P&&P.ll) rt=P.ll; } }); if(BPMap3D.focused&&BPMap3D.focused()!==f) BPMap3D.focus(f);
  BPMap3D.update({stops:ST,route:rt,drivers:LS9.map(function(d){ var m=markers[d.email]; return {id:d.email,name:dn(d.email),sub:LS9.length>1&&f&&f!==d.email?'':state(d,giro(d.email,LS9.length)),color:LS9.length>1?hue(d.email):'',live:1,ll:[d.lat,d.lng],heading:m&&m._ang!=null?m._ang:(d.heading!=null&&d.speed>0.5?d.heading:null)}; })}); }
 function toggle3d(){
  var b=$('drThree'), dg=$('drDiag');
  if(window.BPMap3D&&BPMap3D.isOpen()){ BPMap3D.close(); return; }
  if(!lastList.length){ if(dg) dg.textContent='🧭 3D: nessun autista in linea'; return; }
  b.textContent='⏳ 3D…';
  bp3dLoad().then(function(){ var d0=lastList[0]; return BPMap3D.open({host:$('drMap'),switcher:true,dark:thGet()!=='light',pin:pin().options.html,shop:bpShopInfo(),center:[d0.lat,d0.lng],onClose:function(){ b.textContent='🧭 3D'; }}); }).then(function(){ b.textContent='🗺️ 2D'; send3d(); }).catch(function(e){ b.textContent='🧭 3D'; if(dg) dg.textContent='🧭 3D non disponibile: '+(e&&e.message||'errore'); });
 }
 /* b38.385: solo 3D (il 2D resta sotto come rete di sicurezza se il 3D non parte) */
 var a3dBusy=false, a3dBlock=0;
 function updProv(){ var p=$('drProv'), dg=$('drDiag'), on=window.BPMap3D&&BPMap3D.isOpen(); if(dg&&on) dg.style.display='none'; if(!p) return; p.style.display=on?'':'none'; if(on) p.textContent='📍 '+LL('La mia mappa: ','خريطتي: ')+cpName(BPMap3D.providerName())+' ⇄'; dock(); }
 /* b38.418: chiave Google e scelta della mappa che vede il cliente (salvate per tutto il locale) */
 function LL(it,ar){ return window.bpL?window.bpL(it,ar):it; }
 function cpName(v){ return v==='google'?LL('Google','جوجل'):v==='free'?LL('Gratis','المجانية'):'Mapbox'; }
 function cpNow(){ var T=window.TemplateConfig; return T&&T.get?T.get('maps.customerProvider','')||'':''; }
 function setTxt(id,t){ var e=$(id); if(!e) return; var sp=e.querySelector('span')||e; if(sp.textContent!==t) sp.textContent=t; }
 function drLabels(){
  setTxt('drRe',LL('Ricentra','رجّعني للنص')); setTxt('drCust',LL('Cliente vede: ','الزبون شايف: ')+cpName(cpNow()));
  var m=$('drMap'); setTxt('drFull',m&&m.classList.contains('dr-full')?LL('Riduci','صغّر الخريطة'):LL('Schermo intero','كبّر على الشاشة'));
  var th=$('drTheme'); if(th){ var l=thGet()==='light'; setTxt('drTheme',l?LL('Mappa scura','خريطة غامقة'):LL('Mappa chiara','خريطة فاتحة')); }
  setTxt('drDest',LL('Vai a…','روح لـ…')); if($('drCustBox')) custPaint(); dock();
 }
 /* b38.540: أيقونة + كلمة واحدة لكل زرار في وضع ملء الشاشة */
 function dock(){ var lt=thGet()==='light', S={drRe:['🎯',LL('Centra','للنص')],drTheme:[lt?'🌙':'☀️',lt?LL('Scura','غامقة'):LL('Chiara','فاتحة')],drProv:['📍',cpName(window.BPMap3D&&BPMap3D.isOpen()?BPMap3D.providerName():'')],drCust:['👥',LL('Cliente','الزبون')],drFull:['✕',LL('Chiudi','اقفل')],drDest:['🏁',LL('Vai a','روح لـ')],drThree:['🧭','3D']}; Object.keys(S).forEach(function(k){ var e=$(k); if(!e) return; if(e.getAttribute('data-i')!==S[k][0]) e.setAttribute('data-i',S[k][0]); if(e.getAttribute('data-s')!==S[k][1]) e.setAttribute('data-s',S[k][1]); }); }
 function custPaint(msg){
  var box=$('drCustBox'); if(!box) return; var cur=cpNow();
  var h='<b>'+LL('Che mappa vede il cliente?','الزبون يشوف أنهي خريطة؟')+'</b><div class="dr-cp">'+['google','','free'].map(function(v){ return '<button type="button" data-cp="'+v+'" class="'+(v===cur?'on':'')+'" aria-pressed="'+(v===cur)+'">'+(v===cur?'✅ ':'')+cpName(v)+'</button>'; }).join('')+'</div>'+
   '<button type="button" class="dr-cpk" data-cpk>🔑 '+LL('Cambia la chiave Google','غيّر مفتاح جوجل')+'</button>'+(msg?'<small>'+msg+'</small>':'');
  if(box.getAttribute('data-h')!==h){ box.setAttribute('data-h',h); box.innerHTML=h; }
 }
 function cpKey(){
  var T=window.TemplateConfig, k=(prompt(LL('Incolla la chiave Google Maps (AIza…)','الصق مفتاح خرايط جوجل (اللي بيبدأ بـ AIza)'),'')||'').trim();
  if(!k) return false;
  if(!/^AIza[\w-]{20,}$/.test(k)){ alert(LL('Chiave non valida: deve iniziare con AIza','المفتاح مش مظبوط، لازم يبدأ بـ AIza')); return false; }
  T.set('maps.googleMapsKey',k); return true;
 }
 function cpSave(){
  var T=window.TemplateConfig; custPaint('⏳ '+LL('Salvo…','بيتحفظ…'));
  Promise.resolve(T.push?T.push():{ok:false}).then(function(r){
   custPaint(r&&r.ok?'✅ '+LL('Salvato per tutti','اتحفظ لكل الأجهزة'):'⚠️ '+LL('Salvato solo qui, non ancora online','اتحفظ على الجهاز ده بس، لسه ما اترفعش'));
  });
 }
 function custMap(){
  var T=window.TemplateConfig; if(!T||!T.set) return;
  var box=$('drCustBox'); if(box){ box.remove(); return; }
  box=document.createElement('div'); box.id='drCustBox'; if($('drMap')&&$('drMap').classList.contains('dr-full')) box.className='dr-pop';
  box.onclick=function(e){ var t=e.target.closest('button'); if(!t) return;
   if(t.hasAttribute('data-cpk')){ if(cpKey()) cpSave(); return; }
   var v=t.getAttribute('data-cp'); if(v==='google'&&!T.get('maps.googleMapsKey','')&&!cpKey()) return;
   T.set('maps.customerProvider',v); drLabels(); cpSave(); };
  $('drTools').insertAdjacentElement('afterend',box); custPaint();
 }
 function toggleFull(){ var m=$('drMap'), t=$('drTools'), on=!m.classList.contains('dr-full'); m.classList.toggle('dr-full',on); t.classList.toggle('dr-full',on); document.body.classList.toggle('dr-fs',on); drLabels(); if($('drCustBox')) $('drCustBox').remove(); setTimeout(function(){ try{ map.invalidateSize(); }catch(e){} if(window.BPMap3D) BPMap3D.resize(); },60); }
 /* b38.540: زرار الرجوع يقفل ملء الشاشة بس */
 if(window.__bpBack) window.__bpBack.push(function(){ if(!document.body.classList.contains('dr-fs')) return false; if($('drCustBox')) $('drCustBox').remove(); else toggleFull(); return true; });
 /* b38.468: si apre subito la mappa scelta (Google/Mapbox). La mappa 2D gratuita si disegna solo se quella non parte */
 function glOk(){ if(glOk.v==null) try{ var c=document.createElement('canvas'); glOk.v=!!(c.getContext('webgl2')||c.getContext('webgl')); }catch(e){ glOk.v=false; } return glOk.v; }
 function cover(mb){ if(mb.querySelector('.dr-wait')) return; var d=document.createElement('div'); d.className='dr-wait'; d.setAttribute('data-noar','1'); d.style.cssText='position:absolute;inset:0;z-index:900;display:grid;place-items:center;background:#e9e3d3;color:#5b4522;font:800 18px system-ui;border-radius:inherit'; d.textContent='🗺️ '+LL('Apro la mappa…','بفتح الخريطة…'); mb.appendChild(d); setTimeout(uncover,15000); }
 function uncover(){ var d=document.querySelector('#drMap .dr-wait'); if(!d) return; d.remove(); if(!tl&&map&&!(window.BPMap3D&&BPMap3D.isOpen())) tiles(map); }
 function auto3d(){
  if(a3dBusy||!lastList.length||Date.now()<a3dBlock||(window.BPMap3D&&BPMap3D.isOpen())) return;
  var mb=$('drMap'); if(!mb||mb.offsetParent===null) return;
  a3dBusy=true; var dg=$('drDiag');
  bp3dLoad().then(function(){ var d0=lastList[0]; return BPMap3D.open({host:mb,dark:thGet()!=='light',pin:pin().options.html,shop:bpShopInfo(),center:[d0.lat,d0.lng],onShow:uncover}); })
   .then(function(){ send3d(); }).catch(function(e){ a3dBlock=Date.now()+30000; uncover(); if(dg) dg.textContent='3D non disponibile: '+(e&&e.message||'errore'); }).then(function(){ a3dBusy=false; });
 }
 function thApply(){ var l=thGet()==='light', mm=tl&&tl.getMaplibreMap&&tl.getMaplibreMap(); if(window.BPMap3D&&BPMap3D.isOpen()) BPMap3D.theme(!l); if(mm) bpVecTheme(mm,!l); else { var c=tl&&tl.getContainer&&tl.getContainer(); if(c) c.classList.toggle('bp-mapdark',!l); } var b=$('drTheme'); if(b) b.innerHTML=(l?'🌙':'☀️')+' <span></span>'; drLabels(); }
 /* libera/segui: la mappa segue gli autisti; se la muovi tu si ferma e riparte da sola dopo 12 s */
 var tl=null, free=false, freeT=0, lastFit=0;
 function setFree(){ free=true; clearTimeout(freeT); }
 function endFree(){ clearTimeout(freeT); freeT=setTimeout(recenter,1500); } /* b38.419 */
 function recenter(){ clearTimeout(freeT); free=false; if(!map) return; var ps=Object.keys(markers).map(function(k){ return markers[k].getLatLng(); }); if(ps.length===1) map.flyTo(ps[0],map.getZoom(),{duration:.6}); else if(ps.length) map.flyToBounds(ps,{padding:[50,50],maxZoom:17,duration:.8}); }
 function follow(){
  if(!map||free) return; var ks=Object.keys(markers); if(!ks.length) return;
  var sz=map.getSize(), mx=sz.x*.28, my=sz.y*.28;
  if(ks.length===1){ var p=map.latLngToContainerPoint(markers[ks[0]].getLatLng()), dx=0, dy=0;
   if(p.x<mx) dx=p.x-mx; else if(p.x>sz.x-mx) dx=p.x-(sz.x-mx);
   if(p.y<my) dy=p.y-my; else if(p.y>sz.y-my) dy=p.y-(sz.y-my);
   if(dx||dy) map.panBy([dx*.25,dy*.25],{animate:false}); return; }
  var out=ks.some(function(k){ var p=map.latLngToContainerPoint(markers[k].getLatLng()); return p.x<12||p.y<12||p.x>sz.x-12||p.y>sz.y-12; });
  if(out && Date.now()-lastFit>3000){ lastFit=Date.now(); map.fitBounds(ks.map(function(k){ return markers[k].getLatLng(); }),{padding:[50,50],maxZoom:17,animate:true}); }
 }
 function heading(mk,a,b,gps){
  var br=null, dm=Math.sqrt(Math.pow((b[1]-a[1])*Math.cos(a[0]*Math.PI/180),2)+Math.pow(b[0]-a[0],2))*111320;
  if(dm>4) br=Math.atan2((b[1]-a[1])*Math.cos(a[0]*Math.PI/180),b[0]-a[0])*180/Math.PI; else if(gps!=null&&!isNaN(gps)&&mk._ang==null) br=Number(gps);
  if(br==null) return;
  var pr=mk._ang==null?br:mk._ang; while(br-pr>180) br-=360; while(br-pr<-180) br+=360; mk._ang=br;
  var el=mk.getElement(), ro=el&&el.querySelector('.lv-rot'), pn=el&&el.querySelector('.lv-pin');
  if(ro) ro.style.transform='rotate('+br+'deg)';
  if(pn){ pn.classList.add('mv'); clearTimeout(mk._mv); mk._mv=setTimeout(function(){ pn.classList.remove('mv'); },4500); }
 }
 function rasterTiles(m){ tl=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{tileSize:512,zoomOffset:-1,maxNativeZoom:18,maxZoom:21,className:thGet()==='light'?'':'bp-mapdark',attribution:'© OpenStreetMap'}).addTo(m); thApply(); }
 function bpVecTheme(mm,dark){
  if(!mm) return;
  var run=function(){ try{
   var st=mm.getStyle(); mm.__o=mm.__o||{};
   st.layers.forEach(function(ly){
    var id=ly.id, t=ly.type;
    function set(p,v){ try{ var k=id+'|'+p; if(!(k in mm.__o)) mm.__o[k]=mm.getPaintProperty(id,p); mm.setPaintProperty(id,p,v===null?mm.__o[k]:v); }catch(e){} }
    if(t==='symbol'){ if(!(ly.layout&&ly.layout['text-field'])) return;
     if(dark){ set('text-color','#f6f1e4'); set('text-halo-color','#0d1118'); set('text-halo-width',2.2); }
     else { set('text-color',/^(poi|housenumber|aeroway)/.test(id)?'#5b4a36':'#1a120b'); set('text-halo-color','#ffffff'); set('text-halo-width',2.2); }
     return; }
    if(!dark){ if(t==='background') set('background-color',null); else if(t==='fill') set('fill-color',null); else if(t==='line') set('line-color',null); else if(t==='fill-extrusion') set('fill-extrusion-color',null); return; }
    var w=/water|ocean|river|lake/.test(id), g=/park|wood|grass|landcover|landuse|forest|garden|pitch|cemetery/.test(id);
    if(t==='background') set('background-color','#0f131a');
    else if(t==='fill') set('fill-color',w?'#0b2c44':g?'#14261b':/building/.test(id)?'#272d3a':'#171c26');
    else if(t==='fill-extrusion') set('fill-extrusion-color','#2b3140');
    else if(t==='line'){ if(w) set('line-color','#0b2c44'); else if(/casing/.test(id)) set('line-color','#0b0e14'); else if(/motorway|trunk|primary/.test(id)) set('line-color','#b58a33'); else if(/secondary|tertiary/.test(id)) set('line-color','#8a7a55'); else if(/rail|transit/.test(id)) set('line-color','#556'); else if(/road|street|path|bridge|tunnel|service|minor|link/.test(id)) set('line-color','#505872'); else set('line-color','#2a3140'); }
   });
  }catch(e){} };
  if(mm.isStyleLoaded()) run(); else mm.once('load',run);
 }
 function diag(){ var d=$('drDiag'); if(!d) return; var w=window.__bpVecWhy; d.textContent='🗺️ '+(w==='ok'?'mappa vettoriale attiva':'mappa a immagini'+(w?' ('+w+')':'')); }
 function bpVecGuard(map,v,onFallback){
  try{ var mm=v.getMaplibreMap&&v.getMaplibreMap(); if(!mm) return onFallback();
   var ok=false; function good(){ ok=true; window.__bpVecWhy='ok'; diag(); } mm.on('idle',good); mm.on('load',good);
   mm.on('error',function(e){ var m=String(e&&e.error&&e.error.message||e&&e.message||''); window.__bpVecErr=m.slice(0,80); if(!ok&&/webgl|context|style|Failed to fetch|Forbidden|Not Found|NetworkError/i.test(m)&&!/sprite|glyph|image/i.test(m)){ window.__bpVecWhy='errore: '+m.slice(0,60); onFallback(); } });
   setTimeout(function(){ if(!ok){ window.__bpVecWhy='nessun disegno entro 40s'+(window.__bpVecErr?' · '+window.__bpVecErr:''); onFallback(); } },40000);
  }catch(e){ window.__bpVecWhy='eccezione: '+String(e&&e.message||e).slice(0,50); onFallback(); } }
 function tiles(m){
  if(window.maplibregl && L.maplibreGL){ try{
   var v=L.maplibreGL({style:'https://tiles.openfreemap.org/styles/liberty',attribution:'© OpenStreetMap · OpenMapTiles · OpenFreeMap'}).addTo(m); tl=v; var gone=false;
   bpVecGuard(m,v,function(){ if(gone) return; gone=true; try{ m.removeLayer(v); }catch(e){} rasterTiles(m); });
   setTimeout(thApply,300); return; }catch(e){} }
  rasterTiles(m); }

 /* ================= LATO AUTISTA: condivisione posizione ================= */
 var sharing=false, watchId=null, lastPos=null, lastSent=0, wake=null, hb=null, email='', box=null, msgEl=null, btnEl=null;
 async function getEmail(){
  if(email) return email;
  try{ var r=await sb.auth.getSession(); email=((r.data&&r.data.session&&r.data.session.user&&r.data.session.user.email)||'').toLowerCase(); }catch(e){}
  return email;
 }
 function setMsg(t){ if(msgEl) msgEl.textContent=t||''; if(msgEl) msgEl.style.display=t?'block':'none'; }
 function paint(){
  if(!box) return;
  box.classList.toggle('live',sharing);
  btnEl.textContent = sharing ? LL('🟢 La mia posizione è visibile · ferma','🟢 مكاني ظاهر · وقّف') : LL('📡 Condividi la mia posizione','📡 شارك مكاني');
 }
 /* b38.381: filtro GPS (Kalman) + aggancio alla strada (OSRM nearest): il motorino sta sulla carreggiata, senza saltelli dentro i palazzi */
 var KF=null, snapLast=null, snapBusy=false, snapAt=0, hdLast=null;
 function mdist(a,b){ var r=Math.PI/180, dx=(b[1]-a[1])*r*Math.cos(a[0]*r), dy=(b[0]-a[0])*r; return 6371000*Math.sqrt(dx*dx+dy*dy); }
 function kalman(c){
  var acc=Math.max(5,c.accuracy||20), ts=Date.now();
  if(!KF||ts-KF.t>20000){ KF={lat:c.latitude,lng:c.longitude,v:acc*acc,t:ts}; return KF; }
  var dt=Math.max(.2,(ts-KF.t)/1000), r=mdist([KF.lat,KF.lng],[c.latitude,c.longitude]), q=(c.speed!=null?c.speed>1.5:r>acc*1.3)?Math.max(8,(c.speed||r/dt)*1.2):1; /* b38.429: in marcia segue da vicino, da fermo filtra */
  KF.v+=dt*q*q; var k=KF.v/(KF.v+acc*acc);
  KF.lat+=k*(c.latitude-KF.lat); KF.lng+=k*(c.longitude-KF.lng); KF.v=(1-k)*KF.v; KF.t=ts; return KF;
 }
 async function snapRoad(lat,lng){
  if(snapBusy) return snapLast&&snapLast.ok?snapLast:null;
  if(snapLast&&mdist([snapLast.fl,snapLast.fg],[lat,lng])<3&&Date.now()-snapAt<20000) return snapLast.ok?snapLast:null;
  snapBusy=true;
  try{
   var ac=window.AbortController?new AbortController():null, to=setTimeout(function(){ if(ac) ac.abort(); },2500);
   var r=await fetch('https://router.project-osrm.org/nearest/v1/driving/'+lng.toFixed(6)+','+lat.toFixed(6)+'?number=1',ac?{signal:ac.signal}:{});
   clearTimeout(to); var j=await r.json(), w=j&&j.waypoints&&j.waypoints[0];
   if(w&&w.location&&w.distance<45){ snapLast={ok:true,lat:w.location[1],lng:w.location[0],fl:lat,fg:lng}; } else snapLast={ok:false,fl:lat,fg:lng};
   snapAt=Date.now();
  }catch(e){ snapLast={ok:false,fl:lat,fg:lng}; snapAt=Date.now()-15000; }
  snapBusy=false; return snapLast.ok?snapLast:null;
 }
 /* b38.429: si invia SUBITO; la correzione verso la strada (ultimo scarto noto, max 25 m) arriva da una richiesta fatta in sottofondo */
 var pushT=0;
 function snapNow(lat,lng){
  if(Date.now()-snapAt>2500) snapRoad(lat,lng).catch(function(){});
  var q=snapLast; if(!q||!q.ok||Date.now()-snapAt>12000||mdist([q.fl,q.fg],[lat,lng])>60||mdist([q.fl,q.fg],[q.lat,q.lng])>25) return null;
  return {lat:lat+q.lat-q.fl,lng:lng+q.lng-q.fg};
 }
 async function push(pos,active){
  if(active&&pushT&&Date.now()-pushT<6000) return false; /* un invio alla volta: niente posizioni che arrivano in disordine */
  var my=pushT=Date.now(); try{ return await push0(pos,active); }finally{ if(pushT===my) pushT=0; }
 }
 async function push0(pos,active){
  var em=await getEmail(), c=cl(); if(!em||!c) return;
  var row={email:em,active:!!active,updated_at:new Date().toISOString()};
  if(pos&&pos.coords){
   var cc=pos.coords, la=cc.latitude, ln=cc.longitude;
   try{ if(!(cc.accuracy>80&&KF)){ var f=kalman(cc); la=f.lat; ln=f.lng; } else { la=KF.lat; ln=KF.lng; } }catch(e){}
   try{ var sn=snapNow(la,ln); if(sn){ la=sn.lat; ln=sn.lng; } }catch(e){}
   var hd=cc.heading; if(hdLast&&mdist(hdLast,[la,ln])>6){ hd=Math.atan2((ln-hdLast[1])*Math.cos(la*Math.PI/180),la-hdLast[0])*180/Math.PI; if(hd<0) hd+=360; hdLast=[la,ln]; } else if(!hdLast) hdLast=[la,ln];
   row.lat=la; row.lng=ln; row.accuracy=cc.accuracy; row.heading=hd; row.speed=cc.speed; }
  try{
   var r=await c.from('driver_locations').upsert(row,{onConflict:'email'});
   if(r&&r.error){ setMsg('⚠️ '+LL('Posizione non inviata','المكان ما اتبعتش')+(r.error.message?': '+r.error.message:'')); return false; }
   lastSent=Date.now(); return true;
  }catch(e){ setMsg(LL('⚠️ Offline: riprovo…','⚠️ مفيش نت: بجرّب تاني…')); return false; }
 }
 async function getWake(){ try{ if(navigator.wakeLock && !wake){ wake=await navigator.wakeLock.request('screen'); wake.addEventListener('release',function(){ wake=null; }); } }catch(e){} }
 function relWake(){ try{ if(wake){ wake.release(); wake=null; } }catch(e){} }
 /* (ri)avvia il watch GPS: dopo una pausa in background il browser puo' averlo sospeso */
 var sentAt=null;
 function watchGps(){
  if(watchId!=null){ try{ navigator.geolocation.clearWatch(watchId); }catch(e){} watchId=null; }
  watchId=navigator.geolocation.watchPosition(function(pos){
   lastPos=pos;
   if(Date.now()-lastSent<900) return;
   /* b38.460 · batteria: fermo (semaforo, locale) = un invio ogni 8 s; appena si muove torna 1 al secondo */
   var cc=pos.coords, me=[cc.latitude,cc.longitude]; if(sentAt&&mdist(sentAt,me)<4&&!(cc.speed>.6)&&Date.now()-lastSent<8000) return; sentAt=me;
   push(pos,true).then(function(ok){ if(ok) setMsg(LL('📡 Inviata alle ','📡 اتبعت الساعة ')+new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit',second:'2-digit'})); });
  },function(err){
   if(err && err.code===1){ setMsg(LL('⚠️ Permesso posizione negato: abilitalo nelle impostazioni del browser','⚠️ إذن المكان مقفول: افتحه من إعدادات المتصفح')); stop(true); }
   else setMsg(LL('⚠️ Segnale GPS debole…','⚠️ إشارة GPS ضعيفة…'));
  },{enableHighAccuracy:true,maximumAge:0,timeout:25000});
 }
 var appOk=0, startAt=0;
 function start(){
  if(sharing) return; startAt=Date.now();
  if(!navigator.geolocation){ setMsg(LL('GPS non disponibile su questo dispositivo','الجهاز ده مفيهوش GPS')); return; }
  sharing=true; try{ localStorage.setItem(LKEY,'1'); }catch(e){}
  /* b38.430: dentro l'app Android la posizione la manda il servizio nativo, anche con Google Maps davanti */
  if(window.BPNative){ getWake(); paint(); setMsg(LL('Attivazione GPS…','بشغّل الـGPS…')); bpNativeTrack(true).then(function(ok){ if(!ok) setMsg(LL('⚠️ App: accedi di nuovo e riprova','⚠️ ادخل بحسابك تاني وجرّب')); }); return; }
  watchGps();
  /* se l'autista sta fermo il GPS non scatta: rinvio periodico dell'ultima posizione */
  hb=setInterval(function(){ if(sharing && lastPos && Date.now()-lastSent>8000) push(lastPos,true); },3000);
  window.__bpDrvResume=function(){ if(!sharing) return; getWake(); watchGps(); if(lastPos) push(lastPos,true); };
  getWake(); paint(); setMsg(LL('Attivazione GPS…','بشغّل الـGPS…'));
 }
 function stop(silent){
  if(!sharing && !silent) return;
  sharing=false; try{ localStorage.removeItem(LKEY); }catch(e){}
  if(window.BPNative){ bpNativeTrack(false); relWake(); paint(); setTimeout(function(){ if(!sharing) push(null,false); },1500); if(!silent) setMsg(''); return; }
  if(watchId!=null){ try{ navigator.geolocation.clearWatch(watchId); }catch(e){} watchId=null; }
  if(hb){ clearInterval(hb); hb=null; }
  relWake(); lastPos=null; paint();
  /* b38.383: se un'altra fonte (Traccar) aggiorna ancora la riga, NON disattivarla: la mappa deve restare */
  (async function(){ var off=true; try{ var em=await getEmail(), c=cl(); if(em&&c){ var r=await c.from('driver_locations').select('updated_at').eq('email',em).maybeSingle(); var u=r&&r.data&&r.data.updated_at?new Date(r.data.updated_at).getTime():0; if(u&&u>lastSent+2500&&Date.now()-u<15000) off=false; } }catch(e){} if(off) push(null,false); })();
  if(!silent) setMsg('');
 }
 function ensureShare(){
  if(box) return;
  box=document.createElement('div'); box.id='bpShareLoc'; box.className='no-print';
  msgEl=document.createElement('small'); msgEl.style.display='none';
  btnEl=document.createElement('button'); btnEl.type='button';
  btnEl.onclick=function(){ if(sharing){ try{ bpGuardia.manual(); }catch(e){} stop(); } else { start(); } };
  box.appendChild(msgEl); box.appendChild(btnEl); document.body.appendChild(box); paint();
 }
 var hiddenAt=0;
 window.__bpAppLoc=function(ok,msg){ if(ok) appOk=Date.now(); if(sharing) setMsg(ok?LL('📡 Inviata alle ','📡 اتبعت الساعة ')+new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit',second:'2-digit'}):'⚠️ '+(msg||LL('Offline: riprovo…','مفيش نت: بجرّب تاني…'))); };
 window.bpDrvShare={on:function(){ return sharing; },start:start,stop:function(){ stop(); },last:function(){ return Math.max(lastSent||0,appOk,startAt); },pos:function(){ if(lastPos&&lastPos.coords) return [lastPos.coords.latitude,lastPos.coords.longitude]; var m=''; try{ m=String(bpDrv.me()||'').toLowerCase(); }catch(e){} var d=lastList.filter(function(x){ return String(x.email).toLowerCase()===m; })[0]; return d?[Number(d.lat),Number(d.lng)]:null; }};
 function resumeShare(){
  if(!sharing||window.BPNative) return;
  var away = hiddenAt ? Date.now()-hiddenAt : 0; hiddenAt=0;
  getWake(); watchGps();
  try{
   navigator.geolocation.getCurrentPosition(function(pos){ lastPos=pos; push(pos,true).then(function(ok){
    if(ok) setMsg(away>30000 ? LL('✅ Posizione ripresa dopo ','✅ المكان رجع بعد ')+ago(away) : LL('📡 Posizione attiva','📡 المكان شغّال')); }); },
    function(){}, {enableHighAccuracy:true,maximumAge:0,timeout:15000});
  }catch(e){}
  if(lastPos) push(lastPos,true);
 }
 document.addEventListener('visibilitychange',function(){
  if(document.hidden){ if(sharing && !hiddenAt) hiddenAt=Date.now(); }
  else resumeShare();
 });
 window.addEventListener('pageshow',function(){ resumeShare(); });
 window.addEventListener('focus',function(){ resumeShare(); });
 var resumed=false;
 /* b38.276: anche il responsabile può condividere la sua posizione (bottone piccolo dentro la scheda Autisti) */
 function ensureMgrShare(){
  var me=$('drMe'); if(!me) return false;
  if(box!==me){
   if(box && box!==me && box.id==='bpShareLoc') box.classList.remove('on');
   me.innerHTML='<button type="button" id="drShareMe"></button><small id="drShareMsg" style="display:none"></small>';
   box=me; btnEl=$('drShareMe'); msgEl=$('drShareMsg');
   btnEl.onclick=function(){ if(sharing){ try{ bpGuardia.manual(); }catch(e){} stop(); } else { start(); } };
   paint();
  }
  return true;
 }
 var offAt=0;
 function shareTick(){
  try{
   var r=role(), isDrv = r==='driver' && appOn(), isMgr = r==='manager' && appOn();
   if(isDrv){ ensureShare(); box.classList.add('on'); }
   else if(isMgr){ if(!ensureMgrShare() && !sharing) return; }
   else { if(box) box.classList.remove('on'); /* b38.541: uno schermo di accesso o un ruolo riletto per un attimo non spegne la posizione */
    if(sharing){ if(!offAt) offAt=Date.now(); else if(Date.now()-offAt>90000){ offAt=0; resumed=false; stop(true); } } return; }
   offAt=0;
   if(!resumed){ resumed=true;
    var was=''; try{ was=localStorage.getItem(LKEY)||''; }catch(e){}
    if(was==='1' && window.BPNative) start();
    else if(was==='1' && navigator.permissions && navigator.permissions.query){
     navigator.permissions.query({name:'geolocation'}).then(function(p){ if(p.state==='granted') start(); }).catch(function(){});
    }
   }
  }catch(e){}
 }
 setInterval(shareTick,2000);
 /* b38.342: quando un ordine passa a «In consegna» la condivisione posizione parte da sola (autista/responsabile), se il permesso GPS non e' negato */
 window.bpDriverShareAuto=function(id){
  try{
   /* b38.541: se l'ordine e' di un altro autista, parte la SUA posizione (493), non quella di chi tocca il pulsante in negozio */
   if(id!=null&&window.bpDrv){ var o9=(orders||[]).filter(function(x){ return String(x.id)===String(id); })[0], w9=o9&&String(o9.route_driver||'').toLowerCase(); if(w9&&bpDrv.me()&&w9!==bpDrv.me()) return; }
   var r=role(); if((r!=='driver' && r!=='manager') || !appOn() || sharing) return;
   var go=function(){ if(!sharing) start(); };
   if(window.BPNative) go();
   else if(navigator.permissions && navigator.permissions.query) navigator.permissions.query({name:'geolocation'}).then(function(p){ if(p.state!=='denied') go(); }).catch(go);
   else go();
  }catch(e){}
 };

 /* ================= LATO MANAGER: mappa autisti ================= */
 var DATA=[], map=null, markers={}, fitted=false, loading=false, statDays=1, statBusy=false;
 /* statistiche dai log order_events: "In consegna" -> "Completato" per ogni ordine */
 async function loadStats(){
  var box=$('drStats'); if(!box || statBusy) return; statBusy=true;
  box.innerHTML='<div class="dr-empty">'+LL('Carico…','بيحمّل…')+'</div>';
  try{
   var since=new Date(); since.setHours(0,0,0,0); since.setDate(since.getDate()-(statDays-1));
   var r=await sb.from('order_events').select('order_id,to_status,by_email,at').in('to_status',['In consegna','Completato']).gte('at',since.toISOString()).order('at',{ascending:true}).limit(5000);
   if(r.error) throw r.error;
   var byOrd={};
   (r.data||[]).forEach(function(e){
    var o=byOrd[e.order_id]||(byOrd[e.order_id]={}), t=new Date(e.at).getTime();
    if(e.to_status==='In consegna'){ o.out=t; o.drv=(e.by_email||'').toLowerCase(); }
    else { o.done=t; o.doneBy=(e.by_email||'').toLowerCase(); }
   });
   var per={};
   Object.keys(byOrd).forEach(function(id){
    var o=byOrd[id]; if(!o.out||!o.done||o.done<o.out) return;
    var m=(o.done-o.out)/60000; if(m>180) return;
    var who=o.drv||o.doneBy||'—', p=per[who]||(per[who]={n:0,sum:0,max:0});
    p.n++; p.sum+=m; if(m>p.max) p.max=m;
   });
   var rows=Object.keys(per).sort(function(a,b){ return per[b].n-per[a].n; });
   if(!rows.length){ box.innerHTML='<div class="dr-empty">'+LL('Nessuna consegna completata nel periodo','مفيش توصيلات خلصت في الفترة دي')+'</div>'; }
   else{
    box.innerHTML='<table class="dr-st"><tr><th>'+LL('Autista','السواق')+'</th><th>'+LL('Consegne','توصيلات')+'</th><th>'+LL('Media','المتوسط')+'</th><th>'+LL('Max','الأطول')+'</th></tr>'+rows.map(function(k){
     var p=per[k]; return '<tr><td>'+esc(dn(k))+'</td><td>'+p.n+'</td><td>'+Math.round(p.sum/p.n)+LL(' min',' د')+'</td><td>'+Math.round(p.max)+LL(' min',' د')+'</td></tr>';
    }).join('')+'</table><div class="dr-sub" style="margin-top:6px">'+LL('Tempo dalla partenza alla consegna. Esclusi i tempi oltre 3 ore.','الوقت من الخروج لحد التسليم. اللي فوق 3 ساعات مش محسوب.')+'</div>';
   }
  }catch(e){
   box.innerHTML='<div class="dr-empty">⚠️ '+LL('Storico non leggibile.','السجل ما اتقراش.')+'<br><small>'+esc((e&&e.message)||'errore')+'</small></div>';
  }finally{ statBusy=false; }
 }
 document.addEventListener('click',function(e){ var b=e.target&&e.target.closest&&e.target.closest('.dr-ren'); if(!b) return; var em=b.getAttribute('data-em'), v=prompt('Nome da mostrare per questo autista (vuoto = ripristina):',dn(em)); if(v===null) return; dnSet(em,v); render(); });
 function ensure(){
  var t=$(TAB); if(t) return t;
  var app=$('app'); if(!app) return null;
  t=document.createElement('div'); t.id=TAB; t.className='hidden';
  t.innerHTML='<div class="dr-h"><h2>🛵 '+LL('Autisti','السواقين')+'</h2><button type="button" id="drRefresh" title="Aggiorna">↻</button></div><div id="drMe"></div><div id="drMap"></div><div id="drList"></div><div id="drOrd"></div><details class="dr-det" id="drStatsDet"><summary>📊 '+LL('Tempi di consegna','وقت التوصيل')+'</summary><div class="dr-st-h"><div class="dr-seg"><button type="button" data-d="1" class="on">'+LL('Oggi','النهارده')+'</button><button type="button" data-d="7">'+LL('7 giorni','7 أيام')+'</button></div></div><div id="drStats"></div></details>';
  app.appendChild(t);
  $('drRefresh').onclick=function(){ load(true); loadStats(); };
  [].forEach.call(t.querySelectorAll('.dr-seg button'),function(b){ b.onclick=function(){ statDays=parseInt(b.getAttribute('data-d'),10)||1; [].forEach.call(t.querySelectorAll('.dr-seg button'),function(x){ x.classList.toggle('on',x===b); }); loadStats(); }; });
  return t;
 }
 /* b38.429: motore di movimento v3: con setRoute() il marker cammina LUNGO la strada del percorso (curve comprese);
    se il fattorino esce dal percorso torna al movimento libero sulla posizione vera, finche' non arriva il percorso nuovo */
 function bpLive(onFrame){
  var M=111320, fx=null, cur=null, vel=[0,0], hd=null, raf=0, tk=0, rawP=null, segH=null, turnT=0;
  var rt=null, cum=null, on=false, s=0, sf=0, v=0, peak=0, miss=0, ofs=[0,0], rawL=null;
  function cs(lat){ return Math.cos(lat*Math.PI/180); }
  /* punto del percorso piu' vicino a p, solo tra i metri a..b */
  function proj(p,a,b){
   if(!rt) return null; var c=cs(p[0]), best=null;
   for(var i=0;i<rt.length-1;i++){
    if(cum[i+1]<a||cum[i]>b) continue;
    var ax=(rt[i][1]-p[1])*M*c, ay=(rt[i][0]-p[0])*M, dx=(rt[i+1][1]-rt[i][1])*M*c, dy=(rt[i+1][0]-rt[i][0])*M, l2=dx*dx+dy*dy;
    var t=l2?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/l2)):0, d=Math.sqrt(Math.pow(ax+t*dx,2)+Math.pow(ay+t*dy,2));
    if(!best||d<best.d-.5) best={d:d,s:cum[i]+t*(cum[i+1]-cum[i])};
   }
   return best;
  }
  function at(x){
   var n=rt.length, L=cum[n-1]; x=Math.max(0,Math.min(L,x)); var lo=0, hi=n-1;
   while(hi-lo>1){ var m=(lo+hi)>>1; if(cum[m]<=x) lo=m; else hi=m; }
   var g=cum[hi]-cum[lo], t=g?(x-cum[lo])/g:0; return [rt[lo][0]+t*(rt[hi][0]-rt[lo][0]), rt[lo][1]+t*(rt[hi][1]-rt[lo][1])];
  }
  function brg(a,b){ var e=(b[1]-a[1])*cs(a[0]), n=b[0]-a[0]; if(Math.abs(e)+Math.abs(n)<1e-7) return null; return (Math.atan2(e,n)*180/Math.PI+360)%360; }
  /* b38.460: direzione = media pesata delle tangenti da 4 m dietro a 14 m avanti: in rotonda e nelle curve gira a flusso, non a scatti sui vertici */
  function tang(x){
   var L=cum[cum.length-1], e=0, n=0, a=at(Math.max(0,x-4)), c=cs(a[0]);
   for(var i=-4;i<14;i+=2){ var b=at(Math.min(L,Math.max(0,x+i+2))), w=1-Math.abs(i-4)/13, de=(b[1]-a[1])*c, dn=b[0]-a[0], l=Math.sqrt(de*de+dn*dn); if(l>1e-8){ e+=w*de/l; n+=w*dn/l; } a=b; }
   return Math.abs(e)+Math.abs(n)<1e-6?null:(Math.atan2(e,n)*180/Math.PI+360)%360;
  }
  /* angoli della linea arrotondati (Chaikin, taglio massimo ~3 m): la moto percorre un arco, non una spezzata */
  function round(ll){
   for(var k=0;k<3&&ll.length>2&&ll.length<9000;k++){ var o=[ll[0]];
    for(var i=1;i<ll.length-1;i++){ var p=ll[i-1], q=ll[i], r=ll[i+1], c=cs(q[0]), d1=Math.sqrt(Math.pow((q[0]-p[0])*M,2)+Math.pow((q[1]-p[1])*M*c,2)), d2=Math.sqrt(Math.pow((r[0]-q[0])*M,2)+Math.pow((r[1]-q[1])*M*c,2));
     if(d1<.4||d2<.4){ o.push(q); continue; } var t1=Math.min(.25,6/(k+1)/d1), t2=Math.min(.25,6/(k+1)/d2); o.push([q[0]+(p[0]-q[0])*t1,q[1]+(p[1]-q[1])*t1],[q[0]+(r[0]-q[0])*t2,q[1]+(r[1]-q[1])*t2]); }
    o.push(ll[ll.length-1]); ll=o; }
   return ll;
  }
  function enter(q){
   on=true; miss=0; sf=q.s; peak=q.s; v=Math.sqrt(Math.pow(vel[0]*M,2)+Math.pow(vel[1]*M*cs(cur[0]),2));
   var c=proj(cur,q.s-150,q.s+150); s=c?c.s:q.s; var p=at(s); ofs=[cur[0]-p[0],cur[1]-p[1]];
  }
  var lp=null, quiet=0, SEE=onFrame.see||null;
  function go(){ if(!raf&&fx&&(!SEE||SEE())){ tk=0; quiet=0; raf=requestAnimationFrame(frame); } }
  function frame(now){
   if(tk&&now-tk<9.5){ raf=requestAnimationFrame(frame); return; } /* schermi 120 Hz: 60 fotogrammi bastano */
   var dt=Math.min(.1,Math.max(.001,(now-(tk||now))/1000)); tk=now;
   if(fx&&on){
    /* se il dato tarda: avanza ancora un po', rallenta dolcemente e si ferma */
    var ag=(now-fx.t)/1000, ad=ag<2.5?ag:2.5+2*(1-Math.exp(-(ag-2.5)/2)), g=Math.min(cum[cum.length-1],sf+v*(ad+(v>1.2?.4:0)))-s;
    if(g>0) s+=Math.min(g*(1-Math.exp(-dt/.45)), Math.max(25,3*v,g/2)*dt);
    else if(g<-45){ var p0=at(s); s+=g; var p1=at(s); ofs=[ofs[0]+p0[0]-p1[0],ofs[1]+p0[1]-p1[1]]; }
    var k=Math.exp(-dt/.5); ofs=[ofs[0]*k,ofs[1]*k];
    var p=at(s), h=tang(s); if(h!=null) hd=h; cur=[p[0]+ofs[0],p[1]+ofs[1]];
    try{ onFrame(cur,hd); }catch(e){}
   } else if(fx){
    var tn=now<turnT, age=Math.min(tn?1:8,(now-fx.t)/1000);
    /* b38.414: la previsione non torna MAI indietro: se il dato tarda rallenta e si ferma li' */
    var adv=tn?Math.min(age,.5):(age<2?age:2+1.2*(1-Math.exp(-(age-2)/1.2)));
    var vs=Math.sqrt(Math.pow(vel[0]*M,2)+Math.pow(vel[1]*M*cs(fx.ll[0]),2)), ld=(vs>1.2&&!tn)?.4:0, tg=[fx.ll[0]+vel[0]*(adv+ld), fx.ll[1]+vel[1]*(adv+ld)], a=1-Math.exp(-dt/.35);
    var nx=[cur[0]+(tg[0]-cur[0])*a, cur[1]+(tg[1]-cur[1])*a];
    if(hd!=null){ var hr=hd*Math.PI/180, un=Math.cos(hr), ue=Math.sin(hr), c0=cs(cur[0]), back=(nx[0]-cur[0])*M*un+(nx[1]-cur[1])*M*c0*ue, lag=(tg[0]-cur[0])*M*un+(tg[1]-cur[1])*M*c0*ue;
      if(back<0 && lag>-(vs<.7?25:45)){ nx=[nx[0]-back*un/M, nx[1]-back*ue/(M*c0)]; } } /* piccolo anticipo: aspetta, non retrocedere */
    cur=nx;
    try{ onFrame(cur,hd); }catch(e){}
   }
   /* b38.460 · batteria: moto ferma (o mappa non a schermo) = il ciclo si addormenta; il dato successivo lo risveglia */
   if(cur&&lp&&Math.abs(cur[0]-lp[0])+Math.abs(cur[1]-lp[1])<2e-8) quiet+=dt; else quiet=0; lp=cur;
   if(quiet>2.5||(SEE&&!SEE())){ raf=0; return; }
   raf=requestAnimationFrame(frame);
  }
  /* dato ricevuto: true se gestito lungo il percorso */
  function road(ll,now,ts,gap){
   if(!rt) return false;
   if(!on){ var q0=proj(ll,-1,1e9); if(!q0||q0.d>25) return false; enter(q0); fx={ll:ll,t:now,ts:ts}; rawP=ll.slice(); segH=null; return true; }
   var q=proj(ll,sf-80,sf+Math.max(250,gap*45)), ok=q&&q.d<=35&&peak-q.s<35;
   if(!ok){
    miss++;
    if(miss<2&&q&&q.d<60&&peak-q.s<60) return true; /* un solo dato sballato: si ignora */
    on=false; miss=0; var c=cs(ll[0]), sn=(ll[0]-rawP[0])*M, se=(ll[1]-rawP[1])*M*c;
    vel=[0,0]; if(sn*sn+se*se>9){ vel=[sn/gap/M,se/gap/(M*c)]; hd=(Math.atan2(se,sn)*180/Math.PI+360)%360; }
    fx={ll:ll,t:now,ts:ts}; rawP=ll.slice(); segH=null;
    if(Math.sqrt(Math.pow((ll[0]-cur[0])*M,2)+Math.pow((ll[1]-cur[1])*M*c,2))>150) cur=ll.slice();
    return true;
   }
   miss=0;
   if(Math.abs(q.s-sf)>600){ sf=s=q.s; v=0; ofs=[0,0]; }
   else { var pr=sf+v*gap, r=q.s-pr, still=v<.7&&Math.abs(r)<4; sf=pr+(still?.15:.6)*r; v=Math.max(0,Math.min(40,v+(still?.05:.35)*r/gap)); if(v<.5) v*=.4; }
   peak=Math.max(peak,q.s); var tv=tang(sf), th=(tv==null?0:tv)*Math.PI/180; vel=[v*Math.cos(th)/M, v*Math.sin(th)/(M*cs(ll[0]))];
   fx={ll:at(sf),t:now,ts:ts}; rawP=ll.slice(); return true;
  }
  return {
   onRoad:function(){ return on; },
   setRoute:function(ll){
    if(!ll||ll.length<2){ on=false; rt=cum=null; return; }
    ll=round(ll); var a=[ll[0]], c=[0]; for(var i=1;i<ll.length;i++){ var k=a[a.length-1], d=Math.sqrt(Math.pow((ll[i][0]-k[0])*M,2)+Math.pow((ll[i][1]-k[1])*M*cs(k[0]),2)); if(d<.05) continue; a.push(ll[i]); c.push(c[c.length-1]+d); }
    if(a.length<2) return;
    rt=a; cum=c; on=false;
    if(fx&&cur){ var ov=v, q=proj(rawL||fx.ll,-1,1e9); if(q&&q.d<=25){ enter(q); if(ov>v) v=ov; } }
   },
   push:function(ll,atT){
    var now=performance.now(), ts=atT?new Date(atT).getTime():0;
    if(!fx){ fx={ll:ll,t:now,ts:ts}; rawP=ll.slice(); rawL=ll.slice(); cur=ll.slice(); go(); return; }
    if(ts&&fx.ts&&ts<=fx.ts) return; go();
    var gap=(ts&&fx.ts)?(ts-fx.ts)/1000:(now-fx.t)/1000, gapR=Math.max(.3,gap); gap=Math.max(.3,Math.min(6,gap)); rawL=ll.slice();
    if(road(ll,now,ts,gapR)) return;
    var c=cs(fx.ll[0]), pr=[fx.ll[0]+vel[0]*gap, fx.ll[1]+vel[1]*gap];
    var dn=(ll[0]-pr[0])*M, de=(ll[1]-pr[1])*M*c, dist=Math.sqrt(dn*dn+de*de);
    var jn=(ll[0]-fx.ll[0])*M, je=(ll[1]-fx.ll[1])*M*c;
    if(Math.sqrt(jn*jn+je*je)>90){ fx={ll:ll,t:now,ts:ts}; rawP=ll.slice(); segH=null; cur=ll.slice(); vel=[0,0]; return; }
    /* curva: se la direzione del tratto cambia molto niente predizione in avanti (evita lo scatto indietro dopo la svolta) */
    var sn=(ll[0]-rawP[0])*M, se=(ll[1]-rawP[1])*M*c, sl=Math.sqrt(sn*sn+se*se), sh=(sl/gap>.8&&sl>1.2)?Math.atan2(se,sn)*180/Math.PI:null;
    rawP=ll.slice();
    if(sh!=null){ var dh=segH==null?0:sh-segH; while(dh>180) dh-=360; while(dh<-180) dh+=360; segH=sh;
     if(Math.abs(dh)>28){ turnT=now+1800; fx={ll:ll,t:now,ts:ts}; vel=[sn/gap/M, se/gap/(M*c)]; if(hd==null||Math.abs(dh)>60) hd=(sh+360)%360; return; } }
    /* filtro alfa-beta: confronta il fix con la posizione prevista e corregge solo in parte (rumore GPS) */
    var sp0=Math.sqrt(Math.pow(vel[0]*M,2)+Math.pow(vel[1]*M*c,2));
    if(hd!=null&&sp0>.8){ var h=hd*Math.PI/180, un=Math.cos(h), ue=Math.sin(h), al=dn*un+de*ue, cr=-dn*ue+de*un; cr*=.25; dn=al*un-cr*ue; de=al*ue+cr*un; }
    var still=(sp0<.7&&dist<4), A=still?.15:.6, B=still?.05:.3;
    fx={ll:[pr[0]+A*dn/M, pr[1]+A*de/(M*c)],t:now,ts:ts};
    vel=[vel[0]+B*dn/gap/M, vel[1]+B*de/gap/(M*c)];
    var sp=Math.sqrt(Math.pow(vel[0]*M,2)+Math.pow(vel[1]*M*c,2));
    if(sp<.5){ vel=[vel[0]*.4,vel[1]*.4]; sp*=.4; }
    if(sp>1){ var nh=Math.atan2(vel[1]*M*c,vel[0]*M)*180/Math.PI; if(nh<0) nh+=360; if(hd==null) hd=nh; else { var df=nh-hd; while(df>180) df-=360; while(df<-180) df+=360; hd=(hd+df*.35+360)%360; } }
   },
   stop:function(){ if(raf) cancelAnimationFrame(raf); raf=0; fx=null; cur=null; vel=[0,0]; hd=null; tk=0; on=false; rt=cum=null; rawL=null; v=0; }
  };
 }
 function applyHd(mk,p,h){
  if(h==null) return; var pr=mk._ha; if(pr!=null){ var d=h-pr; while(d>180) d-=360; while(d<-180) d+=360; if(Math.abs(d)<1.5) return; }
  mk._ha=h; var r=h*Math.PI/180, q=[p[0]+Math.cos(r)*8/111320, p[1]+Math.sin(r)*8/(111320*Math.cos(p[0]*Math.PI/180))]; heading(mk,p,q,null);
 }
 function startLive(mk,email){
  if(mk._live) return mk._live;
  var fr=function(p,h){
   mk.setLatLng(p); applyHd(mk,p,h); follow();
   if(window.BPMap3D&&BPMap3D.isOpen()) BPMap3D.frame({id:email,name:dn(email),ll:p,heading:h==null?mk._ang:h});
  };
  fr.see=function(){ var t=$(TAB); return !document.hidden&&!!t&&!t.classList.contains('hidden'); };
  mk._live=bpLive(fr);
  return mk._live;
 }
 /* b38.429: percorso del fattorino (solo per far camminare il marker sulla strada, non si disegna): verso la prossima consegna del suo giro */
 function nextStop(em,n){
  var l=[]; try{ l=(orders||[]).filter(function(o){ return o.dest_lat!=null&&o.dest_lng!=null&&normStatus(o.status)==='In consegna'&&((window.bpDrvOwner?bpDrvOwner(o):String(o.route_driver||'').toLowerCase())===String(em).toLowerCase()||(!o.route_driver&&n===1)); }); }catch(e){}
  l.sort(function(a,b){ return (a.route_pos==null?999:+a.route_pos)-(b.route_pos==null?999:+b.route_pos); });
  return l[0]?[Number(l[0].dest_lat),Number(l[0].dest_lng)]:null;
 }
 async function roadFor(mk,d,n){
  var to=nextStop(d.email,n)||goalOf(d), k=to?to.join(','):''; if(!to||!mk._live) return;
  if(mk._rk===k&&mk._live.onRoad()) return;
  if(mk._rBusy||Date.now()-(mk._rAt||0)<4000||mdist([d.lat,d.lng],to)<25) return;
  mk._rBusy=1; mk._rAt=Date.now();
  try{
   var r=await bpStrade.route([[d.lat,d.lng],to],mk._ang!=null&&d.speed>1.5?[mk._ang,60]:null);
   if(r&&mk._live){ mk._live.setRoute(r); mk._rk=k; }
  }catch(e){}
  mk._rBusy=0;
 }
 function drawMap(list){
  var mb=$('drMap'); if(!mb) return;
  if(!list.length){ mb.style.display='none'; var tb0=$('drTools'); if(tb0) tb0.style.display='none'; return; }
  mb.style.display='block';
  if(!map || map.getContainer()!==mb){ map=L.map(mb,{zoomControl:false,zoomSnap:.25,maxZoom:21}); tl=null; if(Date.now()<a3dBlock||!glOk()) tiles(map); else cover(mb); bpShopMarker(map); Object.keys(markers).forEach(function(k){ if(markers[k]._live) markers[k]._live.stop(); }); markers={}; fitted=false; free=false;
   map.on('dragstart',setFree); map.on('dragend',endFree); mb.addEventListener('wheel',function(){ setFree(); endFree(); },{passive:true}); mb.addEventListener('touchstart',setFree,{passive:true}); mb.addEventListener('touchend',function(e){ if(!e.touches.length) endFree(); },{passive:true}); mb.addEventListener('touchcancel',endFree,{passive:true});
   var tb=$('drTools'); if(!tb){ tb=document.createElement('div'); tb.id='drTools'; tb.innerHTML='<button type="button" id="drRe">🎯 <span>Ricentra</span></button><button type="button" id="drTheme"></button><button type="button" id="drProv" style="display:none"></button><button type="button" id="drCust">👥 <span></span></button><button type="button" id="drFull">⤢ <span>Schermo intero</span></button><button type="button" id="drDest">🏁 <span></span></button><button type="button" id="drThree" style="display:none">🧭 3D</button><div id="drDiag"></div>'; mb.insertAdjacentElement('afterend',tb); }
   $('drRe').onclick=function(){ recenter(); if(window.BPMap3D&&BPMap3D.isOpen()) BPMap3D.recenter(); }; $('drThree').onclick=toggle3d; $('drDest').onclick=function(){ if(window.bpMeta) bpMeta.open(); }; $('drFull').onclick=toggleFull; $('drProv').onclick=function(){ if(window.BPMap3D&&BPMap3D.isOpen()) BPMap3D.provider({free:'mapbox',mapbox:'google',google:'free'}[BPMap3D.providerName()]); setTimeout(updProv,1500); }; $('drCust').onclick=custMap; $('drTheme').onclick=function(){ try{ localStorage.setItem('bp_lm_theme',thGet()==='light'?'dark':'light'); }catch(e){} thApply(); }; thApply(); }
  var tb2=$('drTools'); if(tb2) tb2.style.display='flex'; drLabels(); updProv();
  try{ var sz0=mb.clientWidth+'x'+mb.clientHeight; if(mb.__sz!==sz0){ mb.__sz=sz0; map.invalidateSize(); } }catch(e){}
  var seen={}, pts=[]; lastList=list;
  list.forEach(function(d){
   var ll=[d.lat,d.lng], nm=dn(d.email); pts.push(ll); seen[d.email]=1;
   if(markers[d.email]){ startLive(markers[d.email],d.email).push(ll,d.updated_at,d.heading); try{ markers[d.email].setTooltipContent(esc(nm)); }catch(e){} }
   else { markers[d.email]=L.marker(ll,{icon:pin(),zIndexOffset:1000}).addTo(map).bindTooltip(nm,{permanent:true,direction:'top',offset:[0,-30],className:'bp-drv-tip'}); if(d.heading!=null&&d.speed>0.5) heading(markers[d.email],ll,ll,d.heading); startLive(markers[d.email],d.email).push(ll,d.updated_at,d.heading); }
  });
  Object.keys(markers).forEach(function(k){ if(!seen[k]){ if(markers[k]._live) markers[k]._live.stop(); map.removeLayer(markers[k]); delete markers[k]; } });
  list.forEach(function(d){ roadFor(markers[d.email],d,list.length); });
  who(list); send3d(list); auto3d(); updProv();
  if(!fitted){ fitted=true; if(pts.length===1) map.setView(pts[0],15); else map.fitBounds(pts,{padding:[40,40]}); }
 }
 var drOrdSig='';
 function drOrd(force){ var b=$('drOrd'); if(!b||!window.bpDelOrders) return; var h=''; try{ h=bpDelOrders(); }catch(e){} if(force||h!==drOrdSig){ drOrdSig=h; b.innerHTML=h; } }
 window.__bpDrRender=function(){ drOrd(true); };
 function render(){
  var t=ensure(); if(!t) return;
  if(!t.__warm&&t.offsetParent!==null){ t.__warm=1; bp3dLoad().then(function(){ if(BPMap3D.warm) BPMap3D.warm(); }).catch(function(){}); }
  var now=Date.now();
  var list=DATA.filter(function(d){ return d.active && d.lat!=null && d.lng!=null && now-new Date(d.updated_at).getTime()<GONE; });
  var lb=$('drList');
  if(!list.length){
   lb.innerHTML='<div class="dr-empty">'+LL('Nessuno condivide la posizione adesso.','محدش مشارك مكانه دلوقتي.')+'</div>';
  }else if(lb.offsetParent!==null||!lb.innerHTML){ /* b38.530: القايمة القديمة مخفية عند المدير: ما تترسمش كل ثانية */
   lb.innerHTML=list.map(function(d){
    var age=now-new Date(d.updated_at).getTime(), old=age>STALE, nm=dn(d.email);
    return '<div class="dr-row'+(old?' old':'')+'"><div><b>'+esc(nm)+'</b> <button type="button" class="dr-ren" data-em="'+esc(d.email)+'" title="Cambia nome">✏️</button><div class="dr-sub">'+(old?LL('⚠️ segnale vecchio · ','⚠️ إشارة قديمة · '):'🟢 ')+LL(ago(age)+' fa','من '+ago(age))+'</div></div><a href="https://www.google.com/maps?q='+d.lat+','+d.lng+'" target="_blank" rel="noopener">Maps ↗</a></div>';
   }).join('');
  }
  drOrd(); try{ if(window.bpDrHook) bpDrHook(DATA,sharing); }catch(e){ console.warn('[bp] drivers',e); }
  loadLeaflet().then(function(){ drawMap(list); }).catch(function(){ var mb=$('drMap'); if(mb){ mb.style.display='block'; mb.innerHTML='<div class="dr-empty">'+LL('Mappa non disponibile: controlla la rete','الخريطة مش متاحة: اتأكد من النت')+'</div>'; } });
 }
 /* b38.477 · 424-bpautisti.js */
 window.bpDrApi={dn:dn,dnSet:dnSet,ago:ago,data:function(){ return DATA; },stale:STALE,load:function(){ load(true); },focus:function(em){ if(lastList.some(function(d){ return d.email===em; })&&lastList.length>1) return pick(em); var m=markers[em]; if(!m||!map) return; setFree(); endFree(); map.flyTo(m.getLatLng(),16,{duration:.6}); }};
 async function load(showErr){
  if(loading) return; loading=true;
  try{
   var r=await sb.from('driver_locations').select('*').eq('active',true);
   if(r.error) throw r.error;
   DATA=r.data||[]; render();
  }catch(e){
   var t=ensure();
   if(t && showErr){ var lb=$('drList'); if(lb) lb.innerHTML='<div class="dr-empty">⚠️ '+LL('Posizioni non leggibili: controlla la rete','الأماكن ما اتقرتش: اتأكد من النت')+'</div>'; }
  }finally{ loading=false; }
 }
 if(typeof bpAddTabLayer==='function'){
  bpAddTabLayer(110,function(name,next){
   var r=next(name), t=ensure();
   if(t){ t.classList.toggle('hidden',name!=='drivers'); }
   if(name==='drivers'){ load(true); loadStats(); }
   return r;
  });
 } else console.error('[bp] bpAddTabLayer mancante: tab driver non attivo');
 setInterval(diag,3000);
 setInterval(function(){ var t=$(TAB); if(t && !t.classList.contains('hidden') && !document.hidden) load(false); },1000);
})();

/* b38.376: dopo un Refresh si resta sulla stessa schermata (non si torna a «Nuovo») */
(function(){
 if(window.__bpTabKeep) return; window.__bpTabKeep=1;
 var K='bp_last_tab', saved=null; try{ saved=sessionStorage.getItem(K)||localStorage.getItem(K); }catch(e){}
 if(typeof bpAddTabLayer==='function') bpAddTabLayer(5,function(name,next){ try{ if(name){ sessionStorage.setItem(K,name); localStorage.setItem(K,name); } }catch(e){} return next(name); });
 if(saved && saved!=='new'){
  /* b38.555: الشاشة بتتغيّر والستارة لسه نازلة (002b بيستنى __bpTabPend). كان بيفتح «جديد» الأول وبعد ثانية ينط */
  window.__bpTabPend=saved; var n=0, tch=false; addEventListener('pointerdown',function(){ tch=true; },{once:true,capture:true});
  var cur=function(){ var e=document.getElementById(saved+'Tab'); return !!e && !e.classList.contains('hidden'); };
  var go=function(){ n++; var app=document.getElementById('app');
   if(app && !app.classList.contains('hidden') && document.readyState!=='loading' && document.querySelector('[data-tab]') && typeof switchTab==='function'){
    try{ switchTab(saved); }catch(e){} setTimeout(function(){ window.__bpTabPend=''; },0);
    [250,900,1600].forEach(function(t){ setTimeout(function(){ if(!tch && !cur() && document.getElementById(saved+'Tab')) try{ switchTab(saved); }catch(e){} },t); });
   } else if(n<700) setTimeout(go,60); else window.__bpTabPend='';
  }; go();
 }
})();

/* b38.379: quando l'app torna in primo piano si riavvia subito il GPS e si invia la posizione */
document.addEventListener('visibilitychange',function(){ try{ if(!document.hidden && window.__bpDrvResume) window.__bpDrvResume(); }catch(e){} });
