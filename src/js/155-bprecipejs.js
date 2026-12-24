
/* ===== b38.76 · ricetta uguale a una pizza del listino: (1) carrello: pizza + Senza/Extra = ingredienti identici a un'altra pizza -> diventa quella pizza al suo prezzo (anche dopo modifica Ingredienti sulla riga); (2) voce: «prosciutto wurstel» detto di seguito = UNA pizza (Miami Beach) invece di due righe. Solo livelli nuovi: bpCartBefore + bpAddSpokenLayer(110). ===== */
(function(){
 'use strict';
 try{
  function prodOf(it){ try{ var m = getActiveMenu() || []; for(var i = 0; i < m.length; i++) if(String(m[i].id) === String(it.menu_id)) return m[i]; }catch(e){} return null; }
  function plain(it){ return it && !it.menu && !(it.removedIngs && it.removedIngs.length) && !(it.addedIngs && it.addedIngs.length) && it.size === 'Normale'; }
  function flash(n){ try{ bpFlash('✨ ' + n); }catch(e){} }
  /* 1) carrello */
  bpCartBefore(function(){
   try{
    if(!window.bpRecipeFit) return;
    var ents = Array.from(cart.entries()), changed = false, out = [], idx = {}, named = null;
    ents.forEach(function(e){
     var k = e[0], it = e[1], rem = it.removedIngs || [], add = it.addedIngs || [];
     if(it.menu || /baby/i.test(String(it.size || '')) || !it.menu_id || !(rem.length || add.length)){ out.push([k, it]); return; }
     var p = prodOf(it), f = p ? window.bpRecipeFit(p, it.size, rem, add) : null, q = f && f.p;
     if(!q){ out.push([k, it]); return; }
     var base = pkSizePrice(q, it.size), ex = 0; f.add.forEach(function(a){ ex += Number(ingPrice(a)) || 0; }); ex = Math.round(ex * 100) / 100; var nk = q.id + '-' + it.size + '-' + ([].concat(f.rem, f.add, ex > 0 ? 'ext' + ex : '').filter(Boolean).join('_') || 'base') + (it.itemNote ? '|n:' + it.itemNote : '');
     var ni = Object.assign({}, it, {menu_id: q.id, name: q.name, category: q.category || '', baseDesc: q.description || '', basePrice: base, extraPrice: ex, price: Math.round((base + ex) * 100) / 100, removedIngs: f.rem.slice(), addedIngs: f.add.slice()});
     changed = true; named = q.name; out.push([nk, ni]);
    });
    if(!changed) return;
    var seen = {}, res = [];
    out.forEach(function(e){ if(seen[e[0]] !== undefined){ res[seen[e[0]]][1].qty += e[1].qty; } else { seen[e[0]] = res.length; res.push([e[0], Object.assign({}, e[1])]); } });
    cart.clear(); res.forEach(function(e){ cart.set(e[0], e[1]); });
    flash(named);
   }catch(e){ try{ console.warn('[bp] recipe cart', e); }catch(_){} }
  });
  /* 2) voce: due pizze dette di seguito senza congiunzione = una pizza con quegli ingredienti */
  function esc(s){ return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function voiceMerge(t, before){
   try{
    var tt = ingNorm(String(t || '')), news = [];
    cart.forEach(function(v, k){ var d = v.qty - (before[k] || 0); if(d === 1 && plain(v)) news.push({k: k, it: v}); });
    if(news.length >= 2 && window.bpRecipeSwap){
     for(var i = 0; i < news.length; i++) for(var j = 0; j < news.length; j++){
      if(i === j) continue;
      var A = news[i], B = news[j], a = ingNorm(A.it.name), b = ingNorm(B.it.name);
      if(!new RegExp('(^|\\s)' + esc(a) + '\\s+(con\\s+)?' + esc(b) + '(\\s|$)').test(tt)) continue;
      var pa = prodOf(A.it), pb = prodOf(B.it); if(!pa || !pb) continue;
      var q = window.bpRecipeSwap(pa, 'Normale', [], (parseIngredients(pb.description) || []).filter(function(x){ return (parseIngredients(pa.description) || []).map(ingNorm).indexOf(ingNorm(x)) < 0; }));
      if(!q || String(q.id) === String(pb.id)) continue;
      var ca = cart.get(A.k), cb = cart.get(B.k); if(!ca || !cb) continue;
      if(ca.qty > 1) ca.qty -= 1; else cart.delete(A.k);
      if(cb.qty > 1) cb.qty -= 1; else cart.delete(B.k);
      ssCartAdd(q, 'Normale', 1, [], [], false);
      renderCart(); flash(q.name);
      return;
     }
    }
   }catch(e){ try{ console.warn('[bp] recipe voce', e); }catch(_){} }
  }
  /* 3) lettore vocale (arParse, livello 46 = sopra «prima il menu»): (a) «prosciutto wurstel» detto di seguito (senza e/più) = UNA pizza se gli ingredienti uniti sono una pizza del listino; (b) «beach/bich» di «Miami Beach» non diventa «Bacio» */
  function arEsc(s){ return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  if(typeof bpAddArParseLayer === 'function') bpAddArParseLayer(46, function(text, next){
   var items = next(text);
   try{
    var tt = ingNorm(String(text || '')), raw = ingNorm(String(window.__arOriginal || window.__arRawSpoken || text || ''));
    if(items && items.length){
     if(/(^|\s)(beach|bich|bic|bitch|bech|biche|beech)(\s|$)/.test(tt + ' ' + raw) && !/bacio|abbracci/.test(tt + ' ' + raw)){
      var keep = items.filter(function(it){ return !(it && it.p && /^bacio$/i.test(String(it.p.name || '').trim())); });
      if(keep.length !== items.length){ var up = items.unparsed; items = keep; items.unparsed = up; }
     }
     for(var i = 0; i + 1 < items.length; i++){
      var A = items[i], B = items[i + 1];
      var ok = function(x){ return x && !x.choice && !x.half && !x.menu && !x.baby && x.p && x.size !== 'Maxi' && !(x.rem && x.rem.length) && !(x.add && x.add.length); };
      if(!ok(A) || !ok(B) || A.qty !== B.qty || !arIsPizza(A.p) || !arIsPizza(B.p) || String(A.p.id) === String(B.p.id)) continue;
      var a = ingNorm(A.p.name), b = ingNorm(B.p.name);
      if(!new RegExp('(^|\\s)' + arEsc(a) + '\\s+(con\\s+)?' + arEsc(b) + '(\\s|$)').test(raw) && !new RegExp('(^|\\s)' + arEsc(a) + '\\s+(con\\s+)?' + arEsc(b) + '(\\s|$)').test(tt)) continue;
      var baseA = (parseIngredients(A.p.description) || []).map(ingNorm);
      var extra = (parseIngredients(B.p.description) || []).filter(function(x){ return baseA.indexOf(ingNorm(x)) < 0; });
      var hit = window.bpRecipeSwap ? window.bpRecipeSwap(A.p, 'Normale', [], extra) : null;
      if(!hit || String(hit.id) === String(A.p.id) || String(hit.id) === String(B.p.id)) continue;
      var up2 = items.unparsed;
      items.splice(i, 2, {p: hit, qty: A.qty, explicit: !!(A.explicit || B.explicit), size: 'Normale', baby: false, rem: [], add: [], menu: false});
      items.unparsed = up2;
     }
    }
   }catch(e){ try{ console.warn('[bp] recipe parse', e); }catch(_){} }
   return items;
  });
  function snap(){ var b = {}; try{ cart.forEach(function(v, k){ b[k] = v.qty; }); }catch(e){} return b; }
  /* il microfono «Parla» passa da arProcess, la barra/testo da processSpokenOrder: si aggancia a entrambi (l'unione e' idempotente) */
  if(typeof bpAddSpokenLayer === 'function') bpAddSpokenLayer(110, function(t, isAuto, next){ var b = snap(), r = next(t, isAuto); voiceMerge(t, b); return r; });
  if(typeof bpAddArProcessLayer === 'function') bpAddArProcessLayer(100, function(t, a, next){ var b = snap(), r = next(t, a); voiceMerge(t, b); return r; });
 }catch(e){ try{ console.error('[bp] bpRecipeJs', e); }catch(_){} }
})();
