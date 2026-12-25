
/* b38.22: foto del reclamo (bucket privato reclami-photos, sql/complaints_03_photo.sql).
   Si carica SOLO l'immagine ridotta (max 1024 px, WebP o JPEG); l'originale non esce mai dal telefono. */
try{(function(){
 if(window.bpCcPhoto) return;
 var BUCKET='reclami-photos', GOAL=120*1024, HARD=200*1024, ready=false, signed={};
 function L(it,ar){return window.bpL?window.bpL(it,ar):it}
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function isLink(v){return /^https:\/\//i.test(v||'')}
 function kb(n){return Math.max(1,Math.round(n/1024))+' KB'}

 /* la funzione si accende solo dopo l'SQL (colonna photo_url) */
 function check(){
  if(ready)return Promise.resolve(true);
  if(typeof sb==='undefined'||!sb||!navigator.onLine)return Promise.resolve(false);
  return sb.from('customer_complaints').select('photo_url').limit(1).then(function(r){ready=!r.error;return ready},function(){return false});
 }

 /* ---------- riduzione ---------- */
 function load(file){
  var viaImg=function(){return new Promise(function(res,rej){var u=URL.createObjectURL(file),i=new Image();i.onload=function(){URL.revokeObjectURL(u);res(i)};i.onerror=function(){URL.revokeObjectURL(u);rej(new Error('decode'))};i.src=u})};
  if(!window.createImageBitmap)return viaImg();
  return createImageBitmap(file,{imageOrientation:'from-image'}).catch(viaImg);
 }
 function toBlob(cv,type,q){return new Promise(function(res){cv.toBlob(res,type,q)})}
 async function compress(file){
  var img=await load(file), W=img.width, H=img.height, best=null;
  if(!W||!H)throw new Error('decode');
  var sizes=[1024,896,768,640], qs=[0.75,0.70,0.62];
  for(var i=0;i<sizes.length;i++){
   var k=Math.min(1,sizes[i]/Math.max(W,H)), w=Math.max(1,Math.round(W*k)), h=Math.max(1,Math.round(H*k));
   var cv=document.createElement('canvas');cv.width=w;cv.height=h;
   var x=cv.getContext('2d');x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(img,0,0,w,h);
   for(var j=0;j<qs.length;j++){
    var b=await toBlob(cv,'image/webp',qs[j]);
    if(!b||b.type!=='image/webp')b=await toBlob(cv,'image/jpeg',qs[j]);
    if(!b)throw new Error('encode');
    if(!best||b.size<best.blob.size)best={blob:b,w:w,h:h,ext:b.type==='image/webp'?'webp':'jpg'};
    if(b.size<=GOAL){if(img.close)img.close();return {blob:b,w:w,h:h,ext:b.type==='image/webp'?'webp':'jpg'}}
   }
  }
  if(img.close)img.close();
  if(best.blob.size>HARD)throw new Error('big');
  return best;
 }

 /* ---------- storage ---------- */
 async function upload(pic){
  var rnd=Array.from(crypto.getRandomValues(new Uint8Array(8)),function(n){return ('0'+n.toString(16)).slice(-2)}).join('');
  var path='c/'+Date.now().toString(36)+'-'+rnd+'.'+pic.ext;
  var r=await sb.storage.from(BUCKET).upload(path,pic.blob,{contentType:pic.blob.type,upsert:false,cacheControl:'31536000'});
  if(r.error)throw {message:L('Foto non caricata: ','لم تُرفع الصورة: ')+r.error.message};
  return path;
 }
 function remove(path){
  if(!path||isLink(path))return Promise.resolve(true);
  delete signed[path];
  return sb.storage.from(BUCKET).remove([path]).then(function(r){return !r.error&&!!(r.data&&r.data.length)},function(){return false});
 }
 function urls(paths){
  var out={},need=[];
  paths.forEach(function(p){if(isLink(p))out[p]=p;else if(signed[p]&&Date.now()-signed[p].t<3000000)out[p]=signed[p].u;else if(need.indexOf(p)<0)need.push(p)});
  if(!need.length)return Promise.resolve(out);
  return sb.storage.from(BUCKET).createSignedUrls(need,3600).then(function(r){
   (r.data||[]).forEach(function(d){if(d.signedUrl){signed[d.path]={u:d.signedUrl,t:Date.now()};out[d.path]=d.signedUrl}});return out;
  },function(){return out});
 }
 function view(src){
  var v=document.getElementById('bpCcView');if(v)v.remove();
  v=document.createElement('div');v.id='bpCcView';v.setAttribute('data-noar','1');
  v.innerHTML='<img alt="" referrerpolicy="no-referrer"><button type="button">✖ '+L('Chiudi','إغلاق')+'</button>';
  v.querySelector('img').src=src;
  v.addEventListener('click',function(e){e.stopPropagation();v.remove()});
  document.body.appendChild(v);
 }

 /* ---------- riquadro di scelta ---------- */
 function widget(slot){
  var pic=null, link='', prev='', busy=0, seq=0;
  var box=document.createElement('div');box.className='ccph';
  var file=function(extra){return '<input type="file" hidden '+extra+'>'};
  box.innerHTML='<div class="ccph-t">📷 '+L('Foto (facoltativa)','صورة المشكلة (اختياري)')+'</div><div class="ccph-p" hidden></div>'
   +'<div class="ccph-b"><button type="button" data-p="gal">🖼 '+L('Galleria','المعرض')+'</button><button type="button" data-p="cam">📸 '+L('Fotocamera','الكاميرا')+'</button><button type="button" data-p="fil">📁 '+L('File','الملفات')+'</button><button type="button" data-p="paste">📋 '+L('Incolla','لصق')+'</button><button type="button" data-p="link">🔗 '+L('Link','رابط')+'</button></div>'
   +'<div class="ccph-url" hidden><input type="url" inputmode="url" placeholder="https://…" dir="ltr"><button type="button" data-p="url">OK</button></div><div class="ccph-m"></div>'
   +file('data-f="gal" accept="image/*"')+file('data-f="cam" accept="image/*" capture="environment"')+file('data-f="fil" accept=".jpg,.jpeg,.png,.webp,.gif,.bmp,.heic,.heif"');
  slot.appendChild(box);
  var q=function(s){return box.querySelector(s)}, msg=function(t){q('.ccph-m').textContent=t||''};
  function drop(){if(prev&&prev.indexOf('blob:')===0)URL.revokeObjectURL(prev);prev=''}
  function paint(){
   var p=q('.ccph-p');
   if(!pic&&!link){p.hidden=true;p.innerHTML='';return}
   p.hidden=false;
   p.innerHTML='<img alt="" referrerpolicy="no-referrer"><div><div><b>'+(pic?esc(pic.ext==='jpg'?'JPEG':'WebP')+' · '+kb(pic.blob.size)+' · '+pic.w+'×'+pic.h:L('Link esterno (non salvato in archivio)','رابط خارجي (لا يُخزَّن في المساحة)'))+'</b></div><button type="button" data-p="del">🗑 '+L('Togli','حذف الصورة')+'</button></div>';
   p.querySelector('img').src=pic?prev:link;
  }
  async function take(f){
   if(!f)return;var me=++seq;busy++;msg(L('Riduco la foto…','جارٍ ضغط الصورة…'));
   try{var out=await compress(f);if(me===seq){drop();pic=out;link='';prev=URL.createObjectURL(out.blob);msg('');paint()}}
   catch(e){if(me===seq)msg(e&&e.message==='big'?L('Foto troppo pesante anche ridotta.','الصورة ما زالت كبيرة بعد الضغط.'):L('Immagine non leggibile (prova JPG o uno screenshot).','تعذّر قراءة الصورة (جرّب JPG أو لقطة شاشة).'))}
   busy--;
  }
  async function fromLink(v){
   v=String(v||'').trim();
   if(!isLink(v)||v.length>600)return msg(L('Serve un link che inizia con https://','يلزم رابط يبدأ بـ https://'));
   busy++;msg('…');
   try{
    /* se il sito lo permette la scarico e la riduco; altrimenti tengo il link */
    var r=await fetch(v,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'}), b=r.ok?await r.blob():null;
    if(!b||!/^image\//.test(b.type))throw new Error('x');
    busy--;return take(b);
   }catch(e){
    var ok=await new Promise(function(res){var i=new Image();i.referrerPolicy='no-referrer';i.onload=function(){res(true)};i.onerror=function(){res(false)};i.src=v;setTimeout(function(){res(false)},8000)});
    busy--;
    if(!ok)return msg(L('Il link non apre un’immagine.','الرابط لا يفتح صورة.'));
    seq++;drop();pic=null;link=v;msg('');paint();
   }
  }
  async function fromClipboard(){
   try{
    var items=await navigator.clipboard.read();
    for(var i=0;i<items.length;i++){var t=items[i].types.filter(function(x){return /^image\//.test(x)})[0];if(t)return take(await items[i].getType(t))}
    var s=(await navigator.clipboard.readText()).trim();if(isLink(s))return fromLink(s);
    msg(L('Negli appunti non c’è un’immagine.','لا توجد صورة في الحافظة.'));
   }catch(e){msg(L('Incolla non permesso: usa Galleria o File.','اللصق غير مسموح هنا: استخدم المعرض أو الملفات.'))}
  }
  /* Ctrl+V / incolla: prima del lettore ordini da foto */
  function onPaste(e){
   if(!box.isConnected)return window.removeEventListener('paste',onPaste,true);
   var items=(e.clipboardData&&e.clipboardData.items)||[];
   for(var i=0;i<items.length;i++)if(/^image\//.test(items[i].type||'')){e.preventDefault();e.stopImmediatePropagation();return take(items[i].getAsFile())}
  }
  window.addEventListener('paste',onPaste,true);
  box.addEventListener('change',function(e){e.stopPropagation();var t=e.target;if(t.type==='file'){var f=t.files&&t.files[0];t.value='';take(f)}});
  box.addEventListener('click',function(e){
   e.stopPropagation();
   if(e.target.tagName==='IMG')return view(e.target.src);
   var b=e.target.closest('button');if(!b)return;
   var a=b.getAttribute('data-p');
   if(a==='gal'||a==='cam'||a==='fil')return q('[data-f="'+a+'"]').click();
   if(a==='paste')return fromClipboard();
   if(a==='link'){var u=q('.ccph-url');u.hidden=!u.hidden;if(!u.hidden)u.querySelector('input').focus();return}
   if(a==='url')return fromLink(q('.ccph-url input').value);
   if(a==='del'){seq++;drop();pic=null;link='';msg('');paint()}
  });
  return {
   busy:function(){return busy>0},
   has:function(){return !!(pic||link)},
   /* restituisce il valore da scrivere in photo_url */
   commit:function(){return pic?upload(pic):Promise.resolve(link)}
  };
 }

 /* ---------- elenco reclami ---------- */
 function cardThumb(c){
  if(!c.photo_url)return '';
  return '<button type="button" class="ccph-th" data-a="ph" data-id="'+c.id+'" data-ph="'+esc(c.photo_url)+'" aria-label="'+L('Foto','الصورة')+'">📷</button>';
 }
 function cardButtons(c){
  var h='';
  if('photo_url' in c){ready=true;h+='<button type="button" data-a="phset" data-id="'+c.id+'">📷 '+(c.photo_url?L('Cambia foto','تغيير الصورة'):L('Aggiungi foto','إضافة صورة'))+'</button>';
   if(window.BP_ROLE==='manager')h+='<button type="button" data-a="phkill" data-id="'+c.id+'">🗑 '+L('Elimina','حذف الشكوى')+'</button>'}
  return h;
 }
 function thumbs(root){
  var els=Array.prototype.slice.call(root.querySelectorAll('.ccph-th'));if(!els.length)return;
  urls(els.map(function(e){return e.getAttribute('data-ph')})).then(function(m){
   els.forEach(function(el){var u=m[el.getAttribute('data-ph')];if(!u||!el.isConnected)return;var i=new Image();i.loading='lazy';i.alt='';i.referrerPolicy='no-referrer';i.src=u;el.textContent='';el.appendChild(i)});
  });
 }
 function editSheet(c,done,toast){
  var old=document.getElementById('bpCcModal');if(old)old.remove();
  var m=document.createElement('div');m.id='bpCcModal';m.setAttribute('data-noar','1');
  m.innerHTML='<div class="in"><h3>📷 '+L('Foto del reclamo','صورة الشكوى')+(c.order_id?' #'+esc(c.order_id):'')+'</h3><div class="slot"></div><div class="msg"></div><div class="g"><button type="button" data-x="save" class="on">💾 '+L('Salva','حفظ')+'</button><button type="button" data-x="close">✖ '+L('Chiudi','إغلاق')+'</button>'+(c.photo_url?'<button type="button" data-x="rm">🗑 '+L('Togli la foto salvata','حذف الصورة المحفوظة')+'</button>':'')+'</div></div>';
  document.body.appendChild(m);
  var w=widget(m.querySelector('.slot')), msg=m.querySelector('.msg'), saving=false;
  async function setPhoto(value){
   var r=await sb.from('customer_complaints').update({photo_url:value}).eq('id',c.id).select('id');
   if(r.error)throw r.error;
   if(!r.data||!r.data.length)throw {code:'perm',message:L('Non salvato (permessi).','لم يتم الحفظ (صلاحيات).')};
  }
  m.addEventListener('click',async function(e){
   e.stopPropagation();var b=e.target.closest('button');if(!b)return;
   var a=b.getAttribute('data-x');
   if(a==='close')return m.remove();
   if(saving)return;
   if(a==='save'){
    if(w.busy())return msg.textContent=L('Attendi la foto…','انتظر تجهيز الصورة…');
    if(!w.has())return msg.textContent=L('Scegli una foto.','اختر صورة.');
   }else if(a==='rm'){if(!confirm(L('Eliminare la foto salvata?','حذف الصورة المحفوظة؟')))return}else return;
   saving=true;msg.textContent='…';var nv=null;
   try{
    if(a==='save')nv=await w.commit();
    try{await setPhoto(nv)}catch(err){/* senza codice = rete persa: la riga potrebbe essere salvata, il file resta */if(err&&err.code)await remove(nv);throw err}
    if(c.photo_url&&c.photo_url!==nv)await remove(c.photo_url);
    m.remove();done();toast('✅ '+(nv?L('Foto salvata','تم حفظ الصورة'):L('Foto eliminata','تم حذف الصورة')));
   }catch(err){saving=false;msg.textContent=L('Errore: ','خطأ: ')+((err&&err.message)||err)}
  });
 }
 /* solo responsabile: prima la riga, poi il file (se la riga non si cancella la foto resta) */
 function kill(c,done,toast){
  if(!confirm(L('Eliminare DEFINITIVAMENTE il reclamo e la sua foto?','حذف الشكوى وصورتها نهائياً؟')))return;
  sb.from('customer_complaints').delete().eq('id',c.id).select('id,photo_url').then(async function(r){
   if(r.error||!r.data||!r.data.length)return toast(L('Non eliminato (permessi).','لم يتم الحذف (صلاحيات).'));
   var p=r.data[0].photo_url, gone=!p||isLink(p)||await remove(p);
   done();toast(gone?L('Reclamo eliminato','تم حذف الشكوى'):L('Reclamo eliminato, ma la foto è rimasta in archivio.','حُذفت الشكوى لكن الصورة بقيت في التخزين.'));
  });
 }
 function click(a,c,done,toast){
  if(a==='ph'){urls([c.photo_url]).then(function(m){if(m[c.photo_url])view(m[c.photo_url]);else toast(L('Foto non disponibile.','الصورة غير متاحة.'))});return true}
  if(a==='phset'){editSheet(c,done,toast);return true}
  if(a==='phkill'){kill(c,done,toast);return true}
  return false;
 }
 window.bpCcPhoto={view:view,check:check,widget:widget,commitRemove:remove,cardThumb:cardThumb,cardButtons:cardButtons,thumbs:thumbs,click:click,compress:compress};
})()}catch(e){console.error('[ccph]',e)}
