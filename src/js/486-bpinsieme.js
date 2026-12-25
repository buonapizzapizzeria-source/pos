/* ===== b38.535 · «كله يطلع سخن مع بعض» =====
   لما محطة تشغّل ▶ لآخر حاجة عندها في أوردر، المحطة التانية يتقال لها تنزّل حاجتها إمتى عشان الاتنين يخلصوا مع بعض. نفس تايمرات 403، مفيش تايمر جديد.
   بين الأجهزة: صف bp36_data «prt_sync» (سياسة prt_% الموجودة) = {'رقم|المحطة اللي بدأت': {e: هتخلص إمتى، t: اتكتب إمتى، s: اتشاف، k: اتعمل}}.
   الجهاز اللي عليه المحطة المطلوبة هو اللي بينادي. لو مفيش جهاز شافها في 6 ثواني (واحد شغال لوحده بتابلت واحد)، الجهاز اللي بدأ هو اللي ينادي. */
(function(){
 'use strict';
 if(window.bpInsieme) return;
 var D = document, KEY = 'prt_sync', EV = {}, ch = null, bar = null, last = '', said = {}, hid = {}, lp = 0, mine = {}, wq = Promise.resolve();
 function L(a, b){ return window.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
 function on(){ try{ return localStorage.getItem('bp_ins') !== '0'; }catch(e){ return true; } }
 function db(){ return typeof sb !== 'undefined' && !!sb; }
 function clean(o){ var r = {}, n = Date.now(); Object.keys(o || {}).forEach(function(k){ var x = o[k]; if(/^\d+\|(pizza|cucina)$/.test(k) && x && Number(x.e) && n - x.e < 9e5 && x.e - n < 36e5) r[k] = {e: Number(x.e), t: Number(x.t) || 0, s: x.s ? 1 : 0, k: x.k ? 1 : 0}; }); return r; }
 /* الأحدث يكسب، و«اتشاف/اتعمل» ما بيرجعوش لورا */
 function mix(a, b){ var o = Object.assign({}, a); Object.keys(b).forEach(function(k){ var x = o[k], y = b[k]; o[k] = !x || y.t > x.t ? y : y.t === x.t ? {e: y.e, t: y.t, s: x.s || y.s, k: x.k || y.k} : x; }); return o; }
 function put(p){ EV = clean(mix(EV, p)); wq = wq.then(async function(){ if(!db()) return; try{ var r = await sb.from('bp36_data').select('data').eq('key', KEY).maybeSingle(); if(r.error) throw r.error; EV = clean(mix(clean(r.data && r.data.data && r.data.data.ev), EV)); r = await sb.from('bp36_data').upsert({key: KEY, data: {ev: EV}, updated_at: new Date().toISOString()}); if(r.error) throw r.error; }catch(e){ console.warn('[insieme]', e && e.message || e); } }); tick(); }
 async function pull(){ lp = Date.now(); try{ var r = await sb.from('bp36_data').select('data').eq('key', KEY).maybeSingle(); if(!r.error) EV = clean(mix(clean(r.data && r.data.data && r.data.data.ev), EV)); }catch(e){} }
 function link(){ if(ch || !db()) return; try{ ch = sb.channel('bp-sync').on('postgres_changes', {event: '*', schema: 'public', table: 'bp36_data', filter: 'key=eq.' + KEY}, function(p){ if(p && p.new && p.new.data){ EV = clean(mix(EV, clean(p.new.data.ev))); tick(); } }).subscribe(); }catch(e){ ch = 1; } }
 /* 403 بينادي هنا أول ما تايمر مربوط بأوردر يشتغل أو يتزوّد */
 function started(refs){
  if(!on()) return; var seen = {}; (refs || []).forEach(function(r){ var p = String(r).split('|'), id = p[0], st = p[2], o = st === 'pizza' ? 'cucina' : 'pizza'; if(seen[id + st]) return; seen[id + st] = 1;
   var a = bpBanco.status(id, st), k = id + '|' + st, back = id + '|' + o; if(EV[back] && !EV[back].k){ var w = {}; if(!a.wait.length){ w[back] = Object.assign({}, EV[back], {k: 1}); put(w); } return; }
   if(EV[back] || !a.end || a.wait.length || !bpBanco.status(id, o).wait.length) return; var n = {}; n[k] = {e: a.end, t: Date.now(), s: 0, k: 0}; mine[k] = 1; put(n); }); }
 function lead(x){ return x.t.s + (/^(pia|pne)$/.test(x.t.k) ? 75 : x.kind === 'pz' ? 90 : 0); } /* البانينو والبيتزا بياخدوا وقت تعبية قبل الفرن */
 function cues(){
  var out = [], n = Date.now(); Object.keys(EV).forEach(function(k){
   var x = EV[k], p = k.split('|'), to = p[1] === 'pizza' ? 'cucina' : 'pizza', here = bpBanco.stn() === to; if(x.k || hid[k + x.t] || n - x.t > 6e5) return; if(!here && (bpBanco.solo() || !mine[k] || x.s || n - x.t < 6000)) return;
   var w = bpBanco.status(p[0], to).wait; if(!w.length) return; if(here && !x.s){ x.s = 1; var s = {}; s[k] = Object.assign({}, x); put(s); } var d = w.filter(function(q){ return x.e - lead(q) * 1000 <= n; }); if(d.length) out.push({k: k, id: p[0], to: to, e: x.e, t: x.t, l: d, m: d.length < w.length ? w.length - d.length : 0}); });
  return out.sort(function(a, b){ return a.e - b.e; }); }
 var AR = {pia: 'البيادينا', pne: 'البانينو', car: 'اللحمة', bur: 'البرجر', chb: 'برجر الفراخ', fal: 'الفلافل', hot: 'الورستل'};
 function nm(q, ar){ var it = bpForno.items().filter(function(z){ return z.k === q.t.k; })[0] || {}; return q.kind === 'pz' ? (ar ? 'البيتزا' : 'la pizza') : ar ? AR[q.t.k] || it.a || q.t.nm || it.n || '' : it.n || q.t.nm || ''; }
 function names(c, ar){ var o = []; c.l.forEach(function(q){ var t = nm(q, ar); if(t && o.indexOf(t) < 0) o.push(t); }); return o; }
 function fried(c){ return c.l.filter(function(q){ return /^fr/.test(q.kind); }); }
 function word(c, ar){ var a = names(c, ar), j = ar ? a.join(' و') : a.join(' e '); if(c.to === 'pizza') return ar ? 'اعمل البيتزا دلوقتي' : 'fai la pizza adesso'; return (fried(c).length === c.l.length ? (ar ? 'نزّل ' : 'butta giù ') : (ar ? 'ابدأ ' : 'inizia ')) + j + (ar ? ' دلوقتي' : ' adesso'); }
 function why(c, ar){ return c.to === 'pizza' ? (ar ? 'المطبخ بدأ، يطلعوا مع بعض' : 'la cucina è partita, così escono insieme') : (ar ? 'تطلع مع البيتزا' : 'così esce con la pizza'); }
 function host(){ var b = D.getElementById('bpBk'); if(!b) return null; var a = D.querySelector('#bpAd .ad-h'); return a && a.offsetParent !== null ? a : b.querySelector('.bk-tm'); }
 function draw(){
  var c = on() && bpBanco.isOpen() ? cues() : [], h = c.length ? host() : null; if(!h){ if(bar) bar.remove(); bar = null; last = ''; return; }
  if(!bar){ bar = D.createElement('div'); bar.id = 'bpIns'; bar.className = 'no-print'; bar.setAttribute('data-noar', '1'); bar.addEventListener('click', click); } if(h.nextSibling !== bar) h.after(bar); bar.dir = L('ltr', 'rtl'); var ar = L('i', 'a') === 'a';
  var t = c.slice(0, 2).map(function(x){ var f = fried(x), pz = x.to === 'pizza', it = x.l[0].t; return '<section class="' + (pz ? 'pz' : '') + '">' + bpForno.pic(it.ph, 60) + '<div><b>' + E(word(x, ar)) + '</b><small><bdi>#' + E(x.id) + '</bdi> · ' + E(why(x, ar)) + ' <u data-ine="' + x.e + '"></u></small></div>' + (f.length ? '<button type="button" class="go" data-in="go" data-k="' + x.k + '">▶ ' + L('Giù', 'نزلت') + '</button>' : '<button type="button" class="go" data-in="ok" data-k="' + x.k + '">✓ ' + L('Ok', 'تمام') + '</button>') + '<button type="button" class="x" data-in="x" data-k="' + x.k + '" aria-label="' + L('Chiudi', 'اقفل') + '">✕</button></section>'; }).join('');
  if(t !== last){ last = t; bar.innerHTML = t; } [].forEach.call(bar.querySelectorAll('[data-ine]'), function(u){ var s = Math.round((Number(u.getAttribute('data-ine')) - Date.now()) / 1000), v = s > 0 ? Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) : ''; if(u.textContent !== v) u.textContent = v; });
  c.slice(0, 2).forEach(function(x){ var k = x.k + x.t + x.l.length, a = said[k]; if(a && (a.n > 1 || Date.now() - a.t < 25000)) return; said[k] = {t: Date.now(), n: (a ? a.n : 0) + 1}; var w = x.to === 'pizza'; bpForno.say((w ? 'Pizzaiolo! ' : 'Kebabbaro! ') + 'Ordine ' + x.id + ': ' + word(x, false) + ', ' + why(x, false) + '!', (w ? 'بيتسايولو! ' : 'كبابّارو! ') + 'أوردر ' + x.id + '، ' + word(x, true) + '، ' + why(x, true) + '!', clips(x)); });
 }
 function clips(c){ var S = window.bpSuono; if(!S) return null; if(c.to === 'pizza') return ['_p', '_piz']; var a = names(c, false), o = ['_k', fried(c).length === c.l.length ? '_giu' : '_ini']; a.forEach(function(n, i){ if(i) o.push('_e'); o.push(S.slug(n)); }); return o.concat('_con'); }
 function click(e){ var b = e.target.closest('[data-in]'); if(!b) return; e.stopPropagation(); var k = b.getAttribute('data-k'), a = b.getAttribute('data-in'), c = cues().filter(function(x){ return x.k === k; })[0]; try{ navigator.vibrate && navigator.vibrate(12); }catch(z){}
  if(a === 'go' && c){ var f = fried(c).map(function(q){ return q.ref; }); bpBanco.runRefs(f); if(!bpBanco.status(c.id, c.to).wait.length || f.length === c.l.length) hide(k); } else hide(k); last = ''; tick(); }
 function hide(k){ var x = EV[k]; if(!x) return; hid[k + x.t] = 1; var p = {}; p[k] = Object.assign({}, x, {k: 1}); put(p); }
 function tick(){ try{ if(window.bpBanco && window.bpForno && bpForno.say) draw(); }catch(e){ console.warn('[insieme]', e); } }
 setInterval(function(){ if(D.hidden || !window.bpBanco || !bpBanco.isOpen()){ if(bar && !(window.bpBanco && bpBanco.isOpen())){ bar.remove(); bar = null; last = ''; } return; } link(); if(Date.now() - lp > 25000 && db()) pull(); tick(); }, 1000);
 window.bpInsieme = {started: started, on: on, set: function(v){ try{ localStorage.setItem('bp_ins', v ? '1' : '0'); }catch(e){} last = ''; tick(); }, cues: cues, ev: function(){ return EV; }};
})();
