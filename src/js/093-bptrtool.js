
/* ===== Traduttore IT ⇄ AR (مصري) · strumento di traduzione bidirezionale ===== */
(function(){
'use strict';
if(window.__bpTrTool) return; window.__bpTrTool = true;

var DIR_KEY = 'bp_trtool_dir';
var dir = 'it2ar', busy = false;
var last = {src: '', out: '', dir: 'it2ar'};
try{ if(localStorage.getItem(DIR_KEY) === 'ar2it') dir = 'ar2it'; }catch(e){}

function $(id){ return document.getElementById(id); }
function hasAr(s){ return /[\u0600-\u06FF]/.test(s); }
function arShare(s){
  var letters = String(s).replace(/[^A-Za-z\u00C0-\u024F\u0600-\u06FF]/g, '');
  if(!letters) return 0;
  return (letters.match(/[\u0600-\u06FF]/g) || []).length / letters.length;
}
function msg(t, bad){
  var m = $('trtMsg'); if(!m) return;
  m.textContent = t || '';
  m.className = 'trt-msg' + (bad ? ' bad' : '');
}

/* ---------- dizionario salvato (stesso archivio del Gestore Traduzioni) ---------- */
function loadExtra(){
  try{ return JSON.parse(localStorage.getItem('bp_ar_extra') || '{}') || {}; }catch(e){ return {}; }
}
function savedPair(text, d){
  var extra = loadExtra(), t = text.trim();
  if(d === 'it2ar') return extra[t.toLowerCase()] || '';
  for(var k in extra){ if(Object.prototype.hasOwnProperty.call(extra, k) && String(extra[k]).trim() === t) return k; }
  return '';
}
function offlineTr(text, d){
  var hit = savedPair(text, d);
  if(hit) return hit;
  if(d === 'it2ar' && window.BPAR && typeof window.BPAR.tr === 'function'){
    try{ var r = window.BPAR.tr(text.trim()); if(r && r !== text.trim() && hasAr(r)) return r; }catch(e){}
  }
  return '';
}
function savePair(it, ar){
  it = String(it).trim(); ar = String(ar).trim();
  if(!it || !ar) return;
  try{ var extra = loadExtra(); extra[it.toLowerCase()] = ar; localStorage.setItem('bp_ar_extra', JSON.stringify(extra)); }catch(e){}
  try{ if(window.BPAR && typeof window.BPAR.add === 'function'){ var m = {}; m[it] = ar; window.BPAR.add(m); } }catch(e){}
  try{ if(typeof renderTranslationSection === 'function') renderTranslationSection(); }catch(e){}
}

/* ---------- traduzione con Gemini (stessa chiave / proxy di ⚙️ AI) ---------- */
function buildPrompt(text, d){
  var keep = 'Keep customer names, street names, brand names, pizza and menu item names, phone numbers and digits exactly as written. Reply with the translation only: no explanations, no quotation marks, no transliteration.';
  if(d === 'it2ar') return 'Translate the following text from Italian into natural spoken Egyptian Arabic (colloquial Egyptian dialect, written in Arabic script, not Modern Standard Arabic). ' + keep + '\n\nText:\n' + text;
  return 'Translate the following text from colloquial Egyptian Arabic into clear, natural Italian. ' + keep + '\n\nText:\n' + text;
}
function apiKey(){
  var k = '';
  try{ k = (localStorage.getItem('bp_gemini_key') || '').trim(); }catch(e){}
  var el = $('geminiApiKey');
  if(!k && el && el.value) k = String(el.value).trim();
  return k;
}
function modelList(){
  var l = [];
  function add(m){ if(m && l.indexOf(m) < 0) l.push(m); }
  try{ add(localStorage.getItem('bp_gemini_model_ok')); }catch(e){}
  try{ if(typeof GEM_FALLBACK_MODELS !== 'undefined') GEM_FALLBACK_MODELS.forEach(add); }catch(e){}
  if(!l.length){ add('gemini-3.5-flash-lite'); add('gemini-3.8-flash'); }
  return l;
}
function withTimeout(p, ms){
  return new Promise(function(res, rej){
    var t = setTimeout(function(){ rej(new Error('TIMEOUT')); }, ms);
    p.then(function(v){ clearTimeout(t); res(v); }, function(e){ clearTimeout(t); rej(e); });
  });
}
async function gem(text, d){
  var k = apiKey();
  if(!k) throw new Error('NOKEY');
  var ms = modelList(), lastErr = '';
  for(var i = 0; i < ms.length; i++){
    var resp, data;
    try{
      resp = await withTimeout(fetch('https://generativelanguage.googleapis.com/v1beta/models/' + ms[i] + ':generateContent?key=' + encodeURIComponent(k), {
        method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({contents: [{role: 'user', parts: [{text: buildPrompt(text, d)}]}], generationConfig: {temperature: 0.2, maxOutputTokens: 2048}})
      }), 12000);
      data = await resp.json();
    }catch(e){
      if(e && e.message === 'TIMEOUT'){ if(i < ms.length - 1 && i < 2){ lastErr = 'TIMEOUT'; continue; } throw e; }
      throw new Error('NET');
    }
    if(data && data.error){
      var err = (typeof data.error === 'string') ? {message: data.error} : data.error;
      var code = Number(err.code || (resp && resp.status) || 0), m = String(err.message || '');
      if(code === 401 || (code === 400 && /api key not valid|API_KEY_INVALID/i.test(m))) throw new Error('BADKEY');
      if((code === 429 || code >= 500) && i < ms.length - 1){ lastErr = code === 429 ? 'QUOTA' : m; continue; } /* b38.444: occupato = prossimo modello */
      if(code === 429) throw new Error('QUOTA');
      if(code === 404 || /no longer available|not found|not supported|deprecated/i.test(m)){ lastErr = m; continue; }
      throw new Error(m || ('Errore ' + code));
    }
    var parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
    var out = parts.map(function(p){ return p.text || ''; }).join('').trim();
    if(!out) throw new Error('EMPTY');
    return out;
  }
  throw new Error(lastErr || 'Nessun modello Gemini disponibile');
}
function errText(e){
  var m = String((e && e.message) || e);
  if(m === 'NOKEY') return 'Manca la chiave Gemini: inseriscila in ⚙️ AI (o attiva il proxy sicuro).';
  if(m === 'BADKEY') return 'Chiave API Gemini non valida o scaduta. Controllala in ⚙️ AI.';
  if(m === 'QUOTA') return 'Limite richieste Gemini raggiunto. Riprova tra circa un minuto.';
  if(m === 'TIMEOUT') return 'Il server AI non ha risposto in tempo. Riprova.';
  if(m === 'EMPTY') return "L'AI non ha restituito nessuna traduzione. Riprova.";
  if(m === 'NET' || (typeof navigator !== 'undefined' && navigator.onLine === false)) return '📴 Nessuna connessione internet.';
  return 'Errore di traduzione: ' + m;
}

/* ---------- interfaccia ---------- */
function paint(){
  var fa = dir === 'it2ar';
  var f = $('trtFrom'), t = $('trtTo'), ta = $('trtIn');
  if(!f || !t || !ta) return;
  f.textContent = fa ? '🇮🇹 Italiano' : '🇪🇬 مصري';
  t.textContent = fa ? '🇪🇬 مصري' : '🇮🇹 Italiano';
  ta.placeholder = fa ? 'Scrivi in italiano… (es. ordine pronto)' : 'اكتب بالعربية… (مثلًا: الطلب جاهز)';
  ta.dir = fa ? 'ltr' : 'rtl';
  ta.style.textAlign = fa ? 'left' : 'right';
}
function showOut(text, d){
  var o = $('trtOut'), w = $('trtOutWrap');
  if(!o || !w) return;
  o.textContent = text;
  o.dir = d === 'it2ar' ? 'rtl' : 'ltr';
  o.style.textAlign = d === 'it2ar' ? 'right' : 'left';
  w.style.display = 'block';
}
function hideOut(){
  var w = $('trtOutWrap'); if(w) w.style.display = 'none';
  last = {src: '', out: '', dir: dir};
}
function setBusy(b){
  var g = $('trtGo'); if(!g) return;
  g.disabled = !!b;
  g.textContent = b ? '⏳ Traduzione…' : '🌐 Traduci';
}
function finish(src, out, d, note){
  last = {src: src, out: out, dir: d};
  showOut(out, d);
  msg(note || '');
}
async function go(){
  if(busy) return;
  var ta = $('trtIn'); if(!ta) return;
  var text = ta.value.trim();
  if(!text){ msg('Scrivi prima il testo da tradurre.', true); return; }
  var share = arShare(text), flipped = false;
  if(dir === 'it2ar' && share > 0.5){ dir = 'ar2it'; flipped = true; }
  else if(dir === 'ar2it' && share < 0.1 && /[A-Za-z]/.test(text)){ dir = 'it2ar'; flipped = true; }
  if(flipped){ try{ localStorage.setItem(DIR_KEY, dir); }catch(e){} paint(); }
  var d = dir, auto = flipped ? '↔️ Lingua riconosciuta: direzione invertita in automatico. ' : '';
  msg('');
  var saved = text.length <= 80 ? savedPair(text, d) : '';
  if(saved){ finish(text, saved, d, auto + '📚 Dal dizionario salvato.'); return; }
  busy = true; setBusy(true);
  try{
    var out = await gem(text, d);
    finish(text, out, d, auto.trim());
  }catch(e){
    var fb = offlineTr(text, d);
    if(fb) finish(text, fb, d, auto + '📴 Dal dizionario (AI non disponibile): ' + errText(e));
    else { hideOut(); msg(errText(e), true); }
  }finally{
    busy = false; setBusy(false);
  }
}
function copyText(t){
  function fallback(){
    var a = document.createElement('textarea');
    a.value = t; a.style.position = 'fixed'; a.style.opacity = '0';
    document.body.appendChild(a); a.select();
    try{ document.execCommand('copy'); }catch(e){}
    document.body.removeChild(a);
  }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(t).then(function(){ msg('📋 Copiato!'); }, function(){ fallback(); msg('📋 Copiato!'); });
  }else{ fallback(); msg('📋 Copiato!'); }
}
function addCss(){
  if($('trtCss')) return;
  var s = document.createElement('style'); s.id = 'trtCss';
  s.textContent =
    '.trt{background:#f9fafb;border:1px solid #eaecf0;border-radius:12px;padding:12px;margin-bottom:14px}' +
    '.trt-head{font-size:13px;color:#344054;margin-bottom:10px}' +
    '.trt-dir{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}' +
    '.trt-lang{flex:1;text-align:center;font-weight:800;font-size:13px;background:#fff;border:1px solid #d0d5dd;border-radius:10px;padding:8px 6px;color:#101828}' +
    '.trt-swap{border:0;background:#5925dc;color:#fff;border-radius:50%;width:38px;height:38px;font-size:18px;font-weight:800;cursor:pointer;flex:none}' +
    '.trt-ta{width:100%;box-sizing:border-box;padding:10px;border:1px solid #d0d5dd;border-radius:10px;font-size:16px;font-family:inherit;resize:vertical;min-height:70px;background:#fff;color:#101828}' +
    '.trt-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}' +
    '.trt-go{flex:1;border:0;background:#5925dc;color:#fff;border-radius:10px;padding:10px 14px;font-weight:800;font-size:14px;cursor:pointer}' +
    '.trt-go:disabled{opacity:.6;cursor:wait}' +
    '.trt-sec{border:1px solid #d0d5dd;background:#fff;color:#344054;border-radius:10px;padding:10px 12px;font-weight:700;font-size:13px;cursor:pointer}' +
    '.trt-out-wrap{margin-top:10px}' +
    '.trt-out{background:#f4f3ff;border:1px solid #d9d6fe;border-radius:10px;padding:10px;font-size:17px;line-height:1.5;color:#101828;white-space:pre-wrap;word-break:break-word}' +
    '.trt-msg{margin-top:8px;font-size:12px;color:#475467}' +
    '.trt-msg.bad{color:#b42318;font-weight:700}';
  document.head.appendChild(s);
}
function build(){
  var host = $('translationsSection');
  if(!host || !host.parentNode || $('trTool')) return;
  addCss();
  var box = document.createElement('div');
  box.id = 'trTool'; box.className = 'trt';
  box.innerHTML =
    `<div class="trt-head"><strong>🔤 Traduttore Italiano ⇄ Arabo (مصري)</strong></div>` +
    `<div class="trt-dir"><span id="trtFrom" class="trt-lang"></span><button type="button" id="trtSwap" class="trt-swap" title="Inverti direzione">⇄</button><span id="trtTo" class="trt-lang"></span></div>` +
    `<textarea id="trtIn" class="trt-ta" rows="3"></textarea>` +
    `<div class="trt-actions"><button type="button" id="trtGo" class="trt-go">🌐 Traduci</button><button type="button" id="trtClr" class="trt-sec">✕ Pulisci</button></div>` +
    `<div id="trtOutWrap" class="trt-out-wrap" style="display:none"><div id="trtOut" class="trt-out"></div>` +
    `<div class="trt-actions"><button type="button" id="trtCopy" class="trt-sec">📋 Copia</button><button type="button" id="trtSave" class="trt-sec">💾 Salva nel dizionario</button></div></div>` +
    `<div id="trtMsg" class="trt-msg"></div>`;
  host.parentNode.insertBefore(box, host);
  paint();
  $('trtGo').onclick = go;
  $('trtIn').addEventListener('keydown', function(ev){ if((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter'){ ev.preventDefault(); go(); } });
  $('trtClr').onclick = function(){ $('trtIn').value = ''; hideOut(); msg(''); };
  $('trtSwap').onclick = function(){
    var prev = last.out;
    dir = dir === 'it2ar' ? 'ar2it' : 'it2ar';
    try{ localStorage.setItem(DIR_KEY, dir); }catch(e){}
    paint();
    if(prev){ $('trtIn').value = prev; hideOut(); }
    msg('');
  };
  $('trtCopy').onclick = function(){ if(last.out) copyText(last.out); };
  $('trtSave').onclick = function(){
    if(!last.out) return;
    var it = last.dir === 'it2ar' ? last.src : last.out;
    var ar = last.dir === 'it2ar' ? last.out : last.src;
    if(it.length > 120 || ar.length > 120){ msg('Testo troppo lungo: nel dizionario salva solo parole o frasi brevi.', true); return; }
    savePair(it, ar);
    msg('✅ Salvata nel dizionario: ' + it + ' ⇄ ' + ar);
  };
}

window.bpTrTool = {go: go, build: build, setDir: function(d){ dir = d === 'ar2it' ? 'ar2it' : 'it2ar'; paint(); }, getDir: function(){ return dir; }};
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
setInterval(function(){ if(!$('trTool')) build(); }, 1500);
})();
