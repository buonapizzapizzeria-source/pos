/* b38.208 · «جهاز المحل بيتكلم»: التابلت (الصفحة مفتوحة عليه طول اليوم) بينطق بالإيطالي لما حالة توصيلة تتغيّر من أي جهاز:
   «In consegna» (السواق خرج) و«Completato» (اتسلّمت). بيشتغل بس على الجهاز اللي مفعّل عليه زرار 🔔 (محفوظ محلي). مفيش قاعدة بيانات ولا إشعارات خارجية. */
(function(){
 'use strict';
 if(window.__bpShopVoice) return; window.__bpShopVoice = 1;
 var KEY = 'bp_shop_voice', prev = null, seededAt = 0, unlocked = false;
 function $(i){ return document.getElementById(i); }
 function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); if(v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); }catch(e){ return null; } }
 function role(){ return document.body.getAttribute('data-role') || ''; }
 function can(){ var app = $('app'), r = role(); return !!app && !app.classList.contains('hidden') && (r === 'manager' || r === 'cashier'); }
 function on(){ return ls(KEY) === '1'; }
 function st(o){ try{ return normStatus(o.status); }catch(e){ return o.status; } }
 function isDel(o){ var t = String(o.order_type || '').toLowerCase(); return t.indexOf('consegna') >= 0 || t.indexOf('domicilio') >= 0; }
 function say(t){ try{ if(!window.speechSynthesis) return; var u = new SpeechSynthesisUtterance(t); u.lang = 'it-IT'; u.rate = 0.95; u.volume = 1; speechSynthesis.speak(u); }catch(e){} }
 function nm(o){ var c = String(o.customer_name || '').trim(); return (c && c !== 'Cliente') ? c : ''; }
 function check(){
  if(!on() || !can()){ prev = null; return; }
  var list = []; try{ list = orders || []; }catch(e){ return; }
  if(!list.length && prev === null) return;
  var cur = {}, ev = [];
  list.forEach(function(o){ if(o && o.id != null) cur[o.id] = {s:st(o), d:isDel(o), o:o}; });
  if(prev === null){ prev = {}; Object.keys(cur).forEach(function(k){ prev[k] = cur[k].s; }); seededAt = Date.now(); return; }
  Object.keys(cur).forEach(function(k){
   var c = cur[k], was = prev[k]; if(was === undefined || was === c.s || !c.d) return;
   if(c.s === 'In consegna') ev.push({k:'out', o:c.o});
   else if(c.s === 'Completato' && was === 'In consegna') ev.push({k:'done', o:c.o});
  });
  prev = {}; Object.keys(cur).forEach(function(k){ prev[k] = cur[k].s; });
  if(!ev.length) return;
  var outs = ev.filter(function(e){ return e.k === 'out'; }), dones = ev.filter(function(e){ return e.k === 'done'; });
  if(outs.length){ var n = Object.keys(cur).filter(function(k){ return cur[k].s === 'In consegna'; }).length; say('Il fattorino è partito' + (outs.length === 1 ? ' per la consegna' + (nm(outs[0].o) ? ' di ' + nm(outs[0].o) : '') : ' con ' + outs.length + ' consegne') + (n > outs.length ? '. In giro ora: ' + n + ' consegne.' : '.')); }
  if(dones.length){ say(dones.length === 1 ? 'Consegna completata' + (nm(dones[0].o) ? ' a ' + nm(dones[0].o) : '') + '.' : dones.length + ' consegne completate.'); }
 }
 window.__bpSv = {on: function(){ return can() && on(); }, set: function(v){ ls(KEY, v ? '1' : '0'); prev = null; paint(); if(v){ unlocked = true; say('Voce del negozio attiva.'); } else try{ speechSynthesis.cancel(); }catch(e){} }}; /* b38.467: ora si accende da «Avvisi» (414) */
 function paint(){
  var b = $('bpShopVoiceBtn');
  if(!can()){ if(b) b.remove(); return; }
  if(!b){
   b = document.createElement('button'); b.id = 'bpShopVoiceBtn'; b.type = 'button'; b.className = 'no-print'; b.setAttribute('data-noar', '1');
   b.onclick = function(){
    var v = !on(); ls(KEY, v ? '1' : '0'); prev = null; paint();
    if(v){ unlocked = true; say('Voce del negozio attiva.'); }
    else { try{ speechSynthesis.cancel(); }catch(e){} }
   };
   document.body.appendChild(b);
  }
  b.textContent = on() ? '🔔' : '🔕'; b.title = on() ? 'جهاز المحل بيتكلم (مفعّل)' : 'فعّل نطق التنبيهات على الجهاز ده'; b.style.opacity = on() ? '1' : '.55';
 }
 /* أول لمسة بعد فتح الصفحة تفك قفل الصوت في المتصفح */
 document.addEventListener('pointerdown', function(){ if(unlocked || !on()) return; unlocked = true; try{ var u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }catch(e){} }, {passive:true});
 var st0 = document.createElement('style');
 st0.textContent = '#bpShopVoiceBtn{position:fixed;left:0;bottom:calc(312px + env(safe-area-inset-bottom));z-index:2147481000;width:40px;min-height:40px;margin:0;padding:0;border:0;border-radius:0 14px 14px 0;background:#1d2939;color:#fff;font-size:18px;box-shadow:0 4px 12px rgba(0,0,0,.3)}';
 document.head.appendChild(st0);
 setInterval(function(){ try{ paint(); check(); }catch(e){ console.warn('[shopvoice]', e); } }, 2000);
})();
