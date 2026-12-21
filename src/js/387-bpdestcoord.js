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
 async function autoGeo(id){
  var o=findOrder(id); if(!o||!o.address||o.dest_lat!=null) return;
  var t=''; try{ t=(window.TemplateConfig&&TemplateConfig.get('maps.mapboxToken',''))||localStorage.getItem('bp_mapbox_token')||''; }catch(e){}
  if(!/^pk\./.test(t)) return;
  try{
   var a=''; try{ a=normalizeDeliveryAddress(o.address); }catch(e){ a=String(o.address); }
   var city=''; try{ city=(window.TemplateConfig&&TemplateConfig.get&&TemplateConfig.get('restaurant.city',''))||''; }catch(e){}
   var q=a+(/\d{5}|italia|italy/i.test(a)||!city?'':', '+city);
   var px=''; try{ var s=bpShopInfo(); if(s&&s.ll) px='&proximity='+s.ll[1]+','+s.ll[0]; }catch(e){}
   var r=await fetch('https://api.mapbox.com/geocoding/v5/mapbox.places/'+encodeURIComponent(q)+'.json?access_token='+t+'&limit=1&country=it&language=it&types=address,poi'+px);
   var j=await r.json(), f=j&&j.features&&j.features[0];
   if(f&&f.center&&f.relevance>=0.7&&valid([f.center[1],f.center[0]])) await save(id,[f.center[1],f.center[0]]);
  }catch(e){}
 }
 if(typeof bpAddStatusLayer==='function') bpAddStatusLayer(40,async function(id,st,next){ await next(); if(st==='In consegna') autoGeo(id); });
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
