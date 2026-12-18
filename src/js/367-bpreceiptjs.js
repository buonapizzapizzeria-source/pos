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
    im.onload = function(){ var w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, 1800 / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k);
     var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h);
     var u = c.toDataURL('image/jpeg', 0.85); res({url: u, b64: u.split(',')[1]}); };
    im.src = ev.target.result; };
   rd.readAsDataURL(file);
  });
 }
 var PROMPT = 'Sei un assistente contabile di una pizzeria. Leggi questo scontrino o fattura di acquisto (la foto può essere ruotata). Rispondi SOLO con JSON: {"store":"nome negozio","date":"YYYY-MM-DD oppure vuoto","total":numero,"lines":[{"name":"nome leggibile dell\'articolo in italiano (espandi le abbreviazioni)","qty":numero (confezioni o pezzi; per articoli venduti a peso: i kg),"unit":"pz|kg|lt","line_total":importo in euro della riga già moltiplicato per la quantità,"pack_g":numero oppure null (grammi o ml di UNA confezione SOLO se scritti sullo scontrino, es. 160 per «tonno 160g»)}]}. Include le righe di sconto con importo negativo. Ignora pagamento, resto, IVA, buoni pasto, dati fiscali. Decimali col punto.';
 function key(){ var k = ''; try{ k = (document.getElementById('geminiApiKey') || {}).value || ''; }catch(e){} return (k || ls('bp_gemini_key') || '').trim(); }
 function models(){ try{ if(typeof GEM_FALLBACK_MODELS !== 'undefined' && GEM_FALLBACK_MODELS.length) return GEM_FALLBACK_MODELS.slice(0, 3); }catch(e){} return ['gemini-flash-latest', 'gemini-2.5-flash']; }
 function parse(txt){
  var s = String(txt || '').trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  try{ return JSON.parse(s); }catch(e){}
  var a = s.indexOf('{'), b = s.lastIndexOf('}'); if(a >= 0 && b > a){ try{ return JSON.parse(s.slice(a, b + 1)); }catch(e){} } return null;
 }
 async function ask(b64){
  var k = key(); if(!k) throw new Error('Manca la chiave Gemini: inseriscila in ⚙️ AI (o attiva il proxy) e riprova.');
  var ms = models(), last = '';
  for(var i = 0; i < ms.length; i++){
   var resp, data;
   try{
    resp = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + ms[i] + ':generateContent?key=' + encodeURIComponent(k), {method: 'POST', headers: {'Content-Type': 'application/json'},
     body: JSON.stringify({contents: [{role: 'user', parts: [{text: PROMPT}, {inlineData: {mimeType: 'image/jpeg', data: b64}}]}], generationConfig: {responseMimeType: 'application/json', temperature: 0.1, maxOutputTokens: 4096}})});
    data = await resp.json();
   }catch(e){ last = e.message || 'Errore di rete'; continue; }
   if(data && data.error){ var er = typeof data.error === 'string' ? {message: data.error} : data.error; last = er.message || ('Errore ' + (er.code || resp.status)); if(Number(er.code || resp.status) === 401 || /api key/i.test(last)) throw new Error('Chiave Gemini non valida: ' + last); continue; }
   var parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
   var out = parts.filter(function(p){ return !p.thought && typeof p.text === 'string'; }).map(function(p){ return p.text; }).join('');
   var j = parse(out); if(j && Array.isArray(j.lines)) return j; last = 'Risposta non leggibile';
  }
  throw new Error(last || 'Lettura non riuscita');
 }
 /* ---------- anteprima ---------- */
 function mkRow(l){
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
  var h = '<option value="">— non collegare —</option>';
  inv().slice().sort(function(a, b){ return String(a.name).localeCompare(String(b.name), 'it'); }).forEach(function(i){ h += '<option value="' + X(String(i.id)) + '"' + (String(x.inv) === String(i.id) ? ' selected' : '') + '>' + (String(x.inv) === String(i.id) ? '⭐ ' : '') + X(i.name) + ' (' + X(i.unit) + ')</option>'; });
  return h + '<option value="new"' + (x.inv === 'new' ? ' selected' : '') + '>＋ Crea nuovo articolo «' + X(x.n) + '»</option>';
 }
 function cats(){ var set = {Bevande: 1}; try{ allMenu.forEach(function(m){ if(m.category && !/^(menu combo|bustine)$/i.test(m.category)) set[m.category] = 1; }); }catch(e){} return Object.keys(set); }
 function menuBlock(x){
  if(x.inv !== 'new' || num(x.g) > 0) return '';
  var h = '<label class="sc-mk"><input type="checkbox" data-f="mon"' + (x.menu ? ' checked' : '') + '> 🛒 Si vende: aggiungi anche al menu <small>(المخزون بينقص مع كل بيع)</small></label>';
  if(x.menu) h += '<div class="sc-g2"><label>Prezzo di vendita €<input data-f="mprice" type="number" inputmode="decimal" step="0.01" value="' + X(x.price) + '"></label><label>Categoria<select data-f="mcat">' + cats().map(function(c){ return '<option' + (c === x.cat ? ' selected' : '') + '>' + X(c) + '</option>'; }).join('') + '</select></label></div>';
  return h;
 }
 function sum(){ return R.rows.filter(function(x){ return x.keep; }).reduce(function(s, x){ return s + x.tot; }, 0); }
 function paint(){
  var o = document.getElementById(ID); if(!o) return; var bd = o.querySelector('.sc-bd'), top = bd.scrollTop, h = '';
  h += '<div class="sc-top"><b>' + X(R.store || 'Scontrino') + '</b><span>' + X(R.date || '') + '</span><span>Totale letto: <b>' + eur(num(R.total)) + '</b></span></div>';
  R.rows.forEach(function(x, i){
   if(!x.keep) return;
   var c = rowCalc(x), it = x.inv && x.inv !== 'new' ? invById(x.inv) : null, k = it ? ukey(it.unit) : (x.inv === 'new' && num(x.g) > 0 ? 'kg' : 'pz'), pp = c.q > 0 ? x.tot / c.q : 0;
   h += '<div class="sc-c" data-i="' + i + '"><div class="sc-r1"><input data-f="n" value="' + X(x.n) + '"><button type="button" class="sc-x" data-del="' + i + '" aria-label="Elimina">✕</button></div>' +
    '<div class="sc-g3"><label>Qtà<input data-f="q" type="number" inputmode="decimal" step="any" value="' + X(x.q) + '"></label><label>Totale riga €<input data-f="tot" type="number" inputmode="decimal" step="0.01" value="' + X(x.tot) + '"></label>' +
    (k !== 'pz' || x.inv === 'new' ? '<label>g/ml per confezione<input data-f="g" type="number" inputmode="decimal" step="any" placeholder="es. 160" value="' + X(x.g) + '"></label>' : '<span></span>') + '</div>' +
    '<select data-f="inv">' + opts(x) + '</select>' + menuBlock(x) +
    '<div class="sc-s ' + (c.need ? 'bad' : '') + '">' + (c.need ? '⚖️ Scrivi quanti grammi pesa una confezione' : '= ' + String(c.q).replace('.', ',') + ' ' + c.u + (pp ? ' · ' + eur(pp) + '/' + c.u : '')) + '</div></div>';
  });
  var tot = sum(), diff = num(R.total) > 0 ? Math.abs(tot - num(R.total)) : 0;
  h += '<div class="sc-sum ' + (diff > 0.05 ? 'warn' : 'ok') + '">Somma righe: <b>' + eur(tot) + '</b>' + (diff > 0.05 ? ' · diverso dallo scontrino (' + eur(num(R.total)) + '): controlla righe e sconti' : ' ✅') + '</div>';
  h += '<button type="button" class="sc-go" data-go="1">✅ Porta nel modulo acquisto</button><p class="sc-hint">Dopo, controlla e premi «Salva acquisto»: solo allora il magazzino cambia.</p>';
  bd.innerHTML = h; bd.scrollTop = top;
 }
 async function apply(btn){
  btn.disabled = true; btn.textContent = 'Preparo…';
  try{
   var api = window.bpInvApi, lines = [], madeMenu = 0;
   for(var i = 0; i < R.rows.length; i++){
    var x = R.rows[i]; if(!x.keep || !(x.tot || x.q)) continue;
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
   if(!bp36.fillScan({date: R.date, supplier: R.store, lines: lines})) throw new Error('Modulo acquisto non disponibile');
   close(); try{ bp36.flash('📷 Righe importate' + (madeMenu ? ' · ' + madeMenu + ' prodotti nuovi nel menu' : '') + ': controlla e salva'); }catch(e){}
  }catch(e){ btn.disabled = false; btn.textContent = '✅ Porta nel modulo acquisto'; alert('Errore: ' + (e && e.message || e)); }
 }
 /* ---------- interfaccia ---------- */
 function close(){ var o = document.getElementById(ID); if(o) o.remove(); document.body.style.overflow = ''; busy = false; }
 function shell(title){
  close(); var o = document.createElement('div'); o.id = ID; o.className = 'no-print'; o.setAttribute('data-noar', '1');
  o.innerHTML = '<div class="sc-box"><div class="sc-hd"><b>' + title + '</b><button type="button" class="sc-x2" data-close="1" aria-label="Chiudi">✕</button></div><div class="sc-bd"></div></div>';
  document.body.appendChild(o); document.body.style.overflow = 'hidden';
  o.addEventListener('click', function(e){
   if(e.target === o || e.target.closest('[data-close]')){ close(); return; }
   var d = e.target.closest('[data-del]'); if(d && R){ R.rows[Number(d.getAttribute('data-del'))].keep = false; paint(); return; }
   var g = e.target.closest('[data-go]'); if(g && R){ apply(g); }
  });
  o.addEventListener('input', function(e){
   var t = e.target, c = t.closest && t.closest('[data-i]'); if(!c || !R) return; var x = R.rows[Number(c.getAttribute('data-i'))], f = t.getAttribute('data-f');
   if(f === 'n') x.n = t.value; else if(f === 'q') x.q = num(t.value); else if(f === 'tot') x.tot = num(t.value); else if(f === 'g') x.g = t.value; else if(f === 'mprice') x.price = t.value;
   if(f !== 'n' && f !== 'mprice'){ var cc = rowCalc(x), s = c.querySelector('.sc-s'), pp = cc.q > 0 ? x.tot / cc.q : 0; if(s){ s.className = 'sc-s ' + (cc.need ? 'bad' : ''); s.textContent = cc.need ? '⚖️ Scrivi quanti grammi pesa una confezione' : '= ' + String(cc.q).replace('.', ',') + ' ' + cc.u + (pp ? ' · ' + eur(pp) + '/' + cc.u : ''); } var sm = o.querySelector('.sc-sum b'); if(sm) sm.textContent = eur(sum()); }
  });
  o.addEventListener('change', function(e){ var t = e.target, c = t.closest && t.closest('[data-i]'); if(!c || !R) return; var x = R.rows[Number(c.getAttribute('data-i'))], f = t.getAttribute('data-f'); if(f === 'inv'){ x.inv = t.value; paint(); } else if(f === 'mon'){ x.menu = t.checked; paint(); } else if(f === 'mcat'){ x.cat = t.value; } });
  return o;
 }
 async function run(file){
  if(busy) return; busy = true;
  var o = shell('📷 Scontrino'), bd = o.querySelector('.sc-bd');
  bd.innerHTML = '<div class="sc-wait"><div class="sc-spin"></div>Leggo lo scontrino…<br><small>qualche secondo</small></div>';
  try{
   var im = await compress(file), j = await ask(im.b64);
   try{ window.bpInvApi && await window.bpInvApi.reload(); }catch(e){}
   R = {store: String(j.store || '').trim(), date: /^\d{4}-\d{2}-\d{2}$/.test(String(j.date || '')) ? j.date : '', total: num(j.total), rows: (j.lines || []).filter(function(l){ return l && l.name; }).map(mkRow)};
   if(!R.rows.length) throw new Error('Non ho trovato righe leggibili: riprova con una foto più dritta e luminosa.');
   busy = false; paint();
  }catch(e){ busy = false; bd.innerHTML = '<div class="sc-wait">⚠️ ' + X(e && e.message || e) + '</div><button type="button" class="sc-go" data-close="1">Chiudi</button>'; }
 }
 function pick(){
  if(!isMgr()){ alert('Solo il responsabile'); return; }
  if(!window.bpInvApi || !window.bp36 || !bp36.fillScan){ alert('L’app si sta ancora caricando: riprova tra un attimo'); return; }
  var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.style.display = 'none'; document.body.appendChild(f);
  f.onchange = function(){ var file = f.files && f.files[0]; f.remove(); if(file) run(file); };
  f.click();
 }
 function mount(){
  if(ls('bp_receipt') === '0' || !isMgr()) return;
  var t = document.getElementById('purchasesTab'); if(t && !t.classList.contains('hidden') && !t.querySelector('#bpScanBtn')){ var b = document.createElement('button'); b.type = 'button'; b.id = 'bpScanBtn'; b.className = 'secondary'; b.innerHTML = '📷 Scansiona scontrino'; b.onclick = pick; t.insertBefore(b, t.firstChild); }
  var o = document.getElementById('bp36P'); if(o && !o.classList.contains('hidden')){ var bd = o.querySelector('.bp36-body'); if(bd && !bd.querySelector('#bpScanBtn2')){ var c = document.createElement('button'); c.type = 'button'; c.id = 'bpScanBtn2'; c.className = 'secondary'; c.innerHTML = '📷 Scansiona scontrino · مسح فاتورة'; c.onclick = pick; bd.insertBefore(c, bd.firstChild); } }
 }
 setInterval(function(){ try{ mount(); }catch(e){ console.warn('[bp] receipt', e); } }, 1200);
 window.bpReceipt = {pick: pick, match: match, run: run};
})();
