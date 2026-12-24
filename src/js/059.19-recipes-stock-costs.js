/* ===================== v38 · Ricette & scarico automatico · Costi · «Ordine di ieri?» ===================== */
(function(){
 if(window.bpV38) return;
 var LSU = 'bp38_usage_v1', LSM = 'bp38_mine_v1', CASSA_KEY = 'bp_cassa_days_v1';
 var SIZES = ['Normale', 'Maxi'];
 function warn(e){ try{ bpWarn(e); }catch(x){} }
 function $(s, r){ return (r || document).querySelector(s); }
 function E(s){ return esc(s); }
 function num(v){ var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) ? 0 : n; }
 function r2(x){ return Math.round(x * 100) / 100; }
 function r3(x){ return Math.round(x * 1000) / 1000; }
 function fmtN(n){ return String(r3(n)).replace('.', ','); }
 function B(){ return window.bp36 || null; }
 function cfg(){ var b = B(), c = b && b.cfg ? b.cfg() : null; return c || {}; }
 function recipes(){ var r = cfg().recipes; return (r && typeof r === 'object') ? r : {}; }
 function isMgr(){ try{ var m = BP_ROLE === 'manager'; return window.bpCan ? window.bpCan('purchases','edit', m) : m; }catch(e){ return false; } }
 function flash(m, bad){ var b = B(); if(b && b.flash) b.flash(m, bad); else alert(m); }
 function hasSb(){ try{ return typeof sb !== 'undefined' && !!sb; }catch(e){ return false; } }
 function jget(k, d){ try{ var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }catch(e){ return d; } }
 function jset(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
 function ordersList(){ try{ return orders || []; }catch(e){ return []; } }

 /* ---------- unità di misura ---------- */
 var FAM = {g: ['m', 1], kg: ['m', 1000], ml: ['v', 1], cl: ['v', 10], l: ['v', 1000], pz: ['n', 1]};
 function uk(u){
 u = String(u || '').toLowerCase().replace(/\./g, '').trim();
 if(/^(kg|kilo|chili)/.test(u)) return 'kg'; if(u === 'g' || /^gr/.test(u)) return 'g';
 if(u === 'ml') return 'ml'; if(u === 'cl') return 'cl'; if(/^(l|lt|litri|litro)$/.test(u)) return 'l';
 if(/^(pz|pezzi|pezzo|n)$/.test(u)) return 'pz'; return u;
 }
 function toInv(a, u, invUnit){
 var x = FAM[uk(u)], y = FAM[uk(invUnit)]; a = num(a);
 return (x && y && x[0] === y[0]) ? a * x[1] / y[1] : a;
 }
 function unitsFor(invUnit){ var k = uk(invUnit); if(k === 'kg' || k === 'g') return ['g', 'kg']; if(k === 'l' || k === 'ml' || k === 'cl') return ['ml', 'cl', 'l']; if(k === 'pz') return ['pz']; return [String(invUnit || 'pz')]; }
 function defUnit(invUnit){ return unitsFor(invUnit)[0]; }

 /* ---------- helpers dati ---------- */
 function invList(){ try{ return window.bpInvApi ? window.bpInvApi.list() : []; }catch(e){ return []; } }
 function invById(id){ id = String(id); return invList().filter(function(x){ return String(x.id) === id; })[0] || null; }
 function menuAll(){ try{ return allMenu || []; }catch(e){ return []; } }
 function invByName(re){ return invList().filter(function(x){ return re.test(String(x.name || '').trim()); })[0] || null; }
 function menuByName(n){ var k = ingNorm(n || ''); return menuAll().filter(function(m){ return ingNorm(m.name) === k; })[0] || null; }
 function menuById(id){ id = String(id); return menuAll().filter(function(m){ return String(m.id) === id; })[0] || null; }
 function hasMaxi(m){ return num(m.price_maxi) > 0; }
 function rkey(id, size){ return String(id) + '|' + size; }
 function todayStr(){ return toLocalDateStr(new Date()); }

 /* ---------- calcolo del consumo di un ordine ---------- */
 function gustiParts(base){
 var m = String(base || '').match(/^Pizza [^:]+:\s*(.+)$/); if(!m) return null;
 var FR = {'¼': 0.25, '⅓': 1 / 3, '½': 0.5, '⅔': 2 / 3, '¾': 0.75}, w = [];
 var parts = m[1].split(' / ').map(function(s){ s = s.trim(); var n = s.replace(/^[½⅓¼⅔¾]\s*/, '').replace(/\s*\[.*\]\s*$/, '').trim(); if(n) w.push(FR[s.charAt(0)] || 0); return n; }).filter(Boolean);
 if(parts.length < 2) return null;
 /* b38.508: ogni gusto pesa la sua frazione vera (¼ + ¾, ⅓ + ⅔); senza frazioni chiare = parti uguali */
 var tw = w.reduce(function(a, x){ return a + x; }, 0), good = Math.abs(tw - 1) < 0.02 && w.every(function(x){ return x > 0; }), l = parts.map(menuByName); l.m = m[1].split(' / ').filter(function(s){ return s.trim(); }).map(function(s){ var x = s.match(/\[(.*)\]\s*$/); return x ? x[1].split(',') : []; }); l.w = w.map(function(x){ return good ? x : 1 / parts.length; });
 return l;
 }
 function babyRatio(){ var v = Number(cfg().babyRatio); return (v > 0 && v <= 1.5) ? v : 0.85; }
 function foodRows(rows){ return (rows || []).filter(function(it){ return !bpIsSvc(it.product_name); }); }
 /* b38.509: «+ Brie», «senza Cipolla», «Doppia Mozzarella», «Poco X»: anche le modifiche scalano (o ridanno) la quantita', intere o solo su una meta'.
    La porzione = quella che il locale usa davvero nelle sue ricette (mediana); se l'ingrediente non e' in nessuna ricetta, la stima di «Compila ricette» (364). */
 var PC = {};
 function sandwich(m){ return /panin|piadin|burger|vaschett/i.test(String(m && m.category || '')); }
 function portion(k, inv, ctx, size){
 var id = [inv.id, ctx, size].join('|'), c = PC[id], now = Date.now(); if(c && now - c.at < 60000) return c.v;
 var R = recipes(), a = [];
 menuAll().forEach(function(m){ if((sandwich(m) ? 's' : 'p') !== ctx || (ctx === 'p' && !/pizz|calzon/i.test(String(m.category || '')))) return; var r = R[rkey(m.id, size)]; ((r && r.lines) || []).forEach(function(l){ if(String(l.inv) === String(inv.id) && !l.g && num(l.a) > 0) a.push(toInv(l.a, l.u, inv.unit)); }); });
 a.sort(function(x, y){ return x - y; }); var d = bpIngMap.K[k], g = ctx === 's' ? (d.s || (d.g || 0) * 0.6) : (d.g || 0) * (size === 'Maxi' ? bpIngMap.MAXI : 1);
 var v = a.length ? a[a.length >> 1] : g ? toInv(g, 'g', inv.unit) : 0; PC[id] = {at: now, v: v}; return v;
 }
 function modList(mods){
 var out = [];
 (mods || []).forEach(function(t){
 t = String(t || '').trim(); if(!t || /^nota:/i.test(t) || /^(senza\s+)?(solo|ben|tagliat)/i.test(t)) return;
 var no = /^senza\s+/i.test(t), pl = /^\+/.test(t) || /^(poc[oahi]|pochi|poche|doppi[oae])\s/i.test(t) || /\s(aparte|a parte|in cottura)$/i.test(t); if(!no && !pl) return;
 if(no){ t = t.replace(/^senza\s+/i, ''); if(/^(poc|dopp|bibita|patatine|salse$)/i.test(t)){ if(/^salse$/i.test(t)) out.push({s: 0, n: 'salsa bianca'}, {s: 0, n: 'salsa piccante'}); return; } out.push({s: 0, n: t}); return; }
 /* «+ Prosciutto+Carciofi», «+ cipolla -piccante» */
 (t.match(/[+-]?[^+-]+/g) || []).forEach(function(x){
 var minus = x.charAt(0) === '-'; x = x.replace(/^[+-]\s*/, '').trim(); if(!x) return; if(minus){ out.push({s: 0, n: x}); return; }
 var q = /^(poco|poca|pochi|poche)\s+/i.test(x) ? .5 : /^(doppi[oae]|extra)\s+/i.test(x) ? 2 : 1, ap = /\s+(aparte|a parte|in cottura)$/i.test(x);
 x = x.replace(/^(poco|poca|pochi|poche|doppi[oae]|extra)\s+/i, '').replace(/\s+(aparte|a parte|in cottura|dopo cottura|all.uscita)$/i, '');
 if(/^(integrale|senza glutine|senza lattosio|mozzarella senza lattosio|bibita|ben cott[oa]|tagliat[ao])$/i.test(x)) return;
 out.push({s: 1, q: q, ap: ap, n: x});
 });
 });
 return out;
 }
 function applyMods(loc, m, size, mods, f, whole){
 if(!window.bpIngMap || !mods.length) return; var ctx = sandwich(m) ? 's' : 'p';
 mods.forEach(function(x){
 if(whole === 2 && x.s && /^patatine( fritte)?$/i.test(x.n)) return; /* menu (+ Bibita + Patatine) = porzione a parte, contata sotto; da sola e' una manciata sopra la pizza o dentro il panino (b38.512) */
 var w = x.n.replace(/^pom$/i, 'pomodoro').replace(/^parmigiano.*/i, 'grana'), k = bpIngMap.key(w, ctx), inv = k ? bpIngMap.inv(k) : null; if(!inv) return;
 var id = inv.id, had = loc[id] || 0;
 if(!x.s){ delete loc[id]; return; } /* «+ senza lattosio, senza Mozzarella» = scambio: quella senza lattosio resta */
 if(x.ap && had) return; if(x.q === .5 && had){ loc[id] = had / 2; return; }
 if(k === 'mozzarella' && !had){ var s2 = bpIngMap.inv('moz_sl'); if(s2 && loc[s2.id]){ if(x.q === .5) loc[s2.id] /= 2; else loc[s2.id] += loc[s2.id]; return; } }
 loc[id] = had + (x.q === 2 && had ? had : portion(k, inv, ctx, size) * f * x.q);
 });
 }
 function usageFor(rows, ord){
 var map = {}, miss = 0, covered = 0, R = recipes(), sala = !!ord && /^tavolo$/i.test(String(ord.order_type || ''));
 foodRows(rows).forEach(function(it){
 var base = splitPMR(it.product_name).baseName, q = Number(it.quantity || 1), sz = it.size || 'Normale', isBaby = /^baby$/i.test(sz), rsz = isBaby ? 'Normale' : sz; /* b38.350: Baby = ricetta Normale x 0.85 (scatole/bibite/patatine invariate) */
 var parts = gustiParts(base), list = parts || [menuByName(base)], f = 1;
 var gD = false, gF = false, cmb = false, wm = modList(splitPMR(it.product_name).mods);
 /* b38.504: «Menu X» senza ricetta propria = ricetta di X + bibita + patatine (la pizza del menu e' «Margherita») */
 if(!parts && /^men[uù]\s+/i.test(base) && !(list[0] && (R[rkey(list[0].id, rsz)] || {}).lines)){ var bn = base.replace(/^men[uù]\s+/i, ''), bm = menuByName(bn) || menuByName(bn.replace(/^pizza\s+/i, '')); if(bm){ list = [bm]; cmb = true; } }
 list.forEach(function(m, gi){
 if(parts) f = parts.w[gi];
 var rc = m ? R[rkey(m.id, rsz)] : null;
 if(rc && rc.lines){ rc.lines.forEach(function(l){ if(l.g === 'drink') gD = true; if(l.g === 'fries') gF = true; }); }
 if(!rc || !rc.lines || !rc.lines.length){ miss++; return; }
 covered++;
 var loc = {};
 rc.lines.forEach(function(l){
 if(l.pk && sala) return; // b38.266: scatole/vaschette solo Asporto/Consegna
 var inv = invById(l.inv); if(!inv) return;
 var lf = (isBaby && !l.pk && !l.g) ? f * babyRatio() : f;
 /* b38.272: combo: «Senza Patatine/Bibita» tolgono le righe; «+ Sprite/Fanta/Coca Zero» cambiano la lattina */
 var cn = String(it.product_name || '');
 if(l.g === 'fries' && /senza\s+patatine/i.test(cn)) return;
 if(l.g === 'drink'){ if(/senza\s+bibita/i.test(cn)) return; var dn = window.bpMenuDrink ? bpMenuDrink(cn) : ''; if(dn && !/^coca$/i.test(dn)){ var dv = drinkStock(dn); if(dv) map[dv.id] = (map[dv.id] || 0) + num(l.a) * q * lf; return; } }
 /* b38.270: varianti scritte nel nome (+ Integrale / + Senza glutine / + Mozzarella senza lattosio) scalano il loro articolo al posto di quello normale */
 var nm = String(inv.name || ''), isD = l.sw === 'dough' || /^impasto pizza$/i.test(nm), isM = l.sw === 'moz' || /^mozzarella$/i.test(nm), rep = null, raw = 0;
 if(isD && /\+\s*senza glutine/i.test(it.product_name)){ rep = invByName(/^senza glutine$/i); raw = 1; }
 else if(isD && /\+\s*integrale/i.test(it.product_name)){ rep = invByName(/^impasto integrale$/i); raw = num(l.a); }
 else if(isM && /\+\s*mozzarella senza lattosio/i.test(it.product_name)){ rep = invByName(/^mozzarella senza lattosio$/i); }
 if(rep){ loc[rep.id] = (loc[rep.id] || 0) + (raw ? raw : toInv(l.a, l.u, rep.unit)) * lf; return; }
 loc[l.inv] = (loc[l.inv] || 0) + toInv(l.a, l.u, inv.unit) * lf;
 });
 applyMods(loc, m, rsz, parts ? modList((parts.m[gi] || []).map(function(x){ return x.trim().replace(/^\+\s*/, '+ '); })).concat(wm) : wm, f * (isBaby ? babyRatio() : 1), parts ? 0 : cmb || /\+\s*bibita/i.test(it.product_name) ? 2 : 1);
 Object.keys(loc).forEach(function(k){ if(loc[k] > 0) map[k] = (map[k] || 0) + loc[k] * q; });
 });
 /* b38.273: «Menu» (+ Bibita / + Patatine nel nome) su un prodotto normale: lattina (Coca di default, o + Fanta/Sprite/Coca Zero) e porzione di patatine */
 var cn2 = String(it.product_name || '');
 if(!gD && (cmb ? !/senza\s+bibita/i.test(cn2) : /\+\s*bibita/i.test(cn2))){ var dn2 = window.bpMenuDrink ? bpMenuDrink(cn2) : '', dv2 = (dn2 && !/^coca$/i.test(dn2)) ? drinkStock(dn2) : invByName(/^coca lattina/i); if(dv2) map[dv2.id] = (map[dv2.id] || 0) + q; }
 if(!gF && (cmb || (/\+\s*patatine/i.test(cn2) && /\+\s*bibita/i.test(cn2))) && !/senza\s+patatine/i.test(cn2)){ var fm = menuByName('Patatine Fritte'), frc = fm ? R[rkey(fm.id, 'Normale')] : null; if(frc && frc.lines) frc.lines.forEach(function(l){ if(l.pk && sala) return; var fi = invById(l.inv); if(fi) map[l.inv] = (map[l.inv] || 0) + toInv(l.a, l.u, fi.unit) * q; }); }
 });
 return {items: Object.keys(map).map(function(k){ return {inv: isNaN(Number(k)) ? k : Number(k), q: r3(map[k])}; }).filter(function(x){ return x.q > 0; }), miss: miss, covered: covered};
 }
 /* b38.427: articolo di magazzino della bibita scelta (nome senza spazi/parentesi); se non c'e' non si scala altro */
 function drinkStock(n){ var k = function(t){ return String(t || '').toLowerCase().replace(/[^a-z0-9\u00e0-\u00f9]/g, ''); }, w = k(n); return invList().filter(function(x){ return k(x.name).indexOf(w) === 0; })[0]; }
 /* b38.509: le modifiche entrano nella firma solo per gli ordini dal 26/12 in poi: prima di allora un dispositivo non ancora aggiornato scriverebbe la firma vecchia e i due si correggerebbero a vicenda */
 var MODS_FROM = Date.parse('2026-12-26T05:00:00+01:00');
 function modSig(it){ var a = modList(splitPMR(it.product_name).mods).map(function(x){ return (x.s ? '+' + x.q : '-') + x.n.toLowerCase(); }).sort(); return a.length ? '|m' + a.join(',') : ''; }
 function contentSig(rows, ord){
 var late = !!ord && new Date(ord.created_at).getTime() >= MODS_FROM;
 var a = (ord && /^tavolo$/i.test(String(ord.order_type || '')) ? 'T;' : '') + foodRows(rows).map(function(it){ return splitPMR(it.product_name).baseName + '|' + (it.size || 'Normale') + '|' + Number(it.quantity || 1) + (/\+\s*integrale/i.test(it.product_name) ? '|I' : '') + (/\+\s*senza glutine/i.test(it.product_name) ? '|G' : '') + (/\+\s*mozzarella senza lattosio/i.test(it.product_name) ? '|L' : '') + ((String(it.product_name || '').match(/senza\s+(?:patatine|bibita)/gi) || []).join('') + (window.bpMenuDrink && bpMenuDrink(it.product_name) ? '+' + bpMenuDrink(it.product_name) : '')).toLowerCase().replace(/\s+/g, '') + (late ? modSig(it) : ''); }).sort().join(';');
 var h = 5381; for(var i = 0; i < a.length; i++){ h = ((h << 5) + h + a.charCodeAt(i)) | 0; }
 return 'c' + (h >>> 0).toString(36) + a.length;
 }

 /* ---------- archivio dei consumi (tabella condivisa o locale) ---------- */
 var SQL38 = "create table if not exists stock_usage (\n order_id text primary key,\n sig text not null default '',\n items jsonb not null default '[]',\n order_ts timestamptz,\n updated_at timestamptz default now()\n);\n" +
 "create index if not exists stock_usage_ts on stock_usage (order_ts);\n" +
 "alter table stock_usage enable row level security;\n" +
 "drop policy if exists \"su_all\" on stock_usage;\n" +
 "create policy \"su_all\" on stock_usage for all to authenticated using (true) with check (true);";
 var tableOk = null;
 function missingTable(err){ return !!err && (err.code === '42P01' || err.code === 'PGRST205' || /does not exist|schema cache|Could not find the table/i.test(String(err.message || ''))); }
 async function fetchRecs(loISO, hiISO){
 if(hasSb() && tableOk !== false){
 var all = [], from = 0, step = 1000, bad = null;
 while(true){
 var q = sb.from('stock_usage').select('order_id,sig,items,order_ts').gte('order_ts', loISO);
 if(hiISO) q = q.lt('order_ts', hiISO);
 var r = await q.range(from, from + step - 1);
 if(r.error){ bad = r.error; break; }
 all = all.concat(r.data || []);
 if((r.data || []).length < step || from > 20000) break;
 from += step;
 }
 if(!bad){ tableOk = true; var m = {}; all.forEach(function(x){ m[String(x.order_id)] = x; }); return m; }
 if(missingTable(bad)) tableOk = false; else throw bad;
 }
 var L = jget(LSU, {}), m2 = {};
 Object.keys(L).forEach(function(k){
 var t = L[k].order_ts; if(t && t >= loISO && (!hiISO || t < hiISO)) m2[k] = Object.assign({order_id: k}, L[k]);
 });
 return m2;
 }
 /* b38.462: لو الصنف اتجرد (count_at) بعد ما الأوردر اتعمل، الأوردر ده داخل في الجرد أصلاً: ما يغيّرش الرقم */
 async function applyDelta(items, sign, ts){
 var api = window.bpInvApi; if(!api) return;
 var t = ts ? new Date(ts).getTime() : 0, cnt = {};
 if(t) (api.list() || []).forEach(function(x){ if(x.count_at) cnt[Number(x.id)] = new Date(x.count_at).getTime(); });
 for(var i = 0; i < items.length; i++){ var it = items[i]; if(!it || !it.q) continue; if(t && cnt[Number(it.inv)] >= t) continue; try{ await api.adjust(it.inv, sign * it.q); }catch(e){ warn(e); } }
 }
 /* b38.465: un solo motore, sul server (sql/nucleo_01.sql): stock_apply fa registro + scarico in un colpo solo e ripeterla non cambia niente.
    Annullati ed eliminati li restituisce il server da solo. Se la funzione non c'e' ancora, resta la strada di prima. */
 var srv = null;
 async function onServer(id, sig, items){
 if(srv === false || !hasSb() || !/^\d+$/.test(id)) return false;
 var r = await sb.rpc('stock_apply', {p_order: Number(id), p_sig: sig, p_items: items});
 if(!r.error){ srv = true; return true; }
 if(srv === null && /PGRST202|42883|Could not find the function/i.test(JSON.stringify(r.error))){ srv = false; setTimeout(function(){ srv = null; }, 10 * 60e3); return false; }
 throw r.error;
 }
 async function transition(o, rec, sig, items){
 var id = String(o.id), ts = o.created_at;
 if(await onServer(id, sig, items)) return;
 if(tableOk === false){
 var L = jget(LSU, {}), old = L[id];
 if(old && old.sig === sig) return;
 L[id] = {sig: sig, items: items, order_ts: ts}; jset(LSU, L);
 if(old) await applyDelta(old.items || [], 1, ts);
 await applyDelta(items, -1, ts); return;
 }
 if(!rec){
 var r = await sb.from('stock_usage').insert({order_id: id, sig: sig, items: items, order_ts: ts});
 if(r.error){
 if(String(r.error.code) === '23505') return; // un altro dispositivo l'ha già scalato
 if(missingTable(r.error)){ tableOk = false; return transition(o, rec, sig, items); }
 throw r.error;
 }
 await applyDelta(items, -1, ts);
 }else{
 var u = await sb.from('stock_usage').update({sig: sig, items: items, updated_at: new Date().toISOString()}).eq('order_id', id).eq('sig', rec.sig).select('order_id');
 if(u.error) throw u.error;
 if(!(u.data || []).length) return; // già aggiornato da un altro dispositivo
 await applyDelta(rec.items || [], 1, ts); await applyDelta(items, -1, ts);
 }
 }
 /* b38.462: «مش شايفه» مش معناها «اتمسح». الكاشير الأيام القديمة مخفية عنه، فكان بيرجّع مكوناتها وجهاز المدير يخصمها تاني طول اليوم.
    دلوقتي المدير بس، وبعد ما السيرفر يأكد إن الأوردر مش موجود، وإن الجهاز ده شايف أوردرات أقدم منه (يعني مش مخفية عنه). */
 async function reallyDeleted(id, ts){
 if(tableOk === false) return true;
 try{ if(BP_ROLE !== 'manager') return false; }catch(e){ return false; }
 var a = await sb.from('orders').select('id').eq('id', id).limit(1);
 if(a.error || !Array.isArray(a.data) || a.data.length) return false;
 var b = await sb.from('orders').select('id').lt('created_at', ts).order('created_at', {ascending: false}).limit(1);
 return !b.error && Array.isArray(b.data) && b.data.length > 0;
 }
 /* b38.509: freno: lo stesso ordine non si riscrive piu' di 6 volte in 10 minuti da questo dispositivo (due versioni diverse aperte insieme) */
 var TN = {};
 function turn(id){ var n = Date.now(), a = (TN[id] || []).filter(function(t){ return n - t < 6e5; }); if(a.length >= 6){ TN[id] = a; return false; } a.push(n); TN[id] = a; return true; }
 /* allinea il magazzino agli ordini: nuovi → scala · modificati → ricalcola · annullati/eliminati → ripristina */
 var recBusy = false, recAgain = false, recLast = 0, gone = {};
 async function reconcile(force){
 var c = cfg(); if(!c.stockOn || !c.stockFrom || !window.bpInvApi || !hasSb()) return;
 try{ if(BP_ROLE !== 'manager' && BP_ROLE !== 'cashier') return; }catch(e){ return; } // solo i ruoli che possono modificare il magazzino
 if(recBusy){ recAgain = true; return; }
 if(!force && Date.now() - recLast < 6000) return;
 recBusy = true; recLast = Date.now();
 try{
 var from = new Date(c.stockFrom).getTime(), lo = Math.max(from, Date.now() - 72 * 3600e3), ords = ordersList();
 if(ords.length >= 250){ lo = Math.max(lo, Math.min.apply(null, ords.map(function(o){ return new Date(o.created_at).getTime(); }))); }
 var map = await fetchRecs(new Date(lo).toISOString()), mine = tableOk ? null : new Set(jget(LSM, []).map(String)), seen = {};
 for(var i = 0; i < ords.length; i++){
 var o = ords[i]; if(String(o.id).indexOf('OFF-') === 0) continue;
 if(new Date(o.created_at).getTime() < lo) continue;
 var id = String(o.id), rec = map[id] || null; seen[id] = 1;
 if(mine && !rec && !mine.has(id)) continue;
 var rows = itemsByOrder.get(o.id) || [], canc = normStatus(o.status) === 'Annullato';
 if(!canc && !foodRows(rows).length) continue;
 if(!rec && canc) continue;
 var sig = canc ? 'void' : contentSig(rows, o);
 if(rec && rec.sig === sig) continue;
 if(rec && !turn(id)) continue;
 await transition(o, rec, sig, canc ? [] : usageFor(rows, o).items);
 }
 if(ords.length && srv !== true){
 var ids = Object.keys(map);
 for(var j = 0; j < ids.length; j++){
 var k = ids[j], rc = map[k];
 if(seen[k] || rc.sig === 'void'){ delete gone[k]; continue; }
 gone[k] = (gone[k] || 0) + 1; // ordine sparito: ripristina solo dopo 3 conferme
 if(gone[k] >= 3){ if(!(await reallyDeleted(k, rc.order_ts))){ gone[k] = -20; continue; } await transition({id: k, created_at: rc.order_ts}, rc, 'void', []); delete gone[k]; }
 }
 }
 try{ window.bpInvApi.reload(); }catch(e){}
 }catch(e){ warn(e); }
 recBusy = false;
 if(recAgain){ recAgain = false; setTimeout(function(){ reconcile(true); }, 300); }
 }
 function markMine(id){ var a = jget(LSM, []); a.push(String(id)); jset(LSM, a.slice(-300)); }

 /* ---------- stili ---------- */
 var st = document.createElement('style'); st.id = 'bp38css';
 st.textContent = '.b38-ov{position:fixed;inset:0;z-index:2147483400;background:rgba(16,24,40,.55);display:flex;align-items:flex-end;justify-content:center}.b38-ov.hidden{display:none!important}.b38-ov.mid{align-items:center;padding:14px}' +
 '.b38-box{width:min(100%,720px);height:min(96vh,100%);background:var(--bp-card,#fff);color:#101828;border-radius:18px 18px 0 0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -8px 30px #0003}.mid .b38-box{height:auto;max-height:92vh;border-radius:18px}' +
 '.b38-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 16px;border-bottom:1px solid #e8eaf0;font-size:17px}.b38-x{background:#f2f4f7;color:#344054;min-height:36px;padding:4px 12px;border-radius:10px}' +
 '.b38-body{flex:1;overflow:auto;padding:12px 14px;display:grid;gap:10px;align-content:start}.b38-ft{display:flex;gap:8px;padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid #e8eaf0}.b38-ft button{flex:1}' +
 '.b38-card{border:1px solid #e8eaf0;border-radius:14px;padding:12px;background:#fafbfc}.b38-row{display:flex;justify-content:space-between;align-items:center;gap:10px}.b38-row small,.b38-note{display:block;color:#667085;font-size:12.5px;font-weight:600;margin-top:2px}' +
 '.b38-sw{min-width:92px;background:#d0d5dd;color:#344054;font-weight:900;border-radius:99px}.b38-sw.on{background:#16794b;color:#fff}' +
 '.b38-chips{display:flex;gap:6px;flex-wrap:wrap}.b38-chip{min-height:34px;padding:3px 12px;font-size:13px;border-radius:99px;background:#f2f4f7;color:#344054;font-weight:800}.b38-chip.on{background:#101828;color:#fff}' +
 '.b38-in{width:100%;padding:10px 12px;border:1px solid #d0d5dd;border-radius:10px;font-size:15px;box-sizing:border-box;background:#fff;color:#101828}' +
 '.b38-cat{font-size:12px;font-weight:900;color:#667085;text-transform:uppercase;margin:8px 2px 0}' +
 '.b38-pi{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;text-align:left;background:#fff;color:#101828;border:1px solid #e8eaf0;border-radius:12px;padding:10px 12px;min-height:48px}.b38-pi.off{opacity:.55}.b38-pi small{display:block;color:#667085;font-weight:600;font-size:12px}.b38-pi .bd{font-size:12px;font-weight:800;white-space:nowrap;color:#475467}.b38-pi .bd i{font-style:normal;color:#16794b}' +
 '.b38-seg{display:flex;gap:6px}.b38-seg button{flex:1;background:#f2f4f7;color:#344054;font-weight:800;min-height:42px;border-radius:10px}.b38-seg button.on{background:#b42318;color:#fff}' +
 '.b38-line{display:grid;grid-template-columns:1fr 84px 70px 34px;gap:6px;align-items:center}.b38-line select,.b38-line input{width:100%;min-width:0;padding:9px 8px;border:1px solid #d0d5dd;border-radius:9px;font-size:15px;box-sizing:border-box;background:#fff;color:#101828}.b38-line .rm{min-height:36px;padding:0;background:#fef3f2;color:#b42318;border-radius:9px}' +
 '.b38-sum{background:#ecfdf3;border:1px solid #abefc6;border-radius:12px;padding:10px 12px;font-weight:700;font-size:14px;line-height:1.5}.b38-sum.warn{background:#fffaeb;border-color:#fedf89}' +
 '.b38-big{display:grid;gap:8px;margin-top:6px}.b38-big button{min-height:52px;font-size:16px;font-weight:900;border-radius:12px}' +
 'body.dark-mode .b38-box{background:#1e293b;color:#f8fafc}body.dark-mode .b38-card,body.dark-mode .b38-pi{background:#0f172a;border-color:#334155;color:#f8fafc}body.dark-mode .b38-hd,body.dark-mode .b38-ft{border-color:#334155}body.dark-mode .b38-in,body.dark-mode .b38-line select,body.dark-mode .b38-line input{background:#0f172a;color:#f8fafc;border-color:#475569}body.dark-mode .b38-chip,body.dark-mode .b38-seg button,body.dark-mode .b38-x{background:#334155;color:#f8fafc}body.dark-mode .b38-chip.on{background:#f8fafc;color:#0f172a}' +
 '@media(max-width:480px){.b38-line{grid-template-columns:1fr 74px 62px 32px}}';
 document.head.appendChild(st);

 /* ---------- finestra «Ricette» ---------- */
 var R = {view: 'list', q: '', f: 'all', pid: null, size: 'Normale', drafts: {}, costs: {}};
 function ov(){
 var o = document.getElementById('bp38R'); if(o) return o;
 o = document.createElement('div'); o.id = 'bp38R'; o.className = 'b38-ov hidden';
 o.innerHTML = '<div class="b38-box"><div class="b38-hd"><b data-b38t>🍕 Ricette</b><button type="button" class="b38-x" data-b38close>✕</button></div><div class="b38-body"></div><div class="b38-ft"></div></div>';
 document.body.appendChild(o); return o;
 }
 function openR(){
 if(!isMgr()){ flash('Solo il responsabile può gestire le ricette', true); return; }
 try{ if(window.bpInvApi) window.bpInvApi.reload(); }catch(e){}
 var b = B(); try{ R.costs = b && b.unitCosts ? b.unitCosts(todayStr()) : {}; }catch(e){ R.costs = {}; }
 R.view = 'list'; ov().classList.remove('hidden'); document.body.style.overflow = 'hidden'; paint(); probe();
 }
 function closeR(){ var o = document.getElementById('bp38R'); if(o) o.classList.add('hidden'); document.body.style.overflow = ''; }
 async function probe(){
 if(tableOk !== null || !hasSb()) return;
 try{ var r = await sb.from('stock_usage').select('order_id').limit(1); tableOk = r.error ? (missingTable(r.error) ? false : null) : true; }catch(e){}
 if(R.view === 'list') paint();
 }
 function paint(){
 var o = ov(); if(o.classList.contains('hidden')) return;
 var bd = $('.b38-body', o), top = bd ? bd.scrollTop : 0, same = bd && bd.getAttribute('data-v') === R.view + R.pid;
 if(R.view === 'edit') drawEdit(o); else drawList(o);
 bd = $('.b38-body', o); if(bd){ bd.setAttribute('data-v', R.view + R.pid); if(same) bd.scrollTop = top; }
 }
 function statusHtml(){
 if(tableOk === true) return '<small class="b38-note">☁️ Consumi condivisi fra tutti i dispositivi</small>';
 if(tableOk === false) return '<div class="b38-sum warn" style="margin-top:8px">⚠️ Tabella «stock_usage» non trovata: lo scarico funziona solo sul dispositivo che salva l\'ordine e i report dei consumi restano locali. Crea la tabella su Supabase (una volta sola) <button type="button" class="blue btn-sm" data-b38sql>📋 Copia SQL</button></div>';
 return '';
 }
 function recStat(m){
 var R0 = recipes(), sizes = hasMaxi(m) ? SIZES : ['Normale'];
 return sizes.map(function(s){ var rc = R0[rkey(m.id, s)]; return s + ' ' + (rc && rc.lines && rc.lines.length ? '<i>✓ ' + rc.lines.length + '</i>' : '—'); }).join(' · ');
 }
 function hasAny(m){ var R0 = recipes(); return SIZES.some(function(s){ var rc = R0[rkey(m.id, s)]; return rc && rc.lines && rc.lines.length; }); }
 function drawList(o){
 var c = cfg(), on = !!c.stockOn, items = menuAll().slice(), q = ingNorm(R.q || ''), h = '';
 var nWith = items.filter(hasAny).length;
 $('[data-b38t]', o).textContent = '🍕 Ricette & scarico automatico';
 h += '<div class="b38-card"><div class="b38-row"><div><b>📦 Scarico automatico del magazzino</b><small>Ogni vendita scala gli ingredienti della ricetta · كل بيعة بتخصم من المخزون</small></div><button type="button" class="b38-sw' + (on ? ' on' : '') + '" data-b38tog>' + (on ? 'ATTIVO' : 'SPENTO') + '</button></div>' +
 (on && c.stockFrom ? '<small class="b38-note">Attivo dal ' + E(new Date(c.stockFrom).toLocaleString('it-IT', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'})) + ' · gli ordini precedenti non vengono toccati</small>' : '') + statusHtml() + '</div>';
 h += '<details class="b38-card"><summary style="font-weight:800;cursor:pointer">🌙 Avviso «è un ordine di ieri?»</summary><div class="b38-row" style="margin-top:8px"><label style="display:flex;gap:8px;align-items:center;font-weight:700"><input type="checkbox" data-b38yon' + (c.yestOn !== false ? ' checked' : '') + '> Attivo</label><label style="display:flex;gap:6px;align-items:center;font-weight:700">fino alle <select data-b38hr class="b38-in" style="width:auto">' + [2, 3, 4, 5, 6, 7, 8, 9, 10].map(function(n){ return '<option value="' + n + '"' + ((Number(c.nightEnd) || 6) === n ? ' selected' : '') + '>' + String(n).padStart(2, '0') + ':00</option>'; }).join('') + '</select></label></div><small class="b38-note">Se salvi un ordine dopo mezzanotte e la cassa di ieri non è ancora chiusa, ti chiede se registrarlo con la data di ieri.</small></details>';
 h += '<input class="b38-in" data-b38q placeholder="🔍 Cerca prodotto · ابحث" value="' + E(R.q) + '">';
 h += '<div class="b38-chips">' + [['all', 'Tutti (' + items.length + ')'], ['no', 'Senza ricetta (' + (items.length - nWith) + ')'], ['yes', 'Con ricetta (' + nWith + ')']].map(function(x){ return '<button type="button" class="b38-chip' + (R.f === x[0] ? ' on' : '') + '" data-b38f="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
 if(!invList().length) h += '<div class="b38-sum warn">📦 Il magazzino è vuoto: aggiungi prima le materie prime (Magazzino o Acquisti) per poterle usare nelle ricette.</div>';
 var cur = null, n = 0;
 items.filter(function(m){
 if(q && ingNorm(m.name + ' ' + (m.category || '')).indexOf(q) < 0) return false;
 if(R.f === 'no' && hasAny(m)) return false; if(R.f === 'yes' && !hasAny(m)) return false; return true;
 }).forEach(function(m){
 if(m.category !== cur){ cur = m.category; h += '<div class="b38-cat">' + E(cur || 'Altro') + '</div>'; }
 n++;
 h += '<button type="button" class="b38-pi' + (m.active === false ? ' off' : '') + '" data-b38p="' + E(String(m.id)) + '"><span><b>' + E(m.name) + '</b></span><span class="bd">' + recStat(m) + ' ›</span></button>';
 });
 if(!n) h += '<div class="b38-note" style="text-align:center;padding:14px">Nessun prodotto trovato</div>';
 $('.b38-body', o).innerHTML = h;
 $('.b38-ft', o).innerHTML = '<button type="button" class="secondary" data-b38close>Chiudi</button>';
 }
 /* ---- modifica ricetta ---- */
 function openEdit(id){
 var m = menuById(id); if(!m) return;
 R.pid = String(m.id); R.size = 'Normale'; R.drafts = {};
 SIZES.forEach(function(s){ var rc = recipes()[rkey(m.id, s)]; R.drafts[s] = rc && rc.lines ? JSON.parse(JSON.stringify(rc.lines)) : []; });
 R.view = 'edit'; paint();
 }
 function lineHtml(l, i){
 var inv = l.inv ? invById(l.inv) : null, units = inv ? unitsFor(inv.unit) : ['g'];
 if(l.u && units.indexOf(l.u) < 0) units = units.concat([l.u]);
 var opts = '<option value="">Ingrediente…</option>' + invList().slice().sort(function(a, b){ return String(a.name).localeCompare(String(b.name), 'it'); }).map(function(x){ return '<option value="' + E(String(x.id)) + '"' + (inv && String(inv.id) === String(x.id) ? ' selected' : '') + '>' + E(x.name) + ' (' + E(x.unit) + ')</option>'; }).join('');
 return '<div class="b38-line" data-i="' + i + '"><select data-b38inv>' + opts + '</select><input data-b38a type="number" inputmode="decimal" step="any" min="0" placeholder="Qtà" value="' + E(l.a === '' || l.a == null ? '' : l.a) + '"><select data-b38u>' + units.map(function(u){ return '<option' + (u === l.u ? ' selected' : '') + '>' + E(u) + '</option>'; }).join('') + '</select><button type="button" class="rm" data-b38rm>✕</button></div>';
 }
 function costInfo(m){ return costOf(m, R.size, R.drafts[R.size] || [], R.costs); }
 function costOf(m, size, lines, costs){ /* b38.478: نفس الحساب لشاشة المنيو (425) */
 var tot = 0, miss = [];
 lines.forEach(function(l){
 var inv = l.inv ? invById(l.inv) : null; if(!inv || !(num(l.a) > 0)) return;
 var uc = costs[String(l.inv)]; if(!uc){ miss.push(inv.name); return; }
 tot += toInv(l.a, l.u, inv.unit) * uc.cost;
 });
 var price = num(size === 'Maxi' ? m.price_maxi : m.price_normal);
 return {tot: r2(tot), miss: miss, price: price};
 }
 function costHtml(m){
 var ci = costInfo(m); if(!lineCount()) return '';
 var h = '💶 Costo ingredienti: <b>' + euro(ci.tot) + '</b>' + (ci.price > 0 && ci.tot > 0 ? ' · prezzo ' + euro(ci.price) + ' · food cost <b>' + (ci.tot / ci.price * 100).toFixed(0) + '%</b> · margine ' + euro(ci.price - ci.tot) : '');
 if(ci.miss.length) h += '<br><small>ℹ️ Senza prezzo d\'acquisto (collega l\'acquisto al magazzino): ' + E(ci.miss.join(', ')) + '</small>';
 return h;
 }
 function lineCount(){ return (R.drafts[R.size] || []).filter(function(l){ return l.inv && num(l.a) > 0; }).length; }
 function drawEdit(o){
 var m = menuById(R.pid); if(!m){ R.view = 'list'; return drawList(o); }
 var sizes = hasMaxi(m) ? SIZES : ['Normale']; if(sizes.indexOf(R.size) < 0) R.size = 'Normale';
 var lines = R.drafts[R.size] || [], h = '';
 $('[data-b38t]', o).textContent = '🍕 ' + m.name;
 if(sizes.length > 1) h += '<div class="b38-seg">' + sizes.map(function(s){ return '<button type="button" data-b38s="' + s + '" class="' + (R.size === s ? 'on' : '') + '">' + (s === 'Maxi' ? '🍕 Maxi' : '🍕 Normale') + ((R.drafts[s] || []).length ? ' ✓' : '') + '</button>'; }).join('') + '</div>';
 h += '<div class="b38-note">Quanto di ogni ingrediente serve per <b>1 ' + E(m.name) + ' ' + E(R.size) + '</b> (es. 120 g di mozzarella). Anche scatola e bibite possono essere ingredienti.</div>';
 h += lines.map(lineHtml).join('') || '<div class="b38-note" style="text-align:center;padding:10px">Nessun ingrediente: premi «＋ Ingrediente».</div>';
 h += '<button type="button" class="secondary" data-b38add>＋ Ingrediente</button>';
 var tools = '';
 var others = menuAll().filter(function(x){ var rc = recipes()[rkey(x.id, R.size)]; return String(x.id) !== String(m.id) && rc && rc.lines && rc.lines.length; });
 if(others.length) tools += '<select class="b38-in" data-b38copy><option value="">📋 Copia la ricetta da un\'altra pizza…</option>' + others.map(function(x){ return '<option value="' + E(String(x.id)) + '">' + E(x.name) + '</option>'; }).join('') + '</select>';
 if(R.size === 'Maxi' && (R.drafts.Normale || []).length) tools += '<button type="button" class="secondary" data-b38x15>↗️ Copia dalla Normale con moltiplicatore…</button>';
 if(tools) h += '<div style="display:grid;gap:8px">' + tools + '</div>';
 h += '<div class="b38-sum" data-b38cost' + '>' + costHtml(m) + '</div>';
 $('.b38-body', o).innerHTML = h;
 var cs = $('[data-b38cost]', o); if(cs && !cs.innerHTML) cs.style.display = 'none';
 $('.b38-ft', o).innerHTML = '<button type="button" class="secondary" data-b38back>◀ Indietro</button><button type="button" class="green" data-b38save>💾 Salva ricetta</button>';
 }
 function updCost(){
 var o = ov(), m = menuById(R.pid), cs = $('[data-b38cost]', o); if(!m || !cs) return;
 var h = costHtml(m); cs.innerHTML = h; cs.style.display = h ? '' : 'none';
 }
 function saveRecipe(){
 var b = B(), c = cfg(), m = menuById(R.pid); if(!b || !m) return;
 if(!c.recipes || typeof c.recipes !== 'object') c.recipes = {};
 SIZES.forEach(function(s){
 var clean = (R.drafts[s] || []).filter(function(l){ return l.inv && num(l.a) > 0; }).map(function(l){ var o = {inv: isNaN(Number(l.inv)) ? l.inv : Number(l.inv), a: num(l.a), u: l.u || defUnit((invById(l.inv) || {}).unit)}; if(l.pk) o.pk = 1; if(l.sw) o.sw = l.sw; if(l.g) o.g = l.g; return o; });
 if(clean.length) c.recipes[rkey(m.id, s)] = {lines: clean}; else delete c.recipes[rkey(m.id, s)];
 });
 if(b.saveCfg()){ flash('✅ Ricetta salvata · ' + m.name); R.view = 'list'; paint(); }
 }
 function toggleStock(){
 var b = B(), c = cfg(); if(!b) return;
 if(!c.stockOn){
 if(!Object.keys(recipes()).length && !confirm('Non hai ancora inserito nessuna ricetta: lo scarico non toglierà nulla finché non ne aggiungi.\nAttivare comunque?')) return;
 if(!confirm('Da questo momento ogni ordine scalerà il magazzino secondo le ricette.\nGli ordini già registrati non vengono toccati.\n\nAttivare?')) return;
 c.stockOn = true; c.stockFrom = new Date().toISOString();
 }else{
 if(!confirm('Spegnere lo scarico automatico? Gli ordini nuovi non scaleranno più il magazzino.')) return;
 c.stockOn = false;
 }
 if(b.saveCfg()){ paint(); if(c.stockOn) reconcile(true); }
 }
 document.addEventListener('click', function(e){
 var o = document.getElementById('bp38R'); if(!o || o.classList.contains('hidden') || !o.contains(e.target)) return;
 var t;
 if(e.target === o || e.target.closest('[data-b38close]')){ closeR(); return; }
 if(e.target.closest('[data-b38sql]')){ try{ navigator.clipboard.writeText(SQL38); flash('📋 SQL copiato: incollalo in Supabase › SQL Editor'); }catch(x){ prompt('Copia ed esegui in Supabase > SQL Editor:', SQL38); } return; }
 if(e.target.closest('[data-b38tog]')){ toggleStock(); return; }
 if((t = e.target.closest('[data-b38f]'))){ R.f = t.getAttribute('data-b38f'); paint(); return; }
 if((t = e.target.closest('[data-b38p]'))){ openEdit(t.getAttribute('data-b38p')); return; }
 if(e.target.closest('[data-b38back]')){ R.view = 'list'; paint(); return; }
 if(e.target.closest('[data-b38save]')){ saveRecipe(); return; }
 if((t = e.target.closest('[data-b38s]'))){ R.size = t.getAttribute('data-b38s'); paint(); return; }
 if(e.target.closest('[data-b38add]')){ (R.drafts[R.size] = R.drafts[R.size] || []).push({inv: '', a: '', u: 'g'}); paint(); return; }
 if((t = e.target.closest('[data-b38rm]'))){ var i = Number(t.closest('.b38-line').getAttribute('data-i')); R.drafts[R.size].splice(i, 1); paint(); return; }
 if(e.target.closest('[data-b38x15]')){
 var f = num(prompt('Moltiplicatore rispetto alla Normale (es. 1,5):', '1,5')); if(!(f > 0)) return;
 R.drafts.Maxi = (R.drafts.Normale || []).map(function(l){ return {inv: l.inv, a: r3(num(l.a) * f), u: l.u}; }); paint(); return;
 }
 });
 document.addEventListener('input', function(e){
 var o = document.getElementById('bp38R'); if(!o || !o.contains(e.target)) return;
 if(e.target.hasAttribute('data-b38q')){ R.q = e.target.value; var pos = e.target.selectionStart; paint(); var n = $('[data-b38q]', o); if(n){ n.focus(); try{ n.setSelectionRange(pos, pos); }catch(x){} } return; }
 if(e.target.hasAttribute('data-b38a')){ var i = Number(e.target.closest('.b38-line').getAttribute('data-i')); R.drafts[R.size][i].a = e.target.value; updCost(); }
 });
 document.addEventListener('change', function(e){
 var o = document.getElementById('bp38R'); if(!o || !o.contains(e.target)) return;
 var t = e.target, ln = t.closest && t.closest('.b38-line'), i = ln ? Number(ln.getAttribute('data-i')) : -1;
 if(t.hasAttribute('data-b38inv')){
 var l = R.drafts[R.size][i], inv = t.value ? invById(t.value) : null; l.inv = t.value;
 if(inv && unitsFor(inv.unit).indexOf(l.u) < 0) l.u = defUnit(inv.unit); paint(); return;
 }
 if(t.hasAttribute('data-b38u')){ R.drafts[R.size][i].u = t.value; updCost(); return; }
 if(t.hasAttribute('data-b38copy')){
 var src = recipes()[rkey(t.value, R.size)]; if(src && src.lines){ R.drafts[R.size] = JSON.parse(JSON.stringify(src.lines)); paint(); } return;
 }
 if(t.hasAttribute('data-b38yon')){ var b = B(); cfg().yestOn = t.checked; if(b) b.saveCfg(); return; }
 if(t.hasAttribute('data-b38hr')){ var b2 = B(); cfg().nightEnd = Number(t.value) || 6; if(b2) b2.saveCfg(); return; }
 });

 /* ---------- pulsanti d'accesso (Magazzino · Menu) ---------- */
 function inject(){
 [['#inventoryTab .topline > div', 'blue'], ['#menuTab .topline > div', 'orange']].forEach(function(x){
 var box = $(x[0]); if(!box || box.querySelector('[data-b38open]')) return;
 var b = document.createElement('button'); b.type = 'button'; b.className = x[1]; b.setAttribute('data-b38open', '1'); b.textContent = '🍕 Ricette';
 b.onclick = openR; box.appendChild(b);
 });
 }
 bpEvery(function(){ try{ inject(); }catch(e){} }, bpSlowMs(2000, 0.5)); try{ inject(); }catch(e){}

 /* ---------- Report: costo materie ÷ vendite · consumi e costo reale ---------- */
 function pc(x){ return (isFinite(x) ? x : 0).toFixed(1).replace('.', ',') + '%'; }
 function kp(label, value, color, sub){ return '<div class="rp-kpi" style="--kc:' + color + '"><span>' + label + '</span><strong>' + value + '</strong><div class="rp-kpi-sub">' + sub + '</div></div>'; }
 async function report(v, body){
 if(!v || v.local || !body) return;
 var anchor = body.querySelector('.rp-kpis'); if(!anchor) return;
 var box = document.createElement('div'); box.id = 'bp38Cost';
 box.innerHTML = '<div class="rp-panel rp-loading" style="padding:16px">⏳ Costi e consumi…</div>';
 anchor.insertAdjacentElement('afterend', box);
 try{
 var html = await costPanel(v);
 if(box.isConnected) box.innerHTML = html;
 }catch(e){ warn(e); if(box.isConnected) box.innerHTML = ''; }
 try{ profitReport(v, box); }catch(e){ warn(e); }
 }

 /* ---------- v54 · Redditività dei prodotti (ricavi − costo ricetta) ---------- */
 var PF = {sort: 'profit', dir: -1, data: null, ver: 0};
 function profitData(v){
 var b = B(); if(!b || !b.unitCosts) return null;
 var endIncl = toLocalDateStr(new Date(v.range.end.getTime() - 1)), costs = b.unitCosts(endIncl), R = recipes();
 var items = v.items || new Map(), map = {}, noRecipeRev = 0, totRev = 0, missCost = {};
 function unitCost(m, sz){
 var bb = /^baby$/i.test(sz), rc = R[rkey(m.id, bb ? 'Normale' : sz)]; if(!rc || !rc.lines || !rc.lines.length) return null;
 var tot = 0, ok = false;
 rc.lines.forEach(function(l){
 var inv = invById(l.inv); if(!inv || !(num(l.a) > 0)) return;
 var uc = costs[String(l.inv)]; if(!uc){ missCost[inv.name] = 1; return; }
 tot += toInv(l.a, l.u, inv.unit) * uc.cost * ((bb && !l.pk && !l.g) ? babyRatio() : 1); ok = true;
 });
 return ok ? tot : null;
 }
 /* b38.508: costo della riga = quello che la riga scala davvero dal magazzino (combo «Menu X», bibita, patatine, tavolo senza scatola) */
 function rowCost(it, o, m){
 var byName = menuByName(splitPMR(it.product_name).baseName), u = usageFor([byName ? it : Object.assign({}, it, {product_name: m.name})], o); if(!u.covered) return null;
 var tot = 0, ok = false;
 u.items.forEach(function(x){ var inv = invById(x.inv), uc = costs[String(x.inv)]; if(!inv) return; if(!uc){ missCost[inv.name] = 1; return; } tot += x.q * uc.cost; ok = true; });
 return ok ? tot : null;
 }
 v.orders.forEach(function(o){
 if(normStatus(o.status) === 'Annullato') return;
 foodRows(items.get(o.id) || []).forEach(function(it){
 var base = splitPMR(it.product_name).baseName, q = Number(it.quantity || 1), lt = Number(it.line_total || 0), sz = it.size || 'Normale';
 var parts = gustiParts(base), list = parts || [menuByName(base) || (it.menu_id != null ? menuById(it.menu_id) : null)], f = 1;
 list.forEach(function(m, idx){
 if(parts) f = parts.w[idx];
 var name = m ? m.name : (parts ? 'Gusto sconosciuto' : base), key = name + (m && hasMaxi(m) ? ' · ' + sz : '');
 var g = map[key] || (map[key] = {name: name, size: (m && hasMaxi(m)) ? sz : '', qty: 0, rev: 0, cost: 0, covQty: 0, covRev: 0, m: m, names: {}}); if(!parts) g.names[base] = 1;
 var rv = lt * f, qq = q * f; g.qty += qq; g.rev += rv; totRev += rv;
 var uc = m ? (parts ? unitCost(m, sz) : rowCost(it, o, m)) : null;
 if(uc == null){ noRecipeRev += rv; } else { g.cost += parts ? uc * q * f : uc; g.covQty += qq; g.covRev += rv; }
 });
 });
 });
 var rows = Object.keys(map).map(function(k){
 var g = map[k], full = g.covQty > 0;
 return {name: g.name, names: g.names, size: g.size, qty: g.qty, rev: g.rev, cost: g.cost, covRev: g.covRev, covQty: g.covQty, has: full,
 profit: full ? g.covRev - g.cost : null, fc: full && g.covRev > 0 ? g.cost / g.covRev * 100 : null, margin: full && g.covRev > 0 ? 100 - g.cost / g.covRev * 100 : null,
 unitProfit: full ? (g.covRev - g.cost) / g.covQty : null, partial: full && g.covQty < g.qty - 0.001};
 });
 return {rows: rows, totRev: totRev, noRecipeRev: noRecipeRev, missCost: Object.keys(missCost)};
 }
 function fcColor(fc){ return fc == null ? '#667085' : fc <= 30 ? '#16794b' : fc <= 40 ? '#b54708' : '#b42318'; }
 function profitHtml(d){
 var rows = d.rows.slice(), withR = rows.filter(function(r){ return r.has; });
 if(!rows.length) return '';
 var sk = PF.sort, dir = PF.dir;
 rows.sort(function(a, b2){
 if(sk === 'name') return dir * String(a.name).localeCompare(String(b2.name), 'it');
 var x = a[sk], y = b2[sk];
 if(x == null && y == null) return b2.rev - a.rev;
 if(x == null) return 1; if(y == null) return -1;
 return x === y ? b2.rev - a.rev : dir * (x - y);
 });
 var tCov = withR.reduce(function(s, r){ return s + r.covRev; }, 0), tCost = withR.reduce(function(s, r){ return s + r.cost; }, 0), tProfit = tCov - tCost;
 var best = withR.slice().sort(function(a, b2){ return b2.profit - a.profit; })[0];
 var worst = withR.filter(function(r){ return r.fc != null; }).sort(function(a, b2){ return b2.fc - a.fc; })[0];
 var cov = d.totRev > 0 ? tCov / d.totRev * 100 : 0;
 var k1 = kp('💶 Utile lordo prodotti', euro(tProfit), '#16794b', '<span>' + (tCov > 0 ? pc(tProfit / tCov * 100) + ' di margine · food cost ' + pc(tCost / tCov * 100) : '—') + '</span>');
 var k2 = kp('🏆 Più redditizio', best ? E(best.name + (best.size ? ' ' + best.size : '')) : '—', '#175cd3', '<span>' + (best ? 'Utile ' + euro(best.profit) + ' · ' + fmtN(best.qty) + ' pz' : '') + '</span>');
 var k3 = kp('⚠️ Food cost più alto', worst ? E(worst.name + (worst.size ? ' ' + worst.size : '')) : '—', '#b42318', '<span>' + (worst ? pc(worst.fc) + ' del prezzo' : '') + '</span>');
 var k4 = kp('📋 Ricavi con ricetta', pc(cov), '#5925dc', '<span>' + euro(tCov) + ' su ' + euro(d.totRev) + '</span>');
 var notes = '';
 var nor = rows.filter(function(r){ return !r.has; });
 if(nor.length) notes += '<div class="rp-note">ℹ️ ' + nor.length + ' prodotti senza ricetta o senza prezzo d\'acquisto (utile non calcolabile): ' + E(nor.slice(0, 8).map(function(r){ return r.name + (r.size ? ' ' + r.size : ''); }).join(', ')) + (nor.length > 8 ? '…' : '') + '. ' + (isMgr() ? '<button type="button" class="blue btn-sm" onclick="bpV38.open()">🍕 Ricette</button>' : '') + '</div>';
 if(d.missCost.length) notes += '<div class="rp-note">⚠️ Ingredienti senza prezzo d\'acquisto (costo sottostimato): ' + E(d.missCost.join(', ')) + '.</div>';
 function th(k, label, cls){ return '<th class="' + (cls || 'num') + '" data-b54s="' + k + '" style="cursor:pointer">' + label + (PF.sort === k ? (PF.dir === -1 ? ' ▼' : ' ▲') : '') + '</th>'; }
 var tr = rows.map(function(r, i){
 var c = fcColor(r.fc);
 return '<tr><td><b>' + (i + 1) + '.</b> ' + E(r.name) + (r.size ? ' <span class="rp-muted">' + E(r.size) + '</span>' : '') + (r.partial ? ' <span class="rp-muted" title="Alcuni pezzi senza ricetta">*</span>' : '') + '</td>' +
 '<td class="num">' + fmtN(r.qty) + '</td><td class="num">' + euro(r.rev) + '</td>' +
 '<td class="num">' + (r.has ? euro(r.cost) : '—') + '</td>' +
 '<td class="num"><b>' + (r.has ? euro(r.profit) : '—') + '</b></td>' +
 '<td class="num">' + (r.has ? euro(r.unitProfit) : '—') + '</td>' +
 '<td class="num"><b style="color:' + c + '">' + (r.fc != null ? pc(100 - r.fc) : '—') + '</b></td>' +
 '<td class="num" style="color:' + c + '">' + (r.fc != null ? pc(r.fc) : '—') + '</td></tr>';
 }).join('');
 var tot = '<tfoot><tr><td>TOTALE (con ricetta)</td><td class="num">' + fmtN(withR.reduce(function(s, r){ return s + r.covQty; }, 0)) + '</td><td class="num">' + euro(tCov) + '</td><td class="num">' + euro(tCost) + '</td><td class="num"><b>' + euro(tProfit) + '</b></td><td></td><td class="num"><b>' + (tCov > 0 ? pc(tProfit / tCov * 100) : '—') + '</b></td><td class="num">' + (tCov > 0 ? pc(tCost / tCov * 100) : '—') + '</td></tr></tfoot>';
 return '<h3>📊 Redditività dei prodotti</h3>' + notes + '<div class="rp-kpis" style="margin-bottom:12px">' + k1 + k2 + k3 + k4 + '</div>' +
 '<div class="rp-tablewrap"><table class="rp-table"><thead><tr>' + th('name', 'Prodotto', '') + th('qty', 'Pz') + th('rev', 'Ricavi') + th('cost', 'Costo') + th('profit', 'Utile') + th('unitProfit', 'Utile/pz') + th('margin', 'Margine') + th('fc', 'Food cost') + '</tr></thead><tbody>' + tr + '</tbody>' + tot + '</table></div>' +
 '<div class="rp-muted" style="margin-top:8px">Utile = ricavi − costo degli ingredienti della ricetta (prezzi d\'acquisto medi). Food cost: <b style="color:#16794b">≤30%</b> ottimo · <b style="color:#b54708">30–40%</b> da controllare · <b style="color:#b42318">&gt;40%</b> troppo alto. Le pizze a gusti sono divise in parti uguali. Extra/aggiunte non hanno costo, quindi l\'utile è leggermente sovrastimato. Tocca le intestazioni per ordinare.</div>';
 }
 function profitReport(v, afterBox){
 var d = profitData(v); if(!d || !d.rows.length) return;
 var box = document.createElement('div'); box.id = 'bp54Profit'; box.className = 'rp-panel';
 PF.data = d; v.profit = d; try{ if(window.bpRpHook) bpRpHook('more', v); }catch(e){}
 box.innerHTML = profitHtml(d);
 afterBox.insertAdjacentElement('afterend', box);
 try{ if(window.bp55Rep) window.bp55Rep(v, box); }catch(e){}
 box.addEventListener('click', function(ev){
 var t = ev.target.closest ? ev.target.closest('[data-b54s]') : null; if(!t) return;
 var k = t.getAttribute('data-b54s');
 if(PF.sort === k){ PF.dir = -PF.dir; } else { PF.sort = k; PF.dir = (k === 'name' || k === 'fc') ? 1 : -1; }
 box.innerHTML = profitHtml(PF.data);
 });
 }
 async function costPanel(v){
 var b = B(); if(!b || !b.unitCosts) return '';
 var s0 = toLocalDateStr(v.range.start), s1 = toLocalDateStr(v.range.end), endIncl = toLocalDateStr(new Date(v.range.end.getTime() - 1));
 var costs = b.unitCosts(endIncl), lp = b.linked(s0, s1), rev = v.S.rev;
 var valid = v.orders.filter(function(o){ return normStatus(o.status) !== 'Annullato'; }), ids = {};
 valid.forEach(function(o){ ids[String(o.id)] = 1; });
 var map = {}; try{ map = await fetchRecs(v.range.start.toISOString(), v.range.end.toISOString()); }catch(e){ warn(e); }
 var cons = {}, covered = 0;
 Object.keys(map).forEach(function(k){
 if(!ids[k]) return; var r = map[k]; if(r.sig === 'void') return; var its = r.items || [];
 if(its.length) covered++;
 its.forEach(function(it){ cons[String(it.inv)] = (cons[String(it.inv)] || 0) + Number(it.q || 0); });
 });
 var keys = {}; Object.keys(cons).forEach(function(k){ keys[k] = 1; }); Object.keys(lp.byInv).forEach(function(k){ keys[k] = 1; });
 var rows = [], consCost = 0, noCost = [];
 Object.keys(keys).forEach(function(k){
 var inv = invById(k), q = cons[k] || 0, uc = costs[k], c = uc ? q * uc.cost : 0, pur = lp.byInv[k] ? lp.byInv[k].t : 0;
 if(uc) consCost += c; else if(q > 0) noCost.push(inv ? inv.name : k);
 rows.push({name: inv ? inv.name : ('#' + k), unit: inv ? inv.unit : '', q: q, uc: uc ? uc.cost : null, c: c, pur: pur});
 });
 rows.sort(function(a, b2){ return (b2.c || b2.pur) - (a.c || a.pur); });
 if(!rows.length && !lp.total){
 return '<div class="rp-panel"><h3>🧮 Costo materie prime ÷ vendite</h3><div class="rp-muted">Nessun dato di costo in questo periodo. Registra gli acquisti collegandoli al magazzino (con prezzo) e inserisci le ricette per vedere consumi e margine.' + (isMgr() ? ' <button type="button" class="blue btn-sm" onclick="bpV38.open()">🍕 Ricette</button>' : '') + '</div></div>';
 }
 v.cost = {buy: lp.total, used: consCost, cov: covered, valid: valid.length, noCost: noCost, rows: rows}; /* b38.474 */
 var k1 = kp('🧮 Acquisti ÷ vendite', rev > 0 ? pc(lp.total / rev * 100) : '—', '#b54708', '<span>Acquisti collegati ' + euro(lp.total) + ' · vendite ' + euro(rev) + '</span>');
 var k2 = kp('🍕 Costo reale consumato', euro(consCost), '#175cd3', '<span>' + (rev > 0 ? pc(consCost / rev * 100) + ' delle vendite' : '—') + '</span>');
 var k3 = kp('💹 Margine lordo', euro(rev - consCost), '#16794b', '<span>' + (rev > 0 ? pc((rev - consCost) / rev * 100) + ' · vendite − consumo' : '—') + '</span>');
 var k4 = kp('📦 Ordini con scarico', covered + ' / ' + valid.length, '#5925dc', '<span>' + (valid.length ? pc(covered / valid.length * 100) + ' degli ordini validi' : '—') + '</span>');
 var notes = '';
 if(!cfg().stockOn) notes += '<div class="rp-note">ℹ️ Lo scarico automatico è spento: i consumi non vengono registrati. ' + (isMgr() ? '<button type="button" class="blue btn-sm" onclick="bpV38.open()">🍕 Ricette</button>' : '') + '</div>';
 else if(covered < valid.length) notes += '<div class="rp-note">ℹ️ ' + (valid.length - covered) + ' ordini senza consumo registrato (prodotti senza ricetta o ordini precedenti all\'attivazione): costo reale e margine sono parziali.</div>';
 if(noCost.length) notes += '<div class="rp-note">⚠️ Senza prezzo d\'acquisto (non entrano nel costo): ' + E(noCost.join(', ')) + '. Registra un acquisto collegato con quantità e prezzo.</div>';
 if(lp.noPrice) notes += '<div class="rp-note">ℹ️ ' + lp.noPrice + ' righe d\'acquisto collegate senza prezzo unitario non sono state conteggiate.</div>';
 if(tableOk === false) notes += '<div class="rp-note">⚠️ Consumi letti solo da questo dispositivo (manca la tabella «stock_usage»).</div>';
 var tr = rows.map(function(r){
 return '<tr><td>' + E(r.name) + '</td><td class="num">' + (r.q ? fmtN(r.q) + ' ' + E(r.unit) : '—') + '</td><td class="num">' + (r.uc != null ? euro(r.uc) + '/' + E(r.unit) : '—') + '</td><td class="num"><b>' + (r.q && r.uc != null ? euro(r.c) : '—') + '</b></td><td class="num">' + (r.pur ? euro(r.pur) : '—') + '</td></tr>';
 }).join('');
 var tot = '<tfoot><tr><td>TOTALE</td><td></td><td></td><td class="num">' + euro(consCost) + '</td><td class="num">' + euro(lp.total) + '</td></tr></tfoot>';
 return '<div class="rp-panel"><h3>🧮 Costo materie prime ÷ vendite</h3>' + notes + '<div class="rp-kpis" style="margin-bottom:12px">' + k1 + k2 + k3 + k4 + '</div>' +
 '<div class="rp-tablewrap"><table class="rp-table"><thead><tr><th>Materia prima</th><th class="num">Consumato</th><th class="num">Costo medio</th><th class="num">Costo consumo</th><th class="num">Acquistato nel periodo</th></tr></thead><tbody>' + tr + '</tbody>' + tot + '</table></div>' +
 '<div class="rp-muted" style="margin-top:8px">Costo medio = prezzo medio ponderato degli acquisti collegati al magazzino (ultimi 90 giorni, altrimenti storico). «Acquisti ÷ vendite» usa solo le righe d\'acquisto collegate al magazzino.</div></div>';
 }

 /* ---------- «È un ordine di ieri?» ---------- */
 async function dayData(ys){
 var local = null; try{ local = (JSON.parse(localStorage.getItem(CASSA_KEY) || '{}') || {})[ys] || null; }catch(e){}
 if(!hasSb()) return local;
 try{
 var r = await Promise.race([sb.from('cash_days').select('data').eq('day', ys).maybeSingle(), new Promise(function(res){ setTimeout(function(){ res(null); }, 1500); })]);
 if(r && !r.error && r.data && r.data.data) return r.data.data;
 }catch(e){ warn(e); }
 return local;
 }
 async function yesterdayInfo(){
 var c = cfg(); if(c.yestOn === false) return null;
 var now = new Date(), end = Number(c.nightEnd); if(!(end >= 1 && end <= 12)) end = 6;
 if(now.getHours() >= end) return null;
 var y = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1), ys = toLocalDateStr(y);
 var has = ordersList().some(function(o){ return toLocalDateStr(new Date(bpEffTs(o))) === ys && normStatus(o.status) !== 'Annullato'; });
 if(!has) return null; // ieri non si è lavorato
 var D = await dayData(ys); if(D && D.closed) return null; // giornata di ieri già chiusa
 var sec = Math.min(now.getHours() * 60 + now.getMinutes(), 540);
 return {ys: ys, y: y, now: now, ts: new Date(y.getFullYear(), y.getMonth(), y.getDate(), 23, 50, sec).toISOString()};
 }
 function askYesterday(info){
 return new Promise(function(res){
 var o = document.getElementById('bp38Y'); if(o) o.remove();
 o = document.createElement('div'); o.id = 'bp38Y'; o.className = 'b38-ov mid';
 var dy = info.y.toLocaleDateString('it-IT', {weekday: 'long', day: 'numeric', month: 'long'}), tm = info.now.toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'});
 o.innerHTML = '<div class="b38-box"><div class="b38-hd"><b>🌙 È un ordine di ieri? · هل هو طلب من أمس؟</b></div><div class="b38-body"><div>Sono le <b>' + tm + '</b> e la giornata di <b>' + E(dy) + '</b> non è ancora chiusa.<br>Vuoi registrare questo ordine con la data di ieri?</div><div class="b38-big"><button type="button" class="orange" data-y="y">🌙 Sì, è di ieri (' + E(dy) + ')</button><button type="button" class="green" data-y="t">☀️ No, è di oggi</button><button type="button" class="secondary" data-y="x">Annulla salvataggio</button></div></div></div>';
 o.addEventListener('click', function(e){ var t = e.target.closest('[data-y]'); if(!t) return; o.remove(); res(t.getAttribute('data-y')); });
 document.body.appendChild(o);
 });
 }
 if(typeof bpAddSaveLayer === 'function') bpAddSaveLayer(20, async function(next){
 if(!editingOrderId && cart.size){
 var info = null; try{ info = await yesterdayInfo(); }catch(e){ warn(e); }
 if(info){ var ch = await askYesterday(info); if(ch === 'x') return null; if(ch === 'y') window.__bpOrderTs = info.ts; }
 }
 var r; try{ r = await next(); }finally{ window.__bpOrderTs = null; }
 if(r && String(r).indexOf('OFF-') !== 0){ try{ markMine(r); }catch(e){} }
 if(cfg().stockOn) setTimeout(function(){ reconcile(true); }, 400);
 return r;
 });
 else console.error('[bp] bpAddSaveLayer mancante: ordine di ieri / marcatura non attivi');

 window.bpV38 = {edit: function(id){ openR(); if(R.view) openEdit(id); }, recipe: function(m, size){ var rc = recipes()[rkey(m.id, size)], l = rc && rc.lines || []; if(!l.length) return null; var b = B(), c = {}; try{ c = b && b.unitCosts ? b.unitCosts(todayStr()) : {}; }catch(e){} return Object.assign(costOf(m, size, l, c), {lines: l.map(function(x){ return {l: x, inv: x.inv ? invById(x.inv) : null}; })}); }, open: openR, reconcile: reconcile, report: report, usageFor: usageFor, sql: SQL38};
})();

/* --- script --- */

try{
