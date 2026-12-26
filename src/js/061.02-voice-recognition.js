/* ===== bp-v85-voice ===== */
try{
(function(){
 if(window.__bpVoice85) return; window.__bpVoice85 = 1;
 var Native = window.SpeechRecognition || window.webkitSpeechRecognition || null;
 var UA = navigator.userAgent || '';
 var isIOS = /iPhone|iPad|iPod/i.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
 var standalone = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
 var nativeOK = !!Native && !(isIOS && standalone); /* آيفون: التطبيق المثبّت على الشاشة الرئيسية ما بيدعمش التعرف الصوتي */
 var canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
 function key(){ try{ return ((document.getElementById('geminiApiKey') || {}).value || localStorage.getItem('bp_gemini_key') || '').trim(); }catch(e){ return ''; } }
 function lang(){ try{ return bpVoiceLang(); }catch(e){ return 'ar-EG'; } }
 function isAr(){ return lang().indexOf('ar') === 0; }
 function vib(n){ try{ if(navigator.vibrate) navigator.vibrate(n); }catch(e){} }
 function esc2(s){ return String(s).replace(/[&<>]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;'}[c]; }); }
 function digits(t){ return String(t || '').replace(/[٠-٩]/g, function(d){ return String(d.charCodeAt(0) - 1632); }).replace(/[۰-۹]/g, function(d){ return String(d.charCodeAt(0) - 1776); }); }
 function nrm(s){
 s = String(s || '').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
 try{ s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }catch(e){}
 return s.replace(/[^a-z0-9\u0600-\u06ff\s]/g, ' ').replace(/\s+/g, ' ').trim();
 }

 /* ---------- مفردات المنيو لاختيار أفضل بديل ---------- */
 var VC = {t: 0, set: null};
 function vocab(){
 if(VC.set && Date.now() - VC.t < 15000) return VC.set;
 var s = {};
 function add(x){ nrm(x).split(' ').forEach(function(w){ if(w.length > 2) s[w] = 1; }); }
 try{ (allMenu || []).forEach(function(p){ add(p.name); add(p.description); add(p.category); }); }catch(e){}
 try{ getAllKnownIngredients().forEach(add); }catch(e){}
 try{ Object.keys(AR_ALIAS || {}).forEach(add); }catch(e){}
 ['senza', 'con', 'più', 'extra', 'maxi', 'normale', 'consegna', 'asporto', 'contanti', 'carta', 'بدون', 'زياده', 'مع', 'ماكسي', 'توصيل', 'استلام', 'كاش'].forEach(add);
 VC.set = s; VC.t = Date.now(); return s;
 }
 function pickAlts(res){
 var alts = []; for(var j = 0; j < res.length; j++) alts.push({transcript: digits(String(res[j].transcript || '').trim()), confidence: res[j].confidence || 0});
 if(alts.length < 2) return alts;
 var V = vocab(), bi = 0, bs = -1;
 alts.forEach(function(a, i){
 var sc = 0; nrm(a.transcript).split(' ').forEach(function(w){ if(V[w]) sc++; });
 sc += a.confidence * 0.8 - i * 0.02;
  try{ if(window.bpvAltBonus) sc += window.bpvAltBonus(a.transcript); }catch(e){} /* una voce del menu / tavolo / banco riconosciuti fanno vincere l'alternativa */
 if(sc > bs){ bs = sc; bi = i; }
 });
 if(bi) alts.unshift(alts.splice(bi, 1)[0]);
 return alts;
 }
 function mkRes(alts, fin){ var r = alts.slice(); r.isFinal = fin; r.item = function(i){ return this[i]; }; return r; }
 function mkEvt(list, idx){ list.item = function(i){ return this[i]; }; return {resultIndex: idx, results: list}; }

 /* ---------- أوامر الإنهاء الصوتية (للإملاء المستمر فقط) ---------- */
 var STOP_RX = [/(?:^|\s)(fine ordine|basta così|basta cosi|è tutto|e tutto|invia ordine|chiudi ordine)\s*$/i, /(?:^|\s)(خلاص|تمام كده|كده تمام|ده كل حاجه|ده كل حاجة|ابعت الاوردر|ابعت الأوردر|ابعت)\s*$/];
 function stripStop(t){
 var n = String(t || '');
 for(var i = 0; i < STOP_RX.length; i++){ var m = n.match(STOP_RX[i]); if(m){ return {text: n.slice(0, m.index).trim(), hit: true}; } }
 return {text: n, hit: false};
 }

 /* ---------- الكبسولة ---------- */
 var UI = {el: null, hideT: 0, talkT: 0};
 function ui(){
 if(UI.el) return UI.el;
 var d = document.createElement('div'); d.id = 'bpVc'; d.className = 'no-print'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite');
 d.innerHTML = '<div class="orb"><i></i><i></i><i></i><i></i></div><div class="tx"><span class="st"></span><div class="lv" dir="auto"></div></div><button type="button" class="lg"></button><button type="button" class="mn" aria-label="Riduci" title="Riduci">▾</button><button type="button" class="stop" aria-label="Stop">■</button>';
 document.body.appendChild(d); UI.el = d;
 d.querySelector('.stop').onclick = function(){ if(CUR) CUR.stop(); };
 d.querySelector('.lg').onclick = function(){ if(CUR) CUR._switchLang(); };
 /* b38.279 · riduci a pallino trascinabile: la dettatura continua, lo schermo resta libero */
 try{ if(localStorage.getItem('bp_vc_mini') === '1') d.classList.add('mini'); var sp = JSON.parse(localStorage.getItem('bp_vc_pos') || 'null'); if(sp){ d.style.setProperty('--vcl', sp.l + 'px'); d.style.setProperty('--vcr', 'auto'); d.style.setProperty('--vct', sp.t + 'px'); } }catch(e){}
 d.querySelector('.mn').onclick = function(){ d.classList.add('mini'); try{ localStorage.setItem('bp_vc_mini', '1'); }catch(e){} };
 var drag = null;
 d.addEventListener('pointerdown', function(e){ if(!d.classList.contains('mini')) return; var r = d.getBoundingClientRect(); drag = {x: e.clientX, y: e.clientY, l: r.left, t: r.top, moved: false}; try{ d.setPointerCapture(e.pointerId); }catch(x){} });
 d.addEventListener('pointermove', function(e){ if(!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if(!drag.moved && Math.abs(dx) + Math.abs(dy) < 8) return; drag.moved = true;
  var l = Math.max(4, Math.min(innerWidth - 60, drag.l + dx)), t = Math.max(4, Math.min(innerHeight - 60, drag.t + dy)); d.style.setProperty('--vcl', l + 'px'); d.style.setProperty('--vcr', 'auto'); d.style.setProperty('--vct', t + 'px'); drag.l2 = l; drag.t2 = t; });
 d.addEventListener('pointerup', function(){ if(!drag) return; var m = drag.moved; if(m){ try{ localStorage.setItem('bp_vc_pos', JSON.stringify({l: drag.l2, t: drag.t2})); }catch(e){} } else { d.classList.remove('mini'); try{ localStorage.setItem('bp_vc_mini', '0'); }catch(e){} } drag = null; });
 return d;
 }
 UI.show = function(){ clearTimeout(UI.hideT); var d = ui(); d.classList.remove('proc', 'err', 'talk'); d.classList.add('on'); UI.lang(); UI.set('start', ''); };
 UI.hide = function(delay){ clearTimeout(UI.hideT); UI.hideT = setTimeout(function(){ if(UI.el) UI.el.classList.remove('on', 'talk', 'proc', 'err'); }, delay == null ? 350 : delay); };
 UI.lang = function(){ var d = ui(); d.querySelector('.lg').textContent = isAr() ? '🇪🇬 عربي' : '🇮🇹 Italiano'; };
 UI.talk = function(){ var d = ui(); d.classList.add('talk'); clearTimeout(UI.talkT); UI.talkT = setTimeout(function(){ d.classList.remove('talk'); }, 900); };
 UI.level = function(v){ var d = ui(); d.style.setProperty('--lv', String(Math.max(0.1, Math.min(1, v)))); if(v > 0.22) d.classList.add('talk'); else d.classList.remove('talk'); };
 var ST = {
 start: ['جاري التشغيل… · Avvio…', ''], listen: ['🎙️ تحدّث الآن · Parla ora', ''], proc: ['⏳ جاري التفريغ · Trascrizione…', 'proc']
 };
 UI.set = function(state, text, interim){
 var d = ui(), st = d.querySelector('.st'), lv = d.querySelector('.lv'), s = ST[state] || ST.listen;
 d.classList.toggle('proc', state === 'proc'); d.classList.remove('err');
 st.textContent = s[0];
 var t = (text || '').trim(), i = (interim || '').trim();
 if(!t && !i){
 lv.innerHTML = '<span class="h">' + (isAr() ? 'مثال: اتنين مارجريتا بدون بصل، وواحد كباب' : 'Es.: due margherita senza cipolla, un kebab') + '</span>';
 }else{
 var all = (t + ' ' + i).trim(); if(all.length > 2000) { var cut = all.length - 2000; t = t.slice(Math.max(0, cut)); if(cut > t.length) { i = i.slice(cut - t.length); } }
 lv.innerHTML = esc2(t) + (i ? ' <span class="i">' + esc2(i) + '</span>' : ''); try{ lv.scrollTop = lv.scrollHeight; }catch(e){}
 }
 };
 UI.note = function(msg, hideAfter){
 var d = ui(); d.classList.add('on', 'err'); d.classList.remove('talk', 'proc');
 d.querySelector('.st').textContent = '⚠️'; d.querySelector('.lv').textContent = msg; UI.lang();
 UI.hide(hideAfter || 3200);
 };
 var MSG = {
 'not-allowed': 'الميكروفون مرفوض — فعّله من إعدادات المتصفح · Microfono negato: abilitalo nelle impostazioni',
 'service-not-allowed': 'التعرف الصوتي مش متاح هنا — استخدم ميكروفون الكيبورد · Non disponibile qui: usa il microfono della tastiera',
 'audio-capture': 'الميكروفون مشغول أو مش موجود · Microfono occupato o assente',
 'network': 'محتاج إنترنت للتعرف الصوتي · Serve la connessione internet',
 'no-speech': 'ما سمعتش صوت · Non ho sentito nulla',
 'language-not-supported': 'اللغة دي مش مدعومة على الجهاز · Lingua non supportata'
 };

 /* ---------- Wake Lock ---------- */
 var WL = null;
 function wlOn(){ try{ if(navigator.wakeLock && !WL) navigator.wakeLock.request('screen').then(function(l){ WL = l; l.addEventListener('release', function(){ WL = null; }); }).catch(function(){}); }catch(e){} }
 function wlOff(){ try{ if(WL){ WL.release(); WL = null; } }catch(e){} }

 var CUR = null;

 /* ============ المحرك الأساسي: غلاف فوق SpeechRecognition ============ */
 function Base(){
 this.lang = lang(); this.continuous = false; this.interimResults = false; this.maxAlternatives = 1;
 this.onstart = this.onresult = this.onerror = this.onend = this.onspeechstart = this.onaudiostart = this.onnomatch = null;
 this._L = {}; this._s = {active: false};
 }
 Base.prototype.addEventListener = function(n, f){ (this._L[n] = this._L[n] || []).push(f); };
 Base.prototype.removeEventListener = function(n, f){ this._L[n] = (this._L[n] || []).filter(function(x){ return x !== f; }); };
 Base.prototype._emit = function(n, ev){
 ev = ev || {}; ev.type = n; ev.target = this;
 try{ if(typeof this['on' + n] === 'function') this['on' + n](ev); }catch(e){ console.warn('[bp-voice]', n, e); }
 (this._L[n] || []).forEach(function(f){ try{ f.call(this, ev); }catch(e){} }, this);
 };
 Base.prototype._compose = function(interimAlts){
 var s = this._s, list = s.fin.slice(), idx = s.fin.length;
 if(interimAlts && interimAlts.length && this.interimResults) list.push(mkRes(interimAlts, false));
 return mkEvt(list, idx);
 };
 Base.prototype._text = function(){
 return this._s.fin.map(function(r){ return r[0].transcript; }).join(' ').trim();
 };
 Base.prototype._pushFinal = function(alts){
 var s = this._s; if(!alts.length || !alts[0].transcript) return;
 var stopHit = false;
 if(this.continuous){ var sp = stripStop(alts[0].transcript); if(sp.hit){ stopHit = true; alts[0].transcript = sp.text; } }
 if(alts[0].transcript){
 s.fin.push(mkRes(alts, true));
 var e = mkEvt(s.fin.slice(), s.fin.length - 1); this._emit('result', e);
 vib(8);
 }
 UI.set('listen', this._text(), '');
 if(stopHit){ UI.note(isAr() ? '✅ تمام — بنبعت الأوردر' : '✅ Ok — invio', 1200); var me = this; setTimeout(function(){ me.stop(); }, 150); }
 };
 Base.prototype._switchLang = function(){
 try{ bpVoiceToggle(); }catch(e){}
 this.lang = lang(); UI.lang();
 var s = this._s; if(!s.active) return;
 UI.set('start', this._text(), ''); s.switching = true;
 try{ if(s.native) s.native.abort(); }catch(e){}
 if(this._abortGem) this._abortGem();
 };
 Base.prototype._finish = function(){
 var s = this._s; if(!s.active) return; s.active = false;
 clearTimeout(s.wd); clearTimeout(s.fs); clearTimeout(s.sil);
 if(CUR === this) CUR = null;
 wlOff(); UI.hide(); vib(6);
 this._emit('end');
 };

 /* ---------- النسخة الأصلية (أندرويد / سفاري) ---------- */
 function NativeRec(){ Base.call(this); }
 NativeRec.prototype = Object.create(Base.prototype); NativeRec.prototype.constructor = NativeRec;
 NativeRec.prototype.start = function(){
 var s = this._s; if(s.active) throw new Error('InvalidStateError: already started');
 if(CUR && CUR !== this){ try{ CUR.abort(); }catch(e){} }
 CUR = this; s.active = true; s.stopping = false; s.fatal = false; s.fin = []; s.cur = null; s.started = false; s.fast = 0; s.tries = 0; s.heard = false;
 s.grace = Math.max(0, Number(this.bpSilenceMs) || 0); s.t00 = Date.now(); clearTimeout(s.sil); /* b38.10: pausa breve tra i prodotti = il microfono resta aperto; chiude dopo bpSilenceMs di silenzio */
 UI.show(); wlOn(); this._spawn();
 /* b38.309: il microfono NON resta aperto all'infinito: nessuna parola per 25 s (o 3 minuti in tutto) = si chiude da solo (modalita' continua: prima restava acceso finche' non si premeva Stop) */
 var selfI = this; s.lastAct = Date.now(); clearInterval(s.idle);
 s.idle = setInterval(function(){
  if(!s.active){ clearInterval(s.idle); return; }
  var now = Date.now();
  if(!s.stopping && (now - (s.lastAct || s.t00) > 25000 || now - s.t00 > 180000)){ clearInterval(s.idle); try{ UI.note(isAr() ? '🎤 المايك اتقفل (مفيش كلام)' : '🎤 Microfono chiuso (silenzio)', 2200); }catch(e){} selfI.stop(); }
 }, 2000);
 };
 NativeRec.prototype._spawn = function(){
 var self = this, s = this._s, r;
 try{ r = new Native(); }catch(e){ s.fatal = true; this._err('service-not-allowed'); return this._finish(); }
 s.native = r; s.t0 = Date.now(); s.cur = null; s.switching = false;
 r.lang = this.lang; r.interimResults = true; r.continuous = false; r.maxAlternatives = Math.max(5, this.maxAlternatives || 1);
 r.onstart = function(){ if(!s.started){ s.started = true; self._emit('start'); } clearTimeout(s.wd); UI.set('listen', self._text(), ''); };
 r.onaudiostart = function(){ self._emit('audiostart'); };
 r.onspeechstart = function(){ s.heard = true; s.lastAct = Date.now(); UI.talk(); self._emit('speechstart'); };
 r.onnomatch = function(){ self._emit('nomatch'); };
 r.onresult = function(e){
 s.heard = true; s.lastAct = Date.now(); UI.talk();
 if(s.grace){ clearTimeout(s.sil);
  /* b38.309: se la frase finisce a meta' («una pizza kebab solo», «due», «senza», «poco»...) il microfono aspetta di piu' prima di chiudere */
  var lt = ''; try{ var lr = e.results[e.results.length - 1]; lt = String(lr[0].transcript || ''); }catch(_e){}
  var more = /(?:^|\s)(?:un|una|uno|due|tre|quattro|cinque|sei|e|ed|con|senza|solo|pi[uù]|poco|poca|doppio|doppia|ben|a|di|il|la|per|al|da|che|i|le|ho|\d+)\s*$/i.test(lt.trim()) ? 1800 : 0; if(/(?:^|\s)(?:senza|con|poco|poca|doppio|doppia|pi[uù]|extra|molto|molta|met[aà]|mezza|a\s+parte\s+l[ao]|aggiungi|togli)\s*$/i.test(lt.trim())) more = 3400; /* b38.531: «margherita maxi poco…» il cassiere ci pensa: 5 secondi */
  s.sil = setTimeout(function(){ if(s.active && !s.stopping) self.stop(); }, s.grace + more); }
 var parts = [], res = e.results, last = res[res.length - 1], fin = !!last.isFinal, alts;
 if(res.length > 1){ var t = ''; for(var i = 0; i < res.length; i++){ t += pickAlts(res[i])[0].transcript + ' '; } alts = pickAlts(last); alts[0] = {transcript: t.trim(), confidence: alts[0] ? alts[0].confidence : 0}; }
 else alts = pickAlts(last);
 if(fin){ s.cur = null; self._pushFinal(alts); }
 else{ s.cur = alts; UI.set('listen', self._text(), alts[0] ? alts[0].transcript : ''); if(self.interimResults) self._emit('result', self._compose(alts)); }
 };
 r.onerror = function(e){
 var er = e && e.error;
 if(er === 'aborted' || s.switching) return;
 if(er === 'no-speech'){ if((self.continuous || s.grace) && !s.stopping) return; s.noSpeech = true; return; }
 s.fatal = true; self._err(er || 'unknown');
 };
 r.onend = function(){
 clearTimeout(s.wd);
 if(s.native !== r) return;
 if(s.cur && s.cur.length){ var a = s.cur; s.cur = null; self._pushFinal(a); }
 if(!s.active) return;
 if(s.switching){ s.switching = false; setTimeout(function(){ if(s.active) self._spawn(); }, 180); return; }
 if(s.grace && !self.continuous && !s.stopping && !s.fatal && !s.heard && Date.now() - s.t00 > 8000){ UI.note(MSG['no-speech'], 1800); return self._finish(); } /* b38.10: niente voce per 8 s */
 if(s.grace && !self.continuous && !s.stopping && !s.fatal && Date.now() - s.t00 > 60000){ return self._finish(); }
 if((self.continuous || s.grace) && !s.stopping && !s.fatal){
 s.fast = (Date.now() - s.t0 < 700) ? s.fast + 1 : 0;
 if(s.fast >= 5){ self._err('audio-capture'); return self._finish(); }
 setTimeout(function(){ if(s.active && !s.stopping) self._spawn(); }, s.fast ? 260 : 40);
 return;
 }
 if(s.noSpeech && !s.fin.length && !s.fatal) UI.note(MSG['no-speech'], 1800);
 self._finish();
 };
 s.wd = setTimeout(function(){
 if(s.started || !s.active) return;
 try{ r.abort(); }catch(e){}
 if(s.tries < 2){ s.tries++; s.native = null; setTimeout(function(){ if(s.active) self._spawn(); }, 150); }
 else{ self._err('audio-capture'); self._finish(); }
 }, 5000);
 try{ r.start(); }catch(err){
 if(s.tries < 2){ s.tries++; setTimeout(function(){ if(s.active) self._spawn(); }, 250); }
 else{ this._err('audio-capture'); this._finish(); }
 }
 };
 NativeRec.prototype._err = function(code){
 UI.note(MSG[code] || ('⚠️ ' + code), 3600); vib([30, 40, 30]);
 this._emit('error', {error: code, message: MSG[code] || code});
 };
 NativeRec.prototype.stop = function(){
 var s = this._s; if(!s.active) return; s.stopping = true; UI.set('proc', this._text(), '');
 try{ if(s.native) s.native.stop(); }catch(e){}
 var self = this; clearTimeout(s.fs);
 s.fs = setTimeout(function(){ if(s.active){ if(s.cur && s.cur.length){ var a = s.cur; s.cur = null; self._pushFinal(a); } self._finish(); } }, 2200);
 };
 NativeRec.prototype.abort = function(){
 var s = this._s; if(!s.active) return; s.stopping = true; s.cur = null;
 try{ if(s.native) s.native.abort(); }catch(e){}
 this._finish();
 };

 /* ---------- نسخة الاحتياط: تسجيل + Gemini (آيفون المثبّت / متصفحات بدون دعم) ---------- */
 /* FIX iPhone: riuso del microfono (evita richiesta permesso + attesa ad ogni registrazione) */
 function getMic(){
 if(isIOS && window.__bpMic && window.__bpMic.getTracks().length && window.__bpMic.getTracks().every(function(t){ return t.readyState === 'live'; })){ clearTimeout(window.__bpMicT); return Promise.resolve(window.__bpMic); }
 return navigator.mediaDevices.getUserMedia({audio: {channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true}}).then(function(st){ if(isIOS) window.__bpMic = st; return st; });
 }
 function GemRec(){ Base.call(this); }
 GemRec.prototype = Object.create(Base.prototype); GemRec.prototype.constructor = GemRec;
 GemRec.prototype.start = function(){
 var self = this, s = this._s; if(s.active) throw new Error('InvalidStateError');
 if(CUR && CUR !== this){ try{ CUR.abort(); }catch(e){} }
 CUR = this; s.active = true; s.stopping = false; s.fin = []; s.chunks = []; s.heard = false; s.silentSince = 0; s.t0 = Date.now();
 UI.show(); wlOn();
 /* FIX iPhone: AudioContext va creato dentro il tocco (altrimenti resta 'suspended') + timeout se il microfono non risponde */
 try{ var AC0 = window.AudioContext || window.webkitAudioContext; if(AC0){ s.ac = new AC0(); if(s.ac.state === 'suspended') s.ac.resume(); } }catch(e){}
 var gumDone = false;
 s.gumT = setTimeout(function(){ if(gumDone || !s.active) return; UI.note(isAr() ? 'الميكروفون ما ردّش — اقفل التطبيق وافتحه تاني · Microfono non risponde: chiudi e riapri l\'app' : 'Microfono non risponde: chiudi e riapri l\'app · الميكروفون ما ردّش', 4500); self._emit('error', {error: 'audio-capture'}); self._cleanup(); self._finish(); }, 9000);
 getMic().then(function(stream){
 gumDone = true; clearTimeout(s.gumT);
 if(!s.active){ stream.getTracks().forEach(function(t){ t.stop(); }); return; }
 s.stream = stream;
 var mimes = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'], mt = '';
 for(var i = 0; i < mimes.length; i++){ try{ if(MediaRecorder.isTypeSupported(mimes[i])){ mt = mimes[i]; break; } }catch(e){} }
 try{ s.mr = mt ? new MediaRecorder(stream, {mimeType: mt, audioBitsPerSecond: 32000}) : new MediaRecorder(stream); }catch(e){ s.mr = new MediaRecorder(stream); }
 s.mr.ondataavailable = function(e){ if(e.data && e.data.size) s.chunks.push(e.data); };
 s.mr.onstop = function(){ self._transcribe(mt || s.mr.mimeType || 'audio/webm'); };
 s.mr.start(250);
 try{
 var AC = window.AudioContext || window.webkitAudioContext; if(!s.ac) s.ac = new AC(); try{ if(s.ac.state !== 'running') s.ac.resume(); }catch(e){} var src = s.ac.createMediaStreamSource(stream), an = s.ac.createAnalyser(); an.fftSize = 512; src.connect(an);
 var buf = new Uint8Array(an.fftSize);
 s.lv = setInterval(function(){
 an.getByteTimeDomainData(buf); var sum = 0; for(var k = 0; k < buf.length; k++){ var v = (buf[k] - 128) / 128; sum += v * v; }
 var rms = Math.sqrt(sum / buf.length), lvl = Math.min(1, rms * 6); UI.level(lvl);
 var now = Date.now();
 if(rms > 0.035){ s.heard = true; s.silentSince = 0; }
 else if(s.heard){ if(!s.silentSince) s.silentSince = now; else if(now - s.silentSince > (self.continuous ? 5000 : 1800)) self.stop(); }
 if(now - s.t0 > 90000) self.stop();
 }, 120);
 }catch(e){}
 self._emit('start'); UI.set('listen', '', '');
 }).catch(function(err){
 gumDone = true; clearTimeout(s.gumT);
 var c = (err && /denied|permission|notallowed/i.test(err.name + err.message)) ? 'not-allowed' : 'audio-capture';
 UI.note(MSG[c], 3600); self._emit('error', {error: c}); self._finish();
 });
 };
 GemRec.prototype._cleanup = function(){
 var s = this._s; clearInterval(s.lv);
 try{ if(s.ac) s.ac.close(); }catch(e){} try{ if(s.stream){ if(isIOS && s.stream === window.__bpMic){ clearTimeout(window.__bpMicT); window.__bpMicT = setTimeout(function(){ try{ window.__bpMic.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} window.__bpMic = null; }, 40000); } else s.stream.getTracks().forEach(function(t){ t.stop(); }); } }catch(e){}
 };
 GemRec.prototype.stop = function(){
 var s = this._s; if(!s.active || s.stopping) return; s.stopping = true; UI.set('proc', '', '');
 var selfS = this; try{ if(s.mr && s.mr.state !== 'inactive'){ try{ s.mr.requestData(); }catch(e){} s.mr.stop(); s.stopWd = setTimeout(function(){ if(s.active && !s.trStarted){ selfS._transcribe(s.mr.mimeType || 'audio/mp4'); } }, 2500); } else this._finish(); }catch(e){ this._finish(); }
 };
 GemRec.prototype.abort = function(){ var s = this._s; if(!s.active) return; s.aborted = true; s.stopping = true; this._cleanup(); try{ if(s.mr && s.mr.state !== 'inactive') s.mr.stop(); }catch(e){} this._finish(); };
 GemRec.prototype._abortGem = function(){ /* تبديل اللغة أثناء التسجيل: بنكمل التسجيل بس اللغة الجديدة بتتطبق على التفريغ */ };
 GemRec.prototype._switchLang = function(){ try{ bpVoiceToggle(); }catch(e){} this.lang = lang(); UI.lang(); };
 GemRec.prototype._transcribe = async function(mime){
 var self = this, s = this._s; if(s.trStarted) return; s.trStarted = true; clearTimeout(s.stopWd); this._cleanup();
 if(s.aborted || !s.active) return;
 try{
 var blob = new Blob(s.chunks, {type: mime}); if(blob.size < 1200){ UI.note(MSG['no-speech'], 1800); this._emit('error', {error: 'no-speech'}); return this._finish(); }
 UI.set('proc', '', '');
 var b64 = await new Promise(function(res, rej){ var fr = new FileReader(); fr.onload = function(){ res(String(fr.result).split(',')[1]); }; fr.onerror = rej; fr.readAsDataURL(blob); });
 var text = await Promise.race([geminiTranscribe(b64, mime, this.lang), new Promise(function(_, rej){ setTimeout(function(){ rej(new Error('Timeout trascrizione · انتهت المهلة')); }, 22000); })]);
 if(s.aborted) return;
 text = digits(text);
 if(text){ var alts = [{transcript: text, confidence: 0.9}]; this._pushFinal(alts); }
 else{ UI.note(MSG['no-speech'], 1800); this._emit('error', {error: 'no-speech'}); }
 }catch(err){
 console.warn('[bp-voice] transcribe', err);
 UI.note(/connessione|network|fetch/i.test(String(err && err.message)) ? MSG['network'] : ('⚠️ ' + String((err && err.message) || err).slice(0, 120)), 4200); this._emit('error', {error: 'network'});
 }
 this._finish();
 };
 async function geminiTranscribe(b64, mime, lg){
 var k = key(); if(!k) throw new Error('Gemini API key mancante · ⚙️ AI');
 var models = await getAvailableGeminiModels(k), mm = gemAudioMime(mime), last = '';
 var prompt = 'Transcribe this audio exactly as spoken. Speaker language hint: ' + (lg.indexOf('ar') === 0 ? 'Egyptian Arabic (may include Italian food names)' : 'Italian (may include Arabic words)') + '. It is a pizzeria phone/counter order: pizza names, extras, quantities, street names, phone numbers. Keep each word in the language it was spoken; write Italian dish names in Latin letters; write numbers and phone numbers as digits. Output ONLY the transcript text, nothing else.';
 for(var i = 0; i < Math.min(4, models.length); i++){
 try{
 var r = await gemFetch('https://generativelanguage.googleapis.com/v1beta/models/' + models[i] + ':generateContent?key=' + encodeURIComponent(k),
 {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({contents: [{role: 'user', parts: [{text: prompt}, {inlineData: {mimeType: mm, data: b64}}]}], generationConfig: {maxOutputTokens: 2048, thinkingConfig: {thinkingLevel: 'low'}}})}, 12000);
 var d = await r.json();
 if(d && d.error){ last = String(d.error.message || d.error); if(/api key/i.test(last)) throw new Error(last); try{ gemCool(models[i]); }catch(e){} continue; }
 var parts = (((d.candidates || [])[0] || {}).content || {}).parts || [], t = parts.map(function(p){ return p.text || ''; }).join(' ').trim();
 if(t){ try{ localStorage.setItem('bp_gemini_model_ok', models[i]); }catch(e){} return t.replace(/^["“”«»]+|["“”«»]+$/g, ''); }
 }catch(e){ last = e.message || String(e); if(/api key|chiave/i.test(last)) throw e; }
 }
 if(!geminiTranscribe._retry && mm === 'audio/mp4' && /mime|unsupported|invalid/i.test(last)){ geminiTranscribe._retry = true; try{ return await geminiTranscribe(b64, 'audio/aac', lg); } finally { geminiTranscribe._retry = false; } }
 throw new Error(last || 'Trascrizione non riuscita');
 }

 /* ---------- b38.544 · السمع اللايف (تجربة): الكلام بيتبعت وهو بيتقال، والكتابة بتطلع أول بأول ----------
    gemini-3.5-transcribe-live عن طريق WebSocket بمفتاح الجهاز نفسه (bp_gemini_key، زي باقي الذكاء الصناعي). مقفول افتراضيًا (bp_live).
    أي عطل قبل أو أثناء الكلام: بيكمّل بالمايك القديم لوحده، وما يجرّبش اللايف تاني 10 دقايق. */
 var LV = {cool: 0, vc: null, vt: 0, log: []}, LURL = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=';
 /* b38.546 · المفتاح من السيرفر: دالة live-token بتدّي تصريح لمرة واحدة، فأي جهاز يشتغل من غير مفتاح عليه.
    بيتجهّز تصريح قبل الكلام عشان الفتح يبقى فوري. لو الدالة مش موجودة أو جوجل رفض: مفتاح الجهاز زي الأول. */
 var TURL = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=';
 function liveKey(){ var k = key(); return k && k !== 'proxy' ? k : ''; }
 function tkOk(){ return LV.tk && LV.tk.until > Date.now() + 4000; }
 function tkGet(){
  if(tkOk()) return Promise.resolve(LV.tk); if(LV.tf) return LV.tf; if(Date.now() < (LV.no || 0) || typeof sb === 'undefined' || !/^(manager|cashier)$/.test(window.BP_ROLE || '')) return Promise.reject(new Error('no token'));
  var ac = window.AbortController ? new AbortController() : null, to = setTimeout(function(){ if(ac) ac.abort(); }, 3500);
  return LV.tf = sb.auth.getSession().then(function(x){ var t = x && x.data && x.data.session && x.data.session.access_token; if(!t) throw new Error('no session'); return fetch(String(sb.supabaseUrl).replace(/\/$/, '') + '/functions/v1/live-token', {method: 'POST', signal: ac ? ac.signal : undefined, headers: {'Content-Type': 'application/json', apikey: sb.supabaseKey, Authorization: 'Bearer ' + t}, body: '{}'}); })
   .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ if(!r.ok || !j.name) throw new Error('live-token ' + r.status + ' ' + (j.message || j.error || '')); LV.srv = true; return LV.tk = {name: j.name, until: Date.now() + (Number(j.ttl) || 60000)}; }); })
   .catch(function(e){ LV.nw = String(e && e.message || e); LV.no = Date.now() + (/^live-token/.test(LV.nw) ? 6e5 : /no session/.test(LV.nw) ? 3000 : 30000); LV.srv = false; throw e; }).finally(function(){ clearTimeout(to); LV.tf = null; });
 }
 function warm(){ return tkGet().then(function(){ return true; }, function(){ return false; }); }
 /* بيرجّع عنوان الخط: تصريح السيرفر الأول، وبعده مفتاح الجهاز */
 function dial(skip){ return (skip ? Promise.reject() : tkGet()).then(function(t){ LV.tk = null; setTimeout(warm, 1200); return {u: TURL + encodeURIComponent(t.name), tk: true}; }, function(){ var k = liveKey(); if(!k) throw new Error(LV.nw || 'no key'); return {u: LURL + encodeURIComponent(k), tk: false}; }); }
 function setup(){ return JSON.stringify({setup: {model: 'models/gemini-3.5-transcribe-live', generationConfig: {responseModalities: ['TEXT']}, inputAudioTranscription: {languageCodes: ['it-IT', 'ar-EG'], customVocabulary: liveWords()}}}); }
 function rd(e, f){ var d = e.data; if(d && d.text) d.text().then(g); else g(d); function g(t){ var j; try{ j = JSON.parse(t); }catch(x){ return; } f(j); } }
 /* نص لايف من صوت بيتسجّل أصلًا (وضع الزبون): push(عينات 16k) والكلام بيرجع في cb(ثابت، مؤقت). لو وقع بيسكت، والتسجيل مكمّل */
 function feed(cb){
  var w = null, up = false, dead = false, q = [], txt = '', cur = '', z = {via: '', words: 0, push: function(a){ if(dead) return; var i16 = new Int16Array(a.length), i, x = ''; for(i = 0; i < a.length; i++) i16[i] = Math.max(-32768, Math.min(32767, a[i] * 32767)); var u = new Uint8Array(i16.buffer); for(i = 0; i < u.length; i++) x += String.fromCharCode(u[i]); x = btoa(x); if(up) tx(x); else if(q.length < 90) q.push(x); }, text: function(){ return (txt + ' ' + cur).trim(); }, open: function(){ return !!cur; }, ok: function(){ return up && !dead; }, flush: function(){ if(up && !dead) try{ w.send(JSON.stringify({realtimeInput: {audioStreamEnd: true}})); }catch(e){} }, close: function(){ dead = true; try{ w && w.close(); }catch(e){} }};
  function tx(b){ try{ w.send(JSON.stringify({realtimeInput: {audio: {data: b, mimeType: 'audio/pcm;rate=16000'}}})); }catch(e){} }
  function join(p, x){ return p && x.length < p.length * .6 && p.toLowerCase().indexOf(x.toLowerCase().slice(0, 6)) !== 0 ? p + ' ' + x : x; }
  function go(skip){ dial(skip).then(function(d){ if(dead) return; z.via = d.tk ? 'srv' : 'key'; var me = w = new WebSocket(d.u); me.onopen = function(){ me.send(setup()); };
    me.onmessage = function(e){ rd(e, function(j){ if(dead || me !== w) return; if(j.setupComplete){ up = true; q.splice(0).forEach(tx); return; } var c = j.serverContent || {}, a = c.interimInputTranscription && c.interimInputTranscription.text, b = c.inputTranscription && c.inputTranscription.text; if(a) cur = join(cur, String(a).trim()); if(b){ txt = (txt + ' ' + String(b).trim()).trim(); cur = ''; z.words++; } if(a || b) cb(txt, cur); }); };
    me.onerror = me.onclose = function(e){ if(dead || me !== w) return; if(!up && d.tk && liveKey()){ LV.no = Date.now() + 6e5; w = null; return go(true); } dead = true; z.err = (e && e.reason) || 'close'; }; }, function(e){ dead = true; z.err = String(e && e.message || e); }); }
  go(false); return z;
 }
 function liveCan(){ return !!(window.WebSocket && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext) && (liveKey() || tkOk() || LV.srv)); }
 function liveOn(){ try{ return localStorage.getItem('bp_live') === '1' && navigator.onLine && Date.now() > LV.cool && liveCan(); }catch(e){ return false; } }
 /* قايمة الكلمات: أسماء المنيو الأول، وبعدها المكونات. الخدمة بتقول أحسن نتيجة بحوالي 100 كلمة */
 function liveWords(){
  if(LV.vc && Date.now() - LV.vt < 60000) return LV.vc; var s = {}, o = [], add = function(x){ x = String(x || '').replace(/^Menu\s+(?:Pizza\s+)?/i, '').replace(/\s+/g, ' ').trim(); var k = x.toLowerCase(); if(x.length > 2 && x.length < 32 && !s[k]){ s[k] = 1; o.push(x); } };
  try{ (allMenu || []).filter(function(p){ return p.active !== false; }).sort(function(a, b){ return (/pizz|calzon/i.test(b.category || '') ? 1 : 0) - (/pizz|calzon/i.test(a.category || '') ? 1 : 0); }).forEach(function(p){ add(p.name); }); }catch(e){}
  ['maxi', 'baby', 'metà', 'senza', 'solo carne', 'ben cotta', 'integrale', 'asporto', 'consegna'].forEach(add); try{ getAllKnownIngredients().forEach(add); }catch(e){}
  LV.vt = Date.now(); return LV.vc = o.slice(0, 180);
 }
 function clean(t){ return digits(String(t || '')).replace(/(\d)\s*[.,]\s*(?=\d)/g, '$1\u0001').replace(/[.,;:!?…"«»]+/g, ' ').replace(/\u0001/g, ',').replace(/\s+/g, ' ').trim(); }
 function LiveRec(){ Base.call(this); }
 LiveRec.prototype = Object.create(Base.prototype); LiveRec.prototype.constructor = LiveRec;
 LiveRec.prototype.start = function(){
  var self = this, s = this._s; if(s.active) throw new Error('InvalidStateError'); if(CUR && CUR !== this){ try{ CUR.abort(); }catch(e){} }
  CUR = this; s.active = true; s.stopping = false; s.fin = []; s.cur = null; s.q = []; s.ready = false; s.heard = false; s.sentEnd = false; s.noTk = false; s.closing = false; s.eos = false; s.eosAt = 0; s.ring = []; s.t0 = Date.now(); s.last = Date.now(); s.voice = 0; s.sil = 0; s.grace = Math.max(0, Number(this.bpSilenceMs) || 0); s.m = {t0: Date.now()};
  UI.show(); wlOn(); try{ var AC = window.AudioContext || window.webkitAudioContext; try{ s.ac = new AC({sampleRate: 16000}); }catch(e){ s.ac = new AC(); } if(s.ac.state === 'suspended') s.ac.resume(); }catch(e){}
  this._sock(); s.wd = setTimeout(function(){ if(s.active && !s.ready) self._fall('timeout'); }, 5000);
  getMic().then(function(st){ if(!s.active || s.dele){ if(!isIOS) st.getTracks().forEach(function(t){ t.stop(); }); return; } s.stream = st; self._tap(st); self._emit('start'); UI.set('listen', '', ''); }).catch(function(err){ var c = (err && /denied|permission|notallowed/i.test(err.name + err.message)) ? 'not-allowed' : 'audio-capture'; UI.note(MSG[c], 3600); self._emit('error', {error: c}); self._end(); });
  s.idle = setInterval(function(){ var n = Date.now(); if(s.active && !s.stopping && !s.dele && (n - s.last > 25000 || n - s.t0 > 180000)) self.stop(); }, 1500);
 };
 LiveRec.prototype._sock = function(){
  var self = this, s = this._s; dial(s.noTk).then(function(d){ if(!s.active || s.dele) return; s.tk = d.tk; try{ self._open(d.u); }catch(e){ self._fall('ws'); } }, function(e){ self._fall(e && e.message); });
 };
 LiveRec.prototype._open = function(u){
  var self = this, s = this._s, w = s.ws = new WebSocket(u);
  function bad(why){ if(s.ws !== w || !s.active || s.closing) return; if(s.ready && s.stopping){ if(s.cur){ var a0 = s.cur; s.cur = null; self._pushFinal(a0); } return self._end(); } if(s.ready && !s.stopping && s.eosAt && Date.now() - s.eosAt < 4000){ eosBad(); s.ready = s.eos = false; s.eosAt = 0; s.ws = null; if(s.cur){ var a = s.cur; s.cur = null; self._pushFinal(a); } return self._sock(); } if(!s.ready && s.tk && liveKey()){ LV.no = Date.now() + 6e5; LV.nw = why; s.noTk = true; s.ws = null; return self._sock(); } self._fall(why); }
  w.onopen = function(){ w.send(setup()); };
  w.onmessage = function(e){ var d = e.data; if(d && d.text) d.text().then(got); else got(d); };
  function got(t){ var j; try{ j = JSON.parse(t); }catch(e){ return; } if(s.ws !== w || !s.active) return; if(j.error) return bad(j.error.message); if(j.setupComplete){ s.ready = true; clearTimeout(s.wd); s.m.up = Date.now(); s.q.splice(0).forEach(function(b){ self._tx(b); }); if(s.stopping) self._flush(); return; }
   var c = j.serverContent || {}; if(c.interimInputTranscription && c.interimInputTranscription.text) self._part(c.interimInputTranscription.text); if(c.inputTranscription && c.inputTranscription.text) self._fin(c.inputTranscription.text); }
  w.onclose = function(e){ bad((e && e.reason) || 'close ' + (e && e.code)); }; w.onerror = function(){ setTimeout(function(){ bad('network'); }, 60); }; /* السبب الحقيقي بييجي في onclose بعدها على طول */
 };
 LiveRec.prototype._tx = function(b64){ var s = this._s; try{ s.ws.send(JSON.stringify({realtimeInput: {audio: {data: b64, mimeType: 'audio/pcm;rate=16000'}}})); }catch(e){} };
 /* الصوت من المايك: 16 كيلو، قطع 100 مللي. اللي اتقال قبل ما الخط يفتح بيستنى في طابور ومش بيضيع */
 LiveRec.prototype._tap = function(st){
  var self = this, s = this._s, ac = s.ac, src = ac.createMediaStreamSource(st), k = ac.sampleRate / 16000, buf = new Int16Array(1600), n = 0, pos = 0, node = ac.createScriptProcessor(2048, 1, 1), z = ac.createGain(); z.gain.value = 0; s.node = node;
  node.onaudioprocess = function(e){ var d = e.inputBuffer.getChannelData(0), sum = 0, i; for(i = 0; i < d.length; i += 4) sum += d[i] * d[i]; self._vad(Math.sqrt(sum / (d.length / 4)));
   while(pos < d.length){ var a = Math.floor(pos), v = k > 1.01 ? (d[a] + d[Math.min(d.length - 1, a + 1)] + d[Math.min(d.length - 1, a + 2)]) / 3 : d[a]; buf[n++] = Math.max(-32768, Math.min(32767, v * 32767)); if(n === 1600){ var u = new Uint8Array(buf.buffer), x = ''; for(i = 0; i < 3200; i++) x += String.fromCharCode(u[i]); x = btoa(x); if(s.ready){ if(s.eos){ s.ring.push(x); if(s.ring.length > 4) s.ring.shift(); } else self._tx(x); } else if(s.q.length < 120) s.q.push(x); n = 0; } pos += k; } pos -= d.length; };
  src.connect(node); node.connect(z); z.connect(ac.destination);
 };
 function eosOk(){ try{ return localStorage.getItem('bp_lv_eos') !== '0'; }catch(e){ return true; } }
 function eosBad(){ try{ localStorage.setItem('bp_lv_eos', '0'); }catch(e){} }
 LiveRec.prototype._vad = function(r){ var s = this._s, now = Date.now(); if(!s.active || s.stopping) return; UI.level(Math.min(1, r * 6)); if(r > .03){ s.voice = now; if(!s.m.v) s.m.v = now; } var q = s.voice ? now - s.voice : 0;
  /* b38.547: أول ما تسكت 0.65 ث بنقول لجوجل «الجملة خلصت» بدل ما تستنى هي (كانت بتاخد حوالي ثانيتين). لو الخدمة ما ردّتش أو قفلت، بنرجع للطريقة العادية */
  if(s.eos && (r > .03 || (s.cur && now - s.eosAt > 1500))){ if(r <= .03) eosBad(); s.eos = false; s.ring.splice(0).forEach(function(b){ this._tx(b); }, this); }
  else if(!s.eos && s.ready && s.cur && s.voice && q > 650 && eosOk()){ s.eos = true; s.eosAt = now; try{ s.ws.send(JSON.stringify({realtimeInput: {audioStreamEnd: true}})); }catch(e){} }
  if(s.grace && s.heard && q > Math.max(700, s.grace) + (s.cur ? 900 : 0)) this.stop(); };
 LiveRec.prototype._part = function(t){ var s = this._s, x = clean(t); if(!x) return; if(!s.m.p) s.m.p = Date.now(); s.heard = true; s.last = Date.now(); clearTimeout(s.ct); /* لو الخدمة بتبعت حتت مش الجملة كلها، بنركّبها */
  var p = s.cur ? s.cur[0].transcript : ''; if(p && x.length < p.length * .6 && p.toLowerCase().indexOf(x.toLowerCase().slice(0, 6)) !== 0) x = p + ' ' + x; s.cur = [{transcript: x, confidence: .6}]; s.m.li = Date.now(); UI.talk(); UI.set('listen', this._text(), x); if(this.interimResults) this._emit('result', this._compose(s.cur)); };
 LiveRec.prototype._fin = function(t){ var s = this._s, x = clean(t); s.cur = null; if(!x) return; s.heard = true; s.last = Date.now(); s.m.f = Date.now(); if(s.voice) LV.log.push({first: s.m.p && s.m.v ? s.m.p - s.m.v : null, last: Date.now() - s.voice, up: s.m.up - s.m.t0, via: s.tk ? 'srv' : 'key', x: x}); if(LV.log.length > 40) LV.log.shift(); s.m = {t0: s.m.t0, up: s.m.up};
  this._pushFinal([{transcript: x, confidence: .95}]); if(!this.continuous && !s.grace && !s.stopping) this.stop(); else if(s.stopping) this._end(); };
 LiveRec.prototype._flush = function(){ var self = this, s = this._s; try{ s.ws.send(JSON.stringify({realtimeInput: {audioStreamEnd: true}})); }catch(e){} clearTimeout(s.fs); s.fs = setTimeout(function(){ if(!s.active) return; if(s.cur){ var a = s.cur; s.cur = null; self._pushFinal(a); } self._end(); }, s.cur ? 1500 : s.eosAt && s.eos ? 150 : 900); };
 LiveRec.prototype._mic0 = function(){ var s = this._s; clearInterval(s.idle); clearTimeout(s.wd); try{ if(s.node){ s.node.onaudioprocess = null; s.node.disconnect(); } }catch(e){} try{ s.ac && s.ac.close(); }catch(e){} s.ac = null; try{ if(s.stream && s.stream !== window.__bpMic) s.stream.getTracks().forEach(function(t){ t.stop(); }); else if(s.stream){ clearTimeout(window.__bpMicT); window.__bpMicT = setTimeout(function(){ try{ window.__bpMic.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} window.__bpMic = null; }, 20000); } }catch(e){} s.stream = null; };
 LiveRec.prototype._end = function(){ var s = this._s; if(!s.active) return; s.closing = true; clearTimeout(s.fs); this._mic0(); try{ s.ws && s.ws.close(); }catch(e){} this._finish(); };
 LiveRec.prototype.stop = function(){ var s = this._s; if(!s.active) return; if(s.dele) return s.dele.stop(); if(s.stopping) return; s.stopping = true; UI.set('proc', this._text(), s.cur ? s.cur[0].transcript : ''); this._mic0(); if(s.ready) this._flush(); else { var self = this; s.fs = setTimeout(function(){ self._end(); }, 2500); } };
 LiveRec.prototype.abort = function(){ var s = this._s; if(!s.active) return; if(s.dele) return s.dele.abort(); s.stopping = true; s.cur = null; this._end(); };
 LiveRec.prototype._switchLang = function(){};
 /* الرجوع للمايك القديم من غير ما اللي بيتكلم يعمل حاجة */
 LiveRec.prototype._fall = function(why){
  var self = this, s = this._s; if(!s.active || s.dele) return; console.warn('[bp-live]', why); LV.why = String(why || ''); LV.cool = Date.now() + 6e5; s.closing = true; this._mic0(); try{ s.ws && s.ws.close(); }catch(e){} if(s.cur){ var a = s.cur; s.cur = null; this._pushFinal(a); }
  if(s.stopping) return this._finish(); var C = nativeOK ? NativeRec : canRec ? GemRec : null; if(!C){ this._emit('error', {error: 'network'}); return this._finish(); }
  var d = s.dele = new C(); d.lang = this.lang; d.continuous = this.continuous; d.interimResults = this.interimResults; d.maxAlternatives = this.maxAlternatives; d.bpSilenceMs = this.bpSilenceMs; CUR = null;
  d.onresult = function(e){ self._emit('result', e); }; d.onerror = function(e){ self._emit('error', e); }; d.onend = function(){ s.active = false; self._emit('end'); }; try{ ssToast(isAr() ? 'رجعنا للمايك العادي' : L2('Ascolto live non disponibile: uso il microfono normale', 'السمع اللايف وقف: رجعنا للمايك العادي')); }catch(e){} try{ d.start(); }catch(e){ s.active = false; self._emit('end'); }
 };
 function L2(a, b){ return window.bpL ? bpL(a, b) : a; }
 window.bpLiveMic = {can: liveCan, on: function(){ try{ return localStorage.getItem('bp_live') === '1'; }catch(e){ return false; } }, set: function(v){ try{ localStorage.setItem('bp_live', v ? '1' : '0'); }catch(e){} LV.cool = 0; if(v) warm(); }, log: function(){ return LV.log; }, why: function(){ return LV.why || ''; }, words: liveWords, Rec: LiveRec, warm: warm, feed: feed, srv: function(){ return !!LV.srv; }, hasKey: function(){ return !!liveKey(); }};
 /* تصريح جاهز من أول ما الحساب يفتح، على الأجهزة اللي مشغّلة اللايف بس */
 (function(){ var n = 0, t = setInterval(function(){ if(++n > 40 || !window.bpLiveMic.on()) return clearInterval(t); if(/^(manager|cashier)$/.test(window.BP_ROLE || '')){ clearInterval(t); warm(); } }, 1500); })();

 /* ---------- تركيب الغلاف مكان SpeechRecognition ---------- */
 function pick(){
 if(!window.__bpNoLive && liveOn()) return LiveRec;
 if(nativeOK) return NativeRec;
 if(canRec && key()) return GemRec;
 return undefined;
 }
 window.bpFieldSR = function(){ window.__bpNoLive = 1; try{ return window.SpeechRecognition || window.webkitSpeechRecognition; }finally{ window.__bpNoLive = 0; } };
 ['SpeechRecognition', 'webkitSpeechRecognition'].forEach(function(n){
 try{ Object.defineProperty(window, n, {configurable: true, get: pick, set: function(){}}); }catch(e){ try{ window[n] = pick(); }catch(x){} }
 });
 window.bpVoice = {native: nativeOK, ios: isIOS, standalone: standalone, fallback: function(){ return !nativeOK && canRec && !!key(); }, cancel: function(){ if(CUR) CUR.abort(); }};
 document.addEventListener('visibilitychange', function(){ if(document.hidden && CUR){ try{ CUR.stop(); }catch(e){} } if(document.hidden && window.__bpMic){ try{ window.__bpMic.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} window.__bpMic = null; } });
 /* لو بدّلت اللغة من برّه والكبسولة ظاهرة */
 var _t = window.bpVoiceToggle;
 if(typeof _t === 'function'){ window.bpVoiceToggle = function(){ var r = _t.apply(this, arguments); try{ if(UI.el) UI.lang(); }catch(e){} return r; }; }
})();
}catch(e){console.error("[bp] bp-v85-voice",e)}

/* ===== bpV86 ===== */
try{
(function(){ try{
var $=function(s,r){return (r||document).querySelector(s)};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var K='bp85_notes',OLD='bp62_chips',ed=false,G=null,sig='';
var DEF=[
{id:'cot',t:'🔥 Cottura',c:'#d92d20',i:[['🔥','Ben cotta'],['🥖','Poco cotta'],['✨','Croccante'],['🍕','Ben condita']]},
{id:'tag',t:'✂️ Taglio & confezione',c:'#7a5af8',i:[['✂️','Pizza tagliata'],['🚫','Non tagliare'],['🔪','Taglio a 8'],['📦','Cartoni separati']]},
{id:'gus',t:'🧂 Gusto',c:'#f79009',i:[['🧅','Senza cipolla'],['🧀','Extra formaggio'],['🌶️','Olio piccante'],['🧂','Poco sale']]},
{id:'con',t:'🛵 Consegna',c:'#0e9384',i:[['🔔','Citofono'],['📞','Chiamare all\'arrivo'],['🚪','Lasciare alla porta'],['💱','Resto pronto']]},
{id:'ser',t:'🧾 Cassa & servizio',c:'#175cd3',i:[['💶','Già pagato'],['🍴','Senza posate'],['🧻','Tovaglioli'],['⚠️','Allergia!']]}];
function ico(t){t=String(t).toLowerCase();var m=[[/cott/,'🔥'],[/tagli/,'✂️'],[/senza/,'🚫'],[/extra|doppi/,'➕'],[/citofon|suon/,'🔔'],[/pagat|carta|pos/,'💶'],[/allerg|celiac/,'⚠️'],[/posate/,'🍴'],[/piccant/,'🌶️'],[/chiam|telefon/,'📞'],[/resto/,'💱'],[/cartone|scatol|box/,'📦']];for(var i=0;i<m.length;i++)if(m[i][0].test(t))return m[i][1];return '📝'}
function load(){try{var v=JSON.parse(localStorage.getItem(K));if(Array.isArray(v)&&v.length)return v}catch(e){}
 var g=JSON.parse(JSON.stringify(DEF)),all=[];g.forEach(function(x){x.i.forEach(function(y){all.push(y[1].toLowerCase())})});var mine=[];
 try{(JSON.parse(localStorage.getItem(OLD))||[]).forEach(function(t){if(all.indexOf(String(t).toLowerCase())<0)mine.push([ico(t),t])})}catch(e){}
 if(mine.length)g.push({id:'mie',t:'⭐ Miei',c:'#16794b',i:mine});return g}
function save(){try{localStorage.setItem(K,JSON.stringify(G))}catch(e){}sig=''}
function segs(){var n=$('#notes');return n&&n.value?n.value.split(/\s*[,;\n]\s*/).filter(Boolean):[]}
function toggle(t){var n=$('#notes');if(!n)return;var a=segs(),k=-1;a.forEach(function(s,i){if(s.toLowerCase()===t.toLowerCase())k=i});if(k>=0)a.splice(k,1);else a.push(t);n.value=a.join(', ');n.dispatchEvent(new Event('input',{bubbles:true}));sync()}
function html(){return '<div class="q85h"><b>📝 Note rapide</b><span class="q85n" id="q85n"></span><button type="button" class="q85b" data-act="clr">🧹 Svuota</button>'+(ed?'<button type="button" class="q85b" data-act="rst">↺ Ripristina</button>':'')+'<button type="button" class="q85b'+(ed?' on':'')+'" data-act="ed">'+(ed?'✔️ Fatto':'✏️ Modifica')+'</button></div><div class="q85g">'+
 G.map(function(g,gi){return '<section class="q85sec" style="--c:'+E(g.c)+'"><h4>'+E(g.t)+'</h4><div class="q85grid">'+g.i.map(function(it,ii){return '<button type="button" class="q85t" data-g="'+gi+'" data-x="'+ii+'" data-t="'+E(it[1])+'"><span class="q85i">'+E(it[0])+'</span><span class="q85l">'+E(it[1])+'</span>'+(ed?'<i class="q85d">✕</i>':'')+'</button>'}).join('')+(ed?'<button type="button" class="q85t add" data-add="'+gi+'"><span class="q85i">＋</span><span class="q85l">Nuova</span></button>':'')+'</div></section>'}).join('')+'</div>'}
function sync(){var q=$('#bpoQuick');if(!q)return;var a=segs().map(function(s){return s.toLowerCase()});
 [].forEach.call(q.querySelectorAll('.q85t[data-t]'),function(b){var on=a.indexOf(b.getAttribute('data-t').toLowerCase())>=0;if(b.classList.contains('on')!==on)b.classList.toggle('on',on)});
 var n=$('#q85n',q);if(n){var t=a.length?a.length+' selezionat'+(a.length>1?'e':'a'):'tocca per aggiungere';if(n.textContent!==t)n.textContent=t}}
function build(){var c=$('#bpOrder'),q=$('#bpoQuick');
 if(!q){if(!c)return;q=document.createElement('div');q.id='bpoQuick';var seg=c.querySelectorAll('.bpo-seg'),last=seg[seg.length-1];if(last)last.after(q);else c.prepend(q)}
 if(!q.classList.contains('q85')){q.classList.add('q85');q.innerHTML='';q.onclick=function(e){var b=e.target.closest('button');if(!b)return;
 var act=b.getAttribute('data-act');
 if(act==='ed'){ed=!ed;sig='';return}
 if(act==='clr'){var n=$('#notes');if(n){n.value='';n.dispatchEvent(new Event('input',{bubbles:true}))}sync();return}
 if(act==='rst'){if(confirm('Ripristinare le note rapide originali?')){try{localStorage.removeItem(K)}catch(x){}G=load();sig=''}return}
 if(b.hasAttribute('data-add')){var t=prompt('Nuova nota rapida (es. Senza origano):');if(t&&t.trim()){G[+b.getAttribute('data-add')].i.push([ico(t),t.trim()]);save()}return}
 if(b.hasAttribute('data-t')){if(ed){var gi=+b.getAttribute('data-g'),ii=+b.getAttribute('data-x');if(confirm('Eliminare «'+b.getAttribute('data-t')+'»?')){G[gi].i.splice(ii,1);save()}return}toggle(b.getAttribute('data-t'))}}}
 if(!G)G=load();
 var s=JSON.stringify(G)+'#'+ed;if(s!==sig||!q.firstChild){sig=s;q.innerHTML=html()}
 sync()}
document.addEventListener('input',function(e){if(e.target&&e.target.id==='notes')sync()});
setInterval(build,500);build();
/* ricerca: si espande a tutta riga mentre scrivi, poi torna compatta */
function topOf(t){return t&&t.closest&&t.closest('.bpm-top')}
document.addEventListener('focusin',function(e){if(e.target.id!=='bpQlBtn'&&e.target.closest&&e.target.closest('.bpm-search')){var t=topOf(e.target);if(t)t.classList.add('sx')}});
document.addEventListener('focusout',function(e){var t=topOf(e.target);if(t&&e.target.closest('.bpm-search'))setTimeout(function(){if(!t.querySelector('.bpm-search:focus-within'))t.classList.remove('sx')},120)});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target&&e.target.id==='bpmQ')e.target.blur()});
document.addEventListener('pointerdown',function(e){if(e.target.closest&&e.target.closest('#bpmX'))e.preventDefault()});
}catch(x){console.error('[bp] v86',x)} })();
}catch(e){console.error("[bp] bpV86",e)}

/* ===== bpV87 ===== */
try{
var __bpHc=function(){try{var ub=document.getElementById('userBar');if(!ub)return;var n=0;[].forEach.call(ub.children,function(c){if(c.tagName==='BUTTON'&&c.offsetParent!==null)n++});
var chip=ub.querySelector('#userEmail'),ne=n+(chip&&chip.offsetParent!==null?3:0),cols=Math.max(4,Math.floor((ub.clientWidth+6)/46));if(ne>2*cols)cols=Math.ceil(ne/2);var v=String(cols);if(ub.style.getPropertyValue('--hc')!==v)ub.style.setProperty('--hc',v)}catch(e){}};
window.__bpHc=__bpHc;
setInterval(__bpHc,800);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(__bpHc,0)});else setTimeout(__bpHc,0); /* b38.156: عدد أعمدة الشريط عند الجاهزية */
}catch(e){console.error("[bp] bpV87",e)}

/* ===== bpV88 ===== */
try{
(function(){ try{
var $=function(s,r){return (r||document).querySelector(s)};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var ST={q:'',f:'all',s:'rec',open:-1,lim:60,full:null,view:[],cloud:''},COL=['#d92d20','#7a5af8','#0e9384','#f79009','#175cd3','#c11574','#16794b'];
var STREET=/\b(via|viale|v\.le|piazza|p\.zza|piazzale|corso|c\.so|vicolo|strada|largo|loc\.?|localit[aà]|frazione|cascina|borgo)\b/i;
var _up=upsertCustomerProfile;upsertCustomerProfile=function(n,p,a,i,o){if(String(p||'').replace(/\D+/g,'').length<6)return;return _up.apply(this,arguments)};
function pk(p){try{return normalizePhoneKey(p)}catch(e){return String(p||'').replace(/\D+/g,'')}}
function keyOf(p,n,a){var k=pk(p);return k.length>=6?'p'+k:(n&&a?'n'+String(n).toLowerCase()+'|'+String(a).toLowerCase():'')}
function ords(){return ST.full||((typeof orders!=='undefined'&&orders)||[])}
function index(){var m={};ords().forEach(function(o){if(o.status==='Annullato')return;var k=keyOf(o.phone,o.customer_name,o.address);if(k)(m[k]=m[k]||[]).push(o)});return m}
function dstr(t){var d=new Date(t);return isNaN(d)?'':d.toLocaleDateString('it-IT',{day:'2-digit',month:'2-digit',year:'2-digit'})}
function stat(c,m){var l=m[keyOf(c.phone,c.name,c.address)]||[],t=0,last=c.lastSeen||0;l.forEach(function(o){t+=Number(o.total||0);var x=+new Date(o.created_at||o.date||0);if(x>last)last=x});return {l:l,n:Math.max(l.length,c.ordersCount||0),t:t,last:last}}
function wa(p){var k=pk(p);return k?'https://wa.me/'+(k.length<=10?'39'+k:k):'#'}
/* ---- cloud (tabella opzionale customers) ---- */
async function pushMany(cs){try{if(typeof sb==='undefined'||/^(kitchen|driver)$/.test(String(window.BP_ROLE||'')))return;var rows=cs.filter(function(c){return pk(c.phone).length>=6}).map(function(c){return {name:c.name||'',phone:c.phone,address:c.address||'',notes:c.note||'',last_seen:new Date(c.lastSeen||Date.now()).toISOString()}});
 for(var i=0;i<rows.length;i+=200){var part=rows.slice(i,i+200),r=await sb.from('customers').upsert(part,{onConflict:'phone'});if(r.error){part.forEach(function(x){delete x.notes});r=await sb.from('customers').upsert(part,{onConflict:'phone'})}ST.cloud=r.error?'⚠️ solo su questo dispositivo':'☁️ sincronizzato'}
 if(!rows.length)ST.cloud=''}catch(e){ST.cloud='⚠️ solo su questo dispositivo'}draw()}
function persist(){try{saveCustomerDirectoryToStorage()}catch(e){}}
/* ---- parsing import ---- */
function splitCsv(l){var d=l.indexOf('\t')>=0?'\t':(l.indexOf(';')>=0?';':',');return (d===','?l.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/):l.split(d)).map(function(x){return x.trim().replace(/^"|"$/g,'').trim()})}
function isPhone(x){return /^\+?[\d\s.\-\/()]{6,}$/.test(x)&&x.replace(/\D/g,'').length>=6}
function parse(txt){var out=[];txt=String(txt||'');
 if(/BEGIN:VCARD/i.test(txt)){txt.split(/BEGIN:VCARD/i).slice(1).forEach(function(v){var fn=(v.match(/^FN[^:]*:(.*)$/mi)||[])[1]||'',tel=(v.match(/^TEL[^:]*:(.*)$/mi)||[])[1]||'',ad=(v.match(/^ADR[^:]*:(.*)$/mi)||[])[1]||'';ad=ad.split(';').map(function(x){return x.trim()}).filter(Boolean).join(' ');if(fn||tel)out.push({name:fn.trim(),phone:tel.trim(),address:ad})});return out}
 txt.split(/\r?\n/).forEach(function(line,i){line=line.trim();if(!line)return;if(i===0&&/\b(nome|name|telefono|phone|indirizzo)\b/i.test(line)&&!/\d{6}/.test(line))return;
 var f=/[\t;,]/.test(line)?splitCsv(line):[line],r={name:'',phone:'',address:''};
 if(f.length===1){var m=line.match(/\+?\d[\d\s.\-]{6,}\d/);if(m){r.phone=m[0].trim();var rest=line.replace(m[0],' ').replace(/\s+/g,' ').trim(),s=rest.search(STREET);if(s>=0){r.address=rest.slice(s).trim();r.name=rest.slice(0,s).trim()}else r.name=rest}else return}
 else{f.forEach(function(x){if(!x)return;if(!r.phone&&isPhone(x))r.phone=x;else if(!r.address&&STREET.test(x))r.address=x;else if(!r.name)r.name=x;else if(!r.address)r.address=x});}
 if(r.name||r.phone)out.push(r)});return out}
/* ---- UI ---- */
function open(pk0){if($('#rbOv'))return;ST.pick=typeof pk0==='function'?pk0:null;var o=document.createElement('div');o.id='rbOv';if(ST.pick)o.style.zIndex='2147483600';document.body.appendChild(o);o.addEventListener('click',onClick);o.addEventListener('input',function(e){if(e.target.id==='rbQ'){ST.q=e.target.value;ST.lim=60;list()}});
 if(typeof fetchAllOrders==='function'&&!ST.full)fetchAllOrders().then(function(r){if(Array.isArray(r)&&r.length){ST.full=r;list()}}).catch(function(){});
 draw()}
function close(){stopMic();ST.pick=null;var o=$('#rbOv');if(o)o.remove()}
function draw(){var o=$('#rbOv');if(!o)return;var keep=($('#rbQ',o)||{}).value;
 var CH=[['all','👥 Tutti'],['fed','⭐ Fedeli'],['new','🆕 Nuovi'],['ina','💤 Inattivi']],SO=[['rec','🕒 Recenti'],['az','🔤 A–Z'],['top','🏆 Più ordini']];
 o.innerHTML='<div class="rb-h"><b>📒 Rubrica clienti · دفتر العملاء</b><small id="rbN"></small><button class="rb-x" data-a="close">✕</button></div><div class="rb-t"><div class="rb-qw"><input id="rbQ" class="rb-q" type="search" placeholder="🔍 Nome, telefono o via · ابحث" autocomplete="off" value="'+E(ST.q)+'"><button type="button" class="rb-mic'+(ST.rec?' on':'')+'" data-a="mic" data-noar="1" title="Cerca a voce · بحث صوتي" aria-label="Cerca a voce">🎤</button></div><div class="rb-chips">'+CH.map(function(c){return '<button data-f="'+c[0]+'" class="'+(ST.f===c[0]?'on':'')+'">'+c[1]+'</button>'}).join('')+'<span style="flex:0 0 8px"></span>'+SO.map(function(c){return '<button data-s="'+c[0]+'" class="'+(ST.s===c[0]?'on':'')+'">'+c[1]+'</button>'}).join('')+'</div></div><div class="rb-l" id="rbL"></div><div class="rb-f"><button class="pri" data-a="new">＋ Nuovo</button><button data-a="imp">⬆️ Importa</button><button data-a="exp">⬇️ Esporta</button></div>';
 list()}
/* b38.28: ricerca a voce; le parole possono essere in qualsiasi ordine, accenti e «II / due» uguali */
var NUMW={ii:'2',due:'2',iv:'4',quattro:'4',xx:'20',venti:'20',xxiii:'23',ventitre:'23',xxiv:'24',ventiquattro:'24',xxv:'25',venticinque:'25'};
function words(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9\u0621-\u064a]+/).filter(Boolean).map(function(w){return NUMW[w]||w})}
function hit(c,q){var h=(c.name+' '+c.address+' '+(c.note||'')).toLowerCase();if(h.indexOf(q)>=0)return true;
 var qd=q.replace(/\D/g,'');if(qd.length>=3&&!/[^\d\s+.\-\/()]/.test(q))return pk(c.phone).indexOf(pk(q))>=0;
 if(qd.length>=6&&pk(c.phone).indexOf(qd)>=0)return true;
 var hw=words(h),qw=words(q);return qw.length>0&&qw.every(function(w){return hw.some(function(x){return /^\d+$/.test(w)?x===w:x.indexOf(w)>=0})})}
var DIG={zero:'0',uno:'1',due:'2',tre:'3',quattro:'4',cinque:'5',sei:'6',sette:'7',otto:'8',nove:'9'};
function spoken(t){
 t=String(t||'').trim().replace(/[.?!,;]+$/,'').replace(/^(cerca(mi)?|trova(mi)?)\s+/i,'').replace(/^(il\s+)?numero\s+(di telefono\s+)?(?=\d|zero|tre)/i,'');
 var d=t.toLowerCase().split(/\s+/).map(function(w){return DIG[w]!=null?DIG[w]:w}).join(' ').replace(/^pi[uù]\s+/,'+');
 return /^\+?[\d\s.\-\/()]+$/.test(d)&&d.replace(/\D/g,'').length>=3?d.replace(/[^\d+]/g,''):t;
}
var rec=null;
function micState(on){ST.rec=on;var b=document.querySelector('#rbOv .rb-mic');if(b)b.classList.toggle('on',on)}
function stopMic(){var r=rec;rec=null;micState(false);if(r)try{r.abort()}catch(e){}}
function voice(){
 if(rec){try{rec.stop()}catch(e){stopMic()}return}
 var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){alert('Il riconoscimento vocale non è supportato da questo browser (usa Chrome).');return}
 var r=new SR();rec=r;r.lang='it-IT';r.interimResults=false;r.maxAlternatives=5;micState(true);
 r.onresult=function(e){if(rec!==r||!$('#rbOv'))return;var alts=[],res=e.results[e.results.length-1];for(var i=0;i<res.length;i++){var a=spoken(res[i].transcript);if(a)alts.push(a)}
  if(!alts.length)return;
  /* fra le alternative si prende la prima che trova qualcuno */
  var best=alts.find(function(a){var q=a.toLowerCase();return customerDirectory.some(function(c){return pk(c.phone).length>=6&&hit(c,q)})})||alts[0];
  ST.q=best;ST.f='all';ST.lim=60;ST.open=-1;draw()};
 r.onerror=function(e){if(e.error==='not-allowed')alert('Consenti il microfono al browser.')};
 r.onend=function(){if(rec===r){rec=null;micState(false)}};
 try{r.start()}catch(e){rec=null;micState(false)}
}
function list(){var L=$('#rbL');if(!L)return;var m=index(),q=ST.q.toLowerCase().trim(),qd=q.replace(/\D/g,''),now=Date.now();
 ST.np=customerDirectory.filter(function(c){return pk(c.phone).length<6}).length;
 var arr=customerDirectory.map(function(c){return {c:c,s:stat(c,m)}}).filter(function(x){var c=x.c;if(pk(c.phone).length<6)return false;
 if(q&&!hit(c,q))return false;
 if(ST.f==='fed')return x.s.n>=5;if(ST.f==='new')return x.s.n<=1;if(ST.f==='ina')return x.s.n>0&&x.s.last&&now-x.s.last>60*864e5;return true});
 arr.sort(function(a,b){return ST.s==='az'?(a.c.name||'~').localeCompare(b.c.name||'~','it'):ST.s==='top'?b.s.n-a.s.n:(b.s.last||0)-(a.s.last||0)});
 ST.view=arr;var N=$('#rbN');if(N)N.textContent=arr.length+(arr.length!==customerDirectory.length-ST.np?' / '+(customerDirectory.length-ST.np):'')+(ST.cloud?' · '+ST.cloud:'');
 if(!arr.length){L.innerHTML=(ST.np?'<button data-a="clean" style="min-height:42px;border-radius:12px;border:1.5px dashed #f04438;background:#fef3f2;color:#b42318;font-weight:800">🧹 Rimuovi '+ST.np+' contatti senza telefono dalla rubrica</button>':'')+'<div class="rb-e">Nessun cliente. Usa «＋ Nuovo» o «⬆️ Importa» per incollare nomi, telefoni e indirizzi.</div>';return}
 var clean=ST.np?'<button data-a="clean" style="min-height:42px;border-radius:12px;border:1.5px dashed #f04438;background:#fef3f2;color:#b42318;font-weight:800">🧹 Rimuovi '+ST.np+' contatti senza telefono dalla rubrica</button>':'';
 L.innerHTML=clean+arr.slice(0,ST.lim).map(function(x,i){var c=x.c,s=x.s,ini=(c.name||c.phone||'?').trim().charAt(0).toUpperCase(),bd='<i>🧾 '+s.n+' ordini</i>'+(s.t?'<i>💶 '+euro(s.t)+'</i>':'')+(s.last?'<i>🕒 '+dstr(s.last)+'</i>':'')+(s.n>=5?'<i style="background:#fef0c7;color:#93370d">⭐ fedele</i>':'')+(c.note?'<i style="background:#e0f2fe;color:#075985">📝 '+E(c.note.slice(0,28))+'</i>':'');
 var his='';if(ST.open===i){his='<div class="rb-his">'+(s.l.length?s.l.slice().sort(function(a,b){return +new Date(b.created_at||0)-+new Date(a.created_at||0)}).slice(0,8).map(function(o){var it='';try{var li=itemsByOrder.get(o.id)||itemsByOrder.get(Number(o.id))||[];it=li.slice(0,3).map(function(z){return z.quantity+'× '+String(z.product_name).replace(/\s*\(.*$/,'')}).join(', ')}catch(e){}return '<div><span>#'+E(o.id)+' · '+dstr(o.created_at)+(it?' · '+E(it):'')+'</span><b>'+euro(o.total)+'</b></div>'}).join(''):'<div>Nessun ordine nello storico caricato.</div>')+'</div>'}
 return '<div class="rb-c" data-i="'+i+'"><div class="rb-av" style="background:'+COL[ini.charCodeAt(0)%COL.length]+'">'+E(ini)+'</div><div class="rb-m"><b>'+E(c.name||'(senza nome)')+'</b>'+(c.phone?'<span>📞 '+E(c.phone)+'</span>':'')+(c.address?'<span>📍 '+E(c.address)+'</span>':'')+'<div class="rb-bd">'+bd+'</div></div><div class="rb-a"><button class="go" data-a="use">🛒 Ordina</button>'+(c.phone?'<a href="tel:'+E(c.phone)+'">📞</a><a href="'+wa(c.phone)+'" target="_blank" rel="noopener">💬</a>':'')+'<button data-a="his">📜</button><button data-a="edit">✏️</button></div>'+his+'</div>'}).join('')+(arr.length>ST.lim?'<button class="rb-chips" data-a="more" style="min-height:46px;border-radius:14px;border:1.5px dashed #d0d5dd;background:none;color:inherit;font-weight:800">Mostra altri '+(arr.length-ST.lim)+'…</button>':'')}
function sheet(h){var o=$('#rbOv');var s=document.createElement('div');s.className='rb-s';s.innerHTML='<div>'+h+'</div>';o.appendChild(s);s.addEventListener('click',function(e){if(e.target===s)s.remove()});return s}
function setF(id,v){var e=document.getElementById(id);if(!e)return;e.value=v||'';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}
function form(c){var isNew=!c,s=sheet('<b>'+(isNew?'＋ Nuovo cliente':'✏️ Modifica cliente')+'</b><input id="rfN" placeholder="Nome / citofono" value="'+E(c&&c.name)+'"><input id="rfP" type="tel" placeholder="Telefono" value="'+E(c&&c.phone)+'"><input id="rfA" placeholder="Indirizzo (via, civico)" value="'+E(c&&c.address)+'"><input id="rfT" placeholder="📝 Note (es. suonare 2 volte)" value="'+E(c&&c.note)+'"><div class="r">'+(isNew?'':'<button class="del" data-x="del">🗑️</button>')+'<button data-x="no">Annulla</button><button class="pri" data-x="ok">Salva</button></div>');
 s.addEventListener('click',function(e){var b=e.target.closest('[data-x]');if(!b)return;var x=b.getAttribute('data-x');if(x==='no'){s.remove();return}
 if(x==='del'){if(confirm('Eliminare questo cliente dalla rubrica? (gli ordini restano)')){var i=customerDirectory.indexOf(c);if(i>=0)customerDirectory.splice(i,1);persist();try{if(c.phone&&typeof sb!=='undefined')if(window.bpCust&&window.bpCust.ready)sb.from('customers').delete().eq('phone_key',window.bpCust.key(c.phone)).then(function(r){if(r.error)alert('Non eliminato: '+r.error.message)})}catch(e){}s.remove();list()}return}
 var n=$('#rfN',s).value.trim(),p=$('#rfP',s).value.trim(),a=$('#rfA',s).value.trim(),t=$('#rfT',s).value.trim();if(pk(p).length<6){alert('Il telefono è obbligatorio (almeno 6 cifre).');return}
 if(window.bpCust&&window.bpCust.ready){window.bpCust.formSave(c,isNew,{n:n,p:p,a:a,t:t},function(){s.remove();list()});return}
 if(isNew){var before=customerDirectory.length;upsertCustomerProfile(n,p,a,false,null);if(customerDirectory.length>before)customerDirectory[0].ordersCount=0;var f=customerDirectory.find(function(z){return (p&&pk(z.phone)===pk(p))||(!p&&z.name===n)});if(f&&t)f.note=t;c=f||customerDirectory[0]}
 else{c.name=n;c.phone=p;c.address=a;c.note=t;c.lastSeen=c.lastSeen||Date.now()}
 persist();pushMany([c]);s.remove();list()})}
function importSheet(){var s=sheet('<b>⬆️ Importa clienti</b><div style="font-size:.85em;color:#667085">Incolla una riga per cliente: <i>Nome; Telefono; Indirizzo</i> (anche da Excel/Fogli Google o testo libero come «Mario Rossi 333 1234567 Via Roma 5»). Oppure carica un file .csv / .vcf (rubrica telefono).</div><textarea id="riT" placeholder="Mario Rossi; 333 1234567; Via Roma 5"></textarea><input id="riF" type="file" accept=".csv,.txt,.vcf,text/*"><div id="riP" style="font-weight:800"></div><div class="r"><button data-x="no">Annulla</button><button class="pri" data-x="ok">Importa</button></div>');
 var T=$('#riT',s),P=$('#riP',s);function pv(){var all=parse(T.value),r=all.filter(function(x){return pk(x.phone).length>=6});P.textContent=all.length?'Con telefono: '+r.length+(all.length>r.length?' · senza telefono (saltati): '+(all.length-r.length):''):''}
 T.addEventListener('input',pv);$('#riF',s).addEventListener('change',function(e){var f=e.target.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){T.value=rd.result;pv()};rd.readAsText(f)});
 s.addEventListener('click',function(e){var b=e.target.closest('[data-x]');if(!b)return;if(b.getAttribute('data-x')==='no'){s.remove();return}
 var all=parse(T.value),r=all.filter(function(x){return pk(x.phone).length>=6}),sk=all.length-r.length;if(!r.length){alert('Nessun cliente con telefono riconosciuto.');return}var nw=0,up=0,touched=[];
 if(window.bpCust&&window.bpCust.ready){s.remove();window.bpCust.importMany(r).then(list);return}
 r.forEach(function(x){var before=customerDirectory.length;upsertCustomerProfile(x.name,x.phone,x.address,false,null);if(customerDirectory.length>before){customerDirectory[0].ordersCount=0;nw++;touched.push(customerDirectory[0])}else{up++;var f=customerDirectory.find(function(z){return x.phone&&pk(z.phone)===pk(x.phone)});if(f)touched.push(f)}});
 persist();pushMany(touched);s.remove();list();alert('✅ Importati: '+nw+' nuovi, '+up+' aggiornati.'+(sk?' Saltati senza telefono: '+sk+'.':''))})}
function exportCsv(){var m=index(),rows=[['Nome','Telefono','Indirizzo','Note','Ordini','Totale','Ultimo ordine']];customerDirectory.forEach(function(c){var s=stat(c,m);rows.push([c.name,c.phone,c.address,c.note||'',s.n,s.t.toFixed(2),s.last?dstr(s.last):''])});
 var csv='\ufeff'+rows.map(function(r){return r.map(function(v){return '"'+String(v==null?'':v).replace(/"/g,'""')+'"'}).join(';')}).join('\r\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='rubrica-clienti.csv';document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500)}
function useCust(c){try{switchTab('new')}catch(z){}setTimeout(function(){setF('customer',c.name);setF('phone',c.phone);setF('address',c.address);var n=document.getElementById('notes');if(n&&c.note&&n.value.toLowerCase().indexOf(c.note.toLowerCase())<0)setF('notes',(n.value?n.value+', ':'')+c.note);if(document.activeElement)document.activeElement.blur()},200)}
function onClick(e){var t=e.target.closest('[data-a],[data-f],[data-s]');if(!t)return;
 if(t.hasAttribute('data-f')){ST.f=t.getAttribute('data-f');draw();return}if(t.hasAttribute('data-s')){ST.s=t.getAttribute('data-s');draw();return}
 var a=t.getAttribute('data-a'),card=t.closest('.rb-c'),x=card?ST.view[+card.getAttribute('data-i')]:null;
 if(a==='close')close();else if(a==='mic')voice();else if(a==='new')form(null);else if(a==='imp')importSheet();else if(a==='exp')exportCsv();else if(a==='more'){ST.lim+=60;list()}
 else if(a==='clean'){if(confirm('Rimuovere dalla rubrica i contatti senza telefono? (gli ordini non vengono toccati)')){for(var q=customerDirectory.length-1;q>=0;q--)if(pk(customerDirectory[q].phone).length<6)customerDirectory.splice(q,1);persist();list()}}
 else if(a==='his'&&x){var i=+card.getAttribute('data-i');ST.open=ST.open===i?-1:i;list()}
 else if(a==='edit'&&x)form(x.c);
 else if(a==='use'&&x&&ST.pick){var c0=x.c,cb=ST.pick;close();try{cb(c0)}catch(z){console.warn(z)}}
 else if(a==='use'&&x){var c=x.c;close();useCust(c)}}
/* ---- punti di ingresso ---- */
function mount(){
 var sh=$('#bpMore .sheet');if(sh&&!sh.classList.contains('bm')&&!$('#rbMore',sh)){var f=sh.querySelector('button'),b=document.createElement('button');b.type='button';b.id='rbMore';if(f)b.className=f.className;b.innerHTML='<span class="i">📒</span><span class="l">Rubrica</span>';b.onclick=function(){var m=$('#bpMore');if(m)m.classList.add('hidden');window.bpRubrica()};sh.appendChild(b)}
 var body=$('#rdAccCust .rd-acc-body')||$('#rdAccCust');if(body&&!$('#rbCust')){var c=document.createElement('button');c.type='button';c.id='rbCust';c.textContent='📒 Rubrica clienti · دفتر العملاء';c.style.cssText='width:100%;min-height:46px;margin:0 0 8px;border-radius:12px;font-weight:900;border:2px solid var(--bp-brand,#d92d20);background:var(--bp-card,#fff);color:var(--bp-ink,#101828)';c.onclick=function(){window.bpRubrica()};body.prepend(c)}}
setInterval(mount,1000);setInterval(function(){if($('#rbOv')&&!$('.rb-s'))list()},4000);
window.bpRubrica=open;window.bpRubricaTools={exportCsv:exportCsv,use:useCust}; /* b38.467: usati dalla nuova pagina Clienti (413) */
}catch(x){console.error('[bp] v88',x)} })();
}catch(e){console.error("[bp] bpV88",e)}

