/* ===== b38.434 · حركة حية وخفيفة =====
   كل الحركات scale/opacity على كارت الشاشة (بتمشي مع سرعة الشاشة 60/90/120) ومن غير ما تلمس ستايل الأزرار. الرجوع: localStorage.bp_motion='0'. */
(function(){
 'use strict';
 if(window.bpMotion || !Element.prototype.animate) return; try{ if(localStorage.getItem('bp_motion') === '0' || matchMedia('(prefers-reduced-motion:reduce)').matches) return; }catch(e){}
 var cur = null, an = null;
 document.addEventListener('pointerdown', function(e){
  var b = e.target.closest && e.target.closest('button,[role=button],.bpm-tile,.order'); if(!b || b.disabled || b.closest('#bpCtr,#bpQk')) return; var w = b.offsetWidth; if(w > 700 || b.offsetHeight > 420) return;
  cur = b; an = b.animate([{scale: 1}, {scale: w > 260 ? .985 : .94}], {duration: 90, easing: 'ease-out', fill: 'forwards'});
 }, {passive: true, capture: true});
 function up(){ if(!cur) return; var b = cur, a = an, w = b.offsetWidth; cur = an = null; a.cancel(); b.animate([{scale: w > 260 ? .985 : .94}, {scale: w > 260 ? 1.006 : 1.03, offset: .5}, {scale: 1}], {duration: 240, easing: 'ease-out'}); }
 ['pointerup', 'pointercancel'].forEach(function(n){ document.addEventListener(n, up, {passive: true, capture: true}); });
 var last = '';
 function tabs(){ var t = document.querySelector('[id$="Tab"]:not(.hidden)'); var i = t && t.id; if(!i || i === last) return; if(last) t.animate([{opacity: .25}, {opacity: 1}], {duration: 190, easing: 'ease-out'}); last = i; }
 try{ var o = window.switchTab; if(typeof o === 'function') window.switchTab = function(){ var r = o.apply(this, arguments); try{ tabs(); }catch(e){} return r; }; }catch(e){}
 window.bpMotion = {on: true};
})();
