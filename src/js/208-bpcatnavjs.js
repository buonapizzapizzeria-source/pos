
(function(){ try{
 var LSK_LAST='bpc_last', LSK_REC='bpc_recent';
 var restored=false, ready=false;
 function $(s,r){ return (r||document).querySelector(s); }
 function mobile(){ return window.matchMedia && window.matchMedia('(max-width:899px)').matches; }
 function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
 function lsSet(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
 function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }


 /* ---------- أيقونة مخصصة ومختلفة لكل قسم (حسب الاسم) ---------- */
 var ICONS=[[/pizz/,'🍕'],[/calzon/,'🥟'],[/panzerott/,'🥠'],[/burger|hamburg/,'🍔'],[/piadin/,'🫓'],[/panin|toast|tramezz/,'🥪'],[/kebab|kebap|gyros|shawarma/,'🥙'],[/falafel/,'🧆'],[/^\s*men[uù]/,'🍱'],[/fritt|patatin|crocch/,'🍟'],[/snack|stuzzic/,'🍿'],[/antipast/,'🧀'],[/insalat/,'🥗'],[/vaschett|box|asporto|take/,'🥡'],[/dolc|dessert|nutella|torta/,'🍰'],[/gelat/,'🍨'],[/birr/,'🍺'],[/^vin|\bvin[oi]\b/,'🍷'],[/caff|cappucc/,'☕'],[/bibit|bevand|drink|acqua|lattin/,'🥤'],[/pasta|primi|lasagn/,'🍝'],[/carne|grigli/,'🥩'],[/pesce|mare/,'🐟'],[/pollo/,'🍗'],[/salse|sauce/,'🫙'],[/extra|aggiunt/,'➕'],[/offert|promo|menu/,'🏷️'],[/bambin|kids/,'🧒']];
 function iconFor(name){ var s=String(name||'').toLowerCase(); for(var i=0;i<ICONS.length;i++) if(ICONS[i][0].test(s)) return ICONS[i][1]; return '🍴'; }
 try{ if(typeof catIcon==='function') catIcon=function(c){ return iconFor(c); }; }catch(e){}
 function fixIcons(){
  var bar=$('#bpmCats'); if(!bar) return;
  Array.prototype.forEach.call(bar.querySelectorAll('.bpm-chip[data-cat]'),function(el){
   var k=el.getAttribute('data-cat'); if(k==='__top'||k==='__all') return;
   var e=$('.e',el), ic=iconFor(k); if(e && e.textContent!==ic) e.textContent=ic;
  });
 }


 /* ---------- صورة طبيعية تمثّل كل قسم (من صور المنتجات نفسها) ---------- */
 var PREF=[[/pizz/,/margherita/],[/calzon/,/calzoformag|calzone|prosciutto/],[/panin/,/kebab/],[/kebab|piadin/,/kebab/],[/burger/,/burger|hamburg/],[/fritt|patatin/,/patatine/],[/dolc/,/nutella|tiramis/],[/bibit|bevand/,/coca|cola/],[/snack/,/mozzarell|panzer/]];
 var PHC={sig:'',m:{}};
 function menuAll(){ try{ if(typeof getActiveMenu==='function') return getActiveMenu()||[]; }catch(e){} return []; }
 function photoOf(p){ try{ return window.bpPhotoSrc?(window.bpPhotoSrc(p)||''):''; }catch(e){ return ''; } }
 function repPhoto(cat){
  try{ if(window.bpDrawOn&&window.bpDrawOn()&&window.bpDrawCat) return window.bpDrawCat(cat, menuAll().filter(function(p){ return (p.category||'Menu')===cat; }).map(function(p){ return p.name; }).join(' ')); }catch(e){}
  var all=menuAll(), sig=all.length+'|'+(window.bpPhotoSrc?1:0);
  if(PHC.sig!==sig) PHC={sig:sig,m:{}};
  var c=PHC.m[cat], now=Date.now();
  if(c && (c.v || now-c.t<3000)) return c.v;
  var s=String(cat).toLowerCase(), items=all.filter(function(p){ return (p.category||'Menu')===cat; }), out='';
  for(var i=0;i<PREF.length&&!out;i++){ if(PREF[i][0].test(s)){ for(var j=0;j<items.length;j++){ if(PREF[i][1].test(String(items[j].name||'').toLowerCase())){ out=photoOf(items[j]); if(out) break; } } } }
  if(!out){ for(var k=0;k<items.length;k++){ out=photoOf(items[k]); if(out) break; } }
  PHC.m[cat]={v:out,t:now}; return out;
 }
 function cssUrl(u){ return 'url("'+String(u).replace(/"/g,'%22')+'")'; }
 function fixPhotos(){
  var bar=$('#bpmCats'); if(!bar) return;
  Array.prototype.forEach.call(bar.querySelectorAll('.bpm-chip[data-cat],.bpm-chip[data-gusti]'),function(el){
   var k=el.hasAttribute('data-gusti')?'__gusti':el.getAttribute('data-cat'); if(!k) return;
   var u=repPhoto(k);
   if(u){ if(el.getAttribute('data-bpc-ph')!==u){ el.setAttribute('data-bpc-ph',u); el.style.setProperty('--bpc-img',cssUrl(u)); el.classList.add('bpc-ph'); } }
   else if(el.getAttribute('data-bpc-ph')){ el.removeAttribute('data-bpc-ph'); el.style.removeProperty('--bpc-img'); el.classList.remove('bpc-ph'); }
  });
 }

 /* يقرأ الأقسام من الشريط الأصلي (هو المصدر الوحيد) */
 function chips(){
  var bar=$('#bpmCats'); if(!bar) return [];
  fixIcons(); fixPhotos();
  return Array.prototype.slice.call(bar.children).map(function(el){
   var gusti=el.hasAttribute('data-gusti');
   var key=gusti?'__gusti':el.getAttribute('data-cat'); if(!key) return null;
   var e=$('.e',el), cnt=$('i',el), name='';
   Array.prototype.forEach.call(el.childNodes,function(n){ if(n.nodeType===3) name+=n.nodeValue; });
   name=name.trim();
   if(key==='__top') name='Top';
   if(gusti) name='Metà';
   return {key:key,el:el,gusti:gusti,emoji:e?e.textContent:'',name:name,count:cnt?cnt.textContent:'',
           on:el.classList.contains('on'),cc:el.style.getPropertyValue('--cc')||'',ph:el.getAttribute('data-bpc-ph')||''};
  }).filter(Boolean);
 }
 function cur(list){ list=list||chips(); for(var i=0;i<list.length;i++) if(list[i].on && !list[i].gusti) return list[i]; return null; }
 function pick(key){
  var c=chips().filter(function(x){ return x.key===key; })[0]; if(!c) return;
  c.el.click();
 }

 /* ---------- آخر الأقسام + تذكّر القسم ---------- */
 function remember(key){
  if(!key||key==='__gusti') return;
  lsSet(LSK_LAST,key);
  var r=[]; try{ r=JSON.parse(lsGet(LSK_REC)||'[]'); }catch(e){ r=[]; }
  r=[key].concat(r.filter(function(k){ return k!==key; })).slice(0,5);
  lsSet(LSK_REC,JSON.stringify(r));
 }
 document.addEventListener('click',function(e){
  var t=e.target&&e.target.closest&&e.target.closest('#bpmCats [data-cat]'); if(t) remember(t.getAttribute('data-cat'));
 },true);

 /* ---------- زر القسم (موبايل) ---------- */
 function dockMq(){ return window.matchMedia && window.matchMedia('(min-width:900px) and (min-height:601px)').matches; }
 /* على التابلت: عمود الأقسام يتنقل تحت #newTab عشان ياخد طول الشاشة؛ على الموبايل يرجع مكانه */
 function place(){
  var cats=$('#bpmCats'), nt=$('#newTab'), menu=$('#bpMenu'); if(!cats||!nt||!menu) return;
  var all=document.querySelectorAll('#bpmCats');
  if(all.length>1){ Array.prototype.forEach.call(all,function(x){ if(x!==cats && x.parentNode===nt) x.remove(); }); cats=menu.querySelector('#bpmCats')||cats; }
  var want=dockMq();
  if(want && cats.parentNode!==nt) nt.insertBefore(cats,nt.firstChild);
  else if(!want && cats.parentNode!==menu){ var tp=$('.bpm-top',menu); menu.insertBefore(cats,tp?tp.nextSibling:menu.firstChild); }
  document.documentElement.classList.toggle('bpc-dock',want && cats.parentNode===nt);
 }
 function ensureBar(){
  place();
  var menu=$('#bpMenu'), cats=$('#bpmCats'); if(!menu||!cats) return false;
  var tp=$('.bpm-top',menu), bar=$('#bpcBar'), at=tp?tp.nextSibling:menu.firstChild;
  if(!bar){
   bar=document.createElement('div'); bar.id='bpcBar';
   bar.innerHTML='<button type="button" class="bpc-main" id="bpcOpen"><span class="e"></span><b></b><i></i><em>▾</em></button>'+
    '<button type="button" class="bpc-q" id="bpcFav" title="Top · المفضلة"><span class="e">⭐</span></button>'+
    '<button type="button" class="bpc-q gold" id="bpcHalf"><b>½</b><span class="e">🍕</span>Metà</button>';
   menu.insertBefore(bar,at);
   $('#bpcOpen').onclick=openSheet;
   $('#bpcFav').onclick=function(){ pick('__top'); };
   $('#bpcHalf').onclick=function(){ pick('__gusti'); };
  } else if(bar.parentNode!==menu || (tp && tp.nextElementSibling!==bar)){ menu.insertBefore(bar,at); }
  if(!cats.__bpc){ cats.__bpc=1; new MutationObserver(sync).observe(cats,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']}); }
  sync(); return true;
 }
 function sync(){
  var bar=$('#bpcBar'); if(!bar) return;
  var list=chips(), c=cur(list), main=$('#bpcOpen');
  list.forEach(function(x){ var t=(x.key==='__top'?'Top · المفضلة':x.name); if(x.el.title!==t) x.el.title=t; });
  if(c){
   var me=$('.e',main); me.textContent=c.ph?'':c.emoji; me.classList.toggle('ph',!!c.ph); if(c.ph) me.style.setProperty('--bpc-img',cssUrl(c.ph)); else me.style.removeProperty('--bpc-img');
   $('b',main).textContent=(c.key==='__top'?'Top · ⭐':c.name); $('i',main).textContent=c.count;
   if(c.cc) main.style.setProperty('--cc',c.cc); else main.style.removeProperty('--cc');
  } else { var me2=$('.e',main); me2.classList.remove('ph'); me2.textContent='🔍'; $('b',main).textContent='Ricerca'; $('i',main).textContent=''; main.style.removeProperty('--cc'); }
  $('#bpcFav').classList.toggle('on',!!(c&&c.key==='__top'));
  if(!restored && list.length>2){ restored=true; var last=lsGet(LSK_LAST);
   if(last && last!=='__top' && !(c&&c.key===last) && list.some(function(x){ return x.key===last; })) setTimeout(function(){ pick(last); },0); }
 }

 /* ---------- الشاشة السفلية ---------- */
 function ensureSheet(){
  var s=$('#bpcSheet'); if(s) return s;
  s=document.createElement('div'); s.id='bpcSheet';
  s.innerHTML='<div class="bpc-back"></div><div class="bpc-panel"><div class="bpc-grab"></div><div class="bpc-head"><b>Categorie · الأقسام</b><button type="button" class="bpc-x">✕</button></div><div class="bpc-sub" id="bpcSubRec" hidden>Recenti · آخر استخدام</div><div class="bpc-rec" id="bpcRec"></div><div class="bpc-grid" id="bpcGrid"></div></div>';
  document.body.appendChild(s);
  s.querySelector('.bpc-back').onclick=closeSheet; s.querySelector('.bpc-x').onclick=closeSheet;
  s.addEventListener('click',function(e){
   var t=e.target.closest&&e.target.closest('[data-k]'); if(!t) return;
   var k=t.getAttribute('data-k'); closeSheet(); setTimeout(function(){ pick(k); },30);
  });
  return s;
 }
 function openSheet(){
  var s=ensureSheet(), list=chips(), c=cur(list);
  var order=list.filter(function(x){ return !x.gusti; });
  var gi=list.filter(function(x){ return x.gusti; })[0];
  var tiles=[]; order.forEach(function(x,i){ tiles.push(x); if(i===1&&gi) tiles.push(gi); });
  $('#bpcGrid',s).innerHTML=tiles.map(function(x){
   if(x.gusti) return '<button type="button" class="bpc-t gold" data-k="__gusti"><b>½</b><span class="e">🍕</span>Metà</button>';
   return '<button type="button" class="bpc-t'+(c&&c.key===x.key?' on':'')+'" data-k="'+esc(x.key)+'"'+(x.cc?' style="--cc:'+esc(x.cc)+'"':'')+'><span class="e">'+esc(x.emoji)+'</span><span class="bpc-n">'+esc(x.key==='__top'?'Top ⭐':x.name)+'</span><i>'+esc(x.count)+'</i></button>';
  }).join('');
  Array.prototype.forEach.call($('#bpcGrid',s).querySelectorAll('.bpc-t[data-k]'),function(t){ var x=order.filter(function(o){ return o.key===t.getAttribute('data-k'); })[0]; if(x&&x.ph){ t.classList.add('ph'); t.style.setProperty('--bpc-img',cssUrl(x.ph)); } });
  var rec=[]; try{ rec=JSON.parse(lsGet(LSK_REC)||'[]'); }catch(e){ rec=[]; }
  var rl=rec.map(function(k){ return order.filter(function(x){ return x.key===k; })[0]; }).filter(function(x){ return x&&!(c&&c.key===x.key); }).slice(0,4);
  $('#bpcRec',s).innerHTML=rl.map(function(x){ return '<button type="button" data-k="'+esc(x.key)+'"'+(x.cc?' style="--cc:'+esc(x.cc)+'"':'')+'><span>'+esc(x.emoji)+'</span>'+esc(x.key==='__top'?'Top':x.name)+'</button>'; }).join('');
  $('#bpcSubRec',s).hidden=!rl.length;
  s.classList.add('open'); $('#bpcGrid',s).scrollTop=0;
 }
 function closeSheet(){ var s=$('#bpcSheet'); if(s) s.classList.remove('open'); }
 document.addEventListener('keydown',function(e){ if(e.key==='Escape') closeSheet(); });
 window.addEventListener('resize',function(){ if(!mobile()) closeSheet(); place(); });

 /* ---------- سحب الأصناف يمين/شمال لتغيير القسم (موبايل) ---------- */
 var sx=0,sy=0,st=0,sw=false;
 document.addEventListener('touchstart',function(e){
  sw=false; if(!mobile()||e.touches.length!==1) return;
  if(!(e.target.closest&&e.target.closest('#bpmGrid'))||document.documentElement.classList.contains('bp-sorting')) return;
  sw=true; sx=e.touches[0].clientX; sy=e.touches[0].clientY; st=Date.now();
 },{passive:true});
 document.addEventListener('touchend',function(e){
  if(!sw) return; sw=false;
  var t=e.changedTouches[0], dx=t.clientX-sx, dy=t.clientY-sy;
  if(Math.abs(dx)<80||Math.abs(dy)>Math.abs(dx)*0.5||Date.now()-st>700) return;
  var list=chips().filter(function(x){ return !x.gusti; }), c=cur(list); if(!c) return;
  var i=list.indexOf(c), n=dx<0?i+1:i-1; if(n<0||n>=list.length) return;
  list[n].el.click();
 },{passive:true});

 setInterval(ensureBar,700); ensureBar();
}catch(err){ console.error('[bp] catnav',err); } })();
