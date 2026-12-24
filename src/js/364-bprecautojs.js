/* b38.266 · «✨ Compila ricette» — riempimento automatico guidato di ricette, impasti, imballaggi e scorte (solo responsabile).
   Dentro la finestra «Ricette» (059.19). Legge la descrizione degli ingredienti di ogni prodotto del menu e crea una ricetta
   realistica (grammi stimati: tutto modificabile dopo). Non tocca mai le ricette già inserite e non cambia le scorte che hanno già un numero
   (riempie solo quelle a zero). Un tocco su «Applica», un tocco su «Annulla» per tornare indietro (solo su questo dispositivo).
   Regole: pizza Normale = 1 panetto, Maxi = 3 panetti; calzone/focaccia 1 panetto; panino/piadina/panzerotto = 1 panetto d'impasto pane.
   Scatole e vaschette (flag pk) solo per Asporto e Consegna (non Tavolo). Stop: localStorage.bp_recauto='0'. */
(function(){
 if(window.__bpRecAuto) return; window.__bpRecAuto = 1;
 var UNDO = 'bp_ra_undo', MAXI = 2.5;
 function ls(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
 function X(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
 function nrm(s){ return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
 function B(){ return window.bp36 || null; }
 function cfg(){ var b = B(), c = b && b.cfg ? b.cfg() : null; return c || {}; }
 function isMgr(){ try{ return BP_ROLE === 'manager'; }catch(e){ return false; } }
 function inv(){ try{ return window.bpInvApi ? window.bpInvApi.list() : []; }catch(e){ return []; } }
 function menu(){ try{ return allMenu || []; }catch(e){ return []; } }
 function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }

 /* ---------- catalogo ingredienti: k → {n: nomi già nel magazzino, c: [nome nuovo, unità], g: g per pizza Normale, s: g per panino/piadina, st: scorta iniziale, mn: minimo} ---------- */
 var K = {
  impasto_pizza: {n: ['impasto pizza'], c: ['Impasto pizza', 'Pz'], st: 60, mn: 15},
  impasto_pane: {n: ['impasto pane'], c: ['Impasto pane', 'Pz'], st: 40, mn: 10},
  impasto_int: {n: ['impasto integrale'], c: ['Impasto integrale', 'Pz'], st: 10, mn: 3},
  impasto_sg: {n: ['senza glutine', 'impasto senza glutine'], c: ['Impasto senza glutine', 'Pz'], st: 10, mn: 3},
  moz_sl: {n: ['mozzarella senza lattosio'], c: ['Mozzarella senza lattosio', 'kg'], st: 3, mn: 1},
  pomodoro: {n: ['pomodoro salsa', 'pomodoro'], c: ['Pomodoro salsa', 'kg'], g: 70, st: 40, mn: 10},
  mozzarella: {n: ['mozzarella'], c: ['Mozzarella', 'kg'], g: 100, s: 50, st: 25, mn: 8},
  bufala: {n: ['mozz di bufala', 'mozzarella di bufala', 'bufala'], c: ['Mozz di bufala', 'kg'], g: 60, st: 6, mn: 2},
  pomodorini: {n: ['pomodorini'], c: ['Pomodorini', 'kg'], g: 50, s: 30, st: 5, mn: 2},
  cotto: {n: ['prosciutto cotto'], c: ['Prosciutto cotto', 'kg'], g: 45, s: 40, st: 8, mn: 2},
  salame: {n: ['salame piccante'], c: ['Salame piccante', 'kg'], g: 35, st: 5, mn: 2},
  wurstel: {n: ['wurstel'], c: ['Wurstel', 'kg'], g: 60, s: 80, st: 6, mn: 2},
  funghi: {n: ['funghi'], c: ['Funghi', 'kg'], g: 50, s: 40, st: 5, mn: 2},
  carciofi: {n: ['carciofi'], c: ['Carciofi', 'kg'], g: 40, st: 4, mn: 2},
  olive: {n: ['olive'], c: ['Olive', 'kg'], g: 25, st: 4, mn: 1},
  acciughe: {n: ['acciughe'], c: ['Acciughe', 'kg'], g: 15, st: 1.5, mn: 0.5},
  capperi: {n: ['capperi'], c: ['Capperi', 'kg'], g: 8, st: 1, mn: 0.3},
  tonno: {n: ['tonno'], c: ['Tonno', 'kg'], g: 60, s: 60, st: 6, mn: 2},
  cipolla: {n: ['cipolla'], c: ['Cipolla', 'kg'], g: 30, s: 15, st: 10, mn: 3},
  speck: {n: ['speck'], c: ['Speck', 'kg'], g: 35, st: 4, mn: 1},
  scamorza: {n: ['scamorza'], c: ['Scamorza', 'kg'], g: 60, st: 4, mn: 1},
  gorgonzola: {n: ['gorgonzola'], c: ['Gorgonzola', 'kg'], g: 50, st: 3, mn: 1},
  fontina: {n: ['fontina'], c: ['Fontina', 'kg'], g: 50, st: 3, mn: 1},
  emmental: {n: ['emmental'], c: ['Emmental', 'kg'], g: 40, st: 3, mn: 1},
  grana: {n: ['grana'], c: ['Grana', 'kg'], g: 15, st: 3, mn: 1},
  uova: {n: ['uova'], c: ['Uova', 'kg'], g: 50, st: 2, mn: 0.5},
  bresaola: {n: ['bresaola'], c: ['Bresaola', 'kg'], g: 35, st: 3, mn: 1},
  rucola: {n: ['rucola'], c: ['Rucola', 'kg'], g: 15, st: 2, mn: 0.5},
  melanzane: {n: ['melanzane'], c: ['Melanzane', 'kg'], g: 60, st: 5, mn: 2},
  zucchine: {n: ['zucchine'], c: ['Zucchine', 'kg'], g: 50, st: 4, mn: 2},
  peperoni: {n: ['peperoni'], c: ['Peperoni', 'kg'], g: 50, s: 40, st: 5, mn: 2},
  asparagi: {n: ['asparagi'], c: ['Asparagi', 'kg'], g: 40, st: 2, mn: 1},
  spinaci: {n: ['spinaci'], c: ['Spinaci', 'kg'], g: 50, st: 2, mn: 1},
  ricotta: {n: ['ricotta'], c: ['Ricotta', 'kg'], g: 50, st: 3, mn: 1},
  salsiccia: {n: ['salsiccia'], c: ['Salsiccia', 'kg'], g: 70, st: 5, mn: 2},
  friarielli: {n: ['friarielli'], c: ['Friarielli', 'kg'], g: 60, st: 3, mn: 1},
  gamberetti: {n: ['gamberetti'], c: ['Gamberetti', 'kg'], g: 50, st: 4, mn: 1},
  salmone: {n: ['salmone'], c: ['Salmone', 'kg'], g: 40, st: 3, mn: 1},
  patatine: {n: ['patatine'], c: ['Patatine', 'kg'], g: 60, s: 50, st: 40, mn: 10},
  noci: {n: ['noci'], c: ['Noci', 'kg'], g: 15, st: 1, mn: 0.3},
  trevisana: {n: ['trevisana'], c: ['Trevisana', 'kg'], g: 40, st: 2, mn: 1},
  panna: {n: ['panna'], c: ['Panna', 'kg'], g: 40, st: 3, mn: 1},
  pesto: {n: ['pesto'], c: ['Pesto', 'kg'], g: 20, st: 2, mn: 0.5},
  pollo: {n: ['pollo'], c: ['Pollo', 'kg'], g: 70, s: 100, st: 8, mn: 2},
  fdm: {n: ['frutti di mare'], c: ['Frutti di mare', 'kg'], g: 80, st: 4, mn: 1},
  peperoncino: {n: ['peperoncino'], c: ['Peperoncino', 'kg'], g: 3, st: 0.5, mn: 0.2},
  origano: {n: ['origano'], c: ['Origano', 'kg'], g: 1, st: 0.5, mn: 0.2},
  aglio: {n: ['aglio'], c: ['Aglio', 'kg'], g: 5, st: 1, mn: 0.3},
  olio: {n: ['olio'], c: ['Olio', 'kg'], g: 8, st: 5, mn: 1},
  carne: {n: ['kebab', 'carne kebab'], c: ['Kebab', 'kg'], g: 80, s: 100, st: 20, mn: 5},
  insalate: {n: ['insalate', 'insalata'], c: ['Insalate', 'kg'], g: 25, s: 30, st: 6, mn: 2},
  yogurt: {n: ['salsa yogurt'], c: ['Salsa yogurt', 'kg'], g: 15, s: 20, st: 5, mn: 1},
  piccante: {n: ['salsa piccante'], c: ['Salsa piccante', 'kg'], g: 8, s: 8, st: 3, mn: 1},
  maionese: {n: ['maionese'], c: ['Maionese', 'kg'], g: 12, s: 15, st: 5, mn: 1},
  ketchup: {n: ['ketchup'], c: ['Ketchup', 'kg'], g: 12, s: 15, st: 5, mn: 1},
  burger: {n: ['burger'], c: ['Burger', 'kg'], g: 100, st: 6, mn: 2},
  bbq: {n: ['salsa barbecue'], c: ['Salsa barbecue', 'kg'], g: 20, st: 3, mn: 1},
  falafel: {n: ['falafel'], c: ['Falafel', 'kg'], g: 80, s: 80, st: 6, mn: 2},
  nutella: {n: ['nutella'], c: ['Nutella', 'kg'], g: 50, st: 5, mn: 1},
  brie: {n: ['brie'], c: ['Brie', 'kg'], g: 40, s: 40, st: 3, mn: 1},
  pane_burger: {n: ['pane burger'], c: ['Pane burger', 'Pz'], st: 40, mn: 10},
  anelli: {n: ['anelli di cipolla'], c: ['Anelli di cipolla', 'kg'], st: 5, mn: 1},
  mozzarelline: {n: ['mozzarelline'], c: ['Mozzarelline', 'kg'], st: 5, mn: 1},
  crocchette: {n: ['crocchette di patate'], c: ['Crocchette di patate', 'kg'], st: 5, mn: 1},
  calamari: {n: ['calamari'], c: ['Calamari', 'kg'], st: 5, mn: 1},
  verdure: {n: ['verdure miste'], c: ['Verdure miste', 'kg'], st: 5, mn: 1},
  cheddar: {n: ['cheddar'], c: ['Cheddar', 'kg'], st: 3, mn: 1},
  ch_sticks: {n: ['cheddar sticks'], c: ['Cheddar sticks', 'Pz'], st: 100, mn: 20},
  nuggets: {n: ['nuggets'], c: ['Nuggets', 'Pz'], st: 100, mn: 20},
  tender: {n: ['chicken tender'], c: ['Chicken tender', 'Pz'], st: 100, mn: 20},
  ch_pep: {n: ['cheddar al peperone'], c: ['Cheddar al peperone', 'Pz'], st: 100, mn: 20},
  fo_pep: {n: ['formaggio al peperone'], c: ['Formaggio al peperone', 'Pz'], st: 100, mn: 20},
  baklava: {n: ['baklava'], c: ['Baklava', 'Pz'], st: 40, mn: 10},
  chips: {n: ['chips'], c: ['Chips', 'Pz'], st: 40, mn: 10},
  olio_semi: {n: ['olio di semi di girasole', 'olio di semi'], c: ['Olio di semi di girasole', 'litri'], st: 20, mn: 10},
  sc_norm: {n: ['scatole chiusa normale'], c: ['Scatole Chiusa Normale', 'Pz'], st: 100, mn: 20},
  sc_maxi: {n: ['scatole pizza maxi'], c: ['Scatole Pizza Maxi', 'Pz'], st: 50, mn: 10},
  sc_calz: {n: ['scatole calzone'], c: ['Scatole calzone', 'Pz'], st: 50, mn: 10},
  vasch_p: {n: ['vaschetta piccola'], c: ['Vaschetta Piccola', 'Pz'], st: 200, mn: 20},
  vasch_g: {n: ['vaschette grande', 'vaschetta grande'], c: ['Vaschette grande', 'Pz'], st: 100, mn: 20},
  donner: {n: ['donner box', 'doner box'], c: ['Donner Box', 'Pz'], st: 50, mn: 20}
 };
 var DEFSTOCK = {}; /* scorte iniziali per i prodotti «a pezzi» (bevande ecc.) */
 /* parole della descrizione → ingrediente (il primo che corrisponde vince) */
 var WORDS = [
  [/bufala/, 'bufala'], [/mozzarella senza lattosio/, 'moz_sl'], [/^mozz/, 'mozzarella'], [/pomodorini|pomodoro fresco/, 'pomodorini'], [/^pomodoro/, 'pomodoro'],
  [/prosciutto|^cotto/, 'cotto'], [/salame/, 'salame'], [/wurstel/, 'wurstel'], [/funghi|champignon|porcini/, 'funghi'], [/carciofi/, 'carciofi'], [/^olive/, 'olive'],
  [/acciughe/, 'acciughe'], [/capperi/, 'capperi'], [/tonno/, 'tonno'], [/cipolla/, 'cipolla'], [/speck/, 'speck'], [/scamorza/, 'scamorza'], [/zola|gorgonzola/, 'gorgonzola'],
  [/fontina/, 'fontina'], [/emmental/, 'emmental'], [/grana/, 'grana'], [/uov[oa]/, 'uova'], [/bresaola/, 'bresaola'], [/rucola/, 'rucola'], [/melanzan/, 'melanzane'],
  [/zucchin/, 'zucchine'], [/peperon[ei]$|^peperoni|^peperone/, 'peperoni'], [/peperoncino/, 'peperoncino'], [/asparagi/, 'asparagi'], [/spinaci/, 'spinaci'], [/ricotta/, 'ricotta'],
  [/salsiccia/, 'salsiccia'], [/friarielli/, 'friarielli'], [/gamberetti/, 'gamberetti'], [/salmone/, 'salmone'], [/patatine|^patate/, 'patatine'], [/noci/, 'noci'],
  [/trevisana/, 'trevisana'], [/panna/, 'panna'], [/pesto/, 'pesto'], [/pollo/, 'pollo'], [/frutti di mare/, 'fdm'], [/origano/, 'origano'], [/aglio/, 'aglio'], [/^olio/, 'olio'],
  [/^carne|kebab/, 'carne'], [/insalat|lattuga/, 'insalate'], [/salsa bianca|yogurt/, 'yogurt'], [/salsa piccante|piccante/, 'piccante'], [/maionese/, 'maionese'], [/ketchup/, 'ketchup'],
  [/^burger/, 'burger'], [/barbecue/, 'bbq'], [/falafel/, 'falafel'], [/nutella/, 'nutella'], [/brie/, 'brie']
 ];
 window.bpIngMap = {key: function(w, ctx){ return aKey(w, ctx); }, K: K, MAXI: MAXI, inv: function(k){ return K[k] ? findInv(K[k].n, inv()) : null; }}; /* b38.509: le aggiunte scalano il magazzino (059.19) */
 var SKIP = /^(bibita|pizza |panino|piadina|\d+ pezzi|\d+ filetti)/;
 var FRY = {
  'patatine fritte': [['patatine', 200]], 'anelli di cipolla': [['anelli', 150]], 'mozzarelline': [['mozzarelline', 150]], 'crocchette di patate': [['crocchette', 150]], 'calamari': [['calamari', 150]],
  'verdure miste': [['verdure', 200]], 'patatine grigliate': [['patatine', 200]], 'american fries': [['wurstel', 80], ['patatine', 150]], 'cheddar fries': [['patatine', 150], ['cheddar', 40]],
  'panzerotto': [['impasto_pane', 1, 'p'], ['pomodoro', 40], ['mozzarella', 60]], 'cheddar stikes': [['ch_sticks', 6]], 'nuggets': [['nuggets', 7]], 'chicken tender': [['tender', 5]],
  'cheddar al peperone': [['ch_pep', 5]], 'formaggio al peperone': [['fo_pep', 5]], 'fritto misto': [['calamari', 70], ['mozzarelline', 60], ['anelli', 60], ['patatine', 100]]
 };
 function aKey(w, ctx){
  w = nrm(w); if(!w || SKIP.test(w)) return null;
  if(ctx === 's' && /^pomodoro$/.test(w)) return 'pomodorini';
  for(var i = 0; i < WORDS.length; i++) if(WORDS[i][0].test(w)) return WORDS[i][1];
  return false; /* non riconosciuto */
 }
 /* ---------- ricetta di un prodotto → righe {k, a, pk?, sw?} (a = grammi o pezzi) ---------- */
 function recipeFor(m, size){
  var cat = nrm(m.category), nm = nrm(m.name), f = size === 'Maxi' ? MAXI : 1, L = [], unk = [], toks = String(m.description || '').split(',');
  function add(k, a, extra){ L.push(Object.assign({k: k, a: Math.round(a * 100) / 100}, extra || {})); }
  function toppings(ctx, fac){
   toks.forEach(function(t){ var k = aKey(t, ctx); if(k === null) return; if(k === false){ if(nrm(t)) unk.push(nrm(t)); return; }
    var d = K[k], g = ctx === 's' ? (d.s != null ? d.s : (d.g || 0) * 0.6) : (d.g || 0); if(!g) return;
    if(k === 'mozzarella') add(k, g * fac, {sw: 'moz'}); else add(k, g * fac); });
  }
  if(cat === 'pizze'){ add('impasto_pizza', size === 'Maxi' ? 3 : 1, {sw: 'dough'}); toppings('p', f); add(size === 'Maxi' ? 'sc_maxi' : 'sc_norm', 1, {pk: 1}); }
  else if(cat === 'calzoni'){ add('impasto_pizza', 1, {sw: 'dough'}); toppings('p', 1.2); add('sc_calz', 1, {pk: 1}); }
  else if(cat === 'dolci'){
   if(/primo amore/.test(nm)){ add('impasto_pizza', size === 'Maxi' ? 3 : 1, {sw: 'dough'}); add('nutella', 50 * f); add(size === 'Maxi' ? 'sc_maxi' : 'sc_norm', 1, {pk: 1}); }
   else if(/calzone/.test(nm)){ add('impasto_pizza', 1, {sw: 'dough'}); add('nutella', 60); add('sc_calz', 1, {pk: 1}); }
   else if(/baklava/.test(nm)) add('baklava', 5);
  }
  else if(cat === 'panini' || cat === 'piadine'){ add('impasto_pane', size === 'Maxi' ? 2 : 1); toppings('s', 1); }
  else if(cat === 'burger'){ add('pane_burger', 1); toppings('s', 1);
   if(L.some(function(l){ return l.k === 'pollo'; }) === false && /crispy|chicken/.test(nm)) add('pollo', 100);
   if(/classico/.test(nm)){ add('maionese', 10); add('ketchup', 10); } }
  else if(cat === 'vaschette e box'){
   var big = /grande/.test(nm), fa = big ? 1.6 : 1;
   if(/doner|donner/.test(nm)){ add('carne', 200); add('patatine', 150); add('donner', 1, {pk: 1}); }
   else if(/falafel box/.test(nm)){ add('falafel', 150); add('patatine', 120); add('donner', 1, {pk: 1}); }
   else if(/falafel/.test(nm)){ add('falafel', big ? 200 : 100); add('yogurt', 20 * fa); add(big ? 'vasch_g' : 'vasch_p', 1, {pk: 1}); }
   else { add('carne', 150 * fa); add('insalate', 50 * fa); add('pomodorini', 40 * fa); add('cipolla', 20 * fa); add('yogurt', 30 * fa); add('piccante', 10 * fa); add(big ? 'vasch_g' : 'vasch_p', 1, {pk: 1}); }
  }
  else if(cat === 'fritti'){
   var fr = FRY[nm]; if(!fr) return {lines: [], unk: [], skip: 'fritto sconosciuto'};
   fr.forEach(function(x){ add(x[0], x[1], x[0] === 'impasto_pane' ? {} : {}); });
   add('olio_semi', 30); add(nm === 'fritto misto' ? 'vasch_g' : 'vasch_p', 1, {pk: 1});
  }
  else if(cat === 'bevande'){ add('@' + m.name, 1); }
  else if(cat === 'snack'){ add('chips', 1); }
  else return {lines: [], unk: [], skip: cat};
  return {lines: L, unk: unk};
 }
 /* ---------- piano: cosa creare/riempire ---------- */
 function findInv(names, list){ for(var i = 0; i < names.length; i++){ var n = nrm(names[i]); for(var j = 0; j < list.length; j++) if(nrm(list[j].name) === n) return list[j]; } return null; }
 function unitOf(u){ var s = nrm(u); if(/^kg|kilo/.test(s)) return 'g'; if(/^l$|litri|litro|^lt/.test(s)) return 'ml'; return 'pz'; }
 /* b38.272: Menu Combo = prodotto base + patatine fritte + una lattina (Coca) */
 function comboBase(m){
  var n = nrm(m.name).replace(/^menu\s+/, ''), L = menu().filter(function(x){ return x.active !== false && nrm(x.category) !== 'menu combo'; });
  var f = L.filter(function(x){ return nrm(x.name) === n; })[0] || L.filter(function(x){ return nrm(x.name) === n.replace(/^pizza\s+/, ''); })[0];
  return f || null;
 }
 function friesMenu(){ return menu().filter(function(x){ return nrm(x.category) === 'fritti' && nrm(x.name) === 'patatine fritte'; })[0] || null; }
 function drinkInv(){ return inv().filter(function(x){ return /^coca lattina/i.test(String(x.name || '').trim()); })[0] || null; }
 function plan(){
  var list = inv(), R = cfg().recipes || {}, P = {recipes: [], combos: [], skipped: [], haveRec: 0, create: {}, fill: [], unknown: {}, noInv: 0};
  var need = {};
  menu().filter(function(m){ return m.active !== false && (Number(m.price_normal) > 0 || Number(m.price_maxi) > 0); }).forEach(function(m){
   var sizes = Number(m.price_maxi) > 0 ? ['Normale', 'Maxi'] : ['Normale'], any = false;
   sizes.forEach(function(sz){
    if(R[m.id + '|' + sz] && R[m.id + '|' + sz].lines && R[m.id + '|' + sz].lines.length){ P.haveRec++; return; }
    if(nrm(m.category) === 'menu combo'){ if(sz === 'Normale'){ var cb = comboBase(m); if(cb) P.combos.push({m: m, base: cb}); else P.skipped.push(m.name); } return; }
    var r = recipeFor(m, sz); if(r.skip){ if(sz === 'Normale') P.skipped.push(m.name); return; }
    if(!r.lines.length) return; any = true;
    r.unk.forEach(function(u){ P.unknown[u] = (P.unknown[u] || 0) + 1; });
    P.recipes.push({m: m, size: sz, lines: r.lines});
    r.lines.forEach(function(l){ need[l.k] = 1; });
   });
  });
  Object.keys(need).forEach(function(k){
   var d = k.charAt(0) === '@' ? {n: [k.slice(1)], c: [k.slice(1), 'Pz'], st: 24, mn: 6} : K[k]; if(!d) return;
   var it = findInv(d.n, list);
   if(it){ if(!(Number(it.stock) > 0)) P.fill.push({k: k, id: it.id, name: it.name, qty: d.st, unit: it.unit}); }
   else P.create[k] = {name: d.c[0], unit: d.c[1], st: d.st, mn: d.mn};
  });
  return P;
 }
 /* ---------- applicazione ---------- */
 async function apply(P, say){
  var api = window.bpInvApi, b = B(), c = cfg(), undo = {recipes: [], stock: [], created: [], at: Date.now()}, ids = {};
  say('Creo gli articoli mancanti…');
  var keys = Object.keys(P.create);
  for(var i = 0; i < keys.length; i++){ var d = P.create[keys[i]]; var id = await api.create(d.name, d.unit, d.st, d.mn); if(!id) throw new Error('Impossibile creare «' + d.name + '»'); ids[keys[i]] = id; undo.created.push(id); say('Creo gli articoli mancanti… ' + (i + 1) + '/' + keys.length); }
  await api.reload(); await sleep(400);
  var list = inv();
  say('Riempio le scorte a zero…');
  for(var j = 0; j < P.fill.length; j++){ var f = P.fill[j]; await api.adjust(f.id, f.qty); undo.stock.push({id: f.id, delta: f.qty}); ids[f.k] = f.id; }
  /* trova gli id di tutti gli articoli usati */
  function idOf(k){
   if(ids[k]) return ids[k];
   var d = k.charAt(0) === '@' ? {n: [k.slice(1)]} : K[k], it = d ? findInv(d.n, list) : null; if(it) ids[k] = it.id; return it ? it.id : null;
  }
  say('Scrivo le ricette…');
  if(!c.recipes || typeof c.recipes !== 'object') c.recipes = {};
  var made = 0;
  P.recipes.forEach(function(r){
   var lines = [];
   r.lines.forEach(function(l){
    var id = idOf(l.k); if(!id) return; var it = list.filter(function(x){ return String(x.id) === String(id); })[0] || {unit: 'Pz'};
    var o = {inv: isNaN(Number(id)) ? id : Number(id), a: l.a, u: unitOf(it.unit)};
    if(o.u === 'pz') o.a = Math.max(1, Math.round(o.a)); if(l.pk) o.pk = 1; if(l.sw) o.sw = l.sw; lines.push(o);
   });
   if(lines.length){ var key = r.m.id + '|' + r.size; c.recipes[key] = {lines: lines}; undo.recipes.push(key); made++; }
  });
  var combos = 0, fm = friesMenu(), dr = drinkInv(), fr = fm && c.recipes[fm.id + '|Normale'];
  P.combos.forEach(function(x){
   var bl = c.recipes[x.base.id + '|Normale']; if(!bl || !bl.lines || !bl.lines.length) return;
   var lines = JSON.parse(JSON.stringify(bl.lines));
   if(fr && fr.lines) JSON.parse(JSON.stringify(fr.lines)).forEach(function(l){ l.g = 'fries'; lines.push(l); });
   if(dr) lines.push({inv: isNaN(Number(dr.id)) ? dr.id : Number(dr.id), a: 1, u: 'pz', g: 'drink'});
   var key = x.m.id + '|Normale'; c.recipes[key] = {lines: lines}; undo.recipes.push(key); combos++;
  });
  made += combos;
  if(!b || !b.saveCfg || !b.saveCfg()) throw new Error('Salvataggio ricette non riuscito (serve il responsabile)');
  try{ localStorage.setItem(UNDO, JSON.stringify(undo)); }catch(e){}
  try{ api.reload(); }catch(e){}
  return {made: made, created: undo.created.length, filled: undo.stock.length};
 }
 async function undoLast(say){
  var u; try{ u = JSON.parse(ls(UNDO) || 'null'); }catch(e){ u = null; } if(!u) return false;
  var api = window.bpInvApi, b = B(), c = cfg();
  say('Tolgo le ricette…'); (u.recipes || []).forEach(function(k){ if(c.recipes) delete c.recipes[k]; });
  if(!b.saveCfg()) throw new Error('Salvataggio non riuscito');
  say('Riporto le scorte…'); for(var i = 0; i < (u.stock || []).length; i++) await api.adjust(u.stock[i].id, -u.stock[i].delta);
  if((u.created || []).length){ say('Tolgo gli articoli creati…'); var r = await sb.from('inventory_items').delete().in('id', u.created); if(r && r.error) throw r.error; }
  await api.reload(); try{ localStorage.removeItem(UNDO); }catch(e){} return true;
 }
 /* ---------- interfaccia ---------- */
 function ov(){
  var o = document.getElementById('bpRaOv'); if(o) return o;
  o = document.createElement('div'); o.id = 'bpRaOv'; o;
  o.innerHTML = '<div class="ra-box"><div class="ra-hd"><b>✨ Compila ricette</b><button type="button" class="ra-x" data-x="1" aria-label="Chiudi">✕</button></div><div class="ra-bd"></div></div>';
  document.body.appendChild(o); o.addEventListener('click', onClick); return o;
 }
 var PL = null;
 function num(n, ico, lab, sub){ return '<div class="ra-n"><span class="i">' + ico + '</span><div><b>' + n + '</b> ' + X(lab) + '<small>' + X(sub) + '</small></div></div>'; }
 function open(){
  if(!isMgr()){ alert('Solo il responsabile'); return; }
  if(!window.bpInvApi || !B()){ alert('Magazzino non pronto: riprova tra un attimo'); return; }
  try{ window.bpInvApi.reload(); }catch(e){}
  var o = ov(), bd = o.querySelector('.ra-bd'); o.classList.add('on'); document.body.style.overflow = 'hidden';
  bd.innerHTML = '<div class="ra-wait">Controllo il menu…</div>';
  setTimeout(function(){
   PL = plan();
   var cr = Object.keys(PL.create).map(function(k){ return PL.create[k]; }), unk = Object.keys(PL.unknown);
   var hasU = ls(UNDO);
   if(!PL.recipes.length && !cr.length && !PL.combos.length){
    bd.innerHTML = '<div class="ra-big">✅</div><p class="ra-p">Tutte le ricette ci sono già, non c’è niente da compilare.<br><small dir="rtl" class="bp-arh">كل الوصفات موجودة بالفعل.</small></p>' + (hasU ? '<button type="button" class="ra-sec" data-un="1">↩️ Annulla l’ultimo riempimento</button>' : '') + '<button type="button" class="ra-pri" data-x="1">Chiudi</button>'; return;
   }
   bd.innerHTML = '<p class="ra-p">Leggo gli ingredienti di ogni prodotto e preparo le <b>ricette</b>, gli <b>impasti</b>, le <b>scatole</b> e le <b>scorte</b> con numeri realistici. Poi tu li correggi dove serve.<br><small dir="rtl" class="bp-arh">هعمل الوصفات والعجين والعلب والمخزون بأرقام معقولة، وانت تعدّل بعدين.</small></p>' +
    num(PL.recipes.length, '🍕', 'ricette da creare', PL.haveRec ? PL.haveRec + ' già presenti restano com’è' : 'pizze, calzoni, panini, fritti, bevande…') +
    (PL.combos.length ? num(PL.combos.length, '🍱', 'menu combo', 'prodotto + patatine fritte + lattina Coca (+ Sprite/Fanta/Coca Zero se scelta)') : '') +
    num(cr.length, '📦', 'articoli nuovi in magazzino', 'impasti, scatole, ingredienti che mancavano') +
    num(PL.fill.length, '📊', 'scorte a zero da riempire', 'quelle con un numero non si toccano') +
    '<details class="ra-d"><summary>Vedi i dettagli</summary>' +
    (PL.combos.length ? '<div class="ra-l"><b>Menu combo</b>' + PL.combos.map(function(x){ return '<span>' + X(x.m.name) + ' = ' + X(x.base.name) + ' + Patatine + Coca</span>'; }).join('') + '</div>' : '') +
    (cr.length ? '<div class="ra-l"><b>Articoli nuovi</b>' + cr.map(function(x){ return '<span>' + X(x.name) + ' · ' + x.st + ' ' + X(x.unit) + '</span>'; }).join('') + '</div>' : '') +
    (PL.fill.length ? '<div class="ra-l"><b>Scorte riempite</b>' + PL.fill.map(function(x){ return '<span>' + X(x.name) + ' · ' + x.qty + ' ' + X(x.unit) + '</span>'; }).join('') + '</div>' : '') +
    (unk.length ? '<div class="ra-l"><b>Ingredienti non riconosciuti (ignorati)</b>' + unk.slice(0, 30).map(function(x){ return '<span>' + X(x) + '</span>'; }).join('') + '</div>' : '') +
    '<div class="ra-l"><b>Regole</b><span>Maxi = 3 panetti</span><span>Scatole/vaschette solo Asporto e Consegna</span><span>Combo: prodotto + patatine + Coca lattina</span></div></details>' +
    '<button type="button" class="ra-pri" data-go="1">✅ Applica tutto</button><button type="button" class="ra-sec" data-x="1">Non ora</button>' +
    (hasU ? '<button type="button" class="ra-sec" data-un="1">↩️ Annulla l’ultimo riempimento</button>' : '');
  }, 60);
 }
 function onClick(e){
  var t = e.target.closest ? e.target.closest('button') : null; var o = ov(), bd = o.querySelector('.ra-bd'); if(!t && e.target === o){ close(); return; } if(!t) return;
  function say(s){ bd.innerHTML = '<div class="ra-wait"><div class="ra-spin"></div>' + X(s) + '<br><small>Non chiudere la pagina</small></div>'; }
  if(t.hasAttribute('data-x')){ close(); }
  else if(t.hasAttribute('data-go')){
   if(!PL) return; say('Parto…');
   apply(PL, say).then(function(r){
    bd.innerHTML = '<div class="ra-big">🎉</div><p class="ra-p"><b>Fatto!</b> ' + r.made + ' ricette create' + (r.created ? ', ' + r.created + ' articoli nuovi' : '') + (r.filled ? ', ' + r.filled + ' scorte riempite' : '') + '.</p>' +
     '<div class="ra-l"><b>Ora tocca a te</b><span>1 · Apri «Ricette» e controlla i grammi delle pizze che vendi di più</span><span>2 · Apri «Magazzino» e metti le quantità vere</span><span>3 · Da domani il magazzino scende da solo a ogni ordine</span></div>' +
     '<button type="button" class="ra-pri" data-x="1">Ho capito</button><button type="button" class="ra-sec" data-un="1">↩️ Annulla tutto</button>';
    try{ if(window.bpV38 && bpV38.open) { /* aggiorna la lista ricette se è aperta */ } }catch(x){}
   }).catch(function(err){ bd.innerHTML = '<div class="ra-big">⚠️</div><p class="ra-p">Qualcosa non è andato: ' + X(err && err.message || err) + '</p><button type="button" class="ra-pri" data-x="1">Chiudi</button>'; });
  }
  else if(t.hasAttribute('data-un')){
   if(!confirm('Annullare l’ultimo riempimento automatico? (ricette create da lui, scorte riempite e articoli aggiunti)')) return;
   say('Annullo…'); undoLast(say).then(function(){ bd.innerHTML = '<div class="ra-big">↩️</div><p class="ra-p">Tutto com’era prima.</p><button type="button" class="ra-pri" data-x="1">Chiudi</button>'; })
    .catch(function(err){ bd.innerHTML = '<div class="ra-big">⚠️</div><p class="ra-p">Annullamento non riuscito: ' + X(err && err.message || err) + '</p><button type="button" class="ra-pri" data-x="1">Chiudi</button>'; });
  }
 }
 function close(){ var o = document.getElementById('bpRaOv'); if(o) o.classList.remove('on'); document.body.style.overflow = ''; }
 /* il pulsante compare in cima alla finestra «Ricette» */
 function mount(){
  if(ls('bp_recauto') === '0' || !isMgr()) return;
  var r = document.getElementById('bp38R'); if(!r || r.classList.contains('hidden')) return;
  var bd = r.querySelector('.b38-body'); if(!bd || !bd.querySelector('.b38-pi') || bd.querySelector('#bpRaBtn')) return;
  var b = document.createElement('button'); b.type = 'button'; b.id = 'bpRaBtn'; b.className = 'ra-main'; b;
  b.innerHTML = '<span class="i">✨</span><span><b>Compila tutto in automatico</b><small>ricette, impasti, scatole e scorte<span class="bp-arh"> · ملا تلقائي</span></small></span>';
  b.onclick = open; bd.insertBefore(b, bd.firstChild);
 }
 setInterval(function(){ try{ mount(); }catch(e){ console.warn('[bp] recauto', e); } }, 800);
 window.bpRecAuto = {open: open, plan: plan, recipeFor: recipeFor};
})();
