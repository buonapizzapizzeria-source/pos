function ledger(list){
var rows='', gt=0, asc=list.slice().sort(function(a,b){ return a.date.localeCompare(b.date) || (a._u||0)-(b._u||0); }), it={};
asc.forEach(function(p){
 gt+=p.total; var c=catOf(p.cat), ls=(p.lines&&p.lines.length)?p.lines:[{n:'—'}];
 ls.forEach(function(l,i){ var a=num(l.q)*num(l.p)||0, k=ingNorm(l.n||'');
 if(k){ var o=it[k]||(it[k]={n:l.n,q:0,a:0,u:l.u,p:0}); o.q+=num(l.q); o.a+=a; if(l.u) o.u=l.u; if(num(l.p)) o.p=num(l.p); }
 rows+='<tr><td>'+(i?'':E(fmtDay(p.date)))+'</td><td>'+(i?'':E(p.supplier||c.l))+'</td><td>'+E(l.n||'')+'</td><td class="n">'+(l.q?E(l.q)+' '+E(l.u||''):'')+'</td><td class="n">'+(num(l.p)?eur(num(l.p)):'')+'</td><td class="n">'+(a?eur(a):'')+'</td></tr>'; });
 rows+='<tr class="st"><td colspan="5">Totale · '+E(c.l)+' · '+(p.paid?'✅ pagato':'🕓 da pagare')+'</td><td class="n">'+eur(p.total)+'</td></tr>';
});
var names={}; try{ getAllKnownIngredients().forEach(function(n){ var k=ingNorm(n); if(k) names[k]=n; }); }catch(e){}
Object.keys(it).forEach(function(k){ names[k]=it[k].n; });
var ing=Object.keys(names).sort(function(a,b){ return names[a].localeCompare(names[b],'it'); }).map(function(k){ var o=it[k];
 return '<tr'+(o?'':' class="z"')+'><td>'+E(names[k])+'</td><td class="n">'+(o&&o.q?fmtQ(o.q)+' '+E(o.u||''):'—')+'</td><td class="n">'+(o&&o.a?eur(o.a):'—')+'</td><td class="n">'+(o&&o.p?eur(o.p):'—')+'</td></tr>'; }).join('');
return '<div class="panel"><h2 style="font-size:15px">📒 Registro acquisti</h2><div class="b61w"><table class="b61t"><thead><tr><th>Data</th><th>Fornitore</th><th>Articolo</th><th>Qtà</th><th>Prezzo</th><th>Importo</th></tr></thead><tbody>'+(rows||'<tr><td colspan="6">Nessun acquisto.</td></tr>')+'</tbody><tfoot><tr><td colspan="5">TOTALE PERIODO</td><td class="n">'+eur(gt)+'</td></tr></tfoot></table></div></div>'
+'<div class="panel"><h2 style="font-size:15px">📋 Tutti gli ingredienti del menu</h2><div class="b61w"><table class="b61t"><thead><tr><th>Ingrediente</th><th>Qtà</th><th>Spesa</th><th>Ultimo prezzo</th></tr></thead><tbody>'+ing+'</tbody></table></div></div>';
}
function renderPurchases(){
 var t = ensureTab(); if(!t) return;
 if(t.classList.contains('hidden') && !t.getAttribute('data-force')) return;
 var list = filtered(), tot = 0, due = 0, byCat = {}, items = {};
 list.forEach(function(p){
 tot += p.total; if(!p.paid) due += p.total;
 byCat[p.cat] = (byCat[p.cat] || 0) + p.total;
 (p.lines || []).forEach(function(l){ var k = ingNorm(l.n); if(!k || isIva(l)) return; var o = items[k] || (items[k] = {n: l.n, amt: 0, q: 0, u: l.u}); o.amt += num(l.q) * num(l.p) || 0; o.q += num(l.q); });
 });
 var r = range(), days;
 if(P.period === 'all' || P.period === 'custom' && (!P.from || !P.to)){ var ds = {}; list.forEach(function(p){ ds[p.date] = 1; }); days = Math.max(1, Object.keys(ds).length); }
 else days = Math.max(1, Math.round((new Date(r[1] + 'T12:00:00') - new Date(r[0] + 'T12:00:00')) / 864e5) + 1);
 var PER = [['today', 'Oggi'], ['yesterday', 'Ieri'], ['week', '7 giorni'], ['month', 'Mese'], ['year', 'Anno'], ['all', 'Tutto'], ['custom', '📅 Date']];
 var h = '<div class="topline"><h1>🧾 Acquisti · المشتريات</h1><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="green" data-pnew>＋ Nuovo acquisto</button><button type="button" class="secondary" data-pcsv title="Esporta CSV">⬇️ CSV</button><button type="button" class="secondary" data-ppc title="Categorie acquisti">⚙️ Categorie</button></div></div>';
 h += '<div class="muted" data-b36st style="margin:4px 0 8px">' + statusHtml() + '</div>';
h += '<div class="bp36-chips"><button type="button" class="bp36-chip' + (P.view !== 'ledger' ? ' on' : '') + '" data-pview="cards">🗂️ Schede</button><button type="button" class="bp36-chip' + (P.view === 'ledger' ? ' on' : '') + '" data-pview="ledger">📒 Registro contabile</button></div>';
 h += '<div class="bp36-chips">' + PER.map(function(x){ return '<button type="button" class="bp36-chip' + (P.period === x[0] ? ' on' : '') + '" data-pper="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
 if(P.period === 'custom') h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:4px 0"><input type="date" data-pfrom value="' + E(P.from) + '" style="flex:1 1 140px"><input type="date" data-pto value="' + E(P.to) + '" style="flex:1 1 140px"></div>';
 h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:4px 0"><select data-pcatsel style="flex:1 1 150px;min-width:0"><option value="all">📂 Tutte le categorie</option>' + C.pcats.map(function(c){ return '<option value="' + E(c.k) + '"' + (P.cat === c.k ? ' selected' : '') + '>' + c.e + ' ' + E(c.l) + '</option>'; }).join('') + '</select>' +
 '<input type="search" data-pq placeholder="🔍 Cerca fornitore o articolo..." value="' + E(P.q) + '" style="flex:2 1 170px;min-width:0"></div>';
 h += '<div class="bp36-kpis"><div class="bp36-k"><span>Totale spesa</span><b>' + eur(tot) + '</b></div><div class="bp36-k' + (due > 0 ? ' bad' : '') + '"><span>Da pagare</span><b>' + eur(due) + '</b></div><div class="bp36-k"><span>Acquisti</span><b>' + list.length + '</b></div><div class="bp36-k"><span>Media / giorno</span><b>' + eur(tot / days) + '</b></div></div>';
 h += '<!--ST-->';
 var cats = Object.keys(byCat).sort(function(a, b){ return byCat[b] - byCat[a]; });
 if(cats.length){
 var mx = byCat[cats[0]] || 1;
 h += '<div class="panel" style="margin-bottom:12px"><h2 style="font-size:15px">📊 Per categoria</h2><div class="bp36-br">' + cats.map(function(k){ var c = catOf(k); return '<div style="margin-top:6px"><span>' + c.e + ' ' + E(c.l) + '</span><b>' + eur(byCat[k]) + ' <small class="muted">' + Math.round(byCat[k] / (tot || 1) * 100) + '%</small></b></div><div class="bp36-bar"><i style="width:' + Math.max(3, Math.round(byCat[k] / mx * 100)) + '%"></i></div>'; }).join('') + '</div></div>';
 }
 var top = Object.keys(items).map(function(k){ return items[k]; }).filter(function(x){ return x.amt > 0; }).sort(function(a, b){ return b.amt - a.amt; }).slice(0, 8);
 if(top.length) h += '<div class="panel" style="margin-bottom:12px"><h2 style="font-size:15px">🏷️ Articoli più costosi</h2><div class="bp36-br">' + top.map(function(x){ return '<div style="margin-top:4px"><span>' + E(x.n) + ' <small class="muted">' + (Math.round(x.q * 100) / 100) + ' ' + E(x.u || '') + '</small></span><b>' + eur(x.amt) + '</b></div>'; }).join('') + '</div></div>';
 h += '<!--/ST-->';
 if(cats.length || top.length){ h = h.replace('<!--ST-->', '<details class="ux-more"><summary>📊 Statistiche: categorie e articoli più costosi</summary>').replace('<!--/ST-->', '</details>'); } else { h = h.replace('<!--ST-->', '').replace('<!--/ST-->', ''); }
 if(!list.length) h += '<div class="bp36-empty">🧾<br>Nessun acquisto in questo periodo.<br><small>Tocca «＋ Nuovo acquisto» per registrare la spesa di supermercato, verdura, mozzarella…</small></div>';
 var cutIdx = h.length, lastD = null;
 list.forEach(function(p){
 if(p.date !== lastD){
 lastD = p.date; var dt = list.filter(function(x){ return x.date === lastD; }).reduce(function(s, x){ return s + x.total; }, 0);
 h += '<div class="bp36-day"><span>' + E(fmtDay(lastD)) + '</span><span>' + eur(dt) + '</span></div>';
 }
 var c = catOf(p.cat), py = payOf(p.pay);
 var ln = (p.lines || []).map(function(l){ return (l.q ? l.q + (l.u ? ' ' + l.u : '') + ' ' : '') + l.n; }).join(' · ');
 h += '<div class="bp36-pur" data-id="' + E(p.id) + '"><div class="top"><span class="e">' + c.e + '</span><div class="nm"><b>' + E(p.supplier || c.l) + '</b><small>' + E(c.l) + '</small></div><span class="tot">' + eur(p.total) + '</span></div>' +
 (ln ? '<div class="ln">' + E(ln) + '</div>' : '') + ((p.invApplied || []).length ? '<div class="ln">📦 ' + p.invApplied.map(function(x){ return '＋' + fmtQ(x.d) + ' ' + E(x.u) + ' ' + E(x.n); }).join(' · ') + '</div>' : '') + (p.note ? '<div class="ln">📝 ' + E(p.note) + '</div>' : '') +
 '<div class="acts"><span class="bp36-badge' + (p.paid ? '' : ' due') + '">' + (p.paid ? py[1] + ' ' + py[2] : '🕓 Da pagare') + '</span>' +
 (p.paid ? '' : '<button type="button" class="green" data-ppay="cassa">💵 Cassa</button><button type="button" class="blue" data-ppay="carta">💳</button><button type="button" class="secondary" data-ppay="tasca">👤</button>') +
 '<span style="flex:1"></span><button type="button" class="secondary" data-pedit>✏️</button><button type="button" class="secondary" data-pdel>🗑️</button></div></div>';
 });
 if(P.view === 'ledger') h = h.slice(0, cutIdx) + ledger(list);
t.innerHTML = h;
 }
 /* integrazione con la Cassa: le spese pagate in contanti dalla cassa diventano un'uscita */
 function cashNote(p){ return (p.lines || []).map(function(l){ var q = num(l.q), t = lineTot(l); return (q ? fmtQ(q) + (l.u ? ' ' + l.u : '') + ' × ' : '') + l.n + (t ? ' — ' + eur(t) : ''); }).join('\n').slice(0, 2000); }
 function cassaSync(p){
 if(typeof window.bpCassaSpesa !== 'function') return;
 var want = !p._del && p.pay === 'cassa' && p.paid, d = p.paidOn || p.date, res;
 if(p.cassaDate && (!want || p.cassaDate !== d)){ window.bpCassaSpesa(p.cassaDate, p.id, 0); p.cassaDate = null; }
 if(want){
 res = window.bpCassaSpesa(d, p.id, p.total, 'Acquisti: ' + (p.supplier || catOf(p.cat).l), cashNote(p));
 if(res === 'closed') flash('⚠️ La cassa di quel giorno è chiusa: spesa non registrata in cassa', true); else p.cassaDate = d;
 }
 }
 function upsert(p){
 p._u = Date.now(); var a = purAll(), i = a.map(function(x){ return x.id; }).indexOf(p.id);
 if(i >= 0) a[i] = p; else a.push(p);
 purSave(a); cassaSync(p); purSave(purAll().map(function(x){ return x.id === p.id ? p : x; }));
 }
 function itemHistory(){
 var h = {};
 purLive().sort(function(a, b){ return a.date.localeCompare(b.date); }).forEach(function(p){ (p.lines || []).forEach(function(l){ if(isIva(l)) return; var k = ingNorm(l.n); if(k) h[k] = {n: l.n, u: l.u, p: l.p, cat: p.cat, inv: (l.inv != null && l.inv !== '') ? l.inv : ((h[k] || {}).inv || ''), c: ((h[k] || {}).c || 0) + 1}; }); });
 return h;
 }
 /* b38.464: l'IVA e' una voce della fattura, non un articolo: entra nel totale, mai in magazzino */
 function isIva(l){ return !!l && (!!l.iva || /^\s*i\.?v\.?a\.?(?:\s|\d|%|$)/i.test(String(l.n || ''))); }
 function ivaBase(F){ return r2(F.lines.reduce(function(s, l){ return s + (isIva(l) ? 0 : lineTot(l)); }, 0)); }
 function blankLine(){ return {n: '', q: '', u: 'kg', p: '', inv: null, invq: ''}; }
 /* ---- collegamento con il magazzino ---- */
 function invList(){ try{ return window.bpInvApi ? window.bpInvApi.list() : []; }catch(e){ return []; } }
 function invById(id){ id = String(id); return invList().filter(function(x){ return String(x.id) === id; })[0] || null; }
 function invMatch(name){
 var k = ingNorm(name || ''); if(!k) return null; var L = invList();
 var al = C.invAlias && C.invAlias[k]; if(al){ var ai = invById(al); if(ai) return ai; }
 var ex = L.filter(function(x){ return ingNorm(x.name) === k; })[0]; if(ex) return ex;
 var part = L.filter(function(x){ var n = ingNorm(x.name); return n.length >= 4 && k.length >= 4 && (n.indexOf(k) >= 0 || k.indexOf(n) >= 0); });
 return part.length === 1 ? part[0] : null;
 }
 function unitKey(u){
 u = String(u || '').toLowerCase().replace(/\./g, '').trim();
 if(/^(kg|kilo|chili)/.test(u)) return 'kg'; if(u === 'g' || /^gr/.test(u)) return 'g';
 if(/^(l|lt|litri|litro)$/.test(u)) return 'l'; if(/^(pz|pezzi|pezzo|n)$/.test(u)) return 'pz';
 return u;
 }
 function invSuggest(name){
 var tn = ingNorm(name || '').split(' ').filter(function(w){ return w.length > 2; }); if(!tn.length) return [];
 var out = [];
 invList().forEach(function(x){
 var tx = ingNorm(x.name).split(' ').filter(function(w){ return w.length > 2; }), sc = 0;
 tx.forEach(function(w){ if(tn.some(function(v){ return v === w || (Math.min(v.length, w.length) >= 4 && (v.indexOf(w) === 0 || w.indexOf(v) === 0)); })) sc += 2; else if(tn.some(function(v){ return Math.min(v.length, w.length) >= 4 && (v.indexOf(w) >= 0 || w.indexOf(v) >= 0); })) sc += 1; });
 if(sc > 0) out.push({x: x, sc: sc});
 });
 return out.sort(function(a, b){ return b.sc - a.sc; }).slice(0, 3).map(function(o){ return o.x; });
 }
 function invSame(l, inv){ var a = unitKey(l.u), b = unitKey(inv.unit); return a === b || (a === 'kg' && b === 'g') || (a === 'g' && b === 'kg'); }
 function invDelta(l, inv){
 if(!inv) return 0; var q = num(l.q), a = unitKey(l.u), b = unitKey(inv.unit);
 if(a === b) return q; if(a === 'kg' && b === 'g') return q * 1000; if(a === 'g' && b === 'kg') return q / 1000;
 return num(l.invq) || ((C.invConv && C.invConv[ingNorm(l.n)]) ? q * C.invConv[ingNorm(l.n)] : 0);
 }
 function unitFromInv(u){ var k = unitKey(u); return k === 'kg' ? 'kg' : k === 'g' ? 'g' : k === 'l' ? 'lt' : 'pz'; }
 function autoLink(l){ if(isIva(l)){ l.inv = ''; return; } if(l.inv != null) return; var m = invMatch(l.n); if(m) l.inv = m.id; }
 function fmtQ(n){ return String(Math.round(n * 1000) / 1000).replace('.', ','); }
 /* applica il carico di magazzino di un acquisto (annulla quello precedente, se c'era) */
 async function applyInv(old, lines){
 var api = window.bpInvApi, out = {applied: [], warn: []};
 if(!api){ return {applied: (old && old.invApplied) || [], warn: ['magazzino non raggiungibile']}; }
 var prev = (old && old.invApplied) || [];
 for(var i = 0; i < prev.length; i++){ if(prev[i] && prev[i].d) await api.adjust(prev[i].id, -prev[i].d); }
 for(var j = 0; j < lines.length; j++){
 var l = lines[j]; if(isIva(l) || l.inv == null || l.inv === '') continue;
 var inv = invById(l.inv); if(!inv){ out.warn.push(l.n + ': voce di magazzino non trovata'); continue; }
 var d = Math.round(invDelta(l, inv) * 1000) / 1000;
 if(!(d > 0)){ out.warn.push(l.n + ': indica quanti ' + inv.unit + ' entrano in magazzino'); continue; }
 if(await api.adjust(inv.id, d)) out.applied.push({id: inv.id, n: inv.name, u: inv.unit, d: d}); else out.warn.push(l.n + ': carico non riuscito');
 }
 try{ api.reload(); }catch(e){}
 return out;
 }
 async function revertInv(p){
 var api = window.bpInvApi, prev = (p && p.invApplied) || []; if(!api || !prev.length) return;
 for(var i = 0; i < prev.length; i++){ if(prev[i] && prev[i].d) await api.adjust(prev[i].id, -prev[i].d); }
 p.invApplied = []; try{ api.reload(); }catch(e){}
 }
 function lineTot(l){ return r2(num(l.q) * num(l.p)); }
 function sumLines(F){ return r2(F.lines.reduce(function(s, l){ return s + lineTot(l); }, 0)); }
 function newForm(){ return {id: uid(), date: today(), cat: 'super', supplier: '', lines: [blankLine()], total: '', manual: false, pay: 'cassa', paid: true, note: '', isNew: true}; }
 function openForm(p){
 try{ if(window.bpInvApi) window.bpInvApi.reload(); }catch(e){}
 P.F = p ? JSON.parse(JSON.stringify(Object.assign({manual: true, isNew: false}, p, {total: p.total, lines: (p.lines && p.lines.length) ? p.lines : [blankLine()]}))) : newForm();
 ensureOv('bp36P', '🧾 Acquisto · مشتريات').classList.remove('hidden'); document.body.style.overflow = 'hidden'; drawP();
 }
 function drawP(){
 var o = ensureOv('bp36P', P.F && !P.F.isNew ? '✏️ Modifica acquisto' : '🧾 Nuovo acquisto · مشتريات'); if(o.classList.contains('hidden') || !P.F) return;
 var F = P.F, b = $('.bp36-body', o), st = b.scrollTop, h = '';
 $('.bp36-tabs', o).innerHTML = '';
 var hist = itemHistory(), sup = {};
 purLive().forEach(function(p){ if(p.supplier) sup[p.supplier] = 1; });
 h += '<div class="bp36-g2"><label class="bp36-note">📅 Data<input class="bp36-in" type="date" data-fd value="' + E(F.date) + '"></label><label class="bp36-note">🏪 Fornitore / negozio<input class="bp36-in" data-fs list="bp36Sup" placeholder="' + E(catOf(F.cat).l) + '" value="' + E(F.supplier) + '"></label></div>';
 h += '<datalist id="bp36Sup">' + Object.keys(sup).map(function(s){ return '<option value="' + E(s) + '">'; }).join('') + '</datalist>';
 h += '<datalist id="bp36Items">' + Object.keys(hist).map(function(k){ return '<option value="' + E(hist[k].n) + '">'; }).join('') + '</datalist>';
 h += '<div class="bp36-lb">Categoria · النوع</div><div class="bp36-chips" style="flex-wrap:wrap;overflow:visible">' + C.pcats.map(function(c){ return '<button type="button" class="bp36-chip' + (F.cat === c.k ? ' on' : '') + '" data-fc="' + E(c.k) + '">' + c.e + ' ' + E(c.l) + '</button>'; }).join('') + '</div>';
 var qk = (QUICK[F.cat] || []).slice();
 Object.keys(hist).forEach(function(k){ if(hist[k].cat === F.cat && qk.map(ingNorm).indexOf(k) < 0) qk.push(hist[k].n); });
 var low = invList().filter(function(x){ return Number(x.stock) <= Number(x.min_alert); });
 if(low.length) h += '<div class="bp36-lb">⚠️ Da riordinare · scorte basse</div><div class="bp36-chips" style="flex-wrap:wrap;overflow:visible">' + low.slice(0, 12).map(function(x){ return '<button type="button" class="bp36-chip" data-fq="' + E(x.name) + '" data-finv="' + E(String(x.id)) + '">⚠️ ' + E(x.name) + ' <small>(' + fmtQ(Number(x.stock) || 0) + ' ' + E(x.unit) + ')</small></button>'; }).join('') + '</div>';
 if(qk.length) h += '<div class="bp36-lb">Aggiungi rapido · إضافة سريعة</div><div class="bp36-chips" style="flex-wrap:wrap;overflow:visible">' + qk.slice(0, 14).map(function(n){ return '<button type="button" class="bp36-chip" data-fq="' + E(n) + '">＋ ' + E(n) + '</button>'; }).join('') + '</div>';
 h += '<div class="bp36-lb">Articoli (facoltativo) · الأصناف</div>';
 F.lines.forEach(function(l, i){
 if(isIva(l)){ h += '<div class="bp36-line card bp36-iva" data-li="' + i + '" data-noar="1"><b>🧾 IVA</b><input data-liva type="number" inputmode="decimal" step="0.01" min="0" placeholder="€" value="' + E(l.p) + '"><button type="button" class="x" data-lx title="Elimina">✕</button><div>' + [4, 5, 10, 22].map(function(v){ return '<button type="button" class="secondary" data-livp="' + v + '">' + v + '%</button>'; }).join('') + '</div><small>' + bpL('Si somma al totale, non entra in magazzino. Il % si calcola sugli articoli scritti sopra.', 'بتتجمع على الإجمالي ومش بتدخل المخزون. النسبة بتتحسب على الأصناف اللي فوق.') + '</small></div>'; return; }
 h += '<div class="bp36-line card" data-li="' + i + '"><div class="l2"><input data-ln list="bp36Items" placeholder="Articolo (es. Mozzarella)" value="' + E(l.n) + '"><button type="button" class="x" data-lx title="Elimina">✕</button></div>' +
 '<input data-lq type="number" inputmode="decimal" step="0.01" min="0" placeholder="Qtà" value="' + E(l.q) + '"><select data-lu>' + UNITS.map(function(u){ return '<option' + (u === l.u ? ' selected' : '') + '>' + u + '</option>'; }).join('') + '</select><input data-lp type="number" inputmode="decimal" step="0.01" min="0" placeholder="€ unit." value="' + E(l.p) + '"><span class="bp36-lt">' + eur(lineTot(l)) + '</span>' + invRow(l) + '</div>';
 });
 h += '<button type="button" class="secondary" data-fadd>＋ Aggiungi riga</button> <button type="button" class="secondary" data-fiva data-noar="1">🧾 ' + bpL('＋ IVA della fattura', '＋ ضريبة الفاتورة (IVA)') + '</button>';
 var sum = sumLines(F), totShown = F.manual ? F.total : (sum || '');
 h += '<label class="bp36-note">💶 Totale pagato (€)<input class="bp36-in" data-ft type="number" inputmode="decimal" step="0.01" min="0" value="' + E(totShown) + '" placeholder="' + (sum ? sum : '0,00') + '" style="font-size:20px;font-weight:900"></label>';
 h += '<div class="bp36-lb">Pagamento · الدفع</div><div class="bp36-seg">' + PAYS.map(function(p){ return '<button type="button" data-fp="' + p[0] + '" class="' + (F.pay === p[0] ? 'on' : '') + '"><span style="font-size:22px">' + p[1] + '</span>' + p[2] + '</button>'; }).join('') + '</div>';
 if(F.pay === 'cassa') h += '<div class="bp36-note">💡 Verrà registrata come <b>uscita</b> nella Cassa del giorno e scalata dal contante atteso.</div>';
 if(F.pay === 'credito') h += '<div class="bp36-note">🕓 Resta «Da pagare» finché non la segni come pagata.</div>';
 h += '<label class="bp36-note">📝 Note<input class="bp36-in" data-fn value="' + E(F.note) + '" placeholder="Es. fattura n°, consegna…"></label>';
 b.innerHTML = h; b.scrollTop = st;
 $('.bp36-ft', o).innerHTML = '<button type="button" class="secondary" data-b36x>Annulla</button><button type="button" class="green" data-fsave>💾 Salva acquisto</button>';
 }
 function invRow(l){
 var L = invList(); if(!L.length && !window.bpInvApi) return '';
 var cur = (l.inv != null && l.inv !== '') ? invById(l.inv) : null, h = '<div class="linv" style="grid-column:1/-1;display:grid;gap:6px">';
 h += '<select data-linv style="width:100%"><option value="">📦 Magazzino: non collegare</option>' +
 L.slice().sort(function(a, b){ return String(a.name).localeCompare(String(b.name), 'it'); }).map(function(x){ return '<option value="' + E(String(x.id)) + '"' + (cur && String(cur.id) === String(x.id) ? ' selected' : '') + '>📦 ' + E(x.name) + ' (' + E(x.unit) + ' · ora ' + fmtQ(Number(x.stock) || 0) + ')</option>'; }).join('') +
 '<option value="__new__">＋ Crea nuova voce in magazzino…</option></select>';
 if(cur){
 if(invSame(l, cur)){
 var d = invDelta(l, cur);
 h += '<small class="bp37-badge" style="justify-self:start">' + (d > 0 ? '＋' + fmtQ(d) + ' ' + E(cur.unit) + ' → ' + E(cur.name) : 'inserisci la quantità') + '</small>';
 }else{
 h += '<label class="bp36-note" style="display:flex;gap:6px;align-items:center;margin:0">Quanti <b>' + E(cur.unit) + '</b> entrano in magazzino? <input data-linvq type="number" inputmode="decimal" step="0.01" min="0" value="' + E(l.invq) + '" style="width:90px;min-height:38px"></label>';
 }
 }
 if(!cur && String(l.n || '').trim()){ var sg = invSuggest(l.n); if(sg.length) h += '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><small class="muted">💡 Forse:</small>' + sg.map(function(x){ return '<button type="button" class="secondary" data-lsug="' + E(String(x.id)) + '" style="min-height:34px;padding:4px 10px">📦 ' + E(x.name) + '</button>'; }).join('') + '</div>'; }
 return h + '</div>';
 }
 function fillFromHist(l){
 var k = ingNorm(l.n), h = itemHistory()[k]; if(!h) return;
 if(!l.p && h.p) l.p = h.p; if(h.u) l.u = h.u;
 if(l.inv == null && h.inv && invById(h.inv)) l.inv = h.inv;
 }
 async function saveForm(){
 var F = P.F; if(!F) return;
 var lines = F.lines.filter(function(l){ return String(l.n).trim() || num(l.p) || num(l.q); }).map(function(l){ return {n: String(l.n).trim() || 'Articolo', q: num(l.q) || '', u: l.u, p: num(l.p) || '', inv: (!isIva(l) && l.inv != null && l.inv !== '') ? l.inv : '', invq: num(l.invq) || '', iva: isIva(l) ? 1 : undefined}; });
 var total = F.manual && num(F.total) > 0 ? num(F.total) : sumLines({lines: lines});
 if(!(total > 0)){ flash('Inserisci l\'importo totale', true); return; }
 var old = purAll().filter(function(x){ return x.id === F.id; })[0] || {};
 var p = Object.assign({}, old, {id: F.id, date: F.date || today(), cat: F.cat, supplier: String(F.supplier || '').trim(), lines: lines, total: r2(total), pay: F.pay, paid: F.pay !== 'credito', note: String(F.note || '').trim(), _del: false});
 if(F.pay === 'credito'){ p.paidOn = null; }
 var inv = await applyInv(old, lines); p.invApplied = inv.applied;
 upsert(p); closeOv('bp36P'); P.F = null; renderPurchases();
 flash('✅ Acquisto salvato · ' + eur(p.total) + (inv.applied.length ? ' · 📦 magazzino aggiornato' : ''));
 if(inv.warn.length) setTimeout(function(){ flash('⚠️ Magazzino: ' + inv.warn.join(' · '), true); }, 2800);
 }
 /* b38.275: dalla Cassa (📷 scontrino): salva subito l'acquisto, aggiorna il magazzino e, se pagato in contanti, registra l'uscita in cassa (stessa logica di «Salva acquisto») */
 async function saveScan(d){
 if(!isMgr()) return null;
 var lines = (d.lines || []).map(function(l){ return {n: String(l.n || '').trim() || 'Articolo', q: num(l.q) || '', u: l.u || 'pz', p: num(l.p) || '', inv: (!isIva(l) && l.inv != null && l.inv !== '') ? l.inv : '', invq: l.invq || '', iva: isIva(l) ? 1 : undefined}; });
 var total = num(d.total) > 0 ? num(d.total) : sumLines({lines: lines});
 if(!(total > 0)) throw new Error('Importo totale non valido');
 var pay = ['cassa', 'carta', 'tasca', 'credito'].indexOf(d.pay) >= 0 ? d.pay : 'cassa';
 var p = {id: uid(), date: d.date || today(), cat: d.cat || 'super', supplier: String(d.supplier || '').trim(), lines: lines, total: r2(total), pay: pay, paid: pay !== 'credito', note: String(d.note || '').trim(), _del: false};
 if(pay === 'credito') p.paidOn = null;
 var inv = await applyInv({}, lines); p.invApplied = inv.applied;
 upsert(p); try{ renderPurchases(); }catch(e){}
 flash('✅ Acquisto salvato · ' + eur(p.total) + (pay === 'cassa' ? ' · 💵 uscita in cassa' : pay === 'credito' ? ' · 🕓 da pagare' : '') + (inv.applied.length ? ' · 📦 magazzino aggiornato' : ''));
 if(inv.warn.length) setTimeout(function(){ flash('⚠️ Magazzino: ' + inv.warn.join(' · '), true); }, 2800);
 return p;
 }
 function csv(){
 var rows = [['Data', 'Categoria', 'Fornitore', 'Articolo', 'Qtà', 'Unità', 'Prezzo unit.', 'Totale riga', 'Totale acquisto', 'Pagamento', 'Stato', 'Note']];
 filtered().slice().reverse().forEach(function(p){
 var L = (p.lines && p.lines.length) ? p.lines : [{n: '', q: '', u: '', p: ''}];
 L.forEach(function(l, i){ rows.push([p.date, catOf(p.cat).l, p.supplier || '', l.n, l.q, l.u, l.p, l.q && l.p ? r2(num(l.q) * num(l.p)) : '', i === 0 ? p.total : '', payOf(p.pay)[2], p.paid ? 'Pagato' : 'Da pagare', i === 0 ? (p.note || '') : '']); });
 });
 var txt = rows.map(function(r){ return r.map(function(c){ c = String(c == null ? '' : c).replace(/"/g, '""'); return /[;"\n]/.test(c) ? '"' + c + '"' : c; }).join(';'); }).join('\n');
 var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + txt], {type: 'text/csv;charset=utf-8'})); a.download = 'acquisti_' + today() + '.csv';
 document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
 }
 /* categorie acquisti */
 function drawPC(){
 var o = ensureOv('bp36PC', '⚙️ Categorie acquisti'); if(o.classList.contains('hidden')) return;
 $('.bp36-tabs', o).innerHTML = '';
 $('.bp36-body', o).innerHTML = '<div class="bp36-note">Trascina ⠿ per riordinare. Tocca il nome per rinominare.</div><div class="bp36-list" data-list="pcat">' + C.pcats.map(function(c){
 return rowHtml(c.k, c.e + ' ' + c.l, '', '<button type="button" class="bp36-star" data-pcren="' + E(c.k) + '" title="Rinomina">✏️</button><button type="button" class="bp36-star" data-pcdel="' + E(c.k) + '" title="Elimina">🗑️</button>');
 }).join('') + '</div><div class="bp36-card"><b>＋ Nuova categoria</b><div style="display:flex;gap:8px"><input class="bp36-in" data-pce placeholder="🍅" maxlength="4" style="width:70px;text-align:center"><input class="bp36-in" data-pcn placeholder="Nome (es. Pesce)" style="flex:1"></div><button type="button" class="blue" data-pcadd>Aggiungi</button></div>';
 $('.bp36-ft', o).innerHTML = '<button type="button" class="green" data-b36x>✔ Fatto</button>';
 }
 document.addEventListener('click', function(e){
 var t, o;
 if((o = document.getElementById('bp36PC')) && !o.classList.contains('hidden') && o.contains(e.target)){
 if((t = e.target.closest('[data-pcren]'))){ var c = catOf(t.getAttribute('data-pcren')), nn = prompt('Nuovo nome', c.l); if(nn && nn.trim()){ c.l = nn.trim(); if(saveCfg()){ drawPC(); renderPurchases(); } } return; }
 if((t = e.target.closest('[data-pcdel]'))){ var k = t.getAttribute('data-pcdel'); if(C.pcats.length <= 1) return; if(!confirm('Eliminare questa categoria? Gli acquisti già registrati restano.')) return; C.pcats = C.pcats.filter(function(x){ return x.k !== k; }); if(saveCfg()){ drawPC(); renderPurchases(); } return; }
 if(e.target.closest('[data-pcadd]')){ var n = $('[data-pcn]', o).value.trim(), em = $('[data-pce]', o).value.trim() || '🏷️'; if(!n) return; C.pcats.push({k: 'c' + uid(), l: n, e: em}); if(saveCfg()){ drawPC(); renderPurchases(); } return; }
 }
 var tab = document.getElementById('purchasesTab');
 if(tab && tab.contains(e.target)){
 if(e.target.closest('[data-pnew]')){ openForm(null); return; }
 if(e.target.closest('[data-pcsv]')){ csv(); return; }
 if(e.target.closest('[data-ppc]')){ if(!isMgr()){ flash('Solo il responsabile', true); return; } ensureOv('bp36PC', '⚙️ Categorie acquisti').classList.remove('hidden'); document.body.style.overflow = 'hidden'; drawPC(); return; }
 if((t = e.target.closest('[data-pview]'))){ P.view = t.getAttribute('data-pview'); renderPurchases(); return; }
if((t = e.target.closest('[data-pper]'))){ P.period = t.getAttribute('data-pper'); renderPurchases(); return; }
 if((t = e.target.closest('[data-pcat]'))){ P.cat = t.getAttribute('data-pcat'); renderPurchases(); return; }
 var card = e.target.closest('.bp36-pur'); if(!card) return;
 var id = card.getAttribute('data-id'), p = purLive().filter(function(x){ return x.id === id; })[0]; if(!p) return;
 if(e.target.closest('[data-pedit]')){ openForm(p); return; }
 if(e.target.closest('[data-pdel]')){
 var hasInv = (p.invApplied || []).length;
 if(!confirm('Eliminare questo acquisto da ' + eur(p.total) + '?' + (hasInv ? '\n\n📦 Verrà annullato anche il carico di magazzino collegato.' : ''))) return;
 (async function(){ await revertInv(p); p._del = true; upsert(p); renderPurchases(); flash('🗑️ Eliminato' + (hasInv ? ' · magazzino ripristinato' : '')); })(); return;
 }
 if((t = e.target.closest('[data-ppay]'))){ p.pay = t.getAttribute('data-ppay'); p.paid = true; p.paidOn = today(); upsert(p); renderPurchases(); flash('✅ Segnato come pagato'); return; }
 }
 o = document.getElementById('bp36P');
 if(o && !o.classList.contains('hidden') && o.contains(e.target) && P.F){
 var F = P.F;
 if((t = e.target.closest('[data-fc]'))){ F.cat = t.getAttribute('data-fc'); drawP(); return; }
 if((t = e.target.closest('[data-fp]'))){ F.pay = t.getAttribute('data-fp'); drawP(); return; }
 if((t = e.target.closest('[data-fq]'))){
 var nm = t.getAttribute('data-fq'), ex = F.lines.filter(function(l){ return !String(l.n).trim(); })[0], l = ex || blankLine();
 l.n = nm; fillFromHist(l);
 var fi = t.getAttribute('data-finv'); if(fi){ var iv = invById(fi); if(iv){ l.inv = iv.id; l.u = unitFromInv(iv.unit); } }
 autoLink(l); if(!ex) F.lines.push(l); drawP(); return;
 }
 if((t = e.target.closest('[data-lsug]'))){ var lsl = t.closest('[data-li]'), lsg = lsl && F.lines[Number(lsl.getAttribute('data-li'))]; if(lsg){ var sv = invById(t.getAttribute('data-lsug')); lsg.inv = t.getAttribute('data-lsug'); if(sv && !num(lsg.invq)) lsg.u = lsg.u || unitFromInv(sv.unit); } drawP(); return; }
 if(e.target.closest('[data-fiva]')){ var bs = sumLines(F), tt = num(F.total), df = F.manual && tt > bs ? r2(tt - bs) : 0; F.lines = F.lines.filter(function(l){ return String(l.n).trim() || num(l.p) || num(l.q); }); F.lines.push({n: 'IVA', q: 1, u: 'pz', p: df || '', inv: '', invq: '', iva: 1}); if(!df && (!tt || tt === bs)) F.manual = false; drawP(); return; }
 if((t = e.target.closest('[data-livp]'))){ var iv0 = F.lines[Number(t.closest('[data-li]').getAttribute('data-li'))], eq = !F.manual || num(F.total) === sumLines(F); iv0.q = 1; iv0.p = r2(ivaBase(F) * Number(t.getAttribute('data-livp')) / 100); if(eq) F.manual = false; drawP(); return; }
 if(e.target.closest('[data-fadd]')){ F.lines.push(blankLine()); drawP(); return; }
 if((t = e.target.closest('[data-lx]'))){ var i = Number(t.closest('[data-li]').getAttribute('data-li')); F.lines.splice(i, 1); if(!F.lines.length) F.lines.push(blankLine()); drawP(); return; }
 if(e.target.closest('[data-fsave]')){ var sb2 = e.target.closest('[data-fsave]'); if(sb2.disabled) return; sb2.disabled = true; saveForm().then(function(){ sb2.disabled = false; }, function(er){ sb2.disabled = false; warn(er); }); return; }
 }
 });
 document.addEventListener('input', function(e){
 var t = e.target, tab = document.getElementById('purchasesTab');
 if(tab && tab.contains(t)){
 if(t.hasAttribute('data-pq')){ P.q = t.value; var pos = t.selectionStart; renderPurchases(); var n = $('[data-pq]', tab); if(n){ n.focus(); try{ n.setSelectionRange(pos, pos); }catch(x){} } return; }
 if(t.hasAttribute('data-pfrom')){ P.from = t.value; renderPurchases(); return; }
 if(t.hasAttribute('data-pto')){ P.to = t.value; renderPurchases(); return; }
 }
 var o = document.getElementById('bp36P'); if(!o || o.classList.contains('hidden') || !o.contains(t) || !P.F) return;
 var F = P.F, li = t.closest('[data-li]');
 if(t.hasAttribute('data-fd')) F.date = t.value;
 else if(t.hasAttribute('data-fs')) F.supplier = t.value;
 else if(t.hasAttribute('data-fn')) F.note = t.value;
 else if(t.hasAttribute('data-ft')){ F.total = t.value; F.manual = t.value !== ''; }
 else if(li){
 var l = F.lines[Number(li.getAttribute('data-li'))]; if(!l) return;
 if(t.hasAttribute('data-liva')){ var eq1 = !F.manual || num(F.total) === sumLines(F); l.q = 1; l.p = t.value; if(eq1) F.manual = false; }
 else if(t.hasAttribute('data-ln')){ l.n = t.value; var hh = itemHistory()[ingNorm(t.value)]; if(hh && !l.p){ l.p = hh.p; l.u = hh.u; drawP(); return; } }
 else if(t.hasAttribute('data-lq')) l.q = t.value;
 else if(t.hasAttribute('data-lu')) l.u = t.value;
 else if(t.hasAttribute('data-lp')) l.p = t.value;
 var lt = $('.bp36-lt', li); if(lt) lt.textContent = eur(lineTot(l));
 var bd = $('.bp37-badge', li); if(bd && l.inv != null && l.inv !== ''){ var iv = invById(l.inv); if(iv && invSame(l, iv)){ var dd = invDelta(l, iv); bd.textContent = dd > 0 ? '＋' + fmtQ(dd) + ' ' + iv.unit + ' → ' + iv.name : 'inserisci la quantità'; } }
 if(!F.manual){ var ft = $('[data-ft]', o); if(ft) ft.value = sumLines(F) || ''; }
 }
 });
 document.addEventListener('change', function(e){
 var t0 = e.target;
 if(t0.hasAttribute && t0.hasAttribute('data-pcatsel')){ P.cat = t0.value; renderPurchases(); return; }
 var t = e.target, o = document.getElementById('bp36P'); if(!o || !o.contains(t) || !P.F || !t.hasAttribute('data-lu')) return;
 var li = t.closest('[data-li]'); if(li) P.F.lines[Number(li.getAttribute('data-li'))].u = t.value;
 });

 document.addEventListener('change', async function(e){
 var t = e.target, o = document.getElementById('bp36P'); if(!o || !o.contains(t) || !P.F) return;
 var li = t.closest && t.closest('[data-li]'); if(!li) return;
 var l = P.F.lines[Number(li.getAttribute('data-li'))]; if(!l) return;
 if(t.hasAttribute('data-ln')){ l.n = t.value; var before = l.inv; autoLink(l); if(l.inv !== before) drawP(); return; }
 if(t.hasAttribute('data-lu')){ drawP(); return; }
 if(t.hasAttribute('data-linvq')){ l.invq = t.value; return; }
 if(t.hasAttribute('data-linv')){
 if(t.value === '__new__'){
 var nm, un, thr;
 if(window.bpItemSheet){ var shn = await window.bpItemSheet({title: '➕ Nuovo articolo di magazzino', name: l.n || '', unit: {kg: 'Kg', g: 'Kg', lt: 'Litri'}[l.u] || 'Pz', min: 5, askStock: false}); if(!shn){ drawP(); return; } nm = shn.name; un = shn.unit; thr = shn.min; }
 else {
 nm = prompt('Nome della nuova voce di magazzino:', l.n || ''); if(!nm || !nm.trim()){ drawP(); return; }
 un = prompt('Unità di misura in magazzino (Kg, Litri, Pz):', {kg: 'Kg', g: 'Kg', lt: 'Litri'}[l.u] || 'Pz'); if(un === null){ drawP(); return; }
 thr = Number(prompt('Soglia minima di allarme:', '5'));
 }
 var id = window.bpInvApi ? await window.bpInvApi.create(nm.trim(), String(un).trim() || 'Pz', 0, isNaN(thr) ? 5 : thr) : null;
 if(id != null){ l.inv = id; if(!l.n) l.n = nm.trim(); }
 }else{ l.inv = t.value === '' ? '' : t.value; }
 drawP(); return;
 }
 });

 /* ---------- v37: cambio data ordine (solo responsabile, 2 passaggi di conferma) ---------- */
 var SQL37 = "create table if not exists order_date_audit (\n id bigserial primary key,\n order_id text not null,\n old_ts timestamptz,\n new_ts timestamptz not null,\n changed_by text,\n reason text,\n changed_at timestamptz default now()\n);\n" +
 "alter table order_date_audit enable row level security;\n" +
 "drop policy if exists \"oda_read\" on order_date_audit;\n" +
 "create policy \"oda_read\" on order_date_audit for select to authenticated using (exists (select 1 from staff_profiles s where lower(s.email)=lower(auth.jwt()->>'email') and s.role='manager'));\n" +
 "create or replace function admin_change_order_date(p_order_id bigint, p_new_ts timestamptz, p_reason text default null)\nreturns void language plpgsql security definer set search_path = public as $$\ndeclare v_old timestamptz;\nbegin\n" +
 " if not exists (select 1 from staff_profiles s where lower(s.email)=lower(auth.jwt()->>'email') and s.role='manager') then raise exception 'Solo il responsabile può cambiare la data'; end if;\n" +
 " select created_at into v_old from orders where id = p_order_id;\n if not found then raise exception 'Ordine non trovato'; end if;\n" +
 " update orders set created_at = p_new_ts where id = p_order_id;\n" +
 " insert into order_date_audit(order_id, old_ts, new_ts, changed_by, reason) values (p_order_id::text, v_old, p_new_ts, auth.jwt()->>'email', p_reason);\nend $$;\n" +
 "grant execute on function admin_change_order_date(bigint, timestamptz, text) to authenticated;";
 var DT = {o: null, step: 1, val: '', reason: ''};
 function pad2(n){ return String(n).padStart(2, '0'); }
 function toLocalInput(d){ return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + 'T' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
 function fmtFull(d){ try{ return d.toLocaleString('it-IT', {weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'}); }catch(e){ return String(d); } }
 function openDate(o){
 if(!isMgr()){ flash('Solo il responsabile può cambiare la data', true); return; }
 if(String(o.id).indexOf('OFF-') === 0){ flash('Ordine non ancora sincronizzato', true); return; }
 DT = {o: o, step: 1, val: toLocalInput(new Date(o.created_at)), reason: ''};
 ensureOv('bp37D', '📅 Cambia data ordine').classList.remove('hidden'); document.body.style.overflow = 'hidden'; drawDate();
 }
 function drawDate(){
 var ov = ensureOv('bp37D', '📅 Cambia data ordine'); if(ov.classList.contains('hidden') || !DT.o) return;
 var o = DT.o, b = $('.bp36-body', ov), ft = $('.bp36-ft', ov), old = new Date(o.created_at), nw = new Date(DT.val), valid = !isNaN(nw.getTime()), h = '';
 $('.bp36-tabs', ov).innerHTML = '';
 if(DT.step === 1){
 h += '<div class="bp36-note"><b>Ordine #' + E(o.id) + '</b> · ' + E(o.customer_name || 'Cliente') + ' · ' + eur(o.total) + '<br>Data attuale: <b>' + E(fmtFull(old)) + '</b></div>';
 h += '<div class="bp36-lb">Nuova data e ora · التاريخ الجديد</div><input class="bp36-in" type="datetime-local" data-dt value="' + E(DT.val) + '" style="font-size:18px;font-weight:800">';
 h += '<div class="bp36-chips" style="flex-wrap:wrap;overflow:visible;margin-top:8px"><button type="button" class="bp36-chip" data-dshift="-1">◀ −1 giorno</button><button type="button" class="bp36-chip" data-dshift="1">+1 giorno ▶</button><button type="button" class="bp36-chip" data-dshift="-7">−7 giorni</button></div>';
 h += '<label class="bp36-note" style="margin-top:8px">📝 Motivo (facoltativo)<input class="bp36-in" data-dreason maxlength="80" placeholder="Es. registrato dopo la mezzanotte" value="' + E(DT.reason) + '"></label>';
 h += '<div class="bp36-note">ℹ️ Cambia solo giorno/ora di registrazione: articoli, totale e stato restano uguali.</div>';
 ft.innerHTML = '<button type="button" class="secondary" data-b36x>Annulla</button><button type="button" class="orange" data-dnext' + (valid && nw.getTime() !== old.getTime() ? '' : ' disabled') + '>Continua ▶</button>';
 }else{
 var sameDay = old.toDateString() === nw.toDateString();
 h += '<div class="bp37-warn">⚠️ Stai per modificare la data di un ordine già completato.' + (sameDay ? '' : '<br>Gli incassi e i report passeranno dal giorno <b>' + E(old.toLocaleDateString('it-IT')) + '</b> al giorno <b>' + E(nw.toLocaleDateString('it-IT')) + '</b>.') + '<br>Se la cassa di uno dei due giorni è già chiusa, ricontrollala.</div>';
 h += '<div class="bp37-diff"><span>' + E(fmtFull(old)) + '</span><b>➜</b><span style="background:#d1fadf">' + E(fmtFull(nw)) + '</span></div>';
 h += '<div class="bp36-note">Ordine #' + E(o.id) + ' · ' + E(o.customer_name || 'Cliente') + ' · ' + eur(o.total) + (DT.reason ? '<br>📝 ' + E(DT.reason) : '') + '<br>👤 Modifica registrata a nome di chi sta usando questo account.</div>';
 ft.innerHTML = '<button type="button" class="secondary" data-dback>◀ Indietro</button><button type="button" class="red" data-dgo style="background:#b42318!important;color:#fff!important">✅ Sì, cambia la data</button>';
 }
 h += '<details class="bp36-card" style="margin-top:10px"><summary style="cursor:pointer;font-weight:800">🛠️ SQL per Supabase (una volta sola)</summary><div class="bp36-note">Crea la funzione sicura (solo manager) e il registro delle modifiche. Senza SQL l\'app prova comunque l\'aggiornamento diretto, se i permessi lo consentono.</div><button type="button" class="blue btn-sm" data-b37sql>📋 Copia SQL</button></details>';
 b.innerHTML = h;
 }
 async function doDate(){
 var o = DT.o; if(!o) return; if(!isMgr()){ flash('Solo il responsabile', true); return; }
 var nw = new Date(DT.val); if(isNaN(nw.getTime())) return;
 var iso = nw.toISOString(), id = (typeof isIdNum === 'function' && isIdNum(o.id)) ? Number(o.id) : o.id, r;
 var go = $('[data-dgo]', document.getElementById('bp37D')); if(go){ go.disabled = true; go.textContent = '⏳ …'; }
 try{
 r = await sb.rpc('admin_change_order_date', {p_order_id: id, p_new_ts: iso, p_reason: DT.reason || null});
 if(r.error && /Could not find|PGRST202|42883/.test(JSON.stringify(r.error))){
 r = await sb.from('orders').update({created_at: iso}).eq('id', id).select('id');
 if(!r.error && !(r.data || []).length) r = {error: {message: 'nessuna riga modificata (permessi): esegui l\'SQL indicato nella finestra'}};
 }
 }catch(e){ r = {error: e}; }
 if(r && r.error){ flash('❌ ' + (r.error.message || 'Errore'), true); DT.step = 2; drawDate(); return; }
 closeOv('bp37D'); flash('✅ Data dell\'ordine #' + o.id + ' aggiornata');
 try{ await loadOrders(); }catch(e){ warn(e); }
 DT = {o: null, step: 1, val: '', reason: ''};
 }
 document.addEventListener('click', function(e){
 var t = e.target.closest && e.target.closest('[data-b37sql]');
 if(t){ try{ navigator.clipboard.writeText(SQL37); t.textContent = '✅ Copiato'; }catch(x){ prompt('Copia ed esegui in Supabase > SQL Editor:', SQL37); } return; }
 var ov = document.getElementById('bp37D'); if(!ov || ov.classList.contains('hidden') || !ov.contains(e.target)) return;
 if((t = e.target.closest('[data-dshift]'))){ var d = new Date(DT.val); if(!isNaN(d)){ d.setDate(d.getDate() + Number(t.getAttribute('data-dshift'))); DT.val = toLocalInput(d); drawDate(); } return; }
 if(e.target.closest('[data-dnext]')){ DT.step = 2; drawDate(); return; }
 if(e.target.closest('[data-dback]')){ DT.step = 1; drawDate(); return; }
 if(e.target.closest('[data-dgo]')){ doDate(); return; }
 });
 document.addEventListener('input', function(e){
 var ov = document.getElementById('bp37D'); if(!ov || !ov.contains(e.target)) return;
 if(e.target.hasAttribute('data-dreason')) DT.reason = e.target.value;
 });
 document.addEventListener('change', function(e){
 var ov = document.getElementById('bp37D'); if(!ov || !ov.contains(e.target)) return;
 if(e.target.hasAttribute('data-dt')){ DT.val = e.target.value; drawDate(); }
 });
 /* pulsante «Cambia data» sugli ordini completati (solo responsabile) */
 function addDateButtons(){
 if(!isMgr()) return;
 $$('#allOrders .panel.order').forEach(function(card){
 if(card.querySelector('[data-b37date]')) return;
 var h3 = card.querySelector('h3'), m = h3 && h3.textContent.match(/Ordine #(\S+)/); if(!m) return;
 var o = orders.filter(function(x){ return String(x.id) === m[1]; })[0]; if(!o || normStatus(o.status) !== 'Completato') return;
 var right = card.querySelector('.order-right'); if(!right) return;
 var b = document.createElement('button'); b.type = 'button'; b.className = 'secondary btn-sm'; b.setAttribute('data-b37date', '1');
 b.textContent = '📅 Cambia data'; b.title = 'Solo responsabile'; b.onclick = function(){ openDate(o); };
 right.appendChild(b);
 });
 }
 __renderOrdersHooks.push(function(){ safe(addDateButtons); });
 safe(addDateButtons);

 /* ---------- v38: costi unitari e acquisti collegati (per Ricette e Report) ---------- */
 function unitCosts(endStr){
 var live = purLive(), res = {};
 function calc(list){
 var m = {};
 list.forEach(function(p){ (p.lines || []).forEach(function(l){
 if(l.inv == null || l.inv === '') return; var inv = invById(l.inv); if(!inv) return;
 var d = invDelta(l, inv), t = lineTot(l); if(!(d > 0) || !(t > 0)) return;
 var k = String(l.inv), g = m[k] || (m[k] = {d: 0, t: 0}); g.d += d; g.t += t;
 }); });
 return m;
 }
 var upto = live.filter(function(p){ return !endStr || p.date <= endStr; });
 var cut = endStr ? addDays(endStr, -90) : '0000-01-01';
 var recent = calc(upto.filter(function(p){ return p.date >= cut; })), full = calc(upto), any = calc(live);
 [[recent, '90 gg'], [full, 'storico'], [any, 'altri periodi']].forEach(function(pair){
 Object.keys(pair[0]).forEach(function(k){ if(!res[k]) res[k] = {cost: pair[0][k].t / pair[0][k].d, src: pair[1]}; });
 });
 return res;
 }
 function linkedPurchases(s0, s1){
 var out = {total: 0, n: 0, noPrice: 0, byInv: {}};
 purLive().filter(function(p){ return p.date >= s0 && p.date < s1; }).forEach(function(p){
 (p.lines || []).forEach(function(l){
 if(l.inv == null || l.inv === '') return;
 var inv = invById(l.inv), t = lineTot(l);
 if(!(t > 0)){ out.noPrice++; return; }
 out.total += t; out.n++;
 var k = String(l.inv), g = out.byInv[k] || (out.byInv[k] = {t: 0, d: 0});
 g.t += t; g.d += inv ? invDelta(l, inv) : 0;
 });
 });
 out.total = r2(out.total);
 return out;
 }

 /* matita ✏️ sulla riga: se è una pizza a gusti apre la schermata Pizza a gusti precompilata */
 try{
 var _ocim = openCartIngModal;
 openCartIngModal = function(key){
 try{ var it = cart.get(key); if(it && !it.menu_id && openGEdit(key)) return; }catch(e){ warn(e); }
 return _ocim.apply(this, arguments);
 };
 }catch(e){ warn(e); }

 /* b38.271: la scansione dello scontrino (367) porta le righe nel modulo acquisto; il salvataggio resta manuale */
 function fillScan(d){
 if(!isMgr()) return false;
 var o = document.getElementById('bp36P'); if(!o || o.classList.contains('hidden') || !P.F) openForm(null);
 var F = P.F; if(!F) return false;
 var keep = F.lines.filter(function(l){ return String(l.n || '').trim() || num(l.q) > 0; });
 F.lines = keep.concat((d.lines || []).map(function(x){ return {n: x.n, q: x.q, u: x.u || 'pz', p: x.p, inv: x.inv == null ? null : x.inv, invq: x.invq || '', iva: x.iva}; }));
 if(!F.lines.length) F.lines = [blankLine()];
 if(d.date) F.date = d.date; if(d.supplier && !F.supplier) F.supplier = d.supplier;
 F.manual = false; F.total = ''; drawP(); return true;
 }
 /* ---------- API pubblica ---------- */
 function purGet(id){ return purLive().filter(function(x){ return x.id === id; })[0]; }
 window.bp36 = { isIva: isIva, catOf: catOf, payOf: payOf, canBuy: isMgr,
 payPur: function(id, how){ var p = purGet(id); if(!p || !isMgr()) return false; p.pay = how; p.paid = how !== 'credito'; p.paidOn = p.paid ? today() : null; upsert(p); renderPurchases(); return true; },
 delPur: async function(id){ var p = purGet(id); if(!p || !isMgr()) return false; await revertInv(p); p._del = true; upsert(p); renderPurchases(); return true; },
 sortMenu: sortMenu, openOrder: openOrd, openGusti: openG, startGusti: startG, editGusti: openGEdit, renderPurchases: function(){ var t = ensureTab(); if(t){ t.setAttribute('data-force', '1'); renderPurchases(); t.removeAttribute('data-force'); } },
 openForm: openForm, fillScan: fillScan, saveScan: saveScan, cfg: function(){ return C; }, apply: apply, ordSecs: orderSecs,
 unitCosts: unitCosts, linked: linkedPurchases, saveCfg: saveCfg, flash: flash,
 purAll: purAll, purLive: purLive, purSave: purSave, invMatch: invMatch, invDelta: invDelta, lineTot: lineTot,
 cashNote: function(ref){ try{ var p = purAll().filter(function(x){ return String(x.id) === String(ref); })[0]; return p && (p.lines || []).length ? cashNote(p) : ''; }catch(e){ return ''; } },
 aliases: function(){ return C.invAlias || {}; }, conv: function(){ return C.invConv || {}; },
 setAlias: function(name, id){ if(!isMgr()) return false; C.invAlias = C.invAlias || {}; C.invAlias[ingNorm(name)] = String(id); return saveCfg(); },
 delAlias: function(k){ if(!isMgr()) return false; if(C.invAlias) delete C.invAlias[k]; return saveCfg(); },
 setConv: function(name, f){ if(!isMgr()) return false; C.invConv = C.invConv || {}; if(f > 0) C.invConv[ingNorm(name)] = f; else delete C.invConv[ingNorm(name)]; return saveCfg(); }
 };
 /* ripristina tab e dati quando l'app è pronta */
 safe(ensureTab);
 bpEvery(function(){ safe(function(){
 var t = document.getElementById('purchasesTab'); if(t && !t.classList.contains('hidden') && !t.innerHTML) renderPurchases();
 }); }, 1500);
})();
