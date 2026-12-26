/* ===== b38.532 · الصوت: من مراجعة سجل الصوت كله (615 تسجيل، 25/11 ← 25/12) =====
   طبقة خفيفة قبل القارئ الموجود (059.14 + 263)، ما بتغيّرش فيه حاجة:
   1) «… più patatine / più salame piccante» = إضافة على نفس الصنف، مش بيتزا ولا طبق تاني.
   2) الجملة المكمّلة («ben cotta»، «maxi»، «poco pomodoro»، «salsa piccante a parte») بتكمّل آخر صنف اتقال.
   3) جملة وقفت في النص («margherita maxi poco…») بتستنى الكلمة الناقصة.
   4) «domani / sabato alle 19 e 30» = يوم الحجز والساعة.
   5) كلمات المايك بيسمعها غلط دايماً. */
(function(){
 'use strict';
 if(typeof bpAddVoiceLayer !== 'function') return;
 var W = window, IN = 0, P = null, H = null;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function say(t){ try{ bpFlash(t); }catch(e){} }
 var FIX = [[/\bmaximit[aà](?![a-zà-ù])/gi, 'maxi metà'], [/\bmaxim[ao]\b/gi, 'maxi'], [/\bprosciutto\s+(?:i\s+)?funghi\b/gi, 'prosciutto e funghi'], [/\bcotto\s+wurstel\b/gi, 'prosciutto wurstel'], [/\b(pi[uù]|con)\s+(?:isola|zona)\b/gi, '$1 zola'], [/\b(un[ao]?\s+|ho\s+una\s+|due\s+|tre\s+)patatina(?!\s+fritt)(?![a-z])/gi, '$1patatine fritte'], [/(^|(?!salsa|olio)\b[a-zà-ù]+\s+)piccante\s+a\s+parte\b/gi, function(m, a){ return /(salsa|olio|salame)\s*$/i.test(a) ? m : a + 'salsa piccante a parte'; }],
  /* b38.547: «senza piccante, con il piccante a parte» = على جنب بس. و«kebab completo» مش اسم صنف تاني */
  [/\bsenza\s+(?:la\s+|il\s+)?(?:salsa\s+)?(piccante|bianca)\s*,?\s+(?:(?:e|ma|per[oò])\s+)?(?:con\s+)?(?:(?:il|la|lo)\s+)?salsa\s+\1\s+a\s+parte\b/gi, 'salsa $1 a parte'], [/\b(con|pi[uù])\s+(?:il|la|lo)\s+(?=salsa\s+(?:piccante|bianca)\s+a\s+parte\b)/gi, '$1 '], [/\b(kebab|kebap|falafel|hot\s*dog)\s+complet[oaie](?![a-z])/gi, '$1'],
  [/\bsenza\s+(?:il\s+|la\s+)?(?:rosso|sugo|passata|salsa\s+(?:rossa|di\s+pomodoro))(?![a-zà-ù])/gi, 'senza pomodoro']];
 function fix(t){ FIX.forEach(function(f){ t = t.replace(f[0], f[1]); }); if(W.bpBiancaText) t = bpBiancaText(t); return W.bpImpText ? bpImpText(t) : t; }
 /* «senza peperoni» على بيتزا مفيهاش: بنقولها بدل ما تعدّي في السكوت */
 function miss(t){ if(W.bpImpWarn) bpImpWarn(t); try{ var a = []; (arParseOrder(t) || []).forEach(function(x){ if(x.miss && x.p) a.push(x.p.name + ': ' + x.miss.join(', ')); }); if(a.length) setTimeout(function(){ say('⚠️ ' + a.join(' · ') + ' — ' + L('non c’è già di suo', 'مش موجود فيها أصلًا')); }, 700); }catch(e){} }
 function sig(){ var a = []; cart.forEach(function(v, k){ a.push(k + '~' + v.qty + '~' + v.size + '~' + (v.addedIngs || []) + '~' + (v.removedIngs || [])); }); return a.join('|'); }
 function dump(){ var a = []; cart.forEach(function(v, k){ a.push([k, JSON.parse(JSON.stringify(v))]); }); return a; }
 function load(a){ cart.clear(); a.forEach(function(x){ cart.set(x[0], x[1]); }); }
 function pcs(){ var n = 0; cart.forEach(function(v){ n += Number(v.qty) || 0; }); return n; }
 function run(t){ IN++; W.__vlSkip = 1; try{ return bpVoiceSmartFinal(t); }finally{ IN--; W.__vlSkip = 0; } }
 function log(t, fresh){ try{ W.bpVoiceLogRec(t, 'voice', fresh); }catch(e){} }
 function food(k0){ var last = null; cart.forEach(function(v, k){ if(!k0 || k0.indexOf(k) < 0) last = v; }); if(!last) cart.forEach(function(v){ last = v; }); if(!last) return false; var n = String(last.name || ''), p = null; try{ p = allMenu.filter(function(x){ return x.name === n; })[0]; }catch(e){} return /pizz|panin|piadin|calzon|men[uù]|burger|vaschett/i.test((p ? p.category : '') + ' ' + n); }

 /* ---------- 1) إضافة مش صنف ---------- */
 var ADD = /^(.*?[a-zà-ù]{3,})\s+(?:(pi[uù]|con|e|ed)\s+(?:(?:le|i|il|la|del|delle)\s+)?)?(salame\s+piccante|salamino(?:\s+piccante)?|patatine|patate)(?![a-zà-ù])(?!\s+(?:fritt|grigliat|da\b))(.*)$/i;
 function split(t){ /* الإضافات بتتحط في الآخر: «solo carne più patatine e salsa bianca» = «solo carne e salsa bianca» + بطاطس */
  var z = split1(t), b = [], g = 0; if(!z) return null; while(z && g++ < 4){ b.push(z.b); if(z.c && !/^(?:(?:e|ed|poi)\s+)?(?:una?|uno|due|tre|quattro|cinque|sei|ho|\d+)(?![a-zà-ù])/i.test(z.c)){ var j = z.a + ' ' + z.c, y = split1(j); if(y){ z = y; continue; } return {a: j, b: b, c: ''}; } return {a: z.a, b: b, c: z.c}; } return null;
 }
 function adds(l){ var n = pcs(), ok = true; l.forEach(function(x){ if(run(x) !== 'add' || pcs() !== n) ok = false; }); return ok; }
 function split1(t){
  if(/\b(?:met[aà]|mezz[ao]|quart[oi]|gusti)(?![a-zà-ù])/i.test(t)) return null; var m = ADD.exec(t); if(!m) return null;
  var w = m[1].trim().split(/\s+/).pop().toLowerCase(), pat = /^patat/i.test(m[3]);
  if(/^(una?|uno|due|tre|quattro|cinque|sei|\d+|porzion[ei]|di|men[uù]|ho|dopo|baby|maxi|pizza|senza|poc[oa]|doppi[oa]|il|la|le|i|coca|fanta|acqua|sprite|birra)$/.test(w)) return null;
  if(pat ? /^(wurstel|würstel|tonno)$/.test(w) : !m[2]) return null;
  if(pat && !m[2] && !/\b(kebab|kebap|falafel|solo)\b/i.test(m[1]) && !/^(prosciutto|diavola|funghi|margherita)$/.test(w)) return null;
  return {a: m[1].trim(), b: 'più ' + (pat ? 'patatine' : 'salame piccante'), c: m[4].trim()};
 }

 /* ---------- 4) يوم الحجز ---------- */
 var DN = ['domenica', 'lunedi', 'martedi', 'mercoledi', 'giovedi', 'venerdi', 'sabato'], MN = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
 var RD = /(?:^|\s)(?:(?:per|di)\s+)?(dopodomani|domani|(?:luned|marted|mercoled|gioved|venerd)[iì]|sabato|domenica|il\s+\d{1,2}\s+(?:gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre))(?:\s+(?:prossim[ao]|sera|mattina|pomeriggio|a\s+pranzo|a\s+cena))*(?![a-zà-ù])/i;
 function when(t){
  if(/\bvia\s+(?:domenica|sabato)/i.test(t)) return null; var m = RD.exec(t); if(!m) return null; var d = new Date(), w = m[1].toLowerCase().replace(/ì/g, 'i'), k; d.setHours(0, 0, 0, 0);
  if(w === 'domani') d.setDate(d.getDate() + 1); else if(w === 'dopodomani') d.setDate(d.getDate() + 2); else if((k = /^il\s+(\d{1,2})\s+(\w+)/.exec(w))){ var mo = MN.indexOf(k[2]), dd = +k[1]; if(dd < 1 || dd > 31) return null; var y = d.getFullYear(); d = new Date(y, mo, dd); if(d.getTime() < Date.now() - 864e5) d = new Date(y + 1, mo, dd); } else { k = (DN.indexOf(w) - d.getDay() + 7) % 7; d.setDate(d.getDate() + k); }
  var h = '', hm = /\b(?:alle(?:\s+ore)?|ore|per\s+le|verso\s+le)\s+(\d{1,2})(?:\s*[:.]\s*|\s+e\s+|\s+)(\d{2})(?!\d)/i.exec(t); if(hm && +hm[2] < 60 && +hm[1] < 24) h = ('0' + (+hm[1] >= 1 && +hm[1] <= 10 ? +hm[1] + 12 : +hm[1])).slice(-2) + ':' + hm[2]; else try{ h = parseSpokenTimeSlot(t) || ''; }catch(e){} if(!/^\d{1,2}:\d{2}$/.test(h)) h = ''; return {day: d.getTime(), h: h, t: t.replace(RD, ' ').replace(/\bper\s*$/i, '').replace(/\s+/g, ' ').trim()};
 }
 function book(q){
  var n = new Date(); n.setHours(0, 0, 0, 0); if(q.day === n.getTime() && !q.h) return; var d = new Date(q.day), s = L(d.toLocaleDateString('it-IT', {weekday: 'long', day: 'numeric', month: 'long'}), d.toLocaleDateString('ar-EG', {weekday: 'long', day: 'numeric', month: 'long'}));
  setTimeout(function(){ try{ if(q.h){ bpOrari.when(q.day + (+q.h.split(':')[0]) * 36e5 + (+q.h.split(':')[1]) * 6e4); say('📅 ' + s + ' · ' + q.h); } else { bpOrari.open(true, q.day); say('📅 ' + s + ': ' + L('scegli l’ora', 'اختار الساعة')); } }catch(e){ console.warn('[voce2]', e); } }, 350);
 }

 /* ---------- 2) و 3) ---------- */
 var CONT = /^(?:(?:e|ed|poi)\s+)?(?:poc[oa]\b|doppi[oa]\b|ben\s+cott|maxi\b|baby\b|con\b|pi[uù](?![a-zà-ù])|senza\b|solo\s|tagliat|non\s+tagliat|bordo|integrale\b|(?:la\s+)?(?:salsa|salse|olio|maionese|ketchup)\b.*\ba\s+parte$)/i, HANG = /\s(poc[oa]|senza|con|doppi[oa]|pi[uù]|extra)$/i;
 function again(t){ /* نعيد آخر جملة مع التكملة من الأول، ولو النتيجة مش منطقية نرجّع كل حاجة زي ما كانت */
  if(!P || Date.now() - P.at > 90000 || sig() !== P.sig || P.n < 1) return null; if(/\s(?:una?|due|tre|quattro|\d+)\s+[a-z]{4,}/i.test(' ' + t) && !/\ba\s+parte/i.test(t) || /\b(?:men[uù]|pizz[ae]|panin[oi]|piadin[ae]|calzon[ei])(?![a-zà-ù])/i.test(t)) return null;
  var now = dump(), before = pcs(), o = P, r, dir = split(o.t + ' ' + t); if(!dir) load(o.pre); try{ r = dir ? (adds(dir.b.slice(-1)) ? 'add' : 'search') : run(o.t + ' ' + t); }catch(e){ r = 'search'; }
  if(r !== 'add' || pcs() !== before || cart.size > now.length || sig() === o.sig){ load(now); try{ renderCart(); }catch(e){} return null; }
  P = {t: o.t + ' ' + t, pre: o.pre, sig: sig(), at: Date.now(), n: 1}; try{ renderCart(); }catch(e){} return r;
 }
 bpAddVoiceLayer(70, function(t, next){
  if(IN) return next(t); var q = null, r, m, s, t0 = String(t || '').trim(), fr = !cart.size; t = t0; W.__vlFull = t0; try{ W.bpVoiceLogPre(); }catch(e){} if(typeof bpVoiceLang === 'function' && /^ar/.test(bpVoiceLang())) return next(t);
  try{
   if(H && Date.now() - H.at < 25000 && !/^(?:una?|uno|due|tre|quattro|\d)/i.test(t)){ if(!new RegExp('^' + H.w + '\\b', 'i').test(t) && !/^(?:poc|doppi|senza|con|pi)/i.test(t)) t = H.w + ' ' + t; } H = null;
   t = fix(t); if(/\bsenza\b/i.test(t)) miss(t);
   if((m = HANG.exec(t))){ H = {w: m[1], at: Date.now()}; t = t.replace(HANG, '').trim(); setTimeout(function(){ say('🎤 «' + m[1] + '…» ' + L('cosa? Dillo ancora', 'إيه؟ قول الكلمة تاني')); }, 500); }
   if((q = when(t))) t = q.t || t;
   if(q && !q.t){ book(q); return 'add'; }
   if(cart.size && CONT.test(t) && (r = again(t))){ log(t0, false); return done(r); }
   var pre = dump(), k0 = pre.map(function(x){ return x[0]; }), n0 = pcs();
   if((s = split(t))){
    r = run(s.a); if(r === 'add' && food(k0)){ if(!adds(s.b)){ load(pre); s = null; } else { if(s.c) run(s.c); log(t0, fr); P = null; try{ renderCart(); }catch(e){} return done('add'); } } else { load(pre); s = null; } }
   var full = false; try{ full = bpVoiceIsFullOrder(t); }catch(e){}
   r = next(t); P = r === 'add' && !full ? {t: t, pre: pre, sig: sig(), at: Date.now(), n: cart.size - pre.length} : null; return done(r);
  }catch(e){ console.warn('[voce2]', e); return next(t); }
  function done(x){ if(q) book(q); return x; }
 });
 W.bpVoce2 = {fix: fix, split: split, when: when};
})();
