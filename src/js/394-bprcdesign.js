/* ===== b38.432 · «مصمّم الوصل»: محرك التصميم الشخصي (ops.receiptStyle = 'custom') =====
   نفس كتل Ibrido (ibrBuildReceipt2 / ibrBuildKitchen في 086)، وهنا بس الترتيب والشكل والخط. أي غلطة = 086 يطبع Ibrido 1.
   التصميم: TemplateConfig ops.receiptDesign = [JSON]. الخطوط الإضافية صور صغيرة سطر بسطر جوه نفس الميزانية، ولو الأوردر طويل ترجع نص الطابعة. */
(function(){
 'use strict';
 if(window.bpRcDesign) return;
 var DP = window.bpDirectPrint; if(!DP) return;
 function rep(c, n){ n = Math.max(0, n | 0); return new Array(n + 1).join(c); }
 function asg(){ return Object.assign.apply(Object, arguments); }
 function clone(o){ return JSON.parse(JSON.stringify(o)); }

 /* ---------- خطوط: كل خط ملف في fonts/ يتحمّل لما يتطلب بس، ويتحفظ على الجهاز (Cache API) ويشتغل من غير نت. تطبيق أندرويد: موجودين جواه ---------- */
 var FONTS = [{id: 'std', n: 'Stampante', g: 'std'}], FX = {std: FONTS[0]}, READY = {}, WAIT = {}, NORM = {};
 'pen:patrick-hand|Patrick Hand,caveat|Caveat,caveat-brush|Caveat Brush,kalam|Kalam,architects-daughter|Architects Daughter,shadows-into-light|Shadows Into Light,shadows-into-light-two|Shadows Two,gochi-hand|Gochi Hand,permanent-marker|Permanent Marker,indie-flower|Indie Flower,covered-by-your-grace|Covered By Your Grace,rock-salt|Rock Salt,reenie-beanie|Reenie Beanie,nothing-you-could-do|Nothing You Could Do,homemade-apple|Homemade Apple,just-another-hand|Just Another Hand,gloria-hallelujah|Gloria Hallelujah,handlee|Handlee,neucha|Neucha,nanum-pen-script|Nanum Pen,sriracha|Sriracha,mali|Mali,short-stack|Short Stack,coming-soon|Coming Soon,schoolbell|Schoolbell,walter-turncoat|Walter Turncoat,amatic-sc|Amatic SC,la-belle-aurore|La Belle Aurore,pangolin|Pangolin,gaegu|Gaegu,mansalva|Mansalva,sedgwick-ave|Sedgwick Ave,playpen-sans|Playpen Sans,grape-nuts|Grape Nuts,nanum-brush-script|Nanum Brush,zeyada|Zeyada,delius|Delius,dekko|Dekko;tit:bebas-neue|Bebas Neue,oswald|Oswald,roboto-condensed|Roboto Condensed,anton|Anton,archivo-black|Archivo Black,staatliches|Staatliches,righteous|Righteous,fjalla-one|Fjalla One,bungee|Bungee,black-ops-one|Black Ops One,alfa-slab-one|Alfa Slab One;ele:playfair-display|Playfair Display,lobster|Lobster,pacifico|Pacifico,dancing-script|Dancing Script,great-vibes|Great Vibes,satisfy|Satisfy,cinzel|Cinzel,courgette|Courgette,abril-fatface|Abril Fatface;mac:roboto-mono|Roboto Mono,courier-prime|Courier Prime,special-elite|Special Elite,inter|Inter,plex-mono|Plex Mono;ar:ar-cairo|Cairo · القاهرة,ar-aref-ruqaa|Aref Ruqaa · رقعة,ar-marhey|Marhey · مرحي,ar-lemonada|Lemonada · ليمونادة,ar-reem-kufi|Reem Kufi · كوفي,ar-amiri|Amiri · أميري'.split(';').forEach(function(l){ var i = l.indexOf(':'), g = l.slice(0, i); l.slice(i + 1).split(',').forEach(function(x){ x = x.split('|'); FONTS.push(FX[x[0]] = {id: x[0], n: x[1], g: g}); }); });
 function fam(id){ if(id === 'patrick-hand' && !READY[id] && DP.penFam()) return DP.penFam(); return READY[id] ? 'BPRc-' + id : ''; }
 function bytes(id){
  var u = 'fonts/' + id + '.woff2', net = function(c){ return fetch(u).then(function(r){ if(!r.ok) throw new Error('font ' + r.status); if(c) c.put(u, r.clone()).catch(function(){}); return r.arrayBuffer(); }); };
  if(!window.caches) return net(); return caches.open('bprcfonts-v1').then(function(c){ return c.match(u).then(function(r){ return r ? r.arrayBuffer() : net(c); }); }, function(){ return net(); });
 }
 function load(id){
  if(!FX[id] || id === 'std' || READY[id] || !window.FontFace) return Promise.resolve();
  return WAIT[id] || (WAIT[id] = bytes(id).then(function(b){ return new FontFace('BPRc-' + id, b).load(); }).then(function(f){ document.fonts.add(f); READY[id] = 1; }).catch(function(){ WAIT[id] = null; }));
 }
 /* الخطوط أحجامها الحقيقية مختلفة: نقيس الحروف ونوحّد الحجم اللي بيتشاف */
 function norm1(c, f){ if(NORM[f]) return NORM[f]; c.font = '100px ' + f; var X = c.measureText('x').actualBoundingBoxAscent || 50, H = c.measureText('H').actualBoundingBoxAscent || 70; return NORM[f] = Math.max(.7, Math.min(2.2, 62 / (X * .5 + H * .5))); }
 function need(D){ var u = {}, any = false; ['r', 'k'].forEach(function(k){ var st = (D && D[k] && D[k].st) || {}; Object.keys(st).forEach(function(q){ var e = st[q]; if(e.f && e.f !== 'std') u[e.f] = 1; if(drawn(e)) any = true; }); }); if(any) u['roboto-mono'] = 1; u[(D && D.g && D.g.ar) || 'ar-cairo'] = 1; return Object.keys(u); }
 function loadFor(D){ return Promise.all(need(D).map(load)); }
 /* محتاج رسم (صورة) ولا الطابعة تقدر عليه بخطها */
 function drawn(e){ return !!((e.f && e.f !== 'std') || e.i || e.px || e.ls || (e.sx && e.sx !== 100) || e.n > 1 || e.u > 1 || e.x > 1 || (e.w != null && e.w !== 1 && e.w !== 3)); }

 /* ---------- أجزاء الوصل ----------
    z 1..5 حجم سريع · px حجم حر · a l/c/r · f خط · w سماكة 0..4 · i ميل 0..3 · u خط تحت 0..4 · n خلفية 0 عادي 1 نيرو 2 رمادي 3 مفرّغ · x إطار 0..5
    c حروف 0 زي ما هي 1 كبيرة 2 صغيرة 3 أول حرف · ls مسافة بين الحروف -2..12 · sx عرض الحرف 60..170 · s مسافة قبل 0..5 · e مسافة بعد 0..5 · j جنب اللي بعده · t كلمة تتغيّر
    k في التعريفات اختصار: n عادي، b عريض، i نيرو، u خط تحت، x إطار */
 var KK = {n: {w: 1, n: 0, u: 0, x: 0}, b: {w: 3, n: 0, u: 0, x: 0}, i: {w: 3, n: 1, u: 0, x: 0}, u: {w: 3, n: 0, u: 1, x: 0}, x: {w: 3, n: 0, u: 0, x: 1}};
 function ex(e){ if(!e || !e.k) return e || {}; var o = asg({}, KK[e.k], e); delete o.k; return o; }
 var PARTS = {
  logo: {it: 'Logo', ar: 'اللوجو', ic: '🖼️', d: {on: 0, z: 2, a: 'c', s: 0}, only: 'zas'},
  shop: {it: 'Nome del locale', ar: 'اسم المحل', ic: '🏪', d: {z: 4, a: 'c', k: 'b', s: 0}, txt: 1},
  shopinfo: {it: 'Indirizzo e telefono locale', ar: 'عنوان وتليفون المحل', ic: '📇', d: {on: 0, z: 1, a: 'c', k: 'n', s: 0}},
  nofisc: {it: 'Documento non fiscale', ar: 'جملة «غير ضريبي»', ic: '📄', lock: 1, d: {z: 1, a: 'c', k: 'n', s: 0, t: 'DOCUMENTO NON FISCALE - uso interno'}, txt: 1},
  titolo: {it: 'Titolo comanda', ar: 'عنوان ورقة المطبخ', ic: '👨‍🍳', d: {z: 3, a: 'c', k: 'i', s: 1, t: 'COMANDA CUCINA'}, txt: 1},
  prio: {it: 'Priorità cliente', ar: 'أولوية / انتباه', ic: '⭐', lock: 1, d: {z: 3, a: 'c', k: 'i', s: 1}},
  online: {it: 'Ordine online', ar: 'أوردر أونلاين', ic: '🌐', lock: 1, d: {z: 3, a: 'c', k: 'b', s: 0, t: '>>> ONLINE <<<'}, txt: 1},
  tipo: {it: 'Tipo: consegna / asporto', ar: 'النوع: توصيل / استلام', ic: '🛵', d: {z: 3, a: 'c', k: 'i', s: 1}},
  ora: {it: 'Orario', ar: 'الميعاد', ic: '⏰', d: {z: 5, a: 'c', k: 'b', s: 1, t: 'ORE'}, txt: 1},
  numero: {it: "Numero d'ordine", ar: 'رقم الأوردر', ic: '#️⃣', d: {z: 4, a: 'l', k: 'b', s: 1}},
  data: {it: 'Data e ora registrazione', ar: 'تاريخ التسجيل', ic: '📅', d: {on: 0, z: 1, a: 'c', k: 'n', s: 0, t: 'Registrato'}, txt: 1},
  copia: {it: 'Avviso COPIA', ar: 'علامة «نسخة»', ic: '📑', lock: 1, d: {z: 3, a: 'c', k: 'b', s: 0, t: '*** COPIA ***'}, txt: 1},
  promo: {it: 'Promozioni', ar: 'العروض', ic: '🎁', d: {z: 2, a: 'c', k: 'b', s: 0}},
  allergia: {it: 'Allergie', ar: 'الحساسية', ic: '⚠️', lock: 1, min: 3, max: 5, d: {z: 3, a: 'c', k: 'b', s: 1}},
  note: {it: "Note dell'ordine", ar: 'ملاحظات الأوردر', ic: '📝', lock: 1, min: 2, d: {z: 3, a: 'l', k: 'x', s: 1, t: 'NOTE'}, txt: 1},
  prima: {it: 'Prima del forno', ar: 'قبل الفرن', ic: '🔥', d: {z: 4, a: 'l', k: 'i', s: 2, t: 'PRIMA FORNO'}, txt: 1, max: 4},
  prodotti: {it: 'Prodotti', ar: 'الأصناف', ic: '🍕', lock: 1, group: 1, d: {s: 0}},
  dopo: {it: 'Dopo il forno', ar: 'بعد الفرن', ic: '🌿', d: {z: 4, a: 'l', k: 'i', s: 2, t: 'DOPO FORNO'}, txt: 1, max: 4},
  cliente: {it: 'Titolo «Cliente»', ar: 'عنوان «الزبون»', ic: '👤', d: {z: 3, a: 'l', k: 'i', s: 2, t: 'CLIENTE'}, txt: 1, max: 4},
  nome: {it: 'Nome cliente', ar: 'اسم الزبون', ic: '🙂', d: {z: 4, a: 'l', k: 'b', s: 0}},
  indirizzo: {it: 'Indirizzo', ar: 'العنوان', ic: '📍', d: {z: 3, a: 'l', k: 'b', s: 0}},
  telefono: {it: 'Telefono', ar: 'التليفون', ic: '📞', d: {z: 3, a: 'l', k: 'b', s: 0, t: 'Tel.'}, txt: 1},
  borsa: {it: 'Controllo borsa', ar: 'مراجعة الشنطة', ic: '🛍️', d: {z: 4, a: 'l', k: 'i', s: 1, t: 'CONTROLLO BORSA'}, txt: 1, min: 2, max: 4},
  supplementi: {it: 'Consegna, extra, sconti', ar: 'التوصيل والخصومات', ic: '➕', d: {z: 2, a: 'l', k: 'b', s: 0}},
  pagamento: {it: 'Pagamento e resto', ar: 'الدفع والباقي', ic: '💶', d: {z: 3, a: 'c', k: 'b', s: 1}},
  pezzi: {it: 'Totale pezzi', ar: 'عدد القطع', ic: '🔢', d: {on: 0, z: 2, a: 'l', k: 'b', s: 0, t: 'Totale articoli'}, txt: 1},
  totale: {it: 'Totale', ar: 'الإجمالي', ic: '💰', d: {z: 4, a: 'l', k: 'i', s: 1, t: 'TOTALE'}, txt: 1},
  qr: {it: 'QR mappa', ar: 'QR الخريطة', ic: '🔳', d: {z: 3, a: 'c', k: 'n', s: 1, t: 'Naviga:'}, txt: 1, only: 'zsta'},
  testa: {it: 'Testata: tipo, numero e orario', ar: 'الراس: النوع والرقم والميعاد', ic: '🎫', d: {on: 0, z: 4, a: 'l', k: 'b', s: 0, t: 'ORE'}, txt: 1},
  forno: {it: 'Esce dal forno', ar: 'يطلع من الفرن', ic: '🔥', d: {on: 0, z: 3, a: 'l', k: 'x', s: 1, t: 'ESCE DAL FORNO'}, txt: 1},
  conta: {it: 'Conteggio finale', ar: 'العدد في الآخر', ic: '🧾', d: {on: 0, z: 1, a: 'c', k: 'n', s: 1, t: 'TOT.'}, txt: 1},
  rider: {it: 'Testata RIDER', ar: 'راس ورقة السواق', ic: '🛵', d: {on: 0, z: 4, a: 'l', k: 'i', s: 0, t: 'RIDER'}, txt: 1},
  cassa: {it: 'Riquadro pagamento', ar: 'مربع الدفع', ic: '💵', d: {on: 0, z: 3, a: 'l', k: 'x', s: 2, t: 'PAGAMENTO'}, txt: 1},
  footer: {it: 'Saluto finale', ar: 'الشكر في الآخر', ic: '🙏', d: {z: 1, a: 'c', k: 'n', s: 1}, txt: 1},
  /* جوه الأصناف */
  sezione: {sub: 1, it: 'Titolo categoria (PIZZE…)', ar: 'عنوان القسم (PIZZE…)', ic: '🏷️', d: {z: 4, a: 'l', k: 'i', s: 2}, max: 4},
  formato: {sub: 1, it: 'Formato MAXI / BABY', ar: 'الحجم MAXI / BABY', ic: '📏', lock: 1, d: {z: 5, a: 'c', k: 'i', s: 1}},
  nomeP: {sub: 1, it: 'Nome del prodotto', ar: 'اسم الصنف', ic: '🍕', lock: 1, min: 2, max: 4, d: {z: 4, a: 'l', k: 'b', s: 1}, noBox: 1, noAl: 1},
  qta: {sub: 1, it: 'Quantità', ar: 'الكمية', ic: '✖️', lock: 1, d: {k: 'i'}, only: 'k'},
  gusti: {sub: 1, it: 'Gusti (1/2, 1/3…)', ar: 'نص ونص / تلات', ic: '➗', lock: 1, min: 2, max: 4, d: {z: 4, a: 'l', k: 'b', s: 0}, noAl: 1},
  ingr: {sub: 1, it: 'Ingredienti della ricetta', ar: 'مكوّنات الصنف', ic: '🍅', d: {on: 0, z: 1, a: 'l', k: 'n', s: 0}, noAl: 1},
  senza: {sub: 1, it: 'SENZA', ar: 'من غير (SENZA)', ic: '🚫', lock: 1, min: 2, max: 4, d: {z: 3, a: 'l', k: 'i', s: 1, t: 'SENZA'}, txt: 1, noAl: 1},
  extra: {sub: 1, it: 'EXTRA', ar: 'إضافات (EXTRA)', ic: '➕', lock: 1, min: 2, max: 4, d: {z: 3, a: 'l', k: 'b', s: 1, t: ''}, txt: 1, noAl: 1},
  nota: {sub: 1, it: 'Note del prodotto', ar: 'ملاحظة الصنف', ic: '❗', lock: 1, min: 2, max: 4, d: {z: 3, a: 'l', k: 'u', s: 1}, noAl: 1},
  prezzo: {sub: 1, it: 'Prezzo', ar: 'السعر', ic: '💶', d: {}, only: ''},
  unit: {sub: 1, it: 'Prezzo unitario (2 x 6,00)', ar: 'سعر الواحدة', ic: '🧮', d: {z: 1, a: 'l', k: 'n', s: 0}, noAl: 1},
  fornoI: {sub: 1, it: 'Ingredienti forno', ar: 'مكوّنات الفرن', ic: '🧀', lock: 1, min: 2, max: 4, d: {z: 4, a: 'l', k: 'b', s: 0}, noAl: 1},
  riga: {sub: 1, it: 'Riga tra i prodotti', ar: 'خط بين الأصناف', ic: '➖', d: {t: '.', s: 0}, only: 'ls'}
 };
 var ORD = {
  r: ['prio', 'testa', 'forno', 'logo', 'shop', 'shopinfo', 'nofisc', 'online', 'tipo', 'ora', 'numero', 'data', 'copia', 'allergia', 'note', 'prima', 'prodotti', 'dopo', 'cliente', 'nome', 'indirizzo', 'telefono', 'cassa', 'x0', 'borsa', 'supplementi', 'pezzi', 'pagamento', 'totale', 'conta', 'qr', 'footer'],
  k: ['prio', 'testa', 'forno', 'titolo', 'online', 'tipo', 'ora', 'numero', 'nome', 'promo', 'allergia', 'note', 'prima', 'prodotti', 'dopo', 'pezzi', 'conta']
 };
 ORD.r.splice(ORD.r.indexOf('cliente'), 0, 'rider');
 var SUBS = {r: ['sezione', 'formato', 'qta', 'nomeP', 'prezzo', 'unit', 'gusti', 'ingr', 'senza', 'extra', 'nota', 'fornoI', 'riga'], k: ['sezione', 'formato', 'qta', 'nomeP', 'gusti', 'ingr', 'senza', 'extra', 'nota', 'fornoI', 'riga']};
 var KD = {nome: {on: 0, z: 3, a: 'c'}, pezzi: {on: 1, a: 'r', t: 'TOT'}};
 var XD = {text: {on: 1, z: 2, a: 'c', k: 'n', s: 0}, line: {on: 1, s: 0}, space: {on: 1, z: 2, s: 0}, qr: {on: 1, z: 3, a: 'c', s: 1}, cut: {on: 1}};
 function base(name){ return {v: 1, n: name || '', g: {d: 1}, r: {o: ORD.r.slice(), st: {}, x: {x0: {ty: 'line', t: '-'}}}, k: {o: ORD.k.slice(), st: {}, x: {}}}; }
 /* تنظيف: ترتيب كامل من غير تكرار، والأجزاء الجديدة تدخل في مكانها الأصلي، والمقفول يفضل ظاهر */
 function norm(D){
  var B = base(D && D.n); if(!D || typeof D !== 'object') return B;
  B.g.d = [0, 1, 2].indexOf(D.g && D.g.d) >= 0 ? D.g.d : 1; if(D.g && FX[D.g.ar] && FX[D.g.ar].g === 'ar') B.g.ar = D.g.ar; ['bd', 's2'].forEach(function(q){ if(D.g && D.g[q]) B.g[q] = 1; }); if(D.g && D.g.fm != null){ var fm0 = Math.round(Number(D.g.fm)); if(fm0 >= 0 && fm0 <= 60) B.g.fm = fm0; }
  ['r', 'k'].forEach(function(k){
   var s = D[k]; if(!s || typeof s !== 'object') return;
   var x = {}; Object.keys(s.x || {}).slice(0, 24).forEach(function(i){ var e = s.x[i]; if(/^x\d{1,3}$/.test(i) && e && XD[e.ty]) x[i] = {ty: e.ty, t: String(e.t == null ? '' : e.t).slice(0, 300), l: String(e.l || '').slice(0, 60)}; });
   var o = [], seen = {}; (Array.isArray(s.o) ? s.o : []).forEach(function(i){ if(!seen[i] && (ORD[k].indexOf(i) >= 0 && i !== 'x0' || x[i])){ seen[i] = 1; o.push(i); } });
   ORD[k].forEach(function(i, p){ if(i === 'x0' || seen[i]) return; var at = -1, q; for(q = p - 1; q >= 0 && at < 0; q--) at = o.indexOf(ORD[k][q]); o.splice(at + 1, 0, i); });
   var st = {}; Object.keys(s.st || {}).forEach(function(i){
    var e = s.st[i], P = PARTS[i] || (x[i] && {}), c = {}; if(!P || !e) return;
    if(e.on != null && !P.lock) c.on = e.on ? 1 : 0;
    if(e.z != null){ var z = Math.round(Number(e.z)); if(z >= 1 && z <= 5) c.z = Math.max(P.min || 1, Math.min(P.max || 5, z)); }
    e = ex(e); if(/^[lcr]$/.test(e.a)) c.a = e.a; if(FX[e.f] && !P.noFont) c.f = e.f;
    [['w', 0, 4], ['i', 0, 3], ['u', 0, 4], ['n', 0, 3], ['x', 0, 5], ['c', 0, 3], ['ls', -2, 12], ['sx', 60, 170], ['s', 0, 5], ['e', 0, 5], ['j', 0, 1], ['q', 0, 2]].forEach(function(r){ if(e[r[0]] == null || P.noFont && 'iuxn'.indexOf(r[0]) >= 0) return; var v = Math.round(Number(e[r[0]])); if(v >= r[1] && v <= r[2]) c[r[0]] = v; });
    if(e.px && !P.noFont){ var px = Math.round(Number(e.px)); if(px >= 14 && px <= 130) c.px = Math.max([0, 0, 22, 28, 40][P.min || 1] || 0, px); }
    if(e.t != null) c.t = String(e.t).slice(0, 200);
    if(Object.keys(c).length) st[i] = c;
   });
   B[k] = {o: o, st: st, x: x};
  });
  return B;
 }
 function defOf(kind, key, D){ var X = D && D[kind].x[key]; if(X) return asg({f: 'std'}, ex(asg({k: 'n'}, XD[X.ty]))); var P = PARTS[key]; return asg({on: 1, f: 'std', a: 'l'}, ex(asg({k: 'b'}, P ? P.d : {}, kind === 'k' ? KD[key] : null))); }
 function sty(D, kind, key){ return asg(defOf(kind, key, D), D[kind].st[key]); }

 /* ---------- قراءة وحفظ ---------- */
 var TC = window.TemplateConfig, cRaw = null, cVal = null;
 function saved(){
  var a = null; try{ a = TC.get('ops.receiptDesign', []); }catch(e){} var raw = Array.isArray(a) && a[0] || '';
  if(raw !== cRaw){ cRaw = raw; cVal = null; if(raw) try{ cVal = norm(JSON.parse(raw)); loadFor(cVal); }catch(e){ cVal = null; } }
  return cVal;
 }
 /* stile «OMAR»: un modello pronto a parte, non tocca il disegno personale salvato */
 function omarOn(){ try{ return window.TemplateConfig.get('ops.receiptStyle', '') === 'omar'; }catch(e){ return false; } }
 var draftOn = null; /* أثناء المعاينة بس */

 /* ---------- الرسم ---------- */
 function q(s){ return String(s == null ? '' : s).replace(/[`~]/g, "'"); }
 /* b38.459: parti interne: cornice, fondo e posizione esistono solo disegnati; idem il sottolineato sul nero */
 var SUBK = {nomeP: 1, gusti: 1, senza: 1, extra: 1, nota: 1, ingr: 1, fornoI: 1, unit: 1, borsa: 1};
 function need1(st){ return drawn(st) || (st.n === 1 && st.u > 0) || !!(SUBK[st._k] && (st.x || (st.a && st.a !== 'l') || (st._k === 'nomeP' && st.n))); }
 var AR = /[\u0600-\u06FF]/, PX = [0, 22, 28, 38, 50, 76];
 var LV = [[], ['nomeP', 'ingr', 'gusti', 'fornoI', 'borsa', 'unit', 'supplementi', 'pagamento', 'pezzi', 'conta'], ['cassa', 'nome', 'indirizzo', 'telefono', 'footer', 'nofisc', 'shopinfo', 'data', 'numero'], ['sezione', 'prima', 'dopo', 'cliente', 'totale', 'formato', 'forno'], ['titolo', 'tipo', 'ora', 'testa', 'rider'], ['shop', 'extra', 'promo', 'online', 'copia', 'prio'], ['note']];
 function dropped(k, l){ for(var i = 1; i <= l && i < LV.length; i++) if(LV[i].indexOf(k) >= 0) return true; return l > 4 && /^x\d/.test(k || ''); }
 var JOIN = ['shopinfo', 'cliente', 'pagamento', 'totale', 'pezzi', 'supplementi', 'conta', 'shop', 'nofisc', 'online', 'tipo', 'ora', 'numero', 'data', 'copia', 'promo', 'nome', 'telefono', 'titolo', 'indirizzo'];
 function draw(d, B, D, kind, x){
  var cols = d.cols, dots = Math.min(Number(DP.cfg.dots) || 576, d.cols * (d.cols === 42 ? 13 : 12)), dens = D.g.d, curLs = -1, ST = {}, free = x.cap > 20000;
  d.bpLvl = x.lvl || 0; var M = d.bpMarks = [], S = function(k){ return ST[k] || (ST[k] = asg(sty(D, kind, k), {_k: k})); };
  function mark(k){ var l = M[M.length - 1]; if(!l || l.k !== k) M.push({k: k, at: d.buf.length}); }
  function ls(n){ if(n !== curLs){ d.raw([0x1B, 0x33, n]); curLs = n; } }
  function lh(h){ ls(h >= 3 ? [74, 76, 86][dens] : (h === 2 ? [49, 52, 62][dens] : [27, 32, 42][dens])); }
  function gap(n){ n = Math.round(n * [.4, 1, 1.7][dens]); if(n > 0) d.gap(n); }
  var GP = [0, 7, 18, 34, 60, 100];
  function sp(st){ gap(GP[st.s || 0]); } function ep(st){ if(st.e) gap(GP[st.e]); }
  function rv(on){ d.raw([0x1D, 0x42, on ? 1 : 0]); }
  function sz(st, z){ z = z || st.z; var o = asg({}, [null, {f: 'B'}, {}, {h: 2}, {w: 2, h: 2}, {w: 3, h: 3}][z]); if(st.w == null || st.w >= 2 || (st.w === 0 && st.f === 'permanent-marker')) o.b = 1; return o; }
  function wOf(o){ return Math.max(6, Math.floor((o.f === 'B' ? Math.floor(cols * 4 / 3) : cols) / (o.w || 1))); }
  function rule(ch){ lh(1); d.st({}); d.put(rep(d.c(String(ch || '-').slice(0, 1)) || '-', cols)); }
  function cs(st, s){ s = String(s == null ? '' : s); return st.c === 1 ? s.toUpperCase() : (st.c === 2 ? s.toLowerCase() : (st.c === 3 ? s.toLowerCase().replace(/(^|[\s('\-])([a-zà-ÿ])/g, function(m, a, b){ return a + b.toUpperCase(); }) : s)); }
  /* نص الطابعة: s يسار/وسط، r على اليمين */
  function text(st, s, r, z){
   z = z || st.z; var lead = (String(s || '').match(/^ */) || [''])[0]; s = d.c(s); r = r ? d.c(r) : ''; if(!s && !r) return;
   var o = sz(st, z); while(r && z > 2 && s.length + r.length + 3 > wOf(o)){ z = z > 3 ? 3 : 2; o = sz(st, z); }
   var w = wOf(o); lh(o.h || 1);
   if(st.x){ rule('='); lh(o.h || 1); }
   if(st.n === 1){
    if(r) d.bar(s, r, asg(o, {pad: 1}));
    else if(st.a === 'c') d.bar(s, '', asg(o, {c: 1}));
    else DP.wrapText(s, w - 2, w - 2, 0).forEach(function(t){ d.bar(st.a === 'r' ? '' : t, st.a === 'r' ? t : '', asg({}, o, {pad: 1})); });
   } else { if(st.u) o.u = 1; if(r) d.lr(s, r, o, 2); else d.p(lead + s, asg(o, {a: st.a}), lead.length); }
   if(st.x) rule('=');
  }
  /* مربع مرسوم بكل التحكمات. يرجّع canvas أو null */
  function cell(st, s, r, o, maxW){
   var ar = AR.test(s + (r || '')), id = ar ? (D.g.ar || 'ar-cairo') : (st.f === 'std' ? 'roboto-mono' : st.f), f = fam(id); if(!f){ load(id); if(!ar) return null; f = 'Tahoma,sans-serif'; }
   var cv = document.createElement('canvas'), c = cv.getContext('2d'), z = o.z || st.z || 2, small = dots < 400 ? .86 : 1, base = (o.z || !st.px) ? PX[z] : st.px, px = Math.max(12, Math.round(base * small * norm1(c, f) * .92)), sx = (st.sx || 100) / 100, font;
   s = q(s).replace(/\s+/g, ' ').trim(); r = r ? q(r).trim() : '';
   var set = function(){ font = px + 'px ' + f; c.font = font; try{ c.letterSpacing = ar ? '0px' : (st.ls || 0) + 'px'; }catch(e){} }, MW = function(t){ return c.measureText(t).width * sx; }; set();
   var inv = st.n === 1, bx = st.x || 0, w = st.w == null ? 1 : st.w, pad = inv || st.n === 2 || bx ? Math.max(8, Math.round(base * .22)) : 3, L, mw, ind, rw, em = Math.round(base * (o.ic === 'box' && D.g.s2 ? 1.02 : .74)), tries = 0, one = 0;
   for(;;){
    ind = pad + (o.ic ? em + 9 : 0) + (o.qty ? MW(o.qty) + 26 : 0) + (o.ind || 0); rw = r ? MW(r) + 16 : 0; L = []; var cur = '', lim = maxW - ind - pad - 4;
    s.split(' ').forEach(function(t1){ var t = cur ? cur + ' ' + t1 : t1; if(!cur || MW(t) <= lim - (L.length ? 0 : rw)) cur = t; else { L.push(cur); cur = t1; } }); if(cur || !L.length) L.push(cur);
    if(L.length === 2 && !one){ one = 1; var tot = MW(s) + rw; if(tot > lim && tot * .84 <= lim){ px = Math.max(11, Math.floor(px * lim / tot * .99)); set(); continue; } } /* b38.448: per una parola in piu' si stringe un po' invece di andare a capo (es. RESTO € 7,00) */
    mw = 0; L.forEach(function(t, i){ mw = Math.max(mw, MW(t) + (i ? 0 : rw)); }); if(mw <= lim + 2 || tries++ > 6) break; px = Math.max(11, Math.floor(px * Math.max(.6, lim / mw))); set();
   }
   var sk = [0, .12, .22, .36][st.i || 0], asc = 0, dsc = 0; L.concat(r ? [r] : [], o.qty ? [o.qty] : []).forEach(function(t){ var m = c.measureText(t); asc = Math.max(asc, m.actualBoundingBoxAscent || px); dsc = Math.max(dsc, m.actualBoundingBoxDescent || 0); });
   var lw = [0, .4, 1, 1.9, 3.4][w] * px / 42; asc = Math.ceil(asc + lw); dsc = Math.ceil(Math.max(dsc, st.u ? px * .2 : 0) + lw); if(o.ic) asc = Math.max(asc, em);
   var LH = asc + dsc + Math.round([1, 3, 7][dens] + px * .05), vp = inv || st.n === 2 ? Math.round(base * .12) + 3 : (bx ? 9 : 1), full = !!r || ((inv || st.n === 2 || bx) && !o.hug), W = full ? maxW : Math.min(maxW, Math.ceil(ind + mw + pad + 4 + (sk ? asc * sk : 0))), HH = Math.ceil(L.length * LH + vp * 2);
   cv.width = W; cv.height = HH; c = cv.getContext('2d', {willReadFrequently: true}); set(); c.fillStyle = inv ? '#000' : '#fff'; c.fillRect(0, 0, W, HH);
   if(st.n === 2){ c.fillStyle = '#000'; for(var gy = 0; gy < HH; gy += 2) for(var gx = (gy / 2 % 2) * 2; gx < W; gx += 4) c.fillRect(gx, gy, 1, 1); }
   if(bx){ c.strokeStyle = inv ? '#fff' : '#000'; var B1 = function(k, t){ c.lineWidth = t; c.beginPath(); if(bx === 3 && c.roundRect) c.roundRect(k, k, W - 2 * k, HH - 2 * k, 14); else c.rect(k, k, W - 2 * k, HH - 2 * k); c.stroke(); };
    if(bx === 1 || bx === 3) B1(2, 3); else if(bx === 2){ B1(1.5, 2); B1(6, 1.6); } else if(bx === 4){ c.setLineDash([10, 7]); B1(2, 3); c.setLineDash([]); } else { c.fillStyle = c.strokeStyle; c.fillRect(0, 0, W, 3); c.fillRect(0, HH - 3, W, 3); } }
   var ink = inv ? '#fff' : '#000'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
   var wr = function(t, X, Y, col){ c.save(); c.setTransform(sx, 0, -sk, 1, X, Y); if(ar) c.direction = 'rtl'; c.textAlign = ar ? 'right' : 'left'; var X0 = ar ? c.measureText(t).width : 0;
    if(st.n === 2){ c.strokeStyle = '#fff'; c.lineWidth = 7; c.strokeText(t, X0, 0); }
    if(st.n === 3){ c.strokeStyle = '#000'; c.lineWidth = Math.max(2.4, lw + 2); c.strokeText(t, X0, 0); c.fillStyle = '#fff'; c.fillText(t, X0, 0); }
    else { c.fillStyle = c.strokeStyle = col || ink; c.fillText(t, X0, 0); if(lw){ c.lineWidth = lw; c.strokeText(t, X0, 0); } } c.restore(); };
   c.fillStyle = c.strokeStyle = ink; var y0 = vp + asc;
   if(o.ic){ var cx = pad + em / 2, cy = vp + asc / 2 + 1, R = em / 2 - 2; c.lineWidth = Math.max(3.5, em / 7.5);
    if(o.ic === 'no'){ c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke(); c.beginPath(); c.moveTo(cx - R * .68, cy - R * .68); c.lineTo(cx + R * .68, cy + R * .68); c.stroke(); }
    else if(o.ic === 'plus'){ var th = em / 3.4; c.fillRect(cx - R, cy - th / 2, R * 2, th); c.fillRect(cx - th / 2, cy - R, th, R * 2); }
    else if(o.ic === 'box'){ if(D.g.s2) cy += 3; c.lineWidth = D.g.s2 ? 4 : 3; c.strokeRect(cx - R * .86, cy - R * .86, R * 1.72, R * 1.72); }
    else if(o.ic === 'solo'){ c.fillRect(cx - R, cy - R * .55, R * 2, R * .4); c.fillRect(cx - R, cy + R * .2, R * 2, R * .4); }
    else { c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke(); c.fillRect(cx - 2.5, cy - R * .6, 5, R * .75); c.fillRect(cx - 2.5, cy + R * .35, 5, 5); } }
   if(o.qty){ var qw = MW(o.qty) + 16, X2 = pad + (o.ic ? em + 9 : 0); if(o.qInv){ c.fillStyle = inv ? '#fff' : '#000'; c.fillRect(X2 - 3, vp, qw, asc + dsc); } wr(o.qty, X2 + 5, y0, o.qInv ? (inv ? '#000' : '#fff') : ink); }
   L.forEach(function(t, i){
    var tw = MW(t), X = ind, Y = y0 + LH * i, av = full ? W : W - (sk ? asc * sk : 0); if(!r && !o.ic && !o.qty){ if(st.a === 'c') X = (av - tw) / 2; else if(st.a === 'r' || ar && st.a !== 'l') X = av - pad - tw; }
    wr(t, X, Y);
    if(st.u && st.n !== 2){ c.fillStyle = c.strokeStyle = ink; var uy = Y + Math.max(4, px * .1), tk = Math.max(2, px / 18); if(st.u === 1) c.fillRect(X, uy, tw, tk); else if(st.u === 2){ c.fillRect(X, uy, tw, 2); c.fillRect(X, uy + 4, tw, 2); } else if(st.u === 3){ for(var ux = X; ux < X + tw; ux += 8) c.fillRect(ux, uy, 4, tk + 1); } else { c.lineWidth = 2; c.beginPath(); for(ux = 0; ux <= tw; ux += 2) c[ux ? 'lineTo' : 'moveTo'](X + ux, uy + 2 + Math.sin(ux / 4) * 2.4); c.stroke(); } }
   });
   if(r) wr(r, W - pad - MW(r) - 2, y0);
   cv.L = L; cv.ar = ar; return cv;
  }
  /* canvas → GS v 0. من غير حد (التطبيق/USB) = دقة كاملة؛ RawBT = نص الارتفاع والطابعة تضاعفه */
  function emit(cv, a, over){
   var W0 = cv.width, W = Math.ceil(W0 / 8) * 8, HH = cv.hh || cv.height, p = new Uint32Array(cv.getContext('2d', {willReadFrequently: true}).getImageData(0, 0, W0, HH).data.buffer), th = cv.thin ? 90 : 140, bpr = W >> 3, half = !free && HH >= 26 && !cv.fine, n = half ? Math.ceil(HH / 2) : HH, out = [], top = -1, bot = 0, y, b, k, v;
   var row = function(yy, bb){ v = 0; if(yy < HH){ var X = bb * 8, e = Math.min(8, W0 - X), i0 = yy * W0 + X; for(k = 0; k < e; k++) if((p[i0 + k] & 255) < th) v |= 128 >> k; } return v; };
   for(y = 0; y < n; y++){ var any = 0; for(b = 0; b < bpr; b++){ var q1 = half ? (cv.inv ? row(y * 2, b) & row(Math.min(HH - 1, y * 2 + 1), b) : row(y * 2, b) | row(y * 2 + 1, b)) : row(y, b); out.push(q1); any |= q1; } if(any){ if(top < 0) top = y; bot = y; } }
   if(top < 0) return true; out = out.slice(top * bpr, (bot + 1) * bpr); n = bot - top + 1;
   if(!over && (d._penB || 0) + out.length > x.cap + 1200){ d._penFail = true; return false; }
   d._penB = (d._penB || 0) + out.length; ls([4, 7, 12][dens]); d.st({a: a});
   for(y = 0; y < n; y += 240){ var hh = Math.min(240, n - y); d.raw([0x1D, 0x76, 0x30, half ? 2 : 0, bpr & 255, bpr >> 8, hh & 255, hh >> 8].concat(out.slice(y * bpr, (y + hh) * bpr))); }
   d.raw([0x0A]); return true;
  }
  /* false = ارجع لنص الطابعة */
  function img(st, s, r, o){
   o = o || {}; var ar = AR.test(s + (r || '')); if(!ar && !need1(st)) return false; if(st.a !== 'l' && (o.ic || o.qty)) o = asg({}, o, {hug: 1});
   if(!ar && x.lvl && dropped(st._k, x.lvl)) return false; if(!ar && (x.cap <= 0 || (d._penB || 0) > x.cap)){ d._penFail = true; return false; }
   var cv = cell(st, s, r, o, dots); if(!cv) return false; /* الخط لسه بيتحمّل: نص الطابعة المرة دي */
   cv.inv = st.n === 1; cv.fine = st.n === 2; cv.thin = st.w === 0;
   if(!emit(cv, cv.width >= dots - 8 ? 'l' : st.a, ar)) return false;
   cv.L.forEach(function(t, i){ d.pv.push((o.qty && !i ? o.qty + ' ' : '') + t + (r && !i ? '  ' + r : '')); }); return true;
  }
  function line(st, s, r, o){ if(r && st.a && st.a !== 'l'){ s = String(s) + '  ' + r; r = ''; } s = q(cs(st, s)); if(!s && !r) return; if(!img(st, s, r, o)) text(st, s, r, o && o.z); }

  var o1 = x.o || {}, vars = {};
  try{ vars = {nome: o1.customer_name || '', totale: Number(o1.total || 0).toFixed(2).replace('.', ','), numero: ''}; }catch(e){}
  function fill(t){ return String(t || '').replace(/\{(nome|numero|totale|ora|data)\}/g, function(_, k){ return vars[k] || ''; }).replace(/\s+([!.,])/g, '$1'); }
  var Z = {}; B.forEach(function(b){ (Z[b.z] = Z[b.z] || []).push(b); });
  if(Z.numero) vars.numero = Z.numero[0].id; if(Z.ora) vars.ora = String(Z.ora[0].s).replace(/^ORE\s+/, ''); if(Z.data) vars.data = String(Z.data[0].s).replace(/^\S+\s/, '').slice(0, 10);

  function forno(b, key){
   var st = S(key), fi = S('fornoI'); mark(key); sp(st); line(st, st.t || b.head, String(b.n)); gap(3);
   b.G.forEach(function(g){
    mark('fornoI'); sp(fi); var bg = d.c(q(g.big)), sm = d.c(q(g.small)), o = sz(fi), w = o.w || 1;
    if(!need1(fi) && bg.length * w + 1 + sm.length <= cols){ lh(o.h || 1); d.st(o); d.put(bg, true); d.st({f: 'B'}); d.put(' ' + sm); }
    else { line(fi, g.big); lh(1); d.p('  ' + sm, {f: 'B'}); }
   });
   ep(fi); mark(key); if(!D.g.s2) rule('-'); ep(st);
  }
  function item(b){
   if(BD) return card(b);
   var st = S('nomeP'), Q = S('qta'), pr = S('prezzo').on ? String(b.price || '').trim() : '', nm = q(b.name).toUpperCase(), desc = q(b.desc || ''), menu = /^MENU\b/.test(desc); if(menu) desc = desc.replace(/^MENU\s*/, '');
   mark('nomeP'); sp(st);
   var qi = Q.n === 1, qs = b.qty + (qi ? '' : 'x'); nm = st.c ? cs(st, b.name) : nm;
   if(st.a !== 'l' && pr){ desc += (desc ? '  ' : ' ') + pr; }
   if(img(st, q(nm) + (desc ? ' ' + desc : ''), st.a !== 'l' ? '' : pr, {qty: qs, qInv: qi, soft: 1})){}
   else {
    var o = sz(st), w = o.w || 1, qo = asg({}, o, {b: Q.w > 1 ? 1 : 0}), W2 = Math.floor(cols / w), bd = qi ? ' ' + b.qty + ' ' : qs, ind = bd.length + 1, LL = DP.wrapText(d.c(nm), Math.max(6, W2 - ind), Math.max(6, W2 - ind), 0), done = false; desc = d.c(desc); lh(o.h || 1);
    LL.forEach(function(t, i){
     if(!i){ d.st(qo); if(qi) rv(1); d.put(bd, true); if(qi) rv(0); d.st(o); d.put(' ', true); } else { d.st(o); d.put(rep(' ', ind), true); }
     var used = (ind + t.length) * w; if(i < LL.length - 1){ d.put(t); return; }
     if(used + (desc ? 1 + desc.length : 0) + (pr ? pr.length + 1 : 0) <= cols){ d.put(t, true); d.st({b: 1}); d.put((desc ? ' ' + desc : '') + (pr ? rep(' ', cols - used - (desc ? 1 + desc.length : 0) - pr.length) + pr : '')); done = true; }
     else { d.put(t); if(desc){ d.st({b: 1}); var dl = rep(' ', ind * w) + desc, ok = pr && dl.length + pr.length < cols; d.put(ok ? dl + rep(' ', cols - dl.length - pr.length) + pr : dl); done = !!ok; } }
    });
    if(!done && pr){ lh(1); d.st({a: 'r', b: 1}); d.put(pr); }
   }
   if(menu){ gap(3); lh(2); d.st({b: 1, w: 2, h: 2}); d.put('   ', true); rv(1); d.put(' MENU ', true); rv(0); d.put(''); }
   var ig = S('ingr'); if((ig.on || b.ingF) && b.ing && b.ing.length){ mark('ingr'); sp(ig); line(ig, '    ' + b.ing.join(', '), '', {soft: 1, ind: 40}); ep(ig); }
   ep(st);
  }
  function sign(b){
   var key = b.tag === 'SENZA' || b.tag === 'SOLO' ? 'senza' : (b.tag === 'EXTRA' ? 'extra' : 'nota'), st = S(key), body = String(b.s), up;
   if(b.tag === 'SENZA') body = body.replace(/^SENZA\s+/, ''); var lab = b.tag === 'SENZA' ? (st.t || 'SENZA') : (b.tag === 'EXTRA' ? st.t : '');
   if(b.dng) st = asg({}, st, {z: Math.max(4, st.z)});
   mark(key); sp(st);
   if(BD && !b.dng && (b.tag !== 'SENZA' || st.n === 1) && pill(st, b.tag === 'SENZA' ? lab : b.tag === 'SOLO' ? 'SOLO' : '', b.tag === 'SENZA' ? body : b.tag === 'SOLO' ? body.replace(/^SOLO\s+/i, '') : (b.tag === 'EXTRA' ? '+ ' : '') + (lab ? lab + ' ' : '') + body)) return ep(st);
   if(img(st, cs(st, (lab ? lab.charAt(0) + lab.slice(1).toLowerCase() + ' ' : '') + body), '', {hug: 1, ic: {SENZA: 'no', EXTRA: 'plus', SOLO: 'solo'}[b.tag] || 'bang'})) return ep(st);
   up = d.c(q(st.c ? cs(st, (lab ? lab + ' ' : '') + body) : ((lab ? lab + ' ' : '') + body).toUpperCase()));
   var o = sz(st), w = o.w || 1, W = Math.floor(cols / w), mk = b.mk, inn = w > 1 ? 1 : 4, avail = Math.max(6, W - inn - mk.length - 3 - (b.dng ? 2 : 0)), LL = DP.wrapText(up, avail, avail, 0), inv = st.n === 1, und = st.u > 0; if(st.w == null || st.w >= 2) o.b = 1; lh(o.h || 1);
   LL.forEach(function(t, i){
    d.st(o); d.put(rep(' ', inn), true); if(inv) rv(1);
    DP.putMarks(d, ' ' + (i ? rep(' ', mk.length) : mk) + ' ' + (b.dng && mk !== '`' ? (i ? '  ' : '` ') : ''), true);
    if(und) d.st(asg({}, o, {u: 1})); d.put(t, true); if(und) d.st(o); if(inv){ d.put(' ', true); rv(0); } d.put('');
   }); ep(st);
  }
  function product(b){
   if(b.z === 'dopo') return forno(b, 'dopo');
   switch(b.k){
    case 'sec': mark('sezione'); sp(S('sezione')); if(S('sezione').on) secT(S('sezione'), b); ep(S('sezione')); gap(3); break;
    case 'item': item(b); break;
    case 'all': mark('sezione'); gap(4); boxRow(asg({}, S('sezione'), {n: 0, x: 1, px: Math.round((S('sezione').px || PX[S('sezione').z]) * 1.08)}), b.s); gap(4); break;
    case 'size': mark('formato'); sp(S('formato')); line(S('formato'), b.s); ep(S('formato')); break;
    case 'gusto': mark('gusti'); sp(S('gusti')); line(S('gusti'), b.s, '', {soft: 1}); ep(S('gusti')); break;
    case 'sign': sign(b); break;
    case 'sub': if(b.big){ mark('nomeP'); line(S('nomeP'), b.s, '', {soft: 1}); } else if(S('unit').on){ mark('unit'); sp(S('unit')); line(S('unit'), '   ' + b.s); ep(S('unit')); } break;
    case 'big': mark('nomeP'); gap(4); line(S('nomeP'), b.s); break;
    case 'dot': if(S('riga').on){ mark('riga'); sp(S('riga')); deco(S('riga').t || '.'); ep(S('riga')); } break;
    case 'lr': mark('supplementi'); sp(S('supplementi')); if(S('supplementi').on) line(S('supplementi'), q(b.l), b.r); ep(S('supplementi')); break;
    default: if(b.s) text({z: 2, w: 3, a: 'c'}, q(b.s));
   }
  }
  var H = {
   logo: function(st){ var L = null; try{ L = window.bpShop.logoRaster([0, 110, 170, 220, 260, 300][st.z] * (dots < 400 ? .7 : 1) | 0); }catch(e){} if(!L) return; d.st({a: st.a}); L.bands.forEach(function(b){ d.raw(Array.from(b)); }); d.pv.push('[ LOGO ]'); },
   shop: function(st, a){ line(st, st.t || a[0].s); },
   ora: function(st, a){ var s = String(a[0].s), h = /^ORE\s/.test(s); line(st, h ? ((st.t == null ? 'ORE' : st.t) + ' ' + s.replace(/^ORE\s+/, '')).trim() : s, '', {z: h ? 0 : (st.px ? 0 : Math.min(4, st.z))}); },
   numero: function(st, a){ var b = a[0]; if(!b.right || st.a !== 'l'){ line(st, b.id + (b.right ? '  ' + b.right : '')); return; } if(need1(st) || st.n || st.u) return line(st, b.id, b.right);
    var o = sz(st), L = d.c(b.id), R = d.c(b.right), w = o.w || 1; if(L.length * w + R.length + 1 > cols || o.f){ return text(st, L, R); } lh(o.h || 1); if(st.x) rule('='); d.st(o); d.put(L, true); d.st({b: 1, h: Math.min(2, o.h || 1)}); d.put(rep(' ', cols - L.length * w - R.length) + R); if(st.x) rule('='); },
   data: function(st, a){ line(st, String(a[0].s).replace(/^\S+/, st.t == null ? 'Registrato' : st.t).trim()); },
   allergia: function(st, a){ a = [asg({}, a[0], {s: String(a[0].s).replace(/:\s*$/, ': VEDI NOTE')})]; if(img(st, q(a[0].s).toUpperCase(), '', {hug: 1, ic: 'bang'})) return; var o = sz(st), t = '` ' + d.c(q(a[0].s).toUpperCase()) + ' `', w = wOf(o); o.b = 1; lh(o.h || 1); if(t.length > w) DP.wrapText(d.c(q(a[0].s).toUpperCase()), w - 4, w - 4, 0).forEach(function(l){ lineMk('` ' + l + ' `', o, w); }); else lineMk(t, o, w); },
   note: function(st, a){ var s = (a[0].lines || [])[0]; s = s ? s.s : ''; var x1 = st.x === 1 && !drawn(st); if(x1){ rule('='); } if(st.t){ if(drawn(st) && D.g.s2) line(asg({}, st, {x: 0, n: 0, u: 0, px: Math.round((st.px || PX[st.z]) * .7)}), st.t); else text({z: Math.min(3, Math.max(2, st.z)), w: 3, n: x1 ? 1 : 0, a: st.a}, st.t); } line(asg({}, st, x1 ? {x: 0} : null), s, ''); if(x1) rule('='); },
   prima: function(st, a){ forno(a[0], 'prima'); }, dopo: function(st, a){ forno(a[0], 'dopo'); },
   cliente: function(st, a){ var b = a[0]; if(b.k === 'cbar') line(st, st.t || 'CLIENTE', st.a === 'l' ? b.r : ''); },
   telefono: function(st, a){ line(st, String(a[0].s).replace(/^Tel\./, st.t == null ? 'Tel.' : st.t).trim()); },
   borsa: function(st, a){
    if(st.t){ if(D.g.s2){ line(asg({}, st, {a: 'l', px: st.px ? Math.round(st.px * .72) : 0, z: Math.max(2, st.z - 1)}), st.t); deco('d9'); gap(5); } else line(asg({}, st, {_k: drawn(st) ? st._k : '', a: st.a === 'l' ? 'c' : st.a, px: 0, z: 3}), st.t); }
    a[0].arr.forEach(function(it, ix){ var g0 = ix ? 1 : 0; if((g0 || D.g.s2) && drawn(st) && !dropped('borsa', x.lvl || 0)) d.gap(D.g.s2 ? 14 : 7); if(img(asg({}, st, {n: 0, x: 0, u: 0}), (it.n ? it.n + ' ' : '') + it.lab, '', {soft: 1, ic: 'box'})) return; /* b38.449: caselle vere, staccate tra loro */
     var o = sz({z: st.z, w: 3}), num = it.n ? ' ' + it.n + ' ' : '', lim = Math.max(6, wOf(o) - 5 - num.length); lh(o.h || 1);
     DP.wrapText(d.c(q(it.lab)), lim, lim, 0).forEach(function(t, k){ d.st(o); if(!k){ d.put('[ ] ', true); if(num){ rv(1); d.put(num, true); rv(0); } d.put(' ' + t); } else d.put(rep(' ', 5 + num.length) + t); }); });
    if(!D.g.s2) rule('-'); },
   supplementi: function(st, a){ a.forEach(function(b){ line(st, b.l, b.r); }); },
   pagamento: function(st, a){ var b = a[0], L = b.lines ? b.lines.map(function(l){ return l.s; }) : [b.s]; L.forEach(function(s, i){ line(st, s, '', {z: i ? Math.max(2, Math.min(3, st.z - 1)) : (s === 'PAGATO' && !st.px ? Math.min(5, st.z + 1) : 0)}); }); },
   pezzi: function(st, a){ var b = a[0]; if(kind === 'k') line(st, (st.t || 'TOT') + ' ' + String(b.s).replace(/^TOT\s*/, '')); else line(st, st.t || b.l, b.r); },
   totale: function(st, a){ if(st.a === 'l') line(st, st.t || 'TOTALE', a[0].r); else line(st, (st.t || 'TOTALE') + '  ' + a[0].r); },
   qr: function(st, a){ qr(st, a[0].url, st.t); },
   footer: function(st, a){ if(st.t) line(st, fill(st.t)); else a.forEach(function(b){ line(st, b.s); }); }
  };
  function qr(st, url, t){ if(t) text({z: 2, w: 1, a: st.a}, t); var n = [0, 3, 4, 6, 7, 9][st.z] || 6; if(dots < 400) n = Math.min(6, n); try{ d.qrCode(url, n); }catch(e){} d.st({}); gap(8); }
  function lineMk(t, o, w){ d.st(o); var la = S('allergia').a; d.put(rep(' ', Math.max(0, la === 'l' ? 0 : la === 'r' ? w - t.length : Math.floor((w - t.length) / 2))), true); DP.putMarks(d, t); }

  DP.defMarks(d);
  var O = D[kind].o, inl = O[O.indexOf('prodotti') + 1] === 'dopo';
  /* كلام الجزء في سطر واحد (للي ينفع يتحط جنب جاره) */
  function one(key){ var X = D[kind].x[key], st = S(key), a = Z[key]; if(!st.on || !vis(st)) return ''; if(X) return X.ty === 'text' ? fill(X.t).replace(/\n/g, ' ') : ''; if(!a || !a.length || JOIN.indexOf(key) < 0) return ''; var b = a[0], s = String(b.s || b.id || b.l || ''); if(key === 'totale') return (st.t || 'TOTALE') + ' ' + b.r; if(key === 'pezzi') return kind === 'k' ? (st.t || 'TOT') + ' ' + s.replace(/^TOT\s*/, '') : (st.t || b.l) + ' ' + b.r; if(key === 'supplementi') return a.map(function(z){ return z.l + ' ' + z.r; }).join('  '); if(key === 'shopinfo') return a.map(function(z){ return z.s; }).join(' - '); if(key === 'pagamento' && b.lines) return b.lines[0].s; if(key === 'cliente') return b.k === 'cbar' ? st.t || 'CLIENTE' : '';
   if(key === 'ora') return /^ORE\s/.test(s) ? ((st.t == null ? 'ORE' : st.t) + s.slice(3)).trim() : s; if(key === 'telefono') return s.replace(/^Tel\./, st.t == null ? 'Tel.' : st.t).trim(); if(key === 'data') return s.replace(/^\S+/, st.t).trim(); return key === 'shop' && st.t ? st.t : s; }
  function pair(k1, k2){
   var a = one(k1), b = one(k2); if(x.lvl > 3 || !a || !b || x.cap <= 0) return false; var s1 = S(k1), s2 = S(k2), c1 = cell(asg({}, s1), cs(s1, a), '', {hug: 1}, dots * .64 | 0); if(!c1) return false;
   var c2 = cell(asg({}, s2), cs(s2, b), '', {hug: 1}, dots - c1.width - 12); if(!c2) return false;
   var cv = document.createElement('canvas'), h = Math.max(c1.height, c2.height), c; cv.width = dots; cv.height = h; c = cv.getContext('2d', {willReadFrequently: true}); c.fillStyle = '#fff'; c.fillRect(0, 0, dots, h); c.drawImage(c1, 0, (h - c1.height) >> 1); c.drawImage(c2, dots - c2.width, (h - c2.height) >> 1); cv.fine = s1.n === 2 || s2.n === 2;
   mark(k1); sp(s1); M.push({k: k2, at: d.buf.length, half: 1}); if(!emit(cv, 'l')) return false; d.pv.push(a + '   ' + b); if(s2.e) gap(GP[s2.e]); return true;
  }
  /* خطوط فاصلة: حرف طابعة، أو مرسومة (d1..d8) */
  function deco(t, st){
   if(!/^d\d$/.test(t) || x.cap <= 0) return rule(/^d\d$/.test(t) ? '-' : t);
   var cv = document.createElement('canvas'), c, W = dots, i, H1 = 18; cv.width = W; cv.height = H1; c = cv.getContext('2d', {willReadFrequently: true}); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H1); c.fillStyle = c.strokeStyle = '#000'; c.lineWidth = 2.5; cv.fine = 1;
   if(t === 'd1') c.fillRect(0, 8, W, 2); else if(t === 'd2') c.fillRect(0, 6, W, 6); else if(t === 'd3'){ c.fillRect(0, 5, W, 2); c.fillRect(0, 11, W, 2); }
   else if(t === 'd4'){ c.beginPath(); for(i = 0; i <= W; i += 2) c[i ? 'lineTo' : 'moveTo'](i, 9 + Math.sin(i / 9) * 5.5); c.stroke(); }
   else if(t === 'd5'){ c.beginPath(); for(i = 0; i <= W; i += 12) c[i ? 'lineTo' : 'moveTo'](i, (i / 12) % 2 ? 3 : 15); c.stroke(); }
   else if(t === 'd6'){ for(i = 8; i < W; i += 18){ c.beginPath(); c.arc(i, 9, 3.4, 0, 7); c.fill(); } }
   else if(t === 'd7'){ for(i = 0; i < W; i += 26) c.fillRect(i, 7, 16, 4); }
   else if(t === 'd9') c.fillRect(0, 7, W, 4);
   else { c.fillRect(0, 8, W / 2 - 34, 2); c.fillRect(W / 2 + 34, 8, W / 2 - 34, 2); [-18, 0, 18].forEach(function(k){ c.save(); c.translate(W / 2 + k, 9); c.rotate(Math.PI / 4); c.fillRect(-4.5, -4.5, 9, 9); c.restore(); }); }
   if(!emit(cv, 'l')) rule('-');
  }
  /* ---------- b38.459: testata, forno, conteggio, rider, cassa e nomi con etichette (modello OMAR, usabili in ogni disegno) ---------- */
  var BD = D.g.bd === 1, cons = !!(Z.tipo && /CONSEGNA/.test(Z.tipo[0].l || '')), NOW = Z.ora ? (String(Z.ora[0].s).match(/\d{1,2}:\d{2}/) || [''])[0] : '';
  function vis(st){ return !st.q || (st.q === 1 ? cons : !cons); }
  function fnt(st){ var i = st.f === 'std' ? 'roboto-mono' : st.f, f = fam(i); if(!f) load(i); return f; }
  /* un solo foglio di lavoro riusato: niente canvas nuovi a ogni riga */
  function board(h){ h = Math.ceil(h); var cv = board.c; if(!cv || cv.height < h || cv.width !== dots){ cv = board.c = document.createElement('canvas'); cv.width = dots; cv.height = Math.max(420, h); } cv.hh = h; cv.fine = 0; var c = cv.getContext('2d', {willReadFrequently: true}); c.setTransform(1, 0, 0, 1, 0, 0); c.setLineDash([]); c.direction = 'ltr'; c.fillStyle = '#fff'; c.fillRect(0, 0, dots, h); c.fillStyle = c.strokeStyle = '#000'; c.lineJoin = 'round'; return cv; }
  /* scrive t e ritorna la larghezza; al: l/r/c; mx = larghezza massima (si stringe da solo) */
  var CUR = null; /* stile della parte composta: larghezza lettere, corsivo, sottolineato, maiuscole, contorno, lati invertiti */
  function wrt(c, f, px, t, X, Y, al, w, ls0, col, mx, dry){
   var G = CUR || {}, gx = (G.sx || 100) / 100, sk = [0, .12, .22, .36][G.i || 0]; if(G.a === 'r'){ X = dots - X; al = {l: 'r', r: 'l'}[al] || al; }
   t = q(G.c ? cs(G, t) : t); var ar = AR.test(t), P1 = px * (dots < 400 ? .78 : 1) * norm1(c, f) * .92; c.font = P1 + 'px ' + (ar ? fam(D.g.ar || 'ar-cairo') || f : f); try{ c.letterSpacing = ar ? '0px' : (ls0 || 0) + 'px'; }catch(e){}
   var W1 = c.measureText(t).width, k = mx && W1 * gx > mx ? mx / W1 / gx : 1; k *= gx; if(dry) return W1 * k; var x0 = al === 'r' ? X - W1 * k : al === 'c' ? X - W1 * k / 2 : X, lw = [0, .4, 1, 1.9, 3.4][w == null ? 1 : w] * P1 / 42;
   c.save(); c.translate(x0, Y); var kk = k / gx; c.transform(k, 0, -sk, kk < .8 ? kk * 1.15 : 1, 0, 0); c.fillStyle = c.strokeStyle = col || '#000'; var X9 = AR.test(t) ? W1 : 0; if(ar) c.direction = 'rtl'; c.textAlign = 'left';
   if(G.n === 2){ c.strokeStyle = '#fff'; c.lineWidth = 7; c.strokeText(t, X9, 0); c.strokeStyle = '#000'; }
   if(G.n === 3){ c.lineWidth = Math.max(2.4, lw + 2); c.strokeText(t, X9, 0); c.fillStyle = '#fff'; c.fillText(t, X9, 0); } else { c.fillText(t, X9, 0); if(lw){ c.lineWidth = lw; c.strokeText(t, X9, 0); } }
   if(G.u){ c.fillStyle = c.strokeStyle = col || '#000'; var uy = Math.max(4, P1 * .1), tk = Math.max(2, P1 / 18), ux; if(G.u === 1) c.fillRect(0, uy, W1, tk); else if(G.u === 2){ c.fillRect(0, uy, W1, 2); c.fillRect(0, uy + 4, W1, 2); } else if(G.u === 3) for(ux = 0; ux < W1; ux += 8) c.fillRect(ux, uy, 4, tk + 1); else { c.lineWidth = 2; c.beginPath(); for(ux = 0; ux <= W1; ux += 2) c[ux ? 'lineTo' : 'moveTo'](ux, uy + 2 + Math.sin(ux / 4) * 2.4); c.stroke(); } }
   c.restore(); return W1 * k;
  }
  /* fondo e riquadro di una parte composta */
  function bgd(c, st, H1, inv){
   if(inv) c.fillRect(0, 0, dots, H1); if(st.n === 2) for(var gy = 0; gy < H1; gy += 2) for(var gx = (gy / 2 % 2) * 2; gx < dots; gx += 4) c.fillRect(gx, gy, 1, 1);
   if(!st.x) return; c.strokeStyle = c.fillStyle = inv ? '#fff' : '#000'; var B1 = function(k, t){ c.lineWidth = t; c.beginPath(); if(st.x === 3 && c.roundRect) c.roundRect(k, k, dots - 2 * k, H1 - 2 * k, 14); else c.rect(k, k, dots - 2 * k, H1 - 2 * k); c.stroke(); };
   if(st.x === 2){ B1(1.5, 2.5); B1(7, 2); } else if(st.x === 5){ c.fillRect(0, 0, dots, 4); c.fillRect(0, H1 - 4, dots, 4); } else { if(st.x === 4) c.setLineDash([12, 8]); B1(2.5, 5); c.setLineDash([]); } c.fillStyle = c.strokeStyle = '#000';
  }
  function blk(st, cv, fb){ CUR = null; if(cv && x.lvl && dropped(st._k, x.lvl)) cv = null; else if(cv && (x.cap <= 0 || (d._penB || 0) > x.cap)){ d._penFail = true; cv = null; } if(cv) cv.fine = 0; if(!cv || !emit(cv, 'l')) fb(); }
  function shown(t){ d.pv.push(t); }
  function pz0(n){ return String(n || '').replace(/^N\.\s*(\d+).*$/, function(_, a){ return 'N. ' + ('00' + a).slice(-Math.max(3, a.length)); }); }
  function tipoS(){ var t = Z.tipo ? String(Z.tipo[0].l) : ''; return t.replace(/^ASPORTO/, 'RITIRO'); }
  function who(){ return !cons && Z.nome ? String(Z.nome[0].s) : ''; }
  function head(st, t1, t2, tm, lab){
   var P = st.px || PX[st.z], f = fnt(st), inv = st.n === 1, col = inv ? '#fff' : '#000', fr = st.x || st.n === 2 ? 1 : 0, H1 = inv ? P * 2.35 : P * (fr ? 3.2 : 2.75), cv = f && board(H1), t = tm || L0('SUBITO'); CUR = st;
   if(cv){ var c = cv.getContext('2d'), m = inv || fr ? 22 : 0, by = H1 - P * (fr ? .6 : .42); bgd(c, st, H1, inv);
    if(inv){ var w1 = wrt(c, f, P * 1.12, (lab ? lab + ' ' : '') + t, dots - m, H1 * .64, 'r', st.w, 0, col, dots * .6); wrt(c, f, P, t1, m, H1 * .47, 'l', st.w, (st.ls || 0) + 2, col, dots - w1 - m * 2 - 16); wrt(c, f, P * .62, t2, m, H1 * .84, 'l', 1, 0, col, dots - w1 - m * 2 - 16); }
    else { var w2 = wrt(c, f, P * 2.15, t, dots - m, by, 'r', st.w, -1, col, dots * .56); if(lab) wrt(c, f, P * .5, lab, dots - m, by - P * 1.91, 'r', 2, 0, col); wrt(c, f, P * .9, t1, m, by - P * .92, 'l', st.w, (st.ls || 0) + 1, col, dots - w2 - 16 - m * 2); wrt(c, f, P * .62, t2, m, by, 'l', 1, 0, col, dots - w2 - 16 - m * 2); } }
   blk(st, cv, function(){ text(asg({}, st, {z: Math.min(4, st.z), x: 0, a: 'l'}), t1, (lab ? lab + ' ' : '') + t); text({z: 3, w: 3, a: 'l'}, t2); }); shown(t1 + ' ' + t2 + '   ' + (lab || '') + ' ' + t);
  }
  function L0(a){ return a; }
  function boxRow(st, a, b){
   var P = st.px || PX[st.z], f = fnt(st), H1 = P * 2, inv = st.n === 1, cv = f && board(H1); if(cv){ var c = cv.getContext('2d'), m = 24; CUR = st; bgd(c, st, H1, inv);
    var w1 = b ? wrt(c, f, P * 1.5, b, dots - m, H1 / 2 + P * .5, 'r', st.w, 0, inv ? '#fff' : '#000', dots * .5) : 0; wrt(c, f, P * .74, a, b ? m : dots / 2, H1 / 2 + P * .26, b ? 'l' : 'c', st.w, (st.ls || 0) + 2, inv ? '#fff' : '#000', dots - m * 3 - w1); }
   blk(st, cv, function(){ text(asg({}, st, {z: 3, x: st.x ? 1 : 0, a: b ? 'l' : 'c'}), a, b || ''); }); shown('[ ' + a + (b ? '  ' + b : '') + ' ]');
  }
  function cash(){ var b = Z.pagamento && Z.pagamento[0], s = b ? String(b.lines ? b.lines.map(function(l){ return l.s; }).join(' · ') : b.s) : '', m = s.match(/Paga\s+([\d.,]+).*?RESTO\s*(?:€|EUR)?\s*([\d.,]+)/i); return {m: s.split(' - ')[0].replace(/\*/g, '').trim(), g: m ? m[1] : '', r: m ? m[2] : '', t: Z.totale ? String(Z.totale[0].r) : ''}; }
  function counts(){
   var o = [], v = 0, all = '', S1 = {PIZZE: ['pizza', 'pizze'], BEVANDE: ['bevanda', 'bevande'], BIBITE: ['bibita', 'bibite'], FRITTI: ['fritto', 'fritti'], DOLCI: ['dolce', 'dolci']};
   B.forEach(function(b){ if(b.k === 'sec' && Number(b.n)){ var n = Number(b.n), t = String(b.title).toUpperCase(), y = S1[t] || (/PANIN/.test(t) ? ['panino', 'panini'] : /PIADIN/.test(t) ? ['piadina', 'piadine'] : /KEBAB/.test(t) ? ['pizza kebab', 'pizze kebab'] : [t.toLowerCase(), t.toLowerCase()]); o.push(n + ' ' + y[n === 1 ? 0 : 1]); } if(b.k === 'item' && b.vr) v += Number(b.qty) || 1; if(b.k === 'all') all = b.s.toLowerCase(); });
   if(all) o.push(all); else if(v) o.push(v + ' con variante'); return o.join(' · ');
  }
  var NEW = {
   testa: function(st, ask){ if(ask) return !!(Z.tipo || Z.numero); head(st, tipoS(), pz0(Z.numero && Z.numero[0].id) + (who() ? ' · ' + who() : ''), NOW, st.t == null ? 'ORE' : st.t); return 1; },
   rider: function(st, ask){ if(ask) return true; head(st, st.t || 'RIDER', pz0(Z.numero && Z.numero[0].id), NOW, 'ORE'); return 1; },
   forno: function(st, ask){ if(!NOW) return false; if(ask) return true; var p = NOW.split(':'), n = (Number(p[0]) * 60 + Number(p[1]) - (D.g.fm == null ? 15 : D.g.fm) + 1440) % 1440; boxRow(st, st.t || 'ESCE DAL FORNO', ('0' + Math.floor(n / 60)).slice(-2) + ':' + ('0' + n % 60).slice(-2)); return 1; },
   conta: function(st, ask){ var t = counts(); if(!t) return false; if(!ask){ t = (st.t ? st.t + ' ' : '') + t; var f = need1(st) && !st.x && !st.n && fnt(st), P = st.px || PX[st.z], cv = f && board(P * 1.5); if(!cv) line(st, t); else { CUR = {i: st.i, u: st.u, sx: st.sx}; wrt(cv.getContext('2d'), f, P, cs(st, t), st.a === 'l' ? 0 : st.a === 'r' ? dots : dots / 2, P * 1.05, st.a, st.w, st.ls, '', dots); blk(st, cv, function(){ text(asg({}, st, {z: 2}), t); }); shown(t); } } return 1; },
   cassa: function(st, ask){
    if(!Z.totale) return false; if(ask) return true; var k = cash(), P = st.px || PX[st.z], f = fnt(st), R = []; if(k.g) R.push(['Paga', k.g, 1], ['Resto da dare', k.r, st.w]);
    var H1 = P * (1.5 + R.length * 1.45 + (R.length ? .4 : 0) + 2), cv = f && board(H1);
    if(cv){ var c = cv.getContext('2d'), m = 28, y = P * .98; CUR = asg({}, st, {a: 'l'}); bgd(c, st, H1, st.n === 1);
     wrt(c, f, P * .68, (st.t ? st.t + ' · ' : '') + k.m, m, y, 'l', 2, 2, '', dots - m * 2); y += P * 1.4; R.forEach(function(z){ wrt(c, f, P, z[0], m, y, 'l', z[2]); wrt(c, f, P, z[1], dots - m, y, 'r', z[2]); y += P * 1.45; }); if(R.length) c.fillRect(m, y - P * .92, dots - m * 2, 4);
     y = H1 - P * .62; var w1 = wrt(c, f, P * 1.6, k.t, dots - m, y, 'r', st.w, 0, '', dots * .62); wrt(c, f, P * .86, 'TOTALE', m, y, 'l', st.w, st.ls || 0, '', dots - m * 3 - w1); }
    blk(st, cv, function(){ text({z: 2, w: 3, a: 'l'}, (st.t ? st.t + ' - ' : '') + k.m); R.forEach(function(z){ text({z: 3, w: 3, a: 'l'}, z[0], z[1]); }); text({z: 4, w: 3, a: 'l', n: 1}, 'TOTALE', k.t); }); shown((st.t || '') + ' ' + k.m + (k.g ? '  Paga ' + k.g + '  Resto ' + k.r : '') + '  TOTALE ' + k.t); return 1; }
  };
  function secT(st, b){
   if(!D.g.s2 || st.a === 'c') return line(st, b.title, String(b.n)); var main = kind === 'k' || String(b.title).toUpperCase() === 'PIZZE', P = (st.px || PX[st.z]) * (main ? 1 : .72), f = fnt(st), H1 = main ? P * 2.1 : P * 1.65, cv = f && board(H1);
   if(cv){ var c = cv.getContext('2d'), m = main && (st.n === 1 || st.n === 2 || st.x) ? 24 : 0, col = main && st.n === 1 ? '#fff' : '#000'; CUR = main ? st : asg({}, st, {n: 0, u: 0}); if(m) bgd(c, st, H1, st.n === 1); else c.fillRect(0, H1 - 5, dots, 5); var by = m ? H1 / 2 + P * .36 : H1 - P * .48, w1 = wrt(c, f, P * (main ? 1.7 : 1.45), String(b.n), dots - m, m ? H1 / 2 + P * .6 : by, 'r', st.w, 0, col); wrt(c, f, P, b.title, m, by, 'l', st.w, (st.ls || 0) + 2, col, dots - m * 2 - w1 - 14); }
   blk(asg({}, st, {_k: 'sezione'}), cv, function(){ text(main ? st : {z: 3, w: 3, u: 1, a: 'l'}, b.title, String(b.n)); }); shown(b.title + '  ' + b.n);
  }
  function pill(st, lab, body){
   var P = st.px || PX[st.z], f = fnt(st); if(!f || st.x || st.n > 1 || st.n === 1 && !lab || st.a && st.a !== 'l') return false; CUR = {i: st.i, sx: st.sx}; var cv = board(P * 1.55), c = cv.getContext('2d'), X = Math.round(dots * .09), w1 = lab ? wrt(c, f, P * .92, lab.toUpperCase(), 0, 0, 'l', st.w, 1, '', 0, 1) + 22 : -16; if(X + w1 + wrt(c, f, P, body, 0, 0, 'l', st.w, 0, '', 0, 1) + 18 > dots * 1.25){ CUR = null; return false; }
   if(lab){ c.fillRect(X, 2, w1, P * 1.36); wrt(c, f, P * .92, lab.toUpperCase(), X + 11, P * 1.02, 'l', st.w, 1, '#fff'); } CUR.u = st.u; wrt(c, f, P, st.c ? cs(st, body) : body.toLowerCase(), X + w1 + 16, P * 1.02, 'l', st.w, st.ls, '', dots - X - w1 - 18);
   CUR = null; var ok = 1; blk(asg({}, st, {_k: st._k}), cv, function(){ ok = 0; }); if(ok) shown('    ' + (lab ? '[' + lab + '] ' : '') + body); return !!ok;
  }
  /* nome del prodotto con le etichette (MAXI, BEN COTTA, SENZA GLUTINE…) in nero a destra; senza glutine = riga incorniciata */
  function card(b){
   var st = S('nomeP'), f = fnt(st), P = st.px || PX[st.z], pr = S('prezzo').on ? String(b.price || '').trim() : '', nm = st.c ? cs(st, b.name) : q(b.name).toUpperCase(), G = b.bd || [], gf = G.some(function(t){ return /GLUTIN/.test(t); }), box = gf || !!st.x || st.n === 1 || st.n === 2, inv = st.n === 1, ink = inv ? '#fff' : '#000', bs = {i: st.i, sx: st.sx, a: st.a}, ns = asg({n: st.n === 3 ? 3 : 0, u: st.u}, bs); CUR = bs; mark('nomeP'); sp(st);
   var cv = f && board(P * 4.2);
   if(cv){ var c = cv.getContext('2d'), m = box ? 20 : 0, bp = P * .58, gw = 0, ws = G.map(function(t){ var w = wrt(c, f, bp, t, 0, 0, 'l', st.w, 1, '', 0, 1) + 30; gw += w + 8; return w; }), x0 = m + wrt(c, f, P, b.qty + ' ', 0, 0, 'l', st.w, 0, '', 0, 1) + 6, nw = wrt(c, f, P, nm, 0, 0, 'l', st.w, st.ls, '', 0, 1), pw = pr ? wrt(c, f, P * .8, pr, 0, 0, 'l', st.w, 0, '', 0, 1) + 12 : 0, av = dots - m - x0 - pw, two = gw && (pr || st.a === 'c' || nw * .8 > av - gw), cx = st.a === 'c' ? Math.max(0, (av - m - nw) / 2) : 0, y = P * (box ? 1.34 : 1.02), h = P * (box ? 1.98 : 1.36);
    if(box) bgd(c, asg({}, st, {x: gf && !st.x ? 1 : st.x}), P * (two ? 3.18 : 1.98), inv); wrt(c, f, P, String(b.qty), m + cx, y, 'l', S('qta').w == null ? st.w : S('qta').w, 0, ink); CUR = ns; wrt(c, f, P, nm, x0 + cx, y, 'l', st.w, st.ls, ink, av - (two ? 0 : gw)); CUR = bs; if(pr) wrt(c, f, P * .8, pr, dots - m, y, 'r', st.w, 0, ink);
    if(two){ y += P * 1.2; h += P * 1.2; } var X = dots - m; if(gw > X){ var kk = X / gw; bp *= kk; ws = ws.map(function(w){ return w * kk; }); } G.forEach(function(t, i){ X -= ws[i]; c.fillStyle = ink; c.fillRect(st.a === 'r' ? dots - X - ws[i] : X, y - P * .78, ws[i], P * 1.02); wrt(c, f, bp, t, X + ws[i] / 2, y - P * .27 + bp * .34, 'c', st.w, 1, inv ? '#000' : '#fff'); X -= 8; }); CUR = null;
    cv.hh = Math.min(cv.hh, Math.ceil(h)); }
   blk(st, cv, function(){ var o = sz(st), w = o.w || 1, t = b.qty + ' ' + d.c(nm), W2 = Math.floor(cols / w); lh(o.h || 1); DP.wrapText(t, W2, W2 - 2, 0).forEach(function(z, i){ d.st(o); d.put((i ? '  ' : '') + z); }); if(G.length || pr){ lh(2); d.st({b: 1, h: 2}); d.put('  ', true); G.forEach(function(g){ rv(1); d.put(' ' + d.c(g) + ' ', true); rv(0); d.put(' ', true); }); d.put(pr); } });
   shown(b.qty + ' ' + nm + (G.length ? '   [' + G.join('] [') + ']' : '') + (pr ? '  ' + pr : ''));
   var ig = S('ingr'); if((ig.on || b.ingF) && b.ing && b.ing.length){ mark('ingr'); sp(ig); line(ig, '    ' + b.ing.join(', ')); ep(ig); } ep(st);
  }
  if(BD) (function(){
   var N = [], pend = [], lastS = '', cur = null, gus = false, sec = null, its = [];
   function close(){ if(sec && its.length > 1) [[/^TAGLIATA$/, 'TUTTE TAGLIATE'], [/^BEN COTTA$/, 'TUTTE BEN COTTE']].some(function(z){ if(!its.every(function(i){ return i.bd.some(function(t){ return z[0].test(t); }); })) return false; its.forEach(function(i){ i.bd = i.bd.filter(function(t){ return !z[0].test(t); }); }); N.splice(N.indexOf(sec) + 1, 0, {k: 'all', s: z[1], z: 'prodotti'}); return true; }); its = []; }
   B.forEach(function(b){
    if(b.k === 'sec'){ close(); cur = null; lastS = String(b.title); sec = /^PIZZE$/i.test(b.title) ? b : null; N.push(b); return; }
    if(b.k === 'size'){ pend.push(String(b.s).toUpperCase()); return; }
    if(b.k === 'item'){ cur = asg({}, b, {bd: pend}); pend = []; var ad = function(t){ if(cur.bd.indexOf(t) < 0 && !(t === 'XL' && /BEVAND|BIBIT/i.test(lastS))) cur.bd.push(t); }; gus = false; String(b.desc || '').replace(/^MENU\b/, function(){ ad('MENU'); return ''; }).trim().split(/\)\s*/).forEach(function(t){ t = t.replace(/^\(/, '').trim(); if(t) ad(t); }); if(cur.bd.length) cur.vr = 1; if(sec) its.push(cur); N.push(cur); return; }
    if(b.k === 'gusto') gus = true;
    if(b.k === 'sign' && cur){ cur.vr = 1; var t = String(b.s).trim(); if(!gus && !b.dng && (b.tag === 'NOTA' || /^(integrale|senza glutine|senza lattosio)$/i.test(t)) && t.length <= 18){ t = t.toUpperCase(); if(cur.bd.indexOf(t) < 0) cur.bd.push(t); return; } }
    N.push(b);
   }); close(); B = N;
  })();
  var skip = '';
  O.forEach(function(key, oi){
   if(skip){ if(skip === key) skip = ''; return; }
   var X = D[kind].x[key], st = S(key); if(!st.on) return;
   if(!vis(st)) return;
   if(st.j){ for(var nx = oi + 1; nx < O.length && O[nx] !== 'prodotti'; nx++) if(one(O[nx])) break; else if(D[kind].x[O[nx]] && S(O[nx]).on || Z[O[nx]] && S(O[nx]).on && vis(S(O[nx]))){ nx = 99; } if(O[nx] && O[nx] !== 'prodotti' && pair(key, O[nx])){ skip = O[nx]; return; } }
   if(X){
    mark(key); sp(st);
    if(X.ty === 'cut'){ d.gap(6); d.raw([0x1B, 0x64, 4, 0x1D, 0x56, 0x42, 0]); curLs = -1; } else if(X.ty === 'line') deco(X.t || '-', st); else if(X.ty === 'space') d.gap([0, 12, 28, 50, 80, 120][st.z]);
    else if(X.ty === 'qr'){ if(X.t) qr(st, X.t, X.l); } else String(fill(X.t)).split('\n').forEach(function(t){ line(st, t); });
    ep(st); return;
   }
   if(key === 'prodotti'){ B.forEach(function(b){ if(b.z === 'prodotti' || (b.z === 'dopo' && inl && S('dopo').on)) product(b); }); return; }
   if(key === 'dopo' && inl) return;
   if(NEW[key]){ if(NEW[key](st, 1)){ mark(key); sp(st); NEW[key](st); ep(st); } return; }
   var a = Z[key]; if(!a || !a.length) return;
   if(key !== 'prima' && key !== 'dopo'){ mark(key); sp(st); }
   if(H[key]) H[key](st, a);
   else a.forEach(function(b){ line(st, PARTS[key] && PARTS[key].txt && st.t ? st.t : (b.s || b.l || ''), ''); });
   if(st.e) gap(GP[st.e]);
  });
  ls(40); d.raw([0x1B, 0x32]); M.push({k: '', at: d.buf.length});
 }

 /* ---------- معاينة حقيقية: قارئ ESC/POS يرسم نفس البايتات اللي رايحة للطابعة ---------- */
 var RT = null;
 function tbl(cp){ if(RT && RT.cp === cp) return RT; RT = {cp: cp}; 'àèéìòùÀÈÉÌÒÙáíóúñÑçÇäöüÄÖÜßâêîôû€°£'.split('').forEach(function(c){ try{ var b = window.encodeEscPosText(c, cp); if(b.length === 1) RT[b[0]] = c; }catch(e){} }); return RT; }
 /* b38.447: QR vero (byte, correzione M, versioni 1-15) per l'anteprima e per la stampa come immagine */
 function qrGen(txt){
  var D8 = unescape(encodeURIComponent(txt)).split('').map(function(c){ return c.charCodeAt(0); }), EC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24], BL = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10], v, cap, raw, i, j, k;
  function rawM(v){ var r = (16 * v + 128) * v + 64; if(v >= 2){ var a = Math.floor(v / 7) + 2; r -= (25 * a - 10) * a - 55; if(v >= 7) r -= 36; } return r; }
  for(v = 1; v < 16; v++){ raw = Math.floor(rawM(v) / 8); cap = raw - EC[v] * BL[v]; if(D8.length * 8 + 4 + (v < 10 ? 8 : 16) <= cap * 8) break; } if(v > 15) return null;
  var B = [], put = function(x, n){ for(var q1 = n - 1; q1 >= 0; q1--) B.push((x >>> q1) & 1); }; put(4, 4); put(D8.length, v < 10 ? 8 : 16); D8.forEach(function(b){ put(b, 8); }); put(0, Math.min(4, cap * 8 - B.length)); while(B.length % 8) B.push(0);
  var W = []; for(i = 0; i < B.length; i += 8) W.push(parseInt(B.slice(i, i + 8).join(''), 2)); for(i = 0; W.length < cap; i++) W.push(i % 2 ? 17 : 236);
  var E = [], G1 = [], x = 1; for(i = 0; i < 255; i++){ E[i] = x; G1[x] = i; x <<= 1; if(x & 256) x ^= 285; } var mul = function(a, b){ return a && b ? E[(G1[a] + G1[b]) % 255] : 0; }, gen = [1]; for(i = 0; i < EC[v]; i++){ var g = gen.concat(0); for(j = 0; j < gen.length; j++) g[j + 1] ^= mul(gen[j], E[i]); gen = g; }
  var nb = BL[v], sh = nb - raw % nb, sl = Math.floor(raw / nb) - EC[v], bl = [], p = 0; for(i = 0; i < nb; i++){ var d1 = W.slice(p, p + sl + (i < sh ? 0 : 1)); p += d1.length; var rm = d1.concat(new Array(EC[v]).fill(0)); for(j = 0; j < d1.length; j++){ var f = rm[j]; if(f) for(k = 0; k < gen.length; k++) rm[j + k] ^= mul(gen[k], f); } bl.push([d1, rm.slice(d1.length)]); }
  var A = []; for(i = 0; i <= sl; i++) bl.forEach(function(b){ if(i < b[0].length) A.push(b[0][i]); }); for(i = 0; i < EC[v]; i++) bl.forEach(function(b){ A.push(b[1][i]); });
  var N = v * 4 + 17, m = [], fx = []; for(i = 0; i < N; i++){ m.push(new Array(N).fill(0)); fx.push(new Array(N).fill(0)); } var set = function(c, r, b){ if(c >= 0 && r >= 0 && c < N && r < N){ m[r][c] = b ? 1 : 0; fx[r][c] = 1; } };
  for(i = 0; i < N; i++){ set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); } [[3, 3], [N - 4, 3], [3, N - 4]].forEach(function(q1){ for(var a = -4; a <= 4; a++) for(var b = -4; b <= 4; b++){ var z = Math.max(Math.abs(a), Math.abs(b)); set(q1[0] + a, q1[1] + b, z !== 2 && z !== 4); } });
  if(v > 1){ var na = Math.floor(v / 7) + 2, st = Math.ceil((N - 13) / (na * 2 - 2)) * 2, po = [6]; for(i = N - 7; po.length < na; i -= st) po.splice(1, 0, i); po.forEach(function(a, ia){ po.forEach(function(b, ib){ if((ia === 0 && ib === 0) || (ia === 0 && ib === na - 1) || (ia === na - 1 && ib === 0)) return; for(var s = -2; s <= 2; s++) for(var t = -2; t <= 2; t++) set(a + s, b + t, Math.max(Math.abs(s), Math.abs(t)) !== 1); }); }); }
  if(v >= 7){ var r7 = v; for(i = 0; i < 12; i++) r7 = (r7 << 1) ^ ((r7 >>> 11) * 0x1F25); var vb = (v << 12) | r7; for(i = 0; i < 18; i++){ var a7 = N - 11 + i % 3, b7 = Math.floor(i / 3); set(a7, b7, (vb >>> i) & 1); set(b7, a7, (vb >>> i) & 1); } }
  var fmt = function(mk){ var d2 = mk, r2 = d2; for(i = 0; i < 10; i++) r2 = (r2 << 1) ^ ((r2 >>> 9) * 0x537); var z = ((d2 << 10) | r2) ^ 0x5412, bt = function(n){ return (z >>> n) & 1; }; for(i = 0; i <= 5; i++) set(8, i, bt(i)); set(8, 7, bt(6)); set(8, 8, bt(7)); set(7, 8, bt(8)); for(i = 9; i < 15; i++) set(14 - i, 8, bt(i)); for(i = 0; i < 8; i++) set(N - 1 - i, 8, bt(i)); for(i = 8; i < 15; i++) set(8, N - 15 + i, bt(i)); set(8, N - 8, 1); }; fmt(0);
  var ix = 0; for(var R = N - 1; R >= 1; R -= 2){ if(R === 6) R = 5; for(k = 0; k < N; k++) for(j = 0; j < 2; j++){ var cx = R - j, cy = ((R + 1) & 2) === 0 ? N - 1 - k : k; if(!fx[cy][cx]){ m[cy][cx] = ix < A.length * 8 ? (A[ix >>> 3] >>> (7 - (ix & 7))) & 1 : 0; ix++; } } }
  for(i = 0; i < N; i++) for(j = 0; j < N; j++) if(!fx[i][j] && (i + j) % 2 === 0) m[i][j] ^= 1; fmt(0); return m;
 }
 /* tutto il lavoro diventa UN'immagine uguale all'anteprima: distanze, euro e QR non dipendono piu' dalla stampante. Solo per la stampa diretta dall'app (nessun limite di peso) */
 function toImage(u8){
  var dots = Number(DP.cfg.dots) || 576, R = raster(Array.from(u8), dots, null, {mh: 15500}); if(R.over) return u8;
  var x = R.src.getContext('2d', {willReadFrequently: true}), bpr = dots >> 3, out = [[0x1B, 0x40]], from = 0;
  R.cuts.concat(R.cuts.length ? [] : [R.h]).forEach(function(to){
   var H = to - from; if(H < 1) return; var p = x.getImageData(0, from, dots, H).data, b = new Uint8Array(H * bpr), last = -1, y, c, k;
   for(y = 0; y < H; y++) for(c = 0; c < bpr; c++){ var v = 0; for(k = 0; k < 8; k++) if(p[(y * dots + c * 8 + k) * 4] < 140) v |= 128 >> k; if(v){ b[y * bpr + c] = v; last = y; } }
   from = to; if(last < 0) return; last++;
   for(y = 0; y < last; y += 200){ var h = Math.min(200, last - y); out.push([0x1D, 0x76, 0x30, 0, bpr & 255, bpr >> 8, h & 255, h >> 8], b.subarray(y * bpr, (y + h) * bpr)); }
   out.push([0x1B, 0x32, 0x1B, 0x64, 4, 0x1D, 0x56, 0x42, 0]);
  });
  var n = 0, r, o = 0; out.forEach(function(a){ n += a.length; }); r = new Uint8Array(n); out.forEach(function(a){ r.set(a, o); o += a.length; }); return r;
 }
 function raster(buf, dots, marks, opt){
  var cv = raster.c || (raster.c = document.createElement('canvas')), MH = (opt && opt.mh) || 9000, cuts = [], qd = '', x, i = 0, y = 6, T = tbl(DP.cfg.cp), U = {}, uOn = 0, L = [], s0 = {a: 0, b: 0, w: 1, h: 1, r: 0, f: 0, u: 0}, s = asg({}, s0), lsp = 30, csp = 0, qrs = 6, ys = [], mi = 0;
  cv.width = dots; cv.height = MH; x = cv.getContext('2d', {willReadFrequently: true}); x.fillStyle = '#fff'; x.fillRect(0, 0, dots, MH);
  var F = {0: ['bold 20px "DejaVu Sans Mono","Roboto Mono",Menlo,Consolas,monospace', '20px "DejaVu Sans Mono","Roboto Mono",Menlo,Consolas,monospace', 12, 24, 19], 1: ['bold 15px "DejaVu Sans Mono","Roboto Mono",Menlo,Consolas,monospace', '15px "DejaVu Sans Mono","Roboto Mono",Menlo,Consolas,monospace', 9, 17, 13]}, mw = {};
  function flush(feed){
   var W = 0, h = 0; L.forEach(function(g){ W += g.cw; h = Math.max(h, g.ch); }); var X = s.a === 1 ? Math.max(0, (dots - W) / 2) : (s.a === 2 ? Math.max(0, dots - W) : 0);
   var adv = opt && opt.sim ? Math.round(lsp * .564) + (h >= 48 ? 12 : 0) : 0, up = adv ? adv - h : 0; /* sim: come la stampante del locale (solo prove) */
   L.forEach(function(g){
    var ty = y + up + h - g.ch; x.fillStyle = g.r ? '#000' : '#fff'; if(g.r) x.fillRect(X, ty, g.cw, g.ch); x.fillStyle = g.r ? '#fff' : '#000';
    if(g.g){ for(var c = 0; c < 12; c++) for(var b = 0; b < 24; b++) if(g.g[c * 3 + (b >> 3)] & (128 >> (b & 7))) x.fillRect(X + c * g.w, ty + b * g.h, g.w, g.h); }
    else if(g.c !== ' '){ var f = F[g.f], fn = f[g.b ? 0 : 1]; x.font = fn; var m = mw[fn] || (mw[fn] = x.measureText('M').width); x.setTransform(f[2] / m * g.w, 0, 0, g.h, X, ty + f[4] * g.h); x.fillText(g.c, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0); }
    if(g.u) x.fillRect(X, ty + g.ch - 2, g.cw, 2);
    X += g.cw;
   });
   if(feed) y += opt && opt.sim ? adv : Math.max(h, lsp); else y += h; L = [];
  }
  while(i < buf.length && y < MH - 400){
   while(marks && mi < marks.length && i >= marks[mi].at){ ys.push({k: marks[mi].k, y: y}); mi++; }
   var c = buf[i], n = buf[i + 1], v = buf[i + 2];
   if(c === 0x1B){
    if(n === 0x40){ s = asg({}, s0); lsp = 30; csp = 0; i += 2; } else if(n === 0x61){ s.a = v; i += 3; } else if(n === 0x45){ s.b = v; i += 3; } else if(n === 0x4D){ s.f = v & 1; i += 3; } else if(n === 0x2D){ s.u = v; i += 3; }
    else if(n === 0x20){ csp = v; i += 3; } else if(n === 0x4A){ if(L.length) flush(0); y += opt && opt.sim ? Math.round(v * .564) : v; i += 3; } else if(n === 0x33){ lsp = v; i += 3; } else if(n === 0x32){ lsp = 30; i += 2; } else if(n === 0x64){ y += v * lsp; i += 3; } else if(n === 0x25){ uOn = v; i += 3; }
    else if(n === 0x26){ var c1 = buf[i + 3], c2 = buf[i + 4], p = i + 5; for(; c1 <= c2; c1++){ var nx = buf[p]; U[c1] = buf.slice(p + 1, p + 1 + nx * 3); p += 1 + nx * 3; } i = p; }
    else i += 3;
   } else if(c === 0x1C) i += 2;
   else if(c === 0x1D){
    if(n === 0x21){ s.w = (v >> 4) + 1; s.h = (v & 15) + 1; i += 3; } else if(n === 0x42){ s.r = v; i += 3; }
    else if(n === 0x56){ if(L.length) flush(1); cuts.push(y); y += 10; i += 4; }
    else if(n === 0x76){ var m2 = buf[i + 3], bw = buf[i + 4] + buf[i + 5] * 256, bh = buf[i + 6] + buf[i + 7] * 256, o = i + 8, vs = m2 & 2 ? 2 : 1, hs = m2 & 1 ? 2 : 1, X0 = s.a === 1 ? (dots - bw * 8 * hs) >> 1 : (s.a === 2 ? dots - bw * 8 * hs : 0); x.fillStyle = '#000';
     if(hs === 1 && bw && bh){ var I = x.createImageData(bw * 8, bh * vs), P4 = new Uint32Array(I.data.buffer), W8 = bw * 8, po = 0; P4.fill(0xffffffff); for(var ry2 = 0; ry2 < bh; ry2++, po += W8 * vs) for(var b8 = 0; b8 < bw; b8++){ var B8 = buf[o + ry2 * bw + b8]; if(B8) for(var k8 = 0; k8 < 8; k8++) if(B8 & (128 >> k8)){ P4[po + b8 * 8 + k8] = 0xff000000; if(vs === 2) P4[po + W8 + b8 * 8 + k8] = 0xff000000; } } x.putImageData(I, X0, y); }
     else for(var ry = 0; ry < bh; ry++){ var run = -1, bx; for(bx = 0; bx <= bw * 8; bx++){ var on = bx < bw * 8 && (buf[o + ry * bw + (bx >> 3)] & (128 >> (bx & 7))); if(on && run < 0) run = bx; else if(!on && run >= 0){ x.fillRect(X0 + run * hs, y + ry * vs, (bx - run) * hs, vs); run = -1; } } }
     y += bh * vs; i = o + bw * bh; }
    else if(n === 0x28){ var pl = buf[i + 3] + buf[i + 4] * 256, fnn = buf[i + 6]; if(fnn === 67) qrs = buf[i + 7]; if(fnn === 80) qd = String.fromCharCode.apply(null, buf.slice(i + 8, i + 5 + pl)); var Q = null; if(fnn === 81){ try{ Q = qrGen(qd); }catch(e){} } if(Q){ var N9 = Q.length, w9 = N9 * qrs, x9 = s.a === 1 ? (dots - w9) >> 1 : (s.a === 2 ? dots - w9 : 0), r9, c9; x.fillStyle = '#000'; y += qrs * 2; for(r9 = 0; r9 < N9; r9++) for(c9 = 0; c9 < N9; c9++) if(Q[r9][c9]) x.fillRect(x9 + c9 * qrs, y + r9 * qrs, qrs, qrs); y += w9 + qrs * 2; } else if(fnn === 81){ var N = 33, w = N * qrs, X1 = s.a === 1 ? (dots - w) >> 1 : (s.a === 2 ? dots - w : 0), a, b2; x.fillStyle = '#000'; for(a = 0; a < N; a++) for(b2 = 0; b2 < N; b2++){ var fr = function(p, q2){ var u = a - p, z = b2 - q2; if(u < 0 || z < 0 || u > 6 || z > 6) return null; return u === 0 || z === 0 || u === 6 || z === 6 || (u > 1 && u < 5 && z > 1 && z < 5); }, k3 = fr(0, 0); if(k3 === null) k3 = fr(0, N - 7); if(k3 === null) k3 = fr(N - 7, 0); if(k3 === null) k3 = ((a * 7 + b2 * 13 + a * b2) % 5) < 2; if(k3) x.fillRect(X1 + b2 * qrs, y + a * qrs, qrs, qrs); } y += w; } i += 5 + pl; }
    else i += 3;
   } else if(c === 0x0A){ flush(1); i++; }
   else { var ff = F[s.f], ch = c < 128 ? String.fromCharCode(c) : (T[c] || '?'), cw = (ff[2] + csp) * s.w, tot = L.reduce(function(q3, g){ return q3 + g.cw; }, 0); if(tot + cw > dots + 1) flush(1); L.push({c: ch, g: uOn && U[c] ? U[c] : null, cw: cw, ch: ff[3] * s.h, w: s.w, h: s.h, r: s.r, b: s.b, f: s.f, u: s.u}); i++; }
  }
  while(marks && mi < marks.length){ ys.push({k: marks[mi].k, y: y}); mi++; }
  y += 14; return {src: cv, w: dots, h: Math.min(MH, y), ys: ys, cuts: cuts, over: i < buf.length};
 }

 /* ---------- modelli pronti ---------- */
 function setF(D, keys, f, more){ ['r', 'k'].forEach(function(k){ keys.forEach(function(q1){ if(ORD[k].indexOf(q1) >= 0 || SUBS[k].indexOf(q1) >= 0) D[k].st[q1] = asg({}, D[k].st[q1], f ? {f: f} : null, ex(more)); }); }); return D; }
 var G = {tit: ['shop', 'titolo', 'tipo', 'ora', 'sezione', 'prima', 'dopo', 'cliente', 'totale'], nomi: ['nomeP', 'gusti', 'fornoI'], mod: ['senza', 'extra', 'nota', 'note', 'ingr'], cli: ['nome', 'indirizzo', 'telefono', 'footer'], ora: ['ora', 'testa', 'forno', 'rider'], sen: ['senza'], ex: ['extra', 'nota', 'ingr'], soldi: ['cassa', 'pagamento', 'totale', 'supplementi', 'prezzo']};
 G.all = ORD.r.concat(ORD.k, SUBS.r, SUBS.k).filter(function(k, i, a){ return a.indexOf(k) === i && k !== 'prodotti' && PARTS[k] && PARTS[k].only == null && !PARTS[k].noFont; });
 var PRE = [
  ['classico', 'Classico', 'كلاسيك', function(D){ return D; }],
  /* b38.459: OMAR. Foglio cucina pulito (orario, uscita forno, etichette nere) + foglio RIDER staccato, solo per le consegne */
  ['omar', 'OMAR', 'OMAR · عمر', function(D){
   var F1 = 'plex-mono', F = function(ks, o, only){ ['r', 'k'].forEach(function(k){ if(only && only !== k) return; ks.forEach(function(q1){ D[k].st[q1] = asg({}, D[k].st[q1], {f: F1}, o); }); }); };
   F(['testa'], {on: 1, px: 36, w: 2, s: 0, t: 'ORE'}); F(['forno'], {on: 1, px: 32, w: 2, x: 1, n: 0, s: 2}); F(['sezione'], {px: 42, w: 2, n: 1, s: 2, e: 1}); F(['nomeP'], {px: 42, w: 2, s: 2, e: 1}); F(['gusti'], {px: 36, w: 2, s: 1, e: 1}); F(['prezzo'], {on: 0}, 'r');
   F(['senza'], {px: 30, w: 2, n: 1, s: 0, t: 'SENZA'}); F(['extra'], {px: 30, w: 2, n: 0, c: 2, s: 0}); F(['nota'], {px: 30, w: 2, u: 0, n: 0, x: 0, c: 1, s: 0}); F(['note'], {px: 32, w: 2, n: 0, x: 1, s: 1, t: 'NOTE'}); F(['allergia'], {px: 38, w: 3, n: 1, s: 1}); F(['fornoI'], {px: 32, w: 2, s: 0}); F(['prima', 'dopo'], {px: 32, w: 2, n: 0, x: 5, s: 2});
   F(['conta'], {on: 1, px: 23, w: 1, a: 'c', s: 1, t: 'TOT.'}); F(['shop', 'nofisc', 'tipo', 'ora', 'numero', 'cliente', 'pagamento', 'totale', 'pezzi', 'titolo', 'unit', 'supplementi', 'qr', 'x0'], {on: 0}); D.r.st.nofisc = {z: 1, a: 'c', w: 1}; D.r.st.tipo = {on: 0}; D.k.st.numero = {on: 0};
   F(['riga'], {t: 'd9', s: 1}); F(['rider'], {on: 1, px: 38, w: 2, n: 1, q: 1}, 'r'); F(['nome'], {px: 46, w: 2, a: 'l', s: 2, q: 1}, 'r'); F(['indirizzo'], {px: 34, w: 1, a: 'l', s: 1, q: 1}, 'r'); F(['telefono'], {px: 34, w: 2, a: 'l', s: 1, q: 1}, 'r'); F(['cassa'], {on: 1, px: 33, w: 2, x: 1, s: 2, q: 1}, 'r'); F(['borsa'], {px: 38, w: 2, n: 0, a: 'l', s: 2, q: 1}, 'r'); F(['footer'], {px: 22, w: 0, a: 'c', s: 1, t: 'Spunta tutto prima di chiudere la borsa', q: 1}, 'r'); F(['nome'], {on: 0}, 'k');
   D.r.x = {x1: {ty: 'cut'}, x2: {ty: 'line', t: 'd7'}, x3: {ty: 'line', t: 'd7'}}; D.r.st.x1 = {q: 1}; D.r.st.x2 = {s: 3}; D.r.st.x3 = {s: 3, q: 1}; D.k.x = {x2: {ty: 'line', t: 'd7'}}; D.k.st.x2 = {s: 3};
   D.r.o = ['prio', 'copia', 'online', 'testa', 'forno', 'allergia', 'note', 'prima', 'prodotti', 'dopo', 'x2', 'conta', 'x1', 'rider', 'nome', 'indirizzo', 'telefono', 'cassa', 'supplementi', 'borsa', 'x3', 'footer', 'nofisc']; D.k.o = ['prio', 'online', 'testa', 'forno', 'promo', 'allergia', 'note', 'prima', 'prodotti', 'dopo', 'x2', 'conta'];
   D.g.d = 1; D.g.bd = 1; D.g.s2 = 1; D.g.fm = 15; return D; }],
  /* b38.443: scritto a mano. Senza/extra col pennarello, nomi a penna, orario e totale grandi. Con RawBT (16 KB) restano a mano prima i senza e le note */
  ['mano', 'Scritto a mano', 'بخط الإيد', function(D){
   var H = 'patrick-hand', M = 'permanent-marker', B = 'caveat-brush', F = function(ks, o, only){ ['r', 'k'].forEach(function(k){ if(only && only !== k) return; ks.forEach(function(q1){ D[k].st[q1] = asg({}, D[k].st[q1], o); }); }); };
   F(['shop'], {f: B, px: 54, a: 'c', c: 3, w: 1, s: 0, e: 0}); F(['titolo'], {f: M, px: 36, a: 'c', n: 0, w: 0, u: 4, s: 0, t: 'Cucina'});
   F(['tipo'], {f: M, px: 46, n: 1, a: 'l', j: 1, w: 0, s: 1}); F(['ora'], {f: M, px: 64, a: 'r', w: 0, t: '', s: 1}); F(['numero'], {f: H, px: 34, a: 'l', w: 2, s: 1}); F(['allergia'], {z: 4, s: 1});
   F(['sezione'], {f: H, px: 34, n: 0, x: 5, w: 2, a: 'l', s: 2}); F(['nomeP'], {f: H, px: 46, w: 2, a: 'l', c: 3, s: 2}); F(['qta'], {n: 1}); F(['gusti'], {f: H, px: 42, w: 2, s: 0}); F(['formato'], {f: M, px: 46, n: 1, x: 0, w: 0, s: 1});
   F(['senza'], {f: M, z: 4, px: 44, n: 1, w: 0, s: 1, u: 0}); F(['extra'], {f: M, z: 4, px: 44, n: 0, w: 0, s: 1, u: 0}); F(['nota'], {f: B, z: 4, px: 46, w: 2, u: 4, n: 0, s: 1}); F(['note'], {f: B, z: 4, px: 44, w: 2, x: 3, n: 0, s: 1});
   F(['prima', 'dopo'], {f: M, px: 36, n: 1, w: 0, s: 2}); F(['fornoI'], {f: H, px: 42, w: 2}); F(['cliente'], {on: 0});
   F(['nome'], {f: B, px: 58, w: 2, s: 2}, 'r'); F(['indirizzo'], {f: H, px: 42, w: 2, s: 0}); F(['telefono'], {f: H, px: 38, w: 2, s: 0, t: ''}); F(['borsa'], {f: H, px: 40, w: 2});
   F(['pagamento'], {f: B, px: 35, w: 2, a: 'c', s: 1}); F(['totale'], {f: M, px: 58, n: 0, x: 3, w: 0, s: 1, t: 'Totale'}); F(['footer'], {f: B, px: 34, w: 1, t: 'Grazie {nome}!', s: 1}); F(['riga'], {on: 1, t: '.'});
   D.g.d = 1; return D; }],
  ['penna', 'A penna', 'بخط القلم', function(D){ return setF(setF(D, ['senza', 'extra', 'nota', 'note'], 'patrick-hand', {k: 'b', w: 2, z: 4, px: 42}), ['note'], 'patrick-hand', {k: 'x', w: 2, z: 4, px: 42}); }],
  ['moderno', 'Moderno', 'مودرن', function(D){ setF(D, G.tit, 'bebas-neue'); setF(D, ['senza', 'extra', 'nota'], 'roboto-condensed', {k: 'b'}); setF(D, ['tipo', 'cliente'], '', {k: 'b'}); D.r.st.shop = {f: 'bebas-neue', z: 5}; return D; }],
  ['trattoria', 'Trattoria', 'تراتوريا', function(D){ setF(D, ['shop'], 'lobster', {z: 5, c: 3}); setF(D, ['footer'], 'lobster', {z: 3, t: 'Grazie {nome}!'}); setF(D, ['sezione', 'cliente', 'prima', 'dopo'], 'lobster', {k: 'u', z: 3}); setF(D, ['senza', 'extra', 'nota'], 'kalam', {k: 'b'}); setF(D, ['riga'], '', {on: 0}); return D; }],
  ['elegante', 'Elegante', 'شيك', function(D){ setF(D, ['shop'], 'playfair-display', {z: 5}); setF(D, ['tipo', 'sezione', 'cliente', 'prima', 'dopo'], 'playfair-display', {k: 'u', z: 3}); setF(D, ['totale'], 'playfair-display', {k: 'x', z: 4}); setF(D, ['nomeP'], '', {z: 3}); setF(D, ['qta'], '', {k: 'b'}); setF(D, ['riga'], '', {on: 0}); D.g.d = 2; return D; }],
  ['grande', 'Molto grande', 'كبير وواضح', function(D){ setF(D, ['senza', 'extra', 'nota', 'indirizzo', 'telefono', 'pagamento', 'note', 'tipo'], '', {z: 4}); D.g.d = 2; return D; }],
  ['risparmio', 'Risparmia carta', 'توفير ورق', function(D){ setF(D, ['shop', 'ora', 'tipo'], '', {z: 3}); setF(D, ['nomeP', 'sezione', 'nome', 'totale', 'prima', 'dopo', 'fornoI', 'borsa', 'gusti', 'formato'], '', {z: 3}); setF(D, ['senza', 'extra', 'nota', 'telefono', 'indirizzo'], '', {z: 2}); setF(D, ['footer', 'qr', 'unit', 'riga'], '', {on: 0}); D.g.d = 0; return D; }],
  ['macchina', 'Macchina da scrivere', 'آلة كاتبة', function(D){ setF(D, ['shop', 'tipo', 'sezione', 'cliente', 'totale', 'prima', 'dopo'], 'special-elite', {k: 'x', z: 3}); D.r.st.shop = ex({f: 'special-elite', z: 4, k: 'b'}); setF(D, ['senza', 'extra', 'nota'], 'special-elite', {k: 'u'}); return D; }]
 ];
 function preset(id){ var p = PRE.filter(function(x){ return x[0] === id; })[0] || PRE[0]; var D = norm(p[3](base(p[1]))); return D; }

 window.bpRcImage = toImage;
 window.bpRcDesign = {
  qrGen: qrGen, raster: raster,
  active: function(){ return draftOn || (omarOn() ? preset('omar') : saved()) || base(''); }, isOmar: omarOn, saved: saved, draw: draw, raster: raster, norm: norm, base: base, preset: preset, sty: sty, defOf: defOf, drawn: drawn, ex: ex, JOIN: JOIN, load: load, loadFor: loadFor, fam: fam,
  FONTS: FONTS, FX: FX, PARTS: PARTS, ORD: ORD, SUBS: SUBS, PRE: PRE, G: G, setF: setF, XD: XD, clone: clone,
  /* يبني الوصل ويرجع صورته: {rc|kt, h, ys, bytes, plain} */
  preview: function(D, kind, o, items, soft){
   /* soft: mostra il disegno intero anche se qui si stampa con RawBT (che alleggerisce): ogni scelta si vede subito */
   var tr0 = DP.cfg.transport; if(soft && DP.limit()) DP.cfg.transport = 'app';
   var me = window.bpRcDesign, strict = window.__bpRcStrict, ck = DP.cfg.kitchen, role = null, r;
   draftOn = D; me.forced = 1; window.__bpRcStrict = 1;
   try{ role = localStorage.getItem('bp_print_role'); if(role) localStorage.removeItem('bp_print_role'); DP.cfg.kitchen = 1; window.__bpRcRole = DP.limit() ? '' : kind === 'k' ? 'kit' : 'rc';
    /* l'anteprima riparte dal livello trovato poco fa: con RawBT non rifa' tutti i tentativi a ogni tocco */
    window.__bpRcFrom = DP.limit() ? Math.max(0, (me._lv || 0) - 1) : 0; r = DP.orderDoc(o, items, false); var lv = function(){ return (r.rc && r.rc.bpLvl) || (r.kt && r.kt.bpLvl) || 0; };
    if(window.__bpRcFrom && lv() <= window.__bpRcFrom){ window.__bpRcFrom = 0; r = DP.orderDoc(o, items, false); } me._lv = lv(); }
   finally{ DP.cfg.transport = tr0; window.__bpRcFrom = 0; window.__bpRcRole = ''; draftOn = null; me.forced = 0; window.__bpRcStrict = strict; DP.cfg.kitchen = ck; if(role) localStorage.setItem('bp_print_role', role); }
   var lvl = (r.rc && r.rc.bpLvl) || (r.kt && r.kt.bpLvl) || 0, d = kind === 'k' ? r.kt : r.rc; if(!d) return null;
   var R = raster(d.buf, Number(DP.cfg.dots) || 576, d.bpMarks || []), used = (d._penB || 0) > 0;
   R.bytes = (r.rc ? r.rc.buf.length : 0) + (r.kt ? r.kt.buf.length : 0); R.wantImg = ['r', 'k'].some(function(k){ return Object.keys(D[k].st).some(function(q1){ return drawn(sty(D, k, q1)); }); }); R.used = used; R.lvl = lvl; R.doc = d; R.all = r; return R;
  }
 };
 [400, 4000].forEach(function(ms){ setTimeout(function(){ try{ saved(); if(omarOn()) loadFor(preset('omar')); }catch(e){} }, ms); });
 window.addEventListener('focus', function(){ try{ saved(); }catch(e){} });
})();
