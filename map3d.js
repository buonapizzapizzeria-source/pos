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
 function G(){ return S.prov==='google'?GL:S.prov==='mapbox'?window.mapboxgl:window.maplibregl; }
 function tok(){ var t=window.BP_MAPBOX_TOKEN||''; if(!t){ try{ t=(window.TemplateConfig&&TemplateConfig.get&&TemplateConfig.get('maps.mapboxToken',''))||''; }catch(e){} } if(!t){ try{ t=localStorage.getItem('bp_mapbox_token')||''; }catch(e){} } return /^pk\./.test(t)?t:''; }
 function pref(){ var p=''; try{ p=localStorage.getItem('bp_map_provider')||''; }catch(e){} if(!p) try{ if(TemplateConfig.get('maps.customerProvider','')==='google') p='google'; }catch(e){} return p; } /* b38.468: senza scelta su questo dispositivo vale quella del locale */
 function choose(){ var want=S.force||window.BP_MAP_FORCE||pref(); return (want==='google'&&gkey()&&!S.gBad)?'google':(tok()&&want!=='free'&&!S.fb)?'mapbox':'free'; }
 function loadScript(src){ return new Promise(function(res,rej){ var s=document.createElement('script'); s.src=src; s.onload=res; s.onerror=function(){ rej(new Error('load '+src)); }; document.head.appendChild(s); }); }
 function loadCss(h){ var l=document.createElement('link'); l.rel='stylesheet'; l.href=h; document.head.appendChild(l); }
 function seedTok(){ try{ var l=localStorage.getItem('bp_mapbox_token')||''; if(/^pk\./.test(l)&&window.TemplateConfig&&TemplateConfig.get&&TemplateConfig.set&&!TemplateConfig.get('maps.mapboxToken','')) TemplateConfig.set('maps.mapboxToken',l); }catch(e){} }
 function loadCfg(){ seedTok(); if(window.BP_MAPBOX_TOKEN!==undefined||S.cfgP) return S.cfgP||Promise.resolve(); S.cfgP=loadScript('config/maps.js').catch(function(){}); return S.cfgP; }
 function gkey(){ var k=window.BP_GMAPS_KEY||''; if(!k){ try{ k=(window.TemplateConfig&&TemplateConfig.get&&TemplateConfig.get('maps.googleMapsKey',''))||''; }catch(e){} } return /^AIza[\w-]{20,}$/.test(k)?k:''; }
 function loadLib(){
  if(S.prov==='google') return loadGoogle();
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
    if(/^b3r/.test(id)) return; /* b38.429: la linea del percorso resta gialla */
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
 /* b38.418: Google Maps (2D, nord in alto) con la stessa piccola interfaccia di Mapbox/MapLibre usata qui sopra */
 var GDARK=[{elementType:'geometry',stylers:[{color:'#171c26'}]},{elementType:'labels.text.fill',stylers:[{color:'#f6f1e4'}]},{elementType:'labels.text.stroke',stylers:[{color:'#0d1118'}]},{featureType:'water',elementType:'geometry',stylers:[{color:'#0b2c44'}]},{featureType:'poi',elementType:'labels',stylers:[{visibility:'off'}]},{featureType:'poi.park',elementType:'geometry',stylers:[{color:'#14261b'}]},{featureType:'road',elementType:'geometry',stylers:[{color:'#505872'}]},{featureType:'road.arterial',elementType:'geometry',stylers:[{color:'#8a7a55'}]},{featureType:'road.highway',elementType:'geometry',stylers:[{color:'#b58a33'}]}];
 function loadGoogle(){
  if(window.google&&google.maps&&google.maps.Map) return Promise.resolve();
  if(S.gP) return S.gP;
  S.gP=new Promise(function(res,rej){
   var t=setTimeout(function(){ S.gP=null; rej(new Error('Google Maps non risponde')); },12000);
   window.__bpGm=function(){ clearTimeout(t); res(); };
   window.gm_authFailure=function(){ S.gBad=true; if(S.prov==='google'&&S.map){ S.err='Google Maps: chiave non valida o limite raggiunto'; reopen(); } };
   loadScript('https://maps.googleapis.com/maps/api/js?key='+encodeURIComponent(gkey())+'&v=weekly&language=it&region=IT&loading=async&callback=__bpGm').catch(function(e){ clearTimeout(t); S.gP=null; rej(e); });
  });
  return S.gP;
 }
 function ll(c){ return {lat:Number(c[1]),lng:Number(c[0])}; }
 function GMap(o){
  var box=document.createElement('div'); box.style.cssText='position:absolute;inset:0'; o.container.appendChild(box);
  this.box=box; this.host=o.container; this.src={}; this.ready=false;
  this.g=new google.maps.Map(box,{center:ll(o.center),zoom:17,disableDefaultUI:true,clickableIcons:false,keyboardShortcuts:false,gestureHandling:'greedy',isFractionalZoomEnabled:true,renderingType:(google.maps.RenderingType||{}).VECTOR||'VECTOR',colorScheme:S.dark?'DARK':'LIGHT',tilt:40,heading:0});
  var me=this; google.maps.event.addListenerOnce(this.g,'idle',function(){ me.ready=true; if(!me.vec()&&S.dark) me.g.setOptions({styles:GDARK}); });
 }
 GMap.prototype={
  on:function(n,f){ if(n==='dragstart') this.g.addListener('dragstart',f); },
  once:function(n,f){ if(n==='idle'||n==='load') google.maps.event.addListenerOnce(this.g,'idle',f); },
  vec:function(){ try{ return this.g.getRenderingType()==='VECTOR'; }catch(e){ return false; } }, /* false = il telefono non regge il vettoriale: resta nord in alto */
  loaded:function(){ return this.ready; }, isStyleLoaded:function(){ return this.ready; },
  getZoom:function(){ return this.g.getZoom(); },
  jumpTo:function(o){ if(this.vec()){ var c={tilt:40,heading:((o.bearing||0)%360+360)%360}; if(o.center) c.center=ll(o.center); if(o.zoom) c.zoom=o.zoom; this.g.moveCamera(c); return; } if(o.center) this.g.setCenter(ll(o.center)); if(o.zoom&&Math.abs(o.zoom-this.g.getZoom())>.1) this.g.setZoom(o.zoom); },
  easeTo:function(o){ if(this.vec()) return this.jumpTo(o); if(o.center) this.g.panTo(ll(o.center)); if(o.zoom&&Math.abs(o.zoom-this.g.getZoom())>.1) this.g.setZoom(o.zoom); },
  setDark:function(d){ if(this.vec()){ if(S.opts) S.opts.dark=d; reopen(); return; } this.g.setOptions({styles:d?GDARK:null}); },
  resize:function(){},
  getSource:function(id){ return this.src[id]; },
  addSource:function(id,s){
   var g=this.g, path=function(d){ return (d.geometry.coordinates||[]).map(ll); };
   var a=new google.maps.Polyline({map:g,path:path(s.data),strokeColor:'#f6c65b',strokeOpacity:.25,strokeWeight:14,clickable:false});
   var b=new google.maps.Polyline({map:g,path:path(s.data),strokeColor:S.dark?'#f6c65b':'#d98a0b',strokeOpacity:.96,strokeWeight:5,clickable:false});
   this.src[id]={setData:function(d){ a.setPath(path(d)); b.setPath(path(d)); },off:function(){ a.setMap(null); b.setMap(null); }};
   /* termini Google (SEE): il percorso non e' di Google, va detto chi lo fornisce */
   var n=document.createElement('div'); n.className='b3-by'; n.textContent='Routing provided by OSRM · © OpenStreetMap'; this.host.appendChild(n);
  },
  addLayer:function(){},
  remove:function(){ Object.keys(this.src).forEach(function(k){ this.src[k].off(); },this); if(this.box.parentNode) this.box.parentNode.removeChild(this.box); }
 };
 /* b38.523: il segno si sposta con transform su un livello suo (niente ricalcolo della pagina a ogni fotogramma) e solo se cambia davvero */
 function GMarker(o){ this.el=o.element; this.anchor=o.anchor||'center'; this.off=o.offset||[0,0]; this.p={lat:0,lng:0}; this.ov=null; }
 GMarker.prototype={
  setLngLat:function(c){ this.p=ll(c); if(this.ov&&!S.batch) this.ov.draw(); return this; },
  flush:function(){ if(this.ov) this.ov.draw(); },
  getLngLat:function(){ return this.p; },
  getElement:function(){ return this.el; },
  setRotation:function(d){ this.rot=d; this.turn(); return this; },
  turn:function(){ if(this.rot==null) return; var h=0; try{ h=(this.m&&this.m.vec()&&this.m.g.getHeading())||0; }catch(e){} var a=Math.round((this.rot-h)*10)/10; if(a===this._a) return; this._a=a; this.el.style.transform='rotate('+a+'deg)'; },
  addTo:function(m){
   this.m=m; var me=this, ov=new google.maps.OverlayView(), w=document.createElement('div'); w.style.cssText='position:absolute;left:0;top:0;will-change:transform;contain:layout style'; w.appendChild(this.el); var W='';
   ov.onAdd=function(){ ov.getPanes().overlayMouseTarget.appendChild(w); };
   ov.draw=function(){ me.turn(); var pr=ov.getProjection(); if(!pr) return; var q=pr.fromLatLngToDivPixel(new google.maps.LatLng(me.p.lat,me.p.lng)); if(!q) return;
    var t='translate3d('+(q.x+me.off[0]).toFixed(1)+'px,'+(q.y+me.off[1]).toFixed(1)+'px,0) translate(-50%,'+(me.anchor==='bottom'?'-100%':'-50%')+')'; if(t!==W){ W=t; w.style.transform=t; } };
   ov.onRemove=function(){ if(w.parentNode) w.parentNode.removeChild(w); };
   ov.setMap(m.g); this.ov=ov; return this;
  },
  remove:function(){ if(this.ov) this.ov.setMap(null); this.ov=null; }
 };
 var GL={Map:GMap,Marker:GMarker};
 /* b38.419: segue sempre con lo zoom scelto; mentre hai le dita sulla mappa non si muove, poi torna da sola dopo 1,5 s */
 function hold(){ S.free=true; clearTimeout(S.ft); }
 function release(){ clearTimeout(S.ft); S.ft=setTimeout(recenter,1500); }
 function setFree(){ hold(); if(!S.touch) release(); }
 function touches(root){
  var on=function(e){ S.touch=e.touches.length; hold(); }, off=function(e){ S.touch=e.touches.length; if(!S.touch) release(); };
  root.addEventListener('touchstart',on,{passive:true,capture:true}); root.addEventListener('touchend',off,{passive:true,capture:true}); root.addEventListener('touchcancel',off,{passive:true,capture:true});
  root.addEventListener('wheel',setFree,{passive:true,capture:true});
 }
 /* b38.429: bussola: la mappa gira con la marcia (il fattorino sta piu' in basso, si vede la strada davanti) oppure nord fisso */
 function north(){ try{ return localStorage.getItem('bp_map_north')==='1'; }catch(e){ return false; } }
 function canRot(){ return !!S.map&&(S.prov!=='google'||S.map.vec()); }
 function brg(){ return north()||!canRot()?0:(S.ang||0); }
 function camC(at){
  if(north()||!canRot()||!S.root) return at;
  var z=S.map.getZoom()||17, k=Math.PI/180, m=S.root.clientHeight*.17*(S.prov==='google'?156543:78271.5)*Math.cos(at[1]*k)/Math.pow(2,z), b=brg()*k;
  return [at[0]+Math.sin(b)*m/(111320*Math.cos(at[1]*k)), at[1]+Math.cos(b)*m/111320];
 }
 function compass(root){
  var b=document.createElement('button'); b.type='button'; b.className='b3-cp'; b.innerHTML='<svg viewBox="0 0 24 24" width="28" height="28"><path d="M12 2l4 10H8z" fill="#e5483a"/><path d="M12 22l4-10H8z" fill="#c9ced8"/></svg>'; S.cp=b;
  b.onclick=function(e){ e.stopPropagation(); try{ localStorage.setItem('bp_map_north',north()?'0':'1'); }catch(x){} cpPaint(); recenter(); };
  root.appendChild(b); cpPaint();
 }
 function cpPaint(){
  var b=S.cp; if(!b) return; var on=canRot(), n=north(); if(b.hidden===on) b.hidden=!on;
  if(b.__n!==n){ b.__n=n; b.classList.toggle('fix',n); b.setAttribute('aria-label',n?'Nord in alto: tocca per far girare la mappa':'La mappa gira: tocca per bloccarla'); }
  var a=Math.round(-brg()); if(b.__a!==a){ b.__a=a; b.firstChild.style.transform='rotate('+a+'deg)'; }
 }
 function recenter(){
  clearTimeout(S.ft); S.free=false; if(!S.map||!S.at) return;
  S.map.easeTo({center:camC(S.at),pitch:52,bearing:brg(),duration:600});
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
  }catch(e){  if(!S.rtWait){ S.rtWait=1; mm.once('idle',function(){ S.rtWait=0; if(S.map===mm&&S.last) route(S.last); }); } } /* b38.413: stile non pronto: riprova invece di perdere la linea */
 }

 function teardown(){
  try{ clearTimeout(S.ft); Object.keys(S.mk).forEach(function(k){ S.mk[k].remove(); S.lb[k].remove(); }); if(S.map) S.map.remove(); if(S.root&&S.root.parentNode) S.root.parentNode.removeChild(S.root); }catch(e){}
  S.map=null; S.root=null; S.mk={}; S.lb={}; S.shop=null; S.dest=null; S.free=false; S.hs=null; S.at=null; S.touch=0;
 }
 function reopen(){
  var o=S.opts,last=S.last; if(!o) return;
  teardown(); S.loadDone=0;
  open(o).then(function(){ if(last) update(last); }).catch(function(e){ S.err=String(e&&e.message||e); });
 }
 function toFree(){ if(S.fb) return; S.fb=true; S.err='Mapbox non disponibile: uso la mappa gratuita'; reopen(); }
 function setProv(p){
  if(p==='mapbox'&&!tok()){ var v=''; try{ v=(prompt('Incolla il token pubblico Mapbox (inizia con pk.)','')||'').trim(); }catch(e){} if(!/^pk\./.test(v)) return; try{ localStorage.setItem('bp_mapbox_token',v); }catch(e){} try{ if(window.TemplateConfig&&TemplateConfig.set) TemplateConfig.set('maps.mapboxToken',v); }catch(e){} }
  if(p==='google'&&!gkey()){ var k=''; try{ k=(prompt('Incolla la chiave Google Maps (inizia con AIza)','')||'').trim(); }catch(e){} if(!/^AIza[\w-]{20,}$/.test(k)) return; try{ if(window.TemplateConfig&&TemplateConfig.set) TemplateConfig.set('maps.googleMapsKey',k); }catch(e){} }
  try{ localStorage.setItem('bp_map_provider',p); }catch(e){} S.force=p; S.fb=false; S.gBad=false; reopen(); }
 var NM={free:'Gratis',mapbox:'Mapbox',google:'Google'}, NX={free:'mapbox',mapbox:'google',google:'free'};
 function addSwitch(root,o){
  if(!o||!o.switcher) return;
  var b=document.createElement('button'); b.type='button'; b.className='b3-sw'; b.textContent=NM[S.prov]+' → '+NM[NX[S.prov]];
  b.onclick=function(e){ e.stopPropagation(); setProv(NX[S.prov]); };
  root.appendChild(b);
 }
 function open(o){
  if(S.map) return Promise.resolve(true);
  S.opts=o; S.dark=o.dark!==false;
  if(!webgl()) return Promise.reject(new Error('WebGL non disponibile'));
  return loadCfg().then(function(){
   S.prov=choose();
   return loadLib().catch(function(e){ if(S.prov==='google'){ S.gBad=true; S.prov=(tok()&&!S.fb)?'mapbox':'free'; return loadLib(); } if(S.prov==='mapbox'){ S.fb=true; S.prov='free'; return loadLib(); } throw e; });
  }).then(function(){
   var host=o.host, root=document.createElement('div'); root.id='bp3d'; root.className='b3-root'; host.appendChild(root); S.root=root;
   var c=(o.center||(o.shop&&o.shop.ll)||[45.3004,9.4181]);
   var mb=S.prov==='mapbox';
   if(mb){ try{ mapboxgl.accessToken=tok(); }catch(e){} }
   if(mb){ try{ (window.bpMapBump||window.__bpMapBumpC||function(){})('load'); }catch(e){} }
   var mm=new (G()).Map({container:root,style:mb?(S.dark?MBS.dark:MBS.light):STYLE,center:[c[1],c[0]],zoom:17.6,pitch:52,bearing:0,maxPitch:75,attributionControl:{compact:true},pitchWithRotate:true});
   S.map=mm; if(S.prov==='free') paint(mm,S.dark);
   if(mb) mm.on('error',function(e){ var st=e&&e.error&&(e.error.status||e.error.statusCode); if(!S.fb&&(st===401||st===403||st===429)) toFree(); });
   if(mb) setTimeout(function(){ if(S.map===mm&&S.prov==='mapbox'&&!S.fb&&!mm.isStyleLoaded()&&!mm.loaded()) toFree(); },12000);
   addSwitch(root,o); compass(root);
   S.cam=false; root.style.opacity='0'; root.style.transition='opacity .35s';
   var show=function(){ try{ root.style.opacity='1'; }catch(e){} if(o.onShow){ var f=o.onShow; o.onShow=null; try{ f(); }catch(e){} } }; mm.once('idle',function(){ if(S.cam) show(); }); setTimeout(show,4000);
   mm.on('dragstart',setFree); touches(root); S.touch=0;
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
   } else { var le=S.lb[d.id].getElement(); if(le.textContent!==d.name) le.textContent=d.name; if(!d.live) glide(d.id,m,S.lb[d.id],to); }
   if(h!=null){ if(i===0){ var p=S.ang; while(h-p>180) h-=360; while(h-p<-180) h+=360; S.ang=h; } try{ m.setRotation(h); }catch(e){} }
  });
  Object.keys(S.mk).forEach(function(k){ if(!seen[k]){ S.mk[k].remove(); S.lb[k].remove(); delete S.mk[k]; delete S.lb[k]; } });
  if(st.dest&&S.dest){ try{ S.dest.setLngLat([st.dest[1],st.dest[0]]); }catch(e){} }
  if(st.dest&&!S.dest){ var he=document.createElement('div'); he.className='b3-home'; he.innerHTML='<b>🏠</b>'; S.dest=new (G()).Marker({element:he,anchor:'bottom'}).setLngLat([st.dest[1],st.dest[0]]).addTo(mm); }
  if(st.route) route(st);
  var d0=(st.drivers||[])[0];
  if(d0&&(!d0.live||!S.at)) S.at=[d0.ll[1],d0.ll[0]];
  if(d0&&!S.free&&!d0.live&&S.map.loaded!==undefined) mm.easeTo({center:[d0.ll[1],d0.ll[0]],bearing:brg(),duration:2800,easing:function(x){return x;},pitch:52,zoom:Math.max(mm.getZoom(),17.6)});
 }
 /* un fotogramma (60/s) con la posizione gia' interpolata: marker + camera si muovono insieme, senza easeTo che riparte a ogni dato */
 function frame(d){
  var mm=S.map, m=S.mk[d.id]; if(!mm||!m) return;
  /* b38.523: prima la camera, poi il segno, nello stesso fotogramma: il motorino non trema piu' rispetto alla strada */
  var to=[d.ll[1],d.ll[0]], gg=S.prov==='google'; S.at=to; if(gg) S.batch=1; m.setLngLat(to); if(S.lb[d.id]) S.lb[d.id].setLngLat(to);
  var h=(d.heading==null||isNaN(d.heading))?null:Number(d.heading);
  if(h!=null){
   /* b38.460: molla smorzata nel tempo (non per fotogramma): la rotazione parte e si ferma dolcemente, uguale a 60 e 120 Hz */
   var now=performance.now(), dt=Math.min(.05,Math.max(.001,(now-(S.ht||now-16))/1000)); S.ht=now; if(S.hs==null){ S.hs=h; S.hw=0; }
   while(h-S.hs>180) h-=360; while(h-S.hs<-180) h+=360; var W=4.6; var ac=(h-S.hs)*W*W-2*W*(S.hw||0); S.hw=(S.hw||0)+Math.max(-320,Math.min(320,ac))*dt; S.hw=Math.max(-150,Math.min(150,S.hw)); S.hs+=S.hw*dt; S.ang=S.hs; try{ m.setRotation(S.hs); }catch(e){}
  }
  if(!S.cam){ try{ mm.jumpTo({center:to,zoom:17.6,pitch:52,bearing:brg()}); S.cam=true; }catch(e){} }
  if(!S.free){ var cc=camC(to), bb=brg(), z0=S.c0; if(!z0||S.cm!==mm||Math.abs(z0[0]-cc[0])+Math.abs(z0[1]-cc[1])>2e-8||Math.abs(z0[2]-bb)>.02||z0[3]!==mm.getZoom()){ S.c0=[cc[0],cc[1],bb,mm.getZoom()]; S.cm=mm; mm.jumpTo({center:cc,bearing:bb}); } } else S.c0=null; /* fermo = la mappa non si ridisegna */
  if(gg){ S.batch=0; m.flush(); if(S.lb[d.id]) S.lb[d.id].flush(); }
  cpPaint();
 }
 function close(){
  try{ clearTimeout(S.ft); Object.keys(S.mk).forEach(function(k){ S.mk[k].remove(); S.lb[k].remove(); }); if(S.map) S.map.remove(); if(S.root&&S.root.parentNode) S.root.parentNode.removeChild(S.root); }catch(e){}
  var cb=S.opts&&S.opts.onClose; S.map=null; S.root=null; S.mk={}; S.lb={}; S.shop=null; S.dest=null; S.free=false; S.at=null; S.touch=0; if(cb) try{ cb(); }catch(e){}
 }
 var css=document.createElement('style');
 css.textContent='#bp3d.b3-root,.maplibregl-map.b3-root,.mapboxgl-map.b3-root{position:absolute!important;inset:0;width:100%;height:100%;z-index:1000;background:#0f131a;border-radius:inherit;overflow:hidden}'
  +'.b3-pin{width:56px;height:88px;position:relative;filter:drop-shadow(0 6px 8px #0009)}.b3-ring{transform-origin:28px 46px;animation:b3rg 2.2s steps(16) infinite}@keyframes b3rg{0%{transform:scale(.5);opacity:.9}100%{transform:scale(1.25);opacity:0}}.b3-pin .lv-pin{position:relative;width:46px;height:46px}.b3-pin .lv-rot{position:absolute;inset:0;transform:none!important;transition:none!important}.b3-pin svg{overflow:visible;display:block}'
  +'.b3-lb{background:#fffdf7;color:#2a1b00;border:2px solid #f6c65b;border-radius:10px;padding:3px 10px;font:900 13px system-ui;white-space:nowrap;box-shadow:0 4px 12px #0008}'
  +'.b3-shop{position:relative;width:64px;height:64px}.b3-shop img{width:64px;height:64px;border-radius:50%;object-fit:cover;border:3px solid #fff;box-shadow:0 8px 20px #000c;background:#fff;display:block}.b3-shop b{position:absolute;left:50%;top:68px;transform:translateX(-50%);width:max-content;background:#fffdf7;color:#2a1b00;border:2px solid #f6c65b;border-radius:10px;padding:2px 9px;font:900 12px system-ui;box-shadow:0 3px 10px #0007}'
  +'.b3-home{width:38px;height:38px;border-radius:50% 50% 50% 4px;transform:rotate(-45deg);background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px #000a}.b3-home b{transform:rotate(45deg);font-size:18px}'
  +'button.b3-cp{position:absolute!important;right:8px;top:34px;z-index:6;width:46px!important;height:46px!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;background:#fffdf7!important;box-shadow:0 3px 10px #0008;display:flex;align-items:center;justify-content:center;cursor:pointer}button.b3-cp[hidden]{display:none!important}button.b3-cp.fix{background:#f6c65b!important}'
  +'.b3-by{position:absolute;right:6px;top:6px;z-index:5;background:#000a;color:#fff;border-radius:8px;padding:2px 7px;font:600 10px system-ui}'
  +'.b3-root .maplibregl-canvas,.b3-root .mapboxgl-canvas{outline:none}.b3-sw{position:absolute;left:8px;bottom:26px;z-index:5;background:#000a;color:#fff;border:1px solid #fff5;border-radius:14px;padding:5px 10px;font:700 12px system-ui}.b3-root,.b3-root *{max-width:none}';
 document.head.appendChild(css);
 window.BPMap3D={open:open,update:update,frame:frame,close:close,recenter:recenter,warm:function(){ if(S.map) return; loadCfg().then(function(){ if(S.map) return; S.prov=choose(); return loadLib(); }).catch(function(){}); },theme:function(d){ if(S.map&&S.dark===!!d) return; S.dark=!!d; if(S.map){ if(S.prov==='google') S.map.setDark(S.dark); else if(S.prov==='mapbox'){ try{ S.map.setStyle(S.dark?MBS.dark:MBS.light); }catch(e){} } else paint(S.map,!!d); } },provider:setProv,providerName:function(){ return S.prov; },resize:function(){ try{ if(S.map) S.map.resize(); }catch(e){} },isOpen:function(){ return !!S.map; },err:function(){ return S.err||''; }};
})();
