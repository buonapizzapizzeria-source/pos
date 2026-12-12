
/* Modalita' silenziosa: un tasto 🔔/🔕 nell'intestazione. Spento = niente suggerimenti WhatsApp, niente popup/toast di conferma. Restano SEMPRE: nuovo ordine, errori, avvisi quota. */
(function(){
  if(window.__bpQuiet) return; window.__bpQuiet = 1;
  var KEY = 'bp_quiet';
  function load(){ try{ return localStorage.getItem(KEY) === '1'; }catch(e){ return false; } }
  var quiet = load();
  var T0 = Date.now(), CALM_MS = 60000; /* primo minuto dopo l'apertura: niente popup di benvenuto / arretrati */
  function calm(){ return quiet || (Date.now() - T0 < CALM_MS); }
  window.bpIsQuiet = function(){ return quiet; };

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
    b.textContent = quiet ? '🔕' : '🔔';
    b.title = quiet ? 'Modalita silenziosa ATTIVA: tocca per riattivare gli avvisi' : 'Avvisi attivi: tocca per silenziare WhatsApp e popup';
  }
  function set(v){
    quiet = !!v; try{ localStorage.setItem(KEY, quiet ? '1' : '0'); }catch(e){}
    if(quiet){ try{ var st = document.getElementById('auStack'); if(st) st.innerHTML = ''; var lt = document.getElementById('liveOrderToast'); }catch(e){} }
    sync();
    flash(quiet ? '🔕 Avvisi silenziati (restano: nuovi ordini ed errori)' : '🔔 Avvisi attivi');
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
  function __bpFin(){ try{ mount(); }catch(e){} try{ window.__bpHdrSafe && window.__bpHdrSafe(); }catch(e){} try{ window.__bpHc && window.__bpHc(); }catch(e){} try{ if(localStorage.getItem('bp_grid_early') !== '0' && window.__bpMenuRender) window.__bpMenuRender(); }catch(e){} } /* b38.163: آخر بناء للشبكة عند الجاهزية (لو الـHTML هو هو مش بيتبدّل) */ /* b38.156: آخر تركيب = نحسب أعمدة الشريط */
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', __bpFin); else __bpFin();
  var n = 0, iv = setInterval(function(){ if(mount() || ++n > 40) clearInterval(iv); }, 500);
  /* se l'intestazione viene ricostruita, rimetti il tasto */
  setInterval(function(){ if(!document.getElementById('bpQuietBtn')) mount(); }, 3000);
})();
