/* ===== b38.389: coordinate ESATTE della destinazione (orders.dest_lat/dest_lng) =====
   - 📌 sulla scheda: incolla le coordinate (o il link lungo) di Google Maps -> il cliente vede la STESSA posizione
   - in automatico, quando l'ordine passa «In consegna» e non c'e' ancora una posizione: geocoding Mapbox (token locale del dispositivo)
   - track.html usa dest_ll (RPC get_order_tracking) al posto del geocoding generico */
(function(){
 function parseLL(t){
  t=String(t||'').trim(); var m;
  if((m=t.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/))) return [+m[1],+m[2]];
  if((m=t.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/))) return [+m[1],+m[2]];
  if((m=t.match(/[?&](?:q|query|ll|destination|center)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i))) return [+m[1],+m[2]];
  if((m=t.match(/^\s*(-?\d{1,2}\.\d+)\s*[,; ]\s*(-?\d{1,3}\.\d+)\s*$/))) return [+m[1],+m[2]];
  return null;
 }
 function valid(ll){ return ll && isFinite(ll[0]) && isFinite(ll[1]) && Math.abs(ll[0])<=90 && Math.abs(ll[1])<=180 && (ll[0]||ll[1]); }
 function findOrder(id){ try{ return (orders||[]).find(function(x){ return String(x.id)===String(id); }); }catch(e){ return null; } }
 async function save(id,ll){
  var o=findOrder(id);
  var r=await sb.from('orders').update({dest_lat:ll?ll[0]:null,dest_lng:ll?ll[1]:null}).eq('id',id).select('id');
  if(r&&r.error) throw r.error;
  if(o){ o.dest_lat=ll?ll[0]:null; o.dest_lng=ll?ll[1]:null; }
  try{ window.__bpDestSeen=window.__bpDestSeen||{}; window.__bpDestSeen[String(id)]=(ll?ll[0]:null)+','+(ll?ll[1]:null); }catch(e){}
  try{ if(typeof renderOrders==='function') renderOrders(); }catch(e){}
 }
 window.bpPinDest=async function(id){
  var o=findOrder(id), cur=(o&&o.dest_lat!=null)?(o.dest_lat+', '+o.dest_lng):'';
  var v=prompt('📌 Posizione esatta della consegna\n\nIncolla le coordinate da Google Maps (es. 45.30123, 9.41456)\no il link LUNGO della posizione.\nVuoto = cancella e torna alla ricerca automatica.\n\nمثال: 45.30123, 9.41456 (اضغط مطوّلاً على النقطة في جوجل وانسخ الأرقام)',cur);
  if(v===null) return;
  if(!String(v).trim()){ try{ await save(id,null); alert('Posizione esatta rimossa.'); }catch(e){ alert('Errore: '+(e.message||e)); } return; }
  var ll=parseLL(v);
  if(!valid(ll)){ alert('Non riesco a leggere le coordinate.\nUsa «45.30123, 9.41456» oppure il link lungo (non quello corto maps.app.goo.gl: aprilo e copia l\'indirizzo completo).'); return; }
  try{ await save(id,ll); alert('✅ Posizione salvata: '+ll[0].toFixed(5)+', '+ll[1].toFixed(5)+'\nIl cliente vedra\' questa destinazione.'); }catch(e){ alert('Errore salvataggio: '+(e.message||e)); }
 };
 /* b38.414: il punto trovato in automatico vale solo se il CAP coincide e non e' lontano dal locale (maps.maxKm, default 15) */
 function shopLL(){
  try{ var la=Number(TemplateConfig.get('restaurant.shopLat',0)||0), ln=Number(TemplateConfig.get('restaurant.shopLng',0)||0);
   if(la&&ln) return [la,ln];
   var c=JSON.parse(localStorage.getItem('bp_shop_ll')||'null'); if(c&&c.ll) return c.ll; }catch(e){}
  return null;
 }
 function kmFromShop(lat,lng){ var s=shopLL(); if(!s) return null; var k=Math.PI/180, dx=(lng-s[1])*k*Math.cos(s[0]*k), dy=(lat-s[0])*k; return 6371*Math.sqrt(dx*dx+dy*dy); }
 function plausible(f,a){
  var cap=(String(a).match(/\b\d{5}\b/)||[])[0], fc='';
  (f.context||[]).forEach(function(c){ if(/^postcode/.test(c.id||'')) fc=c.text; });
  if(cap&&fc&&cap!==fc) return false;
  var km=kmFromShop(f.center[1],f.center[0]);
  if(km===null) return true;
  return km<=bpPinMaxKm(a); /* b38.424: non piu' 15 km per tutti */
 }
 /* b38.416: prima Google (funzione «geocode», chiave sul server); se non c'e' o non trova, resta Mapbox */
 var gCache={};
 async function gGeo(q){
  if(q in gCache) return gCache[q];
  try{ var r=await sb.functions.invoke('geocode',{body:{q:q}}); if(r.error||!r.data) return null;
   var d=r.data, ll=(d.lat!=null&&d.lng!=null)?[Number(d.lat),Number(d.lng)]:null; gCache[q]=ll; return ll; }catch(e){ return null; }
 }
 async function autoGeo(id){
  var o=findOrder(id); if(!o||!o.address||o.dest_lat!=null) return;
  var t=''; try{ t=(window.TemplateConfig&&TemplateConfig.get('maps.mapboxToken',''))||localStorage.getItem('bp_mapbox_token')||''; }catch(e){}
  try{
   var a=''; try{ var raw=String(o.address); if(window.__bpGeoTest) raw=window.__bpGeoTest.canon(raw); a=normalizeDeliveryAddress(raw); }catch(e){ a=String(o.address); }
   var city=''; try{ city=(window.TemplateConfig&&TemplateConfig.get&&TemplateConfig.get('restaurant.city',''))||''; }catch(e){}
   var q=a+(/\d{5}|italia|italy/i.test(a)||!city?'':', '+city);
   var g=await gGeo(q);
   if(g&&valid(g)&&plausible({center:[g[1],g[0]]},a)){ await save(id,g); return; }
   var near=await osmNear(q,a); if(near){ await save(id,near); return; }
   if(!/^pk\./.test(t)) return;
   var px=''; var sl=shopLL(); if(sl) px='&proximity='+sl[1]+','+sl[0];
   var r=await fetch('https://api.mapbox.com/geocoding/v5/mapbox.places/'+encodeURIComponent(q)+'.json?access_token='+t+'&limit=5&country=it&language=it&types=address,poi'+px);
   var j=await r.json(), f=((j&&j.features)||[]).filter(function(x){ return x.center&&x.relevance>=0.7&&plausible(x,a); })[0];
   if(f&&valid([f.center[1],f.center[0]])) await save(id,[f.center[1],f.center[0]]);
  }catch(e){}
 }
 if(typeof bpAddStatusLayer==='function') bpAddStatusLayer(40,async function(id,st,next){ await next(); if(st==='In consegna') autoGeo(id); });
 /* b38.414: se si modifica l'indirizzo di un ordine, il vecchio punto sulla mappa non vale piu' */
 if(typeof bpAddSaveLayer==='function') bpAddSaveLayer(45,async function(next){
  var id=null, before=null; try{ id=editingOrderId; var o=id&&findOrder(id); if(o) before=String(o.address||'').trim(); }catch(e){}
  var res=await next();
  if(id&&before!==null){ try{
    var r=await sb.from('orders').select('address,status,dest_lat').eq('id',id).single(), d=r&&r.data;
    if(d&&String(d.address||'').trim()!==before&&d.dest_lat!=null){
     await save(id,null); var x=findOrder(id); if(x) x.address=d.address;
     if(d.status==='In consegna') autoGeo(id);
    } else if(d&&String(d.address||'').trim()!==before&&d.status==='In consegna'){ var y=findOrder(id); if(y) y.address=d.address; autoGeo(id); }
  }catch(e){} }
  return res;
 });
 /* b38.415: avviso mentre si scrive l'indirizzo se e' oltre maps.warnKm (default 4 km in linea d'aria dal locale) */
 var wLast='', wT=0, wCache={};
 /* b38.426: se il punto trovato e' troppo lontano (es. «f. Alchieri» finito a Lodi), si ricontrolla su OpenStreetMap */
 var oCache={};
 async function osmNear(q,a){
  if(q in oCache) return oCache[q];
  try{ var n=await (await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=it&q='+encodeURIComponent(q))).json();
   var h=(n||[]).map(function(x){ return [Number(x.lat),Number(x.lon)]; }).filter(function(ll){ var k=valid(ll)?kmFromShop(ll[0],ll[1]):null; return k!==null&&k<=bpPinMaxKm(a); })[0];
   return (oCache[q]=h||null); }catch(e){ return null; }
 }
 async function findKm(txt){
  if(txt in wCache) return wCache[txt];
  var a=txt; try{ a=normalizeDeliveryAddress(window.__bpGeoTest?window.__bpGeoTest.canon(txt):txt); }catch(e){}
  var city=''; try{ city=TemplateConfig.get('restaurant.city','')||''; }catch(e){}
  var q=a+(/\d{5}|italia|italy|,/i.test(a)||!city?'':', '+city), cap=(q.match(/\b\d{5}\b/)||[])[0], sl=shopLL(), km=null;
  var t=''; try{ t=TemplateConfig.get('maps.mapboxToken','')||localStorage.getItem('bp_mapbox_token')||''; }catch(e){}
  try{
   var gg=await gGeo(q);
   if(gg){ km=kmFromShop(gg[0],gg[1]); }
   else if(/^pk\./.test(t)){
    var j=await (await fetch('https://api.mapbox.com/geocoding/v5/mapbox.places/'+encodeURIComponent(q)+'.json?access_token='+t+'&limit=5&country=it&language=it&types=address,poi'+(sl?'&proximity='+sl[1]+','+sl[0]:''))).json();
    var f=((j&&j.features)||[]).filter(function(x){ var pc=''; (x.context||[]).forEach(function(c){ if(/^postcode/.test(c.id||'')) pc=c.text; }); return x.center&&x.relevance>=0.7&&!(cap&&pc&&cap!==pc); })[0];
    if(f) km=kmFromShop(f.center[1],f.center[0]);
   } else {
    var n=await (await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&addressdetails=1&countrycodes=it&q='+encodeURIComponent(q))).json();
    var g=(n||[]).filter(function(x){ var pc=x.address&&x.address.postcode; return !(cap&&pc&&cap!==pc); })[0];
    if(g) km=kmFromShop(Number(g.lat),Number(g.lon));
   }
   if(km!==null&&km>bpPinMaxKm(a)){ var near=await osmNear(q,a); if(near) km=kmFromShop(near[0],near[1]); }
   wCache[txt]=km;
  }catch(e){}
  return km;
 }
 function wShow(msg){
  var box=document.getElementById('addressField'); if(!box) return;
  var el=document.getElementById('bpFarWarn');
  if(!msg){ if(el) el.remove(); return; }
  if(!el){ el=document.createElement('div'); el.id='bpFarWarn'; el.setAttribute('role','alert'); el.style.cssText='margin-top:6px;padding:10px 12px;border-radius:10px;background:#fde2e1;border:2px solid #c62828;color:#8e0000;font-weight:900;font-size:15px'; box.appendChild(el); }
  el.textContent=msg;
 }
 /* si controlla il valore (non l'evento): vale anche per voce, suggerimenti e cliente scelto */
 /* b38.417: un solo avviso: se il controllo Google (115-bpgeo) mostra gia' la distanza, il nostro sparisce */
 function oldShows(){ var s=document.getElementById('bpGeoStatus'); return !!(s&&s.style.display!=='none'&&/km dalla pizzeria/.test(s.textContent||'')); }
 setInterval(function(){
  var i=document.getElementById('address'); if(!i||document.hidden) return;
  if(oldShows()) wShow('');
  var v=String(i.value||'').trim();
  if(v!==wLast){ wLast=v; wT=Date.now(); wShow(''); return; }
  if(!wT||Date.now()-wT<1200) return;
  wT=0; if(v.length<8||!i.offsetParent||!shopLL()) return;
  findKm(v).then(function(km){
   if(String(i.value||'').trim()!==v||km===null||oldShows()) return;
   var max=4; try{ max=Number(TemplateConfig.get('maps.warnKm',4))||4; }catch(e){}
   if(km>max){ wShow('⚠️ Indirizzo lontano: '+km.toFixed(1).replace('.',',')+' km dal locale (oltre '+max+' km)'); try{ if(navigator.vibrate) navigator.vibrate([250,120,250]); }catch(e){} }
  });
 },600);
 /* b38.428: «Intendevi…?»: il nome della via come lo conosce Google; un tocco e si corregge */
 var sLast='', sT=0;
 function key(t){ return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim(); }
 function sHide(){ var e=document.getElementById('bpDidYouMean'); if(e) e.remove(); }
 /* b38.434: una sola domanda a Google per indirizzo, condivisa tra «Intendevi» e il pannello Cliente. null = nessuna risposta */
 var iC={};
 function sameSt(v,r){ var k=' '+key(v)+' '; return k.indexOf(' '+key(r)+' ')>=0||key(r).split(' ').filter(function(w){ return w.length>1; }).every(function(w){ return k.indexOf(' '+w+' ')>=0; }); } /* «Felice Alchieri» = «Alchieri Felice» */
 window.bpAddrInfo=async function(v){
  v=String(v||'').trim(); if(v in iC) return iC[v]; var sl=shopLL(), city=''; try{ city=TemplateConfig.get('restaurant.city','')||''; }catch(e){}
  var q=v+(/\d{5}|,/.test(v)||bpAddrTown(v)||!city?'':', '+city), d=null;
  try{ var r=await sb.functions.invoke('geocode',{body:sl?{q:q,near:sl}:{q:q}}); if(!r||r.error||!r.data) return null; d=r.data; }catch(e){ return null; }
  var o={found:d.lat!=null, route:d.route||'', num:d.num||'', town:d.town||'', lat:d.lat, lng:d.lng, km:d.lat!=null?kmFromShop(Number(d.lat),Number(d.lng)):null, max:sl?bpPinMaxKm(v):99};
  o.same=!!o.route&&sameSt(v,o.route); return iC[v]=o;
 };
 async function suggest(v){
  if(window.bpCliente&&window.bpCliente.on()) return; /* il pannello nuovo mostra lui la correzione */
  var sl=shopLL(); if(!sl) return;
  var city=''; try{ city=TemplateConfig.get('restaurant.city','')||''; }catch(e){}
  var q=v+(/\d{5}|,/.test(v)||bpAddrTown(v)||!city?'':', '+city);
  var d; try{ var r=await sb.functions.invoke('geocode',{body:{q:q,near:sl}}); d=r&&!r.error&&r.data; }catch(e){ return; }
  var i=document.getElementById('address'), box=document.getElementById('addressField');
  if(!d||!d.route||!i||!box||String(i.value||'').trim()!==v) return;
  var km=kmFromShop(Number(d.lat),Number(d.lng)); if(km===null||km>bpPinMaxKm(v)) return;
  if(sameSt(v,d.route)) return;
  var civ=(v.split(',')[0].match(/\b\d+\s*(?:\/\s*[a-z0-9]+|bis|[a-z](?![a-zà-ù]))?/i)||[])[0]||'';
  var full=d.route+(civ?' '+civ.trim():'')+(d.town?', '+d.town:'');
  sHide();
  var b=document.createElement('button'); b.type='button'; b.id='bpDidYouMean'; b.setAttribute('data-noar','1');
  b.style.cssText='display:block;width:100%;margin:6px 0 0;padding:11px 12px;border-radius:12px;border:2px solid #1a73e8;background:#e8f0fe;color:#174ea6;font-weight:900;font-size:15px;text-align:start';
  b.textContent='🔎 '+(window.bpL?bpL('Intendevi','قصدك'):'Intendevi')+': '+full+(window.bpL?bpL('?','؟'):'?');
  b.onclick=function(e){ e.preventDefault(); sLast=full; i.value=full; sHide(); i.dispatchEvent(new Event('input',{bubbles:true})); i.dispatchEvent(new Event('change',{bubbles:true})); };
  box.appendChild(b);
 }
 setInterval(function(){
  var i=document.getElementById('address'); if(!i||document.hidden||typeof sb==='undefined'||!sb) return;
  var v=String(i.value||'').trim();
  if(v!==sLast){ sLast=v; sT=Date.now(); sHide(); return; }
  if(!sT||Date.now()-sT<1300) return;
  sT=0; if(v.length<6||!i.offsetParent) return; suggest(v);
 },500);
 window.bpParseLL=parseLL;
 /* b38.399: quando il cliente tocca «Sono qui» la posizione arriva SUBITO al cassiere/autista (controllo ogni 3 s, solo con ordini In consegna e app visibile) */
 function bpAlert(who){
  var D=window.bpDrv; if(D&&!D.opt('moved')) return;
  try{ window.bpDnd&&bpDnd.pass&&bpDnd.pass('moved',9000); }catch(e){}
  try{ if(navigator.vibrate) navigator.vibrate([400,150,400,150,400]); }catch(e){}
  try{ var C=window.AudioContext||window.webkitAudioContext, c=window.__bpAlC||(window.__bpAlC=new C()); if(c.state==='suspended') c.resume(); var t=c.currentTime+.02;
   [0,.35,.7].forEach(function(d){ var o=c.createOscillator(), g=c.createGain(); o.type='square'; o.frequency.value=880; g.gain.setValueAtTime(0,t+d); g.gain.linearRampToValueAtTime(.6,t+d+.02); g.gain.setValueAtTime(.6,t+d+.22); g.gain.linearRampToValueAtTime(0,t+d+.26); o.connect(g); g.connect(c.destination); o.start(t+d); o.stop(t+d+.3); }); }catch(e){}
  if(D){ setTimeout(function(){ D.speak('Attenzione, il cliente '+(who||'')+' ha cambiato posizione','خلّي بالك، العميل '+(who||'')+' غيّر مكانه'); },900); return; }
  try{ var ar=false; var msg=ar?('خلّي بالك، العميل '+(who||'')+' غيّر موقعه'):('Attenzione, il cliente '+(who||'')+' ha cambiato posizione'); var u=new SpeechSynthesisUtterance(msg); u.lang=ar?'ar-SA':'it-IT'; u.volume=1; if(speechSynthesis.speaking) speechSynthesis.cancel(); setTimeout(function(){ try{ speechSynthesis.resume(); speechSynthesis.speak(u); }catch(e){} },450); }catch(e){}
 }
 var busyW=false;
 async function watch(){
  if(busyW||document.hidden||typeof sb==='undefined'||!sb) return;
  var app=document.getElementById('app'); if(!app||app.classList.contains('hidden')) return;
  var ids=[]; try{ ids=(orders||[]).filter(function(o){ return String(o.status||'')==='In consegna'||(typeof normStatus==='function'&&normStatus(o.status)==='In consegna'); }).map(function(o){ return o.id; }); }catch(e){}
  if(!ids.length) return; busyW=true;
  try{
   var r=await sb.from('orders').select('id,dest_lat,dest_lng').in('id',ids);
   var ch=0, who='', seen=(window.__bpDestSeen=window.__bpDestSeen||{}); (r.data||[]).forEach(function(x){ var o=findOrder(x.id), k=String(x.id), key=(x.dest_lat==null?null:Number(x.dest_lat))+','+(x.dest_lng==null?null:Number(x.dest_lng));
    if(o&&(Number(o.dest_lat)!==Number(x.dest_lat)||Number(o.dest_lng)!==Number(x.dest_lng))){ o.dest_lat=x.dest_lat; o.dest_lng=x.dest_lng; ch+=0.5; }
    if(!(k in seen)){ seen[k]=key; return; }
    if(seen[k]!==key){ seen[k]=key; if(x.dest_lat!=null){ ch++; who=(o&&o.customer_name)||''; } else ch+=0.5; } });
   if(ch){
    try{ renderOrders(); }catch(e){} try{ if(window.__bpDrRender) window.__bpDrRender(); }catch(e){}
    bpAlert(who);
    try{ if(typeof toast==='function') toast(window.bpDrv?bpDrv.L('📍 '+(who||'Il cliente')+' ha inviato la posizione esatta','📍 '+(who||'الزبون')+' بعت مكانه بالظبط'):'📍 Il cliente ha inviato la posizione esatta'); }catch(e){}
   }
  }catch(e){}
  busyW=false;
 }
 setInterval(watch,2000);
})();
