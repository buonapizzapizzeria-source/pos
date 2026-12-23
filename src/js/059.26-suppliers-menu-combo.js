function menuTerms(){
 var map = {};
 function add(t){ t = String(t || '').trim(); if(t.length < 2) return; var k = canon(t); if(k && !map[k]) map[k] = t; }
 (allMenu || []).forEach(function(p){ add(p.name); add(p.category); parseIngredients(p.description).forEach(add); });
 S(function(){ getAllKnownIngredients().forEach(add); });
 return Object.keys(map).map(function(k){ return map[k]; }).sort(function(a, b){ return a.localeCompare(b); });
}
function trOf(t){ var r = ''; S(function(){ r = BPAR.tr(t); }); return r; }
function needsTr(t){ var r = trOf(t); return /[A-Za-zÀ-ÿ]{3,}/.test(r.replace(/[()]/g, ' ')); }
function drawTr(){
 var o = $('#bp58Tr'); if(!o || !o.classList.contains('on')) return;
 var q = ($('#bp58TrQ').value || '').toLowerCase(), only = $('#bp58TrOnly').checked, terms = menuTerms(), todo = 0, h = '';
 terms.forEach(function(t){
 var nt = needsTr(t); if(nt) todo++;
 if(only && !nt) return; if(q && t.toLowerCase().indexOf(q) < 0) return;
 var cur = nt ? '' : trOf(t);
 h += '<div class="bp58-tr' + (nt ? ' todo' : '') + '"><span data-noar>' + X(t) + '</span><input type="text" data-t="' + X(t) + '" value="' + X(cur) + '" placeholder="الترجمة بالعربي..." data-noar></div>';
 });
 $('#bp58TrList').innerHTML = h || '<div class="bp58-note">Niente da mostrare.</div>';
 $('#bp58TrN').textContent = todo ? '⚠️ ' + todo + ' da tradurre' : '✅ Tutto tradotto';
}
function openTr(){
 var o = mkOv('bp58Tr');
 if(!o.firstChild){
 o.innerHTML = '<div class="bp58-sh"><div class="bp58-h"><b>🌐 Traduzioni menu</b><button type="button" data-x>✕</button></div>' +
 '<div id="bp58TrN" class="bp58-sec"></div><input id="bp58TrQ" type="search" placeholder="🔍 Cerca..." autocomplete="off">' +
 '<label class="bp58-note"><input id="bp58TrOnly" type="checkbox"> Solo da tradurre</label>' +
 '<div id="bp58TrList" style="overflow:auto"></div></div>';
 $('#bp58TrQ', o).oninput = drawTr; $('#bp58TrOnly', o).onchange = drawTr;
 o.onclick = function(e){ var b = e.target.closest('button'); if(e.target === o || (b && b.hasAttribute('data-x'))) o.classList.remove('on'); };
 o.addEventListener('change', function(e){
 var i = e.target; if(!i || !i.getAttribute || !i.getAttribute('data-t')) return;
 var t = i.getAttribute('data-t'), v = i.value.trim();
 if(v){ TR[t.toLowerCase()] = v; } else { delete TR[t.toLowerCase()]; }
 pushTR(); if(v) S(function(){ var m = {}; m[t] = v; BPAR.add(m); });
 setTimeout(drawTr, 50);
 });
 }
 o.classList.add('on'); drawTr();
}
function mountTrBtn(){
 var _o = $('#bp58TrBtn'); if(_o) _o.remove(); return;
 if($('#bp58TrBtn')) return;
 var s = $('#adminSort'); if(!s || !s.parentNode) return;
 var b = document.createElement('button'); b.type = 'button'; b.id = 'bp58TrBtn'; b.textContent = '🌐 Traduzioni menu'; b.onclick = openTr;
 s.parentNode.appendChild(b);
}

/* ---------- avvio ---------- */
loadInit();
function loadInit(){
 applyTR();
 bpSlow2(function(){ if(!document.hidden){ S(mountTrBtn); S(function(){ var b = $('#b52OutN'); if(b){ var n = offList().length; var t = n ? '(' + n + ')' : ''; if(b.textContent !== t) b.textContent = t; } }); } }, 700);
 var tries = 0, iv = setInterval(function(){ tries++; if(haveSb()){ clearInterval(iv); pull(); pullTR(); } else if(tries > 40) clearInterval(iv); }, 1500);
 setInterval(function(){ if(!document.hidden && !sheetOpen){ pull(); pullTR(); } }, 60000);
 document.addEventListener('visibilitychange', function(){ if(!document.hidden){ pull(); pullTR(); } });
}
})()}catch(e){ console.error('[bp] v58', e); }

/* --- bpV59 --- */

/* ===== v59 · Acquisti: Fornitori (catalogo A→Z per categoria) + Contenitori (Vaschette / Le scatole) + regole di consumo ===== */
(function(){ try{
if(window.bpV59) return; window.bpV59 = true;
var RK = 'bp59_rules_v1', mode = 'sup', rules = {}, draft = null, tabEl = null, obs = null, lastSig = '';
var GROUPS = [['Vaschette', '🥡', 'علب'], ['Le scatole', '📦', 'كراتين']];
var DEF = [['Vaschetta piccola', 'Vaschette'], ['Vaschetta grande', 'Vaschette'], ['Donner box', 'Vaschette'], ['Scatola pizza normale coperta', 'Le scatole'], ['Scatola pizza normale scoperta', 'Le scatole'], ['Scatola calzone', 'Le scatole'], ['Scatola pizza maxi', 'Le scatole']];
function $(s, r){ return (r || document).querySelector(s); }
function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
function E(s){ return esc(s); }
function num(v){ var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) ? 0 : n; }
function fq(n){ return String(Math.round(n * 1000) / 1000).replace('.', ','); }
function B(){ return window.bp36 || null; }
function isMgr(){ try{ var m = BP_ROLE === 'manager'; return window.bpCan ? window.bpCan('purchases','edit', m) : m; }catch(e){ return false; } }
function hasSb(){ try{ return typeof sb !== 'undefined' && !!sb; }catch(e){ return false; } }
function flash(m, bad){ var b = B(); if(b && b.flash) b.flash(m, bad); else alert(m); }
function jget(k, d){ try{ var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }catch(e){ return d; } }
function jset(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function today(){ var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function invAll(){ try{ return window.bpInvApi ? window.bpInvApi.list() : []; }catch(e){ return []; } }
function isCont(x){ return String(x.kind || '') === 'contenitore'; }
function byName(a, b){ return String(a.name).localeCompare(String(b.name), 'it'); }
function unitU(u){ u = String(u || '').toLowerCase().replace(/\./g, '').trim(); if(/^(kg|kilo)/.test(u)) return 'kg'; if(u === 'g' || /^gr/.test(u)) return 'g'; if(/^(l|lt|litri|litro)$/.test(u)) return 'lt'; return 'pz'; }
function menuAll(){ try{ return allMenu || []; }catch(e){ return []; } }
rules = jget(RK, {});

var st = document.createElement('style');
st.textContent = '.b59-seg{display:flex;gap:6px;margin:6px 0}.b59-seg button{flex:1;min-height:46px;border-radius:12px;background:var(--bp-soft,#f1f3f8)!important;color:var(--bp-ink,#111827)!important;font-weight:900;border:2px solid transparent}.b59-seg button.on{background:#b42318!important;color:#fff!important}.b59-wide{width:100%;margin:2px 0 8px;min-height:46px}' +
 '.b59-low{color:#d92d20;font-weight:900}.b59-rl{display:grid;grid-template-columns:1fr 1.4fr 62px;gap:6px;align-items:center;margin-top:6px}.b59-rl select,.b59-rl input{min-width:0;width:100%;min-height:40px;box-sizing:border-box}' +
 '.b59-cr{display:grid;grid-template-columns:1fr 82px 82px;gap:6px;align-items:center;padding:7px 0;border-bottom:1px solid var(--bp-line,#e8eaf0)}.b59-cr input{min-width:0;width:100%;min-height:38px;box-sizing:border-box}.b59-cr small{display:block;color:var(--bp-mute,#6b7280);font-weight:600}' +
 '.b59-gh{font-size:12px;font-weight:900;color:var(--bp-mute,#6b7280);text-transform:uppercase;margin:10px 0 0}';
document.head.appendChild(st);

/* ---------- regole (sincronizzate in bp36_data, chiave «crules») ---------- */
async function pushRules(){
 jset(RK, rules); if(!hasSb() || !isMgr()) return;
 try{ await sb.from('bp36_data').upsert({key: 'crules', data: {rules: rules}, updated_at: new Date().toISOString()}); }catch(e){}
}
async function pullRules(){
 if(!hasSb() || !isMgr()) return;
 try{ var r = await sb.from('bp36_data').select('data').eq('key', 'crules').maybeSingle(); if(r.data && r.data.data && r.data.data.rules){ rules = r.data.data.rules; jset(RK, rules); } }catch(e){}
}

/* ---------- scrittura su inventory_items ---------- */
async function invSave(id, f){
 if(!hasSb()){ flash('Serve la connessione a Supabase', true); return false; }
 var r = id ? await sb.from('inventory_items').update(f).eq('id', id) : await sb.from('inventory_items').insert(f);
 if(r.error){
 var m = String(r.error.message || '');
 flash(/column|schema cache/i.test(m) ? 'Esegui prima lo SQL v37 (colonne category / kind mancanti)' : 'Errore: ' + m, true); return false;
 }
 try{ await window.bpInvApi.reload(); }catch(e){}
 return true;
}
async function invDel(x){
 var used = 0, C = B() && B().cfg ? B().cfg() : null;
 if(C && C.recipes) Object.keys(C.recipes).forEach(function(k){ ((C.recipes[k] || {}).lines || []).forEach(function(l){ if(String(l.inv) === String(x.id)) used++; }); });
 if(!confirm('Eliminare «' + x.name + '»?' + (used ? '\nÈ usato in ' + used + ' ricette: verrà tolto dal magazzino.' : '') + '\nGli acquisti già registrati restano.')) return;
 var r = await sb.from('inventory_items').delete().eq('id', x.id);
 if(r.error){ flash('Errore: ' + r.error.message, true); return; }
 try{ await window.bpInvApi.reload(); }catch(e){} flash('🗑️ Eliminato'); refresh();
}

/* ---------- overlay generico ---------- */
function ov(id, title){
 var o = document.getElementById(id);
 if(!o){
 o = document.createElement('div'); o.id = id; o.className = 'bp36-ov hidden no-print';
 o.innerHTML = '<div class="bp36-sheet"><div class="bp36-hd"><h3></h3><button type="button" data-b59x>✕</button></div><div class="bp36-body"></div><div class="bp36-ft"></div></div>';
 o.addEventListener('click', function(e){ if(e.target === o || e.target.closest('[data-b59x]')) closeOv(id); });
 document.body.appendChild(o);
 }
 $('h3', o).textContent = title; o.classList.remove('hidden'); document.body.style.overflow = 'hidden'; return o;
}
function closeOv(id){ var o = document.getElementById(id); if(o) o.classList.add('hidden'); document.body.style.overflow = ''; }

/* ---------- barra Fornitori / Contenitori ---------- */
function bar(){
 return '<div id="b59bar"><div class="b59-seg"><button type="button" data-b59m="sup" class="' + (mode === 'sup' ? 'on' : '') + '">🏪 Fornitori · الموردين</button><button type="button" data-b59m="cont" class="' + (mode === 'cont' ? 'on' : '') + '">📦 Contenitori · الحاويات</button></div>' +
 (mode === 'sup' ? '<button type="button" class="blue b59-wide" data-b59cat>📚 Catalogo articoli · per categoria A→Z</button>' : '') + '</div>';
}
function pause(f){ if(obs) obs.disconnect(); try{ f(); }finally{ if(obs && tabEl) obs.observe(tabEl, {childList: true}); } }
function fix(){
 var t = tabEl; if(!t || !t.innerHTML || t.classList.contains('hidden')) return;
 var hasBar = !!$('#b59bar', t), hasCont = !!$('[data-b59cont]', t);
 if(mode === 'cont'){ if(!hasCont) paintCont(); }
 else if(hasCont){ if(B()) B().renderPurchases(); }
 else if(!hasBar) pause(function(){ t.insertAdjacentHTML('afterbegin', bar()); });
}
function attach(){
 var t = document.getElementById('purchasesTab'); if(!t || t === tabEl) return;
 tabEl = t; obs = new MutationObserver(fix); obs.observe(t, {childList: true}); fix();
}
function refresh(){ if(mode === 'cont') paintCont(); else if(B()) B().renderPurchases(); }

/* ---------- vista Contenitori ---------- */
function contSig(){ return JSON.stringify(invAll().filter(isCont).map(function(x){ return [x.id, x.name, x.stock, x.min_alert, x.category, x.unit_cost]; })) + JSON.stringify(rules); }
function paintCont(){
 var t = tabEl; if(!t) return; lastSig = contSig();
 var L = invAll().filter(isCont), h = '<div data-b59cont></div>' + bar();
 h += '<div class="topline"><h1>📦 Contenitori · الحاويات</h1><button type="button" class="green" data-b59add="">＋ Contenitore</button></div>';
 if(!L.length) h += '<div class="bp36-empty">📦<br>Nessun contenitore in magazzino.<br><br><button type="button" class="green" data-b59def>✨ Crea i 7 contenitori standard</button></div>';
 var known = GROUPS.map(function(g){ return g[0]; });
 GROUPS.concat([['Altro', '📁', 'أخرى']]).forEach(function(g){
 var arr = L.filter(function(x){ var c = String(x.category || ''); return g[0] === 'Altro' ? known.indexOf(c) < 0 : c === g[0]; }).sort(byName);
 if(!arr.length && g[0] === 'Altro') return;
 h += '<div class="panel" style="margin-bottom:12px"><div class="topline"><h2 style="font-size:16px">' + g[1] + ' ' + E(g[0]) + ' · ' + g[2] + ' <small class="muted">(' + arr.length + ')</small></h2>' + (g[0] === 'Altro' ? '' : '<button type="button" class="secondary btn-sm" data-b59add="' + E(g[0]) + '">＋</button>') + '</div>';
 arr.forEach(function(x){
 var low = num(x.stock) <= num(x.min_alert);
 h += '<div class="bp36-pur" data-id="' + E(String(x.id)) + '"><div class="top"><span class="e">' + g[1] + '</span><div class="nm"><b>' + E(x.name) + '</b><small>soglia ' + fq(num(x.min_alert)) + (num(x.unit_cost) ? ' · ultimo costo ' + euro(num(x.unit_cost)) : '') + (x.supplier ? ' · ' + E(x.supplier) : '') + '</small></div><span class="tot' + (low ? ' b59-low' : '') + '">' + (low ? '⚠️ ' : '') + fq(num(x.stock)) + ' ' + E(x.unit || 'Pz') + '</span></div>' +
 '<div class="acts"><button type="button" class="green" data-b59buy>＋ Acquisto</button><span style="flex:1"></span><button type="button" class="secondary" data-b59edit>✏️</button><button type="button" class="secondary" data-b59del>🗑️</button></div></div>';
 });
 h += '</div>';
 });
 var cand = invAll().filter(function(x){ return !isCont(x) && /scatol|vaschett|donner|cartone|box\b|contenitor/i.test(x.name); });
 if(cand.length) h += '<div class="panel" style="margin-bottom:12px"><h2 style="font-size:15px">🔎 Articoli che sembrano contenitori</h2>' + cand.map(function(x){ return '<div class="b59-cr" data-id="' + E(String(x.id)) + '" style="grid-template-columns:1fr auto"><span>' + E(x.name) + '</span><button type="button" class="secondary btn-sm" data-b59mv>→ Contenitori</button></div>'; }).join('') + '</div>';
 /* regole di consumo */
 var cs = menuCats(), opts = L.slice().sort(byName);
 if(cs.length && opts.length){
 h += '<div class="panel"><h2 style="font-size:15px">🔗 Consumo automatico · quale contenitore usa ogni prodotto</h2><div class="muted" style="font-size:12.5px">Vale per ogni ordine (nelle ricette dei prodotti che hanno già gli ingredienti). Il consumo e il costo appaiono nei report insieme agli ingredienti.</div>';
 cs.forEach(function(c){ ['Normale', 'Maxi'].forEach(function(sz){
 if(sz === 'Maxi' && !c.maxi) return;
 var e = eff(c.n, sz);
 h += '<div class="b59-rl" data-k="' + E(c.n + '|' + sz) + '"><span>' + E(c.n) + ' <small class="muted">' + sz + '</small></span><select data-b59r><option value="">— nessuno —</option>' + opts.map(function(x){ return '<option value="' + E(String(x.id)) + '"' + (String(e.inv) === String(x.id) ? ' selected' : '') + '>' + E(x.name) + '</option>'; }).join('') + '</select><input data-b59q type="number" inputmode="decimal" min="0" step="0.5" value="' + (e.a || 1) + '"></div>';
 }); });
 h += '<button type="button" class="green b59-wide" style="margin-top:10px" data-b59save>💾 Salva e applica alle ricette</button></div>';
 }
 pause(function(){ t.innerHTML = h; });
}
function menuCats(){
 var m = {}; menuAll().forEach(function(p){ var c = p.category || 'Menu', o = m[c] || (m[c] = {n: c, maxi: false}); if(num(p.price_maxi) > 0) o.maxi = true; });
 return Object.keys(m).map(function(k){ return m[k]; });
}
function sug(cat, sz){
 var L = invAll().filter(isCont), c = String(cat).toLowerCase(), pick = function(re){ return L.filter(function(x){ return re.test(String(x.name).toLowerCase()); })[0]; };
 if(/calzon/.test(c)) return pick(/calzon/);
 if(/patat|kebab|kebap|d[oö]ner/.test(c)) return pick(/donner|doner/);
 if(/pizz|focacc/.test(c)) return sz === 'Maxi' ? pick(/maxi/) : (pick(/normal.*\bcopert/) || pick(/normal/));
 return null;
}
function eff(cat, sz){
 var k = cat + '|' + sz, d = draft && draft[k] !== undefined ? draft[k] : rules[k];
 if(d !== undefined) return {inv: d.inv, a: d.a || 1};
 var s = sug(cat, sz); return {inv: s ? s.id : '', a: 1};
}
async function saveRules(){
 if(!isMgr()){ flash('Solo il responsabile può modificare', true); return; }
 var C = B() && B().cfg ? B().cfg() : null; if(!C) return;
 var out = {}; menuCats().forEach(function(c){ ['Normale', 'Maxi'].forEach(function(sz){ if(sz === 'Maxi' && !c.maxi) return; var e = eff(c.n, sz); out[c.n + '|' + sz] = {inv: e.inv || '', a: e.a || 1}; }); });
 rules = out; draft = null; await pushRules();
 var ids = {}; invAll().filter(isCont).forEach(function(x){ ids[String(x.id)] = 1; });
 if(!C.recipes || typeof C.recipes !== 'object') C.recipes = {};
 var applied = 0, skipped = 0;
 menuAll().forEach(function(m){ ['Normale', 'Maxi'].forEach(function(sz){
 if(sz === 'Maxi' && !(num(m.price_maxi) > 0)) return;
 var key = m.id + '|' + sz, rc = C.recipes[key], base = ((rc && rc.lines) || []).filter(function(l){ return !ids[String(l.inv)]; });
 var r = rules[(m.category || 'Menu') + '|' + sz];
 if(!base.length){ if(r && r.inv) skipped++; return; }
 var lines = base.slice(); if(r && r.inv) lines.push({inv: isNaN(Number(r.inv)) ? r.inv : Number(r.inv), a: num(r.a) || 1, u: 'pz'});
 C.recipes[key] = Object.assign({}, rc, {lines: lines}); applied++;
 }); });
 if(B().saveCfg()) flash('✅ Regole salvate · ' + applied + ' ricette aggiornate' + (skipped ? ' · ' + skipped + ' prodotti senza ricetta (aggiungi prima gli ingredienti)' : ''));
 paintCont();
}

/* ---------- modulo articolo (aggiungi / modifica / sposta) ---------- */
var F = null;
function openItem(x, kind, group){
 if(!isMgr()){ flash('Solo il responsabile può modificare', true); return; }
 F = x ? {id: x.id, name: x.name, unit: x.unit || 'Pz', min: num(x.min_alert), cost: num(x.unit_cost) || '', sup: x.supplier || '', kind: isCont(x) ? 'contenitore' : 'ingrediente', cat: x.category || (isCont(x) ? 'Le scatole' : 'Altro')}
 : {id: null, name: '', unit: 'Pz', min: kind === 'contenitore' ? 20 : 0, cost: '', sup: '', kind: kind || 'ingrediente', cat: group || (kind === 'contenitore' ? 'Le scatole' : 'Altro')};
 drawItem();
}
function drawItem(){
 var o = ov('b59I', F.id ? '✏️ Modifica articolo' : '＋ Nuovo articolo'), c = F.kind === 'contenitore', cats = {};
 invAll().forEach(function(x){ if(!isCont(x) && x.category) cats[x.category] = 1; });
 var h = '<label class="bp36-note">Nome<input class="bp36-in" data-i="name" value="' + E(F.name) + '"></label>' +
 '<div class="bp36-g2"><label class="bp36-note">Tipo<select class="bp36-in" data-i="kind"><option value="ingrediente"' + (c ? '' : ' selected') + '>🍕 Ingrediente / prodotto</option><option value="contenitore"' + (c ? ' selected' : '') + '>📦 Contenitore</option></select></label>' +
 '<label class="bp36-note">' + (c ? 'Gruppo' : 'Categoria') + (c ? '<select class="bp36-in" data-i="cat">' + GROUPS.map(function(g){ return '<option' + (F.cat === g[0] ? ' selected' : '') + '>' + g[0] + '</option>'; }).join('') + '</select>' : '<input class="bp36-in" data-i="cat" list="b59dl" value="' + E(F.cat) + '"><datalist id="b59dl">' + Object.keys(cats).sort().map(function(k){ return '<option value="' + E(k) + '">'; }).join('') + '</datalist>') + '</label></div>' +
 '<div class="bp36-g2"><label class="bp36-note">Unità<input class="bp36-in" data-i="unit" value="' + E(F.unit) + '" placeholder="Kg, Lt, Pz"></label><label class="bp36-note">Soglia minima (avviso)<input class="bp36-in" data-i="min" type="number" inputmode="decimal" value="' + E(F.min) + '"></label></div>' +
 '<div class="bp36-g2"><label class="bp36-note">Costo unitario (€)<input class="bp36-in" data-i="cost" type="number" inputmode="decimal" step="0.01" value="' + E(F.cost) + '"></label><label class="bp36-note">Fornitore<input class="bp36-in" data-i="sup" value="' + E(F.sup) + '"></label></div>';
 $('.bp36-body', o).innerHTML = h;
 $('.bp36-ft', o).innerHTML = '<button type="button" class="secondary" data-b59x>Annulla</button><button type="button" class="green" data-b59isave>💾 Salva</button>';
}
async function saveItem(){
 var o = document.getElementById('b59I'); $$('[data-i]', o).forEach(function(e){ F[e.getAttribute('data-i')] = e.value; });
 var name = String(F.name || '').trim(); if(!name){ flash('Scrivi il nome', true); return; }
 var dup = invAll().some(function(x){ return x.id !== F.id && String(x.name).toLowerCase() === name.toLowerCase(); });
 if(dup && !confirm('Esiste già un articolo con questo nome. Salvare lo stesso?')) return;
 var f = {name: name, unit: String(F.unit || 'Pz').trim() || 'Pz', min_alert: num(F.min), unit_cost: num(F.cost), supplier: String(F.sup || '').trim() || null, kind: F.kind, category: String(F.cat || '').trim() || (F.kind === 'contenitore' ? 'Le scatole' : 'Altro')};
 if(!F.id) f.stock = 0; else f.updated_at = new Date().toISOString();
 if(await invSave(F.id, f)){ closeOv('b59I'); flash('✅ Salvato'); refresh(); var kk = document.getElementById('b59K'); if(kk && !kk.classList.contains('hidden')) drawCat(); }
}

/* ---------- acquisto precompilato (usa il modulo Acquisti esistente: cassa, credito, magazzino) ---------- */
function buy(lines, cat){
 if(!B() || !B().openForm){ flash('Modulo acquisti non pronto', true); return; }
 var sups = {}; lines.forEach(function(l){ var x = invAll().filter(function(i){ return String(i.id) === String(l.inv); })[0]; if(x && x.supplier) sups[x.supplier] = 1; });
 var s = Object.keys(sups); B().openForm({id: uid(), date: today(), cat: cat, supplier: s.length === 1 ? s[0] : '', lines: lines, total: '', manual: false, pay: 'cassa', paid: true, note: '', isNew: true});
}
function lineFor(x, q, p){ return {n: x.name, q: q || '', u: unitU(x.unit), p: p || num(x.unit_cost) || '', inv: x.id, invq: ''}; }

/* ---------- catalogo fornitori ---------- */
var K = {q: '', sel: {}};
function openCat(){ K = {q: '', sel: {}}; try{ window.bpInvApi.reload(); }catch(e){} var o = ov('b59K', '📚 Catalogo articoli · الأصناف');
 $('.bp36-body', o).innerHTML = '<input type="search" class="bp36-in" data-b59q2 placeholder="🔍 Cerca articolo…" style="flex:0 0 auto"><div data-b59list></div>'; drawCat(); }
function drawCat(){
 var o = document.getElementById('b59K'); if(!o) return; var box = $('[data-b59list]', o), q = String(K.q || '').toLowerCase(), g = {};
 invAll().filter(function(x){ return !isCont(x) && (!q || String(x.name).toLowerCase().indexOf(q) >= 0 || String(x.category || '').toLowerCase().indexOf(q) >= 0); }).forEach(function(x){ var c = x.category || 'Altro'; (g[c] = g[c] || []).push(x); });
 var h = '', keys = Object.keys(g).sort(function(a, b){ return a.localeCompare(b, 'it'); });
 if(!keys.length) h = '<div class="bp36-empty">Nessun articolo. Premi «＋ Nuovo articolo».</div>';
 keys.forEach(function(k){
 h += '<div class="b59-gh">' + E(k) + '</div>';
 g[k].sort(byName).forEach(function(x){
 var s = K.sel[x.id] || {}, low = num(x.stock) <= num(x.min_alert);
 h += '<div class="b59-cr" data-id="' + E(String(x.id)) + '"><div><b>' + E(x.name) + '</b><small' + (low ? ' class="b59-low"' : '') + '>' + fq(num(x.stock)) + ' ' + E(x.unit || '') + (low ? ' · ⚠️ scorta bassa' : '') + '</small></div>' +
 '<input data-cq type="number" inputmode="decimal" min="0" step="0.01" placeholder="Qtà" value="' + E(s.q || '') + '"><input data-cp type="number" inputmode="decimal" min="0" step="0.01" placeholder="€ unit." value="' + E(s.p || (num(x.unit_cost) || '')) + '"></div>' +
 '<div style="display:flex;gap:6px;justify-content:flex-end;margin:2px 0 4px"><button type="button" class="secondary btn-sm" data-b59edit2>✏️</button><button type="button" class="secondary btn-sm" data-b59del2>🗑️</button></div>';
 });
 });
 box.innerHTML = h; paintCatFt();
}
function selCount(){ return Object.keys(K.sel).filter(function(k){ return num(K.sel[k].q) > 0; }).length; }
function paintCatFt(){ var o = document.getElementById('b59K'); if(!o) return; $('.bp36-ft', o).innerHTML = '<button type="button" class="secondary" data-b59new>＋ Nuovo articolo</button><button type="button" class="green" data-b59go style="flex:1">🧾 Registra acquisto (' + selCount() + ')</button>'; }

/* ---------- eventi ---------- */
document.addEventListener('click', async function(e){
 var t, el = e.target; if(!el.closest) return;
 if((t = el.closest('[data-b59m]'))){ mode = t.getAttribute('data-b59m'); if(mode === 'cont') paintCont(); else if(B()) B().renderPurchases(); return; }
 if(el.closest('[data-b59cat]')){ openCat(); return; }
 if(el.closest('[data-b59def]')){ if(!isMgr()){ flash('Solo il responsabile', true); return; } var ok = true; for(var i = 0; i < DEF.length; i++){ if(!(await invSave(null, {name: DEF[i][0], unit: 'Pz', stock: 0, min_alert: 20, kind: 'contenitore', category: DEF[i][1]}))){ ok = false; break; } } if(ok) flash('✅ Contenitori creati'); paintCont(); return; }
 if((t = el.closest('[data-b59add]'))){ openItem(null, 'contenitore', t.getAttribute('data-b59add') || 'Le scatole'); return; }
 if(el.closest('#b59K [data-b59new]')){ openItem(null, 'ingrediente'); return; }
 var row = el.closest('[data-id]'), id = row ? row.getAttribute('data-id') : null, x = id ? invAll().filter(function(i){ return String(i.id) === id; })[0] : null;
 if(x && el.closest('[data-b59edit],[data-b59edit2]')){ openItem(x); return; }
 if(el.closest('[data-b59del]')){ if(x) invDel(x); return; }
 if(el.closest('[data-b59buy]') && x){ buy([lineFor(x, '', '')], 'imball'); return; }
 if(el.closest('[data-b59mv]') && x){ var c = /vaschett|donner/i.test(x.name) ? 'Vaschette' : 'Le scatole'; if(await invSave(x.id, {kind: 'contenitore', category: c})){ flash('✅ Spostato in ' + c); paintCont(); } return; }
 if(el.closest('[data-b59save]')){ saveRules(); return; }
 if(el.closest('[data-b59isave]')){ saveItem(); return; }
 if(el.closest('[data-b59go]')){
 var ls = []; Object.keys(K.sel).forEach(function(k){ var s = K.sel[k], it = invAll().filter(function(i){ return String(i.id) === k; })[0]; if(it && num(s.q) > 0) ls.push(lineFor(it, num(s.q), num(s.p))); });
 if(!ls.length){ flash('Inserisci la quantità di almeno un articolo', true); return; }
 closeOv('b59K'); buy(ls, 'super'); return;
 }
});
/* i pulsanti ✏️ 🗑️ del catalogo stanno in una riga separata: li associo alla riga dati precedente */
document.addEventListener('click', function(e){
 var b = e.target.closest && e.target.closest('[data-b59edit2],[data-b59del2]'); if(!b) return;
 var row = b.parentElement.previousElementSibling; if(!row) return; var id = row.getAttribute('data-id'), x = invAll().filter(function(i){ return String(i.id) === id; })[0]; if(!x) return;
 if(b.hasAttribute('data-b59edit2')) openItem(x); else invDel(x).then(function(){ drawCat(); });
}, true);
document.addEventListener('input', function(e){
 var t = e.target; if(!t.closest) return;
 if(t.hasAttribute('data-b59q2')){ K.q = t.value; drawCat(); return; }
 var row = t.closest('#b59K .b59-cr'); if(row && (t.hasAttribute('data-cq') || t.hasAttribute('data-cp'))){ var id = row.getAttribute('data-id'), s = K.sel[id] || (K.sel[id] = {}); if(t.hasAttribute('data-cq')) s.q = t.value; else s.p = t.value; paintCatFt(); }
});
document.addEventListener('change', function(e){
 var t = e.target; if(!t.closest) return;
 if(t.hasAttribute('data-i') && t.getAttribute('data-i') === 'kind'){ var o = document.getElementById('b59I'); $$('[data-i]', o).forEach(function(x){ F[x.getAttribute('data-i')] = x.value; }); F.cat = F.kind === 'contenitore' ? 'Le scatole' : 'Altro'; drawItem(); return; }
 var rl = t.closest('.b59-rl'); if(rl && (t.hasAttribute('data-b59r') || t.hasAttribute('data-b59q'))){ draft = draft || {}; draft[rl.getAttribute('data-k')] = {inv: $('[data-b59r]', rl).value, a: num($('[data-b59q]', rl).value) || 1}; }
});
setInterval(function(){
 try{
 attach();
 if(mode === 'cont' && tabEl && !tabEl.classList.contains('hidden') && tabEl.querySelector('[data-b59cont]') && !(document.activeElement && tabEl.contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName)) && contSig() !== lastSig) paintCont();
 }catch(e){}
}, 1500);
var iv = setInterval(function(){ if(hasSb()){ clearInterval(iv); pullRules(); } }, 1500);
}catch(e){ console.error('[bp] v59', e); }
})();

/* --- bpV60 --- */

/* ===== v60 · Riga rapida ordine: Menu (patatine + bibita) su pizza normale + scorciatoie note ===== */
(function(){ try{
function $(s,r){return (r||document).querySelector(s)}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var PK='bp60_menu_price', css=document.createElement('style');
css.textContent='#bpoQuick{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#bpoQuick button{flex:1 1 auto;min-height:40px;border-radius:14px;padding:6px 10px;font-weight:800;font-size:13px;border:2px solid var(--bp-brand,#d92d20);background:var(--bp-card,#fff);color:var(--bp-ink,#101828)}#bpoQuick .menu60{flex-basis:100%;background:var(--bp-brand,#d92d20);color:#fff;font-size:15px;min-height:46px}#bpoQuick .chip60{border-color:#d0d5dd;font-weight:600;font-size:12px}#bp60ov{position:fixed;inset:0;z-index:2147483000;background:#10182899;display:flex;align-items:flex-end;justify-content:center}#bp60ov .sh{background:#fff;color:#101828;width:100%;max-width:520px;border-radius:20px 20px 0 0;padding:16px;display:grid;gap:10px}#bp60ov select,#bp60ov input{width:100%;padding:10px;font-size:16px;border-radius:10px;border:1px solid #d0d5dd}#bp60ov .r{display:flex;gap:8px}#bp60ov .r>*{flex:1}';
document.head.appendChild(css);
function normPizzas(){var n=0;try{cart.forEach(function(it){if(/pizz/i.test(it.category||it.name||'')&&/normale/i.test(it.size||'Normale')&&!/^🍟/.test(it.name||''))n+=Number(it.qty||1)})}catch(e){}return n}
function drinks(){var o=[];try{(allMenu||[]).forEach(function(p){if(/bibit/i.test(p.category||'')&&o.indexOf(p.name)<0)o.push(p.name)})}catch(e){}return o}
function openMenu(){
 var old=$('#bp60ov'); if(old) old.remove();
 var ov=document.createElement('div'); ov.id='bp60ov';
 var pr=''; try{pr=localStorage.getItem(PK)||''}catch(e){}
 var dr=drinks(), opts=dr.map(function(n){return '<option>'+E(n)+'</option>'}).join('')||'<option value="">Bibita</option>';
 ov.innerHTML='<div class="sh"><b style="font-size:17px">🍟🥤 Menu = patatine + bibita</b><label>Bibita</label><select id="m60d">'+opts+'</select><div class="r"><div><label>Quanti menu</label><input id="m60q" type="number" min="1" value="'+Math.max(1,normPizzas())+'"></div><div><label>Supplemento € a menu</label><input id="m60p" type="number" step="0.5" min="0" inputmode="decimal" value="'+E(pr)+'"></div></div><div class="r"><button type="button" id="m60x" style="padding:12px;border-radius:12px;border:1px solid #d0d5dd;background:#fff">Annulla</button><button type="button" id="m60ok" style="padding:12px;border-radius:12px;border:0;background:#d92d20;color:#fff;font-weight:800">Aggiungi</button></div></div>';
 document.body.appendChild(ov);
 ov.onclick=function(e){if(e.target===ov)ov.remove()}; $('#m60x',ov).onclick=function(){ov.remove()};
 $('#m60ok',ov).onclick=function(){
 var q=Math.max(1,parseInt($('#m60q',ov).value,10)||1), p=parseFloat(String($('#m60p',ov).value).replace(',','.')), d=$('#m60d',ov).value||'bibita';
 if(isNaN(p)||p<0){alert('Inserisci il supplemento del menu (€).');return}
 try{localStorage.setItem(PK,String(p))}catch(e){}
 var name='🍟🥤 Menu: patatine + '+d, key='menu60-'+d.toLowerCase();
 var ex=cart.get(key); if(ex) ex.qty+=q; else cart.set(key,{menu_id:null,name:name,category:'Menu',baseDesc:'',size:'Normale',basePrice:p,extraPrice:0,price:p,qty:q,removedIngs:[],addedIngs:[],itemNote:''});
 renderCart(); ov.remove();
 };
}
var CH=['Pizza tagliata','Ben cotta','Senza posate','Citofono','Già pagato'];
function build(){
 var c=$('#bpOrder'); if(!c||$('#bpoQuick')) return;
 var q=document.createElement('div'); q.id='bpoQuick';
 q.innerHTML='<button type="button" class="menu60" data-menu>🍟🥤 Aggiungi Menu (patatine + bibita)</button>'+CH.map(function(t){return '<button type="button" class="chip60" data-chip="'+E(t)+'">＋ '+E(t)+'</button>'}).join('');
 var seg=c.querySelectorAll('.bpo-seg'); var last=seg[seg.length-1]; if(last) last.after(q); else c.prepend(q);
 q.onclick=function(e){var b=e.target.closest('button'); if(!b) return;
 if(b.hasAttribute('data-menu')) return openMenu();
 var n=$('#notes'); if(!n) return; var t=b.getAttribute('data-chip');
 if((n.value||'').toLowerCase().indexOf(t.toLowerCase())<0){n.value=(n.value?n.value.replace(/[,\s]+$/,'')+', ':'')+t; n.dispatchEvent(new Event('input',{bubbles:true}))}
 };
}
/* v62: riga rapida sostituita */
}catch(e){console.error('[bp] v60',e)} })();

/* --- bpV61 --- */

/* ===== v61 · Voce accurata (it-IT) accanto ai campi di Acquisti + ingredienti nel datalist + stile registro ===== */
(function(){ try{
var st=document.createElement('style'); st.textContent='.logo61{width:38px;height:38px;border-radius:10px;display:block;object-fit:cover}.logo:has(.logo61){padding:0!important;background:none!important;box-shadow:none!important;overflow:hidden}.mic61{flex:0 0 auto;min-width:42px;min-height:42px;border-radius:12px;border:1px solid #d0d5dd;background:#fff;font-size:18px;padding:0 8px}.mic61.on{background:#d92d20;color:#fff;animation:p61 1s infinite}@keyframes p61{50%{opacity:.5}}.b61w{overflow-x:auto}.b61t{width:100%;border-collapse:collapse;font-size:13px;min-width:520px}.b61t th{background:#101828;color:#fff;text-align:left;padding:7px 8px}.b61t td{padding:6px 8px;border-bottom:1px solid #e4e7ec}.b61t .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.b61t tr.st td{background:#f2f4f7;font-weight:800}.b61t tfoot td{background:#101828;color:#fff;font-weight:900;padding:9px 8px}.b61t tr.z td{color:#98a2b3}';
document.head.appendChild(st);
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
var W={zero:0,uno:1,una:1,un:1,due:2,tre:3,quattro:4,cinque:5,sei:6,sette:7,otto:8,nove:9,dieci:10,undici:11,dodici:12,tredici:13,quattordici:14,quindici:15,venti:20,trenta:30,quaranta:40,cinquanta:50,sessanta:60,cento:100};
function nz(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()}
function dig(t){t=' '+String(t).toLowerCase().replace(/€/g,' euro ')+' ';
 Object.keys(W).forEach(function(k){t=t.replace(new RegExp('\\b'+k+'\\b','g'),' '+W[k]+' ')});
 t=t.replace(/(\d+)\s*(?:virgola|punto)\s*(\d+)/g,'$1.$2').replace(/(\d)\s*,\s*(\d)/g,'$1.$2').replace(/(\d+)\s+e\s+mezzo\b/g,function(m,a){return (+a+.5)+''}).replace(/\bmezzo\b/g,'0.5');
 return t.replace(/\s+/g,' ').trim()}
function pool(){var s={};function a(n){n=String(n||'').trim();if(n.length>1)s[nz(n)]=n}
 try{getAllKnownIngredients().forEach(a)}catch(e){} try{(allMenu||[]).forEach(function(p){a(p.name);String(p.description||'').split(/[,;·]/).forEach(a)})}catch(e){}
 var dl=document.getElementById('bp36Items'); if(dl)[].forEach.call(dl.options,function(o){a(o.value)}); return s}
function lev(a,b){var m=[],i,j;for(i=0;i<=a.length;i++)m[i]=[i];for(j=1;j<=b.length;j++)m[0][j]=j;for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return m[a.length][b.length]}
function snap(t){var p=pool(),k=nz(t),best=null,bd=9;if(!k)return t;if(p[k])return p[k];
 Object.keys(p).forEach(function(c){var d=lev(k,c);if(c.indexOf(k)===0||k.indexOf(c)===0)d=Math.min(d,1);if(d<bd){bd=d;best=c}});
 return best&&bd<=Math.max(1,Math.round(k.length*.25))?p[best]:t}
function fire(i,v){i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}
function num1(t){var m=dig(t).match(/\d+(?:\.\d+)?/);return m?m[0]:''}
function setUnit(row,u){var s=row&&row.querySelector('[data-lu]');if(!s)return;[].forEach.call(s.options,function(o){if(nz(o.text)===u){s.value=o.value||o.text;s.dispatchEvent(new Event('change',{bubbles:true}))}})}
function apply(inp,alts){
 if(inp.hasAttribute('data-ln')){
 var row=inp.closest('.bp36-line'),best=alts[0],pl=pool();
 alts.forEach(function(a){var n=nz(dig(a).replace(/\d+(\.\d+)?/g,' '));if(pl[n])best=a});
 var t=dig(best),q=t.match(/(\d+(?:\.\d+)?)\s*(kg|chili|chilo|chilogrammi|grammi|g|litri|litro|lt|pezzi|pezzo|pz)?\b/),pr=t.match(/\b(?:a|per|prezzo)\s+(\d+(?:\.\d+)?)\s*(?:euro)?/),name=t;
 var U={kg:'kg',chili:'kg',chilo:'kg',chilogrammi:'kg',grammi:'g',g:'g',litri:'lt',litro:'lt',lt:'lt',pezzi:'pz',pezzo:'pz',pz:'pz'};
 if(pr){name=name.replace(pr[0],' ')}
 if(q){name=name.replace(q[0],' ');var qi=row&&row.querySelector('[data-lq]');if(qi)fire(qi,q[1]);if(q[2]&&U[q[2]])setUnit(row,U[q[2]])}
 if(pr){var pi=row&&row.querySelector('[data-lp]');if(pi)fire(pi,pr[1])}
 name=name.replace(/\b(di|da|e|euro|al|il|lo|la)\b/g,' ').replace(/\s+/g,' ').trim();
 fire(inp,snap(name||best));
 } else if(inp.type==='number'){var v=num1(alts[0]);if(v)fire(inp,v)}
 else fire(inp,alts[0].charAt(0).toUpperCase()+alts[0].slice(1))}
function listen(inp,btn){
 var SR=window.SpeechRecognition||window.webkitSpeechRecognition; /* FIX iPhone: letto al momento del tocco, cosi' usa il motore vocale con Gemini */
 if(!SR){alert('Il riconoscimento vocale non è supportato da questo browser (usa Chrome o Safari).');return}
 var r=new SR();r.lang='it-IT';r.interimResults=false;r.maxAlternatives=5;btn.classList.add('on');
 r.onresult=function(e){var a=[];for(var i=0;i<e.results[0].length;i++)a.push(e.results[0][i].transcript);try{apply(inp,a)}catch(x){console.error(x)}};
 r.onerror=function(e){if(e.error==='not-allowed')alert('Consenti il microfono al browser.')};
 r.onend=function(){btn.classList.remove('on')};try{r.start()}catch(e){btn.classList.remove('on')}}
var SEL='#purchasesTab [data-pq],[data-fs],[data-fn],.bp36-line [data-ln],.bp36-line [data-lq],.bp36-line [data-lp],[data-ft]';
bpSlow(function(){
 [].forEach.call(document.querySelectorAll(SEL),function(i){if(i.getAttribute('data-m61'))return;i.setAttribute('data-m61','1');
 var b=document.createElement('button');b.type='button';b.className='mic61';b.textContent='🎤';b.title='Dettatura vocale';b.onclick=function(ev){ev.preventDefault();listen(i,b)};i.after(b)});
 var dl=document.getElementById('bp36Items'); if(dl&&!dl.getAttribute('data-f61')){dl.setAttribute('data-f61','1');var p=pool();Object.keys(p).forEach(function(k){var o=document.createElement('option');o.value=p[k];dl.appendChild(o)})}
},700);
}catch(e){console.error('[bp] v61',e)} })();

/* --- bpV62 --- */

/* ===== v62 · Menu pizza (combo +3€: bibita + patatine) · note rapide modificabili · icone header senza nome · icone Sconto/QR ===== */
(function(){ try{
var MENU_PRICE=bpTplNum('ops.menuAddonPrice',3);
function $(s,r){return (r||document).querySelector(s)}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* ---- helper globali (usati da stampa, cucina, storico) ---- */
window.bpIsMenu=function(p){var m=(p&&p.mods||[]).map(function(x){return String(x).trim().toLowerCase().replace(/\s+/g,' ')});return m.indexOf('+ bibita')>=0&&m.indexOf('+ patatine')>=0};
window.bpMenuStrip=function(p){return {baseName:p.baseName,mods:(p.mods||[]).filter(function(x){return !/^\+\s*(bibita|patatine)$/i.test(String(x).trim())})}};
/* ---- v-menu: ogni MENU (pizza con flag o prodotto-menu del listino, kebab/panino/piadina/falafel) = 1 patatine + 1 bibita ---- */
window.bpMenuUnits=function(i){try{if(!i||bpIsSvc(i.product_name))return 0;var q=Number(i.quantity||1),p=splitPMR(i.product_name);if(bpIsMenu(p))return q;var nm=String(p.baseName||'').trim();if(/^men[uù]\b/i.test(nm))return q;var low=nm.toLowerCase(),pr=bpMenuByName().get(low);if(pr&&/^\s*men[uù]/i.test(String(pr.category||'')))return q}catch(e){}return 0};
window.bpMenuTotal=function(items){var n=0;(items||[]).forEach(function(i){n+=bpMenuUnits(i)});return n};
window.bpPatatineLine=function(items,k35){var t=bpFryDrink(items),n=t.fri;if(!n)return '';var parts=[];
 if(t.menu>0){var nm=[];(items||[]).forEach(function(i){var u=bpMenuUnits(i);if(!(u>0))return;var b=splitPMR(i.product_name).baseName.replace(/^men[uù]\s+/i,'');nm.push((u>1?u+'× ':'')+b)});parts.push('menu: '+nm.map(E).join(', '))}
 Object.keys(t.friN).forEach(function(k){parts.push(t.friN[k]+'× '+E(k))});
 var d=parts.join(' · ');return k35?'<div class="k35-it"><b>'+n+'×</b> 🍟 FRITTI <small>('+d+')</small></div>':'<div class="kt-item"><span class="kt-q">'+n+'×</span> 🍟 FRITTI <small>('+d+')</small></div>'};
window.bpDrinkRemind=function(items,deliv){var t=bpFryDrink(items),n=t.bib;if(!n)return '';
 var parts=[];if(t.menu>0)parts.push('menu '+t.menu);
 Object.keys(t.bibN).forEach(function(k){parts.push((t.bibN[k]>1?t.bibN[k]+'× ':'')+E(k))});
 return '<div class="kt-note" style="background:#fff4d6;border:2px solid #f79009;font-weight:800">🥤 '+n+'× BIBITE <small>('+parts.join(' · ')+')</small> → '+(deliv?'ricordarle all\'AUTISTA 🛵':'ricordarle alla CASSA 🛍️')+'</div>'};
/* ---- stile ---- */
var st=document.createElement('style');st.textContent='.b62d{margin:6px 0;padding:8px 10px;border-radius:12px;background:#fff4d6;border:2px solid #f79009;font-weight:800;font-size:13px;color:#7a2e0e}#bpoQuick .chip62.del{border-color:#d92d20;color:#d92d20}#bpoQuick .ed62{flex:0 0 auto;min-width:44px}.b62menu{margin-top:6px}.b62menu.on{background:#16794b!important;color:#fff!important}';
document.head.appendChild(st);
/* ---- Menu pizza sul carrello ---- */
function isPizzaN(it){return it&&/pizz/i.test(it.category||it.name||'')&&/normale/i.test(it.size||'Normale')}
function toggleMenu(key){var it=cart.get(key);if(!it)return;
 if(!it.menu&&(!/normale/i.test(it.size||'Normale')||/^\s*baby/i.test(it.itemNote||'')))return; /* Menu solo su Normale (mai Maxi/Baby) */
 if(!it.menu){
 if(it.qty>1){it.qty--;var k2=key+'~m',ex=cart.get(k2);if(ex){ex.qty++}else{var c=JSON.parse(JSON.stringify(it));c.qty=1;c.menu=true;c.basePrice=Math.round((c.basePrice+MENU_PRICE)*100)/100;c.price=Math.round((c.basePrice+(c.extraPrice||0))*100)/100;cart.set(k2,c)}}
 else{it.menu=true;it.basePrice=Math.round((it.basePrice+MENU_PRICE)*100)/100;it.price=Math.round((it.basePrice+(it.extraPrice||0))*100)/100}
 }else{it.menu=false;it.drink='';it.basePrice=Math.round((it.basePrice-MENU_PRICE)*100)/100;it.price=Math.round((it.basePrice+(it.extraPrice||0))*100)/100}
 renderCart()}
/* b38.445: riga con bibita compresa? (Nuovo, carrello) */
window.bpMenuLike=function(it){var ad=(it&&it.addedIngs)||[];return !!it&&!(it.removedIngs||[]).some(function(x){return /^bibita$/i.test(x)})&&(!!it.menu||/^men[uù]\b/i.test(String(it.name||''))||(ad.some(function(x){return /^bibita$/i.test(x)})&&ad.some(function(x){return /^patatine$/i.test(x)})))};
function decorCart(){var keys=Array.from(cart.keys());
 [].forEach.call(document.querySelectorAll('#cart .cartrow'),function(row,i){var key=keys[i],it=cart.get(key);if(!it||row.getAttribute('data-m62'))return;row.setAttribute('data-m62','1');
 var s=row.querySelector('strong');if(it.menu&&s)s.textContent='Menu '+it.name;
 if(it.menu){var mp=document.createElement('div');mp.className='muted';mp.style.cssText='margin-top:4px;font-weight:800;color:#16794b';mp.textContent='＋ Bibita ＋ Patatine (+'+MENU_PRICE+' €)';var hd=row.querySelector('.cart-mods');if(hd)hd.before(mp)}
 var DRX=new RegExp('^('+BP_DRINKS+')$','i'),ad=it.addedIngs||[],menuLike=it.menu||/^men[uù]\b/i.test(String(it.name||''))||(ad.some(function(x){return /^bibita$/i.test(x)})&&ad.some(function(x){return /^patatine$/i.test(x)}));
 if(menuLike){ad.forEach(function(x){if(DRX.test(x)){it.drink=String(x).replace(/\b\w/g,function(c){return c.toUpperCase()})}});it.addedIngs=ad.filter(function(x){return !DRX.test(x)});var DR=['Coca','Fanta','Sprite','Coca Zero'],dc=document.createElement('button');dc.type='button';dc.className='cart-mod-btn b73drink';dc.style.cssText='font-weight:800';var up=function(){dc.textContent='🥤 '+(it.drink||'Coca')+' ▸ cambia'};up();dc.onclick=function(e){e.preventDefault();e.stopPropagation();if(!window.bpDrinkPick){it.drink=DR[(DR.indexOf(it.drink||'Coca')+1)%DR.length];up();return}bpDrinkAsk(key)};var cm0=row.querySelector('.cart-mods');(cm0||row).appendChild(dc)}
 if(isPizzaN(it)){var b=document.createElement('button');b.type='button';b.className='cart-mod-btn b62menu'+(it.menu?' on':'');b.textContent=it.menu?'✅ Menu (+'+MENU_PRICE+' €) · togli':'🍟🥤 Menu +'+MENU_PRICE+' € (bibita + patatine)';b.onclick=function(){toggleMenu(key)};var cm=row.querySelector('.cart-mods');(cm||row).appendChild(b)}})}
bpCartAfter(function(){try{decorCart()}catch(e){console.error(e)}});
window.bpToggleMenu=toggleMenu;window.bpMenuPrice=MENU_PRICE;
function menuLast(){var last=null;cart.forEach(function(it,k){if(isPizzaN(it)&&!it.menu)last=k});if(!last){alert('Aggiungi prima una pizza normale al carrello.');return}toggleMenu(last)}
/* ---- note rapide modificabili ---- */
var CK='bp62_chips',DEF=['Pizza tagliata','Ben cotta','Senza posate','Citofono','Già pagato'],ed=false;
function chips(){try{var v=JSON.parse(localStorage.getItem(CK));if(Array.isArray(v))return v}catch(e){}return DEF.slice()}
function saveChips(a){try{localStorage.setItem(CK,JSON.stringify(a))}catch(e){}}
function drawQuick(){var c=$('#bpOrder');if(!c)return;var q=$('#bpoQuick');if(!q){q=document.createElement('div');q.id='bpoQuick';var seg=c.querySelectorAll('.bpo-seg'),last=seg[seg.length-1];if(last)last.after(q);else c.prepend(q);
 q.onclick=function(e){var b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-menu'))return menuLast();
 if(b.hasAttribute('data-ed')){ed=!ed;q.setAttribute('data-sig','');return}
 if(b.hasAttribute('data-add')){var t=prompt('Nuova nota rapida (es. Senza cipolla):');if(t&&t.trim()){var a=chips();a.push(t.trim());saveChips(a);q.setAttribute('data-sig','')}return}
 var t2=b.getAttribute('data-chip');if(t2==null)return;
 if(ed){if(confirm('Eliminare «'+t2+'»?')){saveChips(chips().filter(function(x){return x!==t2}));q.setAttribute('data-sig','')}return}
 var n=$('#notes');if(!n)return;if((n.value||'').toLowerCase().indexOf(t2.toLowerCase())<0){n.value=(n.value?n.value.replace(/[,\s]+$/,'')+', ':'')+t2;n.dispatchEvent(new Event('input',{bubbles:true}))}}}
 var a=chips(),sig=a.join('|')+'#'+ed;if(q.getAttribute('data-sig')===sig)return;q.setAttribute('data-sig',sig);
 q.innerHTML='<button type="button" class="menu60" data-menu>🍟🥤 Menu pizza (+'+MENU_PRICE+' €) · ultima pizza</button>'+a.map(function(t){return '<button type="button" class="chip60 chip62'+(ed?' del':'')+'" data-chip="'+E(t)+'">'+(ed?'✕ ':'＋ ')+E(t)+'</button>'}).join('')+(ed?'<button type="button" class="chip60 chip62" data-add>＋ Nuova nota</button>':'')+'<button type="button" class="chip60 ed62" data-ed title="Modifica elenco note rapide">'+(ed?'✔️':'✏️')+'</button>'}
/* v86: sostituito da bpV86 */
/* ---- promemoria bibita negli ordini aperti (cassa / autista) ---- */
function badges(){try{var bx=document.getElementById('openOrders');if(!bx||!bx.offsetParent)return;[].forEach.call(bx.querySelectorAll('.order'),function(card){var h=card.querySelector('h3'),m=h&&/#(\d+)/.exec(h.textContent);if(!m)return;var id=m[1],its=itemsByOrder.get(Number(id))||itemsByOrder.get(id)||[],n=0;
 its.forEach(function(i){n+=bpMenuUnits(i)});
 var old=card.querySelector('.b62d');var fd=bpFryDrink(its);var nb=fd.bib;if(!nb&&!fd.fri){if(old)old.remove();return}
 var o=orders.find(function(x){return String(x.id)===id}),dv=/consegna|domicilio/i.test(o&&o.order_type||''),t=(fd.fri?'🍟 '+fd.fri+'× fritti':'')+(fd.fri&&nb?' · ':'')+(nb?'🥤 '+nb+'× bibite'+(n?' (di cui '+n+' menu)':'')+' → '+(dv?'ricordarle all\'AUTISTA 🛵':'darle al cliente dalla CASSA 🛍️'):'');
 if(old){if(old.textContent!==t)old.textContent=t}else{var d=document.createElement('div');d.className='b62d';d.textContent=t;card.insertBefore(d,card.firstChild)}})}catch(e){}}
bpSlow(badges,1200);
/* ---- header: solo icone · Sconto/QR con disegno ---- */
var PIC=/\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]/u,QRSVG='<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="vertical-align:-3px"><path d="M3 3h8v8H3zm2 2v4h4V5zm8-2h8v8h-8zm2 2v4h4V5zM3 13h8v8H3zm2 2v4h4v-4zm10-2h2v2h-2zm4 0h2v4h-4v-2h2zm-4 4h2v2h-2zm4 2h2v2h-2z"/></svg>';
function decorIcons(){
 [].forEach.call(document.getElementsByTagName('button'),function(b){
 var raw=b.textContent||'';if(b.__d62===raw)return;b.__d62=raw;
 var txt=raw.trim(),ttl=b.getAttribute('title')||b.getAttribute('aria-label')||'',hdr=!!b.closest('header,#bpHdrR,#userBar');
 if(hdr&&txt&&PIC.test(txt)){var m=txt.match(/^(\p{Extended_Pictographic}\uFE0F?|[\u{1F1E6}-\u{1F1FF}]{2})/u);if(m&&txt!==m[0]){if(!ttl)b.setAttribute('title',txt.replace(m[0],'').trim()||txt);b.setAttribute('aria-label',b.getAttribute('title')||txt);b.textContent=m[0]}return}
 if(b.getAttribute('data-i62')||PIC.test(txt)||b.querySelector('svg,img'))return;
 var key=(txt+' '+ttl).toLowerCase(),isQ=/\bqr\b/.test(key),isD=/\bsconto\b|\bsconti\b|discount/.test(key);if(!isQ&&!isD)return;
 b.setAttribute('data-i62','1');var ic=isQ?QRSVG:'🏷️';
 if(hdr){if(!ttl)b.setAttribute('title',txt);b.setAttribute('aria-label',b.getAttribute('title')||txt);b.innerHTML=ic}else b.innerHTML=ic+' '+E(txt)})}
bpSlow(decorIcons,700);
}catch(e){console.error('[bp] v62',e)} })();

/* --- bpV63 --- */

bpSlow(function(){var p=document.getElementById('promoBtn'),a=document.getElementById('autoBtn');
if(p&&!p.title){p.title='Sconti e promo fedeltà';p.setAttribute('aria-label',p.title)}
if(a&&!a.title){a.title='QR menu e automazioni';a.setAttribute('aria-label',a.title)}},800);

/* --- pos64-js --- */

