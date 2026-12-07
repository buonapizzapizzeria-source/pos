
/* ===== v106 · صور المنتجات على البلاطة كلها: بيتزا واقعية (canvas) + باقي الأقسام مرسومة + كاميرا + مزامنة/كاش ===== */
(function(){
var S=240,PI=Math.PI;

function hash(s){ var h = 2166136261 >>> 0; for(var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
function rng(seed){ var a = seed >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function norm(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

var NAME_MAP = [
 [/diavola|piccante/, ' salame peperoncino '], [/ortolana|vegetarian|giardiniera/, ' zucchine melanzane peperoni funghi '],
 [/capricciosa/, ' funghi carciofi prosciutto olive '], [/napoli|napoletana/, ' acciughe capperi '],
 [/margherita/, ' basilico '], [/quattro formaggi|4 formaggi/, ' gorgonzola grana ricotta '],
 [/hawai/, ' prosciutto ananas '], [/boscaiola/, ' salsiccia funghi '], [/tonno/, ' tonno cipolla '],
 [/rucola/, ' rucola '], [/bufala/, ' bufala '], [/wurstel|wuerstel/, ' wurstel '], [/kebab|kebap/, ' kebab '],
 [/patatine|patate/, ' patatine ']
];

function render(P){
 var cv = document.createElement('canvas'); cv.width = cv.height = S;
 var x = cv.getContext('2d'), c = S / 2, R = S * 0.44;
 var nm = norm(P.name), tx = nm + ' , ' + norm(P.description);
 NAME_MAP.forEach(function(m){ if(m[0].test(nm)) tx += m[1]; });
 var r = rng(hash(P.name + '|' + (P.description || '')));
 function rr(a, b){ return a + (b - a) * r(); }
 function has(re){ return re.test(tx); }
 function blob(px, py, rad, n, jit){ x.beginPath(); for(var i = 0; i <= n; i++){ var a = i / n * PI * 2, d = rad * (1 - jit + r() * jit * 2); var X = px + Math.cos(a) * d, Y = py + Math.sin(a) * d; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.closePath(); }
 function rg(px, py, r0, r1, stops){ var g = x.createRadialGradient(px, py, r0, px, py, r1); stops.forEach(function(s, i){ g.addColorStop(s[0], s[1]); }); return g; }

 /* ---------- calzone ---------- */
 if(P.calzone){
  var x0 = c - R * 0.98, x1 = c + R * 0.98, y0 = c + R * 0.12;
  function cpath(){ x.beginPath(); x.moveTo(x0, y0); x.bezierCurveTo(x0 + R * 0.02, c - R * 0.98, x1 - R * 0.02, c - R * 0.98, x1, y0); x.quadraticCurveTo(c, c + R * 0.48, x0, y0); x.closePath(); }
  x.save(); x.shadowColor = 'rgba(40,15,0,.5)'; x.shadowBlur = 14; x.shadowOffsetY = 6; cpath(); x.fillStyle = '#d9953f'; x.fill(); x.restore();
  x.save(); cpath(); x.clip();
  x.fillStyle = rg(c - R * 0.2, c - R * 0.45, 4, R * 1.2, [[0, '#f6cf88'], [.55, '#e3a24c'], [1, '#b8722a']]); x.fillRect(0, 0, S, S);
  for(var i = 0; i < 70; i++){ x.fillStyle = 'rgba(' + (110 + r() * 40 | 0) + ',55,12,' + rr(.18, .45) + ')'; blob(rr(x0, x1), rr(c - R * .8, y0 + R * .3), rr(1.5, 6), 7, .4); x.fill(); }
  for(i = 0; i < 90; i++){ x.fillStyle = 'rgba(255,248,225,' + rr(.25, .6) + ')'; x.beginPath(); x.arc(rr(x0, x1), rr(c - R * .85, y0 + R * .3), rr(.5, 1.6), 0, PI * 2); x.fill(); }
  x.fillStyle = rg(c - R * 0.35, c - R * 0.55, 2, R * 0.9, [[0, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]); x.fillRect(0, 0, S, S);
  x.strokeStyle = 'rgba(110,55,15,.28)'; x.lineWidth = 2; x.beginPath(); x.moveTo(c - R * .55, c - R * .55); x.quadraticCurveTo(c, c - R * .25, c + R * .55, c - R * .55); x.stroke();
  x.restore();
  for(i = 0; i <= 26; i++){ var t = i / 26, px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * c + t * t * x0, py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (c + R * .48) + t * t * y0; x.strokeStyle = 'rgba(120,62,18,.6)'; x.lineWidth = 1.6; x.beginPath(); x.arc(px, py - 3, R * .042, 0, PI); x.stroke(); }
  return cv;
 }

 var plain = has(/focacc/), marinara = has(/marinara/), white = has(/bianca|panna|crema|bianco/);
 /* 1) cornicione */
 x.save(); x.shadowColor = 'rgba(40,15,0,.5)'; x.shadowBlur = 14; x.shadowOffsetY = 6; x.beginPath(); x.arc(c, c, R, 0, PI * 2); x.fillStyle = '#d99a47'; x.fill(); x.restore();
 x.beginPath(); x.arc(c, c, R, 0, PI * 2); x.fillStyle = rg(c, c, R * .6, R, [[0, '#f2c57c'], [.82, '#e2a455'], [1, '#bd7a2f']]); x.fill();
 for(var i = 0; i < 90; i++){ var a = r() * PI * 2, d = R * rr(.86, .99); x.fillStyle = 'rgba(' + (95 + r() * 40 | 0) + ',48,10,' + rr(.2, .55) + ')'; blob(c + Math.cos(a) * d, c + Math.sin(a) * d, rr(1, 3.4), 7, .45); x.fill(); }
 for(i = 0; i < 70; i++){ var a2 = r() * PI * 2, d2 = R * rr(.84, .99); x.fillStyle = 'rgba(255,245,215,' + rr(.2, .5) + ')'; x.beginPath(); x.arc(c + Math.cos(a2) * d2, c + Math.sin(a2) * d2, rr(.5, 1.4), 0, PI * 2); x.fill(); }
 x.lineCap = 'round'; x.strokeStyle = 'rgba(255,232,170,.55)'; x.lineWidth = R * .07; x.beginPath(); x.arc(c, c, R * .93, PI * 1.05, PI * 1.6); x.stroke();
 x.strokeStyle = 'rgba(100,50,12,.32)'; x.beginPath(); x.arc(c, c, R * .93, PI * 0.05, PI * 0.55); x.stroke();
 /* 2) salsa / base */
 var SR = R * 0.865;
 x.beginPath(); x.arc(c, c, SR, 0, PI * 2);
 if(plain) x.fillStyle = rg(c, c, 0, SR, [[0, '#f0c577'], [1, '#dc9c4b']]);
 else if(white) x.fillStyle = rg(c, c, 0, SR, [[0, '#f7e8bf'], [1, '#e8cf94']]);
 else x.fillStyle = rg(c - SR * .2, c - SR * .2, 2, SR, [[0, '#cf3a24'], [.7, '#b5271a'], [1, '#8f1a10']]);
 x.fill();
 x.strokeStyle = 'rgba(80,35,8,.4)'; x.lineWidth = 2; x.beginPath(); x.arc(c, c, SR, 0, PI * 2); x.stroke();
 if(!plain && !white){ for(i = 0; i < (marinara ? 110 : 40); i++){ var a3 = r() * PI * 2, d3 = SR * Math.sqrt(r()); x.fillStyle = 'rgba(255,120,80,' + rr(.1, .25) + ')'; x.beginPath(); x.arc(c + Math.cos(a3) * d3, c + Math.sin(a3) * d3, rr(1, 3), 0, PI * 2); x.fill(); } }
 /* 3) mozzarella fusa */
 if(!marinara && !plain){
  x.fillStyle = '#f7e3a0'; x.beginPath(); x.arc(c, c, R * .62, 0, PI * 2); x.fill();
  for(i = 0; i < 70; i++){
   var a4 = r() * PI * 2, d4 = R * .78 * Math.sqrt(r()), rad = R * rr(.12, .22), bx = c + Math.cos(a4) * d4, by = c + Math.sin(a4) * d4;
   x.fillStyle = rg(bx - rad * .3, by - rad * .3, 1, rad * 1.1, [[0, 'rgba(255,248,214,.98)'], [.8, 'rgba(250,230,160,.96)'], [1, 'rgba(244,214,130,.94)']]); blob(bx, by, rad * 1.15, 12, .12); x.fill();
  }
  for(i = 0; i < 34; i++){ var a5 = r() * PI * 2, d5 = R * .76 * Math.sqrt(r()); x.fillStyle = 'rgba(' + (205 + r() * 20 | 0) + ',' + (135 + r() * 30 | 0) + ',40,' + rr(.22, .42) + ')'; blob(c + Math.cos(a5) * d5, c + Math.sin(a5) * d5, rr(3, 9), 9, .35); x.fill(); }
  for(i = 0; i < 14; i++){ var a6 = r() * PI * 2, d6 = R * .74 * Math.sqrt(r()); x.fillStyle = 'rgba(150,75,20,' + rr(.2, .38) + ')'; blob(c + Math.cos(a6) * d6, c + Math.sin(a6) * d6, rr(1.5, 4), 7, .5); x.fill(); }
  for(i = 0; i < 20; i++){ var a7 = r() * PI * 2, d7 = R * .78 * Math.sqrt(r()); x.fillStyle = 'rgba(255,255,244,' + rr(.35, .65) + ')'; x.beginPath(); x.ellipse(c + Math.cos(a7) * d7, c + Math.sin(a7) * d7, rr(2, 6), rr(1, 2.4), r() * PI, 0, PI * 2); x.fill(); }
 }
 /* 4) ingredienti */
 var placed = [], zone = {};
 if(has(/stagioni/)) zone = {funghi: [0, PI / 2], cotto: [PI / 2, PI], carciofi: [PI, PI * 1.5], olive: [PI * 1.5, PI * 2]};
 function spot(key, rad){
  var z = zone[key] || [0, PI * 2], best = null, bd = -1e9;
  for(var k = 0; k < 16; k++){
   var a = z[0] + (z[1] - z[0]) * r(), d = R * .70 * Math.sqrt(r()); if(zone[key] && d < R * .16) d += R * .2;
   var px = c + Math.cos(a) * d, py = c + Math.sin(a) * d, m = 1e9;
   for(var j = 0; j < placed.length; j++){ var dx = px - placed[j][0], dy = py - placed[j][1], dd = Math.sqrt(dx * dx + dy * dy) - placed[j][2]; if(dd < m) m = dd; }
   if(m > bd){ bd = m; best = [px, py]; }
  }
  placed.push([best[0], best[1], rad * .65]); return best;
 }
 function put(key, n, size, fn){ for(var k = 0; k < n; k++){ var s = R * size * rr(.85, 1.15), p = spot(key, s); x.save(); x.translate(p[0], p[1]); x.rotate(r() * PI * 2); fn(s, k); x.restore(); } }
 x.shadowColor = 'rgba(35,10,0,.38)'; x.shadowBlur = 3; x.shadowOffsetY = 1.6;
 var crudo = has(/crudo|parma|san daniele/), cotto = has(/prosciutto|cotto/) && !crudo;

 if(has(/bufala|burrata|stracciatella/)) put('buf', 4, .17, function(s){ x.fillStyle = rg(-s * .3, -s * .3, 1, s * 1.1, [[0, '#ffffff'], [1, '#f1ead4']]); blob(0, 0, s, 12, .12); x.fill(); });
 if(has(/ricotta/)) put('ric', 5, .12, function(s){ x.fillStyle = rg(-s * .3, -s * .3, 1, s, [[0, '#ffffff'], [1, '#eee6cf']]); blob(0, 0, s, 10, .18); x.fill(); });
 if(has(/gorgonzola/)) put('gor', 6, .11, function(s){ x.fillStyle = '#f2eed9'; blob(0, 0, s, 9, .25); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = 'rgba(95,128,140,.75)'; for(var q = 0; q < 4; q++){ x.beginPath(); x.arc(rr(-s * .5, s * .5), rr(-s * .5, s * .5), rr(1, 2.4), 0, PI * 2); x.fill(); } });
 if(cotto) put('cotto', 7, .17, function(s){ x.fillStyle = rg(-s * .3, -s * .3, 1, s * 1.1, [[0, '#f7b4b0'], [1, '#e48c8c']]); blob(0, 0, s, 9, .22); x.fill(); x.strokeStyle = 'rgba(190,90,95,.7)'; x.lineWidth = 1; x.stroke(); x.strokeStyle = 'rgba(255,225,220,.7)'; x.beginPath(); x.arc(-s * .1, 0, s * .45, PI * .9, PI * 1.7); x.stroke(); });
 if(crudo) put('crudo', 6, .2, function(s){ x.fillStyle = rg(0, 0, 1, s, [[0, '#d2646b'], [1, '#b9444e']]); blob(0, 0, s, 9, .3); x.fill(); x.strokeStyle = 'rgba(255,236,226,.8)'; x.lineWidth = 1.6; x.beginPath(); x.arc(0, 0, s * .8, PI * .15, PI * .8); x.stroke(); });
 if(has(/speck|bacon|pancetta|guanciale/)) put('speck', 7, .16, function(s){ x.lineCap = 'round'; x.strokeStyle = '#b8503a'; x.lineWidth = s * .5; x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(0, s * .5, s, 0); x.stroke(); x.strokeStyle = 'rgba(255,230,210,.8)'; x.lineWidth = s * .14; x.stroke(); });
 if(has(/kebab|carne|manzo|agnello|doner|gyros/)) put('carne', 20, .12, function(s){ x.fillStyle = Math.random() < 0 ? '#000' : (r() < .5 ? '#7a4a26' : '#935c30'); blob(0, 0, s, 8, .3); x.save(); x.scale(2.1, .5); x.fill(); x.restore(); x.strokeStyle = 'rgba(190,130,70,.7)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-s * 1.1, -s * .1); x.lineTo(s * 1.0, -s * .15); x.stroke(); });
 if(has(/pollo|chicken/)) put('pollo', 10, .14, function(s){ x.fillStyle = rg(-s * .3, -s * .3, 1, s, [[0, '#f0d6a4'], [1, '#d9b274']]); blob(0, 0, s, 8, .25); x.fill(); });
 if(has(/salsiccia/)) put('sals', 13, .1, function(s){ x.fillStyle = r() < .5 ? '#8b4a2e' : '#a65f3a'; blob(0, 0, s, 7, .35); x.fill(); });
 if(has(/nduja/)) put('ndu', 6, .13, function(s){ x.fillStyle = rg(-s * .2, -s * .2, 1, s, [[0, '#e5572a'], [1, '#b5300f']]); blob(0, 0, s, 9, .3); x.fill(); });
 if(has(/tonno|tuna/)) put('tonno', 8, .13, function(s){ x.fillStyle = rg(-s * .3, -s * .3, 1, s, [[0, '#efc9ae'], [1, '#cf9c7e']]); blob(0, 0, s, 8, .32); x.fill(); x.strokeStyle = 'rgba(150,100,75,.6)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-s * .5, -s * .1); x.lineTo(s * .4, s * .15); x.stroke(); });
 if(has(/acciug|alici/)) put('acc', 6, .17, function(s){ x.lineCap = 'round'; x.strokeStyle = '#8c4a3c'; x.lineWidth = 4; x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(0, s * .45, s, 0); x.stroke(); x.strokeStyle = 'rgba(210,140,120,.7)'; x.lineWidth = 1.2; x.stroke(); });
 if(has(/salam|spianata|pepperoni/)) put('salame', 10, .125, function(s){ x.fillStyle = rg(-s * .3, -s * .3, 1, s, [[0, '#d2402f'], [.7, '#aa2218'], [1, '#7f150e']]); x.beginPath(); x.arc(0, 0, s, 0, PI * 2); x.fill(); x.strokeStyle = 'rgba(90,15,10,.7)'; x.lineWidth = 1.2; x.stroke(); x.shadowColor = 'transparent'; for(var q = 0; q < 6; q++){ var qa = r() * PI * 2, qd = s * .6 * Math.sqrt(r()); x.fillStyle = 'rgba(245,205,185,.85)'; x.beginPath(); x.arc(Math.cos(qa) * qd, Math.sin(qa) * qd, s * rr(.08, .15), 0, PI * 2); x.fill(); } x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.ellipse(-s * .35, -s * .4, s * .35, s * .16, -.6, 0, PI * 2); x.fill(); });
 if(has(/wurstel|wuerstel|würstel|frankfurt|hot ?dog/)) put('wur', 10, .12, function(s){ x.fillStyle = rg(-s * .3, -s * .3, 1, s, [[0, '#f0b194'], [.8, '#dc8a6a'], [1, '#c36d50']]); x.beginPath(); x.arc(0, 0, s, 0, PI * 2); x.fill(); x.strokeStyle = 'rgba(160,70,45,.7)'; x.lineWidth = 1.2; x.stroke(); x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.ellipse(-s * .3, -s * .35, s * .3, s * .14, -.6, 0, PI * 2); x.fill(); });
 if(has(/patatin|fries|chips/)) put('pat', 12, .12, function(s){ x.fillStyle = r() < .5 ? '#f3c552' : '#eab53f'; x.beginPath(); if(x.roundRect) x.roundRect(-s * 1.3, -s * .32, s * 2.6, s * .64, s * .25); else x.rect(-s * 1.3, -s * .32, s * 2.6, s * .64); x.fill(); x.strokeStyle = 'rgba(190,120,30,.7)'; x.lineWidth = 1; x.stroke(); });
 else if(has(/patata/)) put('pat', 11, .12, function(s){ x.fillStyle = rg(-s * .2, -s * .2, 1, s, [[0, '#f5dc98'], [1, '#e3bd62']]); x.beginPath(); x.arc(0, 0, s, 0, PI * 2); x.fill(); x.strokeStyle = 'rgba(180,130,40,.7)'; x.lineWidth = 1; x.stroke(); });
 if(has(/funghi|fungo|champignon|porcini/)) put('funghi', 9, .14, function(s){
  var f = has(/porcini/) ? '#e4cfa6' : '#efe3cb', e = has(/porcini/) ? '#9c7a4c' : '#b99c76';
  x.fillStyle = f; x.beginPath(); x.rect(-s * .32, -s * .1, s * .64, s * 1.0); x.fill(); x.strokeStyle = e; x.lineWidth = 1.1; x.stroke();
  x.fillStyle = rg(0, -s * .2, 1, s, [[0, '#fbf3e1'], [1, f]]); x.beginPath(); x.ellipse(0, -s * .1, s, s * .72, 0, PI, 0); x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = 'rgba(150,115,80,.55)'; x.beginPath(); x.arc(0, -s * .1, s * .55, PI * 1.1, PI * 1.9); x.stroke();
 });
 if(has(/oliv/)){ var verdi = has(/oliv\w* verd/); put('olive', 8, .075, function(s){ x.fillStyle = verdi ? '#8c9b3c' : '#24201f'; x.beginPath(); x.arc(0, 0, s, 0, PI * 2); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = verdi ? '#c14a38' : '#b87a3c'; x.beginPath(); x.arc(0, 0, s * .4, 0, PI * 2); x.fill(); x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 1.2; x.beginPath(); x.arc(0, 0, s * .8, PI * 1.1, PI * 1.6); x.stroke(); }); }
 if(has(/carciof/)) put('carciofi', 6, .15, function(s){ x.fillStyle = rg(0, 0, 1, s * 1.2, [[0, '#d7dc9c'], [1, '#aab66c']]); x.beginPath(); x.moveTo(0, -s); x.bezierCurveTo(s * 1.1, -s * .5, s * .9, s * .8, 0, s); x.bezierCurveTo(-s * .9, s * .8, -s * 1.1, -s * .5, 0, -s); x.fill(); x.strokeStyle = 'rgba(95,115,50,.8)'; x.lineWidth = 1.1; x.stroke(); x.beginPath(); x.moveTo(0, -s * .8); x.lineTo(0, s * .8); x.stroke(); });
 if(has(/peperon(?!cin)|peppers?/)) put('pep', 8, .1, function(s, k){ var col = ['#4e9e3a', '#d9382a', '#f0b82e'][k % 3]; x.lineCap = 'round'; x.strokeStyle = col; x.lineWidth = s * 1.05; x.beginPath(); x.arc(0, 0, s * 1.6, 0, PI * .6); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = s * .25; x.beginPath(); x.arc(0, -s * .25, s * 1.6, .05, PI * .5); x.stroke(); });
 if(has(/cipoll/)) put('cip', 8, .12, function(s){ x.lineCap = 'round'; x.strokeStyle = '#eadcee'; x.lineWidth = 2.6; x.beginPath(); x.arc(0, 0, s, 0, PI * 1.3); x.stroke(); x.strokeStyle = '#c9a5d4'; x.lineWidth = 1; x.stroke(); });
 if(has(/zucchin/)) put('zuc', 7, .11, function(s){ x.fillStyle = '#d3e39a'; x.beginPath(); x.arc(0, 0, s, 0, PI * 2); x.fill(); x.strokeStyle = '#3f7d2f'; x.lineWidth = 2.4; x.stroke(); x.fillStyle = 'rgba(120,150,60,.5)'; x.beginPath(); x.arc(0, 0, s * .45, 0, PI * 2); x.fill(); });
 if(has(/melanzan/)) put('mel', 6, .12, function(s){ x.fillStyle = '#eadfae'; x.beginPath(); x.arc(0, 0, s, 0, PI * 2); x.fill(); x.strokeStyle = '#4a2a5a'; x.lineWidth = 2.8; x.stroke(); x.strokeStyle = 'rgba(150,120,70,.6)'; x.lineWidth = 1; x.beginPath(); x.arc(0, 0, s * .5, 0, PI * 2); x.stroke(); });
 if(has(/pomodorini|datterini|ciliegin|pachino|pomodori freschi|pomodoro fresco/)) put('pom', 7, .1, function(s){ x.fillStyle = rg(-s * .3, -s * .3, 1, s, [[0, '#f26a52'], [1, '#bf2418']]); x.beginPath(); x.arc(0, 0, s, 0, PI * 2); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = 'rgba(250,200,90,.85)'; for(var q = 0; q < 4; q++){ x.beginPath(); x.arc(rr(-s * .4, s * .4), rr(-s * .4, s * .4), 1.2, 0, PI * 2); x.fill(); } x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.ellipse(-s * .3, -s * .35, s * .3, s * .14, -.6, 0, PI * 2); x.fill(); });
 if(has(/\bmais\b|sweetcorn|corn/)) put('mais', 18, .04, function(s){ x.fillStyle = '#f6c71d'; x.beginPath(); x.arc(0, 0, s, 0, PI * 2); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(-s * .3, -s * .3, s * .35, 0, PI * 2); x.fill(); });
 if(has(/ananas/)) put('ana', 7, .12, function(s){ x.fillStyle = '#f6d54c'; x.beginPath(); if(x.roundRect) x.roundRect(-s, -s * .8, s * 2, s * 1.6, s * .3); else x.rect(-s, -s * .8, s * 2, s * 1.6); x.fill(); x.strokeStyle = '#d9a62c'; x.lineWidth = 1.2; x.stroke(); });
 if(has(/uov[oa]|egg/)) put('uovo', 1, .3, function(s){ x.fillStyle = '#fffdf6'; blob(0, 0, s, 12, .12); x.fill(); x.strokeStyle = 'rgba(200,190,160,.7)'; x.stroke(); x.fillStyle = rg(-s * .12, -s * .12, 1, s * .5, [[0, '#ffd53a'], [1, '#e9a000']]); x.beginPath(); x.arc(0, 0, s * .42, 0, PI * 2); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(-s * .15, -s * .15, s * .1, 0, PI * 2); x.fill(); });
 if(has(/capperi/)) put('cap', 8, .045, function(s){ x.fillStyle = '#6f8f3a'; x.beginPath(); x.arc(0, 0, s, 0, PI * 2); x.fill(); x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.arc(-s * .3, -s * .3, s * .3, 0, PI * 2); x.fill(); });
 if(has(/broccol|friarielli|cime di rapa/)) put('bro', 6, .1, function(s){ x.fillStyle = '#3d7a2e'; for(var q = 0; q < 4; q++){ x.beginPath(); x.arc(rr(-s * .5, s * .5), rr(-s * .5, s * .5), s * .55, 0, PI * 2); x.fill(); } x.fillStyle = 'rgba(160,210,110,.35)'; x.beginPath(); x.arc(-s * .2, -s * .3, s * .35, 0, PI * 2); x.fill(); });
 if(has(/peperoncin|jalape/)) put('pc', 6, .06, function(s){ x.lineCap = 'round'; x.strokeStyle = '#d2271b'; x.lineWidth = 3; x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(0, s * .5, s, 0); x.stroke(); });
 if(has(/aglio/) || marinara) put('ag', marinara ? 12 : 6, .05, function(s){ x.fillStyle = '#f7ecc9'; blob(0, 0, s, 6, .35); x.fill(); });
 if(has(/parmigian|grana|pecorino|scaglie/)) put('par', 6, .13, function(s){ x.lineCap = 'round'; x.strokeStyle = '#f8ebbb'; x.lineWidth = 3; x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(0, s * .5, s, 0); x.stroke(); });
 if(has(/rucola|spinaci/)){ var dk = has(/spinaci/) && !has(/rucola/); put('ruc', 15, .1, function(s){ x.fillStyle = rg(-s * .3, 0, 1, s * 1.6, [[0, dk ? '#3f8b3a' : '#5aad47'], [1, dk ? '#235a26' : '#2f7d32']]); x.beginPath(); x.ellipse(0, 0, s * 1.7, s * .6, 0, 0, PI * 2); x.fill(); x.strokeStyle = 'rgba(190,235,150,.75)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-s * 1.5, 0); x.lineTo(s * 1.5, 0); x.stroke(); }); }
 if(has(/basilic/)) put('bas', 4, .15, function(s){ x.fillStyle = rg(0, 0, 1, s * 1.4, [[0, '#4aa04a'], [1, '#2a7a33']]); x.beginPath(); x.moveTo(-s * 1.2, 0); x.quadraticCurveTo(0, -s * 1.15, s * 1.3, 0); x.quadraticCurveTo(0, s * 1.15, -s * 1.2, 0); x.fill(); x.strokeStyle = 'rgba(190,235,150,.8)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-s * 1.1, 0); x.lineTo(s * 1.2, 0); x.stroke(); });
 /* origano + riflessi d'olio */
 x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0;
 var fl = marinara ? 60 : 22;
 for(i = 0; i < fl; i++){ var a8 = r() * PI * 2, d8 = R * .78 * Math.sqrt(r()); x.fillStyle = 'rgba(' + (50 + r() * 30 | 0) + ',' + (95 + r() * 40 | 0) + ',40,' + rr(.55, .9) + ')'; x.save(); x.translate(c + Math.cos(a8) * d8, c + Math.sin(a8) * d8); x.rotate(r() * PI); x.fillRect(-1.6, -.6, rr(2, 3.6), 1.2); x.restore(); }
 for(i = 0; i < 14; i++){ var a9 = r() * PI * 2, d9 = R * .78 * Math.sqrt(r()); x.fillStyle = 'rgba(255,245,200,.35)'; x.beginPath(); x.ellipse(c + Math.cos(a9) * d9, c + Math.sin(a9) * d9, rr(2, 5), rr(1, 2), r() * PI, 0, PI * 2); x.fill(); }
 /* 5) luce + spicchi */
 x.save(); x.beginPath(); x.arc(c, c, R, 0, PI * 2); x.clip();
 x.fillStyle = rg(c - R * .3, c - R * .35, 2, R * 1.15, [[0, 'rgba(255,255,255,.2)'], [.6, 'rgba(255,255,255,0)'], [1, 'rgba(60,20,0,.24)']]); x.fillRect(0, 0, S, S);
 x.restore();
 for(i = 0; i < 8; i++){ var ca = i / 8 * PI * 2 + .2; x.strokeStyle = 'rgba(70,30,5,.24)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(c + Math.cos(ca) * 4, c + Math.sin(ca) * 4); x.lineTo(c + Math.cos(ca) * R * .985, c + Math.sin(ca) * R * .985); x.stroke(); x.strokeStyle = 'rgba(255,240,200,.22)'; x.lineWidth = 1; x.beginPath(); x.moveTo(c + Math.cos(ca) * 4 + 1, c + Math.sin(ca) * 4 + 1); x.lineTo(c + Math.cos(ca) * R * .985 + 1, c + Math.sin(ca) * R * .985 + 1); x.stroke(); }
 return cv;
}


window.bpPizzaCanvas=function(P,sz){S=sz||240;return render(P);};
})();


(function(){
var U=0,D=[];
function gid(){return 'q'+(U++);}
function lin(st,h){var id=gid();D.push('<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(h?1:0)+'" y2="'+(h?0:1)+'">'+st.map(function(c,i){return '<stop offset="'+(i/(st.length-1))+'" stop-color="'+c+'"/>';}).join('')+'</linearGradient>');return 'url(#'+id+')';}
function rad(st){var id=gid();D.push('<radialGradient id="'+id+'" cx="50%" cy="40%" r="75%">'+st.map(function(c,i){return '<stop offset="'+(i/(st.length-1))+'" stop-color="'+c+'"/>';}).join('')+'</radialGradient>');return 'url(#'+id+')';}
function gloss(cx,cy,r,op){var id=gid();D.push('<radialGradient id="'+id+'" cx="35%" cy="28%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity="'+(op||.3)+'"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>');return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="url(#'+id+')"/>';}
function H(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function R(a){a=a>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function nz(s){s=String(s||'').toLowerCase();try{s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');}catch(e){}return s;}
function f(n){return Math.round(n*10)/10;}
function shadow(cx,cy,rx,ry,op){return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="#000" opacity="'+(op||.38)+'" filter="url(#bl)"/>';}
function grp(inner,s,tx,ty){return '<g transform="translate('+tx+' '+ty+') scale('+s+') translate(-200 -170)">'+inner+'</g>';}
function bg(c1,c2,kind,rnd){
 var id=gid(),o='';D.push('<radialGradient id="'+id+'" cx="50%" cy="38%" r="85%"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></radialGradient>');
 o+='<rect width="400" height="400" fill="url(#'+id+')"/>';
 if(kind==='wood'){o+='<path d="M0 96H400M0 200H400M0 304H400" stroke="#000" stroke-opacity=".16" stroke-width="3"/>';for(var i=0;i<14;i++){var y=rnd()*400,x=rnd()*300;o+='<path d="M'+f(x)+' '+f(y)+' q60 -6 120 0" stroke="#000" stroke-opacity=".07" stroke-width="2" fill="none"/>';}}
 else{for(var j=0;j<9;j++){o+='<circle cx="'+f(rnd()*400)+'" cy="'+f(rnd()*300)+'" r="'+f(10+rnd()*34)+'" fill="#fff" opacity=".06"/>';}}
 return o;
}
/* ---------- PIZZA ---------- */
function pt(rnd,rad,q){var a=q==null?rnd()*6.2832:(q*1.5708+.14+rnd()*1.29),d=q==null?Math.sqrt(rnd())*rad:18+Math.sqrt(rnd())*(rad-18);return [200+Math.cos(a)*d,170+Math.sin(a)*d];}
var T={
 salame:function(x,y){return '<g transform="translate('+f(x)+' '+f(y)+')"><circle r="14" fill="#b3261e"/><circle r="14" fill="none" stroke="#7a1410" stroke-width="2"/><circle cx="-4" cy="-3" r="2.2" fill="#f4c9b8"/><circle cx="5" cy="2" r="2" fill="#f4c9b8"/><circle cx="-2" cy="6" r="1.8" fill="#f4c9b8"/></g>';},
 prosc:function(x,y,a){return '<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(a)+')"><rect x="-16" y="-9" width="32" height="18" rx="8" fill="#f0a39d"/><rect x="-12" y="-4" width="24" height="5" rx="2.5" fill="#f9cdc8" opacity=".85"/></g>';},
 crudo:function(x,y,a){return '<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(a)+')"><rect x="-17" y="-8" width="34" height="16" rx="7" fill="#d4575a"/><rect x="-17" y="-8" width="34" height="5" rx="2.5" fill="#f6dcd6"/></g>';},
 wurst:function(x,y){return '<g transform="translate('+f(x)+' '+f(y)+')"><circle r="11" fill="#dd9a63" stroke="#b2673a" stroke-width="2"/><circle r="5" fill="#c97d47" opacity=".6"/></g>';},
 fungo:function(x,y,a){return '<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(a)+')"><path d="M-6 2 h12 v10 h-12z" fill="#d9c3a0" stroke="#a68a64" stroke-width="1.5"/><path d="M-14 4 Q-14 -13 0 -13 Q14 -13 14 4 Z" fill="#ebdcc2" stroke="#a68a64" stroke-width="1.5"/></g>';},
 oliva:function(x,y){return '<g transform="translate('+f(x)+' '+f(y)+')"><circle r="6.5" fill="#26221e"/><circle r="2.6" fill="#f3c95a"/></g>';},
 cipolla:function(x,y,a){return '<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(a)+')"><path d="M-15 3 A15 15 0 0 1 15 3" fill="none" stroke="#eedcf2" stroke-width="3.5" stroke-linecap="round"/><path d="M-8 3 A8 8 0 0 1 8 3" fill="none" stroke="#e2c8ea" stroke-width="3" stroke-linecap="round"/></g>';},
 zucca:function(x,y){return '<g transform="translate('+f(x)+' '+f(y)+')"><circle r="11" fill="#6fb23d" stroke="#3d7a22" stroke-width="2"/><circle r="6" fill="#a6d67a" opacity=".7"/></g>';},
 melan:function(x,y,a){return '<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(a)+')"><ellipse rx="13" ry="9" fill="#6b3f86" stroke="#3f2253" stroke-width="2"/><ellipse rx="7" ry="4" fill="#d8c3a2" opacity=".6"/></g>';},
 pep:function(x,y,a,c){return '<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(a)+')"><rect x="-14" y="-4.5" width="28" height="9" rx="4.5" fill="'+(c%2?'#e24a2c':'#f2b227')+'"/></g>';},
 carne:function(x,y,a){return '<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(a)+')"><path d="M-9 -3 L-2 -8 L8 -4 L9 4 L0 8 L-8 5Z" fill="#7b4426" stroke="#4d2813" stroke-width="1.5"/></g>';},
 tonno:function(x,y,a){return '<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(a)+')"><path d="M-9 -2 L-1 -7 L8 -3 L8 4 L-2 7 L-9 4Z" fill="#e9b5a0" stroke="#c98a76" stroke-width="1.5"/></g>';},
 pollo:function(x,y,a){return '<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(a)+')"><rect x="-10" y="-6" width="20" height="12" rx="5" fill="#f1d9a2" stroke="#caa45e" stroke-width="1.5"/></g>';},
 patat:function(x,y,a){return '<rect x="-2.5" y="-12" width="5" height="24" rx="2" transform="translate('+f(x)+' '+f(y)+') rotate('+f(a)+')" fill="#f5c542"/>';},
 pom:function(x,y){return '<g transform="translate('+f(x)+' '+f(y)+')"><circle r="7.5" fill="#d92d20"/><circle cx="-2.5" cy="-2.5" r="2" fill="#fff" opacity=".55"/></g>';},
 bas:function(x,y,a){return '<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(a)+')"><ellipse rx="12" ry="6" fill="#2f8f3a"/><path d="M-11 0 H11" stroke="#1d6a28" stroke-width="1.4"/></g>';},
 carc:function(x,y,a){return '<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(a)+')"><path d="M-10 6 Q-12 -10 0 -12 Q12 -10 10 6 Z" fill="#b9c77f" stroke="#7d8d44" stroke-width="1.6"/><path d="M0 -10 V5" stroke="#7d8d44" stroke-width="1.5"/></g>';},
 uovo:function(x,y){return '<g transform="translate('+f(x)+' '+f(y)+')"><ellipse rx="19" ry="16" fill="#fffdf6" stroke="#e6dcc0" stroke-width="2"/><circle r="8" fill="#f5b800"/></g>';},
 gorg:function(x,y){return '<g transform="translate('+f(x)+' '+f(y)+')"><circle r="9" fill="#f3f1e2"/><circle cx="-3" cy="-2" r="2" fill="#6c83b5"/><circle cx="3" cy="3" r="1.8" fill="#6c83b5"/></g>';},
 bufala:function(x,y){return '<g transform="translate('+f(x)+' '+f(y)+')"><circle r="15" fill="#fffaf0"/><circle cx="-4" cy="-5" r="5" fill="#fff" opacity=".8"/></g>';},
 anan:function(x,y,a){return '<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(a)+')"><path d="M-10 6 A12 12 0 0 1 10 6 Z" fill="#f7d23e" stroke="#d3a914" stroke-width="1.5"/></g>';},
 mais:function(x,y){return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="3.6" fill="#f9d423"/>';},
 capp:function(x,y){return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="3.2" fill="#6b8a2f"/>';},
 acc:function(x,y,a){return '<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(a)+')"><path d="M-14 0 Q-7 -6 0 0 T14 0" fill="none" stroke="#8a3a22" stroke-width="4" stroke-linecap="round"/></g>';},
 gamb:function(x,y,a){return '<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(a)+')"><path d="M-12 4 C-12 -12 10 -12 12 2 C8 -4 -4 -4 -8 6Z" fill="#f6937f" stroke="#c55b47" stroke-width="1.4"/></g>';}
};
var RULES=[[/salam|spianata|pepperoni|diavol|piccante/,'salame',10],[/prosciutto cotto|cotto|capricciosa|prosciutto e funghi/,'prosc',7],[/crudo|parma/,'crudo',6],[/wurstel|hot dog|wuerstel/,'wurst',9],[/funghi|champignon|porcin|fungo|boscaiola|capricciosa/,'fungo',7],[/olive|oliva|capricciosa|napoli/,'oliva',8],[/cipoll|kebab/,'cipolla',8],[/zucchin|ortolan|verdur|vegetar/,'zucca',8],[/melanzan|ortolan|parmigiana/,'melan',5],[/peperon|ortolan/,'pep',7],[/kebab|carne|manzo|agnello|hamburger|salsiccia/,'carne',14],[/tonno/,'tonno',9],[/pollo|chicken/,'pollo',8],[/patatin|fries|patate/,'patat',16],[/pomodor|datterini|pachino|ortolan/,'pom',7],[/carciof|capricciosa/,'carc',6],[/uov/,'uovo',1],[/gorgonzola|brie|formaggi/,'gorg',6],[/bufal|burrata/,'bufala',5],[/ananas|hawaii/,'anan',7],[/mais/,'mais',20],[/capper|napoli/,'capp',12],[/acciug|napoli/,'acc',5],[/gamber|frutti di mare|mare/,'gamb',7],[/basilic|rucola|origano/,'bas',6]];
function pizzaBody(s,rnd,r,x,y){
 var o='',i,ri=r-18,noCh=/marinara/.test(s),white=/bianca|quattro formaggi|4 formaggi/.test(s);
 o+='<circle cx="206" cy="184" r="'+(r+4)+'" fill="#000" opacity=".42" filter="url(#bl)"/>';
 o+='<circle cx="200" cy="170" r="'+r+'" fill="'+lin(['#f4c673','#c78431'])+'"/><circle cx="200" cy="170" r="'+(r-3)+'" fill="none" stroke="#8d5217" stroke-opacity=".35" stroke-width="5"/>';
 for(i=0;i<16;i++){var a=rnd()*6.28,d=r-5-rnd()*9;o+='<circle cx="'+f(200+Math.cos(a)*d)+'" cy="'+f(170+Math.sin(a)*d)+'" r="'+f(2+rnd()*4)+'" fill="#7a3f0f" opacity=".27"/>';}
 o+='<circle cx="200" cy="170" r="'+ri+'" fill="'+(white?'#f6e8bd':rad(['#e2512f','#b5301a']))+'"/>';
 if(!noCh){o+='<circle cx="200" cy="170" r="'+(ri-5)+'" fill="'+lin(['#fbe08c','#efbd4a'])+'"/>';
  for(i=0;i<18;i++){var p=pt(rnd,ri-16);o+='<ellipse cx="'+f(p[0])+'" cy="'+f(p[1])+'" rx="'+f(8+rnd()*10)+'" ry="'+f(5+rnd()*6)+'" transform="rotate('+f(rnd()*180)+' '+f(p[0])+' '+f(p[1])+')" fill="'+(rnd()>.5?'#fdeeb4':'#eab43f')+'" opacity=".7"/>';}}
 else{for(i=0;i<22;i++){var p2=pt(rnd,ri-8);o+='<circle cx="'+f(p2[0])+'" cy="'+f(p2[1])+'" r="2.2" fill="#2f7a2a" opacity=".8"/>';}}
 var used=0,pp,k;
 if(/quattro stagioni|4 stagioni/.test(s)){
  var Q=[['fungo',5],['prosc',4],['carc',5],['oliva',7]];
  Q.forEach(function(q,qi){for(k=0;k<q[1];k++){pp=pt(rnd,ri-12,qi);o+=T[q[0]](pp[0],pp[1],rnd()*160-80,k);}});
  o+='<path d="M200 '+(170-ri+6)+' V'+(170+ri-6)+' M'+(200-ri+6)+' 170 H'+(200+ri-6)+'" stroke="#c78431" stroke-width="5" stroke-linecap="round"/>';used=1;
 }else{
  RULES.forEach(function(ru){
   if(ru[0].test(s)&&T[ru[1]]){used++;var n=ru[2];for(k=0;k<n;k++){pp=pt(rnd,ri-12);o+=T[ru[1]](pp[0],pp[1],rnd()*160-80,k);}}
  });
  if(!used&&!noCh){for(k=0;k<6;k++){pp=pt(rnd,ri-14);o+=T.bas(pp[0],pp[1],rnd()*160-80);}for(k=0;k<5;k++){pp=pt(rnd,ri-14);o+=T.pom(pp[0],pp[1]);}}
 }
 for(i=0;i<4;i++){var ang=i*Math.PI/4;o+='<path d="M'+f(200-Math.cos(ang)*ri)+' '+f(170-Math.sin(ang)*ri)+' L'+f(200+Math.cos(ang)*ri)+' '+f(170+Math.sin(ang)*ri)+'" stroke="#6b3209" stroke-opacity=".2" stroke-width="1.6"/>';}
 o+=gloss(200,170,r,.28);
 return o;
}
function calzoneBody(s,rnd){
 var o='',i,k,list=[];
 var add=function(x){if(list.indexOf(x)<0&&list.length<4)list.push(x);};
 RULES.forEach(function(ru){if(ru[0].test(s)&&T[ru[1]]&&ru[1]!=='patat'&&ru[1]!=='mais')add(ru[1]);});
 if(!list.length){
  if(/formagg/.test(s)){add('bufala');add('gorg');}
  else if(/kebab/.test(s)){add('carne');add('cipolla');add('pom');}
  else if(/farcit/.test(s)){add('prosc');add('fungo');add('pom');add('bufala');}
  else if(/pizza/.test(s)){add('salame');add('oliva');add('pom');add('bufala');}
  else{add('prosc');add('bufala');add('pom');}
 }
 if(list.indexOf('bufala')<0&&list.indexOf('gorg')<0&&list.length<4)list.push('bufala');
 var d='<path d="M58 226 A142 142 0 0 1 342 226 Q342 246 322 248 L78 248 Q58 246 58 226Z" fill="'+lin(['#f6cd80','#c98532'])+'"/>';
 for(i=0;i<16;i++){var x=80+rnd()*240,y=110+rnd()*110;if(Math.pow((x-200)/140,2)+Math.pow((y-232)/140,2)<.8)d+='<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(4+rnd()*8)+'" fill="#8a4a12" opacity=".24"/>';}
 d+='<path d="M62 232 H338" stroke="#a8681f" stroke-width="7" stroke-dasharray="11 7" stroke-linecap="round" opacity=".85"/>';
 d+='<path d="M150 150 q18 -10 36 0 M215 135 q18 -10 36 0" stroke="#8a4a12" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/>';
 d+='<path d="M120 100 Q200 72 280 100 Q200 88 120 100Z" fill="#fff" opacity=".28"/>';
 var cid=gid(),dp='M58 226 A142 142 0 0 1 342 226 Q342 246 322 248 L78 248 Q58 246 58 226Z';
 D.push('<clipPath id="'+cid+'"><path d="'+dp+'"/></clipPath>');
 o+=shadow(206,252,150,14,.45)+d;
 o+='<g clip-path="url(#'+cid+')"><path d="M218 40 Q200 100 220 150 Q204 200 216 270 H380 V40Z" fill="#c98532"/><path d="M228 40 Q212 100 230 150 Q216 200 226 270 H380 V40Z" fill="'+lin(['#f8e5ae','#f0cd7c'])+'"/>';
 for(i=0;i<7;i++)o+='<ellipse cx="'+f(250+rnd()*90)+'" cy="'+f(100+rnd()*130)+'" rx="'+f(14+rnd()*14)+'" ry="'+f(9+rnd()*9)+'" fill="#fdf0c0" opacity=".85"/>';
 var P=[[262,112],[318,124],[250,170],[304,176],[270,222],[330,222]];
 for(k=0;k<P.length;k++){var kk=list[k%list.length];o+='<g transform="translate('+P[k][0]+' '+P[k][1]+') scale(2.1)">'+T[kk](0,0,k*41-60,k)+'</g>';}
 o+='</g><path d="M218 70 Q200 120 220 160 Q204 205 216 246" fill="none" stroke="#a8681f" stroke-width="5" stroke-linecap="round" opacity=".7"/>';
 return o;
}
/* ---------- BURGER / PANINO / PIADINA ---------- */
function burgerBody(s,rnd){
 var o='',i,crisp=/crispy|chicken|pollo/.test(s),bbq=/barbecue|bbq/.test(s);
 o+=shadow(206,300,130,16,.5);
 o+='<rect x="85" y="252" width="230" height="40" rx="18" fill="'+lin(['#e5ae5e','#bd7a2e'])+'"/>';
 o+='<rect x="78" y="212" width="244" height="44" rx="22" fill="'+(crisp?lin(['#f0b648','#c98521']):lin(['#7d4428','#46210f']))+'"/>';
 if(crisp)for(i=0;i<18;i++)o+='<circle cx="'+f(96+rnd()*208)+'" cy="'+f(222+rnd()*26)+'" r="'+f(3+rnd()*4)+'" fill="#f8d27a" opacity=".8"/>';
 if(bbq)o+='<path d="M80 216 H320 V226 q-10 22 -22 2 q-8 24 -22 0 q-14 26 -28 0 q-10 20 -22 -2 q-14 24 -30 2 q-12 20 -28 -2 q-14 18 -30 0 q-12 12 -22 -4Z" fill="#3a1a0c" opacity=".92"/>';
 o+='<path d="M80 210 H320 L302 232 L284 212 L248 238 L224 212 L190 234 L160 212 L130 236 L110 212 Z" fill="#ffc933"/>';
 o+='<rect x="84" y="194" width="232" height="22" rx="11" fill="#e5382b"/><ellipse cx="140" cy="205" rx="30" ry="5" fill="#f26a5c" opacity=".7"/><ellipse cx="258" cy="205" rx="34" ry="5" fill="#f26a5c" opacity=".7"/>';
 o+='<path d="M70 200 q15 -22 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 V214 H70Z" fill="#5bbd3f"/><path d="M76 200 q12 -14 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" stroke="#8fe06a" stroke-width="3" fill="none" opacity=".8"/>';
 o+='<path d="M82 192 C82 118 130 92 200 92 C270 92 318 118 318 192Z" fill="'+lin(['#efbb68','#c27a2e'])+'"/>';
 for(i=0;i<20;i++){var x=110+rnd()*180,y=108+rnd()*60;o+='<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="7" ry="3.4" transform="rotate('+f(rnd()*180)+' '+f(x)+' '+f(y)+')" fill="#fff4d6"/>';}
 o+='<path d="M110 150 Q130 110 190 104" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".35"/>';
 return '<g transform="translate(0 -22)">'+o+'</g>';
}
function panBody(s,rnd){
 var o='',i,fal=/falafel/.test(s),hd=/hot ?dog/.test(s);
 o+=shadow(206,286,150,16,.5);
 o+='<path d="M52 212 Q52 252 92 252 H308 Q348 252 348 212Z" fill="'+lin(['#e3ac5c','#b9762b'])+'"/>';
 if(hd){o+='<rect x="64" y="178" width="272" height="40" rx="20" fill="'+lin(['#d9663a','#a8401c'])+'"/><path d="M72 192 q16 -12 32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0" stroke="#f5c518" stroke-width="6" fill="none" stroke-linecap="round"/>';}
 else if(fal){o+='<path d="M58 204 q18 -24 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 V222 H58Z" fill="#5bbd3f"/>';for(i=0;i<5;i++){var cx=100+i*50;o+='<circle cx="'+cx+'" cy="196" r="21" fill="#6d5a2a"/><circle cx="'+(cx-5)+'" cy="191" r="3" fill="#94b94c"/><circle cx="'+(cx+6)+'" cy="200" r="2.6" fill="#94b94c"/><circle cx="'+(cx+4)+'" cy="188" r="2.2" fill="#c9a24a"/>';}o+='<circle cx="150" cy="178" r="13" fill="#e5382b"/><circle cx="262" cy="180" r="13" fill="#e5382b"/><path d="M80 188 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0" stroke="#fff6df" stroke-width="6" fill="none" stroke-linecap="round"/>';}
 else{o+='<path d="M56 206 q18 -24 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 V222 H56Z" fill="#5bbd3f"/>';for(i=0;i<9;i++){var x=84+i*29;o+='<rect x="'+(x-18)+'" y="'+f(178+rnd()*12)+'" width="40" height="'+f(20+rnd()*8)+'" rx="10" fill="'+(rnd()>.5?'#8a5230':'#a96c3f')+'" transform="rotate('+f(rnd()*16-8)+' '+x+' 196)"/>';}o+='<circle cx="140" cy="176" r="12" fill="#e5382b"/><circle cx="250" cy="178" r="12" fill="#e5382b"/><path d="M76 186 q20 -16 40 0 t40 0 t40 0 t40 0 t40 0" stroke="#fff6df" stroke-width="6" fill="none" stroke-linecap="round"/>';}
 o+='<path d="M54 186 Q54 112 130 106 H270 Q346 112 346 186Z" fill="'+lin(['#eebb68','#c27a2e'])+'"/>';
 for(i=0;i<16;i++){var x2=100+rnd()*200,y2=118+rnd()*48;o+='<ellipse cx="'+f(x2)+'" cy="'+f(y2)+'" rx="7" ry="3.4" transform="rotate('+f(rnd()*180)+' '+f(x2)+' '+f(y2)+')" fill="#fff4d6"/>';}
 o+='<path d="M86 160 Q110 120 190 114" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".33"/>';
 return '<g transform="translate(0 -6)">'+o+'</g>';
}
/* ---------- INGREDIENTI REALISTICI (piadine / vaschette) ---------- */
var FG=null;
function fdInit(){FG={
 meat:lin(['#e0a65c','#9a5a28','#64331a']),meatB:lin(['#cf9150','#7a4420','#4e2813']),
 leaf:lin(['#c4f088','#62bb46','#3d8f2e']),
 tom:rad(['#f7705d','#dc2f22','#a81a12']),cuc:rad(['#e2f3b8','#86c653','#4a9a30']),
 fal:rad(['#cf9b50','#8f5f26','#5a3a14']),fry:lin(['#fde585','#f0b832','#d38d12']),
 ham:lin(['#f9c1b8','#e48d87','#c4605d']),saus:lin(['#f58f66','#c94e24','#7e2a10']),
 mush:lin(['#fbf2e3','#e6d3b6','#c9ad88']),tuna:lin(['#f3d8b4','#d9a97b','#b8834f']),
 brie:lin(['#fff6cf','#f3dd95']),pia:rad(['#f8e3ac','#edc77a','#d9a350']),
 sl:rad(['#f7ae8a','#dc6f4e','#a8381c']),cab:lin(['#c76bd0','#8a3a96'])
};}
function fdBlob(rx,ry,n,j,rnd){var p=[],i,a,k,d,q,nx;
 for(i=0;i<n;i++){a=i/n*6.2832;k=1+(rnd()-.5)*j;p.push([Math.cos(a)*rx*k,Math.sin(a)*ry*k]);}
 d='M'+f((p[0][0]+p[n-1][0])/2)+' '+f((p[0][1]+p[n-1][1])/2);
 for(i=0;i<n;i++){q=p[i];nx=p[(i+1)%n];d+=' Q'+f(q[0])+' '+f(q[1])+' '+f((q[0]+nx[0])/2)+' '+f((q[1]+nx[1])/2);}
 return d+'Z';}
function fdPut(inner,x,y,rot,sc){return '<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(rot||0)+') scale('+(sc||1)+')">'+inner+'</g>';}
function fdLeaf(rnd){var d=fdBlob(48,31,16,.5,rnd),o='';
 o+='<path d="'+d+'" transform="translate(2 4)" fill="#000" opacity=".22"/>';
 o+='<path d="'+d+'" fill="'+FG.leaf+'" stroke="#2f7d2a" stroke-opacity=".6" stroke-width="1.6"/>';
 o+='<path d="M-42 2 Q0 -6 42 0 M-16 -2 L-26 -18 M2 -3 L-4 -21 M16 -2 L26 -17 M-12 0 L-24 13 M8 0 L12 19" stroke="#efffd2" stroke-opacity=".65" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
 o+='<path d="'+d+'" fill="none" stroke="#f0ffd8" stroke-opacity=".4" stroke-width="2.4" transform="scale(.84)"/>';return o;}
function fdTom(){var o='<ellipse cx="2" cy="4" rx="19" ry="18" fill="#000" opacity=".22"/><circle r="19" fill="#c0261b"/><circle r="17" fill="'+FG.tom+'"/><circle r="12.5" fill="#f88a7a" opacity=".5"/>',i,a,x,y;
 for(i=0;i<4;i++){a=i*1.5708+.4;x=Math.cos(a)*7.6;y=Math.sin(a)*7.6;o+='<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="5.4" ry="3.6" transform="rotate('+f(a*57.3)+' '+f(x)+' '+f(y)+')" fill="#ffa595" opacity=".8"/><circle cx="'+f(x*1.1)+'" cy="'+f(y*1.1)+'" r="1.7" fill="#f9de82"/>';}
 return o+'<circle r="3" fill="#ffddd5" opacity=".85"/><path d="M-12 -8 A14 14 0 0 1 -2 -14" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" fill="none" stroke-linecap="round"/>';}
function fdOnion(){return '<ellipse cx="1.5" cy="3" rx="17" ry="13" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="4"/><ellipse rx="17" ry="13" fill="none" stroke="#c4569a" stroke-width="3.6"/><ellipse rx="17" ry="13" fill="none" stroke="#f7dcec" stroke-width="1" opacity=".7"/><ellipse rx="11" ry="8" fill="none" stroke="#dd8dbc" stroke-width="3"/><ellipse rx="5.5" ry="3.8" fill="none" stroke="#c4569a" stroke-width="2.4"/>';}
function fdCuc(){var o='<circle cx="2" cy="3" r="15" fill="#000" opacity=".22"/><circle r="15" fill="#3f8f2c"/><circle r="13" fill="'+FG.cuc+'"/><circle r="8.5" fill="#eaf6c9" opacity=".85"/>',i,a;
 for(i=0;i<6;i++){a=i*1.047;o+='<ellipse cx="'+f(Math.cos(a)*5)+'" cy="'+f(Math.sin(a)*5)+'" rx="1.6" ry=".9" fill="#c8e08a"/>';}
 return o+'<path d="M-9 -7 A11 11 0 0 1 -1 -11" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/>';}
function fdFal(rnd,half){var o='<ellipse cx="2" cy="16" rx="18" ry="4.5" fill="#000" opacity=".3"/>',i,a,r;
 if(half){o+='<circle r="19" fill="#7a5420"/><circle r="16" fill="#b9bf5c"/>';
  for(i=0;i<26;i++){a=rnd()*6.28;r=rnd()*14;o+='<circle cx="'+f(Math.cos(a)*r)+'" cy="'+f(Math.sin(a)*r)+'" r="'+f(.8+rnd()*1.6)+'" fill="'+(rnd()>.5?'#5f8c2c':'#8c9a3c')+'" opacity=".8"/>';}
  for(i=0;i<7;i++){a=rnd()*6.28;r=rnd()*12;o+='<ellipse cx="'+f(Math.cos(a)*r)+'" cy="'+f(Math.sin(a)*r)+'" rx="1.8" ry="1.2" fill="#6a7230" opacity=".6"/>';}
  return o;}
 o+='<circle r="19" fill="'+FG.fal+'"/>';
 for(i=0;i<26;i++){a=rnd()*6.28;r=rnd()*16;o+='<circle cx="'+f(Math.cos(a)*r)+'" cy="'+f(Math.sin(a)*r)+'" r="'+f(.7+rnd()*1.6)+'" fill="'+(rnd()>.6?'#5a8a2c':'#3d2810')+'" opacity=".7"/>';}
 return o+'<path d="M-13 -9 A16 16 0 0 1 -1 -16" stroke="#fff" stroke-opacity=".38" stroke-width="2.8" fill="none" stroke-linecap="round"/>';}
function fdMeat(rnd,b){var d=fdBlob(30,10,12,.75,rnd),o='',i;
 o+='<path d="'+d+'" transform="translate(1.5 3)" fill="#000" opacity=".28"/>';
 o+='<path d="'+d+'" fill="'+(b?FG.meatB:FG.meat)+'" stroke="#4b250f" stroke-opacity=".7" stroke-width="1.2"/>';
 o+='<path d="'+d+'" fill="none" stroke="#f1c47c" stroke-opacity=".55" stroke-width="2.2" transform="scale(.78 .6) translate(0 -3)"/>';
 for(i=0;i<5;i++)o+='<path d="M'+f(-22+rnd()*40)+' '+f(-5+rnd()*8)+' l'+f(5+rnd()*8)+' '+f(-3+rnd()*6)+'" stroke="'+(rnd()>.5?'#4a230d':'#f4cf8c')+'" stroke-opacity=".6" stroke-width="1.8" stroke-linecap="round"/>';
 return o;}
function fdTuna(rnd){var d=fdBlob(19,13,9,.5,rnd);return '<path d="'+d+'" transform="translate(1.5 3)" fill="#000" opacity=".22"/><path d="'+d+'" fill="'+FG.tuna+'" stroke="#a8743f" stroke-opacity=".6" stroke-width="1"/><path d="M-13 -3 Q0 -8 13 -3 M-14 2 Q0 -3 14 2 M-10 7 Q0 3 10 7" stroke="#fff3df" stroke-opacity=".65" stroke-width="1.6" fill="none"/>';}
function fdMayo(rnd){var d=fdBlob(13,10,8,.4,rnd);return '<path d="'+d+'" transform="translate(1 2.5)" fill="#000" opacity=".2"/><path d="'+d+'" fill="#fff7e2" stroke="#e8d7a8" stroke-width="1"/><ellipse cx="-4" cy="-3" rx="5" ry="2.4" fill="#fff" opacity=".9"/>';}
function fdHam(){return '<path d="M-34 -2 Q-30 -14 -14 -12 Q0 -18 14 -12 Q32 -14 34 0 Q36 14 18 16 Q0 22 -16 16 Q-36 16 -34 -2Z" transform="translate(1.5 3)" fill="#000" opacity=".22"/><path d="M-34 -4 Q-30 -16 -14 -14 Q0 -20 14 -14 Q32 -16 34 -2 Q36 12 18 14 Q0 20 -16 14 Q-36 14 -34 -4Z" fill="'+FG.ham+'" stroke="#b5504e" stroke-opacity=".55" stroke-width="1.2"/><path d="M-30 -2 Q-12 -10 6 -6 Q22 -2 30 -6" stroke="#fde8e3" stroke-width="3" fill="none" opacity=".75" stroke-linecap="round"/><path d="M-24 6 Q-6 12 22 6" stroke="#b95a58" stroke-opacity=".5" stroke-width="2" fill="none"/>';}
function fdBrie(){return '<path d="M0 16 L-26 -6 A36 36 0 0 1 26 -6 Z" transform="translate(1.5 3)" fill="#000" opacity=".22"/><path d="M0 16 L-26 -6 A36 36 0 0 1 26 -6 Z" fill="'+FG.brie+'" stroke="#d9c26e" stroke-opacity=".8" stroke-width="1"/><path d="M-26 -6 A36 36 0 0 1 26 -6" fill="none" stroke="#fffef7" stroke-width="5"/><path d="M-26 -6 A36 36 0 0 1 26 -6" fill="none" stroke="#e8d792" stroke-width="1" transform="translate(0 3)"/><circle cx="-6" cy="2" r="1.8" fill="#e6cf7a"/><circle cx="7" cy="-1" r="2.2" fill="#e6cf7a"/><circle cx="1" cy="8" r="1.4" fill="#e6cf7a"/>';}
function fdMush(){return '<path d="M-15 -3 C-15 -18 15 -18 15 -3 C15 1 10 2 6 2 L6 12 C6 16 -6 16 -6 12 L-6 2 C-10 2 -15 1 -15 -3Z" transform="translate(1.5 3)" fill="#000" opacity=".22"/><path d="M-15 -3 C-15 -18 15 -18 15 -3 C15 1 10 2 6 2 L6 12 C6 16 -6 16 -6 12 L-6 2 C-10 2 -15 1 -15 -3Z" fill="'+FG.mush+'" stroke="#b79a73" stroke-width="1.2"/><path d="M-11 -6 Q0 -12 11 -6" stroke="#fff" stroke-opacity=".8" stroke-width="2" fill="none"/><path d="M-4 3 L-4 11 M0 3 L0 12 M4 3 L4 11" stroke="#c9ad88" stroke-width="1"/>';}
function fdSaus(rnd){var o='<rect x="-44" y="-9" width="88" height="22" rx="11" fill="#000" opacity=".25" transform="translate(2 3)"/><rect x="-44" y="-11" width="88" height="22" rx="11" fill="'+FG.saus+'" stroke="#6a2410" stroke-opacity=".6"/>',i;
 for(i=0;i<5;i++)o+='<path d="M'+(-30+i*14)+' -10 L'+(-24+i*14)+' 10" stroke="#4a1a08" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>';
 return o+'<rect x="-38" y="-8" width="72" height="3.6" rx="1.8" fill="#fff" opacity=".4"/>';}
function fdFry(rnd){var L=46+rnd()*18;return '<rect x="'+f(-L/2)+'" y="-4" width="'+f(L)+'" height="9" rx="2.5" fill="#000" opacity=".22" transform="translate(1.5 2.5)"/><rect x="'+f(-L/2)+'" y="-4.5" width="'+f(L)+'" height="9" rx="2.5" fill="'+FG.fry+'" stroke="#c98a14" stroke-opacity=".7" stroke-width=".8"/><rect x="'+f(-L/2+3)+'" y="-3.4" width="'+f(L*.55)+'" height="2" rx="1" fill="#fff6c8" opacity=".65"/>'+(rnd()>.5?'<circle cx="'+f(L*.2)+'" cy="1" r="1.4" fill="#b5740f" opacity=".65"/>':'');}
function fdCab(){return '<path d="M-22 0 Q-8 -8 4 -2 T24 -3" stroke="#000" stroke-opacity=".2" stroke-width="5" fill="none" stroke-linecap="round" transform="translate(1 2)"/><path d="M-22 0 Q-8 -8 4 -2 T24 -3" stroke="#a54fb0" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M-20 -1 Q-8 -7 4 -3 T22 -4" stroke="#e4b2ea" stroke-opacity=".7" stroke-width="1.2" fill="none"/>';}
function fdSauce(x0,y0,x1,y1,amp,n,col,w){var d='M'+f(x0)+' '+f(y0),dx=(x1-x0)/n,dy=(y1-y0)/n,len=Math.sqrt(dx*dx+dy*dy)||1,px=-dy/len*amp,py=dx/len*amp,i,sx,sy;
 for(i=0;i<n;i++){sx=x0+dx*i;sy=y0+dy*i;d+=' Q'+f(sx+dx/2+(i%2?px:-px))+' '+f(sy+dy/2+(i%2?py:-py))+' '+f(sx+dx)+' '+f(sy+dy);}
 return '<path d="'+d+'" stroke="#000" stroke-opacity=".22" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(1.5 3)"/><path d="'+d+'" stroke="'+col+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" stroke="#fff" stroke-opacity=".5" stroke-width="'+f(w*.28)+'" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(-1 -1.6)"/>';}
function fdPiadina(rnd,cx,cy,rx,ry){var o='',i,a,r,x,y,s;
 o+=shadow(cx+4,cy+ry*.98,rx*1.04,ry*.3,.55);
 o+='<ellipse cx="'+cx+'" cy="'+(cy+12)+'" rx="'+rx+'" ry="'+ry+'" fill="#9a6828"/>';
 o+='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+FG.pia+'" stroke="#c28a3a" stroke-width="3"/>';
 for(i=0;i<38;i++){a=rnd()*6.2832;r=Math.sqrt(rnd())*.93;x=cx+Math.cos(a)*r*rx;y=cy+Math.sin(a)*r*ry;s=4+rnd()*12;
  o+='<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="'+f(s)+'" ry="'+f(s*.62)+'" transform="rotate('+f(rnd()*180)+' '+f(x)+' '+f(y)+')" fill="'+(rnd()>.5?'#c98d3d':'#8e5420')+'" opacity="'+(rnd()>.5?'.3':'.42')+'"/>';}
 o+='<path d="M'+f(cx-rx*.86)+' '+f(cy-ry*.5)+' A'+f(rx*.95)+' '+f(ry*.95)+' 0 0 1 '+f(cx+rx*.2)+' '+f(cy-ry*.97)+'" stroke="#fff" stroke-opacity=".4" stroke-width="5" fill="none" stroke-linecap="round"/>';
 return o;}
function piaBody(s,rnd,nm){
 fdInit();nm=nm||s;
 var cx=200,cy=154,rx=144,ry=90,o=fdPiadina(rnd,cx,cy,rx,ry),L=[],
  P=function(u,v){return [cx+u*rx*.8,cy+v*ry*.78];},
  add=function(fn,u,v,rot,sc,a){var p=P(u,v);o+=fdPut(fn(rnd,a),p[0],p[1],rot,(sc||1)*1.38);},
  leaves=function(){add(fdLeaf,-.5,.1,-14,1.05);add(fdLeaf,.5,.08,12,1.05);add(fdLeaf,0,-.38,-4,1);add(fdLeaf,-.18,.46,8,1);add(fdLeaf,.4,.5,-10,.95);},
  meat=function(){var q=[[-.5,-.12],[-.2,-.34],[.18,-.3],[.5,-.08],[-.32,.14],[.05,.02],[.36,.2],[-.08,.34],[.58,.3],[-.6,.28]],i;for(i=0;i<q.length;i++)add(fdMeat,q[i][0],q[i][1],rnd()*50-25,.8+rnd()*.2,i%2);},
  sc=function(a,b,c,d,amp,n,col,w){var p=P(a,b),q=P(c,d);o+=fdSauce(p[0],p[1],q[0],q[1],amp*1.3,n,col,w*1.3);};
 if(/falafel/.test(nm)){
  leaves();var F=[[-.5,-.08],[-.12,-.32],[.3,-.12],[.55,.14],[-.25,.22],[.08,.06]],i;
  for(i=0;i<F.length;i++)add(fdFal,F[i][0],F[i][1],0,1.05,i===1||i===4);
  add(fdTom,-.74,-.28,0,.95);add(fdTom,.72,-.1,0,.95);add(fdCuc,-.62,.5,0,1);add(fdCuc,-.05,.52,0,1);add(fdCuc,.5,.54,0,1);add(fdOnion,.18,-.55,0,1);add(fdOnion,-.4,-.6,0,.95);
  sc(-.72,.02,.7,-.06,7,7,'#f3e6c4',7);
 }else if(/tonno/.test(nm)){
  leaves();var T0=[[-.5,-.1],[-.2,-.3],[.2,-.28],[.5,-.06],[-.3,.16],[.06,.04],[.38,.22]],j;
  for(j=0;j<T0.length;j++)add(fdTuna,T0[j][0],T0[j][1],rnd()*40-20,.95+rnd()*.15);
  add(fdMayo,-.1,-.12,0,1);add(fdMayo,.3,.0,0,.95);add(fdMayo,-.5,.2,0,.9);
  add(fdTom,-.74,-.3,0,.95);add(fdTom,.74,-.26,0,.95);add(fdTom,.1,.56,0,.95);add(fdOnion,.45,-.55,0,1);add(fdOnion,-.35,-.6,0,.95);
 }else if(/brie|cotto|prosciutt|crudo/.test(nm)){
  leaves();add(fdHam,-.45,-.14,-8,1.05);add(fdHam,.05,-.28,6,1.05);add(fdHam,.5,-.08,-6,1.05);add(fdHam,-.1,.1,4,1);
  add(fdBrie,-.55,.34,-10,1.05);add(fdBrie,-.15,.34,6,1.05);add(fdBrie,.28,.36,-6,1.05);add(fdBrie,.62,.28,12,1.05);add(fdTom,.74,-.5,0,.8);
 }else if(/hot ?dog|wurstel|salsicc/.test(nm)){
  add(fdLeaf,-.55,.2,-14,.9);add(fdLeaf,.55,.2,12,.9);var k;
  add(fdSaus,0,-.28,-4,1.15);add(fdSaus,0,.04,3,1.15);
  for(k=0;k<6;k++)add(fdFry,-.55+k*.22,.5+(k%2)*.08,rnd()*50-25,.8);
  sc(-.7,-.14,.7,-.26,8,8,'#d4281b',6);sc(-.7,.2,.7,.08,8,8,'#f2c200',5);
 }else{
  leaves();meat();
  add(fdTom,-.74,.3,0,.95);add(fdTom,.74,.3,0,.95);add(fdTom,.12,-.58,0,.9);add(fdOnion,-.42,-.55,0,.95);add(fdOnion,.5,-.5,0,.95);
  if(/champignon|funghi|fungh/.test(nm)){var m=[[-.5,-.2],[-.1,-.1],[.3,-.18],[.55,.1],[-.3,.22],[.1,.24]],q;for(q=0;q<m.length;q++)add(fdMush,m[q][0],m[q][1],rnd()*60-30,1.1);}
  sc(-.7,-.02,.7,-.1,7,7,'#fffaf0',7);sc(-.6,.18,.6,.1,6,7,'#d4281b',3.2);
 }
 return o;
}
function vascBody(s,rnd,nm){
 fdInit();nm=nm||s;
 var small=/piccol/.test(nm),box=/\bbox\b/.test(nm),fal=/falafel/.test(nm),sc=small?.8:1,o='',i,q;
 var add=function(fn,x,y,rot,k,a){o+=fdPut(fn(rnd,a),x,y,rot,(k||1)*(fn===fdMeat||fn===fdFry||fn===fdFal?1:1.18));};
 o+=shadow(206,292,150*sc,15,.5);
 o+='<g transform="translate(200 176) scale('+sc+') translate(-200 -176)">';
 o+='<rect x="52" y="68" width="296" height="214" rx="30" fill="'+lin(['#4a4a54','#1c1c21'])+'"/><rect x="52" y="68" width="296" height="214" rx="30" fill="none" stroke="#8a8a96" stroke-opacity=".45" stroke-width="2"/>';
 o+='<rect x="64" y="80" width="272" height="190" rx="22" fill="'+lin(['#26262c','#16161a'])+'"/><path d="M70 90 Q200 74 330 90" stroke="#fff" stroke-opacity=".12" stroke-width="3" fill="none"/>';
 var top=box?96:100,span=box?112:158;
 /* insalata (parte destra) */
 add(fdLeaf,288,top+26,-18,.95);add(fdLeaf,262,top+span*.55,14,.95);add(fdLeaf,300,top+span*.7,-8,.9);
 q=[[236,top+14],[300,top+span*.38],[250,top+span*.8]];for(i=0;i<q.length;i++)add(fdTom,q[i][0],q[i][1],0,.95);
 add(fdCuc,320,top+14,0,.9);add(fdCuc,262,top+span*.28,0,.9);add(fdOnion,284,top+span*.5,0,.9);add(fdOnion,236,top+span*.62,0,.85);
 add(fdCab,314,top+span*.2,-10,1);add(fdCab,310,top+span*.88,14,1);add(fdCab,226,top+span*.9,-20,.9);
 /* proteina (parte sinistra) */
 var cols=[96,134,172,210],rows=box?2:3,r,c;
 if(fal){for(r=0;r<rows;r++)for(c=0;c<(r%2?3:4);c++)add(fdFal,(r%2?114:96)+c*38,top+14+r*(span/(rows)),0,1.1,(r*3+c)%5===1);}
 else{for(r=0;r<rows*2;r++)for(c=0;c<3;c++)add(fdMeat,106+c*42+(r%2?18:0),top+10+r*(span/(rows*2-.6)),rnd()*40-20,1.28,(r+c)%2);}
 o+=fdSauce(80,top+span*.42,228,top+span*.34,8,8,'#fffaf0',7);
 o+=fdSauce(84,top+span*.62,220,top+span*.56,6,8,'#d4281b',3.4);
 if(box)for(i=0;i<18;i++)add(fdFry,86+(i%9)*24+(i>8?10:0),i>8?250:228,rnd()*34-17+(i%2?8:-8),1.3);
 o+='</g>';
 return o;
}
function stk(rnd,n,x0,x1,yt,h0,w){var a='',i,C=['#f7c948','#eeae25','#fad96b'];for(i=0;i<n;i++){var x=x0+(x1-x0)*(i+rnd()*.7)/n;a+='<rect x="'+f(-w/2)+'" y="0" width="'+w+'" height="'+f(h0-rnd()*40)+'" rx="3" transform="translate('+f(x)+' '+f(yt+rnd()*34)+') rotate('+f(rnd()*24-12)+')" fill="'+C[Math.floor(rnd()*3)]+'"/>';}return a;}
function ring(x,y,r,w){return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+r+'" fill="none" stroke="#d99a2b" stroke-width="'+w+'"/><circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+r+'" fill="none" stroke="#f6c860" stroke-width="'+f(w/3)+'" stroke-dasharray="'+f(r*2)+' '+f(r*4)+'"/>';}
function blob(x,y,w,h,a,rnd){var o='<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(a)+')"><rect x="'+f(-w/2)+'" y="'+f(-h/2)+'" width="'+w+'" height="'+h+'" rx="'+f(Math.min(w,h)*.38)+'" fill="'+lin(['#eab04a','#c77a1c'])+'"/>';for(var i=0;i<6;i++)o+='<circle cx="'+f((rnd()-.5)*w*.7)+'" cy="'+f((rnd()-.5)*h*.6)+'" r="2.4" fill="#f8d687"/>';return o+'</g>';}
function fryBody(s,rnd){
 var o='',i,x,y;
 o+=shadow(206,340,120,14,.5);
 if(/anelli|cipolla/.test(s)){for(i=0;i<9;i++)o+=ring(138+rnd()*124,108+rnd()*90,f(20+rnd()*6),11);}
 else if(/calamari/.test(s)){for(i=0;i<8;i++)o+=ring(138+rnd()*124,112+rnd()*86,f(15+rnd()*4),8);for(i=0;i<4;i++){x=140+rnd()*120;y=120+rnd()*70;o+='<path d="M'+f(x)+' '+f(y)+' q18 -16 24 4 q-10 14 -18 4" fill="none" stroke="#d99a2b" stroke-width="8" stroke-linecap="round"/>';}}
 else if(/nugget|tender|chicken|pollo/.test(s)){for(i=0;i<7;i++)o+=blob(140+rnd()*120,120+rnd()*80,f(52+rnd()*10),f(36+rnd()*8),rnd()*80-40,rnd);}
 else if(/mozzarellin/.test(s)){for(i=0;i<8;i++){x=138+rnd()*124;y=112+rnd()*88;o+='<circle cx="'+f(x)+'" cy="'+f(y)+'" r="21" fill="'+lin(['#eab04a','#c77a1c'])+'"/><circle cx="'+f(x-6)+'" cy="'+f(y-6)+'" r="3" fill="#f8d687"/>';}o+='<circle cx="206" cy="126" r="20" fill="#d99a2b"/><path d="M196 124 q10 -14 22 0 q-4 14 -22 0Z" fill="#fff3c0"/>';}
 else if(/stikes|stick|peperone|formaggio/.test(s)){for(i=0;i<8;i++)o+=blob(132+i*17,150+rnd()*24-12,22,f(84+rnd()*20),rnd()*50-25,rnd);o+='<path d="M200 82 q4 -24 20 -30" stroke="#fff3c0" stroke-width="6" fill="none" stroke-linecap="round"/>';}
 else if(/panzerotto/.test(s)){for(i=0;i<3;i++){x=150+i*50;y=130+rnd()*40;o+='<path d="M'+(x-38)+' '+(y+22)+' A38 38 0 0 1 '+(x+38)+' '+(y+22)+' Z" fill="'+lin(['#eab04a','#c77a1c'])+'"/><path d="M'+(x-34)+' '+(y+22)+' H'+(x+34)+'" stroke="#a8681f" stroke-width="4" stroke-dasharray="6 4"/>';}}
 else if(/verdur/.test(s)){var C=['#5bbd3f','#f08a24','#8a4fb4'];for(i=0;i<8;i++){x=142+rnd()*118;y=112+rnd()*88;o+=blob(x,y,44,34,rnd()*70-35,rnd);o+='<circle cx="'+f(x)+'" cy="'+f(y)+'" r="7" fill="'+C[i%3]+'"/>';}}
 else if(/crocchett/.test(s)){for(i=0;i<6;i++)o+=blob(140+rnd()*120,126+rnd()*70,34,f(62+rnd()*10),rnd()*60-30,rnd);}
 else if(/misto/.test(s)){for(i=0;i<3;i++)o+=ring(146+rnd()*108,112+rnd()*70,20,10);for(i=0;i<3;i++)o+=blob(150+rnd()*100,140+rnd()*54,48,32,rnd()*60-30,rnd);for(i=0;i<3;i++)o+='<circle cx="'+f(150+rnd()*100)+'" cy="'+f(120+rnd()*70)+'" r="17" fill="#d99a2b"/>';}
 else{o+=stk(rnd,24,128,272,86,160,14);if(/cheddar/.test(s))o+='<path d="M140 98 Q200 70 262 98 L262 120 q-8 26 -16 0 q-8 36 -20 0 q-10 22 -22 0 q-8 30 -22 0 q-10 20 -22 0 q-8 18 -20 0Z" fill="#ff9d1a"/>';if(/american/.test(s))for(i=0;i<30;i++)o+='<circle cx="'+f(132+rnd()*136)+'" cy="'+f(96+rnd()*110)+'" r="2.4" fill="#c2410c"/>';}
 o+='<path d="M100 212 L300 212 L284 338 L116 338Z" fill="'+lin(['#ea3a2d','#b5180f'])+'"/><rect x="94" y="204" width="212" height="16" rx="8" fill="#f2503f"/><path d="M106 268 Q200 292 294 268" stroke="#fff" stroke-width="14" fill="none" opacity=".92"/><path d="M118 224 L128 330" stroke="#fff" stroke-width="6" opacity=".2" stroke-linecap="round"/>';
 return '<g transform="translate(0 -28)">'+o+'</g>';
}
/* ---------- BEVANDE ---------- */
/* ---------- BEVANDE: bottiglie e lattine con dimensioni reali (1 cm = RB_K unità) ---------- */
var RB_BASE=298,RB_K=7.6;
function rbRng(a){a=a>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function rbP(x,y){return f(200+x*RB_K)+' '+f(RB_BASE-y*RB_K);}
function rbR(x,y,w,h){return 'M'+rbP(x,y)+' L'+rbP(x+w,y)+' L'+rbP(x+w,y+h)+' L'+rbP(x,y+h)+'Z';}
function rbPet(liq,cap,lab,sp,R,H,rn,rc,hb,hs,hn){
  var rr=R-1.1,s55=(hs-hb)*.55,s25=(hs-hb)*.25,o='',i,rnd=rbRng(liq.length*31+cap.length*7+lab.length);
  o+=shadow(200,RB_BASE+2,R*RB_K*1.25,RB_K*.8,.45);
  var d='M'+rbP(-rr,0)+' Q'+rbP(-R,0)+' '+rbP(-R,1.1)+' L'+rbP(-R,hb)+' C'+rbP(-R,hb+s55)+' '+rbP(-rn,hs-s25)+' '+rbP(-rn,hs)+' L'+rbP(-rn,hn)+' L'+rbP(-rc,hn)+' L'+rbP(-rc,H)+' L'+rbP(rc,H)+' L'+rbP(rc,hn)+' L'+rbP(rn,hn)+' L'+rbP(rn,hs)+' C'+rbP(rn,hs-s25)+' '+rbP(R,hb+s55)+' '+rbP(R,hb)+' L'+rbP(R,1.1)+' Q'+rbP(R,0)+' '+rbP(rr,0)+'Z';
  o+='<path d="'+d+'" fill="'+liq+'" stroke="#fff" stroke-opacity=".5" stroke-width="1.2"/>';
  o+='<path d="'+rbR(-R*.95,1.5,R*.9,hb-3)+'" fill="#fff" opacity=".22"/>';
  o+='<path d="'+rbR(-R*.7,2,R*.22,hb-5)+'" fill="#fff" opacity=".45"/>';
  o+='<path d="'+rbR(-R,hb*.34,2*R,hb*.26)+'" fill="'+lab+'"/>';
  o+='<path d="'+rbR(-R,hb*.6,2*R,hb*.1)+'" fill="'+lab+'" opacity=".55"/>';
  if(sp)for(i=0;i<16;i++)o+='<circle cx="'+f(200+(rnd()-.5)*R*1.6*RB_K)+'" cy="'+f(RB_BASE-(1.8+rnd()*(hb*.3))*RB_K)+'" r="'+f(.9+rnd()*1.4)+'" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>';
  o+='<path d="'+rbR(-rc,hn,2*rc,H-hn)+'" fill="'+cap+'"/><path d="'+rbR(-rc*.6,hn+.3,rc*.35,H-hn-.6)+'" fill="#fff" opacity=".3"/>';
  return o;
}
function bottleBody(liq,cap,lab,sp,s){
  if(/1\.5|grande/.test(s))return rbPet(liq,cap,lab,sp,4.4,33,1.45,1.7,23,28.5,30.6);
  return rbPet(liq,cap,lab,sp,3.15,21.5,1.25,1.4,15.5,19.2,19.8);
}
function canBody(c1,c2,band,two,dark,sz){
  var R=sz==='250'?2.95:3.3,H=sz==='250'?12.2:11.5,rn=sz==='250'?2.6:2.85,ys=H-2.2,yn=H-.5,rr=R-.9,o='',i,rnd=rbRng(c1.length*31+c2.length*7+band.length);
  o+=shadow(200,RB_BASE+2,R*RB_K*1.2,RB_K*.7,.45);
  var d='M'+rbP(-rr,0)+' Q'+rbP(-R,0)+' '+rbP(-R,.9)+' L'+rbP(-R,ys)+' C'+rbP(-R,ys+1)+' '+rbP(-rn,ys+.5)+' '+rbP(-rn,yn)+' L'+rbP(rn,yn)+' C'+rbP(rn,ys+.5)+' '+rbP(R,ys+1)+' '+rbP(R,ys)+' L'+rbP(R,.9)+' Q'+rbP(R,0)+' '+rbP(rr,0)+'Z';
  o+='<path d="'+d+'" fill="'+lin([c2,c1,c2],true)+'"/>';
  o+='<path d="'+rbR(-R,3.6,2*R,3.4)+'" fill="'+band+'"/>';
  o+='<path d="'+rbR(-R,3.6,2*R,.4)+'" fill="#000" opacity=".15"/>';
  o+='<path d="'+rbR(-R*.7,.9,R*.2,ys-1.5)+'" fill="#fff" opacity=".35"/>';
  o+='<ellipse cx="200" cy="'+f(RB_BASE-yn*RB_K)+'" rx="'+f(rn*RB_K)+'" ry="'+f(.45*RB_K)+'" fill="#c9d1db"/>';
  o+='<ellipse cx="200" cy="'+f(RB_BASE-yn*RB_K)+'" rx="'+f((rn-.35)*RB_K)+'" ry="'+f(.3*RB_K)+'" fill="#8f9aa8"/>';
  o+='<rect x="'+f(200-.7*RB_K)+'" y="'+f(RB_BASE-(yn+.2)*RB_K)+'" width="'+f(1.4*RB_K)+'" height="'+f(.45*RB_K)+'" rx="'+f(.2*RB_K)+'" fill="#e6eaf0"/>';
  if(dark)for(i=0;i<3;i++)o+='<path d="M'+rbP(-1.2+i,2)+' L'+rbP(-.8+i,ys-1)+'" stroke="#7de03a" stroke-width="3" stroke-linecap="round"/>';
  return o;
}
function beerBody(rnd){
 var o='',i;
 o+=shadow(206,296,76,12,.5);
 o+='<path d="M138 86 L262 86 L248 280 Q247 294 234 294 L166 294 Q153 294 152 280Z" fill="'+lin(['#fbc53c','#d97b0a'])+'" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>';
 for(i=0;i<16;i++)o+='<circle cx="'+f(166+rnd()*68)+'" cy="'+f(120+rnd()*160)+'" r="'+f(1.6+rnd()*2.6)+'" fill="#fff3b8" opacity=".75"/>';
 o+='<path d="M134 92 q10 -34 32 -22 q16 -22 36 -6 q26 -12 36 14 q16 6 -6 28 H140 q-16 -4 -6 -14Z" fill="#fffaf0"/><path d="M158 112 V270" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".38"/>';
 return o;
}
function drinkBody(s,rnd){
 if(/birra/.test(s))return beerBody(rnd);
 if(/acqua|frizzante|naturale/.test(s))return bottleBody('rgba(190,226,252,.9)',/frizz/.test(s)?'#1e5fd6':'#7bb8ee','#2f6fe0',/frizz/.test(s),s);
 if(/coca grande|coca cola grande|grande/.test(s))return bottleBody('#2b100a','#d61f1f','#d61f1f',true,s);
 if(/zero/.test(s))return canBody('#2a2a2e','#000','#e11d1d');
 if(/coca|cola/.test(s))return canBody('#e11d1d','#8f0e0e','#fff');
 if(/fanta/.test(s))return canBody('#ff9a1f','#d4570a','#fff');
 if(/sprite/.test(s))return canBody('#18a94b','#0a5f2a','#d9f23a');
 if(/pesca/.test(s))return canBody('#ffb085','#e8672a','#fff');
 if(/limone/.test(s))return canBody('#ffe14d','#d9a800','#fff');
 if(/red bull/.test(s))return canBody('#1c3f9a','#0e1f55','#e11d3c',true,false,'250');
 if(/monster/.test(s))return canBody('#1a1a1a','#000','#6fe03a',false,true);
 return canBody('#2f6fe0','#0e2a7a','#fff');
}
/* ---------- DOLCI ---------- */
function dolceBody(s,rnd){
 var o='',i;
 o+=shadow(206,290,140,20,.45);
 o+='<circle cx="200" cy="168" r="140" fill="'+lin(['#fbf6ee','#d9cfbf'])+'"/><circle cx="200" cy="168" r="112" fill="none" stroke="#c9bda8" stroke-width="3"/>';
 if(/baklava/.test(s)){
  for(i=0;i<3;i++){var cx=130+i*70,cy=150+(i%2)*30;o+='<g transform="translate('+cx+' '+cy+') rotate(45)"><rect x="-40" y="-40" width="80" height="80" rx="6" fill="'+lin(['#f0b445','#c47f16'])+'"/><rect x="-40" y="-8" width="80" height="6" fill="#8a5a10" opacity=".4"/><rect x="-40" y="14" width="80" height="6" fill="#8a5a10" opacity=".4"/></g>';for(var k=0;k<7;k++)o+='<circle cx="'+f(cx+(rnd()-.5)*40)+'" cy="'+f(cy+(rnd()-.5)*40)+'" r="3.4" fill="#8fbf4a"/>';}
 }else if(/calzone/.test(s)){
  o+='<path d="M92 228 A108 108 0 0 1 308 228 Q308 244 292 246 L108 246 Q92 244 92 228Z" fill="'+lin(['#f4c878','#c98532'])+'"/><path d="M96 236 H304" stroke="#a8681f" stroke-width="6" stroke-dasharray="9 6" opacity=".85"/>';
  for(i=0;i<3;i++)o+='<path d="M104 '+(176+i*18)+' l24 -22 l24 22 l24 -22 l24 22 l24 -22 l24 22 l24 -22" stroke="#3d1b0c" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  for(i=0;i<40;i++)o+='<circle cx="'+f(112+rnd()*176)+'" cy="'+f(130+rnd()*100)+'" r="1.8" fill="#fff" opacity=".9"/>';
 }else if(/tiramis/.test(s)){
  o+='<path d="M110 150 L260 150 L292 190 L142 190Z" fill="#6b3a1e"/><path d="M142 190 L292 190 V212 H142Z" fill="#f4e9c8"/><rect x="142" y="212" width="150" height="14" fill="#c89a5b"/><rect x="142" y="226" width="150" height="14" fill="#f4e9c8"/><rect x="142" y="240" width="150" height="14" fill="#c89a5b"/>';
  for(i=0;i<30;i++)o+='<circle cx="'+f(130+rnd()*140)+'" cy="'+f(154+rnd()*32)+'" r="2" fill="#2e1608" opacity=".55"/>';
 }else{
  o+='<circle cx="200" cy="170" r="104" fill="'+lin(['#f4c878','#c98532'])+'"/>';
  o+='<circle cx="200" cy="170" r="74" fill="'+lin(['#6a3519','#341608'])+'"/><ellipse cx="176" cy="140" rx="34" ry="14" fill="#fff" opacity=".22"/>';
  for(i=0;i<40;i++)o+='<circle cx="'+f(120+rnd()*160)+'" cy="'+f(90+rnd()*160)+'" r="1.8" fill="#fff" opacity=".85"/>';
  for(i=0;i<5;i++)o+='<ellipse cx="'+f(130+rnd()*140)+'" cy="'+f(110+rnd()*120)+'" rx="9" ry="7" fill="#b57a3c" stroke="#7d4f1f" stroke-width="1.5"/>';
 }
 return o;
}
/* ---------- VASCHETTE ---------- */
/* ---------- KIND ---------- */
function kindOf(p){
 var c=nz(p.category),n=nz(p.name);
 if(/bibit|bevand|drink/.test(c))return 'drink';
 if(/dolc|dessert/.test(c))return 'dolce';
 if(/menu|combo/.test(c)||/^menu\b/.test(n))return 'combo';
 if(/vaschett|box/.test(c)||/vaschett|\bbox\b/.test(n))return 'vasc';
 if(/fritt|contorn|antipast|stuzz/.test(c))return 'fritto';
 if(/burger/.test(c))return 'burger';
 if(/piadin/.test(c))return 'piadina';
 if(/panin/.test(c))return 'panino';
 if(/calzon/.test(c))return 'calzone';
 if(/pizz/.test(c))return 'pizza';
 if(/acqua|coca|fanta|sprite|birra|red bull|monster|\bte\b|cola/.test(n))return 'drink';
 if(/baklava|nutella|tiramis/.test(n))return 'dolce';
 if(/patatin|crocchett|nuggets|anelli|calamari|mozzarellin|panzerotto|fritt/.test(n))return 'fritto';
 if(/burger|crispy/.test(n))return 'burger';
 if(/piadin/.test(n))return 'piadina';
 if(/panin|kebab|hot ?dog/.test(n))return 'panino';
 if(/calzon/.test(n))return 'calzone';
 return 'pizza';
}
var THEME={pizza:['#8f5d36','#34200f','wood'],calzone:['#8f5d36','#34200f','wood'],burger:['#464c58','#12151b'],panino:['#7a553a','#271a10'],piadina:['#8f6a43','#2d1d0e','wood'],fritto:['#4a3a7a','#140f2b'],dolce:['#7a3556','#2a0f20'],vasc:['#7a5638','#26170c','wood'],combo:['#1f7a58','#082a20']};
