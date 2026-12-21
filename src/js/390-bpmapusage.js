/* ===== b38.403: تنبيه حد Mapbox المجاني (فتحات الخريطة 5000 + Directions 10000 شهريًا) =====
   العدّاد في Supabase (map_usage) والكاشير بيقرا مجموع الشهر وينبّه عند 70% و90%. لو الدوال مش موجودة بيسكت. */
(function(){
 var LIM={load:5000,dir:10000};
 function role(){ return document.body.getAttribute('data-role')||''; }
 function lvl(n,l){ var p=n/l; return p>=0.9?2:(p>=0.7?1:0); }
 async function check(){
  try{
   if(document.hidden||typeof sb==='undefined'||!sb) return; var app=document.getElementById('app'); if(!app||app.classList.contains('hidden')) return;
   var r=await sb.rpc('get_map_usage'); if(r.error||!r.data) return;
   var u={load:0,dir:0}; r.data.forEach(function(x){ u[x.kind]=Number(x.n); }); window.__bpMapUsage=u;
   var chip=document.getElementById('bpMapUse'); var h='🗺️ Mapbox: '+u.load+'/'+LIM.load+' · 🧭 '+u.dir+'/'+LIM.dir;
   var host=document.getElementById('drOrd'); if(host&&!chip){ chip=document.createElement('div'); chip.id='bpMapUse'; chip.style.cssText='font:700 12px system-ui;opacity:.75;margin:6px 0;text-align:center'; host.parentNode.insertBefore(chip,host); } if(chip) chip.textContent=h;
   if(role()!=='manager') return;
   var worst=Math.max(lvl(u.load,LIM.load),lvl(u.dir,LIM.dir)); if(!worst) return;
   var key='bp_mapuse_alert_'+new Date().toISOString().slice(0,10)+'_'+worst; if(localStorage.getItem(key)) return; localStorage.setItem(key,'1');
   var msg=(worst===2?'🚨 ':'⚠️ ')+'Mapbox قرّب من الحد المجاني الشهري: '+u.load+'/'+LIM.load+' فتحات، '+u.dir+'/'+LIM.dir+' Directions. لما يخلص بيرجع للخريطة المجانية تلقائيًا.';
   try{ if(typeof toast==='function') toast(msg); else alert(msg); }catch(e){}
   try{ if(window.bpSay) bpSay('Attenzione: Mapbox si avvicina al limite gratuito mensile.',true); }catch(e){}
  }catch(e){}
 }
 setInterval(check,300000); setTimeout(check,8000);
 window.bpMapBump=function(k){ try{ if(typeof sb!=='undefined'&&sb) sb.rpc('bump_map_usage',{p_kind:k}).then(function(){},function(){}); }catch(e){} };
})();
