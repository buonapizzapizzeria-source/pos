
/* Modalita' silenziosa: un tasto 🔔/🔕 nell'intestazione. Spento = niente suggerimenti WhatsApp, niente popup/toast di conferma. Restano SEMPRE: nuovo ordine, errori, avvisi quota. */
(function(){
  if(window.__bpQuiet) return; window.__bpQuiet = 1;
  var KEY = 'bp_quiet';
  function load(){ try{ return localStorage.getItem(KEY) === '1'; }catch(e){ return false; } }
  var quiet = load();
  /* b38.424 · come sul telefono: a mano, per un tempo, fino a fine turno o a orari fissi */
  var SK = 'bp_dnd', st = {on: quiet, until: 0, sched: false, from: '23:00', to: '10:00', skip: 0, end1: '15:00', end2: '22:00', ex: {forno: 1}};
  try{ var sv = JSON.parse(localStorage.getItem(SK) || 'null'); if(sv) Object.keys(st).forEach(function(k){ if(typeof sv[k] === typeof st[k]) st[k] = sv[k]; }); }catch(e){}
  /* b38.487 · استثناءات: حاجات بترن حتى وعدم الإزعاج شغال. pass(k) بيفتح الصوت شوية للحاجة دي بس */
  var EX = [['web', '🌐', 'Ordine online', 'أوردر أونلاين'], ['neu', '🆕', 'Ordine da un altro telefono', 'أوردر جديد من جهاز تاني'], ['late', '🚨', 'Ordine in ritardo', 'أوردر متأخر'], ['forno', '🔥', 'Timer del forno', 'منبه الفرن'], ['moved', '📍', 'Il cliente cambia posizione', 'الزبون غيّر مكانه'], ['ann', '📣', 'Annunci per forno e kebab', 'نداء الأوردرات للفرن والكباب'], ['tap', '👆', 'Quello che tocco io', 'اللي أدوس عليه بإيدي']];
  var passT = 0, passI = 0;
  function silent(){ return quiet && Date.now() > passT; }
  function exOn(k){ return !!(st.ex && st.ex[k]); }
  function pass(k, ms){ if(!quiet || !exOn(k)) return false; passT = Math.max(passT, Date.now() + (ms || 9000)); vol(); clearTimeout(passI); passI = setTimeout(vol, passT - Date.now() + 60); return true; }
  function vol(){ var z = silent(); gains.forEach(function(g){ try{ g.gain.value = z ? 0 : 1; }catch(e){} }); media.forEach(function(m){ if(!m.srcObject) hush(m); }); }
  function mins(h){ var m = /^(\d{1,2}):(\d{2})/.exec(h || ''); return m ? +m[1] * 60 + +m[2] : 0; }
  function inWin(d){ var n = d.getHours() * 60 + d.getMinutes(), a = mins(st.from), b = mins(st.to); return a === b ? false : a < b ? (n >= a && n < b) : (n >= a || n < b); }
  function nextAt(h){ var d = new Date(), m = mins(h); d.setHours(Math.floor(m / 60), m % 60, 0, 0); if(d.getTime() <= Date.now()) d.setDate(d.getDate() + 1); return d.getTime(); }
  function active(){ return !!(st.on || st.until > Date.now() || (st.sched && Date.now() >= st.skip && inWin(new Date()))); }
  function keep(){ try{ localStorage.setItem(SK, JSON.stringify(st)); }catch(e){} }
  function hm(t){ var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  /* fino a quando resta muto: '' = finche' lo spegni */
  function ends(){ if(st.on) return ''; var t = st.until > Date.now() ? hm(st.until) : ''; if(st.sched && Date.now() >= st.skip && inWin(new Date())){ var w = nextAt(st.to); if(w > st.until) t = hm(w); } return t; }
  quiet = active();
  var T0 = Date.now(), CALM_MS = 60000; /* primo minuto dopo l'apertura: niente popup di benvenuto / arretrati */
  function calm(){ return quiet || (Date.now() - T0 < CALM_MS); }
  window.bpIsQuiet = function(){ return quiet; };
  function T(it,ar){ try{ return window.bpL ? window.bpL(it,ar) : it; }catch(e){ return it; } }

  /* b38.484 · داس بإيده على زرار صوت (🔊 / 📣 / جرّب) والصوت مقفول: نقوله السبب ونرجّع الصوت بدوسة، بدل السكوت */
  var tapAt = 0, burst = [], bt = 0;
  document.addEventListener('click', function(e){ if(!e.isTrusted || !e.target.closest) return; var b = e.target.closest('button,a,[role="button"],[role="switch"],label'); if(b && !b.closest('#bpDndAsk,#bpDndSheet') && (/🔊|📣|🎧/.test(b.textContent) || b.matches('[data-try],[data-a="test"],[data-a="lttest"],[data-tl2="chm"],[onclick*="playOrderChime"]'))) tapAt = Date.now(); }, true);
  function tapped(){ return Date.now() - tapAt < 1500; }
  function asked(again){
    if(!tapped()) return; burst.push(again); clearTimeout(bt);
    bt = setTimeout(function(){
      var B = burst; burst = []; tapAt = 0; var o = document.getElementById('bpDndAsk'); if(o) o.remove();
      o = document.createElement('div'); o.id = 'bpDndAsk'; o.className = 'no-print'; o.setAttribute('data-noar', '1'); o.dir = T('ltr', 'rtl'); o.setAttribute('role', 'alertdialog');
      o.innerHTML = '<div><b>🔕 ' + T('Non disturbare è attivo', 'عدم الإزعاج شغال') + '</b><span>' + T('Per questo non senti niente.', 'عشان كده مفيش أي صوت بيطلع.') + '</span><button type="button" data-y>🔊 ' + T('Riattiva i suoni', 'رجّع الصوت') + '</button><button type="button" data-n>' + T('Lascia così', 'سيبه كده') + '</button></div>';
      o.onclick = function(ev){ if(ev.target.closest('[data-y]')){ o.remove(); off(); B.forEach(function(f){ try{ f(); }catch(e){} }); } else if(ev.target === o || ev.target.closest('[data-n]')) o.remove(); };
      document.body.appendChild(o);
    }, 120);
  }
  /* داس والصوت مفتوح بس الجهاز ما نطقش: نقوله يراجع إيه */
  function heard(u){
    var ok = false; try{ u.addEventListener('start', function(){ ok = true; }); }catch(e){ return; }
    clearTimeout(heard.t); heard.t = setTimeout(function(){ try{ if(!ok && !window.speechSynthesis.speaking) flash(T('Il telefono non ha parlato: alza il volume multimediale o controlla la voce nelle impostazioni', 'الجهاز ما نطقش: علّي صوت الميديا، أو راجع «تحويل النص إلى كلام» في إعدادات الجهاز')); }catch(e){} }, 3500);
  }
  window.bpDnd = {on: function(){ return silent(); }, pass: pass, ex: function(k){ return !quiet || exOn(k); }, off: function(){ off(); }, asked: asked, panel: function(){ panel(); }};

  /* b38.423 · Non disturbare: nessun suono, voce o vibrazione da questo programma finche' e' acceso (senza orari) */
  var gains = [], media = [];
  var RAW = window.__bpRaw = {}; /* b38.438: solo per il timer del forno, che deve suonare sempre */
  var AN = window.AudioNode;
  if(AN && AN.prototype.connect){
    var conn = AN.prototype.connect; RAW.out = function(node, ctx){ return conn.call(node, ctx.destination); };
    AN.prototype.connect = function(dest){
      try{
        var c = this.context, Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        if(dest && c && dest === c.destination && !(Off && c instanceof Off)){
          var g = c.__bpG;
          if(!g){ g = c.createGain(); g.gain.value = silent() ? 0 : 1; conn.call(g, c.destination); c.__bpG = g; gains.push(g); if(gains.length > 60) gains.shift(); }
          arguments[0] = g;
        }
      }catch(e){}
      return conn.apply(this, arguments);
    };
  }
  function hush(el){
    if(silent() && !el.muted){ el.muted = true; el.__bpM = 1; }
    else if(!silent() && el.__bpM){ el.muted = false; el.__bpM = 0; }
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
    if(ss){ var speak = ss.speak.bind(ss); RAW.speak = speak;
      ss.speak = function(u){
        if(quiet && tapped()) pass('tap');
        if(silent()){ asked(function(){ speak(u); }); setTimeout(function(){ try{ if(u && u.onend) u.onend({type:'end', utterance:u}); }catch(e){} }, 400); return; }
        if(tapped()) heard(u);
        return speak(u);
      };
    }
  }catch(e){}
  try{ if(navigator.vibrate){ var vib = navigator.vibrate.bind(navigator); RAW.vibrate = vib; navigator.vibrate = function(p){ return silent() ? true : vib(p); }; } }catch(e){}
  /* le notifiche con l'app in sottofondo le mostra sw.js: gli lasciamo un segno */
  function flag(){ try{ if(window.caches) caches.open('bp-dnd').then(function(c){ return c.put('bp-dnd-flag', new Response(JSON.stringify(st))); }).catch(function(){}); }catch(e){} }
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
    clearTimeout(flash._t); flash._t = setTimeout(function(){ note.style.display = 'none'; }, Math.max(2200, t.length * 60));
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
    if(!p){ p = document.createElement('button'); p.type = 'button'; p.id = 'bpDndBar'; p.className = 'no-print'; p.setAttribute('data-noar','1'); p.onclick = function(){ panel(); }; document.body.appendChild(p); }
    var e = ends();
    var t = T('Non disturbare', 'عدم الإزعاج') + (e ? ' · ' + T('fino alle ', 'لحد ') + e : ''); if(p.title !== t){ p.title = t; p.setAttribute('aria-label', t); } /* b38.434: solo un puntino rosso */
  }
  function refresh(){
    var q = active();
    if(q !== quiet){
      quiet = q;
      if(quiet){ try{ var au = document.getElementById('auStack'); if(au) au.innerHTML = ''; }catch(e){} }
      apply(); flash(quiet ? T('⛔ Non disturbare: nessun suono né vibrazione', '⛔ مفيش أي صوت ولا هزّة') : T('🔔 Suoni di nuovo attivi', '🔔 الصوت رجع'));
    }
    try{ localStorage.setItem(KEY, quiet ? '1' : '0'); }catch(e){}
    sync(); bar();
  }
  function off(){ st.on = false; st.until = 0; if(st.sched && inWin(new Date())) st.skip = nextAt(st.to); keep(); flag(); refresh(); }
  function start(until){ st.on = !until; st.until = until || 0; keep(); flag(); refresh(); }
  function panel(){
    var old = document.getElementById('bpDndSheet'); if(old){ old.remove(); return; }
    var w = document.createElement('div'); w.id = 'bpDndSheet'; w.className = 'no-print'; w.setAttribute('data-noar', '1');
    w.dir = T('ltr', 'rtl');
    var e = ends();
    function time(k){ return '<input type="time" data-t="' + k + '" value="' + st[k] + '">'; }
    w.innerHTML = '<div class="dn-box"><b class="dn-h">⛔ ' + T('Non disturbare', 'عدم الإزعاج') + '</b>'
      + '<div class="dn-now">' + (quiet ? T('Attivo', 'شغال') + (e ? ' · ' + T('fino alle ', 'لحد ') + e : '') : T('Spento', 'مقفول')) + '</div>'
      + (quiet ? '<button type="button" class="dn-off" data-d="off">🔔 ' + T('Spegni ora', 'اقفله دلوقتي') + '</button>' : '')
      + '<div class="dn-g"><button type="button" data-d="30">' + T('30 minuti', 'نص ساعة') + '</button><button type="button" data-d="60">' + T('1 ora', 'ساعة') + '</button><button type="button" data-d="shift">' + T('Fine turno', 'لآخر الشيفت') + '</button><button type="button" data-d="on">' + T('Finché lo spengo', 'لحد ما أقفله') + '</button></div>'
      + '<div class="dn-s"><button type="button" data-d="sched" class="' + (st.sched ? 'on' : '') + '">' + (st.sched ? '✅ ' : '⚪ ') + T('Ogni giorno a orario', 'كل يوم بمواعيد') + '</button>'
      + '<label>' + T('dalle', 'من') + time('from') + '</label><label>' + T('alle', 'لحد') + time('to') + '</label></div>'
      + '<div class="dn-s dn-small"><span>' + T('Fine turno', 'آخر الشيفت') + '</span><label>' + T('pranzo', 'الضهر') + time('end1') + '</label><label>' + T('sera', 'بالليل') + time('end2') + '</label></div>'
      + '<div class="dn-e"><b>' + T('Fai suonare lo stesso', 'دول يرنّوا برضو') + '</b>' + EX.map(function(x){ return '<button type="button" role="switch" aria-checked="' + exOn(x[0]) + '" data-d="ex" data-x="' + x[0] + '" class="' + (exOn(x[0]) ? 'on' : '') + '"><i>' + x[1] + '</i><span>' + T(x[2], x[3]) + '</span><u></u></button>'; }).join('') + '</div>'
      + '<button type="button" class="dn-x" data-d="x">' + T('Chiudi', 'تمام') + '</button></div>';
    w.onclick = function(ev){
      if(ev.target === w){ w.remove(); return; }
      var b = ev.target.closest('[data-d]'); if(!b) return;
      var d = b.getAttribute('data-d');
      if(d === 'ex'){ var kx = b.getAttribute('data-x'); st.ex = st.ex || {}; st.ex[kx] = exOn(kx) ? 0 : 1; keep(); flag(); bar(); var sc = w.querySelector('.dn-box').scrollTop; w.remove(); panel(); document.querySelector('#bpDndSheet .dn-box').scrollTop = sc; return; }
      if(d === 'sched'){ st.sched = !st.sched; st.skip = 0; keep(); flag(); refresh(); w.remove(); panel(); return; }
      if(d === 'off') off(); else if(d === 'on') start(0); else if(d === '30' || d === '60') start(Date.now() + d * 60000);
      else if(d === 'shift') start(Math.min(nextAt(st.end1), nextAt(st.end2)));
      w.remove();
    };
    w.onchange = function(ev){ var k = ev.target.getAttribute && ev.target.getAttribute('data-t'); if(!k || !ev.target.value) return; st[k] = ev.target.value; st.skip = 0; keep(); flag(); refresh(); };
    document.body.appendChild(w);
  }
  function mount(){
    if(document.getElementById('bpQuietBtn')) return true;
    var host = document.getElementById('bpHdrR') || document.querySelector('header');
    if(!host) return false;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'bpQuietBtn'; b.className = 'secondary bp-theme-btn';
    b.onclick = function(){ panel(); };
    var ref = document.getElementById('bpLangBtn') || document.getElementById('bpThemeBtn');
    if(ref && ref.parentNode === host) host.insertBefore(b, ref); else host.appendChild(b);
    sync(); return true;
  }
  sync();
  if(document.body) bar();
  setInterval(refresh, 3000);
  function __bpFin(){ try{ mount(); }catch(e){} try{ window.__bpHdrSafe && window.__bpHdrSafe(); }catch(e){} try{ window.__bpHc && window.__bpHc(); }catch(e){} try{ if(localStorage.getItem('bp_grid_early') !== '0' && window.__bpMenuRender) window.__bpMenuRender(); }catch(e){} } /* b38.163: آخر بناء للشبكة عند الجاهزية (لو الـHTML هو هو مش بيتبدّل) */ /* b38.156: آخر تركيب = نحسب أعمدة الشريط */
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', __bpFin); else __bpFin();
  var n = 0, iv = setInterval(function(){ if(mount() || ++n > 40) clearInterval(iv); }, 500);
  /* se l'intestazione viene ricostruita, rimetti il tasto */
  setInterval(function(){ if(!document.getElementById('bpQuietBtn')) mount(); }, 3000);
})();
