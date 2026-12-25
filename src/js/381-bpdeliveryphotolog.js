/* b38.334 · لوج صور تطبيقات التوصيل (Deliveroo / Just Eat / Glovo).
   لما الكاشير يصوّر طلب من تطبيق توصيل: نسخة صغيرة من الصورة (WebP ≤ ~380KB) + اللي الذكاء قراه (ai_result) في جدول delivery_photo_log وbucket خاص delivery-photos.
   عند «Salva» نضيف اللي الكاشير حفظه فعلاً (final) عشان نقارن ونحسّن القراءة. الصور بتتمسح بعد 7 أيام. بيشتغل بس بعد sql/delivery_photo_log_01.sql، ومفيش أي تأثير على الطلب لو فشل. */
try{(function(){
 if(window.bpDeliveryLog) return;
 var BUCKET = 'delivery-photos', TABLE = 'delivery_photo_log', DKEY = 'bp_device_id', PKEY = 'bp_dpl_purge', MAXB = 380 * 1024;
 var ready = null, readyAt = 0, cur = null;
 function warn(e){ try{ if(typeof bpWarn === 'function') bpWarn(e); }catch(_){} }
 function dev(){ var d = ''; try{ d = localStorage.getItem(DKEY) || ''; }catch(e){} return d || 'device'; }
 function who(){ var u = document.getElementById('userEmail'); return u ? String(u.textContent || '').trim() : ''; }
 function okSb(){ try{ return typeof sb !== 'undefined' && !!sb && navigator.onLine; }catch(e){ return false; } }
 function check(){
  if(ready === true) return Promise.resolve(true);
  if(ready === false && Date.now() - readyAt < 600000) return Promise.resolve(false);
  if(!okSb()) return Promise.resolve(false);
  return sb.from(TABLE).select('id').limit(1).then(function(r){ ready = !r.error; readyAt = Date.now(); return ready; }, function(){ return false; });
 }
 function loadImg(src){ return new Promise(function(res, rej){ var i = new Image(); i.onload = function(){ res(i); }; i.onerror = function(){ rej(new Error('decode')); }; i.src = src; }); }
 function toBlob(cv, type, q){ return new Promise(function(res){ cv.toBlob(res, type, q); }); }
 async function shrink(b64, mime){
  var img = await loadImg('data:' + (mime || 'image/jpeg') + ';base64,' + b64), W = img.naturalWidth || img.width, H = img.naturalHeight || img.height, best = null;
  if(!W || !H) throw new Error('decode');
  var sizes = [1280, 1100, 960, 800], qs = [0.72, 0.64, 0.56];
  for(var i = 0; i < sizes.length; i++){
   var k = Math.min(1, sizes[i] / Math.max(W, H)), w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k));
   var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
   var x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
   for(var j = 0; j < qs.length; j++){
    var b = await toBlob(cv, 'image/webp', qs[j]); if(!b || b.type !== 'image/webp') b = await toBlob(cv, 'image/jpeg', qs[j]);
    if(!b) throw new Error('encode');
    if(!best || b.size < best.blob.size) best = {blob: b, ext: b.type === 'image/webp' ? 'webp' : 'jpg'};
    if(b.size <= MAXB) return best;
   }
  }
  if(best && best.blob.size <= 400 * 1024) return best;
  throw new Error('big');
 }
 function plain(o){ try{ return JSON.parse(JSON.stringify(o)); }catch(e){ return null; } }
 /* استدعاء من 059.04 بعد قراءة الصورة: payload = {type:'image', base64, mimeType}، parsed = نتيجة الذكاء */
 async function capture(payload, parsed){
  try{
   if(!payload || payload.type !== 'image' || !payload.base64 || !parsed) return; /* b38.517: أي صورة أوردر (ورقة، واتساب، معرض) مش المنصات بس */
   if(!(await check())) return;
   var pic = await shrink(payload.base64, payload.mimeType);
   var rnd = Array.from(crypto.getRandomValues(new Uint8Array(6)), function(n){ return ('0' + n.toString(16)).slice(-2); }).join('');
   var path = 'd/' + Date.now().toString(36) + '-' + rnd + '.' + pic.ext;
   var up = await sb.storage.from(BUCKET).upload(path, pic.blob, {contentType: pic.blob.type, upsert: false, cacheControl: '3600'});
   if(up.error) throw up.error;
   var ai = plain(parsed) || {}; delete ai.transcript;
   var row = {device: dev(), user_email: who(), platform: String(parsed.platform || ''), platform_order_no: String(parsed.platformOrderNo || ''),
    platform_total: parsed.platformTotal > 0 ? parsed.platformTotal : null, image_path: path, ai_result: ai, status: parsed.noOrder ? 'empty' : 'analyzed'};
   var ins = await sb.from(TABLE).insert(row).select('id').single();
   if(ins.error){ try{ await sb.storage.from(BUCKET).remove([path]); }catch(_){} throw ins.error; }
   if(!parsed.noOrder) cur = {id: ins.data.id, t: Date.now()};
  }catch(e){ warn(e); }
 }
 function snapFinal(){
  var items = [], total = null;
  try{ cart.forEach(function(it){ items.push({name: it.name, qty: it.qty, size: it.size, price: it.price, removed: it.removedIngs || [], added: it.addedIngs || [], note: it.itemNote || '', drink: it.drink || ''}); }); }catch(e){}
  try{ total = getGrandTotal(); }catch(e){}
  var f = function(id){ var e = document.getElementById(id); return e ? String(e.value || '') : ''; };
  return {items: items, total: total, type: f('type'), payment: f('payment')};
 }
 document.addEventListener('click', function(e){
  try{
   if(cur && e.target && e.target.closest && e.target.closest('#gemCancel')){ cur = null; return; } /* الصورة اتلغت: ما تتربطش بأوردر تاني */
   if(!cur || !e.target || !e.target.closest || !e.target.closest('#saveOrder, #savePrintOrderBtn')) return;
   if(Date.now() - cur.t > 3 * 3600 * 1000){ cur = null; return; }
   var id = cur.id, fin = snapFinal(), c0 = cur, was = window.__lastSavedOrderId || null, n = 0; c0.fin = 1; /* b38.517: مربوط برقم الأوردر أول ما يتحفظ، ولو الحفظ وقف (سؤال أو غلط) السجل يفضل مستني */
   clearInterval(c0.iv); c0.iv = setInterval(function(){ var o = window.__lastSavedOrderId || null; if(o && o !== was){ clearInterval(c0.iv); if(cur === c0) cur = null; sb.from(TABLE).update({final: fin, status: 'saved', order_id: String(o)}).eq('id', id).then(function(r){ if(r && r.error) warn(r.error); }, warn); } else if(++n > 240) clearInterval(c0.iv); }, 500);
  }catch(er){ warn(er); }
 }, true);
 /* مسح الصور اللي عدّى عليها 7 أيام (مرة كل 12 ساعة من أي جهاز، بصلاحيات الجهاز نفسه) */
 async function purge(){
  try{
   var last = 0; try{ last = Number(localStorage.getItem(PKEY) || 0); }catch(e){}
   if(Date.now() - last < 12 * 3600 * 1000 || !(await check())) return;
   var r = await sb.from(TABLE).select('id,image_path').lt('expires_at', new Date().toISOString()).limit(60);
   if(r.error) return;
   var rows = r.data || [], paths = rows.map(function(x){ return x.image_path; }).filter(Boolean);
   if(paths.length){ var rm = await sb.storage.from(BUCKET).remove(paths); if(rm.error) return; }
   if(rows.length){ var dl = await sb.from(TABLE).delete().in('id', rows.map(function(x){ return x.id; })); if(dl.error) return; }
   if(rows.length < 60){ try{ localStorage.setItem(PKEY, String(Date.now())); }catch(e){} }
  }catch(e){ warn(e); }
 }
 setTimeout(purge, 25000);
 window.bpDeliveryLog = {capture: capture, purge: purge};
})();}catch(e){ try{ console.warn(e); }catch(_){} }
