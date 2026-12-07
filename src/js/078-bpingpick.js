(function(){
 function isPizza(p){ try{ return getProductKind(p) === "pizza"; }catch(e){ return /pizz/i.test(String((p && p.category) || "")); } }
 window.arBaseHas = function(p, ing){
 var k = ingNorm(ing);
 return parseIngredients((p && p.description) || "").some(function(g){ return ingNorm(g) === k; });
 };
 window.arPizzasWith = function(ing){
 return getActiveMenu().filter(function(p){ return isPizza(p) && arBaseHas(p, ing); });
 };
 window.bpShowChoice = function(ing, opts, onPick){
 var __ct = window.__bpChoiceTitle || ""; window.__bpChoiceTitle = "";
 var old = document.getElementById("bpChoice"); if(old) old.remove();
 var d = document.createElement("div"); d.id = "bpChoice";
 d.style.cssText = "position:fixed;inset:0;z-index:2147483600;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;padding:12px";
 var box = document.createElement("div");
 box.style.cssText = "background:#fff;color:#101828;border-radius:18px;padding:14px;width:min(560px,100%);max-height:80vh;overflow:auto;box-sizing:border-box";
 var h = document.createElement("div"); h.style.cssText = "font-weight:900;font-size:17px;margin-bottom:10px";
 h.textContent = __ct || ("Quale pizza con \"" + ing + "\"?");
 box.appendChild(h);
 opts.forEach(function(p){
 var b = document.createElement("button"); b.type = "button";
 b.style.cssText = "display:flex;justify-content:space-between;align-items:center;width:100%;min-height:56px;margin:6px 0;padding:10px 14px;border-radius:14px;border:2px solid #d92d20;background:#fff;color:#101828;font-weight:800;font-size:16px";
 var pr = ""; try{ pr = pkSizePrice(p, "Normale"); }catch(e){}
 b.innerHTML = "<span></span><span></span>";
 b.firstChild.textContent = p.name;
 b.lastChild.textContent = pr !== "" ? euro(pr) : "";
 b.onclick = function(){ d.remove(); onPick(p); };
 box.appendChild(b);
 });
 var c = document.createElement("button"); c.type = "button";
 c.style.cssText = "width:100%;min-height:48px;margin-top:6px;border-radius:14px;border:0;background:#eef0f4;color:#344054;font-weight:800";
 c.textContent = "Annulla";
 c.onclick = function(){ d.remove(); };
 box.appendChild(c);
 d.appendChild(box);
 d.onclick = function(e){ if(e.target === d) d.remove(); };
 document.body.appendChild(d);
 };
})();