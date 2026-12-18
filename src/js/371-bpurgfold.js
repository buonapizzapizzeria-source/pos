/* b38.286 · تنبيه التأخير (#urgencyRadarBanner) مطوي افتراضياً: سطر واحد صغير، وبلمسة يتفتح/يتطوي (يتحفظ الاختيار) */
(function(){
 var B = null;
 function open(){ try{ return localStorage.getItem('bp_ub_open') === '1'; }catch(e){ return false; } }
 function apply(){
  B = document.getElementById('urgencyRadarBanner'); if(!B) return;
  if(!B.__ubInit){
   B.__ubInit = 1;
   var b = document.createElement('button'); b.type = 'button'; b.className = 'bp-ub-tg'; b.setAttribute('aria-label', 'toggle'); b.textContent = '▾'; B.appendChild(b);
   B.addEventListener('click', function(e){
    if(e.target.closest && e.target.closest('button:not(.bp-ub-tg)')) return;
    var o = !B.classList.contains('bp-ub-open'); B.classList.toggle('bp-ub-open', o); try{ localStorage.setItem('bp_ub_open', o ? '1' : '0'); }catch(x){}
   });
  }
  B.classList.toggle('bp-ub-open', open());
 }
 setInterval(apply, 1500); document.addEventListener('DOMContentLoaded', apply); apply();
})();
