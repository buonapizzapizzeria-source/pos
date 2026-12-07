(function(){
 window.arIsPizza = function(p){ try{ return getProductKind(p) === "pizza"; }catch(e){ return /pizz/i.test(String((p && p.category) || "")); } };
 // FALLBACK dinamico (nessun nome fisso): usato SOLO se la frase non coincide con una pizza del menu live; toglie dalla pizza base gli ingredienti non nominati
 window.arAutoRem = function(p, ing){
 var want = ingNorm(ing);
 return parseIngredients((p && p.description) || "").filter(function(g){
 var k = ingNorm(g);
 return k !== want && !/^(pom|pomodoro|mozz|mozzarella)/.test(k);
 });
 };
 // se il parser fallisce non deve restare muto: mostra l'errore
 if(typeof bpAddArProcessLayer === 'function') bpAddArProcessLayer(10, function(t, a, next){
 try{ return next(t, a); }catch(e){
 console.error("[bp] arProcess", e);
 try{ ssToast("Errore riconoscimento: " + (e && e.message ? e.message : e), true); }catch(x){}
 return false;
 }
 });
 else console.error('[bp] bpAddArProcessLayer mancante: protezione errori del lettore ordini non attiva');
})();