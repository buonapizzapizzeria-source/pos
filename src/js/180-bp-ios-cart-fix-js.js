
(function(){try{var r=document.documentElement;
function fix(){try{var h=document.querySelector('header');if(!h)return;r.style.setProperty('--p64-top',Math.max(0,Math.round(h.getBoundingClientRect().bottom))+'px');}catch(e){}}
var t;function later(){clearTimeout(t);t=setTimeout(fix,60);setTimeout(fix,420);}
new MutationObserver(later).observe(r,{attributes:true,attributeFilter:['class']});
var h=document.querySelector('header');if(h)h.addEventListener('transitionend',fix);
window.addEventListener('resize',later);window.addEventListener('orientationchange',later);later();
}catch(e){console.error('[bp] ios-cart-fix',e)}})();
