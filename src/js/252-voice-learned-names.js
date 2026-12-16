
/* v53: i nomi appresi (prodotti e ingredienti) valgono anche per il lettore vocale LOCALE: il testo parlato viene riscritto prima di ogni lettore */
(function(){
  if(window.__gemAlRw) return; window.__gemAlRw = 1;
  try{
    if(typeof bpAddArParseLayer === 'function') bpAddArParseLayer(20, function(t, next){ return next(gemAliasRewrite(t)); });
    else console.error('[bp] bpAddArParseLayer mancante: alias appresi (lettore locale) non attivi');
    if(typeof bpAddSpokenLayer === 'function') bpAddSpokenLayer(80, function(t, isAuto, next){ return next(gemAliasRewrite(t), isAuto); });
    else console.error('[bp] bpAddSpokenLayer mancante: alias appresi (voce) non attivi');
  }catch(e){ try{ bpWarn(e); }catch(_){} }
})();
