/* ===== b38.406: «البيت على يمينك ولا شمالك؟» =====
   بيحسب جهة بيت الزبون بالنسبة لاتجاه سيرك (الـGPS بتاع جهازك نفسه من driver_locations) ويعرضها كبيرة وينطقها لما تقرب (<=120 م).
   بيشتغل بس لو الأوردر In consegna وفيه إحداثيات دقيقة (dest_lat/dest_lng). مفيش تغيير في قاعدة البيانات. */
(function(){
 var R=6371000, K=Math.PI/180, myEmail=null, last=null, spoken={}, hidden={}, busy=false;
 function dist(a,b,c,d){ var dx=(d-b)*K*Math.cos(a*K), dy=(c-a)*K; return R*Math.sqrt(dx*dx+dy*dy); }
 function bearing(a,b,c,d){ var y=Math.sin((d-b)*K)*Math.cos(c*K), x=Math.cos(a*K)*Math.sin(c*K)-Math.sin(a*K)*Math.cos(c*K)*Math.cos((d-b)*K); return (Math.atan2(y,x)/K+360)%360; }
 /* rel: زاوية البيت بالنسبة لاتجاهك (+ يمين / - شمال) */
 function rel(h,b){ return ((b-h+540)%360)-180; }
 function side(r){ var a=Math.abs(r); if(a<25) return 'front'; if(a>140) return 'back'; return r>0?'right':'left'; }
 window.bpSideCalc={dist:dist,bearing:bearing,rel:rel,side:side};
 var TXT={right:['➡️','على اليمين','Il civico è sulla destra','A destra','البيت على إيدك اليمين'],left:['⬅️','على الشمال','Il civico è sulla sinistra','A sinistra','البيت على إيدك الشمال'],front:['⬆️','قدّامك','Il civico è davanti a te','Davanti a te','البيت قدّامك'],back:['⬇️','وراك — لفّ','Il civico è dietro di te','Dietro di te','البيت وراك، لفّ']};
 function el(){ var b=document.getElementById('bpSide'); if(!b){ b=document.createElement('div'); b.id='bpSide'; b.className='no-print'; b.setAttribute('data-noar','1'); b.style.cssText='position:fixed;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:99990;background:#16233a;color:#fff;border:3px solid #f6c65b;border-radius:18px;padding:12px 14px;box-shadow:0 8px 28px #000a;font:900 22px/1.3 system-ui;text-align:center;display:none'; b.onclick=function(){ if(b.dataset.oid) hidden[b.dataset.oid]=1; b.style.display='none'; }; document.body.appendChild(b); } return b; }
 async function email(){ if(myEmail!==null) return myEmail; try{ var r=await sb.auth.getSession(); myEmail=((r.data&&r.data.session&&r.data.session.user&&r.data.session.user.email)||'').toLowerCase(); }catch(e){ myEmail=''; } return myEmail; }
 async function tick(){
  if(busy||document.hidden||typeof sb==='undefined'||!sb) return; var app=document.getElementById('app'); if(!app||app.classList.contains('hidden')) return;
  var os=[]; try{ os=(orders||[]).filter(function(o){ return String(o.status||'')==='In consegna'&&o.dest_lat!=null&&o.dest_lng!=null&&!hidden[o.id]; }); }catch(e){}
  var b=el(); var D=window.bpDrv; if(!os.length||(D&&!D.opt('side'))){ b.style.display='none'; return; }
  var em=await email(); if(!em) return; busy=true;
  try{
   var r=await sb.from('driver_locations').select('lat,lng,heading,speed,updated_at,active').eq('email',em).maybeSingle(); var d=r&&r.data;
   if(!d||!d.active||Date.now()-new Date(d.updated_at).getTime()>30000){ b.style.display='none'; busy=false; return; }
   var best=null; os.forEach(function(o){ var m=dist(d.lat,d.lng,Number(o.dest_lat),Number(o.dest_lng)); if(!best||m<best.m) best={o:o,m:m}; });
   if(!best||best.m>(D?D.opt('near'):120)){ b.style.display='none'; busy=false; return; }
   var h=null; if(d.speed!=null&&Number(d.speed)>1&&d.heading!=null) h=Number(d.heading);
   if(h==null&&last&&dist(last.lat,last.lng,d.lat,d.lng)>4) h=bearing(last.lat,last.lng,d.lat,d.lng);
   if(Number(d.speed||0)>1||!last||dist(last.lat,last.lng,d.lat,d.lng)>4) last={lat:d.lat,lng:d.lng};
   if(h==null){ if(b.style.display!=='none') {} busy=false; return; }
   var s=side(rel(h,bearing(d.lat,d.lng,Number(best.o.dest_lat),Number(best.o.dest_lng)))), t=TXT[s], m=Math.round(best.m/5)*5;
   b.dataset.oid=best.o.id; b.innerHTML='<div style="font-size:15px;opacity:.85">'+String(best.o.customer_name||'').replace(/[&<>"]/g,'')+' · '+m+(D&&D.opt('screen')==='it'?' m':' م')+'</div><div style="font-size:30px">'+t[0]+' '+(D&&D.opt('screen')==='it'?t[3]:t[1])+'</div>'; b.style.display='block';
   var key=best.o.id+':'+s; if(!spoken[key]&&best.m<=(D?D.opt('near'):100)){ spoken[key]=1; try{ if(D) D.speak(t[2]+', a '+m+' metri.',t[4]+'، بعد '+m+' متر.'); else if(window.bpSay) bpSay(t[2]+', a '+m+' metri.'); }catch(e){} try{ if(navigator.vibrate) navigator.vibrate(250); }catch(e){} }
  }catch(e){}
  busy=false;
 }
 setInterval(tick,2000);
})();
