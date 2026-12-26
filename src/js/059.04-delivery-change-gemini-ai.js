/* ================= CALCOLO AUTOMATICO CONSEGNA E RESTO CLIENTE ================= */
function getActiveDeliveryFee(){
 if(el('type')?.value !== 'Consegna') return 0;
 return Number(el('deliveryFeeSelect')?.value || 0);
}

function getItemsSubtotal(){
 var c = 0;
 cart.forEach(function(x){ c += Math.round(Number(x.price || 0) * 100) * Number(x.qty || 0); });
 return c / 100;
}

function getGrandTotal(){
 if(!cart.size) return 0;
 return (Math.round(getItemsSubtotal() * 100) + Math.round(Number(getActiveDeliveryFee() || 0) * 100) + Math.round(getExtraAmount() * 100) - Math.round(getDiscountAmount() * 100) - Math.round(bpPD() * 100)) / 100;
}

function onDeliveryFeeChange(){
 localStorage.setItem('bp_deliv_fee', el('deliveryFeeSelect').value);
 renderCart();
}

function onPaymentMethodChange(){
 let isCash = el('payment').value === 'Contanti';
 el('cashCalcArea').classList.toggle('hidden', !isCash);
 renderCart();
}

function addCashGiven(v){
 var cur = Number(el('cashGivenInput').value || 0);
 setCashGiven(Math.round((cur + Number(v)) * 100) / 100);
}

function setCashGiven(val){
 el('cashGivenInput').value = val > 0 ? val : '';
 renderCart();
}

/* ===== resto automatico: campo vuoto = taglio proposto · '0' = Giusto · numero = scelto dal cassiere ===== */
function bpRestoOpts(t){
 t = Math.round(Number(t || 0) * 100) / 100;
 if(t <= 20) return [20, 30, 50];
 if(t <= 30) return [30, 40, 50];
 var a = Math.ceil(t / 10) * 10;
 var l = [a, a + 10, a < 50 ? 50 : (a + 10 < 100 ? 100 : Math.ceil((a + 20) / 50) * 50)];
 if(l[2] <= l[1]) l[2] = l[1] + 10;
 return l;
}
/* tagli mostrati sui bottoni: sotto i 10 € compare anche il 10 (la proposta automatica resta bpRestoOpts) */
function bpRestoShow(t){
 t = Math.round(Number(t || 0) * 100) / 100;
 if(t > 0 && t < 10) return [10, 20, 50];
 return bpRestoOpts(t);
}
function bpCashRaw(){ return String((el('cashGivenInput') || {}).value || '').trim(); }
function bpCartNet(t){ return Math.max(0, Math.round(((Number(t) || 0) - ((bpBnOf((el('notes') || {}).value, t) || {}).tot || 0)) * 100) / 100); } /* b38.486 */
function bpCashGiven(total){
 total = bpCartNet(total);
 if(!el('payment') || el('payment').value !== 'Contanti') return 0;
 var raw = bpCashRaw();
 if(raw !== '') return Number(raw) || 0;
 if(!(total > 0)) return 0;
 if(el('notes') && BP_PAID_RE.test(el('notes').value)) return 0; /* già pagato: nessun resto suggerito */
 return bpRestoOpts(total)[0];
}
function bpCashTagFor(total){
 if(!el('payment') || el('payment').value !== 'Contanti') return '';
 if(bpCashRaw() === '0') return '[💶 Giusto, nessun resto]';
 var g = bpCashGiven(total); total = bpCartNet(total);
 return g > total + 0.001 ? '[💶 Paga con ' + euro(g) + ' · Resto: ' + euro(Math.round((g - total) * 100) / 100) + ']' : '';
}

/* resto sulla scheda ordine (pagina Ordini) */
function bpCardResto(o, p){
 var st = String(o.status || ''), t = bpNet(o);
 if(bpPayKind(o.payment_method) !== 'cash' || p.paid || st === 'Completato' || st === 'Annullato' || !(t > 0) || String(o.id).indexOf('OFF-') === 0) return '';
 var m = p.cashInfo && p.cashInfo.match(/Paga con\s*[^\d]*(\d+(?:[.,]\d+)?)/i);
 var saved = m ? Number(m[1].replace(',', '.')) : null, exact = /^Giusto/i.test(p.cashInfo || '');
 var opts = bpRestoShow(t), sugV = bpRestoOpts(t)[0];
 if(saved && opts.indexOf(saved) < 0 && saved >= t){ opts.push(saved); opts.sort(function(a, b){ return a - b; }); }
 var h = '<button type="button" data-cashpick="0" class="' + (exact ? 'on' : '') + '"><b>✔ Giusto</b><small>' + euro(t) + '</small></button>';
 opts.forEach(function(v){
  var cls = saved === v ? 'on' : (!p.cashInfo && v === sugV ? 'sug' : '');
  h += '<button type="button" data-cashpick="' + v + '" class="' + cls + '"><b>' + v + ' €</b><small>resto ' + euro(Math.round((v - t) * 100) / 100) + '</small></button>';
 });
 if(window.bpRestoUI) h += '<button type="button" data-cashpick="-1"><b>✏️ ' + bpL('Altro', 'مبلغ تاني') + '</b><small>5–100</small></button>'; /* b38.511 */
 return '<div class="bp-cardresto">' + h + '</div>';
}
async function bpSaveCardCash(o, v, box){
 if(v === -1){ bpRestoUI.order(o, box); return; }
 var t = bpNet(o), old = String(o.notes || '');
 var tag = v > 0 && v > t + 0.001 ? '[💶 Paga con ' + euro(v) + ' · Resto: ' + euro(Math.round((v - t) * 100) / 100) + ']' : '[💶 Giusto, nessun resto]';
 var rest = old.replace(/\s*\[💶[^\]]*\]/g, '').trim();
 var tm = rest.match(/^\[⏰[^\]]*\]/);
 var notes = tm ? (tm[0] + ' ' + tag + ' ' + rest.slice(tm[0].length).trim()).trim() : (tag + ' ' + rest).trim();
 box.querySelectorAll('button').forEach(function(b){ b.disabled = true; });
 try{
  var r = await sb.from('orders').update({notes: notes}).eq('id', o.id).select();
  if(r.error) throw r.error;
  if(!r.data || !r.data.length) throw new Error('ordine non aggiornato (permessi?)');
  o.notes = notes;
  renderOrders();
  await loadOrders();
 }catch(e){
  box.querySelectorAll('button').forEach(function(b){ b.disabled = false; });
  alert('Resto non salvato:\n' + (e.message || e));
 }
}

function updateRestoUI(grandTotal){
 let banner = el('restoResultBanner');
 let valIn = bpCashGiven(grandTotal); grandTotal = bpCartNet(grandTotal);
 if(!banner || el('payment')?.value !== 'Contanti' || !valIn || grandTotal <= 0){
 if(banner) banner.classList.add('hidden');
 return;
 }
 banner.classList.remove('hidden');
 let diff = Math.round((valIn - grandTotal) * 100) / 100;
 if(diff >= 0){
 banner.classList.remove('insufficient');
 el('restoLabel').textContent = `💰 Resto da dare (su ${euro(valIn)}):`;
 el('restoValue').textContent = euro(diff);
 }else{
 banner.classList.add('insufficient');
 el('restoLabel').textContent = `⚠️ Mancano ancora:`;
 el('restoValue').textContent = euro(Math.abs(diff));
 }
}

/* ================= ESTRATTORE UNIVERSALE DA IMMAGINE, AUDIO & TESTO (AI + LOCAL) v11 ================= */
function saveGeminiKey(){
 let k = el('geminiApiKey').value.trim();
 localStorage.setItem('bp_gemini_key', k);
 /* v127: se incolli una chiave vera mentre il proxy è attivo, il proxy si spegne su QUESTO dispositivo: la chiave scritta vale davvero */
 if(k && k !== 'proxy' && localStorage.getItem('bp_gemini_proxy') === '1'){ localStorage.setItem('bp_gemini_proxy', '0'); var __pc = el('bpGemProxyChk'); if(__pc) __pc.checked = false; var __pw = el('bpGemWarn'); if(__pw) __pw.classList.remove('hidden'); }
 var __direct = k && k !== 'proxy' && localStorage.getItem('bp_gemini_proxy') !== '1';
 if(__direct){
 setVoiceMsg('✅ Chiave AI Gemini salvata! Ora puoi estrarre ordini da Foto/Immagini 📷, Vocali WhatsApp e Testi.<br><b style="color:#b42318">⚠️ Attenzione: la chiave resta in chiaro nella memoria di questo browser (visibile a estensioni e script). Meglio attivare il «proxy sicuro» qui sotto: la chiave non resterà nel dispositivo.</b>', 'success');
 var __w = el('bpGemWarn'); if(__w){ __w.classList.remove('hidden'); try{ __w.scrollIntoView({block:'nearest'}); }catch(e){} }
 } else {
 setVoiceMsg('✅ Chiave AI Gemini salvata! Ora puoi estrarre ordini da Foto/Immagini 📷, Vocali WhatsApp e Testi.', 'success');
 }
}

function getSpeechRecognition(){
 return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function setVoiceMsg(msg, kind=''){
 let bar = el('voiceTranscriptBar');
 if(!bar) return;
 bar.classList.remove('hidden','success','error');
 if(kind) bar.classList.add(kind);
 bar.innerHTML = msg;
}

async function toggleCallRecorder(){
 let btn = el('recCallBtn');
 if(isRecordingCall && mediaRecorder){
 mediaRecorder.stop();
 if(voiceRec) try{voiceRec.stop();}catch(e){ bpWarn(e); }
 return;
 }
 try{
 const stream = await navigator.mediaDevices.getUserMedia({audio: {channelCount: 1, echoCancellation: true, noiseSuppression: true}});
 recordedChunks = [];
 try{ mediaRecorder = new MediaRecorder(stream, {audioBitsPerSecond: 32000}); }catch(e){ mediaRecorder = new MediaRecorder(stream); }
 mediaRecorder.ondataavailable = e => { if(e.data && e.data.size > 0) recordedChunks.push(e.data); };
 mediaRecorder.onstop = async () => {
 isRecordingCall = false;
 btn.classList.remove('recording');
 btn.textContent = '🔴 Registra';
 stream.getTracks().forEach(t=>t.stop());
 const audioBlob = new Blob(recordedChunks, {type: mediaRecorder.mimeType || 'audio/webm'});
 let apiKey = (el('geminiApiKey')?.value || localStorage.getItem('bp_gemini_key') || '').trim();
 if(apiKey){
 let b64 = await blobToBase64(audioBlob);
 await analyzeMediaOrTextWithGemini({type:'audio', base64: b64, mimeType: audioBlob.type || 'audio/webm'}, apiKey);
 }else if(el('voiceSmartInput').value.trim()){
 await runFullOrderExtraction(false);
 }else{
 setVoiceMsg('💡 Registrazione completata! Inserisci la Gemini API Key (⚙️ AI) o usa il pulsante 🎙️ Parla Ora.', '');
 el('aiKeyBox').classList.remove('hidden');
 }
 };

 mediaRecorder.start();
 try{ // v51: stop automatico dopo ~2 secondi di silenzio
 const AC = window.AudioContext || window.webkitAudioContext;
 if(AC){
 const ac = new AC(), src = ac.createMediaStreamSource(stream), an = ac.createAnalyser();
 an.fftSize = 1024; src.connect(an);
 const buf = new Uint8Array(an.fftSize), t0 = Date.now();
 let floor = 0, nCal = 0, thr = 0.02, spoke = false, quietSince = 0;
 const iv = setInterval(() => {
 an.getByteTimeDomainData(buf);
 let sum = 0; for(let i = 0; i < buf.length; i++){ const v = (buf[i] - 128) / 128; sum += v * v; }
 const rms = Math.sqrt(sum / buf.length), el0 = Date.now() - t0;
 if(el0 < 700){ floor += rms; nCal++; if(el0 >= 600 && nCal){ thr = Math.max(0.02, (floor / nCal) * 2.5); } return; }
 if(rms > thr){ spoke = true; quietSince = 0; }
 else if(spoke){
 if(!quietSince) quietSince = Date.now();
 if(Date.now() - quietSince > 2200){ clearInterval(iv); try{ if(mediaRecorder && mediaRecorder.state === 'recording') toggleCallRecorder(); }catch(e){ bpWarn(e); } }
 }
 if(el0 > 120000){ clearInterval(iv); try{ if(mediaRecorder && mediaRecorder.state === 'recording') toggleCallRecorder(); }catch(e){ bpWarn(e); } }
 }, 150);
 mediaRecorder.addEventListener('stop', () => { clearInterval(iv); try{ ac.close(); }catch(e){} });
 }
 }catch(e){ bpWarn(e); }
 isRecordingCall = true;
 btn.classList.add('recording');
 btn.textContent = '⏹️ Stop & Estrai';
 setVoiceMsg('🔴 Registrazione audio in corso... Parla pure e premi <strong>Stop & Estrai</strong> quando hai finito.', '');

 const SR = getSpeechRecognition();
 if(SR){
 try{
 voiceRec = new SR();
 voiceRec.lang = bpVoiceLang();
 voiceRec.continuous = true;
 voiceRec.interimResults = true;
  voiceRec.maxAlternatives = 5;
 voiceRec.onresult = (ev)=>{
 let txt = '';
 for(let i=0;i<ev.results.length;i++) txt += ev.results[i][0].transcript + ' ';
 el('voiceSmartInput').value = txt.trim();
 };
 voiceRec.start();
 }catch(e){ bpWarn(e); }
 }
 }catch(err){
 setVoiceMsg('❌ Impossibile accedere al microfono: ' + esc(err.message), 'error');
 }
}

/* Estrae SOLO il numero di telefono dal nome file di una registrazione chiamata
   (es. "Registrazione chiamata +390341348967_261110_154853.m4a" -> "0341348967").
   Ignora nomi, date e orari. Nessun numero valido -> "". */
function extractPhoneFromFilename(filename){
 try{
 let n = String(filename || '').replace(/^.*[\\\/]/, '');
 n = n.replace(/\.(m4a|mp3|ogg|oga|opus|wav|aac|amr|3gp|webm|mp4|flac|wma)$/i, '');
 n = n.replace(/[_\-\s]?\d{6}[_\-]\d{6}\s*$/, '');
 let m = n.match(/(?:\+|00)?\d[\d\s.\-()]{7,}\d/g) || [];
 for(let i = 0; i < m.length; i++){
 let raw = m[i], hasPrefix = /^(\+|00)/.test(raw.trim());
 let d = raw.replace(/\D/g, '');
 if(/^0039/.test(d)) d = d.slice(4);
 else if(hasPrefix && /^39/.test(d)) d = d.slice(2);
 else if(d.length >= 12 && /^39/.test(d)) d = d.slice(2);
 if(d.length >= 9 && d.length <= 11 && /^[03]/.test(d)) return d;
 }
 }catch(e){ try{ bpWarn(e); }catch(_){} }
 return '';
}

async function handleAudioFileUpload(input){
 let file = input.files && input.files[0];
 if(!file) return;
 window.__lastUploadedAudioPhone = extractPhoneFromFilename(file.name);
 let apiKey = (el('geminiApiKey')?.value || localStorage.getItem('bp_gemini_key') || '').trim();
 if(!apiKey){
 el('aiKeyBox').classList.remove('hidden');
 el('geminiApiKey').focus();
 setVoiceMsg('🔑 Per estrarre l\'ordine da un file audio WhatsApp, incolla la tua <strong>Gemini API Key</strong> nella casella qui sopra!', '');
 input.value = '';
 return;
 }
 let b64 = await blobToBase64(file);
 try{
 await analyzeMediaOrTextWithGemini({type:'audio', base64: b64, mimeType: file.type || 'audio/mp3'}, apiKey);
 }finally{
 window.__lastUploadedAudioPhone = ''; /* non riusare il numero per registrazioni successive */
 }
 input.value = '';
}

/* v53: audio -> 16 kHz mono WAV nel browser (Web Audio API) prima dell'upload.
   Si usa il WAV solo se e' davvero piu' leggero dell'originale (un m4a/opus gia' molto compresso resta com'e'). Qualsiasi errore -> originale. */
async function gemDownsampleAudio(b64, mime){
 try{
  const AC = window.AudioContext || window.webkitAudioContext, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if(!AC || !OAC) return { base64: b64, mimeType: mime, note: '' };
  const bin = atob(b64), u8 = new Uint8Array(bin.length);
  for(let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const ac = new AC();
  let buf;
  try{ buf = await new Promise((ok, ko) => { const p = ac.decodeAudioData(u8.buffer.slice(0), ok, ko); if(p && p.catch) p.catch(ko); }); }
  finally{ try{ ac.close(); }catch(e){} }
  const RATE = 16000, len = Math.max(1, Math.ceil(buf.duration * RATE));
  const off = new OAC(1, len, RATE); // 1 canale = downmix automatico a mono
  const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start(0);
  const ch = (await off.startRendering()).getChannelData(0);
  const wav = new ArrayBuffer(44 + ch.length * 2), dv = new DataView(wav);
  const ws = (o, s) => { for(let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); dv.setUint32(4, 36 + ch.length * 2, true); ws(8, 'WAVE'); ws(12, 'fmt ');
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, RATE, true); dv.setUint32(28, RATE * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
  ws(36, 'data'); dv.setUint32(40, ch.length * 2, true);
  for(let i = 0, o = 44; i < ch.length; i++, o += 2){ const s = Math.max(-1, Math.min(1, ch[i])); dv.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
  const bytes = new Uint8Array(wav); let s2 = '';
  for(let i = 0; i < bytes.length; i += 0x8000) s2 += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  const out = btoa(s2);
  if(out.length >= b64.length) return { base64: b64, mimeType: mime, note: '' }; // l'originale e' gia' piu' leggero
  return { base64: out, mimeType: 'audio/wav', note: `${Math.round(b64.length / 1024)}KB → ${Math.round(out.length / 1024)}KB` };
 }catch(e){ try{ bpWarn(e); }catch(_){} return { base64: b64, mimeType: mime, note: '' }; }
}

function blobToBase64(blob){
 return new Promise((resolve,reject)=>{
 const reader = new FileReader();
 reader.onloadend = () => resolve(String(reader.result).split(',')[1]);
 reader.onerror = reject;
 reader.readAsDataURL(blob);
 });
}

/* ================= v46: MOTORE GEMINI (modelli aggiornati, retry intelligenti, schema JSON, timeout) ================= */
/* v54: modelli FISSI (niente piu' scoperta dinamica, che pescava gemini-2.5-pro => errore "no longer available to new users").
   Principale: gemini-2.5-flash (veloce). Fallback automatico, solo se serve: gemini-3.1-pro-preview. */
const GEM_PREFERRED_MODEL = 'gemini-3.8-flash'; /* v127: Google: «gemini-2.5-flash non è più disponibile ai nuovi utenti → usa gemini-3.8-flash» */
const GEM_FALLBACK_MODEL = 'gemini-3.1-flash-lite';
const GEM_LITE_MODEL = 'gemini-3.5-flash-lite'; /* v125: quota separata e più alta: se flash è in 429, lite risponde */
/* b38.444: via i modelli che non rispondono piu' (2.5-flash chiuso, 3.1-pro senza quota). Quattro famiglie separate: se una e' piena si passa subito all'altra */
const GEM_FALLBACK_MODELS = [GEM_PREFERRED_MODEL, GEM_LITE_MODEL, 'gemini-3.6-flash', GEM_FALLBACK_MODEL, 'gemini-flash-latest'];
const __gemCool = {}; /* modello occupato: per un minuto va in fondo alla fila */
function gemCool(m, ms){ __gemCool[m] = Date.now() + (ms || 60000); }
try{ localStorage.removeItem('bp_gemini_models_v53'); var __okm = localStorage.getItem('bp_gemini_model_ok'); if(__okm && GEM_FALLBACK_MODELS.indexOf(__okm) < 0) localStorage.removeItem('bp_gemini_model_ok'); }catch(e){}
const GEM_BAD_MODEL_RE = /image|tts|live|embedding|imagen|veo|audio|robotics|computer-use|omni|lyria|learnlm|gemma|aqa|customtools|-exp|exp-/i;
const __gemDead = new Set();
let __gemBusy = false;

const waitMs = ms => new Promise(res => setTimeout(res, ms));

// sceglie una rosa diversificata: 2 flash migliori + 1 pro + 1 flash-lite (cosi' se uno e' sovraccarico c'e' un'alternativa vera)

// fetch con timeout reale (funziona anche attraverso il proxy Supabase, che ignora AbortSignal)
function gemFetch(url, opts, timeoutMs){
 const ctl = new AbortController();
 let timer;
 const timeout = new Promise((_, rej) => { timer = setTimeout(() => { try{ ctl.abort(); }catch(e){} rej(new Error('Timeout: il server AI non ha risposto in tempo')); }, timeoutMs); });
 return Promise.race([fetch(url, Object.assign({}, opts, { signal: ctl.signal })), timeout]).finally(() => clearTimeout(timer));
}

function gemL(it, ar){ return window.bpL ? window.bpL(it, ar) : it; }
function gemRetryLast(){ const p = window.__gemLast; if(!p || __gemBusy) return; analyzeMediaOrTextWithGemini(Object.assign({}, p), (el('geminiApiKey')?.value || localStorage.getItem('bp_gemini_key') || '')); }
document.addEventListener('click', e => { if(e.target && e.target.closest && e.target.closest('.gem-re')) gemRetryLast(); }); /* anche nella copia del messaggio dentro «Ordine intelligente» */
async function getAvailableGeminiModels(apiKey){
 /* v54: lista fissa [gemini-2.5-flash, gemini-3.1-pro-preview]. Nessuna chiamata a /models, nessun gemini-2.5-pro. */
 let list = GEM_FALLBACK_MODELS.filter(m => !__gemDead.has(m));
 if(!list.length){ __gemDead.clear(); list = GEM_FALLBACK_MODELS.slice(); }
 const now = Date.now(), busy = m => (__gemCool[m] || 0) > now; /* b38.444: prima i modelli liberi, poi quelli appena risultati occupati */
 return list.filter(m => !busy(m)).concat(list.filter(busy).sort((a, b) => __gemCool[a] - __gemCool[b]));
}

function gemAudioMime(m){
 let s = String(m || '').split(';')[0].trim().toLowerCase();
 if(!s || s === 'application/octet-stream') return 'audio/mp3';
 if(s === 'audio/x-m4a' || s === 'audio/m4a' || s === 'audio/mp4a-latm') return 'audio/mp4';
 if(s === 'audio/opus') return 'audio/ogg';
 if(s === 'audio/x-wav' || s === 'audio/wave') return 'audio/wav';
 if(s === 'audio/mpeg3' || s === 'audio/x-mpeg-3') return 'audio/mp3';
 return s;
}

const GEM_TEMPERATURE = 0.1; // v53: quasi deterministico ma senza blocchi di ripetizione
const GEM_AUTO_TIME_MIN = 25; // orario non indicato / relativo ("tra 20 minuti", "prima possibile") => ora attuale + 25 min
const GEM_SCHEMA = {
  type: 'OBJECT',
  properties: {
    ordine_presente: { type: 'BOOLEAN' },
    tipo:      { type: 'STRING', enum: ['consegna', 'ritiro', 'tavolo'] }, /* b38.437: campi chiesti dal prompt ma assenti dallo schema = Google non li restituiva mai */
    tavolo:    { type: 'INTEGER', nullable: true },
    trascrizione: { type: 'STRING' },
    telefono_piattaforma: { type: 'STRING' },
    codice_verifica: { type: 'STRING' },
    orario:    { type: 'STRING', nullable: true },
    cliente:   { type: 'STRING' },
    telefono:  { type: 'STRING' },
    indirizzo: { type: 'STRING' },
    note:      { type: 'STRING' },
    uncertainFields: { type: 'ARRAY', items: { type: 'STRING' } },
    numero_menu: { type: 'INTEGER' },
    piattaforma: { type: 'STRING' },
    numero_ordine_piattaforma: { type: 'STRING' },
    totale_piattaforma: { type: 'NUMBER', nullable: true },
    pagamento: { type: 'STRING' },
    righe: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          quantita:  { type: 'INTEGER' },
          nome:      { type: 'STRING' },
          formato:   { type: 'STRING', enum: ['Normale', 'Maxi', 'Baby'] },
          is_menu:   { type: 'BOOLEAN' },
          modifiche: { type: 'STRING' },
          nel_menu:  { type: 'BOOLEAN' },
          detto:     { type: 'STRING' },
          dubbio:    { type: 'BOOLEAN' },
          gusti: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                quarti:    { type: 'INTEGER' },
                nome:      { type: 'STRING' },
                nel_menu:  { type: 'BOOLEAN' },
                modifiche: { type: 'STRING' }
              },
              required: ['quarti', 'nome']
            }
          }
        },
        required: ['quantita', 'nome', 'formato', 'is_menu', 'modifiche']
      }
    }
  },
  required: ['ordine_presente', 'tipo', 'orario', 'cliente', 'telefono', 'indirizzo', 'note', 'uncertainFields', 'numero_menu', 'righe']
};
let __gemSrcText = ''; // testo originale (solo input testuale): per leggere "due menu pizza" anche se il modello non lo distribuisce
let __gemSys = ''; // System Prompt corrente (impostato in analyzeMediaOrTextWithGemini)

/* ora italiana attuale + N minuti, arrotondata al quarto d'ora successivo (come il menu a tendina dell'orario) -> "HH:MM" */
function gemRomeTimePlus(minutes){
  const d = new Date(Date.now() + minutes * 60000);
  let h, m;
  try{
    const p = new Intl.DateTimeFormat('it-IT', { timeZone: (bpTplGet('locale.timezone','') || undefined), hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d);
    h = parseInt(p.find(x => x.type === 'hour').value, 10) % 24;
    m = parseInt(p.find(x => x.type === 'minute').value, 10);
  }catch(e){ h = d.getHours(); m = d.getMinutes(); }
  m = Math.ceil(m / 15) * 15;
  if(m === 60){ m = 0; h = (h + 1) % 24; }
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

/* Prosciutto = Prosciutto cotto: sulla pizza Prosciutto (non crudo) l'extra "prosciutto"/"prosciutto cotto"/"cotto" e' l'ingrediente base, mai un'aggiunta */
function gemDedupeBaseExtras(prodName, add){
  const nm = String(prodName || '').toLowerCase();
  if(!/prosciutto/.test(nm) || /crudo/.test(nm)) return add || [];
  return (add || []).filter(a => !/^\s*(prosciutto(\s+cotto)?|cotto)\s*$/i.test(String(a).normalize('NFD').replace(/[\u0300-\u036f]/g, '')));
}

/* MENU DISTRIBUTIVO: "due menu pizza: una X e una Y" => il Menu vale per TUTTE le pizze Normale fino a coprire il numero richiesto */
function gemMenuCountFromText(txt){
  const W = { un: 1, uno: 1, una: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8 };
  let n = 0; const re = /\b(\d{1,2}|un[oa]?|due|tre|quattro|cinque|sei|sette|otto)\s+men[uù]\b/ig; let m;
  while((m = re.exec(String(txt || '')))){ const k = m[1].toLowerCase(); n += /^\d/.test(k) ? parseInt(k, 10) : (W[k] || 0); }
  return n;
}
function gemSpreadMenuIntent(righe, count, menuList){
  righe = (Array.isArray(righe) ? righe : []).map(r => Object.assign({}, r));
  count = Math.max(parseInt(count, 10) || 0, 0);
  if(!count) return righe;
  const isNormal = r => !/maxi|baby|bambin|piccol/i.test(String(r.formato || ''));
  const isMenuRow = r => r.is_menu === true || /^true$/i.test(String(r.is_menu)) || /^men[uù]\b/i.test(String(r.nome || ''));
  const eligible = r => {
    if(!isNormal(r)) return false;
    const nm = String(r.nome || '').replace(/^men[uù]\s+/i, '');
    const pm = (menuList || []).find(p => gemNorm(p.name) === gemNorm(nm));
    return !pm || /pizz/i.test(String(pm.category || pm.name || ''));
  };
  let have = 0; righe.forEach(r => { if(isMenuRow(r) && isNormal(r)) have += Math.max(parseInt(r.quantita, 10) || 1, 1); });
  let need = count - have; if(need <= 0) return righe;
  const out = [];
  righe.forEach(r => {
    const q = Math.max(parseInt(r.quantita, 10) || 1, 1);
    if(need > 0 && !isMenuRow(r) && eligible(r)){
      const take = Math.min(q, need); need -= take;
      out.push(Object.assign({}, r, { quantita: take, is_menu: true }));
      if(q > take) out.push(Object.assign({}, r, { quantita: q - take, is_menu: false }));
    }else out.push(r);
  });
  return out;
}

/* Adattatore: JSON della pizzeria -> oggetto interno usato da review + carrello */
function gemNormalizeOrder(o){
  if(!o || typeof o !== 'object') return o;
  if(Array.isArray(o.items) && !Array.isArray(o.righe)) return o; // vecchio formato: lascia com'è
  const str = v => (v == null ? '' : String(v)).trim();
  let menuList = [];
  try{ menuList = getActiveMenu() || []; }catch(e){}
  const t = str(o.tipo).toLowerCase();
  const __pl = (function(){ const x = str(o.piattaforma).toLowerCase(); return /deliveroo/.test(x) ? 'Deliveroo' : (/glovo/.test(x) ? 'Glovo' : (/just\s*-?\s*eat/.test(x) ? 'Just Eat' : '')); })();
  const __tnum = (function(){ const n = parseInt(str(o.tavolo).replace(/\D/g, ''), 10); return n >= 1 && n <= 99 ? n : 0; })();
  let __rt = null; try{ if(window.bpvExtractRoute && typeof __gemSrcText === 'string' && __gemSrcText) __rt = window.bpvExtractRoute(__gemSrcText); }catch(_e){}
  let orderType = __pl ? 'Asporto' : ((__tnum || /tavol/.test(t) || /\b(?:mangia|mangio|mangiamo|mangiare)\s+(?:qui|qua|dentro)\b|\bsul\s+posto\b|\bqui\s+dentro\b/i.test(String(__gemSrcText || t))) ? 'Tavolo' : (/consegna|domicilio/.test(t) ? 'Consegna' : (/ritiro|asporto|banco|porto\s+via|portare\s+via|portarl[oa]\s+via|da\s+portare|d'asporto|sporto/.test(t) ? 'Asporto' : '')));
  let tableNo = orderType === 'Tavolo' ? (__tnum || '') : '';
  if(!__pl && __rt){ /* frase esplicita nel testo: tavolo N / al banco battono il modello; ritiro/asporto generico solo se il modello non ha deciso */
   if(__rt.type === 'Tavolo' && __rt.table){ orderType = 'Tavolo'; tableNo = Number(__rt.table); }
   else if(__rt.type === 'Asporto' && __rt.banco){ orderType = 'Asporto'; tableNo = ''; }
   else if(__rt.type === 'Tavolo' && __rt.strong){ orderType = 'Tavolo'; tableNo = ''; } /* b38.7: "mangiamo qui" & co. battono il modello */
   else if(!orderType && __rt.type){ orderType = __rt.type; tableNo = __rt.table ? Number(__rt.table) : ''; }
  }

  const __menuN = Math.max(parseInt(o.numero_menu, 10) || 0, gemMenuCountFromText(__gemSrcText));
  const items = gemSpreadMenuIntent(o.righe, __menuN, menuList).map(r => {
    r = r || {};
    /* v122: pizza a gusti / metà metà = UNA riga con i quarti (mai quantità N, mai righe separate) */
    const __gs = (Array.isArray(r.gusti) ? r.gusti : []).filter(g => g && str(g.nome));
    /* b38.5: «Pizza Kebab» + modifica «metà Patatosa» / «mezza patatosa» = pizza metà metà (Kebab / Patatosa) */
    try{
     const __hm = !__gs.length && /^(?:\s*[+]?\s*)?(?:l'altra\s+)?(?:met[àa]|mezza)\s+(?!e\b|met)(?:pizza\s+)?([A-Za-zÀ-ù'’ ]{3,40})$/i.exec(str(r.modifiche));
     if(__hm && str(r.nome) && !/gust|met[àa]/i.test(str(r.nome))){
      __gs.push({ quarti: 1, nome: str(r.nome), nel_menu: r.nel_menu !== false, modifiche: '' }, { quarti: 1, nome: __hm[1].trim(), nel_menu: true, modifiche: '' });
      r.modifiche = ''; r.nome = 'Pizza metà metà';
     }
    }catch(_e){}
    const __n0 = str(r.nome), __txt0 = __n0 + ' ' + str(r.modifiche);
    if(__gs.length || /(^|\s)(2|3|4|due|tre|quattro)\s+gusti\b|\bmet[àa]\s*(e|\/)?\s*met[àa]\b|\b(divisa|diviso)\s+a\s+met[àa]\b|^\s*gust[io]\s*$/i.test(__txt0)){
      const __W = { due: 2, tre: 3, quattro: 4 };
      const __mm = /(\d|due|tre|quattro)\s+gusti\b/i.exec(__txt0);
      let __N = __mm ? (/^\d/.test(__mm[1]) ? parseInt(__mm[1], 10) : __W[__mm[1].toLowerCase()]) : (/met[àa]/i.test(__txt0) ? 2 : 0);
      /* b38.6: gusto «patatine / con patatine / patate» = la pizza del menu con le patatine (es. Patatosa), non una porzione */
      try{
       __gs.forEach(g => {
        if(/^\s*(?:con\s+(?:le\s+)?)?(?:patatine|patate)(?:\s+fritte)?\s*$/i.test(str(g.nome)) || /^\s*patatos[ao]\s*$/i.test(str(g.nome))){
         const __pz = menuList.filter(p => /pizz/i.test(String(p.category || '')) && !/^\s*men[uù]\b/i.test(String(p.name || '')));
         const __hit = __pz.find(p => /^\s*(?:pizza\s+)?patatos/i.test(String(p.name || ''))) || __pz.filter(p => /patat/i.test(String(p.name || '')) && String(p.name || '').split(/\s+/).length <= 2)[0];
         if(__hit){ g.nome = __hit.name; g.nel_menu = true; }
        }
       });
      }catch(_e){}
      /* b38.6: due gusti con le stesse parti (2/4 + 2/4) = metà e metà */
      if(__gs.length === 2 && (parseInt(__gs[0].quarti, 10) || 1) === (parseInt(__gs[1].quarti, 10) || 1) && !/(^|\s)(3|4|tre|quattro)\s+gusti\b/i.test(str(r.modifiche))){ __gs[0].quarti = 1; __gs[1].quarti = 1; __N = 2; }
      const __sum = __gs.reduce((a, g) => a + Math.max(parseInt(g.quarti, 10) || 1, 1), 0);
      if(!(__N >= 2 && __N <= 4)) __N = (__sum >= 2 && __sum <= 4) ? __sum : 4;
      const __fm = str(r.formato).toLowerCase();
      return {
        name: __N === 2 ? 'Pizza metà metà' : 'Pizza ' + __N + ' gusti',
        quantity: Math.max(parseInt(r.quantita, 10) || 1, 1),
        size: /maxi/.test(__fm) ? 'Maxi' : (/baby|bambin|piccol/.test(__fm) ? 'Baby' : 'Normale'),
        menu: false, removed: [], added: [],
        rawText: __n0, confidence: 'high',
        gusti: __gs, gustiN: __N, gustiText: __gs.length ? '' : __txt0
      };
    }
    let nome = str(r.nome);
    let __tail = '';
    if(!menuList.some(p => gemNorm(p.name) === gemNorm(nome))){
      nome = nome.replace(/\s*[,;]?\s*\b(senza|senz'|togli|aggiungi)\b\s+.*$/i, function(m){ __tail = m.replace(/^[\s,;]+/, ''); return ''; }).trim();
    }
    const fmt = str(r.formato).toLowerCase();
    // formato (dimensione) e is_menu (pasto con patatine + bibita) sono indipendenti
    // Baby = stesso prezzo e ingredienti del Normale; e' solo un avviso per il pizzaiolo (impasto piu' piccolo).
    // Qui resta il tag 'Baby' (review, carrello, comanda); il prezzo Normale viene applicato all'inserimento nel carrello.
    let size = /maxi/.test(fmt) ? 'Maxi' : (/baby|bambin|piccol/.test(fmt) ? 'Baby' : 'Normale');
    if(size === 'Normale' && /\bbaby\b|per\s+bambin/i.test(nome)){ size = 'Baby'; nome = nome.replace(/\b(pizza\s+)?baby\b|\bper\s+(il\s+)?bambin[oi]\b/ig, '').replace(/\s{2,}/g, ' ').trim(); }
    let isMenu = r.is_menu === true || /^true$/i.test(str(r.is_menu)) || /^men/i.test(fmt) /* vecchio formato */ || /^men[uù]\b/i.test(nome);
    nome = nome.replace(/^men[uù]\s+/i, '').trim();
    // prodotto-menu a listino (es. "Menu Kebab"): usa quello e non applicare il flag +Bibita +Patatine
    if(isMenu){
      const lm = menuList.find(p => gemNorm(p.name) === gemNorm('Menu ' + nome));
      if(lm){ nome = lm.name; isMenu = false; }
    }
    // MENU: solo formato Normale (mai Maxi/Baby) -> bibita + patatine, +3,00 EUR sul prezzo Normale
    if(size !== 'Normale') isMenu = false;
    const mods = gemParseMods([str(r.modifiche), __tail].filter(Boolean).join(', '));
    const __pm = menuList.find(p => gemNorm(p.name) === gemNorm(nome));
    mods.add = gemDedupeBaseExtras(__pm ? __pm.name : nome, mods.add);
    return {
      name: nome,
      quantity: Math.max(parseInt(r.quantita, 10) || 1, 1),
      size, menu: isMenu,
      removed: mods.rem, added: mods.add,
      rawText: str(r.detto) || str(r.nome), confidence: r.dubbio === true ? 'low' : 'high'
    };
  }).filter(it => it.name);

  // campi incerti: nomi italiani del JSON -> nomi interni usati dalla review (❓)
  const UNC = { cliente: 'customerName', customername: 'customerName', telefono: 'phone', phone: 'phone',
    indirizzo: 'address', address: 'address', orario: 'deliveryTime', deliverytime: 'deliveryTime', note: 'notes', notes: 'notes' };
  const unc = [...new Set((Array.isArray(o.uncertainFields) ? o.uncertainFields : []).map(x => UNC[str(x).toLowerCase()]).filter(Boolean))];

  // orario nullo (relativo / non indicato) => ora attuale + 25 minuti
  let deliveryTime = str(o.orario);
  if(/^null$/i.test(deliveryTime)) deliveryTime = '';
  const autoTime = !deliveryTime;
  if(autoTime) deliveryTime = gemRomeTimePlus(GEM_AUTO_TIME_MIN);

  const __flagNo = (o.ordine_presente === false || /^false$/i.test(str(o.ordine_presente)));
  return {
    noOrder: __flagNo || items.length === 0,
    customerName: str(o.cliente) || ((orderType === 'Asporto' && __rt && __rt.name) ? __rt.name : ''),
    phone: str(o.telefono).replace(/\D/g, ''),
    orderType, tableNo, deliveryTime, __autoTime: autoTime,
    paymentMethod: (function(){ const x = str(o.pagamento).toLowerCase(); if(__pl) return /contant|cash|alla\s+consegna|non\s+(?:e'|è|ancora\s+)?\s*pagat|da\s+pagare|da\s+incassare/.test(x) ? 'Contanti' : 'Altro'; /* b38.529: app = pagato, salvo «si paga qui» */ if( /\bapp\b|online|gi[aà]\s+pagat/.test(x)) return 'Altro'; /* b38.7: con l'app / online / già pagato */ return /contant|cash|alla\s+consegna/.test(x) ? 'Contanti' : (/online|carta|bancomat|\bpos\b|pagat/.test(x) ? 'Carta' : ''); })(), cashGiven: 0,
    platform: __pl,
    platformOrderNo: str(o.numero_ordine_piattaforma).replace(/^#/, ''),
    platformTotal: (function(){ const n = parseFloat(String(o.totale_piattaforma == null ? '' : o.totale_piattaforma).replace(',', '.')); return isNaN(n) || n <= 0 ? 0 : Math.round(n * 100) / 100; })(),
    address: (__pl || orderType === 'Tavolo') ? '' : str(o.indirizzo),
    platformAddress: __pl ? str(o.indirizzo) : '',
    platformPhone: __pl ? str(o.telefono_piattaforma).replace(/[^\d+ ]/g, '').replace(/\s+/g, ' ').trim() : '',
    platformCode: __pl ? str(o.codice_verifica).replace(/[^\d ]/g, '').replace(/\s+/g, ' ').trim() : '',
    notes: str(o.note),
    uncertainFields: unc,
    transcript: str(o.trascrizione),
    items
  };
}

function gemExtractText(data){
 const parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
 return parts.filter(p => !p.thought && typeof p.text === 'string').map(p => p.text).join('');
}
function gemParseJson(txt){
 let s = String(txt || '').trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
 try{ return JSON.parse(s); }catch(e){}
 const a = s.indexOf('{'), b = s.lastIndexOf('}');
 if(a >= 0 && b > a){ try{ return JSON.parse(s.slice(a, b + 1)); }catch(e){} }
 return null;
}

// Una chiamata a UN modello, con retry mirati. Ritorna {ok, parsed} oppure {ok:false, kind:'fatal'|'dead'|'quota'|'next', msg}
async function gemCallModel(model, apiKey, parts, timeoutMs){
 let schemaOn = true, thinkOn = true, lastMsg = '';
 /* v53: thinking spento dove possibile. 2.5-flash/flash-lite: thinkingBudget 0. 2.5-pro non puo' scendere sotto 128. Gemini 3.x: thinkingLevel (minimal per flash, low per pro). */
 const __thinkCfg = /gemini-2\.5-pro/.test(model) ? { thinkingBudget: 128 }
   : /gemini-2\.5/.test(model) ? { thinkingBudget: 0 }
   : /lite/.test(model) ? { thinkingLevel: 'minimal' } : { thinkingLevel: 'low' }; /* b38.228: i flash nuovi rifiutano «minimal» */
 for(let attempt = 1; attempt <= 3; attempt++){
 let resp, data;
 try{
 const body = { contents: [{ role: 'user', parts }], generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 4096 } }; /* b38.444: temperature tolta, i modelli nuovi non la usano */
 if(__gemSys) body.systemInstruction = { parts: [{ text: __gemSys }] };
 if(schemaOn) body.generationConfig.responseSchema = GEM_SCHEMA;
 if(thinkOn) body.generationConfig.thinkingConfig = __thinkCfg; // v53: zero ragionamento = risposta immediata
 resp = await gemFetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
 { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, timeoutMs);
 data = await resp.json();
 }catch(e){
 lastMsg = e.message || 'Errore di rete';
 if(typeof navigator !== 'undefined' && navigator.onLine === false) return { ok: false, kind: 'fatal', msg: 'Nessuna connessione internet.' };
 if(/^Timeout/.test(lastMsg)){ gemCool(model); return { ok: false, kind: 'next', msg: lastMsg }; } /* b38.444: niente seconda attesa sullo stesso modello lento */
 if(attempt < 2){ await waitMs(500); continue; }
 return { ok: false, kind: 'next', msg: lastMsg };
 }

 if(data && data.error){
 const err = (typeof data.error === 'string') ? { message: data.error } : data.error;
 const code = Number(err.code || resp.status || 0);
 const msg = String(err.message || '');
 const det = JSON.stringify(err.details || '');
 lastMsg = msg || ('Errore ' + code);
 if((code === 400 && /api key not valid|API_KEY_INVALID/i.test(msg + det)) || code === 401)
 return { ok: false, kind: 'fatal', msg: 'Chiave API Gemini non valida o scaduta. Controllala in ⚙️ AI.' };
 if(code === 403 && /api key|leaked|suspended|referer|referrer|ip address|disabled|billing/i.test(msg))
 return { ok: false, kind: 'fatal', msg: 'Chiave API Gemini non autorizzata: ' + msg };
 /* b38.228: «Thinking level … is not supported» non significa modello spento: si riprova senza thinkingConfig */
 if(code === 400 && thinkOn && /thinking/i.test(msg)){ thinkOn = false; attempt--; continue; }
 if(code === 404 || /no longer available|not found|not supported|deprecated|shut ?down/i.test(msg)){
 __gemDead.add(model);
 if(localStorage.getItem('bp_gemini_model_ok') === model) localStorage.removeItem('bp_gemini_model_ok');
 try{ localStorage.removeItem('bp_gemini_models_v53'); }catch(e){}
 return { ok: false, kind: 'dead', msg: lastMsg };
 }
 if(code === 400 && thinkOn){ thinkOn = false; continue; } // il modello/proxy non accetta thinkingConfig
 if(code === 400 && schemaOn){ schemaOn = false; continue; } // schema/parametri non accettati (modello o proxy): riprova senza
 if(code === 429){
 const mm = det.match(/"retryDelay":"([\d.]+)s"/);
 const delay = mm ? Number(mm[1]) * 1000 : null;
 gemCool(model, Math.max(delay || 0, 60000)); /* b38.444: subito il prossimo modello */
 return { ok: false, kind: 'quota', msg: lastMsg };
 }
 if(code >= 500){
 gemCool(model); /* b38.444: sovraccarico = subito il prossimo modello, senza ritentare qui */
 return { ok: false, kind: 'next', msg: lastMsg };
 }
 return { ok: false, kind: 'next', msg: lastMsg };
 }

 const br = data && data.promptFeedback && data.promptFeedback.blockReason;
 if(br) return { ok: false, kind: 'next', msg: 'Contenuto non elaborabile dall\'AI (' + br + ')' };
 const fr = data && data.candidates && data.candidates[0] && data.candidates[0].finishReason;
 const parsed = gemNormalizeOrder(gemParseJson(gemExtractText(data)));
 if(!parsed || typeof parsed !== 'object'){
 lastMsg = fr === 'MAX_TOKENS' ? 'Risposta AI troncata' : 'Risposta AI non valida';
 if(attempt < 2){ await waitMs(500); continue; }
 return { ok: false, kind: 'next', msg: lastMsg };
 }
 return { ok: true, parsed };
 }
 return { ok: false, kind: 'next', msg: lastMsg || 'Errore sconosciuto' };
}

function gemBuildMenuText(){
 /* v53: menu compatto = id | nome ufficiale | alias (nomi appresi dallo staff). Niente prezzi ne' ingredienti: meno token, risposta piu' veloce. */
 let al = {}; try{ al = gemAliasLoad(); }catch(e){}
 const byId = {}; Object.keys(al).forEach(k => { (byId[String(al[k])] = byId[String(al[k])] || []).push(k); });
 return getActiveMenu().map(p => {
  const a = (byId[String(p.id)] || []).filter(x => x !== gemNorm(p.name)).slice(0, 4);
  return `${p.id}|${p.name}` + (a.length ? '|' + a.join(',') : '');
 }).join('\n');
}

function gemBuildPrompt(type){
 let menuText = '', extras = '';
 try{ menuText = gemBuildMenuText(); }catch(e){}
 try{ extras = (getAllKnownIngredients() || []).slice(0, 60).join(', '); }catch(e){}
 const __P = `Sei un assistente AI specializzato nella gestione comande e cassa per una pizzeria italiana ("${bpBrandFull()}").
Il tuo compito è analizzare la trascrizione audio di una telefonata (o un messaggio/foto d'ordine) ed estrarre i dati esatti dell'ordine in un formato JSON strutturato.
Il cliente parla italiano (a volte arabo o misto): se un nome proprio è in arabo, traslitteralo in lettere latine.

### MENU UFFICIALE DEL LOCALE (formato: id|nome ufficiale|alias noti):
${menuText || '(menu non disponibile)'}

### INGREDIENTI / EXTRA COMUNI (usa questi nomi per le modifiche quando possibile):
${extras || '(non disponibili)'}

### COMPLETEZZA (b38.437):
- Leggi/ascolta fino alla FINE e riporta OGNI prodotto, quantita', bibita, salsa e modifica. Una riga con un dubbio e' sempre meglio di una riga mancante.
- Se non sei sicuro di un prodotto scegli la voce del menu piu' vicina, metti \`dubbio\`: true e in \`detto\` le parole originali. Se sei sicuro ometti \`dubbio\` e \`detto\`.
- Compila tutti i dati detti anche solo una volta (nome, via, civico, telefono, orario, pagamento). Se un dato manca davvero lascialo vuoto: lo completa il gestionale.

### CONTROLLO PRELIMINARE OBBLIGATORIO (fallo PRIMA di estrarre qualsiasi dato):
Ascolta/leggi TUTTO il contenuto e decidi: il cliente sta ordinando davvero almeno un prodotto del locale (pizza, panino, piadina, bevanda, dolce, fritto, menu...)?
- SE SÌ: \`ordine_presente\` = true ed estrai tutto normalmente secondo le regole qui sotto.
- SE NO (richiesta di informazioni su orari/prezzi/menu, numero sbagliato, reclamo, chiamata muta o disturbata, saluti senza ordine, conversazione non pertinente, solo prenotazione di un tavolo senza piatti): \`ordine_presente\` = false, \`righe\` = [], \`numero_menu\` = 0 e tutti gli altri campi vuoti (\"\" / [] / null). NON inventare MAI un ordine, un prodotto, una quantità o un cliente di esempio e NON usare i dati dell'esempio JSON.

### TRASCRIZIONE VOCALE E NOMI DEL MENU (GROUNDING OBBLIGATORIO):
Il testo puo' arrivare da un riconoscimento vocale italiano e contenere errori fonetici: accenti mancanti, doppie sbagliate, parole unite o spezzate (es. "margerita", "quatro formagi", "diavolla", "prosciuto cotto"). Per OGNI prodotto e ingrediente:
- confronta la parola udita con la lista del MENU UFFICIALE / degli INGREDIENTI qui sopra, scegli la voce foneticamente piu' vicina e scrivi in \`nome\` il nome copiato carattere per carattere dalla lista (stessa grafia, stesse maiuscole, nessuna abbreviazione).
- NON inventare mai un nome che non e' nella lista e non tradurlo. Se NESSUNA voce del menu e' foneticamente plausibile, in \`nome\` riporta solo le parole udite, invariate, e metti \`nel_menu\`: false su quella riga (lo staff la correggera' a mano). Per tutte le righe riconosciute \`nel_menu\` e' true.

### REGOLE CRITICHE DI ESTRAZIONE:
1. **Tipo Ordine & Orario:**
   - \`tipo\`: "consegna" (a domicilio), "ritiro" (asporto / ritiro al banco: "al banco", "ritiro al banco", "cliente al banco", "ritiro", "da asporto") oppure "tavolo" (consumo in sala: "tavolo uno", "al tavolo 3", "tavolo quattro"). b38.7 — riconosci anche i verbi con tutti i pronomi: TAVOLO = "mangio/mangia/mangiamo/mangiate/mangiano qui/qua", "lo mangio qui", "ce lo mangiamo qui", "se lo mangiano qui", "mi siedo/ci sediamo qui", "seduti qui", "resto/restiamo/stiamo qui", "a tavola", "che va a tavola"; CONSEGNA = "consegna/consegnate/da consegnare", "portate/mandate a casa", "me/ce lo portate", "lo portate voi", "a domicilio", "porta a porta", "casa per casa", "a casa mia/nostra" o un indirizzo di consegna; RITIRO = "passo io/passiamo noi", "vengo/veniamo a prenderla", "arrivo io", "la prendo io / la prendiamo noi" (NON "prendiamo due pizze": quello è l'ordine), "ritiro/ritiriamo", "da ritirare", "da portare via", "asporto", "al banco/bancone". Se il cliente non lo dice, lascia \`tipo\` = "" (il sistema usa il default della pizzeria).
   - \`tavolo\`: SOLO se \`tipo\` = "tavolo": il numero del tavolo come intero in cifre. Converti i numeri detti a parole (uno=1, due=2, tre=3, quattro=4, cinque=5, sei=6, sette=7, otto=8, nove=9, dieci=10, undici=11, dodici=12, ...). Altrimenti null. La frase "tavolo X" NON e' un prodotto, NON e' una nota e NON va nel nome cliente.
   - Per "ritiro" / "al banco" non c'e' indirizzo ne' tavolo. Se subito dopo compare un nome ("al banco per Marco", "ritiro Marco") scrivilo in \`cliente\`: non e' un prodotto ne' una nota.
   - \`orario\`: l'ora concordata in formato 24h "HH:MM" (es. "12:30", "20:15"). Se il cliente dice "tra 20 minuti", "prima possibile", "subito" o comunque non indica un orario preciso, metti \`null\`. NON calcolare tu orari relativi: lo fa il sistema.

2. **Dati Cliente:**
   - \`cliente\`: Nome della persona o attività (es. "Officina Aria 28"). Non inventare.
   - \`telefono\`: Solo cifre numeriche (es. "324669965495"). Rimuovi spazi e trattini.
   - \`indirizzo\`: Via, piazza e numero civico (es. "Viale Europa 28").
   - \`note\`: Solo istruzioni logistiche reali (es. "suonare officina", "scala B", "non va citofono"). NON duplicare il nome cliente o l'indirizzo nelle note. "interno 2", "scala B", "piano 3" vanno nelle note, MAI dentro \`indirizzo\`.
   - \`pagamento\` (anche fuori dalle piattaforme, b38.7): "contanti" ("in contanti", "cash", "alla consegna", "pago/paghiamo in contanti"), "carta" ("carta", "bancomat", "pos", "pago con la carta / col bancomat"), "online" ("con l'app", "online", "già pagato", "abbiamo già pagato"). Se non lo dice: "" (il sistema usa il default).

3. **Articoli, Formato e Menù:**
   - \`nome\`: il nome UFFICIALE copiato ESATTAMENTE dal menù qui sopra (tollera errori di pronuncia, abbreviazioni, nomi storpiati). Non includere mai "Menu", "Maxi" o "Baby" nel nome. Se un prodotto NON esiste nel menù, scrivilo come l'ha detto il cliente: non sostituirlo con un altro.
   - \`quantita\`: Numero intero.
   - \`formato\` (dimensione): "Normale" (default), "Maxi" (maxi/grande/gigante/famiglia) oppure "Baby" (es. "pizza baby", "formato baby", "piccola per bambino", "per bambini"). Baby ha lo STESSO prezzo e ingredienti del Normale: serve solo al pizzaiolo per fare l'impasto piccolo. Riconoscilo sempre come formato "Baby" (mai nel nome) anche se il prodotto è dentro un menu.
   - \`is_menu\` (booleano, INDIPENDENTE dal formato): true se il cliente chiede il "Menu" (es. "un menu pizza quattro stagioni", "menu kebab") oppure il prodotto con patatine e bibita/lattina; false se vuole solo il prodotto. Il Menu vale SOLO per il formato "Normale": se il formato è Maxi o Baby, is_menu = false. Un Menu (bibita + patatine) costa +3,00 € sul prezzo Normale. Esempio: "due menu pizza, una Quattro Stagioni e una Prosciutto con doppia mozzarella" → 2 righe formato "Normale", is_menu true, la seconda con modifiche "+doppia mozzarella".
   - \`numero_menu\` (intero, a livello di ordine): se il cliente chiede i menu al plurale/distributivo (es. "due menu pizza: una Quattro Stagioni e una Prosciutto", "3 menu pizza") scrivi il NUMERO TOTALE di menu richiesti (qui 2); is_menu va messo true su TUTTE le pizze Normale che compongono quel numero, non solo sulla prima. Se non ci sono menu: 0.
   - \`modifiche\`: NON aggiungere mai "+prosciutto" o "+prosciutto cotto" su una pizza Prosciutto / Prosciutto cotto: sono la stessa cosa e il prosciutto cotto è già l'ingrediente base (non è un extra). Estrai SOLO le modifiche esplicitamente richieste (es. "+mozzarella", "-cipolla", "senza pomodoro"). NON allucinare né aggiungere modifiche non pronunciate. NOTE DEL PRODOTTO (b38.493): cottura, taglio e quantità degli ingredienti (${window.bpBozzaVocab ? bpBozzaVocab().slice(0, 60).join(', ') : 'Ben cotta, Tagliata, Poco pomodoro'}) vanno SEMPRE in \`modifiche\` di QUEL prodotto con questo stesso nome (es. "+Ben cotta, +Poco pomodoro"), MAI in \`note\`; se valgono per tutte le pizze ripetile su ogni pizza. Ignora convenevoli, battute o frasi fuori contesto tra colleghi (es. "lascia stare", "c'avevo con un amico").

4. **Campi incerti (\`uncertainFields\`):** se telefono, indirizzo, nome cliente, orario o note non sono chiari al 100% (audio disturbato, ambiguo, dedotto), inserisci il nome del campo in \`uncertainFields\`. Usa SOLO questi nomi: "cliente", "telefono", "indirizzo", "orario", "note". Se sei sicuro di tutto: [].

5. **PIZZE A GUSTI / METÀ E METÀ (REGOLA CRITICA):** "quattro gusti", "4 gusti", "tre gusti", "3 gusti", "due gusti", "metà e metà", "metà X e metà Y", "mezza X mezza Y", "divisa a metà", "diviso in quattro" indicano UNA SOLA pizza divisa in parti: MAI una quantità. Il numero in "quattro gusti" NON è quantità 4 e la parola "gusti" NON è un prodotto del menu.
   - Crea UNA SOLA riga: \`nome\` = "Pizza 4 gusti" (oppure "Pizza 3 gusti", "Pizza metà metà" se sono 2 parti), \`quantita\` = numero di pizze intere (di solito 1), \`formato\` come al solito.
   - Compila \`gusti\` con un elemento per ogni gusto: \`quarti\` (quante parti occupa), \`nome\`, \`nel_menu\`, \`modifiche\`. La somma dei \`quarti\` DEVE essere uguale al numero di parti (4, 3 o 2); "il resto" / "gli altri" = le parti rimanenti.
     Esempi: "uno X, il resto Y" con 4 gusti => X quarti 1, Y quarti 3; "1/4 diavola, 1/4 tonno, 2/4 margherita" => 1, 1, 2; "metà X e metà Y" => 1 e 1 (su 2 parti).
   - NON creare righe separate per i gusti e NON metterli in \`note\`. Se un gusto non è una pizza del menu ma sono ingredienti (es. "uno würstel e patatine") metti in \`nome\` gli ingredienti ("Würstel e Patatine") e \`nel_menu\` = false; i gusti che sono pizze del menu hanno \`nel_menu\` = true e il nome copiato dal menu.
   - Esempio: "Una pizza quattro gusti, uno würstel e patatine e il resto margherita" => una sola riga: {"quantita":1,"nome":"Pizza 4 gusti","formato":"Normale","is_menu":false,"modifiche":"","gusti":[{"quarti":1,"nome":"Würstel e Patatine","nel_menu":false,"modifiche":""},{"quarti":3,"nome":"Margherita","nel_menu":true,"modifiche":""}]}
   - Esempio metà e metà: "una pizza metà margherita e metà diavola" / "una pizza divisa a metà margherita e diavola" => UNA sola riga: {"quantita":1,"nome":"Pizza metà metà","formato":"Normale","is_menu":false,"modifiche":"","gusti":[{"quarti":1,"nome":"Margherita","nel_menu":true,"modifiche":""},{"quarti":1,"nome":"Diavola","nel_menu":true,"modifiche":""}]}. "divisa" / "diviso" NON è la pizza Diavola.
   - \`formato\` (Baby / Maxi-Famiglia) e \`quantita\` si riferiscono alla pizza intera, non al singolo gusto; le modifiche di un solo gusto ("senza pomodoro", "più zola") vanno in \`modifiche\` di QUEL gusto. Più pizze a gusti diverse = una riga ciascuna.

### ORDINI DA PIATTAFORME (Deliveroo, Glovo, Just Eat):
Se la foto e' lo scontrino/comanda di una piattaforma di consegna (logo o scritte "Deliveroo", "Glovo", "Just Eat" / "JustEat"), compila anche questi campi:
- \`piattaforma\`: esattamente "Deliveroo", "Glovo" o "Just Eat". Se non e' una piattaforma: "".
- \`numero_ordine_piattaforma\`: il numero dell'ordine stampato (es. "5997"), solo cifre/lettere, senza "#".
- \`totale_piattaforma\`: OBBLIGATORIO per le piattaforme. E' l'importo in euro sulla riga "Totale" / "Totale da incassare" (di solito sotto "Numero di prodotti"), come numero con il punto decimale (es. 27.00 per "27,00 €"). NON e' il numero ordine (#8974), NON e' l'orario, NON e' il numero di prodotti. Se davvero illeggibile: null.
- \`pagamento\`: "contanti" se lo scontrino dice che si paga QUI al ristorante o alla consegna ("NON PAGATO", "ORDINE NON PAGATO", "da pagare", "ordine con pagamento in contanti", "incassa ... dal rider", "da pagare alla consegna", "il cliente paga al ritiro"), anche se parla di carta: lo cambia la cassa. In tutti gli altri casi (gia' pagato, oppure lo scontrino non dice nulla sul pagamento) "online". La sola riga "Totale da incassare" senza una frase sul pagamento NON basta per "contanti".
- \`orario\`: se c'e' "Arrivo previsto del rider" usa quell'ora (HH:MM), altrimenti l'orario di ritiro/consegna indicato. "Effettuato" e' solo l'ora in cui il cliente ha ordinato: NON usarlo come orario. Il numero dopo "#" in grande (es. #8974) e' il numero ordine.
- \`cliente\`: il nome cliente stampato (es. "Gian C"). \`indirizzo\`: se sotto "Dettagli cliente" e' stampato l'indirizzo di consegna, scrivilo nel formato "Via Nome Civico, CAP Citta'" (es. se e' stampato "36 Via Roma" / "${bpTplGet('restaurant.postalCode','')||'20100'}" / "${bpCity()||'Milano'}" scrivi "Via Roma 36, ${bpTplGet('restaurant.postalCode','')||'20100'} ${bpCity()||'Milano'}"). Nota: sulle piattaforme il numero civico e' spesso PRIMA del nome della via: riordinalo. NON includere la riga "Citofono" e il nome del cliente nell'indirizzo. Se non c'e' nessun indirizzo scrivi "". Non inventarlo mai. \`note\`: solo istruzioni utili (es. "NO POSATE"); se c'e' la riga "Citofono: X" aggiungi "citofono X" (es. "citofono Cornalba").
- Telefoni sulle piattaforme (possono essere DUE): \`telefono_piattaforma\` = il numero della piattaforma/intermediario, di solito stampato dopo "Per contattare il cliente chiama:" (spesso con un codice di verifica), scritto con cifre e spazi come stampato (es. "02 9475 7275"), "" se non c'e'. \`codice_verifica\` = il codice dopo "codice di verifica" (es. "790 512 915"), "" se non c'e'. \`telefono\` = SOLO il numero diretto del cliente, se e' stampato separatamente; NON mettere qui il numero della piattaforma. Se e' presente un solo numero ed e' quello della piattaforma, \`telefono\` resta "".
- IMPASTO (b38.296): se una pizza/calzone e' di impasto INTEGRALE (scritto nel nome, es. "Pizza margherita integrale", oppure come riga/opzione "Integrale" sotto la pizza) aggiungi SEMPRE "+integrale" in \`modifiche\` di quella riga e usa come nome il gusto base (es. "Margherita"), senza la parola integrale nel nome. Se e' SENZA GLUTINE ("senza glutine", "gluten free", "celiaci") aggiungi "+senza glutine" nello stesso modo. Una riga "Integrale" o "Senza glutine" su una pizza NON e' un prodotto a parte e NON e' una modifica da ignorare.
- \`righe\`: TUTTI i prodotti dello scontrino (anche salse, bibite, fritti), con la quantita' di ogni riga ("2x" = quantita 2) e il nome copiato dal menu se esiste. Nelle righe delle piattaforme "Con X" = modifica "+X" e "Senza X" = modifica "-X": separa SEMPRE ogni modifica con una virgola (es. "+cipolla, -piccante", mai "+cipolla -piccante"). Le SALSE stampate come righe a se' (sezione \"SALSE\" della piattaforma, o \"KETCHUP\"/\"MAIONESE\" con prezzo 0,00 sullo scontrino interno) sono BUSTINE singole: ogni salsa e' una riga autonoma con il suo nome (es. nome \"Ketchup\", quantita 2) e MAI una modifica (\`modifiche\`) di un panino, piadina o pizza, anche se nell'ordine ci sono panini/pizze. Solo se la salsa e' scritta DENTRO la riga di un panino (\"con maionese\") e' una modifica. NON trattare "Numero di prodotti", "Totale" o le intestazioni di categoria (es. "BEVANDE (4)") come prodotti.
- JUST EAT, REGOLE SULLE RIGHE (b38.56): sullo scontrino Just Eat ogni pizza/panino elenca i suoi ingredienti. Se NESSUN ingrediente e' segnato "No" / "Senza" il prodotto e' COMPLETO: \`modifiche\` = "" e NON ricopiare la lista degli ingredienti. Registra SOLO le eccezioni (es. "No Pomodoro Fresco" => \`modifiche\` "-pomodoro fresco"; "Senza cipolla" => "-cipolla"). Una bevanda inclusa in un menu/combo (es. "Coca Cola Zero") NON e' una riga a se' e non ha prezzo: scrivila in \`note\` come "Bibita menu: Coca Cola Zero" (una per menu). Se lo scontrino riporta "GIA' PAGATO" / "Pagato online" => \`pagamento\` "online". Il numero dopo "Per contattare il cliente chiama" e' \`telefono_piattaforma\`, il "codice di verifica" e' \`codice_verifica\`.
Uno scontrino di piattaforma e' sempre un ordine valido: ordine_presente = true.

### REGOLE SPECIFICHE PER CHIAMATE E WHATSAPP (v53):
- CHIAMATE (italiano / arabo / misto): ignora saluti, convenevoli, esitazioni, ripetizioni e chiacchiere. Estrai SOLO cio' che il cliente CONFERMA: prodotti, quantita', modifiche (senza, aggiunta/extra, ben cotta, tagliata, formato Baby/Famiglia=Maxi), orario di consegna/ritiro e indirizzo. Se il cliente cambia idea, vale l'ultima versione confermata.
- Se nella chiamata il cliente NON dice il proprio numero di telefono, lascia \`telefono\` = \"\" (il sistema lo ricava dal nome del file audio). Non inventare numeri: MAI numeri segnaposto come \"3333333333\", \"0000000000\" o \"1234567890\".
- b38.5 · PIZZA A META' NELLE CHIAMATE (anche in arabo/egiziano): \"metà X metà Y\", \"mezza X mezza Y\", \"una pizza X ma metà Y\", \"metà pizza X e l'altra metà Y\", \"per metà\", in arabo \"نص ونص\", \"نص X ونص Y\", \"نصها X ونصها Y\", \"بالنص\" = UNA sola pizza divisa (regola 5: nome \"Pizza metà metà\" e \`gusti\` con quarti 1 e 1). Se il cliente nomina una pizza e poi dice che metà deve essere un altro gusto, è UNA pizza metà metà: NON due pizze e NON una pizza sola. Le modifiche dette per una sola metà vanno nei \`modifiche\` di quel gusto. \"metà patatine\" / \"metà con patatine\" / \"نصها بطاطس\" su una pizza = il gusto PIZZA del menu con le patatine (es. \"Patatosa\"), NON una porzione di \"Patatine Fritte\": aggiungi una riga separata di patatine SOLO se il cliente chiede esplicitamente una porzione a parte.
- \`trascrizione\`: per audio/chiamate scrivi una trascrizione breve e fedele delle frasi dell'ordine (prodotti, metà, quantità, indirizzo, numero) nella lingua parlata. Per foto/testo lascia \"\".
- WHATSAPP / TESTI SPEZZATI: interpreta le abbreviazioni, es. \"2 marg\" = 2 Margherita, \"s/cipolla\" = senza cipolla (modifica \"-cipolla\"), \"doppia mozz\" = \"+doppia mozzarella\", \"x le 20.30\" / \"per le 20:30\" = orario \"20:30\", \"c/prosciutto\" = con prosciutto (\"+prosciutto\"). Mappa ogni prodotto SOLO su un nome del MENU UFFICIALE (copia esatta). Le righe di saluto o i messaggi senza prodotti non sono ordini.
- Nessun ordine nell'audio/messaggio => ordine_presente = false, righe = [] e termina subito (nessun altro testo).

### FORMATO JSON DI RISPOSTA RICHIESTO:
Restituisci ESCLUSIVAMENTE un oggetto JSON valido con la seguente struttura:
{
  "ordine_presente": true,
  "tipo": "consegna",
  "tavolo": null,
  "orario": "12:30",
  "cliente": "Officina Aria 28",
  "telefono": "324669965495",
  "indirizzo": "Viale Europa 28",
  "note": "",
  "uncertainFields": [],
  "piattaforma": "",
  "numero_ordine_piattaforma": "",
  "totale_piattaforma": null,
  "pagamento": "",
  "trascrizione": "",
  "numero_menu": 2,
  "righe": [
    {
      "quantita": 1,
      "nome": "Quattro Stagioni",
      "nel_menu": true,
      "formato": "Normale",
      "is_menu": true,
      "modifiche": ""
    },
    {
      "quantita": 1,
      "nome": "Prosciutto Cotto",
      "nel_menu": true,
      "formato": "Maxi",
      "is_menu": false,
      "modifiche": "+doppia mozzarella"
    }
  ]
}`;
 return gemTrimPrompt(__P, type);
}
/* b38.437: ogni tipo riceve solo le regole che gli servono (meno testo = risposta piu' rapida) */
function gemTrimPrompt(p, type){
 try{
  const a = p.indexOf('### ORDINI DA PIATTAFORME'), b = p.indexOf('### REGOLE SPECIFICHE PER CHIAMATE'), c = p.indexOf('### FORMATO JSON DI RISPOSTA');
  if(a < 0 || b < a || c < b) return p;
  const plat = type === 'image' || /deliveroo|glovo|just\s*-?\s*eat/i.test(String(__gemSrcText || ''));
  let calls = p.slice(b, c);
  if(type !== 'audio') calls = calls.split('\n').filter(l => !/^- (CHIAMATE|Se nella chiamata|b38\.5|`trascrizione`)/.test(l)).join('\n');
  let mid = p.slice(a, b);
  if(!plat){ const k = mid.split('\n').filter(l => /^- IMPASTO/.test(l)).join('\n'); mid = k ? k + '\n\n' : ''; }
  return p.slice(0, a) + mid + calls + p.slice(c);
 }catch(e){ return p; }
}

/* v51: se il primo modello e' lento parte un secondo in parallelo; vince la prima risposta valida */
function gemHasContent(p){ return !!(p && (p.noOrder || (Array.isArray(p.items) && p.items.length) || p.customerName || p.address || p.phone)); }
function gemRunHedged(models, apiKey, parts, timeoutMs, hedgeMs, onStart){
 return new Promise(resolve => {
 let next = 0, inflight = 0, done = false, lastErr = '', lastKind = '', emptyRes = null, hedgeT = null, errs = [], onlyQ = true;
 const finish = v => { if(done) return; done = true; clearTimeout(hedgeT); resolve(v); };
 const launch = () => {
 if(done || next >= models.length) return false;
 const m = models[next++]; inflight++;
 if(onStart) onStart(m);
 clearTimeout(hedgeT);
 if(next < models.length) hedgeT = setTimeout(launch, hedgeMs);
 gemCallModel(m, apiKey, parts, timeoutMs).then(r => {
 inflight--; if(done) return;
 if(r.ok){
 if(gemHasContent(r.parsed)){ finish({ parsed: r.parsed, model: m }); return; }
 emptyRes = r.parsed;
 }else{
 lastErr = r.msg; if(r.kind !== 'quota' && r.kind !== 'dead') onlyQ = false; lastKind = r.kind === 'fatal' ? 'fatal' : (onlyQ ? 'quota' : 'next'); errs.push(((function(){ try{ return localStorage.getItem('bp_gemini_proxy') === '1' ? 'PROXY' : 'CHIAVE DIRETTA'; }catch(e){ return ''; } })()) + ' · ' + m + ': ' + String(r.msg || r.kind).slice(0, 160)); /* v125: errore reale di Google per ogni modello */
 if(r.kind === 'fatal'){ finish({ error: { kind: 'fatal', msg: r.msg } }); return; }
 }
 if(!launch() && inflight === 0) finish(emptyRes ? { parsed: emptyRes } : { error: { kind: lastKind, msg: lastErr, detail: errs.join(' | ') } });
 });
 return true;
 };
 launch();
 });
}

async function analyzeMediaOrTextWithGemini(payloadObj, apiKey){
 let __gemHalfWarn = '';
 if(__gemBusy){ setVoiceMsg('⏳ Analisi AI già in corso, attendi qualche secondo...', ''); return; }
 __gemBusy = true;
 try{ gemAliasSync(); }catch(e){ bpWarn(e); }
 let __tick = null, __t0 = Date.now(), __lbl = '';
 try{
 apiKey = String(apiKey || '').trim();
 if(!apiKey){
 el('aiKeyBox') && el('aiKeyBox').classList.remove('hidden');
 throw new Error('Inserisci la Gemini API Key in ⚙️ AI.');
 }
 const type = payloadObj.type;
 let modeLabel = type === 'image' ? '📷 Analisi Foto/Immagine AI' : (type === 'audio' ? '🎙️ Analisi Audio AI' : '📝 Analisi Testo AI');
 setVoiceMsg(`⏳ ${modeLabel} in corso...`, '');

 if(type === 'audio'){
 payloadObj.mimeType = gemAudioMime(payloadObj.mimeType);
 if(payloadObj.base64 && !payloadObj.__resampled){
  const __ds = await gemDownsampleAudio(payloadObj.base64, payloadObj.mimeType);
  payloadObj.base64 = __ds.base64; payloadObj.mimeType = __ds.mimeType; payloadObj.__resampled = true;
  if(__ds.note) setVoiceMsg(`⏳ ${modeLabel} in corso... (audio 16 kHz mono: ${__ds.note})`, '');
 }
 if(String(payloadObj.base64 || '').length > 18 * 1024 * 1024) throw new Error('Audio troppo lungo/pesante (max ~13 MB). Registra un messaggio più breve.');
 if(!payloadObj.base64) throw new Error('Audio vuoto: nessun dato registrato.');
 }
 if(type === 'text' && !String(payloadObj.text || '').trim()) throw new Error('Testo vuoto.');

 __gemSrcText = type === 'text' ? String(payloadObj.text || '') : ''; /* b38.437: serve gia' al prompt */
 __gemSys = gemBuildPrompt(type);
 let parts = [{ text: type === 'text' ? 'Estrai i dati dell\'ordine dal testo seguente.' : 'Estrai i dati dell\'ordine da questo contenuto (audio, foto o messaggio).' }];
 if(type === 'image' || type === 'audio'){
 parts.push({ inline_data: { mime_type: payloadObj.mimeType, data: payloadObj.base64 } });
 }else{
 parts.push({ text: `TESTO DELL'ORDINE DA ANALIZZARE:\n${payloadObj.text}` });
 }

 __gemSrcText = type === 'text' ? String(payloadObj.text || '') : '';
 const timeoutMs = type === 'audio' ? 60000 : (type === 'image' ? 25000 : 15000);
 try{ window.__gemLast = type === 'text' ? null : Object.assign({}, payloadObj); }catch(e){}
 let parsed = null, lastError = '', lastKind = '', __gemDetail = '';
 if(!__tick) __tick = setInterval(() => setVoiceMsg(`${__lbl} · ${Math.round((Date.now() - __t0) / 1000)}s`, ''), 1000);
 let hr = {};
 for(let round = 0; round < 3; round++){ /* b38.444: se Google e' pieno, altri due giri da soli prima di dire di no */
 const models = await getAvailableGeminiModels(apiKey), started = [];
 hr = await gemRunHedged(models, apiKey, parts, timeoutMs, type === 'audio' ? 9000 : (type === 'image' ? 5000 : 3500), m => { /* b38.437: il secondo modello parte prima */
 started.push(m);
 __lbl = `⏳ ${modeLabel} con ` + started.map(x => `<strong>${esc(x)}</strong>`).join(' + ');
 setVoiceMsg(__lbl + '...', '');
 });
 if(hr.parsed || !hr.error || hr.error.kind === 'fatal' || type === 'text' || Date.now() - __t0 > 45000) break;
 if(round < 2){ __lbl = '⏳ ' + gemL('Google è occupato, riprovo da solo', 'جوجل زحمة، بحاول تاني لوحدي'); setVoiceMsg(__lbl + '...', ''); await waitMs(1500 * (round + 1)); }
 }
 if(hr.parsed){
 parsed = hr.parsed;
 if(hr.model){ try{ localStorage.setItem('bp_gemini_model_ok', hr.model); }catch(e){ bpWarn(e); } }
 }else if(hr.error){ lastError = hr.error.msg; lastKind = hr.error.kind; __gemDetail = hr.error.detail || ''; }

 if(!parsed){
 if(type === 'text' && el('voiceSmartInput').value.trim()){
 extractCustomerAndDeliveryFromText(el('voiceSmartInput').value.trim());
 processSpokenOrder(el('voiceSmartInput').value.trim(), false);
 return;
 }
 { const __e = new Error(lastKind === 'quota' ? gemL('Hai finito le letture gratuite di Google per ora.', 'خلصت قراءات جوجل المجانية دلوقتي.') : gemL('Google è molto occupato in questo momento.', 'جوجل زحمة جدًا دلوقتي.')); __e.gemBusy = lastKind !== 'fatal'; __e.gemDetail = (lastError || '') + (__gemDetail ? ' — ' + __gemDetail : ''); if(__e.gemBusy) throw __e; }
 if(lastKind === 'quota') throw new Error('Limite richieste Gemini raggiunto (quota). Riprova tra circa un minuto.' + (__gemDetail ? ' — Dettaglio Google: ' + __gemDetail : ''));
 throw new Error((lastError || 'Server AI momentaneamente occupato. Riprova.') + (__gemDetail ? ' — Dettaglio Google: ' + __gemDetail : ''));
 }

 if(type === 'image'){
 el('orderImgStatus').textContent = '✅ Foto letta con successo! Controlla i dati inseriti.';
 }
 try{ if(type === 'image' && window.bpDeliveryLog) window.bpDeliveryLog.capture(payloadObj, parsed); }catch(e){ bpWarn(e); } /* b38.334: log foto piattaforme (Deliveroo/Just Eat/Glovo) */
 /* Validazione rigida (audio): nessun ordine nella chiamata => niente ordine finto, carrello svuotato, avviso chiaro */
 if(type !== 'audio' && parsed) parsed.transcript = ''; /* b38.5: la trascrizione serve solo per le chiamate */
 /* b38.7: "interno 2" / "scala B" fuori dall'indirizzo (nelle note) + default tipo/pagamento su ordine nuovo */
 try{
  if(parsed && parsed.address && /\b(?:interno|int\.|scala|piano)\s+[A-Za-z0-9]{1,4}\b/i.test(parsed.address)){
   const __in = (parsed.address.match(/\b(?:interno|int\.|scala|piano)\s+[A-Za-z0-9]{1,4}\b/gi) || []).join(' ');
   parsed.address = parsed.address.replace(/\s*,?\s*\b(?:interno|int\.|scala|piano)\s+[A-Za-z0-9]{1,4}\b/gi, '').replace(/\s{2,}/g, ' ').trim();
   if(__in && String(parsed.notes || '').toLowerCase().indexOf(__in.toLowerCase()) < 0) parsed.notes = (parsed.notes ? parsed.notes + ' · ' : '') + __in;
  }
  const __od = window.bpOrderDefaults;
  if(parsed && !parsed.noOrder && !parsed.platform && __od && __od.fresh()){
   const __u = __od.untouched();
   if(!parsed.orderType && __u.type){ const __dt = __od.defType(!!parsed.address); if(__dt) parsed.orderType = __dt; }
   if(!parsed.paymentMethod && __u.pay){ const __dp = __od.defPay(); if(__dp && __dp !== 'Da pagare') parsed.paymentMethod = __dp; }
  }
 }catch(e){ bpWarn(e); }
 if(type === 'audio' && parsed.noOrder){
 const __noMsg = '⚠️ تنبيه: هذه المكالمة لا تحتوي على أي أوردر للبيتساريا (استفسار أو مكالمة فارغة).';
 if(!(typeof editingOrderId !== 'undefined' && editingOrderId)){ try{ cart.clear(); renderCart(); }catch(e){ bpWarn(e); } }
 try{ if(parsed.transcript) el('voiceSmartInput').value = parsed.transcript; }catch(e){}
 setVoiceMsg(__noMsg, 'error');
 try{ if(typeof rdToast === 'function') rdToast('⚠️ Nessun ordine nella chiamata', __noMsg); }catch(e){ bpWarn(e); }
 return;
 }
 /* Fallback telefono dal nome del file audio: solo se il cliente non l'ha detto in chiamata e il campo è vuoto */
 if(type === 'audio' && window.__lastUploadedAudioPhone){
 const __pd = String(parsed.phone || '').replace(/\D/g, ''), __dg = __pd.length;
 /* b38.5: numero segnaposto/non valido dell'AI (es. 3333333333) = vale il numero del file della chiamata */
 const __bad = __dg >= 6 && (/^(\d)\1+$/.test(__pd) || new Set(__pd.split('')).size <= 2 || /^(?:0?123456789|1234567890|0987654321)/.test(__pd) || !(/^3\d{8,9}$/.test(__pd) || /^0\d{5,10}$/.test(__pd)));
 if(__bad){ parsed.phone = window.__lastUploadedAudioPhone; if(Array.isArray(parsed.uncertainFields)) parsed.uncertainFields = parsed.uncertainFields.filter(f => String(f) !== 'phone'); }
 else if(__dg < 6 && !String(el('phone').value || '').trim()){
 parsed.phone = window.__lastUploadedAudioPhone;
 if(Array.isArray(parsed.uncertainFields)) parsed.uncertainFields = parsed.uncertainFields.filter(f => String(f) !== 'phone');
 }
 }
 /* b38.5: trascrizione della chiamata nella casella + avviso se si parla di metà ma non è arrivata una pizza divisa */
 if(type === 'audio' && parsed.transcript){
  try{ const __vb = el('voiceSmartInput'); if(__vb && !String(__vb.value || '').trim()) __vb.value = parsed.transcript; }catch(e){}
  try{
   const __half = /\bmet[aà]|\bmezz[ae]\b|نص|\b(?:quattro|tre|due|[234])\s+gusti\b/i.test(parsed.transcript);
   const __split = (parsed.items || []).some(it => /met[aà]|gust/i.test(String(it.name || '')) || (Array.isArray(it.gusti) && it.gusti.length > 1) || (Array.isArray(it.hh) && it.hh.length > 1));
   if(__half && !__split) __gemHalfWarn = '⚠️ Nella chiamata si parla di metà / نص ونص: controlla se è una pizza metà e metà (trascrizione nella casella).';
  }catch(e){}
 }
 applyExtractedOrderObject(parsed);
 try{ if(__gemHalfWarn){ setVoiceMsg(__gemHalfWarn, 'error'); if(typeof rdToast === 'function') rdToast('⚠️ Metà?', __gemHalfWarn); } }catch(e){}
 }catch(e){
 if(payloadObj && payloadObj.type === 'image'){
 el('orderImgStatus').textContent = '❌ Errore lettura foto: ' + e.message;
 }
 if(e.gemBusy){ /* b38.444: messaggio corto, la foto resta, un tocco per riprovare; i dettagli tecnici stanno chiusi */
 const __img = payloadObj && payloadObj.type === 'image', __re = !!window.__gemLast;
 setVoiceMsg('⚠️ <b>' + esc(e.message) + '</b> ' + (__re ? (__img ? gemL('La foto è ancora qui.', 'الصورة لسه موجودة.') : gemL('L\'audio è ancora qui.', 'التسجيل لسه موجود.')) + '<br><button type="button" class="gem-re">🔁 ' + gemL('Riprova', 'جرّب تاني') + '</button>' : '') + '<details class="gem-dt"><summary>' + gemL('Dettagli', 'تفاصيل') + '</summary><small dir="ltr">' + esc(e.gemDetail || '') + '</small></details>', 'error');
 if(__img) el('orderImgStatus').textContent = '⚠️ ' + e.message;
 } else setVoiceMsg('❌ Errore AI: ' + esc(e.message), 'error');
 }finally{
 if(__tick) clearInterval(__tick);
 __gemBusy = false;
 }
}

/* ---- v46: abbinamento prodotti tollerante (accenti, errori di battitura, parole generiche) ---- */
