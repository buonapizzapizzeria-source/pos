/* ===== b38.497 · كل قسم يفتح على شكله الجديد في نفس اللحظة =====
   الشاشات الجديدة كانت بتترسم من مؤقت (كل ثانية تقريبًا)، فالشكل القديم كان بيبان لحظة أول ما تفتح القسم.
   دلوقتي كل موديول بيسجّل رسمه في window.__bpNow = [[اسم القسم regex, دالة]]، وبيتنادى هنا جوه switchTab نفسها قبل ما المتصفح يرسم أي حاجة. */
(function(){
 'use strict';
 if(window.__bpNowOn || typeof bpAddTabLayer !== 'function') return; window.__bpNowOn = 1;
 bpAddTabLayer(9999, function(name, next){ var r = next(name); (window.__bpNow || []).forEach(function(x){ if(x[0].test(name)) try{ x[1](); }catch(e){ console.warn('[now]', name, e); } }); return r; });
})();
