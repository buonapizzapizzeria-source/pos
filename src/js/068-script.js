
try{
 (function(){
 function flags(g){ return (g.parts || []).map(function(nm, i){ return bpGustiPartHasFries(nm, (g.mods && g.mods[i]) || []); }); }
 function hiWord(t){ return String(t).replace(/patatin\w*|\bpatat[ea]\b/ig, function(w){ return '<span class="gx-frw">' + w + '</span>'; }); }
 if(typeof bpAddGustiLayer === 'function') bpAddGustiLayer(20, function(g, next){
 var h = next(g), fl = flags(g);
 if(!fl.some(Boolean)) return h;
 var segs = h.split('<div class="gx-p">'), out = segs[0];
 for(var i = 1; i < segs.length; i++){
 var s = segs[i], on = !!fl[i - 1];
 if(on){
 s = s.replace('<div class="gx-n">', '<div class="gx-n gx-nfr">');
 s = s.replace('</div>', '<span class="gx-frt">🍟 PATATINE</span></div>');
 s = s.replace(/<small>([\s\S]*?)<\/small>/, function(m, inner){ return '<small>' + hiWord(inner) + '</small>'; });
 }
 out += (on ? '<div class="gx-p gx-fp">' : '<div class="gx-p">') + s;
 }
 return out;
 });
 else console.error('[bp] bpAddGustiLayer mancante: patatine sui gusti (schermo) non attivo');
 if(typeof bpAddGustiPrintLayer === 'function') bpAddGustiPrintLayer(20, function(g, next){
 var h = next(g), fl = flags(g);
 if(!fl.some(Boolean)) return h;
 var key = '<div style="display:flex;align-items:flex-start;gap:6px;border-left:3px solid #000;padding-left:6px">';
 var segs = h.split(key), out = segs[0];
 for(var i = 1; i < segs.length; i++){
 var s = segs[i], on = !!fl[i - 1];
 if(on){
 s = s.replace('font-size:15px;font-weight:900;line-height:1.15">', 'font-size:15px;font-weight:900;line-height:1.15;font-style:italic;text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:2px">');
 s = s.replace('</div>', ' <span style="display:inline-block;background:#000;color:#fff;font-size:10px;font-style:normal;padding:0 5px;border-radius:4px;-webkit-print-color-adjust:exact;print-color-adjust:exact">🍟 PATATINE</span></div>');
 s = s.replace(/(font-size:10\.5px;font-weight:700;line-height:1\.15">)([\s\S]*?)(<\/div>)/, function(m, a, inner, c){ return a + String(inner).replace(/patatin\w*|\bpatat[ea]\b/ig, function(w){ return '<b style="text-decoration:underline">' + w + '</b>'; }) + c; });
 out += key.replace('border-left:3px solid #000', 'border-left:6px solid #000') + s;
 } else out += key + s;
 }
 return out;
 });
 else console.error('[bp] bpAddGustiPrintLayer mancante: patatine sui gusti (stampa) non attivo');
 })();
}catch(e){ console.warn('[bp] gusti patatine', e); }
