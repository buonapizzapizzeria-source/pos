/* b38.339: اقتراح «تضيف مشروب / بطاطس؟» تحت السلة لو الأوردر فيه أكل رئيسي (بيتزا / بانينو / بيادينا) من غير مشروب أو بطاطس.
   شريط صغير مش بيقفل ولا بيمنع الحفظ: كبسة واحدة تضيف، ✕ تخفيه لحد ما السلة تفضى. الـMenu بيحسب مشروب+بطاطس. مفيش تأثير على الداتابيز. */
(function(){
  if(window.bpOrderSuggest) return;
  var off = false;
  function menuList(){ try{ return getActiveMenu() || []; }catch(e){ try{ return allMenu || []; }catch(e2){ return []; } } }
  function findP(rx){ var L = menuList(); for(var i = 0; i < L.length; i++){ if(rx.test(String(L[i].name || ''))) return L[i]; } return null; }
  function isMenuRow(it){ return !!it.menu || /^men[uù]\b/i.test(String(it.name || '')); }
  function analyze(){
    var r = {main: false, drink: false, fries: false};
    cart.forEach(function(it){
      var c = String(it.category || '') + ' ' + String(it.name || '');
      if(isMenuRow(it)){ r.main = true; r.drink = true; r.fries = true; return; }
      if(/bevand|bibit/i.test(String(it.category || ''))) r.drink = true;
      else if(/fritt/i.test(String(it.category || '')) && /patatin|fries/i.test(String(it.name || ''))) r.fries = true;
      else if(/pizz|panin|piadin|kebab/i.test(c) && !/vaschett|box/i.test(c)) r.main = true;
    });
    return r;
  }
  function add(rx){ var p = findP(rx); if(!p) return; try{ ssCartAdd(p, 'Normale', 1, [], []); renderCart(); }catch(e){ try{ bpWarn(e); }catch(_e){} } }
  function paint(){
    try{
      var box = document.getElementById('cart'); if(!box) return;
      var old = document.getElementById('bpSugBar'); if(old) old.remove();
      if(!cart || !cart.size){ off = false; return; }
      if(off) return;
      try{ if(typeof editingOrderId !== 'undefined' && editingOrderId != null) return; }catch(e){}
      var a = analyze(); if(!a.main) return;
      var chips = [];
      if(!a.drink && findP(/^coca\s+lattina/i)) chips.push(['🥤 + Coca 33cl', /^coca\s+lattina/i]);
      if(!a.fries && findP(/^patatine\s+fritte$/i)) chips.push(['🍟 + Patatine', /^patatine\s+fritte$/i]);
      if(!chips.length) return;
      var bar = document.createElement('div'); bar.id = 'bpSugBar';
      bar.style.cssText = 'margin:8px 0;padding:8px 10px;border:1.5px dashed #c9a24b;border-radius:12px;background:#fff8e6;display:flex;gap:8px;flex-wrap:wrap;align-items:center';
      var lb = document.createElement('span'); lb.style.cssText = 'font-weight:800;font-size:13px;flex:1 1 100%'; lb.textContent = 'تضيف؟ · Aggiungi?'; bar.appendChild(lb);
      chips.forEach(function(c){ var b = document.createElement('button'); b.type = 'button'; b.className = 'secondary'; b.style.cssText = 'font-weight:900;padding:8px 12px'; b.textContent = c[0]; b.onclick = function(){ add(c[1]); }; bar.appendChild(b); });
      var x = document.createElement('button'); x.type = 'button'; x.className = 'secondary'; x.style.cssText = 'margin-inline-start:auto;padding:8px 12px'; x.textContent = '✕'; x.title = 'No grazie · لا شكرًا'; x.onclick = function(){ off = true; bar.remove(); }; bar.appendChild(x);
      box.appendChild(bar);
    }catch(e){ try{ bpWarn(e); }catch(_e){} }
  }
  window.bpOrderSuggest = {paint: paint, analyze: analyze};
  if(typeof bpCartAfter === 'function') bpCartAfter(paint);
  else console.error('[bp] bpCartAfter mancante: suggerimento bibita/patatine non attivo');
})();
