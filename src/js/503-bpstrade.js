/* ===== b38.550 · ⛔ «الشارع ده غلط» =====
   الخط الأصفر من OSRM (خرايط مجانية) وساعات بيدخّل السواق شارع اتجاه واحد أو مقفول. دوستين والشارع بيتشال من الخط على طول، لكل السواقين.
   الصف المشترك prt_road: {s:[{id, n, pts:[[lat,lng,اتجاه]], w: 'dir'|'all', t, x: ينتهي امتى, by}], d:{id: وقت المسح}}. من غير SQL.
   route(): بتطلب الطريق، ولو بيعدّي من شارع متعلّم بتجرّب لفّات قريبة وتاخد الأقصر اللي ما بيعدّيش منه. خط جوجل برّه البرنامج ما بيتأثرش. */
(function(){
 'use strict';
 var W = window, D = document, KEY = 'prt_road', LS = 'bp_road_v1', X = {s: [], d: {}}, O = 'https://router.project-osrm.org/route/v1/driving/', wq = Promise.resolve(), at = 0, st = null; if(W.bpStrade) return;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
 function norm(x){ x = x || {}; return {s: (x.s || []).filter(function(e){ return e && e.id && e.pts && e.pts.length; }), d: x.d || {}}; }
 try{ X = norm(JSON.parse(localStorage.getItem(LS) || 'null')); }catch(e){}
 function mix(a, b){ var o = {s: [], d: Object.assign({}, a.d, b.d)}, now = Date.now(), seen = {}; Object.keys(o.d).forEach(function(k){ if(now - o.d[k] > 60 * 864e5) delete o.d[k]; }); a.s.concat(b.s).forEach(function(e){ if(seen[e.id] || o.d[e.id] || (e.x && e.x < now)) return; seen[e.id] = 1; o.s.push(e); }); o.s = o.s.slice(-150); return o; }
 function keep(){ try{ localStorage.setItem(LS, JSON.stringify(X)); }catch(e){} }
 function db(){ return typeof sb !== 'undefined' && sb && navigator.onLine !== false; }
 async function pull(){ if(!db() || Date.now() - at < 60000) return; at = Date.now(); try{ var r = await sb.from('bp36_data').select('data').eq('key', KEY).maybeSingle(); if(!r.error){ X = mix(norm(r.data && r.data.data), X); keep(); } }catch(e){} }
 function push(){ keep(); return wq = wq.then(async function(){ if(!db()) return false; var r = await sb.from('bp36_data').select('data').eq('key', KEY).maybeSingle(); if(r.error) throw r.error; X = mix(norm(r.data && r.data.data), X); keep(); r = await sb.from('bp36_data').upsert({key: KEY, data: X, updated_at: new Date().toISOString()}); if(r.error) throw r.error; return true; }).catch(function(e){ console.warn('[strade]', e && e.message); at = 0; return false; }); }

 /* ---------- هندسة ---------- */
 var R = Math.PI / 180;
 function dist(a, b){ var dx = (b[1] - a[1]) * R * Math.cos(a[0] * R), dy = (b[0] - a[0]) * R; return 6371000 * Math.sqrt(dx * dx + dy * dy); }
 function brg(a, b){ return (Math.atan2((b[1] - a[1]) * Math.cos(a[0] * R), b[0] - a[0]) / R + 360) % 360; }
 function dAng(a, b){ var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }
 function move(p, h, m){ return [p[0] + m * Math.cos(h * R) / 111320, p[1] + m * Math.sin(h * R) / (111320 * Math.cos(p[0] * R))]; }
 function seg(p, a, b){ var k = Math.cos(p[0] * R), ax = (a[1] - p[1]) * k, ay = a[0] - p[0], dx = (b[1] - a[1]) * k, dy = b[0] - a[0], q = dx * dx + dy * dy, t = q ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / q)) : 0, x = ax + t * dx, y = ay + t * dy; return Math.sqrt(x * x + y * y) * 111320; }
 /* الطريق بيعدّي من الشارع الممنوع؟ لازم يبقى على الشارع نفسه وفي نفس الاتجاه (التقاطع معاه مش محسوب) */
 function hit(ll, e){ for(var j = 0; j < e.pts.length; j++){ var p = e.pts[j]; for(var i = 1; i < ll.length; i++){ if(Math.abs(ll[i][0] - p[0]) > .02 && Math.abs(ll[i - 1][0] - p[0]) > .02) continue; if(seg(p, ll[i - 1], ll[i]) > 9) continue; if(dist(ll[i - 1], ll[i]) < 1) continue; var d = dAng(brg(ll[i - 1], ll[i]), p[2]); if(d < 35 || (e.w === 'all' && d > 145)) return {i: i, p: p}; } } return null; }
 function bad(ll){ var now = Date.now(); for(var i = 0; i < X.s.length; i++){ if(X.s[i].x && X.s[i].x < now) continue; var h = hit(ll, X.s[i]); if(h){ h.e = X.s[i]; return h; } } return null; }
 function far(ll, e){ for(var j = e.pts.length - 1; j >= 0; j--) if(hit(ll, {pts: [e.pts[j]], w: e.w})) return e.pts[j]; return null; }
 function coord(C){ return C.map(function(p){ return p[1].toFixed(6) + ',' + p[0].toFixed(6); }).join(';'); }
 function ang(b, n){ return b ? '&bearings=' + Math.round((b[0] % 360 + 360) % 360) + ',' + b[1] + new Array(n).join('%3B') : ''; }
 async function get(C, b, more){ var U = O + coord(C) + '?overview=full&geometries=geojson' + (more || ''), j = await (await fetch(U + ang(b, C.length))).json(), r = j && j.routes && j.routes[0]; if(!r && b){ j = await (await fetch(U)).json(); r = j && j.routes && j.routes[0]; } if(!r) return null; r.ll = r.geometry.coordinates.map(function(c){ return [c[1], c[0]]; }); return r; }
 /* أي وصلة (من نقطة لنقطة) بتعدّي من الشارع: نحط قبلها محطة وهمية على الجنب */
 async function route(C, b){
  pull(); var r = await get(C, b); if(!r) return null; var h = bad(r.ll); if(!h) return r.ll;
  var lg = 0, bd = 1e9, near = C.map(function(c){ var m = 1e9, k = 0; r.ll.forEach(function(p, i){ var d = dist(p, c); if(d < m){ m = d; k = i; } }); return k; }); for(var i = 0; i + 1 < C.length; i++) if(h.i > near[i] && h.i <= Math.max(near[i + 1], near[i] + 1)) lg = i;
  var best = null, max = r.distance * 1.8 + 900, T = [[90, 130], [-90, 130], [90, 280], [-90, 280]];
  /* لفّة على كل جنب: لو رجع لنفس الشارع بعد شوية نزوّد محطة كمان جنبه. بحد أقصى 7 طلبات */
  for(var q = 0, ask = 0; q < T.length && ask < 7; q++){ var V2 = [], hh = h, ll2 = null; for(var w = 0; w < 3 && ask < 7; w++){ var fp = w ? far(ll2, h.e) || hh.p : hh.p; V2.push(move(w ? move(fp, fp[2], 45) : fp, h.p[2] + T[q][0], T[q][1])); var z = null; ask++; try{ z = await get(C.slice(0, lg + 1).concat(V2, C.slice(lg + 1)), b, '&continue_straight=false'); }catch(e){} if(!z || z.distance > max) break; ll2 = z.ll; hh = bad(z.ll); if(!hh){ if(!best || z.distance < best.distance) best = z; break; } } if(best && q > 0) break; }
  st = {n: h.e.n, ok: !!best, t: Date.now()}; if(best && W.__stSaid !== h.e.id){ W.__stSaid = h.e.id; try{ ssToast('⛔ ' + L('Evito ', 'لافف بعيد عن ') + h.e.n); }catch(e){} } return (best || r).ll;
 }

 /* ---------- الشاشة ---------- */
 var V = null, S = {l: null, err: '', p: null, on: -1};
 function to(){ try{ var l = bpMyDeliveries().filter(function(o){ return o.dest_lat != null && o.dest_lng != null; }); if(l[0]) return [Number(l[0].dest_lat), Number(l[0].dest_lng)]; }catch(e){} try{ var c = W.bpMeta && bpMeta.cur(); if(c) return c.ll; return bpShopInfoLL(); }catch(e){ return null; } }
 async function look(){
  S.l = null; S.err = ''; S.on = -1; var p = null; try{ p = bpDrvShare.pos(); }catch(e){} S.p = p; if(!p){ S.err = L('Non ho ancora la tua posizione.', 'لسه مش عارف مكانك.'); return draw(); } p = [Number(p[0] != null ? p[0] : p.lat), Number(p[1] != null ? p[1] : p.lng)]; var g = to(); if(!g){ S.err = L('Non c’è una linea gialla adesso.', 'مفيش خط أصفر دلوقتي.'); return draw(); }
  try{ var r = await get([p, g], null, '&steps=true'), l = [], far = 0; (r && r.legs[0].steps || []).forEach(function(s){ var ll = s.geometry.coordinates.map(function(c){ return [c[1], c[0]]; }), n = s.name || s.ref || ''; if(s.distance > 8 && l.length < 5){ var e = l[l.length - 1]; if(e && n && e.n === n){ e.ll = e.ll.concat(ll); e.m += s.distance; } else l.push({n: n || L('strada senza nome', 'شارع من غير اسم'), ll: ll, far: Math.round(far), m: s.distance}); } far += s.distance; }); S.l = l; if(!l.length) S.err = L('Non trovo strade qui davanti.', 'مش لاقي شوارع قدامك.'); }catch(e){ S.err = L('Niente connessione: riprova.', 'مفيش نت: جرّب تاني.'); } draw();
 }
 function pts(ll){ var o = [], acc = 25, i; for(i = 1; i < ll.length; i++){ var d = dist(ll[i - 1], ll[i]); if(d < 1) continue; var h = brg(ll[i - 1], ll[i]); while(acc <= d && o.length < 14){ var q = move(ll[i - 1], h, acc); o.push([+q[0].toFixed(6), +q[1].toFixed(6), Math.round(h)]); acc += 45; } acc -= d; } if(!o.length && ll.length > 1){ var a = ll[0], b = ll[ll.length - 1]; o.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.round(brg(a, b))]); } return o; }
 function add(x, w){ var me = ''; try{ me = bpDrv.me() || ''; }catch(e){} X.s.push({id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), n: String(x.n).slice(0, 60), pts: pts(x.ll), w: w, t: Date.now(), x: w === 'all' ? Date.now() + 12 * 36e5 : 0, by: String(me).split('@')[0]}); W.__stSaid = ''; try{ W.bpPathReset && bpPathReset(); }catch(e){} try{ navigator.vibrate && navigator.vibrate([14, 40, 22]); }catch(e){} try{ ssToast('⛔ ' + x.n + ' · ' + L('la linea cambia subito', 'الخط بيتغيّر دلوقتي')); }catch(e){} bpOrdSheet.close(); push().then(function(ok){ if(!ok) try{ ssToast('📶 ' + L('Salvata sul telefono: la mando agli altri con la rete', 'اتحفظت على التليفون، وهتوصل لزمايلك لما النت يرجع')); }catch(e){} }); }
 function draw(){ if(D.getElementById('bpOs') && V) try{ bpOrdSheet.draw(); }catch(e){} }
 function open(){
  if(!W.bpOrdSheet) return; look(); pull(); V = {v: 'x', html: function(){
   return ['<div class="ti0"><b>⛔ ' + L('Strada sbagliata', 'الشارع ده غلط') + '</b><small>' + L('quale non si può fare?', 'أنهي واحد ما ينفعش تدخله؟') + '</small></div>',
    (S.err ? '<p class="mu">⚠️ ' + S.err + '</p>' : !S.l ? '<p class="mu">⏳ ' + L('Guardo le strade davanti a te…', 'بشوف الشوارع اللي قدامك…') + '</p>' : S.l.map(function(x, i){ return '<section class="cq' + (S.on === i ? ' op' : '') + '"><button type="button" class="li" data-os-a="st-o" data-v="' + i + '"><i>' + (i ? '↪️' : '📍') + '</i><span><b><bdi>' + E(x.n) + '</bdi></b><small>' + (x.far < 15 ? L('sei qui', 'انت فيه دلوقتي') : L('tra ' + x.far + ' m', 'بعد ' + x.far + ' متر')) + '</small></span></button>' + (S.on === i ? '<div class="st2"><button type="button" class="ti" data-os-a="st-d"><i>⛔</i><b>' + L('Senso unico', 'اتجاه واحد') + '</b></button><button type="button" class="ti" data-os-a="st-c"><i>🚧</i><b>' + L('Chiusa oggi', 'مقفول النهارده') + '</b></button></div>' : '') + '</section>'; }).join('')) +
    (X.s.length ? '<h4 class="hh4">' + L('Strade già segnate', 'شوارع متعلّمة') + '</h4>' + X.s.slice().reverse().slice(0, 12).map(function(e){ return '<div class="li"><i>' + (e.w === 'all' ? '🚧' : '⛔') + '</i><span><b><bdi>' + E(e.n) + '</bdi></b><small><bdi>' + E(e.by || '') + '</bdi>' + (e.x ? ' · ' + L('fino alle ', 'لحد ') + '<bdi>' + new Date(e.x).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}) + '</bdi>' : '') + '</small></span><button type="button" class="stx" data-os-a="st-x" data-v="' + E(e.id) + '" aria-label="' + L('Togli', 'شيله') + '">🗑️</button></div>'; }).join('') : '') +
    '<p class="mu">' + L('Vale per la linea gialla di tutti i fattorini. Google Maps, se lo apri, segue le sue strade.', 'بيمشي على الخط الأصفر عند كل السواقين. خرايط جوجل لو فتحتها بتمشي بطريقها هي.') + '</p>']; },
   tap: function(a, v){ if(a === 'st-o'){ S.on = S.on === +v ? -1 : +v; bpOrdSheet.draw(); } else if(a === 'st-d' && S.l[S.on]) add(S.l[S.on], 'dir'); else if(a === 'st-c' && S.l[S.on]) add(S.l[S.on], 'all'); else if(a === 'st-x'){ X.d[v] = Date.now(); X.s = X.s.filter(function(e){ return e.id !== v; }); try{ W.bpPathReset && bpPathReset(); }catch(e){} push(); bpOrdSheet.draw(); } else return false; }};
  bpOrdSheet.push(V);
 }
 /* الزرار على الخريطة نفسها، للي ماشي بس */
 function btn(){ var m = D.getElementById('drMap'), b = D.getElementById('bpStB'), on = false; try{ on = !!(W.bpDrvShare && bpDrvShare.on() && to()); }catch(e){} if(!m || m.style.display === 'none' || !on){ if(b) b.remove(); return; } if(b && b.parentNode === m) return; if(b) b.remove(); b = D.createElement('button'); b.type = 'button'; b.id = 'bpStB'; b.className = 'no-print'; b.setAttribute('data-noar', '1'); b.innerHTML = '<i>⛔</i><span>' + L('Strada sbagliata', 'الشارع ده غلط') + '</span>'; b.onclick = function(e){ e.stopPropagation(); open(); }; m.appendChild(b); }
 setInterval(btn, 1500); W.addEventListener('online', function(){ at = 0; pull(); if(X.s.length) push(); });
 W.bpStrade = {route: route, open: open, list: function(){ return X.s; }, bad: bad, add: add, state: function(){ return st; }};
})();
