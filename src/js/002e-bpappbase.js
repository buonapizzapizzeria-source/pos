/* b38.455 · motore dell'app Android (window.BPNative, versione 1.3+): quello che la WebView non ha
   (dettatura, file, condivisione, stampa, schermo acceso) con gli stessi nomi del browser, cosi' il resto del gestionale non cambia.
   Fuori dall'app non fa nulla. Deve restare PRIMA di ogni altro modulo: molti leggono webkitSpeechRecognition all'avvio. */
(function(){
 'use strict';
 var N = window.BPNative, m = navigator.userAgent.match(/BPApp\/(\d+)\.(\d+)/), V = N && m ? Number(m[1]) * 100 + Number(m[2]) : 0;
 function send(o){ try{ N.postMessage(JSON.stringify(o)); return true; }catch(e){ return false; } }
 window.bpApp = {v: V, send: function(o){ return V >= 103 && send(o); }, info: null};
 if(V < 103 || window.top !== window) return;
 var D = document;
 function def(o, k, v){ try{ Object.defineProperty(o, k, {value: v, configurable: true, writable: true}); }catch(e){ try{ o[k] = v; }catch(x){} } }

 /* ---------- dettatura ---------- */
 if(/BPSr\/1/.test(navigator.userAgent)){
  var R = {}, n = 0;
  var SR = function(){ this.lang = ''; this.continuous = this.interimResults = false; this.maxAlternatives = 1; this.onstart = this.onresult = this.onerror = this.onend = this.onspeechstart = this.onaudiostart = this.onnomatch = null; this._l = {}; this._id = 0; };
  SR.prototype = {constructor: SR,
   addEventListener: function(k, f){ (this._l[k] = this._l[k] || []).push(f); }, removeEventListener: function(k, f){ this._l[k] = (this._l[k] || []).filter(function(x){ return x !== f; }); },
   _f: function(k, e){ e = e || {}; e.type = k; e.target = this; var me = this; try{ if(typeof me['on' + k] === 'function') me['on' + k](e); }catch(x){ console.warn('[bp-app] sr', k, x); } (me._l[k] || []).forEach(function(f){ try{ f.call(me, e); }catch(x){} }); },
   start: function(){ if(this._id) throw new Error('InvalidStateError'); this._id = ++n; R[n] = this; send({t: 'sr', id: n, lang: this.lang || D.documentElement.lang || 'it-IT', max: Math.max(1, this.maxAlternatives | 0)}); },
   stop: function(){ if(this._id) send({t: 'sr', 'do': 'stop', id: this._id}); }, abort: function(){ if(this._id) send({t: 'sr', 'do': 'abort', id: this._id}); }};
  window.__bpSr = function(id, k, x){
   var r = R[id]; if(!r) return;
   if(k === 'start'){ r._f('start'); r._f('audiostart'); } else if(k === 'speech') r._f('speechstart');
   else if(k === 'partial' || k === 'final'){ if(k === 'partial' && !r.interimResults) return; var a = x.slice(0, Math.max(1, r.maxAlternatives | 0)); a.isFinal = k === 'final'; a.item = function(i){ return a[i]; }; var l = [a]; l.item = function(i){ return l[i]; }; r._f('result', {resultIndex: 0, results: l}); }
   else if(k === 'error') r._f('error', {error: x, message: ''}); else if(k === 'end'){ delete R[id]; r._id = 0; r._f('end'); }
  };
  def(window, 'SpeechRecognition', SR); def(window, 'webkitSpeechRecognition', SR);
 } else { def(window, 'SpeechRecognition', undefined); def(window, 'webkitSpeechRecognition', undefined); } /* la WebView espone il nome ma non funziona: meglio il riconoscimento di riserva */

 /* ---------- schermo acceso ---------- */
 var L = 0;
 def(navigator, 'wakeLock', {request: function(){ L++; if(L === 1) send({t: 'keep', on: true}); var h = [], w = {released: false, type: 'screen', onrelease: null, addEventListener: function(k, f){ h.push(f); }, removeEventListener: function(k, f){ h = h.filter(function(x){ return x !== f; }); }, release: function(){ if(!w.released){ w.released = true; L--; if(!L) send({t: 'keep', on: false}); if(w.onrelease) w.onrelease({}); h.forEach(function(f){ try{ f({}); }catch(e){} }); } return Promise.resolve(); }}; return Promise.resolve(w); }});

 /* ---------- file: «scarica» va nella cartella Download, «condividi» apre le app del telefono ---------- */
 var B = {}, fn = 0, FW = {}, mk = URL.createObjectURL.bind(URL);
 URL.createObjectURL = function(o){ var u = mk(o); if(o instanceof Blob){ B[u] = o; setTimeout(function(){ delete B[u]; }, 60000); } return u; };
 function b64(b){ return new Promise(function(ok, ko){ var r = new FileReader(); r.onload = function(){ ok(String(r.result).split(',')[1] || ''); }; r.onerror = function(){ ko(r.error); }; r.readAsDataURL(b); }); }
 window.__bpFile = function(id, ok, x){ var f = FW[id]; delete FW[id]; if(f) f(ok, x); };
 function save(b, name){ return b64(b).then(function(d){ return new Promise(function(ok){ var id = ++fn; FW[id] = function(g, x){ ok(g); if(bpApp.saved) bpApp.saved(g, name, x); }; send({t: 'file', id: id, name: name, mime: b.type || 'application/octet-stream', data: d}); }); }).catch(function(e){ if(bpApp.saved) bpApp.saved(false, name, String(e && e.message || e)); }); }
 bpApp.save = save;
 function grab(a){ var u = a && a.hasAttribute('download') && a.href || ''; if(!/^(blob|data):/.test(u)) return false; var name = a.getAttribute('download') || 'file'; (B[u] ? Promise.resolve(B[u]) : fetch(u).then(function(r){ return r.blob(); })).then(function(b){ return save(b, name); }).catch(function(e){ if(bpApp.saved) bpApp.saved(false, name, String(e)); }); return true; }
 addEventListener('click', function(e){ var a = e.target && e.target.closest && e.target.closest('a[download]'); if(a && !e.defaultPrevented && grab(a)) e.preventDefault(); });
 window.__bpDl = function(u, name){ var b = B[u]; if(b) save(b, name || 'file'); }; /* chiamato dall'app se il clic e' arrivato fin li' */
 var ck = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function(){ if(!this.isConnected && grab(this)) return; return ck.call(this); };
 def(navigator, 'canShare', function(o){ return !!o && !!(o.text || o.url || o.title || (o.files && o.files.length)); });
 def(navigator, 'share', function(o){ return Promise.all([].map.call(o.files || [], function(f){ return b64(f).then(function(d){ return {name: f.name || 'file', mime: f.type, data: d}; }); })).then(function(l){ if(!send({t: 'share', title: o.title || '', text: o.text || '', url: o.url ? String(new URL(o.url, location.href)) : '', files: l})) throw new Error('share'); }); });

 /* ---------- stampa: foglio A4 o PDF con la finestra di Android ---------- */
 def(window, 'print', function(){ send({t: 'paper', title: D.title}); });
 var wo = window.open.bind(window);
 window.open = function(u, t, f){
  if(u && u !== 'about:blank') return wo(u, t || '_blank', f || '');
  var o = D.createElement('div'); o.className = 'no-print'; o.setAttribute('data-noar', '1'); o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#fff;display:flex;flex-direction:column';
  o.innerHTML = '<div style="display:flex;gap:10px;padding:10px;background:#2b2119"><button type="button" data-w="x" style="flex:1;min-height:52px;border:0;border-radius:14px;background:#4a3a2b;color:#fff;font:700 17px system-ui">✕ ' + T('Chiudi', 'اقفل') + '</button><button type="button" data-w="p" style="flex:2;min-height:52px;border:0;border-radius:14px;background:#a93226;color:#fff;font:800 17px system-ui">🖨️ ' + T('Stampa o PDF', 'اطبع أو PDF') + '</button></div><iframe style="flex:1;border:0;width:100%;background:#fff"></iframe>';
  D.body.appendChild(o); var w = o.querySelector('iframe').contentWindow, last = 0;
  function pr(){ if(Date.now() - last < 1500) return; last = Date.now(); send({t: 'paper', title: w.document.title || D.title, html: '<!doctype html>' + w.document.documentElement.outerHTML}); }
  function cl(){ o.remove(); }
  w.print = pr; w.close = cl; w.focus = function(){}; o.addEventListener('click', function(e){ var b = e.target.closest('[data-w]'); if(b) (b.getAttribute('data-w') === 'x' ? cl : pr)(); });
  if(window.__bpBack) window.__bpBack.push(function(){ if(!o.isConnected) return false; cl(); try{ history.pushState({rd: 1}, ''); }catch(e){} return true; });
  return w;
 };
 function T(a, b){ return window.bpL ? bpL(a, b) : a; }
})();
