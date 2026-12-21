/* ===== b38.391: 📣 clacson sul telefono del cliente ===== */
(function(){
 function findOrder(id){ try{ return (orders||[]).find(function(x){ return String(x.id)===String(id); }); }catch(e){ return null; } }
 window.bpHonk=async function(id,btn){
  try{
   var o=findOrder(id), tk=o&&o.track_token;
   if(!tk){ var r=await sb.from('orders').select('track_token').eq('id',id).maybeSingle(); tk=r&&r.data&&r.data.track_token; }
   if(!tk){ alert('Questo ordine non ha il link di tracking.'); return; }
   var ch=sb.channel('honk:'+tk);
   await new Promise(function(res){ var done=false; ch.subscribe(function(st){ if(st==='SUBSCRIBED'&&!done){ done=true; res(); } }); setTimeout(function(){ if(!done){ done=true; res(); } },4000); });
   await ch.send({type:'broadcast',event:'honk',payload:{t:Date.now()}});
   setTimeout(function(){ try{ sb.removeChannel(ch); }catch(e){} },1500);
   if(btn){ var t0=btn.textContent; btn.textContent='✅'; setTimeout(function(){ btn.textContent=t0; },1500); }
  }catch(e){ alert('Clacson non inviato: '+(e&&e.message||e)); }
 };
})();
