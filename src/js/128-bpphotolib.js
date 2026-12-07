
/* ===== v104 · Libreria foto ingredienti: foto reali collegate ai nomi, cache offline (IndexedDB), foto personalizzate dal responsabile ===== */
(function(){
try{
var MEALDB = "https://www.themealdb.com/images/ingredients/";
/* [regex sul nome normalizzato, nomi MealDB separati da |, titolo Wikipedia] — dal più specifico al più generico */
var MAP = [
 [/bresaola/, "", "Bresaola"],
 [/\bspeck\b/, "", "Speck"],
 [/mortadella/, "", "Mortadella"],
 [/nduja/, "", "%27Nduja"],
 [/guanciale/, "", "Guanciale"],
 [/porchetta/, "", "Porchetta"],
 [/burrata|stracciatella/, "", "Burrata"],
 [/\bbrie\b|camembert/, "", "Brie"],
 [/emmental|groviera|gruyere/, "", "Emmental_cheese"],
 [/fontina/, "", "Fontina"],
 [/taleggio/, "", "Taleggio_cheese"],
 [/mascarpone/, "", "Mascarpone"],
 [/integrale/, "", "Whole_wheat_flour"],
 [/glutine|gluten/, "", "Gluten-free_diet"],
 [/porcin/, "Porcini Mushrooms|Mushrooms", "Boletus_edulis"],
 [/funghi|champignon|fungo/, "Mushrooms|Chestnut Mushroom", "Agaricus_bisporus"],
 [/olive|olive nere|olive verdi/, "Black Olives|Green Olives|Olives", "Olive"],
 [/rucola|arugula/, "Rocket|Arugula", "Eruca_vesicaria"],
 [/carciof/, "Artichoke|Artichoke Hearts", "Artichoke"],
 [/cipoll/, "Onion|Red Onions", "Onion"],
 [/zucchin/, "Courgettes|Zucchini", "Zucchini"],
 [/aglio/, "Garlic|Garlic Clove", "Garlic"],
 [/melanzan/, "Aubergine|Eggplant", "Eggplant"],
 [/asparag/, "Asparagus", "Asparagus"],
 [/peperoncin|piccante/, "Chilli|Red Chilli|Chili Powder", "Chili_pepper"],
 [/peperon|pepper/, "Red Pepper|Green Pepper|Peppers", "Bell_pepper"],
 [/patatin|patat|fries|chips/, "Potatoes|Potato", "French_fries"],
 [/pomodor|pelati|tomato/, "Tomatoes|Tomato", "Tomato"],
 [/bufala|burrata/, "Mozzarella|Mozzarella Balls", "Buffalo_mozzarella"],
 [/mozzarell|mozz\b|fior di latte/, "Mozzarella|Mozzarella Balls", "Mozzarella"],
 [/gorgonzola|formaggio blu/, "Gorgonzola|Blue Cheese|Stilton", "Gorgonzola"],
 [/parmigian|grana|parmesan/, "Parmesan|Parmesan Cheese", "Parmigiano-Reggiano"],
 [/ricotta/, "Ricotta", "Ricotta"],
 [/provola|scamorza|provolone/, "Provolone|Cheddar Cheese", "Provolone"],
 [/formagg|cheddar|emmental|fontina|taleggio|stracchino/, "Cheddar Cheese|Cheese", "Cheese"],
 [/prosciutto crudo|crudo|parma/, "Prosciutto|Parma Ham|Ham", "Prosciutto"],
 [/prosciutto|cotto|ham/, "Ham|Gammon", "Ham"],
 [/salamino|salame|salami|pepperoni/, "Salami|Pepperoni", "Salami"],
 [/speck|bacon|pancetta/, "Bacon|Pancetta", "Bacon"],
 [/wurstel|wurst|frankfurt|hot dog/, "Sausages|Pork Sausages", "Frankfurter_Würstchen"],
 [/salsiccia/, "Sausages|Italian Sausages", "Italian_sausage"],
 [/tonno|tuna/, "Tuna", "Tuna"],
 [/acciug|alici/, "Anchovies", "Anchovy"],
 [/gambe|gamber|prawn|shrimp/, "Prawns|King Prawns|Shrimp", "Prawn"],
 [/cozz/, "Mussels", "Mussel"],
 [/uovo|uova|egg/, "Egg|Eggs", "Egg_as_food"],
 [/ananas/, "Pineapple", "Pineapple"],
 [/mais|sweetcorn|corn/, "Sweetcorn|Corn Flour", "Maize"],
 [/spinac/, "Spinach", "Spinach"],
 [/broccol/, "Broccoli", "Broccoli"],
 [/basilic/, "Basil|Fresh Basil", "Basil"],
 [/origano/, "Oregano|Dried Oregano", "Oregano"],
 [/rosmarin/, "Rosemary", "Rosemary"],
 [/maionese|mayo/, "Mayonnaise", "Mayonnaise"],
 [/ketchup/, "Tomato Ketchup|Ketchup", "Ketchup"],
 [/salsa bianca|yogurt|panna|cream/, "Double Cream|Cream|Yogurt", "Cream"],
 [/insalat|lattug|lettuce/, "Lettuce|Iceberg Lettuce", "Lettuce"],
 [/carne|kebab|manzo|vitello|agnello|hamburger/, "Beef|Minced Beef|Lamb", "Doner_kebab"],
 [/pollo|chicken/, "Chicken|Chicken Breast", "Chicken_as_food"],
 [/funghetti/, "Mushrooms", "Agaricus_bisporus"],
 [/verdur/, "Courgettes|Aubergine|Red Pepper", "Vegetable"],
 [/limone|lemon/, "Lemon", "Lemon"],
 [/miele|honey/, "Honey", "Honey"],
 [/nutella|cioccolat|choco/, "Chocolate|Dark Chocolate", "Chocolate"]
];
var DB = null, MEM = {}, SRC = {}, FLIGHT = {}, CORS_OK = true, MISS = {};
try{ MISS = JSON.parse(localStorage.getItem("bp_ph_miss") || "{}"); }catch(e){}
function missSave(){ try{ localStorage.setItem("bp_ph_miss", JSON.stringify(MISS)); }catch(e){} }
function norm(s){ return ingNorm(String(s || "")); }
function on(){ try{ return localStorage.getItem("bp_ph_on") !== "0"; }catch(e){ return true; } }
function entry(name){ var k = norm(name); for(var i = 0; i < MAP.length; i++){ if(MAP[i][0].test(k)) return MAP[i]; } return null; }
function openDB(){
 if(DB) return DB;
 DB = new Promise(function(res, rej){
  try{ var r = indexedDB.open("bp_photolib", 1); r.onupgradeneeded = function(){ r.result.createObjectStore("p"); }; r.onsuccess = function(){ res(r.result); }; r.onerror = function(){ rej(r.error); }; }catch(e){ rej(e); }
 });
 return DB;
}
function tx(mode, fn){ return openDB().then(function(db){ return new Promise(function(res, rej){ var t = db.transaction("p", mode), s = t.objectStore("p"), q = fn(s); t.oncomplete = function(){ res(q && q.result); }; t.onerror = function(){ rej(t.error); }; }); }); }
function idbPut(k, v){ return tx("readwrite", function(s){ return s.put(v, k); }); }
function idbDel(k){ return tx("readwrite", function(s){ return s.delete(k); }); }
function idbAll(){
 return openDB().then(function(db){ return new Promise(function(res){ var out = {}, t = db.transaction("p", "readonly"), c = t.objectStore("p").openCursor(); c.onsuccess = function(){ var cur = c.result; if(cur){ out[cur.key] = cur.value; cur.continue(); } }; t.oncomplete = function(){ res(out); }; t.onerror = function(){ res(out); }; }); });
}
function setMem(key, blob, kind){
 if(SRC[key] === "c" && kind !== "c") return;
 if(MEM[key]){ try{ URL.revokeObjectURL(MEM[key]); }catch(e){} }
 MEM[key] = URL.createObjectURL(blob); SRC[key] = kind;
}
function init(){
 return idbAll().then(function(all){
  Object.keys(all).forEach(function(k){ if(k.indexOf("a:") === 0) setMem(k.slice(2), all[k], "a"); });
  Object.keys(all).forEach(function(k){ if(k.indexOf("c:") === 0) setMem(k.slice(2), all[k], "c"); });
 }).catch(function(e){ console.warn("[bp-photo]", e); });
}
var READY = init();
function imgOk(url){ return new Promise(function(res){ var im = new Image(); im.referrerPolicy = "no-referrer"; im.onload = function(){ res(true); }; im.onerror = function(){ res(false); }; im.src = url; }); }
function getBlob(url, json){
 if(!CORS_OK) return Promise.reject(new Error("cors"));
 return fetch(url, {mode: "cors", referrerPolicy: "no-referrer"}).then(function(r){
  if(!r.ok) throw new Error("http" + r.status);
  return json ? r.json() : r.blob();
 });
}
function tryMeal(names){
 if(!names) return Promise.resolve(null);
 var urls = []; names.split("|").forEach(function(n){ var e = encodeURIComponent(n); urls.push(MEALDB + e + "-Medium.png"); urls.push(MEALDB + e + ".png"); });
 var i = 0;
 function next(){
  if(i >= urls.length) return Promise.resolve(null);
  var u = urls[i++];
  return getBlob(u).then(function(b){ if(b && /image/.test(b.type) && b.size > 400) return b; return next(); }).catch(function(err){
   if(err && err.message === "cors" || err instanceof TypeError){ return imgOk(u).then(function(ok){ return ok ? u : next(); }); }
   return next();
  });
 }
 return next();
}
function tryWiki(title){
 var u = "https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(title);
 return getBlob(u, true).then(function(j){
  var t = j && j.thumbnail && j.thumbnail.source; if(!t) return null;
  return getBlob(t).then(function(b){ return (b && /image/.test(b.type)) ? b : null; }).catch(function(){ return imgOk(t).then(function(ok){ return ok ? t : null; }); });
 }).catch(function(){ return null; });
}
/* risolve il nome in un URL utilizzabile: personalizzata > cache > rete (e salva in cache) */
function resolve(name){
 var key = norm(name); if(MEM[key]) return Promise.resolve(MEM[key]);
 if(FLIGHT[key]) return FLIGHT[key];
 var en = entry(name); if(!en) return Promise.resolve(null);
 if(MISS[key] && Date.now() - MISS[key] < 7 * 864e5) return Promise.resolve(null);
 if(typeof navigator !== "undefined" && navigator.onLine === false) return Promise.resolve(null);
 FLIGHT[key] = READY.then(function(){ if(MEM[key]) return MEM[key]; return tryMeal(en[1]); }).then(function(r){ if(r) return r; if(MEM[key]) return MEM[key]; return tryWiki(en[2]); }).then(function(r){
  if(MEM[key]) return MEM[key];
  if(r && r.size != null){ setMem(key, r, "a"); idbPut("a:" + key, r).catch(function(){}); return MEM[key]; }
  if(typeof r === "string") return r; /* CORS bloccato: uso diretto, senza cache */
  MISS[key] = Date.now(); missSave(); return null;
 }).catch(function(){ return null; }).then(function(r){ delete FLIGHT[key]; return r; });
 return FLIGHT[key];
}
function imgHtml(u){ return '<img class="phi" alt="" decoding="async" referrerpolicy="no-referrer" src="' + String(u).replace(/"/g, "&quot;") + '">'; }
/* HTML della miniatura: foto se già in memoria, altrimenti icona 3D/emoji che viene sostituita appena arriva la foto */
window.bpPh = function(name, fallbackHtml){
 var fb = fallbackHtml != null ? fallbackHtml : ingIcon(name);
 if(!on()) return fb;
 var key = norm(name);
 if(MEM[key]) return '<span class="ph has">' + imgHtml(MEM[key]) + '</span>';
 if(!entry(name)) return fb;
 return '<span class="ph" data-ph="' + esc(name) + '">' + fb + '</span>';
};
window.bpPhHydrate = function(root){
 if(!on() || !root) return;
 var nodes = root.querySelectorAll("[data-ph]:not(.has)");
 Array.prototype.forEach.call(nodes, function(n){
  var nm = n.getAttribute("data-ph");
  resolve(nm).then(function(u){ if(u && n.isConnected){ n.innerHTML = imgHtml(u); n.classList.add("has"); n.removeAttribute("data-ph"); } });
 });
};
window.bpPhOn = on;
/* v122 · foto reali OVUNQUE (anche nei "Suggeriti" e negli extra rapidi): stile dedicato + idratazione automatica + ripresa dei tentativi falliti */
(function(){
 try{
  var st = document.createElement("style"); st.id = "bpPhAnyCss";
  st.textContent = ".qs-sp .ic,.qs-xc .qs-xi{overflow:hidden}.qs-sp .ph,.qs-xc .ph{display:block;width:100%;height:100%}.qs-sp .ic.bph-ph.bph-ph{width:58px;height:58px;border-radius:14px;background:radial-gradient(circle at 50% 40%,#fff,#e9edf3);box-shadow:0 1px 4px rgba(16,24,40,.22)}" +
   ".qs-sp .phi,.qs-xc .phi{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;border-radius:inherit}.ph.has .phi{animation:phIn .25s ease both}";
  document.head.appendChild(st);
 }catch(e){}
 try{ var now = Date.now(), ch = false; Object.keys(MISS).forEach(function(k){ if(now - MISS[k] > 36e5){ delete MISS[k]; ch = true; } }); if(ch) missSave(); }catch(e){}
 setInterval(function(){ try{ if(on() && document.querySelector("[data-ph]:not(.has)")) window.bpPhHydrate(document.body); }catch(e){} }, 1200);
})();
window.bpPhToggle = function(){ try{ localStorage.setItem("bp_ph_on", on() ? "0" : "1"); }catch(e){} };
/* scarica in background le foto mancanti per tutti gli ingredienti (così in sala non serve internet) */
var PRE = {running: false, done: 0, total: 0};
window.bpPhPrefetch = function(cb){
 if(PRE.running) return; PRE.running = true;
 var names = []; try{ names = ingUnique(getAllKnownIngredients()); }catch(e){}
 try{ bpQuickGet("pizza").concat(bpQuickGet("kebab:pizza")).forEach(function(x){ if(names.indexOf(x[0]) < 0) names.push(x[0]); }); }catch(e){}
 names = names.filter(function(n){ return entry(n) && !MEM[norm(n)]; });
 PRE.done = 0; PRE.total = names.length;
 var idx = 0;
 function worker(){
  if(idx >= names.length) return Promise.resolve();
  var n = names[idx++];
  return resolve(n).then(function(){ PRE.done++; if(cb) cb(PRE.done, PRE.total); return worker(); });
 }
 return READY.then(function(){ return Promise.all([worker(), worker(), worker()]); }).then(function(){ PRE.running = false; if(cb) cb(PRE.done, PRE.total, true); try{ if(typeof ssRedrawTop === "function" && document.querySelector(".ss-bd .ss-tl")) ssRedrawTop(); }catch(e){} });
};
setTimeout(function(){ try{ if(navigator.onLine !== false) window.bpPhPrefetch(); }catch(e){} }, 7000);
window.addEventListener("online", function(){ try{ MISS = {}; missSave(); window.bpPhPrefetch(); }catch(e){} });

/* ---- foto personalizzata (fotocamera/galleria), ridimensionata a 256px ---- */
function shrink(file){
 return new Promise(function(res, rej){
  var im = new Image(), u = URL.createObjectURL(file);
  im.onload = function(){
   var S = 256, w = im.naturalWidth, h = im.naturalHeight, m = Math.min(w, h), cv = document.createElement("canvas");
   cv.width = cv.height = S; var cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, S, S);
   cx.drawImage(im, (w - m) / 2, (h - m) / 2, m, m, 0, 0, S, S); URL.revokeObjectURL(u);
   cv.toBlob(function(b){ b ? res(b) : rej(new Error("blob")); }, "image/jpeg", 0.82);
  };
  im.onerror = function(){ URL.revokeObjectURL(u); rej(new Error("img")); }; im.src = u;
 });
}
function setCustom(name, file){ var key = norm(name); return shrink(file).then(function(b){ SRC[key] = null; setMem(key, b, "c"); return idbPut("c:" + key, b).then(function(){ return phPush(name, b); }); }); }
function delCustom(name, noRemote){
 var key = norm(name); if(!noRemote) phRemoteDel(name); delete MEM[key]; delete SRC[key];
 return idbDel("c:" + key).then(function(){ return idbAll(); }).then(function(all){ if(all["a:" + key]) setMem(key, all["a:" + key], "a"); });
}
/* ---- pannello «Libreria foto» (responsabile) ---- */
/* v130 · API pubblica: foto da fotocamera/galleria per qualsiasi ingrediente/extra */
window.bpPhSet = function(name, file){ return setCustom(name, file).then(function(){ return SYNC.st; }); };
window.bpPhDel = function(name){ return delCustom(name); };
window.bpPhIsCustom = function(name){ return SRC[norm(name)] === "c"; };
window.bpPhSyncState = function(){ return SYNC.st; };
window.bpPhSqlCopy = function(){ try{ navigator.clipboard.writeText(SQL_PH); return true; }catch(e){ prompt("Copia ed esegui in Supabase > SQL Editor:", SQL_PH); return false; } };
window.bpPhLibOpen = function(){
 var ov = document.getElementById("bpPhLib"); if(ov) ov.remove();
 ov = document.createElement("div"); ov.id = "bpPhLib"; ov.className = "no-print";
 ov.style.cssText = "position:fixed;inset:0;z-index:100001;background:rgba(16,24,40,.6);display:flex;align-items:flex-end;justify-content:center";
 var names = []; try{ names = ingUnique(getAllKnownIngredients()); }catch(e){}
 try{ bpQuickGet("pizza").concat(bpQuickGet("kebab")).forEach(function(x){ if(names.indexOf(x[0]) < 0) names.push(x[0]); }); }catch(e){}
 names.sort(function(a, b){ return a.localeCompare(b, "it"); });
 var q = "";
 function draw(){
  var list = names.filter(function(n){ return !q || norm(n).indexOf(norm(q)) >= 0; });
  var have = 0; names.forEach(function(n){ if(MEM[norm(n)]) have++; });
  var h = '<div class="phl-sh"><div class="phl-hd"><b>📚 Libreria foto · مكتبة الصور</b><button type="button" data-x class="phl-x">✕</button></div>' +
   '<div class="phl-sub">' + have + ' / ' + names.length + ' ingredienti con foto · <span id="phlPre"></span></div><div class="phl-sub" id="phlSync">' + syncTxt() + '</div>' +
   '<div class="phl-act"><button type="button" data-pre>⬇️ Scarica tutte (offline)</button><button type="button" data-clr>🧹 Svuota cache auto</button><button type="button" data-sync>🔄 Sincronizza</button></div>' +
   '<input type="search" class="phl-q" placeholder="🔍 Cerca ingrediente" value="' + esc(q) + '">' +
   '<div class="phl-list">' + list.map(function(n){
    var k = norm(n), src = SRC[k], th = MEM[k] ? imgHtml(MEM[k]) : '<span class="phl-none">' + ingIcon(n) + '</span>';
    return '<div class="phl-row"><div class="phl-th">' + th + '</div><div class="phl-nm">' + esc(n) + '<small>' + (src === "c" ? "📷 personalizzata" : src === "a" ? "☁️ automatica" : (entry(n) ? "— in attesa" : "— nessuna")) + '</small></div>' +
    '<label class="phl-b" title="Fotocamera · الكاميرا">📷<input type="file" accept="image/*" capture="environment" data-n="' + esc(n) + '" hidden></label><label class="phl-b" title="Galleria · المعرض">🖼️<input type="file" accept="image/*" data-n="' + esc(n) + '" hidden></label>' + (src === "c" ? '<button type="button" class="phl-b" data-del="' + esc(n) + '">🗑️</button>' : "") + '</div>';
   }).join("") + '</div></div>';
  ov.innerHTML = h;
  var qi = ov.querySelector(".phl-q"); qi.oninput = function(){ q = qi.value; var pos = qi.selectionStart; draw(); var n = ov.querySelector(".phl-q"); n.focus(); try{ n.setSelectionRange(pos, pos); }catch(e){} };
 }
 ov.addEventListener("click", function(e){
  if(e.target === ov || e.target.closest("[data-x]")){ ov.remove(); try{ if(typeof ssRedrawTop === "function") ssRedrawTop(); }catch(x){} return; }
  var d = e.target.closest("[data-del]"); if(d){ delCustom(d.getAttribute("data-del")).then(draw); return; }
  var sq = e.target.closest("[data-sql]"); if(sq){ e.preventDefault(); try{ navigator.clipboard.writeText(SQL_PH); sq.textContent = "✅ copiato: incollalo in Supabase › SQL Editor"; }catch(x){ prompt("Copia ed esegui in Supabase > SQL Editor:", SQL_PH); } return; }
  if(e.target.closest("[data-sync]")){ SYNC.st = "unknown"; syncPaint(); phSync().then(function(){ if(ov.isConnected) draw(); }); return; }
  if(e.target.closest("[data-pre]")){ var s = ov.querySelector("#phlPre"); window.bpPhPrefetch(function(a, b, fin){ var el2 = document.getElementById("phlPre"); if(el2) el2.textContent = fin ? "✅ fatto" : "⏳ " + a + "/" + b; if(fin) draw(); }); return; }
  if(e.target.closest("[data-clr]")){ if(!confirm("Svuotare le foto scaricate automaticamente? (le foto personalizzate restano)")) return; idbAll().then(function(all){ return Promise.all(Object.keys(all).filter(function(k){ return k.indexOf("a:") === 0; }).map(function(k){ var key = k.slice(2); if(SRC[key] === "a"){ delete MEM[key]; delete SRC[key]; } return idbDel(k); })); }).then(function(){ MISS = {}; missSave(); draw(); }); }
 });
 ov.addEventListener("change", function(e){ var f = e.target.closest && e.target.closest("input[type=file]"); if(!f || !f.files[0]) return; setCustom(f.getAttribute("data-n"), f.files[0]).then(draw).catch(function(){ alert("Foto non valida"); }); });
 document.body.appendChild(ov); draw();
 try{ phSync().then(function(){ if(ov.isConnected) draw(); }); }catch(e){}
};
/* ---- sincronizzazione foto personalizzate tra dispositivi (Supabase › bp36_data, chiavi «ph:…») ---- */
var SYNC = {st: "unknown", busy: false, again: false};
var SQL_PH = "create table if not exists bp36_data (key text primary key, data jsonb not null default '{}', updated_at timestamptz default now());\n" +
 "alter table bp36_data enable row level security;\n" +
 "drop policy if exists \"bp_photo_read\" on bp36_data;\ndrop policy if exists \"bp_photo_write\" on bp36_data;\n" +
 "create policy \"bp_photo_read\" on bp36_data for select to authenticated using (key like 'ph:%');\n" +
 "create policy \"bp_photo_write\" on bp36_data for all to authenticated using (key like 'ph:%' and exists (select 1 from staff_profiles s where lower(s.email)=lower(auth.jwt()->>'email') and s.role='manager')) with check (key like 'ph:%' and exists (select 1 from staff_profiles s where lower(s.email)=lower(auth.jwt()->>'email') and s.role='manager'));\n" +
 "do $$ begin alter publication supabase_realtime add table bp36_data; exception when others then null; end $$;";
function hasSb(){ try{ return typeof sb !== "undefined" && !!sb; }catch(e){ return false; } }
function isMgr(){ try{ return BP_ROLE === "manager"; }catch(e){ return false; } }
function metaGet(){ try{ return JSON.parse(localStorage.getItem("bp_ph_sync") || "{}") || {}; }catch(e){ return {}; } }
function metaSet(m){ try{ localStorage.setItem("bp_ph_sync", JSON.stringify(m)); }catch(e){} }
function blobToUrl(b){ return new Promise(function(res, rej){ var r = new FileReader(); r.onload = function(){ res(r.result); }; r.onerror = rej; r.readAsDataURL(b); }); }
function urlToBlob(u){ return fetch(u).then(function(r){ return r.blob(); }); }
function syncTxt(){
 return SYNC.st === "on" ? "☁️ Foto personalizzate sincronizzate con tutti i dispositivi"
  : SYNC.st === "off" ? '⚠️ Solo su questo dispositivo · <a href="#" data-sql>📋 copia SQL</a> e incollalo in Supabase › SQL Editor'
  : "⏳ Connessione...";
}
function syncPaint(){ var e = document.getElementById("phlSync"); if(e) e.innerHTML = syncTxt(); }
function phPush(name, blob){
 if(!hasSb() || !isMgr()) return Promise.resolve();
 var k = norm(name);
 return blobToUrl(blob).then(function(d){ return sb.from("bp36_data").upsert({key: "ph:" + k, data: {d: d, n: name}, updated_at: new Date().toISOString()}).select("updated_at"); }).then(function(r){
  if(r.error){ SYNC.st = "off"; syncPaint(); return; }
  var m = metaGet(); m[k] = r.data && r.data[0] && r.data[0].updated_at; metaSet(m); SYNC.st = "on"; syncPaint();
 }).catch(function(){ SYNC.st = "off"; syncPaint(); });
}
function phRemoteDel(name){
 if(!hasSb() || !isMgr()) return Promise.resolve();
 var k = norm(name);
 return sb.from("bp36_data").delete().eq("key", "ph:" + k).then(function(r){ var m = metaGet(); delete m[k]; metaSet(m); if(r && r.error){ SYNC.st = "off"; syncPaint(); } }).catch(function(){});
}
async function phSync(){
 if(!hasSb()){ SYNC.st = "off"; syncPaint(); return; }
 if(SYNC.busy){ SYNC.again = true; return; }
 SYNC.busy = true;
 try{
  await READY;
  var r = await sb.from("bp36_data").select("key,updated_at").like("key", "ph:%");
  if(r.error){ SYNC.st = "off"; return; }
  var remote = {}; (r.data || []).forEach(function(x){ remote[x.key.slice(3)] = x.updated_at; });
  var meta = metaGet(), need = [], k;
  Object.keys(remote).forEach(function(key){ if(meta[key] !== remote[key] || !MEM[key] || SRC[key] !== "c") need.push(key); });
  for(k in meta){ if(!(k in remote)){ if(SRC[k] === "c") await delCustom(k, true); delete meta[k]; } }
  for(var i = 0; i < need.length; i += 10){
   var part = need.slice(i, i + 10);
   var r2 = await sb.from("bp36_data").select("key,data").in("key", part.map(function(x){ return "ph:" + x; }));
   if(r2.error){ SYNC.st = "off"; return; }
   for(var j = 0; j < (r2.data || []).length; j++){
    var row = r2.data[j], key = row.key.slice(3);
    if(row.data && row.data.d){ var b = await urlToBlob(row.data.d); SRC[key] = null; setMem(key, b, "c"); await idbPut("c:" + key, b); meta[key] = remote[key]; }
   }
  }
  metaSet(meta);
  if(isMgr()){ /* carica le foto personalizzate fatte prima della sincronizzazione */
   var all = await idbAll(), ks = Object.keys(all).filter(function(x){ return x.indexOf("c:") === 0 && !(x.slice(2) in remote); });
   for(var q = 0; q < ks.length; q++){ await phPush(ks[q].slice(2), all[ks[q]]); }
  }
  SYNC.st = "on";
 }catch(e){ SYNC.st = "off"; console.warn("[bp-photo-sync]", e); }
 finally{
  SYNC.busy = false; syncPaint();
  try{ if(document.querySelector(".ss-bd .ss-tl") && typeof ssRedrawTop === "function") ssRedrawTop(); }catch(e){}
  if(SYNC.again){ SYNC.again = false; phSync(); }
 }
}
window.bpPhSync = phSync;
var _phT = null; function phSyncSoon(){ clearTimeout(_phT); _phT = setTimeout(phSync, 1200); }
(function(){
 var tries = 0, iv = setInterval(function(){
  if(hasSb()){
   clearInterval(iv); phSync();
   try{ sb.channel("bp-photos").on("postgres_changes", {event: "*", schema: "public", table: "bp36_data"}, function(p){ var kk = (p.new && p.new.key) || (p.old && p.old.key) || ""; if(String(kk).indexOf("ph:") === 0) phSyncSoon(); }).subscribe(); }catch(e){}
  } else if(++tries > 40) clearInterval(iv);
 }, 1500);
 document.addEventListener("visibilitychange", function(){ if(!document.hidden) phSyncSoon(); });
 window.addEventListener("online", phSyncSoon);
})();
}catch(e){ console.error("[bp] photolib", e); }
})();
