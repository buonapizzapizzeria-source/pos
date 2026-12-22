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
 function plausible(f,a){
  var cap=(String(a).match(/\b\d{5}\b/)||[])[0], fc='';
  (f.context||[]).forEach(function(c){ if(/^postcode/.test(c.id||'')) fc=c.text; });
  if(cap&&fc&&cap!==fc) return false;
  var s=null; try{ s=bpShopInfo(); }catch(e){}
  if(!s||!s.ll) return true;
  var k=Math.PI/180, dx=(f.center[0]-s.ll[1])*k*Math.cos(s.ll[0]*k), dy=(f.center[1]-s.ll[0])*k;
  var max=15; try{ max=Number(TemplateConfig.get('maps.maxKm',15))||15; }catch(e){}
  return 6371*Math.sqrt(dx*dx+dy*dy)<=max;
 }
 async function autoGeo(id){
  var o=findOrder(id); if(!o||!o.address||o.dest_lat!=null) return;
  var t=''; try{ t=(window.TemplateConfig&&TemplateConfig.get('maps.mapboxToken',''))||localStorage.getItem('bp_mapbox_token')||''; }catch(e){}
  if(!/^pk\./.test(t)) return;
  try{
   var a=''; try{ a=normalizeDeliveryAddress(o.address); }catch(e){ a=String(o.address); }
   var city=''; try{ city=(window.TemplateConfig&&TemplateConfig.get&&TemplateConfig.get('restaurant.city',''))||''; }catch(e){}
   var q=a+(/\d{5}|italia|italy/i.test(a)||!city?'':', '+city);
   var px=''; try{ var s=bpShopInfo(); if(s&&s.ll) px='&proximity='+s.ll[1]+','+s.ll[0]; }catch(e){}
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
 window.bpParseLL=parseLL;
 /* b38.399: quando il cliente tocca «Sono qui» la posizione arriva SUBITO al cassiere/autista (controllo ogni 3 s, solo con ordini In consegna e app visibile) */
 function bpAlert(who){
  try{ if(navigator.vibrate) navigator.vibrate([400,150,400,150,400]); }catch(e){}
  try{ var C=window.AudioContext||window.webkitAudioContext, c=window.__bpAlC||(window.__bpAlC=new C()); if(c.state==='suspended') c.resume(); var t=c.currentTime+.02;
   [0,.35,.7].forEach(function(d){ var o=c.createOscillator(), g=c.createGain(); o.type='square'; o.frequency.value=880; g.gain.setValueAtTime(0,t+d); g.gain.linearRampToValueAtTime(.6,t+d+.02); g.gain.setValueAtTime(.6,t+d+.22); g.gain.linearRampToValueAtTime(0,t+d+.26); o.connect(g); g.connect(c.destination); o.start(t+d); o.stop(t+d+.3); }); }catch(e){}
  try{ var ar=(document.body.getAttribute('data-role')||'')!=='driver'; var msg=ar?('خلّي بالك، العميل '+(who||'')+' غيّر موقعه'):('Attenzione, il cliente '+(who||'')+' ha cambiato posizione'); var u=new SpeechSynthesisUtterance(msg); u.lang=ar?'ar-SA':'it-IT'; u.volume=1; if(speechSynthesis.speaking) speechSynthesis.cancel(); setTimeout(function(){ try{ speechSynthesis.resume(); speechSynthesis.speak(u); }catch(e){} },450); }catch(e){}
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
    try{ if(typeof toast==='function') toast('📍 Il cliente ha inviato la posizione esatta'); }catch(e){}
   }
  }catch(e){}
  busyW=false;
 }
 setInterval(watch,2000);
})();
