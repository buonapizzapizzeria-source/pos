
/* pizza a gusti: i gusti uguali si raggruppano (es. 3/4 TONNO E CIPOLLA + 1/4 MARGHERITA) -> ricevuta/comanda molto piu' corta */
try{
 (function(){
 function groupG(g){
 var tot = (g.parts || []).length; if(tot < 3) return null;
 var map = {}, parts = [], mods = [], cnt = [];
 g.parts.forEach(function(nm, i){
 var md = (g.mods && g.mods[i]) || [], key = String(nm).toLowerCase() + '|' + md.join(',').toLowerCase();
 if(map[key] == null){ map[key] = parts.length; parts.push(nm); mods.push(md); cnt.push(0); }
 cnt[map[key]]++;
 });
 if(parts.length === tot) return null;
 return {g2: Object.assign({}, g, {parts: parts, mods: mods}), cnt: cnt, tot: tot};
 }
 function pieOf(cnt, tot){
 var cols = ['#fbbf24', '#ef4444', '#f97316', '#84cc16'], st = [], a = 0;
 cnt.forEach(function(c, i){
 var w = 360 * c / tot, e = a + w;
 st.push(cols[i % 4] + ' ' + a + 'deg ' + (e - 4) + 'deg', '#111 ' + (e - 4) + 'deg ' + e + 'deg'); a = e;
 });
 return 'conic-gradient(' + st.join(',') + ')';
 }
 if(typeof bpAddGustiLayer === 'function') bpAddGustiLayer(30, function(g, next){
 var gr = null; try{ gr = groupG(g); }catch(e){}
 if(!gr) return next(g);
 var h = next(gr.g2), k = 0, n = (h.match(/<span class="gx-f">[^<]*<\/span>/g) || []).length;
 if(n !== gr.cnt.length) return next(g);
 h = h.replace(/<span class="gx-f">[^<]*<\/span>/g, function(){ var c = gr.cnt[k++]; return '<span class="gx-f gx-cnt">' + c + '/' + gr.tot + '</span>'; });
 h = h.replace(/<em>[^<]*<\/em>/g, '');
 h = h.replace(/(<span class="gx-pie" style="background:)[^"]*(")/, function(m, a, b){ return a + pieOf(gr.cnt, gr.tot) + b; });
 return h;
 });
 else console.error('[bp] bpAddGustiLayer mancante: gusti raggruppati (schermo) non attivo');
 if(typeof bpAddGustiPrintLayer === 'function') bpAddGustiPrintLayer(30, function(g, next){
 var gr = null; try{ gr = groupG(g); }catch(e){}
 if(!gr) return next(g);
 var h = next(gr.g2), k = 0, re = /(<span style="display:inline-block;flex:none;)width:19px;height:19px;line-height:17px;(border:1\.5px solid #000;)border-radius:50%;(text-align:center;font-size:12px;font-weight:900">)[^<]*(<\/span>)/g;
 var n = (h.match(re) || []).length;
 if(n !== gr.cnt.length) return next(g);
 return h.replace(re, function(m, a, b, c, d){ var cc = gr.cnt[k++]; return a + 'min-width:28px;height:19px;line-height:17px;padding:0 4px;box-sizing:border-box;' + b + 'border-radius:10px;' + c + cc + '/' + gr.tot + d; });
 });
 else console.error('[bp] bpAddGustiPrintLayer mancante: gusti raggruppati (stampa) non attivo');
 })();
}catch(e){ console.warn('[bp] gusti raggruppati', e); }
