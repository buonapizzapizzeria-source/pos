/* b38.208 · الإشعارات: كل جهاز يعرف صاحبه (person) ودوره (role) — الأساس لإشعار «اللي شغالين معاك»
   بيكتب بس في عمودين person/role على صف الجهاز في push_subscriptions. on_shift بيتغيّر في دفعة تانية (زرار «مين شغال النهاردة»).
   السياسة push_sub_staff موجودة (موظفين مسجّلين بس). لو الأعمدة مش موجودة (قاعدة قديمة) بيسكت ومفيش تأثير على الباقي. */
(function(){
 'use strict';
 if(window.__bpPushWho) return; window.__bpPushWho = 1;
 var last = '', bad = false;
 function who(){
  var e = String(window.BP_EMAIL || '').toLowerCase(); if(!e) return null;
  var r = String(window.BP_ROLE || ''); if(r === 'kitchen' && /^pizzaiolo/.test(e)) r = 'pizzaiolo';
  var p = e.split('@')[0].replace(/[^a-z0-9._-]/g, '').slice(0, 40);
  return p ? {person:p, role:r} : null;
 }
 async function sync(){
  if(bad || typeof sb === 'undefined' || !sb || !('serviceWorker' in navigator) || !('PushManager' in window)) return;
  var w = who(); if(!w) return;
  try{
   var reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if(!sub) return;
   var k = sub.endpoint + '|' + w.person + '|' + w.role; if(k === last) return;
   /* ما نكتبش فوق اسم اتحط يدوي من شاشة «مين شغال»: بنكتب بس لو الاسم فاضي */
   var cur = await sb.from('push_subscriptions').select('person,role').eq('endpoint', sub.endpoint).maybeSingle();
   if(cur && cur.error){ if(/column|schema/i.test(cur.error.message || '')) bad = true; return; }
   var row = cur && cur.data; if(!row){ return; }
   var upd = {}; if(!row.person) upd.person = w.person; if(!row.role) upd.role = w.role;
   if(!Object.keys(upd).length){ last = k; return; }
   var r = await sb.from('push_subscriptions').update(upd).eq('endpoint', sub.endpoint);
   if(r && r.error){ if(/column|schema/i.test(r.error.message || '')) bad = true; return; }
   last = k;
  }catch(e){}
 }
 window.bpPushWho = sync;
 setTimeout(sync, 6000); setInterval(sync, 20000);
})();
