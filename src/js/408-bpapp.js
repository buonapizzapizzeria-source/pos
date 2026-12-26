/* b38.455 · schermata «App» (solo dentro l'app Android 1.3+): schermo fisso con PIN, permessi e prove in un posto solo. */
(function(){
 'use strict';
 if(window.bpAppUi || !window.bpApp || bpApp.v < 103) return;
 var D = document, P = null, I = null, C = null, ct = 0;
 function L(a, b){ return window.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
 function info(){ bpApp.send({t: 'info'}); }
 window.__bpAppInfo = function(o){ I = bpApp.info = o; tile(); draw(); };
 window.__bpAppFront = function(){ if(P){ info(); if(bpApp.v >= 108) bpApp.send({t: 'calls', 'do': 'info'}); } };

 function row(k, ic, t, s, ok, b){ return '<div class="ap-r"><i>' + ic + '</i><span><b>' + t + '</b><small>' + s + '</small></span>' + (ok ? '<em>✓</em>' : '<button type="button" data-ap="' + k + '">' + (b || L('Attiva', 'شغّل')) + '</button>') + '</div>'; }
 /* b38.558: توقيع صاحب البرنامج. الاسم والإيميل جايين من التطبيق نفسه (brand.properties)، مش من الصفحة */
 function firma(o){ if(!o.own) return ''; var w = String(o.own).trim().split(/\s+/), k = (w[0].charAt(0) + (w.length > 1 ? w[w.length - 1].charAt(0) : '')).toUpperCase(); var z = window.bpProdotto; return '<section class="ap-f">' + (z ? '<div class="fz">🔥 <b>' + z.name() + '</b>' + (z.sub() ? '<span>' + z.sub() + '</span>' : '') + '</div>' : '') + '<div class="mk" aria-hidden="true">' + E(k) + '</div><small>' + L('Ideato e realizzato da', 'فكرة وتنفيذ') + '</small><b class="nm"><bdi>' + E(o.own) + '</bdi></b><hr>' + (o.mail ? '<a href="mailto:' + E(o.mail) + '">✉️ <bdi>' + E(o.mail) + '</bdi></a>' : '') + '<p>© 2026 · ' + L('Tutti i diritti riservati', 'كل الحقوق محفوظة') + '</p></section>'; }
 /* b38.558: ويدجت بدوسة: أندرويد بيسأل «تضيفه؟» وبيحطه على الشاشة الرئيسية */
 var WG = [['oven', '🔥', 'Timer forno', 'عدّاد الفرن'], ['next', '🛵', 'Prossima consegna', 'التوصيلة الجاية'], ['meteo', '🌦️', 'Meteo', 'الجو برّه'], ['stat', '📊', 'Il locale adesso', 'المحل دلوقتي'], ['grid', '🧩', 'I miei tasti', 'زرايري'], ['car', '🚗', 'Auto', 'العربية'], ['one', '🎟️', 'Un tasto', 'زرار واحد']];
 function wid(){ if(bpApp.v < 106) return ''; var r = window.bpRain && bpRain.on(); return '<h4>📲 ' + L('Widget sulla schermata Home', 'ويدجتس على الشاشة الرئيسية') + '</h4><div class="ap-g w">' + WG.map(function(w){ return '<button type="button" class="' + (w[0] === 'one' ? 'vi' : 'im') + '"' + (w[0] === 'one' ? '' : ' style="--im:url(img/wg/' + w[0] + '.webp)"') + ' data-ap="w:' + w[0] + '"><b>' + w[1] + ' ' + L(w[2], w[3]) + '</b></button>'; }).join('') + '</div><button type="button" class="ap-rn' + (r ? ' on' : '') + '" data-ap="rain" role="switch" aria-checked="' + !!r + '"><i>🌧️</i><span><b>' + L('Avvisami prima della pioggia', 'نبّهني قبل المطر') + '</b><small>' + L('Anche con l’app chiusa, su questo telefono', 'حتى والتطبيق مقفول، على التليفون ده') + '</small></span><em>' + (r ? L('Acceso', 'شغال') : L('Spento', 'مقفول')) + '</em></button>'; }
 window.__bpPinKo = function(){ say('📲 ' + L('Tieni premuto sulla schermata Home › Widget › scegli l’app', 'دوس مطوّل على الشاشة الرئيسية ← Widget ← اختار التطبيق')); };
 function draw(){
  if(!P) return; var o = I || {}, k = o.kiosk; P.dir = L('ltr', 'rtl');
  P.innerHTML = '<div class="ap-b"><div class="ap-h"><b>📱 ' + L('L’app', 'التطبيق') + '</b><small>v' + E(o.v || '') + '</small><button type="button" data-ap="x" aria-label="' + L('Chiudi', 'اقفل') + '">✕</button></div>' +
   '<div class="ap-k' + (k ? ' on' : '') + '"><i>' + (k ? '🔒' : '🔓') + '</i><span><b>' + L('Schermo fisso', 'قفل الشاشة على البرنامج') + '</b><small>' + (k ? L('Si toglie solo con il PIN', 'بيتفك بالرقم السري بس') : L('Il tablet resta sempre sul gestionale', 'التابلت يفضل على البرنامج دايمًا')) + '</small></span><button type="button" data-ap="' + (k ? 'koff' : 'kon') + '">' + (k ? L('Togli', 'فكّه') : L('Blocca', 'اقفل')) + '</button></div>' +
   (k ? '<div class="ap-n">' + L('Per non farlo aggirare: Impostazioni › Sicurezza › Blocco app sullo schermo › «Chiedi PIN prima di sbloccare».', 'عشان محدش يلف حواليه: إعدادات التابلت ← الأمان ← تثبيت الشاشة ← «اطلب PIN قبل الفك».') + '<p><button type="button" data-ap="pin">⚙️ ' + L('Apri Sicurezza', 'افتح الأمان') + '</button><button type="button" data-ap="npin">🔢 ' + L('Cambia PIN', 'غيّر الرقم') + '</button></p></div>' : '') +
   '<h4>' + L('Tutto pronto?', 'كله جاهز؟') + '</h4>' +
   (o.sr === false ? '<div class="ap-n">🎤 ' + L('Per dettare installa «Google» dal Play Store e riapri l’app.', 'عشان الإملاء بالصوت نزّل «Google» من بلاي ستور وافتح التطبيق تاني.') + '</div>' : row('mic', '🎤', L('Microfono', 'الميكروفون'), L('Per dettare ordini e note', 'للإملاء بالصوت'), o.mic)) +
   row('notif', '🔔', L('Notifiche', 'الإشعارات'), L('Nuovi ordini e sveglia del forno', 'الأوردرات ومنبه الفرن'), o.notif) +
   row(o.exact === false ? 'exact' : 'full', '⏰', L('Sveglia a schermo bloccato', 'المنبه والشاشة مقفولة'), L('Il forno suona sempre', 'الفرن يرن في كل الأحوال'), o.exact && o.full) +
   row('batt', '🔋', L('Batteria senza limiti', 'البطارية من غير حدود'), L('Il telefono non chiude l’app', 'الموبايل ما يقفلش التطبيق'), o.batt) +
   row('cam', '📷', L('Fotocamera', 'الكاميرا'), L('Foto di bolle e ordini', 'تصوير الفواتير والأوردرات'), o.cam) +
   tel() + wid() +
   '<h4>' + L('Prova', 'جرّب') + '</h4><div class="ap-g">' + (o.sr === false ? '' : '<button type="button" data-ap="tmic"><i>🎤</i>' + L('Dettatura', 'الإملاء') + '</button>') + '<button type="button" data-ap="toven"><i>🔥</i>' + L('Sveglia forno', 'منبه الفرن') + '</button><button type="button" data-ap="tfile"><i>📄</i>' + L('Scarica un file', 'تنزيل ملف') + '</button></div>' + (window.bpPrStat && bpPrStat !== 'ok' ? '<div class="ap-n">🖨️ ' + L('Ultima stampa', 'آخر طباعة') + ': <bdi dir="ltr">' + E(bpPrStat) + '</bdi></div>' : '') + '<p class="ap-o"></p>' + firma(o) + '</div>';
 }
 /* b38.570 · المكالمات بدل MacroDroid (تطبيق 1.8): مين كلّم، رد ولا لأ، والمدة، والتسجيل يتبعت أول ما المكالمة تقفل */
 var T = null; window.__bpCalls = function(o){ T = o; if(P){ var z = P.querySelector('.ap-b'), y = z ? z.scrollTop : 0; draw(); P.querySelector('.ap-b').scrollTop = y; } };
 function sw(k, on, ic, t, s){ return '<button type="button" class="ap-rn' + (on ? ' on' : '') + '" data-ap="c:' + k + '" role="switch" aria-checked="' + !!on + '"><i>' + ic + '</i><span><b>' + t + '</b><small>' + s + '</small></span><em>' + (on ? L('Acceso', 'شغال') : L('Spento', 'مقفول')) + '</em></button>'; }
 function lastC(){
  var l = T.last && T.last[0]; if(!l) return ''; var c = l.code, ok = c >= 200 && c < 300 || c === 409, m = c === -10 ? L('Non trovo la registrazione: accendi la registrazione automatica nel Telefono', 'ملقيتش تسجيل: شغّل التسجيل التلقائي في برنامج الهاتف') : c === -11 || c === -12 ? L('Registrazione non leggibile', 'ملف التسجيل مش مقروء') : c === 401 ? L('Chiave sbagliata: riscrivila, poi parte da sola', 'المفتاح غلط: اكتبه تاني وهتتبعت لوحدها') : c === 0 ? L('Senza rete: riprova da sola', 'مفيش نت: بتعيد لوحدها') : L('Errore', 'خطأ') + ' ' + c;
  return '<div class="ap-n">' + (ok ? '✅ ' + L('Ultima inviata', 'آخر تسجيل اتبعت') + ' <bdi>' + new Date(l.t).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}) + '</bdi>' + (l.ms ? ' · <b><bdi>' + (l.ms / 1000).toFixed(1).replace('.', ',') + ' s</bdi></b> ' + L('dalla fine della chiamata', 'من قفل المكالمة') : '') + (l.raw && l.size && l.size < l.raw ? ' · <bdi>' + Math.round(l.raw / 1024) + ' → ' + Math.round(l.size / 1024) + ' KB</bdi>' : '') + (l.send ? '<br><small><bdi dir="ltr">file ' + l.find + ' · prep ' + l.comp + ' · invio ' + l.send + ' ms</bdi></small>' : '') : '⚠️ ' + m) + (T.queue ? '<br>⏳ ' + L('In attesa: ', 'مستنيين: ') + T.queue : '') + '</div>';
 }
 function tel(){
  if(bpApp.v < 108 || window.BP_ROLE && window.BP_ROLE !== 'manager') return ''; if(!T){ bpApp.send({t: 'calls', 'do': 'info'}); return ''; }
  var pm = T.phone && T.log && T.audio;
  return '<h4>📞 ' + L('Chiamate del locale', 'مكالمات المحل') + '</h4>' + sw('on', T.on, '📞', L('Al posto di MacroDroid', 'بدل MacroDroid'), L('Solo sul telefono che riceve le chiamate', 'على التليفون اللي بيستقبل المكالمات بس')) + (!T.on ? '' :
   '<div class="ap-n">⚠️ ' + L('Spegni le macro in MacroDroid, altrimenti ogni chiamata esce due volte.', 'اقفل ماكروهات MacroDroid (من غير مسح)، وإلا كل مكالمة هتظهر مرتين.') + '</div>' +
   row('c:perm', '🔐', L('Permessi', 'الصلاحيات'), pm ? L('Telefono, registro, registrazioni', 'الهاتف والسجل والتسجيلات') : L('Tocca e consenti tutto', 'دوس واسمح بالكل'), pm) +
   '<div class="ap-r"><i>🔑</i><span><b>' + L('Chiave delle chiamate', 'مفتاح المكالمات') + '</b><small>' + (!T.sec ? L('Quella di MacroDroid', 'اللي في MacroDroid') : T.test === 200 ? '✅ ' + L('Funziona', 'شغال') : T.test === 401 ? '❌ ' + L('Sbagliata', 'غلط') : T.test === -1 ? L('Senza rete, riprova', 'مفيش نت، جرّب تاني') : L('Salvata, provala', 'محفوظ، جرّبه')) + '</small></span><button type="button" data-ap="c:secret">' + (T.sec ? L('Cambia', 'غيّره') : L('Scrivi', 'اكتبه')) + '</button>' + (T.sec ? '<button type="button" data-ap="c:test">' + L('Prova', 'جرّب') + '</button>' : '') + '</div>' +
   sw('up', T.up, '🎧', L('Bozza dalla registrazione', 'مسودة من التسجيل'), T.audio && !T.rec ? L('Nessuna registrazione sul telefono', 'مفيش تسجيلات على التليفون') : L('Parte appena riagganci', 'بتتبعت أول ما تقفل')) + sw('out', T.out, '↗️', L('Anche le chiamate che fai tu', 'والمكالمات اللي إنت بتطلبها'), L('Registrazioni comprese', 'بتسجيلاتها كمان')) + lastC());
 }
 function telSet(k){ var o = {t: 'calls', 'do': 'set', lang: L('it', 'ar')}; o[k] = !T[k]; try{ var u9 = D.getElementById('sbUrl'), k0 = D.getElementById('sbKey'); o.url = String(u9 && u9.value || sb.supabaseUrl || '').trim().replace(/\/$/, ''); o.key = String(k0 && k0.value || sb.supabaseKey || '').trim(); }catch(e){} bpApp.send(o); }
 function say(t){ var e = P && P.querySelector('.ap-o'); if(e) e.textContent = t; }
 function tmic(){
  var S = window.webkitSpeechRecognition, r = S && new S(), g = ''; if(!r) return; r.lang = typeof bpVoiceLang === 'function' ? bpVoiceLang() : 'it-IT'; r.interimResults = true; r.bpSilenceMs = 1500; say('🎙️ ' + L('Parla…', 'اتكلم…'));
  r.onresult = function(e){ var t = ''; for(var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript + ' '; g = t.trim(); say('«' + g + '»'); };
  r.onerror = function(e){ g = '⚠️ ' + e.error; say(g); }; r.onend = function(){ if(!g) say(L('Non ho sentito', 'ما سمعتش حاجة')); }; try{ r.start(); }catch(e){}
 }
 function onClick(e){
  if(e.target === P) return close(); var b = e.target.closest('[data-ap]'); if(!b) return; var a = b.getAttribute('data-ap'), lg = L('it', 'ar');
  if(/^c:/.test(a)){ var k9 = a.slice(2); if(/^(on|up|out)$/.test(k9)) telSet(k9); else bpApp.send({t: 'calls', 'do': k9}); return; }
  if(/^w:/.test(a)){ bpApp.send({t: 'wpin', w: a.slice(2)}); return; } if(a === 'rain'){ var z = P.querySelector('.ap-b'), y = z.scrollTop; bpRain.set(!bpRain.on()); draw(); P.querySelector('.ap-b').scrollTop = y; if(bpRain.on() && I && !I.notif) bpApp.send({t: 'ask', what: 'notif'}); return; }
  if(a === 'x') close(); else if(a === 'kon') bpApp.send({t: 'kiosk', on: true, lang: lg}); else if(a === 'koff') bpApp.send({t: 'kiosk', on: false, lang: lg}); else if(a === 'npin') bpApp.send({t: 'kiosk', on: false, pin: true, lang: lg});
  else if(a === 'tmic') tmic(); else if(a === 'toven'){ if(bpForno.list().some(function(t){ return t.nm === L('Prova', 'تجربة'); })) return; bpForno.start('alt', L('Prova', 'تجربة'), 15); say('🔥 ' + L('Spegni lo schermo: tra 15 secondi suona', 'اقفل الشاشة: هيرن بعد 15 ثانية')); }
  else if(a === 'tfile') bpApp.save(new Blob(['Prova dell’app · ' + new Date().toLocaleString('it-IT') + '\n'], {type: 'text/plain'}), 'prova-app.txt'); else bpApp.send({t: 'ask', what: a});
 }
 function open(){ if(P) return; P = D.createElement('div'); P.id = 'bpAp'; P.className = 'no-print'; P.setAttribute('data-noar', '1'); D.body.appendChild(P); P.addEventListener('click', onClick); draw(); info(); if(bpApp.v >= 108) bpApp.send({t: 'calls', 'do': 'info'}); }
 function close(){ if(P) P.remove(); P = null; }
 window.__bpBack && window.__bpBack.push(function(){ if(!P) return false; close(); try{ history.pushState({rd: 1}, ''); }catch(e){} return true; });

 /* ---------- file salvato: due pulsanti subito, poi sparisce ---------- */
 bpApp.saved = function(ok, name, uri){
  if(C) C.remove(); clearTimeout(ct); C = D.createElement('div'); C.id = 'bpApF'; C.className = 'no-print' + (ok ? '' : ' ko'); C.setAttribute('data-noar', '1'); C.dir = L('ltr', 'rtl');
  C.innerHTML = '<span><b>' + (ok ? '✅ ' + L('Salvato in Download', 'اتحفظ في Download') : '⚠️ ' + L('Non salvato', 'ما اتحفظش')) + '</b><small><bdi>' + E(ok ? name : uri) + '</bdi></small></span>' + (ok ? '<button type="button" data-f="o">' + L('Apri', 'افتح') + '</button><button type="button" data-f="s">' + L('Invia', 'ابعت') + '</button>' : '');
  C.addEventListener('click', function(e){ var b = e.target.closest('[data-f]'); if(b) bpApp.send({t: 'openfile', uri: uri, share: b.getAttribute('data-f') === 's'}); C.remove(); }); D.body.appendChild(C); ct = setTimeout(function(){ if(C) C.remove(); }, 9000);
 };

 /* ---------- porte: tessera in Strumenti e riga in Impostazioni ---------- */
 function tile(){
  var u = D.getElementById('userBar'), n = D.getElementById('pushBtn'), b = D.getElementById('bpAppBtn');
  if(u && n && !b){ b = D.createElement('button'); b.type = 'button'; b.id = 'bpAppBtn'; b.className = 'sound-btn'; b.title = 'App'; b.textContent = 'App'; b.onclick = open; n.after(b); }
  if(b) b.classList.toggle('lk', !!(I && I.kiosk));
  var s = D.getElementById('setPushBtn'); if(s && !D.getElementById('setAppBtn')){ var r = D.createElement('div'); r.className = 'bp-set-row'; r.innerHTML = '<span>📱 App: schermo fisso, permessi, prove</span><button class="secondary btn-sm" id="setAppBtn" type="button">📱 Apri</button>'; s.closest('.bp-set-row').after(r); r.querySelector('button').onclick = open; }
 }
 window.bpAppUi = {open: open, close: close}; tile(); info();
})();
