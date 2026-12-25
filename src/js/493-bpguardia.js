/* ===== b38.541 · حارس الحالة + المكان ما يتقفلش =====
   1) «Ritirato» ما بيتحطش بالغلط: أوردر لسه في المطبخ، أو لسه متغيّر من ثواني، بيسأل الأول. والزرار اللي اسمه بيتغير تحت الصباع بيستنى لحظة.
   2) تعديل أوردر مقفول: بعد الحفظ بيسأل يرجع للمطبخ ولا يفضل مقفول (قبل كده كان بيفضل Ritirato من غير ما حد ياخد باله).
   3) المكان: لو معاك توصيلات والتليفون ده هو اللي بيبعت، بيشتغل لوحده ويرجع لوحده، وشريط أحمر لو وقف. */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpGuardia) return;
 var SEEN = {}, NX = {}, dlg = null;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function find(i){ try{ return (orders || []).filter(function(o){ return String(o.id) === String(i); })[0] || (W.__storList || []).filter(function(o){ return String(o.id) === String(i); })[0]; }catch(e){ return null; } }
 function st(o){ try{ return normStatus(o.status); }catch(e){ return o && o.status; } }
 function see(){ try{ (orders || []).forEach(function(o){ var s = st(o), x = SEEN[o.id]; if(!x) SEEN[o.id] = {s: s, at: 0}; else if(x.s !== s){ x.s = s; x.at = Date.now(); } }); }catch(e){} }
 setInterval(function(){ if(!D.hidden) see(); }, 300);
 function age(i){ var x = SEEN[i]; return x && x.at ? Date.now() - x.at : 1e9; }

 /* فيه أكل يتعمل ولا مشروبات بس؟ لو مش عارفين نعتبره أكل */
 function food(o){ try{ var l = bpCarX.items(o); if(!l.length) return true; var m = {}; (allMenu || []).forEach(function(p){ m[ingNorm(p.name)] = String(p.category || ''); }); return l.some(function(i){ if(bpIsSvc(i.product_name)) return false; var b = i.product_name; try{ b = splitProductAndMods(b).baseName; }catch(e){} var c = m[ingNorm(b)]; return c == null || !/bibit|bevand|birr|drink|acqua/i.test(c); }); }catch(e){ return true; } }
 function ask(t, s, yes, no){
  return new Promise(function(ok){
   if(dlg) dlg.__x(false); var w = D.createElement('div'), t0 = Date.now(); dlg = w; w.id = 'bpGd'; w.className = 'no-print'; w.setAttribute('data-noar', '1'); w.dir = L('ltr', 'rtl');
   w.innerHTML = '<div role="alertdialog" aria-modal="true"><b>' + t + '</b><p>' + s + '</p><button type="button" data-g="0" class="n">' + no + '</button><button type="button" data-g="1">' + yes + '</button></div>';
   w.__x = function(v){ w.remove(); dlg = null; ok(v); };
   w.addEventListener('click', function(e){ e.stopPropagation(); if(Date.now() - t0 < 450) return; var b = e.target.closest('[data-g]'); if(b) w.__x(b.getAttribute('data-g') === '1'); else if(e.target === w) w.__x(false); });
   D.body.appendChild(w); try{ navigator.vibrate && navigator.vibrate([20, 40, 20]); }catch(e){}
  }); }
 function asksPay(o){ var k = ''; try{ k = bpPayKind(o.payment_method); }catch(e){} try{ return (k === 'cash' || k === 'card') && !(bpBn(o) && !(bpNet(o) > 0)) && !bpIsApp(o); }catch(e){ return false; } }
 function nm(o){ return '#' + E(o.id) + (o.customer_name ? ' · <bdi>' + E(o.customer_name) + '</bdi>' : ''); }
 if(typeof bpAddStatusLayer === 'function') bpAddStatusLayer(60, async function(id, to, next){
  var o = find(id), s = o && st(o); if(o && !SEEN[o.id]) SEEN[o.id] = {s: s, at: 0};
  if(o && to === 'Completato' && !(W.bpPayConfirmed && W.bpPayConfirmed[String(id)])){
   var k = '';
   if((s === 'Nuovo' || s === 'In preparazione') && food(o)) k = 'kit';
   else if(s === 'Pronto' && age(o.id) < 10000 && !asksPay(o)) k = 'now';
   if(k){ var y = await ask(L('È già stato consegnato?', 'اتسلّم فعلاً؟'), nm(o) + '<br>' + (k === 'kit' ? L('In cucina risulta ancora da finire.', 'لسه في المطبخ ما خلصش.') : L('È diventato pronto pochi secondi fa.', 'لسه بقى جاهز من ثواني.')), '✓ ' + L('Sì, consegnato', 'أيوه، اتسلّم'), L('No, lascia aperto', 'لأ، سيبه مفتوح')); if(!y){ try{ renderOrders(); }catch(e){} return false; } }
  }
  var r = await next(); see(); return r; });

 /* نفس مكان الدوسة: الزرار اتغير من أقل من ثانية = الدوسة دي كانت على الاسم القديم */
 W.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('#bpTl [data-tl^="nx:"],.bp22-next-btn'); if(!b) return; var i = (b.getAttribute('data-tl') || '').slice(3), c; if(!i){ c = b.closest('.order'); i = c && (/#(\d+)/.exec((c.querySelector('h3') || {}).textContent || '') || [])[1]; } if(!i) return;
  var t = Date.now(); see(); if(age(i) < 1100 || (NX[i] && t - NX[i] < 900)){ e.preventDefault(); e.stopImmediatePropagation(); return; } NX[i] = t; }, true);

 /* ---------- تعديل أوردر مقفول ---------- */
 if(typeof bpAddSaveLayer === 'function') bpAddSaveLayer(98, async function(next){
  var ed = null; try{ ed = editingOrderId; }catch(e){} var o = ed != null && find(ed), was = o && st(o); var r = await next();
  if(r && was === 'Completato'){ var z = find(ed) || o; if(st(z) === 'Completato') setTimeout(async function(){
    if(await ask(L('Questo ordine era già chiuso', 'الأوردر ده كان مقفول أصلاً'), nm(z) + '<br>' + L('Risulta «Ritirato». La modifica è salvata: deve tornare in cucina?', 'متسجل «Ritirato». التعديل اتحفظ: يرجع للمطبخ؟'), '👨‍🍳 ' + L('Sì, rimetti in cucina', 'أيوه، رجّعه للمطبخ'), L('No, resta chiuso', 'لأ، يفضل مقفول'))) try{ await updateOrderStatus(z.id, 'Nuovo'); }catch(e){ console.warn('[guardia]', e); } }, 350); }
  return r; });

 /* ---------- المكان ---------- */
 var DEV = 'bp_share_dev', noAuto = false, tryAt = 0, natAt = 0, busy = false;
 function phone(){ return Math.min(screen.width, screen.height) < 600; }
 function dev(){ try{ return !!localStorage.getItem(DEV) || !!W.BPNative; }catch(e){ return false; } }
 function mine(){ try{ return bpMyDeliveries().length; }catch(e){ return 0; } }
 async function fresh(){ /* تليفون تاني بنفس الحساب بيبعت دلوقتي: ما نزاحمهوش */ try{ var r = await sb.from('driver_locations').select('updated_at,active').eq('email', bpDrv.me()).maybeSingle(); return !!(r.data && r.data.active && Date.now() - new Date(r.data.updated_at).getTime() < 30000); }catch(e){ return false; } }
 async function keep(){
  var S = W.bpDrvShare; if(!S || !W.bpDrv || busy) return; var n = mine(); if(!n){ noAuto = false; bar(false); return; }
  if(S.on()){ try{ if(phone()) localStorage.setItem(DEV, '1'); }catch(e){} var z = Date.now() - S.last();
   if(W.BPNative && z > 40000 && Date.now() - natAt > 40000){ natAt = Date.now(); try{ bpNativeTrack(true); }catch(e){} }
   return bar(z > 75000 && 'stop'); }
  if(!phone() || !dev()) return bar(false);
  if(!noAuto && Date.now() - tryAt > 20000){ busy = true; tryAt = Date.now(); try{ if(!(await fresh())) W.bpDriverShareAuto && bpDriverShareAuto(); }catch(e){} busy = false; return; }
  if(Date.now() - tryAt > 6000 && !(await fresh())) bar('off'); }
 function bar(k){
  var b = D.getElementById('bpGpsB'); if(!k){ if(b) b.remove(); return; }
  if(!b){ b = D.createElement('button'); b.id = 'bpGpsB'; b.type = 'button'; b.className = 'no-print'; b.setAttribute('data-noar', '1'); b.onclick = function(){ noAuto = false; tryAt = Date.now(); try{ if(W.bpDrvShare.on()){ if(W.BPNative) bpNativeTrack(true); else W.__bpDrvResume && __bpDrvResume(); } else bpDrvShare.start(); }catch(e){} b.remove(); }; D.body.appendChild(b); }
  var t = '📡 ' + (k === 'off' ? L('Posizione spenta: il cliente non ti vede. Tocca per accenderla', 'مكانك مقفول، الزبون مش شايفك. دوس تشغّله') : L('Posizione ferma da oltre un minuto. Tocca per riavviarla', 'مكانك واقف من أكتر من دقيقة. دوس تشغّله تاني')); if(b.textContent !== t) b.textContent = t; }
 setInterval(function(){ if(!D.hidden) keep(); }, 4000);
 W.bpGuardia = {age: age, ask: ask, manual: function(){ noAuto = true; }, keep: keep};
})();
