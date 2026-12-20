/* b38.337: voce — le bibite dette in modo comune combaciano col prodotto giusto.
   Prima «coca cola» finiva su «Olive cipolle» e «coca zero» su «Cheddar Fries» (match fonetico). Ora il testo viene
   portato al nome esatto del listino PRIMA del parser: coca / coca cola / coca in lattina = Coca Lattina 33cl,
   coca zero = Coca Zero Lattina 33cl, coca grande / 1,5 = Coca Grande 1.5L. Livello esterno (60), non tocca gli altri. */
(function(){
  if(typeof bpAddArParseLayer !== 'function'){ console.error('[bp] bpAddArParseLayer mancante: bibite voce non attive'); return; }
  bpAddArParseLayer(60, function(text, next){
    var t = String(text == null ? '' : text);
    try{
      t = t.replace(/\bkebab\s+(piadina|panino)\b/gi, function(m, w){ return w.toLowerCase() + ' kebab'; }) /* «kebab piadina» = Piadina Kebab */
           .replace(/\bcoca\s*(?:cola\s*)?zero\b(?:\s+in\s+lattina|\s+lattina)?/gi, 'Coca Zero Lattina 33cl')
           .replace(/\bcoca\s*(?:cola\s*)?(?:grande|1\s*[.,]\s*5(?:\s*(?:l|lt|litri))?|da\s+(?:un\s+)?litro\s+e\s+mezzo|(?:un\s+)?litro\s+e\s+mezzo)\b/gi, 'Coca Grande 1.5L')
           .replace(/\bcoca(?:\s+cola)?(?:\s+in\s+lattina|\s+lattina)?\b(?!\s*(?:zero|grande|lattina\s+33|\d))/gi, 'Coca Lattina 33cl');
    }catch(e){ try{ bpWarn(e); }catch(_e){} t = String(text == null ? '' : text); }
    return next(t);
  });
})();
