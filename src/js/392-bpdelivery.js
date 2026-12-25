/* ===== b38.430: لغة وتنبيهات التوصيل لكل شخص + «توصيلاتي» في Autisti (المدير يوصّل زي السواق) + جسر تطبيق أندرويد =====
   الاختيارات محفوظة على الجهاز لكل حساب لوحده: لغة الشاشة، لغة الصوت، تنبيه جهة البيت والمسافة، تنبيه «الزبون غيّر مكانه»، الإيقاف التلقائي. */
(function(){
 'use strict';
 if(window.bpDrv) return;
 var K='bp_drv_opts', ME='bp_drv_me', me='', evt={}, evBusy=0, pick=[], all=null, going=false;
 function $(i){ return document.getElementById(i); }
 function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function role(){ return document.body.getAttribute('data-role')||''; }
 function appOn(){ var a=$('app'); return !!a&&!a.classList.contains('hidden'); }
 try{ me=localStorage.getItem(ME)||''; }catch(e){}
 async function whoami(){
  try{ var r=await sb.auth.getSession(), m=((r.data&&r.data.session&&r.data.session.user&&r.data.session.user.email)||'').toLowerCase(); if(m&&m!==me){ me=m; try{ localStorage.setItem(ME,m); }catch(e){} redraw(); } }catch(e){}
 }
 setInterval(function(){ if(!document.hidden&&appOn()) whoami(); },15000); setTimeout(whoami,2500);

 /* ---------- الاختيارات ---------- */
 function read(){ try{ return JSON.parse(localStorage.getItem(K)||'{}')||{}; }catch(e){ return {}; } }
 function base(){ var old=''; try{ old=localStorage.getItem('bp_car_lang')||''; }catch(e){} var def=''; try{ def=String(TemplateConfig.get('locale.carLang','')||''); }catch(e){} var l=old==='it'||old==='ar'?old:(def==='it'||def==='ar')?def:(role()==='driver'?'it':'ar'); /* b38.484: الكتابة = لغة البرنامج (السواق ليه اختياره)، والصوت طلياني إلا لو غيّره بإيده */ if(role()!=='driver'&&window.BPAR&&BPAR.isOn) l=BPAR.isOn()?'ar':'it'; return {screen:l,voice:'it',side:1,near:120,moved:1,autostop:1}; }
 function opt(k){ var b=base(), s=read()[me||'_']||{}; for(var x in s) if(x!=='screen'||role()==='driver') b[x]=s[x]; return k?b[k]:b; }
 function setOpt(k,v){ if(k==='screen'&&role()!=='driver'){ var lb=$('bpLangBtn'); if(lb&&v!==opt('screen')) lb.click(); redraw(); return; } var a=read(), u=me||'_'; a[u]=a[u]||{}; a[u][k]=v; try{ localStorage.setItem(K,JSON.stringify(a)); if(k==='screen') localStorage.setItem('bp_car_lang',v); }catch(e){} redraw(); }
 function L(it,ar){ return opt('screen')==='it'?it:ar; }
 function device(t,l){
  try{ if(!window.speechSynthesis) return; var ss=speechSynthesis, u=new SpeechSynthesisUtterance(t), re=l==='ar'?/^ar/i:/^it/i, vs=(ss.getVoices&&ss.getVoices())||[];
   var v=l==='ar'?vs.filter(function(x){ return /^ar[-_]EG/i.test(x.lang); })[0]:null; v=v||vs.filter(function(x){ return re.test(x.lang); })[0]; if(v) u.voice=v;
   u.lang=v?v.lang:(l==='ar'?'ar-EG':'it-IT'); u.rate=.95; u.volume=1; if(ss.speaking) ss.cancel(); setTimeout(function(){ try{ ss.resume(); ss.speak(u); }catch(e){} },150);
  }catch(e){}
 }
 /* ينطق بلغة الشخص؛ العربي بالصوت المصري لو متفعّل، وإلا بصوت الجهاز */
 function speak(it,ar){
  var l=opt('voice'); if(l==='off') return; var t=l==='ar'?ar:it;
  try{ if(l==='ar'&&window.bpVoce&&window.bpLettura&&window.bpLettura.cfg.src==='az'){ window.bpVoce.play([{l:'ar',t:t}],.95,function(){ device(t,'ar'); }); return; } }catch(e){}
  device(t,l);
 }
 window.bpDrv={opt:opt,set:setOpt,L:L,speak:speak,me:function(){ return me; },sheet:sheet};

 /* ---------- شاشة الاختيارات ---------- */
 function sheet(){
  var w=$('bpDrvSheet'); if(!w){ w=document.createElement('div'); w.id='bpDrvSheet'; w.className='no-print'; w.setAttribute('data-noar','1'); document.body.appendChild(w);
   w.onclick=function(e){ if(e.target===w) return w.remove(); var b=e.target.closest('button'); if(!b) return; if(b.hasAttribute('data-x')) return w.remove();
    if(b.hasAttribute('data-try')) return speak('Mario. Il civico è sulla destra, a 40 metri.','ماريو. البيت على إيدك اليمين، بعد أربعين متر.');
    var v=b.getAttribute('data-v'); setOpt(b.getAttribute('data-k'),/^\d+$/.test(v)?+v:v); sheet(); }; }
  var o=opt(); w.dir=o.screen==='it'?'ltr':'rtl';
  function row(t,k,list){ return '<div class="dv-r"><b>'+t+'</b><div class="dv-s">'+list.map(function(x){ return '<button type="button" data-k="'+k+'" data-v="'+x[0]+'" class="'+(String(o[k])===String(x[0])?'on':'')+'">'+x[1]+'</button>'; }).join('')+'</div></div>'; }
  var yn=[[1,L('Sì','أيوه')],[0,L('No','لا')]];
  w.innerHTML='<div class="dv-b"><div class="dv-h"><b>'+L('Lingua e avvisi di consegna','لغة وتنبيهات التوصيل')+'</b><button type="button" data-x aria-label="chiudi">✕</button></div>'
   +'<small>'+L('Vale solo per il tuo account su questo telefono','بتتحفظ لحسابك إنت على الموبايل ده بس')+'</small>'
   +row(L('Scritte','الكتابة'),'screen',[['ar','🇪🇬 عربي'],['it','🇮🇹 Italiano']])
   +row(L('Voce','الصوت'),'voice',[['ar','🇪🇬 عربي'],['it','🇮🇹 Italiano'],['off','🔇 '+L('Spenta','مقفول')]])
   +row(L('Dimmi se la casa è a destra o a sinistra','قول لي البيت يمين ولا شمال'),'side',yn)
   +(o.side?row(L('Avvisami da','نبّهني من على بُعد'),'near',[[60,'60 m'],[120,'120 m'],[200,'200 m']]):'')
   +row(L('Avvisami se il cliente cambia posizione','نبّهني لو الزبون غيّر مكانه'),'moved',yn)
   +row(L('Ferma la posizione dopo l’ultima consegna','وقّف تتبّعي بعد آخر توصيلة'),'autostop',yn)
   +'<button type="button" class="dv-t" data-try>🔊 '+L('Prova la voce','جرّب الصوت')+'</button></div>';
 }

 /* ---------- مين صاحب التوصيلة: route_driver، ولو فاضي يبقى اللي حطها In consegna ---------- */
 function key(id){ return /^\d+$/.test(String(id))?Number(id):id; }
 function st(o){ try{ return normStatus(o.status); }catch(e){ return o.status; } }
 function owner(o){ return String(o.route_driver||evt[o.id]||'').toLowerCase(); }
 window.bpDrvOwner=owner;
 function deliv(o){ var t=String(o.order_type||'').toLowerCase(); return !!o.address&&/consegna|domicilio/.test(t); }
 function active(){ try{ return (orders||[]).filter(function(o){ return deliv(o)&&st(o)==='In consegna'; }); }catch(e){ return []; } }
 function ready(){ try{ return (orders||[]).filter(function(o){ var s=st(o); return deliv(o)&&!o.online_pending&&(s==='Nuovo'||s==='In preparazione'||s==='Pronto')&&(!owner(o)||owner(o)===me||role()==='manager')&&getOrderUrgencyMeta(o).type!=='future'; }); }catch(e){ return []; } }
 async function owners(){
  if(evBusy||typeof sb==='undefined'||!sb) return; var ids=active().filter(function(o){ return !o.route_driver&&!(o.id in evt); }).map(function(o){ return o.id; }); if(!ids.length) return;
  evBusy=1; try{ var r=await sb.from('order_events').select('order_id,by_email,at').eq('to_status','In consegna').in('order_id',ids).order('at',{ascending:true});
   if(!r.error){ (r.data||[]).forEach(function(x){ evt[x.order_id]=String(x.by_email||'').toLowerCase(); }); redraw(); } }catch(e){} evBusy=0;
 }
 function pos(o){ return o.route_pos==null?999:+o.route_pos; }
 function due(o){ try{ return getOrderUrgencyMeta(o).sortMinutes; }catch(e){ return 0; } }
 function mine(){ return active().filter(function(o){ return me&&owner(o)===me; }).sort(function(a,b){ return pos(a)-pos(b)||due(a)-due(b); }); }
 window.bpMyDeliveries=mine;
 function redraw(){ try{ if(window.__bpDrRender) window.__bpDrRender(); }catch(e){} }
 function eur(n){ try{ return euro(n); }catch(e){ return Number(n||0).toFixed(2)+' €'; } }
 function toCash(l){ var c=0,p=0; l.forEach(function(o){ var k=''; try{ k=bpPayKind(o.payment_method); }catch(e){} var paid=false; try{ paid=BP_PAID_RE.test(String(o.notes||'')); }catch(e){} if(paid||k==='app'||k==='due') return; if(k==='card') p+=bpNet(o); else c+=bpNet(o); }); return {c:c,p:p}; }

 /* قسم Autisti: 1) توصيلاتي والجاية كبيرة 2) جاهز يخرج 3) توصيلات الباقي (للمدير) */
 window.bpDelOrders=function(){
  if(!window.bpDelCard||!window.bpCarX) return '';
  var m=mine(), act=active(), rest=act.filter(function(o){ return owner(o)!==me; }), rd=ready().sort(function(a,b){ return due(a)-due(b); }), h='';
  pick=pick.filter(function(id){ return rd.some(function(o){ return o.id===id; }); });
  h+='<div class="dv-top"><button type="button" data-dv="opt">🌐 '+(opt('screen')==='it'?'Italiano':'عربي')+' · '+(opt('voice')==='off'?'🔇':'🔊 '+(opt('voice')==='it'?'IT':'ع'))+'</button></div>';
  if(m.length){ var t=toCash(m);
   h+='<div class="bpd-h">🛵 '+L('Le mie consegne','توصيلاتي')+' ('+m.length+')</div><div class="dv-sum">'+(t.c?'<span>💶 '+L('Incasso contanti','كاش تحصّله')+' <b>'+esc(eur(t.c))+'</b></span>':'')+(t.p?'<span>💳 POS <b>'+esc(eur(t.p))+'</b></span>':'')+(!t.c&&!t.p?'<span>✅ '+L('Tutto già pagato','كله مدفوع')+'</span>':'')+'</div>'+(window.bpRestoSum?bpRestoSum(m,L):'')+(window.bpRotta?bpRotta.bar(m.map(function(o){ return o.id; }),{T:L,who:me}):'');
   h+='<div class="dv-next"><div class="dv-lab">⭐ '+L('Prossima','اللي عليها الدور')+(m.length>1?' · 1/'+m.length:'')+'</div>'+bpDelCard(m[0])+'</div>'+m.slice(1).map(function(o,i){ return '<div class="dv-n" data-n="'+(i+2)+'">'+bpDelCard(o)+'<button type="button" class="dv-up" data-dv="first" data-id="'+esc(o.id)+'">⬆️ '+L('Vado prima qui','هروح هنا الأول')+'</button></div>'; }).join('');
  }
  if(rd.length&&(role()==='manager'||role()==='driver')){
   h+='<div class="bpd-h">📦 '+L('Pronte da portare','تاخد إيه معاك؟')+' ('+rd.length+')</div><div class="dv-hint">'+L('Tocca nell’ordine in cui le consegni','دوس عليهم بترتيب المشوار')+'</div>'
    +rd.map(function(o){ var n=pick.indexOf(o.id)+1, s=st(o), tm=''; try{ tm=splitTimeAndNotes(o.notes).time||''; if(!/\d/.test(tm)) tm=''; }catch(e){} var w=owner(o)&&owner(o)!==me; return '<button type="button" class="dv-p'+(n?' on':'')+'" data-dv="pick" data-id="'+esc(o.id)+'"><i>'+(n||'')+'</i><span><b dir="auto">'+esc(o.customer_name||o.phone||'#'+o.id)+'</b><small>'+(s==='Pronto'?'✅ '+L('Pronto','جاهز'):'👨‍🍳 '+L('In preparazione','لسه بيتحضّر'))+(tm?' · ⏰ '+esc(tm):'')+'</small><small>📍 '+esc(o.address)+'</small>'+(w?'<small class="w">🛵 '+esc(owner(o).split('@')[0])+'</small>':'')+'</span><em>'+esc(eur(o.total))+'</em></button>'; }).join('')
    +(pick.length>1&&window.bpRotta?bpRotta.bar(pick,{T:L,who:me,cb:'pick'}):'')+(pick.length&&window.bpRestoSum?bpRestoSum(rd.filter(function(o){ return pick.indexOf(o.id)>=0; }),L):'')
    +(pick.length?'<button type="button" class="dv-go" data-dv="go"'+(going?' disabled':'')+'>🛵 '+(going?L('Un attimo…','ثانية واحدة…'):L('Parto con ','خارج بـ ')+pick.length)+'</button>':'');
  }
  if(rest.length) h+='<div class="bpd-h">👥 '+L('Consegne degli altri','توصيلات الباقي')+' ('+rest.length+')</div>'+(all?rest.map(bpDelCard).join(''):'')+'<button type="button" class="dv-all" data-dv="all">'+(all?'▲ '+L('Nascondi','اخفي'):'▼ '+L('Mostra','اعرض'))+'</button>';
  return '<div data-noar="1">'+h+'</div>';
 };
 setTimeout(function(){ if(window.bpRotta) bpRotta.on('pick',function(l){ pick=l.slice(); redraw(); }); },0); /* b38.530 */
 window.bpGiroGo=function(ids){ pick=ids.slice(); return go(); }; /* b38.497: خارج بيهم بالترتيب ده (452) */
 async function setGiro(id,patch){ var q=sb.from('orders').update(patch).eq('id',id); if(role()==='driver') q=q.or('route_driver.is.null,route_driver.eq.'+me); var r=await q.select('id'); if(r.error) throw r.error; if(!r.data||!r.data.length) throw new Error(L('Ordine già preso da un altro','الأوردر أخده حد تاني')); var o=(orders||[]).find(function(x){ return x.id===id; }); if(o) for(var k in patch) o[k]=patch[k]; }
 async function go(){
  if(going||!pick.length) return; if(!me) await whoami(); if(!me) return;
  var ids=pick.slice(), left=ids.filter(function(id){ var o=(orders||[]).find(function(x){ return x.id===id; }); return o&&window.bpBag&&!bpBag.ok(id)&&bpCarX.bagLine(o); });
  if(left.length&&!confirm(L('Borsa non controllata per '+left.length+' ordini. Parti lo stesso?','فيه '+left.length+' شنطة ما اتراجعتش. تخرج برضو؟'))) return;
  going=true; redraw(); var bad=[], n0=mine().reduce(function(a,o){ return Math.max(a,pos(o)===999?0:pos(o)); },0);
  for(var i=0;i<ids.length;i++){ try{ await setGiro(ids[i],{route_driver:me,route_pos:n0+i+1}); await updateOrderStatus(ids[i],'In consegna'); pick=pick.filter(function(x){ return x!==ids[i]; }); }catch(e){ console.warn('[giro]',e); bad.push('#'+ids[i]+': '+(e&&e.message||e)); } }
  going=false; redraw(); try{ window.bpDriverShareAuto&&bpDriverShareAuto(); }catch(e){}
  if(bad.length) alert(L('Non partiti:\n','دول ما خرجوش:\n')+bad.join('\n'));
  else { var s=$('drOrd'); if(s) s.scrollIntoView({behavior:'smooth',block:'start'}); var f=mine()[0]; if(f) speak('Prossima consegna: '+(f.customer_name||'cliente')+', '+f.address,'أول توصيلة: '+(f.customer_name||'زبون')+'، '+f.address); }
 }
 document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-dv]'); if(!b) return; e.preventDefault(); e.stopPropagation(); var a=b.getAttribute('data-dv'), id=key(b.getAttribute('data-id'));
  if(a==='opt') return sheet();
  if(a==='all'){ all=!all; return redraw(); }
  if(a==='pick'){ var i=pick.indexOf(id); if(i<0) pick.push(id); else pick.splice(i,1); return redraw(); }
  if(a==='go') return go();
  if(a==='first'){ var l=mine().map(function(o){ return o.id; }).filter(function(x){ return x!==id; }); l.unshift(id); b.disabled=true;
   (async function(){ try{ for(var i=0;i<l.length;i++) await setGiro(l[i],{route_pos:i+1}); }catch(x){ alert(String(x&&x.message||x)); } redraw(); })(); }
 },true);

 /* ---------- يقف لوحده دقيقة بعد آخر توصيلة ---------- */
 var had=false, zero=0;
 setInterval(function(){
  try{ owners(); var S=window.bpDrvShare; if(!appOn()||!S) return; var n=mine().length;
   if(n){ had=true; zero=0; } else if(had&&S.on()&&opt('autostop')){ if(!zero) zero=Date.now(); else if(Date.now()-zero>180000&&!(window.bpMeta&&bpMeta.hold(zero))){ had=false; zero=0; S.stop(); } }
   app(); }catch(e){}
 },3000);

 /* ---------- تطبيق أندرويد: window.BPNative موجود جوه التطبيق بس ---------- */
 var appSig='';
 function nat(o){ try{ window.BPNative.postMessage(JSON.stringify(o)); return true; }catch(e){ return false; } }
 function app(){
  if(!window.BPNative) return;
  try{ var r=role(); if((r==='manager'||r==='driver')&&!sessionStorage.getItem('bp_app_home')){ sessionStorage.setItem('bp_app_home','1'); switchTab('drivers'); } }catch(e){} /* l'app si apre sulle consegne */
  var m=mine(), f=m[0], tel=f?String(f.phone||'').replace(/[^\d+]/g,''):'';
  var d={t:'next',n:m.length,lang:opt('screen'),name:f?String(f.customer_name||''):'',addr:f?String(f.address||''):'',sum:f?eur(f.total):'',nav:f&&window.bpCarX?bpCarX.mapsUrl(f):'',tel:tel}, s=JSON.stringify(d);
  if(s!==appSig){ appSig=s; nat(d); }
 }
 window.__bpAppToken=async function(){ /* التطبيق بيطلب مفتاح الدخول المؤقت لما يقرب يخلص */
  try{ var r=await sb.auth.getSession(), s=r.data&&r.data.session; if(s) nat({t:'token',token:s.access_token,exp:s.expires_at||0}); }catch(e){}
 };
 window.bpNativeTrack=async function(on){
  if(!window.BPNative) return false; if(!on) return nat({t:'track',on:false});
  try{ var r=await sb.auth.getSession(), s=r.data&&r.data.session, u=($('sbUrl')&&$('sbUrl').value||'').trim().replace(/\/$/,''), k=($('sbKey')&&$('sbKey').value||'').trim();
   if(!s||!u||!k) return false; return nat({t:'track',on:true,url:u,key:k,email:String(s.user.email||'').toLowerCase(),token:s.access_token,exp:s.expires_at||0,lang:opt('screen')}); }catch(e){ return false; }
 };

 var c=document.createElement('style');
 c.textContent='#bpDrvSheet{position:fixed;inset:0;z-index:2147482600;background:rgba(10,14,25,.6);display:flex;align-items:flex-end;justify-content:center}#bpDrvSheet .dv-b{width:100%;max-width:520px;max-height:90vh;overflow:auto;background:#fff;color:#101828;border-radius:22px 22px 0 0;padding:14px 14px calc(18px + env(safe-area-inset-bottom,0px))}#bpDrvSheet .dv-h{display:flex;justify-content:space-between;align-items:center;font-size:18px}#bpDrvSheet small{color:#667085;font-weight:700}#bpDrvSheet .dv-r{margin-top:14px}#bpDrvSheet .dv-r>b{display:block;margin-bottom:6px;font-size:15px}#bpDrvSheet .dv-s{display:flex;gap:8px}'
  +'html body #bpDrvSheet button{flex:1;width:auto!important;min-height:50px!important;margin:0!important;padding:0 8px!important;border:2px solid #d0d5dd!important;border-radius:14px!important;background:#fff!important;color:#101828!important;font-weight:900;font-size:15px;box-shadow:none!important}html body #bpDrvSheet button.on{background:#067647!important;border-color:#067647!important;color:#fff!important}html body #bpDrvSheet .dv-h button{flex:0 0 46px;min-height:46px!important;border:0!important;background:#eef0f3!important}html body #bpDrvSheet button.dv-t{width:100%!important;margin-top:16px!important;background:#101828!important;border-color:#101828!important;color:#fff!important}'
  +'.dv-top{display:flex;justify-content:flex-end;margin:4px 0}html body .dv-top button{width:auto!important;min-height:42px!important;margin:0!important;padding:0 14px!important;border-radius:999px!important;border:1px solid #cfd6e4!important;background:#fff!important;color:#1f2328!important;font-weight:900;font-size:14px;box-shadow:none!important}'
  +'.dv-sum{display:flex;gap:8px;flex-wrap:wrap}.dv-sum span{background:#101828;color:#fff;border-radius:12px;padding:9px 13px;font-weight:800;font-size:14px}.dv-sum b{color:#75e0a7;font-size:17px}.dv-next{border:3px solid #067647;border-radius:18px;padding:0 8px 2px;margin-top:10px;background:rgba(18,183,106,.08)}.dv-lab{font-weight:900;color:#067647;padding:8px 4px 0}.dv-next .bpd-q a:last-child{background:#175cd3!important;color:#fff!important;border-color:#175cd3!important;font-size:17px!important}'
  +'html body button.dv-up,html body button.dv-all{width:100%!important;min-height:44px!important;margin:0 0 8px!important;border-radius:12px!important;border:1px solid #cfd6e4!important;background:#f5f7fa!important;color:#1f2328!important;font-weight:800;font-size:14px;box-shadow:none!important}.dv-hint{font-size:13px;font-weight:700;opacity:.7;margin-bottom:6px}'
  +'html body button.dv-p{display:flex!important;align-items:center;gap:10px;width:100%!important;min-height:66px!important;margin:0 0 8px!important;padding:8px 12px!important;border-radius:16px!important;border:2px solid #d6dbe8!important;background:#fff!important;color:#101828!important;text-align:start;box-shadow:none!important}html body button.dv-p.on{border-color:#067647!important;background:#ecfdf3!important}.dv-p i{flex:0 0 34px;height:34px;border-radius:50%;border:2px solid #98a2b3;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:900}.dv-p.on i{background:#067647;border-color:#067647;color:#fff}.dv-p span{flex:1;min-width:0}.dv-p b,.dv-p small{display:block}.dv-p b{font-size:16px}.dv-p small{font-size:13px;opacity:.8}.dv-p small.w{color:#b54708;opacity:1}.dv-p em{font-style:normal;font-weight:900}'
  +'html body button.dv-go{width:100%!important;min-height:60px!important;margin:4px 0 12px!important;border:0!important;border-radius:16px!important;background:#067647!important;color:#fff!important;font-weight:900;font-size:19px;position:sticky;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:5;box-shadow:0 8px 20px rgba(0,0,0,.3)!important}';
 document.head.appendChild(c);
})();
