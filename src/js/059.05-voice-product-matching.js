function gemNorm(s){
 return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
 .replace(/[^a-z0-9\u0600-\u06ff ]+/g, ' ').replace(/\s+/g, ' ').trim()
 .replace(/(^| )([2-6])(?= |$)/g, (m, sp, d) => sp + ['', '', 'due', 'tre', 'quattro', 'cinque', 'sei'][Number(d)]);
}
const GEM_STOP = new Set(['pizza','pizze','panino','panini','piadina','piadine','menu','maxi','normale','la','il','lo','le','i','gli','al','alla','di','del','della','con','e','da','a']);
function gemTokens(s){ return gemNorm(s).split(' ').filter(t => t && !GEM_STOP.has(t)); }
function gemLev(a, b){
 if(a === b) return 0;
 const m = a.length, n = b.length; if(!m) return n; if(!n) return m;
 let prev = Array.from({ length: n + 1 }, (_, j) => j);
 for(let i = 1; i <= m; i++){
 const cur = [i];
 for(let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
 prev = cur;
 }
 return prev[n];
}
function gemMatchInfo(name, menu){
 const n = gemNorm(name);
 if(!n) return { prod: null, sure: false };
 /* SALSE SINGOLE (Ketchup, Maionese...) = Bustine: se la riga e' solo una salsa (senza panino/pizza), prendila dalla categoria Bustine del menu, mai come ingrediente/extra */
 try{
  const __sw = n.replace(/^(?:bustin[ae]|dose|salsa|salse)\s+(?:di\s+)?/, '').trim();
  if(/^(ketchup|ketch up|catchup|maionese|mayo|mayonese|senape|bbq|barbecue|salsa rosa|salsa piccante|salsa yogurt|harissa|tahina)$/.test(__sw)){
   const __b = menu.filter(p => /bustin/.test(gemNorm(p.category || '')));
   const __kw = __sw.replace(/\s+/g, '').replace('catchup', 'ketchup').replace('mayonese', 'maionese').replace('mayo', 'maionese');
   const __hit = __b.find(p => gemNorm(p.name).replace(/\s+/g, '').replace(/^bustin[ae]/, '').indexOf(__kw) >= 0)
              || __b.find(p => gemNorm(p.name).replace(/\s+/g, '').indexOf(__kw) >= 0);
   if(__hit) return { prod: __hit, sure: true };
  }
 }catch(_e){}
 /* b38.8: 1) parola personalizzata dalle impostazioni  2) nome vero del menu (anche senza e/con/al/di)  3) solo dopo il nome appreso */
 try{ const __cp = window.bpVoiceCustomProduct ? window.bpVoiceCustomProduct(name, menu) : null; if(__cp) return { prod: __cp, sure: true }; }catch(_e){}
 try{ if(typeof bpProdKey === 'function'){ const __k = bpProdKey(name); if(__k.length >= 3){ const __ex = menu.find(p => bpProdKey(p.name) === __k); if(__ex) return { prod: __ex, sure: true }; } } }catch(_e){}
 const alId = (typeof bpFeat !== 'function' || bpFeat('aliases')) ? gemAliasLoad()[n] : undefined; // nome appreso in precedenza
 if(alId != null){ const ap = menu.find(p => String(p.id) === String(alId)); if(ap) return { prod: ap, sure: true }; }
 const exact = menu.find(p => gemNorm(p.name) === n);
 if(exact) return { prod: exact, sure: true };
 const tk = gemTokens(name);
 if(!tk.length) return { prod: null, sure: false };
 let best = null, bestScore = 0, bestDiff = 1e9, bestSure = false;
 const __tw = (n.match(/\b(panin[oi]|piadin[ae]|pizz[ae]|calzon[ei])/) || [''])[0].slice(0, 5);
 for(const p of menu){
 const pn = gemNorm(p.name), pt = gemTokens(p.name);
 if(!pt.length) continue;
 let common = 0;
 for(const t of tk){
 if(pt.some(u => u === t || (t.length >= 4 && gemLev(t, u) <= (t.length >= 8 ? 2 : 1)))) common++;
 }
 let score = 2 * common / (tk.length + pt.length);
 if(__tw && common && pn.indexOf(__tw) >= 0) score += 0.05; /* panino kebab non deve diventare piadina kebab */
 if(n.length >= 3 && (pn.includes(n) || n.includes(pn))) score = Math.max(score, 0.85);
 /* v-fix: tipo detto (panino/piadina/pizza/calzone) != tipo del prodotto => penalita'; calzone solo se detto; a parita' niente Menu salvo se detto */
 const __ns = (n.match(/panin|piadin|pizz|calzon/) || [''])[0], __ps = (pn.match(/panin|piadin|pizz|calzon/) || [''])[0];
 const __mm = !!(__ns && __ps && __ns !== __ps);
 if(__mm) score -= (__ps === 'calzon' ? 0.3 : 0.15);
 else if(__ps === 'calzon' && !__ns) score -= 0.02;
 const __nM = /(^| )menu( |$)/.test(n), __pM = /^menu( |$)/.test(pn);
 if(__pM !== __nM) score -= 0.02;
 const diff = Math.abs(pn.length - n.length);
 if(score > bestScore || (score === bestScore && diff < bestDiff)){
 best = p; bestScore = score; bestDiff = diff;
 bestSure = !__mm && tk.length === pt.length && tk.every(t => pt.includes(t)); // stesse parole, ignorando "pizza", maiuscole e accenti
 }
 }
 return bestScore >= 0.6 ? { prod: best, sure: bestSure } : { prod: null, sure: false };
}
/* v52: alternative ordinate per somiglianza (per i bottoni di correzione rapida nella revisione) */
function gemRankMatches(name, menu, limit, skipId){
 const n = gemNorm(name), tk = gemTokens(name);
 if(!n || !tk.length) return [];
 const out = [];
 for(const p of menu){
  if(skipId != null && skipId !== '' && String(p.id) === String(skipId)) continue;
  const pn = gemNorm(p.name), pt = gemTokens(p.name);
  if(!pt.length) continue;
  let common = 0;
  for(const t of tk){ if(pt.some(u => u === t || (t.length >= 4 && gemLev(t, u) <= (t.length >= 8 ? 2 : 1)))) common++; }
  let score = 2 * common / (tk.length + pt.length);
  if(n.length >= 3 && (pn.includes(n) || n.includes(pn))) score = Math.max(score, 0.85);
  const sim = 1 - gemLev(n, pn) / Math.max(n.length, pn.length);
  if(sim >= 0.5 && sim * 0.9 > score) score = sim * 0.9;
  if(score >= 0.3) out.push({ prod: p, score });
 }
 out.sort((a, b) => b.score - a.score);
 return out.slice(0, limit || 3);
}

/* ================= v49: nomi appresi (alias) + schermata di revisione prima di aggiungere l'ordine ================= */
/* ================= v50: nomi appresi CONDIVISI tra dispositivi (Supabase, tabella bp36_data, chiave 'menu_aliases') ================= */
const GEM_AL_KEY = 'bp_menu_aliases2';
const GEM_ALIAS_SQL =
 "create table if not exists bp36_data (key text primary key, data jsonb not null default '{}', updated_at timestamptz default now());\n" +
 "alter table bp36_data enable row level security;\n" +
 "drop policy if exists \"bp_alias_all\" on bp36_data;\n" +
 "create policy \"bp_alias_all\" on bp36_data for all to authenticated using (key = 'menu_aliases') with check (key = 'menu_aliases');\n" +
 "do $$ begin alter publication supabase_realtime add table bp36_data; exception when others then null; end $$;";
let __gemAlSt = 'unknown', __gemAlBusy = false, __gemAlAgain = false;

function gemAliasRaw(){
 try{ const r = JSON.parse(localStorage.getItem(GEM_AL_KEY) || 'null'); if(r && typeof r === 'object') return r; }catch(e){}
 const out = {}; // migrazione dalla v49 (solo locale)
 try{ const old = JSON.parse(localStorage.getItem('bp_menu_aliases') || '{}') || {}; Object.keys(old).forEach(k => { out[k] = { p: old[k], u: 1 }; }); }catch(e){}
 return out;
}
function gemAliasSaveRaw(r){ try{ localStorage.setItem(GEM_AL_KEY, JSON.stringify(r)); }catch(e){ bpWarn(e); } }
function gemAliasLoad(){ // mappa semplice nome->id (solo voci attive)
 const r = gemAliasRaw(), o = {};
 Object.keys(r).forEach(k => { if(r[k] && r[k].p != null && r[k].p !== '') o[k] = r[k].p; });
 return o;
}
function gemAliasCanon(r){ return JSON.stringify(Object.keys(r).sort().map(k => [k, r[k] && r[k].p, r[k] && r[k].u])); }
function gemAliasMerge(a, b){
 const m = {}, cut = Date.now() - 60 * 864e5;
 new Set([...Object.keys(a || {}), ...Object.keys(b || {})]).forEach(k => {
 const x = a && a[k], y = b && b[k];
 const w = (!x) ? y : (!y) ? x : ((y.u || 0) > (x.u || 0) ? y : x);
 if(!w) return;
 if(w.p == null && (w.u || 0) < cut) return; // pulizia vecchie cancellazioni
 m[k] = w;
 });
 return m;
}
function gemAliasPaint(){
 const c = el('gemAliasCount'); if(c) c.textContent = Object.keys(gemAliasLoad()).length;
 const s = el('gemAliasSt'); if(!s) return;
 s.innerHTML = __gemAlSt === 'on' ? '☁️ condivisi con tutti i dispositivi'
 : __gemAlSt === 'off' ? '⚠️ solo su questo dispositivo <a href="#" id="gemAliasSql">copia SQL</a>'
 : '⏳ connessione...';
}
async function gemAliasSync(){
 if(typeof sb === 'undefined' || !sb) return;
 if(__gemAlBusy){ __gemAlAgain = true; return; }
 __gemAlBusy = true;
 try{
 const r = await sb.from('bp36_data').select('key,data').in('key', ['menu_aliases', 'prt_alias']); /* b38.520: prt_alias = نفس القايمة للكاشير كمان (menu_aliases للمدير بس) */
 if(r.error){ __gemAlSt = 'off'; return; }
 const gm = k => { const x = (r.data || []).find(y => y.key === k); return (x && x.data && x.data.map) || {}; }, rA = gm('menu_aliases'), remote = gm('prt_alias');
 const local = gemAliasRaw();
 const merged = gemAliasMerge(gemAliasMerge(local, rA), remote);
 if(gemAliasCanon(merged) !== gemAliasCanon(local)) gemAliasSaveRaw(merged);
 if(gemAliasCanon(merged) !== gemAliasCanon(remote)){
 const w = await sb.from('bp36_data').upsert({ key: 'prt_alias', data: { map: merged }, updated_at: new Date().toISOString() });
 if(w.error){ __gemAlSt = 'off'; return; }
 }
 if(window.BP_ROLE === 'manager' && gemAliasCanon(merged) !== gemAliasCanon(rA)) await sb.from('bp36_data').upsert({ key: 'menu_aliases', data: { map: merged }, updated_at: new Date().toISOString() });
 __gemAlSt = 'on';
 }catch(e){ __gemAlSt = 'off'; bpWarn(e); }
 finally{
 __gemAlBusy = false;
 gemAliasPaint();
 if(__gemAlAgain){ __gemAlAgain = false; gemAliasSync(); }
 }
}
function gemAliasSet(aiName, prodId){
 const k = gemNorm(aiName);
 if(!k || k.length < 2 || prodId == null || prodId === '') return false;
 /* b38.8: mai imparare un nome che è già un prodotto vero del menu verso un altro prodotto (es. «speck brie» → Margherita) */
 try{ if(typeof bpProdKey === 'function' && String(prodId).indexOf('ing:') !== 0 && String(prodId).indexOf('txt:') !== 0){ const __k = bpProdKey(aiName), __hit = getActiveMenu().find(p => bpProdKey(p.name) === __k); if(__hit && String(__hit.id) !== String(prodId)) return false; } }catch(_e){}
 const a = gemAliasRaw();
 if(a[k] && String(a[k].p) === String(prodId)) return false;
 a[k] = { p: prodId, u: Date.now() };
 gemAliasSaveRaw(a);
 gemAliasSync();
 return true;
}
function gemAliasClear(){
 const a = gemAliasRaw(), now = Date.now();
 Object.keys(a).forEach(k => { a[k] = { p: null, u: now }; }); // cancellazione propagata a tutti i dispositivi
 gemAliasSaveRaw(a);
 gemAliasPaint();
 gemAliasSync();
}
/* v53: nomi appresi estesi - ingredienti (p = 'ing:<nome>'), riscrittura del testo parlato, elenco/cancellazione singola */
function gemAliasEntries(){
 const r = gemAliasRaw();
 return Object.keys(r).filter(k => r[k] && r[k].p != null && r[k].p !== '').map(k => ({ k, p: String(r[k].p), u: r[k].u || 0 })).sort((a, b) => b.u - a.u);
}
function gemAliasLabel(p, menu){
 p = String(p);
 if(p.indexOf('ing:') === 0) return '🧂 ' + p.slice(4);
 if(p.indexOf('txt:') === 0) return '💬 ' + p.slice(4);
 const pr = (menu || []).find(x => String(x.id) === p);
 return pr ? '🍕 ' + pr.name : null;
}
function gemAliasDel(k){
 const a = gemAliasRaw(); if(!a[k]) return;
 a[k] = { p: null, u: Date.now() }; // la cancellazione si propaga agli altri dispositivi
 gemAliasSaveRaw(a); gemAliasPaint(); gemAliasSync();
}
function gemIngAlias(x){
 if(typeof bpFeat === 'function' && !bpFeat('aliases')) return x;
 try{ const e = gemAliasRaw()[gemNorm(x)]; if(e && typeof e.p === 'string' && e.p.indexOf('ing:') === 0) return e.p.slice(4); }catch(_e){}
 return x;
}
/* impara solo la correzione 1:1 di un ingrediente "sentito male" (cipola -> cipolla), non un cambio d'idea */
function gemLearnIng(orig, fin, learned){
 const nf = x => gemNorm(x);
 const o = (orig || []).filter(x => !(fin || []).some(y => nf(y) === nf(x)));
 const f = (fin || []).filter(y => !(orig || []).some(x => nf(x) === nf(y)));
 if(o.length !== 1 || f.length !== 1) return;
 const a = nf(o[0]), b = nf(f[0]);
 if(a.length < 3 || b.length < 3) return;
 if(!(gemLev(a, b) / Math.max(a.length, b.length) <= 0.5 || a.includes(b) || b.includes(a))) return;
 if(gemAliasSet(o[0], 'ing:' + f[0])) learned.push('«' + o[0] + '» → ' + f[0]);
}
/* b38.548: اسم متعلَّم كله مكوّنات («salame piccante» = Diavola، «ricotta e spinaci» = Margherita).
   بيرجّع null لو مش كله مكوّنات، وإلا المكوّنات اللي الصنف مش بيشملها (لو فيه = التعويض بيضيّعها) */
function gemAliasIng(k, p){
 try{
  const kn = getAllKnownIngredients(), nw = s => ingNorm(s).split(/[^a-z]+/).filter(w => w.length > 3).map(bpWStem), all = {}; kn.forEach(g => nw(g).forEach(w => { all[w] = 1; }));
  const ks = nw(k); if(!ks.length || !ks.every(w => all[w])) return null; const has = nw((p && p.name || '') + ' ' + (p && p.description || '')), mis = ks.filter(w => has.indexOf(w) < 0);
  return ingUnique(mis.map(w => kn.filter(g => nw(g)[0] === w && nw(g).length === 1)[0] || kn.filter(g => nw(g).indexOf(w) >= 0)[0]).filter(Boolean));
 }catch(e){ return null; }
}
/* «Ricotta e Spinaci» من الذكاء ← Margherita + Ricotta + Spinaci (كانت بتبقى Margherita سادة) */
window.bpAliasFix = function(d){ try{ const A = gemAliasLoad(), mn = getActiveMenu(); (d && d.items || []).forEach(i => { if(!i || i.gusti) return; const id = A[gemNorm(i.name || '')], p = id != null && mn.find(x => String(x.id) === String(id)); if(!p) return; const m = gemAliasIng(i.name, p); if(m && m.length){ i.name = p.name; i.added = (i.added || []).concat(m.filter(g => !(i.added || []).some(a => ingNorm(a) === ingNorm(g)))); } }); }catch(e){} return d; };
/* sostituisce nel testo parlato i nomi appresi con il nome vero (prodotto o ingrediente): ogni lettore locale poi lo capisce */
function gemAliasRewrite(text){
 try{
  const t0 = String(text == null ? '' : text);
  if(!t0) return t0;
  if(typeof bpFeat === 'function' && !bpFeat('aliases')) return t0;
  const ents = gemAliasEntries();
  if(!ents.length) return t0;
  const menu = getActiveMenu(), map = {}, ingK = {}; let maxW = 1;
  ents.forEach(e => {
   const ws = e.k.split(' ').filter(Boolean);
   if(!ws.some(w => w.length >= 3 && !GEM_STOP.has(w))) return; // mai chiavi fatte solo di parole generiche
   let canon;
   if(e.p.indexOf('ing:') === 0 || e.p.indexOf('txt:') === 0) canon = e.p.slice(4);
   else { const pr = menu.find(x => String(x.id) === e.p); if(!pr) return; canon = pr.name; const mi = gemAliasIng(e.k, pr); if(mi){ if(mi.length) return; ingK[e.k] = 1; } }
   if(gemNorm(canon) === e.k) return;
   try{ if(typeof bpProdKey === 'function'){ const __k = bpProdKey(e.k); if(menu.some(x => bpProdKey(x.name) === __k && gemNorm(x.name) !== gemNorm(canon))) return; } }catch(_e){} /* b38.8: il nome di un prodotto vero vince sul nome appreso */
   map[e.k] = canon; if(ws.length > maxW) maxW = ws.length;
  });
  if(!Object.keys(map).length) return t0;
  const toks = []; const rx = /[^\s,;.:!?()|]+/g; let m;
  while((m = rx.exec(t0))) toks.push({ s: m.index, e: m.index + m[0].length, n: gemNorm(m[0]) });
  let out = '', pos = 0, i = 0;
  while(i < toks.length){
   let hit = null;
   for(let len = Math.min(maxW, toks.length - i); len >= 1 && !hit; len--){
    const win = toks.slice(i, i + len);
    if(win.some(x => !x.n || x.n.indexOf(' ') >= 0)) continue;
    const key = win.map(x => x.n).join(' ');
    if(ingK[key] && i && /^(?:senza|con|piu|extra|aggiungi|aggiunta|doppi[oaei]?|poc[oahie]+|togli|niente|no|di|col)$/.test(toks[i - 1].n)) continue; /* b38.548 */
    if(map[key]) hit = { len, canon: map[key] };
   }
   if(hit){ out += t0.slice(pos, toks[i].s) + hit.canon; pos = toks[i + hit.len - 1].e; i += hit.len; }
   else i++;
  }
  return out + t0.slice(pos);
 }catch(e){ try{ bpWarn(e); }catch(_){} return text; }
}
(function(){
 if(window.__gemAlInit) return; window.__gemAlInit = true;
 const iv = setInterval(function(){
 if(typeof sb !== 'undefined' && sb){
 clearInterval(iv);
 gemAliasSync();
 try{ sb.channel('bp-alias').on('postgres_changes', { event: '*', schema: 'public', table: 'bp36_data', filter: 'key=eq.menu_aliases' }, function(){ gemAliasSync(); }).on('postgres_changes', { event: '*', schema: 'public', table: 'bp36_data', filter: 'key=eq.prt_alias' }, function(){ gemAliasSync(); }).subscribe(); }catch(e){ bpWarn(e); }
 }
 }, 1500);
 document.addEventListener('visibilitychange', function(){ if(!document.hidden) gemAliasSync(); });
 setInterval(function(){ if(!document.hidden && window.bpIsPeak && window.bpIsPeak()) gemAliasSync(); }, 300000);
 document.addEventListener('click', function(e){
 const b = e.target.closest && e.target.closest('#gemAliasSql'); if(!b) return;
 e.preventDefault();
 try{ navigator.clipboard.writeText(GEM_ALIAS_SQL); b.textContent = '✅ copiato: incollalo in Supabase › SQL Editor'; }
 catch(x){ prompt('Copia ed esegui in Supabase > SQL Editor:', GEM_ALIAS_SQL); }
 });
})();

(function(){
 if(document.getElementById('gemReviewCss')) return;
 const st = document.createElement('style');
 st.id = 'gemReviewCss';
 st.textContent = `
 #gemReviewBack{z-index:80}
 #gemReview{max-width:640px}
 #gemReview h3{margin:0 0 8px;font-size:1.1em}
 #gemReview .gem-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}
 #gemReview .gem-chip{background:#f1f3f5;border-radius:999px;padding:4px 10px;font-size:.85em;font-weight:700}
 #gemReview .gem-fields{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}
 #gemReview .gem-fields label{display:flex;flex-direction:column;font-size:.78em;font-weight:700;gap:2px}
 #gemReview .gem-fields .full{grid-column:1/-1}
 #gemReview input,#gemReview select{width:100%;box-sizing:border-box;min-height:40px}
 #gemReview .gem-row{border:1px solid var(--line,#e1e4e8);border-radius:12px;padding:8px;margin-bottom:8px}
 #gemReview .gem-row.ok{border-color:#12b76a;background:#f6fef9}
 #gemReview .gem-row.warn{border:2px solid #f5c542;background:#fffdf0}
 #gemReview .gem-row.bad{border:2px solid #f04438;background:#fef3f2}
 #gemReview .gem-al{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:4px 0;border-bottom:1px solid var(--line,#e1e4e8);font-size:.85em}
 #gemReview .gem-al button{min-height:32px;width:36px;flex:none}
 #gemReview .gem-lbl{font-size:.76em;font-weight:800;margin-bottom:5px}
 #gemReview .gem-row.ok .gem-lbl{color:#067647}
 #gemReview .gem-row.warn .gem-lbl{color:#b54708}
 #gemReview .gem-row.bad .gem-lbl{color:#b42318}
 #gemReview .gem-sum{display:none;align-items:center;gap:8px;cursor:pointer;font-weight:700;font-size:.92em}
 #gemReview .gem-sum .gem-edit{margin-inline-start:auto;opacity:.6}
 #gemReview #gemRows.compact .gem-row.ok:not(.open) .gem-r1,#gemReview #gemRows.compact .gem-row.ok:not(.open) .gem-r2,#gemReview #gemRows.compact .gem-row.ok:not(.open) .gem-src,#gemReview #gemRows.compact .gem-row.ok:not(.open) .gem-lbl{display:none}
 #gemReview #gemRows.compact .gem-row.ok:not(.open) .gem-sum{display:flex}
 #gemReview .gem-alts{display:none;flex-wrap:wrap;gap:6px;margin-top:8px}
 #gemReview .gem-alts button{min-height:38px;padding:4px 12px;border-radius:999px;font-weight:800;font-size:.85em;border:1.5px solid #d0d5dd;background:#fff;color:inherit}
 #gemReview .gem-alts .gem-okbtn{background:#12b76a;border-color:#12b76a;color:#fff}
 #gemReview .gem-legend{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 8px}
 #gemReview .gem-legend .lg{border-radius:999px;padding:4px 10px;font-size:.82em;font-weight:800}
 #gemReview .gem-legend .lg-ok{background:#d1fadf;color:#067647}
 #gemReview .gem-legend .lg-warn{background:#fef0c7;color:#b54708}
 #gemReview .gem-legend .lg-bad{background:#fee4e2;color:#b42318}
 #gemReview .gem-legend .lg-btn{margin-inline-start:auto;min-height:34px;padding:2px 10px;font-size:.8em;font-weight:700;border:1px solid #d0d5dd;background:transparent;color:inherit;border-radius:8px}
 #gemReview .unsure{background:#fffaeb;border-color:#f79009}
 #gemReview .gem-warn{background:#fffaeb;border:1px solid #f79009;border-radius:10px;padding:8px 10px;margin:0 0 8px;font-size:.88em;font-weight:700}
 #gemReview .gem-warn.red{background:#fef3f2;border-color:#f04438}
 #gemReview .gem-r1{display:flex;gap:6px;align-items:center}
 #gemReview .gem-r1 .gq{width:64px;flex:none;text-align:center}
 #gemReview .gem-r2{display:flex;gap:6px;margin-top:6px}
 #gemReview .gem-r2 .gs{width:110px;flex:none}
 #gemReview .gem-r2 .gx{flex:none;width:44px}
 #gemReview .gem-src{font-size:.78em;opacity:.75;margin-top:4px}
 #gemReview .gem-foot{display:flex;gap:8px;margin-top:12px}
 #gemReview .gem-foot button{flex:1;min-height:46px;font-weight:800}
 #gemReview .gem-meta{font-size:.78em;opacity:.8;margin-top:10px;display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap}
 body.dark-mode #gemReview .gem-chip{background:#1e293b}
 body.dark-mode #gemReview .gem-row.ok{background:#052e1a}body.dark-mode #gemReview .gem-row.bad{background:#3b0d0d;color:#fecaca}body.dark-mode #gemReview .gem-alts button:not(.gem-okbtn){background:#1e293b}body.dark-mode #gemReview .gem-row.warn,body.dark-mode #gemReview .unsure,body.dark-mode #gemReview .gem-warn{background:#3b2a0b;color:#fde68a}
 `;
 document.head.appendChild(st);
})();

function gemFmtMods(rem, add){
 return [...(rem || []).map(r => '-' + r), ...(add || []).map(a => '+' + a)].join(', ');
}
function gemParseMods(str){
 const rem = [], add = [];
 /* fix: le piattaforme (Glovo ecc.) danno "+cipolla -piccante" / "con cipolla senza piccante" senza virgola: spezza prima di ogni +, - o parola senza/con/extra/no/togli/aggiungi */
 String(str || '').split(/[,;]+/).flatMap(s => s.split(/\s+(?=(?:[+\-−–]\s*[^\s+\-−–])|(?:senza|con|extra|no|togli|aggiungi)\s+\S)/i)).map(x => x.trim()).filter(Boolean).forEach(x => {
 if(/^(\+|extra\s|con\s|aggiungi\s)/i.test(x)) add.push(x.replace(/^(\+|extra\s|con\s|aggiungi\s)\s*/i, '').trim());
 else rem.push(x.replace(/^([-−–]|senza\s|no\s|togli\s)\s*/i, '').trim());
 });
 return { rem: rem.filter(Boolean), add: add.filter(Boolean) };
}
function gemProductOptions(menu, selectedId){
 const byCat = {};
 menu.forEach(p => { (byCat[p.category || 'Menu'] = byCat[p.category || 'Menu'] || []).push(p); });
 let h = `<option value="">⚠️ Scegli prodotto…</option>`;
 Object.keys(byCat).forEach(cat => {
 h += `<optgroup label="${esc(cat)}">` + byCat[cat].map(p =>
 `<option value="${esc(p.id)}"${String(p.id) === String(selectedId) ? ' selected' : ''}>${esc(p.name)}</option>`).join('') + `</optgroup>`;
 });
 return h;
}

function gemCloseReview(){
 const b = el('gemReviewBack'); if(b) b.remove();
}

/* Punto d'ingresso: sostituisce la vecchia applyExtractedOrderObject */
/* v51: pulizia leggera dell'indirizzo letto dall'AI (abbreviazioni, maiuscole, civico) - NON aggiunge la citta' */
function gemCleanAddress(a){
 let t = String(a || '').replace(/\s+/g, ' ').replace(/\s*,\s*/g, ', ').trim();
 if(!t) return '';
 t = t.replace(/^v(?:\.\s*|\s+)(?=[a-zà-ù])/i, 'Via ').replace(/^vle(?:\.\s*|\s+)/i, 'Viale ')
 .replace(/^p\.?\s?zza\.?\s*/i, 'Piazza ').replace(/^c\.?\s?so\.?\s*/i, 'Corso ');
 t = t.replace(/\b(?:n|civico|numero|num)\.?\s*(?=\d)/ig, '');
 const low = new Set(['di','del','della','dei','delle','da','e','a','al','alla','dello','degli','d']);
 t = t.split(' ').map((w, i) => {
 if(/\d/.test(w) || /[\u0600-\u06ff]/.test(w)) return w;
 const lw = w.toLowerCase();
 return (i > 0 && low.has(lw)) ? lw : lw.charAt(0).toUpperCase() + lw.slice(1);
 }).join(' ');
 t = t.replace(/'([a-zà-ù])/g, (m, c) => "'" + c.toUpperCase()).replace(/([A-Za-zà-ù])(\d)/g, '$1 $2');
 return t.replace(/\s+/g, ' ').trim();
}

/* v51: avviso doppione - stesso cliente, stessi articoli, negli ultimi 20 minuti */
function gemDupCheck(phone, name, rows){
 try{
 if(window.bpCdFlowOk && window.bpCdFlowOk(phone)) return null; /* b38.209: مسودة مكالمة = مكالمة مستقلة */
 const agg = arr => {
 const m = {};
 arr.forEach(x => { const k = x.b + '|' + x.s; m[k] = (m[k] || 0) + x.q; });
 return Object.keys(m).sort().map(k => k + 'x' + m[k]).join(';');
 };
 const mine = (rows || []).filter(r => r && r.prod).map(r => ({
 b: gemNorm(r.prod.name),
 s: String(r.size || '').toLowerCase().includes('maxi') ? 'maxi' : 'normale',
 q: Math.min(Math.max(parseInt(r.qty, 10) || 1, 1), 50)
 }));
 if(!mine.length) return null;
 const want = agg(mine);
 const pk = normalizePhoneKey(phone), nk = gemNorm(name), now = Date.now();
 for(const o of orders){
 if(!o.created_at || now - new Date(o.created_at).getTime() > 20 * 60000) continue;
 if(normStatus(o.status) === 'Annullato') continue;
 const samePhone = pk.length >= 6 && normalizePhoneKey(o.phone) === pk;
 const sameName = pk.length < 6 && nk && gemNorm(o.customer_name) === nk;
 if(!samePhone && !sameName) continue;
 const its = itemsByOrder.get(o.id) || [];
 if(!its.length) continue;
 const theirs = its.map(it => ({
 b: gemNorm(splitProductAndMods(it.product_name).baseName),
 s: String(it.size || '').toLowerCase().includes('maxi') ? 'maxi' : 'normale',
 q: Math.max(parseInt(it.quantity, 10) || 1, 1)
 }));
 if(agg(theirs) === want) return o;
 }
 }catch(e){ bpWarn(e); }
 return null;
}
function gemDupText(o){
 let hh = '';
 try{ hh = new Date(o.created_at).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }); }catch(e){}
 return `Possibile doppione: ordine #${o.id}${o.customer_name ? ' di ' + o.customer_name : ''} alle ${hh} con gli stessi articoli.`;
}

function applyExtractedOrderObject(parsed){
 if(!parsed) return;
 /* b38.6: «Patatine Fritte» a parte + una metà Patatosa nella stessa estrazione = probabilmente la stessa cosa: la riga va controllata */
 try{
  const __its = Array.isArray(parsed.items) ? parsed.items : [];
  const __pt = __its.some(it => it && it.gustiN && (it.gusti || []).some(g => /patat/i.test(String(g.nome || ''))));
  if(__pt) __its.forEach(it => { if(it && !it.gustiN && /^\s*(?:porzion[ei]\s+(?:di\s+)?)?patatine(?:\s+fritte)?\s*$/i.test(String(it.name || ''))){ it.confidence = 'low'; it.__pwarn = '⚠️ forse è già la metà Patatosa della pizza? · يمكن هي نفس نص البطاطس اللي على البيتزا'; } });
 }catch(e){}
 if(parsed.transcript) el('voiceSmartInput').value = parsed.transcript;
 const menu = getActiveMenu();
 if(parsed.address) parsed.address = gemCleanAddress(parsed.address);
 let items = (Array.isArray(parsed.items) ? parsed.items : []).filter(it => String(it.name || it.rawText || '').trim());
 const __gItems = items.filter(it => it && it.gustiN);
 if(__gItems.length){ /* v122: le pizze a gusti vanno nel carrello come UNA riga (voce/AI), il resto passa dalla revisione */
 items = items.filter(it => !(it && it.gustiN)); parsed.items = items;
 if(parsed.platform) parsed.__gusti = __gItems; /* b38.517: أنصاف المنصة بتدخل مع باقي أصنافها بعد قرار السلة، مش قبله */
 else __gItems.forEach(it => { try{ window.bpGustiFromAI(it); }catch(e){ bpWarn(e); } });
 if(!items.length){ gemCommitOrder(parsed, [], []); return; }
 }
 items.forEach(it => {
 it.__rem0 = (it.removed || []).slice(); it.__add0 = (it.added || []).slice();
 it.removed = (it.removed || []).map(gemIngAlias); it.added = (it.added || []).map(gemIngAlias);
 });
 const rows = items.map(it => {
 const mi = gemMatchInfo(it.name, menu);
 return { it, prod: mi.prod, fuzzy: !!mi.prod && !mi.sure, low: String(it.confidence || '').toLowerCase() === 'low' };
 });
 const unc = new Set(Array.isArray(parsed.uncertainFields) ? parsed.uncertainFields.map(String) : []);
 if(parsed.phone){ const dg = String(parsed.phone).replace(/\D/g, '').length; if(dg < 6 || dg > 13) unc.add('phone'); }
 parsed.__unc = Array.from(unc);
 const dup = gemDupCheck(parsed.phone, parsed.customerName, rows.map(r => ({ prod: r.prod, size: r.it.size, qty: r.it.quantity })));
 parsed.__dup = dup ? gemDupText(dup) : '';
 const allOk = rows.length > 0 && rows.every(r => r.prod && !r.fuzzy && !r.low) && !unc.size && !dup && !(parsed.platform && !(parsed.platformTotal > 0)) && !(parsed.platform && cart.size); /* b38.517: السلة فيها أوردر تاني = لازم سؤال */
 if(localStorage.getItem('bp_gem_autoconfirm') === '1' && allOk){
 gemCommitOrder(parsed, rows.map(r => ({
 prod: r.prod, size: r.it.size, qty: r.it.quantity,
 rem: r.it.removed, add: r.it.added, menu: !!r.it.menu
 })), []);
 return;
 }
 gemShowReview(parsed, rows, menu);
}

function gemShowReview(parsed, rows, menu){
 gemCloseReview();
 const chips = [];
 if(parsed.orderType && ['Consegna','Asporto','Tavolo'].includes(parsed.orderType)) chips.push(parsed.orderType === 'Tavolo' ? '🍽️ Tavolo ' + (parsed.tableNo || '?') : '🛵 ' + parsed.orderType);
 if(parsed.deliveryTime) chips.push('⏰ ' + parsed.deliveryTime + (parsed.__autoTime ? ' (auto +' + GEM_AUTO_TIME_MIN + '′)' : '') + ((parsed.__unc || []).includes('deliveryTime') ? ' ❓' : ''));
 if(parsed.platform) chips.push('📲 ' + parsed.platform + (parsed.platformOrderNo ? ' #' + parsed.platformOrderNo : '') + (parsed.platformTotal > 0 ? ' · €' + Number(parsed.platformTotal).toFixed(2) : ''));
 if(parsed.paymentMethod) chips.push('💳 ' + parsed.paymentMethod);
 if(parsed.cashGiven && Number(parsed.cashGiven) > 0) chips.push('💶 Paga con €' + Number(parsed.cashGiven));

 const back = document.createElement('div');
 back.id = 'gemReviewBack';
 back.className = 'modal-backdrop';
 const aliasN = Object.keys(gemAliasLoad()).length;
 back.innerHTML = `
 <div class="modal" id="gemReview">
 <h3>🔎 Controlla l'ordine prima di aggiungerlo</h3>
 ${parsed.__dup ? `<div class="gem-warn red">⚠️ ${esc(parsed.__dup)}</div>` : ''}
 ${(parsed.__unc || []).length ? `<div class="gem-warn">❓ L'AI non è sicura di: ${(parsed.__unc || []).map(f => esc(({customerName:'Cliente',phone:'Telefono',address:'Indirizzo',deliveryTime:'Orario',cashGiven:'Resto',notes:'Note'})[f] || f)).join(', ')}</div>` : ''}
 <div class="gem-legend" id="gemLegend"></div>
 <div class="gem-chips">${chips.map(c => `<span class="gem-chip">${esc(c)}</span>`).join('') || '<span class="gem-chip">Nessun orario/pagamento rilevato</span>'}</div>
 <div class="gem-fields">
 <label>👤 Cliente<input id="gemF_name" class="${(parsed.__unc || []).includes('customerName') ? 'unsure' : ''}" value="${esc(parsed.customerName || '')}"></label>
 <label>📞 Telefono<input id="gemF_phone" inputmode="tel" class="${(parsed.__unc || []).includes('phone') ? 'unsure' : ''}" value="${esc(parsed.phone || '')}"></label>
 <label class="full">📍 Indirizzo<input id="gemF_addr" class="${(parsed.__unc || []).includes('address') ? 'unsure' : ''}" value="${esc(parsed.address || '')}"></label>
 <label>📲 Piattaforma<select id="gemF_plat"><option value="">— nessuna —</option><option value="Deliveroo"${parsed.platform === 'Deliveroo' ? ' selected' : ''}>Deliveroo</option><option value="Glovo"${parsed.platform === 'Glovo' ? ' selected' : ''}>Glovo</option><option value="Just Eat"${parsed.platform === 'Just Eat' ? ' selected' : ''}>Just Eat</option></select></label>
 <label>💶 Totale scontrino €<input id="gemF_ptot" inputmode="decimal" value="${parsed.platformTotal > 0 ? esc(String(parsed.platformTotal)) : ''}" placeholder="es. 27.00"></label>
 <label class="full">📝 Note<input id="gemF_notes" class="${(parsed.__unc || []).includes('notes') ? 'unsure' : ''}" value="${esc(parsed.notes || '')}"></label>
 </div>
 <div id="gemRows"></div>
 <button type="button" class="secondary btn-sm" id="gemAddRow">➕ Aggiungi riga</button>
 <label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:.85em">
 <input type="checkbox" id="gemAuto" style="width:22px;height:22px;min-height:0" ${localStorage.getItem('bp_gem_autoconfirm') === '1' ? 'checked' : ''}>
 <span>Salta questa schermata quando tutto è riconosciuto</span>
 </label>
 <div class="gem-foot">
 <button type="button" class="secondary" id="gemCancel">✖ Annulla</button>
 <button type="button" class="green" id="gemOk">✅ Conferma e aggiungi</button>
 </div>
 <div class="gem-meta"><span>🧠 Nomi appresi: <strong id="gemAliasCount">${aliasN}</strong> · <span id="gemAliasSt"></span></span>
 <span><a href="#" id="gemAliasList">elenco</a> · <a href="#" id="gemAliasReset">azzera</a></span></div>
 <div id="gemAliasPanel" style="display:none"></div>
 </div>`;
 document.body.appendChild(back);
 gemAliasPaint();
 gemAliasSync();

 const rowsBox = back.querySelector('#gemRows');
 let showAllOk = false;
 function updLegend(){
  const c = { ok: 0, warn: 0, bad: 0 };
  rowsBox.querySelectorAll('.gem-row').forEach(x => { c[x.dataset.lvl || 'bad']++; });
  const non = c.warn + c.bad, lg = back.querySelector('#gemLegend');
  if(!lg) return;
  lg.innerHTML = non === 0
   ? `<span class="lg lg-ok">✅ Tutto riconosciuto (${c.ok})</span>`
   : (c.ok ? `<span class="lg lg-ok">✅ ${c.ok} sicure</span>` : '') + (c.warn ? `<span class="lg lg-warn">🟡 ${c.warn} da controllare</span>` : '') + (c.bad ? `<span class="lg lg-bad">🔴 ${c.bad} da scegliere</span>` : '')
     + (c.ok ? `<button type="button" class="lg-btn" id="gemShowOk">${showAllOk ? 'Nascondi le sicure' : '👁 Mostra anche le sicure'}</button>` : '');
  rowsBox.classList.toggle('compact', non > 0 && c.ok > 0 && !showAllOk && (typeof bpFeat !== 'function' || bpFeat('confColors')));
 }
 back.querySelector('#gemLegend').onclick = (e) => { if(e.target.closest('#gemShowOk')){ showAllOk = !showAllOk; updLegend(); } };
 function addRow(r){
 const it = r.it || { name: '', size: 'Normale', quantity: 1, removed: [], added: [] };
 const isNormSz0 = !/maxi|baby/i.test(String(it.size || ''));
 const doughAI = isNormSz0 ? ((it.added || []).map(x => String(x).trim()).map(x => /integrale/i.test(x) ? 'Integrale' : (/glutin|gluten/i.test(x) ? 'Senza glutine' : '')).find(Boolean) || '') : '';
 const d = document.createElement('div');
 d.className = 'gem-row';
 d.dataset.auto = r.prod ? String(r.prod.id) : '';
 d.dataset.ai = String(it.name || it.rawText || '');
 d.dataset.rem0 = JSON.stringify(it.__rem0 || []); d.dataset.add0 = JSON.stringify(it.__add0 || []);
 d.dataset.fz = r.fuzzy ? '1' : '';
 d.innerHTML = `
 <div class="gem-lbl"></div>
 <div class="gem-sum"><span class="gem-sumtxt"></span><span class="gem-edit">✏️</span></div>
 <div class="gem-r1">
 <input class="gq" type="number" min="1" max="50" inputmode="numeric" value="${Math.min(Math.max(parseInt(it.quantity, 10) || 1, 1), 50)}">
 <select class="gp">${gemProductOptions(menu, r.prod ? r.prod.id : '')}</select>
 </div>
 <div class="gem-r2">
 <select class="gs"><option>Normale</option><option>Maxi</option><option>Baby</option><option value="Integrale">🌾 Integrale</option><option value="Senza glutine">🚫 Senza glutine</option></select>
 <label class="gmn-l" style="display:flex;align-items:center;gap:4px;white-space:nowrap;font-size:.8em;font-weight:700"><input type="checkbox" class="gmn" style="width:20px;height:20px;min-height:0">🍟🥤 Menu</label>
 <input class="gm" placeholder="Modifiche: -cipolla, +mozzarella" value="${esc(gemFmtMods(it.removed, (it.added || []).filter(x => !(isNormSz0 && /^\+?\s*(impasto\s+)?(integrale|senza\s+glutine|gluten[\s-]*free)$/i.test(String(x).trim())))))}">
 <button type="button" class="secondary gx" title="Rimuovi riga">🗑️</button>
 </div>
 <div class="gem-alts"></div>
 ${d.dataset.ai ? `<div class="gem-src">Letto dall'AI: «${esc(d.dataset.ai)}»${r.prod && r.low ? ' · ❓ <strong>AI incerta: verifica</strong>' : ''}${r.prod && r.fuzzy ? ' · ≈ <strong>abbinato per somiglianza</strong>' : ''}${r.it && r.it.__pwarn ? '<br><strong>' + esc(r.it.__pwarn) + '</strong>' : ''}</div>` : ''}`;
 const gs = d.querySelector('.gs'), gp = d.querySelector('.gp');
 gs.value = /maxi/i.test(String(it.size || '')) ? 'Maxi' : (/baby/i.test(String(it.size || '')) ? 'Baby' : (doughAI || 'Normale'));
 d.querySelector('.gmn').checked = !!it.menu;
 let fell = false;
 const syncSize = () => {
 const p = menu.find(x => String(x.id) === gp.value);
 const hasMaxi = !!(p && p.price_maxi != null && Number(p.price_maxi) > 0);
 gs.querySelector('option:nth-child(2)').disabled = !hasMaxi;
 const mn = d.querySelector('.gmn'); const nSz = (gs.value === 'Maxi' || gs.value === 'Baby'); if(mn){ if(nSz) mn.checked = false; mn.disabled = nSz; }
 const isPz = !!(p && /pizz|calzon/i.test(String(p.category || '') + ' ' + String(p.name || ''))); Array.prototype.forEach.call(gs.querySelectorAll('option[value="Integrale"],option[value="Senza glutine"]'), o => { o.disabled = !isPz; }); if(!isPz && (gs.value === 'Integrale' || gs.value === 'Senza glutine')) gs.value = 'Normale';
 fell = false;
 if(!hasMaxi && gs.value === 'Maxi'){ gs.value = 'Normale'; fell = !!p; }
 };
 const alts = d.querySelector('.gem-alts');
 d._alts = r.it ? gemRankMatches(d.dataset.ai, menu, 3, r.prod ? r.prod.id : '') : [];
 const refreshSum = () => {
 const p = menu.find(x => String(x.id) === gp.value);
 const q = d.querySelector('.gq').value || '1', sz = gs.value, mods = d.querySelector('.gm').value.trim();
 d.querySelector('.gem-sumtxt').textContent = `${q}× ${p ? p.name : '?'}${sz !== 'Normale' ? ' · ' + sz : ''}${d.querySelector('.gmn').checked ? ' · Menu' : ''}${mods ? ' · ' + mods : ''}`;
 };
 /* livelli di fiducia: ok (verde) / warn (giallo) / bad (rosso) */
 const setLvl = (lvl, reason, kind) => {
 d.dataset.lvl = lvl; d.dataset.kind = kind || '';
 d.classList.remove('ok', 'warn', 'bad'); d.classList.add(lvl);
 d.querySelector('.gem-lbl').innerHTML = lvl === 'ok' ? '✅ Riconosciuta' : lvl === 'warn' ? '🟡 Da controllare' + (reason ? ' · ' + esc(reason) : '') : '🔴 Non riconosciuta · scegli il prodotto';
 let h = '';
 if(lvl === 'warn') h += '<button type="button" class="gem-okbtn">✓ Va bene</button>';
 if(lvl === 'bad' || (lvl === 'warn' && kind === 'match')) h += d._alts.map(a => `<button type="button" class="gem-alt" data-id="${esc(a.prod.id)}">${esc(a.prod.name)}</button>`).join('');
 alts.innerHTML = h; alts.style.display = h ? 'flex' : 'none';
 refreshSum(); updLegend();
 };
 gp.onchange = () => {
 syncSize();
 const p = menu.find(x => String(x.id) === gp.value);
 if(!p) setLvl('bad');
 else if(fell) setLvl('warn', 'Maxi non disponibile: messa Normale', 'size');
 else setLvl('ok');
 };
 gs.onchange = () => { syncSize(); refreshSum(); };
 d.addEventListener('input', refreshSum); d.addEventListener('change', refreshSum);
 d.addEventListener('click', (e) => {
 const alt = e.target.closest('.gem-alt'), okb = e.target.closest('.gem-okbtn');
 if(alt){ gp.value = alt.dataset.id; gp.onchange(); }
 else if(okb){ if(d.dataset.fz === '1') d.dataset.cf = '1'; setLvl('ok'); }
 else if(e.target.closest('.gem-sum')){ d.classList.toggle('open'); }
 });
 d.querySelector('.gx').onclick = () => { d.remove(); updLegend(); };
 syncSize();
 d.dataset.q0 = d.querySelector('.gq').value; d.dataset.s0 = gs.value; d.dataset.m0 = d.querySelector('.gm').value.trim(); d.dataset.p0 = gp.value;
 rowsBox.appendChild(d);
 const pNow = menu.find(x => String(x.id) === gp.value);
 if(!pNow) setLvl('bad');
 else if(r.low) setLvl('warn', 'AI incerta', 'match');
 else if(r.fuzzy) setLvl('warn', 'abbinata per somiglianza', 'match');
 else if(fell) setLvl('warn', 'Maxi non disponibile: messa Normale', 'size');
 else setLvl('ok');
 }
 rows.forEach(addRow);
 if(!rows.length) addRow({ it: null, prod: null });
 back.querySelector('#gemAddRow').onclick = () => addRow({ it: null, prod: null });
 back.querySelector('#gemCancel').onclick = () => { gemCloseReview(); setVoiceMsg('❎ Ordine annullato. Il testo resta nella casella: puoi rielaborarlo.', ''); };
 const paintAliasPanel = () => {
 const pn = back.querySelector('#gemAliasPanel'); if(!pn || pn.style.display === 'none') return;
 const es = gemAliasEntries().map(e => ({ e, lb: gemAliasLabel(e.p, menu) })).filter(x => x.lb);
 pn.innerHTML = es.length ? es.map(x => `<div class="gem-al"><span>«${esc(x.e.k)}» → ${esc(x.lb)}</span><button type="button" class="secondary" data-k="${esc(x.e.k)}" title="Dimentica">✕</button></div>`).join('') : '<div class="gem-src">Nessun nome appreso.</div>';
 };
 back.querySelector('#gemAliasList').onclick = (e) => { e.preventDefault(); const pn = back.querySelector('#gemAliasPanel'); pn.style.display = pn.style.display === 'none' ? 'block' : 'none'; paintAliasPanel(); };
 back.querySelector('#gemAliasPanel').onclick = (e) => { const b = e.target.closest('button[data-k]'); if(b){ gemAliasDel(b.dataset.k); paintAliasPanel(); } };
 back.querySelector('#gemAliasReset').onclick = (e) => {
 e.preventDefault();
 if(confirm('Cancellare tutti i nomi appresi su TUTTI i dispositivi?')) gemAliasClear();
 };
 back.querySelector('#gemOk').onclick = () => {
 try{ localStorage.setItem('bp_gem_autoconfirm', back.querySelector('#gemAuto').checked ? '1' : '0'); }catch(e){ bpWarn(e); }
 const edited = Object.assign({}, parsed, {
 customerName: back.querySelector('#gemF_name').value.trim(),
 phone: back.querySelector('#gemF_phone').value.trim(),
 address: back.querySelector('#gemF_addr').value.trim(),
 notes: back.querySelector('#gemF_notes').value.trim(),
 platform: back.querySelector('#gemF_plat').value,
 platformTotal: (function(){ const n = parseFloat(String(back.querySelector('#gemF_ptot').value || '').replace(',', '.')); return isNaN(n) || n <= 0 ? 0 : Math.round(n * 100) / 100; })()
 });
 if(edited.platform){ edited.orderType = 'Asporto'; edited.address = ''; }
 const final = [], learned = [], skipped = [];
 rowsBox.querySelectorAll('.gem-row').forEach(d => {
 const pid = d.querySelector('.gp').value;
 const prod = menu.find(x => String(x.id) === pid);
 if(!prod){ if(d.dataset.ai) skipped.push(d.dataset.ai); return; }
 const mods = gemParseMods(d.querySelector('.gm').value);
 const gsv = d.querySelector('.gs').value, isDough = gsv === 'Integrale' || gsv === 'Senza glutine', addL = (mods.add || []).filter(x => !(isDough && /integrale|glutin|gluten/i.test(String(x))));
 if(isDough) addL.unshift(gsv);
 final.push({ prod, size: isDough ? 'Normale' : gsv, qty: d.querySelector('.gq').value, rem: mods.rem, add: addL, menu: d.querySelector('.gmn').checked && (gsv === 'Normale' || isDough) });
 const canLearn = typeof bpFeat !== 'function' || bpFeat('learn');
 if(canLearn && d.dataset.ai && (d.dataset.auto !== String(prod.id) || d.dataset.cf === '1') && gemAliasSet(d.dataset.ai, prod.id)) learned.push(`«${d.dataset.ai}» → ${prod.name}`);
 try{ if(canLearn){ gemLearnIng(JSON.parse(d.dataset.rem0 || '[]'), mods.rem, learned); gemLearnIng(JSON.parse(d.dataset.add0 || '[]'), mods.add, learned); } }catch(_e){ bpWarn(_e); }
 try{
 const ch = [];
 if(d.dataset.p0 !== undefined && d.dataset.p0 !== String(prod.id)){ const p0 = menu.find(x => String(x.id) === d.dataset.p0); ch.push((p0 ? p0.name : (d.dataset.ai || '?')) + ' → ' + prod.name); }
 if(d.dataset.q0 !== undefined && d.dataset.q0 !== String(d.querySelector('.gq').value)) ch.push('qtà ' + d.dataset.q0 + '→' + d.querySelector('.gq').value);
 if(d.dataset.s0 !== undefined && d.dataset.s0 !== d.querySelector('.gs').value) ch.push('formato ' + d.dataset.s0 + '→' + d.querySelector('.gs').value);
 if(d.dataset.m0 !== undefined && d.dataset.m0 !== d.querySelector('.gm').value.trim()) ch.push('extra «' + d.dataset.m0 + '» → «' + d.querySelector('.gm').value.trim() + '»');
 if(ch.length && typeof bpLog === 'function') bpLog('rev', (window.__bpSaid && Date.now() - window.__bpSaid.t < 900000) ? window.__bpSaid.text : (d.dataset.ai || ''), ch.join('; '));
 }catch(_e){ bpWarn(_e); }
 });
 const dup2 = gemDupCheck(edited.phone, edited.customerName, final);
 if(dup2 && !confirm('⚠️ ' + gemDupText(dup2) + '\n\nAggiungere comunque?')) return;
 gemCloseReview();
 gemCommitOrder(edited, final, skipped, learned);
 };
}

/* Scrive davvero i campi e il carrello (logica della vecchia applyExtractedOrderObject) */
function gemCommitOrder(parsed, finalRows, skipped, learned){
 /* b38.517: صورة منصة والسلة فيها أوردر تاني: يا إما اللي في السلة يتركن في تاب لوحده، يا إما نزوّد عليه والفرق يتحسب على أصناف المنصة بس (قبلها كان بيعمل خصم يخفي الخلط) */
 let __base0 = 0;
 if(parsed && parsed.platform && cart.size && !(typeof editingOrderId !== 'undefined' && editingOrderId)){
  let __mx = parsed.__mix; if(!__mx) __mx = confirm(bpL('Nel carrello c’è già un altro ordine. OK = lo tengo da parte e apro ' + parsed.platform + ' da solo. Annulla = aggiungo tutto allo stesso ordine.', 'السلة فيها أوردر تاني. OK = يتركن على جنب وأوردر ' + parsed.platform + ' يتفتح لوحده. إلغاء = كله يتزوّد على نفس الأوردر.')) ? 'new' : 'add';
  if(__mx === 'new' && !(window.bpPar && bpPar.free())){ try{ ssToast(bpL('Tutte le schede sono piene: chiudi un ordine e riprova.', 'كل التابات مليانة: خلّص أوردر وجرّب تاني.'), true); }catch(e){} return false; }
  if(__mx === 'add') try{ __base0 = getGrandTotal(); }catch(e){}
 }
 if(parsed && parsed.__gusti){ const __gu = parsed.__gusti; parsed.__gusti = null; __gu.forEach(it => { try{ window.bpGustiFromAI(it); }catch(e){ bpWarn(e); } }); }
 let infoLog = [];
 window.__bpSaid = {t: Date.now(), type: parsed.orderType || '', pay: parsed.paymentMethod || ''}; /* b38.454 */
 if(parsed.customerName){ el('customer').value = String(parsed.customerName).trim(); }
 if(parsed.phone){
 let ph = String(parsed.phone).replace(/[^\d+]/g, '');
 if(ph.replace(/\D/g, '').length >= 6) el('phone').value = ph;
 }
 if(parsed.address){
 el('type').value = 'Consegna';
 toggleAddress();
 el('address').value = String(parsed.address).trim();
 }

 if(!parsed.platform){ enrichFieldsFromCustomerDirectory(); checkAndShowLastOrderBanner(); } /* b38.529: il cliente dell'app non si completa dalla rubrica */

 if(el('customer').value) infoLog.push(`👤 <strong>${esc(el('customer').value)}</strong>`);
 if(el('phone').value) infoLog.push(`📞 ${esc(el('phone').value)}`);
 if(el('address').value) infoLog.push(`📍 <strong>${esc(el('address').value)}</strong>`);

 if(parsed.orderType && ['Consegna','Asporto','Tavolo'].includes(parsed.orderType)){
 el('type').value = parsed.orderType;
 toggleAddress();
 if(parsed.orderType === 'Tavolo'){ try{ if(window.bpvApplyRoute) window.bpvApplyRoute({type: 'Tavolo', table: parsed.tableNo ? String(parsed.tableNo) : ''}); else if(parsed.tableNo && el('tableNo')) el('tableNo').value = parsed.tableNo; }catch(_e){} }
 infoLog.push(`🛵 ${parsed.orderType}`);
 }
 if(parsed.deliveryTime){
 setDeliveryTimeDropdown(parsed.deliveryTime);
 infoLog.push(`⏰ <strong>${esc(getSelectedDeliveryTime())}</strong>`);
 }
 if(parsed.paymentMethod && ['Contanti','Carta','Altro'].includes(parsed.paymentMethod)){
 el('payment').value = parsed.paymentMethod;
 onPaymentMethodChange();
 infoLog.push(`💳 ${parsed.paymentMethod}`);
 }
 if(parsed.cashGiven && Number(parsed.cashGiven) > 0){
 el('payment').value = 'Contanti';
 onPaymentMethodChange();
 el('cashGivenInput').value = Number(parsed.cashGiven);
 infoLog.push(`💶 Paga con: €${Number(parsed.cashGiven)}`);
 }
 if(parsed.notes){
 el('notes').value = parsed.notes;
 infoLog.push(`📝 ${esc(parsed.notes)}`);
 }

 const cleanIng = x => /^\s*(?:\+\s*)?(?:senza\s+glutin\w*|gluten[\s-]*free)\s*$/i.test(String(x || '')) ? 'Senza glutine' : String(x || '').replace(/^\s*(senza|no|togli|aggiungi|aggiunta|extra|con)\s+/i, '').trim();
 let addedItemsLog = [];
 (finalRows || []).forEach(r => {
 let prod = r.prod;
 let isMaxi = String(r.size || '').toLowerCase().includes('maxi') && prod.price_maxi != null && Number(prod.price_maxi) > 0;
 let size = isMaxi ? 'Maxi' : 'Normale';
 let price = isMaxi ? Number(prod.price_maxi) : Number(prod.price_normal || 0);
 let qty = Math.min(Math.max(parseInt(r.qty, 10) || 1, 1), 50);
 let rem = (Array.isArray(r.rem) ? r.rem : []).map(cleanIng).filter(Boolean);
 let add = (Array.isArray(r.add) ? r.add : []).map(cleanIng).filter(Boolean);
 try{ if(window.bpSmartExtras){ let __rr = window.bpSmartExtras([...rem.map(x => 'senza ' + x), ...add].join(' '), prod, rem, add); rem = __rr.removed; add = __rr.added; } }catch(_e){}
 { /* b38.547: «salsa piccante a parte» = على جنب بس، من غير ما تتزوّد جوّه كمان */ const __ap = add.filter(x => / a parte$/i.test(x)).map(x => ingNorm(x).replace(/ a parte$/, '')); if(__ap.length){ const __in = x => { const n = ingNorm(x); return / a parte$/.test(n) || !(__ap.indexOf(n) >= 0 || (__ap.indexOf('salse') >= 0 && /^sals[ae] /.test(n)) || (n === 'piccante' && __ap.indexOf('salsa piccante') >= 0)); }; add = add.filter(__in).map(x => / a parte$/i.test(x) ? x.charAt(0).toUpperCase() + x.slice(1) : x); rem = rem.filter(__in); } }
 add = gemDedupeBaseExtras(prod.name, add);
 try{ const __rs = window.bpRecipeFit && window.bpRecipeFit(prod, isMaxi ? 'Maxi' : 'Normale', rem, add); if(__rs && !/baby/i.test(String(r.size || ''))){ prod = __rs.p; rem = __rs.rem; add = __rs.add; price = isMaxi ? Number(prod.price_maxi) : Number(prod.price_normal || 0); } }catch(_e){} /* b38.75: ricetta uguale a un'altra pizza = quella pizza */
 const __before = new Map(); cart.forEach((v, k) => __before.set(k, v.qty));
addVoiceItemToCart(prod, size, price, qty, rem, add);
// chiave REALE della riga nel carrello (con extra a pagamento la chiave cambia: ingredienti canonici + "ext2"), cosi' Menu/Baby si applicano alla riga giusta
let __realKey = null; cart.forEach((v, k) => { if(__realKey === null && (!__before.has(k) || v.qty > __before.get(k))) __realKey = k; });
 /* b38.493: nota libera della riga (es. «meno sale») sotto il suo prodotto; se la riga esisteva gia' si separa */
 try{ const __nt = String(r.note || '').trim(), __v = __nt && __realKey && cart.get(__realKey); if(__v){ if(__before.has(__realKey)){ __v.qty -= qty; __realKey += '|n:' + __nt.toLowerCase(); cart.set(__realKey, Object.assign({}, __v, { qty: qty, itemNote: __nt })); } else __v.itemNote = __nt; } }catch(_e){}
 // formato "Menu" (is_menu): attiva il flag +Bibita +Patatine (supplemento a listino) su ogni unità, tranne se il prodotto è già un "Menu ..." a listino
 const asMenu = !!r.menu && size === 'Normale' && !/baby|maxi/i.test(String(r.size || '')) && !/^\s*men[uù]/i.test(String(prod.category || '')) && !/^men[uù]\b/i.test(String(prod.name || ''));
 const isBaby = /baby/i.test(String(r.size || ''));
 const uq = a => [...new Set((a || []).map(x => String(x).trim().toLowerCase()).filter(x => x.length >= 2))];
 let tk = __realKey || `${prod.id}-${size}-${[...uq(rem), ...uq(add)].join('_') || 'base'}`;
 // Baby: a listino non esiste un prezzo Baby -> prezzo Normale + nota "Baby" su riga separata
 if(isBaby){
 const it0 = cart.get(tk);
 if(it0){
 const bk = tk + '~baby' + (asMenu ? 'M' : ''), exb = cart.get(bk), moved = Math.min(qty, it0.qty);
 if(exb){ exb.qty += moved; } else { const c = JSON.parse(JSON.stringify(it0)); c.qty = moved; c.size = 'Baby'; c.itemNote = ''; cart.set(bk, c); }
 if(moved >= it0.qty) cart.delete(tk); else it0.qty -= moved;
 tk = bk;
 }
 }
 if(asMenu && typeof window.bpToggleMenu === 'function'){
 for(let n = 0; n < qty; n++){ const ci = cart.get(tk); if(ci && !ci.menu) window.bpToggleMenu(tk); }
 try{ if(window.bpNormalizeMenuKeys) window.bpNormalizeMenuKeys(); }catch(_e){}
 }
 let modStr = [asMenu ? '🍟🥤 Menu' : '', isBaby ? '👶 Baby' : '', ...rem.map(x => `🚫 Senza ${esc(x)}`), ...add.map(a => `➕ ${esc(a)}`)].filter(Boolean).join(' ');
 addedItemsLog.push(`<strong>${qty}× ${esc(prod.name)} (${size})</strong> ${modStr}`);
 });
  /* ---- Piattaforme (Deliveroo / Glovo / Just Eat): etichetta cliente, n. ordine, differenza prezzo come Aggiunta manuale ---- */
  let __platLog = '';
  try{
   if(parsed.platform){
    const pn = parsed.platform;
    let nm = String(el('customer').value || parsed.customerName || '').replace(/\s*·\s*🛵\s*(Deliveroo|Glovo|Just Eat)\s*$/i, '').replace(/\s*\((Deliveroo|Glovo|Just Eat)\)\s*$/i, '').replace(/^#[\d-]+\s*/, '').trim();
    /* b38.576: l'ordine dell'app si riconosce dal suo numero, non dal nome (nomi uguali fra app diverse) */
    if(/@/.test(nm)) nm = ''; const __no = String(parsed.platformOrderNo || '').replace(/\s+/g, '').replace(/^#/, ''); if(__no) nm = '#' + __no + (nm ? ' ' + nm : '');
    el('customer').value = (nm ? nm + ' ' : '') + '(' + pn + ')';
    if(parsed.platformPhone) try{ bpPlatPhone(parsed.platformPhone, true); }catch(_l){}
    /* Just Eat con indirizzo sullo scontrino = lo consegniamo noi: tipo e indirizzo di QUESTO scontrino, mai dalla rubrica */
    if(pn === 'Just Eat' && String(parsed.platformAddress || '').trim().length > 5 && !(typeof editingOrderId !== 'undefined' && editingOrderId)){ let __ja = String(parsed.platformAddress).trim(); try{ __ja = gemCleanAddress(__ja) || __ja; }catch(_c){} el('type').value = 'Consegna'; toggleAddress(); el('address').value = __ja.replace(/,?\s*\b\d{5}\s+/, ', ').trim(); }
    const tag = pn + (parsed.platformOrderNo ? ' #' + parsed.platformOrderNo : '');
    const cur = String(el('notes').value || '').trim();
    if(cur.indexOf(tag) < 0) el('notes').value = (cur ? cur + ' · ' : '') + tag;
    try{
     let pa = String(parsed.platformAddress || '').trim();
     if(pa){ try{ pa = gemCleanAddress(pa) || pa; }catch(_c){} }
     if(pa){
      const cur2 = String(el('notes').value || '').trim();
      if(cur2.indexOf(pa) < 0) el('notes').value = (cur2 ? cur2 + ' · ' : '') + '📍 ' + pa;
      __platLog += (__platLog ? '<br>' : '') + `📍 Indirizzo dallo scontrino: <strong>${esc(pa)}</strong>`;
     }
    }catch(_pa){ bpWarn(_pa); }
    try{
     const pp = String(parsed.platformPhone || '').trim(), pcode = String(parsed.platformCode || '').trim();
     const cph = String(el('phone').value || '').trim();
     let bits = [];
     /* b38.56: numero della piattaforma nel campo telefono (cliccabile) quando il cliente non ha un numero diretto; codice di verifica nelle note */
     if(pp && !cph){ try{ el('phone').value = pp; el('phone').dispatchEvent(new Event('input', {bubbles:true})); }catch(_pf){ bpWarn(_pf); } if(pcode) bits.push('🔑 Codice verifica: ' + pcode); }
     else {
      if(pp) bits.push('📞 Piattaforma: ' + pp + (pcode ? ' (codice ' + pcode + ')' : ''));
      if(cph) bits.push('📞 Cliente: ' + cph);
     }
     if(bits.length){
      const cur3 = String(el('notes').value || '').trim();
      if(cur3.indexOf('📞 Piattaforma') < 0 && cur3.indexOf('📞 Cliente') < 0 && cur3.indexOf('🔑 Codice verifica') < 0) el('notes').value = (cur3 ? cur3 + ' · ' : '') + bits.join(' · ');
      __platLog += (__platLog ? '<br>' : '') + bits.map(esc).join(' · ');
     }
    }catch(_ph){ bpWarn(_ph); }
    /* ordine da app: gia' pagato alla piattaforma -> "App Delivery" (non entra in cassa). b38.529: se lo scontrino dice che si paga qui (contanti dal rider/cliente) -> Contanti, importo giusto; la cassa lo cambia in Carta se serve */
    try{ const __qui = parsed.paymentMethod === 'Contanti'; el('payment').value = __qui ? 'Contanti' : 'Altro'; if(__qui && !(Number(parsed.cashGiven) > 0)) el('cashGivenInput').value = '0'; onPaymentMethodChange(); }catch(_pp){ bpWarn(_pp); }
    if(parsed.platformTotal > 0){
     const ex = el('extraAmountInput'), exr = el('extraReasonInput');
     const keep0 = __base0 > 0; /* على أوردر موجود: الزيادة والخصم اللي عليه يفضلوا */
     const x0 = keep0 && ex ? parseFloat(String(ex.value).replace(',', '.')) || 0 : 0, dd0 = el('discountAmountInput'), s0 = keep0 && dd0 ? parseFloat(String(dd0.value).replace(',', '.')) || 0 : 0;
     if(ex && !keep0) ex.value = '';
     try{ if(dd0 && !keep0) dd0.value = ''; }catch(_d){}
     const base = Math.round((getGrandTotal() - __base0) * 100) / 100;
     const diff = Math.round((parsed.platformTotal - base) * 100) / 100;
     if(diff > 0.004 && ex){
      ex.value = String(Math.round((diff + x0) * 100) / 100);
      if(exr) exr.value = 'Differenza ' + pn;
      try{ ex.dispatchEvent(new Event('input', {bubbles:true})); }catch(_ev){}
      __platLog = `💶 Totale ${esc(pn)}: <strong>€${parsed.platformTotal.toFixed(2)}</strong> · tuoi prezzi €${base.toFixed(2)} · differenza aggiunta: <strong>+€${diff.toFixed(2)}</strong>`;
     }else if(diff < -0.004){
      const dd = el('discountAmountInput'), ddr = el('discountReasonInput');
      if(dd){ dd.value = String(Math.round((Math.abs(diff) + s0) * 100) / 100); if(ddr) ddr.value = 'Allineato a ' + pn; }
      __platLog = `💶 Totale ${esc(pn)} €${parsed.platformTotal.toFixed(2)} · tuoi prezzi €${base.toFixed(2)} (piu' alti): sconto <strong>-€${Math.abs(diff).toFixed(2)}</strong> per allineare il totale.`;
     }else{
      __platLog = `💶 Totale ${esc(pn)} €${parsed.platformTotal.toFixed(2)} = tuoi prezzi: nessuna differenza.`;
     }
    }else{
     __platLog = `⚠️ Totale ${esc(pn)} non letto dalla foto: differenza non calcolata.`;
    }
   }
  }catch(_pe){ bpWarn(_pe); }


 renderCart();
 playOrderChime(true);
 const sk = skipped || [], ln = learned || [];
 setVoiceMsg(
 `${sk.length ? '⚠️' : '✅'} <strong>Ordine inserito!</strong><br>` +
 (infoLog.length ? `📋 Dati Cliente: ${infoLog.join(' · ')}<br>` : '') +
 (addedItemsLog.length ? `🍕 Nel Carrello: ${addedItemsLog.join(', ')}<br>` : '') +
  (__platLog ? __platLog + '<br>' : '') +
 (sk.length ? `⚠️ <strong>Righe saltate (nessun prodotto scelto):</strong> ${sk.map(esc).join(', ')}<br>` : '') +
 (ln.length ? `🧠 <strong>Imparato:</strong> ${ln.map(esc).join(' · ')}` : ''),
 sk.length || !addedItemsLog.length ? 'error' : 'success'
 );
}

/* b28: runFullOrderExtraction = punto d'ingresso + livelli ordinati (bpAddExtractLayer, su bpLayerRun): 70 controllo cliente (registrato dal timer),
   60 solo percorso tavolo/banco (taglia), 50 risposta vocale, 40 noteSaid, 30 registro voicelog, 20 snapshot "indietro" + openSmart,
   10 nome dal testo + renderCart, sopra bpExtractBase. Un livello e' function(useAi, next) e chiama `next(useAi)` una volta, oppure ritorna senza chiamarlo.
   La parte prima del primo await di ogni livello (e della base) gira subito, nella stessa chiamata. */
var bpExtractLayers = [];
function bpAddExtractLayer(at, fn){ bpLayerAdd(bpExtractLayers, at, fn); }
function runFullOrderExtraction(useAi){ return bpLayerRun(bpExtractLayers, bpExtractBase, useAi); }
async function bpExtractBase(useAi=false){
 let text = el('voiceSmartInput').value.trim();
 if(!text){
 el('voiceSmartInput').focus();
 setVoiceMsg('💡 Incolla un testo, scatta una <strong>📷 Foto</strong> o premi <strong>🎙️ Parla Ora</strong>!', '');
 return;
 }

 let apiKey = (el('geminiApiKey')?.value || localStorage.getItem('bp_gemini_key') || '').trim();
 if(useAi && apiKey){
 await analyzeMediaOrTextWithGemini({type:'text', text}, apiKey);
 return;
 }

 extractCustomerAndDeliveryFromText(text);
 let foundLocal = processSpokenOrder(text, false);
 if(!foundLocal && apiKey && (typeof bpFeat !== 'function' || bpFeat('gemFallback'))){
 try{ bpLog('gem', text, 'il lettore locale non ha capito'); }catch(e){}
 await analyzeMediaOrTextWithGemini({type:'text', text}, apiKey);
 }
}

/* b30: extractCustomerAndDeliveryFromText = punto d'ingresso + livelli ordinati (bpAddExtractCustomerLayer, sync, su bpLayerRun):
   40 percorso tavolo/banco (testo ripulito prima, applyRoute dopo), 30 dati dalla stessa frase (fillAr/fillIt), 20 telefono + pagamento/PAGATO/note/civico/nome in fondo/piattaforma,
   10 telefono + "sporto" + tavolo/piattaforma/findName, sopra bpExtractCustomerBase. Un livello e' function(raw, next): chiama `next(raw2)` una volta e ritorna il suo risultato (extractedSummary).
   Esecuzione dal valore `at` piu' alto (esterno) al piu' basso, poi la base. I livelli si registrano al caricamento, nello stesso ordine delle vecchie 4 avvolgenti. */
var bpExtractCustomerLayers = [];
function bpAddExtractCustomerLayer(at, fn){ bpLayerAdd(bpExtractCustomerLayers, at, fn); }
function extractCustomerAndDeliveryFromText(raw){ return bpLayerRun(bpExtractCustomerLayers, bpExtractCustomerBase, raw); }
function bpExtractCustomerBase(raw){
 let text = String(raw||'');
 let extractedSummary = [];

 let spokenTime = parseSpokenTimeSlot(text);
 if(spokenTime){
 setDeliveryTimeDropdown(spokenTime);
 extractedSummary.push(`⏰ ${getSelectedDeliveryTime()}`);
 }

 let phoneMatch = text.match(/(?:\+?39\s*)?(?:3(?:[\s.-]*\d){8,9}|0\d{1,3}[\s.-]*\d{5,8})/);
 if(phoneMatch){
 let ph = phoneMatch[0].replace(/[\s.-]+/g,'');
 el('phone').value = ph;
 }

 if(/\b(asporto|ritiro|passo io|vengo a prendere|استلام)\b/i.test(text)){
 el('type').value = 'Asporto';
 toggleAddress();
 }else if(/\b(consegna|domicilio|portare|mandare|via|viale|piazza|corso|vicolo|cascina|توصيل|شارع)\b/i.test(text)){
 el('type').value = 'Consegna';
 toggleAddress();
 }

 if(/\b(carta|bancomat|pos|elettronico)\b/i.test(text)){
 el('payment').value = 'Carta';
 onPaymentMethodChange();
 }else if(/\b(contanti|cash|resto)\b/i.test(text)){
 el('payment').value = 'Contanti';
 onPaymentMethodChange();
 }

 let restoMatch = text.match(/(?:resto\s+di|resto\s+da|pago\s+con|banconota\s+da|باقي\s+من|يدفع)\s*(\d+)/i);
 if(restoMatch){
 let cashVal = Number(restoMatch[1]);
 if(cashVal > 0){
 el('payment').value = 'Contanti';
 onPaymentMethodChange();
 el('cashGivenInput').value = cashVal;
 extractedSummary.push(`💶 Paga con €${cashVal}`);
 }
 }

 let addrMatch = text.match(window.BP_ADDR_RE || (window.BP_ADDR_RE = (function(){ /* b38: البلاد بعد رقم البيت من config/tenant.js (geo.addrTownsRe) */ var t = String(bpTenantGeo().addrTownsRe || ''); return new RegExp("\\b((?:via|viale|piazza|corso|vicolo|cascina|frazione|strada)\\s+(?:\\d{1,2}\\s+(?=[a-zA-Z]))?[a-zA-ZàèéìòùÀÈÉÌÒÙ'\\s]+?\\s*(?:numero\\s+|n\\.?\\s*)?\\d+[a-zA-Z]?" + (t ? "(?:\\s*,?\\s*(?:" + t + "))?" : "") + ")", "i"); })()));
 if(addrMatch){
 let cleanAddr = addrMatch[1]
 .replace(/\b(numero|n\.?)\s+/i, '')
 .replace(/\b(per le|alle|telefono|tel|consegna|ordino|vorrei|due|una|tre|pagamento)\b.*$/i,'')
 .trim();
 cleanAddr = cleanAddr.replace(/\b(\d{1,2})\s+(gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)\b/i, function(m, n, mo){ var v = Number(n), r = ''; if(v < 1 || v > 31) return m; [[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']].forEach(function(p){ while(v >= p[0]){ r += p[1]; v -= p[0]; } }); return r + ' ' + mo; }); /* «25 aprile» = «XXV aprile» */
 if(cleanAddr.length > 4){
 el('type').value = 'Consegna';
 toggleAddress();
 el('address').value = cleanAddr;
 }
 }

 let nameMatch = text.match(/\b(?:sono|mi chiamo|a nome|nome|cliente|citofono|campanello|famiglia|باسم|اسمي)\s+([A-ZÀÈÉÌÒÙa-zàèéìòù\u0600-\u06FF]+(?:\s+[A-ZÀÈÉÌÒÙa-zàèéìòù\u0600-\u06FF]+)?)/i);
 if(nameMatch){
 let cleanName = nameMatch[1]
 .replace(/\b(via|viale|piazza|corso|vorrei|volevo|ordino|telefono|tel|per|alle|abito|in|con|senza|più|extra|pizza|pizze|kebab|piadina|panino|margherita|diavola|salame|cipolla|piccante|normale|maxi|una|un|due|tre|quattro)\b.*$/i,'')
 .trim();
 if(cleanName && cleanName.length >= 2){
 el('customer').value = cleanName;
 }
 }

 enrichFieldsFromCustomerDirectory();
 checkAndShowLastOrderBanner();

 let notesArr = [];
 let citMatch = text.match(/(?:citofono|campanello)\s+[^,.;\n]+?(?=\s+(?:un|una|uno|due|tre|quattro|cinque|per|alle|ore|via|viale|piazza|tel|telefono|interno|int\.|scala|piano|e)\b|[,.;\n]|$)|(?:scala|interno|int\.|piano)\s+[A-Za-z0-9]{1,4}\b(?:\s+(?:scala|interno|int\.|piano)\s+[A-Za-z0-9]{1,4}\b)*/i); /* b38.7: "interno 2" corto, senza il resto della frase */
 if(citMatch) notesArr.push(`🔔 ${citMatch[0].trim()}`);
 if(/\b(ben\s+cotta|ben\s+cotte|tagliata|tagliate|non\s+tagliata)\b/i.test(text)){
 let m = text.match(/\b(ben\s+cott[ae]|tagliat[ae]|non\s+tagliat[ae])\b/i);
 if(m) notesArr.push(`🔥 ${m[1]}`);
 }
 if(notesArr.length){
 el('notes').value = notesArr.join(' · ');
 }
 renderCart();
 return extractedSummary;
}

function toggleVoiceOrder(){
 const SR = getSpeechRecognition();
 if(!SR){
 el('voiceSmartInput').focus();
 setVoiceMsg('💡 Tocca la casella qui sopra e usa il <strong>microfono 🎤 della tastiera del telefono</strong>!', '');
 return;
 }
 if(isListeningOrder && voiceRec){
 voiceRec.stop();
 return;
 }
 try{
 voiceRec = new SR();
 voiceRec.lang = bpVoiceLang();
 voiceRec.continuous = true;
 voiceRec.interimResults = true;
 voiceRec.maxAlternatives = 5;

 let finalTranscript = el('voiceSmartInput').value ? (el('voiceSmartInput').value + ' ') : '';

 voiceRec.onstart = ()=>{
 isListeningOrder = true;
 el('voiceOrderBox').classList.add('listening');
 el('voiceOrderBtn').classList.add('listening');
 el('voiceOrderBtn').textContent = '🛑 Stop & Estrai';
 setVoiceMsg('🎙️ <strong>Ascolto attivo...</strong> Parla liberamente (Nome, Via, Orario, Pizze, Panini, Resto) e premi <strong>Stop & Estrai</strong>!');
 };

 voiceRec.onresult = (event)=>{
 let interim = '';
 for(let i = event.resultIndex; i < event.results.length; i++){
 let tr = event.results[i][0].transcript;
 if(event.results[i].isFinal) finalTranscript += tr + ' ';
 else interim += tr;
 }
 el('voiceSmartInput').value = (finalTranscript + interim).trim();
 };

 voiceRec.onerror = ()=>{
 isListeningOrder = false;
 el('voiceOrderBox').classList.remove('listening');
 el('voiceOrderBtn').classList.remove('listening');
 el('voiceOrderBtn').textContent = '🎙️ Parla Ora';
 if(el('voiceSmartInput').value.trim()) runFullOrderExtraction(false);
 };

 voiceRec.onend = ()=>{
 isListeningOrder = false;
 el('voiceOrderBox').classList.remove('listening');
 el('voiceOrderBtn').classList.remove('listening');
 el('voiceOrderBtn').textContent = '🎙️ Parla Ora';
 if(el('voiceSmartInput').value.trim()){
 runFullOrderExtraction(false);
 }
 };

 voiceRec.start();
 }catch(e){
 el('voiceSmartInput').focus();
 }
}

function parseSpokenQty(text){
 let s = text.toLowerCase();
 const map = {
 'una':1,'un':1,'uno':1,'1':1,'واحد':1,'واحده':1,
 'due':2,'2':2,'اثنين':2,'اتنين':2,
 'tre':3,'3':3,'ثلاثه':3,'تلاته':3,
 'quattro':4,'4':4,'اربعه':4,
 'cinque':5,'5':5,'خمسه':5,
 'sei':6,'6':6,
 'sette':7,'7':7,
 'otto':8,'8':8,
 'nove':9,'9':9,
 'dieci':10,'10':10
 };
 let m = s.match(/\b(\d+)\s*x?\b/);
 if(m && Number(m[1]) >= 1 && Number(m[1]) <= 30) return Number(m[1]);
 let words = s.split(/\s+/);
 for(let w of words){
 if(map[w] != null) return map[w];
 }
 return 1;
}

function extractModsFromSegment(segText, prodHint){
 let lower = segText.toLowerCase();
 let removedSet = new Set(), addedSet = new Set();

 const stopWords = /\b(e|ed|con|senza|più|extra|maxi|normale|una|un|uno|due|tre|quattro|per|alle|via|viale|piazza|telefono|tel|carta|contanti|consegna|asporto|volevo|vorrei|ordine|ordino|favore|grazie|pronto|ciao|sì|si|dimmi|numero|orario|ore|pago|resto)\b.*$/i;

 let senzaRegex = /\b(?:senza|no|بدون|من غير)\s+([a-zàèéìòù\u0600-\u06FF]+(?:\s+[a-zàèéìòù\u0600-\u06FF]+)?)/gi;
 let m;
 while((m = senzaRegex.exec(lower)) !== null){
 let candidate = m[1].replace(stopWords, '').trim();
 if(candidate && candidate.length >= 3){
 removedSet.add(candidate);
 }
 }

 let extraRegex = /\b(?:più|\+|extra|con\s+aggiunta\s+di|con|مع|زيادة)\s*([a-zàèéìòù\u0600-\u06FF]+(?:\s+[a-zàèéìòù\u0600-\u06FF]+)?)/gi;
 while((m = extraRegex.exec(lower)) !== null){
 let candidate = m[1].replace(stopWords, '').trim();
 if(candidate && candidate.length >= 3 && !removedSet.has(candidate)){
 addedSet.add(candidate);
 }
 }

 let __res = {
 removed: [...removedSet],
 added: [...addedSet]
 };
 try{ if(window.bpSmartExtras) __res = window.bpSmartExtras(segText, prodHint, __res.removed, __res.added); }catch(_e){}
 return __res;
}

/* b24: processSpokenOrder = punto d'ingresso + livelli ordinati (bpAddSpokenLayer, sync): 100 correzioni apprese (prep), 90 dati arabi fuori dagli articoli (stripAr),
   80 alias appresi, 70 comandi di correzione (cmd, taglia), 60 registro voicelog, 50 sconto/totale piattaforma, 40 snapshot "indietro",
   30 avviso esauriti, 20 percorso tavolo/asporto/consegna (taglia), 10 pulizia testo + lettore arabo (arProcess) sopra bpProcessSpokenBase.
   Un livello e' function(t, isAuto, next): chiama `return next(t2, isAuto2)` (una sola volta, anche con testo modificato) per passare al livello piu' interno, oppure ritorna senza chiamarlo.
   Esecuzione dal valore `at` piu' alto (esterno) al piu' basso, poi la base. */
var bpSpokenLayers = [];
function bpAddSpokenLayer(at, fn){
 var i = 0; while(i < bpSpokenLayers.length && bpSpokenLayers[i].at <= at) i++;
 bpSpokenLayers.splice(i, 0, {at: at, fn: fn});
}
function bpSpokenRun(t, isAuto){
 var ls = bpSpokenLayers.slice().reverse(), k = 0;
 function next(t2, a2){
  if(k < ls.length){ var l = ls[k++]; return l.fn(t2, a2, next); }
  return bpProcessSpokenBase(t2, a2);
 }
 return next(t, isAuto);
}
function processSpokenOrder(t, isAuto){ return bpSpokenRun(t, isAuto); }
function bpProcessSpokenBase(transcript, isAuto=false){
 let raw = String(transcript||'').trim();
 if(!raw) return false;

 let activeMenu = getActiveMenu();
 if(!activeMenu.length){
 setVoiceMsg('Menu non ancora caricato.', 'error');
 return false;
 }

 let segments = raw
 .replace(/\r?\n+/g, ' | ')
 .replace(/\s+(?:e\s+poi|poi|inoltre)\s+/gi, ' | ')
 .replace(/\s+e\s+(?=(?:una|un|uno|due|tre|quattro|cinque|sei|1|2|3|4|5|6|pizza|panino|piadina|kebab|calzone)\b)/gi, ' | ')
 .split(/[|;]+|,\s*(?=(?:una|un|uno|due|tre|quattro|cinque|1|2|3|4|5|pizza|panino|piadina|menu|calzone|coca|acqua|birra)\b)/i)
 .map(s=>s.trim())
 .filter(Boolean);

 let sortedMenu = [...activeMenu].sort((a,b)=>b.name.length - a.name.length);
 let addedSummary = [];

 segments.forEach(seg=>{
 let segLow = seg.toLowerCase();
 let matchedProd = null;

 // 1) أولوية للمطابقة الكاملة للاسم (مثلاً "panino kebab")
 for(let p of sortedMenu){
 let pNameLow = p.name.toLowerCase().trim();
 if(segLow.includes(pNameLow)){ matchedProd = p; break; }
 }
 // 1b) b38.8: نفس الاسم من غير حروف الربط (e/con/al/di): «speck brie» = «Speck e Brie»، «tonno cipolla» = «Tonno e Cipolla»
 if(!matchedProd && typeof bpNameKey === 'function'){
 let sk = ' ' + bpNameKey(seg) + ' ', bestL = 0;
 for(let p of sortedMenu){
 let k1 = bpNameKey(p.name), k2 = bpProdKey(p.name);
 [k1, k2].forEach(k=>{ if(k.length >= 5 && k.indexOf(' ') > 0 && k.length > bestL && sk.indexOf(' ' + k + ' ') >= 0){ matchedProd = p; bestL = k.length; } });
 }
 }
 // 2) لو مفيش، نجرب الاسم بدون كلمة pizza/panino/piadina
 // ونختار الأنسب: اللي اسمه يبدأ بالكلمة المطابقة، أو الأقصر (الأقرب)
 if(!matchedProd){
 let cands = sortedMenu.filter(p=>{
 let c = p.name.toLowerCase().trim().replace(/^(pizza|panino|piadina)\s+/i,'').trim();
 return c.length >= 3 && segLow.includes(c);
 });
 if(cands.length){
 cands.sort((a,b)=>{
 let ca = a.name.toLowerCase().replace(/^(pizza|panino|piadina)\s+/i,'').trim();
 let cb = b.name.toLowerCase().replace(/^(pizza|panino|piadina)\s+/i,'').trim();
 // لو الجملة فيها كلمة panino، نفضّل المنتجات اللي في فئة Panini
 let pa = (/\bpanin/.test(segLow) && /panin/i.test(a.category||a.name)) ? 0 : 1;
 let pb = (/\bpanin/.test(segLow) && /panin/i.test(b.category||b.name)) ? 0 : 1;
 if(pa !== pb) return pa - pb;
 return cb.length - ca.length;
 });
 matchedProd = cands[0];
 }
 }

 if(matchedProd){
 let qty = parseSpokenQty(segLow);
 let isMaxi = /\b(maxi|famiglia|grande|ماكسي)\b/i.test(segLow) && matchedProd.price_maxi != null && Number(matchedProd.price_maxi) > 0;
 let size = isMaxi ? 'Maxi' : 'Normale';
 let price = isMaxi ? Number(matchedProd.price_maxi) : Number(matchedProd.price_normal||0);
 let mods = extractModsFromSegment(segLow, matchedProd);

 addVoiceItemToCart(matchedProd, size, price, qty, mods.removed, mods.added);
 let modStr = [...mods.removed.map(r=>bpModLabel('🚫 Senza ', r)), ...mods.added.map(a=>bpModLabel('➕ ', a))].join(' ');
 addedSummary.push(`<strong>${qty}× ${esc(matchedProd.name)} (${size})</strong> ${modStr}`);
 }
 });

 let custInfo = [];
 if(el('customer').value) custInfo.push(`👤 ${esc(el('customer').value)}`);
 custInfo.push(`⏰ <strong>${esc(getSelectedDeliveryTime())}</strong>`);
 if(el('address').value) custInfo.push(`📍 ${esc(el('address').value)}`);
 if(el('phone').value) custInfo.push(`📞 ${esc(el('phone').value)}`);
 if(Number(el('cashGivenInput').value) > 0) custInfo.push(`💶 Contanti: €${esc(el('cashGivenInput').value)}`);

 if(addedSummary.length){
 playOrderChime(true);
 setVoiceMsg(
 `✅ <strong>Ordine Estratto e Posizionato nei Campi:</strong><br>` +
 (custInfo.length ? `📋 Dati: ${custInfo.join(' · ')}<br>` : '') +
 `🍕 Carrello: ${addedSummary.join(' · ')}`,
 'success'
 );
 return true;
 }
 return false;
}

