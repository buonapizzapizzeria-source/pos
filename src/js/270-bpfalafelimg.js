
/* foto falafel: ovunque compaia "Falafel" come ingrediente / extra / aggiunta (non nei prodotti panino, piadina, vaschetta, box, menu...) */
(function(){
 var SRC=(window.__BPI[160]||"");
 function isFal(n){
  var s=String(n==null?"":n).toLowerCase();
  if(!/falafel|\u0641\u0644\u0627\u0641\u0644/.test(s)) return false;
  return !/panin|piadin|vaschett|\bbox\b|men[u\u00f9]|kebab|kebap|calzon|pizza|burger|durum|wrap/.test(s);
 }
 function img(){ return '<img class="ing-real bp-falimg" alt="Falafel" decoding="async" style="object-fit:cover" src="'+SRC+'">'; }
 window.bpFalafelIco=function(n){ return isFal(n)?img():""; };
 function hook(){
  ["ingIcon","bpPh","bpQIcon"].forEach(function(fn){
   var o=window[fn]; if(typeof o!=="function"||o.__bpFal) return;
   var w=function(n){ return isFal(n)?img():o.apply(this,arguments); };
   w.__bpFal=1; window[fn]=w;
  });
 }
 hook();
 [300,1500,4000].forEach(function(t){ setTimeout(hook,t); });
})();
