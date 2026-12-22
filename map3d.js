/* map3d.js — خريطة 3D مجانية (MapLibre GL + OpenFreeMap): كاميرا مايلة، مباني 3D، بتلف مع اتجاه الموتوسيكل.
   بتُستخدم من الكاشير (تاب Autisti) ومن track.html بنفس الشغل. لا مفاتيح ولا ملفات خاصة.
   API:  BPMap3D.open({host, dark, shop:{ll,img,fallback,name}, pin:'<svg…>', onClose})
         BPMap3D.update({drivers:[{id,name,ll:[lat,lng],heading}], dest:[lat,lng]|null, route:[[lat,lng]…]|null})
         BPMap3D.recenter() · BPMap3D.theme(dark) · BPMap3D.close() · BPMap3D.isOpen() */
(function(){
 if(window.BPMap3D) return;
 var CDN='lib/maplibre-gl-4.7.1', CDN_MB='lib/mapbox-gl-3.9.4', STYLE='https://tiles.openfreemap.org/styles/liberty', MBS={dark:'mapbox://styles/mapbox/navigation-night-v1',light:'mapbox://styles/mapbox/navigation-day-v1'};
 var S={prov:'free',fb:false,map:null,root:null,mk:{},lb:{},shop:null,dest:null,free:false,ft:0,last:null,dark:true,opts:null,ang:0,loadP:null,routeOn:false};
 function esc(x){ return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
 function G(){ return S.prov==='mapbox'?window.mapboxgl:window.maplibregl; }
 function tok(){ var t=window.BP_MAPBOX_TOKEN||''; if(!t){ try{ t=(window.TemplateConfig&&TemplateConfig.get&&TemplateConfig.get('maps.mapboxToken',''))||''; }catch(e){} } if(!t){ try{ t=localStorage.getItem('bp_mapbox_token')||''; }catch(e){} } return /^pk\./.test(t)?t:''; }
 function pref(){ try{ return localStorage.getItem('bp_map_provider')||''; }catch(e){ return ''; } }
 function loadScript(src){ return new Promise(function(res,rej){ var s=document.createElement('script'); s.src=src; s.onload=res; s.onerror=function(){ rej(new Error('load '+src)); }; document.head.appendChild(s); }); }
 function loadCss(h){ var l=document.createElement('link'); l.rel='stylesheet'; l.href=h; document.head.appendChild(l); }
 function seedTok(){ try{ var l=localStorage.getItem('bp_mapbox_token')||''; if(/^pk\./.test(l)&&window.TemplateConfig&&TemplateConfig.get&&TemplateConfig.set&&!TemplateConfig.get('maps.mapboxToken','')) TemplateConfig.set('maps.mapboxToken',l); }catch(e){} }
 function loadCfg(){ seedTok(); if(window.BP_MAPBOX_TOKEN!==undefined||S.cfgP) return S.cfgP||Promise.resolve(); S.cfgP=loadScript('config/maps.js').catch(function(){}); return S.cfgP; }
 function loadLib(){
  var mb=S.prov==='mapbox';
  if(G()) return Promise.resolve();
  var k=mb?'loadMb':'loadP'; if(S[k]) return S[k];
  loadCss((mb?CDN_MB:CDN)+'.css');
  S[k]=loadScript((mb?CDN_MB:CDN)+'.js').catch(function(e){ S[k]=null; throw e; });
  return S[k];
 }
 function webgl(){ try{ var c=document.createElement('canvas'); return !!(c.getContext('webgl2')||c.getContext('webgl')); }catch(e){ return false; } }
 /* tema chiaro/scuro disegnato dentro la mappa (niente filtri CSS sul canvas WebGL) */
 function paint(mm,dark){
  var run=function(){ try{
   var st=mm.getStyle(); mm.__o=mm.__o||{};
   st.layers.forEach(function(ly){
    var id=ly.id, t=ly.type;
    function set(p,v){ try{ var k=id+'|'+p; if(!(k in mm.__o)) mm.__o[k]=mm.getPaintProperty(id,p); mm.setPaintProperty(id,p,v===null?mm.__o[k]:v); }catch(e){} }
    if(t==='symbol'){ if(!(ly.layout&&ly.layout['text-field'])) return;
     if(dark){ set('text-color','#f6f1e4'); set('text-halo-color','#0d1118'); set('text-halo-width',2.2); }
     else { set('text-color',/^(poi|housenumber|aeroway)/.test(id)?'#5b4a36':'#1a120b'); set('text-halo-color','#ffffff'); set('text-halo-width',2.2); }
     return; }
    if(t==='fill-extrusion'){ set('fill-extrusion-opacity',.5); }
    if(!dark){ if(t==='background') set('background-color',null); else if(t==='fill') set('fill-color',null); else if(t==='line') set('line-color',null); else if(t==='fill-extrusion'){ set('fill-extrusion-color',null); } return; }
    var w=/water|ocean|river|lake/.test(id), g=/park|wood|grass|landcover|landuse|forest|garden|pitch|cemetery/.test(id);
    if(t==='background') set('background-color','#0f131a');
    else if(t==='fill') set('fill-color',w?'#0b2c44':g?'#14261b':/building/.test(id)?'#272d3a':'#171c26');
    else if(t==='fill-extrusion') set('fill-extrusion-color','#3a4154');
    else if(t==='line'){ if(w) set('line-color','#0b2c44'); else if(/casing/.test(id)) set('line-color','#0b0e14'); else if(/motorway|trunk|primary/.test(id)) set('line-color','#b58a33'); else if(/secondary|tertiary/.test(id)) set('line-color','#8a7a55'); else if(/rail|transit/.test(id)) set('line-color','#556'); else if(/road|street|path|bridge|tunnel|service|minor|link/.test(id)) set('line-color','#505872'); else set('line-color','#2a3140'); }
   });
  }catch(e){} };
  if(mm.isStyleLoaded()) run(); else mm.once('load',run);
 }
 function setFree(){ S.free=true; clearTimeout(S.ft); S.ft=setTimeout(function(){ S.free=false; },3500); }
 function recenter(){
  clearTimeout(S.ft); S.free=false; if(!S.map||!S.last) return;
  var d=S.last.drivers&&S.last.drivers[0]; if(!d) return;
  S.map.easeTo({center:[d.ll[1],d.ll[0]],zoom:17.6,pitch:52,bearing:S.ang||0,duration:900});
 }
 function pinEl(){
  var e=document.createElement('div'); e.className='b3-pin'; e.innerHTML='<svg viewBox="0 0 56 88" width="56" height="88" style="overflow:visible"><defs><linearGradient id="b3bm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe29a"/><stop offset=".5" stop-color="#f1b73c"/><stop offset="1" stop-color="#a86b0e"/></linearGradient><linearGradient id="b3bx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a55"/><stop offset="1" stop-color="#b3150a"/></linearGradient><radialGradient id="b3hm" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#f4d37a"/><stop offset="1" stop-color="#8a5a10"/></radialGradient><linearGradient id="b3bw" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></linearGradient><filter id="b3gl" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3"/></filter></defs><path d="M28 12 L-14 -52 L70 -52Z" fill="url(#b3bw)" opacity=".85"/><circle class="b3-ring" cx="28" cy="46" r="34" fill="none" stroke="#f6c65b" stroke-width="2"/><ellipse cx="31" cy="50" rx="19" ry="38" fill="#000" opacity=".38" filter="url(#b3gl)"/><rect x="22" y="60" width="12" height="25" rx="6" fill="#14161c" stroke="#3b3f4c" stroke-width="1"/><rect x="23" y="4" width="10" height="20" rx="5" fill="#14161c" stroke="#3b3f4c" stroke-width="1"/><path d="M17 26 Q28 20 39 26 L42 48 Q43 62 38 66 L18 66 Q13 62 14 48Z" fill="url(#b3bm)" stroke="#6b430a" stroke-width="1.2"/><path d="M20 28 Q28 24 36 28" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/><rect x="9" y="28" width="38" height="4" rx="2" fill="#dfe3ea" stroke="#7b8190" stroke-width=".8"/><rect x="16" y="54" width="24" height="20" rx="4" fill="url(#b3bx)" stroke="#6e0d05" stroke-width="1"/><rect x="19" y="57" width="18" height="3" rx="1.5" fill="#fff" opacity=".55"/><ellipse cx="28" cy="49" rx="11" ry="6.5" fill="#1b1e27"/><circle cx="28" cy="40" r="8" fill="url(#b3hm)" stroke="#5a3a08" stroke-width="1"/><path d="M22.5 38.5 Q28 35 33.5 38.5 L33 41 Q28 39 23 41Z" fill="#1b1e27" opacity=".9"/><circle cx="28" cy="9" r="4" fill="#fff" filter="url(#b3gl)"/><circle cx="28" cy="9" r="2.4" fill="#fffbe0"/><circle cx="28" cy="84" r="4" fill="#ff2d2d" filter="url(#b3gl)"/><circle cx="28" cy="84" r="2" fill="#ff7a7a"/></svg>'; return e;
 }
 function labelEl(t){ var e=document.createElement('div'); e.className='b3-lb'; e.textContent=t; return e; }
 function glide(id,m,lb,to){
  var a=m.getLngLat(); a=[a.lng,a.lat]; if(m.__g) cancelAnimationFrame(m.__g);
  var t0=performance.now(), dur=2800;
  (function step(t){ var k=Math.min(1,(t-t0)/dur), p=[a[0]+(to[0]-a[0])*k,a[1]+(to[1]-a[1])*k]; m.setLngLat(p); if(lb) lb.setLngLat(p); if(k<1) m.__g=requestAnimationFrame(step); else m.__g=0; })(t0);
 }
 function route(st){
  var mm=S.map; if(!mm) return;
  var coords=(st.route||[]).map(function(c){ return [c[1],c[0]]; });
  var data={type:'Feature',geometry:{type:'LineString',coordinates:coords}};
  try{
   if(mm.getSource('b3r')) mm.getSource('b3r').setData(data);
   else if(coords.length){
    mm.addSource('b3r',{type:'geojson',data:data});
    mm.addLayer({id:'b3r-g',type:'line',source:'b3r',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#f6c65b','line-width':14,'line-opacity':.22}});
    mm.addLayer({id:'b3r-l',type:'line',source:'b3r',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#f6c65b','line-width':5,'line-opacity':.96}});
   }
  }catch(e){ if(!S.rtWait){ S.rtWait=1; mm.once('idle',function(){ S.rtWait=0; if(S.map===mm&&S.last) route(S.last); }); } } /* b38.413: stile non pronto: riprova invece di perdere la linea */
 }

 function teardown(){
  try{ clearTimeout(S.ft); Object.keys(S.mk).forEach(function(k){ S.mk[k].remove(); S.lb[k].remove(); }); if(S.map) S.map.remove(); if(S.root&&S.root.parentNode) S.root.parentNode.removeChild(S.root); }catch(e){}
  S.map=null; S.root=null; S.mk={}; S.lb={}; S.shop=null; S.dest=null; S.free=false; S.hs=null;
 }
 function reopen(){
  var o=S.opts,last=S.last; if(!o) return;
  teardown(); S.loadDone=0;
  open(o).then(function(){ if(last) update(last); }).catch(function(e){ S.err=String(e&&e.message||e); });
 }
 function toFree(){ if(S.fb) return; S.fb=true; S.err='Mapbox non disponibile: uso la mappa gratuita'; reopen(); }
 function setProv(p){
  if(p==='mapbox'&&!tok()){ var v=''; try{ v=(prompt('Incolla il token pubblico Mapbox (inizia con pk.)','')||'').trim(); }catch(e){} if(!/^pk\./.test(v)) return; try{ localStorage.setItem('bp_mapbox_token',v); }catch(e){} try{ if(window.TemplateConfig&&TemplateConfig.set) TemplateConfig.set('maps.mapboxToken',v); }catch(e){} }
  try{ localStorage.setItem('bp_map_provider',p); }catch(e){} S.force=p; S.fb=false; reopen(); }
 function addSwitch(root,o){
  if(!o||!o.switcher) return;
  var b=document.createElement('button'); b.type='button'; b.className='b3-sw'; b.textContent=(S.prov==='mapbox'?'Mapbox':'Gratis')+' ⇄ '+(S.prov==='mapbox'?'Gratis':'Mapbox');
  b.onclick=function(e){ e.stopPropagation(); setProv(S.prov==='mapbox'?'free':'mapbox'); };
  root.appendChild(b);
 }
 function open(o){
  if(S.map) return Promise.resolve(true);
  S.opts=o; S.dark=o.dark!==false;
  if(!webgl()) return Promise.reject(new Error('WebGL non disponibile'));
  return loadCfg().then(function(){
   var want=S.force||pref(); S.prov=(tok()&&want!=='free'&&!S.fb)?'mapbox':'free';
   return loadLib().catch(function(e){ if(S.prov==='mapbox'){ S.fb=true; S.prov='free'; return loadLib(); } throw e; });
  }).then(function(){
   var host=o.host, root=document.createElement('div'); root.id='bp3d'; root.className='b3-root'; host.appendChild(root); S.root=root;
   var c=(o.center||(o.shop&&o.shop.ll)||[45.3004,9.4181]);
   var mb=S.prov==='mapbox';
   if(mb){ try{ mapboxgl.accessToken=tok(); }catch(e){} }
   if(mb){ try{ (window.bpMapBump||window.__bpMapBumpC||function(){})('load'); }catch(e){} }
   var mm=new (G()).Map({container:root,style:mb?(S.dark?MBS.dark:MBS.light):STYLE,center:[c[1],c[0]],zoom:17.6,pitch:52,bearing:0,maxPitch:75,attributionControl:{compact:true},pitchWithRotate:true});
   S.map=mm; if(!mb) paint(mm,S.dark);
   if(mb) mm.on('error',function(e){ var st=e&&e.error&&(e.error.status||e.error.statusCode); if(!S.fb&&(st===401||st===403||st===429)) toFree(); });
   if(mb) setTimeout(function(){ if(S.map===mm&&S.prov==='mapbox'&&!S.fb&&!mm.isStyleLoaded()&&!mm.loaded()) toFree(); },12000);
   addSwitch(root,o);
   S.cam=false; root.style.opacity='0'; root.style.transition='opacity .35s';
   var show=function(){ try{ root.style.opacity='1'; }catch(e){} }; mm.once('idle',function(){ if(S.cam) show(); }); setTimeout(show,4000);
   mm.on('dragstart',setFree);
   mm.on('error',function(e){ S.err=String(e&&e.error&&e.error.message||''); });
   if(o.shop&&o.shop.ll){
    var el=document.createElement('div'); el.className='b3-shop';
    el.innerHTML='<img src="'+esc(o.shop.img||'')+'" alt="" onerror="this.onerror=null;this.src=\''+esc(o.shop.fallback||'')+'\'"><b>'+esc(o.shop.name||'')+'</b>';
    S.shop=new (G()).Marker({element:el,anchor:'center'}).setLngLat([o.shop.ll[1],o.shop.ll[0]]).addTo(mm);
   }
   return true;
  });
 }
 function update(st){
  S.last=st; var mm=S.map; if(!mm||!G()) return;
  if(!S.cam&&st.drivers&&st.drivers[0]){ var d00=st.drivers[0]; try{ mm.jumpTo({center:[d00.ll[1],d00.ll[0]],zoom:17.6,pitch:52,bearing:0}); S.cam=true; if(mm.loaded()) mm.once('idle',function(){ try{ S.root.style.opacity='1'; }catch(e){} }); else mm.once('idle',function(){ try{ S.root.style.opacity='1'; }catch(e){} }); }catch(e){} }
  var seen={};
  (st.drivers||[]).forEach(function(d,i){
   seen[d.id]=1; var to=[d.ll[1],d.ll[0]], h=(d.heading==null||isNaN(d.heading))?null:Number(d.heading);
   var m=S.mk[d.id];
   if(!m){
    var lb=new (G()).Marker({element:labelEl(d.name),anchor:'bottom',offset:[0,-52]}).setLngLat(to).addTo(mm);
    m=new (G()).Marker({element:pinEl(),rotationAlignment:'map',pitchAlignment:'map'}).setLngLat(to).addTo(mm);
    S.mk[d.id]=m; S.lb[d.id]=lb;
   } else { S.lb[d.id].getElement().textContent=d.name; if(!d.live) glide(d.id,m,S.lb[d.id],to); }
   if(h!=null){ if(i===0){ var p=S.ang; while(h-p>180) h-=360; while(h-p<-180) h+=360; S.ang=h; } try{ m.setRotation(h); }catch(e){} }
  });
  Object.keys(S.mk).forEach(function(k){ if(!seen[k]){ S.mk[k].remove(); S.lb[k].remove(); delete S.mk[k]; delete S.lb[k]; } });
  if(st.dest&&S.dest){ try{ S.dest.setLngLat([st.dest[1],st.dest[0]]); }catch(e){} }
  if(st.dest&&!S.dest){ var he=document.createElement('div'); he.className='b3-home'; he.innerHTML='<b>🏠</b>'; S.dest=new (G()).Marker({element:he,anchor:'bottom'}).setLngLat([st.dest[1],st.dest[0]]).addTo(mm); }
  if(st.route) route(st);
  var d0=(st.drivers||[])[0];
  if(d0&&!S.free&&!d0.live&&S.map.loaded!==undefined) mm.easeTo({center:[d0.ll[1],d0.ll[0]],bearing:S.ang,duration:2800,easing:function(x){return x;},pitch:52,zoom:Math.max(mm.getZoom(),17.6)});
 }
 /* un fotogramma (60/s) con la posizione gia' interpolata: marker + camera si muovono insieme, senza easeTo che riparte a ogni dato */
 function frame(d){
  var mm=S.map, m=S.mk[d.id]; if(!mm||!m) return;
  var to=[d.ll[1],d.ll[0]]; m.setLngLat(to); if(S.lb[d.id]) S.lb[d.id].setLngLat(to);
  var h=(d.heading==null||isNaN(d.heading))?null:Number(d.heading);
  if(h!=null){ var p=S.hs==null?h:S.hs; while(h-p>180) h-=360; while(h-p<-180) h+=360; S.hs=p+(h-p)*0.06; S.ang=S.hs; try{ m.setRotation(S.hs); }catch(e){} }
  if(!S.cam){ try{ mm.jumpTo({center:to,zoom:17.6,pitch:52,bearing:S.ang||0}); S.cam=true; }catch(e){} }
  if(!S.free) mm.jumpTo({center:to,bearing:S.ang||0});
 }
 function close(){
  try{ clearTimeout(S.ft); Object.keys(S.mk).forEach(function(k){ S.mk[k].remove(); S.lb[k].remove(); }); if(S.map) S.map.remove(); if(S.root&&S.root.parentNode) S.root.parentNode.removeChild(S.root); }catch(e){}
  var cb=S.opts&&S.opts.onClose; S.map=null; S.root=null; S.mk={}; S.lb={}; S.shop=null; S.dest=null; S.free=false; if(cb) try{ cb(); }catch(e){}
 }
 var css=document.createElement('style');
 css.textContent='#bp3d.b3-root,.maplibregl-map.b3-root,.mapboxgl-map.b3-root{position:absolute!important;inset:0;width:100%;height:100%;z-index:1000;background:#0f131a;border-radius:inherit;overflow:hidden}'
  +'.b3-pin{width:56px;height:88px;position:relative;filter:drop-shadow(0 6px 8px #0009)}.b3-ring{transform-origin:28px 46px;animation:b3rg 2.2s ease-out infinite}@keyframes b3rg{0%{transform:scale(.5);opacity:.9}100%{transform:scale(1.25);opacity:0}}.b3-pin .lv-pin{position:relative;width:46px;height:46px}.b3-pin .lv-rot{position:absolute;inset:0;transform:none!important;transition:none!important}.b3-pin svg{overflow:visible;display:block}'
  +'.b3-lb{background:#fffdf7;color:#2a1b00;border:2px solid #f6c65b;border-radius:10px;padding:3px 10px;font:900 13px system-ui;white-space:nowrap;box-shadow:0 4px 12px #0008}'
  +'.b3-shop{position:relative;width:64px;height:64px}.b3-shop img{width:64px;height:64px;border-radius:50%;object-fit:cover;border:3px solid #fff;box-shadow:0 8px 20px #000c;background:#fff;display:block}.b3-shop b{position:absolute;left:50%;top:68px;transform:translateX(-50%);width:max-content;background:#fffdf7;color:#2a1b00;border:2px solid #f6c65b;border-radius:10px;padding:2px 9px;font:900 12px system-ui;box-shadow:0 3px 10px #0007}'
  +'.b3-home{width:38px;height:38px;border-radius:50% 50% 50% 4px;transform:rotate(-45deg);background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px #000a}.b3-home b{transform:rotate(45deg);font-size:18px}'
  +'.b3-root .maplibregl-canvas,.b3-root .mapboxgl-canvas{outline:none}.b3-sw{position:absolute;left:8px;bottom:26px;z-index:5;background:#000a;color:#fff;border:1px solid #fff5;border-radius:14px;padding:5px 10px;font:700 12px system-ui}.b3-root,.b3-root *{max-width:none}';
 document.head.appendChild(css);
 window.BPMap3D={open:open,update:update,frame:frame,close:close,recenter:recenter,theme:function(d){ S.dark=!!d; if(S.map){ if(S.prov==='mapbox'){ try{ S.map.setStyle(S.dark?MBS.dark:MBS.light); }catch(e){} } else paint(S.map,!!d); } },provider:setProv,providerName:function(){ return S.prov; },resize:function(){ try{ if(S.map) S.map.resize(); }catch(e){} },isOpen:function(){ return !!S.map; },err:function(){ return S.err||''; }};
})();
