/* ===== b38.557 · الجو برّه للسواق (MET Norway، من غير مفتاح، CC BY 4.0) =====
   شريط فوق في «التوصيل» وفي وضع العربية: الحرارة دلوقتي، المطر في الساعات الجاية، والنصيحة (مطر / جليد / هوا / شبورة).
   بيتقري كل نص ساعة بمكان المحل بس (رقمين بعد العلامة)، وأي مشكلة = الشريط ما بيظهرش. الإيقاف على الجهاز: localStorage.bp_met='0' */
(function(){
 'use strict';
 var D = document, W = window, K = 'bp_met_c', X = null, busy = 0, tried = 0, open = false, miss = 0; if(W.bpMeteo) return;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){} return null; }
 function on(){ return ls('bp_met') !== '0'; }
 function shop(){ try{ var a = Number(TemplateConfig.get('restaurant.shopLat', 0)), b = Number(TemplateConfig.get('restaurant.shopLng', 0)); return a && b ? [a.toFixed(2), b.toFixed(2)] : null; }catch(e){ return null; } }
 try{ X = JSON.parse(ls(K) || 'null'); }catch(e){}
 function load(){
  var s = shop(), n = Date.now(); if(!on() || !s || busy || navigator.onLine === false || (X && X.k === s.join() && n - X.at < 18e5) || n - tried < 12e4) return; busy = 1; tried = n;
  fetch('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=' + s[0] + '&lon=' + s[1]).then(function(r){ if(!r.ok) throw r.status; return r.json(); }).then(function(j){
   X = {k: s.join(), at: Date.now(), h: j.properties.timeseries.slice(0, 14).map(function(t){ var d = t.data, i = d.instant.details, x = d.next_1_hours || {}; return {t: Date.parse(t.time), c: i.air_temperature, w: i.wind_speed * 3.6, u: i.relative_humidity, r: x.details ? x.details.precipitation_amount || 0 : 0, s: x.summary ? x.summary.symbol_code : ''}; })};
   ls(K, JSON.stringify(X)); paint();
  }).catch(function(e){ console.warn('[meteo]', e); }).then(function(){ busy = 0; miss = 1; paint(); });
 }
 function hours(){ if(!X || Date.now() - X.at > 4 * 36e5) return []; var n = Date.now(); return X.h.filter(function(h){ return h.t > n - 36e5; }).slice(0, 7); }
 function ic(h){ var s = h.s; return /thunder/.test(s) ? '⛈️' : /snow/.test(s) ? '🌨️' : /sleet/.test(s) ? '🌨️' : /rain/.test(s) ? '🌧️' : /fog/.test(s) ? '🌫️' : /^cloudy/.test(s) ? '☁️' : /partly/.test(s) ? '⛅' : /night/.test(s) ? '🌙' : s ? '☀️' : '🌡️'; }
 function hh(t){ return new Date(t).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome'}); }
 /* الأهم الأول، نصيحة واحدة بس */
 function tip(l){
  var n = l[0], a = l.slice(0, 4), wet = a.filter(function(h){ return h.r >= .2; }), f = function(r){ return a.filter(function(h){ return r.test(h.s); })[0]; };
  if(f(/snow|sleet/)) return ['x', '🌨️', L('Neve: piano e più distanza', 'تلج: على مهلك وسيب مسافة')];
  if(a.some(function(h){ return h.c <= 1 && (h.r >= .1 || h.u >= 90); })) return ['x', '🧊', L('Rischio ghiaccio: piano in curva e sui ponti', 'ممكن يكون فيه جليد: على مهلك في اللفات والكباري')];
  if(f(/thunder/)) return ['x', '⛈️', L('Temporale in arrivo', 'فيه عاصفة جاية')];
  if(wet.length) return ['w', '☔', wet[0] === n ? L('Piove: chiudi bene la borsa', 'بتمطر: اقفل الشنطة كويس') : L('Pioggia verso le ', 'مطر على الساعة ') + hh(wet[0].t)];
  if(f(/fog/)) return ['w', '🌫️', L('Nebbia: fari accesi', 'شبورة: نوّر الكشافات')];
  if(a.some(function(h){ return h.w >= 40; })) return ['w', '💨', L('Vento forte', 'هوا جامد')];
  if(n.c <= 5) return ['c', '🧣', L('Freddo: borsa termica chiusa', 'برد: خلي الشنطة الحرارية مقفولة')];
  if(n.c >= 31) return ['c', '🥤', L('Caldo: porta l’acqua', 'حر: خد مياه معاك')];
  return ['', '✅', L('Strada tranquilla', 'الجو هادي')];
 }
 function html(big){
  var l = hours(); if(!l.length) return shop() && (busy || !tried) && navigator.onLine !== false ? '<button type="button" class="mt-b" disabled><i>🌡️</i><span>' + L('Meteo…', 'الجو…') + '</span></button>' : miss ? '<button type="button" class="mt-b" disabled><i>🌡️</i><span>' + L('Meteo non disponibile', 'الجو مش متاح دلوقتي') + '</span></button>' : ''; miss = 1; var n = l[0], t = tip(l);
  return '<button type="button" class="mt-b ' + t[0] + '" data-mt="t" aria-expanded="' + open + '"><i>' + ic(n) + '</i><b><bdi>' + Math.round(n.c) + '°</bdi></b><span>' + t[1] + ' ' + t[2] + '</span><em>' + (open ? '▴' : '▾') + '</em></button>' +
   (open ? '<div class="mt-h">' + l.map(function(h){ return '<div><small><bdi>' + hh(h.t) + '</bdi></small><i>' + ic(h) + '</i><b><bdi>' + Math.round(h.c) + '°</bdi></b><small>' + (h.r >= .1 ? '💧<bdi>' + String(h.r).replace('.', ',') + '</bdi>' : '💨<bdi>' + Math.round(h.w) + '</bdi>') + '</small></div>'; }).join('') + '</div><p>💧 mm · 💨 km/h · <a href="https://www.met.no/en" target="_blank" rel="noopener">MET Norway</a> <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></p>' : '');
 }
 function put(host, idn, first){
  var e = D.getElementById(idn), h = on() ? html() : ''; if(!host || !h){ if(e) e.remove(); return; }
  if(!e || e.parentNode !== host){ if(e) e.remove(); e = D.createElement('div'); e.id = idn; e.className = 'bp-mt no-print'; e.setAttribute('data-noar', '1'); e.addEventListener('click', function(z){ if(z.target.closest('[data-mt]')){ z.stopPropagation(); open = !open; try{ navigator.vibrate && navigator.vibrate(6); }catch(x){} paint(); } }); host.insertBefore(e, first || host.firstChild); }
  var d = L('ltr', 'rtl'); if(e.dir !== d) e.dir = d; if(e.__h !== h){ e.__h = h; e.innerHTML = h; }
 }
 function paint(){ var t = D.getElementById('driversTab'); if(t && !t.classList.contains('hidden')) put(t, 'bpMt'); }
 (W.__bpNow = W.__bpNow || []).push([/^drivers$/, function(){ load(); paint(); }]);
 setInterval(function(){ if(D.hidden) return; var t = D.getElementById('driversTab'), a = t && !t.classList.contains('hidden'); if(a || W.bpApp && bpApp.v >= 106) load(); if(a) paint(); }, 5000);
 D.addEventListener('bplang', function(){ setTimeout(paint, 30); });
 W.bpMeteo = {on: on, set: function(v){ ls('bp_met', v ? '1' : '0'); paint(); }, now: function(){ var l = on() ? hours() : []; if(!l.length) return null; var t = tip(l); return {i: ic(l[0]), c: Math.round(l[0].c), k: t[0], t: t[1] + ' ' + t[2]}; }, load: load, _set: function(x){ X = x; paint(); }};
})();
