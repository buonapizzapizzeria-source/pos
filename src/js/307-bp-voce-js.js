
/* Voce egiziana online: chiede l'audio alla Edge Function «tts-eg», lo salva sul dispositivo e lo riusa.
   Se qualcosa non va, legge con la voce del dispositivo. */
(function(){
 if(window.bpVoce) return;
 var CACHE = 'bp-tts-v1', MAX = 400, gen = 0, chain = Promise.resolve(), audio = null, warned = 0, lastError = '';
 function hash(s){ var a = 5381, b = 52711; for(var i = 0; i < s.length; i++){ var c = s.charCodeAt(i); a = (a * 33 ^ c) >>> 0; b = (b * 31 ^ c) >>> 0; } return a.toString(36) + b.toString(36) + s.length; }
 async function store(){ try{ return window.caches ? await caches.open(CACHE) : null; }catch(e){ return null; } }
 async function fetchAudio(body){
  var key = 'https://bp-tts.local/' + hash(body), c = await store();
  if(c){ try{ var hit = await c.match(key); if(hit) return await hit.blob(); }catch(e){} }
  var tok = ''; try{ var s = await sb.auth.getSession(); tok = (s.data && s.data.session) ? s.data.session.access_token : ''; }catch(e){}
  if(!tok) throw new Error('لازم تعمل Login');
  var base = (el('sbUrl').value || '').trim().replace(/\/$/, ''), anon = (el('sbKey').value || '').trim();
  var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function(){ if(ctl) ctl.abort(); }, 7000);
  try{
   var r = await fetch(base + '/functions/v1/tts-eg', {method: 'POST', signal: ctl ? ctl.signal : undefined, headers: {'Content-Type': 'application/json', 'apikey': anon, 'Authorization': 'Bearer ' + tok}, body: body});
   if(!r.ok){ var msg = ''; try{ var j = await r.json(); msg = j.error || j.message || ''; }catch(e){} throw new Error(r.status === 404 ? 'الدالة tts-eg لسه ما اتنشرتش' : (r.status + ' ' + msg)); }
   var blob = await r.blob(); if(!blob.size) throw new Error('رد فاضي');
   if(c){ try{ await c.put(key, new Response(blob, {headers: {'Content-Type': 'audio/mpeg'}})); var ks = await c.keys(); for(var i = 0; i < ks.length - MAX; i++) await c.delete(ks[i]); }catch(e){} }
   return blob;
  } finally { clearTimeout(to); }
 }
 function playBlob(blob){
  return new Promise(function(res, rej){
   var url = URL.createObjectURL(blob); audio = audio || new Audio();
   function end(){ audio.onended = audio.onerror = audio.onpause = null; URL.revokeObjectURL(url); }
   audio.onended = audio.onpause = function(){ end(); res(); };
   audio.onerror = function(){ end(); rej(new Error('الصوت ما اشتغلش')); };
   audio.src = url;
   var p = audio.play(); if(p && p.catch) p.catch(function(e){ end(); rej(e); });
  });
 }
 /* segs = [{l:'ar'|'it', t}] ; fallback = lettura con la voce del dispositivo. Le richieste si accodano. */
 function play(segs, rate, fallback){
  if(window.bpDnd && bpDnd.on()){ bpDnd.asked(function(){ play(segs, rate, fallback); }); return chain; } /* b38.484 */
  var my = gen, cfg = (window.bpLettura && window.bpLettura.cfg) || {};
  var list = segs.filter(function(g){ return g && String(g.t || '').trim(); }).map(function(g){ return {l: g.l === 'ar' ? 'ar' : 'it', t: String(g.t)}; });
  var parts = [], cur = [], n = 0;
  list.forEach(function(g){ g.t = g.t.slice(0, 600); if(cur.length >= 30 || n + g.t.length > 1200){ parts.push(cur); cur = []; n = 0; } cur.push(g); n += g.t.length; });
  if(cur.length) parts.push(cur);
  chain = chain.then(async function(){
   for(var i = 0; i < parts.length; i++){
    if(my !== gen) return;
    try{
     var blob = await fetchAudio(JSON.stringify({segs: parts[i], voice: cfg.voce, rate: rate}));
     if(my !== gen) return;
     await playBlob(blob); lastError = '';
    }catch(e){
     if(my !== gen) return;
     lastError = String(e && e.name === 'AbortError' ? 'النت بطيء' : (e && e.message) || e); console.warn('[voce]', e);
     if(Date.now() - warned > 30000){ warned = Date.now(); try{ bpFlash('⚠️ الصوت المصري مش شغال: ' + lastError + ' — بقرا بصوت الجهاز'); }catch(x){} }
     var rest = []; parts.slice(i).forEach(function(p){ rest = rest.concat(p); });
     if(fallback) fallback(rest); return;
    }
   }
  }).catch(function(e){ console.warn('[voce]', e); });
  return chain;
 }
 function stop(){ gen++; chain = Promise.resolve(); try{ if(audio && !audio.paused) audio.pause(); }catch(e){} }
 /* come per la voce del dispositivo: un tocco ferma la lettura */
 document.addEventListener('pointerdown', stop, {capture: true, passive: true});
 window.bpVoce = {get: fetchAudio, play: play, stop: stop, error: function(){ return lastError; }};
})();
