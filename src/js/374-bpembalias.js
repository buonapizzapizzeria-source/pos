/* b38.302 · ربط صور المشروبات بعد تغيير الأسماء: الصور المدمجة (BP_EMB) مربوطة بالاسم، فبنضيف أسماء جديدة تشاور على نفس الصورة. مفيش مسح ولا تغيير في الداتابيز. */
(function(){
 'use strict';
 try{
  var E = window.BP_EMB; if(!E) return;
  var A = {
   'coca lattina 33cl':'coca', 'coca zero lattina 33cl':'coca zero', 'coca grande 1.5l':'coca grande',
   'fanta lattina 33cl':'fanta', 'sprite lattina 33cl':'sprite', 'pantera rosa':'pantera rosa (gamberetti)'
  };
  Object.keys(A).forEach(function(k){ if(!E[k] && E[A[k]]) E[k] = E[A[k]]; });
 }catch(e){}
})();
