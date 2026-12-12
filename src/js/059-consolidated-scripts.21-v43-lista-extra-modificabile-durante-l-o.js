/* ===================== v43 · Lista Extra modificabile durante l'ordine ===================== */
(function(){
 if(window.__bpV43) return; window.__bpV43 = 1;
 function warn(e){ try{ bpWarn(e); }catch(_){ console.warn('[v43]', e); } }
 var KEY = 'bp_ext_layout_v1';
 function load(){ var c = null; try{ c = JSON.parse(localStorage.getItem(KEY) || 'null'); }catch(e){} c = c || {}; return Object.assign({hide: {}, order: {}, alias: {}, glabel: {}, add: [], move: {}, price: {}}, c); }
 var L = load();
 function save(){
  var mg = window.bpIsMgrRole ? window.bpIsMgrRole() : true;
  if(!mg){ try{ if(window.bpFlash) window.bpFlash('🔒 الترتيب للمدير بس · Solo il responsabile'); }catch(e){} window.bpLayoutReload(); return; }
  try{ L._u = Date.now(); localStorage.setItem(KEY, JSON.stringify(L)); }catch(e){} rebuild(); try{ if(window.bpQkPush) window.bpQkPush(); }catch(e){}
}
  window.bpLayoutReload = function(){ try{ L = load(); rebuild(); }catch(e){ warn(e); } };
 window.bpIngOrig = function(n){ return origOf(n); };
 window.bpIngOrderSet = function(key, names){ if(window.bpLayoutApi && window.bpLayoutApi.setIng(key, names.map(origOf))){ delete L.order[key]; save(); return true; } return false; };
 var rev = {};
 function rebuild(){ rev = {}; Object.keys(L.alias).forEach(function(k){ var a = L.alias[k]; if(a && a.a) rev[ingNorm(a.a)] = a.o; }); }
 rebuild();
 function origOf(n){ return rev[ingNorm(n)] || n; }
 function addEntry(orig){ var k = ingNorm(orig); return L.add.filter(function(x){ return ingNorm(x.n) === k; })[0] || null; }
 function disp(orig){ var a = L.alias[ingNorm(orig)]; return a && a.a ? a.a : orig; }

 var _ip = ingPrice, _ig = ingGroup, _is = ingSections;
 if(typeof bpAddKnownIngLayer === 'function') bpAddKnownIngLayer(20, function(next){
 var l = next().slice(), sn = {}; l.forEach(function(x){ sn[ingNorm(x)] = 1; });
 L.add.forEach(function(x){ if(!sn[ingNorm(x.n)]){ sn[ingNorm(x.n)] = 1; l.push(x.n); } });
 return l;
 });
 else console.error('[bp] bpAddKnownIngLayer mancante: aggiunte del layout non attive');
 ingGroup = function(i){
 var o = origOf(i), k = ingNorm(o), mv = L.move[k], ad = addEntry(o);
 if(mv && PKG_LABEL[mv]) return mv;
 if(ad && ad.g && PKG_LABEL[ad.g]) return ad.g;
 return _ig(o);
 };
 ingPrice = function(i){
 var o = origOf(i), ad = addEntry(o), pk = L.price && L.price[ingNorm(o)];
 if(pk != null && pk !== '' && !isNaN(Number(pk))) return Number(pk);
 if(ad && ad.p != null && ad.p !== '') return Number(ad.p);
 return _ip(o);
 };
 ingSections = function(kind, all){
 var all2 = (all || []).filter(function(x){ return !L.hide[ingNorm(x)]; });
 var secs = _is.call(this, kind, all2);
 return secs.map(function(s){
 var items = s.items.slice(), o = L.order[s.key];
 if(o && o.length){
 var base = items.slice();
 items.sort(function(a, b){
 var ia = o.indexOf(ingNorm(a)), ib = o.indexOf(ingNorm(b));
 if(ia < 0 && ib < 0) return base.indexOf(a) - base.indexOf(b);
 if(ia < 0) return 1; if(ib < 0) return -1; return ia - ib;
 });
 }
 return Object.assign({}, s, {short: L.glabel[s.key] || s.short, items: items.map(disp)});
 });
 };

 /* ---------- editor ---------- */
 var cur = {g: null, kind: 'pizza'};
 function curSec(){ var secs = ingSections(cur.kind, ingUnique(getAllKnownIngredients())); return secs.filter(function(s){ return s.key === cur.g; })[0] || null; }
 function redrawPickers(){
 try{ var r = el('ssRoot'); if(r && !r.classList.contains('hidden')) ssRedrawTop(); }catch(e){ warn(e); }
 try{ if(window.__pkRedrawAll) window.__pkRedrawAll(); }catch(e){ warn(e); }
 }
 function css(){
 if(el('bpXeCss')) return; var st = document.createElement('style'); st.id = 'bpXeCss';
 st.textContent = '#bpXe{position:fixed;inset:0;z-index:100001;background:rgba(16,24,40,.55);display:none;align-items:flex-end;justify-content:center}#bpXe.show{display:flex}' +
 '#bpXe .sh{background:#fff;color:#101828;width:100%;max-width:600px;max-height:90vh;overflow:auto;border-radius:18px 18px 0 0;padding:14px}' +
 '#bpXe .r{display:flex;align-items:center;gap:5px;padding:7px 0;border-bottom:1px solid #eaecf0}#bpXe .r .n{flex:1;font-weight:800;min-width:0;overflow-wrap:anywhere}' +
 '#bpXe button{padding:9px 11px;touch-action:manipulation;font-size:15px}body.dark-mode #bpXe .sh{background:#1e293b;color:#f8fafc}body.dark-mode #bpXe .r{border-color:#334155}';
 document.head.appendChild(st);
 }
 function groupsList(){ return Object.keys(PKG_LABEL).map(function(g){ return [g, L.glabel[g] || PKG_LABEL[g]]; }); }
 function draw(){
 var s = el('bpXe'); if(!s) return; var sec = curSec();
 var h = '<div class="sh"><div style="display:flex;gap:8px;align-items:center"><b style="flex:1;font-size:17px">✏️ ' + esc(L.glabel[cur.g] || PKG_LABEL[cur.g] || cur.g) + '</b><button type="button" class="secondary" data-x="rgrp">✏️ Rinomina lista</button><button type="button" class="secondary" data-x="close">✖</button></div>' +
 '<div class="muted" style="margin:6px 0">↑↓ ordine · ✏️ nome · € prezzo · 📂 sposta in altra lista · 🗑️ elimina · I prezzi seguono la lista (o il prezzo che imposti)</div>';
 var items = sec ? sec.items : [];
 if(!items.length) h += '<p class="muted">Lista vuota.</p>';
 items.forEach(function(n, i){
 var pr = ingPrice(n), mine = !!addEntry(origOf(n));
 h += '<div class="r"><span class="n">' + esc(n) + ' <small class="muted">' + (pr > 0 ? '+' + euro(pr) : 'gratis') + (mine ? ' · mia' : '') + '</small></span>' +
 '<button type="button" class="secondary" data-x="up" data-i="' + i + '">↑</button><button type="button" class="secondary" data-x="dn" data-i="' + i + '">↓</button>' +
 '<button type="button" class="secondary" data-x="ren" data-i="' + i + '">✏️</button><button type="button" class="secondary" data-x="prc" data-i="' + i + '">€</button><button type="button" class="secondary" data-x="mv" data-i="' + i + '">📂</button>' +
 '<button type="button" class="secondary" style="color:#b42318" data-x="del" data-i="' + i + '">🗑️</button></div>';
 });
 h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="green" data-x="add">＋ Aggiungi extra</button><button type="button" class="secondary" data-x="rst">↺ Ripristina tutto</button></div>';
 var hid = Object.keys(L.hide);
 if(hid.length){
 h += '<div style="margin-top:12px;font-weight:800">🙈 Nascosti</div>';
 hid.forEach(function(k){ h += '<div class="r"><span class="n">' + esc(L.hide[k] === 1 ? k : L.hide[k]) + '</span><button type="button" class="secondary" data-x="show" data-k="' + esc(k) + '">↩ Ripristina</button></div>'; });
 }
 s.innerHTML = h + '</div>';
 }
 function order(sec){ return sec.items.map(function(n){ return ingNorm(origOf(n)); }); }
 function open(g, kind){
 css(); cur.g = g; cur.kind = kind || 'pizza';
 var s = el('bpXe');
 if(!s){
 s = document.createElement('div'); s.id = 'bpXe'; s.className = 'no-print'; document.body.appendChild(s);
 s.addEventListener('click', function(e){
 if(e.target === s){ s.classList.remove('show'); redrawPickers(); return; }
 var b = e.target.closest('[data-x]'); if(!b) return;
 var x = b.getAttribute('data-x'), i = Number(b.getAttribute('data-i')), sec = curSec(), items = sec ? sec.items : [], name = items[i];
 if(x === 'close'){ s.classList.remove('show'); redrawPickers(); return; }
 if(x === 'up' && i > 0){ var o = order(sec); o.splice(i - 1, 0, o.splice(i, 1)[0]); L.order[cur.g] = o; }
 else if(x === 'dn' && i < items.length - 1){ var o2 = order(sec); o2.splice(i + 1, 0, o2.splice(i, 1)[0]); L.order[cur.g] = o2; }
 else if(x === 'ren'){
 var v = prompt('Nuovo nome (vuoto = nome originale):', name); if(v === null) return; v = v.trim();
 var orig = origOf(name), k = ingNorm(orig);
 if(!v || ingNorm(v) === k){ delete L.alias[k]; }
 else {
 var dup = getAllKnownIngredients().some(function(z){ return ingNorm(z) === ingNorm(v) && ingNorm(z) !== k; }) || Object.keys(rev).indexOf(ingNorm(v)) >= 0 && rev[ingNorm(v)] !== orig;
 if(dup){ alert('Esiste già un extra con questo nome.'); return; }
 L.alias[k] = {o: orig, a: v};
 }
 }
 else if(x === 'prc'){
 var o3 = origOf(name), k3 = ingNorm(o3); L.price = L.price || {};
 var pr0 = ingPrice(name), pin = prompt('Prezzo di «' + name + '» in €\n0 = gratis · vuoto = prezzo della lista', String(pr0).replace('.', ','));
 if(pin === null) return; pin = pin.trim();
 if(pin === ''){ delete L.price[k3]; }
 else { var pn = Number(pin.replace(',', '.')); if(isNaN(pn) || pn < 0){ alert('Prezzo non valido.'); return; } L.price[k3] = Math.round(pn * 100) / 100; }
 }
 else if(x === 'mv'){
 var gl = groupsList(), msg = gl.map(function(p, j){ return (j + 1) + ') ' + p[1]; }).join('\n');
 var pick = prompt('Sposta «' + name + '» in quale lista? Scrivi il numero:\n' + msg); var idx = Number(pick) - 1;
 if(!(idx >= 0 && idx < gl.length)) return; L.move[ingNorm(origOf(name))] = gl[idx][0];
 var ad = addEntry(origOf(name)); if(ad) ad.g = gl[idx][0];
 }
 else if(x === 'del'){
 var orig2 = origOf(name), k2 = ingNorm(orig2), ad2 = addEntry(orig2);
 if(!confirm('Eliminare «' + name + '» dalla lista?' + (ad2 ? '' : '\n(sarà nascosto, puoi ripristinarlo)'))) return;
 if(ad2){ L.add = L.add.filter(function(z){ return z !== ad2; }); delete L.alias[k2]; delete L.move[k2]; }
 else L.hide[k2] = orig2;
 }
 else if(x === 'show'){ delete L.hide[b.getAttribute('data-k')]; }
 else if(x === 'add'){
 var nn = prompt('Nome del nuovo extra (es. Bacon):'); if(!nn || !nn.trim()) return; nn = nn.trim();
 if(getAllKnownIngredients().some(function(z){ return ingNorm(z) === ingNorm(nn); }) || rev[ingNorm(nn)]){ alert('Esiste già.'); return; }
 var pp = prompt('Prezzo € (vuoto = prezzo della lista):', ''), pv = (pp === null || pp.trim() === '') ? null : Number(String(pp).replace(',', '.'));
 L.add.push({n: nn, g: cur.g, p: (pv != null && !isNaN(pv)) ? pv : null});
 var sc = curSec(); L.order[cur.g] = (sc ? order(sc) : []).concat([ingNorm(nn)]);
 }
 else if(x === 'rgrp'){
 var cu = L.glabel[cur.g] || PKG_LABEL[cur.g] || cur.g, nl = prompt('Nuovo nome lista (puoi mettere emoji):', cu);
 if(nl === null) return; nl = nl.trim(); if(!nl || nl === PKG_LABEL[cur.g]) delete L.glabel[cur.g]; else L.glabel[cur.g] = nl;
 }
 else if(x === 'rst'){ if(!confirm('Ripristinare TUTTE le modifiche alle liste extra su questo dispositivo?')) return; L = {hide: {}, order: {}, alias: {}, glabel: {}, add: [], move: {}, price: {}}; }
 save(); draw(); redrawPickers();
 });
 }
 draw(); s.classList.add('show');
 }
 window.bpExtraListEdit = open;
 document.addEventListener('click', function(e){
 var b = e.target.closest && e.target.closest('[data-xedit]');
 if(b){ e.preventDefault(); e.stopPropagation(); open(b.getAttribute('data-xedit'), b.getAttribute('data-xkind') || 'pizza'); }
 }, true);
})();

}catch(e){ console.error("[bp] v43", e); }

/* --- script --- */

try{
/* ===================== v44 · Pizza metà metà / a gusti: scontrino compatto e leggibile ===================== */
(function(){
 if(window.__bpV44) return; window.__bpV44 = 1;
 var css = document.createElement('style'); css.id = 'bpV44Css';
 css.textContent =
 /* comanda / ricevuta: blocco compatto con barra laterale, niente riquadro/sfondo */
 '.receipt-card .gx{border:0;border-left:3px solid #000;border-radius:0;background:#fff;padding:1px 0 1px 7px;margin:3px 0 2px;font-size:12px;line-height:1.2}' +
 '.receipt-card .gx-h{display:flex;align-items:center;gap:5px;font-size:10.5px;font-weight:900;letter-spacing:.08em;margin:0 0 2px}' +
 '.receipt-card .gx-pie{width:13px;height:13px;border-width:1.5px}' +
 '.receipt-card .gx-p{display:flex;align-items:flex-start;gap:6px;padding:1px 0}' +
 '.receipt-card .gx-f{flex:none;display:inline-flex;align-items:center;justify-content:center;width:19px;height:19px;min-width:19px;border:1.5px solid #000;border-radius:50%;font-size:12px;font-weight:900;line-height:1}' +
 '.receipt-card .gx-n{font-size:14.5px;font-weight:900;line-height:1.15}' +
 '.receipt-card .gx-n em{display:none}' +
 '.receipt-card .gx small{display:block;font-size:10.5px;font-weight:700;opacity:1;margin-top:1px;line-height:1.15}' +
 '.receipt-card .gx-sep{display:flex;align-items:center;gap:5px;margin:1px 0 1px 25px}' +
 '.receipt-card .gx-sep i{flex:1;border-top:1px dashed #000}.receipt-card .gx-sep b{font-size:10px;line-height:1;font-weight:900}' +
 '@media print{body.bp23-kitchen-print .receipt-card .gx{font-size:13px}body.bp23-kitchen-print .receipt-card .gx-n{font-size:16px}body.bp23-kitchen-print .receipt-card .gx-f{width:21px;height:21px;font-size:13px}body.bp23-kitchen-print .receipt-card .gx small{font-size:11px}}';
 document.head.appendChild(css);
})();

}catch(e){ console.error("[bp] v44", e); }

/* --- script --- */

try{
/* ===================== v45 · Pizza a gusti: ogni parte è una pizza normale (Senza / Extra per parte) ===================== */
(function(){
 if(window.__bpV45) return; window.__bpV45 = 1;
 var css = document.createElement('style');
 css.textContent =
 '#bpXe,#bpQkSheet{z-index:2147483400!important}' +
 '.bp36-modrow{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:-2px 0 8px 12px}.bp36-modsum{font-size:12.5px;font-weight:800}' +
 '.gx-m{display:block;font-size:.8em;font-weight:900;line-height:1.2}.gx-m.rm{color:#b42318}.gx-m.ex{color:#16794b}' +
 '.receipt-card .gx-m{font-size:11.5px;font-weight:900;line-height:1.2}';
 document.head.appendChild(css);

 /* "Pizza metà metà: ½ Margherita [senza cipolla, +funghi] / ½ Diavola" */
 bpGustiInfo = function(baseName){
 var m = String(baseName || '').match(/^Pizza\s+(metà metà|\d\s*gusti):\s*(.+)$/i);
 if(!m) return null;
 var parts = [], mods = [];
 var __N2 = /metà/i.test(m[1]) ? 2 : (parseInt(m[1], 10) || 4);
 m[2].split(/\s+\/\s+|\s+\+\s+/).forEach(function(raw0){
 var __k = window.bpExpandGusti(raw0, __N2), raw = raw0.replace(/^[½⅓¼⅔¾]\s*/, '').trim(); if(!raw) return;
 var mm = raw.match(/^(.*?)\s*\[(.*)\]\s*$/), nm = mm ? mm[1].trim() : raw;
 if(!nm) return;
 for(var __q = 0; __q < __k; __q++){ parts.push(nm); mods.push(mm ? mm[2].split(',').map(function(x){ return x.trim(); }).filter(Boolean) : []); }
 });
 if(parts.length < 2) return null;
 return {label: m[1].toUpperCase(), parts: parts, mods: mods, unit: /metà/i.test(m[1]) ? 'METÀ' : 'GUSTO'};
 };
})();

}catch(e){ console.error("[bp] v45", e); }

/* --- bp-v52 --- */

try{(function(){
if(window.__bpV52)return;window.__bpV52=1;
var $=function(s,r){return(r||document).querySelector(s)};
function W(e){try{bpWarn(e)}catch(_){}}
function S(f){try{return f()}catch(e){W(e)}}
function vib(p){try{navigator.vibrate&&navigator.vibrate(p||12)}catch(e){}}
var NC=new Map();
function N(s){var k=String(s||''),v=NC.get(k);if(v===undefined){v=k.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\u0600-\u06ff\s]/g,' ').replace(/\s+/g,' ').trim();if(NC.size>3000)NC.clear();NC.set(k,v)}return v}
function D(s){return String(s||'').replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)})}
function base(n){return splitProductAndMods(n).baseName}
function off(){return allMenu.filter(function(p){return p.active===false})}
function toast(m,bad){try{ssToast(m,bad)}catch(e){S(function(){setMsg('orderMsg',m,bad?'error':'success')})}}
function pad(n){return(n<10?'0':'')+n}
function food(items){return(items||[]).filter(function(i){return!bpIsSvc(i.product_name)})}
function chip(c,h){return'<span class="b52-c '+c+'">'+h+'</span>'}

var css=document.createElement('style');css.textContent=
'#bp52Bar{display:flex;flex-direction:column;gap:8px;margin:0 0 12px}.b52-line{display:flex;gap:6px}.b52-line input{flex:1;min-height:52px;font-size:calc(var(--fs,16px)*1.05);font-weight:800;border:2px solid #84caff;border-radius:14px;padding:0 14px}.b52-line button{min-width:56px;border-radius:14px;font-size:22px;font-weight:900}'+
'.b52-msg{display:flex;flex-wrap:wrap;gap:5px}.b52-msg:empty{display:none}.b52-c{border-radius:99px;padding:3px 10px;font-size:13px;font-weight:800;background:#ecfdf3;color:#067647;border:1px solid #abefc6}.b52-c.warn{background:#fffaeb;color:#b54708;border-color:#fedf89}.b52-c.bad{background:#fef3f2;color:#b42318;border-color:#fecdca}'+
'.b52-hd{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px}.b52-hd button{background:#fee4e2;color:#b42318;border:1px solid #fecdca;font-weight:900;border-radius:10px;padding:6px 10px}'+
'.b52-sells{display:flex;gap:8px;overflow-x:auto;padding:2px 0 4px;-webkit-overflow-scrolling:touch}.b52-s{flex:0 0 auto;display:flex;position:relative;border:2px solid #d0d5dd;border-radius:14px;background:#fff;overflow:hidden}.b52-s.has{border-color:#16794b;background:#ecfdf3}'+
'.b52-s .m{border:0;background:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-width:92px;min-height:62px;padding:4px 8px;color:#101828;font-weight:850}.b52-s .m b{font-size:13px;max-width:110px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.b52-s .m i{font-style:normal;font-size:12px;color:#16794b}'+
'.b52-s .k{display:flex;flex-direction:column;border-inline-start:1px solid #e4e7ec}.b52-s .k button{flex:1;border:0;background:#f2f4f7;min-width:38px;font-weight:900;font-size:12px;padding:0 6px;color:#344054}.b52-s em{position:absolute;top:0;inset-inline-start:0;background:#16794b;color:#fff;border-radius:0 0 10px 0;padding:0 7px;font-style:normal;font-weight:900;font-size:12px}'+
'#b52Cust{border:2px solid #abefc6;background:#f6fef9;border-radius:14px;padding:10px;margin:0 0 10px;display:none;flex-direction:column;gap:7px}#b52Cust .r{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:13px}#b52Cust button{border-radius:10px;font-weight:850;padding:7px 11px;font-size:13px;background:#5925dc;color:#fff;border:0}#b52Cust button.f{background:#fff;color:#5925dc;border:1.5px solid #d6bbfb}#b52Cust button.off{background:#fef3f2;color:#b42318;border-color:#fecdca}'+
'body.b52-cu #customerLastOrderBanner{display:none!important}#b52Time{margin:6px 0;font-size:13.5px;font-weight:800;display:flex;flex-wrap:wrap;gap:8px;align-items:center}#b52Time:empty{display:none}#b52Time button{background:#175cd3;color:#fff;border:0;border-radius:10px;padding:6px 12px;font-weight:900}'+
'.b52-ov{position:fixed;inset:0;background:#0009;z-index:2147483300;display:none;align-items:flex-end;justify-content:center}.b52-sh{background:#fff;width:100%;max-width:560px;max-height:88vh;border-radius:18px 18px 0 0;display:flex;flex-direction:column;padding:12px;gap:8px}.b52-sh-h{display:flex;justify-content:space-between;align-items:center}.b52-sh input{min-height:46px;border-radius:12px;border:2px solid #d0d5dd;padding:0 12px;font-size:16px}'+
'.b52-l{overflow:auto;display:grid;gap:6px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}.b52-l button{min-height:48px;border-radius:12px;border:2px solid #abefc6;background:#ecfdf3;font-weight:850;text-align:start;padding:6px 10px;color:#067647}.b52-l button.off{border-color:#fda29b;background:#fef3f2;color:#b42318}'+
'body.dark-mode .b52-s,body.dark-mode .b52-sh,body.dark-mode #b52Cust{background:#131c2e;color:#e5e7eb}body.dark-mode .b52-s .m{color:#e5e7eb}';
document.head.appendChild(css);

/* ---- storico vendite (30 gg) ---- */
function freq(){var f={},cut=Date.now()-30*864e5;orders.forEach(function(o){if(normStatus(o.status)==='Annullato')return;var t=o.created_at?new Date(o.created_at).getTime():0;if(t&&t<cut)return;food(itemsByOrder.get(o.id)).forEach(function(i){var b=N(base(i.product_name));f[b]=(f[b]||0)+Number(i.quantity||1)})});return f}
function alts(p){var f=freq();return getActiveMenu().filter(function(x){return x.category===p.category}).sort(function(a,b){return(f[N(b.name)]||0)-(f[N(a.name)]||0)}).slice(0,3).map(function(x){return x.name})}
function isOff(name){var n=N(base(name));return off().some(function(p){return N(p.name)===n})}

/* ---- 6) esauriti: avvisi ---- */
function warnOff(list){var u=[],seen={};list.forEach(function(p){if(!seen[p.id]){seen[p.id]=1;u.push(p)}});if(!u.length)return;
 var m='⛔ Non disponibile: '+u.map(function(p){var a=alts(p);return p.name+(a.length?' (alt: '+a.join(', ')+')':'')}).join(' · ');toast(m,true);S(function(){setVoiceMsg(m,'error')});vib([180,80,180])}
function offIn(text){var t=' '+N(D(text))+' ';return off().filter(function(p){var n=N(p.name).replace(/^(pizza|panino|piadina) /,'');return n.length>=3&&t.indexOf(' '+n)>=0})}
function cartOff(){var r=[];cart.forEach(function(it){var p=allMenu.filter(function(x){return String(x.id)===String(it.menu_id)})[0];if((p&&p.active===false)||(!p&&isOff(it.name)))r.push(it.name)});return r}
if(typeof bpAddSaveLayer==='function')bpAddSaveLayer(40,async function(next){var o=cartOff();if(o.length){setMsg('orderMsg','⛔ Esaurito: '+o.join(', ')+' — toglilo dal carrello','error');vib([180,80,180]);return null}return next()});else console.error('[bp] bpAddSaveLayer mancante: controllo articoli non disponibili non attivo');
var _aq=addQuick;addQuick=function(p){if(p&&p.active===false){toast('⛔ '+p.name+' non disponibile',true);return}return _aq.apply(this,arguments)};
var _ro=repeatOrderIntoCart;repeatOrderIntoCart=function(o,items,f){var bad=[];var ok=(items||[]).filter(function(i){if(!bpIsSvc(i.product_name)&&isOff(i.product_name)){bad.push(base(i.product_name));return false}return true});if(bad.length)toast('⛔ Non disponibile, saltato: '+bad.join(', '),true);return _ro.call(this,o,ok,f)};
if(typeof bpAddSpokenLayer==='function')bpAddSpokenLayer(30,function(t,a,next){S(function(){warnOff(offIn(t))});return next(t,a)});else console.error('[bp] bpAddSpokenLayer mancante: avviso esauriti (voce) non attivo');
var _gp=gemBuildPrompt;gemBuildPrompt=function(){var s=_gp.apply(this,arguments),o=off();return o.length?s+'\n\nPRODOTTI ESAURITI OGGI (non disponibili): '+o.map(function(p){return p.name}).join(', ')+'. Se il cliente ne chiede uno, riportalo in righe con il suo nome ESATTO come scritto qui.':s};
var _ae=applyExtractedOrderObject;applyExtractedOrderObject=function(parsed){S(function(){var hit=[];((parsed&&parsed.items)||[]).forEach(function(it){var nm=it.name||it.rawText||'',mi=gemMatchInfo(nm,getActiveMenu()),mo=gemMatchInfo(nm,off());if(mo.prod&&(!mi.prod||(!mi.sure&&mo.sure)))hit.push(mo.prod)});if(hit.length){parsed.__off=hit;warnOff(hit)}});return _ae.apply(this,arguments)};
var _gs=gemShowReview;gemShowReview=function(parsed){var r=_gs.apply(this,arguments);S(function(){var m=$('#gemReview');if(m&&parsed&&parsed.__off&&parsed.__off.length){var d=document.createElement('div');d.className='gem-warn red';d.innerHTML='⛔ Non disponibile: '+parsed.__off.map(function(p){return esc(p.name)}).join(', ');m.insertBefore(d,m.children[1]||null)}});return r};

/* esauriti: schermata di gestione */
function sync(){S(renderCategories);S(populateProductDropdown);S(renderCart);S(drawSheet);S(paint)}
async function setActive(p,val){var prev=p.active;p.active=val;sync();
 try{if(!sb)throw new Error('offline');var r=await sb.from('menu').update({active:val}).eq('id',p.id);if(r.error)throw r.error}catch(e){p.active=prev;sync();alert('Errore: '+(e.message||e));return}
 if(!val&&cart.size&&cartOff().length)toast('⚠️ '+p.name+' è nel carrello: toglilo',true)}
function drawSheet(){var o=$('#b52Sheet');if(!o||o.style.display!=='flex')return;var q=N($('#b52Q').value),f=freq();
 var l=allMenu.filter(function(p){return!q||N(p.name+' '+(p.category||'')).indexOf(q)>=0}).sort(function(a,b){return((a.active===false?0:1)-(b.active===false?0:1))||((f[N(b.name)]||0)-(f[N(a.name)]||0))||a.name.localeCompare(b.name)});
 $('#b52L').innerHTML=l.map(function(p){var of=p.active===false;return'<button type="button" class="'+(of?'off':'')+'" data-id="'+esc(p.id)+'">'+(of?'⛔ ':'✅ ')+esc(p.name)+(of?'<br><small>ESAURITO · خلص</small>':'')+'</button>'}).join('')}
function openSheet(){var o=$('#b52Sheet');if(!o){o=document.createElement('div');o.id='b52Sheet';o.className='b52-ov';
 o.innerHTML='<div class="b52-sh"><div class="b52-sh-h"><b>⛔ Esauriti · الأصناف الخلصانة</b><button type="button" data-x>✕</button></div><input id="b52Q" type="search" placeholder="🔍 Cerca · ابحث" autocomplete="off"><div id="b52L" class="b52-l"></div><button type="button" data-all class="secondary">🔄 Riattiva tutti · رجّع الكل</button></div>';
 document.body.appendChild(o);$('#b52Q').oninput=drawSheet;
 o.onclick=function(e){var b=e.target.closest('button');if(e.target===o||(b&&b.hasAttribute('data-x'))){o.style.display='none';return}
 if(b&&b.hasAttribute('data-all')){var l=off();if(l.length&&confirm('Riattivare '+l.length+' prodotti?'))l.forEach(function(p){setActive(p,true)});return}
 if(b&&b.getAttribute('data-id')){var p=allMenu.filter(function(x){return String(x.id)===b.getAttribute('data-id')})[0];if(p){vib();setActive(p,p.active===false)}}}}
 o.style.display='flex';drawSheet()}

/* ---- 4) riga veloce ---- */
var NW={una:1,un:1,uno:1,due:2,tre:3,quattro:4,cinque:5,sei:6,sette:7,otto:8,nove:9,dieci:10};
function parseSeg(raw){var s=D(raw).toLowerCase().trim(),qty=1,m;
 if((m=s.match(/^(\d{1,2})(?!\d)\s*(?:x|×|pz)?\s*(\S.*)$/))){qty=+m[1];s=m[2]}
 else if((m=s.match(/^(una|un|uno|due|tre|quattro|cinque|sei|sette|otto|nove|dieci)\s+(\S.*)$/))){qty=NW[m[1]];s=m[2]}
 else if((m=s.match(/^(.+?)\s*(?:x|×)\s*(\d{1,2})$/))){qty=+m[2];s=m[1]}
 if(!qty||qty>30)return null;
 var size='Normale',rem=[],add=[],mode=null,nm=[];
 s=s.replace(/\b(maxi|xl|grande|famiglia)\b|ماكسي/g,function(){size='Maxi';return' '}).replace(/\bnormale\b/g,' ');
 s.split(/\s+/).forEach(function(t){if(!t)return;
 if(/^(senza|no|بدون)$/.test(t)){mode='r';return}
 if(/^(con|extra|piu|più|مع)$/.test(t)){mode='a';return}
 if(t.charAt(0)==='-'&&t.length>1){rem.push(t.slice(1));mode=null;return}
 if(t.charAt(0)==='+'&&t.length>1){add.push(t.slice(1));mode=null;return}
 if(mode==='r'){rem.push(t);mode=null}else if(mode==='a'){add.push(t);mode=null}else nm.push(t)});
 return{qty:qty,size:size,rem:rem,add:add,name:nm.join(' ')}}
function findProd(q){var G=/^(pizza|pizze|panino|piadina)$/;
 function run(strip){var qt=q.split(' ').filter(function(t){return t&&!(strip&&G.test(t))}),best=null,bs=-1e9,list=[];if(!qt.length)return null;
 allMenu.forEach(function(p){var full=N(p.name),pt=full.split(' ').filter(function(t){return t&&!(strip&&G.test(t))});if(!pt.length)return;
 if(!qt.every(function(t){return pt.some(function(u){return u.indexOf(t)===0})}))return;
 var sc=100-pt.length*5-full.length*.1+(qt.join(' ')===pt.join(' ')?200:0);list.push({p:p,full:full});if(sc>bs){bs=sc;best=p}});
 if(!best)return null;var bf=N(best.name);return{p:best,fz:list.some(function(c){return c.p.active!==false&&c.full.indexOf(bf)!==0&&c.p!==best})}}
 var r=run(false)||run(true);if(r)return r;
 var g=S(function(){return gemMatchInfo(q,allMenu)});return g&&g.prod?{p:g.prod,fz:true}:null}
function resIng(t,pool){var q=N(t),f=pool.filter(function(g){return N(g).indexOf(q)===0});if(!f.length)f=pool.filter(function(g){return N(g).indexOf(q)>=0});return f[0]||(q.length>2?t:'')}
function runLine(raw){var msg=$('#b52Msg');
 if(raw.length>80||/\b(via|viale|piazza|corso|tel|telefono|alle|ore|consegna|asporto|sono|nome)\b|\d{6,}/i.test(D(raw))){
 S(function(){extractCustomerAndDeliveryFromText(raw)});var f=processSpokenOrder(raw,false);
 msg.innerHTML=f?chip('','✓ Ordine letto · اتقرا'):chip('bad','❓ Non capito · مفهمتش');return f}
 var added=[],outs=[],bad=[];
 raw.split(/[,;\n]+|\s+\+\s+|\s+e\s+(?=(?:\d|una\b|un\b|uno\b|due\b|tre\b|quattro\b|cinque\b))/i).map(function(x){return x.trim()}).filter(Boolean).forEach(function(seg){
 var r=parseSeg(seg);if(!r||!r.name){bad.push(seg);return}
 var m=findProd(N(r.name));if(!m){bad.push(seg);return}
 var p=m.p;if(p.active===false){outs.push(p);return}
 var rp=S(function(){return ingUnique(parseIngredients(p.description))})||[],ap=S(function(){return ingUnique(getAllKnownIngredients())})||[];
 var rem=r.rem.map(function(t){return resIng(t,rp)}).filter(Boolean),add=r.add.map(function(t){return resIng(t,ap)}).filter(Boolean);
 var mx=r.size==='Maxi'&&Number(p.price_maxi)>0;
 ssCartAdd(p,mx?'Maxi':'Normale',r.qty,rem,add);
 added.push({p:p,qty:r.qty,mx:mx,nomx:r.size==='Maxi'&&!mx,rem:rem,add:add,fz:m.fz})});
 if(added.length)renderCart();
 if(!added.length&&!outs.length&&bad.length){var f2=processSpokenOrder(raw,false);if(f2){msg.innerHTML=chip('','✓ Ordine letto · اتقرا');return true}}
 var h=added.map(function(a){return chip(a.fz||a.nomx?'warn':'',(a.fz?'≈ ':'✓ ')+a.qty+'× '+esc(a.p.name)+(a.mx?' Maxi':'')+(a.nomx?' (no Maxi)':'')+(a.rem.length?' 🚫'+esc(a.rem.join(',')):'')+(a.add.length?' ➕'+esc(a.add.join(',')):''))});
 outs.forEach(function(p){h.push(chip('bad','⛔ '+esc(p.name)+' esaurito'+(alts(p).length?' · alt: '+esc(alts(p).join(', ')):'')))});
 bad.forEach(function(b){h.push(chip('bad','❓ «'+esc(b)+'»'))});
 msg.innerHTML=h.join('');if(outs.length){warnOff(outs)}else if(added.length)vib();
 return added.length>0||outs.length>0}
function go(){var i=$('#b52Line'),t=i.value.trim();if(!t)return;var ok=runLine(t);if(ok)i.value='';i.focus()}

/* ---- 3) piu venduti ---- */
function paintSells(){var box=$('#b52Sells');if(!box)return;var f=freq(),m=getActiveMenu().slice().sort(function(a,b){return(f[N(b.name)]||0)-(f[N(a.name)]||0)}).slice(0,10);
 var sig=m.map(function(p){return p.id+':'+qtyInCart(p)}).join(',');if(box.getAttribute('data-s')===sig)return;box.setAttribute('data-s',sig);
 box.innerHTML=m.map(function(p){var n=qtyInCart(p),mx=Number(p.price_maxi)>0;return'<div class="b52-s'+(n?' has':'')+'" data-id="'+esc(p.id)+'"><button type="button" class="m" data-a="Normale"><span>'+prodIcon(p)+'</span><b>'+esc(p.name)+'</b><i>'+euro(p.price_normal)+'</i></button>'+(n?'<em>'+n+'</em>':'')+((n||mx)?'<div class="k">'+(n?'<button type="button" data-m>−</button>':'')+(mx?'<button type="button" data-a="Maxi">XL</button>':'')+'</div>':'')+'</div>'}).join('')}

/* ---- 1+2) riconoscimento cliente + ordini abituali ---- */
var CU={key:'',name:'',addr:'',list:[]};
function pk(v){return normalizePhoneKey(v)}
function custOrders(k){return orders.filter(function(o){return normStatus(o.status)!=='Annullato'&&pk(o.phone)===k&&food(itemsByOrder.get(o.id)).length})}
function sig(o){return food(itemsByOrder.get(o.id)).map(function(i){return i.quantity+'×'+i.product_name+'|'+(i.size||'Normale')}).sort().join(';')}
function lbl(o){var s=food(itemsByOrder.get(o.id)).map(function(i){return i.quantity+'× '+base(i.product_name)+(i.size==='Maxi'?' XL':'')}).join(' + ');return s.length>58?s.slice(0,56)+'…':s}
function setSel(id,v){var e=el(id);if(e&&e.value!==v){e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}}
function recog(){if(editingOrderId)return;var k=pk(el('phone').value);
 if(k.length<9){CU.key=CU.name=CU.addr='';return}
 if(k===CU.key)return;
 var list=custOrders(k),prof=customerDirectory.filter(function(c){return pk(c.phone)===k})[0];CU.key=k;
 if(!prof&&!list.length)return;
 var lo=list[0],nm=(prof&&prof.name)||(lo&&lo.customer_name)||'',ad=(prof&&prof.address)||(lo&&lo.address)||'';
 var cu=el('customer'),adr=el('address');
 if(nm&&(!cu.value.trim()||cu.value===CU.name))cu.value=nm;
 if(ad&&(!adr.value.trim()||adr.value===CU.addr))adr.value=ad;
 CU.name=nm;CU.addr=ad;
 if(lo&&/^(Contanti|Carta|Altro)$/.test(lo.payment_method||''))setSel('payment',lo.payment_method);
 if(lo&&lo.order_type==='Asporto')setSel('type','Asporto');else if(ad)setSel('type','Consegna');
 S(hideAllAutoSuggest);S(checkAndShowLastOrderBanner);S(rdAccRefresh);toast('✅ Cliente riconosciuto · '+(nm||el('phone').value))}
function paintCust(){var box=$('#b52Cust');if(!box)return;var list=(!editingOrderId&&CU.key)?custOrders(CU.key):[];
 if(!list.length){box.style.display='none';bpW.cls(document.body,'b52-cu',false);box.removeAttribute('data-s');return}
 var s=CU.key+'|'+list.length+'|'+list[0].id+'|'+off().length;if(box.getAttribute('data-s')===s)return;box.setAttribute('data-s',s);
 var lo=list[0],g={},ls=sig(lo);list.forEach(function(o){var k=sig(o);(g[k]=g[k]||{n:0,o:o}).n++});
 var fr=Object.keys(g).filter(function(k){return g[k].n>=2&&k!==ls}).sort(function(a,b){return g[b].n-g[a].n}).slice(0,3);
 CU.list=[lo].concat(fr.map(function(k){return g[k].o}));
 function hasOff(o){return food(itemsByOrder.get(o.id)).some(function(i){return isOff(i.product_name)})}
 var nm=CU.name||lo.customer_name||el('phone').value;
 box.innerHTML='<div class="r">✅ <b>'+esc(nm)+'</b> · '+list.length+' ordini · '+(lo.address?'📍 '+esc(lo.address):'🛍️ Asporto')+'</div>'+
 '<div class="r"><span>🕒 Ultimo:</span><button type="button" data-i="0"'+(hasOff(lo)?' class="off"':'')+'>🔄 '+(hasOff(lo)?'⛔ ':'')+esc(lbl(lo))+'</button></div>'+
 (fr.length?'<div class="r"><span>⭐ Spesso:</span>'+fr.map(function(k,i){var o=g[k].o;return'<button type="button" class="f'+(hasOff(o)?' off':'')+'" data-i="'+(i+1)+'">×'+g[k].n+' · '+esc(lbl(o))+'</button>'}).join('')+'</div>':'');
 box.style.display='flex';bpW.cls(document.body,'b52-cu',true)}

/* ---- 5) orario consigliato secondo il carico forno ---- */
function cap(){return+(localStorage.getItem('bp52_cap')||8)}
function isPizza(n){var b=N(base(n)),p=allMenu.find(function(x){return N(x.name)===b});return p?getProductKind(p)==='pizza':!/bibit|coca|acqua|birra|fanta|patatin|fritt|piadin|panin|kebab|burger/.test(b)}
function slotOf(ms){var d=new Date(ms);return Math.ceil((d.getHours()*60+d.getMinutes())/15)}
function hh(s){return pad(Math.floor(s/4))+':'+pad((s%4)*15)}
function loads(){var L={},td=new Date().toDateString(),ns=slotOf(Date.now());
 orders.forEach(function(o){var st=normStatus(o.status);if(st!=='Nuovo'&&st!=='In preparazione')return;var c=new Date(o.created_at);if(c.toDateString()!==td)return;
 var m=/^(\d{1,2}):(\d{2})$/.exec(splitTimeAndNotes(o.notes).time),s=m?Math.ceil((+m[1]*60+ +m[2])/15):slotOf(c.getTime()+20*6e4);s=Math.max(s,ns);
 food(itemsByOrder.get(o.id)).forEach(function(i){if(isPizza(i.product_name))L[s]=(L[s]||0)+(i.size==='Maxi'?1.5:1)*Number(i.quantity||1)})});return L}
function cartPz(){var q=0;cart.forEach(function(it){if(isPizza(it.name))q+=(it.size==='Maxi'?1.5:1)*it.qty});return q}
function paintTime(){var box=$('#b52Time');if(!box)return;var L=loads(),c=cartPz(),cp=cap(),now=Date.now(),lead=(el('type').value==='Asporto'?15:25)*6e4;
 var any=c>0||Object.keys(L).length;if(!any){if(box.innerHTML)box.innerHTML='';return}
 var s0=Math.max(slotOf(now+lead),44),best=null;for(var s=s0;s<=95;s++){if((L[s]||0)+c<=cp){best=s;break}}
 var sel=getSelectedDeliveryTime(),m=/^(\d{1,2}):(\d{2})$/.exec(sel),cur=m?Math.ceil((+m[1]*60+ +m[2])/15):slotOf(now+lead),ld=(L[cur]||0)+c,over=ld>cp;
 var h=over?'<span class="b52-c bad">⚠️ '+(m?sel:'Subito')+' pieno · '+ld+'/'+cp+' pizze</span>'+(best!=null?'<button type="button" data-t="'+hh(best)+'">💡 Usa '+hh(best)+' ('+((L[best]||0)+c)+'/'+cp+')</button>':'<span class="b52-c bad">🔥 Cucina piena fino a chiusura</span>'):'<span class="b52-c">✅ '+(m?sel:'Subito')+' libero · '+ld+'/'+cp+' pizze</span>';
 if(box.getAttribute('data-s')!==h){box.setAttribute('data-s',h);box.innerHTML=h}}

/* ---- montaggio ---- */
function paint(){var n=(window.BPING?BPING.count():off().length),t=n?'('+n+')':'',b=$('#b52OutN');if(b&&b.textContent!==t)b.textContent=t;
 var c=$('#bpIngBtn i');if(c&&c.textContent!==(n?String(n):'')){c.textContent=n?String(n):'';$('#bpIngBtn').classList.toggle('has',!!n)}}
/* b38.41: ⚡ riga veloce in un riquadro a scomparsa e ⛔ ingredienti nella schermata a piastrelle */
function qlOpen(on){var r=document.documentElement,bar=$('#bp52Bar'),bt=$('#bpQlBtn');if(!bar||!bt)return;r.classList.toggle('bp-ql',on);bt.classList.toggle('on',on);
 if(!on){var i=$('#b52Line');if(i)i.blur();return}
 var a=($('#bpMenu .bpm-search')||bt).getBoundingClientRect(),w=Math.min(Math.max(a.width,340),innerWidth-16);
 bar.style.width=w+'px';bar.style.left=Math.max(8,Math.min(a.left,innerWidth-w-8))+'px';bar.style.top=Math.max(8,a.bottom+6)+'px';
 $('#b52Msg').innerHTML='';$('#b52Line').focus()}
function placeTools(){var top=$('#bpMenu .bpm-top'),lab=$('#bpMenu .bpm-search');if(!top||!lab||!$('#bp52Bar'))return;
 var q=$('#bpQlBtn'),g=$('#bpIngBtn'),wide=window.innerWidth>=900,cb=$('#bpcBar'),sm=$('#p64Voice');
 if(!q){q=document.createElement('button');q.type='button';q.id='bpQlBtn';q.title='Ordine veloce · الكتابة السريعة';q.textContent='⚡';
  q.onclick=function(e){e.preventDefault();e.stopPropagation();qlOpen(!document.documentElement.classList.contains('bp-ql'))}}
 if(!g){g=document.createElement('button');g.type='button';g.id='bpIngBtn';g.title='Ingredienti esauriti · المكونات الناقصة';g.innerHTML='<span>⛔</span><b>Esauriti</b><i></i>';
  g.onclick=function(e){e.preventDefault();qlOpen(false);if(window.BPING)BPING.openSheet();else openSheet()}}
 var row=$('#bpTopRow');
 if(wide&&sm){if(!row){row=document.createElement('div');row.id='bpTopRow'}
  if(row.parentNode!==top)top.insertBefore(row,sm.parentNode===top?sm:null);
  if(sm.parentNode!==row||g.parentNode!==row||q.parentNode!==row){row.appendChild(q);row.appendChild(g);row.appendChild(sm)}}
 else{if(row){if(sm&&sm.parentNode===row)top.appendChild(sm);row.remove()}
  var m=$('#bpmMicIn');if(q.parentNode!==lab)lab.insertBefore(q,m&&m.parentNode===lab?m:null);
  var host=cb||top,ref=cb?$('#bpcFav'):sm;if(g.parentNode!==host)host.insertBefore(g,ref&&ref.parentNode===host?ref:null)}}
document.addEventListener('pointerdown',function(e){if(!document.documentElement.classList.contains('bp-ql'))return;if(e.target.closest&&e.target.closest('#bp52Bar,#bpQlBtn'))return;qlOpen(false)},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape')qlOpen(false)});
function mount(){
 var p=$('#newTab .grid>section.panel');
 if(p&&!$('#bp52Bar')){var b=document.createElement('div');b.id='bp52Bar';
 b.innerHTML='<div class="b52-line"><input id="b52Line" enterkeyhint="send" autocomplete="off" autocapitalize="off" placeholder="⚡ 2 marg, 1 diav maxi senza cipolla ↵"><button type="button" id="b52Go">↵</button><button type="button" id="b52Close" title="Chiudi">✕</button></div><div id="b52Msg" class="b52-msg"></div><div class="b52-hd"><b>⭐ Più venduti · الأكتر مبيعًا</b><button type="button" id="b52Out">⛔ Ingredienti esauriti <i id="b52OutN" style="font-style:normal"></i></button></div><div id="b52Sells" class="b52-sells"></div>';
 document.body.appendChild(b);
 $('#b52Close').onclick=function(){qlOpen(false)};
 $('#b52Go').onclick=go;$('#b52Out').onclick=function(){if(window.BPING)BPING.openSheet();else openSheet()};
 $('#b52Sells').onclick=function(e){var t=e.target.closest('.b52-s');if(!t)return;var pr=getActiveMenu().filter(function(x){return String(x.id)===t.getAttribute('data-id')})[0];if(!pr)return;var a=e.target.closest('[data-a]');vib();
 if(a)addQuick(pr,a.getAttribute('data-a'));else if(e.target.closest('[data-m]'))minusQuick(pr)}}
 var ac=$('#rdAccCust');if(ac&&!$('#b52Cust')){var c=document.createElement('div');c.id='b52Cust';c.onclick=function(e){var bt=e.target.closest('[data-i]');if(!bt)return;var o=CU.list[+bt.getAttribute('data-i')];if(o){vib();repeatOrderIntoCart(o,food(itemsByOrder.get(o.id)),false)}};ac.parentNode.insertBefore(c,ac)}
 var oc=$('#bpOrder')||$('#rdAccTime .rd-acc-body');if(oc&&!$('#b52Time')){var t=document.createElement('div');t.id='b52Time';t.onclick=function(e){var bt=e.target.closest('[data-t]');if(!bt)return;setDeliveryTimeDropdown(bt.getAttribute('data-t'));S(refreshTimeBtn);S(rdAccRefresh);$('#b52Time').removeAttribute('data-s')};oc.appendChild(t)}}
document.addEventListener('keydown',function(e){var t=e.target;if(t&&t.id==='b52Line'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();go()}});
document.addEventListener('input',function(e){if(e.target&&e.target.id==='phone')S(recog)});
if(typeof bpAddTabLayer==='function')bpAddTabLayer(40,function(n,next){var r=next(n);if(n==='new'&&window.matchMedia&&matchMedia('(pointer:fine)').matches)setTimeout(function(){var i=$('#b52Line');if(i)i.focus()},160);return r});else console.error('[bp] bpAddTabLayer mancante: focus #b52Line non attivo');
setInterval(function(){if(document.hidden)return;var a=el('app');if(a&&a.classList.contains('hidden'))return;S(mount);S(placeTools);S(recog);S(paintCust);S(paintTime);S(paint)},700);
/* b38.164: ⚡/⛔ وشريط الكتابة السريعة بيتركّبوا عند الجاهزية وأول ما #app يظهر (كانوا بعد ~0.45 ث على دورة المؤقت) */
try{ if(localStorage.getItem('bp_ql_early')!=='0'){ (function(){ var __mo=null; function __go(){ var a=el('app'); if(a&&a.classList.contains('hidden'))return; S(mount);S(placeTools); if($('#bp52Bar')&&$('#bpQlBtn')&&__mo){ __mo.disconnect(); __mo=null; } }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',__go); else __go();
 var __a=el('app'); if(__a&&!$('#bpQlBtn')){ __mo=new MutationObserver(__go); __mo.observe(__a,{attributes:true,attributeFilter:['class']}); } })(); } }catch(e){}
})()}catch(e){console.error('[bp] v52',e)}

/* --- script --- */

