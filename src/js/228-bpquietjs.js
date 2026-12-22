
/* Modalita' silenziosa: un tasto 🔔/🔕 nell'intestazione. Spento = niente suggerimenti WhatsApp, niente popup/toast di conferma. Restano SEMPRE: nuovo ordine, errori, avvisi quota. */
(function(){
  if(window.__bpQuiet) return; window.__bpQuiet = 1;
  var KEY = 'bp_quiet';
  function load(){ try{ return localStorage.getItem(KEY) === '1'; }catch(e){ return false; } }
  var quiet = load();
  var T0 = Date.now(), CALM_MS = 60000; /* primo minuto dopo l'apertura: niente popup di benvenuto / arretrati */
  function calm(){ return quiet || (Date.now() - T0 < CALM_MS); }
  window.bpIsQuiet = function(){ return quiet; };
  function T(it,ar){ try{ return window.bpL ? window.bpL(it,ar) : it; }catch(e){ return it; } }

  /* b38.423 · Non disturbare: nessun suono, voce o vibrazione da questo programma finche' e' acceso (senza orari) */
  var gains = [], media = [];
  var AN = window.AudioNode;
  if(AN && AN.prototype.connect){
    var conn = AN.prototype.connect;
    AN.prototype.connect = function(dest){
      try{
        var c = this.context, Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        if(dest && c && dest === c.destination && !(Off && c instanceof Off)){
          var g = c.__bpG;
          if(!g){ g = c.createGain(); g.gain.value = quiet ? 0 : 1; conn.call(g, c.destination); c.__bpG = g; gains.push(g); if(gains.length > 60) gains.shift(); }
          arguments[0] = g;
        }
      }catch(e){}
      return conn.apply(this, arguments);
    };
  }
  function hush(el){
    if(quiet && !el.muted){ el.muted = true; el.__bpM = 1; }
    else if(!quiet && el.__bpM){ el.muted = false; el.__bpM = 0; }
  }
  if(window.HTMLMediaElement){
    var play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function(){
      if(!this.srcObject){ if(media.indexOf(this) < 0){ media.push(this); if(media.length > 60) media.shift(); } hush(this); }
      return play.apply(this, arguments);
    };
  }
  try{
    var ss = window.speechSynthesis;
    if(ss){ var speak = ss.speak.bind(ss);
      ss.speak = function(u){
        if(quiet){ setTimeout(function(){ try{ if(u && u.onend) u.onend({type:'end', utterance:u}); }catch(e){} }, 400); return; }
        return speak(u);
      };
    }
  }catch(e){}
  try{ if(navigator.vibrate){ var vib = navigator.vibrate.bind(navigator); navigator.vibrate = function(p){ return quiet ? true : vib(p); }; } }catch(e){}
  /* le notifiche con l'app in sottofondo le mostra sw.js: gli lasciamo un segno */
  function flag(){ try{ if(window.caches) caches.open('bp-dnd').then(function(c){ return quiet ? c.put('bp-dnd-flag', new Response('1')) : c.delete('bp-dnd-flag'); }).catch(function(){}); }catch(e){} }
  function apply(){
    gains.forEach(function(g){ try{ g.gain.value = quiet ? 0 : 1; }catch(e){} });
    media.concat([].slice.call(document.querySelectorAll('audio,video'))).forEach(function(el){ if(!el.srcObject) hush(el); });
    if(quiet){ try{ window.speechSynthesis.cancel(); }catch(e){} try{ window.bpVoce.stop(); }catch(e){} }
    flag();
  }
  flag();

  /* 1) toast generici: in silenzioso si saltano (gli errori passano) */
  function wrap(name, badArgIdx){
    var f = window[name]; if(typeof f !== 'function' || f.__bpq) return;
    var w = function(){
      if(calm() && !(badArgIdx != null && arguments[badArgIdx])) return;
      return f.apply(this, arguments);
    };
    w.__bpq = 1; window[name] = w;
  }
  wrap('rdToast'); wrap('bpFlash', 1); wrap('ssToast', 1);

  /* 2) domande "Inviare su WhatsApp?" -> in silenzioso risposta automatica NO */
  var oc = window.confirm;
  window.confirm = function(m){
    if(quiet && /whats\s*app/i.test(String(m))) return false;
    return oc.apply(window, arguments);
  };


  /* 4) arretrati all'apertura: i suggerimenti per ordini GIA' completati prima di aprire l'app non compaiono piu' (e non tornano dopo) */
  function sentAdd(id){ try{ var a = JSON.parse(localStorage.getItem('bp_review_sent') || '[]'); if(a.indexOf(String(id)) < 0){ a.push(String(id)); localStorage.setItem('bp_review_sent', JSON.stringify(a.slice(-300))); } }catch(e){} }
  function judge(t){
    try{
      if(!t || t.nodeType !== 1 || !t.classList || !t.classList.contains('au-t')) return;
      var k = String(t.getAttribute('data-k') || '');
      if(quiet){ t.remove(); return; }
      var m = /^rv:(.+)$/.exec(k);
      if(m){
        var o = null; try{ o = (orders || []).filter(function(x){ return String(x.id) === m[1]; })[0]; }catch(e){}
        var tm = o ? new Date(o.updated_at || o.created_at).getTime() : 0;
        if(Date.now() - T0 < CALM_MS || !tm || tm < T0){ sentAdd(m[1]); t.remove(); }
        return;
      }
      if(Date.now() - T0 < CALM_MS) t.remove();
    }catch(e){}
  }
  try{
    new MutationObserver(function(ms){ ms.forEach(function(m){ [].forEach.call(m.addedNodes, function(n){ judge(n); if(n.querySelectorAll) [].forEach.call(n.querySelectorAll('.au-t'), judge); }); }); })
      .observe(document.body, {childList: true, subtree: true});
  }catch(e){}

  /* 3) tasto */
  var note;
  function flash(t){
    if(!note){ note = document.createElement('div'); note.id = 'bpQuietNote'; document.body.appendChild(note); }
    note.textContent = t; note.style.display = 'block';
    clearTimeout(flash._t); flash._t = setTimeout(function(){ note.style.display = 'none'; }, 2200);
  }
  function sync(){
    document.documentElement.classList.toggle('bp-quiet', quiet);
    var b = document.getElementById('bpQuietBtn'); if(!b) return;
    var ic = quiet ? '⛔' : '🔔'; if(b.textContent !== ic) b.textContent = ic;
    var tt = quiet ? T('Non disturbare ATTIVO: tocca per spegnere', 'عدم الإزعاج شغال: دوس تقفله') : T('Non disturbare: tocca per togliere tutti i suoni', 'عدم الإزعاج: دوس تسكّت كل الأصوات');
    if(b.title !== tt){ b.title = tt; b.setAttribute('aria-label', tt); }
  }
  /* striscia sempre in vista: cosi' non resta acceso per dimenticanza */
  function bar(){
    var p = document.getElementById('bpDndBar');
    if(!quiet){ if(p) p.remove(); return; }
    if(!p){ p = document.createElement('button'); p.type = 'button'; p.id = 'bpDndBar'; p.className = 'no-print'; p.setAttribute('data-noar','1'); p.onclick = function(){ set(false); }; document.body.appendChild(p); }
    var t = T('⛔ Non disturbare · tocca per spegnere', '⛔ عدم الإزعاج · دوس تقفله'); if(p.textContent !== t) p.textContent = t;
  }
  function set(v){
    quiet = !!v; try{ localStorage.setItem(KEY, quiet ? '1' : '0'); }catch(e){}
    if(quiet){ try{ var st = document.getElementById('auStack'); if(st) st.innerHTML = ''; var lt = document.getElementById('liveOrderToast'); }catch(e){} }
    apply(); sync(); bar();
    flash(quiet ? T('⛔ Non disturbare: nessun suono né vibrazione', '⛔ مفيش أي صوت ولا هزّة') : T('🔔 Suoni di nuovo attivi', '🔔 الصوت رجع'));
  }
  function mount(){
    if(document.getElementById('bpQuietBtn')) return true;
    var host = document.getElementById('bpHdrR') || document.querySelector('header');
    if(!host) return false;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'bpQuietBtn'; b.className = 'secondary bp-theme-btn';
    b.onclick = function(){ set(!quiet); };
    var ref = document.getElementById('bpLangBtn') || document.getElementById('bpThemeBtn');
    if(ref && ref.parentNode === host) host.insertBefore(b, ref); else host.appendChild(b);
    sync(); return true;
  }
  sync();
  if(document.body) bar();
  setInterval(function(){ bar(); sync(); }, 3000);
  function __bpFin(){ try{ mount(); }catch(e){} try{ window.__bpHdrSafe && window.__bpHdrSafe(); }catch(e){} try{ window.__bpHc && window.__bpHc(); }catch(e){} try{ if(localStorage.getItem('bp_grid_early') !== '0' && window.__bpMenuRender) window.__bpMenuRender(); }catch(e){} } /* b38.163: آخر بناء للشبكة عند الجاهزية (لو الـHTML هو هو مش بيتبدّل) */ /* b38.156: آخر تركيب = نحسب أعمدة الشريط */
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', __bpFin); else __bpFin();
  var n = 0, iv = setInterval(function(){ if(mount() || ++n > 40) clearInterval(iv); }, 500);
  /* se l'intestazione viene ricostruita, rimetti il tasto */
  setInterval(function(){ if(!document.getElementById('bpQuietBtn')) mount(); }, 3000);
})();
