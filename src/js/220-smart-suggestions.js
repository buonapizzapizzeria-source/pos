
/* ===== Suggeriti intelligenti · lista scelta in base al tipo di prodotto (nome/categoria/ingredienti), max 7, senza ingredienti già presenti ===== */
(function(){
 var CTX = {
  potato: ["Maionese","Ketchup","Wurstel","Patatine","Salsiccia","Pancetta","Doppia mozzarella"],
  kebabPizza: ["Patatine","Maionese","Ketchup","Salsa piccante","Salsa yogurt","Doppia mozzarella","Kebab"],
  sandwich: ["Patatine","Maionese","Ketchup","Salsa yogurt","Salsa piccante","Kebab","Scamorza"],
  burger: ["Patatine","Maionese","Ketchup","Salsa barbecue","Pancetta","Scamorza","Uova"],
  veg: ["Rucola","Grana","Gorgonzola","Brie","Mozzarella di Bufala","Pomodorini","Origano"],
  cheese: ["Noci","Speck","Prosciutto crudo","Rucola","Gorgonzola","Grana","Funghi porcini"],
  fish: ["Cipolla","Olive","Capperi","Pomodorini","Rucola","Aglio","Origano"],
  spicy: ["Gorgonzola","Cipolla","Olive","Peperoncino","Funghi","Mozzarella di Bufala","Doppia mozzarella"],
  def: ["Salame piccante","Prosciutto cotto","Funghi","Olive","Wurstel","Gorgonzola","Doppia mozzarella"]
 };
 /* riserva: se un suggerimento è già nel prodotto, si prende il successivo da qui */
 var POOL = ["Rucola","Grana","Pomodorini","Origano","Cipolla","Olive","Funghi","Gorgonzola","Prosciutto crudo","Speck","Salsiccia","Pancetta","Scamorza","Patatine","Maionese","Ketchup","Uova","Peperoncino","Noci","Capperi","Aglio","Brie"];
 function nrm(s){ return String(s == null ? "" : s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim(); }
 function ctxOf(p){
  var n = nrm(p.name), c = nrm(p.category), d = nrm(p.description), nc = n + " " + c, kind = "";
  try{ kind = getProductKind(p); }catch(e){}
  if(/burger/.test(nc)) return "burger";
  if(/panin|piadin|vaschett|doner|\bbox\b/.test(nc) || kind === "piadina" || kind === "panino") return "sandwich";
  if(/kebab/.test(nc) || (/^bomba/.test(n) && /kebab/.test(d))) return "kebabPizza";
  if(/patatosa|wurstel|americana|viennese|hot ?dog/.test(n)) return "potato";
  if(/verdure|ortolana|vegetarian|spinaci|friarielli/.test(n)) return "veg";
  if(/formagg|bianca|focaccia|speck brie|boscaiola/.test(n)) return "cheese";
  if(/tonno|frutti di mare|salmone|napoli|siciliana|marinara di mare/.test(n)) return "fish";
  if(/diavola|calabrese|salame|salsiccia|capricciosa|stagioni|bufala/.test(n)) return "spicy";
  if(/margherita|marinara|prosciutto|funghi/.test(n)) return "def";
  /* nome non riconosciuto: guardo gli ingredienti */
  if(/tonno|salmone|frutti di mare|gamberi|acciug/.test(d)) return "fish";
  if(/salame piccante|salsiccia|diavol|nduja/.test(d)) return "spicy";
  if(/gorgonzola|brie|taleggio|formagg/.test(d)) return "cheese";
  return "def";
 }
 function inBase(name, base){
  var k = nrm(name);
  if(k === "kebab" || /^(doppia|poco) /.test(k)) return false; /* sempre proponibili: aggiungono carne / mozzarella in più */
  for(var i = 0; i < base.length; i++){
   var b = base[i]; if(!b) continue;
   if(b === k) return true;
   if(k.indexOf(b + " ") === 0 || b.indexOf(k + " ") === 0){ if(/bufala/.test(k) && !/bufala/.test(b)) continue; return true; }
  }
  return false;
 }
 window.bpSmartSuggest = function(p, S){
  var base = [];
  try{ base = parseIngredients(p.description).map(nrm); }catch(e){}
  var list = (CTX[ctxOf(p)] || CTX.def).concat(POOL), out = [], seen = {};
  for(var i = 0; i < list.length && out.length < 7; i++){
   var n = list[i], k = nrm(n);
   if(seen[k]) continue; seen[k] = 1;
   if(inBase(n, base) && !(S && S.add && S.add.has(n))) continue;
   out.push(n);
  }
  return out;
 };
 window.bpSmartCtx = ctxOf;
})();
