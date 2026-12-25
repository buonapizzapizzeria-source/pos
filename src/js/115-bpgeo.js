
/* Google Maps: suggerimenti via (locali con tolleranza errori + Google), controllo indirizzo (comune + max 3 km), ottimizzazione giro. Chiave in localStorage 'bp_gmaps_key' */
(function(){
 if(window.__bpGeo) return; window.__bpGeo = 1;
 var LS = 'bp_gmaps_key', CK = 'bp_geo_cache_v4', SK = 'bp_streets_ok', MAXKM = Number(TPL_CFG.get('maps.warnKm', 4)) || 4, RADIUS = 5, PLACES_KM = 3, C = {lat: TPL_CENTER.lat, lng: TPL_CENTER.lng};
 var HOME_Q = TPL_CFG.get('restaurant.homeQuery', '') || PIZZERIA_ORIGIN;
 /* Alias -> nome ufficiale: generati dal dizionario LODI_VECCHIO_STREETS_DB */
 var DB = (typeof LODI_VECCHIO_STREETS_DB !== 'undefined') ? LODI_VECCHIO_STREETS_DB : [];
 var ALIASES = {}; DB.forEach(function(e){ e.aliases.forEach(function(x){ ALIASES[x] = e.official; }); });
 var SEED = DB.map(function(e){ return e.official; });
 var cache = {}; try{ cache = JSON.parse(localStorage.getItem(CK) || '{}') || {}; }catch(e){}
 var learned = []; try{ learned = JSON.parse(localStorage.getItem(SK) || '[]') || []; }catch(e){}
 var home = null;
 function $(id){ return document.getElementById(id); }
 /* b38.530: لكل حساب مفتاحه على الجهاز (LS@email)، ولو مالوش يبقى مفتاح الجهاز */
 function acc(){ try{ return String(localStorage.getItem('bp_drv_me') || '').trim().toLowerCase(); }catch(e){ return ''; } }
 function key(){ try{ var m = acc(); return ((m && localStorage.getItem(LS + '@' + m)) || localStorage.getItem(LS) || '').trim(); }catch(e){ return ''; } }
 window.bpGKey = {has: function(){ return !!key(); }, own: function(){ var m = acc(); return !!(m && localStorage.getItem(LS + '@' + m)); }, set: function(k){ var m = acc(); try{ if(k) localStorage.setItem(m ? LS + '@' + m : LS, k); else if(m) localStorage.removeItem(LS + '@' + m); }catch(e){} }};
 function setKey(){
  var k = prompt('Incolla la chiave API di Google Maps.\nServono abilitate: Geocoding API, Places API (New), Routes API.\n\nالصق مفتاح Google Maps.\nيجب تفعيل: Geocoding API و Places API (New) و Routes API.', key());
  if(k !== null){ try{ localStorage.setItem(LS, k.trim()); }catch(e){} }
  return key();
 }
 /* ===== Chiave Google Maps protetta da CODICE SEPARATO (diverso dall'accesso admin) =====
    - nessun pulsante 🔑 visibile: si apre tenendo premuto ~1,5 s il titolo «Giro Consegne Intelligente» (o il titolo della scheda Google Maps in Impostazioni)
    - il codice e' salvato solo come hash SHA-256 su questo dispositivo; la prima volta lo crea il responsabile
    - responsabile: scrivendo RESET al posto del codice lo si azzera e se ne crea uno nuovo */
 var CODE_LS = 'bp_mapskey_code_v1';
 async function sha(t){
  try{ var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('bpmk|' + t)); return Array.from(new Uint8Array(b)).map(function(x){ return ('0' + x.toString(16)).slice(-2); }).join(''); }
  catch(e){ var h = 5381; t = 'bpmk|' + t; for(var i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return 'x' + h; }
 }
 function isMgrNow(){ try{ return window.BP_ROLE === 'manager'; }catch(e){ return false; } }
 async function gateKey(){
  var stored = ''; try{ stored = localStorage.getItem(CODE_LS) || ''; }catch(e){}
  if(!stored){
   if(!isMgrNow()){ alert('Chiave Google Maps: solo il responsabile può impostare il codice.\nمفتاح Google Maps: المسؤول فقط يقدر يعمل الكود.'); return false; }
   var c1 = prompt('Crea un CODICE per la chiave Google Maps (diverso dalla password admin).\nاعمل كود لمفتاح Google Maps (غير كلمة سر الأدمن):');
   if(!c1 || c1.length < 4){ if(c1 !== null) alert('Codice troppo corto (minimo 4).\nالكود قصير (٤ على الأقل).'); return false; }
   var c2 = prompt('Ripeti il codice · أعد كتابة الكود:');
   if(c2 !== c1){ alert('I codici non coincidono.\nالكودان غير متطابقين.'); return false; }
   try{ localStorage.setItem(CODE_LS, await sha(c1)); }catch(e){}
   return true;
  }
  var c = prompt('Codice chiave Google Maps · كود مفتاح Google Maps:');
  if(c === null || c === '') return false;
  if(c.trim().toUpperCase() === 'RESET' && isMgrNow()){
   if(confirm('Azzerare il codice della chiave? Ne creerai uno nuovo.\nتصفير الكود وعمل كود جديد؟')){ try{ localStorage.removeItem(CODE_LS); }catch(e){} return gateKey(); }
   return false;
  }
  if(await sha(c) === stored) return true;
  alert('Codice errato · الكود غلط'); return false;
 }
 async function setKeyGated(){ if(await gateKey()) return setKey(); return key(); }
 window.bpSetMapsKey = setKeyGated;
 (function(){ /* pressione prolungata (1 s, tollera il tremolio del dito) oppure 3 tocchi veloci sui titoli → codice → chiave */
  var tm = null, sx = 0, sy = 0, taps = [];
  function target(e){ return e.target && e.target.closest && e.target.closest('#routeBuilderBox .route-title, #bpGqCard .bp-set-head'); }
  function clr(){ if(tm){ clearTimeout(tm); tm = null; } }
  var st = document.createElement('style'); st.textContent = '#routeBuilderBox .route-title,#bpGqCard .bp-set-head{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}'; document.head.appendChild(st);
  document.addEventListener('pointerdown', function(e){ if(!target(e)) return; clr(); sx = e.clientX; sy = e.clientY; tm = setTimeout(function(){ tm = null; setKeyGated(); }, 1000); }, true);
  document.addEventListener('pointermove', function(e){ if(tm && (Math.abs(e.clientX - sx) > 14 || Math.abs(e.clientY - sy) > 14)) clr(); }, true);
  ['pointerup', 'pointercancel'].forEach(function(n){ document.addEventListener(n, clr, true); });
  document.addEventListener('click', function(e){ if(!target(e)) return; var t = Date.now(); taps = taps.filter(function(x){ return t - x < 900; }); taps.push(t); if(taps.length >= 3){ taps = []; clr(); setKeyGated(); } }, true);
  document.addEventListener('contextmenu', function(e){ if(target(e)) e.preventDefault(); }, true);
 })();
 function esc2(t){ return String(t == null ? '' : t).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
 function bi(it, ar){ return bpL(it, '<span dir="rtl" style="display:block;text-align:right;font-family:inherit">' + ar + '</span>'); } /* b38.15: una sola lingua (IT oppure AR) */
 function errBi(m){
  var l = String(m).toLowerCase();
  if(m === 'nokey') return bi('🗺️ Manca la chiave Google Maps.', '🗺️ مفتاح Google Maps غير موجود.');
  if(l.indexOf('key is invalid') >= 0 || l.indexOf('api key not valid') >= 0) return bi('🔑 Chiave Google Maps non valida. Chiedi al responsabile di correggere la chiave.', '🔑 مفتاح Google Maps غير صحيح. اضغط 🔑 والصق المفتاح الصحيح.');
  if(l.indexOf('places') >= 0 && (l.indexOf('not enabled') >= 0 || l.indexOf('has not been used') >= 0 || l.indexOf('blocked') >= 0)) return bi('⚙️ In Google Cloud abilita «Places API (New)» per questa chiave. Le restrizioni sul sito possono restare.', '⚙️ في Google Cloud فعّل «Places API (New)» للمفتاح ده. تقييد الموقع يفضل زي ما هو.');
  if(l.indexOf('referer') >= 0) return bi('🔒 La chiave ha restrizioni sul sito (referrer). In Google Cloud: Restrizioni applicazioni → Nessuna.', '🔒 المفتاح مقيّد بعنوان الموقع. في Google Cloud اختر: Restrizioni delle applicazioni ← Nessuna.');
  if(l.indexOf('not authorized') >= 0 || l.indexOf('not enabled') >= 0 || l.indexOf('has not been used') >= 0 || l.indexOf('api project') >= 0) return bi('⚙️ Geocoding API non abilitata per questa chiave/progetto.', '⚙️ خدمة Geocoding API غير مفعّلة لهذا المفتاح أو المشروع.');
  if(l.indexOf('billing') >= 0) return bi('💳 Fatturazione non attiva nel progetto Google Cloud.', '💳 الفوترة (Billing) غير مفعّلة في مشروع Google Cloud.');
  if(l.indexOf('over_query_limit') >= 0 || l.indexOf('quota') >= 0) return bi('⏳ Limite di richieste Google raggiunto. Riprova più tardi.', '⏳ تم الوصول للحد الأقصى من طلبات جوجل. حاول لاحقاً.');
  if(l.indexOf('failed to fetch') >= 0 || l.indexOf('networkerror') >= 0 || l.indexOf('load failed') >= 0) return bi('📶 Connessione assente: controllo non riuscito.', '📶 لا يوجد اتصال بالإنترنت: تعذّر التحقق.');
  return bi('🗺️ Controllo non riuscito (' + esc2(m) + ').', '🗺️ تعذّر التحقق من العنوان (' + esc2(m) + ').');
 }
 function hav(a, b){
  var R = 6371, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
  var x = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
  return 2 * R * Math.asin(Math.sqrt(x));
 }
 function normAddr(a){ try{ return normalizeDeliveryAddress(a); }catch(e){ return a + ', ' + TPL_ADDR_SUFFIX; } }
 function short(f){ return String(f || '').replace(/,\s*Italia\s*$/i, ''); }

 /* ---------- Testo: normalizzazione e somiglianza (Levenshtein) ---------- */
 function nz(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
 var TYPE = {via: 1, viale: 1, piazza: 1, piazzale: 1, corso: 1, vicolo: 1, largo: 1, strada: 1, localita: 1, loc: 1, v: 1};
 var STOP = {de: 1, di: 1, del: 1, della: 1, dei: 1, delle: 1, degli: 1, dello: 1, d: 1, dal: 1, dalla: 1, da: 1};
 function core(k){ return String(k).split(' ').filter(function(t){ return t && !TYPE[t] && !STOP[t]; }).join(' '); }
 function lev(a, b){
  var m = a.length, n = b.length, i, j, d = [];
  for(i = 0; i <= m; i++){ d[i] = [i]; } for(j = 1; j <= n; j++) d[0][j] = j;
  for(i = 1; i <= m; i++) for(j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
  return d[m][n];
 }
 function sim(a, b){ if(!a || !b) return 0; return 1 - lev(a, b) / Math.max(a.length, b.length); }
 function score(qc, sc){
  if(!qc || !sc) return 0;
  if(sc === qc) return 1;
  if(sc.indexOf(qc) === 0) return 0.95;
  var best = sim(qc, sc);
  best = Math.max(best, sim(qc, sc.slice(0, qc.length)) * 0.92);
  if(sc.indexOf(qc) >= 0) best = Math.max(best, 0.85);
  var qt = qc.split(' '), st = sc.split(' '), sum = 0;
  qt.forEach(function(t){ var b = 0; st.forEach(function(u){ var x = sim(t, u); if(u.indexOf(t) === 0) x = Math.max(x, 0.9); if(x > b) b = x; }); sum += b; });
  best = Math.max(best, sum / qt.length * 0.95 * (qt.length <= st.length ? 1 : 0.9));
  return best;
 }
 function splitCivic(v){
  var s = String(v || '').trim(), m = s.match(/^(.*?)[\s,]+(\d+\s*[a-zA-Z]?(?:\/\d+)?|snc)\s*$/i);
  return (m && m[1]) ? {name: m[1].trim(), civ: m[2].trim()} : {name: s, civ: ''};
 }
function matchIn(q, names, aliases){
  var qn = splitCivic(String(q || '').split(',')[0]).name, qc = core(nz(qn));
  if(qc.length < 2) return [];
  var min = qc.length <= 3 ? 0.9 : 0.7, best = {};
  function put(n, sc){ var k = nz(n); if(nz(qn) === k) return; if(!best[k] || best[k].s < sc) best[k] = {n: n, s: sc}; }
  names.forEach(function(n){ var sc = score(qc, core(nz(n))); if(sc >= min) put(n, sc); });
  if(aliases) Object.keys(aliases).forEach(function(a){ var sc = score(qc, core(nz(a))); if(sc >= min) put(aliases[a], sc + 0.01); });
  return Object.keys(best).map(function(k){ return best[k]; }).sort(function(a, b){ return b.s - a.s || a.n.length - b.n.length; }).slice(0, 5);
 }
 /* elenco strade locali: seme + elenco del programma + strade dei clienti + strade confermate da Google */
 function streetNames(){
  var m = {};
  function add(raw){
   raw = String(raw || ''); var parts = raw.split(',');
   if(parts.length > 1 && !TPL_CITY_RE.test(raw) && !/^\s*\d/.test(parts[1]) && !/^\s*(lo|italia)\b/i.test(parts[1])) return;
   var n = parts[0].replace(/\s+\d+.*$/, '').trim();
   if(n.length < 4 || !/^(via|viale|piazza|piazzale|corso|vicolo|largo|strada|localit)/i.test(n)) return;
   var k = nz(n); if(!m[k]) m[k] = n;
  }
  SEED.forEach(add);
  try{ if(typeof DEFAULT_LODI_VECCHIO_STREETS !== 'undefined') DEFAULT_LODI_VECCHIO_STREETS.forEach(add); }catch(e){}
  try{ if(typeof knownStreets !== 'undefined') knownStreets.forEach(add); }catch(e){}
  learned.forEach(add);
  return Object.keys(m).map(function(k){ return m[k]; });
 }
 function localMatches(v){ return matchIn(v, streetNames(), ALIASES); }
 /* sostituisce nome dialettale/errato con quello ufficiale PRIMA di interrogare Google */
 /* b38.420: «via + numero» senza paese -> si aggiunge il paese del locale. Se dopo il numero c'e' gia' un altro paese, o una virgola/CAP, non si tocca */
 function addCity(v){
  var t = String(v || '').trim();
  if(!TPL_CITY || t.indexOf(',') >= 0 || /\b\d{5}\b/.test(t) || TPL_CITY_RE.test(t)) return v;
  if(!/[a-zà-ù]{3,}.*\s\d{1,4}(\s*\/\s*[a-z0-9]{1,3}|\s?[a-z]|\s?bis)?$/i.test(t)) return v;
  return t + ', ' + TPL_CITY;
 }
 function canon(v){ return addCity(canon0(v)); }
 document.addEventListener('focusout', function(e){ var i = e.target; if(!i || i.id !== 'address') return; setTimeout(function(){ if(document.activeElement === i) return; var t = $('type'); if(t && !/consegn/i.test(t.value)) return; var n = addCity(i.value); if(n !== i.value) i.value = n; }, 350); }, true);
 function canon0(v){
  v = String(v || ''); var ci = v.indexOf(','), rest = ci >= 0 ? v.slice(ci) : '';
  var sp = splitCivic(ci >= 0 ? v.slice(0, ci) : v), kn = nz(sp.name), tw = kn.split(' ')[0], hasType = !!TYPE[tw], qc = core(kn);
  if(qc.length < 3) return v;
  var best = null, bs = 0;
  Object.keys(ALIASES).forEach(function(k){ var kc = core(nz(k)), x = (kc === qc) ? 1 : sim(qc, kc); if(x > bs){ bs = x; best = ALIASES[k]; } });
  if(best && bs >= 0.8){
   var ot = nz(best).split(' ')[0];
   if(!hasType || tw === ot || tw === 'v') return best + (sp.civ ? ' ' + sp.civ : '') + rest;
  }
  return v;
 }
 function learn(res){
  var ch = false;
  (res || []).forEach(function(r){
   if(r.street && r.route && TPL_CITY_RE.test(r.comune || '') && !learned.some(function(x){ return nz(x) === nz(r.route); })){ learned.push(r.route); ch = true; }
  });
  if(ch){ learned = learned.slice(-300); try{ localStorage.setItem(SK, JSON.stringify(learned)); }catch(e){} }
 }
 window.__bpGeoTest = {nz: nz, core: core, matchIn: matchIn, splitCivic: splitCivic, sim: sim, canon: canon, aliases: ALIASES};

 /* ---------- Geocoding (ristretto al paese del locale se la città non è indicata) ---------- */
 function parseRes(r){
  var comp = r.address_components || [], com = '', num = false, route = '';
  comp.forEach(function(c){
   if(c.types.indexOf('locality') >= 0) com = c.long_name;
   else if(!com && c.types.indexOf('administrative_area_level_3') >= 0) com = c.long_name;
   if(c.types.indexOf('street_number') >= 0) num = true;
   if(c.types.indexOf('route') >= 0) route = c.long_name;
  });
  var t = r.types || [];
  return {formatted: r.formatted_address, lat: r.geometry.location.lat, lng: r.geometry.location.lng, comune: com, num: num, route: route,
   street: t.indexOf('route') >= 0 || t.indexOf('street_address') >= 0 || t.indexOf('premise') >= 0 || t.indexOf('subpremise') >= 0 || t.indexOf('intersection') >= 0, partial: !!r.partial_match};
 }
 /* b38.455: il vecchio Geocoding rifiuta SEMPRE le chiavi limitate al sito. Places (New) le accetta: stessa risposta, stesso formato.
    Una volta visto il rifiuto si va diretti (per 30 giorni), senza sprecare una richiesta ogni volta. */
 var RK = 'bp_geo_ref';
 function refKey(){ try{ return Number(localStorage.getItem(RK) || 0) > Date.now(); }catch(e){ return false; } }
 window.bpGeoPlaces = async function(q, k, box){
  if(!window.bpGq.take('places')) throw new Error(window.bpGq.MSG);
  var r = await bpFetchT('https://places.googleapis.com/v1/places:searchText', {method: 'POST', headers: {'Content-Type': 'application/json', 'X-Goog-Api-Key': k, 'X-Goog-FieldMask': 'places.formattedAddress,places.location,places.addressComponents,places.types'}, body: JSON.stringify(Object.assign({textQuery: q, languageCode: 'it', regionCode: 'IT', pageSize: 5}, box ? {locationBias: box} : {}))});
  var j = {}; try{ j = JSON.parse(r.bpText); }catch(e){}
  if(!r.ok) throw new Error('Places: ' + (j.error && j.error.message || 'HTTP ' + r.status));
  return (j.places || []).filter(function(p){ return p.location; }).map(function(p){ return {formatted_address: p.formattedAddress, types: p.types || [], geometry: {location: {lat: p.location.latitude, lng: p.location.longitude}}, address_components: (p.addressComponents || []).map(function(c){ return {long_name: c.longText, short_name: c.shortText, types: c.types || []}; })}; });
 };
 window.bpGeoRef = {on: refKey, seen: function(m){ if(!/referer|referrer/i.test(String(m))) return false; try{ localStorage.setItem(RK, String(Date.now() + 2592e6)); }catch(e){} return true; }};
 async function geocode(addr, rawQuery){
  if(!rawQuery) addr = canon(addr);
  var q = rawQuery ? addr : normAddr(addr), ck = q.toLowerCase();
  if(cache[ck]) return cache[ck];
  var k = key(); if(!k) throw new Error('nokey');
  var loc = !rawQuery && TPL_CITY_RE.test(q);
  async function call(comp){
   /* b38.457: chiave limitata al sito = prima il nostro server (funzione «geocode», chiave sua), poi Places */
   var viaP = async function(){
    if(window.bpAddrInfo){ var d = await window.bpAddrInfo(q); if(d) return d.found ? [{formatted: [d.route, d.num, d.town].filter(Boolean).join(', '), lat: Number(d.lat), lng: Number(d.lng), comune: d.town, num: !!d.num, route: d.route, street: !!d.route, partial: false, srv: true}] : []; }
    return (await window.bpGeoPlaces(q, k, areaBox())).map(parseRes).map(function(r){ if(r.num && r.route) r.street = true; return r; }).slice(0, 5); };
   if(refKey()) return viaP();
   var u = 'https://maps.googleapis.com/maps/api/geocode/json?address=' + encodeURIComponent(q) + '&components=' + encodeURIComponent(comp) + '&language=it&region=it'
    + (C.lat || C.lng ? '&bounds=' + (C.lat - 0.08) + ',' + (C.lng - 0.12) + '|' + (C.lat + 0.08) + ',' + (C.lng + 0.12) : '') + '&key=' + encodeURIComponent(k);
   if(!window.bpGq.take('geocoding')) throw new Error(window.bpGq.MSG); /* contatore + circuit breaker */
   var j = JSON.parse((await bpFetchT(u)).bpText);
   if(j.status === 'REQUEST_DENIED' && window.bpGeoRef.seen(j.error_message)) return viaP();
   if(j.status !== 'OK' && j.status !== 'ZERO_RESULTS') throw new Error(j.status + (j.error_message ? ': ' + j.error_message : ''));
   return (j.results || []).map(parseRes).slice(0, 5);
  }
  var res = await call(loc && TPL_CITY ? 'locality:' + TPL_CITY + '|country:IT' : 'country:IT');
  if(!res.length && loc && !refKey()) res = await call('country:IT');
  if(loc && home) res = res.filter(function(r){ return hav(home, r) <= RADIUS; }); /* mai risultati fuori dal raggio (es. Brescia) */
  cache[ck] = res; try{ localStorage.setItem(CK, JSON.stringify(cache)); }catch(e){}
  learn(res);
  return res;
 }
 async function ensureHome(){
  if(home) return home;
  var sl = [Number(TemplateConfig.get('restaurant.shopLat', 0)), Number(TemplateConfig.get('restaurant.shopLng', 0))]; if(!sl[0] || !sl[1]) try{ sl = (JSON.parse(localStorage.getItem('bp_shop_ll') || 'null') || {}).ll || []; }catch(e){ sl = []; }
  if(Number(sl[0]) && Number(sl[1])){ home = {lat: Number(sl[0]), lng: Number(sl[1])}; C = {lat: home.lat, lng: home.lng}; return home; }
  var r = await geocode(HOME_Q, true);
  home = r[0] ? {lat: r[0].lat, lng: r[0].lng} : {lat: C.lat, lng: C.lng}; C = {lat: home.lat, lng: home.lng};
  return home;
 }
 function areaBox(){
  var c = home || C, dLa = PLACES_KM / 111.32, dLo = PLACES_KM / (111.32 * Math.cos(c.lat * Math.PI / 180));
  return {rectangle: {low: {latitude: c.lat - dLa, longitude: c.lng - dLo}, high: {latitude: c.lat + dLa, longitude: c.lng + dLo}}};
 }

 /* ---------- Menu a tendina sotto l'indirizzo: locale (immediato) + Google ---------- */
 var secs = {engine: [], local: [], fuzzy: [], google: []}, trustedCore = '', tokS = 0, timerS = 0, lastVal = '', tokC = 0, skipUntil = 0;
 function applyStreet(text){
  var inp = $('address'); if(!inp) return;
  var typed = splitCivic(inp.value.split(',')[0]), t = splitCivic(String(text).split(',')[0]);
  var civ = t.civ || typed.civ;
  inp.value = t.name + ' ' + (civ || '');
  var box = $('suggestAddress'); if(box) box.classList.add('hidden');
  secs = {engine: [], local: [], fuzzy: [], google: []};
  inp.focus(); try{ inp.setSelectionRange(inp.value.length, inp.value.length); }catch(e){}
  lastVal = '';
  if(civ) setTimeout(check, 60);
 }
 function applyOfficial(e){
  var inp = $('address'); if(!inp) return;
  var box = $('suggestAddress'); if(box) box.classList.add('hidden');
  secs = {engine: [], local: [], fuzzy: [], google: []};
  trustedCore = core(nz(e.official)); lastVal = '';
  if(e.civic){
   inp.value = e.official + ' ' + e.civic + ', ' + TPL_CITY;
   try{ inp.dispatchEvent(new Event('change', {bubbles: true})); }catch(x){ setTimeout(check, 60); } /* il listener 'change' avvia geocoding + distanza */
  } else {
   inp.value = e.official + ' '; inp.focus(); try{ inp.setSelectionRange(inp.value.length, inp.value.length); }catch(x){}
  }
 }
 /* usato dal vocale (bpVoiceAddr): scrive "Via X 2", ferma i suggerimenti in corso e lancia controllo + distanza + barra verde */
 window.bpGeoApplyVoice = function(official, civic){
  var inp = $('address'); if(!inp || !official) return false;
  skipUntil = 0; inp.value = official + (civic ? ' ' + civic : ' ');
  try{ inp.dispatchEvent(new Event('input', {bubbles: true})); }catch(e){} /* aggiorna anche la regola consegna (dentro/fuori paese) */
  clearTimeout(timerS); tokS++;
  var box = $('suggestAddress'); if(box) box.classList.add('hidden');
  secs = {engine: [], local: [], fuzzy: [], google: []};
  trustedCore = core(nz(official)); inp.value = official + (civic ? ' ' + civic : ' '); lastVal = inp.value;
  if(civic){ try{ inp.dispatchEvent(new Event('change', {bubbles: true})); }catch(e){ setTimeout(check, 60); } }
  else { inp.focus(); try{ inp.setSelectionRange(inp.value.length, inp.value.length); }catch(e){} }
  return true;
 };
 function paint(){
  var box = $('suggestAddress'); if(!box) return;
  if(box.classList.contains('hidden')) box.innerHTML = '';
  Array.prototype.slice.call(box.querySelectorAll('[data-bpsec]')).forEach(function(n){ n.remove(); });
  var T = {local: '🔤 Forse cercavi', fuzzy: '🔤 Forse cercavi (Google)', google: '🗺️ Google Maps'}, html = '', top = '', any = false;
  secs.engine.forEach(function(e, i){
   any = true;
   top += '<div class="auto-item" data-bpsec="engine" data-bpi="' + i + '" style="background:linear-gradient(90deg,#fff3bf,#ffe08a);border-left:5px solid #f79009;font-weight:700"><div class="auto-item-top"><span>✨ ' + esc2(e.label) + '</span><span class="auto-tag street">Usa</span></div></div>';
  });
  ['local', 'fuzzy', 'google'].forEach(function(k){
   if(!secs[k].length) return; any = true;
   html += '<div data-bpsec="' + k + '" style="padding:6px 10px;font-weight:700;font-size:12px;color:#175cd3;background:#eff8ff">' + T[k] + '</div>';
   secs[k].forEach(function(t, i){ html += '<div class="auto-item" data-bpsec="' + k + '" data-bpi="' + i + '"><div class="auto-item-top"><span>📍 ' + esc2(t) + '</span><span class="auto-tag street">Usa</span></div></div>'; });
  });
  if(!any) return;
  if(top) box.insertAdjacentHTML('afterbegin', top);
  box.insertAdjacentHTML('beforeend', html); box.classList.remove('hidden');
  Array.prototype.slice.call(box.querySelectorAll('.auto-item[data-bpsec]')).forEach(function(n){
   n.onmousedown = function(e){
    e.preventDefault(); var sec = n.getAttribute('data-bpsec'), ix = Number(n.getAttribute('data-bpi'));
    if(sec === 'engine') applyOfficial(secs.engine[ix]); else applyStreet(secs[sec][ix]);
   };
  });
 }
  function dedupe(arr, ref){ var seen = {}; ref.forEach(function(x){ seen[nz(splitCivic(x.split(',')[0]).name)] = 1; }); return arr.filter(function(x){ var k = nz(splitCivic(x.split(',')[0]).name); if(seen[k]) return false; seen[k] = 1; return true; }); }
 async function remote(v, tok){
  var sp = splitCivic(String(v).split(',')[0]), qc = core(nz(sp.name));
  if(!key() || qc.length < 3) return;
  try{
   await ensureHome(); v = canon(v); sp = splitCivic(String(v).split(',')[0]);
   var body = {input: v, languageCode: 'it', includedRegionCodes: ['it'], locationRestriction: areaBox()};
   if(!window.bpGq.take('places')) return; /* quota esaurita: restano i suggerimenti locali */
   var r = await fetch('https://places.googleapis.com/v1/places:autocomplete', {method: 'POST', headers: {'Content-Type': 'application/json', 'X-Goog-Api-Key': key()}, body: JSON.stringify(body)});
   var j = await r.json(); if(tok !== tokS) return;
   var items = (j.suggestions || []).filter(function(s){ return s.placePrediction && s.placePrediction.text && TPL_CITY_RE.test(s.placePrediction.text.text); }).map(function(s){ return short(s.placePrediction.text.text).split(',')[0]; });
   secs.google = dedupe(items, secs.local.concat(secs.engine.map(function(x){ return x.official; }))).slice(0, 5); paint();
   if(!secs.google.length && !secs.local.length && !secs.engine.length){
    var res = await geocode(sp.name); if(tok !== tokS) return;
    var routes = res.filter(function(x){ return x.street && x.route && TPL_CITY_RE.test(x.comune || ''); }).map(function(x){ return x.route; });
    secs.fuzzy = dedupe(routes, secs.local).slice(0, 4); paint();
   }
  }catch(e){ console.warn('[bp] suggerimenti', e); }
 }
 function onAddrInput(){
  var inp = $('address'); if(!inp) return; var v = inp.value; var tok = ++tokS;
  var eng = [], rest = v.indexOf(',') >= 0 ? v.slice(v.indexOf(',') + 1) : '';
  if(!rest || window.BP_LOCAL_RE.test(rest)){ /* se è indicata un'altra città, niente motore locale */
   try{ eng = resolveLodiVecchioStreets(v, 1).map(function(r){ return {official: r.officialStreet, civic: r.civic, exact: r.exact, label: r.officialStreet + (r.civic ? ' ' + r.civic : '') + ', ' + TPL_CITY}; }); }catch(e){ eng = []; }
  }
  var skip = eng.length ? nz(eng[0].official) : '';
  secs = {engine: eng, local: localMatches(v).map(function(m){ return m.n; }).filter(function(n){ return nz(n) !== skip; }), fuzzy: [], google: []}; paint();
  clearTimeout(timerS); timerS = setTimeout(function(){ remote(v, tok); }, 350);
 }
  document.addEventListener('input', function(e){ if(e.target && e.target.id === 'address') onAddrInput(); });
 document.addEventListener('focusin', function(e){ if(e.target && e.target.id === 'address') setTimeout(function(){ if($('address').value.trim()) onAddrInput(); }, 0); });

 /* ---------- Controllo indirizzo: comune + distanza (senza alert, solo pulsanti sotto la casella) ---------- */
 function status(){
  var s = $('bpGeoStatus'); if(s) return s;
  var f = $('addressField'); if(!f) return null;
  s = document.createElement('div'); s.id = 'bpGeoStatus'; s.style.cssText = 'margin-top:6px;font-size:13px;border-radius:10px;padding:7px 10px;display:none;line-height:1.5';
  f.appendChild(s); return s;
 }
 function show(s, kind, html){
  var c = {ok: ['#ecfdf3', '#067647'], warn: ['#fffaeb', '#b54708'], bad: ['#fef3f2', '#b42318'], info: ['#eff8ff', '#175cd3']}[kind];
  s.style.display = 'block'; s.style.background = c[0]; s.style.color = c[1]; s.style.border = '1px solid ' + c[1] + '55'; s.innerHTML = html;
 }
 function evaluate(c, h){
  var km = hav(h, c), warn = [], warnAr = [];
  if(!TPL_CITY_RE.test(c.comune || '')) warn.push('fuori da ' + (TPL_CITY || 'zona') + (c.comune ? ' (Comune: ' + esc2(c.comune) + ')' : ''));
  if(km > MAXKM) warn.push('a ' + km.toFixed(1).replace('.', ',') + ' km dalla pizzeria (oltre ' + MAXKM + ' km)');
  if(!TPL_CITY_RE.test(c.comune || '')) warnAr.push('خارج ' + (TPL_CITY || 'المنطقة') + (c.comune ? ' (البلدية: ' + esc2(c.comune) + ')' : ''));
  if(km > MAXKM) warnAr.push('يبعد ' + km.toFixed(1).replace('.', ',') + ' كم عن المطعم (أكثر من ' + MAXKM + ' كم)');
  return {km: km, warn: warn, warnAr: warnAr};
 }
 function render(s, c, h){
  var ev = evaluate(c, h), km = ev.km.toFixed(1).replace('.', ',');
  var extra = c.num ? '' : '<br><span style="opacity:.85">ℹ️ Aggiungi il numero civico per un controllo preciso.</span><span dir="rtl" style="display:block;text-align:right;opacity:.85">ℹ️ أضف رقم المبنى للتحقق بدقة.</span>';
  if(ev.warn.length) show(s, 'bad', '⚠️ <b>' + esc2(short(c.formatted)) + '</b><br>Attenzione: ' + ev.warn.join(' · ') + '<span dir="rtl" style="display:block;text-align:right">تنبيه: ' + ev.warnAr.join(' · ') + '</span>' + extra);
  else show(s, 'ok', '✅ <b>' + esc2(short(c.formatted)) + '</b> · ' + km + ' km dalla pizzeria (in linea d\'aria)<span dir="rtl" style="display:block;text-align:right">' + km + ' كم عن المطعم (خط مستقيم)</span>' + extra);
 }
 function wire(s, list, alts, h, inp){
  Array.prototype.slice.call(s.querySelectorAll('[data-bpgc]')).forEach(function(bn){
   bn.onclick = function(){
    var r = list[Number(bn.getAttribute('data-bpgc'))]; inp.value = short(r.formatted); lastVal = inp.value; skipUntil = Date.now() + 600;
    try{ inp.dispatchEvent(new Event('change', {bubbles: true})); }catch(e){}
    render(s, r, h);
   };
  });
  Array.prototype.slice.call(s.querySelectorAll('[data-bpgs]')).forEach(function(bn){
   bn.onclick = function(){ applyStreet(alts[Number(bn.getAttribute('data-bpgs'))].n); };
  });
 }
 function candBtns(list, h){
  return list.map(function(r, i){ var km = hav(h, r).toFixed(1).replace('.', ','); return '<div style="margin-top:5px"><button type="button" data-bpgc="' + i + '" style="text-align:right;width:100%">📍 ' + esc2(short(r.formatted)) + ' <span style="opacity:.7">· ' + km + ' km</span></button></div>'; }).join('');
 }
 function altBtns(alts){
  return alts.map(function(a, i){ return '<div style="margin-top:5px"><button type="button" data-bpgs="' + i + '" style="text-align:right;width:100%">🛣️ ' + esc2(a.n) + '</button></div>'; }).join('');
 }
 async function check(){
  var inp = $('address'); if(!inp) return; var s = status(); if(!s) return;
  var v = inp.value.trim(); lastVal = inp.value;
  var cv = canon(v); if(cv !== v && document.activeElement !== inp){ inp.value = cv; v = cv; lastVal = cv; }
  var t = $('type'); if(t && !/consegn/i.test(t.value)){ s.style.display = 'none'; return; }
  if(v.length < 4){ s.style.display = 'none'; return; }
  if(!key()){
   show(s, 'warn', bi('🗺️ Per controllare l\'indirizzo su Google Maps serve la chiave.', '🗺️ للتحقق من العنوان عبر Google Maps يلزم المفتاح.') + '<br><small style="opacity:.8">Chiedi al responsabile · اسأل المسؤول</small>');
   return;
  }
  var my = ++tokC; show(s, 'info', bi('🗺️ Controllo su Google Maps…', '🗺️ جارٍ التحقق عبر Google Maps…'));
  try{
   var res = await geocode(v), h = await ensureHome(); if(my !== tokC) return;
   var typed = core(nz(splitCivic(v.split(',')[0]).name));
   var seen = {}, list = [];
   res.filter(function(r){ return r.street; }).forEach(function(r){ var k = short(r.formatted); if(!seen[k]){ seen[k] = 1; list.push(r); } });
   var alts = localMatches(v).filter(function(m){ return !list.some(function(r){ return r.route && nz(r.route) === nz(m.n); }); }).slice(0, 3);
   if(!list.length){
    show(s, 'bad', bi('⚠️ Via non trovata con precisione su Google Maps.', '⚠️ لم يتم العثور على الشارع بدقة في Google Maps.') + (alts.length ? '<br>🔤 Forse cercavi · ربما تقصد:' + altBtns(alts) : '<br>' + bi('Controlla il nome della via.', 'راجع اسم الشارع.')));
    wire(s, list, alts, h, inp); return;
   }
   var trust = (typed === trustedCore);
   if(trust && list.length > 1) list = [list[0]];
   /* b38.6: «G. di Vittorio» (Google) = «Giuseppe di Vittorio» (dizionario): stessa via, non un errore */
   var sameSt = function(a, b){ var A = a.split(' '), B = b.split(' '); if(A.length !== B.length) return false; for(var q = 0; q < A.length; q++){ var x = A[q], y = B[q]; if(x === y) continue; if((x.length === 1 && y.charAt(0) === x) || (y.length === 1 && x.charAt(0) === y)) continue; return false; } return true; };
   var typo = !trust && list.length === 1 && list[0].route && typed !== core(nz(list[0].route)) && !sameSt(typed, core(nz(list[0].route)));
   if(list.length > 1 || typo){
    show(s, 'warn', (typo ? '🔤 <b>Forse cercavi · ربما تقصد:</b>' : '🔎 Trovati <b>' + list.length + '</b> indirizzi simili, scegli quello giusto<br><span dir="rtl" style="display:block;text-align:right">🔎 وُجد <b>' + list.length + '</b> عناوين متشابهة، اختر الصحيح:</span>') + candBtns(list, h) + (alts.length ? altBtns(alts) : ''));
    wire(s, list, alts, h, inp); return;
   }
   /* b38.6: risultato sicuro (uno solo, nel comune, stesso civico): scrive subito l'indirizzo nel formato Google, come il tocco sul suggerimento */
   try{
    var r0 = list[0], tciv = String(splitCivic(v.split(',')[0]).civ || '').toLowerCase().replace(/[^a-z0-9]/g, ''), rciv = (String(r0.formatted || '').match(/,\s*(\d+\s*[a-z]?(?:\s*\/\s*\w+)?)\s*,/i) || ['', ''])[1].toLowerCase().replace(/[^a-z0-9]/g, '');
    var autoF = true; try{ if(typeof bpTplGet === 'function') autoF = bpTplGet('ops.addressAutoFormat', true) !== false; }catch(x){}
    if(autoF && !r0.srv && r0.num && TPL_CITY_RE.test(r0.comune || '') && document.activeElement !== inp && (!tciv || tciv === rciv)){
     var nv = short(r0.formatted);
     if(nv && nv !== inp.value){ inp.value = nv; lastVal = nv; skipUntil = Date.now() + 600; try{ inp.dispatchEvent(new Event('change', {bubbles: true})); }catch(x){} }
    }
   }catch(x){}
   render(s, list[0], h);
  }catch(e){
   console.warn('[bp] geocode', e);
   var m = String(e && e.message || e);
   if(m === window.bpGq.MSG){ /* quota esaurita: solo dizionario locale delle strade */
    var lr = null; try{ lr = resolveLodiVecchioStreet(v); }catch(x){}
    show(s, lr ? 'info' : 'warn', bi('🔒 ' + esc2(m), '🔒 انتهت حصة جوجل اليوم - الوضع المحلي مفعّل') + '<br>' + (lr ? '📍 Dizionario locale · القاموس المحلي: <b>' + esc2(lr.officialStreet + (lr.civic ? ' ' + lr.civic : '')) + '</b>' + (TPL_CITY ? ', ' + esc2(TPL_CITY) : '') + (lr.exact ? ' ✅' : ' (controlla il nome · راجع الاسم)') : bi('⚠️ Via non riconosciuta nel dizionario locale.', '⚠️ الشارع غير موجود في القاموس المحلي.')));
    return;
   }
   show(s, 'warn', errBi(m));
  }
 }
 document.addEventListener('change', function(e){
  if(e.target && (e.target.id === 'address' || e.target.id === 'type') && Date.now() > skipUntil) setTimeout(check, 80);
 });
 document.addEventListener('focusout', function(e){ if(e.target && e.target.id === 'address') setTimeout(function(){ if(Date.now() > skipUntil) check(); }, 250); });
 setInterval(function(){ /* indirizzo compilato da programma (cliente salvato, vocale, ecc.) */
  var inp = $('address'); if(!inp || document.hidden || document.activeElement === inp) return;
  if(inp.value !== lastVal) check();
 }, 1500);

 /* ---------- 3) Ottimizzazione giro: andata e ritorno dal locale (strade reali, sensi unici) ---------- */
 /* D[i][j] = costo da i a j (anche asimmetrico); indice 0 = pizzeria, 1..n = consegne. Restituisce l'ordine (indici 0..n-1) del giro completo più corto. */
 function tspM(D){
  var n = D.length - 1; if(n <= 0) return []; if(n === 1) return [0];
  var best = null, bestL = Infinity, i, j;
  if(n <= 9){ /* tutte le permutazioni (con taglio dei rami peggiori) */
   var used = new Array(n + 1).fill(false), cur = [];
   (function rec(last, len){
    if(len >= bestL) return;
    if(cur.length === n){ var tot = len + D[last][0]; if(tot < bestL){ bestL = tot; best = cur.slice(); } return; }
    for(var x = 1; x <= n; x++){ if(used[x]) continue; used[x] = true; cur.push(x - 1); rec(x, len + D[last][x]); cur.pop(); used[x] = false; }
   })(0, 0);
   return best;
  }
  var rem = [], ord = [], last = 0;
  for(i = 1; i <= n; i++) rem.push(i);
  while(rem.length){ var bi = 0, bd = Infinity; rem.forEach(function(x, k){ if(D[last][x] < bd){ bd = D[last][x]; bi = k; } }); var x2 = rem.splice(bi, 1)[0]; ord.push(x2); last = x2; }
  function L(o){ var t = D[0][o[0]]; for(var q = 0; q < o.length - 1; q++) t += D[o[q]][o[q + 1]]; return t + D[o[o.length - 1]][0]; }
  var improved = true;
  while(improved){ improved = false; for(i = 0; i < n - 1; i++) for(j = i + 1; j < n; j++){ var c = ord.slice(0, i).concat(ord.slice(i, j + 1).reverse(), ord.slice(j + 1)); if(L(c) + 1e-9 < L(ord)){ ord = c; improved = true; } } }
  return ord.map(function(x){ return x - 1; });
 }
 function tsp(h, pts){
  var all = [h].concat(pts), D = all.map(function(a){ return all.map(function(b){ return hav(a, b); }); });
  return tspM(D);
 }
 window.__bpGeoTest = Object.assign(window.__bpGeoTest || {}, {hav: hav, tsp: tsp, tspM: tspM});
 async function jfetch(url, opt){
  var r;
  if(!window.bpGq.take('routes')) throw new Error(window.bpGq.MSG); /* contatore + circuit breaker */
  var t;
  try{ r = await bpFetchT(url, opt); t = r.bpText; }catch(e){ throw new Error('rete/CORS: ' + (e && e.message || e)); }
  var j = null; try{ j = JSON.parse(t); }catch(e){}
  if(!r.ok){ var m = (j && (j.error && j.error.message || (Array.isArray(j) && j[0] && j[0].error && j[0].error.message))) || t.slice(0, 200); throw new Error('HTTP ' + r.status + ': ' + m); }
  return j;
 }
 function llw(p){ return {location: {latLng: {latitude: p.lat, longitude: p.lng}}}; }
 /* A) Google computeRoutes con optimizeWaypointOrder: Google risolve il TSP sulle strade reali */
 async function routesOpt(h, pts, s){
  var j = await jfetch('https://routes.googleapis.com/directions/v2:computeRoutes', {method: 'POST',
   headers: {'Content-Type': 'application/json', 'X-Goog-Api-Key': key(), 'X-Goog-FieldMask': 'routes.optimizedIntermediateWaypointIndex,routes.distanceMeters,routes.duration,routes.legs.duration'},
   body: JSON.stringify({origin: llw(s || h), destination: llw(h), intermediates: pts.map(llw), travelMode: 'DRIVE', routingPreference: 'TRAFFIC_UNAWARE', optimizeWaypointOrder: true, languageCode: 'it', units: 'METRIC'})});
  var rt = j && j.routes && j.routes[0];
  if(!rt || !rt.optimizedIntermediateWaypointIndex) throw new Error('risposta senza ordine ottimizzato');
  var cu = 0, at = (rt.legs || []).map(function(l){ return cu += parseInt(l.duration || '0', 10) / 60; });
  return {order: rt.optimizedIntermediateWaypointIndex, km: (rt.distanceMeters || 0) / 1000, min: parseInt(rt.duration || '0', 10) / 60, at: at};
 }
 /* B) Matrice distanze/tempi reali (computeRouteMatrix) + tutte le permutazioni in locale */
 /* b38.530: لو السواق في الشارع، الحساب بيبدأ من مكانه ويخلص عند المحل: صف البداية = مكانه، وعمود الرجوع = المحل */
 function fromS(M, s){ if(!s) return M; var n = M.length - 1, Z = M.slice(0, n).map(function(r){ return r.slice(0, n); }); Z[0] = M[n].slice(0, n); Z[0][0] = 0; return Z; }
 function legsAt(D, ord){ var l = 0, c = 0; return ord.concat([-1]).map(function(x){ c += D[l][x + 1]; l = x + 1; return c / 60; }); }
 async function matrixOpt(h, pts, s){
  var wps = [h].concat(pts, s ? [s] : []).map(llw), n = wps.length;
  var j = await jfetch('https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix', {method: 'POST',
   headers: {'Content-Type': 'application/json', 'X-Goog-Api-Key': key(), 'X-Goog-FieldMask': 'originIndex,destinationIndex,duration,distanceMeters,condition'},
   body: JSON.stringify({origins: wps.map(function(w){ return {waypoint: w}; }), destinations: wps.map(function(w){ return {waypoint: w}; }), travelMode: 'DRIVE', routingPreference: 'TRAFFIC_UNAWARE'})});
  if(!Array.isArray(j)) throw new Error('matrice non valida');
  var Du = [], Di = [], a, b2;
  for(a = 0; a < n; a++){ Du.push(new Array(n).fill(1e7)); Di.push(new Array(n).fill(1e7)); Du[a][a] = 0; Di[a][a] = 0; }
  j.forEach(function(e){ if(e.originIndex == null || e.destinationIndex == null || e.originIndex === e.destinationIndex) return; if(e.condition && e.condition !== 'ROUTE_EXISTS') return; Du[e.originIndex][e.destinationIndex] = parseInt(e.duration || '0', 10); Di[e.originIndex][e.destinationIndex] = e.distanceMeters || 0; });
  Du = fromS(Du, s); Di = fromS(Di, s);
  var cost = Du.map(function(row, r){ return row.map(function(v, c){ return v + Di[r][c] * 0.001; }); }); /* tempo reale; a parità, meno metri */
  var ord = tspM(cost), tu = 0, td = 0, last = 0;
  ord.forEach(function(x){ tu += Du[last][x + 1]; td += Di[last][x + 1]; last = x + 1; }); tu += Du[last][0]; td += Di[last][0];
  return {order: ord, km: td / 1000, min: tu / 60, at: legsAt(Du, ord)};
 }
 /* C) senza Google: matrice Mapbox (token gia' in uso per la mappa) oppure OSRM; stesso calcolo in locale */
 async function freeOpt(h, pts, s){
  var co = [h].concat(pts, s ? [s] : []).map(function(p){ return p.lng.toFixed(6) + ',' + p.lat.toFixed(6); }).join(';'), t = '', U = [], err; try{ t = TemplateConfig.get('maps.mapboxToken', '') || localStorage.getItem('bp_mapbox_token') || ''; }catch(e){}
  /* b38.530: الأول بالزحمة الحقيقية (لحد 10 نقط)، وبعدها من غيرها */
  if(/^pk\./.test(t) && pts.length < 9) U.push('https://api.mapbox.com/directions-matrix/v1/mapbox/driving-traffic/' + co + '?annotations=duration,distance&access_token=' + encodeURIComponent(t));
  if(/^pk\./.test(t) && pts.length < 24) U.push('https://api.mapbox.com/directions-matrix/v1/mapbox/driving/' + co + '?annotations=duration,distance&access_token=' + encodeURIComponent(t));
  U.push('https://router.project-osrm.org/table/v1/driving/' + co + '?annotations=duration,distance');
  for(var u = 0; u < U.length; u++) try{
   var r = await bpFetchT(U[u]), j = JSON.parse(r.bpText); if(!r.ok || j.code !== 'Ok' || !j.durations || !j.distances) throw new Error(j.message || j.code || 'HTTP ' + r.status);
   var big = function(m){ return m.map(function(row){ return row.map(function(v){ return v == null ? 1e7 : v; }); }); }, Du = fromS(big(j.durations), s), Di = fromS(big(j.distances), s), ord = tspM(Du.map(function(row, a){ return row.map(function(v, b){ return v + Di[a][b] * 0.001; }); })), tu = 0, td = 0, last = 0;
   ord.concat([-1]).forEach(function(x){ tu += Du[last][x + 1]; td += Di[last][x + 1]; last = x + 1; }); if(tu >= 1e7) throw new Error('nessuna strada');
   return {order: ord, km: td / 1000, min: tu / 60, at: legsAt(Du, ord), traffic: U[u].indexOf('driving-traffic') > 0};
  }catch(e){ err = e; console.warn('[bp] matrice libera', e); }
  throw err;
 }
 function info(){
  var i = $('bpRouteInfo'); if(i) return i;
  var l = $('routeStopsList'); if(!l) return null;
  i = document.createElement('div'); i.id = 'bpRouteInfo'; i.style.cssText = 'margin:8px 0;padding:8px 10px;border-radius:10px;font-size:13px;display:none';
  l.parentNode.insertBefore(i, l); return i;
 }
 function say0(kind, html){ var i = info(); if(!i) return; var c = {ok: ['#ecfdf3', '#067647'], warn: ['#fffaeb', '#b54708'], info: ['#eff8ff', '#175cd3']}[kind]; i.style.display = 'block'; i.style.background = c[0]; i.style.color = c[1]; i.innerHTML = html; }
 var optRunning = false;
 /* b38.497: optimize([ids]) = نفس الحساب من غير ما يلمس جيرو الشاشة القديمة، وبيرجّع {ids, km, min, how, howAr, warn, missing, err} (452-bpgiro2) */
 /* b38.530: o = {mode: 'g' جوجل | 'p' البرنامج, start: {lat,lng} مكان السواق} */
 async function optimize(own, o){
  o = o || {}; var S0 = o.start || null; if(!Array.isArray(own)) own = null; var out = null, say = own ? function(k, t){ out = {ids: own, warn: k === 'warn', msg: t}; } : say0;
  if(optRunning) return;
  optRunning = true;
  try{
   var ids = own ? own.slice() : selectedRouteOrderIds.slice(), startKey = ids.slice().sort().join(',');
   var stops = ids.map(function(id){ return orders.find(function(o){ return o.id === id; }); }).filter(function(o){ return o && o.address; });
   var noAddr = ids.filter(function(id){ return !stops.some(function(o){ return o.id === id; }); });
   if(stops.length < 2){ say('warn', bi('Servono almeno 2 consegne con indirizzo per ottimizzare il giro.', 'يلزم توصيلتان على الأقل بعنوان لترتيب خط التوصيل.')); return; }
   say('info', bi('⏳ Calcolo il giro più breve sulle strade reali…', '⏳ جارٍ حساب أقصر خط توصيل على الطرق الفعلية…'));
   var h = await ensureHome(), pts = [], missing = [], ge = '';
   for(var i = 0; i < stops.length; i++){
    /* b38.457: il punto gia' salvato sull'ordine (lo stesso che vede il cliente) vince su tutto */
    var sLa = Number(stops[i].dest_lat), sLn = Number(stops[i].dest_lng), nd0 = null; try{ nd0 = bpNavDest(stops[i]); }catch(e){} if((!nd0 || !nd0.bad) && sLa && sLn){ pts.push({lat: sLa, lng: sLn, o: stops[i]}); continue; }
    var r; try{ r = await geocode(stops[i].address); }catch(eq){ ge = String(eq && eq.message || eq); console.warn('[bp] giro geocode', eq); var sd = null; try{ sd = window.bpAddrInfo && await window.bpAddrInfo(stops[i].address); }catch(x){} if(sd && sd.found) pts.push({lat: Number(sd.lat), lng: Number(sd.lng), o: stops[i]}); else missing.push(stops[i]); continue; }
    var g = r.filter(function(x){ return x.street; })[0] || r[0];
    if(g) pts.push({lat: g.lat, lng: g.lng, o: stops[i]}); else missing.push(stops[i]);
   }
   if(pts.length < 2){ say('warn', window.bpGq.blocked() ? bi('🔒 ' + window.bpGq.MSG + ': non riesco a localizzare gli indirizzi non ancora in memoria.', '🔒 انتهت حصة جوجل اليوم: لا أستطيع تحديد العناوين غير المحفوظة مسبقاً.') : bi('Non trovo la posizione di: ' + missing.map(function(o){ return '#' + o.id; }).join(', ') + (ge ? ' (' + esc2(ge) + ')' : ''), 'مش لاقي مكان: ' + missing.map(function(o){ return '#' + o.id; }).join(', ') + (ge ? ' (' + esc2(ge) + ')' : ''))); return; }
   var res, how, howAr, err1 = '', free = 0;
   try{ if(o.mode === 'p') throw new Error('noG'); if(!key()) throw new Error('nokey'); res = await routesOpt(h, pts, S0); how = '🛣️ strade reali e sensi unici (Google Routes)'; howAr = '🛣️ الطرق الفعلية والاتجاهات الواحدة (Google Routes)'; }
   catch(e1){
    err1 = String(e1 && e1.message || e1); console.warn('[bp] computeRoutes', e1);
    try{ if(o.mode === 'p') throw new Error('noG'); if(!key()) throw new Error('nokey'); res = await matrixOpt(h, pts, S0); how = '🛣️ strade reali e sensi unici (matrice Google + tutte le combinazioni)'; howAr = '🛣️ الطرق الفعلية والاتجاهات الواحدة (مصفوفة Google)'; }
    catch(e2){
     console.warn('[bp] computeRouteMatrix', e2);
     try{ res = await freeOpt(h, pts, S0); how = '🛣️ strade reali e sensi unici'; howAr = '🛣️ الطرق الفعلية والاتجاهات الواحدة'; free = 1; }catch(e3){
     var A0 = [h].concat(pts, S0 ? [S0] : []), D0 = fromS(A0.map(function(a){ return A0.map(function(b){ return hav(a, b); }); }), S0), ord = tspM(D0), tot = 0, last = S0 || h; ord.forEach(function(ix){ tot += hav(last, pts[ix]); last = pts[ix]; }); tot += hav(last, h);
     res = {order: ord, km: tot * 1.3, min: tot * 1.3 / 30 * 60}; how = '⚠️ stima in linea d\'aria (Routes API non risponde: ' + esc2(err1) + ')'; howAr = '⚠️ تقدير بخط مستقيم (Routes API لا تستجيب: ' + esc2(err1) + ')';
     if(own) res.err = err1; err1 = ''; }
    }
   }
   if(!own && selectedRouteOrderIds.slice().sort().join(',') !== startKey){ say('info', bi('Il giro è cambiato durante il calcolo: tocca di nuovo «Ottimizza».', 'الخط اتغير أثناء الحساب: دوس «ترتيب» تاني.')); return; }
   var newIds = res.order.map(function(ix){ return pts[ix].o.id; }).concat(missing.map(function(o){ return o.id; }), noAddr);
   if(own) return {ids: newIds, km: res.km, min: res.min, how: how, howAr: howAr, warn: how.indexOf('⚠️') === 0, free: free, traffic: !!res.traffic, at: res.at || null, pos: res.order.map(function(ix){ return pts[ix].o.id; }), err: err1 || res.err || '', missing: missing.map(function(o){ return o.id; }).concat(noAddr)};
   selectedRouteOrderIds = newIds;
   try{ renderOrders(); }catch(e){}
   say(how.indexOf('⚠️') === 0 ? 'warn' : 'ok', bi('⚡ Giro ottimizzato: <b>' + res.km.toFixed(1).replace('.', ',') + ' km</b> · circa <b>' + Math.round(res.min) + ' min</b> (andata e ritorno, senza soste) · ' + how, '⚡ تم ترتيب الجولة: <b>' + res.km.toFixed(1).replace('.', ',') + ' كم</b> · حوالي <b>' + Math.round(res.min) + ' دقيقة</b> (ذهاب وعودة بدون توقف) · ' + howAr)
    + (free ? '<br><small style="opacity:.75">' + bpL('Senza Google: ', 'من غير جوجل: ') + (err1 === 'nokey' ? bpL('su questo dispositivo manca la chiave', 'المفتاح مش محطوط على الجهاز ده') : esc2(err1)) + (/permission|blocked|not authorized|denied|has not been used|disabled/i.test(err1) ? bpL('. In Google Cloud abilita «Routes API» per la chiave.', '. في Google Cloud فعّل «Routes API» للمفتاح.') : '') + '</small>' : err1 ? '<br><small style="opacity:.75">' + bpL('computeRoutes non disponibile (' + esc2(err1) + '): usata la matrice.', 'computeRoutes غير متاح، تم استخدام المصفوفة.') + '</small>' : '')
    + (missing.length ? '<br>' + bpL('⚠️ Non localizzati (messi in fondo): ', '⚠️ غير محدَّدة (وُضعت في النهاية): ') + missing.map(function(o){ return '#' + o.id; }).join(', ') : '')
    + '<br><span style="opacity:.8">' + bpL('Ordinato per percorso, non per orario di consegna. Ora «Apri Giro su Google Maps» usa questo ordine.', 'الترتيب حسب المسار وليس حسب موعد التسليم. سيستخدم زر «افتح الجولة في خرائط Google» هذا الترتيب الآن.') + '</span>');
  }catch(e){ console.warn('[bp] ottimizza', e); var em = String(e && e.message || e), eb = errBi(em); say('warn', bi('⚠️ Ottimizzazione non riuscita: ' + esc2(em), '⚠️ تعذّر ترتيب خط التوصيل: ' + esc2(em)) + (eb.indexOf('Controllo non riuscito') < 0 ? '<br>' + eb : '')); }
  finally{ optRunning = false; }
  return out;
 }
 window.bpOptimizeRoute = optimize;
 /* Apri su Google Maps: giro completo con l'ordine attuale (dopo l'ottimizzazione), partenza e ritorno dal locale */
 window.openGoogleMapsMultiRoute = function(own){
  var stops = (Array.isArray(own) ? own : selectedRouteOrderIds).map(function(id){ return orders.find(function(x){ return x.id === id; }); }).filter(function(o){ return o && o.address; }).map(function(o){
   var nd = null; try{ nd = bpNavDest(o); }catch(e){} if(nd && nd.pin) return nd.q;
   var q = normAddr(canon(o.address)), c = cache[q.toLowerCase()];
   return (c && c[0] && c[0].street) ? short(c[0].formatted) : q;
  });
  if(!stops.length){ alert(bpL('Seleziona almeno un ordine con indirizzo di consegna!', 'اختر طلبًا واحدًا على الأقل بعنوان توصيل!')); return; }
  var enc = encodeURIComponent, hq = enc(HOME_Q), back = hq;
  if(stops.length > 9){
   if(!confirm(bpL('Google Maps accetta al massimo 9 tappe: apro le prime 9. Per le altre usa «Naviga» sulla scheda.', 'خرائط جوجل بتقبل 9 محطات بس: هفتح أول 9. للباقي دوس «Naviga» على كارت الزبون.'))) return;
   back = enc(stops[9]); stops = stops.slice(0, 9);
  }
  window.open('https://www.google.com/maps/dir/?api=1&origin=' + hq + '&destination=' + back + '&waypoints=' + stops.map(enc).join('%7C') + '&travelmode=driving', '_blank');
 };
 function mount(){
  var box = $('routeBuilderBox'); if(!box || $('bpOptBtn')) return;
  var open = box.querySelector('[onclick*="openGoogleMapsMultiRoute"]'); if(!open) return;
  var b = document.createElement('button'); b.type = 'button'; b.id = 'bpOptBtn'; b.className = 'blue btn-sm'; b.textContent = '⚡ Ottimizza giro · ترتيب الخط'; b.onclick = function(){ optimize(); };
  open.parentNode.insertBefore(b, open); /* il pulsante 🔑 non c'e' piu': si apre con pressione prolungata sul titolo + codice */
 }
 setInterval(mount, 1500); mount();
})();
