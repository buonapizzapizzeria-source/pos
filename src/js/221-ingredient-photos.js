
/* ===== ING_REAL_PHOTOS · foto reali per ingredienti/extra (2 sprite 4x5 → 40 miniature 128x128 ritagliate al caricamento) ===== */
(function(){
 var SHEETS = {
  M: __BPI[141],
  V: __BPI[142],
  T: __BPI[143]
 };
 /* [regex su nome normalizzato (minuscolo, senza accenti), foglio, riga, colonna] — la prima regola che combacia vince */
 var RULES = [
  [/ben ?cotta/, "T",1,2], [/integral/, "T",1,3],
  [/olio.*piccante|piccante.*olio/, "T",3,3], [/salsa piccante|piccante.*salsa|harissa/, "T",3,2],
  [/yogurt|salsa bianca|tzatziki/, "T",3,0], [/barbecue|\bbbq\b/, "T",3,1], [/ketchup/, "T",2,2], [/maionese|mayo/, "T",2,3], [/pesto/, "T",2,1],
  [/pomodor\w* fresc|fresc\w* pomodor/, "T",4,2], [/peperoncin/, "T",4,0], [/spinac/, "T",4,1], [/\bnoci\b|\bnoce\b/, "T",2,0],
  [/bufala|lattosio/, "M",0,0],
  [/doppi\w*.*mozz|mozz.*doppi/, "T",0,1], [/poc[oa]\b.*mozz|mozz.*poc[oa]\b/, "T",0,2], [/mozzarella|^mozz\b/, "T",0,0],
  [/ricotta/, "T",0,3], [/emmental/, "T",1,0], [/fontina/, "T",1,1],
  [/salmone/, "T",4,3],
  [/pomodor|^pom$/, "V",0,0], [/porcini|porcino/, "V",0,2], [/funghi|fungo|champignon/, "V",0,1], [/oliv/, "V",0,3],
  [/rucola/, "V",1,0], [/carciof/, "V",1,1], [/cipoll/, "V",1,2], [/zucchin/, "V",1,3],
  [/\baglio\b/, "V",2,0], [/melanzan/, "V",2,1], [/asparag/, "V",2,2], [/peperon/, "V",2,3],
  [/capper/, "V",3,0], [/friariell|broccol/, "V",3,1], [/insalat|lattug|\bmais\b/, "V",3,2], [/origano|basilic/, "V",3,3],
  [/patatin|patate/, "V",4,0], [/\buov|\bova\b/, "V",4,1], [/nutella/, "V",4,2],
  [/salsa|salse|\bpanna\b(?! cotta)|senape/, "V",4,3],
  [/gorgonzola/, "M",0,1], [/\bgrana\b|grana padano|parmigiano|scaglie/, "M",0,2],
  [/scamorza|provola/, "M",0,3], [/\bbrie\b|formaggio|philadelphia|cheddar|taleggio|asiago|pecorino|stracchino|caprino|burrata/, "M",1,0],
  [/crudo/, "M",1,2], [/prosciutto|cotto/, "M",1,1], [/salame|salamino|diavol/, "M",1,3],
  [/salsiccia/, "M",2,0], [/wurstel|würstel/, "M",2,1], [/bresaola/, "M",2,2], [/speck/, "M",2,3],
  [/pancetta/, "M",3,0], [/kebab|kebap|gyros/, "M",3,1], [/\bpollo\b|cotoletta|tagliata/, "M",3,2], [/tonno/, "M",3,3],
  [/gamberett|gamberi/, "M",4,0], [/acciug|alici/, "M",4,1], [/frutti di mare|cozze|vongole|calamari/, "M",4,3]
 ];
 var CELL = 474, COLS = 4, ROWS = 5;
 var ING_REAL_PHOTOS = window.ING_REAL_PHOTOS = {}; /* "M-0-0" → data URI 128x128 */
 try{ var OVR = window.BP_ING_OVR || {}; for(var ok in OVR) ING_REAL_PHOTOS[ok] = OVR[ok]; }catch(eo){} /* b38.312: صور ناقصة في السبرايت */
 var cache = {};
 function nrm(s){ return String(s == null ? "" : s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim(); }
 function realKey(name){
  var n = nrm(name); if(!n) return null;
  if(n in cache) return cache[n];
  var k = null;
  for(var i = 0; i < RULES.length; i++){ if(RULES[i][0].test(n)){ k = RULES[i][1] + "-" + RULES[i][2] + "-" + RULES[i][3]; break; } }
  return cache[n] = k;
 }
 window.bpRealIngKey = realKey;
 function realImg(name){
  var k = realKey(name), u = k && ING_REAL_PHOTOS[k];
  if(k && !u){ var p = k.split("-"); u = cut(p[0], +p[1], +p[2]); } /* b38.148: قص لحظة الطلب لو لسه ما اتعملش */
  return u ? '<img class="ing-real" alt="" decoding="async" src="' + u + '">' : null;
 }
 /* b38.148: كان التقطيع (60 صورة 474px + تحويل WebP) بيحصل كله وقت الفتح ≈1.5 ث من المعالج قبل ما الصفحة تجهز،
    والصور دي بتظهر بس في Personalizza/الإضافات. دلوقتي: (1) صورة بتتقطع لحظة ما حد يطلبها، (2) الباقي بيتقطع
    واحدة واحدة في وقت الفراغ بعد ما الواجهة تظهر، (3) النتيجة بتتحفظ في IndexedDB فالفتحة الجاية مفيش تقطيع خالص.
    نفس القص ونفس الجودة ونفس الصيغة (data URI). رجوع: localStorage.bp_ing_lazy='0' = تقطيع الكل عند الفتح زي الأول. */
 var LAZY = true; try{ LAZY = localStorage.getItem("bp_ing_lazy") !== "0"; }catch(e){}
 var IMG = {}, ORDER = [];
 for(var r0 = 0; r0 < ROWS; r0++) for(var c0 = 0; c0 < COLS; c0++) ["T", "V", "M"].forEach(function(k){ ORDER.push([k, r0, c0]); });
 function sheet(key){
  var im = IMG[key]; if(im) return im;
  im = IMG[key] = new Image(); im.decoding = "async"; im.src = SHEETS[key]; return im;
 }
 function cut(key, r, c){
  var id = key + "-" + r + "-" + c; if(ING_REAL_PHOTOS[id]) return ING_REAL_PHOTOS[id];
  var im = sheet(key); if(!im.complete || !im.naturalWidth) return null;
  var cw = im.naturalWidth / COLS, ch = im.naturalHeight / ROWS, pad = Math.round(cw * 0.02);
  var cv = document.createElement("canvas"); cv.width = CELL; cv.height = CELL;
  var cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, CELL, CELL);
  cx.imageSmoothingQuality = "high";
  var sx0 = c * cw + pad, sy0 = r * ch + pad, sw0 = cw - 2 * pad, sh0 = ch - 2 * pad;
  cx.drawImage(im, sx0, sy0, sw0, sh0, 0, 0, CELL, CELL);
  /* ritaglio automatico sul soggetto: toglie i margini bianchi cosi' la foto riempie la tessera (soggetti piccoli, es. «poco mozzarella», non sembrano sbiaditi) */
  try{
   var dd = cx.getImageData(0, 0, CELL, CELL).data, x0 = CELL, y0 = CELL, x1 = -1, y1 = -1, yy, xx, ii;
   for(yy = 0; yy < CELL; yy += 2) for(xx = 0; xx < CELL; xx += 2){ ii = (yy * CELL + xx) * 4; if(dd[ii] < 236 || dd[ii + 1] < 236 || dd[ii + 2] < 236){ if(xx < x0) x0 = xx; if(xx > x1) x1 = xx; if(yy < y0) y0 = yy; if(yy > y1) y1 = yy; } }
   if(x1 > x0 && y1 > y0){
    var side = Math.max(x1 - x0, y1 - y0) * 1.1 + 16; side = Math.min(CELL, Math.max(side, CELL * 0.5));
    if(side < CELL - 6){
     var qx = Math.min(Math.max((x0 + x1) / 2 - side / 2, 0), CELL - side), qy = Math.min(Math.max((y0 + y1) / 2 - side / 2, 0), CELL - side), kk = sw0 / CELL;
     cx.fillStyle = "#fff"; cx.fillRect(0, 0, CELL, CELL);
     cx.drawImage(im, sx0 + qx * kk, sy0 + qy * kk, side * kk, side * (sh0 / CELL), 0, 0, CELL, CELL);
    }
   }
  }catch(eCrop){}
  var u; try{ u = cv.toDataURL("image/webp", 0.93); if(u.indexOf("image/webp") < 0) u = cv.toDataURL("image/png"); }catch(e){ return null; }
  return (ING_REAL_PHOTOS[key + "-" + r + "-" + c] = u);
 }
 /* IndexedDB: مفتاح = توقيع الصور الـ3 + CELL، لو الصور اتغيّرت بيتقطعوا من جديد */
 var SIG = "v1:" + CELL + ":" + ["M", "V", "T"].map(function(k){ var u = String(SHEETS[k] || ""); return u.length + u.slice(-24); }).join("|");
 function idb(fn){ try{ var q = indexedDB.open("bp_ingcut", 1); q.onupgradeneeded = function(){ q.result.createObjectStore("c"); }; q.onsuccess = function(){ try{ fn(q.result); }catch(e){} }; q.onerror = function(){}; }catch(e){} }
 function loadSaved(done){
  idb(function(db){ var g = db.transaction("c").objectStore("c").get(SIG); g.onsuccess = function(){ var v = g.result; if(v && typeof v === "object") for(var k in v) if(!ING_REAL_PHOTOS[k]) ING_REAL_PHOTOS[k] = v[k]; done(); }; g.onerror = done; });
 }
 function save(){ idb(function(db){ try{ var t = db.transaction("c", "readwrite"), o = t.objectStore("c"); o.clear(); o.put(ING_REAL_PHOTOS, SIG); }catch(e){} }); }
 function background(){
  var i = 0, made = 0, idle = window.requestIdleCallback || function(f){ return setTimeout(function(){ f({timeRemaining: function(){ return 8; }}); }, 30); };
  function step(dl){
   while(i < ORDER.length){
    var x = ORDER[i], id = x.join("-");
    if(ING_REAL_PHOTOS[id]){ i++; continue; }
    var im = sheet(x[0]); if(!im.complete){ im.addEventListener("load", function(){ idle(step); }, {once: true}); return; }
    cut(x[0], x[1], x[2]); i++; made++;
    if(!dl || dl.timeRemaining() < 6) break; /* صورة واحدة في كل فراغ */
   }
   if(i < ORDER.length) idle(step, {timeout: 2000}); else if(made) save();
  }
  idle(step, {timeout: 2000});
 }
 if(!LAZY){
  ["M", "V", "T"].forEach(function(k){ var im = sheet(k); im.onload = function(){ for(var r = 0; r < ROWS; r++) for(var c = 0; c < COLS; c++) cut(k, r, c); }; });
 } else {
  sheet("M"); sheet("V"); sheet("T"); /* فك الصور نفسه مش تقيل وبيحصل برّه الخيط الرئيسي؛ التقطيع هو اللي اتأجّل */
  var started = false;
  var go = function(){ if(started) return; started = true; loadSaved(function(){ setTimeout(background, 1200); }); };
  if(document.readyState === "complete") setTimeout(go, 300); else window.addEventListener("load", function(){ setTimeout(go, 300); }, {once: true});
 }
 /* stile: quadrato con angoli arrotondati, sfondo bianco */
 var st = document.createElement("style");
 st.textContent = ".ing-real{width:1.5em;height:1.5em;border-radius:12px;object-fit:contain;background:#fff;vertical-align:-.4em;pointer-events:none;display:inline-block}" +
  ".rd-chip .ing-real{width:1.7em;height:1.7em;border-radius:8px}" +
  ".pk-ico .ing-real{width:46px;height:46px}" +
  ".ss-ch .ti .ing-real{width:40px;height:40px;vertical-align:middle}" +
  ".ss-qx .ti .ing-real{width:30px;height:30px;border-radius:9px;vertical-align:middle}" +
  ".qs-xi .ing-real,.qs-sp .ing-real,.qs-sgp .ing-real,.qs-ip .ing-real{width:100%;height:100%;border-radius:12px}" +
  "#qsXRoot .qs-xc .qs-xi .ing-real{border-radius:0}" +
  ".ss-bd .ss-tl.bph-ir,.ss-bd .ss-qx.bph-ir,.pk-tile.bph-ir{position:relative!important;overflow:hidden!important;padding:0!important;aspect-ratio:1/1;min-height:0!important;justify-content:flex-end!important;gap:0!important;background:#fff!important}" +
  ".ss-bd .ss-tl.bph-ir:before,.ss-bd .ss-qx.bph-ir:before,.pk-tile.bph-ir:before{content:\"\";position:absolute;left:0;right:0;bottom:0;height:52%;background:linear-gradient(to bottom,rgba(0,0,0,0),rgba(0,0,0,.78) 78%);z-index:1;pointer-events:none}" +
  ".ss-bd .ss-tl.bph-ir .ti,.ss-bd .ss-qx.bph-ir .ti,.pk-tile.bph-ir .pk-ico{position:absolute;inset:0;width:100%;height:100%;display:block;font-size:0;line-height:0;z-index:0}" +
  ".ss-bd .ss-tl .ti .ing-real,.ss-bd .ss-qx .ti .ing-real,.pk-ico .ing-real{width:100%;height:100%;border-radius:0;object-fit:cover;transform:scale(1.05);transform-origin:50% 45%;vertical-align:top}" +
  ".ss-bd .ss-tl.bph-ir :is(.nm,small),.ss-bd .ss-qx.bph-ir :is(.nm,small),.pk-tile.bph-ir :is(.pk-name,.pk-chip,small){position:relative;z-index:2}" +
  ".ss-bd .ss-tl.bph-ir .nm,.ss-bd .ss-qx.bph-ir .nm,.pk-tile.bph-ir .pk-name{font-size:15px;font-weight:900;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7);padding:0 4px;line-height:1.1}" +
  ".ss-bd .ss-tl.bph-ir small,.ss-bd .ss-qx.bph-ir small{font-size:12.5px;font-weight:900;color:#ffd9a0;text-shadow:0 1px 3px rgba(0,0,0,.7);padding-bottom:7px}" +
  ".ss-bd .ss-tl.on.bph-ir .nm,.pk-tile.sel.bph-ir .pk-name{color:#7cf0b0}" +
  ".ss-bd .ss-tl.ex.on.bph-ir small{color:#7cf0b0}";
 document.head.appendChild(st);
 /* aggancio alle funzioni icona esistenti: se c'è una foto reale la uso, altrimenti il comportamento di prima */
 var oIng = window.ingIcon;
 if(typeof oIng === "function") window.ingIcon = function(n){ return realImg(n) || oIng.apply(this, arguments); };
 var oPh = window.bpPh;
 if(typeof oPh === "function") window.bpPh = function(name){
  var r = realImg(name); if(r) return r; /* la foto reale dello sprite ha la precedenza sulle foto scaricate dal web */
  return oPh.apply(this, arguments);
 };
 var oQ = window.bpQIcon;
 if(typeof oQ === "function") window.bpQIcon = function(name){ return realImg(name) || oQ.apply(this, arguments); };
})();
