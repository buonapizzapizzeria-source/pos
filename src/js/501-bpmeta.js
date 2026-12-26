/* ===== b38.544 · 🏁 «روح لـ…»: الخط الأصفر في الرجوع ولأي عنوان =====
   الخط كان بيتمسح مع آخر توصيلة. دلوقتي: من غير توصيلات = الخط لحد المحل، ولو اخترت وجهة = لحدها. الوجهات محفوظة على التليفون ده بس (bp_dest_v1). */
(function(){
 'use strict';
 var D = document, W = window; if(W.bpMeta) return; var K = 'bp_dest_v1', X = {l: [], c: null}, busy = '', err = '', q = '';
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
 try{ X = Object.assign(X, JSON.parse(localStorage.getItem(K) || '{}')); }catch(e){} function save(){ try{ localStorage.setItem(K, JSON.stringify(X)); }catch(e){} }
 function me(){ try{ return String(bpDrv.me() || '').toLowerCase(); }catch(e){ return ''; } }
 function dist(a, b){ var r = Math.PI / 180, dx = (b[1] - a[1]) * r * Math.cos(a[0] * r), dy = (b[0] - a[0]) * r; return 6371000 * Math.sqrt(dx * dx + dy * dy); }
 function cur(){ if(X.c && Date.now() - X.c.at > 3 * 36e5){ X.c = null; save(); } return X.c; }
 /* نقطة النهاية لسواق مفيش معاه توصيلات: وجهته لو هو أنا، وإلا المحل */
 function goal(d, shop){ var c = cur(), p = [Number(d.lat), Number(d.lng)]; if(c && String(d.email).toLowerCase() === me()){ if(dist(p, c.ll) < 60){ arrived(c); return null; } return c.ll; } if(!shop || dist(p, shop) < 90 || dist(p, shop) > 6e4) return null; return shop; }
 function arrived(c){ if(!X.c) return; X.c = null; save(); try{ if(!bpMyDeliveries().length) setTimeout(function(){ bpDrvShare.stop(); }, 4000); }catch(e){} try{ bpDrv.speak('Sei arrivato', 'وصلت'); }catch(e){} try{ ssToast('🏁 ' + L('Arrivato: ', 'وصلت: ') + c.n); }catch(e){} }
 /* المكان ما يقفلش وانت لسه راجع: لحد المحل أو الوجهة، وبحد أقصى 45 دقيقة (3 ساعات للوجهة) */
 var z0 = 0; function hold(zero){ var P = W.bpDrvShare && bpDrvShare.pos && bpDrvShare.pos(), s = null, c = cur(); try{ s = bpShopInfoLL(); }catch(e){} if(c) return true; if(!P || !s || Date.now() - zero > 27e5) return false; return dist(P, s) > 120; }
 async function pick(n, a, ll){
  if(!ll){ busy = a; err = ''; draw(); var d = null; try{ d = await bpAddrInfo(a); }catch(e){} busy = ''; if(!d || d.lat == null){ err = L('Non trovo questo indirizzo: aggiungi numero e paese.', 'مش لاقي العنوان ده: زوّد رقم البيت واسم البلد.'); return draw(); } ll = [Number(d.lat), Number(d.lng)]; }
  X.c = {n: n || a, ll: ll, at: Date.now()}; X.l = [{n: n || a, a: a, ll: ll}].concat(X.l.filter(function(x){ return x.a !== a; })).slice(0, 8); save(); q = ''; bpOrdSheet.close(); if(W.bpDrvShare && !bpDrvShare.on()) bpDrvShare.start(); try{ if(D.getElementById('driversTab') && (!W.BP_TABS || !BP_TABS[W.BP_ROLE] || BP_TABS[W.BP_ROLE].indexOf('drivers') >= 0)) switchTab('drivers'); }catch(e){} try{ ssToast('🏁 ' + L('Linea gialla verso ', 'الخط الأصفر لحد ') + X.c.n); }catch(e){} }
 function draw(){ if(D.getElementById('bpOs')) bpOrdSheet.draw(); }
 function open(){ err = ''; bpOrdSheet.push({v: 'x', html: function(){ var c = cur();
   return ['<div class="ti0"><b>🏁 ' + L('Vai a…', 'روح لـ…') + '</b><small>' + L('linea gialla sulla mappa', 'خط أصفر على الخريطة') + '</small></div>',
    '<button type="button" class="li" data-os-a="mt-shop"><i>🏪</i><span><b>' + L('Torna in pizzeria', 'ارجع البيتزارية') + '</b><small>' + (c ? L('ora stai andando a ', 'دلوقتي رايح ') + '<bdi>' + E(c.n) + '</bdi>' : '✅ ' + L('parte da solo dopo l’ultima consegna', 'بيشتغل لوحده بعد آخر توصيلة')) + '</small></span></button>' +
    X.l.map(function(x, i){ return '<div class="tg"><button type="button" class="ti g" data-os-a="mt-go" data-v="' + i + '"><i>' + (/casa|بيت/i.test(x.n) ? '🏠' : '📍') + '</i><b><bdi>' + E(x.n) + '</bdi></b></button><button type="button" class="ti" data-os-a="mt-nm" data-v="' + i + '"><i>✏️</i><b>' + L('Nome', 'الاسم') + '</b></button><button type="button" class="ti" data-os-a="mt-x" data-v="' + i + '"><i>🗑️</i><b>' + L('Togli', 'شيله') + '</b></button></div>'; }).join('') +
    '<div class="dq-in"><input id="mtQ" value="' + E(q) + '" placeholder="' + L('Via, numero, paese', 'الشارع والرقم والبلد') + '"></div><button type="button" class="dq-go" data-os-a="mt-new"' + (busy ? ' disabled' : '') + '>' + (busy ? '⏳ ' + L('Cerco…', 'بدوّر…') : '🏁 ' + L('Vai', 'يلا')) + '</button>' + (err ? '<p class="mu">⚠️ ' + err + '</p>' : '') + '<p class="mu">📍 ' + L('Finché sei in viaggio i colleghi vedono la tua posizione, ma non l’indirizzo.', 'طول ما انت ماشي زمايلك بيشوفوا مكانك، بس مش بيشوفوا العنوان.') + '</p>']; },
  tap: function(a, v){ var x = X.l[+v]; if(a === 'mt-shop'){ X.c = null; save(); bpOrdSheet.close(); } else if(a === 'mt-go' && x) pick(x.n, x.a, x.ll); else if(a === 'mt-x'){ X.l.splice(+v, 1); save(); bpOrdSheet.draw(); } else if(a === 'mt-nm' && x){ (async function(){ var n = W.bpScrivi ? await bpScrivi({t: L('Come lo chiami?', 'نسميه إيه؟'), v: x.n, max: 30}) : prompt(L('Come lo chiami?', 'نسميه إيه؟'), x.n); if(n && String(n).trim()){ x.n = String(n).trim().slice(0, 30); save(); draw(); } })(); } else if(a === 'mt-new'){ var i = D.getElementById('mtQ'); q = i ? i.value.trim() : ''; if(q.length > 4) pick('', q); } else return false; }}); }
 setInterval(function(){ var c = cur(), p = c && W.bpDrvShare && bpDrvShare.on() && bpDrvShare.pos && bpDrvShare.pos(); if(p && dist(p, c.ll) < 60) arrived(c); btn(); }, 4000);
 function btn(){ var u = D.getElementById('userBar'); if(!u || D.getElementById('bpMtBtn') || !/^(manager|cashier|driver)$/.test(W.BP_ROLE || '')) return; var b = D.createElement('button'); b.type = 'button'; b.id = 'bpMtBtn'; b.className = 'secondary'; b.setAttribute('data-noar', '1'); b.textContent = '📍 ' + L('Vai a…', 'روح لـ…'); b.onclick = open; u.appendChild(b); }
 W.bpMeta = {goal: goal, hold: hold, open: open, cur: cur};
})();
