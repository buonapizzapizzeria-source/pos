/* ===== b38.540 · 🔪 تجهيزات الصبح =====
   كل صنف لازم يبقى جاهز منه كام النهاردة. الرقم الابتدائي: متوسط الاستهلاك الحقيقي في آخر 14 يوم × زحمة نفس يوم الأسبوع + احتياطي.
   المدير يعدّل أي رقم بـ −/+ (ليوم معيّن أو لليوم العادي) والتعليم «خلص» مشترك على كل الأجهزة.
   التخزين: bp36_data بمفتاح prt_prep (سياسة prt_% الموجودة، من غير أي تغيير في القاعدة). */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpPrep) return;
 var LS = 'bp_prep_v1', LA = 'bp_prep_use', X = {}, U = null, at = 0, uAt = 0, wq = Promise.resolve(), ch = null, ed = false, wd = null, busyU = false;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function rd(k){ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } } function wr(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
 X = rd(LS) || {}; U = rd(LA);
 function db(){ try{ return typeof sb !== 'undefined' && !!sb; }catch(e){ return false; } }
 function mgr(){ return W.BP_ROLE === 'manager'; }
 function me(){ return String(W.BP_EMAIL || '').split('@')[0] || String(W.BP_ROLE || ''); }
 function cut(){ var n = 0; try{ n = Number((bp36.cfg() || {}).nightEnd); }catch(e){} return n >= 1 && n <= 12 ? n : 6; }
 function wday(t){ var d = new Date(t == null ? Date.now() : t); d.setHours(d.getHours() - cut()); return d; }
 function ymd(d){ return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
 function n0(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
 function toast(m, bad){ try{ ssToast(m, bad); }catch(e){} }
 function inv(){ try{ return bpInvApi.list() || []; }catch(e){ return []; } }

 /* ---------- الأصناف: p = بيتسا، c = كباب، pc = الاتنين. الرقم الأخير = كيلو في اليوم العادي لو لسه مفيش استهلاك متسجل ---------- */
 /* b38.543: كل حاجة في المنيو بتتجهز. آخر خانتين: القسم، واسم الملصق في كتالوج 499 */
 var GP = [['base', '🍕', 'Base', 'الأساسي'], ['verd', '🥬', 'Verdure', 'خضار'], ['form', '🧀', 'Formaggi', 'جبن'], ['salu', '🥓', 'Salumi', 'سلامي'], ['pesce', '🐟', 'Pesce', 'سمك'], ['carne', '🥙', 'Carne e piastra', 'لحمة وفرن'], ['sals', '🥣', 'Salse', 'صوصات'], ['cons', '🫒', 'Barattoli', 'برطمانات']];
 var K = [
  ['moz', /^mozzarella$/, 'p', '🧀', 'Mozzarella tagliata', 'موتساريلا مقطّعة', 4, 'base', 'Mozzarella tagliata', 'mozzarella'], ['pom', /^pomodoro salsa$|^salsa (di )?pomodoro$|^passata/, 'p', '🍅', 'Pomodoro condito', 'صلصة طماطم متبّلة', 3, 'base', 'Pomodoro condito', 'pomodoro'],
  ['buf', /bufala/, 'p', '🧀', 'Bufala scolata', 'بوفالا مصفّية', .3, 'base', 'Mozzarella di bufala', 'bufala'], ['bas', /^basilico/, 'p', '🌿', 'Basilico lavato', 'ريحان مغسول', .05, 'base', 'Basilico lavato', 'basilico'], ['agl', /^aglio/, 'p', '🧄', 'Aglio tritato', 'توم مفروم', .05, 'base', '', 'aglio'],
  ['ins', /^insalat/, 'c', '🥬', 'Insalata lavata e tagliata', 'خس مغسول ومقطّع', .5, 'verd', 'Insalata lavata', 'insalata'], ['cip', /^cipoll/, 'pc', '🧅', 'Cipolla tagliata', 'بصل مقطّع', .4, 'verd', 'Cipolla tagliata', 'cipolla'], ['pmf', /^pomodor[oi] fresc/, 'c', '🍅', 'Pomodoro a fette', 'طماطم شرايح', .5, 'verd', 'Pomodoro fresco tagliato', 'pomodoro fresco'],
  ['pmd', /^pomodorin/, 'pc', '🍅', 'Pomodorini lavati e tagliati', 'طماطم صغيرة مغسولة ومقطّعة', .3, 'verd', 'Pomodorini tagliati', 'pomodorini'], ['fun', /^funghi$/, 'pc', '🍄', 'Funghi', 'مشروم', .3, 'verd', 'Funghi puliti', 'funghi'], ['mel', /^melanzan/, 'p', '🍆', 'Melanzane', 'بتنجان', .2, 'verd', 'Melanzane cotte', 'melanzane'], ['zuc', /^zucchin/, 'p', '🥒', 'Zucchine', 'كوسة', .2, 'verd', 'Zucchine cotte', 'zucchine'], ['pep', /^peperon[ie]$/, 'p', '🫑', 'Peperoni', 'فلفل', .2, 'verd', 'Peperoni cotti', 'peperoni'],
  ['ver', /^verdure miste/, 'pc', '🥗', 'Verdure miste', 'خضار مشكل', .3, 'verd', 'Verdure miste', 'verdure miste'], ['ruc', /^rucola/, 'pc', '🌱', 'Rucola lavata', 'جرجير مغسول', .1, 'verd', 'Rucola', 'rucola'], ['spi', /^spinac/, 'p', '🥬', 'Spinaci', 'سبانخ', .1, 'verd', 'Verdure miste', 'spinaci'], ['tre', /^trevisana|^radicchio/, 'p', '🥬', 'Trevisana tagliata', 'تريفيزانا مقطّعة', .1, 'verd', 'Insalata lavata', 'trevisana'], ['asp', /^asparag/, 'p', '🌿', 'Asparagi', 'أسبراجس', .1, 'verd', 'Verdure miste', 'asparagi'], ['ppf', /^patate( al forno)?$/, 'p', '🥔', 'Patate al forno', 'بطاطس فرن', .3, 'verd', 'Patate cotte', 'patate'],
  ['zol', /^gorgonzola|^zola/, 'p', '🧀', 'Gorgonzola a pezzi', 'جورجونزولا قطع', .15, 'form', 'Gorgonzola', 'gorgonzola'], ['sca', /^scamorza/, 'p', '🧀', 'Scamorza a fette', 'سكامورزا شرايح', .1, 'form', 'Scamorza', 'scamorza'], ['bri', /^brie/, 'pc', '🧀', 'Brie a fette', 'بري شرايح', .1, 'form', 'Brie', 'brie'], ['fon', /^fontina/, 'p', '🧀', 'Fontina', 'فونتينا', .1, 'form', 'Fontina', 'fontina'], ['emm', /^emmental/, 'p', '🧀', 'Emmental', 'إيمنتال', .1, 'form', 'Emmental', 'emmental'], ['gra', /^grana|^parmigian/, 'p', '🧀', 'Grana a scaglie', 'جرانا رقايق', .1, 'form', 'Grana grattugiato', 'grana'], ['ric', /^ricotta/, 'p', '🥛', 'Ricotta', 'ريكوتا', .1, 'form', 'Ricotta', 'ricotta'], ['pan', /^panna/, 'p', '🥛', 'Panna', 'كريمة', .1, 'form', 'Panna UHT', 'panna'], ['uov', /^uov/, 'p', '🥚', 'Uova', 'بيض', .1, 'form', '', 'uova'],
  ['cot', /^prosciutto cotto$/, 'pc', '🥓', 'Prosciutto cotto', 'بروشوتو كوتو', .3, 'salu', 'Prosciutto cotto', 'prosciutto cotto'], ['sal', /^salame piccante$/, 'p', '🍕', 'Salame piccante', 'سلامي حار', .2, 'salu', 'Salame piccante', 'salame piccante'], ['wur', /^wurstel$/, 'pc', '🌭', 'Wurstel tagliati', 'فرستل مقطّع', .3, 'salu', 'Wurstel', 'wurstel'], ['sls', /^salsicc/, 'p', '🥩', 'Salsiccia sgranata', 'سوسيس مفتّت', .2, 'salu', 'Salsiccia fresca', 'salsiccia'], ['spe', /^speck/, 'p', '🥓', 'Speck a fette', 'سبيك شرايح', .1, 'salu', 'Speck', 'speck'], ['bre', /^bresaola/, 'p', '🥩', 'Bresaola a fette', 'بريزاولا شرايح', .1, 'salu', 'Bresaola', 'bresaola'],
  ['ton', /^tonno/, 'pc', '🐟', 'Tonno sgocciolato', 'تونة مصفّية', .2, 'pesce', 'Tonno sott’olio', 'tonno'], ['acc', /^acciug/, 'p', '🐟', 'Acciughe', 'أنشوجة', .05, 'pesce', 'Acciughe sott’olio', 'acciughe'], ['gam', /^gamber/, 'p', '🦐', 'Gamberetti scongelati', 'جمبري سايح', .1, 'pesce', 'Gamberetti', 'gamberetti'], ['fdm', /^frutti di mare/, 'p', '🦑', 'Frutti di mare scongelati', 'فواكه بحر سايحة', .1, 'pesce', 'Frutti di mare', 'frutti di mare'], ['slm', /^salmone/, 'p', '🐟', 'Salmone', 'سلمون', .05, 'pesce', 'Salmone', 'salmone'],
  ['keb', /^kebab$/, 'c', '🥙', 'Kebab', 'كباب', 1.2, 'carne', 'Kebab cotto avanzato', 'kebab'], ['pol', /^pollo/, 'c', '🍗', 'Pollo', 'فراخ', .3, 'carne', 'Pollo scongelato', 'pollo'], ['bur', /^burger|^hamburger/, 'c', '🍔', 'Burger scongelati', 'برجر سايح', .3, 'carne', 'Burger scongelato', 'burger'], ['fal', /^falafel/, 'c', '🧆', 'Falafel', 'فلافل', .3, 'carne', 'Impasto falafel', 'falafel'], ['ptt', /^patatine/, 'c', '🍟', 'Patatine nel cestello', 'بطاطس في السلة', 1, 'carne', '', 'patatine'],
  ['yog', /^salsa yogurt$/, 'c', '🥛', 'Salsa yogurt', 'صوص زبادي', .3, 'sals', 'Salsa yogurt', 'salsa bianca'], ['pic', /^salsa piccante$/, 'c', '🌶️', 'Salsa piccante', 'صوص حار', .15, 'sals', 'Salsa piccante fatta in casa', 'salsa piccante'], ['may', /^maionese/, 'c', '🥚', 'Maionese nel dosatore', 'مايونيز في الزجاجة', .1, 'sals', 'Maionese', 'maionese'], ['ktc', /^ketchup/, 'c', '🍅', 'Ketchup nel dosatore', 'كاتشب في الزجاجة', .1, 'sals', 'Ketchup', 'ketchup'], ['bbq', /^salsa (barbecue|bbq)/, 'c', '🥫', 'Salsa barbecue', 'صوص باربكيو', .1, 'sals', 'Salsa barbecue', 'salsa barbecue'], ['pes', /^pesto/, 'p', '🌿', 'Pesto', 'بيستو', .05, 'sals', 'Pesto', 'pesto'],
  ['oli', /^olive/, 'p', '🫒', 'Olive scolate', 'زيتون مصفّى', .1, 'cons', 'Olive', 'olive'], ['car', /^carciof/, 'p', '🥬', 'Carciofi scolati', 'خرشوف مصفّى', .1, 'cons', 'Carciofi sott’olio', 'carciofi'], ['cap', /^capper/, 'p', '🫒', 'Capperi sciacquati', 'كبر مشطوف', .05, 'cons', 'Capperi in aceto', 'capperi'], ['fri', /^friariell/, 'p', '🥬', 'Friarielli', 'فرياريللي', .1, 'cons', 'Friarielli sott’olio', 'friarielli'], ['pec', /^peperoncin/, 'pc', '🌶️', 'Peperoncino', 'شطة', .02, 'cons', 'Spezie e origano', 'peperoncino'], ['noc', /^noci/, 'p', '🌰', 'Noci', 'عين جمل', .05, 'cons', 'Noci', 'noci']];
 var DN = [['Domenica', 'الأحد'], ['Lunedì', 'الاتنين'], ['Martedì', 'التلات'], ['Mercoledì', 'الأربع'], ['Giovedì', 'الخميس'], ['Venerdì', 'الجمعة'], ['Sabato', 'السبت']];
 function dn(i){ return L(DN[i][0], DN[i][1]); }
 function all(){
  var I = inv(), o = K.map(function(k){ var x = I.filter(function(i){ return k[1].test(n0(i.name)); })[0]; return {k: k[0], s: k[2], i: k[3], n: L(k[4], k[5]), inv: x && x.id, u: x && unit(x.unit) === 'pz' ? 'pz' : 'kg', d: x && unit(x.unit) === 'pz' ? 1 : k[6], g: k[7], lb: k[8], pc: k[9]}; }).filter(function(x){ return x.inv != null || used(x.pc); });
  (X.add || []).forEach(function(a){ var x = I.filter(function(i){ return String(i.id) === String(a.inv); })[0]; o.push({k: 'i' + a.inv, s: a.s || 'pc', i: '🔹', n: x ? x.name : a.n, inv: a.inv, u: unit(x ? x.unit : a.u), d: 0, own: 1, g: 'cons', lb: '', pc: x ? x.name : a.n}); }); return o;
 }
 /* مكوّن مش في المخزن بس مكتوب في وصف المنيو: يظهر برضه */
 var MT = '', MA = 0; function used(n){ if(Date.now() - MA > 6e4){ MA = Date.now(); try{ MT = n0((allMenu || []).filter(function(p){ return p.active !== false; }).map(function(p){ return p.description || p.ingredients || ''; }).join(', ')); }catch(e){} } return !!n && MT.indexOf(n0(n)) >= 0; }
 function unit(u){ u = n0(u); return /^kg/.test(u) ? 'kg' : /^l/.test(u) ? 'l' : 'pz'; }
 function hid(k){ return (X.off || []).indexOf(k) >= 0; }
 function list(st){ return all().filter(function(x){ return !hid(x.k) && (!st || x.s.indexOf(st === 'cucina' ? 'c' : 'p') >= 0); }); }

 /* ---------- الاستهلاك الحقيقي ---------- */
 function calc(rows){
  var td = ymd(wday()), dy = {}, use = {}, first = {}, t0 = ymd(wday(Date.now() - 14 * 864e5)), days = [];
  rows.forEach(function(r){ var it = r.items || []; if(!it.length || !r.order_ts) return; var d = ymd(wday(r.order_ts)); if(d === td) return; dy[d] = (dy[d] || 0) + 1; if(d < t0) return; it.forEach(function(i){ var k = String(i.inv), q = Number(i.q) || 0; if(!(q > 0)) return; use[k] = (use[k] || 0) + q; if(!first[k] || d < first[k]) first[k] = d; }); });
  days = Object.keys(dy).sort(); if(days.length > 8) days.shift(); if(days.length < 3) return null; /* أول يوم ممكن يكون ناقص */
  var tot = 0, by = {}, f = {}, q = {}, rc = days.filter(function(d){ return d >= t0; }); days.forEach(function(d){ var w = new Date(d + 'T12:00').getDay(); tot += dy[d]; (by[w] = by[w] || []).push(dy[d]); }); var av = tot / days.length;
  for(var w = 0; w < 7; w++){ var a = by[w]; f[w] = a && days.length >= 14 ? Math.min(1.8, Math.max(.6, a.reduce(function(x, y){ return x + y; }, 0) / a.length / av)) : 1; }
  /* الوصفات اتكتبت على مراحل: كل صنف يتحسب من أول يوم ظهر فيه، والقسمة على زحمة الأيام دي */
  Object.keys(use).forEach(function(k){ var z = 0; rc.forEach(function(d){ if(d >= first[k]) z += f[new Date(d + 'T12:00').getDay()]; }); if(z >= 2) q[k] = use[k] / z; });
  return {f: f, q: q, n: rc.length, at: Date.now()};
 }
 async function loadUse(){ if(busyU || !db() || Date.now() - uAt < 60000 || (U && Date.now() - U.at < 6 * 36e5 && ymd(wday(U.at)) === ymd(wday()))) return; busyU = true; uAt = Date.now(); try{ var r = await sb.from('stock_usage').select('order_ts,items').gte('order_ts', new Date(Date.now() - 36 * 864e5).toISOString()).order('order_ts', {ascending: false}).limit(1000); if(r.error) throw r.error; var c = calc(r.data || []); if(c){ U = c; wr(LA, c); paint(); } }catch(e){ console.warn('[prep]', e && e.message || e); } busyU = false; }

 /* ---------- الرقم ---------- */
 function pct(){ return X.pct == null ? 10 : X.pct; }
 function up(v, u){ if(u === 'pz') return Math.max(1, Math.ceil(v - .01)); var s = v < 1 ? .05 : v < 3 ? .25 : .5; return Math.max(.1, Math.round(Math.ceil(v / s - .02) * s * 100) / 100); }
 function fac(w){ return w == null || !U ? 1 : U.f[w] || 1; }
 function base(x){ var q = x.inv != null && U && U.q[String(x.inv)]; return q > 0 ? q * (1 + pct() / 100) : x.d || (x.u === 'pz' ? 1 : .1); }
 function qty(x, w){ var f = (X.fix || {})[x.k] || {}; if(w != null && f[w] != null) return {v: f[w], m: 1}; if(f.b != null) return {v: w == null ? f.b : up(f.b * fac(w), x.u), m: w == null ? 1 : 2}; return {v: up(base(x) * fac(w), x.u), m: 0, z: !(x.inv != null && U && U.q[String(x.inv)] > 0)}; }
 function fm(v, u){ var s = function(n, d){ return n.toLocaleString(L('it-IT', 'en-US'), {maximumFractionDigits: d}); }; return u === 'pz' ? s(v, 0) + ' ' + L('pz', 'حتة') : v < 1 ? s(v * 1000, 0) + ' ' + (u === 'l' ? L('ml', 'مل') : L('g', 'جرام')) : s(v, 2) + ' ' + (u === 'l' ? L('litri', 'لتر') : L('kg', 'كيلو')); }

 /* ---------- المشترك ---------- */
 function take(d){ X = d || {}; wr(LS, X); }
 function paint(){ try{ if(D.querySelector('#bpCk [data-prp]') && !(D.activeElement && D.activeElement.matches && D.activeElement.matches('#bpCk select'))) bpCheck.paint(); }catch(e){} }
 async function pull(){ at = Date.now(); if(!db()) return; try{ var r = await sb.from('bp36_data').select('data').eq('key', 'prt_prep').maybeSingle(); if(r.error) throw r.error; if(!pend){ take(r.data && r.data.data); paint(); } }catch(e){ console.warn('[prep]', e && e.message || e); } loadUse(); }
 var pend = 0;
 function edit(fn){ fn(X); wr(LS, X); paint(); pend++; var p = wq.then(async function(){ if(!db()) throw new Error('offline'); var r = await sb.from('bp36_data').select('data').eq('key', 'prt_prep').maybeSingle(); if(r.error) throw r.error; var d = (r.data && r.data.data) || {}; fn(d); r = await sb.from('bp36_data').upsert({key: 'prt_prep', data: d, updated_at: new Date().toISOString()}); if(r.error) throw r.error; pend--; if(!pend){ take(d); paint(); } }); wq = p.catch(function(e){ pend = Math.max(0, pend - 1); console.warn('[prep]', e && e.message || e); toast('📵 ' + L('Non salvato online: controlla la rete', 'ما اتحفظش أونلاين: شوف النت'), true); }); }
 function link(){ if(ch || !db()) return; try{ ch = sb.channel('bp-prep').on('postgres_changes', {event: '*', schema: 'public', table: 'bp36_data', filter: 'key=eq.prt_prep'}, function(p){ if(p && p.new && p.new.data && !pend){ take(p.new.data); paint(); } }).subscribe(); }catch(e){ ch = 1; } }

 /* ---------- الشاشة (جوه «حاجة النهاردة») ---------- */
 function done(){ return ((X.days || {})[ymd(wday())]) || {}; }
 var tb = '', gd = false;
 function pic(x){ var h = ''; if(x.pc) try{ h = bpForno.pic('i:' + x.pc, 84); }catch(e){} return h && !/ft-im em/.test(h) ? h : '<i class="ft-im">' + x.i + '</i>'; }
 function row(x, w, dn0){ var q = qty(x, w), d = dn0[x.k]; return '<div class="pr-c' + (d ? ' ok' : '') + '"><button type="button" class="b" data-pr="t" data-i="' + E(x.k) + '" aria-pressed="' + !!d + '">' + pic(x) + '<b>' + E(x.n) + '</b>' + (x.ask ? '<small>🔔 ' + L('chiesto ieri sera', 'اتطلب امبارح بالليل') + '</small>' : '') + (d ? '<small><bdi>' + E(d.by) + '</bdi> · <bdi>' + new Date(d.at).toTimeString().slice(0, 5) + '</bdi></small>' : '') + (x.free ? '' : '<em>' + fm(q.v, x.u) + '</em>') + '</button>' + (x.free ? '' : '<button type="button" class="l" data-pr="lb" data-i="' + E(x.k) + '" aria-label="' + L('Etichetta', 'ملصق') + '">🏷️</button>') + '</div>'; }
 function cur(l, dd){ var g = GP.concat([['ask', '🔔', 'Chiesti', 'مطلوبة']]).filter(function(z){ return l.some(function(x){ return x.g === z[0]; }); }); if(l.some(function(x){ return x.g === 'ask'; })) g.unshift(g.pop()); if(!g.some(function(z){ return z[0] === tb; })){ var f = g.filter(function(z){ return l.some(function(x){ return x.g === z[0] && !dd[x.k]; }); })[0]; tb = (f || g[0] || [''])[0]; } return g; }
 var LL = [];
 function html(st, asked){
  if(gd && W.bpHaccp) return bpHaccp.guide(); if(ed && mgr()) return edH(st); ed = false; var w = wday().getDay(), l = list(st), dd = done(), ex = [];
  (asked || []).forEach(function(a){ var h = l.filter(function(x){ return x.inv != null && String(x.inv) === String(a.inv); })[0]; if(h) h.ask = 1; else ex.push({k: 'y' + a.k, i: '🔔', n: a.n, ask: 1, free: 1, u: 'pz', d: 1, g: 'ask'}); });
  l = ex.concat(l); LL = l; var n = l.filter(function(x){ return dd[x.k]; }).length, G = cur(l, dd), T = l.filter(function(x){ return x.g === tb; }), z = T.filter(function(x){ return !dd[x.k]; }).length;
  return '<div data-prp class="pr"><div class="pr-h"><b>🔪 ' + L('Pronto per ', 'يبقى جاهز ') + dn(w) + '</b><button type="button" class="pr-gd" data-pr="gd">📘 ' + L('Guida', 'الدليل') + '</button>' + (mgr() ? '<button type="button" data-pr="ed" aria-label="' + L('Regola le quantità', 'اضبط الكميات') + '">✏️</button>' : '') + '</div>' +
   '<div class="ck-pg"><i style="transform:scaleX(' + (l.length ? n / l.length : 0) + ')"></i><b>' + (n === l.length && n ? '✅ ' + L('Tutto pronto', 'كله جاهز') : n + ' / ' + l.length) + '</b></div>' +
   '<div class="pr-t" role="tablist">' + G.map(function(g){ var a = l.filter(function(x){ return x.g === g[0]; }), o = a.filter(function(x){ return dd[x.k]; }).length; return '<button type="button" role="tab" aria-selected="' + (tb === g[0]) + '" class="' + (tb === g[0] ? 'on' : '') + (o === a.length ? ' ok' : '') + '" data-pr="gr" data-v="' + g[0] + '"><i>' + g[1] + '</i>' + L(g[2], g[3]) + '<small>' + (o === a.length ? '✓' : '<bdi>' + o + '/' + a.length + '</bdi>') + '</small></button>'; }).join('') + '</div>' +
   '<div class="pr-g">' + T.map(function(x){ return row(x, w, dd); }).join('') + '</div>' + (z ? '<button type="button" class="pr-a" data-pr="all">✓ ' + L('È tutto pronto qui', 'القسم ده كله جاهز') + '</button>' : '') + '<p class="ck-tip">' + L('È il totale per oggi: se è rimasto qualcosa da ieri, controlla l’etichetta e aggiungi solo quello che manca.', 'ده الكمية كلها للنهاردة: لو فاضل من امبارح، بص على الملصق وكمّل الناقص بس.') + '</p></div>';
 }
 function edH(st){
  var w = wd === 'b' ? null : wd, l = list(st), of = all().filter(function(x){ return hid(x.k); }), us = {}; all().forEach(function(x){ if(x.inv != null) us[x.inv] = 1; });
  return '<div data-prp class="pr"><div class="pr-h"><b>✏️ ' + L('Regola le quantità', 'اضبط الكميات') + '</b><button type="button" class="on" data-pr="ed">✓ ' + L('Fatto', 'خلصت') + '</button></div>' +
   '<div class="pr-w">' + ['b', 1, 2, 3, 4, 5, 6, 0].map(function(d){ return '<button type="button" data-pr="wd" data-v="' + d + '" class="' + (String(wd) === String(d) ? 'on' : '') + '">' + (d === 'b' ? L('Giorno medio', 'يوم عادي') : dn(d)) + '</button>'; }).join('') + '</div>' +
   '<p class="ck-tip">' + (w == null ? L('Cambi il giorno medio: gli altri giorni si adattano da soli.', 'بتعدّل اليوم العادي، وباقي الأيام بتتظبط عليه لوحدها.') : L('Cambi solo: ', 'التعديل ده بتاع يوم ') + dn(w) + '.') + '</p>' +
   '<div class="pr-l">' + l.map(function(x){ var q = qty(x, w); return '<div class="pr-e"><div><b>' + x.i + ' ' + E(x.n) + '</b>' + (q.m === 1 ? '<button type="button" data-pr="au" data-i="' + E(x.k) + '">↺ ' + L('fissato da te', 'مثبّت منك') + '</button>' : '<small>' + (q.m === 2 ? L('dal giorno medio', 'محسوب من اليوم العادي') : q.z ? L('numero di partenza', 'رقم مبدئي') : L('dalle vendite vere', 'من البيع الحقيقي')) + '</small>') + '<button type="button" class="x" data-pr="off" data-i="' + E(x.k) + '" aria-label="' + L('Togli', 'شيل') + '">✕</button></div><div class="q"><button type="button" data-pr="q" data-i="' + E(x.k) + '" data-v="-1" aria-label="−">−</button><em>' + fm(q.v, x.u) + '</em><button type="button" data-pr="q" data-i="' + E(x.k) + '" data-v="1" aria-label="+">+</button></div></div>'; }).join('') + '</div>' +
   '<div class="pr-e"><div><b>🛟 ' + L('Scorta in più', 'زيادة احتياطي') + '</b><small>' + L('su tutti i numeri calcolati', 'على كل الأرقام المحسوبة') + '</small></div><div class="q"><button type="button" data-pr="pc" data-v="-5" aria-label="−">−</button><em>+' + pct() + '%</em><button type="button" data-pr="pc" data-v="5" aria-label="+">+</button></div></div>' +
   '<select data-pradd aria-label="' + L('Aggiungi', 'زوّد') + '"><option value="">＋ ' + L('Aggiungi un prodotto…', 'زوّد صنف…') + '</option>' + inv().filter(function(i){ return !us[i.id] && !/^impasto|scatol|^iva$|senza glutine/i.test(n0(i.name)); }).sort(function(a, b){ return String(a.name).localeCompare(b.name); }).map(function(i){ return '<option value="' + E(i.id) + '">' + E(i.name) + '</option>'; }).join('') + '</select>' +
   (of.length ? '<div class="pr-w">' + of.map(function(x){ return '<button type="button" data-pr="onn" data-i="' + E(x.k) + '">↩︎ ' + E(x.n) + '</button>'; }).join('') + '</div>' : '') + '</div>';
 }
 function find(k){ return all().filter(function(x){ return x.k === k; })[0]; }
 function setQ(k, v, w){ edit(function(d){ d.fix = d.fix || {}; var f = d.fix[k] = d.fix[k] || {}; if(w == null) f.b = v; else f[w] = v; }); }
 function stp(v, s, u){ if(u === 'pz') return Math.max(1, v + s); var g = v < 1 || (v === 1 && s < 0) ? .05 : v < 3 || (v === 3 && s < 0) ? .25 : .5; return Math.max(.05, Math.round((v + s * g) * 100) / 100); }
 D.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('#bpCk [data-pr]'); if(!b) return; e.stopPropagation(); var a = b.getAttribute('data-pr'), k = b.getAttribute('data-i'), v = b.getAttribute('data-v'); try{ navigator.vibrate && navigator.vibrate(8); }catch(x){}
  if(a === 't'){ var on = !done()[k], who = me(), t = Date.now(), dy = ymd(wday()); edit(function(d){ var o = {}, s = d.days || {}; Object.keys(s).sort().slice(-3).forEach(function(z){ o[z] = s[z]; }); o[dy] = o[dy] || {}; if(on) o[dy][k] = {by: who, at: t}; else delete o[dy][k]; d.days = o; }); return; }
  if(a === 'gr'){ tb = v; paint(); return; } if(a === 'gd'){ gd = !gd; bpHaccp.reset(); paint(); try{ D.querySelector('#bpCk .ck-b').scrollTop = 0; }catch(x){} return; } if(a === 'gt'){ bpHaccp.open(Number(v)); paint(); return; }
  if(a === 'all'){ var ks = LL.filter(function(x){ return x.g === tb && !done()[x.k]; }).map(function(x){ return x.k; }), wh = me(), t1 = Date.now(), d1 = ymd(wday()); if(!ks.length) return; tb = ''; edit(function(d){ var o = {}, s = d.days || {}; Object.keys(s).sort().slice(-3).forEach(function(z){ o[z] = s[z]; }); o[d1] = o[d1] || {}; ks.forEach(function(q){ o[d1][q] = {by: wh, at: t1}; }); d.days = o; }); return; }
  if(a === 'lb'){ var lx = find(k); if(lx && W.bpFrigo && bpFrigo.label) bpFrigo.label(lx.lb || lx.n); return; }
  if(!mgr()) return;
  if(a === 'ed'){ ed = !ed; wd = wday().getDay(); paint(); try{ D.querySelector('#bpCk .ck-b').scrollTop = 0; }catch(x){} }
  else if(a === 'wd'){ wd = v === 'b' ? 'b' : Number(v); paint(); }
  else if(a === 'q'){ var x = find(k), w = wd === 'b' ? null : wd; if(x) setQ(k, stp(qty(x, w).v, Number(v), x.u), w); }
  else if(a === 'au'){ var w2 = wd === 'b' ? 'b' : wd; edit(function(d){ if(d.fix && d.fix[k]) delete d.fix[k][w2]; }); }
  else if(a === 'pc'){ var p = Math.min(50, Math.max(0, pct() + Number(v))); edit(function(d){ d.pct = p; }); }
  else if(a === 'off') edit(function(d){ if(/^i\d/.test(k)) d.add = (d.add || []).filter(function(z){ return 'i' + z.inv !== k; }); else if((d.off = d.off || []).indexOf(k) < 0) d.off.push(k); });
  else if(a === 'onn') edit(function(d){ d.off = (d.off || []).filter(function(z){ return z !== k; }); });
 }, true);
 D.addEventListener('change', function(e){ var s = e.target; if(!s.matches || !s.matches('#bpCk [data-pradd]') || !s.value || !mgr()) return; var i = inv().filter(function(z){ return String(z.id) === s.value; })[0]; s.blur(); if(!i) return; var stn = 'pc'; edit(function(d){ d.add = d.add || []; if(!d.add.some(function(z){ return String(z.inv) === String(i.id); })) d.add.push({inv: i.id, n: i.name, u: i.unit, s: stn}); }); });
 setInterval(function(){ if(D.hidden || !D.querySelector('#bpCk [data-prp]')) return; link(); if(Date.now() - at > 60000) pull(); }, 3000);
 /* b38.551: لشاشة «واحدة واحدة» */
 function markK(k){ var who = me(), t = Date.now(), dy = ymd(wday()); edit(function(d){ var o = {}, s = d.days || {}; Object.keys(s).sort().slice(-3).forEach(function(z){ o[z] = s[z]; }); o[dy] = o[dy] || {}; o[dy][k] = {by: who, at: t}; d.days = o; }); }
 W.bpPrep = {mark: markK, todo: function(st){ var d = done(); return list(st).filter(function(x){ return !d[x.k]; }); }, html: html, pull: function(){ link(); pull(); }, reset: function(){ ed = false; gd = false; tb = ''; }, left: function(st){ var d = done(); return list(st).filter(function(x){ return !d[x.k]; }).length; }, list: list, qty: qty, calc: calc, fm: fm, day: function(){ return wday().getDay(); }};
})();
