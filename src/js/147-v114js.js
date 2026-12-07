
/* ===== v114 · Fase 2: finestra Famiglie (foto + prezzi, un tocco aggiunge) + pannello ingredienti ===== */
(function(){
 var root=null,F={cat:null,q:''};
 function $(s,r){return (r||document).querySelector(s);}
 function menuAll(){try{return getActiveMenu()||[];}catch(e){return [];}}
 function catOf(p){return p.category||'Menu';}
 var CR=[[/pizz/,'#d92d20'],[/panin|kebab|burger/,'#f79009'],[/piadin|wrap/,'#ca8504'],[/bibit|bevand|drink|acqua|cola|pepsi|birr|vino/,'#1570ef'],[/dolc|dessert|gelat|tiramis/,'#d444a0'],[/insal/,'#16b364'],[/frit|antipast|stuzz|contorn/,'#7a5af8'],[/calzon|focacc/,'#b54708']];
 function colorOf(cat){try{var u=window.bpCatColor&&window.bpCatColor(cat);if(u)return u;}catch(e){}var c=(cat||'').toLowerCase();for(var i=0;i<CR.length;i++)if(CR[i][0].test(c))return CR[i][1];var h=0;for(var j=0;j<c.length;j++)h=(h*31+c.charCodeAt(j))%360;return 'hsl('+h+',60%,42%)';}
 function fams(){var seen=[],all=menuAll();all.forEach(function(p){var c=catOf(p);if(seen.indexOf(c)<0)seen.push(c);});
  try{seen.sort(function(a,b){return catRank(a)-catRank(b)||a.localeCompare(b,'it');});}catch(e){}return seen;}
 function pic(p){var t=$('#bpmGrid .bpm-tile[data-id="'+p.id+'"] .bpm-bg img');if(t&&t.src)return t.src;
  var n=String(p.name||'').toLowerCase().replace(/\s+/g,' ').trim();var u=window.BP_EMB&&window.BP_EMB[n];return u||p.image_url||'';}
 function icon(c){try{return catIcon(c);}catch(e){return '🍽️';}}
 function plainKey(p,sz){return p.id+'-'+sz+'-base';}
 function qty(p){try{return qtyInCart(p);}catch(e){return 0;}}
 function cartTot(){var n=0,t=0;try{cart.forEach(function(it){n+=it.qty;t+=it.price*it.qty;});}catch(e){}return {n:n,t:Math.round(t*100)/100};}
 function build(){
  if(root)return;root=document.createElement('div');root.id='fwRoot';root.className='fw-hide';
  root.innerHTML='<div class="fw-bd"></div><div class="fw-sh"><div class="fw-hd"><input id="fwQ" type="search" placeholder="Cerca · ابحث" autocomplete="off"><button type="button" class="fw-x" data-fx>✕</button></div><div class="fw-tabs" id="fwTabs"></div><div class="fw-gw" id="fwGW"><div class="fw-g" id="fwG"></div></div><div class="fw-ft" id="fwFt"></div></div>';
  document.body.appendChild(root);
  $('.fw-bd',root).onclick=close;
  $('#fwQ').oninput=function(){F.q=this.value.trim().toLowerCase();draw();};
  var lp=null,fired=false,sx=0,sy=0;
  root.addEventListener('pointerdown',function(e){var c=e.target.closest('.fw-c');if(!c||e.target.closest('button'))return;fired=false;sx=e.clientX;sy=e.clientY;
   clearTimeout(lp);lp=setTimeout(function(){fired=true;var p=find(c.getAttribute('data-id'));if(p&&window.bpQS){try{navigator.vibrate&&navigator.vibrate(20);}catch(_){}bpQS.open(p);}},480);});
  ['pointerup','pointercancel','pointerleave'].forEach(function(t){root.addEventListener(t,function(){clearTimeout(lp);});});
  root.addEventListener('pointermove',function(e){if(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10)clearTimeout(lp);});
  root.addEventListener('contextmenu',function(e){if(e.target.closest('.fw-c'))e.preventDefault();});
  root.addEventListener('click',function(e){var t;
   if(e.target.closest('[data-fx]')||e.target.closest('[data-done]'))return close();
   if(t=e.target.closest('[data-tab]')){F.cat=t.getAttribute('data-tab');F.q='';$('#fwQ').value='';return draw();}
   if(t=e.target.closest('[data-minus]')){e.stopPropagation();return minus(find(t.getAttribute('data-minus')));}
   if(t=e.target.closest('[data-xl]')){e.stopPropagation();return add(find(t.getAttribute('data-xl')),'Maxi');}
   if(t=e.target.closest('.fw-c')){if(fired){fired=false;return;}return add(find(t.getAttribute('data-id')),'Normale');}
  });
 }
 function find(id){return menuAll().filter(function(x){return String(x.id)===String(id);})[0];}
 function add(p,sz){if(!p)return;
  try{ssCartAdd(p,sz,1,[],[]);renderCart();}catch(e){console.warn(e);}
  try{navigator.vibrate&&navigator.vibrate(12);}catch(_){}
  draw();
 }
 function minus(p){if(!p)return;var hit=null;
  try{cart.forEach(function(it,k){if(!hit&&String(it.menu_id)===String(p.id)&&!(it.removedIngs&&it.removedIngs.length)&&!(it.addedIngs&&it.addedIngs.length))hit=k;});
   if(!hit)cart.forEach(function(it,k){if(!hit&&String(it.menu_id)===String(p.id))hit=k;});
   if(hit){var it=cart.get(hit);it.qty--;if(it.qty<=0)cart.delete(hit);renderCart();}}catch(e){console.warn(e);}
  draw();
 }
 function draw(){
  if(!root||root.classList.contains('fw-hide'))return;
  var all=menuAll(),fs=fams();if(!F.cat||fs.indexOf(F.cat)<0)F.cat=fs[0];
  $('#fwTabs').innerHTML=fs.map(function(c){var n=all.filter(function(p){return catOf(p)===c;}).length;return '<button type="button" data-tab="'+esc(c)+'" class="fw-tab'+(!F.q&&F.cat===c?' on':'')+'">'+icon(c)+' '+esc(window.bpCN?window.bpCN(c):c)+'<small>'+n+'</small></button>';}).join('');
  var list=F.q?all.filter(function(p){return (String(p.name)+' '+String(p.description||'')).toLowerCase().indexOf(F.q)>=0;}):all.filter(function(p){return catOf(p)===F.cat;});
  var g=$('#fwG'),gw=$('#fwGW'),st=gw.scrollTop;
  g.innerHTML=list.length?list.map(function(p){var im=pic(p),n=qty(p),mx=p.price_maxi!=null&&Number(p.price_maxi)>0,id=esc(String(p.id));
   return '<div class="fw-c'+(n?' has':'')+'" data-id="'+id+'" style="--cc:'+((window.bpProdBg&&window.bpProdBg(p))||colorOf(catOf(p)))+'"><div class="fw-ph">'+(im?'<img src="'+im+'" alt="" loading="lazy" decoding="async">':'<span>'+icon(catOf(p))+'</span>')+'</div>'+(n?'<span class="fw-n">'+n+'</span><button type="button" class="fw-m" data-minus="'+id+'">−</button>':'')+'<div class="fw-pl"><span class="fw-pr">'+euro(p.price_normal)+'</span><div class="fw-nm">'+esc(p.name)+'</div>'+(mx?'<button type="button" class="fw-xl" data-xl="'+id+'">XL '+euro(p.price_maxi)+'</button>':'')+'</div></div>';}).join(''):'<div class="fw-em">🔎</div>';
  gw.scrollTop=st;
  var T=cartTot();
  $('#fwFt').innerHTML='<div class="fw-tot">🛒 '+T.n+' · '+euro(T.t)+'<small>Tocca = aggiungi · tieni premuto = ingredienti · اضغط = إضافة · مطوّلاً = مكونات</small></div><button type="button" class="fw-ok" data-done>✔ Fatto</button>';
 }
 function open(cat){build();if(cat&&fams().indexOf(cat)>=0)F.cat=cat;F.q='';$('#fwQ').value='';root.className='';document.body.classList.add('qs-lock');draw();}
 function close(){if(root)root.className='fw-hide';document.body.classList.remove('qs-lock');}
 window.bpFam={open:open,close:close};

 /* aggiorna la finestra quando cambia il carrello */
 bpCartAfter(function(){try{draw();}catch(e){}});

 /* bottone 🗂️ accanto alla ricerca + pressione lunga su una categoria */
 setInterval(function(){
  var top=$('#bpMenu .bpm-top');
  if(top&&!document.getElementById('bpmFamBtn')){var b=document.createElement('button');b.type='button';b.id='bpmFamBtn';b.className='bpm-ib';b.title='Famiglie · العائلات';b.textContent='🗂️';
   b.onclick=function(e){e.preventDefault();var on=$('#bpmCats .bpm-chip.on');var c=on?on.getAttribute('data-cat'):null;open(c&&c.indexOf('__')!==0?c:null);};
   var s=top.querySelector('.bpm-search');if(s&&s.nextSibling)top.insertBefore(b,s.nextSibling);else top.appendChild(b);}
 },900);
 (function(){var lp=null,hit=false;
  document.addEventListener('pointerdown',function(e){var c=e.target.closest&&e.target.closest('#bpmCats .bpm-chip');if(!c)return;hit=false;clearTimeout(lp);
   if(!(function(){try{return localStorage.getItem('bp_lp_legacy')==='1';}catch(e){return false;}})())return; /* v118: usa il pulsante 🗂️ */
   lp=setTimeout(function(){hit=true;var k=c.getAttribute('data-cat');try{navigator.vibrate&&navigator.vibrate(20);}catch(_){}open(k&&k.indexOf('__')!==0?k:null);},520);},true);
  ['pointerup','pointercancel','pointermove'].forEach(function(t){document.addEventListener(t,function(){clearTimeout(lp);},true);});
  document.addEventListener('click',function(e){if(hit&&e.target.closest&&e.target.closest('#bpmCats .bpm-chip')){hit=false;e.stopPropagation();e.preventDefault();}},true);
 })();

 /* pressione lunga su una piastrella del menu = apre il pannello ingredienti (anche per prodotti senza ingredienti) */
 (function(){var lp=null,fired=false,sx=0,sy=0;
  document.addEventListener('pointerdown',function(e){var t=e.target.closest&&e.target.closest('#bpmGrid .bpm-tile');if(!t||e.target.closest('.bpm-act')||e.target.closest('.bpm-grip'))return;
   if(!(function(){try{return localStorage.getItem('bp_lp_legacy')==='1';}catch(e){return false;}})())return; /* v118: niente pressione lunga sul menu */
   if(document.documentElement.classList.contains('bp-sorting'))return;fired=false;sx=e.clientX;sy=e.clientY;clearTimeout(lp);
   lp=setTimeout(function(){var p=find(t.getAttribute('data-id'));if(p&&window.bpQS){fired=true;try{navigator.vibrate&&navigator.vibrate(20);}catch(_){}bpQS.open(p);}},480);},true);
  document.addEventListener('pointermove',function(e){if(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10)clearTimeout(lp);},true);
  ['pointerup','pointercancel'].forEach(function(t){document.addEventListener(t,function(){clearTimeout(lp);},true);});
  document.addEventListener('click',function(e){if(fired&&e.target.closest&&e.target.closest('#bpmGrid .bpm-tile')){fired=false;e.stopPropagation();e.preventDefault();}},true);
 })();

 /* v119 · pressione lunga sul NOME (testo sotto la foto) = scheda rapida di modifica; tocco normale su foto/piastrella = aggiunta diretta */
 (function(){var lp=null,fired=false,sx=0,sy=0;
  var NM='#bpmGrid .bpm-tile .bpm-main b';
  function isName(el){return !!(el&&el.closest&&el.closest(NM));}
  document.addEventListener('pointerdown',function(e){
   fired=false;clearTimeout(lp);
   if(document.documentElement.classList.contains('bp-sorting'))return;
   var t=e.target.closest&&e.target.closest('#bpmGrid .bpm-tile');if(!t)return;
   if(e.target.closest('.bpm-act,.bpm-grip,button,input,select,textarea'))return;
   if(e.pointerType==='mouse'&&e.button!==0)return;
   sx=e.clientX;sy=e.clientY;
   lp=setTimeout(function(){lp=null;var p=find(t.getAttribute('data-id'));if(p&&window.bpQS){fired=true;try{navigator.vibrate&&navigator.vibrate(30);}catch(_){}
    try{document.dispatchEvent(new Event('pointercancel'));}catch(_){} /* annulla il trascinamento verso il carrello */
    bpQS.open(p);}},650);},true);
  document.addEventListener('pointermove',function(e){if(lp&&(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10)){clearTimeout(lp);lp=null;}},true);
  ['pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,function(){clearTimeout(lp);lp=null;},true);});
  document.addEventListener('contextmenu',function(e){if(e.target.closest&&e.target.closest('#bpmGrid .bpm-tile'))e.preventDefault();},true);
  document.addEventListener('dragstart',function(e){if(e.target.closest&&e.target.closest('#bpmGrid .bpm-tile'))e.preventDefault();},true);
  document.addEventListener('click',function(e){if(fired&&e.target.closest&&e.target.closest('#bpmGrid .bpm-tile')){fired=false;e.stopPropagation();e.preventDefault();}},true);
 })();

 /* pannello ingredienti: riga prezzo live + suggerimenti con foto */
 var lastTot=null;
 function decorate(){
  var body=document.getElementById('qsBody');if(!body||!window.bpQS)return;var S=bpQS.state();if(!S||!S.p)return;
  var hd=body.querySelector('.qs-hd');if(!hd||body.querySelector('.qs-live'))return;
  var p=S.p,base=pkSizePrice(p,S.size),ex=0;S.add.forEach(function(a){ex+=ingPrice(a);});ex=Math.round(ex*100)/100;
  var tot=Math.round((base+ex)*100)/100,tt=Math.round(tot*S.qty*100)/100;
  var live=document.createElement('div');live.className='qs-live';
  live.innerHTML='<span>'+euro(base)+(ex?' <span class="pl">+ '+euro(ex)+'</span>':'')+(S.rem.size?' <span class="mi">− '+S.rem.size+' ingr.</span>':'')+(S.qty>1?' × '+S.qty:'')+'</span><span class="tt'+(lastTot!==null&&lastTot!==tt?' pulse':'')+'">= '+euro(tt)+'</span>';
  lastTot=tt;
  var anchor=body.querySelector('.qs-fm')||hd;anchor.parentNode.insertBefore(live,anchor.nextSibling);
  /* ingredienti base con foto (stessa piastrella dei suggeriti): tocca = togli / rimetti */
  try{
   var tI=Array.prototype.filter.call(body.querySelectorAll('.qs-t'),function(x){return /^Ingredienti/.test(x.textContent||'');})[0];
   var gI=tI&&tI.nextElementSibling;
   if(gI&&gI.classList.contains('qs-g')){
    var bsn=Array.prototype.map.call(gI.querySelectorAll('[data-i]'),function(c){return c.getAttribute('data-i');});
    if(bsn.length){
     var remK=[];S.rem.forEach(function(x){remK.push(ingNorm(x));});
     var gp=document.createElement('div');gp.className='qs-ipg';
     gp.innerHTML=bsn.map(function(n){
      var off=remK.indexOf(ingNorm(n))>=0,ic='';
      try{ic=window.bpPh?bpPh(n,window.bpQIcon?bpQIcon(n):ingIcon(n)):(window.bpQIcon?bpQIcon(n):ingIcon(n));}catch(e){ic='🍽️';}
      return '<button type="button" class="qs-ip'+(off?' off':'')+'" data-i="'+esc(n)+'"><span class="ic">'+ic+'</span><b>'+esc(n)+'</b><i>'+(off?'✕':'✓')+'</i></button>';
     }).join('');
     gI.parentNode.replaceChild(gp,gI);
     try{if(window.bpPhHydrate)bpPhHydrate(gp);}catch(e){}
    }
   }
  }catch(eI){console.warn('[qs] ingredienti con foto',eI);}
  /* suggerimenti con foto */
  var kind='altro';try{kind=getProductKind(p);}catch(e){}
  var names=[];try{var sg=JSON.parse(localStorage.getItem('bp_qs_learn_v1')||'{}')[String(p.id)];if(sg&&sg.e)Object.keys(sg.e).sort(function(a,b){return sg.e[b]-sg.e[a];}).forEach(function(n){if(names.indexOf(n)<0)names.push(n);});}catch(e){}
  try{(PKG_POP[kind]||[]).forEach(function(n){if(names.indexOf(n)<0)names.push(n);});}catch(e){}
  S.add.forEach(function(a){if(names.indexOf(a)<0)names.unshift(a);});
  var base0=[];try{base0=parseIngredients(p.description).map(function(x){return ingNorm(x);});}catch(e){}
  names=names.filter(function(n){return base0.indexOf(ingNorm(n))<0||S.add.has(n);}).slice(0,10);
  try{var _sn=window.bpSmartSuggest&&window.bpSmartSuggest(p,S);if(_sn)names=_sn;}catch(e){}
  if(!names.length)return;
  var strip=document.createElement('div');strip.innerHTML='<div class="qs-t">⭐ Suggeriti · مقترحات <small>tocca per aggiungere</small></div><div class="qs-sgp">'+names.map(function(n){var pr=0;try{pr=ingPrice(n);}catch(e){}var on=S.add.has(n);var ic='';try{ic=window.bpPh?bpPh(n,window.bpQIcon?bpQIcon(n):ingIcon(n)):(window.bpQIcon?bpQIcon(n):ingIcon(n));}catch(e){ic='➕';}
   return '<button type="button" class="qs-sp'+(on?' on':'')+'" data-sgp="'+esc(n)+'"><span class="ic">'+ic+'</span><b>'+esc(n)+'</b>'+(pr?'<small>+'+euro(pr)+'</small>':'<small>gratis</small>')+(on?'<i>✓</i>':'')+'</button>';}).join('')+'</div>';
  live.parentNode.insertBefore(strip,live.nextSibling);
  try{if(window.bpPhHydrate)bpPhHydrate(strip);}catch(e){}
 }
 function hook(){
  var b=document.getElementById('qsBody');if(!b){setTimeout(hook,700);return;}
  new MutationObserver(function(){decorate();}).observe(b,{childList:true});
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('#qsRoot .qs-sp');if(!t)return;e.stopPropagation();bpQS.tog(t.getAttribute('data-sgp'));try{navigator.vibrate&&navigator.vibrate(8);}catch(_){}},true);
  var qr=document.getElementById('qsRoot');if(qr)new MutationObserver(function(){if(qr.classList.contains('qs-hide'))lastTot=null;}).observe(qr,{attributes:true,attributeFilter:['class']});
  decorate();
 }
 /* #qsBody viene creato al primo open(): aspetta che compaia */
 var w=setInterval(function(){if(document.getElementById('qsBody')){clearInterval(w);hook();}},500);
})();
