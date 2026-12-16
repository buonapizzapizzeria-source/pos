/* b38.145 · bpW: كتابة في الشاشة بس لو القيمة اتغيرت (خطوة 4، جزء 2).
   المؤقتات اللي بتحدّث زرار/شارة كل ثانية كانت بتكتب نفس القيمة تاني، والمتصفح بيعيد حساب الشكل على الفاضي.
   ما بنغيّرش أي سلوك: لو القيمة مختلفة بتتكتب عادي.
   رجوع: localStorage.bp_wguard='0' = كل الكتابات بتحصل زي الأول. */
(function(){
 var on = true; try{ on = localStorage.getItem('bp_wguard') !== '0'; }catch(e){}
 /* طبقة اللغة (وضع إيطالي بس / عربي) بتعدّل النص بعد ما يتكتب؛ فبنعتبر الشكل المترجم «نفس القيمة» عشان ما يحصلش شد وجذب */
 function view(v){ try{ return (window.BPAR && BPAR.view) ? String(BPAR.view(v)) : v; }catch(e){ return v; } }
 function eq(cur, v){ return cur === v || (typeof cur === 'string' && cur !== '' && cur === view(v)); }
 function same1(e, v){ var f = e.firstChild; return v === '' ? !f : (!!f && f === e.lastChild && f.nodeType === 3 && eq(f.data, v)); }
 window.bpW = {
  on: on,
  /* textContent */
  txt: function(e, v){ if(!e) return false; v = v == null ? '' : String(v); if(on && same1(e, v)) return false; e.textContent = v; return true; },
  /* innerHTML: بنقارن بالـHTML اللي كتبناه آخر مرة + شكله الحالي (لو حد تاني غيّره بنكتب تاني) */
  html: function(e, h){ if(!e) return false; h = h == null ? '' : String(h); if(on && e.__bpWh === h && e.innerHTML === e.__bpWs) return false; e.innerHTML = h; e.__bpWh = h; e.__bpWs = e.innerHTML; return true; },
  attr: function(e, n, v){ if(!e) return false; if(v == null || v === false){ if(on && !e.hasAttribute(n)) return false; e.removeAttribute(n); return true; } v = v === true ? '' : String(v); if(on && eq(e.getAttribute(n), v)) return false; e.setAttribute(n, v); return true; },
  /* className كامل */
  cn: function(e, v){ if(!e) return false; v = String(v); if(on && e.className === v) return false; e.className = v; return true; },
  /* classList.toggle(c, on) */
  cls: function(e, c, s){ if(!e) return false; s = !!s; if(on && e.classList.contains(c) === s) return false; e.classList.toggle(c, s); return true; },
  /* خاصية زي disabled / hidden / title */
  prop: function(e, p, v){ if(!e) return false; if(on && (e[p] === v || (typeof v === 'string' && eq(e[p], v)))) return false; e[p] = v; return true; }
 };
})();
