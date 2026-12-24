/* ===== b38.500 · الحساسية (14 allergeni, Reg. UE 1169/2011) =====
   كل مكوّن له علاماته، والمدير بيأكدها بنفسه من ورق المورد. الاقتراح هنا (DEF) للمدير بس: **الزبون ما بيشوفش غير المتأكد**.
   المخزن: extras_config صف 5 = {v, c:{مكوّن:[أكواد]}, p:{id:{a:[أكواد], d:بصمة المكونات}}}. قراية للكل وكتابة للمدير (نفس قواعد صفوف 2 و4).
   order.html بيقرا p و c بس. لو مكونات الصنف اتغيّرت بعد النشر البصمة ما بتطابقش، والصفحة بتقول «اسألنا» لحد ما البرنامج ينشر تاني. (sg هنا = algSig هناك: يتغيّروا مع بعض) */
(function(){
 'use strict';
 var W = window, D = document; if(W.bpAllergeni) return;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function n0(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); }
 function toast(t, b){ try{ bpFlash(t, b); }catch(e){} }
 var A14 = [['G','🌾','Glutine','جلوتين (قمح)'],['L','🥛','Latte','لبن'],['U','🥚','Uova','بيض'],['P','🐟','Pesce','سمك'],['C','🦐','Crostacei','جمبري وقشريات'],['M','🦑','Molluschi','كاليماري ومحار'],['N','🌰','Frutta a guscio','مكسرات'],['A','🥜','Arachidi','فول سوداني'],['S','🫘','Soia','صويا'],['Z','🫓','Sesamo','سمسم'],['E','🟡','Senape','مسطردة'],['D','🥬','Sedano','كرفس'],['X','🍷','Solfiti','كبريتات'],['K','🌼','Lupini','ترمس']];
 var AN = {}; A14.forEach(function(x){ AN[x[0]] = x; });
 /* اقتراح للمدير: [نمط، أكواد، لازم الملصق؟] أول واحد بيطابق */
 var DEF = [[/^@/,'G',1],[/pasta|impasto|focaccia/,'G',1],[/nutella/,'LNS',1],[/pistacch|noci|nocciol|mandorl/,'N',0],[/baklava/,'GN',1],[/pesto/,'LN',1],[/salsa (bianca|yogurt)/,'L',1],[/maionese/,'U',1],[/senape/,'E',1],[/barbecue|bbq|harissa|salse?\b|ketchup/,'',1],[/grana|parmig/,'LU',1],[/cheddar|formagg|mozzarelline/,'GL',1,/^#/],[/mozzarella|bufala|scamorza|provola|brie|fontina|emmental|zola|gorgonzola|ricotta|panna|philadelphia|cheddar|formagg|burro/,'L',0],[/uov[ao]/,'U',0],[/tonno|acciug|salmone|pesce/,'P',0],[/gamber/,'C',1],[/frutti di mare/,'CM',1],[/calamar/,'GM',1],[/fritto misto/,'GM',1],[/crocchett|nuggets|tender|anelli|panzerott|crispy|burger/,'G',1],[/birra/,'G',1],[/falafel/,'',1],[/kebab|carne|doner|wurstel|salame|salsicc|prosciutto|cotto|speck|bresaola|pollo|burger|pancetta/,'',1],[/bibita|acqua|coca|fanta|sprite|^te |#te |monster|red bull/,'',0],[/^(patate|patatine)$|patatine|fries|verdure miste|chips/,'',1],[/carciof|funghi porcini|capperi|olive|peperone$/,'',1]];
 var VEG = /^(cipolla( rossa)?|pomodoro( fresco)?|pomodorini|insalat[ae]|lattuga|rucola|peperoni|peperone|melanzan[ae]|zucchin[ae]|funghi|aglio|asparagi|spinaci|trevisana|friarielli|origano|basilico|olio|peperoncino|mais|radicchio|patate)$/;
 var ST = null, okRead = false, tm = 0, pubd = '';
 function mgr(){ return W.BP_ROLE === 'manager'; }
 function menu(){ try{ return (allMenu || []).filter(function(p){ return p.active !== false; }); }catch(e){ return []; } }
 function C(){ return (ST && ST.c) || {}; }
 function parts(p){ return String(p.description || '').split(/[,;·•+]+/).map(function(x){ x = n0(x); return x === 'salsa yogurt' ? 'salsa bianca' : x; }).filter(Boolean); }
 function sg(p){ return parts(p).sort().join('|'); }
 var BASE = {'@pizza': ['Impasto pizza', 'عجينة البيتزا'], '@piadina': ['Piadina (pane)', 'خبز البيادينا'], '@panino': ['Pane panino', 'عيش البانينو'], '@burger': ['Pane burger', 'عيش البرجر']};
 /* الصنف = العجينة/العيش + المكونات + الصنف نفسه لو جاهز (مقليات، مشروبات، علب…) */
 function comp(p){
  var c = n0(p.category), n = n0(p.name), o = [], own = false; function a(k){ if(o.indexOf(k) < 0) o.push(k); }
  if(/menu|combo/.test(c)){ if(/pizza/.test(n)) a('@pizza'); if(/piadina/.test(n)) a('@piadina'); if(/panino/.test(n)) a('@panino'); if(!o.length) own = true; }
  else if(/pizz|calzon/.test(c)) a('@pizza'); else if(/piadin/.test(c)) a('@piadina'); else if(/panin/.test(c)) a('@panino'); else { own = true; if(/burger/.test(c)) a('@burger'); if(/focaccia|calzone|panzerott/.test(n)) a('@pizza'); }
  parts(p).forEach(function(x){ if(/^\d/.test(x)){ own = true; return; } if(/^(panino|piadina|pizza) /.test(x)){ if(/falafel/.test(x)) a('falafel'); return; } a(x === 'cotto' ? 'prosciutto cotto' : x === 'zola' ? 'gorgonzola' : x); });
  if(own || (o.length < 2 && o[0] !== '@pizza')) a('#' + p.id); return o;
 }
 function byId(i){ return menu().filter(function(p){ return String(p.id) === String(i); })[0]; }
 function nm(k){ if(BASE[k]) return L(BASE[k][0], BASE[k][1]); if(k.charAt(0) === '#'){ var p = byId(k.slice(1)); return p ? p.name : k; } return k.charAt(0).toUpperCase() + k.slice(1); }
 function def(k){ var t = k.charAt(0) === '#' ? '#' + n0(nm(k)) : k; for(var i = 0; i < DEF.length; i++){ if(DEF[i][0].test(t.replace(/^#/, '')) && (!DEF[i][3] || DEF[i][3].test(t)) || (/^@/.test(t) && i === 0)) return {a: DEF[i][1].split(''), l: !!DEF[i][2]}; } return {a: [], l: !VEG.test(k)}; }
 function keys(){ var o = {}; menu().forEach(function(p){ comp(p).forEach(function(k){ (o[k] = o[k] || []).push(p.name); }); }); try{ ingUnique(getAllKnownIngredients()).forEach(function(x){ var k = n0(x); if(k && !/^\d/.test(k)) o[k] = o[k] || []; }); }catch(e){} return o; }
 function of(p){ var a = [], miss = [], c = C(); comp(p).forEach(function(k){ if(c[k]) c[k].forEach(function(x){ if(a.indexOf(x) < 0) a.push(x); }); else miss.push(k); }); return {a: A14.map(function(x){ return x[0]; }).filter(function(x){ return a.indexOf(x) >= 0; }), miss: miss}; }
 function pubList(){ var o = {}; menu().forEach(function(p){ var r = of(p); if(!r.miss.length) o[p.id] = {a: r.a, d: sg(p)}; }); return o; }
 async function load(){ if(typeof sb === 'undefined' || !sb) return false; try{ var r = await sb.from('extras_config').select('data').eq('id', 5).maybeSingle(); if(r.error) return false; okRead = true; ST = (r.data && r.data.data) || {v: 1, c: {}, p: {}}; ST.c = ST.c || {}; pubd = JSON.stringify(ST.p || {}); return true; }catch(e){ return false; } }
 async function write(ch, del){ /* بنقرا آخر نسخة قبل الكتابة عشان جهازين ما يمسحوش شغل بعض */
  if(!mgr()) return toast(L('Solo il responsabile può confermare', 'التأكيد للمدير بس'), true); if(!(await load())) return toast(L('Non salvato: controlla la rete', 'ما اتحفظش: اتأكد من النت'), true);
  Object.keys(ch || {}).forEach(function(k){ ST.c[k] = ch[k]; }); (del || []).forEach(function(k){ delete ST.c[k]; }); ST.v = 1; ST.p = pubList();
  try{ var r = await sb.from('extras_config').upsert({id: 5, data: ST, updated_at: new Date().toISOString()}); if(r.error) throw r.error; pubd = JSON.stringify(ST.p); return true; }catch(e){ console.warn('[allergeni]', e); await load(); toast(L('Non salvato: riprova', 'ما اتحفظش: جرّب تاني'), true); return false; }
 }
 function sync(){ clearTimeout(tm); tm = setTimeout(async function(){ if(!mgr() || !menu().length || !navigator.onLine) return; if(!(await load()) || !Object.keys(C()).length) return; if(JSON.stringify(pubList()) !== pubd) write({}); }, 6000); } /* المنيو اتغيّر = النشر يتحدّث لوحده */

 function bg(a, cl){ return a.length ? a.map(function(x){ return '<span class="al-b ' + (cl || '') + '">' + AN[x][1] + ' ' + L(AN[x][2], AN[x][3]) + '</span>'; }).join('') : '<span class="al-b n">' + L('nessuno', 'مفيش') + '</span>'; }
 function hd(t, s){ return '<div class="ti0"><b>' + t + '</b><small>' + (s || '') + '</small></div>'; }
 function row(k, u){ var c = C()[k], d = def(k); return '<div class="al-r' + (c ? ' ok' : '') + '"><button type="button" class="al-m" data-os-a="alk" data-v="' + E(k) + '"><b><bdi>' + E(nm(k)) + '</bdi></b><span>' + (!c && d.l && !d.a.length ? '<span class="al-b q">❓ ' + L('da scoprire', 'لسه مش معروف') + '</span>' : bg(c || d.a, c ? '' : 'q')) + '</span>' + (!c && d.l ? '<small>🏷️ ' + L('leggi l’etichetta', 'اقرا الملصق بتاعه') + '</small>' : '') + '</button>' + (c ? '' : '<button type="button" class="al-y" data-os-a="' + (d.l ? 'alk' : 'aly') + '" data-v="' + E(k) + '" aria-label="' + L('Conferma ', 'أكّد ') + E(nm(k)) + '">' + (d.l ? '✎' : '✓') + '</button>') + '</div>'; }
 function list(){
  var K = keys(), c = C(), all = Object.keys(K).sort(function(a, b){ return K[b].length - K[a].length || nm(a).localeCompare(nm(b), 'it'); }), todo = all.filter(function(k){ return !c[k] && K[k].length; }), ex = all.filter(function(k){ return !c[k] && !K[k].length; }), dn = all.filter(function(k){ return c[k]; }), vg = todo.filter(function(k){ return VEG.test(k); }), m = menu(), rd = m.filter(function(p){ return !of(p).miss.length; }).length;
  if(!okRead) return [hd('⚠️ ' + L('Allergeni', 'الحساسية')), '<p class="mu">' + L('Carico… serve internet.', 'بيحمّل… محتاج نت.') + '</p>'];
  return [hd('⚠️ ' + L('Allergeni', 'الحساسية'), L('Il cliente vede solo quello che confermi tu', 'الزبون بيشوف اللي انت أكّدته بس')),
   '<div class="al-t"><b>' + rd + ' / ' + m.length + '</b><span>' + L('prodotti pronti da mostrare ai clienti. Per gli altri la pagina dice «chiedi a noi».', 'صنف جاهز يظهر للزبون. الباقي الصفحة بتقول له «اسألنا».') + '</span></div>' +
   (mgr() ? '' : '<p class="mu">' + L('Solo lettura: conferma il responsabile.', 'قراية بس: المدير هو اللي بيأكّد.') + '</p>') +
   (vg.length > 1 && mgr() ? '<button type="button" class="li" data-os-a="alv"><i>🥬</i><span><b>' + L('Verdure fresche: nessun allergene', 'الخضار الطازة: مفيهوش حاجة') + '</b><small><bdi>' + E(vg.map(nm).join(', ')) + '</bdi></small></span><u>✓ ' + vg.length + '</u></button>' : '') +
   (todo.length ? '<h4 class="hh4">' + L('Da confermare', 'محتاج تأكيدك') + ' · ' + todo.length + '</h4>' + todo.map(function(k){ return row(k); }).join('') : '<p class="al-d">✅ ' + L('Tutto confermato', 'كله متأكد') + '</p>') +
   (dn.length ? '<details class="al-x"><summary>✅ ' + L('Confermati', 'اتأكدوا') + ' · ' + dn.length + '</summary>' + dn.map(function(k){ return row(k); }).join('') + '</details>' : '') + (ex.length ? '<details class="al-x"><summary>➕ ' + L('Solo come aggiunta', 'إضافات بس (مش في صنف)') + ' · ' + ex.length + '</summary>' + ex.map(function(k){ return row(k); }).join('') + '</details>' : '')];
 }
 function one(k){
  var c = C()[k], d = def(k), s = {}; (c || d.a).forEach(function(x){ s[x] = 1; });
  bpOrdSheet.push({v: 'x', html: function(){ var u = keys()[k] || []; return [hd('<bdi>' + E(nm(k)) + '</bdi>', c ? '✅ ' + L('confermato', 'متأكد') : L('proposta, da controllare', 'اقتراح، راجعه')),
    (d.l ? '<p class="al-w">🏷️ ' + L('Prodotto confezionato o lavorato: leggi l’etichetta (gli allergeni sono in grassetto) prima di confermare.', 'حاجة جاهزة أو مصنّعة: اقرا الملصق قبل ما تأكد (الحساسية مكتوبة بخط تقيل).') + '</p>' : '') +
    '<div class="al-g">' + A14.map(function(x){ return '<button type="button" class="' + (s[x[0]] ? 'on' : '') + '" aria-pressed="' + !!s[x[0]] + '" data-os-a="alt" data-v="' + x[0] + '"><i>' + x[1] + '</i>' + L(x[2], x[3]) + '</button>'; }).join('') + '</div>' + (u.length ? '<p class="mu">' + L('È in: ', 'موجود في: ') + '<bdi>' + E(u.slice(0, 8).join(', ')) + (u.length > 8 ? '…' : '') + '</bdi></p>' : '') +
    '<div class="ac-f">' + (c ? '<button type="button" class="ac-b" data-os-a="alz">↩ ' + L('Non più sicuro', 'مش متأكد منه') + '</button>' : '') + '<button type="button" class="go" data-os-a="als">✓ ' + (Object.keys(s).length ? L('Confermo', 'أكّد') : L('Confermo: nessuno', 'أكّد: مفيهوش حاجة')) + '</button></div>']; },
   tap: function(a, x, b){ if(a === 'alt'){ if(s[x]) delete s[x]; else s[x] = 1; bpOrdSheet.draw(); return; } if(a === 'als' || a === 'alz'){ var ch = {}; ch[k] = Object.keys(s); b.disabled = true; write(a === 'als' ? ch : {}, a === 'alz' ? [k] : []).then(function(r){ if(r){ toast('✅ ' + L('Salvato', 'اتحفظ')); bpOrdSheet.back(); } else b.disabled = false; }); return; } return false; }});
 }
 function open(){
  var v = {v: 'x', html: list, tap: function(a, x, b){
   if(a === 'alk'){ one(x); return; }
   if(a === 'aly'){ var ch = {}; ch[x] = def(x).a; b.disabled = true; write(ch).then(function(r){ if(r) bpOrdSheet.draw(); else b.disabled = false; }); return; }
   if(a === 'alv'){ var K = keys(), g = {}; Object.keys(K).forEach(function(k){ if(K[k].length && !C()[k] && VEG.test(k)) g[k] = []; }); if(!confirm(L('Confermi che queste verdure sono fresche e senza nulla aggiunto?', 'بتأكد إن الخضار ده طازة ومفيش عليه أي إضافة؟') + '\n\n' + Object.keys(g).map(nm).join(', '))) return; b.disabled = true; write(g).then(function(r){ if(r) bpOrdSheet.draw(); else b.disabled = false; }); return; }
   return false; }};
  bpOrdSheet.push(v); load().then(function(){ if(bpOrdSheet.top() === v) bpOrdSheet.draw(); });
 }
 /* كارت في ملف الصنف (425): الرد على زبون في التليفون */
 function card(p){ var r = of(p); return '<button type="button" class="li" data-os-a="meg"><i>⚠️</i><span><b>' + L('Allergeni', 'الحساسية') + '</b><small>' + (!okRead ? L('serve internet', 'محتاج نت') : r.miss.length ? L('Non dirlo al cliente come sicuro. Mancano: ', 'ما تأكدش للزبون. ناقص: ') + '<bdi>' + E(r.miss.map(nm).join(', ')) + '</bdi>' : bg(r.a)) + '</small></span></button>'; }
 (W.bpLoadMenuAfter = W.bpLoadMenuAfter || []).push(sync);
 var iv = setInterval(function(){ if(typeof sb !== 'undefined' && sb && typeof BP_ROLE !== 'undefined' && BP_ROLE){ clearInterval(iv); load(); } }, 2000);
 W.bpAllergeni = {open: open, card: card, of: of, comp: comp, def: def, load: load, st: function(){ return ST; }, A14: A14};
})();
