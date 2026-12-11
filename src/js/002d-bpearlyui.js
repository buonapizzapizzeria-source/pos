/* b38.146 · خطوة 5: الإعدادات المحفوظة على الجهاز بتتطبّق في أول الصفحة قبل أول رسمة.
   نفس المفاتيح ونفس القيم الافتراضية بتاعة الطبقات الأصلية (السلة PRO 339، نبض المعلّق 189، دور المدير 059…11)؛
   الطبقات دي لسه شغالة زي ما هي وبتصحّح أي فرق بعدين (toggle بنفس القيمة = مفيش تغيير).
   + ترتيب ثابت لأيقونات الشريط العلوي (CSS order بس، من غير نقل أي زرار).
   رجوع: localStorage.bp_early_ui='0' (وريفرش) = السلوك القديم بالكامل. */
(function(){
 var H = document.documentElement, L;
 try{ L = window.localStorage; if(L.getItem('bp_early_ui') === '0') return; }catch(e){ return; }
 function g(k){ try{ return L.getItem(k); }catch(e){ return null; } }
 function js(k){ try{ return JSON.parse(g(k) || '{}') || {}; }catch(e){ return {}; } }
 H.classList.add('bp-eui');
 /* السلة PRO (339-bpcartpro: on() + applyCfg) */
 try{
  if(g('bp_cartpro') !== '0') H.classList.add('bpcp');
  /* applyCfg بيشتغل في 339 سواء PRO أو Classico */
  {
   var c = js('bp_cp_cfg'), D = {dens:'c', fs:'m', unit:1, menu:1, size:1, del:'swipe'};
   function v(k){ return c[k] !== undefined ? c[k] : D[k]; }
   var C = H.classList;
   C.toggle('bpcp-compact', v('dens') === 'k'); C.toggle('bpcp-fs-s', v('fs') === 's'); C.toggle('bpcp-fs-l', v('fs') === 'l');
   C.toggle('bpcp-no-unit', !v('unit')); C.toggle('bpcp-no-menu', !v('menu')); C.toggle('bpcp-no-size', !v('size'));
   C.toggle('bpcp-del-swipe', v('del') === 'swipe'); C.toggle('bpcp-del-btn', v('del') !== 'swipe');
  }
 }catch(e){}
 /* نبض الطلبات المعلّقة (189-bppendjs: cfg() + muted()) */
 try{
  var p = {every:60, pulse:'strong', muteUntil:0}, s = js('bp_pend_cfg'); for(var k in s) p[k] = s[k];
  var mode = p.pulse === 'off' ? '' : (p.muteUntil > Date.now() ? 'soft' : p.pulse);
  if(mode) H.setAttribute('data-bpw', mode);
 }catch(e){}
 /* دور المدير من آخر دور محفوظ لنفس الإيميل (059…11 bpAfterLogin) — لو فيه جلسة بس. 061 bp-v81-mgr بيصحّحه كل ثانية */
 try{
  for(var i = 0; i < L.length; i++){
   var key = L.key(i); if(!/^sb-.+-auth-token$/.test(key)) continue;
   var t = js(key), em = ((t.user && t.user.email) || '').toLowerCase();
   if(em && g('bp_role_' + em) === 'manager') H.classList.add('bp-mgr');
   break;
  }
 }catch(e){}
 /* ترتيب ثابت للشريط العلوي: Promo، Automazioni، المتأخر، [الثابتين]، اللغة، الثيم، السلة */
 try{
  var st = document.createElement('style'); st.id = 'bpEarlyUiCss';
  st.textContent = 'html.bp-eui:not(.x) #userBar>#promoBtn{order:-3!important}html.bp-eui:not(.x) #userBar>#autoBtn{order:-2!important}html.bp-eui:not(.x) #userBar>#bp35LateBtn{order:-1!important}'
   + 'html.bp-eui:not(.x) header #userBar>#bpLangBtn{order:1!important}html.bp-eui:not(.x) header #userBar>#bpThemeBtn{order:2!important}html.bp-eui:not(.x) #userBar>#bpCpTog{order:3!important}';
  (document.head || H).appendChild(st);
 }catch(e){}
})();
