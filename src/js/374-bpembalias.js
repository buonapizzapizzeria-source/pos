/* b38.302 · ربط صور المشروبات بعد تغيير الأسماء: الصور المدمجة (BP_EMB) مربوطة بالاسم، فبنضيف أسماء جديدة تشاور على نفس الصورة. مفيش مسح ولا تغيير في الداتابيز. */
(function(){
 'use strict';
 try{
  var E = window.BP_EMB; if(!E) return;
  var A = {
   'coca lattina 33cl':'coca', 'coca zero lattina 33cl':'coca zero', 'coca grande 1.5l':'coca grande',
   'fanta lattina 33cl':'fanta', 'sprite lattina 33cl':'sprite', 'pantera rosa':'pantera rosa (gamberetti)'
  };
  /* b38.304: foto vere (file in img/, non incorporate) per 3 pizze che non avevano foto */
  var F = {"speck rucola grana": "img/17b94ac7b0.jpg", "salsiccia e scamorza": "img/98584e42f4.jpg", "salsiccia": "img/25d8d7cb7a.jpg", "zola": "img/0847a161fb.jpg"};
  Object.keys(F).forEach(function(k){ if(!E[k]) E[k] = F[k]; });
  /* b38.562: صور بمكوناتها الحقيقية (الزولة كانت ناقصة) */
  var N = {'bomba atomica': 'img/pz-bomba.jpg', 'nany': 'img/pz-nany.jpg', 'sama': 'img/pz-sama.jpg', 'calzopizza': 'img/pz-calzopizza.jpg'}; Object.keys(N).forEach(function(k){ E[k] = N[k]; });
  Object.keys(A).forEach(function(k){ if(!E[k] && E[A[k]]) E[k] = E[A[k]]; });
 }catch(e){}
})();
