
/* immagine kebab INCORPORATA nel file (nessuna cartella images/ da caricare): ogni ingrediente/aggiunta "Kebab" o "Carne", e il pulsante SOLO CARNE */
(function(){
 var SRC=(window.__BPI[158]||"");
 function isK(n){ var s=String(n==null?"":n).toLowerCase(); return /\bkebab\b|\bkebap\b|\bcarne\b|d[o\u00f6]ner|\u0643\u0628\u0627\u0628|\u0644\u062d\u0645/.test(s) && !/panin|piadin|pizza|men[u\u00f9]|salumi|salame|salsa|insalat/.test(s); }
 function tile(){ return '<img class="ing-real bp-kebabimg" alt="Kebab" decoding="async" src="'+SRC+'">'; }
 window.bpKebabIsK=isK;
 window.bpKebabIcon=function(){ return '<img class="bp-kimg" alt="Kebab" decoding="async" src="'+SRC+'">'; };
 ["ingIcon","bpPh","bpQIcon"].forEach(function(fn){
  var o=window[fn]; if(typeof o!=="function") return;
  window[fn]=function(n){ return isK(n) ? tile() : o.apply(this,arguments); };
 });
})();
