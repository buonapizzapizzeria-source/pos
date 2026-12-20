/* b38.335: ملاحظات الأوردر تنزل تحت الصنف المقصود (مطبخ + إيصال).
   وقت الطباعة بس: بتتقسم ملاحظة الأوردر لجمل، والجملة اللي بتبدأ باسم صنف في الأوردر
   بتتنقل تحت الصنف ده كسطر NOTE، والباقي يفضل في صندوق NOTE فوق.
   مفيش أي تعديل في بيانات الأوردر المحفوظة. */
(function(){
  if(window.bpItemNotes) return;
  var SKIP = {la:1, il:1, lo:1, le:1, i:1, gli:1, una:1, un:1, uno:1, per:1, sulla:1, sul:1, nella:1, nel:1, alla:1, al:1, della:1, del:1, pizza:1, pizze:1, menu:1, x:1};
  var KEEP_RE = /allerg|glutine|celiac|lattos|intoller|frutta a guscio|arachid|noci/i; /* الحساسية تفضل فوق دايمًا */
  function norm(s){
    s = String(s == null ? '' : s).toLowerCase();
    try{ s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }catch(e){}
    return s.replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function nameTokens(it){
    var base = '';
    try{ base = splitProductAndMods(it.product_name).baseName; }catch(e){ base = String(it.product_name || '').replace(/\s*\(.*$/, ''); }
    return norm(base).split(' ').filter(function(t){ return t && !SKIP[t] && !/^\d+$/.test(t); });
  }
  function matchSeg(seg, cands){
    var words = seg.split(/\s+/).filter(Boolean), nw = words.map(norm), best = null, i0 = 0;
    while(i0 < words.length && (nw[i0] === '' || SKIP[nw[i0]] || /^\d+$/.test(nw[i0]))) i0++;
    cands.forEach(function(c){
      if(!c.tok.length) return;
      var k = 0, i = i0;
      while(k < c.tok.length && i < words.length && nw[i] === c.tok[k]){ k++; i++; }
      if(k === c.tok.length && (!best || c.tok.length > best.n)) best = {idx: c.idx, n: c.tok.length, rest: words.slice(i).join(' ')};
    });
    if(!best) return null;
    best.rest = best.rest.replace(/^[\s:\-–—,]+/, '').replace(/[\s.]+$/, '').trim();
    return best.rest ? best : null;
  }
  window.bpItemNotes = {
    /* بيرجّع {o, items} نسخ جديدة، أو null لو مفيش حاجة تتنقل */
    apply: function(o, items){
      try{
        if(!o || !items || !items.length || typeof splitTimeAndNotes !== 'function') return null;
        var raw = String(o.notes || ''), clean = String(splitTimeAndNotes(raw).cleanNotes || '').trim();
        if(!clean || raw.indexOf(clean) < 0) return null;
        var cands = [];
        items.forEach(function(it, idx){ if(it && !(typeof bpIsSvc === 'function' && bpIsSvc(it.product_name))) cands.push({idx: idx, tok: nameTokens(it)}); });
        var segs = clean.split(/\s*[;\n|]\s*|\.\s+/).map(function(s){ return s.replace(/[\s.]+$/, '').trim(); }).filter(Boolean);
        var per = {}, keep = [], moved = 0;
        segs.forEach(function(s){
          var m = KEEP_RE.test(s) ? null : matchSeg(s, cands);
          if(m){ (per[m.idx] = per[m.idx] || []).push(m.rest); moved++; } else keep.push(s);
        });
        if(!moved) return null;
        var o2 = Object.assign({}, o, {notes: raw.replace(clean, keep.join('. '))});
        var items2 = items.map(function(it, idx){ return per[idx] ? Object.assign({}, it, {_bpNote: per[idx]}) : it; });
        return {o: o2, items: items2};
      }catch(e){ try{ bpWarn(e); }catch(_e){} return null; }
    }
  };
})();
