/* ===== b38.432 · Impostazioni زي أندرويد: قايمة أيقونات، كل قسم صف، والدوسة تفتح القسم لوحده =====
   الكروت القديمة وأزرارها زي ما هي في مكانها؛ هنا إظهار وإخفاء بس. أي كارت جديد يدخل القايمة لوحده. رجوع للشكل القديم: localStorage.bp_set_hub='0'. */
(function(){
 'use strict';
 if(window.bpSetHub) return; try{ if(localStorage.getItem('bp_set_hub') === '0') return; }catch(e){}
 function L(it, ar){ return window.bpL ? bpL(it, ar) : it; }
 function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function T(){ return document.getElementById('settingsTab'); }
 var GR = [['loc', 'Il locale', 'المحل'], ['st', 'Stampa', 'الطباعة'], ['ord', 'Ordini e clienti', 'الأوردرات والزباين'], ['snd', 'Suoni e avvisi', 'الأصوات والتنبيهات'], ['voc', 'Voce e lingua', 'الصوت واللغة'], ['eur', 'Cassa e report', 'الخزنة والتقارير'], ['sys', 'Sistema', 'النظام'], ['alt', 'Altro', 'حاجات تانية']];
 /* [شرط، مجموعة، أيقونة، لون، عنوان، عربي، شرح، شرح عربي] */
 var MAP = [
  [/^Dati attivit|^بيانات النشاط/i, 'loc', '🏪', '#b42318', 'Dati del locale', 'بيانات المحل', 'Nome, indirizzo, telefono, logo', 'الاسم والعنوان والتليفون واللوجو'],
  ['bp388Def', 'loc', '⚙️', '#7c3aed', 'Ordine nuovo', 'الأوردر الجديد', 'Tipo, pagamento, tempi, consegna', 'النوع والدفع والوقت والتوصيل'],
  ['bpShiftCard', 'loc', '🕒', '#6941c6', 'Turni', 'الورديات', 'Mattina e sera', 'صباحي ومسائي'],
  ['bpP5Card', 'loc', '🔥', '#d92d20', 'Orario smart e picco', 'الوقت الذكي والزحمة', 'Tempi automatici quando c’è tanto lavoro', 'المواعيد لوحدها وقت الزحمة'],
  ['bpPlanCard', 'loc', '🧭', '#0e7490', 'Piano di lavoro', 'خطة الشغل', 'Forno, cucina, fasce orarie', 'الفرن والمطبخ والمواعيد'],
  ['bpSalaSet', 'loc', '📣', '#e8590c', 'Sala ed eventi', 'الصالة والحفلات', 'Numeri di chiamata, schermi TV', 'أرقام النداء وشاشات العرض'],
  [/^Opzioni scontrino|^خيارات الإيصال/i, 'st', '🧾', '#b54708', 'Opzioni scontrino', 'خيارات الفيشة', 'Cosa stampare e quando', 'إيه اللي يتطبع وإمتى'],
  [/^Thermal Fonts|^الخطوط الحرارية/i, 'st', '🔠', '#175cd3', 'Ingredienti e caratteri', 'المكونات والحروف', 'Ricevuta a schermo e nel browser', 'وصل الشاشة والمتصفح'],
  [/^Stampa & Stampanti|^الطباعة والطابعات/i, 'st', '🖨️', '#175cd3', 'Stampanti', 'الطابعات', 'Collegamento, prova, coda', 'التوصيل والتجربة'],
  ['bpUpCfg', 'ord', '💡', '#a16207', 'Suggerimenti di vendita', 'اقتراحات البيع', 'Proposte sotto il carrello', 'اقتراحات تحت السلة'],
  ['bpCdCard', 'ord', '🖥️', '#0f766e', 'Schermo cliente', 'شاشة الزبون', 'Secondo schermo in cassa', 'الشاشة التانية على الكاشير'],
  ['bpTCcard', 'ord', '📱', '#1d4ed8', 'Pagina tracking', 'صفحة تتبّع الأوردر', 'Quello che vede il cliente', 'اللي الزبون بيشوفه'],
  ['bpCcSet', 'ord', '⚠️', '#b54708', 'Reclami clienti', 'الشكاوى', 'Motivi e regole', 'الأسباب والقواعد'],
  ['bpCallCfg', 'ord', '📞', '#16794b', 'Telefonate', 'المكالمات', '', ''], ['bpOcfCfg', 'ord', '📋', '#7c5e10', 'Schede ordini', 'كروت الأوردرات', '', ''], ['bpVSet', 'ord', '🎟️', '#be185d', 'Buoni e voucher', 'الكوبونات', '', ''],
  [/^Audio & Notifiche|^الصوت والإشعارات/i, 'snd', '🔔', '#16794b', 'Suoni e notifiche', 'الأصوات والإشعارات', 'Campanello, volume, avvisi', 'الجرس ومستوى الصوت'],
  [/^Avvisi radar|^تنبيهات رادار/i, 'snd', '🚨', '#dc2626', 'Avvisi urgenze', 'تنبيه المستعجل', 'Quando un ordine è in ritardo', 'لما الأوردر يتأخر'],
  ['bpwCard', 'snd', '⏳', '#b54708', 'Ordini in sospeso', 'الأوردرات المعلّقة', 'Promemoria', 'تذكير'],
  ['bp388Voc', 'voc', '📖', '#0f766e', 'Dizionario vocale', 'قاموس الكلام', 'Parole che il programma capisce', 'الكلام اللي البرنامج بيفهمه'],
  [/^Gestore Traduzioni|^مدير الترجمات/i, 'voc', '🌐', '#5925dc', 'Traduzioni', 'الترجمة', 'Italiano e arabo', 'طلياني وعربي'],
  ['bpDayCashCard', 'eur', '💵', '#16794b', 'Chiusura cassetto', 'قفل الدرج', 'Conteggio di fine giornata', 'عدّ آخر اليوم'],
  ['bpRepCard', 'eur', '📊', '#1d4ed8', 'Report', 'التقارير واليوميات', 'Giorni, settimane, mesi', 'أيام وأسابيع وشهور'],
  [/^Account & Sistema|^الحساب والنظام/i, 'sys', '👤', '#344054', 'Account', 'الحساب', 'Accesso, versione, dispositivo', 'الدخول والإصدار والجهاز'],
  ['bpDeviceRoleCard', 'sys', '📟', '#344054', 'Ruolo del dispositivo', 'دور الجهاز', 'Cassa, cucina, monitor', 'كاشير، مطبخ، متابعة'],
  ['bpTemplateCard', 'sys', '🧩', '#7c3aed', 'Modello del programma', 'قالب البرنامج', 'Funzioni accese e spente', 'الميزات المفتوحة والمقفولة'],
  ['bpGqCard', 'sys', '🗺️', '#1a73e8', 'Google Maps', 'خرائط جوجل', 'Quota del mese', 'استهلاك الشهر'],
  [/^Gestione Rapida|^الإدارة السريعة/i, 'sys', '🛠️', '#7c5e10', 'Gestione rapida', 'أدوات سريعة', 'Menu, prezzi, backup', 'المنيو والأسعار والنسخ'],
  ['bpGuideCard', 'sys', '📘', '#2456c9', 'Guida', 'دليل الاستخدام', 'Tutto spiegato, italiano e arabo', 'شرح كل حاجة، عربي وطلياني']
 ];
 /* b38.481: موجودين كاملين في مكان تاني (الكاسا، المنيو، المخزون): يظهروا بالبحث بس. bpSetHub.extra = صفوف بتفتح شاشة (428) */
 var DUP = ['bpDayCashCard', /^Gestione Rapida|^الإدارة السريعة/i], XT = [];
 function dup(c){ var h = head(c); return DUP.some(function(x){ return typeof x === 'string' ? x === c.id : x.test(h); }); }
 function xs(){ return XT.filter(function(x){ try{ return x.show(); }catch(e){ return false; } }); }
 var ui = null, cur = null, y0 = 0, sig = '';
 function cards(){
  var t = T(), a = []; if(!t) return a;
  [].forEach.call(t.children, function(c){ if(c === ui || c.classList.contains('topline') || /^(STYLE|SCRIPT)$/.test(c.tagName)) return; if(c.classList.contains('bp-set-grid')) [].push.apply(a, [].slice.call(c.children)); else a.push(c); });
  return a.filter(function(c){ return c.style.display !== 'none' && !c.hidden && !c.classList.contains('hidden') && c.textContent.trim(); });
 }
 function head(c){ var h = c.querySelector('h2,h3,h4,summary,b'); return (h ? h.textContent : c.textContent).replace(/\s+/g, ' ').replace(/📖 ?Readme/, '').trim(); }
 function info(c){
  if(c.__sh) return c.__sh; var h = head(c), m = MAP.filter(function(x){ return typeof x[0] === 'string' ? x[0] === c.id : x[0].test(h); })[0];
  if(m) return c.__sh = {g: m[1], ic: m[2], k: m[3], t: m[4], a: m[5], d: m[6], da: m[7]};
  var i = c.querySelector('.bp-set-ico'), em = (h.match(/^\p{Extended_Pictographic}/u) || [''])[0], p = h.replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, '').split(' · '), ar = p.filter(function(x){ return /[\u0600-\u06FF]/.test(x); })[0], it = p.filter(function(x){ return !/[\u0600-\u06FF]/.test(x); })[0];
  return c.__sh = {g: 'alt', ic: i ? i.textContent.trim() : (em || '🔧'), k: '#6d5a3a', t: (it || ar || '').slice(0, 44), a: (ar || it || '').slice(0, 44), d: '', da: ''};
 }
 function rowH(n, i){ return '<button type="button" class="sh-r" data-sh="' + n + '"><span class="sh-i" data-f="' + esc(i.t) + '" style="--k:' + i.k + '">' + esc(i.ic) + '</span><span class="sh-t"><b>' + esc(L(i.t, i.a)) + '</b>' + (i.d ? '<small>' + esc(L(i.d, i.da)) + '</small>' : '') + '</span>' + (i.st ? '<em>' + esc(i.st()) + '</em>' : '') + '<i aria-hidden="true">›</i></button>'; }
 function list(force){
  var C = cards(), q = (ui.querySelector('input').value || '').trim().toLowerCase(), s = C.map(function(c){ return c.id || head(c).slice(0, 12); }).join('|') + '|' + q + '|' + L('i', 'a') + xs().map(function(x){ return x.id + (x.st ? x.st() : ''); }).join() + (window.bpRcStudio ? 1 : 0); if(!force && s === sig) return; sig = s;
  C.forEach(function(c){ if(!c.__shS){ c.__shS = 1; c.scrollIntoView = function(o){ var t = T(); if(t && t.classList.contains('sh') && cur !== c) open(c); return Element.prototype.scrollIntoView.call(c, o); }; } });
  var mgr = document.body.getAttribute('data-role') === 'manager', dz = {ic: '🎨', k: '#a93226', t: 'Disegna lo scontrino', a: 'صمّم الوصل', d: 'Quanti fogli, cosa c’è in ognuno, caratteri', da: 'كام ورقة، وإيه في كل ورقة، والخطوط'};
  var hit = function(c){ var i = info(c); return !q ? !dup(c) : (i.t + ' ' + i.a + ' ' + i.d + ' ' + i.da).toLowerCase().indexOf(q) >= 0 || c.textContent.toLowerCase().indexOf(q) >= 0; }, h = '';
  GR.forEach(function(g){ var r = ''; if(g[0] === 'st' && mgr && window.bpRcStudio && (!q || (dz.t + dz.a + dz.d + dz.da).toLowerCase().indexOf(q) >= 0)) r += rowH('rc', dz); C.map(function(c, n){ return [c, n]; }).filter(function(x){ return info(x[0]).g === g[0] && hit(x[0]); }).sort(function(a, b){ return ord(a[0]) - ord(b[0]); }).forEach(function(x){ r += rowH(x[1], info(x[0])); }); xs().forEach(function(x){ if(x.g === g[0] && (!q || (x.t + ' ' + x.a + ' ' + x.d + ' ' + x.da).toLowerCase().indexOf(q) >= 0)) r = rowH('x:' + x.id, x) + r; }); if(r) h += '<h4>' + L(g[1], g[2]) + '</h4><div class="sh-g">' + r + '</div>'; });
  ui.querySelector('.sh-l').innerHTML = h || '<p class="sh-n">' + L('Nessuna impostazione trovata', 'مفيش إعداد بالاسم ده') + '</p>'; ui.__c = C;
 }
 function ord(c){ var h = head(c), i = 0; for(; i < MAP.length; i++) if(typeof MAP[i][0] === 'string' ? MAP[i][0] === c.id : MAP[i][0].test(h)) return i; return 99; }
 function open(c){
  var t = T(), i = info(c); if(cur) cur.classList.remove('sh-cur'); else y0 = window.pageYOffset; cur = c; c.classList.add('sh-cur'); t.classList.add('sh-in'); var d = c.tagName === 'DETAILS' ? c : null; if(d) d.open = true;
  ui.querySelector('.sh-b').innerHTML = '<span class="sh-i" data-f="' + esc(i.t) + '" style="--k:' + i.k + '">' + esc(i.ic) + '</span><b>' + esc(L(i.t, i.a)) + '</b>'; window.scrollTo(0, 0);
 }
 function shut(){ if(!cur) return; cur.classList.remove('sh-cur'); cur = null; T().classList.remove('sh-in'); list(1); window.scrollTo(0, y0); }
 /* زرار الرجوع: يقفل القسم ويفضل في الإعدادات (قبل معالج الرجوع العام) */
 window.__bpBack.push(function(){ if(!cur || document.getElementById('bpRcd') || T().classList.contains('hidden') || (window.__bpDynTop && window.__bpDynTop())) return false; try{ history.pushState({bpTab: 'settings'}, ''); }catch(x){} shut(); return true; });
 function mount(){
  var t = T(); if(!t || ui) return; ui = document.createElement('div'); ui.className = 'sh-ui'; ui.setAttribute('data-noar', '1');
  ui.innerHTML = '<div class="sh-top"><button type="button" class="sh-back" aria-label="Indietro">‹</button><div class="sh-b"></div></div><label class="sh-q"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4"/></svg><input type="search" autocomplete="off"></label><div class="sh-l"></div>';
  t.insertBefore(ui, t.firstChild); t.classList.add('sh');
  ui.addEventListener('click', function(e){ if(e.target.closest('.sh-back')) return shut(); var r = e.target.closest('[data-sh]'); if(!r) return; var n = r.getAttribute('data-sh'); if(n === 'rc') return (window.bpUno || bpRcStudio).open(); /* b38.513: مصمّم واحد */ if(n.slice(0, 2) === 'x:'){ XT.filter(function(x){ return x.id === n.slice(2); })[0].run(); setTimeout(function(){ if(!cur) list(1); }, 500); return; } if(ui.__c[n]) open(ui.__c[n]); });
  ui.querySelector('input').addEventListener('input', function(){ list(); });
  list(1);
 }
 function tick(){ var t = T(); if(!t || t.classList.contains('hidden') || document.hidden) return; mount(); if(ui.parentNode.firstChild !== ui) t.insertBefore(ui, t.firstChild); ui.dir = L('ltr', 'rtl'); var i = ui.querySelector('input'), p = L('Cerca un’impostazione', 'دوّر على إعداد'); if(i.placeholder !== p) i.placeholder = p; if(cur && !cur.isConnected) shut(); if(!cur) list(); }
 try{ bpAddTabLayer(6, function(name, next){ if(cur) shut(); var r = next(name); if(name === 'settings') tick(); return r; }); }catch(e){}
 (window.__bpNow = window.__bpNow || []).push([/^settings$/, tick]); /* b38.497: يترسم في نفس لحظة فتح القسم */
 setInterval(tick, 900); if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
 window.bpSetHub = {find: function(q){ /* b38.492: للبحث الموحد (442) */
  q = String(q || '').trim().toLowerCase(); if(q.length < 2) return []; var tx = function(i){ return (i.t + ' ' + i.a + ' ' + i.d + ' ' + i.da).toLowerCase(); }, r = [];
  cards().forEach(function(c){ var i = info(c); if(!dup(c) && tx(i).indexOf(q) >= 0) r.push({ic: i.ic, t: i.t, a: i.a, d: i.d, da: i.da, run: function(){ switchTab('settings'); mount(); open(c); }}); });
  var dz = {ic: '🎨', t: 'Disegna lo scontrino', a: 'صمّم الوصل', d: 'Quanti fogli, cosa c’è in ognuno, caratteri', da: 'كام ورقة، وإيه في كل ورقة، والخطوط'}; if(window.bpRcStudio && document.body.getAttribute('data-role') === 'manager' && tx(dz).indexOf(q) >= 0){ dz.run = function(){ (window.bpUno || bpRcStudio).open(); }; r.push(dz); }
  xs().forEach(function(x){ if(tx(x).indexOf(q) >= 0) r.push({ic: x.ic, t: x.t, a: x.a, d: x.d, da: x.da, run: x.run}); }); return r;
 }, now: function(){ return cur ? info(cur).t : ''; }, openBy: function(t){ mount(); var c = cards().filter(function(x){ return info(x).t === t; })[0]; if(c && cur !== c) open(c); }, extra: function(a){ XT = a; if(ui && !cur) list(1); }, open: function(id){ var c = document.getElementById(id); mount(); if(c) open(c); }, close: shut};
})();
