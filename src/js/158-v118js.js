
/* ===== v118 · Fase 4: preferenze cliente, apprendimento condiviso, scorciatoie di ricerca ===== */
(function(){
 'use strict';
 function E(id){return document.getElementById(id);}
 function fold(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
 function flash(m,bad){try{bpFlash(m,bad);}catch(e){}}
 function isMgr(){try{return BP_ROLE==='manager';}catch(e){return false;}}
 function stable(o){if(Array.isArray(o))return '['+o.map(stable).join(',')+']';if(o&&typeof o==='object')return '{'+Object.keys(o).sort().map(function(k){return JSON.stringify(k)+':'+stable(o[k]);}).join(',')+'}';return JSON.stringify(o);}

 /* ---------- archivio condiviso su Supabase (tabella bp36_data) ---------- */
 var SQL="-- Fase 4: preferenze clienti, apprendimento, scorciatoie (condivisi tra dispositivi)\ncreate table if not exists bp36_data (key text primary key, data jsonb not null default '{}', updated_at timestamptz default now());\nalter table bp36_data enable row level security;\ndrop policy if exists \"bp_p4_all\" on bp36_data;\ncreate policy \"bp_p4_all\" on bp36_data for all to authenticated using (key in ('cust_prefs','qs_learn','search_shortcuts')) with check (key in ('cust_prefs','qs_learn','search_shortcuts'));\ndo $$ begin alter publication supabase_realtime add table bp36_data; exception when others then null; end $$;";
 var DBST='wait';
 function mkStore(key,ls,merge,onChange){
  var busy=false,again=false,t=null,lastW=0,hist=[],pauseUntil=0;
  function canWrite(){var n=Date.now();if(n<pauseUntil||n-lastW<60000)return false;hist=hist.filter(function(x){return n-x<3600000;});if(hist.length>=20){pauseUntil=n+3600000;try{console.warn('[bp36 sync] troppe scritture su '+key+': pausa 1 ora');}catch(e){}return false;}return true;}
  function raw(){try{var r=JSON.parse(localStorage.getItem(ls)||'{}');return r&&typeof r==='object'?r:{};}catch(e){return {};}}
  function save(r){try{localStorage.setItem(ls,JSON.stringify(r));}catch(e){}}
  async function sync(){
   if(typeof sb==='undefined'||!sb)return;
   if(busy){again=true;return;}busy=true;
   try{
    var r=await sb.from('bp36_data').select('data').eq('key',key);
    if(r.error){DBST='off';return;}
    var remote=(r.data&&r.data[0]&&r.data[0].data&&r.data[0].data.map)||{},local=raw(),m=merge(local,remote);
    if(stable(m)!==stable(local)){save(m);if(onChange)onChange();}
    if(stable(m)!==stable(remote)&&!(key==='cust_prefs'&&/^(kitchen|driver)$/.test(String(window.BP_ROLE||'')))){if(!canWrite()){later(65000);return;}var w=await sb.from('bp36_data').upsert({key:key,data:{map:m},updated_at:new Date().toISOString()});lastW=Date.now();hist.push(lastW);if(w.error){DBST='off';return;}}
    DBST='on';
   }catch(e){DBST='off';}
   finally{busy=false;if(again){again=false;sync();}}
  }
  function later(ms){clearTimeout(t);t=setTimeout(sync,ms||1500);}
  return {raw:raw,save:save,sync:sync,later:later};
 }
 function mergeU(a,b){var m={},cut=Date.now()-60*864e5;
  new Set(Object.keys(a||{}).concat(Object.keys(b||{}))).forEach(function(k){var x=a&&a[k],y=b&&b[k];var w=!x?y:!y?x:((y.u||0)>(x.u||0)?y:x);if(!w)return;if(w.v==null&&(w.u||0)<cut)return;m[k]=w;});return m;}
 function mergeLearn(a,b){var m={};
  new Set(Object.keys(a||{}).concat(Object.keys(b||{}))).forEach(function(pid){
   var x=(a&&a[pid])||{c:{},e:{}},y=(b&&b[pid])||{c:{},e:{}},o={c:{},e:{}};
   [x,y].forEach(function(z){
    Object.keys(z.c||{}).forEach(function(sg){var c=z.c[sg];if(!o.c[sg])o.c[sg]={n:c.n||0,rem:(c.rem||[]).slice(),add:(c.add||[]).slice()};else{o.c[sg].n=Math.max(o.c[sg].n,c.n||0);o.c[sg].rem=o.c[sg].rem.concat(c.rem||[]);o.c[sg].add=o.c[sg].add.concat(c.add||[]);}});
    Object.keys(z.e||{}).forEach(function(n){o.e[n]=Math.max(o.e[n]||0,z.e[n]||0);});
   });
   function U(a){var t={};(a||[]).forEach(function(x){t[JSON.stringify(x)]=x;});return Object.keys(t).sort().slice(0,30).map(function(k){return t[k];});}
   Object.keys(o.c).forEach(function(sg){o.c[sg].rem=U(o.c[sg].rem);o.c[sg].add=U(o.c[sg].add);});
   var ks=Object.keys(o.c);if(ks.length>14){ks.sort(function(p,q){return (o.c[p].n-o.c[q].n)||(p<q?-1:p>q?1:0);});ks.slice(0,ks.length-14).forEach(function(k){delete o.c[k];});}
   m[pid]=o;});return m;}
 var PF=mkStore('cust_prefs','bp_cust_prefs_v1',mergeU,function(){paint(true);});
 var SC=mkStore('search_shortcuts','bp_search_sc_v1',mergeU,null);
 var LR=mkStore('qs_learn2','bp_qs_learn_v1',mergeLearn,null);
 var iv=setInterval(function(){if(typeof sb!=='undefined'&&sb){clearInterval(iv);
  PF.sync();SC.sync();LR.sync();
  ['cust_prefs','search_shortcuts','qs_learn2'].forEach(function(k,i){try{sb.channel('bp-p4-'+k).on('postgres_changes',{event:'*',schema:'public',table:'bp36_data',filter:'key=eq.'+k},function(p){var S0=[PF,SC,LR][i];try{var d=p&&p.new&&p.new.data&&p.new.data.map;if(d&&stable(d)===stable(S0.raw()))return;}catch(e){}S0.later(4000+Math.floor(Math.random()*4000));}).subscribe();}catch(e){}});}},1500);
 document.addEventListener('visibilitychange',function(){if(!document.hidden){PF.sync();SC.sync();LR.sync();}});
 setInterval(function(){LR.sync();},300000);

 /* ---------- 1) PREFERENZE CLIENTE ---------- */
 function keys(){
  var ph='',nm='';try{ph=normalizePhoneKey(E('phone').value);}catch(e){}nm=fold(E('customer')&&E('customer').value);
  var out=[];if(ph&&ph.length>=6)out.push('p:'+ph);if(nm.length>=3)out.push('n:'+nm);return out;
 }
 function recFor(){var r=PF.raw(),ks=keys();for(var i=0;i<ks.length;i++){var x=r[ks[i]];if(x&&x.v)return {k:ks[i],v:x.v};}return null;}
 function custLabel(){return (E('customer')&&E('customer').value.trim())||(E('phone')&&E('phone').value.trim())||'';}
 function setRec(k,v){var r=PF.raw();r[k]={v:v,u:Date.now()};PF.save(r);PF.later();}
 /* suggerimenti dallo storico: ingredienti tolti spesso */
 function history(){
  var ks=keys();if(!ks.length)return [];
  var ph=(ks.filter(function(x){return x[0]==='p';})[0]||'').slice(2),nm=(ks.filter(function(x){return x[0]==='n';})[0]||'').slice(2),n=0,cnt={};
  try{(orders||[]).forEach(function(o){
   if(normStatus(o.status)==='Annullato')return;
   var op='';try{op=normalizePhoneKey(o.phone);}catch(e){}
   if(!((ph&&op===ph)||(nm&&fold(o.customer_name)===nm)))return;
   n++;var seen={};
   (itemsByOrder.get(o.id)||[]).forEach(function(i){try{if(bpIsSvc(i.product_name))return;splitProductAndMods(i.product_name).mods.forEach(function(m){m=String(m).trim();var x=/^senza\s+(.+)/i.exec(m);if(x){var f=fold(x[1]);if(f&&!seen[f]){seen[f]=x[1].trim();cnt[f]=(cnt[f]||{n:0,l:x[1].trim()});cnt[f].n++;}}});}catch(e){}});
  });}catch(e){}
  var have=((recFor()||{v:{rem:[]}}).v.rem||[]).map(fold);
  return Object.keys(cnt).filter(function(f){return have.indexOf(f)<0&&(cnt[f].n>=3||(n<=3&&cnt[f].n>=2));}).sort(function(a,b){return cnt[b].n-cnt[a].n;}).slice(0,3).map(function(f){return {l:cnt[f].l,n:cnt[f].n};});
 }
 function needApply(rec){
  if(!rec||!rec.v.rem||!rec.v.rem.length)return false;var yes=false;
  try{cart.forEach(function(v){if(yes)return;var base=parseIngredients(v.baseDesc||''),rem=(v.removedIngs||[]).map(fold);rec.v.rem.forEach(function(p){var f=fold(p);base.forEach(function(b){var fb=fold(b);if((fb===f||fb.indexOf(f)>=0)&&rem.indexOf(fb)<0)yes=true;});});});}catch(e){}
  return yes;
 }
 function applyEntry(v,pf){
  if(!pf||!pf.rem||!pf.rem.length||!v||v.__pa)return false;v.__pa=1;
  var base=parseIngredients(v.baseDesc||''),adds=(v.addedIngs||[]).map(fold),rem=(v.removedIngs||[]).slice(),before=rem.length;
  pf.rem.forEach(function(p){var f=fold(p);base.forEach(function(b){var fb=fold(b);if((fb===f||fb.indexOf(f)>=0)&&adds.indexOf(fb)<0&&rem.map(fold).indexOf(fb)<0)rem.push(b);});});
  if(rem.length!==before){v.removedIngs=rem;return true;}return false;
 }
 function applyAll(){var rec=recFor();if(!rec)return;var n=0;try{cart.forEach(function(v){v.__pa=0;if(applyEntry(v,rec.v))n++;});}catch(e){}try{renderCart();}catch(e){}flash(n?'⭐ Preferenze applicate · '+n:'⭐ Niente da cambiare');}
 /* ogni nuova riga del carrello riceve le preferenze del cliente */
 var _set=cart.set;
 cart.set=function(k,v){
  try{if(v&&typeof v==='object'&&!window.__noPref&&!v.__pa&&!this.has(k)){var rec=recFor();if(rec&&applyEntry(v,rec.v)){flash('⭐ '+(rec.v.rem||[]).slice(0,2).join(', ')+' · preferenza cliente');}}}catch(e){}
  return _set.call(this,k,v);
 };
 var lastSig='';
 function row(){var b=E('customerLastOrderBanner');if(!b||!b.parentNode)return null;var r=E('bpPref');if(!r){r=document.createElement('div');r.id='bpPref';b.parentNode.insertBefore(r,b);
   r.addEventListener('click',function(e){var t;
    if(e.target.closest('[data-ad]'))return openSheet();
    if(t=e.target.closest('[data-rm]')){var rec=recFor();if(rec){var f=t.getAttribute('data-rm');var v={rem:(rec.v.rem||[]).filter(function(x){return fold(x)!==f;}),note:rec.v.note||'',name:rec.v.name||''};setRec(rec.k,v.rem.length||v.note?v:null);paint(true);}return;}
    if(t=e.target.closest('[data-sg]')){var l=t.getAttribute('data-sg'),rc=recFor(),k=rc?rc.k:keys()[0];var cur=rc?rc.v:{rem:[],note:'',name:custLabel()};if(k){cur.rem=(cur.rem||[]).concat([l]);setRec(k,cur);paint(true);flash('⭐ Salvato: senza '+l);}return;}
    if(e.target.closest('[data-nt]')){var rn=recFor();if(rn&&rn.v.note){var n=E('notes');if(n&&n.value.indexOf(rn.v.note)<0){n.value=(n.value?n.value+' · ':'')+rn.v.note;n.dispatchEvent(new Event('input',{bubbles:true}));flash('📝 Nota aggiunta');}}return;}
    if(e.target.closest('[data-ap]'))return applyAll();
   });}
  return r;}
 function paint(force){
  var r=row();if(!r)return;var ks=keys();
  if(!ks.length){if(r.style.display!=='none'){r.style.display='none';r.innerHTML='';}lastSig='';return;}
  var rec=recFor(),hs=history(),sg=stable([rec&&rec.v,hs,needApply(rec),ks]);
  if(!force&&sg===lastSig)return;lastSig=sg;r.style.display='flex';
  var h='<span class="pf-t">⭐ Preferenze</span>';
  if(rec){(rec.v.rem||[]).forEach(function(x){h+='<button type="button" class="pf-c" data-rm="'+esc(fold(x))+'">🚫 '+esc(x)+' ✕</button>';});if(rec.v.note)h+='<button type="button" class="pf-n" data-nt>📝 '+esc(rec.v.note)+'</button>';}
  hs.forEach(function(x){h+='<button type="button" class="pf-s" data-sg="'+esc(x.l)+'">💡 spesso senza '+esc(x.l)+' ×'+x.n+' · salva</button>';});
  if(needApply(rec))h+='<button type="button" class="pf-p" data-ap>↻ Applica al carrello</button>';
  h+='<button type="button" class="pf-a" data-ad title="Aggiungi preferenza · تفضيل">＋</button>';
  r.innerHTML=h;
 }
 /* scheda di modifica */
 var sh=null,sel=null,shKey=null;
 function openSheet(){
  var ks=keys();if(!ks.length){flash('Scrivi prima telefono o nome · اكتب الهاتف أو الاسم',true);return;}
  var rec=recFor();shKey=rec?rec.k:ks[0];sel=new Set(rec&&rec.v.rem||[]);
  if(!sh){sh=document.createElement('div');sh.id='bpPfSh';sh.className='hide';sh.innerHTML='<div class="pf-bd"></div><div class="pf-box"></div>';document.body.appendChild(sh);
   sh.addEventListener('click',function(e){var t;
    if(e.target.classList.contains('pf-bd')||e.target.closest('[data-x]'))return closeSheet();
    if(t=e.target.closest('[data-i]')){var n=t.getAttribute('data-i');sel.has(n)?sel.delete(n):sel.add(n);return drawSheet();}
    if(e.target.closest('[data-ok]')){var note=(sh.querySelector('textarea').value||'').trim(),rem=Array.from(sel);setRec(shKey,(rem.length||note)?{rem:rem,note:note,name:custLabel()}:null);closeSheet();paint(true);flash('⭐ Preferenze salvate');return;}
    if(e.target.closest('[data-sql]')){try{navigator.clipboard.writeText(SQL);flash('SQL copiato · اتنسخ');}catch(er){}}
   });
   sh.addEventListener('input',function(e){if(e.target.type==='search')drawSheet(true);});}
  sh.querySelector('.pf-box').innerHTML='<h3>⭐ Preferenze · <span id="pfWho"></span></h3><input type="search" placeholder="Cerca ingrediente · ابحث" autocomplete="off"><div class="pf-g" id="pfG"></div><textarea rows="2" placeholder="Nota fissa (es. citofono, scala...) · ملاحظة ثابتة">'+esc(rec&&rec.v.note||'')+'</textarea><div class="pf-ft"><button type="button" data-x>✕ Chiudi</button><button type="button" class="ok" data-ok>✔ Salva</button></div><div class="pf-st" id="pfSt"></div>';
  sh.querySelector('#pfWho').textContent=custLabel();sh.className='';drawSheet();
 }
 function drawSheet(keep){
  var q=fold(sh.querySelector('input[type=search]').value),all=[];
  try{all=getAllKnownIngredients().slice();}catch(e){}
  Array.from(sel).forEach(function(x){if(!all.some(function(a){return fold(a)===fold(x);}))all.push(x);});
  all.sort(function(a,b){var sa=sel.has(a)?0:1,sb2=sel.has(b)?0:1;return sa-sb2||String(a).localeCompare(String(b),'it');});
  var g=sh.querySelector('#pfG');g.innerHTML=all.filter(function(a){return !q||fold(a).indexOf(q)>=0;}).slice(0,120).map(function(a){return '<button type="button" data-i="'+esc(a)+'" class="'+(sel.has(a)?'on':'')+'">'+(sel.has(a)?'🚫 ':'')+esc(a)+'</button>';}).join('')||'<span style="opacity:.6">—</span>';
  sh.querySelector('#pfSt').innerHTML=DBST==='on'?'☁️ condivise con tutti i dispositivi':DBST==='off'?'⚠️ solo su questo dispositivo · <a href="#" data-sql onclick="return false">copia SQL</a>':'⏳ connessione...';
 }
 function closeSheet(){if(sh)sh.className='hide';}
 ['phone','customer'].forEach(function(id){document.addEventListener('input',function(e){if(e.target&&e.target.id===id)setTimeout(function(){paint();},250);},true);});
 setInterval(function(){paint();},1500);

 /* ---------- 2) APPRENDIMENTO: storico ordini + condivisione tra dispositivi ---------- */
 var seedSig='';
 function seed(){
  try{
   if(!orders||!orders.length||typeof getActiveMenu!=='function')return;
   var sg=orders.length+':'+orders[0].id+':'+orders[orders.length-1].id;if(sg===seedSig)return;seedSig=sg;
   var by={};getActiveMenu().forEach(function(p){by[fold(p.name)]=p;});
   var hist={};
   orders.forEach(function(o){if(normStatus(o.status)==='Annullato')return;
    (itemsByOrder.get(o.id)||[]).forEach(function(i){try{
     if(bpIsSvc(i.product_name))return;var pr=splitPMR(i.product_name),p=by[fold(pr.baseName)];if(!p)return;
     var isM=false;try{isM=!!bpIsMenu(pr);}catch(e){}var skipB=isM?1:0,skipP=isM?1:0,rem=[],add=[];
     pr.mods.forEach(function(m){m=String(m).trim();if(!m||/^nota:/i.test(m)||/^baby$/i.test(m))return;
      var x=/^senza\s+(.+)/i.exec(m);if(x){rem.push(x[1].trim());return;}
      var a=m.replace(/^\+\s*/,'').trim();if(!a)return;
      if(skipB>0&&fold(a)==='bibita'){skipB--;return;}if(skipP>0&&fold(a)==='patatine'){skipP--;return;}add.push(a);});
     if(!rem.length&&!add.length)return;
     var h=hist[p.id]=hist[p.id]||{c:{},e:{}},sgn=rem.slice().sort().join('|')+'#'+add.slice().sort().join('|');
     var c=h.c[sgn]=h.c[sgn]||{n:0,rem:rem.slice(),add:add.slice()};c.n++;add.forEach(function(a){h.e[a]=(h.e[a]||0)+1;});
    }catch(e){}});});
   var local=LR.raw(),m=mergeLearn(local,hist);
   if(stable(m)!==stable(local)){LR.save(m);LR.later();}
  }catch(e){console.warn(e);}
 }
 setInterval(seed,8000);

 /* ---------- 3) SCORCIATOIE DI RICERCA (es. bk -> Bidone Kebab) ---------- */
 var STOP={e:1,di:1,del:1,al:1,la:1,il:1,con:1,alla:1,de:1,da:1};
 function menuNames(){try{return getActiveMenu().map(function(p){return p.name;});}catch(e){return [];}}
 function autoMap(){
  var names=menuNames(),ini={},fl=names.map(fold);
  names.forEach(function(n){var w=fold(n).split(' ').filter(function(x){return x&&!STOP[x];});if(w.length<2)return;var a=w.map(function(x){return x[0];}).join('');if(a.length<2)return;(ini[a]=ini[a]||[]).push(n);});
  var out={};Object.keys(ini).forEach(function(a){if(ini[a].length!==1)return;if(fl.some(function(f){return f.indexOf(a)===0;}))return;out[a]=ini[a][0];});return out;
 }
 function scMap(){var out=autoMap(),r=SC.raw();Object.keys(r).forEach(function(a){if(r[a]&&r[a].v)out[a]=r[a].v;else delete out[a];});return out;}
 var conv=false,tm=null;
 document.addEventListener('input',function(e){
  var t=e.target;if(!t||t.id!=='bpmQ'||conv)return;clearTimeout(tm);
  tm=setTimeout(function(){var v=fold(t.value).replace(/ /g,'');if(v.length<2||v.length>6)return;var map=scMap(),hit=map[v];if(!hit)return;
   conv=true;t.value=hit;try{t.dispatchEvent(new Event('input',{bubbles:true}));}catch(er){}conv=false;flash('⌨️ '+v+' → '+hit);},350);
 },true);
 /* Invio: se resta un solo risultato, aprilo/aggiungilo subito */
 document.addEventListener('keydown',function(e){
  var t=e.target;if(!t||t.id!=='bpmQ'||e.key!=='Enter')return;
  var tiles=document.querySelectorAll('#bpmGrid .bpm-tile[data-id]');if(tiles.length!==1)return;
  var b=tiles[0].querySelector('.bpm-main');if(b){e.preventDefault();b.click();try{t.value='';t.dispatchEvent(new Event('input',{bubbles:true}));}catch(er){}}
 },true);
 /* pulsante ⌨️ nella scheda rapida: imposta la scorciatoia del prodotto (solo responsabile) */
 function decorate(){
  var body=E('qsBody');if(!body||!window.bpQS)return;var S=bpQS.state();if(!S||!S.p)return;
  var hd=body.querySelector('.qs-hd');if(!hd||hd.querySelector('.qs-sc'))return;
  var map=scMap(),cur=Object.keys(map).filter(function(a){return map[a]===S.p.name;})[0]||'';
  var b=document.createElement('button');b.type='button';b.className='qs-sc';b.textContent='⌨️ '+(cur||'+');b.title='Scorciatoia di ricerca · اختصار البحث';
  b.onclick=function(ev){ev.stopPropagation();
   if(!isMgr()){flash(cur?'⌨️ Scrivi «'+cur+'» nella ricerca':'Solo il responsabile imposta le scorciatoie · للمدير فقط',!cur);return;}
   var v=prompt('Scorciatoia per «'+S.p.name+'» (2-6 lettere, vuoto = rimuovi):',cur);if(v===null)return;
   v=fold(v).replace(/ /g,'');var r=SC.raw(),now=Date.now();
   Object.keys(r).forEach(function(a){if(r[a]&&r[a].v===S.p.name)r[a]={v:null,u:now};});
   if(v){if(v.length<2||v.length>6){flash('2-6 lettere',true);return;}r[v]={v:S.p.name,u:now};}
   SC.save(r);SC.later();b.textContent='⌨️ '+(v||'+');flash(v?'⌨️ '+v+' → '+S.p.name:'Scorciatoia rimossa');};
  hd.appendChild(b);
 }
 var w=setInterval(function(){var b=E('qsBody');if(b){clearInterval(w);new MutationObserver(decorate).observe(b,{childList:true});decorate();}},600);
 window.bpP4={prefs:PF,shortcuts:SC,learn:LR,sql:SQL,seed:seed};
})();
