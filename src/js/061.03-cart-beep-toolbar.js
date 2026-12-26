/* ===== bpV91 ===== */
try{
var __bpMv=function(){try{var ub=document.getElementById('userBar');if(!ub)return;['bpLangBtn','bpThemeBtn'].forEach(function(id){var b=document.getElementById(id);if(b&&b.parentNode!==ub)ub.appendChild(b)})}catch(e){}};
setInterval(__bpMv,700);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',__bpMv);else __bpMv(); /* b38.156: نقل زرارين اللغة/الثيم عند الجاهزية */
}catch(e){console.error("[bp] bpV91",e)}

/* ===== bpV93 ===== */
try{
(function(){try{
 /* ---------- 1) Icone SVG moderne e simpatiche (al posto delle emoji) ---------- */
 function face(x,y,c){c=c||'#3b2417';return '<g fill="'+c+'"><ellipse class="eye" cx="'+(x-4)+'" cy="'+y+'" rx="1.5" ry="1.9"/><ellipse class="eye" cx="'+(x+4)+'" cy="'+y+'" rx="1.5" ry="1.9"/></g><path d="M'+(x-3)+' '+(y+4)+' Q'+x+' '+(y+7.5)+' '+(x+3)+' '+(y+4)+'" fill="none" stroke="'+c+'" stroke-width="1.6" stroke-linecap="round"/><circle cx="'+(x-7)+'" cy="'+(y+4)+'" r="1.8" fill="#ff7a6b" opacity=".55"/><circle cx="'+(x+7)+'" cy="'+(y+4)+'" r="1.8" fill="#ff7a6b" opacity=".55"/>'}
 var ICONS={
 pizza:'<path d="M24 45 7.5 15.5Q24 8 40.5 15.5Z" fill="#ffc94a"/><path d="M7.5 15.5Q24 8 40.5 15.5L38.6 19.2Q24 13 9.4 19.2Z" fill="#e39a2f"/><circle cx="14.5" cy="21.5" r="3.1" fill="#d93a2b"/><circle cx="33.5" cy="21.5" r="3.1" fill="#d93a2b"/><circle cx="24" cy="38" r="2.6" fill="#d93a2b"/><path d="M20 12.5c2-3 5-3.6 8-1.2-1 3-5 4-8 1.2Z" fill="#2fa04f"/>'+face(24,27),
 drink:'<rect x="11" y="11" width="26" height="5" rx="2.5" fill="#2b1a12"/><path d="M33 11 36.5 3" stroke="#2fa04f" stroke-width="3" stroke-linecap="round"/><path d="M13 16h22l-2.6 27H15.6Z" fill="#fff3d6"/><path d="M13.8 22h20.4l-.9 9H14.7Z" fill="#d93a2b"/>'+face(24,36.5),
 dolce:'<path d="M6 40V22l36 6v12Z" fill="#f6d7a7"/><path d="M6 22 36 13l6 15Z" fill="#fff3d6"/><path d="M6 22 36 13" stroke="#e39a2f" stroke-width="0" /><path d="M6 31h36v3H6Z" fill="#8a4b2a"/><circle cx="30" cy="9" r="4" fill="#d93a2b"/><path d="M30 5c1-3 3-4 5-4" stroke="#2fa04f" stroke-width="2" fill="none" stroke-linecap="round"/><g transform="translate(-4 3)">'+face(24,25.5)+'</g>',
 fritto:'<g fill="#ffc94a"><rect x="12" y="7" width="5" height="20" rx="2.5" transform="rotate(-8 14 17)"/><rect x="19" y="4" width="5" height="22" rx="2.5"/><rect x="26" y="6" width="5" height="21" rx="2.5" transform="rotate(7 28 16)"/><rect x="32" y="9" width="5" height="18" rx="2.5" transform="rotate(14 34 18)"/></g><path d="M9 24h30l-3 20H12Z" fill="#d93a2b"/><path d="M9 24h30l-.6 4H9.6Z" fill="#b42318"/>'+face(24,35.5,'#fff'),
 piadina:'<path d="M5 31a19 19 0 0 1 38 0Z" fill="#e8b66a"/><path d="M5 31h38a19 19 0 0 1-38 0Z" fill="#f4cf8f"/><path d="M9 31c3-6 7-6 10 0 3-6 7-6 10 0 3-6 7-6 10 0Z" fill="#2fa04f"/><path d="M14 27h6M26 25h6" stroke="#d93a2b" stroke-width="3" stroke-linecap="round"/>'+face(24,38),
 panino:'<path d="M7 20a17 14 0 0 1 34 0Z" fill="#e39a2f"/><g fill="#fff3d6"><circle cx="16" cy="13" r="1"/><circle cx="24" cy="9.5" r="1"/><circle cx="32" cy="13" r="1"/></g><path d="M6 22h36l-3 3-3-2-3 2-3-2-3 2-3-2-3 2-3-2-3 2-3-2Z" fill="#2fa04f"/><rect x="6" y="26" width="36" height="6" rx="3" fill="#7a3b1d"/><path d="M7 34h34c0 6-4 9-9 9H16c-5 0-9-3-9-9Z" fill="#e39a2f"/>'+face(24,38.5,'#3b2417'),
 altro:'<path d="M5 33a19 19 0 0 1 38 0Z" fill="#dfe3ea"/><circle cx="24" cy="12" r="3" fill="#aab2c0"/><rect x="3" y="33" width="42" height="5" rx="2.5" fill="#aab2c0"/><path d="M8 29a16 16 0 0 1 8-12" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".8"/>'+face(24,27,'#4b5563')};
 function svg(k){return '<svg class="bp93i" viewBox="0 0 48 48" aria-hidden="true">'+ICONS[k]+'</svg>'}
 window.prodIcon=function(p){var s=((p.category||'')+' '+(p.name||'')).toLowerCase();
 if(/bibit|coca|acqua|birra|fanta|drink|cola|vino/.test(s))return svg('drink');
 if(/dolc|tiramis|dessert/.test(s))return svg('dolce');
 if(/fritt|patatin|crocchett/.test(s))return svg('fritto');
 var k='';try{k=getProductKind(p)}catch(e){}
 return svg(k==='pizza'?'pizza':k==='piadina'?'piadina':k==='panino'?'panino':'altro')};
 /* ---------- 2) Bip da cassa + vibrazione quando un articolo entra nel carrello ---------- */
 var AC=null,last=0;
 function unlock(){last=Date.now();try{var A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=AC||new A();if(AC.state==='suspended')AC.resume()}catch(e){}}
 ['pointerdown','keydown','touchstart'].forEach(function(n){document.addEventListener(n,unlock,true)});
 function beep(){try{if(!AC)return;var t=AC.currentTime,o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();
 o.type='square';o.frequency.setValueAtTime(1900,t);f.type='lowpass';f.frequency.value=4200;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.14,t+.006);g.gain.setValueAtTime(.14,t+.07);g.gain.exponentialRampToValueAtTime(.0001,t+.1);
 o.connect(f);f.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.11)}catch(e){}
 try{if(navigator.vibrate)navigator.vibrate(18)}catch(e){}}
 function qty(){var q=0;try{cart.forEach(function(it){q+=Number(it.qty)||0})}catch(e){}return q}
 var prev=qty();
 if(typeof renderCart==='function'){bpCartAfter(function(){try{var n=qty();if(n>prev&&Date.now()-last<900)beep();prev=n}catch(e){}})}
 /* ---------- 3) Invio = campo successivo (nome → telefono → indirizzo → note) ---------- */
 var ORD=['customer','phone','address','notes'];
 document.addEventListener('keydown',function(e){if(e.key!=='Enter'||e.shiftKey)return;var i=ORD.indexOf(e.target&&e.target.id);if(i<0||i>=ORD.length-1)return;
 var s=document.getElementById('suggest'+e.target.id.charAt(0).toUpperCase()+e.target.id.slice(1));if(s&&!s.classList.contains('hidden'))return;
 e.preventDefault();var nx=document.getElementById(ORD[i+1]);if(nx)nx.focus()});
}catch(x){console.error('[bp] v93',x)}})();
}catch(e){console.error("[bp] bpV93",e)}

/* ===== bpV93shutter ===== */
try{
(function(){try{
 var root=document.documentElement,shut=false,anim=0,tm=0,openedAt=0,mounted=false;
 var H=function(){return document.querySelector('header')};
 /* durante l'animazione: aggiorna --p64-top e tieni ferma la pagina (niente salti) */
 function run(ms){var h=H();if(!h)return;cancelAnimationFrame(anim);var t0=performance.now(),last=h.offsetHeight;
 (function f(t){var cur=h.offsetHeight;root.style.setProperty('--p64-top',Math.max(0,Math.round(h.getBoundingClientRect().bottom))+'px');
 if(!root.classList.contains('pos64')&&cur!==last)window.scrollBy(0,cur-last);last=cur;if(t-t0<ms)anim=requestAnimationFrame(f)})(t0)}
 function shutNow(instant){var h=H();if(!h||shut)return;shut=true;
 if(instant){h.style.transition='none';root.classList.add('bp-shut');h.style.height='var(--bp-shut-h)';void h.offsetHeight;h.style.transition='';root.classList.remove('bp-boot');run(80);return}
 var h0=h.offsetHeight;h.style.height=h0+'px';void h.offsetHeight;root.classList.add('bp-shut');h.style.height='var(--bp-shut-h)';run(520)}
 function openNow(){var h=H();if(!h||!shut)return;shut=false;openedAt=Date.now();clearTimeout(tm);h.style.transition='none';root.classList.remove('bp-shut');try{window.bpStrum&&bpStrum.paint()}catch(e){}/* b38.556: اللوحة الجديدة بتترسم في نفس اللحظة، قبل ما أي حاجة تبان */h.style.height='auto';var th=h.offsetHeight;h.style.height='var(--bp-shut-h)';void h.offsetHeight;h.style.transition='';h.style.height=th+'px';run(520);
 setTimeout(function(){if(!shut)h.style.height=''},560)}
 function mount(){var h=H();if(!h||document.getElementById('bp93Strip'))return;var s=document.createElement('div');s.id='bp93Strip';s.setAttribute('role','button');s.setAttribute('aria-label','Apri barra strumenti');
 s.innerHTML='<span class="pill"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>Strumenti</span>';
 h.appendChild(s);
 s.addEventListener('click',function(){if(!shut&&root.classList.contains('bp-shut'))shut=true;openNow()});
 var b=h.querySelector('.brand');if(b)b.addEventListener('click',function(){if(!shut)shutNow()});
 var y0=null;h.addEventListener('touchstart',function(e){y0=e.touches[0].clientY},{passive:true});
 h.addEventListener('touchmove',function(e){if(y0==null)return;var dy=e.touches[0].clientY-y0;if(!shut&&dy<-70&&Date.now()-openedAt>1500){y0=null;shutNow()}else if(shut&&dy>45){y0=null;openNow()}},{passive:true});
 h.addEventListener('touchend',function(){y0=null},{passive:true});
 if(!mounted){mounted=true;shutNow(true)}} /* l'header parte alzato SOLO al primo montaggio: il remount ogni 500ms non deve richiuderlo */
 /* clic su una voce dell'header (anche Stampa) = si richiude SUBITO, prima dell'azione;
 clic nel resto dell'app = si richiude dopo un attimo */
 document.addEventListener('click',function(e){var t=e.target;if(shut||!t||!t.closest||e.isTrusted===false)return;
 if(t.closest('#bp93Strip'))return;
 /* cambio schermata dalla barra in basso = Strumenti si chiude subito */
 if(t.closest('#bpNav,#bpMore')){clearTimeout(tm);shutNow(true);return}
 if(Date.now()-openedAt<700)return; /* tocco che ha appena aperto Strumenti: non richiudere */
 if(t.closest('header')){if(!t.closest('.brand')&&t.closest('button,a,summary,[role="button"]')){clearTimeout(tm);tm=setTimeout(shutNow,450)}return}
 if(t.closest('#bpNav,#bpMore,.modal-backdrop,#bpActSheet'))return;
 if(Date.now()-openedAt<2500)return; /* appena aperto: lascia il tempo di scegliere */
 clearTimeout(tm);tm=setTimeout(shutNow,450)},true);
 window.addEventListener('afterprint',function(){shutNow()});
 /* tornando nel programma (o cambiando schermata dal codice) la barra riparte chiusa */
 document.addEventListener('visibilitychange',function(){if(document.hidden){clearTimeout(tm);shutNow(true)}});
 if(typeof bpAddTabLayer==='function'){var lastTab=null;bpAddTabLayer(80,function(t,next){var r=next(t);if(t!==lastTab){lastTab=t;clearTimeout(tm);shutNow(true)}return r})} else console.error('[bp] bpAddTabLayer mancante: chiusura Strumenti (cambio tab) non attiva');
 mount();setInterval(function(){try{mount()}catch(e){}},500);
 setTimeout(function(){root.classList.remove('bp-boot')},3000);
}catch(x){root.classList.remove('bp-boot');console.error('[bp] shutter',x)}})();
}catch(e){console.error("[bp] bpV93shutter",e)}

/* ===== bpV93fee ===== */
try{
(function(){try{
 /* Domicilio dentro il paese del locale: ordine da ops.localFreeFrom in su = consegna gratis; sotto = ops.localDeliveryFee (config/tenant.js). Fuori (geo.outerTownsRe) restano le regole esistenti. ops.localDeliveryFee = 0: regola spenta. */
 var FREE_FROM=bpTplNum('ops.localFreeFrom',0),FEE=bpTplNum('ops.localDeliveryFee',0),manual=false,lastOuter=false,lastEx=false;
 var OUTER=window.BP_OUTER_RE||/(?!)/;
 var $=function(i){return document.getElementById(i)};
 var eur=function(n){return (typeof euro==='function')?euro(n):'€ '+n.toFixed(2).replace('.',',')};
 function base(){var v=getItemsSubtotal();try{v+=getExtraAmount()-getDiscountAmount()-bpPD()}catch(e){}return Math.round(v*100)/100}
 function hint(){var h=$('bp93FeeHint');if(h)return h;var r=$('deliveryFeeRow');if(!r)return null;
 h=document.createElement('div');h.id='bp93FeeHint';r.parentNode.insertBefore(h,r.nextSibling);
 h.addEventListener('click',function(e){if(e.target.closest('button')){manual=false;renderCart()}});return h}
 function say(cls,html){var h=hint();if(!h)return;if(h.className!==cls)h.className=cls;if(h.getAttribute('data-h')!==html){h.setAttribute('data-h',html);h.innerHTML=html}}
 function auto(){
 FREE_FROM=bpTplNum('ops.localFreeFrom',0);FEE=bpTplNum('ops.localDeliveryFee',0); /* b38.8: letti dal vivo (si cambiano dalle impostazioni) */
 var s=$('deliveryFeeSelect');if(!s)return;
 if(!(FEE>0)){say('','');return}
 var t=$('type');if(!t||t.value!=='Consegna'||!cart.size){if(!cart.size){manual=false;lastEx=false}say('','');return}
 /* b38.30: cliente esente sotto la soglia (solo dentro il paese; la scelta a mano vince) */
 var ex=window.bpFeeEx&&bpFeeEx.cart();
 var wasEx=lastEx;if(lastEx&&!ex&&typeof editingOrderId!=='undefined'&&editingOrderId)window.__bpEditFee=null;
 lastEx=!!ex;
 if(ex&&!manual&&base()<FREE_FROM&&!OUTER.test(($('address')||{}).value||'')){if(s.value!=='0'){s.value='0';try{refreshFeeSeg()}catch(e){}}
  var dsc=0;try{dsc=getDiscountAmount()}catch(e){}
  if(dsc>0&&!wasEx)setTimeout(function(){try{bpFlash('⚠️ Cliente esente: controlla lo sconto di '+eur(dsc)+' · راجع الخصم اليدوي',true)}catch(e){}},300);
  say('free','✓ Cliente esente: consegna gratuita anche sotto '+eur(FREE_FROM)+' · معفي من التوصيل'+(dsc>0?'<br>⚠️ C’è anche uno sconto di '+eur(dsc)+': toglilo se serviva per la consegna · فيه خصم يدوي، شيله لو كان بدل التوصيل':''));return}
 if(typeof editingOrderId!=='undefined'&&editingOrderId&&window.__bpEditBase!=null&&Math.abs(base()-window.__bpEditBase)<0.005&&window.__bpEditFee!=null){if(s.value!==window.__bpEditFee){s.value=window.__bpEditFee;try{refreshFeeSeg()}catch(e){}}say('','');return}
 if(OUTER.test(($('address')||{}).value||'')){say('','');return}
 if(manual){say('man','Supplemento impostato a mano <button type="button" class="secondary">↺ Automatico</button>');return}
 var b=base(),free=b>=FREE_FROM,want=free?'0':String(FEE);
 if(s.value!==want){s.value=want;try{refreshFeeSeg()}catch(e){}}
 if(free)say('free','✓ Consegna gratuita (da '+eur(FREE_FROM)+' in su) · التوصيل مجاني');
 else say('pay','Spese di consegna minime '+eur(FEE)+' (ordini sotto '+eur(FREE_FROM)+') · da '+eur(FREE_FROM)+' in su la consegna è gratis')}
 window.__bpFeeManual=function(){manual=true};
 window.__bpFeeResetManual=function(){manual=false};
 /* scelta manuale dell'operatore = vince sulla regola automatica */
 document.addEventListener('change',function(e){if(e.isTrusted&&e.target&&e.target.id==='deliveryFeeSelect')manual=true},true);
 document.addEventListener('click',function(e){if(e.isTrusted&&e.target.closest&&e.target.closest('#pkFeeSeg [data-fee]'))manual=true},true);
 /* indirizzo: se passa da fuori a dentro il paese (o viceversa) ricalcola */
 document.addEventListener('input',function(e){if(!e.target||e.target.id!=='address')return;var o=OUTER.test(e.target.value||'');if(o!==lastOuter){lastOuter=o;setTimeout(function(){renderCart()},0)}},true);
 
 bpCartBefore(function(){try{auto()}catch(e){console.error('[bp] fee',e)}});
}catch(x){console.error('[bp] v93 fee',x)}})();
}catch(e){console.error("[bp] bpV93fee",e)}

/* ===== extra ===== */
try{
/* ===== Extra online: pubblica la lista extra (nomi, ordine, prezzi) per la pagina ordini online ===== */
(function(){
 if(window.__bpPubX) return; window.__bpPubX = 1;
 var LK = 'bp_pubx_hash', busy = false;
 function build(){
 var all = ingUnique(getAllKnownIngredients()), out = {};
 ['pizza', 'panino', 'piadina', 'altro'].forEach(function(k){
 out[k] = ingSections(k, all).map(function(s){
 return {g: s.short, i: s.items.map(function(n){ return [n, Math.round((Number(ingPrice(n)) || 0) * 100) / 100]; })};
 });
 });
 return out;
 }
 function quickNow(){
 var o = {};
 try{ ['pizza', 'altro', 'kebab', 'piadina'].forEach(function(k){ o[k] = (window.bpQuickGet ? window.bpQuickGet(k) : []).map(function(x){ var pr = (k === 'kebab' || k === 'piadina') ? (Number(ingPrice(x[0])) || 0) : (Number(x[2]) || 0); return [x[0], x[1] || '➕', Math.round(pr * 100) / 100]; }); }); }catch(e){}
 return o;
 }
 async function pub(force){
 if(busy || typeof BP_ROLE === 'undefined' || BP_ROLE !== 'manager' || !sb || !navigator.onLine) return;
 if(!allMenu || !allMenu.length) return;
 var d, h;
 try{ d = build(); }catch(e){ return; }
 if(!d.pizza.length && !d.altro.length) return;
 var qn = quickNow(); h = JSON.stringify(d) + JSON.stringify(qn);
 try{ if(force !== true && h === localStorage.getItem(LK)) return; }catch(e){}
 busy = true;
 try{
 var r = await sb.from('extras_config').upsert({id: 2, data: d, updated_at: new Date().toISOString()});
 if(r.error){ console.warn('[bp] extra online non pubblicati:', r.error.message); }
 else{ try{ await sb.from('extras_config').upsert({id: 4, data: {notes: qn, v: 1}, updated_at: new Date().toISOString()}); }catch(e){} try{ localStorage.setItem(LK, h); }catch(e){} try{ rdToast('🌐 Extra online aggiornati', 'Visibili subito ai clienti'); }catch(e){} }
 }catch(e){ console.warn('[bp] extra online', e); }
 busy = false;
 }
 setInterval(pub, 15000); setTimeout(pub, 5000);
 window.bpPublishExtras = function(){ return pub(true); };
})();
}catch(e){console.error("[bp] extra",e)}

/* ---------- Push notifiche nuovi ordini ---------- */
try{
(function(){
 var VAPID_PUB = ''; try{ VAPID_PUB = String((window.TEMPLATE_TENANT && window.TEMPLATE_TENANT.push || {}).vapidPublicKey || ''); }catch(e){} /* b38.506: من config/tenant.js، فاضي = من غير إشعارات */
 function u8(b64){ var p='='.repeat((4-b64.length%4)%4); var s=atob((b64+p).replace(/-/g,'+').replace(/_/g,'/')); var a=new Uint8Array(s.length); for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i); return a; }
 function label(on){ var b=document.getElementById('pushBtn'); if(b){ b.textContent = on ? '📲 Notifiche ON' : '📲 Notifiche'; b.classList.toggle('on', !!on); } }
 async function getSub(){ var reg = await navigator.serviceWorker.ready; return {reg:reg, sub: await reg.pushManager.getSubscription()}; }
 /* b38.446: dentro l'app Android (window.BPNative) gli avvisi li mostra l'app stessa, dalla versione 1.2 */
 var AK = 'bp_app_alerts';
 function LL(i, a){ return window.bpL ? bpL(i, a) : i; }
 function appV(){ var m = navigator.userAgent.match(/BPApp\/(\d+)\.(\d+)/); return window.BPNative && m ? Number(m[1]) * 100 + Number(m[2]) : 0; }
 function send(o){ try{ window.BPNative.postMessage(JSON.stringify(o)); return true; }catch(e){ return false; } }
 function appOn(){ try{ return localStorage.getItem(AK) === '1'; }catch(e){ return false; } }
 var asked = false;
 window.__bpAppAlerts = function(on, msg){
 var was = appOn(); try{ localStorage.setItem(AK, on ? '1' : '0'); }catch(e){} label(on);
 if(on && asked){ asked = false; setTimeout(function(){ send({t: 'notify', id: 'prova', online: true, title: LL('✅ Avvisi attivi', '✅ الإشعارات اشتغلت'), text: LL('I nuovi ordini arrivano così, anche con lo schermo spento', 'الأوردر الجديد هييجي كده، حتى والشاشة مقفولة')}); }, 700); }
 if(!on && (msg === 'denied' || msg === 'blocked')){ asked = false; alert(LL('Le notifiche sono bloccate dal telefono: Impostazioni › App › questa app › Notifiche › Attiva.', 'الموبايل مانع الإشعارات: الإعدادات ← التطبيقات ← التطبيق ده ← الإشعارات ← شغّلها.')); }
 else if(!on && msg && was) try{ bpWarn(msg); }catch(e){}
 };
 window.bpAppPush = function(o){ if(appV() >= 102 && appOn()) send(Object.assign({t: 'notify', online: true}, o)); };
 window.bpAppNotify = function(ord){
 if(appV() < 102 || !appOn() || !ord) return; var onl = String(ord.source || '').toLowerCase() === 'online';
 send({t: 'notify', id: String(ord.id), online: onl, title: onl ? LL('🌐 Ordine online #', '🌐 أوردر أونلاين #') + (ord.order_number || ord.id) : LL('🔔 Nuovo ordine #', '🔔 أوردر جديد #') + ord.id, text: [bpNm(ord), ord.order_type || '', euro(ord.total != null ? ord.total : ord.total_amount || 0)].filter(Boolean).join(' · ')});
 };
 if(window.BPNative) (function start(n){ var a = document.getElementById('app'); if(a && !a.classList.contains('hidden')){ if(appV() >= 102 && appOn()) send({t: 'alerts', on: true, lang: LL('it', 'ar')}); label(appV() >= 102 && appOn()); return; } if(n < 600) setTimeout(function(){ start(n + 1); }, 1000); })(0);
 window.bpTogglePush = async function(){
 try{
 if(window.BPNative){
 if(appV() < 102){ alert(LL("Le notifiche dentro l'app arrivano con la versione 1.2 dell'app. Intanto, sullo stesso telefono, apri il gestionale da Chrome e attivale lì.", 'الإشعارات جوه التطبيق محتاجة نسخة التطبيق 1.2. لحد ما تسطّبها، افتح البرنامج من Chrome على نفس الموبايل وشغّلها من هناك.')); return; }
 asked = !appOn(); send({t: 'alerts', on: asked, lang: LL('it', 'ar')}); return;
 }
 if(!('serviceWorker' in navigator) || !('PushManager' in window)){ alert(/iphone|ipad/i.test(navigator.userAgent) ? LL('Su iPhone aggiungi prima la pagina alla schermata Home (iOS 16.4 o successivo).', 'على الآيفون ضيف الصفحة للشاشة الرئيسية الأول (iOS 16.4 أو أحدث).') : LL('Questo browser non supporta le notifiche: apri il gestionale con Chrome.', 'المتصفح ده مفيهوش إشعارات: افتح البرنامج من Chrome.')); return; }
 var g = await getSub();
 if(g.sub){
 await sb.from('push_subscriptions').delete().eq('endpoint', g.sub.endpoint);
 await g.sub.unsubscribe(); label(false); return;
 }
 if(!VAPID_PUB){ alert(bpL('Notifiche non configurate per questo locale.', 'الإشعارات مش متظبطة للمحل ده.')); return; }
 var perm = await Notification.requestPermission();
 if(perm !== 'granted'){ alert('Permesso notifiche negato. Abilitalo dalle impostazioni del browser.'); return; }
 var sub = await g.reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:u8(VAPID_PUB)});
 var j = sub.toJSON();
 var r = await sb.from('push_subscriptions').upsert({endpoint:j.endpoint, p256dh:j.keys.p256dh, auth:j.keys.auth, user_agent:navigator.userAgent.slice(0,200)}, {onConflict:'endpoint'});
 if(r.error){ await sub.unsubscribe(); alert('Errore salvataggio: '+r.error.message+' (hai eseguito 04_push.sql?)'); return; }
 label(true);
 }catch(e){ alert('Errore notifiche: '+(e.message||e)); }
 };
 setTimeout(function(){ if('serviceWorker' in navigator && 'PushManager' in window){ getSub().then(function(g){ label(!!g.sub); }).catch(function(){}); } }, 3000);
})();
}catch(e){ console.error('[bp] push', e); }
