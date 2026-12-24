
/* ===== uxQuick · scheda rapida: tocchi sulla piastrella → foto + ingredienti + extra veloci ===== */
(function(){
 var S=null,root=null;
 function $(s,r){return (r||document).querySelector(s);}
 function menuAll(){try{return getActiveMenu()||[];}catch(e){return [];}}
 function pic(p){var t=$('#bpmGrid .bpm-tile[data-id="'+p.id+'"] .bpm-bg img');if(t&&t.src)return t.src;try{var ph=window.bpPhotoSrc&&bpPhotoSrc(p);if(ph)return ph;}catch(e){}var n=String(p.name||'').toLowerCase().replace(/\s+/g,' ').trim();var u=window.BP_EMB&&window.BP_EMB[n];return u||p.image_url||'';}
 function ings(p){try{return parseIngredients(p.description)||[];}catch(e){return [];}}
 function quick(p){try{return bpNoteList(bpQkind(p.name,getProductKind(p)))||[];}catch(e){return [];}}
 var KEB=/kebab|kebap|d[oö]ner|berlinese|bidone/i;
 function recent(){var r=[];try{var os=(orders||[]).slice().sort(function(a,b){return new Date(b.created_at)-new Date(a.created_at);});for(var i=0;i<os.length&&r.length<600;i++){var its=itemsByOrder.get(os[i].id)||[];for(var j=0;j<its.length;j++){var n=splitProductAndMods(its[j].product_name).baseName.toLowerCase().trim();if(r.indexOf(n)<0)r.push(n);}}}catch(e){}return r;}
 function fam(p){var all=menuAll(),L=KEB.test(p.name+' '+(p.category||''))?all.filter(function(x){return KEB.test(x.name+' '+(x.category||''));}):all.filter(function(x){return x.category===p.category;});
  var rec=recent(),top=[],used={};
  for(var i=0;i<rec.length&&top.length<20;i++){for(var k=0;k<L.length;k++){if(!used[L[k].id]&&String(L[k].name).toLowerCase().trim()===rec[i]){used[L[k].id]=1;top.push(L[k]);break;}}}
  var rest=L.filter(function(x){return !used[x.id];}).sort(function(a,b){return String(a.name).localeCompare(String(b.name),'it');});
  return top.concat(rest);}
 function price(){var b=pkSizePrice(S.p,S.size),x=0;S.add.forEach(function(a){x+=ingPrice(a);});return Math.round((b+x)*100)/100;}
 function build(){
  if(root)return;root=document.createElement('div');root.id='qsRoot';root.className='qs-hide';
  root.innerHTML='<div class="qs-bd"></div><div class="qs-sh"><div id="qsBody"></div></div>';document.body.appendChild(root);
  $('.qs-bd',root).onclick=close;
  root.addEventListener('click',function(e){
   var t;
   if(e.target.closest('[data-x]'))return close();
   if(t=e.target.closest('[data-f]')){var p=menuAll().filter(function(x){return String(x.id)===t.getAttribute('data-f');})[0];if(p)open(p);return;}
   if(t=e.target.closest('[data-g1]')){var gp=S.p,gz=S.baby?'Baby':S.size,ga=Array.from(S.add),gr=Array.from(S.rem),gmode=t.getAttribute('data-g1');close();try{bp36.startGusti(gp,gmode,gz,ga,gr);}catch(er){}return;}
    if(t=e.target.closest('[data-bb]')){S.size='Normale';S.baby=!S.baby;return draw();}
    if(t=e.target.closest('[data-sz]')){S.size=t.getAttribute('data-sz');S.baby=false;return draw();}
   if(e.target.closest('[data-solo]')){try{bpSoloToggle(S.p.name,ings(S.p),S.rem);}catch(er){}return draw();}
   if(t=e.target.closest('[data-i]')){var v=t.getAttribute('data-i');remHas(v)?remDel(v):S.rem.add(v);return draw();}
   if(t=e.target.closest('[data-q]')){var q=t.getAttribute('data-q');S.add.has(q)?S.add.delete(q):S.add.add(q);return draw();}
   if(e.target.closest('[data-n]')){S.qty=Math.max(1,S.qty+Number(e.target.closest('[data-n]').getAttribute('data-n')));return draw();}
   if(t=e.target.closest('[data-ap]')){var cc=(S.sug||[])[Number(t.getAttribute('data-ap'))];if(cc){S.rem=new Set(cc.rem);S.add=new Set(cc.add);draw();}return;}
   if(t=e.target.closest('[data-xo]'))return openX(t.getAttribute('data-xo'));
   if(e.target.closest('[data-more]')){var id=S.p.id;close();var b=$('#bpmGrid .bpm-tile[data-id="'+id+'"] [data-c]');if(b)b.click();return;}
   if(e.target.closest('[data-ok]'))return addNow();
  });
 }
 function isPz(p){try{if(/calzon|focacc/i.test((p.category||'')+' '+(p.name||'')))return false;return getProductKind(p)==='pizza';}catch(e){return false;}}
  function chip(a,txt,on,extra){return '<button type="button" '+a+' class="qs-c'+(on?' on':'')+(extra||'')+'">'+txt+'</button>';}
 function remHas(g){var k=ingNorm(g),r=false;S.rem.forEach(function(x){if(ingNorm(x)===k)r=true;});return r;}
 function remDel(g){var k=ingNorm(g);Array.from(S.rem).forEach(function(x){if(ingNorm(x)===k)S.rem.delete(x);});}
 function normRem(bs){var m={};bs.forEach(function(g){m[ingNorm(g)]=g;});var out=new Set();S.rem.forEach(function(x){out.add(m[ingNorm(x)]||x);});S.rem=out;}
 function draw(first){
  var os=$('#qsBody .qs-fm'),sl=os?os.scrollLeft:0;
  var p=S.p,im=pic(p),fm=fam(p),bs=ings(p),qk=quick(p),mx=p.price_maxi!=null&&Number(p.price_maxi)>0;
  try{normRem(bs);}catch(e){}
  var h='<div class="qs-ph">'+(im?'<img src="'+im+'" alt="">':'<span>🍽️</span>')+'<button type="button" data-x class="qs-x">✕</button></div>';
  h+='<div class="qs-hd"><b>'+(S.edit?'✏️ ':'')+esc(p.name)+'</b>'+((mx||isPz(p))?'<span class="qs-sz">'+chip('data-sz="Normale"','Normale '+euro(p.price_normal),S.size==='Normale'&&!S.baby)+(isPz(p)?chip('data-bb="1"','👶 Baby '+euro(p.price_normal),!!S.baby):'')+(mx?chip('data-sz="Maxi"','XL '+euro(p.price_maxi),S.size==='Maxi'):'')+'</span>':'')+'</div>';
  if(bs.length)h+='<div class="qs-t">Ingredienti · المكونات <small>tocca per togliere</small></div><div class="qs-g">'+bs.map(function(g){return chip('data-i="'+esc(g)+'"',esc(g),!remHas(g),remHas(g)?' off':'');}).join('')+'</div>';
  var lineIng=bs.filter(function(g){return !S.rem.has(g);}).map(function(g){return esc(g);});S.add.forEach(function(a){lineIng.push('<b>+'+esc(a)+'</b>');});
  if(lineIng.length)h+='<div class="qs-il">'+lineIng.join(' · ')+'</div>';
  if(fm.length>1&&!S.edit)h+='<div class="qs-fm">'+fm.map(function(x){var i2=pic(x);return '<button type="button" data-f="'+esc(String(x.id))+'" class="qs-f'+(x.id===p.id?' on':'')+'">'+(i2?'<img src="'+i2+'" alt="">':'<i>🍽️</i>')+'<small>'+esc(x.name)+'</small></button>';}).join('')+'</div>';
  if(!S.edit&&isPz(p))h+='<div class="qs-g1"><span>🍕 Più gusti</span><button type="button" data-g1="mm">🌓 Metà</button><button type="button" data-g1="g3"><b>⅓</b> 3 gusti</button><button type="button" data-g1="g4"><b>¼</b> 4 gusti</button></div>';
   var sg=suggest(p);S.sug=sg.combos;
  if(sg.mods&&sg.mods.length)h+='<div class="qs-t">🔁 Spesso ordinato <small>impara da solo</small></div><div class="qs-g">'+sg.mods.map(function(m){return m.t==='+'?chip('data-q="'+esc(m.n)+'"','+'+esc(m.n)+' <small>×'+m.c+'</small>',S.add.has(m.n),' sg'):chip('data-i="'+esc(m.n)+'"','-'+esc(m.n)+' <small>×'+m.c+'</small>',remHas(m.n),' sg');}).join('')+'</div>';
  if(KEB.test(p.name+' '+(p.category||''))){var sk=null;try{sk=bpSoloKeepNow(p.name,bs,S.rem);}catch(e){}h+='<div class="qs-solo">'+bpSoloBtnHtml(sk!==null,sk||[])+'</div>';}
  /* ingredienti spostati sotto il titolo */
  var names=qk.map(function(q){return q[0];}),qm={};qk.forEach(function(q){qm[q[0]]=q;});S.add.forEach(function(a){if(names.indexOf(a)<0)names.push(a);});
  h+='<div class="qs-t">Extra · إضافات <small>scegli la categoria</small></div><div class="qs-cats">'+S.secs.map(function(sc){var n=cnt(sc.key);return '<button type="button" data-xo="'+esc(sc.key)+'" class="qs-cat'+(n?' on':'')+'">'+esc(sc.short)+(n?'<em>'+n+'</em>':'')+'</button>';}).join('')+'<button type="button" data-xo="pop" class="qs-cat">⭐ Top</button></div>';
  h+='<div class="qs-g">'+names.map(function(n){var q=qm[n],pr=q?Number(q[2]!=null?q[2]:ingPrice(n))||0:ingPrice(n);return chip('data-q="'+esc(n)+'"',(q?(q[1]||'➕'):'✓')+' '+esc(n)+(pr?' <small>+'+euro(pr)+'</small>':''),S.add.has(n),' ex');}).join('')+''+(S.edit?'':'<button type="button" data-more class="qs-c ex">⚙️ Altro…</button>')+'</div>';
  h+='<div class="qs-ft"><span class="qs-st"><button type="button" data-n="-1">−</button><b>'+S.qty+'</b><button type="button" data-n="1">＋</button></span><button type="button" data-ok class="qs-ok">'+(S.edit?'✓ Salva modifica · ':'Aggiungi · ')+euro(Math.round(price()*S.qty*100)/100)+'</button></div>';
  $('#qsBody').innerHTML=h;
  var ns=$('#qsBody .qs-fm');if(ns){var on=$('.qs-f.on',ns);ns.scrollLeft=(first&&on)?Math.max(0,on.offsetLeft-ns.clientWidth/2+on.offsetWidth/2):sl;}
 }


 /* apprendimento: ricorda le combinazioni scelte per ogni prodotto */
 var LK='bp_qs_learn_v1';
 function lget(){try{return JSON.parse(localStorage.getItem(LK)||'{}')||{};}catch(e){return {};}}
 function learn(p,rem,add){
  if(!rem.length&&!add.length)return;
  var L=lget(),k=String(p.id),o=L[k]=L[k]||{c:{},e:{}},sg=rem.slice().sort().join('|')+'#'+add.slice().sort().join('|');
  var c=o.c[sg]=o.c[sg]||{n:0,rem:rem.slice(),add:add.slice()};c.n++;
  add.forEach(function(x){o.e[x]=(o.e[x]||0)+1;});
  var ks=Object.keys(o.c);if(ks.length>14){ks.sort(function(x,y){return o.c[x].n-o.c[y].n;});delete o.c[ks[0]];}
  try{localStorage.setItem(LK,JSON.stringify(L));}catch(e){}
 }
 function suggest(p){
  var o=lget()[String(p.id)]||{c:{},e:{}},bs=[],known={};
  try{bs=ings(p).map(ingNorm);}catch(e){}
  try{getAllKnownIngredients().forEach(function(x){known[ingNorm(x)]=1;});}catch(e){}
  var clean=function(n){n=String(n||'').trim();return n&&n.length<=26&&!/[+\-\u2212#|]/.test(n)&&n.split(/\s+/).length<=3;};
  var cnt={};
  Object.keys(o.e||{}).forEach(function(n){if(o.e[n]>=2&&clean(n)&&known[ingNorm(n)])cnt['+'+n]=o.e[n];});
  Object.keys(o.c||{}).forEach(function(k){var c=o.c[k];(c.rem||[]).forEach(function(n){if(clean(n)&&bs.indexOf(ingNorm(n))>=0)cnt['-'+n]=(cnt['-'+n]||0)+c.n;});});
  var mods=Object.keys(cnt).filter(function(k){return cnt[k]>=2;}).sort(function(x,y){return cnt[y]-cnt[x];}).slice(0,4).map(function(k){return {t:k.charAt(0),n:k.slice(1),c:cnt[k]};});
  return {combos:[],ex:[],mods:mods};
 }
 function getSecs(){try{return ingSections(getProductKind(S.p),ingUnique(getAllKnownIngredients()))||[];}catch(e){return [];}}
 function cnt(k){var n=0;S.add.forEach(function(a){if(ingGroup(a)===k)n++;});return n;}
 function addNow(){
  try{learn(S.p,Array.from(S.rem),Array.from(S.add));}catch(er){}
  try{
   var old=S.edit?cart.get(S.edit):null;
   if(S.edit)cart.delete(S.edit);
   var before=new Set(cart.keys());
   if(S.baby&&S.size!=='Maxi')bpSsAddItem({p:S.p,size:'Normale',qty:S.qty,rem:Array.from(S.rem),add:Array.from(S.add),baby:true});else ssCartAdd(S.p,S.size,S.qty,Array.from(S.rem),Array.from(S.add));
   if(old){ /* mantiene nota e Menu +3 della riga modificata */
    var nk=null;cart.forEach(function(v,k){if(!nk&&String(v.menu_id)===String(S.p.id)&&v.size===(S.size==='Maxi'&&S.p.price_maxi?'Maxi':'Normale')&&JSON.stringify(v.removedIngs)===JSON.stringify(Array.from(S.rem))&&JSON.stringify(v.addedIngs)===JSON.stringify(Array.from(S.add)))nk=k;});
    var ne=nk&&cart.get(nk);
    if(ne){if(old.itemNote&&!ne.itemNote)ne.itemNote=old.itemNote;if(old.menu&&!ne.menu&&typeof window.bpToggleMenu==='function'){try{window.bpToggleMenu(nk);}catch(e2){}}if(old.drink&&window.bpSetDrink&&bpMenuLike(ne)){try{bpSetDrink(cart.has(nk)?nk:nk+'~m',old.drink,true);}catch(e3){}}}
   }
   renderCart();
  }catch(er){console.warn(er);}
  try{navigator.vibrate&&navigator.vibrate(14);}catch(er){}
  try{bpFlash((S.edit?'✏️ ':'✅ ')+S.p.name+(S.qty>1?' ×'+S.qty:''));}catch(er){}
  closeX();close();
 }
 var xr=null;
 function xItems(){
  var q=S.xq,secs=S.secs,out=[];
  if(q){secs.forEach(function(sc){sc.items.forEach(function(i){if(ssIngQMatch(i,q))out.push(i);});});return out;}
  if(S.xt==='pop'){var pop=(PKG_POP[getProductKind(S.p)]||PKG_POP.altro).map(ingNorm);secs.forEach(function(sc){sc.items.forEach(function(i){if(pop.indexOf(ingNorm(i))>=0)out.push(i);});});return out.sort(function(a,b){return pop.indexOf(ingNorm(a))-pop.indexOf(ingNorm(b));});}
  var sc=secs.filter(function(x){return x.key===S.xt;})[0];return sc?sc.items:[];
 }
 function drawX(){
  var tabs='<button type="button" data-xt="pop" class="qs-cat'+(!S.xq&&S.xt==='pop'?' cur':'')+'">⭐ Top</button>'+S.secs.map(function(sc){var n=cnt(sc.key);return '<button type="button" data-xt="'+esc(sc.key)+'" class="qs-cat'+(!S.xq&&S.xt===sc.key?' cur':'')+(n?' on':'')+'">'+esc(sc.short)+(n?'<em>'+n+'</em>':'')+'</button>';}).join('');
  $('#qsXtabs').innerHTML=tabs;
  var sel=Array.from(S.add),tot=0;sel.forEach(function(a){tot+=ingPrice(a);});
  $('#qsXsel').innerHTML=sel.length?sel.map(function(a){return '<button type="button" data-xrm="'+esc(a)+'" class="qs-c on">'+esc(a)+' ✕</button>';}).join(''):'<small>Tocca per aggiungere · اضغط للإضافة</small>';
  var g=$('#qsXgrid'),st=g.scrollTop;
  g.innerHTML=xItems().map(function(n){var pr=ingPrice(n),on=S.add.has(n);return '<button type="button" data-xi="'+esc(n)+'" class="qs-xc'+(on?' on':'')+'"><span class="qs-xi">'+(window.bpPh?bpPh(n,window.bpQIcon?bpQIcon(n):ingIcon(n)):(window.bpQIcon?bpQIcon(n):ingIcon(n)))+'</span><b>'+esc(n)+'</b>'+(pr?'<small>+'+euro(pr)+'</small>':'')+(on?'<i>✓</i>':'')+'</button>';}).join('')||'<p class="qs-em">—</p>';
  g.scrollTop=st;try{if(window.bpPhHydrate)bpPhHydrate(g);}catch(e){}
  $('#qsXft').innerHTML='<button type="button" data-xdone class="qs-back">↩ Fatto'+(sel.length?' · '+sel.length:'')+'</button><button type="button" data-xadd class="qs-ok">'+(S.edit?'✓ Salva modifica · ':'Aggiungi · ')+euro(Math.round(price()*S.qty*100)/100)+'</button>';
 }
 function buildX(){
  if(xr)return;xr=document.createElement('div');xr.id='qsXRoot';xr.className='qs-hide';
  xr.innerHTML='<div class="qs-bd"></div><div class="qs-sh qs-xs"><div class="qs-xh"><b id="qsXT"></b><input id="qsXq" type="search" placeholder="Cerca extra · ابحث" autocomplete="off"><button type="button" data-xclose class="qs-x2">✕</button></div><div id="qsXtabs" class="qs-tabs"></div><div id="qsXsel" class="qs-sel"></div><div id="qsXgrid" class="qs-xg"></div><div id="qsXft" class="qs-ft"></div></div>';
  document.body.appendChild(xr);
  $('.qs-bd',xr).onclick=closeX;
  $('#qsXq').oninput=function(){S.xq=this.value.trim();drawX();};
  xr.addEventListener('click',function(e){var t;
   if(e.target.closest('[data-xclose]')||e.target.closest('[data-xdone]'))return closeX();
   if(e.target.closest('[data-xadd]'))return addNow();
   if(t=e.target.closest('[data-xt]')){S.xt=t.getAttribute('data-xt');S.xq='';$('#qsXq').value='';return drawX();}
   if(t=e.target.closest('[data-xrm]')){S.add.delete(t.getAttribute('data-xrm'));return drawX();}
   if(t=e.target.closest('[data-xi]')){var n=t.getAttribute('data-xi');S.add.has(n)?S.add.delete(n):S.add.add(n);try{navigator.vibrate&&navigator.vibrate(8);}catch(er){}return drawX();}
  });
 }
 function openX(tab){buildX();S.xt=tab||'pop';S.xq='';$('#qsXq').value='';$('#qsXT').textContent='➕ '+S.p.name;drawX();xr.className='';}
 function closeX(){if(xr)xr.className='qs-hide';if(root&&!root.classList.contains('qs-hide'))draw();}
 function open(p,line){build();S={p:p,size:'Normale',qty:1,rem:new Set(),add:new Set(),xt:'pop',xq:''};
  if(line&&line.key&&line.it){var it=line.it;S.edit=line.key;S.size=it.size==='Maxi'?'Maxi':'Normale';S.baby=/baby/i.test(String(it.size||''));S.qty=Math.max(1,Number(it.qty)||1);S.rem=new Set(it.removedIngs||[]);S.add=new Set(it.addedIngs||[]);}
  S.secs=getSecs();draw(true);root.className='';document.body.classList.add('qs-lock');}
 function editLine(key){
  var it=cart.get(key);if(!it)return false;
  var p=menuAll().filter(function(x){return String(x.id)===String(it.menu_id);})[0];if(!p)return false;
  if(!ings(p).length&&!quick(p).length)return false;
  open(p,{key:key,it:it});return true;
 }
 function close(){if(root)root.className='qs-hide';if(xr)xr.className='qs-hide';document.body.classList.remove('qs-lock');}
 document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('#bpmGrid .bpm-tile');if(!t||document.documentElement.classList.contains('bp-sorting'))return;
  if(!(function(){try{return localStorage.getItem('bp_lp_legacy')==='1';}catch(e){return false;}})())return; /* v118: la scheda rapida si apre dal carrello */
  if(e.target.closest('.bpm-act')||e.target.closest('.bpm-grip')||!e.target.closest('.bpm-main'))return;
  var p=menuAll().filter(function(x){return String(x.id)===t.getAttribute('data-id');})[0];if(!p)return;
  if(!ings(p).length&&!quick(p).length)return; /* bibite ecc.: aggiunta diretta come prima */
  e.stopPropagation();e.preventDefault();open(p);
 },true);
 window.bpQS={open:open,edit:editLine,close:close,state:function(){return S;},price:function(){return S?price():0;},tog:function(n){if(!S)return;S.add.has(n)?S.add.delete(n):S.add.add(n);draw();}};
})();
