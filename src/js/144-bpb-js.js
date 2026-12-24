
/* ===== v112 · "Dopo forno" 🌿: ingredienti aggiunti dopo la cottura ===== */
(function(){
 'use strict';
 var KEY = 'bp_postbake_v1', DEF = ['Speck', 'Bresaola', 'Grana', 'Rucola', 'Pomodorini', 'Bufala', 'Patatine'];
 function fold(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
 function list(){ try{ var a = JSON.parse(localStorage.getItem(KEY) || 'null'); if(Array.isArray(a) && a.length) return a; }catch(e){} return DEF.slice(); }
 var memo = {k: '', rx: []};
 function rxs(){ var l = list(), k = l.join('|'); if(memo.k !== k){ memo = {k: k, rx: l.map(function(x){ var f = fold(x); if(f.length >= 7) f = f.slice(0, -1); return f ? new RegExp('(^| )' + f) : null; }).filter(Boolean)}; } return memo.rx; }
 /* b38.185: «patate» sulla pizza (es. Patatosa) = patatine: va in DOPO FORNO come le altre */
 function pt(x){ return fold(x) === 'patate' ? 'Patatine' : x; }
 function is(n){ var f = fold(pt(n)); return !!f && rxs().some(function(r){ return r.test(f); }); }
 /* b38.464: il cliente decide lui. «X fuori cottura» = dopo il forno, «X in cottura» = prima del forno: vince sulla lista fissa, in tutte e due le direzioni. Usata anche da bpPreFo. */
 var MK = /^\s*(?:\+\s*)?(.+?)\s+(in|fuori)\s+cottura\s*$/i;
 window.bpFornoPick = function(l, w, test, one){
  var f = {'in': {}, fuori: {}}, me = w === 'pre' ? f['in'] : f.fuori, no = w === 'pre' ? f.fuori : f['in'], o = [];
  l.forEach(function(x){ var m = MK.exec(x); if(m) f[m[2].toLowerCase()][fold(pt(m[1]))] = m[1]; });
  l.forEach(function(x){ if(MK.test(x)) return; var k = fold(pt(x)); if(me[k] || (!no[k] && test(x))) o.push(one ? one(x) : x); });
  Object.keys(me).forEach(function(k){ if(!o.some(function(x){ return fold(pt(x)) === k; })) o.push(me[k]); });
  return o;
 };
 function uniq(a){ var s = {}; return a.filter(function(x){ var k = fold(x); if(!k || s[k]) return false; return s[k] = 1; }); }


 /* v120 · solo PIZZE (normale, maxi, a gusti/calzone): panini, piadine, kebab, fritti ecc. si preparano in cucina, non "prima/dopo forno" */
 function isPz(name, prod, cat){
  try{ if(bpGustiInfo(name)) return true; }catch(e){}
  var p = prod || null; if(!p){ try{ p = bpRcFindProd(splitPMR(name).baseName); }catch(e){} }
  try{ if(p) return getProductKind(p) === 'pizza'; }catch(e){}
  try{ return getProductKind({category: cat || '', name: String(name || '')}) === 'pizza'; }catch(e){ return false; }
 }
 /* v119 · pizza a gusti (metà metà / 2-3-4 gusti): ogni parte ha i suoi ingredienti, senza/extra per parte */
 function gl(g, orem, oadd){
  var R = (orem || []).map(fold), per = [];
  g.parts.forEach(function(nm, i){
   var pd = null; try{ pd = bpRcFindProd(nm); }catch(e){}
   var base = pd ? parseIngredients(pd.description || '').map(pt) : [], rem = R.map(pt).map(fold), add = (oadd || []).map(pt);
   ((g.mods && g.mods[i]) || []).forEach(function(t){ t = String(t).trim(); if(/^senza\s+/i.test(t)) rem.push(fold(pt(t.replace(/^senza\s+/i, '')))); else if(t.charAt(0) === '+' || MK.test(t)) add.push(pt(t.replace(/^\+\s*/, ''))); });
   per.push(uniq(window.bpFornoPick(base.filter(function(x){ return rem.indexOf(fold(x)) < 0; }).concat(add), 'post', is)));
  });
  var out = [], seen = {}, u = (g.unit === 'METÀ') ? 'metà ' : 'gusto ';
  per.forEach(function(l){ l.forEach(function(x){ var k = fold(x); if(seen[k]) return; seen[k] = 1;
   var idx = []; per.forEach(function(p, j){ if(p.some(function(y){ return fold(y) === k; })) idx.push(j + 1); });
   out.push(idx.length === per.length ? x : x + ' (' + u + idx.join('+') + ')'); }); });
  return out;
 }
 function dn(baseName){ var g = null; try{ g = bpGustiInfo(baseName); }catch(e){} return g ? (g.label + ': ' + g.parts.join(' / ')) : baseName; }
 /* Menu: le Patatine del menu sono fritte e vanno nel cestino, MAI "dopo forno" */
 function isMenuNm(name, cat){ return /^men[uù]\b/i.test(String(name || '').trim()) || /men[uù]/i.test(String(cat || '')); }
 function mb(l, name, cat){ return isMenuNm(name, cat) ? l.filter(function(x){ return !/^patatin/.test(fold(x)); }) : l; }
 function ofCart(it){ if(!isPz(it.name, null, it.category)) return []; var gI = null; try{ gI = bpGustiInfo(it.name); }catch(e){} if(gI) return gl(gI, it.removedIngs, it.addedIngs); var rem = (it.removedIngs || []).map(pt).map(fold); return uniq(window.bpFornoPick(mb(parseIngredients(it.baseDesc || '').map(pt), it.name, it.category).filter(function(x){ return rem.indexOf(fold(x)) < 0; }).concat((it.addedIngs || []).map(pt)), 'post', is)); }
 function ofOrderItem(i){
  var pr = splitPMR(i.product_name), base = [], rem = [], add = [], pd = null;
  try{ pd = bpRcFindProd(pr.baseName); }catch(e){}
  if(!isPz(i.product_name, pd)) return [];
  if(pd) base = mb(parseIngredients(pd.description || '').map(pt), pr.baseName, pd.category);
  var isM = false; try{ isM = !!(window.bpIsMenu && bpIsMenu(pr)); }catch(e){} var skipP = isM ? 1 : 0; /* Menu: la Patatine del menu va nel cestino a parte, NON dopo forno; solo una 2a Patatine (aggiunta sulla pizza) conta */
  pr.mods.forEach(function(m){ m = String(m).trim(); if(/^nota:/i.test(m)) return; if(skipP > 0 && fold(m.replace(/^\+\s*/, '')) === 'patatine'){ skipP--; return; } if(/^senza\s+/i.test(m)) rem.push(fold(pt(m.replace(/^senza\s+/i, '')))); else add.push(pt(m.replace(/^\+\s*/, ''))); });
  var gI = null; try{ gI = bpGustiInfo(pr.baseName); }catch(e){} if(gI) return gl(gI, rem, add);
  return uniq(window.bpFornoPick(base.filter(function(x){ return rem.indexOf(fold(x)) < 0; }).concat(add), 'post', is));
 }
 function badge(p){ try{ var l = mb(parseIngredients(p.description || ''), p.name, p.category).filter(is); return l.length ? '<span class="pb-b" title="Dopo forno: ' + esc(l.join(', ')) + '"><span class="pp-t">🌿 DOPO</span><span class="pp-a">بعد الفرن</span></span>' : ''; }catch(e){ return ''; } }
 function ticket(items, small){
  var rows = []; try{ (items || []).forEach(function(i){ if(bpIsSvc(i.product_name)) return; var l = ofOrderItem(i); if(l.length) rows.push('<div>' + i.quantity + '× ' + esc(dn(splitProductAndMods(i.product_name).baseName)) + ' ← ' + esc(l.join(' + ')) + '</div>'); }); }catch(e){}
  return rows.length ? '<div class="pb-tk' + (small ? ' sm' : '') + '"><h4>🌿 DOPO FORNO · بعد الفرن</h4>' + rows.join('') + '</div>' : '';
 }
 function pbCart(){
  var rows = document.querySelectorAll('#cart .cartrow'), its = Array.from(cart.values());
  rows.forEach(function(r, i){
   var it = its[i]; if(!it) return;
   r.querySelectorAll('.p-ing-pill,.pill.st-pronto').forEach(function(x){ if(is(x.textContent.replace('➕', ''))) x.classList.add('pb'); });
   var l = ofCart(it), host = r.firstElementChild; if(!l.length || !host) return;
   var d = document.createElement('div'); d.className = 'pb-line'; d.textContent = '🌿 DOPO FORNO · ' + l.join(' + ');
   var m = host.querySelector('.muted'); if(m) m.after(d); else host.appendChild(d);
  });
 }
 bpCartAfter(function(){  try{ pbCart(); }catch(e){} });
 setInterval(function(){ var R=document.getElementById('ssRoot'); if(!R) return; R.querySelectorAll('.ss-ch[data-e]:not([data-pb]),.ss-ch[data-r]:not([data-pb])').forEach(function(c){ c.setAttribute('data-pb', '1'); if(is(c.getAttribute('data-e') || c.getAttribute('data-r'))) c.classList.add('pb'); }); }, 400);
 function edit(){
  var mg = false; try{ mg = BP_ROLE === 'manager'; }catch(e){}
  if(!mg){ try{ bpFlash('🌿 تعديل القائمة للمدير فقط · Solo responsabile', true); }catch(e){} return; }
  var o = document.createElement('div'); o.id = 'pbEd';
  o.innerHTML = '<div><b>🌿 Dopo forno · الأصناف التي تُضاف بعد الفرن</b><small>واحد في كل سطر · uno per riga</small><textarea>' + esc(list().join('\n')) + '</textarea><div class="r"><button type="button" data-d class="secondary">↺ Default</button><button type="button" data-x class="secondary">✕</button><button type="button" data-s class="green">✔ Salva</button></div></div>';
  document.body.appendChild(o);
  o.onclick = function(e){
   var t = e.target, ta = o.querySelector('textarea');
   if(t.closest('[data-d]')) ta.value = DEF.join('\n');
   else if(t.closest('[data-s]')){ var a = ta.value.split('\n').map(function(x){ return x.trim(); }).filter(Boolean); try{ localStorage.setItem(KEY, JSON.stringify(a)); }catch(_){} o.remove(); try{ renderCart(); if(window.bpPBRefresh) bpPBRefresh(); }catch(_){} try{ bpFlash('🌿 اتحفظت · ' + a.length); }catch(_){} }
   else if(t.closest('[data-x]') || t === o) o.remove();
  };
 }
 setInterval(function(){ var lab = document.querySelector('#bpMenu .bpm-search'); if(lab && !document.getElementById('bpmPbBtn')){ var b = document.createElement('button'); b.type = 'button'; b.id = 'bpmPbBtn'; b.className = 'bpm-x'; b.title = 'Dopo forno · بعد الفرن'; b.textContent = '🌿'; b.onclick = function(e){ e.preventDefault(); edit(); }; lab.appendChild(b); } }, 900);
 function short(x){ return String(x).toUpperCase().replace(/^MOZZ(?:ARELLA)? DI /, '').replace(/^PROSCIUTTO /, '').trim(); }
 function groups(items){
  var g = {}, order = [];
  (items || []).forEach(function(i){ try{
   if(bpIsSvc(i.product_name)) return; var l = ofOrderItem(i); if(!l.length) return;
   var k = l.map(fold).sort().join('|'); if(!g[k]){ g[k] = {l: l.map(short), n: {}, o: [], fr: 0}; order.push(k); }
   if(/patatin/.test(k)){ var fq = 0; try{ fq = window.bpPizzaFries(i) || 0; }catch(_){} g[k].fr += fq || Number(i.quantity || 1); }
   var nm = dn(splitProductAndMods(i.product_name).baseName); if(!g[k].n[nm]){ g[k].n[nm] = 0; g[k].o.push(nm); } g[k].n[nm] += Number(i.quantity || 1);
  }catch(e){} });
  return order.map(function(k){ var x = g[k]; return {l: x.l, fr: x.fr, n: x.o.map(function(nm){ return {q: x.n[nm], n: nm}; })}; });
 }
 function receipt(items){
  var G = groups(items); if(!G.length) return '';
  return '<div class="pb-rc"><div class="pb-rc-h">🌿 DOPO FORNO · بعد الفرن</div>' + G.map(function(g){ return '<div class="pb-rc-r">' + g.n.map(function(x){ return '<b>' + x.q + '×</b> ' + esc(x.n); }).join(', ') + '<span>＋ ' + esc(g.l.join(' · ')) + '</span></div>'; }).join('') + '</div>';
 }
 window.bpPB = {groups: groups, receipt: receipt, is: is, list: list, badge: badge, ticket: ticket, ofCart: ofCart, ofOrderItem: ofOrderItem, edit: edit};
})();
