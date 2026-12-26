
/* ===== v4 · Piano orari (carrello) ===== */
(function(){
  if(window.__bpPlan) return; window.__bpPlan = 1;
  var LS = 'bp_plan_gran', SLOT = 15 * 60000, sheet = null, timer = 0, openRows = {};
  function $(s, r){ return (r || document).querySelector(s); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function pad(n){ return n < 10 ? '0' + n : '' + n; }
  function hhmm(ms){ var d = new Date(ms); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function dayStart(ms){ var d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function H(){ return window.__pz && window.__pz.h; }
  function cap(s){ try{ return window.__ov.cap(s) || 1; }catch(e){ return 12; } }
  function gran(){ var g = 0; try{ g = Number(localStorage.getItem(LS)); }catch(e){} return (g === 30 || g === 60) ? g : 15; }
  function setGran(g){ try{ localStorage.setItem(LS, String(g)); }catch(e){} }
  function selDay(){
    try{ var cb = $('#orderIsScheduled'), dt = $('#orderScheduledDate');
      if(cb && cb.checked && dt && dt.value){ var p = dt.value.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).getTime(); } }catch(e){}
    return dayStart(Date.now());
  }
  function selTime(){ try{ return getSelectedDeliveryTime(); }catch(e){ return 'Prima possibile'; } }
  function editingId(){ try{ return (typeof editingOrderId !== 'undefined' && editingOrderId) ? editingOrderId : null; }catch(e){ return null; } }
  function toast(m){ try{ var h = H(); if(h && h.toast) h.toast(m); }catch(e){} }

  /* ---- classificazione righe: pizza / panino(kebab,piadina) / fritti / bibite ---- */
  var SAUCE = /^(ketchup|maionese|senape|barbecue|bbq|salsa(\s\w+)?|tabasco|harissa|posate|pane)\b/;
  function kcat(nm){
    if(/piadin/.test(nm)) return 'panino';
    if(/calzon/.test(nm)) return 'pizza';
    if(/pizz[^|]*kebab|kebab[^|]*pizz/.test(nm)) return 'pizza';
    if(/panin|kebab|kebap|burger|durum|falafel/.test(nm)) return 'panino';
    return 'pizza';
  }
  function addItem(c, i){
    try{ if(bpIsSvc(i.product_name)) return; }catch(e){}
    var q = Number(i.quantity || 1), base, nm;
    try{ base = splitProductAndMods(i.product_name).baseName; }catch(e){ base = String(i.product_name || ''); }
    nm = (base + ' ' + (i.size || '')).toLowerCase().trim();
    if(SAUCE.test(nm)) return;
    var mu = 0, fd = {f: 0, d: 0};
    try{ mu = bpMenuUnits(i) || 0; }catch(e){}
    try{ fd = bpItemFD(i) || fd; }catch(e){}
    if(mu > 0){ c.fritti += fd.f || 0; c.bibite += fd.d || 0; c[kcat(nm.replace(/^men[uù]\s+/, ''))] += q; }
    else if(fd.d > 0) c.bibite += fd.d;
    else if(fd.f > 0) c.fritti += fd.f;
    else c[kcat(nm)] += q;
  }
  function zero(){ return {pizza: 0, panino: 0, fritti: 0, bibite: 0}; }
  function countOrder(o){ var c = zero(), h = H(), its = []; try{ its = h.itemsOf(o.id) || []; }catch(e){} its.forEach(function(i){ addItem(c, i); }); return c; }
  function countCart(){
    var c = zero();
    try{ cart.forEach(function(x){ addItem(c, {product_name: x.name, size: x.size, quantity: x.qty}); }); }catch(e){}
    return c;
  }

  /* ---- costruzione fasce ---- */
  function build(g){
    var h = H(); if(!h) return null;
    var now = Date.now(), day = selDay(), ex = editingId(), G = g * 60000, isToday = day === dayStart(now), map = {}, last = 0;
    h.allOrders().forEach(function(o){
      if(ex != null && String(o.id) === String(ex)) return;
      var s = h.stOf(o); if(s !== 'Nuovo' && s !== 'In preparazione') return;
      var tg = h.targetMs(o), cr = o.created_at ? new Date(o.created_at).getTime() : now;
      var t = isNaN(tg.ms) ? Math.max(now, cr) : tg.ms;
      if(isToday && t < now) t = now;
      if(dayStart(t) !== day) return;
      var c = countOrder(o); if(!(c.pizza + c.panino + c.fritti + c.bibite)) return;
      var k = Math.floor(t / G) * G, e = map[k] || (map[k] = {s: k, ords: [], c: zero()});
      e.ords.push({o: o, c: c, t: t});
      ['pizza', 'panino', 'fritti', 'bibite'].forEach(function(q){ e.c[q] += c[q]; });
      if(k > last) last = k;
    });
    var CLOSE = day + 23 * 3600000, first = 0;
    for(var kk in map){ kk = Number(kk); if(!first || kk < first) first = kk; }
    var start = isToday ? Math.floor(now / G) * G : day + 11 * 3600000;
    if(!isToday && first && first < start) start = first;
    var end = Math.max(CLOSE, last + G); if(end > day + 24 * 3600000) end = day + 24 * 3600000;
    if(end <= start) end = Math.min(start + 4 * G, day + 24 * 3600000);
    var rows = [];
    for(var s = start; s < end; s += G) rows.push(map[s] || {s: s, ords: [], c: zero()});
    return {rows: rows, day: day, now: now, G: G, g: g, isToday: isToday};
  }
  function level(r, G){
    var m = G / SLOT, ratio = r.c.pizza / (cap(r.s) * m);
    if(ratio >= 1) return {cl: 'f', pct: 100};
    if(ratio >= .75 || r.ords.length >= 4 * m) return {cl: 'a', pct: Math.max(ratio * 100, 75)};
    return {cl: '', pct: Math.max(ratio * 100, r.ords.length ? 8 : 0)};
  }
  function chips(c, n){
    var h = '';
    if(n != null) h += '<span class="pl-c o">📋 ' + n + '</span>';
    if(c.pizza) h += '<span class="pl-c p">🍕 ' + c.pizza + '</span>';
    if(c.panino) h += '<span class="pl-c k">🥙 ' + c.panino + '</span>';
    if(c.fritti) h += '<span class="pl-c f">🍟 ' + c.fritti + '</span>';
    if(c.bibite) h += '<span class="pl-c d">🥤 ' + c.bibite + '</span>';
    return h;
  }

  /* ---- imposta l'orario nel carrello ---- */
  function setTimeMs(ms){
    var now = Date.now(); if(ms < now){ ms = Math.ceil(now / SLOT) * SLOT; }
    var d = new Date(ms), hh = pad(d.getHours()), mm = pad(d.getMinutes()), h = $('#deliveryHour'), m = $('#deliveryMinute'); if(!h || !m) return;
    h.value = hh; try{ onTimeHourChange(); }catch(e){}
    if(!Array.prototype.some.call(m.options, function(o){ return o.value === mm; })){ var op = document.createElement('option'); op.value = mm; op.textContent = ':' + mm; m.appendChild(op); }
    m.value = mm; try{ refreshTimeBtn(); }catch(e){}
    [h, m].forEach(function(x){ try{ x.dispatchEvent(new Event('change', {bubbles: true})); }catch(e){} });
    toast('⏰ Orario impostato: ' + hhmm(ms));
  }
  function setAsap(){
    var h = $('#deliveryHour'); if(!h) return; h.value = 'Prima possibile';
    try{ onTimeHourChange(); }catch(e){} try{ refreshTimeBtn(); }catch(e){}
    try{ h.dispatchEvent(new Event('change', {bubbles: true})); }catch(e){}
    toast('⚡ Subito (Prima possibile)');
  }

  /* ---- pannello ---- */
  function paint(){
    if(!sheet) return;
    var g = gran(), B = build(g), list = $('.pl-list', sheet), top = list ? list.scrollTop : 0;
    if(!B){ $('.pl-list', sheet).innerHTML = '<div class="pl-free" style="padding:16px">Dati ordini non ancora disponibili…</div>'; return; }
    var t = selTime(), sel = null, m = /^(\d{1,2}):(\d{2})$/.exec(t);
    if(m){ var d = new Date(B.day); d.setHours(+m[1], +m[2], 0, 0); sel = Math.floor(d.getTime() / B.G) * B.G; }
    var cc = countCart(), has = cc.pizza + cc.panino + cc.fritti + cc.bibite > 0, html = '';
    $('.pl-cart', sheet).innerHTML = has ? '<span>🧾 Questo ordine:</span>' + chips(cc) : '<span style="opacity:.75">🧾 Carrello vuoto · tocca una fascia per scegliere l\'orario</span>';
    var curSlot = B.isToday ? Math.floor(B.now / B.G) * B.G : -1;
    B.rows.forEach(function(r){
      var lv = level(r, B.G), end = r.s + B.G, n = r.ords.length;
      html += '<div class="pl-r ' + lv.cl + (r.s === sel ? ' sel' : '') + (r.s === curSlot ? ' now' : '') + (openRows[r.s] ? ' open' : '') + '" data-s="' + r.s + '">' +
        '<div class="pl-t">' + hhmm(r.s) + (B.g > 15 ? '<small>→ ' + hhmm(end) + '</small>' : '') + '</div>' +
        '<div class="pl-b">' + (n ? chips(r.c, n) : '<span class="pl-free">✓ libero</span>') + '</div>' +
        (n ? '<button type="button" class="pl-i" data-i="' + r.s + '">' + (openRows[r.s] ? '▴' : '▾') + '</button>' : '<span></span>') +
        '<div class="pl-bar"><i style="width:' + Math.min(100, lv.pct) + '%"></i></div>';
      if(n){
        html += '<div class="pl-ex">' + r.ords.map(function(x){
          var nm = ''; try{ nm = x.o.customer_name || ''; }catch(e){}
          return '<div><b>#' + esc(x.o.id) + '</b> · ' + hhmm(x.t) + (nm ? ' · ' + esc(nm) : '') + ' ' + chips(x.c) + '</div>';
        }).join('') + '</div>';
      }
      html += '</div>';
    });
    $('.pl-list', sheet).innerHTML = html; $('.pl-list', sheet).scrollTop = top;
    $$('.pl-seg button', sheet).forEach(function(b){ b.classList.toggle('on', Number(b.getAttribute('data-g')) === g); });
  }
  function $$(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function openSheet(){
    if(sheet) return;
    sheet = document.createElement('div'); sheet.id = 'bpPlan'; sheet.className = 'no-print';
    sheet.innerHTML = '<div class="pl-sh"><div class="pl-h"><h3>🗓️ Piano orari<small>المواعيد</small></h3><button type="button" class="pl-x" data-x="1">✕</button></div>' +
      '<div class="pl-tools"><div class="pl-seg"><button type="button" data-g="15">15\'</button><button type="button" data-g="30">30\'</button><button type="button" data-g="60">1 ora</button></div><button type="button" class="pl-asap" data-asap="1">⚡ Subito</button></div>' +
      '<div class="pl-cart"></div><div class="pl-list"></div>' +
      '<div class="pl-hint">📋 ordini · 🍕 pizze · 🥙 panini/kebab/piadine · 🍟 fritti · 🥤 bibite — solo ordini Nuovo / In preparazione. Tocca una fascia per usarla come orario, ▾ per vedere gli ordini.</div></div>';
    document.body.appendChild(sheet);
    sheet.addEventListener('click', function(e){
      var t;
      if(e.target === sheet || e.target.closest('[data-x]')){ closeSheet(); return; }
      if((t = e.target.closest('[data-g]'))){ setGran(Number(t.getAttribute('data-g'))); openRows = {}; paint(); return; }
      if(e.target.closest('[data-asap]')){ setAsap(); closeSheet(); return; }
      if((t = e.target.closest('[data-i]'))){ var s = t.getAttribute('data-i'); openRows[s] = !openRows[s]; paint(); return; }
      if((t = e.target.closest('.pl-r'))){ setTimeMs(Number(t.getAttribute('data-s'))); closeSheet(); }
    });
    paint(); timer = setInterval(function(){ try{ paint(); }catch(e){} }, 3000);
  }
  function closeSheet(){ if(!sheet) return; clearInterval(timer); sheet.remove(); sheet = null; try{ refreshBtn(); }catch(e){} }

  /* ---- pulsante in cima al carrello ---- */
  function btnSummary(){
    var B = build(15); if(!B) return 'Tocca per vedere gli orari occupati';
    var lim = B.now + 60 * 60000, c = zero(), n = 0;
    B.rows.forEach(function(r){ if(r.s < lim && r.ords.length){ n += r.ords.length; ['pizza', 'panino', 'fritti', 'bibite'].forEach(function(q){ c[q] += r.c[q]; }); } });
    if(!n) return 'Prossima ora: libero ✓';
    var s = 'Prossima ora: ' + n + ' ordin' + (n === 1 ? 'e' : 'i');
    if(c.pizza) s += ' · 🍕' + c.pizza; if(c.panino) s += ' · 🥙' + c.panino; if(c.fritti) s += ' · 🍟' + c.fritti;
    return s;
  }
  function refreshBtn(){ var s = $('#bpPlanSum'); if(s){ var t = btnSummary(); if(s.textContent !== t) s.textContent = t; } }
  function ensureBtn(){
    var cartEl = document.getElementById('cart'), panel = cartEl && cartEl.closest('section.panel'), tl = panel && panel.querySelector('.topline');
    if(!tl) return;
    var b = document.getElementById('bpPlanBtn');
    if(!b){
      b = document.createElement('button'); b.type = 'button'; b.id = 'bpPlanBtn';
      b.innerHTML = '<span class="pb-ic">🗓️</span><span class="pb-tx"><b>Piano orari<i>المواعيد</i></b><span class="pb-sum" id="bpPlanSum">…</span></span><span class="pb-ch">›</span>';
      b.addEventListener('click', openSheet);
    }
    var bk=document.getElementById('p64Back'); if(bk && bk.parentNode===tl){ if(bk.nextElementSibling!==b) tl.insertBefore(b, bk.nextElementSibling); } else if(tl.nextElementSibling !== b) tl.parentNode.insertBefore(b, tl.nextSibling);
    refreshBtn();
  }
  setInterval(function(){ try{ ensureBtn(); }catch(e){} }, 1500);
  window.__bpPlan = {open: openSheet, close: closeSheet, build: build};
})();

/* ===== v4 · Cucina (pagina normale): zoom + / − + adatta automatico ===== */
(function(){
  if(window.__bpKz) return; window.__bpKz = 1;
  var KEY = 'bp_kz_v1', MIN = .5, MAX = 1.5, st = {z: 1, auto: true}, deb = 0, obs = null, obsEl = null;
  try{ var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if(s && typeof s.z === 'number'){ st.z = Math.min(MAX, Math.max(MIN, s.z)); st.auto = s.auto !== false; } }catch(e){}
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(st)); }catch(e){} }
  function cols(){ return document.getElementById('kitchenCols'); }
  function visible(c){ var h = document.documentElement.classList; return !!c && !(h.contains('bp-bk-new') && window.BP_ROLE !== 'driver') && c.offsetParent !== null; }
  function label(){
    var v = document.getElementById('bpKzV'); if(v) v.textContent = Math.round(st.z * 100) + '%';
    var a = document.querySelector('#bpKzBar [data-kz="auto"]'); if(a) a.classList.toggle('on', st.auto);
  }
  function apply(){ var c = cols(); if(c) c.style.zoom = String(st.z); label(); }
  function fit(){
    var hc = document.documentElement.classList; if(hc.contains('bp-bk-on') || (hc.contains('bp-bk-new') && window.BP_ROLE !== 'driver')) return; /* b38.569: الشاشة القديمة ورا الجديدة، مفيش داعي تتقاس */
    var c = cols(); if(!visible(c)) return; var sg = function(){ var q = c.getBoundingClientRect(); return [q.height, q.top + window.scrollY, window.innerWidth, window.innerHeight, c.style.zoom].map(function(v){ return Math.round(v) || v; }).join(); }; if(sg() === fit.s) return; /* b38.460: niente e' cambiato = niente ricalcolo */
    var reserve = window.innerWidth < 900 ? 92 : 20, z = MAX;
    c.style.zoom = String(z);
    var top = c.getBoundingClientRect().top + window.scrollY;
    for(; z >= MIN - .001; z -= .05){
      c.style.zoom = String(z);
      if(top + c.getBoundingClientRect().height <= window.innerHeight - reserve) break;
    }
    st.z = Math.round(Math.min(MAX, Math.max(MIN, z)) * 100) / 100; apply(); save(); fit.s = sg();
  }
  function later(){ clearTimeout(deb); deb = setTimeout(function(){ if(st.auto) fit(); }, 250); }
  function step(d){ st.auto = false; st.z = Math.round(Math.min(MAX, Math.max(MIN, st.z + d)) * 100) / 100; apply(); save(); }
  function ensure(){
    var c = cols(); if(!c) return;
    var bar = document.getElementById('bpKzBar');
    if(!bar){
      bar = document.createElement('div'); bar.id = 'bpKzBar';
      bar.innerHTML = '<span class="kz-l">🔍 Zoom</span><button type="button" data-kz="-" aria-label="Riduci">−</button><b id="bpKzV">100%</b><button type="button" data-kz="+" aria-label="Ingrandisci">+</button><button type="button" class="kz-t" data-kz="auto">⤢ Auto</button><button type="button" class="kz-t" data-kz="1">100%</button>';
      bar.addEventListener('click', function(e){
        var t = e.target.closest('[data-kz]'); if(!t) return; var k = t.getAttribute('data-kz');
        if(k === '-') step(-.1); else if(k === '+') step(.1);
        else if(k === '1'){ st.auto = false; st.z = 1; apply(); save(); }
        else if(k === 'auto'){ st.auto = !st.auto; save(); if(st.auto) fit(); else label(); }
      });
    }
    if(c.previousElementSibling !== bar) c.parentNode.insertBefore(bar, c);
    if(obsEl !== c){ if(obs) obs.disconnect(); obsEl = c; obs = new MutationObserver(later); obs.observe(c, {childList: true, subtree: true}); apply(); later(); }
  }
  window.addEventListener('resize', later); window.addEventListener('orientationchange', function(){ setTimeout(later, 300); });
  var wasVis = false;
  setInterval(function(){ try{ ensure(); var v = visible(cols()); if(v && !wasVis) later(); wasVis = v; }catch(e){} }, 1000);
})();
