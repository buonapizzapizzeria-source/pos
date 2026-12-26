
/* Log voce v2: ogni inserimento vocale riceve un NUMERO DI REGISTRO (capture_id). Più inserimenti prima del salvataggio = stesso registro.
   Al salvataggio: numero ordine collegato + differenze tra "cosa ha capito" e "cosa hai salvato" (correzioni). Sync su Supabase (tabella voice_log) con coda offline. */
(function(){
  var KEY = "bp_voice_log_v1", MAX = 400, QKEY = "bp_vl_unsynced", DKEY = "bp_device_id";
  function load(){ try{ return JSON.parse(localStorage.getItem(KEY) || "[]") || []; }catch(e){ return []; } }
  function save(a){ try{ localStorage.setItem(KEY, JSON.stringify(a.slice(-MAX))); }catch(e){} paint(); }
  function v(id){ var e = document.getElementById(id); return e ? String(e.value || "") : ""; }
  function iso(){ return new Date().toISOString(); }
  function dev(){
    var d = ""; try{ d = localStorage.getItem(DKEY) || ""; }catch(e){}
    if(!d){ var ua = navigator.userAgent || "", kind = (/iPad|Tablet|SM-T/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) ? "tablet" : (/Mobi|Android|iPhone/i.test(ua) ? "phone" : "desktop"); d = kind + "-" + Math.random().toString(36).slice(2, 6); try{ localStorage.setItem(DKEY, d); }catch(e){} }
    return d;
  }
  function who(){ var u = document.getElementById("userEmail"); return u ? String(u.textContent || "").trim() : ""; }
  function snap(){
    var items = [];
    try{ items = [...cart.values()].map(function(x){ return {name: x.name, size: x.size, qty: x.qty, price: x.price, menu: !!x.menu, removed: x.removedIngs || [], added: x.addedIngs || [], note: x.itemNote || ""}; }); }catch(e){}
    return {customer: v("customer"), phone: v("phone"), address: v("address"), type: v("type"), payment: v("payment"), notes: v("notes"), items: items};
  }
  /* ---- differenze (fase 2) ---- */
  function bkey(i){ return (i.menu ? "M|" : "") + String(i.name || "").toLowerCase().trim() + "|" + (i.size || ""); }
  function lst(a){ return (a || []).map(function(x){ return String(x).toLowerCase().trim(); }).sort().join(","); }
  function group(items){ var g = {}; (items || []).forEach(function(i){ var k = bkey(i); (g[k] = g[k] || []).push(i); }); return g; }
  function sumq(a){ return a.reduce(function(s, i){ return s + (Number(i.qty) || 0); }, 0); }
  function nm(i){ return (i.menu ? "Menu " : "") + String(i.name || ""); }
  function diff(p, f){
    var d = []; if(!p || !f) return d;
    var pg = group(p.items), fg = group(f.items), keys = {}, rem = [], add = [];
    Object.keys(pg).concat(Object.keys(fg)).forEach(function(k){ keys[k] = 1; });
    Object.keys(keys).forEach(function(k){
      var P = pg[k] || [], F = fg[k] || [];
      if(!P.length){ add.push({name: nm(F[0]), qty: sumq(F)}); return; }
      if(!F.length){ rem.push({name: nm(P[0]), qty: sumq(P)}); return; }
      var pq = sumq(P), fq = sumq(F);
      if(pq !== fq) d.push({t: "qty", name: nm(P[0]), from: pq, to: fq});
      if(P.length === 1 && F.length === 1 && (lst(P[0].removed) !== lst(F[0].removed) || lst(P[0].added) !== lst(F[0].added)))
        d.push({t: "ing", name: nm(P[0]), rem_from: P[0].removed || [], rem_to: F[0].removed || [], add_from: P[0].added || [], add_to: F[0].added || []});
    });
    rem.slice().forEach(function(r){ /* un prodotto tolto + uno aggiunto con stessa quantità = SCAMBIO: il segnale di apprendimento più forte */
      var j = -1; for(var i = 0; i < add.length; i++){ if(add[i].qty === r.qty){ j = i; break; } }
      if(j >= 0){ d.push({t: "swap", heard: r.name, wanted: add[j].name, qty: r.qty}); add.splice(j, 1); rem.splice(rem.indexOf(r), 1); }
    });
    rem.forEach(function(r){ d.push({t: "removed", name: r.name, qty: r.qty}); });
    add.forEach(function(r){ d.push({t: "added", name: r.name, qty: r.qty}); });
    ["type", "payment", "customer", "phone", "address", "notes"].forEach(function(k){
      var a = String(p[k] || "").trim(), b = String(f[k] || "").trim();
      if(a.toLowerCase() !== b.toLowerCase()) d.push({t: a ? "field" : "field_filled", field: k, from: a, to: b});
    });
    return d;
  }
  window.bpVoiceLogDiff = diff;
  /* ---- sync Supabase con coda offline ---- */
  var offUntil = 0, flushing = false, flushTimer = 0;
  function qload(){ try{ return JSON.parse(localStorage.getItem(QKEY) || "[]") || []; }catch(e){ return []; } }
  function qsave(q){ try{ localStorage.setItem(QKEY, JSON.stringify(q)); }catch(e){} }
  function dirty(cid){ if(!cid) return; var q = qload(); if(q.indexOf(cid) < 0){ q.push(cid); qsave(q); } sched(1500); }
  function sched(ms){ clearTimeout(flushTimer); flushTimer = setTimeout(flush, ms); }
  function row(x){ return {capture_id: x.capture_id, order_id: x.order_id != null ? String(x.order_id) : null, device: x.device || "", user_email: x.user || "", lang: x.lang || "", entries: x.entries || [], heard_text: x.text || "", parsed: x.parsed || null, final: x.final || null, diff: x.diff || null, ok: x.ok == null ? null : !!x.ok, status: x.status || "open", created_at: x.ts, updated_at: iso()}; }
  /* b38.521: كل موظف يشوف سجله بس، والمالك يشوف الكل (sql/voicelog_lock_01.sql). سطر اتقال بحساب تاني على نفس الجهاز بيستنى حسابه */
  function mail(s){ return String(s || "").trim().split(/\s+/)[0].toLowerCase(); }
  function mine(x){ var m = mail(who()); return !m || !x.user || mail(x.user) === m; }
  async function privacy(){
    var m = mail(who()); if(m.indexOf("@") < 0 || typeof sb === "undefined" || !sb || navigator.onLine === false || !/^(manager|cashier)$/.test(String(window.BP_ROLE || ""))) return setTimeout(privacy, 15000);
    try{
      var r = await sb.rpc("bp_is_owner"); if(r.error) return; var k = "bp_vl_scope", was = localStorage.getItem(k), now = (r.data === true ? "all:" : "own:") + m; if(was === now && r.data === true) return;
      if(r.data === true) localStorage.removeItem(PKEY); /* رجع المالك: ينزّل الكل تاني */
      else { var q = qload(), a = load(), b = a.filter(function(x){ return mine(x) || q.indexOf(x.capture_id) >= 0; }); if(b.length !== a.length) save(b); localStorage.removeItem(KEY + "_bak"); }
      localStorage.setItem(k, now);
    }catch(e){}
  }
  setTimeout(privacy, 9000);
  async function flush(){
    if(flushing || Date.now() < offUntil || /^(kitchen|driver)$/.test(String(window.BP_ROLE||''))) return;
    var client = null; try{ client = (typeof sb !== "undefined") ? sb : null; }catch(e){}
    if(!client || navigator.onLine === false) return;
    var q = qload(); if(!q.length) return;
    flushing = true;
    try{
      var a = load(), rows = q.map(function(id){ return a.filter(function(x){ return x.capture_id === id; })[0]; }).filter(Boolean).filter(mine).map(row);
      if(rows.length){
        var r = await client.from("voice_log").upsert(rows, {onConflict: "capture_id"});
        if(r && r.error){
          var m = String(r.error.message || "") + " " + String(r.error.code || "");
          if(/42P01|does not exist|schema cache|relation/i.test(m)){ offUntil = Date.now() + 3600000; if(!window.__vlSqlNote){ window.__vlSqlNote = 1; try{ ssToast("🗂️ Registro voce: solo su questo dispositivo. Per Supabase crea la tabella voice_log (pulsante 📋 SQL sotto il microfono).", true); }catch(e){} } }
          else offUntil = Date.now() + 60000;
          return;
        }
      }
      var sent = {}; q.forEach(function(id){ var z = a.filter(function(x){ return x.capture_id === id; })[0]; if(!z || mine(z)) sent[id] = 1; }); qsave(qload().filter(function(id){ return !sent[id]; }));
    }catch(e){ offUntil = Date.now() + 60000; }
    finally{ flushing = false; }
    if(qload().length) sched(20000);
  }
  window.addEventListener("online", function(){ sched(800); });
  setInterval(function(){ if(qload().length) flush(); }, 45000);
  /* ---- registro ---- */
  var pending = null; /* id del registro in attesa di essere salvato */
  function cur(a){ return pending ? a.filter(function(z){ return z.id === pending; })[0] : null; }
  function newCid(){ return "vl-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6); }
  function scheduleParsed(id){
    var n = 0;
    (function tick(){
      var open = !!document.getElementById("gemReviewBack"); /* schermata di revisione AI ancora aperta: aspetta la tua conferma */
      if(open && n++ < 40){ setTimeout(tick, 1500); return; }
      try{ var a = load(), x = a.filter(function(z){ return z.id === id; })[0]; if(x && !x.final){ x.parsed = snap(); x.last = x.parsed; x.updated = iso(); save(a); dirty(x.capture_id); } }catch(e){}
    })();
  }
  function record(text, src, fresh){
    if(window.__vlSkip) return; if(src === "voice" && window.__vlFull){ text = window.__vlFull; window.__vlFull = ""; } text = String(text || "").trim(); if(!text) return; /* b38.532: النص زي ما اتقال */
    var a = load(), x = cur(a), now = Date.now(), lang = ""; try{ lang = bpVoiceLang(); }catch(e){}
    if(x && !x.final_order_saved && fresh){ x.status = "abandoned"; x.updated = iso(); dirty(x.capture_id); x = null; pending = null; } /* carrello svuotato = ordine nuovo */
    if(x){
      var le = x.entries[x.entries.length - 1];
      if(le && (le.text === text || now - le.t < 1200)){ /* stesso inserimento visto da due punti del programma */ }
      else{ var en = {ts: iso(), t: now, text: text, lang: lang, src: src || ""}; if(window.__bpMicStat) en.mic = window.__bpMicStat; x.entries.push(en); }
    } else {
      var eid = null; try{ eid = editingOrderId || null; }catch(e){}
      x = {id: now, capture_id: newCid(), ts: iso(), lang: lang, device: dev(), user: who(), entries: [(function(){ var en = {ts: iso(), t: now, text: text, lang: lang, src: src || ""}; if(window.__bpMicStat) en.mic = window.__bpMicStat; return en; })()], text: text, parsed: null, final: null, diff: null, ok: null, order_id: eid, status: "open"};
      a.push(x);
    }
    x.text = x.entries.map(function(e){ return e.text; }).join(" ⏎ ");
    x.updated = iso(); pending = x.id; save(a); dirty(x.capture_id); scheduleParsed(x.id);
  }
  /* b38.313 · «وضع الزبون»: سجل مستقل (من غير ما يلمس الأوردر الحالي) بنص اللي الذكاء سمعه من تسجيل الكاونتر */
  window.bpVoiceLogExternal = function(text, src, meta, parsed){
    try{
      text = String(text || "").trim(); if(!text) return null;
      var a = load(), now = Date.now(), en = {ts: iso(), t: now, text: text, lang: "it", src: src || "banco"}; if(meta) en.mic = meta;
      var x = {id: now, capture_id: newCid(), ts: iso(), lang: "it", device: dev(), user: who(), entries: [en], text: text, parsed: parsed || null, final: null, diff: null, ok: null, order_id: null, status: "counter"};
      a.push(x); save(a); dirty(x.capture_id); return x.capture_id;
    }catch(e){ return null; }
  };
  /* b38.554: نتيجة تجربة أو أوردر على سجل معروف رقمه. p = {ok, say} من 👍👎، أو {final, order_id} لما الأوردر يتحفظ */
  window.bpVoiceLogSnap = snap;
  window.bpVoiceLogSet = function(cid, p){ try{ var a = load(), x = a.filter(function(z){ return z.capture_id === cid; })[0]; if(!x) return false; if(p.final){ x.final = p.final; x.order_id = p.order_id; x.diff = diff(Object.assign({}, p.final, {items: (x.parsed || {}).items || []}), p.final); if(!x.voted) x.ok = !x.diff.length; x.status = "saved"; } if('ok' in p){ x.ok = p.ok; x.voted = 1; } if(p.say != null && x.entries[0]) x.entries[0].say = String(p.say).slice(0, 300); x.updated = iso(); save(a); dirty(cid); return true; }catch(e){ return false; } };
  /* b38.214 · إضافة زمن معالجة البرنامج (proc) لآخر جملة اتسجّلت، من ميكروفون الإضافة بالصوت */
  window.bpVoiceLogMic = function(p){ try{ var a = load(), x = cur(a); if(!x) return; var le = x.entries[x.entries.length - 1]; if(!le) return; le.mic = Object.assign(le.mic || {}, p); save(a); dirty(x.capture_id); }catch(e){} };
  /* b38.532: التصليح بالإيد بين جملة وجملة كان بيضيع والتسجيل يتكتب «صح». دلوقتي بيتسجل */
  window.bpVoiceLogRec = record;
  window.bpVoiceLogPre = function(){ var a = load(), x = cur(a); if(!x || !x.last || x.final || !cart.size) return; var d = diff(x.last, snap()).filter(function(z){ return z.t === "ing" || z.t === "swap" || z.t === "removed" || z.t === "qty"; }); if(d.length){ x.hand = (x.hand || []).concat(d); save(a); } };
  try{ var k9 = JSON.parse(sessionStorage.getItem("bp_vl_p") || "null"); if(k9 && Date.now() - k9.t < 36e5) pending = k9.i; }catch(e){}
  setInterval(function(){ try{ if(pending) sessionStorage.setItem("bp_vl_p", JSON.stringify({i: pending, t: Date.now()})); else sessionStorage.removeItem("bp_vl_p"); }catch(e){} }, 2000);
  function wrap(name, mk){ try{ var o = window[name]; if(typeof o !== "function") return; window[name] = mk(o); }catch(e){} }
  /* punti di ingresso: percorso AI, microfono menu, riquadro assistente */
  try{
    if(typeof bpAddExtractLayer === 'function') bpAddExtractLayer(30, async function(useAi, next){
      var text = "", fresh = false; try{ text = document.getElementById("voiceSmartInput").value; }catch(e){} try{ fresh = cart.size === 0; }catch(e){}
      var r = await next(useAi);
      setTimeout(function(){ try{ record(text, "ai", fresh); }catch(e){} }, 500);
      return r;
    });
    else console.error('[bp] bpAddExtractLayer mancante: registro voicelog (estrazione) non attivo');
  }catch(e){}
  try{
    if(typeof bpAddVoiceLayer === 'function') bpAddVoiceLayer(20, function(t, next){ var fresh = false; try{ fresh = cart.size === 0; }catch(e){} var m = next(t); try{ if(m !== "search") record(t, "voice", fresh); }catch(e){} return m; });
    else console.error('[bp] bpAddVoiceLayer mancante: registro voicelog (microfono menu) non attivo');
  }catch(e){}
  try{
    if(typeof bpAddSpokenLayer === 'function') bpAddSpokenLayer(60, function(t, isAuto, next){ var fresh = false; try{ fresh = cart.size === 0; }catch(e){} var r = next(t, isAuto); try{ record(t, "box", fresh); }catch(e){} return r; });
    else console.error('[bp] bpAddSpokenLayer mancante: registro voicelog (box) non attivo'); /* anche le frasi NON capite: sono le piu' utili per imparare */
  }catch(e){}
  /* appena prima del salvataggio: cosa c'è davvero nell'ordine (= dopo le tue correzioni) + differenze */
  document.addEventListener("click", function(e){
    try{
      if(!e.target.closest || !e.target.closest("#saveOrder, #savePrintOrderBtn") || !pending) return;
      var a = load(), x = cur(a); if(!x) return;
      if(!x.parsed) x.parsed = snap();
      x.final = snap(); x.saved_at = iso(); x.saved_id_before = window.__lastSavedOrderId || null;
      x.diff = (x.hand || []).concat(diff(x.last || x.parsed, x.final)); x.ok = x.diff.filter(function(d){ return d.t !== "field_filled" && !(d.t === "field" && d.field === "type" && d.from === "Asporto" && d.to === "Consegna" && x.final && String(x.final.address || "").trim()); }).length === 0; /* b38.331: Asporto→Consegna perché il cassiere ha messo l'indirizzo non è un errore di riconoscimento */
      x.updated = iso(); save(a); dirty(x.capture_id);
    }catch(er){}
  }, true);
  /* numero ordine dopo il salvataggio */
  setInterval(function(){
    try{
      var id = window.__lastSavedOrderId; if(!id || !pending) return;
      var a = load(), x = cur(a);
      if(x && x.final && id !== x.saved_id_before){ x.order_id = id; x.final_order_saved = true; x.status = "saved"; x.updated = iso(); save(a); dirty(x.capture_id); pending = null; }
    }catch(er){}
  }, 1000);
  /* ---- esporta / SQL ---- */
  var SQL = "create table if not exists voice_log (\n capture_id text primary key,\n order_id text,\n device text,\n user_email text,\n lang text,\n entries jsonb not null default '[]',\n heard_text text,\n parsed jsonb,\n final jsonb,\n diff jsonb,\n ok boolean,\n status text default 'open',\n created_at timestamptz,\n updated_at timestamptz default now()\n);\ncreate index if not exists voice_log_order on voice_log (order_id);\ncreate index if not exists voice_log_created on voice_log (created_at);\nalter table voice_log enable row level security;\ndrop policy if exists \"vl_all\" on voice_log;\ncreate policy \"vl_all\" on voice_log for all to authenticated using (true) with check (true);";
  /* ---- ripristino (b10): da Supabase (tabella voice_log) + copia fatta prima dello svuotamento ---- */
  function fromRow(r){
    var t = Date.parse(r.created_at) || Date.now();
    return {id: t, capture_id: r.capture_id, ts: r.created_at || iso(), lang: r.lang || "", device: r.device || "", user: r.user_email || "", entries: r.entries || [], text: r.heard_text || "", parsed: r.parsed || null, final: r.final || null, diff: r.diff || null, ok: r.ok == null ? null : !!r.ok, order_id: r.order_id, status: r.status || "open", final_order_saved: r.status === "saved", updated: r.updated_at || r.created_at || iso()};
  }
  function bak(){ try{ var c0 = localStorage.getItem(KEY); if(c0 && c0 !== "[]") localStorage.setItem(KEY + "_bak", c0); }catch(e){} }
  async function restore(){
    try{ localStorage.removeItem(CKEY); }catch(e){}
    var a = load(), have = {}, fromCloud = 0, fromBak = 0, err = "";
    a.forEach(function(x){ have[x.capture_id] = 1; });
    var client = null; try{ client = (typeof sb !== "undefined") ? sb : null; }catch(e){}
    if(!client) err = "Supabase non connesso";
    else if(navigator.onLine === false) err = "sei offline";
    else{
      try{
        var r = await client.from("voice_log").select("*").order("created_at", {ascending: false}).limit(MAX);
        if(!r || r.error) err = String((r && r.error && r.error.message) || "errore sconosciuto");
        else (r.data || []).forEach(function(row){ if(!row.capture_id || have[row.capture_id]) return; have[row.capture_id] = 1; a.push(fromRow(row)); fromCloud++; });
      }catch(e){ err = String((e && e.message) || e); }
    }
    try{
      var b = JSON.parse(localStorage.getItem(KEY + "_bak") || "[]") || [];
      b.forEach(function(x){ if(!x || !x.capture_id || have[x.capture_id]) return; have[x.capture_id] = 1; a.push(x); fromBak++; dirty(x.capture_id); });
    }catch(e){}
    if(fromCloud + fromBak){
      a.sort(function(x, y){ return String(x.ts).localeCompare(String(y.ts)); });
      save(a);
    }
    var msg = "Ripristinati " + fromCloud + " registri da Supabase" + (fromBak ? " + " + fromBak + " dalla copia locale" : "") + ". Totale nel log: " + load().length + ".";
    if(err) msg += "\nAvviso Supabase: " + err;
    try{ alert(msg); }catch(e){}
    return {cloud: fromCloud, backup: fromBak, error: err};
  }
  /* ---- sincronizzazione automatica tra dispositivi (b11): scarica i registri nuovi/aggiornati degli altri dispositivi ---- */
  var PKEY = "bp_vl_pullts", CKEY = "bp_vl_clearedat", pulling = false, pOff = 0;
  function mark(){ try{ localStorage.setItem(CKEY, iso()); }catch(e){} }
  async function pullNew(){
    if(pulling || document.hidden || Date.now() < pOff) return;
    var client = null; try{ client = (typeof sb !== "undefined") ? sb : null; }catch(e){}
    if(!client || navigator.onLine === false) return;
    pulling = true;
    try{
      var last = ""; try{ last = localStorage.getItem(PKEY) || ""; }catch(e){}
      var qy = client.from("voice_log").select("*");
      if(last){ qy = qy.gt("updated_at", new Date(Date.parse(last) - 180000).toISOString()).order("updated_at", {ascending: true}).limit(200); }
      else{ qy = qy.order("updated_at", {ascending: false}).limit(MAX); }
      var r = await qy;
      if(!r || r.error){
        var m = String((r && r.error && r.error.message) || "") + " " + String((r && r.error && r.error.code) || "");
        pOff = Date.now() + (/42P01|does not exist|schema cache|relation/i.test(m) ? 3600000 : 120000);
        return;
      }
      var rows = r.data || []; if(!rows.length) return;
      var clr = 0; try{ clr = Date.parse(localStorage.getItem(CKEY) || "") || 0; }catch(e){}
      var a = load(), idx = {}, me = dev(), q = qload(), changed = 0, maxT = Date.parse(last) || 0;
      a.forEach(function(x, i){ idx[x.capture_id] = i; });
      rows.forEach(function(row){
        var ut = Date.parse(row.updated_at) || 0; if(ut > maxT) maxT = ut;
        if(!row.capture_id) return;
        var i = idx[row.capture_id];
        if(i == null){
          if(clr && (Date.parse(row.created_at) || 0) < clr) return; /* creato prima dello svuotamento: non rimetterlo */
          a.push(fromRow(row)); idx[row.capture_id] = a.length - 1; changed++;
        }else if(row.device && row.device !== me && q.indexOf(row.capture_id) < 0 && ut > (Date.parse(a[i].updated) || 0)){
          var n = fromRow(row); n.id = a[i].id; a[i] = n; changed++;
        }
      });
      if(maxT){ try{ localStorage.setItem(PKEY, new Date(maxT).toISOString()); }catch(e){} }
      if(changed){ a.sort(function(x, y){ return String(x.ts).localeCompare(String(y.ts)); }); save(a); }
    }catch(e){ pOff = Date.now() + 120000; }
    finally{ pulling = false; }
  }
  setTimeout(pullNew, 6000);
  setInterval(pullNew, 60000);
  window.addEventListener("online", function(){ setTimeout(pullNew, 1500); });
  document.addEventListener("visibilitychange", function(){ if(!document.hidden) setTimeout(pullNew, 800); });
  function exportLog(){
    var a = load(); if(!a.length){ alert("Log vuoto"); return; }
    var s = JSON.stringify(a, null, 1), d = new Date(), nm = "voice_log_" + d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + ".json";
    try{ var b = new Blob([s], {type: "application/json"}), u = URL.createObjectURL(b), l = document.createElement("a"); l.href = u; l.download = nm; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function(){ URL.revokeObjectURL(u); }, 2000); }catch(e){}
    try{ if(navigator.clipboard) navigator.clipboard.writeText(s); }catch(e){}
  }
  function paint(){
    var b = document.getElementById("bpVlogBtn"); if(!b) return;
    var a = load(), fixed = a.filter(function(x){ return x.diff && !x.ok; }).length;
    b.textContent = "🗂️ Log voce (" + a.length + (fixed ? " · ✏️" + fixed : "") + ")";
  }
  function mount(){
    var ta = document.getElementById("voiceSmartInput"); if(!ta || document.getElementById("bpVlogBtn")) return;
    var w = document.createElement("div"); w.style.cssText = "display:flex;gap:6px;margin:6px 0;flex-wrap:wrap";
    var b = document.createElement("button"); b.type = "button"; b.id = "bpVlogBtn"; b.className = "secondary"; b.onclick = function(){ if(window.bpImpara && window.bpOrdSheet) bpImpara.open("all"); else exportLog(); }; /* b38.520 */
    var q = document.createElement("button"); q.type = "button"; q.className = "secondary"; q.textContent = "📋 SQL"; q.title = "Copia lo script SQL per creare la tabella voice_log su Supabase";
    q.onclick = function(){ try{ navigator.clipboard.writeText(SQL); alert("Script SQL copiato. Incollalo nello SQL Editor di Supabase ed eseguilo (una volta sola)."); }catch(e){ prompt("Copia questo SQL:", SQL); } };
    var c = document.createElement("button"); c.type = "button"; c.className = "secondary bp-vlog-del"; c.textContent = "❌ Svuota log voce"; c.title = "Svuota il registro voce (non tocca il testo né l'ordine)"; /* b38.10: 🗑️ ora e' «Cancella tutto» (testo); il log usa ❌ */
    c.onclick = function(){ if(confirm("Svuotare il log voce (" + load().length + " registri)? Resta una copia su Supabase: si ripristina con ☁️.")){ bak(); mark(); save([]); } };
    var r2 = document.createElement("button"); r2.type = "button"; r2.className = "secondary"; r2.textContent = "☁️"; r2.title = "Ripristina il log voce da Supabase";
    r2.onclick = function(){ if(confirm("Ripristinare il log voce da Supabase?")) restore(); };
    w.id = "bpVlogRow"; /* b38.9: riga «Log voce» separata (sotto il blocco Estrai/Pulisci) */
    var lb = document.createElement("div"); lb.className = "bp-vlog-lbl"; lb.textContent = "🗂️ Registro voce · سجل الصوت";
    w.appendChild(lb); w.appendChild(b); w.appendChild(r2); w.appendChild(q); w.appendChild(c); ta.parentNode.insertBefore(w, ta.nextSibling); paint();
  }
  mount(); setTimeout(mount, 1500); setTimeout(mount, 4000);
  window.bpVoiceLog = {load: load, export: exportLog, clear: function(){ bak(); mark(); save([]); }, sql: SQL, flush: flush, restore: restore, pull: pullNew};
})();

