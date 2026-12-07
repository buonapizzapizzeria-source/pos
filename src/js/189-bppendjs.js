
/* b38.24: promemoria per gli ordini paralleli lasciati a meta' (tab 1-4). Non blocca nulla:
   il tab pulsa e un piccolo avviso compare solo in uno spazio libero della barra in alto. */
(function(){
 'use strict';
 if(window.bpPend) return;
 var KEY='bp_pend_cfg', IDLE=120000, FIRST=15000, SHOW=6000;
 var lastTouch=Date.now(), lastShown=0, told={}, turn=0, toast=null, killT=0, pend=[];
 function E(i){return document.getElementById(i)}
 function L(it,ar){return window.bpL?window.bpL(it,ar):it}
 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function cfg(){var c={every:60,pulse:'strong',muteUntil:0};try{var s=JSON.parse(localStorage.getItem(KEY)||'{}');for(var k in s)c[k]=s[k]}catch(e){}return c}
 function save(c){try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}}
 function muted(){return cfg().muteUntil>Date.now()}
 function onNew(){var n=E('newTab');return !!n&&n.getClientRects().length>0}
 function appOn(){var a=E('app');return !a||!a.classList.contains('hidden')}
 function editing(){try{return !!editingOrderId}catch(e){return false}}
 function mins(ms){return Math.max(0,Math.floor(ms/60000))}
 function money(v){try{return euro(v)}catch(e){return '€ '+Number(v||0).toFixed(2)}}
 function compute(){
  if(!window.bpPar||!appOn())return [];
  var now=Date.now(),vis=onNew();
  return window.bpPar.list().filter(function(x){
   if(!x.data)return false;
   if(!x.active)return true;
   return !editing()&&(!vis||now-lastTouch>=IDLE);
  }).map(function(x){
   var d=x.data,since=x.active?lastTouch:(d.t||now),f=d.f||{};
   return {i:x.i,active:x.active,since:since,age:now-since,
    who:String(f.customer||'').trim()||String(f.phone||'').trim()||String(f.address||'').trim()||L('Ordine '+(x.i+1),'طلب '+(x.i+1)),
    what:d.n?d.n+' pz · '+money(d.tot):L('solo dati','بيانات فقط')};
  });
 }
 function paint(){
  var bar=E('bpPar');if(!bar)return;
  var c=cfg(),m=muted(),H=document.documentElement;
  var mode=c.pulse==='off'?'':(m?'soft':c.pulse);
  if(mode){if(H.getAttribute('data-bpw')!==mode)H.setAttribute('data-bpw',mode)}else H.removeAttribute('data-bpw');
  var by={};pend.forEach(function(p){by[p.i]=p});
  Array.prototype.forEach.call(bar.querySelectorAll('.par-t'),function(t){
   var p=by[t.getAttribute('data-i')];
   t.classList.toggle('bpw',!!p);t.classList.toggle('bpw-late',!!p&&p.age>=300000);
   if(p){var a=mins(p.age)?mins(p.age)+'′':'!';if(t.getAttribute('data-age')!==a)t.setAttribute('data-age',a)}else t.removeAttribute('data-age');
  });
  var b=bar.querySelector('.par-bell');
  /* con 4 tab su una barra stretta il campanello ruberebbe posto: resta nel promemoria e nelle impostazioni */
  var nt=bar.querySelectorAll('.par-t').length,tight=nt>=4&&bar.clientWidth>0&&bar.clientWidth/nt<90;
  if(!pend.length||tight){if(b)b.remove();return}
  if(!b){b=document.createElement('button');b.type='button';b.className='par-bell';b.setAttribute('data-noar','1');b.title=L('Promemoria ordini in sospeso','تنبيه الطلبات المعلقة');b.addEventListener('click',function(e){e.stopPropagation();settings()});bar.appendChild(b)}
  var h='<span>'+(m||!c.every?'🔕':'🔔')+'</span><span>'+pend.length+'</span>';
  if(b._h!==h){b._h=h;b.innerHTML=h}
 }
 function go(i){
  hide();
  try{if(!onNew())switchTab('new')}catch(e){console.warn(e)}
  lastTouch=Date.now();
  if(window.bpPar)window.bpPar.go(i);
  tick();
 }
 function hide(){if(toast){toast.remove();toast=null}clearTimeout(killT)}
 /* ostacoli = tutto cio' che si puo' toccare nella fascia in alto */
 function obstacles(top,bot){
  var out=[];
  Array.prototype.forEach.call(document.querySelectorAll('button,a[href],input,select,textarea,[role="button"]:not(#bp93Strip),#bp93Strip .pill'),function(n){
   if(toast&&toast.contains(n))return;
   var r=n.getBoundingClientRect();
   if(r.width<2||r.height<2||r.bottom<=top||r.top>=bot)return;
   var s=getComputedStyle(n);if(s.visibility==='hidden'||s.pointerEvents==='none'||s.opacity==='0')return;
   out.push([r.left-4,r.right+4]);
  });
  return out;
 }
 function spot(){
  var hd=document.querySelector('body>header');if(!hd)return null;
  var r=hd.getBoundingClientRect();if(r.height<20||r.bottom<30)return null;
  var top=Math.max(2,r.top),h=Math.max(34,Math.min(40,r.height)),W=document.documentElement.clientWidth;
  var ob=obstacles(top,top+h).sort(function(a,b){return a[0]-b[0]}),x=6,best=[0,0];
  ob.concat([[W-6,W]]).forEach(function(o){if(o[0]-x>best[1])best=[x,o[0]-x];x=Math.max(x,o[1])});
  if(best[1]<100)return null;
  var w=Math.min(best[1],420),left=best[0]+(best[1]-w)/2;
  var under=document.elementFromPoint(left+w/2,top+h/2);
  if(!under||!(hd===under||hd.contains(under)))return null; /* c'e' una finestra aperta sopra */
  return {left:left,top:top,w:w,h:h};
 }
 function show(p){
  var s=spot();if(!s)return false;
  hide();
  var no='①②③④'.charAt(p.i),more=pend.length>1?' +'+(pend.length-1):'',age=mins(p.age)?mins(p.age)+'′':L('ora','الآن'),wide=s.w>=240;
  toast=document.createElement('div');toast.id='bpwToast';toast.className='no-print';toast.setAttribute('data-noar','1');toast.setAttribute('role','status');
  toast.style.cssText='left:'+s.left+'px;top:'+s.top+'px;width:'+s.w+'px;height:'+s.h+'px';
  toast.innerHTML='<span class="w-tx"><b>'+(wide?'⚠️ ':'')+no+' '+esc(p.who)+more+(wide?'':' ›')+'</b><small>'+(wide?L('Non salvato · ','لم يُحفظ · '):'')+esc(p.what)+' · '+age+'</small></span>'
   +(wide?'<button type="button" class="w-go">'+L('Vai ›','افتح ›')+'</button><button type="button" class="w-x w-cfg" aria-label="settings">🔕</button><button type="button" class="w-x" aria-label="close">✕</button>':'');
  toast.addEventListener('click',function(e){e.stopPropagation();if(e.target.closest('.w-cfg')){hide();return settings()}if(e.target.closest('.w-x'))return hide();go(p.i)});
  document.body.appendChild(toast);
  killT=setTimeout(hide,SHOW);
  return true;
 }
 function remind(){
  var c=cfg(),now=Date.now();
  if(!pend.length||!c.every||muted()||document.hidden||editing())return;
  if(toast||now-lastShown<FIRST)return;
  var fresh=pend.filter(function(p){return p.age>=FIRST&&told[p.i]!==p.since});
  var due=now-lastShown>=c.every*1000;
  var list=fresh.length?fresh:(due?pend.filter(function(p){return p.age>=FIRST}):[]);
  if(!list.length)return;
  var p=fresh.length?fresh[0]:list[turn++%list.length];
  if(show(p)){lastShown=now;told[p.i]=p.since}
 }
 function tick(){
  try{
   pend=compute();paint();
   if(toast){
    var r=toast.getBoundingClientRect(),id=pend.map(function(p){return p.i});
    if(!id.length||obstacles(r.top,r.bottom).some(function(o){return o[0]+4<r.right&&o[1]-4>r.left}))hide();
   }
   remind();
  }catch(e){console.warn('[pend]',e)}
 }
 function settings(){
  var old=E('bpwSet');if(old)old.remove();
  var c=cfg(),m=muted();
  function btn(k,v,label,on){return '<button type="button" data-k="'+k+'" data-v="'+v+'"'+(on?' class="on"':'')+'>'+label+'</button>'}
  var d=document.createElement('div');d.id='bpwSet';d.className='no-print';d.setAttribute('data-noar','1');
  d.innerHTML='<div class="w-box"><b>🔔 '+L('Ordini lasciati a metà','الطلبات غير المكتملة')+'</b>'
   +'<h4>'+L('Ricordami ogni','التذكير كل')+'</h4><div class="w-row">'+[[30,'30 s'],[60,'1 min'],[120,'2 min'],[300,'5 min'],[0,L('Mai','بدون')]].map(function(o){return btn('every',o[0],o[1],c.every===o[0])}).join('')+'</div>'
   +'<h4>'+L('Lampeggio del tab','شكل النبض')+'</h4><div class="w-row">'+[['strong',L('Forte','قوي')],['soft',L('Leggero','هادئ')],['off',L('Fermo','بدون')]].map(function(o){return btn('pulse',o[0],o[1],c.pulse===o[0])}).join('')+'</div>'
   +'<h4>'+(m?L('Silenziato ancora '+Math.ceil((c.muteUntil-Date.now())/60000)+' min','مكتوم لمدة '+Math.ceil((c.muteUntil-Date.now())/60000)+' د'):L('Silenzia avvisi','كتم التنبيه'))+'</h4><div class="w-row">'+btn('mute',10,'10 min')+btn('mute',30,'30 min')+btn('mute',0,L('Riattiva','إلغاء الكتم'),!m)+'</div>'
   +'<button type="button" class="w-close">'+L('Chiudi','إغلاق')+'</button></div>';
  d.addEventListener('click',function(e){
   e.stopPropagation();
   if(e.target===d||e.target.closest('.w-close'))return d.remove();
   var b=e.target.closest('[data-k]');if(!b)return;
   var k=b.getAttribute('data-k'),v=b.getAttribute('data-v'),n=cfg();
   if(k==='every')n.every=Number(v);else if(k==='pulse')n.pulse=v;else n.muteUntil=Number(v)?Date.now()+Number(v)*60000:0;
   save(n);hide();tick();settings();
  });
  document.body.appendChild(d);
 }
 function mountCard(){
  var g=document.querySelector('#settingsTab .bp-set-grid');if(!g||E('bpwCard'))return;
  var d=document.createElement('div');d.id='bpwCard';d.className='bp-set-card';d.setAttribute('data-noar','1');
  d.innerHTML='<div class="bp-set-head"><span class="bp-set-ico">🔔</span><h3>'+L('Ordini in sospeso','الطلبات المعلقة')+'</h3></div><p class="bp-set-desc">'+L('Avviso per i tab 1-4 non salvati.','تنبيه للمربعات 1 إلى 4 غير المحفوظة.')+'</p><button type="button" class="secondary">⚙️ '+L('Impostazioni','الإعدادات')+'</button>';
  d.querySelector('button').addEventListener('click',settings);
  g.appendChild(d);
 }
 /* il tab attivo conta come «lasciato» solo dopo 2 minuti senza tocchi sulla schermata ordine */
 ['pointerdown','input','keydown'].forEach(function(ev){document.addEventListener(ev,function(e){var n=E('newTab');if(n&&e.target&&n.contains(e.target))lastTouch=Date.now()},true)});
 window.bpPend={paint:paint,tick:tick,settings:settings,list:function(){return pend}};
 window.bpPendPaint=paint;
 setInterval(function(){tick();try{mountCard()}catch(e){}},1000);
})();
