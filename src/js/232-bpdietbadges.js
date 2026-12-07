
/* immagini badge incorporate (WebP, sfondo trasparente) e aggancio alle funzioni icona esistenti */
(function(){
 var SRC={gf:(window.__BPI[155]||""),lf:(window.__BPI[156]||""),ig:(window.__BPI[157]||"")};
 var ALT={gf:"Senza glutine",lf:"Senza lattosio",ig:"Impasto integrale"};
 function kind(n){
  var s=String(n==null?"":n).toLowerCase();
  if(/glutin|gluten/.test(s)) return "gf";
  if(/lattosio|lactose/.test(s)) return "lf";
  if(/integrale/.test(s)) return "ig";
  return "";
 }
 function img(k){ return '<img class="bp-badge" alt="'+ALT[k]+'" decoding="async" src="'+SRC[k]+'">'; }
 window.bpDietKind=kind;
 window.bpDietIco=function(n){ var k=kind(n); return k?img(k):""; };
 var oI=window.ingIcon; if(typeof oI==="function") window.ingIcon=function(n){ var k=kind(n); return k?img(k):oI.apply(this,arguments); };
 var oP=window.bpPh; if(typeof oP==="function") window.bpPh=function(n){ var k=kind(n); return k?img(k):oP.apply(this,arguments); };
 var oQ=window.bpQIcon; if(typeof oQ==="function") window.bpQIcon=function(n){ var k=kind(n); return k?img(k):oQ.apply(this,arguments); };
 window.bpDoughImg=function(kd){ return img(kd==="i"?"ig":"gf"); };
})();
