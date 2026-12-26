/* ===== b38.557 · ويدجتس أندرويد (التطبيق 1.6+): زرار على الشاشة الرئيسية يفتح شاشته على طول =====
   التطبيق بيبعت مفتاح من القايمة دي بس (__bpGo)، والصلاحيات زي ما هي: كل شاشة بتسأل عن الدور لوحدها.
   والصفحة بتبعت للويدجت عدد الأوردرات والجو: من غير أي اسم أو رقم زبون. */
(function(){
 'use strict';
 var W = window, D = document, last = '', at = 0; if(W.__bpGo) return;
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function id(x){ return D.getElementById(x); }
 function tab(t){ return function(){ if(!id(t + 'Tab')) return false; switchTab(t); return true; }; }
 function btn(b){ return function(){ var e = id(b); if(!e || e.style.display === 'none') return false; e.click(); return true; }; }
 function api(n, m, a){ return function(){ if(!W[n] || typeof W[n][m] !== 'function') return false; W[n][m](a); return true; }; }
 function news(){ switchTab('new'); return true; }
 /* الكاميرا محتاجة لمسة من إيدك جوه الصفحة (قاعدة أندرويد)، فبنطلّع زرار كبير واحد */
 function cam(){
  news(); var o = D.createElement('div'); o.className = 'no-print'; o.id = 'bpGoCam'; o.dir = L('ltr', 'rtl'); o.setAttribute('data-noar', '1'); o.style.cssText = 'position:fixed;inset:0;z-index:2147482500;background:#0009;display:flex;align-items:center;justify-content:center;padding:24px';
  o.innerHTML = '<button type="button" style="width:min(320px,84vw);min-height:190px;border:0;border-radius:28px;background:#1b7a4b;color:#fff;font:800 22px system-ui"><span style="display:block;font-size:64px;line-height:1.3">📷</span>' + L('Fotografa l’ordine', 'صوّر الأوردر') + '</button>';
  o.addEventListener('click', function(e){ var b = e.target.closest('button'); o.remove(); if(b){ var i = id('imageCamInput'); if(i) i.click(); } }); D.body.appendChild(o); return true;
 }
 var G = {
  'new': news, scan: api('bpVoucher', 'open', 'scan'), foto: cam, voce: function(){ news(); setTimeout(function(){ try{ if(typeof toggleVoiceOrder === 'function') toggleVoiceOrder(); }catch(e){} }, 500); return true; },
  ord: tab('orders'), forno: tab('pizzaiolo'), cons: tab('drivers'), plan: tab('plan'), cust: tab('loyalty'), cassa: tab('cassa'), buy: tab('purchases'), mag: tab('inventory'),
  call: api('bpBozze', 'open'), auto: btn('autoBtn'), promo: btn('promoBtn'), ring: btn('bpSqBtn'), car: api('bpCarX', 'open'), giro: api('bpMeta', 'open'),
  frigo: api('bpFrigo', 'open', 't'), haccp: api('bpFascicolo', 'open'), cerca: api('bpCerca', 'open'), voti: api('bpVoti', 'open')
 };
 function ready(){ var a = id('app'); return !!a && !a.classList.contains('hidden') && !D.documentElement.classList.contains('bp-curtain') && !W.__bpTabPend && typeof switchTab === 'function'; }
 W.__bpGo = function(k){
  if(!Object.prototype.hasOwnProperty.call(G, k)) return; var n = 0;
  (function go(){ if(!ready()){ if(++n < 1200) setTimeout(go, 100); return; } var ok = false; try{ ok = G[k](); }catch(e){ console.warn('[go]', k, e); } if(ok === false){ if(++n < 1200 && n % 1000 < 25) return setTimeout(go, 200); if(typeof showToast === 'function') showToast(L('Questa schermata non è attiva per te', 'الشاشة دي مش مفتوحة لحسابك')); } })();
 };
 W.__bpGoKeys = Object.keys(G);
 if(!W.bpApp || bpApp.v < 106) return;
 function stat(){
  var o = {t: 'widget', lang: L('it', 'ar'), n: -1, late: 0, met: ''};
  try{ if(typeof BP_ROLE !== 'undefined' && BP_ROLE && W.bpBanco){ var l = bpBanco.list(); o.n = l.length; o.late = l.filter(function(A){ return A.min < 0; }).length; } }catch(e){}
  try{ var m = W.bpMeteo && bpMeteo.now(); if(m) o.met = m.i + ' ' + m.c + '°' + (m.k === 'x' ? ' ' + m.t : ''); }catch(e){}
  var s = JSON.stringify(o); if(s !== last || Date.now() - at > 3e5){ last = s; at = Date.now(); bpApp.send(o); }
 }
 setInterval(stat, 15000); setTimeout(stat, 4000); bpApp.send({t: 'goready'});
})();
