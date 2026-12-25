/* b38.271 · «📷 Scansiona scontrino» (solo responsabile): foto dello scontrino/fattura → righe lette da Gemini → abbinate agli articoli di magazzino → anteprima da controllare → righe nel modulo «Nuovo acquisto».
   Non salva nulla da solo: il magazzino cambia solo quando premi «Salva acquisto» come sempre. Gli articoli nuovi si creano solo dopo il tuo «Porta nel modulo».
   Usa la stessa chiave/proxy Gemini del resto dell'app (⚙️ AI). Stop: localStorage.bp_receipt='0'. */
(function(){
 if(window.__bpReceipt) return; window.__bpReceipt = 1;
 var ID = 'bpScanOv', R = null, busy = false;
 function ls(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
 function X(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
 function num(v){ var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; }
 function r(n, d){ var f = Math.pow(10, d); return Math.round(n * f) / f; }
 function eur(n){ return (Math.round(n * 100) / 100).toFixed(2).replace('.', ',') + ' €'; }
 function isMgr(){ try{ return BP_ROLE === 'manager'; }catch(e){ return false; } }
 function inv(){ try{ return window.bpInvApi ? window.bpInvApi.list() : []; }catch(e){ return []; } }
 function invById(id){ id = String(id); return inv().filter(function(x){ return String(x.id) === id; })[0] || null; }
 function nrm(s){ return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
 function toks(s){ return nrm(s).split(' ').filter(function(w){ return w.length > 2; }); }
 function ukey(u){ var s = nrm(u); return /^(kg|kilo|g|gr)$/.test(s) ? 'kg' : /^(l|lt|litri|litro|ml|cl)$/.test(s) ? 'lt' : 'pz'; }
 /* ---------- abbinamento ---------- */
 function match(name){
  try{ var m = bp36.invMatch(name); if(m) return m; }catch(e){}
  var tn = toks(name), best = null, bs = 0; if(!tn.length) return null;
  inv().forEach(function(x){
   var tx = toks(x.name); if(!tx.length) return;
   var hit = tx.filter(function(w){ return tn.some(function(v){ return v === w || (w.length >= 5 && (v.indexOf(w) === 0 || w.indexOf(v) === 0)); }); }).length;
   if(hit < tx.length) return; /* tutte le parole dell'articolo devono comparire nella riga */
   var sc = hit * 10 + tx.join('').length; if(sc > bs){ bs = sc; best = x; }
  });
  return best;
 }
 /* ---------- immagine + Gemini ---------- */
 function compress(file){
  return new Promise(function(res, rej){
   var rd = new FileReader(); rd.onerror = rej;
   rd.onload = function(ev){ var im = new Image(); im.onerror = function(){ rej(new Error('Immagine non leggibile')); };
    im.onload = function(){ var w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, 1400 / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k);
     var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h);
     var u = c.toDataURL('image/jpeg', 0.8); res({url: u, b64: u.split(',')[1]}); };
    im.src = ev.target.result; };
   rd.readAsDataURL(file);
  });
 }
 var PROMPT = 'Sei un assistente contabile di una pizzeria. Leggi questo scontrino o fattura di acquisto (la foto può essere ruotata). Rispondi SOLO con JSON: {"store":"nome negozio","date":"YYYY-MM-DD oppure vuoto","total":numero,"lines":[{"name":"nome leggibile dell\'articolo in italiano (espandi le abbreviazioni)","qty":numero (confezioni o pezzi; per articoli venduti a peso: i kg),"unit":"pz|kg|lt","line_total":importo in euro della riga già moltiplicato per la quantità,"pack_g":numero oppure null (grammi o ml di UNA confezione SOLO se scritti sullo scontrino, es. 160 per «tonno 160g»)}]}. Nelle righe con «Cad X Pz. N» sotto l’articolo: qty = N, line_total = il prezzo scritto a destra dell’articolo (NON ricalcolare). La data può essere GG-MM-AAAA. Include le righe di sconto con importo negativo. IVA: se i prezzi delle righe sono SENZA IVA (tipico delle fatture) aggiungi come ultima riga {"name":"IVA","qty":1,"unit":"pz","line_total":totale dell\'IVA in euro,"pack_g":null}; se i prezzi sono già IVA inclusa (tipico degli scontrini) NON aggiungere la riga IVA. Ignora pagamento, resto, buoni pasto, dati fiscali. Decimali col punto.';
 function key(){ var k = ''; try{ k = (document.getElementById('geminiApiKey') || {}).value || ''; }catch(e){} return (k || ls('bp_gemini_key') || '').trim(); }
 function models(){ try{ if(typeof GEM_FALLBACK_MODELS !== 'undefined' && GEM_FALLBACK_MODELS.length) return GEM_FALLBACK_MODELS.slice(); }catch(e){} return ['gemini-flash-latest', 'gemini-3.5-flash-lite']; }
 function parse(txt){
  var s = String(txt || '').trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  try{ return JSON.parse(s); }catch(e){}
  var a = s.indexOf('{'), b = s.lastIndexOf('}'); if(a >= 0 && b > a){ try{ return JSON.parse(s.slice(a, b + 1)); }catch(e){} } return null;
 }
 /* b38.294: سباق بين موديلات Gemini (الأول اللي يرجّع نتيجة صحيحة يكسب) بدل الجرّب واحد ورا التاني */
 function askOne(m, k, b64, sig){
  var gc = {responseMimeType: 'application/json', maxOutputTokens: 4096};
  gc.thinkingConfig = {thinkingLevel: /lite/.test(m) ? 'minimal' : 'low'}; /* b38.444 */
  return fetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent?key=' + encodeURIComponent(k), {method: 'POST', headers: {'Content-Type': 'application/json'}, signal: sig,
   body: JSON.stringify({contents: [{role: 'user', parts: [{text: PROMPT}, {inlineData: {mimeType: 'image/jpeg', data: b64}}]}], generationConfig: gc})})
   .then(function(r){ return r.json().then(function(d){ return {r: r, d: d}; }); })
   .then(function(x){
    var data = x.d;
    if(data && data.error){ var er = typeof data.error === 'string' ? {message: data.error} : data.error, msg = er.message || ('Errore ' + (er.code || x.r.status)); var e = new Error(msg); e.fatal = Number(er.code || x.r.status) === 401 || /api key/i.test(msg); throw e; }
    var parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
    var out = parts.filter(function(p){ return !p.thought && typeof p.text === 'string'; }).map(function(p){ return p.text; }).join('');
    var j = parse(out); if(j && Array.isArray(j.lines)) return j; throw new Error('Risposta non leggibile');
   });
 }
 function ask(b64){
  var k = key(); if(!k) return Promise.reject(new Error('Manca la chiave Gemini: inseriscila in ⚙️ AI (o attiva il proxy) e riprova.'));
  var base = models(), ms = base.concat(['gemini-flash-latest', 'gemini-flash-lite-latest']).filter(function(m, i, a){ return a.indexOf(m) === i; }).slice(0, 5);
  var ac = new AbortController(), delays = [0, 0, 1200, 2500, 4000];
  return new Promise(function(res, rej){
   var left = ms.length, last = '', done = false, tm = [];
   function fail(e){ if(done) return; last = (e && e.message) || last; if(e && e.fatal){ done = true; tm.forEach(clearTimeout); ac.abort(); rej(new Error('Chiave Gemini non valida: ' + last)); return; } if(--left <= 0){ done = true; rej(new Error(last || 'Lettura non riuscita')); } }
   ms.forEach(function(m, i){ tm.push(setTimeout(function(){ if(done) return; askOne(m, k, b64, ac.signal).then(function(j){ if(done) return; done = true; tm.forEach(clearTimeout); ac.abort(); res(j); }, fail); }, delays[i] || 0)); });
  });
 }
 /* ---------- anteprima ---------- */
 function isIva(l){ try{ return bp36.isIva(l); }catch(e){ return false; } }
 function mkRow(l){
  if(isIva({n: l.name})) return {iva: 1, n: 'IVA', q: 1, tot: num(l.line_total), g: '', inv: '', un: 'pz', keep: true, menu: false, price: '', cat: ''};
  var m = match(l.name), g = num(l.pack_g);
  return {n: String(l.name || '').trim(), q: num(l.qty) || 1, tot: num(l.line_total), g: g > 0 ? String(g) : '', inv: m ? String(m.id) : '', un: String(l.unit || 'pz').toLowerCase(), keep: true, menu: false, price: '', cat: 'Bevande'};
 }
 function rowCalc(x){
  var it = x.inv && x.inv !== 'new' ? invById(x.inv) : null, k = it ? ukey(it.unit) : (x.inv === 'new' ? (num(x.g) > 0 ? 'kg' : 'pz') : 'pz'), g = num(x.g);
  if(k !== 'pz' && g > 0) return {u: k === 'lt' ? 'lt' : 'kg', q: r(x.q * g / 1000, 3), need: false};
  if(k !== 'pz' && x.un === 'kg' && !(g > 0)) return {u: 'kg', q: x.q, need: false};
  if(k !== 'pz') return {u: k === 'lt' ? 'lt' : 'kg', q: x.q, need: true};
  return {u: 'pz', q: x.q, need: false};
 }
 function opts(x){
  var h = '<option value="">— ' + bpL('non collegare', 'من غير ربط') + ' —</option>';
  inv().slice().sort(function(a, b){ return String(a.name).localeCompare(String(b.name), 'it'); }).forEach(function(i){ h += '<option value="' + X(String(i.id)) + '"' + (String(x.inv) === String(i.id) ? ' selected' : '') + '>' + (String(x.inv) === String(i.id) ? '⭐ ' : '') + X(i.name) + ' (' + X(i.unit) + ')</option>'; });
  return h + '<option value="new"' + (x.inv === 'new' ? ' selected' : '') + '>＋ ' + bpL('Crea nuovo articolo', 'صنف جديد') + ' «' + X(x.n) + '»</option>';
 }
 function cats(){ var set = {Bevande: 1}; try{ allMenu.forEach(function(m){ if(m.category && !/^(menu combo|bustine)$/i.test(m.category)) set[m.category] = 1; }); }catch(e){} return Object.keys(set); }
 function menuBlock(x){
  if(x.inv !== 'new' || num(x.g) > 0) return '';
  var h = '<label class="sc-mk"><input type="checkbox" data-f="mon"' + (x.menu ? ' checked' : '') + '> 🛒 ' + bpL('Si vende: aggiungi anche al menu', 'بيتباع: ضيفه للمنيو كمان') + '</label>';
  if(x.menu) h += '<div class="sc-g2"><label>' + bpL('Prezzo di vendita €', 'سعر البيع €') + '<input data-f="mprice" type="number" inputmode="decimal" step="0.01" value="' + X(x.price) + '"></label><label>' + bpL('Categoria', 'القسم') + '<select data-f="mcat">' + cats().map(function(c){ return '<option' + (c === x.cat ? ' selected' : '') + '>' + X(c) + '</option>'; }).join('') + '</select></label></div>';
  return h;
 }
 var MODE = '', PAY = 'cassa';
 function sum(){ return R.rows.filter(function(x){ return x.keep; }).reduce(function(s, x){ return s + x.tot; }, 0); }
 function paint(){
  var o = document.getElementById(ID); if(!o) return; var bd = o.querySelector('.sc-bd'), top = bd.scrollTop, h = '';
  h += '<div class="sc-top"><b>' + X(R.store || bpL('Scontrino', 'فاتورة')) + '</b><span class="t" dir="ltr">' + eur(num(R.total)) + '</span><span>' + X(R.date ? R.date.split('-').reverse().join('/') : '') + (R.date ? ' · ' : '') + R.rows.filter(function(x){ return x.keep; }).length + ' ' + bpL('righe', 'سطر') + '</span></div>';
  R.rows.forEach(function(x, i){
   if(!x.keep) return; if(x.open == null) x.open = !x.iva && needsInfo(x); /* b38.516: الواضح سطر واحد، واللي ناقصه حاجة مفتوح */
   if(!x.open){ var c0 = rowCalc(x), i0 = !x.iva && x.inv && x.inv !== 'new' ? invById(x.inv) : null; h += '<button type="button" class="sc-ok" data-op="' + i + '"><i>✓</i><span><b><bdi>' + X(x.n) + '</bdi></b><small>' + (x.iva ? bpL('Non entra in magazzino', 'مش بتدخل المخزون') : (i0 && nrm(i0.name) !== nrm(x.n) ? '→ <bdi>' + X(i0.name) + '</bdi> · ' : '') + '<bdi>' + String(c0.q).replace('.', ',') + ' ' + c0.u + (c0.q > 0 ? ' · ' + eur(x.tot / c0.q) + '/' + c0.u : '') + '</bdi>') + '</small></span><u><bdi dir="ltr">' + eur(x.tot) + '</bdi></u></button>'; return; }
   if(x.iva){ h += '<div class="sc-c" data-i="' + i + '"><div class="sc-r1"><b style="flex:1">🧾 IVA</b><button type="button" class="sc-x" data-del="' + i + '" aria-label="Elimina">✕</button></div><div class="sc-g3"><label>€<input data-f="tot" type="number" inputmode="decimal" step="0.01" value="' + X(x.tot) + '"></label></div><div class="sc-s">' + bpL('Si somma al totale, non entra in magazzino', 'بتتجمع على الإجمالي ومش بتدخل المخزون') + '</div></div>'; return; }
   var c = rowCalc(x), it = x.inv && x.inv !== 'new' ? invById(x.inv) : null, k = it ? ukey(it.unit) : (x.inv === 'new' && num(x.g) > 0 ? 'kg' : 'pz'), pp = c.q > 0 ? x.tot / c.q : 0;
   h += '<div class="sc-c' + (needsInfo(x) ? ' nd' : '') + '" data-i="' + i + '"><div class="sc-r1"><input data-f="n" value="' + X(x.n) + '"><button type="button" class="sc-x" data-del="' + i + '" aria-label="Elimina">✕</button></div>' +
    '<div class="sc-g3"><label>' + bpL('Qtà', 'الكمية') + '<input data-f="q" type="number" inputmode="decimal" step="any" value="' + X(x.q) + '"></label><label>' + bpL('Totale riga €', 'إجمالي السطر €') + '<input data-f="tot" type="number" inputmode="decimal" step="0.01" value="' + X(x.tot) + '"></label>' +
    (k !== 'pz' || x.inv === 'new' ? '<label>' + bpL('g/ml per confezione', 'جرام/مل للعبوة') + '<input data-f="g" type="number" inputmode="decimal" step="any" placeholder="es. 160" value="' + X(x.g) + '"></label>' : '<span></span>') + '</div>' +
    '<select data-f="inv">' + opts(x) + '</select>' + menuBlock(x) + '<button type="button" class="sc-cmp" data-cmp="' + i + '">🧮 ' + bpL('Completa · calcolatrice', 'كمّل البيانات · حاسبة') + (needsInfo(x) ? ' ⚠️' : '') + '</button>' +
    '<div class="sc-s ' + (c.need ? 'bad' : '') + '">' + (c.need ? '⚖️ ' + bpL('Scrivi quanti grammi pesa una confezione', 'اكتب العبوة وزنها كام جرام') : '= ' + String(c.q).replace('.', ',') + ' ' + c.u + (pp ? ' · ' + eur(pp) + '/' + c.u : '')) + '</div></div>';
  });
  var tot = sum(), diff = num(R.total) > 0 ? Math.abs(tot - num(R.total)) : 0;
  h += '<div class="sc-sum ' + (diff > 0.05 ? 'warn' : 'ok') + '">' + bpL('Somma righe: ', 'مجموع السطور: ') + '<b>' + eur(tot) + '</b>' + (diff > 0.05 ? ' · ' + bpL('diverso dallo scontrino: controlla righe e sconti', 'مختلف عن الفاتورة: راجع السطور والخصم') : ' ✅') + '</div>';
  var gap = r(num(R.total) - tot, 2); if(gap > 0.05) h += '<button type="button" class="sc-cmp" data-gap="' + gap + '">🧾 ' + bpL('La differenza è IVA: aggiungi ', 'الفرق ده IVA: ضيفه ') + eur(gap) + '</button>';
  if(MODE === 'cash'){
   h += '<div class="sc-pay"><b>' + bpL('Come l’hai pagato?', 'دفعتها منين؟') + '</b><div>' + [['cassa', '💵 ' + bpL('Dalla cassa', 'من الكاسا')], ['carta', '💳 ' + bpL('Carta', 'بطاقة')], ['tasca', '👤 ' + bpL('Dalla tasca', 'من جيبي')], ['credito', '🕓 ' + bpL('Da pagare', 'لسه ما اتدفعتش')]].map(function(p){ return '<button type="button" data-pay="' + p[0] + '" class="' + (PAY === p[0] ? 'on' : '') + '">' + p[1] + '</button>'; }).join('') + '</div></div>';
   h += '<button type="button" class="sc-go" data-go="1">✅ ' + bpL('Salva acquisto', 'احفظ المشتريات') + '</button><p class="sc-hint">' + bpL('Aggiorna il magazzino e, se paghi dalla cassa, segna l’uscita in cassa.', 'بيزوّد المخزون، ولو دفعت من الكاسا بيسجّلها خارج منها.') + '</p>';
  } else h += '<button type="button" class="sc-go" data-go="1">✅ ' + bpL('Porta nel modulo acquisto', 'انقلها لصفحة المشتريات') + '</button><p class="sc-hint">' + bpL('Dopo, controlla e premi «Salva acquisto»: solo allora il magazzino cambia.', 'بعدها راجع ودوس «احفظ»، وساعتها بس المخزون يتغيّر.') + '</p>';
  bd.innerHTML = h; bd.scrollTop = top;
 }

 /* ---------- b38.275: scheda «Completa articolo» (calcolatrice confezioni + collegamento + menu) ---------- */
 function needsInfo(x){
  if(!x.keep || x.iva || !(x.tot || x.q)) return false;
  if(!x.inv || x.inv === 'new') return true;
  if(rowCalc(x).need) return true;
  if(x.menu && !(num(x.price) > 0)) return true;
  return false;
 }
 function sheet(x, idx, total){
  return new Promise(function(res){
   var old = document.getElementById('bpScanSheet'); if(old) old.remove();
   var el = document.createElement('div'); el.id = 'bpScanSheet'; el.className = 'no-print'; el.setAttribute('data-noar', '1'); el.dir = bpL('ltr', 'rtl');
   document.body.appendChild(el);
   function calcTxt(){
    var c = rowCalc(x), pp = c.q > 0 ? x.tot / c.q : 0;
    return c.need ? '⚖️ ' + bpL('Scrivi quanti grammi/ml pesa una confezione', 'اكتب العبوة وزنها كام جرام أو مل') : '= <b>' + String(c.q).replace('.', ',') + ' ' + c.u + '</b>' + (pp ? ' · ' + eur(pp) + ' / ' + c.u : '');
   }
   function draw(){
    var it = x.inv && x.inv !== 'new' ? invById(x.inv) : null, k = it ? ukey(it.unit) : (x.inv === 'new' ? (num(x.g) > 0 || x.asW ? 'kg' : 'pz') : 'pz');
    var weight = k !== 'pz' || x.inv === 'new' && x.asW;
    var h = '<div class="ss-box"><div class="ss-hd"><b>🧮 ' + X(x.n || 'Articolo') + '</b><small>' + (idx + 1) + ' / ' + total + '</small></div>' +
     '<label>' + bpL('Nome', 'الاسم') + '<input data-s="n" value="' + X(x.n) + '"></label>' +
     '<label>' + bpL('Collega a', 'اربطه بـ') + '<select data-s="inv">' + opts(x) + '</select></label>';
    if(x.inv === 'new') h += '<div class="ss-u"><button type="button" data-w="0" class="' + (weight ? '' : 'on') + '">🔢 ' + bpL('A pezzi', 'بالقطعة') + '</button><button type="button" data-w="1" class="' + (weight ? 'on' : '') + '">⚖️ ' + bpL('A peso / litri', 'بالوزن / اللتر') + '</button></div>';
    h += '<div class="ss-g">' + '<label>' + (weight ? bpL('N° confezioni', 'عدد العبوات') : bpL('Quantità', 'الكمية')) + '<input data-s="q" type="number" inputmode="decimal" step="any" value="' + X(x.q) + '"></label>' +
     (weight ? '<label>' + bpL('g / ml per confezione', 'جرام / مل للعبوة') + '<input data-s="g" type="number" inputmode="decimal" step="any" placeholder="es. 750" value="' + X(x.g) + '"></label>' : '') +
     '<label>' + bpL('Prezzo totale €', 'السعر كله €') + '<input data-s="tot" type="number" inputmode="decimal" step="0.01" value="' + X(x.tot) + '"></label></div>' +
     '<div class="ss-r" id="ssR">' + (weight || it ? calcTxt() : (x.q > 0 ? '= ' + String(x.q).replace('.', ',') + ' pz · ' + eur(x.tot / x.q) + ' / pz' : '')) + '</div>';
    if(x.inv === 'new' && !weight){
     h += '<label class="ss-mk"><input type="checkbox" data-s="mon"' + (x.menu ? ' checked' : '') + '> 🛒 ' + bpL('Si vende: aggiungi al menu', 'بيتباع: ضيفه للمنيو') + '</label>';
     if(x.menu) h += '<div class="ss-g"><label>' + bpL('Prezzo di vendita €', 'سعر البيع €') + '<input data-s="price" type="number" inputmode="decimal" step="0.01" value="' + X(x.price) + '"></label><label>' + bpL('Categoria', 'القسم') + '<select data-s="cat">' + cats().map(function(c){ return '<option' + (c === x.cat ? ' selected' : '') + '>' + X(c) + '</option>'; }).join('') + '</select></label></div>';
    }
    h += '<button type="button" class="ss-ok" data-ok="1">✅ ' + bpL('Fatto, avanti', 'تمام، اللي بعده') + '</button><button type="button" class="ss-no" data-skip="1">' + bpL('Salta', 'عدّيه زي ما هو') + '</button></div>';
    el.innerHTML = h;
   }
   draw();
   function live(){ var r0 = el.querySelector('#ssR'); if(r0 && x.inv && (x.inv !== 'new' || num(x.g) > 0 || x.asW)) r0.innerHTML = calcTxt(); }
   el.addEventListener('input', function(e){ var t = e.target, f = t.getAttribute && t.getAttribute('data-s'); if(!f) return; if(f === 'n') x.n = t.value; else if(f === 'q') x.q = num(t.value); else if(f === 'tot') x.tot = num(t.value); else if(f === 'g') x.g = t.value; else if(f === 'price') x.price = t.value; live(); });
   el.addEventListener('change', function(e){ var t = e.target, f = t.getAttribute && t.getAttribute('data-s'); if(f === 'inv'){ x.inv = t.value; if(t.value !== 'new') x.asW = false; draw(); } else if(f === 'mon'){ x.menu = t.checked; draw(); } else if(f === 'cat'){ x.cat = t.value; } });
   el.addEventListener('click', function(e){
    var w = e.target.closest('[data-w]'); if(w){ x.asW = w.getAttribute('data-w') === '1'; if(!x.asW) x.g = ''; draw(); return; }
    if(e.target.closest('[data-ok]')){
     if(x.menu && !(num(x.price) > 0)){ var pi = el.querySelector('[data-s=price]'); if(pi) pi.focus(); return; }
     el.remove(); res(true);
    } else if(e.target.closest('[data-skip]')){ el.remove(); res(true); }
   });
  });
 }
 async function completeAll(only){
  var list = only != null ? [only] : R.rows.map(function(x, i){ return i; }).filter(function(i){ return needsInfo(R.rows[i]); });
  for(var n = 0; n < list.length; n++){ await sheet(R.rows[list[n]], n, list.length); }
  paint();
 }
 async function apply(btn){
  try{ await completeAll(); }catch(e){ console.warn('[bp] sheet', e); }
  btn.disabled = true; btn.textContent = bpL('Preparo…', 'بجهّز…');
  try{
   var api = window.bpInvApi, lines = [], madeMenu = 0;
   for(var i = 0; i < R.rows.length; i++){
    var x = R.rows[i]; if(!x.keep || !(x.tot || x.q)) continue;
    if(x.iva){ lines.push({n: 'IVA', q: '1', u: 'pz', p: String(x.tot), inv: '', iva: 1}); continue; }
    var id = x.inv && x.inv !== 'new' ? x.inv : null;
    if(x.inv === 'new'){ var un = num(x.g) > 0 ? 'kg' : 'Pz'; id = await api.create(x.n, un, 0, 0); if(!id) throw new Error('Impossibile creare «' + x.n + '»'); x.inv = String(id); }
    if(x.menu && x.wasNew !== false && x.inv && num(x.g) <= 0){
     if(!(num(x.price) > 0)) throw new Error('Scrivi il prezzo di vendita di «' + x.n + '»');
     var rows = bpWithIds([{name: x.n, category: x.cat || 'Bevande', description: '', price_normal: num(x.price), active: true}]), ins = await sb.from('menu').insert(rows);
     if(ins.error) throw new Error('Menu: ' + ins.error.message);
     var cfgx = bp36.cfg(); cfgx.recipes = cfgx.recipes || {}; cfgx.recipes[rows[0].id + '|Normale'] = {lines: [{inv: isNaN(Number(id)) ? id : Number(id), a: 1, u: 'pz'}]}; madeMenu++;
    }
    if(id){ try{ if(nrm(x.n) !== nrm((invById(id) || {}).name)) bp36.setAlias(x.n, id); }catch(e){} }
    var c = rowCalc(x), q = c.q, p = q > 0 ? r(x.tot / q, 4) : 0;
    lines.push({n: id ? ((invById(id) || {}).name || x.n) : x.n, q: String(q), u: c.u, p: String(p), inv: id ? (isNaN(Number(id)) ? id : Number(id)) : null});
   }
   if(madeMenu){ try{ bp36.saveCfg(); }catch(e){} try{ await loadMenu(); }catch(e){} }
   try{ await api.reload(); }catch(e){}
   if(MODE === 'cash'){
    if(!bp36.saveScan) throw new Error('Acquisti non disponibili');
    var sv = await bp36.saveScan({date: R.date, supplier: R.store, lines: lines, total: num(R.total) > 0 && Math.abs(sum() - num(R.total)) < 0.5 ? num(R.total) : 0, pay: PAY, note: 'da scontrino'});
    close(); if(!sv) alert('Solo il responsabile'); return;
   }
   if(!bp36.fillScan({date: R.date, supplier: R.store, lines: lines})) throw new Error('Modulo acquisto non disponibile');
   close(); try{ bp36.flash('📷 Righe importate' + (madeMenu ? ' · ' + madeMenu + ' prodotti nuovi nel menu' : '') + ': controlla e salva'); }catch(e){}
  }catch(e){ btn.disabled = false; btn.textContent = '✅ ' + bpL('Riprova', 'جرّب تاني'); alert('Errore: ' + (e && e.message || e)); }
 }
 /* ---------- interfaccia ---------- */
 function close(){ var o = document.getElementById(ID); if(o) o.remove(); document.body.style.overflow = ''; busy = false; }
 function shell(title){
  close(); var o = document.createElement('div'); o.id = ID; o.className = 'no-print'; o.setAttribute('data-noar', '1'); o.dir = bpL('ltr', 'rtl');
  o.innerHTML = '<div class="sc-box"><div class="sc-hd"><b>' + title + '</b><button type="button" class="sc-x2" data-close="1" aria-label="Chiudi">✕</button></div><div class="sc-bd"></div></div>';
  document.body.appendChild(o); document.body.style.overflow = 'hidden';
  o.addEventListener('click', function(e){
   if(e.target === o || e.target.closest('[data-close]')){ close(); return; }
   var cb = e.target.closest('[data-cmp]'); if(cb && R){ completeAll(Number(cb.getAttribute('data-cmp'))); return; }
   var gp = e.target.closest('[data-gap]'); if(gp && R){ R.rows.push(mkRow({name: 'IVA', line_total: gp.getAttribute('data-gap')})); paint(); return; }
   var op = e.target.closest('[data-op]'); if(op && R){ R.rows[Number(op.getAttribute('data-op'))].open = true; paint(); return; }
   var d = e.target.closest('[data-del]'); if(d && R){ R.rows[Number(d.getAttribute('data-del'))].keep = false; paint(); return; }
   var pb = e.target.closest('[data-pay]'); if(pb){ PAY = pb.getAttribute('data-pay'); paint(); return; }
   var g = e.target.closest('[data-go]'); if(g && R){ apply(g); }
  });
  o.addEventListener('input', function(e){
   var t = e.target, c = t.closest && t.closest('[data-i]'); if(!c || !R) return; var x = R.rows[Number(c.getAttribute('data-i'))], f = t.getAttribute('data-f');
   if(f === 'n') x.n = t.value; else if(f === 'q') x.q = num(t.value); else if(f === 'tot') x.tot = num(t.value); else if(f === 'g') x.g = t.value; else if(f === 'mprice') x.price = t.value;
   if(f !== 'n' && f !== 'mprice'){ var cc = rowCalc(x), s = c.querySelector('.sc-s'), pp = cc.q > 0 ? x.tot / cc.q : 0; if(s){ s.className = 'sc-s ' + (cc.need ? 'bad' : ''); s.textContent = cc.need ? '⚖️ ' + bpL('Scrivi quanti grammi pesa una confezione', 'اكتب العبوة وزنها كام جرام') : '= ' + String(cc.q).replace('.', ',') + ' ' + cc.u + (pp ? ' · ' + eur(pp) + '/' + cc.u : ''); } var sm = o.querySelector('.sc-sum b'); if(sm) sm.textContent = eur(sum()); }
  });
  o.addEventListener('change', function(e){ var t = e.target, c = t.closest && t.closest('[data-i]'); if(!c || !R) return; var x = R.rows[Number(c.getAttribute('data-i'))], f = t.getAttribute('data-f'); if(f === 'inv'){ x.inv = t.value; paint(); } else if(f === 'mon'){ x.menu = t.checked; paint(); } else if(f === 'mcat'){ x.cat = t.value; } });
  return o;
 }
 async function run(file){
  if(busy) return; busy = true;
  var o = shell('📷 ' + bpL('Scontrino', 'الفاتورة')), bd = o.querySelector('.sc-bd');
  bd.innerHTML = '<div class="sc-wait"><div class="sc-spin"></div>' + bpL('Leggo lo scontrino…', 'بقرا الفاتورة…') + '<br><small>' + bpL('qualche secondo', 'ثواني') + '</small></div>';
  try{
   var im = await compress(file), j = await ask(im.b64);
   try{ window.bpInvApi && await window.bpInvApi.reload(); }catch(e){}
   R = {store: String(j.store || '').trim(), date: /^\d{4}-\d{2}-\d{2}$/.test(String(j.date || '')) ? j.date : '', total: num(j.total), rows: (j.lines || []).filter(function(l){ return l && l.name; }).map(mkRow)};
   if(!R.rows.length) throw new Error(bpL('Non ho trovato righe leggibili: riprova con una foto più dritta e luminosa.', 'ما لقيتش سطور مقروءة: صوّرها تاني معدولة وفي نور.'));
   busy = false; paint();
  }catch(e){ busy = false; bd.innerHTML = '<div class="sc-wait">⚠️ ' + X(e && e.message || e) + '</div><button type="button" class="sc-go" data-close="1">Chiudi</button>'; }
 }
 function pick(mode){ MODE = mode === 'cash' ? 'cash' : '';
  if(!isMgr()){ alert('Solo il responsabile'); return; }
  if(!window.bpInvApi || !window.bp36 || !bp36.fillScan){ alert('L’app si sta ancora caricando: riprova tra un attimo'); return; }
  var old = document.getElementById('bpScanSrc'); if(old) old.remove();
  var sh = document.createElement('div'); sh.id = 'bpScanSrc'; sh.className = 'no-print';
  sh.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#0008;display:flex;align-items:flex-end;justify-content:center';
  var bx = 'display:block;width:100%;min-height:60px;margin:0 0 10px;border:0;border-radius:16px;font-size:19px;font-weight:800;';
  sh.innerHTML = '<div style="width:100%;max-width:520px;background:#fffaf0;border-radius:22px 22px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px))">' +
   '<button type="button" data-s="cam" style="' + bx + 'background:#5b3fd6;color:#fff">📷 ' + (window.bpL ? bpL('Scatta foto', 'صوّر بالكاميرا') : 'Scatta foto') + '</button>' +
   '<button type="button" data-s="gal" style="' + bx + 'background:#1f7a5c;color:#fff">🖼️ ' + (window.bpL ? bpL('Scegli dalla galleria', 'من المعرض أو الواتساب') : 'Scegli dalla galleria') + '</button>' +
   '<button type="button" data-s="x" style="' + bx + 'background:#eee;color:#333;min-height:48px;font-size:16px;margin-bottom:0">Annulla · إلغاء</button></div>';
  document.body.appendChild(sh);
  sh.addEventListener('click', function(e){
   var b = e.target.closest && e.target.closest('[data-s]'), src = b ? b.getAttribute('data-s') : (e.target === sh ? 'x' : null); if(!src) return;
   sh.remove(); if(src === 'x') return;
   var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; if(src === 'cam') f.setAttribute('capture', 'environment'); f.style.display = 'none'; document.body.appendChild(f);
   f.onchange = function(){ var file = f.files && f.files[0]; f.remove(); if(file) run(file); };
   f.click();
  });
 }
 function mount(){
  if(ls('bp_receipt') === '0' || !isMgr()) return;
  var t = document.getElementById('purchasesTab'); if(t && !t.classList.contains('hidden') && !t.querySelector('#bpScanBtn')){ var b = document.createElement('button'); b.type = 'button'; b.id = 'bpScanBtn'; b.className = 'secondary'; b.innerHTML = '📷 ' + bpL('Scansiona scontrino', 'صوّر الفاتورة'); b.onclick = pick; t.insertBefore(b, t.firstChild); }
  var cm = document.getElementById('csMovesPanel'); if(cm && cm.offsetParent !== null && !cm.querySelector('#bpScanBtn3')){ var d3 = document.createElement('button'); d3.type = 'button'; d3.id = 'bpScanBtn3'; d3.className = 'bp-scan-cash'; d3.innerHTML = '📷 ' + bpL('Scansiona scontrino', 'صوّر الفاتورة'); d3.onclick = function(){ pick('cash'); }; var sg = cm.querySelector('.ux-seg'); if(sg) sg.after(d3); else cm.insertBefore(d3, cm.firstChild); }
  var o = document.getElementById('bp36P'); if(o && !o.classList.contains('hidden')){ var bd = o.querySelector('.bp36-body'); if(bd && !bd.querySelector('#bpScanBtn2')){ var c = document.createElement('button'); c.type = 'button'; c.id = 'bpScanBtn2'; c.className = 'secondary'; c.innerHTML = '📷 ' + bpL('Scansiona scontrino', 'صوّر الفاتورة'); c.onclick = pick; bd.insertBefore(c, bd.firstChild); } }
 }
 setInterval(function(){ try{ mount(); }catch(e){ console.warn('[bp] receipt', e); } }, 1200);
 window.bpReceipt = {show: function(j, mode){ MODE = mode || ''; shell('📷 ' + bpL('Scontrino', 'الفاتورة')); R = {store: j.store || '', date: j.date || '', total: num(j.total), rows: j.lines.map(mkRow)}; paint(); }, pick: pick, match: match, run: run};
})();
