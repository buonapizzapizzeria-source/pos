/* ===== b38.481 · «الأدوات» (Strumenti) والإعدادات من غير تكرار =====
   الأدوات = اللي بيتلمس وسط الشغل بس (صوت، طباعة تلقائية، تنبيه التأخير، طاولات، ليل/نهار، لغة، تغيير المستخدم، خروج).
   الصلاحيات والعروض والأتمتة وشكل السلة وApp = صفوف في الإعدادات (bpSetHub.extra). الطابعات والإشعارات والدليل كانوا موجودين هناك أصلًا.
   اللي مالوش تاب إعدادات بيشوف كل أدواته هنا زي الأول. الأزرار القديمة في #userBar زي ما هي ومخفية بس، والدوسة بتروح لها. (role=switch بيفضّل اللوحة مفتوحة بعد الدوسة. span مش button عشان ستايل الهيدر القديم ما يمسكهاش)
   الرجوع على الجهاز: localStorage.bp_tl_ui='0' */
(function(){
 'use strict';
 var D = document, W = window, R = D.documentElement; if(W.bpStrum) return;
 try{ if(localStorage.getItem('bp_tl_ui') === '0') return; }catch(e){}
 /* b38.559: اسم البرنامج نفسه (اختيار صاحبه 26/12)، غير اسم المحل */
 W.bpProdotto = W.bpProdotto || {name: function(){ return L('Fornissimo', 'فورنيسيمو'); }, sub: function(){ return L('', '(الفرن على أصوله)'); }, own: 'Bahyeldin Ahmed Hamdy'};
 function id(x){ return D.getElementById(x); }
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function q(s){ return s.charAt(0) === '#' ? id(s.slice(1)) : (id('userBar') || D).querySelector(s); }
 function vis(b){ return !!b && !b.classList.contains('hidden') && getComputedStyle(b).display !== 'none'; }
 function off(c){ return function(b){ return !b.classList.contains(c); }; }
 /* [المفتاح، الزرار الأصلي، أيقونة، طلياني، عربي، الحالة، في الإعدادات؟] */
 var A = [
  ['snd', '#bpQuietBtn', '🔔', 'Suoni e avvisi', 'الصوت والتنبيه', function(){ return !(W.bpIsQuiet && bpIsQuiet()); }],
  ['apr', '#autoPrintToggleBtn', '🖨️', 'Stampa da sola', 'طباعة لوحدها', off('ap-off')],
  ['late', '#bp35LateBtn', '🚨', 'Allarme ritardi', 'تنبيه التأخير', off('off')],
  ['sqc', '#bpSqBtn', '📣', 'Chiama un collega', 'رن على حد'],
  ['tav', '#resOpenBtn', '🍽️', 'Tavoli', 'حجز الطاولات'],
  ['thm', '#bpThemeBtn', '🌙', 'Modo notte', 'وضع الليل', function(){ return R.classList.contains('bp-dark') || D.body.classList.contains('dark-mode'); }],
  ['lng', '#bpLangBtn', '🌐', 'العربية', 'Italiano'],
  ['acc', '#bpAccBtn', '🛡️', 'Accessi staff', 'صلاحيات الحسابات', null, 1],
  ['pro', '#promoBtn', '🏷️', 'Promo', 'العروض', null, 1],
  ['aut', '#autoBtn', '🤖', 'Automazioni', 'الأتمتة', null, 1],
  ['psh', '#pushBtn', '📲', 'Notifiche', 'الإشعارات', null, 1],
  ['thr', '#thermalToggleBtn', '🧾', 'Termica RawBT', 'حراري RawBT', off('ap-off'), 1],
  ['dir', '#directPrintBtn', '🔌', 'Diretta ESC/POS', 'مباشر ESC/POS', off('dp-off'), 1],
  ['cpt', '#bpCpTog', '🛒', 'Aspetto carrello', 'شكل السلة', null, 1],
  ['app', '#bpAppBtn', '📦', 'App', 'التطبيق', null, 1],
  ['gui', '#bpStrRm', '📖', 'Guida', 'الدليل', null, 1]
 ], KN = '#soundToggleBtn,#bpVerBtn,#pkExitBtn,#pkUiMinus,#pkUiPlus,[onclick*="doLogout"],[onclick*="playOrderChime"],' + A.map(function(a){ return a[1]; }).join(',');
 function hasSet(){ var t = W.BP_TABS && BP_TABS[W.BP_ROLE]; return !!t && t.indexOf('settings') >= 0 && !!W.bpSetHub && !!id('settingsTab'); }
 /* من غير ما نلمس class لو زي ما هو: classList.add بيصحّي الـobserver حتى لو مفيش تغيير */
 function cls(c, v){ if(R.classList.contains(c) !== v) R.classList.toggle(c, v); }
 function open(){ var u = id('userBar'); return !!u && R.classList.contains('pos64') && !R.classList.contains('bp-shut') && !u.classList.contains('hidden') && id('app') && !id('app').classList.contains('hidden'); }
 /* b38.555: كل زرار ليه رسمته: اللي مكتوبة فيه، أو من القايمة دي، أو من معنى اسمه */
 var IC = {bpVmBtn: '🎙️', bpHcBtn: '🗂️', bpLvBtn: '👂', bpMtBtn: '📍', bpAccBtn: '🛡️', bpAppBtn: '📦', autoBtn: '🤖', promoBtn: '🏷️', bpGuideFab: '📘', bpVlogBtn: '🗣️', bpCpTog: '🛒'}, EM = /\p{Extended_Pictographic}/u;
 function name(b){ return (b.title || b.textContent).replace(/[\p{Extended_Pictographic}\uFE0F\u200D]+/gu, '').trim(); }
 function ico(b){ if(IC[b.id]) return IC[b.id]; var m = /\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/u.exec(b.textContent) || /\p{Extended_Pictographic}\uFE0F?/u.exec(b.title || ''); if(m) return m[0]; var t = (b.id + ' ' + b.title + ' ' + b.textContent).toLowerCase(); return [[/voce|voice|mic|صوت/, '🎙️'], [/stamp|print|طباع/, '🖨️'], [/mappa|map|vai|خريط|روح/, '📍'], [/menu|منيو/, '🍕'], [/guida|دليل/, '📘'], [/cassa|كاس/, '💶'], [/client|زبون|زباين/, '👤'], [/report|تقرير/, '📊'], [/foto|صور/, '📷'], [/online|أونلاين/, '🌐'], [/lingua|لغة/, '🌍'], [/chiam|telef|مكالم/, '📞']].filter(function(x){ return x[0].test(t); }).map(function(x){ return x[1]; })[0] || '✨'; }
 function tile(a){ var b = q(a[1]), s = a[5] ? a[5](b) : null, n = b.querySelector('.rb'), k = n && n.style.display !== 'none' ? n.textContent.trim() : ''; return '<span role="' + (s == null || a[0] === 'snd' ? 'button' : 'switch') + '" tabindex="0" data-tl2="' + a[0] + '" class="' + (s ? 'on' : s === false ? 'of' : '') + '"' + (s == null ? '' : a[0] === 'snd' ? ' aria-pressed="' + s + '"' : ' aria-checked="' + s + '"') + '><i>' + a[2] + (k ? '<u>' + E(k) + '</u>' : '') + '</i><b>' + L(a[3], a[4]) + '</b>' + (s == null ? '' : '<small>' + (s ? L('acceso', 'شغال') : L('spento', 'مقفول')) + '</small>') + '</span>'; }
 function paint(){
  var u = id('userBar'); if(!u) return; cls('bp-tl2', true); cls('bp-rbx', ((W.BP_TABS && BP_TABS[W.BP_ROLE]) || []).indexOf('loyalty') >= 0); var p = id('bpTl2'); if(!open()) return;
  if(!p){ p = D.createElement('div'); p.id = 'bpTl2'; p.setAttribute('data-noar', '1'); p.addEventListener('click', tap); u.parentNode.insertBefore(p, u.nextSibling); p.addEventListener('keydown', function(e){ if((e.key === 'Enter' || e.key === ' ') && e.target.hasAttribute('data-tl2')){ e.preventDefault(); e.target.click(); } }); }
  var st = hasSet(), h = '<div class="g">' + A.filter(function(a){ return (!a[6] || !st) && vis(q(a[1])); }).map(tile).join('');
  [].forEach.call(u.children, function(b, i){ if(b.tagName === 'BUTTON' && !b.matches(KN) && vis(b)) h += '<span role="button" tabindex="0" data-tl2="n:' + i + '" data-f="' + E(b.id) + '"><i>' + ico(b) + '</i><b>' + E(name(b)) + '</b></span>'; });
  if(st) h += '<span role="button" tabindex="0" data-tl2="set"><i></i><b>' + L('Impostazioni', 'الإعدادات') + '</b></span>';
  h += '</div>'; var v = id('bpVerBtn'), lo = q('[onclick*="doLogout"]'), ex = id('pkExitBtn'), ch = q('[onclick*="playOrderChime"]'), m = id('userEmail'), old = v && !/✓/.test(v.title);
  h += '<div class="f">' + (ch ? '<span role="button" tabindex="0" data-tl2="chm">' + L('Prova', 'جرّب الصوت') + '</span>' : '') + (vis(lo) ? '<span role="button" tabindex="0" data-tl2="usr">' + L('Cambia utente', 'غيّر المستخدم') + '</span>' : '') + (vis(ex) ? '<span role="button" tabindex="0" class="x" data-tl2="exi">' + L('Esci', 'خروج') + '</span>' : '') + '</div>';
  /* b38.564: كارت واحد: المحل والحساب، وتحتهم اسم البرنامج وتوقيع صاحبه */
  var sn = '', lg = '', ap = null; try{ sn = String(TemplateConfig.get('restaurant.name', '') || ''); lg = String(TemplateConfig.get('restaurant.logoUrl', '') || ''); }catch(e){} try{ ap = W.bpApp && bpApp.info; if(W.bpApp && !ap && !p.__ai && bpApp.v >= 106){ p.__ai = 1; bpApp.send({t: 'info'}); } }catch(e){}
  h += '<div class="id"><div class="v">' + (lg ? '<img alt="" src="' + E(lg) + '">' : '') + '<span class="sh"><b><bdi>' + E(sn) + '</bdi></b><small><bdi>' + E(String(m && (m.getAttribute('data-base') || m.textContent) || '').split(' · ')[0]) + '</bdi></small></span>' + (v ? '<span role="button" tabindex="0" data-tl2="ver" class="' + (old ? 'up' : '') + '"><bdi>' + E(v.textContent.trim()) + '</bdi> ' + (old ? '⬆️ ' + L('Aggiorna', 'حدّث') : '✓') + '</span>' : '') + '</div>';
  h += '<div class="fz"><i>🔥</i><b>' + W.bpProdotto.name() + '</b>' + (W.bpProdotto.sub() ? '<small>' + W.bpProdotto.sub() + '</small>' : '') + '<em>' + L('Ideato e realizzato da', 'فكرة وتنفيذ') + ' <bdi>' + E(W.bpProdotto.own) + '</bdi>' + (ap && ap.mail ? ' · <bdi>' + E(ap.mail) + '</bdi>' : '') + '</em></div></div>';
  var dr = L('ltr', 'rtl'); if(p.dir !== dr) p.dir = dr; if(p.__h !== h){ p.__h = h; p.innerHTML = h; }
  /* الصفحة كلها في شاشة واحدة: الارتفاع = من مكان اللوحة لآخر الشاشة، والصفوف بتتقسم عليه */
  var ng = p.querySelectorAll('.g>[data-tl2]').length, y = Math.max(0, Math.round(p.getBoundingClientRect().top + (W.scrollY || 0))), hh = y + '|' + W.innerHeight + '|' + ng;
  if(y < 200 && p.__y !== hh){ p.__y = hh; p.style.setProperty('--ty', y + 'px'); p.style.setProperty('--n3', Math.ceil(ng / 3)); p.style.setProperty('--n6', Math.ceil(ng / 6)); }
 }
 function shut(){ var c = id('bpCollapseBtn'); if(c && open()) c.click(); }
 function tap(e){
  var b = e.target.closest('[data-tl2]'); if(!b) return; e.stopPropagation(); var k = b.getAttribute('data-tl2'), a = A.filter(function(x){ return x[0] === k; })[0]; try{ navigator.vibrate && navigator.vibrate(8); }catch(z){}
  if(k === 'set'){ shut(); switchTab('settings'); return; }
  var o = a ? q(a[1]) : k === 'chm' ? q('[onclick*="playOrderChime"]') : k === 'usr' ? q('[onclick*="doLogout"]') : k === 'exi' ? id('pkExitBtn') : k === 'ver' ? id('bpVerBtn') : id('userBar').children[+k.slice(2)];
  if(o) o.click(); [60, 500, 1400].forEach(function(t){ setTimeout(paint, t); });
 }
 function click(s){ return function(){ var b = q(s); if(b) b.click(); }; }
 function has(s){ return function(){ var b = q(s); return !!b && b.style.display !== 'none' && !b.classList.contains('hidden'); }; }
 function rows(){ if(W.bpSetHub && bpSetHub.extra) bpSetHub.extra([
  {id: 'acc', g: 'sys', ic: '🛡️', k: '#b42318', t: 'Accessi staff', a: 'صلاحيات الحسابات', d: 'Giorni, orari e permessi di ognuno', da: 'أيام كل واحد وساعاته واللي مسموح له', run: click('#bpAccBtn'), show: has('#bpAccBtn')},
  {id: 'aut', g: 'ord', ic: '🤖', k: '#5925dc', t: 'Automazioni', a: 'الأتمتة', d: 'Messaggi che partono da soli', da: 'رسايل بتطلع لوحدها للزباين', run: click('#autoBtn'), show: has('#autoBtn')},
  {id: 'pro', g: 'ord', ic: '🏷️', k: '#e8590c', t: 'Promo', a: 'العروض', d: 'Sconti e offerte automatiche', da: 'الخصومات والعروض اللي بتتحسب لوحدها', run: click('#promoBtn'), show: has('#promoBtn')},
  {id: 'alg', g: 'ord', ic: '⚠️', k: '#b42318', t: 'Allergeni', a: 'الحساسية', d: 'Cosa contiene ogni ingrediente, per i clienti', da: 'كل مكوّن فيه إيه، عشان الزبون يشوفه', run: function(){ W.bpAllergeni && bpAllergeni.open(); }, show: function(){ return !!W.bpAllergeni; }},
  {id: 'imp', g: 'ord', ic: '🧠', k: '#5925dc', t: 'Cosa ha capito', a: 'سمع إيه واتحفظ إيه', d: 'Voce e foto: correggi e impara per sempre', da: 'سجل الصوت والصور، والتصليح اللي بيتعلمه على طول', run: function(){ bpImpara.open(); }, show: function(){ return !!W.bpImpara; }},
  {id: 'prs', g: 'ord', ic: '🖨️', k: '#7a4a12', t: 'Stampa all’ora di inizio', a: 'الطباعة وقت البداية', d: 'Il foglio esce quando è ora di iniziare', da: 'الورقة تطلع لوحدها لما ييجي وقت الأوردر', run: function(){ W.bpPrintStart && bpPrintStart.sheet(); }, show: function(){ return !!W.bpPrintStart; }},
  {id: 'app', g: 'sys', ic: '📦', k: '#1d4ed8', t: 'App', a: 'التطبيق', d: 'Allarme forno, blocco schermo, file', da: 'منبه الفرن وقفل الشاشة والملفات', run: click('#bpAppBtn'), show: has('#bpAppBtn')},
  {id: 'cpt', g: 'loc', ic: '🛒', k: '#0f766e', t: 'Aspetto del carrello', a: 'شكل السلة', d: 'Pro o classico', da: 'Pro أو الكلاسيك', run: click('#bpCpTog'), show: function(){ return W.bpVoceCfg && bpVoceCfg.oldOn() && has('#bpCpTog')(); }},
  {id: 'myv', g: 'snd', ic: '🎙️', k: '#b3261e', t: 'La mia voce', a: 'النداء بصوتي', d: 'Forno e nuovi ordini: spenta, accesa o obbligatoria', da: 'الفرن والأوردر الجديد: مقفول أو شغال أو إجباري', run: function(){ bpVoceCfg.open(); }, show: function(){ return !!(W.bpVoceCfg && W.bpVoceMia); }, st: function(){ var c = bpVoceMia.cfg(); return !c.on ? L('spenta', 'مقفول') : c.f ? L('obbligatoria', 'إجباري') : L('accesa', 'شغال'); }},
  {id: 'old', g: 'sys', ic: '🕰️', k: '#6d5a3a', t: 'Schermate di prima', a: 'الشاشات القديمة', d: 'Di norma restano chiuse', da: 'مقفولة إلا لو فتحتها من هنا', run: function(){ bpVoceCfg.old(); }, show: function(){ return !!W.bpVoceCfg; }, st: function(){ return bpVoceCfg.oldOn() ? L('accese', 'مفتوحة') : L('chiuse', 'مقفولة'); }}
 ]); }
 new MutationObserver(function(){ setTimeout(paint, 0); }).observe(R, {attributes: true, attributeFilter: ['class']});
 setInterval(function(){ if(!D.hidden) paint(); }, 1000); if(D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function(){ rows(); paint(); }); else { rows(); paint(); }
 W.bpStrum = {paint: paint};
})();
