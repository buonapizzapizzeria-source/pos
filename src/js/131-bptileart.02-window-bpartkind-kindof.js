window.bpArtKind=kindOf;
window.bpArtSvg=function(p){
 U=0;D=[];
 var k=kindOf(p),s=nz((p.name||'')+' '+(p.description||'')+' '+(p.category||'')),rnd=R(H(s)),body='',th=THEME[k]||THEME.burger,back;
 if(k==='drink'){var dc=/coca zero|monster/.test(s)?['#3a3a44','#0e0e12']:/coca|cola/.test(s)?['#c42a2a','#3a0a0a']:/fanta/.test(s)?['#f08a1c','#4a1f05']:/sprite/.test(s)?['#1fa24f','#06280f']:/limone|sprite/.test(s)?['#e6b800','#3a2c00']:/pesca/.test(s)?['#f08a5a','#401a0a']:/birra/.test(s)?['#d98a1c','#2f1a04']:['#2f6fe0','#0a1c52'];back=bg(dc[0],dc[1],'',rnd).replace('<rect width="400" height="400"','<rect x="-300" y="-300" width="1000" height="1000"');}
 else back=bg(th[0],th[1],th[2],rnd);
 if(k==='pizza')body=pizzaBody(s,rnd,128);
 else if(k==='calzone')body=calzoneBody(s,rnd);
 else if(k==='burger')body=burgerBody(s,rnd);
 else if(k==='panino')body=panBody(s,rnd);
 else if(k==='piadina')body=piaBody(s,rnd,nz(p.name));
 else if(k==='fritto')body=fryBody(s,rnd);
 else if(k==='drink')body=drinkBody(s,rnd);
 else if(k==='dolce')body=dolceBody(s,rnd);
 else if(k==='vasc')body=vascBody(s,rnd,nz(p.name));
 else if(k==='combo'){
  var m=/pizza/.test(s)?grp(pizzaBody(s,rnd,128),.72,146,182):/piadin/.test(s)?grp(piaBody(s,rnd,nz(p.name)),.74,146,196):/panin|kebab|hot ?dog|falafel/.test(s)?grp(panBody(s,rnd),.7,146,200):grp(burgerBody(s,rnd),.7,146,196);
  body=m+grp(fryBody('patatine fritte',R(7)),.5,288,150)+grp(canBody('#e11d1d','#8f0e0e','#fff'),.46,306,268);
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="42 36 316 316" preserveAspectRatio="'+(k==='drink'?'xMidYMid meet':'xMidYMid slice')+'"><defs><filter id="bl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>'+D.join('')+'</defs>'+back+body+'</svg>';
};
})();


(function(){try{
if(window.__bpTA)return;window.__bpTA=1;
var $=function(s,r){return(r||document).querySelector(s);},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s));};
function okUrl(u){return typeof u==='string'&&/^https:\/\/[^\s"'<>`]+$/.test(u);}
var ART={},CUS={},URLC={},PEND={};
/* ---- 1) رسم المنتج (يتولّد على الجهاز نفسه: صفر إنترنت وصفر Supabase) ---- */
var PZQ=[],PZB=false,PZT=null;
function pizzaJob(k,p){PZQ.push([k,p]);if(PZB)return;PZB=true;(function next(){var j=PZQ.shift();if(!j){PZB=false;clearTimeout(PZT);PZT=setTimeout(function(){decorate(true);},120);return;}
 try{var cv=window.bpPizzaCanvas({name:j[1].name,description:j[1].description,category:j[1].category},440),o=document.createElement('canvas');o.width=o.height=480;var x=o.getContext('2d'),g=x.createRadialGradient(240,190,20,240,240,380);g.addColorStop(0,'#9a6538');g.addColorStop(1,'#2e1c0e');x.fillStyle=g;x.fillRect(0,0,480,480);x.strokeStyle='rgba(0,0,0,.16)';x.lineWidth=3;[115,240,365].forEach(function(y){x.beginPath();x.moveTo(0,y);x.lineTo(480,y);x.stroke();});x.drawImage(cv,36,4,408,408);
  o.toBlob(function(b){if(b){ART[j[0]]=URL.createObjectURL(b);}setTimeout(next,(window.__bpSB&&window.__bpSB())?400:60);},'image/jpeg',.74);}catch(e){setTimeout(next,(window.__bpSB&&window.__bpSB())?400:60);}})();}
function artUrl(p){return '';}
/* ---- 2) كاش الصور على الجهاز (IndexedDB) ---- */
var DBP=null;
function db(){return DBP||(DBP=new Promise(function(res,rej){try{var r=indexedDB.open('bp_prodimg',1);r.onupgradeneeded=function(){r.result.createObjectStore('p');};r.onsuccess=function(){res(r.result);};r.onerror=function(){rej(r.error);};}catch(e){rej(e);}}));}
function tx(m,fn){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction('p',m),q=fn(t.objectStore('p'));t.oncomplete=function(){res(q&&q.result);};t.onerror=function(){rej(t.error);};});});}
function idbPut(k,v){return tx('readwrite',function(s){return s.put(v,k);});}
function idbDel(k){return tx('readwrite',function(s){return s.delete(k);});}
function idbAll(){return db().then(function(d){return new Promise(function(res){var out={},t=d.transaction('p','readonly'),c=t.objectStore('p').openCursor();c.onsuccess=function(){var cur=c.result;if(cur){out[cur.key]=cur.value;cur.continue();}};t.oncomplete=function(){res(out);};t.onerror=function(){res(out);};});});}
function setMap(M,k,b){if(M[k]){try{URL.revokeObjectURL(M[k]);}catch(e){}}M[k]=URL.createObjectURL(b);}
var READY=idbAll().then(function(all){Object.keys(all).forEach(function(k){if(k.indexOf('c:')===0)setMap(CUS,k.slice(2),all[k]);else if(k.indexOf('u:')===0)setMap(URLC,k.slice(2),all[k]);});}).catch(function(e){console.warn('[bp-art]',e);});
function shrink(blob,S,crop){return new Promise(function(res,rej){var im=new Image(),u=URL.createObjectURL(blob);im.onload=function(){var w=im.naturalWidth,h=im.naturalHeight,cv=document.createElement('canvas');if(crop){var m=Math.min(w,h),o=Math.min(S,m);cv.width=cv.height=o;cv.getContext('2d').drawImage(im,(w-m)/2,(h-m)/2,m,m,0,0,o,o);}else{var k=Math.min(1,S/Math.max(w,h));cv.width=Math.round(w*k);cv.height=Math.round(h*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);}URL.revokeObjectURL(u);cv.toBlob(function(b){b?res(b):rej(new Error('blob'));},'image/jpeg',.8);};im.onerror=function(){URL.revokeObjectURL(u);rej(new Error('img'));};im.src=u;});}
/* رابط image_url: يتنزّل مرة واحدة ويتخزّن على الجهاز */
function cacheUrl(u){if(URLC[u]||PEND[u]||navigator.onLine===false)return;PEND[u]=1;READY.then(function(){return fetch(u,{mode:'cors',referrerPolicy:'no-referrer'});}).then(function(r){if(!r.ok)throw 0;return r.blob();}).then(function(b){if(!/image/.test(b.type))throw 0;return shrink(b,640);}).then(function(b){setMap(URLC,u,b);idbPut('u:'+u,b).catch(function(){});decorate(true);}).catch(function(){}).then(function(){delete PEND[u];});}
window.BP_EMB=(function(L,M){var o={};for(var k in M)o[k]=L[M[k]];return o})([__BPI[0],__BPI[1],__BPI[2],__BPI[3],__BPI[4],__BPI[5],__BPI[6],__BPI[7],__BPI[8],__BPI[9],__BPI[10],__BPI[11]],{"piadina kebab":0,"piadina falafel":1,"piadina kebab champignon":2,"piadina tonno":3,"piadina cotto brie":4,"piadina hot dog":5,"vaschetta kebab (piccola)":6,"vaschetta kebab (grande)":7,"vaschetta falafel (piccola)":8,"vaschetta falafel (grande)":9,"doner box":10,"donner box":10,"falafel box":11});
(function(L,M){for(var k in M)window.BP_EMB[k]=L[M[k]]})([__BPI[12],__BPI[13],__BPI[14],__BPI[15],__BPI[16],__BPI[17],__BPI[18],__BPI[19],__BPI[20],__BPI[21],__BPI[22],__BPI[23],__BPI[24],__BPI[25],__BPI[26],__BPI[27]],{"patatine fritte":0,"patatine grigliate":1,"american fries":2,"crocchette di patate":3,"anelli di cipolla":4,"calamari":5,"cheddar al peperone":6,"cheddar fries":7,"cheddar stikes":8,"chicken tender":9,"formaggio al peperone":10,"fritto misto":11,"mozzarelline":12,"nuggets":13,"panzerotto":14,"verdure miste":15,"cheddar stiks":8,"cheddar sticks":8});
(function(L,M){for(var k in M)window.BP_EMB[k]=L[M[k]]})([__BPI[28],__BPI[29],__BPI[30],__BPI[31],__BPI[32],__BPI[33],__BPI[34],__BPI[35],__BPI[36],__BPI[37],__BPI[38],__BPI[39],__BPI[40],__BPI[41],__BPI[42],__BPI[43],__BPI[44],__BPI[45],__BPI[46],__BPI[47]],{"prosciutto":0,"genovese":1,"gamberetti":2,"pantera rosa (gamberetti)":2,"funghi":3,"frutti di mare":4,"focaccia liscia":5,"focaccia":6,"ortolana":7,"diavola":8,"sfiziosa":9,"nocino":10,"sei stagioni":11,"capricciosa":12,"campagnola":13,"buona pizza":14,"bufala":15,"bomba atomica":16,"boscaiola":17,"margherita":18,"quattro stagioni":19});
(function(L,M){for(var k in M)window.BP_EMB[k]=L[M[k]]})([__BPI[48],__BPI[49],__BPI[50],__BPI[51],__BPI[52],__BPI[53],__BPI[54],__BPI[55],__BPI[56],__BPI[57],__BPI[58],__BPI[59],__BPI[60],__BPI[61],__BPI[62],__BPI[63],__BPI[64],__BPI[65]],{"bismark":0,"body":1,"patatosa":2,"bianca":3,"regina":4,"wurstel":5,"wurstel e patatine":6,"tonno e cipolla":7,"tonno patatine":8,"trevisana":9,"speck brie":10,"super ortolana":11,"tonno":12,"cleopatra":13,"napoli":14,"simpatia":15,"salsiccia friarielli":16,"pazza":17});
(function(L,M){for(var k in M)window.BP_EMB[k]=L[M[k]]})([__BPI[66],__BPI[67],__BPI[68],__BPI[69],__BPI[70],__BPI[71],__BPI[72],__BPI[73],__BPI[74],__BPI[75],__BPI[76],__BPI[77],__BPI[78],__BPI[79],__BPI[80]],{"quattro stagioni":0,"valdostana":1,"romana":2,"siciliana":2,"quattro salumi":3,"quattro formaggi":4,"pugliese":5,"piramidi":6,"pizza kebab":7,"gigi":8,"parmigiana":9,"patatosa":10,"mangia e taci":11,"bufala d'oro":12,"pantera rosa (gamberetti)":13,"contadina":14});
(function(L,M){for(var k in M)window.BP_EMB[k]=L[M[k]]})([__BPI[81],__BPI[82],__BPI[83],__BPI[84],__BPI[85],__BPI[86],__BPI[87],__BPI[88]],{"mare e monti":0,"egiziana":1,"paradiso":2,"cinque stagioni":3,"mimo":4,"miami beach":5,"zigzag":6,"marinara":7});
(function(L,M){for(var k in M)window.BP_EMB[k]=L[M[k]]})([__BPI[89],__BPI[90],__BPI[91],__BPI[92],__BPI[93]],{"bacio":0,"gio":1,"il po'":2,"nany":3,"sama":4});
/* b38.81: foto «Pane Vuoto» (img/7c47b036ef.webp, indice 161 di images.js) */
(function(L,M){for(var k in M)window.BP_EMB[k]=L[M[k]]})([__BPI[161]],{"pane vuoto":0,"pane":0});
(function(L,M){for(var k in M)window.BP_EMB[k]=L[M[k]]})([__BPI[94], __BPI[95], __BPI[96], __BPI[97], __BPI[98], __BPI[99], __BPI[100], __BPI[101], __BPI[102], __BPI[103], __BPI[104], __BPI[105], __BPI[106], __BPI[107], __BPI[108], __BPI[109], __BPI[110], __BPI[111]],{"calzopizza": 0, "calzone kebab": 1, "calzoformaggio": 2, "calzone farcito": 3, "calzone": 4, "crispy": 5, "chicken burger": 6, "burger classico": 7, "burger al barbecue": 8, "menu piadina hot dog": 9, "menu piadina falafel": 10, "menu panino falafel": 11, "menu piadina kebab": 12, "menu panino kebab": 13, "menu pizza kebab": 14, "menu pizza margherita": 15, "panino falafel": 16, "panino kebab": 17});
/* ---- product photos (compressed) ---- */
(function(){var E=window.BP_EMB=window.BP_EMB||{};
var i0=__BPI[112];
E["coca"]=i0;
var i1=__BPI[113];
E["fanta"]=i1;
var i2=__BPI[114];
E["sprite"]=i2;
var i3=__BPI[115];
E["coca zero"]=i3;
var i4=__BPI[116];
E["coca grande"]=i4;
var i5=__BPI[117];
E["te pesca"]=i5;
var i6=__BPI[118];
E["te limone"]=i6;
var i7=__BPI[119];
E["red bull"]=i7;
var i8=__BPI[120];
E["monster"]=i8;
var i9=__BPI[121];
E["acqua naturale"]=i9;
E["acqua naturale 1.5l"]=i9;
var i10=__BPI[122];
E["acqua frizzante 0.5l"]=i10;
E["acqua frizzante 1.5l"]=i10;
var i11=__BPI[123];
E["primo amore (focaccia nutella)"]=i11;
var i12=__BPI[124];
E["calzone nutella"]=i12;
var i13=__BPI[125];
E["baklava"]=i13;
})();

(function(L,M){for(var k in M)window.BP_EMB[k]=L[M[k]]})([__BPI[126],__BPI[127],__BPI[128]],{"olive cipolle":0,"olive e cipolle":0,"olive cipolla":0,"tonno e olive":1,"tonno olive":1,"olive":2});
/* v21: immagini predefinite (Salsiccia Funghi, Patatine fritte/Porzione, Margherita, Patatosa) */
(function(){var E=window.BP_EMB=window.BP_EMB||{};
var d_salsiccia=__BPI[129];
E["salsiccia funghi"]=d_salsiccia;
E["salsiccia e funghi"]=d_salsiccia;
E["pizza salsiccia funghi"]=d_salsiccia;
var d_fries=__BPI[130];
E["patatine fritte"]=d_fries;
E["porzione patatine"]=d_fries;
E["porzione di patatine"]=d_fries;
E["porzioni patatine"]=d_fries;
E["porzione patatine fritte"]=d_fries;
E["patatine"]=d_fries;
var d_margherita=__BPI[131];
E["margherita"]=d_margherita;
E["pizza margherita"]=d_margherita;
var d_patatosa=__BPI[132];
E["patatosa"]=d_patatosa;
E["pizza patatosa"]=d_patatosa;
E["pizza patatine"]=d_patatosa;
E["patatine pizza"]=d_patatosa;
})();
/* immagine predefinita: Salsiccia e Cipolla */
(function(){var E=window.BP_EMB=window.BP_EMB||{};
var d_salscip=__BPI[133];
E["salsiccia cipolla"]=d_salscip;
E["salsiccia e cipolla"]=d_salscip;
E["salsiccia cipolle"]=d_salscip;
E["salsiccia e cipolle"]=d_salscip;
E["pizza salsiccia cipolla"]=d_salscip;
E["pizza salsiccia e cipolla"]=d_salscip;
E["salsiccia e cipolla rossa"]=d_salscip;
E["salsiccia cipolla rossa"]=d_salscip;
})();
/* b38.166: i nomi aggiunti in images.js (window.__BPN) */
(function(){var N=window.__BPN||{};for(var k in N){var u=window.__BPI[N[k]];if(u)window.BP_EMB[k]=u;}})();
var EMBU={};function embSrc(p){var n=String((p&&p.name)||"").toLowerCase().replace(/\s+/g," ").trim();if(EMBU[n])return EMBU[n];var u=window.BP_EMB[n];if(!u)return "";if(u.slice(0,5)!=="data:")return EMBU[n]=u;try{var b=atob(u.slice(u.indexOf(",")+1)),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);EMBU[n]=URL.createObjectURL(new Blob([a],{type:"image/jpeg"}));}catch(e){EMBU[n]=u;}return EMBU[n];}
function photoSrc(p){var c=CUS[String(p.id)];if(c)return c;c=embSrc(p);if(c)return c;if(okUrl(p.image_url)){if(URLC[p.image_url])return URLC[p.image_url];cacheUrl(p.image_url);return p.image_url;}return '';}
/* ---- 3) البلاطة: الصورة تملا البلاطة ---- */
window.bpPhotoSrc=function(p){try{return photoSrc(p)||'';}catch(e){return '';}};
function bgHtml(p){var ph=photoSrc(p);return (ph?'<img class="f" alt="" draggable="false" decoding="async" referrerpolicy="no-referrer" src="'+ph+'" onerror="this.remove()">':'');}
function decorate(force){
 var g=$('#bpmGrid');if(!g)return;var m=[];try{m=getActiveMenu();}catch(e){}
 var by={};m.forEach(function(p){by[String(p.id)]=p;});
 $$('.bpm-tile[data-id]',g).forEach(function(t){
  var p=by[t.getAttribute('data-id')];if(!p)return;
  var sig=[p.id,p.name,p.category,p.description,p.image_url,CUS[String(p.id)]?1:0,URLC[p.image_url]?1:0].join('|');
  if(!force&&t.__pa===sig&&t.querySelector('.bpm-bg'))return;
  /* b38.144: نفس الصورة بالظبط = ما نعيدش بناء الخلفية (كان decorate(true) عند load بيشيل ويرجّع كل البلاطات) */
  var h=bgHtml(p),o=t.querySelector('.bpm-bg');t.__pa=sig;
  /* b38.155: الخلفية اتبنت مع البلاطة (bpTileBg) وفيها نفس الصورة = نتبناها من غير ما نغيّر DOM */
  if(o&&o.parentNode===t&&t.__paH===undefined){var im=o.querySelector('img.f'),ph0=photoSrc(p);if((!ph0&&!im)||(im&&im.getAttribute('src')===ph0)){t.__paH=h;if(!t.classList.contains('pa'))t.classList.add('pa');return;}}
  if(o&&t.__paH===h&&o.parentNode===t){if(!t.classList.contains('pa'))t.classList.add('pa');return;}
  if(o)o.remove();t.__paH=h;
  var s=document.createElement('span');s.className='bpm-bg';s.innerHTML=h;t.insertBefore(s,t.firstChild);if(!t.classList.contains('pa'))t.classList.add('pa');
 });
}
window.bpTileBg=function(p){try{if(localStorage.getItem('bp_bg_inline')==='0')return '';return '<span class="bpm-bg">'+bgHtml(p)+'</span>';}catch(e){return '';}};
try{ if(localStorage.getItem('bp_grid_early')!=='0' && window.__bpMenuRender) window.__bpMenuRender(); }catch(e){} /* b38.161: أول بناء للشبكة كان قبل bpTileBg/bpCatColor؛ نعيده دلوقتي (قبل الجاهزية) بدل ما يستنى وصول الأوردرات */
var obs=null,obsEl=null;
function watch(){var g=$('#bpmGrid');if(g&&g!==obsEl){if(obs)obs.disconnect();obsEl=g;obs=new MutationObserver(function(){try{decorate();}catch(e){console.warn(e);}});obs.observe(g,{childList:true});decorate();}}
setInterval(watch,700);watch();[60,200,450,900,1600,3000].forEach(function(t){setTimeout(watch,t);});document.addEventListener('DOMContentLoaded',watch);window.addEventListener('load',function(){watch();try{decorate(true);}catch(e){}});
/* تجهيز الرسومات في الخلفية */
setTimeout(function(){try{var m=getActiveMenu(),i=0;(function step(){for(var n=0;n<8&&i<m.length;n++,i++)artUrl(m[i]);if(i<m.length)setTimeout(step,30);})();}catch(e){}},2500);
/* ---- 4) مزامنة الصور المرفوعة بين الأجهزة (Supabase › bp36_data، مفتاح «pp:id») ---- */
var SQL="create table if not exists bp36_data (key text primary key, data jsonb not null default '{}', updated_at timestamptz default now());\nalter table bp36_data enable row level security;\ndrop policy if exists \"bp_pp_read\" on bp36_data;\ndrop policy if exists \"bp_pp_write\" on bp36_data;\ncreate policy \"bp_pp_read\" on bp36_data for select to authenticated using (key like 'pp:%');\ncreate policy \"bp_pp_write\" on bp36_data for all to authenticated using (key like 'pp:%' and exists (select 1 from staff_profiles s where lower(s.email)=lower(auth.jwt()->>'email') and s.role='manager')) with check (key like 'pp:%' and exists (select 1 from staff_profiles s where lower(s.email)=lower(auth.jwt()->>'email') and s.role='manager'));\ndo $$ begin alter publication supabase_realtime add table bp36_data; exception when others then null; end $$;";
function hasSb(){try{return typeof sb!=='undefined'&&!!sb;}catch(e){return false;}}
function isMgr(){try{return BP_ROLE==='manager';}catch(e){return false;}}
function metaGet(){try{return JSON.parse(localStorage.getItem('bp_pp_meta')||'{}')||{};}catch(e){return{};}}
function metaSet(m){try{localStorage.setItem('bp_pp_meta',JSON.stringify(m));}catch(e){}}
function b2u(b){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(r.result);};r.onerror=rej;r.readAsDataURL(b);});}
function u2b(u){return fetch(u).then(function(r){return r.blob();});}
var busy=false,again=false;
async function sync(){
 if(!hasSb()||navigator.onLine===false)return;if(busy){again=true;return;}busy=true;
 try{
  await READY;
  var r=await sb.from('bp36_data').select('key,updated_at').like('key','pp:%');if(r.error)return;
  var remote={};(r.data||[]).forEach(function(x){remote[x.key.slice(3)]=x.updated_at;});
  var meta=metaGet(),need=[],k;
  Object.keys(remote).forEach(function(id){if(meta[id]!==remote[id]||!CUS[id])need.push(id);});
  for(k in meta){if(!(k in remote)){if(CUS[k]){URL.revokeObjectURL(CUS[k]);delete CUS[k];await idbDel('c:'+k);}delete meta[k];}}
  for(var i=0;i<need.length;i+=5){
   var part=need.slice(i,i+5),r2=await sb.from('bp36_data').select('key,data').in('key',part.map(function(x){return 'pp:'+x;}));
   if(r2.error)return;
   for(var j=0;j<(r2.data||[]).length;j++){var row=r2.data[j],id=row.key.slice(3);if(row.data&&row.data.d){var b=await u2b(row.data.d);setMap(CUS,id,b);await idbPut('c:'+id,b);meta[id]=remote[id];}}
  }
  metaSet(meta);
 }catch(e){console.warn('[bp-art-sync]',e);}
 finally{busy=false;decorate(true);if(again){again=false;sync();}}
}
window.bpArtSync=sync;
var T=null;function soon(){clearTimeout(T);T=setTimeout(sync,1200);}
(function(){var n=0,iv=setInterval(function(){if(hasSb()){clearInterval(iv);sync();try{sb.channel('bp-pp').on('postgres_changes',{event:'*',schema:'public',table:'bp36_data'},function(p){var kk=(p.new&&p.new.key)||(p.old&&p.old.key)||'';if(String(kk).indexOf('pp:')===0)soon();}).subscribe();}catch(e){}}else if(++n>40)clearInterval(iv);},1500);document.addEventListener('visibilitychange',function(){if(!document.hidden)soon();});window.addEventListener('online',soon);})();
async function savePhoto(id,file,st){
 var b=await shrink(file,720,true);setMap(CUS,id,b);await idbPut('c:'+id,b);decorate(true);
 if(!hasSb()){st('✅ salvata su questo dispositivo');return;}
 try{var d=await b2u(b),r=await sb.from('bp36_data').upsert({key:'pp:'+id,data:{d:d},updated_at:new Date().toISOString()}).select('updated_at');if(r.error)throw r.error;var m=metaGet();m[id]=r.data&&r.data[0]&&r.data[0].updated_at;metaSet(m);st('✅ salvata e sincronizzata con tutti i dispositivi');}
 catch(e){st('⚠️ solo su questo dispositivo');try{navigator.clipboard.writeText(SQL);alert('Per sincronizzare le foto tra i dispositivi: incolla in Supabase › SQL Editor ed esegui (SQL copiato negli appunti).');}catch(x){prompt('Esegui in Supabase > SQL Editor:',SQL);}}
}
async function delPhoto(id,st){
 if(CUS[id]){URL.revokeObjectURL(CUS[id]);delete CUS[id];}await idbDel('c:'+id).catch(function(){});decorate(true);
 if(hasSb()){try{await sb.from('bp36_data').delete().eq('key','pp:'+id);var m=metaGet();delete m[id];metaSet(m);}catch(e){}}
 st('🗑️ foto rimossa (resta il disegno automatico)');
}
function addUi(){
 var inp=document.getElementById('prodImage');if(!inp||document.getElementById('bpTaRow'))return;
 var f=inp.closest('.field');if(!f)return;
 var d=document.createElement('div');d.id='bpTaRow';d.className='bpta-row';
 d.innerHTML='<label class="bpta-b">📷 Scatta<input type="file" accept="image/*" capture="environment" hidden data-f></label><label class="bpta-b">🖼️ Galleria<input type="file" accept="image/*" hidden data-f></label><button type="button" class="bpta-b" id="bpTaDel">🗑️</button><img id="bpTaPrev" class="bpta-prev hidden" alt=""><div class="muted" id="bpTaSt">La foto viene ritagliata e ridimensionata da sola, riempie la piastrella e si sincronizza su ogni dispositivo.</div>';
 f.appendChild(d);
 var st=function(t){var e=document.getElementById('bpTaSt');if(e)e.textContent=t;};
 var pid=function(){var e=document.getElementById('prodId');return e&&e.value;};
 var prev=function(){var im=document.getElementById('bpTaPrev'),id=pid();if(!im)return;var src=id&&CUS[String(id)];if(src){if(im.getAttribute('src')!==src)im.src=src;bpW.cls(im,'hidden',false);}else bpW.cls(im,'hidden',true);};
 $$('[data-f]',d).forEach(function(inp){inp.onchange=function(e){var fl=e.target.files[0];e.target.value='';if(!fl)return;if(!isMgr()){alert('Solo il responsabile può cambiare le foto.');return;}var id=pid();if(!id){window.__bpTaPending=fl;st('✅ foto pronta: verrà salvata con il prodotto (premi Salva)');return;}st('⏳ ...');savePhoto(String(id),fl,function(t){st(t);prev();}).catch(function(){st('⚠️ foto non valida');});};});
 setInterval(prev,1500);
 d.querySelector('#bpTaDel').onclick=function(){if(!isMgr()){alert('Solo il responsabile.');return;}var id=pid();window.__bpTaPending=null;if(id)delPhoto(String(id),st);};
}
setInterval(addUi,1200);
window.bpProdPhotoSet=function(id,file,cb){return savePhoto(String(id),file,cb||function(){});};
window.bpProdPhotoDel=function(id,cb){return delPhoto(String(id),cb||function(){});};
window.bpProdPhotoHas=function(id){return !!CUS[String(id)];};
try{if(typeof doSaveProduct==='function'&&!window.__bpTaHook){window.__bpTaHook=1;var _sp=doSaveProduct;doSaveProduct=async function(){var nm=((document.getElementById('prodName')||{}).value||'').trim(),r=await _sp.apply(this,arguments);try{var fl=window.__bpTaPending;if(fl&&nm){window.__bpTaPending=null;var c=allMenu.filter(function(x){return x.name===nm;}).sort(function(a,b){return Number(b.id)-Number(a.id);})[0];if(c)await savePhoto(String(c.id),fl,function(){});}}catch(e){console.warn(e);}return r;};}}catch(e){}
}catch(e){console.error('[bp] tileart',e);}
})();
