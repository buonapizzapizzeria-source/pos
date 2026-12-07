
try{
 if(typeof bpAddGustiLayer === 'function') bpAddGustiLayer(10, function(g, next){
 var h = next(g);
 (g.parts || []).forEach(function(nm){ var ing = bpGustiIng(nm); if(!ing) return; h = h.replace('<small>' + esc(ing) + '</small>', '<small>' + bpGustiIngInner(nm) + '</small>'); });
 return h;
 });
 else console.error('[bp] bpAddGustiLayer mancante: logo ingredienti sui gusti (schermo) non attivo');
 if(typeof bpAddGustiPrintLayer === 'function') bpAddGustiPrintLayer(10, function(g, next){
 var h = next(g);
 (g.parts || []).forEach(function(nm){ var ing = bpGustiIng(nm); if(!ing) return; h = h.replace('>' + esc(ing) + '</div>', '>' + bpGustiIngInner(nm) + '</div>'); });
 return h;
 });
 else console.error('[bp] bpAddGustiPrintLayer mancante: logo ingredienti sui gusti (stampa) non attivo');
}catch(e){ console.warn('[bp] logo gusti', e); }
