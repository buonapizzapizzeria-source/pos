function addVoiceItemToCart(p, size, price, qty, removedArr, addedArr){
 let cleanRem = [...new Set((removedArr||[]).map(x=>String(x).trim().toLowerCase()).filter(x=>x.length>=2))];
 let cleanAdd = [...new Set((addedArr||[]).map(x=>String(x).trim().toLowerCase()).filter(x=>x.length>=2))];
 let modSig = [...cleanRem, ...cleanAdd].join('_') || 'base';
 let key = `${p.id}-${size}-${modSig}`;
 let it = cart.get(key);
 if(it){
 it.qty += qty;
 }else{
 cart.set(key,{
 menu_id: p.id,
 name: p.name,
 category: p.category||'',
 baseDesc: p.description||'',
 size,
 basePrice: price,
 extraPrice: 0,
 price: price,
 qty: qty,
 removedIngs: cleanRem,
 addedIngs: cleanAdd,
 itemNote: ''
 });
 }
 renderCart();
}

/* ================= SISTEMA AUDIO CAMPANELLO CUCINA ================= */
function updateSoundBtnUI(){
 let btn = el('soundToggleBtn');
 if(!btn) return;
 btn.textContent = soundEnabled ? '🔔 Audio ON' : '🔕 Audio OFF';
 btn.classList.toggle('off', !soundEnabled);
}

function toggleSoundAlert(){
 soundEnabled = !soundEnabled;
 localStorage.setItem('bp_sound_off', soundEnabled ? '0' : '1');
 updateSoundBtnUI();
 if(soundEnabled) playOrderChime(true);
}

function playOrderChime(forceTest=false){
 if(forceTest && window.bpDnd && bpDnd.on()){ bpDnd.asked(function(){ playOrderChime(true); }); return; }
 if(!soundEnabled && !forceTest) return;
 try{
 if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
 if(audioCtx.state === 'suspended') audioCtx.resume();
 const now = audioCtx.currentTime;
 const notes = [
 {freq: 783.99, start: 0, dur: 0.18},
 {freq: 1046.50, start: 0.19, dur: 0.25},
 {freq: 1318.51, start: 0.46, dur: 0.40}
 ];
 notes.forEach(n=>{
 const osc = audioCtx.createOscillator();
 const gain = audioCtx.createGain();
 osc.type = 'triangle';
 osc.frequency.setValueAtTime(n.freq, now + n.start);
 gain.gain.setValueAtTime(0.001, now + n.start);
 gain.gain.exponentialRampToValueAtTime(0.35, now + n.start + 0.03);
 gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);
 osc.connect(gain);
 gain.connect(audioCtx.destination);
 osc.start(now + n.start);
 osc.stop(now + n.start + n.dur + 0.02);
 });
 }catch(e){ bpWarn(e); }
}

/* b38.216 · تنبيه قوي للأوردر الأونلاين (source='online'): جرس مزدوج عالي + اهتزاز طويل + لافتة ثابتة لحد ما تلمسها؛ الجرس يتكرر كل 9 ثواني (حد أقصى 6 مرات).
   بيسكت بس لو اخترت 🔕 Audio OFF صراحةً. الأوردرات العادية (كاشير/تليفون) فضلت بالجرس الخفيف القديم. */
window.__bpOnl = window.__bpOnl || {tm: null, n: 0};
/* b38.218 · الجرس لازم يرن حتى لو الأوردر وصل والمتصفح مقفّل الصوت: (1) فتح الصوت من أول لمسة على الشاشة، (2) انتظار resume قبل الجدولة،
   (3) لو WebAudio ما اشتغلش نفس الجرس بيتشغّل بعنصر <audio> من ملف WAV مولَّد، (4) تجاهل كتم 🔔 القديم (الأوردر الأونلاين مهم). */
window.__bpBell = window.__bpBell || {ctx: null, wav: null};
function bpBellCtx(){
 const B = window.__bpBell, AC = window.AudioContext || window.webkitAudioContext;
 if(!AC) return null;
 if(!B.ctx || B.ctx.state === 'closed'){ B.ctx = audioCtx = new AC(); }
 return B.ctx;
}
function bpBellUnlock(){
 try{
 const c = bpBellCtx(); if(!c) return;
 if(c.state !== 'running'){ const p = c.resume(); if(p && p.catch) p.catch(function(){}); }
 const b = c.createBuffer(1, 1, 22050), src = c.createBufferSource(); src.buffer = b; src.connect(c.destination); src.start(0);
 }catch(e){}
}
['pointerdown', 'touchend', 'click', 'keydown'].forEach(function(ev){ document.addEventListener(ev, bpBellUnlock, {capture: true, passive: true}); });
document.addEventListener('visibilitychange', function(){ if(!document.hidden) bpBellUnlock(); });
function bpBellWav(){
 const B = window.__bpBell; if(B.wav) return B.wav;
 const sr = 22050, hits = [[880, 0], [880, 0.42], [1318.5, 0.9], [1760, 1.18]], len = Math.floor(sr * 2.2), data = new Int16Array(len);
 hits.forEach(function(h){ for(let n = 0; n < sr * 0.9; n++){ const t = n / sr, k = Math.floor((h[1] + t) * sr); if(k >= len) break;
  const env = Math.min(1, t / 0.015) * Math.exp(-t * 4.2), v = env * (0.55 * Math.sin(2 * Math.PI * h[0] * t) + 0.25 * Math.sin(2 * Math.PI * h[0] * 2.01 * t) + 0.12 * Math.sin(2 * Math.PI * h[0] * 3.02 * t));
  data[k] = Math.max(-32767, Math.min(32767, data[k] + v * 14000)); } });
 const buf = new ArrayBuffer(44 + len * 2), dv = new DataView(buf);
 const w = function(o, t){ for(let q = 0; q < t.length; q++) dv.setUint8(o + q, t.charCodeAt(q)); };
 w(0, 'RIFF'); dv.setUint32(4, 36 + len * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
 dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, len * 2, true);
 let pk = 1; for(let q = 0; q < len; q++) pk = Math.max(pk, Math.abs(data[q])); const gn = 31000 / pk;
 for(let q = 0; q < len; q++) dv.setInt16(44 + q * 2, Math.round(data[q] * gn), true);
 B.wav = new Audio(URL.createObjectURL(new Blob([buf], {type: 'audio/wav'}))); B.wav.volume = 1; return B.wav;
}
function bpBellFallback(){ try{ const a = bpBellWav(); a.currentTime = 0; const p = a.play(); if(p && p.catch) p.catch(function(){}); }catch(e){} }
function playOnlineBell(){
 try{ window.bpDnd && bpDnd.pass && bpDnd.pass('web', 10000); }catch(e){}
 let c = null; try{ c = bpBellCtx(); }catch(e){}
 const go = function(){
 try{
 const now = c.currentTime, out = c.createGain(), cmp = c.createDynamicsCompressor();
 cmp.threshold.value = -14; cmp.knee.value = 8; cmp.ratio.value = 12; cmp.attack.value = 0.003; cmp.release.value = 0.25;
 out.gain.value = 2.2; out.connect(cmp); cmp.connect(c.destination); /* b38.219: أعلى مع ضاغط يمنع التشويه */
 const hits = [{f: 880, t: 0}, {f: 880, t: 0.42}, {f: 1318.5, t: 0.9}, {f: 1760, t: 1.18}];
 hits.forEach(function(h){
 [[1, 0.55], [2.01, 0.25], [3.02, 0.12]].forEach(function(p){
 const o = c.createOscillator(), g = c.createGain();
 o.type = 'sine'; o.frequency.setValueAtTime(h.f * p[0], now + h.t);
 g.gain.setValueAtTime(0.001, now + h.t);
 g.gain.exponentialRampToValueAtTime(p[1], now + h.t + 0.015);
 g.gain.exponentialRampToValueAtTime(0.001, now + h.t + 0.9);
 o.connect(g); g.connect(out); o.start(now + h.t); o.stop(now + h.t + 0.95);
 });
 });
 }catch(e){ bpWarn(e); bpBellFallback(); }
 };
 if(!c){ bpBellFallback(); return; }
 if(c.state === 'running'){ go(); return; }
 let done = false;
 const t = setTimeout(function(){ if(!done){ done = true; bpBellFallback(); } }, 500); /* resume ما رجعش: شغّل الجرس بالـ<audio> */
 try{ c.resume().then(function(){ if(!done){ done = true; clearTimeout(t); go(); } }).catch(function(){ if(!done){ done = true; clearTimeout(t); bpBellFallback(); } }); }
 catch(e){ if(!done){ done = true; clearTimeout(t); bpBellFallback(); } }
}
function bpOnlineSpeak(){
 try{
 if(window.bpAv && window.bpAv.m('web') < 3) return;
 const ss = window.speechSynthesis; if(!ss) return;
 ss.cancel();
 const u = function(){ const x = new SpeechSynthesisUtterance('Ordine online!'); x.lang = 'it-IT'; x.rate = 0.9; x.pitch = 1; x.volume = 1; return x; };
 ss.speak(u()); ss.speak(u());
 }catch(e){}
}
function bpOnlineStop(){
 const S = window.__bpOnl; clearInterval(S.tm); S.tm = null; S.n = 0;
 try{ if(navigator.vibrate) navigator.vibrate(0); }catch(e){}
 try{ if(window.speechSynthesis) window.speechSynthesis.cancel(); }catch(e){}
 const t = el('liveOrderToast'); if(t){ t.classList.add('hidden'); t.classList.remove('bp-onl'); }
}
function bpOnlineAlert(ord){
 const S = window.__bpOnl; clearInterval(S.tm); S.n = 1;
 playOnlineBell();
 setTimeout(bpOnlineSpeak, 1500); /* بعد الجرس: «Ordine online! Ordine online!» */
 try{ if(navigator.vibrate) navigator.vibrate([500, 150, 500, 150, 800]); }catch(e){}
 S.tm = setInterval(()=>{ if(++S.n > 6){ clearInterval(S.tm); S.tm = null; return; } playOnlineBell(); setTimeout(bpOnlineSpeak, 1500); try{ if(navigator.vibrate) navigator.vibrate([400, 150, 400]); }catch(e){} }, 9000);
 const t = el('liveOrderToast');
 el('toastTitle').textContent = `🌐 ORDINE ONLINE #${ord.order_number || ord.id}!`;
 el('toastSub').textContent = `${ord.customer_name||'Cliente'} · ${ord.order_type||'Ordine'} · ${euro(ord.total != null ? ord.total : ord.total_amount)} — tocca per fermare`;
 t.classList.remove('hidden'); t.classList.add('bp-onl');
 if(!t.__onl){ t.__onl = 1; t.addEventListener('click', bpOnlineStop); }
 if(!document.getElementById('bpOnlCss')){ const st = document.createElement('style'); st.id = 'bpOnlCss';
 st.textContent = '#liveOrderToast.bp-onl{background:#c2410c!important;color:#fff!important;border:3px solid #fde047!important;box-shadow:0 0 0 4px rgba(194,65,12,.35),0 10px 30px rgba(0,0,0,.45)!important;animation:bpOnlPulse 1s ease-in-out infinite;z-index:2147483000!important}#liveOrderToast.bp-onl *{color:#fff!important}@keyframes bpOnlPulse{50%{transform:scale(1.04)}}';
 document.head.appendChild(st); }
}
window.bpOnlineStop = bpOnlineStop;

function triggerNewOrderNotification(ord){
 const __q = !!window.bpAv && window.bpAv.m('neu') < 2 && String(ord && ord.source || '').toLowerCase() !== 'online'; /* b38.467: livello scelto in Avvisi */
 try{ if(!__q && navigator.vibrate && !el('app').classList.contains('hidden')) navigator.vibrate([250, 120, 250]); }catch(e){ bpWarn(e); } // ex v25-wake
 var __app = el('app');
 if(__app && __app.classList.contains('hidden')) return; // ex v24-e: niente avvisi se non sei loggato
 try{ if(window.bpAppNotify) bpAppNotify(ord); }catch(e){ bpWarn(e); }
 if(String(ord && ord.source || '').toLowerCase() === 'online'){ bpOnlineAlert(ord); return; }
 if(!__q){ try{ window.bpDnd && bpDnd.pass && bpDnd.pass('neu'); }catch(e){} playOrderChime(false); }
 el('toastTitle').textContent = `🔔 Nuovo Ordine #${ord.id}!`;
 el('toastSub').textContent = `${ord.customer_name||'Cliente'} · ${ord.order_type||'Ordine'} · ${euro(ord.total)}`;
 el('liveOrderToast').classList.remove('hidden');
 setTimeout(()=>{el('liveOrderToast').classList.add('hidden');}, 9000);
}

function setMsg(id,msg,kind=''){
 const box=el(id);
 if(!box)return;
 box.textContent=msg;
 box.className=kind?('notice '+kind):'notice';
}

function parseIngredients(desc){
 return String(desc||'')
 .split(/[,;·•+]+/)
 .map(s=>s.trim())
 .filter(Boolean);
}

function formatIngredients(arr){
 return arr.map(s=>s.trim()).filter(Boolean).join(', ');
}

function cleanCreds(u,k){
 u = String(u||'').trim();
 k = String(k||'').trim();
 if(u.startsWith('Https://')) u = 'https://' + u.slice(8);
 if(k.startsWith('EyJ')) k = 'e' + k.slice(1);
 return {url:u, key:k};
}

function initInputs(){
 let savedUrl = localStorage.getItem('bp_sb_url') || FALLBACK_URL;
 let savedKey = localStorage.getItem('bp_sb_key') || FALLBACK_KEY;
 let c = cleanCreds(savedUrl, savedKey);
 el('sbUrl').value = c.url;
 el('sbKey').value = c.key;
 el('cassaDate').value = toLocalDateStr(new Date());
 if(el('geminiApiKey')) el('geminiApiKey').value = localStorage.getItem('bp_gemini_key') || '';
 let savedFee = localStorage.getItem('bp_deliv_fee');
 if(savedFee != null && el('deliveryFeeSelect')) el('deliveryFeeSelect').value = savedFee;
 populateDeliveryTimeSlots();
 loadSavedCustomerDirectory();
 updateSoundBtnUI();
}
initInputs();
enhancePosUI();

function connect(){
 let c = cleanCreds(el('sbUrl').value, el('sbKey').value);
 el('sbUrl').value = c.url;
 el('sbKey').value = c.key;
 if(!c.url || !c.key){
 setMsg('loginMsg','Inserisci URL e Chiave Supabase!','error');
 return false;
 }
 if(!window.supabase){
 setMsg('loginMsg','Libreria Supabase non caricata! Verifica Internet.','error');
 return false;
 }
 try{
 if(!c.url || !c.key){ setMsg('loginMsg','أدخل رابط ومفتاح Supabase أولاً (الإعدادات ← قاعدة البيانات)','error'); return false; }
 sb = window.supabase.createClient(c.url, c.key, { realtime: { params: { eventsPerSecond: 40 }, heartbeatIntervalMs: 15000 } });
 /* ===== BP-RT-HUB: una sola sottoscrizione Realtime per bp36_data (prima ~12 per dispositivo = ~12x messaggi/egress) ===== */
 try{
  (function(client){
   if(client.__bpHub) return; client.__bpHub = true;
   var rawChannel = client.channel.bind(client), hub = null, subs = [];
   function hubInit(){
    if(hub) return;
    hub = rawChannel('bp36-hub');
    hub.on('postgres_changes', {event: '*', schema: 'public', table: 'bp36_data'}, function(p){
     var k = ''; try{ k = String((p && p.new && p.new.key) || (p && p.old && p.old.key) || ''); }catch(e){}
     subs.slice().forEach(function(x){
      if(x.ev !== '*' && p && p.eventType && x.ev !== p.eventType) return;
      if(x.key !== null && x.key !== k) return;
      try{ x.cb(p); }catch(e){ console.warn('[bp-hub]', e); }
     });
    });
    hub.subscribe();
   }
   client.channel = function(){
    var ch = rawChannel.apply(null, arguments), origOn = ch.on.bind(ch), origSub = ch.subscribe.bind(ch), origUnsub = ch.unsubscribe.bind(ch);
    var mine = [], realOn = 0;
    ch.on = function(type, cfg, cb){
     if(type === 'postgres_changes' && cfg && cfg.table === 'bp36_data' && (!cfg.schema || cfg.schema === 'public') && typeof cb === 'function'){
      var m = /^key=eq\.(.+)$/.exec(String(cfg.filter || ''));
      mine.push({ev: cfg.event || '*', key: m ? m[1] : (cfg.filter ? undefined : null), cb: cb});
      return ch;
     }
     realOn++; return origOn.apply(null, arguments);
    };
    ch.subscribe = function(cb){
     if(mine.length){
      mine.forEach(function(x){ if(x.key === undefined) x.key = null; if(subs.indexOf(x) < 0) subs.push(x); });
      hubInit();
      if(!realOn){ if(typeof cb === 'function') setTimeout(function(){ try{ cb('SUBSCRIBED'); }catch(e){} }, 0); return ch; }
     }
     return origSub.apply(null, arguments);
    };
    ch.unsubscribe = function(){
     mine.forEach(function(x){ var i = subs.indexOf(x); if(i >= 0) subs.splice(i, 1); });
     return origUnsub.apply(null, arguments);
    };
    return ch;
   };
  })(sb);
 }catch(e){ console.warn('[bp-hub] non attivo', e); }
 return true;
 }catch(e){
 setMsg('loginMsg','Errore client Supabase: '+e.message,'error');
 return false;
 }
}

function doSaveConfig(){
 let c = cleanCreds(el('sbUrl').value, el('sbKey').value);
 localStorage.setItem('bp_sb_url', c.url);
 localStorage.setItem('bp_sb_key', c.key);
 if(connect()){
 setMsg('loginMsg','✅ Configurazione salvata!','success');
 }
}

async function doSignIn(){
 setMsg('loginMsg','⏳ Connessione a Supabase in corso...','');
 doSaveConfig();
 if(!connect())return;
 try{
 let {data,error} = await sb.auth.signInWithPassword({
 email: el('email').value.trim(),
 password: el('password').value
 });
 if(error){
 setMsg('loginMsg','❌ Errore Login: ' + error.message,'error');
 }else{
 setMsg('loginMsg','✅ Accesso effettuato!','success');
 showApp(data.user);
 }
 }catch(e){
 setMsg('loginMsg','❌ Errore di rete (' + e.message + ').','error');
 }
}

/* b34: doDirectEnter = punto d'ingresso + livelli ordinati (bpAddDirectEnterLayer) sopra bpDoDirectEnterBase.
   Un livello e' async function(next). Dall'esterno all'interno: 30 email dipendente, 20 ingresso offline,
   10 login con PIN (NON chiama next: sostituisce la base). La base gira solo se il livello 10 non e' installato. */
var bpDirectEnterLayers = [];
function bpAddDirectEnterLayer(at, fn){ bpLayerAdd(bpDirectEnterLayers, at, fn); }
function bpDoDirectEnterRun(){
var ls = bpDirectEnterLayers.slice();
function from(k){ return function(){ return k < 0 ? bpDoDirectEnterBase() : ls[k].fn(from(k - 1)); }; }
return from(ls.length - 1)();
}
function doDirectEnter(){ return bpDoDirectEnterRun(); }
function bpDoDirectEnterBase(){
 doSaveConfig();
 if(!connect())return;
 showApp({email: el('email').value.trim() || 'Cassa Staff'});
}

async function doSignUp(){
 setMsg('loginMsg','⏳ Creazione account...','');
 doSaveConfig();
 if(!connect())return;
 try{
 let res = await sb.auth.signUp({
 email: el('email').value.trim(),
 password: el('password').value
 });
 if(res.error) setMsg('loginMsg','❌ Errore: ' + res.error.message,'error');
 else setMsg('loginMsg','✅ Account creato! Ora premi Accedi.','success');
 }catch(e){
 setMsg('loginMsg','❌ Errore di rete: ' + e.message,'error');
 }
}

/* b16: registry for post-login timers (replaces 3 wrapper layers of showApp) */
window.__bpShowAppHooks = window.__bpShowAppHooks || [];
window.__bpShowAppRan = window.__bpShowAppRan || false;
function bpRunShowAppHooks(){
  window.__bpShowAppHooks.forEach(function(h){
    setTimeout(function(){ try{ h.fn(); }catch(e){ bpWarn(e); } }, h.delay);
  });
}
window.bpOnShowApp = function(fn, delay){
  if(typeof fn!=='function') return;
  window.__bpShowAppHooks.push({fn:fn, delay:delay});
  // late registration: showApp already ran in this session, so start this hook now too
  if(window.__bpShowAppRan){
    setTimeout(function(){ try{ fn(); }catch(e){ bpWarn(e); } }, delay);
  }
};
function showApp(user){
 el('loginScreen').classList.add('hidden');
 el('app').classList.remove('hidden');
 el('userBar').classList.remove('hidden');
 el('userEmail').textContent = user?.email || 'Cassa Staff';
 try{ bpAfterLogin(user); }catch(e){ bpWarn(e); }
 setTimeout(function(){ try{ loadInventoryData(false); }catch(e){ bpWarn(e); } }, 1500); // magazzino condiviso (badge scorte basse)
 setTimeout(function(){ try{ bpAutoEnableGeminiProxy(); }catch(e){ bpWarn(e); } }, 2500); // proxy Gemini sicuro, se disponibile
 updateSoundBtnUI();
 loadMenu();
 loadOrders();
 if(urgencyInterval) clearInterval(urgencyInterval);
 urgencyInterval = bpEvery(()=>{
 if(orders.length) renderOrders();
 }, 30000);
 try{
 (function(){
 if(window.__bpRtSb === sb) return {on:function(){return this;}, subscribe:function(){return this;}};
 try{ if(window.__bpRtCh && window.__bpRtSb) window.__bpRtSb.removeChannel(window.__bpRtCh); }catch(e){ bpWarn(e); }
 window.__bpRtSb = sb; window.__bpRtCh = sb.channel('orders-live'); return window.__bpRtCh;
 })()
 .on('postgres_changes',{event:'*',schema:'public',table:'orders'},(payload)=>{ if(window.__bpWake) __bpWake();
 if(payload.eventType === 'INSERT' && payload.new && !knownOrderIds.has(payload.new.id)){ knownOrderIds.add(payload.new.id);
 var __vis = true; try{ if(window.BP_ROLE !== 'manager'){ var __l=[payload.new]; if(window.BP_ROLE==='driver') __l=__l.filter(function(o){ return /consegna|domicilio/i.test(String(o.order_type||'')); }); if(window.bpAccFilter) __l=window.bpAccFilter(__l); __vis = __l.length>0; } }catch(e){}
 if(__vis) triggerNewOrderNotification(payload.new);
 }
 if(window.bpTurboOrder){ window.bpTurboOrder(payload); } else { loadOrders(); }
 })
 .on('postgres_changes',{event:'*',schema:'public',table:'order_items'},function(p){ if(window.bpTurboItems) window.bpTurboItems(p); })
 .on('postgres_changes',{event:'*',schema:'public',table:'menu'},()=>{ clearTimeout(window.__bpMenuT); window.__bpMenuT = setTimeout(function(){ loadMenu(); }, 300); })
 .subscribe(function(status){ window.__bpRtStatus = status; });
 }catch(e){ bpWarn(e); }
 window.__bpShowAppRan = true;
 bpRunShowAppHooks();
}

function doLogout(){
 if(sb)sb.auth.signOut({scope:'local'}); /* solo questo dispositivo */
 if(urgencyInterval) clearInterval(urgencyInterval);
 el('app').classList.add('hidden');
 el('userBar').classList.add('hidden');
 el('loginScreen').classList.remove('hidden');
}

function unlockCassaView(){
 el('cassaLockedView').classList.add('hidden');
 el('cassaUnlockedView').classList.remove('hidden');
 renderCassaReport();
}

function lockCassaView(){
 el('cassaUnlockedView').classList.add('hidden');
 el('cassaLockedView').classList.remove('hidden');
}

/* b25: switchTab = punto d'ingresso + livelli ordinati (bpAddTabLayer, sync): 130 tab Piano (taglia), 120 chiamate, 110 fattorini, 100 crediti, 90 cucina (ridisegno),
   80 chiusura Strumenti, 70 fit (solo se BP_PERF.fit !== 0), 60 cronologia tab (Indietro/pushState: legge curTab() PRIMA), 50 traduzione differita, 40 focus #b52Line (puntatore preciso),
   30 focus riquadro ordine, 20 barra nav + scroll in alto, 10 Storico (tab all) sopra bpSwitchTabBase.
   Un livello e' function(name, next): chiama `return next(name)` (una sola volta) per passare al livello piu' interno, oppure ritorna senza chiamarlo.
   Esecuzione dal valore `at` piu' alto (esterno) al piu' basso, poi la base; le azioni "dopo" girano in ordine inverso. window.switchTab e switchTab sono lo stesso binding (nessuna riassegnazione). */
var bpTabLayers = [];
function bpAddTabLayer(at, fn){
 var i = 0; while(i < bpTabLayers.length && bpTabLayers[i].at <= at) i++;
 bpTabLayers.splice(i, 0, {at: at, fn: fn});
}
function bpTabRun(name){
 var ls = (bpTabLayers || []).slice().reverse(), k = 0;
 function next(n2){
  if(k < ls.length){ var l = ls[k++]; return l.fn(n2, next); }
  return bpSwitchTabBase(n2);
 }
 return next(name);
}
function switchTab(tabName){ return bpTabRun(tabName); }
function bpSwitchTabBase(tabName){
 document.querySelectorAll('[data-tab]').forEach(b=>{
 b.classList.toggle('active', b.getAttribute('data-tab')===tabName);
 });
 const map={'new':'newTab','orders':'ordersTab','cassa':'cassaTab','menu':'menuTab','all':'allTab','kitchen':'kitchenTab','inventory':'inventoryTab','loyalty':'loyaltyTab','analytics':'analyticsTab','purchases':'purchasesTab','settings':'settingsTab'};
 Object.keys(map).forEach(k=>{
 let box = el(map[k]); // i tab Magazzino/Fedelta'/Report esistono solo dopo il caricamento delle estensioni
 if(box) box.classList.toggle('hidden', k!==tabName);
 });
 if(tabName !== 'cassa'){
 lockCassaView();
 }
 updateMobileCartBar();
 if(tabName === 'settings') bpRefreshSettingsPanel();
}



function updateThermalSettingsUI(){
 try{
  var s = loadSettings();
  var fontSel = document.getElementById('setThermalFont');
  var sizeSel = document.getElementById('setThermalFontSize');
  var modeSel = document.getElementById('setIngredientsMode');
  if(fontSel && s.ui && s.ui.receiptFont) fontSel.value = s.ui.receiptFont;
  if(sizeSel && s.ui && s.ui.receiptFontSize) sizeSel.value = s.ui.receiptFontSize;
  if(modeSel && s.ui && s.ui.ingredientsMode) modeSel.value = s.ui.ingredientsMode;
 }catch(e){}
}


function updateUrgencyBannerUI(){
 try{
  var s = loadSettings();
  var btn = document.getElementById('setUrgencyBannerBtn');
  if(btn && s.ui){
    var show = !!s.ui.showUrgencyBanner;
    btn.textContent = show ? '🟢 مفعّل (ON)' : '🔴 مخفي (OFF)';
    btn.style.background = show ? '#16794b' : '#b42318';
    btn.style.color = '#fff';
  }
 }catch(e){}
}

function bpRefreshSettingsPanel(){
 updateUrgencyBannerUI();
 updateThermalSettingsUI();
 try{
 var sb = document.getElementById('setSoundBtn');
 if(sb){ sb.textContent = soundEnabled ? '🔔 Audio ON' : '🔕 Audio OFF'; sb.style.background = soundEnabled ? '#16794b' : '#b42318'; sb.style.color = '#fff'; }
 }catch(e){}
 try{
 var pb = document.getElementById('setPushBtn');
 if(pb){ var on = localStorage.getItem('bp_push') === '1'; pb.textContent = on ? '📲 Notifiche ON' : '📲 Notifiche'; pb.style.background = on ? '#16794b' : '#b42318'; pb.style.color = '#fff'; }
 }catch(e){}
 try{
 var apb = document.getElementById('setAutoPrintBtn');
 if(apb){ var on2 = localStorage.getItem('bp_auto_print') === '1'; apb.textContent = on2 ? '🖨️ Auto ON' : '🖨️ Auto OFF'; apb.style.background = on2 ? '#16794b' : '#b42318'; apb.style.color = '#fff'; }
 }catch(e){}
 try{
 var tb = document.getElementById('setThermalBtn');
 if(tb){ var on3 = localStorage.getItem('bp_thermal') === '1'; tb.textContent = on3 ? '🧾 RawBT ON' : '🧾 RawBT OFF'; tb.style.background = on3 ? '#16794b' : '#b42318'; tb.style.color = '#fff'; }
 }catch(e){}
 try{
 var vl = document.querySelector('.bp-vl');
 if(vl){ vl.textContent = bpVoiceLang() === 'ar-EG' ? '🎤 عربي' : '🎤 Italiano'; }
 }catch(e){}
 // للاسف البرنامج لا يفتح الكود به مشكلة
}

function toggleAddress(){
 let isConsegna = el('type').value === 'Consegna';
 let isTavolo = el('type').value === 'Tavolo';
 if(el('addressField')) el('addressField').classList.toggle('hidden', !isConsegna);
 el('deliveryFeeRow').classList.toggle('hidden', !isConsegna);
 el('tableSelector').style.display = isTavolo ? 'block' : 'none';
 renderCart();
}

/* ================= CARICAMENTO E MENU A TENDINA CATEGORIE & PRODOTTI ================= */
async function bpLoadMenuCore(){
 if(!sb)return;
 try{
 let {data,error}=await sb.from('menu').select('*').order('category').order('name');
 if(error){
 if(el('ddBaseIngText')) el('ddBaseIngText').textContent = 'Errore caricamento menu: ' + error.message;
 return;
 }
 allMenu=(window.bp36&&bp36.sortMenu)?bp36.sortMenu(data||[]):(data||[]);
 el('menuCountBadge').textContent=allMenu.length;
 renderCategories();
 populateProductDropdown();
 renderAdminMenu();
 }catch(e){ bpWarn(e); }
}

/* b19: loadMenu: caricamento core + hook dopo il caricamento (ex wrapper: hydrate offline / saveCaches) */
window.bpLoadMenuAfter = window.bpLoadMenuAfter || [];
async function loadMenu(){
  await bpLoadMenuCore();
  var hs=window.bpLoadMenuAfter;
  for(var i=0;i<hs.length;i++){ try{ hs[i](); }catch(e){ bpWarn(e); } }
}

function getActiveMenu(){return allMenu.filter(x=>x.active!==false);}

function onCategoryDropdownChange(val){
 category = val || 'Tutti';
 populateProductDropdown();
}

function onAdminCategoryDropdownChange(val){
 adminCategory = val || 'Tutti';
 renderAdminMenu();
}

function renderCategories(){
 let activeMenu = getActiveMenu();
 let cats = ['Tutti', ...bpSortCats([...new Set(activeMenu.map(x=>x.category).filter(Boolean))])];
 if(!cats.includes(category)) category = 'Tutti';

 let catSel = el('categorySelect');
 if(catSel){
 catSel.innerHTML = cats.map(c => {
 let cnt = c === 'Tutti' ? activeMenu.length : activeMenu.filter(x=>x.category===c).length;
 let label = c === 'Tutti' ? `📂 Tutte le Categorie (${cnt})` : `🍽️ ${esc(c)} (${cnt})`;
 return `<option value="${esc(c)}" ${c===category?'selected':''}>${label}</option>`;
 }).join('');
 }

 let allCats = bpSortCats([...new Set(allMenu.map(x=>x.category).filter(Boolean))]);
 el('catSuggestions').innerHTML = allCats.map(c=>`<option value="${esc(c)}">`).join('');
 el('prodCatSelect').innerHTML = '<option value="">📂 Scegli categoria esistente...</option>' + allCats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');
 el('oldCatSelect').innerHTML = allCats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');
}

/* ================= CARRELLO E MODIFICA INGREDIENTI A MENU A TENDINA ================= */
function updateMobileCartBar(){
 var bar = el('mobileCartBar'); if(!bar) return;
 var onNew = !el('newTab').classList.contains('hidden') && !el('app').classList.contains('hidden');
 var n = [...cart.values()].reduce(function(s,x){return s+x.qty;},0);
 el('mcbText').textContent = n + ' pz · ' + euro(getGrandTotal());
 bar.classList.toggle('show', onNew && n > 0);
}
function bpCartBase(){
 let box=el('cart');box.innerHTML='';
 if(!cart.size){box.innerHTML='<p class="muted">Usa i menu a tendina qui a sinistra o l\'estrattore da Testo/Foto 📞📷.</p>';}
 cart.forEach((it,key)=>{
 let row=document.createElement('div');
 row.className='cartrow';
 let baseIngsHtml = parseIngredients(it.baseDesc).map(ing=>{
 let isRem = it.removedIngs.includes(ing);
 return `<span class="p-ing-pill" style="${isRem?'background:#fee4e2;color:#b42318;text-decoration:line-through':''}">${esc(ing)}</span>`;
 }).join('');

 /* SOLO CARNE (kebab): nel carrello mostra «SOLO CARNE» (+ eventuali ingredienti rimessi) invece di tutti i «Senza ...» */
 let __soloKeep = null, __soloPlanN = [];
 try{
 let __isSoloMark = function(x){ return /^\+?\s*solo\b/i.test(String(x)); };
 __soloKeep = bpSoloKeepOf({baseName: it.name, mods: (it.removedIngs||[]).map(function(x){ return 'SENZA ' + x; }).concat((it.addedIngs||[]).filter(__isSoloMark).map(function(x){ return '+' + x; }))});
 if(__soloKeep !== null){ __soloPlanN = bpSoloPlan(it.name, []).concat(bpSoloPlanLegacy(it.name, [])).map(ingNorm); }
 }catch(e){ __soloKeep = null; }
 let modsHtml = [
 ...(__soloKeep !== null ? [`<span class="pill" style="font-size:13px;padding:3px 10px;background:#111;color:#fff;font-weight:900">${window.bpKebabIcon?bpKebabIcon():"🥩"} ${esc(bpSoloText(__soloKeep))}</span>`] : []),
 ...it.removedIngs.filter(x=>__soloKeep === null || __soloPlanN.indexOf(ingNorm(x)) < 0).map(x=>`<span class="pill st-annullato" style="font-size:11px;padding:2px 6px">${bpModLabel('🚫 Senza ', esc(x))}</span>`),
 ...it.addedIngs.filter(x=>__soloKeep === null || !/^\+?\s*solo\b/i.test(String(x))).map(x=>`<span class="pill st-pronto" style="font-size:11px;padding:2px 6px">${(window.bpDietIco&&bpDietIco(x))||'➕'} ${esc(x)}</span>`),
 it.itemNote ? `<span class="pill st-prep" style="font-size:11px;padding:2px 6px">📝 ${/^\s*baby\s*$/i.test(String(it.itemNote)) ? "(baby)" : esc(it.itemNote)}</span>` : ''
 ].filter(Boolean).join(' ');

 row.innerHTML=`
 <div>
 <strong>${esc(it.name)}</strong> ${(it.addedIngs||[]).some(x=>/^(impasto\s+)?integrale$/i.test(String(x).trim())) ? bpIntTag(it.size) : `<span class="pill" style="font-size:11px;padding:2px 7px">${esc(it.size)}</span>`}
 <div class="muted">${euro(it.price)} cad. · <strong>${euro(it.price*it.qty)}</strong></div>
 ${baseIngsHtml?`<div class="p-ing-badges" style="margin-top:4px">${baseIngsHtml}</div>`:''}
 ${modsHtml?`<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:5px">${modsHtml}</div>`:''}
 <div class="cart-mods">
 <button type="button" class="cart-mod-btn" data-ing-mod>✏️ Ingredienti (+/- Menu Tendina)</button>
 </div>
 </div>
 <div class="qty">
 <button type="button" data-dec>−</button>
 <strong>${it.qty}</strong>
 <button type="button" data-inc>＋</button>
 </div>`;
 row.querySelector('[data-dec]').onclick=()=>{it.qty--;if(it.qty<=0)cart.delete(key);renderCart();};
 row.querySelector('[data-inc]').onclick=()=>{it.qty++;renderCart();};
 row.querySelector('[data-ing-mod]').onclick=()=>openCartIngModal(key);
 box.appendChild(row);
 });

 let itemsSub = getItemsSubtotal();
 let delivFee = cart.size ? getActiveDeliveryFee() : 0;
 if(!cart.size){ let _xa = el('extraAmountInput'), _xr = el('extraReasonInput'); if(_xa && _xa.value) _xa.value = ''; if(_xr && _xr.value) _xr.value = ''; let _da = el('discountAmountInput'), _dr = el('discountReasonInput'); if(_da && _da.value) _da.value = ''; if(_dr && _dr.value) _dr.value = ''; }
 let extraAmt = cart.size ? getExtraAmount() : 0;
 let discAmt = cart.size ? getDiscountAmount() : 0;
 let promoAmt = cart.size ? bpPD() : 0;
 let grandTotal = cart.size ? Math.round((itemsSub + delivFee + extraAmt - discAmt - promoAmt) * 100) / 100 : 0;

 let subBox = el('subtotalsBox');
 if(subBox){
 if(cart.size && (delivFee > 0 || extraAmt > 0 || discAmt > 0 || promoAmt > 0)){
 subBox.innerHTML = `
 <div class="subtotals-row"><span>Subtotale Prodotti:</span><span>${euro(itemsSub)}</span></div>
 ${delivFee > 0 ? `<div class="subtotals-row"><span>🛵 Supplemento Consegna:</span><span>+ ${euro(delivFee)}</span></div>` : ''}
 ${extraAmt > 0 ? `<div class="subtotals-row"><span>➕ Aggiunta${getExtraReason() ? ' (' + esc(getExtraReason()) + ')' : ''}:</span><span>+ ${euro(extraAmt)}</span></div>` : ''}
 ${discAmt > 0 ? `<div class="subtotals-row"><span>🏷️ Sconto${getDiscountReason() ? ' (' + esc(getDiscountReason()) + ')' : ''}:</span><span>− ${euro(discAmt)}</span></div>` : ''}
 ${promoAmt > 0 && window.bpPromoRowsHtml ? window.bpPromoRowsHtml() : ''}
 `;
 }else{
 subBox.innerHTML = '';
 }
 }

 el('total').textContent = euro(grandTotal);
 updateMobileCartBar();
 updateRestoUI(grandTotal);
}
/* b15: renderCart = before hooks (newest first) + base + after hooks (oldest first) */
function bpCartBefore(f){ (window.bpCartPre = window.bpCartPre || []).push(f); }
function bpCartAfter(f){ (window.bpCartPost = window.bpCartPost || []).push(f); }
function renderCart(){
 var b = (window.bpCartPre || []).slice(), a = (window.bpCartPost || []).slice(), i;
 for(i = b.length - 1; i >= 0; i--) b[i]();
 var r = bpCartBase.apply(this, arguments);
 for(i = 0; i < a.length; i++) a[i]();
 return r;
}

function openCartIngModal(key){
 activeCartKey = key;
 let it = cart.get(key);
 if(!it)return;
 el('cartIngTitle').textContent = `Ingredienti · ${it.name} (${it.size})`;
 tempRemovedIngs = new Set(it.removedIngs||[]);
 tempAddedIngs = new Set(it.addedIngs||[]);
 el('cartExtraPrice').value = String(it.extraPrice || 0);
 el('customExtraInput').value = '';
 renderCartIngModalContent(it);
 el('cartIngModal').classList.remove('hidden');
}

function renderCartIngModalContent(it){
 let baseList = parseIngredients(it.baseDesc);
 let removePool = baseList.length ? baseList : getAllKnownIngredients();
 let remSel = el('modalCartRemoveSelect');
 if(remSel){
 remSel.innerHTML = `<option value="">🚫 Scegli ingrediente da togliere (Senza)...</option>` +
 removePool.map(ing => `<option value="${esc(ing)}">🚫 Senza ${esc(ing)}</option>`).join('');
 }

 let allExtraOptions = getAllKnownIngredients();
 let extSel = el('modalCartExtraSelect');
 if(extSel){
 extSel.innerHTML = `<option value="">➕ Scegli ingrediente extra da aggiungere...</option>` +
 buildExtrasOptionsHtml(it, baseList);
 }

 let chipsBox = el('cartModalModsChips');
 if(chipsBox){
 if(!tempRemovedIngs.size && !tempAddedIngs.size){
 chipsBox.innerHTML = `<span class="muted" style="font-size:12px">Nessuna modifica selezionata.</span>`;
 }else{
 let html = '';
 tempRemovedIngs.forEach(r => {
 html += `<span class="ing-chip senza">🚫 Senza ${esc(r)} <button type="button" data-m-rem="${esc(r)}">×</button></span>`;
 });
 tempAddedIngs.forEach(a => {
 html += `<span class="ing-chip extra">${(window.bpDietIco&&bpDietIco(a))||'➕'} Extra ${esc(a)} <button type="button" data-m-add="${esc(a)}">×</button></span>`;
 });
 chipsBox.innerHTML = html;

 chipsBox.querySelectorAll('[data-m-rem]').forEach(b => {
 b.onclick = () => {
 tempRemovedIngs.delete(b.getAttribute('data-m-rem'));
 renderCartIngModalContent(it);
 };
 });
 chipsBox.querySelectorAll('[data-m-add]').forEach(b => {
 b.onclick = () => {
 tempAddedIngs.delete(b.getAttribute('data-m-add'));
 renderCartIngModalContent(it);
 };
 });
 }
 }
}

function onModalCartRemoveSelect(sel){
 let v = sel.value.trim();
 if(!v) return;
 tempRemovedIngs.add(v);
 sel.value = '';
 let it = cart.get(activeCartKey);
 if(it) renderCartIngModalContent(it);
}

function onModalCartExtraSelect(sel){
 let v = sel.value.trim();
 if(!v) return;
 tempAddedIngs.add(v);
 sel.value = '';
 let it = cart.get(activeCartKey);
 if(it) renderCartIngModalContent(it);
}

function addCustomExtraToCartItem(){
 let v = el('customExtraInput').value.trim();
 if(!v)return;
 tempAddedIngs.add(v);
 el('customExtraInput').value = '';
 let it = cart.get(activeCartKey);
 if(it) renderCartIngModalContent(it);
}

function saveCartIngCustomization(){
 let it = cart.get(activeCartKey);
 if(!it)return;
 it.removedIngs = [...tempRemovedIngs];
 it.addedIngs = [...tempAddedIngs];
 it.extraPrice = Number(el('cartExtraPrice').value || 0);
 it.price = Math.round((it.basePrice + it.extraPrice) * 100) / 100;
 el('cartIngModal').classList.add('hidden');
 renderCart();
}

function doClearCart(){
 cart.clear();
 el('cashGivenInput').value = '';
 renderCart();
 setMsg('orderMsg','Carrello svuotato.','');
}

async function insertOrderItemsForOrder(orderId, items, delivFee, extra, extraReason, disc, discWhy, promoRows){
 let basePayload = items.map(x=>{
 let remUnique = [...new Set(x.removedIngs||[])];
 let addUnique = [...new Set(x.addedIngs||[])];
 let mods = [...remUnique.map(r=>`Senza ${r}`), ...addUnique.map(a=>`+ ${a}`), ...(x.menu?['+ Bibita','+ Patatine']:[]), ...((x.drink && x.drink !== 'Coca') ? ['+ ' + x.drink] : []), ...(x.itemNote ? [(/^\s*baby\s*$/i.test(String(x.itemNote)) ? 'BABY' : 'Nota: ' + String(x.itemNote)).replace(/[(),]/g, ' ').trim()] : [])].join(', ');
 let __dn = (window.bpDN ? window.bpDN(x.name) : x.name);
 let finalName = mods ? `${__dn} (${mods})` : __dn;
 return {
 order_id: orderId,
 product_name: finalName,
 size: x.size,
 quantity: x.qty,
 unit_price: x.price,
 line_total: Math.round(x.price * x.qty * 100) / 100,
 _raw_menu_id: x.menu_id
 };
 });

 if(delivFee > 0){
 basePayload.push({
 order_id: orderId,
 product_name: 'Supplemento Consegna',
 size: 'Servizio',
 quantity: 1,
 unit_price: delivFee,
 line_total: delivFee,
 _raw_menu_id: null
 });
 }

 let _xr = extraRowFor(extra, extraReason);
 if(_xr) basePayload.push({order_id: orderId, ..._xr, _raw_menu_id: null});
 let _dr = discountRowFor(disc, discWhy);
 if(_dr) basePayload.push({order_id: orderId, ..._dr, _raw_menu_id: null});
 (promoRows || []).forEach(function(_pr){ basePayload.push({order_id: orderId, ..._pr, _raw_menu_id: null}); });

 let cleanRows = basePayload.map(({_raw_menu_id, ...rest}) => rest);
 let result = await sb.from('order_items').insert(cleanRows);

 /* b38.483: la base ha rifiutato lo sconto (limite dell'account): l'ordine si salva intero, senza sconto, e il totale si corregge */
 if(result.error && /DISC_LIMIT/.test(result.error.message || '')){
 let keep = cleanRows.filter(x => !(Number(x.line_total) < 0));
 result = await sb.from('order_items').insert(keep);
 if(!result.error){
 let full = Math.round(keep.reduce((s, x) => s + Number(x.line_total || 0), 0) * 100) / 100;
 let up = await sb.from('orders').update({total: full}).eq('id', orderId);
 if(up.error) bpWarn(up.error);
 setTimeout(() => { alert(bpL('Sconto oltre il tuo limite: ordine #' + orderId + ' salvato SENZA sconto, totale ' + euro(full) + '. Per lo sconto chiedi al responsabile.', 'الخصم أكبر من المسموح لك: أوردر #' + orderId + ' اتحفظ من غير خصم، والإجمالي ' + euro(full) + '. لو لازم خصم كلّم المدير.')); }, 300);
 return result;
 }
 }

 if(result.error){
 let rowsWithMenuId = basePayload.map(({_raw_menu_id, ...rest}) => ({...rest, menu_id: _raw_menu_id}));
 result = await sb.from('order_items').insert(rowsWithMenuId);
 }

 if(result.error){
 let rowsWithNullFk = basePayload.map(({_raw_menu_id, ...rest}) => ({...rest, menu_item_id: null}));
 result = await sb.from('order_items').insert(rowsWithNullFk);
 }
 return result;
}

/* ===== Data effettiva per cassa/storico/report: giorno della prenotazione se pre-ordine, altrimenti data di creazione ===== */
function bpEffTs(o){ return (o && o.is_scheduled && o.scheduled_at) ? o.scheduled_at : (o ? o.created_at : null); }
async function bpOrdersInRange(cols, colsFallback, s, e, opts){
  opts = opts || {};
  var S = s.toISOString(), E = e.toISOString();
  function build(withSched){
    var q = sb.from('orders').select(withSched ? cols : colsFallback);
    q = withSched
      ? q.or('and(is_scheduled.eq.false,created_at.gte.' + S + ',created_at.lt.' + E + '),and(is_scheduled.eq.true,scheduled_at.gte.' + S + ',scheduled_at.lt.' + E + ')')
      : q.gte('created_at', S).lt('created_at', E);
    q = q.order('created_at', {ascending: !!opts.asc});
    return opts.range ? q.range(opts.range[0], opts.range[1]) : q.limit(opts.limit || 1000);
  }
  var r = await build(true);
  if(r.error){ bpWarn(r.error); r = await build(false); }
  if(r.data){ r.data = r.data.slice().sort(function(a, b){ var d = new Date(bpEffTs(a)) - new Date(bpEffTs(b)); return opts.asc ? d : -d; }); }
  return r;
}
/* ===== Pre-ordine (prenotazione per giorni futuri) ===== */
function bpPad2(n){ return String(n).padStart(2,'0'); }
function bpReadSchedule(){
  var chk=el('orderIsScheduled'), dEl=el('orderScheduledDate'), tEl=el('orderScheduledTime');
  if(!(chk && chk.checked)) return {on:false, at:null, error:null};
  var d=dEl?dEl.value:'', t='';
  try{ var __sel=getSelectedDeliveryTime(); if(/^\d{1,2}:\d{2}$/.test(__sel)) t=__sel; }catch(e){}
  if(!t && tEl) t=tEl.value||'';
  if(t.length===4) t='0'+t;
  if(!d) return {on:true, at:null, error:'Pre-ordine: scegli la data nel selettore orario (📅 تاريخ الاستلام).'};
  if(!t) return {on:true, at:null, error:'Pre-ordine: scegli un orario preciso, non "Prima possibile" (اختر وقتاً محدداً).'};
  var dt=new Date(d+'T'+t);
  if(isNaN(dt.getTime())) return {on:true, at:null, error:'Data o ora del pre-ordine non valide.'};
  return {on:true, at:dt.toISOString(), error:null};
}
function bpResetSchedule(){
  var c=el('orderIsScheduled'), d=el('orderScheduledDate'), t=el('orderScheduledTime'), pd=el('pkScheduledDate'), pc=el('pkIsPreOrder');
  if(c) c.checked=false; if(d) d.value=''; if(t) t.value=''; if(pd) pd.value=''; if(pc) pc.checked=false;
}
function bpFillSchedule(o){
  bpResetSchedule();
  if(!(o && o.is_scheduled && o.scheduled_at)) return;
  var dt=new Date(o.scheduled_at); if(isNaN(dt.getTime())) return;
  var c=el('orderIsScheduled'), d=el('orderScheduledDate'), t=el('orderScheduledTime');
  if(c) c.checked=true;
  if(d) d.value=dt.getFullYear()+'-'+bpPad2(dt.getMonth()+1)+'-'+bpPad2(dt.getDate());
  if(t) t.value=bpPad2(dt.getHours())+':'+bpPad2(dt.getMinutes());
}
async function bpSaveScheduleOnEdit(id, sch){
  try{
    var oldO=orders.find(function(x){ return x.id===id; });
    var had=!!(oldO && (oldO.is_scheduled || oldO.scheduled_at));
    if(!sch.on && !had) return;
    var r=await sb.from('orders').update(sch.on ? {is_scheduled:true, scheduled_at:sch.at} : {is_scheduled:false, scheduled_at:null}).eq('id', id);
    if(r.error){ bpWarn(r.error); alert('Prenotazione non salvata: '+r.error.message+' (esegui lo SQL delle colonne is_scheduled / scheduled_at in Supabase)'); }
  }catch(e){ bpWarn(e); }
}
async function _doSaveOrderCore(){
 if(!cart.size){setMsg('orderMsg','Aggiungi almeno un prodotto.','error');return;}
 if(!bpCheckCreditOrder()) return;
 if(el('type').value==='Consegna'&&!el('address').value.trim()){setMsg('orderMsg','Inserisci l’indirizzo di consegna.','error');return;}
 let items=[...cart.values()];
 let delivFee = getActiveDeliveryFee();
 let extraAmt = getExtraAmount(), extraWhy = getExtraReason();
 try{ if(window.bpPromoEnsure) await window.bpPromoEnsure(); }catch(__e){}
 let total = getGrandTotal();

 el('saveOrder').disabled=true;
 let {data:userData}=await sb.auth.getUser();

 let selectedTime = getSelectedDeliveryTime();
 let __sch = bpReadSchedule();
 if(__sch.error){ setMsg('orderMsg', __sch.error, 'error'); el('saveOrder').disabled=false; return; }
 if(__sch.on && __sch.at){ let __sd = new Date(__sch.at); selectedTime = bpPad2(__sd.getHours()) + ':' + bpPad2(__sd.getMinutes()); }
 let cashTag = bpCashTagFor(total);
 let userNotes = el('notes').value.trim();
 try{ /* b38.338: رقم من غير اسم = يتكتب في الملاحظات (للرجوع للزبون) ومش بيدخل دليل العملاء */
  let __n0 = String(el('customer').value || '').trim().toLowerCase(), __p0 = String(el('phone').value || '').trim(), __pd = __p0.replace(/\D+/g, '');
  if(__pd.length >= 7 && (!__n0 || __n0 === 'cliente' || __n0 === 'cliente al banco') && userNotes.replace(/\D+/g, '').indexOf(__pd.slice(-9)) < 0) userNotes = (userNotes ? userNotes + ' ' : '') + '📞 ' + __p0;
 }catch(e){ bpWarn(e); }
 let combinedNotes = `[⏰ ${selectedTime}]` + (cashTag ? ` ${cashTag}` : '') + (userNotes ? ` ${userNotes}` : '') + ((editingOrderId != null && window.__bpEditPaidId == editingOrderId) ? ' [✅ PAGATO]' : '');

 let custNameVal = el('customer').value.trim();
 let phoneVal = el('phone').value.trim();
 let addrVal = (el('type').value==='Consegna' || editingOrderId) ? el('address').value.trim() : '';

 upsertCustomerProfile(custNameVal, phoneVal, addrVal, !editingOrderId);
 saveCustomerDirectoryToStorage();

 if(editingOrderId){
 let targetId = editingOrderId; let __oldOrd = (orders.find(function(x){ return x.id === targetId; }) || null);
 if(window.__bpRpc !== false){
 try{
 const __rows = items.map(function(x){
 let __m = [...new Set(x.removedIngs||[])].map(function(r){ return bpModLabel('Senza ', r); }).concat([...new Set(x.addedIngs||[])].map(function(a){ return bpModLabel('+ ', a); })).concat(x.menu?['+ Bibita','+ Patatine']:[]).concat((x.drink && x.drink !== 'Coca') ? ['+ ' + x.drink] : []).concat(x.itemNote ? [(/^\s*baby\s*$/i.test(String(x.itemNote)) ? 'BABY' : 'Nota: ' + String(x.itemNote)).replace(/[(),]/g, ' ').trim()] : []).join(', ');
 return {product_name: __m ? (window.bpDN ? window.bpDN(x.name) : x.name) + ' (' + __m + ')' : (window.bpDN ? window.bpDN(x.name) : x.name), size: x.size, quantity: x.qty, unit_price: x.price, line_total: Math.round(x.price * x.qty * 100) / 100};
 });
 if(delivFee > 0) __rows.push({product_name: 'Supplemento Consegna', size: 'Servizio', quantity: 1, unit_price: delivFee, line_total: delivFee});
 { const __x = extraRowFor(extraAmt, extraWhy); if(__x) __rows.push(__x); }
 { const __d = discountRowFor(getDiscountAmount(), getDiscountReason()); if(__d) __rows.push(__d); }
 bpPR().forEach(function(__p){ __rows.push(__p); });
 const tblNoUpdate = el('type').value==='Tavolo' ? (el('tableNo')?el('tableNo').value:'') : '';
 const __r = await sb.rpc('update_order_with_items', {p_order_id: targetId,
 p_order: {customer_name: custNameVal, phone: phoneVal, order_type: bpTypeToSave(), address: addrVal, table_no: tblNoUpdate || null, payment_method: el('payment').value, notes: combinedNotes, total: total},
 p_items: __rows});
 if(!__r.error){
 if(window.bpPromoMetaSave) window.bpPromoMetaSave(targetId, window.bpPromoMetaOf ? window.bpPromoMetaOf() : null);
 await bpSaveScheduleOnEdit(targetId, __sch);
 el('saveOrder').disabled = false; playOrderChime(false); cancelEditOrderMode();
 setMsg('orderMsg', `✅ Ordine #${targetId} aggiornato in un'unica transazione (⏰ ${selectedTime} · Totale ${euro(total)})!`, 'success');
 await loadOrders(); switchTab('orders'); return;
 }
 if(/Could not find the function|PGRST202|42883/.test(JSON.stringify(__r.error))) window.__bpRpc = false;
 }catch(__e){ bpWarn(__e); }
 }
 let tblNoVal2 = el('type').value==='Tavolo' ? (el('tableNo')?el('tableNo').value:'') : '';
 let {error: updErr} = await sb.from('orders').update({
 customer_name: custNameVal,
 phone: phoneVal,
 order_type: bpTypeToSave(),
 address: addrVal,
 table_no: tblNoVal2 || null,
 payment_method: el('payment').value,
 notes: combinedNotes,
 total
 }).eq('id', targetId);

 if(updErr){
 setMsg('orderMsg', 'Errore aggiornamento ordine: ' + updErr.message, 'error');
 el('saveOrder').disabled = false;
 return;
 }
 await bpSaveScheduleOnEdit(targetId, __sch);

 let {data: oldRows} = await sb.from('order_items').select('id').eq('order_id', targetId);
 let __promoRows = bpPR(); let __promoMeta = (window.bpPromoMetaOf ? window.bpPromoMetaOf() : null);
 let insRes = await insertOrderItemsForOrder(targetId, items, delivFee, extraAmt, extraWhy, getDiscountAmount(), getDiscountReason(), __promoRows);
 if(!insRes.error && window.bpPromoMetaSave) window.bpPromoMetaSave(targetId, __promoMeta);
 if(!insRes.error && oldRows && oldRows.length){
 let __oldIds = oldRows.map(function(r){return r.id;});
 let __del = await sb.from('order_items').delete().in('id', __oldIds);
 if(__del.error){
 let __all = await sb.from('order_items').select('id').eq('order_id', targetId);
 let __newIds = ((__all.data) || []).map(function(r){return r.id;}).filter(function(id){ return __oldIds.indexOf(id) < 0; });
 if(__newIds.length) await sb.from('order_items').delete().in('id', __newIds);
 insRes = {error: __del.error};
 }
 }

 el('saveOrder').disabled = false;
 if(insRes.error){
 if(__oldOrd){ await sb.from('orders').update({customer_name:__oldOrd.customer_name, phone:__oldOrd.phone, order_type:__oldOrd.order_type, address:__oldOrd.address, payment_method:__oldOrd.payment_method, notes:__oldOrd.notes, total:__oldOrd.total}).eq('id', targetId); }
 setMsg('orderMsg', "Errore negli articoli: modifica annullata, l'ordine è rimasto com'era. " + insRes.error.message, 'error');
 }else{
 playOrderChime(false);
 cancelEditOrderMode();
 setMsg('orderMsg', `✅ Ordine #${targetId} modificato e aggiornato con successo (⏰ ${selectedTime} · Totale ${euro(total)})!`, 'success');
 await loadOrders();
 switchTab('orders');
 }
 return;
 }

 let tblNoVal = el('type').value==='Tavolo' ? (el('tableNo')?el('tableNo').value:'') : '';
 let {data:ord,error}=await sb.from('orders').insert({
 customer_name: custNameVal,
 phone: phoneVal,
 order_type:el('type').value,
 address: addrVal,
 table_no: tblNoVal || null,
 payment_method:el('payment').value,
 status:'Nuovo',
 notes:combinedNotes,
 total,
 created_by:userData?.user?.id||null,
 ...(window.__bpOrderTs ? {created_at: window.__bpOrderTs} : {}),
 ...(__sch.on ? {is_scheduled: true, scheduled_at: __sch.at} : {}),
 }).select().single();

 if(error){setMsg('orderMsg','Errore: '+error.message,'error');el('saveOrder').disabled=false;return;}
 knownOrderIds.add(ord.id); window.__lastSavedOrderId = ord.id;

 let result = await insertOrderItemsForOrder(ord.id, items, delivFee, extraAmt, extraWhy, getDiscountAmount(), getDiscountReason(), bpPR());
 if(!result.error && window.bpPromoMetaSave) window.bpPromoMetaSave(ord.id, window.bpPromoMetaOf ? window.bpPromoMetaOf() : null);

 if(result.error){
 setMsg('orderMsg','Ordine creato ma errore negli articoli: '+result.error.message,'error');
 }else{
 playOrderChime(false);
 setMsg('orderMsg','✅ Ordine #'+ord.id+' salvato (⏰ '+selectedTime+' · Totale '+euro(total)+')!','success');
 bpResetSchedule();
 cart.clear();
 el('cashGivenInput').value = '';
 el('customerLastOrderBanner').classList.add('hidden');
 el('imagePreviewBar').classList.add('hidden');
 renderCart();
 ['customer','phone','address','notes','voiceSmartInput'].forEach(id=>{if(el(id))el(id).value='';});
 el('deliveryHour').value = 'Prima possibile';
 onTimeHourChange();
 el('voiceTranscriptBar').classList.add('hidden');
 await loadOrders();
 }
 el('saveOrder').disabled=false;
}

/* b23: doSaveOrder = punto d'ingresso + livelli ordinati (bpAddSaveLayer: 10 offline, 20 ordine di ieri (v38), 30 pulizia box (v39), 40 articoli non disponibili,
   50 ingredienti esauriti, 60 prenotazioni tavoli, 70 schermata di conferma, 80 tavolo occupato (Ops), 90 cliente senza dati) sopra bpDoSaveOrderBase.
   Un livello e' async function(next): chiama `await next()` (una sola volta) per passare al livello piu' interno, oppure ritorna senza chiamarlo.
   Esecuzione dal valore `at` piu' alto (esterno) al piu' basso, poi la base. Nessun chiamante passa argomenti a doSaveOrder. */
var bpSaveLayers = [];
function bpAddSaveLayer(at, fn){
 var i = 0; while(i < bpSaveLayers.length && bpSaveLayers[i].at <= at) i++;
 bpSaveLayers.splice(i, 0, {at: at, fn: fn});
}
function bpSaveRun(){
 var ls = bpSaveLayers.slice().reverse(), k = 0;
 function next(){
  if(k < ls.length){ var l = ls[k++]; return l.fn(next); }
  return bpDoSaveOrderBase();
 }
 return next();
}
/* base = _doSaveOrderCore + anti doppio salvataggio + id salvato (ex patch v24-a) */
var __saveInFlight = false;
window.__lastSavedOrderId = null;
async function bpDoSaveOrderBase(){
 if(__saveInFlight) return null;
 __saveInFlight = true;
 var wasEdit = editingOrderId;
 window.__lastSavedOrderId = null;
 try{ await _doSaveOrderCore(); }
 finally{ __saveInFlight = false; }
 if(wasEdit) return (editingOrderId == null) ? wasEdit : null;
 return (cart.size === 0 && window.__lastSavedOrderId) ? window.__lastSavedOrderId : null;
}
async function doSaveOrder(){ return bpSaveRun(); }

/* Avviso ordine duplicato (ex patch v31): true = si puo' salvare, false = utente ha annullato */
function bpCheckCreditOrder(){
 try{
  var p = el('payment'); if(!p || p.value !== 'Da pagare') return true;
  var n = String(el('customer').value || '').trim(), ph = String(el('phone').value || '').replace(/\D+/g, '');
  if(n.length < 2 || ph.length < 6){ setMsg('orderMsg', '🕓 «Da pagare» richiede nome e numero di telefono del cliente.', 'error'); return false; }
 }catch(e){}
 return true;
}
function bpConfirmDuplicateOrder(){
 if(!bpCheckCreditOrder()) return false;
 try{ if(window.bpCdFlowOk && window.bpCdFlowOk(el('phone').value)) return true; }catch(e){} /* b38.209: مسودة مكالمة = مكالمة مستقلة */
 var phoneInput = el('phone');
 var custInput = el('customer');
 if(!phoneInput || !custInput) return true;

 var curPhone = String(phoneInput.value || '').trim().replace(/\D+/g,'');
 var curName = String(custInput.value || '').trim().toLowerCase();

 if(curPhone.length >= 6 && typeof orders !== 'undefined' && orders.length){
 // البحث في الأوردات المفتوحة خلال آخر 45 دقيقة
 var now = Date.now();
 var duplicateFound = orders.find(function(o){
 var st = normStatus(o.status);
 if(['Completato','Annullato'].includes(st)) return false;
 var oPhone = String(o.phone || '').trim().replace(/\D+/g,'');
 var oName = String(o.customer_name || '').trim().toLowerCase();
 
 var timeDiffMinutes = (now - new Date(o.created_at).getTime()) / 60000;
 if(timeDiffMinutes > 45) return false; // تجاوز 45 دقيقة يعتبر طلباً جديداً طبيعياً

 if(curPhone && oPhone && curPhone === oPhone) return true;
 if(curName && oName && curName.length >= 3 && oName === curName) return true;
 return false;
 });

 if(duplicateFound){
 var parsedTime = splitTimeAndNotes(duplicateFound.notes).time;
 var confirmMsg = `⚠️ Attenzione: il cliente "${duplicateFound.customer_name || 'questo cliente'}" ha già un ordine aperto #${duplicateFound.id} (registrato poco fa, orario ${parsedTime}, totale ${euro(duplicateFound.total)}).\n\nVuoi davvero salvare questo ordine duplicato?`;
 if(!confirm(confirmMsg)){
 setMsg('orderMsg', `❌ Salvataggio annullato per evitare il duplicato (ordine #${duplicateFound.id})`, 'error');
 return false;
 }
 }
 }

 return true;
}

